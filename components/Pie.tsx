import { Logo } from './Logo';

export function Pie() {
  return (
      <footer className="pie" id="contacto" data-theme="dark">
        <div><h2>Cuéntenos qué necesita resolver</h2><p>Estamos a disposición para cualquier consulta sobre estos servicios.</p></div>
        <address><a href="mailto:contacto@maxwellsa.com.ar">contacto@maxwellsa.com.ar</a><a href="tel:+542214896360">0221 489-6360</a><a href="https://www.google.com/maps/search/?api=1&query=-34.920007,-57.931260" target="_blank" rel="noopener">Calle 2 N.º 1574, piso 8, depto. B<br />La Plata, Buenos Aires</a></address>
        <Logo tone="negativo" width={190} />
      </footer>
  );
}
