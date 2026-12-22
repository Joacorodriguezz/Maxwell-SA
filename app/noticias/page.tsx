import type { Metadata } from 'next';
import { Cabecera } from '@/components/Cabecera';
import { ListaNoticias } from '@/components/Noticias';
import { Pie } from '@/components/Pie';
import { publicadas } from '@/lib/noticias';
import '../inicio.css';
import '../noticias.css';

export const metadata: Metadata = { title: 'Noticias | Maxwell S.A.', robots: { index: false } };
export default async function Page() {
  return <><Cabecera /><main className="n-pagina"><h1>Noticias</h1><ListaNoticias notas={await publicadas()} nivel="h2" /></main><Pie /></>;
}
