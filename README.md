# GLUCOSCAN — Proyecto Final

Prototipo académico de portal educativo sobre diabetes. La entrega aplica HTML5 semántico y una hoja de estilos CSS común con diseño adaptable.

## Abrir el sitio

1. Extrae el archivo ZIP.
2. Abre `index.html` en un navegador actualizado.
3. Usa el menú superior para recorrer las cinco páginas.

El sitio funciona con doble clic en `index.html`, sin servidor local ni extensiones. Necesita conexión a Internet para las fuentes, los íconos, la librería Three.js (glucómetro 3D) y las miniaturas de YouTube. Los videos de fondo van incluidos en la carpeta.

### Videos de YouTube (Error 153)

YouTube no permite el reproductor incrustado cuando la página se abre como archivo local (`file:///...`). Para verlos dentro de la página, ábrela desde un servidor local (por ejemplo `python -m http.server 5500` en la carpeta del proyecto y luego `http://localhost:5500`). Si se abre con doble clic, la página muestra una miniatura que abre el video en YouTube.

Los videos se reproducen como vista previa de 20 segundos, sin sonido, al pasar el mouse. Para que la vista previa funcione también con doble clic, guarda un clip corto en `assets/video/` y escribe su ruta en el atributo `data-clip` del video correspondiente en `diabetes.html`.

## Archivos

- `index.html`: bienvenida y accesos.
- `conocenos.html`: objetivo, equipo y redes.
- `diabetes.html`: información introductoria, video, tabla y prevención.
- `reservar.html`: solicitud de cita de demostración.
- `contacto.html`: formulario de contacto de demostración.
- `js/efectos.js` y `css/efectos.css`: efectos de aparición, paralaje, inclinación 3D y barra de progreso.
- `js/script.js`: menú, autoevaluación, formularios y videos; la sección 8 reproduce los videos de fondo (portada y banner) y muestra en la consola (F12) el motivo si alguno no se reproduce.
- `css/styles.css`: estilos compartidos y reglas adaptables.
- `assets/img/logo-glucoscan.png`: recurso visual del proyecto.

## Videos de fondo

- `assets/video/hero-prevencion.mp4`: fondo de la portada (`index.html`), video con el texto "Lucha con la diabetes".
- `assets/video/banner-diabetes.mp4`: fondo del banner de `diabetes.html` (personas haciendo ejercicio al aire libre).
- Ambos están optimizados (sin audio, bucle continuo, `autoplay muted loop playsinline`). Si no cargan, se ve la animación o la imagen de respaldo.
- Créditos: videos de stock con identificadores 6824306 y 8637180 (formato de descarga de Pexels). Completar autor y licencia según la fuente original.

## Alcance

Los dos formularios muestran validación básica nativa del navegador y son demostrativos. No existe un servicio de citas, un backend ni una base de datos conectados, y no se reservan citas. No ingreses información personal real. `js/script.js` controla el menú móvil, la autoevaluación, la validación de los formularios y el respaldo de videos. No hay integración con instituciones de salud.

- `css/interactivo.css` y `js/interactivo.js`: glucómetro 3D con simulador, arma tu plato y cuerpo interactivo.
