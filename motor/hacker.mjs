// Truco escondido: dentro de la computadora, ↑ ↑ ↓ ← → ← → A B (también vale el clásico ↑ ↑ ↓ ↓ ← → ← → B A).
// Suena un "level up" y el monitor de adentro (no la página) se daña, se pone verde, se apaga y prende en azul con un código de descuento.
// El descuento vive en Polar (Catalog → Discounts): si se cambia allá, hay que cambiar CODIGO aquí.
const CODIGO = 'estudiohacker', TITULO = 'congrats, u hacked us', OFERTA = '10% off:';
const TRUCOS = ['ArrowUp ArrowUp ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight a b', 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'];
const T = { es: { copiar: 'copiar código', copiado: 'copiado ✓', salir: 'salir [esc]' }, en: { copiar: 'copy code', copiado: 'copied ✓', salir: 'exit [esc]' } };
const VERDE = '#3dff7a', AZUL = '#0a1cff';
const DANO = 1.7, SOLIDO = 2.15, APAGADO = 2.55, PRENDE = 3.15, LISTO = 3.45; // segundos

const enCompu = () => !!document.querySelector('.est-views.on button:nth-child(3).sel') && !document.querySelector('dialog[open]');
let teclas = [];
addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!enCompu()) { teclas = []; return; }
  teclas = [...teclas, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10);
  if (TRUCOS.some((t) => teclas.join(' ').endsWith(t))) { teclas = []; hackear(); }
});

// Baja el beat, toca los efectos y regresa la función que devuelve el volumen. Si el visitante apagó el sonido, no suena nada.
function sonar(quieto) {
  const A = window.__est?.A, c = A?.ctx;
  if (!c || c.state !== 'running' || A.master.gain.value < 0.01) return () => {};
  const t0 = c.currentTime + 0.03, volumen = A.master.gain.value, sal = c.createGain();
  sal.gain.value = 0.5; sal.connect(c.destination);
  A.master.gain.cancelScheduledValues(t0); A.master.gain.setTargetAtTime(quieto ? volumen * 0.3 : 0.0001, t0, 0.06);
  const nota = (f, t, d, v = 0.16, tipo = 'square', f2) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t0 + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + d);
    g.gain.setValueAtTime(0.0001, t0 + t); g.gain.linearRampToValueAtTime(v, t0 + t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + d);
    o.connect(g).connect(sal); o.start(t0 + t); o.stop(t0 + t + d + 0.02);
  };
  [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => { nota(f, i * 0.075, 0.13); nota(f / 2, i * 0.075, 0.1, 0.07, 'triangle'); });
  [1046.5, 1318.5, 1568, 2093].forEach((f) => nota(f, 0.45, 0.6, 0.07));
  if (!quieto) {
    const b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate), d = b.getChannelData(0); // ruido digital a pedazos
    for (let i = 0, v = 0; i < d.length; i++) {
      if (i % 14 === 0) v = Math.random() * 2 - 1;
      d[i] = Math.sin(Math.floor((i / d.length) * 26) * 91.7) > 0.1 ? v * 0.16 * (i / d.length) : 0;
    }
    const r = c.createBufferSource(); r.buffer = b; r.connect(sal); r.start(t0 + DANO - 0.75);
    nota(1400, SOLIDO, APAGADO - SOLIDO, 0.2, 'sawtooth', 40);           // se apaga
    nota(55, PRENDE, 0.7, 0.3, 'sine'); nota(180, PRENDE, 0.3, 0.08, 'square', 1760); // prende
    [1046.5, 1568, 2093].forEach((f, i) => nota(f, LISTO + 1.05 + i * 0.07, 0.28, 0.1));
  }
  return () => {
    // si mientras tanto cambió el botón de sonido, manda el botón
    const mudo = !document.querySelector('.est-eq.go') && !!document.querySelector('.est-pill') && A.playing;
    sal.gain.setTargetAtTime(0, c.currentTime, 0.03);
    A.master.gain.cancelScheduledValues(c.currentTime); A.master.gain.setTargetAtTime(mudo ? 0.0001 : volumen, c.currentTime, 0.25);
  };
}

let h = null; // el truco que está corriendo
const alzar = (n) => Math.floor(Math.random() * n);
const aviso = Object.assign(document.createElement('p'), { className: 'hk-voz' }); // lo mismo, para lectores de pantalla
aviso.setAttribute('role', 'status'); document.body.append(aviso);
document.head.append(Object.assign(document.createElement('style'), { textContent: '.hk-voz{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}' }));

export function hackear() {
  if (h) return;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; // sin parpadeos para quien pidió menos movimiento
  h = { quieto, inicio: performance.now(), regresar: sonar(quieto), foto: null, cuadro: -1, copiado: 0, dano: null };
  aviso.textContent = `${TITULO}. ${OFERTA} ${CODIGO}`;
  const este = h; // ya con el código en pantalla, regresa el beat
  setTimeout(() => { if (h === este) { este.regresar(); este.regresar = () => {}; } }, quieto ? 1500 : 5600);
}
function salir() { h?.regresar(); h = null; aviso.textContent = ''; }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && h) salir(); });

