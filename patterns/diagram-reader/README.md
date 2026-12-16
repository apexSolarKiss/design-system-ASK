# Inline diagram reader

Place a drawing between two passages. A reader can explore details or save the whole figure, then continue where they left off. The [inheritance article](diagram-reader.html) shows an interactive figure followed by one that needs only CSS. [Open the gallery preview](../view/diagram-reader.html).

## Start with the drawing

The author owns the drawing, its size within the article, the words that explain it and the destination of any link. Supply a short text equivalent, a caption and a working link when a full version exists. Keep the caption and link in the HTML even if the drawing arrives later. If scripting is unavailable, the article still makes sense.

Load the DS foundations and fonts, `surface-panel.css`, `surface-action.css` and then `diagram-reader.css`. Use a native figure where the drawing belongs. The same markup works in a shell article and in HTML generated from an explicit figure reference. The shell needs no change.

```html
<figure class="surface-panel diagram-reader" data-diagram="return"
        aria-labelledby="return-title" aria-describedby="return-summary">
  <figcaption>
    <span class="surface-panel-title" id="return-title">Returning a book</span>
  </figcaption>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 60"
       role="img" aria-label="At the desk, then on the shelf" text-anchor="middle">
    <path class="edge" d="M105 30H155"/>
    <rect class="node-box" x="5" y="5" width="100" height="50"/>
    <text class="node-label" x="55" y="30">Desk</text>
    <rect class="node-box" x="155" y="5" width="100" height="50"/>
    <text class="node-label" x="205" y="30">Shelf</text>
  </svg>
</figure>
<p id="return-summary">After check-in, the book goes back on the shelf.</p>
```

For a static figure, omit `data-diagram` and stop here. Only the outer panel casts a shadow. A `.node-box` uses secondary glass, a fine line and medium corners. Use `.node-label` for text, `.node-note` for a note, `.flow-group` for a group outline and `.edge` for a connection. Drawings may add their own geometry, accents and local classes. Solid semantic roles require their own paint and meaning. A box is interactive only when the author declares a target.

## Add controls

Load `diagram-reader.js` after the markup. The host calls one of the following entry points. This example enables PNG export as well as Fit, zoom and Expand.

```js
const article = document.querySelector('article');
const reader = DiagramReader.mountFigures(article, {
  return: {export: {name: 'book-return', fonts: '../../fonts-embedded.js'}}
});
```

- `mount(figure, options)` activates one chosen figure. It expects a caption with a `.surface-panel-title`. It throws for a missing drawing, bad viewBox or missing target description.
- `mountFigures(article, drawings)` calls it only for `figure.diagram-reader[data-diagram]` in that article, by the exact keys of the supplied object. Inspect the returned `errors` array for skipped entries. Adjacent figures still work.
- Calling either again reuses mounted instances. Call the returned handle’s `destroy()` before replacing content or changing options. It removes the reader and restores the original inline drawing. Give each caption and text equivalent a unique ID, even when reusing the same artwork.

| Option | What to supply |
| --- | --- |
| `drawing` | Trusted local SVG element or SVG string with a positive-width, positive-height viewBox. Omit to use the direct child SVG. Each instance scopes internal IDs and local attribute references, including masks. Use classes for styling. Keep scripts, external resources and untrusted markup out of the SVG. |
| `details` | Object keyed by unique target ID. Each value is an array containing a title and any paragraphs of plain text. Put transparent `.node-hit` shapes with matching `data-id` in a final `.hit-layer` group. Use a group role on an interactive SVG so assistive technology can reach the buttons. |
| `firstView` | Optional opening view for a dense diagram. Set fractional `x` and `y` for the first zoom, a stage width threshold `below` in CSS pixels, a maximum `scale` and a horizontal `span` in drawing units. Fit always restores the whole drawing. |
| `export` | Supply a file stem `name` and a local DS embedded font carrier URL `fonts` relative to the page. The reader adds the theme and PNG extension. Optional `size` sets the long edge in pixels, default 3200. Without both name and fonts the download button stays absent. |

At Fit the page keeps its normal scrolling. Zoom with the controls or select empty space to zoom into a point. Pan with touch, mouse drag or a focused scroll region. Hover previews a detail. Click, tap, Enter and Space pin it. Escape dismisses a pinned detail before closing the dialog. Close returns focus to Expand. Use a standalone page when the available preview frame is small.

## One key for the page and PNG

Place an optional `div.reader-key` inside the figure after the caption and drawing. Give it a group role and accessible name. Each child `div` contains a heading `span` followed by a `dl`. Wrap each `dt` and `dd` pair in a `div`. Start the term with an empty `i` swatch hidden from assistive technology. Set the swatch paint in the host stylesheet.

The key wraps outside the pan region. Export lays out the same terms and descriptions at the SVG width, measures text and grows for additional rows. A publisher preserving an existing composition can supply `export.key` with a heading `indent`, maximum `columns`, single-entry `descriptionOffset`, `rowGap` and `bottom` clearance in drawing units. Check the longest text at the export width.

The PNG includes the complete themed drawing and key, with embedded fonts. Controls, hit regions and selection stay out. The font carrier loads on demand. A failed download leaves the figure available for another attempt.

## Adoption

Keep both pattern files together for an interactive reader. A publisher can use them directly in this repository or vendor the same revision with its dependencies. Keep subject-specific drawing generation and placement at the publication. Check phone and desktop reading, keyboard use, both themes, return from expansion and full-image downloads after zooming. The [standalone specimen](../_preview/diagram-reader.html) exercises these choices inside the page shell.
