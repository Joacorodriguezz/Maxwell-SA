import type { D1Database as D1, KVNamespace as KV } from '@cloudflare/workers-types';

declare global {
  type D1Database = D1;
  interface CloudflareEnv { DB: D1; FOTOS: KV }
}