// El estudio dibuja el monitor en un lienzo de 1280 × 746; esto pinta encima mientras dure el truco.
const W = 1280, H = 746;
const letra = (g, t, px, peso = 500) => { g.font = `${peso} ${px}px 'IBM Plex Mono', monospace`; return g.measureText(t).width; };
const lineas = (g) => { g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2); };

function danar(g, foto, k) { // k: 0 → 1, qué tan dañada está
  const e = foto.width / W;
  g.drawImage(foto, 0, 0, W, H);
  for (let i = 0; i < 6 + k * 30; i++) { // rebanadas corridas
    const y = alzar(H - 90), a = 6 + alzar(20 + k * 60), dx = (Math.random() - 0.5) * W * (0.05 + k * 0.45);
    g.drawImage(foto, 0, y * e, foto.width, a * e, dx, y, W, a);
  }
  for (let i = 0; i < k * 60; i++) { // bloques y letras sueltas
    g.fillStyle = Math.random() < 0.75 ? VERDE : ['#ff2e9a', '#000', '#0a1cff'][alzar(3)];
    if (i % 3) g.fillRect(alzar(W / 20) * 20, alzar(H / 14) * 14, 20 * (1 + alzar(9)), 14);
    else { letra(g, '', 26, 700); g.fillStyle = '#000'; g.fillText(Math.random().toString(16).slice(2, 12), alzar(W), alzar(H)); }
  }
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, k * 1.3); g.fillStyle = VERDE; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = k ** 3 * 0.8; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  lineas(g);
}

function azul(g, t) {
  const L = T[document.querySelector('.est')?.lang === 'es' ? 'es' : 'en'], abre = h.quieto ? 1 : Math.min(1, (t - PRENDE) / (LISTO - PRENDE)), alto = H * abre ** 0.6;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.fillStyle = AZUL; g.fillRect(0, (H - alto) / 2, W, alto);
  if (abre < 1) return;
  const n = h.quieto ? TITULO.length : Math.min(TITULO.length, Math.floor((t - LISTO) * 22)), x = 80;
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#fff';
  const px = 84, ancho = letra(g, TITULO.slice(0, n), px, 700);
  g.fillText(TITULO.slice(0, n), x, 320);
  if (h.quieto || Math.floor(t * 1.8) % 2 === 0) g.fillRect(x + ancho + 6, 320 - px * 0.72, 40, px * 0.86);
  if (n === TITULO.length) {
    const a = letra(g, `${OFERTA} `, 46); g.fillText(OFERTA, x, 430);
    const b = letra(g, CODIGO, 46, 700); g.fillRect(x + a, 382, b + 36, 66); g.fillStyle = AZUL; g.fillText(CODIGO, x + a + 18, 430);
    g.fillStyle = '#fff'; letra(g, '', 26); g.fillText(performance.now() < h.copiado ? L.copiado : L.copiar, x, 540);
    const s = letra(g, L.salir, 26); g.fillText(L.salir, W - x - s, 540);
    h.listo = true;
  }
  lineas(g);
}

globalThis.__hack = {
  pintar(g, lienzo) {
    if (!h) return;
    if (!enCompu()) return salir(); // se fue a otra parte del estudio
    if (!h.foto) { h.foto = document.createElement('canvas'); h.foto.width = lienzo.width; h.foto.height = lienzo.height; h.foto.getContext('2d').drawImage(lienzo, 0, 0); }
    const t = h.quieto ? LISTO : (performance.now() - h.inicio) / 1000;
    g.save();
    if (t < DANO) { // cambia 12 veces por segundo; entre un cambio y otro repite el mismo dibujo
      const n = Math.floor(t * 12);
      if (n !== h.cuadro || !h.dano) {
        h.cuadro = n; danar(g, h.foto, t / DANO);
        h.dano ||= Object.assign(document.createElement('canvas'), { width: lienzo.width, height: lienzo.height });
        h.dano.getContext('2d').drawImage(lienzo, 0, 0);
      } else g.drawImage(h.dano, 0, 0, W, H);
    } else if (t < SOLIDO) { g.fillStyle = VERDE; g.fillRect(0, 0, W, H); lineas(g); }
    else if (t < PRENDE) { // como tele vieja: se hace línea, luego punto
      const p = Math.min(1, (t - SOLIDO) / (APAGADO - SOLIDO)), alto = Math.max(5, H * (1 - Math.min(1, p * 1.8)) ** 3), ancho = p < 0.55 ? W : W * (1 - (p - 0.55) / 0.45) ** 2;
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (p < 1) { g.fillStyle = p < 0.4 ? VERDE : '#eafff1'; g.fillRect((W - ancho) / 2, (H - alto) / 2, ancho, alto); }
    } else azul(g, t);
    g.restore();
  },
  // Un clic en el monitor: abajo a la derecha sale; en cualquier otro lado copia el código.
  clic(x, y) {
    if (!h) return false;
    if (h.listo && x > 940 && y > 490) salir();
    else if (h.listo) navigator.clipboard?.writeText(CODIGO).then(() => { if (h) h.copiado = performance.now() + 1800; }).catch(() => {});
    return true;
  },
  texto: () => h && (h.listo ? CODIGO : '...'),
};
