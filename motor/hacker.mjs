// Truco escondido: dentro de la computadora, ↑ ↑ ↓ ← → ← → A B (también vale el clásico ↑ ↑ ↓ ↓ ← → ← → B A).
// Suena un "level up", la pantalla se daña, se pone verde, se apaga y prende en azul con un código de descuento.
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

export function hackear() {
  if (document.querySelector('.hk')) return;
  const idioma = document.querySelector('.est')?.lang === 'es' ? 'es' : 'en', L = T[idioma];
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; // sin parpadeos para quien pidió menos movimiento
  const dlg = document.createElement('dialog');
  dlg.className = 'hk'; dlg.setAttribute('aria-label', TITULO);
  dlg.innerHTML = `<canvas></canvas><div class="hk-azul"><p class="hk-t" aria-label="${TITULO}"></p>
    <div class="hk-o"><p>${OFERTA} <code>${CODIGO}</code></p><p class="hk-b"><button type="button">${L.copiar}</button><button type="button">${L.salir}</button></p></div></div>`;
  const lienzo = dlg.querySelector('canvas'), g = lienzo.getContext('2d'), azul = dlg.querySelector('.hk-azul'), titulo = dlg.querySelector('.hk-t');
  const [copiar, salir] = dlg.querySelectorAll('button');
  copiar.onclick = async () => {
    try { await navigator.clipboard.writeText(CODIGO); copiar.textContent = L.copiado; setTimeout(() => { copiar.textContent = L.copiar; }, 1800); }
    catch { getSelection().selectAllChildren(dlg.querySelector('code')); }
  };
  salir.onclick = () => dlg.close();
  document.body.append(dlg); dlg.showModal();

  const W = lienzo.width = Math.min(1600, innerWidth), H = lienzo.height = Math.round(W * innerHeight / innerWidth);
  const foto = document.createElement('canvas'); foto.width = W; foto.height = H;
  const f = foto.getContext('2d');
  const regresar = sonar(quieto);
  let raf = 0, inicio = 0, cuadro = -1, letras = -1;
  dlg.onclose = () => { cancelAnimationFrame(raf); regresar(); dlg.remove(); };

  const alzar = (n) => Math.floor(Math.random() * n);
  function danar(k) { // k: 0 → 1, qué tan dañada está
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(foto, 0, 0);
    for (let i = 0; i < 6 + k * 34; i++) { // rebanadas corridas
      const y = alzar(H), h = 3 + alzar(H * (0.02 + k * 0.07)), dx = (Math.random() - 0.5) * W * (0.04 + k * 0.4);
      g.drawImage(foto, 0, y, W, h, dx, y, W, h);
    }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + k * 0.25; // colores separados
    g.drawImage(foto, 6 + k * 26, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < k * 60; i++) { // bloques y letras sueltas
      g.fillStyle = Math.random() < 0.8 ? VERDE : ['#ff2e9a', '#000', '#edeae3'][alzar(3)];
      if (i % 3) g.fillRect(alzar(W / 16) * 16, alzar(H / 10) * 10, 16 * (1 + alzar(9)), 10);
      else { g.font = "700 18px 'IBM Plex Mono',monospace"; g.fillText(Math.random().toString(16).slice(2, 12), alzar(W), alzar(H)); }
    }
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.fillStyle = VERDE; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = k * k * 0.75; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.18; g.fillStyle = '#000'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5);
    g.globalAlpha = 1;
  }

  function paso(ahora) {
    if (!inicio) { // este cuadro va justo después del que pinta el estudio, por eso todavía se puede copiar su imagen
      inicio = ahora; f.fillStyle = '#000'; f.fillRect(0, 0, W, H);
      try { const e = document.querySelector('.est canvas'); if (e) f.drawImage(e, 0, 0, W, H); } catch {}
    }
    const t = (ahora - inicio) / 1000 + (quieto ? LISTO : 0);
    if (t < DANO) { const n = Math.floor(t * 14); if (n !== cuadro) { cuadro = n; danar(Math.min(1, t / DANO)); } }
    else if (t < SOLIDO) { g.fillStyle = VERDE; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5); }
    else if (t < PRENDE) { // como tele vieja: se hace línea, luego punto
      const p = Math.min(1, (t - SOLIDO) / (APAGADO - SOLIDO)), alto = Math.max(3, H * (1 - Math.min(1, p * 1.8)) ** 3), ancho = p < 0.55 ? W : W * (1 - (p - 0.55) / 0.45) ** 2;
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (p < 1) { g.fillStyle = p < 0.4 ? VERDE : '#eafff1'; g.fillRect((W - ancho) / 2, (H - alto) / 2, ancho, alto); }
    } else {
      azul.classList.add('on');
      const n = Math.min(TITULO.length, Math.max(0, Math.floor((t - LISTO) * 22)));
      if (n !== letras) { letras = n; titulo.textContent = TITULO.slice(0, quieto ? undefined : n); }
      if (n >= TITULO.length || quieto) { azul.classList.add('listo'); copiar.focus({ preventScroll: true }); return; }
    }
    raf = requestAnimationFrame(paso);
  }
  raf = requestAnimationFrame(paso);
}

document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hk{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:#000;color:#fff;cursor:none}
.hk::backdrop{background:#000}
.hk:has(.listo){cursor:auto}
.hk canvas{position:absolute;inset:0;width:100%;height:100%}
.hk-azul{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(20px,4vh,44px);padding:clamp(22px,8vw,140px);visibility:hidden;background:${AZUL};font-family:'IBM Plex Mono',monospace}
.hk-azul.on{visibility:visible;animation:hkon .3s cubic-bezier(.2,.8,.2,1)}
@keyframes hkon{from{clip-path:inset(49.8% 0);filter:brightness(3)}to{clip-path:inset(0);filter:none}}
.hk-azul:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.14) 0 1px,transparent 1px 4px)}
.hk p{margin:0}
.hk-t{min-height:1.1em;font-size:clamp(34px,6.6vw,104px);font-weight:700;line-height:1.05;letter-spacing:-.05em}
.hk-t:after{content:'█';margin-left:.08em;animation:hkcur 1.1s steps(1) infinite}
@keyframes hkcur{50%{opacity:0}}
.hk-o{visibility:hidden;font-size:clamp(17px,2.1vw,32px)}
.listo .hk-o{visibility:visible}
.hk code{font:inherit;font-weight:700;padding:.12em .4em;background:#fff;color:${AZUL};user-select:all}
.hk-b{display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:clamp(24px,4vh,40px)!important}
.hk button{font:500 15px 'IBM Plex Mono',monospace;color:#fff;background:none;border:0;padding:8px 0;cursor:pointer;text-decoration:underline;text-underline-offset:5px}
.hk button:hover{background:#fff;color:${AZUL}}.hk :focus-visible{outline:2px solid #fff;outline-offset:5px}
@media (prefers-reduced-motion:reduce){.hk-azul.on,.hk-t:after{animation:none}}
` }));
