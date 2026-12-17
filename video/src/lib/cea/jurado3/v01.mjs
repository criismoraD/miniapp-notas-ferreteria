// «EL JURADO PREGUNTA – NIVEL 3» · Video 1 — ¿Por qué delimitaste tu investigación en ese lugar y no en otro?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 1: delimitación espacial). Pregunta el presidente.
export default {
  num: 1,
  slug: 'delimitacion-del-lugar',
  titulo: '¿Por qué delimitaste tu investigación en ese lugar y no en otro?',
  quien: 'presidente',
  documento: 'TESIS',
  destello: [557, 902, 0.62],                  // brillo en los lentes del presidente (x, y de escena, momento)
  zooms: ['no', 'otra'],                       // zoom dramático en escalones con «…y no en otra?»
  panico: 'MODO PÁNICO: ACTIVADO',
  sub: 'RESPUESTA DÉBIL',
  reacciones: [[0, 'ceja'], [1, 'lentes'], [2, 'cruza']],   // cejas arriba · se acomoda los lentes · brazos cruzados
  grillos: true,                               // «cri… cri…» (silencio incómodo)
  piezaAlto: { id: 'advertencia', rect: [880, 1240, 170, 170], en: 'cuidado' },
  // E · el búho: «¡Cuidado! El acceso no es la única justificación. Debes explicar por qué ese contexto es pertinente
  //      para tu problema de investigación.»
  alto: [
    { tipo: 'tarjeta', x: 280, y: 740, w: 380, h: 120, texto: 'ACCESO', estilo: 'blanco', en: 'acceso' },
    { tipo: 'distinto', x: 540, y: 740, en: 'unica', tam: 78 },
    { tipo: 'tarjeta', x: 800, y: 740, w: 380, h: 120, texto: 'JUSTIFICACIÓN', estilo: 'navy', en: 'justificacion', tam: 40 },
    { tipo: 'tarjeta', x: 540, y: 935, w: 760, h: 124, texto: 'CONTEXTO PERTINENTE', estilo: 'oro', en: 'contexto', brillo: 'pertinente' },
    { tipo: 'flecha', de: [540, 1004], a: [540, 1066], en: 'para' },
    { tipo: 'tarjeta', x: 540, y: 1132, w: 860, h: 118, texto: 'TU PROBLEMA DE INVESTIGACIÓN', estilo: 'blanco', en: 'problema', visto: 'investigacion' },
  ],
  caraAlto: ['acceso', 'preocupado'],
  caraIdea: 'contexto',
  // G · «Elegí esta institución porque presenta las características relacionadas con el problema que deseo estudiar y
  //      constituye un contexto pertinente para alcanzar mis objetivos.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 690, w: 900, h: 112, texto: 'CARACTERÍSTICAS DEL PROBLEMA', estilo: 'navy', en: 'caracteristicas', visto: 'estudiar' },
    { tipo: 'tarjeta', x: 540, y: 822, w: 900, h: 112, texto: 'CONTEXTO PERTINENTE', estilo: 'oro', en: 'contexto', visto: 'pertinente+0.2' },
    { tipo: 'tarjeta', x: 540, y: 954, w: 900, h: 112, texto: 'TUS OBJETIVOS', estilo: 'blanco', en: 'objetivos', visto: 'objetivos+0.35' },
  ],
  senala: 'caracteristicas',
  vuelve: 'objetivos',
  yAviso: 1062,
  yTesistaG: 1480,
  // I · «Recuerda: no confundas facilidad de acceso con justificación científica.»
  leccion: [
    { txt: ['FACILIDAD', 'DE ACCESO'], en: 'facilidad', tipo: 'no', expr: 'preocupado' },
    { txt: ['JUSTIFICACIÓN', 'CIENTÍFICA'], en: 'justificacion', tipo: 'si', expr: 'confiado' },
  ],
  // J · «¿Tu jurado también te preguntaría esto? Síguenos para prepararte.»
  ctaIcono: 'comentario',
  tFin: 'siguenos-0.05',
  tSello: 0.95,
  lema: [['siguenos', 'Síguenos'], ['para', 'para', true], ['prepararte', 'prepararte', true]],
  claves: {
    s1_pregunta: ['esta institución', 'no en otra'],
    s2_reaccion: ['me permitieron'],
    s3_alto: ['acceso', 'única justificación', 'contexto', 'pertinente', 'problema'],
    s4_respuesta: ['características', 'problema', 'contexto pertinente', 'objetivos'],
    s5_leccion: ['facilidad de acceso', 'justificación científica'],
    s6_cta: ['tu jurado', 'síguenos'],
  },
};
