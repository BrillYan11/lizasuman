---
version: 1.0
name: "SumanExpress"
domain: "lizasuman.vercel.app"
stack: "Expo Router (React Native Web + iOS/Android)"
colors:
  primary: "#163A24"
  primaryDark: "#0F2A1A"
  primaryTint: "#E7F0E9"
  accent: "#8A450A"
  accentTint: "#FDF3E7"
  background: "#F6F7F2"
  card: "#FFFFFF"
  text: "#111C15"
  muted: "#4B5D52"
  border: "#DCE3DC"
  disabledText: "#4B5D52"
  danger: "#B42318"
  dangerTint: "#FEF3F2"
  success: "#166534"
  successTint: "#ECFDF3"
typography:
  display: "Fraunces, Georgia, serif"
  body: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
  scale:
    hero: "32px / 38px (700)"
    sectionTitle: "22px / 28px (700)"
    itemTitle: "18px / 24px (600)"
    price: "16px / 22px (700)"
    body: "14px / 21px (400)"
    caption: "12px / 18px (500)"
radius:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  sheet: "14px"
  pill: "99px"
spacing:
  base: "4px"
  unit: "8px"
  cardPadding: "16px"
  menuRowPadding: "18px 20px"
layout:
  contentMaxWidth: "780px"
  checkoutMaxWidth: "520px"
  authMaxWidth: "460px"
---

# SumanExpress Design System (`DESIGN.md`)

Canonical AI-readable design specification for **SumanExpress** (`lizasuman.vercel.app`), structured in the `awesome-design-md` 9-section format. Source of truth in code: `constants/Colors.ts` and `app/+html.tsx`.

---

## 1. Visual Theme & Atmosphere

**Filipino Morning Merienda Counter** — crisp, daylight-bright, tactile, and unhurried.

- **Signature moment:** A deep banana-leaf green (`#163A24`) hero band opens the storefront with warm serif display type (`Fraunces`), immediately grounding the page in freshly wrapped kakanin.
- **Restraint everywhere else:** Below the hero band, the interface stays quiet and structured — a single white menu-board sheet (`#FFFFFF`) over cool rice-husk daylight (`#F6F7F2`), divided by clean hairline rules (`#DCE3DC`) instead of repetitive floating cards.
- **Voice:** Plain, conversational, active-verb sentence case (`Add to bag`, `Review order`, `Confirm order`, `Start delivery`, `Mark delivered`). No marketing hype, no technical jargon.

---

## 2. Color Palette & Roles

All text and interactive pairings meet **WCAG AA** (≥ 4.5:1 for normal text).

| Token | Hex | Contrast | Role & Allowed Usage |
|-------|-----|----------|----------------------|
| `primary` | `#163A24` | 12.6:1 on white | Deep banana-leaf green. Hero band, navigation header, primary CTAs, focus outlines. |
| `primaryDark` | `#0F2A1A` | 15.1:1 on white | High-contrast links and pressed/secondary outlines. |
| `primaryTint` | `#E7F0E9` | — | Subtle young-leaf fill for added-to-bag buttons, image placeholders, and status pills. |
| `accent` | `#8A450A` | 6.4:1 on white | Dark muscovado sugar. Reserved for `₱` prices, totals, active role pills, and delivery badges. |
| `accentTint` | `#FDF3E7` | — | Warm wash for delivery status pills and demo-mode notices. |
| `background` | `#F6F7F2` | — | Crisp rice-husk daylight page canvas. |
| `card` | `#FFFFFF` | — | Menu-board sheet, form inputs, order cards, and footer dock. |
| `text` | `#111C15` | 16.5:1 on bg | Deep forest ink for headings, body copy, and form input values. |
| `muted` | `#4B5D52` | 6.4:1 on white | Palm-stem grey-green for descriptions, stock counts, timestamps, and footer links. |
| `border` | `#DCE3DC` | — | 1px leaf-vein hairline dividers, input borders, and disabled button fills. |
| `disabledText` | `#4B5D52` | 5.2:1 on border | Disabled button label text (never white on `border`). |
| `danger` | `#B42318` | 6.0:1 on white | Form validation errors, cancel actions, and sign-out/remove controls. |
| `success` | `#166534` | 7.1:1 on white | Confirmed/delivered positive states. |

