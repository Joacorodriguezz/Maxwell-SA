// Programa de Google Apps Script que manda por correo las consultas del formulario del sitio.
// Va en script.google.com con la cuenta de la empresa, implementado como aplicación web: ejecutar como "Yo", acceso "Cualquier persona".
// HUELLA es el SHA-256 de CORREO_CLAVE, que está solo en Cloudflare: sin esa clave no manda nada. La huella no permite averiguarla.
const HUELLA = 'ec75169952c41d115172181a7c3daffd223e2c5c05c4f0b0984936f9ae915304';

function doPost(e) {
  const responder = x => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
  try {
    const d = JSON.parse(e.postData.contents);
    const huella = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(d.clave)).map(b => (b & 255).toString(16).padStart(2, '0')).join('');
    if (huella !== HUELLA) return responder({ error: 'La clave no coincide' });
    const correo = { to: 'contacto@maxwellsa.com.ar', subject: d.asunto, body: d.texto, name: 'Sitio web Maxwell' };
    if (d.responder) correo.replyTo = d.responder;
    MailApp.sendEmail(correo);
    return responder({ ok: true });
  } catch (x) { return responder({ error: String(x) }); }
}
