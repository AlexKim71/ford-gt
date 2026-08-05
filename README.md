![Ford GT Hero](public/ford-gt-banner.jpg)

# Ford GT — GEN 2 · Born From Air

An interactive wind‑tunnel showcase of the second‑generation Ford GT. The page is a cinematic, scroll‑driven demo that visualises aerodynamics with wind streaks, station readouts, drive modes and responsive media.

## 📋 Table of Contents

- [Ford GT — GEN 2 · Born From Air](#ford-gt--gen-2--born-from-air)
  - [📋 Table of Contents](#-table-of-contents)
  - [🛠️ Tech Stack](#️-tech-stack)
  - [🎯 Purpose](#-purpose)
  - [✨ Features](#-features)
  - [🚀 Usage](#-usage)
  - [📁 Project structure (detailed)](#-project-structure-detailed)
  - [🔧 Development notes](#-development-notes)
  - [⚠️ Disclaimer](#️-disclaimer)
  - [🤝 Contributing](#-contributing)
  - [🙏 Credits](#-credits)
  - [👤 Contributors](#-contributors)
  - [📄 License](#-license)

## 🛠️ Tech Stack

**Language & Markup**

- TypeScript — statically typed, compiled via `tsc --noEmit` before every build
- HTML5 — semantic markup with `data-station` attributes driving scroll choreography

**Bundler & Dev Server**

- Vite — lightning-fast dev server with HMR; production build with tree-shaking and asset hashing

**Animation**

- GSAP 3 — timeline-based reveal sequencing, scroll-driven animations, and per-section choreography

**Smooth Scroll**

- Lenis — momentum-based smooth scrolling; disabled automatically when `prefers-reduced-motion` is set

**Canvas Effects**

- 2D Canvas API — custom wind-streak layer (`src/fx/wind.ts`); reacts to scroll velocity; `devicePixelRatio` capped to protect weaker GPUs

**Scroll Triggers**

- IntersectionObserver — in-view detection for section reveals and resource saving (pauses off-screen work)
- Custom scroll choreography — `src/scroll/triggers.ts` wires GSAP timelines to scroll positions

**Styling**

- Vanilla CSS — zero runtime CSS-in-JS overhead
- CSS custom properties (design tokens) — `tokens.css` drives colors, spacing, and drive-mode theming
- Modular stylesheets — `fonts.css`, `base.css`, `sections.css`, `ui.css`

**UI Modules**

- Preloader (`src/ui/preloader.ts`) — image decode gating, animated MPH counter, progress bar
- Tachometer / HUD (`src/ui/tach.ts`) — sticky header, station readout, inversion logic
- Drive modes store (`src/ui/modes.ts`) — pub/sub state for `comfort` / `track` / `vmax` modes
- Custom cursor (`src/ui/cursor.ts`) — pointer chrome
- Easter eggs (`src/ui/eggs.ts`) — small hidden interactions

**Accessibility**

- Skip link, visible focus styles, ARIA attributes on all dynamic controls
- `prefers-reduced-motion` respected across GSAP, Lenis, and the canvas wind layer
- No autoplaying audio or video

**Testing**

- Vitest — unit tests for utilities and UI modules (`src/tests/*.test.ts`)

**Formatting & Linting**

- Prettier — consistent code style across `.ts`, `.js`, `.css`, `.html`
- lint-staged — runs Prettier only on staged files to keep commits clean

**Git Hooks**

- Husky — installs hooks via the `prepare` npm script; pre-commit hook triggers lint-staged

**Type Checking**

- TypeScript compiler (`tsc --noEmit`) — runs as part of `npm run build` to catch type errors before bundling

**Build & Deploy**

- Vite production build — outputs static `dist/` ready for Netlify, Vercel, or GitHub Pages
- `vite preview` — local preview of the production build

**Runtime Dependencies**

- `gsap` ^3.15.0
- `lenis` ^1.3.25

**Dev Dependencies**

- `vite` ^8.1.3
- `typescript` ^6.0.3
- `vitest` ^4.1.9
- `prettier` ^3.9.6
- `husky` ^9.1.7
- `lint-staged` ^17.3.0

## 🎯 Purpose

- Demonstrate the aerodynamic design language of the Gen‑2 Ford GT through an interactive web experience.
- Provide an accessible, performant demo that runs locally and as a static site.
- Offer a compact, testable codebase showcasing animation, smooth scrolling, and device integration patterns.

## ✨ Features

- Wind‑tunnel streak layer (src/fx/wind.ts): 2D canvas streaks that react to scroll velocity; probe streaks pick up the accent color; devicePixelRatio is capped to limit GPU work on weaker devices.
- Smooth scrolling (Lenis) with scroll choreography and triggers (src/scroll/) for performant, interruptible motion and precise timing.
- Stationed content model: Hero, Aero, Power, Velocity, Heritage, Cockpit, Data — each section implements its behaviour in src/sections/* and uses data-station attributes for the tach readout.
- HUD and tachometer (src/ui/tach.ts): sticky header with active-link highlighting, station label, and inversion logic for themed sections.
- Drive modes store (src/ui/modes.ts): global mode state ("comfort" / "track" / "vmax") that alters copy, UI tokens, and subtle animations across the page.
- Preloader (src/ui/preloader.ts): image decode gating, animated MPH counter, progress bar and a clean reveal to avoid layout jank.
- GSAP-driven reveal sequencing and animation timing; minimal animation work happens off the main thread where possible.
- Accessibility: skip link, visible focus styles, ARIA attributes on dynamic controls, reduced-motion opt-out (applied to Lenis, GSAP and the wind layer), and no autoplaying audio.
- TypeScript-first codebase with Vitest unit tests (src/tests), Husky hooks, lint-staged + Prettier formatting on commit.
- IntersectionObserver for in-view behaviour and resource saving (e.g., pausing or avoiding work offscreen).
- Responsive assets and lazy-loading for images and media to improve perceived load and reduce bandwidth.
- Vite dev server (HMR) and production build pipeline; the build step runs a TypeScript check (tsc --noEmit) before building.

## 🚀 Usage

Requirements

- Node.js 18+ (LTS recommended) and npm (or pnpm/yarn). Use nvm or n to manage Node versions if needed.
- Internet access for the initial dependency install.

Quick start — local development

```bash
# clone and enter the repository
git clone git@github.com:AlexKim71/ford-gt.git
cd ford-gt-landing

# install dependencies (reproducible install)
npm ci

# start the Vite dev server (HMR enabled)
npm run dev
```

Open the URL printed in the terminal (default: http://localhost:5173). The preloader will decode the hero image and reveal the page when ready.

Build & preview (production)

```bash
# run TypeScript check + production build
npm run build

# preview the production build locally
npm run preview
```

Testing & formatting

```bash
# run unit tests (Vitest)
npm run test

# check formatting with Prettier
npx prettier --check "**/*.{ts,js,css,html}"
```

Type checking

```bash
# run TypeScript diagnostics only (no emit)
npx tsc --noEmit
```

Husky hooks

```bash
# after cloning, npm ci will run the prepare script which installs Husky hooks
npm ci
```

Troubleshooting

- If the build fails with TypeScript errors, run the TypeScript diagnostics command above and fix errors reported by tsc.
- If Vite chooses a different port, use the URL printed in the terminal or set PORT explicitly (use a cross-platform env setter on Windows).
- For OOM or slow builds, increase Node memory with NODE_OPTIONS=--max_old_space_size=4096.

Deploying

- The build output (dist/) is a static site. Deploy dist/ to Netlify, Vercel, GitHub Pages, or any static host. If deploying to a subpath, set `base` in vite.config.ts accordingly.

## 📁 Project structure (detailed)

```
ford-gt-landing/
├── index.html              # semantic page content, station markup
├── vite.config.ts          # Vite options (base, publicDir, preview)
├── tsconfig.json           # TypeScript configuration
├── package.json            # scripts: dev, build, preview, test, prepare
├── .prettierrc             # Prettier formatting config
├── .gitignore
│
├── public/
│   ├── hero.png            # og / fallback hero image
│   └── img/
│       ├── hero-gt67.jpg   # hero section image (preloaded)
│       ├── aero-rear.jpg
│       ├── power-engine.jpg
│       ├── velocity-sebring.jpg
│       ├── heritage-gt40.jpg
│       ├── heritage-lemans.jpg
│       └── detail-lamp.jpg
│
└── src/
    ├── main.ts             # bootstrap: scroll, preloader, wind, triggers, UI
    ├── content.ts          # numeric constants (NUM) and MODE_NOTES copy
    │
    ├── fx/
    │   └── wind.ts         # 2D canvas wind-streak layer; setVelocity API
    │
    ├── scroll/
    │   ├── smooth.ts       # Lenis wrapper + prefersReducedMotion helpers
    │   └── triggers.ts     # GSAP scroll choreography + IntersectionObserver
    │
    ├── sections/
    │   ├── hero.ts         # Hero section reveal
    │   ├── aero.ts         # Aero section reveal
    │   ├── power.ts        # Power section reveal
    │   ├── velocity.ts     # Velocity section reveal
    │   ├── heritage.ts     # Heritage section reveal
    │   ├── cockpit.ts      # Cockpit section reveal
    │   ├── data.ts         # Data section reveal
    │   └── reveals.ts      # shared reveal utilities
    │
    ├── ui/
    │   ├── preloader.ts    # image decode gating, MPH counter, progress bar
    │   ├── tach.ts         # sticky HUD, station readout, inversion logic
    │   ├── modes.ts        # pub/sub store: comfort / track / vmax
    │   ├── cursor.ts       # custom pointer chrome
    │   └── eggs.ts         # hidden easter-egg interactions
    │
    ├── styles/
    │   ├── tokens.css      # design tokens: colors, spacing, mode theming
    │   ├── fonts.css       # @font-face declarations
    │   ├── base.css        # reset + global layout
    │   ├── sections.css    # per-section styles
    │   └── ui.css          # HUD, preloader, cursor, mode UI
    │
    ├── assets/fonts/
    │   ├── archivo-var.woff2
    │   ├── b612mono-400.woff2
    │   └── b612mono-700.woff2
    │
    └── tests/
        ├── modes.test.ts   # unit tests for modes store
        └── tach.test.ts    # unit tests for tachometer logic
```

## 🔧 Development notes

- The wind layer is intentionally lightweight (no WebGL) and caps DPR for weaker GPUs.
- Station readout and HUD inversion are purely DOM‑driven for predictable ARIA behaviour.
- Reduced‑motion users are respected across animations, Lenis smooth scroll, and canvas effects.

## ⚠️ Disclaimer

This project is an **unofficial fan tribute** and is not affiliated with, endorsed by, or connected to Ford Motor Company in any way. All Ford GT imagery, trademarks, and references are the property of their respective owners. This demo is provided for **educational and portfolio purposes** only.

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an [Issue](https://github.com/AlexKim71/ford-gt/issues) for bugs or feature requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'feat: add my feature'`)
4. Open a Pull Request

---

## 🙏 Credits

Built as an unofficial tribute. Photography credits and asset sources are listed in the page footer (`index.html`). Not affiliated with Ford Motor Company.

---

## 👤 Contributors

- Alexander Gavrylov — concept, design, implementation

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE) for details.

---

<p align="center">Developed with ❤️ by <a href="https://github.com/AlexKim71">Alexander Gavrylov</a></p>
