---
title: Design System
tags:
  - cluster/design
  - wcag-aa
updated: 2026-12-31
---

# Design System

Grounded in the **Filipino Morning Merienda Counter** aesthetic documented in `DESIGN.md` and implemented in `constants/Colors.ts` + `app/+html.tsx`.

## Core Tokens (`constants/Colors.ts`)

| Token | Hex | Role |
|-------|-----|------|
| `primary` | `#163A24` | Deep banana-leaf green (hero band, headers, primary CTAs — 12.6:1 on white) |
| `primaryTint` | `#E7F0E9` | Young-leaf highlight (added-to-bag buttons, status pills, `+639` prefix) |
| `accent` | `#8A450A` | Dark muscovado sugar (`₱` prices, totals, active role pills — 6.4:1 on white) |
| `background` | `#F6F7F2` | Crisp rice-husk daylight canvas |
| `card` | `#FFFFFF` | Unified menu-board sheet and inputs |
| `text` / `muted` | `#111C15` / `#4B5D52` | High-contrast forest ink and palm-stem secondary text |
| `border` | `#DCE3DC` | 1px leaf-vein hairline dividers |
| `danger` | `#B42318` | Validation errors, delete & sign-out actions |

## Typography & Layout
- **Display:** `Fraunces` (600, 700) for hero, section headings, and item names.
- **UI / Body:** `Plus Jakarta Sans` (400–700) for descriptions, prices, forms, and buttons.
- **Max widths:** `780px` catalog/panels, `520px` checkout, `460px` auth, `720px` legal.
- **Accessibility:** WCAG AA contrast, `:focus-visible` outlines, `prefers-reduced-motion`, image `alt` labels, `resizeMode="contain"` on zoomed product photos.

## Related Notes

- [[Home]]
- [[Components]]
- [[Screens & Routing]]
