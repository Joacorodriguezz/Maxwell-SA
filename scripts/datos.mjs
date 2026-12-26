// Crea las tablas y carga los datos de datos/*.json. Sin argumentos trabaja en esta computadora; con --remoto, en Cloudflare.
// Solo carga las listas vacías: nunca pisa lo que ya se editó en el panel.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { wrangler } from './wrangler.mjs';

const donde = process.argv.includes('--remoto') ? '--remote' : '--local', texto = s => `'${String(s).replaceAll("'", "''")}'`;
wrangler(['d1', 'migrations', 'apply', 'DB', donde]);
const sql = ['noticias', 'trabajos'].map(l => `INSERT INTO registros (lista, id, orden, dato) SELECT '${l}', json_extract(value, '$.id'), key + 1, value FROM json_each(${texto(JSON.stringify(JSON.parse(readFileSync(`datos/${l}.json`, 'utf8'))))}) WHERE NOT EXISTS (SELECT 1 FROM versiones WHERE lista = '${l}') AND NOT EXISTS (SELECT 1 FROM registros WHERE lista = '${l}');`);
mkdirSync('.publicado', { recursive: true }); writeFileSync('.publicado/carga.sql', sql.join('\n'));
wrangler(['d1', 'execute', 'DB', donde, '--yes', '--file', '.publicado/carga.sql']);
