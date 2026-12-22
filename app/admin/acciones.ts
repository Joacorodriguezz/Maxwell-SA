'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cambiar, guardarFoto, todas } from '@/lib/noticias';
import { adentro, entrar, salir } from '@/lib/sesion';
import { CATEGORIAS, type Noticia } from '@/lib/tipos';

export type Estado = { error?: string };
// Cada acción se puede llamar desde afuera del panel: todas comprueban la sesión.
const exigir = async () => { if (!(await adentro())) redirect('/admin'); };
const refrescar = () => { revalidatePath('/'); revalidatePath('/noticias'); revalidatePath('/noticias/[slug]', 'page'); revalidatePath('/admin'); };

export async function ingresar(_: Estado, d: FormData): Promise<Estado> {
  const error = await entrar(String(d.get('clave') ?? '')); if (error) return { error };
  redirect('/admin');
}
export async function cerrar() { await salir(); redirect('/admin'); }

export async function guardar(_: Estado, d: FormData): Promise<Estado> {
  await exigir();
  const t = (k: string, max: number) => String(d.get(k) ?? '').trim().slice(0, max), id = t('id', 90);
  const titulo = t('titulo', 120), bajada = t('bajada', 260), texto = t('texto', 20000).replace(/\r/g, ''), alt = t('alt', 200), fecha = t('fecha', 10);
  const categoria = CATEGORIAS.find(c => c === t('categoria', 40)), publicada = d.get('modo') === 'publicar', fijada = d.get('fijada') === 'on';
  if (!titulo) return { error: 'Escriba un título.' };
  if (!categoria) return { error: 'Elija una categoría.' };
  if (!/^\d{4}-\d\d-\d\d$/.test(fecha) || Number.isNaN(Date.parse(fecha))) return { error: 'Revise la fecha.' };
  if (publicada && (!bajada || !texto)) return { error: 'Para publicar faltan el resumen o el texto. Puede guardarla como borrador.' };
  const previa = id ? (await todas()).find(n => n.id === id) : undefined;
  if (id && !previa) return { error: 'Esta nota ya no existe.' };
  let foto = d.get('sinFoto') === 'on' ? '' : previa?.foto ?? '';
  const f = d.get('foto');
  if (f instanceof File && f.size) { const n = await guardarFoto(f); if (!n) return { error: 'La foto tiene que ser JPG, PNG o WebP.' }; foto = n; }
  if (foto && !alt) return { error: 'Describa la foto en pocas palabras. La descripción la leen quienes no pueden verla.' };
  await cambiar(l => {
    const base = titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'nota';
    let nuevo = id || (base === 'nueva' ? 'nueva-nota' : base); if (!id) for (let i = 2; l.some(n => n.id === nuevo); i++) nuevo = `${base}-${i}`;
    const nota: Noticia = { id: nuevo, titulo, bajada, texto, categoria, fecha, foto, alt, fijada, publicada, ...(previa?.muestra && { muestra: true }) };
    return [...l.filter(n => n.id !== id).map(n => (fijada ? { ...n, fijada: false } : n)), nota];
  });
  refrescar(); redirect('/admin');
}

const deLista = async (d: FormData, f: (l: Noticia[], id: string) => Noticia[]) => { await exigir(); const id = String(d.get('id')); await cambiar(l => (l.some(n => n.id === id) ? f(l, id) : l)); refrescar(); };
/** Hay una sola nota fijada: fijar una suelta la anterior. */
export async function fijar(d: FormData) { await deLista(d, (l, id) => l.map(n => ({ ...n, fijada: n.id === id ? !n.fijada : false }))); }
export async function alternar(d: FormData) { await deLista(d, (l, id) => l.map(n => (n.id === id ? { ...n, publicada: !n.publicada } : n))); }
export async function eliminar(d: FormData) { await deLista(d, (l, id) => l.filter(n => n.id !== id)); }
