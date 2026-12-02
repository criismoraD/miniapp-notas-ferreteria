// «EL JURADO PREGUNTA – NIVEL 3» · Video 6 — ¿Por qué utilizó esa prueba estadística y no otra?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 6: justificación de la prueba estadística). Pregunta el vocal.
export default {
  num: 6,
  slug: 'prueba-estadistica',
  titulo: '¿Por qué utilizó esa prueba estadística y no otra?',
  quien: 'vocal',
  documento: 'RESULTADOS',
  // apertura: «DESAPROBÉ LA TESIS, PERO…» (en primera persona: la dice el tesista) con el sello rojo «DESAPROBADO» sobre
  // su tesis (el cliente pidió cambiar esa palabra por «desaprobar»)
  intro: { estilo: 'desaprobado', lineas: ['DESAPROBÉ', 'LA TESIS,', 'PERO…'], sello: 'DESAPROBADO' },
  zooms: ['spearman', 'pearson'],
  panico: ['¿SPEARMAN? ¿PEARSON?', '¿QUIÉNES SON?'],
  sub: 'FUENTE: EL PROGRAMA',
  reacciones: [[0, 'ceja'], [1, 'lentes'], [2, 'cruza']],
  rayon: true,
  // E · «¡El software calcula, pero tú debes justificar la decisión!» (computadora con la salida del software)
  // barras 3D que «salen» del software y crecen
  piezaAlto: { id: 'barras', rect: [478, 1118, 204, 212], en: 'calcula', crece: 'calcula+0.05' },
  alto: [
    { tipo: 'ilustracion', dibujo: 'monitor', x: 320, y: 820, en: 'calcula-0.1' },
    { tipo: 'tarjeta', x: 300, y: 1140, w: 340, h: 104, texto: 'CALCULA', estilo: 'blanco', en: 'calcula+0.12' },
    { tipo: 'flecha', de: [520, 860], a: [592, 860], en: 'pero' },
    { tipo: 'tarjeta', x: 800, y: 800, w: 360, h: 116, texto: 'TÚ', estilo: 'oro', en: 'tu', tam: 56 },
    { tipo: 'tarjeta', x: 800, y: 940, w: 360, h: 116, texto: 'JUSTIFICAS', estilo: 'navy', en: 'justificar', tam: 40 },
    { tipo: 'tarjeta', x: 800, y: 1080, w: 360, h: 104, texto: 'LA DECISIÓN', estilo: 'blanco', en: 'decision', visto: 'decision+0.3' },
  ],
  caraAlto: ['calcula', 'serio'],
  caraIdea: 'justificar',
  // G · «Seleccioné el coeficiente de Spearman considerando las características de los datos, su nivel de medición y
  //      los supuestos estadísticos evaluados, por lo que resultó adecuado para el análisis planteado.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'COEFICIENTE DE SPEARMAN', estilo: 'oro', en: 'coeficiente', brillo: 'adecuado' },
    { tipo: 'ilustracion', dibujo: 'distribucion', x: 540, y: 850, w: 760, h: 200, en: 'caracteristicas', titulo: 'CARACTERÍSTICAS DE LOS DATOS' },
    { tipo: 'tarjeta', x: 300, y: 1030, w: 440, h: 100, texto: 'NIVEL DE MEDICIÓN', estilo: 'navy', en: 'nivel', visto: 'medicion+0.2', tam: 34 },
    { tipo: 'tarjeta', x: 780, y: 1030, w: 440, h: 100, texto: 'SUPUESTOS EVALUADOS', estilo: 'navy', en: 'supuestos', visto: 'evaluados+0.2', tam: 34 },
  ],
  senala: 'caracteristicas',
  vuelve: 'adecuado',
  yAviso: 1132,
  yTesistaG: 1560,
  // I · «Nunca respondas que utilizaste una prueba solamente porque SPSS te la mostró.»
  leccion: [
    { txt: ['«EL PROGRAMA', 'ME LA DIO»'], en: 'nunca', tipo: 'no', expr: 'preocupado' },
    { txt: ['JUSTIFICAR', 'LA PRUEBA'], en: 'spss', tipo: 'si', expr: 'confiado' },
  ],
  // J · «La estadística también se defiende.» (la tarjeta de marca entra con la frase)
  ctaIcono: null,
  tFin: 'la-0.08',
  tSello: 1.5,
  lema: [['la', 'La'], ['estadistica', 'estadística'], ['tambien', 'también'], ['se', 'se', true], ['defiende', 'defiende', true]],
  claves: {
    s1_pregunta: ['Spearman', 'Pearson'],
    s2_reaccion: ['programa estadístico'],
    s3_alto: ['software calcula', 'justificar', 'decisión'],
    s4_respuesta: ['Spearman', 'datos', 'nivel de medición', 'supuestos'],
    s5_leccion: ['nunca', 'SPSS'],
    s6_cta: ['se defiende'],
  },
};
