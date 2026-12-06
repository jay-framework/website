# AIditor Layouts — guide

Layouts items describe **structure**: how regions are arranged and how they respond to width. The Add Menu preview is a grey wireframe (crossed boxes = images, bars = text, pills = buttons). Never copy its look.

## Placing a layout

- Insert the new section/grid **at the marker**. If the marker is inside an existing section, add the layout inside it; if it is between sections, add a new sibling section there.
- Do not restructure or restyle the rest of the page.
- Fill with content that fits the page: reuse existing images, headings and copy tone; otherwise write realistic copy. Leave a visible image placeholder only when no image fits.

## Adapting to the design system

1. Find the nearest `DESIGN.md` (page folder, then up to `src/pages/DESIGN.md`). Use its `spacing` tokens for gaps and section padding, `breakpoints` for media/container queries, `rounded` for card corners, `colors` for surfaces, and `typography` presets for headings and body.
2. Reuse components from `agent-kit/design-system-index.yaml` (cards, buttons, section headers) inside the layout instead of writing new markup for them.
3. No DESIGN.md: copy the spacing rhythm, max-width container and type scale of neighbouring sections.

## Rules

- CSS Grid for two-dimensional layouts, flexbox for single rows. Use `gap`, not margins between items.
- Mobile first: every layout must stack cleanly on narrow screens; columns appear at the breakpoint tokens.
- Respect the page's content max-width container; full-bleed only where the item says so.
- Use semantic regions (`section`, `header`, `footer`, `aside`, `nav`) with a heading per section.
- Images: `img` with `alt`, `object-fit: cover` and an explicit `aspect-ratio` to avoid layout shift.
- Validate with `jay-stack validate` and fix design-system-validator findings (tokens, contrast).
