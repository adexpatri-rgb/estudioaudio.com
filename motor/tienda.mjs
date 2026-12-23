// Compra con Polar: el pago se abre encima de la página, así el cliente no sale de Estudio. Al pagar se abre "Mis plugins".
// El link de cada plugin va en contenido.js (href). En Polar, Settings → Embedding debe tener estudioaudio.com.
import { CONTENIDO } from '../contenido.js';
import { contar } from './visitas.mjs';
const SCRIPT = 'https://cdn.jsdelivr.net/npm/@polar-sh/checkout@0.6.2/dist/embed.global.js'; // versión fija; la firma impide que cambie
const FIRMA = 'sha384-e96p3bMSNUJbavzl83jvbh/LCSQfSkbXCpnzovVeJvZR7Cs9PJEEIlJnmC3khotO';

export const esPolar = (url) => /^https:\/\/([a-z-]+\.)?polar\.sh\//.test(url);

let carga;
export const precargar = () => (carga ||= new Promise((listo, falla) => {
  const s = Object.assign(document.createElement('script'), { src: SCRIPT, integrity: FIRMA, crossOrigin: 'anonymous', onload: listo,
    onerror: () => { carga = null; s.remove(); falla(new Error('sin checkout')); } });
  document.head.append(s);
  for (const href of ['https://buy.polar.sh', 'https://polar.sh']) document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href })); // para que abra antes
}));

// Mientras el pago carga, el navegador lo pinta blanco. Por eso su cuadro queda invisible hasta que Polar avisa que está listo,
// y en su lugar se ve el estudio oscurecido.
const ABRIENDO = { es: 'Abriendo pago seguro', en: 'Opening secure checkout' }, CANCELAR = { es: 'Cancelar', en: 'Cancel' };
const cuadro = () => [...document.querySelectorAll('body > iframe')].find((f) => esPolar(f.src));

export async function comprar(url, idioma) {
  if (document.querySelector('.pago-espera') || cuadro()) return; // ya se está abriendo
  const cual = CONTENIDO.plugins.find((p) => p.href === url)?.name;
  contar('comprar', cual);
  const id = idioma === 'es' ? 'es' : 'en', antes = document.activeElement;
  const espera = Object.assign(document.createElement('div'), { className: 'pago-espera', innerHTML: `<p role="status">${ABRIENDO[id]}<i></i></p><button type="button">${CANCELAR[id]}</button>` });
  let reloj, cancelado = false;
  const tecla = (e) => { if (e.key === 'Escape') cancelar(); };
  const quitar = () => { clearTimeout(reloj); removeEventListener('keydown', tecla); espera.classList.remove('on'); setTimeout(() => espera.remove(), 350); };
  const cancelar = () => {
    cancelado = true; cuadro()?.remove();
    document.body.classList.remove('polar-no-scroll'); quitar(); antes?.focus?.();
  };
  espera.querySelector('button').onclick = cancelar;
  addEventListener('keydown', tecla);
  document.body.append(espera); espera.offsetWidth; espera.classList.add('on');
  espera.querySelector('button').focus({ preventScroll: true });
  try {
    const lento = new Promise((_, falla) => { reloj = setTimeout(() => falla(new Error('tardó demasiado')), 20000); });
    await Promise.race([precargar(), lento]);
    if (cancelado) return;
    const pago = await Promise.race([window.Polar.EmbedCheckout.create(url, { theme: 'dark' }), lento]);
    if (cancelado) return pago.close(); // Polar avisa a todos los intentos: este ya no debe responder
    pago.addEventListener('success', (e) => {
      contar('pagado', cual);
      e.preventDefault(); // nos quedamos en Estudio
      pago.close();
      import('./mis-plugins.mjs').then((m) => m.abrirCuenta(idioma, { gracias: true }));
    });
    await new Promise((r) => setTimeout(r, 450)); // Polar avisa un poco antes de terminar de pintarse de oscuro
    if (cancelado) return pago.close();
    // Polar pega su tarjeta arriba y no dice cuánto mide: con Apple Pay ~827 px, con el formulario de tarjeta ~1025.
    pago.iframe.style.setProperty('--alto', window.ApplePaySession?.canMakePayments?.() ? '827px' : '1025px');
    pago.iframe.classList.add('listo'); quitar(); contar('pago', cual);
  } catch { if (!cancelado) location.href = url; } // si algo lo bloquea, el pago se abre en la página de Polar
}

const L = {
  es: { dias: '14 días para pedir tu reembolso', terminos: 'Términos', reembolsos: 'Reembolsos', privacidad: 'Privacidad' },
  en: { dias: '14 days to ask for a refund', terminos: 'Terms', reembolsos: 'Refunds', privacidad: 'Privacy' },
};
export function enlacesLegales(idioma, conDias = false) {
  const T = L[idioma] || L.es, a = (k) => `<a href="./legal.html#${k}" target="_blank" rel="noopener">${T[k]}</a>`;
  return `${conDias ? `${T.dias}<br>` : ''}${['terminos', 'reembolsos', 'privacidad'].map(a).join(' · ')}`;
}

document.head.append(Object.assign(document.createElement('style'), { textContent: `
body>iframe[src*="polar.sh/"]{opacity:0;pointer-events:none;transition:opacity .4s}
body>iframe[src*="polar.sh/"].listo{--arriba:max(0px,calc((100dvh - var(--alto))/2 - 24px));top:var(--arriba)!important;height:calc(100dvh - var(--arriba))!important;box-shadow:0 0 0 100vmax rgba(0,0,0,.5);opacity:1;pointer-events:auto}
body:has(>iframe.listo) .est{pointer-events:none}
body>div:has(>.polar-loader-spinner){display:none}
.pago-espera{position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:rgba(0,0,0,.7);backdrop-filter:blur(5px);color:#EDEAE3;font:12px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase;opacity:0;transition:opacity .3s}
.pago-espera.on{opacity:1}
.pago-espera p{margin:0}
.pago-espera i{display:block;height:1px;margin-top:14px;background:currentColor;transform-origin:left;animation:pago 1.4s cubic-bezier(.6,0,.3,1) infinite}
@keyframes pago{0%{transform:scaleX(0)}60%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
.pago-espera button{font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:0;padding:8px;opacity:.6;cursor:pointer}
.pago-espera button:hover{opacity:1}.pago-espera button:focus-visible{outline:1px solid currentColor}
@media (prefers-reduced-motion:reduce){.pago-espera i{animation:none}}
.est-legal{margin:12px 0 0!important;font:11px/1.7 'IBM Plex Mono',monospace!important;letter-spacing:0!important;text-transform:none!important;opacity:.6;text-align:center}
.est-legal a{color:inherit!important;text-decoration:underline;text-underline-offset:3px}
.est-gate .est-legal{margin-top:26px!important}` }));
