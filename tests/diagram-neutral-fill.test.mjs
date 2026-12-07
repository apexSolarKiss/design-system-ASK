// Run with node --test tests/diagram-neutral-fill.test.mjs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const base = { name: 'light', fieldFrom: '#fff', fieldTo: '#eee', ink: '#222', fontFamily: 'Inter' };
const distinct = { neutralFill: '#496582', neutralEdge: '#eec897', neutralInk: '#f0d5d3' };
const page = {
  neutralFill: 'var(--surface-fill-neutral)', neutralEdge: 'var(--surface-fill-neutral-edge)',
  neutralInk: 'var(--surface-fill-ink-on-neutral)',
};

// Use selectors as a browser would: a seal must give the inside ink to node letters / marks only.
for (const pattern of ['peer', 'network']) {
  const peer = pattern === 'peer';
  const dir = path.join(root, 'patterns', 'diagram-static-' + pattern);
  const engine = require(path.join(dir, 'diagrams-static-' + pattern + '-engine.js'));
  const glyphs = require(path.join(dir, 'diagrams-static-' + pattern + '-glyphs.js'));
  const specs = require(path.join(dir, 'diagram-static-' + pattern + '.source.js')).filter(spec => !spec.semantic);
  const theme = peer ? { ...base, labelWeight: 200, keyWeight: 400 } : { ...base, monoFamily: 'monospace' };
  const ring = peer ? '.peer-ring' : '.ring';
  const inside = peer ? '.peer-glyph' : '.ann.mark .t';
  const modes = peer ? [{ keyed: false }, { keyed: true }] : [{ mode: 'art' }, { mode: 'annotated' }];
  const render = (spec, options) => engine.render(spec, { glyphs, ...options });

  function checkPaint(svg, paints, foreground) {
    const style = svg.match(/<style>([\s\S]*?)<\/style>/)[1];
    const scope = '#' + svg.match(/<svg\b[^>]*\bid="([^"]+)"/)[1] + ' ';
    const rules = new Map();
    for (const [, selectors, body] of style.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const selector of selectors.split(',')) rules.set(selector.trim(), body);
    }
    const property = (selector, key) => {
      const body = rules.get(scope + selector);
      assert.ok(body, selector + ' has a scoped rule');
      return body.match(new RegExp('(?:^|;)' + key + ':([^;]+)'))?.[1];
    };
    assert.equal(property(ring, 'fill'), paints.neutralFill);
    assert.equal(property(ring, 'stroke'), paints.neutralEdge);
    if (peer || svg.includes('class="ann mark"')) assert.equal(property(inside, 'fill'), paints.neutralInk);
    if (peer) {
      assert.equal(property('.peer-edge', 'stroke'), foreground);
      assert.equal(property('.peer-head', 'fill'), foreground);
      assert.equal(property('.peer-key', 'fill'), foreground);
    } else {
      assert.equal(property('.edge', 'stroke'), foreground);
      assert.equal(property('.head', 'fill'), foreground);
      assert.equal(property('.dot', 'fill'), foreground);
      assert.equal(property('.t', 'fill'), foreground);
      assert.equal(property('.rule', 'stroke'), foreground);
    }
  }

  test(pattern + ' neutral paint is scoped to nodes in inherited and explicit themes and preserves geometry', () => {
    for (const spec of specs) {
      for (const mode of modes) {
        const inherited = render(spec, mode);
        checkPaint(inherited, page, 'var(--fg-1)');
        const legacy = render(spec, { ...mode, theme });
        assert.ok(legacy.includes(ring + '{fill:none;stroke:' + theme.ink + ';'));
        const sealed = render(spec, { ...mode, theme: { ...theme, ...distinct } });
        checkPaint(sealed, distinct, theme.ink);
        assert.ok(!sealed.includes('var('));
        // With the same resolved field, every element except the style must be byte-identical.
        const stripStyle = svg => svg.replace(/<style>[\s\S]*?<\/style>/, '');
        assert.equal(stripStyle(sealed), stripStyle(legacy), spec.id);
      }
    }
  });

  test(pattern + ' uses the legacy outline when only the prototype supplies neutral paints', () => {
    const inheritedFields = Object.assign(Object.create(distinct), theme);
    assert.equal(render(specs[0], { theme: inheritedFields }), render(specs[0], { theme }));
    // Inherited fields cannot complete a partially supplied own palette.
    inheritedFields.neutralEdge = distinct.neutralEdge;
    assert.throws(() => render(specs[0], { theme: inheritedFields }), { code: 'OPTION_THEME' });
  });

  test(pattern + ' rejects partial or malformed neutral paints before rendering', () => {
    const keys = Object.keys(distinct);
    const invalid = [];
    for (const key of keys) {
      const missing = { ...distinct };
      delete missing[key];
      invalid.push(missing, { [key]: distinct[key] });
      for (const value of [undefined, null, '', 'var(--fg-1)', 'not-a-color', 'rgb(12\u00a034\u00a056)']) {
        invalid.push({ ...distinct, [key]: value });
      }
    }
    invalid.push(Object.fromEntries(keys.map(key => [key, undefined])));
    for (const fields of invalid) {
      const detail = Object.entries(fields).map(([key, value]) => key + '=' + String(value)).join(', ');
      assert.throws(() => render(specs[0], { theme: { ...theme, ...fields } }), { code: 'OPTION_THEME' }, detail);
    }
  });

  test(pattern + ' exporter resolves the selected surface owner and writes nothing when a paint is missing', t => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'neutral-fill-' + pattern + '-'));
    t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
    const owner = fs.readFileSync(path.join(root, 'surface-treatments.css'), 'utf8');
    const donor = path.join(temp, 'surface.css');
    const out = path.join(temp, 'plates');
    const run = () => spawnSync(process.execPath, [path.join(dir, 'export-' + pattern + '.mjs'),
      '--spec', specs[0].id, '--tokens', path.join(root, 'colors_and_type.css'),
      '--surface-treatments', donor, '--out', out], { encoding: 'utf8' });
    fs.writeFileSync(donor, owner.replaceAll('--surface-fill-ink-on-neutral:', '--unused-neutral-ink:'));
    const failed = run();
    assert.equal(failed.status, 1);
    assert.ok(failed.stderr.includes('--surface-fill-ink-on-neutral'));
    assert.ok(!fs.existsSync(out));
    const changed = owner.replace(/(--surface-fill-ink-on-neutral:\s*)var\(--ask-fg-light\)/, '$1' + distinct.neutralInk);
    assert.notEqual(changed, owner, 'fixture changes only the supplied donor');
    fs.writeFileSync(donor, changed);
    const exported = run();
    assert.equal(exported.status, 0, exported.stderr);
    assert.equal(fs.readdirSync(out).length, 4);
    for (const name of fs.readdirSync(out)) {
      const dark = name.endsWith('-dark.svg');
      const svg = fs.readFileSync(path.join(out, name), 'utf8');
      checkPaint(svg, { neutralFill: dark ? '#D4C6E1' : '#BFB3D4',
        neutralEdge: dark ? '#D4C6E1' : 'rgba(255, 255, 255, 0.90)', neutralInk: distinct.neutralInk },
      dark ? '#D4C6E1' : '#6A637F');
    }
  });
}
