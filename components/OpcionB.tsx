'use client';
import { useEffect, useRef, useState } from 'react';
import { DISCIPLINAS } from './disciplinas';
import { Planta } from './Planta';
import { Titular } from './Titular';
import { limitar, useScroll } from './useScroll';

/** Opción B: una cañería baja por la página y conecta las disciplinas. */
export function OpcionB() {
  const zona = useRef<HTMLDivElement>(null), flujo = useRef<SVGPathElement>(null), punta = useRef<SVGCircleElement>(null);
  const [tubo, setTubo] = useState({ d: '', w: 0, h: 0, bridas: [] as [number, number][] });

  useEffect(() => {
    const z = zona.current; if (!z) return;
    const trazar = () => {
      const w = z.clientWidth, h = z.clientHeight, movil = w < 820;
      const filas = [...z.querySelectorAll<HTMLElement>('.b-fila')];
      const q = movil ? 0 : 34, izq = movil ? 22 : w * 0.5 - Math.min(620, w * 0.45), der = w - izq;
      let x = movil ? 22 : der, d = `M${x} 0`; const bridas: [number, number][] = [];
      filas.forEach((f, i) => {
        const medio = f.offsetTop + f.offsetHeight / 2; bridas.push([x, medio]);
        if (movil || i === filas.length - 1) return;
        const y = f.offsetTop + f.offsetHeight, sig = x === der ? izq : der, s = Math.sign(sig - x);
        d += `V${y - q}Q${x} ${y} ${x + s * q} ${y}H${sig - s * q}Q${sig} ${y} ${sig} ${y + q}`; x = sig;
      });
      setTubo({ d: d + `V${h}`, w, h, bridas });
    };
    const ro = new ResizeObserver(trazar); ro.observe(z); return () => ro.disconnect();
  }, []);

  useEffect(() => { dispatchEvent(new Event('scroll')); }, [tubo]);

  useScroll(zona, (p, quieto) => {
    const z = zona.current, f = flujo.current; if (!z || !f || !tubo.d) return;
    // Busca el punto del caño que está a la altura de la lectura.
    const L = f.getTotalLength(), y = p * z.clientHeight; let a = 0, b = L;
    for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (f.getPointAtLength(m).y < y) a = m; else b = m; }
    const largo = quieto ? L : a, pt = f.getPointAtLength(largo);
    f.style.strokeDasharray = `${largo} ${L}`;
    if (punta.current) punta.current.style.opacity = p > 0 ? '1' : '0';
    punta.current?.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    z.querySelectorAll<HTMLElement>('.b-fila').forEach(e => {
      const av = quieto ? 1 : limitar((y - e.offsetTop - e.offsetHeight * 0.08) / (e.offsetHeight * 0.5));
      e.style.setProperty('--p', av.toFixed(4));
    });
  }, 'paso');

  return (
    <>
      <section className="b-inicio"><Titular />
        <svg className="b-tanque" viewBox="0 0 400 440" aria-hidden="true">
          <path className="b-cano" d="M300 340H355Q389 340 389 374V440" /><path className="b-alma" d="M300 340H355Q389 340 389 374V440" />
          <path d="M20 90Q160 10 300 90V400H20Z" fill="#fff" /><path d="M20 190H300V400H20Z" fill="var(--orange-500)" />
          <path d="M20 90Q160 10 300 90V400H20ZM20 190H300M20 295H300" fill="none" stroke="var(--navy-900)" strokeWidth="3" />
          <path d="M4 400H316V418H4ZM300 322H312V358H300Z" fill="var(--navy-900)" />
        </svg>
        <div className="b-boca" aria-hidden="true" />
      </section>
      <section ref={zona} className="b-zona" id="servicios">
        <svg className="b-tubo" width={tubo.w} height={tubo.h} aria-hidden="true">
          <path className="b-cano" d={tubo.d} /><path className="b-alma" d={tubo.d} /><path ref={flujo} className="b-flujo" d={tubo.d} />
          {tubo.bridas.map(([x, y], i) => <path key={i} className="b-brida" d={`M${x - 17} ${y - 9}h34v7h-34zM${x - 17} ${y + 2}h34v7h-34z`} />)}
          <circle ref={punta} className="b-punta" r="6" />
        </svg>
        {DISCIPLINAS.map(d => {
          const [x, y, w, h] = d.caja;
          return (
            <article key={d.id} className="b-fila">
              <div className="b-texto"><h2>{d.nombre}</h2><p>{d.texto}</p></div>
              <svg className="b-dibujo" viewBox={`${x - 15} ${y - 15} ${w + 30} ${h + 30}`} aria-hidden="true"><clipPath id={`c-${d.id}`}><rect x={x - 15} y={y - 15} width={w + 30} height={h + 30} /></clipPath><g clipPath={`url(#c-${d.id})`}><Planta solo={d.id} /></g></svg>
            </article>
          );
        })}
      </section>
    </>
  );
}
