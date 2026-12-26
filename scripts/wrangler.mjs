import { spawnSync } from 'node:child_process';

/** Corre un comando instalado en el proyecto y corta todo si falla. Con `captura`, devuelve lo que escribió. */
export function correr(archivo, args, captura = false) {
  const r = spawnSync(process.execPath, [archivo, ...args], { stdio: captura ? ['ignore', 'pipe', 'inherit'] : 'inherit', encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) { if (captura) console.error(r.stdout); process.exit(r.status ?? 1); }
  return r.stdout;
}
export const wrangler = (args, captura) => correr('node_modules/wrangler/bin/wrangler.js', args, captura);