---

## 3. Typography Rules

Two distinct typefaces loaded via Google Fonts in `app/+html.tsx` with clean native fallbacks in `constants/Colors.ts` (`Fonts.display`, `Fonts.body`):

| Role | Font Family | Size / Line-Height | Weight | Usage |
|------|-------------|--------------------|--------|-------|
| Hero headline | `Fraunces` | `32px / 38px` | `700` | Opening storefront statement (`maxWidth: 560px`). |
| Section title | `Fraunces` | `22px / 28px` | `700` | `Today's batch`, screen titles, empty-state headers. |
| Product / Order title | `Fraunces` | `18px / 24px` | `600` | Suman variety names and order headers (`Order #...`). |
| Price & CTA | `Plus Jakarta Sans` | `15–16px / 22px` | `700` | `₱` prices, totals, sticky bar labels. |
| Body & descriptions | `Plus Jakarta Sans` | `14px / 21px` | `400` | Suman descriptions (keep under ~75 chars per line). |
| Metadata & badges | `Plus Jakarta Sans` | `12–13px / 18px` | `500–600` | Batch counts (`40 left in batch`), status pills, footer links. |

**Typographic rules:**
- Use **sentence case** for headings, buttons, and status pills (`Pending`, `Confirmed`, `Out for delivery`, `Delivered`).
- Never style a single word in a headline with a different color or italic gimmick.
- Never place tracked-out `ALL-CAPS` eyebrows above headings.

---

## 4. Component Stylings

- **Hero Band (`app/index.tsx`):** Full-bleed `primary` (`#163A24`) surface with centered `780px` inner container, translucent nav pills (`rgba(255,255,255,0.12)`), `Fraunces` headline, and 1–2 line subtitle (`rgba(255,255,255,0.86)`).
- **Menu-Board Sheet (`components/ProductCard.tsx`):** Single rounded container (`borderRadius: 14`, `1px solid #DCE3DC`, `background: #FFFFFF`) holding product rows separated by `1px` bottom dividers (`padding: 18px 20px`). Optional `64×64` thumbnail (`borderRadius: 10`) with `alt={product.name}` and `accessibilityLabel`.
- **Buttons:**
  - *Primary:* `background: #163A24`, white `700` text, `borderRadius: 8–12`, vertical padding `10–15px`.
  - *In-bag / Selected:* `background: #E7F0E9`, `1px solid #163A24`, text `#163A24` (`Add another (N)`).
  - *Secondary / Outline:* `1px solid #163A24`, transparent fill, `#163A24` text (`Open map`, `Browse menu`).
  - *Disabled:* `background: #DCE3DC`, text `#4B5D52` (`disabledText`).
- **Sticky CTA Dock (`app/index.tsx`):** Single primary call to action per screen — translucent rice-husk dock (`rgba(246,247,242,0.94)`, `1px` top border) with split-label primary bar (`Review order (N)` left, `₱total` right).
- **Inputs (`app/auth.tsx`, `app/checkout.tsx`, `app/vendor.tsx`):** White surface, `1px solid #DCE3DC`, `borderRadius: 10`, `padding: 10–11px 14px`, `fontSize: 14–15px`, `#111C15` text.
- **Status Pills (`app/orders.tsx`, `app/vendor.tsx`, `app/delivery.tsx`):** `borderRadius: 99`, `padding: 4px 10px`, sentence-case label from `formatStatusLabel()` on `primaryTint` or `accentTint`.
- **Cookie Banner (`components/CookieBanner.tsx`):** Compact bottom bar (`maxWidth: 520px`) with `Privacy Policy` link, `Essential Only` outline button, and `Accept` primary button.

---

## 5. Layout Principles

