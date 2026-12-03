#!/usr/bin/env node
/* fill-paint-engines.mjs — the interactive spine and radial on the surface treatments' fill paint.

     node tests/fill-paint-engines.mjs              run every check; exit 1 on any failure
     node tests/fill-paint-engines.mjs --out DIR    and keep results.json in DIR

   It serves this repository read-only on 127.0.0.1 and opens the spine's and the radial's gallery previews,
   and the radial's synthetic composition, its visitor-facilities composition, its step-free-access composition and its works-plan composition, in headless Chrome (Node
   22+, Chrome at $CHROME or the default locations; no npm dependency), in the light and the dark scheme.
   Hover is a real pointer and keyboard focus real keys; selection, zoom and Fit go through the page's own
   API, or a dispatched click on a node or a zoom button.

   Paint: a state node or mark is filled at 100% of its role's value, its text in that role's ink (the state
   map, each role's physical fill and its approved ink, read independently, as values); the spine's root is
   the neutral filled shape; a radial mark that asserts no state keeps the 15% wash, and the inspector's dot
   for it shows the wash; the spine's legend and inspector dots show their node's look in their own paint
   (in dark the neutral fill and the theme foreground share a value, so S8 discriminates only in light);
   every state mark's chip is a hole, where the drawing anchors (the spine's backbone and edges; the radial ring's chip geometry at its center).
   Emphasis: hover, relation and selection never step a mark's fill or outline, nor dim or filter an
   emphasized mark; one neutral frame outside a mark shows them: 1px on hover, a preview with nothing
   locked included; 1px at half strength on a related radial node, full when hovered; 2px once a node is
   locked by a real click, kept when hovered; a dimmed node under the pointer shows in full and dims again
   when it leaves. The frame stands 4.75px beyond its mark's painted edge at every zoom, a triangle's
   included, measured from the two shapes' geometry; the radial's keyboard focus ring, centered on its
   node, clears the round-joined frame by 3px from both lines' computed widths. Names and heads: every
   leaf's own name and identifier line, as drawn, clears its frame on rays right, left, up and down; each
   directed relation's real target (the model's relation for each drawn path) decides its head: into a
   filled target the tip, found from the marker's own geometry, stops outside its fill and outline, no
   head is reported obscured, and the head stays off other filled marks (strictly on the reference; on
   the synthetic composition except the one accepted base corner, VM-SE-213 > VM-LM-177 at 0.111 under
   VM-LM-185); into a washed target the relation keeps its full curve. The arrow fixture
   (tests/radial-arrows-fixture.html): a relation between close neighbors is cut in its first half and its
   tip clears every filled mark; every unreported head stops beyond its target's true painted reach, the
   circle through the tip meeting no painted point of it (a 76-unit and a leaf-size triangle, mitered
   corners included, and a pill); report().obscuredHeads names exactly the relations whose tip lies on a
   filled mark (the source's center within the target's reach; the cut inside a filled source; the tip on
   a filled neighbor); the exported diagram, measured as its own document, agrees. Plates: the radial's page plate
   draws no frame and every mask it references resolves.
   Criterion Assessment, on the visitor-facilities composition: an assessed mark is filled at 100% of its
   var(--assessment-<role>), by that reference and never a --state-* one; an unassessed leaf, a container and the
   root keep the 15% wash of var(--fg-1); its page plate holds the assessment tokens and no --state- token. With
   every Spectral State role token held at a sentinel value, no mark, key, facet or chooser swatch or inspector dot
   shows it or changes; with --assessment-favorable held at another, exactly the favorable marks follow.
   Evidence State, on the step-free-access composition: a mark in a chromatic role is filled at 100% of its
   var(--evidence-<role>), by that reference; a not-yet-testable mark, and a ring's chip, is hollow: no fill paint, a
   transparent inside at full opacity, never the wash, and a dashed lavender-gray edge; an unrecorded leaf, a container
   and the root keep the 15% wash of var(--fg-1); with every Spectral State and Criterion Assessment role token held at a
   sentinel, no evidence mark moves. The hollow edge at 1x: zoomed in at its world size, scaling with the mark; at the
   Fit and at the minimum zoom, at 1440x900 and at 390x844, held by the floor at no less than a 2px dash, a 1.33px gap and
   a 1px line on screen; a selected frame clear of it at each zoom and the relations drawn the same at each, a directed
   relation into a hollow leaf cut short of it as into a filled one, so on screen the leaf's inside reads the same with
   the relations shown as hidden; the page plate the same bytes at any zoom, its hollow marks dashed and open to the
   plate's ground in its pixels. On screen at the Fit a page loads with, in device pixels, at 1x on a desktop and at 2x
   on a phone, where a leaf's circle is about 2 CSS px and 1 CSS px in radius: its outline, read against the same edge
   drawn solid, broken into dashes and holding about 0.6 of the solid edge's paint, and its inside the ground, where an
   unrecorded circle's inside reads the wash.
   Review State, on the works-plan composition: a leaf with a recorded decision is filled at 100% of its outcome's
   var(--review-<role>), Correction requested of var(--review-proposed), by that reference, a wordless shape; a leaf with
   none, a container and the root keep the 15% wash of var(--fg-1); the inspector's decision panel for a decision of
   each outcome draws its perimeter and its outcome label's border in that value and takes no fill; with every other
   system's role tokens held at a sentinel, no decision mark moves.

   The negative controls turn the fill paint's stylesheet off and require the paint check to fail, and paint the
   structural state its former yellow and require the state and ink maps, not the binding checks, to fail; on the
   visitor-facilities composition they plant the assessment roles as aliases of Spectral State tokens and require
   the sentinel check to fail, plant caution as an alias of favorable and require the favorable check to fail,
   and turn criterion-assessment.css off and require the paint check to fail; on the step-free-access composition they
   plant not yet testable filled, washed and solid-stroked, supported as an alias of earned, and evidence-state.css off,
   and require the paint check to fail for each reason; they hold the floor at 1 and require the floor check to fail at
   the Fit and the minimum zoom; they plant not yet testable washed and solid-stroked in the plate and require its pixel
   check to fail for each reason, an export copy whose probe takes the reader's zoom and require the plate to vary
   with it, and an engine copy whose arrow clearance holds filled marks only and require the on-screen inside check to
   fail; they plant not yet testable solid-stroked and washed on screen at the Fit and require its device-pixel
   reading to fail on the outline and on the inside; on the works-plan composition they plant accepted as an alias of earned, a word in a decision node, and
   review-semantics.css off, and require the paint check to fail for each reason. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (!(args.length === 0 || (args.length === 2 && args[0] === '--out'))) { console.error('usage: fill-paint-engines.mjs [--out DIR]'); process.exit(2); }
const KEEP = args.length === 2;
const OUT = KEEP ? path.resolve(args[1]) : fs.mkdtempSync(path.join(os.tmpdir(), 'fill-paint-engines-'));
fs.mkdirSync(OUT, { recursive: true });

/* ----------------------------------------------------------- browser -- */
function chromePath() {
  const c = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find((p) => fs.existsSync(p));
  if (!c) { console.error('Chrome not found; set $CHROME'); process.exit(2); }
  return c;
}
async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fill-paint-engines-chrome-'));
  const child = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise((r) => child.once('exit', r));
  for (let i = 0; i < 150; i++) {
    try { const port = Number(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]);
      if (port && (await fetch(`http://127.0.0.1:${port}/json/version`)).ok) return { child, profile, exited, port }; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Chrome did not start');
}
async function stop(b) {
  try { b.child.kill(); } catch { /* gone */ }
  await Promise.race([b.exited, new Promise((r) => setTimeout(r, 4000))]);
  try { fs.rmSync(b.profile, { recursive: true, force: true }); } catch { /* best effort */ }
}
function serve(root) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
                  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(root, u);
    if (req.method !== 'GET' || !f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, base: `http://127.0.0.1:${srv.address().port}` })));
}
async function page(b, url, scheme, size = { width: 1440, height: 900, mobile: false }) {
  const tgt = await (await fetch(`http://127.0.0.1:${b.port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map(), errors = []; let loaded; const onLoad = new Promise((r) => { loaded = r; });
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const q = pending.get(m.id); pending.delete(m.id); m.error ? q.rej(new Error(JSON.stringify(m.error))) : q.res(m.result); }
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
  });
  const call = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await call('Page.enable'); await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: size.width, height: size.height, deviceScaleFactor: size.dpr || 1, mobile: size.mobile });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Page.navigate', { url });
  await Promise.race([onLoad, new Promise((r) => setTimeout(r, 15000))]);
  const evaluate = async (expression) => { const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await evaluate('document.fonts.ready');
  await evaluate('new Promise((r) => setTimeout(r, 600))');
  const hover = async (pt) => { await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, pointerType: 'mouse' });
    await evaluate('new Promise((r) => setTimeout(r, 300))'); };
  const key = async (k, code) => { for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code });
    await evaluate('new Promise((r) => setTimeout(r, 250))'); };
  const close = async () => { try { ws.close(); } catch { /* closed */ } await fetch(`http://127.0.0.1:${b.port}/json/close/${tgt.id}`).catch(() => {}); };
  return { call, evaluate, hover, key, close, errors };
}

const results = [];
function check(id, name, ok, detail) {
  results.push({ id, name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id} ${name}${detail !== undefined ? '  ' + JSON.stringify(detail) : ''}`);
}

/* the state map, as values, never read from the owner: each Spectral State role's physical fill, and the approved ink
   on it (surface-treatments.css FILL PAINT, ASK 2026-11-25), each the 8-bit color Chrome resolves its value to. One
   value in both themes, magenta's ink included; the neutral shape alone follows the theme (NEUTRAL, below). */
const FILL = { earned: 'rgb(56, 250, 56)', partial: 'rgb(250, 250, 56)', deflated: 'rgb(250, 56, 56)', structural: 'rgb(170, 64, 255)',
               held: 'rgb(0, 190, 255)', proposed: 'rgb(255, 0, 255)' };
const INK = { earned: 'rgb(132, 125, 154)', partial: 'rgb(123, 115, 146)', deflated: 'rgb(225, 215, 234)', structural: 'rgb(217, 205, 228)',
              held: 'rgb(106, 99, 127)', proposed: 'rgb(235, 228, 241)', neutral: 'rgb(106, 99, 127)' };
const NEUTRAL = { light: { fill: 'rgb(191, 179, 212)', edge: 'rgba(255, 255, 255, 0.9)' }, dark: { fill: 'rgb(212, 198, 225)', edge: 'rgb(212, 198, 225)' } };

/* in-page probes */
const RESOLVE = `function res(v){var s=document.createElement('span');document.body.appendChild(s);s.style.color=v;var c=getComputedStyle(s).color;s.remove();return c;}`;
const SPINE_PAINT = `(function(){${RESOLVE}var out=[];[].forEach.call(document.querySelectorAll('#nodes .node'),function(g,i){
  var st=(g.style.getPropertyValue('--st').match(/--state-([a-z]+)/)||[])[1],b=g.querySelector('.box'),cb=getComputedStyle(b),
  t=getComputedStyle(g.querySelector('text:not(.grp)')),tg=getComputedStyle(g.querySelector('.grp'));
  var m=b.getAttribute('mask'),mk=m&&document.getElementById(m.slice(5,-1)),hole=mk&&mk.querySelector('circle[style*="#000"]');
  out.push({i:i,st:st,fill:cb.fill,op:cb.fillOpacity,edge:cb.stroke,sw:cb.strokeWidth,so:cb.strokeOpacity,text:t.fill,tag:tg.fill,role:st==='neutral'?null:res('var(--state-'+st+')'),
            ink:st==='neutral'?null:res('var(--state-'+st+'-ink)'),hole:!!hole});});return out;})()`;
function spineFailures(rows, scheme) {
  const bad = [];
  for (const r of rows) {
    if (r.st === 'neutral') {
      if (r.fill !== NEUTRAL[scheme].fill || r.edge !== NEUTRAL[scheme].edge) bad.push([r.i, 'neutral paint', r.fill, r.edge]);
    } else {
      if (r.fill !== r.role || r.edge !== r.role) bad.push([r.i, 'fill', r.fill, r.role]);
      if (r.fill !== FILL[r.st]) bad.push([r.i, 'state map', r.st, r.fill]);
      if (r.text !== r.ink) bad.push([r.i, 'ink binding', r.text, r.ink]);
    }
    if (r.op !== '1') bad.push([r.i, 'fill-opacity', r.op]);
    if (r.text !== INK[r.st] || r.tag !== INK[r.st]) bad.push([r.i, 'ink map', r.st, r.text, r.tag]);
    if (!r.hole) bad.push([r.i, 'chip hole']);
  }
  return bad;
}
/* a frame's offset beyond its mark's painted edge, in screen pixels: the frame's geometry against the mark's
   own (a polygon side by side, both of the frame's vertices on each side), less half the mark's computed
   outline, at the mark's screen scale; spread is the largest difference between sides */
const OFFSET = `function offset(m,f){var k=m.getScreenCTM().a,sw=parseFloat(getComputedStyle(m).strokeWidth)||0,d=[];
  if(m.localName==='circle')d.push(+f.getAttribute('r')-(+m.getAttribute('r')));
  else if(m.localName==='rect')d.push((+f.getAttribute('width')-(+m.getAttribute('width')))/2,(+f.getAttribute('height')-(+m.getAttribute('height')))/2);
  else{var pt=function(e){return e.getAttribute('points').trim().split(/[\\s,]+/).map(Number);},v=pt(m),q=pt(f),n=v.length/2;
    for(var i=0;i<n;i++){var ax=v[2*i],ay=v[2*i+1],ex=v[(2*i+2)%(2*n)]-ax,ey=v[(2*i+3)%(2*n)]-ay,L=Math.hypot(ex,ey);
      [i,(i+1)%n].forEach(function(j){d.push(Math.abs(ex*(q[2*j+1]-ay)-ey*(q[2*j]-ax))/L);});}}
  var lo=Math.min.apply(null,d),hi=Math.max.apply(null,d);
  return {shape:m.localName+(m.localName==='polygon'?':'+(m.getAttribute('points').trim().split(/[\\s,]+/).length/2):''),k:+k.toFixed(3),beyond:+((lo-sw/2)*k).toFixed(2),spread:+((hi-lo)*k).toFixed(3)};}`;
const atFrameGap = (o) => o && Math.abs(o.beyond - 4.75) < 0.3 && o.spread < 0.05;
const SPINE_FRAMES = `[].map.call(document.querySelectorAll('#nodes .node'),function(g,i){var c=getComputedStyle(g.querySelector('.frame'));return c.display==='none'?null:[i,c.strokeWidth];}).filter(Boolean)`;
const NODE = (i) => `document.querySelectorAll('#nodes .node')[${i}]`;
const SPINE_CENTER = (i) => `(function(){var r=document.querySelectorAll('#nodes .node')[${i}].querySelector('.box').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`;
const SPINE_GAP = `(function(){${OFFSET}var g=document.querySelectorAll('#nodes .node')[6];return offset(g.querySelector('.box'),g.querySelector('.frame'));})()`;
/* press a HUD zoom button until the drawing's scale stops changing: the zoom's end */
const SPINE_ZOOM_END = (t) => `(async function(){var b=document.querySelector('.hud button[title="${t}"]'),box=document.querySelector('#nodes .node .box'),last=box.getScreenCTM().a,n=0;
  while(n<80){b.click();n++;await new Promise(function(r){setTimeout(r,40);});var a=box.getScreenCTM().a;if(Math.abs(a-last)<1e-9)break;last=a;}return n;})()`;
/* the inspector's dot takes its node's paint: the neutral filled shape, edge included, or the role's color */
const SPINE_DOT = `(async function(){${RESOLVE}var out={};var nodes=document.querySelectorAll('#nodes .node');
  for(var i=0;i<nodes.length;i++){var st=(nodes[i].style.getPropertyValue('--st').match(/--state-([a-z]+)/)||[])[1],w=st==='neutral'?'neutral':'state';if(out[w])continue;
    nodes[i].dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(function(r){setTimeout(r,60);});var d=document.querySelector('#inspector .dot'),c=d&&getComputedStyle(d);
    out[w]={i:i,st:st,bg:c&&c.backgroundColor,edge:c&&c.borderTopColor,role:st==='neutral'?null:res('var(--state-'+st+')')};}return out;})()`;
/* the emphasized nodes themselves: never dimmed, never filtered */
const SPINE_EMPH = `(function(){var n=0,bad=[];[].forEach.call(document.querySelectorAll('#nodes .node.sel, #nodes .node:hover'),function(g){n++;var cg=getComputedStyle(g),cb=getComputedStyle(g.querySelector('.box'));
  if(cg.opacity!=='1'||cg.filter!=='none'||cb.opacity!=='1'||cb.filter!=='none')bad.push([g.getAttribute('data-id'),cg.opacity,cg.filter,cb.opacity,cb.filter]);});return {emphasized:n,bad:bad};})()`;
/* node a and node b are related: a drawn edge joins their holes */
const SPINE_RELATED = (a, b) => `(function(){function hole(i){var bx=document.querySelectorAll('#nodes .node')[i].querySelector('.box'),h=document.getElementById(bx.getAttribute('mask').slice(5,-1)).querySelector('circle[style*="#000"]');return [+h.getAttribute('cx'),+h.getAttribute('cy')];}
  var A=hole(${a}),B=hole(${b}),near=function(p,q){return Math.hypot(p[0]-q[0],p[1]-q[1])<0.01;};return [].some.call(document.querySelectorAll('.edge.on'),function(e){var p=[+e.getAttribute('x1'),+e.getAttribute('y1')],q=[+e.getAttribute('x2'),+e.getAttribute('y2')];return (near(p,A)&&near(q,B))||(near(p,B)&&near(q,A));});})()`;
/* a node's group opacity and frame, and its classes */
const SPINE_NODE = (sel) => `(function(){var g=${sel};if(!g)return null;var f=getComputedStyle(g.querySelector('.frame'));return {i:[].indexOf.call(document.querySelectorAll('#nodes .node'),g),cls:g.getAttribute('class'),opacity:getComputedStyle(g).opacity,frame:f.display==='none'?null:f.strokeWidth};})()`;
/* the spine's exports, intercepted as tests/spine-behavior.mjs does: the SVG each export rasterizes (the data URL
   it hands an image), with the download itself suppressed */
const EXPORT_HOOK = `(function(){if(window.__exports)return;window.__exports=[];window.alert=function(m){(window.__alerts=window.__alerts||[]).push(String(m));};
  var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,get:function(){return d.get.call(this);},
  set:function(v){if(typeof v==='string'&&v.indexOf('data:image/svg+xml')===0)window.__exports.push(decodeURIComponent(v.slice(v.indexOf(',')+1)));d.set.call(this,v);}});
  HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download'))return;};})()`;
const EXPORT_SVG = (id) => `(async function(){var n=window.__exports.length;document.getElementById('${id}').click();
  for(var i=0;i<400&&window.__exports.length===n;i++)await new Promise(function(r){setTimeout(r,25);});
  for(i=0;i<400&&document.getElementById('${id}').disabled;i++)await new Promise(function(r){setTimeout(r,25);});return window.__exports[n]||null;})()`;
/* every hole sits where the drawing anchors: on its box's center line, the backbone through each spine node's
   hole, and both ends of a selected node's edges on holes */
const SPINE_HOLES = `(function(){var bb=document.querySelector('.backbone'),bx=+bb.getAttribute('x1'),y1=+bb.getAttribute('y1'),y2=+bb.getAttribute('y2'),holes=[],crossed=0,bad=[];
  [].forEach.call(document.querySelectorAll('#nodes .node'),function(g,i){var b=g.querySelector('.box'),m=document.getElementById(b.getAttribute('mask').slice(5,-1)),h=m.querySelector('circle[style*="#000"]'),
    x=+b.getAttribute('x'),y=+b.getAttribute('y'),w=+b.getAttribute('width'),hh=+b.getAttribute('height'),c={x:+h.getAttribute('cx'),y:+h.getAttribute('cy')};holes.push(c);
    if(Math.abs(c.y-(y+hh/2))>0.01||c.x<x||c.x>x+w)bad.push([i,'hole off its box']);
    if(bx>=x&&bx<=x+w&&y+hh/2>=Math.min(y1,y2)-0.01&&y+hh/2<=Math.max(y1,y2)+0.01){crossed++;if(Math.abs(c.x-bx)>0.01)bad.push([i,'backbone misses the hole',c.x,bx]);}});
  var ends=[].concat.apply([],[].map.call(document.querySelectorAll('.edge.on'),function(e){return [[+e.getAttribute('x1'),+e.getAttribute('y1')],[+e.getAttribute('x2'),+e.getAttribute('y2')]];}));
  var loose=ends.filter(function(p){return !holes.some(function(h){return Math.hypot(h.x-p[0],h.y-p[1])<0.01;});}).length;
  return {crossed:crossed,edgeEnds:ends.length,loose:loose,bad:bad};})()`;

const GID = `function gid(id){var M=window.RADIAL_MAP,i=M.layout.nodes.findIndex(function(n){return n.id===id;});return document.getElementById(M.id+'-n'+i);}`;
const RADIAL_PAINT = `(function(){${RESOLVE}var FILL=${JSON.stringify(FILL)},M=window.RADIAL_MAP,out={filled:0,wash:0,bad:[],sig:{}};M.layout.nodes.forEach(function(n,i){
  var g=document.getElementById(M.id+'-n'+i);if(!g)return;var m=g.querySelector('.radial-mark'),c=getComputedStyle(m),st=n.kind==='root'?'neutral':(n.state||'neutral');
  out.sig[n.id]=[c.fill,c.fillOpacity,c.stroke,c.strokeWidth,c.strokeOpacity].join('|');
  if(st!=='neutral'){out.filled++;var want=res('var(--state-'+st+')');if(!m.classList.contains('surface-fill')||c.fill!==want||c.fillOpacity!=='1')out.bad.push([n.id,'fill',c.fill,want,c.fillOpacity]);
    if(c.fill!==FILL[st])out.bad.push([n.id,'state map',st,c.fill]);
    var chip=g.querySelector('.radial-chip');if(chip){var mk=m.getAttribute('mask'),el=mk&&document.getElementById(mk.slice(5,-1));if(!el||!el.querySelector('circle[style*="#000"]')||getComputedStyle(chip).fill!=='none')out.bad.push([n.id,'chip hole']);}}
  else{out.wash++;if(c.fillOpacity!=='0.15'||c.fill!==res('var(--state-neutral)'))out.bad.push([n.id,'wash',c.fill,c.fillOpacity]);}});return out;})()`;
const RADIAL_FRAMES = `[].map.call(document.querySelectorAll('g.radial-node'),function(g){var c=getComputedStyle(g.querySelector('.radial-frame'));
  return c.display==='none'?null:[g.getAttribute('data-radial-id'),g.classList.contains('is-selected')?'selected':g.classList.contains('is-near')?'near':'other',c.strokeWidth,c.strokeOpacity];}).filter(Boolean)`;
const RADIAL_EMPH = `(function(){var n=0,bad=[];[].forEach.call(document.querySelectorAll('g.radial-node.is-selected, g.radial-node.is-near, g.radial-node:hover'),function(g){n++;var cg=getComputedStyle(g),cm=getComputedStyle(g.querySelector('.radial-mark'));
  if(cg.opacity!=='1'||cg.filter!=='none'||cm.opacity!=='1'||cm.filter!=='none')bad.push([g.getAttribute('data-radial-id'),cg.opacity,cg.filter,cm.opacity,cm.filter]);});return {emphasized:n,bad:bad};})()`;
/* the first dimmed mark whose center is on screen and under nothing else: a mark a pointer can reach */
const REACHABLE_DIM = `(function(){var g=[].find.call(document.querySelectorAll('g.radial-node.is-dim'),function(g){var r=g.querySelector('.radial-mark').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  if(r.width<6||x<40||y<80||x>innerWidth-420||y>innerHeight-60)return false;var e=document.elementFromPoint(x,y);return e&&e.closest('g.radial-node')===g;});if(!g)return null;var r=g.querySelector('.radial-mark').getBoundingClientRect();return {id:g.getAttribute('data-radial-id'),x:r.left+r.width/2,y:r.top+r.height/2};})()`;
const RADIAL_NODE = (id) => `(function(){${GID}var g=gid('${id}'),f=getComputedStyle(g.querySelector('.radial-frame'));return {id:'${id}',cls:g.getAttribute('class'),opacity:getComputedStyle(g).opacity,frame:f.display==='none'?null:f.strokeWidth};})()`;
const RADIAL_GAP = (id) => `(function(){${GID}${OFFSET}var g=gid('${id}');return offset(g.querySelector('.radial-mark'),g.querySelector('.radial-frame'));})()`;
/* the frame's reach: its furthest point from the node's center, in world units */
const REACH = `function reachOf(f,n){var r=0;if(f.localName==='circle')r=+f.getAttribute('r');else if(f.localName==='rect'){var w=+f.getAttribute('width'),h=+f.getAttribute('height');r=Math.sqrt(w*w/4+h*h/4);}
  else f.getAttribute('points').trim().split(/\\s+/).forEach(function(pt){var q=pt.split(',').map(Number);r=Math.max(r,Math.hypot(q[0]-n.x,q[1]-n.y));});return r;}`;
/* the focus ring's inner edge less the focused frame's outer edge, from both lines' computed widths */
const FOCUS_CLEAR = `(function(){${GID}${REACH}var M=window.RADIAL_MAP,ring=document.querySelector('.radial-focus-ring');if(!ring)return null;var fid=M.state().selection.focus,g=gid(fid),f=g.querySelector('.radial-frame'),
  n=M.layout.nodes.find(function(x){return x.id===fid;}),k=M.view().k,rs=parseFloat(getComputedStyle(ring).strokeWidth),fc=getComputedStyle(f),fs=fc.display==='none'?0:parseFloat(fc.strokeWidth);
  var rc=new DOMPoint(+ring.getAttribute('cx'),+ring.getAttribute('cy')).matrixTransform(ring.getScreenCTM()),nc=new DOMPoint(n.x,n.y).matrixTransform(f.getScreenCTM());
  return {k:+k.toFixed(3),focus:fid,shape:f.localName,join:fc.strokeLinejoin,ringOff:+Math.hypot(rc.x-nc.x,rc.y-nc.y).toFixed(3),ringLine:rs,frameLine:fs,clearPx:+((+ring.getAttribute('r')-rs/2)-(reachOf(f,n)*k+fs/2)).toFixed(2)};})()`;
/* every leaf's own name and identifier line, as drawn (the text's box through its rotation), clear of the
   leaf's frame at its 2px line: the nearest point of each to the node's center lies past the frame's reach.
   Both sides are in client pixels: the center through the mark's own screen matrix, never M.project(), whose
   coordinates are the drawing's and sit below the page's bar */
const OWN_NAMES = `(function(){${REACH}var M=window.RADIAL_MAP,count={},out={names:0,ids:0,filled:0,least:null,bad:[]};
  M.layout.nodes.forEach(function(n){if(n.kind==='leaf')count[n.label]=(count[n.label]||0)+1;});
  var byName={},byId={};[].forEach.call(document.querySelectorAll('text.radial-lbl--leaf'),function(t){if(t.textContent)byName[t.textContent]=t;});
  [].forEach.call(document.querySelectorAll('text.radial-lbl--id'),function(t){if(t.textContent)byId[t.textContent]=t;});
  function quad(t){if(getComputedStyle(t).display==='none')return null;var b=t.getBBox(),m=t.getScreenCTM();if(!b.width)return null;
    return [[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]].map(function(p){return [m.a*p[0]+m.c*p[1]+m.e,m.b*p[0]+m.d*p[1]+m.f];});}
  function dist(c,P){var pos=0,neg=0,best=Infinity;for(var i=0;i<4;i++){var a=P[i],b=P[(i+1)%4],ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((c[0]-a[0])*ex+(c[1]-a[1])*ey)/(ex*ex+ey*ey)));
    best=Math.min(best,Math.hypot(a[0]+ex*t-c[0],a[1]+ey*t-c[1]));var cr=ex*(c[1]-a[1])-ey*(c[0]-a[0]);if(cr>0)pos++;if(cr<0)neg++;}return pos&&neg?best:0;}
  M.layout.nodes.forEach(function(n,i){if(n.kind!=='leaf')return;var g=document.getElementById(M.id+'-n'+i);if(!g)return;var mb=g.querySelector('.radial-mark').getBoundingClientRect();
    if(mb.right<0||mb.left>innerWidth||mb.bottom<0||mb.top>innerHeight)return;var ctm=g.querySelector('.radial-mark').getScreenCTM(),p=new DOMPoint(n.x,n.y).matrixTransform(ctm),c=[p.x,p.y],
      clear=reachOf(g.querySelector('.radial-frame'),n)*ctm.a+1;
    [[count[n.label]===1?byName[n.label]:null,'names'],[byId[n.id],'ids']].forEach(function(e){var q=e[0]&&quad(e[0]);if(!q)return;out[e[1]]++;
      if(g.querySelector('.radial-mark.surface-fill'))out.filled++;var margin=dist(c,q)-clear;if(out.least===null||margin<out.least)out.least=+margin.toFixed(2);if(margin<0)out.bad.push([n.id,e[1],+margin.toFixed(2)]);});});return out;})()`;
/* the leftmost, the topmost and the bottommost leaves: on a left ray the text runs back toward the center, and
   on a vertical ray a fixed screen offset would slide the text along the ray, onto the mark on an upward one */
const RAY_LEAVES = `(function(){var L=window.RADIAL_MAP.layout.nodes.filter(function(n){return n.kind==='leaf';}),by=function(f){return L.slice().sort(function(a,b){return f(a)-f(b);})[0];};
  var left=by(function(n){return Math.cos(n.ang);}),up=by(function(n){return Math.sin(n.ang);}),down=by(function(n){return -Math.sin(n.ang);});
  return {left:left.id,up:up.id,down:down.id,leftCos:+Math.cos(left.ang).toFixed(3),upSin:+Math.sin(up.ang).toFixed(3),downSin:+Math.sin(down.ang).toFixed(3)};})()`;
/* the first state-bearing mark drawn as a triangle: the largest reach for its radius */
const FIRST_TRIANGLE = `(function(){var M=window.RADIAL_MAP,hit=null;M.layout.nodes.some(function(n,i){var g=document.getElementById(M.id+'-n'+i),m=g&&g.querySelector('.radial-mark.surface-fill');
  if(m&&m.localName==='polygon'&&m.getAttribute('points').trim().split(/[\\s,]+/).length===6){hit=n.id;return true;}return false;});return hit;})()`;
/* from the Fit, zoom by a factor about a node (the API's zoom() takes a factor; the engine clamps it) */
const ZOOM_ON = (id, f) => `(async function(){var M=window.RADIAL_MAP;M.fit('explicit');await new Promise(function(r){setTimeout(r,500);});var q=M.project('${id}');M.zoom(${f},q.x,q.y);await new Promise(function(r){setTimeout(r,700);});return M.view().k;})()`;
/* every drawn relation path in order is the model's relation of a drawn plane between placed nodes, so each
   directed path's real target is known. A filled target: the arrowhead's tip (from the marker's own geometry:
   its path's furthest x past refX, at markerWidth over the viewBox, in stroke widths) lies in neither its fill
   nor its outline, and no point of the head lies in another filled mark. A washed target: the path keeps its
   full curve, ending at the target's center, so the head shows through the wash as it always did */
const HEADS = `(function(){var M=window.RADIAL_MAP,ix={};M.layout.nodes.forEach(function(n,i){ix[n.id]=i;});
  var rel=M.model.relations.filter(function(e){var pl=M.model.planes.get(e.plane);return pl&&pl.drawn!=='never'&&ix[e.from]!==undefined&&ix[e.to]!==undefined;}),paths=document.querySelectorAll('path.radial-edge');
  var out={paths:paths.length,relations:rel.length,solid:0,wash:0,tipInside:[],tipOnOther:[],headOnOther:[],maxCovered:0,washShortened:[],obscured:(M.report().obscuredHeads||[]).length};if(paths.length!==rel.length)return out;
  var solid=[];M.layout.nodes.forEach(function(n,i){var m=document.getElementById(M.id+'-n'+i).querySelector('.radial-mark.surface-fill');if(m)solid.push({id:n.id,m:m});});
  [].forEach.call(paths,function(p,k){if(!p.getAttribute('marker-end'))return;var e=rel[k],T=M.layout.nodes[ix[e.to]],tm=document.getElementById(M.id+'-n'+ix[e.to]).querySelector('.radial-mark');
    var d=p.getAttribute('d').trim().split(/[\\sMQ]+/).filter(Boolean).map(Number),ex=d[d.length-2],ey=d[d.length-1],px=d[d.length-4],py=d[d.length-3];
    if(!tm.classList.contains('surface-fill')){out.wash++;if(Math.hypot(ex-T.x,ey-T.y)>1e-6)out.washShortened.push(e.to);return;}out.solid++;
    if(Math.hypot(ex-px,ey-py)<1e-9){px=d[0];py=d[1];}
    var mk=document.getElementById(p.getAttribute('marker-end').slice(5,-1)),vb=mk.viewBox.baseVal,sw=parseFloat(getComputedStyle(p).strokeWidth),
        nums=mk.querySelector('path').getAttribute('d').match(/-?[\\d.]+/g).map(Number),xs=nums.filter(function(_,i){return i%2===0;}),ys=nums.filter(function(_,i){return i%2===1;}),
        s=Math.min(+mk.getAttribute('markerWidth')/vb.width,+mk.getAttribute('markerHeight')/vb.height)*sw,refX=+mk.getAttribute('refX'),
        L=Math.hypot(ex-px,ey-py),ux=(ex-px)/L,uy=(ey-py)/L,hw=(Math.max.apply(null,ys)-Math.min.apply(null,ys))/2*s,
        tip=[ex+ux*(Math.max.apply(null,xs)-refX)*s,ey+uy*(Math.max.apply(null,xs)-refX)*s],base=[ex-ux*(refX-Math.min.apply(null,xs))*s,ey-uy*(refX-Math.min.apply(null,xs))*s],len=Math.hypot(tip[0]-base[0],tip[1]-base[1]);
    var tp=new DOMPoint(tip[0],tip[1]);if(tm.isPointInFill(tp)||tm.isPointInStroke(tp))out.tipInside.push(e.to);
    solid.forEach(function(o){if(o.id!==e.to&&o.id!==e.from&&(o.m.isPointInFill(tp)||o.m.isPointInStroke(tp)))out.tipOnOther.push(e.from+'>'+e.to+' on '+o.id);});
    var total=0,hit={};for(var a=0;a<=1.0001;a+=0.1)for(var b=-1;b<=1.0001;b+=0.25){var w=hw*(1-a),q=new DOMPoint(base[0]+ux*a*len-uy*b*w,base[1]+uy*a*len+ux*b*w);total++;
      solid.forEach(function(o){if(o.id===e.to||o.id===e.from)return;if(o.m.isPointInFill(q)||o.m.isPointInStroke(q))hit[o.id]=(hit[o.id]||0)+1;});}
    Object.keys(hit).forEach(function(id){var f=hit[id]/total;out.headOnOther.push([e.from+'>'+e.to+' on '+id,+f.toFixed(3)]);out.maxCovered=Math.max(out.maxCovered,f);});});
  return out;})()`;
/* the arrow fixture: each relation into a filled mark, its tip from the marker's own geometry, whether the
   tip lies on any filled mark (target, source or other), and whether the circle through the tip around the
   target's center meets the target's painted shape anywhere (1,440 bearings, fill or stroke with its mitered joins):
   a head stopped short of the true reach clears the mark on every bearing it could arrive from */
const ARROWS = `(function(){var M=window.RADIAL_MAP,E=window.RADIAL_ARROWS.edges,ix={},by={};M.layout.nodes.forEach(function(n,i){ix[n.id]=i;by[n.id]=n;});
  function mark(id){return document.getElementById(M.id+'-n'+ix[id]).querySelector('.radial-mark');}
  var filled=[];M.layout.nodes.forEach(function(n){var m=mark(n.id);if(m&&m.classList.contains('surface-fill'))filled.push({id:n.id,m:m});});
  var paths=document.querySelectorAll('path.radial-edge'),reported=(M.report().obscuredHeads||[]).map(function(o){return E[o.key].id;}).sort(),rows=[];
  M.model.relations.forEach(function(e,k){var p=paths[k],T=by[e.to],A=by[e.from],tm=mark(e.to);if(!tm.classList.contains('surface-fill'))return;
    var d=p.getAttribute('d').trim().split(/[\\sMQ]+/).filter(Boolean).map(Number),ex=d[d.length-2],ey=d[d.length-1],px=d[d.length-4],py=d[d.length-3];
    var mk=document.getElementById(p.getAttribute('marker-end').slice(5,-1)),vb=mk.viewBox.baseVal,sw=parseFloat(getComputedStyle(p).strokeWidth),
        xs=mk.querySelector('path').getAttribute('d').match(/-?[\\d.]+/g).map(Number).filter(function(_,i){return i%2===0;}),
        s=Math.min(+mk.getAttribute('markerWidth')/vb.width,+mk.getAttribute('markerHeight')/vb.height)*sw,L=Math.hypot(ex-px,ey-py),
        tip=[ex+(ex-px)/L*(Math.max.apply(null,xs)-(+mk.getAttribute('refX')))*s,ey+(ey-py)/L*(Math.max.apply(null,xs)-(+mk.getAttribute('refX')))*s];
    var tp=new DOMPoint(tip[0],tip[1]),on=filled.filter(function(o){return o.m.isPointInFill(tp)||o.m.isPointInStroke(tp);}).map(function(o){return o.id;});
    var rad=Math.hypot(tip[0]-T.x,tip[1]-T.y),met=0;for(var a=0;a<1440;a++){var q=new DOMPoint(T.x+Math.cos(a*Math.PI/720)*rad,T.y+Math.sin(a*Math.PI/720)*rad);if(tm.isPointInFill(q)||tm.isPointInStroke(q))met++;}
    rows.push({id:E[e.key].id,from:e.from,to:e.to,shape:tm.localName,nl:+Math.hypot(T.x-A.x,T.y-A.y).toFixed(2),r:T.r,endFromTarget:+Math.hypot(ex-T.x,ey-T.y).toFixed(2),
      tipFromTarget:+rad.toFixed(2),tipOn:on,circleMeetsTarget:met,reported:reported.indexOf(E[e.key].id)>=0});});
  return {rows:rows,reported:reported};})()`;
/* the exported diagram, opened as its own SVG document with its own styles: its relation paths against the
   live ones, and each head into a filled mark measured there, as ARROWS measures the live drawing */
const ARROW_EXPORT = `(async function(){var M=window.RADIAL_MAP,E=window.RADIAL_ARROWS.edges,r=await M.service('export').run('diagram'),
  live=[].map.call(document.querySelectorAll('path.radial-edge'),function(p){return p.getAttribute('d');}),
  reported=(M.report().obscuredHeads||[]).map(function(o){return E[o.key].id;});
  var url=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml'})),f=document.createElement('iframe');
  f.style.cssText='position:absolute;left:-10000px;top:0;width:800px;height:800px;border:0';document.body.appendChild(f);
  await new Promise(function(res){f.onload=res;f.src=url;});
  var doc=f.contentDocument,win=f.contentWindow,paths=doc.querySelectorAll('path.radial-edge'),rows=[];
  var filled=[].map.call(doc.querySelectorAll('.radial-mark.surface-fill'),function(m){return {id:m.closest('[data-radial-id]').getAttribute('data-radial-id'),m:m};});
  M.model.relations.forEach(function(e,k){var p=paths[k];if(!p||!p.getAttribute('marker-end'))return;
    var tm=doc.querySelector('[data-radial-id="'+CSS.escape(e.to)+'"] .radial-mark');if(!tm||!tm.classList.contains('surface-fill'))return;
    var d=p.getAttribute('d').trim().split(/[\\sMQ]+/).filter(Boolean).map(Number),ex=d[d.length-2],ey=d[d.length-1],px=d[d.length-4],py=d[d.length-3];
    var mk=doc.getElementById(p.getAttribute('marker-end').slice(5,-1)),vb=mk.viewBox.baseVal,sw=parseFloat(win.getComputedStyle(p).strokeWidth),
        xs=mk.querySelector('path').getAttribute('d').match(/-?[\\d.]+/g).map(Number).filter(function(_,i){return i%2===0;}),
        s=Math.min(+mk.getAttribute('markerWidth')/vb.width,+mk.getAttribute('markerHeight')/vb.height)*sw,L=Math.hypot(ex-px,ey-py),o=(Math.max.apply(null,xs)-(+mk.getAttribute('refX')))*s,
        tp=new DOMPoint(ex+(ex-px)/L*o,ey+(ey-py)/L*o);
    rows.push({id:E[e.key].id,sw:sw,tipOn:filled.filter(function(q){return q.m.isPointInFill(tp)||q.m.isPointInStroke(tp);}).map(function(q){return q.id;}),reported:reported.indexOf(E[e.key].id)>=0});});
  var exp=[].map.call(paths,function(p){return p.getAttribute('d');});f.remove();URL.revokeObjectURL(url);
  return {ok:r.ok,live:live.length,exported:exp.length,same:JSON.stringify(live)===JSON.stringify(exp),rows:rows};})()`;
/* the inspector's state dot: the wash for a node asserting no state, the role solid for a state node */
const INSP_DOT = `(async function(){var M=window.RADIAL_MAP,out={};function pick(want){var c=M.layout.nodes.filter(function(n){return n.kind==='leaf'&&(want?n.state==='neutral':n.state&&n.state!=='neutral');});return c;}
  for(var w=0;w<2;w++){var c=pick(w===0),tried=0,hit=null;for(var i=0;i<c.length&&tried<80&&!hit;i++){tried++;M.select(c[i].id);await new Promise(function(r){setTimeout(r,40);});
    var d=document.querySelector('.radial-insp-dot');if(d){var cs=getComputedStyle(d);hit={id:c[i].id,wash:d.classList.contains('radial-sw--wash'),bg:cs.backgroundColor,before:getComputedStyle(d,'::before').opacity,
      role:(function(){var s=document.createElement('span');document.body.appendChild(s);s.style.color='var(--state-'+c[i].state+')';var v=getComputedStyle(s).color;s.remove();return v;})()};}}
    out[w===0?'neutral':'state']=hit||{tried:tried,found:false};}M.select(null);return out;})()`;
const inspDotOk = (o) => o.neutral.found !== false && o.neutral.wash && o.neutral.bg === 'rgba(0, 0, 0, 0)' && o.neutral.before === '0.15'
  && o.state.found !== false && !o.state.wash && o.state.bg === o.state.role;
/* every holed mark's hole is its chip, exactly, at the node's center */
const RADIAL_HOLES = `(function(){var M=window.RADIAL_MAP,n=0,bad=[];M.layout.nodes.forEach(function(nd,i){var g=document.getElementById(M.id+'-n'+i);if(!g)return;var c=g.querySelector('.radial-chip--hole');if(!c)return;n++;
  var m=g.querySelector('.radial-mark'),mk=document.getElementById(m.getAttribute('mask').slice(5,-1)),h=mk&&mk.querySelector('circle[style*="#000"]');if(!h){bad.push([nd.id,'no hole']);return;}
  ['cx','cy','r'].forEach(function(a){if(Math.abs(+h.getAttribute(a)-(+c.getAttribute(a)))>1e-9)bad.push([nd.id,a]);});
  if(Math.abs(+c.getAttribute('cx')-nd.x)>1e-6||Math.abs(+c.getAttribute('cy')-nd.y)>1e-6)bad.push([nd.id,'off center']);
  if(m.localName!=='circle'||+h.getAttribute('r')>=+m.getAttribute('r')*0.5)bad.push([nd.id,'not inside the ring']);});return {holes:n,bad:bad};})()`;
const PLATE = `(async function(){var r=await window.RADIAL_MAP.service('export').run('page'),s=r.svg,ids=(s.match(/mask="url\\(#([^)]+)\\)"/g)||[]).map(function(m){return m.slice(11,-2);});
  return {refs:ids.length,resolved:ids.filter(function(id){return s.indexOf('id="'+id+'"')>=0;}).length,frames:(s.match(/radial-frame/g)||[]).length,fillRef:/var\\(--surface-fill-color\\)/.test(s),
    stateTokens:(s.match(/--state-/g)||[]).length,assessmentTokens:(s.match(/--assessment-(favorable|caution|adverse):/g)||[]).length};})()`;

/* the visitor-facilities composition, under Criterion Assessment. Each assessed leaf at 100% of its role's
   value, by reference: its --st and its fill paint's color are var(--assessment-<role>), never a --state-*
   token; its chip a hole. Every unassessed leaf, container and the root keeps the 15% wash of var(--fg-1). */
const ASSESSED = ['favorable', 'caution', 'adverse'];
/* the assessment map, as values, never read from the owner: each role binds the foundation's physical value
   directly (criterion-assessment.css v0.3), green, yellow and red, the values earned, partial and deflated
   also bind: a shared family, never a shared meaning. One value in both themes. */
const ASSESSMENT_FILL = { favorable: 'rgb(56, 250, 56)', caution: 'rgb(250, 250, 56)', adverse: 'rgb(250, 56, 56)' };
const CRITERION_PAINT = `(function(){${RESOLVE}var M=window.RADIAL_MAP,A=${JSON.stringify(ASSESSED)},V=${JSON.stringify(ASSESSMENT_FILL)},out={filled:{},wash:{},bad:[]},fg=res('var(--fg-1)');
  out.fgResolves=!!getComputedStyle(document.documentElement).getPropertyValue('--fg-1').trim();M.layout.nodes.forEach(function(n,i){
  var g=document.getElementById(M.id+'-n'+i);if(!g)return;var m=g.querySelector('.radial-mark'),c=getComputedStyle(m),st=g.style.getPropertyValue('--st'),sf=g.style.getPropertyValue('--surface-fill-color');
  if(/--state-/.test(st+sf))out.bad.push([n.id,'a --state- token',st,sf]);
  if(n.kind==='leaf'&&A.indexOf(n.state)>=0){out.filled[n.state]=(out.filled[n.state]||0)+1;var tok='var(--assessment-'+n.state+')',want=res(tok);
    if(st!==tok||sf!==tok)out.bad.push([n.id,'reference',st,sf]);
    if(!m.classList.contains('surface-fill')||c.fill!==want||c.stroke!==want||c.fillOpacity!=='1')out.bad.push([n.id,'fill',c.fill,want,c.fillOpacity]);
    if(c.fill!==V[n.state])out.bad.push([n.id,'assessment map',n.state,c.fill]);
    var chip=g.querySelector('.radial-chip');if(chip){var mk=m.getAttribute('mask'),el=mk&&document.getElementById(mk.slice(5,-1));if(!el||!el.querySelector('circle[style*="#000"]')||getComputedStyle(chip).fill!=='none')out.bad.push([n.id,'chip hole']);}}
  else{var w=n.kind==='leaf'?n.state:n.kind;out.wash[w]=(out.wash[w]||0)+1;
    if(st!=='var(--fg-1)'||sf!==''||m.classList.contains('surface-fill')||c.fill!==fg||c.stroke!==fg||c.fillOpacity!=='0.15')out.bad.push([n.id,'wash',st,c.fill,c.fillOpacity]);}});
  return out;})()`;
const criterionPaintOk = (o) => o.bad.length === 0 && o.fgResolves && JSON.stringify(o.filled) === JSON.stringify({ caution: 103, favorable: 26, adverse: 70 }) &&
  o.wash.unassessed === 21 && o.wash.container === 28 && o.wash.root === 1 && Object.keys(o.wash).length === 3;
/* every color each painted surface of the instance resolves: each mark, each legend, facet and chooser
   swatch, and the inspector's dot for an assessed leaf of each role, with their ::before and ::after.
   The chooser opens by a dispatched click where marks crowd one point: the most roles, a washed one
   preferred, so its swatches show a fill and the wash. */
const PAINTED = `(async function(){var M=window.RADIAL_MAP,stage=document.querySelector('.radial-stage'),wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});},
  props=['fill','stroke','color','backgroundColor','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','boxShadow','outlineColor'],
  out={marks:[],legend:[],facet:[],dot:[],chooser:[]};
  function read(e){var v=[];[null,'::before','::after'].forEach(function(ps){var c=getComputedStyle(e,ps);props.forEach(function(p){v.push(c[p]);});});return v.join('|');}
  M.layout.nodes.forEach(function(n,i){var g=document.getElementById(M.id+'-n'+i);if(g)out.marks.push([n.id,read(g.querySelector('.radial-mark'))]);});
  [].forEach.call(document.querySelectorAll('.radial-legend-sw'),function(e,i){out.legend.push([i,read(e)]);});
  var f=M.service('facets');f.open(true);await wait(250);[].forEach.call(document.querySelectorAll('.radial-facet-sw'),function(e,i){out.facet.push([i,read(e)]);});f.open(false);await wait(150);
  for(var a=0;a<3;a++){var role=${JSON.stringify(ASSESSED)}[a],leaf=M.layout.nodes.find(function(n){return n.kind==='leaf'&&n.state===role;});M.select(leaf.id);await wait(120);
    var d=document.querySelector('.radial-insp-dot');out.dot.push([role,d?read(d):null]);}
  M.select(null);await wait(120);
  if(!window.__chooserAt){var L=M.layout.nodes.filter(function(n){return n.kind!=='root';}),best=null;
    for(var i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++){var p=M.project(L[i].id),q=M.project(L[j].id);if(Math.hypot(p.x-q.x,p.y-q.y)>30)continue;
      var x=(p.x+q.x)/2,y=(p.y+q.y)/2,t=M.tap(x,y);if(t.action!=='choose')continue;
      var roles=t.shown.map(function(id){var n=M.layout.nodes.find(function(z){return z.id===id;});return n.kind==='leaf'?n.state:n.kind;}).filter(function(r,k,s){return s.indexOf(r)===k;});
      var score=roles.length+(roles.some(function(r){return ${JSON.stringify(ASSESSED)}.indexOf(r)<0;})?1:0);
      if(!best||score>best.score)best={x:x,y:y,roles:roles,shown:t.shown,score:score};}
    window.__chooserAt=best;}
  var at=window.__chooserAt;if(at){var r=stage.getBoundingClientRect();stage.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+at.x,clientY:r.top+at.y}));await wait(150);
    [].forEach.call(document.querySelectorAll('.radial-chooser-sw'),function(e,i){out.chooser.push([i,read(e)]);});
    stage.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+4,clientY:r.top+4}));await wait(120);}
  out.chooserRoles=at?at.roles:null;out.chooserOpenAfter=!!document.querySelector('.radial-chooser');return out;})()`;
/* a stylesheet placed last, its rules !important, to hold a token at a sentinel value */
const OVERRIDE = (css) => `(function(){var s=document.createElement('style');s.setAttribute('data-test-override','');s.textContent=${JSON.stringify(css)};document.head.appendChild(s);return new Promise(function(r){setTimeout(r,80);});})()`;
const NO_OVERRIDE = `(function(){[].forEach.call(document.querySelectorAll('style[data-test-override]'),function(s){s.remove();});return new Promise(function(r){setTimeout(r,80);});})()`;
/* every Spectral State role token at one sentinel value: a Criterion surface that read any of them would show it */
const STATE_SENTINEL = ':root{' + ['earned', 'partial', 'held', 'deflated', 'structural', 'proposed', 'neutral'].map((r) => `--state-${r}:rgb(1,2,3) !important`).join(';') + '}';
const SENTINEL = 'rgb(1, 2, 3)', FAVORABLE_SENTINEL = ':root{--assessment-favorable:rgb(4,5,6) !important}';
/* where the sentinel shows, and which surfaces changed between two readings */
const sentinelHits = (o) => ['marks', 'legend', 'facet', 'dot', 'chooser'].flatMap((k) => o[k].filter(([, v]) => v && v.includes(SENTINEL)).map(([id]) => k + ':' + id));
const changed = (a, b, k) => a[k].filter(([id, v], i) => !b[k][i] || b[k][i][0] !== id || b[k][i][1] !== v).map(([id]) => id);
const paintedCounts = (o) => ({ marks: o.marks.length, legend: o.legend.length, facet: o.facet.length, dot: o.dot.filter((d) => d[1]).length, chooser: o.chooser.length });
/* the sentinel reaches nothing painted, and nothing painted moves; every surface was read */
const sentinelOk = (before, after) => sentinelHits(after).length === 0 && ['marks', 'legend', 'facet', 'dot', 'chooser'].every((k) => changed(before, after, k).length === 0) &&
  before.marks.length === 249 && before.legend.length === 3 && before.facet.length === 3 && before.dot.every((d) => d[1]) && before.chooser.length >= 2;
/* the favorable value moved: exactly the favorable marks change, each to it, and only the favorable rows of the key and the facet */
const favorableOk = (before, after, favorable) => {
  const moved = changed(before, after, 'marks').sort();
  return JSON.stringify(moved) === JSON.stringify([...favorable].sort()) && moved.length === 26 &&
    after.marks.filter(([id]) => favorable.includes(id)).every(([, v]) => v.startsWith('rgb(4, 5, 6)|rgb(4, 5, 6)|')) &&
    JSON.stringify(changed(before, after, 'legend')) === '[0]' && JSON.stringify(changed(before, after, 'facet')) === '[0]' &&
    JSON.stringify(changed(before, after, 'dot')) === '["favorable"]';
};
const FAVORABLE_IDS = `window.RADIAL_MAP.layout.nodes.filter(function(n){return n.kind==='leaf'&&n.state==='favorable';}).map(function(n){return n.id;})`;

/* the step-free-access composition, under Evidence State. A leaf in a chromatic role at 100% of its role's value, by
   reference: its --st and its fill paint's color are var(--evidence-<role>), never a --state-* or --assessment-* token;
   its chip a hole. A not-yet-testable leaf hollow: its mark, and a ring's chip, carry their hollow class and no fill
   paint, a transparent inside at full opacity (never the 15% wash), and a dashed edge in lavender-gray at a visible
   width. Every unrecorded leaf, container and the root keeps the 15% wash of var(--fg-1). */
const EV_FILLED = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved'];
/* the evidence map, as values, never read from the owner: each role binds the foundation's physical value directly
   (evidence-state.css v0.5), green, yellow, orange, red, the emphasis cyan and lavender-gray, one value in both themes */
const EVIDENCE_FILL = { supported: 'rgb(56, 250, 56)', 'partially-supported': 'rgb(250, 250, 56)', weakened: 'rgb(255, 128, 0)',
                        contradicted: 'rgb(250, 56, 56)', unresolved: 'rgb(0, 190, 255)', 'not-yet-testable': 'rgb(133, 126, 145)' };
const EVIDENCE_COUNTS = [['contradicted', 29], ['partially-supported', 73], ['supported', 16], ['unresolved', 23], ['weakened', 42]];
const EVIDENCE_PAINT = `(function(){${RESOLVE}var M=window.RADIAL_MAP,A=${JSON.stringify(EV_FILLED)},V=${JSON.stringify(EVIDENCE_FILL)},out={filled:{},hollow:0,wash:{},bad:[]},fg=res('var(--fg-1)'),T='rgba(0, 0, 0, 0)';
  M.layout.nodes.forEach(function(n,i){
  var g=document.getElementById(M.id+'-n'+i);if(!g)return;var m=g.querySelector('.radial-mark'),c=getComputedStyle(m),st=g.style.getPropertyValue('--st'),sf=g.style.getPropertyValue('--surface-fill-color'),chip=g.querySelector('.radial-chip');
  if(/--state-|--assessment-/.test(st+sf))out.bad.push([n.id,'a foreign token',st,sf]);
  if(n.kind==='leaf'&&A.indexOf(n.state)>=0){out.filled[n.state]=(out.filled[n.state]||0)+1;var tok='var(--evidence-'+n.state+')',want=res(tok);
    if(st!==tok||sf!==tok)out.bad.push([n.id,'reference',st,sf]);
    if(!m.classList.contains('surface-fill')||m.classList.contains('radial-mark--hollow')||c.fill!==want||c.stroke!==want||c.fillOpacity!=='1')out.bad.push([n.id,'fill',c.fill,want,c.fillOpacity]);
    if(c.fill!==V[n.state])out.bad.push([n.id,'evidence map',n.state,c.fill]);
    if(chip){var mk=m.getAttribute('mask'),el=mk&&document.getElementById(mk.slice(5,-1));if(!el||!el.querySelector('circle[style*="#000"]')||getComputedStyle(chip).fill!=='none')out.bad.push([n.id,'chip hole']);}}
  else if(n.kind==='leaf'&&n.state==='not-yet-testable'){out.hollow++;
    if(st!=='var(--evidence-not-yet-testable)'||sf!=='')out.bad.push([n.id,'hollow reference',st,sf]);
    if(!m.classList.contains('radial-mark--hollow')||m.classList.contains('surface-fill')||m.getAttribute('mask'))out.bad.push([n.id,'hollow class',m.getAttribute('class')]);
    if(c.fill!==T||c.fillOpacity!=='1')out.bad.push([n.id,'hollow inside',c.fill,c.fillOpacity]);
    if(c.stroke!==V['not-yet-testable']||c.strokeOpacity!=='1')out.bad.push([n.id,'hollow edge',c.stroke]);
    if(c.strokeDasharray==='none'||!(parseFloat(c.strokeWidth)>0))out.bad.push([n.id,'dashed',c.strokeDasharray,c.strokeWidth]);
    if(chip){var cc=getComputedStyle(chip);if(!chip.classList.contains('radial-chip--hollow')||cc.fill!==T||cc.stroke!==V['not-yet-testable']||cc.strokeDasharray==='none')out.bad.push([n.id,'hollow chip',cc.fill,cc.strokeDasharray]);}}
  else{var w=n.kind==='leaf'?n.state:n.kind;out.wash[w]=(out.wash[w]||0)+1;
    if(st!=='var(--fg-1)'||sf!==''||m.classList.contains('surface-fill')||m.classList.contains('radial-mark--hollow')||c.fill!==fg||c.stroke!==fg||c.fillOpacity!=='0.15')out.bad.push([n.id,'wash',st,c.fill,c.fillOpacity]);}});
  return out;})()`;
const evidencePaintOk = (o) => o.bad.length === 0 && JSON.stringify(Object.entries(o.filled).sort()) === JSON.stringify(EVIDENCE_COUNTS) && o.hollow === 21 &&
  o.wash.unrecorded === 16 && o.wash.container === 28 && o.wash.root === 1 && Object.keys(o.wash).length === 3;
const badBy = (o, why) => o.bad.filter((x) => x[1] === why).length;
/* the page plate: the six evidence tokens, no --state- or --assessment- token, every mask it references resolving, no
   frame, the fill paint by reference; each not-yet-testable mark keeping its class and a rule with no fill and a dashed edge */
const EVIDENCE_PLATE = `(async function(){var r=await window.RADIAL_MAP.service('export').run('page'),s=r.svg,ids=(s.match(/mask="url\\(#([^)]+)\\)"/g)||[]).map(function(m){return m.slice(11,-2);});
  var rules=s.slice(0,Math.max(0,s.indexOf('</style>'))).split('}').filter(function(x){return /radial-mark--hollow[^{]*\\{/.test(x);}).map(function(x){var b=x.slice(x.indexOf('{')+1);
    return [(/(?:^|;)fill:([^;]*)/.exec(b)||[])[1],(/stroke-dasharray:([^;]*)/.exec(b)||[])[1]];});
  return {refs:ids.length,resolved:ids.filter(function(id){return s.indexOf('id="'+id+'"')>=0;}).length,frames:(s.match(/radial-frame/g)||[]).length,fillRef:/var\\(--surface-fill-color\\)/.test(s),
    stateTokens:(s.match(/--state-/g)||[]).length,assessmentTokens:(s.match(/--assessment-/g)||[]).length,evidenceTokens:(s.match(/--evidence-(supported|partially-supported|weakened|contradicted|unresolved|not-yet-testable):/g)||[]).length,
    hollow:(s.match(/<[a-z]+ class="radial-mark radial-mark--hollow"/g)||[]).length,rules:rules};})()`;
/* not yet testable's edge as drawn: each such mark's computed dash, gap and line in world units, and the same times the mark's
   own screen scale, at 1x device pixels; a ring's chip in world units; the drawing's floor factor as set */
const HOLLOW_EDGE = `(function(){var M=window.RADIAL_MAP,k=M.view().k,out={k:k,floor:document.querySelector('.radial-svg').style.getPropertyValue('--radial-hollow-floor'),n:0,marks:[],chips:[],bad:[]};
  M.layout.nodes.forEach(function(n,i){if(n.state!=='not-yet-testable')return;var g=document.getElementById(M.id+'-n'+i);if(!g)return;out.n++;
    var m=g.querySelector('.radial-mark'),c=getComputedStyle(m),s=m.getScreenCTM().a,da=c.strokeDasharray.split(/[\\s,]+/).map(parseFloat),w=parseFloat(c.strokeWidth);
    if(c.fill!=='rgba(0, 0, 0, 0)'||c.fillOpacity!=='1'||c.strokeDasharray==='none')out.bad.push([n.id,c.fill,c.fillOpacity,c.strokeDasharray]);
    out.marks.push([n.id,c.strokeDasharray,c.strokeWidth,da[0]*s,da[1]*s,w*s]);
    var ch=g.querySelector('.radial-chip');if(ch){var cc=getComputedStyle(ch);out.chips.push([n.id,cc.strokeDasharray,cc.strokeWidth]);}});
  return out;})()`;
/* the floor: on screen no dash under 2px, no gap under 1.33px and no line under 1px, on every such mark (to the 0.001px the
   computed style is read to). A ring's chip lengthens its 1.4 and 0.9 by the mark's own factor and keeps its 1-unit line */
const FLOOR_EPS = 1e-3;
const nums = (s) => s.split(/[\s,]+/).map(parseFloat);
const chipKeeps = (h) => h.chips.length === 5 && h.chips.every(([id, da, w]) => { const m = h.marks.find((x) => x[0] === id), f = nums(m[1])[0] / 2.4, c = nums(da);
  return w === '1px' && Math.abs(c[0] - 1.4 * f) < FLOOR_EPS && Math.abs(c[1] - 0.9 * f) < FLOOR_EPS; });
const floorFails = (h) => h.marks.filter(([, , , d, g, w]) => !(d >= 2 - FLOOR_EPS && g >= 4 / 3 - FLOOR_EPS && w >= 1 - FLOOR_EPS)).map((x) => x[0]);
const floorOk = (h) => h.n === 21 && h.bad.length === 0 && floorFails(h).length === 0 && chipKeeps(h);
/* zoomed in, past the floor: the edge at its world size, the marks' 1.5 width dashed 2.4 and 1.6, a ring's chip 1.4 and 0.9 on
   1, so it scales with the mark */
const worldEdge = (h) => h.n === 21 && h.bad.length === 0 && h.k >= 2 / 2.4 && h.marks.every(([, da, w]) => da === '2.4px, 1.6px' && w === '1.5px') &&
  h.chips.length === 5 && h.chips.every(([, da, w]) => da === '1.4px, 0.9px' && w === '1px');
/* what a check reports of a reading: the zoom, the factor, and the least dash, gap and line on screen */
const edgeRead = (h) => ({ k: +h.k.toFixed(4), floor: h.floor || null, n: h.n, bad: h.bad.length, dashPx: +Math.min(...h.marks.map((x) => x[3])).toFixed(3),
  gapPx: +Math.min(...h.marks.map((x) => x[4])).toFixed(3), linePx: +Math.min(...h.marks.map((x) => x[5])).toFixed(3), chip: h.chips[0] ? h.chips[0].slice(1) : null });
/* zoomed out until the zoom stops falling: the engine's floor of the camera */
const ZOOM_MIN = `(async function(){var M=window.RADIAL_MAP,last=-1;for(var i=0;i<40&&M.view().k!==last;i++){last=M.view().k;M.zoom(0.5);await new Promise(function(r){setTimeout(r,150);});}
  await new Promise(function(r){setTimeout(r,300);});return M.view().k;})()`;
const FIT = `(async function(){window.RADIAL_MAP.fit('explicit');await new Promise(function(r){setTimeout(r,600);});return window.RADIAL_MAP.view().k;})()`;
/* one not-yet-testable leaf of each shape: a circle, a ring, a rounded square, a diamond and a triangle */
const HOLLOW_SHAPES = `(function(){var M=window.RADIAL_MAP,seen={},out=[];M.layout.nodes.forEach(function(n,i){if(n.state!=='not-yet-testable')return;var g=document.getElementById(M.id+'-n'+i),m=g.querySelector('.radial-mark'),
  sh=m.localName+(m.localName==='polygon'?m.getAttribute('points').trim().split(/[\\s,]+/).length/2:'')+(g.querySelector('.radial-chip')?'ring':'');if(!seen[sh]){seen[sh]=1;out.push(n.id);}});return out;})()`;
/* each of those leaves selected: its frame's line, from its computed width, stands clear of the hollow edge as drawn, from the
   mark's computed width: the frame's offset beyond the painted edge (OFFSET) less half its own line */
const HOLLOW_FRAME = (ids) => `(async function(){${GID}${OFFSET}var M=window.RADIAL_MAP,out=[];for(var id of ${JSON.stringify(ids)}){M.select(id);await new Promise(function(r){setTimeout(r,120);});
  var g=gid(id),f=g.querySelector('.radial-frame'),o=offset(g.querySelector('.radial-mark'),f),fw=parseFloat(getComputedStyle(f).strokeWidth);
  out.push({id:id,shape:o.shape,k:o.k,beyond:o.beyond,frameLine:fw,clearPx:+(o.beyond-fw/2).toFixed(2),spread:o.spread});}M.select(null);await new Promise(function(r){setTimeout(r,120);});return out;})()`;
const frameClear = (rows) => rows.length === 5 && rows.every((r) => r.frameLine === 2 && r.clearPx >= 3.25 - 0.05);
/* the relations: every drawn path, and report().obscuredHeads, as read now; each directed relation into a not-yet-testable leaf
   is cut short of the leaf, as one into a filled leaf is: its head's tip (from the marker's own geometry, as HEADS finds it) lies
   neither inside the mark nor on its dashed edge, so it ends at the edge and the leaf's open inside stays open */
const HOLLOW_HEADS = `(function(){var M=window.RADIAL_MAP,ix={};M.layout.nodes.forEach(function(n,i){ix[n.id]=i;});
  var rel=M.model.relations.filter(function(e){var pl=M.model.planes.get(e.plane);return pl&&pl.drawn!=='never'&&ix[e.from]!==undefined&&ix[e.to]!==undefined;}),paths=document.querySelectorAll('path.radial-edge');
  var out={paths:paths.length,relations:rel.length,into:0,shortened:[],tipInside:[],drawn:'',obscured:JSON.stringify(M.report().obscuredHeads||[])};if(paths.length!==rel.length)return out;
  [].forEach.call(paths,function(p,k){out.drawn+=p.getAttribute('d')+(p.getAttribute('marker-end')||'')+'|';var e=rel[k],T=M.layout.nodes[ix[e.to]];if(!p.getAttribute('marker-end')||T.state!=='not-yet-testable')return;out.into++;
    var d=p.getAttribute('d').trim().split(/[\\sMQ]+/).filter(Boolean).map(Number),ex=d[d.length-2],ey=d[d.length-1],px=d[d.length-4],py=d[d.length-3];
    if(Math.hypot(ex-T.x,ey-T.y)>1e-6)out.shortened.push(e.from+'>'+e.to);
    var tm=document.getElementById(M.id+'-n'+ix[e.to]).querySelector('.radial-mark'),mk=document.getElementById(p.getAttribute('marker-end').slice(5,-1)),vb=mk.viewBox.baseVal,sw=parseFloat(getComputedStyle(p).strokeWidth),
        xs=mk.querySelector('path').getAttribute('d').match(/-?[\\d.]+/g).map(Number).filter(function(_,i){return i%2===0;}),s=Math.min(+mk.getAttribute('markerWidth')/vb.width,+mk.getAttribute('markerHeight')/vb.height)*sw,
        L=Math.hypot(ex-px,ey-py)||1,o=(Math.max.apply(null,xs)-(+mk.getAttribute('refX')))*s,tp=new DOMPoint(ex+(ex-px)/L*o,ey+(ey-py)/L*o);
    if(tm.isPointInFill(tp)||tm.isPointInStroke(tp))out.tipInside.push(e.from+'>'+e.to);});return out;})()`;
/* the directed relations drawn always into a not-yet-testable leaf, [from, to] */
const HOLLOW_INTO = `(function(){var M=window.RADIAL_MAP,by={};M.layout.nodes.forEach(function(n){by[n.id]=n;});
  return M.model.relations.filter(function(e){var pl=M.model.planes.get(e.plane);return pl&&pl.directed&&pl.drawn==='always'&&by[e.from]&&by[e.to]&&by[e.to].state==='not-yet-testable';}).map(function(e){return [e.from,e.to];});})()`;
/* a leaf on screen and large: from the Fit, zoomed to the zoom's end about it, then focused, which brings it into the room the
   chrome leaves; its mark's box, to the pixel, and whether the mark is what lies at its center */
const HOLLOW_PLACE = (id) => `(async function(){${GID}var M=window.RADIAL_MAP;M.fit('explicit');await new Promise(function(r){setTimeout(r,500);});var q=M.project('${id}');M.zoom(100,q.x,q.y);
  await new Promise(function(r){setTimeout(r,500);});M.focus('${id}');await new Promise(function(r){setTimeout(r,500);});
  var g=gid('${id}'),b=g.querySelector('.radial-mark').getBoundingClientRect(),c=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
  return {k:M.view().k,onTop:!!c&&c.closest('g.radial-node')===g,clip:{x:Math.floor(b.left)-2,y:Math.floor(b.top)-2,width:Math.ceil(b.width)+4,height:Math.ceil(b.height)+4}};})()`;
/* two screenshots of that box, with the relations shown and hidden, compared inside the mark: every pixel whose point lies in the
   mark's shape at least 1.2 world units from its outline, so the dashed edge and its antialiasing are left out */
const HOLLOW_INSIDE = (id, clip, shown, hidden) => `(async function(){${GID}var m=gid('${id}').querySelector('.radial-mark'),inv=m.getScreenCTM().inverse(),clip=${JSON.stringify(clip)};
  async function px(b64){var bmp=await createImageBitmap(await (await fetch('data:image/png;base64,'+b64)).blob()),cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;
    var c=cv.getContext('2d');c.drawImage(bmp,0,0);var o={w:cv.width,h:cv.height,d:c.getImageData(0,0,cv.width,cv.height).data};cv.width=0;cv.height=0;return o;}
  var A=await px('${shown}'),B=await px('${hidden}'),n=0,differ=0,max=0;
  for(var y=0;y<A.h;y++)for(var x=0;x<A.w;x++){var w=new DOMPoint(clip.x+x+0.5,clip.y+y+0.5).matrixTransform(inv);if(!m.isPointInFill(w))continue;var ok=true;
    for(var t=0;t<8&&ok;t++){var a=t*Math.PI/4;if(!m.isPointInFill(new DOMPoint(w.x+Math.cos(a)*1.2,w.y+Math.sin(a)*1.2)))ok=false;}if(!ok)continue;
    n++;var i=(y*A.w+x)*4,dd=Math.max(Math.abs(A.d[i]-B.d[i]),Math.abs(A.d[i+1]-B.d[i+1]),Math.abs(A.d[i+2]-B.d[i+2]));if(dd>max)max=dd;if(dd>16)differ++;}
  return {id:'${id}',inside:n,differ:differ,max:max};})()`;
/* the page plate as pixels, at each not-yet-testable mark: along the mark's own outline, at half-pixel steps, each pixel's share
   of the way from the plate's ground (its gradient, computed from --bg-from and --bg-to) to lavender-gray, counted into runs of
   dash (0.55 or more) and gap (0.3 or less); and inside it, at least 1.5 units from its edge and, in a ring, clear of its chip,
   the lower quartile of each pixel's largest channel difference from the ground: a relation line and its head, which end at
   a hollow mark's center, are outvoted, where a wash or a fill raises every pixel inside.
   With it the plate's bytes and the rule it gives a hollow mark */
const PLATE_PIXELS = `(async function(){var M=window.RADIAL_MAP;
  function rgb(v){var s=document.createElement('span');document.body.appendChild(s);s.style.color=v;var c=getComputedStyle(s).color;s.remove();return c.match(/[\\d.]+/g).slice(0,3).map(Number);}
  var r=await M.service('export').run('page'),svg=r.svg,vb=/viewBox="0 0 ([\\d.]+) ([\\d.]+)"/.exec(svg),sc=r.width/(+vb[1]);
  var tr=/<g class="radial-world" transform="translate\\(([-\\d.e]+) ([-\\d.e]+)\\) scale\\(([-\\d.e]+)\\)"/.exec(svg);if(!tr)return null;var tx=+tr[1],ty=+tr[2],k=+tr[3];
  var bmp=await createImageBitmap(r.blob),cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;var cx=cv.getContext('2d');cx.drawImage(bmp,0,0);
  var D=cx.getImageData(0,0,cv.width,cv.height).data,W=cv.width,H=cv.height;cv.width=0;cv.height=0;
  var A=rgb('var(--bg-from)'),B=rgb('var(--bg-to)'),Lv=rgb('var(--evidence-not-yet-testable)');
  function at(x,y){var i=(Math.floor(y)*W+Math.floor(x))*4;return [D[i],D[i+1],D[i+2]];}
  function ground(x,y){var t=(x/W+1-y/H)/2;return [0,1,2].map(function(c){return A[c]+(B[c]-A[c])*t;});}
  function share(x,y){var p=at(x,y),g=ground(x,y),n=0,d=0;for(var c=0;c<3;c++){n+=(p[c]-g[c])*(Lv[c]-g[c]);d+=(Lv[c]-g[c])*(Lv[c]-g[c]);}return n/d;}
  function off(x,y){var p=at(x,y),g=ground(x,y);return Math.max(Math.abs(p[0]-g[0]),Math.abs(p[1]-g[1]),Math.abs(p[2]-g[2]));}
  function P(w){return [(tx+w[0]*k)*sc,(ty+w[1]*k)*sc];}
  var rule=(svg.slice(0,svg.indexOf('</style>')).split('}').filter(function(x){return /radial-mark--hollow[^{]*\\{/.test(x);})[0]||''),out={unit:+(k*sc).toFixed(4),svg:svg,rule:[(/stroke-dasharray:([^;]*)/.exec(rule)||[])[1],(/stroke-width:([^;]*)/.exec(rule)||[])[1]],marks:[]};
  M.layout.nodes.forEach(function(n,i){if(n.state!=='not-yet-testable')return;var g=document.getElementById(M.id+'-n'+i),m=g.querySelector('.radial-mark'),edge=[],step=0.5/(k*sc);
    function along(a,b){var len=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.ceil(len/step));for(var j=0;j<N;j++)edge.push([a[0]+(b[0]-a[0])*j/N,a[1]+(b[1]-a[1])*j/N]);}
    if(m.localName==='circle'){var R=+m.getAttribute('r'),N=Math.ceil(2*Math.PI*R/step);for(var j=0;j<N;j++){var a=2*Math.PI*j/N;edge.push([n.x+R*Math.cos(a),n.y+R*Math.sin(a)]);}}
    else if(m.localName==='polygon'){var v=m.getAttribute('points').trim().split(/[\\s,]+/).map(Number);for(var e=0;e<v.length;e+=2)along([v[e],v[e+1]],[v[(e+2)%v.length],v[(e+3)%v.length]]);}
    else{var x0=+m.getAttribute('x'),y0=+m.getAttribute('y'),w=+m.getAttribute('width'),h=+m.getAttribute('height'),q=+m.getAttribute('rx');
      along([x0+q,y0],[x0+w-q,y0]);along([x0+w,y0+q],[x0+w,y0+h-q]);along([x0+w-q,y0+h],[x0+q,y0+h]);along([x0,y0+h-q],[x0,y0+q]);}
    var dash=0,gap=0,st=null;edge.forEach(function(w){var p=P(w),t=share(p[0],p[1]),c=t>=0.55?'dash':t<=0.3?'gap':st;if(c&&c!==st){if(c==='dash')dash++;else gap++;st=c;}});
    var ring=!!g.querySelector('.radial-chip'),xs=edge.map(function(w){return w[0];}),ys=edge.map(function(w){return w[1];}),inside=[];
    for(var y=Math.min.apply(null,ys);y<=Math.max.apply(null,ys);y+=0.5)for(var x=Math.min.apply(null,xs);x<=Math.max.apply(null,xs);x+=0.5){
      if(!m.isPointInFill(new DOMPoint(x,y))||(ring&&Math.hypot(x-n.x,y-n.y)<3))continue;
      if(edge.some(function(w){return Math.hypot(w[0]-x,w[1]-y)<1.5;}))continue;var p=P([x,y]);inside.push(off(p[0],p[1]));}
    inside.sort(function(a,b){return a-b;});
    out.marks.push([n.id,m.localName+(ring?' ring':''),dash,gap,inside.length,inside.length?inside[inside.length>>2]:null]);});
  return out;})()`;
const plateHollow = (x) => !!x && x.marks.length === 21 && x.marks.every(([, , d, g, n, med]) => d >= 4 && g >= 4 && n >= 8 && med <= 8);
const plateRead = (x) => x && ({ unit: x.unit, rule: x.rule, marks: x.marks.length, leastDashes: Math.min(...x.marks.map((m) => m[2])), leastGaps: Math.min(...x.marks.map((m) => m[3])),
  worstInside: +Math.max(...x.marks.map((m) => m[5])).toFixed(2), fails: x.marks.filter(([, , d, g, n, med]) => !(d >= 4 && g >= 4 && n >= 8 && med <= 8)).slice(0, 3) });
/* the published mount of the step-free-access composition, again: after a module copy is planted */
const REMOUNT_ACCESS = `(function(){var S=window.RADIAL_ACCESS,N=window.RADIAL_NEUTRAL;window.RADIAL_MAP.destroy();
  window.RADIAL_MAP=window.DIAGRAM_RADIAL.mount({host:document.querySelector('[data-radial]'),data:S.data,adapter:N.adapterFor(S.data,S.adapter),modules:N.modules});
  return new Promise(function(r){setTimeout(r,600);});})()`;

/* not yet testable's mark at the default Fit, on screen, in its device pixels. The marks there are small: a leaf's circle is drawn at a
   radius of about 2 CSS px with the floored 1px line, at 1x on a desktop, and of about 1 CSS px, 2 device px, at 2x on a phone; so this
   reads what those pixels can carry. Three screenshots at the device's own pixels, with the relations and the names hidden so the marks
   are read alone (V8 reads a relation's head at a hollow mark): A as drawn; S, the reference, the hollow edge drawn solid by a test style;
   G, the ground, every leaf's mark hidden. For each not-yet-testable circle (no ring) and each unrecorded one whose ground is even (no
   other drawing under it: its channels within 24 levels across its box) and whose center the mark itself takes: on its outline, every
   device pixel the solid reference covers by half or more, in order round the circle, read as on (A's share of it toward lavender-gray
   0.7 of the reference's or more) or off (0.3 or less), the runs of each counted; the share of the reference's paint the outline holds;
   and inside it, every device pixel whose center is half a device pixel or more inside the line's inner edge, its largest channel
   difference from the ground */
const HOLLOW_QUIET = '.radial-edge, .radial-arrow, .radial-lbl { visibility: hidden !important; }';
const HOLLOW_REF = '.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill) { stroke-dasharray: none !important; }';
const LEAVES_OFF = 'g.radial-node--leaf .radial-mark, g.radial-node--leaf .radial-chip { visibility: hidden !important; }';
const FIT_PIXELS = (A, S, G) => `(async function(){var M=window.RADIAL_MAP,dpr=devicePixelRatio;
  async function px(b64){var bmp=await createImageBitmap(await (await fetch('data:image/png;base64,'+b64)).blob()),cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;
    var c=cv.getContext('2d');c.drawImage(bmp,0,0);var o={w:cv.width,h:cv.height,d:c.getImageData(0,0,cv.width,cv.height).data};cv.width=0;cv.height=0;return o;}
  var IA=await px(${JSON.stringify(A)}),IS=await px(${JSON.stringify(S)}),IG=await px(${JSON.stringify(G)});
  function rgb(v){var s=document.createElement('span');document.body.appendChild(s);s.style.color=v;var c=getComputedStyle(s).color;s.remove();return c.match(/[\\d.]+/g).slice(0,3).map(Number);}
  var L=rgb('var(--evidence-not-yet-testable)'),stage=document.querySelector('[data-radial-slot="stage"]');
  function dev(I,X,Y){var i=(Y*I.w+X)*4;return [I.d[i],I.d[i+1],I.d[i+2]];}
  function share(I,X,Y){var p=dev(I,X,Y),g=dev(IG,X,Y),n=0,d=0;for(var c=0;c<3;c++){n+=(p[c]-g[c])*(L[c]-g[c]);d+=(L[c]-g[c])*(L[c]-g[c]);}return d?n/d:0;}
  function off(X,Y){var p=dev(IA,X,Y),q=dev(IG,X,Y);return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]));}
  var out={dpr:dpr,k:M.view().k,atFit:M.view().atFit,size:[IA.w,IA.h],marks:[]};
  M.layout.nodes.forEach(function(n,i){if(n.kind!=='leaf'||(n.state!=='not-yet-testable'&&n.state!=='unrecorded'))return;var g=document.getElementById(M.id+'-n'+i),m=g.querySelector('.radial-mark');
    if(m.localName!=='circle'||g.querySelector('.radial-chip'))return;
    var ctm=m.getScreenCTM(),cx=ctm.e+ctm.a*(+m.getAttribute('cx')||0),cy=ctm.f+ctm.d*(+m.getAttribute('cy')||0),r=+m.getAttribute('r')*ctm.a,sw=parseFloat(getComputedStyle(m).strokeWidth)*ctm.a;
    var R=r*dpr,SW=sw*dpr,CX=cx*dpr,CY=cy*dpr,ri=R-SW/2,ro=R+SW/2,lo=[255,255,255],hi=[0,0,0],X,Y,c;
    if(CX-ro-4<0||CY-ro-4<0||CX+ro+4>=IA.w||CY+ro+4>=IA.h)return;
    for(Y=Math.floor(CY-ro-3);Y<=Math.ceil(CY+ro+3);Y++)for(X=Math.floor(CX-ro-3);X<=Math.ceil(CX+ro+3);X++){var q=dev(IG,X,Y);for(c=0;c<3;c++){lo[c]=Math.min(lo[c],q[c]);hi[c]=Math.max(hi[c],q[c]);}}
    var e=document.elementFromPoint(cx,cy),clean=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])<=24&&!!e&&e===m&&stage.contains(e);
    var ring=[],inside=[];
    for(Y=Math.floor(CY-ro-2);Y<=Math.ceil(CY+ro+2);Y++)for(X=Math.floor(CX-ro-2);X<=Math.ceil(CX+ro+2);X++){var dx=X+0.5-CX,dy=Y+0.5-CY,dd=Math.hypot(dx,dy);
      if(dd<=ri-0.5)inside.push(off(X,Y));var sr=share(IS,X,Y);if(sr>=0.5)ring.push([Math.atan2(dy,dx),share(IA,X,Y)/sr,sr,share(IA,X,Y)]);}
    ring.sort(function(a,b){return a[0]-b[0];});
    var gaps=0,dashes=0,st=null,first=null;ring.forEach(function(x){var k=x[1]>=0.7?'on':x[1]<=0.3?'off':null;if(!k)return;if(first===null)first=k;if(k!==st){if(k==='off')gaps++;else dashes++;st=k;}});
    if(ring.length&&st===first&&gaps+dashes>1){if(st==='off')gaps--;else dashes--;}
    var a=0,b=0;ring.forEach(function(x){a+=x[3];b+=x[2];});
    out.marks.push({id:n.id,state:n.state,clean:clean,r:+r.toFixed(2),line:+sw.toFixed(2),ring:ring.length,gaps:gaps,dashes:dashes,frac:b?+(a/b).toFixed(2):null,
      inside:inside.length,insideMax:inside.length?Math.max.apply(null,inside):null,insideMin:inside.length?Math.min.apply(null,inside):null});});
  return out;})()`;
/* the three screenshots of a page at the Fit it loaded with, then the reading; a plant, where given, styles the marks first */
async function fitPixels(p, plant) {
  if (plant) await p.evaluate(OVERRIDE(plant));
  await p.evaluate(OVERRIDE(HOLLOW_QUIET)); const A = (await p.call('Page.captureScreenshot', { format: 'png' })).data;
  await p.evaluate(OVERRIDE(HOLLOW_REF)); const S = (await p.call('Page.captureScreenshot', { format: 'png' })).data;
  await p.evaluate(OVERRIDE(LEAVES_OFF)); const G = (await p.call('Page.captureScreenshot', { format: 'png' })).data;
  await p.evaluate(NO_OVERRIDE);
  return p.evaluate(FIT_PIXELS(A, S, G));
}
/* what the pixels carry. On the hollow marks read: their outline breaking into dashes (at least the given number of off runs and as
   many on runs) and holding a share of the solid reference's paint between the bounds (a dash of 2 and a gap of 1.33 hold 0.6 of it);
   inside, the ground (no inside pixel more than 6 levels from it). On the unrecorded marks read: inside, the wash (every inside pixel 10
   levels or more from the ground), which this reading tells apart. At least the given number of each, clean */
const fitHollowOk = (x, gaps, frac) => { const h = x.marks.filter((m) => m.clean && m.state === 'not-yet-testable'), w = x.marks.filter((m) => m.clean && m.state === 'unrecorded');
  return x.atFit && h.length >= 3 && w.length >= 3 && h.every((m) => m.gaps >= gaps && m.dashes >= gaps && m.frac >= frac[0] && m.frac <= frac[1]) &&
    h.filter((m) => m.inside > 0).length >= 3 && h.every((m) => m.insideMax === null || m.insideMax <= 6) && w.every((m) => m.inside > 0 && m.insideMin >= 10); };
const fitRead = (x) => x && ({ dpr: x.dpr, k: +x.k.toFixed(4), atFit: x.atFit, image: x.size.join('x'),
  hollow: x.marks.filter((m) => m.clean && m.state === 'not-yet-testable').map((m) => [m.id, 'r ' + m.r + ' line ' + m.line, 'gaps ' + m.gaps, 'dashes ' + m.dashes, 'share ' + m.frac, 'inside ' + m.inside + ' max ' + m.insideMax]),
  wash: x.marks.filter((m) => m.clean && m.state === 'unrecorded').map((m) => [m.id, 'inside ' + m.inside + ' min ' + m.insideMin]),
  covered: x.marks.filter((m) => !m.clean).map((m) => m.id) });

/* the works-plan composition, under Review State. A leaf with a recorded decision at 100% of its outcome's value, by reference:
   its --st and its fill paint's color are var(--review-<paint role>), Correction requested var(--review-proposed), never a --state-*,
   --assessment-* or --evidence-* token; its chip a hole; the node a wordless shape, with no text in it. Every leaf with none, container
   and the root keeps the 15% wash of var(--fg-1). */
const RV_PAINT_ROLE = { proposed: 'proposed', 'correction-requested': 'proposed', open: 'open', accepted: 'accepted', declined: 'declined' };
/* the review map, as values, never read from the owner: the emphasis magenta and cyan, the foundation's green and red, bound directly
   (review-semantics.css v0.4), one value in both themes */
const REVIEW_FILL = { proposed: 'rgb(255, 0, 255)', 'correction-requested': 'rgb(255, 0, 255)', open: 'rgb(0, 190, 255)', accepted: 'rgb(56, 250, 56)', declined: 'rgb(250, 56, 56)' };
const REVIEW_COUNTS = [['accepted', 114], ['correction-requested', 20], ['declined', 12], ['open', 18], ['proposed', 27]];
const REVIEW_PAINT = `(function(){${RESOLVE}var M=window.RADIAL_MAP,P=${JSON.stringify(RV_PAINT_ROLE)},V=${JSON.stringify(REVIEW_FILL)},out={filled:{},wash:{},bad:[]},fg=res('var(--fg-1)');
  M.layout.nodes.forEach(function(n,i){
  var g=document.getElementById(M.id+'-n'+i);if(!g)return;var m=g.querySelector('.radial-mark'),c=getComputedStyle(m),st=g.style.getPropertyValue('--st'),sf=g.style.getPropertyValue('--surface-fill-color'),chip=g.querySelector('.radial-chip');
  if(/--state-|--assessment-|--evidence-/.test(st+sf))out.bad.push([n.id,'a foreign token',st,sf]);
  if(g.querySelector('text')||g.textContent.trim())out.bad.push([n.id,'words',g.textContent.trim().slice(0,20)]);
  if(n.kind==='leaf'&&P[n.state]){out.filled[n.state]=(out.filled[n.state]||0)+1;var tok='var(--review-'+P[n.state]+')',want=res(tok);
    if(st!==tok||sf!==tok)out.bad.push([n.id,'reference',st,sf]);
    if(!m.classList.contains('surface-fill')||m.classList.contains('radial-mark--hollow')||c.fill!==want||c.stroke!==want||c.fillOpacity!=='1')out.bad.push([n.id,'fill',c.fill,want,c.fillOpacity]);
    if(c.fill!==V[n.state])out.bad.push([n.id,'review map',n.state,c.fill]);
    if(chip){var mk=m.getAttribute('mask'),el=mk&&document.getElementById(mk.slice(5,-1));if(!el||!el.querySelector('circle[style*="#000"]')||getComputedStyle(chip).fill!=='none')out.bad.push([n.id,'chip hole']);}}
  else{var w=n.kind==='leaf'?n.state:n.kind;out.wash[w]=(out.wash[w]||0)+1;
    if(st!=='var(--fg-1)'||sf!==''||m.classList.contains('surface-fill')||m.classList.contains('radial-mark--hollow')||c.fill!==fg||c.stroke!==fg||c.fillOpacity!=='0.15')out.bad.push([n.id,'wash',st,c.fill,c.fillOpacity]);}});
  return out;})()`;
const reviewPaintOk = (o) => o.bad.length === 0 && JSON.stringify(Object.entries(o.filled).sort()) === JSON.stringify(REVIEW_COUNTS) &&
  o.wash.none === 29 && o.wash.container === 28 && o.wash.root === 1 && Object.keys(o.wash).length === 3;
/* the record a decision mark opens: for a leaf of each outcome selected, the inspector's decision panel draws its perimeter and its
   outcome label's border in that outcome's value, by the record's own binding, and takes no fill: the node is filled, its record is a
   panel on the shared neutral material */
const REVIEW_RECORDS = `(async function(){${RESOLVE}var M=window.RADIAL_MAP,P=${JSON.stringify(RV_PAINT_ROLE)},V=${JSON.stringify(REVIEW_FILL)},out=[];
  for(var o in P){var n=M.layout.nodes.find(function(x){return x.kind==='leaf'&&x.state===o;});M.select(n.id);await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});
    var p=document.querySelector('[data-radial-slot="inspector"] .review-record'),l=p&&p.querySelector('.review-record-outcome'),c=p&&getComputedStyle(p),lc=l&&getComputedStyle(l);
    out.push([o,!!p&&p.getAttribute('data-review')===P[o]&&c.borderTopColor===V[o]&&c.borderLeftColor===V[o]&&lc.borderTopColor===V[o]&&c.backgroundColor!==V[o]&&!p.classList.contains('surface-fill'),
      p?p.getAttribute('data-review'):null,c?c.borderTopColor:null,lc?lc.borderTopColor:null,c?c.backgroundColor:null]);}
  M.select(null);return out;})()`;

/* ----------------------------------------------------------------- run -- */
const { srv, base } = await serve(ROOT);
const b = await launch();
const SP = `${base}/patterns/_preview/diagram-interactive-spine.html`, RP = `${base}/patterns/_preview/diagram-interactive-radial.html`;
const RN = `${base}/patterns/_preview/diagram-interactive-radial.neutral.html`, AF = `${base}/tests/radial-arrows-fixture.html`;
const RC = `${base}/patterns/_preview/diagram-interactive-radial.facilities.html`;
const RE = `${base}/patterns/_preview/diagram-interactive-radial.access.html`;
const RW = `${base}/patterns/_preview/diagram-interactive-radial.review.html`;
const errors = [];
try {
  for (const scheme of ['light', 'dark']) {
    const S = scheme[0].toUpperCase();
    /* ---- spine ---- */
    let p = await page(b, SP, scheme);
    const rows = await p.evaluate(SPINE_PAINT), bad = spineFailures(rows, scheme);
    check(`${S}S1`, `spine, ${scheme}: every node at 100% of its role (the root the neutral shape), its text in the role's ink and the ink map, its chip a hole`, rows.length > 0 && bad.length === 0, { nodes: rows.length, bad: bad.slice(0, 5) });
    check(`${S}S2`, `spine, ${scheme}: no frame at rest`, (await p.evaluate(SPINE_FRAMES)).length === 0);
    await p.evaluate(`document.querySelectorAll('#nodes .node')[6].dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
    await p.hover(await p.evaluate(SPINE_CENTER(1)));
    const f1 = await p.evaluate(SPINE_FRAMES);
    const related = await p.evaluate(SPINE_RELATED(1, 6));
    check(`${S}S3`, `spine, ${scheme}: node 6 selected, related node 1 hovered: 2px on 6, 1px on 1, no other frame`, related && JSON.stringify(f1) === JSON.stringify([[1, '1px'], [6, '2px']]), { related, frames: f1 });
    const erows = await p.evaluate(SPINE_PAINT), sbad = spineFailures(erows, scheme), semph = await p.evaluate(SPINE_EMPH);
    const sig = (r) => [r.fill, r.op, r.edge, r.sw, r.so, r.text, r.tag].join('|'), smoved = erows.filter((r, i) => sig(r) !== sig(rows[i])).map((r) => r.i);
    check(`${S}S6`, `spine, ${scheme}: selection and hover leave every fill, ink, hole and outline (color, width, strength) as at rest, the emphasized nodes undimmed and unfiltered`,
      sbad.length === 0 && smoved.length === 0 && semph.emphasized === 2 && semph.bad.length === 0, { bad: sbad.slice(0, 3), moved: smoved, emphasized: semph });
    const holes = await p.evaluate(SPINE_HOLES);
    check(`${S}S7`, `spine, ${scheme}: every hole on its box's center line, the backbone through each spine node's hole, every end of the selected node's edges on a hole`,
      holes.crossed >= 2 && holes.edgeEnds > 0 && holes.loose === 0 && holes.bad.length === 0, holes);
    await p.hover(await p.evaluate(SPINE_CENTER(6)));
    const f2 = await p.evaluate(SPINE_FRAMES);
    check(`${S}S4`, `spine, ${scheme}: the selected node hovered keeps its one 2px frame`, JSON.stringify(f2) === JSON.stringify([[6, '2px']]), f2);
    const gaps = [];
    for (const t of ['Zoom out', 'Zoom in']) { const clicks = await p.evaluate(SPINE_ZOOM_END(t)); gaps.push({ clicks, ...(await p.evaluate(SPINE_GAP)) }); }
    check(`${S}S5`, `spine, ${scheme}: the frame stands 4.75px beyond the box's painted edge at the zoom's least and greatest ends`,
      gaps.every(atFrameGap) && gaps[0].k < 1 && gaps[1].k > 2, gaps);
    const sdot = await p.evaluate(SPINE_DOT);
    check(`${S}S8`, `spine, ${scheme}: the inspector's dot takes its node's paint, the root's the neutral filled shape with its edge`,
      sdot.neutral && sdot.state && sdot.neutral.bg === NEUTRAL[scheme].fill && sdot.neutral.edge === NEUTRAL[scheme].edge
      && sdot.state.bg === sdot.state.role && sdot.state.edge === sdot.state.role, sdot);
    errors.push(...p.errors); await p.close();
    /* a hover with nothing locked previews the node at 1px; a real click locks it at 2px; with it locked, a
       dimmed node under the pointer shows in full, and dims again when the pointer leaves */
    p = await page(b, SP, scheme);
    await p.hover(await p.evaluate(SPINE_CENTER(6)));
    const pv = await p.evaluate(SPINE_FRAMES), pvn = await p.evaluate(SPINE_NODE(NODE(6)));
    const c6 = await p.evaluate(SPINE_CENTER(6));
    for (const type of ['mousePressed', 'mouseReleased']) await p.call('Input.dispatchMouseEvent', { type, x: c6.x, y: c6.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
    await p.evaluate('new Promise((r) => setTimeout(r, 300))');
    const lk = await p.evaluate(SPINE_FRAMES);
    check(`${S}S9`, `spine, ${scheme}: a hover with nothing locked previews the node with a 1px frame; a real click locks it at 2px`,
      JSON.stringify(pv) === JSON.stringify([[6, '1px']]) && /\bis-preview\b/.test(pvn.cls) && JSON.stringify(lk) === JSON.stringify([[6, '2px']]), { preview: pv, node: pvn, locked: lk });
    const dimIdx = await p.evaluate(`[].indexOf.call(document.querySelectorAll('#nodes .node'),document.querySelector('#nodes .node.dim'))`);
    const dimRest = await p.evaluate(SPINE_NODE(NODE(dimIdx)));
    await p.hover(await p.evaluate(SPINE_CENTER(dimIdx)));
    const dimHover = await p.evaluate(SPINE_NODE(NODE(dimIdx)));
    await p.hover({ x: 20, y: 880 });
    const dimAfter = await p.evaluate(SPINE_NODE(NODE(dimIdx)));
    check(`${S}S10`, `spine, ${scheme}: with node 6 locked, a dimmed node under the pointer shows in full with its 1px frame, and dims again when the pointer leaves`,
      dimIdx >= 0 && dimRest.opacity === '0.18' && dimHover.opacity === '1' && dimHover.frame === '1px' && dimAfter.opacity === '0.18' && dimAfter.frame === null, { rest: dimRest, hover: dimHover, after: dimAfter });
    /* the exports read a settled resting view: with node 6 still locked and the pointer on the topmost node
       (its frame showing, beyond the content's edge), then with the pointer away, both exports are the same
       bytes, and no node is baked part-faded (a dimmed node's fade) */
    await p.evaluate(EXPORT_HOOK);
    const topIdx = await p.evaluate(`(function(){var gs=[].slice.call(document.querySelectorAll('#nodes .node')),t=gs.reduce(function(a,g){return g.getBoundingClientRect().top<a.getBoundingClientRect().top?g:a;});return gs.indexOf(t);})()`);
    await p.hover(await p.evaluate(SPINE_CENTER(topIdx)));
    const onTop = await p.evaluate(SPINE_FRAMES);
    const xa = { page: await p.evaluate(EXPORT_SVG('exportPng')), diagram: await p.evaluate(EXPORT_SVG('exportPngDiagram')) };
    await p.hover({ x: 5, y: 450 });
    const xb = { page: await p.evaluate(EXPORT_SVG('exportPng')), diagram: await p.evaluate(EXPORT_SVG('exportPngDiagram')) };
    const faded = (svg) => (String(svg).match(/(^|[;"\s])opacity:\s*0?\.\d*[1-9]/g) || []).length;
    check(`${S}S11`, `spine, ${scheme}: with a node locked, an export taken with the pointer on the topmost node (its frame showing) equals one taken with the pointer away, page and diagram, and bakes no node part-faded`,
      onTop.some((f) => f[0] === topIdx) && xa.page && xa.diagram && xa.page === xb.page && xa.diagram === xb.diagram && faded(xa.page) === 0 && faded(xa.diagram) === 0 && !/class="frame"|radial-frame/.test(xa.page + xa.diagram),
      { topIdx, framedWhenExported: onTop, samePage: xa.page === xb.page, sameDiagram: xa.diagram === xb.diagram, fadedPage: faded(xa.page), fadedDiagram: faded(xa.diagram), bytes: [String(xa.page).length, String(xa.diagram).length] });
    errors.push(...p.errors); await p.close();
    /* the negative control: without the fill paint's stylesheet, the paint check fails */
    p = await page(b, SP, scheme);
    await p.evaluate(`[].forEach.call(document.styleSheets,function(s){if(s.href&&/surface-treatments\\.css$/.test(s.href))s.disabled=true;})`);
    const nbad = spineFailures(await p.evaluate(SPINE_PAINT), scheme);
    check(`${S}N1`, `control, ${scheme}: with surface-treatments.css off, S1's paint check fails`, nbad.length > 0, { failures: nbad.length, first: nbad[0] });
    await p.close();
    /* the negative control: structural painted its former yellow, role and ink bound alike, passes the binding
       checks and fails S1's state and ink maps on each structural node, and nowhere else */
    p = await page(b, SP, scheme);
    await p.evaluate(`(function(){var s=document.createElement('style');s.textContent=':root{--state-structural:var(--ask-state-value-yellow) !important;--state-structural-ink:var(--surface-fill-ink-on-yellow) !important}';document.head.appendChild(s);return new Promise(function(r){setTimeout(r,60);});})()`);
    const ybad = spineFailures(await p.evaluate(SPINE_PAINT), scheme), ykinds = [...new Set(ybad.map((x) => x[1] + ' ' + x[2]))].sort();
    check(`${S}N2`, `control, ${scheme}: with structural painted its former yellow, S1 fails its state and ink maps on the structural nodes only`,
      ybad.length > 0 && JSON.stringify(ykinds) === JSON.stringify(['ink map structural', 'state map structural']), { failures: ybad.length, kinds: ykinds });
    await p.close();

    /* ---- radial, the reference composition ---- */
    p = await page(b, RP, scheme);
    const paint = await p.evaluate(RADIAL_PAINT);
    check(`${S}R1`, `radial, ${scheme}: every state mark at 100% of its role, a state mark's chip a hole; every mark asserting no state at the 15% wash`, paint.filled > 0 && paint.wash > 0 && paint.bad.length === 0, { filled: paint.filled, wash: paint.wash, bad: paint.bad.slice(0, 5) });
    check(`${S}R2`, `radial, ${scheme}: no frame at rest`, (await p.evaluate(RADIAL_FRAMES)).length === 0);
    await p.evaluate(`(async function(){var M=window.RADIAL_MAP;M.select('CFW-C-001');var q=M.project('CFW-C-001');M.zoom(7,q.x,q.y);await new Promise(function(r){setTimeout(r,700);});})()`);
    await p.hover(await p.evaluate(`(function(){${GID}var r=gid('CFW-C-004').querySelector('.radial-mark').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`));
    const rf = await p.evaluate(RADIAL_FRAMES);
    const sel = rf.filter((f) => f[1] === 'selected'), hovNear = rf.filter((f) => f[0] === 'CFW-C-004'), otherNear = rf.filter((f) => f[1] === 'near' && f[0] !== 'CFW-C-004');
    check(`${S}R3`, `radial, ${scheme}: selected 2px at full strength; a hovered related node 1px at full; the other related 1px at half; nothing else framed`,
      sel.length === 1 && sel[0][2] === '2px' && sel[0][3] === '1' && hovNear.length === 1 && hovNear[0][2] === '1px' && hovNear[0][3] === '1'
      && otherNear.length > 0 && otherNear.every((f) => f[2] === '1px' && f[3] === '0.5') && rf.every((f) => f[1] !== 'other'), { selected: sel, hovered: hovNear, otherRelated: otherNear.length });
    const steady = await p.evaluate(RADIAL_PAINT), remph = await p.evaluate(RADIAL_EMPH);
    const moved = Object.keys(paint.sig).filter((id) => steady.sig[id] !== paint.sig[id]);
    check(`${S}R4`, `radial, ${scheme}: selection, relation and hover leave every mark's fill, wash and outline (color, width, strength) as at rest, the emphasized marks undimmed and unfiltered`,
      steady.bad.length === 0 && moved.length === 0 && remph.emphasized > 2 && remph.bad.length === 0, { bad: steady.bad.slice(0, 5), moved: moved.slice(0, 5), emphasized: remph });
    const gIn = await p.evaluate(RADIAL_GAP('CFW-C-001'));
    const heads = await p.evaluate(HEADS);
    check(`${S}R6`, `radial, ${scheme}: into a filled target, every arrowhead's tip stops outside its fill and outline, no part of the head lies on another filled mark and none is reported obscured; into a washed target, the relation keeps its full curve`,
      heads.paths === heads.relations && heads.solid > 0 && heads.wash > 0 && heads.tipInside.length === 0 && heads.tipOnOther.length === 0 && heads.headOnOther.length === 0 && heads.washShortened.length === 0 && heads.obscured === 0, heads);
    await p.evaluate(`document.querySelector('.radial-stage').focus()`);
    await p.key('ArrowRight', 39); await p.key('ArrowLeft', 37);
    const fz = await p.evaluate(FOCUS_CLEAR);
    await p.evaluate(`window.RADIAL_MAP.fit('explicit')`); await p.evaluate('new Promise((r) => setTimeout(r, 500))');
    const gFit = await p.evaluate(RADIAL_GAP('CFW-C-001'));
    await p.evaluate(`document.querySelector('.radial-stage').focus()`);
    await p.key('ArrowRight', 39); await p.key('ArrowLeft', 37);
    const ff = await p.evaluate(FOCUS_CLEAR);
    /* CFW-C-001's leaves and the leftmost, topmost and bottommost leaves, zoomed in to the identifier tier (k 2.30
       and over), and the first state-bearing triangle's cluster deep in (k 9 and over), where a triangle's frame
       reaches furthest past its mark: its miters, and its painted-edge offset grown with the zoom */
    const rays = await p.evaluate(RAY_LEAVES), tri = await p.evaluate(FIRST_TRIANGLE), names = {}, tierK = {};
    for (const [w, nid, f] of [['right', 'CFW-C-001', 12], ['left', rays.left, 12], ['up', rays.up, 12], ['down', rays.down, 12], ['triangle', tri, 30]]) {
      tierK[w] = await p.evaluate(ZOOM_ON(nid, f)); names[w] = await p.evaluate(OWN_NAMES); }
    check(`${S}R5`, `radial, ${scheme}: zoomed in to the identifier tier on CFW-C-001, the leftmost, topmost and bottommost leaves, and a triangle's cluster deep in, every leaf's own name and identifier line clear its frame`,
      Object.values(names).every((n) => n.names > 0 && n.ids > 0 && n.bad.length === 0) && names.right.filled > 0 && names.triangle.filled > 0 && Object.values(tierK).every((k) => k >= 2.3)
      && tierK.triangle >= 9 && rays.leftCos < -0.9 && rays.upSin < -0.9 && rays.downSin > 0.9, { rays, triangle: tri, tierK, names });
    /* a triangle, the largest reach, at the greatest zoom */
    await p.evaluate(`window.RADIAL_MAP.select('${tri}')`); await p.evaluate(`window.RADIAL_MAP.focus('${tri}')`);
    const kMax = await p.evaluate(ZOOM_ON(tri, 100));
    const gTri = await p.evaluate(RADIAL_GAP(tri)), gMax = await p.evaluate(RADIAL_GAP('CFW-C-001'));
    await p.evaluate(`document.querySelector('.radial-stage').focus()`);
    await p.key('ArrowRight', 39); await p.key('ArrowLeft', 37);
    const ft = await p.evaluate(FOCUS_CLEAR);
    check(`${S}R7`, `radial, ${scheme}: the frame stands 4.75px beyond its mark's painted edge zoomed in, at the Fit, and on a square and a triangle at the greatest zoom`,
      [gIn, gFit, gMax, gTri].every(atFrameGap) && gTri.shape === 'polygon:3' && kMax >= 14, { gIn, gFit, gMax, triangle: tri, gTri });
    check(`${S}R8`, `radial, ${scheme}: the keyboard focus ring, centered on its node, clears the selected round-joined frame by 3px, zoomed in, at the Fit, and on the triangle at the greatest zoom`,
      [fz, ff, ft].every((f) => f && f.clearPx >= 2.9 && f.frameLine === 2 && f.ringLine === 2 && f.join === 'round' && f.ringOff < 0.5) && fz.focus === 'CFW-C-001' && ft.focus === tri && ft.shape === 'polygon', [fz, ff, ft]);
    const dot = await p.evaluate(INSP_DOT);
    check(`${S}R12`, `radial, ${scheme}: the inspector's dot is the wash for a node asserting no state and the role solid for a state node`, inspDotOk(dot), dot);
    const plate = await p.evaluate(PLATE);
    check(`${S}R9`, `radial, ${scheme}: the page plate draws no frame and keeps the fill paint by reference`, plate.frames === 0 && plate.fillRef, plate);
    errors.push(...p.errors); await p.close();

    /* ---- radial: a hover with nothing locked previews at 1px; a real click locks at 2px; a dimmed mark under
       the pointer shows in full ---- */
    p = await page(b, RP, scheme);
    await p.evaluate(ZOOM_ON('CFW-C-001', 7));
    const cpt = await p.evaluate(`(function(){${GID}var r=gid('CFW-C-004').querySelector('.radial-mark').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
    await p.hover(cpt);
    const rpv = await p.evaluate(RADIAL_FRAMES), rpvn = await p.evaluate(RADIAL_NODE('CFW-C-004'));
    for (const type of ['mousePressed', 'mouseReleased']) await p.call('Input.dispatchMouseEvent', { type, x: cpt.x, y: cpt.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
    await p.evaluate('new Promise((r) => setTimeout(r, 300))');
    const rlk = await p.evaluate(RADIAL_FRAMES), rlocked = await p.evaluate(`window.RADIAL_MAP.state().selection.locked`);
    check(`${S}R13`, `radial, ${scheme}: a hover with nothing locked previews the mark with a 1px frame (its related marks at half strength); a real click locks it at 2px`,
      rpv.filter((f) => f[1] === 'selected').length === 1 && rpv.find((f) => f[0] === 'CFW-C-004' && f[1] === 'selected' && f[2] === '1px') && /\bis-preview\b/.test(rpvn.cls)
      && rpv.some((f) => f[1] === 'near') && rpv.every((f) => f[1] !== 'near' || (f[2] === '1px' && f[3] === '0.5'))
      && rlocked === 'CFW-C-004' && rlk.find((f) => f[0] === 'CFW-C-004' && f[2] === '2px') && !/\bis-preview\b/.test((await p.evaluate(RADIAL_NODE('CFW-C-004'))).cls),
      { preview: rpv.filter((f) => f[1] === 'selected'), related: rpv.filter((f) => f[1] === 'near').length, node: rpvn, locked: rlocked, lockedFrames: rlk.filter((f) => f[1] === 'selected') });
    const dm = await p.evaluate(REACHABLE_DIM);
    const rdRest = dm && await p.evaluate(RADIAL_NODE(dm.id));
    if (dm) await p.hover(dm);
    const rdHover = dm && await p.evaluate(RADIAL_NODE(dm.id));
    await p.hover({ x: 20, y: 880 });
    const rdAfter = dm && await p.evaluate(RADIAL_NODE(dm.id));
    check(`${S}R14`, `radial, ${scheme}: with a mark locked, a dimmed mark under the pointer shows in full with its 1px frame, and dims again when the pointer leaves`,
      !!dm && rdRest.opacity === '0.14' && rdHover.opacity === '1' && rdHover.frame === '1px' && rdAfter.opacity === '0.14' && rdAfter.frame === null, { mark: dm, rest: rdRest, hover: rdHover, after: rdAfter });
    errors.push(...p.errors); await p.close();

    /* ---- radial, the synthetic composition: state-bearing ring marks ---- */
    p = await page(b, RN, scheme);
    const np = await p.evaluate(RADIAL_PAINT), nh = await p.evaluate(RADIAL_HOLES);
    const nplate = await p.evaluate(PLATE);
    check(`${S}R10`, `synthetic radial, ${scheme}: its state-bearing rings are holed, and every mask the page plate references resolves`,
      nh.holes > 0 && np.bad.length === 0 && nplate.refs === nh.holes && nplate.resolved === nplate.refs && nplate.frames === 0, { holes: nh.holes, plate: nplate, bad: np.bad.slice(0, 3) });
    check(`${S}R11`, `synthetic radial, ${scheme}: every ring's hole has its chip's geometry, at the node's center, well inside the ring`, nh.holes > 0 && nh.bad.length === 0, nh);
    const nheads = await p.evaluate(HEADS);
    /* here a filled target's neighbor stands in one head's path. The accepted exception is that one observed
       case, no wider: VM-SE-213 > VM-LM-177 has 0.111 of its head, its base corner, under VM-LM-185, its tip
       clear. Any other head on another filled mark, or a larger share of this one, fails. */
    const EXCEPTION = 'VM-SE-213>VM-LM-177 on VM-LM-185';
    check(`${S}R15`, `synthetic radial, ${scheme}: into a filled target, every arrowhead's tip is clear of its target and of every other filled mark, no head is reported obscured, and no head lies on another filled mark except the one accepted base corner (${EXCEPTION}, at most 0.111)`,
      nheads.paths === nheads.relations && nheads.solid > 0 && nheads.tipInside.length === 0 && nheads.tipOnOther.length === 0 && nheads.obscured === 0
        && nheads.headOnOther.every(([k, f]) => k === EXCEPTION && f <= 0.111) && nheads.washShortened.length === 0, nheads);
    errors.push(...p.errors); await p.close();

    /* ---- radial, the visitor-facilities composition: the same specimen under Criterion Assessment ---- */
    p = await page(b, RC, scheme);
    const cp = await p.evaluate(CRITERION_PAINT);
    check(`${S}C1`, `facilities radial, ${scheme}: every assessed mark at 100% of var(--assessment-<role>), by that reference and never a --state-* one, at the assessment map's value, its chip a hole; every unassessed leaf, container and the root at the 15% wash of var(--fg-1)`,
      criterionPaintOk(cp), { filled: cp.filled, wash: cp.wash, bad: cp.bad.slice(0, 5) });
    const ch = await p.evaluate(RADIAL_HOLES), cplate = await p.evaluate(PLATE);
    check(`${S}C2`, `facilities radial, ${scheme}: its assessed rings are holed at their chips' geometry; the page plate draws no frame, keeps the fill paint by reference, resolves every mask it references and holds the --assessment-* tokens and no --state- token`,
      ch.holes > 0 && ch.bad.length === 0 && cplate.refs === ch.holes && cplate.resolved === cplate.refs && cplate.frames === 0 && cplate.fillRef &&
      cplate.stateTokens === 0 && cplate.assessmentTokens === 3, { holes: ch.holes, bad: ch.bad.slice(0, 3), plate: cplate });
    /* aliasing: every Spectral State role token held at a sentinel reaches no painted surface and moves none */
    const rest = await p.evaluate(PAINTED);
    await p.evaluate(OVERRIDE(STATE_SENTINEL));
    const held = await p.evaluate(PAINTED);
    await p.evaluate(NO_OVERRIDE);
    check(`${S}C3`, `facilities radial, ${scheme}: with every --state-* role token (earned, partial, held, deflated, structural, proposed, neutral) at rgb(1,2,3), no mark, legend, facet or chooser swatch or inspector dot resolves to it, and none changes`,
      sentinelOk(rest, held), { read: paintedCounts(rest), chooserRoles: rest.chooserRoles, hits: sentinelHits(held).slice(0, 5),
        changed: ['marks', 'legend', 'facet', 'dot', 'chooser'].map((k) => k + ' ' + changed(rest, held, k).length).join(', ') });
    /* the favorable value moved alone: exactly the favorable marks follow it */
    const favorable = await p.evaluate(FAVORABLE_IDS);
    await p.evaluate(OVERRIDE(FAVORABLE_SENTINEL));
    const shifted = await p.evaluate(PAINTED);
    await p.evaluate(NO_OVERRIDE);
    check(`${S}C4`, `facilities radial, ${scheme}: with --assessment-favorable at rgb(4,5,6), exactly the 26 favorable marks change, each to it, with only the key's and the facet's favorable rows and the favorable dot`,
      favorableOk(rest, shifted, favorable), { favorable: favorable.length, marks: changed(rest, shifted, 'marks').length, legend: changed(rest, shifted, 'legend'),
        facet: changed(rest, shifted, 'facet'), dot: changed(rest, shifted, 'dot') });
    /* the negative controls: Criterion's roles planted as aliases of Spectral State's (the reading criterion-assessment.css
       retired at v0.3) fail C3; caution planted as an alias of favorable fails C4 */
    await p.evaluate(OVERRIDE(':root{--assessment-favorable:var(--state-earned) !important;--assessment-caution:var(--state-partial) !important;--assessment-adverse:var(--state-deflated) !important}' + STATE_SENTINEL));
    const aliased = await p.evaluate(PAINTED);
    await p.evaluate(NO_OVERRIDE);
    const ahits = sentinelHits(aliased);
    check(`${S}N3`, `control, ${scheme}: with the assessment roles planted as aliases of --state-earned, --state-partial and --state-deflated, C3 fails, the sentinel on every assessed mark and every key, facet and dot swatch`,
      !sentinelOk(rest, aliased) && ahits.filter((h) => h.startsWith('marks:')).length === 199 && ['legend', 'facet', 'dot'].every((k) => ahits.filter((h) => h.startsWith(k + ':')).length === 3),
      { hits: ahits.length, marks: ahits.filter((h) => h.startsWith('marks:')).length, first: ahits.slice(0, 3) });
    await p.evaluate(OVERRIDE(FAVORABLE_SENTINEL + ':root{--assessment-caution:var(--assessment-favorable) !important}'));
    const spread = await p.evaluate(PAINTED);
    await p.evaluate(NO_OVERRIDE);
    check(`${S}N4`, `control, ${scheme}: with caution planted as an alias of favorable, C4 fails, the 103 caution marks moving with the 26 favorable`,
      !favorableOk(rest, spread, favorable) && changed(rest, spread, 'marks').length === 129, { marks: changed(rest, spread, 'marks').length });
    /* without the Criterion Assessment stylesheet the roles resolve to nothing: C1 fails on every assessed mark */
    await p.evaluate(`[].forEach.call(document.styleSheets,function(s){if(s.href&&/criterion-assessment\\.css$/.test(s.href))s.disabled=true;})`);
    const unsheeted = await p.evaluate(CRITERION_PAINT);
    const offMap = unsheeted.bad.filter((x) => x[1] === 'assessment map').length;
    check(`${S}N5`, `control, ${scheme}: with criterion-assessment.css off, C1's paint check fails, every assessed mark off the assessment map`,
      !criterionPaintOk(unsheeted) && offMap === 199, { failures: unsheeted.bad.length, offMap, first: unsheeted.bad[0] });
    errors.push(...p.errors); await p.close();

    /* ---- radial, the step-free-access composition: the same specimen under Evidence State ---- */
    p = await page(b, RE, scheme);
    const ep = await p.evaluate(EVIDENCE_PAINT);
    check(`${S}V1`, `access radial, ${scheme}: every mark in a chromatic role at 100% of var(--evidence-<role>), by that reference and never a --state-* or --assessment-* one, at the evidence map's value, its chip a hole; every not-yet-testable mark (and ring chip) hollow: no fill paint, a transparent inside at full opacity, never the wash, and a dashed lavender-gray edge; every unrecorded leaf, container and the root at the 15% wash of var(--fg-1)`,
      evidencePaintOk(ep), { filled: ep.filled, hollow: ep.hollow, wash: ep.wash, bad: ep.bad.slice(0, 5) });
    const eh = await p.evaluate(RADIAL_HOLES), eplate = await p.evaluate(EVIDENCE_PLATE);
    const plateHollowOk = (x) => x.hollow === 21 && x.rules.length > 0 && x.rules.every(([f, da]) => f === 'rgba(0, 0, 0, 0)' && !!da && da !== 'none');
    check(`${S}V2`, `access radial, ${scheme}: its filled rings are holed at their chips' geometry; the page plate draws no frame, keeps the fill paint by reference, resolves every mask it references, holds the six --evidence-* tokens and no --state- or --assessment- token, and keeps the 21 not-yet-testable marks hollow and dashed`,
      eh.holes > 0 && eh.bad.length === 0 && eplate.refs === eh.holes && eplate.resolved === eplate.refs && eplate.frames === 0 && eplate.fillRef &&
      eplate.stateTokens === 0 && eplate.assessmentTokens === 0 && eplate.evidenceTokens === 6 && plateHollowOk(eplate), { holes: eh.holes, bad: eh.bad.slice(0, 3), plate: Object.assign({}, eplate, { rules: eplate.rules.length }) });
    /* not yet testable's edge on screen at 1440x900, 1x: zoomed in at its world size, scaling with the mark; at the Fit and at
       the minimum zoom held by the floor */
    const nyt = await p.evaluate(`window.RADIAL_MAP.layout.nodes.find(function(n){return n.state==='not-yet-testable';}).id`);
    await p.evaluate(ZOOM_ON(nyt, 100)); const eIn = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(FIT); const eFit = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(ZOOM_MIN); const eMin = await p.evaluate(HOLLOW_EDGE);
    check(`${S}V3`, `access radial, ${scheme}, 1440x900: zoomed in on a not-yet-testable leaf all 21 such marks keep their transparent inside and the edge at its world size, the marks' 1.5 width dashed 2.4 and 1.6 (a ring's chip 1.4 and 0.9 on 1), so it scales with the mark; at the Fit and at the minimum zoom the floor holds every such edge on screen at no less than a 2px dash, a 1.33px gap and a 1px line, a ring's chip lengthening its dash and gap by the same factor on its 1-unit line`,
      worldEdge(eIn) && eIn.marks.every((x) => x[3] >= 2) && floorOk(eFit) && floorOk(eMin) && eMin.k < eFit.k && eFit.k < 2 / 2.4,
      { zoomedIn: edgeRead(eIn), fit: edgeRead(eFit), minimum: edgeRead(eMin), fitFails: floorFails(eFit).length, minFails: floorFails(eMin).length });
    /* the frame and the relations, at the Fit, the minimum zoom and zoomed in: a not-yet-testable leaf of each shape selected, its
       2px frame clears the floored edge; every relation's path and report().obscuredHeads read the same at all three, and a
       directed relation into such a leaf is cut short at its dashed edge */
    const shapes = await p.evaluate(HOLLOW_SHAPES), fr = {}, hd = {};
    for (const [w, go] of [['fit', FIT], ['minimum', ZOOM_MIN], ['zoomedIn', ZOOM_ON(nyt, 100)]]) { await p.evaluate(go); fr[w] = await p.evaluate(HOLLOW_FRAME(shapes)); hd[w] = await p.evaluate(HOLLOW_HEADS); }
    check(`${S}V5`, `access radial, ${scheme}: a not-yet-testable leaf of each shape (circle, ring, rounded square, diamond, triangle) selected at the Fit, the minimum zoom and zoomed in, its 2px frame's line stands at least 3.25px clear of the dashed edge as drawn; every relation's path and report().obscuredHeads read the same at all three, and the two directed relations into such a leaf are cut short of it as into a filled leaf, zoomed in the head's tip neither inside the mark nor on its dashed edge`,
      ['fit', 'minimum', 'zoomedIn'].every((w) => frameClear(fr[w]) && hd[w].paths === hd[w].relations && hd[w].into === 2 && hd[w].shortened.length === 2 &&
        hd[w].drawn === hd.fit.drawn && hd[w].obscured === hd.fit.obscured) && hd.zoomedIn.tipInside.length === 0,
      { frames: Object.fromEntries(Object.entries(fr).map(([w, rows]) => [w, rows.map((r) => [r.shape, r.k, r.clearPx])])), into: hd.fit.into, shortened: hd.fit.shortened, tipInside: hd.zoomedIn.tipInside });
    /* the page plate's pixels, taken at the Fit and at the minimum zoom: the same bytes, its hollow rule the edge at its world size,
       and every not-yet-testable mark in it dashed along its own outline and open to the plate's ground inside */
    await p.evaluate(FIT); const pxFit = await p.evaluate(PLATE_PIXELS);
    await p.evaluate(ZOOM_MIN); const pxMin = await p.evaluate(PLATE_PIXELS);
    check(`${S}V6`, `access radial, ${scheme}: the page plate taken at the Fit and at the minimum zoom is the same SVG, its hollow rule the edge at its world size (2.4px, 1.6px on 1.5px); in its pixels each of the 21 not-yet-testable marks shows at least 4 dashes and 4 gaps along its own outline and, inside, the plate's ground (its lower quartile within 8 levels a channel), not the wash and not a fill`,
      !!pxFit && !!pxMin && pxFit.svg === pxMin.svg && pxFit.rule[0] === '2.4px, 1.6px' && pxFit.rule[1] === '1.5px' && plateHollow(pxFit),
      { sameSvg: !!pxFit && !!pxMin && pxFit.svg === pxMin.svg, plate: plateRead(pxFit) });
    /* the floor's control: the factor held at 1 against the engine's, the edge draws at its world size at every zoom, under the
       floor at the Fit and the minimum zoom, as before the floor; zoomed in it is unchanged */
    await p.evaluate(OVERRIDE('.radial-svg{--radial-hollow-floor:1 !important}'));
    await p.evaluate(FIT); const nFit = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(ZOOM_MIN); const nMin = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(ZOOM_ON(nyt, 100)); const nIn = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(NO_OVERRIDE);
    const under = (h) => h.marks.filter(([, , , d, g, w]) => d < 2 && g < 4 / 3 && w < 1).length;
    check(`${S}N14`, `control, ${scheme}: with the floor removed (the factor held at 1), V3 fails at the Fit and at the minimum zoom on all 21 marks, each under the floor in its dash, its gap and its line; zoomed in V3's reading still passes`,
      !floorOk(nFit) && !floorOk(nMin) && floorFails(nFit).length === 21 && floorFails(nMin).length === 21 && under(nFit) === 21 && under(nMin) === 21 && worldEdge(nIn),
      { fit: edgeRead(nFit), minimum: edgeRead(nMin), zoomedIn: edgeRead(nIn) });
    /* the plate's controls: not yet testable planted as the wash, then with a solid edge, fails V6's pixels for its reason */
    await p.evaluate(FIT);
    await p.evaluate(OVERRIDE(`.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill){fill:var(--st) !important;fill-opacity:0.15 !important}`));
    const pxWash = await p.evaluate(PLATE_PIXELS); await p.evaluate(NO_OVERRIDE);
    await p.evaluate(OVERRIDE(`.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill){stroke-dasharray:none !important}`));
    const pxSolid = await p.evaluate(PLATE_PIXELS); await p.evaluate(NO_OVERRIDE);
    check(`${S}N15`, `control, ${scheme}: with not yet testable planted as the wash, V6's pixels fail on all 21 marks' inside, and nothing else; with a solid edge, on all 21 marks' gaps, and nothing else`,
      !plateHollow(pxWash) && pxWash.marks.every(([, , d, g, n, med]) => d >= 4 && g >= 4 && n >= 8 && med > 8) &&
      !plateHollow(pxSolid) && pxSolid.marks.every(([, , d, g, n, med]) => g < 4 && n >= 8 && med <= 8),
      { wash: plateRead(pxWash), solid: plateRead(pxSolid) });
    /* the probe's control: an export copy whose style probe does not hold the factor at 1 takes the reader's zoom into the plate */
    const probed = await p.evaluate(`(async function(){var src=await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-export.js')).text(),
      from="        top.style.setProperty('--radial-hollow-floor', '1');\\n";if(src.split(from).length!==2)return false;(0,eval)(src.replace(from,''));return true;})()`);
    let pxLeak = null;
    if (probed) { await p.evaluate(REMOUNT_ACCESS); await p.evaluate(FIT); const a = await p.evaluate(PLATE_PIXELS); await p.evaluate(ZOOM_MIN); const z = await p.evaluate(PLATE_PIXELS);
      pxLeak = { same: a.svg === z.svg, fit: a.rule, minimum: z.rule }; }
    check(`${S}N16`, `control, ${scheme}: an export copy whose style probe does not hold the floor at 1 fails V6 for its reason: the plate taken at the minimum zoom differs from the one at the Fit, its hollow rule the reader's floored edge`,
      probed && !pxLeak.same && pxLeak.fit[0] !== '2.4px, 1.6px' && pxLeak.minimum[0] !== pxLeak.fit[0] && parseFloat(pxLeak.minimum[0]) > parseFloat(pxLeak.fit[0]),
      probed ? pxLeak : 'the fault could not be planted: the module text changed');
    errors.push(...p.errors); await p.close();
    /* a phone, 390x844 at 1x, where the Fit is the minimum zoom: the floor holds there too */
    p = await page(b, RE, scheme, { width: 390, height: 844, mobile: true });
    await p.evaluate(FIT); const phFit = await p.evaluate(HOLLOW_EDGE);
    await p.evaluate(ZOOM_MIN); const phMin = await p.evaluate(HOLLOW_EDGE);
    check(`${S}V7`, `access radial, ${scheme}, 390x844: at the Fit and at the minimum zoom every not-yet-testable edge is held on screen at no less than a 2px dash, a 1.33px gap and a 1px line, a ring's chip lengthening its dash and gap by the same factor on its 1-unit line`,
      floorOk(phFit) && floorOk(phMin) && phMin.k <= phFit.k, { fit: edgeRead(phFit), minimum: edgeRead(phMin) });
    errors.push(...p.errors); await p.close();
    /* the hollow leaf's open inside, on screen: each not-yet-testable leaf a directed relation drawn always runs into, zoomed in, its
       pixels inside the mark the same with the relations shown as hidden, so no head reads it as filled. Then the control: the arrow
       clearance planted back to filled marks only, in a copy of the engine, and the same reading differs inside both marks */
    const insideOf = async (q) => { const into = await q.evaluate(HOLLOW_INTO), rows = [];
      for (const [, to] of into) { const pl = await q.evaluate(HOLLOW_PLACE(to));
        const shot = async () => (await q.call('Page.captureScreenshot', { format: 'png', clip: Object.assign({ scale: 1 }, pl.clip) })).data;
        const shown = await shot(); await q.evaluate(OVERRIDE('.radial-edge{visibility:hidden !important}')); const hidden = await shot(); await q.evaluate(NO_OVERRIDE);
        rows.push(Object.assign({ k: +pl.k.toFixed(2), onTop: pl.onTop }, await q.evaluate(HOLLOW_INSIDE(to, pl.clip, shown, hidden)))); }
      return { into, rows }; };
    const openInside = (x) => x.into.length === 2 && x.rows.length === 2 && x.rows.every((r) => r.onTop && r.k >= 10 && r.inside >= 200 && r.differ === 0);
    p = await page(b, RE, scheme);
    const ins = await insideOf(p);
    check(`${S}V8`, `access radial, ${scheme}, on screen: each not-yet-testable leaf one of the two directed relations drawn always runs into, zoomed in, shows the same pixels inside its mark with the relations shown as with them hidden: the head ends at its dashed edge and never reads it as filled`,
      openInside(ins), ins);
    errors.push(...p.errors); await p.close();
    p = await page(b, RE, scheme);
    const cleared = await p.evaluate(`(async function(){var src=await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-engine.js')).text(),
      from="    function clears(n) { return treatment(n) !== 'wash'; }\\n";if(src.split(from).length!==2)return false;(0,eval)(src.replace(from,"    function clears(n) { return treatment(n) === 'fill'; }\\n"));return true;})()`);
    let insPlanted = null;
    if (cleared) { await p.evaluate(REMOUNT_ACCESS); insPlanted = await insideOf(p); }
    check(`${S}N17`, `control, ${scheme}: with the arrow clearance planted back to filled marks only, in a copy of the engine, V8 fails for its reason: inside each of the two not-yet-testable leaves the pixels differ with the relations shown, where the head now ends`,
      cleared && insPlanted.into.length === 2 && !openInside(insPlanted) && insPlanted.rows.every((r) => r.onTop && r.inside >= 200 && r.differ > 20),
      cleared ? insPlanted : 'the fault could not be planted: the module text changed');
    errors.push(...p.errors); await p.close();
    /* not yet testable at the default Fit, on screen, in device pixels: at 1x on a desktop and at 2x on a phone; then the controls, its
       edge planted solid and its inside planted as the wash */
    for (const [id, nid, size, gaps, frac, what] of [['V9', 'N18', { width: 1440, height: 900, mobile: false, dpr: 1 }, 2, [0.45, 0.8], '1440x900 at 1x'],
                                                     ['V10', 'N19', { width: 390, height: 844, mobile: true, dpr: 2 }, 1, [0.45, 0.85], '390x844 at 2x']]) {
      p = await page(b, RE, scheme, size);
      const fx = await fitPixels(p);
      check(`${S}${id}`, `access radial, ${scheme}, ${what}, at the Fit it loads with, in device pixels (a not-yet-testable circle there is about ${size.dpr === 1 ? '2 CSS px in radius with a 1px line, 13 px of outline: four periods of the floored 2px dash and 1.33px gap' : '1 CSS px, 2 device px, in radius with a 2 device px line, under two periods of its dash and gap, its open inside about one device pixel'}, so this reads what those pixels carry): on each clean not-yet-testable circle the outline, against the same edge drawn solid, breaks into at least ${gaps} off and ${gaps} on run${gaps > 1 ? 's' : ''} and holds between ${frac[0]} and ${frac[1]} of the solid edge's paint, and inside it reads the ground, not a fill and not the wash; on each clean unrecorded circle the inside reads the wash, at least 10 levels from the ground, which this reading tells apart`,
        fitHollowOk(fx, gaps, frac), fitRead(fx));
      const sx = await fitPixels(p, HOLLOW_REF), wx = await fitPixels(p, '.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill){fill:var(--st) !important;fill-opacity:0.15 !important}');
      const hs = (x) => x.marks.filter((m) => m.clean && m.state === 'not-yet-testable');
      check(`${S}${nid}`, `control, ${scheme}, ${what}: with not yet testable's edge planted solid, ${id} fails on every clean not-yet-testable circle's outline, no off run and the solid edge's whole paint; planted as the wash, it fails on their inside, tinted, the outline still broken`,
        !fitHollowOk(sx, gaps, frac) && hs(sx).length >= 3 && hs(sx).every((m) => m.gaps === 0 && m.frac >= 0.9) &&
        !fitHollowOk(wx, gaps, frac) && hs(wx).every((m) => m.gaps >= 1 && m.frac < 0.9) && hs(wx).filter((m) => m.inside > 0).every((m) => m.insideMax > 6) && hs(wx).filter((m) => m.inside > 0).length >= 3,
        { solid: fitRead(sx).hollow, wash: fitRead(wx).hollow });
      errors.push(...p.errors); await p.close();
    }
    p = await page(b, RE, scheme);
    /* aliasing: every Spectral State and Criterion Assessment role token held at a sentinel moves no evidence mark */
    await p.evaluate(OVERRIDE(STATE_SENTINEL + ':root{--assessment-favorable:rgb(1,2,3) !important;--assessment-caution:rgb(1,2,3) !important;--assessment-adverse:rgb(1,2,3) !important}'));
    const eheld = await p.evaluate(EVIDENCE_PAINT);
    await p.evaluate(NO_OVERRIDE);
    check(`${S}V4`, `access radial, ${scheme}: with every --state-* and --assessment-* role token at rgb(1,2,3), V1 still holds: no evidence mark reads either system's token`,
      evidencePaintOk(eheld), { bad: eheld.bad.slice(0, 3) });
    /* the negative controls: not yet testable planted filled, washed or solid-stroked; supported aliased to earned; the
       Evidence State stylesheet off. Each fails V1, for its reason */
    const evControl = async (css) => { await p.evaluate(OVERRIDE(css)); const o = await p.evaluate(EVIDENCE_PAINT); await p.evaluate(NO_OVERRIDE); return o; };
    const HOLLOW = '.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill)';
    const nFilled = await evControl(`${HOLLOW}{fill:var(--st) !important}`);
    check(`${S}N6`, `control, ${scheme}: with not yet testable planted filled in its color, V1 fails on its 21 marks' inside, and on nothing else`,
      !evidencePaintOk(nFilled) && badBy(nFilled, 'hollow inside') === 21 && nFilled.bad.length === 21, { bad: nFilled.bad.length, first: nFilled.bad[0] });
    const nWashed = await evControl(`${HOLLOW}{fill:var(--st) !important;fill-opacity:0.15 !important;stroke-dasharray:none !important}`);
    check(`${S}N7`, `control, ${scheme}: with not yet testable planted as the wash, V1 fails on its 21 marks, their inside the 15% wash and their edge undashed`,
      !evidencePaintOk(nWashed) && badBy(nWashed, 'hollow inside') === 21 && badBy(nWashed, 'dashed') === 21 && nWashed.bad.every((x) => x[1] === 'hollow inside' && x[3] === '0.15' || x[1] === 'dashed'),
      { bad: nWashed.bad.length, first: nWashed.bad[0] });
    const nSolid = await evControl(`${HOLLOW}{stroke-dasharray:none !important}`);
    check(`${S}N8`, `control, ${scheme}: with not yet testable planted with a solid edge, V1 fails on its 21 marks' dash, and on nothing else`,
      !evidencePaintOk(nSolid) && badBy(nSolid, 'dashed') === 21 && nSolid.bad.length === 21, { bad: nSolid.bad.length, first: nSolid.bad[0] });
    const nAlias = await evControl(':root{--evidence-supported:var(--state-earned) !important}' + STATE_SENTINEL);
    check(`${S}N9`, `control, ${scheme}: with supported planted as an alias of --state-earned, V4's reading fails on exactly the 16 supported marks, off the evidence map`,
      !evidencePaintOk(nAlias) && badBy(nAlias, 'evidence map') === 16 && nAlias.bad.every((x) => x[2] === 'supported' || x[1] === 'fill'), { bad: nAlias.bad.length, first: nAlias.bad[0] });
    await p.evaluate(`[].forEach.call(document.styleSheets,function(s){if(s.href&&/evidence-state\\.css$/.test(s.href))s.disabled=true;})`);
    const nSheet = await p.evaluate(EVIDENCE_PAINT);
    check(`${S}N10`, `control, ${scheme}: with evidence-state.css off, V1 fails, every filled mark off the evidence map and every not-yet-testable edge off lavender-gray`,
      !evidencePaintOk(nSheet) && badBy(nSheet, 'evidence map') === 183 && badBy(nSheet, 'hollow edge') === 21, { failures: nSheet.bad.length, offMap: badBy(nSheet, 'evidence map'), edge: badBy(nSheet, 'hollow edge') });
    errors.push(...p.errors); await p.close();

    /* ---- radial, the works-plan composition: the same specimen under Review State ---- */
    p = await page(b, RW, scheme);
    const wp = await p.evaluate(REVIEW_PAINT);
    check(`${S}W1`, `works-plan radial, ${scheme}: every leaf with a recorded decision at 100% of var(--review-<role>), Correction requested of var(--review-proposed), by that reference and never a --state-*, --assessment-* or --evidence-* one, at the review map's value, its chip a hole, the node a wordless shape; every leaf with none, container and the root at the 15% wash of var(--fg-1)`,
      reviewPaintOk(wp), { filled: wp.filled, wash: wp.wash, bad: wp.bad.slice(0, 5) });
    const wh = await p.evaluate(RADIAL_HOLES), wr = await p.evaluate(REVIEW_RECORDS);
    check(`${S}W2`, `works-plan radial, ${scheme}: its filled rings are holed at their chips' geometry; a decision mark of each outcome selected, the inspector's decision panel draws its perimeter and its outcome label's border in that outcome's value, data-review its paint role, and takes no fill`,
      wh.holes > 0 && wh.bad.length === 0 && wr.length === 5 && wr.every((x) => x[1]), { holes: wh.holes, bad: wh.bad.slice(0, 3), records: wr.filter((x) => !x[1]).slice(0, 3) });
    /* aliasing: every Spectral State, Criterion Assessment and Evidence State role token held at a sentinel moves no decision mark */
    const EV_SENTINEL = ':root{' + ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'].map((r) => `--evidence-${r}:rgb(1,2,3) !important`).join(';') + '}';
    await p.evaluate(OVERRIDE(STATE_SENTINEL + EV_SENTINEL + ':root{--assessment-favorable:rgb(1,2,3) !important;--assessment-caution:rgb(1,2,3) !important;--assessment-adverse:rgb(1,2,3) !important}'));
    const wheld = await p.evaluate(REVIEW_PAINT);
    await p.evaluate(NO_OVERRIDE);
    check(`${S}W3`, `works-plan radial, ${scheme}: with every --state-*, --assessment-* and --evidence-* role token at rgb(1,2,3), W1 still holds: no decision mark reads another system's token`,
      reviewPaintOk(wheld), { bad: wheld.bad.slice(0, 3) });
    /* the negative controls: accepted aliased to earned; a word planted in a decision node; the Review State stylesheet off. Each fails W1 for its reason */
    const rvControl = async (css) => { await p.evaluate(OVERRIDE(css)); const o = await p.evaluate(REVIEW_PAINT); await p.evaluate(NO_OVERRIDE); return o; };
    const wAlias = await rvControl(':root{--review-accepted:var(--state-earned) !important}' + STATE_SENTINEL);
    check(`${S}N11`, `control, ${scheme}: with accepted planted as an alias of --state-earned, W3's reading fails on exactly the 114 accepted marks, off the review map`,
      !reviewPaintOk(wAlias) && badBy(wAlias, 'review map') === 114 && wAlias.bad.every((x) => x[2] === 'accepted' || x[1] === 'fill'), { bad: wAlias.bad.length, first: wAlias.bad[0] });
    const wWord = await p.evaluate(`(function(){var M=window.RADIAL_MAP,i=M.layout.nodes.findIndex(function(n){return n.kind==='leaf'&&n.state==='accepted';}),g=document.getElementById(M.id+'-n'+i);
      var t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('data-test-plant','');t.textContent='Accepted';g.appendChild(t);return 1;})()`);
    const wWorded = await p.evaluate(REVIEW_PAINT);
    await p.evaluate(`[].forEach.call(document.querySelectorAll('[data-test-plant]'),function(t){t.remove();})`);
    check(`${S}N12`, `control, ${scheme}: with a word planted in one decision node, W1 fails on that node's words, and on nothing else`,
      wWord === 1 && !reviewPaintOk(wWorded) && badBy(wWorded, 'words') === 1 && wWorded.bad.length === 1, { bad: wWorded.bad });
    await p.evaluate(`[].forEach.call(document.styleSheets,function(s){if(s.href&&/review-semantics\\.css$/.test(s.href))s.disabled=true;})`);
    const wSheet = await p.evaluate(REVIEW_PAINT);
    check(`${S}N13`, `control, ${scheme}: with review-semantics.css off, W1 fails, every decision mark off the review map`,
      !reviewPaintOk(wSheet) && badBy(wSheet, 'review map') === 191, { failures: wSheet.bad.length, offMap: badBy(wSheet, 'review map') });
    errors.push(...p.errors); await p.close();

    /* ---- radial, the arrow fixture: short relations, a filled triangle, overlapping filled marks ---- */
    p = await page(b, AF, scheme);
    const ar = await p.evaluate(ARROWS), row = (id) => ar.rows.find((x) => x.id === id) || {};
    const sh = row('short'), clear = (x) => x.tipOn && x.tipOn.length === 0 && x.circleMeetsTarget === 0 && !x.reported;
    /* the precondition makes the check fail rather than pass vacuously if the layout ever moves these
       neighbors apart: the circle target's stop (its radius + 2.5) is at least half their distance */
    check(`${S}R16`, `arrow fixture, ${scheme}: a directed relation between close neighbors into a filled mark is cut in its first half, and its tip clears every filled mark on every bearing`,
      sh.shape === 'circle' && (sh.r + 2.5) / sh.nl >= 0.5 && (sh.r + 2.5) / sh.nl < 1 && sh.endFromTarget > sh.nl / 2 && clear(sh), sh);
    /* every unreported head, whatever its target: the 76-unit triangle (its reach), the leaf-size triangle
       (its mitered corners), the pill (its rounded corners' reach) and the circles */
    const unrep = ar.rows.filter((x) => !x.reported), has = (f) => unrep.some(f);
    check(`${S}R17`, `arrow fixture, ${scheme}: every unreported head stops beyond its target's true painted reach, mitered corners included: the circle through the tip touches no painted point of the target, on a 76-unit triangle, a leaf-size triangle and a pill among them, and the tip is on no filled mark`,
      has((x) => x.shape === 'polygon' && x.r === 76) && has((x) => x.shape === 'polygon' && x.r < 10) && has((x) => x.shape === 'rect') && unrep.length === 5 && unrep.every(clear), unrep);
    /* reported exactly when no visible place exists: the tip lies on a filled mark, and only then */
    check(`${S}R18`, `arrow fixture, ${scheme}: report().obscuredHeads names exactly the relations whose head has no visible place (the source's center within the target's reach; the cut inside a filled source; the tip on a filled neighbor), and each it names has its tip on a filled mark`,
      ar.reported.join() === 'inside,neighbor,within' && ar.rows.length === 8 && ar.rows.every((x) => x.reported === x.tipOn.length > 0), ar);
    const ae = await p.evaluate(ARROW_EXPORT);
    check(`${S}R19`, `arrow fixture, ${scheme}: the exported diagram, opened as its own document with its own styles, draws the live relation paths, and in it each head's tip is on a filled mark exactly where the live drawing reports one`,
      ae.ok && ae.live === 8 && ae.same && ae.rows.length === 8 && ae.rows.every((x) => x.reported === x.tipOn.length > 0), ae);
    errors.push(...p.errors); await p.close();
  }
  check('P1', 'the pages raised no exception', errors.length === 0, errors.slice(0, 3));
} catch (e) {
  check('RUN', 'the harness completed', false, String(e && e.stack || e));
} finally {
  srv.close();
  await stop(b);
}

const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ chrome: chromePath(), results }, null, 1) + '\n');
console.log(`\n${results.length - failed.length}/${results.length} checks passed${KEEP ? '; results in ' + OUT : ''}`);
if (!KEEP) fs.rmSync(OUT, { recursive: true, force: true });
process.exit(failed.length ? 1 : 0);
