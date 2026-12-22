import type { CSSProperties, ReactNode } from 'react';

/*
 * Una lámina por especialidad. Mundo de 800 × 800. El mismo dibujo se pinta dos veces: como plano y como obra,
 * y un corte a 67° descubre la obra. `--a` (0–1) dibuja el plano y `data-viva` pone el sistema en servicio.
 */
const caja = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
const aro = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const enX = (d: string) => ({ '--x': Math.min(1, Math.max(0, parseFloat(d.slice(1)) / 800)) }) as CSSProperties;

/** Trazo. `k` es el relleno en la obra; en el plano solo se ve la línea. */
const T = ({ d, k = 'no', w = 2 }: { d: string; k?: string; w?: number }) => <path className={`lt k-${k}`} d={d} pathLength={1} style={{ ...enX(d), strokeWidth: w }} />;
/** Color sin contorno: solo en la obra. */
const M = ({ d, k }: { d: string; k: string }) => <path className={`lm k-${k}`} d={d} />;
/** Caño visto de costado, con circulación. */
const Cano = ({ d, k, w = 14 }: { d: string; k: string; w?: number }) => (
  <g style={enX(d)}><path className="lc-ext" d={d} pathLength={1} style={{ strokeWidth: w }} /><path className={`lc-int c-${k}`} d={d} style={{ strokeWidth: w - 4 }} /><path className={`lc-flujo f-${k}`} d={d} style={{ strokeWidth: w * 0.3 }} /></g>
);
const R = ({ x, y, children, fin, menor, aire }: { x: number; y: number; children: ReactNode; fin?: boolean; /** No entra en celular. */ menor?: boolean; /** Va sobre el cielo, no sobre el suelo. */ aire?: boolean }) => <text className={`lr${menor ? ' menor' : ''}${aire ? ' aire' : ''}`} x={x} y={y} textAnchor={fin ? 'end' : 'start'}>{children}</text>;

function Casa({ x, w = 104 }: { x: number; w?: number }) {
  return <><T d={caja(x, 206, w, 74)} k="blanco" /><M d={caja(x + w * 0.72, 207, w * 0.28 - 1, 72)} k="claro" /><T d={`M${x - 10} 206L${x + w / 2} 158L${x + w + 10} 206Z`} k="navy" /><T d={caja(x + 16, 226, 24, 24)} k="luz" /><T d={caja(x + w - 40, 232, 22, 48)} k="naranja" /></>;
}

