// =====================================================================
// ejercicios.js
// Aquí están TODOS los datos de la rutina: los días y los ejercicios.
// Si quieres cambiar series, repeticiones o descansos, se hace aquí.
// =====================================================================

// ---------- LOS 3 DÍAS DE ENTRENAMIENTO ----------
// diaSemana: número del día como lo cuenta JavaScript
// (0 = domingo, 1 = lunes, 2 = martes, 3 = miércoles, 4 = jueves, 5 = viernes, 6 = sábado)
const DIAS = [
  {
    id: 'martes',
    nombre: 'Martes',
    diaSemana: 2,
    titulo: 'Cuerpo entero',
    ejercicios: ['sentadilla-goblet', 'press-banca', 'remo-mancuerna', 'peso-muerto-rumano', 'press-hombro', 'plancha'],
  },
  {
    id: 'jueves',
    nombre: 'Jueves',
    diaSemana: 4,
    titulo: 'Tren superior',
    ejercicios: ['jalon-pecho', 'press-inclinado', 'remo-polea', 'elevaciones-laterales', 'curl-biceps', 'extension-triceps'],
  },
  {
    id: 'viernes',
    nombre: 'Viernes',
    diaSemana: 5,
    titulo: 'Pierna y core',
    ejercicios: ['prensa', 'zancadas', 'curl-femoral', 'extension-cuadriceps', 'gemelos', 'crunch'],
  },
];

// ---------- LOS EJERCICIOS ----------
// Cada ejercicio tiene:
//   nombre, musculos, series, reps (repeticiones o segundos), unidad ('reps' o 'seg'),
//   porLado (true si se hace con cada brazo/pierna), sinPeso (true si no usa kilos),
//   descanso (segundos), consejos (cómo hacerlo bien),
//   gif (opcional: ruta a un gif tuyo, por ejemplo 'gifs/sentadilla.gif'),
//   animacion: dos posturas (inicio y fin). La app va de una a otra para enseñar el movimiento.
//
// En la animación las coordenadas van en un cuadrado de 240 x 240.
// El muñeco mira hacia la DERECHA. El suelo está en y = 217.
//   cadera: dónde está la cadera [x, y]
//   inclinacion: cuánto se inclina el tronco (0 = recto, 90 = tumbado con la cabeza a la derecha)
//   mano1 / mano2 / pie1 / pie2: dónde están las manos y los pies
//   codo / rodilla: hacia qué lado se doblan (1 o -1)
//   vista: 'lado' (de perfil) o 'frente' (de cara)
//   equipo: las máquinas y mancuernas que se dibujan

