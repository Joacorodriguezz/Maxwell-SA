import type { CSSProperties } from 'react';
import { DISCIPLINAS, type Id } from './disciplinas';

/** Dibuja la planta. Cada grupo avanza según su variable CSS --p (0 = lápiz, 1 = construido). */
export function Planta({ modo = 'avance', solo }: { modo?: 'avance' | 'plano' | 'obra'; solo?: Id }) {
  // Lo de abajo del suelo y las estructuras van primero para que los equipos queden adelante.
  const base: Id[] = ['civil', 'electricidad', 'saneamiento', 'mecanica', 'procesos', 'instrumentacion'];
  const orden = solo ? [...base.filter(x => x !== solo), solo] : base;
  return (
    <g className={`planta planta--${modo}`}>
      {orden.map(id => {
        const g = DISCIPLINAS.find(x => x.id === id)!;
        return (
          <g key={id} data-g={id} className={solo && solo !== id ? 'fondo' : undefined}>
            {g.trazos.map((t, i) => {
              const cls = `${t.tubo ? 'tubo' : t.guion ? 'guion' : 'linea'} ${t.f ? `f-${t.f}` : 'f-no'}`;
              return (
                <g key={i} className={cls} style={{ '--i': i / g.trazos.length, '--w': t.w ?? 2 } as CSSProperties}>
                  {modo === 'avance' && <path className="lapiz" d={t.d} />}
                  <path className="tinta" d={t.d} pathLength={t.guion ? undefined : 1} />
                </g>
              );
            })}
            {g.globos?.map(([n, x, y]) => <text key={n} className="globo" x={x} y={y + 5} textAnchor="middle">{n}</text>)}
          </g>
        );
      })}
    </g>
  );
}
