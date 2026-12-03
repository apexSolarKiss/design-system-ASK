#!/usr/bin/env node
/* radial-export.mjs — the export harness of the interactive radial pattern: the export module's
   page and diagram plates, on the synthetic specimen, and the page plate with its key on the
   visitor-facilities composition, the specimen under Criterion Assessment (E23-E28), and on the
   step-free-access composition, the specimen under Evidence State (E29-E34); and, on the works-plan
   composition, the specimen under Review State, the refusal of every image export (E35-E37).

     node tests/radial-export.mjs              run every check; exit 1 on any failure
     node tests/radial-export.mjs --out DIR    and keep the review PNGs and test-results.json in DIR

   It serves this repository read-only on 127.0.0.1, opens tests/radial-export-fixture.html in
   headless Chrome (Node 22+, Chrome at $CHROME or the default locations; no npm dependency) and
   drives the export through the instance's service('export') and through real clicks on its
   controls. Without --out, what it writes (the review PNGs, the downloaded file) goes to a
   temporary directory that is removed at the end. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (!(args.length === 0 || (args.length === 2 && args[0] === '--out'))) { console.error('usage: radial-export.mjs [--out DIR]'); process.exit(2); }
const KEEP = args.length === 2;
const OUT = KEEP ? path.resolve(args[1]) : fs.mkdtempSync(path.join(os.tmpdir(), 'radial-export-'));
const DL = path.join(OUT, 'downloads');
fs.mkdirSync(DL, { recursive: true });

/* ----------------------------------------------------------- browser -- */
function chromePath() {
  const c = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find((p) => fs.existsSync(p));
  if (!c) { console.error('Chrome not found; set $CHROME'); process.exit(2); }
  return c;
}
async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'radial-export-chrome-'));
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
                  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(root, u);
    if (req.method !== 'GET' || !f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, base: `http://127.0.0.1:${srv.address().port}` })));
}
async function page(b, { url, width = 1280, height = 800, scheme = 'light' }) {
  const tgt = await (await fetch(`http://127.0.0.1:${b.port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map(), errors = []; let loaded; const onLoad = new Promise((r) => { loaded = r; });
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const q = pending.get(m.id); pending.delete(m.id); m.error ? q.rej(new Error(JSON.stringify(m.error))) : q.res(m.result); }
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const call = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await call('Page.enable'); await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Emulation.setFocusEmulationEnabled', { enabled: true });
  await call('Page.navigate', { url });
  await Promise.race([onLoad, new Promise((r) => setTimeout(r, 15000))]);
  const evaluate = async (expression) => { const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const frames = () => evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await evaluate('document.fonts ? document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 300))) : null');
  const close = async () => { try { ws.close(); } catch { /* closed */ } await fetch(`http://127.0.0.1:${b.port}/json/close/${tgt.id}`).catch(() => {}); };
  return { call, evaluate, frames, close, errors };
}

const results = [];
function check(id, name, ok, detail) {
  results.push({ id, name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id} ${name}${detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
}
function ihdr(buf) {
  const sig = buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  return { png: sig, width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const b = await launch();
const { srv, base } = await serve(ROOT);
let p;
try {
  p = await page(b, { url: `${base}/tests/radial-export-fixture.html`, width: 1440, height: 900 });
  const ev = (s) => p.evaluate(s);
  if ((await ev('document.documentElement.dataset.ready')) !== '1') throw new Error('fixture not ready: ' + p.errors.join(' | '));

  /* the page's own state before any export, for the teardown checks */
  const own = await ev('({ faces: FX.faces(), body: document.body.children.length })');

  /* one run in the page, its PNG brought back to Node */
  async function run(name, opts = {}) {
    return ev(`(async () => {
      try {
        const r = await FX.exp.run(${JSON.stringify(name)}, ${JSON.stringify(opts)});
        const png = await FX.b64(r.blob);
        delete r.blob;
        return Object.assign(r, { png });
      } catch (e) { return { ok: false, error: String(e.message), reason: e.reason }; }
    })()`);
  }
  function save(r, file) { const buf = Buffer.from(r.png, 'base64'); fs.writeFileSync(path.join(OUT, file), buf); return buf; }
  async function theme(t) { await ev(`(${t === null} ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', ${JSON.stringify(t)}), true)`); await p.frames(); }

  /* ------------------------------------------------- E1-E4 plates, sizes, themes -- */
  const pageL = await run('page');
  if (pageL.png) {
    const d = ihdr(save(pageL, pageL.filename));
    check('E1', 'page plate, light: exact size, filename, theme', pageL.ok && pageL.width === 3840 && pageL.height === 2880 && d.png &&
      d.width === 3840 && d.height === 2880 && pageL.filename === 'radial-specimen-page-3840x2880-light.png' && pageL.theme === 'light' && pageL.labels > 0,
      { file: pageL.filename, png: `${d.width}x${d.height}`, bytes: pageL.bytes, labels: pageL.labels, svgChars: pageL.svg.length });
  } else check('E1', 'page plate, light', false, pageL);

  const bounds = await ev('FX.map.layout.bounds');
  const diagL = await run('diagram');
  if (diagL.png) {
    const d = ihdr(save(diagL, diagL.filename));
    const long = Math.max(d.width, d.height), wantShort = Math.round(3840 * Math.min(bounds.w, bounds.h) / Math.max(bounds.w, bounds.h));
    const wide = bounds.w >= bounds.h;
    check('E2', 'diagram plate, light: long edge 3840, natural aspect of the layout bounds', diagL.ok && long === 3840 &&
      (wide ? d.width === 3840 && d.height === wantShort : d.height === 3840 && d.width === wantShort) &&
      diagL.width === d.width && diagL.height === d.height && diagL.filename === 'radial-specimen-diagram-light.png',
      { png: `${d.width}x${d.height}`, bounds: `${bounds.w.toFixed(1)}x${bounds.h.toFixed(1)}`, expectedShort: wantShort, labels: diagL.labels });
  } else check('E2', 'diagram plate, light', false, diagL);

  await theme('dark');
  const pageD = await run('page');
  const diagD = await run('diagram');
  await theme(null);
  if (pageD.png && diagD.png) {
    const d = ihdr(save(pageD, pageD.filename)), dd = ihdr(Buffer.from(diagD.png, 'base64'));
    const tok = (s) => (s.match(/--bg-from:([^;]+);/) || [])[1];
    check('E3', 'page and diagram, dark (data-theme): theme, filenames, sizes, tokens, the dark mark image', pageD.ok && diagD.ok &&
      pageD.theme === 'dark' && pageD.filename === 'radial-specimen-page-3840x2880-dark.png' && d.width === 3840 && d.height === 2880 &&
      diagD.filename === 'radial-specimen-diagram-dark.png' && dd.width === diagL.width && dd.height === diagL.height &&
      tok(pageD.svg) !== tok(pageL.svg) && /<image [^>]*href="data:image\/svg\+xml;base64,/.test(pageD.svg) && !/<image /.test(pageL.svg),
      { light: tok(pageL.svg), dark: tok(pageD.svg), diagram: `${dd.width}x${dd.height}` });
  } else check('E3', 'dark plates', false, { pageD, diagD });

  await p.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.frames();
  const diagS = await run('diagram');
  await p.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.frames();
  check('E4', 'no data-theme: the theme follows prefers-color-scheme', diagS.ok && diagS.theme === 'dark' && diagS.filename === 'radial-specimen-diagram-dark.png' &&
    diagS.svg === diagD.svg, { theme: diagS.theme, sameAsDataThemeDark: diagS.svg === diagD.svg });

  /* ------------------------------------------------------- E5 determinism -- */
  const pageL2 = await run('page'), diagL2 = await run('diagram');
  check('E5', 'same page state: byte-identical SVG across runs (page and diagram)', pageL2.svg === pageL.svg && diagL2.svg === diagL.svg,
    { page: pageL2.svg === pageL.svg, diagram: diagL2.svg === diagL.svg });

  /* --------------------------------------------------- E6 independence -- */
  const snap = `(() => { const s = FX.map.state(); delete s.export; return JSON.stringify(s); })()`;
  const atFitBefore = await ev(snap);
  await ev('FX.events = []');
  const atFit = await run('page');
  const atFitAfter = await ev(snap), atFitEvents = await ev('FX.events.filter((e) => e.type !== "export")');
  check('E6a', 'at the Fit: an export changes nothing on the screen and emits nothing but its own event',
    atFit.ok && atFitBefore === atFitAfter && atFitEvents.length === 0, { events: atFitEvents });

  const setup = await ev(`(() => {
    const m = FX.map, leaves = m.layout.nodes.filter((n) => n.kind === 'leaf').map((n) => n.id);
    m.setMembership(new Set(leaves.slice(0, 40)), null);
    m.select(leaves[3]);
    m.zoom(4);
    return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({ tier: m.state().lod.tier, k: m.view().k, sel: m.state().selection.locked, members: m.state().membership.visibleItems }))));
  })()`);
  const before = await ev(snap);
  await ev('FX.events = []');
  const moved = await run('page');
  const after = await ev(snap), movedEvents = await ev('FX.events.filter((e) => e.type !== "export")');
  const tiers = await ev('FX.map.state && window.DIAGRAM_RADIAL.labels.DEFAULT_TIERS.map((t) => t.name)');
  const counts = await ev('FX.counts');
  const nodeCount = await ev('FX.map.layout.nodes.length');
  const svg = moved.svg || '';
  check('E6b', 'with a selection, a zoom and a membership set: the screen state is unchanged across an export', moved.ok && before === after && movedEvents.length === 0,
    { screen: setup, events: movedEvents });
  check('E6c', 'the plate ignores the screen: SVG identical to the neutral-state plate', svg === pageL.svg);
  check('E6d', 'labels at the plate tier while the screen is at another', counts && counts.tier === tiers[1] && setup.tier !== counts.tier &&
    !/radial-lbl--(leaf|id)\b/.test(svg) && (svg.match(/radial-lbl--top /g) || []).length === 5 && /radial-lbl--root /.test(svg),
    { screenTier: setup.tier, plateTier: counts && counts.tier, top: (svg.match(/radial-lbl--top /g) || []).length,
      container: (svg.match(/radial-lbl--container /g) || []).length, counts: (svg.match(/radial-lbl--count /g) || []).length });
  check('E6e', 'the plate is the neutral state: every node, no state class, drawn-always relations on, drawn-on-selection off',
    (svg.match(/class="radial-node /g) || []).length === nodeCount && !/\bis-(selected|near|dim|out)\b/.test(svg) &&
    !/radial-edge--selection is-on/.test(svg.split('radial-plate-legend')[0]) &&
    (svg.split('radial-plate-legend')[0].match(/radial-edge--always is-on/g) || []).length === counts.relations.greenway &&
    !/style="[^"]*display/.test(svg),
    { nodes: (svg.match(/class="radial-node /g) || []).length, expected: nodeCount });
  await ev('(FX.map.setMembership(null, null), FX.map.select(null), FX.map.fit("explicit"), true)');
  check('E6f', 'counts passed to plateLines', counts && counts.items === 220 && counts.records === 2 && counts.containers['1'] === 5 &&
    counts.relations.greenway >= 0 && counts.relations.barrier >= 0 && Object.keys(counts.relations).length === 3, counts);

  /* ------------------------------------------- E7 planted failure on the control -- */
  const btn = async (name) => ev(`(() => { const b = document.querySelector('[data-radial-export="${name}"]'); const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: b.textContent, title: b.getAttribute('title'), aria: b.getAttribute('aria-label'), cls: b.className, slot: b.parentNode.getAttribute('data-radial-slot') }; })()`);
  async function click(pt) {
    await p.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y });
    await p.call('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    await p.call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  }
  const kept = await ev(`(() => { const s = document.querySelector('[data-radial-slot="mark-light"]'); FX.keptMark = s.innerHTML; s.innerHTML = ''; FX.events = []; return true; })()`);
  const b0 = await btn('page');
  await click(b0);
  await sleep(400);
  const failed = await btn('page');
  const why = 'no mark is displayed for this theme';
  const st = await ev('FX.map.state().export');
  const live = await ev('document.querySelector(\'[data-radial-slot="live"]\').textContent');
  const fev = await ev('FX.events.filter((e) => e.type === "export")');
  check('E7a', 'planted failure (mark required, mark slot emptied): the clicked control says so', kept && failed.text === 'export failed' &&
    failed.title === 'PNG export failed — ' + why && failed.aria === 'PNG export failed — ' + why && /\bis-failed\b/.test(failed.cls) &&
    st.failure === why && st.last && st.last.ok === false && live === 'PNG export failed — ' + why &&
    fev.length === 1 && fev[0].ok === false && fev[0].reason === why && fev[0].cause === 'reader', { button: failed, state: st, live, event: fev[0] });
  await sleep(4000);
  const still = await btn('page');
  await sleep(1000);
  const back = await btn('page');
  check('E7b', 'the control restores itself after 5 s', still.text === 'export failed' && back.text === 'PNG page' && back.title === null &&
    back.aria === null && !/is-failed/.test(back.cls), { at4_4s: still.text, at5_4s: back });
  await ev(`(document.querySelector('[data-radial-slot="mark-light"]').innerHTML = FX.keptMark, true)`);

  /* ------------------------------------------------ E8 carrier missing -- */
  const facesBefore = await ev('FX.faces()');
  const noCarrier = await ev(`(async () => { const c = window.DSA_EMBEDDED_FONTS; delete window.DSA_EMBEDDED_FONTS;
    try { await FX.exp.run('page'); return { ok: true }; } catch (e) { return { ok: false, reason: e.reason }; } finally { window.DSA_EMBEDDED_FONTS = c; } })()`);
  const facesAfter = await ev('FX.faces()');
  check('E8', 'the font carrier missing: the export fails closed', noCarrier.ok === false && noCarrier.reason === 'font carrier missing' &&
    JSON.stringify(facesBefore) === JSON.stringify(facesAfter), noCarrier);

  /* ------------------------------------------------ E9 fonts by URL -- */
  await ev(`(FX.mount({ fonts: { sans: '../fonts/InterVariable.woff2', mono: '../fonts/JetBrainsMono.woff2' } }), true)`);
  const byUrl = await run('page');
  const faceRules = (byUrl.svg || '').match(/@font-face\{[^}]*\}/g) || [];
  check('E9a', 'fonts as { sans, mono } URLs over http: fetched, embedded, applied', byUrl.ok && faceRules.length === 2 &&
    faceRules.every((r) => /src:url\(data:font\/woff2;base64,d09GMg/.test(r)),
    { faces: faceRules.length, sameSvgAsCarrier: byUrl.svg === pageL.svg });
  await ev(`(FX.mount({ fonts: { sans: '../fonts/NoSuchFace.woff2', mono: '../fonts/JetBrainsMono.woff2' } }), true)`);
  const badUrl = await run('page');
  check('E9b', 'a font URL that does not resolve fails closed', badUrl.ok === false && badUrl.reason === 'font fetch failed', badUrl);
  await ev('(FX.mount(), true)');

  /* ------------------------------------------ E10 raster controls -- */
  const ctl = await ev(`(async () => {
    const svg = (await FX.exp.run('page')).svg;
    async function px(s) {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
      await img.decode().catch(() => {});
      const c = document.createElement('canvas'); c.width = 1920; c.height = 1440;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 1920, 1440);
      return x.getImageData(0, 0, 1920, 1440).data;
    }
    function diff(a, b) { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n; }
    const full = await px(svg);
    const noFaces = await px(svg.replace(/@font-face\\{[^}]*\\}/g, ''));
    const style = svg.match(/<style>([\\s\\S]*?)<\\/style>/)[1];
    const keep = (style.match(/@font-face\\{[^}]*\\}/g) || []).join('') + (style.match(/\\.radial-export-plate\\{[^}]*\\}/) || [''])[0];
    const noRules = await px(svg.replace(style, keep));
    return { fonts: diff(full, noFaces), rules: diff(full, noRules) };
  })()`);
  check('E10', 'raster controls: the embedded faces and the read rules both change the raster', ctl.fonts > 2000 && ctl.rules > 20000,
    { pixelsChangedWithoutFaces: ctl.fonts, pixelsChangedWithoutRules: ctl.rules });

  /* ---------------------------------------- E11 the plate checks bite -- */
  await ev(`(FX.mount({ profiles: { page: { detail: 2 }, diagram: true } }), true)`);
  const leafTier = await run('page');
  check('E11a', 'negative control: a tier with leaf names past the gutter fails the label check', leafTier.ok === false &&
    leafTier.reason === 'label outside the label area', leafTier);
  await ev('(FX.mount(), true)');
  await ev(`(FX.keptMark = document.querySelector('[data-radial-slot="mark-light"]').innerHTML, document.querySelector('[data-radial-slot="mark-light"]').textContent = '[org]/'.repeat(80), true)`);
  const longMark = await run('page');
  await ev(`(document.querySelector('[data-radial-slot="mark-light"]').innerHTML = FX.keptMark, true)`);
  check('E11b', 'negative control: a mark text wider than the plate fails the chrome check', longMark.ok === false &&
    longMark.reason === 'chrome text outside the plate', longMark);
  await theme('dark');
  await ev(`(() => { const i = document.querySelector('[data-radial-slot="mark-dark"] img'); FX.keptSrc = i.getAttribute('src');
    i.setAttribute('src', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="10"><rect width="4000" height="10"/></svg>'));
    return new Promise((r) => { if (i.complete && i.naturalWidth === 4000) r(true); else i.onload = () => r(true); }); })()`);
  const wideMark = await run('page');
  await ev(`(() => { const i = document.querySelector('[data-radial-slot="mark-dark"] img'); i.setAttribute('src', FX.keptSrc);
    return new Promise((r) => { if (i.complete && i.naturalWidth === 136) r(true); else i.onload = () => r(true); }); })()`);
  await theme(null);
  check('E11c', 'negative control: a mark image wider than the plate fails the mark check', wideMark.ok === false &&
    wideMark.reason === 'mark outside the plate', wideMark);
  await ev(`(() => { const c = document.querySelector('[data-radial-slot="caption"]'); FX.keptCaption = c.innerHTML;
    c.textContent = 'a caption sentence of plain words that runs on to fill the width of the figure and wrap. '.repeat(20); return true; })()`);
  await ev(`(FX.mount({ plateLines: () => ['a plate line long enough to reach back across the foot of the plate under the caption block, '.repeat(3)] }), true)`);
  const crowded = await run('page');
  await ev(`(document.querySelector('[data-radial-slot="caption"]').innerHTML = FX.keptCaption, FX.mount(), true)`);
  check('E11d', 'negative control: a caption that runs into the plate lines fails the overlap check', crowded.ok === false &&
    crowded.reason === 'chrome blocks overlap', crowded);

  /* ---------------------------------- E12 legend notes and the shape key -- */
  const NOTE = { plane: { greenway: 'a plane note for the plate' }, kind: { water: 'a kind note for the plate' }, shapes: 'a shapes line the plate ignores' };
  await ev(`(FX.notes = ${JSON.stringify(NOTE)}, FX.mount(), true)`);
  const noted = await run('page');
  const nsvg = noted.svg || '';
  /* the legend column's words, read across its wrapped lines */
  const legendText = (s) => s.slice(s.indexOf('radial-plate-legend'), s.indexOf('radial-plate-caption-block')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const meaningLine = (s, t) => new RegExp('class="radial-plate-meaning"[^>]*><tspan>' + t + '</tspan>').test(s);
  check('E12a', 'legend notes: a plane note and a kind note as secondary text; the model\'s shapes line not drawn', noted.ok &&
    meaningLine(nsvg, 'a plane note for the plate') && meaningLine(nsvg, 'a kind note for the plate') &&
    !nsvg.includes('a shapes line the plate ignores'), { ok: noted.ok, reason: noted.reason });
  await ev('(FX.notes = null, true)');
  const KEY = [['circle', 'a round key name'], ['square', 'a square key name'], ['ring', 'a ring key name with words enough to wrap in its column'], ['tri', 'a third key name'], ['hex', 'a hex key name']];
  await ev(`(FX.mount({ shapeKey: ${JSON.stringify(KEY)} }), true)`);
  const keyed = await run('page');
  const ksvg = keyed.svg || '';
  check('E12b', 'shapeKey: one glyph and name per pair, in place of the kind rows', keyed.ok &&
    KEY.every((k) => legendText(ksvg).includes(' ' + k[1] + ' ')) && !legendText(ksvg).includes('grass-surfaced place') &&
    (ksvg.match(/<g transform="translate\([^)]*\)"><(circle|rect|polygon) class="radial-plate-glyph"/g) || []).length === KEY.length,
    { ok: keyed.ok, reason: keyed.reason, glyphs: (ksvg.match(/<g transform="translate\([^)]*\)"><(circle|rect|polygon) class="radial-plate-glyph"/g) || []).length });
  if (keyed.png) save(keyed, 'radial-specimen-page-shapekey-light.png');
  const kinds = await ev('window.RADIAL_SPECIMEN.data.kinds.map((k) => k.label)');
  const glyphsL = (pageL.svg.match(/<g transform="translate\([^)]*\)"><(circle|rect|polygon) class="radial-plate-glyph"/g) || []).length;
  check('E12c', 'no shapeKey: one glyph and label per declared kind', kinds.every((t) => legendText(pageL.svg).includes(' ' + t + ' ')) &&
    glyphsL === kinds.length, { kinds: kinds.length, glyphs: glyphsL });

  /* --------------------------------------------- E13 the adapter is validated -- */
  const BAD = {
    filenameBase: { filenameBase: 'Bad_Name' }, emptyProfiles: { profiles: {} }, falseProfile: { profiles: { page: false } },
    unknownKey: { tint: 'x' }, profileKey: { profiles: { diagram: { size: [10, 10] } } }, size: { profiles: { page: { size: [3840] } } },
    detail: { profiles: { page: { detail: 99 } } }, nullScale: { profiles: { page: { scale: null } } }, mark: { mark: 'maybe' },
    fonts: { fonts: { sans: '', mono: 'x' } }, header: { header: { title: 3 } }, plateLines: { plateLines: 'x' },
    shapeKeyShape: { shapeKey: [['star', 'x']] }, shapeKeyName: { shapeKey: [['circle', ' ']] }, shapeKeyEmpty: { shapeKey: [] },
    tooSmall: { profiles: { page: { size: [800, 600] } } }
  };
  const bad = await ev(`(() => { const out = {}; const B = ${JSON.stringify(BAD)};
    for (const k of Object.keys(B)) { try { FX.mount(B[k]); out[k] = 'mounted'; } catch (e) { out[k] = e.name + ' ' + e.code + ' ' + (FX.host.outerHTML === FX.pristine); } }
    FX.map = null; FX.mount(); return out; })()`);
  check('E13', 'malformed export sections fail the mount (MountError HOOK_MISSING) and leave the host as it was',
    Object.values(bad).every((v) => v === 'MountError HOOK_MISSING true'), bad);

  /* -------------------------------------------- E14 the controls' slots -- */
  const c1 = await ev(`Array.from(document.querySelectorAll('.radial-export-control')).map((b) => [b.type, b.textContent, b.parentNode.getAttribute('data-radial-slot')])`);
  const c2 = await ev(`(() => { const s = document.querySelector('[data-radial-slot="export"]'); s.removeAttribute('data-radial-slot'); FX.mount();
    const r = Array.from(document.querySelectorAll('.radial-export-control')).map((b) => b.parentNode.getAttribute('data-radial-slot'));
    s.setAttribute('data-radial-slot', 'export'); return r; })()`);
  const c3 = await ev(`(async () => { const a = document.querySelector('[data-radial-slot="actions"]'), s = document.querySelector('[data-radial-slot="export"]');
    a.removeAttribute('data-radial-slot'); s.removeAttribute('data-radial-slot'); FX.mount();
    const n = document.querySelectorAll('.radial-export-control').length; let ok = false;
    try { ok = (await FX.exp.run('diagram')).ok; } catch (e) { ok = e.reason; }
    a.setAttribute('data-radial-slot', 'actions'); s.setAttribute('data-radial-slot', 'export'); FX.mount(); return { n, ok }; })()`);
  check('E14', 'controls: two buttons in the export slot, else the actions slot, else none (the API still runs)',
    JSON.stringify(c1) === JSON.stringify([['button', 'PNG page', 'export'], ['button', 'PNG diagram', 'export']]) &&
    JSON.stringify(c2) === JSON.stringify(['actions', 'actions']) && c3.n === 0 && c3.ok === true, { exportSlot: c1, actionsSlot: c2, none: c3 });

  /* ------------------------------------- E15 a real click downloads -- */
  for (const f of fs.readdirSync(DL)) fs.rmSync(path.join(DL, f));
  let dlOk = true;
  try { await p.call('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL }); } catch (e) { dlOk = String(e.message); }
  await ev('FX.events = []');
  await click(await btn('diagram'));
  let file = null;
  for (let i = 0; i < 100 && !file; i++) { await sleep(100); file = fs.readdirSync(DL).find((f) => f.endsWith('.png')) || null; }
  await sleep(300);
  const dEv = await ev('FX.events.filter((e) => e.type === "export")');
  const live2 = await ev('document.querySelector(\'[data-radial-slot="live"]\').textContent');
  const dd = file ? ihdr(fs.readFileSync(path.join(DL, file))) : null;
  check('E15', 'a click on "PNG diagram" downloads the file and announces it', dlOk === true && file === 'radial-specimen-diagram-light.png' &&
    dd && dd.png && dd.width === diagL.width && dd.height === diagL.height && dEv.length === 1 && dEv[0].ok === true && dEv[0].cause === 'reader' &&
    live2 === 'PNG export ready', { file, png: dd && `${dd.width}x${dd.height}`, event: dEv[0], live: live2, downloadBehavior: dlOk });

  /* ------------------------- E19-E21 one click-time snapshot across the font wait -- */
  /* An export started in one theme, the theme changed while its first export font is still loading
     (the font's load is held at the native FontFace.load boundary; the exporter is not touched): the
     plate must equal the plate that theme gives without a change, keep its theme and filename, and
     the page must keep the reader's new theme. The third run changes nothing: a held load alone
     changes no byte. */
  async function heldExport(from, to, profile) {
    profile = profile || 'diagram';
    const set = (t) => t === null ? "document.documentElement.removeAttribute('data-theme')" : `document.documentElement.setAttribute('data-theme', ${JSON.stringify(t)})`;
    return ev(`(async () => {
      ${set(from)};
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const stable = await FX.exp.run(${JSON.stringify(profile)});
      const orig = FontFace.prototype.load; let release, held = false, first = true;
      const gate = new Promise((r) => { release = r; });
      FontFace.prototype.load = function () { const self = this; if (!first) return orig.call(self); first = false; held = true; return gate.then(() => orig.call(self)); };
      try {
        const run = FX.exp.run(${JSON.stringify(profile)});
        for (let i = 0; i < 100 && !held; i++) await new Promise((r) => setTimeout(r, 10));
        ${to === undefined ? '' : set(to) + ';'}
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        release();
        const r = await run;
        return { held, same: r.svg === stable.svg, theme: r.theme, stableTheme: stable.theme, filename: r.filename, live: document.documentElement.getAttribute('data-theme') };
      } catch (e) { return { held, error: e.reason || String(e) }; }
      finally { FontFace.prototype.load = orig; }
    })()`);
  }
  const ld = await heldExport('light', 'dark');
  check('E19', 'light at the click, dark during the font wait: the plate is the light plate, named light; the page stays dark',
    ld.held && ld.same && ld.theme === 'light' && /-light\.png$/.test(ld.filename || '') && ld.live === 'dark', ld);
  const dl = await heldExport('dark', 'light');
  check('E20', 'dark at the click, light during the font wait: the plate is the dark plate, named dark; the page stays light',
    dl.held && dl.same && dl.theme === 'dark' && /-dark\.png$/.test(dl.filename || '') && dl.live === 'light', dl);
  const pg = await heldExport('light', 'dark', 'page');
  check('E22', 'the page plate, light at the click, dark during the font wait (its mark, legend and caption taken at the click): the light page plate, named light; the page stays dark',
    pg.held && pg.same && pg.theme === 'light' && /-light\.png$/.test(pg.filename || '') && pg.live === 'dark', pg);
  const nc = await heldExport('light', undefined);
  check('E21', 'control: a held font load with no theme change gives the same plate byte for byte',
    nc.held && nc.same && nc.theme === 'light' && nc.live === 'light', nc);
  await theme(null);

  /* ---------------------------------------------------- E16 busy, teardown -- */
  const busy = await ev(`(async () => { const a = FX.exp.run('diagram'); let second; try { await FX.exp.run('page'); second = 'ran'; } catch (e) { second = e.reason; }
    await a; return second; })()`);
  check('E16a', 'one run at a time: a second run while busy is refused', busy === 'export busy', busy);
  const midway = await ev(`(async () => { const r = FX.exp.run('page').then(() => 'finished', (e) => e.reason);
    await new Promise((res) => setTimeout(res, 5)); FX.map.destroy(); FX.map = null; const reason = await r;
    return { reason, faces: FX.faces(), body: document.body.children.length, html: FX.host.outerHTML === FX.pristine }; })()`);
  check('E16b', 'destroy during a run: the run stops, no face and no offscreen node remain, the host is as it was',
    midway.reason === 'export stopped' && JSON.stringify(midway.faces) === JSON.stringify(own.faces) && midway.body === own.body && midway.html, midway);
  await ev('(FX.mount(), true)');
  const fin = await ev(`(async () => { await FX.exp.run('page'); await FX.exp.run('diagram');
    const shadowed = Array.from(document.body.children).filter((e) => e.getAttribute('aria-hidden') === 'true' && !e.id).length;
    FX.map.destroy(); FX.map = null;
    return { html: FX.host.outerHTML === FX.pristine, faces: FX.faces(), body: document.body.children.length, shadowed,
             buttons: document.querySelectorAll('.radial-export-control').length }; })()`);
  check('E16c', 'destroy leaves the host as it was (outerHTML equal) and no faces beyond the page\'s own', fin.html &&
    JSON.stringify(fin.faces) === JSON.stringify(own.faces) && fin.body === own.body && fin.shadowed === 0 && fin.buttons === 0,
    { html: fin.html, faces: fin.faces.length, ownFaces: own.faces.length, body: fin.body, ownBody: own.body });

  /* ---------------------------------------- E23-E28 Criterion Assessment -- */
  /* The visitor-facilities composition, the specimen under Criterion Assessment: a keyed instance,
     exported with its key. The diagram plate and a page plate without its legend are refused at the
     mount; the same sections mount on the specimen, so the refusal is the keyed system's. */
  const WHYK = 'a Criterion Assessment instance';
  const refusedK = await ev(`(() => { const out = {}, B = { diagram: { profiles: { page: true, diagram: true } }, diagramOnly: { profiles: { diagram: true } },
      legendOff: { profiles: { page: { legend: false } } } };
    for (const k of Object.keys(B)) { try { FX.mount(B[k], 'facilities'); out[k] = 'mounted'; } catch (e) { out[k] = [e.name, e.code, e.message, FX.host.outerHTML === FX.pristine]; } }
    FX.map = null;
    const spec = {}; for (const k of Object.keys(B)) { try { FX.mount(B[k]); spec[k] = 'mounted'; } catch (e) { spec[k] = e.code; } }
    return { facilities: out, specimen: spec }; })()`);
  const mk = (detail) => ['MountError', 'HOOK_MISSING', 'radial mount HOOK_MISSING: ' + detail, true];
  const wantK = { diagram: mk(`export.profiles.diagram is refused: ${WHYK} exports the page plate with its key`),
                  diagramOnly: mk(`export.profiles.diagram is refused: ${WHYK} exports the page plate with its key`),
                  legendOff: mk(`export.profiles.page.legend cannot be off: ${WHYK} exports its key`) };
  check('E23', 'Criterion Assessment: the diagram plate and a page plate with its legend off fail the mount (MountError HOOK_MISSING, saying why) and leave the host as it was; on the specimen the same sections mount',
    JSON.stringify(refusedK.facilities) === JSON.stringify(wantK) && Object.values(refusedK.specimen).every((v) => v === 'mounted'), refusedK);
  /* the key is part of reading the color: without the legend module, or without the role tokens, nothing is drawn */
  const keyless = await ev(`(() => { if (FX.map) { FX.map.destroy(); FX.map = null; }
    const S = window.RADIAL_FACILITIES, a = JSON.parse(JSON.stringify(S.adapter)), out = {};
    a.export = Object.assign(FX.section(), { filenameBase: 'radial-facilities', profiles: { page: true } });
    const attempt = (modules) => { try { window.DIAGRAM_RADIAL.mount({ host: FX.host, data: S.data, adapter: a, modules }).destroy(); return 'mounted'; }
      catch (e) { return [e.name, e.code, e.message, FX.host.outerHTML === FX.pristine]; } };
    out.noLegend = attempt(['chrome', 'export']);
    const sheet = Array.from(document.styleSheets).find((s) => s.href && /criterion-assessment\\.css$/.test(s.href));
    sheet.disabled = true; out.noSheet = attempt(['legend', 'chrome', 'export']); sheet.disabled = false;
    out.restored = attempt(['legend', 'chrome', 'export']);
    return out; })()`);
  check('E24', 'Criterion Assessment: a plate without its key is impossible at the mount: no legend module (MountError KEY_REQUIRED), no Criterion Assessment stylesheet (MountError TOKENS), each before anything is drawn; with both it mounts',
    JSON.stringify(keyless.noLegend) === JSON.stringify(['MountError', 'KEY_REQUIRED', `radial mount KEY_REQUIRED: ${WHYK} is drawn keyed only: list the legend module`, true]) &&
    JSON.stringify(keyless.noSheet) === JSON.stringify(['MountError', 'TOKENS', 'radial mount TOKENS: --assessment-favorable does not resolve in the host; load colors_and_type.css and the Criterion Assessment stylesheet', true]) &&
    keyless.restored === 'mounted', keyless);
  /* the page plate only: one control, and the diagram profile is no profile */
  await ev(`(FX.mount({}, 'facilities'), true)`);
  const kc = await ev(`Array.from(document.querySelectorAll('.radial-export-control')).map((b) => [b.type, b.textContent, b.parentNode.getAttribute('data-radial-slot')])`);
  const kd = await run('diagram');
  check('E25', 'Criterion Assessment: one control, "PNG page"; run("diagram") is refused as no such profile',
    JSON.stringify(kc) === JSON.stringify([['button', 'PNG page', 'export']]) && kd.ok === false && kd.reason === 'no such profile', { controls: kc, diagram: kd });
  /* the page plate: the three words, then the system's name (a plate heading, set in capitals as every
     plate heading is) and each declaration's label then value; the base tokens and the three assessment
     tokens only; no Spectral State token and no word for unassessed */
  const SEMK = await ev('window.RADIAL_FACILITIES.data.semantic');
  const DECLK = [['criterion', 'Criterion'], ['direction', 'Direction'], ['scope', 'Scope'], ['basis', 'Basis'], ['rule', 'Rule']];
  const keyOrder = ['Favorable', 'Caution', 'Adverse', 'CRITERION ASSESSMENT', ...DECLK.flatMap(([f, l]) => [l, SEMK[f]])];
  /* the first part of keyOrder the legend column lacks, in that order, or null */
  const missingK = (s) => { const t = legendText(s); let at = 0; for (const w of keyOrder) { const i = t.indexOf(' ' + w + ' ', at); if (i < 0) return w; at = i + w.length + 1; } return null; };
  const plateTokens = (s) => ((s.match(/\.radial-export-plate\{([^}]*)\}/) || [])[1] || '').split(';').map((x) => x.split(':')[0]);
  const TOKK = ['--fg-1', '--fg-2', '--fg-3', '--bg-from', '--bg-to', '--assessment-favorable', '--assessment-caution', '--assessment-adverse'];
  const keyPlate = async (scheme) => {
    await theme(scheme);
    const r = await run('page');
    const s = r.svg || '', d = r.png ? ihdr(save(r, r.filename)) : null;
    return { ok: r.ok, reason: r.reason, filename: r.filename, theme: r.theme, png: d && `${d.width}x${d.height}`, missing: missingK(s),
             heading: /class="radial-plate-heading"[^>]*>(?:<tspan>)?CRITERION ASSESSMENT</.test(s), tokens: plateTokens(s),
             favorableToken: s.includes('--assessment-favorable:'), state: (s.match(/--state-/g) || []).length, unassessed: (s.match(/Unassessed/g) || []).length };
  };
  const kpL = await keyPlate('light'), kpD = await keyPlate('dark');
  await theme(null);
  const plateOk = (x, t) => x.ok && x.theme === t && x.filename === `radial-facilities-page-3840x2880-${t}.png` && x.png === '3840x2880' && x.missing === null && x.heading &&
    JSON.stringify(x.tokens) === JSON.stringify(TOKK) && x.favorableToken && x.state === 0 && x.unassessed === 0;
  check('E26', 'Criterion Assessment, the page plate, light: the three words, then the heading "Criterion Assessment" and each declaration\'s label and value in the legend column; the base and --assessment-* tokens only; no --state- and no "Unassessed" anywhere',
    plateOk(kpL, 'light'), kpL);
  check('E27', 'Criterion Assessment, the page plate, dark: the same key and declarations, the same tokens, no --state- and no "Unassessed"', plateOk(kpD, 'dark'), kpD);
  /* planted at the click: the legend's model without its declarations fails the page plate as key missing;
     restored, the plate is made again */
  const keyGone = await ev(`(async () => { const m = FX.map.service('legend').model, kept = m.declarations; delete m.declarations; let gone, back;
    try { await FX.exp.run('page'); gone = 'ran'; } catch (e) { gone = e.reason; } finally { m.declarations = kept; }
    try { back = (await FX.exp.run('page')).ok; } catch (e) { back = e.reason; }
    return { gone, back }; })()`);
  check('E28a', 'negative control: the legend model without its declarations at the click fails the page plate as key missing; restored, it is made',
    keyGone.gone === 'key missing' && keyGone.back === true, keyGone);
  /* E26's reading of a plate, on the specimen's light page plate (E1): no key words, no heading, Spectral State tokens */
  const ctlK = { missing: missingK(pageL.svg), heading: /class="radial-plate-heading"[^>]*>(?:<tspan>)?CRITERION ASSESSMENT</.test(pageL.svg),
                 state: (pageL.svg.match(/--state-/g) || []).length, tokens: plateTokens(pageL.svg).filter((t) => /^--state-/.test(t)).length };
  check('E28b', 'negative control: E26\'s reading fails on the specimen\'s page plate, for its reasons: no Favorable, no Criterion Assessment heading, --state- tokens',
    ctlK.missing === 'Favorable' && !ctlK.heading && ctlK.state > 0 && ctlK.tokens > 0, ctlK);

  /* ---------------------------------------- E29-E34 Evidence State -- */
  /* The step-free-access composition, the specimen under Evidence State: keyed too, and exported with its key.
     Its refusals are the keyed system's, in its own words; its plate carries the six words, the system's name,
     the claim, scope and basis and the owner note, and not yet testable keeps its contract in the plate: its
     key swatch a dashed circle with no fill, and its marks hollow and dashed. */
  const WHYE = 'an Evidence State instance';
  const refusedE = await ev(`(() => { const out = {}, B = { diagram: { profiles: { page: true, diagram: true } }, diagramOnly: { profiles: { diagram: true } },
      legendOff: { profiles: { page: { legend: false } } } };
    for (const k of Object.keys(B)) { try { FX.mount(B[k], 'access'); out[k] = 'mounted'; } catch (e) { out[k] = [e.name, e.code, e.message, FX.host.outerHTML === FX.pristine]; } }
    FX.map = null; return out; })()`);
  const wantE = { diagram: mk(`export.profiles.diagram is refused: ${WHYE} exports the page plate with its key`),
                  diagramOnly: mk(`export.profiles.diagram is refused: ${WHYE} exports the page plate with its key`),
                  legendOff: mk(`export.profiles.page.legend cannot be off: ${WHYE} exports its key`) };
  check('E29', 'Evidence State: the diagram plate and a page plate with its legend off fail the mount (MountError HOOK_MISSING, in the system\'s words) and leave the host as it was',
    JSON.stringify(refusedE) === JSON.stringify(wantE), refusedE);
  const keylessE = await ev(`(() => { if (FX.map) { FX.map.destroy(); FX.map = null; }
    const S = window.RADIAL_ACCESS, a = JSON.parse(JSON.stringify(S.adapter)), out = {};
    a.export = Object.assign(FX.section(), { filenameBase: 'radial-access', profiles: { page: true } });
    const attempt = (modules) => { try { window.DIAGRAM_RADIAL.mount({ host: FX.host, data: S.data, adapter: a, modules }).destroy(); return 'mounted'; }
      catch (e) { return [e.name, e.code, e.message, FX.host.outerHTML === FX.pristine]; } };
    out.noLegend = attempt(['chrome', 'export']);
    const sheet = Array.from(document.styleSheets).find((s) => s.href && /evidence-state\\.css$/.test(s.href));
    sheet.disabled = true; out.noSheet = attempt(['legend', 'chrome', 'export']); sheet.disabled = false;
    out.restored = attempt(['legend', 'chrome', 'export']);
    return out; })()`);
  check('E30', 'Evidence State: a plate without its key is impossible at the mount: no legend module (MountError KEY_REQUIRED), no Evidence State stylesheet (MountError TOKENS), each before anything is drawn; with both it mounts',
    JSON.stringify(keylessE.noLegend) === JSON.stringify(['MountError', 'KEY_REQUIRED', `radial mount KEY_REQUIRED: ${WHYE} is drawn keyed only: list the legend module`, true]) &&
    JSON.stringify(keylessE.noSheet) === JSON.stringify(['MountError', 'TOKENS', 'radial mount TOKENS: --evidence-supported does not resolve in the host; load colors_and_type.css and the Evidence State stylesheet', true]) &&
    keylessE.restored === 'mounted', keylessE);
  await ev(`(FX.mount({}, 'access'), true)`);
  const ec = await ev(`Array.from(document.querySelectorAll('.radial-export-control')).map((b) => [b.type, b.textContent, b.parentNode.getAttribute('data-radial-slot')])`);
  const ed = await run('diagram');
  check('E31', 'Evidence State: one control, "PNG page"; run("diagram") is refused as no such profile',
    JSON.stringify(ec) === JSON.stringify([['button', 'PNG page', 'export']]) && ed.ok === false && ed.reason === 'no such profile', { controls: ec, diagram: ed });
  /* the page plate: the six words, then the system's name and each declaration's label then value, then the owner note;
     the base tokens and the six evidence tokens only; no Spectral State token and no word for unrecorded. Not yet
     testable's key swatch is a dashed circle with no fill, and its marks keep their class and a rule with no fill and
     a dashed edge */
  const SEME = await ev('window.RADIAL_ACCESS.data.semantic');
  const EVW = ['Supported', 'Partially supported', 'Weakened', 'Contradicted', 'Unresolved', 'Not yet testable'];
  const EVR = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'];
  /* each role's meaning as evidence-state.md states it, read from the owner file, never from the resolver */
  const EVMD = fs.readFileSync(path.join(ROOT, 'evidence-state.md'), 'utf8');
  const EVM = EVR.map((r) => (new RegExp('^- \\*\\*`' + r + '`\\*\\* // (.+)$', 'm').exec(EVMD) || [])[1] || null);
  const NOTEE = 'A gray mark records no evidence. Not yet testable is drawn hollow and dashed, never filled.';
  const keyOrderE = [...EVW.flatMap((w, i) => [w, EVM[i]]), 'EVIDENCE STATE', ...[['claim', 'Claim'], ['scope', 'Scope'], ['basis', 'Basis']].flatMap(([f, l]) => [l, SEME[f]]), NOTEE];
  const missingE = (s) => { const t = legendText(s); let at = 0; for (const w of keyOrderE) { const i = t.indexOf(' ' + w + ' ', at); if (i < 0) return w; at = i + w.length + 1; } return null; };
  /* every role's row whole: its owner word, then its owner meaning exactly, then the next row's word (the system's
     heading after the last), nothing between; the first role whose row is not, or null */
  const rowsE = (s) => { const t = legendText(s); const i = EVR.findIndex((r, j) => !EVM[j] || t.indexOf(' ' + EVW[j] + ' ' + EVM[j] + ' ' + (EVW[j + 1] || 'EVIDENCE STATE') + ' ') < 0); return i < 0 ? null : EVR[i]; };
  const TOKE = ['--fg-1', '--fg-2', '--fg-3', '--bg-from', '--bg-to', ...EVR.map((r) => '--evidence-' + r)];
  /* the key's six swatches, in order, by element and style; and every rule the plate gives a hollow mark, by element,
     and a hollow ring's chip */
  const swatchesE = (s) => (s.slice(s.indexOf('radial-plate-legend'), s.indexOf('radial-plate-caption-block')).match(/<(rect|circle)\b[^>]*style="[^"]*--evidence-[^"]*"/g) || []).map((x) => [/^<(\w+)/.exec(x)[1], /style="([^"]*)"/.exec(x)[1]]);
  const plateRulesE = (s, cls) => s.slice(0, Math.max(0, s.indexOf('</style>'))).split('}').filter((x) => new RegExp(cls + '[^{]*\\{').test(x)).map((x) => { const b = x.slice(x.indexOf('{') + 1);
    return [(/(?:^|;)fill:([^;]*)/.exec(b) || [])[1], (/stroke-dasharray:([^;]*)/.exec(b) || [])[1], (/ ([a-z]+)\.radial-(?:mark|chip)\b/.exec(x) || [])[1]]; });
  const hollowRulesE = (s) => plateRulesE(s, 'radial-mark--hollow'), chipRulesE = (s) => plateRulesE(s, 'radial-chip--hollow');
  /* a dash, not a solid edge: a dasharray whose every dash and gap is longer than nothing ('2.4px, 0px' draws a solid edge) */
  const dashed = (v) => { const xs = String(v || '').split(/[\s,]+/).filter(Boolean).map((x) => /^[\d.]+(px)?$/.test(x) ? parseFloat(x) : NaN); return xs.length > 0 && xs.every((x) => x > 0); };
  const swatchDash = (st) => (/stroke-dasharray: ([^;]*)/.exec(st || '') || [])[1];
  const hollowMarksE = (s) => (s.match(/<[a-z]+ class="radial-mark radial-mark--hollow"/g) || []).length;
  /* the key's rails: each line in the legend column, its style and ends; and not yet testable's swatch, a dashed circle, by its center */
  const railsE = (s) => { const leg = s.slice(s.indexOf('radial-plate-legend'), s.indexOf('radial-plate-caption-block'));
    return (leg.match(/<line\b[^>]*>/g) || []).map((x) => [(/style="([^"]*)"/.exec(x) || [])[1], ...['x1', 'y1', 'x2', 'y2'].map((k) => +(new RegExp(' ' + k + '="([-\\d.]+)"').exec(x) || [])[1])]); };
  const nytAtE = (s) => { const c = /<circle\b[^>]*style="[^"]*--evidence-not-yet-testable[^"]*"[^>]*>/.exec(s.slice(s.indexOf('radial-plate-legend'))); return c ? [+/ cx="([-\d.]+)"/.exec(c[0])[1], +/ cy="([-\d.]+)"/.exec(c[0])[1]] : null; };
  const railOk = (x) => x.rails.length === 1 && x.rails[0][0] === 'fill: none; stroke: var(--evidence-not-yet-testable); stroke-width: 2; stroke-dasharray: 4 3' && !!x.nytAt &&
    x.rails[0][1] === x.rails[0][3] && x.rails[0][1] < x.nytAt[0] - 5 && x.rails[0][2] < x.nytAt[1] - 5 && x.rails[0][4] > x.nytAt[1] + 5;
  const readE = (r) => { const s = r.svg || ''; const d = r.png ? ihdr(save(r, r.filename)) : null;
    return { ok: r.ok, reason: r.reason, filename: r.filename, theme: r.theme, png: d && `${d.width}x${d.height}`, missing: missingE(s), rows: rowsE(s),
             heading: /class="radial-plate-heading"[^>]*>(?:<tspan>)?EVIDENCE STATE</.test(s), tokens: plateTokens(s), swatches: swatchesE(s),
             hollow: hollowMarksE(s), rules: hollowRulesE(s), chips: chipRulesE(s), state: (s.match(/--state-/g) || []).length, unrecorded: (s.match(/Unrecorded|No evidence recorded/g) || []).length,
             rails: railsE(s), nytAt: nytAtE(s) }; };
  const keyPlateE = async (scheme) => { await theme(scheme); return readE(await run('page')); };
  /* the 21 marks hollow and dashed, by every rule the plate gives them, polygon, rect and circle, and a hollow ring's chip by
     its own: no fill, and every dash and gap longer than nothing */
  const hollowOk = (x) => x.hollow === 21 && JSON.stringify(x.rules.map((r) => r[2]).sort()) === JSON.stringify(['circle', 'polygon', 'rect']) &&
    x.rules.every(([f, da]) => f === 'rgba(0, 0, 0, 0)' && dashed(da)) && x.chips.length > 0 && x.chips.every(([f, da]) => f === 'rgba(0, 0, 0, 0)' && dashed(da));
  /* which of them is not dashed: each rule's element, the chip, the key's swatch */
  const undashedE = (x) => [...x.rules.filter(([, da]) => !dashed(da)).map((r) => r[2]), ...(x.chips.some(([, da]) => !dashed(da)) ? ['chip'] : []),
    ...(x.swatches[5] && !dashed(swatchDash(x.swatches[5][1])) ? ['swatch'] : [])];
  const plateOkE = (x, t) => x.ok && x.theme === t && x.filename === `radial-access-page-3840x2880-${t}.png` && x.png === '3840x2880' && x.missing === null && x.rows === null && x.heading &&
    JSON.stringify(x.tokens) === JSON.stringify(TOKE) && x.state === 0 && x.unrecorded === 0 && x.swatches.length === 6 &&
    x.swatches.slice(0, 5).every(([el, st], i) => el === 'rect' && st === 'fill: var(--evidence-' + EVR[i] + ')') &&
    x.swatches[5][0] === 'circle' && /^fill: none; stroke: var\(--evidence-not-yet-testable\);/.test(x.swatches[5][1]) && dashed(swatchDash(x.swatches[5][1])) && hollowOk(x) && railOk(x);
  const shortE = (x) => Object.assign({}, x, { rules: x.rules.map((r) => r[2] + ' ' + r[1]), chips: x.chips.map((r) => r[1]) });
  const epL = await keyPlateE('light'), epD = await keyPlateE('dark');
  await theme(null);
  check('E32', 'Evidence State, the page plate, light: the six words, each followed by its meaning exactly as evidence-state.md gives it, then the heading "Evidence State", each declaration\'s label and value and the owner note in the legend column; the base and --evidence-* tokens only; Not yet testable\'s swatch a dashed circle with no fill, every dash and gap of it longer than nothing, and its row alone a 2px dashed lavender-gray rail at the column\'s edge, beside its swatch and words; its 21 marks hollow and dashed, the plate\'s rule for each element (polygon, rect, circle) and a ring\'s chip every dash and gap longer than nothing; no --state- and no unrecorded word anywhere',
    plateOkE(epL, 'light'), shortE(epL));
  check('E33', 'Evidence State, the page plate, dark: the same key, each word with its meaning and its rail included, declarations, note, tokens and hollow marks, no --state- and no unrecorded word', plateOkE(epD, 'dark'), shortE(epD));
  /* planted before the click: not yet testable's marks drawn with a solid edge; E32's reading of the plate then fails on
     its hollow marks alone; the plant removed, it passes again */
  const planted = async (css) => ev(`(async () => { const st = document.createElement('style');
    st.textContent = ${JSON.stringify(css)}; document.head.appendChild(st);
    let r; try { r = await FX.exp.run('page'); } catch (e) { r = { ok: false, reason: e.reason }; } finally { st.remove(); }
    return { ok: r.ok, svg: r.svg || '' }; })()`);
  const solid = await planted('.radial-node .radial-mark.radial-mark--hollow:not(.surface-fill) { stroke-dasharray: none !important; }');
  const solidRead = { ok: solid.ok, hollow: hollowMarksE(solid.svg), rules: hollowRulesE(solid.svg), chips: chipRulesE(solid.svg), missing: missingE(solid.svg) };
  check('E34a', 'negative control: not yet testable\'s marks planted with a solid edge before the click fail E32\'s reading of their plate rules, every one undashed, with the key intact',
    solidRead.ok && !hollowOk(solidRead) && solidRead.hollow === 21 && solidRead.rules.length > 0 && solidRead.rules.every(([, da]) => da === 'none') && solidRead.missing === null,
    { hollow: solidRead.hollow, rules: solidRead.rules.slice(0, 3), missing: solidRead.missing });
  /* planted before the click, the exact solid dash '2.4px, 0px' (a dash with no gap): on the polygon and rect marks, on the
     circle marks, on a ring's chip; each fails E32's reading on that element alone, the key intact */
  const zeroGap = [['E34d', 'the polygon and rect marks', ':is(polygon, rect).radial-mark.radial-mark--hollow', ['polygon', 'rect']],
                   ['E34e', 'the circle marks', 'circle.radial-mark.radial-mark--hollow', ['circle']],
                   ['E34f', 'a ring\'s chip', '.radial-chip.radial-chip--hollow', ['chip']]];
  for (const [id, what, sel, want] of zeroGap) {
    const z = await planted('.radial-node ' + sel + ' { stroke-dasharray: 2.4px 0px !important; }'), zr = readE(Object.assign({}, z, { png: null }));
    check(id, `negative control: ${what} planted with the dash '2.4px, 0px' before the click fail E32's reading, undashed on that element alone, with the key whole`,
      z.ok && !hollowOk(zr) && JSON.stringify(undashedE(zr).sort()) === JSON.stringify(want.slice().sort()) && zr.missing === null && zr.rows === null && railOk(zr),
      { undashed: undashedE(zr), rules: zr.rules.map((r) => r[2] + ' ' + r[1]), chips: zr.chips.map((r) => r[1]) });
  }
  /* a copy of the export module planted to draw the key's hollow swatch with the dash '2.4px, 0px', loaded into the page and
     mounted: E32's reading fails on the swatch alone; loaded back, the swatch is dashed again */
  const zeroSwatch = await ev(`(async () => { const src = await (await fetch('../patterns/diagram-interactive-radial/diagrams-radial-export.js')).text(),
      from = "stroke-width: 2; stroke-dasharray: 2.4 1.53' })"; if (src.split(from).length !== 2) return { anchor: false };
    const out = { anchor: true }; try { (0, eval)(src.replace(from, "stroke-width: 2; stroke-dasharray: 2.4px, 0px' })")); FX.mount({}, 'access');
      const r = await FX.exp.run('page'); out.svg = r.svg; } finally { (0, eval)(src); FX.mount({}, 'access'); }
    out.back = (await FX.exp.run('page')).svg; return out; })()`);
  const zsr = zeroSwatch.anchor ? readE({ svg: zeroSwatch.svg, ok: true }) : null, zsb = zeroSwatch.anchor ? readE({ svg: zeroSwatch.back, ok: true }) : null;
  check('E34g', 'negative control: the export module planted to draw the key\'s hollow swatch with the dash \'2.4px, 0px\' fails E32\'s reading on the swatch alone, the marks dashed and the key\'s words whole; loaded back, the swatch is dashed again',
    !!zsr && JSON.stringify(undashedE(zsr)) === '["swatch"]' && zsr.missing === null && zsr.rows === null && hollowOk(zsr) && undashedE(zsb).length === 0,
    zeroSwatch.anchor ? { planted: zsr.swatches[5], undashed: undashedE(zsr), back: zsb.swatches[5] } : 'the fault could not be planted: the module text changed');
  /* at the click, one role's meaning dropped from the legend model, then replaced with a paraphrase: E32's reading of each
     plate fails on that row; restored, the plate carries every meaning again */
  const meant = await ev(`(async () => { const m = FX.map.service('legend').model, s = m.states[2], kept = s.meaning, out = {};
    try { s.meaning = null; out.dropped = (await FX.exp.run('page')).svg; s.meaning = 'material adverse evidence weakens the claim.'; out.replaced = (await FX.exp.run('page')).svg; }
    finally { s.meaning = kept; }
    out.back = (await FX.exp.run('page')).svg; out.role = s.role; return out; })()`);
  const md = readE({ svg: meant.dropped, ok: true }), mr = readE({ svg: meant.replaced, ok: true }), mb = readE({ svg: meant.back, ok: true });
  check('E34h', 'negative control: at the click, Weakened\'s meaning dropped from the legend model fails E32\'s reading on that row, its meaning missing; replaced with a paraphrase, it fails on that row again; restored, every row is whole',
    meant.role === 'weakened' && md.rows === 'weakened' && md.missing === EVM[2] && mr.rows === 'weakened' && mr.missing === EVM[2] && mb.rows === null && mb.missing === null,
    { role: meant.role, dropped: [md.rows, md.missing], replaced: [mr.rows, mr.missing], back: [mb.rows, mb.missing] });
  /* E32's reading of a plate, on the specimen's light page plate (E1): no key words, no heading, Spectral State tokens, no hollow mark */
  const ctlE = readE(Object.assign({}, pageL, { png: null }));
  check('E34b', 'negative control: E32\'s reading fails on the specimen\'s page plate, for its reasons: no Supported, no Evidence State heading, --state- tokens, no hollow mark',
    ctlE.missing === 'Supported' && !ctlE.heading && ctlE.state > 0 && ctlE.hollow === 0 && ctlE.swatches.length === 0, { missing: ctlE.missing, heading: ctlE.heading, state: ctlE.state, hollow: ctlE.hollow });
  /* a copy of the export module planted without the hollow row's rail, loaded into the page and mounted: E32's reading of its plate fails
     on the rail alone, the key's words, swatches and hollow marks intact; the original module loaded back, the plate carries it again */
  const unrailed = await ev(`(async () => { const src = await (await fetch('../patterns/diagram-interactive-radial/diagrams-radial-export.js')).text(),
      from = "              if (tr === 'hollow') gG.appendChild(el('line', {"; if (src.split(from).length !== 2) return { anchor: false };
    const out = { anchor: true }; try { (0, eval)(src.replace(from, "              if (false) gG.appendChild(el('line', {")); FX.mount({}, 'access');
      const r = await FX.exp.run('page'); out.svg = r.svg; } finally { (0, eval)(src); FX.mount({}, 'access'); }
    const back = await FX.exp.run('page'); out.back = back.svg; return out; })()`);
  const unrailedRead = unrailed.anchor ? { rails: railsE(unrailed.svg), nytAt: nytAtE(unrailed.svg), missing: missingE(unrailed.svg), hollow: hollowMarksE(unrailed.svg), swatches: swatchesE(unrailed.svg).length } : null;
  const backRead = unrailed.anchor ? { rails: railsE(unrailed.back), nytAt: nytAtE(unrailed.back) } : null;
  check('E34c', 'negative control: the export module planted without the hollow row\'s rail fails E32\'s reading of its plate on the rail alone, the key\'s words, six swatches and 21 hollow marks intact; loaded back, the plate carries the rail again',
    !!unrailedRead && !railOk(unrailedRead) && unrailedRead.rails.length === 0 && unrailedRead.missing === null && unrailedRead.hollow === 21 && unrailedRead.swatches === 6 && railOk(backRead),
    unrailed.anchor ? { unrailed: unrailedRead, back: backRead } : 'the fault could not be planted: the module text changed');

  /* ---------------------------------------- E35-E37 Review State -- */
  /* The works-plan composition, the specimen under Review State: a decision mark is shown only with its whole record, which the
     inspector shows, so no image of the map is exported. The mount refuses the export module, whatever its profiles, before anything
     is drawn (RECORD_WHOLE), and refuses an instance that lists no inspector; without the export the same instance mounts and offers no
     control. The refusal is layered: the export module refuses itself where the engine's refusal is planted out, and only with both
     planted out is a plate drawn, which E35's reading then fails. */
  const WHYR = 'radial mount RECORD_WHOLE: a Review State instance exports no image: a decision mark without its object, actor and scope would show a decision that is not a whole record; leave the export module unlisted';
  const NOINSP = 'radial mount RECORD_WHOLE: a Review State instance shows each decision whole in its inspector: list the inspector module';
  /* each attempt mounts the works-plan composition with a temporary inspector slot and a minimal inspector section, and reports
     whether it was refused, in which words, with the host as it was, and, where it mounted, whether an export ran */
  const ATTEMPTS = `(async () => { if (FX.map) { FX.map.destroy(); FX.map = null; }
    const S = window.RADIAL_REVIEW, R = window.DIAGRAM_RADIAL, canvas = FX.host.querySelector('[data-radial-slot="canvas"]');
    const slot = document.createElement('div'); slot.className = 'radial-inspector radial-glass'; slot.setAttribute('data-radial-slot', 'inspector');
    canvas.appendChild(slot); const pristine = FX.host.outerHTML, out = {};
    const attempt = async (modules, profiles) => { const a = JSON.parse(JSON.stringify(S.adapter));
      a.inspector = { header: (t) => ({ title: t.node.label }), sections: () => [{ type: 'state' }] };
      if (profiles) a.export = Object.assign(FX.section(), { filenameBase: 'radial-review', profiles });
      let m; try { m = R.mount({ host: FX.host, data: S.data, adapter: a, modules }); }
      catch (e) { return [e.name, e.code, e.message, FX.host.outerHTML === pristine]; }
      const ex = m.service('export'), controls = FX.host.querySelectorAll('.radial-export-control').length; let plate = null;
      if (ex) { try { const r = await ex.run('page'); plate = { ok: r.ok, width: r.width, legend: /REVIEW STATE/.test(r.svg), record: /review-record|data-record-field/.test(r.svg) }; } catch (e) { plate = { ok: false, reason: e.reason }; } }
      m.destroy(); return ['mounted', controls, plate]; };
    out.page = await attempt(['legend', 'chrome', 'inspector', 'export'], { page: true });
    out.diagram = await attempt(['legend', 'chrome', 'inspector', 'export'], { diagram: true });
    out.both = await attempt(['legend', 'chrome', 'inspector', 'export'], { page: true, diagram: true });
    out.noInspector = await attempt(['legend', 'chrome', 'export'], { page: true });
    out.without = await attempt(['legend', 'chrome', 'inspector'], null);
    slot.remove(); out.restored = FX.host.outerHTML === FX.pristine; return out; })()`;
  const refusedR = await ev(ATTEMPTS);
  const isRefused = (x, words) => JSON.stringify(x) === JSON.stringify(['MountError', 'RECORD_WHOLE', words, true]);
  const readR = (o) => ['page', 'diagram', 'both'].every((k) => isRefused(o[k], WHYR)) && isRefused(o.noInspector, NOINSP);
  check('E35', 'Review State: the export module listed, with a page profile, a diagram profile or both, fails the mount (MountError RECORD_WHOLE: no image of a decision mark without its record) before anything is drawn, the host as it was; an instance listing no inspector fails RECORD_WHOLE too',
    readR(refusedR), refusedR);
  check('E36', 'Review State: without the export module the same instance mounts, with no export control and no export service; the host is restored after the attempts',
    JSON.stringify(refusedR.without) === JSON.stringify(['mounted', 0, null]) && refusedR.restored, { without: refusedR.without, restored: refusedR.restored });
  /* the layered refusal: a copy of the engine without its refusal of the export loaded into the page, then a copy of the export module
     without its own; the originals are loaded back afterwards */
  const layered = await ev(`(async () => { const base = '../patterns/diagram-interactive-radial/', out = {};
    const src = async (f) => (await fetch(base + f)).text();
    const load = (text) => (0, eval)(text);
    const engine = await src('diagrams-radial-engine.js'), exporter = await src('diagrams-radial-export.js');
    const e1 = "      if (listed.indexOf('export') >= 0) throw MountError('RECORD_WHOLE',", x1 = '    if (model.system.record) throw RecordError(';
    out.anchors = [engine.split(e1).length, exporter.split(x1).length];
    if (out.anchors[0] !== 2 || out.anchors[1] !== 2) return out;
    try {
      load(engine.replace(e1, "      if (false) throw MountError('RECORD_WHOLE',"));
      out.engineOnly = await ${ATTEMPTS};
      load(exporter.replace(x1, '    if (false) throw RecordError('));
      out.both = await ${ATTEMPTS};
    } finally { load(engine); load(exporter); }
    return out; })()`);
  const one = layered.engineOnly, two = layered.both;
  check('E37a', 'the refusal is layered: with the engine\'s refusal of the export planted out, the export module refuses itself, in the same words, and E35\'s reading holds',
    JSON.stringify(layered.anchors) === '[2,2]' && !!one && ['page', 'diagram', 'both'].every((k) => isRefused(one[k], WHYR)) && readR(one), { anchors: layered.anchors, one });
  check('E37b', 'negative control: with both refusals planted out the export mounts, its control is drawn and a page plate of the decision marks is produced, with no record in it, and E35\'s reading fails',
    !!two && !readR(two) && two.page[0] === 'mounted' && two.page[1] === 1 && !!two.page[2] && two.page[2].ok === true && two.page[2].width === 3840 && two.page[2].record === false, { page: two && two.page, diagram: two && two.diagram });
  const backR = await ev(ATTEMPTS);
  check('E37c', 'the original modules loaded back: E35\'s reading holds again', readR(backR), backR);
  await ev('(FX.mount(), true)');

  check('E17', 'no page error or console error during the run', p.errors.length === 0, p.errors.slice(0, 5));

  /* the page reaches the export through the instance's service('export'), which ends with the instance */
  const svc = await ev(`(async () => { FX.mount(); if (typeof FX.map.service !== 'function') return null;
    const s = FX.map.service('export'), r = s && (await s.run('diagram')); FX.map.destroy(); const after = FX.map.service('export'); FX.map = null; FX.mount();
    return { offered: !!s, ok: !!(r && r.ok), afterDestroy: after }; })()`);
  check('E18', 'the instance offers the export service; it runs, and it is gone after destroy',
    svc !== null && svc.offered && svc.ok && svc.afterDestroy === null, svc);
} catch (e) {
  check('X', 'harness', false, String(e && e.stack || e));
} finally {
  if (p) await p.close();
  srv.close();
  await stop(b);
}
const failed = results.filter((r) => !r.ok);
if (KEEP) fs.writeFileSync(path.join(OUT, 'test-results.json'), JSON.stringify(results, null, 1));
else fs.rmSync(OUT, { recursive: true, force: true });
console.log(`\nRESULT ${failed.length ? 'FAIL' : 'ALL PASS'} · ${results.length - failed.length} passed · ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
