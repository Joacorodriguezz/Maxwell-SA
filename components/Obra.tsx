import type { CSSProperties, ReactNode } from 'react';

/*
 * La planta en detalle. Mundo de 1800 de ancho, suelo en y = 560, 20 unidades por metro aproximadamente.
 * El mismo dibujo sirve para tres capas: plano (líneas), obra (en construcción) y marcha (en servicio).
 */
export type Capa = 'plano' | 'obra' | 'marcha';
export const TODO: [number, number, number, number] = [40, 60, 1800, 590];

const caja = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const aro = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');

/** Posición 0–1 en la planta: el plano se dibuja de izquierda a derecha. */
const enX = (d: string) => Math.min(1, Math.max(0, parseFloat(d.slice(1)) / 1850));

/** Una pieza del montaje. `n` es su turno; `modo`, cómo llega a su lugar. Solo se anima en la capa de obra. */
const Pieza = ({ n, modo = 'baja', children }: { n: number; modo?: 'baja' | 'corta' | 'crece'; children: ReactNode }) => <g className={`pieza p-${modo}`} style={{ '--n': n } as CSSProperties}>{children}</g>;

/** Trazo con contorno. `k` es el relleno; sin `k` es solo línea. */
function T({ d, k = 'no', w = 2 }: { d: string; k?: string; w?: number }) {
  return <path className={`t r-${k}`} d={d} pathLength={1} style={{ strokeWidth: w, '--x': enX(d) } as CSSProperties} />;
}
/** Sombra o masa de color, sin contorno. En el plano no se ve. */
const M = ({ d, k }: { d: string; k: string }) => <path className={`masa r-${k}`} d={d} />;

function Tubo({ d, k = 'naranja', w = 9, flujo = true, n = 5 }: { d: string; k?: string; w?: number; flujo?: boolean; n?: number }) {
  return (
    <g className="tuberia" style={{ '--x': enX(d), '--n': n } as CSSProperties}>
      <path className="cano-ext" d={d} pathLength={1} style={{ strokeWidth: w + 3.4 }} />
      <path className={`cano-int c-${k}`} d={d} pathLength={1} style={{ strokeWidth: w - 0.6 }} />
      {flujo && <path className="cano-flujo" d={d} style={{ strokeWidth: w * 0.34 }} />}
    </g>
  );
}
const Valvula = ({ x, y, v }: { x: number; y: number; v?: boolean }) => (
  <g transform={v ? `rotate(90 ${x} ${y})` : undefined}>
    <T d={`M${x - 13} ${y - 9}L${x + 13} ${y + 9}V${y - 9}L${x - 13} ${y + 9}Z`} k="blanco" /><T d={`M${x} ${y}V${y - 17}M${x - 9} ${y - 17}H${x + 9}`} w={2.6} />
  </g>
);

function Tanque({ x, w, y, nombre, n }: { x: number; w: number; y: number; nombre: string; n: number }) {
  const c = x + w / 2, h = w * 0.19;
  return (
    <Pieza n={n} modo="crece">
      <T d={caja(x - 8, 560, w + 16, 18)} k="medio" />
      <T d={`M${x} ${y}Q${c} ${y - h * 2} ${x + w} ${y}V560H${x}Z`} k="blanco" />
      <M d={`M${x + w * 0.7} ${y - h * 0.8}Q${x + w * 0.88} ${y - h * 0.5} ${x + w - 1} ${y + 1}V559H${x + w * 0.7}Z`} k="claro" />
      <M d={`M${x + w * 0.88} ${y - h * 0.3}L${x + w - 1} ${y + 1}V559H${x + w * 0.88}Z`} k="medio" />
      <T d={`M${x} ${y}H${x + w}` + serie(Math.floor((556 - y) / 34), i => `M${x} ${y + 34 * (i + 1)}H${x + w}`)} w={1} />
      <T d={`M${x + 6} 558L${x + w * 0.62} ${y + 2}M${x + 6} 538L${x + w * 0.62} ${y - 16}` + serie(9, i => { const k = i / 8, px = x + 6 + (w * 0.62 - 6) * k, py = 558 + (y + 2 - 558) * k; return `M${px} ${py}V${py - 19}`; })} w={1.5} />
      <T d={`M${x + 4} ${y - 16}H${x + w - 4}` + serie(7, i => `M${x + 4 + ((w - 8) / 6) * i} ${y - 16}V${y - 2}`)} w={1.2} />
      <text className="rotulo" x={c - w * 0.06} y={y + 62} textAnchor="middle">{nombre}</text>
    </Pieza>
  );
}

