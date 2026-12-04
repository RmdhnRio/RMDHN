```text
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   ██████╗ ███╗   ███╗██████╗ ██╗  ██╗███╗   ██╗       ┌───────────────┐    │
│   ██╔══██╗████╗ ████║██╔══██╗██║  ██║████╗  ██║       │ ╔═══════════╗ │    │
│   ██████╔╝██╔████╔██║██║  ██║███████║██╔██╗ ██║       │ ║  ██   ██  ║ │    │
│   ██╔══██╗██║╚██╔╝██║██║  ██║██╔══██║██║╚██╗██║       │ ║ █████████ ║ │    │
│   ██║  ██║██║ ╚═╝ ██║██████╔╝██║  ██║██║ ╚████║       │ ║   █████   ║ │    │
│   ╚═╝  ╚═╝╚═╝     ╚═╝╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝       │ ╚═══════════╝ │    │
│                                                       │ [^]     ◦ ═══ │    │
│   S P A T I A L   C O N S O L E   ·   3 D   W E B     └──┬─────────┬──┘    │
│   Lenis Smooth Scroll · Three.js PBR · Real-Time ASCII   └─────────┘       │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

# RMDHN Spatial Console

![React](https://img.shields.io/badge/React-19.0-141413?style=flat-square&logo=react&logoColor=34F5B5)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-141413?style=flat-square&logo=typescript&logoColor=34F5B5)
![Three.js](https://img.shields.io/badge/Three.js-0.187-141413?style=flat-square&logo=threedotjs&logoColor=F47C3C)
![Lenis](https://img.shields.io/badge/Lenis-1.3-141413?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-141413?style=flat-square&logo=tailwindcss&logoColor=34F5B5)
![Vite](https://img.shields.io/badge/Vite-8.3-141413?style=flat-square&logo=vite&logoColor=F47C3C)

A retro-futuristic interactive 3D web experience pairing a **procedural Three.js hardware console** with **Lenis inertia smooth scrolling**, a **full-bleed Vintage Television CRT zoom portal**, playful **real-time ASCII glyph projections**, hover-activated **frosted glass surfaces**, and an adaptive **White Bone / Dark Obsidian** theme system.

---

## Table of Contents

- [Highlights & Features](#highlights--features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Design System & Palette](#design-system--palette)
- [Interactive Controls](#interactive-controls)
- [Design Engineering Skills (`jakubkrehel/skills`)](#design-engineering-skills-jakubkrehelskills)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Performance & Accessibility](#performance--accessibility)
- [License](#license)

---

## Highlights & Features

### 1. Full-Bleed Vintage Television CRT Zoom Onboarding
- Edge-to-edge 3D WebGL stage (`OnboardingConsole.tsx`) with **no outer card wrapper**.
- Real-time CRT boot sequence (`LOADING...` → `RMDHN` → animated pixel heart) rendered dynamically to a curved 3D `CanvasTexture`.
- Scrolling down progressively pulls the camera closer to the curved glass; clicking the 3D console/screen or scrolling past the threshold smoothly aligns the chassis head-on and dives straight through the CRT aperture (`FOV 34° → 62°`) with subtle CRT scanlines before revealing the main index page.

### 2. Procedural Three.js Hardware Console (`buildConsoleModel.ts` & `ConsoleViewport3D.tsx`)
- Multi-part PBR geometry constructed procedurally without external `.glb` downloads:
  - 11° ergonomic backward-tilted front faceplate with recessed display bezel.
  - Gently curved CRT display + specular `MeshPhysicalMaterial` clearcoat glass layer.
  - Sculpted rear CRT dome shell, recessed lower chin pedestal, five ventilation louvers on both flanks, and recessed rear I/O bay (rocker switch, circular power port, printed icon decals).
  - Clickable raycasted black `^` keycap with tactile spring recoil that cycles live screen modes (`Heart`, `Eyes`, `RMDHN`, `Loading`, `ASCII`).
  - **Exploded View** mode smoothly separating chassis layers and 48 instanced orbital micro-voxels.
  - Studio reflection environment (`RoomEnvironment` + `PMREMGenerator`), warm key light, emerald & amber rim lights, and hardware-GPU `RectAreaLight` softbox.

### 3. Lenis Inertia Smooth Scroll
- Powered by [`lenis`](https://github.com/darkroomengineering/lenis) (`lerp: 0.085`, `duration: 1.2`, `smoothWheel: true`).
- Scroll progress and velocity feed directly into 3D console parallax rotation, orbital voxel speed, ASCII sculpture angular momentum, dark-mode studio aurora drift, and the top hairline progress indicator.
- `OrbitControls` disables wheel zoom (`enableZoom = false`) so Lenis page scrolling is never hijacked.

### 4. Real-Time 3D ASCII Glyph Renderer (`AsciiSculptureCard.tsx`)
- High-resolution **96 × 46** pointer-reactive monospace viewport using a 16-level luminance ramp and Z-buffered 3D projection:
  - **Möbius Strip** — Parametric non-orientable half-twist ribbon with analytical partial-derivative normals, double-sided lighting, meridian threads, and highlighted continuous boundary edge.
  - **High-Detail 3D Skull** — Sculpted neurocranium and viscerocranium with **true finite-difference 3D surface normals**, double-arched supraorbital brow ridge, canted trapezoidal eye orbits with recessed inner walls, piriform nasal cavity with central vomer septum, detached zygomatic arch bridges, coronal/sagittal sutures, individually carved upper/lower teeth, and articulated mandible with chin prominence.
  - **Torus** & **Cube** — Classic 3D geometric projections.

### 5. Zero-Image Procedural Glyph Showcase (`HardwareShowcase.tsx`)
- Zero static raster thumbnail images across the application.
- All four concept plates (Three-View Blueprint, Dynamic Boot Matrix, Identity Lockup, Expressive Companions) render live animated monospace ASCII/glyph diagrams with a keyboard-accessible inspection dialog (`Escape` to close with focus restoration).

### 6. Dual Theme & Tactile Surfaces
- **White Bone Light Mode** (`#F4F1EA`) & **Dark Obsidian Mode** (`#08090B`) featuring an emerald → burnt orange → obsidian aurora backdrop (`AmbientBackdrop.tsx`) layered with procedural canvas + SVG film grain noise.
- Hover-activated lifted frosted glass panels (`frosted-panel-interactive`) gated strictly behind `@media (hover: hover)` with layered elevation shadows and `in oklab` border blending.
- Instantaneous theme switching protected by `.theme-switching` transition suppression to prevent color smearing.
- Procedural **Web Audio API** sound effects (`src/utils/sound.ts`) for mechanical key clicks, hover ticks, and boot chime (toggleable mute control).

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Framework | **React 19** + **TypeScript 7** | Modular functional UI & strict static typing |
| Build Tool | **Vite 8** | Fast bundling and local dev server on port `3000` |
| 3D Graphics | **Three.js 0.187** | Procedural PBR console, `RoomEnvironment`, `OrbitControls`, `CanvasTexture` |
| Smooth Scroll | **Lenis 1.3** | Inertia-based smooth wheel scrolling and scroll velocity telemetry |
| Styling | **Tailwind CSS 4** (`@tailwindcss/vite`) | Semantic tokens, dark mode variant, responsive layout |
| Icons | **Lucide React** | Crisp `1.75px` stroke interface icons |
| Typography | **Google Fonts** | `Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono` |