/** Corte de una calle: agua potable, cloaca por gravedad y pozo de bombeo. */
function Saneamiento() {
  return (
    <>
      <M d="M-3000 -3000H4000V280H-3000Z" k="cielo" /><M d="M-3000 280H4000V430H-3000Z" k="tierra1" /><M d="M-3000 430H4000V610H-3000Z" k="tierra2" /><M d="M-3000 610H4000V4000H-3000Z" k="tierra3" />
      <T d={'M-900 280H1700' + serie(40, i => `M${-880 + i * 66} 280l-12 14`)} w={2.4} />
      {/* Napa y piedras */}
      <M d={serie(16, i => { const x = -40 + i * 61, y = 470 + ((i * 97) % 290); return `M${x} ${y}l12 -7l13 5l-3 9l-17 3Z`; })} k="piedra" />
      <Casa x={52} /><Casa x={184} w={92} />
      {/* Calle */}
      <M d={caja(312, 276, 206, 16)} k="navy" /><T d="M312 276H518V292H312Z" /><T d="M312 276V268H300V280M518 276V268H530V280" k="medio" />
      {/* Agua potable: red, conexiones domiciliarias y cámara de válvulas */}
      <Cano d="M-300 352H760V120" k="agua" /><Cano d="M104 352V282" k="agua" w={9} /><Cano d="M226 352V282" k="agua" w={9} />
      <T d="M352 292V398H478V292H466V386H364V292Z" k="medio" /><T d="M386 276H444V284H386Z" k="naranja" />
      <T d="M396 338L434 366V338L396 366Z" k="blanco" /><T d="M415 352V322M401 322H429" w={3.4} />
      {/* Tanque elevado */}
      <T d="M716 280L728 118M804 280L792 118M722 200H798M718 252L796 200M724 200L794 140" w={3} /><T d="M694 40Q760 8 826 40V104Q760 134 694 104Z" k="blanco" /><M d="M786 28Q812 32 825 41V103Q808 112 786 116Z" k="claro" /><T d="M694 62H826" w={1.4} />
      {/* El agua potable pasa por detrás de la boca de registro y del pozo: nunca los atraviesa */}
      <T d={caja(284, 288, 52, 232)} k="hueco" /><T d={caja(582, 262, 134, 442)} k="hueco" />
      {/* Cloaca por gravedad */}
      <Cano d="M80 282V486" k="cloaca" w={11} /><Cano d="M206 282V492" k="cloaca" w={11} />
      <Cano d="M-300 470L584 512" k="cloaca" w={22} />
      <T d="M268 292H284V520H336V292H352V536H268Z" k="medio" /><T d="M282 276H338V288H282Z" k="navy" /><T d={serie(7, i => `M286 ${322 + i * 24}h14`)} w={2.6} />
      {/* Pozo de bombeo */}
      <T d="M566 262H582V704H716V262H732V722H566Z" k="medio" /><T d="M556 250H742V264H556Z" k="navy" /><T d="M600 236H650V250H600Z" k="naranja" />
      <M d="M583 604H715V703H583Z" k="agua-sucia" /><T d="M583 604H715" w={1.6} />
      <T d="M606 700V654Q606 644 616 644H630Q640 644 640 654V700Z" k="naranja" /><T d="M662 700V654Q662 644 672 644H686Q696 644 696 654V700Z" k="naranja" /><T d="M602 690H644M658 690H700" w={3} />
      <Cano d="M623 644V420H679M679 644V420H1300" k="cloaca" w={12} />
      <T d="M614 470L632 490H614L632 470ZM670 470L688 490H670L688 470Z" k="blanco" />
      <T d="M594 540V626M588 626H600" w={1.6} />
      {/* Cotas y rótulos */}
      <g className="lcota"><path d="M540 280V722M532 280H556M532 722H556" /><path d="M400 516V552M392 552H470" /></g>
      <R menor x={372} y={422}>Cámara de válvulas</R><R x={112} y={334}>Agua potable</R><R x={20} y={512}>Cloaca</R><R menor x={226} y={562}>Boca de registro</R><R menor x={402} y={576}>i = 0,4 %</R><R x={566} y={752}>Pozo de bombeo</R><R menor x={530} y={650} fin>−6,60</R>
    </>
  );
}

const Aislador = ({ x, y, n = 4 }: { x: number; y: number; n?: number }) => <T d={serie(n, i => `M${x - 7} ${y + i * 8}h14v5h-14Z`)} k="naranja" w={1.4} />;

