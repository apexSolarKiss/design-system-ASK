# `diagram-interactive-radial`

A context-agnostic interactive radial diagram for a **live surface**. The data describes a containment hierarchy; the pattern lays it out radially and makes it navigable. The root sits at the center, containers take wedges inside their parent's wedge, and items fan out in rows beyond their container. Relations are separate from containment and are drawn by declared plane. Undrawn records are separate from placement.

It is a **surface pattern**, not an artifact scaffold: a consumer takes it as pinned, byte-identical local copies of the owner files, supplies its own data, adapter and page, and re-syncs when the owner contract changes. Nothing is generated, sealed or frozen. The owner never knows a consumer's identifiers, field names, vocabulary or how many tiers its subject should have.

**Its primary example is real research content.** The pattern has seven public expressions, each with a gallery preview. The first is a reference specimen: the public content of the Consciousness + Free Will research map, captured on 2026-10-02, drawn through these generic modules (§Reference specimen). The second is a synthetic parks composition with nothing in common with it, which runs the same modules on its own data and adapter; it also serves development and tests. The third, Vellmark parks // visitor facilities, is that synthetic composition under Criterion Assessment instead of Spectral State: every place and position unchanged, each place that is not proposed assessed on its generated visitor facilities. The fourth, Vellmark parks // step-free access, is the same composition under Evidence State: every place and position unchanged again, each place read for the evidence on one synthetic claim, that it can be entered and crossed step-free from its main entrance. The fifth, Vellmark parks // works plan, is the same composition under Review State: every place and position unchanged once more, each place's recorded decision on whether it enters a synthetic works plan, opened whole in the inspector. The sixth and seventh draw third-party example data, RightMinds Maxwell, RM-EXP-016 (© 2026 Fission LLC dba RightMinds, CC BY 4.0), its URLs, hostnames and identifiers replaced by stable codes: RM-EXP-016 // observed nesting draws the 1,123 artifacts its bundle records as wrapping or nested inside another URL, and RM-EXP-016 // role classification coverage draws the same artifacts under Criterion Assessment.

**Geometry claim bound.** Radial distance grows with containment depth along each lineage. A wedge's width is its unit's weight. Angle and adjacency encode nothing. Relations are encoded only through declared planes, drawn by line style. One further encoding is stated, and holds only in the record context: while a record opened with no origin is open, a frame marks each shown placed node it links to through a plane the adapter names (Inspector, The record context). Level of detail hides names and never changes membership.

**Paint and emphasis.** Color encodes the instance's one declared semantic system only: Spectral State by default, or Criterion Assessment, Evidence State or Review State where the data declares it (Data contract, Semantic system). A mark whose role its system fills, a state, an assessment, a chromatic evidence role or a recorded decision, is filled at 100% of its color through the surface treatments' fill paint ([`surface-treatments.css`](../../surface-treatments.css), FILL PAINT), its boundary in the same color and a ring's inner chip cut out as a hole: a state from `--state-<role>`, an assessment from `--assessment-<role>`, an evidence role from `--evidence-<role>`, a decision from `--review-<role>`, Correction requested from Proposed's `--review-proposed`. Evidence State's not yet testable is the one role drawn hollow, never filled: its mark, and a ring's chip, is transparent inside, with a dashed edge in its lavender-gray, `--evidence-not-yet-testable`. A mark that asserts none, the root included, is structure: it keeps the pattern's neutral wash, the theme foreground at 15% inside its own line, so the sparse role colors stay the salient layer. Under Criterion Assessment every container and every unassessed leaf is such a mark, under Evidence State every container and every unrecorded leaf, and under Review State every container and every leaf with no decision recorded, washed from `--fg-1` rather than any `--state-*` token; an unassessed or unrecorded leaf, or one with no decision recorded, has no word, no key row and no facet option. Emphasis never steps a fill. One neutral frame outside the mark, which follows its shape, shows it: 1px on hover, a preview included; 1px at half strength on a node related to the selection, full when hovered; 2px on the locked selection, which keeps it when hovered; 1px at full strength, in the record context, on a node the open record links to through a plane the adapter names, where nothing dims and hover adds no frame. Leaves outside the selection's relations dim, except the one under the pointer, which shows in full while hovered. A directed relation into a filled or a hollow mark ends just past the mark's furthest painted reach, its mitered corners included, cut wherever along its curve that falls, so its tip clears the mark on every bearing: a filled mark would hide the head, and a hollow one would read as filled with the solid head inside it, so the head ends at the hollow mark's dashed edge and its inside stays open. Into a washed mark a relation keeps its full curve, the head showing through the wash. A head into a filled or hollow mark can have no visible place: the source's center inside the target's reach, whatever the source's paint, or the tip within the outline's half-width of a filled or hollow source or neighbor. Such a head stays on a mark, which can be the target, and `report().obscuredHeads` names its relation, as drawn at mount. The keyboard focus ring stands 3px clear outside the frame, so focus and selection read apart at every zoom. The legend, the chooser, the facets and the inspector's dot draw a role's swatch as its mark draws: its fill, a round dashed edge for a hollow role, and the wash for no asserted role. A hollow role's key row, and its row in the page plate's key, carry the 2px dashed rail in its color that its inspector section carries, so the key every keyed instance must show holds its whole contract. Under Criterion Assessment the legend and the facets give unassessed no row or option, and the inspector gives it no state row; under Evidence State they give unrecorded no row or option, and the inspector says No evidence recorded; under Review State they give none no row or option, and the inspector says No decision recorded. A Review State mark is a decision node that carries no words: selecting it opens its whole record in the inspector, as Review Semantics' decision panel, and changes nothing (Inspector, The state section under Review State).

## Files and load order

```text
diagrams-radial.css             the stylesheet; after colors_and_type.css, surface-panel.css,
                                surface-treatments.css and spectral-state.css (the treatments paint the role
                                marks, supply the inks Spectral State binds, and the chrome module uses them).
                                An instance that declares Criterion Assessment also loads criterion-assessment.css
                                after spectral-state.css, for its role values, and one that declares Evidence
                                State loads evidence-state.css there, for its. One that declares Review State
                                loads, in Review Semantics' order, surface-text-link.css and surface-document.css
                                after surface-panel.css, then surface-treatments.css, spectral-state.css,
                                evidence-state.css and review-semantics.css, for its role values and the
                                inspector's decision panel.
                                Re-sync them with the pattern's own files from one design-system commit: a
                                newer engine against older treatments draws its role marks black
diagrams-radial-contract.js     validation and assembly                         DOM-free
diagrams-radial-layout.js       the layout grammar                              DOM-free
diagrams-radial-labels.js       label placement, level of detail, the Fit's population   DOM-free
diagrams-pointer.js             pan, pinch, tap and wheel; a generated mirror of patterns/_diagram-shared/
diagrams-fit.js                 the shared Fit helper, byte-identical to the owner's
diagrams-radial-engine.js       mount, rendering, camera, Fit, selection, keyboard, events, teardown
diagrams-radial-legend.js       optional module: the legend
diagrams-radial-chrome.js       optional module: the responsive chrome around the map
diagrams-radial-inspector.js    optional module: the inspector, a text report of a node or record
diagrams-radial-facets.js       optional module: search, facets and the membership they set
diagrams-radial-export.js       optional module: the PNG page and diagram plates
diagrams-radial-theme.js        optional module: the reader's theme control, for the instance that owns it
```

Load the scripts in that order, each as a classic script, then mount. The engine checks its script dependencies at mount and fails closed with `MODULE_MISSING <name>` when one is absent. It does not check stylesheets, with one exception: under a keyed system, Criterion Assessment, Evidence State or Review State, it fails closed with `TOKENS` when a role token or `--fg-1` does not resolve in the host (Mounting). Otherwise the foundation files are prerequisites the page loads, from the same owner commit as the scripts, and without `surface-treatments.css` a role mark draws black rather than failing. Foundation files the core takes, besides `colors_and_type.css` and `spectral-state.css`: `surface-panel.css` then `surface-treatments.css`, whose fill paint paints every role mark (the chrome's and the inspector's disclosure triggers use them too). An instance that declares Criterion Assessment also takes `criterion-assessment.css`, in that profile's own order: `colors_and_type.css`, `surface-panel.css`, `surface-treatments.css`, `spectral-state.css`, then `criterion-assessment.css`. An instance that declares Evidence State also takes `evidence-state.css`, after `spectral-state.css`, an order `evidence-state.md` admits: `colors_and_type.css`, `surface-panel.css`, `surface-treatments.css`, `spectral-state.css`, then `evidence-state.css`. An instance that declares Review State takes Review Semantics' own order, which its inspector's decision panel needs whole: `colors_and_type.css`, `surface-panel.css`, `surface-text-link.css`, `surface-document.css`, `surface-treatments.css`, `spectral-state.css`, `evidence-state.css`, then `review-semantics.css`; then the modules' own, and the pattern's stylesheet. Foundation files the modules take: with the inspector, `surface-text-link.css` (its source links); with the facets or the export, `surface-action.css` (their controls in the bar); with the facets, also `surface-input.css` (the drawer's search, which adopts `surface-action.css`'s attention edge; without it the search falls back to the browser's own input rather than failing); with the export and its default font route, `fonts-embedded.js` before the module.

**Modules.** The contract names six optional modules, and this package ships all six: `inspector`, `facets` (with search), `legend`, `chrome`, `export` and `theme`. An instance lists the ones it uses; listing one whose file is not loaded fails closed with `MODULE_MISSING <name>`. An instance that declares Criterion Assessment, Evidence State or Review State lists `legend`, else it fails `KEY_REQUIRED` (Mounting). One that declares Review State also lists `inspector`, open to every reader, and never `export`, else it fails `RECORD_WHOLE` (Mounting, A whole record).

**The package's other files are example content**, never machinery, and a consumer replaces them:

```text
diagram-interactive-radial.html                  the reference shell: the reference preview's page
reference/cfw/atlas-data.public.js               the reference content, as captured (unchanged)
reference/cfw/cfw-reference.adapter.js           its adapter: projection, words, fields, facets
diagram-interactive-radial.neutral.html          the synthetic shell: the synthetic preview's page
diagram-interactive-radial.source.js             synthetic data and its words (tools/gen-radial-specimen.mjs)
diagram-interactive-radial.neutral.adapter.js    its full-stack adapter, for any hierarchy shape and any system
diagram-interactive-radial.facilities.html       the visitor-facilities shell: the visitor-facilities preview's page
diagram-interactive-radial.facilities.source.js  the synthetic data under Criterion Assessment, and its words (the same generator)
diagram-interactive-radial.access.html           the step-free-access shell: the step-free-access preview's page
diagram-interactive-radial.access.source.js      the synthetic data under Evidence State, and its words (the same generator)
diagram-interactive-radial.review.html           the works-plan shell: the works-plan preview's page, with no export module
diagram-interactive-radial.review.source.js      the synthetic data under Review State, and its words (the same generator)
diagram-interactive-radial.rm-exp-016-nesting.html   the observed-nesting shell: the RM-EXP-016 nesting preview's page
diagram-interactive-radial.rm-exp-016-coverage.html  the coverage shell: the RM-EXP-016 coverage preview's page
reference/rm-exp-016/rm-exp-016.public.data.js           the example data, its public coded form (CC BY 4.0, modified as NOTICE states)
reference/rm-exp-016/rm-exp-016.coverage.public.data.js  the same data with its coverage reading (CC BY 4.0, modified as NOTICE states)
reference/rm-exp-016/rm-exp-016.adapter.js               their adapter: projection, words, fields, facets, credit
```

The modules load, read and name none of them; `tools/check-radial-neutrality.mjs` checks that.

## Mounting

```js
const map = DIAGRAM_RADIAL.mount({ host, data, adapter, modules: ['legend', 'chrome'] });
```

Everything is validated before anything is drawn. Any failure throws a named error and leaves the host untouched. The checks run in one order, and where an instance has more than one fault the first in that order is the one reported: the scripts the engine depends on, the mount call, the host and its stage, the adapter's sections and the module list; then, under Review State with valid data, the whole-record refusals (A whole record); then each listed module, its slots, the modules it requires, its hooks and its own section, the theme, the arrival and the text; then the data's contract; then a keyed instance's key and tokens (A keyed instance); then the layout and label settings. The data is assembled early, so that the whole-record refusals can precede the modules' checks, but a contract error is held and thrown in its own place, after the module, hook, adapter and text checks: data the contract refuses beside, say, an unknown module or an unknown text key reports the module or the key.

