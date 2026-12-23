// La versión de escritorio (pantallas de más de 700 px). Este archivo sí se puede editar a mano.
// Puntos sobre lo que se puede tocar, botón y tecla Escape para regresar al cuarto, y tamaños de letra.
// Los puntos son los mismos de celular (movil.mjs); aquí solo se acomodan para pantallas grandes.
import { o as jsx, v as useEffect } from './react.CXdfb-1y.mjs';

const T = { es: '← Estudio', en: '← Studio' };

// si hay algo abierto encima (video, pago, cuenta, menú o el truco del monitor), Escape cierra eso y no la vista
const algoEncima = () => !!globalThis.__hack?.texto() || !!document.querySelector('dialog[open], .tg-pop, .pago-espera, .mv-hoja, body > iframe[src*="polar.sh/"]');

export function Escritorio({ dentro, vista, irA, idioma }) {
  const lejos = dentro && vista !== 'estudio';
  useEffect(() => {
    if (!lejos) return;
    const tecla = (e) => { if (e.key === 'Escape' && !algoEncima()) irA('estudio'); };
    addEventListener('keydown', tecla, true); // antes que los demás, para saber qué estaba abierto
    return () => removeEventListener('keydown', tecla, true);
  }, [lejos]);
  return jsx('button', { type: 'button', className: `es-volver ${lejos ? 'on' : ''}`, onClick: () => irA('estudio'), children: T[idioma] });
}

const CREMA = '#EDEAE3', MONO = "'IBM Plex Mono',monospace";
export const cssEscritorio = `
.es-volver{display:none}
@media (min-width:701px){
/* regresar al cuarto */
.est .es-volver{display:block;position:absolute;z-index:6;left:24px;top:64px;height:40px;padding:0 18px!important;border-radius:99px;background:${CREMA};color:#111;font:500 14px ${MONO};visibility:hidden;opacity:0;transform:translateX(-10px);transition:opacity .25s,transform .25s,visibility 0s .25s}
.est .es-volver.on{visibility:visible;opacity:1;transform:none;transition:opacity .4s .35s,transform .4s .35s,visibility 0s}
.est .es-volver:hover{background:#fff}
.est-shop .est-close{display:none}
.est-shop:not(.on){visibility:hidden;transition:transform .7s cubic-bezier(.7,0,.2,1),visibility 0s .7s}

/* puntos sobre lo que se puede tocar */
.mv{display:contents}
.mv-beats,.mv-muelle,.mv .mv-menu,.mv-velo,.mv-hoja{display:none}
.mv-puntos{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
.mv-puntos.on{opacity:1;visibility:visible;transition:opacity .6s .9s,visibility 0s}
.est .mv-punto{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.mv-puntos.on .mv-punto:not(.fuera) span{pointer-events:auto}
.mv-punto.fuera{visibility:hidden}
.mv-punto span{position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:flex;align-items:center;gap:10px;height:36px;padding:0 14px 0 12px;border-radius:99px;white-space:nowrap;font:500 14px ${MONO};color:${CREMA};background:rgba(0,0,0,.55);transition:background .2s,color .2s}
.mv-punto i{position:relative;width:10px;height:10px;border-radius:50%;background:currentColor}
.mv-punto i:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid currentColor;opacity:0;animation:es-late 2s ease-out 1.5s 4}
@keyframes es-late{from{opacity:1}to{transform:scale(2.6);opacity:0}}
.mv-punto:is(:hover,:focus-visible) span{background:${CREMA};color:#111}

/* letra más grande y clara */
.est-top{font-size:14px;letter-spacing:.02em}
.est .est-mis{font-size:14px!important;letter-spacing:.02em!important;opacity:1}
.est-lang button{font-size:13px!important;opacity:.85}
.est-tip{font-size:13px;letter-spacing:.02em}
.est-now small{font-size:12px;letter-spacing:.04em;opacity:.8}
.est-player button{font-size:14px;opacity:1}
.est-views button{font-size:14px;letter-spacing:.02em;opacity:.9}
.est-views button:not(.sel):hover{background:rgba(237,234,227,.14)}
.est-gate p{font-size:16px;opacity:.9}
.est-gate-in>button{font-size:14px!important;letter-spacing:.04em}
.est-gate .est-legal,.est-shop .est-legal{font-size:13px!important;opacity:.8}

/* ficha del plugin */
.est-hc{font-size:12px;letter-spacing:.03em}
.est-list button{padding:9px 18px!important}
.est-list button .n,.est-list button .pr{font-size:13px;opacity:.75}
.est-list .soon{font-size:12px;letter-spacing:.03em;opacity:.65}
.est-card{gap:14px}
.est-card small{font-size:12px;letter-spacing:.03em}
.est-card p,.est-card.texgen p{font-size:15px;line-height:1.5}
.est-card .ver{font-size:12px}
.est-card .feat{font-size:14px;gap:8px}
.est-card .specs{font-size:14px;gap:9px}
.est-card .specs dt{font-size:12px;letter-spacing:.02em}
.est-card .meta,.est-card .meta b{font-size:13px}
.est-card .buy{font-size:15px;letter-spacing:.02em}
.est :is(button,a):focus-visible{outline:2px solid currentColor;outline-offset:3px}
.est .mv-punto:focus-visible{outline:none}
}
@media (min-width:701px) and (prefers-reduced-motion:reduce){.mv-punto i:after{animation:none}.est .es-volver,.est .es-volver.on{transition:none}}
`;
