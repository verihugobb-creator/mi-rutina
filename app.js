// =====================================================================
// app.js
// La lógica de la app: pantallas, guardar datos y temporizador.
// =====================================================================

// ---------- 1. GUARDAR Y LEER DATOS EN EL MÓVIL ----------
// Usamos localStorage: los datos se quedan guardados en el navegador
// aunque cierres la app.
const CLAVE_HISTORIAL = 'mi-rutina.historial';
const CLAVE_SESION = 'mi-rutina.sesion';

function leerDato(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(clave);
    if (texto === null) return valorPorDefecto;
    return JSON.parse(texto);
  } catch (error) {
    return valorPorDefecto;
  }
}

function guardarDato(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    aviso('No se ha podido guardar');
  }
}

// historial: lista de entrenamientos terminados (el más nuevo primero)
let historial = leerDato(CLAVE_HISTORIAL, []);
// sesion: el entrenamiento que estás haciendo ahora mismo (o null si no hay)
let sesion = leerDato(CLAVE_SESION, null);

function guardarHistorial() { guardarDato(CLAVE_HISTORIAL, historial); }
function guardarSesion() { guardarDato(CLAVE_SESION, sesion); }

// ---------- 2. FUNCIONES DE AYUDA ----------
const app = document.getElementById('app');

function buscarDia(idDia) {
  return DIAS.find(function (dia) { return dia.id === idDia; });
}

function buscarDiaDeEjercicio(idEjercicio) {
  return DIAS.find(function (dia) { return dia.ejercicios.includes(idEjercicio); });
}

function diaDeHoy() {
  const numeroHoy = new Date().getDay();
  return DIAS.find(function (dia) { return dia.diaSemana === numeroHoy; });
}

function proximoDia() {
  const numeroHoy = new Date().getDay();
  for (let i = 1; i <= 7; i++) {
    const numero = (numeroHoy + i) % 7;
    const dia = DIAS.find(function (d) { return d.diaSemana === numero; });
    if (dia) return dia;
  }
  return DIAS[0];
}

function textoObjetivo(ejercicio) {
  let texto = ejercicio.series + ' × ' + ejercicio.reps;
  texto += ejercicio.unidad === 'seg' ? ' seg' : ' reps';
  if (ejercicio.porLado) texto += ' por lado';
  return texto;
}

function formatoTiempo(segundos) {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return minutos + ':' + String(resto).padStart(2, '0');
}

function formatoFecha(fechaTexto) {
  const fecha = new Date(fechaTexto);
  return fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}

// Para mostrar texto escrito por el usuario sin romper el HTML
function limpiar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Las series del último entrenamiento en el que hiciste este ejercicio
function ultimasSeries(idEjercicio) {
  for (const registro of historial) {
    const series = registro.ejercicios[idEjercicio];
    if (series && series.length > 0) return series;
  }
  return null;
}

// Cuántas series llevas hechas de un ejercicio (o de todo el día)
function contarSeries(idEjercicio) {
  const series = sesion.series[idEjercicio] || [];
  const hechas = series.filter(function (serie) { return serie.hecha; }).length;
  return { hechas: hechas, total: series.length };
}

function contarSeriesDelDia() {
  let hechas = 0;
  let total = 0;
  for (const idEjercicio in sesion.series) {
    const cuenta = contarSeries(idEjercicio);
    hechas += cuenta.hechas;
    total += cuenta.total;
  }
  return { hechas: hechas, total: total };
}

// El inicio del lunes de esta semana
function inicioDeSemana() {
  const fecha = new Date();
  fecha.setHours(0, 0, 0, 0);
  const diasDesdeLunes = (fecha.getDay() + 6) % 7;
  fecha.setDate(fecha.getDate() - diasDesdeLunes);
  return fecha;
}

function entrenosDeEstaSemana() {
  const lunes = inicioDeSemana();
  return historial.filter(function (registro) { return new Date(registro.fecha) >= lunes; });
}