**A keyed instance.** An instance whose data declares Criterion Assessment, Evidence State or Review State is drawn keyed only: its key and its declarations are part of reading its color. Below, `<system>` reads `a Criterion Assessment`, `an Evidence State` or `a Review State`. Before anything is drawn, its mount must list the `legend` module, else it fails `radial mount KEY_REQUIRED: <system> instance is drawn keyed only: list the legend module`; its key must be open to every reader at the mount, so from the legend slot up to the nearest element that also holds the stage, nothing may carry `hidden` (in any state), `inert` or `aria-hidden="true"`, or be a closed `<dialog>` or a popover not showing, else it fails `radial mount KEY_REQUIRED: <system> instance is drawn keyed only: its legend must be open to every reader, and <its legend slot | a wrapper of its legend slot> <carries hidden | carries inert | carries aria-hidden="true" | is a closed <dialog> | is a popover not showing>`. A key folded behind a disclosure the reader can open passes: a closed `<details>`, which opens by its summary, and the slot's own `hidden` where the `chrome` module lists the legend panel and discloses it. An element that closes the stage with the key, the host included (in a tab panel, say), leaves no color drawn without its key and is not refused. The mount reads the markup, never the host's stylesheets or inline styles, so a key a stylesheet or an inline style hides is not seen. The system's role tokens, Criterion Assessment's three, `--assessment-favorable`, `--assessment-caution` and `--assessment-adverse`, Evidence State's six, `--evidence-<role>` for each of its roles, not yet testable's included, or Review State's four, `--review-proposed`, `--review-open`, `--review-accepted` and `--review-declined`, and `--fg-1` must resolve in the host's computed style, else it fails `radial mount TOKENS: <token> does not resolve in the host; load colors_and_type.css and <the Criterion Assessment stylesheet | the Evidence State stylesheet | review-semantics.css>`, the stylesheet named by the resolver's `sheet`: Review State's tokens are defined in `review-semantics.css`. A Spectral State instance is not keyed, and its mount is unchanged.

**A whole record.** Under Review State a mark is a recorded decision, and a decision is shown only where its whole record, what it concerns, who decided and its scope, is a selection away ([`review-semantics.md`](../../review-semantics.md), The inspectable decision node). The inspector shows that record, so a Review State mount that does not list the `inspector` module fails `radial mount RECORD_WHOLE: a Review State instance shows each decision whole in its inspector: list the inspector module`. Its inspector must be open to every reader at the mount, read from the markup as the key is (A keyed instance), and more strictly: from the inspector slot up to the nearest element that also holds the stage, nothing may carry `hidden`, `inert` or `aria-hidden="true"`, or be a closed `<dialog>`, a popover not showing or a closed `<details>`, else it fails `radial mount RECORD_WHOLE: a Review State instance shows each decision whole in its inspector: its inspector must be open to every reader, and <its inspector slot | a wrapper of its inspector slot> <carries hidden | carries inert | carries aria-hidden="true" | is a closed <dialog> | is a popover not showing | is a closed <details>>`. A closed `<details>` passes for the key, which its summary opens, but not here: a selection opens no `<details>`, so a record shown on selection would stay folded inside one. The mount reads the markup, never the host's stylesheets or inline styles, so an inspector a stylesheet or an inline style hides is not seen. The inspector's own collapsed pill passes, since its slot stays open and a selection opens it, and so does an element that closes the stage with the inspector, the host included. An image would draw the marks without their records, so one that lists the `export` module fails `radial mount RECORD_WHOLE: a Review State instance exports no image: a decision mark without its object, actor and scope would show a decision that is not a whole record; leave the export module unlisted`, whatever its export section, absent, malformed or valid, and whether or not `diagrams-radial-export.js` is loaded: the refusal precedes every check of the export's own, so its reason is never a missing module or hook. Where more than one applies, the unlisted inspector is reported first, then a closed one, then the export: without the inspector no decision may be shown at all. Each is checked where the data is valid, before any listed module's own checks and before anything is drawn, and leaves the host as it was (where the data is not valid, its contract error is reported in its own place, Mounting); the export module refuses to mount for such an instance itself as well, behind the engine. This is the bounded first admission of Review State: it exports nothing, and a later owner change may admit a plate that carries each record.

**The host** is an element holding these slots, by `data-radial-slot`:

| slot | role | required |
|---|---|---|
| `stage` | receives the figure; the engine makes it focusable and gives it pointer and keyboard handling | yes |
| `canvas` | the box the Fit measures chrome against; defaults to the stage's parent | no |
| `live` | the live region; created and removed by the engine when absent | no |
| `hud` | holds `[data-radial-control="zoom-in" \| "zoom-out" \| "fit"]` buttons and `[data-radial-readout="zoom" \| "tier" \| "selection"]` readouts | no |
| `legend` | where the legend module renders; with the chrome module, the slot is itself the legend's panel | with `legend`; listing the module without it fails `SLOT` |
| `caption` | a panel of the page's own words about the map | with `chrome`, when `adapter.chrome.panels` declares it; a declared panel the host lacks fails `SLOT` |
| `mark-light`, `mark-dark` | the page's mark in each theme; the stylesheet shows one | no; with `export.mark: 'required'`, the page plate needs the one shown |
| `inspector` | the inspector's panel: the slot element itself, carrying `.radial-inspector` and `.radial-glass` (its placement and surface) | with `inspector` |
| `actions` | the bar's control group: the facets trigger, the export controls (unless an `export` slot is given) and the theme control, in mount order | with `facets` or `theme` |
| `export` | where the export controls render instead of `actions` | no |

The HUD may also hold `[data-radial-readout="filter"]`, which the facets module fills with the filter state.

**Reserved chrome declares its edge.** An element inside the canvas that the Fit must keep the figure clear of carries `data-diagram-fit-edge="top" | "bottom" | "left" | "right"`. On a compact viewport (`max-width: 767px`, or `max-height: 520px` on a coarse pointer) the right lane is reserved below instead, and the larger placement that clears wins. An element in a corner may also declare the other edge of that corner as an option, `data-radial-fit-option`: every Fit then also reserves each such element at its optional edge, and at no other, and keeps whichever placement is larger and has its drawing clear; a tie keeps the declared edges. The choice is made again at every Fit, from the chrome as it stands, so an option suits only an element whose box keeps its size until the next Fit. `diagrams-fit.js` is unchanged; the engine passes it the selectors. A canvas carrying `data-radial-short` (a short landscape arrangement a page's chrome declares) adds one rule to the Fit's population: a kept callout must not add a new overlap between callouts.

## Responsive chrome

The `chrome` module coordinates the caption and legend with the HUD. Default panels collapse before they collide with one another or the controls. In compact mode, a panel the reader opens may overlay the drawing; it remains bounded above the controls. A panel is the slot element itself, carrying `.radial-panel`; `adapter.chrome.panels` names which panels it coordinates and the word each one's trigger shows.

**Two arrangements, chosen by measurement.** WIDE shows every panel in its corner: the legend at the right, the caption laid into the slot between the HUD and the legend. It holds only while that layout fits:
- the caption's slot is at least 240px wide, beginning past the HUD at its widest (its selection readout at the most its stylesheet allows, and its tier readout at the widest word it has shown). The selection allowance prevents a newly shown selection from folding the panels. A newly encountered wider tier word can change a placement decision; the recorded width does not shrink on returning to shorter words;
- the caption laid into that slot takes at most a third of the canvas height;
- the legend's box leaves at least 72px of it to read, or all of it if shorter.

Otherwise the arrangement is COMPACT: the panels close behind triggers in the shared disclosure grammar (`surface-treatments.css`), which join the HUD in one control area, beside it when the row fits and directly above it when it does not. No single width decides it: a wide but short canvas is compact too.

**One panel at a time, and who changed it.** In compact, at most one panel is open. It opens upward from the control area, inside the room between the canvas top and that area, scrolls there, and never covers the HUD or the triggers.
- Entering compact closes every panel: a panel open only because the wide arrangement shows it is not a reader's choice. Entering wide shows them all again.
- While a compact panel remains open, a resize keeps its scroll position within the available scroll range. A panel set aside for insufficient room reopens at the top.
- When the room above the control area falls below 72px, no panel can be read there:
  - the triggers are not offered: they leave the display and the tab order, and focus moves to the HUD's Fit control;
  - an open panel is set aside.
  When the room returns, the triggers return and the set-aside panel reopens by itself.
- **A keyed instance keeps its legend offered.** Under Criterion Assessment, Evidence State or Review State the legend is part of reading the map's color, so its trigger stays offered wherever the room from the canvas top to the control area is at least 72px, even where an obstacle (Other modules' panels, below) leaves the panels' own room below 72px and the other triggers withdraw. Opened there, the legend takes the room from the canvas top, over the obstacle, and a set-aside legend that reopens takes that room on the measure that restores it. Where that room too is below 72px, every trigger withdraws, the legend's included, as above. `state().chrome.offered` still reports the panels' own room, so under a keyed system the legend's trigger can be offered, and the legend open, while it is false. A Spectral State instance is unchanged.
- A reader action forgets a set-aside panel, so nothing reopens behind the reader's back. That action is Escape anywhere in the map, which still peels its own layer, or a selection. A resize is never counted as a reader action.
- Each trigger's `aria-expanded` and its panel's `hidden` attribute change together.

**Fit and Escape.**
- **Fit edges.** In wide, the panels keep the edges the page declares, so the Fit reserves them. In compact, the trigger row declares the bottom edge and every panel `none`.
- **Open panels.** An open compact panel is a registered overlay. The Fit report lists it in `covered` when it covers the drawing or its names. An explicit Fit dismisses an obstructing panel through the module before it fits again; a non-obstructing panel may remain open.
- **Refits.** A change to the reserved chrome, or to which panel is open, refits only at the Fit, and the refit carries its cause (resize, font, reader). At the Fit, a resize can therefore fit twice in one frame: once as the engine sees the new size, then again once the chrome is arranged for it. Both fits carry the cause `resize`. A reader's own pan and zoom, and the selection, are left alone.
- **Escape.** Escape closes the open panel, after the chooser and before the selection. Focus inside the panel returns to its trigger.
- **Focus** moves only when its target would disappear:
  - into the panel, from a trigger the wide arrangement hides;
  - to the trigger, from a panel compact closes;
  - to the HUD's Fit control, when neither is shown.

Without the module, each panel keeps its own corner and nothing coordinates them.

**Other modules' panels.** The inspector and the facets drawer are panels too, and the chrome takes them into account without knowing them. Each marks itself an obstacle (`data-radial-obstacle`): in wide, a corner panel that would meet one sends the arrangement to compact; in compact, the room above the control area ends below one that reaches into the panels' lane. A compact panel the reader opens is an exclusive overlay, and so are the facets drawer and the inspector's compact sheet: opening any one closes the others (`claim`). A panel kept open by anything but the reader's opening of it, as the inspector's sheet is through a resize, yields instead where another is open: it asks the engine (`othersOpen`) and folds rather than claiming. An obstacle that an opening panel would close (marked `yields`) takes no room. A module announces a change of its panel with the `obstacle` event, and the chrome re-measures. A panel that folds with the compact arrangement, as the inspector does, is measured in its wide form: while the chrome judges the wide arrangement it announces a `probe` event (`{ arrangement: 'wide' }` before, `{ arrangement: null }` after), and such a panel shows itself as it would stand in wide between the two. The arrangement therefore never depends on that panel's own folding, and the two settle in one step.

**The page.** The stylesheet styles the component only. A full-viewport page declares `<body class="radial-page">` for the page rules (no margin, the ground, no page scroll); a page that mounts the map inside its own layout leaves that class off and keeps its own body.

## Inspector

The `inspector` module reports in text what the map draws: the selected node, the previewed one while nothing is selected, or an undrawn record. **The owner draws the grammar and the adapter supplies every word.** The adapter answers two questions about a target, its header and its sections; a section is one of a closed set the owner renders.

