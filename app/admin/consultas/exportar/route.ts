import { consultas } from '@/lib/consultas';
import { adentro } from '@/lib/sesion';
import { ESTADOS, fechaHora } from '@/lib/tipos';

// El apóstrofo evita que Excel ejecute como fórmula algo escrito por un visitante.
const celda = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
export async function GET() {
  if (!(await adentro())) return new Response(null, { status: 403 });
  const filas = [['Fecha', 'Nombre', 'Empresa', 'Contacto', 'Consulta', 'Estado', 'Nota'], ...(await consultas()).map(c => [fechaHora(c.fecha), c.nombre, c.empresa, c.contacto, c.mensaje, ESTADOS[c.estado], c.nota])];
  return new Response('\ufeff' + filas.map(f => f.map(celda).join(';')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="consultas-maxwell.csv"', 'Cache-Control': 'no-store' } });
}
