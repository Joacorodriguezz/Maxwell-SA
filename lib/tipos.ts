export const CATEGORIAS = ['Empresa', 'Obras', 'Técnica', 'Búsquedas laborales'] as const;
export type Noticia = {
  id: string; titulo: string; bajada: string; texto: string; categoria: (typeof CATEGORIAS)[number];
  /** AAAA-MM-DD */ fecha: string; foto: string; alt: string; fijada: boolean; publicada: boolean; /** Contenido inventado para el boceto. */ muestra?: boolean;
};
export const fechaLarga = (f: string) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
