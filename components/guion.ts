/* `data-mov` en <html> dice si hay movimiento. Manda lo que eligió la persona; si no eligió, el ajuste de su sistema. */
export const REDUCIDO = '(prefers-reduced-motion: reduce)';
export const CLAVE = 'maxwell-movimiento';
/** Se ejecuta antes de pintar, para que la página no arranque en el modo equivocado. */
export const GUION = `(function(){var m;try{m=localStorage.getItem('${CLAVE}')}catch(e){}document.documentElement.dataset.mov=m||(matchMedia('${REDUCIDO}').matches?'no':'si')})()`;
