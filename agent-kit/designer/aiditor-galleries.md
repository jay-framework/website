# AIditor Galleries — gallery and pointer-track

Headless gallery engine (active item, prev/next, thumbnails, swipe, keyboard, autoplay, lightbox) and pointer tracker, driven by CSS hooks. Every visual variant — fade, slide, stack, coverflow, 3D ring, cube — is plain CSS on top of the same engine.

Requires `@jay-framework/aiditor-galleries`. Scroll-snap rows use `@jay-framework/ui-kit` `scroll-carousel` instead (see `scroll-carousel.md`).

## Import

Galleries are **nested components**: import the contract **without a key** and place a `<jay:gallery>` instance where the gallery goes. Several galleries on a page are simply several instances.

```html
<head>
  <script
    type="application/jay-headless"
    plugin="@jay-framework/aiditor-galleries"
    contract="gallery"
  ></script>
</head>
...
<jay:gallery loop="true" autoplay="0" startIndex="0" swipe="true">
  <div ref="container" class="slides" tabindex="0">
    <figure data-gallery-state="active">
      <img
        src="/images/olive-house.jpg"
        alt="Olive house at dusk"
        width="1600"
        height="1067"
      />
    </figure>
    <figure>
      <img
        src="/images/courtyard.jpg"
        alt="Courtyard with a single tree"
        width="1600"
        height="1067"
        loading="lazy"
      />
    </figure>
  </div>
  <button ref="prev" aria-label="Previous photo">‹</button>
  <button ref="next" aria-label="Next photo">›</button>
  <p class="counter" aria-live="polite">{position}</p>
</jay:gallery>
```

Inside `<jay:gallery>`, bindings resolve to the gallery's own tags (`{position}`, `{atEnd}` …), not to page data, and props arrive as attribute strings. So **write the photos into the gallery markup**: attached media items (e.g. wix-media URLs), images in `public/`, or photos already on the page. Configure the engine with props (`loop`, `autoplay`, `startIndex`, `swipe`).

### Special case — page-level gallery from a collection

Only when the gallery _is_ the page's main view of a data collection rendered with `forEach` (e.g. the main photo gallery of a product page, a CMS album page) import it **with a key** at page level, because a `forEach` over page data cannot run inside an instance:

```html
<script
  type="application/jay-headless"
  plugin="@jay-framework/aiditor-galleries"
  contract="gallery"
  key="mainGallery"
></script>
...
<div ref="mainGallery.container" class="slides" data-gallery-loop="true">
  <figure forEach="photos" trackBy="id"><img src="{url}" alt="{alt}" /></figure>
</div>
<button ref="mainGallery.prev" aria-label="Previous photo">‹</button>
<button ref="mainGallery.next" aria-label="Next photo">›</button>
<p aria-live="polite">{mainGallery.position}</p>
```

Key-based imports take no props — configure them with `data-gallery-loop`, `data-gallery-autoplay` (ms), `data-gallery-swipe`, `data-gallery-start` on the container. Don't use the key-based form for galleries placed inside sections or components.

**Page rules:**

- A page may not import the same contract both key-based and instance-based — add `as="<alias>"` to one import (validation error otherwise).
- `<body>` must have a single root element (wrap sections in one `<main>`), as everywhere in jay-html.

## Refs (all optional except `container`)

| Ref            | Element    | What it does                                                                                                                                                                                                                                               |
| -------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `container`    | any        | Its **element children are the items**. Give it `tabindex="0"` for ←/→/Home/End. Horizontal swipe moves prev/next. Clicking a non-active item makes it active (coverflow side covers, a print in a pile); clicks on the active item pass through to links. |
| `prev`, `next` | button     | Previous / next item. Bind `disabled="{atStart}"` / `disabled="{atEnd}"` when `loop` is off.                                                                                                                                                               |
| `thumbs`       | any        | Its nth element child selects item n; the active thumb gets `aria-current="true"`. Use buttons.                                                                                                                                                            |
| `playToggle`   | button     | Toggles autoplay. Bind `aria-pressed="{playing}"`.                                                                                                                                                                                                         |
| `dialog`       | `<dialog>` | Lightbox. Any element with `data-gallery-open="<n>"` inside the dialog's **parent** opens it at item n. ←/→ inside, Esc / backdrop click closes, focus returns to the opener.                                                                              |
| `close`        | button     | Closes the dialog.                                                                                                                                                                                                                                         |

