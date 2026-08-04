import Lenis from 'lenis';
import gsap from 'gsap';

export interface SmoothScroll {
  /** null when prefers-reduced-motion — native scroll drives the page */
  lenis: Lenis | null;
  onProgress(cb: (p: number) => void): void;
}

export const prefersReducedMotion = (): boolean =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initSmoothScroll(): SmoothScroll {
  const cbs: Array<(p: number) => void> = [];

  const emit = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    for (const cb of cbs) cb(p);
  };

  let lenis: Lenis | null = null;

  if (!prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.09 });
    // single RAF for the whole app: lenis rides the gsap ticker
    gsap.ticker.add((time) => lenis!.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', emit);
  } else {
    addEventListener('scroll', emit, { passive: true });
  }

  addEventListener('resize', emit, { passive: true });
  queueMicrotask(emit);

  return {
    lenis,
    onProgress(cb) {
      cbs.push(cb);
      emit();
    },
  };
}
