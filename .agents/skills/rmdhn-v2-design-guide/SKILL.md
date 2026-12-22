---
name: rmdhn-v2-design-guide
description: Official RMDHN V2 Visual Language & Design Engineering Constitution — Bold Square 0px architecture, preserved Bone/Obsidian/Emerald/Amber primary palette, analog grainy & halftone-dithered gradients, background negative-space voids, off-canvas futuristic wireframes, difference-blend inverted dot cursor, deep distorted tactile click audio, and V1 Archive governance.
---

# RMDHN V2 Design Guide & Interface Constitution

This guide is the authoritative source of truth for **RMDHN V2** across all active routes (`/`, `/projects`, `/social`, `/notes`, `/about`). All V1 frosted-rounded visual artifacts are strictly preserved inside the footer-linked **UI Version Archive (`/archive`)** and must never be silently deleted.

## 1. Base Primary Color System (Preserved from V1)

RMDHN V2 preserves the original primary identity palette while sharpening contrast and removing muddy translucent tints:

| Role | Light Mode (White Bone) | Dark Mode (Obsidian) |
| --- | --- | --- |
| Primary Canvas | `#F4F1EA` | `#08090B` |
| Elevated Architectural Surface | `#FAF8F3` | `#0D0F14` |
| Stark Monolith Surface | `#141413` | `#050608` |
| Primary Ink | `#141413` | `#F4F1EA` |
| Muted Secondary Ink | `#52504A` | `#9A9891` |
| Primary Brand Accent (Emerald) | `#008A60` | `#34F5B5` |
| Secondary Brand Accent (Amber) | `#C9561E` | `#F47C3C` |
| Structural Hairline Border | `rgba(20, 20, 19, 0.16)` | `rgba(244, 241, 234, 0.16)` |

## 2. Bold Square Architecture & Whitespace

- **Zero-Radius Precision (`0px`)**: Replace rounded frosted cards (`rounded-[24px]`–`rounded-[28px]`) and pill buttons with sharp architectural `0px` corners (`rounded-none`), `1px` hairline structural borders, and subtle `6px` square registration marks on primary sections.
- **Expansive Whitespace**: Favor open architectural margins (`py-16` to `py-28`, generous column gaps) so bold display headlines, monolith cards, and negative-space geometry command attention without visual clutter.
- **Inverted-Contrast Buttons & Rows**: Interactive buttons and index rows invert surface and ink cleanly on hover (`bg-[#141413] text-[#F4F1EA]` <-> `bg-transparent text-[#141413]` or emerald/amber contrast flips), using `.press-scale` (`scale(0.96)` on `:not(:disabled):active`) and named transition properties (never `transition-all`).

## 3. Grainy Gradients & Halftone Dither System

Use curated multi-stop chromatic gradients paired with procedural SVG turbulence film grain (`.glyph-analog-grain`) and halftone cross-dither screens (`.glyph-dither-overlay`) on focal monoliths and Cycle Metric cards:

1. **01 · Emerald Obsidian**: Primary RMDHN emerald (`#34F5B5` / `#008A60`) radiating out of deep obsidian (`#06090B`).
2. **02 · Amber Solar**: Warm RMDHN amber (`#F47C3C` / `#FFE17D`) fading into deep espresso obsidian (`#0D0A08`).
3. **03 · Violet Obsidian**: Editorial lavender-violet (`#E7C9FF` / `#9E7BFF`) dissolving into midnight ink (`#05070A`).
4. **04 · Cobalt Void**: Arctic ice white (`#DCEEFF`) and sapphire blue (`#4BA3E3`) framing a pitch-black core (`#04060A`).

## 4. Background Negative Space & Off-Canvas Futuristic Geometry

- Embed giant low-opacity **negative-space geometric cutouts** (interlocking square-and-circle apertures, four-point star voids) into the background layer behind primary content.
- Anchor **off-canvas futuristic shapes & technical lines** (`OffCanvasWireframeOrb`, scalloped negative-space edge notches, vertical coordinate hairlines, and 45° diagonal `TechnicalLeaderCallout` markers) bleeding past the viewport edges inside an `overflow-x-clip` wrapper.

## 5. Typography & Pixel Dot-Matrix Display Metrics

- **Display**: `Bricolage Grotesque` (800 weight, tight tracking `-0.03em`, `text-wrap: balance`).
- **Body**: `Plus Jakarta Sans` (generous line-height `1.65`, `text-wrap: pretty`, `16px` minimum on mobile inputs).
- **Technical / Indices**: `JetBrains Mono` (`tabular-nums` on every counter, date, score, and coordinate).
- **Pixel Dot-Matrix Numerals**: Use `<PixelDisplayMetric />` for hero/project Cycle Metric monoliths (`5+ YRS`, `08`, `840`, `N3`, etc.).

## 6. Difference-Blend Inverted Dot Cursor

- Across all V2 routes on fine-pointer desktops (`@media (hover: hover) and (pointer: fine)`), mount `<GlyphInvertedCursor />` portaled directly to `document.body` using `mix-blend-mode: difference`.
- Default state: `16px` crisp white circular dot inverting everything directly beneath it.
- Interactive hover state (`button`, `a`, `[data-cursor="hover"]`): expands smoothly to `52px` with a zero-lag center pinpoint.
- Editorial display / grainy monolith hover (`[data-cursor="large"]`): expands to an `88px` negative-space inversion lens.

## 7. Tactile Audio & Companion Mascot

- **Deep Distorted Click (`playKeyClick`)**: Web Audio sub-bass pitch drop (`140Hz -> 36Hz`) routed through a soft-clipping `WaveShaperNode` overdrive distortion stage and warm lowpass filter (`520Hz`).
- **Footer Pixel Duck (`PixelDuckEasterEgg`)**: Wears dark pixel sunglasses with a subtle emerald glint, rests calmly with minimal movement on the footer ledge, and turns its gaze toward the user's pointer.

## 8. Version Archive Governance

- Preserve V1 design history inside `/archive` (**UI Version Archive**), accessible strictly from the footer (never placed in the top navigation bar).
