// «EL JURADO PREGUNTA – NIVEL 3» · Video 9 — ¿Cuál es el verdadero aporte de su investigación?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 9: contribución científica y práctica). Pregunta el presidente.
export default {
  num: 9,
  slug: 'aporte-de-la-investigacion',
  titulo: '¿Cuál es el verdadero aporte de su investigación?',
  quien: 'presidente',
  documento: 'TESIS',
  // apertura: concurso de TV («LA PREGUNTA DEL MILLÓN: ¿LA SABRÍAS RESPONDER?») con monedas de sol cayendo
  intro: { estilo: 'millon', lineas: ['LA PREGUNTA', 'DEL MILLÓN', '¿LA SABRÍAS RESPONDER?'] },
  destello: [557, 902, 0.62],
  zooms: ['realmente', 'cambia'],
  panico: ['MODO:', 'RESPUESTA GENÉRICA'],
  sub: 'APORTE: MUY GENÉRICO',
  reacciones: [[0, 'ceja'], [1, 'mira'], [2, 'cruza']],
  grillos: true,
  // E · «¡Debes explicar qué conocimiento, utilidad o contribución concreta ofrece tu estudio!»
  //     (el búho muestra un foco de luz —la bombilla 3D que se enciende— y una institución)
  piezaAlto: { id: 'bombilla', rect: [650, 610, 290, 290], en: 'conocimiento-0.25', enciende: 'conocimiento' },
  alto: [
    { tipo: 'ilustracion', dibujo: 'institucion', x: 300, y: 930, s: 0.98, en: 'que' },
    { tipo: 'tarjeta', x: 795, y: 975, w: 370, h: 96, texto: 'CONOCIMIENTO', estilo: 'navy', en: 'conocimiento', tam: 36 },
    { tipo: 'tarjeta', x: 795, y: 1083, w: 370, h: 96, texto: 'UTILIDAD', estilo: 'navy', en: 'utilidad' },
    { tipo: 'tarjeta', x: 795, y: 1191, w: 370, h: 96, texto: 'CONTRIBUCIÓN', estilo: 'oro', en: 'contribucion', brillo: 'concreta', tam: 36 },
  ],
  caraAlto: ['ini+0.05', 'serio'],
  caraIdea: 'contribucion',
  // G · «Mi investigación aporta evidencia sobre la problemática estudiada, permite comprender mejor el comportamiento
  //      de las variables y puede servir como referencia para orientar futuras decisiones o investigaciones en este contexto.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 690, w: 900, h: 112, texto: 'EVIDENCIA SOBRE EL PROBLEMA', estilo: 'navy', en: 'evidencia', visto: 'estudiada' },
    { tipo: 'tarjeta', x: 540, y: 822, w: 900, h: 112, texto: 'COMPRENDER LAS VARIABLES', estilo: 'navy', en: 'comprender', visto: 'variables+0.2' },
    { tipo: 'tarjeta', x: 540, y: 954, w: 900, h: 112, texto: 'REFERENCIA PARA DECIDIR', estilo: 'oro', en: 'referencia', brillo: 'decisiones' },
  ],
  senala: 'evidencia',
  vuelve: 'referencia',
  yAviso: 1062,
  yTesistaG: 1480,
  // I · «No confundas investigar un tema con generar un aporte. ¡Debes explicar para qué sirve tu investigación!»
  leccion: [
    { txt: ['INVESTIGAR', 'UN TEMA'], en: 'investigar', tipo: 'no', expr: 'preocupado' },
    { txt: ['GENERAR', 'UN APORTE'], en: 'generar', tipo: 'si', expr: 'confiado' },
  ],
  // J · «¿Cuál es el aporte de tu tesis?»
  ctaIcono: 'comentario',
  tFin: 'fin+0.08',
  tSello: 1.1,
  lema: [['cual', '¿Cuál'], ['es', 'es'], ['el', 'el'], ['aporte', 'aporte', true], ['de', 'de'], ['tu', 'tu'], ['tesis', 'tesis?']],
  claves: {
    s1_pregunta: ['aporta', 'qué cambia'],
    s2_reaccion: ['más conocimiento'],
    s3_alto: ['conocimiento', 'utilidad', 'contribución concreta'],
    s4_respuesta: ['evidencia', 'comprender', 'referencia', 'decisiones'],
    s5_leccion: ['investigar un tema', 'generar un aporte'],
    s6_cta: ['aporte'],
  },
};
