import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Entrance rise + photo condense, mouse parallax on the car, scroll-out dim.
 *  The reveal plays only after the preloader (base state is visible; we snap
 *  to hidden right before animating). */
export function initHero(mobile: boolean): void {
  const section = document.getElementById('st-hero');
  if (!section) return;

  const photo = section.querySelector<HTMLElement>('.hero__photo');
  const img = section.querySelector<HTMLElement>('.hero__photo img');
  const lines = section.querySelectorAll<HTMLElement>('.hero__line');
  const chrome = section.querySelectorAll<HTMLElement>('.hero__sub, .hero__cue');

  /* ---- entrance (fired by main.ts once the preloader resolves) ---- */
  section.addEventListener(
    'ffgt:reveal',
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      if (img) {
        tl.fromTo(
          img,
          { scale: 1.14, filter: 'blur(14px) brightness(0.4)' },
          { scale: 1, filter: 'blur(0px) brightness(1)', duration: 1.8 },
          0,
        );
      }
      tl.from(lines, { yPercent: 112, duration: 1.1, stagger: 0.09 }, 0.25);
      tl.from(chrome, { opacity: 0, y: 14, duration: 0.7, stagger: 0.08 }, 0.6);
    },
    { once: true },
  );

  /* ---- scroll cue nudge ---- */
  const arrow = section.querySelector('.hero__cue-arrow');
  if (arrow) {
    gsap.to(arrow, { y: 5, repeat: -1, yoyo: true, duration: 0.7, ease: 'power1.inOut' });
  }

  /* ---- leaving the hero: photo sinks and dims under the next station ---- */
  if (photo) {
    gsap.to(photo, {
      yPercent: 18,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.4,
      },
    });
  }

  if (mobile || !img) return;

  /* ---- mouse parallax (desktop only): the car leans against the pointer ---- */
  const px = gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power2.out' });
  const py = gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power2.out' });
  let parallaxOn = true;

  addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (!parallaxOn) return;
      px(((e.clientX / innerWidth) * 2 - 1) * -14);
      py((0.5 - e.clientY / innerHeight) * -8);
    },
    { passive: true },
  );

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom 40%',
    onLeave: () => {
      parallaxOn = false;
      px(0);
      py(0);
    },
    onEnterBack: () => {
      parallaxOn = true;
    },
  });
}
