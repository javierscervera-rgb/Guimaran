// Cuadro de aviso del Retiro de Alabanza (portada) y visor del programa a pantalla completa.
// Copiado tal cual del módulo HTML de la web original.

(function () {
  const ID_IMAGEN = "1vhXQTByRJznHziTGNvMcikFN7lxbkOr9";
  const URL_IMAGEN = "https://lh3.googleusercontent.com/d/" + ID_IMAGEN;

  const enlace = document.getElementById("enlacePrograma");
  const visor = document.getElementById("visorPrograma");
  const imagen = document.getElementById("visorImagen");
  const cerrar = document.getElementById("visorCerrar");

  function abrirVisor() {
    imagen.src = URL_IMAGEN;
    visor.classList.add("abierto");
    visor.setAttribute("aria-hidden", "false");
  }

  function cerrarVisor() {
    visor.classList.remove("abierto");
    visor.setAttribute("aria-hidden", "true");
  }

  enlace.addEventListener("click", function (e) {
    e.preventDefault();
    abrirVisor();
  });

  /* Si la imagen no carga, abrimos el enlace de Drive como alternativa */
  imagen.addEventListener("error", function () {
    cerrarVisor();
    window.open(enlace.href, "_blank", "noopener");
  });

  cerrar.addEventListener("click", cerrarVisor);
  visor.addEventListener("click", function (e) {
    if (e.target === visor) cerrarVisor();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && visor.classList.contains("abierto")) cerrarVisor();
  });
})();
