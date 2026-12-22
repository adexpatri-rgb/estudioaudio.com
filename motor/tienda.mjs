// Compra con Polar: el pago se abre encima de la página, así el cliente no sale de Estudio. Al pagar se abre "Mis plugins".
// El link de cada plugin va en contenido.js (href). En Polar, Settings → Embedding debe tener estudioaudio.com.
const SCRIPT = 'https://cdn.jsdelivr.net/npm/@polar-sh/checkout@0.6.2/dist/embed.global.js'; // versión fija; la firma impide que cambie
const FIRMA = 'sha384-e96p3bMSNUJbavzl83jvbh/LCSQfSkbXCpnzovVeJvZR7Cs9PJEEIlJnmC3khotO';

export const esPolar = (url) => /^https:\/\/([a-z-]+\.)?polar\.sh\//.test(url);

let carga;
export const precargar = () => (carga ||= new Promise((listo, falla) => {
  const s = Object.assign(document.createElement('script'), { src: SCRIPT, integrity: FIRMA, crossOrigin: 'anonymous', onload: listo,
    onerror: () => { carga = null; s.remove(); falla(new Error('sin checkout')); } });
  document.head.append(s);
}));

export async function comprar(url, idioma) {
  try {
    await precargar();
    const pago = await window.Polar.EmbedCheckout.create(url, { theme: 'dark' });
    pago.addEventListener('success', (e) => {
      e.preventDefault(); // nos quedamos en Estudio
      pago.close();
      import('./mis-plugins.mjs').then((m) => m.abrirCuenta(idioma, { gracias: true }));
    });
  } catch { location.href = url; } // si algo lo bloquea, el pago se abre en la página de Polar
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
.est-legal{margin:12px 0 0!important;font:11px/1.7 'IBM Plex Mono',monospace!important;letter-spacing:0!important;text-transform:none!important;opacity:.6;text-align:center}
.est-legal a{color:inherit!important;text-decoration:underline;text-underline-offset:3px}
.est-gate .est-legal{margin-top:26px!important}` }));
