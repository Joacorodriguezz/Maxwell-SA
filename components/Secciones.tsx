'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DEPARTAMENTOS, RUBROS, TRABAJOS } from './contenido';
import { Lamina, tieneLamina } from './Laminas';
import { Obra } from './Obra';
import { limitar, suave, useScroll } from './useScroll';

/** Una frase que se va leyendo con el scroll, palabra por palabra. */
export function Frase({ texto }: { texto: string }) {
  const ref = useRef<HTMLParagraphElement>(null), palabras = texto.split(' ');
  useScroll(ref, (p, quieto) => {
    ref.current?.querySelectorAll('span').forEach((s, i, l) => { s.style.opacity = quieto ? '1' : (0.18 + 0.82 * limitar(p * 1.15 * l.length - i)).toFixed(3); });
  }, 'paso');
  return <p ref={ref} className="frase">{palabras.map((w, i) => <span key={i}>{w} </span>)}</p>;
}

/** El dibujo queda fijo y la cámara va al departamento que se está leyendo. */
export function Departamentos() {
  const lista = useRef<HTMLDivElement>(null), dibujo = useRef<HTMLDivElement>(null), [on, setOn] = useState(0), previos = useRef<Record<string, number>>({});
  // El avance de cada lámina sale del scroll, ya suavizado, dentro de su propio texto.
  useScroll(lista, (p, quieto) => {
    const l = lista.current; if (!l) return;
    dibujo.current?.querySelectorAll<HTMLElement>('.lam-marco').forEach(m => {
      const a = l.querySelector<HTMLElement>(`#${m.dataset.de}`)!, q = quieto ? 1 : limitar((p * l.offsetHeight - (a.offsetTop - l.offsetTop) + innerHeight * 0.12) / (a.offsetHeight * 0.8));
      if (previos.current[a.id] === q) return; previos.current[a.id] = q;
      m.style.setProperty('--a', limitar(q / 0.42).toFixed(4));
      const x = -340 + 2360 * suave((q - 0.4) / 0.34); m.querySelector('.lam-corte')!.setAttribute('transform', `translate(${x} 0)`); m.querySelector('.lam-filo')!.setAttribute('transform', `translate(${x} 0)`);
      m.dataset.viva = String(q > 0.72);
    });
  }, 'paso');
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: '-45% 0px -50% 0px' });
    lista.current?.querySelectorAll('article').forEach(a => io.observe(a)); return () => io.disconnect();
  }, []);
  const [x, y, w] = DEPARTAMENTOS[on].caja, s = 800 / w;
  return (
    <section className="deps" id="servicios" aria-labelledby="t-deps">
      <h2 id="t-deps">Seis departamentos que trabajan sobre el mismo plano</h2>
      <div className="deps-cuerpo">
        <div ref={dibujo} className="deps-dibujo" aria-hidden="true"><svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><g className="deps-cam" style={{ transform: `translate(${-x * s}px, ${-y * s}px) scale(${s})` } as CSSProperties}><Obra capa="marcha" /></g></svg>{DEPARTAMENTOS.map(d => tieneLamina(d.id) && <div key={d.id} className="lam-marco" data-de={d.id} data-on={DEPARTAMENTOS[on].id === d.id || undefined}><Lamina id={d.id} /></div>)}</div>
        <div ref={lista}>
          {DEPARTAMENTOS.map((d, i) => (
            <article key={d.id} id={d.id} data-i={i} data-on={on === i || undefined} data-larga={tieneLamina(d.id) || undefined}><div><h3>{d.nombre}</h3><p>{d.texto}</p><ul>{d.items.map(t => <li key={t}>{t}</li>)}</ul></div></article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ListaTrabajos() {
  const [f, setF] = useState<string>('Todos'), ver = TRABAJOS.filter(t => f === 'Todos' || t[0] === f);
  const [todo, setTodo] = useState(false);
  return (
    <div className="lista-tr">
      <div className="filtros" role="group" aria-label="Filtrar por especialidad">
        {['Todos', ...RUBROS].map(r => <button key={r} aria-pressed={f === r} onClick={() => { setF(r); setTodo(false); }}>{r}</button>)}
      </div>
      <p className="solo-lector" role="status">{ver.length} trabajos</p>
      <ul>{ver.slice(0, todo ? undefined : 6).map(([r, t, l, c]) => <li key={t}><h4>{t}</h4><span>{l}</span><span>{c}</span><span className="rubro">{r}</span></li>)}</ul>{ver.length > 6 && <button className="ver-mas" aria-expanded={todo} onClick={() => setTodo(!todo)}>{todo ? 'Ver menos' : `Ver los ${ver.length} trabajos`}</button>}
    </div>
  );
}
