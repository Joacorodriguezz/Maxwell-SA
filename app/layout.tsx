import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { GUION } from '../components/guion';
import './brand/tokens.css';
import './brand/logo.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Maxwell S.A. | Servicios de Ingeniería y Obra',
  description: 'Proyectos integrales de ingeniería en La Plata: procesos, estructuras, cañerías, electricidad, instrumentación y saneamiento.',
  robots: { index: false }, // Prototipo: quitar al publicar.
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es-AR" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: GUION }} />{children}</body></html>;
}
