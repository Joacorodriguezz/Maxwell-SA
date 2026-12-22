'use client';
import { useEffect, useRef, useState } from 'react';
import { ETAPAS } from './contenido';
import { Bloques, Camion, Cerca, Cotas, Lejos, Obra, TODO } from './Obra';
import { Movimiento } from './Movimiento';
import { limitar, suave, useScroll } from './useScroll';

type Caja = [number, number, number, number];
const TAN = 0.4245; // 1 / tan(67°)
const INI = 0.5, N = ETAPAS.length, DUR = [1, 1.1, 1.1, 1.9, 1.4], FIN = 1;
const TOTAL = INI + DUR.reduce((a, b) => a + b, 0) + FIN;
/** Avance en etapas: 0 a 5, con la obra y la puesta en marcha más largas. Negativo en la portada. */
const enEtapas = (p: number) => {
  let t = p * TOTAL - INI; if (t < 0) return t;
  for (let i = 0; i < N; i++) { if (t < DUR[i]) return i + t / DUR[i]; t -= DUR[i]; }
  return N + t;
};
/* Tramo en que la cámara viaja hacia cada toma. Se pisan entre sí: nunca llega a frenar del todo. */
const VIAJES = [[-0.45, 0.6], [0.55, 1.65], [1.55, 2.65], [2.5, 3.5], [3.55, 4.6], [4.5, 5.75]];
/** Cada variable vive en su escena, así un cambio no obliga a recalcular las otras. */
const DUENO: Record<string, 'plano' | 'obra' | 'marcha' | 'panel'> = { '--l': 'plano', '--lo': 'plano', '--b': 'plano', '--bo': 'plano', '--bf': 'plano', '--d': 'plano', '--m': 'obra', '--iz': 'obra', '--sol': 'marcha', '--pan': 'panel' };
const curva = (t: number) => { const x = limitar(t); return x * x * (3 - 2 * x); };
/* Qué parte de la planta mira la cámara en cada etapa. */
const TOMAS: Caja[] = [[30, 80, 1840, 500], [40, 60, 820, 560], [440, 50, 830, 660], [400, 0, 940, 640], [820, 170, 1000, 520]];

