import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

/* Ingreso con Google (OpenID Connect, código de autorización con PKCE). Google solo confirma quién es la persona: no se piden permisos sobre su correo ni sus archivos. */
const azar = () => randomBytes(32).toString('base64url');
export type Ingreso = { estado: string; nonce: string; verificador: string };

export function pedido(clienteId: string, vuelta: string): { url: string; ingreso: Ingreso } {
  const ingreso = { estado: azar(), nonce: azar(), verificador: azar() };
  const q = new URLSearchParams({
    client_id: clienteId, redirect_uri: vuelta, response_type: 'code', scope: 'openid email', state: ingreso.estado, nonce: ingreso.nonce,
    code_challenge: createHash('sha256').update(ingreso.verificador).digest('base64url'), code_challenge_method: 'S256', prompt: 'select_account',
  });
  return { url: `https://accounts.google.com/o/oauth2/v2/auth?${q}`, ingreso };
}

/** Cambia el código por la identidad y devuelve el correo, o null si algo no cierra. */
export async function identidad(codigo: string, i: Ingreso, vuelta: string, cliente: { id: string; secreto: string }): Promise<string | null> {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({ grant_type: 'authorization_code', code: codigo, client_id: cliente.id, client_secret: cliente.secreto, redirect_uri: vuelta, code_verifier: i.verificador }),
  });
  if (!r.ok) { console.error('Google rechazó el ingreso', r.status, ((await r.json().catch(() => null)) as { error?: string } | null)?.error); return null; }
  const { id_token } = (await r.json()) as { id_token?: string };
  // El token llega directo de Google por TLS, así que su origen ya está probado (OpenID Connect Core, 3.1.3.7). Se comprueba que sea para este sitio, este intento y vigente.
  const t = JSON.parse(Buffer.from(id_token?.split('.')[1] ?? '', 'base64url').toString() || '{}') as Record<string, unknown>;
  const correo = typeof t.email === 'string' ? t.email.toLowerCase() : '';
  const vale = (t.iss === 'https://accounts.google.com' || t.iss === 'accounts.google.com') && t.aud === cliente.id && t.nonce === i.nonce && Number(t.exp) * 1000 > Date.now();
  // Google solo responde por el dueño actual del correo si es de Gmail o de una organización (hd).
  const suyo = t.email_verified === true && (correo.endsWith('@gmail.com') || typeof t.hd === 'string');
  return vale && suyo ? correo : null;
}
