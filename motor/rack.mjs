// El rack de estudio (lado izquierdo del cuarto). Este archivo sí se puede editar a mano.
// K = clases de three.js que le pasa estudio.mjs. Todas las medidas están en metros; 1U = 4.45 cm.

import { contar } from './visitas.mjs';
const ANCHO = 0.482; // ancho de un equipo de 19"
const MONO = "'IBM Plex Mono', monospace";
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const azar = (semilla) => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// ------------------------------------------------------------------ TexGen: cara animada
const TG_H = 284;
let tgLienzo;
export function caraTexGen() {
  if (!tgLienzo) { tgLienzo = lienzo(1024, TG_H); dibujaTexGen(0, 0); }
  return tgLienzo;
}

const R = azar(77);
const polvo = Array.from({ length: 260 }, () => [R(), R(), R()]);
const nubes = Array.from({ length: 4 }, (_, i) => ({
  x: 0.14 + i * 0.24, y: 0.3 + R() * 0.45, id: 46 + i, turno: -1,
  granos: Array.from({ length: 62 }, () => { const a = R() * 6.283, d = Math.pow(R(), 0.7); return [Math.cos(a) * d, Math.sin(a) * d, R() * 6.283]; }),
}));

function dibujaTexGen(t, nivel) {
  const g = tgLienzo.getContext('2d');
  const hielo = Math.floor(t / 9) % 2 === 1; // alterna las dos texturas: opal y ice
  const tinte = hielo ? '#4AEDD9' : '#FF2A1F';
  g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 1024, TG_H);
  g.fillStyle = '#050505'; g.fillRect(0, 0, 40, TG_H); g.fillRect(984, 0, 40, TG_H);
  g.strokeStyle = '#262626'; g.lineWidth = 2; g.strokeRect(41, 1, 942, TG_H - 2);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';

  // columna izquierda: nombre, textura, tonalidad
  g.fillStyle = '#EDEAE3'; g.font = `700 50px ${MONO}`; g.fillText('texgen', 60, 72);
  g.fillStyle = '#7b7b78'; g.font = `500 14px ${MONO}`; g.fillText('granular texture', 62, 98);
  [['opal', !hielo, '#FF2A1F', 62], ['ice', hielo, '#4AEDD9', 158]].forEach(([n, activo, color, x]) => {
    g.fillStyle = activo ? color : '#333'; g.fillRect(x, 128, 11, 11);
    g.fillStyle = activo ? '#EDEAE3' : '#666'; g.font = `500 17px ${MONO}`; g.fillText(n, x + 20, 139);
  });
  g.fillStyle = '#7b7b78'; g.font = `500 13px ${MONO}`; g.fillText('key', 62, 176); g.fillText('grid', 170, 176);
  g.fillStyle = '#EDEAE3'; g.font = `500 19px ${MONO}`; g.fillText('a minor', 62, 199); g.fillText('1/16', 170, 199);
  g.strokeStyle = '#2e2e2e'; g.strokeRect(62, 222, 208, 38);
  g.fillStyle = tinte; g.fillRect(76, 236, 10, 10);
  g.fillStyle = '#8c8c88'; g.font = `500 15px ${MONO}`; g.fillText('detect key', 98, 246);

  // pantalla central: nube de granos
  const X = 300, Y = 20, W = 470, H = 176;
  g.fillStyle = '#060606'; g.fillRect(X, Y, W, H);
  g.strokeStyle = '#1c1c1c'; g.lineWidth = 1;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(X + (i * W) / 8, Y); g.lineTo(X + (i * W) / 8, Y + H); g.stroke(); }
  g.beginPath(); g.moveTo(X, Y + H / 2); g.lineTo(X + W, Y + H / 2); g.stroke();
  g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip();
  g.fillStyle = 'rgba(200,200,200,.32)';
  polvo.forEach(([px, py, v]) => g.fillRect(X + ((px + t * (0.006 + v * 0.012)) % 1) * W, Y + py * H, 2, 2));
  const centros = nubes.map((n, i) => {
    const turno = Math.floor(t / 2.6 + i * 0.37);
    if (turno !== n.turno) { n.turno = turno; const r = azar(turno * 131 + i * 17 + 5); r(); n.x = (1 + Math.floor(r() * 7)) / 8; n.y = 0.22 + r() * 0.56; n.id = 40 + ((turno * 4 + i) % 60); }
    return [X + n.x * W + Math.sin(t * 0.7 + i * 2) * 9, Y + n.y * H + Math.cos(t * 0.9 + i) * 6, n];
  });
  g.strokeStyle = tinte; g.globalAlpha = 0.45; g.lineWidth = 1.5; g.beginPath();
  centros.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.globalAlpha = 1;
  const radio = 26 + nivel * 30;
  centros.forEach(([x, y, n]) => {
    g.fillStyle = hielo ? '#dffdf9' : '#e6e6e6';
    n.granos.forEach(([dx, dy, fase]) => g.fillRect(x + dx * radio * 1.25 + Math.sin(t * 3 + fase) * 2, y + dy * radio + Math.cos(t * 4 + fase) * 2, 3, 3));
    g.strokeStyle = tinte; g.lineWidth = 1.5; g.strokeRect(x - 21, y - 19, 42, 38);
    g.fillStyle = tinte; g.font = `500 12px ${MONO}`; g.fillText(`id:0${n.id}`, x - 21, y - 24);
  });
  g.restore();
  g.strokeStyle = '#262626'; g.lineWidth = 2; g.strokeRect(X, Y, W, H);

  // forma de onda con la ventana que se está granulando
  const cabeza = (t * 0.09) % 1;
  for (let i = 0; i < 94; i++) {
    const p = i / 94, alto = 8 + Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.23)) * 40 + (i % 3) * 2;
    const dentro = p > cabeza - 0.2 && p <= cabeza;
    g.fillStyle = dentro ? tinte : '#6a6a68';
    g.fillRect(X + i * 5, 232 - alto / 2, 3, alto);
  }
  g.fillStyle = tinte; g.fillRect(X + cabeza * W, 204, 2, 58);

  // derecha: perillas y efectos
  [['size', 0.55 + Math.sin(t * 0.5) * 0.18], ['density', 0.45 + nivel * 0.5], ['scatter', 0.4 + Math.cos(t * 0.7) * 0.15]].forEach(([n, v], i) => {
    const x = 814 + i * 66, y = 58, a0 = Math.PI * 0.75, a1 = a0 + Math.PI * 1.5 * Math.min(1, Math.max(0, v));
    g.lineWidth = 6; g.strokeStyle = '#2a2a2a'; g.beginPath(); g.arc(x, y, 24, a0, a0 + Math.PI * 1.5); g.stroke();
    g.strokeStyle = '#e6e6e6'; g.beginPath(); g.arc(x, y, 24, a0, a1); g.stroke();
    g.fillStyle = tinte; g.fillRect(x + Math.cos(a1) * 24 - 4, y + Math.sin(a1) * 24 - 4, 8, 8);
    g.fillStyle = '#7b7b78'; g.font = `500 11px ${MONO}`; g.textAlign = 'center'; g.fillText(n, x, 104); g.textAlign = 'left';
  });
  ['ping-pong', 'echo', 'glitch'].forEach((n, i) => {
    const y = 132 + i * 36, v = Math.abs(Math.sin(t * (1.1 + i * 0.7) + i)) * (0.35 + nivel * 0.7);
    g.fillStyle = '#7b7b78'; g.font = `500 12px ${MONO}`; g.fillText(n, 790, y);
    for (let k = 0; k < 24; k++) { g.fillStyle = k / 24 < v ? '#e6e6e6' : '#262626'; g.fillRect(790 + k * 7.6, y + 7, 4, 13); }
  });
  g.fillStyle = tinte; g.beginPath(); g.arc(962, 252, 7, 0, 7); g.fill();
  g.fillStyle = '#7b7b78'; g.font = `500 12px ${MONO}`; g.fillText('mix 50 %', 790, 257);
}

