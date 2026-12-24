export const CATEGORIAS = ['Empresa', 'Obras', 'Técnica', 'Búsquedas laborales'] as const;
export type Noticia = {
  id: string; titulo: string; bajada: string; texto: string; categoria: (typeof CATEGORIAS)[number];
  /** AAAA-MM-DD */ fecha: string; foto: string; alt: string; fijada: boolean; publicada: boolean; /** Contenido inventado para el boceto. */ muestra?: boolean;
};
export const fechaLarga = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const RUBROS = ['Electricidad', 'Cañerías y procesos', 'Instrumentación', 'Agua y efluentes', 'Civil'] as const;
export type Trabajo = { id: string; rubro: (typeof RUBROS)[number]; titulo: string; lugar: string; cliente: string; visible: boolean };

export const ESTADOS = { nueva: 'Nueva', curso: 'En curso', cerrada: 'Cerrada' } as const;
export type EstadoConsulta = keyof typeof ESTADOS;
export type Consulta = { id: string; /** ISO */ fecha: string; nombre: string; empresa: string; /** Correo o teléfono, como lo escribió. */ contacto: string; mensaje: string; estado: EstadoConsulta; nota: string };
export const fechaHora = (f: string) => new Date(f).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' });
