import * as THREE from 'three';

/** La planta en 3D: piezas en metros aproximados, sin depender de cómo se dibujan. */
export type Rol = 'blanco' | 'claro' | 'medio' | 'navy' | 'naranja' | 'agua' | 'pantalla' | 'reja' | 'base';
type V = [number, number, number];
/** Cilindro (h = casquete esférico en p1) del que se calcula el contorno visible. */
export type Contorno = { a: THREE.Vector3; b: THREE.Vector3; ra: number; rb: number; casquete?: boolean };
export type Pieza = { id: string; clave: number; mallas: Map<Rol, THREE.BufferGeometry[]>; aristas: number[]; contornos: Contorno[]; pivote: THREE.Vector3; gira?: boolean };

const v = (p: V) => new THREE.Vector3(...p);
const Y = new THREE.Vector3(0, 1, 0);

class Taller {
  p: Pieza;
  constructor(id: string, x: number, pivote: V = [0, 0, 0]) {
    this.p = { id, clave: THREE.MathUtils.clamp((x + 11.5) / 25, 0, 1), mallas: new Map(), aristas: [], contornos: [], pivote: v(pivote) };
  }
  private suma(g: THREE.BufferGeometry, rol: Rol, umbral: number | null = 28) {
    const o = this.p.pivote; g.translate(-o.x, -o.y, -o.z);
    if (umbral !== null) this.p.aristas.push(...new THREE.EdgesGeometry(g, umbral).getAttribute('position').array);
    const plano = g.index ? g.toNonIndexed() : g; plano.deleteAttribute('uv');
    this.p.mallas.set(rol, [...(this.p.mallas.get(rol) ?? []), plano]);
    return this;
  }
  /** Caja apoyada en y. */
  caja(x: number, y: number, z: number, w: number, h: number, d: number, rol: Rol) { return this.suma(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), rol); }
  cil(a: V, b: V, r: number, rol: Rol, rb = r, abierto = false) {
    const A = v(a), B = v(b), dir = B.clone().sub(A), L = dir.length();
    const g = new THREE.CylinderGeometry(rb, r, L, 56, 1, abierto).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize())).translate(A.x, A.y, A.z);
    if (rb > 0.02) this.p.contornos.push({ a: A.sub(this.p.pivote), b: B.sub(this.p.pivote), ra: r, rb });
    return this.suma(g, rol);
  }
  casquete(c: V, eje: V, r: number, rol: Rol) {
    const g = new THREE.SphereGeometry(r, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, v(eje))).translate(...c);
    const a = v(c).sub(this.p.pivote);
    this.p.contornos.push({ a, b: a.clone().add(v(eje)), ra: r, rb: r, casquete: true });
    return this.suma(g, rol, null);
  }
  perfil(a: V, b: V, r = 0.05, rol: Rol = 'reja') {
    const A = v(a), dir = v(b).sub(A), L = dir.length();
    const g = new THREE.BoxGeometry(r * 2, L, r * 2).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize())).translate(A.x, A.y, A.z);
    return this.suma(g, rol, null);
  }
  aro(c: V, r: number, t = 0.03) { return this.suma(new THREE.TorusGeometry(r, t, 6, 56).rotateX(Math.PI / 2).translate(...c), 'reja', null); }
  baranda(c: V, r: number, h = 0.6) {
    this.aro([c[0], c[1] + h, c[2]], r).aro([c[0], c[1] + h / 2, c[2]], r, 0.02);
    for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2, x = c[0] + Math.cos(q) * r, z = c[2] + Math.sin(q) * r; this.perfil([x, c[1], z], [x, c[1] + h, z], 0.022); }
    return this;
  }
  disco(c: V, r: number, rol: Rol, interior = 0) { return this.suma(new THREE.RingGeometry(interior, r, 64).rotateX(-Math.PI / 2).translate(...c), rol); }
}

export const BASE = { x0: -11.8, x1: 13.6, z0: -5.4, z1: 6.2 };
export const EJES_X = [-9.3, -4.2, -1, 1.2, 3.4, 5.6, 9.8];
export const EJES_Z = [-3.4, -0.3, 2.6];

