import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BASE, BLOQUES, CABLES, curva, EJES_X, EJES_Z, INSTRUMENTOS, LINEAS, piezas, VALVULAS, type Contorno, type Rol } from './modelo';
import { corteX, TAN, limitar, suave, TIEMPOS as T } from './tiempos';

const C = { 950: '#171039', 900: '#1e1738', 600: '#555068', 200: '#bab8c4', 50: '#e8e8eb', naranja: '#de6214', claro: '#ea9f6f', linea: '#b9b5d8' };
type V = [number, number, number];
const tramo = (s: number, a: number, b: number) => limitar((s - a) / (b - a));

type Toma = { az: number; el: number; ancho: number; en: V };
const ESCRITORIO: Toma[] = [
  { az: 38, el: 27, ancho: 27, en: [0.6, 1.9, 0.4] }, { az: 44, el: 30, ancho: 25.5, en: [0.9, 1.9, 0.4] }, { az: 33, el: 31, ancho: 25, en: [0.9, 1.9, 0.4] },
  { az: 24, el: 34, ancho: 18, en: [-1.2, 2.4, 0.2] }, { az: 36, el: 26, ancho: 27, en: [0.9, 1.9, 0.4] }, { az: 44, el: 29, ancho: 25.2, en: [0.6, 2.3, 0.4] },
];
const CELULAR: Toma[] = ESCRITORIO.map((t, i) => ({ ...t, ancho: [27, 26, 26, 19, 26.5, 19.5][i], en: ([t.en, t.en, t.en, [-1.4, 0.4, 0], t.en, [2.6, 1, 0.6]] as V[])[i] }));

