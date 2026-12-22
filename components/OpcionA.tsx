'use client';
import { useRef, useState } from 'react';
import { DISCIPLINAS, TODO, type Caja } from './disciplinas';
import { Planta } from './Planta';
import { Titular } from './Titular';
import { limitar, suave, useScroll } from './useScroll';

const N = DISCIPLINAS.length, TRAMOS = N + 1.6;
type Encuadre = { s: number; x: number; y: number };

/** Opción A: la cámara recorre el plano y cada disciplina se construye con el scroll. */
export function OpcionA() {
  const zona = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), cam = useRef<SVGGElement>(null);
  const [cap, setCap] = useState(-1);

  useScroll(zona, (p, quieto) => {
    const g = cam.current, lienzo = svg.current; if (!g || !lienzo) return;
    const W = lienzo.clientWidth, H = lienzo.clientHeight, movil = W < 820;
    const encuadrar = ([x, y, w, h]: Caja, [tx, ty, tw, th]: Caja): Encuadre => {
      const s = Math.min((tw * W) / w, (th * H) / h);
      return { s, x: (tx + tw / 2) * W - (x + w / 2) * s, y: (ty + th / 2) * H - (y + h / 2) * s };
    };
    const inicio = encuadrar([80, 80, 860, 550], movil ? [0.04, 0.6, 1.25, 0.36] : [0.52, 0.17, 0.56, 0.75]);
    const cierre = encuadrar(TODO, movil ? [0.03, 0.3, 0.94, 0.4] : [0.05, 0.3, 0.9, 0.64]);
    const tomas = [inicio, ...DISCIPLINAS.map(d => encuadrar(d.caja, movil ? [0.06, 0.13, 0.88, 0.38] : [0.47, 0.16, 0.48, 0.68])), cierre];
    const t = p * TRAMOS, k = Math.min(N, Math.floor(t)), a = tomas[k], b = tomas[k + 1];
    const e = quieto ? 1 : suave((t - k) / 0.5), s = a.s * (b.s / a.s) ** e;
    // El punto fijo entre dos encuadres mantiene el zoom sin saltos.
    const q = Math.abs(b.s - a.s) < 1e-4 ? e : (s - a.s) / (b.s - a.s);
    g.setAttribute('transform', `translate(${a.x + (b.x - a.x) * q} ${a.y + (b.y - a.y) * q}) scale(${s})`);
    DISCIPLINAS.forEach((d, i) => {
      const av = quieto ? (t >= i ? 1 : 0) : limitar((t - i - 0.22) / 0.62);
      g.querySelector<SVGGElement>(`[data-g=${d.id}]`)?.style.setProperty('--p', av.toFixed(4));
    });
    setCap(t < 0.18 ? -1 : t >= N + 0.12 ? N : Math.min(N - 1, Math.floor(t)));
  });

  const ir = (i: number) => {
    const z = zona.current; if (!z) return;
    const largo = z.offsetHeight - innerHeight;
    scrollTo({ top: z.offsetTop + (largo * (i + 0.88)) / TRAMOS, behavior: 'smooth' });
  };

  return (
    <section ref={zona} className="a-zona" id="servicios" data-cap={cap < 0 ? 'inicio' : cap === N ? 'cierre' : 'disciplina'}>
      <div className="a-escena">
        <svg ref={svg} className="a-lienzo" aria-hidden="true"><g ref={cam}><Planta /></g></svg>
        <div className="a-panel" aria-hidden="true" />
        <div className="a-titular" inert={cap >= 0}><Titular /></div>
        <ol className="a-textos">
          {DISCIPLINAS.map((d, i) => (
            <li key={d.id} data-on={cap === i || undefined}><h2>{d.nombre}</h2><p>{d.texto}</p></li>
          ))}
        </ol>
        <nav className="a-indice" aria-label="Disciplinas">
          {DISCIPLINAS.map((d, i) => <button key={d.id} onClick={() => ir(i)} aria-current={cap === i ? 'step' : undefined}><span>{d.nombre}</span></button>)}
        </nav>
        <p className="a-cierre">Seis disciplinas, un solo proyecto.</p>
      </div>
    </section>
  );
}
