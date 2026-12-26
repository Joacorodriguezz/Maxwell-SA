import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { identidad, pedido, type Ingreso } from './google';

/*
 * Quién entra al panel. Con las variables de Google cargadas se entra solo con Google y la clave deja de servir.
 * Sin ellas queda la clave, para probar en una computadora. Sin ninguna, o con Google a medio configurar, el panel está cerrado.
 */
const GALLETA = 'maxwell-panel', PASO = 'maxwell-ingreso', AVISO = 'maxwell-dentro', HORAS = 8;
const env = (k: string) => process.env[k]?.trim() || '';
const correos = () => env('ADMIN_CORREOS').toLowerCase().split(/[\s,;]+/).filter(Boolean);
export type Modo = 'google' | 'clave' | 'incompleto' | 'cerrado';
export function modo(): Modo {
  if (env('GOOGLE_CLIENT_ID') || env('GOOGLE_CLIENT_SECRET')) return env('GOOGLE_CLIENT_ID') && env('GOOGLE_CLIENT_SECRET') && env('SESION_SECRETO').length >= 32 && correos().length ? 'google' : 'incompleto';
  return env('ADMIN_CLAVE') ? 'clave' : 'cerrado';
}

const iguales = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
/** El uso forma parte de la firma: una galleta del ingreso no sirve como sesión, ni una sesión con clave en modo Google. */
const firma = (uso: string, x: string) => createHmac('sha256', modo() === 'google' ? env('SESION_SECRETO') : env('ADMIN_CLAVE')).update(`${uso}.${x}`).digest('base64url');
const sellar = (uso: string, dato: object) => { const x = Buffer.from(JSON.stringify(dato)).toString('base64url'); return `${x}.${firma(uso, x)}`; };
function abrir<T extends { vence: number }>(uso: string, s = ''): T | null {
  const [x = '', f = ''] = s.split('.'); if (!x || !iguales(f, firma(uso, x))) return null;
  const d = JSON.parse(Buffer.from(x, 'base64url').toString()) as T; return d.vence > Date.now() ? d : null;
}
// Con https la sesión viaja solo cifrada. Por http (la prueba en la red local) el navegador no guardaría una galleta segura.
const https = async () => (await headers()).get('x-forwarded-proto') !== 'http';
async function abrirSesion(correo: string) {
  const c = await cookies(), secure = await https(), maxAge = HORAS * 3600;
  // lax y no strict: al volver de Google, el navegador no enviaría una galleta strict.
  c.set(GALLETA, sellar(modo(), { correo, vence: Date.now() + maxAge * 1000 }), { httpOnly: true, sameSite: 'lax', secure, path: '/admin', maxAge });
  // Visible para el menú del sitio: solo cambia el texto del enlace.
  c.set(AVISO, '1', { sameSite: 'lax', secure, path: '/', maxAge });
}

let fallos = 0, hasta = 0;
export async function entrar(intento: string): Promise<string | null> {
  if (modo() !== 'clave') return 'El ingreso con clave no está habilitado.';
  if (Date.now() < hasta) return 'Hubo varios intentos fallidos. Espere un minuto y vuelva a probar.';
  if (!iguales(intento, env('ADMIN_CLAVE'))) { if (++fallos >= 5) { fallos = 0; hasta = Date.now() + 60_000; } return 'La clave no es correcta.'; }
  fallos = 0; await abrirSesion(''); return null;
}

/** Adónde vuelve Google. Tiene que ser igual a la cargada en Google Cloud. */
async function vuelta() {
  const h = await headers(), sitio = env('SITIO_URL') || `${(await https()) ? 'https' : 'http'}://${h.get('host')}`;
  return `${sitio.replace(/\/+$/, '')}/admin/google`;
}
/** Empieza el ingreso y devuelve la dirección de Google, o null si no está configurado. */
export async function irAGoogle(): Promise<string | null> {
  if (modo() !== 'google') return null;
  const { url, ingreso } = pedido(env('GOOGLE_CLIENT_ID'), await vuelta());
  (await cookies()).set(PASO, sellar('ingreso', { ...ingreso, vence: Date.now() + 600_000 }), { httpOnly: true, sameSite: 'lax', secure: await https(), path: '/admin', maxAge: 600 });
  return url;
}
export type Falla = 'vencido' | 'google' | 'cuenta';
/** Termina el ingreso. Devuelve null si entró. */
export async function volverDeGoogle(q: URLSearchParams): Promise<Falla | null> {
  if (modo() !== 'google') return 'google';
  const c = await cookies(), i = abrir<Ingreso & { vence: number }>('ingreso', c.get(PASO)?.value); c.delete({ name: PASO, path: '/admin' });
  if (!i || !iguales(q.get('state') ?? '', i.estado)) return 'vencido';
  const codigo = q.get('code'); if (!codigo) return 'google';
  let correo: string | null = null;
  try { correo = await identidad(codigo, i, await vuelta(), { id: env('GOOGLE_CLIENT_ID'), secreto: env('GOOGLE_CLIENT_SECRET') }); } catch (e) { console.error('Ingreso con Google', (e as Error).message); return 'google'; }
  if (!correo || !correos().includes(correo)) return 'cuenta';
  await abrirSesion(correo); return null;
}

/** La sesión abierta, o null. El correo se vuelve a comparar con la lista: sacarlo de ADMIN_CORREOS corta el acceso aunque la sesión siga vigente. */
export async function sesion(): Promise<{ correo: string } | null> {
  // Las galletas se leen antes que nada: así Next arma el panel en cada pedido y no lo deja fijo al compilar, cuando todavía no están las claves.
  const galleta = (await cookies()).get(GALLETA)?.value, m = modo(); if (m !== 'google' && m !== 'clave') return null;
  const s = abrir<{ correo: string; vence: number }>(m, galleta);
  return s && (m === 'clave' || correos().includes(s.correo)) ? { correo: s.correo } : null;
}
export const adentro = async () => !!(await sesion());
/** Para páginas y acciones del panel: sin sesión, vuelve a la entrada. */
export const exigir = async () => { if (!(await adentro())) redirect('/admin'); };
export const salir = async () => { const c = await cookies(); c.delete({ name: GALLETA, path: '/admin' }); c.delete({ name: AVISO, path: '/' }); };