function Persona({ x, y = 560, e = 1 }: { x: number; y?: number; e?: number }) {
  return (
    <g className="solo-color" transform={`translate(${x} ${y}) scale(${e})`}>
      <path d="M-5 0L-3.500 -14H3.500L5 0H1.500L0 -10L-1.500 0Z" fill="var(--navy-900)" /><path d="M-5 -13L-4 -27H4L5 -13Z" fill="var(--orange-500)" /><path d="M-4.500 -20H4.500" stroke="#fff" strokeWidth="1.600" />
      <circle cx="0" cy="-31" r="3.400" fill="#c99a78" /><path d="M-5 -32Q0 -40 5 -32Z" fill="#fff" stroke="var(--navy-900)" strokeWidth=".8" />
    </g>
  );
}

const Luminaria = ({ x, h = 120 }: { x: number; h?: number }) => (
  <g><path className="haz" d={`M${x + 16} ${562 - h}L${x - 34} 560H${x + 78}L${x + 26} ${562 - h}Z`} /><T d={`M${x} 560V${560 - h}H${x + 24}`} w={3} /><T d={caja(x + 14, 558 - h, 16, 5)} k="foco" w={1.4} /></g>
);

const Torre = ({ x, e = 1 }: { x: number; e?: number }) => (
  <g transform={`translate(${x} 560) scale(${e})`}>
    <T d="M-34 0L-11 -210L-7 -340L0 -372L7 -340L11 -210L34 0" w={3} />
    <T d="M-34 0L25 -82L-17 -152L11 -210L-9 -262L7 -340M34 0L-25 -82L17 -152L-11 -210L9 -262L-7 -340M-25 -82H25M-17 -152H17M-11 -210H11M-9 -262H9" w={1.5} />
    <T d="M-9 -262L-62 -250H62L9 -262M-7 -322L-48 -310H48L7 -322" w={2.4} />
    <T d="M-62 -250V-232M62 -250V-232M-48 -310V-292M48 -310V-292" w={4.500} />
  </g>
);

const Globo = ({ n, x, y }: { n: string; x: number; y: number }) => (
  <g className="globo2"><circle className="pulso" cx={x} cy={y} r="17" /><T d={aro(x, y, 17)} k="blanco" /><text x={x} y={y + 4.500} textAnchor="middle">{n}</text></g>
);


/** Silueta lejana: da profundidad y se mueve más lento que la planta. */
export function Lejos() {
  return (
    <g className="silueta">
      <circle className="sol" cx="1330" cy="330" r="118" />
      <path className="nube" d="M-520 150H-250L-272 202H-542ZM-400 116H-300L-314 150H-414ZM330 96H640L614 158H304ZM700 176H850L836 210H686ZM1500 130H1720L1698 182H1478ZM1600 92H1690L1674 130H1584ZM2220 160H2480L2458 212H2198Z" />
      <path className="lomas" d="M-1200 560V470L-700 418L-260 462L240 404L760 458L1240 410L1700 452L2200 398L3000 470V560Z" />
      <path d="M-900 560V486H-700V452H-560V500H-380V470H-300V420H-286V470H-180V508H-60V440Q-20 420 20 440V508H110V300H122V508H250V430H330V508H470V460Q520 436 570 460V508H700V250H709V508H790V396H850V508H980V470H1120V508H1230V350H1244V508H1330V446Q1370 428 1410 446V508H1540V476H1700V508H1840V380H1852V508H2000V452H2160V508H2800V560Z" />
      <path className="llama" d="M704.500 248Q692 226 706 204Q708 220 716 228Q720 240 709 248Z" />
    </g>
  );
}

