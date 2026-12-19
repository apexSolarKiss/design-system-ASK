/* rm-exp-016.adapter.js — the adapter of the RM-EXP-016 radial expressions: the words, fields,
   facets and plate lines a reader sees over the generated data. One adapter serves both
   expressions (observed nesting; role classification coverage) and both label forms (the public
   form, whose URLs, hostnames and bundle identifiers are stable codes, and the private review view
   with source labels).

   Consumer code: nothing here is part of the owner contract. The data is RightMinds Maxwell,
   RM-EXP-016 (CC BY 4.0); its projection onto a radial containment, and the coverage rule, are
   this example's, not RightMinds'. A registry reading is a RightMinds rule label on an observed
   nesting, never independent evidence that an operation ran. */
(function (root) {
  'use strict';

  var CREDIT = 'Data: RightMinds Maxwell, RM-EXP-016, © 2026 Fission LLC dba RightMinds, CC BY 4.0';
  var LICENSE = 'License: https://creativecommons.org/licenses/by/4.0/';
  var NEST = { wraps: 'wrapper only', nested: 'nested only', both: 'wrapper and nested' };
  var BACK = 'Escape steps back one layer per press: the chooser or an open panel, then search text, the selection and any filters. A click or tap on empty canvas clears the selection only; reset filters, under find, clears the filters.';
  var COVERAGE_MEANS = 'Favorable means every recorded URL-pattern occurrence of the artifact received a role classification in the supplied analysis. It does not mean a good website, a correct classification, a trustworthy agent, a safe service or a successful live execution. An unknown classification may be a responsible result; this criterion values coverage alone.';
  var INVOCATION = 'An invocation here is a URL-pattern occurrence recorded in the analysis, not proof that a service ran.';

  function adapterFor(data, opts) {
    var pub = !!(opts && opts.labels === 'public');
    var cov = !!(data.semantic && data.semantic.system === 'criterion-assessment');
    var planes = new Map(data.planes.map(function (p) { return [p.id, p]; }));
    var kinds = new Map(data.kinds.map(function (k) { return [k.id, k]; }));
    var classOrder = data.nodes.filter(function (n) { return n.data && n.data.level === 'host class'; })
      .map(function (n) { return n.data.host_class; });
    var TITLE = cov ? 'RM-EXP-016 // role classification coverage' : 'RM-EXP-016 // observed nesting';
    var MODIFIED = pub
      ? 'Modified: projected onto a radial containment by design-system-ASK; URLs, hostnames and bundle identifiers replaced by stable codes; RightMinds has not endorsed this projection'
      : 'Modified: projected onto a radial containment by design-system-ASK; not reviewed or endorsed by RightMinds';
    var RULE_LINE = 'Assessment: design-system-ASK’s coverage rule over RightMinds’ role-summary counts; favorable means every recorded occurrence was classified, nothing more';

    var inspector = {
      name: 'inspect',
      idle: 'Select an artifact, a host or a class. Search and filters are under find.',
      header: function (t) {
        if (t.type === 'root') return { title: t.node.label, kind: 'RightMinds Maxwell study' };
        if (t.type === 'container') return { title: t.node.label, kind: t.node.data.level };
        return { title: t.node.label, kind: 'artifact // ' + (NEST[t.node.data.nesting] || '') };
      },
      sections: function (t, ctx) {
        if (t.type === 'root') {
          var s = [{ type: 'note', text: 'Every artifact the bundle records as wrapping or nested inside another URL, grouped by RightMinds’ host class, then by host. Lines are the observed nestings, from the wrapping URL to the nested one.' }];
          if (cov) s.push({ type: 'note', text: 'Color is role classification coverage, a rule this projection states over RightMinds’ role-summary counts. ' + COVERAGE_MEANS });
          if (pub) s.push({ type: 'note', text: 'URLs, hostnames and the bundle’s identifiers are shown as stable codes: A-0001 for an artifact, host-001 for a host.' });
          s.push({ type: 'note', text: CREDIT + '. ' + MODIFIED + '.' });
          return s;
        }
        var d = t.node.data || {};
        if (t.type === 'container') return [{ type: 'fields', fields: [
          { label: 'artifacts under it', value: ctx.filtered() ? t.shown + ' of ' + t.count : String(t.count) },
          { label: 'hosts', value: d.hosts === undefined ? null : String(d.hosts) },
          { label: 'host class', value: d.level === 'host' ? d.host_class : null },
          { label: 'part of', value: t.parent ? t.parent.label : null }
        ] }];
        var loops = (d.self_loops || []).map(function (s) { return s.type + ' (' + s.edge + ')'; });
        var out = [];
        if (cov) out.push({ type: 'state' });
        out.push({ type: 'fields', fields: [
          { label: pub ? 'code' : 'identifier', value: t.id, mono: true },
          { label: 'artifact key', value: d.key === undefined ? null : d.key, mono: true },
          { label: 'host', value: d.host },
          { label: 'host class', value: d.host_class },
          { label: 'nesting', value: NEST[d.nesting] },
          { label: 'observed out · in', value: d.observed_out + ' → · ' + d.observed_in + ' ←' },
          { label: 'registry reading', value: d.registry_verbs && d.registry_verbs.length ? d.registry_verbs : null, format: 'list' },
          { label: 'role summary', value: d.role_summary === 'recorded' ? (d.roles && d.roles.length ? d.roles : ['(empty)']) : 'none recorded', format: d.role_summary === 'recorded' ? 'list' : 'text', tone: d.role_summary === 'recorded' ? undefined : 'muted' },
          { label: 'invocations', value: d.invocations === undefined ? null : d.invocations + ' (' + d.unknown_invocations + ' unknown) · ' + d.grammars + ' grammars' },
          { label: 'self-loop, not drawn', value: loops.length ? loops : null, format: 'list', mono: true }
        ] });
        out.push({ type: 'relations', title: 'nestings + readings // {count}', never: 'registry reading, listed, never drawn', outside: 'filtered out' });
        out.push({ type: 'note', text: 'A registry reading labels an observed nesting by a RightMinds rule; it does not show the operation ran.' });
        if (cov) out.push({ type: 'note', text: INVOCATION });
        out.push({ type: 'note', text: BACK });
        return out;
      }
    };

    var declared = [
      { id: 'class', title: 'host class', family: 'items', value: function (x) { return x.data && x.data.host_class; }, order: classOrder },
      { id: 'nesting', title: 'nesting', family: 'items', value: function (x) { return x.kind; },
        label: function (k) { return kinds.has(k) ? kinds.get(k).label : k; }, order: ['wraps', 'nested', 'both'] },
      { id: 'reading', title: 'registry reading', family: 'items', value: function (x) { return x.data && x.data.registry_verbs; }, order: 'count' },
      { id: 'summary', title: 'role summary', family: 'items', value: function (x) { return x.data && x.data.role_summary; }, order: ['recorded', 'none recorded'] },
      { id: 'plane', title: 'line', family: 'relations', value: function (e) { return e.plane; },
        label: function (p) { return planes.has(p) ? planes.get(p).label : p; }, order: ['observed', 'registry'], locked: ['registry'] }
    ];
    if (cov) declared.unshift({ id: 'coverage', title: 'role classification coverage', family: 'items', value: function (x) { return x.assessment; },
                                order: ['favorable', 'caution', 'adverse'], swatch: true });

    var facets = {
      name: 'find',
      note: 'A filter shows a subset and reports how many; it never moves an artifact.',
      declared: declared,
      search: {
        label: 'search artifacts, hosts and classes',
        placeholder: pub ? 'artifact or host code, or class' : 'URL, host or identifier',
        text: function (e) { var d = e.node && e.node.data; return [e.key, e.label, d && d.key, d && d.host, d && d.host_class].filter(Boolean).join(' '); }
      }
    };

    var plate = function (c) {
      var lines = [c.items + ' artifacts · ' + (c.containers[3] || 0) + ' hosts · ' + (c.relations.observed || 0) + ' observed nestings drawn · ' + (c.relations.registry || 0) + ' registry readings listed, not drawn', CREDIT + ' // rightminds.ai // ' + LICENSE, MODIFIED];
      if (cov) lines.push(RULE_LINE);
      if (!pub) lines.push('Private review view: source labels, not for publication');
      return lines;
    };

    return {
      layout: { itemMax: 64 },
      labels: { count: { '1': '{count} artifacts', '2': '{count}', '*': '{count}' } },
      text: {
        idle: '',
        census: { complete: '{visible} of {total} artifacts', filtered: '{visible} of {total} artifacts · {relations} lines · {active} filter{s}' },
        filtered: { on: '{visible} of {total}', off: '' },
        noMatch: 'nothing matches among {items} artifacts and {entries} entries'
      },
      legend: {
        headings: { state: cov ? 'color = role classification coverage' : 'color = no asserted state', line: 'line = observed nesting', shape: 'shape = nesting position' },
        bound: (cov ? 'A gray mark has no role summary and is not assessed; hosts, classes and the root are not assessed either. ' : '') + 'Distance from the center is containment depth; wedge width grows with the square root of artifact count. Position and adjacency encode nothing. Lines run from the wrapping URL to the nested one.',
        notes: { planes: { registry: 'a RightMinds rule label on the same pairs; listed in the inspector' } }
      },
      chrome: { panels: [{ slot: 'caption', trigger: 'about' }, { slot: 'legend', trigger: 'legend' }] },
      arrival: { hash: true },
      inspector: inspector,
      facets: facets,
      export: {
        filenameBase: cov ? 'rm-exp-016-coverage' : 'rm-exp-016-nesting',
        profiles: { page: true },
        mark: 'none',
        fonts: 'carrier',
        header: { title: TITLE, subtitle: 'data: RightMinds Maxwell, RM-EXP-016, CC BY 4.0' + (pub ? '' : ' // private review view') },
        plateLines: plate
      },
      theme: 'own'
    };
  }

  root.RM_EXP_016_ADAPTER = { adapterFor: adapterFor, modules: ['inspector', 'facets', 'legend', 'chrome', 'export', 'theme'] };
})(typeof window !== 'undefined' ? window : globalThis);
