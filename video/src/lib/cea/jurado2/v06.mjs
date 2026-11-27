// «EL JURADO PREGUNTA – NIVEL 2» · Video 6: «¿Por qué utilizaste esa prueba estadística?»
// Tesista de moño y lentes; jurado: el secretario de pelo rizado, la jueza de moño canoso y el presidente del video 1.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 6, slug: 'prueba-estadistica',
  reparto: { ...TESISTAS[6], jurado: [JUECES.secretario, JUECES.juezaMono, JUECES.presidente], placas: ['SECRETARIO', 'PRESIDENTA', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'el-0.12', d2: 'spirman-0.12', f2: 'antes-0.1', g2: 'cada-0.05' },
  tiempos: { alarma: 'azar', pregunta: 'preguntarte', bombilla: 'justificar' },
  piezas: [{ id: 'barras', toma: 'G1', rect: [80, 240, 230, 230], en: 'responde', crece: 'responde' }],
  // 1 · aparecen varias pruebas estadísticas y una queda resaltada
  gancho: [
    { tipo: 'tarjeta', x: 300, y: 690, w: 380, h: 100, texto: 'T DE STUDENT', estilo: 'navy', en: 'no' },
    { tipo: 'tarjeta', x: 780, y: 690, w: 380, h: 100, texto: 'ANOVA', estilo: 'navy', en: 'elijas' },
    { tipo: 'tarjeta', x: 300, y: 845, w: 380, h: 100, texto: 'CHI CUADRADO', estilo: 'navy', en: 'una' },
    { tipo: 'tarjeta', x: 780, y: 845, w: 380, h: 100, texto: 'PEARSON', estilo: 'navy', en: 'prueba' },
    { tipo: 'tarjeta', x: 300, y: 1000, w: 380, h: 100, texto: 'MANN-WHITNEY', estilo: 'navy', en: 'estadistica', apaga: 'azar' },
    { tipo: 'tarjeta', x: 780, y: 1000, w: 380, h: 100, texto: 'SPEARMAN', estilo: 'oro', en: 'estadistica+0.15', luz: 'azar' },
  ],
  // 2 · una base de datos se transforma en un gráfico estadístico
  intro: [
    { tipo: 'datos', x: 300, y: 700, s: 0.62, en: 'quedate' },
    { tipo: 'flecha', de: [400, 700], a: [545, 700], en: 'aprende', dur: 0.45 },
    { tipo: 'barras', x: 770, y: 805, w: 380, h: 230, valores: [0.45, 0.7, 0.55, 0.95], en: 'aprende+0.2' },
  ],
  // 3 · datos, distribución y objetivo de análisis
  info: [
    { tipo: 'tarjeta', x: 540, y: 705, w: 560, h: 110, texto: 'PRUEBA ESTADÍSTICA', estilo: 'oro', icono: 'grafico', en: 'prueba' },
    { tipo: 'flecha', de: [470, 765], a: [270, 870], en: 'objetivos', dur: 0.4 },
    { tipo: 'tarjeta', x: 230, y: 940, w: 290, h: 130, texto: 'OBJETIVOS', sub: 'QUÉ BUSCAS', estilo: 'navy', en: 'objetivos' },
    { tipo: 'flecha', de: [540, 765], a: [540, 870], en: 'tipo', dur: 0.4 },
    { tipo: 'tarjeta', x: 540, y: 940, w: 290, h: 130, texto: 'VARIABLES', sub: 'TIPO', estilo: 'navy', en: 'tipo' },
    { tipo: 'flecha', de: [610, 765], a: [810, 870], en: 'supuestos', dur: 0.4 },
    { tipo: 'tarjeta', x: 850, y: 940, w: 290, h: 130, texto: 'SUPUESTOS', sub: 'QUÉ EXIGE', estilo: 'navy', en: 'supuestos' },
    { tipo: 'curva', x: 850, y: 1180, w: 230, h: 110, en: 'estadisticos' },
  ],
  // 4 · dos opciones: Spearman y Pearson
  p1: [
    { tipo: 'tarjeta', x: 790, y: 640, w: 400, h: 110, texto: 'SPEARMAN', estilo: 'oro', en: 'spirman' },
    { tipo: 'texto', x: 790, y: 730, texto: 'O', tam: 40, color: '#F2C96A', en: 'lugar' },
    { tipo: 'tarjeta', x: 790, y: 820, w: 400, h: 110, texto: 'PEARSON', estilo: 'navy', en: 'pirson' },
  ],
  // 5 · un gráfico de rangos y una correlación
  r1: [
    { tipo: 'dispersion', x: 380, y: 470, w: 430, h: 340, n: 14, rangos: true, en: 'analisis', tendencia: 'monotonica' },
    { tipo: 'tarjeta', x: 800, y: 270, w: 340, h: 100, texto: 'SPEARMAN', estilo: 'oro', en: 'utilice' },
    { tipo: 'chip', x: 800, y: 395, texto: 'ASOCIACIÓN MONOTÓNICA', estilo: 'blanco', tam: 26, en: 'monotonica' },
    { tipo: 'chip', x: 800, y: 500, texto: 'MEDIANTE RANGOS', estilo: 'blanco', tam: 26, en: 'rangos' },
    { tipo: 'chip', x: 800, y: 605, texto: 'SEGÚN TUS DATOS', estilo: 'verde', tam: 26, en: 'caracteristicas' },
  ],
  // 6 · un gráfico con una distribución de datos
  p2: [
    { tipo: 'barras', x: 520, y: 1130, w: 620, h: 330, valores: [0.12, 0.28, 0.52, 0.8, 1.0, 0.8, 0.52, 0.28, 0.12],
      colores: Array(9).fill('rgba(77,134,216,0.75)'), en: 'debes' },
    { tipo: 'curva', x: 520, y: 1130, w: 620, h: 330, en: 'revisar' },
    { tipo: 'leyenda', x: 520, y: 740, texto: 'DISTRIBUCIÓN DE LOS DATOS', en: 'revisar' },
  ],
  preguntaF2: [860, 640, 140, 170],
  // 7 · se resaltan tipo de variable, distribución y supuestos
  r2: [
    { tipo: 'tarjeta', x: 615, y: 300, w: 620, h: 110, texto: 'NIVEL DE MEDICIÓN', estilo: 'blanco', icono: 'tabla', en: 'nivel', luz: 'medicion' },
    { tipo: 'tarjeta', x: 615, y: 445, w: 620, h: 110, texto: 'DISTRIBUCIÓN', estilo: 'blanco', icono: 'curva', en: 'distribucion', luz: 'distribucion+0.2' },
    { tipo: 'tarjeta', x: 615, y: 590, w: 620, h: 110, texto: 'SUPUESTOS DE CADA PRUEBA', estilo: 'blanco', icono: 'visto', en: 'supuestos', luz: 'exige' },
  ],
  cierre: { palabras: [['ESTADÍSTICA', 'navy', 'guarda'], ['SE DEFIENDE', 'oro', 'video']] },
  claves: {
    s1_gancho: ['prueba estadística', 'al azar', 'jurado'],
    s2_intro: ['justificar', 'elección estadística'],
    s3_info: ['objetivos', 'tipo de variables', 'supuestos estadísticos'],
    s4_pregunta: ['Spearman', 'Pearson'],
    s5_respuesta: ['Spearman', 'asociación monotónica', 'rangos', 'características de mis datos'],
    s6_pregunta2: ['revisar', 'prueba'],
    s7_respuesta2: ['nivel de medición', 'distribución', 'supuestos'],
    s8_cta: ['Guarda', 'estadística'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'la', lema: [['la', 'La'], ['estadistica', 'estadística'], ['defiende', 'se defiende', true]],
  musica: { cuidado: 'no', brillo: 'jurado' },
  sonidos: [['s1:no', 'pop'], ['s1:azar', 'focus'], ['s2:aprende', 'swoosh_up'], ['s3:prueba', 'pop'], ['s3:objetivos', 'tap'], ['s3:tipo', 'tap'],
    ['s3:supuestos', 'tap'], ['s4:spirman', 'pop'], ['s4:pirson', 'pop'], ['s5:rangos', 'scan'], ['s5:monotonica', 'swoosh_up'], ['s6:debes', 'pop'],
    ['s7:medicion', 'tap'], ['s7:distribucion', 'tap'], ['s7:supuestos', 'tap'], ['s8:guarda', 'pop'], ['s8:video', 'pop']],
};
