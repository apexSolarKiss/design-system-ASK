/* role-conformance.js — the rendered half of the document-register lock.

   A browser-side check with no dependencies. Load it into a rendered page
   (tools/check-role-conformance.mjs injects it; tests/role-conformance-
   fixture.html and tests/review-semantics-fixture.html load it with a
   <script> tag) and call

     ASKRoleConformance.check({ scope, profiles, assignment })
        scope     an element or a selector; the whole document when omitted
        profiles  PROFILE DECLARATIONS: the consumer's own named roles (for
                  example a count numeral). Each is an object
                    { name, selector, owner, reason, expected_count }
                  and is validated before it exempts anything (C10). A valid
                  profile's elements are reported under `profiles` with their
                  metrics instead of being checked as descendants (C8); an
                  invalid one exempts nothing.
        assignment  a PRESENTATION ASSIGNMENT DECLARATION: the consumer's own
                  values per theme context, { name, field, contexts: { light:
                  { '--fg-1': '#…', … }, dark: { … } } }
                  (patterns/output-artifact/README.md, Presentation
                  assignment). It is validated before it admits anything (C0);
                  an invalid one admits nothing. A root that declares an
                  assignment fails C0 when this is omitted.

   It returns { status, pass, governed, counts, tokens, findings, profiles,
   assignment, unmapped, collapsed }. Each finding carries a rule (C0–C18) and a reason
   code, such as C1.size or C4.underline, so a fixture can require the exact
   reason.

   check() reads the page at rest. The interaction states (C9) need real
   pointer and keyboard input, which a page cannot give itself: the headless
   runner drives them through ASKRoleConformance.interaction and adds its C9
   findings to the same report. The runner also opens every disclosure in
   scope and, after its link-state pass, judges there what each collapsed C12,
   C13, C14, C15, C16 or C17 element presents (see C12 to C17).

   WHY IT EXISTS. check-type-roles.mjs reads stylesheets and proves that each
   role rule declares its matrix values. It cannot see what a consuming page
   does: which elements carry which role, whether a local rule overrides a
   metric or a state, whether an opt-in interaction class was omitted. This
   file checks the COMPUTED result on a real page. Its role matrix and its
   link-state matrix are the ones R7 holds, in token names, and
   check-type-roles.mjs fails if either drifts.

   RULES
     C0  foundation     the foundation tokens hold the owner's values where the
                        check is scoped and wherever a governed role, rail,
                        contents list or bordered label renders, so neither a
                        page nor a region
                        holding governed text passes by redefining a token the
                        matrix resolves through. Sizes, weights, leadings,
                        tracking, the rail inset, both families and the three
                        emphasis accents must equal colors_and_type.css; the
                        theme roles (--fg-1, --fg-3, --line-1, --line-2) must
                        equal its light or its dark value. Each drifted token is
                        reported once per distinct value, naming the token. A
                        retired token, --state-external or --state-external-ink,
                        which Spectral State v2.0 removed, holds no value: one
                        that does is a page's own bridge, never an alias the
                        owner keeps. A
                        declared presentation assignment adds, for the theme
                        roles above, the values it binds in the page's current
                        context (light or dark, read as the foundation reads
                        it), and nothing else. It must be declared by name,
                        with its field, on the page root (data-surface-
                        assignment and data-surface-field; a check scoped to a
                        region reads the region or its ancestors), its
                        declaration must name the root's field, and it may
                        bind only the assignable roles: the field, the
                        foreground ramp, the lines and the artifact line
                        overlay. The roles C0 does not check are recorded,
                        not verified. An invalid declaration is reported
                        (C0.assignment) and admits no value, and so is a root
                        that declares an assignment when the check receives
                        no declaration, even where every checked role inherits
     C1  role metric    every element carrying a governed role computes to its
                        matrix family, size, weight, leading, tracking,
                        foreground and case
     C2  body floor     document body, lede and quotation text compute to the
                        Body step; no heading role computes smaller
     C3  rails          every .doc-quote and .doc-pre is covered by exactly one
                        rail of the shared geometry (2px solid, --space-4
                        inset): its own, in its role's color — the emphasis
                        violet for a quotation, magenta for a preformatted
                        block — or the nearest railed passage around it, whose
                        role names the passage; never both. An emphasis rail
                        inside a railed passage is a second rail. A
                        .surface-emphasis-rail outside a railed passage draws the
                        same geometry. On document text — a rail that carries
                        document body or lede or a text composition
                        (.doc-group, .doc-prose, .doc-section, .doc-titled,
                        .doc-labeled), or holds any of those, a quotation or a
                        block — it is an authorial callout and must be magenta:
                        in a document the violet rail is the quotation's. Any
                        other emphasis rail may take magenta, violet or cyan, the
                        accents surface-treatments sanctions. Every
                        .doc-hierarchy draws the 1px solid --line-2 hierarchy
                        rail at the --space-4 inset; that of a collapsed C12
                        element is judged open (see C12)
     C4  contents       every .doc-toc-link, wherever it sits, carries
                        surface-text-link and renders that module's resting
                        underline; every anchor anywhere in a .doc-toc-list,
                        however deeply wrapped, carries doc-toc-link; nothing
                        in a contents list carries doc-body or doc-lede
     C5  dense table    only a table.doc-dense-table is the dense population:
                        its td carry doc-table-cell and its th doc-label, and
                        no cell carries or contains doc-body or doc-lede;
                        doc-table-cell and the marker appear nowhere else. A
                        table without the marker is not checked here
     C6  retired        nothing carries .doc-quote--display
     C7  text link      an anchor inside document body, lede, quotation, dense
                        table cell, metadata, operative label, heading role or
                        contents list carries surface-text-link, unless it is a
                        shaped object that owns its own interaction or wraps
                        only an image
     C8  descendant     text inside a governed role keeps that role's family
                        and size, and its weight unless it is inline emphasis;
                        only a governed role, inline code or a valid declared
                        profile may change them. A profile exempts its members'
                        own text only: text nested inside a member keeps the
                        member's family, size and weight
     C9  link states    (driven by the runner) every governed link carrying
                        surface-text-link — each contents link and each C7 link
                        — shows surface-text-link's partial magenta underline
                        at rest, the full magenta underline under a real
                        pointer, its own keyboard-focus underline under real
                        keyboard focus, and its rest state again when the
                        pointer leaves. A rendered governed link that the
                        pointer cannot reach or Tab never focuses fails; so
                        does one that renders no box after every disclosure is
                        opened (its states cannot be proven), and one without
                        surface-text-link that appeared only after the resting
                        check, where C4 and C7 could not see it
     C10 profile        a profile declaration names its population exactly:
                        name, selector, owner, reason and a positive
                        expected_count are all present; the selector parses
                        and is one selector, with no list at its top level or
                        inside :is(), :where() or :matches(); the compound it
                        ends in names a class or an id outside every
                        functional pseudo-class and attribute test, so
                        span:not(.x), span[style] and .doc-body :not(.x) name
                        an element type and fail; it matches exactly
                        expected_count elements in scope; no match carries a
                        governed role or contains a governed role or passage
     C11 peer groups    a declared peer group, .doc-pre-group, is a direct
                        child of a .doc-pre--structured block that holds
                        nothing else at its top level, text included; it opens
                        on its label, a .doc-pre-part that shows text, keeps its
                        text in parts and holds no group (C11.shape). Its rhythm
                        is measured on the rendered text lines, one line pitch
                        being the block's computed line height: inside a group
                        each visible line sits one pitch below the line before
                        it (C11.tight); the label of a group sits two pitches
                        below the last line of the group before — its own line
                        and the one line between — so a missing and a doubled
                        separator both fail (C11.gap). Space made by margin,
                        padding, leading, a line break or a line holding no
                        visible character counts alike. Only declared groups
                        are judged: counts reports structured blocks that
                        declare none, and nothing here infers a group from
                        blank lines, capitals or spacing

     C12 annotations    (Review Semantics) applies only where the
                        annotation composition's classes appear: .doc-mark,
                        mark.doc-passage-mark, .doc-annotation-note,
                        .doc-annotation-item, .doc-annotations,
                        .doc-annotation-list and .doc-annotation-range. A
                        data-review, data-evidence or
                        data-state attribute alone opts nothing in, and an
                        Evidence State, Spectral State or Criterion Assessment
                        presentation authored outside the composition is its
                        owner's, not C12's. Each
                        finding names its basis: syntax (classes, attributes,
                        vocabulary) or computed (what the page computes for
                        borders, background, the ::before marker and the
                        mark's box). C12 never judges whether an item's role is
                        the right one. A transparent role token is a finding;
                        see LIMITS for what the token comparison does not
                        establish.
                        Syntax: every .doc-mark carries the operative label
                        role, so C1 holds its words (C12.role); it carries
                        exactly one of data-review, data-evidence or data-state
                        (C12.facet), a value in that facet's vocabulary
                        (C12.vocab: the evidence dot admits contradicted, and
                        no state square names external, which Spectral State
                        v2.0 retired, since provenance is not a state) and
                        rendered words (C12.label). A review
                        mark carries .surface-bordered-label, the shared box,
                        and an annotation range .surface-labeled-range, the
                        shared scope rail, and a passage mark
                        .surface-scope-underline, the shared line; a labeled
                        range that a review judgment opens is an annotation
                        range, and so is a whole list item a review row leads
                        before any of its words, unless a range holds it
                        (C12.base). A range opens with an annotation row,
                        before any of its words, naming exactly one review
                        judgment, whose item leads the row (C12.range),
                        and holds no other review mark: blocks judged
                        otherwise are a sibling range, while words judged
                        otherwise keep their passage mark (C12.mixed). A facet attribute sits on a mark, a
                        passage mark or a not-yet-testable note, never on the
                        composition's rows, items, lists, ranges or other
                        notes; no
                        composition class combines with a content role, a rail,
                        a panel, a compact action or an emphasis chip; only
                        a review mark is a bordered label, so an evidence or
                        state mark, a passage mark, a note, a row, an item, a
                        list or a range never carries .surface-bordered-label;
                        and a keyed state, evidence or assessment label
                        (Spectral State's .state-label, Evidence State's
                        .evidence-label, Criterion Assessment's
                        .assessment-label) is never an element of the
                        composition and never sits in its rows, items, lists
                        or notes, where state keeps its square, evidence its
                        dot, and an assessment has no mark (C12.attach).
                        Computed: a mark is a rendered box, and an evidence or
                        state mark an inline-flex one; a review mark's outline,
                        where it is drawn, is its role token on all four sides
                        (C12.color) — its box, width, corners and edge are the
                        bordered label's, which C13 judges; a range's scope
                        rail is the role token of the judgment its row names
                        (C12.color) — its stroke, lane and reach are the
                        labeled range's, which C14 judges; an evidence or state
                        mark draws no outline and no rail, and its ::before
                        marker is generated, displayed as a box, visible and
                        10px square, every corner round (at least 5px) for
                        evidence and square (at most the registered 2px) for
                        state, a percentage corner resolved against the box
                        (C12.geometry); each is drawn in its role's token as
                        it resolves at the mark, never transparent
                        (C12.color). A not-yet-testable mark keeps its hollow
                        2px dashed marker and, outside a not-yet-testable note,
                        its 2px dashed rail, in that role's value (C12.nyt). A
                        passage mark names the judgment its words take,
                        pending or decided: proposed, open, accepted or
                        declined (C12.vocab); it sits in body text and names,
                        among its aria-describedby ids, the
                        .doc-annotation-note that records it (C12.passage);
                        and its line is the role token of that judgment
                        (C12.color) — the line's weight and place, and the
                        words' unchanged color and box, are the scope
                        underline's, which C15 judges. A not-yet-testable
                        note draws that role's 2px dashed rail and never takes
                        .doc-hierarchy; any other note composes the hierarchy
                        rail; no note sits inside a framing, synthesis or
                        emphasis panel; and a note directly inside a block
                        list item keeps 12px (--space-3) above it, its own top
                        margin after the item's text or the space from the
                        block before it, while an item laid out as a flex or
                        grid composition keeps its own gap (C12.note). A row,
                        item or list draws no
                        rail, border or wash (C12.rail).
                        An element of the composition, a list's keys and
                        values included, that a closed disclosure keeps from
                        being seen, anywhere but in its summary, is collapsed.
                        At rest C12 still checks its syntax, vocabulary and
                        relationships, including a mark's having words
                        (C12.label), a passage mark's host and note, and a
                        note's classes; it counts the element and lists it
                        under collapsed. Once the runner has opened every
                        disclosure in scope, it judges what the element
                        presents, with the same reason codes: a mark's words
                        as rendered, its box and its outline or marker; a
                        passage mark's line color; a note's rail and
                        attachment;
                        a row, item or list drawing no rail, border or wash; a
                        range's scope-rail color; and the element's hierarchy
                        rail, if it has one (C3.hierarchy). An element the
                        page shows although its
                        disclosure is closed is judged at rest.
                        Not checked here: rails outside the composition, a
                        content passage's own rail included; a passage mark's
                        line weight and place, which C15 judges; and paint
                        that computed borders, background and the
                        marker's box do not show (border-image, outline,
                        background-image, transforms, clip-path, and
                        box-shadow other than a review mark's edge, which C13
                        judges)
     C13 bordered label (surface-treatments) applies to every
                        .surface-bordered-label and .surface-emphasis-chip in
                        scope: a neutral label, the emphasis chip, a review
                        mark, a decision record's outcome label and a keyed
                        state, evidence or assessment label share one box. An
                        evidence or state mark carrying the class is
                        C12.attach's, not judged here. Syntax: a keyed label,
                        Spectral State's .state-label, Evidence State's
                        .evidence-label or Criterion Assessment's
                        .assessment-label, names exactly one axis by its class;
                        it is a .surface-bordered-label and never an emphasis
                        chip or an annotation mark; it carries its own axis's
                        attribute and no other facet, naming a role in that
                        axis's keyed vocabulary (state: earned, partial,
                        deflated, structural, held or proposed, never neutral
                        and never external, which Spectral State v2.0 retired:
                        provenance is not a state; evidence: supported,
                        partially-supported, weakened, contradicted or
                        unresolved, never not-yet-testable; assessment:
                        favorable, caution or adverse, never unassessed); its
                        words, whitespace collapsed and case aside, are
                        exactly its axis and its role's word, "State // Held",
                        "Evidence // Partially supported" or "Assessment //
                        Caution"; and an assessment label is a child of an
                        assessment record, which it heads (C14.record), never
                        standing alone, in text or at a range's head
                        (C13.key). A data-assessment attribute alone keys no
                        label, as a comparison table's assessed cell carries
                        one. A label whose key fails is not judged for its
                        color: the key is the defect. On each rendered label: one
                        inline-block box on the text baseline, or a block
                        where a flex or grid parent
                        blockifies it, border-box sized, as wide as its words
                        on one line (width max-content) and never wider than
                        its container less its margins (max-width
                        calc(100% - 2px)), never shrunk by a flex row
                        (flex-shrink 0), with white-space normal (C13.box);
                        the registered 2px block padding and 8px inline, the
                        owner's --space-2 (C13.padding); one 1px solid border,
                        one color on all four sides (C13.border); 8px, the
                        owner's --radius-sm, on all four corners (C13.corner);
                        no fill: a transparent background and no background
                        image (C13.fill); exactly one outset, zero-offset,
                        zero-blur box-shadow in the border's color whose
                        spread is the theme's dose, 1px in light and 0 in
                        dark, the theme read from --fg-1 at the label
                        (C13.edge); 1px of inline margin, so a clipping box
                        never cuts the edge's inline sides (C13.clearance);
                        and the color its meaning allows: a neutral label
                        --fg-3, a chip an emphasis accent or --fg-3, a keyed
                        label its role's value, never transparent
                        (C13.color). A review mark's color,
                        transparency included, is C12's, and the color of an
                        outcome label heading a decision panel is C18's. A label a closed
                        disclosure keeps from being seen is judged by the
                        runner once it is open, as C12's elements are, and one
                        still collapsed then fails C13.box (a review mark that
                        C12 holds too fails C12.label); one that renders no
                        box, at rest or once open, draws nothing and is not
                        judged. A rendered or held label counts as a governed
                        element
     C14 labeled range (surface-treatments) applies to every
                        .surface-labeled-range in scope: a neutral range,
                        Review Semantics' annotation range, a keyed state or
                        evidence range and Criterion Assessment's bounded
                        assessed range share one scope rail. Syntax: it
                        opens with its label — a neutral or keyed range's
                        first child is a neutral or keyed bordered label with
                        words, never a chip or a mark, a bounded assessed
                        range's its assessment record, and an annotation
                        range's first child is the row that holds its label
                        (C14.label). An assessment record, .assessment-record,
                        is one assessment, under one criterion, of the one
                        contiguous passage its range holds: it is the first
                        child of a labeled range outside the composition, and
                        never stands alone, in text or in a comparison table,
                        whose assessed cells keep their cell-local rail; it
                        carries no facet attribute of its own; its first child
                        is its one keyed assessment label, and it holds no
                        other assessment label or data-assessment, no state or
                        evidence label and no annotation mark, so it names
                        one assessment on one axis; and its own
                        children include, each exactly once, the four fields,
                        .assessment-field.doc-meta with data-field criterion,
                        direction, scope and basis, whose words, whitespace
                        collapsed and case aside, are led by the field's name
                        and "//" and name something after it, with no field of
                        another name and none set deeper: a record without one
                        of the four is unscoped, and one naming two criteria
                        is two assessments, which take separate records and
                        ranges (C14.record), and an assessment field set
                        outside any record fails C14.record too. A range whose
                        record fails C14.record is not judged for its color:
                        the record is the defect. It sits inside no other range (C14.nest),
                        and inside no list item, railed passage, separate
                        surface or panel, hierarchy level or annotation note,
                        whose own edges or markers sit where its scope rail
                        would, while an item host is itself one whole item of
                        a list, its parent the ul or ol (C14.host). Computed,
                        on each range: it is a box,
                        never display: contents, and its own box draws nothing
                        and moves nothing sideways: no border of any color, no
                        fill or background image, no inline margin, no padding,
                        offset, transform or indent of its own (C14.box); its
                        ::before is the scope rail, positioned against the
                        range and shown: generated, a visible, opaque
                        border-box block, one straight 2px solid stroke on its
                        left and no edge on any other side, as wide as that
                        stroke, with no transform, inline margin, outline,
                        shadow, image, filter, clip or mask, so nothing moves
                        it, caps either end or hides part of it, 14px outside
                        the content edge (--space-3 and the 2px stroke), 4px
                        (--space-1) beyond the range's top and bottom and as
                        tall as the range and both reaches, and the range's
                        first and last blocks meet its edges, so the rail ends
                        just past them; an item host's rail sits 14px outside
                        the left edge of its list, reached back across the
                        list's indentation, its ends sit 2px inside the item,
                        its last block meets the item's bottom and its first
                        keeps no top margin, since the marker's line may hold
                        it a little lower (C14.rail); the whole rail inside the
                        page and inside every clipping ancestor as this check
                        models it — a scrolling box by its scrollable extent, a
                        paint-contained box or one with content-visibility auto
                        or hidden by its padding box, a clip path only by its
                        border box (C14.clearance; see LIMITS); two ranges in a
                        row 24px (--space-5) apart, the passage buffer, the
                        nearest rendered sibling counting, and a list that
                        opens or closes on an item host as far from a range or
                        another such list beside it, the list standing alone
                        or as the first or last child of one wrapping block,
                        while item hosts of one list keep the list's own
                        spacing, and a range beside this one rather than above
                        it, in a neighboring cell or column, is not counted
                        (C14.buffer); for a
                        neutral range, the tertiary foreground, for a keyed
                        range, the value of the role its label names, and for
                        a bounded assessed range, the value of the assessment
                        its record's label names, never transparent
                        (C14.color); and, where the page
                        shows a neutral or keyed range, its label shown too,
                        a bounded assessed range's the label heading its
                        record: some of its words in an element that renders a box,
                        is seen (not hidden,
                        not at zero opacity, not skipped, its ancestors'
                        included) and whose text color is not transparent
                        (C14.label; see LIMITS). An annotation range's color
                        and its label's words are C12's; a keyed range whose
                        label fails C13.key is not judged for its color. A
                        range a closed disclosure keeps from being seen is
                        judged, its scope rail and a neutral or keyed range's
                        label, by the runner once it
                        is open; one still collapsed then fails C14.rail (an
                        annotation range C12 holds too fails C12.range); one
                        that renders no box draws nothing and is not judged. A
                        rendered or held range counts as a governed element
     C15 scope underline (surface-treatments) applies to every
                        .surface-scope-underline in scope: a neutral underline
                        and Review Semantics' passage mark share one line.
                        Syntax: it is inert, never a link, a control or a
                        focusable or editable element, never composed onto one
                        or set inside one (C15.attach).
                        Computed, on each rendered underline: one solid
                        underline and no other decoration line, 2px thick,
                        0.36em below the baseline as the element's own font
                        size resolves it, to within 0.5px, unbroken through
                        descenders (skip-ink none), never transparent
                        (C15.line); an inline element whose words keep their
                        parent's color, with no fill or background image, no
                        border and no padding, and never display: contents,
                        which keeps the words and drops the line (C15.words);
                        and, for a neutral
                        underline, the tertiary foreground (C15.color). A
                        passage mark's line color is C12's. An underline a
                        closed disclosure keeps from being seen is judged by
                        the runner once it is open, as C12's elements are; one
                        still collapsed then fails C15.line. A rendered or
                        held underline counts as a governed element
     C16 sequence       (surface-document) applies to every .doc-sequence and
                        .doc-sequence-step. A right-to-left sequence is not yet
                        served and fails C16.direction alone. A sequence draws
                        the hierarchy rail's geometry, the 1px solid --line-2
                        rule at the --space-4 inset, as its own plain border,
                        its one rail: no border image, background line,
                        shadow, filter, clip, mask, outline or ::before or
                        ::after of the sequence restyles, cuts or doubles it
                        (C16.rail). It sets its steps --space-5 apart in one
                        column, and no step adds a margin to that (C16.gap); it
                        carries no .doc-hierarchy, whose meaning is containment
                        (C16.hierarchy); and it holds only steps, at least
                        one, as a step sits only directly in a sequence
                        (C16.step). Its content stays inside its width
                        (C16.overflow). Each step opens on its .doc-label
                        (C16.label); draws no border, shadow, background line,
                        border image, outline or ::after on its own box and
                        carries no .doc-hierarchy, so the sequence keeps one
                        continuous rail (C16.segment); and lies, with any
                        content overflowing it, wholly within the sequence's
                        box, or one fragment of it, so the rail reaches it,
                        the last step's body included (C16.reach). Its ::before
                        is its node: drawn and visible (C16.node), a 7px
                        round ring, 1px solid, placed by the step and moved by
                        no margin or transform (C16.ring), in --fg-3
                        (C16.color), with no fill, image, glow, shadow, filter,
                        clip, mask or outline (C16.fill), centered within 0.5px
                        on the rail's rule and on the first line of the step's
                        label, read from the label's content box (C16.center),
                        and held whole by every clipping ancestor and the page,
                        3px left of the sequence's border box (C16.clearance).
                        Under print media a step computes break-inside: avoid
                        or avoid-page, which hold on paper, never avoid-column
                        alone (C16.print), and one broken across two fragments
                        although a single one of its multi-column container
                        would hold it fails C16.split. A sequence a closed
                        disclosure holds is judged open by the runner, as
                        C12's elements are; one still collapsed then fails
                        C16.rail
     C17 marker         (surface-treatments) applies to every .surface-marker
                        in scope: one anatomy for every dot, square and hollow
                        dot a surface draws beside a label. Review Semantics'
                        evidence and state marks draw it on their own ::before,
                        which C12 judges. Syntax: a marker takes at most one
                        shape (--dot, --square or --hollow) and one size (--sm,
                        --md or --lg), and no other modifier, so a hollow
                        marker is never square (C17.shape); it is inert and one
                        treatment: never a link, a control or a focusable or
                        editable element, and never also an element of the
                        annotation composition (a .doc-mark among them), a
                        bordered label or emphasis chip, a filled shape or its
                        ink, a labeled range, a scope underline, a sequence or
                        its step, a rail, a panel, a compact action or a text
                        role (C17.attach). A marker that fails either is not
                        judged further: conflicting modifiers name no one
                        anatomy, and a marker composed onto another element
                        is that element. Computed, on each rendered marker: one
                        empty box, holding no element and no visible text, an
                        inline-block or a block where a flex or grid parent
                        blockifies it, border-box sized, neither grown nor
                        shrunk by a flex row and moved by no transform, and
                        square at the registered size its modifier names:
                        10px with --sm or none, 12px with --md, 30px with --lg
                        (C17.box); a dot's and a hollow dot's every corner at
                        least half the side, and a square's at most the
                        registered 2px, a percentage resolved against the box
                        (C17.corner); a filled marker its color at 100% —
                        --surface-marker-color as it resolves at the marker, or
                        the tertiary foreground — never transparent, with no
                        background image, shadow, outline or filter, at full
                        opacity, and no border but one 1px solid edge alike
                        on all four sides, which a composing surface may draw
                        where the marker's color is its field's (C17.fill); a
                        hollow marker unfilled, inside a 2px dashed border on
                        all four sides in that color, never transparent, with
                        no background image, shadow, outline or filter, at
                        full opacity (C17.hollow). A marker
                        a closed disclosure keeps from being seen is judged by
                        the runner once it is open, as C12's elements are; one
                        still collapsed then fails C17.box. A rendered or held
                        marker counts as a governed element
     C18 record         (Review Semantics) applies to every .review-record in
                        scope: one decision shown on its own, outside a
                        reviewed document's annotation, as a panel or,
                        declared with data-record-presentation="node", as a
                        decision node in a diagram. Syntax: its
                        data-review is proposed, open, accepted or declined,
                        never none, which draws no record (C18.vocab); its
                        presentation is the panel, with no attribute, or
                        "node", and a node sits in a diagram, inside an svg
                        or an element whose role is img (C18.presentation); in
                        fields of its own (data-record-field) it names exactly
                        one object, one actor and one scope, and any
                        conditions, each in words that no style inside the
                        record hides, with no other field and no field inside
                        another (C18.fields); it is inert: never a link, a
                        control, a focusable or editable element, a compact
                        action, a call to action or an attention edge, and
                        holding none, nor set inside a link, a control, an
                        editable element, a compact action, a call to action
                        or an attention edge, where a tabindex alone, such as
                        a scrolling box's, makes no host (C18.inert); and it
                        stands on its own: never an element of the annotation
                        composition or inside one, never inside another
                        record, never also a bordered label, a chip, a keyed
                        label, a marker, a range, an underline, a sequence, a
                        rail, a content-emphasis panel, the neutral shape or a
                        text role, a node never a separate surface or a
                        perimeter and holding no outcome label, and carrying
                        no evidence, state or assessment attribute
                        (C18.attach). A record whose
                        role is outside that vocabulary is judged no further.
                        Its words outside its fields that no style hides name
                        its outcome, Proposed or Correction requested, Open
                        question, Accepted or Declined, and no other review
                        outcome (C18.words). A panel, computed: it is the
                        separate surface .surface-separate
                        .surface-material-page .surface-attach-free
                        .surface-elevation-flush .surface-perimeter, with no
                        .surface-fill, other material, attachment or
                        elevation; every side a 1px solid edge in the role's
                        value, --review-<role>; an outset blurred shadow in
                        that value, its bloom; its background, background
                        image, backdrop filter, corners and whole shadow the
                        owner's panel's in that role, probed beside it; and
                        nothing on it or above it at less than full opacity,
                        blended or filtered (C18.panel). Its first element child is its
                        one outcome label, .review-record-outcome, a
                        .surface-bordered-label carrying the label role,
                        .doc-label, and never a review mark, an emphasis chip
                        or a facet-bearing element, whose border is the role's
                        value and whose words name the record's outcome
                        (C18.label). Every element holding its words
                        takes a theme text role, --fg-1, --fg-2 or --fg-3, as
                        its text color, never the role's value or a fill's ink
                        (C18.text). A node, computed: it is one filled shape,
                        the record itself carrying .surface-fill or its single
                        .surface-fill descendant, whose fill and every drawn
                        edge take the role's value, --review-<role>, never
                        transparent, with no image or filter, at full
                        opacity, the record's included (C18.fill); a record
                        without one shape is judged for that alone. Every
                        element holding its words takes the role's ink,
                        --review-<role>-ink, never transparent or unresolved,
                        as its text color, or as its fill in SVG (C18.ink). A
                        record is judged at rest wherever it sits, a closed
                        disclosure included, is never held, and counts as a
                        governed element

   STATUS
     pass       no finding, and at least one governed element was checked
     fail       one or more findings
     vacuous    no governed element in scope: nothing was proven. A page that
                has not adopted the register is not a passing page.
     incomplete no finding, but C12 to C17 elements collapsed in closed
                disclosures (listed under collapsed) await the runner's
                open-state judgment, so nothing yet proves what they present.
   Neither vacuous nor incomplete is a pass.

   UNMAPPED (informational). Text-bearing elements in scope that carry no
   governed role and sit inside no element that does, with their computed
   metrics. It is the population list a consumer mapping starts from; it is
   not a finding. The cells of an unmarked table appear here.

   LIMITS
   - check() alone proves the resting state. The C9 states are proven only
     when the runner drives them.
   - C16 reads a node from its step's ::before and the step's first fragment,
     its containing block; it does not measure the ring's pixels. It holds the
     owner's literal 7px, 1px and 0.5px, not values the page could redefine,
     and --space-5 through the owner's token value, which C0 holds. Under
     emulated print media (the runner's --media print) it proves what each
     step computes; it does not paginate. Fragments it sees are a multi-column
     container's: C16.split and the fragment-aware C16.reach judge those, and
     where a printed sheet breaks is shown by printing, not checked here.
   - C16 judges the sequence's own box and pseudo-elements and each step's own
     box and ::after. It does not read paint inside a step's content: a mark a
     consumer draws on a label's or a heading's own pseudo-element, or on a
     child of the step, is outside it.
   - C3 compares each rail to its role's color token as the page resolves it;
     C0 is what holds those tokens to the owner's values.
   - check() alone does not judge what a collapsed C12, C13, C14, C15, C16 or C17 element
     presents: it lists the element under collapsed and never reports pass. The runner
     judges every element held this way, once it has opened every disclosure
     in scope and judged the link states; each ends in a judgment or a
     finding. One still collapsed then, because the runner did not open its
     disclosure or the page closed it again, fails its own reason marked
     state "collapsed": C12.label for a mark, C12.passage for a passage mark,
     C12.note for a note, C12.rail for a row, an item, a list or a list's
     key or value, C12.range for an annotation range, C13.box for a
     bordered label or an emphasis chip, C14.rail for a neutral or keyed
     labeled range, C15.line for a neutral scope underline, C16.rail for an
     ordered sequence and C17.box for a marker. One
     that left the page as its disclosure opened fails it
     marked "removed", since what it presents cannot be proven. A page that
     changes a disclosure's content after that judgment is outside this
     check, like any content a script inserts after the resting check.
   - The runner opens a disclosure by setting open, so a summary's click
     handler is not run, and it opens only the disclosures in scope: a run
     scoped inside a closed disclosure leaves that disclosure closed, and
     every element held there fails marked "collapsed". Only a <details> is
     a disclosure here. Content hidden another way (hidden="until-found",
     content-visibility outside a <details>, a shadow-DOM or slotted
     disclosure), and content the page shows by checkVisibility's test
     although a closed <details> clips it to nothing, keep their verdict at
     rest.
   - The open-state judgment covers what the C12 composition presents, the
     hierarchy rail of its elements included, and the C13 labels, C14
     ranges, C15 underlines and C17 markers a closed disclosure holds. Every other rule judges content
     in a closed disclosure at rest, the role metrics of a mark's or a list
     key's words (C1, C8) among them: a page that restyles such content only
     once a disclosure opens is not exercised there, one that restyles it
     only while a disclosure is closed is judged on that styling, and an
     element the page shows at rest and restyles later is judged as it
     rests.
   - C13 proves the computed box and edge. It does not measure what a
     display paints: a reinforcement thinner than a device pixel draws as
     partial coverage, which only a pixel measurement shows. It compares
     padding and corners with the owner's literal values (8px), not with the
     page's own --space-2 and --radius-sm, so a page that redefines either
     token cannot move the expectation with the defect. It reads width and
     max-width through computedStyleMap(); where a browser lacks it, those
     two are not judged.
   - C13 does not judge an outline, a border-image or pseudo-element paint on
     a label; they would change its visible edge unseen.
   - A held label or range counts as governed at rest, before the runner
     knows whether it renders a box once open; one that does not is then not
     judged, so a page whose only governed element is such a label or range
     is not reported vacuous.
   - C13 judges a label's color against the meanings this file knows: a
     neutral label, the emphasis chip, and Spectral State's, Evidence
     State's and Criterion Assessment's keyed labels. A review mark's color is C12's, and the color of
     an outcome label heading a decision panel is C18's. A label another
     owner composes with a color of its own fails C13.color until that owner
     is added here.
   - C13.key compares a keyed label's role with the keyed vocabulary written
     here and its words, whitespace collapsed and case aside, with its axis
     and role. It reads the words as text, so it does not show that they are
     seen (C14.label does, for a range's label), and it does not judge whether
     the role is the right one for the element the label names. A role
     retired from an axis, external from Spectral State, is named as retired;
     it is otherwise a role outside the vocabulary like any other, and C12
     treats a state square that names it the same way.
   - C14.record reads an assessment record's fields as text, as C13.key reads
     a label's words. It proves that the record names one assessment and
     each of its criterion, direction, scope and basis once, each led by its
     name and naming something after it; not that they are the right ones,
     that the passage the range holds is the one the scope names, or that the
     assessment follows from its basis. An assessment is authored under its
     declared criterion, and its color generates none. It does not judge the
     comparison table's assessed cells (.doc-compare-assessed), whose
     cell-local rail is surface-document.css's (tests/comparison-rail-
     fixture.html), or a record's field order or layout.
   - C0 reports a retired token that holds a value, --state-external or its
     ink, where it reads tokens: the owner defines neither, so a value is a
     page's own bridge. It does not see a reference to one: a var() naming an
     undefined token computes to its fallback, and the paint that results is
     judged where it is drawn.
   - C14 proves the computed scope rail and its lane. It reads the rail from
     the range's ::before and the range's own box, so it does not see paint a
     consumer adds elsewhere (an ::after, an outline or a border-image on the
     range, another element over the lane, a list marker hanging into it) and
     does not measure the rail's pixels. It compares the stroke, offset, reach
     and buffer with the owner's literal values, not with the page's
     --space-1, --space-3 and --space-5, and an item host's lane with its
     list's measured left edge, not with --surface-labeled-range-indent. The
     buffer at a list's edge reaches one wrapping block, as the owner's rule
     does, but over rendered children where the owner's selector counts every
     element child: a trailing script or hidden item the selector stops at is
     passed over here, so the check is the stricter. It counts only a range
     stacked above, overlapping it horizontally; the owner's selector also
     reaches a wrapper laid out beside its neighbor, a grid or flex column,
     which such a host composes for itself. Its clearance test covers the page
     and clipping ancestors (scrolling, paint containment, content-visibility
     and clip paths). It approximates a clip path by its ancestor's border
     box, so an inset clip path that cuts the rail passes; it does not parse
     clip-path shapes. It enforces the 14px lane, not the recommended 24px of
     narrow side padding, and a scrolling box's extent, not what is scrolled
     into view. It reads the rail on the left: a right-to-left page is not
     judged, and CSS zoom mixes the coordinates it compares.
   - C14.label proves that some words of a shown neutral or keyed range's
     label sit in an element that renders a box, that checkVisibility() shows
     (display, visibility, opacity and content-visibility, its ancestors'
     included) and whose text color is not transparent. It does not judge
     clipping or a clip path on the label, its position, or its words' size
     or contrast: where the label carries a text role, such as .doc-label, C1
     judges that role's metrics and color, and a label without one is judged
     by none of these.
   - C12.label judges a review mark's rendered words, not its opacity, so an
     annotation range opened by a mark at zero opacity passes.
   - C14 and C12 prove that a range is drawn and opened as the contract
     says, not that it covers the right content: which blocks a judgment
     covers stays with the author and the reviewer, as C12's semantic
     assignment does. Likewise C15 and C12 prove a passage mark's line, not
     that it underlines the right words, and C12 does not require a decided
     judgment's note to be named by a passage mark.
   - C15 proves the computed line: its style, thickness, offset against 0.36
     of the element's computed font size, skip-ink and color, and that the
     words keep their parent's color and their box. It does not measure the
     painted line, how far it paints past the line box, or its distance from
     a note or the next line, and a decoration a descendant draws, a link's
     own line, is the descendant's. A keyword thickness or offset (auto,
     from-font) fails, since no length can be compared. It does not judge a
     cursor, an outline or a box-shadow on the words, which the contract
     excludes, and it knows controls by element, role, tabindex and
     contenteditable only.
   - C12 judges a note's attachment in a block list item by computed boxes:
     the note's own top margin after the item's text, or the box gap from the
     block before it. It sets a minimum, so it does not detect a gap doubled
     by a host's own layout, and it does not measure painted clearance from
     the line under the words to the note's label.
   - C12 compares a mark with its role token as it resolves at the mark. It
     does not independently establish that a local rebinding of that token is
     authorized: adopted role bindings stay governed by review-semantics.md,
     and a local exception requires the applicable explicit authorization.
   - C0 reads tokens at the scope root and at governed elements. A region that
     redefines a token but holds no governed text is outside this check at
     page scope; scope the check to it to test it.
   - An element hidden with display: none computes the same metrics and is
     checked like any other by C0-C8. Content a script inserts after the
     resting check is checked by C9 only (its link class and states), not by
     C0-C8.
   - C9 reads each state once its transitions have been finished, under an
     emulated reduced-motion preference: it proves the settled state, not how
     long the state takes to arrive.
   - C11 measures rendered text lines, to within 0.5px, by the center of each
     line that shows a visible character. A group none of whose lines renders
     is not measured; counts reports measured and unmeasured groups, and
     structured blocks that declare no groups, apart, so neither is read as a
     passing group. A pass covers the declared groups only.
   - C8 compares family, size and weight only. It never compares letter
     case, leading, tracking or color; C1 compares case only for the roles
     whose matrix entry declares a transform, four of the fourteen.
   - A valid profile exempts its members' own text from C8: check()
     reports each member with its computed metrics under `profiles` but
     compares it against no role, so a profile narrows what a pass proves.
   - C17 compares a marker's size, its square corner and its edges with the
     owner's literal values (10px, 12px, 30px, 2px and 1px), not with the
     page's --surface-marker-* properties, so a page that redefines one
     cannot move the expectation with the defect. It reads the marker's own
     box and computed paint, its own opacity included: a pseudo-element on
     the marker, another element laid over it, or an ancestor's opacity, is
     outside it, and it does not measure pixels.
     It compares the paint with --surface-marker-color as it resolves at the
     marker, so it proves that a marker is drawn in its own color, not that
     the color is the one its meaning assigns, and it does not judge whether
     a visible label stands beside the marker: both stay with the author. So
     a filled marker in lavender-gray, which the owner draws only hollow,
     passes here. It admits the one 1px solid edge on any filled marker, not
     only on one whose color is its field's, which it cannot tell.
   - C18 judges a record at rest, from its markup and its computed styles,
     wherever it sits: one a closed disclosure holds, or one that renders no
     box, is judged as it rests, so it does not show that a record or its
     words are seen. It reads the outcome and the fields as text. Words are
     hidden to it only through display or zero opacity on the element holding
     them or on one between that element and the record in the document
     tree, or through the visibility that element computes, which a style on
     the record or around it can also set. A field names something only
     through a letter or number it shows, so a field whose words a child
     hides that way names nothing, punctuation left around them included. It
     proves that a record names an object, an actor and a scope, not that
     they are the right ones or that its letters form a name, that a
     condition it omits is immaterial, or that the decision was made. Its
     inert rule binds every .review-record, a node in a static figure
     included. An inspectable decision node in an interactive diagram that
     admits Review State (review-semantics.md v0.5) is the diagram's own
     selectable mark, never a .review-record, so C18 does not judge it; the
     panel the diagram's inspector shows for its record is one, judged as any
     panel. It
     compares a node's fill with --review-<role> and its words with
     --review-<role>-ink, and a panel's edge, its bloom's color and its
     outcome label's border with --review-<role>, as each resolves at the
     record, an unresolved one read as transparent, which fails, so it proves
     that a record is drawn in its role's binding, not that the binding is
     FILL PAINT's ink for that color (tests/fill-paint-fixture.html holds
     that) or that the bloom takes PERIMETER PAINT's dose. A panel's bloom is
     any outset blurred shadow in the role's value, at any opacity above
     zero; its blur, spread and dose are surface-treatments.css's. It reads
     an HTML shape's background and border and an SVG shape's fill and
     stroke, not paint a pseudo-element or another element lays over the
     record. It knows a node by its declaration and its place inside an svg
     or an element whose role is img; it cannot tell a diagram from a status
     board drawn as one. It compares a panel's words with the values the
     theme's text roles resolve to, so a word in another color of equal value
     passes: in light the open ink, #6A637F, is --fg-1's value. It compares a panel's
     material, corners and shadow with the owner's panel probed beside it, so
     it proves the record is drawn as the owner draws a panel there, not that
     the owner's values are right. It knows a
     control by element, role, tabindex, contenteditable and class, and a
     host a record is set inside by element, role, contenteditable and class:
     a tabindex alone, such as a scrolling box's, makes no host. It does not
     judge a cursor or a hover, press or focus rule.
*/
(function (global) {
  'use strict';

  const SANS = 'var(--font-sans)';
  const MONO = 'var(--font-mono)';
  const MATRIX = [
    { role: 'doc-title',            sel: '.doc-title',            family: SANS, size: '--fs-h1',      weight: '--fw-regular',    lh: '--lh-heading', tracking: '--tracking-tight',  color: '--fg-1', heading: true },
    { role: 'doc-section-title',    sel: '.doc-section-title',    family: SANS, size: '--fs-h2',      weight: '--fw-regular',    lh: '--lh-heading', tracking: '--tracking-tight',  color: '--fg-1', heading: true },
    { role: 'doc-subsection-title', sel: '.doc-subsection-title', family: SANS, size: '--fs-h3',      weight: '--fw-light',      lh: '--lh-heading', tracking: '--tracking-tight',  color: '--fg-1', heading: true },
    { role: 'doc-deep-title',       sel: '.doc-deep-title',       family: SANS, size: '--fs-body',    weight: '--fw-medium',     lh: '--lh-heading', tracking: '--tracking-normal', color: '--fg-1', heading: true },
    { role: 'doc-body',             sel: '.doc-body',             family: SANS, size: '--fs-body',    weight: '--fw-extralight', lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', body: true },
    { role: 'doc-lede',             sel: '.doc-lede',             family: SANS, size: '--fs-body',    weight: '--fw-extralight', lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', body: true },
    { role: 'doc-entry-title',      sel: '.doc-entry-title',      family: SANS, size: '--fs-body',    weight: '--fw-light',      lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', transform: 'none' },
    { role: 'quotation',            sel: '.doc-quote > p',        family: SANS, size: '--fs-body',    weight: '--fw-extralight', lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', body: true },
    { role: 'attribution',          sel: '.doc-quote > footer',   family: MONO, size: '--fs-caption', weight: '--fw-light',      lh: 1.4,            tracking: '--tracking-wide',   color: '--fg-3' },
    { role: 'doc-label',            sel: '.doc-label',            family: MONO, size: '--fs-caption', weight: '--fw-light',      lh: '--lh-tight',   tracking: '--tracking-wide',   color: '--fg-3', transform: 'uppercase' },
    { role: 'doc-meta',             sel: '.doc-meta',             family: MONO, size: '--fs-caption', weight: '--fw-light',      lh: 1.4,            tracking: '--tracking-wide',   color: '--fg-3', transform: 'none' },
    { role: 'doc-pre',              sel: '.doc-pre',              family: MONO, size: '--fs-small',   weight: '--fw-light',      lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1' },
    { role: 'doc-toc-link',         sel: '.doc-toc-link',         family: MONO, size: '--fs-small',   weight: '--fw-light',      lh: '--lh-tight',   tracking: '--tracking-tight',  color: '--fg-1', transform: 'none' },
    { role: 'doc-table-cell',       sel: '.doc-table-cell',       family: MONO, size: '--fs-small',   weight: '--fw-light',      lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1' },
    { role: 'doc-compare-head',     sel: '.doc-compare-head',     family: SANS, size: '--fs-small',   weight: '--fw-regular',    lh: '--lh-tight',   tracking: '--tracking-normal', color: '--fg-1', transform: 'none' },
    { role: 'doc-compare-cell',     sel: '.doc-compare-cell',     family: SANS, size: '--fs-small',   weight: '--fw-light',      lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', transform: 'none' },
    { role: 'doc-compare-summary',  sel: '.doc-compare-summary',  family: SANS, size: '--fs-small',   weight: '--fw-regular',    lh: '--lh-body',    tracking: '--tracking-normal', color: '--fg-1', transform: 'none' },
  ];
  /* C0: the values colors_and_type.css gives the tokens the matrix, the rails
     and the link states resolve through. */
  const TOKENS = {
    '--fs-h1': '48px', '--fs-h2': '36px', '--fs-h3': '28px', '--fs-body': '24px', '--fs-small': '18px', '--fs-caption': '14px',
    '--fw-extralight': '200', '--fw-light': '300', '--fw-regular': '400', '--fw-medium': '500',
    '--lh-heading': '1.12', '--lh-body': '1.45', '--lh-tight': '1.2',
    '--tracking-tight': '-0.02em', '--tracking-normal': '0', '--tracking-wide': '0.08em',
    '--space-4': '16px', '--space-5': '24px',
    '--font-sans': "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    '--font-mono': "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace",
    '--ask-emphasis-magenta': '#FF00FF', '--ask-emphasis-violet': '#AA40FF', '--ask-emphasis-cyan': '#00BEFF',
  };
  /* The theme roles take the owner's light or dark value, never a third. */
  const THEME_TOKENS = {
    '--fg-1': ['#6A637F', '#D4C6E1'],
    '--fg-3': ['rgba(130, 115, 153, 0.62)', 'rgba(212, 198, 225, 0.48)'],
    '--line-1': ['rgba(255, 255, 255, 0.45)', 'rgba(212, 198, 225, 0.22)'],
    '--line-2': ['rgba(255, 255, 255, 0.22)', 'rgba(212, 198, 225, 0.10)'],
  };
  /* Tokens the owner retired, which hold no value anywhere C0 reads tokens: Spectral State v2.0
     removed external from the state vocabulary, its token and its ink, with no alias or bridge. */
  const RETIRED_TOKENS = { '--state-external': 'Spectral State v2.0', '--state-external-ink': 'Spectral State v2.0' };
  /* The words naming external as retired, shared by the label, the mark and the token. */
  const EXTERNAL_RETIRED = 'external is retired in Spectral State v2.0: provenance is not a state';
  /* The roles a presentation assignment may bind (patterns/output-artifact/README.md).
     C0 checks the theme roles above; the others are recorded, not verified. */
  const ASSIGNABLE = { '--bg-from': 1, '--bg-to': 1, '--bg-gradient': 1, '--bg-edge': 1, '--fg-1': 1, '--fg-2': 1, '--fg-3': 1,
    '--line-1': 1, '--line-2': 1, '--artifact-line': 1, '--artifact-line-soft': 1 };
  /* C3: one geometry, one color per role. An emphasis rail on document text is an
     authorial callout and is always magenta; any other emphasis rail keeps the
     three accents surface-treatments sanctions. check-type-roles.mjs R7 pins the
     quotation, callout and treatment-rail colors here to the owner's rules. */
  const RAIL = { width: 2, style: 'solid', inset: '--space-4' };
  const HIERARCHY_RAIL = { width: 1, style: 'solid', color: 'var(--line-2)', inset: '--space-4' };
  /* C16: the ordered sequence draws the hierarchy rail's geometry, and each direct step one
     unfilled ring of this diameter and ring width, in this color, centered on the rail and on
     its label's first line; its steps sit this space apart. check-type-roles.mjs R7 holds these
     equal to surface-document.css. */
  const SEQUENCE_NODE = { diameter: 7, ring: 1, color: 'var(--fg-3)', gap: '--space-5' };
  const SEQUENCE = '.doc-sequence';
  const SEQUENCE_STEP = '.doc-sequence-step';
  const RAIL_COLOR = {
    quotation:    { sel: '.doc-quote',             colors: ['var(--ask-emphasis-violet)'] },
    preformatted: { sel: '.doc-pre',               colors: ['var(--ask-emphasis-magenta)'] },
    callout:      { sel: '.surface-emphasis-rail', colors: ['var(--ask-emphasis-magenta)'] },
    emphasis:     { sel: '.surface-emphasis-rail', colors: ['var(--ask-emphasis-magenta)', 'var(--ask-emphasis-violet)', 'var(--ask-emphasis-cyan)'] },
  };
  /* Document text: a rail carrying one of these, or holding one, is an authorial callout. A rail that is
     itself a quotation or a block is judged by that role first (railKind). */
  const DOCUMENT_TEXT = '.doc-body, .doc-lede, .doc-group, .doc-prose, .doc-section, .doc-titled, .doc-labeled, .doc-quote, .doc-pre';
  /* C9: the states surface-text-link.css declares, as the page must compute
     them. check-type-roles.mjs R7 holds this matrix equal to that file. */
  const LINK_STATES = {
    rest:  { line: 'underline', thickness: '1px', color: 'color-mix(in srgb, var(--ask-emphasis-magenta) 50%, transparent)', opacity: '1' },
    hover: { line: 'underline', thickness: '1px', color: 'var(--ask-emphasis-magenta)', opacity: '1' },
    focus: { line: 'underline', thickness: '2px', color: 'var(--fg-1)' },
  };
  const ROLE_CLASSES = ['doc-title', 'doc-section-title', 'doc-subsection-title', 'doc-deep-title', 'doc-body', 'doc-lede',
    'doc-label', 'doc-meta', 'doc-code', 'doc-quote', 'doc-pre', 'doc-pre-part', 'doc-toc-link', 'doc-table-cell', 'doc-entry-title',
    'doc-compare-head', 'doc-compare-cell', 'doc-compare-summary'];
  /* Classes whose owners are not this register: their text is governed elsewhere. */
  const OTHER_OWNERS = ['surface-title', 'surface-lede', 'surface-nav-row', 'surface-badge', 'surface-action', 'surface-choice', 'surface-select', 'surface-cta', 'surface-panel-title',
    'surface-panel-support', 'surface-emphasis-chip', 'surface-disclosure-label', 'surface-disclosure-indicator', 'caption'];
  /* Anchors that are shaped objects owning their own interaction (C7). */
  const SHAPED = ['surface-action', 'surface-cta', 'surface-panel', 'surface-nav-row'];
  const INLINE_EMPHASIS = ['STRONG', 'B', 'EM', 'I', 'SUB', 'SUP', 'MARK'];
  const PASSAGE = '.doc-quote, .doc-pre';
  const RAILED = '.doc-quote, .doc-pre, .surface-emphasis-rail';
  const TEXT_LINK_HOSTS = '.doc-body, .doc-lede, .doc-quote, .doc-table-cell, .doc-meta, .doc-label, ' +
    '.doc-title, .doc-section-title, .doc-subsection-title, .doc-deep-title, .doc-toc-list';
  const BODY_ROLES = '.doc-body, .doc-lede';
  const DENSE = 'table.doc-dense-table';
  const PROFILE_FIELDS = ['name', 'selector', 'owner', 'reason', 'expected_count'];
  const TOL = 0.05;
  /* A computed box-shadow as layers: { inset, lens (px, in order), color }. */
  function shadows(v) {
    if (!v || v === 'none') return [];
    const out = [];
    let depth = 0, cur = '';
    for (const ch of v) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out.map((layer) => {
      const fn = layer.match(/[a-z-]+\([^()]*(?:\([^()]*\)[^()]*)*\)/i);
      const rest = fn ? layer.replace(fn[0], ' ') : layer;
      return { inset: /\binset\b/.test(rest), lens: [...rest.matchAll(/(-?[\d.]+)px/g)].map((m) => parseFloat(m[1])), color: fn ? fn[0] : null };
    });
  }

  function resolveScope(scope) {
    if (!scope) return document;
    if (typeof scope === 'string') {
      const el = document.querySelector(scope);
      if (!el) throw new Error('scope not found: ' + scope);
      return el;
    }
    return scope;
  }
  const px = (v) => (v === 'normal' ? 0 : parseFloat(v));
  const firstFamily = (f) => f.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
  const path = (el) => {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && parts.length < 4; e = e.parentElement) {
      parts.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
        (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''));
    }
    return parts.join(' > ');
  };
  const text = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const hostOf = (scope) => (scope === document ? document.documentElement : scope);

  /* Probe in the element's own context: a hidden element is inserted beside it,
     read and removed, so a theme or accent scoped to an ancestor applies. */
  function probe(el, style, tag, cls) {
    const host = el.parentElement || document.body;
    const p = document.createElement(tag || 'span');
    if (cls) p.className = cls;
    if (p.tagName === 'A') p.setAttribute('href', '#');
    p.setAttribute('aria-hidden', 'true');
    p.textContent = 'x';
    p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;transition:none;' + style;
    host.appendChild(p);
    const c = getComputedStyle(p);
    const out = { color: c.color, family: c.fontFamily, border: c.borderLeftColor, decoColor: c.textDecorationColor,
      decoLine: c.textDecorationLine, decoThick: c.textDecorationThickness };
    p.remove();
    return out;
  }
  function tokenAt(el, name) {
    const v = getComputedStyle(el).getPropertyValue(name).trim();
    return v === '' ? null : v;
  }
  const token = (name) => tokenAt(document.documentElement, name);
  const normToken = (v) => (v === null ? null : v.replace(/\s+/g, '').replace(/"/g, "'").toLowerCase());
  /* Governed links every resting check() has seen, so the runner can tell a
     link a script added later from one C4 or C7 already judged. */
  const seenLinks = new WeakSet();

  function expected(entry, el) {
    const size = token(entry.size);
    const weight = token(entry.weight);
    const lhRaw = typeof entry.lh === 'number' ? String(entry.lh) : token(entry.lh);
    const trRaw = token(entry.tracking);
    const missing = [[entry.size, size], [entry.weight, weight], [String(entry.lh), lhRaw], [entry.tracking, trRaw]]
      .filter(([, v]) => v === null).map(([n]) => n);
    if (missing.length) return { missing };
    const sizePx = parseFloat(size);
    const trackingPx = /em$/.test(trRaw) ? parseFloat(trRaw) * sizePx : parseFloat(trRaw) || 0;
    const pr = probe(el, `color:var(${entry.color});font-family:${entry.family}`);
    return { family: firstFamily(pr.family), size: sizePx, weight: parseFloat(weight),
      lineHeight: parseFloat(lhRaw) * sizePx, tracking: trackingPx, color: pr.color };
  }

  /* The rail an element draws, judged against its role's geometry and color:
     'rail' | 'none' | 'width' | 'color' | 'inset'. */
  function railKind(el) {
    if (el.matches(RAIL_COLOR.quotation.sel)) return 'quotation';
    if (el.matches(RAIL_COLOR.preformatted.sel)) return 'preformatted';
    return el.matches(DOCUMENT_TEXT) || el.querySelector(DOCUMENT_TEXT) ? 'callout' : 'emphasis';
  }
  function railOf(el) {
    const c = getComputedStyle(el);
    const w = px(c.borderLeftWidth);
    if (c.borderLeftStyle === 'none' || c.borderLeftStyle === 'hidden' || w === 0) return 'none';
    if (c.borderLeftStyle !== RAIL.style || Math.abs(w - RAIL.width) > TOL) return 'width';
    if (!RAIL_COLOR[railKind(el)].colors.some((v) => probe(el, `border-left:2px solid ${v}`).border === c.borderLeftColor)) return 'color';
    if (Math.abs(px(c.paddingLeft) - parseFloat(TOKENS[RAIL.inset])) > TOL) return 'inset';
    return 'rail';
  }

  /* Links whose interaction this register governs: every contents link, and
     every C7 link — an anchor in document text that is neither a shaped
     object nor an image wrapper. */
  function isGovernedLink(a) {
    if (a.classList.contains('doc-toc-link')) return true;
    if (!a.matches('a[href]')) return false;
    if (SHAPED.some((k) => a.classList.contains(k))) return false;
    if (!a.textContent.trim() && a.querySelector('img, svg, picture, video')) return false;
    return !!a.closest(TEXT_LINK_HOSTS);
  }

  /* The hierarchy rail: 'rail' | 'none' | 'width' | 'color' | 'inset'. */
  function hierarchyRailOf(el) {
    const c = getComputedStyle(el);
    const w = px(c.borderLeftWidth);
    if (c.borderLeftStyle === 'none' || c.borderLeftStyle === 'hidden' || w === 0) return 'none';
    if (c.borderLeftStyle !== HIERARCHY_RAIL.style || Math.abs(w - HIERARCHY_RAIL.width) > TOL) return 'width';
    if (probe(el, `border-left:1px solid ${HIERARCHY_RAIL.color}`).border !== c.borderLeftColor) return 'color';
    if (Math.abs(px(c.paddingLeft) - parseFloat(TOKENS[HIERARCHY_RAIL.inset])) > TOL) return 'inset';
    return 'rail';
  }

  /* One compound at the end of a selector: what the selector finally selects. */
  function lastCompound(sel) {
    let depth = 0, quote = null, cut = 0;
    for (let i = 0; i < sel.length; i++) {
      const ch = sel[i];
      if (quote) { if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (depth === 0 && /[\s>+~]/.test(ch)) cut = i + 1;
    }
    return sel.slice(cut).trim();
  }
  function hasTopLevelComma(sel) {
    let depth = 0, quote = null;
    for (const ch of sel) {
      if (quote) { if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (ch === ',' && depth === 0) return true;
    }
    return false;
  }
  /* A list, at the top level or inside :is() / :where() / :matches(). */
  function isList(sel) {
    if (hasTopLevelComma(sel)) return true;
    for (const m of sel.matchAll(/:(?:is|where|matches|-webkit-any)\(/gi)) {
      let depth = 1, quote = null;
      for (let i = m.index + m[0].length; i < sel.length && depth > 0; i++) {
        const ch = sel[i];
        if (quote) { if (ch === quote) quote = null; continue; }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === '(' || ch === '[') depth++;
        else if (ch === ')' || ch === ']') depth--;
        else if (ch === ',' && depth === 1) return true;
      }
    }
    return false;
  }
  /* What a compound names once every pseudo-class, pseudo-element and
     attribute test is removed: span:not(.x) names span, :not(.x) nothing. */
  function namedPart(compound) {
    let out = '', i = 0;
    while (i < compound.length) {
      const ch = compound[i];
      if (ch === '[' || ch === ':') {
        if (ch === ':') { i++; if (compound[i] === ':') i++; while (i < compound.length && /[\w-]/.test(compound[i])) i++; if (compound[i] !== '(') continue; }
        let depth = 0, quote = null;
        for (; i < compound.length; i++) {
          const c = compound[i];
          if (quote) { if (c === quote) quote = null; continue; }
          if (c === '"' || c === "'") { quote = c; continue; }
          if (c === '(' || c === '[') depth++;
          else if (c === ')' || c === ']') { depth--; if (depth === 0) { i++; break; } }
        }
        continue;
      }
      out += ch; i++;
    }
    return out;
  }

  /* A character that shows: neither space nor a format or separator character. */
  const VISIBLE = /[^\s\p{Cf}\p{Z}]/u;
  /* Whether the page shows an element: a box, outside skipped content, visible and not transparent. */
  const seen = (el) => typeof el.checkVisibility !== 'function' || el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /* A C12 element is collapsed when a closed disclosure keeps it from being seen: it
     sits in a closed <details>, anywhere but in that disclosure's summary, at any
     depth of nesting, and the page does not show it there. */
  function collapsed(el) {
    let inside = false;
    for (let d = el.closest('details'); d && !inside; d = d.parentElement && d.parentElement.closest('details')) {
      const summary = [...d.children].find((k) => k.localName === 'summary');
      inside = !d.open && !(summary && summary.contains(el));
    }
    return inside && !seen(el);
  }
  /* The collapsed C12 elements resting checks held, each with its case container, its
     kind and the judgments of what it presents, which interaction.collapsed() runs once
     every disclosure in scope is open. */
  const held = new Map();
  /* The composition's elements, a list's keys and values included; per kind, its noun and the
     reason and basis it fails with when it cannot be judged open. */
  const COMPOSITION = '.doc-mark, mark.doc-passage-mark, .doc-annotation-note, .doc-annotation-item, .doc-annotations, .doc-annotation-list, .doc-annotation-range';
  /* C13: the bordered label (surface-treatments.css). The emphasis chip joins it there by selector
     grouping; a review mark joins it by carrying the class. */
  const BORDERED = '.surface-bordered-label, .surface-emphasis-chip';
  /* The owner's values, as literals: padInline is --space-2 and corner --radius-sm in colors_and_type.css. */
  const LABEL_BOX = { padBlock: 2, padInline: 8, border: 1, corner: 8, margin: 1, width: 'max-content', maxWidth: 'calc(100% - 2px)', dose: { light: 1, dark: 0 } };
  /* C14: the labeled range (surface-treatments.css), whose scope rail is its ::before. The owner's
     values, as literals: offset is --space-3 plus the 2px stroke, reach --space-1 and the buffer
     between two ranges --space-5. */
  const LABELED = '.surface-labeled-range';
  const RANGE_RAIL = { stroke: 2, offset: 14, reach: 4, buffer: 24, inset: 2 };
  /* C15: the scope underline (surface-treatments.css). The owner's values, as literals: one solid
     2px line 0.36em below the baseline, unbroken through descenders. NOTE_ATTACH is the 12px
     (--space-3) a note keeps above it directly inside a block list item (review-semantics.css). */
  const UNDERLINED = '.surface-scope-underline';
  const SCOPE_LINE = { thickness: 2, offset: 0.36 };
  const NOTE_ATTACH = 12;
  /* C17: the marker (surface-treatments.css). The owner's values, as literals: its three sizes, the
     square's corner, the hollow marker's dashed edge, and the one solid edge a composing surface may
     draw around a filled marker whose color is its own field's. */
  const MARKED = '.surface-marker';
  const MARKER = { sizes: { sm: 10, md: 12, lg: 30 }, square: 2, hollow: 2, edge: 1 };
  const MARKER_SHAPES = ['dot', 'square', 'hollow'];
  const MARKER_SIZES = ['sm', 'md', 'lg'];
  /* C13: a keyed label, Spectral State's, Evidence State's or Criterion Assessment's state, evidence
     or assessment in words on the shared bordered label (spectral-state.css, evidence-state.css,
     criterion-assessment.css). Per axis: its class, the word that names it and its keyed roles;
     neutral, not yet testable and unassessed take no keyed label. */
  const KEYED = '.state-label, .evidence-label, .assessment-label';
  const KEYED_AXES = {
    state: { cls: 'state-label', word: 'State', roles: ['earned', 'partial', 'deflated', 'structural', 'held', 'proposed'] },
    evidence: { cls: 'evidence-label', word: 'Evidence', roles: ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved'] },
    assessment: { cls: 'assessment-label', word: 'Assessment', roles: ['favorable', 'caution', 'adverse'] } };
  /* C14: Criterion Assessment's assessment record, which opens a bounded assessed range: its
     four fields, each named once and led by its name. */
  const ASSESSMENT_RECORD = '.assessment-record';
  const ASSESSMENT_FIELDS = ['criterion', 'direction', 'scope', 'basis'];
  /* A keyed label's key: its axis and role where its class, attributes and words agree, or the
     defect that keeps it from being one. */
  function keyOf(el) {
    const axes = Object.keys(KEYED_AXES).filter((a) => el.classList.contains(KEYED_AXES[a].cls));
    if (axes.length !== 1) return { defect: 'a keyed label names exactly one axis: .state-label, .evidence-label or .assessment-label, never two' };
    const axis = axes[0], k = KEYED_AXES[axis];
    if (!el.classList.contains('surface-bordered-label')) return { defect: 'a keyed label is the shared bordered label: it carries .surface-bordered-label' };
    if (el.matches('.surface-emphasis-chip, .doc-mark')) return { defect: 'a keyed label is neither an emphasis chip nor an annotation mark: inside the composition state keeps its square and evidence its dot' };
    const others = ['review', 'evidence', 'state', 'assessment'].filter((f) => f !== axis && el.hasAttribute('data-' + f));
    if (others.length) return { defect: 'a keyed label carries its own axis\'s attribute and no other facet', facets: others };
    const v = el.getAttribute('data-' + axis);
    if (axis === 'state' && v === 'neutral') return { defect: 'neutral asserts no state: it takes no keyed label', value: v };
    if (axis === 'state' && v === 'external') return { defect: EXTERNAL_RETIRED + ', so no keyed label names it: an element owned elsewhere takes neutral metadata or a neutral Source // External label, a plain bordered label, beside whatever state it asserts, or none', value: v };
    if (axis === 'evidence' && v === 'not-yet-testable') return { defect: 'not yet testable takes no keyed label: it keeps its whole contract, lavender-gray, a dashed rail, a hollow marker and its visible label', value: v };
    if (axis === 'assessment' && v === 'unassessed') return { defect: 'unassessed asserts no assessment: it takes no keyed label', value: v };
    if (!k.roles.includes(v || '')) return { defect: 'a keyed ' + axis + ' label names a role in its keyed vocabulary', value: v };
    const role = v.replace(/-/g, ' ');
    const want = k.word + ' // ' + role.charAt(0).toUpperCase() + role.slice(1);
    const words = el.textContent.replace(/\s+/g, ' ').trim();
    if (words.toLowerCase() !== want.toLowerCase()) return { defect: 'a keyed label\'s words are its axis and its role, "' + want + '": color never names the axis alone', words };
    /* An assessment label never stands alone: it heads the record that names its criterion. */
    if (axis === 'assessment' && !(el.parentElement && el.parentElement.matches(ASSESSMENT_RECORD))) {
      const head = el.parentElement && el.parentElement.matches(LABELED) && el.parentElement.firstElementChild === el;
      return { defect: head
        ? 'an assessment label never opens a range by itself: a bounded assessed range opens with its assessment record, which the label heads and which names the criterion, its direction, the scope assessed and the basis'
        : 'an assessment label never stands alone: it heads an assessment record, which names the criterion, its direction, the scope assessed and the basis' };
    }
    return { axis, v };
  }
  /* An assessment record's defect, or null: it opens a labeled range outside the composition, its
     first child its one keyed assessment label, one assessment on one axis, and its own children
     the four fields, each once, led by its name and naming something after it. */
  function recordDefect(rec) {
    const range = rec.parentElement;
    if (!range || !range.matches(LABELED) || range.matches('.doc-annotation-range') || range.firstElementChild !== rec) {
      return { defect: 'an assessment record opens its bounded assessed range: it is the first child of a labeled range, never set alone in text or in a comparison table, whose assessed cells keep their cell-local rail, and never an annotation range\'s' };
    }
    if (range.closest('table, .doc-compare-assessed')) {
      return { defect: 'a bounded assessed range never sits in a table: a comparison table\'s assessed cells keep their cell-local rail and take no record', table: path(range.closest('table, .doc-compare-assessed')) };
    }
    const facets = ['review', 'evidence', 'state', 'assessment'].filter((f) => rec.hasAttribute('data-' + f));
    if (facets.length) return { defect: 'an assessment record carries no facet attribute: its one assessment is its label\'s', facets };
    const lab = rec.firstElementChild;
    if (!lab || !lab.matches('.assessment-label')) return { defect: 'an assessment record opens on its keyed assessment label, Assessment // <Role>, before its fields', first: lab ? path(lab) : null };
    const labels = rec.querySelectorAll('.assessment-label').length;
    const named = [...rec.querySelectorAll('[data-assessment]')].filter((x) => x !== lab).length;
    if (labels !== 1 || named) return { defect: 'one assessment: an assessment record names one, on its one keyed label, and multiple assessments take separate records and ranges', labels, named };
    const other = rec.querySelector('.state-label, .evidence-label, .doc-mark');
    if (other) return { defect: 'one assessment on one axis: an assessment record holds no state or evidence label and no annotation mark, which name another axis', other: path(other) };
    const fields = [...rec.querySelectorAll('.assessment-field')];
    const deep = fields.filter((f) => f.parentElement !== rec);
    if (deep.length) return { defect: 'each assessment field is a child of its record, which lays them out on one wrapping line', deep: deep.map(path) };
    const names = fields.map((f) => f.getAttribute('data-field'));
    const unknown = names.filter((n) => !ASSESSMENT_FIELDS.includes(n || ''));
    if (unknown.length) return { defect: 'an assessment field is the criterion, its direction, the scope assessed or the basis: data-field criterion, direction, scope or basis, and no other', unknown };
    const missing = ASSESSMENT_FIELDS.filter((n) => !names.includes(n));
    if (missing.length) return { defect: 'an assessment record names the criterion, its direction, the scope assessed and the basis: without its ' + missing.join(' and ') + ' field the assessment is unscoped', missing };
    const twice = ASSESSMENT_FIELDS.filter((n) => names.filter((x) => x === n).length > 1);
    if (twice.length) return { defect: twice.includes('criterion')
      ? 'one assessment under one criterion: a record naming two criteria is two assessments, which take separate records and ranges'
      : 'an assessment record names each of its criterion, direction, scope and basis once', twice };
    const roleless = fields.filter((f) => !f.classList.contains('doc-meta'));
    if (roleless.length) return { defect: 'an assessment field keeps the document\'s metadata role: it carries .doc-meta', fields: roleless.map(path) };
    for (const f of fields) {
      const n = f.getAttribute('data-field');
      const words = f.textContent.replace(/\s+/g, ' ').trim();
      const lead = n + ' //';
      if (!words.toLowerCase().startsWith(lead) || !/[\p{L}\p{N}]/u.test(words.slice(lead.length))) {
        return { defect: 'an assessment field\'s words are led by its name, "' + lead + ' …", and name something after it: an empty field leaves the assessment unscoped', field: n, words: words.slice(0, 80) };
      }
    }
    if (!rec.nextElementSibling) return { defect: 'a bounded assessed range assesses one contiguous passage: at least one block follows its record inside the range' };
    return null;
  }
  const HELD_SEL = COMPOSITION + ', .doc-annotation-list > dt, .doc-annotation-list > dd';
  const HELD_KIND = { 'doc-mark': ['a mark', 'label', 'syntax'], 'doc-passage-mark': ['a passage mark', 'passage', 'computed'],
    'doc-annotation-note': ['a note', 'note', 'computed'], 'doc-annotations': ['an annotation row', 'rail', 'computed'],
    'doc-annotation-item': ['an item', 'rail', 'computed'], 'doc-annotation-list': ['an annotation list', 'rail', 'computed'],
    'doc-annotation-range': ['an annotation range', 'range', 'computed'], 'surface-labeled-range': ['a labeled range', 'rail', 'computed', 'C14'],
    'surface-emphasis-chip': ['an emphasis chip', 'box', 'computed', 'C13'], 'surface-bordered-label': ['a bordered label', 'box', 'computed', 'C13'],
    'surface-scope-underline': ['a scope underline', 'line', 'computed', 'C15'],
    'doc-sequence': ['an ordered sequence', 'rail', 'computed', 'C16'],
    'surface-marker': ['a marker', 'box', 'computed', 'C17'],
    'doc-annotation-list dt': ['a list key', 'rail', 'computed'], 'doc-annotation-list dd': ['a list value', 'rail', 'computed'] };
  const kindOf = (el) => Object.keys(HELD_KIND).find((k) => !k.includes(' ') && el.classList.contains(k)) || 'doc-annotation-list ' + el.localName;

  function check(opts) {
    const o = opts || {};
    const scope = resolveScope(o.scope);
    const all = (sel) => [...(scope.matches && scope.matches(sel) ? [scope] : []), ...scope.querySelectorAll(sel)];
    const findings = [];
    const counts = {};
    let governed = 0;
    const add = (rule, reason, el, detail) => findings.push({ rule, reason: rule + '.' + reason, element: path(el), text: text(el), ...detail });
    const roleSel = MATRIX.map((m) => m.sel).join(', ');
    /* C12 elements a closed disclosure keeps from being seen: their syntax is checked here,
       and what they present is held, with its reason codes, for the open state. */
    const collapsedHere = [];
    const heldHere = new Map();
    const hold = (el, judge, as) => {
      if (!heldHere.has(el)) {
        const control = el.closest('[data-control]');
        const kind = as || kindOf(el);
        heldHere.set(el, { container: control ? control.dataset.control : (el.closest('#conforming') ? 'conforming specimen' : null), kind, judges: [] });
        counts[kind + ' collapsed'] = (counts[kind + ' collapsed'] || 0) + 1;
        collapsedHere.push({ element: path(el), text: text(el), kind });
      }
      heldHere.get(el).judges.push(judge);
    };

    /* C0 foundation: at the scope root and wherever a governed role renders */
    const tokens = {};
    const tokenHost = hostOf(scope);
    for (const name of [...Object.keys(TOKENS), ...Object.keys(THEME_TOKENS)]) tokens[name] = tokenAt(tokenHost, name);
    /* A presentation assignment admits, for the theme roles C0 checks, the values
       it binds in the current context, only where the page root declares it by
       name with its field. Every other token keeps the owner's values, and an
       invalid declaration admits nothing. The roles C0 does not check (--fg-2,
       the field, the line overlay) are validated as names and recorded only. */
    const assigned = {};
    let assignmentReport = null;
    const contextNow = () => {
      if (tokenHost.closest('.theme-dark')) return 'dark';
      const t = document.documentElement.getAttribute('data-theme');
      if (t === 'dark' || t === 'light') return t;
      return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };
    if (o.assignment) {
      const a = o.assignment;
      const name = a && typeof a.name === 'string' && a.name.trim() ? a.name : null;
      const root = scope === document ? document.documentElement : tokenHost.closest('[data-surface-assignment]');
      const declared = root ? root.getAttribute('data-surface-assignment') : null;
      const field = root ? root.getAttribute('data-surface-field') : null;
      const context = contextNow();
      const bad = (message, detail) => add('C0', 'assignment', root || tokenHost, { assignment: name || '(unnamed assignment)', message, ...detail });
      let valid = true;
      if (!name) { bad('the assignment has no name'); valid = false; }
      else if (declared !== name) { bad('the page root does not declare this assignment', { declared }); valid = false; }
      else if (!field || !field.trim()) { bad('the assignment\'s root declares no field', { declared }); valid = false; }
      else if (typeof a.field !== 'string' || !a.field.trim()) { bad('the declaration names no field', { declared_field: field }); valid = false; }
      else if (a.field !== field) { bad('the declaration names a different field than the root', { field: a.field, declared_field: field }); valid = false; }
      const ctxs = a && a.contexts && typeof a.contexts === 'object' && !Array.isArray(a.contexts) ? a.contexts : null;
      if (!ctxs) { bad('the assignment declares no contexts'); valid = false; }
      let bound = 0;
      for (const [cname, toks] of Object.entries(ctxs || {})) {
        if (cname !== 'light' && cname !== 'dark') { bad('a context is light or dark', { context: cname }); valid = false; continue; }
        if (!toks || typeof toks !== 'object' || Array.isArray(toks)) { bad('a context binds roles to values', { context: cname }); valid = false; continue; }
        for (const [tname, v] of Object.entries(toks)) {
          if (!Object.prototype.hasOwnProperty.call(ASSIGNABLE, tname)) { bad('an assignment may bind only the assignable roles', { context: cname, token: tname }); valid = false; }
          else if (typeof v !== 'string' || !v.trim()) { bad('each assigned value is a non-empty string', { context: cname, token: tname }); valid = false; }
          else { bound++; if (cname === context && Object.prototype.hasOwnProperty.call(THEME_TOKENS, tname)) assigned[tname] = [v]; }
        }
      }
      if (ctxs && !bound) { bad('the assignment binds no role'); valid = false; }
      if (!valid) for (const k of Object.keys(assigned)) delete assigned[k];
      assignmentReport = { name, declared, field, context, valid, admitted: { ...assigned } };
    } else {
      /* A root that declares an assignment is checked against its declaration
         file, even where every role C0 checks inherits: without the file the
         check cannot tell what the assignment binds. */
      const root = scope === document ? document.documentElement : tokenHost.closest('[data-surface-assignment]');
      if (root && root.hasAttribute('data-surface-assignment')) {
        const declared = root.getAttribute('data-surface-assignment');
        const field = root.getAttribute('data-surface-field');
        add('C0', 'assignment', root, { assignment: declared || '(unnamed assignment)', message: 'the page root declares a presentation assignment, but the check received no declaration', declared, declared_field: field });
        assignmentReport = { name: null, declared, field, context: contextNow(), valid: false, admitted: {} };
      }
    }
    const drift = new Map();
    const contexts = [tokenHost, ...all(roleSel + ', ' + RAILED + ', ' + BORDERED + ', ' + LABELED + ', ' + UNDERLINED + ', .doc-hierarchy, .doc-toc-list, .doc-toc-link, .doc-table-cell, .doc-dense-table')];
    const wanted = [...Object.entries(TOKENS).map(([n, v]) => [n, [v]]), ...Object.entries(THEME_TOKENS).map(([n, v]) => [n, [...v, ...(assigned[n] || [])]])];
    for (const el of contexts) {
      const cs = getComputedStyle(el);
      for (const [name, allowed] of wanted) {
        const v = cs.getPropertyValue(name).trim();
        const got = v === '' ? null : v;
        if (allowed.some((a) => normToken(a) === normToken(got))) continue;
        const want = allowed.join(' | ');
        const k = name + '|' + got;
        if (drift.has(k)) drift.get(k).n++;
        else drift.set(k, { el, name, want, got, n: 1 });
      }
      /* A retired token holds no value: one that does is the page's own bridge. */
      for (const name of Object.keys(RETIRED_TOKENS)) {
        const got = cs.getPropertyValue(name).trim();
        if (got === '') continue;
        const k = name + '|' + got;
        if (drift.has(k)) drift.get(k).n++;
        else drift.set(k, { el, name, want: null, got, n: 1, retired: RETIRED_TOKENS[name] });
      }
    }
    for (const d of drift.values()) {
      add('C0', 'token', d.el, { token: d.name, expected: d.want, got: d.got, elements: d.n,
        ...(d.retired ? { message: EXTERNAL_RETIRED + ', and ' + d.retired + ' defines no ' + d.name + ': a page that gives it a value keeps a bridge the owner removed, where an element owned elsewhere takes neutral metadata or a neutral Source // External label' } : {}) });
    }

    /* C10 profile declarations: validated before any is used */
    const profileReport = [];
    const exempt = new Set();
    for (const p of o.profiles || []) {
      const name = p && typeof p.name === 'string' && p.name.trim() ? p.name : '(unnamed profile)';
      const fail = [];
      const note = (reason, message, detail) => { fail.push(reason); add('C10', reason, tokenHost, { profile: name, selector: p && p.selector, message, ...detail }); };
      let els = [];
      if (!p || typeof p !== 'object' || Array.isArray(p)) {
        note('field', 'a profile declaration is not an object');
      } else {
        const missing = PROFILE_FIELDS.filter((k) => (k === 'expected_count' ? !(Number.isInteger(p[k]) && p[k] > 0) : !(typeof p[k] === 'string' && p[k].trim())));
        if (missing.length) note('field', 'a profile declaration lacks ' + missing.join(', '), { missing });
        if (typeof p.selector === 'string' && p.selector.trim()) {
          let parsed = true;
          try { document.createDocumentFragment().querySelector(p.selector); } catch (e) { parsed = false; }
          if (!parsed) note('selector', 'the profile selector does not parse');
          else if (isList(p.selector)) note('selector', 'a profile names one population: its selector may not be a list, at its top level or inside :is(), :where() or :matches()');
          else {
            if (!/[.#][\w\\-]/.test(namedPart(lastCompound(p.selector)))) note('broad', 'the compound the profile selector ends in names no class or id outside its pseudo-classes and attribute tests, so it names an element type rather than a population');
            els = all(p.selector);
            if (els.length === 0) note('zero', 'the profile matches nothing in scope');
            else if (Number.isInteger(p.expected_count) && els.length !== p.expected_count) note('count', 'the profile matches a different number of elements than it declares', { expected: p.expected_count, got: els.length });
            const roleHit = els.filter((el) => el.matches(roleSel) || ROLE_CLASSES.some((k) => el.classList.contains(k)));
            if (roleHit.length) note('role', 'the profile captures elements that carry a governed role', { examples: roleHit.slice(0, 3).map(path) });
            const container = els.filter((el) => el.querySelector(roleSel + ', ' + ROLE_CLASSES.map((k) => '.' + k).join(', ') + ', ' + RAILED));
            if (container.length) note('broad', 'the profile captures a container of governed roles or passages', { examples: container.slice(0, 3).map(path) });
          }
        }
      }
      const valid = fail.length === 0;
      if (valid) for (const el of els) exempt.add(el);
      const members = valid ? els.map((el) => { const c = getComputedStyle(el); return { element: path(el), text: text(el), family: firstFamily(c.fontFamily), size: c.fontSize, weight: c.fontWeight }; }) : [];
      profileReport.push({ name, selector: p && p.selector, owner: p && p.owner, reason: p && p.reason, expected_count: p && p.expected_count,
        matched: els.length, valid, failures: fail, members });
    }

    /* C1 role metric */
    for (const entry of MATRIX) {
      const els = all(entry.sel);
      counts[entry.role] = els.length;
      governed += els.length;
      for (const el of els) {
        const want = expected(entry, el);
        if (want.missing) { add('C1', 'token', el, { role: entry.role, message: 'token not defined on this page', tokens: want.missing }); continue; }
        const c = getComputedStyle(el);
        const got = { family: firstFamily(c.fontFamily), size: px(c.fontSize), weight: parseFloat(c.fontWeight),
          lineHeight: c.lineHeight === 'normal' ? NaN : px(c.lineHeight), tracking: px(c.letterSpacing), color: c.color, transform: c.textTransform };
        const bad = {};
        if (got.family !== want.family) bad.family = [want.family, got.family];
        if (Math.abs(got.size - want.size) > TOL) bad.size = [want.size + 'px', got.size + 'px'];
        if (got.weight !== want.weight) bad.weight = [want.weight, got.weight];
        if (!(Math.abs(got.lineHeight - want.lineHeight) <= TOL)) bad.lh = [want.lineHeight.toFixed(2) + 'px', c.lineHeight];
        if (Math.abs(got.tracking - want.tracking) > TOL) bad.tracking = [want.tracking.toFixed(2) + 'px', c.letterSpacing];
        if (got.color !== want.color) bad.color = [want.color, got.color];
        if (entry.transform && got.transform !== entry.transform) bad.case = [entry.transform, got.transform];
        for (const k of Object.keys(bad)) add('C1', k, el, { role: entry.role, message: `computed ${k} differs from the role`, expected: bad[k][0], got: bad[k][1] });
      }
    }

    /* C2 body floor */
    if (token('--fs-body') !== null) {
      const body = parseFloat(TOKENS['--fs-body']);
      for (const entry of MATRIX) {
        if (!entry.body && !entry.heading) continue;
        for (const el of all(entry.sel)) {
          const s = px(getComputedStyle(el).fontSize);
          if (entry.body && Math.abs(s - body) > TOL) add('C2', 'body', el, { role: entry.role, message: 'reading text is not the Body step', expected: body + 'px', got: s + 'px' });
          if (entry.heading && s < body - TOL) add('C2', 'heading', el, { role: entry.role, message: 'a heading is smaller than the body it governs', body: body + 'px', got: s + 'px' });
        }
      }
    }

    /* C3 rails: shared geometry, the role's color; the hierarchy rail */
    for (const el of all(RAILED)) {
      const own = railOf(el);
      let outer = null;
      for (let a = el.parentElement; a; a = a.parentElement) if (a.matches(RAILED) && railOf(a) !== 'none') { outer = a; break; }
      if (outer) {
        if (own !== 'none') add('C3', 'double', el, { message: 'a passage inside a railed passage draws a second rail', outer: path(outer) });
      } else if (own !== 'rail') {
        const kind = railKind(el);
        add('C3', own === 'none' ? 'missing' : own, el, { kind, message: own === 'none' ? `a set-apart ${kind} passage has no rail`
          : own === 'color' ? `the ${kind} rail is not its role's color (${RAIL_COLOR[kind].colors.join(' | ')})` : `the ${kind} rail has the wrong ${own}` });
      }
    }
    for (const el of all('.doc-hierarchy')) {
      const judge = (add) => {
        const own = hierarchyRailOf(el);
        if (own !== 'rail') add('C3', 'hierarchy', el, { message: own === 'none' ? 'a hierarchy level draws no rail'
          : `the hierarchy rail is not 1px solid ${HIERARCHY_RAIL.color} at the ${HIERARCHY_RAIL.inset} inset (its ${own} differs)` });
      };
      /* The hierarchy rail of a C12 element, a note's in particular, is part of what the
         composition presents: collapsed, it is judged open. */
      if (el.matches(HELD_SEL) && collapsed(el)) hold(el, judge);
      else judge(add);
    }

    /* C4 contents */
    for (const a of all('.doc-toc-link')) {
      if (!a.classList.contains('surface-text-link')) { add('C4', 'class', a, { message: 'a contents link lacks surface-text-link' }); continue; }
      const c = getComputedStyle(a);
      const ref = probe(a, '', 'a', 'surface-text-link');
      if (!/underline/.test(c.textDecorationLine) || !/underline/.test(ref.decoLine)) {
        add('C4', 'underline', a, { message: 'the contents link renders no underline: surface-text-link.css is not loaded or is overridden' });
      } else if (c.textDecorationColor !== ref.decoColor || c.textDecorationThickness !== ref.decoThick) {
        add('C4', 'underline-color', a, { message: "the contents link's resting underline differs from surface-text-link's", expected: ref.decoColor + ' ' + ref.decoThick, got: c.textDecorationColor + ' ' + c.textDecorationThickness });
      }
    }
    for (const list of all('.doc-toc-list')) {
      const own = (el) => el.closest('.doc-toc-list') === list;
      for (const el of list.querySelectorAll(BODY_ROLES)) if (own(el)) add('C4', 'body', el, { message: 'a contents list holds document body or lede text' });
      for (const a of list.querySelectorAll('a[href]')) if (own(a) && !a.classList.contains('doc-toc-link')) add('C4', 'entry', a, { message: 'a contents anchor lacks doc-toc-link' });
    }

    /* C5 dense table: the declared population only */
    for (const t of all(DENSE)) {
      for (const cell of t.querySelectorAll('td, th')) {
        if (cell.closest('table') !== t) continue;
        const prose = [cell, ...cell.querySelectorAll(BODY_ROLES)].filter((el) => el.matches(BODY_ROLES) && el.closest('table') === t);
        for (const el of prose) add('C5', 'body', el, { message: el === cell ? 'a dense table cell carries a document body role' : 'a dense table cell holds document body or lede text' });
        if (prose.length) continue;
        if (cell.tagName === 'TD' && !cell.classList.contains('doc-table-cell')) add('C5', 'cell', cell, { message: 'a dense table cell lacks doc-table-cell' });
        else if (cell.tagName === 'TH' && !cell.classList.contains('doc-label')) add('C5', 'head', cell, { message: 'a dense table header lacks doc-label' });
      }
    }
    for (const el of all('.doc-table-cell')) {
      const t = el.closest('table');
      if (!t || !t.matches(DENSE) || !el.matches('td, th')) add('C5', 'scope', el, { message: 'doc-table-cell outside a cell of a table.doc-dense-table: the dense role is declared by the table, never by the cell alone' });
    }
    for (const el of all('.doc-dense-table')) if (el.tagName !== 'TABLE') add('C5', 'scope', el, { message: 'the dense-table marker is on an element that is not a table' });

    /* C6 retired */
    for (const el of all('.doc-quote--display')) add('C6', 'display', el, { message: '.doc-quote--display is retired' });

    /* C7 text link */
    for (const a of all('a[href], .doc-toc-link')) if (isGovernedLink(a)) seenLinks.add(a);
    for (const a of all('a[href]')) {
      if (a.classList.contains('doc-toc-link') || !isGovernedLink(a)) continue;
      if (!a.classList.contains('surface-text-link')) add('C7', 'class', a, { message: 'a link in document text lacks surface-text-link' });
    }

    /* C8 descendant */
    const inProfile = (d, host) => { for (let e = d; e && e !== host; e = e.parentElement) if (exempt.has(e)) return e; return null; };
    for (const host of all(roleSel)) {
      const hc = getComputedStyle(host);
      for (const d of host.querySelectorAll('*')) {
        if (!ownText(d) || d.closest('svg')) continue;
        if (d.matches(roleSel) || d.classList.contains('doc-code') || d.classList.contains('doc-pre-part')) continue;
        let inner = d.parentElement;
        while (inner && inner !== host && !inner.matches(roleSel)) inner = inner.parentElement;
        if (inner !== host) continue;
        /* A profile exempts its member's own text; text nested inside the
           member is held to the member's metrics instead of the role's. */
        const member = inProfile(d, host);
        if (member === d) continue;
        const ref = member || host;
        const rc = member ? getComputedStyle(member) : hc;
        const dc = getComputedStyle(d);
        const drift = [];
        if (firstFamily(dc.fontFamily) !== firstFamily(rc.fontFamily)) drift.push('family');
        if (Math.abs(px(dc.fontSize) - px(rc.fontSize)) > TOL) drift.push('size');
        if (!INLINE_EMPHASIS.includes(d.tagName) && dc.fontWeight !== rc.fontWeight) drift.push('weight');
        for (const k of drift) add('C8', k, d, { message: member ? `text inside a declared profile member changes its ${k}` : `text inside a role changes its ${k} without a role`,
          host: path(ref), expected: k === 'size' ? rc.fontSize : k === 'family' ? firstFamily(rc.fontFamily) : rc.fontWeight,
          got: k === 'size' ? dc.fontSize : k === 'family' ? firstFamily(dc.fontFamily) : dc.fontWeight });
      }
    }

    /* Unmapped text-bearing elements (informational) */
    const unmapped = [];
    if (o.unmapped !== false) {
      const covered = (el) => {
        for (let e = el; e && e !== scope.parentElement; e = e.parentElement) {
          if (e.nodeType !== 1) continue;
          if ([...ROLE_CLASSES, ...OTHER_OWNERS].some((k) => e.classList.contains(k))) return true;
          if (e.matches && e.matches('.doc-quote > p, .doc-quote > footer')) return true;
        }
        return false;
      };
      const seen = new Map();
      for (const el of all('body *')) {
        if (['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT'].includes(el.tagName) || el.closest('svg, template, script, style')) continue;
        if (!ownText(el) || covered(el)) continue;
        const c = getComputedStyle(el);
        const key = el.tagName.toLowerCase() + '.' + [...el.classList].join('.') + ' | ' + firstFamily(c.fontFamily) + ' ' + c.fontSize + ' ' + c.fontWeight;
        const row = seen.get(key) || { population: el.tagName.toLowerCase() + ([...el.classList].length ? '.' + [...el.classList].join('.') : ''),
          family: firstFamily(c.fontFamily), size: c.fontSize, weight: c.fontWeight, lineHeight: c.lineHeight, tracking: c.letterSpacing,
          color: c.color, transform: c.textTransform, n: 0, sample: text(el), path: path(el) };
        row.n++;
        seen.set(key, row);
      }
      unmapped.push(...seen.values());
    }

    /* C11 peer groups: declared structure, then the rhythm of the rendered lines */
    const GROUP_TOL = 0.5;
    const shows = (node) => VISIBLE.test(node.textContent);
    const looseText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && shows(n));
    /* The group's rendered text lines, in order: the vertical center of each line that shows a visible character. */
    const linesOf = (g) => {
      const lines = [];
      const walk = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        let from = 0;
        for (const seg of n.data.split('\n')) {
          if (VISIBLE.test(seg)) {
            const r = document.createRange();
            r.setStart(n, from);
            r.setEnd(n, from + seg.length);
            for (const box of r.getClientRects()) {
              if (!box.height) continue;
              const c = (box.top + box.bottom) / 2;
              if (!lines.length || Math.abs(c - lines[lines.length - 1].c) > GROUP_TOL) lines.push({ c, el: n.parentElement });
            }
          }
          from += seg.length + 1;
        }
      }
      return lines;
    };
    const groupBlocks = new Set();
    for (const g of all('.doc-pre-group')) {
      const block = g.parentElement;
      if (!block || !block.matches('.doc-pre--structured')) {
        add('C11', 'shape', g, { message: 'a peer group outside a structured block: a .doc-pre-group is a direct child of .doc-pre--structured' });
        continue;
      }
      groupBlocks.add(block);
      const label = g.firstElementChild;
      if (!label || !label.matches('.doc-pre-part') || !shows(label)) {
        add('C11', 'shape', g, { message: 'a peer group that does not open on its label, a .doc-pre-part that shows text' });
      }
      if (looseText(g)) add('C11', 'shape', g, { message: 'text in a peer group outside its parts' });
      if (g.querySelector('.doc-pre-group')) add('C11', 'shape', g, { message: 'a peer group holding another peer group' });
    }
    for (const block of all('.doc-pre--structured')) {
      if (!groupBlocks.has(block)) counts['doc-pre--structured undeclared'] = (counts['doc-pre--structured undeclared'] || 0) + 1;
    }
    for (const block of groupBlocks) {
      if ([...block.children].some((k) => !k.matches('.doc-pre-group')) || looseText(block)) {
        add('C11', 'shape', block, { message: 'a structured block that declares peer groups also holds a line outside them' });
      }
      const pitch = parseFloat(getComputedStyle(block).lineHeight);
      let before = null;
      for (const g of [...block.children].filter((k) => k.matches('.doc-pre-group'))) {
        const lines = linesOf(g);
        if (!lines.length) { counts['doc-pre-group unmeasured'] = (counts['doc-pre-group unmeasured'] || 0) + 1; before = null; continue; }
        counts['doc-pre-group'] = (counts['doc-pre-group'] || 0) + 1;
        for (let i = 1; i < lines.length; i++) {
          const step = lines[i].c - lines[i - 1].c;
          if (!(Math.abs(step - pitch) <= GROUP_TOL)) {
            add('C11', 'tight', lines[i].el, { message: 'space inside a peer group: each line sits one line below the line before it', step: +step.toFixed(2), line: +pitch.toFixed(2) });
          }
        }
        if (before) {
          const step = lines[0].c - before.c;
          if (!(Math.abs(step - 2 * pitch) <= GROUP_TOL)) {
            add('C11', 'gap', lines[0].el, { message: 'successive peer groups sit exactly one line apart', step: +step.toFixed(2), expected: +(2 * pitch).toFixed(2) });
          }
        }
        before = lines[lines.length - 1];
      }
    }

    /* C12 annotations (Review Semantics): applies where the annotation composition's
       classes appear. Syntax and computed findings are named as such. */
    const VOCAB = { review: ['proposed', 'open', 'accepted', 'declined', 'none'],
      evidence: ['supported', 'partially-supported', 'weakened', 'contradicted', 'unresolved', 'not-yet-testable'],
      state: ['earned', 'partial', 'deflated', 'structural', 'held', 'proposed', 'neutral'] };
    const FACETS = Object.keys(VOCAB);
    const NOTE_NYT = '.doc-annotation-note[data-evidence="not-yet-testable"]';
    const clear = (color) => /^transparent$|rgba\(\s*[\d.]+,\s*[\d.]+,\s*[\d.]+,\s*0\s*\)|\/\s*0(\.0+)?\s*\)$/.test(color);
    const drawn = (c, side) => c['border' + side + 'Style'] !== 'none' && c['border' + side + 'Style'] !== 'hidden' && px(c['border' + side + 'Width']) > 0 && !clear(c['border' + side + 'Color']);
    const CORNERS = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'];
    const corners = (c) => CORNERS.map((k) => c['border' + k + 'Radius']);
    /* A corner in px; a percentage resolves against the box's shorter side. */
    const radius = (r, w, h) => { const v = String(r).trim().split(/\s+/)[0]; return v.endsWith('%') ? parseFloat(v) / 100 * Math.min(w, h) : px(v); };
    const shown = (c) => c.display !== 'none' && c.visibility === 'visible' && parseFloat(c.opacity) > 0;
    /* A mark draws only as a rendered box. An evidence or state mark draws its marker only as a
       flex box: an inline ::before is not blockified and draws nothing at any width. A review
       mark's box is the bordered label's, whose display C13 judges. */
    const boxed = (el, c, f) => el.getClientRects().length > 0 && (f === 'review' || /^(inline-)?flex$/.test(c.display));
    const PANEL = '.surface-separate.surface-material-panel, .surface-emphasis';
    const syn = (rule, reason, el, detail) => add(rule, reason, el, { basis: 'syntax', ...detail });
    const cmp = (rule, reason, el, detail) => add(rule, reason, el, { basis: 'computed', ...detail });
    for (const m of all('.doc-mark')) {
      counts['doc-mark'] = (counts['doc-mark'] || 0) + 1;
      if (!m.classList.contains('doc-label')) syn('C12', 'role', m, { message: 'a mark\'s words are the operative label: .doc-mark carries .doc-label' });
      const facets = FACETS.filter((f) => m.hasAttribute('data-' + f));
      if (facets.length !== 1) { syn('C12', 'facet', m, { message: 'a mark carries exactly one of data-review, data-evidence or data-state', facets }); continue; }
      const f = facets[0];
      const v = m.getAttribute('data-' + f);
      if (f === 'state' && v === 'external') { syn('C12', 'vocab', m, { message: EXTERNAL_RETIRED + ', and with it the external state square: an item owned elsewhere says so in its basis or a neutral metadata item', value: v }); continue; }
      if (!VOCAB[f].includes(v)) { syn('C12', 'vocab', m, { message: 'a ' + f + ' mark names a role outside its vocabulary', value: v }); continue; }
      if (f === 'review' && !m.classList.contains('surface-bordered-label')) syn('C12', 'base', m, { message: 'a review mark carries .surface-bordered-label: its box and edge are the shared bordered label\'s' });
      if (collapsed(m)) {
        /* A closed disclosure keeps the mark from being seen: its words must exist now, and what it
           presents is judged once the runner has opened the disclosure. */
        const words = VISIBLE.test(m.textContent);
        if (!words) syn('C12', 'label', m, { message: 'a mark states its role in words; color never carries it alone' });
        hold(m, (sink) => present(m, f, v, sink, words, true));
        continue;
      }
      present(m, f, v, add, true, false);
    }
    /* What a mark presents: its words as rendered (and, open, in a rendered box), its box, and its
       outline or marker in its role's token. Judged at rest, or for a collapsed mark in its open
       presentation, where a mark that renders no box would otherwise read its words from its text. */
    function present(m, f, v, add, judgeWords, open) {
      const syn = (rule, reason, el, detail) => add(rule, reason, el, { basis: 'syntax', ...detail });
      const cmp = (rule, reason, el, detail) => add(rule, reason, el, { basis: 'computed', ...detail });
      const words = typeof m.innerText === 'string' ? m.innerText : m.textContent;
      if (judgeWords && (!VISIBLE.test(words) || (open && !rendered(m)))) syn('C12', 'label', m, { message: 'a mark states its role in rendered words; color never carries it alone' });
      const c = getComputedStyle(m);
      const b = getComputedStyle(m, '::before');
      const want = probe(m, `border-left:1px solid var(--${f}-${v})`).border;
      if (!boxed(m, c, f)) { cmp('C12', 'geometry', m, { message: f === 'review' ? 'a mark is a rendered box: its outline draws only there' : 'an ' + f + ' mark is a rendered inline-flex box: its marker draws only there', display: c.display }); return; }
      if (f === 'review') {
        /* The outline's box, width, corners and edge are the bordered label's, judged by C13 (a mark
           without the class fails C12.base above). Where an outline is drawn, its color is the role's. */
        const outline = ['Top', 'Right', 'Bottom', 'Left'].every((s) => c['border' + s + 'Style'] === 'solid' && px(c['border' + s + 'Width']) > 0);
        if (outline && ['Top', 'Right', 'Bottom', 'Left'].some((s) => c['border' + s + 'Color'] !== want || clear(c['border' + s + 'Color']))) cmp('C12', 'color', m, { message: 'a review mark\'s outline is its role token, and not transparent', expected: want, got: c.borderTopColor });
      } else {
        const nyt = f === 'evidence' && v === 'not-yet-testable';
        if (drawn(c, 'Top') || drawn(c, 'Right') || drawn(c, 'Bottom') || (!nyt && drawn(c, 'Left'))) cmp('C12', 'geometry', m, { message: 'an ' + f + ' mark draws no outline and no rail: its geometry is its marker' });
        const generated = b.content !== 'none' && b.content !== 'normal';
        const r = corners(b).map((x) => radius(x, 10, 10));
        if (!generated || !shown(b) || b.display === 'inline' || Math.abs(px(b.width) - 10) > TOL || Math.abs(px(b.height) - 10) > TOL) {
          cmp('C12', 'geometry', m, { message: 'an ' + f + ' mark draws its 10px marker', content: b.content, display: b.display, visibility: b.visibility, opacity: b.opacity, width: b.width, height: b.height });
        } else if (f === 'evidence' ? !r.every((x) => x >= 5 - TOL) : !r.every((x) => x <= 2 + TOL)) {
          cmp('C12', 'geometry', m, { message: f === 'evidence' ? 'an evidence marker is round: every corner at least half its 10px side' : 'a state marker is square: every corner at most the registered 2px', got: corners(b) });
        } else if (nyt) {
          const ring = ['Top', 'Right', 'Bottom', 'Left'].every((s) => b['border' + s + 'Style'] === 'dashed' && Math.abs(px(b['border' + s + 'Width']) - 2) <= TOL && b['border' + s + 'Color'] === want && !clear(want));
          if (!ring || !clear(b.backgroundColor)) cmp('C12', 'nyt', m, { message: 'not yet testable keeps its hollow 2px dashed marker in its own value' });
        } else if (b.backgroundColor !== want || clear(b.backgroundColor)) cmp('C12', 'color', m, { message: 'an ' + f + ' mark\'s marker is its role token, and not transparent', expected: want, got: b.backgroundColor });
        if (nyt && !m.closest(NOTE_NYT) && !(c.borderLeftStyle === 'dashed' && Math.abs(px(c.borderLeftWidth) - 2) <= TOL && c.borderLeftColor === want && !clear(want))) {
          cmp('C12', 'nyt', m, { message: 'not yet testable keeps its 2px dashed rail outside a not-yet-testable note', style: c.borderLeftStyle, width: c.borderLeftWidth });
        }
      }
    }
    for (const el of all('[data-review], [data-evidence], [data-state]')) {
      if (!el.matches(COMPOSITION) || el.matches('.doc-mark, mark.doc-passage-mark') || el.matches(NOTE_NYT)) continue;
      syn('C12', 'attach', el, { message: 'a facet attribute sits on a mark, a passage mark or a not-yet-testable note, not on a row, item, list or other note' });
    }
    const CONTENT_ROLES = ROLE_CLASSES.filter((r) => r !== 'doc-label').map((r) => '.' + r).join(', ');
    for (const el of all(COMPOSITION)) {
      if (el.matches(RAILED + ', ' + PANEL + ', .surface-separate, .surface-action, .surface-emphasis-chip, ' + CONTENT_ROLES)) syn('C12', 'attach', el, { message: 'an annotation class never combines with a content role, a rail, a panel, a compact action or an emphasis chip' });
      else if (el.matches('.surface-bordered-label') && !el.matches('.doc-mark[data-review]')) syn('C12', 'attach', el, { message: 'only a review mark is a bordered label: an evidence or state mark draws its marker, and no other element of the composition takes the box' });
    }
    /* A keyed state, evidence or assessment label is its owner's presentation outside the composition:
       no element of the composition is one, and none sits in a row, an item, a list or a note, where
       state keeps its square, evidence its dot, and an assessment has no mark. A keyed label in a
       range's content is that content's. */
    const IN_ANNOTATION = '.doc-annotations, .doc-annotation-item, .doc-annotation-list, .doc-annotation-note';
    for (const el of all(KEYED)) {
      if (el.matches(COMPOSITION) || (el.parentElement && el.parentElement.closest(IN_ANNOTATION))) {
        syn('C12', 'attach', el, { message: 'a keyed state, evidence or assessment label stays outside the annotation composition: inside a row, item, list or note state keeps its square, evidence its dot, and an assessment has no mark, and no element of the composition is a keyed label' });
      }
    }
    for (const pm of all('mark.doc-passage-mark')) {
      counts['doc-passage-mark'] = (counts['doc-passage-mark'] || 0) + 1;
      const v = pm.getAttribute('data-review');
      if (!['proposed', 'open', 'accepted', 'declined'].includes(v || '')) { syn('C12', 'vocab', pm, { message: 'a passage mark names the judgment its words take, pending or decided: proposed, open, accepted or declined', value: v }); continue; }
      const line = pm.classList.contains('surface-scope-underline');
      if (!line) syn('C12', 'base', pm, { message: 'a passage mark carries .surface-scope-underline: its line is the shared scope underline\'s' });
      const host = pm.parentElement && pm.parentElement.closest(BODY_ROLES + ', .doc-quote > p, .doc-table-cell');
      const ids = (pm.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const note = ids.map((id) => document.getElementById(id)).find((n) => n && n.classList.contains('doc-annotation-note'));
      if (!host) syn('C12', 'passage', pm, { message: 'a passage mark sits inside body text' });
      /* What the passage mark presents: its line in the value of the judgment it records. The line's
         weight and place, and the words' unchanged color and box, are the scope underline's, which
         C15 judges; a mark without the class fails C12.base above. */
      const judge = (add) => {
        if (!line) return;
        const want = probe(pm, `border-left:1px solid var(--review-${v}, transparent)`).border;
        const got = getComputedStyle(pm).textDecorationColor;
        if (clear(want) || got !== want) add('C12', 'color', pm, { basis: 'computed', message: 'a passage mark\'s line takes the value of the judgment it records, and not transparent', expected: want, got });
      };
      if (collapsed(pm)) hold(pm, judge);
      else judge(add);
      if (!note) syn('C12', 'passage', pm, { message: 'a passage mark names its .doc-annotation-note through aria-describedby' });
    }
    for (const n of all('.doc-annotation-note')) {
      counts['doc-annotation-note'] = (counts['doc-annotation-note'] || 0) + 1;
      if (n.matches(NOTE_NYT)) {
        /* Not yet testable's rail is checked first: the hierarchy rail never stands in for it. */
        if (n.matches('.doc-hierarchy')) syn('C12', 'note', n, { message: 'a not-yet-testable note takes that role\'s dashed rail, never the hierarchy rail' });
        const judge = (add) => {
          const c = getComputedStyle(n);
          const nytValue = probe(n, 'border-left:2px dashed var(--evidence-not-yet-testable, transparent)').border;
          if (!(c.borderLeftStyle === 'dashed' && Math.abs(px(c.borderLeftWidth) - 2) <= TOL && c.borderLeftColor === nytValue && !clear(nytValue))) add('C12', 'note', n, { basis: 'computed', message: 'a not-yet-testable note draws that role\'s 2px dashed rail', style: c.borderLeftStyle, width: c.borderLeftWidth });
        };
        if (collapsed(n)) hold(n, judge);
        else judge(add);
      } else if (!n.matches('.doc-hierarchy')) cmp('C12', 'note', n, { message: 'a note composes the hierarchy rail, or is a not-yet-testable evidence note on that role\'s 2px dashed rail' });
      if (n.parentElement && n.parentElement.closest(PANEL)) syn('C12', 'note', n, { message: 'a note never sits inside a panel: it follows the panel' });
      /* Directly inside a block list item no group gap precedes a note, so it keeps the 12px
         attachment: its own top margin after the item's text, or the space from the block before
         it, which a collapsed margin shows, so the line under the item's last words clears its
         label. An item laid out as a flex or grid composition keeps that composition's gap. */
      if (n.parentElement && n.parentElement.matches('li')) {
        const attach = (add) => {
          if (!n.getClientRects().length || /(flex|grid)$/.test(getComputedStyle(n.parentElement).display)) return;
          let before = n.previousSibling;
          while (before && ((before.nodeType === 3 && !VISIBLE.test(before.data)) || (before.nodeType === 1 && !before.getClientRects().length) || (before.nodeType !== 1 && before.nodeType !== 3))) before = before.previousSibling;
          const block = before && before.nodeType === 1 && !/^inline/.test(getComputedStyle(before).display);
          const space = block ? n.getBoundingClientRect().top - before.getBoundingClientRect().bottom : px(getComputedStyle(n).marginTop);
          if (space < NOTE_ATTACH - 0.5) add('C12', 'note', n, { basis: 'computed', message: 'a note directly inside a block list item keeps the ' + NOTE_ATTACH + 'px attachment above it (--space-3), so the line under the item\'s last words clears its label', space: +space.toFixed(2) });
        };
        if (collapsed(n)) hold(n, attach);
        else attach(add);
      }
    }
    const inRows = '.doc-annotations, .doc-annotation-item, .doc-annotation-list, .doc-annotation-list > dt, .doc-annotation-list > dd';
    for (const el of all(inRows)) {
      const judge = (add) => {
        const c = getComputedStyle(el);
        if (['Top', 'Right', 'Bottom', 'Left'].some((s) => drawn(c, s)) || !clear(c.backgroundColor)) add('C12', 'rail', el, { basis: 'computed', message: 'a row, item or list draws no rail, border or wash: the composition\'s one rail is not yet testable\'s, on a note or a mark', border: c.borderLeftStyle + ' ' + c.borderLeftWidth, background: c.backgroundColor });
      };
      if (collapsed(el)) hold(el, judge);
      else judge(add);
    }
    /* The range: one judgment, named by the row that opens it, over the blocks it holds. Its scope
       rail is the shared labeled range's (C14); its color is the judgment's. A labeled range that a review
       judgment opens is an annotation range. */
    for (const r of all(LABELED + ':not(.doc-annotation-range)')) {
      const head = r.firstElementChild;
      if (head && (head.matches('.doc-mark[data-review]') || head.querySelector('.doc-mark[data-review]'))) syn('C12', 'base', r, { message: 'a labeled range a review judgment opens is an annotation range: it carries .doc-annotation-range, and its one judgment colors its scope rail' });
    }
    /* The first child node that shows: an element, or text with a visible character. */
    const leadNode = (el) => [...el.childNodes].find((k) => (k.nodeType === 1) || (k.nodeType === 3 && VISIBLE.test(k.data))) || null;
    /* A whole list item that a review row leads, before any of its words, is that judgment's
       range. A row after the item's words trails them, which this check does not judge; an item a
       range holds is that range's (C12.mixed for an annotation range). */
    for (const li of all('li:not(' + LABELED + '):not(.doc-annotation-range)')) {
      const head = leadNode(li);
      if (head && head.nodeType === 1 && head.matches('.doc-annotations') && head.querySelector('.doc-mark[data-review]') && !(li.parentElement && li.parentElement.closest(LABELED))) {
        syn('C12', 'base', li, { message: 'a whole list item a review row leads is its range: the item carries .doc-annotation-range and .surface-labeled-range, and its one judgment colors its scope rail' });
      }
    }
    for (const r of all('.doc-annotation-range')) {
      counts['doc-annotation-range'] = (counts['doc-annotation-range'] || 0) + 1;
      if (!r.classList.contains('surface-labeled-range')) syn('C12', 'base', r, { message: 'an annotation range carries .surface-labeled-range: its scope rail is the shared labeled range\'s' });
      const head = r.firstElementChild;
      const opens = head && head.matches('.doc-annotations');
      const named = opens ? [...head.querySelectorAll('.doc-mark[data-review]')] : [];
      if (!opens || named.length !== 1) { syn('C12', 'range', r, { message: 'an annotation range opens with its annotation row, which names exactly one review judgment', opens: !!opens, judgments: named.length }); continue; }
      /* No words come before the row: a range whose words lead and whose row follows them does not
         open on its judgment. */
      if (leadNode(r) !== head) syn('C12', 'range', r, { message: 'an annotation range opens with its annotation row: no words of the range come before it' });
      /* The row leads with that judgment, beside the top of the scope rail; its state, basis and
         evidence items follow. Ordinary rows keep their own order. */
      const lead = head.firstElementChild;
      const before = lead ? [...head.childNodes].slice(0, [...head.childNodes].indexOf(lead)) : [];
      if (!lead || (lead !== named[0] && lead !== named[0].closest('.doc-annotation-item')) || before.some((k) => k.nodeType === 3 && VISIBLE.test(k.data))) {
        syn('C12', 'range', r, { message: 'an annotation range\'s row opens on its review item: the judgment its scope rail shows leads, and the row\'s state, basis and evidence items follow it' });
      }
      /* Blocks judged otherwise are a sibling range; words judged otherwise keep their passage mark. */
      const inner = [...r.querySelectorAll('.doc-mark[data-review]')].filter((m) => !head.contains(m));
      if (inner.length) syn('C12', 'mixed', r, { message: 'an annotation range carries one judgment: blocks judged otherwise are a sibling range of their own, and words judged otherwise keep their passage mark, whose note follows the range', examples: inner.slice(0, 3).map(path) });
      const v = named[0].getAttribute('data-review');
      /* C12.vocab reports the mark; without the shared class there is no scope rail to color (C12.base) */
      if (!VOCAB.review.includes(v) || !r.classList.contains('surface-labeled-range')) continue;
      const judge = (add) => {
        const want = probe(r, `border-left:1px solid var(--review-${v}, transparent)`).border;
        const got = getComputedStyle(r, '::before').borderLeftColor;
        if (clear(want) || got !== want) add('C12', 'color', r, { basis: 'computed', message: 'an annotation range\'s scope rail takes the value of the judgment its row names', expected: want, got });
      };
      if (collapsed(r)) hold(r, judge);
      else judge(add);
    }

    /* C13 the bordered label (surface-treatments.css): one box for every inert bordered label —
       neutral, the emphasis chip, a review mark and a decision record's outcome label. Its color is
       the composing meaning's: C12 judges a review mark's, C18 the outcome label heading a panel, and
       this rule a neutral label's, a chip's, a keyed label's and any other outcome label's. */
    const fg1Light = probe(tokenHost, 'color:' + THEME_TOKENS['--fg-1'][0]).color;
    const fg1Dark = probe(tokenHost, 'color:' + THEME_TOKENS['--fg-1'][1]).color;
    function bordered(el, add) {
      const cmp = (reason, detail) => add('C13', reason, el, { basis: 'computed', ...detail });
      const c = getComputedStyle(el);
      const parent = el.parentElement ? getComputedStyle(el.parentElement).display : '';
      const item = /(flex|grid)$/.test(parent);
      const box = el.getBoundingClientRect();
      const sized = typeof el.computedStyleMap === 'function' ? el.computedStyleMap() : null;
      const width = sized ? String(sized.get('width')) : null, maxWidth = sized ? String(sized.get('max-width')).replace(/\s+/g, ' ') : null;
      if (!(c.display === 'inline-block' || (item && c.display === 'block')) || (c.display === 'inline-block' && c.verticalAlign !== 'baseline') || c.whiteSpace !== 'normal' || c.boxSizing !== 'border-box' || c.flexShrink !== '0' ||
          (sized && (width !== LABEL_BOX.width || maxWidth !== LABEL_BOX.maxWidth))) {
        cmp('box', { message: 'a bordered label is one border-box inline-block on the text baseline (a block where a flex or grid parent blockifies it), as wide as its words on one line, never shrunk by a flex row and never wider than its container less its margins, wrapping only inside its border', display: c.display, verticalAlign: c.verticalAlign, whiteSpace: c.whiteSpace, boxSizing: c.boxSizing, flexShrink: c.flexShrink, width, maxWidth });
      }
      if ([c.paddingTop, c.paddingBottom].some((v) => Math.abs(px(v) - LABEL_BOX.padBlock) > TOL) || [c.paddingLeft, c.paddingRight].some((v) => Math.abs(px(v) - LABEL_BOX.padInline) > TOL)) {
        cmp('padding', { message: 'a bordered label takes the registered 2px block padding and the owner\'s 8px (--space-2) inline', got: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(' ') });
      }
      const sides = ['Top', 'Right', 'Bottom', 'Left'];
      const color = c.borderTopColor;
      if (!sides.every((s) => c['border' + s + 'Style'] === 'solid' && Math.abs(px(c['border' + s + 'Width']) - LABEL_BOX.border) <= TOL && c['border' + s + 'Color'] === color)) {
        cmp('border', { message: 'a bordered label draws one 1px solid border, one color on all four sides', got: sides.map((s) => c['border' + s + 'Width'] + ' ' + c['border' + s + 'Style'] + ' ' + c['border' + s + 'Color']).join(' / ') });
      }
      if (corners(c).some((r) => Math.abs(radius(r, box.width, box.height) - LABEL_BOX.corner) > TOL)) cmp('corner', { message: 'a bordered label takes the owner\'s selected 8px corner (--radius-sm) on all four corners; corner shape alone assigns no interaction', got: corners(c) });
      if (!clear(c.backgroundColor) || (c.backgroundImage && c.backgroundImage !== 'none')) cmp('fill', { message: 'a bordered label has no fill: its meaning is its border and its words', background: c.backgroundColor, image: c.backgroundImage });
      const fg1 = probe(el, 'color:var(--fg-1)').color;
      const theme = assignmentReport && assignmentReport.valid ? assignmentReport.context : fg1 === fg1Light ? 'light' : fg1 === fg1Dark ? 'dark' : null;
      const layers = shadows(c.boxShadow);
      const l = layers[0];
      if (!theme) cmp('edge', { message: 'the theme at a bordered label cannot be read from --fg-1, so its edge dose cannot be judged', got: fg1 });
      else if (layers.length !== 1 || l.inset || l.lens.length !== 4 || l.lens.slice(0, 3).some((v) => Math.abs(v) > TOL) || Math.abs(l.lens[3] - LABEL_BOX.dose[theme]) > TOL || l.color !== color) {
        cmp('edge', { message: 'a bordered label\'s edge is its border plus one zero-blur reinforcement in the border\'s color: ' + LABEL_BOX.dose.light + 'px in light, ' + LABEL_BOX.dose.dark + 'px in dark', theme, got: c.boxShadow, border: color });
      }
      if ([c.marginLeft, c.marginRight].some((v) => Math.abs(px(v) - LABEL_BOX.margin) > TOL)) cmp('clearance', { message: 'a bordered label keeps 1px of inline margin to reserve its reinforcement at the inline sides; block-axis clearance belongs to its host', got: c.marginLeft + ' ' + c.marginRight });
      if (!el.matches('.doc-mark[data-review]') && !(el.matches('.review-record-outcome') && el.closest('.review-record') && !el.closest('.review-record').matches('[data-record-presentation="node"]'))) {
        const chip = el.matches('.surface-emphasis-chip');
        /* A keyed label takes its role's value; one whose key fails is C13.key's alone. */
        const key = el.matches(KEYED) ? keyOf(el) : null;
        if (key && !key.defect) {
          const want = probe(el, `border-left:1px solid var(--${key.axis}-${key.v}, transparent)`).border;
          if (clear(color) || color !== want) cmp('color', { message: 'a keyed label\'s border is the value of the role its words name, and not transparent', expected: want, got: color });
        } else if (!key) {
          const allowed = chip ? ['var(--ask-emphasis-magenta)', 'var(--ask-emphasis-violet)', 'var(--ask-emphasis-cyan)', 'var(--fg-3)'] : ['var(--fg-3)'];
          if (!allowed.some((v) => probe(el, `border-left:1px solid ${v}`).border === color)) {
            cmp('color', { message: chip ? 'an emphasis chip\'s border is an emphasis accent, or the tertiary foreground outside an accented surface' : 'a neutral bordered label\'s border is the tertiary foreground: a color arrives only with a governed meaning, the emphasis chip, a review mark or a keyed state, evidence or assessment label', got: color });
          }
        }
      }
    }
    /* C13.key: a keyed label's class, axis, role and words, judged as syntax at rest. */
    for (const el of all(KEYED)) {
      counts['keyed-label'] = (counts['keyed-label'] || 0) + 1;
      const { defect, axis, v, ...detail } = keyOf(el);
      if (defect) add('C13', 'key', el, { basis: 'syntax', message: defect, ...detail });
    }
    for (const el of all(BORDERED)) {
      if (el.matches('.doc-mark[data-evidence], .doc-mark[data-state]')) continue;   /* C12.attach reports it */
      counts['bordered-label'] = (counts['bordered-label'] || 0) + 1;
      /* Held for its open presentation; one that renders no box once open draws nothing to judge. */
      if (collapsed(el)) { hold(el, (sink) => { if (el.getClientRects().length) bordered(el, sink); }, heldHere.has(el) ? undefined : (el.classList.contains('surface-emphasis-chip') ? 'surface-emphasis-chip' : 'surface-bordered-label')); governed++; continue; }
      if (!el.getClientRects().length) continue;   /* it renders no box: nothing is drawn to judge */
      governed++;
      bordered(el, add);
    }

    /* C14 the labeled range (surface-treatments.css): one scope rail in the outer lane, outside the
       content edge, for every range a label opens — neutral, or Review Semantics' annotation range,
       whose color C12 judges. */
    const RANGE_HOSTS = 'li, ' + RAILED + ', ' + PANEL + ', .surface-separate, .doc-hierarchy, .doc-annotation-note';
    const renders = (el) => el.getClientRects().length > 0;
    /* A box that clips what its descendants paint, and the edge it clips at: a scrolling box at its
       padding box, by its scrollable extent; paint containment at its padding box; a clip path, as
       its border box. The root's overflow and a body whose overflow propagates to the viewport clip
       only at the page. */
    function clipBox(a) {
      const s = getComputedStyle(a);
      const root = a === document.documentElement || (a === document.body && getComputedStyle(document.documentElement).overflowX === 'visible' && getComputedStyle(document.documentElement).overflowY === 'visible');
      if (root) return null;
      const q = a.getBoundingClientRect();
      const bl = px(s.borderLeftWidth), bt = px(s.borderTopWidth);
      const scrolls = s.overflowX !== 'visible' || s.overflowY !== 'visible';
      const contain = /\b(paint|strict|content)\b/.test(s.contain || '') || /^(auto|hidden)$/.test(s.contentVisibility || '');
      if (scrolls) return { x0: q.left + bl - a.scrollLeft, y0: q.top + bt - a.scrollTop, w: a.scrollWidth, h: a.scrollHeight, x: s.overflowX !== 'visible', y: s.overflowY !== 'visible', scrollLeft: a.scrollLeft };
      if (contain) return { x0: q.left + bl, y0: q.top + bt, w: a.clientWidth, h: a.clientHeight, x: true, y: true, scrollLeft: 0 };
      if (s.clipPath && s.clipPath !== 'none') return { x0: q.left, y0: q.top, w: q.width, h: q.height, x: true, y: true, scrollLeft: 0 };
      return null;
    }
    /* A shown neutral or keyed range shows its label: some of the words that name it sit in an element
       that renders, is seen and is not transparent. The words are judged where they render, so words a
       child of the label hides count as hidden. A range the page does not show presents no label to judge.
       An annotation range's label is its review mark, whose words C12.label judges. */
    const RANGE_LABEL = '.surface-bordered-label:not(.doc-mark):not(.surface-emphasis-chip)';
    /* The label that opens a neutral or keyed range: its first child, or, for a bounded assessed
       range, the label heading the assessment record that is its first child. */
    const rangeLabel = (el) => { const h = el.firstElementChild; return h && h.matches(ASSESSMENT_RECORD) ? h.firstElementChild : h; };
    function opener(el, add) {
      const head = rangeLabel(el);
      if (el.matches('.doc-annotation-range') || !head || !head.matches(RANGE_LABEL) || !VISIBLE.test(head.textContent)) return;   /* C14.label or C14.record at rest reports it */
      if (!seen(el)) return;
      let shows = false;
      const walk = document.createTreeWalker(head, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n && !shows; n = walk.nextNode()) {
        const host = n.parentElement;
        shows = VISIBLE.test(n.data) && !!host && renders(host) && seen(host) && !clear(getComputedStyle(host).color);
      }
      if (!shows) {
        const c = getComputedStyle(head);
        add('C14', 'label', el, { basis: 'computed', message: 'a shown labeled range shows its label: its words render in an element that is seen and not transparent, so its scope rail never stands without them', display: c.display, visibility: c.visibility, opacity: c.opacity, color: c.color });
      }
    }
    /* The labeled range that ends just before an element: a range beside it, or the item host a
       list beside it closes on, that list standing alone or as the last child of one wrapper. */
    const LISTS = 'ul, ol';
    const prevShown = (x) => { let p = x.previousElementSibling; while (p && !renders(p)) p = p.previousElementSibling; return p; };
    const lastShown = (x) => { const k = [...x.children].filter(renders); return k[k.length - 1] || null; };
    const closingItem = (lst) => { const z = lst && lst.matches(LISTS) ? lastShown(lst) : null; return z && z.matches('li' + LABELED) ? z : null; };
    function rangeBefore(x) {
      const p = prevShown(x);
      if (!p) return null;
      if (p.matches(LABELED)) return p;
      return closingItem(p) || closingItem(lastShown(p));
    }
    /* For a list that opens on an item host: what ends just before the list, or just before the one
       block it opens. */
    function listEdgeBefore(lst) {
      if (!lst || !lst.parentElement) return null;
      const direct = rangeBefore(lst);
      if (direct || prevShown(lst)) return direct;
      return rangeBefore(lst.parentElement);
    }
    function ranged(el, add) {
      const cmp = (reason, detail) => add('C14', reason, el, { basis: 'computed', ...detail });
      const c = getComputedStyle(el);
      const b = getComputedStyle(el, '::before');
      const sides = ['Top', 'Right', 'Bottom', 'Left'];
      const parentIndent = el.parentElement ? getComputedStyle(el.parentElement).textIndent : '0px';
      const offset = (v) => v === 'auto' || Math.abs(px(v)) <= TOL;
      const none = (v) => !v || v === 'none';
      if (sides.some((s) => px(c['border' + s + 'Width']) > TOL) || !clear(c.backgroundColor) || (c.backgroundImage && c.backgroundImage !== 'none') ||
          [c.marginLeft, c.marginRight, c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].some((v) => Math.abs(px(v)) > TOL) ||
          c.textIndent !== parentIndent || ![c.left, c.right, c.top, c.bottom].every(offset) || ![c.transform, c.translate, c.rotate, c.scale].every(none)) {
        cmp('box', { message: 'a labeled range draws nothing on its own box and moves nothing it holds sideways: no border, fill or wash, no inline margin, no padding, offset, transform or indent of its own', transform: [c.transform, c.translate, c.rotate, c.scale].join(' / '), border: sides.map((s) => c['border' + s + 'Width'] + ' ' + c['border' + s + 'Style']).join(' / '), background: c.backgroundColor, image: c.backgroundImage, margin: c.marginLeft + ' ' + c.marginRight, padding: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(' '), indent: c.textIndent, offsets: [c.left, c.right, c.top, c.bottom].join(' ') });
      }
      const r = el.getBoundingClientRect();
      const color = b.borderLeftColor;
      const at = (v, want) => Math.abs(px(v) - want) <= TOL;
      /* An item host's rail reaches back across its list's indentation to the same lane, 14px
         outside the left edge of its list, and ends 2px inside the item; any other range's rail sits
         14px outside its own edge and reaches 4px beyond it. */
      const item = el.matches('li');
      const list = item ? el.parentElement : null;
      const edge = list ? list.getBoundingClientRect().left + list.clientLeft : r.left;
      const wantLeft = -(r.left - edge) - RANGE_RAIL.offset;
      const wantEnd = item ? RANGE_RAIL.inset : -RANGE_RAIL.reach;
      /* One straight stroke with plain ends: a solid left edge at the stroke's width on a box as wide
         as it, and no edge on any other side, so no foot or cap closes either end. */
      const straight = b.borderLeftStyle === 'solid' && at(b.borderLeftWidth, RANGE_RAIL.stroke) && at(b.width, RANGE_RAIL.stroke) &&
        ['Top', 'Right', 'Bottom'].every((s) => px(b['border' + s + 'Width']) <= TOL);
      /* Nothing else moves or paints it: no transform of any kind, no inline margin, and no outline,
         shadow, image, filter, clip or mask that could cap an end or hide part of the stroke. */
      const plain = [b.transform, b.translate, b.rotate, b.scale].every(none) && at(b.marginLeft, 0) &&
        (b.outlineStyle === 'none' || px(b.outlineWidth) <= TOL) &&
        [b.boxShadow, b.backgroundImage, b.borderImageSource, b.filter, b.clipPath, b.maskImage, b.webkitMaskImage].every(none);
      /* The rail ends just past the first and last block: their outer margins sit outside the range. */
      const kids = [...el.childNodes].filter((k) => (k.nodeType === 1 && renders(k)) || (k.nodeType === 3 && VISIBLE.test(k.data)));
      const first = kids[0], last = kids[kids.length - 1];
      /* Only a block-level child has outer margins to keep out; an inline first or last child, or
         text, sits on its line box, which the range's own box already bounds. */
      const block = (k) => k.nodeType === 1 && !/^inline/.test(getComputedStyle(k).display);
      /* An item host's marker sits on a line of its own font, which can hold its first block a few
         pixels below the item's edge: there the first block keeps no top margin of its own. */
      const ends = !first || ((!block(first) || (item ? Math.abs(px(getComputedStyle(first).marginTop)) <= TOL : Math.abs(first.getBoundingClientRect().top - r.top) <= 0.5)) &&
        (!block(last) || Math.abs(last.getBoundingClientRect().bottom - r.bottom) <= 0.5));
      if (!(b.content && b.content !== 'none' && b.content !== 'normal') || b.position !== 'absolute' || c.position === 'static' || b.display !== 'block' ||
          b.visibility !== 'visible' || parseFloat(b.opacity) < 1 || b.boxSizing !== 'border-box' ||
          !straight || !plain || !(Math.abs(px(b.left) - wantLeft) <= 0.5) || !at(b.top, wantEnd) || !at(b.bottom, wantEnd) ||
          Math.abs(px(b.height) - (r.height - 2 * wantEnd)) > 0.5 || !ends) {
        cmp('rail', { message: item
          ? 'an item host draws one visible scope rail in the outer lane: one straight ' + RANGE_RAIL.stroke + 'px solid stroke with plain ends that nothing else moves or paints, ' + RANGE_RAIL.offset + 'px outside the left edge of its list, reached back across the list\'s indentation (--surface-labeled-range-indent), its ends ' + RANGE_RAIL.inset + 'px inside the item, whose last block meets its bottom and whose first keeps no top margin'
          : 'a labeled range draws one visible scope rail in the outer lane: one straight ' + RANGE_RAIL.stroke + 'px solid stroke with plain ends that nothing else moves or paints, ' + RANGE_RAIL.offset + 'px outside the content edge, reaching ' + RANGE_RAIL.reach + 'px past its first and last block, which meet the range\'s edges', expectedLeft: +wantLeft.toFixed(2), got: { content: b.content, position: b.position, host: c.position, display: b.display, visibility: b.visibility, opacity: b.opacity, transform: [b.transform, b.translate, b.rotate, b.scale].join(' / '), margin: b.marginLeft, sizing: b.boxSizing, border: ['Left', 'Top', 'Bottom', 'Right'].map((s) => b['border' + s + 'Width'] + ' ' + b['border' + s + 'Style']).join(' / '), paint: { outline: b.outlineWidth + ' ' + b.outlineStyle, shadow: b.boxShadow, image: b.backgroundImage, borderImage: b.borderImageSource, filter: b.filter, clip: b.clipPath, mask: b.maskImage || b.webkitMaskImage }, width: b.width, height: b.height, left: b.left, top: b.top, bottom: b.bottom, endsOnBlocks: ends } });
      }
      /* The rail's box, from the range's own box: its lane is clear when every clipping ancestor
         and the page hold it. */
      const L = edge - RANGE_RAIL.offset, T = r.top + wantEnd, B = r.bottom - wantEnd;
      let cut = null, scrolled = 0;
      for (let a = el.parentElement; a && !cut; a = a.parentElement) {
        const k = clipBox(a);
        if (!k) continue;
        scrolled += k.scrollLeft;
        if ((k.x && L < k.x0 - TOL) || (k.y && (T < k.y0 - TOL || B > k.y0 + k.h + TOL))) cut = path(a);
      }
      if (!cut && (L + scrolled + scrollX < -TOL || T + scrollY < -TOL)) cut = 'the page';
      if (cut) cmp('clearance', { message: 'a labeled range\'s scope rail needs ' + RANGE_RAIL.offset + 'px of unclipped space left of the content edge: here ' + cut + ' cuts it', railLeft: +(L + scrolled + scrollX).toFixed(2) });
      /* Two ranges in a row keep the passage buffer between their boxes. Two item hosts of one list
         keep the list's own spacing; a list that opens or closes on an item host keeps the buffer
         from a range or another such list beside it, directly or as the first or last child of one
         wrapping block. */
      /* Only a range stacked above this one shares its lane: one beside it, in a neighboring table
         cell or grid column, does not. */
      const found = item ? (prevShown(el) ? null : listEdgeBefore(list)) : rangeBefore(el);
      const fb = found && found.getBoundingClientRect();
      const before = fb && Math.min(fb.right, r.right) - Math.max(fb.left, r.left) > 0 ? found : null;
      if (before && r.top - before.getBoundingClientRect().bottom < RANGE_RAIL.buffer - TOL) {
        cmp('buffer', { message: item || before.matches('li')
          ? 'a list that opens or closes on an item host keeps the ' + RANGE_RAIL.buffer + 'px passage buffer (--space-5) from a range or another such list beside it, so their rails never read as one'
          : 'two labeled ranges in a row keep the ' + RANGE_RAIL.buffer + 'px passage buffer (--space-5) between them, so their rails never read as one', gap: +(r.top - before.getBoundingClientRect().bottom).toFixed(2) });
      }
      /* A keyed range's rail takes the role its label names, and a bounded assessed range's the
         assessment its record's label names; a range whose keyed label fails its key is C13.key's
         alone, and one whose record fails is C14.record's. Any other range outside the composition
         is neutral. */
      const record = el.firstElementChild && el.firstElementChild.matches(ASSESSMENT_RECORD) ? el.firstElementChild : null;
      const head = rangeLabel(el);
      const key = !el.matches('.doc-annotation-range') && !(record && recordDefect(record)) && head && head.matches(KEYED) ? keyOf(head) : null;
      if (key && !key.defect) {
        const want = probe(el, `border-left:1px solid var(--${key.axis}-${key.v}, transparent)`).border;
        if (clear(want) || color !== want) cmp('color', { message: record ? 'a bounded assessed range\'s scope rail takes the value of the assessment its record\'s label names, and is not transparent' : 'a keyed range\'s scope rail takes the value of the role its label names, and is not transparent', expected: want, got: color });
      } else if (!key && !record && !el.matches('.doc-annotation-range') && probe(el, 'border-left:1px solid var(--fg-3)').border !== color) {
        cmp('color', { message: 'a neutral labeled range\'s scope rail is the tertiary foreground: a color arrives only with a governed meaning, Review Semantics\' annotation range, a keyed state or evidence range or a bounded assessed range', got: color });
      }
    }
    /* C14.record: an assessment record, one assessment under one criterion of the passage its range
       holds, judged as syntax at rest wherever it sits; and a field set outside any record. */
    for (const rec of all(ASSESSMENT_RECORD)) {
      counts['assessment-record'] = (counts['assessment-record'] || 0) + 1;
      const d = recordDefect(rec);
      if (d) { const { defect, ...detail } = d; add('C14', 'record', rec, { basis: 'syntax', message: defect, ...detail }); }
    }
    for (const f of all('.assessment-field')) {
      if (!f.parentElement || !f.parentElement.closest(ASSESSMENT_RECORD)) add('C14', 'record', f, { basis: 'syntax', message: 'an assessment field is a child of the assessment record whose assessment it scopes, never set alone' });
    }
    for (const el of all(LABELED)) {
      counts['labeled-range'] = (counts['labeled-range'] || 0) + 1;
      const s14 = (reason, message) => add('C14', reason, el, { basis: 'syntax', message });
      const head = el.firstElementChild;
      const review = el.matches('.doc-annotation-range');
      /* A bounded assessed range opens with its record, whose own anatomy C14.record judges. */
      const record = !review && head && head.matches(ASSESSMENT_RECORD);
      const labeled = review ? head && head.matches('.doc-annotations') && head.querySelector(BORDERED)
        : record || (head && head.matches(RANGE_LABEL));
      if (!labeled) s14('label', review ? 'an annotation range opens with its row, which holds its label' : 'a labeled range opens with its label: its first child is a neutral or keyed bordered label, or a bounded assessed range\'s assessment record');
      else if (!review && !record && !VISIBLE.test(head.textContent)) s14('label', 'a labeled range\'s label names it in words: a label with none opens nothing');
      const parent = el.parentElement;
      if (parent && parent.closest(LABELED)) s14('nest', 'a labeled range never sits inside another');
      if (parent && parent.closest(RANGE_HOSTS)) s14('host', 'a labeled range sits in the document flow or a table cell, or is one whole item of a list in the flow, never inside a list item, a railed passage, a separate surface or panel, a hierarchy level or a note, whose own edges or markers sit where its scope rail would');
      else if (el.matches('li') && !(parent && parent.matches(LISTS))) s14('host', 'an item host is an item of a list: its parent is the ul or ol whose indentation its rail reaches across');
      const shown = getComputedStyle(el).display;
      if (shown === 'contents') { add('C14', 'box', el, { basis: 'computed', message: 'a labeled range is a box: drawn as display: contents it holds no box, and its scope rail lands against another element', display: shown }); continue; }
      if (collapsed(el)) { hold(el, (sink) => { if (renders(el)) { ranged(el, sink); opener(el, sink); } }, heldHere.has(el) ? undefined : 'surface-labeled-range'); governed++; continue; }
      if (!renders(el)) continue;   /* it renders no box: nothing is drawn to judge */
      governed++;
      ranged(el, add);
      opener(el, add);
    }

    /* C15 the scope underline (surface-treatments.css): one solid 2px line 0.36em below the
       baseline, unbroken through descenders, under words that keep their color and their box. Its
       color is the composing meaning's: C12 judges a passage mark's, and this rule a neutral
       underline's. */
    const CONTROLS = 'a, button, input, select, textarea, summary, label, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"]), [role="link"], [role="button"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [role="treeitem"], .surface-text-link, .surface-action';
    /* Drawn as display: contents, an underline keeps its words and loses its line. */
    const contents = (el, add) => add('C15', 'words', el, { basis: 'computed', message: 'a scope underline is an inline run of words: drawn as display: contents it draws no line while its words still show', display: 'contents' });
    function underlined(el, add) {
      const cmp = (reason, detail) => add('C15', reason, el, { basis: 'computed', ...detail });
      const c = getComputedStyle(el);
      const lines = c.textDecorationLine.trim().split(/\s+/);
      /* A keyword thickness or offset (auto, from-font) parses as no number and fails. */
      if (lines.length !== 1 || lines[0] !== 'underline' || c.textDecorationStyle !== 'solid' || !(Math.abs(px(c.textDecorationThickness) - SCOPE_LINE.thickness) <= TOL) ||
          !(Math.abs(px(c.textUnderlineOffset) - SCOPE_LINE.offset * px(c.fontSize)) <= 0.5) || c.textDecorationSkipInk !== 'none' || clear(c.textDecorationColor)) {
        cmp('line', { message: 'a scope underline is one solid ' + SCOPE_LINE.thickness + 'px line ' + SCOPE_LINE.offset + 'em below the baseline, unbroken through descenders, and not transparent', got: { line: c.textDecorationLine, style: c.textDecorationStyle, thickness: c.textDecorationThickness, offset: c.textUnderlineOffset, skipInk: c.textDecorationSkipInk, color: c.textDecorationColor, fontSize: c.fontSize } });
      }
      const parent = el.parentElement ? getComputedStyle(el.parentElement).color : c.color;
      const pads = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft];
      if (c.display !== 'inline' || c.color !== parent || !clear(c.backgroundColor) || (c.backgroundImage && c.backgroundImage !== 'none') ||
          ['Top', 'Right', 'Bottom', 'Left'].some((side) => drawn(c, side)) || pads.some((v) => Math.abs(px(v)) > TOL)) {
        cmp('words', { message: 'a scope underline is an inline run of words that keep their color and their box: no text color, fill, border or padding of its own', display: c.display, color: c.color, expected: parent, background: c.backgroundColor, image: c.backgroundImage, padding: pads.join(' ') });
      }
      if (!el.matches('mark.doc-passage-mark') && probe(el, 'border-left:1px solid var(--fg-3)').border !== c.textDecorationColor) {
        cmp('color', { message: 'a neutral scope underline is the tertiary foreground: a color arrives only with a governed meaning, Review Semantics\' passage mark', got: c.textDecorationColor });
      }
    }
    for (const el of all(UNDERLINED)) {
      counts['scope-underline'] = (counts['scope-underline'] || 0) + 1;
      if (el.matches(CONTROLS) || (el.parentElement && el.parentElement.closest(CONTROLS))) add('C15', 'attach', el, { basis: 'syntax', message: 'a scope underline is inert: never a link or a control, never composed onto one or set inside one; a link inside its words keeps its own line and states' });
      if (collapsed(el)) { hold(el, (sink) => { if (getComputedStyle(el).display === 'contents') contents(el, sink); else if (renders(el)) underlined(el, sink); }, heldHere.has(el) ? undefined : 'surface-scope-underline'); governed++; continue; }
      if (getComputedStyle(el).display === 'contents') { contents(el, add); governed++; continue; }
      if (!renders(el)) continue;   /* it renders no box: nothing is drawn to judge */
      governed++;
      underlined(el, add);
    }

    /* C16 ordered sequence: the hierarchy rail's geometry, one continuous rail through its last
       step, and one unfilled ring per direct step, centered on the rail and on the label line */
    const printing = matchMedia('print').matches;
    const none = (v) => !v || v === 'none';
    function sequenced(el, add) {
      const c16 = (reason, e, detail) => add('C16', reason, e, { basis: 'computed', ...detail });
      const c = getComputedStyle(el);
      if (c.direction === 'rtl') { c16('direction', el, { message: 'a right-to-left sequence is not yet served: its rail and nodes are drawn on the left, so nothing else here is judged' }); return; }
      const own = hierarchyRailOf(el);
      if (own !== 'rail') c16('rail', el, { message: own === 'none' ? 'an ordered sequence draws no rail'
        : `the sequence rail is the hierarchy rail's geometry, 1px solid ${HIERARCHY_RAIL.color} at the ${HIERARCHY_RAIL.inset} inset (its ${own} differs)` });
      else {
        const sb = getComputedStyle(el, '::before'), sa = getComputedStyle(el, '::after');
        const drawsOwn = (q) => !(none(q.content) || q.content === 'normal') && q.display !== 'none';
        if (!none(c.borderImageSource) || !none(c.boxShadow) || !none(c.backgroundImage) || !none(c.clipPath) || !none(c.maskImage || c.webkitMaskImage) || !none(c.filter) ||
            (c.outlineStyle !== 'none' && px(c.outlineWidth) > TOL) || drawsOwn(sb) || drawsOwn(sa)) {
          c16('rail', el, { message: 'the sequence rail is the list\'s plain 1px border, its one rail: no image, background line, shadow, glow, filter, clip, mask, outline or pseudo-element restyles, cuts or doubles it',
            paint: { borderImage: c.borderImageSource, shadow: c.boxShadow, image: c.backgroundImage, clip: c.clipPath, mask: c.maskImage || c.webkitMaskImage, filter: c.filter, outline: c.outlineWidth + ' ' + c.outlineStyle, before: sb.content, after: sa.content } });
        }
      }
      if (!/flex$/.test(c.display) || c.flexDirection !== 'column' || Math.abs(px(c.rowGap) - parseFloat(TOKENS[SEQUENCE_NODE.gap])) > TOL) {
        c16('gap', el, { message: `a sequence sets its steps ${TOKENS[SEQUENCE_NODE.gap]} (${SEQUENCE_NODE.gap}) apart in one column`, display: c.display, direction: c.flexDirection, gap: c.rowGap });
      }
      if (el.matches('.doc-hierarchy')) c16('hierarchy', el, { message: 'an ordered sequence is not a hierarchy level: it shares the hierarchy rail\'s geometry and composes no .doc-hierarchy' });
      const kids = [...el.children].filter(renders);
      const steps = kids.filter((k) => k.matches(SEQUENCE_STEP));
      for (const k of kids) if (!k.matches(SEQUENCE_STEP)) c16('step', k, { basis: 'syntax', message: 'an ordered sequence holds only its steps: each direct child carries .doc-sequence-step' });
      if (!steps.length) c16('step', el, { basis: 'syntax', message: 'an ordered sequence holds its steps: no direct child carries .doc-sequence-step' });
      /* Width is read where the sequence is one box: a fragmented sequence's scroll width spans its fragments. */
      if ((!printing || el.getClientRects().length === 1) && el.scrollWidth > el.clientWidth + 1) {
        c16('overflow', el, { message: 'a sequence\'s content overflows its width', scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
      }
      const frags = [...el.getClientRects()];
      const bl = px(c.borderLeftWidth);
      /* The fragment of the sequence a box sits in: the one that overlaps it horizontally and holds its top. */
      const fragOf = (r) => frags.find((f) => r.left < f.right && r.right > f.left && r.top >= f.top - 0.5 && r.top <= f.bottom + 0.5);
      /* A box the rail reaches: wholly inside one fragment of the sequence, top to bottom. */
      const onRail = (r) => frags.some((f) => r.left < f.right && r.right > f.left && r.top >= f.top - 0.5 && r.bottom <= f.bottom + 0.5);
      for (const k of steps) {
        counts['doc-sequence-step'] = (counts['doc-sequence-step'] || 0) + 1;
        const s = getComputedStyle(k);
        const b = getComputedStyle(k, '::before');
        const a = getComputedStyle(k, '::after');
        const head = [...k.children].find(renders);
        if (!head || !head.matches('.doc-label')) c16('label', k, { basis: 'syntax', message: 'a sequence step opens on its .doc-label, which its node marks' });
        if (['Top', 'Right', 'Bottom', 'Left'].some((side) => drawn(s, side)) || k.matches('.doc-hierarchy') || !(none(a.content) || a.content === 'normal') ||
            !none(s.boxShadow) || !none(s.backgroundImage) || !none(s.borderImageSource) || (s.outlineStyle !== 'none' && px(s.outlineWidth) > TOL)) {
          c16('segment', k, { message: 'a step draws no rail and no mark of its own box: no border, shadow, background line, border image, outline or ::after; the sequence has one continuous rail, the list\'s own border, and one node per step',
            border: ['Top', 'Right', 'Bottom', 'Left'].map((side) => s['border' + side + 'Width'] + ' ' + s['border' + side + 'Style']).join(' / '), after: a.content,
            shadow: s.boxShadow, image: s.backgroundImage, borderImage: s.borderImageSource, outline: s.outlineWidth + ' ' + s.outlineStyle });
        }
        /* 5: the steps' spacing is the sequence's gap alone */
        if ([s.marginTop, s.marginBottom].some((v) => Math.abs(px(v)) > TOL)) c16('gap', k, { message: `a step adds no margin of its own: the steps sit ${TOKENS[SEQUENCE_NODE.gap]} (${SEQUENCE_NODE.gap}) apart, the sequence's gap`, margin: s.marginTop + ' ' + s.marginBottom });
        if (printing && !/^avoid(-page)?$/.test(s.breakInside)) c16('print', k, { message: 'in print a sequence step is kept whole, so its node, label and body travel together', breakInside: s.breakInside });
        const parts = [...k.getClientRects()];
        if (printing && parts.length > 1) {
          let cols = null;
          for (let p = k.parentElement; p && !cols; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.columnCount !== 'auto' || ps.columnWidth !== 'auto') cols = p; }
          const fits = cols ? parts.reduce((t, r) => t + r.height, 0) <= cols.clientHeight - px(getComputedStyle(cols).paddingTop) - px(getComputedStyle(cols).paddingBottom) + TOL : true;
          if (fits) c16('split', k, { message: 'in print a step that fits on one sheet is not broken across two: its node would stand apart from part of its step', fragments: parts.length });
        }
        if (!parts.length) continue;
        /* A step one fragment tall is judged to the end of what it holds, its overflowing content included. */
        const extent = parts.length === 1 ? [{ left: parts[0].left, right: parts[0].right, top: parts[0].top, bottom: Math.max(parts[0].bottom, parts[0].top + k.clientTop + k.scrollHeight) }] : parts;
        if (extent.some((r) => !onRail(r))) c16('reach', k, { message: 'the rail reaches every step: a step lies outside its sequence\'s box, past the end of its rail' });
        /* the node */
        const drawnNode = !(none(b.content) || b.content === 'normal') && b.display !== 'none' && b.visibility === 'visible' && parseFloat(b.opacity) >= 1;
        if (!drawnNode) { c16('node', k, { message: 'a sequence step carries one node: its ::before draws a visible ring', content: b.content, display: b.display, visibility: b.visibility, opacity: b.opacity }); continue; }
        const at = (v, want) => Math.abs(px(v) - want) <= TOL;
        const ring = b.position === 'absolute' && s.position !== 'static' && b.boxSizing === 'border-box' && at(b.width, SEQUENCE_NODE.diameter) && at(b.height, SEQUENCE_NODE.diameter) &&
          ['Top', 'Right', 'Bottom', 'Left'].every((side) => b['border' + side + 'Style'] === 'solid' && at(b['border' + side + 'Width'], SEQUENCE_NODE.ring)) &&
          ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'].every((corner) => b['border' + corner + 'Radius'] === '50%') &&
          [b.transform, b.translate, b.rotate, b.scale].every(none) && [b.marginTop, b.marginRight, b.marginBottom, b.marginLeft].every((v) => Math.abs(px(v)) <= TOL);
        if (!ring) c16('ring', k, { message: `a node is a ${SEQUENCE_NODE.diameter}px round ring, a ${SEQUENCE_NODE.ring}px solid border, placed by the step and moved by nothing else`,
          got: { position: b.position, host: s.position, sizing: b.boxSizing, width: b.width, height: b.height, border: b.borderLeftWidth + ' ' + b.borderLeftStyle, radius: b.borderTopLeftRadius, transform: [b.transform, b.translate, b.rotate, b.scale].join(' / '), margin: [b.marginTop, b.marginRight, b.marginBottom, b.marginLeft].join(' ') } });
        const want = probe(k, `border-left:1px solid ${SEQUENCE_NODE.color}`).border;
        if (['Top', 'Right', 'Bottom', 'Left'].some((side) => b['border' + side + 'Color'] !== want)) c16('color', k, { message: `a node is drawn in the step label's own ${SEQUENCE_NODE.color}: never an accent, a state or another foreground`, got: b.borderLeftColor, expected: want });
        if (!clear(b.backgroundColor) || !none(b.backgroundImage) || !none(b.boxShadow) || !none(b.filter) || !none(b.borderImageSource) || !none(b.maskImage || b.webkitMaskImage) ||
            !none(b.clipPath) || (b.outlineStyle !== 'none' && px(b.outlineWidth) > TOL)) {
          c16('fill', k, { message: 'a node is an unfilled ring: no fill, wash, image, glow, shadow, filter, clip, mask or outline, because it marks structure, not a status',
            paint: { background: b.backgroundColor, image: b.backgroundImage, shadow: b.boxShadow, filter: b.filter, borderImage: b.borderImageSource, mask: b.maskImage || b.webkitMaskImage, clip: b.clipPath, outline: b.outlineWidth + ' ' + b.outlineStyle } });
        }
        /* Centered on the rail's rule and on the first line of the label the step opens on. The node's
           box is placed from the step's first fragment, its containing block. */
        const first = parts[0];
        const f = fragOf(first);
        const nodeL = first.left + k.clientLeft + px(b.left) + px(b.marginLeft), nodeT = first.top + k.clientTop + px(b.top) + px(b.marginTop);
        const cx = nodeL + px(b.width) / 2, cy = nodeT + px(b.height) / 2;
        /* Where no fragment of the sequence holds the step, the rail does not reach it (C16.reach) and
           there is no rule to center the node on. */
        const railX = f ? f.left + bl / 2 : null;
        let lineY = null;
        /* The label's first line starts at its content box: below its own top border and padding. */
        if (head && head.matches('.doc-label')) { const hr = head.getClientRects()[0]; const hs = getComputedStyle(head); if (hr) lineY = hr.top + head.clientTop + px(hs.paddingTop) + px(hs.lineHeight) / 2; }
        if (railX !== null && (Math.abs(cx - railX) > 0.5 || (lineY !== null && Math.abs(cy - lineY) > 0.5))) {
          c16('center', k, { message: 'a node is centered on the rail\'s rule and on the first line of the step\'s label', dx: +(cx - railX).toFixed(2), dy: lineY === null ? null : +(cy - lineY).toFixed(2) });
        }
        /* Its box is clear when every clipping ancestor and the page hold it. */
        let cut = null, scrolled = 0;
        for (let p = k.parentElement; p && !cut; p = p.parentElement) {
          const box = clipBox(p);
          if (!box) continue;
          scrolled += box.scrollLeft;
          if ((box.x && (nodeL < box.x0 - TOL || nodeL + px(b.width) > box.x0 + box.w + TOL)) || (box.y && (nodeT < box.y0 - TOL || nodeT + px(b.height) > box.y0 + box.h + TOL))) cut = path(p);
        }
        if (!cut && (nodeL + scrolled + scrollX < -TOL || nodeT + scrollY < -TOL)) cut = 'the page';
        if (cut) c16('clearance', k, { message: 'a node reaches ' + (SEQUENCE_NODE.diameter / 2 - 0.5) + 'px outside the sequence\'s border box, left of its rail: here ' + cut + ' cuts it', nodeLeft: +(nodeL + scrolled + scrollX).toFixed(2) });
      }
    }
    for (const el of all(SEQUENCE_STEP)) {
      if (!(el.parentElement && el.parentElement.matches(SEQUENCE))) add('C16', 'step', el, { basis: 'syntax', message: 'a sequence step is a direct child of its .doc-sequence: outside one it carries no node and sits on no rail' });
    }
    for (const el of all(SEQUENCE)) {
      counts['doc-sequence'] = (counts['doc-sequence'] || 0) + 1;
      if (collapsed(el)) { hold(el, (sink) => { if (renders(el)) sequenced(el, sink); }, heldHere.has(el) ? undefined : 'doc-sequence'); governed++; continue; }
      if (!renders(el)) continue;   /* it renders no box: nothing is drawn to judge */
      governed++;
      sequenced(el, add);
    }

    /* C17 the marker (surface-treatments.css): one anatomy for every dot, square and hollow dot a
       surface draws beside a label, at three sizes, its color the composing meaning's. Review
       Semantics' evidence and state marks draw it on their own ::before, which C12 judges. */
    const MARKER_ATTACH = COMPOSITION + ', ' + BORDERED + ', ' + LABELED + ', ' + UNDERLINED + ', ' + SEQUENCE + ', ' + SEQUENCE_STEP + ', ' +
      RAILED + ', ' + PANEL + ', .surface-separate, .surface-fill, .surface-fill-ink, .surface-action, ' + ROLE_CLASSES.map((r) => '.' + r).join(', ');
    function marked(el, add) {
      const cmp = (reason, detail) => add('C17', reason, el, { basis: 'computed', ...detail });
      const c = getComputedStyle(el);
      const shape = MARKER_SHAPES.find((k) => el.classList.contains('surface-marker--' + k)) || 'dot';
      const sizeKey = MARKER_SIZES.find((k) => el.classList.contains('surface-marker--' + k)) || 'sm';
      const size = MARKER.sizes[sizeKey];
      const parent = el.parentElement ? getComputedStyle(el.parentElement).display : '';
      const item = /(flex|grid)$/.test(parent);
      const r = el.getBoundingClientRect();
      const moved = [c.transform, c.translate, c.rotate, c.scale].some((v) => !none(v));
      const empty = !el.firstElementChild && !VISIBLE.test(el.textContent || '');
      if (!empty || !(c.display === 'inline-block' || (item && c.display === 'block')) || c.boxSizing !== 'border-box' || c.flexGrow !== '0' || c.flexShrink !== '0' || moved ||
          Math.abs(r.width - size) > TOL || Math.abs(r.height - size) > TOL) {
        cmp('box', { message: 'a marker is one empty border-box square at the registered size its modifier names (' + MARKER.sizes.sm + 'px with --sm or none, ' + MARKER.sizes.md + 'px with --md, ' + MARKER.sizes.lg + 'px with --lg): an inline-block, or a block where a flex or grid parent blockifies it, that no flex row grows or shrinks and no transform moves',
          size: sizeKey, expected: size, width: +r.width.toFixed(2), height: +r.height.toFixed(2), display: c.display, boxSizing: c.boxSizing, flex: c.flexGrow + ' ' + c.flexShrink, transform: [c.transform, c.translate, c.rotate, c.scale].join(' / '), empty });
      }
      const rad = corners(c).map((x) => radius(x, r.width, r.height));
      const side = Math.min(r.width, r.height);
      if (shape === 'square' ? !rad.every((x) => x <= MARKER.square + TOL) : !rad.every((x) => x >= side / 2 - TOL)) {
        cmp('corner', { message: shape === 'square' ? 'a square marker keeps the registered ' + MARKER.square + 'px corner or less on every corner' : 'a dot and a hollow dot are round: every corner at least half the side', shape, got: corners(c) });
      }
      /* Its color: --surface-marker-color as it resolves at the marker, or the tertiary foreground. */
      const raw = tokenAt(el, '--surface-marker-color');
      const want = probe(el, 'border-left:1px solid ' + (raw || 'var(--fg-3)')).border;
      const paint = { image: c.backgroundImage, shadow: c.boxShadow, filter: c.filter, outline: c.outlineWidth + ' ' + c.outlineStyle, opacity: c.opacity };
      const painted = !none(c.backgroundImage) || !none(c.boxShadow) || !none(c.filter) || (c.outlineStyle !== 'none' && px(c.outlineWidth) > TOL) || parseFloat(c.opacity) < 1;
      const sides = ['Top', 'Right', 'Bottom', 'Left'];
      const border = sides.map((s) => c['border' + s + 'Width'] + ' ' + c['border' + s + 'Style'] + ' ' + c['border' + s + 'Color']).join(' / ');
      if (shape === 'hollow') {
        const ring = !clear(want) && sides.every((s) => c['border' + s + 'Style'] === 'dashed' && Math.abs(px(c['border' + s + 'Width']) - MARKER.hollow) <= TOL && c['border' + s + 'Color'] === want);
        if (!ring || !clear(c.backgroundColor) || painted) {
          cmp('hollow', { message: 'a hollow marker is unfilled, inside a ' + MARKER.hollow + 'px dashed edge on all four sides in its color, never transparent, with no shadow, outline or filter, at full opacity', expected: want, background: c.backgroundColor, border, ...paint });
        }
      } else {
        const edge = sides.every((s) => !drawn(c, s)) ||
          sides.every((s) => c['border' + s + 'Style'] === 'solid' && Math.abs(px(c['border' + s + 'Width']) - MARKER.edge) <= TOL && c['border' + s + 'Color'] === c.borderTopColor);
        if (clear(c.backgroundColor) || c.backgroundColor !== want || !edge || painted) {
          cmp('fill', { message: 'a filled marker is its color at 100%, never transparent, with no image, shadow, outline or filter, at full opacity, and no edge but one ' + MARKER.edge + 'px solid line alike on all four sides', expected: want, background: c.backgroundColor, border, ...paint });
        }
      }
    }
    for (const el of all(MARKED)) {
      counts['marker'] = (counts['marker'] || 0) + 1;
      const mods = [...el.classList].filter((k) => k.startsWith('surface-marker--')).map((k) => k.slice('surface-marker--'.length));
      const shapes = mods.filter((k) => MARKER_SHAPES.includes(k)), sizes = mods.filter((k) => MARKER_SIZES.includes(k));
      const unknown = mods.filter((k) => !MARKER_SHAPES.includes(k) && !MARKER_SIZES.includes(k));
      /* A marker whose modifiers conflict has no one anatomy to judge; one that is also another
         treatment's or the composition's element, or a control, is that element. Either is reported
         here, and its anatomy is not judged. */
      let judgeable = true;
      if (shapes.length > 1 || sizes.length > 1 || unknown.length) {
        add('C17', 'shape', el, { basis: 'syntax', message: 'a marker takes at most one shape (--dot, --square or --hollow) and one size (--sm, --md or --lg), and no other modifier: a hollow marker is never square', shapes, sizes, unknown });
        judgeable = false;
      }
      if (el.matches(MARKER_ATTACH) || el.matches(CONTROLS)) {
        add('C17', 'attach', el, { basis: 'syntax', message: 'a marker is inert and stands alone beside its label: never a control or a focusable element, and never also an element of the annotation composition, a bordered label, a chip, a filled shape or its ink, a range, an underline, a sequence, a rail, a panel, a compact action or a text role' });
        judgeable = false;
      }
      if (!judgeable) continue;
      if (collapsed(el)) { hold(el, (sink) => { if (renders(el)) marked(el, sink); }, heldHere.has(el) ? undefined : 'surface-marker'); governed++; continue; }
      if (!renders(el)) continue;   /* it renders no box: nothing is drawn to judge */
      governed++;
      marked(el, add);
    }

    /* C18 the decision record (Review Semantics): one decision shown on its own, outside a reviewed
       document's annotation, as a panel (PERIMETER PAINT, the bordered label) or, declared with
       data-record-presentation="node", as a decision node in a diagram (FILL PAINT). It is judged at
       rest wherever it sits, from its markup and computed paint, and never held. */
    const RECORD_ROLES = ['proposed', 'open', 'accepted', 'declined'];
    const RECORD_ATTACH = COMPOSITION + ', ' + BORDERED + ', ' + LABELED + ', ' + UNDERLINED + ', ' + SEQUENCE + ', ' + SEQUENCE_STEP + ', ' +
      RAILED + ', ' + KEYED + ', ' + MARKED + ', .surface-emphasis, .surface-fill--neutral, ' + ROLE_CLASSES.map((r) => '.' + r).join(', ');
    /* A node is a shape in a figure: never a separate surface, a panel or a perimeter. */
    const NODE_ATTACH = RECORD_ATTACH + ', ' + PANEL + ', .surface-separate, .surface-perimeter';
    /* A panel's own composition, and the axis classes that would contradict it. */
    const PANEL_CLASSES = ['surface-separate', 'surface-material-page', 'surface-attach-free', 'surface-elevation-flush', 'surface-perimeter'];
    const PANEL_OTHERS = ['surface-fill', 'surface-panel', 'surface-material-panel', 'surface-attach-top', 'surface-attach-bottom', 'surface-attach-full-width', 'surface-attach-chip', 'surface-elevation-raised'];
    const RECORD_CONTROLS = CONTROLS + ', .surface-cta, .surface-attention-edge';
    /* Hosts that make whatever they hold part of a control. A scrolling box's tabindex is not one. */
    const RECORD_HOSTS = 'a, button, summary, label, select, option, [contenteditable]:not([contenteditable="false"]), [role="link"], [role="button"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [role="treeitem"], .surface-text-link, .surface-action, .surface-cta, .surface-attention-edge';
    const OUTCOME = { proposed: ['proposed', 'correction requested'], open: ['open question'], accepted: ['accepted'], declined: ['declined'], none: ['no decision recorded'] };
    const phrase = (words, p) => new RegExp('(^|[^\\p{L}\\p{N}])' + p.replace(/ /g, '\\s+') + '(?=$|[^\\p{L}\\p{N}])', 'iu').test(words);
    const own = (rec, node) => (node.nodeType === 1 ? node : node.parentElement).closest('.review-record') === rec;
    const isSvg = (el) => typeof SVGElement !== 'undefined' && el instanceof SVGElement;
    /* A computed color as [r, g, b, a] on 0–255: rgb(), rgba() and the color(srgb …) a color-mix() computes to. */
    const rgbaOf = (s) => {
      let m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(s || '');
      if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
      m = /^color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.]+))?\s*\)$/.exec(s || '');
      if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : +m[4]];
      return null;
    };
    const sameHue = (a, b) => { const x = rgbaOf(a), y = rgbaOf(b); return !!x && !!y && [0, 1, 2].every((i) => Math.abs(x[i] - y[i]) <= 1); };
    for (const rec of all('.review-record')) {
      counts['review-record'] = (counts['review-record'] || 0) + 1;
      governed++;
      const v = rec.getAttribute('data-review');
      const known = RECORD_ROLES.includes(v || '');
      if (!known) {
        add('C18', 'vocab', rec, { basis: 'syntax', value: v, message: v === 'none' ? 'no decision recorded draws no record: none binds no color and has no ink, and a missing record is no decision' : 'a record carries data-review proposed, open, accepted or declined: the pending or decided role it reports' });
      }
      /* Its presentation: a panel unless it declares itself a node, which sits in a diagram. */
      const pres = rec.getAttribute('data-record-presentation');
      const node = pres === 'node';
      const figure = isSvg(rec) || (rec.parentElement && rec.parentElement.closest('svg, [role="img"]'));
      if ((pres !== null && !node) || (node && !figure)) {
        add('C18', 'presentation', rec, { basis: 'syntax', value: pres, message: 'a record is a panel unless it declares data-record-presentation="node", and no other value; a node is a decision node in a diagram, inside an svg or an element whose role is img' });
      }
      /* Its fields, its own: a nested record's are that record's. */
      const fields = [...rec.querySelectorAll('[data-record-field]')].filter((f) => own(rec, f));
      const names = fields.map((f) => f.getAttribute('data-record-field'));
      const tally = (n) => names.filter((k) => k === n).length;
      const hidden = (f) => { for (let e = f; e && e !== rec; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || parseFloat(c.opacity) === 0) return true; } return getComputedStyle(f).visibility !== 'visible'; };
      /* A field is present only through a letter or number it shows: text inside it whose own element is not
         display: none, computes visibility visible and, with every element from there up to the record, the
         field's included, is not at zero opacity. Words a child hides that way do not count, and nor does
         punctuation left around them. */
      const shown = (f) => { const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (/[\p{L}\p{N}]/u.test(n.textContent) && n.parentElement && !hidden(n.parentElement)) return true; } return false; };
      const blank = fields.filter((f) => !shown(f));
      const unknown = names.filter((n) => !['object', 'actor', 'scope', 'condition'].includes(n));
      const nested = fields.filter((f) => f.parentElement && f.parentElement.closest('[data-record-field]') && rec.contains(f.parentElement.closest('[data-record-field]')));
      if (tally('object') !== 1 || tally('actor') !== 1 || tally('scope') !== 1 || unknown.length || nested.length || blank.length) {
        add('C18', 'fields', rec, { basis: 'syntax', message: 'a record names, each once in a field of its own (data-record-field), what it concerns (object), who decided or decides (actor) and its scope (scope), and any material condition (condition), each in words no style inside the record hides, and no field holds another', fields: names, unknown, blank: blank.map(path), nested: nested.map(path) });
      }
      if (rec.matches(RECORD_CONTROLS) || rec.querySelector(RECORD_CONTROLS) || (rec.parentElement && rec.parentElement.closest(RECORD_HOSTS))) {
        add('C18', 'inert', rec, { basis: 'syntax', message: 'a record is inert: never a link, a control, a focusable or editable element, an action or an attention edge, holding none, and set inside no link, control, editable element, action or attention edge; a link to the reviewed object sits beside it' });
      }
      const facets = ['evidence', 'state', 'assessment'].filter((f) => rec.hasAttribute('data-' + f));
      const nodeLabel = node && [...rec.querySelectorAll('.review-record-outcome')].some((l) => own(rec, l));
      if (rec.matches(node ? NODE_ATTACH : RECORD_ATTACH) || (rec.parentElement && rec.parentElement.closest(COMPOSITION + ', .review-record')) || facets.length || nodeLabel) {
        add('C18', 'attach', rec, { basis: 'syntax', message: 'a record stands on its own: never an element of the annotation composition or inside one, where the mark, the range and the passage mark stay the channels; never inside another record; never a bordered label, a chip, a marker, a range, an underline, a sequence, a rail, a content-emphasis panel, the neutral shape or a text role, and a node never a separate surface or a perimeter and holding no outcome label, a panel\'s; and it carries no evidence, state or assessment attribute', facets, nodeLabel });
      }
      if (!known) continue;   /* with no role there is no outcome, value or ink to judge */
      /* Its outcome, in the words outside its fields: its own role's, and no other. */
      const loose = [];
      const walker = document.createTreeWalker(rec, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const host = n.parentElement;
        if (host && own(rec, n) && !hidden(host) && !(host.closest('[data-record-field]') && rec.contains(host.closest('[data-record-field]')))) loose.push(n.textContent);
      }
      const words = loose.join(' ').replace(/\s+/g, ' ').trim();
      const others = Object.keys(OUTCOME).filter((k) => k !== v && OUTCOME[k].some((p) => phrase(words, p)));
      if (!OUTCOME[v].some((p) => phrase(words, p)) || others.length) {
        add('C18', 'words', rec, { basis: 'syntax', message: 'a record states its one outcome in words outside its fields: Proposed or Correction requested, Open question, Accepted or Declined, and no other', role: v, words: words.slice(0, 80), others });
      }
      const at = rec.closest('svg') || rec;
      const want = probe(at, 'color:var(--review-' + v + ', transparent)').color;
      const bearers = [rec, ...rec.querySelectorAll('*')].filter((e) => own(rec, e) && ownText(e) && [...e.childNodes].some((n) => n.nodeType === 3 && VISIBLE.test(n.textContent)));
      if (!node) {
        /* A panel: the separate surface, its perimeter and bloom in the role's value, no wash. */
        const c = getComputedStyle(rec);
        const sides = ['Top', 'Right', 'Bottom', 'Left'];
        const missing = PANEL_CLASSES.filter((k) => !rec.classList.contains(k));
        const contrary = PANEL_OTHERS.filter((k) => rec.classList.contains(k));
        const edge = sides.every((d) => c['border' + d + 'Style'] === 'solid' && Math.abs(px(c['border' + d + 'Width']) - 1) <= TOL && c['border' + d + 'Color'] === want);
        const bloom = shadows(c.boxShadow).some((l) => !l.inset && l.lens.length >= 3 && l.lens[2] > TOL && sameHue(l.color, want) && rgbaOf(l.color)[3] > 0);
        /* The owner's own panel in this role, beside the record: its material, corners and full shadow. */
        const ref = document.createElement('div');
        ref.className = PANEL_CLASSES.join(' ');
        ref.style.setProperty('--surface-perimeter-color', 'var(--review-' + v + ')');
        (rec.parentElement || document.body).insertBefore(ref, rec.nextSibling);
        const rf = getComputedStyle(ref);
        const PAINT = ['backgroundColor', 'backgroundImage', 'backdropFilter', 'boxShadow', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
        const unlike = PAINT.filter((k) => c[k] !== rf[k]);
        ref.remove();
        /* Nothing above or on the record fades, blends or filters it. */
        const veiled = [];
        for (let e = rec; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (parseFloat(s.opacity) < 1 || s.mixBlendMode !== 'normal' || !none(s.filter)) veiled.push(path(e)); }
        if (missing.length || contrary.length || clear(want) || !edge || !bloom || unlike.length || veiled.length) {
          add('C18', 'panel', rec, { basis: 'computed', message: 'a record shown as a panel is the separate surface .surface-separate .surface-material-page .surface-attach-free .surface-elevation-flush .surface-perimeter, and no other material, attachment, elevation or fill; its edge is 1px solid in its role\'s value on every side and it blooms in that value; its background, corners and shadow are the owner\'s panel in that role, with no wash, image or added shadow; and nothing on it or above it lowers its opacity, blends or filters it', expected: want, missing, contrary, edge: sides.map((d) => c['border' + d + 'Width'] + ' ' + c['border' + d + 'Style'] + ' ' + c['border' + d + 'Color']).join(' / '), differs: Object.fromEntries(unlike.map((k) => [k, c[k] + ' (owner: ' + rf[k] + ')'])), veiled });
        }
        /* Its outcome label: the first element child, one bordered label in the label role, its border in the role's value, naming the outcome. */
        const labels = [...rec.querySelectorAll('.review-record-outcome')].filter((l) => own(rec, l));
        const lab = labels[0];
        const lc = lab ? getComputedStyle(lab) : null;
        const said = lab ? lab.textContent.replace(/\s+/g, ' ').trim() : '';
        if (labels.length !== 1 || rec.firstElementChild !== lab || !lab.matches('.doc-label.surface-bordered-label') || lab.matches('.doc-mark, .surface-emphasis-chip, [data-review], [data-evidence], [data-state], [data-assessment]') ||
            hidden(lab) || !sides.every((d) => lc['border' + d + 'Color'] === want) || !OUTCOME[v].some((p) => phrase(said, p))) {
          add('C18', 'label', rec, { basis: 'computed', message: 'a panel opens with its one outcome label: its first element child, .review-record-outcome, a bordered label in the label role (.doc-label) and never a review mark, an emphasis chip or a facet-bearing element, its border in the role\'s value and its words naming the record\'s outcome', expected: want, labels: labels.length, first: rec.firstElementChild ? path(rec.firstElementChild) : null, border: lc ? lc.borderTopColor : null, words: said.slice(0, 40) });
        }
        /* Its words: the theme's text roles, never the role's value or a fill's ink. */
        const roles = ['--fg-1', '--fg-2', '--fg-3'].map((k) => probe(rec, 'color:var(' + k + ', transparent)').color);
        const off = bearers.filter((e) => !roles.includes(getComputedStyle(e).color));
        if (off.length) {
          add('C18', 'text', rec, { basis: 'computed', message: 'a panel\'s words keep the theme\'s text roles, --fg-1, --fg-2 or --fg-3: never its role\'s value, a fill\'s ink or another color', examples: off.slice(0, 3).map((e) => path(e) + ' ' + getComputedStyle(e).color) });
        }
        continue;
      }
      /* A node: its one filled shape, the record itself or its single .surface-fill descendant. */
      const shapes = [...(rec.matches('.surface-fill') ? [rec] : []), ...[...rec.querySelectorAll('.surface-fill')].filter((s) => own(rec, s))];
      if (shapes.length !== 1) {
        add('C18', 'fill', rec, { basis: 'computed', message: 'a node is one filled shape: the record itself carries .surface-fill, or an SVG record holds exactly one .surface-fill shape', shapes: shapes.length });
        continue;   /* with no one shape, its paint is not judged, nor the words a missing fill leaves */
      }
      const s = shapes[0], c = getComputedStyle(s), rc = getComputedStyle(rec);
      const sides = ['Top', 'Right', 'Bottom', 'Left'];
      const fill = isSvg(s) ? c.fill : c.backgroundColor;
      const edge = isSvg(s) ? (none(c.stroke) || (c.stroke === want && parseFloat(c.strokeOpacity) >= 1)) : sides.every((d) => !drawn(c, d) || c['border' + d + 'Color'] === want);
      const plain = none(c.backgroundImage) && none(c.filter) && parseFloat(c.opacity) >= 1 && parseFloat(rc.opacity) >= 1 && (!isSvg(s) || parseFloat(c.fillOpacity) >= 1);
      if (clear(want) || fill !== want || !edge || !plain) {
        add('C18', 'fill', s, { basis: 'computed', message: 'a node\'s shape takes its role\'s value at 100% as its fill and its drawn edge, never transparent, with no image or filter and at full opacity, the record\'s included', expected: want, fill, edge: isSvg(s) ? c.stroke : sides.map((d) => c['border' + d + 'Color']).join(' / '), image: c.backgroundImage, filter: c.filter, opacity: c.opacity + ' / ' + rc.opacity });
      }
      /* Its words: every element holding them takes the role's ink, as text color or an SVG text's fill. */
      const ink = probe(at, 'color:var(--review-' + v + '-ink, transparent)').color;
      const off = bearers.filter((e) => clear(ink) || (isSvg(e) ? getComputedStyle(e).fill : getComputedStyle(e).color) !== ink);
      if (off.length) {
        add('C18', 'ink', rec, { basis: 'computed', message: 'a node\'s words take its role\'s ink, --review-' + v + '-ink, FILL PAINT\'s for its color: never the role\'s value, a text role\'s color or the theme foreground', expected: ink, examples: off.slice(0, 3).map((e) => path(e) + ' ' + (isSvg(e) ? getComputedStyle(e).fill : getComputedStyle(e).color)) });
      }
    }

    for (const [el, h] of heldHere) held.set(el, h);
    const status = findings.length ? 'fail' : governed === 0 ? 'vacuous' : collapsedHere.length ? 'incomplete' : 'pass';
    return { status, pass: status === 'pass', governed, counts, tokens, findings, profiles: profileReport, assignment: assignmentReport, unmapped, collapsed: collapsedHere };
  }

  /* ---- The interaction half, driven by the runner ------------------------
     The runner calls prepare(), which opens every disclosure in scope. For
     C9 it then calls targets(), then for each testable link: point() and
     neutral() to place a real pointer, read() at rest, under the pointer and
     after it leaves; then walks the page with real Tab presses, calling
     read() on each governed link that takes focus; then judge(records).
     Last, it calls collapsed(), which judges the C12, C13, C14, C15, C16 and
     C17 elements a resting check held. */
  const ATTR = 'data-ask-rc';
  const byId = (id) => document.querySelector(`[${ATTR}="${id}"]`);
  const rendered = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const interaction = {
    /* Open every closed disclosure in scope, so links inside it render. A
       member of an exclusive group (<details name>) would close the others as
       it opens, so the group name is set aside until cleanup(). */
    prepare(opts) {
      const scope = resolveScope((opts || {}).scope);
      let opened = 0;
      const ds = [...(scope.matches && scope.matches('details') ? [scope] : []), ...scope.querySelectorAll('details')];
      for (const d of ds) if (d.hasAttribute('name')) { d.setAttribute(ATTR + '-name', d.getAttribute('name')); d.removeAttribute('name'); }
      for (const d of ds) if (!d.open) { d.open = true; opened++; }
      return opened;
    },
    /* With every disclosure in scope open, judge what each C12 to C17 element a resting check held
       presents, wherever it now sits, once the animations on it, inside it and on its ancestors
       have finished: its findings carry state "open". An element still collapsed fails its held
       reason marked "collapsed"; one no longer on the page fails it marked "removed". */
    collapsed() {
      for (const el of held.keys()) {
        if (!el.isConnected) continue;
        const anims = el.getAnimations({ subtree: true });
        for (let a = el.parentElement; a; a = a.parentElement) anims.push(...a.getAnimations());
        for (const x of anims) { try { x.finish(); } catch (e) { /* an infinite animation cannot finish */ } }
      }
      const findings = [];
      let judged = 0;
      for (const [el, h] of [...held]) {
        held.delete(el);
        judged++;
        const sink = (state) => (rule, reason, e, detail) => findings.push({ rule, reason: rule + '.' + reason, element: path(e),
          text: text(e), container: h.container, state, ...detail });
        const [noun, reason, basis, rule = 'C12'] = HELD_KIND[h.kind];
        if (!el.isConnected) sink('removed')(rule, reason, el, { basis, message: noun + ' held for its open presentation left the page as its disclosure opened, so what it presents cannot be proven' });
        else if (collapsed(el)) sink('collapsed')(rule, reason, el, { basis, message: noun + ' whose disclosure is closed when it is judged is not seen, so what it presents cannot be proven: the runner did not open that disclosure, or the page closed it again' });
        else for (const judge of h.judges) judge(sink('open'));
      }
      return { judged, findings };
    },
    targets(opts) {
      const scope = resolveScope((opts || {}).scope);
      const els = [...(scope.matches && scope.matches('a, .doc-toc-link') ? [scope] : []), ...scope.querySelectorAll('a, .doc-toc-link')].filter(isGovernedLink);
      return els.map((el, i) => {
        el.setAttribute(ATTR, String(i));
        const control = el.closest('[data-control]');
        return { id: String(i), element: path(el), text: text(el), toc: el.classList.contains('doc-toc-link'),
          testable: el.classList.contains('surface-text-link'), rendered: rendered(el),
          container: control ? control.dataset.control : (el.closest('#conforming') ? 'conforming specimen' : null) };
      });
    },
    scroll(id) { const el = byId(id); el.scrollIntoView({ block: 'center', inline: 'nearest' }); return true; },
    /* A viewport point that lands on the link itself. */
    point(id) {
      const el = byId(id);
      for (const r of el.getClientRects()) {
        for (const [fx, fy] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.1, 0.5]]) {
          const x = r.left + r.width * fx, y = r.top + r.height * fy;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
          const hit = document.elementFromPoint(x, y);
          if (hit && (hit === el || el.contains(hit))) return { x: Math.round(x), y: Math.round(y) };
        }
      }
      return null;
    },
    /* A viewport point over nothing interactive. */
    neutral() {
      const pts = [];
      for (const fy of [0.02, 0.5, 0.98, 0.25, 0.75]) for (const fx of [0.01, 0.99, 0.5, 0.2, 0.8]) pts.push([innerWidth * fx, innerHeight * fy]);
      for (const [x, y] of pts) {
        const hit = document.elementFromPoint(x, y);
        if (!hit || !hit.closest('a, button, summary, label, input, select, textarea, [tabindex], [onmouseenter], [onmouseover]')) return { x: Math.round(x), y: Math.round(y) };
      }
      return { x: 0, y: 0 };
    },
    read(id) {
      const el = byId(id);
      getComputedStyle(el).textDecorationColor;               /* flush style, so a pending transition exists */
      for (const a of el.getAnimations()) { try { a.finish(); } catch (e) { /* an infinite animation cannot finish */ } }
      const c = getComputedStyle(el);
      return { hover: el.matches(':hover'), focusVisible: el.matches(':focus-visible'), line: c.textDecorationLine,
        thickness: c.textDecorationThickness, color: c.textDecorationColor, opacity: c.opacity };
    },
    active() { const a = document.activeElement; return a && a.hasAttribute && a.hasAttribute(ATTR) ? a.getAttribute(ATTR) : (a === document.body || !a ? '#body' : '#other'); },
    blur() { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return true; },
    expected(id) {
      const el = byId(id);
      const out = {};
      for (const [state, want] of Object.entries(LINK_STATES)) out[state] = { ...want, color: probe(el, `text-decoration-color:${want.color}`).decoColor };
      return out;
    },
    /* Governed links whose states cannot be tested: one carrying
       surface-text-link that renders no box, and one without it that no
       resting check saw (a script added it), so neither C4 nor C7 judged it. */
    untested() {
      const findings = [];
      for (const el of document.querySelectorAll(`[${ATTR}]`)) {
        const control = el.closest('[data-control]');
        const container = control ? control.dataset.control : (el.closest('#conforming') ? 'conforming specimen' : null);
        const add = (reason, message) => findings.push({ rule: 'C9', reason: 'C9.' + reason, element: path(el), text: text(el), container, message });
        if (el.classList.contains('surface-text-link')) { if (!rendered(el)) add('unrendered', 'a governed link renders no box with every disclosure open, so its states cannot be proven'); }
        else if (!seenLinks.has(el)) add('class', 'a governed link that appeared after the resting check lacks surface-text-link');
      }
      return findings;
    },
    judge(records) {
      const findings = [];
      for (const r of records) {
        const el = byId(r.id);
        const add = (reason, message, detail) => findings.push({ rule: 'C9', reason: 'C9.' + reason, element: path(el), text: text(el), container: r.container, message, ...detail });
        const want = interaction.expected(r.id);
        const same = (got, w, keys) => keys.filter((k) => (k === 'line' ? !String(got[k]).includes(w[k]) : got[k] !== w[k]));
        const restBad = same(r.rest, want.rest, ['line', 'thickness', 'color', 'opacity']);
        if (restBad.length) add('rest', 'the resting underline is not surface-text-link\'s', { differs: restBad, expected: want.rest, got: r.rest });
        if (!r.point) add('unhittable', 'a rendered governed link that a pointer cannot reach at its own position');
        else {
          const hoverBad = r.hover.hover ? same(r.hover, want.hover, ['line', 'thickness', 'color', 'opacity']) : ['hover not applied'];
          if (hoverBad.length) add('hover', 'under a real pointer the link does not show the full magenta underline', { differs: hoverBad, expected: want.hover, got: r.hover });
          const leaveBad = r.leave.hover ? ['still hovered'] : same(r.leave, r.rest, ['line', 'thickness', 'color', 'opacity']);
          if (leaveBad.length) add('leave', 'after the pointer leaves, the link does not return to its rest state', { differs: leaveBad, rest: r.rest, got: r.leave });
        }
        if (!r.focus) add('unreached', 'keyboard Tab never focused this rendered governed link');
        else {
          const focusBad = r.focus.focusVisible ? same(r.focus, want.focus, ['line', 'thickness', 'color']) : ['focus-visible not applied'];
          if (focusBad.length) add('focus', "under keyboard focus the link does not show surface-text-link's focus underline", { differs: focusBad, expected: want.focus, got: r.focus });
        }
      }
      return findings;
    },
    cleanup() {
      for (const el of document.querySelectorAll(`[${ATTR}]`)) el.removeAttribute(ATTR);
      for (const d of document.querySelectorAll(`details[${ATTR}-name]`)) { d.setAttribute('name', d.getAttribute(ATTR + '-name')); d.removeAttribute(ATTR + '-name'); }
      return true;
    },
  };

  global.ASKRoleConformance = { check, interaction, MATRIX, TOKENS, THEME_TOKENS, LINK_STATES, RAIL, RAIL_COLOR, HIERARCHY_RAIL, LABEL_BOX };
})(typeof window !== 'undefined' ? window : globalThis);
