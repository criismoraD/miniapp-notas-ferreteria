// «EL JURADO PREGUNTA – NIVEL 2» · Video 9: «¿Por qué tus conclusiones deben responder a tus objetivos?»
// Tesista de pelo corto con lentes marrones y saco oliva; jurado: el juez calvo, la presidenta y el juez de lentes.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 9, slug: 'conclusiones-y-objetivos',
  reparto: { ...TESISTAS[9], jurado: [JUECES.vocal2, JUECES.presidenta, JUECES.juezLentes], placas: ['SECRETARIO', 'PRESIDENTA', 'VOCAL'], p1: 1, p2: 0, aprueba: 1 },
  cortes: { a2: 'en-0.08', d2: 'como-0.1', f2: 'copiar-0.1', g2: 'respecto-0.05' },
  tiempos: { alarma: 'error', pregunta: 'conclusiones', bombilla: 'coherencia' },
  alarmaRoja: 'error',
  piezas: [
    { id: 'objetivo', toma: 'A1', rect: [40, 640, 450, 250], en: 0.05 },
    { id: 'conclusion', toma: 'A1', rect: [590, 640, 450, 250], en: 'resultados' },
    { id: 'alerta', toma: 'A1', rect: [430, 860, 220, 220], en: 'error', roja: 'error' },
  ],
  // 1 · una conclusión aparece desconectada de un objetivo y se activa una alerta roja
  gancho: [
    { tipo: 'chip', x: 540, y: 612, texto: 'BUENOS RESULTADOS', estilo: 'verde', tam: 30, en: 'buenos' },
    { tipo: 'regla', x0: 420, x1: 660, y: 765, en: 'cometer' },
    { tipo: 'cruz', x: 540, y: 765, r: 26, en: 'error' },
  ],
  // 2 · se conectan objetivo, resultado y conclusión
  intro: [
    { tipo: 'tarjeta', x: 200, y: 690, w: 280, h: 110, texto: 'OBJETIVO', estilo: 'navy', en: 'quedate', luz: 'coherencia' },
    { tipo: 'flecha', de: [345, 690], a: [395, 690], en: 'aprende', dur: 0.3, ancho: 8 },
    { tipo: 'tarjeta', x: 540, y: 690, w: 280, h: 110, texto: 'RESULTADO', estilo: 'navy', en: 'aprende', luz: 'coherencia' },
    { tipo: 'flecha', de: [685, 690], a: [735, 690], en: 'defender', dur: 0.3, ancho: 8 },
    { tipo: 'tarjeta', x: 880, y: 690, w: 280, h: 110, texto: 'CONCLUSIÓN', estilo: 'oro', en: 'defender', luz: 'coherencia' },
  ],
  // 3 · una flecha conecta cada objetivo con un resultado y una conclusión
  info: [
    { tipo: 'leyenda', x: 220, y: 680, texto: 'OBJETIVO', en: 'cada' },
    { tipo: 'leyenda', x: 540, y: 680, texto: 'RESULTADO', en: 'cada' },
    { tipo: 'leyenda', x: 860, y: 680, texto: 'CONCLUSIÓN', en: 'cada' },
    ...[0, 1, 2].flatMap((i) => {
      const y = 790 + i * 150, t = ['conclusion', 'objetivo', 'respaldada'][i];
      return [
        { tipo: 'tarjeta', x: 220, y, w: 250, h: 100, texto: `OBJETIVO ${i + 1}`, estilo: 'navy', en: t },
        { tipo: 'flecha', de: [350, y], a: [408, y], en: `${t}+0.2`, dur: 0.3, ancho: 7 },
        { tipo: 'tarjeta', x: 540, y, w: 250, h: 100, texto: `RESULTADO ${i + 1}`, estilo: 'blanco', en: `${t}+0.2` },
        { tipo: 'flecha', de: [670, y], a: [728, y], en: `${t}+0.4`, dur: 0.3, ancho: 7 },
        { tipo: 'tarjeta', x: 860, y, w: 250, h: 100, texto: `CONCLUSIÓN ${i + 1}`, estilo: 'oro', en: `${t}+0.4` },
      ];
    }),
  ],
  // 4 · se ilumina el objetivo general
  p1: [
    { tipo: 'tarjeta', x: 750, y: 700, w: 540, h: 150, texto: ['OBJETIVO', 'GENERAL'], estilo: 'oro', icono: 'objetivo', en: 'como', luz: 'general' },
    { tipo: 'chip', x: 760, y: 880, texto: '¿Y TU CONCLUSIÓN GENERAL?', estilo: 'blanco', tam: 28, en: 'conclusion' },
  ],
  // 5 · un objetivo se transforma en una conclusión sustentada por un resultado
  r1: [
    { tipo: 'tarjeta', x: 795, y: 415, w: 380, h: 170, texto: ['CONCLUSIÓN', 'GENERAL'], estilo: 'oro', icono: 'conclusion', en: 'conclusion', luz: 'general_2' },
    { tipo: 'tarjeta', x: 340, y: 540, w: 420, h: 110, texto: 'RESULTADO PRINCIPAL', estilo: 'blanco', icono: 'grafico', en: 'resultado' },
    { tipo: 'flecha', de: [552, 530], a: [602, 450], en: 'obtenido', dur: 0.4, ancho: 8 },
    { tipo: 'tarjeta', x: 340, y: 290, w: 420, h: 110, texto: 'OBJETIVO GENERAL', estilo: 'navy', icono: 'objetivo', en: 'objetivo' },
    { tipo: 'flecha', de: [552, 300], a: [602, 380], en: 'objetivo+0.2', dur: 0.4, ancho: 8 },
    { tipo: 'chip', x: 795, y: 580, texto: 'RELACIÓN DIRECTA', estilo: 'verde', tam: 26, en: 'directa' },
  ],
  // 6 · dos conclusiones y una alerta de repetición
  p2: [
    { tipo: 'documento', x: 330, y: 930, w: 290, h: 350, titulo: 'RESULTADOS', renglones: 6, en: 'copiar', rot: -0.03 },
    { tipo: 'documento', x: 700, y: 930, w: 290, h: 350, titulo: 'CONCLUSIONES', renglones: 6, en: 'conclusiones', rot: 0.03 },
    { tipo: 'alerta', x: 515, y: 1180, s: 0.8, en: 'conclusiones+0.25' },
  ],
  preguntaF2: [870, 640, 130, 160],
  // 7 · una tabla de resultados se transforma en una interpretación breve
  r2: [
    { tipo: 'tabla', x: 95, y: 255, cols: [140, 130], alto: 64, tam: 28, en: 'responde', dt: 0.15,
      filas: [['DIM.', '%'], ['D1', '62 %'], ['D2', '48 %'], ['D3', '71 %']] },
    { tipo: 'flecha', de: [390, 385], a: [530, 385], en: 'sintetizan', dur: 0.45 },
    { tipo: 'tarjeta', x: 780, y: 330, w: 420, h: 130, texto: ['INTERPRETACIÓN', 'BREVE'], estilo: 'oro', en: 'interpretan' },
    { tipo: 'chip', x: 780, y: 480, texto: 'SINTETIZA LOS HALLAZGOS', estilo: 'blanco', tam: 26, en: 'hallazgos' },
    { tipo: 'chip', x: 780, y: 590, texto: 'RESPONDE A LOS OBJETIVOS', estilo: 'verde', tam: 26, en: 'responder' },
  ],
  cierre: { palabras: [['OBJETIVO', 'navy', 'guarda'], ['RESULTADO', 'navy', 'este'], ['CONCLUSIÓN', 'oro', 'video']] },
  claves: {
    s1_gancho: ['buenos resultados', 'error', 'conclusiones'],
    s2_intro: ['coherencia'],
    s3_info: ['conclusión', 'objetivo', 'resultados'],
    s4_pregunta: ['conclusión general'],
    s5_respuesta: ['conclusión general', 'resultado principal', 'objetivo general'],
    s6_pregunta2: ['copiar'],
    s7_respuesta2: ['sintetizan', 'interpretan', 'objetivos'],
    s8_cta: ['Guarda', 'coherencia'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 1 },
  tFin: 'y', lema: [['revisa', 'Revisa la'], ['coherencia', 'coherencia', true], ['de', 'de tu tesis']],
  musica: { cuidado: 'puedes' },
  sonidos: [['s1:buenos', 'pop'], ['s1:error', 'impact', 0.32], ['s2:quedate', 'pop'], ['s2:aprende', 'pop'], ['s2:defender', 'pop'], ['s3:conclusion', 'tap'],
    ['s3:objetivo', 'tap'], ['s3:respaldada', 'tap'], ['s4:general', 'shimmer'], ['s5:conclusion', 'pop'], ['s5:resultado', 'pop'], ['s5:objetivo', 'pop'],
    ['s6:copiar', 'paper'], ['s6:conclusiones', 'blip'], ['s7:interpretan', 'swoosh_up'], ['s7:objetivos', 'success_small'], ['s8:guarda', 'pop'],
    ['s8:este', 'pop'], ['s8:video', 'pop']],
};
