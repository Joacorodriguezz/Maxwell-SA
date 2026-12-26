'use client';
import { startTransition, useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { consultar } from '@/app/consultar';
import { comprobar, preparar } from './robots';

const CORREO = 'contacto@maxwellsa.com.ar';

/** Formulario de contacto: una hoja sobre la mesa de trabajo. */
export function Contacto() {
  const [e, accion, mandando] = useActionState(consultar, {}), [revisando, setRevisando] = useState(false), espera = mandando || revisando, [v, setV] = useState({ nombre: '', empresa: '', contacto: '', mensaje: '' });
  const zona = useRef<HTMLElement>(null), titulo = useRef<HTMLHeadingElement>(null), robots = useRef<HTMLDivElement>(null);
  useEffect(() => { if (e.ok) { titulo.current?.focus({ preventScroll: true }); zona.current?.scrollIntoView(); } }, [e.ok]);
  const campo = (k: keyof typeof v) => ({ name: k, value: v[k], onChange: (x: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: x.target.value }) });
  const enviar = async (x: FormEvent<HTMLFormElement>) => {
    x.preventDefault(); if (espera || !robots.current) return;
    const d = new FormData(x.currentTarget); setRevisando(true);
    d.set('comprobante', await comprobar(robots.current)); setRevisando(false); startTransition(() => accion(d));
  };
  const correo = `mailto:${CORREO}?subject=${encodeURIComponent('Consulta')}&body=${encodeURIComponent([v.mensaje, [v.nombre, v.empresa].filter(Boolean).join(', '), v.contacto].filter(Boolean).join('\n\n'))}`;
  return (
    <section className="contacto" id="contacto" aria-labelledby="t-contacto" ref={zona}>
      <picture className="ct-escena"><source media="(max-width: 899px)" srcSet="/portada/v1/contacto/mesa-c.webp" /><img src="/portada/v1/contacto/mesa.webp" width={2240} height={1260} alt="" loading="lazy" decoding="async" /></picture>
      <div className="ct-texto">
        {e.ok ? (
          <div className="ct-listo"><h2 id="t-contacto" ref={titulo} tabIndex={-1}>Recibimos su consulta</h2><p>Gracias, {v.nombre}. Le vamos a responder a {v.contacto}.</p></div>
        ) : (
          <>
            <h2 id="t-contacto">Cuéntenos qué necesita resolver</h2>
            <p>Déjenos sus datos y le respondemos. Si prefiere hablar, llámenos al <a href="tel:+542214896360">0221 489-6360</a>.</p>
            <form onSubmit={enviar} onFocus={() => { preparar().catch(() => {}); }}>
              <div className="ct-dos"><label><span>Nombre</span><input {...campo('nombre')} maxLength={80} required autoComplete="name" /></label><label><span>Empresa (opcional)</span><input {...campo('empresa')} maxLength={80} autoComplete="organization" /></label></div>
              <label><span>Correo o teléfono</span><input {...campo('contacto')} maxLength={120} required autoCapitalize="none" /></label>
              <label><span>Consulta</span><textarea {...campo('mensaje')} rows={2} maxLength={3000} required /></label>
              <label className="ct-trampa" aria-hidden="true">Sitio web<input name="web" tabIndex={-1} autoComplete="off" /></label>
              <div className="ct-robots" ref={robots} />
              {e.error && <p className="ct-error" role="alert">{e.error}{e.porCorreo && <> <a href={correo}>Enviar por correo</a></>}</p>}
              <button className="boton" disabled={espera}>{espera ? 'Enviando' : 'Enviar consulta'}</button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
