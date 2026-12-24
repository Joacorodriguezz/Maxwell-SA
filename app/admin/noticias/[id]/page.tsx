import Link from 'next/link';
import { notFound } from 'next/navigation';
import { todas } from '@/lib/noticias';
import { exigir } from '@/lib/sesion';
import { Marco } from '../../Marco';
import { Editor } from './Editor';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigir();
  const { id } = await params, n = id === 'nueva' ? null : (await todas()).find(x => x.id === id);
  if (n === undefined) notFound();
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  return <Marco activo="noticias"><Link className="p-volver" href="/admin/noticias">Volver a noticias</Link><h1>{n ? 'Editar noticia' : 'Nueva noticia'}</h1><Editor n={n} hoy={hoy} /></Marco>;
}
