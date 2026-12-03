#!/usr/bin/env node
/* radial-contract.test.mjs — the contract, layout and label-solver controls of the interactive
   radial pattern, on the owner files themselves, in Node with no dependency.

     node tests/radial-contract.test.mjs          prints one line per check; exit 1 on any failure

   The owner modules are classic browser scripts; they are loaded here exactly as a page loads
   them, into one global, so the code tested is the code shipped.

   P  probes: identity, relations, records, unresolved and unsupported references, closed keys
   T  scalar types: every malformed owner value is a named error; absence is explicit
   L  the tested limits, each failing with its code one step past the bound
   S  shapes: shallow, ragged, deeper, flat, capacity, each holding the grammar invariants
   G  geometry: the specimen's base hierarchy under the compatibility settings, compared with a
      stored reference computed by an independent implementation (tests/radial-geometry.mjs:
      structure exactly, computed numbers within a stated tolerance); the fan rule at its boundary
   N  behavioral neutrality: renaming everything leaves the geometry unchanged
   V  the label solver: tiers, minLeaves, held names, a second target independent of the first,
      crowding, the Fit's population over a sweep of small canvases, template slots, and a leaf's
      identifier line drawn only where the identifier differs from its name
   I  opaque identifiers through the label layer: the clearance bookkeeping and the short-canvas
      population rule decide the same whatever the identifiers are
   M  the semantic system's resolver: Spectral State's strings for every role, an explicit
      spectral-state declaration identical to none, and Criterion Assessment's values on the
      visitor-facilities composition
   C  the Criterion Assessment contract: every refusal with its code and its exact message, the
      visitor-facilities composition accepted with its counts, its geometry the specimen's, and the
      admission tables frozen
   M4 Evidence State's resolver: its seven roles, six rows with the owner's words and meanings (read
      against evidence-state.md), its tokens, paint and treatment (five filled, not yet testable
      hollow, unrecorded washed), its key note and its inspector section; M5 the treatment of
      Spectral State, Criterion Assessment and Evidence State, Spectral State and Criterion
      Assessment filling exactly what they assert (Review State's is M6's)
   E  the Evidence State contract: every refusal with its code and its exact message, each role
      accepted, the test's own composition over the specimen accepted with its geometry, the role
      table frozen, and the legend model it gives the key, with or without declarations
   F1 a strict swatch facet's role check, from the facets module loaded with a stub document: each
      leaf its role once passes; its role twice is refused as a repeat; another role, or nothing for
      an asserted role, is refused naming the role
   X  negative controls: each check fails for its intended reason, including X6, mutated copies of
      the labels module with the old bookkeeping put back, X7, mutated copies of the contract
      module with one plausible regression of the semantic system each, X8, the same for
      Evidence State: not yet testable filled, washed, dropped from the key or relabeled among them,
      X10, the facets module with the repeat's own message taken out, and X11, the labels module
      drawing an identifier equal to the name */
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../tools/gen-radial-specimen.mjs';
import { compare, TOLERANCE } from './radial-geometry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'patterns/diagram-interactive-radial');
/* labelsSource, when given, replaces the labels module's text, and contractSource the contract
   module's: the X6 and X7 controls load mutated copies */
function load(labelsSource, contractSource) {
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  const given = { 'diagrams-radial-contract.js': contractSource, 'diagrams-radial-labels.js': labelsSource };
  for (const f of ['diagrams-radial-contract.js', 'diagrams-radial-layout.js', 'diagrams-radial-labels.js'])
    vm.runInContext(given[f] || fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  return ctx.DIAGRAM_RADIAL;
}
const R = load();
/* G1's reference: G.base() under { allocation: 'equal', itemMax: 74 }, computed independently */
const REFERENCE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/radial-base-equal.reference.json'), 'utf8'));
const { assemble, LIMITS } = R.contract;
const layout = R.layout.layout;

let failed = 0, passed = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
  if (ok) passed++; else failed++;
};
const clone = (x) => JSON.parse(JSON.stringify(x));
/* a label-check key as the tuple it encodes; a key in any other form is kept whole, so a bookkeeping
   regression fails a named check instead of throwing */
const tuple = (k) => { try { const v = JSON.parse(k); return Array.isArray(v) ? v : [k]; } catch (e) { return [k]; } };

function outcome(data, opts) {
  try { const A = assemble(data); if (opts !== undefined) layout(A, opts); return { ok: true }; }
  catch (e) { return { ok: false, code: e.code, message: e.message }; }
}
function rejects(name, data, code, opts) {
  const o = outcome(data, opts);
  check(name, !o.ok && o.code === code, o.ok ? `accepted; expected ${code}` : o.message.slice(0, 120));
}
/* the same, and the message must say why */
function rejectsWith(name, data, code, why) {
  const o = outcome(data);
  check(name, !o.ok && o.code === code && why.test(o.message), o.ok ? `accepted; expected ${code}` : o.message.slice(0, 160));
}
const tiny = (extra) => Object.assign({ root: { id: 'R', label: 'root' }, nodes: [{ id: 'n', label: 'n' }] }, extra);
const PL = [{ id: 'p', label: 'p', drawn: 'always', directed: false }];

/* ------------------------------------------------------------------ P -- */
{
  const d = { root: { id: 'R', label: 'r' }, nodes: [
    { id: 'a|b', label: 'g1', container: true }, { id: 'c', label: 'sub c', parent: 'a|b', container: true }, { id: 'x1', label: 'x1', parent: 'c' },
    { id: 'a', label: 'g2', container: true }, { id: 'b|c', label: 'sub b|c', parent: 'a', container: true }, { id: 'x2', label: 'x2', parent: 'b|c' }] };
  const subs = layout(assemble(d)).nodes.filter((n) => n.kind === 'container' && n.depth === 2).map((n) => n.id);
  check('P1 identifiers are opaque: two subgroups stay two, with no derived key', subs.length === 2 && new Set(subs).size === 2, subs.join(' · '));
}
{
  const d = { root: { id: 'R', label: 'r' }, nodes: [{ id: '__proto__', label: 'p' }, { id: 'constructor', label: 'c' }, { id: 'toString', label: 't' }],
    records: [{ id: 'hasOwnProperty', label: 'r' }], planes: [{ id: 'p', label: 'p', drawn: 'never', directed: true }],
    edges: [{ from: '__proto__', to: 'hasOwnProperty', plane: 'p' }, { from: 'hasOwnProperty', to: 'constructor', plane: 'p' }] };
  let ok = false, why = '';
  try { const A = assemble(d); layout(A); ok = A.links.get('__proto__').length === 1 && A.recordLinks.get('hasOwnProperty').length === 2; why = 'assembled; links kept'; }
  catch (e) { why = e.message; }
  check('P2 __proto__, constructor, toString and hasOwnProperty work as identifiers', ok, why);
}
rejects('P3 one identifier declared twice is an error, not a silent first-wins',
  { root: { id: 'R', label: 'r' }, nodes: [{ id: 'k', label: 'first', container: true }, { id: 'k', label: 'second', container: true }] }, 'DUPLICATE_ID');
rejects('P3 a record reusing a placed identifier', tiny({ records: [{ id: 'n', label: 'again' }] }), 'DUPLICATE_ID');
{
  const d = tiny({ records: [{ id: 'r', label: 'r' }], planes: [{ id: 'ref', label: 'ref', drawn: 'selection', directed: true }],
    edges: [{ id: 'E1', from: 'n', to: 'r', plane: 'ref', type: 'cites', note: 'a note' }] });
  const A = assemble(d), a = A.links.get('n')[0], b = A.recordLinks.get('r')[0];
  check('P4 a record link keeps the edge (id, plane, type, note, direction) in both views, as one object',
    a.edge.id === 'E1' && a.edge.plane === 'ref' && a.edge.type === 'cites' && a.edge.note === 'a note' && a.edge.directed === true &&
    a.direction === 'out' && b.direction === 'in' && b.edge === a.edge);
}
{
  const d = tiny({ records: [{ id: 'r1', label: 'r1' }, { id: 'r2', label: 'r2' }], planes: PL, edges: [{ from: 'r1', to: 'r2', plane: 'p' }] });
  const A = assemble(d);
  check('P5 an edge between two records is kept for both records and never drawn',
    A.relations.length === 0 && A.recordLinks.get('r1').length === 1 && A.recordLinks.get('r2').length === 1);
}
{
  const A = assemble(tiny({ planes: PL, edges: [{ id: 'E9', from: 'n', to: 'elsewhere', plane: 'p', type: 't' }] }));
  const u = A.unresolved[0];
  check('P6 an unresolved reference is reported with its reference information, not drawn, not an error',
    A.unresolved.length === 1 && A.relations.length === 0 && u.id === 'E9' && u.from === 'n' && u.to === 'elsewhere' &&
    u.plane === 'p' && u.type === 't' && JSON.stringify(u.missing) === '["elsewhere"]', JSON.stringify(u));
}
{
  const A = assemble(tiny({ planes: PL, edges: [{ id: 'E1', from: 'n', to: 'R', plane: 'p' }, { from: 'R', to: 'n', plane: 'p' }] }));
  const u = A.unsupported;
  check('P6 an edge touching the framing root is reported as an unsupported endpoint, not as missing',
    A.unresolved.length === 0 && u.length === 2 && u.every((x) => x.reason === 'root-endpoint' && JSON.stringify(x.ends) === '["R"]') &&
    u[0].id === 'E1' && u[0].from === 'n' && u[0].to === 'R' && A.relations.length === 0, JSON.stringify(u[0]));
}
{
  const A = assemble(tiny({ planes: PL, edges: [{ from: 'n', to: 'n', plane: 'p' }] }));
  check('P6 a self-loop is reported as unsupported, not drawn', A.unsupported.length === 1 && A.unsupported[0].reason === 'self-loop' && A.relations.length === 0);
}
rejects('P7 an unknown key is an error', tiny({ nodes: [{ id: 'n', label: 'n', subgroup: { key: 'x' } }] }), 'UNKNOWN_FIELD');
check('P7 anything inside data is the consumer\'s', outcome(tiny({ nodes: [{ id: 'n', label: 'n', data: { subgroup: 1, nested: [null, true, 'x', 2.5] } }] })).ok);
rejects('P8 an unknown parent', tiny({ nodes: [{ id: 'n', label: 'n', parent: 'nowhere' }] }), 'NODE_PARENT');
rejects('P8 a record as a parent', tiny({ nodes: [{ id: 'n', label: 'n', parent: 'r' }], records: [{ id: 'r', label: 'r' }] }), 'NODE_PARENT_RECORD');
rejects('P8 a containment cycle', tiny({ nodes: [{ id: 'a', label: 'a', parent: 'b' }, { id: 'b', label: 'b', parent: 'a' }] }), 'CYCLE');
rejects('P8 a node that is its own parent', tiny({ nodes: [{ id: 'a', label: 'a', parent: 'a' }] }), 'CYCLE');
rejects('P8 container: false with children', tiny({ nodes: [{ id: 'a', label: 'a', container: false }, { id: 'b', label: 'b', parent: 'a' }] }), 'CONTAINER_CONFLICT');
{
  const d = tiny({ nodes: [{ id: 'n', label: 'n' }, { id: 'x', label: 'x', container: true }], options: { emptyContainers: 'hide' },
    planes: PL, edges: [{ id: 'E2', from: 'n', to: 'x', plane: 'p' }] });
  const A = assemble(d), h = A.hiddenRefs[0];
  check('P9 an edge to a container hidden by policy is reported with its reference information, not drawn',
    A.relations.length === 0 && A.hiddenRefs.length === 1 && h.id === 'E2' && h.from === 'n' && h.to === 'x' && JSON.stringify(h.hidden) === '["x"]',
    JSON.stringify(h));
}
rejects('P9 a dataset whose placed nodes are all hidden', tiny({ nodes: [{ id: 'x', label: 'x', container: true }], options: { emptyContainers: 'hide' } }), 'NO_VISIBLE_NODES');
rejects('P10 two edges sharing a declared id', tiny({ nodes: [{ id: 'n', label: 'n' }, { id: 'm', label: 'm' }], planes: PL,
  edges: [{ id: 'e', from: 'n', to: 'm', plane: 'p' }, { id: 'e', from: 'm', to: 'n', plane: 'p' }] }), 'DUPLICATE_EDGE_ID');
rejects('P10 a list given as something else', tiny({ planes: {} }), 'NOT_AN_ARRAY');
rejects('P10 no placed nodes', { root: { id: 'R', label: 'r' }, nodes: [] }, 'NO_PLACED_NODES');
rejects('P10 a list with a hole', tiny({ nodes: [{ id: 'n', label: 'n' }, , { id: 'm', label: 'm' }] }), 'NOT_AN_ARRAY');
{
  const A = assemble(tiny({ planes: PL, edges: [{ from: 'R', to: 'nowhere', plane: 'p' }] }));
  check('P6 an edge from the root to a missing identifier keeps both reasons', A.unresolved.length === 1 &&
    JSON.stringify(A.unresolved[0].missing) === '["nowhere"]' && JSON.stringify(A.unresolved[0].unsupportedEnds) === '["R"]', JSON.stringify(A.unresolved[0]));
}

/* ------------------------------------------------------------------ T -- */
/* the four values an earlier validator accepted, then the rest of the typed fields */
rejects('T1 options: false is not "use the default"', tiny({ options: false }), 'OPTIONS');
rejects('T1 options: null', tiny({ options: null }), 'OPTIONS');
rejects('T1 options as an array', tiny({ options: [] }), 'OPTIONS');
rejects('T1 an emptyContainers value outside show / hide', tiny({ options: { emptyContainers: true } }), 'OPTION');
check('T1 options absent, or present as {}, takes the default', outcome(tiny({})).ok && outcome(tiny({ options: {} })).ok && outcome(tiny({ options: undefined })).ok);
rejects('T2 a plane label given as an object', tiny({ planes: [{ id: 'p', label: { text: 'p' }, drawn: 'always', directed: false }] }), 'PLANE_LABEL');
rejects('T2 a plane without a label', tiny({ planes: [{ id: 'p', drawn: 'always', directed: false }] }), 'PLANE_LABEL');
rejects('T2 a plane whose directed is a string', tiny({ planes: [{ id: 'p', label: 'p', drawn: 'always', directed: 'yes' }] }), 'PLANE_DIRECTED');
rejects('T2 a plane drawn by an unknown policy', tiny({ planes: [{ id: 'p', label: 'p', drawn: 'hover', directed: false }] }), 'PLANE_DRAWN');
rejects('T3 a kind declared without a label', tiny({ kinds: [{ id: 'k', shape: 'circle' }] }), 'KIND_LABEL');
rejects('T3 a kind with an empty label', tiny({ kinds: [{ id: 'k', label: '', shape: 'circle' }] }), 'KIND_LABEL');
rejects('T3 a state without a label', tiny({ states: [{ role: 'earned', meaning: 'm' }] }), 'STATE_LABEL');
rejects('T3 a state whose meaning is a number', tiny({ states: [{ role: 'earned', label: 'l', meaning: 3 }] }), 'STATE_MEANING');
rejects('T4 an edge note given as an object', tiny({ nodes: [{ id: 'n', label: 'n' }, { id: 'm', label: 'm' }], planes: PL,
  edges: [{ from: 'n', to: 'm', plane: 'p', note: { text: 'note' } }] }), 'EDGE_NOTE');
rejects('T4 an edge type given as a number', tiny({ nodes: [{ id: 'n', label: 'n' }, { id: 'm', label: 'm' }], planes: PL,
  edges: [{ from: 'n', to: 'm', plane: 'p', type: 7 }] }), 'EDGE_TYPE');
rejects('T4 an edge id given as null', tiny({ nodes: [{ id: 'n', label: 'n' }, { id: 'm', label: 'm' }], planes: PL,
  edges: [{ id: null, from: 'n', to: 'm', plane: 'p' }] }), 'EDGE_ID');
rejects('T4 an edge whose ends are not strings', tiny({ planes: PL, edges: [{ from: 'n', to: 4, plane: 'p' }] }), 'EDGE_ENDS');
rejects('T5 a node label given as an object', tiny({ nodes: [{ id: 'n', label: { t: 'n' } }] }), 'NODE');
rejects('T5 a node id given as a number', tiny({ nodes: [{ id: 7, label: 'n' }] }), 'NODE');
rejects('T5 a parent given as null', tiny({ nodes: [{ id: 'n', label: 'n', parent: null }] }), 'NODE_PARENT');
rejects('T5 container given as a string', tiny({ nodes: [{ id: 'n', label: 'n', container: 'yes' }] }), 'CONTAINER');
rejects('T5 a kind given as a number', tiny({ kinds: [{ id: 'k', label: 'k', shape: 'circle' }], nodes: [{ id: 'n', label: 'n', kind: 1 }] }), 'KIND');
rejects('T5 a state given as null', tiny({ states: [{ role: 'earned', label: 'l', meaning: 'm' }], nodes: [{ id: 'n', label: 'n', state: null }] }), 'NODE_STATE');
rejects('T5 a record label missing', tiny({ records: [{ id: 'r' }] }), 'RECORD');
rejects('T5 the root label missing', { root: { id: 'R' }, nodes: [{ id: 'n', label: 'n' }] }, 'ROOT');
rejects('T6 data holding a function is not JSON', tiny({ nodes: [{ id: 'n', label: 'n', data: { f: () => 1 } }] }), 'DATA_NOT_JSON');
rejects('T6 data holding NaN is not JSON', tiny({ nodes: [{ id: 'n', label: 'n', data: { v: NaN } }] }), 'DATA_NOT_JSON');
rejects('T6 data holding a Date is not JSON', tiny({ nodes: [{ id: 'n', label: 'n', data: { when: new Date(0) } }] }), 'DATA_NOT_JSON');
{ const cyc = { a: 1 }; cyc.self = cyc;
  rejects('T6 data holding a cycle is not JSON', tiny({ nodes: [{ id: 'n', label: 'n', data: cyc }] }), 'DATA_NOT_JSON'); }
rejects('T6 the contract itself is a class instance, not a plain object', new (class C { constructor() { this.root = { id: 'R', label: 'r' }; this.nodes = [{ id: 'n', label: 'n' }]; } })(), 'NOT_AN_OBJECT');

/* ------------------------------------------------------------------ L -- */
check(`L1 depth ${LIMITS.depth} below the root is accepted`, outcome(G.chain(LIMITS.depth), {}).ok);
rejects(`L1 depth ${LIMITS.depth + 1}`, G.chain(LIMITS.depth + 1), 'DEPTH_LIMIT');
check(`L2 ${LIMITS.placed} placed nodes are accepted`, (() => { const d = G.capacity(); return d.nodes.length === LIMITS.placed && outcome(d, {}).ok; })());
rejects(`L2 ${LIMITS.placed + 1} placed nodes`, G.capacity(LIMITS.placed + 1), 'CAPACITY_LIMIT');

/* ------------------------------------------------------------------ S -- */
function invariants(L) {
  const by = new Map(L.nodes.map((n) => [n.id, n])), eps = 1e-9;
  let contain = 0, disjoint = 0, radial = 0;
  for (const n of L.nodes) {
    if (n.kind === 'root') continue;
    const p = by.get(n.parent);
    if (!(n.ang >= p.wedge[0] - eps && n.ang <= p.wedge[1] + eps)) contain++;
    if (!(Math.hypot(n.x, n.y) > Math.hypot(p.x, p.y))) radial++;
  }
  const groups = new Map();
  for (const w of L.wedges) if (!w.fan) { if (!groups.has(w.parent)) groups.set(w.parent, []); groups.get(w.parent).push(w); }
  for (const ws of groups.values()) {
    ws.sort((a, b) => a.lo - b.lo);
    for (let i = 1; i < ws.length; i++) if (ws[i].lo < ws[i - 1].hi - eps) disjoint++;
  }
  return { contain, disjoint, radial };
}
const D = G.parks();
const SHAPES = [['shallow', G.shallow(D)], ['ragged', G.ragged(D, 'show')], ['ragged, empties hidden', G.ragged(D, 'hide')],
  ['deeper', G.deeper(D)], ['flat', G.flat(D)], ['capacity', G.capacity()], ['specimen', G.specimen(D)]];
