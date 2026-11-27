// «EL JURADO PREGUNTA – NIVEL 2» · Video 5: «¿Cómo garantizaste la ética en tu investigación?»
// Tesista de pelo corto y saco azul; jurado: la jueza de melena castaña, el juez de lentes y el vocal calvo.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 5, slug: 'etica-en-la-investigacion',
  reparto: { ...TESISTAS[5], jurado: [JUECES.juezaMelena, JUECES.juezLentes, JUECES.vocal2], placas: ['SECRETARIA', 'PRESIDENTE', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'cuestionar-0.12', d2: 'como-0.1', f2: 'informacion-0.12', g2: 'de-0.05' },
  tiempos: { alarma: 'tambien', pregunta: 'etica', bombilla: 'eticas' },
  piezas: [
    { id: 'candado', toma: 'A1', rect: [620, 650, 330, 330], en: 'tambien', cierra: 'puede', luz: 'puede' },
    { id: 'candado', toma: 'F2', rect: [440, 950, 200, 200], en: 'informacion', cierra: 'proporcionaron' },
  ],
  // 1 · un documento de investigación recibe un sello de ética y aparece un candado
  gancho: [
    { tipo: 'documento', x: 390, y: 820, w: 330, h: 430, titulo: 'INVESTIGACIÓN', renglones: 7, en: 0.05 },
    { tipo: 'chip', x: 390, y: 1085, texto: 'RESULTADOS', estilo: 'blanco', tam: 28, en: 'resultados' },
    { tipo: 'sello', x: 390, y: 860, texto: 'ÉTICA', color: '#3FC07E', tam: 52, en: 'tambien+0.15' },
  ],
  // 2 · consentimiento, privacidad y confidencialidad
  intro: [
    { tipo: 'tarjeta', x: 200, y: 690, w: 320, h: 120, texto: 'CONSENTIMIENTO', sub: 'INFORMADO', estilo: 'navy', en: 'quedate' },
    { tipo: 'tarjeta', x: 540, y: 690, w: 320, h: 120, texto: 'PRIVACIDAD', sub: 'DE LOS DATOS', estilo: 'navy', en: 'aprende' },
    { tipo: 'tarjeta', x: 880, y: 690, w: 320, h: 120, texto: 'CONFIDENCIALIDAD', sub: 'DE LA IDENTIDAD', estilo: 'oro', en: 'explicar' },
  ],
  // 3 · un candado protege una base de datos y un documento de consentimiento
  info: [
    { tipo: 'chip', x: 540, y: 680, texto: 'PARTICIPACIÓN VOLUNTARIA', estilo: 'verde', tam: 30, en: 'participacion' },
    { tipo: 'documento', x: 330, y: 950, w: 300, h: 380, titulo: 'CONSENTIMIENTO', renglones: 5, en: 'consentimiento', visto: 'informado' },
    { tipo: 'datos', x: 750, y: 930, s: 0.95, en: 'proteccion', candado: 'datos' },
    { tipo: 'chip', x: 750, y: 1160, texto: 'PROTECCIÓN DE DATOS', estilo: 'oro', tam: 28, en: 'datos' },
  ],
  // 4 · aparece un documento de consentimiento
  p1: [
    { tipo: 'documento', x: 760, y: 770, w: 300, h: 370, titulo: 'CONSENTIMIENTO', renglones: 5, en: 'como', luz: 'consentimiento' },
  ],
  // 5 · el documento se firma y aparece la marca de participación voluntaria
  r1: [
    { tipo: 'documento', x: 420, y: 495, w: 330, h: 420, titulo: 'CONSENTIMIENTO INFORMADO', renglones: 4, en: 'informe', firma: 'consentimiento',
      sello: { texto: 'VOLUNTARIO', en: 'recolectar', dy: 30, color: '#3FC07E', tam: 36 } },
    { tipo: 'tarjeta', x: 800, y: 320, w: 360, h: 110, texto: 'PROPÓSITO DEL ESTUDIO', estilo: 'blanco', icono: 'objetivo', en: 'proposito' },
    { tipo: 'tarjeta', x: 800, y: 460, w: 360, h: 110, texto: 'ANTES DE RECOLECTAR', estilo: 'blanco', icono: 'datos', en: 'antes' },
    { tipo: 'visto', x: 800, y: 590, r: 30, en: 'informacion' },
  ],
  // 6 · una base de datos se cierra con un candado
  p2: [
    { tipo: 'datos', x: 540, y: 860, s: 1.15, en: 'informacion' },
    { tipo: 'chip', x: 540, y: 1185, texto: '¿CÓMO LA PROTEGISTE?', estilo: 'oro', tam: 30, en: 'proporcionaron' },
  ],
  preguntaF2: [860, 640, 140, 170],
  // 7 · los datos se muestran codificados y protegidos
  r2: [
    { tipo: 'datos', x: 330, y: 430, s: 0.95, en: 'protegi', codigo: 'recopilada', candado: 'evite' },
    { tipo: 'chip', x: 330, y: 640, texto: 'CODIFICADOS', estilo: 'blanco', tam: 26, en: 'recopilada' },
    { tipo: 'tarjeta', x: 780, y: 380, w: 380, h: 110, texto: 'DATOS PERSONALES', estilo: 'navy', icono: 'candado', en: 'divulgar' },
    { tipo: 'chip', x: 780, y: 505, texto: 'NO SE DIVULGAN', estilo: 'rojo', tam: 28, en: 'personales' },
    { tipo: 'visto', x: 780, y: 615, r: 28, en: 'participantes' },
  ],
  cierre: { palabras: [['ÉTICA', 'navy', 'buena'], ['RESPONSABILIDAD', 'oro', 'demuestra']] },
  claves: {
    s1_gancho: ['jurado', 'resultados', 'ética'],
    s2_intro: ['medidas éticas'],
    s3_info: ['participación voluntaria', 'consentimiento', 'protección de los datos'],
    s4_pregunta: ['consentimiento'],
    s5_respuesta: ['propósito del estudio', 'consentimiento', 'antes de recolectar'],
    s6_pregunta2: ['protegiste', 'información'],
    s7_respuesta2: ['Protegí la información', 'datos personales'],
    s8_cta: ['responsabilidad', 'Comparte'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'comparte', lema: [['demuestra', 'Demuestra'], ['responsabilidad', 'responsabilidad', true]],
  musica: { cuidado: 'el', brillo: 'jurado' },
  sonidos: [['s1:resultados', 'pop'], ['s1:tambien', 'paper'], ['s1:puede', 'tap'], ['s2:quedate', 'pop'], ['s2:aprende', 'pop'], ['s2:explicar', 'pop'],
    ['s3:participacion', 'pop'], ['s3:consentimiento', 'paper'], ['s3:datos', 'tap'], ['s5:informe', 'paper'], ['s5:consentimiento', 'scribble'],
    ['s5:recolectar', 'pop'], ['s6:proporcionaron', 'tap'], ['s7:recopilada', 'typing'], ['s7:divulgar', 'swipe'], ['s8:buena', 'pop'], ['s8:demuestra', 'pop']],
};