---

## Project Structure

```text
.
├── AGENTS.md                           # Mandatory workspace agent design rules & conventions
├── .agents/
│   └── skills/                         # Installed design engineering skills (jakubkrehel/skills)
│       ├── better-accessibility/
│       ├── better-colors/
│       ├── better-interface/
│       ├── better-layout/
│       ├── better-motion/
│       ├── better-typography/
│       ├── better-ui/
│       └── better-writing/
├── index.html                          # Entry HTML with Google Fonts & synced meta tags
├── metadata.json                       # Application metadata
├── package.json                        # Dependencies & npm scripts
├── tsconfig.json                       # TypeScript configuration
├── vite.config.ts                      # Vite + React + Tailwind v4 configuration
└── src/
    ├── main.tsx                        # React 19 root mount
    ├── index.css                       # Tailwind v4 tokens, frosted glass hover lift, CRT scanlines, animations
    ├── App.tsx                         # Lenis initialization, theme toggle, navigation, hero, sections & brief form
    ├── three/
    │   └── buildConsoleModel.ts        # Procedural Three.js RMDHN console geometry, materials & live CRT texture
    ├── utils/
    │   └── sound.ts                    # Procedural Web Audio API tactile keycap, hover & boot synth sounds
    └── components/
        ├── OnboardingConsole.tsx       # Full-bleed 3D Vintage TV CRT zoom-into-screen portal
        ├── ConsoleViewport3D.tsx       # Interactive Hero 3D console stage, presets, explode view & ASCII fallback
        ├── HardwareShowcase.tsx        # Zero-image animated ASCII/glyph showcase cards & inspection lightbox
        ├── AsciiSculptureCard.tsx      # 96×46 real-time 3D ASCII renderer (Möbius Strip, 3D Skull, Torus, Cube)
        ├── AsciiInteractiveField.tsx   # Pointer-reactive ambient ASCII character field
        ├── AsciiHoverText.tsx          # Deliberate hover character decode effect
        ├── AmbientBackdrop.tsx         # Dark-mode emerald-to-orange studio aurora + procedural grain overlay
        └── ScrollReveal.tsx            # Staggered blur + translateY scroll reveal with reduced-motion fallback
```

