# estudioaudio.com

Estudio 3D interactivo: beats y plugins.

- **Para cambiar textos, beats, plugins o precios:** edita `contenido.js`.
- Los audios, el modelo 3D y las imágenes están en `assets/`.
- El rack de la izquierda y la ficha de TexGen están en `motor/rack.mjs` (se puede editar).
- La versión de celular (menú fijo, panel de plugins, lista de beats, puntos) está en `motor/movil.mjs` (se puede editar). Aplica hasta 700 px de ancho.
- El resto de `motor/` es código compilado del estudio (React + three.js). No se edita a mano.
- Para verlo en tu compu: `python3 -m http.server 8137` dentro de la carpeta y abre http://localhost:8137
- Para publicar: `./publicar.sh "qué cambió"` (sube a `main` y hace que nadie vea archivos viejos). En ~1 minuto está en línea. No borres el archivo `CNAME`.
