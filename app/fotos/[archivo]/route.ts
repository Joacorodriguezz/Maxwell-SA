import { NOMBRE_FOTO, leerFoto } from '@/lib/noticias';

const TIPOS: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
export async function GET(_: Request, { params }: { params: Promise<{ archivo: string }> }) {
  const { archivo } = await params;
  if (!NOMBRE_FOTO.test(archivo)) return new Response(null, { status: 404 });
  try {
    return new Response(new Uint8Array(await leerFoto(archivo)), { headers: { 'Content-Type': TIPOS[archivo.split('.')[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response(null, { status: 404 }); }
}
