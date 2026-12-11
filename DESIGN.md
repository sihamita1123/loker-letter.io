# Locker Letters Design

Direction: **Warm Paper Editorial**. Similar in spirit to anthropic.com, not a copy of it. A scanned letter is a piece of paper, so the interface is warm cream paper with ink text, hairline rules, and one clay accent. Light is the default; a warm ink-dark theme is one toggle away.

## Tokens

Source of truth: `src/css/variables.css`.

- Surfaces (light): `--bg #faf9f5`, `--surface #fdfdfb`, `--surface-raised #f5f4ed`, `--bg-subtle #f3f1e9`
- Text: `--text #141413`, `--text-secondary #55534b`, `--text-tertiary #6e6c62` (all at least 4.5:1 on the paper ground)
- Primary clay: `--primary #a85632`, hover `#8e4626`; white on primary is about 5.2:1. `--on-primary` is the text color on primary grounds (white in light, warm ink on pale clay in dark).
- Success `#2e7d4b`, danger `#b3261e`, warning `#8a5a00`; on tinted chips and alerts the status color is mixed toward `--text` so small text keeps contrast.
- Dark theme (`[data-theme="dark"]`): `--bg #191612`, `--surface #23201a`, `--text #f4f1e8`, `--primary #e3966e` with `--on-primary #2a170c`.
- Radius: panels 20px, cards 16px, controls 12px, pills for nav, buttons, status chips, and the mobile bar.
- Type: Source Serif 4 (Google Fonts) for headlines, the letter, story, riddle, and feedback quotes; Manrope (bundled under `src/assets/fonts/`) for interface text. Icons: Material Symbols Outlined (imported first in `variables.css`).
- Depth: hairline borders first; shadows are soft and warm, never offset blocks. Premium finish: layered `--shadow-premium`/`--shadow-lift` tokens, a faint paper-grain overlay (`body::before`, SVG turbulence at 5% light / 3.5% dark), translucent blurred top and mobile navigation, clay radial glows on the hero and auth intro, button and card hover lifts, a clay current-page bar in the sidebar, and a staggered hero entrance. All motion stays behind `prefers-reduced-motion: no-preference`; there are no scroll-triggered reveals, so content is never hidden from print, find-in-page, or no-scroll captures.

## Layout

- Home is persuasive. Authenticated screens are operational.
- Desktop: bare flat header (76px, solid paper ground, no box) with pill links and the wordmark at left, in the manner of anthropic.com's header. Compact screens (at most 700px): flat header plus bottom tab bar.
- Operate screens (dashboard, tasks, feedback, riddle, volunteer, admin) shift to a Claude-style app shell at 1051px and up: a 264px tan sidebar (`--bg-subtle`) with stacked left-aligned links, the theme toggle pinned to the bottom cluster, current page marked by a quiet surface fill and a clay icon; the main column caps at 1040px. At most 1050px the flat header returns unchanged.
- Public and auth pages follow Claude's centered column: hero statement centered (max 820px), the letter panel as a centered composer-style card (max 920px, message over route), centered section headings, a single-column letter feature, and a centered band and footer. Auth is one centered 560px column: clay intro over a shadowed panel.
- Content widths: `--content 1120px`, `--workspace 1380px`. Homepage sections sit in one editorial column separated by hairlines with an 88-96px rhythm: statement, letter panel, step cards, story ledger, volunteer band, closing statement, structured footer.
- The physical letter card (`.paper-note`) stays paper-white in both themes, like the real letter in a locker.

## Motion

Calm, anthropic-like motion: 240ms color/border/shadow transitions on pills and buttons with a sliding arrow icon, a slow fade-rise on the hero statement and letter panel, cross-document page crossfades with the nav held still, a soft press scale, and a quiet rise-in for state changes (locks, tools, alerts, toasts). No bounces or scroll hijacking. Respects `prefers-reduced-motion`: opacity and color remain, movement and scale are removed.

## Known exceptions

- The loader's indeterminate bar animates horizontally. It is a progress indicator, not decoration.
- Tinted-surface text (alerts, status chips, current nav) mixes the status or primary color toward `--text` to hold 4.5:1.
- The mechanical design detector pairs the global link-hover color (`--primary-hover`) with solid primary button backgrounds and reports about 1.3:1. In the cascade, `.btn:hover` and `.nav-cta:hover` set `--on-primary` text (white on `#8e4626`, about 6.9:1), so that pairing does not occur in a browser.
- Floating toasts, the loader, and the mobile bar keep both a hairline border and a soft shadow because they sit over scrolling content; flat panels use the border alone.
