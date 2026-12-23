// La versión de celular (pantallas de hasta 700 px). Este archivo sí se puede editar a mano.
// El cuarto 3D es el escenario y todo se maneja abajo, con el pulgar: menú y reproductor fijos,
// panel de plugins que se sube y se baja, lista de beats y puntos sobre lo que se puede tocar.
// En pantallas más grandes nada de esto se ve.
import { o as jsx, l as jsxs, g as useState, v as useEffect, y as useRef } from './react.CXdfb-1y.mjs';
import { CONTENIDO } from '../contenido.js';
import { abrirCuenta, cuentaVisible } from './mis-plugins.mjs';
import { enlacesLegales } from './tienda.mjs';

const T = {
  es: { menu: 'Menú', cerrar: 'Cerrar', mis: 'Mis descargas', idioma: 'Idioma', sonido: 'Sonido', si: 'Encendido', no: 'Apagado', mas: 'Ver detalles', menos: 'Ver menos', beats: 'Beats', plugins: 'Plugins', lampara: 'Lámpara', pausa: 'Pausar', tocar: 'Reproducir' },
  en: { menu: 'Menu', cerrar: 'Close', mis: 'My downloads', idioma: 'Language', sonido: 'Sound', si: 'On', no: 'Off', mas: 'See details', menos: 'See less', beats: 'Beats', plugins: 'Plugins', lampara: 'Lamp', pausa: 'Pause', tocar: 'Play' },
};

// ------------------------------------------------------------------ medidas que usa la cámara
const medidas = { muelle: 122, pico: 190, beats: 250 };
// cuántos px tapa la interfaz desde abajo en cada vista: la cámara centra el cuarto en lo que queda libre
export const tapado = (vista) => medidas.muelle + (vista === 'plugins' ? medidas.pico : vista === 'pantalla' ? medidas.beats : 0);

function useMedida(clave) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ver = new ResizeObserver(() => {
      if (!el.offsetHeight) return; // escondido (escritorio)
      medidas[clave] = el.offsetHeight;
      if (clave === 'pico') el.parentElement.style.setProperty('--pico', `${el.offsetHeight}px`);
      window.__est?.encuadrar?.();
    });
    ver.observe(el);
    return () => ver.disconnect();
  }, []);
  return ref;
}

