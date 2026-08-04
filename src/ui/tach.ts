import { NUM } from '../content';

/** Scroll progress (0..1, unclamped ok) → mph readout. Pure, tested. */
export function mphFor(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return Math.round(p * NUM.vmax);
}

/** Wires the fixed tach bar. Returns a setter fed by the scroll driver. */
export function initTach(): (progress: number) => void {
  const needle = document.getElementById('tachNeedle');
  const read = document.getElementById('tachMph');
  if (!needle || !read) return () => {};

  let shown = -1;
  return (progress: number) => {
    const p = Math.min(1, Math.max(0, progress));
    needle.style.left = `${p * 100}%`;
    const mph = mphFor(p);
    if (mph !== shown) {
      shown = mph;
      read.textContent = String(mph);
    }
  };
}
