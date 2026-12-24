import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

/*
 * Los datos del panel viven en archivos dentro del proyecto. Alcanza para una computadora o un servidor propio;
 * en un alojamiento sin disco hay que pasarlos a una base de datos, y el cambio se hace solo acá.
 */
export const DATOS = path.join(process.cwd(), 'datos');

export function lista<T>(nombre: string) {
  const archivo = path.join(DATOS, nombre); let turno: Promise<unknown> = Promise.resolve();
  const leer = async (): Promise<T[]> => {
    try { return JSON.parse(await readFile(archivo, 'utf8')); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e; }
  };
  /** Aplica un cambio. De a uno por vez, para que dos guardados juntos no se pisen. */
  const cambiar = (f: (l: T[]) => T[]) => {
    const r = turno.then(async () => {
      const tmp = `${archivo}.${randomUUID()}.tmp`; await mkdir(path.dirname(archivo), { recursive: true });
      await writeFile(tmp, JSON.stringify(f(await leer()), null, 2) + '\n'); await rename(tmp, archivo);
    });
    turno = r.catch(() => {}); return r;
  };
  return { leer, cambiar };
}
