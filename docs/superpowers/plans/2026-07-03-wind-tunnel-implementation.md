# FORD GT GEN 2 «Wind Tunnel» — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Побудувати immersive one-page showcase Ford GT Gen 2 за затвердженою спекою (SPEC.md): сторінка-аеротруба з процедурним point-cloud авто, scrub-хореографією і drive-mode інтерактивом.

**Architecture:** Vanilla Vite+TS. Один fixed WebGL-канвас за DOM-контентом; станції — стани однієї Three.js-сцени (CameraRig + uniforms), керовані GSAP ScrollTrigger поверх Lenis. Весь текст — семантичний HTML; канвас декоративний. Чисті модулі (modes, tach-math, car-sampler) — unit-тести Vitest; візуальні шари — верифікація в браузері (preview panel) на кожному таску.

**Tech Stack:** Vite 7 + TypeScript · three.js · GSAP 3.13+ (ScrollTrigger, SplitText — безкоштовні) · Lenis · vite-plugin-glsl · Vitest. Шрифти self-hosted: Archivo variable (wdth 62–125) + B612 Mono. Нуль зовнішніх ассетів у рантаймі.

**Контекст для виконавця:** прочитай `SPEC.md` (сторіборд §4, факти §8), `PRODUCT.md` (принципи), `DESIGN.md` (токени). Копірайт секцій — зі SPEC §4, цифри — ТІЛЬКИ зі SPEC §8.

**Рішення, зафіксовані до старту:**

