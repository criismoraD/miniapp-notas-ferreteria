// «EL JURADO PREGUNTA – NIVEL 3» · Video 3 — ¿Por qué su investigación no tiene hipótesis?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 3: hipótesis según el enfoque y alcance). Pregunta el vocal.
export default {
  num: 3,
  slug: 'hipotesis-segun-el-enfoque',
  titulo: '¿Por qué su investigación no tiene hipótesis?',
  quien: 'vocal',
  documento: 'TESIS',
  // apertura: el letrero amarillo de «piso mojado» («¡CUIDADO! TESIS SIN HIPÓTESIS»), que se resbala al salir
  intro: { estilo: 'piso', lineas: ['¡CUIDADO!', 'TESIS SIN', 'HIPÓTESIS'] },
  zooms: ['por', 'formulo'],                   // zoom dramático con «¿Por qué no las formuló?»
  panico: ['BUSCANDO HIPÓTESIS…', '0 RESULTADOS'],
  sub: 'FUENTE: ME DIJERON',
  reacciones: [[0, 'niega'], [1, 'ceja'], [2, 'cruza']],
  grillos: true,
  // E · «¡No necesariamente! La formulación de hipótesis depende del enfoque, alcance, diseño y criterios metodológicos
  //      de tu estudio.» (el búho muestra dos documentos: uno cuantitativo y otro cualitativo)
  alto: [
    { tipo: 'ilustracion', dibujo: 'documentos2', x: 540, y: 850, en: 'formulacion', pregunta: 'depende' },
    { tipo: 'tarjeta', x: 300, y: 1105, w: 400, h: 96, texto: 'ENFOQUE', estilo: 'oro', en: 'enfoque' },
    { tipo: 'tarjeta', x: 780, y: 1105, w: 400, h: 96, texto: 'ALCANCE', estilo: 'navy', en: 'alcance' },
    { tipo: 'tarjeta', x: 300, y: 1215, w: 400, h: 96, texto: 'DISEÑO', estilo: 'navy', en: 'diseno' },
    { tipo: 'tarjeta', x: 780, y: 1215, w: 400, h: 96, texto: 'CRITERIOS', estilo: 'blanco', en: 'criterios', visto: 'estudio' },
  ],
  caraAlto: ['necesariamente', 'confiado'],
  caraIdea: 'depende',
  // G · «En mi investigación, por sus características metodológicas, no corresponde formular hipótesis. Por ello,
  //      desarrollé los objetivos y las preguntas de investigación conforme al diseño seleccionado.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'CARACTERÍSTICAS METODOLÓGICAS', estilo: 'navy', en: 'caracteristicas', visto: 'metodologicas+0.2', tam: 40 },
    { tipo: 'tarjeta', x: 540, y: 800, w: 900, h: 104, texto: 'NO CORRESPONDE FORMULAR HIPÓTESIS', estilo: 'blanco', en: 'corresponde', tam: 40 },
    { tipo: 'tarjeta', x: 540, y: 920, w: 900, h: 104, texto: 'OBJETIVOS Y PREGUNTAS', estilo: 'navy', en: 'objetivos', visto: 'preguntas+0.2' },
    { tipo: 'tarjeta', x: 540, y: 1052, w: 780, h: 112, texto: 'CONFORME AL DISEÑO', estilo: 'oro', en: 'conforme', brillo: 'seleccionado' },
  ],
  senala: 'caracteristicas',
  vuelve: 'objetivos',
  yAviso: 1156,
  yTesistaG: 1560,
  // I · «No inventes hipótesis solamente para completar un capítulo. Justifica metodológicamente tu decisión.»
  leccion: [
    { txt: ['INVENTAR HIPÓTESIS', 'PARA RELLENAR'], en: 'inventes', tipo: 'no', expr: 'preocupado' },
    { txt: ['JUSTIFICAR', 'TU DECISIÓN'], en: 'justifica', tipo: 'si', expr: 'confiado' },
  ],
  // J · «¿Tu tesis necesita hipótesis? Coméntanos.»
  ctaIcono: 'comentario',
  tFin: 'comentanos-0.05',
  tSello: 1.3,
  lema: [['comentanos', '¡Coméntanos!', true]],
  claves: {
    s1_pregunta: ['hipótesis', 'formuló'],
    s2_reaccion: ['todas'],
    s3_alto: ['no necesariamente', 'enfoque', 'alcance', 'diseño', 'criterios'],
    s4_respuesta: ['metodológicas', 'no corresponde', 'objetivos', 'diseño seleccionado'],
    s5_leccion: ['inventes', 'justifica'],
    s6_cta: ['hipótesis', 'coméntanos'],
  },
};
