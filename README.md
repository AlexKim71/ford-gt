![Ford GT Hero](public/hero.png)

# Ford GT — GEN 2 · Born From Air

An interactive wind‑tunnel showcase of the second‑generation Ford GT. The page is a cinematic, scroll‑driven demo that visualises aerodynamics with wind streaks, station readouts, drive modes and responsive media.

## Purpose

- Demonstrate the aerodynamic design language of the Gen‑2 Ford GT through an interactive web experience.
- Provide an accessible, performant demo that runs locally and as a static site.
- Offer a compact, testable codebase showcasing animation, smooth scrolling, and device integration patterns.

## Features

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


## Usage

Requirements
- Node.js 18+ (LTS recommended) and npm (or pnpm/yarn). Use nvm or n to manage Node versions if needed.
- Internet access for the initial dependency install.

Quick start — local development

```bash
# clone and enter the repository
git clone <repo-url>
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

## Project structure (detailed)

Root
- index.html — semantic page content and station markup (edit copy/structure here first).
- package.json / package-lock.json — scripts (dev, build, preview, test, prepare) and dependency lockfile.
- vite.config.ts — Vite options (base, publicDir, preview settings).
- tsconfig.json — TypeScript configuration.
- .prettierrc, .prettierignore — Prettier formatting config.
- .gitignore — files excluded from git.

img/
- hero-gt67.jpg — hero image (preloaded).
- *.jpg/png — section images and stills used across the page.

src/
- main.ts — bootstrap: adds .js class, init smooth scroll, preloader, wind, triggers, UI wiring.
- content.ts — numeric constants and user-facing notes (NUM, MODE_NOTES).
- fx/
  - wind.ts — wind streak canvas; setVelocity API to influence streak intensity.
- scroll/
  - smooth.ts — Lenis wrapper and reduced-motion helpers.
  - triggers.ts — scroll-driven choreography and intersection observers.
- ui/
  - preloader.ts — image decode gating and MPH counter.
  - tach.ts — station readout, tachometer logic.
  - modes.ts — small pub/sub store for drive mode state (comfort/track/vmax).
  - cursor.ts, eggs.ts — pointer chrome and small interactive UI elements.
- sections/
  - hero.ts, aero.ts, power.ts, velocity.ts, heritage.ts, cockpit.ts, data.ts — per-section behaviour and reveal wiring.
- styles/
  - fonts.css, tokens.css, base.css, sections.css, ui.css — tokens, typography, layout, and component styles.
- tests/
  - *.test.ts — Vitest tests for utilities and UI modules.

Tooling & config
- Husky (prepare) installs git hooks; lint‑staged runs Prettier on staged files.
- Vitest used for unit tests (npm run test).

Developer notes
- DOM-first: update index.html copy and structure before changing behaviour in src/sections/.
- Respect reduced-motion preferences; check prefersReducedMotion in scroll/smooth.ts and fx/wind.ts.
- Wind layer caps devicePixelRatio to limit GPU work—test on low-end devices/emulation.

## Development notes

- The wind layer is intentionally lightweight (no WebGL) and caps DPR for weaker GPUs.
- Station readout and HUD inversion are purely DOM‑driven for predictable ARIA behaviour.
- Reduced‑motion users are respected across animations, Lenis smooth scroll, and canvas effects.

## Credits

Built as an unofficial tribute. Photography credits and asset sources are listed in the page footer (index.html). Not affiliated with Ford Motor Company.

## Contributors

- Alexander Gavrylov — concept, design, implementation

## License

No license declared. Treat as All Rights Reserved until a license file is added.

