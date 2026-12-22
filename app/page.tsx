import { Cabecera } from '@/components/Cabecera';
import { Inicio } from '@/components/Inicio';
import { ListaNoticias } from '@/components/Noticias';
import { ConTrabajos } from '@/components/Clientes';
import { Escena } from '@/components/Escenas';
import { Pie } from '@/components/Pie';
import { Departamentos, Frase, ListaTrabajos } from '@/components/Secciones';
import { DESTACADOS } from '@/components/contenido';
import { CONTORNO, LUGARES } from '@/components/mapa';
import { publicadas } from '@/lib/noticias';
import Link from 'next/link';
import './inicio.css';
import './noticias.css';
import './escenas.css';
import './clientes.css';

export default async function Page() {
  const notas = (await publicadas()).slice(0, 4);
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <Cabecera />
      <main id="contenido">
        <Inicio />

        <section className="somos" id="nosotros">
          <Frase texto="Somos un grupo de profesionales y técnicos dedicados a elaborar proyectos integrales de ingeniería. Tomamos la necesidad desde el inicio y la acompañamos hasta entregar el conforme a obra, con la instalación en marcha." />
          <div className="somos-datos">
            <div><h2>Su oficina técnica, cuando no la tiene</h2><p>Damos apoyo a empresas que no cuentan con oficina técnica propia, o que en este momento no pueden ocuparse de una obra determinada.</p></div>
            <div><h2>Toda la documentación del proyecto</h2><p>Memorias descriptivas y de cálculo, layouts, planos generales y de detalle, isométricos, planillas de cómputo y presupuesto.</p></div>
            <div><h2>Guardias cuando hacen falta</h2><p>Atendemos precomisionado, comisionado y puesta en marcha con guardias los 7 días, las 24 horas, de ser necesario.</p></div>
          </div>
        </section>

        <Departamentos />

        <section className="trabajos" id="trabajos">
          <h2>Trabajos</h2>
          <p className="bajada">Más de 100 obras con ingeniería de detalle para refinerías, terminales y poliductos de YPF, como subcontratistas, y proyectos para la industria, cooperativas y contratistas.</p>
          <div className="destacados">
            {DESTACADOS.map(({ titulo, dato, texto, cliente, escena }) => (
              <article key={titulo}>
                <div className="recorte"><Escena id={escena} /></div>
                <div><p className="dato">{dato}</p><h3>{titulo}</h3><p>{texto}</p><p className="cliente">{cliente}</p></div>
              </article>
            ))}
          </div>
          <h3 className="mas">Más trabajos por especialidad</h3>
          <ListaTrabajos />
        </section>

        <section className="clientes" id="clientes"><h2>Para quién trabajamos y qué hicimos</h2><ConTrabajos /></section>

        <section className="donde" aria-labelledby="t-donde">
          <div><h2 id="t-donde">Desde La Plata, a todo el país</h2><p>Trabajamos en refinerías, terminales, plantas y redes en estas localidades.</p><ul>{LUGARES.map(l => <li key={l.n}>{l.n}</li>)}</ul></div>
          <svg viewBox="-6 -4 274 550" role="img" aria-label="Mapa de la Argentina con las localidades donde trabajamos"><path d={CONTORNO} />{LUGARES.map(l => <rect key={l.n} x={l.x - 3.5} y={l.y - 3.5} width="7" height="7"><title>{l.n}</title></rect>)}</svg>
        </section>

        <section className="calidad" aria-labelledby="t-calidad">
          <h2 id="t-calidad">Compromiso con la calidad</h2>
          <ul><li>Mantenemos un sistema de gestión de la calidad que alcanza a toda la organización.</li><li>Revisamos nuestros procesos de forma periódica para mejorarlos.</li><li>Trabajamos para aumentar la satisfacción de nuestros clientes con tecnología actual.</li></ul>
        </section>

        <section className="noticias" id="noticias">
          <div className="bloque-cab"><h2>Noticias</h2><Link className="enlace" href="/noticias">Ver todas</Link></div>
          <ListaNoticias notas={notas} />
        </section>

        <section className="equipo" id="equipo"><div><h2>Trabajar en Maxwell</h2><p>Buscamos profesionales y técnicos para nuestros seis departamentos. Si no hay una búsqueda abierta para su perfil, igual puede enviarnos su CV.</p><a className="boton" href="mailto:contacto@maxwellsa.com.ar?subject=Env%C3%ADo%20de%20CV">Enviar CV por correo</a></div></section>
      </main>
      <Pie />
    </>
  );
}
