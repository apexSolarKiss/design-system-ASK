# Evidence State

A semantic state-color **profile** under the Spectral State family. Where [`spectral-state.md`](spectral-state.md) encodes the state of *architectural elements*, Evidence State encodes epistemic **evidence state** — what the available evidence supports about a scoped claim. Defined in [`evidence-state.css`](evidence-state.css); rendered visual key in [`evidence-state.html`](evidence-state.html).

It is a **sanctioned profile, not a separate palette and not a change to Spectral State.** Spectral State's architectural-element vocabulary is its own. This profile **binds its roles directly to the foundation's physical values**, the same physical colors Spectral State and the other profiles bind: a shared value is a shared family, never a shared meaning.

> **Status: v0.6 // in the interactive radial (ASK, 2026-11-28).** A [`diagram-interactive-radial`](patterns/diagram-interactive-radial/README.md#data-contract) instance may declare Evidence State, with its claim, scope and basis, and its modules then apply this profile (In the radial pattern, below): a leaf in a chromatic role is filled through FILL PAINT; a not-yet-testable leaf keeps its whole contract, hollow and dashed in lavender-gray, a directed relation into it ending at its dashed edge wherever the head has a visible place (where it has none, the head stays on a mark and `report().obscuredHeads` names the relation), with its dashed rail on its key row, on its row in the page plate's key and on the inspector's evidence section, which the inspector draws for every leaf it shows, and its visible label on its key row, its chooser item, in the inspector and in the default announcements, and on its facet option wherever the instance offers a facet, which carry it where a mark is drawn too small to show its dashes and its open inside; an unrecorded leaf, a container and the root keep the pattern's structural wash. The role names, their meanings, values and inks, the not-yet-testable contract and `evidence-state.css` are unchanged.
>
> **v0.5 // traffic-light coherence (ASK, 2026-11-25).** `partially-supported` takes the yellow and `weakened` the orange, and a new role, **`contradicted`**, takes the red. Each role binds its physical value directly from the foundation, not through a Spectral State role. `weakened` is narrowed: material adverse evidence undermines the scoped claim without sufficient grounds to reject it; it is no longer a tonal derivative of `partial`. Brown leaves the profile: the foundation keeps its value, with no semantic assignment. On a scope rail `supported` takes green's rail paint, `partially-supported` yellow's and `contradicted` red's; `unresolved` and `weakened` keep the plain stroke. Each chromatic role's ink is its fill color's: `supported` on green, `partially-supported` on yellow, `weakened` on orange, `contradicted` on red and `unresolved` on cyan. Re-sync this file with [`spectral-state.css`](spectral-state.css), [`surface-treatments.css`](surface-treatments.css) and [`colors_and_type.css`](colors_and_type.css) from the same owner commit. A consumer's existing `weakened` records keep their role: where one was assigned under the earlier, broader reading, its owner reviews it; nothing here reassigns it.
>
> **v0.4 // each role's ink, and an evidence role in words.** Each chromatic role names its ink on a fill, `--evidence-<role>-ink`, bound by reference to the ink [`surface-treatments.css`](surface-treatments.css)'s FILL PAINT keys by the fill color: `supported` on green, `partially-supported` on orange, `unresolved` on cyan and `weakened` on brown, whose ink is the lavender in both themes. `not-yet-testable` has no ink and is never filled. Outside a multi-axis review annotation, a chromatic role may be named on a keyed bordered label, `.evidence-label` with `data-evidence`, whose words are exactly `Evidence // <Role>`, and a labeled range that label opens takes the role's value on its scope rail, with green's rail paint for `supported` (An evidence role in words, below). `not-yet-testable` takes no keyed label and keeps its note, and inside a Review Semantics annotation evidence keeps its dot. `weakened`'s value, the foundation's brown, moves to a darker, redder chocolate, `hsl(21, 41.8%, 38%)`, `#895538` (ASK, 2026-11-18); the other role values are unchanged. Re-sync this file with `surface-treatments.css` and `colors_and_type.css` from the same owner commit.
>
> **v0.3 // its two values defined in the foundation.** `weakened` and `not-yet-testable` take `var(--ask-state-value-brown)` and `var(--ask-state-value-lavender-gray)`, the foundation's reserved state values in [`colors_and_type.css`](colors_and_type.css), as [Spectral State](spectral-state.md) v1.3's own values do; the values are unchanged. Re-sync this file with `colors_and_type.css` from the same owner commit.
>
> **v0.2 // one value per role in both themes.** As [Spectral State](spectral-state.md) v1.2: `weakened` is `hsl(30, 45%, 48%)` and `not-yet-testable` `hsl(264, 8%, 53%)` on either field, the former dark-theme brown and the former light-theme gray. The three reused roles move with Spectral State: `supported` and `partially-supported` each take one value, and `unresolved` the foundation cyan, a hue of about 195° where it was 180°. Role names and the `not-yet-testable` presentation contract (lavender-gray, dashed rail, hollow marker, visible label) are unchanged.
>
> **v0.1 // first generalized profile.** Authorized by ASK source-of-intent (2026-06-18) as a reusable profile rather than a one-off. First consumer is [`urban-observatory`](https://github.com/apexSolarKiss/urban-observatory) (a domain-partner consumer, by reference). Provisional-but-reusable: the role list may firm up as the profile sees more use; the two new values are the stable, portable part.

