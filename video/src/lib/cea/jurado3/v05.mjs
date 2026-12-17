// «EL JURADO PREGUNTA – NIVEL 3» · Video 5 — ¿Cómo demuestra que su instrumento realmente mide lo que debe medir?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 5: validez del instrumento). Pregunta la secretaria.
export default {
  num: 5,
  slug: 'validez-del-instrumento',
  titulo: '¿Cómo demuestra que su instrumento realmente mide lo que debe medir?',
  quien: 'secretaria',
  documento: 'CUESTIONARIO',
  // apertura: noticiero «ÚLTIMA HORA» con el titular largo «SI EL JURADO TE PREGUNTA ESTO… NO RESPONDAS ASÍ»
  intro: { estilo: 'noticia', lineas: ['SI EL JURADO TE', 'PREGUNTA ESTO…', 'NO RESPONDAS ASÍ'] },
  zooms: ['realmente', 'investigar'],
  panico: ['VALIDEZ…', '¿CON QUÉ SE COME?'],
  sub: 'VALIDADO POR: YO MISMO',
  reacciones: [[0, 'niega'], [1, 'ceja'], [2, 'cruza']],
  grillos: true,
  // E · «¡Eso no es suficiente! Debes explicar cómo verificaste la validez del instrumento.»
  //     (el búho aparece con tres expertos revisando un cuestionario)
  alto: [
    { tipo: 'tarjeta', x: 540, y: 700, w: 760, h: 116, texto: 'NO ES SUFICIENTE', estilo: 'rojo', en: 'suficiente-0.05', cruz: 'suficiente+0.35' },
    { tipo: 'tarjeta', x: 540, y: 838, w: 860, h: 116, texto: 'VALIDEZ DEL INSTRUMENTO', estilo: 'oro', en: 'validez', visto: 'instrumento+0.3' },
    { tipo: 'ilustracion', dibujo: 'expertos', x: 540, y: 1100, en: 'debes', vistos: ['verificaste', 'validez', 'instrumento'] },
  ],
  caraAlto: ['ini+0.05', 'serio'],
  caraIdea: 'validez',
  // G · «El instrumento fue sometido a un proceso de validación mediante juicio de expertos, quienes evaluaron la
  //      pertinencia, claridad y coherencia de los ítems, conforme al procedimiento establecido en mi investigación.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'PROCESO DE VALIDACIÓN', estilo: 'navy', en: 'proceso', visto: 'validacion+0.2' },
    { tipo: 'tarjeta', x: 540, y: 800, w: 900, h: 104, texto: 'JUICIO DE EXPERTOS', estilo: 'oro', en: 'juicio', brillo: 'expertos' },
    { tipo: 'tarjeta', x: 222, y: 920, w: 284, h: 96, texto: 'PERTINENCIA', estilo: 'blanco', en: 'pertinencia', visto: 'pertinencia+0.25', tam: 34 },
    { tipo: 'tarjeta', x: 540, y: 920, w: 256, h: 96, texto: 'CLARIDAD', estilo: 'blanco', en: 'claridad', visto: 'claridad+0.25', tam: 34 },
    { tipo: 'tarjeta', x: 858, y: 920, w: 284, h: 96, texto: 'COHERENCIA', estilo: 'blanco', en: 'coherencia', visto: 'coherencia+0.25', tam: 34 },
    { tipo: 'tarjeta', x: 540, y: 1046, w: 860, h: 104, texto: 'PROCEDIMIENTO ESTABLECIDO', estilo: 'navy', en: 'procedimiento', visto: 'establecido' },
  ],
  senala: 'juicio',
  vuelve: 'procedimiento',
  yAviso: 1150,
  yTesistaG: 1560,
  // I · «Recuerda: validez no significa simplemente que tu cuestionario esté bien redactado.»
  leccion: [
    { txt: ['SOLO «BIEN', 'REDACTADO»'], en: 'no', tipo: 'no', expr: 'preocupado' },
    { txt: ['VALIDEZ', 'DEMOSTRADA'], en: 'bien', tipo: 'si', expr: 'confiado' },
  ],
  // J · «¿Ya validaste tu instrumento?» (pregunta: burbuja de comentario; la tarjeta de marca entra al terminar)
  ctaIcono: 'comentario',
  tFin: 'fin+0.08',
  tSello: 1.1,
  lema: [['ya', '¿Ya'], ['validaste', 'validaste'], ['tu', 'tu', true], ['instrumento', 'instrumento?', true]],
  claves: {
    s1_pregunta: ['cuestionario', 'realmente mide'],
    s2_reaccion: ['mi tema'],
    s3_alto: ['no es suficiente', 'validez'],
    s4_respuesta: ['validación', 'juicio de expertos', 'pertinencia', 'claridad', 'coherencia'],
    s5_leccion: ['validez', 'bien redactado'],
    s6_cta: ['validaste'],
  },
};
