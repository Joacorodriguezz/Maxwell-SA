import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NOMBRES } from '@/components/clientes-datos';
import { exigir } from '@/lib/sesion';
import { trabajos } from '@/lib/trabajos';
import { Marco } from '../../Marco';
import { Ficha } from './Ficha';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await exigir();
  const { id } = await params, l = await trabajos(), t = id === 'nuevo' ? null : l.find(x => x.id === id);
  if (t === undefined) notFound();
  return <Marco activo="trabajos"><Link className="p-volver" href="/admin/trabajos">Volver a trabajos</Link><h1>{t ? 'Editar trabajo' : 'Nuevo trabajo'}</h1><Ficha t={t} clientes={[...new Set([...NOMBRES, ...l.map(x => x.cliente)])].sort((a, b) => a.localeCompare(b))} /></Marco>;
}
