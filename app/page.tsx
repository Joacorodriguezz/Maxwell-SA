import { Cabecera } from '@/components/Cabecera';
import { Inicio } from '@/components/Inicio';
import { ListaNoticias } from '@/components/Noticias';
import { ConTrabajos } from '@/components/Clientes';
import { Contacto } from '@/components/Contacto';
import { clientes } from '@/components/clientes-datos';
import { trabajosVisibles } from '@/lib/trabajos';
import { Pie } from '@/components/Pie';
import { Departamentos, Frase, ListaTrabajos } from '@/components/Secciones';
import { DESTACADOS } from '@/components/contenido';
import { Mapa3D } from '@/components/Mapa3D';
import { publicadas } from '@/lib/noticias';
import Link from 'next/link';
import './inicio.css';
import './noticias.css';
import './clientes.css';
import './contacto.css';
import './mapa.css';

export default async function Page() {
  const notas = (await publicadas()).slice(0, 4), trabajos = await trabajosVisibles();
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
                <img src={`/portada/v1/obras/${escena}.webp`} srcSet={`/portada/v1/obras/${escena}-c.webp 960w, /portada/v1/obras/${escena}.webp 1920w`} sizes="(max-width: 899px) 100vw, 58vw" width={1920} height={1200} alt="" loading="lazy" decoding="async" />
                <div className="obra-texto"><p className="dato">{dato}</p><div><h3>{titulo}</h3><p>{texto}</p><p className="cliente">{cliente}</p></div></div>
              </article>
            ))}
          </div>
          <p className="aclara">Las imágenes son modelos 3D ilustrativos, no fotos de las obras.</p>
          <h3 className="mas">Más trabajos por especialidad</h3>
          <ListaTrabajos trabajos={trabajos} />
        </section>

        <section className="clientes" id="clientes"><h2>Para quién trabajamos y qué hicimos</h2><ConTrabajos clientes={clientes(trabajos)} /></section>

        <section className="consulta" aria-labelledby="t-consulta">
          <div><h2 id="t-consulta">¿Tiene una obra para proyectar?</h2><p>Cuéntenos qué necesita y lo vemos con usted.</p></div>
          <a className="boton" href="#contacto">Contar mi proyecto</a>
        </section>

        <Mapa3D />

        <section className="calidad" aria-labelledby="t-calidad">
          <h2 id="t-calidad">Compromiso con la calidad</h2>
          <ul><li>Mantenemos un sistema de gestión de la calidad que alcanza a toda la organización.</li><li>Revisamos nuestros procesos de forma periódica para mejorarlos.</li><li>Trabajamos para aumentar la satisfacción de nuestros clientes con tecnología actual.</li></ul>
        </section>

        <section className="noticias" id="noticias">
          <div className="bloque-cab"><h2>Noticias</h2><Link className="enlace" href="/noticias">Ver todas</Link></div>
          <ListaNoticias notas={notas} />
        </section>
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