/** Del plano a la obra: una misma planta atraviesa las cinco etapas del proyecto con el scroll. */
export function Inicio() {
  const zona = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState(-1), previos = useRef<Record<string, string>>({}), vista = useRef(NaN);

  useScroll(zona, (p, quieto) => {
    const z = zona.current; if (!z || !panel.current) return;
    const escena = z.firstElementChild as HTMLElement, W = escena.clientWidth, H = escena.clientHeight, movil = W < 900;
    const encuadrar = ([x, y, w, h]: Caja, [tx, ty, tw, th]: Caja) => {
      const s = Math.min((tw * W) / w, (th * H) / h);
      return { s, x: (tx + tw / 2) * W - (x + w / 2) * s, y: (ty + th / 2) * H - (y + h / 2) * s };
    };
    const zonaEtapa: Caja = movil ? [0.03, 0.12, 0.94, 0.38] : [0.44, 0.13, 0.54, 0.8];
    const tomas = [
      encuadrar(TODO, movil ? [0.05, 0.6, 2.1, 0.32] : [0.36, 0.4, 0.78, 0.5]),
      ...TOMAS.map((c, i) => encuadrar(c, i || movil ? zonaEtapa : [0.4, 0.2, 0.58, 0.62])),
      encuadrar(TODO, movil ? [-0.42, 0.4, 1.84, 0.4] : [0.02, 0.3, 0.96, 0.58]),
    ];
    const u = enEtapas(p);
    // Sin movimiento no hay viaje de cámara: cada etapa aparece con un fundido corto.
    const cual = Math.floor(Math.min(N, Math.max(-1, u)));
    if (quieto && !Number.isNaN(vista.current) && vista.current !== cual) z.querySelectorAll('.i-capa').forEach(c => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }));
    vista.current = cual;
    let { s, x, y } = tomas[0];
    VIAJES.forEach(([i, f], k) => {
      const e = quieto ? Number(u >= k) : curva((u - i) / (f - i)), b = tomas[k + 1]; if (!e) return;
      const n = s * (b.s / s) ** e, q = Math.abs(b.s - s) < 1e-4 ? e : (n - s) / (b.s - s);
      x += (b.x - x) * q; y += (b.y - y) * q; s = n;
    });
    z.querySelectorAll('.cam').forEach(g => g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`));
    const centro = (W * (movil ? 0.5 : 0.7) - x) / s - 950;
    z.querySelectorAll('.p-lejos').forEach(g => g.setAttribute('transform', `translate(${centro * 0.5} 0)`));
    z.querySelectorAll('.p-cerca').forEach(g => g.setAttribute('transform', `translate(${-centro * 0.45} 0)`));

    const r = (i: number, f: number) => (quieto ? (u >= Math.round(i) ? 1 : 0) : limitar((u - i) / (f - i)));
    const capas = { plano: z.querySelector<HTMLElement>('.i-plano')!, obra: z.querySelector<HTMLElement>('.i-obra')!, marcha: z.querySelector<HTMLElement>('.i-marcha')!, panel: panel.current };
    // Solo se calcula y se pinta la escena que se ve.
    const ver = (c: keyof typeof capas, si: boolean) => { const d = si ? '' : 'none'; if (capas[c].style.display !== d) capas[c].style.display = d; };
    const c1 = r(2.85, 3.35), c2 = r(3.95, 4.5); ver('plano', c1 < 1); ver('obra', c1 > 0 && c2 < 1); ver('marcha', c2 > 0);
    const v = (n: string, val: number) => { const t = val.toFixed(4); if (previos.current[n] !== t) capas[DUENO[n]].style.setProperty(n, previos.current[n] = t); };
    v('--pan', 1 - curva(r(-0.42, 0.08)) + curva(r(N + 0.1, N + 0.55)));
    v('--l', u < 0.6 ? 1 : r(0.78, 1.75)); v('--lo', u < 0.6 ? 1 - curva(r(-0.1, 0.4)) : 1);
    v('--b', r(-0.05, 0.6)); v('--bo', 1 - 0.8 * curva(r(0.75, 1.45))); v('--bf', 1 - curva(r(1.5, 2.2)));
    v('--d', r(1.8, 2.7));
    v('--m', r(3, 3.8)); v('--iz', 1 - suave(r(3.45, 3.92))); v('--sol', r(4, N + FIN));
    z.querySelector('.camion')?.setAttribute('transform', `translate(${quieto ? 1300 : 560 + 1150 * r(4, N + FIN)} 0)`);
    const ancho = H * TAN, cortes: number[] = [];
    ([['.i-obra', '.filo-1', c1], ['.i-marcha', '.filo-2', c2]] as const).forEach(([capa, filo, c]) => {
      const px = (W + ancho) * curva(c), f = z.querySelector<HTMLElement>(filo)!;
      cortes.push(px);
      z.querySelector<HTMLElement>(capa)!.style.clipPath = `polygon(0 0, ${px}px 0, ${px - ancho}px 100%, 0 100%)`;
      f.style.transform = `translateX(${px - ancho / 2}px) skewX(-23deg)`; f.style.opacity = c > 0 && c < 1 ? '1' : '0';
    });
    z.dataset.marcha = String(u > 4 && p < 1.001);
    // El encabezado toma el color de lo que tiene detrás.
    const raiz = document.documentElement, fuera = p >= 1 && z.getBoundingClientRect().bottom < 90;
    raiz.dataset.cab = fuera ? 'solida' : 'escena'; raiz.dataset.cabNav = cortes[0] < W * (movil ? 0.9 : 0.4) ? 'clara' : 'oscura'; raiz.dataset.cabLogo = (movil ? cortes[0] < W * 0.42 : u < N + (quieto ? 0 : 0.42)) ? 'clara' : 'oscura';
    z.dataset.final = String(u > N + (quieto ? 0 : 0.45));
    setEtapa(u < (quieto ? 0 : -0.1) ? -1 : u >= N + (quieto ? 0 : 0.1) ? N : Math.max(0, Math.min(N - 1, Math.floor(u))));
  });

  useEffect(() => () => { const d = document.documentElement.dataset; delete d.cab; delete d.cabNav; delete d.cabLogo; }, []);

  const ir = (i: number) => {
    const z = zona.current; if (!z) return;
    scrollTo({ top: z.offsetTop + ((z.offsetHeight - innerHeight) * (INI + DUR.slice(0, i).reduce((a, b) => a + b, 0) + DUR[i] * (i === 3 ? 0.88 : 0.6))) / TOTAL, behavior: 'smooth' });
  };

  return (
    <section ref={zona} className="ini" data-fase={etapa < 0 ? 'inicio' : etapa === N ? 'cierre' : 'etapa'} aria-label="Del plano a la obra">
      <div className="ini-escena">
        <div className="i-capa i-plano" aria-hidden="true"><svg><g className="cam"><Obra capa="plano" /><Bloques /><Cotas /></g></svg></div>
        {(['obra', 'marcha'] as const).map((c, i) => (
          <div key={c} className={`i-capa i-${c}`} aria-hidden="true"><svg><g className="cam"><g className="p-lejos"><Lejos /></g>{c === 'obra' && <g className="fantasma"><Obra capa="plano" /></g>}<Obra capa={c} /><g className="p-cerca"><Cerca /></g>{c === 'marcha' && <Camion />}</g></svg></div>
        ))}
        <div className="filo filo-1" aria-hidden="true" /><div className="filo filo-2" aria-hidden="true" />
        <div ref={panel} className="i-panel" aria-hidden="true" />
        <div className="i-titular" inert={etapa >= 0}>
          <h1>Ingeniería de punta a punta</h1>
          <p>Desarrollamos proyectos integrales para la industria, la energía y el agua: desde la ingeniería conceptual hasta el conforme a obra y la puesta en marcha.</p>
          <div className="acciones"><a className="boton" href="#contacto">Consultar por un proyecto</a><a className="enlace" href="#trabajos">Ver trabajos</a></div>
        </div>
        <ol className="i-etapas">
          {ETAPAS.map((x, i) => (
            <li key={x.nombre} data-on={etapa === i || undefined} data-pasada={i < etapa || undefined}>
              <h2>{x.nombre}</h2><p>{x.texto}</p><h3>Qué entregamos</h3><ul>{x.entrega.map(d => <li key={d}>{d}</li>)}</ul>
            </li>
          ))}
        </ol>
        <nav className="i-indice" aria-label="Etapas del proyecto">
          {ETAPAS.map((x, i) => <button key={x.nombre} onClick={() => ir(i)} aria-current={etapa === i ? 'step' : undefined} aria-label={x.nombre} data-hecha={i < etapa || undefined} />)}
        </nav>
        <Movimiento />
        <p className="i-cierre">Lo que dibujamos, se construye.</p>
      </div>
    </section>
  );
}
