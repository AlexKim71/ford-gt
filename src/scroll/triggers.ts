import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { initHero } from '../sections/hero';
import { initAero } from '../sections/aero';
import { initPower } from '../sections/power';
import { initVelocity } from '../sections/velocity';
import { initHeritage } from '../sections/heritage';
import { initCockpit } from '../sections/cockpit';
import { initData } from '../sections/data';
import { initReveals } from '../sections/reveals';

/**
 * All scroll choreography lives behind gsap.matchMedia:
 * - full ride on fine pointers without reduced motion
 * - shorter distances on mobile
 * - nothing at all for reduced motion (content is complete by default)
 */
export function initTriggers(lenis: Lenis | null): void {
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      desktop: '(min-width: 769px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 768px) and (prefers-reduced-motion: no-preference)',
    },
    (mmCtx) => {
      const mobile = Boolean(mmCtx.conditions?.mobile);

      initReveals();
      initHero(mobile);
      initAero(mobile);
      initPower(mobile);
      initVelocity(mobile);
      initHeritage(mobile);
      initCockpit(mobile);
      initData(mobile);

      return () => {
        // matchMedia reverts triggers/tweens it created
      };
    },
  );
}