// ------------------------------------------------------------------ puntos que siguen a los objetos del cuarto (los llama el motor en cada cuadro)
export function moverPuntos(camara, ancho, alto, lugares, avance) {
  for (const k in lugares) {
    const el = document.querySelector(`.mv-punto[data-k=${k}]`); if (!el) continue;
    const p = lugares[k].clone().project(camara), x = (p.x + 1) / 2 * ancho, y = (1 - p.y) / 2 * alto;
    const fuera = p.z > 1 || x < 8 || x > ancho - 8, medio = el.firstChild.offsetWidth / 2 + 6; // la etiqueta no se sale de la pantalla
    el.classList.toggle('fuera', fuera);
    if (!fuera) el.style.transform = `translate(${Math.min(ancho - medio, Math.max(medio, x)).toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  const barra = document.querySelector('.mv-avance');
  if (barra) barra.style.transform = `scaleX(${Math.min(1, avance || 0).toFixed(4)})`;
}

// Precio de un plugin; en promoción, el normal tachado antes del de hoy (y el porcentaje, donde cabe).
export function precioDe(P, idioma, conPorcentaje) {
  if (!P.before) return P.price;
  return jsxs('span', { className: 'precio', children: [
    jsx('span', { className: 'precio-voz', children: idioma === 'es' ? 'Antes ' : 'Was ' }), jsx('s', { children: P.before }),
    jsx('span', { className: 'precio-voz', children: idioma === 'es' ? ', ahora' : ', now' }), ` ${P.price}`,
    conPorcentaje && P.promo && jsx('em', { children: P.promo }),
  ] });
}

// ------------------------------------------------------------------ cabeza del panel de plugins: siempre a la vista, con precio y compra
export function CabezaPlugins({ abierta, plugins, sel, elegir, cerrar, comprar, idioma, C }) {
  const t = T[idioma], P = plugins[sel], Y = (x) => (x ? x[idioma] : '');
  const ref = useMedida('pico'), [alta, setAlta] = useState(false);
  const vivo = useRef({}); vivo.current = { alta, setAlta, sel, elegir, cerrar, n: plugins.length };

  useEffect(() => { if (!abierta) setAlta(false); }, [abierta]);
  useEffect(() => {
    const panel = ref.current.parentElement;
    panel.toggleAttribute('data-alta', alta);
    if (!alta) panel.scrollTop = 0;
  }, [alta]);
  useEffect(() => { ref.current.parentElement.scrollTop = 0; ref.current.querySelector('.sel')?.scrollIntoView?.({ inline: 'center', block: 'nearest' }); }, [sel]);

  useEffect(() => { // arrastrar: arriba = detalles, abajo = bajar o cerrar, a los lados = otro plugin
    const panel = ref.current.parentElement, cel = matchMedia('(max-width:700px)');
    let g = null;
    const inicio = (e) => {
      if (!cel.matches || e.touches.length > 1) { g = null; return; }
      const p = e.touches[0];
      g = { x: p.clientX, y: p.clientY, t: performance.now(), eje: '', dy: 0, dx: 0, cabeza: ref.current.contains(e.target), fichas: !!e.target.closest('.mv-fichas'), scroll: panel.scrollTop };
    };
    const mover = (e) => {
      if (!g) return;
      const p = e.touches[0]; g.dx = p.clientX - g.x; g.dy = p.clientY - g.y;
      if (!g.eje) {
        if (Math.hypot(g.dx, g.dy) < 10) return;
        if (Math.abs(g.dx) > Math.abs(g.dy) * 1.3) g.eje = g.fichas ? 'nada' : 'x';
        else g.eje = !vivo.current.alta || g.cabeza || (g.scroll <= 0 && g.dy > 0) ? 'y' : 'nada';
      }
      if (g.eje === 'nada') return;
      e.preventDefault();
      if (g.eje === 'y') {
        const recorrido = panel.offsetHeight - medidas.pico, base = vivo.current.alta ? 0 : recorrido;
        panel.style.setProperty('--y', `${Math.max(0, base + g.dy)}px`); panel.toggleAttribute('data-arrastre', true);
      }
    };
    const fin = () => {
      if (!g) return;
      const { eje, dx, dy, t: t0 } = g, v = vivo.current, rapido = performance.now() - t0 < 260, paso = rapido ? 24 : 70;
      g = null; panel.removeAttribute('data-arrastre');
      if (eje === 'x' && Math.abs(dx) > 45) v.elegir((v.sel + (dx < 0 ? 1 : -1) + v.n) % v.n);
      if (eje === 'y') {
        if (dy < -paso) v.setAlta(true);
        else if (dy > paso) v.alta ? v.setAlta(false) : v.cerrar();
      }
    };
    const cancelar = () => { g = null; panel.removeAttribute('data-arrastre'); };
    panel.addEventListener('touchstart', inicio, { passive: true });
    panel.addEventListener('touchmove', mover, { passive: false });
    panel.addEventListener('touchend', fin); panel.addEventListener('touchcancel', cancelar);
    return () => { panel.removeEventListener('touchstart', inicio); panel.removeEventListener('touchmove', mover); panel.removeEventListener('touchend', fin); panel.removeEventListener('touchcancel', cancelar); };
  }, []);

  return jsxs('div', { className: 'mv-cabeza', ref, children: [
    jsx('button', { type: 'button', className: 'mv-asa', 'aria-expanded': alta, 'aria-label': alta ? t.menos : t.mas, onClick: () => setAlta(!alta), children: jsx('i', {}) }),
    jsxs('div', { className: 'mv-fila', children: [
      jsx('div', { className: 'mv-fichas', children: plugins.map((p, i) => jsx('button', { type: 'button', className: i === sel ? 'sel' : '', 'aria-pressed': i === sel, onClick: () => elegir(i), children: p.name }, p.name)) }),
      jsx('button', { type: 'button', className: 'mv-x', 'aria-label': t.cerrar, onClick: cerrar, children: '✕' }),
    ] }),
    jsxs('div', { className: 'mv-lema', children: [jsx('span', { children: Y(P.tagline) || Y(P.type) }), jsx('button', { type: 'button', onClick: () => setAlta(!alta), children: alta ? t.menos : t.mas })] }),
    P.soon
      ? jsxs('span', { className: 'mv-comprar pronto', children: [C.soonLong, P.price ? ` · ${P.price}` : ''] })
      : jsx('a', { className: 'mv-comprar', href: P.href || undefined, target: '_blank', rel: 'noreferrer', onClick: (e) => comprar(e, P.href), children: jsxs('span', { children: [`${Y(P.cta) || C.soonLong} · `, precioDe(P, idioma)] }) }),
  ] });
}

// ------------------------------------------------------------------ lo demás: fondo del menú, puntos, beats y menú de arriba
export function Movil({ dentro, vista, irA, beat, sonando, tocar, pausar, mudo, silenciar, idioma, ponerIdioma, lampara, C }) {
  const t = T[idioma], muelle = useMedida('muelle'), lista = useMedida('beats');
  const [menu, setMenu] = useState(false), boton = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const tecla = (e) => { if (e.key === 'Escape') { setMenu(false); boton.current?.focus(); } };
    addEventListener('keydown', tecla); return () => removeEventListener('keydown', tecla);
  }, [menu]);
  const on = dentro ? 'on' : '';
  const punto = (k, texto, hacer) => jsx('button', { type: 'button', className: 'mv-punto', 'data-k': k, onClick: hacer, children: jsxs('span', { children: [jsx('i', {}), texto] }) }, k);

  return jsxs('div', { className: `mv ${on}`, children: [
    jsx('div', { className: `mv-puntos ${dentro && vista === 'estudio' ? 'on' : ''}`, children: [
      punto('pantalla', t.beats, () => irA('pantalla')), punto('plugins', t.plugins, () => irA('plugins')), punto('lampara', t.lampara, lampara),
    ] }),
    jsx('div', { className: `mv-beats ${dentro && vista === 'pantalla' ? 'on' : ''}`, ref: lista, children: jsx('ol', { children: CONTENIDO.beats.map((b, i) => {
      const activo = i === beat, suena = activo && sonando;
      return jsx('li', { children: jsxs('button', { type: 'button', className: activo ? 'sel' : '', 'aria-label': `${suena ? t.pausa : t.tocar} ${b.name}`, onClick: () => (suena ? pausar() : tocar(i, activo)), children: [
        jsx('span', { className: 'n', children: suena ? jsxs('span', { className: 'est-eq go', children: [1, 2, 3, 4].map((k) => jsx('i', {}, k)) }) : String(i + 1).padStart(2, '0') }),
        jsx('b', { children: b.name }), jsx('span', { className: 'd', children: b.note }),
      ] }) }, b.name);
    }) }) }),
    jsx('div', { className: 'mv-muelle', ref: muelle, children: jsx('i', { className: 'mv-avance' }) }),
    jsx('button', { type: 'button', ref: boton, className: 'mv-menu', 'aria-label': menu ? t.cerrar : t.menu, 'aria-expanded': menu, onClick: () => setMenu(!menu), children: menu ? '✕' : jsxs('span', { children: [jsx('i', {}), jsx('i', {})] }) }),
    menu && jsx('div', { className: 'mv-velo', onClick: () => setMenu(false) }),
    menu && jsxs('div', { className: 'mv-hoja', children: [
      cuentaVisible() && jsxs('button', { type: 'button', className: 'mv-op', onClick: () => { setMenu(false); abrirCuenta(idioma); }, children: [t.mis, jsx('span', { children: '→' })] }),
      jsxs('button', { type: 'button', className: 'mv-op', 'aria-pressed': !mudo, onClick: silenciar, children: [t.sonido, jsx('span', { children: mudo ? t.no : t.si })] }),
      jsxs('div', { className: 'mv-op', role: 'group', 'aria-label': t.idioma, children: [t.idioma, jsx('span', { className: 'mv-idioma', children: ['es', 'en'].map((l) => jsx('button', { type: 'button', lang: l, className: l === idioma ? 'sel' : '', 'aria-pressed': l === idioma, onClick: () => ponerIdioma(l), children: l.toUpperCase() }, l)) })] }),
      jsx('p', { className: 'est-legal', dangerouslySetInnerHTML: { __html: enlacesLegales(idioma) } }),
    ] }),
  ] });
}

const CREMA = '#EDEAE3', LINEA = 'rgba(237,234,227,.16)', MONO = "'IBM Plex Mono',monospace";
export const cssMovil = `
.precio{white-space:nowrap}
.precio s{opacity:.6;font-weight:400;text-decoration-thickness:1.5px}
.precio em{font-style:normal;margin-left:.6em;padding:1px 5px;border:1px solid currentColor}
.precio-voz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.mv,.mv-cabeza{display:none}
@media (max-width:700px){
.est{--abajo:env(safe-area-inset-bottom,0px);--arriba:env(safe-area-inset-top,0px);--muelle:calc(122px + var(--abajo));-webkit-tap-highlight-color:transparent}
.mv{display:contents}
.est-gate{z-index:40}
.est-lang.gate button{min-height:40px;padding:6px 20px!important;font-size:13px!important}
.est-gate-in>button{min-height:52px;font-size:14px!important}

/* arriba: solo el logo y el menú */
.est-top{z-index:12;height:calc(60px + var(--arriba));padding:var(--arriba) 16px 0;box-sizing:border-box;background:linear-gradient(#000 20%,rgba(0,0,0,.6) 60%,transparent);pointer-events:none}
.est-top>.est-mis,.est-top>.est-back,.est-top>.est-right{display:none}
.est-title{position:static;transform:none}
.est-title svg{height:16px}
.est button.mv-menu{position:absolute;z-index:32;top:calc(6px + var(--arriba));right:6px;width:48px;height:48px;display:grid;place-items:center;font-size:18px;opacity:0;transition:opacity 1s 1s}
.mv.on .mv-menu{opacity:1!important}
.mv-menu span{display:grid;gap:7px}.mv-menu span i{display:block;width:22px;height:2px;background:${CREMA}}
.mv-velo{position:absolute;inset:0;z-index:30;background:rgba(0,0,0,.55)}
.mv-hoja{position:absolute;z-index:31;top:0;left:0;right:0;padding:calc(60px + var(--arriba)) 16px 18px;background:#0b0b0b;border-bottom:1px solid ${LINEA};animation:mv-baja .28s cubic-bezier(.2,.8,.2,1)}
@keyframes mv-baja{from{opacity:0;transform:translateY(-14px)}}
.est .mv-op{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:56px;border-top:1px solid ${LINEA};font-size:18px;font-weight:500;text-align:left}
.mv-op>span{font:13px ${MONO};opacity:.75}
.mv-op>.mv-idioma{display:flex;opacity:1;border:1px solid rgba(237,234,227,.4);border-radius:99px;padding:2px}
.est .mv-idioma button{min-width:52px;height:40px;border-radius:99px;font:13px ${MONO}}
.est .mv-idioma button.sel{background:${CREMA};color:#111}
.mv-hoja .est-legal{text-align:left;font-size:13px!important;line-height:2.4!important;margin-top:8px!important}

/* abajo: reproductor y menú, siempre encima de todo */
.mv-muelle{position:absolute;left:0;right:0;bottom:0;z-index:20;height:var(--muelle);background:#0b0b0b;border-top:1px solid ${LINEA};opacity:0;transition:opacity 1s 1s}
.mv.on .mv-muelle{opacity:1}
.mv-avance{position:absolute;left:0;right:0;top:-1px;height:2px;background:${CREMA};transform:scaleX(0);transform-origin:left}
.est-player{z-index:21;left:16px;right:10px;bottom:calc(66px + var(--abajo));height:48px;gap:2px;justify-content:flex-start;filter:none}
.est-player .est-now{order:-1;flex:1;min-width:0;margin:0}
.est-now small{font-size:11px}
.est-now b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.est-player button,.est-player button.big{width:46px;height:46px;font-size:15px;flex:none}
.est-views{z-index:21;left:12px;right:12px;bottom:calc(8px + var(--abajo));height:50px;box-sizing:border-box;background:#161616;backdrop-filter:none;border-color:transparent}
.est-views button{height:100%;font-size:13px;letter-spacing:.02em;opacity:.8}

/* plugins: panel que se sube y se baja */
.est-shop,.est-shop.duck,.est-shop.texgen{z-index:10;top:auto;left:0;right:0;bottom:var(--muelle);width:auto;max-height:none;height:calc(100% - 60px - var(--arriba) - var(--muelle));box-sizing:border-box;border:0;border-top:1px solid ${LINEA};border-radius:18px 18px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.6);overflow:hidden;overscroll-behavior:contain;visibility:hidden;transform:translateY(calc(100% + 40px));transition:transform .42s cubic-bezier(.2,.8,.2,1),visibility 0s .42s}
.est-shop.on{visibility:visible;transform:translateY(calc(100% - var(--pico,190px)));transition:transform .42s cubic-bezier(.2,.8,.2,1),visibility 0s}
.est-shop.on[data-alta]{transform:none;overflow-y:auto}
.est-shop.on[data-arrastre]{transform:translateY(var(--y));transition:none}
.est-shop:not([data-alta]){touch-action:none}
.mv-cabeza{display:block;position:sticky;top:0;z-index:2;flex:none;padding:0 16px 14px;background:inherit;touch-action:none}
.est-shop[data-alta] .mv-cabeza{border-bottom:1px solid ${LINEA}}
.est .mv-asa{display:grid;place-items:center;width:100%;height:24px}
.mv-asa i{width:42px;height:4px;border-radius:4px;background:currentColor;opacity:.4}
.mv-fila{display:flex;align-items:center;gap:8px}
.mv-fichas{flex:1;min-width:0;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}
.mv-fichas::-webkit-scrollbar{display:none}
.est .mv-fichas button{flex:none;height:44px;padding:0 14px;border-radius:99px;border:1px solid rgba(237,234,227,.28);font-size:14px;font-weight:600}
.est .mv-fichas button.sel{background:${CREMA};color:#111;border-color:${CREMA}}
.est-shop.duck .mv-fichas button.sel{background:#3dff7a;border-color:#3dff7a;color:#000}
.est .mv-x{flex:none;width:44px;height:44px;margin-right:-8px;font-size:18px}
.mv-lema{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;font-size:15px;line-height:1.25}
.est .mv-lema button{flex:none;min-height:44px;font:12px ${MONO};text-decoration:underline;text-underline-offset:4px;opacity:.8}
.mv-comprar{display:grid;place-items:center;height:52px;background:${CREMA};color:#0a0a0a;font:700 16px ${MONO};text-decoration:none}
.mv-comprar.pronto{background:transparent;color:inherit;border:1px solid rgba(237,234,227,.35);box-sizing:border-box;font-size:14px}
.est-shop.duck .mv-comprar.pronto{border-color:#3dff7a;color:#3dff7a}
.est-shop .est-list,.est-shop .est-close,.est-shop .est-card .buy{display:none}
.est-hc{flex:none;font-size:11px;padding:12px 16px}
.est-card{flex:none;padding:18px 16px 32px;gap:14px}
.est-card p,.est-card.texgen p{font-size:15px}
.est-card .feat{font-size:15px;gap:9px}
.est-card .specs{font-size:14px;gap:10px}
.est-card small,.est-card .specs dt,.est-card .ver{font-size:12px}

/* beats: lista de renglones grandes */
.mv-beats{position:absolute;z-index:10;left:0;right:0;bottom:var(--muelle);max-height:46%;overflow-y:auto;background:#0b0b0b;border-top:1px solid ${LINEA};border-radius:18px 18px 0 0;padding:8px 0;box-sizing:border-box;visibility:hidden;transform:translateY(calc(100% + 20px));transition:transform .42s cubic-bezier(.2,.8,.2,1),visibility 0s .42s}
.mv-beats.on{visibility:visible;transform:none;transition:transform .42s cubic-bezier(.2,.8,.2,1),visibility 0s}
.mv-beats ol{list-style:none;margin:0;padding:0}
.est .mv-beats button{display:grid;grid-template-columns:38px 1fr auto;align-items:center;width:100%;height:56px;padding:0 16px;text-align:left}
.mv-beats li+li button{border-top:1px solid ${LINEA}}
.mv-beats .n,.mv-beats .d{font:13px ${MONO};opacity:.6}
.mv-beats b{font-size:17px;font-weight:500}
.mv-beats .sel b{font-weight:700}.mv-beats .sel .n{opacity:1}

/* puntos sobre lo que se puede tocar */
.mv-puntos{position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s}
.mv-puntos.on{opacity:1;visibility:visible;transition:opacity .6s .8s,visibility 0s}
.est .mv-punto{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.mv-puntos.on .mv-punto:not(.fuera) span{pointer-events:auto}
.mv-punto.fuera{visibility:hidden}
.mv-punto span{position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;height:44px;padding:0 6px;white-space:nowrap;font:500 13px ${MONO};color:${CREMA};text-shadow:0 0 6px #000,0 0 2px #000}
.mv-punto i{position:relative;width:12px;height:12px;border-radius:50%;background:${CREMA};box-shadow:0 0 0 3px rgba(0,0,0,.45)}
.mv-punto i:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid ${CREMA};animation:mv-late 2s ease-out infinite}
@keyframes mv-late{to{transform:scale(3);opacity:0}}
.est :is(.mv-menu,.mv-op,.mv-asa,.mv-x,.mv-comprar,.mv-fichas button,.mv-beats button,.mv-idioma button):focus-visible{outline:2px solid currentColor;outline-offset:-4px}
}
@media (max-width:700px) and (prefers-reduced-motion:reduce){.mv-punto i:after,.mv-hoja{animation:none}.est-shop,.est-shop.on,.mv-beats,.mv-beats.on{transition:none}}
`;
