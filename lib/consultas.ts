import 'server-only';
import { lista } from './archivo';
import type { Consulta } from './tipos';

const archivo = lista<Consulta>('privado/consultas.json');
export const cambiarConsultas = archivo.cambiar;
/** De la más nueva a la más vieja. */
export const consultas = async () => (await archivo.leer()).sort((a, b) => b.fecha.localeCompare(a.fecha));
