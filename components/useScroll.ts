'use client';
import { useEffect, useRef, type RefObject } from 'react';

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (t: number) => { const x = limitar(t); return x * x * x * (x * (x * 6 - 15) + 10); };

/** Llama a `pintar` con el avance 0–1 del elemento. Lo sigue como un resorte sin rebote: arranca y frena de a poco (con `ritmo` más bajo, más inercia) aunque la rueda avance a saltos. */
export function useScroll(ref: RefObject<HTMLElement | null>, pintar: (p: number, quieto: boolean) => void, modo: 'fijo' | 'paso' = 'fijo', ritmo = modo === 'fijo' ? 0.0085 : 0.012) {
  const fn = useRef(pintar);
  useEffect(() => { fn.current = pintar; });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const quieto = () => document.documentElement.dataset.mov === 'no';
    let actual = -1, vel = 0, id = 0, antes = 0;
    const meta = () => {
      const b = el.getBoundingClientRect();
      return modo === 'fijo' ? limitar(-b.top / Math.max(1, b.height - innerHeight)) : limitar((innerHeight * 0.62 - b.top) / b.height);
    };
    const paso = (ahora: number) => {
      const m = meta(), dt = limitar(ahora - antes, 1, 50); antes = ahora;
      if (actual < 0 || quieto()) { actual = m; vel = 0; }
      else {
        // Resorte con amortiguación crítica, resuelto en forma exacta: no depende de los cuadros por segundo.
        const w = ritmo, d = actual - m, c = vel + w * d, ex = Math.exp(-w * dt);
        actual = m + (d + c * dt) * ex; vel = (vel - w * c * dt) * ex;
      }
      const listo = Math.abs(m - actual) < 0.00005 && Math.abs(vel) < 0.000001; if (listo) { actual = m; vel = 0; }
      fn.current(actual, quieto());
      id = listo ? 0 : requestAnimationFrame(paso);
    };
    const pedir = () => { if (!id) { antes = performance.now(); id = requestAnimationFrame(paso); } };
    const ro = new ResizeObserver(pedir); ro.observe(el);
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('movimiento', pedir); pedir();
    return () => { cancelAnimationFrame(id); ro.disconnect(); removeEventListener('scroll', pedir); removeEventListener('resize', pedir); removeEventListener('movimiento', pedir); };
  }, [ref, modo, ritmo]);
}
