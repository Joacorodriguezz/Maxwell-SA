import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { todas } from '@/lib/noticias';
import { adentro } from '@/lib/sesion';
import { fechaLarga } from '@/lib/tipos';
import { alternar, cerrar, eliminar, fijar } from './acciones';
import { Entrada } from './Entrada';

export default async function Page() {
  if (!(await adentro())) return <main className="p-centro"><Logo width={190} tone="negativo" /><Entrada /><Link href="/">Volver al sitio</Link></main>;
  const l = await todas(), borradores = l.filter(n => !n.publicada).length;
  return (
    <>
      <header className="p-cab"><Logo width={130} /><nav><Link href="/noticias" target="_blank">Ver el sitio</Link><form action={cerrar}><button>Salir</button></form></nav></header>
      <main className="p-cuerpo">
        <div className="p-titulo"><div><h1>Noticias</h1><p>{l.length - borradores} publicadas y {borradores} en borrador</p></div><Link className="boton" href="/admin/nueva">Escribir una noticia</Link></div>
        <ul className="p-lista">
          {l.map(n => (
            <li key={n.id}>
              <div className="p-mini">{n.foto && <img src={`/fotos/${n.foto}`} alt="" />}</div>
              <div className="p-info"><h2><Link href={`/admin/${n.id}`}>{n.titulo}</Link></h2><p>{n.categoria}, {fechaLarga(n.fecha)}</p><p className="p-marcas"><span data-si={n.publicada || undefined}>{n.publicada ? 'Publicada' : 'Borrador'}</span>{n.fijada && <span className="p-fija">Fijada</span>}{n.muestra && <span>De muestra</span>}</p></div>
              <div className="p-acc">
                <Link href={`/admin/${n.id}`}>Editar</Link>
                <form action={fijar}><input type="hidden" name="id" value={n.id} /><button>{n.fijada ? 'Soltar' : 'Fijar'}</button></form>
                <form action={alternar}><input type="hidden" name="id" value={n.id} /><button>{n.publicada ? 'Pasar a borrador' : 'Publicar'}</button></form>
                <details><summary>Eliminar</summary><form action={eliminar}><input type="hidden" name="id" value={n.id} /><p>No se puede deshacer.</p><button>Sí, eliminar</button></form></details>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
