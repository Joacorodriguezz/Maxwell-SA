import 'server-only';
import { randomUUID } from 'node:crypto';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/*
 * Los datos del panel viven en Cloudflare: noticias y trabajos en D1, y las fotos subidas en KV.
 * Cada registro es una fila con su JSON. Fuera de Cloudflare no hay dónde guardar: las lecturas y escrituras fallan y cada página lo avisa.
 */
export const nube = () => getCloudflareContext().env;
type Fila = { id: string; orden: number; dato: string };
const armando = () => process.env.NEXT_PHASE === 'phase-production-build';

/** Al compilar no hay base: se usa la copia que baja scripts/publicar.mjs y, si no está, los datos de muestra. */
async function copia<T>(nombre: string): Promise<T[]> {
  const { readFile } = await import('node:fs/promises');
  for (const dir of ['.publicado', 'datos']) {
    try { return JSON.parse(await readFile(`${process.cwd()}/${dir}/${nombre}.json`, 'utf8')); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
  }
  return [];
}

export function lista<T extends { id: string }>(nombre: string) {
  const filas = async (db: D1Database) => (await db.prepare('SELECT id, orden, dato FROM registros WHERE lista = ? ORDER BY orden').bind(nombre).all<Fila>()).results;
  const leer = async (): Promise<T[]> => (armando() ? copia<T>(nombre) : (await filas(nube().DB)).map(f => JSON.parse(f.dato)));

  /**
   * Aplica un cambio y escribe solo las filas que cambiaron. Si otra persona guardó mientras tanto, vuelve a leer y lo aplica de nuevo,
   * así que `f` puede correr más de una vez. Cada guardado deja una marca propia: las demás escrituras del lote valen solo si la marca quedó puesta.
   */
  const cambiar = async (f: (l: T[]) => T[]) => {
    const db = nube().DB;
    for (let intento = 0; intento < 5; intento++) {
      const antes = (await db.prepare('SELECT marca FROM versiones WHERE lista = ?').bind(nombre).first<{ marca: string }>())?.marca ?? '', marca = randomUUID();
      const previas = await filas(db), porId = new Map(previas.map(x => [x.id, x])), nuevas = f(previas.map(x => JSON.parse(x.dato) as T)), quedan = new Set(nuevas.map(x => x.id));
      // Lo que se agrega al principio va antes de la primera fila; el resto, al final. Las demás conservan su orden.
      const primera = nuevas.findIndex(x => porId.has(x.id)), menor = previas[0]?.orden ?? 0, mayor = previas.at(-1)?.orden ?? 0;
      const lote = nuevas.flatMap((x, i) => {
        const p = porId.get(x.id), dato = JSON.stringify(x); if (p?.dato === dato) return [];
        const orden = p?.orden ?? (i < primera ? menor - primera + i : mayor + 1 + i);
        return db.prepare('INSERT INTO registros (lista, id, orden, dato) SELECT ?1, ?2, ?3, ?4 WHERE (SELECT marca FROM versiones WHERE lista = ?1) = ?5 ON CONFLICT (lista, id) DO UPDATE SET dato = excluded.dato').bind(nombre, x.id, orden, dato, marca);
      });
      for (const p of previas) if (!quedan.has(p.id)) lote.push(db.prepare('DELETE FROM registros WHERE lista = ?1 AND id = ?2 AND (SELECT marca FROM versiones WHERE lista = ?1) = ?3').bind(nombre, p.id, marca));
      if (!lote.length) return;
      const [r] = await db.batch([db.prepare('INSERT INTO versiones (lista, marca) VALUES (?1, ?2) ON CONFLICT (lista) DO UPDATE SET marca = excluded.marca WHERE marca = ?3').bind(nombre, marca, antes), ...lote]);
      if (r.meta.changes) return;
    }
    throw new Error(`No se pudo guardar en ${nombre}: hubo demasiados cambios a la vez`);
  };
  return { leer, cambiar };
}
