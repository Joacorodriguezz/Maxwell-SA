'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Logo } from '../Logo';
import { useScroll } from '../useScroll';
import type { Maqueta } from './maqueta';
import { avanceEn, corteX, ETAPAS, etapaEn, TAN, TOTAL } from './tiempos';
import e from './beta.module.css';

/** Beta: la opción C con una maqueta 3D que pasa del plano a la obra. */
export function Beta({ fotos }: { fotos: { plano: string; obra: string } }) {
  const zona = useRef<HTMLElement>(null), lienzo = useRef<HTMLCanvasElement>(null), copia = useRef<HTMLDivElement>(null), maqueta = useRef<Maqueta | null>(null);
  const ultimo = useRef({ s: 0, quieto: false });
  const [etapa, setEtapa] = useState(-1), [estado, setEstado] = useState<'carga' | 'listo' | 'fijo'>('carga');

  useEffect(() => {
    const c = lienzo.current; if (!c) return;
    let vivo = true, io: IntersectionObserver | undefined, ro: ResizeObserver | undefined;
    // El 3D se descarga aparte. Si falla o no hay WebGL, quedan las imágenes fijas.
    import('./maqueta').then(async ({ crearMaqueta }) => {
      await document.fonts?.ready; if (!vivo) return;
      const m = crearMaqueta(c, () => setEstado('listo')); maqueta.current = m;
      if (process.env.NODE_ENV === 'development') Object.assign(window, { __maqueta: m });
      m.pintar(ultimo.current.s, ultimo.current.quieto);
      ro = new ResizeObserver(() => m.medir()); ro.observe(c);
      io = new IntersectionObserver(([x]) => m.visible(x.isIntersecting)); io.observe(c);
    }).catch(() => { if (vivo) setEstado('fijo'); });
    return () => { vivo = false; io?.disconnect(); ro?.disconnect(); maqueta.current?.destruir(); maqueta.current = null; };
  }, []);

  useScroll(zona, (p, quieto) => {
    let s = p * TOTAL; const k = etapaEn(s);
    if (quieto) s = k < 0 ? 0 : ETAPAS[k].foto; // Movimiento reducido: una vista fija por etapa.
    ultimo.current = { s, quieto }; maqueta.current?.pintar(s, quieto); setEtapa(k);
    const W = innerWidth, H = innerHeight, d = H * TAN, x = (W + d) * corteX(s);
    // La interfaz se dibuja dos veces, en claro y en oscuro: el corte decide cuál se ve en cada punto.
    if (copia.current) copia.current.style.clipPath = `polygon(0 0, ${x}px 0, ${x - d}px 100%, 0 100%)`;
    if (k >= 0) zona.current?.style.setProperty('--avance', avanceEn(quieto ? ETAPAS[k].foto : s, k).toFixed(3));
  });

  const ir = (i: number) => { const z = zona.current; if (z) scrollTo({ top: z.offsetTop + ((z.offsetHeight - innerHeight) * ETAPAS[i].foto) / TOTAL, behavior: 'smooth' }); };

  // Sin 3D, dos imágenes fijas de la maqueta hacen el mismo pasaje de plano a obra.
  const foto = (src: string) => estado === 'fijo' && <div className={e.fotos}><img src={src} alt="" /></div>;
  const interfaz = (negativo: boolean) => (
    <>
      <header className={e.cabecera}>
        <Link href="/" className={e.logo} aria-label="Maxwell S.A., inicio"><Logo width={148} tone={negativo ? 'negativo' : 'color'} decorative /></Link>
        <Link href="/opcion-c" className={e.volver}>Volver a las opciones</Link>
      </header>
      {negativo && (
        <div className={e.titular} inert={etapa >= 0}>
          <h1>Ingeniería de punta a punta</h1>
          <p>Desarrollamos proyectos integrales para la industria, la energía y el agua, desde la primera idea hasta la puesta en marcha.</p>
          <a className={e.boton} href="#contacto-beta">Consultar por un proyecto</a>
        </div>
      )}
      <ol className={e.textos}>
        {ETAPAS.map((x, i) => (
          <li key={x.nombre} data-on={etapa === i || undefined}>
            <h2><span>{x.nombre}</span></h2><p>{x.texto}</p>
            <ul>{x.entrega.map(t => <li key={t}>{t}</li>)}</ul>
          </li>
        ))}
      </ol>
      <nav className={e.indice} aria-label="Etapas">
        {ETAPAS.map((x, i) => <button key={x.nombre} onClick={() => ir(i)} data-hecha={i < etapa || undefined} aria-current={etapa === i ? 'step' : undefined}><i /><span>{x.nombre}</span></button>)}
      </nav>
    </>
  );

  return (
    <section ref={zona} className={e.zona} data-inicio={etapa < 0 || undefined} aria-label="Del plano a la obra">
      <div className={e.escena}>
        <canvas ref={lienzo} className={e.lienzo} data-listo={estado === 'listo' || undefined} aria-hidden="true" />
        <div className={e.capa}>{foto(fotos.plano)}{interfaz(true)}</div>
        <div ref={copia} className={`${e.capa} ${e.copia}`} aria-hidden="true" inert>{foto(fotos.obra)}{interfaz(false)}</div>
      </div>
    </section>
  );
}
