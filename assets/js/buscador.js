// Días restantes, ocultar lo vencido y buscador sobre los datos de la semana. Sin dependencias.
{
  const t0 = new Date();
  const hoy = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
  const dia = s => { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const faltan = s => s ? Math.round((dia(s) - hoy) / 864e5) : null;
  const txtDias = n => n === 0 ? "hoy" : n === 1 ? "mañana" : n + " días";
  const fechaHoy = document.getElementById("fecha-hoy");
  if (fechaHoy) fechaHoy.textContent = hoy.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // Marcar urgencia y ocultar lo que venció después de la última actualización
  const marcar = el => {
    const n = faltan(el.dataset.fecha);
    if (n === null) return;
    if (n < 0) { el.classList.add("oculta"); return; }
    el.classList.toggle("urg", n <= 10);
    el.classList.toggle("pronto", n > 10 && n <= 30);
    const d = el.querySelector(".dias");
    if (d) d.textContent = txtDias(n);
    const c = el.querySelector(".cierre");
    if (c && !c.dataset.listo) { c.textContent += " · " + txtDias(n); c.dataset.listo = "1"; }
  };
  document.querySelectorAll("[data-fecha]").forEach(marcar);

  const datosEl = document.getElementById("datos");
  const lista = document.getElementById("lista");
  if (datosEl && lista) {
    let datos = [];
    try { datos = JSON.parse(datosEl.textContent); } catch (e) { datos = []; }
    datos = datos.filter(c => c.fecha_limite === null || faltan(c.fecha_limite) >= 0);
    const q = document.getElementById("q"), tipo = document.getElementById("tipo"), orden = document.getElementById("orden");
    const cuenta = document.getElementById("cuenta");
    const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const url = u => /^https?:\/\//.test(u || "") ? u : "#";
    const fmt = s => dia(s).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

    const pintar = () => {
      const term = norm(q.value.trim());
      let r = datos.filter(c => (!tipo.value || c.tipo === tipo.value) &&
        (!term || norm([c.titulo, c.resumen, c.fuente, c.region, (c.temas || []).join(" ")].join(" ")).includes(term)));
      r = r.sort(orden.value === "rel"
        ? (a, b) => b.relevancia - a.relevancia
        : (a, b) => (a.fecha_limite === null) - (b.fecha_limite === null) || String(a.fecha_limite).localeCompare(String(b.fecha_limite)));
      cuenta.textContent = `${r.length} de ${datos.length} convocatorias abiertas`;
      lista.innerHTML = r.length ? r.map(c => `<article class="conv" data-fecha="${esc(c.fecha_limite || "")}">
        <h4><a href="${esc(url(c.url))}" target="_blank" rel="noopener">${esc(c.titulo)}</a></h4>
        <p class="meta"><span class="cierre">${c.fecha_limite ? "Cierra el " + fmt(c.fecha_limite) : "Sin fecha detectada"}</span> · ${esc(c.fuente)}</p>
        ${c.resumen ? `<p class="resumen">${esc(c.resumen)}</p>` : ""}</article>`).join("")
        : `<p class="vacio">Nada coincide con la búsqueda.</p>`;
      lista.querySelectorAll("[data-fecha]").forEach(marcar);
    };
    q.addEventListener("input", pintar);
    tipo.addEventListener("change", pintar);
    orden.addEventListener("change", pintar);
    pintar();
  }
}