// Mensajito que aparece arriba unos segundos
let temporizadorAviso = null;
function aviso(texto) {
  const caja = document.getElementById('aviso');
  caja.textContent = texto;
  caja.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () { caja.classList.remove('visible'); }, 2200);
}

// El dibujo del ejercicio: un gif tuyo si lo has puesto, o la animación
function htmlDibujo(idEjercicio, clase) {
  const ejercicio = EJERCICIOS[idEjercicio];
  if (ejercicio.gif) {
    return '<img class="' + clase + '" src="' + ejercicio.gif + '" alt="' + ejercicio.nombre + '">';
  }
  return '<canvas class="' + clase + '" data-ejercicio="' + idEjercicio + '"></canvas>';
}

// ---------- 3. ICONOS (dibujos SVG pequeños) ----------
const ICONO_VOLVER = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICONO_CHECK = '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICONO_FLECHA = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---------- 4. LAS PANTALLAS ----------

// ===== Pantalla HOY =====
function pantallaHoy() {
  const hoy = diaDeHoy();
  const fechaHoy = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  let html = '';

  html += '<header class="cabecera">';
  html += '  <p class="subtitulo">' + fechaHoy + '</p>';
  html += '  <h1>Mi rutina</h1>';
  html += '</header>';

  html += htmlSemana();

  if (sesion) {
    // Hay un entrenamiento a medias
    const dia = buscarDia(sesion.diaId);
    const cuenta = contarSeriesDelDia();
    const porcentaje = Math.round((cuenta.hechas / cuenta.total) * 100);
    html += '<section class="tarjeta tarjeta-destacada">';
    html += '  <p class="etiqueta">En curso</p>';
    html += '  <h2>' + dia.nombre + ' · ' + dia.titulo + '</h2>';
    html += '  <div class="barra-progreso"><div style="width:' + porcentaje + '%"></div></div>';
    html += '  <p class="subtitulo">' + cuenta.hechas + ' de ' + cuenta.total + ' series hechas</p>';
    html += '  <a class="boton" href="#/dia/' + dia.id + '">Continuar entrenamiento</a>';
    html += '</section>';
  } else if (hoy) {
    // Hoy toca entrenar
    html += '<section class="tarjeta tarjeta-destacada">';
    html += '  <p class="etiqueta">Hoy toca</p>';
    html += '  <h2>' + hoy.titulo + '</h2>';
    html += '  <p class="subtitulo">' + hoy.ejercicios.length + ' ejercicios · unos 60 minutos</p>';
    html += '  <div class="fila-miniaturas">';
    for (const idEjercicio of hoy.ejercicios) {
      html += htmlDibujo(idEjercicio, 'miniatura');
    }
    html += '  </div>';
    html += '  <button class="boton" data-accion="empezar" data-dia="' + hoy.id + '">Empezar entrenamiento</button>';
    html += '  <a class="boton secundario" href="#/dia/' + hoy.id + '">Ver ejercicios</a>';
    html += '</section>';
  } else {
    // Hoy es día de descanso
    const siguiente = proximoDia();
    html += '<section class="tarjeta">';
    html += '  <p class="etiqueta">Hoy descansas 😴</p>';
    html += '  <h2>Próximo: ' + siguiente.nombre.toLowerCase() + '</h2>';
    html += '  <p class="subtitulo">' + siguiente.titulo + ' · ' + siguiente.ejercicios.length + ' ejercicios</p>';
    html += '  <p class="texto">Descansar también es entrenar: el músculo crece mientras descansas. Hoy camina un rato y come bien.</p>';
    html += '  <a class="boton secundario" href="#/dia/' + siguiente.id + '">Ver el entreno del ' + siguiente.nombre.toLowerCase() + '</a>';
    html += '</section>';
  }

  // Resumen
  const semana = entrenosDeEstaSemana().length;
  html += '<section class="resumen">';
  html += '  <div class="dato"><strong>' + semana + '/3</strong><span>esta semana</span></div>';
  html += '  <div class="dato"><strong>' + historial.length + '</strong><span>entrenos en total</span></div>';
  html += '</section>';

  html += '<h3 class="titulo-seccion">Toda la rutina</h3>';
  html += htmlListaDias();

  return html;
}

