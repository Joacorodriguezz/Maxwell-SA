'use client';
import { useEffect, useRef, useState } from 'react';
import { ETAPAS } from './contenido';
import { Movimiento } from './Movimiento';
import { Secuencia } from './secuencia';
import { limitar, useScroll } from './useScroll';

const N = ETAPAS.length;
/** Avance (0 a 1) en el que empieza cada etapa, y al final el cierre. */
const CORTES = [0.052, 0.19, 0.36, 0.55, 0.825, 0.95];
/** Dónde deja el índice a cada etapa: con lo suyo ya montado. */
const PARADAS = [0.16, 0.33, 0.52, 0.8, 0.925];
const MONTAJE = [0.08, 0.8], VERTICAL = '(max-width: 899px) and (max-aspect-ratio: 1/1)', FOTOS = '/portada/v1';
const tramo = (p: number, i: number, f: number) => { const x = limitar((p - i) / (f - i)); return x * x * (3 - 2 * x); };

function Capa({ nombre, ...resto }: { nombre: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return <picture><source media={VERTICAL} srcSet={`${FOTOS}/v/${nombre}.webp`} width={900} height={1120} /><img className={`m-${nombre}`} src={`${FOTOS}/h/${nombre}.webp`} width={1920} height={1080} alt="" decoding="async" {...resto} /></picture>;
}

/** Del plano a la obra: las piezas de una planta llegan y se montan sobre su plano a medida que se baja. */
export function Inicio() {
  const zona = useRef<HTMLElement>(null), lienzo = useRef<HTMLCanvasElement>(null), sec = useRef<Secuencia>(null), avance = useRef(0), hay = useRef(false);
  const [etapa, setEtapa] = useState(-1);

  const pintar = (p: number) => {
    const z = zona.current; if (!z) return; avance.current = p;
    const a = limitar((p - MONTAJE[0]) / (MONTAJE[1] - MONTAJE[0])), dia = hay.current ? tramo(p, 0.055, 0.11) : 0, noche = tramo(p, 0.825, 0.92);
    sec.current?.ir(Math.round(a * sec.current.total));
    const ver = (q: string, o: number) => { const e = z.querySelector<HTMLElement>(q)!; e.style.opacity = o.toFixed(3); e.style.visibility = o > 0.001 ? 'visible' : 'hidden'; };
    ver('.m-plano', 1 - dia); ver('.m-guia', dia * 0.8 * (1 - tramo(a, 0.3, 0.92))); ver('.m-noche', noche);
    // En pantallas verticales la escena baja para dejarle lugar al título y al cierre, y el panel ocupa el resto.
    const panel = tramo(p, 0.022, 0.06) * (1 - tramo(p, 0.935, 0.975)); z.style.setProperty('--pan', panel.toFixed(4));

    const vertical = matchMedia(VERTICAL).matches, claro = dia > 0.5 && noche < 0.5, raiz = document.documentElement.dataset;
    raiz.cab = z.getBoundingClientRect().bottom < 90 ? 'solida' : 'escena'; raiz.cabNav = claro && !vertical ? 'oscura' : 'clara'; raiz.cabLogo = 'clara';
    setEtapa(CORTES.filter(c => p >= c).length - 1);
  };
  useScroll(zona, pintar, 'fijo', 0.0072);
  const ultimo = useRef(pintar); useEffect(() => { ultimo.current = pintar; });

  useEffect(() => {
    const q = matchMedia(VERTICAL);
    const abrir = () => { sec.current?.cerrar(); hay.current = false; sec.current = new Secuencia(lienzo.current!, `${FOTOS}/${q.matches ? 'v' : 'h'}`, () => { hay.current = true; ultimo.current(avance.current); }); ultimo.current(avance.current); };
    abrir(); q.addEventListener('change', abrir);
    return () => { q.removeEventListener('change', abrir); sec.current?.cerrar(); sec.current = null; const d = document.documentElement.dataset; delete d.cab; delete d.cabNav; delete d.cabLogo; };
  }, []);

  const ir = (i: number) => { const z = zona.current; if (z) scrollTo({ top: z.offsetTop + (z.offsetHeight - innerHeight) * PARADAS[i], behavior: 'smooth' }); };

  return (
    <section ref={zona} className="ini" data-fase={etapa < 0 ? 'inicio' : etapa === N ? 'cierre' : 'etapa'} aria-label="Del plano a la obra">
      <div className="ini-escena">
        <div className="m-marco" aria-hidden="true"><canvas ref={lienzo} /><Capa nombre="guia" fetchPriority="low" /><Capa nombre="noche" fetchPriority="low" /><Capa nombre="plano" fetchPriority="high" /></div>
        <div className="m-velo" aria-hidden="true" /><div className="i-panel" aria-hidden="true" />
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
        <p className="i-cierre">Lo que dibujamos, se construye.</p><p className="i-nota">Planta ilustrativa: modelo 3D.</p>
      </div>
    </section>
  );
}
