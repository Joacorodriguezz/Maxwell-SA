'use client';
import { useActionState, useState } from 'react';
import { ingresar } from './acciones';

export function Entrada() {
  const [e, accion, espera] = useActionState(ingresar, {}), [ver, setVer] = useState(false);
  return (
    <form className="p-entrada" action={accion}>
      <h1>Iniciar sesión</h1><p>Es el acceso de la empresa a consultas, noticias y trabajos.</p>
      <div className="p-clave"><label>Clave<input type={ver ? 'text' : 'password'} name="clave" required autoFocus autoComplete="current-password" autoCapitalize="none" spellCheck={false} aria-invalid={!!e.error || undefined} /></label><button type="button" aria-pressed={ver} onClick={() => setVer(!ver)}>{ver ? 'Ocultar clave' : 'Mostrar clave'}</button></div>
      {e.error && <p className="p-error" role="alert">{e.error}</p>}
      <button className="boton" disabled={espera}>{espera ? 'Entrando' : 'Entrar'}</button>
    </form>
  );
}
