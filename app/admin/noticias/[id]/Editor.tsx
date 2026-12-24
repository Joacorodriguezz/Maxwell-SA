'use client';
import { startTransition, useActionState, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CATEGORIAS, fechaLarga, type Noticia } from '@/lib/tipos';
import { guardar } from '../../acciones';

/** Reduce la foto a 1800 px antes de subirla. De paso le quita la ubicación y otros datos del celular. */
async function reducir(f: File) {
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height);
    const s = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.84)); return s ? new File([s], 'foto.jpg', { type: 'image/jpeg' }) : f;
  } catch { return f; }
}

export function Editor({ n, hoy }: { n: Noticia | null; hoy: string }) {
  const [e, accion, espera] = useActionState(guardar, {});
  const [v, setV] = useState({ titulo: n?.titulo ?? '', bajada: n?.bajada ?? '', texto: n?.texto ?? '', categoria: n?.categoria ?? 'Empresa', fecha: n?.fecha ?? hoy, alt: n?.alt ?? '' });
  const [fijada, setFijada] = useState(n?.fijada ?? false), [foto, setFoto] = useState<File | null>(null), [ver, setVer] = useState(n?.foto ? `/fotos/${n.foto}` : '');
  useEffect(() => { if (!foto) return; const u = URL.createObjectURL(foto); setVer(u); return () => URL.revokeObjectURL(u); }, [foto]);
  const campo = (k: keyof typeof v) => ({ name: k, value: v[k], onChange: (x: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: x.target.value }) });
  const elegir = async (x: ChangeEvent<HTMLInputElement>) => { const f = x.target.files?.[0]; x.target.value = ''; if (f) setFoto(await reducir(f)); };
  // Se envía a mano para que, si falta algo, no se pierda lo escrito.
  const enviar = (x: FormEvent<HTMLFormElement>) => {
    x.preventDefault(); const d = new FormData(x.currentTarget, (x.nativeEvent as SubmitEvent).submitter);
    if (foto) d.set('foto', foto); if (!ver) d.set('sinFoto', 'on'); startTransition(() => accion(d));
  };
  return (
    <form className="p-editor" onSubmit={enviar}>
      <input type="hidden" name="id" value={n?.id ?? ''} />
      <div className="p-campos">
        <label>Título<input {...campo('titulo')} maxLength={120} required /></label>
        <label>Resumen<textarea {...campo('bajada')} rows={3} maxLength={260} /><small>Es lo que se lee en la portada. Quedan {260 - v.bajada.length} caracteres.</small></label>
        <label>Texto<textarea {...campo('texto')} rows={12} /><small>Deje una línea en blanco para empezar otro párrafo.</small></label>
        <div className="p-dos"><label>Categoría<select {...campo('categoria')}>{CATEGORIAS.map(c => <option key={c}>{c}</option>)}</select></label><label>Fecha<input type="date" {...campo('fecha')} required /></label></div>
        <div className="p-foto"><label className="p-subir">{ver ? 'Cambiar foto' : 'Elegir foto'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={elegir} /></label>{ver && <button type="button" onClick={() => { setFoto(null); setVer(''); }}>Quitar foto</button>}</div>
        {ver && <label>Descripción de la foto<input {...campo('alt')} maxLength={200} /><small>La leen quienes no pueden ver la imagen.</small></label>}
        <label className="p-tilde"><input type="checkbox" name="fijada" checked={fijada} onChange={x => setFijada(x.target.checked)} />Fijar arriba de todo<small>Reemplaza a la nota que esté fijada ahora.</small></label>
        {e.error && <p className="p-error" role="alert">{e.error}</p>}
        <div className="p-botones"><button className="boton" name="modo" value="publicar" disabled={espera}>{espera ? 'Guardando' : 'Publicar'}</button><button className="p-sec" name="modo" value="borrador" disabled={espera}>Guardar como borrador</button></div>
      </div>
      <aside className="p-previa" aria-label="Vista previa"><h2>Así se va a ver</h2>
        <article className="n-grilla"><div><div className="n-foto">{ver && <img src={ver} alt="" />}</div>{fijada && <p className="n-chincheta">Nota fijada</p>}<p className="n-datos"><span className="cat">{v.categoria}</span><time>{v.fecha && fechaLarga(v.fecha)}</time></p><h3>{v.titulo || 'Título de la noticia'}</h3><p>{v.bajada || 'Resumen de la noticia.'}</p></div></article>
      </aside>
    </form>
  );
}
