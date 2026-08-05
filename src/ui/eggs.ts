import gsap from 'gsap';
import type Lenis from 'lenis';
import { prefersReducedMotion } from '../scroll/smooth';

const STATIONS = [
  '#st-hero',
  '#st-aero',
  '#st-power',
  '#st-velocity',
  '#st-heritage',
  '#st-cockpit',
  '#st-data',
];

function nextStation(): string | null {
  for (const sel of STATIONS) {
    const el = document.querySelector(sel);
    if (el && el.getBoundingClientRect().top > 40) return sel;
  }
  return null;
}

/** [Hold Space] — launch control: revs build, the frame trembles, release lets go. */
export function initEggs(lenis: Lenis | null): void {
  const tach = document.getElementById('tach');
  const frame = document.querySelector<HTMLElement>('main');
  const rev = { v: 0 };
  let tween: gsap.core.Tween | null = null;
  let holding = false;
  const rm = prefersReducedMotion();

  const isTypingTarget = () => {
    const el = document.activeElement;
    return (
      el instanceof HTMLElement &&
      (el.tagName === 'BUTTON' ||
        el.tagName === 'A' ||
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.isContentEditable)
    );
  };

  addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || holding || isTypingTarget()) return;
    e.preventDefault();
    holding = true;
    tach?.classList.add('is-rev');
    tween?.kill();
    tween = gsap.to(rev, {
      v: 1,
      duration: 1.6,
      ease: 'power2.in',
      onUpdate() {
        if (frame && !rm) {
          gsap.set(frame, {
            x: (Math.random() - 0.5) * 3 * rev.v,
            y: (Math.random() - 0.5) * 2 * rev.v,
          });
        }
      },
    });
  });

  addEventListener('keyup', (e) => {
    if (e.code !== 'Space' || !holding) return;
    holding = false;
    tach?.classList.remove('is-rev');
    tween?.kill();
    const launched = rev.v > 0.35;
    rev.v = 0;
    if (frame) gsap.set(frame, { x: 0, y: 0 });
    if (!launched) return;
    const next = nextStation();
    if (next) {
      if (lenis) lenis.scrollTo(next, { duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else document.querySelector(next)?.scrollIntoView({ behavior: 'auto' });
    }
  });
}
