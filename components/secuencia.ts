/** Reproductor de la secuencia de la portada: imágenes ya renderizadas que se dibujan en un lienzo según el avance.
 *  Cada 16 cuadros hay una clave completa; los demás guardan solo la parte que cambió. */
type Indice = { n: number; k: number; g: number; w: number; h: number; claves: [number, number][]; cuadros: ([x: number, y: number, w: number, h: number, desde: number, largo: number] | null)[] };
type Mapa = { b?: ImageBitmap };

const ADELANTE = 14, ATRAS = 5;

export class Secuencia {
  private ix?: Indice; private claves?: Blob; private tramos: Blob[] = []; private abiertos = new Map<number, Mapa>();
  private pedido = 0; private sentido = 1; private visto = -1; private ctx: CanvasRenderingContext2D; private corte = new AbortController();

  constructor(private lienzo: HTMLCanvasElement, private ruta: string, private alPrimero: () => void) { this.ctx = lienzo.getContext('2d', { alpha: false })!; void this.cargar(); }

  get total() { return this.ix ? this.ix.n - 1 : 1; }

  /** Pide el cuadro `i`; si todavía no está listo, muestra el más cercano que haya. */
  ir(i: number) {
    if (i !== this.pedido) this.sentido = i > this.pedido ? 1 : -1;
    this.pedido = i; this.preparar(); this.dibujar();
  }

  cerrar() { this.corte.abort(); this.abiertos.forEach(m => m.b?.close()); this.abiertos.clear(); this.ix = undefined; }

  private async bajar(archivo: string) { const r = await fetch(`${this.ruta}/${archivo}`, { signal: this.corte.signal }); if (!r.ok) throw new Error(`${archivo}: ${r.status}`); return r; }

  private async cargar() {
    try {
      const [ix, claves] = await Promise.all([this.bajar('indice.json').then(r => r.json() as Promise<Indice>), this.bajar('claves.bin').then(r => r.blob())]);
      this.lienzo.width = ix.w; this.lienzo.height = ix.h; this.ix = ix; this.claves = claves; this.preparar();
      // Con ahorro de datos alcanza con las claves: la obra avanza en 24 pasos.
      if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
      // Primero los tramos cercanos a lo que se está viendo; de a dos, para no ocupar toda la conexión.
      const faltan = new Set(Array.from({ length: Math.ceil(ix.n / ix.g) }, (_, t) => t));
      const seguir = async () => {
        while (faltan.size) {
          const aca = this.pedido / ix.g, t = [...faltan].sort((a, b) => Math.abs(a + 0.4 - aca) - Math.abs(b + 0.4 - aca))[0];
          faltan.delete(t); this.tramos[t] = await this.bajar(`t${String(t).padStart(2, '0')}.bin`).then(r => r.blob()); this.preparar();
        }
      };
      await Promise.all([seguir(), seguir()]);
    } catch (e) { if (!this.corte.signal.aborted) console.warn('Portada: no se pudo cargar la secuencia', e); }
  }

  private abrir(i: number) {
    const ix = this.ix; if (!ix || i < 0 || i >= ix.n || this.abiertos.has(i)) return;
    const c = ix.cuadros[i], [desde, largo] = c ? [c[4], c[5]] : ix.claves[i / ix.k], de = c ? this.tramos[Math.floor(i / ix.g)] : this.claves; if (!de) return;
    const m: Mapa = {}; this.abiertos.set(i, m);
    createImageBitmap(de.slice(desde, desde + largo, 'image/webp')).then(b => { if (this.abiertos.get(i) !== m) return b.close(); m.b = b; this.dibujar(); }, () => { if (this.abiertos.get(i) === m) this.abiertos.delete(i); });
  }

  private preparar() {
    const ix = this.ix; if (!ix) return;
    const i = this.pedido, s = this.sentido, clave = i - (i % ix.k); [clave, clave + s * ix.k, clave - s * ix.k].forEach(c => this.abrir(c));
    for (let d = 0; d <= ADELANTE; d++) { this.abrir(i + d * s); if (d <= ATRAS) this.abrir(i - d * s); }
    this.abiertos.forEach((m, j) => { const lejos = ix.cuadros[j] ? Math.abs(j - i) > ADELANTE + 6 : Math.abs(j - clave) > ix.k; if (lejos) { m.b?.close(); this.abiertos.delete(j); } });
  }

  private dibujar() {
    const ix = this.ix; if (!ix) return;
    const lista = (j: number) => { const c = this.abiertos.get(j - (j % ix.k)); return c?.b && this.abiertos.get(j)?.b; };
    let mejor = -1; for (const j of this.abiertos.keys()) if (lista(j) && (mejor < 0 || Math.abs(j - this.pedido) < Math.abs(mejor - this.pedido))) mejor = j;
    if (mejor < 0 || mejor === this.visto) return;
    const c = ix.cuadros[mejor]; this.ctx.drawImage(this.abiertos.get(mejor - (mejor % ix.k))!.b!, 0, 0); if (c) this.ctx.drawImage(this.abiertos.get(mejor)!.b!, c[0], c[1]);
    const primero = this.visto < 0; this.visto = mejor; if (primero) this.alPrimero();
  }
}
