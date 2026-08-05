import gsap from 'gsap';
import { prefersReducedMotion } from '../scroll/smooth';

/**
 * Wind-tunnel streak layer over the hero photo. Plain 2D canvas — a hundred
 * short line segments per frame, no WebGL, no allocation churn. Streaks ride
 * left→right; scroll velocity (0..1 via setVelocity) stretches and brightens
 * them, so the tunnel audibly "runs" when the page accelerates.
 */
export interface WindLayer {
  setVelocity(v: number): void;
}

interface Streak {
  x: number;
  y: number;
  /** base speed px/s at velocity 0 */
  speed: number;
  /** 0..1 — probe streaks tint red */
  probe: boolean;
  len: number;
  alpha: number;
}

const COUNT = 90;

export function initWind(canvas: HTMLCanvasElement | null): WindLayer {
  if (!canvas || prefersReducedMotion()) return { setVelocity() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setVelocity() {} };

  const host = canvas.parentElement ?? document.body;
  const dpr = Math.min(devicePixelRatio || 1, 1.5); // weak-GPU budget: cap the pixels

  let w = 0;
  let h = 0;
  const resize = () => {
    w = host.clientWidth;
    h = host.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resize, { passive: true });
  resize();

  const rnd = Math.random;
  const streaks: Streak[] = Array.from({ length: COUNT }, () => ({
    x: rnd() * w,
    y: rnd() * h,
    speed: 90 + rnd() * 160,
    probe: rnd() < 0.06,
    len: 30 + rnd() * 90,
    alpha: 0.05 + rnd() * 0.16,
  }));

  let velocity = 0; // eased externally via gsap in setVelocity
  const vState = { v: 0 };

  // only spend frames while the hero is actually on screen
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 }).observe(host);

  /* air is silver in the tunnel; the probe streaks pick up the car's red */
  const air = 'rgba(237, 234, 228,';
  const scarlet = 'rgba(242, 58, 36,';

  gsap.ticker.add((_t, deltaMs) => {
    if (!visible || document.hidden) return;
    const dt = Math.min(deltaMs, 64) / 1000;
    velocity = vState.v;

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';

    const boost = 1 + velocity * 9; // scroll turns the fans up
    for (const s of streaks) {
      s.x += s.speed * boost * dt;
      const len = s.len * (0.6 + velocity * 2.4);
      if (s.x - len > w) {
        s.x = -len - rnd() * 80;
        s.y = rnd() * h;
      }
      const a = s.alpha * (0.7 + velocity * 1.6);
      ctx.strokeStyle = `${s.probe ? scarlet : air}${Math.min(a, 0.5)})`;
      ctx.lineWidth = s.probe ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(s.x - len, s.y);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
  });

  return {
    setVelocity(v: number) {
      gsap.to(vState, {
        v: Math.min(1, Math.max(0, v)),
        duration: 0.4,
        ease: 'power2.out',
        overwrite: true,
      });
    },
  };
}
