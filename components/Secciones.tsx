'use client';
import { useRef, useState } from 'react';
import { RUBROS, type Trabajo } from '@/lib/tipos';
import { DEPARTAMENTOS } from './contenido';
import { limitar, useScroll } from './useScroll';

/** Una frase que se va leyendo con el scroll, palabra por palabra. */
export function Frase({ texto }: { texto: string }) {
  const ref = useRef<HTMLParagraphElement>(null), palabras = texto.split(' ');
  useScroll(ref, (p, quieto) => {
    ref.current?.querySelectorAll('span').forEach((s, i, l) => { s.style.opacity = quieto ? '1' : (0.18 + 0.82 * limitar(p * 1.15 * l.length - i)).toFixed(3); });
  }, 'paso');
  return <p ref={ref} className="frase">{palabras.map((w, i) => <span key={i}>{w} </span>)}</p>;
}

/** Cada especialidad con su instalación en 3D, fija, y al lado lo que hace. */
export function Departamentos() {
  return (
    <section className="deps" id="servicios" aria-labelledby="t-deps">
      <div className="deps-cab">
        <h2 id="t-deps">Seis departamentos que trabajan sobre el mismo plano</h2>
        <nav aria-label="Departamentos"><ul>{DEPARTAMENTOS.map(d => <li key={d.id}><a href={`#${d.id}`}>{d.nombre}</a></li>)}</ul></nav>
      </div>
      {DEPARTAMENTOS.map(d => (
        <article key={d.id} id={d.id} className="dep">
          <div className="dep-escena"><img src={`/portada/v1/deps/${d.id}.webp`} width={1920} height={1680} alt="" loading="lazy" decoding="async" /></div>
          <div className="dep-texto"><div><h3>{d.nombre}</h3><p>{d.texto}</p><ul>{d.items.map(t => <li key={t}>{t}</li>)}</ul></div></div>
        </article>
      ))}
    </section>
  );
}

export function ListaTrabajos({ trabajos }: { trabajos: Trabajo[] }) {
  const [f, setF] = useState<string>('Todos'), ver = trabajos.filter(t => f === 'Todos' || t.rubro === f);
  const [todo, setTodo] = useState(false);
  return (
    <div className="lista-tr">
      <div className="filtros" role="group" aria-label="Filtrar por especialidad">
        {['Todos', ...RUBROS.filter(r => trabajos.some(t => t.rubro === r))].map(r => <button key={r} aria-pressed={f === r} onClick={() => { setF(r); setTodo(false); }}>{r}</button>)}
      </div>
      <p className="solo-lector" role="status">{ver.length} trabajos</p>
      <ul>{ver.slice(0, todo ? undefined : 6).map(t => <li key={t.id}><h4>{t.titulo}</h4><span>{t.lugar}</span><span>{t.cliente}</span><span className="rubro">{t.rubro}</span></li>)}</ul>{ver.length > 6 && <button className="ver-mas" aria-expanded={todo} onClick={() => setTodo(!todo)}>{todo ? 'Ver menos' : `Ver los ${ver.length} trabajos`}</button>}
    </div>
  );
}
