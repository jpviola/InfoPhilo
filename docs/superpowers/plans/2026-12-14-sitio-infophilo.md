# Sitio InfoPhilo: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** un sitio Jekyll con formato de diario en `jpviola/InfoPhilo`, alimentado cada lunes por `monitor-cfps`.

**Arquitectura:** el sitio (este repo) solo tiene plantillas, notas del autor y datos. El monitor (`../monitor-cfps`,
fuera de este repo) escribe `_data/*.json` y un boletín en `_posts/`, hace commit de esas rutas y push. GitHub Pages
construye Jekyll.

**Stack:** Jekyll con lo que trae GitHub Pages (plugins `jekyll-feed`, `jekyll-seo-tag`), JS sin dependencias
para el buscador, Python 3.12 y pytest en el monitor, Docker (`jekyll/jekyll:4`) para la vista previa local.

**Spec:** `docs/superpowers/specs/2026-12-14-sitio-infophilo-design.md`

## Restricciones globales
- Español en todo el texto visible. Nombre del sitio: "InfoPhilo".
- Nunca se exportan `estado`, `notas` ni `id` internos, ni registros con estado `descartada`, ni vencidos.
- De cada convocatoria solo se publica: título, URL, tipo, fecha límite, fuente, región, temas y resumen (≤ 300 caracteres).
- Solo se hace commit de `_data/convocatorias.json`, `_data/fuentes.json` y `_posts/*-boletin-semanal.md`.
- Una corrida con `--solo` no exporta ni publica nada.

## Foco de revisión
1. Títulos con comillas, dos puntos, `#`, `[` o `|` → el front matter del boletín sigue siendo YAML válido y el Markdown no se rompe (tarea 2).
2. Semana sin convocatorias nuevas → igual se publica un boletín con "Esta semana no aparecieron convocatorias nuevas" y los próximos cierres (tarea 2).
3. Sin red o push rechazado → la corrida del monitor termina bien, el error queda en el registro y el commit local sale con el próximo push (tarea 3).
4. Nota del autor sin imagen → la tapa y la vista previa en redes usan `assets/img/portada.jpg` (tarea 1).
5. Repo con cambios del autor sin commitear → el monitor no los incluye ni los pisa (tarea 3).

---

### Tarea 1: Esqueleto del sitio Jekyll con formato de diario

**Archivos (en InfoPhilo):**
- Crear: `_config.yml`, `Gemfile`, `index.html`, `boletines.html`, `notas.html`, `acerca.md`
- Crear: `_layouts/default.html`, `_layouts/post.html`, `_includes/convocatoria.html`, `_includes/cierres.html`
- Crear: `assets/css/main.css`, `assets/js/buscador.js`, `assets/img/portada.jpg` (imagen por defecto, 1200×630)
- Crear: `_data/convocatorias.json`, `_data/fuentes.json` (datos de muestra hasta la primera exportación)
- Crear: `_posts/2026-12-14-bienvenida.md` (nota de ejemplo, `categoria: nota`, `destacada: true`)
- Modificar: `README.md` (cómo escribir una nota con foto desde github.com)
- Prueba: `scripts/verificar_sitio.sh`

**Interfaces:**
- Produce el formato de `_data/convocatorias.json`: lista de `{titulo, url, tipo, fecha_limite (AAAA-MM-DD|null), fuente, region, temas: [str], resumen, nueva: bool, relevancia: number}`.
- Produce el formato de `_data/fuentes.json`: `{actualizado: "AAAA-MM-DD", total: int, ok: int}`.
- Front matter de una nota: `title`, `categoria: nota`, `imagen` (opcional, ruta en `assets/img/`), `destacada` (opcional), `resumen`.
- Front matter de un boletín: `title`, `categoria: boletin`, `resumen`.

- [ ] **Paso 1: escribir `scripts/verificar_sitio.sh`**: construye con `docker run --rm -v "$PWD:/srv/jekyll" jekyll/jekyll:4 jekyll build`
  y verifica con grep que `_site/index.html` contenga "InfoPhilo", "Cierran pronto", el título de la nota destacada
  y `og:image`; que `_site/feed.xml` exista; y que la página de la nota sin `imagen` tenga `og:image` apuntando a `portada.jpg`.
- [ ] **Paso 2: correrlo y confirmar que falla** (no hay `_config.yml`).
- [ ] **Paso 3: escribir el sitio.** Tapa: cabecera tipo diario (nombre, fecha, menú: Tapa, Boletines, Notas, Acerca),
  nota destacada con foto a la izquierda y `cierres.html` (8 próximas con días restantes) a la derecha; debajo tres
  columnas: Revistas y dossiers, Congresos, Becas y financiamiento; debajo, buscador y lista completa. El buscador
  filtra el JSON en el navegador, con la búsqueda sin tildes. `default.html` incluye `{% seo %}` y `{% feed_meta %}`.
  La imagen por defecto se define en `_config.yml` (`defaults` → `image`).
- [ ] **Paso 4: correr `scripts/verificar_sitio.sh` y confirmar que pasa.**
- [ ] **Paso 5: commit** de todos los archivos de la tarea.

### Tarea 2: Exportar datos y boletín desde el monitor

**Archivos (en monitor-cfps):**
- Crear: `sitio.py`; prueba: `tests/test_sitio.py`
- Modificar: `monitor.py` (llamar a `sitio.exportar` después de la planilla si no hay `--solo` y `sitio.repo` existe)
- Modificar: `config.yaml` (sección `sitio: {repo: "../InfoPhilo", publicar: true}`)
- Borrar: `pagina.py`, `pagina_plantilla.html`, `publicar.py`, la sección `pagina` de `config.yaml` y su texto en el README

