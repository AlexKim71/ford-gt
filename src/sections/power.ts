import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Odometer roll: each digit column is a 0–9 strip spun a different number of
 *  turns, all landing on 647 as the section scrubs in. Default DOM state shows
 *  the target digits, so reduced-motion and no-JS read "647" untouched. */
export function initPower(mobile: boolean): void {
  const section = document.getElementById('st-power');
  if (!section) return;

  section.querySelectorAll<HTMLElement>('.odo__col').forEach((col, ci) => {
    const target = Number(col.dataset.digit ?? '0');
    const turns = ci + 1; // outer columns spin longer — slot-machine cadence
    const digits: number[] = [];
    for (let t = 0; t < turns; t++) for (let d = 0; d <= 9; d++) digits.push(d);
    for (let d = 0; d <= target; d++) digits.push(d);

    const strip = document.createElement('span');
    strip.className = 'odo__strip';
    strip.innerHTML = digits.map((d) => `<i>${d}</i>`).join('');
    col.replaceChildren(strip);

    const n = digits.length;
    gsap.fromTo(
      strip,
      { yPercent: 0 },
      {
        yPercent: -((n - 1) / n) * 100,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          end: mobile ? 'top 18%' : 'center 45%',
          scrub: 0.4,
        },
      },
    );
  });

  /* marigold pressure-wave behind the figure, driven by scroll velocity */
  const figure = section.querySelector<HTMLElement>('.power__figure');
  if (figure) {
    const toBurst = gsap.quickTo(figure, '--burst', { duration: 0.35, ease: 'power2.out' });
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate(self) {
        toBurst(Math.min(1, Math.abs(self.getVelocity()) / 2600));
      },
    });
  }

  gsap.from(section.querySelectorAll('.power__spec'), {
    opacity: 0,
    y: 14,
    duration: 0.5,
    ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 45%', toggleActions: 'play none none reverse' },
  });
}
