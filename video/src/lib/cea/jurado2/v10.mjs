// «EL JURADO PREGUNTA – NIVEL 2» · Video 10: «¿Hasta dónde puedes generalizar los resultados de tu investigación?»
// Tesista de pelo rizado y saco azul marino; jurado: el juez de barba, la jueza de moño canoso y la jueza de melena.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 10, slug: 'generalizar-resultados',
  reparto: { ...TESISTAS[10], jurado: [JUECES.vocal, JUECES.juezaMono, JUECES.juezaMelena], placas: ['SECRETARIO', 'PRESIDENTA', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'cualquier-0.1', d2: 'si_2-0.1', f2: 'otra-0.1', g2: 'son-0.05' },
  tiempos: { alarma: 'generalizarse', pregunta: 'poblacion', bombilla: 'pregunta' },
  alarmaRoja: 'generalizarse',
  piezas: [{ id: 'alerta', toma: 'A1', rect: [500, 650, 180, 180], en: 'generalizarse', roja: 'generalizarse' }],
  // 1 · un grupo pequeño y una flecha que intenta abarcar a toda la población; se detiene con una alerta
  gancho: [
    { tipo: 'circulo', x: 230, y: 815, r: 165, ry: 185, en: 'cuidado' },
    { tipo: 'personas', x: 230, y: 770, n: 4, cols: 2, dx: 120, dy: 150, s: 0.85, color: '#F2C96A', en: 'cuidado' },
    { tipo: 'personas', x: 830, y: 690, n: 15, cols: 5, dx: 66, dy: 115, s: 0.52, color: '#8DC2FF', en: 'todos', dt: 0.03 },
    { tipo: 'chip', x: 230, y: 1050, texto: 'MUESTRA', estilo: 'oro', tam: 28, en: 'cuidado' },
    { tipo: 'chip', x: 830, y: 1050, texto: 'POBLACIÓN', estilo: 'blanco', tam: 28, en: 'todos' },
    { tipo: 'flecha', de: [365, 800], a: [520, 760], en: 'pueden', dur: 0.8, curva: -30 },
  ],
  // 2 · una muestra y luego una población más amplia
  intro: [
    { tipo: 'chip', x: 300, y: 600, texto: 'MUESTRA', estilo: 'oro', tam: 26, en: 'quedate' },
    { tipo: 'personas', x: 300, y: 735, n: 3, cols: 3, dx: 80, s: 0.7, color: '#F2C96A', en: 'quedate' },
    { tipo: 'chip', x: 770, y: 600, texto: 'POBLACIÓN', estilo: 'blanco', tam: 26, en: 'responder' },
    { tipo: 'personas', x: 770, y: 700, n: 12, cols: 6, dx: 62, dy: 95, s: 0.48, color: '#8DC2FF', en: 'responder', dt: 0.04 },
  ],
  // 3 · se resaltan diseño, muestreo y participantes
  info: [
    { tipo: 'chip', x: 540, y: 680, texto: 'GENERALIZACIÓN', estilo: 'oro', tam: 34, en: 'generalizacion' },
    { tipo: 'tarjeta', x: 540, y: 800, w: 620, h: 115, texto: 'DISEÑO', estilo: 'navy', icono: 'tabla', en: 'diseno', luz: 'diseno+0.1', luzFin: 'muestreo' },
    { tipo: 'tarjeta', x: 540, y: 945, w: 620, h: 115, texto: 'MUESTREO', estilo: 'navy', icono: 'persona', en: 'muestreo', luz: 'muestreo+0.1', luzFin: 'caracteristicas' },
    { tipo: 'tarjeta', x: 540, y: 1090, w: 620, h: 115, texto: 'PARTICIPANTES', sub: 'CARACTERÍSTICAS', estilo: 'navy', icono: 'persona', en: 'caracteristicas', luz: 'participantes' },
  ],
  // 4 · una muestra se conecta con una población
  p1: [
    { tipo: 'personas', x: 560, y: 720, n: 3, cols: 1, dy: 95, s: 0.6, color: '#F2C96A', en: 'tus' },
    { tipo: 'flecha', de: [630, 760], a: [760, 760], en: 'sirven', dur: 0.5 },
    { tipo: 'personas', x: 900, y: 680, n: 9, cols: 3, dx: 70, dy: 100, s: 0.5, color: '#8DC2FF', en: 'otras', dt: 0.04 },
    { tipo: 'chip', x: 760, y: 935, texto: '¿OTRAS POBLACIONES?', estilo: 'oro', tam: 30, en: 'poblaciones' },
  ],
  // 5 · el grupo estudiado y su contexto
  r1: [
    { tipo: 'circulo', x: 520, y: 465, r: 330, ry: 225, en: 'dentro', luz: 'condiciones' },
    { tipo: 'leyenda', x: 520, y: 290, texto: 'POBLACIÓN ESTUDIADA', en: 'poblacion' },
    { tipo: 'personas', x: 520, y: 450, n: 6, cols: 3, dx: 110, dy: 140, s: 0.68, color: '#F2C96A', en: 'resultados' },
    { tipo: 'chip', x: 520, y: 650, texto: 'CONDICIONES ESTUDIADAS', estilo: 'blanco', tam: 26, en: 'condiciones' },
    { tipo: 'chip', x: 905, y: 300, texto: 'DISEÑO', estilo: 'oro', tam: 26, en: 'diseno' },
    { tipo: 'chip', x: 905, y: 400, texto: 'MUESTREO', estilo: 'oro', tam: 26, en: 'muestreo' },
  ],
  // 6 · una población diferente y un signo de interrogación
  p2: [
    { tipo: 'tarjeta', x: 480, y: 760, w: 470, h: 115, texto: 'OTRA INSTITUCIÓN', estilo: 'navy', icono: 'institucion', en: 'otra' },
    { tipo: 'personas', x: 480, y: 990, n: 8, cols: 4, dx: 105, dy: 130, s: 0.7, color: '#9BEBC0', en: 'institucion' },
  ],
  preguntaF2: [850, 700, 150, 180],
  // 7 · se comparan dos contextos y se resaltan sus características
  r2: [
    { tipo: 'tarjeta', x: 330, y: 280, w: 380, h: 100, texto: 'TU CONTEXTO', estilo: 'navy', en: 'mis' },
    { tipo: 'chip', x: 330, y: 395, texto: 'REFERENCIA', estilo: 'oro', tam: 26, en: 'referencia' },
    { tipo: 'tarjeta', x: 770, y: 280, w: 380, h: 100, texto: 'OTRO CONTEXTO', estilo: 'azul', en: 'evaluar' },
    { tipo: 'chip', x: 330, y: 490, texto: 'CONDICIONES', estilo: 'blanco', tam: 26, en: 'condiciones' },
    { tipo: 'chip', x: 770, y: 490, texto: 'CONDICIONES', estilo: 'blanco', tam: 26, en: 'condiciones+0.15' },
    { tipo: 'chip', x: 550, y: 610, texto: '¿SON COMPARABLES?', estilo: 'verde', tam: 30, en: 'comparables' },
  ],
  cierre: { palabras: [['DEFIENDE', 'navy', 'defiende'], ['CON CRITERIO', 'oro', 'criterio']] },
  claves: {
    s1_gancho: ['Cuidado', 'generalizarse', 'cualquier población'],
    s2_intro: ['pregunta del jurado'],
    s3_info: ['diseño', 'muestreo', 'participantes'],
    s4_pregunta: ['otras poblaciones'],
    s5_respuesta: ['población', 'condiciones estudiadas', 'diseño y muestreo'],
    s6_pregunta2: ['otra institución', 'hallazgos'],
    s7_respuesta2: ['referencia', 'condiciones de su contexto', 'comparables'],
    s8_cta: ['criterio', 'Síguenos'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'siguenos', lema: [['siguenos', 'Síguenos'], ['para', 'para más'], ['consejos', 'consejos', true]],
  musica: { cuidado: 'cuidado' },
  sonidos: [['s1:cuidado', 'pop'], ['s1:todos', 'pop'], ['s1:pueden', 'swoosh_up'], ['s1:generalizarse', 'impact', 0.32], ['s2:quedate', 'pop'],
    ['s2:responder', 'pop'], ['s3:diseno', 'tap'], ['s3:muestreo', 'tap'], ['s3:participantes', 'tap'], ['s4:sirven', 'swipe'], ['s5:resultados', 'pop'],
    ['s5:dentro', 'scan'], ['s5:muestreo', 'success_small'], ['s6:institucion', 'pop'], ['s7:referencia', 'tap'], ['s7:evaluar', 'tap'],
    ['s7:comparables', 'success_small'], ['s8:defiende', 'pop'], ['s8:criterio', 'pop']],
};
