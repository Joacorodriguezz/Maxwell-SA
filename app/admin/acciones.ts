'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cambiar, guardarFoto, todas } from '@/lib/noticias';
import { cambiarConsultas } from '@/lib/consultas';
import { entrar, exigir, salir } from '@/lib/sesion';
import { CATEGORIAS, ESTADOS, RUBROS, type Consulta, type EstadoConsulta, type Noticia, type Trabajo } from '@/lib/tipos';
import { cambiarTrabajos } from '@/lib/trabajos';

export type Estado = { error?: string };
// Cada acción se puede llamar desde afuera del panel: todas empiezan por exigir().
const refrescar = () => { revalidatePath('/'); revalidatePath('/noticias'); revalidatePath('/noticias/[slug]', 'page'); revalidatePath('/admin', 'layout'); };
const ident = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);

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
    const base = ident(titulo) || 'nota';
    let nuevo = id || (base === 'nueva' ? 'nueva-nota' : base); if (!id) for (let i = 2; l.some(n => n.id === nuevo); i++) nuevo = `${base}-${i}`;
    const nota: Noticia = { id: nuevo, titulo, bajada, texto, categoria, fecha, foto, alt, fijada, publicada, ...(previa?.muestra && { muestra: true }) };
    return [...l.filter(n => n.id !== id).map(n => (fijada ? { ...n, fijada: false } : n)), nota];
  });
  refrescar(); redirect('/admin/noticias');
}

const deLista = async (d: FormData, f: (l: Noticia[], id: string) => Noticia[]) => { await exigir(); const id = String(d.get('id')); await cambiar(l => (l.some(n => n.id === id) ? f(l, id) : l)); refrescar(); };
/** Hay una sola nota fijada: fijar una suelta la anterior. */
export async function fijar(d: FormData) { await deLista(d, (l, id) => l.map(n => ({ ...n, fijada: n.id === id ? !n.fijada : false }))); }
export async function alternar(d: FormData) { await deLista(d, (l, id) => l.map(n => (n.id === id ? { ...n, publicada: !n.publicada } : n))); }
export async function eliminar(d: FormData) { await deLista(d, (l, id) => l.filter(n => n.id !== id)); }

/* Consultas */
const deConsulta = async (d: FormData, f: (c: Consulta) => Consulta | null) => { await exigir(); const id = String(d.get('id')); await cambiarConsultas(l => l.flatMap(c => (c.id === id ? f(c) ?? [] : c))); revalidatePath('/admin', 'layout'); };
export async function mover(d: FormData) { const e = String(d.get('estado')); if (Object.hasOwn(ESTADOS, e)) await deConsulta(d, c => ({ ...c, estado: e as EstadoConsulta })); }
export async function anotar(d: FormData) { await deConsulta(d, c => ({ ...c, nota: String(d.get('nota') ?? '').trim().slice(0, 2000) })); }
export async function borrarConsulta(d: FormData) { await deConsulta(d, () => null); }

/* Trabajos */
export async function guardarTrabajo(_: Estado, d: FormData): Promise<Estado> {
  await exigir();
  const t = (k: string, max: number) => String(d.get(k) ?? '').trim().slice(0, max), id = t('id', 90), titulo = t('titulo', 140), lugar = t('lugar', 90), cliente = t('cliente', 90), rubro = RUBROS.find(r => r === t('rubro', 40));
  if (!titulo || !cliente) return { error: 'Faltan el nombre del trabajo o el cliente.' };
  if (!rubro) return { error: 'Elija una especialidad.' };
  let falta = false;
  await cambiarTrabajos(l => {
    if (id) { falta = !l.some(x => x.id === id); return l.map(x => (x.id === id ? { ...x, titulo, lugar, cliente, rubro, visible: d.get('visible') === 'on' } : x)); }
    let nuevo = ident(titulo) || 'trabajo'; if (nuevo === 'nuevo') nuevo = 'trabajo-nuevo'; const base = nuevo; for (let i = 2; l.some(x => x.id === nuevo); i++) nuevo = `${base}-${i}`;
    return [{ id: nuevo, rubro, titulo, lugar, cliente, visible: d.get('visible') === 'on' }, ...l];
  });
  if (falta) return { error: 'Este trabajo ya no existe.' };
  refrescar(); redirect('/admin/trabajos');
}
const deTrabajo = async (d: FormData, f: (t: Trabajo) => Trabajo | null) => { await exigir(); const id = String(d.get('id')); await cambiarTrabajos(l => l.flatMap(t => (t.id === id ? f(t) ?? [] : t))); refrescar(); };
export async function mostrarTrabajo(d: FormData) { await deTrabajo(d, t => ({ ...t, visible: !t.visible })); }
export async function borrarTrabajo(d: FormData) { await deTrabajo(d, () => null); }
