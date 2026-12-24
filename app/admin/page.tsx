import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { consultas } from '@/lib/consultas';
import { todas } from '@/lib/noticias';
import { adentro, modo } from '@/lib/sesion';
import { fechaHora, fechaLarga } from '@/lib/tipos';
import { trabajos } from '@/lib/trabajos';
import { Entrada } from './Entrada';
import { Marco } from './Marco';

export default async function Page({ searchParams }: { searchParams: Promise<{ falla?: string }> }) {
  if (!(await adentro())) return <main className="p-centro"><Logo width={190} tone="negativo" /><Entrada modo={modo()} falla={(await searchParams).falla} /><Link href="/">Volver al sitio</Link></main>;
  const [c, n, t] = await Promise.all([consultas(), todas(), trabajos()]);
  const nuevas = c.filter(x => x.estado === 'nueva'), curso = c.filter(x => x.estado === 'curso').length, borradores = n.filter(x => !x.publicada);
  return (
    <Marco activo="resumen">
      <h1>{nuevas.length ? (nuevas.length === 1 ? 'Hay una consulta sin responder' : `Hay ${nuevas.length} consultas sin responder`) : 'No hay consultas pendientes'}</h1>
      <section className="p-bloque">
        <div className="p-bcab"><h2>Últimas consultas</h2><Link href="/admin/consultas">Ver todas</Link></div>
        {c.length ? <ul className="p-filas">{(nuevas.length ? nuevas : c).slice(0, 5).map(x => <li key={x.id}><Link href={`/admin/consultas#${x.id}`}><strong>{x.nombre}{x.empresa && `, ${x.empresa}`}</strong><span className="p-corta">{x.mensaje}</span><time>{fechaHora(x.fecha)}</time></Link></li>)}</ul>
          : <p className="p-vacio">Cuando alguien complete el formulario de contacto del sitio, la consulta aparece acá.</p>}
        {curso > 0 && <p className="p-pie">{curso === 1 ? 'Una consulta en curso' : `${curso} consultas en curso`}</p>}
      </section>
      <div className="p-par">
        <section className="p-bloque">
          <div className="p-bcab"><h2>Noticias</h2><Link href="/admin/noticias/nueva">Escribir una</Link></div>
          <p className="p-cifra">{n.length - borradores.length} <span>publicadas</span></p>
          {borradores.length ? <ul className="p-filas">{borradores.slice(0, 3).map(x => <li key={x.id}><Link href={`/admin/noticias/${x.id}`}><strong>{x.titulo}</strong><time>Borrador</time></Link></li>)}</ul> : <p className="p-pie">{n.length ? `La última es del ${fechaLarga([...n].sort((a, b) => b.fecha.localeCompare(a.fecha))[0].fecha)}` : 'Todavía no hay noticias'}</p>}
        </section>
        <section className="p-bloque">
          <div className="p-bcab"><h2>Trabajos</h2><Link href="/admin/trabajos/nuevo">Agregar uno</Link></div>
          <p className="p-cifra">{t.filter(x => x.visible).length} <span>en el sitio</span></p>
          <p className="p-pie">{new Set(t.filter(x => x.visible).map(x => x.cliente)).size} clientes distintos</p>
        </section>
      </div>
    </Marco>
  );
}
