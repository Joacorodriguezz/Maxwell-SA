import type { ReactNode } from 'react';
import Link from 'next/link';
import { DISCIPLINAS, type Id } from './disciplinas';
import { Planta } from './Planta';
import { Logo } from './Logo';
import { Menu } from './Menu';

const OPCIONES = [['a', '/opcion-a', 'El recorrido'], ['b', '/opcion-b', 'La cañería'], ['c', '/opcion-c', 'Del plano a la obra']] as const;
const ETAPAS = ['Ingeniería conceptual', 'Ingeniería básica', 'Ingeniería de detalle', 'Obra', 'Conforme a obra y puesta en marcha'];

function Recorte({ id }: { id: Id }) {
  const [x, y, w, h] = DISCIPLINAS.find(d => d.id === id)!.caja;
  return <svg viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Planta modo="obra" /></svg>;
}

export function Marco({ opcion, children }: { opcion: 'a' | 'b' | 'c'; children: ReactNode }) {
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="cabecera" data-opcion={opcion}>
        <Link href="/" aria-label="Maxwell S.A., inicio"><Logo width={148} animate="intro" decorative /></Link>
        <Menu />
      </header>
      <main id="contenido">
        {children}
        <section className="etapas" aria-labelledby="t-etapas">
          <h2 id="t-etapas">Un mismo equipo en cada etapa</h2>
          <ol>{ETAPAS.map(e => <li key={e}><span>{e}</span></li>)}</ol>
        </section>
        <section className="bloque" id="trabajos">
          <div className="bloque-cab"><h2>Proyectos</h2><p>Qué había que resolver, qué hicimos y con qué datos.</p></div>
          <div className="proyectos">
            {(['procesos', 'electricidad', 'saneamiento'] as Id[]).map(id => (
              <article key={id}><div className="recorte"><Recorte id={id} /></div><h3>Nombre del proyecto</h3><p>Cliente, lugar y año</p><span className="pendiente">Contenido pendiente</span></article>
            ))}
          </div>
        </section>
        <section className="bloque noticias" id="noticias">
          <div className="bloque-cab"><h2>Noticias</h2></div>
          <article className="destacada"><div className="recorte"><Recorte id="mecanica" /></div><div><p className="cat">Obras y proyectos</p><h3>Acá va la noticia destacada, con una foto grande y un título de hasta dos líneas</h3><p>Un resumen breve que se carga desde el panel.</p><span className="pendiente">Nota de ejemplo</span></div></article>
          <div className="lista">
            {[['Empresa', 'Una novedad del equipo o de la empresa'], ['Técnica', 'Una nota técnica escrita por un departamento'], ['Búsquedas laborales', 'Una búsqueda abierta, con enlace para postularse']].map(([c, t]) => (
              <article key={c}><p className="cat">{c}</p><h3>{t}</h3><span className="pendiente">Nota de ejemplo</span></article>
            ))}
          </div>
        </section>
        <section className="equipo" id="equipo">
          <div><h2>Trabajar en Maxwell</h2><p>Buscamos profesionales y técnicos para nuestros seis departamentos. Si no hay una búsqueda abierta para su perfil, igual puede enviarnos su CV.</p><a className="boton" href="mailto:contacto@maxwellsa.com.ar?subject=Env%C3%ADo%20de%20CV">Enviar CV por correo</a></div>
        </section>
      </main>
      <footer className="pie" id="contacto" data-theme="dark">
        <div><h2>Cuéntenos qué necesita resolver</h2><p>Estamos a disposición para cualquier consulta sobre estos servicios.</p></div>
        <address><a href="mailto:contacto@maxwellsa.com.ar">contacto@maxwellsa.com.ar</a><a href="tel:+542214896360">0221 489-6360</a><a href="https://www.google.com/maps/search/?api=1&query=-34.920007,-57.931260" target="_blank" rel="noopener">La Plata, Buenos Aires</a></address>
        <Logo tone="negativo" width={190} />
      </footer>
      <nav className="selector" aria-label="Opciones del prototipo">
        {OPCIONES.map(([k, href, n]) => <Link key={k} href={href} aria-current={k === opcion ? 'page' : undefined}><b>{k.toUpperCase()}</b> <span>{n}</span></Link>)}
      </nav>
    </>
  );
}