// Los 7 días de la semana con círculos
function htmlSemana() {
  const letras = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const lunes = inicioDeSemana();
  const numeroHoy = (new Date().getDay() + 6) % 7; // 0 = lunes
  const diasEntrenados = entrenosDeEstaSemana().map(function (registro) {
    return (new Date(registro.fecha).getDay() + 6) % 7;
  });

  let html = '<section class="semana">';
  for (let i = 0; i < 7; i++) {
    const numeroJs = (i + 1) % 7; // pasar de "0 = lunes" a "0 = domingo"
    const esDiaDeEntreno = DIAS.some(function (dia) { return dia.diaSemana === numeroJs; });
    let clases = 'dia-semana';
    if (esDiaDeEntreno) clases += ' toca';
    if (diasEntrenados.includes(i)) clases += ' hecho';
    if (i === numeroHoy) clases += ' hoy';
    const fecha = new Date(lunes);
    fecha.setDate(lunes.getDate() + i);
    html += '<div class="' + clases + '"><span>' + letras[i] + '</span><b>' + fecha.getDate() + '</b></div>';
  }
  html += '</section>';
  return html;
}

function htmlListaDias() {
  let html = '<div class="lista-dias">';
  for (const dia of DIAS) {
    html += '<a class="tarjeta tarjeta-dia" href="#/dia/' + dia.id + '">';
    html += '  <div><p class="etiqueta">' + dia.nombre + '</p><h3>' + dia.titulo + '</h3>';
    html += '  <p class="subtitulo">' + dia.ejercicios.length + ' ejercicios</p></div>';
    html += '  <span class="flecha">' + ICONO_FLECHA + '</span>';
    html += '</a>';
  }
  html += '</div>';
  return html;
}

// ===== Pantalla RUTINA (los 3 días) =====
function pantallaRutina() {
  let html = '';
  html += '<header class="cabecera"><p class="subtitulo">3 días a la semana</p><h1>Rutina</h1></header>';
  html += '<section class="tarjeta">';
  html += '  <p class="etiqueta">Cómo funciona</p>';
  html += '  <p class="texto">Antes de empezar, calienta 5-10 minutos (bici o cinta suave). Usa un peso con el que la última repetición cueste, pero sin perder la técnica. Cuando hagas todas las series y repeticiones, la semana siguiente sube un poco el peso.</p>';
  html += '</section>';
  html += htmlListaDias();
  return html;
}

