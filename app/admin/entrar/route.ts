import { redirect } from 'next/navigation';
import { irAGoogle } from '@/lib/sesion';

export async function GET() { redirect((await irAGoogle()) ?? '/admin'); }
