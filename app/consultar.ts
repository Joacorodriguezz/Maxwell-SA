'use server';
import { headers } from 'next/headers';
import { demasiados, esPersona, mandar } from '@/lib/envios';

export type Envio = { ok?: true; error?: string; /** No se pudo mandar: se ofrece el correo. */ porCorreo?: true };
const VENTANA = 10 * 60_000, MAXIMO = 5, CORREO = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;

/** Formulario de contacto del sitio: manda la consulta por correo a la empresa. Es público: valida todo, descarta robots y limita los envíos seguidos. */
export async function consultar(_: Envio, d: FormData): Promise<Envio> {
  const t = (k: string, max: number) => String(d.get(k) ?? '').trim().slice(0, max);
  if (t('web', 200)) return { ok: true }; // campo trampa: solo lo completan los robots
  const nombre = t('nombre', 80), empresa = t('empresa', 80), contacto = t('contacto', 120), mensaje = t('mensaje', 3000).replace(/\r/g, ''), correo = CORREO.test(contacto);
  if (!nombre || !mensaje) return { error: 'Faltan su nombre o la consulta.' };
  if (!correo && (/[^\d\s()+\-.]/.test(contacto) || contacto.replace(/\D/g, '').length < 8)) return { error: 'Revise el correo o el teléfono: lo necesitamos para responderle.' };
  try {
    // Cloudflare pone la dirección real en cf-connecting-ip y pisa la que mande el visitante.
    const ip = (await headers()).get('cf-connecting-ip');
    if (!(await esPersona(String(d.get('comprobante') ?? ''), ip))) return { error: 'No pudimos comprobar que el envío lo hace una persona. Vuelva a intentarlo o escríbanos por correo.', porCorreo: true };
    if (await demasiados(ip || 'local', VENTANA, MAXIMO)) return { error: 'Ya recibimos varias consultas suyas. Espere unos minutos o escríbanos por correo.', porCorreo: true };
    await mandar(`Consulta de ${nombre}${empresa && `, ${empresa}`}`, [`Nombre: ${nombre}`, empresa && `Empresa: ${empresa}`, `${correo ? 'Correo' : 'Teléfono'}: ${contacto}`, '', mensaje, '', '--', 'Enviado desde el formulario de contacto del sitio web.'].filter((x, i) => x || i > 2).join('\n'), correo ? contacto : undefined);
  } catch (e) { console.error('Consulta sin enviar', (e as Error).message); return { error: 'No pudimos enviar la consulta. Puede mandarla por correo con lo que ya escribió.', porCorreo: true }; }
  return { ok: true };
}