export function piezas(): Pieza[] {
  const l: Taller[] = [];
  const t = (id: string, x: number, piv?: V) => { const n = new Taller(id, x, piv); l.push(n); return n; };

  t('base', -20).caja((BASE.x0 + BASE.x1) / 2, -0.55, (BASE.z0 + BASE.z1) / 2, BASE.x1 - BASE.x0, 0.55, BASE.z1 - BASE.z0, 'base');

  // Parque de tanques con su recinto de contención
  const muro = t('recinto', -11);
  muro.caja(-9.3, 0, -4.75, 4.4, 0.4, 0.14, 'medio').caja(-9.3, 0, 4.35, 4.4, 0.4, 0.14, 'medio').caja(-11.43, 0, -0.2, 0.14, 0.4, 9, 'medio').caja(-7.17, 0, -0.2, 0.14, 0.4, 9, 'medio');
  t('tanque1', -10.6).cil([-9.3, 0, -2.6], [-9.3, 0.18, -2.6], 1.85, 'medio').cil([-9.3, 0.18, -2.6], [-9.3, 3.3, -2.6], 1.7, 'blanco').cil([-9.3, 1.2, -2.6], [-9.3, 1.26, -2.6], 1.72, 'claro').cil([-9.3, 2.25, -2.6], [-9.3, 2.31, -2.6], 1.72, 'claro').cil([-9.3, 3.3, -2.6], [-9.3, 3.7, -2.6], 1.76, 'claro', 0.01).baranda([-9.3, 3.3, -2.6], 1.68, 0.45);
  t('tanque2', -10).cil([-9.3, 0, 2.1], [-9.3, 0.18, 2.1], 1.75, 'medio').cil([-9.3, 0.18, 2.1], [-9.3, 2.6, 2.1], 1.6, 'blanco').cil([-9.3, 1.35, 2.1], [-9.3, 1.41, 2.1], 1.62, 'claro').cil([-9.3, 2.6, 2.1], [-9.3, 2.95, 2.1], 1.66, 'naranja', 0.01);

  // Bombas
  const b = t('bombas', -7);
  for (const z of [0.2, 1.3]) b.caja(-6.6, 0, z, 1.25, 0.16, 0.6, 'medio').cil([-6.95, 0.5, z], [-6.35, 0.5, z], 0.3, 'navy').cil([-6.35, 0.5, z], [-6.05, 0.5, z], 0.2, 'naranja');

  // Columna de proceso
  const c = t('columna', -5).caja(-4.2, 0, -2.2, 2.1, 0.22, 2.1, 'medio').cil([-4.2, 0.22, -2.2], [-4.2, 1.4, -2.2], 0.95, 'claro', 0.7).cil([-4.2, 1.4, -2.2], [-4.2, 8.4, -2.2], 0.7, 'blanco').casquete([-4.2, 8.4, -2.2], [0, 1, 0], 0.7, 'blanco');
  for (const y of [3.05, 5.2, 7.5]) c.cil([-4.2, y, -2.2], [-4.2, y + 0.1, -2.2], 1.2, 'naranja').baranda([-4.2, y + 0.1, -2.2], 1.16);
  c.perfil([-3.98, 0.2, -1.4], [-3.98, 7.6, -1.4], 0.025).perfil([-3.68, 0.2, -1.4], [-3.68, 7.6, -1.4], 0.025);
  for (let y = 0.5; y < 7.5; y += 0.3) c.perfil([-3.98, y, -1.4], [-3.68, y, -1.4], 0.016);

  // Recipiente horizontal
  t('recipiente', -3).caja(-3.1, 0, 2.6, 0.35, 0.8, 1, 'medio').caja(-1.5, 0, 2.6, 0.35, 0.8, 1, 'medio').cil([-3.4, 1.2, 2.6], [-1.2, 1.2, 2.6], 0.62, 'claro').casquete([-3.4, 1.2, 2.6], [-1, 0, 0], 0.62, 'claro').casquete([-1.2, 1.2, 2.6], [1, 0, 0], 0.62, 'claro');

  // Puente de cañerías: cuatro pórticos y dos niveles
  const px = [-1, 1.2, 3.4, 5.6];
  px.forEach((x, i) => {
    const n = t(`portico${i}`, x);
    for (const z of [-1.3, 0.7]) n.caja(x, 0, z, 0.6, 0.18, 0.6, 'medio').caja(x, 0.18, z, 0.2, 3.62, 0.2, 'navy');
    for (const y of [2.42, 3.42]) n.caja(x, y, -0.3, 0.18, 0.18, 1.8, 'navy');
    if (i) for (const z of [-1.3, 0.7]) {
      for (const y of [2.2, 3.2]) n.caja(x - 1.1, y, z, 2, 0.18, 0.14, 'navy');
      if (i !== 2) n.perfil([x - 2.1, 0.25, z], [x - 0.1, 2.15, z], 0.035).perfil([x - 0.1, 0.25, z], [x - 2.1, 2.15, z], 0.035);
    }
  });
  const m = t('lineasauxiliares', 5.8);
  for (const z of [-0.45, -0.05]) m.cil([-1.5, 3.72, z], [6.1, 3.72, z], 0.09, 'medio');
  for (const z of [-0.9, -0.5]) m.cil([-1.5, 2.72, z], [6.1, 2.72, z], 0.09, 'claro');

  // Intercambiador
  t('intercambiador', 3).caja(3.2, 0, -3.4, 0.3, 0.7, 0.8, 'medio').caja(5, 0, -3.4, 0.3, 0.7, 0.8, 'medio').cil([2.7, 1.1, -3.4], [5.4, 1.1, -3.4], 0.46, 'blanco').cil([2.55, 1.1, -3.4], [2.7, 1.1, -3.4], 0.58, 'navy').cil([5.4, 1.1, -3.4], [5.55, 1.1, -3.4], 0.58, 'navy');

  // Sala de control
  const s = t('sala', 4).caja(3.6, 0, 4.2, 4, 0.16, 2.6, 'medio').caja(3.6, 0.16, 4.2, 3.6, 1.7, 2.2, 'blanco').caja(3.6, 1.86, 4.2, 4, 0.18, 2.6, 'navy');
  for (const x of [2.4, 3.3, 4.2]) s.caja(x, 0.8, 5.31, 0.72, 0.65, 0.04, 'pantalla');
  s.caja(5.02, 0.16, 5.31, 0.5, 1.25, 0.04, 'naranja').caja(5.41, 0.8, 4.2, 0.04, 0.65, 1.2, 'pantalla').caja(2.9, 2.04, 3.9, 0.8, 0.4, 0.7, 'claro');

  // Clarificador circular
  t('clarificador', 9).cil([9.8, 0, 2.6], [9.8, 0.12, 2.6], 2.75, 'medio').cil([9.8, 0.12, 2.6], [9.8, 1.15, 2.6], 2.5, 'claro', 2.5, true).disco([9.8, 1.15, 2.6], 2.5, 'blanco', 2.3).disco([9.8, 0.9, 2.6], 2.3, 'agua').cil([9.8, 0.9, 2.6], [9.8, 1.25, 2.6], 0.55, 'blanco');
  const pu = t('barredor', 10, [9.8, 1.15, 2.6]); pu.p.gira = true;
  pu.caja(9.8, 1.25, 2.6, 4.95, 0.1, 0.5, 'navy').cil([9.8, 1.35, 2.6], [9.8, 1.8, 2.6], 0.26, 'naranja');
  for (const z of [2.37, 2.83]) { pu.perfil([7.35, 1.8, z], [12.25, 1.8, z], 0.02); for (let i = 0; i < 9; i++) pu.perfil([7.35 + i * 0.6125, 1.35, z], [7.35 + i * 0.6125, 1.8, z], 0.02); }

  // Transformador y torre
  const tr = t('transformador', 8).caja(8.4, 0, -3.4, 2.1, 0.16, 1.7, 'medio').caja(8.4, 0.16, -3.4, 1.3, 1.35, 0.9, 'claro');
  for (let i = 0; i < 6; i++) tr.caja(7.9 + i * 0.2, 0.36, -2.86, 0.07, 0.95, 0.18, 'medio');
  for (const x of [8, 8.4, 8.8]) tr.cil([x, 1.51, -3.4], [x, 2, -3.4], 0.09, 'naranja');
  const to = t('torre', 12), cx = 12, cz = -3.4;
  const lado = (y: number) => (y < 5.2 ? 0.85 - (0.85 - 0.26) * (y / 5.2) : 0.26 - 0.2 * ((y - 5.2) / 3.4));
  const niv = [0, 1.5, 2.8, 3.9, 4.7, 5.2, 5.9, 6.6, 7.3, 8.6], esq = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (const [ex, ez] of esq) to.caja(cx + ex * 0.85, 0, cz + ez * 0.85, 0.42, 0.14, 0.42, 'medio');
  for (let n = 0; n < niv.length - 1; n++) {
    const y0 = niv[n], y1 = niv[n + 1], a = lado(y0), d = lado(y1);
    esq.forEach(([ex, ez], i) => {
      const [fx, fz] = esq[(i + 1) % 4];
      to.perfil([cx + ex * a, y0 + 0.1, cz + ez * a], [cx + ex * d, y1 + 0.1, cz + ez * d], 0.045);
      if (n < 8) to.perfil([cx + ex * a, y0 + 0.1, cz + ez * a], [cx + fx * d, y1 + 0.1, cz + fz * d], 0.024).perfil([cx + ex * d, y1 + 0.1, cz + ez * d], [cx + fx * d, y1 + 0.1, cz + fz * d], 0.024);
    });
  }
  for (const y of [5.9, 7.3]) for (const q of [-1, 1]) { to.perfil([cx, y + 0.5, cz], [cx, y + 0.1, cz + q * 1.7], 0.035).perfil([cx, y + 0.1, cz], [cx, y + 0.1, cz + q * 1.7], 0.035).cil([cx, y - 0.35, cz + q * 1.7], [cx, y + 0.1, cz + q * 1.7], 0.055, 'naranja'); }

  // Personas, para dar escala
  const g = t('personas', 7);
  for (const [x, z] of [[-6.2, 3.6], [0.6, 4.6], [1.05, 4.3], [6.9, 4.9]]) g.cil([x, 0, z], [x, 0.58, z], 0.13, 'navy', 0.1).casquete([x, 0.6, z], [0, 1, 0], 0.13, 'naranja');
  return l.map(x => x.p);
}