**Interfaces:**
- Consume: `todos: dict[str, dict]` y `log: list[dict]` tal como los arma `Monitor.correr` (claves de `planilla.COLUMNAS`).
- Produce: `exportar(repo: Path, todos: dict[str, dict], log: list[dict], hoy: date, nuevos_ids: set[str]) -> list[Path]`,
  que devuelve las rutas escritas (los dos JSON y el boletín).

- [ ] **Paso 1: escribir las pruebas que fallan** en `tests/test_sitio.py`:
  - `test_no_exporta_privados_descartadas_ni_vencidas`: con registros `descartada`, vencido y uno con `notas`, el JSON no tiene esos dos registros ni las claves `estado`, `notas` e `id`.
  - `test_resumen_recortado`: un resumen de 500 caracteres sale con 300 como máximo.
  - `test_boletin_titulos_raros`: con el título `CFP: "Lévinas" | #otro [x]`, el front matter se parsea con `yaml.safe_load` y el título vuelve igual.
  - `test_boletin_semana_vacia`: con `nuevos_ids` vacío, el boletín contiene "Esta semana no aparecieron convocatorias nuevas" y la sección "Próximos cierres".
  - `test_boletin_se_reescribe`: dos exportaciones el mismo día dejan un solo archivo `_posts/AAAA-MM-DD-boletin-semanal.md`.
- [ ] **Paso 2: correr `pytest tests/test_sitio.py -v` y confirmar que fallan.**
- [ ] **Paso 3: implementar `sitio.py`.** El título del front matter va con `json.dumps` (que es YAML válido). En los
  enlaces Markdown se escapan `[`, `]` y `|`. El orden es por fecha límite y, a igual fecha, por relevancia.
- [ ] **Paso 4: correr toda la suite (`pytest -q tests`) y confirmar que pasa.**
- [ ] **Paso 5: commit** (el monitor no es un repo git: dejar los archivos y anotar el cambio en el README).

### Tarea 3: Publicar con git desde la tarea semanal

**Archivos (en monitor-cfps):**
- Crear: `publicar_sitio.py`; prueba: `tests/test_publicar_sitio.py`
- Modificar: `correr.bat` y `correr.sh` (después del monitor: `python publicar_sitio.py`, solo sin argumentos)

**Interfaces:**
- Consume: las rutas que produce `sitio.exportar`.
- Produce: `publicar(repo: Path, fecha: date) -> str`, que devuelve `"publicado"`, `"sin cambios"` o `"error: <detalle>"` y nunca lanza excepciones.

- [ ] **Paso 1: escribir las pruebas que fallan** con un repo temporal y un remoto `--bare`:
  - `test_publica_solo_rutas_del_monitor`: con un archivo del autor modificado sin commitear, después de `publicar` el remoto tiene el commit con los JSON y el boletín, y el archivo del autor sigue modificado y fuera del commit.
  - `test_sin_cambios`: una segunda llamada devuelve `"sin cambios"`.
  - `test_remoto_caido`: con el remoto apuntando a una ruta inexistente devuelve `"error: ..."`, el commit local queda hecho, y una llamada posterior con el remoto arreglado lo sube.
- [ ] **Paso 2: correrlas y confirmar que fallan.**
- [ ] **Paso 3: implementar.** `git add -- <rutas>`, `git commit -m "Boletín semanal AAAA-MM-DD" -- <rutas>`, después `git pull --rebase --autostash` y `git push`; los errores van al texto que se devuelve.
- [ ] **Paso 4: correr toda la suite y confirmar que pasa.**
- [ ] **Paso 5: guardar.**

### Tarea 4: Temas de filosofía general con prioridad para la fenomenología

**Archivos (en monitor-cfps):** modificar `config.yaml`; prueba: `tests/test_prioridad.py`

- [ ] **Paso 1: escribir las pruebas que fallan** con el `Analizador` y los pesos de `config.yaml`:
  - `test_fenomenologia_supera_general`: "CFP: Husserl and time" da más relevancia que "CFP: ethics of AI".
  - `test_general_entra_por_fuente_general`: un CFP de ética de PhilEvents (con su `relevancia_base`) llega a `relevancia_minima`.
  - `test_ruido_no_entra`: "becas de ingeniería" sigue quedando por debajo del mínimo.
- [ ] **Paso 2: confirmar que fallan.**
- [ ] **Paso 3: ajustar `config.yaml`.** Agregar a `temas`, con peso 1: `filosof`, `philosoph`, `ética`, `ethics`, `metafísica`, `metaphysics`, `epistemolog`, `estética`, `aesthetics`, `política`, `political philosophy`, `lógica`, `logic`, `ontolog`. Dar `relevancia_base: 2` a PhilEvents, Daily Nous y SPEP. Agregar a `vane.consultas` dos consultas generales ("call for papers philosophy journal special issue 2027", "convocatoria becas posdoctorales filosofía 2027").
- [ ] **Paso 4: correr toda la suite y confirmar que pasa.**

### Tarea 5: Activar GitHub Pages y primera publicación real

- [ ] **Paso 1:** push de `main` con las tareas 1 y 2.
- [ ] **Paso 2:** `gh api -X POST repos/jpviola/InfoPhilo/pages -f "source[branch]=main" -f "source[path]=/"` y `gh api -X PATCH repos/jpviola/InfoPhilo -f homepage=https://jpviola.github.io/InfoPhilo/`.
- [ ] **Paso 3:** correr `correr.bat` completo. Verificar que `gh api repos/jpviola/InfoPhilo/pages/builds/latest` termine en `built` y que `curl -s https://jpviola.github.io/InfoPhilo/` contenga "Cierran pronto" y el boletín de la fecha.
- [ ] **Paso 4:** revisar `salida/registro.log`: tiene que aparecer "publicado".
