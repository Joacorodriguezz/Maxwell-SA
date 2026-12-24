import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { consultas } from '@/lib/consultas';
import { sesion } from '@/lib/sesion';
import { cerrar } from './acciones';

const PARTES = [['resumen', '/admin', 'Resumen'], ['consultas', '/admin/consultas', 'Consultas'], ['noticias', '/admin/noticias', 'Noticias'], ['trabajos', '/admin/trabajos', 'Trabajos']] as const;

/** Menú del panel. Se usa solo en páginas que ya comprobaron la sesión. */
export async function Marco({ activo, children }: { activo: (typeof PARTES)[number][0]; children: ReactNode }) {
  const correo = (await sesion())?.correo, nuevas = (await consultas()).filter(c => c.estado === 'nueva').length;
  return (
    <div className="p-marco">
      <header className="p-lado">
        <Logo width={150} tone="negativo" />
        <nav aria-label="Panel">{PARTES.map(([id, h, t]) => <Link key={id} href={h} aria-current={id === activo ? 'page' : undefined}>{t}{id === 'consultas' && nuevas > 0 && <b aria-label={`${nuevas} nuevas`}>{nuevas}</b>}</Link>)}</nav>
        <div className="p-salir">{correo && <span>{correo}</span>}<Link href="/" target="_blank">Ver el sitio</Link><form action={cerrar}><button>Salir</button></form></div>
      </header>
      <main className="p-cuerpo">{children}</main>
    </div>
  );
}
