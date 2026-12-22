import 'server-only';
import { randomUUID } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Noticia } from './tipos';

/*
 * Las noticias viven en un archivo dentro del proyecto. Alcanza para el prototipo en esta computadora;
 * al publicar hay que pasarlas a una base de datos. Todo el acceso está acá para que ese cambio sea en un solo lugar.
 */
const DATOS = path.join(process.cwd(), 'datos'), ARCHIVO = path.join(DATOS, 'noticias.json');
export const NOMBRE_FOTO = /^[a-z0-9-]+\.(jpg|png|webp)$/;

/** Todas, con la fijada primero y después de la más nueva a la más vieja. */
export async function todas(): Promise<Noticia[]> {
  const l: Noticia[] = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  return l.sort((a, b) => Number(b.fijada) - Number(a.fijada) || b.fecha.localeCompare(a.fecha));
}
export const publicadas = async () => (await todas()).filter(n => n.publicada);

let turno: Promise<unknown> = Promise.resolve();
/** Aplica un cambio a la lista. De a uno por vez, para que dos guardados juntos no se pisen. */
export function cambiar(f: (l: Noticia[]) => Noticia[]) {
  const r = turno.then(async () => {
    const tmp = `${ARCHIVO}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(f(await todas()), null, 2) + '\n'); await rename(tmp, ARCHIVO);
  });
  turno = r.catch(() => {}); return r;
}

export const leerFoto = (n: string) => readFile(path.join(DATOS, 'fotos', n));
/** Guarda la foto si de verdad es JPG, PNG o WebP. Mira el contenido, no el nombre. */
export async function guardarFoto(f: File): Promise<string | null> {
  const b = Buffer.from(await f.arrayBuffer());
  const ext = b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.subarray(1, 4).toString() === 'PNG' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
  if (!ext) return null;
  const n = `${randomUUID()}.${ext}`; await writeFile(path.join(DATOS, 'fotos', n), b); return n;
}
