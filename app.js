// Arranca el estudio. Normalmente no hace falta tocar este archivo: el contenido está en contenido.js
import { n as prepararDom, r as createRoot, o as jsx } from './motor/react.CXdfb-1y.mjs';
import { Estudio } from './motor/estudio.mjs';
import { CONTENIDO } from './contenido.js';

prepararDom();
createRoot(document.getElementById('raiz')).render(
  jsx(Estudio, { idioma: 'auto', height: '100svh', backHref: CONTENIDO.enlaceMarca })
);
