/* Run with node --test tests/network-assessment.test.mjs from the DS checkout. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = path.join(root, 'patterns/diagram-static-network');
const require = createRequire(import.meta.url);
const reference = require(path.join(dir, 'diagram-static-network.source.js'))[0];
const engine = require(path.join(dir, 'diagrams-static-network-engine.js'));
const glyphs = require(path.join(dir, 'diagrams-static-network-glyphs.js'));
const assessment = require(path.join(dir, 'diagrams-static-network-assessment.js'));
const makeExample = require(path.join(dir, 'two-room-temperatures.source.js'));
const example = () => makeExample(structuredClone(reference));
const prepare = spec => assessment.prepare(spec, engine, glyphs);

test('all 23 declared connections reproduce the synthetic observations and both judgments', () => {
  const spec = example();
  const { network, weightsByDestination } = spec;
  assert.deepEqual(network.edges, reference.edges);
  assert.deepEqual(network.layers.map(layer => layer.n), [3, 4, 3, 2]);
  assert.equal(network.layerOrder, 'top-down');
  assert.equal(network.panels.length, 1);
  assert.equal(network.panels[0].direction, 'forward');
  assert.deepEqual(spec.inputs, [1, 2, 3]);
  assert.deepEqual(spec.activations, ['relu', 'relu', 'identity']);
  assert.equal(spec.bias, 0);

  const edges = [];
  const layers = [spec.inputs];
  for (const [step, matrix] of weightsByDestination.entries()) {
    const inputs = layers.at(-1);
    assert.equal(matrix.length, network.layers[step + 1].n);
    const next = matrix.map((row, destination) => {
      assert.equal(row.length, inputs.length);
      const sum = row.reduce((total, weight, source) => {
        if (weight === null) return total;
        const [n, d = 1] = String(weight).split('/').map(Number);
        edges.push(network.layers[step].id + '.' + source + '>' + network.layers[step + 1].id + '.' + destination);
        return total + inputs[source] * n / d;
      }, spec.bias);
      return spec.activations[step] === 'relu' ? Math.max(0, sum) : sum;
    });
    layers.push(next);
  }
  assert.deepEqual(layers, [[1, 2, 3], [2, 4, 6, 8], [8, 12, 4], [24, 18]]);
  assert.deepEqual(edges.sort(), network.edges.map(edge => edge.join('>')).sort());
  const values = Object.fromEntries(layers.flatMap((row, step) =>
    row.map((y, i) => [network.layers[step].id + '.' + i, y])));
  const prepared = prepare(spec);
  assert.deepEqual(prepared.levels, layers);
  assert.deepEqual({ ...prepared.values }, values);
  const rows = prepared.rows;
  assert.deepEqual(rows.map(r => [r.node, r.label, r.value, r.target, r.role]), [
    ['out.0', 'Room A', 24, 26.5, 'adverse'],
    ['out.1', 'Room B', 18, 18.3, 'favorable'],
  ]);
  assert.equal(rows[0].error, 2.5);
  assert.ok(Math.abs(rows[1].error - 0.3) < 1e-12);
});

test('output IDs determine which room gets each role, including in a reordered declaration', () => {
  const spec = example();
  const expected = prepare(spec).rows;
  spec.semantic.outputs.reverse();
  assert.deepEqual(prepare(spec).rows, expected);
});

test('thresholds include their upper bound and compare the unrounded error', () => {
  for (const [difference, role] of [[0, 'favorable'], [0.5, 'favorable'], [0.500001, 'caution'], [1.5, 'caution'], [1.500001, 'adverse']]) {
    for (const sign of [-1, 1]) {
      const spec = example();
      Object.assign(spec.semantic.outputs[0], { target: 24 + sign * difference, role });
      assert.equal(prepare(spec).rows[0].role, role);
    }
  }
});

test('a declaration must supply a criterion, numerical basis and consistent output-only assignments', () => {
  const invalid = {
    'missing criterion': s => { delete s.criterion; },
    'blank scope': s => { s.scope = ' '; },
    'missing basis': s => { delete s.basis; },
    'wrong direction': s => { s.direction = 'higher'; },
    'crossed thresholds': s => { s.thresholds.favorableAtMost = 2; },
    'negative threshold': s => { s.thresholds.favorableAtMost = -1; },
    'authored prediction replaces the calculated one': s => { s.values = { 'out.0': 24 }; },
    'missing target': s => { delete s.outputs[0].target; },
    'infinite target': s => { s.outputs[0].target = Infinity; },
    'missing role': s => { delete s.outputs[0].role; },
    'contradictory role': s => { s.outputs[0].role = 'favorable'; },
    'unknown node': s => { s.outputs[0].node = 'out.9'; },
    'hidden node': s => { s.outputs[0].node = 'h1.0'; },
    'duplicate output': s => { s.outputs[0].node = s.outputs[1].node; },
  };
  for (const [label, change] of Object.entries(invalid)) {
    const spec = example();
    change(spec.semantic);
    assert.throws(() => prepare(spec), undefined, label);
  }
});

test('a numeric calculation cannot silently add or drop dependencies', () => {
  for (const mutate of [
    s => { s.weightsByDestination[0][0][1] = '1'; },
    s => { s.weightsByDestination[0][0][0] = null; },
    s => { s.weightsByDestination[0][0][0] = '1/0'; },
    s => { s.inputs[0] = Infinity; },
  ]) {
    const spec = example();
    mutate(spec);
    assert.throws(() => prepare(spec));
  }
});

const paint = {
  theme: { name: 'light', fieldFrom: '#f9f5ff', fieldTo: '#ddd7e2', ink: '#121212' },
  roles: {
    favorable: { fill: '#54a853', ink: '#001300' },
    caution: { fill: '#e8ce47', ink: '#1f1a00' },
    adverse: { fill: '#be4949', ink: '#160000' },
  },
};

test('the visible page and SVG numbers justify the role at the nearest representable targets beyond a cutoff', () => {
  for (const [target, role] of [[24.500000000000004, 'caution'], [25.500000000000004, 'adverse']]) {
    const spec = example();
    Object.assign(spec.semantic.outputs[0], { target, role });
    const { error } = prepare(spec).rows[0];
    for (const markup of [assessment.renderComparison(spec, engine, glyphs, 'assessed'),
      assessment.renderPlate(spec, engine, glyphs, 'assessed', paint)]) {
      const visible = markup.replace(/<(metadata|desc|style)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ');
      assert.ok(visible.includes(String(target) + '°C'), 'visible synthetic target');
      assert.ok(visible.includes(String(error) + '°C'), 'visible error distinguishes the boundary');
      assert.ok(visible.includes(role === 'caution' ? 'Caution' : 'Adverse'));
    }
  }
  const spec = example();
  spec.semantic.thresholds.cautionAtMost = 0.5000000000000001;
  for (const markup of [assessment.renderComparison(spec, engine, glyphs, 'assessed'),
    assessment.renderPlate(spec, engine, glyphs, 'assessed', paint)]) {
    assert.ok(markup.includes('Above 0.5°C through 0.5000000000000001°C'));
  }
});

function nodePaint(markup) {
  const nodes = new Map();
  for (const [group, id] of markup.matchAll(/<g\s[^>]*\bdata-node="([^"]+)"[^>]*>[\s\S]*?<\/g>/g)) {
    const attr = (tag, name) => tag.match(new RegExp('\\b' + name + '="([^"]+)"'))?.[1];
    const classes = attr(group, 'class').split(/\s+/);
    const circle = group.match(/<circle\b[^>]*>/)[0];
    const number = group.match(/<text\b[^>]*>/)[0];
    assert.ok(!nodes.has(id), 'duplicate rendered identity ' + id);
    nodes.set(id, { roles: classes.filter(word => Object.hasOwn(paint.roles, word)),
      fill: attr(circle, 'fill'), stroke: attr(circle, 'stroke'), ink: attr(number, 'fill') });
  }
  return nodes;
}

function checkKeyed(markup, assessed, paints) {
  const nodes = nodePaint(markup);
  assert.equal(nodes.size, 12);
  for (const [id, node] of nodes) {
    const expectedRole = assessed && ({ 'out.0': 'adverse', 'out.1': 'favorable' })[id];
    assert.deepEqual(node.roles, expectedRole ? [expectedRole] : [], id);
    if (!expectedRole) {
      assert.deepEqual([node.fill, node.stroke, node.ink], ['none', 'currentColor', 'currentColor'], id);
    } else if (paints) {
      const { fill, ink } = paints[expectedRole];
      assert.deepEqual([node.fill, node.stroke, node.ink], [fill, fill, ink], id);
    }
  }
  assert.equal([...markup.matchAll(/\bdata-edge="/g)].length, 23);
  // Check the visible key, independently of SVG descriptions, embedded fonts and metadata.
  const words = markup.replace(/<(style|metadata|desc)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ');
  for (const phrase of ['Room A', 'Room B', 'Synthetic target', '2.5', '0.3', '26.5', '18.3', 'Favorable', 'Caution', 'Adverse', '0.5', '1.5']) {
    assert.ok(words.includes(phrase), 'missing visible key item: ' + phrase);
  }
}

test('both page and sealed plate preserve the key, and only assessed outputs acquire roles', () => {
  const pageColors = Object.fromEntries(Object.keys(paint.roles).map(role =>
    [role, { fill: 'var(--assessment-' + role + ')', ink: 'var(--assessment-' + role + '-ink)' }]));
  for (const treatment of ['neutral', 'assessed']) {
    const spec = example();
    checkKeyed(assessment.renderComparison(spec, engine, glyphs, treatment), treatment === 'assessed', pageColors);
    const svg = assessment.renderPlate(spec, engine, glyphs, treatment, paint);
    checkKeyed(svg, treatment === 'assessed', paint.roles);
    const text = svg.replace(/<(metadata|desc|style)\b[^>]*>[\s\S]*?<\/\1>/g, '');
    assert.match(text, /Synthetic teaching example/i);
    assert.match(text, /Redrawn by ASK/);
    assert.match(text, /excluded from (?:the )?(?:DS )?Apache 2\.0/i);
  }
  assert.throws(() => assessment.renderPlate(example(), engine, glyphs, 'art', paint));
  assert.throws(() => assessment.renderPlate(example(), engine, glyphs, 'assessed', { ...paint, roles: {} }));
});

test('the fill readback detects a painted hidden unit even when its class still declares no role', () => {
  const html = assessment.renderComparison(example(), engine, glyphs, 'assessed');
  const painted = html.replace(/(data-node="h1\.0"[^>]*><circle[^>]*\bfill=")none"/, '$1red"');
  assert.notEqual(painted, html);
  assert.throws(() => checkKeyed(painted, true), { code: 'ERR_ASSERTION', message: /h1\.0/ });
});

test('the companion carries the same neutral topology in both treatments and preserves the reference', () => {
  const before = engine.render(reference, { glyphs });
  const spec = makeExample(reference);
  const neutral = assessment.renderComparison(spec, engine, glyphs, 'neutral');
  const assessed = assessment.renderComparison(spec, engine, glyphs, 'assessed');
  const graph = text => ({
    edges: [...text.matchAll(/<g\b[^>]*\bdata-edge="[^"]+"[^>]*>[\s\S]*?<\/g>/g)].map(match => match[0]),
    circles: [...text.matchAll(/<circle\b[^>]+\bcx="([^"]+)"[^>]+\bcy="([^"]+)"[^>]*>/g)].map(match => match.slice(1, 3)),
  });
  const neutralGraph = graph(neutral);
  assert.equal(neutralGraph.edges.length, 23);
  assert.equal(neutralGraph.circles.length, 12);
  assert.deepEqual(graph(assessed), neutralGraph);
  assert.equal(engine.render(reference, { glyphs }), before);
});

test('generated SVG downloads match the exporter and each referenced PNG has the matching plate size', t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'network-assessment-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const source = path.join(dir, 'two-room-temperatures.source.js');
  execFileSync(process.execPath, [path.join(dir, 'export-network.mjs'), '--tokens', path.join(root, 'colors_and_type.css'),
    '--comparison', source, '--spec', reference.id, '--out', out]);
  const filenames = [];
  for (const treatment of ['neutral', 'assessed']) {
    for (const theme of ['light', 'dark']) {
      const basename = 'network.two-room-temperatures_' + treatment + '-' + theme;
      const svg = fs.readFileSync(path.join(out, basename + '.svg'), 'utf8');
      assert.equal(svg, fs.readFileSync(path.join(dir, 'temperature-plates', basename + '.svg'), 'utf8'));
      checkKeyed(svg, treatment === 'assessed');
      const png = fs.readFileSync(path.join(dir, 'temperature-plates', basename + '.png'));
      assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
      const size = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], size.slice(1).map(Number));
      filenames.push(basename + '.svg');
    }
  }
  assert.deepEqual(fs.readdirSync(out).sort(), filenames.sort());
  const page = fs.readFileSync(path.join(dir, 'two-room-temperatures.html'), 'utf8');
  const links = [...page.matchAll(/\bhref="temperature-plates\/([^"]+)"/g)].map(match => match[1]).sort();
  const expectedLinks = filenames.flatMap(svg => [svg, svg.replace(/\.svg$/, '.png')]).sort();
  assert.deepEqual(links, expectedLinks);
});
