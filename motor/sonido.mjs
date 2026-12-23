// La entrada con o sin sonido y el control de volumen. Este archivo sí se puede editar a mano.
// Los textos de los botones están en contenido.js (enter y enterQuiet).
import { c as Fragment, o as jsx, l as jsxs, g as useState } from './react.CXdfb-1y.mjs';

export const VOLUMEN = 0.45;       // volumen con el que empieza la música (0 a 1)
export const SEGUNDOS_ENTRADA = 6; // lo que tarda en subir al entrar con sonido
export const SEGUNDOS_PLAY = 1.5;  // lo mismo, si entró sin sonido y luego le da play

// Se recuerda la última elección para ponerla como botón principal; nunca se entra solo.
const LLAVE = 'est-sonido';
const preferida = () => { try { return localStorage.getItem(LLAVE) !== 'no'; } catch { return true; } };
const recordar = (con) => { try { localStorage.setItem(LLAVE, con ? 'si' : 'no'); } catch {} };

export function Entradas({ listo, avance, entrar, C }) {
  const [primero] = useState(preferida);
  const boton = (con, principal) => jsx('button', {
    type: 'button', className: principal ? 'es-entrar' : 'es-entrar es-otra', disabled: !listo,
    onClick: () => { recordar(con); entrar(con); },
    children: !listo && principal ? `${C.loading} ${avance}%` : con ? C.enter : C.enterQuiet,
  }, con ? 'con' : 'sin');
  return jsxs(Fragment, { children: [boton(primero, true), boton(!primero, false)] });
}

export function Volumen({ mudo, volumen, poner, idioma }) {
  const v = mudo ? 0 : Math.round(volumen * 100);
  return jsx('input', {
    type: 'range', className: 'es-vol', min: 0, max: 100, step: 1, value: v, style: { '--v': `${v}%` },
    'aria-label': idioma === 'es' ? 'Volumen' : 'Volume', onChange: (e) => poner(e.target.value / 100),
  });
}

const CREMA = '#EDEAE3';
export const cssSonido = `
.est-gate-in>button.es-otra{margin-top:0;background:transparent!important;color:${CREMA}!important;border:1px solid rgba(237,234,227,.45)!important}
.est-gate-in>button.es-otra:hover{border-color:${CREMA}!important}
.est-gate-in>button.es-otra:disabled{visibility:hidden}
.est-gate-in>button:focus-visible{outline:2px solid ${CREMA};outline-offset:3px}
.es-vol{display:none}
@media (min-width:900px){ /* más angosto, la barra se encima en el logo */
.es-vol{display:block;appearance:none;-webkit-appearance:none;width:88px;height:32px;margin:0 4px 0 6px;background:transparent;cursor:pointer}
.es-vol::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,${CREMA} var(--v),rgba(237,234,227,.35) var(--v))}
.es-vol::-moz-range-track{height:2px;background:linear-gradient(90deg,${CREMA} var(--v),rgba(237,234,227,.35) var(--v))}
.es-vol::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-6px;border-radius:50%;background:${CREMA}}
.es-vol::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:${CREMA}}
.es-vol:focus-visible{outline:2px solid ${CREMA};outline-offset:2px;border-radius:4px}
}
`;