## ViewState

`index` (0-based), `count`, `position` (`"01 / 12"`), `atStart`, `atEnd` (only when `loop` is off), `playing`, `open`. `count`/`position` are empty during server render.

## CSS hooks

Written on the client whenever the index or the items change:

| Element         | Hook                                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| container       | `--index`, `--count`                                                                                                                                                                                              |
| every item      | `--i` (its index), `--offset` (`i − index`, shortest way round when looping), `--abs-offset`, `data-gallery-state` = `active` \| `prev` \| `next` \| `before` \| `after`, `aria-current="true"` on the active one |
| thumbs children | `aria-current="true"` on the active thumb                                                                                                                                                                         |

**Before hydration** no hooks exist. Mark the first item `data-gallery-state="active"` in the markup and make the unhooked state sensible (items hidden or stacked at rest) so nothing flashes.

## Recipes

All recipes: put timing/easing from DESIGN.md `animations` tokens, colors/radii/spacing from DESIGN.md, and wrap transitions in `@media (prefers-reduced-motion: no-preference)`.

### Fade / crossfade

```css
.slides {
  display: grid;
}
.slides > * {
  grid-area: 1 / 1;
  opacity: 0;
  transition: opacity var(--dur, 0.6s) ease;
}
.slides > [data-gallery-state="active"] {
  opacity: 1;
}
```

Ken Burns: add `img { scale: 1.08; transition: scale 6s linear }` and `[data-gallery-state="active"] img { scale: 1 }`.

### Slide (track)

```css
.slides {
  display: grid;
  overflow: hidden;
}
.slides > * {
  grid-area: 1 / 1;
  translate: calc(var(--offset, 0) * 100%) 0;
  transition: translate 0.5s ease;
}
.slides > :is([data-gallery-state="before"], [data-gallery-state="after"]) {
  transition: none;
  visibility: hidden;
}
```

### Stack / deck

```css
.deck {
  display: grid;
  perspective: 1200px;
}
.deck > * {
  grid-area: 1 / 1;
  z-index: calc(100 - var(--abs-offset, 0));
  translate: 0 calc(min(var(--abs-offset, 0), 3) * 10px);
  scale: calc(1 - min(var(--abs-offset, 0), 3) * 0.05);
  opacity: calc(1 - max(var(--abs-offset, 0) - 3, 0));
  transition:
    translate 0.45s,
    scale 0.45s,
    opacity 0.45s,
    rotate 0.45s;
}
.deck > [data-gallery-state="prev"] {
  translate: -120% 0;
  rotate: -12deg;
  opacity: 0;
} /* swiped away */
```

Polaroid pile: give items a fixed per-item rotation (`rotate: calc((var(--i) * 37 % 17 - 8) * 1deg)`) and lift the active one (`z-index: 200; rotate: 0deg; scale: 1.05`). Clicking a print selects it (the engine activates a clicked non-active item); make prints buttons or links so they are keyboard-reachable.

### Coverflow

```css
.coverflow {
  display: grid;
  perspective: 1000px;
}
.coverflow > * {
  grid-area: 1 / 1;
  justify-self: center;
  width: min(60%, 420px);
  transform: translateX(calc(var(--offset, 0) * 55%))
    rotateY(calc(clamp(-1, var(--offset, 0), 1) * -45deg))
    scale(calc(1 - min(var(--abs-offset, 0), 3) * 0.12));
  z-index: calc(100 - var(--abs-offset, 0));
  transition: transform 0.5s ease;
}
.coverflow > [data-gallery-state="active"] {
  transform: none;
}
```

### 3D ring

