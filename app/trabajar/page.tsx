import type { Metadata } from 'next';
import { Cabecera } from '@/components/Cabecera';
import { Pie } from '@/components/Pie';
import { DEPARTAMENTOS } from '@/components/contenido';
import '../inicio.css';

export const metadata: Metadata = { title: 'Trabajar en Maxwell | Maxwell S.A.', robots: { index: false } };
export default function Page() {
  return (
    <>
      <Cabecera />
      <main className="trabajar">
        <h1>Trabajar en Maxwell</h1>
        <p>Buscamos profesionales y técnicos para nuestros departamentos. Si no hay una búsqueda abierta para su perfil, igual puede enviarnos su CV.</p>
        <ul>{DEPARTAMENTOS.map(d => <li key={d.id}>{d.nombre}</li>)}</ul>
        <a className="boton" href="mailto:contacto@maxwellsa.com.ar?subject=Env%C3%ADo%20de%20CV">Enviar CV por correo</a>
        <p className="nota">Escriba a contacto@maxwellsa.com.ar y adjunte su CV.</p>
      </main>
      <Pie />
    </>
  );
}
