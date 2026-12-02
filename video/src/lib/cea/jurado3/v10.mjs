// «EL JURADO PREGUNTA – NIVEL 3» · Video 10 — ¿Cuál es la mayor limitación de su investigación?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 10: limitaciones del estudio). Pregunta la secretaria.
export default {
  num: 10,
  slug: 'limitaciones-del-estudio',
  titulo: '¿Cuál es la mayor limitación de su investigación?',
  quien: 'secretaria',
  documento: 'TESIS',
  // apertura: señal de prohibido sobre un globo de diálogo («NUNCA DIGAS ESTO EN TU SUSTENTACIÓN»); sin «cuidado»,
  // porque el búho abre con «¡Cuidado!»
  intro: { estilo: 'prohibido', lineas: ['NUNCA DIGAS ESTO', 'EN TU SUSTENTACIÓN'] },
  zooms: ['principal', 'estudio'],
  panico: ['¿LIMITACIONES?', 'MI TESIS ES PERFECTA'],
  sub: 'TESIS PERFECTA: NO EXISTE',
  reacciones: [[0, 'ceja'], [1, 'lentes'], [2, 'niega']],
  rayon: true,
  // E · «¡Cuidado! Reconocer una limitación no significa que tu investigación sea deficiente.» (lupa y advertencia 3D)
  piezaAlto: [
    { id: 'advertencia', rect: [110, 650, 250, 250], en: 'cuidado' },
    { id: 'lupa', rect: [710, 590, 290, 290], en: 'reconocer' },
  ],
  alto: [
    { tipo: 'tarjeta', x: 540, y: 950, w: 860, h: 116, texto: 'RECONOCER UNA LIMITACIÓN', estilo: 'blanco', en: 'reconocer+0.3', visto: 'limitacion+0.25' },
    { tipo: 'distinto', x: 540, y: 1068, en: 'no', tam: 74 },
    { tipo: 'tarjeta', x: 540, y: 1186, w: 860, h: 116, texto: 'INVESTIGACIÓN DEFICIENTE', estilo: 'rojo', en: 'investigacion', tachar: 'deficiente+0.15' },
  ],
  caraAlto: ['cuidado', 'preocupado'],
  caraIdea: 'reconocer',
  // G · «Una de las limitaciones fue el acceso restringido a determinados participantes, lo que exigió ajustar el
  //      proceso de recolección de información. Sin embargo, se respetaron los criterios metodológicos establecidos y se
  //      consideró esta condición al interpretar los resultados.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'ACCESO RESTRINGIDO', estilo: 'navy', en: 'acceso', visto: 'participantes' },
    { tipo: 'tarjeta', x: 540, y: 800, w: 900, h: 104, texto: 'AJUSTE EN LA RECOLECCIÓN', estilo: 'navy', en: 'ajustar', visto: 'informacion' },
    { tipo: 'tarjeta', x: 540, y: 920, w: 900, h: 104, texto: 'CRITERIOS RESPETADOS', estilo: 'navy', en: 'criterios', visto: 'establecidos' },
    { tipo: 'tarjeta', x: 540, y: 1052, w: 860, h: 112, texto: 'CONSIDERADA AL INTERPRETAR', estilo: 'oro', en: 'considero', brillo: 'resultados' },
  ],
  senala: 'acceso',
  vuelve: 'considero',
  yAviso: 1156,
  yTesistaG: 1560,
  // I · «Un buen investigador reconoce hasta dónde llegan sus resultados y evita afirmar más de lo que sus datos permiten.»
  leccion: [
    { txt: ['«NINGUNA', 'LIMITACIÓN»'], en: 'buen', tipo: 'no', expr: 'preocupado' },
    { txt: ['HASTA DÓNDE', 'LLEGAN TUS DATOS'], en: 'reconoce', tipo: 'si', expr: 'confiado' },
  ],
  // J · «Prepárate para las preguntas difíciles. GROUP CEA.» (la tarjeta de marca entra con «Prepárate»)
  ctaIcono: null,
  tFin: 'preparate-0.08',
  tSello: 2.2,
  lema: [['preparate', 'Prepárate'], ['para', 'para'], ['las', 'las'], ['preguntas', 'preguntas', true], ['dificiles', 'difíciles', true]],
  claves: {
    s1_pregunta: ['limitaciones', 'principal limitación'],
    s2_reaccion: ['ninguna'],
    s3_alto: ['cuidado', 'limitación', 'deficiente'],
    s4_respuesta: ['acceso restringido', 'ajustar', 'criterios metodológicos', 'interpretar'],
    s5_leccion: ['hasta dónde', 'afirmar más'],
    s6_cta: ['preguntas difíciles'],
  },
};
