'use client';
import { useActionState, useState } from 'react';
import type { Modo } from '@/lib/sesion';
import { ingresar } from './acciones';

const FALLAS: Record<string, string> = {
  cuenta: 'Esa cuenta de Google no tiene acceso al panel. Pruebe con la cuenta autorizada.',
  vencido: 'El ingreso venció o se abrió en otra pestaña. Vuelva a intentarlo.',
  google: 'No se pudo completar el ingreso con Google. Vuelva a intentarlo.',
};

function ConClave() {
  const [e, accion, espera] = useActionState(ingresar, {}), [ver, setVer] = useState(false);
  return (
    <form action={accion}>
      <div className="p-clave"><label>Clave<input type={ver ? 'text' : 'password'} name="clave" required autoFocus autoComplete="current-password" autoCapitalize="none" spellCheck={false} aria-invalid={!!e.error || undefined} /></label><button type="button" aria-pressed={ver} onClick={() => setVer(!ver)}>{ver ? 'Ocultar clave' : 'Mostrar clave'}</button></div>
      {e.error && <p className="p-error" role="alert">{e.error}</p>}
      <button className="boton" disabled={espera}>{espera ? 'Entrando' : 'Entrar'}</button>
    </form>
  );
}

export function Entrada({ modo, falla }: { modo: Modo; falla?: string }) {
  const error = falla && Object.hasOwn(FALLAS, falla) ? FALLAS[falla] : null;
  return (
    <div className="p-entrada">
      <h1>Iniciar sesión</h1><p>Es el acceso de la empresa a consultas, noticias y trabajos.</p>
      {error && <p className="p-error" role="alert">{error}</p>}
      {modo === 'google' && (
        // Un enlace común, no <Link>: la precarga empezaría un ingreso sin que nadie lo pida.
        <a className="p-google" href="/admin/entrar">
          <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
          Entrar con Google
        </a>
      )}
      {modo === 'clave' && <ConClave />}
      {modo === 'incompleto' && <p className="p-error">El ingreso con Google está a medio configurar. Revise las variables del servidor.</p>}
      {modo === 'cerrado' && <p className="p-error">El panel no está habilitado en esta versión de prueba.</p>}
    </div>
  );
}
