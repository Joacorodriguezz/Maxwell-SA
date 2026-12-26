// Publica en Cloudflare. Antes baja las noticias y los trabajos actuales, para que las páginas salgan armadas con lo último que se cargó en el panel.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { correr, wrangler } from './wrangler.mjs';

const LISTAS = ['noticias', 'trabajos'], OPENNEXT = 'node_modules/@opennextjs/cloudflare/dist/cli/index.js';
// El adaptador copia estos archivos dentro de lo que se publica. Las claves de prueba van en .env.development.local.
const sueltos = ['.env', '.env.local', '.env.production', '.env.production.local'].filter(f => existsSync(f));
if (sueltos.length) { console.error(`Hay claves en ${sueltos.join(', ')} y se copiarían al sitio publicado. Páselas a .env.development.local.`); process.exit(1); }
if (readFileSync('wrangler.jsonc', 'utf8').includes('"PENDIENTE"')) { console.error('Falta crear la base en Cloudflare y poner su database_id en wrangler.jsonc.'); process.exit(1); }

const bajar = () => LISTAS.map(l => { const [r] = JSON.parse(wrangler(['d1', 'execute', 'DB', '--remote', '--json', '--command', `SELECT dato FROM registros WHERE lista = '${l}' ORDER BY orden`], true)); return `[${r.results.map(x => x.dato).join(',\n')}]`; });
const antes = bajar(); mkdirSync('.publicado', { recursive: true });
LISTAS.forEach((l, i) => writeFileSync(`.publicado/${l}.json`, antes[i]));
correr(OPENNEXT, ['build']); correr(OPENNEXT, ['deploy', '--', '--keep-vars']);
if (bajar().join() !== antes.join()) { console.error('\nSe publicó, pero alguien guardó un cambio en el panel mientras tanto. Vuelva a correr npm run publicar para que se vea.'); process.exit(1); }
