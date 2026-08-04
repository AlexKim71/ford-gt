import gsap from 'gsap';

/** Measurement callouts land one by one as the station settles;
 *  the photos open via the shared reveal pass. */
export function initAero(_mobile: boolean): void {
  const section = document.getElementById('st-aero');
  if (!section) return;

  const callouts = section.querySelectorAll<HTMLElement>('.callout');
  const chip = section.querySelector<HTMLElement>('.datachip');

  callouts.forEach((el, i) => {
    const rule = el.querySelector('.callout__rule');
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'top 82%',
        toggleActions: 'play none none reverse',
      },
      defaults: { ease: 'power2.out' },
      delay: i * 0.06,
    });
    if (rule) tl.from(rule, { scaleX: 0, transformOrigin: 'left center', duration: 0.5 }, 0);
    tl.from(el, { opacity: 0, y: 26, duration: 0.55 }, 0.06);
  });

  if (chip) {
    gsap.from(chip, {
      opacity: 0,
      y: 16,
      duration: 0.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: chip, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  }
}