```css
.ring-stage {
  perspective: 1400px;
}
.ring {
  --radius: 420px;
  position: relative;
  transform-style: preserve-3d;
  transform: translateZ(calc(var(--radius) * -1))
    rotateY(calc(var(--index, 0) * -360deg / var(--count, 1)));
  transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.ring > * {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  transform: rotateY(calc(var(--i, 0) * 360deg / var(--count, 1)))
    translateZ(var(--radius));
}
```

Keep `loop` on. `--radius` ≈ item width ÷ (2·tan(180°/count)).

### Cube

Same as the ring with `--radius` = half the face width and 4 faces; the container rotates `calc(var(--index) * -90deg)`.

### Thumbnails

```css
.thumbs button {
  opacity: 0.6;
  outline-offset: 2px;
}
.thumbs button[aria-current="true"] {
  opacity: 1;
  outline: 2px solid var(--color-primary);
}
```

Keep thumbs in the same order as items. For long filmstrips put `thumbs` in a scroll-snap row and scroll the active thumb into view with CSS `scroll-snap` (no code needed for small sets).

### Lightbox

```html
<jay:gallery>
  <div class="grid">
    <button data-gallery-open="0"><img src="…" alt="…" /></button> …
    <dialog ref="dialog" class="lightbox" aria-label="Photo viewer">
      <div ref="container" class="slides">
        …full-size items in the same order…
      </div>
      <button ref="prev" aria-label="Previous photo">‹</button>
      <button ref="next" aria-label="Next photo">›</button>
      <p aria-live="polite">{position}</p>
      <button ref="close" aria-label="Close">×</button>
    </dialog>
  </div>
</jay:gallery>
```

The openers and the dialog must share a parent. Style `::backdrop` with the overlay scrim token.

### Autoplay

Set `autoplay` (ms) or `data-gallery-autoplay`. It pauses on hover and focus, when the tab is hidden, and never runs under `prefers-reduced-motion`. **Always** provide `playToggle` for autoplaying galleries (WCAG 2.2.2). A progress bar can animate per slide with a keyframe on `[data-gallery-state="active"] .progress` using the same duration.

## pointer-track

```html
<script
  type="application/jay-headless"
  plugin="@jay-framework/aiditor-galleries"
  contract="pointer-track"
></script>
...
<jay:pointer-track itemSelector="[data-pointer-item]">
  <div ref="surface" class="tilt-grid">
    <figure data-pointer-item>…</figure>
    …
  </div>
</jay:pointer-track>
```

Hooks: surface `--pointer-x`/`--pointer-y` (0..1), `--pointer-px`/`--pointer-py` (px from the surface's top-left); hovered item `--item-x`/`--item-y` (−1..1) and `data-pointer-hover`. ViewState `active`. Only fine pointers (mouse/trackpad) — touch gets nothing, so the static look must be complete.

**Tilt:**

```css
.tilt-grid {
  perspective: 900px;
}
.tilt-grid [data-pointer-item] {
  transition: transform 0.3s ease;
}
.tilt-grid [data-pointer-hover] {
  transform: rotateX(calc(var(--item-y, 0) * -8deg))
    rotateY(calc(var(--item-x, 0) * 8deg)) scale(1.03);
  transition-duration: 0.08s;
}
```

**Cursor-following preview** (index list): a `position: absolute` preview inside the surface with `translate: var(--pointer-px) var(--pointer-py)`; show the image of the hovered row with `:has()` (`.list:has(li:nth-child(3)[data-pointer-hover]) .preview-3 { opacity: 1 }`) or by a per-row background.

## Accessibility checklist

- Wrap the gallery in `<section aria-roledescription="carousel" aria-label="…">`; slides are `<figure>` with `<figcaption>` when captioned.
- Every image has `alt`; decorative duplicates (marquee copies, 3D back faces) get `alt=""`/`aria-hidden`.
- Visible focus on prev/next/thumbs; buttons have `aria-label`.
- Counter in an `aria-live="polite"` element; no live region for autoplay ticks (put the counter outside when autoplay is on, or use `aria-live="off"` while `playing`).