// ===== Pantalla DÍA (lista de ejercicios) =====
function pantallaDia(idDia) {
  const dia = buscarDia(idDia);
  if (!dia) return pantallaHoy();
  const sesionDeEsteDia = sesion && sesion.diaId === dia.id;

  let html = '';
  html += '<a class="volver" href="#/rutina">' + ICONO_VOLVER + ' Rutina</a>';
  html += '<header class="cabecera"><p class="subtitulo">' + dia.nombre + '</p><h1>' + dia.titulo + '</h1></header>';

  if (sesionDeEsteDia) {
    const cuenta = contarSeriesDelDia();
    const porcentaje = Math.round((cuenta.hechas / cuenta.total) * 100);
    html += '<section class="tarjeta">';
    html += '  <p class="etiqueta">Entrenamiento en curso</p>';
    html += '  <div class="barra-progreso"><div style="width:' + porcentaje + '%"></div></div>';
    html += '  <p class="subtitulo">' + cuenta.hechas + ' de ' + cuenta.total + ' series hechas</p>';
    html += '</section>';
  } else {
    html += '<p class="texto aviso-calentar">🔥 Calienta 5-10 minutos antes de empezar.</p>';
  }

  html += '<div class="lista-ejercicios">';
  dia.ejercicios.forEach(function (idEjercicio, posicion) {
    const ejercicio = EJERCICIOS[idEjercicio];
    let chip = '';
    if (sesionDeEsteDia) {
      const cuenta = contarSeries(idEjercicio);
      const completo = cuenta.hechas === cuenta.total;
      chip = '<span class="chip ' + (completo ? 'chip-hecho' : '') + '">' + cuenta.hechas + '/' + cuenta.total + '</span>';
    }
    html += '<a class="tarjeta tarjeta-ejercicio" href="#/ejercicio/' + idEjercicio + '">';
    html += htmlDibujo(idEjercicio, 'miniatura');
    html += '  <div>';
    html += '    <p class="numero">' + (posicion + 1) + '</p>';
    html += '    <h3>' + ejercicio.nombre + '</h3>';
    html += '    <p class="subtitulo">' + textoObjetivo(ejercicio) + ' · descanso ' + formatoTiempo(ejercicio.descanso) + '</p>';
    html += '  </div>';
    html += chip;
    html += '</a>';
  });
  html += '</div>';

  html += '<div class="acciones">';
  if (sesionDeEsteDia) {
    html += '<button class="boton" data-accion="terminar">Terminar entrenamiento</button>';
    html += '<button class="boton boton-peligro" data-accion="descartar">Descartar entrenamiento</button>';
  } else if (sesion) {
    const otroDia = buscarDia(sesion.diaId);
    html += '<p class="texto">Tienes a medias el entreno del ' + otroDia.nombre.toLowerCase() + '.</p>';
    html += '<a class="boton secundario" href="#/dia/' + otroDia.id + '">Ir al entreno del ' + otroDia.nombre.toLowerCase() + '</a>';
  } else {
    html += '<button class="boton" data-accion="empezar" data-dia="' + dia.id + '">Empezar entrenamiento</button>';
  }
  html += '</div>';
  return html;
}

// ===== Pantalla EJERCICIO (animación, series y progreso) =====
function pantallaEjercicio(idEjercicio) {
  const ejercicio = EJERCICIOS[idEjercicio];
  if (!ejercicio) return pantallaHoy();
  const dia = buscarDiaDeEjercicio(idEjercicio);
  const sesionDeEsteDia = sesion && sesion.diaId === dia.id;

  let html = '';
  html += '<a class="volver" href="#/dia/' + dia.id + '">' + ICONO_VOLVER + ' ' + dia.nombre + '</a>';
  html += '<div class="caja-animacion">' + htmlDibujo(idEjercicio, 'animacion-grande') + '</div>';
  html += '<header class="cabecera"><h1>' + ejercicio.nombre + '</h1>';
  html += '<div class="chips">';
  for (const musculo of ejercicio.musculos) {
    html += '<span class="chip">' + musculo + '</span>';
  }
  html += '</div></header>';

  html += '<section class="objetivo">';
  html += '  <div class="dato"><strong>' + ejercicio.series + '</strong><span>series</span></div>';
  html += '  <div class="dato"><strong>' + ejercicio.reps + '</strong><span>' + (ejercicio.unidad === 'seg' ? 'segundos' : 'reps') + (ejercicio.porLado ? ' por lado' : '') + '</span></div>';
  html += '  <div class="dato"><strong>' + formatoTiempo(ejercicio.descanso) + '</strong><span>descanso</span></div>';
  html += '</section>';

  // Series para apuntar
  if (sesionDeEsteDia) {
    html += '<h3 class="titulo-seccion">Tus series de hoy</h3>';
    html += htmlSeries(idEjercicio);
  } else {
    html += '<section class="tarjeta"><p class="texto">Pulsa <b>Empezar entrenamiento</b> en el ' + dia.nombre.toLowerCase() + ' para apuntar tus kilos y repeticiones.</p></section>';
  }

  // Consejos
  html += '<h3 class="titulo-seccion">Cómo se hace</h3>';
  html += '<ol class="consejos">';
  for (const consejo of ejercicio.consejos) {
    html += '<li>' + consejo + '</li>';
  }
  html += '</ol>';

  // Progreso
  html += '<h3 class="titulo-seccion">Tu progreso</h3>';
  html += htmlProgreso(idEjercicio);

  // Botones anterior / siguiente
  const posicion = dia.ejercicios.indexOf(idEjercicio);
  const anterior = dia.ejercicios[posicion - 1];
  const siguiente = dia.ejercicios[posicion + 1];
  html += '<div class="navegacion-ejercicios">';
  if (anterior) {
    html += '<a class="boton secundario" href="#/ejercicio/' + anterior + '">Anterior</a>';
  } else {
    html += '<span></span>';
  }
  if (siguiente) {
    html += '<a class="boton" href="#/ejercicio/' + siguiente + '">Siguiente</a>';
  } else if (sesionDeEsteDia) {
    html += '<button class="boton" data-accion="terminar">Terminar</button>';
  }
  html += '</div>';

  return html;
}

