# Locker Letters Design

Direction: **The Monthly Library**. Calm, dark-first, Apple-like. One blue accent, green only for success, no glow or glass.

## Tokens

Source of truth: `src/css/variables.css`.

- Surfaces (dark): `--bg #0b0c0f`, `--surface #16181d`, `--surface-raised #1c1f26`
- Text: `--text #f5f5f7`, `--text-secondary #a7abb5`, `--text-tertiary #858b97`
- Primary: `--primary #0071e3`, hover `#0060c7` (dark) / `#0059bd` (light). White text on primary is above 4.5:1.
- Success: `--accent #30d158`. Danger: `--danger #ff6961`. Warning: `--warning #ff9f0a`.
- Radius: panels 32px, cards 16px, controls 14px, small 10px.
- Type: Manrope (bundled under `src/assets/fonts/`). Icons: Material Symbols Outlined (imported first in `variables.css`).

## Layout

- Home is persuasive. Authenticated screens are operational.
- Desktop: slim floating header. Compact screens (≤700px): bottom tab bar.
- Content widths: `--content 1220px`, `--workspace 1380px`.

## Motion

One quiet reveal. Respects `prefers-reduced-motion`.

## Known exceptions

- The loader's indeterminate bar animates horizontally. It is a progress indicator, not decoration.
- `.btn-ghost:hover` uses the darker blue as text on a light blue tint. It is not white-on-blue.
