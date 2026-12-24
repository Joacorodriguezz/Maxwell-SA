import Link from 'next/link';
import { consultas } from '@/lib/consultas';
import { exigir } from '@/lib/sesion';
import { ESTADOS, fechaHora, type Consulta, type EstadoConsulta } from '@/lib/tipos';
import { anotar, borrarConsulta, mover } from '../acciones';
import { Marco } from '../Marco';

/** Enlaces para responder según lo que dejó: correo, o teléfono y WhatsApp. */
function Responder({ c }: { c: Consulta }) {
  if (c.contacto.includes('@')) return <a className="p-resp" href={`mailto:${encodeURIComponent(c.contacto).replace('%40', '@')}?subject=${encodeURIComponent('Su consulta a Maxwell S.A.')}`}>Responder por correo</a>;
  const n = c.contacto.replace(/\D/g, ''), wa = n.startsWith('54') ? n : `54${n.replace(/^0/, '')}`;
  return <><a className="p-resp" href={`tel:${c.contacto.replace(/[^\d+]/g, '')}`}>Llamar</a><a className="p-resp" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  await exigir();
  const { ver } = await searchParams, filtro = ver && Object.hasOwn(ESTADOS, ver) ? (ver as EstadoConsulta) : null, l = await consultas(), vistas = filtro ? l.filter(c => c.estado === filtro) : l;
  return (
    <Marco activo="consultas">
      <div className="p-titulo"><div><h1>Consultas</h1><p>Lo que llega desde el formulario de contacto del sitio.</p></div>{l.length > 0 && <a className="p-sec" href="/admin/consultas/exportar">Descargar para Excel</a>}</div>
      <nav className="p-filtros" aria-label="Filtrar consultas">
        <Link href="/admin/consultas" aria-current={!filtro ? 'page' : undefined}>Todas ({l.length})</Link>
        {(Object.keys(ESTADOS) as EstadoConsulta[]).map(e => <Link key={e} href={`/admin/consultas?ver=${e}`} aria-current={filtro === e ? 'page' : undefined}>{{ nueva: 'Nuevas', curso: 'En curso', cerrada: 'Cerradas' }[e]} ({l.filter(c => c.estado === e).length})</Link>)}
      </nav>
      {!vistas.length && <p className="p-vacio">{l.length ? 'No hay consultas en este estado.' : 'Todavía no llegó ninguna consulta.'}</p>}
      <ul className="p-consultas">
        {vistas.map(c => (
          <li key={c.id} id={c.id} data-estado={c.estado}>
            <div className="p-quien"><h2>{c.nombre}</h2>{c.empresa && <p>{c.empresa}</p>}<p className="p-contacto">{c.contacto}</p><p><time dateTime={c.fecha}>{fechaHora(c.fecha)}</time></p></div>
            <div className="p-que">
              <p className="p-mensaje">{c.mensaje}</p>
              <div className="p-responder"><Responder c={c} /></div>
              <details open={!!c.nota || undefined}><summary>Nota interna</summary><form action={anotar}><input type="hidden" name="id" value={c.id} /><textarea name="nota" rows={2} maxLength={2000} defaultValue={c.nota} key={c.nota} aria-label="Nota interna" placeholder="Solo se ve en el panel" /><button className="p-sec">Guardar nota</button></form></details>
            </div>
            <div className="p-mover">
              <form action={mover}><input type="hidden" name="id" value={c.id} />{(Object.keys(ESTADOS) as EstadoConsulta[]).map(e => <button key={e} name="estado" value={e} aria-pressed={c.estado === e}>{ESTADOS[e]}</button>)}</form>
              <div className="p-acc"><details><summary>Eliminar</summary><form action={borrarConsulta}><input type="hidden" name="id" value={c.id} /><p>No se puede deshacer.</p><button>Sí, eliminar</button></form></details></div>
            </div>
          </li>
        ))}
      </ul>
    </Marco>
  );
}
