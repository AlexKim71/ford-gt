import gsap from 'gsap';

/**
 * Shared photo entrance: every `figure.reveal` opens like a shutter as it
 * scrolls in — clip from the leading edge plus a settle from 1.06 scale.
 * The default DOM state is fully visible, so reduced-motion (which never
 * runs this) and headless renderers read the page complete.
 */
export function initReveals(): void {
  document.querySelectorAll<HTMLElement>('figure.reveal').forEach((fig) => {
    const img = fig.querySelector('img');
    if (!img) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: fig,
        start: 'top 86%',
        end: 'top 40%',
        scrub: 0.5,
      },
      defaults: { ease: 'none' },
    });

    tl.fromTo(
      fig,
      { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 0.7 },
      0,
    ).fromTo(img, { scale: 1.08, xPercent: -4 }, { scale: 1, xPercent: 0, duration: 1 }, 0);
  });
}
