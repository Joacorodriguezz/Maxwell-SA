import type { NextConfig } from 'next';

// Las fotos llegan al panel ya reducidas por el navegador; el margen es para las que no se puedan reducir.
const config: NextConfig = {
  outputFileTracingIncludes: { '/*': ['./datos/*.json', './datos/fotos/*'] }, experimental: { serverActions: { bodySizeLimit: '9mb' } },
  // La secuencia de la portada no cambia: si se vuelve a generar, va en otra carpeta (v2, v3...).
  headers: () => [{ source: '/portada/:ruta*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
};
export default config;
