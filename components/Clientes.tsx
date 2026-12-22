'use client';
import { useRef, useState, type CSSProperties } from 'react';
import { CLIENTES, type Cliente } from './clientes-datos';

/** El logo del cliente. Si todavía no tenemos su archivo, su nombre escrito. */
function Marca({ c }: { c: Cliente }) {
  // eslint-disable-next-line @next/next/no-img-element
  return c.logo ? <img className="marca" data-blanca={c.logo.archivo === 'bagsa.png' || undefined} src={`/clientes/${c.logo.archivo}`} alt={c.nombre} style={{ height: c.logo.alto }} /> : <span className="marca-txt">{c.corto}</span>;
}

/** Se elige un cliente y se ve qué se hizo para él. */
export function ConTrabajos() {
  const [i, setI] = useState(0), c = CLIENTES[i], ficha = useRef<HTMLDivElement>(null);
  // En pantallas angostas la ficha queda debajo de la lista: la acercamos.
  const elegir = (k: number) => { setI(k); if (matchMedia('(max-width: 899px)').matches) ficha.current?.scrollIntoView({ block: 'start' }); };
  return (
    <div className="cl-elige">
      <ul className="cl-botones">{CLIENTES.map((x, k) => <li key={x.nombre}><button aria-pressed={k === i} aria-controls="cl-ficha" onClick={() => elegir(k)}><Marca c={x}  /></button></li>)}</ul>
      <div ref={ficha} className="cl-ficha" id="cl-ficha" aria-live="polite">
        <div key={c.nombre}>
          <h3>{c.nombre}</h3>
          <p>{c.trabajos.length === 1 ? 'Un trabajo' : `${c.trabajos.length} trabajos`}</p>
          <ul>{c.trabajos.map((t, k) => <li key={t.titulo} style={{ '--n': k } as CSSProperties}><strong>{t.titulo}</strong>{t.lugar && <span>{t.lugar}</span>}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
