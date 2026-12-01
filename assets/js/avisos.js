// Ventana de avisos de la portada.
// Lee los avisos del Apps Script del "Gestor de avisos" (página /avisos/) y muestra los activos.
// Si no hay avisos activos, o al cerrar la ventana, aparecen los botones de la portada.
// Copiado tal cual del módulo HTML de la web original.

(function () {
  /* =========================================
     CONFIGURACIÓN
     ---------------------------------------
     Misma URL del Apps Script usada en el
     gestor de avisos.
  ========================================= */
  const WIDGET_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwcW6GCEq-BhCfEHkIGNzPXAwWhP87U8H4DsKa1jJrCj6OSgUb_Mi6MN793b9s26HsW/exec";

  let widgetAvisos = [];
  let widgetIndiceActual = 0;

  function widgetIniciar() {
    widgetCargarAvisos();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", widgetIniciar);
  } else {
    widgetIniciar();
  }

  async function widgetCargarAvisos() {
    try {
      const respuesta = await fetch(WIDGET_SCRIPT_URL);
      const datos = await respuesta.json();

      if (!datos.ok) {
        widgetMostrarBotones();
        return;
      }

      widgetAvisos = datos.avisos
        .map(widgetNormalizarAviso)
        .filter(widgetEstaActivo);

      if (widgetAvisos.length === 0) {
        /*
           Sin avisos activos: se muestran
           los tres botones directamente.
        */
        widgetMostrarBotones();
        return;
      }

      /*
         Hay avisos activos: se muestra
         solo la ventana de avisos. Los
         botones permanecen ocultos hasta
         que el usuario cierre la ventana.
      */
      widgetIndiceActual = 0;
      widgetMostrarAvisoActual();
      document.getElementById("widgetAvisosOverlay").classList.add("open");
    } catch (error) {
      /*
         Si falla la carga de avisos, no
         dejamos la web sin botones: se
         muestran igualmente.
      */
      console.error("No se pudieron cargar los avisos:", error);
      widgetMostrarBotones();
    }
  }

  function widgetNormalizarAviso(aviso) {
    return {
      id: String(aviso.id),
      titulo: aviso.titulo || "",
      descripcion: aviso.descripcion || "",
      tieneBoton: aviso.tieneBoton === "Sí" || aviso.tieneBoton === true,
      textoBoton: aviso.textoBoton || "",
      urlBoton: aviso.urlBoton || "",
      fechaInicio: aviso.fechaInicio || "",
      fechaCaducidad: aviso.fechaCaducidad || ""
    };
  }

  function widgetEstaActivo(aviso) {
    const hoy = new Date().toISOString().split("T")[0];
    const inicio = widgetSoloFecha(aviso.fechaInicio);
    const fin = widgetSoloFecha(aviso.fechaCaducidad);
    return hoy >= inicio && hoy <= fin;
  }

  function widgetSoloFecha(fecha) {
    if (!fecha) return "";
    const fechaObjeto = new Date(fecha);
    if (!isNaN(fechaObjeto.getTime())) {
      return fechaObjeto.toISOString().split("T")[0];
    }
    return String(fecha).split("T")[0];
  }

  function widgetMostrarAvisoActual() {
    const aviso = widgetAvisos[widgetIndiceActual];
    if (!aviso) return;

    document.getElementById("widgetAvisoTitulo").textContent = aviso.titulo;
    document.getElementById("widgetAvisoDescripcion").textContent =
      aviso.descripcion;

    const boton = document.getElementById("widgetAvisoBoton");
    if (aviso.tieneBoton) {
      boton.textContent = aviso.textoBoton;
      boton.href = aviso.urlBoton;
      boton.style.display = "inline-block";
    } else {
      boton.style.display = "none";
    }

    const hayVarios = widgetAvisos.length > 1;

    /* Flechas laterales: únicas para navegar entre avisos */
    const flechaIzq = document.getElementById("widgetFlechaIzq");
    const flechaDer = document.getElementById("widgetFlechaDer");
    flechaIzq.classList.toggle("visible", hayVarios);
    flechaDer.classList.toggle("visible", hayVarios);
  }

  function widgetMostrarBotones() {
    document.getElementById("contenedorBotones").style.display = "flex";
  }

  window.widgetAvisoAnterior = function () {
    widgetIndiceActual =
      (widgetIndiceActual - 1 + widgetAvisos.length) % widgetAvisos.length;
    widgetMostrarAvisoActual();
  };

  window.widgetAvisoSiguiente = function () {
    widgetIndiceActual = (widgetIndiceActual + 1) % widgetAvisos.length;
    widgetMostrarAvisoActual();
  };

  window.widgetAvisosCerrar = function () {
    document.getElementById("widgetAvisosOverlay").classList.remove("open");
    /*
       Al cerrar la ventana de avisos,
       mostramos los botones (sí que
       había avisos, pero el usuario ya
       los ha visto y quiere seguir
       navegando).
    */
    widgetMostrarBotones();
  };

  document.addEventListener("keydown", function (e) {
    const overlay = document.getElementById("widgetAvisosOverlay");
    if (!overlay.classList.contains("open")) return;

    if (e.key === "Escape") {
      widgetAvisosCerrar();
    } else if (e.key === "ArrowLeft") {
      window.widgetAvisoAnterior();
    } else if (e.key === "ArrowRight") {
      window.widgetAvisoSiguiente();
    }
  });
})();
