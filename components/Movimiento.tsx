'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { CLAVE, REDUCIDO } from './guion';

const avisar = () => dispatchEvent(new Event('movimiento'));
const suscribir = (f: () => void) => {
  const mq = matchMedia(REDUCIDO);
  const sistema = () => { let m = null; try { m = localStorage.getItem(CLAVE); } catch {} if (!m) document.documentElement.dataset.mov = mq.matches ? 'no' : 'si'; avisar(); };
  addEventListener('movimiento', f); mq.addEventListener('change', sistema);
  return () => { removeEventListener('movimiento', f); mq.removeEventListener('change', sistema); };
};
const estado = () => `${document.documentElement.dataset.mov}${matchMedia(REDUCIDO).matches ? '-reducido' : ''}`;

/** Botón para activar la animación. Solo aparece si el sistema pide menos movimiento. */
export function Movimiento() {
  const e = useSyncExternalStore(suscribir, estado, () => 'si'), activo = e.startsWith('si'), reducido = e.endsWith('reducido');

  // Con ese ajuste, el navegador tampoco suaviza la rueda: si la persona eligió ver la animación, la suavizamos acá.
  useEffect(() => {
    if (!activo || !reducido) return;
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
  }, [activo, reducido]);

  if (!reducido) return null;
  const cambiar = () => {
    const m = activo ? 'no' : 'si'; document.documentElement.dataset.mov = m;
    try { localStorage.setItem(CLAVE, m); } catch {}
    avisar();
  };
  return <button className="movimiento" onClick={cambiar}>{activo ? 'Quitar animación' : 'Ver con animación'}</button>;
}
