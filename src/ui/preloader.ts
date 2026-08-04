import gsap from 'gsap';
import { NUM } from '../content';
import { prefersReducedMotion } from '../scroll/smooth';

/**
 * 0→216 mph calibration gate. Resolves when the page may reveal:
 * fonts + hero photo are in, min 900ms of theatre, hard cap 2.5s, click skips.
 */
export function runPreloader(heroReady: Promise<void>): Promise<void> {
  const el = document.getElementById('preloader');
  if (!el) return Promise.resolve();

  if (prefersReducedMotion()) {
    el.remove();
    return Promise.resolve();
  }

  const count = document.getElementById('preCount');
  const bar = document.getElementById('preBar');

  return new Promise<void>((resolve) => {
    let done = false;

    const state = { v: 0 };
    const tween = gsap.to(state, {
      v: NUM.vmax,
      duration: 1.5,
      ease: 'power2.in', // a launch, not a decay
      onUpdate() {
        if (count) count.textContent = String(Math.round(state.v));
        if (bar) bar.style.transform = `scaleX(${state.v / NUM.vmax})`;
      },
    });

    const finish = () => {
      if (done) return;
      done = true;
      tween.progress(1);
      gsap
        .timeline({
          onComplete() {
            el.remove();
            resolve();
          },
        })
        .to(el, { opacity: 0, duration: 0.45, ease: 'power2.out' });
    };

    const assets = Promise.all([document.fonts.ready, heroReady]);
    const minTime = new Promise((r) => setTimeout(r, 900));
    Promise.all([assets, minTime, new Promise((r) => tween.then(r))]).then(finish);
    setTimeout(finish, 2500); // hard cap — never hold the page hostage
    el.addEventListener('click', finish, { once: true });
  });
}
