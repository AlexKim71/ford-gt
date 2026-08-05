import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NUM } from '../content';

/** Gulf inversion: the year ticker scrubs 1966→2016, era columns settle,
 *  logbook rows surface in order. */
export function initHeritage(mobile: boolean): void {
  const section = document.getElementById('st-heritage');
  if (!section) return;

  /* ---- year ticker ---- */
  const year = document.getElementById('herYear');
  if (year) {
    const state = { y: NUM.yearFrom };
    gsap.to(state, {
      y: NUM.yearTo,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top 85%',
        end: mobile ? 'top 20%' : 'center center',
        scrub: 0.4,
      },
      onUpdate() {
        year.textContent = String(Math.round(state.y));
      },
    });
  }

  /* ---- era columns settle in ---- */
  gsap.from(section.querySelectorAll('.her__era'), {
    opacity: 0,
    y: 26,
    stagger: 0.12,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.her__split',
      start: 'top 75%',
      toggleActions: 'play none none reverse',
    },
  });

  /* ---- logbook rows write themselves in ---- */
  const rows = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.edition'));
  ScrollTrigger.batch(rows, {
    start: 'top 90%',
    onEnter: (batch) =>
      gsap.from(batch, { opacity: 0, x: -14, stagger: 0.06, duration: 0.45, ease: 'power2.out' }),
    once: true,
  });
}
