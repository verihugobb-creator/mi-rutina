// =====================================================================
// animaciones.js
// Dibuja un muñeco que hace cada ejercicio (como un gif, pero hecho con código).
// Funciona sin internet y no ocupa casi nada.
//
// Idea: cada ejercicio tiene 2 posturas (inicio y fin). Cada fotograma
// calculamos una postura intermedia y la dibujamos en un <canvas>.
// =====================================================================

// Medidas del muñeco
const LARGO_TRONCO = 60;
const LARGO_CUELLO = 18;
const RADIO_CABEZA = 11;
const LARGO_BRAZO = 32;
const LARGO_ANTEBRAZO = 30;
const LARGO_MUSLO = 40;
const LARGO_PIERNA = 40;
const LARGO_PIE = 11;
const ALTURA_SUELO = 218;
const TAMANO_DIBUJO = 240; // el dibujo se hace en un cuadrado de 240 x 240
const DURACION_MOVIMIENTO = 2600; // milisegundos que tarda una repetición

// Colores
const COLOR_CUERPO = '#f1f4f9';
const COLOR_CUERPO_ATRAS = '#7d8799';
const COLOR_MAQUINA = '#353c49';
const COLOR_MAQUINA_SUAVE = '#252a33';
const COLOR_CABLE = '#9aa3b2';
const COLOR_PESO = '#c8ff4d';

