import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

/* Una sola clave, en la variable ADMIN_CLAVE. Sin esa variable, el panel queda cerrado. */
const GALLETA = 'maxwell-panel', AVISO = 'maxwell-dentro', HORAS = 12;
const clave = () => process.env.ADMIN_CLAVE || null;
const iguales = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const firma = (vence: string, k: string) => createHmac('sha256', k).update(vence).digest('hex');

let fallos = 0, hasta = 0;
export async function entrar(intento: string): Promise<string | null> {
  const k = clave(); if (!k) return 'El panel no está habilitado en esta versión de prueba.';
  if (Date.now() < hasta) return 'Hubo varios intentos fallidos. Espere un minuto y vuelva a probar.';
  if (!iguales(intento, k)) { if (++fallos >= 5) { fallos = 0; hasta = Date.now() + 60_000; } return 'La clave no es correcta.'; }
  // Con https la sesión viaja solo cifrada. Por http (la prueba en la red local) el navegador no guardaría una galleta segura.
  const secure = (await headers()).get('x-forwarded-proto') !== 'http';
  fallos = 0; const vence = String(Date.now() + HORAS * 3_600_000);
  (await cookies()).set(GALLETA, `${vence}.${firma(vence, k)}`, { httpOnly: true, sameSite: 'strict', secure, path: '/admin', maxAge: HORAS * 3600 });
  // Visible para el menú del sitio: solo cambia el texto del enlace.
  (await cookies()).set(AVISO, '1', { sameSite: 'strict', secure, path: '/', maxAge: HORAS * 3600 });
  return null;
}
export async function adentro() {
  const k = clave(), [vence = '', f = ''] = ((await cookies()).get(GALLETA)?.value ?? '').split('.');
  return !!k && Number(vence) > Date.now() && iguales(f, firma(vence, k));
}
/** Para páginas y acciones del panel: sin sesión, vuelve a la entrada. */
export const exigir = async () => { if (!(await adentro())) redirect('/admin'); };
export const salir = async () => { const c = await cookies(); c.delete({ name: GALLETA, path: '/admin' }); c.delete({ name: AVISO, path: '/' }); };