function htmlSeries(idEjercicio) {
  const ejercicio = EJERCICIOS[idEjercicio];
  const series = sesion.series[idEjercicio];
  const nombreReps = ejercicio.unidad === 'seg' ? 'seg' : 'reps';

  let html = '<div class="tabla-series">';
  html += '<div class="fila-serie cabecera-series">';
  html += '<span>Serie</span>';
  html += ejercicio.sinPeso ? '<span></span>' : '<span>Kilos</span>';
  html += '<span>' + (ejercicio.unidad === 'seg' ? 'Segundos' : 'Reps') + '</span><span></span>';
  html += '</div>';

  series.forEach(function (serie, numero) {
    html += '<div class="fila-serie ' + (serie.hecha ? 'hecha' : '') + '">';
    html += '<span class="numero-serie">' + (numero + 1) + '</span>';
    if (ejercicio.sinPeso) {
      html += '<span></span>';
    } else {
      html += '<input type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" value="' + limpiar(serie.kg) + '" data-campo="kg" data-ejercicio="' + idEjercicio + '" data-serie="' + numero + '">';
    }
    html += '<input type="number" inputmode="numeric" min="0" placeholder="' + nombreReps + '" value="' + limpiar(serie.reps) + '" data-campo="reps" data-ejercicio="' + idEjercicio + '" data-serie="' + numero + '">';
    html += '<button class="boton-check" data-accion="serie" data-ejercicio="' + idEjercicio + '" data-serie="' + numero + '" aria-label="Marcar serie">' + ICONO_CHECK + '</button>';
    html += '</div>';
  });
  html += '</div>';
  html += '<p class="nota">Al marcar una serie empieza el descanso automáticamente.</p>';
  return html;
}

