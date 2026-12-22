/** La planta: una elevación técnica de 1600 × 640, separada por disciplina. */
export type Id = 'procesos' | 'civil' | 'mecanica' | 'electricidad' | 'instrumentacion' | 'saneamiento';
type Tinta = 'blanco' | 'claro' | 'medio' | 'navy' | 'naranja' | 'agua';
export type Trazo = { d: string; f?: Tinta; w?: number; tubo?: boolean; guion?: boolean };
export type Caja = [x: number, y: number, w: number, h: number];

const r = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const c = (x: number, y: number, q: number) => `M${x - q} ${y}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
const valvula = (x: number, y: number) => `M${x - 13} ${y - 10}L${x + 13} ${y + 10}V${y - 10}L${x - 13} ${y + 10}Z`;

export const TODO: Caja = [40, 80, 1540, 550];

/* Los textos son borradores: los tiene que validar cada departamento. */
export const DISCIPLINAS: { id: Id; nombre: string; texto: string; caja: Caja; trazos: Trazo[]; globos?: [string, number, number][] }[] = [
  {
    id: 'procesos', nombre: 'Procesos', caja: [70, 110, 530, 480],
    texto: 'Todo empieza por entender qué tiene que hacer la planta. Definimos el proceso y los equipos que lo hacen posible.',
    trazos: [
      { d: 'M90 400Q140 368 190 400V560H90Z', f: 'blanco' }, { d: 'M90 440H190M90 480H190M90 520H190', w: 1.2 },
      { d: 'M205 435Q255 405 305 435V560H205Z', f: 'claro' }, { d: 'M205 475H305M205 517H305', w: 1.2 },
      { d: 'M395 522L383 560H457L445 522Z', f: 'medio' },
      { d: 'M395 165Q420 128 445 165V522H395Z', f: 'blanco' },
      { d: 'M395 205H445M395 300H445M395 340H445M395 425H445M395 465H445', w: 1.2 },
      { d: r(385, 250, 70, 7), f: 'naranja' }, { d: r(385, 380, 70, 7), f: 'naranja' },
      { d: 'M455 250V232M455 380V362M385 250V232M385 380V362M385 232H395M445 232H455M385 362H395M445 362H455', w: 1.4 },
      { d: 'M500 522V560M562 522V560', w: 5 },
      { d: 'M498 484H564Q582 484 582 503T564 522H498Q480 522 480 503T498 484Z', f: 'claro' }, { d: 'M500 484V522M562 484V522', w: 1.4 },
    ],
  },
  {
    id: 'civil', nombre: 'Estructuras y civil', caja: [560, 300, 570, 310],
    texto: 'Fundaciones, estructuras metálicas y edificios. Lo que sostiene todo lo demás, y lo que casi nunca se ve.',
    trazos: [
      { d: 'M-1600 560H3200', w: 3 },
      { d: r(78, 560, 240, 22), f: 'medio' }, { d: r(370, 560, 100, 40), f: 'medio' }, { d: r(488, 560, 86, 18), f: 'medio' },
      ...[600, 700, 800, 900].flatMap(x => [{ d: r(x - 14, 560, 38, 30), f: 'medio' as const }, { d: r(x, 330, 10, 230), f: 'navy' as const }]),
      { d: r(592, 326, 326, 10), f: 'navy' }, { d: r(592, 396, 326, 10), f: 'navy' },
      { d: 'M610 556L700 410M700 556L610 410M810 556L900 410M900 556L810 410', w: 2 },
      { d: r(950, 560, 150, 24), f: 'medio' }, { d: r(960, 450, 130, 110), f: 'blanco' }, { d: r(950, 438, 150, 12), f: 'navy' },
    ],
  },
  {
    id: 'mecanica', nombre: 'Mecánica y cañerías', caja: [300, 95, 650, 490],
    texto: 'Trazamos cada línea para que el producto llegue a donde tiene que llegar, con espacio para operar y mantener.',
    trazos: [
      { d: 'M305 535H340V290H395', tubo: true }, { d: 'M420 140V112H525V312H880V382', tubo: true },
      { d: 'M445 503H480', tubo: true }, { d: 'M531 484V382H1125V492', tubo: true },
      { d: c(340, 535, 17), f: 'navy' }, { d: 'M322 560L330 548H350L358 560Z', f: 'medio' },
      { d: valvula(655, 312), f: 'blanco' }, { d: valvula(755, 382), f: 'blanco' }, { d: valvula(365, 290), f: 'blanco' },
    ],
  },
  {
    id: 'electricidad', nombre: 'Electricidad', caja: [1365, 195, 225, 400],
    texto: 'De la línea de media tensión al último tablero. Energía dimensionada, protegida y documentada.',
    trazos: [
      { d: r(1392, 560, 90, 20), f: 'medio' }, { d: r(1402, 492, 70, 68), f: 'claro' }, { d: 'M1414 502V550M1425 502V550M1436 502V550M1447 502V550M1458 502V550', w: 1.6 },
      { d: r(1410, 470, 8, 22), f: 'naranja' }, { d: r(1433, 470, 8, 22), f: 'naranja' }, { d: r(1456, 470, 8, 22), f: 'naranja' },
      { d: 'M1500 560L1523 340V235L1530 208L1537 235V340L1560 560', w: 3 },
      { d: 'M1523 340L1537 300L1523 270L1537 240M1537 340L1523 300L1537 270L1523 240M1523 340L1547 440L1505 510M1537 340L1513 440L1555 510M1513 440H1547M1505 510H1555', w: 1.5 },
      { d: 'M1523 262L1488 270H1572L1537 262M1523 318L1480 326H1580L1537 318', w: 2.2 },
      { d: 'M1488 270V286M1572 270V286M1480 326V342M1580 326V342', w: 4 },
      { d: 'M1488 286Q1450 380 1437 470M1480 342Q1430 400 1414 470M1572 286Q1588 292 1600 290M1580 342Q1590 346 1600 344', w: 1.6 },
      { d: 'M1402 572H1025V560', guion: true, w: 2 },
    ],
  },
  {
    id: 'instrumentacion', nombre: 'Instrumentación', caja: [225, 70, 885, 510],
    texto: 'Medir, controlar y proteger. Llevamos las señales de campo hasta la sala donde alguien toma decisiones.',
    globos: [['LT', 255, 372], ['PT', 490, 205], ['TI', 490, 432], ['FT', 700, 262]],
    trazos: [
      { d: 'M255 390V418M472 205H445M472 432H445M700 280V307', w: 1.6 },
      { d: 'M255 354V85H1025V438M508 205H1025M508 432H575V262H682M718 262H1025', guion: true, w: 1.8 },
      { d: c(255, 372, 18), f: 'blanco' }, { d: c(490, 205, 18), f: 'blanco' }, { d: c(490, 432, 18), f: 'blanco' }, { d: c(700, 262, 18), f: 'blanco' },
      { d: r(973, 472, 48, 32), f: 'navy' }, { d: r(1029, 472, 48, 32), f: 'navy' },
      { d: 'M978 494L988 484L996 491L1006 478L1016 486M1034 490H1044L1050 480L1058 495L1064 486H1072', w: 2 },
      { d: r(985, 520, 80, 8), f: 'naranja' },
    ],
  },
  {
    id: 'saneamiento', nombre: 'Saneamiento, agua potable y cloacas', caja: [1085, 410, 300, 215],
    texto: 'Captar, tratar y devolver. Proyectamos los sistemas de agua que necesitan una planta, un barrio o una ciudad.',
    trazos: [
      { d: 'M1120 492V584L1225 616L1330 584V492H1318V574L1225 602L1132 574V492Z', f: 'medio' },
      { d: 'M1132 510H1318V574L1225 602L1132 574Z', f: 'agua' }, { d: 'M1145 528H1185M1255 536H1300M1160 552H1200', w: 1.4 },
      { d: r(1110, 478, 230, 8), f: 'navy' }, { d: r(1221, 446, 8, 142), f: 'claro' }, { d: r(1208, 428, 34, 20), f: 'naranja' },
      { d: 'M1225 588L1140 562M1225 588L1310 562', w: 3 },
      { d: 'M1112 478V458H1198M1150 478V458M1188 478V458M1252 458H1338V478M1262 478V458M1300 478V458', w: 1.5 },
      { d: 'M1330 520H1368V572H1385', tubo: true },
    ],
  },
];
