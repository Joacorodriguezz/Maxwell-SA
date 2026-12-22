import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../noticias.css';
import './admin.css';

export const metadata: Metadata = { title: 'Panel de noticias | Maxwell S.A.', robots: { index: false, follow: false } };
export default function Layout({ children }: { children: ReactNode }) { return <div className="panel">{children}</div>; }