- **Alignment:** Left-aligned reading flow for all headings, menu rows, forms, and legal pages; centered only for single-focus empty/confirmation/404 states.
- **Readable Max-Widths:**
  - Catalog, Bag, Orders, Delivery, Vendor: `maxWidth: 780px`, `alignSelf: 'center'`.
  - Checkout form: `maxWidth: 520px`.
  - Auth & Order Success: `maxWidth: 440–460px`.
  - Legal pages (`/privacy`, `/terms`): `maxWidth: 720px`.
- **Spacing Rhythm:** Multiples of `4px` / `8px` (`gap: 6–14`, container padding `16–20px`, bottom scroll clearance `112px` on catalog to clear the sticky CTA dock).

---

## 6. Depth & Elevation

- **Flat by default:** Hierarchy comes from color contrast (deep banana-leaf hero vs. rice-husk canvas vs. white menu sheet) and `1px` hairline borders (`#DCE3DC`) rather than drop shadows.
- **No SaaS card shadows:** Do not add grey `box-shadow` under every product row or order card.
- **Single elevated overlay:** Only transient overlays (`CookieBanner`) use a subtle shadow (`shadowOpacity: 0.12`, `shadowRadius: 10`, `elevation: 6`).

---

## 7. Do's and Don'ts

**Do:**
- Import colors, fonts, and `formatStatusLabel` from `constants/Colors.ts` — never hardcode hex colors inline.
- Keep one unmistakable primary CTA per screen.
- Provide `alt` and `accessibilityLabel` on every image and icon-only button.
- Respect `prefers-reduced-motion` and keep `:focus-visible` keyboard outlines intact.
- Use active verbs and plain language in empty states and validation errors.

**Don't:**
- Don't revert to generic warm-cream (`#F4F1EA`) + terracotta or floating shadowed card grids.
- Don't use `ALL-CAPS` status text (`PENDING`) or tracked eyebrow labels above headings.
- Don't append `→` arrows to buttons or join metadata with em-dash fragments (`WORD — fragment`).
- Don't render white text on disabled `#DCE3DC` buttons (fails WCAG AA).
- Don't add heavy UI libraries when React Native primitives + `Colors.ts` cover it.

---

## 8. Responsive Behavior

- **Mobile-first (`390×844` baseline):** Zero horizontal overflow (`scrollWidth <= innerWidth`).
- **Hero top bar:** `flexWrap: 'wrap'` so nav pills (`Sign in`, `Orders`, `Delivery`, `Vendor`) wrap cleanly under the brand title on narrow viewports without clipping.
- **Touch targets:** Minimum `32–44px` interactive height on quantity controls, nav pills, and action buttons; `gap: 8–10px` between adjacent controls.
- **Desktop (`>= 780px`):** Content centers cleanly inside `maxWidth: 780px` (or `460–520px` for forms) while the banana-leaf hero band and sticky CTA dock span full width.

---

## 9. Agent Prompt Guide

When adding or modifying any screen or component in SumanExpress:

1. **Reuse tokens:** `import { Colors, Fonts, formatStatusLabel } from '../constants/Colors';`
2. **Palette shorthand:** Hero/CTA `#163A24` · Canvas `#F6F7F2` · Sheet `#FFFFFF` · Ink `#111C15` · Muted `#4B5D52` · Price `#8A450A` · Hairline `#DCE3DC` · Error `#B42318`.
3. **Typography:** `Fonts.display` (`Fraunces`) for titles/product names; `Fonts.body` (`Plus Jakarta Sans`) for descriptions, prices, forms, and buttons.
4. **Layout:** Wrap screen content in `width: '100%', maxWidth: 780, alignSelf: 'center'` (or `460–520` for single-column forms). Prefer unified bordered sheets with hairline dividers over separate shadowed cards.
5. **Verification:** After UI edits, run `npm test`, `npm run typecheck`, `npm run build`, and verify desktop (`1280×800`) + mobile (`390×844`) with zero console errors and zero horizontal overflow.
