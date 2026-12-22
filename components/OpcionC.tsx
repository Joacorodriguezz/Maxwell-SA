'use client';
import { useRef } from 'react';
import { DISCIPLINAS, TODO } from './disciplinas';
import { Planta } from './Planta';
import { Titular } from './Titular';
import { limitar, suave, useScroll } from './useScroll';

const TAN = 0.4245; // 1 / tan(67°)

/** Opción C: el corte a 67° de la marca convierte el plano en obra. */
export function OpcionC() {
  const zona = useRef<HTMLElement>(null), obra = useRef<HTMLDivElement>(null), filo = useRef<HTMLDivElement>(null);
  useScroll(zona, (p, quieto) => {
    const z = zona.current, o = obra.current; if (!z || !o || !filo.current) return;
    const W = o.clientWidth, H = o.clientHeight, ancho = H * TAN;
    const e = quieto ? (p > 0.3 ? 1 : 0) : suave(limitar((p - 0.1) / 0.72));
    const x = (W + ancho) * e; // borde superior del corte
    o.style.clipPath = `polygon(0 0, ${x}px 0, ${x - ancho}px 100%, 0 100%)`;
    filo.current.style.transform = `translateX(${x - ancho / 2}px) skewX(-23deg)`;
    // Empieza chica a la derecha del titular y se acerca; en celular recorre la planta de punta a punta.
    z.style.setProperty('--cam', W < 820 ? `translateX(${-1.4 * W * e}px)` : `scale(${0.64 + 0.36 * suave(limitar(p / 0.5))})`);
    z.style.setProperty('--txt', String(1 - limitar(p / 0.16)));
    z.style.setProperty('--fin', String(limitar((p - 0.8) / 0.1)));
    z.dataset.fase = p > 0.12 ? 'corte' : 'inicio';
  });
  const vista = `${TODO[0] - 20} -170 ${TODO[2] + 40} 830`;
  return (
    <>
    <section ref={zona} className="c-zona" id="servicios" data-fase="inicio">
      <div className="c-escena">
        <div className="c-capa c-plano"><svg viewBox={vista} preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Planta modo="plano" /></svg></div>
        <div ref={obra} className="c-capa c-obra"><svg viewBox={vista} preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Planta modo="obra" /></svg></div>
        <div ref={filo} className="c-filo" aria-hidden="true" />
        <div className="c-titular"><Titular /></div>
        <p className="c-cierre">Lo que dibujamos, se construye.</p>
      </div>
    </section>
      <ul className="c-lista">
        {DISCIPLINAS.map(d => <li key={d.id}><h2>{d.nombre}</h2><p>{d.texto}</p></li>)}
      </ul>
    </>
  );
}
