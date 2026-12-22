// El rack de estudio (lado izquierdo del cuarto). Este archivo sí se puede editar a mano.
// K = clases de three.js que le pasa estudio.mjs. Todas las medidas están en metros; 1U = 4.45 cm.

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
  const perilla = std({ color: '#161616', roughness: 0.35, metalness: 0.4 });
  const marca = std({ color: '#eeeae0', roughness: 0.6, emissive: '#eeeae0', emissiveIntensity: 0.25 });
  const animados = [];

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

  // ---- piezas de panel
  let y = 0.09;
  function equipo(us, pintar, opciones = {}) {
    const alto = us * U, H = Math.round((1024 * alto) / ANCHO), c = opciones.lienzo || lienzo(1024, H);
    if (pintar) pintar(c.getContext('2d'), H);
    const map = textura(c);
    const frente = opciones.propio
      ? new K.Basic({ map, color: opciones.tono || '#d6d6d6' })
      : std({ map, roughness: opciones.rugoso ?? 0.45, metalness: opciones.metal ?? 0.25, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: opciones.luz ?? 0.07 });
    const nodo = new K.Group();
    const cuerpo = new K.Mesh(new K.Box(ANCHO, alto - 0.0018, 0.3), [chasis, chasis, chasis, chasis, frente, chasis]);
    cuerpo.castShadow = cuerpo.receiveShadow = true; nodo.add(cuerpo); nodo.position.set(0, y + alto / 2, -0.15); grupo.add(nodo);
    y += alto;
    const local = (px, py) => [(px / 1024 - 0.5) * ANCHO, (0.5 - py / H) * alto];
    for (const sx of [-0.2285, 0.2285]) for (const sy of us > 1 ? [-1, 1] : [0]) { // tornillos del rack
      const t = new K.Mesh(new K.Cyl(0.0048, 0.0048, 0.005, 14), metal); t.rotation.x = Math.PI / 2; t.position.set(sx, sy * (alto / 2 - 0.012), 0.152); nodo.add(t);
    }
    return {
      nodo, cuerpo, frente, map, c, H, local,
      perilla(px, py, radio, valor, mat = perilla) {
        const [x, yy] = local(px, py), r = (radio / 1024) * ANCHO, p = new K.Group();
        const base = new K.Mesh(new K.Cyl(r * 0.92, r, 0.016, 24), mat); base.rotation.x = Math.PI / 2; p.add(base);
        const raya = new K.Mesh(new K.Box(r * 0.16, r * 0.75, 0.002), marca), a = (0.5 - valor) * Math.PI * 1.5;
        raya.position.set(-Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5, 0.0092); raya.rotation.z = a; p.add(raya);
        p.position.set(x, yy, 0.158); nodo.add(p);
      },
      boton(px, py, w, h, color) {
        const [x, yy] = local(px, py);
        caja((w / 1024) * ANCHO, (h / 1024) * ANCHO, 0.008, std({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.15 }), x, yy, 0.154, nodo);
      },
      led(px, py, color) {
        const [x, yy] = local(px, py), l = new K.Mesh(new K.Cyl(0.0032, 0.0032, 0.004, 12), new K.Basic({ color }));
        l.rotation.x = Math.PI / 2; l.position.set(x, yy, 0.153); nodo.add(l); return l;
      },
      plano(px, py, w, h, c2) { // una ventana iluminada encima del panel
        const [x, yy] = local(px + w / 2, py + h / 2), map2 = textura(c2);
        const p = new K.Mesh(new K.Plane((w / 1024) * ANCHO, (h / 1024) * ANCHO), new K.Basic({ map: map2, color: '#cfcfcf' }));
        p.position.set(x, yy, 0.1512); nodo.add(p); return map2;
      },
    };
  }

  const fondo = (g, H, color, veta = '255,255,255') => {
    g.fillStyle = color; g.fillRect(0, 0, 1024, H);
    const r = azar(H + color.charCodeAt(2) * 31);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${veta},${r() * 0.035})`; g.fillRect(0, r() * H, 1024, 1); }
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, 40, H); g.fillRect(984, 0, 40, H);
  };
  const texto = (g, s, x, yy, tam, color, peso = 500, centro = false) => {
    g.fillStyle = color; g.font = `${peso} ${tam}px ${MONO}`; g.textAlign = centro ? 'center' : 'left'; g.fillText(s, x, yy); g.textAlign = 'left';
  };
  const escala = (g, x, yy, r, color) => {
    g.strokeStyle = color; g.lineWidth = 2;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 4), yy + Math.sin(a) * (r + 4)); g.lineTo(x + Math.cos(a) * (r + 10), yy + Math.sin(a) * (r + 10)); g.stroke(); }
  };
  const ventilacion = () => equipo(1, (g, H) => {
    fondo(g, H, '#141415');
    g.fillStyle = '#030303'; for (let x = 90; x < 930; x += 26) g.fillRect(x, 24, 13, H - 48);
  });

  // 1. regleta de corriente (2U)
  const psu = equipo(2, (g, H) => {
    fondo(g, H, '#161617');
    texto(g, 'POWER CONDITIONER', 80, 52, 24, '#d9d6d0', 700); texto(g, '8 OUTLETS · SURGE PROTECTED', 80, 82, 15, '#8a8884');
    texto(g, 'MAIN', 866, 158, 14, '#d9d6d0', 500, true);
    g.fillStyle = '#050505'; g.fillRect(470, 40, 180, 74);
    texto(g, '127 V', 560, 92, 38, '#ff5a3c', 700, true);
    for (let i = 0; i < 8; i++) texto(g, String(i + 1), 102 + i * 44, H - 26, 13, '#8a8884', 500, true);
  });
  for (let i = 0; i < 8; i++) psu.led(102 + i * 44, 128, '#35ff7a');
  psu.boton(866, 96, 54, 70, '#d8432b');

  // 2. ventilación
  ventilacion();

  // 3. patchbay (1U) con dos cables puenteados
  equipo(1, (g, H) => {
    fondo(g, H, '#202022');
    for (const [fila, yy] of [[0, 30], [1, 66]]) for (let i = 0; i < 24; i++) {
      const x = 92 + i * 36.5;
      g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(x, yy, 12, 0, 7); g.fill();
      g.strokeStyle = '#8c8a86'; g.lineWidth = 2; g.stroke();
      if (!fila && i % 4 === 0) texto(g, String(i + 1), x, 12, 10, '#77756f', 500, true);
    }
    for (const [a, b, color] of [[2, 7, '#d8432b'], [11, 18, '#2f6df0'], [15, 21, '#e0b32c']]) {
      g.strokeStyle = color; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath();
      g.moveTo(92 + a * 36.5, 30); g.quadraticCurveTo(92 + ((a + b) / 2) * 36.5, 104, 92 + b * 36.5, 66); g.stroke();
    }
  });

  // 4. compresor con dos vúmetros (2U)
  const comp = equipo(2, (g, H) => {
    fondo(g, H, '#b9b6b0', '0,0,0');
    texto(g, 'STEREO BUS COMPRESSOR', 512, H - 18, 17, '#151515', 700, true);
    [['THRESH', 402], ['RATIO', 482], ['ATTACK', 562], ['RELEASE', 642]].forEach(([n, x]) => { escala(g, x, 80, 24, '#222'); texto(g, n, x, 138, 13, '#222', 500, true); });
  }, { metal: 0.6, rugoso: 0.35, luz: 0.05 });
  [402, 482, 562, 642].forEach((x, i) => comp.perilla(x, 80, 24, [0.62, 0.3, 0.45, 0.7][i]));
  const agujas = [86, 718].map((px) => {
    const c = lienzo(220, 130), g = c.getContext('2d');
    g.fillStyle = '#f3e2ae'; g.fillRect(0, 0, 220, 130);
    g.strokeStyle = '#1c1c1c'; g.lineWidth = 2; g.beginPath(); g.arc(110, 130, 92, Math.PI * 1.25, Math.PI * 1.75); g.stroke();
    g.strokeStyle = '#c0281c'; g.lineWidth = 6; g.beginPath(); g.arc(110, 130, 92, Math.PI * 1.62, Math.PI * 1.75); g.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 1.25 + (i / 10) * Math.PI * 0.5; g.strokeStyle = i > 7 ? '#c0281c' : '#1c1c1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(110 + Math.cos(a) * 92, 130 + Math.sin(a) * 92); g.lineTo(110 + Math.cos(a) * 104, 130 + Math.sin(a) * 104); g.stroke(); }
    texto(g, 'VU', 110, 92, 22, '#1c1c1c', 700, true);
    comp.plano(px, 24, 220, 130, c);
    const [x, yy] = comp.local(px + 110, 152), eje = new K.Group(), largo = (108 / 1024) * ANCHO;
    const aguja = new K.Mesh(new K.Box(0.0012, largo, 0.001), new K.Basic({ color: '#111111' }));
    aguja.position.y = largo / 2; eje.add(aguja); eje.position.set(x, yy, 0.1525); eje.rotation.z = 0.7; comp.nodo.add(eje); return eje;
  });

  // 5. preamplificador de 4 canales (2U)
  const pre = equipo(2, (g, H) => {
    fondo(g, H, '#2b3a4a');
    for (let c = 0; c < 4; c++) {
      const x = 96 + c * 218;
      texto(g, `CH ${c + 1}`, x, 34, 15, '#e9e4da', 700);
      escala(g, x + 30, 96, 30, '#aab4bf'); escala(g, x + 112, 96, 22, '#aab4bf');
      texto(g, 'GAIN', x + 30, 160, 13, '#e9e4da', 500, true); texto(g, 'TRIM', x + 112, 160, 13, '#e9e4da', 500, true);
      texto(g, '48V', x + 156, 42, 12, '#aab4bf', 500, true);
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; if (c) { g.beginPath(); g.moveTo(x - 22, 18); g.lineTo(x - 22, H - 18); g.stroke(); }
    }
  }, { metal: 0.45 });
  const rojo = std({ color: '#a32a20', roughness: 0.35, metalness: 0.3 });
  for (let c = 0; c < 4; c++) { const x = 96 + c * 218; pre.perilla(x + 30, 96, 30, 0.35 + c * 0.13, rojo); pre.perilla(x + 112, 96, 22, 0.55 - c * 0.07, metal); pre.boton(x + 156, 62, 20, 20, '#c9c5bb'); pre.led(x + 156, 96, c % 2 ? '#3a2a26' : '#ffb347'); }

  // ---- los plugins del estudio, como equipos del rack
  function equipoPlugin(idx) {
    const p = plugins[idx];
    if (!p) return;
    const esTexGen = p.finish === 'texgen', us = p.units || 3;
    const e = equipo(us, null, esTexGen ? { lienzo: caraTexGen(), propio: true } : { lienzo: cara(p, idx, false), metal: 0.1, rugoso: 0.45, luz: 0.1 });
    e.nodo.userData = { kind: 'plugin', idx, z0: -0.15, out: 0 };
    e.cuerpo.userData = e.nodo.userData;
    golpes.push(e.cuerpo);
    unidades[idx] = { unit: e.nodo, tex: e.map, p, lit: false, face: e.frente };
  }
  // 6. SUPER EVIL DUCK   7. ventilación   8. TEXGEN
  equipoPlugin(plugins.findIndex((p) => p.finish !== 'texgen'));
  ventilacion();
  const iTex = plugins.findIndex((p) => p.finish === 'texgen');
  equipoPlugin(iTex);
  plugins.forEach((_, i) => { if (!unidades[i]) equipoPlugin(i); }); // plugins que se agreguen después

  // 9. ecualizador (2U)
  const eq = equipo(2, (g, H) => {
    fondo(g, H, '#5c1f1b');
    texto(g, 'PARAMETRIC EQ', 70, H / 2 + 8, 22, '#f2ede4', 700);
    ['LOW', 'LOW MID', 'HIGH MID', 'HIGH'].forEach((n, i) => texto(g, n, 396 + i * 152, H - 12, 13, '#f2ede4', 500, true));
    for (let i = 0; i < 8; i++) for (const yy of [50, 116]) escala(g, 358 + i * 76, yy, 20, '#e9d3b0');
  });
  for (let i = 0; i < 8; i++) { eq.perilla(358 + i * 76, 50, 20, ((i * 3) % 8) / 9 + 0.1); eq.perilla(358 + i * 76, 116, 20, ((i * 5) % 7) / 8 + 0.12, metal); }

  // 10. reverb digital con pantalla (2U)
  const fx = equipo(2, (g, H) => {
    fondo(g, H, '#121214');
    texto(g, 'DIGITAL REVERB', 70, 62, 22, '#d9d6d0', 700); texto(g, '24 BIT / 96 K', 70, 94, 14, '#8a8884');
    ['PRE', 'DECAY', 'MIX'].forEach((n, i) => { escala(g, 710 + i * 90, 82, 26, '#8a8884'); texto(g, n, 710 + i * 90, 146, 13, '#d9d6d0', 500, true); });
  });
  [0.3, 0.65, 0.45].forEach((v, i) => fx.perilla(710 + i * 90, 82, 26, v, metal));
  const lcd = lienzo(360, 120), lcdMapa = fx.plano(286, 30, 360, 120, lcd);

  // 11. puente de medidores (1U)
  const medidor = equipo(1, (g, H) => { fondo(g, H, '#171718'); texto(g, 'L', 70, 36, 18, '#d9d6d0', 700); texto(g, 'R', 70, 74, 18, '#d9d6d0', 700); });
  const barras = lienzo(840, 66), barrasMapa = medidor.plano(104, 14, 840, 66, barras);

  // 12. ventilación
  ventilacion();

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

  // ---- animación: agujas, medidores, pantalla de la reverb y TexGen
  let ultimo = 0, vu = 0;
  return {
    tick(t, nivel) {
      vu += (Math.min(1, Math.max(0, (nivel - 0.12) * 1.55)) - vu) * 0.18;
      agujas.forEach((eje, i) => { eje.rotation.z = 0.72 - vu * 1.35 + Math.sin(t * (9 + i * 3)) * 0.035 * vu; });
      if (t - ultimo < 1 / 24) return;
      ultimo = t;
      let g = barras.getContext('2d');
      g.fillStyle = '#050505'; g.fillRect(0, 0, 840, 66);
      for (let fila = 0; fila < 2; fila++) {
        const v = vu * (0.92 + Math.sin(t * (7 + fila * 4)) * 0.08);
        for (let k = 0; k < 42; k++) { g.fillStyle = k / 42 < v ? (k > 36 ? '#ff3b3b' : k > 30 ? '#ffc23c' : '#35ff7a') : '#161a17'; g.fillRect(6 + k * 19.8, 8 + fila * 30, 15, 20); }
      }
      barrasMapa.needsUpdate = true;
      g = lcd.getContext('2d');
      g.fillStyle = '#07131f'; g.fillRect(0, 0, 360, 120);
      texto(g, 'P-014  LARGE HALL', 14, 30, 19, '#8fd0ff', 700);
      texto(g, 'RT60 3.2 s   PRE 24 ms', 14, 56, 15, '#5d9cd0');
      for (let k = 0; k < 40; k++) { const h = 6 + Math.abs(Math.sin(k * 0.5 + t * 3)) * 40 * Math.exp(-k / 34) * (0.35 + vu); g.fillStyle = '#8fd0ff'; g.fillRect(14 + k * 8.4, 110 - h, 5, h); }
      lcdMapa.needsUpdate = true;
      if (iTex >= 0 && unidades[iTex]) { dibujaTexGen(t, nivel); unidades[iTex].tex.needsUpdate = true; }
    },
  };
}

// ------------------------------------------------------------------ ficha de TexGen en la tienda
export function heroTexGen(jsx, jsxs, Fragmento, P, Y) {
  return jsxs(Fragmento, {
    children: [
      jsxs('div', {
        className: 'hero',
        children: [
          jsx('div', { className: 'tg-logo', children: 'texgen' }),
          jsx('img', { src: P.gui, alt: `${P.name} opal`, loading: 'lazy' }),
          P.gui2 && jsx('img', { src: P.gui2, alt: `${P.name} ice`, loading: 'lazy' }),
        ],
      }),
      jsx('small', { children: Y(P.type) }),
      P.tagline && jsx('h3', { children: Y(P.tagline) }),
    ],
  });
}

export const cssTexGen = `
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
.est-card.texgen .ver{background:#FF2A1F;color:#0a0a0a;font-weight:700}
.est-card.texgen .feat li:before{background:#FF2A1F}
.est-card.texgen .specs dt{color:#4AEDD9;opacity:1}
.est-card.texgen .meta{border-top:1px solid #2a2a2a}
.est-card.texgen .buy{background:#EDEAE3;color:#0a0a0a}
.est-card.texgen .buy.soon{background:transparent;color:#EDEAE3;border:1px solid #4a4a4a}
`;