/** Primer plano: pasa rápido frente a la cámara. */
export function Cerca() {
  return (
    <g>
      <path d="M-1600 640H3600V5000H-1600Z" className="suelo-cerca" /><path d="M-1600 672H3600V738H-1600Z" className="ruta" /><path d="M-1600 705H3600" className="ruta-linea" />
      <path className="cerco" d={'M-1600 604H3600M-1600 640H3600' + serie(66, i => `M${-1600 + i * 80} 592V652`)} />
    </g>
  );
}

export function Obra({ capa }: { capa: Capa }) {
  return (
    <g className={`ob ob-${capa}`}>
      {/* Suelo y lo que queda debajo */}
      <defs><pattern id="rayado" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-23)"><path d="M0 0V14" stroke="#8a8697" strokeWidth="1.600" /></pattern></defs>
      <path className="masa suelo" d="M-1600 560H3600V5000H-1600Z" /><path className="rayado" d="M-1600 562H3600V640H-1600Z" fill="url(#rayado)" />
      <T d="M-1600 560H3600" w={3} />
      <Tubo d="M1580 520H1604V600H1900" k="medio" w={8} flujo={false} />
      <T d={caja(420, 560, 96, 34) + caja(545, 560, 62, 28) + caja(636, 560, 130, 16) + serie(4, i => caja(804 + i * 100, 560, 42, 24) + caja(815 + i * 100, 584, 8, 44) + caja(828 + i * 100, 584, 8, 44)) + caja(1172, 560, 170, 18) + caja(1606, 560, 98, 18) + caja(1744, 560, 34, 40) + caja(1802, 560, 34, 40)} k="medio" w={1.600} />

      {/* Tanques y bombeo */}
      <Tanque x={60} w={150} y={392} nombre="TK-101" n={1.2} />
      <Tanque x={236} w={118} y={428} nombre="TK-102" n={1.7} />
      <Tubo d="M210 538H236" n={4.4} /><Tubo d="M354 538H412V300H444" n={4.8} /><Pieza n={5.6} modo="corta"><Valvula x={412} y={420} v /></Pieza>
      <Pieza n={3.9}>
      <T d={caja(366, 552, 62, 8)} k="medio" /><T d={aro(388, 538, 15)} k="navy" /><T d={caja(402, 528, 26, 20)} k="naranja" /><T d="M408 528V548M414 528V548M420 528V548" w={1} />
      </Pieza>

      {/* Columnas */}
      <Pieza n={2.4}>
      <T d="M446 520L436 560H500L490 520Z" k="medio" />
      <T d="M440 150Q468 112 496 150V520H440Z" k="blanco" /><M d="M479 131Q490 138 495 151V519H479Z" k="claro" /><M d="M489 142L495 151V519H489Z" k="medio" />
      <T d={'M440 150H496' + serie(10, i => `M440 ${186 + i * 34}H496`)} w={1} />
      <T d="M508 556V120M518 556V120M508 120H496" w={1.500} /><T d={serie(35, i => `M508 ${132 + i * 12}H518`)} w={0.9} />
      {[178, 292, 406].map(y => <g key={y}><T d={caja(424, y, 100, 7)} k="naranja" w={1.600} /><T d={`M424 ${y - 22}H440M424 ${y - 11}H440M424 ${y}V${y - 22}M432 ${y}V${y - 22}M496 ${y - 22}H524M496 ${y - 11}H524M524 ${y}V${y - 22}M504 ${y}V${y - 22}`} w={1.300} /></g>)}
      </Pieza>
      <Pieza n={3}>
      <T d="M563 532L557 560H595L589 532Z" k="medio" /><T d="M558 262Q576 236 594 262V532H558Z" k="blanco" /><M d="M583 247L593 262V531H583Z" k="claro" />
      <T d={'M558 262H594' + serie(7, i => `M558 ${296 + i * 34}H594`)} w={1} /><T d={caja(546, 330, 60, 6) + caja(546, 440, 60, 6)} k="naranja" w={1.500} /><T d="M546 330V310H558M594 310H606V330M546 440V420H558M594 420H606V440" w={1.300} />
      </Pieza>
      <Tubo d="M468 130V96H576V250" n={4.9} /><Pieza n={5.6} modo="corta"><Valvula x={522} y={96} /></Pieza>

      {/* Recipiente horizontal */}
      <Pieza n={3.5}>
      <T d="M654 514V560M744 514V560" w={6} /><T d="M654 466H744Q764 466 764 491T744 516H654Q634 516 634 491T654 466Z" k="blanco" /><M d="M637 500H761Q756 515 744 515H654Q641 515 637 500Z" k="claro" /><T d="M656 466V516M742 466V516" w={1.200} />
      </Pieza>
      <Tubo d="M594 500H634" n={5} /><Tubo d="M700 466V318H1366V470H1384" n={5.1} /><Pieza n={5.9} modo="corta"><Valvula x={770} y={318} /><Valvula x={1240} y={318} /></Pieza>

      {/* Rack de cañerías */}
      <Pieza n={0} modo="crece">
      <T d="M825 560L920 410M925 560L820 410M1025 560L1120 410M1125 560L1020 410" w={1.800} />
      {[0, 1, 2, 3].map(i => <g key={i}><T d={caja(820 + i * 100, 332, 11, 228)} k="navy" w={1.500} /></g>)}
      <T d={caja(808, 332, 335, 11) + caja(808, 402, 335, 11)} k="navy" w={1.500} />
      </Pieza>
      <Tubo d="M764 490H790V388H1160V546H1172" k="tinta" w={7} flujo={false} n={4.2} /><Tubo d="M806 372H1146" k="claro" w={7} flujo={false} n={4} />
      <g className="izaje">
        <T d={caja(846, 282, 250, 30)} k="claro" /><T d={serie(12, i => `M${866 + i * 20} 282V312`)} w={1} /><T d="M860 282V268H950V282M992 282V268H1082V282" k="blanco" />
        <T d="M868 274H942M1000 274H1074" w={3} /><g className="solo-obra"><path d="M846 282L971 214L1096 282M971 214V-400" fill="none" stroke="var(--navy-900)" strokeWidth="1.800" /><path d={caja(963, 200, 16, 16)} fill="var(--orange-500)" /></g>
      </g>

      {/* Sala de control */}
      <Pieza n={0.6} modo="crece">
      <T d={caja(1180, 446, 154, 114)} k="blanco" /><M d={caja(1290, 447, 43, 112)} k="claro" /><T d={caja(1168, 432, 178, 14)} k="navy" /><T d={caja(1200, 412, 44, 20)} k="claro" /><T d="M1208 412V432M1216 412V432M1224 412V432M1232 412V432" w={1} />
      <T d={caja(1194, 468, 60, 38)} k="ventana" /><T d="M1224 468V506" w={1.500} /><T d={caja(1298, 494, 26, 66)} k="naranja" /><T d="M1318 526V532" w={3} />
      </Pieza>

      {/* Clarificador */}
      <Pieza n={0.3} modo="crece">
      <T d="M1372 484V596L1477 632L1582 596V484H1568V586L1477 616L1386 586V484Z" k="medio" /><T d="M1386 506H1568V586L1477 616L1386 586Z" k="agua" w={1.500} /><g className="ondas"><T d="M1402 524H1440M1500 530H1548M1418 546H1454M1494 554H1530" w={1.500} /></g>
      <T d={caja(1362, 470, 230, 8)} k="navy" /><T d={'M1362 446H1592M1362 458H1592' + serie(12, i => `M${1362 + i * 20.900} 446V470`)} w={1.300} /><T d={caja(1472, 436, 10, 168)} k="claro" /><T d={caja(1458, 416, 38, 24)} k="naranja" /><g className="barredor"><T d="M1477 602L1396 578M1477 602L1558 578" w={3.500} /></g>
      </Pieza>

      {/* Transformación y línea */}
      <Pieza n={3.7}>
      <T d={caja(1614, 484, 82, 76)} k="blanco" /><M d={caja(1672, 485, 23, 74)} k="claro" /><T d={'M1614 500H1602V548H1614' + serie(6, i => `M${1624 + i * 9} 494V550`)} w={2} />
      {[1626, 1650, 1674].map(x => <T key={x} d={caja(x, 458, 9, 26)} k="naranja" w={1.600} />)}
      </Pieza>
      <Pieza n={2.2} modo="crece"><Torre x={1790} /><Torre x={2230} e={0.920} /><Torre x={2640} e={0.840} /></Pieza>
      <path className="cable" d="M1728 328Q1690 420 1678 458M1742 268Q1660 390 1654 458M1728 328Q1640 410 1630 458M1852 328Q2000 400 2173 347M1838 268Q2000 345 2186 292M1728 328Q1500 420 1240 432M2287 347Q2440 400 2588 365M2274 292Q2440 350 2600 317" />

      {/* Señales e instrumentos */}
      <g className="senales"><path d="M124 361V72H1257V412M497 222H640V72M576 372H640V222M1060 300V72M1477 416V72H1257" /></g>
      <Globo n="LT" x={124} y={342} /><Globo n="PT" x={548} y={222} /><Globo n="TI" x={630} y={372} /><Globo n="FT" x={1060} y={250} /><Globo n="AT" x={1477} y={378} />

      <Luminaria x={18} h={130} /><Luminaria x={778} h={92} /><Luminaria x={1148} h={96} /><Luminaria x={1712} h={110} />

      {capa === 'obra' && (
        <g>
          <Pieza n={2.6} modo="crece"><path className="andamio" d={serie(5, i => `M${412 + i * 30} 560V160`) + serie(9, i => `M406 ${520 - i * 45}H538`) + serie(8, i => `M412 ${520 - i * 45}L442 ${475 - i * 45}M502 ${520 - i * 45}L532 ${475 - i * 45}`)} /></Pieza>
          <path d="M1206 536L1000 -30M1190 536L960 -26M960 -26H1000M1194 508L1177 536M1175 452L1160 470M1156 402L1138 410M1137 350L1116 356M1118 298L1095 304M1099 246L1074 250M1080 194L1052 196M1061 142L1030 142M1042 90L1008 90" fill="none" stroke="var(--orange-500)" strokeWidth="4" />
          <path d="M971 -30V214" stroke="var(--navy-900)" strokeWidth="1.800" /><path d="M1168 502H1290L1302 536H1164Z" fill="var(--orange-500)" stroke="var(--navy-900)" strokeWidth="2.500" /><path d="M1176 508H1206V528H1172Z" fill="#fff" stroke="var(--navy-900)" strokeWidth="2" />
          <path d="M1160 538H1308V560H1160Z" fill="var(--navy-900)" />{[0, 1, 2, 3, 4].map(i => <circle key={i} cx={1176 + i * 29} cy="549" r="7" fill="#8a8697" />)}
          <Persona x={610} /><Persona x={632} /><Persona x={1090} /><Pieza n={5.4}><Persona x={452} y={406} /><Persona x={878} y={402} /></Pieza><Persona x={1352} />
        </g>
      )}
      {capa === 'marcha' && <g><Persona x={300} e={1} /><Persona x={740} /><Persona x={1360} /><Persona x={512} y={292} /><Persona x={1600} /></g>}
    </g>
  );
}

