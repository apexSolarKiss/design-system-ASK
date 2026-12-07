/* Neutral adapter for the interactive network specimen. */
(() => {
  'use strict';
  const api = window.ASKNetwork;
  const records = [
    { id: 'brief:launch', label: 'Launch brief', kind: 'Brief', note: 'Two shots introduce the finished light.' },
    { id: 'shot/hero', label: 'Hero shot', kind: 'Shot', note: 'A slow turn reveals the lamp in profile.' },
    { id: 'shot/detail', label: 'Detail shot', kind: 'Shot', note: 'A close-up follows the switch and trim.' },
    { id: 'kit|soft', label: 'Softbox', kind: 'Lighting', note: 'Both shots share one softbox on the overhead rail.' },
    { id: 'cut@01', label: 'Assembly cut', kind: 'Output', note: 'The editor joins both shots into a first cut.' },
    { id: 'review#A', label: 'Picture review', kind: 'Review', note: 'The producer reviews the assembly cut.' },
    { id: 'unit/sound', label: 'Sound unit', kind: 'Unit', note: 'A separate recording session supplies room tone.' },
    { id: 'audio|room', label: 'Room tone', kind: 'Output', note: 'The sound unit records a minute of the empty stage.' },
    { id: 'hold?weather', label: 'Weather hold', kind: 'Contingency', note: 'An unscheduled outdoor pickup remains on file.' },
  ];
  const byId = new Map(records.map(record => [record.id, record]));
  const layouts = {
    plan: { 'brief:launch': [-230,-80], 'shot/hero': [-85,-150], 'shot/detail': [-75,12],
      'kit|soft': [-200,55], 'cut@01': [90,-68], 'review#A': [242,-76], 'unit/sound': [68,135], 'audio|room': [181,146] },
    cut: { 'shot/hero': [-155,-104], 'shot/detail': [-155,95], 'kit|soft': [-270,-4],
      'cut@01': [22,0], 'review#A': [167,76], 'unit/sound': [125,-126], 'audio|room': [246,-109] },
  };
  const rows = [
    ['call/1','brief:launch','shot/hero','calls for','step','Brief, shot list 1'],
    ['call/2','brief:launch','shot/detail','calls for','step','Brief, shot list 2'],
    ['lamp/1','shot/hero','kit|soft','reserves','equipment','Booking sheet, row 4'],
    ['lamp/2','shot/hero','kit|soft','uses as key light','equipment','Lighting diagram, setup A'],
    ['lamp/3','shot/detail','kit|soft','uses as fill','equipment','Lighting diagram, setup B'],
    ['cut/1','shot/hero','cut@01','opens','step','Edit log, clip 1'],
    ['cut/2','shot/detail','cut@01','closes','step','Edit log, clip 2'],
    ['rev/1','cut@01','review#A','enters','step','Review agenda, item 3'],
    ['snd/1','unit/sound','audio|room','records','step','Sound log, take 9'],
  ].map(([id,from,to,label,key,source]) => ({id,from,to,label,key,source,directed:true}));

  const element = (tag,text,className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const get = id => document.getElementById(id);
  const defaults = {basis:'plan',view:'overview',id:'shot/hero',anchor:'shot/hero',diagnostic:'all',panel:'map'};
  function readAddress() {
    const p = new URLSearchParams(location.hash.slice(1));
    const id = byId.has(p.get('id')) ? p.get('id') : defaults.id;
    return {basis: p.get('basis') === 'cut' ? 'cut' : 'plan', id,
      anchor: byId.has(p.get('anchor')) ? p.get('anchor') : id,
      view: p.get('view') === 'neighbors' ? 'neighbors' : 'overview',
      diagnostic: p.get('diagnostic') === 'equipment' ? 'equipment' : 'all',
      panel: p.get('panel') === 'list' ? 'list' : 'map'};
  }
  const reading = api.createReading({readAddress, address:s => '#' + new URLSearchParams(s),
    historyKey:'productionFlow', onChange:(_,options) => paint(options.refit), onBackFocus:() => field.focusRecord()});
  const plot = api.mount(get('graph'), {onSelect:id => reading.select(id), landmarks:records.map(r => r.id),
    edge:r => ({key:r.key,dashed:r.key === 'equipment',label:r.label,directed:r.directed}),
    markFor:r => ({shape:r.kind === 'Shot' ? 'square' : 'circle', state:'neutral',
      fill:'var(--map-paper)',stroke:'var(--map-ink)',strokeWidth:1.6})});
  const field = api.createField({list:get('plain'),svg:get('graph'),drawing:get('drawing'),
    inspector:get('inspector'),dialog:get('catalog'),compactButton:get('inspect-selected'),
    heading:() => get('record-heading'),state:() => reading.state,renderRow:rowItem});

  function rowItem(row) {
    const item = field.row(row, {fromLabel:byId.get(row.from).label,toLabel:byId.get(row.to).label,
      fromTitle:row.from,toTitle:row.to,kicker:row.id,relation:row.label,
      details:() => {
        const detail = element('details');
        detail.append(element('summary','Original row'), element('p',row.source),
          element('p',[row.from, row.label, row.to].join(' → ')));
        return detail;
      }}, id => reading.follow(id));
    item.dataset.row = row.id;
    return item;
  }

  function inspect(record,graph,points) {
    const inspector = field.inspect({id:record.id,label:record.label,kind:record.kind,eyebrow:'Selected record'});
    const action = field.action('Explore neighbors',() => reading.explore(record.id),'surface-action');
    const links = graph.rows.filter(r => r.from === record.id || r.to === record.id);
    const details = element('details');
    details.append(element('summary',links.length + ' relationship rows'));
    field.rowsPage(details,links);
    const actions = element('div',undefined,'actions');
    actions.append(action);
    inspector.append(element('p',record.note,'smallcopy'),actions,details);
    if (!Object.hasOwn(points,record.id)) {
      inspector.append(element('p','This record has no position in the current layout.','status'));
    }
  }
  const search = api.createSearch({dialog:get('catalog'),query:get('query'),title:get('catalogTitle'),
    count:get('resultCount'),results:get('results'),more:get('nextResults'),close:get('closeCatalog'),
    records, matches:(r,_,term) => [r.label,r.id,r.kind].join(' ').toLowerCase().includes(term),
    titleFor:() => 'Find record', onSelect:id => reading.follow(id),
    button:(r,activate) => {
      const b = field.action('',activate,'record-button surface-attention-edge surface-attention-edge--borderless');
      b.append(element('span',r.id,'row-id'),element('span',r.label,'label'));
      return b;
    }});

  function paint(refit = true) {
    const s = reading.state, points = layouts[s.basis], r = byId.get(s.id);
    const eligible = rows.filter(row => Object.hasOwn(points,row.from) && Object.hasOwn(points,row.to)
      && (s.diagnostic === 'all' || row.key === s.diagnostic));
    const graph = api.buildGraph(eligible);
    const ids = api.visibleIds(s,points,graph,{});
    const pairs = api.pairsFor(ids,graph);
    const count = Object.keys(points).length;
    for (const key of ['basis','panel']) {
      for (const b of document.querySelectorAll('[data-' + key + ']')) {
        b.setAttribute('aria-pressed',String(b.dataset[key] === s[key]));
      }
    }
    get('coverage').textContent = count + ' positioned · ' + (records.length-count) + ' outside this layout · ' + records.length + ' searchable';
    get('viewtitle').textContent = s.view === 'overview' ? 'Whole map' : byId.get(s.anchor).label + ' neighborhood';
    get('reading-cue').textContent = 'Selected ' + r.label + ' · ' + r.id;
    get('filter').value = s.diagnostic;
    get('back').disabled = !reading.canBack;
    get('drawing').hidden = s.panel !== 'map';
    get('plain').hidden = s.panel !== 'list';
    if (s.panel === 'map') {
      plot.draw({points,objects:byId,ids,pairs,selected:s.id,scope:s.view,basis:s.basis,refit,locate:reading.takeLocation()});
    } else {
      const total = pairs.reduce((n,pair) => n+pair.rows.length,0);
      field.showList(JSON.stringify([s.basis,s.view,s.anchor,s.diagnostic]),pairs,total + ' production notes. Select an endpoint to inspect its record.');
    }
    inspect(r,graph,points);
  }
  for (const b of document.querySelectorAll('[data-basis]')) b.onclick = () => reading.move({basis:b.dataset.basis});
  for (const b of document.querySelectorAll('[data-panel]')) b.onclick = () => reading.move({panel:b.dataset.panel},{refit:false});
  get('filter').onchange = e => reading.move({diagnostic:e.target.value},{refit:false});
  get('find').onclick = () => search.open();
  get('whole').onclick = () => reading.move({view:'overview',anchor:reading.state.id});
  get('back').onclick = e => reading.back(e.detail === 0);
  get('fit').onclick = () => plot.fit();
  get('smaller').onclick = () => plot.zoom(1/1.35);
  get('bigger').onclick = () => plot.zoom(1.35);
  get('inspect-selected').onclick = () => field.focusRecord();
  get('return-to-map').onclick = () => field.returnToField();
  paint();
})();
