// "Mis plugins": la cuenta del cliente dentro del estudio. Entra con su correo y un código (sin contraseña) y ve
// sus claves, sus descargas y sus computadoras. Se abre con el botón de arriba a la izquierda o con #mis-plugins.
import { contar } from './visitas.mjs';
import { CONTENIDO } from '../contenido.js';
import { enlacesLegales } from './tienda.mjs';

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const cuentaVisible = () => !!CONTENIDO.cuenta?.activa || LOCAL;

const TEXTOS = {
  es: {
    titulo: 'Mis plugins', cerrar: 'Cerrar', salir: 'Salir',
    intro: 'Escribe el correo con el que compraste. Te mandamos un código para entrar, sin contraseñas.',
    correo: 'Correo', enviar: 'Enviar código', enviando: 'Enviando…',
    gracias: '¡Gracias por tu compra! Escribe el correo con el que pagaste y te mandamos un código para ver tu clave y tu descarga.',
    revisa: 'Te mandamos un código de 6 números a', codigo: 'Código', entrar: 'Entrar', entrando: 'Entrando…',
    otro: 'Usar otro correo', reenviar: 'Mandar otro código', reenviado: 'Listo, te mandamos otro',
    malCorreo: 'Revisa el correo, parece incompleto', malCodigo: 'Ese código no es correcto o ya venció',
    falla: 'No pudimos conectar. Revisa tu internet e intenta otra vez', muchos: 'Demasiados intentos. Espera 10 minutos y vuelve a probar',
    reintentar: 'Intentar otra vez', cargando: 'Cargando tus plugins…', vencio: 'Tu sesión terminó. Pide otro código para entrar', sinArchivo: 'El instalador estará aquí muy pronto',
    version: 'Versión', descargar: 'Descargar para', tambien: 'También para', clave: 'Tu clave', copiar: 'Copiar', copiada: 'Copiada',
    compus: 'Computadoras', de: 'de', liberar: 'Liberar', seguro: '¿Liberar este lugar?', si: 'Sí', no: 'No', desde: 'desde',
    pasos: ['Descarga e instala', 'Ábrelo en tu DAW', 'Pega tu clave y listo'],
    bloqueo: '¿Tu Mac no lo deja abrir?', bloqueoTxt: 'Es normal: este instalador todavía no lleva la firma de Apple. Solo pasa la primera vez.',
    bloqueoPasos: ['Abre el instalador y cierra el aviso con OK o Listo', 'Ve a Ajustes del Sistema → Privacidad y seguridad y baja hasta Seguridad', 'Junto al nombre del instalador, pica Abrir de todos modos y pon la contraseña de tu Mac'],
    nada: 'No hay compras con este correo', nadaTxt: 'Si compraste con otro, sal y entra con ese.', tienda: 'Ver plugins',
    ejemplo: 'Vista de ejemplo: entra con cualquier correo y cualquier código de 6 números. Nada se envía.', descargaEjemplo: 'Aquí se bajaría el instalador',
  },
  en: {
    titulo: 'My plugins', cerrar: 'Close', salir: 'Sign out',
    intro: 'Enter the email you bought with. We will send you a code to sign in, no passwords.',
    correo: 'Email', enviar: 'Send code', enviando: 'Sending…',
    gracias: 'Thank you for your purchase! Enter the email you paid with and we will send you a code to see your key and your download.',
    revisa: 'We sent a 6-digit code to', codigo: 'Code', entrar: 'Sign in', entrando: 'Signing in…',
    otro: 'Use another email', reenviar: 'Send another code', reenviado: 'Done, we sent another one',
    malCorreo: 'Check the email, it looks incomplete', malCodigo: 'That code is wrong or has expired',
    falla: 'We could not connect. Check your internet and try again',
    muchos: 'Too many attempts. Wait 10 minutes and try again', reintentar: 'Try again', cargando: 'Loading your plugins…',
    vencio: 'Your session ended. Ask for a new code to sign in', sinArchivo: 'The installer will be here very soon',
    version: 'Version', descargar: 'Download for', tambien: 'Also for', clave: 'Your key', copiar: 'Copy', copiada: 'Copied',
    compus: 'Computers', de: 'of', liberar: 'Free up', seguro: 'Free up this spot?', si: 'Yes', no: 'No', desde: 'since',
    pasos: ['Download and install', 'Open it in your DAW', 'Paste your key and go'],
    bloqueo: 'Your Mac will not open it?', bloqueoTxt: 'That is expected: this installer does not carry Apple’s signature yet. It only happens the first time.',
    bloqueoPasos: ['Open the installer and close the notice with OK or Done', 'Go to System Settings → Privacy & Security and scroll down to Security', 'Next to the installer’s name, click Open Anyway and enter your Mac password'],
    nada: 'No purchases with this email', nadaTxt: 'If you bought with another one, sign out and use that.', tienda: 'See plugins',
    ejemplo: 'Sample view: sign in with any email and any 6-digit code. Nothing is sent.', descargaEjemplo: 'The installer would download here',
  },
};

