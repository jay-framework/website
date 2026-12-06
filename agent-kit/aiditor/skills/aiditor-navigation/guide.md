# AIditor Navigation — guide

Navigation items are headers, menus and in-page wayfinding. The Add Menu preview is a grey skeleton; indigo marks the current/active item.

## Placing navigation

- Headers, footers and bottom bars belong to the **site shell**: if the project has a shared layout/header component, change that (so every page gets it) and tell the user; otherwise add it to the page at the marker. Replace an existing header only when the marker is on it.
- Links point to real routes. Read the project's pages (`src/pages/`) and use their paths and titles; use `#` anchors only for in-page navigation.
- Mark the current page/section with `aria-current="page"` (or `"step"`/`"location"`).

## Adapting to the design system

1. Reuse logo, button, icon and menu components from `agent-kit/design-system-index.yaml`.
2. Heights, padding and gaps from DESIGN.md `spacing`; link styles from `typography`; surfaces, active and hover colors from `colors`; breakpoints from `breakpoints` (switch desktop ↔ mobile nav there).
3. Match the existing header/footer style when adding secondary navigation.

## Rules

- Landmarks: `<header>`, `<nav aria-label="…">` (unique label per nav), `<footer>`. Lists of links are `<ul>`.
- Menus that open (drawers, dropdowns, mega menus) use `<dialog>` or the `popover` attribute, toggle buttons have `aria-expanded` + `aria-controls`, Esc closes and focus returns to the toggle. Hover menus must also open on click/keyboard.
- If `@jay-framework/ui-kit` is installed, use its contracts/guides referenced by the item (popover-menu, tabs, sticky-header-scroll).
- Sticky/fixed bars: account for their height (`scroll-padding-top` for anchors) and safe areas on mobile (`env(safe-area-inset-bottom)`).
- Mobile: touch targets ≥ 44px; no hover-only behavior.
