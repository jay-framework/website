# AIditor Inputs — guide

Inputs items are form controls and small forms. The Add Menu preview is a grey skeleton with real control chrome (field outline, checkbox, slider); indigo marks focus/selected. Never copy its look.

## Placing an input

- Insert at the marker. If the marker is inside an existing <form>, add the control to that form (matching its field order, spacing and validation style). Otherwise create the form/control where the marker is.
- Wire values to the page: if the page component has ViewState/refs for forms, add refs for the new control and handle its events in the component; follow `agent-kit/designer` and `agent-kit/developer` guides for refs and actions. Do not invent backend endpoints — leave a clear TODO in the component when submission needs an action that does not exist.

## Adapting to the design system

1. Reuse input/button/checkbox components from `agent-kit/design-system-index.yaml` when they exist; extend them rather than writing a parallel control.
2. Otherwise style with DESIGN.md tokens: field height/padding from `spacing`, radius from `rounded`, border/focus/error colors from `colors`, label and help text from `typography` presets.
3. Match the existing forms on the site (label position, required marker, button style).

## Rules

- Native elements first: `input`, `select`, `textarea`, `fieldset`/`legend`, `datalist`, `input type=range/date/file`. Custom widgets only when the item needs behavior native controls lack.
- Every control has a visible `<label for>` (or `aria-label` when the design truly hides it). Placeholder is not a label.
- Help and error text are linked with `aria-describedby`; invalid fields get `aria-invalid="true"`; errors are announced (`role="alert"` or live region).
- Visible focus style (`:focus-visible`) using the accent/focus token — never remove outlines without replacement.
- Correct `type`, `autocomplete` and `inputmode` attributes (email, tel, one-time-code, current-password…).
- Touch targets ≥ 44px tall on mobile.