## The six roles

| Evidence meaning | Physical value | Shared family |
| --- | --- | --- |
| `supported` | green, `--ask-state-value-green` | affirmative |
| `partially-supported` | yellow, `--ask-state-value-yellow` | qualified |
| `weakened` | orange, `--ask-state-value-orange` | materially undermined |
| `contradicted` | red, `--ask-state-value-red` | negative |
| `unresolved` | cyan, `--ask-emphasis-cyan` | open |
| `not-yet-testable` | lavender-gray, `--ask-state-value-lavender-gray`, with a dashed rail and a hollow marker | off the arc |

Each role means, for one scoped claim under its stated conditions:

- **`supported`** // available evidence supports the claim.
- **`partially-supported`** // available evidence supports only a bounded part or a qualified extent of the claim.
- **`weakened`** // material adverse evidence undermines the claim, without sufficient grounds to reject it.
- **`contradicted`** // current evidence provides sufficient grounds to reject the claim as stated, within its declared scope and conditions; the assignment may change with new evidence.
- **`unresolved`** // no sufficiently grounded positive or adverse disposition is warranted.
- **`not-yet-testable`** // a meaningful test is unavailable at the current stage; ordinary missing or uncollected evidence is not enough.

**Thresholds are not shortcuts.** A declining confidence number alone does not establish `weakened`, and a contrary observation alone does not establish `contradicted` without the claim's scope. Evidence State records what the available evidence supports; **it is not a verdict on what is true**, and supported evidence need not describe a desirable outcome.

**Labels stay evidence labels.** A consuming surface keeps **Supported**, **Partially supported**, **Weakened**, **Contradicted** and **Unresolved**, and never relabels them `earned` / `partial` / `deflated` / `held`, or by a review or assessment word, because a color value is shared. The physical values are a shared family: green affirmative, yellow qualified, orange materially undermined and red negative, each within the question its own system asks. That is not a universal ranking: Contradicted is not a declined review, and a supported claim is not an accepted one.

## Not yet testable

`not-yet-testable` is **off** the chromatic arc entirely: a neutral lavender-gray for "a meaningful test cannot exist yet at this stage" (distinct from `unresolved`, an open question being worked, and from a neutral field with no asserted state). Color alone is **not** sufficient. Its presentation contract is mandatory:

```text
neutral lavender-gray  +  dashed rail  +  hollow marker  +  visible label
```

## Each role's ink

Each chromatic role also names its ink, `--evidence-<role>-ink` (`--evidence-supported-ink`, `--evidence-partially-supported-ink`, `--evidence-weakened-ink`, `--evidence-contradicted-ink` and `--evidence-unresolved-ink`): the color of text set on a shape filled in that role's color. The bindings are here; the values are FILL PAINT's, in [`surface-treatments.css`](surface-treatments.css), which keys each ink by the fill color — `supported` on green, `partially-supported` on yellow, `weakened` on orange, `contradicted` on red and `unresolved` on cyan — so an unresolved shape and a held node, one cyan, take one ink. This file defines no ink value. A filled shape keeps its evidence label visible, on the shape or beside it. **`not-yet-testable` has no ink and is never filled:** its contract is hollow, dashed and labeled.