/** Una subestación de 33/0,4 kV y, arriba, su diagrama unifilar. Cada símbolo está sobre el equipo que representa. */
function Electricidad() {
  const guia = (x: number, a: number, b: number) => `M${x} ${a}V${b}`;
  return (
    <>
      <M d="M-3000 -3000H4000V340H-3000Z" k="papel" /><M d="M-3000 340H4000V700H-3000Z" k="cielo" /><M d="M-3000 700H4000V4000H-3000Z" k="tierra1" />
      <T d="M-900 700H1700" w={2.4} /><T d="M-900 340H1700" w={1.2} />
      {/* Unifilar */}
      <g className="uni">
        <path className="uni-l" pathLength={1} d="M-300 190H176M176 190L196 178M202 190H262M302 190H372M452 190H540M540 110V270M540 110H590M540 190H590M540 270H590M622 110H700M622 190H700M622 270H700" />
        <path className="uni-v" d="M-300 190H176L202 190H262H302H372M452 190H540M540 190V110H700M540 190H700M540 190V270H700" />
        <path className="uni-s" d={`M176 182v16M202 182v16${caja(262, 170, 40, 40)}${aro(396, 190, 24)}${aro(428, 190, 24)}${caja(590, 98, 32, 24)}${caja(590, 178, 32, 24)}${caja(590, 258, 32, 24)}M700 98l18 12l-18 12ZM700 178l18 12l-18 12ZM700 258l18 12l-18 12Z`} />
        <path className="uni-b" d="M540 88V292M60 150V230" />
      </g>
      <g className="lcota"><path d={guia(189, 206, 470) + guia(282, 250, 520) + guia(412, 222, 480) + guia(606, 290, 520)} /></g>
      <R x={40} y={138}>33 kV</R><R menor x={156} y={164}>Seccionador</R><R menor x={244} y={240}>Interruptor</R><R x={368} y={148}>Transformador</R><R x={522} y={76}>0,4 kV</R><R x={728} y={116}>Bombas</R><R x={728} y={196}>Luz</R><R x={728} y={276}>Planta</R>
      {/* Torre y línea */}
      <T d="M34 700L62 400H78L106 700M42 616L100 640M98 616L40 640M50 530L92 556M90 530L48 556M57 460L84 480M83 460L56 480M24 430H116L70 404Z" w={2.6} /><Aislador x={30} y={432} n={3} /><Aislador x={110} y={432} n={3} />
      <T d="M-300 420Q-120 474 30 456Q110 500 189 474" w={2} /><path className="viva" d="M-300 420Q-120 474 30 456Q110 500 189 474" />
      {/* Pórtico con seccionador */}
      <T d="M150 700V452H160V700M218 700V452H228V700M142 442H236V454H142Z" k="medio" /><T d="M150 520H228M150 520L228 600M228 520L150 600M150 600H228" w={1.6} /><Aislador x={172} y={410} /><Aislador x={206} y={410} /><T d="M172 408L206 408" w={4} />
      <T d="M206 408Q246 446 282 500" w={2} /><path className="viva" d="M172 408H206Q246 446 282 500" />
      {/* Interruptor */}
      <Aislador x={282} y={502} n={7} /><T d="M264 560H300V606H264Z" k="blanco" /><T d="M270 606V700M294 606V700M262 688H302" w={3} /><T d="M282 560Q330 470 372 486" w={2} /><path className="viva" d="M282 560Q330 470 372 486" />
      {/* Transformador */}
      <T d={caja(334, 684, 164, 16)} k="medio" /><T d={caja(352, 556, 124, 122)} k="blanco" /><M d={caja(446, 557, 29, 120)} k="claro" /><T d={serie(5, i => caja(334, 574 + i * 19, 18, 12)) + serie(5, i => caja(476, 574 + i * 19, 18, 12))} k="medio" w={1.4} /><T d="M362 678V684H380V678M448 678V684H466V678" k="navy" /><Aislador x={372} y={490} n={8} /><Aislador x={404} y={490} n={8} /><Aislador x={450} y={522} /><T d="M424 528H438V556H424ZM398 516Q396 508 404 508H436Q444 508 442 516L438 528H402Z" k="claro" />
      <T d="M400 604L418 604L408 624H424L396 656L404 632H390Z" k="naranja" w={1.4} />
      <T d="M450 522Q500 486 540 530" w={2.6} /><path className="viva" d="M450 522Q500 486 540 530" />
      {/* Sala de tableros */}
      <T d={caja(532, 520, 236, 180)} k="blanco" /><T d="M520 504H780V522H520Z" k="navy" /><M d={caja(533, 660, 234, 39)} k="claro" />
      {[0, 1, 2, 3].map(i => <g key={i}><T d={caja(552 + i * 36, 568, 34, 120)} k="medio" /><T d={caja(558 + i * 36, 578, 22, 18)} k="luz" w={1.4} /><T d={`M${560 + i * 36} 612h18M${560 + i * 36} 620h18`} w={1.4} /><circle className="led" cx={569 + i * 36} cy={640} r="4" /></g>)}
      <T d={caja(710, 588, 40, 112)} k="naranja" /><T d="M600 540H680V548H600Z" k="luz" />
      {/* Cerco, malla de tierra */}
      <T d={'M120 742H520' + serie(9, i => `M${140 + i * 46} 700V742`)} w={1.6} /><R menor x={124} y={768}>Malla de puesta a tierra</R>
    </>
  );
}

const Persona = ({ x, y }: { x: number; y: number }) => <g className="lm-g" transform={`translate(${x} ${y})`}><M d="M-5 0V-16H5V0H1V-12H-1V0Z" k="navy" /><M d="M-7 -34H7V-15H-7Z" k="naranja" /><M d={aro(0, -40, 5.5)} k="piel" /><M d="M-8 -41Q0 -53 8 -41Z" k="navy" /></g>;

