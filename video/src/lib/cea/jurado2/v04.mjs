// «EL JURADO PREGUNTA – NIVEL 2» · Video 4: «¿Qué criterios utilizaste para seleccionar a tus participantes?»
// Tesista de melena negra; jurado: el secretario de pelo rizado, la presidenta y el vocal de barba.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 4, slug: 'criterios-de-seleccion',
  reparto: { ...TESISTAS[4], jurado: [JUECES.secretario, JUECES.presidenta, JUECES.vocal], placas: ['SECRETARIO', 'PRESIDENTA', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'sabes-0.12', d2: 'por-0.1', f2: 'excluiste-0.15', g2: 'del-0.05' },
  tiempos: { alarma: 'investigacion', pregunta: 'explicar', bombilla: 'criterios' },
  piezas: [{ id: 'lupa', toma: 'D2', rect: [650, 745, 190, 190], en: 'seleccionaste' }],
  // 1 · varias siluetas aparecen y algunas quedan fuera del círculo
  gancho: [
    { tipo: 'circulo', x: 540, y: 815, r: 300, ry: 235, punteado: true, en: 'participar' },
    { tipo: 'personas', x: 540, y: 735, n: 8, cols: 4, dx: 150, dy: 170, s: 0.9, en: 'no', fuera: [0, 7], tFuera: 'investigacion', dirFuera: [210, 0], marcaFuera: true },
    { tipo: 'chip', x: 540, y: 1110, texto: '¿QUIÉNES PODÍAN PARTICIPAR?', estilo: 'oro', tam: 30, en: 'tu' },
  ],
  // 2 · dos listas: inclusión y exclusión
  intro: [
    { tipo: 'tarjeta', x: 290, y: 625, w: 400, h: 86, texto: 'INCLUSIÓN', estilo: 'verde', icono: 'visto', en: 'quedate' },
    { tipo: 'chip', x: 290, y: 718, texto: 'Cumple el perfil', tam: 26, en: 'quedate+0.3' },
    { tipo: 'chip', x: 290, y: 790, texto: 'Acepta participar', tam: 26, en: 'quedate+0.5' },
    { tipo: 'tarjeta', x: 790, y: 625, w: 400, h: 86, texto: 'EXCLUSIÓN', estilo: 'rojo', icono: 'cruz', en: 'aprende' },
    { tipo: 'chip', x: 790, y: 718, texto: 'No cumple el perfil', tam: 26, en: 'aprende+0.3' },
    { tipo: 'chip', x: 790, y: 790, texto: 'Fuera del contexto', tam: 26, en: 'aprende+0.5' },
  ],
  // 3 · se iluminan los títulos criterios de inclusión y criterios de exclusión
  info: [
    { tipo: 'tarjeta', x: 540, y: 725, w: 800, h: 120, texto: 'CRITERIOS DE INCLUSIÓN', estilo: 'verde', icono: 'visto', en: 'criterios', luz: 'inclusion', luzFin: 'los_2' },
    { tipo: 'chip', x: 540, y: 838, texto: 'QUIÉNES PUEDEN PARTICIPAR', estilo: 'blanco', tam: 30, en: 'quienes' },
    { tipo: 'personas', x: 540, y: 960, n: 5, cols: 5, dx: 95, s: 0.6, color: '#9BEBC0', en: 'participar' },
    { tipo: 'tarjeta', x: 540, y: 1075, w: 800, h: 120, texto: 'CRITERIOS DE EXCLUSIÓN', estilo: 'rojo', icono: 'cruz', en: 'los_2', luz: 'exclusion' },
    { tipo: 'chip', x: 540, y: 1190, texto: 'QUIÉNES NO CUMPLEN LAS CONDICIONES', estilo: 'blanco', tam: 28, en: 'quienes_2' },
  ],
  // 4 · se destaca un participante dentro del grupo
  p1: [
    { tipo: 'circulo', x: 740, y: 790, r: 270, ry: 200, punteado: true, en: 'que' },
    { tipo: 'personas', x: 740, y: 730, n: 6, cols: 3, dx: 150, dy: 170, s: 0.8, en: 'que', resalta: 4, tResalta: 'seleccionaste' },
  ],
  // 5 · requisitos de participación conectados con el objetivo del estudio
  r1: [
    { tipo: 'tarjeta', x: 330, y: 290, w: 440, h: 100, texto: 'PERFIL DEL PARTICIPANTE', estilo: 'blanco', icono: 'persona', en: 'participantes' },
    { tipo: 'tarjeta', x: 330, y: 430, w: 440, h: 100, texto: 'CARACTERÍSTICAS NECESARIAS', estilo: 'blanco', icono: 'visto', en: 'caracteristicas' },
    { tipo: 'tarjeta', x: 330, y: 570, w: 440, h: 100, texto: 'INFORMACIÓN RELEVANTE', estilo: 'blanco', icono: 'doc', en: 'informacion' },
    { tipo: 'tarjeta', x: 800, y: 430, w: 360, h: 200, texto: ['OBJETIVOS', 'DEL ESTUDIO'], estilo: 'oro', icono: 'objetivo', en: 'objetivos', luz: 'investigacion' },
    { tipo: 'flecha', de: [555, 290], a: [615, 390], en: 'relacionada', dur: 0.4, ancho: 7 },
    { tipo: 'flecha', de: [555, 430], a: [612, 430], en: 'relacionada+0.1', dur: 0.4, ancho: 7 },
    { tipo: 'flecha', de: [555, 570], a: [615, 470], en: 'relacionada+0.2', dur: 0.4, ancho: 7 },
  ],
  // 6 · un participante queda fuera del grupo
  p2: [
    { tipo: 'circulo', x: 500, y: 930, r: 300, ry: 230, punteado: true, en: 'y' },
    { tipo: 'personas', x: 500, y: 870, n: 6, cols: 3, dx: 160, dy: 180, s: 0.85, en: 'y', fuera: [5], tFuera: 'excluiste', dirFuera: [250, 40], marcaFuera: true },
  ],
  preguntaF2: [850, 640, 140, 170],
  // 7 · lista de condiciones no cumplidas
  r2: [
    { tipo: 'tarjeta', x: 560, y: 262, w: 620, h: 90, texto: 'CONDICIONES NO CUMPLIDAS', estilo: 'rojo', icono: 'alerta', en: 'porque' },
    { tipo: 'tarjeta', x: 530, y: 382, w: 560, h: 92, texto: 'CRITERIOS ESTABLECIDOS', estilo: 'blanco', en: 'criterios' },
    { tipo: 'cruz', x: 870, y: 382, r: 26, en: 'establecidos' },
    { tipo: 'tarjeta', x: 530, y: 494, w: 560, h: 92, texto: 'REQUISITOS PARA PARTICIPAR', estilo: 'blanco', en: 'participar' },
    { tipo: 'cruz', x: 870, y: 494, r: 26, en: 'participar+0.3' },
    { tipo: 'tarjeta', x: 530, y: 606, w: 560, h: 92, texto: 'CONDICIONES DEL ESTUDIO', estilo: 'blanco', en: 'condiciones' },
    { tipo: 'cruz', x: 870, y: 606, r: 26, en: 'estudio' },
  ],
  cierre: { palabras: [['INCLUSIÓN', 'navy', 'guarda'], ['EXCLUSIÓN', 'oro', 'video']] },
  claves: {
    s1_gancho: ['participar', 'explicar por qué'],
    s2_intro: ['criterios de selección'],
    s3_info: ['inclusión', 'exclusión', 'condiciones establecidas'],
    s4_pregunta: ['seleccionaste', 'participantes'],
    s5_respuesta: ['características necesarias', 'objetivos'],
    s6_pregunta2: ['excluiste'],
    s7_respuesta2: ['criterios establecidos', 'condiciones del estudio'],
    s8_cta: ['Guarda', 'metodología'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'y', lema: [['domina', 'Domina'], ['cada', 'cada'], ['decision', 'decisión', true]],
  musica: { cuidado: 'no' },
  sonidos: [['s1:no', 'pop'], ['s1:investigacion', 'swipe'], ['s2:quedate', 'pop'], ['s2:aprende', 'pop'], ['s3:inclusion', 'shimmer'], ['s3:exclusion', 'pop'],
    ['s4:seleccionaste', 'focus'], ['s5:objetivos', 'success_small'], ['s6:excluiste', 'swipe'], ['s7:criterios', 'tap'], ['s7:participar', 'tap'],
    ['s7:condiciones', 'tap'], ['s8:guarda', 'pop'], ['s8:video', 'pop']],
};
