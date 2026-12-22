import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cabecera } from '@/components/Cabecera';
import { Datos, Foto } from '@/components/Noticias';
import { Pie } from '@/components/Pie';
import { publicadas } from '@/lib/noticias';
import '../../inicio.css';
import '../../noticias.css';

type Props = { params: Promise<{ slug: string }> };
const buscar = async (p: Props) => { const { slug } = await p.params; return (await publicadas()).find(n => n.id === slug); };
export const generateStaticParams = async () => (await publicadas()).map(n => ({ slug: n.id }));
export async function generateMetadata(p: Props): Promise<Metadata> { const n = await buscar(p); return { title: `${n?.titulo ?? 'Noticia'} | Maxwell S.A.`, description: n?.bajada, robots: { index: false } }; }

export default async function Page(p: Props) {
  const n = await buscar(p); if (!n) notFound();
  const otras = (await publicadas()).filter(x => x.id !== n.id).slice(0, 3);
  return (
    <>
      <Cabecera />
      <main className="n-pagina">
        <article className="n-nota">
          <Datos n={n} /><h1>{n.titulo}</h1><p className="n-bajada">{n.bajada}</p>
          <Foto n={n} primera />
          <div className="n-texto">{n.texto.split(/\n\s*\n/).map((t, i) => <p key={i}>{t}</p>)}</div>
        </article>
        <aside className="n-otras"><h2>Más noticias</h2><div className="n-grilla">{otras.map(o => <article key={o.id}><Foto n={o} /><Datos n={o} /><h3><Link href={`/noticias/${o.id}`}>{o.titulo}</Link></h3></article>)}</div><Link className="enlace" href="/noticias">Ver todas</Link></aside>
      </main>
      <Pie />
    </>
  );
}
