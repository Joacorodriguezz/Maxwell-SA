/** Comprobación contra robots de Cloudflare Turnstile. Casi siempre es invisible; si duda, muestra una casilla en `lugar`. */
type Opciones = { sitekey: string; action: string; execution: 'execute'; appearance: 'interaction-only'; retry: 'never'; 'refresh-expired': 'never'; 'refresh-timeout': 'never'; 'response-field': false; theme: 'light'; size: 'flexible'; language: string; callback: (t: string) => void; 'error-callback': () => boolean; 'timeout-callback': () => void; 'unsupported-callback': () => void };
type Turnstile = { render: (e: HTMLElement, o: Opciones) => string | undefined; execute: (id: string) => void; remove: (id: string) => void };
declare global { interface Window { turnstile?: Turnstile } }

// La clave del sitio es pública. En esta computadora se usa la de prueba de Cloudflare, que siempre aprueba.
const CLAVE = '0x4AAAAAAHB2C9XbyDNkEzJ7', PRUEBA = '1x00000000000000000000AA';
let carga: Promise<void> | undefined;

/** Baja el programa de Cloudflare una sola vez. Se llama al tocar el formulario, para no demorar la portada. */
export function preparar() {
  return (carga ??= new Promise<void>((listo, falla) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = () => listo();
    s.onerror = () => { carga = undefined; s.remove(); falla(new Error('Turnstile no cargó')); };
    document.head.append(s);
  }));
}

/** Devuelve el comprobante para mandar al servidor, o vacío si no se pudo obtener. */
export async function comprobar(lugar: HTMLElement): Promise<string> {
  try { await preparar(); } catch { return ''; }
  const t = window.turnstile; if (!t) return '';
  let id: string | undefined;
  const r = await new Promise<string>(listo => {
    const nada = () => listo('');
    id = t.render(lugar, { sitekey: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? PRUEBA : CLAVE, action: 'contacto', execution: 'execute', appearance: 'interaction-only', retry: 'never', 'refresh-expired': 'never', 'refresh-timeout': 'never', 'response-field': false, theme: 'light', size: 'flexible', language: 'es', callback: listo, 'error-callback': () => { nada(); return true; }, 'timeout-callback': nada, 'unsupported-callback': nada });
    if (id) t.execute(id); else nada();
  });
  if (id) t.remove(id);
  return r;
}