## An evidence role in words

Outside a multi-axis review annotation, for a statement in a report, a figure or a table, what the evidence supports may be named in words on the surface treatments' **bordered label** ([`surface-treatments.css`](surface-treatments.css), BORDERED LABEL): `.evidence-label` on a `.surface-bordered-label`, `.doc-label` in a document, with `data-evidence`. Its words are exactly the axis and the role's word, `Evidence // Supported` or `Evidence // Contradicted`, so the evidence labels stay evidence labels and a green edge never reads as an earned state or an accepted review. Its edge takes the role's value. A **labeled range** whose first child is that label takes the same value on its scope rail (LABELED RANGE), with green's rail paint for `supported`, yellow's for `partially-supported` and red's for `contradicted` (RAIL PAINT); `weakened` and `unresolved` keep the plain stroke. The bindings are here; the box, the rail and each paint are the surface treatments'.

- **Words, not a control.** The label is inert and unfilled: no ink, hover, press or focus.
- **`not-yet-testable` takes no keyed label and no scope rail.** It is never a solid edge or a solid rail: it keeps its whole contract, lavender-gray, a dashed rail, a hollow marker and its visible label, as in Review Semantics' not-yet-testable note.
- **Inside Review Semantics, the dot.** Within a multi-axis review annotation evidence keeps its dot, beside its label: a keyed label never sits in the composition's rows, items, lists or notes.
- **The class, the attribute and the words together.** A bare `data-evidence` keys nothing, and a label whose words do not name its axis and role is not an evidence label. `tools/role-conformance.js` checks the key (C13.key), the label's edge (C13.color) and the range's rail (C14.color).

## In the radial pattern