1. **Авто — процедурне** (сплайн профілю + superellipse-перерізи + семплінг оболонки), без зовнішньої glTF: нуль ліцензійного ризику, повний контроль стилю. Якщо на чекпоінті M2 силует «не читається» — тоді CC-модель як джерело точок (ескалація до юзера).
2. **HUD-шрифт B612 Mono** (Airbus cockpit), не Space Mono — той у reflex-reject списку AI-дефолтів (див. DESIGN.md).
3. **Heritage без фото у v1** — типографіка + вектор лівреї; фото-слоти опційно після пінга юзера.
4. **Звук — синтез WebAudio**, без семплів.
5. Git-репо локальне в `forg-gt-gen2/`; комміт після кожного таска, footer `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

## File map

```
forg-gt-gen2/
├─ index.html                  # ВЕСЬ контент: 8 станцій, HUD, футер
├─ vite.config.ts              # glsl plugin, base './'
├─ package.json / tsconfig.json
├─ public/assets/fonts/        # archivo-var.woff2, b612mono-{400,700}.woff2
└─ src/
   ├─ main.ts                  # boot: preloader → systems → reveal
   ├─ content.ts               # анімаційні константи (216, 647, роки, назви режимів)
   ├─ styles/
   │  ├─ fonts.css tokens.css base.css sections.css ui.css
   ├─ scroll/
   │  ├─ smooth.ts             # Lenis init + RAF + RM bypass; expose progress()
   │  └─ triggers.ts           # уся ScrollTrigger-хореографія станцій
   ├─ gl/
   │  ├─ stage.ts              # renderer/scene/camera/resize/DPR/pause; CameraRig
   │  ├─ carPoints.ts          # процедурний семплер точок GT (чистий TS, тестується)
   │  ├─ carCloud.ts           # BufferGeometry + ShaderMaterial (морф, режими)
   │  ├─ flowfield.ts          # ambient-потік частинок
   │  ├─ post.ts               # ShaderPass: віньєтка + chromatic aberration (uVelocity)
   │  └─ shaders/*.{vert,frag} # via vite-plugin-glsl
   ├─ sections/
   │  ├─ hero.ts aero.ts power.ts velocity.ts heritage.ts cockpit.ts data.ts
   ├─ ui/
   │  ├─ preloader.ts tach.ts cursor.ts audio.ts modes.ts eggs.ts
   └─ tests/
      ├─ carPoints.test.ts modes.test.ts tach.test.ts
```

Інтерфейси між юнітами (сигнатури — контракт, не міняти без правки всіх споживачів):

```ts
// gl/stage.ts
export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  onFrame(cb: (dt: number, elapsed: number) => void): void;
  setVelocity(v: number): void; // 0..1 → post CA/vignette
  rig: { goTo(key: StationKey, progress: number): void }; // лерп камери
}
// gl/carPoints.ts  (чистий, без three)
export type Region = 0 | 1 | 2 | 3 | 4; // 0 hull, 1 canopy, 2 wheelF, 3 wheelR, 4 wing
export interface CarCloud {
  positions: Float32Array;
  regions: Uint8Array;
  seeds: Float32Array;
  count: number;
}
export function buildCarCloud(count: number, rand?: () => number): CarCloud;
// ui/modes.ts
export type DriveMode = 'comfort' | 'track' | 'vmax';
export const modes: {
  readonly current: DriveMode;
  set(m: DriveMode): void;
  on(fn: (m: DriveMode) => void): () => void;
};
// ui/tach.ts
export function mphFor(progress: number): number; // clamp01 → 0..216 int
```

---

## M1 · Каркас

### Task 1: Scaffold + git

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` (тимчасовий мінімум), `src/main.ts`, `.gitignore`

- [ ] **1.1** Ініціалізувати вручну (без інтерактивного `npm create` — папка не порожня):

```jsonc
// package.json
{
  "name": "forg-gt-gen2",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
  },
}
```

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';
export default defineConfig({ base: './', plugins: [glsl()] });
```

tsconfig: `strict: true`, `target: ES2022`, `module: ESNext`, `moduleResolution: bundler`, `noEmit: true`.

- [ ] **1.2** `npm i three gsap lenis` та `npm i -D vite typescript vite-plugin-glsl @types/three vitest`
- [ ] **1.3** `.gitignore`: `node_modules/`, `dist/`. `git init`; якщо `git config user.name` порожній — виставити локально. Перший комміт: SPEC.md, PRODUCT.md, DESIGN.md, план, скаффолд. `git commit -m "chore: scaffold vite+ts, commit approved spec"`
- [ ] **1.4** Verify: `npm run dev` стартує, порожня сторінка без помилок у консолі.

### Task 2: Шрифти self-hosted

**Files:** Create `public/assets/fonts/*.woff2`, `src/styles/fonts.css`

- [ ] **2.1** Отримати woff2 (curl з UA Chrome на css2-ендпоінт, забрати latin-subset URL):
  - `https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900&display=swap`
  - `https://fonts.googleapis.com/css2?family=B612+Mono:wght@400;700&display=swap`
- [ ] **2.2** `fonts.css`: `@font-face` Archivo (variable: `font-weight: 100 900; font-stretch: 62% 125%;`) + B612 Mono 400/700; `font-display: swap`; `<link rel="preload" as="font">` на обидва.
- [ ] **2.3** Verify: DevTools → Network: шрифти з localhost, жодного запиту на gstatic; сумарно ≤ 200 KB (якщо більше — взяти latin subset, він і є в css2-відповіді).
- [ ] **2.4** Commit `feat: self-hosted archivo variable + b612 mono`.

### Task 3: Токени + база

**Files:** Create `src/styles/tokens.css`, `src/styles/base.css`

- [ ] **3.1** `tokens.css`: палітра з DESIGN.md в OKLCH (+hex-коментар), тип-шкала (1.333: `--fs--1..--fs-6` через clamp), спейсинг `--sp-1..--sp-9`, `--ease-out: cubic-bezier(.16,1,.3,1)`, z-шкала (`--z-canvas:0; --z-content:1; --z-hud:10; --z-cursor:40; --z-preloader:50`).
- [ ] **3.2** `base.css`: reset, `body{background:var(--carbon);color:var(--ink)}`, selection marigold, приховання нативного скролбара, `.mono`/`.display` утиліти, видимий `:focus-visible` (2px marigold), grain-overlay (`body::after` — SVG feTurbulence data-URI tile, opacity .05, pointer-events none, z поверх контенту).
- [ ] **3.3** Verify контраст (DevTools/обчислення): `--ink` на `--carbon` ≥ 12:1; `--dim` на `--carbon` ≥ 4.5:1; `--gulf-deep` на `--gulf` ≥ 4.5:1. Якщо ні — світлити/темнити токен, НЕ ігнорувати.
- [ ] **3.4** Commit `feat: design tokens (oklch) + base styles`.

### Task 4: Повний HTML-контент + статичний лейаут

**Files:** Modify `index.html` (повний контент), Create `src/styles/sections.css`, `src/content.ts`

- [ ] **4.1** `index.html`: хедер-HUD, `<main>` з 8 станцій (`#st-hero #st-aero #st-power #st-velocity #st-heritage #st-cockpit #st-data` + футер). Копірайт EN зі SPEC §4 дослівно; цифри зі SPEC §8. Семантика: один `h1` (hero), `h2` на станцію; канвас-плейсхолдер `<canvas id="stage" aria-hidden="true">`; тахометр `<div id="tach" role="presentation">`. Нумерація станцій у розмітці — `data-station="02"` + видимий mono-тег (реальна послідовність, різний каданс: кути в hero, виноски в aero, тикер у heritage).
- [ ] **4.2** `sections.css`: лейаут кожної станції БЕЗ анімацій: hero (wordmark clamp(4rem,13vw,12rem), body-текст ≤68ch), aero (виноски), power (число 647 як цифрові колонки-спани для майбутнього ролу), velocity (горизонтальний трек як overflow-контейнер; на мобайлі — вертикальний стек одразу), heritage (`data-theme="gulf"` інверсія: фон `--gulf`, текст `--gulf-deep`, marigold-смуга), cockpit (POV-рамка CSS-маскою, перемикач-сегменти), data (таблиця, tabular-nums, glass-панелі `backdrop-filter` — ЛИШЕ тут і в heritage-картках).
- [ ] **4.3** `content.ts`: `export const NUM = { vmax: 216, hp: 647, hpLate: 660, zeroSixty: 3.0, units: 1350, years: [1966, 2016] } as const;` + назви режимів.
- [ ] **4.4** Verify у preview: 390px / 768px / 1440px — нічого не переповнюється (особливо wordmark і 647), заголовки `text-wrap: balance`, скрол натуральний, сторінка ЧИТАЄТЬСЯ і виглядає дизайновано ще без JS.
- [ ] **4.5** Commit `feat: full semantic content + static section layouts`.

### Task 5: Lenis + тахометр

**Files:** Create `src/scroll/smooth.ts`, `src/ui/tach.ts`, `src/tests/tach.test.ts`, Modify `src/main.ts`, `src/styles/ui.css`

- [ ] **5.1** Тест першим (`tach.test.ts`):

```ts
import { describe, it, expect } from 'vitest';
import { mphFor } from '../ui/tach';
describe('mphFor', () => {
  it('clamps and scales to 216', () => {
    expect(mphFor(0)).toBe(0);
    expect(mphFor(1)).toBe(216);
    expect(mphFor(0.5)).toBe(108);
    expect(mphFor(-0.2)).toBe(0);
    expect(mphFor(1.7)).toBe(216);
  });
});
```

- [ ] **5.2** `npx vitest run` → FAIL (модуля нема). Реалізувати `mphFor` + DOM-частину тахометра (шкала gulf→marigold→redline, число mph, оновлення з progress). `npx vitest run` → PASS.
- [ ] **5.3** `smooth.ts`: Lenis + `requestAnimationFrame` через gsap ticker; `matchMedia('(prefers-reduced-motion: reduce)')` → Lenis НЕ створюється, progress рахується з нативного скролу.
- [ ] **5.4** Verify: скрол інерційний, mph росте до 216 внизу; RM-емуляція (DevTools) — нативний скрол, тах працює.
- [ ] **5.5** Commit `feat: lenis smooth scroll + rpm-style tach progress (tested)`.

**Чекпоінт M1:** скріншоти 390/1440 у прев'ю; сторінка «дизайнерська» ще без GL.

---

## M2 · GL-ядро

### Task 6: Stage + пост-обробка

**Files:** Create `src/gl/stage.ts`, `src/gl/post.ts`, `src/gl/shaders/post.frag`

- [ ] **6.1** `stage.ts`: WebGLRenderer (`antialias:false`, `powerPreference:'high-performance'`), fixed canvas за контентом, DPR `min(devicePixelRatio, 2)`, resize через ResizeObserver, пауза при `document.hidden`, RAF інтегрований з gsap ticker. CameraRig: мапа станцій → {pos, lookAt}, `goTo(key, progress)` лерпить між сусідніми ключами (ease застосовує викликач).
- [ ] **6.2** `post.ts`: EffectComposer + один ShaderPass: віньєтка + CA (зсув RG/B по радіусу, сила = `uVelocity`). `setVelocity` згладжений (lerp до цілі, щоб не смикало).
- [ ] **6.3** Verify: фон-кліркарбон рендериться, idle 60fps (перф-панель), при швидкому скролі CA видно, зупинка — зникає.
- [ ] **6.4** Commit `feat: gl stage, camera rig, vignette+ca post`.

### Task 7: Процедурне авто (семплер, TDD)

**Files:** Create `src/gl/carPoints.ts`, `src/tests/carPoints.test.ts`, `src/gl/carCloud.ts`

- [ ] **7.1** Тести першими:

```ts
import { buildCarCloud } from '../gl/carPoints';
const cloud = buildCarCloud(10_000, mulberry(42));
it('exact count & buffer sizes', () => {
  expect(cloud.count).toBe(10_000);
  expect(cloud.positions.length).toBe(30_000);
  expect(cloud.regions.length).toBe(10_000);
});
it('fits normalized bounds (len≈3.6 units, x∈[-1.8,1.8])', () => {
  /* min/max по осях */
});
it('has all regions incl. wheels and wing', () =>
  expect(new Set(cloud.regions)).toEqual(new Set([0, 1, 2, 3, 4])));