// ------------------------------------------------------------------ el mueble y sus equipos
export function crearRack(K, { grupo, U, plugins, cara, unidades, golpes, refs }) {
  const std = (o) => new K.Std(o);
  const metal = std({ color: '#9a9892', roughness: 0.35, metalness: 0.9, envMapIntensity: 0.5 });
  const chasis = std({ color: '#101010', roughness: 0.55, metalness: 0.3 });
  const madera = std({ color: '#2e1d12', roughness: 0.5 });

  const caja = (w, h, d, mat, x, y, z, padre = grupo) => {
    const m = new K.Mesh(new K.Box(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
  };
  const textura = (c) => { const t = new K.Tex(c); t.colorSpace = K.SRGB; t.anisotropy = 4; return t; };

  // estructura: costados de madera, base, tapa, fondo, rieles perforados y ruedas
  for (const lado of [-1, 1]) {
    caja(0.026, 1.03, 0.42, madera, lado * 0.268, 0.545, -0.21);
    for (const z of [-0.05, -0.37]) { const r = new K.Mesh(new K.Cyl(0.022, 0.022, 0.018, 16), chasis); r.rotation.z = Math.PI / 2; r.position.set(lado * 0.24, 0.022, z); grupo.add(r); }
    const riel = lienzo(32, 1024), g = riel.getContext('2d');
    g.fillStyle = '#3a3a3c'; g.fillRect(0, 0, 32, 1024);
    g.fillStyle = '#050505'; for (let y = 8; y < 1024; y += 15) g.fillRect(10, y, 12, 8);
    const p = new K.Mesh(new K.Plane(0.016, 0.97), std({ map: textura(riel), roughness: 0.4, metalness: 0.7 }));
    p.position.set(lado * 0.247, 0.56, -0.004); grupo.add(p);
  }
  caja(0.562, 0.028, 0.43, madera, 0, 0.062, -0.21);
  caja(0.562, 0.028, 0.43, madera, 0, 1.064, -0.21);
  caja(0.51, 1.0, 0.014, chasis, 0, 0.56, -0.41);

  // ---- los equipos, de abajo hacia arriba
  let y = 0.09;
  function equipo(us, frente) {
    const alto = us * U, nodo = new K.Group();
    const cuerpo = new K.Mesh(new K.Box(ANCHO, alto - 0.0018, 0.3), [chasis, chasis, chasis, chasis, frente, chasis]);
    cuerpo.castShadow = cuerpo.receiveShadow = true; nodo.add(cuerpo);
    nodo.position.set(0, y + alto / 2, -0.15); grupo.add(nodo);
    y += alto;
    for (const sx of [-0.2285, 0.2285]) for (const sy of us > 1 ? [-1, 1] : [0]) { // tornillos del rack
      const t = new K.Mesh(new K.Cyl(0.0048, 0.0048, 0.005, 14), metal); t.rotation.x = Math.PI / 2; t.position.set(sx, sy * (alto / 2 - 0.012), 0.152); nodo.add(t);
    }
    return { nodo, cuerpo };
  }

  // módulo ciego: panel negro y, si se quiere, un foquito. Así resaltan los plugins de verdad.
  const negro = std({ color: '#121212', roughness: 0.5, metalness: 0.1 });
  function modulo(us, foquito) {
    const { nodo } = equipo(us, negro);
    if (!foquito) return;
    const luz = new K.Mesh(new K.Plane(0.06, 0.012), new K.Basic({ color: foquito }));
    luz.position.set(0.15, 0, 0.1512); nodo.add(luz);
  }

  function equipoPlugin(idx) {
    const p = plugins[idx];
    if (!p) return;
    const esTexGen = p.finish === 'texgen';
    const map = textura(esTexGen ? caraTexGen() : cara(p, idx, false));
    const frente = esTexGen
      ? new K.Basic({ map, color: '#d6d6d6' })
      : std({ map, roughness: 0.45, metalness: 0.1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.1 });
    const e = equipo(p.units || 3, frente);
    e.nodo.userData = { kind: 'plugin', idx, z0: -0.15, out: 0 };
    e.cuerpo.userData = e.nodo.userData;
    golpes.push(e.cuerpo);
    unidades[idx] = { unit: e.nodo, tex: map, p, lit: false, face: frente };
  }

  modulo(3, '#7fb2ff');
  modulo(2, '#ff5a3c');
  modulo(1, '#ffb347');
  equipoPlugin(plugins.findIndex((p) => p.finish !== 'texgen')); // SUPER EVIL DUCK
  modulo(1);
  const iTex = plugins.findIndex((p) => p.finish === 'texgen');
  equipoPlugin(iTex);                                            // TEXGEN
  plugins.forEach((_, i) => { if (!unidades[i]) equipoPlugin(i); }); // plugins que se agreguen después
  modulo(2, '#7fdc8a');
  modulo(3);

  // medidor L / R: los foquitos verdes que suben con la música
  const barras = lienzo(1024, 95), dibujo = barras.getContext('2d');
  const barrasMapa = textura(barras);
  equipo(1, new K.Basic({ map: barrasMapa, color: '#d0d0d0' }));
  function dibujaMedidor(t, vu) {
    dibujo.fillStyle = '#101011'; dibujo.fillRect(0, 0, 1024, 95);
    dibujo.fillStyle = '#d9d6d0'; dibujo.font = `700 18px ${MONO}`; dibujo.fillText('L', 70, 36); dibujo.fillText('R', 70, 74);
    for (let fila = 0; fila < 2; fila++) {
      const v = vu * (0.92 + Math.sin(t * (7 + fila * 4)) * 0.08);
      for (let k = 0; k < 42; k++) {
        dibujo.fillStyle = k / 42 < v ? (k > 36 ? '#ff3b3b' : k > 30 ? '#ffc23c' : '#35ff7a') : '#161a17';
        dibujo.fillRect(110 + k * 19.8, 19 + fila * 38, 15, 22);
      }
    }
    barrasMapa.needsUpdate = true;
  }
  dibujaMedidor(0, 0);

  modulo(2);

  // lámpara de arriba y luz sobre el rack (igual que antes)
  const lampara = new K.Group();
  lampara.add(new K.Mesh(new K.Cyl(0.05, 0.07, 0.03, 24), metal));
  const palo = new K.Mesh(new K.Cyl(0.012, 0.012, 0.24, 12), metal); palo.position.y = 0.12; lampara.add(palo);
  const pantallaMat = std({ color: '#ff9a9a', emissive: '#ff6b7a', emissiveIntensity: 0.8, roughness: 0.8, side: 2 });
  const pantalla = new K.Mesh(new K.Cyl(0.06, 0.11, 0.12, 28, 1, true), pantallaMat); pantalla.position.y = 0.27; lampara.add(pantalla);
  lampara.position.set(0.12, 1.08, -0.25); grupo.add(lampara);
  const luz = new K.PointLight('#ff8a8a', 0.9, 3.2, 2); luz.position.set(0.12, 1.32, -0.25); grupo.add(luz);
  refs.current.rackLamp = { pl: luz, shadeMat: pantallaMat };
  const foco = new K.SpotLight('#ffd2a8', 2.2, 4, 0.42, 0.8, 2); foco.position.set(0, 2.5, 0.9); foco.target.position.set(0, 0.55, -0.1); grupo.add(foco, foco.target);

  // ---- animación: medidor L/R y cara de TexGen
  let ultimo = 0, vu = 0;
  return {
    luz(cerca) { luz.intensity = 0.9 * (1 + cerca * 1.6); pantallaMat.emissiveIntensity = 0.8 * (1 + cerca * 0.5); }, // 0 a 1: el mouse está sobre el punto "Plugins"
    tick(t, nivel) {
      vu += (Math.min(1, Math.max(0, (nivel - 0.12) * 1.55)) - vu) * 0.18;
      if (t - ultimo < 1 / 24) return;
      ultimo = t;
      dibujaMedidor(t, vu);
      if (iTex >= 0 && unidades[iTex]) { dibujaTexGen(t, nivel); unidades[iTex].tex.needsUpdate = true; }
    },
  };
}

// ------------------------------------------------------------------ pop-up con el video
function abrirVideo(V, Y) {
  if (document.querySelector('.tg-pop')) return;
  contar('video', 'TEXGEN');
  const foco = document.activeElement, sitio = window.__est?.A, sonaba = !!sitio?.playing;
  const musica = () => document.querySelector('.est-player .big')?.click();
  if (sonaba) musica(); // la música del estudio se calla y regresa al cerrar
  const pop = document.createElement('div'); pop.className = 'tg-pop';
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', 'TexGen');
  const x = Object.assign(document.createElement('button'), { type: 'button', textContent: `${Y(V.cerrar)} ✕` });
  const v = Object.assign(document.createElement('video'), { src: V.src, poster: V.poster, controls: true, loop: true, playsInline: true, tabIndex: 0 });
  const cerrar = () => {
    if (!pop.isConnected) return;
    v.pause(); v.removeAttribute('src'); v.load(); pop.remove();
    if (sonaba && !sitio.playing) musica();
    foco?.focus?.({ preventScroll: true });
  };
  x.onclick = cerrar;
  pop.onclick = (e) => { if (e.target === pop) cerrar(); };
  pop.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') cerrar();
    if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === x ? v : x).focus(); } // el foco no se sale del pop-up
  };
  pop.append(x, v); document.body.append(pop); x.focus({ preventScroll: true });
  v.muted = !!sitio?.mudo; v.volume = sitio?.vol ?? 0.45; // respeta el sonido y el volumen del estudio
  v.play().catch(() => {}); // si el navegador no lo deja arrancar solo, quedan los controles
}

