import Link from 'next/link';
import { exigir } from '@/lib/sesion';
import { RUBROS } from '@/lib/tipos';
import { trabajos } from '@/lib/trabajos';
import { borrarTrabajo, mostrarTrabajo } from '../acciones';
import { Marco } from '../Marco';

export default async function Page() {
  await exigir();
  const l = await trabajos();
  return (
    <Marco activo="trabajos">
      <div className="p-titulo"><div><h1>Trabajos</h1><p>Es la lista «Más trabajos por especialidad» del sitio. También arma la ficha de cada cliente.</p></div><Link className="boton" href="/admin/trabajos/nuevo">Agregar un trabajo</Link></div>
      {RUBROS.map(r => { const g = l.filter(t => t.rubro === r); return g.length > 0 && (
        <section key={r} className="p-rubro"><h2>{r} <span>{g.length}</span></h2>
          <ul className="p-tabla">{g.map(t => (
            <li key={t.id} data-oculto={!t.visible || undefined}>
              <div><h3><Link href={`/admin/trabajos/${t.id}`}>{t.titulo}</Link></h3><p>{[t.cliente, t.lugar].filter(Boolean).join(', ')}{!t.visible && ' (oculto)'}</p></div>
              <div className="p-acc"><Link href={`/admin/trabajos/${t.id}`}>Editar</Link><form action={mostrarTrabajo}><input type="hidden" name="id" value={t.id} /><button>{t.visible ? 'Ocultar' : 'Mostrar'}</button></form><details><summary>Eliminar</summary><form action={borrarTrabajo}><input type="hidden" name="id" value={t.id} /><p>No se puede deshacer.</p><button>Sí, eliminar</button></form></details></div>
            </li>
          ))}</ul>
        </section>
      ); })}
    </Marco>
  );
}
