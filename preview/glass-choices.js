/* Interactive examples for the compact-control specimen. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const picker = byId('record-picker');
  const query = byId('record-query');
  const records = [
    { id: 'A', name: 'Claim A', x: 83, y: 26 },
    { id: 'B', name: 'Claim B', x: 223, y: 88 },
    { id: 'Q', name: 'Question Q', x: 40, y: 96 },
    { id: 'S', name: 'Source S', x: 267, y: 18 }
  ];
  const links = [
    { from: 'A', to: 'B', label: 'challenges', registered: true },
    { from: 'A', to: 'Q', label: 'addresses' },
    { from: 'B', to: 'Q', label: 'addresses' },
    { from: 'A', to: 'S', label: 'cites' },
    { from: 'B', to: 'S', label: 'cites' }
  ];
  const state = { basis: 'expanded', panel: 'map', reading: 'overview', selected: 'A' };
  const name = id => records.find(record => record.id === id).name;

  function svgElement(tag, attributes) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    return el;
  }

  function drawRecords() {
    document.querySelectorAll('[data-basis],[data-panel],[data-reading]').forEach(button => {
      const key = Object.keys(button.dataset)[0];
      button.setAttribute('aria-pressed', String(state[key] === button.dataset[key]));
    });
    const filter = byId('show-links').value;
    const edges = links.filter(edge =>
      (state.basis === 'expanded' || edge.to !== 'S') &&
      (filter !== 'registeredOnly' || edge.registered) &&
      (filter !== 'questionsSuppressed' || edge.to !== 'Q') &&
      (state.reading !== 'opening' || edge.to === 'Q') &&
      (state.reading !== 'conflict' || edge.label === 'challenges') &&
      (state.reading !== 'neighbors' || edge.from === state.selected || edge.to === state.selected)
    );
    const output = byId('sample-records');
    output.replaceChildren();
    const caption = state.reading === 'neighbors' ? 'Neighborhood of ' : 'Selected record // ';
    byId('reading-context').textContent = caption + name(state.selected);
    if (!edges.length) {
      const empty = document.createElement('p');
      empty.className = 'context';
      empty.textContent = 'No example links in this reading.';
      output.append(empty);
      return;
    }
    const rows = edges.map(edge => name(edge.from) + ' ' + edge.label + ' ' + name(edge.to));
    if (state.panel === 'list') {
      const list = document.createElement('ul');
      rows.forEach(text => {
        const row = document.createElement('li');
        row.textContent = text;
        list.append(row);
      });
      output.append(list);
      return;
    }
    const drawing = svgElement('svg', {viewBox: '0 0 324 125', role: 'img', 'aria-label': rows.join('. ')});
    const visible = new Set();
    for (const edge of edges) {
      const a = records.find(record => record.id === edge.from);
      const b = records.find(record => record.id === edge.to);
      visible.add(a);
      visible.add(b);
      drawing.append(svgElement('line', {x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'stroke-dasharray': edge.registered ? 'none' : '3 3'}));
    }
    for (const record of visible) {
      const group = svgElement('g', {class: state.selected === record.id ? 'selected' : ''});
      const label = svgElement('text', {x: record.x, y: record.y + 18, 'text-anchor': 'middle'});
      label.textContent = record.name;
      group.append(svgElement('circle', {cx: record.x, cy: record.y, r: 4}), label);
      drawing.append(group);
    }
    output.append(drawing);
  }

  document.querySelectorAll('[data-basis],[data-panel],[data-reading]').forEach(button => {
    button.addEventListener('click', () => {
      const key = Object.keys(button.dataset)[0];
      state[key] = button.dataset[key];
      drawRecords();
    });
  });
  byId('explore-record').addEventListener('click', () => {
    state.reading = 'neighbors';
    drawRecords();
  });
  byId('show-links').addEventListener('change', drawRecords);

  function findMatches() {
    const found = records.filter(record => record.name.toLowerCase().includes(query.value.trim().toLowerCase()));
    byId('no-matches').hidden = found.length > 0;
    const rows = found.map(record => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'surface-action';
      button.textContent = record.name;
      button.addEventListener('click', () => {
        state.selected = record.id;
        state.reading = 'overview';
        drawRecords();
        picker.close();
      });
      row.append(button);
      return row;
    });
    byId('matches').replaceChildren(...rows);
  }
  byId('find-record').addEventListener('click', () => {
    query.value = '';
    findMatches();
    picker.showModal();
    query.focus();
  });
  query.addEventListener('input', findMatches);

  // Two fixed examples keep before/after comparisons reproducible. Each cell
  // records its open passages: one to the east, two to the south, three to both.
  const mazes = {
    backtracker: {
      label: 'Backtracker',
      passages: ['1211312310', '3031022312', '1231230102', '2210212312', '1111011010'],
      route: [0,1,11,10,20,21,31,41,42,43,44,34,24,23,22,12,13,14,4,5,6,16,26,25,35,36,46,47,37,38,39,49]
    },
    prim: {
      label: 'Prim',
      passages: ['3333102132', '2201313300', '2322220332', '2030310020', '1010111010'],
      route: [0,1,2,3,13,14,15,16,17,27,28,38,48,49]
    }
  };
  const checked = group => document.querySelector('input[name="' + group + '"]:checked');
  const canvas = byId('maze-preview');
  function drawMaze() {
    const maze = mazes[checked('algorithm').value];
    const columns = maze.passages[0].length;
    const rows = maze.passages.length;
    const show = new Set(Array.from(byId('show-options').querySelectorAll(':checked'), input => input.value));
    const theme = getComputedStyle(document.documentElement);
    canvas.width = 640;
    canvas.height = checked('frame').value === 'wide' ? 360 : 640;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = theme.getPropertyValue('--bg-to');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cell = Math.min((canvas.width - 80) / columns, (canvas.height - 80) / rows);
    const x0 = (canvas.width - columns * cell) / 2;
    const y0 = (canvas.height - rows * cell) / 2;
    const point = id => [x0 + (id % columns + 0.5) * cell, y0 + (Math.floor(id / columns) + 0.5) * cell];
    ctx.strokeStyle = theme.getPropertyValue('--fg-1');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + rows * cell);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + columns * cell, y0);
    maze.passages.forEach((row, r) => Array.from(row).forEach((passages, c) => {
      const x = x0 + c * cell, y = y0 + r * cell;
      if (!(Number(passages) & 1)) {
        ctx.moveTo(x + cell, y);
        ctx.lineTo(x + cell, y + cell);
      }
      if (!(Number(passages) & 2)) {
        ctx.moveTo(x, y + cell);
        ctx.lineTo(x + cell, y + cell);
      }
    }));
    ctx.stroke();
    if (show.has('solution')) {
      ctx.save();
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      maze.route.forEach((id, index) => {
        if (index === 0) ctx.moveTo(...point(id));
        else ctx.lineTo(...point(id));
      });
      ctx.stroke();
      ctx.restore();
    }
    if (show.has('ends')) {
      ctx.fillStyle = theme.getPropertyValue('--fg-1');
      for (const id of [0, columns * rows - 1]) {
        ctx.beginPath();
        ctx.arc(...point(id), cell / 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (show.has('label')) {
      ctx.fillStyle = theme.getPropertyValue('--fg-1');
      ctx.font = '16px ' + theme.getPropertyValue('--font-mono');
      ctx.fillText(maze.label + ' // ' + columns + ' × ' + rows, x0, y0 + rows * cell + 24);
    }
    canvas.setAttribute('aria-label', maze.label + ' maze, ' + columns + ' by ' + rows + '. Visible layers: ' + ([...show].join(', ') || 'none') + '.');
  }
  document.querySelector('.instrument-witness').addEventListener('change', drawMaze);
  byId('lock-frame').addEventListener('click', event => {
    const inputs = Array.from(byId('frame').querySelectorAll('input'));
    const lock = !inputs[0].disabled;
    inputs.forEach(input => { input.disabled = lock; });
    event.currentTarget.textContent = lock ? 'Unlock frame' : 'Lock frame';
  });
  byId('save-png').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'maze-' + checked('algorithm').value + '.png';
    link.click();
  });

  function themeFromURL() {
    const value = new URLSearchParams(location.search).get('theme');
    if (value === 'dark' || value === 'light') document.documentElement.dataset.theme = value;
    else delete document.documentElement.dataset.theme;
    document.querySelectorAll('[data-preview-theme]').forEach(link => {
      if (link.dataset.previewTheme === (document.documentElement.dataset.theme || 'auto')) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    drawMaze();
  }
  document.querySelectorAll('[data-preview-theme]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.href);
      themeFromURL();
    });
  });
  window.addEventListener('popstate', themeFromURL);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawMaze);
  document.fonts.ready.then(drawMaze);
  themeFromURL();
  drawRecords();
  document.documentElement.dataset.ready = '1';
})();
