// «EL JURADO PREGUNTA – NIVEL 3» · Video 2 — ¿Cómo sabe que su problema de investigación realmente existe?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 2: realidad problemática). Pregunta la secretaria.
export default {
  num: 2,
  slug: 'realidad-problematica',
  titulo: '¿Cómo sabe que su problema de investigación realmente existe?',
  quien: 'secretaria',
  documento: 'CAPÍTULO I',
  // apertura (rehecha a pedido del cliente: «que no se parezca al del video 1»): fantasma entre niebla, «ALERTA
  // PARANORMAL» y «¿TU PROBLEMA EXISTE… O ES UN FANTASMA?» (un problema que solo uno ve: sin evidencias)
  intro: { estilo: 'fantasma', lineas: ['¿TU PROBLEMA EXISTE…', 'O ES UN', 'FANTASMA?'], etiqueta: 'ALERTA PARANORMAL' },
  zooms: ['evidencia', 'demostrarlo'],         // zoom dramático con «¿Qué evidencia tiene para demostrarlo?»
  panico: ['ERROR 404:', 'EVIDENCIA NO ENCONTRADA'],
  sub: 'FUENTE: CONFÍA EN MÍ',                 // el remate de la respuesta floja
  reacciones: [[0, 'cruza'], [1, 'lentes'], [2, 'niega']],  // brazos cruzados · se acomoda los lentes · niega
  rayon: true,                                 // rayón de disco con la respuesta floja
  piezaAlto: { id: 'lupa', rect: [850, 1190, 210, 210], en: 'ini' },
  // E · el búho (con la lupa): «¡Necesitas sustentar esa afirmación con evidencias!»
  alto: [
    { tipo: 'tarjeta', x: 300, y: 790, w: 420, h: 124, texto: 'AFIRMACIÓN', estilo: 'blanco', en: 'afirmacion' },
    { tipo: 'flecha', de: [526, 790], a: [586, 790], en: 'con' },
    { tipo: 'tarjeta', x: 800, y: 790, w: 400, h: 124, texto: 'EVIDENCIAS', estilo: 'oro', en: 'evidencias', visto: 'evidencias+0.35' },
    { tipo: 'documentos', x: 520, y: 1060, titulos: ['DATOS', 'ANTECEDENTES', 'FUENTES'], en: 'evidencias', dx: 190 },
  ],
  caraAlto: ['ini+0.05', 'serio'],
  caraIdea: 'evidencias',
  // G · «La problemática se identificó mediante antecedentes documentales, información del contexto y evidencias
  //      relacionadas con la situación estudiada, lo que permitió justificar la necesidad de investigar.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'ANTECEDENTES DOCUMENTALES', estilo: 'navy', en: 'antecedentes', visto: 'documentales+0.25' },
    { tipo: 'tarjeta', x: 540, y: 800, w: 900, h: 104, texto: 'INFORMACIÓN DEL CONTEXTO', estilo: 'navy', en: 'informacion', visto: 'contexto+0.2' },
    { tipo: 'tarjeta', x: 540, y: 920, w: 900, h: 104, texto: 'EVIDENCIAS DE LA SITUACIÓN', estilo: 'navy', en: 'evidencias', visto: 'estudiada' },
    { tipo: 'tarjeta', x: 540, y: 1052, w: 780, h: 112, texto: 'PROBLEMA FUNDAMENTADO', estilo: 'oro', en: 'justificar', brillo: 'necesidad' },
  ],
  senala: 'antecedentes',
  vuelve: 'justificar',
  yAviso: 1156,
  yTesistaG: 1560,
  // I · «Una investigación no debe partir únicamente de una percepción personal. Debe tener un problema fundamentado.»
  leccion: [
    { txt: ['PERCEPCIÓN', 'PERSONAL'], en: 'percepcion', tipo: 'no', expr: 'preocupado' },
    { txt: ['PROBLEMA', 'FUNDAMENTADO'], en: 'problema', tipo: 'si', expr: 'confiado' },
  ],
  // J · «Guarda este video para tu sustentación.» (la tarjeta de marca entra con «Guarda»)
  ctaIcono: null,
  tFin: 'guarda-0.08',
  tSello: 1.6,
  lema: [['guarda', 'Guarda'], ['este', 'este'], ['video', 'video'], ['para', 'para', true], ['tu', 'tu', true], ['sustentacion', 'sustentación', true]],
  claves: {
    s1_pregunta: ['existe un problema', 'evidencia'],
    s2_reaccion: ['observé'],
    s3_alto: ['sustentar', 'evidencias'],
    s4_respuesta: ['antecedentes documentales', 'información del contexto', 'evidencias', 'justificar'],
    s5_leccion: ['percepción personal', 'problema fundamentado'],
    s6_cta: ['guarda'],
  },
};