/** Etiqueta redonda (ejes e instrumentos) que siempre mira a la cámara. */
function globo(texto: string, relleno: string | null, trazo: string, tinta: string) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!;
  x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); if (relleno) { x.fillStyle = relleno; x.fill(); }
  x.lineWidth = 7; x.strokeStyle = trazo; x.stroke();
  x.fillStyle = tinta; x.font = `600 ${texto.length > 1 ? 54 : 64}px "Barlow Semi Condensed", Barlow, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export type Maqueta = { pintar(s: number, quieto: boolean): void; medir(): void; visible(v: boolean): void; destruir(): void; cuadros(): number };

export function crearMaqueta(lienzo: HTMLCanvasElement, alPintar: () => void): Maqueta {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, stencil: true, powerPreference: 'high-performance' });
  r.setClearColor(C[950]); r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
  const plano = new THREE.Scene(), obra = new THREE.Scene(), corte = new THREE.Scene();
  const camCorte = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);

  // La obra solo se dibuja del lado del corte ya construido (stencil = 1).
  const lado = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc } as const;
  const cara = { polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 } as const;
  const lam = (color: string, extra = {}) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...cara, ...extra });
  const mObra: Record<Rol, THREE.Material> = {
    blanco: lam('#ffffff', lado), claro: lam('#d9d8df', lado), medio: lam(C[200], lado), navy: lam('#2a2150', lado), naranja: lam(C.naranja, lado),
    agua: lam('#c3cdea', lado), pantalla: new THREE.MeshBasicMaterial({ color: C[900], ...cara, ...lado }), reja: lam('#2a2150', lado), base: lam('#f6f6f8', lado),
  };
  const relleno = new THREE.MeshLambertMaterial({ color: '#2c2459', side: THREE.DoubleSide, ...cara });
  const mPlano = (rol: Rol) => (rol === 'reja' ? rejaP : relleno);
  const rejaP = new THREE.MeshBasicMaterial({ color: '#8f8ab5' });
  const linea = (color: string, linewidth: number, extra = {}) => new LineMaterial({ color, linewidth, ...extra });
  const lPlano = linea(C.linea, 1.25), lObra = linea(C[900], 1.15, lado);

  const segmentos = (pos: number[], m: LineMaterial) => { const g = new LineSegmentsGeometry(); g.setPositions(pos); const l = new LineSegments2(g, m); l.frustumCulled = false; return l; };

  // Piezas: misma geometría en las dos escenas
  type Doble = { p: THREE.Group; o: THREE.Group; clave: number; gira?: boolean; id: string };
  const dobles: Doble[] = [], perfiles: { cs: Contorno[]; ls: LineSegments2[]; datos: Float32Array }[] = [];
  const NA = 14;
  for (const z of piezas()) {
    const p = new THREE.Group(), o = new THREE.Group(); p.position.copy(z.pivote); o.position.copy(z.pivote);
    for (const [rol, gs] of z.mallas) {
      const g = mergeGeometries(gs); gs.forEach(x => x.dispose());
      p.add(new THREE.Mesh(g, mPlano(rol)));
      const m = new THREE.Mesh(g, mObra[rol]); m.castShadow = rol !== 'base' && rol !== 'agua' && rol !== 'pantalla'; m.receiveShadow = rol !== 'pantalla'; o.add(m);
    }
    if (z.aristas.length) { p.add(segmentos(z.aristas, lPlano)); o.add(segmentos(z.aristas, lObra)); }
    if (z.contornos.length) {
      const n = z.contornos.reduce((a, c) => a + (c.casquete ? NA : 2), 0) * 6, datos = new Float32Array(n);
      const a = segmentos(Array.from(datos), lPlano), b = segmentos(Array.from(datos), lObra); p.add(a); o.add(b);
      perfiles.push({ cs: z.contornos, ls: [a, b], datos });
    }
    plano.add(p); obra.add(o); dobles.push({ p, o, clave: z.clave, gira: z.gira, id: z.id });
  }
  const barredor = dobles.find(d => d.gira)!;

  // El contorno de un cilindro depende de dónde está la cámara: se recalcula al girar.
  const w = new THREE.Vector3(), eje = new THREE.Vector3(), sx = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Vector3();
  function contornos() {
    cam.getWorldDirection(w).negate();
    for (const { cs, ls, datos } of perfiles) {
      let k = 0; const pon = (c: THREE.Vector3, d: THREE.Vector3, f: number) => { datos[k++] = c.x + d.x * f; datos[k++] = c.y + d.y * f; datos[k++] = c.z + d.z * f; };
      for (const c of cs) {
        eje.subVectors(c.b, c.a).normalize(); sx.crossVectors(eje, w).normalize();
        if (c.casquete) {
          up.crossVectors(w, sx).normalize(); if (up.dot(eje) < 0) up.negate();
          for (let i = 0; i < NA; i++) for (const j of [i, i + 1]) { const th = (j / NA) * Math.PI; q.copy(sx).multiplyScalar(Math.cos(th)).addScaledVector(up, Math.sin(th)); pon(c.a, q, c.ra * 1.004); }
        } else for (const f of [1, -1]) { pon(c.a, sx, f * c.ra * 1.004); pon(c.b, sx, f * c.rb * 1.004); }
      }
      for (const l of ls) { const b = (l.geometry.getAttribute('instanceStart') as THREE.InterleavedBufferAttribute).data; (b.array as Float32Array).set(datos); b.needsUpdate = true; }
    }
  }

  // Bloques de la etapa conceptual
  const mB = [C[600], C.naranja].map(c => new THREE.MeshLambertMaterial({ color: c, transparent: true, ...cara }));
  const lB = linea('#ffffff', 1.4, { transparent: true });
  const bloques = BLOQUES.map(b => {
    const g = new THREE.Group(), geo = new THREE.BoxGeometry(...b.m).translate(0, b.m[1] / 2, 0);
    g.add(new THREE.Mesh(geo, mB[b.naranja ? 1 : 0]), segmentos(Array.from(new THREE.EdgesGeometry(geo).getAttribute('position').array), lB)); g.position.set(...b.c); plano.add(g); return g;
  });

  // Trama del terreno, ejes y cotas
  const trama: number[] = [];
  for (let x = Math.ceil(BASE.x0); x < BASE.x1; x++) trama.push(x, 0.01, BASE.z0, x, 0.01, BASE.z1);
  for (let z = Math.ceil(BASE.z0); z < BASE.z1; z++) trama.push(BASE.x0, 0.01, z, BASE.x1, 0.01, z);
  plano.add(segmentos(trama, linea('#3c3371', 1)));
  const detalle = new THREE.Group(); plano.add(detalle);
  const lEje = linea(C.claro, 1.2, { dashed: true, dashSize: 0.55, gapSize: 0.22, transparent: true }), lCota = linea('#ffffff', 1.2, { transparent: true });
  const zf = BASE.z1 + 1.1, xf = BASE.x1 + 1.1, ejes: number[] = [], cotas: number[] = [];
  for (const x of EJES_X) ejes.push(x, 0.03, BASE.z0 - 0.6, x, 0.03, zf + 0.9);
  for (const z of EJES_Z) ejes.push(BASE.x0 - 0.6, 0.03, z, xf + 0.9, 0.03, z);
  const tic = (x: number, y: number, z: number, d: V) => cotas.push(x - d[0], y - d[1], z - d[2], x + d[0], y + d[1], z + d[2]);
  cotas.push(EJES_X[0], 0.03, zf, EJES_X.at(-1)!, 0.03, zf, xf, 0.03, EJES_Z[0], xf, 0.03, EJES_Z.at(-1)!);
  EJES_X.forEach(x => tic(x, 0.03, zf, [0.16, 0, -0.16])); EJES_Z.forEach(z => tic(xf, 0.03, z, [0.16, 0, -0.16]));
  cotas.push(-5.9, 0.1, -3.7, -5.9, 9.1, -3.7, -6.2, 9.1, -3.7, -4.3, 9.1, -2.3); for (const y of [0.1, 3.1, 5.25, 7.55, 9.1]) tic(-5.9, y, -3.7, [0.14, 0.14, 0]);
  const objEje = segmentos(ejes, lEje); objEje.computeLineDistances(); detalle.add(objEje, segmentos(cotas, lCota));
  const mEtq: THREE.SpriteMaterial[] = [];
  const etiqueta = (tx: THREE.Texture, p: V, esc: number, grupo: THREE.Object3D, extra = {}) => { const m = new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, ...extra }); const s = new THREE.Sprite(m); s.position.set(...p); s.scale.setScalar(esc); s.renderOrder = 5; grupo.add(s); return m; };
  EJES_X.forEach((x, i) => mEtq.push(etiqueta(globo(String(i + 1), C[950], C.claro, '#fff'), [x, 0.03, zf + 1.4], 0.95, detalle)));
  EJES_Z.forEach((z, i) => mEtq.push(etiqueta(globo('ABC'[i], C[950], C.claro, '#fff'), [xf + 1.4, 0.03, z], 0.95, detalle)));

  // Cañerías: en el plano crecen; en la obra circula el producto.
  const flujo = { uT: { value: 0 }, uOn: { value: 0 } };
  const mTuboP = new THREE.MeshBasicMaterial({ color: C.naranja });
  const mTubo = new THREE.MeshLambertMaterial({ color: C.naranja, ...lado });
  mTubo.onBeforeCompile = s => {
    Object.assign(s.uniforms, flujo);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float largo; varying float vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = largo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; uniform float uT; uniform float uOn;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat f = fract(vL * .55 - uT); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .62, .36), uOn * smoothstep(.5, .56, f) * (1. - smoothstep(.94, 1., f)));');
  };
  const tubos = LINEAS.map(pts => {
    const c = curva(pts), L = c.getLength(), n = Math.round(L * 18), g = new THREE.TubeGeometry(c as unknown as THREE.Curve<THREE.Vector3>, n, 0.13, 12);
    const uv = g.getAttribute('uv'), largo = new Float32Array(uv.count); for (let i = 0; i < uv.count; i++) largo[i] = uv.getX(i) * L; g.setAttribute('largo', new THREE.BufferAttribute(largo, 1));
    const p = new THREE.Mesh(g.clone(), mTuboP), o = new THREE.Mesh(g, mTubo); o.castShadow = o.receiveShadow = true; plano.add(p); obra.add(o); return { p, o, n };
  });
  const gValv = new THREE.OctahedronGeometry(0.27), valvP = new THREE.Group(); 
  for (const p of VALVULAS) { const a = new THREE.Mesh(gValv, relleno), b = new THREE.Mesh(gValv, mObra.navy); a.position.set(...p); b.position.set(...p); b.castShadow = true; a.add(segmentos(Array.from(new THREE.EdgesGeometry(gValv).getAttribute('position').array), lPlano)); valvP.add(a); obra.add(b); }
  plano.add(valvP);
  const cables: number[] = [];
  for (const [a, b] of CABLES) for (let i = 0; i < 18; i++) for (const j of [i, i + 1]) { const k = j / 18; cables.push(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * k); }
  const cabP = segmentos(cables, lPlano), cabO = segmentos(cables, lObra); plano.add(cabP); obra.add(cabO);

  // Instrumentos: aparecen en el detalle y se encienden en la puesta en marcha
  const vast = INSTRUMENTOS.flatMap(i => [...i.en, ...i.a]);
  detalle.add(segmentos(vast, lCota)); obra.add(segmentos(vast, lObra));
  const instr = INSTRUMENTOS.map(i => {
    mEtq.push(etiqueta(globo(i.n, C[950], '#fff', '#fff'), i.a, 1.15, detalle));
    const ap = globo(i.n, '#ffffff', C[900], C[900]), en = globo(i.n, C.naranja, C[900], C[900]);
    return { m: etiqueta(ap, i.a, 1.15, obra, lado), ap, en };
  });
  // Nivel de los tanques, sobre la cara que mira a la cámara
  const niveles = ([[-9.3, -2.6, 1.7, 2.7], [-9.3, 2.1, 1.6, 2]] as const).map(([x, z, R, h]) => {
    const g = new THREE.Group(), a = Math.PI * 0.3; g.position.set(x + Math.cos(a) * (R + 0.05), 0.4, z + Math.sin(a) * (R + 0.05)); g.rotation.y = -a;
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, 0.34).translate(0, h / 2, 0), mObra.navy), n = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.2).translate(0, h / 2, 0), mObra.naranja); g.add(f, n); obra.add(g); return n;
  });

  // Luces
  plano.add(new THREE.AmbientLight('#fff', 2.1)); const lp = new THREE.DirectionalLight('#fff', 1.7); lp.position.set(4, 9, 7); plano.add(lp);
  obra.add(new THREE.AmbientLight('#f1f1ff', 1.95)); const sol = new THREE.DirectionalLight('#fff', 1.75); sol.position.set(-7, 17, 13); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 15, bottom: -14, near: 1, far: 50 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; sol.shadow.normalBias = 0.03; obra.add(sol);

  // Corte a 67°
  const gCorte = new THREE.BufferGeometry(), gFilo = new THREE.BufferGeometry();
  for (const g of [gCorte, gFilo]) { g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); }
  const mCorte = new THREE.MeshBasicMaterial({ color: C[50], side: THREE.DoubleSide, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const filo = new THREE.Mesh(gFilo, new THREE.MeshBasicMaterial({ color: C.naranja, side: THREE.DoubleSide, depthTest: false })), masc = new THREE.Mesh(gCorte, mCorte);
  for (const m of [filo, masc]) m.frustumCulled = false;
  const escFilo = new THREE.Scene(); corte.add(masc); escFilo.add(filo);
  const cuad = (g: THREE.BufferGeometry, x0: number, x1: number, H: number) => { const a = g.getAttribute('position') as THREE.BufferAttribute, d = H * TAN; a.setXYZ(0, x0, 0, 0); a.setXYZ(1, x1, 0, 0); a.setXYZ(2, x1 - d, H, 0); a.setXYZ(3, x0 - d, H, 0); a.needsUpdate = true; };

  let W = 1, H = 1, s = 0, quieto = false, intro = 0, id = 0, viva = true, antes = 0, reloj = 0, n = 0, sombraDe = '', girado = '';
  const t0 = performance.now();

  function camara() {
    const movil = W < 820, tomas = movil ? CELULAR : ESCRITORIO, h = T.camara;
    let k = 0; while (k < h.length - 1 && s >= h[k + 1][0]) k++;
    const a = tomas[k], b = tomas[Math.min(k + 1, 5)], e = k + 1 < h.length ? suave(tramo(s, h[k + 1][0] - h[k + 1][1], h[k + 1][0])) : 0;
    const mx = (x: number, y: number) => x + (y - x) * e, az = THREE.MathUtils.degToRad(mx(a.az, b.az)), el = THREE.MathUtils.degToRad(mx(a.el, b.el));
    const en = new THREE.Vector3(mx(a.en[0], b.en[0]), mx(a.en[1], b.en[1]), mx(a.en[2], b.en[2]));
    cam.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(60).add(en); cam.lookAt(en);
    const angosta = !movil && W < 1150, util = movil ? 0.96 : angosta ? 0.55 : 0.62, cx = movil ? 0.5 : angosta ? 0.7 : 0.655, cy = movil ? 0.36 : 0.55;
    const ancho = Math.max(mx(a.ancho, b.ancho) / util, movil ? 0 : (15.5 * W) / H / 0.86), alto = (ancho * H) / W;
    cam.left = -cx * ancho; cam.right = (1 - cx) * ancho; cam.top = cy * alto; cam.bottom = -(1 - cy) * alto; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const cl = `${az.toFixed(4)},${el.toFixed(4)}`; if (cl !== girado) { girado = cl; contornos(); }
  }

  function cuadro(ahora: number) {
    id = 0; if (!viva) return;
    const dt = Math.min(50, ahora - antes); antes = ahora; n++;
    intro = quieto ? 1 : limitar((ahora - t0) / 1500);
    const marcha = suave(tramo(s, ...T.marcha)), e = corteX(s), x = (W + H * TAN) * e;
    if (!quieto) reloj += (dt / 1000) * marcha;
    camara();

    // Plano
    r.clear();
    if (e < 1) {
      const op = 1 - suave(tramo(s, ...T.bloquesFuera)), det = suave(tramo(s, ...T.detalle));
      bloques.forEach((b, i) => { b.visible = op > 0.01; b.scale.y = Math.max(0.001, suave(limitar(intro * 1.7 - (i / bloques.length) * 0.7))); });
      mB.forEach(m => { m.opacity = op; m.depthWrite = op > 0.6; }); lB.opacity = op;
      dobles.forEach(d => { const y = d.id === 'base' ? 1 : suave(limitar(tramo(s, ...T.volumenes) * 1.6 - d.clave * 0.6)); d.p.visible = y > 0.002; d.p.scale.y = Math.max(y, 0.001); });
      cabP.visible = s > T.volumenes[1];
      detalle.visible = det > 0.01; for (const m of [lEje, lCota, ...mEtq]) m.opacity = det; valvP.visible = tramo(s, ...T.canerias) > 0.85;
      const tc = tramo(s, ...T.canerias) * 1.7;
      tubos.forEach((t, i) => { const v = suave(limitar(tc - (i / tubos.length) * 0.7)); t.p.visible = v > 0.005; t.p.geometry.setDrawRange(0, Math.round(t.n * v) * 12 * 6); });
      r.render(plano, cam);
    }
    // Obra, detrás del corte
    if (e > 0) {
      const mont = dobles.map(d => (d.id === 'base' ? 1 : suave(limitar((e - d.clave * 0.62 - 0.08) / 0.3))));
      dobles.forEach((d, i) => { d.o.position.y = (d.gira ? 1.15 : 0) + (1 - mont[i]) * 2.6; });
      if (!quieto || !marcha) barredor.o.rotation.y = -reloj * 0.35;
      niveles.forEach(m => { m.scale.y = 0.06 + 0.72 * marcha; });
      flujo.uT.value = reloj * 0.8; flujo.uOn.value = marcha;
      instr.forEach((i, k) => { const t = marcha > (k + 1) / 7 ? i.en : i.ap; if (i.m.map !== t) i.m.map = t; });
      (mObra.pantalla as THREE.MeshBasicMaterial).color.set(C[900]).lerp(new THREE.Color(C.claro), marcha);
      const cl = e.toFixed(3) + (marcha > 0 && !quieto ? barredor.o.rotation.y.toFixed(2) : ''); if (cl !== sombraDe) { sombraDe = cl; r.shadowMap.needsUpdate = true; }
      cuad(gCorte, -4 * H, x, H); cuad(gFilo, x - 5, x + 5, H);
      r.clearDepth(); r.render(corte, camCorte); r.render(obra, cam);
      if (e < 1) { r.clearDepth(); r.render(escFilo, camCorte); }
    }
    if (n === 1) alPintar();
    if (intro < 1 || (marcha > 0 && !quieto)) pedir();
  }
  const pedir = () => { if (!id && viva) id = requestAnimationFrame(cuadro); };
  const medir = () => { W = lienzo.clientWidth; H = lienzo.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 820 ? 1.75 : 2)); r.setSize(W, H, false); camCorte.right = W; camCorte.bottom = H; camCorte.updateProjectionMatrix(); pedir(); };
  medir();
  return {
    pintar(v, qt) { if (v !== s || qt !== quieto) { s = v; quieto = qt; pedir(); } }, medir,
    visible(v) { viva = v; if (v) { antes = performance.now(); pedir(); } else { cancelAnimationFrame(id); id = 0; } },
    cuadros: () => n,
    destruir() {
      viva = false; cancelAnimationFrame(id);
      for (const e of [plano, obra, corte, escFilo]) e.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) { if (x) { (x as THREE.SpriteMaterial).map?.dispose(); x.dispose(); } } });
      r.dispose();
    },
  };
}