A [`diagram-interactive-radial`](patterns/diagram-interactive-radial/README.md#data-contract) instance that declares Evidence State, with its claim, scope and basis, in its data's `semantic` key, applies this profile through its modules, which read every role through one resolver. Every leaf declares its evidence: one of the six roles, or `unrecorded`, no evidence recorded. A container and an undrawn record take none, and none is inferred or aggregated for them.

- **The five chromatic roles are filled.** A leaf in `supported`, `partially-supported`, `weakened`, `contradicted` or `unresolved` is filled in its role's value through FILL PAINT, its boundary in the same value. It carries no text, so it takes no ink. The same value paints every channel that names the role: the legend's swatch beside its word and meaning, the chooser's swatch beside its word, a swatch facet's option with the owner word, and the inspector's swatch beside its word.
- **Not yet testable keeps its whole contract.** Its leaf is never filled and never the wash: the mark is hollow, its inside transparent and its edge dashed in lavender-gray, on the leaf's own shape, and a directed relation into it ends at that dashed edge, so no arrowhead sits in its open inside, wherever the head has a visible place. Where marks that clear a head overlap, a head can have none: the source's center inside the target's reach, or the tip on a filled or hollow source or neighbor. Such a head stays on a mark, which can be this one, and `report().obscuredHeads` names its relation. Zoomed in, the edge scales with the mark; zoomed out, it keeps a floor on screen and is never drawn smaller than a 2px dash, a 1.33px gap and a 1px line. The page plate draws the edge at its world size, hollow and dashed at the plate's own scale. Its swatch, in the key, the chooser, the facet and the inspector, is a round dashed edge in the same value, and a 2px dashed lavender-gray rail runs beside its key row, beside its row in the page plate's key and beside the inspector's evidence section for it. The inspector draws that section for every leaf it shows: where the instance's adapter does not list it, the owner draws it first, after the leaf's name. The radial sets no word on every mark, so in the radial pattern the visible label is carried by the key row the instance always offers and by every inspection surface: the words Not yet testable stand on its key row, its chooser item, in the inspector and in the default announcements, and on its facet option wherever the instance offers a facet. The owner speaks the word: a keyboard focus or a selection adds it after whichever announcement template is in force, the owner's or the adapter's, and the inspector's default announcement names it; only an announcement an adapter writes for its inspector is its own.
- **A mark a few pixels across is not where the contract is read.** The floor holds the edge's dash, gap and line, not the mark's size. At a whole map's Fit a leaf can be drawn only a few pixels across, and there the screen's pixels carry less of the mark: at 1x its dashes still resolve on a mark about 2.3 to 2.5 CSS px across and fade out at about 2 px across and below, and its open inside is lost below about 3 px across, so a not-yet-testable mark can read close to its color alone. Measured at the Fit of the step-free-access preview, a not-yet-testable circle is 2.11 CSS px in radius with a 1px edge on a 1440 by 900 screen at 1x, where its pixels resolve two or three of its four gaps, and 1.01 CSS px (2.03 device pixels) in radius with an edge 2 device pixels wide on a 390 by 844 phone at 2x, where they resolve one or two and its open inside is about one device pixel, which some marks do not hold whole. At such sizes its key row, with its dashed rail and its word, the inspector's evidence section, the default announcements and, wherever the instance offers one, its facet option carry it.
- **Unrecorded is the structural wash.** An unrecorded leaf, a container and the root keep the pattern's structural wash, with no word, no key row and no facet option, and the inspector says No evidence recorded, muted, with no swatch. A gray mark records no evidence; a missing record never makes a leaf not yet testable.
- **Keyed.** The instance is drawn keyed only: its mount requires the legend, which draws the six words with their meanings, not yet testable's row with its dashed rail, then the system's name, the claim, scope and basis, and the note "A gray mark records no evidence. Not yet testable is drawn hollow and dashed, never filled.", and it refuses a legend its host's markup closes to the reader. The inspector shows a leaf's word and meaning, then the claim, scope and basis, each labeled. The export draws the page plate only, with that key, not yet testable's row with the same rail, and refuses the figure-only plate.
- **A swatch facet counts by role.** Wherever the instance offers a swatch facet, its options are this file's words, Not yet testable its own option, with its hollow swatch, and unrecorded no option, and it counts each item by the role the system reads for it: the mount refuses an adapter whose facet values for an item contradict that role, so a word never counts an item the data gives another role.
- **The words stay evidence words.** The words and meanings are this file's, never the data's; the claim, its scope and basis and every assignment are the instance author's. Each of the claim, scope and basis holds a letter or a number, else the data is refused (`SEMANTIC_DECLARATION`): a value of spaces or punctuation alone names nothing. Each leaf's evidence is read as it was validated, so a later change to the data does not move its role: its mark, its inspector and its announcement keep the role it was drawn with. On a page the modules read `--evidence-<role>`, and the mount fails closed where one does not resolve.

## The words carry the distinction

Two pairs sit close: Supported beside Partially supported, green beside yellow, and Weakened beside Contradicted, orange beside red. Simulated color-vision output is not user testing, and it does not establish that either pair reads apart. **The visible words carry each role**, on its label, beside its dot or its shape, or in a key. In a review annotation the dot tells evidence from a state's square, across two axes; it does not tell two evidence roles apart. The sparse-signal discipline carries over from Spectral State: a node takes color only to say something.

## Tiers

- **Tier 1 (identity-free):** the `--evidence-*` role names and the `.evidence-label` class — a stable vocabulary other ASK-family surfaces can reuse.
- **Tier 2 (ASK design language):** the six role values, each bound directly from the foundation ([`colors_and_type.css`](colors_and_type.css)): four of its reserved state values (green, yellow, orange, red), its emphasis cyan, and lavender-gray `hsl(264, 8%, 53%)`, one value each in both themes.
- **No Tier 3.** This profile carries no instance identity.

## How to use it

1. Load `colors_and_type.css` first, then `spectral-state.css` and `evidence-state.css`, in that order, with `surface-panel.css` and `surface-treatments.css` (whose FILL PAINT supplies the inks the `--state-*-ink` and `--evidence-*-ink` bindings name, and whose bordered label and labeled range draw the keyed labels and ranges the two files bind), all from one design-system commit. `spectral-state.css` and `evidence-state.css` declare custom properties only: role values and inks on `:root`, and the keyed label's and range's color and paint properties on their own selectors, which no other module sets on those elements. So their place beside the other two, which keep their own order, changes no resolved value; the rendered key loads them directly after the foundation.
2. On a consuming element, set color or stroke from a single role token, e.g. `stroke: var(--evidence-supported)` or `color: var(--evidence-contradicted)`. A shape filled in a chromatic role takes FILL PAINT: `.surface-fill` with the role's value and its ink, `--evidence-<role>-ink`. `not-yet-testable` is never filled.
3. For `not-yet-testable`, apply the full presentation contract (lavender-gray + dashed rail + hollow marker + visible label) — never color alone.
4. Keep the evidence labels visible; never relabel a role by a Spectral State, review or assessment name.
5. Assign `weakened` and `contradicted` by their thresholds, against the claim's declared scope and conditions. An existing `weakened` record assigned under the earlier, broader reading is its owner's to review; this profile reassigns nothing.
6. In a document, the [Review Semantics](review-semantics.md) annotation composition shows an evidence role as a labeled dot and keeps the `not-yet-testable` contract whole. Evidence State's other presentations are unaffected.
7. To name a statement's evidence in words outside a review annotation, put `.evidence-label` and `data-evidence` on the document's bordered label, its words `Evidence // <Role>`, for `supported`, `partially-supported`, `weakened`, `contradicted` or `unresolved`. To mark the blocks it governs, make it the first child of a `.surface-labeled-range`: the range's scope rail takes the role's value. `not-yet-testable` takes neither; outside the composition it keeps its whole contract.

```css
/* example — consuming surface; each filled node also carries .surface-fill, and a not-yet-testable node never does */
.node[data-evidence="supported"]           { --surface-fill-color: var(--evidence-supported);           --surface-fill-ink: var(--evidence-supported-ink); }
.node[data-evidence="partially-supported"] { --surface-fill-color: var(--evidence-partially-supported); --surface-fill-ink: var(--evidence-partially-supported-ink); }
.node[data-evidence="weakened"]            { --surface-fill-color: var(--evidence-weakened);            --surface-fill-ink: var(--evidence-weakened-ink); }
.node[data-evidence="contradicted"]        { --surface-fill-color: var(--evidence-contradicted);        --surface-fill-ink: var(--evidence-contradicted-ink); }
.node[data-evidence="unresolved"]          { --surface-fill-color: var(--evidence-unresolved);          --surface-fill-ink: var(--evidence-unresolved-ink); }
.node[data-evidence="not-yet-testable"]    { color: var(--evidence-not-yet-testable);
                                             border-left: 2px dashed var(--evidence-not-yet-testable); }
```

```html
<!-- example — a statement's evidence, named in words over the blocks it governs; the claim and its figures are illustrative -->
<div class="doc-group surface-labeled-range">
  <span class="doc-label surface-bordered-label evidence-label" data-evidence="partially-supported">Evidence // Partially supported</span>
  <p class="doc-body">Read latency stays under 40 ms at the expected load: measured in two of three regions.</p>
</div>
```

## What is upstream vs consumer-local

- **Upstream (this repo):** the six role names, their meanings and thresholds, each role's binding to a physical value, each chromatic role's ink binding (`--evidence-*-ink`) to FILL PAINT, the evidence label's and its range's bindings, and the `not-yet-testable` presentation contract. General; family-reusable. Consumers inherit by reference and do not mint a divergent palette.
- **Consumer-local (e.g. [`urban-observatory`](https://github.com/apexSolarKiss/urban-observatory)):** which claim carries which evidence state and on what recorded scope and basis, evidence-depth qualifiers, change-state (revised / deferred) badges, source pointers, and the surface layout. Those are data and metadata, not part of this color profile. `urban-observatory` consumes Evidence State **by reference as a domain-partner consumer**; the surfaces stay separate sources of repo truth under one ASK source-of-intent.
