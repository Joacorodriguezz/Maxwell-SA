import type { Metadata } from 'next';
import { Beta } from '@/components/beta/Beta';
import e from '@/components/beta/beta.module.css';
import plano from '@/components/beta/plano.jpg';
import obra from '@/components/beta/obra.jpg';

export const metadata: Metadata = { title: 'Beta 3D | Maxwell S.A.', robots: { index: false } };

export default function Page() {
  return (
    <main>
      <Beta fotos={{ plano: plano.src, obra: obra.src }} />
      <section className={e.cierre} id="contacto-beta">
        <div><h2>Lo que dibujamos, se construye.</h2><p>Cuéntenos qué necesita resolver.</p></div>
        <a className={e.boton} href="mailto:contacto@maxwellsa.com.ar">Escribir a contacto@maxwellsa.com.ar</a>
      </section>
    </main>
  );
}
