import type { NextConfig } from 'next';

// Las fotos llegan al panel ya reducidas por el navegador; el margen es para las que no se puedan reducir.
const config: NextConfig = { outputFileTracingIncludes: { '/*': ['./datos/**/*'] }, experimental: { serverActions: { bodySizeLimit: '9mb' } } };
export default config;
