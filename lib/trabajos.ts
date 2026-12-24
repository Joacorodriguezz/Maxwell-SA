import 'server-only';
import { lista } from './archivo';
import type { Trabajo } from './tipos';

const archivo = lista<Trabajo>('trabajos.json');
export const trabajos = archivo.leer, cambiarTrabajos = archivo.cambiar;
export const trabajosVisibles = async () => (await trabajos()).filter(t => t.visible);