/** Un edificio de hormigón y una nave metálica, con sus fundaciones a la vista. En servicio, la carga baja hasta el suelo. */
function Civil() {
  const base = (x: number) => <g key={x}><T d={`M${x - 46} 548H${x + 46}V574H${x - 46}ZM${x - 46} 548L${x - 14} 528H${x + 14}L${x + 46} 548Z`} k="medio" /><T d={caja(x - 9, 470, 18, 58)} k="medio" /><path className="arm" d={`M${x - 40} 566H${x + 40}M${x - 4} 474V566M${x + 4} 474V566` + serie(6, i => `M${x - 36 + i * 14.4} 566v-10`)} /></g>;
  const cabezal = (x: number) => <g key={x}><T d={serie(2, i => caja(x - 32 + i * 46, 520, 18, 206))} k="medio" /><T d={caja(x - 44, 488, 88, 34)} k="medio" /><path className="arm" d={`M${x - 38} 514H${x + 38}` + serie(2, i => `M${x - 27 + i * 46} 500V718M${x - 19 + i * 46} 500V718` + serie(9, j => `M${x - 28 + i * 46} ${536 + j * 21}h10`))} /></g>;
  return (
    <>
      <M d="M-3000 -3000H4000V470H-3000Z" k="cielo" /><M d="M-3000 470H4000V600H-3000Z" k="tierra1" /><M d="M-3000 600H4000V690H-3000Z" k="tierra2" /><M d="M-3000 690H4000V4000H-3000Z" k="tierra3" />
      <M d={serie(14, i => { const x = -30 + i * 66, y = 714 + ((i * 53) % 90); return `M${x} ${y}l12 -7l13 5l-3 9l-17 3Z`; })} k="piedra" />
      <T d={'M-900 470H1700' + serie(40, i => `M${-880 + i * 66} 470l-12 14`)} w={2.4} /><T d="M-900 690H1700" w={1.2} />
      {/* Edificio de hormigón */}
      {[74, 194, 314].map(base)}
      <T d={[74, 194, 314].map(x => caja(x - 9, 190, 18, 280)).join('')} k="medio" />
      <T d={caja(83, 212, 102, 66) + caja(203, 212, 102, 66) + caja(83, 304, 102, 66) + caja(203, 304, 102, 66)} k="blanco" /><T d={[83, 203].map(x => [224, 316].map(y => caja(x + 14, y, 32, 42) + caja(x + 56, y, 32, 42)).join('')).join('')} k="luz" w={1.6} />
      <T d={caja(83, 396, 102, 74)} k="blanco" /><T d={caja(203, 396, 102, 74)} k="blanco" /><T d={caja(98, 408, 72, 40)} k="luz" w={1.6} /><T d={caja(236, 410, 36, 60)} k="naranja" />
      <T d={[190, 282, 374].map(y => caja(48, y, 292, 22)).join('')} k="medio" /><path className="arm" d={[190, 282, 374].map(y => `M54 ${y + 16}H334` + serie(20, i => `M${60 + i * 14.3} ${y + 5}v11`)).join('')} />
      <T d="M48 190V166H340V190M48 178H340" w={1.6} />
      {/* Nave metálica */}
      {[452, 612, 772].map(cabezal)}
      <T d={[452, 612, 772].map(x => `M${x - 8} 480V236H${x + 8}V480ZM${x - 20} 480H${x + 20}V488H${x - 20}Z`).join('')} k="navy" />
      <T d="M460 470L604 250M460 250L604 470" w={2.4} /><T d="M620 340H764M620 332H764" w={3} />
      <T d="M424 236H800V226H424Z" k="naranja" /><T d="M418 226L612 146L806 226L806 214L612 134L418 214Z" k="naranja" />
      <T d={'M612 146V226' + [1, 2, 3].map(i => { const a = 612 - i * 48, b = 612 + i * 48, y = 146 + i * 20; return `M${a} ${y}V226M${b} ${y}V226M${a} 226L${a + 48} ${y - 20}M${b} 226L${b - 48} ${y - 20}`; }).join('')} w={2.6} />
      {/* Puente grúa */}
      <T d={caja(620, 312, 144, 20)} k="naranja" /><T d="M676 300H708V312H676ZM692 332V388M684 388H700V396Q692 408 684 396Z" k="medio" w={1.8} />
      <Persona x={374} y={470} /><Persona x={530} y={470} /><Persona x={690} y={470} />
      {/* Camino de la carga */}
      <path className="viva" d="M74 200V560" /><path className="viva" d="M194 200V560" /><path className="viva" d="M314 200V560" /><path className="viva" d="M452 236V500M452 500L430 524V716M452 500L476 524V716" /><path className="viva" d="M612 236V500M612 500L590 524V716M612 500L636 524V716" /><path className="viva" d="M772 236V500M772 500L750 524V716M772 500L796 524V716" />
      {/* Ejes y rótulos */}
      <g className="lcota"><path d={[74, 194, 314].map(x => `M${x} 92V160`).join('') + [452, 612, 772].map(x => `M${x} 92V${x === 612 ? 128 : 204}`).join('')} /><path className="eje" d={[74, 194, 314, 452, 612, 772].map(x => aro(x, 74, 17)).join('')} /></g>
      {['1', '2', '3', '4', '5', '6'].map((n, i) => <text key={n} className="lr centro" x={[74, 194, 314, 452, 612, 772][i]} y={80} textAnchor="middle">{n}</text>)}
      <R menor aire x={86} y={146}>Hormigón armado</R><R menor aire x={460} y={122}>Estructura metálica</R><R x={106} y={620}>Fundación directa</R><R x={536} y={762}>Pilotes</R><R menor x={20} y={722}>Suelo firme</R>
    </>
  );
}

