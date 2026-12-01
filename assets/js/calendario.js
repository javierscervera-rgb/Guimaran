// Horario de misas: próximos eventos del calendario de Google de la Unidad Pastoral.
// Copiado tal cual del módulo HTML de la web original.

(function () {
   // ============ CONFIGURACIÓN ============
  const API_KEY = 'AIzaSyBOgIchC8G9u4TVIjc3KkQH_cJhSOx3uSc';
  const CALENDAR_ID = '03fedd5f91bec2558f30af920af25d29a0d51bf08534eb3124372a8b66436cf5@group.calendar.google.com'; // ej: xxxxx@group.calendar.google.com
  // ========================================
  
  const meses = ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
  const mesesLargo = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const diasSemana = ['DOM','LUN','MAR','MIÉ','JUE','VIE','SÁB'];

  const elLista = document.getElementById('calendario-lista');
  const elEstado = document.getElementById('calendario-estado');
  const elError = document.getElementById('calendario-error');
  const elPeriodoLabel = document.getElementById('calendario-periodo-label');
  const elSlider = document.getElementById('calendario-slider');
  const elSliderValor = document.getElementById('calendario-slider-valor');

  // Estado de navegación
  let modo = 'proximos'; // 'proximos' | 'semana' | 'mes'
  let fechaReferencia = new Date();
  let maxEventos = parseInt(elSlider.value, 10);
  let debounceTimer = null;

  function formatearHora(fechaISO) {
    const d = new Date(fechaISO);
    return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
  }

  // Lunes como inicio de semana
  function obtenerInicioSemana(fecha) {
    const d = new Date(fecha);
    const dia = d.getDay(); // 0 = domingo
    const diff = (dia === 0 ? -6 : 1) - dia;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function obtenerInicioMes(fecha) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), 1, 0, 0, 0, 0);
  }

  function calcularVentana() {
    // Devuelve { timeMin, timeMax, etiqueta } según el modo actual
    if (modo === 'semana') {
      const inicio = obtenerInicioSemana(fechaReferencia);
      const fin = new Date(inicio);
      fin.setDate(fin.getDate() + 7);

      const finVisible = new Date(fin);
      finVisible.setDate(finVisible.getDate() - 1);

      const etiqueta = `${inicio.getDate()} ${mesesLargo[inicio.getMonth()]} – ${finVisible.getDate()} ${mesesLargo[finVisible.getMonth()]} ${finVisible.getFullYear()}`;
      return { timeMin: inicio.toISOString(), timeMax: fin.toISOString(), etiqueta };
    }

    if (modo === 'mes') {
      const inicio = obtenerInicioMes(fechaReferencia);
      const fin = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 1, 0, 0, 0, 0);
      const etiqueta = `${mesesLargo[inicio.getMonth()].charAt(0).toUpperCase()}${mesesLargo[inicio.getMonth()].slice(1)} ${inicio.getFullYear()}`;
      return { timeMin: inicio.toISOString(), timeMax: fin.toISOString(), etiqueta };
    }

    // modo 'proximos': desde ahora, sin límite superior
    return { timeMin: new Date().toISOString(), timeMax: null, etiqueta: 'Próximos eventos' };
  }

  function crearEventoHTML(ev) {
    const esTodoElDia = !!ev.start.date;
    const fechaInicio = new Date(ev.start.dateTime || ev.start.date);

    const dia = fechaInicio.getDate();
    const mes = meses[fechaInicio.getMonth()];
    const diaSemana = diasSemana[fechaInicio.getDay()];

    const div = document.createElement('div');
    div.className = 'evento';

    let horaHTML = '';
    if (!esTodoElDia) {
      const horaInicio = formatearHora(ev.start.dateTime);
      horaHTML = `<div class="evento-hora">🕐 ${horaInicio}</div>`;
    } else {
      horaHTML = `<div class="evento-hora">Todo el día</div>`;
    }

    const lugarHTML = ev.location
      ? `<div class="evento-lugar">📍 <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.location)}" target="_blank" rel="noopener noreferrer">${escaparHTML(ev.location)}</a></div>`
      : '';

    const descHTML = ev.description
      ? `<div class="evento-descripcion">${escaparHTML(ev.description).slice(0, 150)}</div>`
      : '';

    div.innerHTML = `
      <div class="evento-fecha">
        <span class="dia-semana">${diaSemana}</span>
        <span class="dia">${dia}</span>
        <span class="mes">${mes}</span>
      </div>
      <div class="evento-info">
        <p class="evento-titulo">${escaparHTML(ev.summary || 'Sin título')}</p>
        ${horaHTML}
        ${lugarHTML}
        ${descHTML}
      </div>
    `;
    return div;
  }

  async function cargarEventos() {
    elLista.innerHTML = '';
    elError.style.display = 'none';
    elEstado.style.display = 'block';
    elEstado.textContent = 'Cargando eventos...';

    const { timeMin, timeMax, etiqueta } = calcularVentana();
    elPeriodoLabel.textContent = etiqueta;

    const calendarIdCodificado = encodeURIComponent(CALENDAR_ID);
    let url = `https://www.googleapis.com/calendar/v3/calendars/${calendarIdCodificado}/events` +
      `?key=${API_KEY}` +
      `&singleEvents=true` +
      `&orderBy=startTime` +
      `&timeMin=${timeMin}` +
      `&maxResults=${maxEventos}`;

    if (timeMax) {
      url += `&timeMax=${timeMax}`;
    }

    try {
      const response = await fetch(url);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `Error HTTP ${response.status}`);
      }

      const data = await response.json();
      elEstado.style.display = 'none';

      if (!data.items || data.items.length === 0) {
        elEstado.textContent = 'No hay eventos en este periodo.';
        elEstado.style.display = 'block';
        return;
      }

      data.items.forEach(ev => {
        elLista.appendChild(crearEventoHTML(ev));
      });

    } catch (err) {
      elEstado.style.display = 'none';
      elError.style.display = 'block';
      elError.textContent = 'No se pudieron cargar los eventos: ' + err.message;
      console.error('Error al cargar el calendario:', err);
    }
  }

  // ============ Eventos de navegación ============
  document.getElementById('btn-semana-atras').addEventListener('click', () => {
    modo = 'semana';
    fechaReferencia.setDate(fechaReferencia.getDate() - 7);
    cargarEventos();
  });

  document.getElementById('btn-semana-adelante').addEventListener('click', () => {
    modo = 'semana';
    fechaReferencia.setDate(fechaReferencia.getDate() + 7);
    cargarEventos();
  });

  document.getElementById('btn-mes-atras').addEventListener('click', () => {
    modo = 'mes';
    fechaReferencia.setMonth(fechaReferencia.getMonth() - 1);
    cargarEventos();
  });

  document.getElementById('btn-mes-adelante').addEventListener('click', () => {
    modo = 'mes';
    fechaReferencia.setMonth(fechaReferencia.getMonth() + 1);
    cargarEventos();
  });

  document.getElementById('btn-hoy').addEventListener('click', () => {
    modo = 'proximos';
    fechaReferencia = new Date();
    cargarEventos();
  });

  // Deslizante: actualiza el número en vivo, y recarga con un pequeño retardo
  elSlider.addEventListener('input', () => {
    elSliderValor.textContent = elSlider.value;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      maxEventos = parseInt(elSlider.value, 10);
      cargarEventos();
    }, 350);
  });
  // ==================================================

  cargarEventos();
})();
