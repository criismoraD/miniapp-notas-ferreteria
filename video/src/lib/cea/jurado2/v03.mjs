// «EL JURADO PREGUNTA – NIVEL 2» · Video 3: «¿Cómo operacionalizaste tus variables?» (ficha de la plantilla).
// Tesista de pelo rizado y lentes; jurado: la secretaria, el presidente y el vocal calvo.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 3, slug: 'operacionalizacion-de-variables',
  reparto: { ...TESISTAS[3], jurado: [JUECES.secretaria, JUECES.presidente, JUECES.vocal2], placas: ['SECRETARIA', 'PRESIDENTE', 'VOCAL'], p1: 1, p2: 0, aprueba: 1 },
  cortes: { a2: 'como-0.12', d2: 'como-0.1', f2: 'indicadores-0.15', g2: 'del-0.05' },
  tiempos: { alarma: 'realmente', pregunta: 'mediste', bombilla: 'matriz' },
  piezas: [{ id: 'variable', toma: 'A1', rect: [270, 560, 540, 300], en: 0.05, luz: 'revelar' }],
  // 1 · la variable abstracta se transforma en dimensiones, indicadores y preguntas
  gancho: [
    { tipo: 'flecha', de: [470, 790], a: [250, 915], en: 'pregunta' },
    { tipo: 'tarjeta', x: 230, y: 975, w: 260, h: 88, texto: 'DIMENSIONES', estilo: 'navy', en: 'pregunta' },
    { tipo: 'flecha', de: [540, 790], a: [540, 915], en: 'puede' },
    { tipo: 'tarjeta', x: 540, y: 975, w: 260, h: 88, texto: 'INDICADORES', estilo: 'navy', en: 'puede' },
    { tipo: 'flecha', de: [610, 790], a: [830, 915], en: 'revelar' },
    { tipo: 'tarjeta', x: 850, y: 975, w: 260, h: 88, texto: 'PREGUNTAS', estilo: 'oro', en: 'revelar' },
  ],
  // 2 · la matriz de operacionalización
  intro: [
    { tipo: 'leyenda', x: 540, y: 596, texto: 'MATRIZ DE OPERACIONALIZACIÓN', tam: 26, en: 'quedate' },
    { tipo: 'tabla', x: 80, y: 622, cols: [250, 230, 240, 200], alto: 68, tam: 28, en: 'quedate', dt: 0.3,
      filas: [['VARIABLE', 'DIMENSIÓN', 'INDICADOR', 'ÍTEM'], ['Calidad del servicio', 'Fiabilidad', 'Cumple plazos', 'Ítem 1'], ['', 'Empatía', 'Trato cordial', 'Ítem 2']],
      resalta: [{ fila: 0, en: 'matriz' }] },
  ],
  // 3 · tres niveles: variable, dimensión e indicador
  info: [
    { tipo: 'leyenda', x: 540, y: 668, texto: 'OPERACIONALIZAR', en: 'operacionalizar' },
    { tipo: 'tarjeta', x: 540, y: 770, w: 560, h: 116, texto: 'VARIABLE', sub: 'CONCEPTO', estilo: 'oro', icono: 'libro', en: 'operacionalizar', luz: 'conceptos', luzFin: 'elementos' },
    { tipo: 'flecha', de: [540, 832], a: [540, 888], en: 'transformar', dur: 0.35 },
    { tipo: 'tarjeta', x: 540, y: 955, w: 560, h: 116, texto: 'DIMENSIÓN', sub: 'ASPECTO', estilo: 'navy', icono: 'tabla', en: 'transformar' },
    { tipo: 'flecha', de: [540, 1017], a: [540, 1073], en: 'elementos', dur: 0.35 },
    { tipo: 'tarjeta', x: 540, y: 1140, w: 560, h: 116, texto: 'INDICADOR', sub: 'SE MIDE U OBSERVA', estilo: 'blanco', icono: 'grafico', en: 'elementos', luz: 'medirse' },
    { tipo: 'visto', x: 870, y: 1100, r: 30, en: 'medirse' },
    { tipo: 'lupa', x: 885, y: 1180, r: 44, en: 'observarse' },
  ],
  // 4 · se ilumina una variable en la matriz
  p1: [
    { tipo: 'tabla', x: 445, y: 640, cols: [250, 175, 175], alto: 92, tam: 30, en: 'como', dt: 0.25,
      filas: [['VARIABLE', 'DIMENSIÓN', 'INDICADOR'], ['Calidad del servicio', '?', '?']], resalta: [{ fila: 1, col: 0, en: 'identificaste' }] },
    { tipo: 'chip', x: 760, y: 915, texto: '¿SUS DIMENSIONES?', estilo: 'oro', tam: 34, en: 'dimensiones' },
  ],
  // 5 · la variable se conecta con dimensiones tomadas de su sustento conceptual
  r1: [
    { tipo: 'tarjeta', x: 540, y: 480, w: 440, h: 115, texto: 'CALIDAD DEL SERVICIO', sub: 'VARIABLE', estilo: 'oro', en: 'identifique', luz: 'variable' },
    { tipo: 'flecha', de: [470, 540], a: [395, 628], en: 'dimensiones', dur: 0.4 },
    { tipo: 'tarjeta', x: 385, y: 690, w: 320, h: 100, texto: 'FIABILIDAD', sub: 'DIMENSIÓN 1', estilo: 'navy', en: 'dimensiones' },
    { tipo: 'flecha', de: [610, 540], a: [705, 628], en: 'dimensiones+0.15', dur: 0.4 },
    { tipo: 'tarjeta', x: 715, y: 690, w: 320, h: 100, texto: 'EMPATÍA', sub: 'DIMENSIÓN 2', estilo: 'navy', en: 'dimensiones+0.15' },
    { tipo: 'tarjeta', x: 300, y: 272, w: 430, h: 100, texto: 'DEFINICIÓN CONCEPTUAL', estilo: 'blanco', icono: 'doc', en: 'definicion' },
    { tipo: 'flecha', de: [340, 325], a: [460, 412], en: 'conceptual', dur: 0.4 },
    { tipo: 'tarjeta', x: 780, y: 272, w: 430, h: 100, texto: 'FUNDAMENTOS TEÓRICOS', estilo: 'blanco', icono: 'libro', en: 'fundamentos' },
    { tipo: 'flecha', de: [740, 325], a: [620, 412], en: 'teoricos', dur: 0.4 },
    { tipo: 'visto', x: 540, y: 650, r: 20, en: 'investigacion' },
    { tipo: 'visto', x: 870, y: 650, r: 20, en: 'investigacion+0.12' },
  ],
  // 6 · un indicador se convierte en una pregunta de cuestionario
  p2: [
    { tipo: 'tarjeta', x: 290, y: 850, w: 380, h: 130, texto: 'CUMPLE PLAZOS', sub: 'INDICADOR', estilo: 'navy', icono: 'grafico', en: 'indicadores' },
    { tipo: 'flecha', de: [490, 850], a: [612, 850], en: 'con', dur: 0.35 },
    { tipo: 'documento', x: 795, y: 930, w: 320, h: 400, titulo: 'CUESTIONARIO', renglones: 0, en: 'tu' },
    { tipo: 'texto', x: 795, y: 880, texto: '1. ¿Se cumplen\nlos plazos?', tam: 30, peso: 800, color: '#0B2E59', en: 'instrumento' },
    { tipo: 'texto', x: 795, y: 985, texto: '○  ○  ○  ○  ○', tam: 34, peso: 700, color: '#C89B3C', en: 'instrumento+0.2' },
  ],
  preguntaF2: [410, 960, 130, 160],
  // 7 · se conectan indicador, ítem y cuestionario
  r2: [
    { tipo: 'chip', x: 540, y: 272, texto: 'ASPECTOS QUE SE MEDIRÁN', estilo: 'oro', tam: 30, en: 'aspectos' },
    { tipo: 'tarjeta', x: 215, y: 470, w: 270, h: 150, texto: 'INDICADOR', sub: 'QUÉ SE MIDE', estilo: 'navy', en: 'indicadores' },
    { tipo: 'flecha', de: [352, 470], a: [402, 470], en: 'items', dur: 0.3, ancho: 8 },
    { tipo: 'tarjeta', x: 540, y: 470, w: 270, h: 150, texto: 'ÍTEM', sub: 'LA PREGUNTA', estilo: 'blanco', en: 'items' },
    { tipo: 'flecha', de: [677, 470], a: [727, 470], en: 'instrumento', dur: 0.3, ancho: 8 },
    { tipo: 'tarjeta', x: 865, y: 470, w: 270, h: 150, texto: 'CUESTIONARIO', sub: 'INSTRUMENTO', estilo: 'oro', en: 'instrumento' },
    { tipo: 'visto', x: 215, y: 590, r: 20, en: 'instrumento+0.25' },
    { tipo: 'visto', x: 540, y: 590, r: 20, en: 'instrumento+0.37' },
    { tipo: 'visto', x: 865, y: 590, r: 20, en: 'instrumento+0.49' },
  ],
  // 8 · la matriz queda organizada
  cierre: { palabras: [['MATRIZ', 'navy', 'guarda'], ['ORGANIZADA', 'oro', 'video']] },
  claves: {
    s1_gancho: ['revelar', 'mediste tus variables'],
    s2_intro: ['matriz de operacionalización'],
    s3_info: ['Operacionalizar', 'medirse', 'observarse'],
    s4_pregunta: ['identificaste', 'dimensiones'],
    s5_respuesta: ['dimensiones', 'definición conceptual', 'fundamentos teóricos'],
    s6_pregunta2: ['indicadores', 'instrumento'],
    s7_respuesta2: ['indicadores', 'aspectos', 'ítems del instrumento'],
    s8_cta: ['Guarda', 'matriz'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'tu', lema: [['tu', 'Tu matriz'], ['debe', 'debe saber'], ['defenderse', 'defenderse', true]],
  musica: { cuidado: 'esta' },
  sonidos: [['s1:pregunta', 'pop'], ['s1:revelar', 'pop'], ['s3:operacionalizar', 'pop'], ['s3:transformar', 'pop'], ['s3:elementos', 'pop'],
    ['s3:medirse', 'success_small'], ['s5:identifique', 'pop'], ['s5:fundamentos', 'tap'], ['s6:instrumento', 'paper'], ['s7:items', 'pop'],
    ['s7:instrumento', 'tap'], ['s8:guarda', 'pop'], ['s8:video', 'pop']],
};
