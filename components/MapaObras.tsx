'use client';
import { useState } from 'react';
import { CONTORNO, LUGARES } from './mapa';

/** Se toca una localidad y se la ve señalada en el mapa. */
export function MapaObras() {
  const [i, setI] = useState(0), l = LUGARES[i], izq = l.x > 130, [antes, despues] = l.n.split(' y ');
  return (
    <section className="donde" aria-labelledby="t-donde">
      <div>
        <h2 id="t-donde">Desde La Plata, a todo el país</h2>
        <p>Trabajamos en refinerías, terminales, plantas y redes en estas localidades.</p>
        <ul>{LUGARES.map((x, k) => <li key={x.n}><button aria-pressed={k === i} onClick={() => setI(k)}>{x.n}</button></li>)}</ul>
      </div>
      <svg viewBox="-6 -4 274 550" role="img" aria-label={`Mapa de la Argentina. Señalada: ${l.n}`}>
        <path d={CONTORNO} />
        {LUGARES.map((x, k) => <rect key={x.n} x={x.x - 3.5} y={x.y - 3.5} width="7" height="7" onClick={() => setI(k)} />)}
        <g className="senal" aria-hidden="true">
          <rect x={l.x - 6} y={l.y - 6} width="12" height="12" />
          <text x={l.x + (izq ? -12 : 12)} y={l.y - (despues ? 30 : 10)} textAnchor={izq ? 'end' : 'start'}>{antes}{despues && <tspan x={l.x + (izq ? -12 : 12)} dy="1.15em">y {despues}</tspan>}</text>
        </g>
      </svg>
    </section>
  );
}
