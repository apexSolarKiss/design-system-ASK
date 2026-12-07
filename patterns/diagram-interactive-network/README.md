# diagram-interactive-network

A live surface for following relationships across a whole map, around one record, or in a list of the underlying rows. A reader can move from a drawn connection to its endpoints and original record. The host supplies every position and connection. [Open Production flow](../view/diagram-interactive-network.html).

## What a connection means

A line represents one or more supplied relationship rows between two records. At rest, rows with the same presentation key on a pair can share a line. Selecting an endpoint separates the incident rows and draws arrowheads on directed rows with enough room. The list and inspector retain the original directions, labels, provenance and multiplicity at every scale. A pair can carry rows in opposite directions.

Distance and label visibility depend on the supplied coordinates, available space, camera and naming priorities. Proximity alone establishes no additional relationship. Only the host can explain how it obtained the coordinates, what mark colors or shapes mean, or which records and rows belong in a reading. Include the number of positioned records and the number outside a layout. Make the full searchable population available for inspection.

## Integration

Load the host’s DS foundation stylesheet and fonts, plus the shared surface modules used by its markup. Production flow uses `surface-action.css`, `surface-input.css`, `surface-panel.css`, `surface-text-link.css` and `surface-treatments.css`. Use the foundation glass actions and persistent-choice checks. The owner’s `network.css` arranges the field, reading list, inspector and search dialog inside `.network-viewer`. The host owns identity, page shell, controls, vocabulary and destinations.

Load `network.css`, then `network-map.js` and `network-view.js` before the host adapter. Both scripts share the browser global `ASKNetwork`. The [specimen markup](diagram-interactive-network.html) and [Production flow adapter](production-flow.js) show a complete host, including control events and browser history. For the specimen with resolved owner asset paths, use the [standalone preview](../_preview/diagram-interactive-network.html).

### Records, rows and layouts

| Input | Contract |
| --- | --- |
| Records | Index all records by opaque, unique string ID. The renderer accepts a `Map` of ID to record. Default naming uses `record.label` and falls back to the ID. Search can include records outside all layouts. |
| Relationship rows | Supply a stable row ID, existing `from` and `to` IDs, direction, relation label, presentation key and readable original-row payload or reference. Keep each original row. Have the edge adapter return its label, key and direction. Have the row adapter reveal its original source on request. |
| Layouts | Each stable layout key identifies a supplied set of finite `[x, y]` coordinates. Coordinates can be a `Map` or an object indexed by record ID. A record with no position stays in the index. |
| Eligibility | Choose eligible rows for the layout and filter before calling `buildGraph(rows)`. Supply the positioned IDs or presets for that reading. The pattern groups only the rows it receives. |
| Reading | `basis` identifies the layout. `id` is the inspected record. `anchor` names the center of a neighborhood. `view` accepts `overview`, `neighbors` or a host-defined preset key. `panel` identifies Map or List. The host names and applies its filter, e.g. `diagnostic`. |

### Mount and draw

```js
const network = window.ASKNetwork;
const plot = network.mount(svg, {
  onSelect: id => reading.select(id),
  nameFor: record => record.label,
  landmarks: priorityIds,
  edge: row => ({ key: row.key, label: row.label, directed: row.directed })
});

const graph = network.buildGraph(eligibleRows);
const ids = network.visibleIds(reading.state, points, graph, presets);
const pairs = network.pairsFor(ids, graph);
plot.draw({
  points, objects: recordsById, ids, pairs, selected: reading.state.id,
  scope: reading.state.view, basis: reading.state.basis,
  refit: true, locate: reading.takeLocation()
});
```

`buildGraph` returns the original rows, unordered endpoint pairs with all their original rows, and a `Map` of neighbor sets. `visibleIds` returns all positioned IDs for the overview, positioned members of a supplied preset, or the positioned anchor and its direct neighbors. `pairsFor` returns pairs for which both ends are visible.

