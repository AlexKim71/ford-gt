import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { modes, type DriveMode } from '../ui/modes';
import { MODE_NOTES } from '../content';

/** POV framing + facts reveal + the mode switch UI. Page-wide reactions to a
 *  mode change state subscribes in main.ts. */
export function initCockpit(_mobile: boolean): void {
  const section = document.getElementById('st-cockpit');
  if (!section) return;

  /* ---- drive-mode radio group ---- */
  const buttons = [...section.querySelectorAll<HTMLElement>('.modes__btn')];
  const note = document.getElementById('modeNote');

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mode as DriveMode | undefined;
      if (m) modes.set(m);
    });
  }

  modes.on((m) => {
    for (const btn of buttons) {
      btn.setAttribute('aria-checked', String(btn.dataset.mode === m));
    }
    if (note) note.textContent = MODE_NOTES[m];
  });

  ScrollTrigger.create({
    trigger: section,
    start: 'top 60%',
    end: 'bottom 40%',
    onToggle(self) {
      section.classList.toggle('is-pov', self.isActive);
    },
  });

  gsap.from(section.querySelectorAll('.cp__facts li'), {
    opacity: 0,
    x: -18,
    stagger: 0.1,
    duration: 0.55,
    ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 55%', toggleActions: 'play none none reverse' },
  });

  gsap.from(section.querySelector('.modes'), {
    opacity: 0,
    y: 20,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 45%', toggleActions: 'play none none reverse' },
  });
}
