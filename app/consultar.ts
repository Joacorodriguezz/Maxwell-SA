'use server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { cambiarConsultas } from '@/lib/consultas';

export type Envio = { ok?: true; error?: string; /** No se pudo guardar: se ofrece el correo. */ porCorreo?: true };
const VENTANA = 10 * 60_000, MAXIMO = 5, TOPE = 3000, envios = new Map<string, number[]>();

/** Formulario de contacto del sitio. Es público: valida todo y limita los envíos seguidos. */
export async function consultar(_: Envio, d: FormData): Promise<Envio> {
  const t = (k: string, max: number) => String(d.get(k) ?? '').trim().slice(0, max);
  if (t('web', 200)) return { ok: true }; // campo trampa: solo lo completan los robots
  const nombre = t('nombre', 80), empresa = t('empresa', 80), contacto = t('contacto', 120), mensaje = t('mensaje', 3000).replace(/\r/g, '');
  if (!nombre || !mensaje) return { error: 'Faltan su nombre o la consulta.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contacto) && (/[^\d\s()+\-.]/.test(contacto) || contacto.replace(/\D/g, '').length < 8)) return { error: 'Revise el correo o el teléfono: lo necesitamos para responderle.' };
  const quien = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local', ahora = Date.now();
  for (const [k, v] of envios) if (ahora - v.at(-1)! > VENTANA) envios.delete(k);
  const previos = (envios.get(quien) ?? []).filter(x => ahora - x < VENTANA);
  if (previos.length >= MAXIMO) return { error: 'Ya recibimos varias consultas suyas. Espere unos minutos o escríbanos por correo.', porCorreo: true };
  try {
    await cambiarConsultas(l => { if (l.length >= TOPE) throw new Error('Bandeja llena'); return [...l, { id: randomUUID(), fecha: new Date(ahora).toISOString(), nombre, empresa, contacto, mensaje, estado: 'nueva', nota: '' }]; });
  } catch (e) { console.error('Consulta sin guardar', (e as Error).message); return { error: 'No pudimos guardar la consulta. Puede enviarla por correo con lo que ya escribió.', porCorreo: true }; }
  envios.set(quien, [...previos, ahora]); revalidatePath('/admin', 'layout');
  return { ok: true };
}