/** Un lazo de control completo: se mide el nivel, el PLC decide y la válvula corrige. Arriba, el mismo lazo en símbolos. */
function Instrumentacion() {
  return (
    <>
      <M d="M-3000 -3000H4000V310H-3000Z" k="papel" /><M d="M-3000 310H4000V700H-3000Z" k="cielo" /><M d="M-3000 700H4000V4000H-3000Z" k="tierra1" />
      <T d="M-900 310H1700" w={1.2} />
      {/* Diagrama de lazo */}
      <g className="uni">
        <path className="uni-l" pathLength={1} d="M-300 214H56M96 214H150M206 178H222" /><path className="uni-g" d="M274 178H424M450 152V84H76V170M476 178H606" />
        <path className="uni-v" d="M274 178H424" /><path className="uni-v" d="M450 152V84H76V170" /><path className="uni-v" d="M476 178H606" />
        <path className="uni-s" d={`M56 200L96 228V200L56 228ZM76 214V190M58 190Q58 170 76 170Q94 170 94 190ZM150 150Q178 136 206 150V246H150Z${aro(248, 178, 26)}${aro(450, 178, 26)}M424 178H476${caja(606, 146, 92, 62)}M632 222H672M652 208V222`} />
        <path className="uni-s" d="M150 196H206M618 194L636 176L652 184L668 162L686 168" />
      </g>
      <text className="lr centro" x={248} y={184} textAnchor="middle">LT</text><text className="lr centro" x={450} y={171} textAnchor="middle">LIC</text><text className="lr centro" x={450} y={196} textAnchor="middle">101</text><text className="lr centro" x={76} y={254} textAnchor="middle">LV</text>
      <R menor x={214} y={138}>Mide</R><R menor x={418} y={138} fin>Decide</R><R menor x={96} y={74}>Corrige</R><R menor x={606} y={134}>Muestra</R>
      <g className="lcota"><path d="M76 266V384M248 210V352M450 210V404M652 230V398" /></g>
      <T d="M-900 700H1700" w={2.4} />
      {/* Entrada de producto y válvula de control */}
      <Cano d="M-300 470H176" k="agua" w={16} /><T d="M52 452L100 488V452L52 488Z" k="blanco" /><T d="M76 470V424M70 424H82" w={4} /><T d="M46 424Q46 392 76 392Q106 392 106 424Z" k="naranja" /><T d="M20 478V700M8 700H32M132 478V700M120 700H144" w={4} />
      {/* Tanque con su transmisor */}
      <T d={caja(164, 700, 176, 14)} k="medio" /><T d="M172 418Q252 372 332 418V700H172Z" k="blanco" /><T d={caja(196, 452, 112, 226)} k="hueco" /><g className="nivel"><M d={caja(197, 540, 110, 137)} k="agua" /><M d={caja(197, 536, 110, 5)} k="navy" /></g><M d={caja(190, 678, 124, 21)} k="blanco" /><T d="M196 678H308" />
      <T d="M196 500h12M196 540h12M196 580h12M196 620h12" w={1.8} /><T d="M240 396V376H256V396ZM232 356H264V376H232Z" k="naranja" /><path className="haz" d="M248 398L214 530H282Z" />
      <Cano d="M332 672H398V760H1300" k="agua" w={14} />
      {/* Canalización de señales */}
      <T d="M264 366H374V640H418M106 408H124V350H386V628H418" w={2.2} /><path className="viva" d="M264 366H374V640H418" /><path className="viva" d="M418 628H386V350H124V408H106" />
      {/* Tablero de PLC */}
      <T d={caja(410, 408, 84, 292)} k="medio" /><T d={caja(420, 420, 64, 268)} k="blanco" /><T d={serie(3, i => caja(428, 432 + i * 62, 48, 44))} k="navy" />{[0, 1, 2].map(i => [0, 1, 2, 3].map(j => <circle key={`${i}${j}`} className="led" cx={436 + j * 11} cy={446 + i * 62} r="3.4" />))}<T d={serie(6, i => `M${430 + i * 9} 624V672`)} w={2} />
      <T d="M494 640H540" w={2.2} /><path className="viva" d="M494 640H540" />
      {/* Sala de control */}
      <T d={caja(532, 372, 262, 328)} k="blanco" /><T d="M520 354H806V374H520Z" k="navy" /><M d={caja(533, 660, 260, 39)} k="claro" />
      <T d={caja(556, 400, 214, 136)} k="navy" /><path className="pant" d="M572 516V420M572 516H672M572 496L590 478L606 486L624 452L642 462L670 440" /><path className="pant" d={caja(700, 420, 44, 96)} /><g className="nivel n2"><path className="pant-n" d={caja(702, 462, 40, 52)} /></g>
      <T d="M560 604H734V616H560ZM574 616V700M720 616V700" k="medio" /><T d={caja(584, 562, 52, 34) + 'M610 596V604' + caja(650, 562, 52, 34) + 'M676 596V604'} k="luz" w={1.8} />
      <g className="lm-g"><M d="M742 628H766V656H742Z" k="naranja" /><M d={aro(754, 614, 10)} k="piel" /><M d="M744 612Q754 596 764 612Z" k="navy" /><M d="M742 656H734V700H742V668H766V656Z" k="navy" /><M d="M746 634L722 604L728 600L752 628Z" k="naranja" /></g><T d="M768 632V668H738M754 668V696M740 700H770" w={2.6} />
      <R x={20} y={740}>Válvula de control</R><R menor x={214} y={740}>Tanque</R><R x={424} y={396}>PLC</R><R x={600} y={740}>Sala de control</R><R menor x={272} y={336}>Transmisor de nivel</R>
    </>
  );
}

const LAMINAS = { civil: Civil, instrumentacion: Instrumentacion, saneamiento: Saneamiento, electricidad: Electricidad };
export type ConLamina = keyof typeof LAMINAS;
export const tieneLamina = (id: string): id is ConLamina => id in LAMINAS;

export function Lamina({ id }: { id: ConLamina }) {
  const D = LAMINAS[id];
  return (
    <svg className={`lam lam-${id}`} viewBox="-10 -30 950 900" preserveAspectRatio="xMidYMid meet">
      <defs><clipPath id={`corte-${id}`}><path className="lam-corte" d="M-4000 -1200H0L-1358 2000H-4000Z" /></clipPath></defs>
      <g className="lam-plano"><D /></g>
      <g className="lam-obra" clipPath={`url(#corte-${id})`}><D /></g>
      <path className="lam-filo" d="M0 -1200L-1358 2000" />
    </svg>
  );
}
