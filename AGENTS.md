# Workspace Agent Design Engineering Guidelines

Before modifying or creating UI, styling, motion, typography, color, layout, or accessibility code in this project, ALWAYS read and enforce the installed design engineering skills from `jakubkrehel/skills`:

- `.agents/skills/better-interface/SKILL.md` — End-to-end interface review orchestrator
- `.agents/skills/better-ui/SKILL.md` — Concentric border radii (`outer = inner + padding`), layered shadows for elevation, `@media (hover: hover)` gating, `overscroll-behavior: contain`, optical alignment, and icon stroke matching
- `.agents/skills/better-motion/SKILL.md` — Exact durations, `0.96` press scale (`:not(:disabled):active`), named transition properties (never `transition-all`), `100ms` hierarchical staggers with subtle blur, and theme-switch transition suppression
- `.agents/skills/better-typography/SKILL.md` — Font smoothing, `text-wrap: balance` / `pretty`, tabular numerals (`tabular-nums`), hierarchy, `16px` mobile inputs, and typographic punctuation
- `.agents/skills/better-colors/SKILL.md` — Semantic role tokens, contrast measurement, and consistent gradient interpolation (`in oklab`)
- `.agents/skills/better-layout/SKILL.md` — Grouping, spacing cadence, `scroll-padding-block-start`, and responsive layout integrity
- `.agents/skills/better-accessibility/SKILL.md` — Focus rings, native buttons/links, Escape key modals, ARIA roles, and `prefers-reduced-motion` gating
- `.agents/skills/better-writing/SKILL.md` — Concise action-oriented copy, clear empty/error states, and consistent voice

## Project Design Conventions

1. **Zero Image Thumbnails**: All showcase cards and visual plates use live procedural ASCII/Glyph renderers or real-time Three.js WebGL scenes rather than static raster thumbnail images.
2. **Vintage TV-Style Portal Onboarding**: Onboarding is full-bleed (never boxed inside a card) and transitions by physically zooming the 3D camera straight into the curved CRT console display to open the index page.
3. **Theme Switch Suppression**: Toggle `.dark` using the `.theme-switching` transition-suppression guard so Light (White Bone) <-> Dark (Emerald-to-Amber Obsidian + Grain) swaps cleanly without color smearing.
