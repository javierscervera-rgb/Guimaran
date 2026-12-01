// Unidad Pastoral de Guimarán — cabecera, menú y desplegable de iglesias

(function () {
  var root = document.documentElement;
  var header = document.querySelector(".site-header");

  // ---------- Cabecera: fondo verde al hacer scroll ----------
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---------- Portada: el título sube suavemente cuando aparecen los botones ----------
  // avisos.js muestra los botones (display: flex) cuando sabe si hay avisos. En vez de
  // aparecer de golpe, el bloque crece desde altura cero y el título, que está centrado,
  // se desliza hacia arriba. Los botones salen en el mismo momento que antes.
  var botones = document.getElementById("contenedorBotones");
  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (botones && botones.animate && "MutationObserver" in window && !sinMovimiento) {
    var visibles = getComputedStyle(botones).display !== "none";
    new MutationObserver(function () {
      var ahora = getComputedStyle(botones).display !== "none";
      if (ahora && !visibles) {
        var alto = botones.offsetHeight;
        var margen = getComputedStyle(botones).marginTop;
        var hueco = parseFloat(getComputedStyle(botones.parentNode).rowGap) || 0;
        botones.animate([
          { height: "0px", minHeight: "0px", marginTop: -hueco + "px", overflow: "hidden" },
          { height: alto + "px", minHeight: "0px", marginTop: margen, overflow: "hidden" }
        ], { duration: 900, easing: "cubic-bezier(.45, 0, .2, 1)" });
      }
      visibles = ahora;
    }).observe(botones, { attributes: true, attributeFilter: ["style"] });
  }

  // ---------- Menú en móvil ----------
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  function cerrarMenu() {
    root.classList.remove("menu-abierto");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var abierto = root.classList.toggle("menu-abierto");
      toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
  }

  // ---------- Desplegable "Iglesias" ----------
  var subs = [].slice.call(document.querySelectorAll(".nav .has-sub"));
  function cerrarSubs(excepto) {
    subs.forEach(function (li) {
      if (li === excepto) return;
      li.classList.remove("is-open");
      li.querySelector("button").setAttribute("aria-expanded", "false");
    });
  }
  var hoverable = window.matchMedia("(hover: hover) and (min-width: 881px)");
  subs.forEach(function (li) {
    var btn = li.querySelector("button");
    var timer;
    var abiertoPorRaton = 0;
    btn.addEventListener("click", function () {
      // Si el ratón acaba de abrirlo al pasar por encima, el clic no lo cierra
      var abierto = Date.now() - abiertoPorRaton < 500 ? true : !li.classList.contains("is-open");
      li.classList.toggle("is-open", abierto);
      btn.setAttribute("aria-expanded", abierto ? "true" : "false");
      cerrarSubs(li);
    });
    li.addEventListener("mouseenter", function () {
      if (!hoverable.matches) return;
      clearTimeout(timer);
      if (!li.classList.contains("is-open")) abiertoPorRaton = Date.now();
      li.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    });
    li.addEventListener("mouseleave", function () {
      if (!hoverable.matches) return;
      timer = setTimeout(function () {
        li.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }, 200);
    });
    li.addEventListener("focusout", function (e) {
      if (!li.contains(e.relatedTarget) && hoverable.matches) {
        li.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-sub")) cerrarSubs();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var abierto = subs.filter(function (li) { return li.classList.contains("is-open"); })[0];
    cerrarSubs();
    if (abierto) abierto.querySelector("button").focus();
    else if (root.classList.contains("menu-abierto")) { cerrarMenu(); toggle.focus(); }
  });
})();