```text
inspector  { header(target) -> { title, kind? },           kind is the line above the title; it defaults, for an
             sections(target, ctx) -> [section],             item, to its kind's id and label
             name?, idle?, back?, backMax?, more?, closed?, linkPlanes?: [plane id],
             controls?: { collapse?, expand? }, announce?(target, ctx) }
target     { type: root | container | item | record, id, node (the declared object, its data included), depth,
             count, shown (members under a filter), parent, kind, state, origin (a record's way back) }
ctx        relations(id) -> [{ edge, plane, direction: out | in, other, outside }]   every plane, never-drawn included
           links(id) -> [{ edge, direction, other }]   a placed node's links to records, or a record's links
           node(id), visible(id), filtered()
section    { type: 'state' }                                  the target's state: swatch, label, meaning; under
                                                              Criterion Assessment the owner word and the criterion;
                                                              under Evidence State the owner word and meaning, then
                                                              the claim, scope and basis; under Review State the
                                                              whole decision record, as a decision panel
           { type: 'fields', title?, fields: [field] }        a field is { label, value, mono?, format?, tone?,
                                                              labelLinked? }; format text | list | structured | locator
           { type: 'relations', title?, planes?, tags?, show?, never?, outside? }
                                                              the node's relations, every plane, never-drawn included
           { type: 'references', title?, items: [{ id, button?, text?, detail? }], head?, more? }
           { type: 'note', text }
```

