import type { Trabajo } from '@/lib/tipos';
import { DESTACADOS } from './contenido';

/** alto: altura óptica del logo, en px, para que todos pesen parecido. */
type Logo = { archivo: string; alto: number };
export type Cliente = { nombre: string; corto: string; logo?: Logo; trabajos: { titulo: string; lugar: string }[] };

const FICHA: [nombre: string, corto: string, logo?: Logo][] = [
  ['YPF S.A.', 'YPF', { archivo: 'ypf.svg', alto: 46 }],
  ['Ford Motors Co.', 'Ford', { archivo: 'ford.svg', alto: 52 }],
  ['Tisico S.A.', 'Tisico', { archivo: 'tisico.svg', alto: 50 }],
  ['Flowserve S.A.', 'Flowserve', { archivo: 'flowserve.svg', alto: 50 }],
  ['BAGSA', 'BAGSA', { archivo: 'bagsa.png', alto: 46 }],
  ['Indunor S.A.', 'Indunor', { archivo: 'indunor.png', alto: 78 }], ['Petroken S.A.', 'Petroken', { archivo: 'petroken.png', alto: 54 }], ['Deca Electromecánica', 'Deca Electromecánica', { archivo: 'deca.png', alto: 40 }],
  ['Cooperativa Eléctrica de Punta Indio', 'Cooperativa Eléctrica de Punta Indio', { archivo: 'punta-indio.svg', alto: 56 }], ['Ronza Ingeniería S.A.', 'Ronza Ingeniería', { archivo: 'ronza.png', alto: 72 }], ['Tisea S.A.', 'Tisea'],
  ['Sicem S.R.L.', 'Sicem'], ['Gelvez S.R.L.', 'Gelvez', { archivo: 'gelvez.png', alto: 52 }], ['ICYM S.A.', 'ICYM', { archivo: 'icym.png', alto: 62 }], ['Trexcin Construcciones S.A.', 'Trexcin Construcciones', { archivo: 'trexcin.png', alto: 74 }],
  ['Ingeniería y Construcciones Alsina S.A.', 'Ingeniería y Construcciones Alsina', { archivo: 'alsina.png', alto: 74 }],
];
export const NOMBRES = FICHA.map(([n]) => n);

/** Cada cliente con lo que se hizo para él. Los que se agregan desde el panel aparecen al final, con el nombre escrito. */
export function clientes(trabajos: Trabajo[]): Cliente[] {
  const nuevos = [...new Set(trabajos.map(t => t.cliente))].filter(n => !NOMBRES.includes(n)).map(n => [n, n] as (typeof FICHA)[number]);
  return [...FICHA, ...nuevos].map(([nombre, corto, logo]) => ({
    nombre, corto, logo,
    trabajos: [...DESTACADOS.filter(d => d.cliente === nombre).map(d => ({ titulo: d.titulo, lugar: '' })), ...trabajos.filter(t => t.cliente === nombre).map(t => ({ titulo: t.titulo, lugar: t.lugar }))],
  })).filter(c => c.trabajos.length);
}
