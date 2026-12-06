# AIditor Borders — guide

Borders items are **treatments** — outlines, dividers, shadows and animated borders — applied to an element or placed between elements. The Add Menu preview is a grey skeleton that shows only the _effect_; the indigo accent stands for "your brand / accent color".

## Applying a treatment

- "Apply" items: style the element at the marker (or the nearest card/section/button it sits in). If the same kind of element repeats nearby (a row of cards), ask nothing — apply it to the one at the marker and mention in your reply that the siblings can get it too.
- "Add" items (dividers, section edges): insert the divider at the marker between the neighbouring elements.
- Put the CSS in a reusable class (e.g. `.border-glow`) in the page/component styles, not inline styles.

## Adapting to the design system

1. Colors: border, glow and gradient colors come from DESIGN.md `colors` (border/outline/accent/primary). Never hard-code the preview's indigo.
2. Radius: use DESIGN.md `rounded` tokens; keep the element's existing radius unless the item changes the shape.
3. Width/elevation: prefer existing tokens or CSS variables (e.g. `--border-width`, shadow tokens, component specs in DESIGN.md `components`). With none, use 1px hairlines and keep shadows subtle.
4. Match how neighbouring components already draw borders and shadows.

## Rules

- Borders must not shift layout on hover/focus: animate `box-shadow`, `outline` or pseudo-elements instead of `border-width`.
- Gradient and animated borders: build with a pseudo-element or background layering so the content box stays the same; respect `prefers-reduced-motion` (stop animation, keep a static gradient).
- `backdrop-filter` needs a fallback background for browsers/contrast modes without it.
- Dividers: decorative dividers are `aria-hidden` or `<hr>`; labeled dividers keep the label readable to screen readers.
- Keep text contrast AA on any tinted or glass surface.

## Animated borders

The **Animated** sub-category holds borders that move. The preview loops the motion on a skeleton; the real element plays it on the trigger the item names.

- **Trigger:** say in the code when it runs — always (ambient), on hover/focus-visible (interactive elements only; keyboard focus must get the same effect), on load once, or while loading/processing (remove the class when done).
- **No layout shift:** draw the moving border with pseudo-elements, background layers, `outline`, `box-shadow` or an SVG overlay. Never animate `border-width`, and never let the effect change the element's size.
- **Cheap properties:** animate `transform`, `opacity`, `background-position`, `background-size`, `clip-path`, `stroke-dashoffset`. Rotating conic gradients can use a registered `@property --angle` (with a static gradient fallback in `@supports not`); prefer rotating an oversized pseudo-element where corners allow.
- **Reduced motion:** under `prefers-reduced-motion: reduce` show the finished, static state (full border, static gradient, no flicker). Never flash more than 3 times per second.
- **One at a time:** at most one ambient animated border in view; use them for the single featured card, CTA or active state.
- **Colors** come from DESIGN.md accent/primary/brand tokens; for gold/neon/rainbow looks, derive the stops from the palette unless the brand clearly fits the literal look.
