import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { todas } from '@/lib/noticias';
import { adentro, modo } from '@/lib/sesion';
import { fechaLarga } from '@/lib/tipos';
import { trabajos } from '@/lib/trabajos';
import { Entrada } from './Entrada';
import { Marco } from './Marco';

export default async function Page({ searchParams }: { searchParams: Promise<{ falla?: string }> }) {
  if (!(await adentro())) return <main className="p-centro"><Logo width={190} tone="negativo" /><Entrada modo={modo()} falla={(await searchParams).falla} /><Link href="/">Volver al sitio</Link></main>;
  const [n, t] = await Promise.all([todas(), trabajos()]);
  const borradores = n.filter(x => !x.publicada);
  return (
    <Marco activo="resumen">
      <h1>Resumen</h1>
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