- **Fields.** A field with no value is left out, and a fields section with none is left out with its heading. `list` joins an array with ` · `; `structured` draws a string, an array (one value per item) or an object (one field per key, `_` read as a space), in a block a `tone` (a role of the declared system, or `muted`) edges, and under a keyed system a tone is `muted` only: any other throws `radial inspector SECTION: …: under <Criterion Assessment | Evidence State | Review State> a field tone is muted only` when it is rendered; `locator` links only standalone `http(s)` addresses with a real dotted host and no elision, keeps trailing punctuation outside the link, and shows `labelLinked` as its label when it made one.
- **Relations** show their direction: `→` out of the node, `←` into it, `—` on an undirected plane. A never-drawn plane's row carries the `never` flag; under a filter, a row to a filtered-out node carries `outside`.
- **References** are buttons. One to a placed node selects and centers it. A node a membership hides is revealed first by clearing the membership: through the facets module when it is listed (its controls stay true), else through the engine, so the inspector needs no other module. The camera moves only once the node is shown and selected; a node hidden by policy is not reached, and nothing moves. One to a record opens the record's view, which keeps the node it was opened from and offers the way back (`back`, its label capped at `backMax`); a way back to a node a filter has since hidden closes the record view instead. `head` shows that many, then a `more` button; the head returns for another target.
- **A record's origin.** A record keeps, as its origin, the node it was opened from: the node whose reference was followed, or, from another record's view, that record's own origin. A record opened by a search result, by an arrival, or by the page's `openRecord(id)` or `openRecord(id, null)` has none; `openRecord(id, from)` names `from` as its origin and does not select it. Opening a record clears a locked node other than its origin, before the record's view is drawn or the panel opens: a node the record was not opened from is no longer drawn as selected, and opening the record never moves the camera toward it. A later change of size makes the map's own view again (Interaction, Fit), as it does after any clearing. Whether the record happens to link to that node does not matter: the origin decides. The clearing is the module's, a `select` event with cause `module` that arrives by `inspector`, so the record stays open. The clearing moves no focus and announces nothing itself; the record is then announced. As any selection a module makes does, it closes an open chooser (the page's own `select()` leaves the chooser open): focus inside that chooser goes to the stage, which announces a keyboard focus there, usually on the node being cleared, before the record. A `select` listener that destroys the map, or opens another view, during the clearing ends this opening: `openRecord` returns `false`, and the opening draws, writes and announces nothing more. `state().inspector.origin` is the origin's identifier, or `null`.
- **The record context.** While a record opened with no origin is open, the inspector holds the engine's record context, whether or not anything it links to is shown. Entering it ends a hover preview, unless the chooser is open (below), with a `preview` event of cause `module`, as the record's view is drawn. A `preview` listener that destroys the map, or opens another view, on that event ends the opening, as a `select` listener does during the clearing (A record's origin): `openRecord` returns `false`, and the opening opens no panel, announces nothing and emits no `inspector` event of its own.
  - **The linked frame.** Each placed node the record links to through a plane named in `linkPlanes` takes a 1px frame at full strength, in its own class, while it is shown; nothing dims and nothing is selected. A link on another plane, or to another record, frames nothing, and with no `linkPlanes` (the default) no link does: a frame states a recorded link only where the adapter says it does. A record with no such link, or one whose links a filter hides, leaves the map neutral and keeps the context, so `ctx.visible(id)` and `ctx.filtered()` let the adapter's sections tell links not shown from links not recorded. A frame means only that the data records a link; it implies no direction, support, endorsement or ruling.
  - **Hover** previews nothing on the map and adds no frame; a hovered mark keeps only a frame it already has, and the pointer cursor stays. A click, a tap, Enter or a chooser's choice selects as ever, which shows that node's view and ends the context. The keyboard focus moves, is announced and draws its ring 3px outside any frame, with the linked frames kept.
  - **The chooser** is the one exception. While it is open, its preview shows the mark it would select, in place of the linked frames and with the selection's dimming. It lasts only while the chooser is open: closing it without a choice restores the frames, and choosing a mark selects it and ends the context.
  - **A record opened from a node** (one with an origin) holds no context and frames none of its links. Its origin keeps the way back, and while it is selected, the selection's treatment.
  - **While the record is open.** The context holds as long as the record view is open, the panel collapsed by its own toggle included, and ends when another view replaces it.
  - **The way back to a record.** A placed node reached by one of the references in such a record's view offers `back`, labeled with the record's name, and it reopens that record with no origin, its frames included. It is one step back, not a history: the camera stays where following the reference put it, and a node reached any other way, a click on a framed mark included, offers none.
  - **The camera.** Starting or ending the context never moves the camera by itself; a reference followed or a search result chosen still centers its node. A plate strips the linked class with the other live-state classes (Export).
- **Closing a record.** A click or tap on empty canvas with nothing selected closes an open record view, whatever its origin, a record whose origin a filter has since cleared included; on a compact canvas it folds the sheet. A drag pans and leaves the record open. With a node selected, the tap clears the selection and the record view together, as the reader's clearing does. With the chooser open, the tap closes the chooser and the record view together. Escape peels the chooser first and keeps the record, then an open chrome panel and the search text, then the record, then the selection. Closing a record by Escape or on empty canvas, with nothing selected, announces `closed` (default `{name} closed`; an empty string announces nothing); closing back to a selected node announces that node. With nothing selected, a listener that destroys the map, or opens another view, while the record closes or the sheet folds ends the close there: it folds no sheet of that view, returns no camera to the Fit and announces nothing.
- **Views.** The idle view shows the panel's name and the `idle` text. In the panel, hover previews a mark while nothing is selected and no record is open; on the map, while nothing is selected and no record context holds. Escape closes a record view before the selection is cleared. A clearing of the selection that the page or a module makes (`select(null)`, a filter that hides the selected node, the clearing above) leaves an open record view, and the sheet, as they are; the reader's own clearing of a selected node closes the record view with it. An arrival naming an undrawn record opens its view. The panel carries an item's role paint as its `--st` custom property, the wash's for a container, and none for a record; the pattern's stylesheet paints nothing with it, so it is a hook, not a tint. Under Criterion Assessment an assessed item sets it to `var(--assessment-<role>)`, under Evidence State an item with a role to `var(--evidence-<role>)`, not yet testable's included, and under Review State an item with a decision to `var(--review-<role>)`, Correction requested's to `var(--review-proposed)`; an unassessed or unrecorded item, one with no decision recorded, a container and the root set it to `var(--fg-1)`; a record sets none.
- **The state section under Criterion Assessment.** An assessed item's `state` section shows its role's swatch, its owner word (Favorable, Caution or Adverse) and the declared criterion as its second line. An unassessed item, a container and a record have no state, so the section draws nothing for them.
- **The state section under Evidence State.** An item with a role shows one block (`.radial-insp-state-sec`): its role's swatch and owner word, the owner's meaning on its own line, then Claim, Scope and Basis, each label over the instance's value (`.radial-insp-decl`). Not yet testable's swatch is the round dashed edge, and its block carries a 2px dashed rail in lavender-gray (`.radial-insp-state-sec--hollow`) beside its visible word, Not yet testable, as Review Semantics' not-yet-testable note does. An unrecorded item's section says No evidence recorded, muted, with no swatch and no declaration (`.radial-insp-state--none`); a container and a record have no state, so the section draws nothing for them. Where the adapter's sections hold no `state` section, the owner draws it first, after the title, as under Review State, so an item is never shown without its evidence; under Spectral State and Criterion Assessment the adapter's sections are drawn as given.
- **The state section under Review State.** An item with a decision shows its whole record as Review Semantics' decision panel ([`review-semantics.md`](../../review-semantics.md), The inspectable decision node), the owner's, never the adapter's: the node's label and identifier head it (`.radial-insp-record-head`), so node and panel name one record, then the panel, `.review-record` on the separate surface `.surface-separate .surface-material-page .surface-attach-free .surface-elevation-flush .surface-perimeter` with `data-review` its paint role (Correction requested's `proposed`) and no `data-record-presentation`. It opens on its outcome label, `.review-record-outcome.doc-label.surface-bordered-label` holding the owner word, then Object, Actor, Scope and, where the record gives one, Condition, each label over the record's value in a field of its own (`data-record-field`). Its perimeter, bloom and outcome label are `review-semantics.css`'s and the surface treatments'; the pattern's stylesheet sets its layout and its fields' type and text roles, each label in the inspector's small uppercase mono in `--fg-3` and each value in `--fg-1`, and nothing else of it. Every word in it is the record's or the owner's; it holds no link or control and sits inside none, and nothing in the module writes to a record: selection reads it. Where the adapter's sections hold no `state` section, the owner draws it first, after the title, so an item with a decision is never shown without its record. An item with no decision recorded says No decision recorded, muted, with no swatch and no panel (`.radial-insp-state--none`); a container, the root and a record show no state. The panel is the one Review Semantics' rule C18 checks.
- **Announcements.** Without the adapter's `announce`, a target is announced by its header's title; under a keyed system, an item's owner word follows it where it has one (`<title>, Caution`, `<title>, Not yet testable`), and under Review State the decision it records (`<title>, recorded decision: Accepted`). An adapter's own message is announced as it is.
- **Placement.** A corner panel on a wide canvas; on a compact one a sheet across the top, collapsed to a pill until a selection, a record or its own toggle opens it, and an exclusive overlay. The canvas is compact on a narrow window, or a short one under a coarse pointer, and also, where the chrome module is listed, whenever its measured arrangement is compact: the inspector folds with the panels around the map, so a window whose caption and legend have folded gives the drawing the room a standing corner panel would take. The wide panel declares the right edge and keeps that lane at every size, because it grows with a selection with no refit. The collapsed pill declares the top edge with the right as its option, so the Fit reserves it above the drawing or beside it, whichever leaves the larger clear placement: in a tall window usually above, on a short landscape screen usually beside. The open sheet is an overlay and reserves nothing (Fit edge `none`); the live `report().covered` lists it while it lies over the drawing or its names, and an explicit Fit dismisses it there.
- **Opening and closing.** Entering compact folds a panel that is open only by default. A reader's inspection (a selection, a record, or the panel opened with its own toggle) stays open, as the sheet, unless another exclusive panel such as the facets drawer is open: a resize is not a reader opening the sheet, so it yields to that panel, as it does when that panel opens, and keeps the record and the selection. From the Fit the view takes the new arrangement's Fit and leaves it with the selected node beside the sheet; where the window turns the canvas compact before the chrome settles, the sheet takes the settled Fit again while it is as the resize left it. A size change that keeps the canvas compact, a phone turned, keeps the reading state the same way: a view the map made, from the Fit or around a node it centered (an arrival, a search result, a reference followed), is made again for the new size with the selected node beside the sheet, and a record with no placed mark keeps its view over the new size's Fit. A camera the reader has moved stays put, even where the sheet now covers the selected node. Opening the sheet never refits and never shrinks the drawing: the view leaves the Fit and the selected node is brought into the room beside the sheet, and so it is again whenever what the open sheet shows changes (another selection, a record, a reference followed, more rows) and when a search result or an arrival is centered on. A record has no placed mark of its own to bring in. Closing the sheet, or the arrangement turning back to the wide panel, returns to the Fit when the sheet was opened there and the camera is as it left it; otherwise the camera stays, unless that comes with a change of size, which makes a view the map made again (see Interaction, Fit). That includes the sheet's opening closing the panel that had folded the others (the facets drawer, on a short wide window): the arrangement turns wide and the wide panel returns to the Fit. Hover never opens it. On a wide canvas the reader's own toggle refits only at the Fit. The reader's own clearing of the selection collapses the sheet. Whenever the body is hidden, by the reader or by a resize, focus inside it first moves to the panel's disclosure, or stays on the panel where the view it showed is replaced first (the reader's Escape clearing the selection); focus anywhere else is left alone, and the view, selection and record stay.
- It offers the `inspector` service (`show(id)`, `openRecord(id, from?)`, `state()`), reports `state().inspector` (`view`, `target`, `origin`, `expanded`, `arrangement`) and emits `inspector`. A malformed section throws `radial inspector SECTION` when it is rendered.

## Facets and search

The `facets` module puts search and filters in a drawer behind a trigger in the bar.

```text
facets     { declared: [facet], search, name?, title?, close?, note?, reset?, families?: { items?, relations? },
             notOffered?: [{ title?, tag?, reason? }], announce?: { results?, group?, outside?, reset?, cleared? } }
facet      { id, title, family: items | relations, value(x) -> value | [values] | undefined, label?(value), note?,
             order?: 'count' | 'value' | [values] | comparator, swatch?, locked?: [values] }
             x is the declared node (items) or the assembled relation { key, from, to, plane, directed, id?, type?, note? }
search     { label?, placeholder?, text?(entry) -> string, prefix?: RegExp, tag?(entry), sub?(entry),
             limit? (40), labelMax? (88), foldQuotes?: boolean (false) }
             entry is { type: item | container | record, key, label, node (the declared object), depth?, count? }
```

**Search** covers every placed container, every placed item and every record. A query is normalized (lower case, compatibility decomposition, combining marks removed) and ranked: the exact identifier; an identifier prefix, for identifiers `prefix` names; the exact name; a name prefix; a word in the name; anywhere in the name; anywhere in the adapter's search `text`. Ties go to items, then containers by depth, then records; then the shorter name; then the identifier. Choosing a result opens a record's view (with the inspector module; without it, the record's name is announced), frames and selects a container, or selects and centers an item; a node a filter hides resets the filter first, and a node still hidden moves nothing. The input is a combobox: Down to the first result, Up from it back to the input, Enter chooses the first.

**Quotation marks.** Set `adapter.facets.search.foldQuotes` to `true` to match `‘` and `’` as `'`, and `“` and `”` as `"`. The drawer and the facets service’s `search` and `query` methods apply this to the query, indexed names and adapter search text before ranking and limiting results. The input, source data and displayed names keep their punctuation. Exact identifier and identifier prefix matches always distinguish these marks. With the option omitted or `false`, name and text matches distinguish them too.

**Facets** are the adapter's dimensions over one of two families: `items` (which items are members) or `relations` (which relations between members are drawn). Values are OR'd within a facet and AND'd across facets; a facet with nothing chosen is inactive. Every option shows its count over the whole data; a `locked` value is listed and cannot be chosen; a note's `{present}` and `{total}` are the items that carry the facet and all items.

**A swatch facet under a keyed system is strict.** Its values are the system's roles and its option labels are the owner words: Favorable, Caution and Adverse under Criterion Assessment; Supported, Partially supported, Weakened, Contradicted, Unresolved and Not yet testable under Evidence State, where not yet testable is its own option, with its hollow swatch; Proposed, Correction requested, Open question, Accepted and Declined under Review State, where Correction requested is its own option, its swatch Proposed's magenta. A role that asserts nothing, `unassessed`, `unrecorded` or `none`, is dropped, so it offers no option and counts toward no option. On the `items` family its counts are the roles' own: each item's values that assert must be exactly the role the system reads for that item (`roleOf`), where the role asserts, and none where it does not, so an owner word never counts an item the data gives another role; a value that asserts nothing is dropped as above and never compared; else the mount fails `radial mount HOOK_MISSING: facets.declared[<i>]: item "<id>" takes <"<value>" | nothing> here, not its role, "<role>": a swatch facet under <Criterion Assessment | Evidence State | Review State> must count each item by its role`, naming the first such item in the layout's order and, where the facet gives it several values, each in quotes; where the values that assert are its role alone, more than once, it fails `radial mount HOOK_MISSING: facets.declared[<i>]: item "<id>" takes "<role>" twice or more here: a swatch facet under <Criterion Assessment | Evidence State | Review State> must count each item by its role, never twice`. This holds Criterion Assessment's facets too, but only an adapter whose facet contradicts the data is refused. A `label` on such a facet fails `radial mount HOOK_MISSING: facets.declared[<i>]: a swatch facet under <Criterion Assessment | Evidence State | Review State> takes the owner words, not a label`, and a value that is not one of the system's roles fails `radial mount HOOK_MISSING: facets.declared[<i>]: "<value>" is not <a Criterion Assessment | an Evidence State | a Review State> role`, before the comparison with the item's role, all at mount. A facet without a swatch, and every facet of a Spectral State instance, is unchanged.

**Membership.** A filter never moves a mark and never changes the tier. Non-members, their limbs and the relations that lose an end are hidden (`is-out`); a container is a member while any member item lies under it, and the root always is. A container's count line reads its members of its total (`labels.countFiltered`), and a tier's `minLeaves` counts its members, so a container a filter thins below that minimum is not named at that tier. A selection the filter hides is cleared; an open record view stays. A change of filter refits to the members, and a Fit with no member item frames the whole layout, never the root alone. The census (in the drawer, `text.census`), the HUD readout (`text.filtered`) and the trigger report it; `text.noMatch` takes `{items}`, `{records}`, `{objects}`, `{entries}` and `{depth1}`, `{depth2}`, ….

**The drawer** opens focused on the search and closes with focus on its trigger. Its search field is the shared text input (`surface-input.css`) at the compact density in the query role, with the shared attention edge; the pattern sets its width and nothing else. While open it reserves the left edge for the Fit and is bounded above the control area; opening or closing it refits only at the Fit. Escape peels, with the engine's layers: the search text, then (the record view, the selection), then the filters, then the drawer.

It offers the `facets` service (`reset`, `search`, `set(id, values)`, `census`, `open`, `query`, `activate`), reports `state().facets` and emits `facets`. Without the module, `setMembership(leaves, relations)` on the instance sets a membership directly.

## Export

The `export` module draws two plates of the map as PNG: a **page plate** (the figure with a header, a legend column, the caption and up to four plate lines) and a **diagram plate** (the figure alone, at the natural aspect of the layout bounds, with no chrome). A plate is an SVG built from the drawn world in its neutral state (no selection, no record context and no linked frame, every member, drawn-always relations on, drawn-on-selection relations off), the plate's own Fit, and the label solver at a fixed tier; it is then rasterized. A plate never reads or changes the reader's view, selection, preview, focus, membership, open panels or label deferral, and the same page state gives the same SVG, byte for byte.

**A Review State instance exports nothing.** A decision mark without its object, actor and scope would show a decision that is not a whole record, so its mount refuses the `export` module, whatever its section and whether or not its file is loaded (`RECORD_WHOLE`, Mounting, A whole record); it has no export control and no `export` service. What follows holds for Criterion Assessment and Evidence State.

**A keyed instance exports the page plate only, with its key.** Its key is part of reading its color, so at mount a `diagram` profile fails `radial mount HOOK_MISSING: export.profiles.diagram is refused: <a Criterion Assessment | an Evidence State> instance exports the page plate with its key`, and a page profile with `legend: false` fails `radial mount HOOK_MISSING: export.profiles.page.legend cannot be off: <a Criterion Assessment | an Evidence State> instance exports its key`. At the click, a page plate whose legend model carries no `declarations` list is refused with the reason `key missing`; an empty list, from a keyed system that declares none, draws the key without declarations. The plate's tokens are the five base tokens (`--fg-1`, `--fg-2`, `--fg-3`, `--bg-from`, `--bg-to`) and the system's role tokens, the three `--assessment-*` or the six `--evidence-*`; no `--state-*` token appears in it. Under Criterion Assessment its legend column draws the three owner words, then the heading `Criterion Assessment` and each declaration's label above its value. Under Evidence State it draws the six owner words, each with its meaning, not yet testable's swatch a dashed circle with no fill and its row a 2px dashed rail in its lavender-gray at the column's left edge, beside the swatch and the words, as the live key's row carries, then the heading `Evidence State`, the claim, scope and basis, each label above its value, and the owner note; the plate's not-yet-testable marks keep `radial-mark--hollow` and the rule the live drawing gives them, read with the hollow floor held at 1, so the plate draws its marks at their world size: no fill and a dashed edge at the plate's own scale, whatever the reader's zoom.

```text
export     { filenameBase: [a-z0-9-]+, profiles: { page?, diagram? }, plateLines?, mark?, fonts?, header?, shapeKey? }
profile    true | { size? [w, h] (page; 3840 x 2880) | longEdge? (diagram; 3840), scale? (2), detail? (a tier index; 1),
                    legend?, caption?, lines? (page; each true) }
plateLines function (counts) returning at most four strings; counts { items, records, containers: { depth: n },
           relations: { plane: n }, tier }
mark       'none' (the default) | 'required': the theme-visible mark slot's image or text; required and absent fails
fonts      'carrier' (the default: window.DSA_EMBEDDED_FONTS) | { sans: url, mono: url }
header     { title? (the root's label), subtitle?, stamp?, canonical? }
shapeKey   [[shape, name], ...]: the page plate's shape group, in place of one row per declared kind
```

**Controls and API.** One button per declared profile, `PNG page` and `PNG diagram`, renders into `[data-radial-slot="export"]`, else `[data-radial-slot="actions"]`, else nowhere; a keyed instance has the `PNG page` button only. The module offers `run(profile, { download })` as the `export` service; it resolves `{ ok, profile, theme, width, height, filename, svg, bytes, labels, blob }` and rejects with an error whose `reason` is brief. `state().export` is `{ busy, last, failure }`, and each run emits `export` with its cause. Filenames are `<base>-page-<w>x<h>-<theme>.png` and `<base>-diagram-<theme>.png`; the theme is resolved at the click.

**Styles are read, not restated.** The plate's one `<style>` carries the faces under export-only family names (after a positive control: each must measure unlike a family that does not exist), the theme tokens resolved at the click, and one rule per element signature the plate draws, written from the computed style of a probe of that signature in the live drawing. **Everything a plate takes from the page is one snapshot read at the click**, before the first wait (the tokens, the drawn world, the names, every computed style, the mark, the legend model, the caption, the plate lines), so a theme change while the fonts load reaches neither the plate nor its filename, and the page keeps the reader's new theme. The legend column draws the legend's own model, a plane's or kind's note under its label.

**Fails closed.** A missing font carrier, a font fetch that fails, a font that does not apply, a theme token that does not resolve, plate lines that are not strings, a required mark not displayed, a mark image that cannot be read or lies outside the plate, a chrome text outside the plate, overlapping chrome blocks, a name outside its label area, an element whose style was not read at the click, or a raster that fails aborts the export with a brief reason. The clicked control reads `export failed` for five seconds, with the reason in its title and accessible name. Registered faces and offscreen nodes never outlive a run.

## Theme

The `theme` module gives the reader a control over the document theme, for the one instance whose adapter declares `theme: 'own'` (a second is `THEME_OWNER_CONFLICT`). The control, in the `actions` slot, cycles auto, light and dark: auto removes `data-theme` from the document root, so the tokens follow the operating system; light and dark set it. Nothing is stored. The control names the state in force, and a change is announced. Its words (theme, auto, light, dark) are the owner's. Destroying the instance restores the attribute the document had. An instance that lists the module without owning the theme renders nothing.

## Data contract

JSON-compatible data, validated at mount. Every key set is closed: an unknown key is `UNKNOWN_FIELD`, except inside `data`, which is the consumer's opaque record.

```text
root      { id, label }
nodes     [ { id, label, parent?, container?, kind?, state?, data? } ]   placed; no parent = under the root
records   [ { id, label, kind?, state?, data? } ]                        undrawn
planes    [ { id, label, drawn, directed } ]       drawn: always | selection | never
states    [ { role, label, meaning } ]             role: one of the seven Spectral State roles
kinds     [ { id, label, shape } ]                 shape: circle · square · diamond · hex · tri · ring
edges     [ { id?, from, to, plane, type?, note? } ]
options   { emptyContainers? }                     show (default) | hide
semantic  { system } | { system, criterion, direction, scope, basis, rule } | { system, claim, scope, basis }
          | { system, subject }                    the one declared semantic system: spectral-state, the same as
                                                   absent | criterion-assessment, with all five | evidence-state,
                                                   with all three | review-state, with its one (Semantic system)
```

Under Criterion Assessment the key sets change: the top level takes no `states`, a node takes `assessment` where a Spectral State node takes `state`, and a record takes neither:

```text
nodes     [ { id, label, parent?, container?, kind?, assessment?, data? } ]   assessment: on every leaf, on no container
records   [ { id, label, kind?, data? } ]                                     undrawn; never assessed
```

Under Evidence State likewise: the top level takes no `states`, a node takes `evidence` where a Spectral State node takes `state`, and a record takes neither:

```text
nodes     [ { id, label, parent?, container?, kind?, evidence?, data? } ]     evidence: on every leaf, on no container
records   [ { id, label, kind?, data? } ]                                     undrawn; never given evidence
```

Under Review State likewise: the top level takes no `states`, a node takes `review` where a Spectral State node takes `state`, and a record takes neither. A review is a record of its own, its key set closed:

```text
nodes     [ { id, label, parent?, container?, kind?, review?, data? } ]       review: on every leaf, on no container
records   [ { id, label, kind?, data? } ]                                     undrawn; never given a review
review    { outcome, object, actor, scope, condition? } | { outcome: 'none' }
                                                   outcome: proposed · correction-requested · open · accepted ·
                                                   declined, with the whole record; none, with nothing else
```

**States.** A declared role is one of Spectral State's seven: `earned`, `partial`, `held`, `deflated`, `structural`, `proposed` and `neutral` (no asserted state, drawn as the wash). Spectral State v2.0 retired `external`: owned elsewhere is provenance, not a state, so a declared role or a node's state that names it fails `STATE_ROLE` or `NODE_STATE` with a message that says so, before anything is drawn. There is no alias. A consumer migrates each use by what it meant before it mounts: an outside-owned element takes the state it asserts, or `neutral`, and keeps its provenance in its `data` and the inspector; a proposal takes `proposed`; an admitted but unclassified record takes `neutral` and keeps its classification as data, as the reference specimen does. Never take structural from the violet the retired role used to paint. A facet that shows a value other than a state takes no swatch.

**Semantic system.** An instance declares one semantic system, in the top-level `semantic` key, and its color encodes that system only; nothing falls back from one system to another. Absent, or `{ system: 'spectral-state' }` with no other key, the instance is Spectral State, read from `states` and each node's and record's `state` as above. `{ system: 'criterion-assessment', criterion, direction, scope, basis, rule }` declares Criterion Assessment ([`criterion-assessment.md`](../../criterion-assessment.md)): the criterion judged against, the direction that serves it, the scope assessed, the basis of the assignments and the rule that assigns them, each a non-empty string, which the key and the page plate draw. Under it, every leaf declares `assessment`, one of `favorable`, `caution`, `adverse` and `unassessed`; a container, one with children or declared `container: true`, takes none, and neither does an undrawn record; `states`, a node's or record's `state` and the root's `assessment` are `UNKNOWN_FIELD`. Nothing is inferred or aggregated: a container's color never summarizes its leaves. Explicit assignment on every leaf, `unassessed` included, and on leaves only, is this pattern's product choice, as is a strict swatch facet that offers no unassessed option (Facets and search); neither is deduced from the profile's own contract, which leaves to the consuming author which nodes a figure assesses. The criterion, its declarations and every assignment are the consumer's. `{ system: 'evidence-state', claim, scope, basis }` declares Evidence State ([`evidence-state.md`](../../evidence-state.md)): the claim each assessed item makes, the scope the evidence covers and the basis of the assignments, each a non-empty string with a letter or a number in it, which the key, the inspector and the page plate draw: a value of spaces or punctuation alone names nothing and is refused, as Review Semantics' rule C18 refuses such words in a record. Under it, every leaf declares `evidence`, one of the owner's six roles, `supported`, `partially-supported`, `weakened`, `contradicted`, `unresolved` and `not-yet-testable`, or `unrecorded`, no evidence recorded; a container and an undrawn record take none; `states`, a node's or record's `state`, a node's `assessment` and the root's `evidence` are `UNKNOWN_FIELD`, and so is `evidence` under the other three systems. Nothing is inferred: a leaf with no evidence is refused, never read as `unrecorded`, and `unrecorded` is never `not-yet-testable`. The six words and meanings are the owner's, verbatim from [`evidence-state.md`](../../evidence-state.md), never the data's (`R.contract.EVIDENCE_ROLES` lists the seven, frozen). Each leaf's evidence is kept as it was validated, a copy the resolver reads, so a later change to the data neither redraws a mark nor sets it apart from its inspector and its announcement; the owner never writes to the data. The claim, its scope and basis and every assignment are the consumer's. `{ system: 'review-state', subject }` declares Review State ([`review-semantics.md`](../../review-semantics.md)): the subject the decisions concern, a non-empty string with a letter or a number in it, which the key draws. Under it, every leaf declares `review`, a plain object whose `outcome` is one of five, `proposed`, `correction-requested`, `open`, `accepted` and `declined`, or `none`, no decision recorded: the owner's proposed, open, accepted and declined roles, with Correction requested, a word of the owner's proposed role, keyed apart, as the owner admits for an inspectable decision node ([`review-semantics.md`](../../review-semantics.md), The inspectable decision node). Every outcome but `none` is a whole record: `object`, what it concerns, `actor`, who decided or decides, and `scope`, each a non-empty string with a letter or a number in it, and `condition`, such a string where it is material, so the inspector's panel never shows a field of spaces or punctuation alone, which C18 would refuse; `none` names nothing else, since no decision recorded draws no record. A container and an undrawn record take none; `states`, a node's or record's `state`, a node's `assessment` or `evidence` and the root's `review` are `UNKNOWN_FIELD`, and so is `review` under the other three systems. Nothing is inferred: a leaf with no review is refused, never read as `none`. The five words are the owner's, Proposed, Correction requested, Open question, Accepted and Declined, never the data's; Correction requested shares Proposed's paint, and its record panel the owner's `data-review="proposed"`, never its word (`R.contract.REVIEW_ROLES` lists the six, frozen). Each record is kept as it was validated, a frozen copy the resolver reads, so a later change to the data neither redraws a mark nor rewrites the record the inspector shows, and the owner never writes to the data. The subject, every record and its values are the consumer's: the display reports a decision and confers no authority. The messages, each after `radial contract <CODE>: `, show an identifier or any other string in JSON quotes, shortened past 40 characters:

```text
SEMANTIC_SYSTEM        semantic must be a plain object when present, got <value>
                       semantic.system must be one of spectral-state, criterion-assessment, evidence-state,
                         review-state, got <value>
UNKNOWN_FIELD          semantic: <key>, for a key outside the declared system's set; under Criterion Assessment
                       also contract: states, nodes[<i>]: state, records[<i>]: state and root: assessment; under
                       Evidence State also contract: states, nodes[<i>]: state, nodes[<i>]: assessment,
                       records[<i>]: state and root: evidence; under Review State also contract: states,
                       nodes[<i>]: state, nodes[<i>]: assessment, nodes[<i>]: evidence, records[<i>]: state,
                       root: review, and <id>.review: <key> for a key outside a review's set
SEMANTIC_DECLARATION   semantic.<field> must be a non-empty string, got <value>
                       semantic.<field> must be a string with a letter or a number in it, got <value>
                         (Evidence State's claim, scope and basis and Review State's subject; Criterion
                         Assessment's five are held to a non-empty string only)
NODE_ASSIGNMENT        <id>: every leaf declares its assessment, one of favorable, caution, adverse, unassessed
                       <id>: assessment <value> is not one of favorable, caution, adverse, unassessed
                       <id>: every leaf declares its evidence, one of supported, partially-supported, weakened,
                         contradicted, unresolved, not-yet-testable, unrecorded
                       <id>: evidence <value> is not one of supported, partially-supported, weakened,
                         contradicted, unresolved, not-yet-testable, unrecorded
                       <id>: every leaf declares its review, a record whose outcome is one of proposed,
                         correction-requested, open, accepted, declined, none
                       <id>: review must be a plain object, got <value>
                       <id>: review.outcome <value> is not one of proposed, correction-requested, open,
                         accepted, declined, none
REVIEW_RECORD          <id>: review.<object | actor | scope> must be a non-empty string, got <value>
                       <id>: review.<object | actor | scope> must be a string with a letter or a number
                         in it, got <value>
                       <id>: review.condition must be a non-empty string when present, got <value>
                       <id>: review.condition must be a string with a letter or a number in it, got <value>
                       <id>: no decision recorded draws no record, so its review names no <field, ...>
ASSIGNMENT_SCOPE       <id> is a container: only a leaf takes an assessment
                       <id> is an undrawn record: only a leaf takes an assessment
                       <id> is a container: only a leaf takes evidence
                       <id> is an undrawn record: only a leaf takes evidence
                       <id> is a container: only a leaf takes a review
                       <id> is an undrawn record: only a leaf takes a review
```

**Types, and absence.** `id`, `label`, `meaning` and the ends of an edge are non-empty strings. `container` and `directed` are booleans. `type` and `note` are strings when present, and, as free text, may be empty. Lists are arrays without holes (`NOT_AN_ARRAY`), objects are plain objects (`NOT_AN_OBJECT`). An optional field is absent only when its key is missing or its value is `undefined`. `null`, `false` or an object is never read as "use the default", and neither is an empty string in a field that must be non-empty: each is a named error. `data` must be a JSON value (plain objects, arrays, strings, finite numbers, booleans, `null`, no cycle), and it is checked (`DATA_NOT_JSON`).

**Containment.** A node's `parent` names another placed node, or the root when absent. A node with children is a container; `container: true` declares a container that may be empty, and `container: false` with children is `CONTAINER_CONFLICT`. Depth may differ between branches; a container may hold containers and leaves together, and the root may hold leaves directly. A declared empty container is shown under `show`, and hidden and reported under `hide`.

**Identity.** Identifiers are opaque strings in one namespace across the root, nodes and records, held in Maps, so any string is valid, `__proto__` included. Declaring one twice is `DUPLICATE_ID`; two edges with one declared id is `DUPLICATE_EDGE_ID`. The owner derives no identifier from another.

**Relations and records.** An edge between placed nodes is a relation, drawn by its plane's policy: with nothing selected or previewed, every `always` relation shows and no `selection` relation does; while one node is shown, its relations of both drawn planes show and every other relation is hidden; a `never` relation is not drawn. The node shown is the selected one, except that a hovered or focused chooser item is shown in place of any selection while the chooser is open; a hovered mark is previewed only while nothing is selected and no record context holds (Inspector), and only when it is the one mark under the pointer. Relations are created in the nothing-selected state, so it holds in the first rendered frame; on a deep-link arrival the arriving node is then selected, and with motion not reduced the other relations fade out over the motion duration. An edge touching an undrawn record is a link in both views, the placed node's and the record's, which hold the same edge object (identity, plane, direction, type, note). An edge between two records is kept for both records' views and never drawn.

**References are reported, not dropped.** Each report keeps the edge's own reference information (`index`, `id`, `from`, `to`, `plane`, `type`):

```text
unresolved    an endpoint is not a declared identifier                     + missing (and
                                                                           unsupportedEnds when
                                                                           the other is the root)
unsupported   an endpoint is the framing root, or the edge is a self-loop  + reason, ends
hiddenRefs    an endpoint is a container hidden by policy                  + hidden
```

The framing root is a known identifier but not a supported relation endpoint in this version, so an edge to it is `unsupported`, never `unresolved`.

**Tested limits.** Depth 6 below the root and 2,500 placed nodes. One step past either fails closed with `DEPTH_LIMIT` or `CAPACITY_LIMIT`. These are enforced input bounds, the extent the owner tests exercise. They are not a capacity or legibility guarantee.

## Layout grammar

**Invariants**, not configurable: the root at the center and the first unit at 12 o'clock, proceeding clockwise; every node's bearing inside its parent's wedge and sibling wedges disjoint; radius growing with containment depth; a container's leaves fanned in rows beyond it, as one unit placed where the first leaf stands among its siblings. Sibling order is the order of declaration.

**Defaults**, fixed values: ring radii 250 · 610 · 800, then +190 per tier; a 96 stagger between alternate containers below depth 1; the root shares its circle by the square root of each unit's leaf count; a container below the root that holds containers shares its wedge after a 6% inset on each side; a container holding only leaves fans them across 90% of its own wedge with no inset, and a leaf unit inside a mixed container across 90% of its share; fan rows of max(3, ⌈√(1.9 n)⌉), 34 apart; mark radii 44 root · 76 depth-1 container · 15 deeper container · 5.2 leaf.

**Settings**, `adapter.layout`, a closed set (`LAYOUT_OPTION` on an unknown key or a bad value):

```text
allocation  weighted   a container below the root shares its wedge by the square root of each
                       unit's leaf count (the default)
            equal      equal shares, for a consumer whose accepted geometry was built that way
itemMax     a positive-integer character cap on leaf names; it never splits a surrogate pair
```

Weighted sharing relieves the crowding equal sharing builds in deep, dense subtrees; it makes no difference to shallow or flat data. A consumer whose accepted geometry uses equal shares declares `allocation: 'equal'`.

## Labels and level of detail

Names live in screen space, outside the zoom transform, constant in size. The root's and containers' names are upright callouts, separated from one another, pulled off the reserved side lanes and ellipsized to the room that is left. Leaf names read along their own radius; they are not pulled off chrome, and the Fit's checks cover callouts only.

**Tiers** (`adapter.labels.tiers`), each `{ k, name, containers, leaves, ids, minLeaves?, defer? }`. From zoom `k` up, a tier names containers to depth `containers` (or `'all'`), leaves when `leaves`, and, when `ids`, each leaf's identifier on a second line, unless the identifier equals the leaf's name, which the line would only repeat. A container at a depth listed in `minLeaves` is named only with at least that many leaves. The defaults:

```text
k 0     overview      containers to depth 2; a depth-2 container only with 16 or more leaves
k 0.58  containers    every container
k 1.05  items         every container and leaf
k 2.30  identifiers   every container and leaf, with leaf identifiers that differ from their names
```

**Count lines** (`adapter.labels.count`) map a depth, or `'*'`, to a template with a `{count}` slot; the default is `'{count}'` at every depth. While a membership is in force, `adapter.labels.countFiltered` gives them instead, with `{count}` the members and `{total}` the whole; a depth it leaves out reads `'{count} / {total}'`.

**Crowding away from the Fit** (`adapter.labels.crowding`):

```text
yield   (the default) a name yields while its mark is off the canvas; a callout below depth 1
        yields where it would overprint one already kept (shallower first, then larger); a leaf
        name yields where it would cross a kept callout or an inner leaf name on its own ray.
        The root's and the depth-1 names never yield this way. A yielded name returns as zoom
        or panning separates it
keep    every name the tier calls for is placed and clamped into the canvas; names are thinned
        only by the Fit's population. It is for a consumer whose accepted presentation was built
        that way
```

**The Fit's population.** At a whole-map Fit, where names would sit under reserved chrome, outside the canvas or over one another, the Fit leaves some to the next tier: count lines before names; the depth-1 names and the root's name only as whole tiers, never one of several; deeper names kept largest first only while every kept name still stands clear. The deferral holds through pan and zoom, rests at other tiers, and ends at the next Fit. A tier with `defer: false` is never thinned this way. Level of detail never removes a node.

**One solver, any target.** `DIAGRAM_RADIAL.labels.solve` is pure: the screen calls it with the reader's view, tier and deferral, and another target can call it at its own size and tier without touching the reader's state. A target that draws frames around its marks passes `clearance(node)`, each leaf's frame reach plus half its line, in screen pixels from the node's center, and the leaf's name starts 2px past it; the engine and the export plates both do. Without it the solver clears the mark's reach and a fixed 12px, which keeps a name off its mark but does not follow a frame drawn at the target's zoom.

## Interaction

**Pointer and touch** (`diagrams-pointer.js`): one pointer pans past a tap slop (4px for a mouse, 12px for a finger or pen); two pinch about their centroid; a moved gesture swallows the click that follows it, so a pan never selects; the drawing refuses native text selection, so a drag across it selects none of its names, while the panels beside it keep their selectable text; the wheel zooms one step about the pointer, and a horizontal scroll does not zoom. The zoom range runs from the whole-map Fit's scale (or 0.24, whichever is smaller) up to 14.

**Overlapping marks.** Marks are drawn in world space and scale with the camera, so two marks that overlap overlap at every zoom, and deferring their names fixes nothing. The engine therefore resolves every click by its own hit test over every visible mark:

```text
one mark under the point            selects it
several marks under the point,      a chooser lists them, nearest first; each item names the
or several near it and none under     mark and its parent
one mark near the point             selects it
nothing there                       clears the selection; with nothing selected, emits empty,
                                    on which the inspector closes an open record view
```

Under means inside the mark's drawn shape (circle, ring, rounded square, pill, diamond, hexagon, triangle); near is within 4px of it for a mouse and 10px for touch. The chooser always lists every mark under the point, because zoom cannot separate marks that overlap; it adds near marks up to 8 entries in all, and offers "zoom in here" for the rest, which do separate with zoom. Under a keyed system an item's line under its name reads its parent and its owner word, `<parent> · Caution`, `<parent> · Not yet testable` or `<parent> · Correction requested`, beside its role's swatch, not yet testable's the round dashed edge; an unassessed or unrecorded item's, or one with no decision recorded, names its parent only. It is operable by pointer and by keys (Up and Down move, Enter chooses, Escape closes); hovering or focusing an item previews its mark. It closes when focus leaves it, and on a pan, zoom, pinch, resize or keyboard move, since its list belongs to the point it was opened at. A press on one of its buttons keeps focus where it is, so the chooser stays open for the click or tap that chooses; where a pressed button takes no focus, as in WebKit, the press would otherwise move focus out of the chooser and close it first. A selected or focused mark is drawn again above its neighbors, and the keyboard focus is a ring drawn at screen size, so a small or overlapped mark is still found.

**The core keyboard path**, owned by the engine and independent of any search module:

```text
Tab          reaches the figure; the focus resumes where it was, else at the selection or the root
Left, Right  the previous or next sibling in the order the layout places them, wrapping:
             clockwise unit by unit, and a multi-row fan row by row
Down, Up     the first child; the parent
Enter, Space selects the focused node; on a selected container, frames it
Escape       peels one layer: the chooser, then the selection
```

Every move is announced in the live region from the announcement templates (the owner's defaults, or the adapter's overrides), with the node's position among its siblings. Under a keyed system the owner appends a node's word after the template, whichever template is in force: a selection reads `<label> selected, Caution` or `<label> selected, Not yet testable` with the default template, a focus its position and the word, and the message on reaching the figure adds the focused node's word, where it has one, and then, as a sentence of its own, the system and its first declaration: `Color is Criterion Assessment: <criterion>.`, `Color is Evidence State: <claim>.` or `Color is Review State: <subject>.` Under Review State the word is the decision the node records, `recorded decision: Accepted`, and a selection is read, never announced as an act: with the default template a node with a decision is announced `<label>, recorded decision: Accepted`, with no word of selecting, while an adapter's own `select` template is kept, the decision after it. An unassessed or unrecorded node, one with no decision recorded, a container and the root add no word.

**Fit.** The HUD's Fit, or `fit('explicit')`, fits the whole map, dismisses any open overlay that covers the drawing or its names, and fits again with cause `explicit`. A resize refits at the Fit. Away from the Fit, the view keeps what made it. A camera the reader or the page has moved (a pan, a pinch, the wheel, a zoom control or `zoom()`, a keyboard move or `focus()` that pans) stays where it is, and on a touch screen a change of height alone holds its center. A view the map made itself (the Fit with a panel open over it, a framed group, or a node centered by an arrival, a search result or a reference followed) is made again for the new size once every module has arranged its chrome for it: the Fit or the frame again, or the node brought back into view at its zoom, the selection taking its place. The engine then emits `placed`, and a module with a panel open over the drawing puts the selection beside it. A size change is measured against the size the last placement was made for: a layout that settles to the size a view was just made for moves nothing, and one that settles to another size makes a view the map made again rather than shifting it. A completed webfont load re-measures every name and refits at the Fit.

**Deep-link arrival** (`adapter.arrival: { hash: true }`): `#node=<encodeURIComponent(id)>` selects and centers that node on load and on every later hash change. An unknown identifier is ignored and reported. At most one instance per document owns arrival (`ARRIVAL_OWNER_CONFLICT`).

## Adapter

```text
layout     { allocation?, itemMax? }                        closed (Layout grammar)
labels     { tiers?, count?, countFiltered?, crowding? }    closed (Labels)
text       { controls?, announce?, idle?, census?, filtered?, noMatch? }   domain words; overrides of the owner's defaults
legend     { headings: { state, line, shape }, bound?, notes?: { planes?, kinds? }, shapes? }
                                                            with the legend module: a note under a plane or a kind (by
                                                            id), and `shapes`, one line of text in place of the kind rows
                                                            (and their notes) in the live legend; the plate draws kinds
arrival    { hash: boolean }
theme      'host' (default) | 'own'                         'own' needs the theme module
chrome     { panels: [{ slot: caption | legend, trigger }] }  with the chrome module: the panels it
                                                            coordinates, in trigger order, and each trigger's word
inspector · facets · export                                 with their modules (Inspector, Facets and search, Export)
```

**Text.** The owner ships default control labels (`zoomIn`, `zoomOut`, `fit`, `close`, `choose`, `zoomHere`, `more`) and announcement templates (`focus`, `focusRoot`, `select`, `clear`, `frame`, `choose`, `leaf`, `top`, `start`); `text.controls` and `text.announce` override any of them. Templates take `{label}`, `{index}`, `{total}`, `{parent}`, `{depth}` and `{count}`. `text.idle` is the selection readout's text when nothing is selected. Every string is rendered as text, never as markup.

**The legend.** The legend module draws the declared system's key rows under `headings.state`, then the planes under `headings.line` and the kinds under `headings.shape`, and offers its model as the `legend` service, which the page plate draws. Under Criterion Assessment the key rows are the three owner words, Favorable, Caution and Adverse, with no meaning line and no row for unassessed; a heading `Criterion Assessment`, the owner's, follows them, then one row per declaration (`.radial-legend-row.radial-legend-decl`), its label (`Criterion`, `Direction`, `Scope`, `Basis`, `Rule`) above its value. Under Evidence State the key rows are the six owner words, Supported, Partially supported, Weakened, Contradicted, Unresolved and Not yet testable, each with the owner's meaning as its second line, not yet testable's swatch the round dashed edge and its row (`.radial-legend-row--hollow`) a 2px dashed left rail in its lavender-gray, `var(--st)` of the role, the rail its inspector section carries, so the key every Evidence State instance must show holds not yet testable's whole contract, the color, the dashed rail, the hollow marker and the visible word; there is no row for unrecorded; the heading `Evidence State` follows them, then the claim, scope and basis as declaration rows, then the owner's note (`.radial-legend-note`): A gray mark records no evidence. Not yet testable is drawn hollow and dashed, never filled. Under Review State the key rows are the five owner words, Proposed, Correction requested, Open question, Accepted and Declined, with no meaning line, Correction requested's swatch Proposed's magenta, and no row for none; the heading `Review State` follows them, then the subject as a declaration row, then the owner's note: A gray mark has no decision recorded. Selecting a mark opens its record; it changes nothing. Its model then also carries `system`, the system's title, and `declarations`, `[{ field, label, value }]`, and `note` where the system has one. A Spectral State instance's legend and model are unchanged.

**A section for a module the instance does not list** is reported (`report().ignoredAdapterSections`) and ignored.

## Instance API

```text
on(type, fn) -> off       select · preview · focus · fit · placed · arrival · arrangement · membership · inspector ·
                          facets · export · theme · obstacle · empty · destroy; empty is a click or tap on empty
                          canvas with nothing selected; each event carries
                          its cause (load, resize, font, reader, explicit, frame for a framed
                          container's fit, module; system for a theme the operating system changed) and,
                          for a selection, how it arrived (pointer, keyboard, chooser, api, arrival,
                          inspector, search); an arrival's cause is load, or reader for a later hash change;
                          placed, a view the map made again for a new size, carries its basis (fit, frame,
                          node) and the node it keeps in view
select(id | null)         focus(id)          frame(id)          fit(cause?)          zoom(factor)
view()                    { k, x, y, atFit, fitCause, manual }; manual: the camera was last moved by the
                          reader or the page (a pan, a pinch, the wheel, a zoom control or zoom(), a keyboard
                          move or focus() that pans) rather than placed by the map
state()                   { view, selection: { locked, preview, focus }, recordContext: null | { linked: [shown ids] },
                          lod: { tier, deferred }, overlays, membership },
                          and each listed module's state under its name: chrome { arrangement, open, offered,
                          setAside }, inspector, facets, export, theme
service(name)             what a module offers the page: inspector, facets, export, legend; null after destroy
setMembership(leaves, relations)   a membership without the facets module: a Set of item ids and a Set of relation
                          keys (a relation's key is its index in the data's edges, model.relations[i].key), or null
report()                  { fit, covered, unresolved, unsupported, hiddenRefs, hidden, undrawnRelations,
                            obscuredHeads, ignoredAdapterSections, arrival, modules }; obscuredHeads lists
                            { key, from, to, plane } for each directed relation into a filled or hollow
                            mark whose head has no visible place, as drawn at mount
labels()                  the current label placement
model                     the assembled model; model.system is the declared semantic system (below)
project(id) · hits(x, y) · tap(x, y)    stage coordinates; tap() is the click's own resolution:
                          { action: select, id } · { action: choose, ids, shown } · { action: clear }
destroy()                 removes every listener, observer and element the instance made and
                          restores every attribute and text it changed; the host is left as it was
```

**The Fit report** (`report().fit`) is instance-owned: the helper's drawing clearance and, on top of it, the names under reserved chrome (`labelsUnder`), outside the canvas (`labelsOutside`), overprinting another (`overprinted`), the count lines whose letters meet a name (`obscured`), the open overlays covering the drawing (`covered`), what the population deferred and what yielded (`deferred`: `root`, `top`, `deeper`, `counts`, `offscreen`, `yielded`), the tier, the cause, whether the Fit reserved the declared optional edges (`option`), and `clear` when all of them are clear. It is the Fit as it was made: `report().covered` lists, live, the open overlays that lie over the drawing or its names now, so an overlay opened after the Fit (the inspector's sheet, a compact panel) is reported where the last Fit could not have seen it.

**The semantic system** (`model.system`, also on `DIAGRAM_RADIAL.contract.assemble(data).system`) is the one resolver every module reads a role's paint, treatment, word, key rows and export tokens through, so no module builds a token name or decides how a role draws on its own. It is frozen. Its members, for Spectral State · for Criterion Assessment · for Evidence State · for Review State:

```text
name, title      spectral-state, Spectral State · criterion-assessment, Criterion Assessment · evidence-state,
                 Evidence State · review-state, Review State
roles            the declared states' roles, in order · favorable, caution, adverse, unassessed · supported,
                 partially-supported, weakened, contradicted, unresolved, not-yet-testable, unrecorded ·
                 proposed, correction-requested, open, accepted, declined, none
keyed            false · true: drawn and exported with its key and declarations · true · true: drawn with its
                 key and subject, and exported never
declarations     null · five { field, label, value }: criterion, direction, scope, basis, rule · three: claim,
                 scope, basis · one: subject
none             neutral · unassessed · unrecorded · none: the role that asserts nothing
rows             the key's rows { role, label, meaning }: each declared state · the three owner words, meaning
                 null · the six owner words, each with the owner's meaning · the five owner words, meaning null
tokenNames       --state-neutral, then each declared role's --state-<role> · the three --assessment-* tokens · the
                 six --evidence-* tokens · --review-proposed, --review-open, --review-accepted, --review-declined
sheet            the stylesheet a TOKENS refusal names: null, never refused for its tokens · the Criterion
                 Assessment stylesheet · the Evidence State stylesheet · review-semantics.css, which defines
                 the --review-* tokens
roleOf(x)        a node's or record's role: its state, else neutral · its assessment, else unassessed · its
                 evidence as validated, else unrecorded · its review's outcome as validated, else none
asserts(role)    any role but neutral · favorable, caution or adverse · any of the six · any of the five: every
                 role that takes a key row and a word
treatment(role)  how a mark and its swatch draw the role, exactly one of fill, hollow or wash, and whether its mark
                 clears a directed relation's head (any but wash): fill for a role that asserts and wash for
                 anything else · the same · fill for the five chromatic roles, hollow for not-yet-testable, wash
                 for anything else · fill for the five outcomes, wash for anything else
paint(role)      var(--state-<role>), and var(--state-neutral) for neutral or none · var(--assessment-<role>) for an
                 assessed role, and var(--fg-1) for anything else · var(--evidence-<role>) for any of the six,
                 and var(--fg-1) for anything else · var(--review-<role>) for an outcome, Correction requested's
                 var(--review-proposed), and var(--fg-1) for anything else
word(role)       the declared state's label, or null · Favorable, Caution or Adverse, or null · the role's owner
                 word, Not yet testable included, or null · Proposed, Correction requested, Open question,
                 Accepted or Declined, or null
stateOf(x)       its declared state's row, or null · { role, label: the word, meaning: the criterion }, or null ·
                 the row of its role as validated, or null · the row of its outcome as validated, or null
note             null · null · the key's owner note: A gray mark records no evidence. Not yet testable is
                 drawn hollow and dashed, never filled. · the key's owner note: A gray mark has no decision
                 recorded. Selecting a mark opens its record; it changes nothing.
inspect          what the inspector's state section shows beyond the role's row: { declarations: false, none: null }
                 · the same · { declarations: true, none: 'No evidence recorded' }: the declarations under the
                 role, and these words for a leaf with none · { declarations: false, none: 'No decision
                 recorded' }: the record panel in place of the row, and these words for a leaf with none
announce         what an announcement says after a node's name, {word} its word: '{word}' · the same · the same
                 · 'recorded decision: {word}'
record           false · false · false · true: a mark is a recorded decision, shown whole only in the inspector,
                 so the mount requires the inspector and refuses the export
recordOf(x)      null · null · null · a leaf's record as validated, frozen, { outcome, review: the paint role
                 its panel carries, word, fields: [{ field, label, value }] } (object, actor, scope, then any
                 condition), or null for none, a container, a record or the root
```

**Treatment.** Every module decides how a role draws through `treatment(role)`, never through `asserts(role)`: a mark's paint and class, the arrow clearance, and each swatch in the legend, the chooser, the facets, the inspector and the page plate. `fill` is FILL PAINT, the color at 100%; `hollow` is no fill (transparent, so its inside still takes the pointer) and a dashed edge in the role's color, the mark carrying `radial-mark--hollow` and a ring's chip `radial-chip--hollow`, a swatch `radial-sw--hollow` (a round dashed edge), a key row `radial-legend-row--hollow` (the 2px dashed rail) and a plate swatch a dashed circle beside a dashed rail. Every mark that is not the wash, filled or hollow, clears a directed relation's head, so a head ends at a hollow mark's dashed edge rather than inside it wherever the head has a visible place; one with none stays on a mark, and `report().obscuredHeads` names its relation (Paint and emphasis). A hollow mark's edge is the marks' 1.5 width dashed 2.4 and 1.6 in world units, so zoomed in it scales with the mark, and zoomed out it keeps a floor on screen: below the zoom at which the dash would draw under 2px, the engine sets `--radial-hollow-floor` on the drawing (`max(1, 2 / (2.4 * zoom))`), by which the stylesheet lengthens the dash and the gap and widens the edge only as far as 1px, so on screen it is never less than a 2px dash, a 1.33px gap and a 1px line; a ring's chip lengthens its dash and gap by the same factor on its 1-unit line. The engine sets it only where a mark is drawn hollow, and never in the world a plate copies; the plate's style probe holds it at 1, so a plate draws the edge at its world size, at its own scale, whatever the reader's zoom. The frame stays at least 3.25px clear of the floored edge, and the arrow clearance does not read it; `wash` is the color at 15% inside its own line, the swatch `radial-sw--wash`. A keyed system declares zero or more declarations: the start announcement, the legend and the page plate each draw its declarations only where it has them. Every module announces a node's word through `announce`, and draws the inspector's record panel, requires the inspector and refuses the export through `record`, and the engine names a TOKENS refusal's stylesheet through `sheet`, never through a system's name.

**Version.** `DIAGRAM_RADIAL.VERSION` is `3`: version 2 admitted a declared semantic system, and version 3 adds seven members to the resolver, `treatment(role)`, `note`, `inspect`, `announce`, `record`, `recordOf(x)` and `sheet`, with which it admits Evidence State and Review State in the same release.

**Names that carry the declared role.** The layout's `state` field, an inspector target's `state`, the inspector's `{ type: 'state' }` section, the legend's `headings.state` and the `.radial-insp-state` classes keep their names under Criterion Assessment, Evidence State and Review State and carry the declared role there: they are the pattern's names for the declared system's role, not Spectral State's. No `data-state` attribute is written for an assessment, an evidence role or a decision; the only `data-review` the pattern writes is the inspector's decision panel's, its paint role.

**Instances.** Each mount has its own id prefix, markers, event bus, observers and listeners, all attached under one abort signal; no selection, focus, id or event crosses instances, and Escape acts inside its own host. After `destroy()`, the handle's actions do nothing. A failure while a mount is completing (a module that throws) tears down what it made, so the host is left as it was.

## Fails closed

| condition | error |
|---|---|
| a structural contract error | `radial contract <CODE>`, reported after the module, hook, adapter and text checks (Mounting) |
| a `semantic` key that is not a plain object, or that names no admitted system | `radial contract SEMANTIC_SYSTEM` |
| a Criterion Assessment, Evidence State or Review State declaration missing, empty or not a string; an Evidence State or Review State declaration with no letter or number in it | `radial contract SEMANTIC_DECLARATION` |
| a key outside the declared system's set: in `semantic`, or, under Criterion Assessment, `states`, a node's or record's `state`, or the root's `assessment`; under Evidence State, `states`, a node's or record's `state`, a node's `assessment`, or the root's `evidence`; under Review State, `states`, a node's or record's `state`, a node's `assessment` or `evidence`, the root's `review`, or a key outside a review's own set | `radial contract UNKNOWN_FIELD` |
| under Criterion Assessment, a leaf with no assessment, or one outside favorable, caution, adverse and unassessed; under Evidence State, a leaf with no evidence, or one outside the six roles and unrecorded; under Review State, a leaf with no review, a review that is not a plain object, or an outcome outside the five and none | `radial contract NODE_ASSIGNMENT` |
| under Review State, a review whose outcome is not none without its object, actor and scope as non-empty strings, or with a condition that is not one; any of them, or a condition, with no letter or number in it; none with any of them | `radial contract REVIEW_RECORD` |
| under Criterion Assessment, an assessment on a container or an undrawn record; under Evidence State, evidence on either; under Review State, a review on either | `radial contract ASSIGNMENT_SCOPE` |
| a Criterion Assessment, Evidence State or Review State instance, which is keyed, that does not list the legend module, or whose legend slot, or a wrapper of it that does not also hold the stage, carries `hidden`, `inert` or `aria-hidden="true"`, or is a closed `<dialog>` or a popover not showing (the slot's own `hidden` passes where the `chrome` module discloses it) | `radial mount KEY_REQUIRED` |
| a Criterion Assessment, Evidence State or Review State role token, or `--fg-1`, that does not resolve in the host | `radial mount TOKENS`, naming the stylesheet the resolver's `sheet` names |
| a Review State instance that does not list the inspector module, or whose inspector slot, or a wrapper of it that does not also hold the stage, carries `hidden`, `inert` or `aria-hidden="true"`, or is a closed `<dialog>`, a popover not showing or a closed `<details>`; or one that lists the export module, whatever its export section and whether or not its file is loaded | `radial mount RECORD_WHOLE`, where its data is valid before any listed module's own checks, and before anything is drawn; the export module refuses such an instance itself as well |
| an unknown layout setting or a bad value | `radial layout LAYOUT_OPTION` |
| a malformed label setting: a tier, a count template, the crowding value | `radial labels LABELS` · `TIERS` · `TIER` · `COUNT` · `CROWDING` |
| `diagrams-fit.js`, the pointer carrier, or an owner module missing; a listed module not loaded | `radial mount MODULE_MISSING <name>` |
| a listed module's required hook missing or malformed | `radial mount HOOK_MISSING <module.hook>` |
| a malformed chrome section: no panels, an unknown slot, a slot declared twice, an empty trigger word | `radial mount HOOK_MISSING` |
| a second URL-arrival owner in one document | `radial mount ARRIVAL_OWNER_CONFLICT` |
| a second instance declaring `theme: 'own'` in one document | `radial mount THEME_OWNER_CONFLICT` |
| a malformed inspector, facets or export section, or an export profile that leaves no figure area | `radial mount HOOK_MISSING` |
| under Criterion Assessment, Evidence State or Review State, a swatch facet with a `label` or a value outside the system's roles, or one on items whose asserting values for an item are not exactly the role the system reads for it (another role, nothing where that role asserts, or the role more than once); under Criterion Assessment or Evidence State, a `diagram` export profile, or a page profile with `legend: false` | `radial mount HOOK_MISSING` |
| an inspector section the adapter returns malformed; under Criterion Assessment, Evidence State or Review State, a structured field's tone other than `muted` | `radial inspector SECTION`, when it is rendered |
| an export plate check fails; under Criterion Assessment or Evidence State, a page plate whose legend model carries no `declarations` list | the export is refused with a brief `reason` (`key missing` for the key); nothing is downloaded |
| no stage slot, or a listed module's slot missing | `radial mount SLOT` |
| a host already carrying an instance | `radial mount HOST` |
| an unknown adapter section, text key, control or announcement name | `radial mount ADAPTER` |
| a malformed mount call; a module listed twice | `radial mount MOUNT` |
| an unresolved, unsupported or hidden reference | reported, not drawn |
| an unknown deep-link identifier | ignored, reported |

## What downstream supplies, and must not edit

A consumer supplies its data, its adapter (the domain words a reader sees, its tiers, its count lines, its legend headings, its inspector sections, its facets and search text, its plate words, and any override of the owner's generic control and announcement defaults), its page, and its mark in each theme. It vendors the owner files above byte-identical (and the foundation files its modules take), never hand-edited, and re-syncs them as one set. Generic machinery stays owner-side: a consumer keeps no second implementation of geometry, pointer or wheel input, Fit, label placement, selection, panel coordination, the inspector's rendering, search ranking, membership or plate export, and calls the documented API instead.

## Reference specimen

The preview's content is the public data of the **Consciousness + Free Will** research map ([`apexSolarKiss/ASK`](https://github.com/apexSolarKiss/ASK), `apex-solar-kiss/consciousness-free-will/atlas-data.public.js` at commit `04ad61051428a4153979ba5a8eb388f2eb8f743e`, 810,551 bytes, SHA-256 `19bda6eb0f59881ceb72dc007d611bca2d0ce208e670853e743201fd4fb215b9`), captured on 2026-10-02 and kept here byte for byte. The live research is a separate page the shell links to; the specimen loads nothing from it, and it does not follow it: the input is frozen, and the owner implementation is not.

**What is the research's, and what is the owner's.** The captured file is the input. `cfw-reference.adapter.js` is consumer code: it restates the research map's own projection (its region partition, its branch ladder, how a status reads as a recorded classification and which classifications assert a governed state, which relations sit on which plane) and declares every word, field, facet and plate line the reader sees. Its ordered classifier is kept whole: unclassified objects (admitted, untyped) and recorded ones assert no governed state and keep the wash, the condition legend gives them one entry, no asserted state, and the **recorded classification** facet, without swatches, still filters unclassified and recorded apart. Up to Spectral State v2.0, unclassified objects were painted in the retired external role; nothing about them is owned elsewhere, so the migration gives them no provenance, and the classifier's order still reads an object recorded as both unclassified and contested as unclassified. The shell is the page around it. Everything else is the generic modules, unchanged and loaded the same way by the other compositions. The modules do not load, read or name the reference files; the checks name them only to classify them, and two harnesses load the reference shell on purpose.

**The synthetic composition** (`diagram-interactive-radial.neutral.html`) runs the complete stack on a generated city park system, with other identifiers, fields, words and hierarchy, and its adapter serves every hierarchy shape the tests use. It is the pattern's second public expression, labeled synthetic, and it also serves development and tests; it is not a second application, engine or production use case, and it adds no second pattern contract.

**The visitor-facilities composition** (`diagram-interactive-radial.facilities.html`) runs the same stack, through the same adapter function, on the same synthetic park system under Criterion Assessment instead of Spectral State. Every place, position and relation is unchanged, so its geometry is the parks composition's. Its data declares the criterion, basic visitor facilities: a toilet and a drinking-water fountain, with its direction, scope, basis and rule, and each place's assessment is derived from the facilities list the generator already makes, with no new draw: favorable with both, caution with exactly one, adverse with neither, and a proposed place unassessed. The facilities lists are synthetic and declared exhaustive for the exercise, so a facility a place does not list is absent rather than unrecorded. Of its 220 places, 26 are favorable, 103 caution, 70 adverse and 21 unassessed; its 28 containers and 2 records take no assessment. Its adapter turns the status facet into the assessment facet, which takes the owner's words, and its export offers the page plate only, named `radial-facilities`. Its stylesheets load in Criterion Assessment's own order. It is the pattern's third public expression, labeled synthetic; like the second, it is not a second application, engine or production use case, and it adds no second pattern contract. Its criterion and every assignment are the composition's, not the owner's.

**The step-free-access composition** (`diagram-interactive-radial.access.html`) runs the same stack, through the same adapter function, on the same synthetic park system under Evidence State. Every place, position and relation is unchanged again, so its geometry is the parks composition's. Its data declares one claim, that the place can be entered and crossed step-free from its main entrance, with its scope and its basis, a synthetic route survey; each place's evidence is derived from its generated status and surface, with no new draw. A proposed place is not yet testable, since it is not built and no meaningful test is available; a closed place was not surveyed, so it records no evidence (`unrecorded`); a place under renovation is unresolved; otherwise a paved place is supported, a lawn or waterside place partially supported, a wooded one weakened and a structure-led one, entered by steps, contradicted. Of its 220 places, 16 are supported, 73 partially supported, 42 weakened, 29 contradicted, 23 unresolved, 21 not yet testable and 16 unrecorded; its 28 containers and 2 records take no evidence. Its adapter turns the status facet into a strict swatch facet titled Evidence State, and its export offers the page plate only, named `radial-access`. Its stylesheets load `evidence-state.css` after `spectral-state.css`. It is the pattern's fourth public expression, labeled synthetic; like the second and third, it is not a second application, engine or production use case, and it adds no second pattern contract. Its claim, its scope and basis and every assignment are the composition's, not the owner's: it records evidence on a synthetic claim and is no verdict on any place.

**The works-plan composition** (`diagram-interactive-radial.review.html`) runs the same stack, through the same adapter function, without the export module, on the same synthetic park system under Review State. Every place, position and relation is unchanged once more, so its geometry is the parks composition's. Its data declares one subject, which places enter a synthetic 2027 works plan that adds a toilet or a drinking-water fountain where a place lacks one, and each place's record is derived from its generated facilities and status, with no new draw. A place with both has nothing to add, so it records no decision (`none`); otherwise an open place's request is accepted, with a condition where it lacks both, a seasonal one's proposed, one under renovation's sent back with a correction requested, a proposed place's left an open question until it is built, and a closed place's declined. Each record names the request it concerns, who decided or decides and the plan as its scope. Of its 220 places, 27 are proposed, 20 have a correction requested, 18 an open question, 114 are accepted, 44 of them with a condition, and 12 declined; 29 record no decision, and its 28 containers and 2 records take none. Its adapter turns the status facet into a strict swatch facet titled Review State and declares no export, and its page lists no export module, so it offers no image. So that the map shows one state in decision words, its inspector names a place's own status (open, proposed, closed, seasonal or under renovation) the park status, and its search finds a place by its recorded decision's owner word, read through the declared system, in place of its park status: `accepted` finds the 114 Accepted places and `proposed` the 27 Proposed ones, never a place whose park status only says proposed, a place with none adding nothing. Its stylesheets load in Review Semantics' own order. It is the pattern's fifth public expression, labeled synthetic; like the second, third and fourth, it is not a second application, engine or production use case, and it adds no second pattern contract. Its subject and every record are the composition's, not the owner's: a record reports a synthetic decision and authorizes nothing.

**The RM-EXP-016 expressions** (`diagram-interactive-radial.rm-exp-016-nesting.html` and `diagram-interactive-radial.rm-exp-016-coverage.html`) run the same stack on third-party example data: RightMinds Maxwell, RM-EXP-016, © 2026 Fission LLC dba RightMinds, licensed under CC BY 4.0, and credited on each page with a link to [RightMinds](https://rightminds.ai). design-system-ASK projected it onto a radial containment and replaced its URLs, hostnames and bundle identifiers with stable codes; RightMinds has not endorsed the projection. The two data files under `reference/rm-exp-016/` are licensed under CC BY 4.0, not under this repository's Apache License 2.0 grant, and so is every rendering or export of either expression ([`NOTICE`](../../NOTICE)); the adapter and the pages remain under the Apache License 2.0. Observed nesting draws the 1,123 artifacts the bundle records as wrapping or nested inside another URL, grouped by RightMinds' host class and then by host, with the 1,136 observed nestings as lines, wrapper to nested; RightMinds' 1,878 registry readings on the same pairs are listed in the inspector and never drawn, and color asserts nothing. Role classification coverage draws the same artifacts and lines under Criterion Assessment, each artifact assessed by a rule this projection states over RightMinds' role-summary counts: favorable where every recorded URL-pattern occurrence received a role classification, caution where some did, adverse where none did, and unassessed where the artifact has no role summary. Of its 1,123 artifacts, 685 are favorable, 39 caution, 201 adverse and 198 unassessed; favorable means only that, and is no verdict on a site, a classification or a service. One adapter, `rm-exp-016.adapter.js`, serves both, and each exports the page plate only, with the credit, the license and the modification note on it. They are the pattern's sixth and seventh public expressions; like the synthetic ones, they are not a second application or engine, and they add no second pattern contract. The data is RightMinds'; its projection and the coverage rule are the example's; none of it is part of the owner's contract.

## Known limitations

These are recorded, not fixed, and none is claimed to be resolved by anything above. Measurements, reproductions on other platforms (Windows above all) and proposed remedies are welcome as an issue or a pull request.

**Blanking under constrained GPU memory.** Reported on Chrome on Windows, at high zoom: the drawing flickers while the pointer moves over it, is painted only in a band at the top of the canvas, or leaves the glass panels empty; selecting a mark settled it. On Chrome on macOS a similar blanking reproduced only with Chrome's GPU memory budget reduced, to 64 MB or less (`--force-gpu-mem-available-mb`), on the reference specimen as well as on a denser composition, and not at the default budget in the runs made. A hover restyles every mark and line and runs their opacity transitions, so each frame of the transition re-rasterizes one large drawing under several blurred panels; that is the likely load, but no root cause has been established. Removing the hover transition reduced the blank frames at one reduced budget and not at a lower one, so it is not changed here. A further report, the marks gone while their names stayed drawn, did not reproduce.

**Panels over dense lines.** The inspector, the HUD and the legend are glass panels that blur what lies behind them. Over a dense field of pale lines, most of all at high zoom, their text can lose contrast against that backdrop. This reproduces on Chrome on macOS at the default budget.

**Lines at high zoom.** Relation lines are drawn in the map's own units and thicken as the camera zooms in, so at high zoom a dense wedge fills with the lines' pale color. This is how lines are drawn, not a browser fault; it reproduces at the default budget.

## Checks

```bash
node tests/radial-contract.test.mjs                 # contract, layout and label-solver controls
node tests/radial-behavior.mjs                      # the browser behavior harness (headless Chrome)
node tests/radial-stack.mjs                         # the complete stack: inspector, facets, export, theme, the five reference and synthetic compositions in depth, all seven previews mounting
node tests/radial-export.mjs                        # the export plates in depth
node tests/fill-paint-engines.mjs                   # the fill paint, frames, focus and arrowheads in both engines
node tools/check-radial-neutrality.mjs --self-test  # the neutrality check's own controls
node tools/check-radial-neutrality.mjs              # the owner allowlist; add --deny FILE for a consumer's tokens
node tools/gen-radial-specimen.mjs --check          # the four specimen sources are current
node tools/sync-diagram-shared.mjs --check          # the pointer mirror equals its canonical
```

The neutrality check reads the reusable machinery only; example content (the seven shells, the four synthetic sources and their adapter, the specimen generator) is excluded by declared path, and the files under `reference/` are classified by role, because example content carries its own subject's words. The machinery must name nothing the example content defines: no file of it and no global it assigns. Abstraction is shown by behavior: renaming every identifier, label, kind and plane leaves the geometry unchanged, and the same layout runs shallow, ragged, deeper, flat and capacity hierarchies.

**Not claimed.** The pattern makes no legibility claim at its tested limits, and no accessibility or compliance conformance claim ([`README.md` §Accessibility and compliance scope](../../README.md#accessibility-and-compliance-scope)). The keyboard path, the live region, the skip link and the chooser are functional behavior, tested as behavior.
