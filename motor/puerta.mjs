// Entrada al dashboard: en la portada, antes de "Entrar al estudio", se escribe dashboard y Enter.
// Solo abre la página de inicio de sesión; lo que protege los datos es la contraseña.
import { CONTENIDO } from '../contenido.js';

let letras = '';
addEventListener('keydown', (e) => {
  const portada = document.querySelector('.est-gate:not(.off)') && !document.querySelector('dialog[open]') && !e.target.closest?.('input, textarea');
  if (!portada || e.metaKey || e.ctrlKey || e.altKey) { letras = ''; return; }
  if (e.key === 'Enter' && letras.endsWith('dashboard')) {
    e.preventDefault(); e.stopImmediatePropagation(); // que no se pique "Entrar al estudio"
    letras = ''; location.href = `${CONTENIDO.cuenta.servidor}/tablero`;
  } else if (e.key === 'Backspace') letras = letras.slice(0, -1);
  else if (e.key.length === 1) letras = (letras + e.key.toLowerCase()).slice(-20);
  else if (e.key !== 'Shift' && e.key !== 'CapsLock') letras = '';
}, true);
