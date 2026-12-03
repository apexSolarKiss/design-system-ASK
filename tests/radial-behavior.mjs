#!/usr/bin/env node
/* radial-behavior.mjs — the browser behavior harness of the interactive radial pattern.

     node tests/radial-behavior.mjs           run every group; exit 1 on any failure
     node tests/radial-behavior.mjs --json    the same, with the measurements as JSON at the end

   It serves this repository read-only on 127.0.0.1, opens tests/radial-fixture.html in headless
   Chrome (no npm dependency; Node 22+, Chrome found at $CHROME or the default locations), and
   drives the owner files with real input wherever a check says so: mouse, wheel, touch and keys
   arrive through the Chrome DevTools Protocol as trusted events. Two per-shape sweeps run in the
   page instead, because they visit every mark: the click sweep calls the click's own resolution
   function, tap(), at each mark's center (a sample of real clicks per shape must agree with it),
   and the keyboard sweep dispatches key events on the stage (K1-K9 use real keys). Owner files
   and the specimen generator only: no consumer code and no stub.

   GROUPS
     M  the minimum composition (no optional module) renders, fits and reports; the engine reports
        its version
     R  the relation layer's first state: drawn-always relations on, drawn-on-selection relations
        off, never-drawn relations absent, in the minimum and the legend compositions: on a fresh
        mount and a remount, with URL arrival claimed and no link, on a resolved and an unresolved
        deep link, and after a selection clears; and, with motion not reduced, in the first frame
     G  the base hierarchy's geometry, computed in the browser, matches the stored reference
        within the tolerance tests/radial-geometry.mjs states
     L  every identifier renamed (object-property names, then delimiter-bearing strings) leaves the
        engine's labels and its Fit's population (short-canvas rule included) unchanged. The renaming
        puts object-property names on shown callouts; the delimiter case is proved where it can bite,
        by the Node suite's I2, I4 and X6
     S  every hierarchy shape mounts and draws every visible node
     P  pointer: click selects; a click on empty canvas clears; hover previews; a pan never selects;
        the wheel zooms about the pointer and a horizontal scroll does not
     O  overlapping marks: a click where marks overlap offers them all in a chooser, operable by
        pointer and by keyboard, closed by a pan or a zoom; every visible mark resolves from a
        click at its own center, and sampled real clicks agree; a resize that closes the chooser
        while it holds focus hands focus to the figure, so the next Escape reaches it, while focus a
        reader moved elsewhere stays, Escape keeps its own path and destroy moves no focus; a press
        on a chooser button keeps focus where it is, so a real click and a real tap choose an item's
        mark, and a tap on "zoom in here" zooms, where a pressed button takes no focus, as in WebKit,
        which the harness emulates; Tab from the last button closes the chooser; a list longer than
        its box scrolls by touch
     T  touch: a tap selects; a one-finger drag pans without selecting; a pinch zooms about its centroid
     F  Fit: an explicit Fit restores the fitted view and reports it; the zoom floor; a resize refits
     K  keyboard: Tab reaches the figure; the arrows walk the hierarchy and reach every visible node;
        Enter selects and, on a selected container, frames it; Escape peels one layer
     I  two instances on one page share nothing; a second URL-arrival owner is refused; the event
        bus takes any type string
     D  destroy leaves the host as it was and silences every listener; a remount reproduces the view
     E  error paths: each named failure renders nothing and leaves the host untouched
     A  deep-link arrival: an encoded identifier selects; an unknown one is ignored and reported
     V  a second label target leaves the reader's labels and state untouched
     C  the responsive chrome (the third host, and once each shell): one window narrowed step by
        step from 1600 to 390 CSS px and widened again, with no chrome box meeting another or leaving
        the canvas, wide while the panels fit and compact once they do not; a fresh compact load
        equals a resize arrival; a wide but short canvas is compact; a reader's open panel is kept and
        re-bounded, set aside when its room is too small and restored when it returns, and forgotten
        after a reader action; Escape and explicit Fit close it; a reader's own view and selection
        survive the arrangement changing; focus moves only when its target disappears; an extreme size
        offers no panel; a phone turned keeps its panel; both themes; destroy and remount; chrome
        configuration errors; and the classes an internal challenge found, each checked: a Fit
        straddling a tier settles with no flip or refit loop, a selection never changes the
        arrangement, Escape forgets a set-aside panel, a short wide canvas keeps no unreadable
        legend strip, focus never passes through another control, and refits carry their cause; and
        a keyed system's legend, on the facilities shell: offered, opened by a real press and readable
        row by row at the compact sizes, kept open over the inspector's pill where that leaves the
        panels less than 72px, reopened with that room on the measure that restores it after a
        set-aside, and withdrawn with every trigger below 72px of canvas; its mount refused where
        the legend slot or a wrapper of it is closed to every reader, and open where a disclosure
        folds it; and Evidence State's keyed legend, on the step-free-access shell, swept the same
        way, its six word rows with their meanings and its three declarations each readable, and its
        mount refused in its own words where a wrapper hides the slot; and Review State's keyed
        legend, on the works-plan shell, swept the same way, its five word rows and its subject each
        readable, kept open over the pill a decided selection opens, and its mount refused in its own
        words where a wrapper hides the slot, or where the shell lists the export module; and the
        inspector's evidence section the owner's: with the adapter's state section stripped, a
        not-yet-testable leaf on the step-free-access shell still shows its word, meaning, claim, scope
        and basis and its dashed rail, while under Criterion Assessment and Spectral State the owner
        draws none, as before; and a mouse drag across the drawing, on the synthetic and the
        RM-EXP-016 nesting shells, pans it and selects none of its names, while the caption's prose
        still selects
     X  controls: the isolation, teardown, reach, relation, chrome-collision, press-focus,
        keyed-legend, restored-legend, open-key, owned-evidence-section and drawing-selection checks
        each fail for their intended reason

   MEASUREMENTS (reported, not judged): per shape at 1280x800, the Fit, the names it defers, the
   pairs of marks whose shapes overlap, how the click resolution resolves at each mark's center,
   the mark centers that page chrome covers, and the keyboard reach. Accepting the input limits says nothing about legibility; these numbers are
   the evidence of what the overview actually shows. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JSON_OUT = process.argv.includes('--json');
if (process.argv.slice(2).some((a) => a !== '--json')) { console.error('usage: radial-behavior.mjs [--json]'); process.exit(2); }

/* ----------------------------------------------------------- browser -- */
function chromePath() {
  const c = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find((p) => fs.existsSync(p));
  if (!c) { console.error('Chrome not found; set $CHROME'); process.exit(2); }
  return c;
}
async function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'radial-behavior-'));
  const child = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise((r) => child.once('exit', r));
  for (let i = 0; i < 150; i++) {
    try {
      const port = Number(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]);
      if (port && (await fetch(`http://127.0.0.1:${port}/json/version`)).ok) return { child, profile, exited, port };
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Chrome did not start');
}
async function stop(b) {
  try { b.child.kill(); } catch { /* gone */ }
  await Promise.race([b.exited, new Promise((r) => setTimeout(r, 5000))]);
  for (let i = 0; i < 5; i++) { try { fs.rmSync(b.profile, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
}
/* a read-only static server over this repository, loopback only */
function serve() {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
                  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = path.join(ROOT, rel);
    if (req.method !== 'GET' || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, base: `http://127.0.0.1:${srv.address().port}` })));
}
const KEYS = { Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ' ': 32 };
async function open(b, url, { width = 1280, height = 800, touch = false, scheme = 'light', motion = 'reduce', ready = true } = {}) {
  const tgt = await (await fetch(`http://127.0.0.1:${b.port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(tgt.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map(), errors = []; let loaded; const onLoad = new Promise((r) => { loaded = r; });
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text));
  });
  const call = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await call('Page.enable'); await call('Runtime.enable');
  const size = async (w, h) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: touch });
  await size(width, height);
  if (touch) await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: motion }] });
  await call('Emulation.setFocusEmulationEnabled', { enabled: true });
  await call('Page.navigate', { url });
  await Promise.race([onLoad, new Promise((r) => setTimeout(r, 15000))]);
  const ev = async (expression) => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  for (let i = 0; ready && i < 100 && !(await ev('document.documentElement.dataset.ready === "1"')); i++) await new Promise((r) => setTimeout(r, 50));
  await ev('document.fonts ? document.fonts.ready : null');
  const frames = () => ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  const mouse = (type, x, y, extra = {}) => call('Input.dispatchMouseEvent', Object.assign({ type, x, y, button: 'none' }, extra));
  const P = {
    ev, frames, errors, size, call,
    async move(x, y) { await mouse('mouseMoved', x, y); await frames(); },
    async click(x, y) {
      await mouse('mouseMoved', x, y);
      await mouse('mousePressed', x, y, { button: 'left', buttons: 1, clickCount: 1 });
      await mouse('mouseReleased', x, y, { button: 'left', buttons: 0, clickCount: 1 });
      await frames();
    },
    async drag(x0, y0, x1, y1, steps = 8) {
      await mouse('mouseMoved', x0, y0);
      await mouse('mousePressed', x0, y0, { button: 'left', buttons: 1, clickCount: 1 });
      for (let i = 1; i <= steps; i++) await mouse('mouseMoved', x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, { button: 'left', buttons: 1 });
      await mouse('mouseReleased', x1, y1, { button: 'left', buttons: 0, clickCount: 1 });
      await frames();
    },
    async wheel(x, y, dx, dy) { await mouse('mouseWheel', x, y, { deltaX: dx, deltaY: dy }); await frames(); },
    async touch(type, pts) { await call('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) }); },
    async tap(x, y) { await P.touch('touchStart', [{ x, y }]); await P.touch('touchEnd', []); await new Promise((r) => setTimeout(r, 60)); await frames(); },
    async swipe(x0, y0, x1, y1, steps = 8) {
      await P.touch('touchStart', [{ x: x0, y: y0 }]);
      for (let i = 1; i <= steps; i++) await P.touch('touchMove', [{ x: x0 + (x1 - x0) * i / steps, y: y0 + (y1 - y0) * i / steps }]);
      await P.touch('touchEnd', []); await new Promise((r) => setTimeout(r, 60)); await frames();
    },
    async pinch(cx, cy, d0, d1, steps = 8) {
      const pts = (d) => [{ x: cx - d / 2, y: cy }, { x: cx + d / 2, y: cy }];
      await P.touch('touchStart', pts(d0));
      for (let i = 1; i <= steps; i++) await P.touch('touchMove', pts(d0 + (d1 - d0) * i / steps));
      await P.touch('touchEnd', []); await new Promise((r) => setTimeout(r, 60)); await frames();
    },
    async key(k) {
      const code = KEYS[k];
      const base = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
      if (k === 'Enter' || k === ' ') await call('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', text: k === 'Enter' ? '\r' : ' ' }, base));
      else await call('Input.dispatchKeyEvent', Object.assign({ type: 'rawKeyDown' }, base));
      await call('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, base));
      await frames();
    },
    /* event listeners on an object, counted by the browser itself */
    async listeners(expression) {
      const r = await call('Runtime.evaluate', { expression });
      const l = await call('DOMDebugger.getEventListeners', { objectId: r.result.objectId, depth: 0 });
      return l.listeners.length;
    },
    async close() { try { ws.close(); } catch { /* closed */ } await fetch(`http://127.0.0.1:${b.port}/json/close/${tgt.id}`).catch(() => {}); }
  };
  return P;
}

/* ------------------------------------------------------------ checks -- */
let failed = 0, passed = 0;
const measures = {};
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
  if (ok) passed++; else failed++;
};
const J = (x) => JSON.stringify(x);
const near = (a, b, eps = 0.5) => Math.abs(a - b) <= eps;
/* a shell's own composition mounted again, its adapter's inspector sections stripped of any state section; then a leaf of
   each named role selected, and what the inspector shows for it: the element first after the title, the state sections and
   rows, the word, the meaning, the declarations, the dot and the section's left rail, the none line. `dropped` counts the
   state sections the published adapter offered and the strip removed */
const STATE_OMITTED = (global, roles) => `(async () => {
  const S = window.${global}, N = window.RADIAL_NEUTRAL, a = N.adapterFor(S.data, S.adapter), own = a.inspector.sections, host = document.querySelector('[data-radial]');
  let dropped = 0;
  a.inspector.sections = (t, ctx) => { const all = own(t, ctx), kept = all.filter((s) => !(s && s.type === 'state')); dropped += all.length - kept.length; return kept; };
  if (window.RADIAL_MAP) RADIAL_MAP.destroy();
  window.RADIAL_MAP = DIAGRAM_RADIAL.mount({ host, data: S.data, adapter: a, modules: N.modules });
  const M = window.RADIAL_MAP, wait = () => new Promise((r) => setTimeout(r, 150)), out = { roles: {} };
  const rgb = (v) => { const s = document.createElement('span'); document.body.appendChild(s); s.style.color = v; const c = getComputedStyle(s).color; s.remove(); return c; };
  await wait();
  for (const role of ${J(roles)}) {
    const leaf = M.layout.nodes.find((n) => n.kind === 'leaf' && n.state === role);
    if (!leaf) { out.roles[role] = null; continue; }
    M.select(leaf.id); await wait();
    const slot = host.querySelector('[data-radial-slot="inspector"]'), title = slot.querySelector('.radial-insp-title'), next = title && title.nextElementSibling;
    const sec = slot.querySelector('.radial-insp-state-sec'), cs = sec && getComputedStyle(sec), dot = slot.querySelector('.radial-insp-dot'), none = slot.querySelector('.radial-insp-state--none');
    out.roles[role] = { first: next ? next.className : null, sections: slot.querySelectorAll('.radial-insp-state-sec').length, rows: slot.querySelectorAll('.radial-insp-state').length,
      name: (slot.querySelector('.radial-insp-state-name') || {}).textContent || null,
      mean: (slot.querySelector('.radial-insp-state:not(.radial-insp-state--none) .radial-insp-state-mean') || {}).textContent || null,
      decl: [].map.call(slot.querySelectorAll('.radial-insp-decl'), (x) => [x.querySelector('.radial-insp-lbl').textContent, x.querySelector('.radial-insp-val').textContent]),
      dot: dot ? dot.className : null, rail: cs ? [cs.borderLeftWidth, cs.borderLeftStyle, cs.borderLeftColor] : null, none: none ? none.textContent : null };
  }
  M.select(null); await wait();
  out.dropped = dropped; out.lav = rgb('var(--evidence-not-yet-testable)');
  out.semantic = S.data.semantic ? [S.data.semantic.claim, S.data.semantic.scope, S.data.semantic.basis] : null;
  return out; })()`;
/* the owner's meaning of each Evidence State role, read from evidence-state.md, The six roles */
const EV_MEANING = (role) => { const x = new RegExp('^- \\*\\*`' + role + '`\\*\\* // (.+)$', 'm').exec(fs.readFileSync(path.join(ROOT, 'evidence-state.md'), 'utf8')); return x ? x[1] : null; };
/* C44's reading: the not-yet-testable leaf's section first after the title, the only one, with the owner word and meaning, the
   claim, scope and basis, each labeled, the hollow dot and the 2px dashed lavender-gray rail; a supported leaf's the same with no
   rail; an unrecorded leaf's "No evidence recorded" first after the title; the strip having removed the adapter's own */
const evStateOwned = (r) => {
  const n = r.roles['not-yet-testable'], s = r.roles.supported, u = r.roles.unrecorded, want = r.semantic && [['Claim', r.semantic[0]], ['Scope', r.semantic[1]], ['Basis', r.semantic[2]]];
  return r.dropped > 0 && !!n && !!s && !!u && !!want &&
    n.first === 'radial-insp-state-sec radial-insp-state-sec--hollow' && n.sections === 1 && n.name === 'Not yet testable' && n.mean === EV_MEANING('not-yet-testable') &&
    J(n.decl) === J(want) && /\bradial-sw--hollow\b/.test(n.dot || '') && J(n.rail) === J(['2px', 'dashed', r.lav]) &&
    s.first === 'radial-insp-state-sec' && s.sections === 1 && s.name === 'Supported' && s.mean === EV_MEANING('supported') && J(s.decl) === J(want) && !!s.rail && s.rail[1] === 'none' &&
    u.first === 'radial-insp-state radial-insp-state--none' && u.none === 'No evidence recorded' && u.sections === 0 && u.decl.length === 0;
};
/* the relation layer's state with nothing selected */
const relationsAtRest = (r) => r.always.n > 0 && r.always.on === r.always.n && r.always.visible === r.always.n &&
  r.selection.on === 0 && r.selection.visible === 0 && r.never === 0;

/* in-page helpers, installed on each page after load */
const HELPERS = `
window.H = {
  /* events an instance emits, recorded per host */
  record(h) { const log = []; ['select', 'preview', 'focus', 'fit', 'arrival', 'destroy'].forEach((t) => FX.inst[h].on(t, (e) => log.push({ type: t, id: e.id, cause: e.cause, via: e.via }))); return (FX.log = FX.log || {})[h] = log; },
  /* the visible marks of an instance, with their centers in page coordinates */
  marks(h) { const inst = FX.inst[h]; const out = []; FX.host(h).querySelectorAll('.radial-node').forEach((g) => { const id = g.getAttribute('data-radial-id'); if (inst.model.hidden.has(id)) return; out.push(id); }); return out; },
  /* a point inside two overlapping marks, if any: the midpoint of the closest overlapping pair */
  overlapPoint(h) {
    const inst = FX.inst[h], L = inst.layout.nodes.filter((n) => !inst.model.hidden.has(n.id));
    let best = null;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 0 && d < Math.min(a.r, b.r) * 0.9 && (!best || d < best.d)) best = { a: a.id, b: b.id, d, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
    if (!best) return null;
    const v = inst.view(), r = FX.stageRect(h);
    return Object.assign(best, { px: r.x + best.x * v.k + v.x, py: r.y + best.y * v.k + v.y });
  },
  /* how a click at each visible mark's own center resolves, through the same function the click uses */
  centerTaps(h, tol) {
    const inst = FX.inst[h], out = { self: 0, chooser: 0, missed: [], chooserMax: 0, total: 0 };
    inst.layout.nodes.forEach((n) => {
      if (inst.model.hidden.has(n.id)) return;
      out.total++;
      const p = inst.project(n.id), t = inst.tap(p.x, p.y, tol);
      if (t.action === 'select' && t.id === n.id) out.self++;
      else if (t.action === 'choose' && t.shown.indexOf(n.id) >= 0) { out.chooser++; out.chooserMax = Math.max(out.chooserMax, t.shown.length); }
      else out.missed.push(n.id);
    });
    return out;
  },
  /* pairs of visible marks whose drawn extents overlap (world space, so at every zoom) */
  overlappingPairs(h) {
    const inst = FX.inst[h], L = inst.layout.nodes.filter((n) => !inst.model.hidden.has(n.id));
    const ext = (n) => n.kind === 'leaf' ? n.r * 1.35 : n.kind === 'container' && n.depth === 1 ? n.r : n.r;
    let pairs = 0, cont = 0;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < ext(a) + ext(b)) { pairs++; if (a.kind !== 'leaf' && b.kind !== 'leaf') cont++; }
    }
    return { pairs, containerPairs: cont };
  },
  /* walk the whole hierarchy with the documented keys, dispatched on the stage, and return what was reached */
  walk(h) {
    const inst = FX.inst[h], st = FX.host(h).querySelector('[data-radial-slot="stage"]');
    const key = (k) => st.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    const focus = () => inst.state().selection.focus;
    const seen = new Set(), add = (x) => { if (x) seen.add(x); };
    inst.focus(inst.model.root.id); add(focus());
    (function visit() {
      const here = focus();
      key('ArrowDown');
      if (focus() === here) return;                          /* a leaf, or an empty container */
      const first = focus();
      do { add(focus()); visit(); key('ArrowRight'); } while (focus() !== first);
      key('ArrowUp');
    })();
    return { reached: seen.size, visible: inst.layout.nodes.filter((n) => !inst.model.hidden.has(n.id)).length };
  },
  snapshot(h) { return FX.host(h).outerHTML; },
  /* the relation layer as drawn: per plane policy, how many paths, how many on, how many visible */
  relations(h) {
    const host = FX.host(h), all = (cls) => [...host.querySelectorAll('.radial-edge--' + cls)];
    const st = (els) => ({ n: els.length, on: els.filter((e) => e.classList.contains('is-on')).length,
                           visible: els.filter((e) => +getComputedStyle(e).opacity > 0.3).length });
    return { always: st(all('always')), selection: st(all('selection')), never: all('never').length,
             undrawn: FX.inst[h].report().undrawnRelations };
  },
  /* the relations incident to a node, by plane policy */
  incident(h, id) {
    const inst = FX.inst[h], out = { always: 0, selection: 0 };
    inst.model.relations.forEach((e) => { if (e.from === id || e.to === id) { const d = inst.model.planes.get(e.plane).drawn; if (out[d] !== undefined) out[d]++; } });
    return out;
  },
  code(f) { try { f(); return 'accepted'; } catch (e) { return e.code || e.message; } }
};`;