const EJERCICIOS = {
  // ======================= MARTES =======================
  'sentadilla-goblet': {
    nombre: 'Sentadilla goblet',
    musculos: ['Cuádriceps', 'Glúteos', 'Core'],
    series: 3, reps: 10, unidad: 'reps', descanso: 90,
    consejos: [
      'Sujeta una mancuerna en vertical pegada al pecho, con las dos manos.',
      'Pies a la anchura de los hombros y puntas un poco hacia fuera.',
      'Baja como si te sentaras en una silla, con la espalda recta y el pecho arriba.',
      'Baja hasta que los muslos queden paralelos al suelo y sube empujando con los talones.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [{ tipo: 'mancuerna', en: 'mano1', vertical: true }],
      inicio: { cadera: [110, 135], inclinacion: 5, mano1: [140, 105], pie1: [110, 215] },
      fin: { cadera: [85, 170], inclinacion: 35, mano1: [145, 148], pie1: [110, 215] },
    },
  },

  'press-banca': {
    nombre: 'Press de banca con mancuernas',
    musculos: ['Pecho', 'Tríceps', 'Hombros'],
    series: 3, reps: 10, unidad: 'reps', descanso: 90,
    consejos: [
      'Túmbate en el banco con los pies bien apoyados en el suelo.',
      'Empieza con las mancuernas arriba, con los brazos casi estirados.',
      'Baja despacio hasta que las mancuernas queden a los lados del pecho.',
      'Empuja hacia arriba sin chocar las mancuernas y sin despegar la espalda.',
    ],
    animacion: {
      vista: 'lado', codo: 1, rodilla: -1,
      equipo: [
        { tipo: 'rect', x: 55, y: 155, w: 120, h: 9 },
        { tipo: 'linea', de: [70, 164], a: [70, 217], grosor: 5 },
        { tipo: 'linea', de: [160, 164], a: [160, 217], grosor: 5 },
        { tipo: 'mancuerna', en: 'mano1' },
      ],
      inicio: { cadera: [85, 150], inclinacion: 90, mano1: [145, 90], pie1: [50, 215], pieAngulo: 180 },
      fin: { cadera: [85, 150], inclinacion: 90, mano1: [140, 124], pie1: [50, 215], pieAngulo: 180 },
    },
  },

  'remo-mancuerna': {
    nombre: 'Remo con mancuerna a una mano',
    musculos: ['Espalda', 'Bíceps'],
    series: 3, reps: 10, unidad: 'reps', porLado: true, descanso: 75,
    consejos: [
      'Apoya una rodilla y una mano en el banco. La espalda recta, como una mesa.',
      'Con la otra mano coge la mancuerna con el brazo estirado.',
      'Sube la mancuerna hacia la cadera llevando el codo hacia atrás.',
      'Baja despacio. Haz todas las repeticiones y luego cambia de lado.',
    ],
    animacion: {
      vista: 'lado', codo: -1, codo2: 1, rodilla: 1, rodilla2: 1,
      equipo: [
        { tipo: 'rect', x: 42, y: 177, w: 153, h: 8 },
        { tipo: 'linea', de: [55, 185], a: [55, 217], grosor: 5 },
        { tipo: 'linea', de: [185, 185], a: [185, 217], grosor: 5 },
        { tipo: 'mancuerna', en: 'mano1' },
      ],
      inicio: { cadera: [90, 135], inclinacion: 80, mano1: [149, 185], mano2: [175, 175], pie1: [78, 215], pie2: [52, 172], pieAngulo2: 180 },
      fin: { cadera: [90, 135], inclinacion: 80, mano1: [125, 140], mano2: [175, 175], pie1: [78, 215], pie2: [52, 172], pieAngulo2: 180 },
    },
  },

  'peso-muerto-rumano': {
    nombre: 'Peso muerto rumano con mancuernas',
    musculos: ['Isquiotibiales', 'Glúteos', 'Espalda baja'],
    series: 3, reps: 10, unidad: 'reps', descanso: 90,
    consejos: [
      'De pie, con una mancuerna en cada mano delante de los muslos.',
      'Rodillas un poco dobladas y quietas durante todo el ejercicio.',
      'Echa la cadera hacia atrás y baja las mancuernas pegadas a las piernas.',
      'Baja hasta notar estiramiento detrás de los muslos y sube apretando el glúteo. ¡Espalda siempre recta!',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [{ tipo: 'mancuerna', en: 'mano1' }],
      inicio: { cadera: [110, 135], inclinacion: 0, mano1: [112, 136], pie1: [110, 215] },
      fin: { cadera: [100, 137], inclinacion: 75, mano1: [160, 182], pie1: [110, 215] },
    },
  },

  'press-hombro': {
    nombre: 'Press de hombro con mancuernas sentado',
    musculos: ['Hombros', 'Tríceps'],
    series: 3, reps: 10, unidad: 'reps', descanso: 75,
    consejos: [
      'Siéntate en un banco con respaldo y la espalda bien apoyada.',
      'Empieza con las mancuernas a la altura de las orejas.',
      'Empuja hacia arriba hasta casi estirar los brazos.',
      'Baja despacio hasta la altura de las orejas otra vez. No arquees la espalda.',
    ],
    animacion: {
      vista: 'frente', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 96, y: 55, w: 48, h: 112, suave: true },
        { tipo: 'rect', x: 92, y: 168, w: 56, h: 49 },
        { tipo: 'mancuerna', en: 'manos' },
      ],
      inicio: { cadera: [120, 165], inclinacion: 0, mano1: [170, 80], pie1: [160, 215] },
      fin: { cadera: [120, 165], inclinacion: 0, mano1: [147, 45], pie1: [160, 215] },
    },
  },

  'plancha': {
    nombre: 'Plancha',
    musculos: ['Abdomen', 'Core'],
    series: 3, reps: 30, unidad: 'seg', sinPeso: true, descanso: 60,
    consejos: [
      'Apoya los antebrazos en el suelo, con los codos debajo de los hombros.',
      'Estira las piernas y apóyate en las puntas de los pies.',
      'El cuerpo tiene que quedar en línea recta, de la cabeza a los talones.',
      'Aprieta el abdomen y el glúteo. No subas ni bajes la cadera. Respira normal.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [{ tipo: 'rect', x: 15, y: 216, w: 200, h: 4, suave: true }],
      inicio: { cadera: [107, 193], inclinacion: 75.5, mano1: [193, 213], pie1: [29.5, 205], pieAngulo: 80 },
      fin: { cadera: [107, 191], inclinacion: 75.5, mano1: [193, 213], pie1: [29.5, 205], pieAngulo: 80 },
    },
  },

  // ======================= JUEVES =======================
  'jalon-pecho': {
    nombre: 'Jalón al pecho',
    musculos: ['Espalda', 'Bíceps'],
    series: 3, reps: 10, unidad: 'reps', descanso: 90,
    consejos: [
      'Siéntate en la máquina y ajusta el rodillo para que sujete tus piernas.',
      'Coge la barra con las manos más abiertas que los hombros.',
      'Tira de la barra hasta la parte alta del pecho, llevando los codos hacia abajo.',
      'Sube despacio hasta estirar los brazos. No te balancees hacia atrás.',
    ],
    animacion: {
      vista: 'frente', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 92, y: 168, w: 56, h: 49 },
        { tipo: 'rect', x: 150, y: 158, w: 36, h: 9 },
        { tipo: 'rect', x: 54, y: 158, w: 36, h: 9 },
        { tipo: 'cable', de: [120, 0], a: 'centro-manos' },
        { tipo: 'barra' },
      ],
      inicio: { cadera: [120, 165], inclinacion: 0, mano1: [165, 50], pie1: [160, 215] },
      fin: { cadera: [120, 165], inclinacion: 0, mano1: [160, 100], pie1: [160, 215] },
    },
  },

  'press-inclinado': {
    nombre: 'Press inclinado con mancuernas',
    musculos: ['Pecho (parte alta)', 'Hombros', 'Tríceps'],
    series: 3, reps: 10, unidad: 'reps', descanso: 90,
    consejos: [
      'Pon el respaldo del banco inclinado (unos 30-45 grados).',
      'Apoya bien la espalda y los pies en el suelo.',
      'Empuja las mancuernas hacia arriba, por encima de la parte alta del pecho.',
      'Baja despacio hasta los lados del pecho y vuelve a subir.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'linea', de: [106, 173], a: [37, 124], grosor: 9 },
        { tipo: 'rect', x: 92, y: 173, w: 46, h: 8 },
        { tipo: 'linea', de: [115, 181], a: [115, 217], grosor: 5 },
        { tipo: 'linea', de: [60, 140], a: [60, 217], grosor: 5 },
        { tipo: 'mancuerna', en: 'mano1' },
      ],
      inicio: { cadera: [110, 168], inclinacion: -55, mano1: [94, 86], pie1: [150, 215] },
      fin: { cadera: [110, 168], inclinacion: -55, mano1: [79, 122], pie1: [150, 215] },
    },
  },

  'remo-polea': {
    nombre: 'Remo en polea baja',
    musculos: ['Espalda', 'Bíceps'],
    series: 3, reps: 12, unidad: 'reps', descanso: 75,
    consejos: [
      'Siéntate con los pies en la plataforma y las rodillas un poco dobladas.',
      'Coge el agarre con los brazos estirados y la espalda recta.',
      'Tira hacia el ombligo llevando los codos hacia atrás y juntando las escápulas.',
      'Vuelve despacio estirando los brazos. No muevas mucho el tronco.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 50, y: 181, w: 50, h: 36 },
        { tipo: 'rect', x: 162, y: 150, w: 30, h: 67, suave: true },
        { tipo: 'linea', de: [157, 160], a: [157, 210], grosor: 6 },
        { tipo: 'circulo', centro: [164, 196], radio: 6 },
        { tipo: 'cable', de: [160, 194], a: 'mano1' },
        { tipo: 'asa', en: 'mano1' },
      ],
      inicio: { cadera: [75, 178], inclinacion: 15, mano1: [150, 128], pie1: [150, 185], pieAngulo: -90 },
      fin: { cadera: [75, 178], inclinacion: -8, mano1: [85, 150], pie1: [150, 185], pieAngulo: -90 },
    },
  },

  'elevaciones-laterales': {
    nombre: 'Elevaciones laterales',
    musculos: ['Hombros'],
    series: 3, reps: 12, unidad: 'reps', descanso: 60,
    consejos: [
      'De pie, con una mancuerna ligera en cada mano a los lados del cuerpo.',
      'Codos un poco doblados durante todo el ejercicio.',
      'Sube los brazos hacia los lados hasta la altura de los hombros.',
      'Baja despacio. Usa poco peso: aquí importa más la técnica.',
    ],
    animacion: {
      vista: 'frente', codo: 1, rodilla: -1,
      equipo: [{ tipo: 'mancuerna', en: 'manos' }],
      inicio: { cadera: [120, 135], inclinacion: 0, mano1: [150, 133], pie1: [135, 215] },
      fin: { cadera: [120, 135], inclinacion: 0, mano1: [198, 82], pie1: [135, 215] },
    },
  },

  'curl-biceps': {
    nombre: 'Curl de bíceps con mancuernas',
    musculos: ['Bíceps'],
    series: 3, reps: 12, unidad: 'reps', descanso: 60,
    consejos: [
      'De pie, con una mancuerna en cada mano y los brazos estirados.',
      'Pega los codos al cuerpo y no los muevas.',
      'Sube las mancuernas doblando solo el codo.',
      'Baja despacio hasta estirar el brazo. Sin balancear el cuerpo.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [{ tipo: 'mancuerna', en: 'mano1' }],
      inicio: { cadera: [110, 135], inclinacion: 0, mano1: [114, 136], pie1: [110, 215] },
      fin: { cadera: [110, 135], inclinacion: 0, mano1: [127, 81], pie1: [110, 215] },
    },
  },

  'extension-triceps': {
    nombre: 'Extensión de tríceps en polea',
    musculos: ['Tríceps'],
    series: 3, reps: 12, unidad: 'reps', descanso: 60,
    consejos: [
      'Ponte de cara a la polea alta con una cuerda o una barra.',
      'Codos pegados al cuerpo, el tronco un poco inclinado hacia delante.',
      'Empuja hacia abajo hasta estirar los brazos del todo.',
      'Sube despacio hasta la altura del pecho. Los codos no se mueven.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 162, y: 5, w: 14, h: 212, suave: true },
        { tipo: 'circulo', centro: [156, 14], radio: 6 },
        { tipo: 'cable', de: [153, 18], a: 'mano1' },
        { tipo: 'asa', en: 'mano1' },
      ],
      inicio: { cadera: [105, 135], inclinacion: 10, mano1: [136, 82], pie1: [108, 215] },
      fin: { cadera: [105, 135], inclinacion: 10, mano1: [124, 137], pie1: [108, 215] },
    },
  },

  // ======================= VIERNES =======================
  'prensa': {
    nombre: 'Prensa de piernas',
    musculos: ['Cuádriceps', 'Glúteos'],
    series: 3, reps: 12, unidad: 'reps', descanso: 90,
    consejos: [
      'Siéntate con la espalda bien apoyada y los pies en el centro de la plataforma.',
      'Quita los seguros y baja la plataforma doblando las rodillas.',
      'Baja hasta que las rodillas formen un ángulo recto (90 grados).',
      'Empuja sin llegar a bloquear las rodillas del todo arriba.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 40, y: 178, w: 80, h: 39, suave: true },
        { tipo: 'linea', de: [86, 175], a: [25, 123], grosor: 9 },
        { tipo: 'linea', de: [103, 180], a: [201, 111], grosor: 5 },
        { tipo: 'placa', en: 'pie1', angulo: 55, largo: 44, desplazar: [3, -2] },
      ],
      inicio: { cadera: [90, 170], inclinacion: -50, mano1: [95, 160], pie1: [152, 127], pieAngulo: -125 },
      fin: { cadera: [90, 170], inclinacion: -50, mano1: [95, 160], pie1: [131, 141.5], pieAngulo: -125 },
    },
  },

  'zancadas': {
    nombre: 'Zancadas con mancuernas',
    musculos: ['Cuádriceps', 'Glúteos'],
    series: 3, reps: 10, unidad: 'reps', porLado: true, descanso: 90,
    consejos: [
      'De pie, con una mancuerna en cada mano.',
      'Da un paso largo hacia delante.',
      'Baja la rodilla de atrás hasta casi tocar el suelo. La de delante no pasa de la punta del pie.',
      'Empuja con el pie de delante para volver. Haz todas con una pierna y cambia.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1, rodilla2: 1,
      equipo: [{ tipo: 'mancuerna', en: 'mano1' }],
      inicio: { cadera: [110, 142], inclinacion: 0, mano1: [112, 142], pie1: [140, 215], pie2: [75, 207], pieAngulo2: 50 },
      fin: { cadera: [105, 176], inclinacion: 0, mano1: [107, 176], pie1: [140, 215], pie2: [75, 207], pieAngulo2: 50 },
    },
  },

  'curl-femoral': {
    nombre: 'Curl femoral en máquina',
    musculos: ['Isquiotibiales'],
    series: 3, reps: 12, unidad: 'reps', descanso: 60,
    consejos: [
      'Ajusta la máquina para que el rodillo quede justo encima del talón.',
      'Agárrate a las asas y mantén la espalda apoyada.',
      'Dobla las rodillas llevando el rodillo hacia abajo y atrás.',
      'Vuelve despacio, sin dejar caer el peso.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 62, y: 166, w: 60, h: 12 },
        { tipo: 'rect', x: 75, y: 178, w: 30, h: 39, suave: true },
        { tipo: 'linea', de: [83, 163], a: [71, 95], grosor: 9 },
        { tipo: 'rodillo', en: 'pie1', lado: -1 },
      ],
      inicio: { cadera: [90, 160], inclinacion: -10, mano1: [100, 162], pie1: [169, 155], pieAngulo: -80 },
      fin: { cadera: [90, 160], inclinacion: -10, mano1: [100, 162], pie1: [115, 200], pieAngulo: 20 },
    },
  },

  'extension-cuadriceps': {
    nombre: 'Extensión de cuádriceps en máquina',
    musculos: ['Cuádriceps'],
    series: 3, reps: 12, unidad: 'reps', descanso: 60,
    consejos: [
      'Siéntate con la espalda apoyada y el rodillo encima de los tobillos.',
      'Agárrate a las asas de los lados.',
      'Estira las piernas hasta arriba y aprieta el muslo un segundo.',
      'Baja despacio, sin dejar que el peso caiga de golpe.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [
        { tipo: 'rect', x: 58, y: 170, w: 62, h: 12 },
        { tipo: 'rect', x: 70, y: 182, w: 36, h: 35, suave: true },
        { tipo: 'linea', de: [83, 166], a: [73, 97], grosor: 9 },
        { tipo: 'rodillo', en: 'pie1', lado: 1 },
      ],
      inicio: { cadera: [90, 165], inclinacion: -8, mano1: [100, 168], pie1: [125, 206], pieAngulo: 0 },
      fin: { cadera: [90, 165], inclinacion: -8, mano1: [100, 168], pie1: [169, 160], pieAngulo: -80 },
    },
  },

  'gemelos': {
    nombre: 'Elevación de gemelos con mancuernas',
    musculos: ['Gemelos'],
    series: 3, reps: 15, unidad: 'reps', descanso: 60,
    consejos: [
      'De pie, con una mancuerna en cada mano. Si puedes, pon las puntas en un escalón.',
      'Sube lo más alto que puedas, poniéndote de puntillas.',
      'Aguanta arriba un segundo.',
      'Baja despacio hasta abajo del todo.',
    ],
    animacion: {
      vista: 'lado', codo: -1, rodilla: 1,
      equipo: [{ tipo: 'mancuerna', en: 'mano1' }],
      inicio: { cadera: [110, 135], inclinacion: 0, mano1: [112, 136], pie1: [110, 215], pieAngulo: 0 },
      fin: { cadera: [110, 125], inclinacion: 0, mano1: [112, 126], pie1: [110, 205], pieAngulo: 55 },
    },
  },

  'crunch': {
    nombre: 'Crunch abdominal',
    musculos: ['Abdomen'],
    series: 3, reps: 15, unidad: 'reps', sinPeso: true, descanso: 60,
    consejos: [
      'Túmbate boca arriba con las rodillas dobladas y los pies en el suelo.',
      'Lleva las manos hacia las rodillas (o crúzalas sobre el pecho).',
      'Sube solo la parte de arriba de la espalda, apretando el abdomen.',
      'Baja despacio. No tires del cuello.',
    ],
    animacion: {
      vista: 'lado', codo: 1, rodilla: -1,
      equipo: [{ tipo: 'rect', x: 25, y: 214, w: 180, h: 4, suave: true }],
      inicio: { cadera: [80, 207], inclinacion: 90, mano1: [67, 190], pie1: [45, 213], pieAngulo: 180 },
      fin: { cadera: [80, 207], inclinacion: 62, mano1: [60, 176], pie1: [45, 213], pieAngulo: 180 },
    },
  },
};