function htmlProgreso(idEjercicio) {
  const ejercicio = EJERCICIOS[idEjercicio];
  const registros = historial.filter(function (registro) {
    return registro.ejercicios[idEjercicio] && registro.ejercicios[idEjercicio].length > 0;
  }).slice(0, 6);

  if (registros.length === 0) {
    return '<section class="tarjeta"><p class="texto">Aún no hay registros. Cuando termines un entrenamiento, aquí verás cómo vas mejorando.</p></section>';
  }

  let html = '<div class="tarjeta lista-progreso">';
  for (const registro of registros) {
    const series = registro.ejercicios[idEjercicio];
    const textoSeries = series.map(function (serie) {
      if (ejercicio.sinPeso) return limpiar(serie.reps);
      return limpiar(serie.kg || 0) + '×' + limpiar(serie.reps);
    }).join('  ·  ');
    html += '<div class="linea-progreso">';
    html += '  <span>' + new Date(registro.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '</span>';
    html += '  <b>' + textoSeries + '</b>';
    html += '</div>';
  }
  html += '</div>';
  return html;
}

// ===== Pantalla HISTORIAL =====
function pantallaHistorial() {
  let html = '';
  html += '<header class="cabecera"><p class="subtitulo">Tus entrenamientos</p><h1>Historial</h1></header>';

  let seriesTotales = 0;
  for (const registro of historial) {
    for (const idEjercicio in registro.ejercicios) {
      seriesTotales += registro.ejercicios[idEjercicio].length;
    }
  }
  html += '<section class="resumen">';
  html += '  <div class="dato"><strong>' + historial.length + '</strong><span>entrenos</span></div>';
  html += '  <div class="dato"><strong>' + entrenosDeEstaSemana().length + '/3</strong><span>esta semana</span></div>';
  html += '  <div class="dato"><strong>' + seriesTotales + '</strong><span>series</span></div>';
  html += '</section>';

  if (historial.length === 0) {
    html += '<section class="tarjeta"><p class="texto">Todavía no has terminado ningún entrenamiento. ¡El primero es el más difícil! 💪</p></section>';
  }

  for (const registro of historial) {
    const dia = buscarDia(registro.diaId);
    let numeroSeries = 0;
    for (const idEjercicio in registro.ejercicios) numeroSeries += registro.ejercicios[idEjercicio].length;

    html += '<details class="tarjeta registro">';
    html += '<summary>';
    html += '  <div><p class="etiqueta">' + formatoFecha(registro.fecha) + '</p>';
    html += '  <h3>' + (dia ? dia.titulo : 'Entreno') + '</h3>';
    html += '  <p class="subtitulo">' + registro.minutos + ' min · ' + numeroSeries + ' series</p></div>';
    html += '  <span class="flecha">' + ICONO_FLECHA + '</span>';
    html += '</summary>';
    for (const idEjercicio in registro.ejercicios) {
      const ejercicio = EJERCICIOS[idEjercicio];
      const series = registro.ejercicios[idEjercicio];
      if (!ejercicio || series.length === 0) continue;
      const textoSeries = series.map(function (serie) {
        if (ejercicio.sinPeso) return limpiar(serie.reps) + (ejercicio.unidad === 'seg' ? ' s' : '');
        return limpiar(serie.kg || 0) + ' kg × ' + limpiar(serie.reps);
      }).join(', ');
      html += '<div class="linea-progreso"><span>' + ejercicio.nombre + '</span><b>' + textoSeries + '</b></div>';
    }
    html += '<button class="boton-texto peligro" data-accion="borrar-registro" data-id="' + registro.id + '">Borrar este entreno</button>';
    html += '</details>';
  }

  html += '<h3 class="titulo-seccion">Copia de seguridad</h3>';
  html += '<section class="tarjeta">';
  html += '  <p class="texto">Tus datos se guardan en este móvil. Si cambias de móvil o borras los datos del navegador, se pierden. Haz una copia de vez en cuando.</p>';
  html += '  <button class="boton secundario" data-accion="exportar">Descargar copia</button>';
  html += '  <label class="boton secundario">Cargar copia<input type="file" accept=".json,application/json" id="archivo-importar" hidden></label>';
  html += '  <button class="boton-texto peligro" data-accion="borrar-todo">Borrar todos los datos</button>';
  html += '</section>';
  return html;
}

// ---------- 5. MOSTRAR LA PANTALLA SEGÚN LA URL ----------
// Las direcciones son así: #/hoy, #/rutina, #/dia/martes, #/ejercicio/prensa, #/historial
function mostrarPantalla(mantenerScroll) {
  const partes = location.hash.replace('#/', '').split('/');
  const nombre = partes[0] || 'hoy';
  const parametro = partes[1];

  let html = '';
  let pestana = 'hoy';
  if (nombre === 'rutina') { html = pantallaRutina(); pestana = 'rutina'; }
  else if (nombre === 'dia') { html = pantallaDia(parametro); pestana = 'rutina'; }
  else if (nombre === 'ejercicio') { html = pantallaEjercicio(parametro); pestana = 'rutina'; }
  else if (nombre === 'historial') { html = pantallaHistorial(); pestana = 'historial'; }
  else { html = pantallaHoy(); }

  const scrollAntes = window.scrollY;
  app.innerHTML = html;
  window.scrollTo(0, mantenerScroll ? scrollAntes : 0);

  // Marcar la pestaña activa de abajo
  document.querySelectorAll('.barra-inferior a').forEach(function (enlace) {
    enlace.classList.toggle('activo', enlace.dataset.pestana === pestana);
  });
}

window.addEventListener('hashchange', function () { mostrarPantalla(false); });

// ---------- 6. ACCIONES (lo que pasa al pulsar botones) ----------
function empezarEntrenamiento(idDia) {
  const dia = buscarDia(idDia);
  sesion = { diaId: dia.id, inicio: Date.now(), series: {} };

  // Preparamos las series de cada ejercicio con los kilos de la última vez
  for (const idEjercicio of dia.ejercicios) {
    const ejercicio = EJERCICIOS[idEjercicio];
    const anteriores = ultimasSeries(idEjercicio);
    sesion.series[idEjercicio] = [];
    for (let i = 0; i < ejercicio.series; i++) {
      let kilos = '';
      if (anteriores) {
        const serieAnterior = anteriores[i] || anteriores[anteriores.length - 1];
        kilos = serieAnterior.kg || '';
      }
      sesion.series[idEjercicio].push({ kg: kilos, reps: ejercicio.reps, hecha: false });
    }
  }
  guardarSesion();
  aviso('¡A darle! 💪');
  location.hash = '#/ejercicio/' + dia.ejercicios[0];
}

function marcarSerie(idEjercicio, numero) {
  const serie = sesion.series[idEjercicio][numero];
  serie.hecha = !serie.hecha;
  guardarSesion();

  if (serie.hecha) {
    const cuenta = contarSeries(idEjercicio);
    if (cuenta.hechas === cuenta.total) {
      aviso('¡Ejercicio completado! ✅');
    }
    iniciarDescanso(EJERCICIOS[idEjercicio].descanso);
  }
  mostrarPantalla(true);
}

function terminarEntrenamiento() {
  const cuenta = contarSeriesDelDia();
  if (cuenta.hechas === 0) {
    if (!confirm('No has marcado ninguna serie. ¿Terminar igualmente?')) return;
  }

  // Guardamos solo las series marcadas como hechas
  const ejercicios = {};
  for (const idEjercicio in sesion.series) {
    ejercicios[idEjercicio] = sesion.series[idEjercicio]
      .filter(function (serie) { return serie.hecha; })
      .map(function (serie) { return { kg: serie.kg, reps: serie.reps }; });
  }
  const registro = {
    id: Date.now(),
    diaId: sesion.diaId,
    fecha: new Date().toISOString(),
    minutos: Math.max(1, Math.round((Date.now() - sesion.inicio) / 60000)),
    ejercicios: ejercicios,
  };

  if (cuenta.hechas > 0) {
    historial.unshift(registro);
    guardarHistorial();
  }
  sesion = null;
  guardarSesion();
  pararDescanso();
  aviso(cuenta.hechas > 0 ? '¡Entreno guardado! 🎉' : 'Entreno terminado');
  location.hash = '#/historial';
  mostrarPantalla(false);
}

function descartarEntrenamiento() {
  if (!confirm('¿Seguro que quieres borrar el entrenamiento de hoy?')) return;
  sesion = null;
  guardarSesion();
  pararDescanso();
  mostrarPantalla(true);
}

function exportarDatos() {
  const texto = JSON.stringify({ historial: historial }, null, 2);
  const archivo = new Blob([texto], { type: 'application/json' });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = 'mi-rutina-copia-' + new Date().toISOString().slice(0, 10) + '.json';
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

function importarDatos(archivo) {
  const lector = new FileReader();
  lector.onload = function () {
    try {
      const datos = JSON.parse(lector.result);
      if (!Array.isArray(datos.historial)) throw new Error('Formato incorrecto');
      historial = datos.historial;
      guardarHistorial();
      aviso('Copia cargada ✅');
      mostrarPantalla(true);
    } catch (error) {
      aviso('Ese archivo no es una copia válida');
    }
  };
  lector.readAsText(archivo);
}

// Un solo "escuchador" para todos los botones de la app
document.addEventListener('click', function (evento) {
  const boton = evento.target.closest('[data-accion]');
  if (!boton) return;
  const accion = boton.dataset.accion;

  if (accion === 'empezar') empezarEntrenamiento(boton.dataset.dia);
  if (accion === 'serie') marcarSerie(boton.dataset.ejercicio, Number(boton.dataset.serie));
  if (accion === 'terminar') terminarEntrenamiento();
  if (accion === 'descartar') descartarEntrenamiento();
  if (accion === 'mas-descanso') sumarDescanso(15);
  if (accion === 'saltar-descanso') pararDescanso();
  if (accion === 'exportar') exportarDatos();

  if (accion === 'borrar-registro') {
    if (confirm('¿Borrar este entreno del historial?')) {
      historial = historial.filter(function (registro) { return String(registro.id) !== boton.dataset.id; });
      guardarHistorial();
      mostrarPantalla(true);
    }
  }
  if (accion === 'borrar-todo') {
    if (confirm('Se borrará todo tu historial. ¿Seguro?')) {
      historial = [];
      sesion = null;
      guardarHistorial();
      guardarSesion();
      mostrarPantalla(false);
    }
  }
});

// Cuando escribes kilos o repeticiones, se guarda al momento
document.addEventListener('input', function (evento) {
  const campo = evento.target;
  if (!campo.dataset.campo || !sesion) return;
  const serie = sesion.series[campo.dataset.ejercicio][Number(campo.dataset.serie)];
  serie[campo.dataset.campo] = campo.value;
  guardarSesion();
});

document.addEventListener('change', function (evento) {
  if (evento.target.id === 'archivo-importar' && evento.target.files[0]) {
    importarDatos(evento.target.files[0]);
  }
});

// ---------- 7. TEMPORIZADOR DE DESCANSO ----------
let finDescanso = null;
let intervaloDescanso = null;
let sonido = null;

function iniciarDescanso(segundos) {
  // El sonido solo se puede preparar después de que el usuario toque la pantalla
  if (!sonido && window.AudioContext) sonido = new AudioContext();
  finDescanso = Date.now() + segundos * 1000;
  clearInterval(intervaloDescanso);
  intervaloDescanso = setInterval(actualizarDescanso, 250);
  actualizarDescanso();
}

function sumarDescanso(segundos) {
  if (finDescanso) finDescanso += segundos * 1000;
  actualizarDescanso();
}

function pararDescanso() {
  finDescanso = null;
  clearInterval(intervaloDescanso);
  document.getElementById('descanso').classList.remove('visible');
}

function actualizarDescanso() {
  const caja = document.getElementById('descanso');
  if (!finDescanso) return;
  const quedan = Math.ceil((finDescanso - Date.now()) / 1000);
  if (quedan <= 0) {
    pararDescanso();
    avisarFinDescanso();
    return;
  }
  caja.classList.add('visible');
  caja.querySelector('.tiempo-descanso').textContent = formatoTiempo(quedan);
}

function avisarFinDescanso() {
  aviso('¡Siguiente serie! 🔔');
  if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
  if (sonido) {
    // Un pitido corto
    const oscilador = sonido.createOscillator();
    const volumen = sonido.createGain();
    oscilador.frequency.value = 880;
    volumen.gain.setValueAtTime(0.25, sonido.currentTime);
    volumen.gain.exponentialRampToValueAtTime(0.001, sonido.currentTime + 0.6);
    oscilador.connect(volumen);
    volumen.connect(sonido.destination);
    oscilador.start();
    oscilador.stop(sonido.currentTime + 0.6);
  }
}

// ---------- 8. ARRANCAR LA APP ----------
mostrarPantalla(false);

// Para que funcione sin internet y se pueda instalar en el móvil
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
