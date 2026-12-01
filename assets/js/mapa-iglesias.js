// La Unidad Pastoral — vista de las iglesias en lista o en mapa.
// Los datos de cada iglesia (coordenadas, lema y foto) están en los <li> de la lista,
// así que para añadir o mover una iglesia basta con cambiar el HTML.
// El mapa usa MapLibre GL y los mapas de OpenFreeMap (datos de OpenStreetMap), sin clave.
// Solo se carga la primera vez que se abre "Mapa".

(function () {
  var pestanas = document.querySelector(".vistas");
  var tabLista = document.getElementById("pestana-lista");
  var tabMapa = document.getElementById("pestana-mapa");
  var vistaLista = document.getElementById("vista-lista");
  var vistaMapa = document.getElementById("vista-mapa");
  var contenedor = document.getElementById("mapa-iglesias");
  if (!pestanas || !tabLista || !tabMapa || !contenedor) return;

  var MAPLIBRE = "https://unpkg.com/maplibre-gl@5.24.1/dist/";
  var ESTILO = "https://tiles.openfreemap.org/styles/liberty";
  // Giro del mapa: las iglesias están en una franja que va de suroeste a nordeste.
  // Con el norte girado 26° a la derecha, la franja queda horizontal y el mar, arriba.
  var GIRO = -26;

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
    }).filter(function (ig) { return !isNaN(ig.lat) && !isNaN(ig.lng); });
  }

  function cargarMapLibre() {
    if (window.maplibregl) return Promise.resolve();
    if (cargando) return cargando;
    cargando = new Promise(function (ok, error) {
      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = MAPLIBRE + "maplibre-gl.css";
      document.head.appendChild(css);
      var js = document.createElement("script");
      js.src = MAPLIBRE + "maplibre-gl.js";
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

  // Encuadra todas las iglesias con el mapa girado, aprovechando todo el ancho
  // (MapLibre encuadra el rectángulo norte-sur, que girado ocupa mucho más).
  function encuadrar(puntos) {
    var ml = window.maplibregl;
    var t = GIRO * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t);
    var rot = puntos.map(function (p) {
      var m = ml.MercatorCoordinate.fromLngLat([p.lng, p.lat]);
      return [m.x * cos + m.y * sin, -m.x * sin + m.y * cos];
    });
    var xs = rot.map(function (p) { return p[0]; }), ys = rot.map(function (p) { return p[1]; });
    var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs);
    var miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
    var ancho = contenedor.clientWidth, alto = contenedor.clientHeight;
    var lado = ancho < 600 ? 18 : 34;   // margen a los lados
    var arriba = 52, abajo = 14;         // las chinchetas sobresalen hacia arriba
    var zoom = Math.log2(Math.min(
      (ancho - 2 * lado) / ((maxx - minx) * 512),
      (alto - arriba - abajo) / ((maxy - miny) * 512)
    ));
    var escala = 512 * Math.pow(2, zoom);
    var cx = (minx + maxx) / 2, cy = (miny + maxy) / 2 - (arriba - abajo) / 2 / escala;
    var centro = new ml.MercatorCoordinate(cx * cos - cy * sin, cx * sin + cy * cos).toLngLat();
    mapa.jumpTo({ center: centro, zoom: zoom, bearing: GIRO });
  }

  function crearMapa() {
    var ml = window.maplibregl;
    var datos = iglesias();
    mapa = new ml.Map({
      container: contenedor,
      style: ESTILO,
      bearing: GIRO,
      center: [-5.78, 43.545],
      zoom: 12,
      pitchWithRotate: false,
      cooperativeGestures: true,
      attributionControl: { compact: true },
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + rueda del ratón para acercar o alejar el mapa",
        "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + rueda del ratón para acercar o alejar el mapa",
        "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
        "NavigationControl.ZoomIn": "Acercar",
        "NavigationControl.ZoomOut": "Alejar",
        "NavigationControl.ResetBearing": "Orientar al norte"
      }
    });
    mapa.addControl(new ml.NavigationControl({ visualizePitch: false }), "top-left");

    var desplazamientos = {
      "top": [0, 0], "top-left": [0, 0], "top-right": [0, 0],
      "bottom": [0, -38], "bottom-left": [0, -38], "bottom-right": [0, -38],
      "left": [12, -20], "right": [-12, -20], "center": [0, -20]
    };
    datos.forEach(function (ig) {
      var el = document.createElement("button");
      el.type = "button";
      el.className = "marcador-iglesia";
      el.setAttribute("aria-label", ig.nombre);
      el.innerHTML =
        '<svg viewBox="0 0 30 42" aria-hidden="true">' +
        '<path d="M15 1C7.3 1 1 7.2 1 14.9 1 25.4 15 41 15 41s14-15.6 14-26.1C29 7.2 22.7 1 15 1z" fill="#f5c542" stroke="#0b1b2b" stroke-width="2"/>' +
        '<path d="M15 7v12M10.5 11h9" stroke="#0b1b2b" stroke-width="2.4" stroke-linecap="round"/>' +
        "</svg>" +
        '<span class="marcador-iglesia__nombre">' + texto(ig.nombre) + "</span>";
      var ficha =
        '<a class="ficha-mapa" href="' + ig.url + '">' +
        (ig.foto ? '<img src="' + ig.foto + '" alt="" width="240" height="160">' : "") +
        '<span class="ficha-mapa__nombre">' + texto(ig.nombre) + "</span>" +
        (ig.lema ? '<span class="ficha-mapa__lema">' + texto(ig.lema) + "</span>" : "") +
        '<span class="ficha-mapa__ir">Ver la iglesia →</span>' +
        "</a>";
      var popup = new ml.Popup({ offset: desplazamientos, maxWidth: "260px", className: "popup-iglesia" }).setHTML(ficha);
      new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([ig.lng, ig.lat]).setPopup(popup).addTo(mapa);
    });

    encuadrar(datos);

    // Si cambia el tamaño (giro del móvil, ventana...), se vuelve a encuadrar
    // mientras el visitante no haya movido el mapa.
    var movido = false;
    mapa.on("dragstart", function (e) { if (e.originalEvent) movido = true; });
    mapa.on("zoomstart", function (e) { if (e.originalEvent) movido = true; });
    mapa.on("rotatestart", function (e) { if (e.originalEvent) movido = true; });
    mapa.on("resize", function () { if (!movido) encuadrar(datos); });
  }

  function errorMapa() {
    contenedor.classList.remove("is-cargando");
    contenedor.innerHTML = '<p class="mapa-error">No se ha podido cargar el mapa. Prueba más tarde o usa la lista.</p>';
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
    if (mapa) { mapa.resize(); return; }
    contenedor.classList.add("is-cargando");
    cargarMapLibre().then(function () {
      if (mapa) return;
      try {
        crearMapa();
        mapa.once("load", function () { contenedor.classList.remove("is-cargando"); });
      } catch (e) {
        errorMapa();
      }
    }, errorMapa);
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
