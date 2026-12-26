import { NOMBRE_FOTO, leerFoto } from '@/lib/noticias';

const TIPOS: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
export async function GET(_: Request, { params }: { params: Promise<{ archivo: string }> }) {
  const { archivo } = await params;
  if (!NOMBRE_FOTO.test(archivo)) return new Response(null, { status: 404 });
  try {
    const foto = await leerFoto(archivo); if (!foto) return new Response(null, { status: 404 });
    return new Response(foto as unknown as ReadableStream, { headers: { 'Content-Type': TIPOS[archivo.split('.')[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch (e) { console.error('Foto sin leer', (e as Error).message); return new Response(null, { status: 503 }); }
}