The renderer accepts `shortId(id)`, `nameFor(record)`, `fullName(record)`, `orientation(id)`, an ordered `landmarks` iterable, `order(id)` for supplementary names, and an accessible SVG label via `ariaLabel`. `markFor(record)` can supply `shape` (circle, square, triangle, diamond, hexagon or ring), `state`, `fill`, `stroke` and `strokeWidth`. An edge presentation can supply `key`, `label`, `directed` and `dashed`. An unstyled mark uses the neutral circle. Declare semantic colors through their owning system and explain them alongside the map.

A draw can request compact label lanes with `compact: true`. The observer responds to size changes. The returned plot supports `fit()`, `zoom(factor)`, `locate(id)`, `resetCameras()` and `destroy()`. Returning to a whole-field layout restores its camera. Fit frames all supplied records in the current reading. Arrow keys pan, plus and minus zoom, and Home fits. A focused mark accepts Enter or Space.

### Reading, interaction and detail

- `createReading({readAddress, address, historyKey, onChange, onBackFocus})` owns transitions and browser history for the reading. The host parses and validates its own fragments in `readAddress`, serializes the complete state in `address`, and redraws from `onChange(state, {refit})`. Use a distinct history key. Paint once after creating the initial reading.
- `select(id)` inspects a mark and retains an existing neighborhood anchor. `explore(id)` intentionally centers a neighborhood. `follow(id)` locates an endpoint in the overview or opens its neighborhood from a bounded reading. `move(patch, {refit, locate})` changes layout, filter, panel or preset. `back(keyboard)`, `canBack`, `reset(defaults)` and `destroy()` support host controls and cleanup.
- `createField` binds the list, SVG, drawing, inspector and dialog elements, the compact inspector trigger, and callbacks for the current state, inspector heading and original-row renderer. Optional notice and arrival-action callbacks let an unplaced record offer a useful destination. `inspect({id, label, kind})` builds the focusable inspector heading and returns the frame for host detail. `row(row, display, follow)` builds the labeled endpoint controls. Supply `fromLabel`, `toLabel`, `kicker`, `relation`, optional titles and `directed`, plus a `details` callback returning original-row content. An `extras` callback can append further host detail.
- `showList(key, pairs, summaryText)` retains its list while the key is stable. Include every state value that changes its contents. `rowsPage(parent, rows, pageSize)` supports longer inspector lists. `action(label, navigate, className)`, `focusRecord()` and `returnToField()` support focus transfer across rebuilt controls and between field and inspector.
- `createSearch` takes dialog, input, title, count, results, page-more and close elements, the full records array, and host `matches(record, mode, query)`, `button(record, activate)`, `onSelect(id)` and `titleFor(mode)` callbacks. Its `open(mode)` shows the dialog and focuses the search field. Slash opens the search outside a text entry. `destroy()` removes search listeners.

## Production flow

Shoot plan positions eight of nine records. Hero shot and Detail shot both use the Softbox. Two equipment notes run from Hero shot to the Softbox, one for its reservation and one for its use as key light. The Assembly cut leads to Picture review. Sound unit and Room tone form a separate pair. Weather hold remains searchable outside both drawings. Edit plan supplies seven positions and leaves the brief outside that layout as well.

Select Hero shot and choose List to inspect both equipment notes. Switch back to Map, explore the Softbox neighborhood and select another mark. The inspector follows that mark while the heading still names the Softbox neighborhood. Back restores the previous reading.

## Adoption and verification

Reference the three owner files directly or vendor them byte-for-byte from one DS revision, retaining their paths or declaring the local mapping. Record the revision and hashes in the consumer’s normal vendor declaration. During an update compare all three files against that revision, rebuild the consumer, and exercise its adapter with its own records, original rows, layout keys, bookmarks and responsive controls. The specimen data, markup and generated preview hosts are examples. A live page can supply its own adapter and the DS surface-shell where appropriate.

Run `node tools/gen-pattern-previews.mjs --check` and `node tests/interactive-network.mjs` in the owner checkout. Pass `--out DIR` to the browser check to retain the measurements and desktop and narrow-screen images. These checks cover this specimen on Chromium. They do not measure whether a reader understands, discovers or remembers a relationship. The pattern draws supplied coordinates and records and covers no automatic layout or graph analysis.
