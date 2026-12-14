# InfoPhilo: sitio público de convocatorias de filosofía (diseño)

## Intención
Un sitio informativo semiprofesional con formato de diario o blog, en español, para difundir en redes.
Reúne convocatorias de filosofía en general (call for papers, dossiers, congresos, becas, financiamiento),
con prioridad para la fenomenología. Es semiautónomo: el monitor local (`monitor-cfps`) actualiza los
datos y publica un boletín cada lunes, y el autor agrega notas propias, fotos e imágenes.

## Objetivos
- Una tapa estilo diario: nota destacada del autor con foto, columna "Cierran pronto", secciones
  Revistas / Congresos / Becas y un buscador.
- Un "Boletín semanal" automático cada lunes, con URL propia y vista previa (Open Graph) para redes.
- Que el autor pueda publicar notas con fotos desde la web de GitHub, sin programar.
- Publicación automática: la tarea de los lunes hace `git push` y GitHub Pages construye el sitio.

## No objetivos
- Comentarios, cuentas de usuario y newsletter por correo (quedan para más adelante).
- Buscador con IA (Vane) en el sitio: Vane sigue solo en la compu del autor, como fuente del monitor.

## Antiobjetivos
- Copiar anuncios de terceros enteros: solo título, enlace, fecha límite, fuente y un resumen breve propio.
- Publicar datos privados: nada de Estado, Notas, tokens ni claves. El repo contiene solo el sitio.
- Un sitio que se rompa si el monitor no corre una semana: tiene que seguir mostrando los últimos datos.

## Restricciones
- Repo público `jpviola/InfoPhilo` (rama `main`), con GitHub Pages gratis.
- El autor no programa: las notas son Markdown con un encabezado simple, editable desde github.com.
- No hay Ruby en la compu: la vista previa local se hace con Docker y la publicación la construye GitHub.

## Enfoques considerados
1. **Jekyll en GitHub Pages (elegido).** Es el sistema de blog que GitHub Pages trae incorporado: entradas
   en `_posts/`, imágenes en `assets/`, datos en `_data/`. El monitor escribe un JSON y un boletín en
   Markdown y hace push. No hace falta paso de construcción propio.
2. **HTML estático generado por Python.** Es simple para el monitor, pero el autor tendría que tocar HTML
   para escribir notas, y no hay entradas, categorías ni feed.
3. **WordPress real.** Requiere hosting pago y mantenimiento, y el monitor tendría que publicar por API.

## Diseño
- **Datos:** `monitor-cfps` exporta `_data/convocatorias.json` (abiertas, sin campos privados ni descartadas)
  y `_data/fuentes.json` en el clon local de InfoPhilo.
- **Boletín:** cada corrida completa genera `_posts/AAAA-MM-DD-boletin-semanal.md` con lo nuevo de la semana
  y los próximos cierres. Si ya existe uno de esa fecha, lo reescribe.
- **Publicación:** `correr.bat` hace commit y push solo de `_data/` y `_posts/*-boletin-semanal.md`.
  Reemplaza a `publicar.py` y a la página de claude.ai.
- **Prioridad para la fenomenología:** se ordena por relevancia (los temas fenomenológicos pesan más). Los
  temas generales de filosofía se agregan en `config.yaml` con peso menor, y las fuentes generales
  (PhilEvents, Daily Nous, becas) dejan de exigir temas fenomenológicos.
- **Notas del autor:** entradas con `categoria: nota`, imagen destacada opcional y `destacada: true` para
  ir a la tapa. Hay una plantilla de ejemplo y un instructivo en el README.
- **Redes:** cada página tiene etiquetas Open Graph y Twitter con imagen (la de la nota o una imagen por
  defecto del sitio), además de un feed RSS.

## Lo que queda a criterio del constructor
- Tipografía y paleta de diario. Detalles de maquetación y del buscador (en el navegador, sobre el JSON).
- Cómo se nombran los archivos de plantilla de Jekyll.
