// Cuenta visitas y clics para el dashboard. Sin cookies ni identificadores: solo avisa "pasó esto" y el servidor le suma uno al día.
// Para que tus propias visitas no cuenten, abre una vez en cada aparato https://estudioaudio.com/?yo (y con ?yo=no vuelven a contar).
import { CONTENIDO } from '../contenido.js';

const q = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const servidor = local ? q.get('servidor') : CONTENIDO.cuenta.servidor; // en localhost no cuenta, salvo que se le dé un servidor de prueba
let mio = false;
try { if (q.has('yo')) q.get('yo') === 'no' ? localStorage.removeItem('no-contar') : localStorage.setItem('no-contar', '1'); mio = !!localStorage.getItem('no-contar'); } catch { /* sin permiso para guardar */ }

const de = q.get('de') || [q.get('utm_source'), q.get('utm_campaign')].filter(Boolean).join('-');
let ref = ''; try { ref = new URL(document.referrer).hostname; } catch { /* llegó directo */ }
if (ref === location.hostname) ref = '';

const ya = new Set(); // cada cosa se cuenta una vez por visita
export function contar(evento, plugin = '') {
  const clave = evento === 'ficha' ? evento + plugin : evento;
  if (!servidor || mio || navigator.globalPrivacyControl || navigator.webdriver || ya.has(clave)) return;
  ya.add(clave);
  try { fetch(`${servidor}/contar`, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', body: JSON.stringify({ e: evento, p: plugin, de, ref }) }).catch(() => {}); } catch { /* nunca debe estorbar */ }
}
contar('visita');
