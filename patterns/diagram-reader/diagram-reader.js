/* Inline diagram reader. The publisher invokes it on trusted local artwork. */
(() => {
  'use strict';

  const instances = new WeakMap();
  let sequence = 0;
  const ns = 'http://www.w3.org/2000/svg';
  const make = (tag, cls, text) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text) element.textContent = text;
    return element;
  };
  const button = (label, name, act) => {
    const el = make('button', 'surface-action', label);
    el.type = 'button';
    el.setAttribute('aria-label', name);
    el.addEventListener('click', act);
    return el;
  };

  // The embedded font carrier is shared by downloads. A failed load can be retried.
  const fonts = new Map();
  function exportFonts(src) {
    const url = new URL(src, document.baseURI).href;
    if (!fonts.has(url)) {
      const request = new Promise((resolve, reject) => {
        const script = make('script');
        script.src = url;
        script.onerror = () => { script.remove(); reject(new Error('Cannot load export fonts')); };
        script.onload = () => {
          script.remove();
          const bundle = window.DSA_EMBEDDED_FONTS;
          if (!Array.isArray(bundle) || !bundle.some(f => f.style === 'normal' && f.b64)) {
            reject(new Error('No embedded fonts'));
            return;
          }
          resolve(bundle.filter(f => f.style === 'normal').map(f =>
            '@font-face{font-family:' + f.family + ';font-weight:' + f.weight +
            ';src:url(data:font/woff2;base64,' + f.b64 + ') format("woff2")}').join('\n'));
        };
        document.head.append(script);
      });
      fonts.set(url, request.catch(error => { fonts.delete(url); throw error; }));
    }
    return fonts.get(url);
  }

  // Use the caption's live key, laid out in drawing units. Do not sample the
  // phone's wrapped lines or include screen zoom in the exported dimensions.
  function appendKey(svg, key, layout = {}) {
    if (!key) return 0;
    const { x, y, width, height } = svg.viewBox.baseVal;
    const measure = make('canvas').getContext('2d');
    const append = (tag, attrs, label) => {
      const element = document.createElementNS(ns, tag);
      for (const [k,v] of Object.entries(attrs)) element.setAttribute(k,v);
      if (label) element.textContent = label;
      svg.append(element);
    };
    function lines(el, left, baseline, available) {
      const style = getComputedStyle(el);
      const text = style.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
      const step = Math.ceil(parseFloat(style.fontSize) * 1.45);
      measure.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      measure.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
      const fits = s => measure.measureText(s).width <= available;
      const rows = [];
      let line = '';
      for (const word of text.trim().split(/\s+/)) {
        const next = line ? line + ' ' + word : word;
        if (fits(next)) { line = next; continue; }
        if (line) rows.push(line);
        line = '';
        for (const letter of word) {
          if (line && !fits(line + letter)) { rows.push(line); line = ''; }
          line += letter;
        }
      }
      if (line) rows.push(line);
      for (const row of rows) {
        // Key positions are left edges even when the artwork centers its labels.
        append('text', {x:left, y:baseline, 'text-anchor':'start', fill:style.color, 'font-size':style.fontSize,
          'font-weight':style.fontWeight, 'font-family':style.fontFamily,
          'letter-spacing':style.letterSpacing}, row);
        baseline += step;
      }
      return baseline - step;
    }
    let bottom = y + height;
    for (const [i, group] of [...key.children].entries()) {
      const entries = [...group.querySelectorAll('dl > div')];
      const top = bottom + (i ? (layout.rowGap ?? 36) : 32);
      const border = getComputedStyle(i ? group : key).borderTopColor;
      append('line', {x1:x, x2:x+width, y1:top, y2:top, stroke:border,
        'stroke-dasharray':i ? '2 4' : 'none'});
      const indent = layout.indent ?? (width >= 740 ? Math.min(190, width/4) : 0);
      const headingEnd = lines(group.querySelector('span'), x, top+34, indent ? indent-12 : width);
      const columns = Math.max(1, Math.min(entries.length, layout.columns ?? Math.floor((width-indent)/320)));
      const col = (width-indent)/columns;
      let start = indent ? top+34 : headingEnd+30;
      bottom = headingEnd;
      for (let row=0; row<entries.length; row+=columns) {
        entries.slice(row,row+columns).forEach((entry,j) => {
          const left = x+indent+j*col;
          const swatch = getComputedStyle(entry.querySelector('i'));
          append('rect', {x:left, y:start-11, width:swatch.width, height:swatch.height,
            rx:swatch.borderTopLeftRadius, fill:swatch.backgroundColor, stroke:swatch.borderTopColor});
          const inline = entries.length === 1 && layout.descriptionOffset;
          const last = lines(entry.querySelector('dt'), left+32, start, (inline || col)-36);
          const offset = inline || 32;
          const end = lines(entry.querySelector('dd'), left+offset, inline ? start : last+24, col-offset-4);
          bottom = Math.max(bottom, last, end);
        });
        start = bottom+38;
      }
    }
    return bottom - y - height + (layout.bottom ?? 24);
  }

  async function download(svg, settings, signal) {
    const fontCSS = await exportFonts(settings.fonts);
    await document.fonts.ready;
    if (signal.aborted) return;
    const clone = svg.cloneNode(true);
    // Resolve the actual active DS paints. Keep the masks, strokes, transforms
    // and typography. Selection and viewport position are transient UI state.
    const live = svg.querySelectorAll('*');
    const props = ['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap',
      'stroke-opacity','font-family','font-size','font-weight','letter-spacing',
      'dominant-baseline','text-anchor','text-transform'];
    clone.querySelectorAll('*').forEach((el,i) => {
      if (el.closest('defs') || el.localName === 'g') return;
      const css = getComputedStyle(live[i]);
      if (el.localName === 'rect') {
        for (const r of ['rx','ry']) {
          if (css[r] && css[r] !== 'auto') el.setAttribute(r, css[r]);
        }
      }
      for (const prop of props) el.style.setProperty(prop, css.getPropertyValue(prop));
    });
    clone.querySelectorAll('.hit-layer, .node-hit').forEach(node => node.remove());
    clone.removeAttribute('style');
    const { x,y,width,height } = svg.viewBox.baseVal;
    const padding = Math.max(width,height) * .045;
    const keyHeight = appendKey(clone, svg.closest('figure').querySelector('.reader-key'), settings.key);
    const w = width + padding*2, h = height + padding*2 + keyHeight;
    const scale = (settings.size ?? 3200) / Math.max(w,h);
    const canvas = make('canvas');
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
    clone.setAttribute('width', canvas.width);
    clone.setAttribute('height', canvas.height);
    clone.setAttribute('viewBox', [x-padding,y-padding,w,h].join(' '));
    const css = document.createElementNS(svg.namespaceURI, 'style');
    css.textContent = fontCSS;
    clone.prepend(css);
    const ctx = canvas.getContext('2d');
    const token = n => getComputedStyle(svg).getPropertyValue(n).trim();
    const theme = token('--bg-from').toLowerCase() === token('--ask-ink-light').toLowerCase() ? 'dark' : 'light';
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const d = (cx+cy)/2;
    const bg = ctx.createLinearGradient(cx-d,cy+d,cx+d,cy-d);
    bg.addColorStop(0, token('--bg-from'));
    bg.addColorStop(1, token('--bg-to'));
    ctx.fillStyle = bg;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = token('--surface-glass');
    ctx.fillRect(0,0,canvas.width,canvas.height);
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(clone));
    await image.decode();
    ctx.drawImage(image,0,0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
    if (!blob) throw new Error('PNG rendering failed');
    if (signal.aborted) return;
    const link = make('a');
    link.download = settings.name + '-' + theme + '.png';
    link.href = URL.createObjectURL(blob);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  function inspector(svg, figure, details, signal) {
    const panel = make('div', 'reader-detail');
    panel.setAttribute('aria-live','polite');
    figure.append(panel);
    const targets = [...svg.querySelectorAll('.node-hit')];
    let pinned;
    const hint = 'Select an item for details.';
    panel.textContent = hint;
    const render = target => {
      if (!target) { panel.replaceChildren(hint); return; }
      const [title,...lines] = details[target.dataset.id];
      const close = button('Close', 'Close detail', () => {
        pin(null);
        target.focus({preventScroll:true});
      });
      panel.replaceChildren(make('strong','',title), ...lines.map(t => make('p','',t)));
      if (pinned) panel.prepend(close);
      panel.scrollTop = 0;
    };
    const pin = target => {
      pinned = target;
      targets.forEach(t => t.setAttribute('aria-pressed', String(t === target)));
      render(target);
    };
    for (const hit of targets) {
      const select = () => pin(hit === pinned ? null : hit);
      hit.setAttribute('role','button');
      hit.setAttribute('tabindex','0');
      hit.setAttribute('aria-label',details[hit.dataset.id][0]);
      hit.setAttribute('aria-pressed','false');
      hit.addEventListener('click', select);
      hit.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
      });
      hit.addEventListener('pointerenter', e => { if (!pinned && !figure.closest('dialog') && e.pointerType === 'mouse') render(hit); });
      hit.addEventListener('pointerleave', () => { if (!pinned) render(null); });
    }
    svg.addEventListener('click', e => { if (!e.target.closest('.node-hit')) pin(null); });
    figure.addEventListener('keydown', e => {
      if (pinned && e.key === 'Escape') { e.preventDefault(); pin(null); }
    }, {signal});
    return panel;
  }

  // Namespace local references without rewriting, for example, a hex paint.
  function scopeReferences(svg) {
    const nodes = [svg, ...svg.querySelectorAll('[id]')].filter(node => node.id);
    if (!nodes.length) return;
    const names = nodes.map(node => node.id);
    if (new Set(names).size !== names.length) throw new Error('Duplicate drawing ID');
    let prefix;
    do {
      prefix = 'reader-' + (++sequence) + '-';
    } while (names.some(name => document.getElementById(prefix + name)));
    const ids = new Map(names.map(name => [name, prefix + name]));
    for (const node of nodes) node.id = ids.get(node.id);
    for (const node of [svg, ...svg.querySelectorAll('*')]) {
      for (const attr of node.attributes) {
        const value = attr.value;
        if (attr.localName === 'href' && value.startsWith('#') && ids.has(value.slice(1))) {
          attr.value = '#' + ids.get(value.slice(1));
        } else if (['aria-labelledby','aria-describedby'].includes(attr.name)) {
          attr.value = value.split(/\s+/).map(id => ids.get(id) || id).join(' ');
        } else if (value.includes('url(')) {
          attr.value = value.replace(/url\(\s*(['"]?)#([^\s)'"]+)\1\s*\)/g,
            (match, _, id) => ids.has(id) ? 'url(#' + ids.get(id) + ')' : match);
        }
      }
    }
  }

  function mount(figure, art) {
    if (instances.has(figure)) return instances.get(figure);
    const original = figure.querySelector(':scope > svg');
    const caption = figure.querySelector('figcaption');
    const title = caption?.querySelector('.surface-panel-title')?.textContent.trim();
    const source = art?.drawing ?? original;
    if (!title || !source || !art) throw new Error('Missing figure, title or drawing');
    const svg = typeof source === 'string'
      ? new DOMParser().parseFromString(source,'image/svg+xml').documentElement
      : source.cloneNode(true);
    const box = svg.viewBox?.baseVal;
    if (svg.localName !== 'svg' || svg.namespaceURI !== ns || !box || !(box.width>0 && box.height>0)) {
      throw new Error('Expected an SVG with a positive viewBox');
    }
    const targets = [...svg.querySelectorAll('.node-hit')];
    const seen = new Set();
    for (const target of targets) {
      const id = target.dataset.id;
      const detail = art.details?.[id];
      if (!id || seen.has(id) || !Array.isArray(detail) || !detail[0]) {
        throw new Error('Missing or duplicate inspection target ' + id);
      }
      seen.add(id);
    }
    scopeReferences(svg);
    const lifecycle = new AbortController();
    const {signal} = lifecycle;
    const stage = make('div','reader-stage');
    // The caption names the region. Keep the drawing's own explanation.
    const labelledBy = svg.getAttribute('aria-labelledby')?.trim().split(/\s+/);
    const named = labelledBy?.some(id => id && (svg.getElementById(id) || document.getElementById(id)))
      || svg.getAttribute('aria-label')?.trim()
      || svg.querySelector(':scope > title')?.textContent.trim();
    if (!named) svg.setAttribute('aria-label',title);
    stage.setAttribute('role','region');
    stage.setAttribute('aria-label',title + ' diagram');
    stage.tabIndex = 0;
    stage.append(svg);
    const status = make('div','reader-status');
    status.setAttribute('role','status');
    const tools = make('div','reader-tools');
    tools.setAttribute('role','group');
    tools.setAttribute('aria-label',title + ' controls');
    const dialog = make('dialog','reader-dialog');
    dialog.setAttribute('aria-label', title + ' expanded');
    dialog.dataset.diagramDialog = '';
    const {width,height} = svg.viewBox.baseVal;
    const view = art.firstView;
    let factor = 1;
    let fitScale = 1;
    // At fit the figure remains in the article's normal scrolling flow.
    // Zoom creates native scrollable space, including for touch and keyboard.
    function position(x,y) {
      stage.scrollLeft = x*stage.scrollWidth - stage.clientWidth/2;
      stage.scrollTop = y*stage.scrollHeight - stage.clientHeight/2;
    }
    function layout() {
      const maxW = stage.clientWidth;
      if (!maxW) return;
      if (!dialog.open) stage.style.height = Math.ceil(Math.min(maxW/width,1.38)*height) + 'px';
      fitScale = Math.min(maxW/width,stage.clientHeight/height);
      const scale = fitScale*factor;
      svg.style.width = width*scale + 'px';
      svg.style.height = height*scale + 'px';
      stage.toggleAttribute('data-pan',factor>1);
      minus.disabled = factor<=1;
      plus.disabled = factor>=8;
    }
    function zoom(by, point) {
      const rect = svg.getBoundingClientRect();
      const frame = stage.getBoundingClientRect();
      let x = ((point?.clientX ?? frame.left+frame.width/2)-rect.left)/rect.width;
      let y = ((point?.clientY ?? frame.top+frame.height/2)-rect.top)/rect.height;
      if (view && by>1 && factor===1 && !point) { x=view.x; y=view.y; }
      factor = Math.min(8,Math.max(1,factor*by));
      layout();
      position(x,y);
    }
    function fit() {
      factor=1;
      layout();
      position(.5,.5);
    }
    const placeholder = make('div');
    let origin;
    function expand() {
      if (dialog.open) { dialog.close(); return; }
      origin = {left: window.scrollX, top: window.scrollY};
      placeholder.style.height = figure.getBoundingClientRect().height + 'px';
      placeholder.style.margin = getComputedStyle(figure).margin;
      placeholder.setAttribute('aria-hidden','true');
      dialog.classList.toggle('theme-dark', !!figure.closest('.theme-dark'));
      figure.replaceWith(placeholder);
      dialog.append(figure);
      stage.style.removeProperty('height');
      toggle.textContent='Close';
      toggle.setAttribute('aria-label','Close expanded diagram');
      dialog.showModal();
      toggle.focus({preventScroll:true});
      fit();
      if (view && stage.clientWidth < view.below) {
        zoom(Math.min(view.scale/fitScale, width/view.span));
      } else if (fitScale<.7 && !view) {
        zoom(1.05/fitScale);
        const start = keyPanel && svg.querySelector('.node-box')?.getBBox();
        position(0, start ? (start.y + start.height/2 - svg.viewBox.baseVal.y)/height : 0);
      }
    }
    function restore() {
      if (figure.parentNode !== dialog || dialog.open) return;
      placeholder.replaceWith(figure);
      toggle.textContent='Expand';
      toggle.setAttribute('aria-label','Expand diagram');
      fit();
      toggle.focus({preventScroll:true});
      window.scrollTo({...origin, behavior:'instant'});
    }
    dialog.addEventListener('close',restore,{signal});
    const minus = button('−','Zoom out',()=>zoom(1/1.5));
    const plus = button('+','Zoom in',()=>zoom(1.5));
    const toggle = button('Expand','Expand diagram',expand);
    const png = button('PNG ↓','Download diagram as PNG',async () => {
      png.disabled=true;
      status.textContent='';
      try { await download(svg, art.export, signal); }
      catch (err) { status.textContent='Could not save the PNG. Try again.'; }
      finally { png.disabled=false; }
    });
    const keyPanel = figure.querySelector('.reader-key');
    const resize = new ResizeObserver(layout);
    const keyResize = new ResizeObserver(() => {
      if (keyPanel.scrollHeight > keyPanel.clientHeight+1) keyPanel.tabIndex = 0;
      else keyPanel.removeAttribute('tabindex');
    });
    const keyTab = keyPanel?.getAttribute('tabindex');
    tools.append(minus,button('Fit','Fit diagram',fit),plus,toggle);
    if (art.export?.name && art.export?.fonts) caption.append(png);
    caption.append(tools);
    document.body.append(dialog);
    const anchor = document.createComment('inline drawing');
    if (original) original.replaceWith(anchor);
    if (keyPanel) {
      keyPanel.before(stage,status);
      keyResize.observe(keyPanel);
    } else if (original) {
      anchor.after(stage,status);
    } else figure.append(stage,status);
    const panel = targets.length && inspector(svg, figure, art.details, signal);
    stage.addEventListener('click',event => {
      if (factor===1 && !event.target.closest('.node-hit')) zoom(Math.max(1.5,1.1/fitScale),event);
    });
    let drag, moved = false;
    stage.addEventListener('click', e => {
      if (moved && e.detail) { moved = false; e.stopImmediatePropagation(); }
    }, true);
    stage.addEventListener('pointerdown',e=>{
      moved=false;
      if (e.button || e.pointerType!=='mouse' || factor===1) return;
      drag={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};
    });
    stage.addEventListener('pointermove',e=>{
      if (!drag || !e.buttons) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if (!stage.hasAttribute('data-drag') && Math.hypot(dx,dy)<5) return;
      moved = true;
      stage.setPointerCapture(e.pointerId);
      stage.setAttribute('data-drag','');
      stage.scrollLeft=drag.left-dx;
      stage.scrollTop=drag.top-dy;
    });
    const endDrag=()=>{ drag=null;stage.removeAttribute('data-drag'); };
    for (const event of ['pointerup','lostpointercapture','pointercancel']) stage.addEventListener(event,endDrag);
    resize.observe(stage);
    fit();
    const handle = {
      destroy() {
        if (signal.aborted) return;
        lifecycle.abort();
        resize.disconnect();
        keyResize.disconnect();
        if (dialog.open) dialog.close();
        restore();
        dialog.remove();
        if (keyPanel) {
          if (keyTab == null) keyPanel.removeAttribute('tabindex');
          else keyPanel.setAttribute('tabindex',keyTab);
        }
        if (panel) panel.remove();
        for (const el of [tools, png, stage, status]) el.remove();
        if (original) anchor.replaceWith(original);
        instances.delete(figure);
      }
    };
    instances.set(figure,handle);
    return handle;
  }

  function mountFigures(article, drawings) {
    const mounted = [];
    const errors = [];
    for (const figure of article.querySelectorAll('figure.diagram-reader[data-diagram]')) {
      const key = figure.dataset.diagram;
      try {
        if (!Object.hasOwn(drawings,key)) throw new Error('Unknown diagram');
        mounted.push(mount(figure,drawings[key]));
      } catch (error) {
        errors.push({key, error});
      }
    }
    return {errors, destroy() { mounted.forEach(item => item.destroy()); }};
  }

  window.DiagramReader = Object.freeze({mount, mountFigures});
})();