for (const [name, d] of SHAPES) {
  for (const allocation of ['weighted', 'equal']) {
    const L = layout(assemble(d), { allocation }), inv = invariants(L);
    const again = JSON.stringify(layout(assemble(clone(d)), { allocation }));
    const depth = Math.max(...L.nodes.map((n) => n.depth));
    check(`S ${name} (${allocation}): invariants hold and the layout is deterministic`,
      inv.contain + inv.disjoint + inv.radial === 0 && again === JSON.stringify(L),
      `placed ${L.nodes.length - 1}, depth ${depth}; outside parent wedge ${inv.contain}, overlapping sibling wedges ${inv.disjoint}, not outward ${inv.radial}`);
  }
}
{
  const A = assemble(G.ragged(D, 'hide'));
  check('S ragged: hidden empty containers are reported, not lost', A.hidden.size === 2, [...A.hidden].join(', '));
  const B = assemble(G.ragged(D, 'show'));
  check('S ragged: a record link, a record-to-record link and an unresolved reference are each kept in their place',
    B.links.size === 1 && B.recordLinks.get('OFFICE-1').length === 2 && B.unresolved.length === 1 && B.unresolved[0].id === 'ADM-3');
}
{
  const L = layout(assemble(G.ragged(D, 'show')));
  const loose = L.nodes.filter((n) => n.kind === 'leaf' && n.depth === 1);
  check('S ragged: places directly under the root are laid out as one fan of the root', loose.length === 3 && loose.every((n) => n.parent === 'ROOT'));
}
check('S the default allocation is weighted, and equal must be declared',
  layout(assemble(G.deeper(D))).settings.allocation === 'weighted' &&
  JSON.stringify(layout(assemble(G.deeper(D))).nodes) !== JSON.stringify(layout(assemble(G.deeper(D)), { allocation: 'equal' }).nodes));

/* ------------------------------------------------------------------ G -- */
const BASE_EQUAL = { allocation: 'equal', itemMax: 74 };
{
  /* the base hierarchy under equal allocation against the stored reference: identity, order,
     parent, depth, kind, radius and container counts exactly, the root's count against the
     reference's leaf total; x, y, bearing, fan radius and bounds finite and within TOLERANCE (the
     reasons for that bound are in tests/radial-geometry.mjs) */
  const r = compare(layout(assemble(G.base(D)), BASE_EQUAL), REFERENCE);
  check('G1 the base hierarchy under allocation equal matches the independent reference geometry', r.ok,
    `${r.nodes} nodes; structural differences ${r.exactCount}; largest numeric difference ${r.maxDiff.toExponential(2)} (tolerance ${TOLERANCE.toExponential(0)}) · ${process.version} ${process.arch}`);
}
{
  const leaves = (n) => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, label: 'x' + i, parent: 'A' }));
  const only = { root: { id: 'R', label: 'r' }, nodes: [{ id: 'A', label: 'a', container: true }, ...leaves(6), { id: 'Z', label: 'z', container: true }, { id: 'z1', label: 'z1', parent: 'Z' }] };
  const mixed = clone(only); mixed.nodes.push({ id: 'B', label: 'b', parent: 'A', container: true });
  const ext = (L) => { const a = L.nodes.filter((n) => n.parent === 'A' && n.kind === 'leaf').slice(0, 4).map((n) => n.ang); const A = L.nodes.find((n) => n.id === 'A'); return (Math.max(...a) - Math.min(...a)) / (A.wedge[1] - A.wedge[0]); };
  const e1 = ext(layout(assemble(only), { allocation: 'equal' })), e2 = ext(layout(assemble(mixed), { allocation: 'equal' }));
  check('G2 the fan rule at its boundary: leaves only 0.900 of the wedge; leaves beside a container 0.396',
    Math.abs(e1 - 0.9) < 1e-9 && Math.abs(e2 - 0.396) < 1e-9, `${e1.toFixed(3)} · ${e2.toFixed(3)}`);
}
{
  const L = layout(assemble(tiny({ nodes: [{ id: 'n', label: 'a😀b😀c' }] })), { itemMax: 4 });
  const lab = L.nodes.find((n) => n.id === 'n').label;
  check('G3 itemMax never splits a surrogate pair', lab === 'a😀b', JSON.stringify(lab));
}

/* ------------------------------------------------------------------ N -- */
{
  const src = G.ragged(D, 'show'), ren = new Map(); let k = 0;
  const r = (x) => { if (!ren.has(x)) ren.set(x, 'q' + (++k)); return ren.get(x); };
  const t = clone(src);
  t.root = { id: r(src.root.id), label: 'renamed root' };
  t.kinds = src.kinds.map((x) => ({ ...x, id: r('kind:' + x.id), label: 'k' }));
  t.planes = src.planes.map((x) => ({ ...x, id: r('plane:' + x.id), label: 'p' }));
  t.nodes = src.nodes.map((n) => { const m = { ...n, id: r(n.id), label: 'L' + n.id.length };
    if (n.parent) m.parent = r(n.parent); if (n.kind) m.kind = r('kind:' + n.kind); if (n.data) m.data = { other: 1 }; return m; });
  t.records = src.records.map((x) => ({ ...x, id: r(x.id), label: 'rec' }));
  t.edges = src.edges.map((e) => { const m = { ...e, from: r(e.from), to: r(e.to), plane: r('plane:' + e.plane), type: 't', note: 'n' }; if (e.id) m.id = r('edge:' + e.id); return m; });
  const g = (L) => JSON.stringify(L.nodes.map((n) => [n.x, n.y, n.r, n.ang, n.count ?? null, n.depth]));
  check('N1 renaming every identifier, label, kind and plane leaves the geometry unchanged',
    g(layout(assemble(src))) === g(layout(assemble(t))), `${src.nodes.length} placed nodes`);
}

/* ------------------------------------------------------------------ V -- */
{
  const cfg = R.labels.configure({});
  const L = layout(assemble(G.base(D)));
  const width = (s, role) => s.length * ({ root: 12, top: 8.5, container: 7, leaf: 5.5, count: 5.4, id: 4.8 }[role]);
  const font = (role) => ({ root: { a: 21, d: 6 }, top: { a: 15, d: 4 }, container: { a: 12, d: 3 }, leaf: { a: 10, d: 3 }, count: { a: 8, d: 2 }, id: { a: 7, d: 2 } }[role]);
  const M = { measure: width, font, ink: () => null };
  const base = { nodes: L.nodes, view: { k: 0.36, x: 465, y: 330 }, W: 1280, H: 800, visible: () => true, shownCount: (n) => n.count || 0,
                 measure: width, bands: {}, countText: (n) => R.labels.countText(cfg, n) };
  const t0 = R.labels.tierFor(cfg.tiers, 0.36), t1 = R.labels.tierFor(cfg.tiers, 0.6);
  const s0 = R.labels.solve({ ...base, tier: t0, held: null });
  const named = (s) => s.filter((e) => e.show && e.node.kind === 'container').map((e) => e.id);
  const deep0 = named(s0).filter((id) => L.nodes.find((n) => n.id === id).depth === 2);
  check('V1 the overview names depth-2 containers only at their minLeaves (16 by default)',
    deep0.every((id) => L.nodes.find((n) => n.id === id).count >= 16) && deep0.length > 0, `${deep0.length} named`);
  const s1 = R.labels.solve({ ...base, tier: t1, held: null });
  check('V1 the next tier names every container', named(s1).length === L.nodes.filter((n) => n.kind === 'container').length);
  check('V1 leaves are named only from the items tier', s1.every((e) => e.node.kind !== 'leaf' || !e.show) &&
    R.labels.solve({ ...base, tier: R.labels.tierFor(cfg.tiers, 1.1), held: null }).some((e) => e.node.kind === 'leaf' && e.show));
  const held = { tier: t0.name, root: false, top: true, counts: true, keep: new Set() };
  const sh = R.labels.solve({ ...base, tier: t0, held });
  check('V2 a held tier defers names and counts; it never removes a node',
    sh.filter((e) => e.held).length > 0 && sh.every((e) => !e.show || e.role === 'root') && sh.length === L.nodes.length);
  /* a second target (a large plate) solved while the screen holds names: independent of the screen's
     held set, and the screen's own placement is unchanged by it */
  const before = JSON.stringify(sh);
  const plate = R.labels.solve({ ...base, view: { k: 1.2, x: 1920, y: 1440 }, W: 3840, H: 2880, tier: t1, held: null });
  check('V3 a second target solves at its own size and tier, ignoring the screen\'s held names',
    plate.filter((e) => e.held).length === 0 && named(plate).length === L.nodes.filter((n) => n.kind === 'container').length &&
    JSON.stringify(sh) === before);
  /* the population's contract, over a sweep of small canvases with chrome across the bottom quarter:
     with nothing deferred the names already stand clear; otherwise it ends with every kept name clear,
     or with the whole depth-1 tier (and the root's name where needed) left to the next tier — never
     part of a tier. At least one canvas must exercise the deferral path, or the check proves nothing */
  const sweep = [[360, 640], [300, 420], [240, 320], [200, 260], [160, 200]].map(([w, h]) => {
    const k = Math.min(w, h) / 2400, cs = [{ l: 0, r: w, t: h * 0.75, b: h }];
    const inp = { ...base, tier: t0, held: null, W: w, H: h, view: { k, x: w / 2, y: h * 0.4 } };
    const pop = R.labels.population(inp, M, cs, false);
    const after = R.labels.solve({ ...inp, held: pop });
    const clear = R.labels.checks.namesClear(after, M, cs, w, h);
    const topShown = after.filter((e) => e.node.depth === 1 && e.node.kind === 'container' && e.show).length;
    const topAll = L.nodes.filter((n) => n.depth === 1 && n.kind === 'container').length;
    const ok = pop === null ? clear : ((clear || pop.top) && (topShown === 0 || topShown === topAll));
    return { size: w + 'x' + h, ok, deferred: !!pop, top: !!(pop && pop.top), counts: !!(pop && pop.counts), kept: pop ? pop.keep.size : null, clear };
  });
  check('V4 the Fit\'s population ends clear, or defers the whole depth-1 tier, never part of it',
    sweep.every((x) => x.ok) && sweep.some((x) => x.deferred), sweep.map((x) => `${x.size} ${x.deferred ? (x.top ? 'top deferred' : x.counts ? 'counts deferred, ' + x.kept + ' kept' : x.kept + ' kept') : 'nothing deferred'}${x.ok ? '' : ' VIOLATION'}`).join(' · '));
  /* crowding away from the Fit: one zoomed view under 'keep' and under 'yield' */
  {
    const tI = R.labels.tierFor(cfg.tiers, 1.2), target = L.nodes.find((n) => n.id === 'K-LM-02');
    const zoom = { ...base, tier: tI, held: null, font, view: { k: 1.2, x: 640 - target.x * 1.2, y: 400 - target.y * 1.2 } };
    const keep = R.labels.solve({ ...zoom, crowding: 'keep' }), yld = R.labels.solve({ ...zoom, crowding: 'yield' });
    const off = (sol) => sol.filter((e) => e.show && e.node.kind === 'container' && (() => { const p = e.p, rk = e.node.r * 1.2 * 1.3; return p.x + rk < 0 || p.x - rk > 1280 || p.y + rk < 0 || p.y - rk > 800; })()).length;
    const depth1Yield = yld.filter((e) => (e.yielded || e.offscreen) && e.node.depth === 1 && e.p && e.p.x >= 0 && e.p.x <= 1280 && e.p.y >= 0 && e.p.y <= 800).length;
    check('V6 under keep, a zoomed view places the callouts of off-canvas marks at its edges (the landed behavior)', off(keep) > 0, `${off(keep)} off-canvas callouts shown`);
    check('V6 under yield, the same view shows no off-canvas callout, and no on-canvas depth-1 name yields', off(yld) === 0 && depth1Yield === 0, JSON.stringify(R.labels.deferred(yld)));
    /* the whole map on a small canvas, every container named: every mark is on the canvas, so only
       the overprint pass can act */
    const all = R.labels.configure({ tiers: [{ k: 0, name: 'all', containers: 'all', leaves: false, ids: false, defer: false }] });
    const b = L.bounds, kk = Math.min(700 / b.w, 500 / b.h) * 0.95;
    const whole = { ...base, W: 700, H: 500, tier: all.tiers[0], held: null, font, countText: (n) => R.labels.countText(all, n),
                    view: { k: kk, x: 350 - (b.x + b.w / 2) * kk, y: 250 - (b.y + b.h / 2) * kk } };
    const crowdedDeep = (sol) => [...R.labels.checks.crowding(sol, M)].map(tuple).filter((pair) => pair.some((id) => (L.nodes.find((n) => n.id === id) || {}).depth >= 2)).length;
    const k2 = R.labels.solve({ ...whole, crowding: 'keep' }), y2 = R.labels.solve({ ...whole, crowding: 'yield' });
    const topShown = y2.filter((e) => e.show && e.node.kind === 'container' && e.node.depth === 1).length;
    check('V6 with every mark on the canvas, keep lets deeper callouts collide; yield gives way until none does, keeping every depth-1 name',
      crowdedDeep(k2) > 0 && crowdedDeep(y2) === 0 && topShown === L.nodes.filter((n) => n.kind === 'container' && n.depth === 1).length && R.labels.deferred(y2).yielded > 0,
      `colliding pairs with a deeper callout: keep ${crowdedDeep(k2)}, yield ${crowdedDeep(y2)} · ${JSON.stringify(R.labels.deferred(y2))}`);
    /* V7, computed independently of the solver's own segment model: sample each shown leaf name's
       rendered letters (its anchor, rotation and text-anchor, a 1px step along its width, across its
       height) and call two names colliding where any samples come within 1px */
    const samples = (line) => {
      const w = width(line.text, 'leaf'), f = font('leaf'), th = line.rotate.deg * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
      const x0 = line.anchor === 'end' ? -w : 0, pts = [];
      for (let x = x0; x <= x0 + w; x += 1) for (let y = -f.a; y <= f.d; y += 2) pts.push([line.x + x * c - y * sn, line.y + x * sn + y * c]);
      return pts;
    };
    const rayHits = (sol) => {
      const ls = sol.filter((e) => e.show && e.role === 'leaf' && e.name).map((e) => samples(e.name));
      let n = 0;
      for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
        const grid = new Map();
        for (const [x, y] of ls[i]) grid.set(Math.round(x) + ',' + Math.round(y), true);
        if (ls[j].some(([x, y]) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (grid.has((Math.round(x) + dx) + ',' + (Math.round(y) + dy))) return true; return false; })) n++;
      }
      return n;
    };
    check('V7 at the items tier, keep lets leaf names overprint; under yield no two shown leaf names touch, and leaf names show',
      rayHits(keep) > 0 && rayHits(yld) === 0 && yld.some((e) => e.show && e.role === 'leaf'),
      `colliding pairs: keep ${rayHits(keep)}, yield ${rayHits(yld)} · leaf names shown under yield ${yld.filter((e) => e.show && e.role === 'leaf').length}`);
    check('V6 crowding defaults to yield, and keep must be declared', cfg.crowding === 'yield' && R.labels.configure({ crowding: 'keep' }).crowding === 'keep');
    let bc = null; try { R.labels.configure({ crowding: false }); } catch (e) { bc = e.code; }
    check('V6 a crowding value other than yield or keep is rejected', bc === 'CROWDING');
  }
  let bad = null;
  try { R.labels.configure({ tiers: [{ k: 0.5, name: 'x', containers: 1, leaves: false, ids: false }] }); } catch (e) { bad = e.code; }
  check('V5 a tier list that does not start at k 0 is rejected', bad === 'TIER');
  const code = (f) => { try { f(); return 'accepted'; } catch (e) { return e.code; } };
  const t0x = (x) => ({ tiers: [Object.assign({ k: 0, name: 'x', containers: 1, leaves: false, ids: false }, x)] });
  const filled = R.labels.fill('{count} places {constructor} {toString} {__proto__} {missing}', { count: 3 });
  check('V5 a template fills only its own slots: {constructor}, {toString} and {__proto__} are left as written',
    filled === '3 places {constructor} {toString} {__proto__} {missing}', JSON.stringify(filled));
  check('V5 non-finite depths and leaf minimums are rejected; label settings must be plain objects',
    code(() => R.labels.configure(t0x({ containers: Infinity }))) === 'TIER' && code(() => R.labels.configure(t0x({ minLeaves: { 2: Infinity } }))) === 'TIER' &&
    code(() => R.labels.configure(new Map())) === 'LABELS' && code(() => R.labels.configure({ count: [] })) === 'COUNT');
  /* count lines under a filter: a separate template set, with the member count and the whole count */
  const cf = R.labels.configure({ count: { 1: '{count} things', '*': '{count}' }, countFiltered: { 1: '{count} / {total} things' } });
  const c1 = { depth: 1, count: 12 }, c2 = { depth: 2, count: 5 };
  const lines = [R.labels.countText(cf, c1), R.labels.countText(cf, c2), R.labels.countText(cf, c1, 4), R.labels.countText(cf, c2, 2)];
  const def = R.labels.configure({});
  check('V5 count lines under a filter take countFiltered ({count} the members, {total} the whole) by depth, else the owner\'s "{count} / {total}"',
    JSON.stringify(lines) === JSON.stringify(['12 things', '5', '4 / 12 things', '2 / 5']) && R.labels.countText(def, c2, 3) === '3 / 5' &&
    code(() => R.labels.configure({ countFiltered: [] })) === 'COUNT', JSON.stringify(lines));
}

/* V8: at the identifiers tier, a leaf whose identifier equals its name draws no identifier line, which
   would only repeat the name; a leaf whose identifier differs keeps its line; no other leaf's name or
   identifier line moves. idLines(RL) runs it against one labels module: the real module passes, and
   X11, a copy that draws every identifier, fails it. The layout is taken here, before X4 alters the
   specimen's kinds */
const ID_LAYOUT = layout(assemble(G.base(D)));
function idLines(RL) {
  const cfg = RL.labels.configure({});
  const L = ID_LAYOUT;
  const width = (s, role) => s.length * ({ root: 12, top: 8.5, container: 7, leaf: 5.5, count: 5.4, id: 4.8 }[role]);
  const tier = RL.labels.tierFor(cfg.tiers, 2.4);
  const leaf = L.nodes.find((n) => n.kind === 'leaf' && n.id !== n.label);
  const v = { k: 2.4, x: 640 - leaf.x * 2.4, y: 400 - leaf.y * 2.4 };
  const solve = (nodes) => RL.labels.solve({ nodes, view: v, W: 1280, H: 800, visible: () => true, shownCount: (n) => n.count || 0,
    measure: width, bands: {}, countText: (n) => RL.labels.countText(cfg, n), tier, held: null });
  const same = L.nodes.map((n) => (n === leaf ? Object.assign(Object.create(Object.getPrototypeOf(n)), n, { label: n.id }) : n));
  const s0 = solve(L.nodes), s1 = solve(same);
  const at = (s, id) => s.find((e) => e.id === id);
  const others = s0.filter((e) => e.role === 'leaf' && e.id !== leaf.id);
  const moved = others.filter((e) => JSON.stringify([e.name, e.idLine || null]) !== JSON.stringify([at(s1, e.id).name, at(s1, e.id).idLine || null])).length;
  const withLine = others.filter((e) => e.idLine && e.idLine.text === e.node.id).length;
  const ok = tier.ids === true && !!at(s0, leaf.id).idLine && !at(s1, leaf.id).idLine && at(s1, leaf.id).name.text === leaf.id && moved === 0 && withLine > 0;
  return { ok, detail: `tier ${tier.name} (ids ${tier.ids}) · the leaf, id differing: line ${!!at(s0, leaf.id).idLine} · id equal to its name: line ${!!at(s1, leaf.id).idLine} · other leaves with a line ${withLine}, moved ${moved}` };
}
{
  const r = idLines(R);
  check('V8 at the identifiers tier a leaf whose identifier equals its name draws no identifier line; one whose identifier differs keeps it; no other leaf moves', r.ok, r.detail);
}

/* ------------------------------------------------------------------ I -- */
/* The label layer keys its bookkeeping the way the contract keys identifiers: opaque. identity(RL)
   runs every identity check against one labels module and returns which hold; the real module must
   pass all of them, and each X6 mutation, a copy of the module with one defect class of the earlier
   bookkeeping restored or one plausible regression introduced, must fail the check written for it. */
