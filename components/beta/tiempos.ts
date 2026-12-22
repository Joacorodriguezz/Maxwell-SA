import { limitar, suave } from '../useScroll';
import { ETAPAS as TEXTOS } from '../contenido';
export { limitar, suave };

/** Guion de la escena, en unidades de etapa: el scroll recorre de 0 a TOTAL. */
export const TOTAL = 5.5;
export const TAN = 0.4245; // 1 / tan(67°)
type Par = [number, number];
export const TIEMPOS = {
  bloquesFuera: [1.2, 1.75] as Par, volumenes: [1.15, 1.95] as Par, detalle: [2.2, 2.7] as Par, canerias: [2.3, 3] as Par, corte: [3.2, 4.15] as Par, marcha: [4.55, 4.9] as Par,
  /** Llegada a cada toma y cuánto dura el viaje. */
  camara: [[0, 0], [0.7, 0.6], [1.9, 0.8], [2.85, 0.75], [3.9, 0.8], [4.95, 0.7]] as Par[],
};
/** Desde dónde se lee cada etapa y qué instante la representa cuando no hay movimiento. */
const GUION = [[0.32, 0.95], [1.3, 2.1], [2.3, 3.12], [3.62, 4.4], [4.55, 5.3]];
export const ETAPAS = TEXTOS.map((t, i) => ({ ...t, desde: GUION[i][0], foto: GUION[i][1] }));
export const corteX = (s: number) => suave((s - TIEMPOS.corte[0]) / (TIEMPOS.corte[1] - TIEMPOS.corte[0]));
export const etapaEn = (s: number) => ETAPAS.reduce((a, e, i) => (s >= e.desde ? i : a), -1);
/** Avance dentro de la etapa actual, para la barra. */
export const avanceEn = (s: number, i: number) => limitar((s - ETAPAS[i].desde) / ((ETAPAS[i + 1]?.desde ?? TOTAL) - ETAPAS[i].desde));
