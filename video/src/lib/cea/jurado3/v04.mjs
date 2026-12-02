// «EL JURADO PREGUNTA – NIVEL 3» · Video 4 — ¿Cómo convirtió sus variables en algo que se puede medir?
// (guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf, video 4: operacionalización de variables). Pregunta el presidente.
export default {
  num: 4,
  slug: 'operacionalizacion-de-variables',
  titulo: '¿Cómo convirtió sus variables en algo que se puede medir?',
  quien: 'presidente',
  documento: 'MATRIZ',
  // apertura: ventana de error que se «cuelga» y deja estela («¡CUIDADO CUANDO SUSTENTES!»), sale como TV que se apaga
  intro: {
    estilo: 'error', lineas: ['¡CUIDADO CUANDO', 'SUSTENTES!'], sub: 'El jurado te puede preguntar esto.',
    avisos: [
      { x: 690, y: 400, rot: 0.06, titulo: 'ADVERTENCIA', lineas: ['VARIABLES', 'NO MEDIBLES'] },
      { x: 390, y: 1400, rot: -0.05, titulo: 'JURADO.EXE', lineas: ['PREGUNTANDO…'] },
    ],
  },
  destello: [557, 902, 0.62],
  zooms: ['convertirlas', 'medibles'],
  panico: ['CARGANDO RESPUESTA…', '1 %'],
  sub: 'MÉTODO: AL TANTEO',
  reacciones: [[0, 'cruza'], [1, 'lentes'], [2, 'niega']],
  rayon: true,
  // E · «¡Te faltó explicar el proceso!» (el proceso que faltó: cuatro bloques vacíos)
  alto: [
    { tipo: 'ilustracion', dibujo: 'escalera', vacia: true, x: 540, y: 1200, en: 'explicar+0.12', bw: 226, gap: 14, h0: 130, dh: 56,
      pasos: [{}, {}, {}, {}] },
    { tipo: 'tarjeta', x: 540, y: 740, w: 640, h: 124, texto: 'EL PROCESO', estilo: 'oro', en: 'proceso-0.12', brillo: 'proceso' },
  ],
  caraAlto: ['ini+0.05', 'serio'],
  caraIdea: 'proceso',
  // G · «Primero identifiqué las dimensiones de cada variable, después establecí los indicadores correspondientes y
  //      finalmente los traduje en ítems que permiten recoger información de acuerdo con la definición operacional.»
  respuesta: [
    { tipo: 'ilustracion', dibujo: 'escalera', x: 540, y: 1112, en: 'primero', etiquetas: 'arriba', bw: 226, gap: 14, h0: 130, dh: 56, tam: 28,
      pasos: [{ txt: 'VARIABLE', en: 'primero' }, { txt: 'DIMENSIONES', en: 'dimensiones' }, { txt: 'INDICADORES', en: 'indicadores' }, { txt: 'ÍTEMS', en: 'items' }] },
    { tipo: 'tarjeta', x: 540, y: 648, w: 860, h: 104, texto: 'DEFINICIÓN OPERACIONAL', estilo: 'oro', en: 'definicion', brillo: 'operacional' },
  ],
  senala: 'dimensiones',
  vuelve: 'items',
  yAviso: 1168,
  yTesistaG: 1590,
  // I · «¡Así demuestras que tus variables no están solamente escritas, sino que tienen una forma de medición!»
  leccion: [
    { txt: ['VARIABLES', 'SOLO ESCRITAS'], en: 'solamente', tipo: 'no', expr: 'preocupado' },
    { txt: ['UNA FORMA', 'DE MEDICIÓN'], en: 'tienen', tipo: 'si', expr: 'confiado' },
  ],
  // J · «Síguenos para aprender metodología de investigación.» (la tarjeta de marca entra con «Síguenos»)
  ctaIcono: null,
  tFin: 'siguenos-0.08',
  tSello: 1.6,
  lema: [['siguenos', 'Síguenos'], ['para', 'para'], ['aprender', 'aprender'], ['metodologia', 'metodología', true], ['de', 'de', true], ['investigacion', 'investigación', true]],
  claves: {
    s1_pregunta: ['variables', 'indicadores medibles'],
    s2_reaccion: ['algunas preguntas'],
    s3_alto: ['proceso'],
    s4_respuesta: ['dimensiones', 'indicadores', 'ítems', 'definición operacional'],
    s5_leccion: ['escritas', 'forma de medición'],
    s6_cta: ['síguenos', 'metodología'],
  },
};
