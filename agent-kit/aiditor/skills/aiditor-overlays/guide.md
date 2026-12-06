# AIditor Overlays — guide

Overlay items are layers above the page: dialogs, drawers, menus, toasts, banners. The Add Menu preview shows a dimmed skeleton page under a skeleton overlay; indigo marks the primary action.

## Placing an overlay

- The marker shows **what opens it** or **where it appears**. If the marker is on a button/link/image, wire that element as the trigger. If it is on empty space, add a trigger there (or, for banners/toasts/cookie notices, place the overlay at that edge of the page).
- Put the overlay markup next to its trigger (or at the end of the page for global ones like cookie banners and toasts); open/close state lives in the page component (ViewState flag + refs), following `agent-kit/designer` / `agent-kit/developer` guides.
- Do not show overlays automatically on page load unless the item says so (promo popup, cookie banner) — and then only once per visitor (remember dismissal in localStorage).

## Adapting to the design system

1. Reuse dialog, button, card and icon components from `agent-kit/design-system-index.yaml`.
2. Surfaces, scrim color/opacity and shadows from DESIGN.md `colors` and elevation/shadow tokens; radius from `rounded`; padding from `spacing`; open/close timing from `animations`.
3. Match existing overlays on the site (close button style, button order).

## Rules

- Use the platform: `<dialog>` with `showModal()` for modal dialogs/drawers/sheets (top layer, inert background, Esc); the `popover` attribute for menus, toasts and non-modal panels (light dismiss). If `@jay-framework/ui-kit` is installed, use the guide the item references (click-popover, popover-menu).
- Focus: move focus into the overlay on open (first field or the heading), keep it inside modal overlays, return it to the trigger on close.
- Every overlay can be closed: visible close button with `aria-label`, Esc, and scrim click for non-destructive dialogs.
- Label dialogs with `aria-labelledby` (heading) and `aria-describedby` when there is body text.
- Lock background scroll for modal overlays without layout shift (`scrollbar-gutter: stable` or overflow on html).
- Entry/exit transitions with `@starting-style` and `transition-behavior: allow-discrete`; none under reduced motion.
- Toasts and status messages: `role="status"` (or `alert` for errors), auto-dismiss only non-critical ones and pause the timer on hover/focus.
