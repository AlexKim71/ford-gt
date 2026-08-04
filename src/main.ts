import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/ui.css';

import { initSmoothScroll, prefersReducedMotion } from './scroll/smooth';
import { initTach } from './ui/tach';
import { runPreloader } from './ui/preloader';
import { initTriggers } from './scroll/triggers';
import { initWind } from './fx/wind';
import { modes } from './ui/modes';
import { initCursor } from './ui/cursor';
import { initEggs } from './ui/eggs';

document.documentElement.classList.add('js');

const scroll = initSmoothScroll();
const setTach = initTach();

/* ---- wind-tunnel streaks over the hero photo (2D canvas, one draw pass) ---- */
const wind = initWind(document.getElementById('heroWind') as HTMLCanvasElement | null);

// dev-only QA handle (scrollIntoView fights Lenis; tests use lenis.scrollTo)
if (import.meta.env.DEV) {
  Object.assign(window, { __ffgt: { lenis: scroll.lenis } });
}

/* ---- scroll choreography ---- */
initTriggers(scroll.lenis);

/* ---- drive modes: one store, the whole page reacts ---- */
modes.on((m) => {
  document.documentElement.dataset.mode = m;
});

/* ---- interactive chrome ---- */
initCursor();
initEggs(scroll.lenis);

/* ---- boot: calibrate against the hero photo, then reveal ---- */
function heroReady(): Promise<void> {
  const img = document.querySelector<HTMLImageElement>('.hero__photo img');
  if (!img) return Promise.resolve();
  return img.decode().catch(() => {});
}

runPreloader(heroReady()).then(() => {
  document.getElementById('st-hero')?.dispatchEvent(new Event('ffgt:reveal'));
});

/* ---- fixed chrome flips while the gulf (light) station passes under it ---- */
const heritage = document.getElementById('st-heritage');
const hud = document.getElementById('hud');
const tach = document.getElementById('tach');

function updateInversion(): void {
  if (!heritage) return;
  const r = heritage.getBoundingClientRect();
  hud?.classList.toggle('is-inverted', r.top < 72 && r.bottom > 0);
  tach?.classList.toggle('is-inverted', r.top < innerHeight - 12 && r.bottom > innerHeight - 64);
}

/* ---- station readout in the tach: the tunnel's current segment ---- */
const stationEl = document.getElementById('tachStation');
const stations = [...document.querySelectorAll<HTMLElement>('[data-station]')];
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.hud__nav a[href^="#"]')];

function updateStation(): void {
  if (!stationEl) return;
  const probe = innerHeight * 0.5;
  let label = stations[0]?.dataset.station ?? '';
  let activeId = stations[0]?.id ?? '';
  for (const s of stations) {
    if (s.getBoundingClientRect().top <= probe) {
      label = s.dataset.station ?? label;
      activeId = s.id;
    }
  }
  if (stationEl.textContent !== label) stationEl.textContent = label;
  for (const link of navLinks) {
    const isActive = link.hash === `#${activeId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

/* ---- scroll wiring: tach, inversion, wind velocity ---- */
let lastP = 0;
let lastT = performance.now();

scroll.onProgress((p) => {
  setTach(p);
  updateInversion();
  updateStation();

  const now = performance.now();
  const dt = Math.max(now - lastT, 1) / 1000;
  if (!prefersReducedMotion()) {
    wind.setVelocity(Math.min(1, (Math.abs(p - lastP) / dt) * 2.2));
  }
  lastP = p;
  lastT = now;
});