// ---------------------------------------------------------------- datos
// Hay dos versiones con las mismas funciones: la real, que habla con nuestro servidor (~/Documents/estudio-servidor), y la
// de ejemplo, que sale en localhost. Para probar la real en localhost: ?servidor=http://localhost:8791
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let compras = [
  { plugin: 'TEXGEN', clave: 'TEXGEN-EJEMPLO1-0000-4000-8000-000000000001', limite: 2,
    compus: [{ id: 'a', nombre: 'MacBook Pro', fecha: '2026-12-22' }, { id: 'b', nombre: 'iMac del estudio', fecha: '2026-12-22' }] },
  { plugin: 'SUPER EVIL DUCK', clave: 'DUCK-EJEMPLO2-0000-4000-8000-000000000002', limite: 2, compus: [] },
];
const ejemplo = {
  ejemplo: true,
  async pedirCodigo() { await espera(500); },
  async entrar(correo, codigo) { await espera(500); return codigo !== '000000'; },
  async compras(correo) { return correo.startsWith('nuevo@') ? [] : compras; },
  async liberar(compra, id) { await espera(300); compras = compras.map((c) => (c.clave === compra.clave ? { ...c, compus: c.compus.filter((x) => x.id !== id) } : c)); },
  descargar: null,
};

let pase = ''; // lo da el servidor al entrar; vive solo mientras la página siga abierta
async function pedir(ruta, cuerpo = {}) {
  const r = await fetch(SERVIDOR + ruta, { method: 'POST', body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json', ...(pase && { Authorization: `Bearer ${pase}` }) } });
  if (!r.ok) throw Object.assign(new Error(`servidor ${r.status}`), { status: r.status });
  return r.json();
}
const real = {
  pedirCodigo: (correo, idioma) => pedir('/codigo', { correo, idioma }),
  async entrar(correo, codigo) {
    try { pase = (await pedir('/entrar', { correo, codigo })).sesion; return true; }
    catch (e) { if (e.status === 401) return false; throw e; }
  },
  compras: async () => (await pedir('/compras')).compras,
  liberar: (compra, compu) => pedir('/liberar', { licencia: compra.id, compu }),
  async descargar(compra, so) { // los enlaces de descarga vencen: se pide uno nuevo en cada clic
    const url = (await real.compras()).find((c) => c.id === compra.id)?.archivos[so]?.url;
    if (!url) throw new Error('sin archivo');
    location.href = url;
  },
  salir() { pase = ''; },
};
const SERVIDOR = LOCAL ? new URLSearchParams(location.search).get('servidor') : CONTENIDO.cuenta?.servidor;
const datos = SERVIDOR ? real : ejemplo;

// ---------------------------------------------------------------- pantalla
function h(tipo, props = {}, ...hijos) {
  const e = document.createElement(tipo);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') || k in e) e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...hijos.flat().filter((x) => x != null && x !== false));
  return e;
}

const idiomaActual = () => {
  try { const g = localStorage.getItem('est-lang'); if (g === 'es' || g === 'en') return g; } catch {}
  return (navigator.languages?.[0] || navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
};

let sesion = ''; // correo con el que entró; mientras la página siga abierta
let ultima = null; // sus compras, para que al volver a abrir salgan de inmediato
const huella = (lista) => JSON.stringify(lista, (k, v) => (k === 'url' ? undefined : v)); // los enlaces de descarga cambian siempre
const fotoDe = (compra) => CONTENIDO.plugins.find((p) => p.name === compra.plugin)?.gui || CONTENIDO.archivos.gui;
const fotosListas = (lista) => Promise.race([espera(900), Promise.all(lista.map((c) => Object.assign(new Image(), { src: fotoDe(c) }).decode().catch(() => {})))]);

export function abrirCuenta(idioma = idiomaActual(), { gracias = false } = {}) {
  contar('cuenta');
  const previo = document.querySelector('.mp');
  if (previo?.open) return;
  previo?.remove(); // se cerró hace un instante
  const T = TEXTOS[idioma], Y = (t) => (typeof t === 'string' ? t : t?.[idioma] ?? '');
  const cuerpo = h('div', { class: 'mp-cuerpo' });
  const dlg = h('dialog', { class: 'mp', 'aria-label': T.titulo, onclick: (e) => { if (e.target === dlg) dlg.close(); } },
    h('button', { type: 'button', class: 'mp-x', onclick: () => dlg.close() }, `${T.cerrar} ✕`), cuerpo,
    datos.ejemplo && h('p', { class: 'mp-ejemplo' }, T.ejemplo), h('p', { class: 'mp-legal', innerHTML: enlacesLegales(idioma) }));
  dlg.onkeydown = (e) => e.stopPropagation(); // que el estudio no reaccione a lo que se escribe
  dlg.onclose = () => {
    dlg.remove();
    if (location.hash === '#mis-plugins') history.replaceState(null, '', location.pathname + location.search);
  };
  const problemaDe = (e) => (e.status === 429 ? T.muchos : T.falla);
  const pintar = (...x) => { cuerpo.replaceChildren(...x.filter(Boolean)); dlg.scrollTop = 0; };

  // Un formulario de un solo campo: lo usan el correo y el código.
  function formulario({ texto, campo, boton, ocupado, valida, enviar, abajo }) {
    const aviso = h('p', { class: 'mp-aviso', role: 'status' });
    const entrada = h('input', { id: 'mp-campo', required: true, ...campo });
    const b = h('button', { class: 'mp-boton', type: 'submit' }, boton);
    const f = h('form', { class: 'mp-form', noValidate: true, onsubmit: async (e) => {
      e.preventDefault();
      if (b.disabled) return;
      const v = entrada.value.trim(), mal = valida(v);
      aviso.textContent = mal || '';
      if (mal) return entrada.focus();
      b.disabled = true; b.textContent = ocupado;
      try { const problema = await enviar(v); if (problema) { aviso.textContent = problema; entrada.select(); } }
      catch (e) { aviso.textContent = problemaDe(e); }
      b.disabled = false; b.textContent = boton;
    } }, h('h2', {}, T.titulo), h('p', { class: 'mp-txt' }, ...texto), h('label', { htmlFor: 'mp-campo' }, campo.etiqueta), entrada, b, aviso, abajo?.(aviso));
    dlg.classList.remove('ancho');
    pintar(f); entrada.focus();
  }

  const pantallaCorreo = (texto = T.intro) => formulario({
    texto: [texto], boton: T.enviar, ocupado: T.enviando,
    campo: { etiqueta: T.correo, type: 'email', autocomplete: 'email', maxLength: 200, spellcheck: false },
    valida: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : T.malCorreo),
    enviar: async (v) => { await datos.pedirCodigo(v, idioma); pantallaCodigo(v); },
  });

  const pantallaCodigo = (correo) => formulario({
    texto: [T.revisa, ' ', h('b', {}, correo)], boton: T.entrar, ocupado: T.entrando,
    campo: { etiqueta: T.codigo, class: 'mp-codigo', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, placeholder: '······',
      oninput: (e) => { e.target.value = e.target.value.replace(/\D/g, ''); if (e.target.value.length === 6) e.target.form.requestSubmit(); } },
    valida: (v) => (/^\d{6}$/.test(v) ? '' : T.malCodigo),
    enviar: async (v) => { if (!(await datos.entrar(correo, v))) return T.malCodigo; sesion = correo; await biblioteca(); },
    abajo: (aviso) => h('div', { class: 'mp-links' },
      h('button', { type: 'button', onclick: () => pantallaCorreo() }, T.otro),
      h('button', { type: 'button', onclick: async () => { try { await datos.pedirCodigo(correo, idioma); aviso.textContent = T.reenviado; } catch (e) { aviso.textContent = problemaDe(e); } } }, T.reenviar)),
  });

  const salir = () => { sesion = ''; ultima = null; datos.salir?.(); };

  async function biblioteca(detras = false) { // detras: ya se ve la lista; solo se repinta si algo cambió
    const de = sesion;
    let lista;
    try { lista = await datos.compras(de); await fotosListas(lista); }
    catch (e) {
      if (de !== sesion) return;
      if (e.status === 401) { salir(); return pantallaCorreo(T.vencio); }
      if (detras) return;
      return pintar(h('div', { class: 'mp-nada' }, h('h2', {}, T.titulo), h('p', { class: 'mp-txt', role: 'status' }, problemaDe(e)),
        h('button', { type: 'button', class: 'mp-boton', onclick: () => biblioteca() }, T.reintentar)));
    }
    if (de !== sesion) return; // salió mientras cargaba
    const igual = ultima && huella(ultima) === huella(lista);
    ultima = lista;
    if (!detras || !igual) mostrar(lista);
  }

  function mostrar(lista) {
    dlg.classList.add('ancho');
    pintar(
      h('header', { class: 'mp-cab' }, h('h2', { tabIndex: -1 }, T.titulo),
        h('div', { class: 'mp-links' }, h('span', {}, sesion), h('button', { type: 'button', onclick: () => { salir(); pantallaCorreo(); } }, T.salir))),
      ...(lista.length ? lista.map(tarjeta) : [h('div', { class: 'mp-nada' }, h('h3', {}, T.nada), h('p', { class: 'mp-txt' }, T.nadaTxt),
        h('button', { type: 'button', class: 'mp-boton', onclick: () => { dlg.close(); document.querySelectorAll('.est-views button')[1]?.click(); } }, T.tienda))]));
    cuerpo.querySelector('h2').focus({ preventScroll: true });
  }

  function tarjeta(compra) {
    const P = CONTENIDO.plugins.find((p) => p.name === compra.plugin) || { name: compra.plugin };
    const win = /Windows/i.test(navigator.userAgent), so = win ? 'Windows' : 'Mac', otro = win ? 'Mac' : 'Windows';
    const estado = h('p', { class: 'mp-aviso', role: 'status' });
    const hay = (s) => datos.ejemplo || compra.archivos?.[s], v = datos.ejemplo ? (P.version || '').replace('v', '') : (compra.archivos?.[so] || compra.archivos?.[otro])?.version;
    const bajar = (s) => async () => {
      if (datos.ejemplo) { estado.textContent = `${T.descargaEjemplo} (${s})`; return; }
      estado.textContent = '';
      try { await datos.descargar(compra, s); } catch (e) { estado.textContent = problemaDe(e); }
    };
    const copiar = h('button', { type: 'button', onclick: async () => {
      try { await navigator.clipboard.writeText(compra.clave); copiar.textContent = T.copiada; setTimeout(() => { copiar.textContent = T.copiar; }, 1600); }
      catch { getSelection().selectAllChildren(clave); } // sin permiso para copiar: la deja seleccionada
    } }, T.copiar);
    const clave = h('code', {}, compra.clave);

    const compu = (c) => {
      const li = h('li', {});
      const normal = () => li.replaceChildren(h('span', {}, c.nombre, h('i', {}, ` ${T.desde} ${new Date(`${c.fecha}T12:00`).toLocaleDateString(idioma, { day: 'numeric', month: 'short', year: 'numeric' })}`)),
        h('button', { type: 'button', 'aria-label': `${T.liberar} ${c.nombre}`, onclick: pregunta }, T.liberar));
      const pregunta = () => {
        const no = h('button', { type: 'button', onclick: normal }, T.no);
        li.replaceChildren(h('span', {}, T.seguro), h('span', { class: 'mp-sino' }, h('button', { type: 'button', onclick: async () => {
          try { await datos.liberar(compra, c.id); await biblioteca(); } catch (e) { normal(); estado.textContent = problemaDe(e); }
        } }, T.si), no));
        no.focus();
      };
      normal();
      return li;
    };

    return h('article', { class: `mp-plugin ${P.finish || ''}` },
      h('img', { src: fotoDe(compra), alt: '' }),
      h('div', { class: 'mp-info' },
        h('div', { class: 'mp-nombre' }, h('h3', {}, P.finish === 'texgen' ? 'texgen' : P.name), v && h('small', {}, `${T.version} ${v}`)),
        hay(so) && h('button', { type: 'button', class: 'mp-boton', onclick: bajar(so) }, `${T.descargar} ${so}`),
        hay(otro) && !(P.sinFirma && datos.ejemplo) && h('div', { class: 'mp-links' }, h('button', { type: 'button', onclick: bajar(otro) }, `${T.tambien} ${otro}`)),
        P.sinFirma && !win && hay('Mac') && h('details', { class: 'mp-ayuda', open: !compra.compus.length }, h('summary', {}, T.bloqueo), h('p', {}, T.bloqueoTxt),
          h('ol', {}, T.bloqueoPasos.map((p) => h('li', {}, p)))),
        !hay(so) && !hay(otro) && h('p', { class: 'mp-aviso' }, T.sinArchivo),
        estado,
        h('small', {}, T.clave), h('div', { class: 'mp-clave' }, clave, copiar),
        compra.compus.length
          ? [h('small', {}, `${T.compus} · ${compra.compus.length} ${T.de} ${compra.limite}`), h('ul', {}, compra.compus.map(compu))]
          : h('ol', {}, T.pasos.map((p) => h('li', {}, p)))));
  }

  // Se llena antes de abrirse, para que nunca aparezca vacío.
  document.body.append(dlg);
  const dentro = sesion && !gracias;
  if (dentro && ultima) mostrar(ultima);
  else if (dentro) pintar(h('h2', {}, T.titulo), h('p', { class: 'mp-txt', role: 'status' }, T.cargando));
  else pantallaCorreo(gracias ? T.gracias : T.intro);
  dlg.showModal();
  if (dentro) biblioteca(!!ultima); else dlg.querySelector('#mp-campo').focus();
}

const TINTA = '#111111', PAPEL = '#EDEAE3';
document.head.append(h('style', {}, `
.est-mis{font-family:'IBM Plex Mono',monospace!important;font-size:12px!important;letter-spacing:.06em;text-transform:uppercase;opacity:.8;padding:8px 0!important}
.est-mis:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}
.mp{box-sizing:border-box;width:min(440px,calc(100vw - 28px));max-width:none;max-height:calc(100dvh - 40px);margin:auto;padding:28px;border:0;overflow:auto;background:${PAPEL};color:${TINTA};font:15px/1.45 Inter,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}
.mp.ancho{width:min(940px,calc(100vw - 28px))}
.mp[open]{animation:mpin .45s cubic-bezier(.2,.8,.2,1)}
.mp::backdrop{background:rgba(0,0,0,.62);backdrop-filter:blur(5px)}
@keyframes mpin{from{opacity:0;transform:translateY(14px)}}
.mp *{box-sizing:border-box}
.mp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.mp :focus-visible{outline:2px solid currentColor;outline-offset:3px}
.mp h2:focus{outline:0}
.mp-x{display:block;margin:-10px -10px 6px auto!important;padding:10px!important}
.mp-x,.mp label,.mp small,.mp-links,.mp-ejemplo,.mp .mp-boton,.mp-clave button,.mp li button{font-family:'IBM Plex Mono',monospace!important;font-size:11px!important;letter-spacing:.06em}
.mp-x,.mp label,.mp small,.mp .mp-boton{text-transform:uppercase}
.mp h2{margin:0;font-size:32px;line-height:1.05;font-weight:600;letter-spacing:-.025em}
.mp h3{margin:0;font-size:22px;font-weight:600;letter-spacing:-.02em}
.mp-txt{margin:0;max-width:44ch}
.mp-txt b{overflow-wrap:anywhere}
.mp-form{display:flex;flex-direction:column;gap:12px}
.mp-form label{margin-top:10px;opacity:.65}
.mp input{width:100%;height:48px;padding:0 14px;border:1px solid ${TINTA};border-radius:0;background:transparent;color:inherit;font:16px Inter,sans-serif}
.mp input.mp-codigo{font:500 24px 'IBM Plex Mono',monospace;letter-spacing:.42em;text-align:center;text-indent:.42em}
.mp .mp-boton{display:block;width:100%;padding:16px!important;background:${TINTA};color:${PAPEL};font-size:12px!important;font-weight:500;text-align:center;transition:opacity .15s}
.mp .mp-boton:hover{opacity:.86}.mp .mp-boton:disabled{opacity:.5;cursor:default}
.mp-aviso{margin:0;font-size:13px}.mp-aviso:empty{display:none}
.mp-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 18px}
.mp-links button,.mp li button,.mp-clave button{padding:5px 0!important;text-decoration:underline!important;text-underline-offset:3px}
.mp-ejemplo{margin:22px 0 0;padding-top:12px;border-top:1px dashed ${TINTA};opacity:.6;letter-spacing:0!important}
.mp-legal{margin:22px 0 0;font:11px 'IBM Plex Mono',monospace;opacity:.6}.mp-legal a{color:inherit;text-underline-offset:3px}
.mp-cab{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 24px;margin-bottom:22px}
.mp-cab .mp-links{align-items:baseline}.mp-cab span{overflow-wrap:anywhere;opacity:.65}
.mp-nada{display:flex;flex-direction:column;gap:12px;max-width:380px;padding:12px 0}
.mp-plugin{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:26px;padding:22px;background:#0a0a0b;color:#ededed;--acento:#FF2A1F;--sobre:#0a0a0b;--suave:#8b8b90;--linea:#2a2a2d}
.mp-plugin+.mp-plugin{margin-top:14px}
.mp-plugin.duck{--acento:#3dff7a;--sobre:#000;--suave:#a096c8;--linea:#342a58;background:#0b0815}
.mp-plugin img{display:block;width:100%;align-self:start;border:1px solid var(--linea)}
.mp-info{display:flex;flex-direction:column;gap:9px;min-width:0}
.mp-nombre{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 14px;margin-bottom:4px}
.mp-plugin h3{font-family:'IBM Plex Mono',monospace;font-size:26px;font-weight:700;letter-spacing:-.04em}
.mp-plugin.duck h3{color:var(--acento);font-size:21px}
.mp-plugin small{color:var(--suave)}
.mp-plugin .mp-boton{background:var(--acento);color:var(--sobre);font-weight:700}
.mp-info>small{margin-top:10px}
.mp-clave{display:flex;align-items:center;gap:14px;padding:9px 12px;border:1px solid var(--linea)}
.mp-clave code{flex:1;min-width:0;overflow-wrap:anywhere;font:12px/1.5 'IBM Plex Mono',monospace;user-select:all}
.mp-info ul,.mp-info ol{margin:0;padding:0;list-style:none;font-size:14px}
.mp-info ul li{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:38px;border-top:1px solid var(--linea)}
.mp-info li i{font-style:normal;color:var(--suave);font-size:12px}
.mp-sino{display:flex;gap:18px}
.mp-ayuda{padding:10px 12px;border:1px solid var(--linea);font-size:13px}.mp-ayuda summary{cursor:pointer;font-weight:600}.mp-ayuda p{margin:8px 0 0;color:var(--suave)}
.mp-info .mp-ayuda li{display:grid;grid-template-columns:22px 1fr;font-size:13px}
.mp-info ol{counter-reset:p;margin-top:8px}
.mp-info ol li{counter-increment:p;padding:5px 0}
.mp-info ol li:before{content:counter(p);display:inline-block;width:22px;font:700 12px 'IBM Plex Mono',monospace;color:var(--acento)}
@media (max-width:700px){.est-mis{font-size:10px!important;letter-spacing:.02em}.mp{padding:20px}.mp-plugin{grid-template-columns:minmax(0,1fr);gap:16px;padding:14px;margin-inline:-8px}}
@media (prefers-reduced-motion:reduce){.mp[open]{animation:none}}
`));

const porEnlace = () => { if (location.hash === '#mis-plugins') abrirCuenta(undefined, { gracias: new URLSearchParams(location.search).has('gracias') }); };
addEventListener('hashchange', porEnlace);
porEnlace();
