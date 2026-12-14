# InfoPhilo

Convocatorias de filosofía, cada lunes: call for papers, dossiers, congresos, becas y financiamiento,
con prioridad para la fenomenología. Sitio: <https://jpviola.github.io/InfoPhilo/>

El sitio se actualiza solo: cada lunes un programa (el monitor de convocatorias, en la compu del autor)
reemplaza los datos de `_data/` y publica un **boletín semanal** en `_posts/`. Las notas las escribe el autor.

## Escribir una nota (desde github.com, sin programar)

1. **Subir la foto** (opcional): entrá a la carpeta `assets/img/`, tocá *Add file → Upload files* y subí la imagen
   (JPG o PNG; ideal 1200×630 px, menos de 1 MB). Usá un nombre sin espacios ni tildes, por ejemplo `husserl-archivo.jpg`.
2. **Crear la nota**: entrá a la carpeta `_posts/`, tocá *Add file → Create new file* y llamala
   `AAAA-MM-DD-titulo-corto.md` (por ejemplo `2027-01-10-congreso-clafen.md`).
3. **Pegá este encabezado** y escribí el texto debajo:

   ```markdown
   ---
   title: El título de la nota
   categoria: nota
   description: Una o dos líneas que aparecen en la tapa y al compartir en redes.
   image: /assets/img/husserl-archivo.jpg
   image_alt: Descripción breve de la foto
   image_credito: Foto: Nombre del autor (licencia)
   destacada: true
   ---
   El texto de la nota. **Negrita**, *cursiva*, [enlaces](https://ejemplo.org) y listas funcionan como en cualquier Markdown.
   ```

   - `destacada: true` la pone en la tapa (gana la destacada más reciente). Sacala para que no vaya a la tapa.
   - Sin `image`, se usa la imagen de InfoPhilo, también al compartir en redes.
4. Tocá *Commit changes*. En uno o dos minutos la nota está publicada.

## Qué escribe el monitor (no lo edites a mano)

- `_data/convocatorias.json` y `_data/fuentes.json`: se reemplazan cada lunes.
- `_posts/AAAA-MM-DD-boletin-semanal.md`: el boletín de cada semana.

## Vista previa local

Con Docker: `bash scripts/verificar_sitio.sh` construye el sitio en `_site/` con las mismas gemas que GitHub Pages
y verifica lo esencial.
