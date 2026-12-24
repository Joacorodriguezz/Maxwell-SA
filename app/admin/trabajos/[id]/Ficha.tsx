'use client';
import { startTransition, useActionState, type FormEvent } from 'react';
import { RUBROS, type Trabajo } from '@/lib/tipos';
import { guardarTrabajo } from '../../acciones';

export function Ficha({ t, clientes }: { t: Trabajo | null; clientes: string[] }) {
  const [e, accion, espera] = useActionState(guardarTrabajo, {});
  // Se envía a mano para que, si falta algo, no se pierda lo escrito.
  const enviar = (x: FormEvent<HTMLFormElement>) => { x.preventDefault(); const d = new FormData(x.currentTarget); startTransition(() => accion(d)); };
  return (
    <form className="p-campos p-ficha" onSubmit={enviar}>
      <input type="hidden" name="id" value={t?.id ?? ''} />
      <label>Trabajo<input name="titulo" defaultValue={t?.titulo} maxLength={140} required /><small>Qué se hizo, en una línea. Por ejemplo: Nuevos alimentadores en 13,2 kV.</small></label>
      <div className="p-dos"><label>Especialidad<select name="rubro" defaultValue={t?.rubro ?? RUBROS[0]}>{RUBROS.map(r => <option key={r}>{r}</option>)}</select></label><label>Lugar<input name="lugar" defaultValue={t?.lugar} maxLength={90} /></label></div>
      <label>Cliente<input name="cliente" list="clientes" defaultValue={t?.cliente} maxLength={90} required autoComplete="off" /><small>Elija uno de la lista para que se sume a su ficha. Si es nuevo, aparece en el sitio con el nombre escrito.</small></label>
      <datalist id="clientes">{clientes.map(c => <option key={c} value={c} />)}</datalist>
      <label className="p-tilde"><input type="checkbox" name="visible" defaultChecked={t?.visible ?? true} />Mostrar en el sitio</label>
      {e.error && <p className="p-error" role="alert">{e.error}</p>}
      <div className="p-botones"><button className="boton" disabled={espera}>{espera ? 'Guardando' : 'Guardar'}</button></div>
    </form>
  );
}
