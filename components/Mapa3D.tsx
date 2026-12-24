'use client';
import { useState, type CSSProperties } from 'react';
import { PUNTOS } from './mapa-puntos';

const lugar = (p: (typeof PUNTOS)[number]) => ({ '--x': `${p.x}%`, '--y': `${p.y}%`, '--cx': `${p.cx}%`, '--cy': `${p.cy}%` }) as CSSProperties;

/** El país de noche, en relieve real y con las luces de sus ciudades. Se elige una localidad, en la lista o en el mapa, y queda señalada. */
export function Mapa3D() {
  const [i, setI] = useState(0), p = PUNTOS[i];
  return (
    <section className="mapa" aria-labelledby="t-donde">
      <div className="mapa-texto"><h2 id="t-donde">Desde La Plata, a todo el país</h2><p>Trabajamos en refinerías, terminales, plantas y redes en estas localidades.</p></div>
      <div className="mapa-escena">
        <picture><source media="(max-width: 1099px)" srcSet="/portada/v1/mapa/noche-c.webp" width={1200} height={1400} /><img src="/portada/v1/mapa/noche.webp" width={2400} height={1350} alt={`Mapa en relieve de la Argentina, de noche. Señalada: ${p.n}`} loading="lazy" decoding="async" /></picture>
        {PUNTOS.map((q, k) => <button key={q.n} className="mapa-punto" style={lugar(q)} tabIndex={-1} aria-hidden="true" onClick={() => setI(k)} />)}
        <div className="mapa-senal" key={i} style={lugar(p)} data-lado-c={p.cx > 45 ? 'izq' : undefined} aria-hidden="true"><i /><span>{p.n}</span></div>
      </div>
      <ul className="mapa-lista">{PUNTOS.map((q, k) => <li key={q.n}><button aria-pressed={k === i} onClick={() => setI(k)}>{q.n}</button></li>)}</ul>
      <small className="mapa-fuente">Relieve: Terrain Tiles. Imagen: NASA.</small>
    </section>
  );
}
