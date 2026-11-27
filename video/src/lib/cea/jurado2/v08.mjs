// «EL JURADO PREGUNTA – NIVEL 2» · Video 8: «¿Por qué tus resultados son diferentes a los de otros autores?»
// Tesista de coleta negra; jurado: la jueza de melena castaña, el presidente del video 1 y el secretario de pelo rizado.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 8, slug: 'resultados-diferentes-a-otros-autores',
  reparto: { ...TESISTAS[8], jurado: [JUECES.juezaMelena, JUECES.presidente, JUECES.secretario], placas: ['SECRETARIA', 'PRESIDENTE', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'eso-0.12', d2: 'resultados-0.1', f2: 'tu-0.1', g2: 'el_2-0.05' },
  tiempos: { alarma: 'coinciden', pregunta: 'investigaste', bombilla: 'defender' },
  piezas: [
    { id: 'barrasA', toma: 'A1', rect: [90, 600, 420, 400], en: 0.05, crece: 'resultados' },
    { id: 'barrasB', toma: 'A1', rect: [570, 600, 420, 400], en: 'con', crece: 'otros' },
    { id: 'lupa', toma: 'F2', rect: [445, 770, 250, 250], en: 'tu+0.1' },
    { id: 'escudo', toma: 'G1', rect: [80, 250, 240, 260], en: 'sustento', luz: 'realizado' },
  ],
  // 1 · dos gráficos de investigaciones diferentes con resultados distintos
  gancho: [
    { tipo: 'chip', x: 300, y: 1035, texto: 'TU ESTUDIO', estilo: 'oro', tam: 30, en: 'resultados' },
    { tipo: 'chip', x: 780, y: 1035, texto: 'OTRO ESTUDIO', estilo: 'blanco', tam: 30, en: 'otros' },
    { tipo: 'chip', x: 540, y: 1135, texto: 'NO COINCIDEN', estilo: 'rojo', tam: 30, en: 'coinciden' },
  ],
  // 2 · dos investigaciones y una lupa
  intro: [
    { tipo: 'documento', x: 300, y: 700, w: 230, h: 260, titulo: 'ESTUDIO A', renglones: 3, en: 'quedate', rot: -0.05 },
    { tipo: 'documento', x: 780, y: 700, w: 230, h: 260, titulo: 'ESTUDIO B', renglones: 3, en: 'aprende', rot: 0.05 },
    { tipo: 'lupa', x: 300, y: 690, r: 62, en: 'diferencias', ruta: [['entre', 780, 690]] },
  ],
  // 3 · se comparan población, contexto y metodología
  info: [
    { tipo: 'tabla', x: 100, y: 670, cols: [320, 280, 280], alto: 92, tam: 30, en: 'resultados', dt: 0.3,
      filas: [['', 'TU ESTUDIO', 'OTRO ESTUDIO'], ['POBLACIÓN', 'Muestra A', 'Muestra B'], ['CONTEXTO', 'Contexto A', 'Contexto B'], ['METODOLOGÍA', 'Método A', 'Método B']],
      resalta: [{ fila: 1, en: 'poblacion' }, { fila: 2, en: 'contexto' }, { fila: 3, en: 'metodologicas' }] },
    { tipo: 'chip', x: 540, y: 1135, texto: 'LOS RESULTADOS PUEDEN VARIAR', estilo: 'oro', tam: 30, en: 'variar' },
  ],
  // 4 · se iluminan dos resultados diferentes
  p1: [
    { tipo: 'tarjeta', x: 605, y: 690, w: 290, h: 150, texto: 'ALTO', sub: 'RESULTADO A', estilo: 'navy', en: 'resultados', luz: 'contradictorios' },
    { tipo: 'tarjeta', x: 905, y: 690, w: 260, h: 150, texto: 'BAJO', sub: 'RESULTADO B', estilo: 'oro', en: 'resultados+0.2', luz: 'contradictorios' },
    { tipo: 'chip', x: 760, y: 870, texto: '¿CONTRADICTORIOS?', estilo: 'rojo', tam: 32, en: 'contradictorios' },
  ],
  // 5 · los resultados se conectan con diferentes contextos de investigación
  r1: [
    { tipo: 'tarjeta', x: 330, y: 290, w: 380, h: 110, texto: 'RESULTADO A', estilo: 'navy', en: 'diferencias' },
    { tipo: 'tarjeta', x: 760, y: 290, w: 380, h: 110, texto: 'RESULTADO B', estilo: 'oro', en: 'diferencias+0.2' },
    { tipo: 'flecha', de: [330, 350], a: [330, 445], en: 'muestras', dur: 0.4 },
    { tipo: 'flecha', de: [760, 350], a: [760, 445], en: 'muestras+0.15', dur: 0.4 },
    { tipo: 'tarjeta', x: 330, y: 520, w: 380, h: 130, texto: ['MUESTRA A', 'CONTEXTO A'], estilo: 'blanco', en: 'muestras', luz: 'condiciones' },
    { tipo: 'tarjeta', x: 760, y: 520, w: 380, h: 130, texto: ['MUESTRA B', 'CONTEXTO B'], estilo: 'blanco', en: 'contextos', luz: 'condiciones' },
    { tipo: 'chip', x: 560, y: 655, texto: 'INTERPRETAR SEGÚN SUS CONDICIONES', estilo: 'verde', tam: 26, en: 'interpretarse' },
  ],
  // 6 · una lupa sobre dos artículos científicos
  p2: [
    { tipo: 'documento', x: 380, y: 900, w: 280, h: 360, titulo: 'ARTÍCULO A', renglones: 5, en: 'y', rot: -0.04 },
    { tipo: 'documento', x: 720, y: 900, w: 280, h: 360, titulo: 'ARTÍCULO B', renglones: 5, en: 'como', rot: 0.04 },
  ],
  preguntaF2: [870, 640, 130, 160],
  // 7 · se destacan procedimiento, calidad de los datos y análisis
  r2: [
    { tipo: 'tarjeta', x: 640, y: 300, w: 600, h: 110, texto: 'PROCEDIMIENTO APLICADO', estilo: 'blanco', icono: 'doc', en: 'procedimiento', luz: 'aplicado' },
    { tipo: 'tarjeta', x: 640, y: 445, w: 600, h: 110, texto: 'CALIDAD DE LOS DATOS', estilo: 'blanco', icono: 'datos', en: 'calidad', luz: 'datos' },
    { tipo: 'tarjeta', x: 640, y: 590, w: 600, h: 110, texto: 'ANÁLISIS REALIZADO', estilo: 'blanco', icono: 'grafico', en: 'analisis', luz: 'realizado' },
  ],
  cierre: { palabras: [['DISCUTE', 'oro', 'discutir'], ['TUS RESULTADOS', 'navy', 'resultados']] },
  claves: {
    s1_gancho: ['no coinciden', 'investigaste mal'],
    s2_intro: ['defender las diferencias'],
    s3_info: ['población', 'contexto', 'metodológicas'],
    s4_pregunta: ['resultados contradictorios'],
    s5_respuesta: ['características de las muestras', 'contextos analizados', 'condiciones'],
    s6_pregunta2: ['válido'],
    s7_respuesta2: ['procedimiento aplicado', 'calidad de los datos', 'análisis realizado'],
    s8_cta: ['discutir', 'Guarda'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'guarda', lema: [['aprende', 'Aprende a'], ['discutir', 'discutir tus'], ['resultados', 'resultados', true]],
  musica: { cuidado: 'tus' },
  sonidos: [['s1:resultados', 'pop'], ['s1:otros', 'pop'], ['s1:coinciden', 'focus'], ['s2:quedate', 'paper'], ['s2:diferencias', 'scan'], ['s3:poblacion', 'tap'],
    ['s3:contexto', 'tap'], ['s3:decisiones', 'tap'], ['s4:contradictorios', 'pop'], ['s5:muestras', 'pop'], ['s5:contextos', 'pop'],
    ['s5:condiciones', 'success_small'], ['s6:tu', 'scan'], ['s7:procedimiento', 'tap'], ['s7:calidad', 'tap'], ['s7:analisis', 'tap'],
    ['s8:discutir', 'pop'], ['s8:resultados', 'pop']],
};
