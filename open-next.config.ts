import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import kv from '@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache';
import d1 from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache';

// KV puede tardar hasta un minuto en mostrar una copia nueva en todos lados. No se ve contenido viejo: la marca de cambio está en D1 y, si la copia es anterior, la página se arma de nuevo.
// Se usa KV y no R2 porque R2 pide una tarjeta para activarse.
// Las páginas públicas quedan armadas en KV y se rehacen cuando el panel guarda algo. Servirlas sin pasar por Next ahorra procesador, que en el plan gratis es lo escaso.
export default defineCloudflareConfig({ incrementalCache: kv, tagCache: d1, enableCacheInterception: true });
