# Peers Global — Design System & Brand Kit

Use this kit to give any new website the exact look, color contrast, typography, gradients, and button styling of **peersglobal.com**.

## Included Files
- `css/globals.css` — Tailwind v4 theme tokens, `@font-face` (`Google Sans Flex`), brand gradients, button utilities (`.brand-btn-primary`, `.brand-gradient-text`), and design system variables.
- `css/sections.css` — Section-level layouts, hero scrims, dark pathway cards, and animations.
- `components/galaxy-button.tsx` — Signature pill CTA button component (`GalaxyButton`) with gradient, white-gradient, and outline variants.
- `fonts/google-sans-flex-latin.woff2` & `fonts/google-sans-flex-latin-ext.woff2` — Self-hosted primary font files (place in `public/fonts/`).

---

## 1. Color Palette & Contrast Rules
| Token / Usage | Value |
|---|---|
| **Brand Blue** (`--brand-blue`) | `#1D4ED8` |
| **Brand Crimson / Red** (`--brand-red`) | `#E11D48` |
| **Brand Sky** (`--brand-sky`) | `#2563EB` |
| **Brand Purple (Mid-stop)** | `#7C3AED` / `#6366F1` |
| **Gold Accent** (`--gold`) | `#D4AF37` |
| **Primary Dark Ink** (`--ink`, `--grey-dark`) | `#0F172A` |
| **Light Surface / Panel** (`--grey-light`) | `#F8FAFC` / `#F6F8FC` |
| **Dark Hero / Section Canvas** (`--hero`) | `#050B17` / `#040F24` |
| **Border (Light)** | `#E2E8F0` / `#DDE3EE` |
| **Muted Text (Light bg)** | `#64748B` (Slate 500) |
| **Muted Text (Dark bg)** | `#CBD5E1` / `#94A3B8` |

### Brand Gradients
- **Logo Gradient (Buttons / Accents, 135deg):**
  `linear-gradient(135deg, #1D4ED8 0%, #E11D48 100%)` (`--brand-gradient`)
- **Logo Gradient Hover:**
  `linear-gradient(135deg, #1E40AF 0%, #BE123C 100%)` (`--brand-gradient-hover`)
- **Logo Gradient Text (Horizontal, 90deg):**
  Use `.brand-gradient-text` (`linear-gradient(90deg, #1D4ED8 0%, #E11D48 100%)`, `background-clip: text`) on light backgrounds, or `from-[#38BDF8] via-[#818CF8] to-[#FB7185]` on dark `#050B17` hero backgrounds for high contrast.
- **3-Stop Brand Gradient (Numbers / Highlights):**
  `linear-gradient(90deg, #1D4ED8, #6366F1, #E11D48)`

---

## 2. Typography
- **Font Family:** `'Google Sans Flex', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Copy `fonts/*.woff2` into `public/fonts/` and include the `@font-face` rules from `css/globals.css`.
- Smooth rendering: `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;`

---

## 3. Buttons & Cards
- **Primary CTA:** Use `<GalaxyButton>` (`components/galaxy-button.tsx`) or `.brand-btn-primary` (pill shape `rounded-full`, `#1D4ED8 -> #E11D48` gradient, white bold uppercase/clean text, subtle lift on hover).
- **Light Cards:** White `#FFFFFF` background, `rounded-2xl`, `border border-[#DDE3EE]` (or `1px` gradient border on hover `#1D4ED8 -> #E11D48`), subtle shadow (`shadow-sm`).
- **Inputs (Forms):** `h-12`, `rounded-xl`, `border-[#8190A7]`, `bg-white`, `text-sm text-[#0F172A]`, `focus:ring-2 focus:ring-[#1D4ED8]`.