/* WebKit gives a pressed button no focus: a mousedown that nothing prevents moves focus off the
   focused element, to the body. WK(false) reproduces that in Chrome. On window, bubbling, it acts
   at the end of the dispatch, after the chooser's own handler, and only where nothing prevented
   the press. WK(true) acts in the capture phase, before the chooser can keep focus: the control.
   It counts the presses on a chooser's buttons that reached it, so a check can tell an emulation
   that saw the item's press from one the press never reached, and the blurs it made, and notes at
   mouseup where focus is. */
const WK = (capture) => `(() => { const w = window.WK = { items: 0, blurs: 0, up: null, capture: ${capture} };
  w.down = (e) => { const b = e.target.closest && e.target.closest('button');
    if (b && b.closest('.radial-chooser')) w.items++;
    if (!w.capture && e.defaultPrevented) return;
    const a = document.activeElement;
    if (b && a && a !== document.body) { w.blurs++; a.blur(); } };
  w.mup = () => { const a = document.activeElement; w.up = a && a.closest && a.closest('.radial-chooser') ? 'chooser' : a === document.body ? 'body' : 'other'; };
  window.addEventListener('mousedown', w.down, w.capture); window.addEventListener('mouseup', w.mup, true); return true; })()`;
const WK_OFF = `(() => { const w = window.WK; window.removeEventListener('mousedown', w.down, w.capture);
  window.removeEventListener('mouseup', w.mup, true); return { items: w.items, blurs: w.blurs, up: w.up }; })()`;
/* the open chooser on host A: each item's center, and the mark it names, read from the item's own
   label and its parent's label (null unless exactly one visible mark matches both) */
const chooserAt = (p) => p.ev(`(() => { const i = FX.inst.A, c = FX.host('A').querySelector('.radial-chooser');
  const named = (b) => { const lbl = b.querySelector('.radial-chooser-lbl').textContent, sub = b.querySelector('.radial-chooser-sub');
    const m = i.layout.nodes.filter((n) => !i.model.hidden.has(n.id) && n.label === lbl &&
      ((i.layout.nodes.find((x) => x.id === n.parent) || {}).label || null) === (sub ? sub.textContent : null));
    return m.length === 1 ? m[0].id : null; };
  const all = c ? [...c.querySelectorAll('.radial-chooser-item')] : [];
  const items = all.map((b) => { const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, id: named(b) }; });
  return { open: !!c, items, shown: items.map((x) => x.id), named: items.every((x) => !!x.id), focused: !!c && c.contains(document.activeElement) }; })()`);
/* host A after a choice: its selection, whether a chooser is open, where focus is, how it selected */
const choseA = (p) => p.ev(`(() => { const s = FX.inst.A.state(), a = document.activeElement, st = FX.host('A').querySelector('[data-radial-slot="stage"]');
  return { sel: s.selection.locked, open: !!FX.host('A').querySelector('.radial-chooser'),
           focus: a === st ? 'stage' : a === document.body ? 'body' : a && a.closest && a.closest('.radial-chooser') ? 'chooser' : 'other',
           via: (FX.log.A.filter((e) => e.type === 'select').pop() || {}).via }; })()`);

async function page(b, base, opts = {}) {
  const p = await open(b, `${base}/tests/radial-fixture.html${opts.hash || ''}`, opts);
  await p.ev(HELPERS);
  return p;
}

