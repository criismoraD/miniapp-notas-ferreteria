// «EL JURADO PREGUNTA – NIVEL 3» · Video 7 — ¿Qué hizo para proteger la información de sus participantes?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 7: ética en la investigación). Pregunta el presidente.
export default {
  num: 7,
  slug: 'etica-y-participantes',
  titulo: '¿Qué hizo para proteger la información de sus participantes?',
  quien: 'presidente',
  documento: 'ÉTICA',
  // apertura: bomba con la mecha encendida («¡POR ESTA RESPUESTA TE PUEDEN DESAPROBAR!») que explota al salir
  intro: { estilo: 'bomba', lineas: ['POR ESTA RESPUESTA', 'TE PUEDEN', 'DESAPROBAR'] },
  destello: [557, 902, 0.62],
  zooms: ['garantizo', 'perjudicados'],
  panico: ['¿ÉTICA?', 'NO ESTABA EN EL TEMARIO'],
  sub: 'PROTOCOLO: NINGUNO',
  reacciones: [[0, 'cruza'], [1, 'ceja'], [2, 'niega']],
  grillos: true,
  // E · «¡Debes explicar cómo protegiste sus derechos y su información!» (consentimiento informado y un candado 3D)
  piezaAlto: { id: 'candado', rect: [640, 690, 300, 300], en: 'protegiste', cierra: 'informacion' },
  alto: [
    { tipo: 'ilustracion', dibujo: 'consentimiento', x: 330, y: 930, en: 'como', visto: 'derechos', firma: 'protegiste' },
    { tipo: 'tarjeta', x: 790, y: 1070, w: 360, h: 100, texto: 'DERECHOS', estilo: 'blanco', en: 'derechos', visto: 'derechos+0.3' },
    { tipo: 'tarjeta', x: 790, y: 1186, w: 360, h: 100, texto: 'INFORMACIÓN', estilo: 'oro', en: 'informacion', tam: 38 },
  ],
  caraAlto: ['ini+0.05', 'serio'],
  caraIdea: 'derechos',
  // G · «Se informó a los participantes sobre el propósito del estudio, se respetó su participación voluntaria y se
  //      protegió la confidencialidad de la información recopilada, de acuerdo con las disposiciones éticas aplicables.»
  respuesta: [
    { tipo: 'tarjeta', x: 540, y: 680, w: 900, h: 104, texto: 'PROPÓSITO INFORMADO', estilo: 'navy', en: 'informo', visto: 'estudio' },
    { tipo: 'tarjeta', x: 540, y: 800, w: 900, h: 104, texto: 'PARTICIPACIÓN VOLUNTARIA', estilo: 'navy', en: 'participacion', visto: 'voluntaria+0.2' },
    { tipo: 'tarjeta', x: 540, y: 920, w: 900, h: 104, texto: 'CONFIDENCIALIDAD', estilo: 'oro', en: 'confidencialidad', brillo: 'recopilada' },
    { tipo: 'tarjeta', x: 540, y: 1052, w: 780, h: 104, texto: 'DISPOSICIONES ÉTICAS', estilo: 'blanco', en: 'disposiciones', visto: 'aplicables' },
  ],
  senala: 'informo',
  vuelve: 'confidencialidad',
  yAviso: 1156,
  yTesistaG: 1560,
  // I · «Investigar no significa solamente obtener datos. También significa respetar a quienes los proporcionan.»
  leccion: [
    { txt: ['SOLO OBTENER', 'DATOS'], en: 'solamente', tipo: 'no', expr: 'preocupado' },
    { txt: ['RESPETAR A LOS', 'PARTICIPANTES'], en: 'respetar', tipo: 'si', expr: 'confiado' },
  ],
  // J · «La ética también forma parte de tu tesis.»
  ctaIcono: null,
  tFin: 'la-0.08',
  tSello: 1.4,
  lema: [['la', 'La'], ['etica', 'ética'], ['tambien', 'también'], ['forma', 'forma'], ['parte', 'parte'], ['de', 'de', true], ['tu', 'tu', true], ['tesis', 'tesis', true]],
  claves: {
    s1_pregunta: ['participantes', 'perjudicados'],
    s2_reaccion: ['solamente'],
    s3_alto: ['derechos', 'información'],
    s4_respuesta: ['propósito', 'participación voluntaria', 'confidencialidad', 'disposiciones éticas'],
    s5_leccion: ['obtener datos', 'respetar'],
    s6_cta: ['ética', 'tu tesis'],
  },
};
