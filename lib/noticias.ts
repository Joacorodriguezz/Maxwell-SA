import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DATOS, lista } from './archivo';
import type { Noticia } from './tipos';

const archivo = lista<Noticia>('noticias.json'), FOTOS = path.join(DATOS, 'fotos');
export const cambiar = archivo.cambiar;
export const NOMBRE_FOTO = /^[a-z0-9-]+\.(jpg|png|webp)$/;

/** Todas, con la fijada primero y después de la más nueva a la más vieja. */
export async function todas(): Promise<Noticia[]> {
  return (await archivo.leer()).sort((a, b) => Number(b.fijada) - Number(a.fijada) || b.fecha.localeCompare(a.fecha));
}
export const publicadas = async () => (await todas()).filter(n => n.publicada);

export const leerFoto = (n: string) => readFile(path.join(FOTOS, n));
/** Guarda la foto si de verdad es JPG, PNG o WebP. Mira el contenido, no el nombre. */
export async function guardarFoto(f: File): Promise<string | null> {
  const b = Buffer.from(await f.arrayBuffer());
  const ext = b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.subarray(1, 4).toString() === 'PNG' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
  if (!ext) return null;
  const n = `${randomUUID()}.${ext}`; await mkdir(FOTOS, { recursive: true }); await writeFile(path.join(FOTOS, n), b); return n;
}
