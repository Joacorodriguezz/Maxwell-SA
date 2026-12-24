import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { volverDeGoogle } from '@/lib/sesion';

export async function GET(r: NextRequest) { const falla = await volverDeGoogle(r.nextUrl.searchParams); redirect(falla ? `/admin?falla=${falla}` : '/admin'); }