// ------------------------------------------------------------------ ficha de TexGen en la tienda
export function heroTexGen(jsx, jsxs, Fragmento, P, Y, comprar) {
  return jsxs(Fragmento, {
    children: [
      jsxs('div', {
        className: 'hero',
        children: [
          jsx('div', { className: 'tg-logo', children: 'texgen' }),
          P.tagline && jsx('h3', { children: Y(P.tagline) }),
          P.video // el video se abre desde su propia imagen; sin video, se ve la foto del plugin
            ? jsxs('button', { type: 'button', className: 'tg-probar', onClick: () => abrirVideo(P.video, Y), children: [jsx('img', { src: P.video.poster, alt: '', loading: 'lazy' }), jsx('span', { children: `▶ ${Y(P.video.boton)}` })] })
            : jsx('img', { src: P.gui, alt: `${P.name} opal`, loading: 'lazy' }),
          comprar,
          P.gui2 && jsx('img', { src: P.gui2, alt: `${P.name} ice`, loading: 'lazy' }),
        ],
      }),
      jsx('small', { children: Y(P.type) }),
    ],
  });
}

export const cssTexGen = `
/* acomodo de la pantalla: logo arriba al centro; reproductor y menú juntos abajo al centro */
.est-title{position:absolute;left:50%;transform:translateX(-50%)}
@media (min-width:701px){
 .est-player{left:auto;right:calc(50% + 16px)}
 .est-views{right:auto;left:calc(50% + 16px);bottom:24px}
}
@media (max-width:700px){
 .est-title svg{height:13px}
 .est-player{left:14px;right:14px;justify-content:center}
}
.tg-pop{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:16px;background:rgba(0,0,0,.9);animation:tg-pop .25s}
@keyframes tg-pop{from{opacity:0}}
.tg-pop video{display:block;width:min(1280px,100%,calc((100svh - 100px)*16/9));aspect-ratio:16/9;background:#0a0a0b;outline:1px solid #2a2a2d}
.tg-pop button{all:unset;box-sizing:border-box;cursor:pointer;height:44px;display:flex;align-items:center;justify-content:flex-end;width:min(1280px,100%,calc((100svh - 100px)*16/9));font:500 13px 'IBM Plex Mono',monospace;color:#EDEAE3}
.tg-pop button:hover{text-decoration:underline;text-underline-offset:4px}
.tg-pop :focus-visible{outline:2px solid #EDEAE3;outline-offset:2px}
.est-player{filter:drop-shadow(0 0 6px #000) drop-shadow(0 0 14px #000)}
.est-shop.texgen{background:#0a0a0a;color:#EDEAE3;border:1px solid #2a2a2a}
.est-shop.texgen .est-list{border-bottom:1px solid #2a2a2a}
.est-shop.texgen .est-list button.sel,.est-shop.texgen .est-list button:hover{background:#EDEAE3!important;color:#0a0a0a!important}
.est-shop.texgen .est-close{color:#EDEAE3}
.est-card.texgen{font-family:'IBM Plex Mono',monospace}
.est-card.texgen .hero{display:flex;flex-direction:column;gap:12px}
.est-card.texgen .tg-logo{font-size:46px;font-weight:700;letter-spacing:-.03em;line-height:1;display:flex;align-items:center;justify-content:space-between}
.est-card.texgen .tg-logo:after{content:"";width:12px;height:12px;background:#FF2A1F}
.est-card.texgen img{width:100%;display:block;border:1px solid #2a2a2a}
.est-card.texgen h3{font-family:'IBM Plex Mono',monospace;font-size:21px;font-weight:700;line-height:1.2;letter-spacing:-.02em;text-transform:lowercase}
.est-card.texgen small{opacity:1;color:#8c8c88}
.est-card.texgen p{font-size:13px;line-height:1.5}
.est-card.texgen .tg-probar{all:unset;box-sizing:border-box;cursor:pointer;display:block;position:relative;width:100%}
.est-card.texgen .tg-probar img{aspect-ratio:16/9;object-fit:cover;box-sizing:border-box}
.est-card.texgen .tg-probar span{position:absolute;left:10px;bottom:10px;padding:9px 13px;background:#FF2A1F;color:#0a0a0a;font-weight:700;font-size:14px}
.est-card.texgen .tg-probar:hover span{background:#EDEAE3}
.est-card.texgen .tg-probar:focus-visible{outline:2px solid #EDEAE3;outline-offset:3px}
.est-card.texgen .ver{background:#FF2A1F;color:#0a0a0a;font-weight:700}
.est-card.texgen .feat li:before{background:#FF2A1F}
.est-card.texgen .specs dt{color:#4AEDD9;opacity:1}
.est-card.texgen .meta{border-top:1px solid #2a2a2a}
.est-card.texgen .buy{background:#EDEAE3;color:#0a0a0a;padding:15px 16px;font-size:15px;font-weight:700;letter-spacing:0;text-transform:none}
.est-card.texgen .buy.soon{background:transparent;color:#EDEAE3;border:1px solid #4a4a4a}
`;