it('deterministic with same seed', () => {
  /* два виклики з mulberry(42) побайтово рівні */
});
```

- [ ] **7.2** FAIL → реалізація `carPoints.ts` (чистий TS): профіль GT — top/bottom полілінії `[x,y][]` (~14 точок кожна, налаштовуються на око), `hullHalfWidth(x)` і `canopyHalfWidth(x)` — плановий вид; перерізи superellipse (n≈2.5), семплінг оболонки (периметр + jitter усередину 4%); колеса — кільця в x-y при |z|=track (15% точок, регіони 2/3); крило — тонкий брусок над хвостом (регіон 4, 2% точок); канопа окремим об'ємом (регіон 1) — проміжок між канопою і зовнішніми стегнами читається як контрфорсні канали. → PASS.
- [ ] **7.3** `carCloud.ts`: BufferGeometry з атрибутами `position` (car), `aSeed`, `aRegion`; поки що `THREE.PointsMaterial` (розмір 2, gulf) — статичний рендер.
- [ ] **7.4** Verify у preview: силует GT читається збоку і в 3/4 (камерою покрутити), пропорції ок (довгий ніс, купол зміщений вперед, дактейл). Якщо НІ — тюнити полілінії профілю (це очікувана ітерація, до 3 заходів), потім ескалація за планом.
- [ ] **7.5** Commit `feat: procedural gt point cloud sampler (tested) + static render`.

### Task 8: Морф «потік ⇄ авто» + ambient flowfield + прелоадер

**Files:** Create `src/gl/shaders/car.vert`, `car.frag`, `src/gl/flowfield.ts`, `flow.vert/.frag`, `src/ui/preloader.ts`, Modify `src/gl/carCloud.ts`, `src/main.ts`

- [ ] **8.1** `car.vert` (ядро):

```glsl
// simplex/curl: Ashima Arts webgl-noise (MIT), вставити повністю
vec3 flowPos = curl(aSeed * 0.35 + uTime * 0.05) * uFlowBox + uFlowOffset;
float m = smoothstep(0.0, 1.0, clamp(uMorph * 1.3 - fract(aSeed.x) * 0.3, 0.0, 1.0)); // stagger
vec3 pos = mix(flowPos, position, m);
pos.y += uModeDrop * step(0.5, 1.0 - aRegionWheel); // Track: кузов сідає, колеса ні
// регіон 4 (крило): pos.y += uWing * 0.12; pos.z *= 1.0 + uWing * 0.15;
gl_PointSize = uSize * (uDPR / -mvPosition.z);
```

`car.frag`: м'яка кругла точка (smoothstep по gl_PointCoord), колір mix(gulf→ink по aSeed) + marigold для aRegion==4 при uWing>0; additive НЕ використовувати (буде каша на світлому), normal blending + alpha.

- [ ] **8.2** `flowfield.ts`: 10k точок, seed-атрибути; vert: `x = mod(seed.x + uTime*speed, span) - span/2`, y/z дрейф curl; alpha ~ speed; за авто — обтікання не симулюємо (ambient шар).
- [ ] **8.3** `preloader.ts`: оверлей `z-preloader`, B612-лічильник 0→216 (gsap, 1.4s, snap int), гейт `Promise.all([document.fonts.ready, stageReady])`, min 900ms/max 2500ms, клік = скіп; завершення: оверлей fade, `uMorph` 0→1 (2s, expo.out), whoosh-хук (звук пізніше). RM: без лічильника-анімації — одразу число 216, морф миттєвий (`uMorph=1`).
- [ ] **8.4** Verify: перше завантаження — лічильник → частинки конденсуються в GT; 60fps при 50k+10k точок; RM — статичне авто без морфу.
- [ ] **8.5** Commit `feat: flow→car morph, ambient flowfield, mph preloader`.

**Чекпоінт M2 (ПІНГ ЮЗЕРА):** скріншот hero з авто — смаковий чекпоінт силуету і щільності до початку хореографії.

---

## M3 · Хореографія

### Task 9: Hero-станція

**Files:** Create `src/sections/hero.ts`, `src/scroll/triggers.ts`, Modify `ui.css`

- [ ] **9.1** `triggers.ts`: реєстрація ScrollTrigger, `gsap.matchMedia()` контексти (desktop / mobile / RM). Хелпер `station(id, cfg)` — один pin/scrub на станцію, прокидає progress у CameraRig + uniforms.
- [ ] **9.2** hero: SplitText-ревіл wordmark (рядки, 0.9s, expo.out, stagger 0.06 — ПІСЛЯ прелоадера, не на скрол); mouse-паралакс камери (лерп, ±0.04 rad); idle 10s → повільний орбітальний дрейф (вимикається першим скролом); wordmark hover: outline→fill (CSS, без JS). HUD-кути fade-in.
- [ ] **9.3** Verify: ревіл після прелоадера один раз; паралакс плавний; RM — все статичне, видиме одразу (ревіли must not гейтити видимість: анімуємо З видимого дефолту через `.js-anim` клас тільки коли JS живий).
- [ ] **9.4** Commit `feat: hero choreography (split reveal, parallax, idle orbit)`.

### Task 10: ST-02 Aerobody (pinned scrub)

**Files:** Create `src/sections/aero.ts`, Modify `triggers.ts`, `sections.css`

- [ ] **10.1** Pin 250vh: камера-доллі вздовж борта (rig keys aero-in→aero-out), `uFlowThrough` 0→1 (маріґолдовий підсвіт точок у каналах контрфорсів — регіон-маска в шейдері), 3 виноски (лінія росте scaleX + текст fade, кожна на своєму відрізку progress).
- [ ] **10.2** Чип `RIDE HEIGHT 4.7" → 2.8"` — B612, з'являється в кінці станції.
- [ ] **10.3** Verify: скраб туди-назад без стрибків; мобайл — pin коротший (150vh), виноски стеком; RM — статична розкладка з видимими виносками.
- [ ] **10.4** Commit `feat: aero station — camera dolly, buttress flow-through, callouts`.

### Task 11: ST-03 Power + ST-04 Velocity

**Files:** Create `src/sections/power.ts`, `src/sections/velocity.ts`, Modify `triggers.ts`, `sections.css`

- [ ] **11.1** Power: одометр-рол 647 (3 колонки цифр, translateY по scrub, snap на цілі), радіальний спалах — GL-спрайт за числом, інтенсивність = scroll velocity; чипи двигуна stagger-in; hover числа → CSS буст-ґейдж (прогрес-дуга).
- [ ] **11.2** Velocity (desktop): pin, трек 300vw xPercent-scrub; маркери 0–60 / ¼ mile / VMAX проїжджають; марки-стрічки зверху/знизу протилежних напрямків (CSS `animation`, `animation-play-state: paused` поки станція не активна); `setVelocity` підкручує CA до піку на VMAX. Mobile/RM: вертикальні картки без pin (вже зроблено в Task 4 лейаутом — просто не вмикати pin у цих контекстах).
- [ ] **11.3** Verify: 647 збирається і розбирається оборотно; горизонтальний скраб без «прилипання» на краях; марки не рухаються поза станцією (перф).
- [ ] **11.4** Commit `feat: power odometer + velocity horizontal strip`.

### Task 12: ST-05 Heritage + ST-06 Cockpit (лейаут-інтерактив)

**Files:** Create `src/sections/heritage.ts`, `src/sections/cockpit.ts`, Modify `triggers.ts`, `sections.css`

- [ ] **12.1** Heritage: тикер років 1966→2016 (int-лерп по scrub, B612 700); ліврея — SVG (gulf-поле, marigold-смуга, номер 9 display-шрифтом) з parallax-шарами; GL при вході: `uSceneLight` 0→1 (фон сцени світлішає до gulf, частинки темніють до gulf-deep — інверсія і в канвасі). Картки спецверсій: горизонтальний overflow-scroll ряд, tilt на pointermove + скло; клавіатурою — фокусабельні.
- [ ] **12.2** Cockpit: POV-рамка (CSS mask radial), список фактів (fixed seat / Gorilla Glass / DCT) reveal; перемикач режимів — розмітка `<fieldset>` з трьома `<button role="radio">` (доступний), поки що міняє ЛИШЕ локальний стан+класи (глобальне підключення — Task 13).
- [ ] **12.3** Verify: інверсія в heritage б'є (палітра flip і в GL, і в DOM); контраст gulf-deep на gulf ≥ 4.5:1; картки скролються тачем і колесом; радіо-перемикач працює з клавіатури.
- [ ] **12.4** Commit `feat: heritage gulf inversion + cockpit pov & mode switch ui`.

---

## M4 · Інтерактив

### Task 13: Drive modes — глобальний стан (TDD)

**Files:** Create `src/ui/modes.ts`, `src/tests/modes.test.ts`, Modify `cockpit.ts`, `stage.ts`, `tokens.css`

- [ ] **13.1** Тест першим:

```ts
import { modes } from '../ui/modes';
it('notifies subscribers once per change and honors unsubscribe', () => {
  const seen: string[] = [];
  const off = modes.on((m) => seen.push(m));
  modes.set('track');
  modes.set('track'); // дедуп
  off();
  modes.set('vmax');
  expect(seen).toEqual(['track']);
  expect(modes.current).toBe('vmax');
});
```

- [ ] **13.2** FAIL → реалізація (Set-підписники, дедуп однакового режиму) → PASS.
- [ ] **13.3** Підключення: `document.documentElement.dataset.mode` → CSS (`[data-mode="track"]`: акцентні токени → marigold, тах агресивніший; `[data-mode="vmax"]`: HUD-хром ховається, марки паузяться); GL-уніформи: track → `uModeDrop` (кузов сідає, камера дає dip 12px + shake 200ms), `uWing` 0→1; vmax → потік ламінарний (curl-амплітуда ↓), крило ховається. Звук-хук (thunk) — заглушка до Task 14. RM: без shake/dip, лише кольори+крило.
- [ ] **13.4** Verify: перемикання з cockpit міняє ВСЮ сторінку і GL; повернення в comfort повністю відкатує; стан підписаний текстом (не лише кольором).
- [ ] **13.5** Commit `feat: drive-mode global state (tested) wired to css+gl`.

### Task 14: Курсор-зонд + аудіо-синтез + Launch Control

**Files:** Create `src/ui/cursor.ts`, `src/ui/audio.ts`, `src/ui/eggs.ts`, Modify `main.ts`, `ui.css`, футер/хедер у `index.html`

- [ ] **14.1** Cursor: canvas-оверлей `--z-cursor`, точка + шлейф (масив останніх 24 позицій, лерп, gulf з fade); magnetic для `[data-magnetic]` (лерп до центру цілі ≤ 8px зсуву); `@media (pointer: coarse)` і RM — не ініціалізується, нативний курсор не ховати ніколи (`cursor: none` лише коли оверлей живий).
- [ ] **14.2** Audio: лениве створення AudioContext на перший toggle-клік; графи: engine (2 detuned saw 55/110Hz + lowpass 400Hz + brown noise, gain 0.05), whoosh (noise + bandpass sweep 200→2000Hz, 0.4s), thunk (sine 90→40Hz, 80ms). API: `audio.enable()/disable()/rev(r: 0..1)/whoosh()/thunk()`. Off за замовчуванням, стан у localStorage, тогли в хедері+футері (aria-pressed).
- [ ] **14.3** Eggs: hold Space (guard: не в input/button focus) → `rev()` ramp, тах у редлайн, GL-shake (амплітуда ≤ 6px); release → whoosh + `lenis.scrollTo(наступна станція)`. RM: тільки тах+звук, без shake. `preventDefault` на Space-скрол лише під час утримання.
- [ ] **14.4** Verify: курсор не лагає (окремий RAF, без layout thrash); звук вмикається лише кліком, переживає перезавантаження (localStorage), не грає до жесту; egg не заважає табу по формах.
- [ ] **14.5** Commit `feat: probe cursor, synth audio (opt-in), launch control egg`.

---

## M5 · Гарт

### Task 15: Reduced-motion + мобільний прохід

**Files:** Modify `triggers.ts`, `stage.ts`, `flowfield.ts`, `sections.css`

- [ ] **15.1** Пройти всі `gsap.matchMedia` контексти: RM — жодного pin, морф=1, flowfield статичний (один кадр), паралакс/idle вимкнені, марки static, канвас лишає статичний кадр авто (рендер on-demand замість RAF-петлі).
- [ ] **15.2** Mobile (<768): particles 50k→18k, flow 10k→4k, DPR ≤1.5, hero wordmark clamp-min перевірити на 360px, чипи переносяться, glass-панелі без tilt.
- [ ] **15.3** Verify: Chrome DevTools sensors RM on + 390px viewport — сторінка повна, читабельна, інтерактивна; консоль чиста.
- [ ] **15.4** Commit `feat: first-class reduced-motion + mobile pass`.

### Task 16: Перф-бюджети + QA + README

**Files:** Create `README.md`, Modify за знахідками

- [ ] **16.1** `npm run build`: JS ≤ 350KB gz (перевірити вивід rollup; якщо three тягне зайве — імпорти з `three/src` не робити, tree-shaking стандартний достатній; SplitText/ScrollTrigger — лише використані плагіни).
- [ ] **16.2** Runtime-перф: перф-панель під скролом ≥ 55fps на desktop; жодних алокацій у onFrame (перевірити повторюваний GC у Performance).
- [ ] **16.3** ДISPATCH browser-qa-tester: чеклист — усі 8 станцій рендеряться і скрабляться, режими перемикаються (+відкат), egg працює, звук opt-in, RM-режим повний, 390/768/1440 без переповнень, консоль без помилок. Виправити знахідки.
- [ ] **16.4** README: скріншот, стек, команди, атрибуції (Ashima noise MIT, шрифти OFL), дисклеймер unofficial tribute.
- [ ] **16.5** Фінальний комміт + тег `v1.0.0`.

---

## Self-review плану (виконано)

- Покриття спеки: ST-00→прелоадер(T8), ST-01→T9, ST-02→T10, ST-03/04→T11, ST-05/06→T12(+T13), ST-07→T4 (лейаут) + скло/tabular там же; тах→T5; курсор/звук/egg→T14; RM/mobile→T15; бюджети/QA→T16. Гепів нема.
- Відхилення від спеки (свідомі, з причин): B612 Mono замість Space Mono (reflex-reject); копірайт живе в index.html, `content.ts` — лише анімаційні константи (SEO/no-JS понад «єдине джерело»); авто процедурне одразу (plan A/fallback інвертовані — ліцензії/фрикція Sketchfab).
- Типи/сигнатури: `buildCarCloud`, `modes`, `mphFor`, `Stage.rig.goTo` — єдині в усіх тасках.