async function run() {
  const b = await launch(), { srv, base } = await serve();
  const version = await (await fetch(`http://127.0.0.1:${b.port}/json/version`)).json();
  console.log(`RUNTIME  node ${process.version} (V8 ${process.versions.v8}, ${process.platform}-${process.arch}) · ${version.Browser} (V8 ${version['V8-Version']})`);
  try {
    /* ---------------------------------------------------------------- M -- */
    {
      const p = await page(b, base);
      const r = await p.ev(`(() => { const i = FX.mount('A', 'specimen', { noArrival: true }); const rep = i.report(), f = rep.fit;
        return { marks: FX.host('A').querySelectorAll('.radial-node').length, nodes: i.layout.nodes.length, modules: rep.modules,
          legend: FX.host('A').querySelector('[data-radial-slot="legend"]').childNodes.length, clear: f.clear, k: f.scale,
          atFit: i.view().atFit, svg: FX.host('A').querySelectorAll('svg.radial-svg').length }; })()`);
      check('M1 the minimum composition renders every node and fits', r.marks === r.nodes && r.svg === 1 && r.atFit && r.modules.length === 0, J(r));
      check('M2 with no legend listed, the legend slot is left untouched', r.legend === 0);
      check('M3 the minimum composition\'s first Fit is clear at 1280x800', r.clear === true);
      check('M4 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    {
      const p = await page(b, base);
      const settle = () => p.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
      await p.ev(`FX.host('A').style.display = 'none'; FX.mount('A', 'specimen', { noArrival: true }); true`);
      await p.ev(`FX.host('A').style.display = ''; true`); await settle(); await p.frames();
      const geo = `(() => { const v = FX.inst.A.view(); return JSON.stringify([FX.inst.A.labels(), v.k, v.x, v.y, v.atFit]); })()`;
      const hidden = await p.ev(geo);
      await p.ev(`FX.inst.A.destroy(); FX.mount('A', 'specimen', { noArrival: true }); true`); await settle();
      const shown = await p.ev(geo);
      check('M5 a map mounted in a hidden host and then shown measures and fits as one mounted visible', hidden === shown && p.errors.length === 0);
      const engine = await p.ev('DIAGRAM_RADIAL.VERSION');
      check('M6 the engine reports its version: 3, the release whose resolver gives each role its treatment', engine === 3, J(engine));
      await p.close();
    }

    /* ---------------------------------------------------------------- R -- */
    {
      const settle = (p) => p.ev(`new Promise((r) => setTimeout(r, 120))`).then(() => p.frames());
      /* a node with incident relations of both drawn planes, for the deep-link cases */
      const Gm = await import('../tools/gen-radial-specimen.mjs');
      const spec = Gm.specimen(), placed = new Set(spec.nodes.map((n) => n.id));
      const ends = (plane) => new Set(spec.edges.filter((e) => e.plane === plane && placed.has(e.from) && placed.has(e.to)).flatMap((e) => [e.from, e.to]));
      const onSel = ends('crew'), target = [...ends('greenway')].find((id) => onSel.has(id));
      for (const [label, mods] of [['minimum', []], ['legend', ['legend']]]) {
        const p = await page(b, base);
        await p.ev(`FX.mount('A', 'specimen', { noArrival: true, modules: ${J(mods)} }); true`); await settle(p);
        const fresh = await p.ev(`H.relations('A')`);
        check(`R1 ${label} composition, fresh mount: every drawn-always relation is on and visible; none drawn on selection is; never-drawn ones are absent`,
          relationsAtRest(fresh) && fresh.undrawn > 0, J(fresh));
        await p.ev(`FX.inst.A.destroy(); FX.mount('A', 'specimen', { noArrival: true, modules: ${J(mods)} }); true`); await settle(p);
        const again = await p.ev(`H.relations('A')`);
        check(`R2 ${label} composition, remount: the same first state`, relationsAtRest(again) && J(again) === J(fresh), J(again));
        await p.ev(`FX.inst.A.destroy(); FX.mount('A', 'specimen', { modules: ${J(mods)} }); true`); await settle(p);
        /* the claim is shown by its effect: a second instance claiming URL arrival is refused */
        const shipped = await p.ev(`({ secondClaim: H.code(() => FX.mount('B', 'flat', { adapter: { arrival: { hash: true } } })), rel: H.relations('A') })`);
        check(`R3 ${label} composition, URL arrival claimed (the specimen's own adapter) and no link: the same first state`,
          shipped.secondClaim === 'ARRIVAL_OWNER_CONFLICT' && relationsAtRest(shipped.rel), J(shipped));
        await p.close();
        const d = await page(b, base, { hash: '#node=' + encodeURIComponent(target) });
        await d.ev(`FX.mount('A', 'specimen', { modules: ${J(mods)} }); true`); await settle(d);
        const arr = await d.ev(`({ sel: FX.inst.A.state().selection.locked, rel: H.relations('A'), inc: H.incident('A', ${J(target)}) })`);
        check(`R4 ${label} composition, deep-link arrival: the arriving node's relations of both drawn planes show, and the other drawn-always ones are hidden`,
          arr.sel === target && arr.inc.always > 0 && arr.inc.selection > 0 && arr.rel.always.on === arr.inc.always && arr.rel.always.visible === arr.inc.always &&
          arr.rel.selection.on === arr.inc.selection && arr.rel.selection.visible === arr.inc.selection && arr.rel.never === 0, J(arr));
        const sr = await d.ev(`FX.stageRect('A')`);
        await d.click(sr.x + 30, sr.y + 30); await settle(d);
        const cleared = await d.ev(`({ sel: FX.inst.A.state().selection.locked, rel: H.relations('A') })`);
        check(`R5 ${label} composition: when the selection clears, the first state returns`, cleared.sel === null && relationsAtRest(cleared.rel), J(cleared));
        await d.close();
        const q = await page(b, base, { hash: '#node=NOT-A-NODE' });
        await q.ev(`FX.mount('A', 'specimen', { modules: ${J(mods)} }); true`); await settle(q);
        const unk = await q.ev(`({ sel: FX.inst.A.state().selection.locked, rel: H.relations('A') })`);
        check(`R6 ${label} composition, an arrival that does not resolve: the first state`, unk.sel === null && relationsAtRest(unk.rel), J(unk));
        await q.close();
      }
      /* motion not reduced: the drawn-always relations are visible in the first frame after mount, not faded in */
      const m = await page(b, base, { motion: 'no-preference' });
      const first = await m.ev(`new Promise((r) => { FX.mount('A', 'specimen', { noArrival: true }); requestAnimationFrame(() => r(H.relations('A'))); })`);
      check('R7 with motion not reduced, the first frame after mount already shows every drawn-always relation', relationsAtRest(first), J(first));
      await m.close();
      /* the predicate itself: it rejects drawn-always relations left off, and a drawn-on-selection relation left on */
      const x = await page(b, base);
      await x.ev(`FX.mount('A', 'specimen', { noArrival: true }); true`); await settle(x);
      await x.ev(`FX.host('A').querySelectorAll('.radial-edge--always').forEach((e) => e.classList.remove('is-on')); true`); await settle(x);
      const offState = await x.ev(`H.relations('A')`);
      await x.ev(`FX.inst.A.destroy(); FX.mount('A', 'specimen', { noArrival: true }); FX.host('A').querySelector('.radial-edge--selection').classList.add('is-on'); true`); await settle(x);
      const onState = await x.ev(`H.relations('A')`);
      check('X5 the first-state predicate rejects drawn-always relations left off, and a drawn-on-selection relation left on',
        !relationsAtRest(offState) && !relationsAtRest(onState), J({ offState, onState }));
      await x.close();
    }

    /* ---------------------------------------------------------------- G -- */
    {
      const p = await page(b, base);
      const g = await p.ev(`(async () => { const ref = await (await fetch('radial-base-equal.reference.json')).json();
        const R = DIAGRAM_RADIAL, r = FX.compare(R.layout.layout(R.contract.assemble(FX.G.base()), { allocation: 'equal', itemMax: 74 }), ref);
        return { ok: r.ok, nodes: r.nodes, exactCount: r.exactCount, numericCount: r.numericCount, maxDiff: r.maxDiff }; })()`);
      measures.geometryInBrowser = g;
      check('G1 the base hierarchy\'s geometry, computed in the browser, matches the stored reference within the tolerance', g.ok,
        `${g.nodes} nodes; structural differences ${g.exactCount}; largest numeric difference ${g.maxDiff.toExponential(2)}`);
      await p.close();
    }

    /* ---------------------------------------------------------------- L -- */
    {
      const p = await page(b, base, { width: 360, height: 640 });
      const run1 = async (name) => {
        await p.ev(`(() => { if (FX.inst.A) FX.inst.A.destroy(); FX.host('A').querySelector('[data-radial-slot="canvas"]').setAttribute('data-radial-short', '');
          FX.mount('A', ${J(name)}, { adapter: JSON.parse(JSON.stringify(FX.G.ADAPTER)), noArrival: true }); return true; })()`);
        await p.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))`); await p.frames();
        return p.ev(`(() => { const i = FX.inst.A, f = i.report().fit;
          return JSON.stringify({ labels: i.labels().map((e) => [e.show, e.held, e.name, e.count]), fit: [f.scale, f.tx, f.ty, f.labelsUnder, f.labelsOutside, f.overprinted, f.obscured, f.deferred, f.clear] }); })()`);
      };
      const plainRun = await run1('specimen'), renamedRun = await run1('specimenRenamed');
      const summary = JSON.parse(plainRun).fit;
      check('L1 every identifier renamed leaves the engine\'s labels, its Fit and its population unchanged (short-canvas rule on)', plainRun === renamedRun,
        `360x640 short canvas · deferred ${J(summary[7])} · clear ${summary[8]}`);
      await p.close();
    }

    /* ---------------------------------------------------------------- S -- */
    {
      const p = await page(b, base);
      for (const name of ['specimen', 'base', 'shallow', 'ragged', 'raggedHidden', 'deeper', 'flat', 'capacity', 'chain']) {
        const r = await p.ev(`(() => { if (FX.inst.A) FX.inst.A.destroy(); const i = FX.mount('A', ${J(name)}, { noArrival: true, modules: ['legend'] });
          const rep = i.report(), f = rep.fit;
          return { drawn: H.marks('A').length, visible: i.layout.nodes.filter((n) => !i.model.hidden.has(n.id)).length, k: f.scale,
            drawingClear: f.drawingClear, clear: f.clear, deferred: f.deferred, tier: f.tier, hidden: rep.hidden.length,
            unresolved: rep.unresolved.length, undrawn: rep.undrawnRelations, overlap: H.overlappingPairs('A'),
            taps: H.centerTaps('A', 4), walk: H.walk('A') }; })()`);
        measures[name] = r;
        check(`S ${name}: mounts and draws every visible node; the drawing clears the chrome`, r.drawn === r.visible && r.drawingClear,
          `${r.visible} visible · k ${r.k.toFixed(3)} · ${r.tier} · deferred ${J(r.deferred)}${r.hidden ? ' · hidden ' + r.hidden : ''}${r.unresolved ? ' · unresolved ' + r.unresolved : ''}`);
        check(`O ${name}: a click at each mark's center selects it or offers it in the chooser`, r.taps.missed.length === 0,
          `${r.taps.self} selected directly · ${r.taps.chooser} through the chooser (largest ${r.taps.chooserMax}) · overlapping pairs ${r.overlap.pairs} (containers ${r.overlap.containerPairs})`);
        check(`K ${name}: the arrow keys reach every visible node`, r.walk.reached === r.walk.visible, `${r.walk.reached} / ${r.walk.visible}`);
        /* a sample of real clicks at mark centers must resolve as tap() says; a center that page chrome
           covers is counted, not clicked */
        const sample = await p.ev(`(() => { const i = FX.inst.A, L = i.layout.nodes.filter((n) => !i.model.hidden.has(n.id)), out = [];
          const st = FX.host('A').querySelector('[data-radial-slot="stage"]');
          for (let j = 0; j < 8 && j < L.length; j++) { const n = L[Math.floor(j * L.length / Math.min(8, L.length))], pt = FX.at('A', n.id);
            const el = document.elementFromPoint(pt.x, pt.y), open = !!el && (el === st || st.contains(el));
            const p = i.project(n.id), t = i.tap(p.x, p.y, 4);
            out.push({ id: n.id, x: pt.x, y: pt.y, open, t }); }
          return out; })()`);
        let agree = 0, covered = 0, clicked = 0;
        for (const c of sample) {
          if (!c.open) { covered++; continue; }
          clicked++;
          await p.click(c.x, c.y);
          const got = await p.ev(`({ sel: FX.inst.A.state().selection.locked, items: [...FX.host('A').querySelectorAll('.radial-chooser-item')].length })`);
          if (c.t.action === 'select' ? got.sel === c.t.id : got.items === c.t.shown.length) agree++;
          if (got.items) await p.key('Escape');
        }
        measures[name].realClicks = { clicked, agree, covered };
        check(`O ${name}: sampled real clicks at mark centers resolve as the click resolution says`, agree === clicked && clicked > 0,
          `${agree} / ${clicked} agree · ${covered} centers under page chrome`);
      }
      check('S no exception across the shapes', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ---------------------------------------------------------------- P -- */
    {
      const p = await page(b, base);
      await p.ev(`FX.mount('A', 'specimen', { noArrival: true }); H.record('A'); true`);
      const id = await p.ev(`FX.inst.A.layout.nodes.find((n) => n.kind === 'container' && n.depth === 1 && n.label === 'Lower Marrowby').id`);
      const pt = await p.ev(`FX.at('A', ${J(id)})`);
      await p.click(pt.x, pt.y);
      let s = await p.ev(`({ sel: FX.inst.A.state().selection.locked, cls: FX.host('A').querySelector('.radial-node.is-selected')?.getAttribute('data-radial-id'), ev: FX.log.A.filter((e) => e.type === 'select').pop(), ro: FX.host('A').querySelector('[data-radial-readout="selection"]').textContent })`);
      check('P1 a click on a mark selects it: state, class, event and readout agree', s.sel === id && s.cls === id && s.ev.id === id && s.ev.via === 'pointer' && s.ro === 'Lower Marrowby', J(s));
      const empty = await p.ev(`(() => { const r = FX.stageRect('A'); return { x: r.x + 30, y: r.y + 30 }; })()`);
      await p.click(empty.x, empty.y);
      check('P2 a click on empty canvas clears the selection', (await p.ev(`FX.inst.A.state().selection.locked`)) === null);
      await p.move(pt.x, pt.y);
      const pv = await p.ev(`FX.inst.A.state().selection.preview`);
      await p.move(empty.x, empty.y);
      const pv2 = await p.ev(`FX.inst.A.state().selection.preview`);
      check('P3 hovering a mark previews it; leaving it ends the preview', pv === id && pv2 === null, `${pv} · ${pv2}`);
      await p.click(pt.x, pt.y);
      const v0 = await p.ev(`FX.inst.A.view()`);
      await p.drag(empty.x + 200, empty.y + 200, empty.x + 320, empty.y + 260);
      const v1 = await p.ev(`FX.inst.A.view()`), sel1 = await p.ev(`FX.inst.A.state().selection.locked`);
      check('P4 a mouse drag pans by its distance and never changes the selection', near(v1.x - v0.x, 120) && near(v1.y - v0.y, 60) && sel1 === id && !v1.atFit, `dx ${(v1.x - v0.x).toFixed(1)} dy ${(v1.y - v0.y).toFixed(1)} · selection ${sel1}`);
      const c = { x: empty.x + 400, y: empty.y + 300 }, sr = await p.ev(`FX.stageRect('A')`);
      const w0 = await p.ev(`FX.inst.A.view()`);
      await p.wheel(c.x, c.y, 0, -100);
      const w1 = await p.ev(`FX.inst.A.view()`);
      const wx0 = (c.x - sr.x - w0.x) / w0.k, wx1 = (c.x - sr.x - w1.x) / w1.k;
      check('P5 the wheel zooms one step about the pointer', near(w1.k / w0.k, 1.13, 1e-6) && near(wx0, wx1, 1e-6), `k ${w0.k.toFixed(4)} -> ${w1.k.toFixed(4)}`);
      await p.wheel(c.x, c.y, 60, 0);
      const w2 = await p.ev(`FX.inst.A.view()`);
      check('P6 a horizontal scroll (deltaY 0) does not zoom (a declared correction of the donor)', w2.k === w1.k && w2.x === w1.x && w2.y === w1.y);
      /* the triangle's true shape: at a large zoom, a point inside its bounding box but outside the drawn
         triangle does not hit it, and its centroid does */
      const tri = await p.ev(`(() => { const i = FX.inst.A, n = i.layout.nodes.find((x) => x.kind === 'leaf' && x.kindId === 'wooded');
        i.select(null); i.frame(n.parent);
        for (let j = 0; j < 30 && i.view().k < 10; j++) { const q = i.project(n.id); i.zoom(1.3, q.x, q.y); }
        const v = i.view(), r = FX.stageRect('A');
        const at = (dx, dy) => ({ x: r.x + (n.x + dx * n.r) * v.k + v.x, y: r.y + (n.y + dy * n.r) * v.k + v.y });
        return { id: n.id, k: v.k, out: at(0.9, -0.6), mid: at(0, 0.12) }; })()`);
      await p.frames();
      await p.click(tri.out.x, tri.out.y);
      const outSel = await p.ev(`FX.inst.A.state().selection.locked`);
      await p.click(tri.mid.x, tri.mid.y);
      const midSel = await p.ev(`FX.inst.A.state().selection.locked`);
      check('P8 a click outside a triangle\'s drawn edge but inside its bounding box misses it; its centroid hits it',
        outSel !== tri.id && midSel === tri.id, `k ${tri.k.toFixed(1)} · outside -> ${outSel} · centroid -> ${midSel}`);
      check('P7 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ---------------------------------------------------------------- O -- */
    {
      const p = await page(b, base);
      await p.ev(`FX.mount('A', 'deeper', { noArrival: true }); H.record('A'); true`);
      const o = await p.ev(`H.overlapPoint('A')`);
      check('O1 the deeper shape has overlapping marks to resolve', !!o, o ? `${o.a} · ${o.b}` : 'none');
      if (o) {
        await p.click(o.px, o.py);
        const ch = await p.ev(`(() => { const c = FX.host('A').querySelector('.radial-chooser'); if (!c) return null;
          return { items: [...c.querySelectorAll('.radial-chooser-item')].map((b) => b.querySelector('.radial-chooser-lbl').textContent), focused: c.contains(document.activeElement), overlay: FX.inst.A.state().overlays }; })()`);
        const labels = await p.ev(`[${J(o.a)}, ${J(o.b)}].map((x) => FX.inst.A.layout.nodes.find((n) => n.id === x).label)`);
        check('O2 a click where marks overlap opens the chooser with both, and moves focus into it',
          !!ch && labels.every((l) => ch.items.includes(l)) && ch.focused && ch.overlay.includes('chooser'), J(ch));
        const second = ch.items[1];                             /* the chooser's own second entry */
        await p.key('ArrowDown');
        await p.key('Enter');
        const after = await p.ev(`({ selLabel: (FX.inst.A.layout.nodes.find((n) => n.id === FX.inst.A.state().selection.locked) || {}).label, sel: FX.inst.A.state().selection.locked, open: !!FX.host('A').querySelector('.radial-chooser'), focus: document.activeElement === FX.host('A').querySelector('[data-radial-slot="stage"]'), via: FX.log.A.filter((e) => e.type === 'select').pop()?.via })`);
        check('O3 the chooser is operable by keyboard: ArrowDown then Enter selects the second mark and returns focus to the figure',
          after.selLabel === second && !after.open && after.focus && after.via === 'chooser', J(Object.assign({ second }, after)));
        await p.click(o.px, o.py);
        const before = await p.ev(`FX.inst.A.state().selection.locked`);
        await p.key('Escape');
        const esc = await p.ev(`({ open: !!FX.host('A').querySelector('.radial-chooser'), sel: FX.inst.A.state().selection.locked })`);
        check('O4 Escape closes the chooser first and keeps the selection', !esc.open && esc.sel === before, J(esc));
        await p.click(o.px, o.py);
        const item = await p.ev(`(() => { const b = FX.host('A').querySelectorAll('.radial-chooser-item')[0]; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        await p.click(item.x, item.y);
        check('O5 a pointer click on a chooser item selects it', (await p.ev(`FX.log.A.filter((e) => e.type === 'select').pop().via`)) === 'chooser');
        const sr = await p.ev(`FX.stageRect('A')`);
        await p.click(o.px, o.py);
        await p.drag(sr.x + 60, sr.y + 60, sr.x + 140, sr.y + 100);
        const afterPan = await p.ev(`!!FX.host('A').querySelector('.radial-chooser')`);
        await p.click(o.px + 80, o.py + 40);
        const reopened = await p.ev(`!!FX.host('A').querySelector('.radial-chooser')`);
        await p.wheel(sr.x + 300, sr.y + 300, 0, -100);
        const afterWheel = await p.ev(`!!FX.host('A').querySelector('.radial-chooser')`);
        check('O7 a pan or a wheel zoom closes the chooser, whose list belongs to the point it opened at', !afterPan && reopened && !afterWheel,
          J({ afterPan, reopened, afterWheel }));

        /* focus when the chooser closes: a real click opens it over a selection, focus on its first item */
        const ST = `FX.host('A').querySelector('[data-radial-slot="stage"]')`;
        const fstate = () => p.ev(`(() => { const i = FX.inst.A, a = document.activeElement, s = i.state();
          return { focus: a === ${ST} ? 'stage' : a === document.body ? 'body' : a.getAttribute('data-radial-control') || a.className, open: !!FX.host('A').querySelector('.radial-chooser'),
                   sel: s.selection.locked, view: i.view(), members: JSON.stringify(s.membership) }; })()`);
        const settle = async () => { await p.frames(); await p.ev('new Promise((r) => setTimeout(r, 120))'); await p.frames(); };
        const openOver = async () => {
          await p.size(1280, 800); await settle();
          await p.ev(`(() => { const i = FX.inst.A; i.fit(); i.select(null); i.select(${J(o.a)}); return true; })()`); await p.frames();
          const q = await p.ev(`H.overlapPoint('A')`);
          await p.click(q.px, q.py);
          return fstate();
        };
        const opened = (s) => s.open && /radial-chooser-item/.test(s.focus) && s.sel === o.a;
        /* the same resize with no chooser open: the view the resize policy gives */
        await p.size(1280, 800); await settle();
        await p.ev(`(() => { const i = FX.inst.A; i.fit(); i.select(null); i.select(${J(o.a)}); return true; })()`); await p.frames();
        await p.size(1240, 800); await settle();
        const plain = await fstate();
        const o8a = await openOver();
        await p.size(1240, 800); await settle();
        const o8b = await fstate();
        await p.key('Escape');
        const o8c = await fstate();
        check('O8 a resize that closes the chooser while it holds focus hands focus to the figure, moving nothing else; the next Escape reaches it',
          opened(o8a) && !o8b.open && o8b.focus === 'stage' && o8b.sel === o.a && o8b.members === o8a.members && J(o8b.view) === J(plain.view) && o8c.sel === null,
          J({ opened: o8a.focus, after: { focus: o8b.focus, open: o8b.open, sel: o8b.sel, view: o8b.view }, plain: plain.view, escape: o8c.sel }));
        const o9a = await openOver();
        const hud = await p.ev(`(() => { const r = FX.host('A').querySelector('[data-radial-control="zoom-in"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        await p.click(hud.x, hud.y);
        const o9b = await fstate();
        await p.size(1240, 800); await settle();
        const o9c = await fstate();
        check('O9 control: focus a reader moves to another control while the chooser is open stays there, through the close and the resize',
          opened(o9a) && !o9b.open && o9b.focus === 'zoom-in' && o9c.focus === 'zoom-in' && o9c.sel === o.a, J({ opened: o9a.focus, moved: o9b.focus, after: o9c.focus, sel: o9c.sel }));
        const o10a = await openOver();
        await p.key('Escape');
        const o10b = await fstate();
        await p.key('Escape');
        const o10c = await fstate();
        check('O10 control: Escape closes the chooser with focus on the figure and the selection kept; the next Escape clears it',
          opened(o10a) && !o10b.open && o10b.focus === 'stage' && o10b.sel === o.a && o10c.sel === null, J({ first: o10b.focus, kept: o10b.sel, second: o10c.sel }));
        const o11a = await openOver();
        /* the stage's focus events are counted, since restoring the host would blur a stage focused during destroy */
        await p.ev(`(() => { const st = ${ST}; window.O11 = 0; const f = () => { window.O11++; }; st.addEventListener('focus', f); FX.inst.A.destroy(); st.removeEventListener('focus', f); return true; })()`); await p.frames();
        const o11b = await p.ev(`({ focused: window.O11, stage: document.activeElement === ${ST}, tabindex: ${ST}.getAttribute('tabindex'), chooser: !!FX.host('A').querySelector('.radial-chooser') })`);
        await p.ev(`FX.mount('A', 'deeper', { noArrival: true }); true`); await p.frames();
        const o11c = await openOver();
        await p.size(1240, 800); await settle();
        const o11d = await fstate();
        check('O11 control: destroy with focus in the chooser moves no focus to the stage it leaves; the remount\'s chooser hands focus to the figure on a resize',
          opened(o11a) && o11b.focused === 0 && !o11b.stage && o11b.tabindex === null && !o11b.chooser && opened(o11c) && !o11d.open && o11d.focus === 'stage', J({ destroyed: o11b, remount: o11d.focus }));
        await p.size(1280, 800); await settle();

        /* a press on a chooser item keeps focus where it is, so the click that follows chooses, also
           where a pressed button takes no focus (WK). Each opening selects nothing first, so a lost
           choice leaves no selection behind; the remounted instance's events are recorded afresh */
        await p.ev(`H.record('A'); true`);
        const openFresh = async () => {
          await p.ev(`(() => { const i = FX.inst.A; i.fit(); i.select(null); return true; })()`); await settle();
          const q = await p.ev(`H.overlapPoint('A')`);
          await p.click(q.px, q.py);
          return chooserAt(p);
        };
        const clearUp = async () => { for (let i = 0; i < 3; i++) await p.key('Escape'); await p.ev(`FX.inst.A.select(null); true`); await settle(); };
        await p.ev(WK(false));
        const o12a = await openFresh();
        if (o12a.items.length >= 2) { await p.click(o12a.items[1].x, o12a.items[1].y); await settle(); }
        const o12b = await choseA(p), o12w = await p.ev(WK_OFF);
        check('O12 with a pressed button given no focus, as in WebKit, a real click on the chooser\'s second item selects that mark: focus stays in the chooser through the press, then goes to the figure',
          o12a.open && o12a.named && o12a.focused && o12a.items.length >= 2 && o12b.sel === o12a.shown[1] && !o12b.open && o12b.focus === 'stage' &&
          o12b.via === 'chooser' && o12w.items === 1 && o12w.blurs === 0 && o12w.up === 'chooser', J({ want: o12a.shown[1], got: o12b, press: o12w }));
        await clearUp();
        await p.ev(WK(true));
        const x8a = await openFresh();
        if (x8a.items.length >= 2) { await p.click(x8a.items[1].x, x8a.items[1].y); await settle(); }
        const x8b = await choseA(p), x8w = await p.ev(WK_OFF);
        check('X8 control: the same press by mouse, emulated before the chooser can keep focus, loses the choice: nothing is selected and focus is on the body, so O12 fails for its intended reason',
          x8a.open && x8a.named && x8a.items.length >= 2 && x8b.sel === null && x8w.items === 1 && x8w.blurs === 1 && x8w.up === 'body', J({ want: x8a.shown[1], got: x8b, press: x8w }));
        await clearUp();
        const o15a = await openFresh();
        await p.key('ArrowUp');                                 /* wraps to the last button */
        const o15m = await p.ev(`(() => { const c = FX.host('A').querySelector('.radial-chooser'), b = c ? [...c.querySelectorAll('button')] : [];
          return { open: !!c, last: b.length > 0 && document.activeElement === b[b.length - 1] }; })()`);
        await p.key('Tab');
        const o15b = await choseA(p);
        /* nothing focusable follows the chooser in this fixture, so focus leaves for the body; the chooser takes none back for the figure */
        check('O15 Tab from the chooser\'s last button leaves it, which closes it, selects nothing and hands no focus back to the figure (O3 chooses by keys, O10 returns focus on Escape)',
          o15a.open && o15a.focused && o15m.open && o15m.last && !o15b.open && o15b.sel === null && o15b.focus !== 'chooser' && o15b.focus !== 'stage', J({ before: o15m, after: o15b }));
        await clearUp();
      }
      check('O6 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ------------------------------------------------------- O, by touch -- */
    {
      const p = await page(b, base, { width: 390, height: 844, touch: true });
      const settle = async () => { await p.frames(); await p.ev('new Promise((r) => setTimeout(r, 120))'); await p.frames(); };
      await p.ev(`FX.mount('A', 'deeper', { noArrival: true }); H.record('A'); true`);
      /* opens the chooser at the overlap by a real tap, with nothing selected first */
      const openTap = async () => {
        await p.ev(`(() => { const i = FX.inst.A; i.fit(); i.select(null); return true; })()`); await settle();
        const q = await p.ev(`H.overlapPoint('A')`);
        if (!q) return { open: false, named: false, items: [] };
        await p.tap(q.px, q.py);
        return chooserAt(p);
      };
      await p.ev(WK(false));
      const o13a = await openTap();
      if (o13a.items.length >= 2) { await p.tap(o13a.items[1].x, o13a.items[1].y); await settle(); }
      const o13b = await choseA(p), o13w = await p.ev(WK_OFF);
      check('O13 with a pressed button given no focus, as in WebKit, a real tap on the chooser\'s second item selects that mark: focus stays in the chooser through the press, then goes to the figure',
        o13a.open && o13a.named && o13a.focused && o13a.items.length >= 2 && o13b.sel === o13a.shown[1] && !o13b.open && o13b.focus === 'stage' &&
        o13b.via === 'chooser' && o13w.items === 1 && o13w.blurs === 0 && o13w.up === 'chooser', J({ want: o13a.shown[1], got: o13b, press: o13w }));
      await p.ev(WK(true));
      const x9a = await openTap();
      if (x9a.items.length >= 2) { await p.tap(x9a.items[1].x, x9a.items[1].y); await settle(); }
      const x9b = await choseA(p), x9w = await p.ev(WK_OFF);
      check('X9 control: the same press by touch, emulated before the chooser can keep focus, loses the choice: nothing is selected and focus is on the body, so O13 fails for its intended reason',
        x9a.open && x9a.named && x9a.items.length >= 2 && x9b.sel === null && x9w.items === 1 && x9w.blurs === 1 && x9w.up === 'body', J({ want: x9a.shown[1], got: x9b, press: x9w }));
      await p.ev(`FX.inst.A.select(null); true`); await settle();

      /* a chooser longer than its box scrolls by touch. The point inside the most overlapping marks of
         the capacity shape opens it: a tap between marks can be adjusted onto one of them by the
         browser, while a tap inside marks stays where it lands */
      await p.size(390, 560); await settle();                  /* a short phone canvas: the box holds at most 60% of it */
      await p.ev(`(() => { FX.inst.A.destroy(); FX.mount('A', 'capacity', { noArrival: true }); H.record('A'); return true; })()`); await settle();
      const dense = await p.ev(`(() => { const i = FX.inst.A, r = FX.stageRect('A'); let best = null;
        for (let y = 24; y < r.h - 24; y += 6) for (let x = 24; x < r.w - 24; x += 6) {
          const u = i.hits(x, y, 0).inside.length, t = i.tap(x, y, 10);
          if (t.action === 'choose' && (!best || u > best.u || (u === best.u && t.shown.length > best.n))) best = { u, n: t.shown.length, x: r.x + x, y: r.y + y }; }
        return best; })()`);
      let o14 = null, box = null;
      if (dense) {
        await p.tap(dense.x, dense.y);
        box = await p.ev(`(() => { const c = FX.host('A').querySelector('.radial-chooser'); if (!c) return null; const r = c.getBoundingClientRect();
          return { x: r.left + r.width / 2, top: r.top, bottom: r.bottom, scroll: c.scrollHeight, client: c.clientHeight, st0: c.scrollTop,
                   items: c.querySelectorAll('.radial-chooser-item').length, zoom: !!c.querySelector('.radial-chooser-zoom'), view: JSON.stringify(FX.inst.A.view()) }; })()`);
        if (box) {
          await p.swipe(box.x, box.bottom - 24, box.x, box.top + 24, 10);
          await settle();
          o14 = await p.ev(`(() => { const c = FX.host('A').querySelector('.radial-chooser');
            return { open: !!c, st1: c ? c.scrollTop : null, sel: FX.inst.A.state().selection.locked, view: JSON.stringify(FX.inst.A.view()) }; })()`);
          o14 = Object.assign({ items: box.items, zoom: box.zoom, overflow: box.scroll > box.client, st0: box.st0, moved: o14.view !== box.view }, o14);
        }
      }
      check('O14 a chooser longer than its box scrolls by a touch drag on its list, which keeps it open, selects nothing and pans no map',
        !!o14 && o14.overflow && o14.open && o14.st0 === 0 && o14.st1 > 0 && o14.sel === null && !o14.moved, J(o14 || { dense, box }));

      /* the same press emulation on "zoom in here", the chooser's other button: the tap zooms about
         the chooser's point and closes it, selecting nothing */
      let o17 = null;
      if (o14 && o14.open && o14.zoom) {
        const z = await p.ev(`(() => { const b = FX.host('A').querySelector('.radial-chooser-zoom'); b.scrollIntoView({ block: 'nearest' });
          const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: FX.inst.A.view().k }; })()`);
        await p.ev(WK(false));
        await p.tap(z.x, z.y); await settle();
        const w = await p.ev(WK_OFF);
        o17 = Object.assign(await p.ev(`({ k: FX.inst.A.view().k, open: !!FX.host('A').querySelector('.radial-chooser'), sel: FX.inst.A.state().selection.locked })`), { k0: z.k, press: w });
      }
      check('O17 with a pressed button given no focus, as in WebKit, a real tap on "zoom in here" zooms in and closes the chooser, selecting nothing',
        !!o17 && o17.k > o17.k0 && !o17.open && o17.sel === null && o17.press.items === 1 && o17.press.blurs === 0, J(o17));
      check('O16 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ---------------------------------------------------------------- T -- */
    {
      const p = await page(b, base, { width: 390, height: 844, touch: true });
      await p.ev(`FX.mount('A', 'specimen', { noArrival: true }); H.record('A'); true`);
      const id = await p.ev(`FX.inst.A.layout.nodes.find((n) => n.kind === 'container' && n.depth === 1 && n.label === 'Lower Marrowby').id`);
      const pt = await p.ev(`FX.at('A', ${J(id)})`);
      await p.tap(pt.x, pt.y);
      const t1 = await p.ev(`({ sel: FX.inst.A.state().selection.locked, via: FX.log.A.filter((e) => e.type === 'select').pop()?.via })`);
      check('T1 a tap on a mark selects it', t1.sel === id && t1.via === 'pointer', J(t1));
      const v0 = await p.ev(`FX.inst.A.view()`), sr = await p.ev(`FX.stageRect('A')`);
      await p.swipe(sr.x + 60, sr.y + 120, sr.x + 140, sr.y + 180);
      const v1 = await p.ev(`FX.inst.A.view()`), s1 = await p.ev(`FX.inst.A.state().selection.locked`);
      check('T2 a one-finger drag pans by its distance and the tap that ends it changes nothing', near(v1.x - v0.x, 80) && near(v1.y - v0.y, 60) && s1 === id,
        `dx ${(v1.x - v0.x).toFixed(1)} dy ${(v1.y - v0.y).toFixed(1)} · selection ${s1}`);
      const c = { x: sr.x + 190, y: sr.y + 380 };
      const wx0 = (c.x - sr.x - v1.x) / v1.k, wy0 = (c.y - sr.y - v1.y) / v1.k;
      await p.pinch(c.x, c.y, 80, 200);
      const v2 = await p.ev(`FX.inst.A.view()`);
      const wx1 = (c.x - sr.x - v2.x) / v2.k, wy1 = (c.y - sr.y - v2.y) / v2.k;
      check('T3 a pinch zooms by the ratio of finger spread and keeps the world point under its centroid',
        near(v2.k / v1.k, 2.5, 0.02) && near(wx0, wx1, 0.5) && near(wy0, wy1, 0.5), `k ${v1.k.toFixed(3)} -> ${v2.k.toFixed(3)}`);
      check('T4 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ---------------------------------------------------------------- F -- */
    {
      const p = await page(b, base);
      await p.ev(`FX.mount('A', 'specimen', { noArrival: true }); H.record('A'); true`);
      const v0 = await p.ev(`FX.inst.A.view()`), sr = await p.ev(`FX.stageRect('A')`);
      await p.drag(sr.x + 300, sr.y + 300, sr.x + 500, sr.y + 400);
      const fitBtn = await p.ev(`(() => { const r = FX.host('A').querySelector('[data-radial-control="fit"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await p.click(fitBtn.x, fitBtn.y);
      const v1 = await p.ev(`FX.inst.A.view()`), rep = await p.ev(`(() => { const f = FX.inst.A.report().fit; return { cause: f.cause, explicit: f.explicit, clear: f.clear }; })()`);
      check('F1 the Fit control restores the fitted view and reports cause explicit', v1.atFit && v1.fitCause === 'explicit' && near(v1.k, v0.k, 1e-9) && near(v1.x, v0.x) && near(v1.y, v0.y) && rep.explicit, J(rep));
      const out = await p.ev(`(() => { const r = FX.host('A').querySelector('[data-radial-control="zoom-out"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      for (let i = 0; i < 8; i++) await p.click(out.x, out.y);
      const v2 = await p.ev(`FX.inst.A.view()`);
      check('F2 zooming out stops at the floor: the Fit\'s scale or 0.24, whichever is smaller', near(v2.k, Math.min(v0.k, 0.24), 1e-9), `k ${v2.k.toFixed(4)} · fit ${v0.k.toFixed(4)}`);
      await p.click(fitBtn.x, fitBtn.y);
      await p.size(1000, 700); await new Promise((r) => setTimeout(r, 200)); await p.frames();
      const v3 = await p.ev(`FX.inst.A.view()`);
      check('F3 a resize at the Fit refits, reported as cause resize', v3.atFit && v3.fitCause === 'resize' && v3.k !== v0.k, `k ${v0.k.toFixed(4)} -> ${v3.k.toFixed(4)}`);
      await p.ev(`FX.inst.A.zoom(1.5)`); await p.frames();
      const v4 = await p.ev(`FX.inst.A.view()`);
      await p.size(1100, 700); await new Promise((r) => setTimeout(r, 200)); await p.frames();
      const v5 = await p.ev(`FX.inst.A.view()`);
      check('F4 away from the Fit, a resize keeps the reader\'s zoom', !v5.atFit && near(v5.k, v4.k, 1e-9), `k ${v4.k.toFixed(4)} -> ${v5.k.toFixed(4)}`);
      check('F5 no exception', p.errors.length === 0, p.errors.join(' | '));
      await p.close();
    }

    /* ---------------------------------------------------------------- K -- */
    {
      const p = await page(b, base);
      await p.ev(`FX.mount('A', 'specimen', { noArrival: true }); H.record('A'); true`);
      await p.key('Tab');
      const k0 = await p.ev(`({ active: document.activeElement === FX.host('A').querySelector('[data-radial-slot="stage"]'), focus: FX.inst.A.state().selection.focus, ring: FX.host('A').querySelectorAll('.radial-focus-ring').length, live: FX.host('A').querySelector('[data-radial-slot="live"]').textContent })`);
      check('K1 Tab reaches the figure; the focus starts at the root, is drawn and announced',
        k0.active && k0.focus === 'ROOT' && k0.ring === 1 && /Vellmark parks/.test(k0.live), J(k0));
      const kids = await p.ev(`FX.inst.A.layout.nodes.filter((n) => n.parent === 'ROOT').map((n) => n.id)`);
      await p.key('ArrowDown');
      const f1 = await p.ev(`FX.inst.A.state().selection.focus`);
      await p.key('ArrowRight');
      const f2 = await p.ev(`FX.inst.A.state().selection.focus`);
      await p.key('ArrowLeft'); await p.key('ArrowLeft');
      const f3 = await p.ev(`FX.inst.A.state().selection.focus`);
      check('K2 Down goes to the first child; Right and Left move around the ring and wrap',
        f1 === kids[0] && f2 === kids[1] && f3 === kids[kids.length - 1], `${f1} · ${f2} · ${f3}`);
      await p.key('ArrowUp');
      check('K3 Up goes to the parent', (await p.ev(`FX.inst.A.state().selection.focus`)) === 'ROOT');
      await p.key('ArrowDown');
      const live = await p.ev(`FX.host('A').querySelector('[data-radial-slot="live"]').textContent`);
      check('K4 a move is announced with its position', new RegExp('1 of ' + kids.length + ' in Vellmark parks').test(live), JSON.stringify(live));
      await p.key('Enter');
      const s1 = await p.ev(`({ sel: FX.inst.A.state().selection.locked, via: FX.log.A.filter((e) => e.type === 'select').pop()?.via })`);
      check('K5 Enter selects the focused node', s1.sel === kids[0] && s1.via === 'keyboard', J(s1));
      const v0 = await p.ev(`FX.inst.A.view()`);
      await p.key('Enter');
      const v1 = await p.ev(`FX.inst.A.view()`);
      check('K6 Enter on the selected container frames it', v1.fitCause === 'frame' && !v1.atFit && v1.k > v0.k, `k ${v0.k.toFixed(3)} -> ${v1.k.toFixed(3)}`);
      await p.key('Escape');
      check('K7 Escape clears the selection', (await p.ev(`FX.inst.A.state().selection.locked`)) === null);
      await p.key('Escape');
      check('K8 a further Escape with nothing to peel changes nothing', (await p.ev(`FX.inst.A.state().selection.locked`)) === null && p.errors.length === 0);
      /* a real-key walk of one whole subtree, depth first: every node of the smallest district */
      const small = await p.ev(`(() => { const L = FX.inst.A.layout.nodes; const d = L.filter((n) => n.depth === 1 && n.kind === 'container').sort((a, b) => a.count - b.count)[0];
        const under = (n) => { let x = n; while (x && x.depth > 1) x = L.find((m) => m.id === x.parent); return x && x.id === d.id; };
        return { id: d.id, size: L.filter(under).length }; })()`);
      await p.ev(`FX.inst.A.focus(${JSON.stringify(small.id)})`);
      const focusOf = () => p.ev(`FX.inst.A.state().selection.focus`);
      const seen = new Set();
      async function dfs() {                                   /* enters at a node and leaves focus on it */
        const x = await focusOf(); seen.add(x);
        await p.key('ArrowDown');
        const first = await focusOf();
        if (first === x) return;
        let cur = first;
        do { await dfs(); await p.key('ArrowRight'); cur = await focusOf(); } while (cur !== first);
        await p.key('ArrowUp');
      }
      await dfs();
      const back = await focusOf();
      check('K9 real keys walk every node of a subtree, depth first, and return to where they began', seen.size === small.size && back === small.id, `${seen.size} / ${small.size} in ${small.id}`);
      await p.close();
    }

    /* ---------------------------------------------------------------- I -- */
    {
      const p = await page(b, base);
      await p.ev(`FX.mode('two'); FX.mount('A', 'specimen', { modules: ['legend'] }); FX.mount('B', 'shallow'); H.record('A'); H.record('B'); true`);
      const ids = await p.ev(`({ a: FX.inst.A.id, b: FX.inst.B.id, ma: FX.host('A').querySelector('marker').id, mb: FX.host('B').querySelector('marker').id,
        dup: (() => { const all = [...document.querySelectorAll('[id]')].map((e) => e.id); return all.length - new Set(all).size; })() })`);
      check('I1 two instances: distinct prefixes, distinct marker ids, no repeated id in the document', ids.a !== ids.b && ids.ma !== ids.mb && ids.dup === 0, J(ids));
      const id = await p.ev(`FX.inst.A.layout.nodes.find((n) => n.kind === 'container' && n.depth === 1).id`);
      const pt = await p.ev(`FX.at('A', ${J(id)})`);
      await p.click(pt.x, pt.y);
      const s = await p.ev(`({ a: FX.inst.A.state().selection.locked, b: FX.inst.B.state().selection.locked, bEvents: FX.log.B.filter((e) => e.type !== 'fit').length })`);
      check('I2 a selection in one instance reaches nothing in the other', s.a === id && s.b === null && s.bEvents === 0, J(s));
      await p.ev(`FX.host('B').querySelector('[data-radial-slot="stage"]').focus()`);
      await p.key('Escape');
      check('I3 Escape inside the other instance leaves this selection alone', (await p.ev(`FX.inst.A.state().selection.locked`)) === id);
      const conflict = await p.ev(`(() => { FX.inst.B.destroy(); return H.code(() => FX.mount('B', 'flat', { adapter: { arrival: { hash: true } } })); })()`);
      check('I4 a second URL-arrival owner in one document is refused', conflict === 'ARRIVAL_OWNER_CONFLICT', conflict);
      const bAfter = await p.ev(`(() => { FX.mount('B', 'flat'); H.record('B'); FX.inst.A.destroy(); return FX.inst.B.select(FX.inst.B.layout.nodes[1].id); })()`);
      check('I5 destroying one instance leaves the other working', bAfter === true && p.errors.length === 0, p.errors.join(' | '));
      /* event types are strings too: prototype-named ones register, fire nothing, and unsubscribe */
      const bus = await p.ev(`(() => { const i = FX.inst.B, out = { threw: [], fired: 0 };
        for (const t of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf']) {
          try { const offFn = i.on(t, () => {}); offFn(); i.off(t, () => {}); } catch (e) { out.threw.push(t + ': ' + e.message); } }
        const offSel = i.on('select', () => { out.fired++; });
        i.select(i.layout.nodes[2].id); offSel(); i.select(i.layout.nodes[3].id);
        return out; })()`);
      check('I6 the event bus takes any type string: prototype-named types neither throw nor leak, and on() returns a working unsubscribe',
        bus.threw.length === 0 && bus.fired === 1, J(bus));
      await p.close();
    }

    /* ---------------------------------------------------------------- D -- */
    {
      const p = await page(b, base);
      const before = await p.ev(`H.snapshot('A')`);
      const STAGE = `FX.host('A').querySelector('[data-radial-slot="stage"]')`;
      const targets = { stage: STAGE, host: `FX.host('A')`, window: 'window', document: 'document', fonts: 'document.fonts',
                        hudFit: `FX.host('A').querySelector('[data-radial-control="fit"]')` };
      const count = async () => { const o = {}; for (const [k, e] of Object.entries(targets)) o[k] = await p.listeners(e); return o; };
      const c0 = await count();
      await p.ev(`FX.mount('A', 'deeper', { noArrival: true, modules: ['legend'] }); H.record('A'); true`);
      const cm = await count();
      /* the first mount can measure a name before its webfont weight has loaded; the engine's own
         font refit corrects it, so both sides of the comparison are taken once the fonts settle */
      const settle = () => p.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))`);
      await settle();
      const v0 = await p.ev(`FX.inst.A.view()`), l0 = await p.ev(`JSON.stringify(FX.inst.A.labels())`);
      const o = await p.ev(`H.overlapPoint('A')`);
      await p.click(o.px, o.py);
      await p.key('Escape');
      const sr = await p.ev(`FX.stageRect('A')`);
      await p.drag(sr.x + 300, sr.y + 300, sr.x + 380, sr.y + 360);
      await p.ev(`FX.host('A').querySelector('[data-radial-slot="stage"]').focus(); true`);
      await p.ev(`FX.inst.A.destroy(); true`);
      const after = await p.ev(`H.snapshot('A')`);
      check('D1 destroy leaves the host exactly as it was', after === before, after === before ? '' : `${before.length} -> ${after.length} bytes`);
      const c1 = await count();
      check('D2 destroy removes every listener the instance attached (stage, host, window, document, fonts, controls)',
        J(c1) === J(c0) && J(cm) !== J(c0), `before ${J(c0)} · mounted ${J(cm)} · after ${J(c1)}`);
      const n0 = (await p.ev(`FX.log.A.length`));
      await p.click(sr.x + 300, sr.y + 300); await p.wheel(sr.x + 300, sr.y + 300, 0, -100); await p.key('Escape');
      check('D2 after destroy, clicks, wheel and keys change nothing: no event, no host change, no exception',
        (await p.ev(`FX.log.A.length`)) === n0 && (await p.ev(`H.snapshot('A')`)) === before && p.errors.length === 0, p.errors.join(' | '));
      const dead = await p.ev(`(() => { const i = FX.inst.A; const r = [i.select(i.layout.nodes[1].id), i.focus(i.layout.nodes[1].id), i.frame(i.layout.nodes[1].id)]; i.fit(); i.zoom(2); return r; })()`);
      check('D2 a destroyed handle\'s actions do nothing and change nothing', J(dead) === '[false,false,false]' && (await p.ev(`H.snapshot('A')`)) === before);
      await p.ev(`${STAGE}.addEventListener('click', function stray() {}); true`);
      check('X4 the listener count detects one listener left on the stage', (await p.listeners(STAGE)) === c0.stage + 1);
      await p.ev(`FX.mount('A', 'deeper', { noArrival: true, modules: ['legend'] }); true`);
      await settle();
      const v1 = await p.ev(`FX.inst.A.view()`), l1 = await p.ev(`JSON.stringify(FX.inst.A.labels())`);
      check('D3 a remount reproduces the first mount\'s view and labels', near(v1.k, v0.k, 1e-12) && near(v1.x, v0.x, 1e-9) && near(v1.y, v0.y, 1e-9) && l1 === l0);
      await p.close();
    }

    /* ---------------------------------------------------------------- E -- */
    {
      const p = await page(b, base);
      const r = await p.ev(`(() => {
        const snap = () => H.snapshot('A'), base = snap(), out = {};
        const t = (k, f) => { out[k] = { code: H.code(f), untouched: snap() === base }; };
        const M = (o) => () => DIAGRAM_RADIAL.mount(Object.assign({ host: FX.host('A'), data: FX.DATA.base() }, o));
        t('module', M({ modules: ['inspector'] }));
        t('hook', M({ modules: ['legend'] }));
        t('hookShape', M({ modules: ['legend'], adapter: { legend: { headings: { state: 's', line: 'l' } } } }));
        t('theme', M({ adapter: { theme: 'own' } }));
        t('adapter', M({ adapter: { colors: {} } }));
        t('layout', M({ adapter: { layout: { allocation: 'sqrt' } } }));
        t('contract', M({ data: { root: { id: 'R', label: 'r' }, nodes: [{ id: 'n', label: { t: 1 } }] } }));
        t('option', M({ modules: 'legend' }));
        const fit = window.DIAGRAM_FIT; delete window.DIAGRAM_FIT; t('fit', M({})); window.DIAGRAM_FIT = fit;
        const ptr = window.DIAGRAM_POINTER; delete window.DIAGRAM_POINTER; t('pointer', M({})); window.DIAGRAM_POINTER = ptr;
        out.slot = { code: H.code(() => DIAGRAM_RADIAL.mount({ host: document.createElement('div'), data: FX.DATA.base() })) };
        const c = DIAGRAM_RADIAL.contract; delete DIAGRAM_RADIAL.contract; t('contractModule', M({})); DIAGRAM_RADIAL.contract = c;
        t('twiceListed', M({ modules: ['legend', 'legend'], adapter: { legend: { headings: { state: 's', line: 'l', shape: 'h' } } } }));
        t('announceKey', M({ adapter: { text: { announce: { selct: 'x' } } } }));
        t('controlKey', M({ adapter: { text: { controls: { zoomin: 'x' } } } }));
        t('headingKey', M({ modules: ['legend'], adapter: { legend: { headings: { state: 's', line: 'l', shape: 'h', extra: 'x' } } } }));
        t('layoutDate', M({ adapter: { layout: new Date(0) } }));
        t('labelsMap', M({ adapter: { labels: new Map() } }));
        DIAGRAM_RADIAL.modules.inspector = { mount() { throw new Error('planted module failure'); } };
        t('moduleThrows', M({ modules: ['inspector'], adapter: { inspector: { header: 1, sections: [] } } }));
        delete DIAGRAM_RADIAL.modules.inspector;
        const snapB = H.snapshot('B');
        out.legendSlot = { code: H.code(() => DIAGRAM_RADIAL.mount({ host: FX.host('B'), data: FX.DATA.base(), adapter: { legend: { headings: { state: 's', line: 'l', shape: 'h' } } }, modules: ['legend'] })), untouched: H.snapshot('B') === snapB };
        FX.mount('A', 'base'); out.twice = { code: H.code(M({})) };
        out.ignored = (() => { FX.inst.A.destroy(); return FX.mount('A', 'base', { adapter: { inspector: { header: 1 } } }).report().ignoredAdapterSections; })();
        return out; })()`);
      const want = { module: 'MODULE_MISSING', hook: 'HOOK_MISSING', hookShape: 'HOOK_MISSING', theme: 'MODULE_MISSING', adapter: 'ADAPTER',
                     layout: 'LAYOUT_OPTION', contract: 'NODE', option: 'MOUNT', fit: 'MODULE_MISSING', pointer: 'MODULE_MISSING',
                     contractModule: 'MODULE_MISSING', twiceListed: 'MOUNT', announceKey: 'ADAPTER', controlKey: 'ADAPTER',
                     headingKey: 'HOOK_MISSING', layoutDate: 'LAYOUT_OPTION', labelsMap: 'LABELS', moduleThrows: 'planted module failure',
                     legendSlot: 'SLOT' };
      for (const [k, code] of Object.entries(want))
        check(`E ${k}: fails as ${code} and leaves the host untouched`, r[k].code === code && r[k].untouched, J(r[k]));
      check('E a host with no stage slot fails as SLOT', r.slot.code === 'SLOT', J(r.slot));
      check('E a host that already carries an instance is refused', r.twice.code === 'HOST', J(r.twice));
      check('E an adapter section for an unlisted module is reported and ignored', J(r.ignored) === '["inspector"]', J(r.ignored));
      /* the order of the mount's refusals with two faults at once: data the contract refuses, beside an unknown module, a module listed
         twice, a listed module's hook missing, an unknown text key, or a theme owned with its module unlisted. The module, hook, adapter
         or text fault is reported, as it was before the data could be read early, and the data's own error only where nothing else is
         wrong; under Spectral State and under Criterion Assessment alike, each leaving the host as it was */
      const TWO = `(() => { if (FX.inst.A) { try { FX.inst.A.destroy(); } catch (e) {} FX.inst.A = null; }
        const snap = () => H.snapshot('A'), base = snap(), out = {};
        const bad = { spectral: () => { const d = FX.DATA.base(); d.nodes[0].label = { t: 1 }; return d; },
                      criterion: () => { const d = FX.G.facilities(FX.G.parks()), n = d.nodes.find((x) => x.assessment !== undefined); delete n.assessment; return d; } };
        const legend = { legend: { headings: { state: 's', line: 'l', shape: 'h' } } };
        const faults = { alone: [[], {}], unknownModule: [['bogus'], {}], twice: [['legend', 'legend'], legend], hook: [['legend'], {}],
                         textKey: [[], { text: { foo: 'x' } }], theme: [[], { theme: 'own' }] };
        for (const sys of Object.keys(bad)) for (const [k, [modules, adapter]] of Object.entries(faults)) {
          let got; try { DIAGRAM_RADIAL.mount({ host: FX.host('A'), data: bad[sys](), adapter: JSON.parse(JSON.stringify(adapter)), modules }); got = 'mounted'; }
          catch (e) { got = e.message; }
          out[sys + '.' + k] = [got, snap() === base]; }
        return out; })()`;
      const two = await p.ev(TWO);
      const ORDER = { unknownModule: 'radial mount MODULE_MISSING: bogus', twice: 'radial mount MOUNT: module listed twice: legend', hook: 'radial mount HOOK_MISSING: legend.headings',
                      textKey: 'radial mount ADAPTER: unknown text key foo', theme: 'radial mount MODULE_MISSING: theme (adapter.theme is "own")' };
      const ALONE = { spectral: /^radial contract NODE: node ".*"\.label must be a non-empty string, got an object$/, criterion: /^radial contract NODE_ASSIGNMENT: ".*": every leaf declares its assessment, one of favorable, caution, adverse, unassessed$/ };
      for (const sys of ['spectral', 'criterion']) {
        const off = Object.entries(ORDER).filter(([k, want]) => !(two[sys + '.' + k][0] === want && two[sys + '.' + k][1])).map(([k]) => [k, two[sys + '.' + k]]);
        check(`E order, ${sys === 'spectral' ? 'Spectral State' : 'Criterion Assessment'}: with data the contract refuses beside an unknown module, a module listed twice, a missing hook, an unknown text key or a theme owned without its module, the mount reports that fault in its own words, as before the data was read early; the data alone reports the contract's error; the host is left as it was each time`,
          off.length === 0 && ALONE[sys].test(two[sys + '.alone'][0]) && two[sys + '.alone'][1], J(off.length ? off : two[sys + '.alone']));
      }
      /* its control: an engine copy that throws the contract's error where it assembles the data, early, before the module checks, the
         order this restores; every two-fault mount then reports the data's error instead, under both systems; the original engine
         loaded back, the order holds again */
      const early = await p.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-engine.js')).text(),
          from = '    catch (e) { contractError = e; }\\n'; if (src.split(from).length !== 2) return null;
        let out; try { (0, eval)(src.replace(from, '    catch (e) { throw e; }\\n')); out = ${TWO}; } finally { (0, eval)(src); }
        return { planted: out, back: ${TWO} }; })()`);
      const contractFirst = !!early && ['spectral', 'criterion'].every((sys) => Object.keys(ORDER).every((k) => /^radial contract /.test(early.planted[sys + '.' + k][0])));
      const restored = !!early && ['spectral', 'criterion'].every((sys) => Object.entries(ORDER).every(([k, want]) => early.back[sys + '.' + k][0] === want));
      check('X E order control: an engine copy that throws the contract\'s error where it assembles the data fails E order for its reason: every two-fault mount, under both systems, reports the data\'s error instead of the module, hook, adapter or text fault; the original engine loaded back, the order holds again',
        contractFirst && restored, early ? J({ planted: early.planted['spectral.unknownModule'], back: early.back['spectral.unknownModule'] }) : 'the fault could not be planted: the engine text changed');
      await p.close();
    }

    /* ---------------------------------------------------------------- A -- */
    {
      const enc = encodeURIComponent('D-HG/1 #north');
      const p = await page(b, base, { hash: `#node=${enc}` });
      await p.ev(`FX.mount('A', 'specimen'); true`);
      const a = await p.ev(`({ sel: FX.inst.A.state().selection.locked, arrival: FX.inst.A.report().arrival })`);
      check('A1 a deep link with an encoded identifier selects that node on arrival', a.sel === 'D-HG/1 #north' && a.arrival.resolved, J(a));
      await p.ev(`location.hash = '#node=NOT-A-NODE'; true`); await new Promise((r) => setTimeout(r, 100));
      const u = await p.ev(`({ sel: FX.inst.A.state().selection.locked, arrival: FX.inst.A.report().arrival })`);
      check('A2 an unknown identifier is ignored and reported unresolved', u.sel === 'D-HG/1 #north' && u.arrival.resolved === false && u.arrival.id === 'NOT-A-NODE', J(u));
      await p.ev(`location.hash = '#node=VM-HG-245'; true`); await new Promise((r) => setTimeout(r, 100));
      check('A3 a later hash change selects again', (await p.ev(`FX.inst.A.state().selection.locked`)) === 'VM-HG-245');
      await p.close();
    }

    /* ---------------------------------------------------------------- V -- */
    {
      const p = await page(b, base, { width: 390, height: 844 });
      const r = await p.ev(`(() => { const i = FX.mount('A', 'specimen', { noArrival: true }); const before = JSON.stringify([i.labels(), i.state()]);
        const cfg = DIAGRAM_RADIAL.labels.configure(FX.G.ADAPTER.labels);
        const plate = DIAGRAM_RADIAL.labels.solve({ nodes: i.layout.nodes, view: { k: 1.1, x: 1920, y: 1440 }, W: 3840, H: 2880,
          tier: cfg.tiers[1], visible: () => true, shownCount: (n) => n.count || 0, held: null, bands: {},
          measure: (s) => s.length * 7, countText: (n) => DIAGRAM_RADIAL.labels.countText(cfg, n) });
        return { same: JSON.stringify([i.labels(), i.state()]) === before, plateHeld: plate.filter((e) => e.held).length,
                 screenDeferred: i.state().lod.deferred }; })()`);
      check('V1 a second label target is independent of the screen and leaves its labels and state untouched', r.same && r.plateHeld === 0, J(r));
      await p.size(1280, 800); await new Promise((res) => setTimeout(res, 150)); await p.frames();
      const z = await p.ev(`(() => { const i = FX.inst.A; i.select('K-LM-02'); i.frame('K-LM-02');
        const W = FX.stageRect('A').w, Hh = FX.stageRect('A').h, v = i.view();
        const shown = i.labels().filter((e) => e.show && e.name && i.layout.nodes.find((n) => n.id === e.id).kind === 'container');
        const offCanvas = shown.filter((e) => { const p = i.project(e.id); return p.x < 0 || p.x > W || p.y < 0 || p.y > Hh; }).length;
        return { tier: i.state().lod.tier, shown: shown.length, offCanvas, deferred: i.state().lod.deferred, k: v.k }; })()`);
      check('V2 a framed view shows no callout whose mark is off the canvas', z.offCanvas === 0 && z.deferred.offscreen > 0, J(z));
      await p.close();
    }

    /* ---------------------------------------------------------------- C -- */
    {
      /* the chrome module on host C: one window resized through its sizes, as a reader drags it */
      const CH = `window.HC = {
        inst() { return FX.inst.C; },
        el(s) { return FX.host('C').querySelector(s); },
        box(el) { if (!el || !el.getClientRects().length) return null; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return null;
                  const r = el.getBoundingClientRect(); return r.width && r.height ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; },
        boxes() { const o = {}; [['hud', '[data-radial-slot="hud"]'], ['legend', '[data-radial-slot="legend"]'], ['caption', '[data-radial-slot="caption"]'],
                                 ['triggers', '.radial-chrome-triggers']].forEach(([k, s]) => { const b = this.box(this.el(s)); if (b) o[k] = b; }); return o; },
        collisions() { const b = this.boxes(), k = Object.keys(b), out = [], cv = this.el('[data-radial-slot="canvas"]').getBoundingClientRect();
          k.forEach((n) => { const a = b[n]; if (a.l < cv.left - 0.5 || a.t < cv.top - 0.5 || a.r > cv.right + 0.5 || a.b > cv.bottom + 0.5) out.push(n + ' outside the canvas'); });
          for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const a = b[k[i]], c = b[k[j]];
            if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 0.5 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 0.5) out.push(k[i] + 'x' + k[j]); }
          return out; },
        triggers() { return Array.from(FX.host('C').querySelectorAll('.radial-chrome-trigger')).map((t) => ({ label: t.textContent.replace(/[^a-z]/g, ''),
          expanded: t.getAttribute('aria-expanded'), shown: !!this.box(t), truthful: (t.getAttribute('aria-expanded') === 'true') === !document.getElementById(t.getAttribute('aria-controls')).hidden })); },
        trigger(slot) { return FX.host('C').querySelector('.radial-chrome-trigger[aria-controls="' + this.el('[data-radial-slot="' + slot + '"]').id + '"]'); },
        snap() { const c = this.inst().state(); const cv = this.el('[data-radial-slot="canvas"]').getBoundingClientRect();
          return { w: innerWidth, h: innerHeight, canvas: [Math.round(cv.width), Math.round(cv.height)], chrome: c.chrome, view: c.view, overlays: c.overlays,
                   sel: c.selection.locked, collisions: this.collisions(), triggers: this.triggers(), clear: this.inst().report().fit.clear,
                   covered: this.inst().report().fit.covered, focus: document.activeElement ? (document.activeElement.getAttribute('data-radial-control') ||
                   document.activeElement.getAttribute('data-radial-slot') || (document.activeElement.classList.contains('radial-chrome-trigger') ? 'trigger:' + document.activeElement.textContent.replace(/[^a-z]/g, '') : document.activeElement.tagName)) : null }; },
        room() { const p = this.el('[data-radial-slot="legend"]'), h = this.box(this.el('[data-radial-slot="hud"]')), t = this.box(this.el('.radial-chrome-triggers')), b = this.box(p), cv = this.el('[data-radial-slot="canvas"]').getBoundingClientRect();
          const floor = Math.min(h ? h.t : 1e9, t ? t.t : 1e9); return { panel: b, floor, top: cv.top, scroll: p.scrollTop, scrolls: p.scrollHeight > p.clientHeight + 1 }; }
      };`;
      const settleC = async (p) => { await p.frames(); await p.ev('new Promise((r) => setTimeout(r, 120))'); await p.frames(); };
      const sizeC = async (p, w, h) => { await p.size(w, h); await settleC(p); return p.ev('HC.snap()'); };
      const openC = async (w, h, o = {}) => {
        const p = await page(b, base, Object.assign({ width: w, height: h }, o));
        await p.ev(CH);
        await p.ev(`FX.mode('chrome'); FX.mount('C', 'specimen', { noArrival: true, modules: ['legend', 'chrome'] }); true`);
        await p.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 150)))`);
        await settleC(p);
        return p;
      };

      /* C1-C3: the reported path. One window, wide, narrowed step by step to a phone width and widened again */
      const p = await openC(1600, 1000);
      const SEQ = [1600, 1440, 1280, 1180, 1080, 980, 900, 820, 768, 767, 700, 600, 520, 430, 390, 430, 600, 767, 768, 900, 1080, 1280, 1600];
      const seq = [];
      for (const w of SEQ) seq.push(await sizeC(p, w, 1000));
      measures.chrome = { sequence: seq.map((s) => ({ viewport: [s.w, s.h], canvas: s.canvas, arrangement: s.chrome.arrangement, open: s.chrome.open,
                                                      collisions: s.collisions, k: +s.view.k.toFixed(4), atFit: s.view.atFit })) };
      const flips = seq.map((s) => s.chrome.arrangement[0]).join('');
      check('C1 narrowing one window: no chrome box ever meets another (HUD, legend, caption, triggers) at any step, either way',
        seq.every((s) => s.collisions.length === 0), J(seq.filter((s) => s.collisions.length).map((s) => [s.w, s.collisions])));
      check('C1 wide while the panels fit beside each other, compact once they do not, and wide again on the way back', /^w+c+w+$/.test(flips) &&
        seq.every((s) => s.chrome.arrangement === 'wide' ? s.triggers.every((t) => !t.shown) && s.chrome.open === null
                                                      : s.triggers.every((t) => t.shown && t.expanded === 'false' && t.truthful)), flips);
      check('C2 entering compact closes the wide default: no panel is left open over the narrowed map', seq.filter((s) => s.chrome.arrangement === 'compact').every((s) => s.chrome.open === null && s.overlays.length === 0));
      check('C3 at Fit, each size refits the drawing with nothing reserved for a closed panel, and its report is clear',
        seq.every((s) => s.view.atFit && s.clear), J(seq.filter((s) => !s.clear).map((s) => s.w)));
      const arrived = seq[SEQ.indexOf(700)];
      await p.close();
      const f = await openC(700, 1000);
      const fresh = await f.ev('HC.snap()');
      check('C3 a fresh compact load and a resize arrival at the same size agree: arrangement, panels and view',
        fresh.chrome.arrangement === arrived.chrome.arrangement && fresh.chrome.open === arrived.chrome.open && near(fresh.view.k, arrived.view.k, 1e-9) &&
        near(fresh.view.x, arrived.view.x, 1e-6) && near(fresh.view.y, arrived.view.y, 1e-6), J([fresh.chrome, fresh.view.k, arrived.view.k]));
      await f.close();

      /* C4: the wide rule is measured, not a width: a wide but short window is compact */
      const s4 = await openC(1600, 1000);
      const tall = await s4.ev('HC.snap()');
      const capH = await s4.ev(`HC.el('[data-radial-slot="caption"]').getBoundingClientRect().height`);
      const short = await sizeC(s4, 1600, Math.floor(capH * 3) - 2);
      check('C4 a wide but short window is compact: the caption would take more than a third of the height', tall.chrome.arrangement === 'wide' &&
        short.chrome.arrangement === 'compact' && short.w === 1600, J({ capH, h: short.h, chrome: short.chrome }));
      await s4.close();

      /* C5-C11: a reader's panel, in compact, on a canvas short enough that the legend scrolls */
      const q = await openC(700, 520);
      await q.ev(`FX.inst.C.select(FX.inst.C.layout.nodes[1].id); true`); await settleC(q);
      let t = await q.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await q.click(t.x, t.y); await settleC(q);
      let s = await q.ev('HC.snap()'), rm = await q.ev('HC.room()');
      check('C5 a reader opens the legend: one panel open, its trigger says so, and the selection is kept',
        s.chrome.open === 'legend' && s.triggers.find((x) => x.label === 'legend').expanded === 'true' && s.triggers.every((x) => x.truthful) && s.sel === (await q.ev('FX.inst.C.layout.nodes[1].id')), J(s.chrome));
      check('C5 the open panel stands above the control area and inside the canvas, scrolls, and meets no other box',
        !!rm.panel && s.collisions.length === 0 && rm.panel.b <= rm.floor - 8 + 1 && rm.panel.t >= rm.top + 18 - 1 && rm.scrolls, J({ rm, col: s.collisions }));
      check('C11 an automatic refit with a panel open reports it as covering, not clear', await q.ev(`(() => { FX.inst.C.fit('module'); const f = FX.inst.C.report().fit; return f.covered.includes('legend') && !f.clear; })()`));
      t = await q.ev(`(() => { const r = HC.trigger('caption').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await q.click(t.x, t.y); await settleC(q);
      s = await q.ev('HC.snap()');
      check('C6 opening the caption closes the legend: at most one panel is open', s.chrome.open === 'caption' && s.triggers.every((x) => x.truthful) && s.overlays.join() === 'caption', J(s.chrome));
      await q.click(t.x, t.y); await settleC(q);
      t = await q.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await q.click(t.x, t.y); await settleC(q);
      const sc = await q.ev(`(() => { const p = HC.el('[data-radial-slot="legend"]'); p.scrollTop = Math.floor((p.scrollHeight - p.clientHeight) / 2); return p.scrollTop; })()`);
      const kept = [];
      for (const w of [600, 520]) { const x = await sizeC(q, w, 520); kept.push({ w, open: x.chrome.open, scroll: (await q.ev('HC.room()')).scroll, col: x.collisions }); }
      check('C7 a resize that stays compact keeps the reader\'s open panel and its scroll position, re-bounded', sc > 0 && kept.every((k) => k.open === 'legend' && k.scroll === sc && k.col.length === 0), J({ sc, kept }));
      /* C8: too little room sets the panel aside and stops offering the triggers; the room returning restores it */
      await q.ev(`HC.el('[data-radial-slot="legend"]').focus(); true`);
      const a1 = await sizeC(q, 520, 190);
      check('C8 too little room for a panel sets it aside and withdraws the triggers from display and the tab order; focus goes to the HUD\'s Fit control',
        a1.chrome.open === null && a1.chrome.setAside === 'legend' && !a1.chrome.offered && a1.triggers.every((x) => !x.shown) && a1.focus === 'fit', J(a1));
      const a2 = await sizeC(q, 520, 520);
      check('C8 when the room returns, the set-aside panel reopens by itself', a2.chrome.open === 'legend' && a2.chrome.offered && a2.chrome.setAside === null, J(a2.chrome));
      /* C9: a reader action forgets the set-aside panel */
      await sizeC(q, 520, 190);
      await q.ev(`FX.host('C').querySelector('[data-radial-slot="stage"]').focus(); true`);
      await q.key('ArrowDown'); await q.key('Enter'); await settleC(q);
      const a3 = await sizeC(q, 520, 520);
      check('C9 a reader\'s selection forgets the set-aside panel: the room returning does not reopen it', a3.chrome.open === null && a3.chrome.setAside === null, J(a3.chrome));
      /* C10: Escape peels the open panel before the selection, and focus returns to its trigger */
      t = await q.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await q.click(t.x, t.y); await settleC(q);
      await q.ev(`HC.el('[data-radial-slot="legend"]').focus(); true`);
      const selBefore = (await q.ev('HC.snap()')).sel;
      await q.key('Escape'); await settleC(q);
      const e1 = await q.ev('HC.snap()');
      check('C10 Escape in the open panel closes it, keeps the selection, and returns focus to its trigger', e1.chrome.open === null && e1.sel === selBefore && selBefore !== null && e1.focus === 'trigger:legend', J(e1));
      await q.key('Escape'); await settleC(q);
      check('C10 the next Escape clears the selection', (await q.ev('HC.snap()')).sel === null);
      /* C11: an explicit Fit closes the panel that covers the drawing, through the module */
      await q.click(t.x, t.y); await settleC(q);
      const fitB = await q.ev(`(() => { const r = HC.el('[data-radial-control="fit"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await q.click(fitB.x, fitB.y); await settleC(q);
      const e2 = await q.ev('HC.snap()');
      check('C11 an explicit Fit closes the covering panel through the chrome module and reports clear, cause explicit',
        e2.chrome.open === null && e2.triggers.every((x) => x.truthful) && e2.view.fitCause === 'explicit' && e2.clear && e2.covered.length === 0, J(e2));
      await q.close();

      /* C12: a reader's own view and selection survive the arrangement changing under them */
      const m = await openC(1600, 1000);
      await m.ev(`FX.inst.C.select(FX.inst.C.layout.nodes[3].id); true`);
      const sr = await m.ev(`FX.stageRect('C')`);
      await m.wheel(sr.x + sr.w / 2, sr.y + sr.h / 2, 0, -200);
      await m.drag(sr.x + 400, sr.y + 300, sr.x + 460, sr.y + 340);
      const v0 = (await m.ev('HC.snap()')).view;
      const m1 = await sizeC(m, 700, 1000);
      const m2 = await sizeC(m, 1600, 1000);
      check('C12 away from the Fit, crossing wide to compact and back keeps the reader\'s zoom and the selection; the view is not reset',
        !v0.atFit && m1.chrome.arrangement === 'compact' && m2.chrome.arrangement === 'wide' && !m1.view.atFit && !m2.view.atFit &&
        near(m1.view.k, v0.k, 1e-9) && near(m2.view.k, v0.k, 1e-9) && m1.sel !== null && m2.sel === m1.sel, J({ v0, m1: m1.view, m2: m2.view }));
      /* C14: from compact back to wide, a focused trigger hands focus to its panel, now shown */
      await sizeC(m, 700, 1000);
      await m.ev(`HC.trigger('legend').focus(); true`);
      const w14 = await sizeC(m, 1600, 1000);
      check('C14 compact to wide shows every panel again; focus on a trigger the wide arrangement hides moves into its panel',
        w14.chrome.arrangement === 'wide' && w14.chrome.open === null && w14.focus === 'legend', J({ chrome: w14.chrome, focus: w14.focus }));
      await m.close();

      /* C15: a canvas too small for any panel offers none, rather than a strip */
      const x = await openC(320, 170);
      const xs = await x.ev('HC.snap()');
      check('C15 at an extreme size the panels yield on purpose: not offered, no trigger shown, no strip, nothing open',
        xs.chrome.arrangement === 'compact' && !xs.chrome.offered && xs.triggers.every((tt) => !tt.shown) && xs.chrome.open === null && xs.collisions.length === 0, J(xs));
      await x.close();

      /* C16: a phone turned between portrait and landscape (touch) */
      const ph = await openC(390, 844, { touch: true });
      t = await ph.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await ph.tap(t.x, t.y); await settleC(ph);
      const r0 = await ph.ev('HC.snap()');
      const r1 = await sizeC(ph, 844, 390);
      const r2 = await sizeC(ph, 390, 844);
      check('C16 a phone turned to landscape and back keeps the tapped legend open and bounded, with no box meeting another',
        r0.chrome.open === 'legend' && r1.chrome.open === 'legend' && r2.chrome.open === 'legend' && [r0, r1, r2].every((z) => z.collisions.length === 0 && z.chrome.arrangement === 'compact'),
        J([r0, r1, r2].map((z) => [z.w, z.h, z.chrome, z.collisions])));
      measures.chrome.rotation = [r0, r1, r2].map((z) => ({ viewport: [z.w, z.h], canvas: z.canvas, chrome: z.chrome }));
      await ph.close();

      /* C17: both themes resolve the triggers and panels from the tokens */
      const themes = {};
      for (const scheme of ['light', 'dark']) {
        const d = await openC(700, 1000, { scheme });
        themes[scheme] = await d.ev(`(() => { const t = HC.trigger('legend'), p = HC.el('[data-radial-slot="legend"]'); const ct = getComputedStyle(t), cp = getComputedStyle(p);
          return { bg: ct.backgroundColor, fg: ct.color, panel: cp.backgroundColor }; })()`);
        await d.close();
      }
      check('C17 the triggers and panels take their colors from the theme in force', themes.light.bg !== themes.dark.bg && themes.light.fg !== themes.dark.fg && themes.light.panel !== themes.dark.panel, J(themes));

      /* C18: teardown and remount */
      const dd = await page(b, base, { width: 700, height: 1000 });
      await dd.ev(CH);
      await dd.ev(`FX.mode('chrome'); true`);
      const pre = await dd.ev(`FX.host('C').outerHTML`);
      await dd.ev(`FX.mount('C', 'specimen', { noArrival: true, modules: ['legend', 'chrome'] }); true`); await settleC(dd);
      const st0 = (await dd.ev('HC.snap()')).chrome, k0 = (await dd.ev('HC.snap()')).view.k;
      t = await dd.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await dd.click(t.x, t.y); await settleC(dd);
      await dd.ev(`FX.inst.C.destroy(); true`);
      const post = await dd.ev(`FX.host('C').outerHTML`);
      const at = (() => { let i = 0; while (i < pre.length && pre[i] === post[i]) i++; return i; })();
      check('C18 destroy leaves the chrome host exactly as it was: triggers removed, every attribute and style restored', post === pre,
        post === pre ? '' : `${pre.length} -> ${post.length} bytes at ${J(post.slice(Math.max(0, at - 60), at + 40))}`);
      await dd.ev(`FX.mount('C', 'specimen', { noArrival: true, modules: ['legend', 'chrome'] }); true`); await settleC(dd);
      const st1 = (await dd.ev('HC.snap()')).chrome, k1 = (await dd.ev('HC.snap()')).view.k;
      check('C18 a remount reproduces the arrangement, the closed panels and the view', J(st1) === J(st0) && near(k1, k0, 1e-12), J([st0, st1]));
      /* C19: chrome configuration errors render nothing and leave the host untouched */
      await dd.ev(`FX.inst.C.destroy(); true`);
      const errs = await dd.ev(`(() => { const base = JSON.parse(JSON.stringify(FX.G.ADAPTER)); const out = {};
        const tryMount = (h, ad, mods) => { const before = FX.host(h).outerHTML; const c = H.code(() => DIAGRAM_RADIAL.mount({ host: FX.host(h), data: FX.DATA.base(), adapter: ad, modules: mods }));
          return { code: c, untouched: FX.host(h).outerHTML === before }; };
        const noPanels = Object.assign({}, base, { chrome: {} }); out.noPanels = tryMount('C', noPanels, ['legend', 'chrome']);
        const badSlot = Object.assign({}, base, { chrome: { panels: [{ slot: 'inspector', trigger: 'x' }] } }); out.badSlot = tryMount('C', badSlot, ['legend', 'chrome']);
        const twice = Object.assign({}, base, { chrome: { panels: [{ slot: 'legend', trigger: 'a' }, { slot: 'legend', trigger: 'b' }] } }); out.twice = tryMount('C', twice, ['legend', 'chrome']);
        const empty = Object.assign({}, base, { chrome: { panels: [{ slot: 'legend', trigger: ' ' }] } }); out.empty = tryMount('C', empty, ['legend', 'chrome']);
        const noSlot = { chrome: { panels: [{ slot: 'caption', trigger: 'x' }] } }; out.noSlot = tryMount('B', noSlot, ['chrome']);
        return out; })()`);
      const want = { noPanels: 'HOOK_MISSING', badSlot: 'HOOK_MISSING', twice: 'HOOK_MISSING', empty: 'HOOK_MISSING', noSlot: 'SLOT' };
      check('C19 a malformed chrome section, or a declared panel the host lacks, fails closed with its code and leaves the host untouched',
        Object.keys(want).every((k) => errs[k].code === want[k] && errs[k].untouched), J(errs));
      /* X7: the collision measure fails for its intended reason: the same panels without the chrome module collide */
      await dd.ev(`FX.mount('C', 'specimen', { noArrival: true, modules: ['legend'] }); true`); await settleC(dd);
      const x7 = await sizeC(dd, 820, 1000);
      check('X7 the collision measure detects panels the chrome does not coordinate meeting at 820 wide', x7.collisions.length > 0, J(x7.collisions));
      await dd.close();

      /* C21-C26: the failure classes an internal challenge found, each held by a check */
      {
        const AD = `{ chrome: { panels: [{ slot: 'caption', trigger: 'about' }, { slot: 'legend', trigger: 'legend' }] }, legend: { headings: { state: 's', line: 'l', shape: 'h' } } }`;
        const loopRun = async (shape, w, h) => {
          const lp = await page(b, base, { width: w, height: h });
          await lp.ev(CH);
          await lp.ev(`(() => { FX.mode('chrome'); window.ROERR = 0; window.addEventListener('error', (e) => { if (/ResizeObserver/.test(e.message)) ROERR++; });
            FX.mount('C', ${J(shape)}, { noArrival: true, modules: ['legend', 'chrome'], adapter: ${AD} }); return true; })()`);
          await lp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 500)))`);
          const r = await lp.ev(`new Promise((res) => { let flips = 0, fits = 0; ROERR = 0;
            new MutationObserver((m) => { flips += m.length; }).observe(HC.el('[data-radial-slot="canvas"]'), { attributes: true, attributeFilter: ['data-radial-chrome-row', 'data-radial-chrome'] });
            FX.inst.C.on('fit', () => fits++);
            setTimeout(() => res({ flips, fits, roErrors: ROERR, row: HC.el('[data-radial-slot="canvas"]').getAttribute('data-radial-chrome-row'), k: FX.inst.C.view().k }), 1500); })`);
          await lp.close();
          return r;
        };
        const l1 = await loopRun('chain', 488, 1024), l2 = await loopRun('flat', 640, 600);
        check('C21 a Fit whose scale straddles a tier settles: no arrangement or row flips, no refit, no ResizeObserver loop, for 1.5 s',
          [l1, l2].every((x) => x.flips === 0 && x.fits === 0 && x.roErrors === 0), J({ chain488: l1, flat640: l2 }));

        const sel22 = [];
        for (const w of [1000, 1100]) {
          const sp = await openC(w, 800);
          const s0 = await sp.ev('HC.snap()');
          const longest = await sp.ev(`(() => { const ns = FX.inst.C.layout.nodes.filter((n) => n.depth === 1); ns.sort((a, b) => b.label.length - a.label.length); return ns[0].id; })()`);
          const at = await sp.ev(`FX.at('C', ${J(longest)})`);
          await sp.click(at.x, at.y); await settleC(sp);
          const s1 = await sp.ev('HC.snap()');
          sel22.push({ w, before: s0.chrome.arrangement, after: s1.chrome.arrangement, sel: s1.sel === longest, col: s1.collisions });
          await sp.close();
        }
        check('C22 a reader\'s selection, with the longest label, never changes the arrangement: the HUD at its widest is already reserved',
          sel22.every((x) => x.sel && x.before === x.after && x.col.length === 0) && sel22.some((x) => x.before === 'wide'), J(sel22));

        const ep = await openC(700, 520);
        t = await ep.ev(`(() => { const r = HC.trigger('legend').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        await ep.click(t.x, t.y); await settleC(ep);
        const e0 = await sizeC(ep, 700, 150);
        await ep.key('Escape'); await settleC(ep);
        const e1 = await sizeC(ep, 700, 520);
        check('C23 Escape while a panel is set aside forgets it: the room returning does not reopen it',
          e0.chrome.setAside === 'legend' && e0.focus === 'fit' && e1.chrome.open === null && e1.chrome.setAside === null, J({ aside: e0.chrome, after: e1.chrome }));
        await ep.close();

        const hp = await openC(1600, 1000);
        const strips = [];
        for (const hh of [140, 150, 160, 170, 180, 190, 200, 220, 240]) {
          const z = await sizeC(hp, 1600, hh);
          const lg = await hp.ev(`(() => { const p = HC.el('[data-radial-slot="legend"]'); return { box: p.clientHeight, content: p.scrollHeight }; })()`);
          strips.push({ h: hh, arrangement: z.chrome.arrangement, box: lg.box, content: lg.content });
        }
        check('C24 on a short, wide canvas the legend stays in its corner only while 72px of it can be read; otherwise the arrangement is compact',
          strips.every((x) => x.arrangement === 'compact' || x.box >= Math.min(72, x.content)) && strips.some((x) => x.arrangement === 'compact'), J(strips));
        await hp.close();

        const fp = await openC(1600, 1000);
        await fp.ev(`(() => { window.FOCUSES = []; FX.host('C').addEventListener('focusin', (e) => FOCUSES.push(e.target.getAttribute('data-radial-control') || e.target.getAttribute('data-radial-slot') ||
          (e.target.classList.contains('radial-chrome-trigger') ? 'trigger:' + e.target.textContent.replace(/[^a-z]/g, '') : e.target.tagName))); HC.el('[data-radial-slot="legend"]').focus(); return true; })()`);
        const f1 = await sizeC(fp, 700, 1000);
        const seqF = await fp.ev('FOCUSES');
        check('C25 a panel holding focus as the arrangement turns compact hands focus straight to its trigger, through nothing else',
          f1.focus === 'trigger:legend' && J(seqF) === J(['legend', 'trigger:legend']), J(seqF));
        await fp.close();

        const cp = await openC(1500, 1000);
        await cp.ev(`(() => { window.FITC = []; FX.inst.C.on('fit', (e) => FITC.push(e.cause)); return true; })()`);
        const c1 = await sizeC(cp, 700, 1000);
        const causes = await cp.ev('FITC');
        check('C26 a resize at the Fit refits with the cause resize, however many times the chrome needs',
          causes.length > 0 && causes.every((x) => x === 'resize') && c1.view.fitCause === 'resize' && c1.chrome.arrangement === 'compact', J({ causes, last: c1.view.fitCause }));
        await cp.close();
      }

      /* C20: the shells themselves, opened directly as generated: the reference specimen, the synthetic
         composition, the facilities composition, the step-free-access composition, the works-plan
         composition and the two RM-EXP-016 expressions, each with the complete module stack it lists
         (the works plan's has no export) */
      for (const [label, file] of [['the reference shell', 'diagram-interactive-radial.html'], ['the synthetic shell', 'diagram-interactive-radial.neutral.html'],
                                   ['the facilities shell', 'diagram-interactive-radial.facilities.html'], ['the step-free-access shell', 'diagram-interactive-radial.access.html'],
                                   ['the works-plan shell', 'diagram-interactive-radial.review.html'],
                                   ['the RM-EXP-016 observed-nesting shell', 'diagram-interactive-radial.rm-exp-016-nesting.html'],
                                   ['the RM-EXP-016 coverage shell', 'diagram-interactive-radial.rm-exp-016-coverage.html']]) {
        const sh = await open(b, `${base}/patterns/_preview/${file}`, { width: 1600, height: 1000, ready: false });
        await sh.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const shellAt = async (w, h) => { await sh.size(w, h); await sh.frames(); await sh.ev('new Promise((r) => setTimeout(r, 120))');
          return sh.ev(`(() => { const s = RADIAL_MAP.state(); return { arrangement: s.chrome.arrangement, open: s.chrome.open, clear: RADIAL_MAP.report().fit.clear }; })()`); };
        const sh1 = await shellAt(1600, 1000), sh2 = await shellAt(820, 1000), sh3 = await shellAt(390, 844), sh4 = await shellAt(1600, 1000);
        check(`C20 ${label} lists the chrome: wide, compact with its panels closed as the window narrows, wide again; no error`,
          sh1.arrangement === 'wide' && sh2.arrangement === 'compact' && sh2.open === null && sh3.arrangement === 'compact' && sh4.arrangement === 'wide' &&
          [sh1, sh2, sh3, sh4].every((z) => z.clear) && sh.errors.length === 0, J([sh1, sh2, sh3, sh4, sh.errors]));
        await sh.close();
      }

      /* C46: a mouse drag across the drawing pans it and starts no native text selection in its names.
         Thirty-five drags, each from a point of a 7 x 5 grid over the canvas at the Fit (Fit clicked by
         script first), 160px right and 60px down. Whether a drag would select depends on where it starts:
         before the drawing refused selection, some starts on each shell selected names and most did not
         (X15 holds that, and that the text selected lies in the drawing). On the synthetic shell and the
         RM-EXP-016 nesting shell. The caption, shown at this size, beside the drawing and not inside it:
         a drag over it selects text, and that text lies in the caption */
      const DRAGSEL = `window.DRAGSEL = {
        sel() { return String(window.getSelection()).length; },
        where() { const s = window.getSelection(); if (!s.rangeCount || !String(s).length) return 'none';
          const at = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); if (!e) return 'other';
            return e.closest('.radial-svg') ? 'drawing' : e.closest('[data-radial-slot="caption"]') ? 'caption' : 'other'; };
          const a = at(s.anchorNode), f = at(s.focusNode); return a === f ? a : a + '|' + f; },
        clear() { window.getSelection().removeAllRanges(); return 0; },
        view() { const v = RADIAL_MAP.view(); return [v.k, v.x, v.y]; },
        fit() { document.querySelector('[data-radial-control="fit"]').click(); return 0; },
        caption() { const c = document.querySelector('[data-radial-slot="caption"]'), r = c.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, !c.closest('[hidden]') && r.width > 0 && r.height > 0]; } }; true`;
      const dragSel = async (sh) => {
        await sh.ev(DRAGSEL);
        const out = { drags: 0, selecting: [], unpanned: [] };
        for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 7; gx++) {
          const x0 = 200 + gx * 110, y0 = 140 + gy * 100;
          await sh.ev('DRAGSEL.fit()'); await sh.frames(); await sh.ev('new Promise((r) => setTimeout(r, 100))');
          await sh.ev('DRAGSEL.clear()'); const v0 = await sh.ev('DRAGSEL.view()');
          await sh.drag(x0, y0, x0 + 160, y0 + 60, 16);
          const n = await sh.ev('DRAGSEL.sel()'); out.drags++;
          if (n > 0) out.selecting.push([x0, y0, n, await sh.ev('DRAGSEL.where()')]);
          if (J(v0) === J(await sh.ev('DRAGSEL.view()'))) out.unpanned.push([x0, y0]);
        }
        const c = await sh.ev('DRAGSEL.caption()');
        await sh.ev('DRAGSEL.clear()'); await sh.drag(c[0] + 12, c[1] + 10, c[2] - 12, c[3] - 8, 20);
        out.prose = await sh.ev('DRAGSEL.sel()'); out.proseWhere = await sh.ev('DRAGSEL.where()'); out.captionShown = c[4];
        out.userSelect = await sh.ev(`getComputedStyle(document.querySelector('.radial-svg')).userSelect`);
        return out;
      };
      const SEL_CASES = [['the synthetic shell', 'diagram-interactive-radial.neutral.html'], ['the RM-EXP-016 nesting shell', 'diagram-interactive-radial.rm-exp-016-nesting.html']];
      for (const [label, file] of SEL_CASES) {
        const sh = await open(b, `${base}/patterns/_preview/${file}`, { width: 1280, height: 800, ready: false });
        await sh.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const r = await dragSel(sh);
        check(`C46 ${label}: 35 mouse drags across the drawing each pan it and select no text; the caption's prose still selects; no error`,
          r.userSelect === 'none' && r.drags === 35 && r.selecting.length === 0 && r.unpanned.length === 0 && r.captionShown === true && r.prose > 0 && r.proseWhere === 'caption' && sh.errors.length === 0, J([r, sh.errors]));
        await sh.close();
      }

      /* C27-C30: a keyed system's legend, on the facilities shell (Criterion Assessment), its key part of
         reading the map's color. One window swept through the compact sizes, as C1 sweeps its widths. At
         each, the legend's trigger is offered and a real press opens it, with every word row and every
         declaration scrolled whole into the panel and the canvas, drawn on top. Then a selection opens the
         inspector's sheet, and a real press on the legend's trigger folds the sheet to its pill, which can
         leave the panels' own room below 72px: the legend stays open there through the next measure, not
         set aside, and as readable. Below 72px of canvas above the controls every trigger is withdrawn, as
         on the legacy shells (C8, C15), so none is left that opens nothing */
      const FAC = 'diagram-interactive-radial.facilities.html';
      const KL = `window.KL = {
        legend() { return document.querySelector('[data-radial-slot="legend"]'); },
        trigger() { return Array.from(document.querySelectorAll('.radial-chrome-trigger')).find((t) => t.getAttribute('aria-controls') === this.legend().id); },
        at() { const t = this.trigger(); if (!t || !t.getClientRects().length) return null; const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          return { x, y, hit: t.contains(document.elementFromPoint(x, y)) }; },
        snap() { const s = RADIAL_MAP.state(), lg = this.legend();
          return { chrome: s.chrome, sheet: s.inspector.expanded, sel: s.selection.locked, expanded: this.trigger().getAttribute('aria-expanded'),
                   shown: Array.from(document.querySelectorAll('.radial-chrome-trigger')).filter((t) => t.getClientRects().length > 0).length,
                   row: document.querySelector('.radial-chrome-triggers').hidden, open: !lg.hidden && lg.getClientRects().length > 0 }; },
        /* each word row and declaration scrolled to the top of the open panel: whole inside its box and the canvas, and on top there */
        rows() { const lg = this.legend(), cv = document.querySelector('[data-radial-slot="canvas"]').getBoundingClientRect();
          if (lg.hidden || !lg.getClientRects().length) return null;
          const items = Array.from(lg.querySelectorAll('.radial-legend-row')).filter((r) => r.querySelector('.radial-legend-sw') || r.classList.contains('radial-legend-decl'));
          return { box: lg.clientHeight, rows: items.map((r) => {
            lg.scrollTop += r.getBoundingClientRect().top - (lg.getBoundingClientRect().top + lg.clientTop);
            const a = lg.getBoundingClientRect(), b = r.getBoundingClientRect(), top = a.top + lg.clientTop, bottom = top + lg.clientHeight, y = (b.top + b.bottom) / 2;
            const word = r.classList.contains('radial-legend-decl') ? r.querySelector('.radial-legend-sub') : r.querySelector('.radial-legend-lbl');
            return { k: word.textContent, h: Math.round(b.height),
                     whole: b.top >= top - 0.5 && b.bottom <= bottom + 0.5 && b.left >= a.left - 0.5 && b.right <= a.right + 0.5,
                     canvas: b.top >= cv.top - 0.5 && b.bottom <= cv.bottom + 0.5 && b.left >= cv.left - 0.5 && b.right <= cv.right + 0.5,
                     onTop: [b.left + 4, (b.left + b.right) / 2, b.right - 4].every((x) => lg.contains(document.elementFromPoint(x, y))) }; }) }; }
      };`;
      const KEYED_ROWS = J(['Favorable', 'Caution', 'Adverse', 'Criterion', 'Direction', 'Scope', 'Basis', 'Rule']);
      const ASSESSED = `RADIAL_MAP.layout.nodes.find((n) => n.kind === 'leaf' && ['favorable', 'caution', 'adverse'].indexOf(n.state) >= 0).id`;
      /* `want` names the rows the open legend must show, and `pick` an expression naming a leaf whose selection opens the sheet */
      const keyedSweep = async (kp, want = KEYED_ROWS, pick = ASSESSED) => {
        const press = async () => { const t = await kp.ev('KL.at()'); if (t) await kp.click(t.x, t.y); await settleC(kp); return t; };
        const rows = [], short = [];
        for (const [w, h] of [[1024, 768], [390, 844], [393, 666], [844, 390], [568, 320]]) {
          await kp.size(w, h); await settleC(kp);
          const s0 = await kp.ev('KL.snap()'), t1 = await press(), s1 = await kp.ev('KL.snap()'), r1 = await kp.ev('KL.rows()');
          await press();                                                   /* closed by its trigger */
          await kp.ev(`RADIAL_MAP.select(${pick}); true`); await settleC(kp);
          const s2 = await kp.ev('KL.snap()'), t3 = await press();
          await kp.size(w, h + 1); await settleC(kp); await kp.size(w, h); await settleC(kp);   /* the next measure */
          const s3 = await kp.ev('KL.snap()'), r3 = await kp.ev('KL.rows()');
          if (s3.open && (await kp.ev('KL.at()'))) await press();
          await kp.ev('RADIAL_MAP.select(null); true'); await settleC(kp);
          rows.push({ w, h, s0, t1, s1, r1, s2, t3, s3, r3 });
        }
        for (const [w, h] of [[520, 190], [320, 170]]) {
          await kp.size(w, h); await settleC(kp);
          const a = await kp.ev('KL.snap()');
          await kp.ev(`RADIAL_MAP.select(${pick}); true`); await settleC(kp);
          const z = await kp.ev('KL.snap()');
          await kp.ev('RADIAL_MAP.select(null); true'); await settleC(kp);
          short.push({ w, h, a, z });
        }
        const readable = (r) => !!r && r.box >= 72 && J(r.rows.map((x) => x.k)) === want && r.rows.every((x) => x.whole && x.canvas && x.onTop);
        const unread = (r) => r ? { box: r.box, rows: r.rows.filter((x) => !(x.whole && x.canvas && x.onTop)) } : null;
        const c27 = [], c28 = [], c29 = [];
        rows.forEach((x) => {
          const at = x.w + 'x' + x.h;
          if (!(x.s0.chrome.arrangement === 'compact' && x.s0.chrome.open === null && x.t1 && x.t1.hit && x.s1.chrome.open === 'legend' && x.s1.expanded === 'true' && x.s1.open && readable(x.r1)))
            c27.push([at, { s0: x.s0.chrome, press: x.t1, open: x.s1.chrome.open, expanded: x.s1.expanded, shown: x.s1.open, read: unread(x.r1) }]);
          if (!(x.s2.sheet === true && x.s2.chrome.open === null && x.t3 && x.t3.hit && x.s3.chrome.open === 'legend' && x.s3.chrome.setAside === null && x.s3.open && x.s3.sheet === false && readable(x.r3)))
            c29.push([at, { sheet: x.s2.sheet, press: x.t3, open: x.s3.chrome.open, setAside: x.s3.chrome.setAside, offered: x.s3.chrome.offered, shown: x.s3.open, folded: x.s3.sheet === false, read: unread(x.r3) }]);
        });
        short.forEach((x) => [['nothing selected', x.a], ['a selection', x.z]].forEach(([k, s]) => {
          if (!(s.chrome.arrangement === 'compact' && s.chrome.offered === false && s.shown === 0 && s.row === true && s.chrome.open === null && !s.open))
            c28.push([x.w + 'x' + x.h + ', ' + k, s]);
        }));
        /* the pill leaves the panels' own room below 72px at one size at least, or the trap is not set */
        const tight = rows.filter((x) => x.s3.chrome.offered === false).map((x) => x.w + 'x' + x.h);
        return { c27: { ok: c27.length === 0, fails: c27 }, c28: { ok: c28.length === 0, fails: c28 }, c29: { ok: c29.length === 0 && tight.length > 0, fails: c29, tight },
                 table: rows.map((x) => ({ viewport: [x.w, x.h], box: x.r1 && x.r1.box, trapBox: x.r3 && x.r3.box, panelsOffered: x.s3.chrome.offered })) };
      };
      {
        const kp = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        await kp.ev(KL); await settleC(kp);
        const k = await keyedSweep(kp);
        measures.keyedLegend = k.table;
        check('C27 the facilities shell, keyed, at 1024x768, 390x844, 393x666, 844x390 and 568x320: the legend\'s trigger is offered, a real press opens the legend, and each of its three word rows and five declarations scrolls whole into the panel and the canvas, on top',
          k.c27.ok, J(k.c27.fails).slice(0, 400));
        check('C28 the facilities shell at 520x190 and 320x170, with nothing selected and with a selection: every trigger is withdrawn, the trigger row hidden and nothing open, so no trigger is left that opens nothing',
          k.c28.ok, J(k.c28.fails).slice(0, 400));
        check('C29 the facilities shell at the same compact sizes, with a selection that opens the inspector\'s sheet: a real press on the legend\'s trigger folds the sheet to its pill and opens the legend, which stays open through the next measure, not set aside, and as readable, where the pill leaves the panels\' own room below 72px included',
          k.c29.ok, J({ tight: k.c29.tight, fails: k.c29.fails }).slice(0, 400));
        check('C30 no uncaught error on the facilities shell through the sweep', kp.errors.length === 0, kp.errors.join(' | '));
        await kp.close();
      }
      /* C31: the legend set aside and restored, on the first settled measure. At 568x320 the inspector's pill
         leaves the panels' own room below 72px, so the open legend takes the room from the canvas top. The
         window shrinks until no panel can be read, which sets it aside, then returns: the legend reopens
         with that same room on the measure that restores it, with the camera away from the Fit so no refit
         brings a second one */
      const restoredKey = async (kp) => {
        const press = async () => { const t = await kp.ev('KL.at()'); if (t) await kp.click(t.x, t.y); await settleC(kp); return t; };
        await kp.size(568, 320); await settleC(kp);
        const c = await kp.ev(`(() => { const r = document.querySelector('[data-radial-slot="stage"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
        await kp.wheel(c.x, c.y, 0, -240); await settleC(kp);
        await kp.ev(`RADIAL_MAP.select(${ASSESSED}); true`); await settleC(kp);
        const t = await press(), s1 = await kp.ev('KL.snap()'), r1 = await kp.ev('KL.rows()');
        await kp.size(520, 190); await settleC(kp);
        const s2 = await kp.ev('KL.snap()');
        await kp.size(568, 320); await settleC(kp);
        const s3 = await kp.ev('KL.snap()'), atFit = await kp.ev('RADIAL_MAP.view().atFit'), r3 = await kp.ev('KL.rows()');
        const readable = (r) => !!r && r.box >= 72 && J(r.rows.map((x) => x.k)) === KEYED_ROWS && r.rows.every((x) => x.whole && x.canvas && x.onTop);
        const ok = !!t && t.hit && s1.chrome.open === 'legend' && s1.chrome.offered === false && readable(r1) &&
          s2.chrome.open === null && s2.chrome.setAside === 'legend' && s2.shown === 0 &&
          s3.chrome.open === 'legend' && s3.chrome.setAside === null && s3.chrome.offered === false && s3.open && atFit === false && readable(r3) && r3.box === r1.box;
        return { ok, d: { press: t, opened: { chrome: s1.chrome, box: r1 && r1.box }, shrunk: s2.chrome, restored: { chrome: s3.chrome, shown: s3.open, atFit, box: r3 && r3.box,
          unread: r3 ? r3.rows.filter((x) => !(x.whole && x.canvas && x.onTop)).map((x) => x.k) : null } } };
      };
      {
        const kp = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        await kp.ev(KL); await settleC(kp);
        const r = await restoredKey(kp);
        check('C31 the facilities shell at 568x320, the camera away from the Fit, a selection\'s pill under the legend a real press opened: shrunk to 520x190 the legend is set aside, and restored to 568x320, where the pill still leaves the panels less than 72px, it reopens on that first settled measure with the room it first opened with, its three words and five declarations each readable',
          r.ok && kp.errors.length === 0, J(r.d).slice(0, 400));
        await kp.close();
      }
      /* C34-C38: Evidence State's keyed legend, on the step-free-access shell, swept as C27-C29 sweep the
         facilities shell: offered and opened by a real press, its six word rows (each with the owner's meaning)
         and three declarations each scrolled whole into the panel and the canvas, on top; withdrawn with every
         other trigger where the canvas gives no 72px; kept open over the inspector's pill. A wrapper that hides
         its slot refuses the mount in the system's own words */
      const ACC = 'diagram-interactive-radial.access.html';
      {
        const kp = await open(b, `${base}/patterns/_preview/${ACC}`, { width: 1600, height: 1000, ready: false });
        await kp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        await kp.ev(KL); await settleC(kp);
        const k = await keyedSweep(kp, J(['Supported', 'Partially supported', 'Weakened', 'Contradicted', 'Unresolved', 'Not yet testable', 'Claim', 'Scope', 'Basis']),
          `RADIAL_MAP.layout.nodes.find((n) => n.kind === 'leaf' && n.state === 'not-yet-testable').id`);
        measures.evidenceLegend = k.table;
        check('C34 the step-free-access shell, keyed, at 1024x768, 390x844, 393x666, 844x390 and 568x320: the legend\'s trigger is offered, a real press opens the legend, and each of its six word rows, with the owner\'s meaning, and its three declarations scrolls whole into the panel and the canvas, on top',
          k.c27.ok, J(k.c27.fails).slice(0, 400));
        check('C35 the step-free-access shell at 520x190 and 320x170, with nothing selected and with a selection: every trigger is withdrawn, the trigger row hidden and nothing open',
          k.c28.ok, J(k.c28.fails).slice(0, 400));
        check('C36 the step-free-access shell at the same compact sizes, with a not-yet-testable leaf selected: a real press on the legend\'s trigger folds the sheet to its pill and opens the legend, which stays open through the next measure, not set aside, and as readable, where the pill leaves the panels\' own room below 72px at one size at least',
          k.c29.ok, J({ tight: k.c29.tight, fails: k.c29.fails }).slice(0, 400));
        /* its slot wrapped in a hidden element: the mount is refused in Evidence State's words, the host left as it was */
        const door = await kp.ev(`(() => { const host = document.querySelector('[data-radial]'), slot = host.querySelector('[data-radial-slot="legend"]');
          RADIAL_MAP.destroy(); window.RADIAL_MAP = null;
          const w = document.createElement('div'); w.setAttribute('hidden', ''); slot.parentNode.insertBefore(w, slot); w.appendChild(slot);
          const before = host.outerHTML, S = window.RADIAL_ACCESS, N = window.RADIAL_NEUTRAL; let r;
          try { DIAGRAM_RADIAL.mount({ host, data: S.data, adapter: N.adapterFor(S.data, S.adapter), modules: N.modules }).destroy(); r = { code: 'mounted' }; }
          catch (e) { r = { code: e.code, msg: e.message, same: host.outerHTML === before }; }
          w.parentNode.insertBefore(slot, w); w.remove(); return r; })()`);
        check('C37 the step-free-access shell\'s legend slot in a hidden wrapper: the mount is refused KEY_REQUIRED in Evidence State\'s words, the host left as it was',
          door.code === 'KEY_REQUIRED' && door.msg === 'radial mount KEY_REQUIRED: an Evidence State instance is drawn keyed only: its legend must be open to every reader, and a wrapper of its legend slot carries hidden' && door.same, J(door));
        check('C38 no uncaught error on the step-free-access shell through the sweep', kp.errors.length === 0, kp.errors.join(' | '));
        /* C44: the evidence section is the owner's. The composition mounted again with an adapter whose inspector sections hold
           no state section: a not-yet-testable leaf still shows, first after its title, its owner word and meaning, the claim,
           scope and basis, each labeled, and the dashed rail; a supported leaf the same with no rail; an unrecorded leaf No
           evidence recorded */
        const owned = await kp.ev(STATE_OMITTED('RADIAL_ACCESS', ['not-yet-testable', 'supported', 'unrecorded']));
        check('C44 the step-free-access shell with an adapter whose inspector sections hold no state section: the owner draws it first, so a not-yet-testable leaf shows Not yet testable, the owner\'s meaning, Claim, Scope and Basis each labeled, the hollow dot and the 2px dashed lavender-gray rail; a supported leaf the same with no rail; an unrecorded leaf No evidence recorded; no error',
          evStateOwned(owned) && kp.errors.length === 0, J(Object.assign({}, owned, { errors: kp.errors })).slice(0, 600));
        await kp.close();
      }
      /* C45: under Criterion Assessment and Spectral State nothing changes: an adapter whose sections hold no state section
         gets none, on the facilities shell and on the synthetic shell */
      {
        const got = {};
        for (const [file, global, role] of [['diagram-interactive-radial.facilities.html', 'RADIAL_FACILITIES', 'favorable'], ['diagram-interactive-radial.neutral.html', 'RADIAL_SPECIMEN', 'earned']]) {
          const sp = await open(b, `${base}/patterns/_preview/${file}`, { width: 1600, height: 1000, ready: false });
          await sp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
          got[global] = Object.assign(await sp.ev(STATE_OMITTED(global, [role])), { role, errors: sp.errors.length });
          await sp.close();
        }
        const none = (r) => r.dropped > 0 && r.errors === 0 && !!r.roles[r.role] && r.roles[r.role].rows === 0 && r.roles[r.role].sections === 0 && r.roles[r.role].name === null;
        check('C45 under Criterion Assessment (the facilities shell, a favorable leaf) and Spectral State (the synthetic shell, an earned leaf), an adapter whose inspector sections hold no state section gets none from the owner, as before; no error',
          none(got.RADIAL_FACILITIES) && none(got.RADIAL_SPECIMEN), J(got).slice(0, 400));
      }
      /* C39-C43: Review State's keyed legend, on the works-plan shell, swept as C34-C36 sweep the step-free-access shell: its five
         word rows and its subject each scrolled whole into the panel and the canvas, on top; withdrawn with every other trigger where
         the canvas gives no 72px; kept open over the pill a decided selection opens. A wrapper that hides its slot refuses the mount in
         the system's own words, and so does the shell's module list with the export added, its module loaded for the attempt */
      const REV = 'diagram-interactive-radial.review.html';
      {
        const kp = await open(b, `${base}/patterns/_preview/${REV}`, { width: 1600, height: 1000, ready: false });
        await kp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        await kp.ev(KL); await settleC(kp);
        const k = await keyedSweep(kp, J(['Proposed', 'Correction requested', 'Open question', 'Accepted', 'Declined', 'Subject']),
          `RADIAL_MAP.layout.nodes.find((n) => n.kind === 'leaf' && n.state === 'correction-requested').id`);
        measures.reviewLegend = k.table;
        check('C39 the works-plan shell, keyed, at 1024x768, 390x844, 393x666, 844x390 and 568x320: the legend\'s trigger is offered, a real press opens the legend, and each of its five word rows and its subject scrolls whole into the panel and the canvas, on top',
          k.c27.ok, J(k.c27.fails).slice(0, 400));
        check('C40 the works-plan shell at 520x190 and 320x170, with nothing selected and with a selection: every trigger is withdrawn, the trigger row hidden and nothing open',
          k.c28.ok, J(k.c28.fails).slice(0, 400));
        check('C41 the works-plan shell at the same compact sizes, with a decided leaf selected: a real press on the legend\'s trigger folds the sheet to its pill and opens the legend, which stays open through the next measure, not set aside, and as readable, where the pill leaves the panels\' own room below 72px at one size at least',
          k.c29.ok, J({ tight: k.c29.tight, fails: k.c29.fails }).slice(0, 400));
        /* its slot wrapped in a hidden element, then the shell's own modules with the export added: each mount is refused in Review
           State's words, the host left as it was */
        const door = await kp.ev(`(async () => { const host = document.querySelector('[data-radial]'), slot = host.querySelector('[data-radial-slot="legend"]');
          /* the shell loads no export module: it is loaded here, so a list naming it reaches the refusal */
          await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '../diagram-interactive-radial/diagrams-radial-export.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
          RADIAL_MAP.destroy(); window.RADIAL_MAP = null;
          const S = window.RADIAL_REVIEW, N = window.RADIAL_NEUTRAL, mods = N.modules.filter((m) => m !== 'export'), out = {};
          const attempt = (adapter, modules) => { const before = host.outerHTML;
            try { DIAGRAM_RADIAL.mount({ host, data: S.data, adapter, modules }).destroy(); return { code: 'mounted' }; }
            catch (e) { return { code: e.code, msg: e.message, same: host.outerHTML === before }; } };
          const w = document.createElement('div'); w.setAttribute('hidden', ''); slot.parentNode.insertBefore(w, slot); w.appendChild(slot);
          out.hidden = attempt(N.adapterFor(S.data, S.adapter), mods);
          w.parentNode.insertBefore(slot, w); w.remove();
          const a = N.adapterFor(S.data, S.adapter); a.export = { filenameBase: 'radial-review', profiles: { page: true } };
          out.exported = attempt(a, N.modules);
          out.control = attempt(N.adapterFor(S.data, S.adapter), mods);
          window.RADIAL_MAP = DIAGRAM_RADIAL.mount({ host, data: S.data, adapter: N.adapterFor(S.data, S.adapter), modules: mods });
          return out; })()`);
        check('C42 the works-plan shell\'s legend slot in a hidden wrapper is refused KEY_REQUIRED, and its modules with the export added RECORD_WHOLE, each in Review State\'s words and leaving the host as it was; as published it mounts',
          door.hidden.code === 'KEY_REQUIRED' && door.hidden.msg === 'radial mount KEY_REQUIRED: a Review State instance is drawn keyed only: its legend must be open to every reader, and a wrapper of its legend slot carries hidden' && door.hidden.same &&
          door.exported.code === 'RECORD_WHOLE' && /^radial mount RECORD_WHOLE: a Review State instance exports no image: /.test(door.exported.msg) && door.exported.same && door.control.code === 'mounted', J(door));
        check('C43 no uncaught error on the works-plan shell through the sweep', kp.errors.length === 0, kp.errors.join(' | '));
        await kp.close();
      }
      /* C32-C33: the key is open to every reader, or the mount is refused. The same shell, its legend slot
         closed by a wrapper (hidden, inert, aria-hidden="true") or by itself (hidden with no module to
         disclose it, inert): each mount is refused, the host left as it was. Folded at the mount but open to
         the reader: the chrome's compact disclosure, the slot's own hidden the chrome discloses, and a closed
         <details>; each mounts, and opened by the reader its word rows and declarations read */
      const KEYDOOR = `window.KD = {
        host() { return document.querySelector('[data-radial]'); },
        slot() { return this.host().querySelector('[data-radial-slot="legend"]'); },
        mount(modules, adapt) { const S = window.RADIAL_FACILITIES, N = window.RADIAL_NEUTRAL, a = N.adapterFor(S.data, S.adapter); if (adapt) adapt(a);
          return DIAGRAM_RADIAL.mount({ host: this.host(), data: S.data, adapter: a, modules: modules || N.modules }); },
        bare() { return window.RADIAL_NEUTRAL.modules.filter((m) => m !== 'chrome'); },
        clear() { if (window.RADIAL_MAP) { RADIAL_MAP.destroy(); window.RADIAL_MAP = null; } },
        wrap(tag, attrs) { const el = this.slot(), w = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => w.setAttribute(k, v)); el.parentNode.insertBefore(w, el); w.appendChild(el); return w; },
        unwrap(w) { w.parentNode.insertBefore(this.slot(), w); w.remove(); },
        refused(modules, adapt) { this.clear(); const before = this.host().outerHTML;
          try { window.RADIAL_MAP = this.mount(modules, adapt); return { code: 'mounted' }; } catch (e) { return { code: e.code, msg: e.message, same: this.host().outerHTML === before }; } finally { this.clear(); } },
        /* the word rows and declarations a reader sees: rendered, and not inside a closed <details> */
        seen() { return Array.from(this.slot().querySelectorAll('.radial-legend-row')).filter((r) => (r.querySelector('.radial-legend-sw') || r.classList.contains('radial-legend-decl')) &&
          r.getClientRects().length > 0 && r.checkVisibility({ visibilityProperty: true })).map((r) => r.querySelector(r.classList.contains('radial-legend-decl') ? '.radial-legend-sub' : '.radial-legend-lbl').textContent); }
      };`;
      const KEYDOOR_WHY = 'radial mount KEY_REQUIRED: a Criterion Assessment instance is drawn keyed only: its legend must be open to every reader, and ';
      const keyDoor = async (kp) => {
        const closed = await kp.ev(`(() => { const out = [];
          for (const [k, tag, a] of [['hidden', 'div', { hidden: '' }], ['hidden until-found', 'div', { hidden: 'until-found' }], ['inert', 'div', { inert: '' }],
                                     ['aria-hidden', 'div', { 'aria-hidden': 'true' }], ['a closed dialog', 'dialog', {}], ['a popover not showing', 'div', { popover: '' }]]) {
            const w = KD.wrap(tag, a); out.push(['a wrapper, ' + k, KD.refused()]); KD.unwrap(w); }
          const self = (k, v, modules, adapt) => { KD.slot().setAttribute(k, v); const r = KD.refused(modules, adapt); KD.slot().removeAttribute(k); return r; };
          out.push(['the slot hidden, no chrome', self('hidden', '', KD.bare())]);
          let left = -1;
          out.push(['the slot hidden, the chrome listed without a legend panel', self('hidden', '', null, (a) => { a.chrome = { panels: a.chrome.panels.filter((x) => x.slot !== 'legend') }; left = a.chrome.panels.length; })]);
          out.push(['the slot inert', self('inert', '')]);
          out.push(['the slot aria-hidden', self('aria-hidden', 'true')]);
          return { out, left }; })()`);
        const want = { 'a wrapper, hidden': 'a wrapper of its legend slot carries hidden', 'a wrapper, hidden until-found': 'a wrapper of its legend slot carries hidden',
          'a wrapper, inert': 'a wrapper of its legend slot carries inert', 'a wrapper, aria-hidden': 'a wrapper of its legend slot carries aria-hidden="true"',
          'a wrapper, a closed dialog': 'a wrapper of its legend slot is a closed <dialog>', 'a wrapper, a popover not showing': 'a wrapper of its legend slot is a popover not showing',
          'the slot hidden, no chrome': 'its legend slot carries hidden', 'the slot hidden, the chrome listed without a legend panel': 'its legend slot carries hidden',
          'the slot inert': 'its legend slot carries inert', 'the slot aria-hidden': 'its legend slot carries aria-hidden="true"' };
        const refusedOk = closed.left >= 1 && closed.out.length === 10 && closed.out.every(([k, r]) => r.code === 'KEY_REQUIRED' && r.msg === KEYDOOR_WHY + want[k] && r.same);
        /* folded at the mount, opened by the reader */
        const press = async () => { const t = await kp.ev('KL.at()'); if (t) await kp.click(t.x, t.y); await settleC(kp); return t; };
        const folded = [];
        for (const [k, pre] of [['the chrome\'s compact disclosure', ''], ['the slot\'s own hidden, the chrome discloses it', `KD.slot().setAttribute('hidden', '');`]]) {
          await kp.size(390, 844); await kp.ev(`KD.clear(); ${pre} window.RADIAL_MAP = KD.mount(); true`); await settleC(kp);
          const s0 = await kp.ev('KL.snap()'), seen0 = await kp.ev('KD.seen()'), t = await press(), s1 = await kp.ev('KL.snap()'), r1 = await kp.ev('KL.rows()');
          folded.push([k, { arrangement: s0.chrome.arrangement, open0: s0.chrome.open, seen0: seen0.length, press: t, open1: s1.chrome.open,
            ok: s0.chrome.arrangement === 'compact' && s0.chrome.open === null && seen0.length === 0 && !!t && t.hit && s1.chrome.open === 'legend' &&
                !!r1 && r1.box >= 72 && J(r1.rows.map((x) => x.k)) === KEYED_ROWS && r1.rows.every((x) => x.whole && x.canvas && x.onTop) }]);
        }
        await kp.size(1600, 1000);
        const det = await kp.ev(`(async () => { KD.clear(); KD.slot().removeAttribute('hidden'); const w = KD.wrap('details', {}); window.RADIAL_MAP = KD.mount(KD.bare());
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const shut = KD.seen(); w.open = true; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const opened = KD.seen(); KD.clear(); KD.unwrap(w); window.RADIAL_MAP = KD.mount(); return { shut, opened }; })()`);
        folded.push(['a closed <details>', Object.assign(det, { ok: det.shut.length === 0 && J(det.opened) === KEYED_ROWS })]);
        /* closed with the map: the canvas, which holds the stage, hidden at the mount and shown after; and an open <dialog> */
        const withMap = await kp.ev(`(async () => { const two = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          KD.clear(); const cv = KD.host().querySelector('[data-radial-slot="canvas"]'); cv.setAttribute('hidden', '');
          let code = 'mounted'; try { window.RADIAL_MAP = KD.mount(); } catch (e) { code = e.code; }
          await two(); const shut = KD.seen(); cv.removeAttribute('hidden'); await two(); await new Promise((r) => setTimeout(r, 150)); await two();
          const shown = KD.seen(); KD.clear();
          const d = KD.wrap('dialog', { open: '' }); let dcode = 'mounted'; try { window.RADIAL_MAP = KD.mount(KD.bare()); } catch (e) { dcode = e.code; }
          await two(); const dseen = KD.seen(); KD.clear(); KD.unwrap(d); window.RADIAL_MAP = KD.mount();
          return { code, shut, shown, dcode, dseen }; })()`);
        folded.push(['the canvas, which holds the stage, hidden with the key', { code: withMap.code, shut: withMap.shut.length, shown: withMap.shown,
          ok: withMap.code === 'mounted' && withMap.shut.length === 0 && J(withMap.shown) === KEYED_ROWS }]);
        folded.push(['an open <dialog>', { code: withMap.dcode, seen: withMap.dseen, ok: withMap.dcode === 'mounted' && J(withMap.dseen) === KEYED_ROWS }]);
        await settleC(kp);
        return { c32: { ok: refusedOk, d: closed.out, left: closed.left }, c33: { ok: folded.every(([, x]) => x.ok), d: folded } };
      };
      {
        const kp = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kp.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        await kp.ev(KL); await kp.ev(KEYDOOR); await settleC(kp);
        const r = await keyDoor(kp);
        check('C32 the facilities shell\'s legend slot closed to every reader: by a wrapper carrying hidden (also until-found), inert or aria-hidden="true", or a closed <dialog> or a popover not showing around it; by its own hidden with no module to disclose it, the chrome listed without a legend panel included; by its own inert or aria-hidden="true": each mount is refused KEY_REQUIRED, naming what closes it, the host left as it was',
          r.c32.ok, J({ left: r.c32.left, d: r.c32.d }).slice(0, 400));
        check('C33 folded at the mount, open to the reader: under the chrome\'s compact disclosure, and with the slot\'s own hidden the chrome discloses, the legend mounts closed and a real press on its trigger opens it readable row by row; in a closed <details> it mounts unseen, and opened its three words and five declarations show; closed with the map, the canvas hidden, it mounts and shows them once the canvas shows; in an open <dialog> it mounts and shows them; no error',
          r.c33.ok && kp.errors.length === 0, J({ d: r.c33.d, errors: kp.errors }).slice(0, 400));
        await kp.close();
      }
      /* X10: the keyed branch planted out of a copy of the chrome, the shell's map mounted again */
      {
        const kx = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-chrome.js')).text();
          const from = 'var keyed = !!(api.model && api.model.system && api.model.system.keyed);';
          if (src.split(from).length !== 2) return false;
          (0, eval)(src.replace(from, 'var keyed = false;'));
          const S = window.RADIAL_FACILITIES, N = window.RADIAL_NEUTRAL; RADIAL_MAP.destroy();
          window.RADIAL_MAP = DIAGRAM_RADIAL.mount({ host: document.querySelector('[data-radial]'), data: S.data, adapter: N.adapterFor(S.data, S.adapter), modules: N.modules });
          return true; })()`);
        await kx.ev(KL); await settleC(kx);
        const x = planted ? await keyedSweep(kx) : null;
        check('X10 control: a chrome copy with the keyed branch removed fails C29 on the facilities shell for its intended reason: at 568x320, where the pill leaves the panels less than 72px, the legend a real press opened is set aside at the next measure; C27 and C28 still pass',
          planted && x.c27.ok && x.c28.ok && !x.c29.ok && x.c29.fails.length === 1 && x.c29.fails[0][0] === '568x320' && x.c29.fails[0][1].setAside === 'legend',
          planted ? J(x.c29).slice(0, 400) : 'the fault could not be planted: the module text changed');
        await kx.close();
      }
      /* X11: the budget set again for the panel as resolved, planted out of a copy of the chrome */
      {
        const kx = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-chrome.js')).text();
          const from = '        budget();                                         /* for the open panel as resolved, not as measured */';
          if (src.split(from).length !== 2) return false;
          (0, eval)(src.replace(from, ''));
          const S = window.RADIAL_FACILITIES, N = window.RADIAL_NEUTRAL; RADIAL_MAP.destroy();
          window.RADIAL_MAP = DIAGRAM_RADIAL.mount({ host: document.querySelector('[data-radial]'), data: S.data, adapter: N.adapterFor(S.data, S.adapter), modules: N.modules });
          return true; })()`);
        await kx.ev(KL); await settleC(kx);
        const x = planted ? await restoredKey(kx) : null;
        check('X11 control: a chrome copy that does not set the budget again once the set-aside legend is restored fails C31 for its intended reason: the legend reopens, unrefitted, over the pill, but in a box under 72px',
          planted && !x.ok && x.d.restored.chrome.open === 'legend' && x.d.restored.chrome.offered === false && x.d.restored.atFit === false &&
          typeof x.d.restored.box === 'number' && x.d.restored.box < 72 && x.d.opened.box >= 72,
          planted ? J(x.d).slice(0, 400) : 'the fault could not be planted: the module text changed');
        await kx.close();
      }
      /* X12: the open-key check planted out of a copy of the engine */
      {
        const kx = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-engine.js')).text();
          const from = '      for (var w = keySlot; w && w !== host && !w.contains(stage); w = w.parentElement) {';
          if (src.split(from).length !== 2) return false;
          (0, eval)(src.replace(from, '      for (var w = null; w; ) {'));
          return true; })()`);
        await kx.ev(KL); await kx.ev(KEYDOOR); await settleC(kx);
        const x = planted ? await keyDoor(kx) : null;
        check('X12 control: an engine copy without the open-key check fails C32 for its intended reason: every closed legend mounts; C33 still passes',
          planted && !x.c32.ok && x.c32.d.every(([, r]) => r.code === 'mounted') && x.c33.ok,
          planted ? J(x.c32.d).slice(0, 400) : 'the fault could not be planted: the module text changed');
        await kx.close();
      }
      /* X13: the open-key check planted to walk past the element that holds the map, up to the host */
      {
        const kx = await open(b, `${base}/patterns/_preview/${FAC}`, { width: 1600, height: 1000, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-engine.js')).text();
          const from = '      for (var w = keySlot; w && w !== host && !w.contains(stage); w = w.parentElement) {';
          if (src.split(from).length !== 2) return false;
          (0, eval)(src.replace(from, '      for (var w = keySlot; w && w !== host; w = w.parentElement) {'));
          return true; })()`);
        await kx.ev(KL); await kx.ev(KEYDOOR); await settleC(kx);
        const x = planted ? await keyDoor(kx) : null;
        const fails = x ? x.c33.d.filter(([, y]) => !y.ok).map(([k, y]) => [k, y.code]) : null;
        check('X13 control: an open-key check that walks past the element holding the map fails C33 for its intended reason: the hidden canvas is refused KEY_REQUIRED; C32 still passes',
          planted && x.c32.ok && !x.c33.ok && fails.length === 1 && fails[0][0] === 'the canvas, which holds the stage, hidden with the key' && fails[0][1] === 'KEY_REQUIRED',
          planted ? J(fails).slice(0, 400) : 'the fault could not be planted: the module text changed');
        await kx.close();
      }
      /* X14: the owner's state section planted back to Review State alone, out of a copy of the inspector */
      {
        const kx = await open(b, `${base}/patterns/_preview/diagram-interactive-radial.access.html`, { width: 1600, height: 1000, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(async () => { const src = await (await fetch('/patterns/diagram-interactive-radial/diagrams-radial-inspector.js')).text();
          const from = "        if (t.type === 'item' && (M.system.record || (M.system.inspect && M.system.inspect.declarations)) &&";
          if (src.split(from).length !== 2) return false;
          (0, eval)(src.replace(from, "        if (t.type === 'item' && M.system.record &&"));
          return true; })()`);
        const x = planted ? await kx.ev(STATE_OMITTED('RADIAL_ACCESS', ['not-yet-testable', 'supported', 'unrecorded'])) : null;
        const gone = (r) => !!r && r.first !== null && !/radial-insp-state/.test(r.first) && r.sections === 0 && r.rows === 0 && r.name === null && r.decl.length === 0 && r.rail === null && r.none === null;
        check('X14 control: an inspector copy that draws the state section itself under Review State alone fails C44 for its intended reason: with the adapter\'s state section stripped, no leaf shows its evidence, not yet testable no word, meaning, declaration or rail, unrecorded no line',
          planted && !evStateOwned(x) && x.dropped > 0 && ['not-yet-testable', 'supported', 'unrecorded'].every((role) => gone(x.roles[role])),
          planted ? J(x).slice(0, 400) : 'the fault could not be planted: the module text changed');
        await kx.close();
      }
      /* X15: the drawing's refusal of text selection removed from the page's copy of the stylesheet */
      for (const [label, file] of SEL_CASES) {
        const kx = await open(b, `${base}/patterns/_preview/${file}`, { width: 1280, height: 800, ready: false });
        await kx.ev(`document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 200)))`);
        const planted = await kx.ev(`(() => { let n = 0; for (const s of document.styleSheets) { let rules; try { rules = s.cssRules; } catch (e) { continue; }
          for (const r of rules) if (r.selectorText === '.radial-svg' && r.style.userSelect === 'none') { r.style.removeProperty('user-select'); r.style.removeProperty('-webkit-user-select'); n++; } }
          return n === 1 && getComputedStyle(document.querySelector('.radial-svg')).userSelect !== 'none'; })()`);
        const x = planted ? await dragSel(kx) : null;
        check(`X15 control: ${label}, with the drawing's refusal of selection removed, fails C46 for its intended reason: a drag across the drawing selects text in its names`,
          planted && x.selecting.length > 0 && x.selecting.some((s) => s[3] === 'drawing'),
          planted ? J(x) : 'the fault could not be planted: the stylesheet rule changed');
        await kx.close();
      }
    }

    /* ---------------------------------------------------------------- X -- */
    {
      const p = await page(b, base);
      const before = await p.ev(`H.snapshot('A')`);
      await p.ev(`FX.mount('A', 'base', { noArrival: true }); FX.inst.A.destroy(); FX.host('A').setAttribute('data-stray', '1'); true`);
      check('X1 the teardown comparison detects one stray attribute left on the host', (await p.ev(`H.snapshot('A')`)) !== before);
      await p.ev(`FX.host('A').removeAttribute('data-stray'); FX.mode('two'); FX.mount('A', 'base', { noArrival: true }); FX.mount('B', 'base', { noArrival: true }); H.record('B'); true`);
      await p.ev(`FX.inst.B.select(FX.inst.B.layout.nodes[1].id); true`);
      check('X2 the isolation count detects an event that did reach the other instance', (await p.ev(`FX.log.B.filter((e) => e.type !== 'fit').length`)) > 0);
      const w = await p.ev(`(() => { const i = FX.inst.A, st = FX.host('A').querySelector('[data-radial-slot="stage"]');
        const orig = i.state; let n = 0; const tgt = i.layout.nodes.find((x) => x.kind === 'leaf').id;
        /* plant a defect in a copy of the walk: a node whose focus is never reported */
        i.state = () => { const s = orig(); if (s.selection.focus === tgt) s.selection.focus = null; return s; };
        const r = H.walk('A'); i.state = orig; return r; })()`);
      check('X3 the reach walk detects a node the keys never report', w.reached < w.visible, `${w.reached} / ${w.visible}`);
      await p.close();
    }
  } finally {
    srv.close();
    await stop(b);
  }
  console.log(`\nRESULT ${failed === 0 ? 'ALL PASS' : failed + ' FAILED'} · ${passed} passed`);
  if (JSON_OUT) console.log(JSON.stringify({ measurements: measures }, null, 1));
  process.exitCode = failed ? 1 : 0;
}
run().catch((e) => { console.error(e); process.exit(2); });
