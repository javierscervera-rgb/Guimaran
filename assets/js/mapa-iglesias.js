// La Unidad Pastoral — vista de las iglesias en lista o en mapa.
// Los datos de cada iglesia (coordenadas, lema y foto) están en los <li> de la lista,
// así que para añadir o mover una iglesia basta con cambiar el HTML.
// El mapa usa Leaflet y OpenStreetMap; solo se cargan la primera vez que se abre "Mapa".

(function () {
  var pestanas = document.querySelector(".vistas");
  var tabLista = document.getElementById("pestana-lista");
  var tabMapa = document.getElementById("pestana-mapa");
  var vistaLista = document.getElementById("vista-lista");
  var vistaMapa = document.getElementById("vista-mapa");
  var contenedor = document.getElementById("mapa-iglesias");
  if (!pestanas || !tabLista || !tabMapa || !contenedor) return;

  var LEAFLET = "https://unpkg.com/leaflet@1.9.4/dist/";
  var mapa = null;
  var cargando = null;

  pestanas.hidden = false;

  function iglesias() {
    return [].slice.call(document.querySelectorAll(".lista-iglesias li")).map(function (li) {
      var a = li.querySelector("a");
      return {
        nombre: a.textContent.trim(),
        url: a.getAttribute("href"),
        lat: parseFloat(li.getAttribute("data-lat")),
        lng: parseFloat(li.getAttribute("data-lng")),
        lema: li.getAttribute("data-lema") || "",
        foto: li.getAttribute("data-foto") || ""
      };
    });
  }

  function cargarLeaflet() {
    if (window.L) return Promise.resolve();
    if (cargando) return cargando;
    cargando = new Promise(function (ok, error) {
      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = LEAFLET + "leaflet.css";
      css.crossOrigin = "";
      document.head.appendChild(css);
      var js = document.createElement("script");
      js.src = LEAFLET + "leaflet.js";
      js.crossOrigin = "";
      js.onload = function () { ok(); };
      js.onerror = function () { cargando = null; error(new Error("No se pudo cargar el mapa")); };
      document.head.appendChild(js);
    });
    return cargando;
  }

  function texto(t) {
    var d = document.createElement("div");
    d.textContent = t;
    return d.innerHTML;
  }

  function crearMapa() {
    var L = window.L;
    var datos = iglesias();
    mapa = L.map(contenedor, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    var icono = L.divIcon({
      className: "marcador-iglesia",
      html:
        '<svg viewBox="0 0 30 42" width="30" height="42" aria-hidden="true">' +
        '<path d="M15 1C7.3 1 1 7.2 1 14.9 1 25.4 15 41 15 41s14-15.6 14-26.1C29 7.2 22.7 1 15 1z" fill="#f5c542" stroke="#0b1b2b" stroke-width="2"/>' +
        '<path d="M15 7v12M10.5 11h9" stroke="#0b1b2b" stroke-width="2.4" stroke-linecap="round"/>' +
        "</svg>",
      iconSize: [30, 42],
      iconAnchor: [15, 41],
      popupAnchor: [0, -36],
      tooltipAnchor: [14, -24]
    });

    var limites = [];
    datos.forEach(function (ig) {
      if (isNaN(ig.lat) || isNaN(ig.lng)) return;
      limites.push([ig.lat, ig.lng]);
      var ficha =
        '<a class="ficha-mapa" href="' + ig.url + '">' +
        (ig.foto ? '<img src="' + ig.foto + '" alt="" width="240" height="160">' : "") +
        '<span class="ficha-mapa__nombre">' + texto(ig.nombre) + "</span>" +
        (ig.lema ? '<span class="ficha-mapa__lema">' + texto(ig.lema) + "</span>" : "") +
        '<span class="ficha-mapa__ir">Ver la iglesia →</span>' +
        "</a>";
      L.marker([ig.lat, ig.lng], { icon: icono, title: ig.nombre, alt: ig.nombre, riseOnHover: true })
        .bindPopup(ficha, { maxWidth: 260, minWidth: 220, className: "popup-iglesia" })
        .bindTooltip(texto(ig.nombre), { direction: "right", className: "tooltip-iglesia" })
        .addTo(mapa);
    });
    var encuadre = { padding: [36, 36] };
    mapa.fitBounds(limites, encuadre);

    // Si el tamaño del mapa cambia (giro del móvil, estilos que cargan tarde...),
    // se vuelve a encuadrar mientras el visitante no lo haya movido.
    var movido = false;
    ["pointerdown", "wheel", "keydown"].forEach(function (ev) {
      contenedor.addEventListener(ev, function () { movido = true; }, { passive: true });
    });
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        if (!contenedor.offsetHeight) return;
        mapa.invalidateSize();
        if (!movido) mapa.fitBounds(limites, encuadre);
      }).observe(contenedor);
    }
  }

  function mostrar(cual, enfocar) {
    var esMapa = cual === "mapa";
    tabLista.setAttribute("aria-selected", esMapa ? "false" : "true");
    tabMapa.setAttribute("aria-selected", esMapa ? "true" : "false");
    tabLista.tabIndex = esMapa ? -1 : 0;
    tabMapa.tabIndex = esMapa ? 0 : -1;
    vistaLista.hidden = esMapa;
    vistaMapa.hidden = !esMapa;
    if (enfocar) (esMapa ? tabMapa : tabLista).focus();
    try { history.replaceState(null, "", esMapa ? "#mapa" : location.pathname + location.search); } catch (e) {}
    if (!esMapa) return;
    if (mapa) { mapa.invalidateSize(); return; }
    contenedor.classList.add("is-cargando");
    cargarLeaflet().then(function () {
      contenedor.classList.remove("is-cargando");
      if (!mapa) crearMapa();
    }, function () {
      contenedor.classList.remove("is-cargando");
      contenedor.innerHTML = '<p class="mapa-error">No se ha podido cargar el mapa. Prueba más tarde o usa la lista.</p>';
    });
  }

  tabLista.addEventListener("click", function () { mostrar("lista"); });
  tabMapa.addEventListener("click", function () { mostrar("mapa"); });
  pestanas.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    mostrar(tabMapa.getAttribute("aria-selected") === "true" ? "lista" : "mapa", true);
  });

  if (location.hash === "#mapa") mostrar("mapa");
})();
