# AIditor Galleries — guide

Gallery items describe **how a set of photos is arranged and browsed**. The Add Menu preview uses muted tonal blocks for photos and grey bars for text; it shows the composition and the motion, not the look.

## Placing a gallery

- Insert at the marker. If the marker is on an existing gallery or image group, rebuild that group in the new pattern and keep its photos, order, captions and links.
- Do not restructure the rest of the page.

## Photos come first

1. Use the site's own photos: media items attached to the request (e.g. wix-media chips — use their URLs and ids as given), images in `public/`, or photos already on the page. Write them into the gallery markup.
2. Keep each photo's real aspect ratio unless the pattern crops on purpose (square feeds, cube faces) — then use `object-fit: cover` with a sensible `object-position`.
3. Every image has meaningful `alt`; captions use `<figure>`/`<figcaption>`.
4. Performance: `width`/`height` or `aspect-ratio` on every image, `srcset`/`sizes`, `loading="lazy"` below the fold, `fetchpriority="high"` only for a hero's first slide.
5. Only when nothing fits: neutral placeholders, and say so in your reply so the user can add photos.

## Choosing the engine

Each item names its engine:

- **Pure CSS** — grids, masonry, scroll-driven and hover effects. No component.
- **`gallery` contract** (`@jay-framework/aiditor-galleries`) — anything with one active item: slideshows, thumbnails, stacks, 3D, lightboxes. Read `agent-kit/designer/aiditor-galleries.md` for import patterns, refs, CSS hooks and the recipe the item names.
- **`pointer-track` contract** — cursor-driven effects (tilt, cursor-following previews).
- **ui-kit `scroll-carousel`** — scroll-snap rows.

Galleries are nested components: import the contract in the page `<head>` **without a key** and place a `<jay:gallery>` / `<jay:pointer-track>` instance at the marker, configured with props. The key-based import is only for the special case in the designer guide — a page-level gallery rendered from a data collection with `forEach` (e.g. a product page's main gallery).

## Adapting to the design system

1. Colors, radii, spacing, typography from the nearest `DESIGN.md`; arrow/close/thumb buttons reuse design-system button and icon components from `agent-kit/design-system-index.yaml`.
2. Motion durations and easing from DESIGN.md `animations` tokens; 3D and stack transitions ≈ the long token, hover ≈ the short one.
3. Dark/immersive patterns (lightbox, hover-reveal grid, full-bleed heroes) use the design system's dark surface or overlay/scrim tokens, not literal black.
4. No DESIGN.md: match the surrounding sections.

## Rules

- **Reduced motion:** autoplay never starts, 3D/stack transitions become instant or a crossfade, ambient loops (marquee, depth tunnel, parallax) stop; everything stays reachable.
- **Autoplay** always has a visible pause control and pauses on hover/focus (the engine does the pausing).
- **Keyboard:** prev/next are buttons with labels; the container is focusable for arrow keys; lightboxes trap and restore focus (the engine does this with the `dialog` ref).
- **Touch:** swipe works through the engine; hover-only reveals need a tap/focus equivalent.
- Wrap galleries in a labelled `<section>` (`aria-roledescription="carousel"` for one-at-a-time galleries); counters in `aria-live="polite"`.
- Validate with `jay-stack validate`; fix design-system-validator findings.
