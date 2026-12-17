// «EL JURADO PREGUNTA – NIVEL 3» · Video 8 — ¿Qué haría si otro investigador obtiene resultados diferentes a los suyos?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 8: reproducibilidad e interpretación). Pregunta el vocal.
export default {
  num: 8,
  slug: 'resultados-diferentes',
  titulo: '¿Qué haría si otro investigador obtiene resultados diferentes a los suyos?',
  quien: 'vocal',
  documento: 'ANTECEDENTES',
  // apertura: ratonera con una tesis de carnada («¡CUIDADO, TESISTA! ESTA PREGUNTA TIENE TRAMPA») que se dispara
  intro: { estilo: 'trampa', lineas: ['¡CUIDADO, TESISTA!', 'ESTA PREGUNTA', 'TIENE TRAMPA'] },
  zooms: ['significa', 'equivocada'],
  panico: ['CEREBRO.EXE', 'DEJÓ DE FUNCIONAR'],
  sub: 'CONCLUSIÓN: APRESURADA',
  reacciones: [[0, 'niega'], [1, 'lentes'], [2, 'ceja']],
  rayon: true,
  // E · «¡No necesariamente! Los resultados pueden variar por diferencias en las muestras, contextos, procedimientos o
  //      condiciones estudiadas.» (dos grupos de participantes en contextos diferentes)
  alto: [
    { tipo: 'ilustracion', dibujo: 'grupos', x: 540, y: 860, en: 'resultados', distinto: 'variar', titulos: ['CONTEXTO A', 'CONTEXTO B'] },
    { tipo: 'tarjeta', x: 300, y: 1110, w: 400, h: 92, texto: 'MUESTRAS', estilo: 'navy', en: 'muestras' },
    { tipo: 'tarjeta', x: 780, y: 1110, w: 400, h: 92, texto: 'CONTEXTOS', estilo: 'navy', en: 'contextos' },
    { tipo: 'tarjeta', x: 300, y: 1216, w: 400, h: 92, texto: 'PROCEDIMIENTOS', estilo: 'blanco', en: 'procedimientos', tam: 36 },
    { tipo: 'tarjeta', x: 780, y: 1216, w: 400, h: 92, texto: 'CONDICIONES', estilo: 'oro', en: 'condiciones' },
  ],
  caraAlto: ['necesariamente', 'confiado'],
  caraIdea: 'diferencias',
  // G · «Las diferencias deben analizarse considerando las características metodológicas y contextuales de cada
  //      investigación, sin asumir automáticamente que una de ellas es incorrecta.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 690, w: 900, h: 112, texto: 'ANALIZAR LAS DIFERENCIAS', estilo: 'navy', en: 'diferencias', visto: 'analizarse+0.3' },
    { tipo: 'tarjeta', x: 540, y: 822, w: 900, h: 112, texto: 'METODOLOGÍA Y CONTEXTO', estilo: 'navy', en: 'caracteristicas', visto: 'contextuales+0.2' },
    { tipo: 'tarjeta', x: 540, y: 954, w: 900, h: 112, texto: 'SIN ASUMIR UN ERROR', estilo: 'oro', en: 'sin', brillo: 'incorrecta' },
  ],
  senala: 'diferencias',
  vuelve: 'sin',
  yAviso: 1062,
  yTesistaG: 1480,
  // I · «La ciencia no consiste en conseguir siempre los mismos resultados, sino en interpretarlos con rigor.»
  leccion: [
    { txt: ['SIEMPRE LOS', 'MISMOS RESULTADOS'], en: 'conseguir', tipo: 'no', expr: 'preocupado' },
    { txt: ['INTERPRETAR', 'CON RIGOR'], en: 'interpretarlos', tipo: 'si', expr: 'confiado' },
  ],
  // J · «¿Te han preguntado algo parecido?»
  ctaIcono: 'comentario',
  tFin: 'fin+0.08',
  tSello: 1.1,
  lema: [['te', '¿Te'], ['han', 'han'], ['preguntado', 'preguntado'], ['algo', 'algo', true], ['parecido', 'parecido?', true]],
  claves: {
    s1_pregunta: ['resultados distintos', 'equivocada'],
    s2_reaccion: ['iguales'],
    s3_alto: ['no necesariamente', 'muestras', 'contextos', 'procedimientos', 'condiciones'],
    s4_respuesta: ['diferencias', 'metodológicas', 'contextuales', 'incorrecta'],
    s5_leccion: ['mismos resultados', 'interpretarlos con rigor'],
    s6_cta: ['algo parecido'],
  },
};
