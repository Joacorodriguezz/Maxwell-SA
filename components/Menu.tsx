'use client';
import Link from 'next/link';
import { useRef, useSyncExternalStore } from 'react';

const ENLACES = [['/#nosotros', 'Nosotros'], ['/#servicios', 'Servicios'], ['/#trabajos', 'Trabajos'], ['/#noticias', 'Noticias'], ['/trabajar', 'Trabajar en Maxwell'], ['/#contacto', 'Contacto']];

const sinCambios = () => () => {};
/** El aviso dice solo que hay una sesión abierta: no da acceso a nada. El permiso real lo comprueba el servidor. */
const conSesion = () => /(?:^|; )maxwell-dentro=1/.test(document.cookie);

function Acceso({ alTocar }: { alTocar?: () => void }) {
  const dentro = useSyncExternalStore(sinCambios, conSesion, () => false);
  return <Link className="acceso" href="/admin" prefetch={false} onClick={alTocar}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 10.5a4 4 0 1 0 0-8a4 4 0 0 0 0 8ZM2.5 18a7.5 5.5 0 0 1 15 0" /></svg>{dentro ? 'Ir al panel' : 'Iniciar sesión'}</Link>;
}

export function Menu() {
  const ref = useRef<HTMLDetailsElement>(null);
  const cerrar = () => { if (ref.current) ref.current.open = false; };
  const enlaces = ENLACES.map(([h, t]) => <a key={h} href={h} onClick={cerrar}>{t}</a>);
  return (
    <>
      <nav className="menu-ancho" aria-label="Principal">{enlaces}<Acceso /></nav>
      <details ref={ref} className="menu-movil" onKeyDown={e => { if (e.key === 'Escape') { cerrar(); ref.current?.querySelector('summary')?.focus(); } }}>
        <summary>Menú</summary><nav aria-label="Principal">{enlaces}<Acceso alTocar={cerrar} /></nav>
      </details>
    </>
  );
}
