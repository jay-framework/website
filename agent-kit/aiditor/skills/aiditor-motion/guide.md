# AIditor Motion — guide

Motion items are **effects** applied to existing elements (or small animated elements added at the marker). The Add Menu preview loops the motion on a grey skeleton so the user sees what moves; the real page plays it once, on the trigger the item describes.

Text animations live in the aiditor-quill catalog; spring button hover and sticky header morph live in ui-kit.

## Applying an effect

- "Apply" items: add the effect to the element at the marker (or the group of siblings it belongs to, for stagger effects).
- "Add" items (spinner, progress bar, marquee, count-up, blobs): insert the element at the marker.
- Put the effect in a reusable class (`.reveal-fade-up`, `.hover-lift`) defined once per page/component.

## Adapting to the design system

1. Durations and easings come from DESIGN.md `animations` tokens (e.g. `fade-in`, `slide-up`, `micro`). Map: hover/micro feedback → the shortest token; entrances → the medium one; ambient loops → long, slow.
2. Colors (progress bars, glows, blobs, shimmer) from DESIGN.md `colors`.
3. No animation tokens: hover 150–200ms, entrances 400–700ms, ease-out for entrances, ease-in-out for loops.

## Rules

- **Reduced motion is mandatory:** wrap motion in `@media (prefers-reduced-motion: no-preference)` or disable it under `reduce`; content must be fully visible and usable without it.
- Animate only `transform`, `opacity`, `filter`, `clip-path` (and `background-position` for shimmer). Never animate layout properties.
- Content is visible by default. Scroll-driven effects (`animation-timeline: view()/scroll()`) go inside `@supports (animation-timeline: view())`; without support the element simply shows.
- Entrances run once; don't re-animate content that is already on screen at load (use `animation-range` so above-the-fold content starts visible).
- JS-driven effects (tilt, count-up, view-transition routing) are small components with refs; stop pointer effects on touch devices.
- Infinite loops must be subtle and pausable (marquee pauses on hover/focus).