---

## Design System & Palette

| Token | White Bone (Light) | Dark Obsidian (Dark) | Role |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | `#F4F1EA` | `#08090B` | Primary page canvas |
| `--surface-elevated` | `#ECE7DC` | `#121519` | Recessed & secondary containers |
| `--ink-primary` | `#141413` | `#F4F1EA` | Primary headings & ink |
| `--ink-secondary` | `#52504A` | `#B9B5AA` | Body copy & descriptions |
| `--neon-accent` | `#008A60` | `#34F5B5` | Subtle emerald neon highlight |
| `--amber-accent` | `#C9561E` | `#F47C3C` | Harmonized warm amber/orange accent |

### Typography
- **Display**: `Bricolage Grotesque` (700–800) with `text-wrap: balance`.
- **Body & UI**: `Plus Jakarta Sans` (400–700) with `text-wrap: pretty`.
- **Monospace / ASCII / Numerals**: `JetBrains Mono` (400–700) with `tabular-nums` for dynamic readouts.

---

## Interactive Controls

| Area | Interaction | Result |
| :--- | :--- | :--- |
| **Onboarding TV Portal** | Scroll down, click 3D console/screen, or press `Enter` / `Space` / `↓` | Pulls 3D camera directly through the curved CRT display into the index page |
| **Hero 3D Console** | Drag across viewport | Orbits the 3D RMDHN unit smoothly |
| **Hero 3D Console** | Click the 3D black `^` keycap | Depresses the switch with Web Audio click & cycles CRT screen mode |
| **Hero 3D Control Dock** | `Front` / `Side` / `Rear` / `Explode` / `Boot` | Glides camera to 3-view blueprint angles, separates chassis layers, or replays onboarding |
| **Glyph Showcase** | Click any plate (or activate via keyboard) | Opens expanded live ASCII schematic dialog (`Esc` closes & restores focus) |
| **Real-Time Glyph Renderer** | Move pointer over viewport & toggle modes | Steers 3D rotation of `Möbius Strip`, `3D Skull`, `Torus`, or `Cube` |

---

## Design Engineering Skills (`jakubkrehel/skills`)

This repository embeds eight design engineering skill guidelines from [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) inside `.agents/skills/` and indexes them in `AGENTS.md`:

- `better-interface` — Cross-discipline interface review orchestration
- `better-ui` — Concentric border radii, layered elevation shadows, `@media (hover: hover)` gating, `overscroll-behavior: contain`
- `better-motion` — `0.96` active press scale, named transition properties (no `transition-all`), theme-switch transition suppression
- `better-typography` — Root font smoothing, `tabular-nums`, `16px` mobile inputs, `text-wrap: balance` & `pretty`
- `better-colors` — Semantic tokens, contrast discipline, `in oklab` color mixing
- `better-layout` — Sticky header `scroll-padding-block-start`, `100dvh` full-bleed stages, clean grouping cadence
- `better-accessibility` — Skip-to-content link, native buttons/links, Escape-key dialogs, ARIA form bindings, `prefers-reduced-motion`
- `better-writing` — Direct, action-oriented UI copy and helpful validation messages

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd rmdhn-spatial-console

# 2. Install dependencies
npm install

# 3. Copy environment template (optional for static frontend usage)
cp .env.example .env

# 4. Start the development server on http://localhost:3000
npm run dev
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` (`0.0.0.0`) |
| `npm run build` | Builds the optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist/`) |

---

## Performance & Accessibility

- **Software WebGL Resilience**: Probes `WEBGL_debug_renderer_info` (immediately releasing the probe context) to detect software rasterizers (`SwiftShader`, `llvmpipe`), disabling expensive shadows/softboxes and pacing frames via WebGL2 `fenceSync` to keep the main thread responsive.
- **Zero ResizeObserver Loops**: All WebGL and 2D canvas observers defer resizing via `requestAnimationFrame`, skip no-op dimension updates, and invoke `renderer.setSize(w, h, false)` on absolutely positioned canvases.
- **WebGL Graceful Fallback**: Displays a pure ASCII console schematic if WebGL acceleration is unavailable.
- **Reduced Motion Compliance**: Respects `prefers-reduced-motion: reduce` across Lenis smooth scroll, `ScrollReveal`, ASCII loops, CSS animations, and onboarding portal transitions.
- **Keyboard & Screen Reader Ready**: Includes a `"Skip to content"` link, visible `:focus-visible` outlines, native `<button>` cards, `Escape`-dismissible modals with focus restoration, `aria-pressed` segmented controls, and `aria-invalid` / `aria-describedby` form validation.

---

## License

Apache-2.0 — see source file headers for license details.
