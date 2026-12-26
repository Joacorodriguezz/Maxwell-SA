import 'server-only';
import { randomUUID } from 'node:crypto';
import { lista, nube } from './archivo';
import type { Noticia } from './tipos';

const archivo = lista<Noticia>('noticias');
export const cambiar = archivo.cambiar;
export const NOMBRE_FOTO = /^[a-z0-9-]+\.(jpg|png|webp)$/;

/** Todas, con la fijada primero y después de la más nueva a la más vieja. */
export async function todas(): Promise<Noticia[]> {
  return (await archivo.leer()).sort((a, b) => Number(b.fijada) - Number(a.fijada) || b.fecha.localeCompare(a.fecha));
}
export const publicadas = async () => (await todas()).filter(n => n.publicada);

/** Las fotos subidas desde el panel. Las de muestra están en public/fotos y se sirven solas. */
export const leerFoto = (n: string) => nube().FOTOS.get(`fotos/${n}`, 'stream');
/** Guarda la foto si de verdad es JPG, PNG o WebP. Mira el contenido, no el nombre. */
export async function guardarFoto(f: File): Promise<string | null> {
  const b = Buffer.from(await f.arrayBuffer());
  const ext = b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.subarray(1, 4).toString() === 'PNG' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
  if (!ext) return null;
  const n = `${randomUUID()}.${ext}`; await nube().FOTOS.put(`fotos/${n}`, b); return n;
}
