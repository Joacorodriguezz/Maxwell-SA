'use client';
import { useEffect } from 'react';

/** La animación está siempre activada (`data-mov="si"` en <html>). */
export function Movimiento() {
  // Si el sistema pide menos movimiento, el navegador tampoco suaviza la rueda: la suavizamos acá.
  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let meta = 0, y = 0, id = 0, antes = 0;
    const parar = () => { cancelAnimationFrame(id); id = 0; };
    const paso = (t: number) => {
      const dt = Math.min(50, Math.max(1, t - antes)); antes = t;
      if (Math.abs(scrollY - y) > 2) return parar(); // Otra cosa movió la página: no pelear.
      y += (meta - y) * (1 - Math.exp(-dt / 95)); if (Math.abs(meta - y) < 0.5) y = meta;
      scrollTo({ top: y, behavior: 'instant' });
      id = y === meta ? 0 : requestAnimationFrame(paso);
    };
    const rueda = (ev: WheelEvent) => {
      // Zoom, desplazamiento lateral y panel táctil quedan como están.
      if (ev.ctrlKey || ev.shiftKey || ev.defaultPrevented || (ev.deltaMode === 0 && Math.abs(ev.deltaY) < 40)) return;
      ev.preventDefault();
      if (!id) { meta = y = scrollY; antes = performance.now(); id = requestAnimationFrame(paso); }
      const px = ev.deltaMode === 1 ? ev.deltaY * 33 : ev.deltaMode === 2 ? ev.deltaY * innerHeight : ev.deltaY;
      meta = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, meta + px));
    };
    addEventListener('wheel', rueda, { passive: false }); addEventListener('keydown', parar); addEventListener('pointerdown', parar);
    return () => { parar(); removeEventListener('wheel', rueda); removeEventListener('keydown', parar); removeEventListener('pointerdown', parar); };
  }, []);

  return null;
}
