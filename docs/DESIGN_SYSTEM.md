# Design system: how Reply Core uses GDS

All user interface in Reply Core comes from the Sovereign Squad **General Design System** (`@sovereignsquad/gds`, https://github.com/sovereignsquad/general-design-system), consumed from the public npm registry (no token needed, see [core/ui/README.md](../core/ui/README.md)). This document is the contract between the app and GDS: the rules, what is composed from what, the local parts, the theme corrections and the workarounds, so each can be removed when GDS changes.

## Rules

1. **Only GDS.** No other component library, no direct Mantine imports (a lint rule enforces it), no hand-written visual CSS, no raw colours or sizes (a lint rule flags them). Spacing, colour, radius and typography come from GDS tokens through GDS layout components.
2. **Accessibility is the bar.** Every screen passes the GDS accessibility gate (`@sovereignsquad/gds-a11y`, axe plus contrast) in light, dark and at 375 px; state is never conveyed by colour alone; focus is visible and managed; dialogs trap and restore focus. The gate is real: `createGdsA11yTest` only scans if axe is in the page, so the app's helper adds it and asserts it ([CORE_UI.md](CORE_UI.md)).
3. **Every data surface has loading, empty, error and success states** from `StateBlock`/`InlineAlert`, and works with 0, 1 and many items.
4. **A pattern GDS lacks is requested upstream** and, meanwhile, composed locally from GDS parts and listed below.

## What each screen is made of

| Screen | GDS parts |
|---|---|
| Shell | `DiscoveryShell` (with its skip link), `SidebarNav*`, `GdsToastProvider` (notifications), `GdsBadge`, `InlineAlert`, `SemanticButton` |
| Inbox list | `DataToolbar`, `TextInput`, `ChoiceChip`, `AccentPanel` (cards), `Anchor`, `GdsGeneratedAvatar`, `GdsRelativeTime`, `GdsColumnGrid`, `OverflowContainer`, `useGdsBreakpoint`, `useGdsViewportFill` |
| Conversation | `AccentPanel` (message panels), `GdsBadge`, `CardTitle` (day headings), `SemanticButton`, `InlineAlert`, `StateBlock` |
| Profile | `SectionPanel`, `TextInput`, `Textarea`, `StatusBadge`, `GdsGeneratedAvatar`, `SearchableSelect` |
| Search | `TextInput`, `ChoiceChip`, `GdsRemovableTag`, `AccentPanel`, native `<mark>` for highlights |
| Sources | `SectionPanel`, `StatusBadge`, `BannerNotice`, `InlineAlert`, `SemanticButton` |
| Reply box | `Radio`, `Select`, `Textarea`, `Switch`, `SemanticButton`, `GdsFileButton`, `ConfirmDialog`, `GdsDialog` |

## Local parts (not in GDS)

| Part | Where | Why |
|---|---|---|
| `TimelineEntry` | `core/ui/src/patterns/` | person-to-person, channel-aware message entry; proposed upstream (general-design-system#945, item 11) |
| `ErrorBoundary` | `core/ui/src/components/` | the React error boundary; it shows a GDS error `StateBlock` |

## Theme

`core/ui/src/theme/replyTheme.ts` is the only place with brand choices. It starts from the GDS default (`createPublicBrandTheme`) and sets `--gds-*` tokens: violet for the selected page, round avatars in violet and cyan, secondary text one slate step darker in light mode (4.5:1 on the violet message panels), primary shade 8 (4.5:1 for links and Dismiss on tinted alerts) and the `xl` breakpoint at 80em, where the Inbox shows its third column. No other file holds a colour, a size or a breakpoint value.

`core/ui/gds-adoption.json` declares the adoption. `npm --prefix core/ui run gds` (part of `verify`) runs `gds-compliance check` with no approved exceptions. It skips `e2e/`, whose hostile-message samples contain `alert(1)` as text.

## Workarounds and findings (general-design-system#944, #945)

| Finding | Workaround |
|---|---|
| `GdsDialog` throws without an `OverlayManagerProvider` | the provider wraps the routes in `App.tsx` |
| `SearchableSelect`'s `ariaLabel` breaks axe label-in-name | no `ariaLabel`; a descriptive placeholder |
| `GdsBox` accepts no `tabIndex` | a plain `div` around the suggested reply, which takes focus |
| `SemanticButton` takes its text from `label`, children are dropped | always pass `label` |
| `GdsInline` with `justify` end/start collapsed a content-sized child at phone width | `GdsColumnGrid` spans |
| no highlight component | native `<mark>` |
| `GdsFileButton` takes no semantic action | the plus icon is set with `leftSection` |
| `runGdsContrastGate` fails every button without a fill, the Dismiss of GDS's own notifications included | the test helper measures it with axe, dismisses the notification, then runs the gate |
| `PageHeader` has no compact variant | the Inbox header has no subtitle |
| `createGdsA11yTest` navigates by itself and silently passes without axe | init script plus an assertion that axe is present |

## Adding or changing UI

Compose from GDS parts first; check the table above; run `npm --prefix core/ui run verify` (lint rules, types, unit tests, build, bundle budget, accessibility gate); add the screen's states to the Playwright specs in light, dark and 375 px; document it in [CORE_UI.md](CORE_UI.md). If GDS lacks something, open an issue in the GDS repository, compose a local part meanwhile, and add it to the tables here.
