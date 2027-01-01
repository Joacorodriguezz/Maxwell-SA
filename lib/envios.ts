import 'server-only';
import { createHash } from 'node:crypto';
import { nube } from './archivo';

/** Anota un envío del formulario y dice si esa conexión ya hizo demasiados en la ventana de tiempo. */
export async function demasiados(direccion: string, ventana: number, maximo: number): Promise<boolean> {
  const db = nube().DB, ahora = Date.now(), quien = createHash('sha256').update(`${process.env.SESION_SECRETO ?? ''}.${direccion}`).digest('base64url');
  const [, r] = await db.batch([
    db.prepare('DELETE FROM envios WHERE cuando < ?').bind(ahora - ventana),
    db.prepare('INSERT INTO envios (quien, cuando) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM envios WHERE quien = ?1) < ?3').bind(quien, ahora, maximo),
  ]);
  return !r.meta.changes;
}

// Direcciones del sitio desde las que se acepta el formulario. Van también en el widget de Turnstile.
const SITIOS = ['maxwellsa.ar', 'maxwellsa.com.ar', 'www.maxwellsa.com.ar', 'maxwell-sa.maxwell-sa.workers.dev'];

/** Le pregunta a Cloudflare Turnstile si la comprobación que hizo el navegador es válida. Cada una sirve una sola vez. */
export async function esPersona(comprobante: string, direccion: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) throw new Error('Falta TURNSTILE_SECRET');
  if (!comprobante || comprobante.length > 2048) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret, response: comprobante, ...(direccion && { remoteip: direccion }) }), signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`Turnstile respondió ${r.status}`);
  const x = (await r.json()) as { success: boolean; action?: string; hostname?: string; metadata?: { result_with_testing_key?: boolean } };
  // Las claves de prueba de Cloudflare no devuelven la acción ni el sitio; con la clave real, esa marca no aparece.
  return x.success === true && (x.metadata?.result_with_testing_key === true || (x.action === 'contacto' && SITIOS.includes(x.hostname ?? '')));
}

/** Manda un correo a la empresa con el programa de Google de scripts/correo.gs. `responder` es a quién le llega la respuesta. */
export async function mandar(asunto: string, texto: string, responder?: string) {
  const url = process.env.CORREO_URL, clave = process.env.CORREO_CLAVE;
  if (!url || !clave) throw new Error('Faltan CORREO_URL o CORREO_CLAVE');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clave, asunto: asunto.replace(/\s+/g, ' '), texto, responder }), signal: AbortSignal.timeout(20_000) });
  // Google contesta 200 también cuando falla: vale solo el { ok: true } del programa.
  const x = await r.json().catch(() => null) as { ok?: true; error?: string } | null;
  if (!r.ok || !x?.ok) throw new Error(`Google respondió ${r.status}: ${x?.error ?? 'sin detalle'}`);
}
