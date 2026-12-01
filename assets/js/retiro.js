// Retiro de alabanza: formulario de inscripción con plazas por día.
// Envía las inscripciones a su propio Apps Script. Copiado tal cual del módulo HTML de la web original.

  // 1) Pega aquí la URL de la aplicación web de Apps Script (termina en /exec)
  let API_URL = 'https://script.google.com/macros/s/AKfycby6LFxidc6uZThBUrE640q52UMXFQ3H4Zk0DlpUevVLGcxaNuFwcbGqC4yfeQDEDhjV/exec';

  const DIAS = ['Viernes', 'Sábado', 'Domingo'];
  const form = document.getElementById('formulario');
  const aviso = document.getElementById('aviso');
  const botonEnviar = document.getElementById('enviar');

  function mostrarAviso(texto, tipo) {
    aviso.textContent = texto;
    aviso.className = 'aviso ' + tipo;
    aviso.hidden = !texto;
  }

  function pintarPlazas(estado) {
    let todoCompleto = true;
    DIAS.forEach(function (dia) {
      const fila = document.querySelector('.dia[data-dia="' + dia + '"]');
      const casilla = fila.querySelector('input');
      const texto = fila.querySelector('.plazas');
      const quedan = estado.plazas - (estado.ocupadas[dia] || 0);

      fila.classList.remove('agotado', 'pocas');
      if (quedan <= 0) {
        casilla.checked = false;
        casilla.disabled = true;
        fila.classList.add('agotado');
        texto.textContent = 'Completo';
      } else {
        todoCompleto = false;
        casilla.disabled = false;
        if (quedan <= 10) fila.classList.add('pocas');
        texto.textContent = quedan === 1 ? 'Queda 1 plaza' : 'Quedan ' + quedan + ' plazas';
      }
    });

    botonEnviar.disabled = todoCompleto;
    if (todoCompleto) {
      mostrarAviso('Las inscripciones están cerradas: todos los días están completos.', 'error');
    } else {
      mostrarAviso('', 'info');
    }
  }

  async function cargarPlazas() {
    API_URL = String(API_URL).replace(/\s+/g, '');
    if (API_URL.indexOf('PEGA_AQUI') !== -1) {
      mostrarAviso('Falta configurar la URL del script (API_URL) en el HTML.', 'error');
      return;
    }
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API_URL)) {
      mostrarAviso('La URL del script no es válida. Debe ser https://script.google.com/macros/s/…/exec (la de la aplicación web publicada).', 'error');
      return;
    }
    try {
      const respuesta = await fetch(API_URL);
      const estado = await respuesta.json();
      if (!estado.ok) throw new Error('Respuesta no válida');
      pintarPlazas(estado);
    } catch (e) {
      mostrarAviso('No se han podido comprobar las plazas. Recarga la página o inténtalo más tarde. (Detalle técnico: ' + e.message + ')', 'error');
    }
  }

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();

    const nombre = form.nombre.value.trim();
    const apellidos = form.apellidos.value.trim();
    const telefono = form.telefono.value.trim();
    const dias = Array.from(form.querySelectorAll('input[name="dias"]:checked')).map(function (c) { return c.value; });

    if (!nombre || !apellidos) return mostrarAviso('Escribe tu nombre y tus apellidos.', 'error');
    if (!/^\+?[\d\s.\-]{9,15}$/.test(telefono)) return mostrarAviso('Escribe un teléfono válido, por ejemplo 612 345 678.', 'error');
    if (dias.length === 0) return mostrarAviso('Marca al menos un día.', 'error');

    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Enviando…';
    mostrarAviso('', 'info');

    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // evita la petición previa (preflight) de CORS
        body: JSON.stringify({ nombre: nombre, apellidos: apellidos, telefono: telefono, dias: dias, web: form.web.value })
      });
      const resultado = await respuesta.json();

      if (resultado.ok) {
        document.getElementById('resumen').textContent =
          nombre + ' ' + apellidos + ': ' + dias.join(', ') + '.';
        document.getElementById('vistaFormulario').hidden = true;
        document.getElementById('vistaGracias').hidden = false;
        return;
      }

      if (resultado.error === 'completo') {
        pintarPlazas(resultado);
        mostrarAviso('Mientras rellenabas el formulario se han completado las plazas de: ' +
          resultado.completos.join(', ') + '. Revisa tu selección y vuelve a enviar.', 'error');
      } else {
        mostrarAviso(resultado.mensaje || 'No se ha podido guardar la inscripción. Inténtalo de nuevo.', 'error');
      }
    } catch (e) {
      mostrarAviso('No se ha podido enviar. Comprueba tu conexión e inténtalo de nuevo.', 'error');
    }

    botonEnviar.textContent = 'Inscribirme';
    const quedaAlgunDia = Array.from(form.querySelectorAll('input[name="dias"]')).some(function (c) { return !c.disabled; });
    botonEnviar.disabled = !quedaAlgunDia;
  });

  cargarPlazas();
