/* Optional Criterion Assessment composition for one pair of synthetic output predictions.
   This module draws the neutral and assessed readings with the same calculation and key.
   The core static-network renderer supplies the graph geometry. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DIAGRAM_NETWORK_ASSESSMENT = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const roles = ['favorable', 'caution', 'adverse'];
  const colors = ['green', 'yellow', 'red'];
  const titleCase = word => word[0].toUpperCase() + word.slice(1);
  const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const word = value => typeof value === 'string' && value.trim().length > 0 && !/[\u0000-\u001f\u007f]/.test(value);
  const number = Number.isFinite;
  const compact = value => String(Number(value.toPrecision(13)));
  const measure = (v, unit) => (Number.isInteger(v) ? v.toFixed(1) : String(v)) + unit;

  function roleFor(error, thresholds) {
    if (error <= thresholds.favorableAtMost) return 'favorable';
    if (error <= thresholds.cautionAtMost) return 'caution';
    return 'adverse';
  }

  // Binary subtraction can leave a tail (18.3 − 18). Shorten that tail only
  // when the printed error still supports the displayed judgment.
  function errorLabel(row, semantic) {
    const rounded = Number(compact(row.error));
    return measure(roleFor(rounded, semantic.thresholds) === row.role ? rounded : row.error, semantic.unit);
  }

  function requireValue(condition, message) {
    if (!condition) throw new Error('network assessment: ' + message);
  }
  function fields(record, names, name) {
    requireValue(record && typeof record === 'object' && !Array.isArray(record) &&
      Object.keys(record).every(k => names.includes(k)) && names.every(k => Object.hasOwn(record, k)), 'invalid ' + name + ' declaration');
  }
  function weightValue(value) {
    if (number(value)) return value;
    requireValue(typeof value === 'string' && /^-?\d+(?:\.\d+)?(?:\/[1-9]\d*)?$/.test(value), 'invalid numerical weight');
    const [a, b = 1] = value.split('/').map(Number);
    const n = a / b;
    requireValue(number(n) && number(b), 'non-finite weight');
    return n;
  }

  function calculate(spec) {
    const {network, inputs, weightsByDestination, activations, bias} = spec;
    const nodes = network.layers;
    requireValue(Array.isArray(inputs) && inputs.length === nodes[0].n && Array.from(inputs).every(number), 'one finite input per input unit');
    requireValue(number(bias) && Array.isArray(activations) && activations.length === nodes.length - 1 &&
      Array.from(activations).every(a => a === 'relu' || a === 'identity'), 'declare a finite bias and one supported activation per matrix');
    requireValue(Array.isArray(weightsByDestination) && weightsByDestination.length === nodes.length - 1, 'one matrix per layer transition');
    const remaining = new Set(network.edges.map(([source,destination]) => source + '>' + destination));
    const levels = [inputs.slice()];
    for (let i = 0; i < nodes.length - 1; i++) {
      const matrix = weightsByDestination[i];
      requireValue(Array.isArray(matrix) && matrix.length === nodes[i + 1].n, 'matrix must name every destination');
      const next = Array.from(matrix, (weights, j) => {
        requireValue(Array.isArray(weights) && weights.length === nodes[i].n, 'matrix row must cover the preceding layer');
        let sum = bias;
        for (let k = 0; k < weights.length; k++) {
          if (weights[k] === null) continue;
          const edge = nodes[i].id + '.' + k + '>' + nodes[i + 1].id + '.' + j;
          requireValue(remaining.delete(edge), 'weight on an undeclared connection ' + edge);
          sum += weightValue(weights[k]) * levels[i][k];
        }
        requireValue(number(sum), 'non-finite layer total');
        return activations[i] === 'relu' ? Math.max(0, sum) : sum;
      });
      levels.push(next);
    }
    requireValue(remaining.size === 0, 'a declared connection has no weight');
    return levels;
  }

  function prepare(spec, engine, glyphs) {
    fields(spec, ['network','semantic','inputs','weightsByDestination','activations','bias'], 'example');
    const {network, semantic} = spec;
    const check = engine.validate(network, glyphs);
    requireValue(check.ok, 'invalid network: ' + check.errors.map(e => e.code).join(', '));
    const output = network.layers[network.layers.length - 1];
    requireValue(network.layerOrder === 'top-down' && network.panels.length === 1 &&
      network.panels[0].direction === 'forward' && output.n === 2 && word(network.credit) && word(network.title),
      'a titled, credited top-down forward network with two output units is required');
    fields(semantic, ['system','criterion','direction','scope','basis','unit','thresholds','outputs'], 'semantic');
    requireValue(semantic.system === 'criterion-assessment' && semantic.direction === 'lower-absolute-error' &&
      [semantic.criterion,semantic.scope,semantic.basis,semantic.unit].every(word), 'declare the criterion, lower-error direction, scope, basis and unit');
    const t = semantic.thresholds;
    fields(t, ['favorableAtMost','cautionAtMost'], 'threshold');
    requireValue(number(t.favorableAtMost) && number(t.cautionAtMost) && t.favorableAtMost >= 0 && t.favorableAtMost < t.cautionAtMost,
      'thresholds must be finite, nonnegative and strictly increasing');
    requireValue(Array.isArray(semantic.outputs) && semantic.outputs.length === output.n, 'declare both output targets');
    const levels = calculate(spec);
    const values = Object.create(null);
    network.layers.forEach((layer, i) => levels[i].forEach((v, j) => { values[layer.id + '.' + j] = v; }));
    const outputs = new Map();
    for (const item of semantic.outputs) {
      fields(item, ['node','label','target','role'], 'output');
      requireValue(!outputs.has(item.node) && word(item.label) && number(item.target) && roles.includes(item.role), 'invalid output target, label, identity or role');
      outputs.set(item.node, item);
    }
    const rows = Array.from({length: output.n}, (_, i) => {
      const node = output.id + '.' + i;
      const item = outputs.get(node);
      requireValue(item, 'missing target for ' + node);
      const value = values[node], error = Math.abs(value - item.target);
      requireValue(number(error), 'non-finite absolute error');
      const expected = roleFor(error, t);
      requireValue(item.role === expected, 'role contradicts absolute error for ' + node);
      return {...item, value, error};
    });
    requireValue(rows[0].label !== rows[1].label, 'each output needs a distinct label in the key');
    const panel = engine.layout(network, glyphs).panels[0];
    return {network, semantic, levels, values, rows, panel};
  }

  function keyLines(semantic) {
    const {unit, thresholds: t} = semantic;
    const a = t.favorableAtMost + unit, b = t.cautionAtMost + unit;
    return ['At most ' + a, 'Above ' + a + ' through ' + b, 'Above ' + b];
  }
  function treatmentName(treatment) {
    requireValue(treatment === 'neutral' || treatment === 'assessed', 'a keyed neutral or assessed treatment is required');
    return treatment === 'neutral' ? 'Neutral network' : 'Assessed outputs';
  }
  function textAt(x, y, label, attrs = '') {
    return '<text x="' + x + '" y="' + y + '" ' + attrs + '>' + esc(label) + '</text>';
  }
  function fitText(label, size, width) {
    return label.length * size * .8 > width ? ' textLength="' + width + '" lengthAdjust="spacingAndGlyphs"' : '';
  }
  function graph(data, treatment, paint, size = '') {
    const {network, values, rows, panel} = data;
    const nodes = Object.values(panel.pos), xs = nodes.map(p => p.x), ys = nodes.map(p => p.y);
    const labels = network.layers.map(l => l.label || l.id);
    const left = Math.min(...xs) - Math.max(90, Math.max(...labels.map(l => l.length)) * 9 + 25);
    const right = Math.max(...xs, ...rows.map(r => panel.pos[r.node].x + r.label.length * 5)) + 40;
    const top = Math.min(...ys) - 30, height = Math.max(...ys) - top + 62;
    const rowById = new Map(rows.map(row => [row.node, row]));
    const parts = ['<svg class="network" role="img" aria-label="' + esc(network.title + '. Forward pass. ' +
      rows.map(r => r.label + ' ' + measure(r.value, data.semantic.unit) + ', ' + titleCase(r.role)).join('. ')) +
      '" xmlns="http://www.w3.org/2000/svg" viewBox="' + [left, top, right - left, height].join(' ') + '" ' + size + '>'];
    const point = p => Number(p.x.toFixed(3)) + ' ' + Number(p.y.toFixed(3));
    for (const edge of panel.connectors) {
      parts.push('<g data-edge="' + esc(edge.key) + '"><path d="M' + edge.line.map(point).join('L') +
        '" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M' + edge.head.map(point).join('L') + 'Z" fill="currentColor"/></g>');
    }
    for (const [i, layer] of network.layers.entries()) {
      const labelY = panel.pos[layer.id + '.0'].y + 5;
      parts.push(textAt(left + 5, labelY, labels[i], 'class="graph-row" fill="currentColor" font-size="14" font-weight="500"'));
      for (let j = 0; j < layer.n; j++) {
        const id = layer.id + '.' + j, p = panel.pos[id], row = rowById.get(id);
        const role = treatment === 'assessed' && row ? row.role : '';
        const color = role ? paint[role].fill : 'none';
        const ink = role ? paint[role].ink : 'currentColor';
        const value = row ? String(row.value) : compact(values[id]);
        const fitted = value.length > 3 ? ' textLength="26" lengthAdjust="spacingAndGlyphs"' : '';
        parts.push('<g data-node="' + esc(id) + '" class="unit' + (role ? ' ' + role : '') + '"><circle cx="' + p.x + '" cy="' + p.y +
          '" r="16" fill="' + esc(color) + '" stroke="' + esc(role ? color : 'currentColor') + '" stroke-width="2.4"/>' +
          textAt(p.x, p.y + 5.6, value, 'class="number" text-anchor="middle" font-size="16" font-weight="650" fill="' + esc(ink) + '"' + fitted) + '</g>');
        if (row) parts.push(textAt(p.x, p.y + 43, row.label, 'class="room-label" text-anchor="middle" fill="currentColor" font-size="15" font-weight="600"' +
          fitText(row.label, 15, Math.abs(panel.pos[rows[0].node].x - panel.pos[rows[1].node].x) - 4)));
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  const pageRoles = Object.fromEntries(roles.map(r => [r, {fill: 'var(--assessment-' + r + ')', ink: 'var(--assessment-' + r + '-ink)'}]));
  function renderComparison(spec, engine, glyphs, treatment) {
    treatmentName(treatment);
    const data = prepare(spec, engine, glyphs), {semantic: s, rows} = data;
    const cells = (label, field) => '<tr><th scope="row">' + label + '</th>' + rows.map(r => '<td>' + esc(measure(r[field], s.unit)) + '</td>').join('') + '</tr>';
    const limits = keyLines(s);
    return '<figure><figcaption class="meta">Forward pass</figcaption><div class="variant" data-mode="' + treatment + '">' + graph(data, treatment, pageRoles) +
      '</div></figure><div class="result-block"><h2>' + esc(s.criterion) + '</h2><p class="basis">Smaller absolute error is better. ' +
      esc(s.scope + ' ' + s.basis) + '</p><table class="results"><thead><tr><th scope="col">Output fit</th>' +
      rows.map(r => '<th scope="col">' + esc(r.label) + '</th>').join('') + '</tr></thead><tbody>' + cells('Prediction','value') + cells('Synthetic target','target') +
      '<tr><th scope="row">Absolute error</th>' + rows.map(r => '<td><span class="reading doc-compare-assessed" data-role="' + r.role + '" data-assessment="' + r.role + '"><strong>' + esc(errorLabel(r,s)) +
        '</strong><span class="doc-compare-word">' + titleCase(r.role) + '</span></span></td>').join('') +
      '</tr></tbody></table><section class="rule"><h3>Thresholds for this example</h3><dl>' + roles.map((r,i) => '<dt>' + titleCase(r) + ' · ' + colors[i] +
        '</dt><dd>' + esc(limits[i]) + '</dd>').join('') + '</dl></section></div>';
  }

  function renderPlate(spec, engine, glyphs, treatment, paint) {
    const treatmentLabel = treatmentName(treatment);
    const data = prepare(spec, engine, glyphs), {network, semantic: s, rows} = data;
    const {theme, roles: palette, metadata = '', fontFaceCSS = ''} = paint;
    const colorValue = color => typeof color === 'string' && /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\([\d\s.,%+\-/]+\)|[a-z]+)$/i.test(color);
    requireValue(theme && ['light','dark'].includes(theme.name) && [theme.fieldFrom,theme.fieldTo,theme.ink].every(colorValue),
      'standalone theme must resolve the field and ink');
    requireValue(palette && roles.every(r => palette[r] && [palette[r].fill,palette[r].ink].every(colorValue)),
      'standalone theme must resolve each assessment fill and ink');
    const id = engine.idPrefixFor(network.id + '.' + treatment + '.' + theme.name);
    const sans = esc(paint.fontFamily || 'Inter, sans-serif'), mono = esc(paint.monoFamily || 'monospace');
    const parts = [];
    const label = (x,y,t,size = 18,weight = 400,extra = '') => parts.push(textAt(x,y,t,'font-size="' + size + '" font-weight="' + weight + '" ' + extra));
    const rule = y => parts.push('<path d="M46 ' + y + 'H1114" stroke="currentColor" stroke-opacity=".38"/>');

    // Word wrap in the caption and calculation bands keeps longer source declarations on the plate.
    function lines(x, y, text, width, fontSize = 16, leading = 23, extra = '') {
      const limit = Math.max(4, Math.floor(width / (fontSize * .7)));
      let line = '';
      for (const word of text.split(/\s+/)) {
        if (line && line.length + 1 + word.length > limit) {
          label(x,y,line,fontSize,400,extra);
          y += leading;
          line = '';
        }
        if (word.length > limit) {
          for (let at = 0; at < word.length - limit; at += limit) {
            label(x,y,word.slice(at,at+limit),fontSize,400,extra);
            y += leading;
          }
          line = word.slice(Math.floor((word.length - 1) / limit) * limit);
        } else line += (line ? ' ' : '') + word;
      }
      if (line) { label(x,y,line,fontSize,400,extra); y += leading; }
      return y;
    }

    label(46,46,'LAYERED NETWORKS  /  CRITERION ASSESSMENT',14,500,'font-family="' + mono + '" letter-spacing="1"');
    label(43,111,network.title,52,550,'letter-spacing="-2.4"' + fitText(network.title,52,1066));
    label(46,152,treatmentLabel + '  /  Synthetic teaching example',20);
    rule(179);
    parts.push(graph(data,treatment,palette,'x="45" y="212" width="350" height="500" preserveAspectRatio="xMinYMin meet"'));
    let y = lines(458,230,s.criterion,650,25,31);
    y = lines(458,y + 7,'Smaller absolute error is better. ' + s.scope + ' ' + s.basis,650,16,22) + 17;
    const columns = [707,908];
    for (const [i,r] of rows.entries()) label(columns[i],y,r.label,18,650,fitText(r.label,18,181));
    label(458,y,'Output fit',18);
    for (const [name,field] of [['Prediction','value'],['Synthetic target','target']]) {
      parts.push('<path d="M458 ' + (y+13) + 'H1114" stroke="currentColor" stroke-opacity=".38"/>');
      y += 43;
      label(458,y,name);
      rows.forEach((r,i) => {
        const value = measure(r[field],s.unit);
        label(columns[i],y,value,18,400,fitText(value,18,181));
      });
    }
    parts.push('<path d="M458 ' + (y+13) + 'H1114" stroke="currentColor" stroke-opacity=".38"/>');
    y += 49;
    label(458,y,'Absolute error');
    rows.forEach((r,i) => {
      const x = columns[i];
      parts.push('<path d="M' + x + ' ' + (y-17) + 'v47" stroke="' + esc(palette[r.role].fill) + '" stroke-width="2"/>');
      const error = errorLabel(r,s);
      label(x+14,y,error,18,600,fitText(error,18,167));
      label(x+14,y+25,titleCase(r.role));
    });
    y += 78;
    label(458,y,'Thresholds for this example',25,550);
    const limits = keyLines(s);
    roles.forEach((r,i) => {
      y += 27;
      label(458,y,titleCase(r) + ' · ' + colors[i],16,600);
      label(638,y,limits[i],16,400,fitText(limits[i],16,468));
    });

    y = Math.max(722, y + 38);
    rule(y); y += 38;
    label(46,y,'Reproducing the calculation',25,550);
    const record = 'Inputs (' + spec.inputs.join(', ') + '). Activations by layer: ' + spec.activations.join(', ') +
      '. Bias ' + spec.bias + '. Matrix rows name destinations. Columns follow the preceding layer from left to right.';
    y = lines(46,y + 28,record,1065,15.5,23);
    // Up to three matrices per row. Every disclosed weight comes from the matrix used to calculate the values.
    for (let group = 0; group < spec.weightsByDestination.length; group += 3) {
      let bottom = y;
      for (const [slot,matrix] of spec.weightsByDestination.slice(group,group+3).entries()) {
        const i = group + slot, x = 46 + 360 * slot, src = network.layers[i], dest = network.layers[i+1];
        let lineY = lines(x,y + 22,(src.label || src.id) + ' → ' + (dest.label || dest.id),331,17,22);
        matrix.forEach((row,j) => {
          const entry = dest.id + '.' + j + '   ' + row.map(v => v === null ? '—' : v).join(', ');
          lineY = lines(x,lineY,entry,338,15,21,'font-family="' + mono + '"');
        });
        bottom = Math.max(bottom,lineY);
      }
      y = bottom + 10;
    }
    rule(y);
    y = lines(46,y + 31,network.credit,1064,15.5,23);
    const height = Math.ceil(y + 13);
    const desc = rows.map(r => r.label + ', prediction ' + measure(r.value,s.unit) + ', synthetic target ' + measure(r.target,s.unit) +
      ', absolute error ' + errorLabel(r,s) + ', ' + titleCase(r.role)).join('. ');
    return '<svg xmlns="http://www.w3.org/2000/svg" id="' + id + '" data-mode="' + treatment + '" role="img" aria-labelledby="' + id + '_title ' + id +
      '_desc" width="1160" height="' + height + '" viewBox="0 0 1160 ' + height + '" color="' + esc(theme.ink) + '" fill="' + esc(theme.ink) +
      '" font-family="' + sans + '"><title id="' + id + '_title">' + esc(network.title + ' // ' + treatmentLabel) + '</title><desc id="' + id + '_desc">' +
      esc(s.criterion + ' ' + desc) + '</desc><metadata>' + esc(metadata + '\n' + network.credit) + '</metadata><defs><linearGradient id="' + id +
      '_field" x1="0" y1="1" x2="1" y2="0"><stop stop-color="' + esc(theme.fieldFrom) + '"/><stop offset="1" stop-color="' + esc(theme.fieldTo) +
      '"/></linearGradient></defs><style>' + esc(fontFaceCSS) + '</style><rect width="1160" height="' + height + '" fill="url(#' + id + '_field)"/>' + parts.join('') + '</svg>';
  }

  return Object.freeze({prepare, renderComparison, renderPlate});
});
