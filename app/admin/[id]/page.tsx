import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { todas } from '@/lib/noticias';
import { adentro } from '@/lib/sesion';
import { Editor } from './Editor';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await adentro())) redirect('/admin');
  const { id } = await params, n = id === 'nueva' ? null : (await todas()).find(x => x.id === id);
  if (n === undefined) notFound();
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  return <><header className="p-cab"><Logo width={130} /><nav><Link href="/admin">Volver a la lista</Link></nav></header><main className="p-cuerpo"><h1>{n ? 'Editar noticia' : 'Nueva noticia'}</h1><Editor n={n} hoy={hoy} /></main></>;
}