function identity(RL) {
  const width = (s, role) => s.length * ({ root: 12, top: 8.5, container: 7, leaf: 5.5, count: 5.4, id: 4.8 }[role]);
  const font = (role) => ({ root: { a: 21, d: 6 }, top: { a: 15, d: 4 }, container: { a: 12, d: 3 }, leaf: { a: 10, d: 3 }, count: { a: 8, d: 2 }, id: { a: 7, d: 2 } }[role]);
  const M = { measure: width, font, ink: (s, role) => ({ a: font(role).a - 2, d: font(role).d }) };
  const C = RL.labels.checks, out = {};
  /* a shown container callout, its name and count, at (x, y) */
  const callout = (id, x, y) => ({ id, role: 'container', show: true, held: false, node: { kind: 'container', depth: 2, count: 9 },
    name: { x, y, anchor: 'start', text: 'A shared name', rotate: null }, count: { x, y: y + 12, anchor: 'start', text: '9', show: true, held: false } });
  const results = (sol) => ({ crowding: [...C.crowding(sol, M)].map(tuple), overprints: [...C.overprints(sol, M)].map(tuple),
    obscured: [...C.obscured(sol, M)].map(tuple), under: [...C.under(sol, M, [{ l: 0, r: 400, t: 0, b: 400 }])].map(tuple),
    outside: [...C.outside(sol, M, 120, 120)].map(tuple) });
  /* I1: with the ids written back to placeholders, every result equals the plain pair's; an undirected
     pair compares as a set, a directed one in its order */
  const shape = (r, a, b) => {
    const ph = (v) => v === a ? '#A' : v === b ? '#B' : v;
    const und = (list) => list.map((p) => JSON.stringify(p.map(ph).sort())).sort();
    const dir = (list) => list.map((p) => JSON.stringify(p.map(ph))).sort();
    return JSON.stringify({ crowding: und(r.crowding), overprints: und(r.overprints), obscured: dir(r.obscured), under: dir(r.under), outside: dir(r.outside) });
  };
  const plain = shape(results([callout('n1', 100, 100), callout('n2', 104, 112)]), 'n1', 'n2');
  const IDS = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf', 'a|b', 'x>y', 'p/q', '["a","b"]'];
  const off = IDS.filter((id) => shape(results([callout(id, 100, 100), callout('n2', 104, 112)]), id, 'n2') !== plain ||
                                 shape(results([callout('n1', 100, 100), callout(id, 104, 112)]), 'n1', id) !== plain);
  const r0 = JSON.parse(plain);
  out.I1 = { ok: off.length === 0 && r0.crowding.length === 1 && r0.overprints.length === 1 && r0.obscured.length === 1 && r0.under.length === 4 && r0.outside.length > 0,
             detail: off.length ? 'differs for ' + off.join(', ') : `${IDS.length} identifiers in either position · crowding ${r0.crowding.length}, overprints ${r0.overprints.length}, obscured ${r0.obscured.length}, under ${r0.under.length}, outside ${r0.outside.length}` };
  /* I2: (a, b|c) and (a|b, c), overlapping in two places, are two relationships, never one */
  const twoSol = [callout('a', 100, 100), callout('b|c', 108, 104), callout('a|b', 300, 300), callout('c', 308, 304)];
  const two = results(twoSol), sizes = { crowding: C.crowding(twoSol, M).size, overprints: C.overprints(twoSol, M).size };
  const want = JSON.stringify([['a', 'b|c'], ['a|b', 'c']]);
  out.I2 = { ok: sizes.crowding === 2 && sizes.overprints === 2 && JSON.stringify(two.crowding) === want && JSON.stringify(two.overprints) === want,
             detail: JSON.stringify({ sizes, crowding: two.crowding }), crowdingSize: sizes.crowding };
  /* I3: a directed relationship keeps its direction: b's count line meets a's name, so exactly [b, a],
     which sorting would turn into [a, b] */
  const dir = results([callout('b', 100, 100), callout('a', 100, 112)]).obscured;
  out.I3 = { ok: JSON.stringify(dir) === JSON.stringify([['b', 'a']]), detail: JSON.stringify(dir) };
  /* I6: two directed relationships whose identifiers hold '>', in two places: (a>b over c) and
     (a over b>c), which a '>' join would read as one */
  const dSol = [callout('a>b', 100, 100), callout('c', 100, 112), callout('a', 300, 300), callout('b>c', 300, 312)];
  const dRes = [...C.obscured(dSol, M)].map(tuple);
  out.I6 = { ok: C.obscured(dSol, M).size === 2 && JSON.stringify(dRes) === JSON.stringify([['a>b', 'c'], ['a', 'b>c']]), detail: JSON.stringify(dRes) };
  /* I4 and I5, the decision itself, on a short canvas where two depth-1 callouts (Alpha, Gamma) already
     crowd each other and one deeper candidate (Delta) is tried. Crowding is held at 'keep' so the
     short-canvas rule, not the yield pass, decides. */
  const top = (id, x, y, ang, label) => ({ kind: 'container', id, depth: 1, x, y, r: 76, ang, label, count: 3 });
  const rootNode = { kind: 'root', id: 'scene-root', depth: 0, x: -5000, y: -5000, r: 44, ang: -Math.PI / 2, label: 'root', count: 0 };
  const allTier = RL.labels.configure({ tiers: [{ k: 0, name: 'all', containers: 'all', leaves: false, ids: false }] }).tiers[0];
  const decide = (nodes) => {
    const inp = { nodes, view: { k: 1, x: 0, y: 0 }, W: 600, H: 600, tier: allTier, visible: (id) => id !== 'scene-root',
                  shownCount: (n) => n.count, measure: width, font, bands: {}, held: null, crowding: 'keep', countText: (n) => String(n.count) };
    const held = RL.labels.population(inp, M, [], true);
    const base = RL.labels.solve({ ...inp, held: { tier: 'all', root: false, top: false, counts: false, keep: new Set() } });
    return { kept: held ? [...held.keep] : null, baseline: [...C.crowding(base, M)].map(tuple) };
  };
  /* I4: Delta adds one new crowding pair (with Beta) to the existing (Alpha, Gamma), and must be refused
     whatever the identifiers: plain; delimiter-bearing, where the new pair joined with a delimiter would
     read like the existing one ((a|b, c) against (a, b|c)); and a __proto__ candidate */
  const addScene = ([p, q, r, cand]) => [rootNode, top(p, 100, 100, 0, 'Alpha district'), top(q, 400, 120, Math.PI, 'Gamma district'),
    top(r, 100, 400, 0, 'Beta district'), { kind: 'container', id: cand, depth: 2, x: 300, y: 417, r: 15, ang: Math.PI, label: 'Delta kind', count: 9 }];
  const scenes = { plain: ['p1', 'p2', 'p3', 'p4'], delimiters: ['a|b', 'c', 'b|c', 'a'], prototype: ['n1', 'n2', 'n3', '__proto__'] };
  const got = Object.fromEntries(Object.entries(scenes).map(([k, ids]) => [k, decide(addScene(ids))]));
  out.I4 = { ok: Object.values(got).every((g) => g.kept !== null && g.kept.length === 0 && g.baseline.length === 1), detail: JSON.stringify(got),
             keptDelimiter: got.delimiters.kept, keptPrototype: got.prototype.kept };
  /* I5: Delta, tried on Gamma's side just above it, pushes Gamma clear of Alpha (the existing pair goes)
     and meets Alpha itself (a different pair comes): one pair traded for another. The rule compares pair
     identities, not their number, so Delta is refused */
  const trade = decide([rootNode, top('p1', 100, 100, 0, 'Alpha district'), top('p2', 400, 120, Math.PI, 'Gamma district'),
    { kind: 'container', id: 'p4', depth: 2, x: 330, y: 117, r: 15, ang: Math.PI, label: 'Delta kind', count: 9 }]);
  out.I5 = { ok: trade.kept !== null && trade.kept.length === 0 && trade.baseline.length === 1 && trade.baseline[0].includes('p1') && trade.baseline[0].includes('p2'),
             detail: JSON.stringify(trade) };
  return out;
}
{
  const real = identity(R);
  check('I1 the same overlapping callouts give the same collision relationships whatever their identifiers', real.I1.ok, real.I1.detail);
  check('I2 delimiter-bearing identifiers keep distinct pairs distinct', real.I2.ok, real.I2.detail);
  check('I3 a directed relationship keeps its direction', real.I3.ok, real.I3.detail);
  check('I4 the short-canvas rule refuses a callout that adds one new crowding pair, whatever the identifiers', real.I4.ok, real.I4.detail);
  check('I5 the short-canvas rule refuses a callout that trades one crowding pair for another', real.I5.ok, real.I5.detail);
  check('I6 directed relationships whose identifiers hold \'>\' stay distinct', real.I6.ok, real.I6.detail);
}

/* ------------------------------------------------------------------ M -- */
/* model.system, the one resolver every module reads a role's paint, word, key rows and export tokens
   through. resolver(RC) and criterion(RC), below, run their checks against one contract module and
   return them, each under its own key; the real module must pass all of them, and each X7 mutation, a
   copy of the contract module with one plausible regression, must fail the check written for it. The
   expected values are written here, never read from the owner. */
/* a value as comparable data: a Map or a Set by its entries in order, an object by its keys in order,
   a function as a marker (its outputs are compared where it matters), a cycle as a marker. The owner
   modules run in their own context, so a Map is known by its tag, never by instanceof */
function canon(v, seen = []) {
  if (typeof v === 'function') return ['function'];
  if (typeof v === 'number' && !Number.isFinite(v)) return ['number', String(v)];
  if (v === undefined) return ['undefined'];
  if (v === null || typeof v !== 'object') return v;
  if (seen.includes(v)) return ['cycle'];
  const s = seen.concat([v]);
  const tag = Object.prototype.toString.call(v);
  if (tag === '[object Map]') return ['Map', [...v.entries()].map(([k, x]) => [canon(k, s), canon(x, s)])];
  if (tag === '[object Set]') return ['Set', [...v.values()].map((x) => canon(x, s))];
  if (Array.isArray(v)) return ['Array', v.map((x) => canon(x, s))];
  return ['Object', Object.keys(v).map((k) => [k, canon(v[k], s)])];
}
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const call = (f, x) => { try { return f(x); } catch (e) { return 'throws ' + e.message; } };
const SEVEN = ['earned', 'partial', 'held', 'deflated', 'structural', 'proposed', 'neutral'];
const WORDS = { favorable: 'Favorable', caution: 'Caution', adverse: 'Adverse' };
const ASSESSED = ['favorable', 'caution', 'adverse'];
const DECLARED = [['criterion', 'Criterion'], ['direction', 'Direction'], ['scope', 'Scope'], ['basis', 'Basis'], ['rule', 'Rule']];
/* every probe a role function is asked about: the seven Spectral roles, the four assessment roles, and
   the values that name no role */
const PROBES = [...SEVEN, ...ASSESSED, 'unassessed', null, undefined, '', 'Favorable', 'external'];
/* the contracts these groups read, taken once, before X4 changes a shape in the generator's shared
   tables, so the X7 runs read the same content as the real one */
const FIX = { specimen: clone(G.specimen(D)), ragged: clone(G.ragged(D, 'show')), raggedHidden: clone(G.ragged(D, 'hide')), facilities: clone(G.facilities(D)) };
/* the resolver's data and its answers to every probe and every node: two systems equal under this
   resolve everything alike */
const systemSig = (S, nodes) => canon({
  data: ['name', 'title', 'roles', 'keyed', 'declarations', 'none', 'rows', 'tokenNames'].map((k) => S[k]),
  paint: PROBES.map((r) => call(S.paint, r)), word: PROBES.map((r) => call(S.word, r)), asserts: PROBES.map((r) => call(S.asserts, r)),
  roleOf: nodes.map((n) => call(S.roleOf, n)), stateOf: nodes.map((n) => call(S.stateOf, n)), none: call(S.stateOf, null) });
function resolver(RC, P = FIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const asm = (d) => { try { return RC.contract.assemble(d); } catch (e) { return { error: e.message }; } };
  /* M1: Spectral State, on the specimen */
  const spec = P.specimen, A = asm(spec), S = A.system || {};
  const declared = spec.states.map((s) => s.role);
  const paints = SEVEN.map((r) => [r, call(S.paint, r)]).filter(([r, v]) => v !== 'var(--state-' + r + ')');
  const wash = [null, undefined, 'neutral'].map((r) => call(S.paint, r));
  add('M1.paint', 'M1 Spectral State paints each of its seven roles var(--state-<role>), and null, an absent role and neutral var(--state-neutral)',
    !A.error && paints.length === 0 && wash.every((v) => v === 'var(--state-neutral)'),
    A.error || (paints.length ? 'off: ' + JSON.stringify(paints) : SEVEN.join(' · ') + ' · ' + JSON.stringify(wash)));
  const tokens = ['--state-neutral', ...declared.map((r) => '--state-' + r)];
  const N = asm(tiny({ states: [{ role: 'earned', label: 'e', meaning: 'e' }, { role: 'neutral', label: 'n', meaning: 'n' }] }));
  add('M1.tokens', 'M1 Spectral State\'s tokenNames are --state-neutral, then each declared role in its order, neutral never twice',
    !A.error && JSON.stringify(S.tokenNames) === JSON.stringify(tokens) && N.system && JSON.stringify(N.system.tokenNames) === '["--state-neutral","--state-earned"]',
    JSON.stringify(S.tokenNames));
  const byRole = new Map(spec.states.map((s) => [s.role, s]));
  const placed = spec.nodes.find((n) => n.state !== undefined);
  const rest = !A.error && S.name === 'spectral-state' && S.title === 'Spectral State' && S.keyed === false && S.declarations === null && S.none === 'neutral' &&
    JSON.stringify(S.roles) === JSON.stringify(declared) &&
    same(S.rows, spec.states.map((s) => ({ role: s.role, label: s.label, meaning: s.meaning }))) &&
    declared.every((r) => call(S.word, r) === byRole.get(r).label && call(S.asserts, r) === true) &&
    [null, undefined, '', 'neutral'].every((r) => call(S.asserts, r) === false) && call(S.word, 'structural') === null &&
    call(S.roleOf, { id: 'x' }) === 'neutral' && call(S.roleOf, placed) === placed.state &&
    call(S.stateOf, placed) === A.states.get(placed.state) && call(S.stateOf, { id: 'x' }) === null && call(S.stateOf, null) === null;
  add('M1.rest', 'M1 Spectral State\'s resolver otherwise: unkeyed, no declarations, its declared roles, rows, words and states, neutral asserting nothing', rest,
    `roles ${JSON.stringify(S.roles)} · none ${S.none} · keyed ${S.keyed}`);
  /* M2: an explicit { system: 'spectral-state' } is the absent declaration, field for field */
  const shapes = [['specimen', spec], ['ragged', P.ragged], ['ragged, empties hidden', P.raggedHidden]];
  const m2 = shapes.map(([name, d]) => {
    const e = clone(d); e.semantic = { system: 'spectral-state' };
    const A0 = asm(d), A1 = asm(e);
    if (A0.error || A1.error) return { name, error: A0.error || A1.error };
    const ids = [d.root.id, ...d.nodes.map((n) => n.id), ...(d.records || []).map((r) => r.id), 'no such id'];
    const keys = JSON.stringify(Object.keys(A0)) === JSON.stringify(Object.keys(A1));
    const fields = Object.keys(A0).filter((k) => k !== 'system');
    const differ = fields.filter((k) => typeof A0[k] === 'function' ? !ids.every((id) => same(call(A0[k], id), call(A1[k], id))) : !same(A0[k], A1[k]));
    const sys = JSON.stringify(systemSig(A0.system, d.nodes)) === JSON.stringify(systemSig(A1.system, d.nodes));
    const lay = ['weighted', 'equal'].every((allocation) => same(RC.layout.layout(A0, { allocation }), RC.layout.layout(A1, { allocation })));
    return { name, ok: keys && differ.length === 0 && sys && lay, fields: fields.length, differ, sys, lay };
  });
  add('M2', 'M2 an explicit { system: "spectral-state" } gives the model of no declaration, every field (Maps and Sets by their entries in order), the same resolver and the same layout',
    m2.every((x) => x.ok), m2.map((x) => x.error ? `${x.name}: ${x.error}` : `${x.name}: ${x.fields} fields${x.differ.length ? ', differ ' + x.differ.join(',') : ''}${x.sys ? '' : ', resolver differs'}${x.lay ? '' : ', layout differs'}`).join(' · '));
  /* M3: Criterion Assessment, on the visitor-facilities composition */
  const fac = P.facilities, B = asm(fac), C = B.system || {}, SEM = G.FACILITIES_SEMANTIC;
  const offPaint = PROBES.map((r) => [r, call(C.paint, r), ASSESSED.includes(r) ? 'var(--assessment-' + r + ')' : 'var(--fg-1)']).filter(([, v, w]) => v !== w);
  const offWord = PROBES.filter((r) => call(C.word, r) !== (ASSESSED.includes(r) ? WORDS[r] : null));
  const offAsserts = PROBES.filter((r) => call(C.asserts, r) !== ASSESSED.includes(r));
  const kids = new Set(fac.nodes.map((n) => n.parent).filter(Boolean));
  const leaves = fac.nodes.filter((n) => !kids.has(n.id) && n.container !== true), groups = fac.nodes.filter((n) => kids.has(n.id) || n.container === true);
  const offState = leaves.filter((n) => !same(call(C.stateOf, n), ASSESSED.includes(n.assessment) ? { role: n.assessment, label: WORDS[n.assessment], meaning: SEM.criterion } : null) ||
    call(C.roleOf, n) !== n.assessment);
  const offGroup = groups.filter((n) => call(C.stateOf, n) !== null || call(C.roleOf, n) !== 'unassessed');
  const data = !B.error && C.name === 'criterion-assessment' && C.title === 'Criterion Assessment' && C.keyed === true && C.none === 'unassessed' &&
    JSON.stringify(C.roles) === '["favorable","caution","adverse","unassessed"]' &&
    same(C.declarations, DECLARED.map(([field, label]) => ({ field, label, value: SEM[field] }))) &&
    same(C.rows, ASSESSED.map((role) => ({ role, label: WORDS[role], meaning: null }))) &&
    JSON.stringify(C.tokenNames) === '["--assessment-favorable","--assessment-caution","--assessment-adverse"]';
  add('M3', 'M3 Criterion Assessment\'s resolver: keyed, its five declarations, three word rows and tokens; an assessed role paints var(--assessment-<role>), anything else var(--fg-1); words, states and roles from each leaf, none for a group',
    data && offPaint.length === 0 && offWord.length === 0 && offAsserts.length === 0 && offState.length === 0 && offGroup.length === 0 && call(C.stateOf, null) === null,
    B.error || `declarations ${(C.declarations || []).map((x) => x.label).join(' · ')} · tokens ${JSON.stringify(C.tokenNames)}` +
      (offPaint.length ? ' · paint off ' + JSON.stringify(offPaint) : '') + (offWord.length ? ' · word off ' + JSON.stringify(offWord) : '') +
      (offAsserts.length ? ' · asserts off ' + JSON.stringify(offAsserts) : '') + (offState.length ? ' · leaves off ' + offState.length : '') +
      (offGroup.length ? ' · groups off ' + offGroup.length : '') + ` · ${leaves.length} leaves, ${groups.length} groups`);
  return out;
}
{
  for (const r of resolver(R)) check(r.name, r.ok, r.detail);
}

/* ------------------------------------------------------------------ C -- */
const CRIT = { system: 'criterion-assessment', criterion: 'c', direction: 'd', scope: 's', basis: 'b', rule: 'r' };
const without = (o, k) => { const c = { ...o }; delete c[k]; return c; };
/* a Criterion Assessment instance: one assessed leaf unless the nodes are given */
const crit = (extra, sem = CRIT) => Object.assign({ root: { id: 'R', label: 'root' }, semantic: sem, nodes: [{ id: 'n', label: 'n', assessment: 'favorable' }] }, extra);
/* the leaves of a contract: placed nodes no node names as its parent and not declared containers */
const leavesOf = (d) => { const kids = new Set(d.nodes.map((n) => n.parent).filter(Boolean)); return d.nodes.filter((n) => !kids.has(n.id) && n.container !== true); };
/* the layout of two contracts compared by identifier: the same identifiers in the same order, each at
   the same position, radius, bearing, depth, parent and kind, and the same wedges and bounds */
