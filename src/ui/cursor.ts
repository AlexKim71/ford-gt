import gsap from 'gsap';
import { prefersReducedMotion } from '../scroll/smooth';

/** Smoke-probe cursor: a dot with a fading trail, magnetic near [data-magnetic].
 *  Fine pointers only; the native cursor is hidden only while this is alive. */
export function initCursor(): void {
  if (!matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  document.documentElement.classList.add('has-cursor');

  const dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resize, { passive: true });
  resize();

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const head = { x: mouse.x, y: mouse.y };
  const trail: Array<{ x: number; y: number }> = [];
  const TRAIL = 22;

  let magnet: HTMLElement | null = null;
  let seen = false;

  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      seen = true;
      const el = (e.target as Element | null)?.closest?.('[data-magnetic]');
      magnet = el instanceof HTMLElement ? el : null;
    },
    { passive: true },
  );

  const smoke = 'rgba(237, 234, 228,';
  const scarlet = 'rgba(242, 58, 36,';

  gsap.ticker.add(() => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!seen) return;

    let tx = mouse.x;
    let ty = mouse.y;
    if (magnet) {
      const r = magnet.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      tx = mouse.x + Math.max(-8, Math.min(8, (cx - mouse.x) * 0.35));
      ty = mouse.y + Math.max(-8, Math.min(8, (cy - mouse.y) * 0.35));
    }

    head.x += (tx - head.x) * 0.32;
    head.y += (ty - head.y) * 0.32;
    trail.push({ x: head.x, y: head.y });
    if (trail.length > TRAIL) trail.shift();

    for (let i = 1; i < trail.length; i++) {
      const a = (i / trail.length) * 0.4;
      ctx.strokeStyle = `${smoke}${a})`;
      ctx.lineWidth = 1 + (i / trail.length) * 1.4;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }

    ctx.fillStyle = magnet ? `${scarlet}0.95)` : `${smoke}0.95)`;
    ctx.beginPath();
    ctx.arc(head.x, head.y, magnet ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();
  });
}