/** Etapa 1: la idea, en bloques. */
export function Bloques() {
  const b: [string, number, number, number, number][] = [['Almacenaje', 50, 372, 306, 188], ['Proceso', 418, 90, 200, 470], ['Servicios', 806, 262, 338, 298], ['Control', 1164, 404, 184, 156], ['Agua', 1358, 408, 236, 152], ['Energía', 1606, 190, 246, 370]];
  return (
    <g className="bloques">
      <path pathLength={1} className="flecha" d="M356 480H418M618 420H806M1144 480H1164M1348 480H1358M1594 480H1606M1256 404V318H1144M1729 190V130H618" />
      {b.map(([n, x, y, w, h], i) => <g key={n} style={{ '--i': i } as CSSProperties}><path className={n === 'Proceso' ? 'clave' : undefined} d={caja(x, y, w, h)} /><text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle">{n}</text></g>)}
    </g>
  );
}

/** Etapa 3: cotas y ejes. Los valores son ilustrativos. */
export function Cotas() {
  const cota = (x1: number, x2: number, y: number, n: string) => <g key={n + x1}><path pathLength={1} d={`M${x1} ${y - 9}V${y + 9}M${x2} ${y - 9}V${y + 9}M${x1} ${y}H${x2}M${x1 - 5} ${y + 5}L${x1 + 5} ${y - 5}M${x2 - 5} ${y + 5}L${x2 + 5} ${y - 5}`} /><text x={(x1 + x2) / 2} y={y - 8} textAnchor="middle">{n}</text></g>;
  const nivel = (x: number, y: number, n: string) => <g key={n}><path pathLength={1} d={`M${x} ${y}H${x + 84}M${x + 10} ${y}L${x + 3} ${y - 11}H${x + 17}Z`} /><text x={x + 24} y={y - 6}>{n}</text></g>;
  const eje = (x: number, n: string): ReactNode => <g key={n} className="eje"><path pathLength={1} d={`M${x} 676V60`} className="guion" /><path pathLength={1} d={aro(x, 692, 15)} /><text x={x} y={697} textAnchor="middle">{n}</text></g>;
  return (
    <g className="cotas">
      {['A', 'B', 'C', 'D'].map((n, i) => eje(825 + i * 100, n))}
      {cota(825, 925, 654, '5 000')}{cota(925, 1025, 654, '5 000')}{cota(1025, 1125, 654, '5 000')}{cota(468, 576, 654, '5 400')}{cota(576, 825, 654, '12 450')}
      {nivel(330, 178, '+19,10')}{nivel(330, 292, '+13,40')}{nivel(1148, 332, '+11,40')}{nivel(1148, 402, '+7,90')}{nivel(664, 594, '±0,00')}
      <g className="lupa"><path pathLength={1} d={`${aro(725, 186, 88)}M752 270L768 300`} /><path pathLength={1} className="pieza-lupa" d={'M637 172H672V200H637M813 172H778V200H813' + caja(672, 152, 10, 68) + caja(768, 152, 10, 68) + 'M682 160L768 212V160L682 212ZM725 186V132M703 132H747M668 162H686M668 210H686M764 162H782M764 210H782'} /><text x="725" y="250" textAnchor="middle">DN 150</text></g>
    </g>
  );
}

/** Camión cisterna. Cruza la ruta con el scroll. */
export function Camion() {
  return (
    <g className="camion"><g transform="translate(0 716) scale(1.500)">
      <path d="M-150 -46H-32L-26 -14H-156Z" fill="#fff" stroke="var(--navy-900)" strokeWidth="1.800" /><path d="M-156 -14H-26V-8H-156Z" fill="var(--navy-900)" /><path d="M-118 -46V-14M-76 -46V-14" stroke="var(--navy-200)" strokeWidth="1.400" /><path d="M-151 -34H-30L-29 -28H-152Z" fill="var(--orange-500)" />
      <path d="M-20 -50H4L18 -30V-8H-20Z" fill="var(--orange-500)" stroke="var(--navy-900)" strokeWidth="1.800" /><path d="M-4 -44H2L11 -30H-4Z" fill="#fff" stroke="var(--navy-900)" strokeWidth="1.400" /><path className="faro" d="M18 -18L120 -4H18Z" />
      {[-140, -122, -52, -34, 4].map(x => <g key={x}><circle cx={x} cy="-7" r="7.500" fill="var(--navy-900)" /><circle cx={x} cy="-7" r="2.800" fill="var(--navy-200)" /></g>)}
    </g></g>
  );
}
