import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Desktop: pinned horizontal strip — mile markers fly past over the Sebring
 *  blur, marquees run. Mobile keeps the native horizontal scroller. */
export function initVelocity(mobile: boolean): void {
  const section = document.getElementById('st-velocity');
  if (!section) return;

  const viewport = section.querySelector<HTMLElement>('.vel__viewport');
  const track = section.querySelector<HTMLElement>('.vel__track');
  const photo = section.querySelector<HTMLElement>('.vel__photo img');

  const onToggle = (self: ScrollTrigger) => {
    section.classList.toggle('is-active', self.isActive);
  };

  /* the blur photo creeps forward while the station holds — the road keeps moving */
  if (photo) {
    gsap.fromTo(
      photo,
      { scale: 1.12, xPercent: 3 },
      {
        scale: 1,
        xPercent: -3,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
      },
    );
  }

  if (mobile || !viewport || !track) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      end: 'bottom 30%',
      onToggle,
    });
    return;
  }

  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.5,
      invalidateOnRefresh: true,
      onToggle,
    },
  });
}