/** Bloques de la etapa conceptual: x, z, ancho, alto, fondo. */
export const BLOQUES: { c: V; m: V; naranja?: boolean }[] = [
  { c: [-9.3, 0, -0.2], m: [4, 3.2, 8.4] }, { c: [-4.2, 0, -2.2], m: [2.5, 9, 2.5], naranja: true }, { c: [-2.6, 0, 2.5], m: [4.4, 2, 2.2] },
  { c: [2.3, 0, -0.3], m: [7.4, 3.9, 2.5] }, { c: [4.05, 0, -3.5], m: [3.6, 1.8, 1.6] }, { c: [3.6, 0, 4.2], m: [4.2, 2.2, 2.8] },
  { c: [9.8, 0, 2.6], m: [5.4, 1.5, 5.4] }, { c: [10, 0, -3.4], m: [5.6, 3.4, 2.6] },
];

/** Líneas de proceso, en el orden en que circula el producto. */
export const LINEAS: V[][] = [
  [[-7.6, 0.6, -2.6], [-6.95, 0.6, -2.6], [-6.95, 0.6, 0.2]],
  [[-7.7, 0.6, 2.1], [-6.95, 0.6, 2.1], [-6.95, 0.6, 1.3]],
  [[-6.6, 0.7, 0.2], [-6.6, 4, 0.2], [-6.6, 4, -2.2], [-4.85, 4, -2.2]],
  [[-4.2, 9.05, -2.2], [-4.2, 9.75, -2.2], [-2.4, 9.75, -2.2], [-2.4, 3.76, -2.2], [-2.4, 3.76, -0.95], [4.4, 3.76, -0.95], [4.4, 3.76, -3.4], [4.4, 1.5, -3.4]],
  [[-3.55, 2.4, -2.2], [-1.9, 2.4, -2.2], [-1.9, 2.4, 2.6], [-1.9, 1.75, 2.6]],
  [[-0.65, 1.2, 2.6], [0.1, 1.2, 2.6], [0.1, 2.76, 2.6], [0.1, 2.76, 0.3], [6.5, 2.76, 0.3], [6.5, 2.76, 2.6], [6.5, 1.35, 2.6], [7.7, 1.35, 2.6]],
];
export const VALVULAS: V[] = [[-6.6, 2.2, 0.2], [2.4, 2.76, 0.3], [-1.9, 2.4, 0.9], [-0.3, 3.76, -0.95]];
export const INSTRUMENTOS: { n: string; en: V; a: V }[] = [
  { n: 'LT', en: [-9.3, 3.7, -2.6], a: [-9.3, 5, -2.6] }, { n: 'PT', en: [-3.5, 6.6, -2.2], a: [-1.2, 7.4, -2.2] },
  { n: 'FT', en: [2.4, 2.85, 0.3], a: [2.4, 5.2, 0.3] }, { n: 'TI', en: [-2.6, 1.8, 2.6], a: [-2.9, 3.3, 2.6] }, { n: 'AT', en: [9.8, 1.8, 2.6], a: [9.8, 3.4, 2.6] },
];
export const CABLES: [V, V][] = [[[12, 5.55, -5.1], [8, 2, -3.4]], [[12, 5.55, -1.7], [8.8, 2, -3.4]], [[12, 6.95, -1.7], [8.4, 2, -3.4]]];

export function curva(p: V[], radio = 0.42) {
  const q = p.map(v), c = new THREE.CurvePath<THREE.Vector3>(); let ini = q[0];
  for (let i = 1; i < q.length; i++) {
    if (i === q.length - 1) { c.add(new THREE.LineCurve3(ini, q[i])); break; }
    const e = q[i].clone().add(q[i - 1].clone().sub(q[i]).setLength(radio)), s = q[i].clone().add(q[i + 1].clone().sub(q[i]).setLength(radio));
    c.add(new THREE.LineCurve3(ini, e)); c.add(new THREE.QuadraticBezierCurve3(e, q[i], s)); ini = s;
  }
  return c;
}