// ---------- Pequeñas funciones de matemáticas con puntos [x, y] ----------
function sumar(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
function restar(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
function multiplicar(v, numero) { return [v[0] * numero, v[1] * numero]; }
function largo(v) { return Math.hypot(v[0], v[1]); }
function normalizar(v) {
  const l = largo(v);
  if (l === 0) return [0, 1];
  return [v[0] / l, v[1] / l];
}
function rotar(v, grados) {
  const r = grados * Math.PI / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
}
function gradosAVector(grados) {
  const r = grados * Math.PI / 180;
  return [Math.cos(r), Math.sin(r)];
}

// Mezcla dos valores. t = 0 da "a", t = 1 da "b", t = 0.5 da la mitad.
function mezclar(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (Array.isArray(a)) return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return a + (b - a) * t;
}

// Calcula dónde va el codo (o la rodilla) sabiendo dónde está el hombro (o la cadera)
// y dónde queremos poner la mano (o el pie).
// "lado" (1 o -1) dice hacia qué lado se dobla la articulación.
function calcularArticulacion(inicio, objetivo, largo1, largo2, lado) {
  const haciaObjetivo = restar(objetivo, inicio);
  const direccion = normalizar(haciaObjetivo);
  let distancia = largo(haciaObjetivo);
  distancia = Math.min(distancia, largo1 + largo2 - 0.5); // si no llega, el brazo queda estirado
  distancia = Math.max(distancia, 1);

  // Teorema del coseno: el ángulo que forma el primer hueso con la línea al objetivo
  let coseno = (largo1 * largo1 + distancia * distancia - largo2 * largo2) / (2 * largo1 * distancia);
  coseno = Math.max(-1, Math.min(1, coseno));
  const angulo = Math.acos(coseno) * 180 / Math.PI;

  const direccionHueso1 = rotar(direccion, -lado * angulo);
  const articulacion = sumar(inicio, multiplicar(direccionHueso1, largo1));
  const direccionHueso2 = normalizar(restar(objetivo, articulacion));
  const final = sumar(articulacion, multiplicar(direccionHueso2, largo2));
  return { articulacion: articulacion, final: final };
}

// Refleja un punto como en un espejo (para la vista de frente)
function reflejar(punto, centroX) {
  return [2 * centroX - punto[0], punto[1]];
}

// ---------- Calcular todas las partes del cuerpo a partir de una postura ----------
function calcularCuerpo(postura, config) {
  const cadera = postura.cadera;
  const radianes = postura.inclinacion * Math.PI / 180;
  const direccionTronco = [Math.sin(radianes), -Math.cos(radianes)];
  const hombro = sumar(cadera, multiplicar(direccionTronco, LARGO_TRONCO));
  const cabeza = sumar(hombro, multiplicar(direccionTronco, LARGO_CUELLO));

  const cuerpo = { vista: config.vista, cadera: cadera, hombro: hombro, cabeza: cabeza };

  if (config.vista === 'frente') {
    const centroX = cadera[0];
    cuerpo.hombro1 = [hombro[0] + 20, hombro[1]];
    cuerpo.hombro2 = [hombro[0] - 20, hombro[1]];
    cuerpo.cadera1 = [cadera[0] + 10, cadera[1]];
    cuerpo.cadera2 = [cadera[0] - 10, cadera[1]];

    const brazo1 = calcularArticulacion(cuerpo.hombro1, postura.mano1, LARGO_BRAZO, LARGO_ANTEBRAZO, config.codo);
    const brazo2 = calcularArticulacion(cuerpo.hombro2, reflejar(postura.mano1, centroX), LARGO_BRAZO, LARGO_ANTEBRAZO, -config.codo);
    const pierna1 = calcularArticulacion(cuerpo.cadera1, postura.pie1, LARGO_MUSLO, LARGO_PIERNA, config.rodilla);
    const pierna2 = calcularArticulacion(cuerpo.cadera2, reflejar(postura.pie1, centroX), LARGO_MUSLO, LARGO_PIERNA, -config.rodilla);

    cuerpo.codo1 = brazo1.articulacion; cuerpo.mano1 = brazo1.final;
    cuerpo.codo2 = brazo2.articulacion; cuerpo.mano2 = brazo2.final;
    cuerpo.rodilla1 = pierna1.articulacion; cuerpo.pie1 = pierna1.final;
    cuerpo.rodilla2 = pierna2.articulacion; cuerpo.pie2 = pierna2.final;
    cuerpo.punta1 = sumar(cuerpo.pie1, [9, 0]);
    cuerpo.punta2 = sumar(cuerpo.pie2, [-9, 0]);
  } else {
    // Vista de lado: brazo 1 y pierna 1 están delante, los "2" detrás
    cuerpo.hombro1 = hombro;
    cuerpo.hombro2 = hombro;
    cuerpo.cadera1 = cadera;
    cuerpo.cadera2 = cadera;

    const codo2 = config.codo2 !== undefined ? config.codo2 : config.codo;
    const rodilla2 = config.rodilla2 !== undefined ? config.rodilla2 : config.rodilla;

    const brazo1 = calcularArticulacion(hombro, postura.mano1, LARGO_BRAZO, LARGO_ANTEBRAZO, config.codo);
    const brazo2 = calcularArticulacion(hombro, postura.mano2 || postura.mano1, LARGO_BRAZO, LARGO_ANTEBRAZO, codo2);
    const pierna1 = calcularArticulacion(cadera, postura.pie1, LARGO_MUSLO, LARGO_PIERNA, config.rodilla);
    const pierna2 = calcularArticulacion(cadera, postura.pie2 || postura.pie1, LARGO_MUSLO, LARGO_PIERNA, rodilla2);

    cuerpo.codo1 = brazo1.articulacion; cuerpo.mano1 = brazo1.final;
    cuerpo.codo2 = brazo2.articulacion; cuerpo.mano2 = brazo2.final;
    cuerpo.rodilla1 = pierna1.articulacion; cuerpo.pie1 = pierna1.final;
    cuerpo.rodilla2 = pierna2.articulacion; cuerpo.pie2 = pierna2.final;

    const anguloPie1 = postura.pieAngulo || 0;
    const anguloPie2 = postura.pieAngulo2 !== undefined ? postura.pieAngulo2 : anguloPie1;
    cuerpo.punta1 = sumar(cuerpo.pie1, multiplicar(gradosAVector(anguloPie1), LARGO_PIE));
    cuerpo.punta2 = sumar(cuerpo.pie2, multiplicar(gradosAVector(anguloPie2), LARGO_PIE));
  }
  return cuerpo;
}

// Calcula la postura en un momento t (entre 0 y 1)
function posturaIntermedia(inicio, fin, t) {
  return {
    cadera: mezclar(inicio.cadera, fin.cadera, t),
    inclinacion: mezclar(inicio.inclinacion, fin.inclinacion, t),
    mano1: mezclar(inicio.mano1, fin.mano1, t),
    mano2: mezclar(inicio.mano2, fin.mano2, t),
    pie1: mezclar(inicio.pie1, fin.pie1, t),
    pie2: mezclar(inicio.pie2, fin.pie2, t),
    pieAngulo: mezclar(inicio.pieAngulo, fin.pieAngulo, t),
    pieAngulo2: mezclar(inicio.pieAngulo2, fin.pieAngulo2, t),
  };
}

// ---------- Funciones de dibujo ----------
function dibujarLinea(ctx, puntos, color, grosor) {
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(puntos[0][0], puntos[0][1]);
  for (let i = 1; i < puntos.length; i++) {
    ctx.lineTo(puntos[i][0], puntos[i][1]);
  }
  ctx.stroke();
}

function dibujarRectanguloRedondo(ctx, x, y, ancho, alto, radio) {
  ctx.beginPath();
  ctx.moveTo(x + radio, y);
  ctx.arcTo(x + ancho, y, x + ancho, y + alto, radio);
  ctx.arcTo(x + ancho, y + alto, x, y + alto, radio);
  ctx.arcTo(x, y + alto, x, y, radio);
  ctx.arcTo(x, y, x + ancho, y, radio);
  ctx.closePath();
  ctx.fill();
}

function dibujarMancuerna(ctx, punto, vertical) {
  ctx.save();
  ctx.translate(punto[0], punto[1]);
  if (vertical) ctx.rotate(Math.PI / 2);
  dibujarLinea(ctx, [[-9, 0], [9, 0]], COLOR_CABLE, 3);
  ctx.fillStyle = COLOR_PESO;
  dibujarRectanguloRedondo(ctx, -13, -6, 6, 12, 2);
  dibujarRectanguloRedondo(ctx, 7, -6, 6, 12, 2);
  ctx.restore();
}

// Dibuja las máquinas fijas (bancos, poleas...) que van DETRÁS del muñeco
function dibujarEquipoFijo(ctx, equipo) {
  for (const pieza of equipo) {
    if (pieza.tipo === 'rect') {
      ctx.fillStyle = pieza.suave ? COLOR_MAQUINA_SUAVE : COLOR_MAQUINA;
      dibujarRectanguloRedondo(ctx, pieza.x, pieza.y, pieza.w, pieza.h, Math.min(4, pieza.h / 2));
    }
    if (pieza.tipo === 'linea') {
      dibujarLinea(ctx, [pieza.de, pieza.a], COLOR_MAQUINA, pieza.grosor || 4);
    }
    if (pieza.tipo === 'circulo') {
      ctx.fillStyle = COLOR_MAQUINA;
      ctx.beginPath();
      ctx.arc(pieza.centro[0], pieza.centro[1], pieza.radio, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Dibuja las cosas que se mueven con el muñeco (cables, placas, rodillos)
function dibujarEquipoMovil(ctx, equipo, cuerpo) {
  for (const pieza of equipo) {
    if (pieza.tipo === 'cable') {
      let destino = cuerpo.mano1;
      if (pieza.a === 'centro-manos') destino = mezclar(cuerpo.mano1, cuerpo.mano2, 0.5);
      dibujarLinea(ctx, [pieza.de, destino], COLOR_CABLE, 2);
    }
    if (pieza.tipo === 'barra') {
      const y = (cuerpo.mano1[1] + cuerpo.mano2[1]) / 2;
      dibujarLinea(ctx, [[cuerpo.mano2[0] - 14, y], [cuerpo.mano1[0] + 14, y]], COLOR_PESO, 5);
    }
    if (pieza.tipo === 'placa') {
      const centro = sumar(cuerpo[pieza.en], pieza.desplazar || [0, 0]);
      const direccion = multiplicar(gradosAVector(pieza.angulo), pieza.largo / 2);
      dibujarLinea(ctx, [sumar(centro, direccion), restar(centro, direccion)], COLOR_PESO, 6);
    }
    if (pieza.tipo === 'rodillo') {
      const rodilla = pieza.en === 'pie1' ? cuerpo.rodilla1 : cuerpo.rodilla2;
      const pie = cuerpo[pieza.en];
      const haciaPie = normalizar(restar(pie, rodilla));
      const delante = pieza.lado === 1 ? [haciaPie[1], -haciaPie[0]] : [-haciaPie[1], haciaPie[0]];
      const centro = sumar(sumar(pie, multiplicar(haciaPie, -5)), multiplicar(delante, 9));
      ctx.fillStyle = COLOR_PESO;
      ctx.beginPath();
      ctx.arc(centro[0], centro[1], 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Mancuernas y asas (van en las manos)
function dibujarPesos(ctx, equipo, cuerpo, mano) {
  for (const pieza of equipo) {
    if (pieza.tipo === 'mancuerna') {
      if (pieza.en === 'manos' || pieza.en === mano) {
        dibujarMancuerna(ctx, cuerpo[mano], pieza.vertical);
      }
    }
    if (pieza.tipo === 'asa' && pieza.en === mano) {
      dibujarLinea(ctx, [sumar(cuerpo[mano], [0, -7]), sumar(cuerpo[mano], [0, 7])], COLOR_PESO, 5);
    }
  }
}

function dibujarCuerpo(ctx, cuerpo, equipo) {
  const grosor = 7;
  const esFrente = cuerpo.vista === 'frente';
  const colorAtras = esFrente ? COLOR_CUERPO : COLOR_CUERPO_ATRAS;

  // 1. Brazo y pierna de atrás
  dibujarLinea(ctx, [cuerpo.cadera2, cuerpo.rodilla2, cuerpo.pie2, cuerpo.punta2], colorAtras, grosor);
  if (!esFrente) dibujarPesos(ctx, equipo, cuerpo, 'mano2');
  dibujarLinea(ctx, [cuerpo.hombro2, cuerpo.codo2, cuerpo.mano2], colorAtras, grosor);
  if (esFrente) dibujarPesos(ctx, equipo, cuerpo, 'mano2');

  // 2. Tronco, cuello y cabeza
  if (esFrente) {
    dibujarLinea(ctx, [cuerpo.hombro2, cuerpo.hombro1], COLOR_CUERPO, grosor);
    dibujarLinea(ctx, [cuerpo.cadera2, cuerpo.cadera1], COLOR_CUERPO, grosor);
  }
  dibujarLinea(ctx, [cuerpo.cadera, cuerpo.hombro], COLOR_CUERPO, grosor + 2);
  dibujarLinea(ctx, [cuerpo.hombro, cuerpo.cabeza], COLOR_CUERPO, 5);
  ctx.fillStyle = COLOR_CUERPO;
  ctx.beginPath();
  ctx.arc(cuerpo.cabeza[0], cuerpo.cabeza[1], RADIO_CABEZA, 0, Math.PI * 2);
  ctx.fill();

  // 3. Pierna y brazo de delante
  dibujarLinea(ctx, [cuerpo.cadera1, cuerpo.rodilla1, cuerpo.pie1, cuerpo.punta1], COLOR_CUERPO, grosor);
  dibujarLinea(ctx, [cuerpo.hombro1, cuerpo.codo1, cuerpo.mano1], COLOR_CUERPO, grosor);
  dibujarPesos(ctx, equipo, cuerpo, 'mano1');
}

// Dibuja un ejercicio completo en un canvas en el momento "tiempo"
function dibujarEjercicio(lienzo, ejercicio, tiempo) {
  const ctx = lienzo.getContext('2d');
  const animacion = ejercicio.animacion;

  // Ajustar la resolución del canvas a la pantalla (para que no se vea borroso)
  const densidad = window.devicePixelRatio || 1;
  const tamano = Math.round(lienzo.clientWidth * densidad);
  if (tamano === 0) return;
  if (lienzo.width !== tamano) {
    lienzo.width = tamano;
    lienzo.height = tamano;
  }
  const escala = tamano / TAMANO_DIBUJO;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  ctx.clearRect(0, 0, TAMANO_DIBUJO, TAMANO_DIBUJO);

  // t va de 0 a 1 y vuelve a 0, de forma suave (como un muelle)
  const vuelta = (tiempo % DURACION_MOVIMIENTO) / DURACION_MOVIMIENTO;
  const t = 0.5 - 0.5 * Math.cos(vuelta * Math.PI * 2);

  const postura = posturaIntermedia(animacion.inicio, animacion.fin, t);
  const cuerpo = calcularCuerpo(postura, animacion);
  const equipo = animacion.equipo || [];

  // Suelo
  dibujarLinea(ctx, [[8, ALTURA_SUELO + 1], [232, ALTURA_SUELO + 1]], COLOR_MAQUINA_SUAVE, 3);

  dibujarEquipoFijo(ctx, equipo);
  dibujarEquipoMovil(ctx, equipo, cuerpo);
  dibujarCuerpo(ctx, cuerpo, equipo);
}

// ---------- Bucle de animación ----------
// Busca todos los <canvas data-ejercicio="..."> de la pantalla y los dibuja.
function bucleAnimaciones(tiempo) {
  const lienzos = document.querySelectorAll('canvas[data-ejercicio]');
  for (const lienzo of lienzos) {
    const ejercicio = EJERCICIOS[lienzo.dataset.ejercicio];
    if (ejercicio) dibujarEjercicio(lienzo, ejercicio, tiempo);
  }
  requestAnimationFrame(bucleAnimaciones);
}

requestAnimationFrame(bucleAnimaciones);
