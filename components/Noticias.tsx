import Link from 'next/link';
import { fechaLarga, type Noticia } from '@/lib/tipos';

export const Foto = ({ n, primera }: { n: Pick<Noticia, 'foto' | 'alt'>; primera?: boolean }) => (
  <div className="n-foto">{n.foto && <img src={`/fotos/${n.foto}`} alt={n.alt} loading={primera ? 'eager' : 'lazy'} />}</div>
);
export const Datos = ({ n }: { n: Noticia }) => (
  <p className="n-datos"><span className="cat">{n.categoria}</span><time dateTime={n.fecha}>{fechaLarga(n.fecha)}</time>{n.muestra && <span className="n-muestra">Nota de muestra</span>}</p>
);

/** La nota fijada en grande y las demás en grilla. */
export function ListaNoticias({ notas, nivel = 'h3' }: { notas: Noticia[]; nivel?: 'h2' | 'h3' }) {
  const H = nivel;
  if (!notas.length) return <p className="n-vacia">Todavía no hay noticias publicadas.</p>;
  const [primera, ...resto] = notas;
  return (
    <>
      <article className="n-fijada">
        <Foto n={primera} />
        <div>{primera.fijada && <p className="n-chincheta">Nota fijada</p>}<Datos n={primera} /><H><Link href={`/noticias/${primera.id}`}>{primera.titulo}</Link></H><p>{primera.bajada}</p></div>
      </article>
      {resto.length > 0 && <div className="n-grilla">{resto.map(n => <article key={n.id}><Foto n={n} /><Datos n={n} /><H><Link href={`/noticias/${n.id}`}>{n.titulo}</Link></H><p>{n.bajada}</p></article>)}</div>}
    </>
  );
}
