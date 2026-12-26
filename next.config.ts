import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

// Las fotos llegan al panel ya reducidas por el navegador; el margen es para las que no se puedan reducir.
const config: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: '9mb' } },
  // La secuencia de la portada no cambia: si se vuelve a generar, va en otra carpeta (v2, v3...).
  headers: () => [{ source: '/portada/:ruta*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
};

export default async (fase: string) => {
  // En desarrollo, D1 y KV se simulan en .wrangler/, dentro de esta computadora.
  if (fase === PHASE_DEVELOPMENT_SERVER) (await import('@opennextjs/cloudflare')).initOpenNextCloudflareForDev();
  return config;
};