function geometryDiff(La, Lb) {
  const pos = (L) => new Map(L.nodes.map((n) => [n.id, [n.x, n.y, n.r, n.ang, n.depth, n.parent === undefined ? null : n.parent, n.kind]]));
  const pa = pos(La), pb = pos(Lb), moved = [...pa.keys()].filter((id) => JSON.stringify(pa.get(id)) !== JSON.stringify(pb.get(id)));
  const order = JSON.stringify([...pa.keys()]) === JSON.stringify([...pb.keys()]);
  return { ok: order && moved.length === 0 && same(La.wedges, Lb.wedges) && same(La.bounds, Lb.bounds), nodes: pa.size, order, moved };
}
const sameGeometry = (RC, a, b, allocation) => geometryDiff(RC.layout.layout(RC.contract.assemble(a), { allocation }), RC.layout.layout(RC.contract.assemble(b), { allocation }));
function criterion(RC, P = FIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const result = (data) => { try { RC.contract.assemble(data); return { ok: true }; } catch (e) { return { ok: false, code: e.code, message: e.message }; } };
  /* the refusal, its code and its whole message */
  const refuses = (key, name, data, code, msg) => {
    const o = result(data), want = `radial contract ${code}: ${msg}`;
    add(key, name, !o.ok && o.code === code && o.message === want, o.ok ? `accepted; expected ${code}` : o.message.slice(0, 170));
  };
  refuses('C1.string', 'C1 semantic given as a string is SEMANTIC_SYSTEM', tiny({ semantic: 'criterion-assessment' }), 'SEMANTIC_SYSTEM',
    'semantic must be a plain object when present, got "criterion-assessment"');
  refuses('C1.null', 'C1 semantic: null is SEMANTIC_SYSTEM, not "the default"', tiny({ semantic: null }), 'SEMANTIC_SYSTEM', 'semantic must be a plain object when present, got null');
  refuses('C1.array', 'C1 semantic given as an array is SEMANTIC_SYSTEM', tiny({ semantic: [] }), 'SEMANTIC_SYSTEM', 'semantic must be a plain object when present, got an array');
  refuses('C1.missing', 'C1 a semantic declaration without its system is SEMANTIC_SYSTEM', tiny({ semantic: {} }), 'SEMANTIC_SYSTEM',
    'semantic.system must be one of spectral-state, criterion-assessment, evidence-state, review-state, got undefined');
  refuses('C1.unknown', 'C1 a system outside the admitted ones is SEMANTIC_SYSTEM, with no fallback to Spectral State', tiny({ semantic: { system: 'criterion' } }), 'SEMANTIC_SYSTEM',
    'semantic.system must be one of spectral-state, criterion-assessment, evidence-state, review-state, got "criterion"');
  refuses('C1.number', 'C1 a system given as a number is SEMANTIC_SYSTEM', tiny({ semantic: { system: 2 } }), 'SEMANTIC_SYSTEM',
    'semantic.system must be one of spectral-state, criterion-assessment, evidence-state, review-state, got 2');
  refuses('C2.extra', 'C2 an extra key on the Criterion Assessment declaration is UNKNOWN_FIELD', crit({}, { ...CRIT, weight: 'w' }), 'UNKNOWN_FIELD', 'semantic: weight');
  refuses('C2.spectral', 'C2 a declaration key on { system: "spectral-state" } is UNKNOWN_FIELD', tiny({ semantic: { system: 'spectral-state', criterion: 'c' } }), 'UNKNOWN_FIELD', 'semantic: criterion');
  refuses('C2.states', 'C2 top-level states under Criterion Assessment are UNKNOWN_FIELD', crit({ states: [{ role: 'earned', label: 'e', meaning: 'e' }] }), 'UNKNOWN_FIELD', 'contract: states');
  refuses('C2.nodeState', 'C2 a node state under Criterion Assessment is UNKNOWN_FIELD', crit({ nodes: [{ id: 'n', label: 'n', state: 'earned' }] }), 'UNKNOWN_FIELD', 'nodes[0]: state');
  refuses('C2.recordState', 'C2 a record state under Criterion Assessment is UNKNOWN_FIELD', crit({ records: [{ id: 'r', label: 'r', state: 'earned' }] }), 'UNKNOWN_FIELD', 'records[0]: state');
  refuses('C2.root', 'C2 root.assessment is UNKNOWN_FIELD: the framing root takes none', crit({ root: { id: 'R', label: 'root', assessment: 'favorable' } }), 'UNKNOWN_FIELD', 'root: assessment');
  refuses('C2.spectralAssessment', 'C2 an assessment under Spectral State is UNKNOWN_FIELD', tiny({ nodes: [{ id: 'n', label: 'n', assessment: 'favorable' }] }), 'UNKNOWN_FIELD', 'nodes[0]: assessment');
  /* each declaration missing, empty, a number and an object, the others present */
  for (const [k] of DECLARED) {
    const got = [[without(CRIT, k), 'undefined'], [{ ...CRIT, [k]: '' }, '""'], [{ ...CRIT, [k]: 7 }, '7'], [{ ...CRIT, [k]: { text: 'x' } }, 'an object']].map(([sem, shown]) => {
      const o = result(crit({}, sem)), want = `radial contract SEMANTIC_DECLARATION: semantic.${k} must be a non-empty string, got ${shown}`;
      return { ok: !o.ok && o.code === 'SEMANTIC_DECLARATION' && o.message === want, got: o.ok ? 'accepted' : o.message };
    });
    add('C3.' + k, `C3 semantic.${k} missing, empty, a number or an object is SEMANTIC_DECLARATION, naming the field`, got.every((g) => g.ok),
      got.filter((g) => !g.ok).map((g) => g.got).join(' · ') || 'missing · empty · 7 · an object');
  }
  const ONE = 'one of favorable, caution, adverse, unassessed';
  refuses('C4.missing', 'C4 a leaf without an assessment is NODE_ASSIGNMENT: nothing is inferred', crit({ nodes: [{ id: 'n', label: 'n' }] }), 'NODE_ASSIGNMENT',
    `"n": every leaf declares its assessment, ${ONE}`);
  refuses('C4.second', 'C4 every leaf is checked: the second leaf without one is named', crit({ nodes: [{ id: 'a', label: 'a', assessment: 'caution' }, { id: 'b', label: 'b' }] }), 'NODE_ASSIGNMENT',
    `"b": every leaf declares its assessment, ${ONE}`);
  refuses('C4.word', 'C4 an assessment outside the four roles is NODE_ASSIGNMENT', crit({ nodes: [{ id: 'n', label: 'n', assessment: 'good' }] }), 'NODE_ASSIGNMENT',
    `"n": assessment "good" is not ${ONE}`);
  refuses('C4.spectral', 'C4 a Spectral State role as an assessment is NODE_ASSIGNMENT', crit({ nodes: [{ id: 'n', label: 'n', assessment: 'earned' }] }), 'NODE_ASSIGNMENT',
    `"n": assessment "earned" is not ${ONE}`);
  refuses('C4.label', 'C4 an owner word in place of its role is NODE_ASSIGNMENT', crit({ nodes: [{ id: 'n', label: 'n', assessment: 'Favorable' }] }), 'NODE_ASSIGNMENT',
    `"n": assessment "Favorable" is not ${ONE}`);
  refuses('C4.number', 'C4 an assessment given as a number is NODE_ASSIGNMENT', crit({ nodes: [{ id: 'n', label: 'n', assessment: 1 }] }), 'NODE_ASSIGNMENT', `"n": assessment 1 is not ${ONE}`);
  refuses('C4.null', 'C4 an assessment given as null is NODE_ASSIGNMENT', crit({ nodes: [{ id: 'n', label: 'n', assessment: null }] }), 'NODE_ASSIGNMENT', `"n": assessment null is not ${ONE}`);
  refuses('C5.container', 'C5 an assessment on a declared container is ASSIGNMENT_SCOPE', crit({ nodes: [{ id: 'g', label: 'g', container: true, assessment: 'favorable' }, { id: 'n', label: 'n', assessment: 'favorable' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes an assessment');
  refuses('C5.parent', 'C5 an assessment on a node with children is ASSIGNMENT_SCOPE, nothing aggregated', crit({ nodes: [{ id: 'g', label: 'g', assessment: 'adverse' }, { id: 'n', label: 'n', parent: 'g', assessment: 'adverse' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes an assessment');
  refuses('C5.unassessed', 'C5 even unassessed on a container is ASSIGNMENT_SCOPE', crit({ nodes: [{ id: 'g', label: 'g', container: true, assessment: 'unassessed' }, { id: 'n', label: 'n', parent: 'g', assessment: 'caution' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes an assessment');
  refuses('C5.record', 'C5 an assessment on an undrawn record is ASSIGNMENT_SCOPE', crit({ records: [{ id: 'r', label: 'r', assessment: 'favorable' }] }), 'ASSIGNMENT_SCOPE',
    '"r" is an undrawn record: only a leaf takes an assessment');
  /* acceptance: each role on a leaf; a container and a record with none; the visitor-facilities composition */
  const each = ['favorable', 'caution', 'adverse', 'unassessed'].filter((a) => !result(crit({ nodes: [{ id: 'n', label: 'n', assessment: a }] })).ok);
  const grouped = result(crit({ nodes: [{ id: 'g', label: 'g', container: true }, { id: 'n', label: 'n', parent: 'g', assessment: 'adverse' }], records: [{ id: 'r', label: 'r' }] }));
  add('C6.roles', 'C6 each of the four roles is accepted on a leaf, and a container and a record with none', each.length === 0 && grouped.ok,
    each.length ? 'refused: ' + each.join(', ') : grouped.ok ? 'favorable · caution · adverse · unassessed' : grouped.message);
  const fac = P.facilities, fo = result(fac), L = leavesOf(fac), tally = {};
  L.forEach((n) => { tally[n.assessment] = (tally[n.assessment] || 0) + 1; });
  const others = fac.nodes.filter((n) => !L.includes(n));
  add('C6.facilities', 'C6 the visitor-facilities composition is accepted: 220 leaves, 26 favorable, 103 caution, 70 adverse, 21 unassessed; 28 containers and 2 records with none',
    fo.ok && L.length === 220 && tally.favorable === 26 && tally.caution === 103 && tally.adverse === 70 && tally.unassessed === 21 && Object.keys(tally).length === 4 &&
    others.length === 28 && others.every((n) => n.assessment === undefined && n.state === undefined) &&
    fac.records.length === 2 && fac.records.every((r) => r.assessment === undefined && r.state === undefined) && fac.states === undefined,
    fo.ok ? `${L.length} leaves ${JSON.stringify(tally)} · ${others.length} containers · ${fac.records.length} records` : fo.message);
  /* the same specimen under the other system: the geometry the parks specimen has, identifier for identifier */
  const geo = ['weighted', 'equal'].map((allocation) => { try { return { allocation, ...sameGeometry(RC, P.specimen, fac, allocation) }; } catch (e) { return { allocation, ok: false, error: e.message }; } });
  add('C7', 'C7 the visitor-facilities layout is the specimen\'s: every identifier in the same order at the same position, radius, bearing, depth and parent, under both allocations',
    geo.every((g) => g.ok && g.nodes === 249), geo.map((g) => g.error ? `${g.allocation}: ${g.error}` : `${g.allocation}: ${g.nodes} nodes, ${g.moved.length} moved`).join(' · '));
  /* C8: SYSTEMS, ASSESSMENT_ROLES and DECLARATIONS, which R.contract exposes, are frozen. A host script's push on each throws and leaves
     it as it was, and a system name pushed onto SYSTEMS is refused SEMANTIC_SYSTEM, never drawn as another
     system; a push that lands is taken back, so the run reads the tables as written */
  const tables = ['SYSTEMS', 'ASSESSMENT_ROLES', 'DECLARATIONS'].map((k) => {
    const a = RC.contract[k], n = a.length; let threw = false, sys = null;
    try { a.push('magenta'); } catch (e) { threw = e.name === 'TypeError'; }
    if (k === 'SYSTEMS') sys = result(tiny({ semantic: { system: 'magenta' } }));
    const kept = a.length === n; if (!kept) a.length = n;
    return { k, frozen: Object.isFrozen(a), threw, kept, sys: sys && (sys.ok ? 'accepted' : sys.code) };
  });
  add('C8', 'C8 the admission tables are frozen: SYSTEMS, ASSESSMENT_ROLES and DECLARATIONS each refuse a host script\'s push, and a system name pushed onto SYSTEMS is still SEMANTIC_SYSTEM',
    tables.every((t) => t.frozen && t.threw && t.kept) && tables[0].sys === 'SEMANTIC_SYSTEM', JSON.stringify(tables));
  return out;
}
{
  for (const r of criterion(R)) check(r.name, r.ok, r.detail);
}

/* ------------------------------------------------------------------ E -- */
/* Evidence State: its resolver (M4), the treatment of every role under all three systems (M5), its
   contract's refusals and acceptance (E1-E8), and the legend model it gives the key (E9, E10). The
   owner's six words are written here; the six meanings are written here too and read against
   evidence-state.md, so a paraphrase in either place fails. */
const EV = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'];
const EV_ALL = [...EV, 'unrecorded'];
/* strings that say nothing, spaces and punctuation alone, each as a refusal shows it; and strings that say something, one letter or
   number in any script, among spaces and punctuation: the predicate Review Semantics' C18 applies to a record's words */
const SAYS_NOTHING = [['   ', '"   "'], ['\u2014', '"\u2014"'], ['...', '"..."'], [' - / ', '" - / "'], ['\t\n', '"\\t\\n"']];
const SAYS_SOMETHING = ['\u2014a', ' 7 ', '\u00e9', '\u65e5', '(x)'];
const EV_FILLED = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved'];
const EV_WORDS = { 'supported': 'Supported', 'partially-supported': 'Partially supported', 'weakened': 'Weakened',
                   'contradicted': 'Contradicted', 'unresolved': 'Unresolved', 'not-yet-testable': 'Not yet testable' };
const EV_MEANINGS = {
  'supported': 'available evidence supports the claim.',
  'partially-supported': 'available evidence supports only a bounded part or a qualified extent of the claim.',
  'weakened': 'material adverse evidence undermines the claim, without sufficient grounds to reject it.',
  'contradicted': 'current evidence provides sufficient grounds to reject the claim as stated, within its declared scope and conditions; the assignment may change with new evidence.',
  'unresolved': 'no sufficiently grounded positive or adverse disposition is warranted.',
  'not-yet-testable': 'a meaningful test is unavailable at the current stage; ordinary missing or uncollected evidence is not enough.'
};
const EV_NOTE = 'A gray mark records no evidence. Not yet testable is drawn hollow and dashed, never filled.';
const EV_DECLARED = [['claim', 'Claim'], ['scope', 'Scope'], ['basis', 'Basis']];
const EVSEM = { system: 'evidence-state', claim: 'the place meets its posted visitor standard',
                scope: 'every place in the fictional Vellmark park system; groups are not assessed',
                basis: 'synthetic inspection notes, assigned for the exercise' };
const EV_PROBES = [...PROBES, ...EV_ALL, 'Supported', 'not yet testable', 'Not yet testable'];
/* the test's own Evidence State composition: the visitor-facilities specimen with every leaf's
   assessment replaced by an evidence role in turn, so every role and unrecorded occur on many leaves;
   synthetic, written for these checks, and not the published specimen */
function evidenceOf(fac) {
  const c = clone(fac);
  c.semantic = { ...EVSEM };
  leavesOf(c).forEach((n, i) => { delete n.assessment; n.evidence = EV_ALL[i % EV_ALL.length]; });
  return c;
}
const EVFIX = evidenceOf(FIX.facilities);
const evid = (extra, sem = EVSEM) => Object.assign({ root: { id: 'R', label: 'root' }, semantic: sem, nodes: [{ id: 'n', label: 'n', evidence: 'supported' }] }, extra);
/* the six meanings as evidence-state.md states them, each after its role in The six roles */
const OWNER_MD = fs.readFileSync(path.join(ROOT, 'evidence-state.md'), 'utf8');
function evidenceResolver(RC, P = EVFIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const asm = (d) => { try { return RC.contract.assemble(d); } catch (e) { return { error: e.message }; } };
  const A = asm(P), S = A.system || {};
  const data = !A.error && S.name === 'evidence-state' && S.title === 'Evidence State' && S.keyed === true && S.none === 'unrecorded' &&
    JSON.stringify(S.roles) === JSON.stringify(EV_ALL) &&
    same(S.declarations, EV_DECLARED.map(([field, label]) => ({ field, label, value: EVSEM[field] }))) &&
    JSON.stringify(S.tokenNames) === JSON.stringify(EV.map((r) => '--evidence-' + r));
  add('M4.data', 'M4 Evidence State\'s resolver: keyed, its seven roles with unrecorded last, none unrecorded, its three declarations Claim, Scope and Basis, and the six --evidence-* tokens',
    data, A.error || `roles ${JSON.stringify(S.roles)} · declarations ${(S.declarations || []).map((x) => x.label).join(' · ')} · tokens ${(S.tokenNames || []).length}`);
  const rows = S.rows || [];
  add('M4.rows', 'M4 its key has six rows, the owner\'s roles in the owner\'s order, not yet testable its own row, unrecorded none',
    rows.length === 6 && JSON.stringify(rows.map((r) => r.role)) === JSON.stringify(EV), JSON.stringify(rows.map((r) => r.role)));
  add('M4.words', 'M4 each row and word() carries the owner\'s word, "Not yet testable" included, and unrecorded and anything else no word',
    rows.length === 6 && rows.every((r) => r.label === EV_WORDS[r.role]) &&
    EV_PROBES.every((r) => call(S.word, r) === (EV.includes(r) ? EV_WORDS[r] : null)),
    rows.map((r) => r.label).join(' · '));
  const lines = EV.map((r) => [r, OWNER_MD.includes('- **`' + r + '`** // ' + EV_MEANINGS[r])]);
  add('M4.meanings', 'M4 each row carries its role\'s meaning, verbatim as evidence-state.md states it under The six roles',
    rows.length === 6 && rows.every((r) => r.meaning === EV_MEANINGS[r.role]) && lines.every(([, ok]) => ok),
    lines.filter(([, ok]) => !ok).map(([r]) => r + ' not in evidence-state.md').join(' · ') || rows.filter((r) => r.meaning !== EV_MEANINGS[r.role]).map((r) => r.role + ' off').join(' · ') || 'six of six');
  const offPaint = EV_PROBES.map((r) => [r, call(S.paint, r), EV.includes(r) ? 'var(--evidence-' + r + ')' : 'var(--fg-1)']).filter(([, v, w]) => v !== w);
  add('M4.paint', 'M4 each of the six roles paints var(--evidence-<role>), not yet testable included, and unrecorded, null and anything else the structural wash var(--fg-1), never a --state-* token',
    offPaint.length === 0, offPaint.length ? 'off ' + JSON.stringify(offPaint) : EV.length + ' roles · wash ' + call(S.paint, 'unrecorded'));
  const offTreat = EV_PROBES.map((r) => [r, call(S.treatment, r), EV_FILLED.includes(r) ? 'fill' : r === 'not-yet-testable' ? 'hollow' : 'wash']).filter(([, v, w]) => v !== w);
  add('M4.treatment', 'M4 the five chromatic roles are filled, not yet testable is hollow, never filled and never washed, and unrecorded and anything else washed',
    offTreat.length === 0, offTreat.length ? 'off ' + JSON.stringify(offTreat) : 'fill ×5 · hollow: not-yet-testable · wash');
  const offAsserts = EV_PROBES.filter((r) => call(S.asserts, r) !== EV.includes(r));
  add('M4.asserts', 'M4 asserts() is true of the six roles, which take a key row and a word, and false of unrecorded and anything else',
    offAsserts.length === 0, offAsserts.length ? 'off ' + JSON.stringify(offAsserts) : 'six');
  const kids = new Set(P.nodes.map((n) => n.parent).filter(Boolean));
  const leaves = P.nodes.filter((n) => !kids.has(n.id) && n.container !== true), groups = P.nodes.filter((n) => kids.has(n.id) || n.container === true);
  const offLeaf = leaves.filter((n) => call(S.roleOf, n) !== n.evidence ||
    !same(call(S.stateOf, n), EV.includes(n.evidence) ? { role: n.evidence, label: EV_WORDS[n.evidence], meaning: EV_MEANINGS[n.evidence] } : null));
  const offGroup = groups.filter((n) => call(S.stateOf, n) !== null || call(S.roleOf, n) !== 'unrecorded');
  add('M4.nodes', 'M4 each leaf\'s role is its evidence and its state its row, an unrecorded leaf\'s none; a group asserts none and is unrecorded',
    !A.error && leaves.length > 0 && offLeaf.length === 0 && offGroup.length === 0 && call(S.stateOf, null) === null,
    A.error || `${leaves.length} leaves, ${groups.length} groups` + (offLeaf.length ? ` · leaves off ${offLeaf.length}` : '') + (offGroup.length ? ` · groups off ${offGroup.length}` : ''));
  add('M4.key', 'M4 its key\'s owner note, and its inspector shows the declarations and "No evidence recorded" for a leaf with none',
    S.note === EV_NOTE && same(S.inspect, { declarations: true, none: 'No evidence recorded' }), `${JSON.stringify(S.note)} · ${JSON.stringify(S.inspect)}`);
  /* M5: the treatment of Spectral State, Criterion Assessment and Evidence State is one of three words,
     and Spectral State and Criterion Assessment fill exactly the roles they assert, with no note and
     nothing more in the inspector; Review State's treatment is M6's */
  const systems = [['Spectral State', asm(FIX.specimen).system], ['an explicit spectral-state', asm(Object.assign(clone(FIX.specimen), { semantic: { system: 'spectral-state' } })).system],
                   ['Criterion Assessment', asm(FIX.facilities).system], ['Evidence State', S]];
  const m5 = systems.map(([name, X]) => {
    if (!X) return { name, ok: false, why: 'no system' };
    const words = EV_PROBES.map((r) => call(X.treatment, r));
    const three = words.every((w) => w === 'fill' || w === 'hollow' || w === 'wash');
    const keyedOld = X.name !== 'evidence-state';
    const asWas = !keyedOld || EV_PROBES.every((r) => call(X.treatment, r) === (call(X.asserts, r) ? 'fill' : 'wash'));
    const plain = !keyedOld || (X.note === null && same(X.inspect, { declarations: false, none: null }));
    return { name, ok: three && asWas && plain, why: !three ? 'a fourth word ' + JSON.stringify(words.filter((w) => !['fill', 'hollow', 'wash'].includes(w))) : !asWas ? 'treatment is not fill-where-asserted' : !plain ? 'a note or an inspector section' : '' };
  });
  add('M5', 'M5 treatment() answers fill, hollow or wash for every probe under Spectral State, Criterion Assessment and Evidence State; Spectral State, explicit or absent, and Criterion Assessment fill exactly what they assert and wash the rest, with no key note and no inspector section beyond the row',
    m5.every((x) => x.ok), m5.map((x) => x.name + (x.ok ? '' : ': ' + x.why)).join(' · '));
  return out;
}
function evidenceContract(RC, P = EVFIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const result = (data) => { try { RC.contract.assemble(data); return { ok: true }; } catch (e) { return { ok: false, code: e.code, message: e.message }; } };
  const refuses = (key, name, data, code, msg) => {
    const o = result(data), want = `radial contract ${code}: ${msg}`;
    add(key, name, !o.ok && o.code === code && o.message === want, o.ok ? `accepted; expected ${code}` : o.message.slice(0, 170));
  };
  /* E1: the system's name, and nothing like it */
  add('E1.name', 'E1 { system: "evidence-state" } with its three declarations is admitted', result(evid({})).ok, result(evid({})).message || 'accepted');
  refuses('E1.near', 'E1 a near name is SEMANTIC_SYSTEM, with no fallback to another system', tiny({ semantic: { system: 'evidence' } }), 'SEMANTIC_SYSTEM',
    'semantic.system must be one of spectral-state, criterion-assessment, evidence-state, review-state, got "evidence"');
  /* E2: the key sets an Evidence State instance takes */
  refuses('E2.extra', 'E2 an extra key on the Evidence State declaration is UNKNOWN_FIELD', evid({}, { ...EVSEM, weight: 'w' }), 'UNKNOWN_FIELD', 'semantic: weight');
  refuses('E2.criterion', 'E2 a Criterion Assessment declaration on Evidence State is UNKNOWN_FIELD', evid({}, { ...EVSEM, criterion: 'c' }), 'UNKNOWN_FIELD', 'semantic: criterion');
  refuses('E2.states', 'E2 top-level states under Evidence State are UNKNOWN_FIELD', evid({ states: [{ role: 'earned', label: 'e', meaning: 'e' }] }), 'UNKNOWN_FIELD', 'contract: states');
  refuses('E2.nodeState', 'E2 a node state under Evidence State is UNKNOWN_FIELD', evid({ nodes: [{ id: 'n', label: 'n', state: 'earned' }] }), 'UNKNOWN_FIELD', 'nodes[0]: state');
  refuses('E2.assessment', 'E2 an assessment under Evidence State is UNKNOWN_FIELD', evid({ nodes: [{ id: 'n', label: 'n', assessment: 'favorable' }] }), 'UNKNOWN_FIELD', 'nodes[0]: assessment');
  refuses('E2.recordState', 'E2 a record state under Evidence State is UNKNOWN_FIELD', evid({ records: [{ id: 'r', label: 'r', state: 'earned' }] }), 'UNKNOWN_FIELD', 'records[0]: state');
  refuses('E2.root', 'E2 root.evidence is UNKNOWN_FIELD: the framing root takes none', evid({ root: { id: 'R', label: 'root', evidence: 'supported' } }), 'UNKNOWN_FIELD', 'root: evidence');
  refuses('E2.underCriterion', 'E2 evidence under Criterion Assessment is UNKNOWN_FIELD', crit({ nodes: [{ id: 'n', label: 'n', evidence: 'supported' }] }), 'UNKNOWN_FIELD', 'nodes[0]: evidence');
  refuses('E2.underSpectral', 'E2 evidence under Spectral State is UNKNOWN_FIELD', tiny({ nodes: [{ id: 'n', label: 'n', evidence: 'supported' }] }), 'UNKNOWN_FIELD', 'nodes[0]: evidence');
  /* E3: each declaration missing, empty, a number and an object, the others present */
  for (const [k] of EV_DECLARED) {
    const got = [[without(EVSEM, k), 'undefined'], [{ ...EVSEM, [k]: '' }, '""'], [{ ...EVSEM, [k]: 7 }, '7'], [{ ...EVSEM, [k]: { text: 'x' } }, 'an object']].map(([sem, shown]) => {
      const o = result(evid({}, sem)), want = `radial contract SEMANTIC_DECLARATION: semantic.${k} must be a non-empty string, got ${shown}`;
      return { ok: !o.ok && o.code === 'SEMANTIC_DECLARATION' && o.message === want, got: o.ok ? 'accepted' : o.message };
    });
    add('E3.' + k, `E3 semantic.${k} missing, empty, a number or an object is SEMANTIC_DECLARATION, naming the field`, got.every((g) => g.ok),
      got.filter((g) => !g.ok).map((g) => g.got).join(' · ') || 'missing · empty · 7 · an object');
  }
  /* E3n: a declaration must say something: spaces or punctuation alone are SEMANTIC_DECLARATION, as Review Semantics' C18 reads a
     record's words; one letter or number, in any script, is accepted */
  for (const [k] of EV_DECLARED) {
    const off = SAYS_NOTHING.map(([v, shown]) => {
      const o = result(evid({}, { ...EVSEM, [k]: v })), want = `radial contract SEMANTIC_DECLARATION: semantic.${k} must be a string with a letter or a number in it, got ${shown}`;
      return o.ok ? shown + ' accepted' : o.code === 'SEMANTIC_DECLARATION' && o.message === want ? null : o.message;
    }).concat(SAYS_SOMETHING.map((v) => { const o = result(evid({}, { ...EVSEM, [k]: v })); return o.ok ? null : JSON.stringify(v) + ' refused: ' + o.message; })).filter(Boolean);
    add('E3n.' + k, `E3n semantic.${k} of spaces or punctuation alone is SEMANTIC_DECLARATION: it names nothing; with one letter or number, in any script, it is accepted`,
      off.length === 0, off.slice(0, 2).join(' · ') || SAYS_NOTHING.length + ' refused · ' + SAYS_SOMETHING.length + ' accepted');
  }
  /* E4: every leaf declares one of the seven */
  const ONE = 'one of ' + EV_ALL.join(', ');
  refuses('E4.missing', 'E4 a leaf without evidence is NODE_ASSIGNMENT: nothing is inferred, not even unrecorded', evid({ nodes: [{ id: 'n', label: 'n' }] }), 'NODE_ASSIGNMENT',
    `"n": every leaf declares its evidence, ${ONE}`);
  refuses('E4.second', 'E4 every leaf is checked: the second leaf without evidence is named', evid({ nodes: [{ id: 'a', label: 'a', evidence: 'weakened' }, { id: 'b', label: 'b' }] }), 'NODE_ASSIGNMENT',
    `"b": every leaf declares its evidence, ${ONE}`);
  for (const [key, v, shown] of [['word', 'proven', '"proven"'], ['spectral', 'earned', '"earned"'], ['criterion', 'favorable', '"favorable"'], ['label', 'Not yet testable', '"Not yet testable"'],
                                 ['spaced', 'not yet testable', '"not yet testable"'], ['retired', 'external', '"external"'], ['number', 1, '1'], ['null', null, 'null']])
    refuses('E4.' + key, `E4 evidence ${shown} is NODE_ASSIGNMENT: only the seven roles, by their names`, evid({ nodes: [{ id: 'n', label: 'n', evidence: v }] }), 'NODE_ASSIGNMENT',
      `"n": evidence ${shown} is not ${ONE}`);
  /* E5: a container and an undrawn record take none */
  refuses('E5.container', 'E5 evidence on a declared container is ASSIGNMENT_SCOPE', evid({ nodes: [{ id: 'g', label: 'g', container: true, evidence: 'supported' }, { id: 'n', label: 'n', evidence: 'supported' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes evidence');
  refuses('E5.parent', 'E5 evidence on a node with children is ASSIGNMENT_SCOPE, nothing aggregated', evid({ nodes: [{ id: 'g', label: 'g', evidence: 'contradicted' }, { id: 'n', label: 'n', parent: 'g', evidence: 'contradicted' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes evidence');
  refuses('E5.unrecorded', 'E5 even unrecorded on a container is ASSIGNMENT_SCOPE', evid({ nodes: [{ id: 'g', label: 'g', container: true, evidence: 'unrecorded' }, { id: 'n', label: 'n', parent: 'g', evidence: 'unresolved' }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes evidence');
  refuses('E5.record', 'E5 evidence on an undrawn record is ASSIGNMENT_SCOPE', evid({ records: [{ id: 'r', label: 'r', evidence: 'supported' }] }), 'ASSIGNMENT_SCOPE',
    '"r" is an undrawn record: only a leaf takes evidence');
  /* E6: acceptance: each role on a leaf, a container and a record with none, and the test's composition */
  const each = EV_ALL.filter((r) => !result(evid({ nodes: [{ id: 'n', label: 'n', evidence: r }] })).ok);
  const grouped = result(evid({ nodes: [{ id: 'g', label: 'g', container: true }, { id: 'n', label: 'n', parent: 'g', evidence: 'not-yet-testable' }], records: [{ id: 'r', label: 'r' }] }));
  add('E6.roles', 'E6 each of the seven roles is accepted on a leaf, not yet testable and unrecorded included, and a container and a record with none', each.length === 0 && grouped.ok,
    each.length ? 'refused: ' + each.join(', ') : grouped.ok ? EV_ALL.join(' · ') : grouped.message);
  const po = result(P), L = leavesOf(P), tally = {};
  L.forEach((n) => { tally[n.evidence] = (tally[n.evidence] || 0) + 1; });
  add('E6.composition', 'E6 the test\'s Evidence State composition is accepted: 220 leaves, every one of the seven roles on at least 31 of them; 28 containers and 2 records with none',
    po.ok && L.length === 220 && EV_ALL.every((r) => tally[r] >= 31) && Object.keys(tally).length === 7 &&
    P.nodes.filter((n) => !L.includes(n)).every((n) => n.evidence === undefined && n.assessment === undefined) && P.records.every((r) => r.evidence === undefined) && P.states === undefined,
    po.ok ? `${L.length} leaves ${JSON.stringify(tally)}` : po.message);
  /* E7: the same specimen under Evidence State: the geometry the parks specimen has */
  const geo = ['weighted', 'equal'].map((allocation) => { try { return { allocation, ...sameGeometry(RC, FIX.specimen, P, allocation) }; } catch (e) { return { allocation, ok: false, error: e.message }; } });
  add('E7', 'E7 the Evidence State layout is the specimen\'s: every identifier in the same order at the same position, radius, bearing, depth and parent, under both allocations',
    geo.every((g) => g.ok && g.nodes === 249), geo.map((g) => g.error ? `${g.allocation}: ${g.error}` : `${g.allocation}: ${g.nodes} nodes, ${g.moved.length} moved`).join(' · '));
  /* E8: EVIDENCE_ROLES is frozen as the other admission tables are, and lists the seven */
  const t = (() => {
    const a = RC.contract.EVIDENCE_ROLES; if (!a) return { exposed: false };
    const n = a.length; let threw = false;
    try { a.push('magenta'); } catch (e) { threw = e.name === 'TypeError'; }
    const kept = a.length === n; if (!kept) a.length = n;
    return { exposed: true, frozen: Object.isFrozen(a), threw, kept, roles: Array.from(a) };
  })();
  add('E8', 'E8 R.contract.EVIDENCE_ROLES lists the seven roles and is frozen: a host script\'s push throws and leaves it as it was',
    t.exposed && t.frozen && t.threw && t.kept && JSON.stringify(t.roles) === JSON.stringify(EV_ALL), JSON.stringify(t));
  /* E11: each leaf's role is read as it was validated. The data stays the consumer's, unfrozen; a later change to a leaf's evidence
     moves neither its role nor its row, so a mark, its inspector and its announcement keep one role */
  const e11 = (() => {
    const d = clone(P), A = (() => { try { return RC.contract.assemble(d); } catch (e) { return { error: e.message }; } })();
    if (A.error) return { ok: false, why: A.error };
    const S = A.system, L2 = leavesOf(d), a = L2.find((x) => x.evidence === 'not-yet-testable'), u = L2.find((x) => x.evidence === 'unrecorded');
    const thawed = !Object.isFrozen(a) && !Object.isFrozen(u);
    a.evidence = 'supported'; u.evidence = 'contradicted';
    const roles = [call(S.roleOf, a), call(S.roleOf, u)], rows = [call(S.stateOf, a), call(S.stateOf, u)];
    return { ok: thawed && JSON.stringify(roles) === JSON.stringify(['not-yet-testable', 'unrecorded']) && !!rows[0] && rows[0].label === 'Not yet testable' && rows[1] === null,
             thawed, roles, rows: rows.map((r) => r && r.label) };
  })();
  add('E11', 'E11 each leaf\'s evidence is read as validated: the data stays the consumer\'s, unfrozen; changed afterwards, a not-yet-testable leaf keeps its role and row and an unrecorded one keeps none',
    e11.ok, JSON.stringify(e11));
  return out;
}
{
  for (const r of evidenceResolver(R)) check(r.name, r.ok, r.detail);
  for (const r of evidenceContract(R)) check(r.name, r.ok, r.detail);
}
/* E9, E10: the legend model, DOM-free, built in Node from the legend module the page loads. Under
   Evidence State it carries the six rows, the system's name, its three declarations and the owner
   note; Criterion Assessment's carries no note. A keyed system with no declarations gives an empty
   list, and nothing reads a first declaration that is not there. */
{
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['diagrams-radial-contract.js', 'diagrams-radial-legend.js'])
    vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  const RL = ctx.DIAGRAM_RADIAL, cfg = { headings: { state: 'color', line: 'line', shape: 'shape' } };
  const model = (A) => { try { return RL.modules.legend.model(A, cfg); } catch (e) { return { error: e.message }; } };
  const E = model(RL.contract.assemble(clone(EVFIX))), C = model(RL.contract.assemble(clone(FIX.facilities)));
  check('E9 the Evidence State legend model: the six rows with the owner\'s words and meanings, "Evidence State", Claim, Scope and Basis with their values, and the owner note; Criterion Assessment\'s has no note',
    !E.error && same(E.states, EV.map((r) => ({ role: r, label: EV_WORDS[r], meaning: EV_MEANINGS[r] }))) && E.system === 'Evidence State' &&
    same(E.declarations, EV_DECLARED.map(([field, label]) => ({ field, label, value: EVSEM[field] }))) && E.note === EV_NOTE &&
    !C.error && C.system === 'Criterion Assessment' && C.declarations.length === 5 && !('note' in C),
    E.error || C.error || `${E.states.length} rows · ${E.declarations.map((d) => d.label).join(' · ')} · ${JSON.stringify(E.note)} · criterion note ${'note' in C ? 'present' : 'absent'}`);
  const A = RL.contract.assemble(clone(EVFIX)), none = Object.assign({}, A, { system: Object.freeze(Object.assign({}, A.system, { declarations: Object.freeze([]) })) });
  const Z = model(none);
  check('E10 a keyed system with no declarations: its legend model has an empty declaration list and keeps its rows and note, with no error',
    !Z.error && Array.isArray(Z.declarations) && Z.declarations.length === 0 && Z.states.length === 6 && Z.note === EV_NOTE, Z.error || JSON.stringify(Z.declarations));
}

/* Review State: its resolver (M6), the record members of every system (M7), its contract's refusals and
   acceptance (W1-W9), its records kept as validated (W10), and the legend model it gives the key (W11).
   The owner's five words are written here and read against review-semantics.md, The five roles, so a
   paraphrase in either place fails. */
const RV = ['proposed', 'correction-requested', 'open', 'accepted', 'declined'];
const RV_ALL = [...RV, 'none'];
const RV_WORDS = { 'proposed': 'Proposed', 'correction-requested': 'Correction requested', 'open': 'Open question', 'accepted': 'Accepted', 'declined': 'Declined' };
const RV_PAINT = { 'proposed': 'proposed', 'correction-requested': 'proposed', 'open': 'open', 'accepted': 'accepted', 'declined': 'declined' };
const RV_NOTE = 'A gray mark has no decision recorded. Selecting a mark opens its record; it changes nothing.';
const RV_FIELDS = [['object', 'Object'], ['actor', 'Actor'], ['scope', 'Scope'], ['condition', 'Condition']];
const RVSEM = { system: 'review-state', subject: 'which places enter a synthetic works plan' };
const RV_PROBES = [...PROBES, ...RV_ALL, 'Accepted', 'correction requested', 'Open question', 'open question', 'approved'];
const RV_ONE = 'one of ' + RV_ALL.join(', ');
/* a whole record for an outcome, none's bare */
const REC = (outcome, extra) => outcome === 'none' ? { outcome } : Object.assign({ outcome, object: 'works request, v1', actor: 'parks board', scope: 'the plan' }, extra || {});
/* the test's own Review State composition: the visitor-facilities specimen with every leaf's assessment replaced
   by a review in turn, every outcome and none on many leaves, half the records with a condition; synthetic,
   written for these checks, and not the published specimen */
function reviewOf(fac) {
  const c = clone(fac);
  c.semantic = { ...RVSEM };
  leavesOf(c).forEach((n, i) => { delete n.assessment; n.review = REC(RV_ALL[i % RV_ALL.length], Math.floor(i / RV_ALL.length) % 2 ? { condition: 'once funded' } : {}); });
  return c;
}
const RVFIX = reviewOf(FIX.facilities);
const rev = (extra, sem = RVSEM) => Object.assign({ root: { id: 'R', label: 'root' }, semantic: sem, nodes: [{ id: 'n', label: 'n', review: REC('accepted') }] }, extra);
/* the five roles as review-semantics.md states them: each role and its words, in The five roles */
const RS_MD = fs.readFileSync(path.join(ROOT, 'review-semantics.md'), 'utf8');
const RS_ROWS = [['proposed', 'Proposed, or Correction requested'], ['open', 'Open question'], ['accepted', 'Accepted'], ['declined', 'Declined'], ['none', 'No decision recorded']];
/* a record as the resolver should give it: frozen, its paint role, its word, and each field it names, labeled, in order */
const wholeOf = (r) => RV.includes(r.outcome) ? { outcome: r.outcome, review: RV_PAINT[r.outcome], word: RV_WORDS[r.outcome],
  fields: RV_FIELDS.filter(([k]) => r[k] !== undefined).map(([field, label]) => ({ field, label, value: r[field] })) } : null;
const deepFrozen = (v) => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
function reviewResolver(RC, P = RVFIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const asm = (d) => { try { return RC.contract.assemble(d); } catch (e) { return { error: e.message }; } };
  const A = asm(P), S = A.system || {};
  add('M6.data', 'M6 Review State\'s resolver: keyed, its six roles with none last, none none, its one declaration Subject, and its four --review-* tokens, Correction requested painting from Proposed\'s',
    !A.error && S.name === 'review-state' && S.title === 'Review State' && S.keyed === true && S.none === 'none' && JSON.stringify(S.roles) === JSON.stringify(RV_ALL) &&
    same(S.declarations, [{ field: 'subject', label: 'Subject', value: RVSEM.subject }]) &&
    JSON.stringify(S.tokenNames) === '["--review-proposed","--review-open","--review-accepted","--review-declined"]',
    A.error || `roles ${JSON.stringify(S.roles)} · declarations ${(S.declarations || []).map((x) => x.label).join(' · ')} · tokens ${JSON.stringify(S.tokenNames)}`);
  const rows = S.rows || [];
  add('M6.rows', 'M6 its key has five rows, the owner\'s outcomes in the owner\'s order, Correction requested its own row beside Proposed, none none, and no meaning line',
    rows.length === 5 && JSON.stringify(rows.map((r) => r.role)) === JSON.stringify(RV) && rows.every((r) => r.meaning === null), JSON.stringify(rows.map((r) => r.role)));
  const owner = RS_ROWS.map(([r, w]) => [r, RS_MD.includes('| `' + r + '` | ' + w + ' |')]);
  add('M6.words', 'M6 each row and word() carries the owner\'s words, read against review-semantics.md, The five roles; none and anything else no word',
    rows.length === 5 && rows.every((r) => r.label === RV_WORDS[r.role]) && RV_PROBES.every((r) => call(S.word, r) === (RV.includes(r) ? RV_WORDS[r] : null)) && owner.every(([, ok]) => ok),
    owner.filter(([, ok]) => !ok).map(([r]) => r + ' not in review-semantics.md').join(' · ') || rows.map((r) => r.label).join(' · '));
  const offPaint = RV_PROBES.map((r) => [r, call(S.paint, r), RV.includes(r) ? 'var(--review-' + RV_PAINT[r] + ')' : 'var(--fg-1)']).filter(([, v, w]) => v !== w);
  add('M6.paint', 'M6 each outcome paints var(--review-<role>), Correction requested var(--review-proposed), and none, null and anything else the structural wash var(--fg-1), never a --state-* token',
    offPaint.length === 0, offPaint.length ? 'off ' + JSON.stringify(offPaint) : RV.map((r) => call(S.paint, r)).join(' · '));
  const offTreat = RV_PROBES.map((r) => [r, call(S.treatment, r), RV.includes(r) ? 'fill' : 'wash']).filter(([, v, w]) => v !== w);
  add('M6.treatment', 'M6 the five outcomes are filled, none and anything else washed, and nothing is hollow',
    offTreat.length === 0, offTreat.length ? 'off ' + JSON.stringify(offTreat) : 'fill ×5 · wash');
  const offAsserts = RV_PROBES.filter((r) => call(S.asserts, r) !== RV.includes(r));
  add('M6.asserts', 'M6 asserts() is true of the five outcomes, which take a key row and a word, and false of none and anything else',
    offAsserts.length === 0, offAsserts.length ? 'off ' + JSON.stringify(offAsserts) : 'five');
  const kids = new Set(P.nodes.map((n) => n.parent).filter(Boolean));
  const leaves = P.nodes.filter((n) => !kids.has(n.id) && n.container !== true), groups = P.nodes.filter((n) => kids.has(n.id) || n.container === true);
  const offLeaf = leaves.filter((n) => call(S.roleOf, n) !== n.review.outcome ||
    !same(call(S.stateOf, n), RV.includes(n.review.outcome) ? { role: n.review.outcome, label: RV_WORDS[n.review.outcome], meaning: null } : null));
  const offGroup = groups.concat(P.records, [P.root]).filter((n) => call(S.stateOf, n) !== null || call(S.roleOf, n) !== 'none');
  add('M6.nodes', 'M6 each leaf\'s role is its review\'s outcome and its state its row, a leaf with none\'s none; a group, a record and the root record none',
    !A.error && leaves.length > 0 && offLeaf.length === 0 && offGroup.length === 0 && call(S.stateOf, null) === null,
    A.error || `${leaves.length} leaves, ${groups.length} groups` + (offLeaf.length ? ` · leaves off ${offLeaf.length}` : '') + (offGroup.length ? ` · others off ${offGroup.length}` : ''));
  const offRec = leaves.filter((n) => !same(call(S.recordOf, n), wholeOf(n.review)) || !deepFrozen(call(S.recordOf, n)));
  const conds = leaves.filter((n) => { const r = call(S.recordOf, n); return r && r.fields.some((f) => f.field === 'condition'); }).length;
  add('M6.record', 'M6 record is true, and recordOf() gives each decided leaf its whole record, frozen: its outcome, its panel\'s paint role, its word, and its object, actor, scope and any condition, each labeled; none, a group, a record and the root give null',
    S.record === true && offRec.length === 0 && conds > 0 && groups.concat(P.records, [P.root], [null]).every((n) => call(S.recordOf, n) === null),
    `${leaves.length - offRec.length} of ${leaves.length} leaves as written · ${conds} with a condition`);
  add('M6.key', 'M6 its key\'s owner note; its inspector says "No decision recorded" for a leaf with none and draws no declaration; an announcement names the recorded decision',
    S.note === RV_NOTE && same(S.inspect, { declarations: false, none: 'No decision recorded' }) && S.announce === 'recorded decision: {word}',
    `${JSON.stringify(S.note)} · ${JSON.stringify(S.inspect)} · ${JSON.stringify(S.announce)}`);
  /* M7: every other system records nothing: no record member, no record for any node, and its word announced alone */
  const others = [['Spectral State', asm(FIX.specimen)], ['Criterion Assessment', asm(FIX.facilities)], ['Evidence State', asm(evidenceOf(FIX.facilities))]];
  const m7 = others.map(([name, X]) => {
    const Y = X.system;
    if (!Y) return { name, ok: false, why: X.error || 'no system' };
    const nodes = [...X.byId.values()];
    return { name, ok: Y.record === false && Y.announce === '{word}' && nodes.every((n) => call(Y.recordOf, n) === null), why: `record ${Y.record} · announce ${JSON.stringify(Y.announce)}` };
  });
  add('M7', 'M7 Spectral State, Criterion Assessment and Evidence State record no decision: record false, recordOf() null for every node, and a node\'s word announced alone',
    m7.every((x) => x.ok), m7.map((x) => x.name + (x.ok ? '' : ': ' + x.why)).join(' · '));
  /* M8: how a TOKENS refusal names the stylesheet that holds each keyed system's role tokens: Criterion Assessment's and Evidence State's
     by their system, as they always were, Review State's by its file, review-semantics.css, which defines --review-*; Spectral State's,
     never refused for its tokens, null */
  const sheets = [['Spectral State', asm(FIX.specimen).system], ['Criterion Assessment', asm(FIX.facilities).system],
                  ['Evidence State', asm(evidenceOf(FIX.facilities)).system], ['Review State', S]].map(([name, Y]) => [name, Y ? Y.sheet : 'no system']);
  add('M8', 'M8 sheet names the stylesheet a TOKENS refusal asks for: "the Criterion Assessment stylesheet", "the Evidence State stylesheet", "review-semantics.css" for Review State, whose file defines its tokens, and null for Spectral State',
    JSON.stringify(sheets) === JSON.stringify([['Spectral State', null], ['Criterion Assessment', 'the Criterion Assessment stylesheet'], ['Evidence State', 'the Evidence State stylesheet'], ['Review State', 'review-semantics.css']]) &&
    /--review-accepted\s*:/.test(fs.readFileSync(path.join(ROOT, 'review-semantics.css'), 'utf8')), JSON.stringify(sheets));
  /* W12: the key is the owner's, never the data's census: whatever outcomes the data records, its rows are the five outcomes in the
     owner's order with the owner's words, and none is never a row. Two compositions where only two outcomes occur, two decided ones
     and one decided beside none */
  const twoRows = REVIEW_ONLY.map(([a, b]) => { const X = asm(reviewOnly(P, a, b)), Y = X.system;
    return { only: [a, b], error: X.error || null, rows: Y ? Y.rows.map((r) => [r.role, r.label, r.meaning]) : null }; });
  add('W12', 'W12 the key lists its five rows whatever the data records: where only two outcomes occur (Open question and Declined; Accepted beside none), the rows are still proposed, correction requested, open, accepted and declined in the owner\'s order with the owner\'s words and no meaning, and none is never a row',
    twoRows.every((x) => !x.error && JSON.stringify(x.rows) === JSON.stringify(RV.map((r) => [r, RV_WORDS[r], null]))),
    twoRows.map((x) => x.only.join('+') + ': ' + (x.error || x.rows.map((r) => r[0]).join(' · '))).join(' | '));
  return out;
}
/* W12's compositions: the test's own, every leaf's review one of the two outcomes given, in turn */
const REVIEW_ONLY = [['open', 'declined'], ['accepted', 'none']];
function reviewOnly(P, a, b) { const c = clone(P); leavesOf(c).forEach((n, i) => { n.review = REC(i % 2 ? b : a); }); return c; }
function reviewContract(RC, P = RVFIX) {
  const out = [], add = (key, name, ok, detail) => out.push({ key, name, ok: !!ok, detail });
  const result = (data) => { try { RC.contract.assemble(data); return { ok: true }; } catch (e) { return { ok: false, code: e.code, message: e.message }; } };
  const refuses = (key, name, data, code, msg) => {
    const o = result(data), want = `radial contract ${code}: ${msg}`;
    add(key, name, !o.ok && o.code === code && o.message === want, o.ok ? `accepted; expected ${code}` : o.message.slice(0, 170));
  };
  const leaf = (review) => ({ nodes: [{ id: 'n', label: 'n', review }] });
  /* W1: the system's name, and nothing like it */
  add('W1.name', 'W1 { system: "review-state", subject } is admitted', result(rev({})).ok, result(rev({})).message || 'accepted');
  refuses('W1.near', 'W1 a near name is SEMANTIC_SYSTEM, with no fallback to another system', tiny({ semantic: { system: 'review' } }), 'SEMANTIC_SYSTEM',
    'semantic.system must be one of spectral-state, criterion-assessment, evidence-state, review-state, got "review"');
  /* W2: the key sets a Review State instance takes, and the record's own */
  refuses('W2.extra', 'W2 an extra key on the Review State declaration is UNKNOWN_FIELD', rev({}, { ...RVSEM, weight: 'w' }), 'UNKNOWN_FIELD', 'semantic: weight');
  refuses('W2.claim', 'W2 an Evidence State declaration on Review State is UNKNOWN_FIELD', rev({}, { ...RVSEM, claim: 'c' }), 'UNKNOWN_FIELD', 'semantic: claim');
  refuses('W2.states', 'W2 top-level states under Review State are UNKNOWN_FIELD', rev({ states: [{ role: 'earned', label: 'e', meaning: 'e' }] }), 'UNKNOWN_FIELD', 'contract: states');
  refuses('W2.nodeState', 'W2 a node state under Review State is UNKNOWN_FIELD', rev({ nodes: [{ id: 'n', label: 'n', state: 'earned' }] }), 'UNKNOWN_FIELD', 'nodes[0]: state');
  refuses('W2.evidence', 'W2 evidence under Review State is UNKNOWN_FIELD', rev({ nodes: [{ id: 'n', label: 'n', evidence: 'supported' }] }), 'UNKNOWN_FIELD', 'nodes[0]: evidence');
  refuses('W2.assessment', 'W2 an assessment under Review State is UNKNOWN_FIELD', rev({ nodes: [{ id: 'n', label: 'n', assessment: 'favorable' }] }), 'UNKNOWN_FIELD', 'nodes[0]: assessment');
  refuses('W2.recordState', 'W2 a record state under Review State is UNKNOWN_FIELD', rev({ records: [{ id: 'r', label: 'r', state: 'earned' }] }), 'UNKNOWN_FIELD', 'records[0]: state');
  refuses('W2.root', 'W2 root.review is UNKNOWN_FIELD: the framing root takes none', rev({ root: { id: 'R', label: 'root', review: REC('accepted') } }), 'UNKNOWN_FIELD', 'root: review');
  refuses('W2.underEvidence', 'W2 a review under Evidence State is UNKNOWN_FIELD', evid({ nodes: [{ id: 'n', label: 'n', review: REC('accepted') }] }), 'UNKNOWN_FIELD', 'nodes[0]: review');
  refuses('W2.underCriterion', 'W2 a review under Criterion Assessment is UNKNOWN_FIELD', crit({ nodes: [{ id: 'n', label: 'n', review: REC('accepted') }] }), 'UNKNOWN_FIELD', 'nodes[0]: review');
  refuses('W2.underSpectral', 'W2 a review under Spectral State is UNKNOWN_FIELD', tiny({ nodes: [{ id: 'n', label: 'n', review: REC('accepted') }] }), 'UNKNOWN_FIELD', 'nodes[0]: review');
  refuses('W2.recordKey', 'W2 a key outside the record\'s own (outcome, object, actor, scope, condition) is UNKNOWN_FIELD, naming the leaf', rev(leaf(REC('accepted', { signedBy: 'x' }))), 'UNKNOWN_FIELD', '"n".review: signedBy');
  /* W3: the subject missing, empty, a number and an object */
  {
    const got = [[without(RVSEM, 'subject'), 'undefined'], [{ ...RVSEM, subject: '' }, '""'], [{ ...RVSEM, subject: 7 }, '7'], [{ ...RVSEM, subject: { text: 'x' } }, 'an object']].map(([sem, shown]) => {
      const o = result(rev({}, sem)), want = `radial contract SEMANTIC_DECLARATION: semantic.subject must be a non-empty string, got ${shown}`;
      return { ok: !o.ok && o.code === 'SEMANTIC_DECLARATION' && o.message === want, got: o.ok ? 'accepted' : o.message };
    });
    add('W3.subject', 'W3 semantic.subject missing, empty, a number or an object is SEMANTIC_DECLARATION, naming the field', got.every((g) => g.ok),
      got.filter((g) => !g.ok).map((g) => g.got).join(' · ') || 'missing · empty · 7 · an object');
  }
  /* W3n: the subject must say something: spaces or punctuation alone are SEMANTIC_DECLARATION; a letter or a number is accepted */
  {
    const off = SAYS_NOTHING.map(([v, shown]) => {
      const o = result(rev({}, { ...RVSEM, subject: v })), want = `radial contract SEMANTIC_DECLARATION: semantic.subject must be a string with a letter or a number in it, got ${shown}`;
      return o.ok ? shown + ' accepted' : o.code === 'SEMANTIC_DECLARATION' && o.message === want ? null : o.message;
    }).concat(SAYS_SOMETHING.map((v) => { const o = result(rev({}, { ...RVSEM, subject: v })); return o.ok ? null : JSON.stringify(v) + ' refused: ' + o.message; })).filter(Boolean);
    add('W3n.subject', 'W3n semantic.subject of spaces or punctuation alone is SEMANTIC_DECLARATION: it names nothing; with one letter or number, in any script, it is accepted',
      off.length === 0, off.slice(0, 2).join(' · ') || SAYS_NOTHING.length + ' refused · ' + SAYS_SOMETHING.length + ' accepted');
  }
  /* W4: every leaf declares a review, a plain object whose outcome is one of the six */
  refuses('W4.missing', 'W4 a leaf without a review is NODE_ASSIGNMENT: nothing is inferred, not even none', rev({ nodes: [{ id: 'n', label: 'n' }] }), 'NODE_ASSIGNMENT',
    `"n": every leaf declares its review, a record whose outcome is ${RV_ONE}`);
  refuses('W4.second', 'W4 every leaf is checked: the second leaf without a review is named', rev({ nodes: [{ id: 'a', label: 'a', review: REC('declined') }, { id: 'b', label: 'b' }] }), 'NODE_ASSIGNMENT',
    `"b": every leaf declares its review, a record whose outcome is ${RV_ONE}`);
  for (const [key, v, shown] of [['word', 'accepted', '"accepted"'], ['null', null, 'null'], ['array', [REC('accepted')], 'an array'], ['number', 1, '1']])
    refuses('W4.' + key, `W4 a review given as ${shown} is NODE_ASSIGNMENT: a review is a record`, rev(leaf(v)), 'NODE_ASSIGNMENT', `"n": review must be a plain object, got ${shown}`);
  for (const [key, v, shown] of [['absent', undefined, 'undefined'], ['label', 'Accepted', '"Accepted"'], ['spaced', 'correction requested', '"correction requested"'], ['approved', 'approved', '"approved"'],
                                 ['evidence', 'unrecorded', '"unrecorded"'], ['criterion', 'unassessed', '"unassessed"'], ['spectral', 'proposed ', '"proposed "'], ['number', 3, '3']])
    refuses('W4.outcome.' + key, `W4 an outcome ${shown} is NODE_ASSIGNMENT: only the six outcomes, by their names`,
      rev(leaf(v === undefined ? { object: 'o', actor: 'a', scope: 's' } : { outcome: v, object: 'o', actor: 'a', scope: 's' })), 'NODE_ASSIGNMENT', `"n": review.outcome ${shown} is not ${RV_ONE}`);
  /* W5: a recorded decision is a whole record; none is no record */
  {
    const bad = [];
    for (const o of RV) for (const k of ['object', 'actor', 'scope']) for (const [v, shown] of [[undefined, 'undefined'], ['', '""'], [7, '7'], [null, 'null']]) {
      const r = REC(o); if (v === undefined) delete r[k]; else r[k] = v;
      const got = result(rev(leaf(r))), want = `radial contract REVIEW_RECORD: "n": review.${k} must be a non-empty string, got ${shown}`;
      if (got.ok || got.code !== 'REVIEW_RECORD' || got.message !== want) bad.push(`${o}.${k}=${shown}: ${got.ok ? 'accepted' : got.message}`);
    }
    for (const k of ['object', 'actor', 'scope'])
      add('W5.' + k, `W5 under each of the five outcomes, a review whose ${k} is missing, empty, a number or null is REVIEW_RECORD, naming the field`,
        !bad.some((x) => x.includes('.' + k + '=')), bad.filter((x) => x.includes('.' + k + '=')).slice(0, 2).join(' · ') || 'five outcomes × four values');
  }
  refuses('W5.conditionEmpty', 'W5 a condition given empty is REVIEW_RECORD: a condition, where given, says something', rev(leaf(REC('accepted', { condition: '' }))), 'REVIEW_RECORD',
    '"n": review.condition must be a non-empty string when present, got ""');
  refuses('W5.conditionNumber', 'W5 a condition given as a number is REVIEW_RECORD', rev(leaf(REC('open', { condition: 2 }))), 'REVIEW_RECORD',
    '"n": review.condition must be a non-empty string when present, got 2');
  refuses('W5.none', 'W5 none naming an object is REVIEW_RECORD: no decision recorded draws no record', rev(leaf({ outcome: 'none', object: 'o' })), 'REVIEW_RECORD',
    '"n": no decision recorded draws no record, so its review names no object');
  refuses('W5.noneAll', 'W5 none naming a whole record is REVIEW_RECORD, naming every field', rev(leaf({ outcome: 'none', object: 'o', actor: 'a', scope: 's', condition: 'c' })), 'REVIEW_RECORD',
    '"n": no decision recorded draws no record, so its review names no object, actor, scope, condition');
  /* W5n: a record's fields must say something, as C18 reads the panel that shows them: under each outcome, an object, an actor, a scope
     or a condition of spaces or punctuation alone is REVIEW_RECORD, naming the field; one letter or number, in any script, is accepted */
  for (const k of ['object', 'actor', 'scope', 'condition']) {
    const off = [];
    for (const o of RV) {
      for (const [v, shown] of SAYS_NOTHING) {
        const got = result(rev(leaf(REC(o, { [k]: v })))), want = `radial contract REVIEW_RECORD: "n": review.${k} must be a string with a letter or a number in it, got ${shown}`;
        if (got.ok || got.code !== 'REVIEW_RECORD' || got.message !== want) off.push(`${o}.${k}=${shown}: ${got.ok ? 'accepted' : got.message}`);
      }
      for (const v of SAYS_SOMETHING) { const got = result(rev(leaf(REC(o, { [k]: v })))); if (!got.ok) off.push(`${o}.${k}=${JSON.stringify(v)} refused: ${got.message}`); }
    }
    add('W5n.' + k, `W5n under each of the five outcomes, a review whose ${k} is spaces or punctuation alone is REVIEW_RECORD, naming the field; with one letter or number, in any script, it is accepted`,
      off.length === 0, off.slice(0, 2).join(' · ') || `five outcomes × ${SAYS_NOTHING.length} refused · ${SAYS_SOMETHING.length} accepted`);
  }
  /* W6: a container and an undrawn record take none */
  refuses('W6.container', 'W6 a review on a declared container is ASSIGNMENT_SCOPE', rev({ nodes: [{ id: 'g', label: 'g', container: true, review: REC('accepted') }, { id: 'n', label: 'n', review: REC('accepted') }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes a review');
  refuses('W6.parent', 'W6 a review on a node with children is ASSIGNMENT_SCOPE, nothing aggregated', rev({ nodes: [{ id: 'g', label: 'g', review: REC('declined') }, { id: 'n', label: 'n', parent: 'g', review: REC('declined') }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes a review');
  refuses('W6.none', 'W6 even none on a container is ASSIGNMENT_SCOPE', rev({ nodes: [{ id: 'g', label: 'g', container: true, review: { outcome: 'none' } }, { id: 'n', label: 'n', parent: 'g', review: REC('open') }] }),
    'ASSIGNMENT_SCOPE', '"g" is a container: only a leaf takes a review');
  refuses('W6.record', 'W6 a review on an undrawn record is ASSIGNMENT_SCOPE', rev({ records: [{ id: 'r', label: 'r', review: REC('accepted') }] }), 'ASSIGNMENT_SCOPE',
    '"r" is an undrawn record: only a leaf takes a review');
  /* W7: acceptance: each outcome on a leaf, with and without a condition, none bare, a container and a record with none, and the test's composition */
  const each = RV_ALL.flatMap((o) => o === 'none' ? [[o, REC(o)], [o + ' with condition undefined', { outcome: 'none', condition: undefined }]] : [[o, REC(o)], [o + ' with a condition', REC(o, { condition: 'once funded' })]])
    .filter(([, r]) => !result(rev(leaf(r))).ok).map(([w]) => w);
  const grouped = result(rev({ nodes: [{ id: 'g', label: 'g', container: true }, { id: 'n', label: 'n', parent: 'g', review: REC('correction-requested') }], records: [{ id: 'r', label: 'r' }] }));
  add('W7.roles', 'W7 each of the five outcomes is accepted on a leaf, with or without a condition, none bare, and a container and a record with none', each.length === 0 && grouped.ok,
    each.length ? 'refused: ' + each.join(', ') : grouped.ok ? RV_ALL.join(' · ') : grouped.message);
  const po = result(P), L = leavesOf(P), tally = {};
  L.forEach((n) => { tally[n.review.outcome] = (tally[n.review.outcome] || 0) + 1; });
  add('W7.composition', 'W7 the test\'s Review State composition is accepted: 220 leaves, every one of the six roles on at least 36 of them; 28 containers and 2 records with none',
    po.ok && L.length === 220 && RV_ALL.every((r) => tally[r] >= 36) && Object.keys(tally).length === 6 &&
    P.nodes.filter((n) => !L.includes(n)).every((n) => n.review === undefined && n.assessment === undefined) && P.records.every((r) => r.review === undefined) && P.states === undefined,
    po.ok ? `${L.length} leaves ${JSON.stringify(tally)}` : po.message);
  /* W8: the same specimen under Review State: the geometry the parks specimen has */
  const geo = ['weighted', 'equal'].map((allocation) => { try { return { allocation, ...sameGeometry(RC, FIX.specimen, P, allocation) }; } catch (e) { return { allocation, ok: false, error: e.message }; } });
  add('W8', 'W8 the Review State layout is the specimen\'s: every identifier in the same order at the same position, radius, bearing, depth and parent, under both allocations',
    geo.every((g) => g.ok && g.nodes === 249), geo.map((g) => g.error ? `${g.allocation}: ${g.error}` : `${g.allocation}: ${g.nodes} nodes, ${g.moved.length} moved`).join(' · '));
  /* W9: REVIEW_ROLES is frozen as the other admission tables are, and lists the six */
  const t = (() => {
    const a = RC.contract.REVIEW_ROLES; if (!a) return { exposed: false };
    const n = a.length; let threw = false;
    try { a.push('signed'); } catch (e) { threw = e.name === 'TypeError'; }
    const kept = a.length === n; if (!kept) a.length = n;
    return { exposed: true, frozen: Object.isFrozen(a), threw, kept, roles: Array.from(a) };
  })();
  add('W9', 'W9 R.contract.REVIEW_ROLES lists the six roles and is frozen: a host script\'s push throws and leaves it as it was',
    t.exposed && t.frozen && t.threw && t.kept && JSON.stringify(t.roles) === JSON.stringify(RV_ALL), JSON.stringify(t));
  /* W10: a record is read as it was validated. The data is left the consumer's, never frozen; a later change to
     it neither redraws a mark's role nor rewrites the record the resolver gives, and that record cannot be written */
  const w10 = (() => {
    const d = clone(P), A = (() => { try { return RC.contract.assemble(d); } catch (e) { return { error: e.message }; } })();
    if (A.error) return { ok: false, why: A.error };
    const n = leavesOf(d).find((x) => x.review.outcome === 'accepted'), S = A.system, before = JSON.stringify(call(S.recordOf, n));
    const thawed = !Object.isFrozen(n.review);
    n.review.outcome = 'declined'; n.review.object = 'rewritten';
    const r = call(S.recordOf, n);
    let wrote = false; try { r.word = 'Declined'; r.fields[0].value = 'rewritten'; wrote = r.word === 'Declined' || r.fields[0].value === 'rewritten'; } catch (e) { wrote = false; }
    return { ok: thawed && call(S.roleOf, n) === 'accepted' && JSON.stringify(r) === before && !wrote, thawed, role: call(S.roleOf, n), same: JSON.stringify(r) === before, wrote };
  })();
  add('W10', 'W10 a record is kept as validated: the data stays the consumer\'s, unfrozen; changed afterwards, it moves neither the leaf\'s role nor its record, which no write changes',
    w10.ok, JSON.stringify(w10));
  return out;
}
{
  for (const r of reviewResolver(R)) check(r.name, r.ok, r.detail);
  for (const r of reviewContract(R)) check(r.name, r.ok, r.detail);
}
/* W11: the legend model under Review State, DOM-free: the five rows with the owner's words and no meaning, the
   system's name, its subject and the owner note. W13: the same five rows where only two outcomes occur, so the
   key the live legend and any plate draw from it lists every outcome, and none never */
const legendOf = (contractSource) => {
  const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['diagrams-radial-contract.js', 'diagrams-radial-legend.js'])
    vm.runInContext(f === 'diagrams-radial-contract.js' && contractSource ? contractSource : fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  return ctx.DIAGRAM_RADIAL;
};
const LEGEND_CFG = { headings: { state: 'color', line: 'line', shape: 'shape' } };
/* W13's reading: the legend model's rows for each two-outcome composition, or the error the model threw */
function reviewKeyRows(RL) {
  return REVIEW_ONLY.map(([a, b]) => { try { const V = RL.modules.legend.model(RL.contract.assemble(reviewOnly(RVFIX, a, b)), LEGEND_CFG);
    return { only: [a, b], rows: V.states.map((s) => [s.role, s.label, s.meaning]) }; } catch (e) { return { only: [a, b], error: e.message }; } });
}
const keyRowsOk = (rows) => rows.every((x) => !x.error && JSON.stringify(x.rows) === JSON.stringify(RV.map((r) => [r, RV_WORDS[r], null])));
const keyRowsRead = (rows) => rows.map((x) => x.only.join('+') + ': ' + (x.error || x.rows.map((r) => r[0]).join(' · '))).join(' | ');
{
  const RL = legendOf(), cfg = LEGEND_CFG;
  let V; try { V = RL.modules.legend.model(RL.contract.assemble(clone(RVFIX)), cfg); } catch (e) { V = { error: e.message }; }
  check('W11 the Review State legend model: the five rows with the owner\'s words and no meaning, "Review State", Subject with its value, and the owner note',
    !V.error && same(V.states, RV.map((r) => ({ role: r, label: RV_WORDS[r], meaning: null }))) && V.system === 'Review State' &&
    same(V.declarations, [{ field: 'subject', label: 'Subject', value: RVSEM.subject }]) && V.note === RV_NOTE,
    V.error || `${V.states.length} rows · ${V.declarations.map((d) => d.label).join(' · ')} · ${JSON.stringify(V.note)}`);
  const rows = reviewKeyRows(RL);
  check('W13 the Review State legend model where only two outcomes occur (Open question and Declined; Accepted beside none): its five rows, proposed, correction requested, open, accepted and declined, in the owner\'s order with the owner\'s words, and no row for none',
    keyRowsOk(rows), keyRowsRead(rows));
}

/* ------------------------------------------------------------------ X -- */
{ const L = layout(assemble(G.shallow(D))); const n = L.nodes.find((x) => x.kind === 'leaf'); n.ang += 1.0;
  check('X1 the invariant check detects a node pushed outside its parent\'s wedge', invariants(L).contain === 1); }
{ const L = layout(assemble(G.shallow(D))); const ws = L.wedges.filter((w) => !w.fan && w.parent === 'ROOT'); ws[1].lo = ws[0].hi - 0.1;
  check('X1 the invariant check detects overlapping sibling wedges', invariants(L).disjoint === 1); }
{ const L = layout(assemble(G.shallow(D))); const n = L.nodes.find((x) => x.kind === 'leaf'); n.x *= 0.1; n.y *= 0.1;
  check('X1 the invariant check detects a node drawn inside its parent', invariants(L).radial === 1); }
/* X2: the G1 comparison passes runtime-sized noise and fails every real change */
{
  const base = () => layout(assemble(G.base(D)), BASE_EQUAL);
  const L1 = base(); L1.nodes.forEach((n, i) => { if (n.kind !== 'root') { n.x += (i % 2 ? 1 : -1) * 4.6e-13; n.y -= (i % 3 ? 1 : -1) * 4.6e-13; } });
  const noise = compare(L1, REFERENCE);
  check('X2 a 4.6e-13 perturbation of every node coordinate (one last-place unit of any coordinate below 4,096, and more for these) passes', noise.ok, `largest difference ${noise.maxDiff.toExponential(2)}`);
  const L2 = base(); L2.nodes.find((n) => n.kind === 'leaf').x += 5e-7;
  check('X2 a displacement inside the tolerance (5e-7) passes', compare(L2, REFERENCE).ok);
  const L3 = base(); L3.nodes.find((n) => n.kind === 'leaf').x += 2e-6;
  const r3 = compare(L3, REFERENCE);
  check('X2 one leaf moved by 2e-6, just past the tolerance, fails as a numeric difference', !r3.ok && r3.exactCount === 0 && r3.numericCount === 1 && r3.numeric[0].field === 'x', JSON.stringify(r3.numeric[0]));
  const m = G.base(D); const i = m.nodes.findIndex((n) => n.kind); const j = m.nodes.findIndex((n, x) => x > i && n.kind && n.parent !== m.nodes[i].parent);
  m.nodes[i].parent = m.nodes[j].parent;
  const r4 = compare(layout(assemble(m), BASE_EQUAL), REFERENCE);
  check('X2 one leaf moved to another container fails structurally', !r4.ok && r4.exactCount > 0, `${r4.exactCount} structural differences, first ${JSON.stringify(r4.exact[0])}`);
  const o = G.base(D); const a = o.nodes.findIndex((n) => n.kind); const t = o.nodes[a]; o.nodes[a] = o.nodes[a + 1]; o.nodes[a + 1] = t;
  const r5 = compare(layout(assemble(o), BASE_EQUAL), REFERENCE);
  check('X2 two sibling leaves declared in the other order fail structurally', !r5.ok && r5.exact.some((e) => e.field === 'id'), JSON.stringify(r5.exact[0]));
  const L7 = base(); L7.nodes[0].count += 1;
  const r7 = compare(L7, REFERENCE);
  check('X2 a root count other than the reference\'s leaf total fails structurally', !r7.ok && r7.exact.some((e) => e.where === 'root' && e.field === 'count'), JSON.stringify(r7.exact[0]));
  const L8 = base(); L8.nodes[5].x = null; L8.nodes[6].ang = NaN;
  const r8 = compare(L8, REFERENCE);
  check('X2 a coordinate or bearing that is not a finite number fails structurally', !r8.ok && r8.exact.filter((e) => e.why === 'not a finite number').length === 2, JSON.stringify(r8.exact.slice(0, 2)));
  const L9 = base(); L9.nodes[0].parent = 'elsewhere';
  check('X2 a root with a parent fails structurally', compare(L9, REFERENCE).exact.some((e) => e.where === 0 && e.field === 'parent'));
  const L10 = base(); L10.nodes.pop();
  check('X2 a missing node fails structurally', compare(L10, REFERENCE).exact.some((e) => e.where === 'nodes' && e.field === 'count'));
  const L11 = base(); L11.bounds.w += 50;
  const r11 = compare(L11, REFERENCE);
  check('X2 a changed bound fails numerically', !r11.ok && r11.numeric.some((e) => e.where === 'bounds' && e.field === 'w'), JSON.stringify(r11.numeric[0]));
  const L12 = base(); delete L12.nodes.find((n) => n.outerR !== undefined).outerR;
  const L13 = base(); L13.nodes.find((n) => n.kind === 'leaf').outerR = 900;
  const r12 = compare(L12, REFERENCE), r13 = compare(L13, REFERENCE);
  check('X2 a dropped or an added fan radius fails structurally', [r12, r13].every((r) => !r.ok && r.exact.some((e) => e.field === 'outerR present') && r.numericCount === 0));
  const r6 = compare(layout(assemble(G.base(D)), { allocation: 'weighted', itemMax: 74 }), REFERENCE);
  check('X2 the weighted allocation fails numerically, by far more than the tolerance', !r6.ok && r6.exactCount === 0 && r6.maxDiff > 1, `largest difference ${r6.maxDiff.toFixed(1)} world units`);
}
rejects('X3 a misspelled layout setting', G.base(D), 'LAYOUT_OPTION', { alocation: 'equal' });
rejects('X3 an itemMax that is not a positive integer', G.base(D), 'LAYOUT_OPTION', { itemMax: -1 });
rejects('X3 an itemMax of 2.5', G.base(D), 'LAYOUT_OPTION', { itemMax: 2.5 });
rejects('X3 settings given as false', G.base(D), 'LAYOUT_OPTION', false);
rejects('X3 settings given as a Date', G.base(D), 'LAYOUT_OPTION', new Date(0));
rejects('X4 a state outside the Spectral State roles', { ...G.base(D), states: [{ role: 'magenta', label: 'x', meaning: 'x' }] }, 'STATE_ROLE');
/* Spectral State v2.0 retired external, with no alias: declaring it, or naming it on a node or a record,
   fails and says it is retired; each of the seven remaining roles is still accepted */
const RETIRED = /"external" is retired from Spectral State: owned elsewhere is provenance, not a state/;
rejectsWith('X4 the retired external state, declared, fails as retired', tiny({ states: [{ role: 'external', label: 'x', meaning: 'x' }] }), 'STATE_ROLE', RETIRED);
rejectsWith('X4 the retired external state on a node fails as retired, not as undeclared', tiny({ states: [{ role: 'earned', label: 'e', meaning: 'e' }],
  nodes: [{ id: 'n', label: 'n', state: 'external' }] }), 'NODE_STATE', RETIRED);
rejectsWith('X4 the retired external state on a record fails as retired', tiny({ records: [{ id: 'r', label: 'r', state: 'external' }] }), 'NODE_STATE', RETIRED);
{
  const roles = ['earned', 'partial', 'held', 'deflated', 'structural', 'proposed', 'neutral'];
  const o = outcome(tiny({ states: roles.map((role) => ({ role, label: role, meaning: role })), nodes: roles.map((role) => ({ id: role, label: role, state: role })) }));
  check('X4 the seven remaining Spectral State roles are each accepted, declared and on a node', o.ok, o.ok ? roles.join(' · ') : o.message);
}
rejects('X4 an edge on an undeclared plane', (() => { const m = G.base(D); m.edges[0].plane = 'none'; return m; })(), 'EDGE_PLANE');
rejects('X4 a kind with a shape outside the owner set', (() => { const m = G.base(D); m.kinds[0].shape = 'star'; return m; })(), 'KIND_SHAPE');

/* X6: the identity checks against mutated copies of the labels module. Three restore defect classes
   of the earlier bookkeeping (grouping by a plain object, pairs joined with '|', directed pairs joined
   with '>'); two introduce plausible regressions (a directed pair stored undirected, the short-canvas
   rule comparing counts). Every mutation must fail the check written for it. A replacement that no
   longer matches the source is itself a failure, so the controls cannot go stale silently. */
{
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-labels.js'), 'utf8');
  const mutate = (pairs) => pairs.reduce((t, [a, b]) => (t.split(a).length === 2 ? t.split(a).join(b) : null), src);
  const MUTATIONS = [
    ['crowding keyed by a plain object', 'I1', [['var by = new Map(), out = new Set();', 'var by = {}, out = new Set();'], ['var b = by.get(x.id);', 'var b = by[x.id];'],
      ['by.set(x.id, ', 'by[x.id] = ('], ['var ids = Array.from(by.keys());', 'var ids = Object.keys(by);'], ['overlap(by.get(ids[i]), by.get(ids[j]))', 'overlap(by[ids[i]], by[ids[j]])']]],
    ['pairs joined with a delimiter', 'I2', [["function lineKey(id, line) { return JSON.stringify([id, line]); }", "function lineKey(id, line) { return id + '|' + line; }"],
      ["function pairKey(a, b) { return JSON.stringify(a < b ? [a, b] : [b, a]); }", "function pairKey(a, b) { return [a, b].sort().join('|'); }"]]],
    ['directed pairs joined with \'>\'', 'I6', [['out.add(JSON.stringify([q.id, a.id]));', "out.add(q.id + '>' + a.id);"]]],
    ['a directed pair stored undirected', 'I3', [['out.add(JSON.stringify([q.id, a.id]));', 'out.add(pairKey(q.id, a.id));']]],
    ['the short-canvas rule comparing counts', 'I5', [['function within(a, b) { var ok = true; a.forEach(function (k) { if (!b.has(k)) ok = false; }); return ok; }', 'function within(a, b) { return a.size <= b.size; }']]],
  ];
  MUTATIONS.forEach(([what, target, pairs]) => {
    const text = mutate(pairs);
    if (text === null) { check(`X6 ${what}: the mutation applies`, false, 'a replacement no longer matches the labels source'); return; }
    const res = identity(load(text)), failing = Object.keys(res).filter((k) => !res[k].ok);
    check(`X6 ${what} fails ${target}`, failing.includes(target), `failing: ${failing.join(', ') || 'none'} · ${res[target].detail.slice(0, 110)}`);
  });
  const plainObj = identity(load(mutate(MUTATIONS[0][2])));
  check('X6 crowding keyed by a plain object also changes the population decision: the __proto__ candidate is kept (I4)',
    JSON.stringify(plainObj.I4.keptPrototype) === '["__proto__"]', plainObj.I4.detail.slice(0, 160));
  const joined = identity(load(mutate(MUTATIONS[1][2])));
  check('X6 pairs joined with \'|\' collapse the two pairs into one and keep the delimiter candidate (I2, I4)',
    joined.I2.crowdingSize === 1 && JSON.stringify(joined.I4.keptDelimiter) === '["a"]', `crowding size ${joined.I2.crowdingSize}; kept ${JSON.stringify(joined.I4.keptDelimiter)}`);
}
/* X7: the M and C checks against mutated copies of the contract module, each with one plausible
   regression of the semantic system: a rule dropped, a key set widened, a fallback put in, an explicit
   declaration that reorders what it declares. Every mutation must fail the check written for it; a
   replacement that no longer matches the source is itself a failure, as in X6. */
{
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-contract.js'), 'utf8');
  const mutate = (pairs) => pairs.reduce((t, [a, b]) => (t !== null && t.split(a).length === 2 ? t.split(a).join(b) : null), src);
  const MUTATIONS = [
    ['a leaf without an assessment accepted as unassessed', 'C4.missing', [["need(!absent(n, 'assessment'), 'NODE_ASSIGNMENT', show(n.id) + ': every leaf declares its assessment, one of ' + ASSESSMENT_ROLES.join(', '));",
      "if (absent(n, 'assessment')) return;"]]],
    ['an assessment on a container accepted', 'C5.container', [["need(absent(n, 'assessment'), 'ASSIGNMENT_SCOPE', show(n.id) + ' is a container: only a leaf takes an assessment');", '']]],
    ['an assessment on an undrawn record accepted', 'C5.record', [["need(absent(r, 'assessment'), 'ASSIGNMENT_SCOPE', show(r.id) + ' is an undrawn record: only a leaf takes an assessment');", '']]],
    ['states admitted beside Criterion Assessment', 'C2.states', [["topCriterion: ['root', 'nodes', 'records', 'planes', 'kinds', 'edges', 'options', 'semantic']",
      "topCriterion: ['root', 'nodes', 'records', 'planes', 'states', 'kinds', 'edges', 'options', 'semantic']"]]],
    ['an empty declaration accepted', 'C3.criterion', [["need(text(s[k]), 'SEMANTIC_DECLARATION'", "need(typeof s[k] === 'string', 'SEMANTIC_DECLARATION'"]]],
    ['an unknown system read as Spectral State', 'C1.unknown', [['SYSTEMS.indexOf(s.system) >= 0, ', 'true, ']]],
    ['the unassessed wash painted from a Spectral State token', 'M3', [["'var(--fg-1)'; }", "'var(--state-neutral)'; }"]]],
    ['Spectral State painting an absent role as no token', 'M1.paint', [["(role || 'neutral')", '(role)']]],
    ['an explicit spectral-state declaration reordering the declared states', 'M2', [["statesIn = list(d, 'states')", "statesIn = has(d, 'semantic') ? list(d, 'states').slice().reverse() : list(d, 'states')"]]],
    ['the system names left open to a host script', 'C8', [["var SYSTEMS = Object.freeze(['spectral-state', 'criterion-assessment', 'evidence-state', 'review-state']);", "var SYSTEMS = ['spectral-state', 'criterion-assessment', 'evidence-state', 'review-state'];"]]],
  ];
  MUTATIONS.forEach(([what, target, pairs]) => {
    const text = mutate(pairs);
    if (text === null) { check(`X7 ${what}: the mutation applies`, false, 'a replacement no longer matches the contract source'); return; }
    const RC = load(null, text), res = [...resolver(RC), ...criterion(RC)], failing = res.filter((r) => !r.ok).map((r) => r.key);
    const hit = res.find((r) => r.key === target);
    check(`X7 ${what} fails ${target}`, failing.includes(target), `failing: ${failing.join(', ') || 'none'} · ${hit ? String(hit.detail).slice(0, 110) : 'no such check'}`);
  });
  /* the C7 comparison sees one leaf moved to another container, and one leaf moved a hair */
  const fac = FIX.facilities, moved = clone(fac);
  const L = leavesOf(moved), i = moved.nodes.indexOf(L[0]), other = L.find((n) => n.parent !== L[0].parent);
  moved.nodes[i].parent = other.parent;
  const a = sameGeometry(R, FIX.specimen, moved, 'equal');
  const lt = layout(assemble(fac), { allocation: 'equal' }), lb = layout(assemble(FIX.specimen), { allocation: 'equal' });
  lt.nodes.find((n) => n.kind === 'leaf').x += 1e-9;
  const b = geometryDiff(lb, lt);
  check('X7 the C7 comparison detects one leaf moved to another container, and a 1e-9 displacement of one leaf',
    !a.ok && a.moved.length > 0 && !b.ok && b.moved.length === 1, `moved container: ${a.moved.length} identifiers differ · nudged: ${b.moved.length} differs`);
  /* the M2 comparison sees inside the module's own Maps and Sets: the declared states in another order,
     one placed label changed, two containers hidden, each differs, and the same content compares equal */
  const sp = FIX.specimen, rev = clone(sp), lab = clone(sp);
  rev.states.reverse(); lab.nodes[5].label += ' changed';
  const A0 = assemble(sp), Ar = assemble(rev), Al = assemble(lab), Hs = assemble(FIX.ragged), Hh = assemble(FIX.raggedHidden);
  check('X7 the M2 comparison sees inside the contract module\'s Maps and Sets: states reordered, a label changed, containers hidden each differ; the same content is equal',
    !same(A0.states, Ar.states) && !same(A0.byId, Al.byId) && !same(Hs.hidden, Hh.hidden) && same(A0.states, assemble(clone(sp)).states) && same(Hh.hidden, assemble(clone(FIX.raggedHidden)).hidden) &&
    Hh.hidden.size === 2, `hidden ${Hs.hidden.size} · ${Hh.hidden.size}`);
}
/* X8: the M4, M5 and E checks against mutated copies of the contract module, each with one plausible
   regression of Evidence State: not yet testable filled, washed, dropped from the key or relabeled,
   unrecorded given a row or a state token, a meaning paraphrased, a rule dropped, a key set widened,
   a declaration lost, the role table left open. Every mutation must fail the check written for it; a
   replacement that no longer matches the source is itself a failure, as in X6 and X7. */
{
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-contract.js'), 'utf8');
  const mutate = (pairs) => pairs.reduce((t, [a, b]) => (t !== null && t.split(a).length === 2 ? t.split(a).join(b) : null), src);
  const MUTATIONS = [
    ['not yet testable filled', 'M4.treatment', [["var EVIDENCE_FILLED = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved'];",
      "var EVIDENCE_FILLED = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'];"]]],
    ['not yet testable washed', 'M4.treatment', [[" : role === 'not-yet-testable' ? 'hollow' : 'wash'; },", " : 'wash'; },"]]],
    ['not yet testable missing from the key', 'M4.rows', [['var rows = EVIDENCE_SHOWN.map(', 'var rows = EVIDENCE_FILLED.map(']]],
    ['not yet testable relabeled', 'M4.words', [["'not-yet-testable': 'Not yet testable' };", "'not-yet-testable': 'Untestable' };"]]],
    ['unrecorded given a key row and a word', 'M4.rows', [["var EVIDENCE_SHOWN = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'];",
      "var EVIDENCE_SHOWN = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable', 'unrecorded'];"]]],
    ['the unrecorded wash painted from a Spectral State token', 'M4.paint', [["'fg-1') + ')'; },", "'state-neutral') + ')'; },"]]],
    ['a meaning paraphrased', 'M4.meanings', [["'supported': 'available evidence supports the claim.',", "'supported': 'the evidence supports the claim.',"]]],
    ['a leaf without evidence accepted as unrecorded', 'E4.missing', [["need(!absent(n, 'evidence'), 'NODE_ASSIGNMENT', show(n.id) + ': every leaf declares its evidence, one of ' + EVIDENCE_ROLES.join(', '));",
      "if (absent(n, 'evidence')) return;"]]],
    ['evidence on a container accepted', 'E5.container', [["need(absent(n, 'evidence'), 'ASSIGNMENT_SCOPE', show(n.id) + ' is a container: only a leaf takes evidence');", '']]],
    ['evidence on an undrawn record accepted', 'E5.record', [["need(absent(r, 'evidence'), 'ASSIGNMENT_SCOPE', show(r.id) + ' is an undrawn record: only a leaf takes evidence');", '']]],
    ['states admitted beside Evidence State', 'E2.states', [["topEvidence: ['root', 'nodes', 'records', 'planes', 'kinds', 'edges', 'options', 'semantic']",
      "topEvidence: ['root', 'nodes', 'records', 'planes', 'states', 'kinds', 'edges', 'options', 'semantic']"]]],
    ['the basis declaration dropped', 'E3.basis', [["var EVIDENCE_DECLARATIONS = ['claim', 'scope', 'basis'];", "var EVIDENCE_DECLARATIONS = ['claim', 'scope'];"]]],
    ['the evidence roles left open to a host script', 'E8', [["var EVIDENCE_ROLES = Object.freeze(['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable', 'unrecorded']);",
      "var EVIDENCE_ROLES = ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable', 'unrecorded'];"]]],
    ['Criterion Assessment given a hollow role', 'M5', [["treatment: function (role) { return asserts(role) ? 'fill' : 'wash'; },", "treatment: function (role) { return role === 'caution' ? 'hollow' : asserts(role) ? 'fill' : 'wash'; },"]]],
    ['a claim of spaces or punctuation accepted', 'E3n.claim', [["      if (!crit) need(says(s[k]), 'SEMANTIC_DECLARATION',", "      if (false) need(says(s[k]), 'SEMANTIC_DECLARATION',"]]],
    ['a declaration that says something read as one that is not blank', 'E3n.basis', [["function says(v) { return typeof v === 'string' && /[\\p{L}\\p{N}]/u.test(v); }",
      "function says(v) { return typeof v === 'string' && v.trim().length > 0; }"]]],
    ['evidence read live from the data', 'E11', [["function roleOf(x) { var v = x && x.id !== undefined ? evidences.get(x.id) : undefined; return v === undefined ? 'unrecorded' : v; }",
      "function roleOf(x) { return x && x.evidence !== undefined ? x.evidence : 'unrecorded'; }"]]],
  ];
  MUTATIONS.forEach(([what, target, pairs]) => {
    const text = mutate(pairs);
    if (text === null) { check(`X8 ${what}: the mutation applies`, false, 'a replacement no longer matches the contract source'); return; }
    const RC = load(null, text), res = [...evidenceResolver(RC), ...evidenceContract(RC)], failing = res.filter((r) => !r.ok).map((r) => r.key);
    const hit = res.find((r) => r.key === target);
    check(`X8 ${what} fails ${target}`, failing.includes(target), `failing: ${failing.join(', ') || 'none'} · ${hit ? String(hit.detail).slice(0, 110) : 'no such check'}`);
  });
}

/* the Review State key planted to list only the outcomes its data records: W12's mutation, and W13's control */
const REVIEW_ROWS_FROM = '    var rows = REVIEW_SHOWN.map(function (r) { return Object.freeze({ role: r, label: REVIEW_WORDS[r], meaning: null }); });';
const REVIEW_ROWS_SEEN = '    var seen = new Set(); reviews.forEach(function (v) { seen.add(v.outcome); });\n' +
  '    var rows = REVIEW_SHOWN.filter(function (r) { return seen.has(r); }).map(function (r) { return Object.freeze({ role: r, label: REVIEW_WORDS[r], meaning: null }); });';
/* X9: the M6, M7 and W checks against mutated copies of the contract module, each with one plausible
   regression of Review State: Correction requested given a paint or a word of its own or Proposed's word,
   none given a row or a state token, an outcome relabeled, filled marks washed or hollow, a record accepted
   without its actor, none carrying a record, a rule dropped, a key set widened, the subject lost, the role
   table left open, the record read live or left writable, a selection announced as an act. Every mutation
   must fail the check written for it; a replacement that no longer matches the source is itself a failure,
   as in X6, X7 and X8. */
{
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-contract.js'), 'utf8');
  const mutate = (pairs) => pairs.reduce((t, [a, b]) => (t !== null && t.split(a).length === 2 ? t.split(a).join(b) : null), src);
  const MUTATIONS = [
    ['Correction requested painted from a token of its own', 'M6.paint', [["var REVIEW_PAINT = { 'proposed': 'proposed', 'correction-requested': 'proposed',", "var REVIEW_PAINT = { 'proposed': 'proposed', 'correction-requested': 'correction-requested',"]]],
    ['Correction requested worded as Proposed', 'M6.words', [["'correction-requested': 'Correction requested', 'open': 'Open question',", "'correction-requested': 'Proposed', 'open': 'Open question',"]]],
    ['Accepted relabeled Approved', 'M6.words', [["'accepted': 'Accepted', 'declined': 'Declined' };", "'accepted': 'Approved', 'declined': 'Declined' };"]]],
    ['none given a key row and a word', 'M6.rows', [["var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined'];",
      "var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined', 'none'];"]]],
    ['none given a key row where only two outcomes occur', 'W12', [["var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined'];",
      "var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined', 'none'];"]]],
    ['the key listing only the outcomes the data records', 'W12', [[REVIEW_ROWS_FROM, REVIEW_ROWS_SEEN]]],
    ['none painted from a Spectral State token', 'M6.paint', [["var STRUCTURAL_WASH = 'var(--fg-1)';", "var STRUCTURAL_WASH = 'var(--state-neutral)';"]]],
    ['a decided outcome washed', 'M6.treatment', [["treatment: function (role) { return REVIEW_SHOWN.indexOf(role) >= 0 ? 'fill' : 'wash'; },",
      "treatment: function (role) { return role !== 'declined' && REVIEW_SHOWN.indexOf(role) >= 0 ? 'fill' : 'wash'; },"]]],
    ['an open question drawn hollow', 'M6.treatment', [["treatment: function (role) { return REVIEW_SHOWN.indexOf(role) >= 0 ? 'fill' : 'wash'; },",
      "treatment: function (role) { return role === 'open' ? 'hollow' : REVIEW_SHOWN.indexOf(role) >= 0 ? 'fill' : 'wash'; },"]]],
    ['a record without its actor accepted', 'W5.actor', [["var REVIEW_REQUIRED = ['object', 'actor', 'scope'];", "var REVIEW_REQUIRED = ['object', 'scope'];"]]],
    ['none accepted with a record', 'W5.none', [["      need(!named.length, 'REVIEW_RECORD',", "      need(true, 'REVIEW_RECORD',"]]],
    ['a leaf without a review accepted as none', 'W4.missing', [["need(!absent(n, 'review'), 'NODE_ASSIGNMENT', show(n.id) + ': every leaf declares its review, a record whose outcome is one of ' + REVIEW_ROLES.join(', '));",
      "if (absent(n, 'review')) return;"]]],
    ['a review on a container accepted', 'W6.container', [["need(absent(n, 'review'), 'ASSIGNMENT_SCOPE', show(n.id) + ' is a container: only a leaf takes a review');", '']]],
    ['a review on an undrawn record accepted', 'W6.record', [["need(absent(r, 'review'), 'ASSIGNMENT_SCOPE', show(r.id) + ' is an undrawn record: only a leaf takes a review');", '']]],
    ['states admitted beside Review State', 'W2.states', [["topReview: ['root', 'nodes', 'records', 'planes', 'kinds', 'edges', 'options', 'semantic']",
      "topReview: ['root', 'nodes', 'records', 'planes', 'states', 'kinds', 'edges', 'options', 'semantic']"]]],
    ['a record key set left open', 'W2.recordKey', [["review: ['outcome', 'object', 'actor', 'scope', 'condition']", "review: ['outcome', 'object', 'actor', 'scope', 'condition', 'signedBy']"]]],
    ['the subject declaration dropped', 'W3.subject', [["var REVIEW_DECLARATIONS = ['subject'];", 'var REVIEW_DECLARATIONS = [];']]],
    ['the review roles left open to a host script', 'W9', [["var REVIEW_ROLES = Object.freeze(['proposed', 'correction-requested', 'open', 'accepted', 'declined', 'none']);",
      "var REVIEW_ROLES = ['proposed', 'correction-requested', 'open', 'accepted', 'declined', 'none'];"]]],
    ['the record read live from the data', 'W10', [['    return Object.freeze(copy);', '    return v;']]],
    ['a record left writable', 'M6.record', [["fields: Object.freeze(REVIEW_FIELDS.filter(", "fields: (REVIEW_FIELDS.filter("]]],
    ['a selection announced as an act', 'M6.key', [["announce: 'recorded decision: {word}',", "announce: 'selected, {word}',"]]],
    ['a subject of spaces or punctuation accepted', 'W3n.subject', [["      if (!crit) need(says(s[k]), 'SEMANTIC_DECLARATION',", "      if (false) need(says(s[k]), 'SEMANTIC_DECLARATION',"]]],
    ['a record field of spaces or punctuation accepted', 'W5n.actor', [["      need(says(v[k]), 'REVIEW_RECORD',", "      need(true, 'REVIEW_RECORD',"]]],
    ['a condition of spaces or punctuation accepted', 'W5n.condition', [["      need(says(v.condition), 'REVIEW_RECORD',", "      need(true, 'REVIEW_RECORD',"]]],
    ['a record field that says something read as one that is not blank', 'W5n.object', [["function says(v) { return typeof v === 'string' && /[\\p{L}\\p{N}]/u.test(v); }",
      "function says(v) { return typeof v === 'string' && v.trim().length > 0; }"]]],
    ['Review State\'s stylesheet named by its system', 'M8', [["sheet: 'review-semantics.css',", "sheet: 'the Review State stylesheet',"]]],
    ['Criterion Assessment given a record', 'M7', [["      stateOf: function (x) { return x && asserts(x.assessment) ? byRole[x.assessment] : null; },\n      note: null,\n      inspect: INSPECT_ROW,\n      announce: '{word}',\n      record: false,",
      "      stateOf: function (x) { return x && asserts(x.assessment) ? byRole[x.assessment] : null; },\n      note: null,\n      inspect: INSPECT_ROW,\n      announce: '{word}',\n      record: true,"]]]
  ];
  MUTATIONS.forEach(([what, target, pairs]) => {
    const text = mutate(pairs);
    if (text === null) { check(`X9 ${what}: the mutation applies`, false, 'a replacement no longer matches the contract source'); return; }
    const RC = load(null, text), res = [...reviewResolver(RC), ...reviewContract(RC)], failing = res.filter((r) => !r.ok).map((r) => r.key);
    const hit = res.find((r) => r.key === target);
    check(`X9 ${what} fails ${target}`, failing.includes(target), `failing: ${failing.join(', ') || 'none'} · ${hit ? String(hit.detail).slice(0, 110) : 'no such check'}`);
  });
  /* W13's controls: the legend model built over the same two mutations, each failing W13's reading for its reason */
  for (const [what, pairs, why] of [
    ['the key listing only the outcomes the data records', [[REVIEW_ROWS_FROM, REVIEW_ROWS_SEEN]], (rows) => rows.every((x) => !x.error && x.rows.length < 5 && x.rows.every((r) => r[0] !== 'none'))],
    ['none given a key row', [["var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined'];", "var REVIEW_SHOWN = ['proposed', 'correction-requested', 'open', 'accepted', 'declined', 'none'];"]],
      (rows) => rows.every((x) => !x.error && x.rows.length === 6 && x.rows[5][0] === 'none')]]) {
    const text = mutate(pairs);
    if (text === null) { check(`X9 ${what}: the mutation applies to the legend model`, false, 'a replacement no longer matches the contract source'); continue; }
    const rows = reviewKeyRows(legendOf(text));
    check(`X9 ${what} fails W13: the legend model's rows`, !keyRowsOk(rows) && why(rows), keyRowsRead(rows));
  }
}

/* F1: a strict swatch facet's role check, read from the facets module in Node. The module is loaded as a page loads it,
   beside the contract, layout and labels modules, with a stub document whose createElement throws: its mount runs the
   role check over a three-leaf Criterion Assessment composition (favorable, caution, unassessed) and stops at the
   refusal, or, past every check, at the first element of the drawer it would draw */
const DRAWER = 'the drawer is reached';
const facetsOf = (facetsSource) => {
  const ctx = { document: { documentElement: { lang: 'en' }, createElement() { throw new Error(DRAWER); } } }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['diagrams-radial-contract.js', 'diagrams-radial-layout.js', 'diagrams-radial-labels.js', 'diagrams-radial-facets.js'])
    vm.runInContext(f === 'diagrams-radial-facets.js' && facetsSource ? facetsSource : fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  return ctx.DIAGRAM_RADIAL;
};
const FACET_DATA = crit({ nodes: [{ id: 'a', label: 'a', assessment: 'favorable' }, { id: 'b', label: 'b', assessment: 'caution' }, { id: 'c', label: 'c', assessment: 'unassessed' }] });
function facetMount(RF, value) {
  const M = RF.contract.assemble(clone(FACET_DATA)), cfg = { declared: [{ id: 'assessment', title: 'assessment', family: 'items', swatch: true, value }], search: {} };
  try { RF.modules.facets.validate(cfg); RF.modules.facets.mount({ model: M, layout: RF.layout.layout(M, {}), text: {}, slot: () => null, canvas: null, host: null }, cfg); return 'no drawer'; }
  catch (e) { return e.message === DRAWER ? 'drawer' : e.message; }
}
const facetSays = (id, took, role) => 'radial mount HOOK_MISSING: facets.declared[0]: item ' + JSON.stringify(id) + ' takes ' + took + ' here, not its role, ' +
  JSON.stringify(role) + ': a swatch facet under Criterion Assessment must count each item by its role';
const facetRepeats = (id, role) => 'radial mount HOOK_MISSING: facets.declared[0]: item ' + JSON.stringify(id) + ' takes ' + JSON.stringify(role) +
  ' twice or more here: a swatch facet under Criterion Assessment must count each item by its role, never twice';
/* each leaf its role once reaches the drawer; each its role twice is refused as a repeat, naming the first leaf; another
   role and nothing for an asserted role keep the message that names the role */
function facetRoles(RF) {
  const at = (v) => facetMount(RF, v), onCaution = (other) => (x) => x.assessment === 'caution' ? other : x.assessment;
  const got = { once: at((x) => x.assessment), twice: at((x) => [x.assessment, x.assessment]), another: at(onCaution('adverse')), nothing: at(onCaution(undefined)) };
  return { got, ok: got.once === 'drawer' && got.twice === facetRepeats('a', 'favorable') && got.another === facetSays('b', '"adverse"', 'caution') &&
                    got.nothing === facetSays('b', 'nothing', 'caution') };
}
{
  const r = facetRoles(facetsOf());
  check('F1 a strict swatch facet on items under Criterion Assessment: each leaf its role once passes the role check; its role twice is refused as a repeat, ' +
    'naming the first leaf; another role, or nothing for an asserted role, is refused naming the role, each with its whole message', r.ok, JSON.stringify(r.got));
  /* X10: the facets module with the repeat's own message taken out fails F1, its role twice refused as "not its role" */
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-facets.js'), 'utf8'), from = 'if (took.length > 1 && took.every(function (v) { return v === role; }))';
  if (src.split(from).length !== 2) check('X10 the repeat\'s message taken out: the mutation applies', false, 'the replacement no longer matches the facets source');
  else {
    const m = facetRoles(facetsOf(src.split(from).join('if (false)')));
    check('X10 the repeat\'s message taken out fails F1: the role twice is refused as "not its role"',
      !m.ok && m.got.twice === facetSays('a', '"favorable", "favorable"', 'favorable'), JSON.stringify(m.got.twice));
  }
}

/* X11: V8 against a copy of the labels module that draws every identifier, as before the repair; the
   replacement must match the source, so the control cannot go stale silently */
{
  const src = fs.readFileSync(path.join(DIR, 'diagrams-radial-labels.js'), 'utf8');
  const from = 'if (tier.ids && n.id !== n.label) e.idLine = {';
  const text = src.split(from).length === 2 ? src.split(from).join('if (tier.ids) e.idLine = {') : null;
  if (text === null) check('X11 an identifier equal to its name drawn again: the mutation applies', false, 'the replacement no longer matches the labels source');
  else { const r = idLines(load(text)); check('X11 a labels copy that draws an identifier equal to its name fails V8 for its intended reason', !r.ok && /id equal to its name: line true/.test(r.detail), r.detail); }
}

console.log(`\nRESULT ${failed === 0 ? 'ALL PASS' : failed + ' FAILED'} · ${passed} passed`);
process.exitCode = failed ? 1 : 0;
