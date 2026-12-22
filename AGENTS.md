# Workspace Agent Design Engineering Guidelines (RMDHN V2)

Before modifying or creating UI, styling, motion, typography, color, layout, or accessibility code in this project, ALWAYS read and enforce the **RMDHN V2 Design Guide** alongside the installed design engineering skills from `jakubkrehel/skills`:

- `.agents/skills/rmdhn-v2-design-guide/SKILL.md` — **Authoritative RMDHN V2 Visual Constitution** (0px bold-square geometry, preserved Bone/Obsidian/Emerald/Amber palette, grainy & halftone-dithered gradients, negative-space background shapes, off-canvas wireframes, difference-blend inverted dot cursor, deep distorted click sound, sunglasses duck mascot, and `/archive` V1 preservation rules)
- `.agents/skills/better-interface/SKILL.md` — End-to-end interface review orchestrator
- `.agents/skills/better-ui/SKILL.md` — Optical alignment, crisp structural borders, `@media (hover: hover)` gating, `overscroll-behavior: contain`, and icon stroke matching
- `.agents/skills/better-motion/SKILL.md` — Exact durations, `0.96` press scale (`:not(:disabled):active`), named transition properties (never `transition-all`), subtle staggers, and theme-switch transition suppression
- `.agents/skills/better-typography/SKILL.md` — Font smoothing, `text-wrap: balance` / `pretty`, tabular numerals (`tabular-nums`), hierarchy, `16px` mobile inputs, and typographic punctuation
- `.agents/skills/better-colors/SKILL.md` — Semantic role tokens, contrast measurement, and consistent gradient interpolation (`in oklab`)
- `.agents/skills/better-layout/SKILL.md` — Expansive whitespace, grouping cadence, `scroll-padding-block-start`, and responsive layout integrity
- `.agents/skills/better-accessibility/SKILL.md` — Focus rings, native buttons/links, Escape key modals, ARIA roles, and `prefers-reduced-motion` gating
- `.agents/skills/better-writing/SKILL.md` — Concise action-oriented copy, clear empty/error states, and consistent voice

## RMDHN V2 Project Design Conventions

1. **Bold Square Architecture (`0px` Radius) & Preserved Base Palette**: Active V2 routes (`/`, `/projects`, `/social`, `/notes`, `/about`) use sharp `0px` corners, `1px` architectural hairlines, expansive whitespace, grainy gradients, and the preserved RMDHN palette (`#F4F1EA` Bone / `#08090B` Obsidian / `#008A60` & `#34F5B5` Emerald / `#C9561E` & `#F47C3C` Amber).
2. **Negative-Space Backdrop, Off-Canvas Geometry & Inverted Dot Cursor**: V2 pages layer subtle background negative-space voids, off-canvas wireframe orbs & 45° leader lines (`overflow-x-clip`), and a `document.body`-portaled `mix-blend-mode: difference` circular dot cursor on desktop pointers.
3. **Zero Static Raster Thumbnails**: All showcase cards and visual plates use live procedural Real-Time Glyph Renderers, optical negative-space SVGs, grainy gradient Cycle Metric cards, or real-time Three.js WebGL scenes.
4. **Vintage TV-Style Portal Onboarding & V1 Version Archive**: Onboarding remains full-bleed CRT zoom. Previous V1 frosted-rounded pages and procedural ASCII blueprint cards are permanently preserved inside `/archive` (accessible via Footer link only, never in the top navbar).
5. **Deep Distorted Audio & Calm Sunglasses Duck**: Primary click feedback uses a deep, warm-distorted Web Audio sub-bass click. The footer pixel duck wears dark sunglasses, moves minimally, and tracks the user's gaze.
6. **Theme Switch Suppression**: Toggle `.dark` using the `.theme-switching` transition-suppression guard so Light (White Bone) <-> Dark (Obsidian) swaps cleanly without color smearing.
