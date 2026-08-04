import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Pit wall: spec rows surface in reading order. */
export function initData(_mobile: boolean): void {
  const section = document.getElementById('st-data');
  if (!section) return;

  const cells = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.data__cell'));
  ScrollTrigger.batch(cells, {
    start: 'top 88%',
    onEnter: (batch) =>
      gsap.from(batch, { opacity: 0, y: 18, stagger: 0.05, duration: 0.5, ease: 'power2.out' }),
    once: true,
  });
}
