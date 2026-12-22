'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/* Una escena propia por trabajo destacado. Mundo de 800 × 494, sin recortar otros dibujos. */
const caja = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const aro = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** T: con contorno. M: color sin contorno. */
const T = ({ d, k = 'no', w = 2 }: { d: string; k?: string; w?: number }) => <path className={`et e-${k}`} d={d} style={{ strokeWidth: w }} />;
const M = ({ d, k }: { d: string; k: string }) => <path className={`e-${k}`} d={d} />;
const Cano = ({ d, w = 20, k = 'blanco' }: { d: string; w?: number; k?: string }) => <><path className="ec-ext" d={d} style={{ strokeWidth: w }} /><path className={`ec-int c-${k}`} d={d} style={{ strokeWidth: w - 5 }} /></>;
const Flujo = ({ d, w = 4 }: { d: string; w?: number }) => <path className="e-flujo" d={d} style={{ strokeWidth: w }} />;
const Arbol = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><M d="M-4 0V-44H4V0Z" k="medio" /><M d={aro(0, -70, 30) + aro(-22, -52, 20) + aro(22, -52, 21)} k="arbol" /></g>;

/** Persona con casco, de unos 100 de alto. */
function Persona({ x, y, s = 1, brazo, children }: { x: number; y: number; s?: number; brazo?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${Math.abs(s)})`}>
      <M d="M-11 0L-9 -46H9L12 0H3L0 -32L-3 0Z" k="pantalon" /><M d="M-14 0H-2V-6H-10ZM2 0H16L12 -6H2Z" k="bota" />
      <M d="M-13 -82Q0 -88 13 -82L12 -42H-12Z" k="naranja" /><M d="M-12.5 -62H12.5V-57H-12.5Z" k="blanco" />
      <path className="e-brazo" d={brazo ?? 'M-9 -76L-14 -48'} /><M d={aro(0, -94, 9)} k="piel" /><M d="M-11 -96Q-10 -109 1 -109Q12 -108 11 -97L16 -95H-11Z" k="casco" />
      {children}
    </g>
  );
}

function Casa({ x, w, h = 74, y = 410 }: { x: number; w: number; h?: number; y?: number }) {
  return <><T d={caja(x, y - h, w, h)} k="blanco" /><M d={caja(x + w * 0.78, y - h + 1, w * 0.22 - 1, h - 2)} k="claro" /><T d={`M${x - 12} ${y - h}L${x + w * 0.28} ${y - h - 38}H${x + w * 0.72}L${x + w + 12} ${y - h}Z`} k="navy" /><T d={caja(x + 14, y - h + 20, 26, 24) + `M${x + 27} ${y - h + 20}v24`} k="luz" /><T d={caja(x + w * 0.5, y - h + 24, 22, h - 24)} k="naranja" /></>;
}

/** Línea de media tensión sobre la calle, con un hidroelevador trabajando en el último poste. */
function Anillo() {
  const P = [128, 412, 690], tramo = (a: number, b: number, y: number, f: number) => `M${a} ${y}Q${(a + b) / 2} ${y + f} ${b} ${y}`;
  const fases = [-40, 0, 40].map(o => tramo(-170 + o, P[0] + o, 86, 34) + tramo(P[0] + o, P[1] + o, 86, 34) + tramo(P[1] + o, P[2] + o, 86, 34) + tramo(P[2] + o, 980 + o, 86, 34)).join('');
  return (
    <>
      <M d="M0 0H800V494H0Z" k="cielo" /><M d={aro(606, 74, 30)} k="blanco" /><M d="M0 384Q120 358 260 376T520 366T800 372V420H0Z" k="monte" />
      <M d="M0 410H800V494H0Z" k="vereda" /><M d="M0 432H800V494H0Z" k="calle" /><M d={serie(9, i => caja(14 + i * 96, 461, 46, 5))} k="blanco" />
      <Arbol x={44} y={410} s={0.95} /><Arbol x={352} y={410} s={1.05} /><Arbol x={770} y={410} s={1.1} />
      <Casa x={164} w={128} /><Casa x={452} w={104} h={68} />
      {/* Baja tensión y acometidas */}
      <path className="e-cable" style={{ strokeWidth: 4 }} d={tramo(-170, P[0], 196, 26) + tramo(P[0], P[1], 196, 26) + tramo(P[1], P[2], 196, 26) + tramo(P[2], 980, 196, 26)} /><path className="e-cable" d="M128 196Q178 250 200 298M412 196Q458 250 482 304" />
      <path className="e-cable" d={fases} />
      {P.map(x => <g key={x}><T d={`M${x - 8} 418L${x - 5} 66H${x + 5}L${x + 8} 418Z`} k="medio" /><T d={caja(x - 52, 106, 104, 9)} k="claro" /><T d={`M${x - 34} 114L${x} 146L${x + 34} 114`} w={3} />{[-40, 0, 40].map(o => <T key={o} d={o ? `M${x + o - 4} 106V88H${x + o + 4}V106ZM${x + o - 9} 99H${x + o + 9}V104H${x + o - 9}ZM${x + o - 8} 91H${x + o + 8}V95H${x + o - 8}Z` : `M${x - 4} 66V88H${x + 4}V66Z`} k="naranja" w={1.4} />)}</g>)}
      {/* Transformador en el poste del medio */}
      <T d="M452 114V168M372 114V168M412 146L432 168" w={1.8} /><T d="M366 168h12v24h-12ZM446 168h12v24h-12ZM426 168h12v24h-12Z" k="blanco" w={1.6} />
      <T d="M356 282H468V291H356Z" k="medio" /><T d="M376 222H448V282H376Z" k="navy" /><path className="e-aleta" d={serie(7, i => `M${386 + i * 9} 232V274`)} /><T d="M384 222V206H392V222M408 222V206H416V222M432 222V206H440V222" k="naranja" w={1.6} /><path className="e-cable" d="M372 192Q376 200 388 206M432 192L412 206M452 192Q448 200 436 206" />
      {/* Hidroelevador */}
      <T d="M584 372L640 252L664 160" w={15} /><path className="e-pluma" d="M584 372L640 252L664 160" /><T d={aro(640, 252, 8) + aro(584, 372, 9)} k="navy" />
      <Persona x={664} y={168} s={0.66} brazo="M8 -76L24 -92" /><T d="M642 126H686L682 168H646Z" k="blanco" />
      <T d="M506 382H674V414H506Z" k="blanco" /><T d="M674 414V350H704Q716 350 722 364L734 386V414Z" k="naranja" /><T d="M686 360H704L716 384H686Z" k="luz" /><T d="M516 366H566V382H516Z" k="medio" /><M d="M508 400H672V406H508Z" k="naranja" />
      <T d={aro(546, 418, 18) + aro(704, 418, 18)} k="navy" /><M d={aro(546, 418, 7) + aro(704, 418, 7)} k="medio" />
      <Persona x={326} y={430} s={0.78} brazo="M9 -76L20 -100" /><M d="M300 430L307 404H311L318 430ZM470 430L477 404H481L488 430Z" k="naranja" />
      <Flujo d={tramo(-210, P[0] - 40, 86, 34) + tramo(P[0] - 40, P[1] - 40, 86, 34) + tramo(P[1] - 40, P[2] - 40, 86, 34) + tramo(P[2] - 40, 940, 86, 34)} w={3.4} />
    </>
  );
}

/** Caldera, línea de vapor aislada con lira de dilatación, turbina y generador. */
function Vapor() {
  const linea = 'M196 132V96H330V44H424V96H566V214';
  return (
    <>
      <M d="M0 0H800V494H0Z" k="cielo" /><M d="M0 430H800V494H0Z" k="vereda" /><M d={serie(5, i => caja(270 + i * 108, 150, 64, 96))} k="monte" />
      <T d="M0 430H800" w={2.4} />
      {/* Caldera */}
      <T d="M84 150V-6H122V150Z" k="medio" /><M d="M84 40H122V62H84Z" k="naranja" />
      <T d="M46 170H288V430H46Z" k="blanco" /><M d="M250 171H287V429H250Z" k="claro" /><T d={serie(5, i => `M46 ${216 + i * 43}H288`)} w={1} /><T d="M36 418H298V430H36Z" k="medio" />
      <T d="M74 132H260Q280 132 280 154T260 176H74Q54 176 54 154T74 132Z" k="medio" /><T d="M92 132V176M242 132V176" w={1.4} />
      <T d={aro(150, 318, 54)} k="medio" /><T d={aro(150, 318, 40)} k="navy" /><g className="e-llama"><M d="M150 350Q120 346 126 318Q132 326 138 320Q134 298 154 284Q152 302 166 308Q174 314 172 300Q184 322 174 338Q166 350 150 350Z" k="naranja" /><M d="M150 350Q136 346 141 330Q148 332 152 318Q164 332 160 344Q157 350 150 350Z" k="luz" /></g>
      <T d={aro(240, 250, 17)} k="blanco" /><T d="M240 250L250 239" w={2.6} /><T d={caja(222, 290, 36, 52)} k="navy" /><M d={aro(233, 304, 4)} k="naranja" /><M d={aro(247, 304, 4)} k="blanco" />
      {/* Soportes */}
      <T d="M340 430V112M414 430V112M340 330L414 220M340 220L414 330M340 200H414M326 112H428M500 430V112M486 112H514" w={6} /><path className="e-perfil" d="M340 430V112M414 430V112M340 330L414 220M340 220L414 330M340 200H414M326 112H428M500 430V112M486 112H514" />
      {/* Línea de vapor */}
      <Cano d={linea} w={28} /><path className="e-junta" d="M250 82V110M300 82V110M316 70H344M364 30V58M396 30V58M410 70H438M466 82V110M530 82V110M552 150H580M552 180H580" /><Flujo d={linea} w={6} />
      {/* Válvula de seguridad con escape */}
      <T d="M108 132V112H124V132ZM104 96H128V112H104Z" k="naranja" /><T d="M128 104H146V80" w={5} /><g className="e-nube"><M d={aro(150, 62, 11) + aro(164, 46, 14) + aro(182, 32, 11)} k="blanco" /></g>
      {/* Turbina y generador */}
      <T d="M484 368H768V430H484Z" k="medio" /><T d="M520 430V396H560V430M690 430V396H730V430" k="claro" />
      <T d="M548 214H584V232H578V262H554V232H548Z" k="naranja" /><T d="M534 240H554M524 240a10 10 0 1 0 20 0a10 10 0 1 0 -20 0" w={3} />
      <T d="M506 288L546 262H582L648 236V368H506Z" k="blanco" /><path className="e-junta" d="M530 273V368M556 262V368M582 262V368M614 249V368" /><T d="M498 322H656" w={3} /><M d="M508 324H647V366H508Z" k="claro" /><T d={serie(8, i => aro(518 + i * 18, 322, 2.6))} k="navy" w={1} />
      <T d="M648 300H674V324H648Z" k="navy" />
      <T d="M674 264H764V360H674Z" k="naranja" /><path className="e-aleta osc" d={serie(6, i => `M686 ${280 + i * 13}H752`)} /><T d="M700 264V246H738V264Z" k="navy" /><T d="M682 360H698V368H682ZM740 360H756V368H740Z" k="navy" />
      <Persona x={446} y={446} s={0.98} brazo="M8 -76L26 -88" ><M d="M20 -100H38V-78H20Z" k="blanco" /></Persona>
    </>
  );
}

/** Medición nocturna: un técnico con luxómetro sobre una grilla de puntos. */
function Luz() {
  const farol = (x: number, l: number) => <g key={x}><path className="e-haz" d={`M${x + l - 16} 116H${x + l + 16}L${x + l + 130} 424H${x + l - 130}Z`} /><ellipse className="e-charco" cx={x + l} cy="428" rx="132" ry="17" /><path className="e-poste" d={`M${x} 428V96Q${x} 84 ${x + l * 0.4} 84H${x + l}`} /><M d={`M${x + l - 24} 100Q${x + l} 76 ${x + l + 24} 100V108H${x + l - 24}Z`} k="medio" /><M d={caja(x + l - 18, 108, 36, 8)} k="foco" /></g>;
  return (
    <>
      <M d="M0 0H800V494H0Z" k="noche" /><M d={serie(26, i => aro((i * 137) % 790 + 5, (i * 53) % 190 + 8, i % 3 ? 1.1 : 1.8))} k="blanco" /><M d={aro(712, 62, 26)} k="luna" /><M d={aro(722, 54, 23)} k="noche" />
      {/* Complejo al fondo */}
      <M d="M0 400V300H60V230H78V300H104V170H128V300H150V260H232V400ZM248 400V206H270V400ZM282 400V140H310V400ZM322 400V250H400V400ZM560 400V190H586V400ZM598 400V120H628V400ZM640 400V232H662V400ZM676 400V280H800V400Z" k="silueta" /><path className="e-rejilla" d="M128 212H248M128 226H248M310 180H560M310 196H560M628 160H640M586 220H598M586 300H640M400 196V400M470 196V400" />
      <M d={[[69, 236], [116, 178], [259, 214], [296, 150], [296, 220], [573, 200], [613, 130], [613, 210], [651, 240], [730, 292]].map(([a, b]) => aro(a, b, 3)).join('')} k="foco" />
      <M d="M0 400H800V494H0Z" k="suelo" /><path className="e-grilla" d={serie(5, i => `M0 ${414 + i * i * 4.6}H800`) + serie(17, i => `M${400 + (i - 8) * 46} 400L${400 + (i - 8) * 96} 494`)} />
      {/* Tanque y cañerías iluminados */}
      <M d="M534 250Q610 226 686 250V424H534Z" k="blanco" /><M d="M640 238Q666 242 686 250V424H640Z" k="claro" /><path className="e-junta" d="M534 296H686M534 340H686M534 384H686" /><path className="e-escalera" d="M544 424L632 252M556 424L644 252" /><path className="e-escalera fino" d={serie(12, i => `M${550 + i * 7.3} ${412 - i * 14.3}h12`)} />
      <path className="e-linea-n" d="M-20 372H200V352H534" />
      {farol(96, 84)}{farol(720, -84)}{farol(330, 80)}
      {/* Puntos medidos */}
      <g className="e-puntos">{[90, 180, 270, 500, 590, 680].map((x, i) => <path key={x} d={`M${x} 438l9 6l-9 6l-9 -6Z`} style={{ animationDelay: `${i * 0.3}s` }} />)}</g>
      <Persona x={396} y={462} s={1.75} brazo="M8 -74L30 -66"><path className="e-brazo" d="M-8 -74L-16 -54L-2 -52" /><M d="M-10 -66H8V-42H-10Z" k="blanco" /><path className="e-letra" d="M-6 -60H4M-6 -55H4M-6 -50H1" /><M d="M27 -78H41V-54H27Z" k="medio" /><M d="M29 -75H39V-67H29Z" k="foco" /><path className="e-cablecito" d="M34 -78Q34 -90 46 -90" /><M d={aro(49, -90, 4.5)} k="blanco" /></Persona>
    </>
  );
}

/** Tanques de asfalto con medición de nivel por radar y su tablero. */
function Tanques() {
  const tanque = (x: number, w: number, y: number, n: number, i: number) => {
    const c = x + w / 2, a = 424 - (424 - y) * n;
    return (
      <g key={x}>
        <T d={`M${x - 4} ${y}L${c - 16} ${y - 34}H${c + 16}L${x + w + 4} ${y}Z`} k="medio" /><T d={caja(x, y, w, 424 - y)} k="blanco" /><M d={caja(x + w * 0.8, y + 1, w * 0.2 - 1, 422 - y)} k="claro" /><path className="e-junta" d={serie(4, k => `M${x} ${y + (k + 1) * (424 - y) / 5}h${w}`)} />
        <T d={caja(c - 38, y + 22, 76, 384 - y)} k="hueco" /><path className="e-onda" d={`M${c} ${y + 22}L${c - 30} ${a}H${c + 30}Z`} /><g className="e-nivel" style={{ animationDelay: `${-i * 1.7}s` }}><M d={caja(c - 37, a, 74, 406 - a)} k="asfalto" /><M d={caja(c - 37, a, 74, 5)} k="naranja" /></g>
        <path className="e-junta" d={serie(6, k => `M${c - 38} ${y + 48 + k * (350 - y) / 6}h10`)} /><T d={caja(c - 38, y + 22, 76, 384 - y)} />
        <T d={`M${x + 6} ${y - 4}V${y - 30}M${x + w - 6} ${y - 4}V${y - 30}M${x + 6} ${y - 30}L${c - 24} ${y - 58}M${x + w - 6} ${y - 30}L${c + 24} ${y - 58}M${c - 24} ${y - 36}V${y - 58}M${c + 24} ${y - 36}V${y - 58}`} w={1.8} />
        <T d={`M${c - 7} ${y - 34}V${y - 48}H${c + 7}V${y - 34}ZM${c - 14} ${y - 72}H${c + 14}V${y - 48}H${c - 14}Z`} k="naranja" />
      </g>
    );
  };
  const senal = 'M126 84V46H646V250M304 118V46M474 150V46';
  return (
    <>
      <M d="M0 0H800V494H0Z" k="cielo" /><M d="M0 424V330H40V290H58V330H96V424ZM560 424V250H580V424ZM596 424V210H620V424ZM740 424V300H800V424Z" k="monte" /><M d="M0 424H800V494H0Z" k="vereda" />
      <T d="M30 424H222M212 424H396M390 424H560" w={8} />
      {tanque(38, 176, 156, 0.7, 0)}{tanque(228, 152, 190, 0.45, 1)}{tanque(394, 160, 222, 0.6, 2)}
      <T d="M0 424H800" w={2.4} />
      {/* Colector con bombas */}
      <Cano d="M20 454H574" w={18} k="naranja" /><T d={[126, 304, 474].map(x => `M${x - 8} 424V445H${x + 8}V424Z`).join('')} k="medio" /><T d={[126, 304, 474].map(x => `M${x - 14} 428L${x + 14} 442V428L${x - 14} 442Z`).join('')} k="blanco" />
      {/* Señales */}
      <path className="e-bandeja" d={senal} /><Flujo d={senal} w={3.4} />
      {/* Tablero */}
      <T d="M592 250H706V430H592Z" k="medio" /><T d="M602 262H696V346H602Z" k="noche" />{[0.7, 0.45, 0.6].map((n, i) => <g key={i}><path className="e-barra" d={caja(612 + i * 28, 272, 18, 62)} /><M d={caja(614 + i * 28, 332 - 58 * n, 14, 58 * n)} k="naranja" /></g>)}
      <M d={[0, 1, 2, 3].map(i => aro(614 + i * 22, 364, 5)).join('')} k="blanco" /><T d="M602 382H696V418H602Z" k="claro" /><T d={serie(4, i => `M612 ${390 + i * 7}H686`)} w={1.4} />
      <Persona x={748} y={462} s={-1.35} brazo="M8 -74L36 -92" />
    </>
  );
}

const ESCENAS = { anillo: Anillo, vapor: Vapor, luz: Luz, tanques: Tanques };
export type IdEscena = keyof typeof ESCENAS;

/** Se mueve solo mientras está en pantalla. */
export function Escena({ id }: { id: IdEscena }) {
  const ref = useRef<SVGSVGElement>(null), Dibujo = ESCENAS[id];
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (ref.current) ref.current.dataset.viva = String(e.isIntersecting); }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return <svg ref={ref} className="esc" viewBox="0 0 800 494" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Dibujo /></svg>;
}
