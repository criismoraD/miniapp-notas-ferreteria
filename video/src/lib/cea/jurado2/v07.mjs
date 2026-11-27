// «EL JURADO PREGUNTA – NIVEL 2» · Video 7: «¿Qué significa el valor p en tus resultados?»
// Tesista de barba castaña; jurado: la secretaria del video 1, el juez de lentes y el vocal de barba.
import { TESISTAS, JUECES } from './reparto.mjs';

export default {
  num: 7, slug: 'valor-p',
  reparto: { ...TESISTAS[7], jurado: [JUECES.secretaria, JUECES.juezLentes, JUECES.vocal], placas: ['SECRETARIA', 'PRESIDENTE', 'VOCAL'], p1: 1, p2: 2, aprueba: 1 },
  cortes: { a2: 'no-0.12', d2: 'obtienes-0.1', f2: 'esta-0.1', g2: 'del-0.05' },
  tiempos: { alarma: 'valor', pregunta: 'significativo', bombilla: 'correctamente' },
  piezas: [
    { id: 'valorp', toma: 'A1', rect: [170, 610, 740, 410], en: 0.05, luz: 'valor' },
    { id: 'valorp', toma: 'E', rect: [75, 235, 280, 160], en: 'valor', luz: 'menor' },
    { id: 'alerta', toma: 'G1', rect: [85, 250, 240, 240], en: 'pero', roja: 'no_2' },
  ],
  // 1 · un valor p aparece en grande y se ilumina en dorado
  gancho: [
    { tipo: 'leyenda', x: 540, y: 1075, texto: 'VALOR p', tam: 30, en: 'valor' },
  ],
  // 2 · una tabla estadística se amplía y resalta el valor p
  intro: [
    { tipo: 'tabla', x: 100, y: 600, cols: [310, 210, 140, 220], alto: 74, tam: 28, en: 'quedate', dt: 0.3,
      filas: [['PRUEBA', 'ESTADÍSTICO', 'gl', 'VALOR p'], ['Correlación', '0.42', '98', '0.03']], resalta: [{ fila: 1, col: 3, en: 'interpretar' }] },
    { tipo: 'valor', x: 760, y: 805, texto: 'p = 0.03', tam: 74, en: 'resultado' },
  ],
  // 3 · una línea de referencia en 0.05
  info: [
    { tipo: 'chip', x: 540, y: 690, texto: 'VALOR p', estilo: 'oro', tam: 34, en: 'valor' },
    { tipo: 'regla', x0: 150, x1: 930, y: 860, etiqueta: 'REFERENCIA 0.05', alinear: 'right', xEtiqueta: 930, en: 'evaluar' },
    { tipo: 'tarjeta', x: 540, y: 1010, w: 600, h: 105, texto: 'EVIDENCIA ESTADÍSTICA', estilo: 'navy', icono: 'grafico', en: 'evidencia' },
    { tipo: 'tarjeta', x: 540, y: 1150, w: 600, h: 105, texto: 'HIPÓTESIS NULA (H0)', estilo: 'blanco', en: 'hipotesis' },
  ],
  // 4 · p = 0.03 frente a 0.05
  p1: [
    { tipo: 'valor', x: 750, y: 660, texto: 'p = 0.03', tam: 92, en: 'valor', luz: 'tres' },
    { tipo: 'texto', x: 750, y: 770, texto: 'frente a', tam: 34, peso: 800, color: 'rgba(255,255,255,0.8)', en: 'tres' },
    { tipo: 'valor', x: 750, y: 860, texto: '0.05', tam: 70, color: '#FF7468', en: 'tres+0.2' },
  ],
  // 5 · el valor 0.03 queda debajo de 0.05
  r1: [
    { tipo: 'regla', x0: 400, x1: 970, y: 330, etiqueta: '0.05', alinear: 'right', xEtiqueta: 970, en: 'menor' },
    { tipo: 'chip', x: 660, y: 425, texto: 'p = 0.03', estilo: 'oro', tam: 40, en: 'menor+0.25' },
    { tipo: 'flecha', de: [870, 345], a: [870, 430], color: '#8DC2FF', ancho: 7, en: 'menor+0.35', dur: 0.4 },
    { tipo: 'tarjeta', x: 660, y: 555, w: 600, h: 105, texto: 'EVIDENCIA PARA RECHAZAR H0', estilo: 'navy', icono: 'visto', en: 'rechazar', luz: 'nula' },
    { tipo: 'chip', x: 660, y: 670, texto: 'CON SIGNIFICANCIA DE 0.05', estilo: 'blanco', tam: 26, en: 'significancia' },
  ],
  // 6 · un signo de interrogación junto al porcentaje
  p2: [
    { tipo: 'chip', x: 470, y: 760, texto: '¿HIPÓTESIS DEMOSTRADA?', estilo: 'blanco', tam: 32, en: 'demostrada' },
    { tipo: 'valor', x: 470, y: 960, texto: '100 %', tam: 160, en: 'cien' },
  ],
  preguntaF2: [720, 860, 170, 200],
  // 7 · una advertencia junto al resultado estadístico
  r2: [
    { tipo: 'tarjeta', x: 640, y: 290, w: 610, h: 100, texto: 'APORTA EVIDENCIA', estilo: 'verde', icono: 'visto', en: 'aporta' },
    { tipo: 'tarjeta', x: 640, y: 430, w: 610, h: 100, texto: 'NO ES CERTEZA ABSOLUTA', estilo: 'rojo', icono: 'cruz', en: 'certeza' },
    { tipo: 'tarjeta', x: 640, y: 570, w: 610, h: 100, texto: 'NO MIDE LA IMPORTANCIA DEL EFECTO', estilo: 'rojo', icono: 'cruz', en: 'importancia' },
  ],
  cierre: { palabras: [['VALOR p', 'navy', 'comparte'], ['BIEN INTERPRETADO', 'oro', 'video']] },
  claves: {
    s1_gancho: ['jurado', 'valor p', 'significativo'],
    s2_intro: ['interpretar', 'correctamente'],
    s3_info: ['valor p', 'evidencia estadística', 'hipótesis nula'],
    s4_pregunta: ['valor p', '0.03'],
    s5_respuesta: ['menor que 0.05', 'evidencia estadística', 'rechazar la hipótesis nula', 'nivel de significancia'],
    s6_pregunta2: ['demostrada', 'cien por ciento'],
    s7_respuesta2: ['evidencia estadística', 'certeza absoluta', 'importancia del efecto'],
    s8_cta: ['Comparte', 'sustentación'],
  },
  entrada: { s5_respuesta: 2, s7_respuesta2: 2 },
  tFin: 'que', lema: [['comparte', 'Comparte'], ['este', 'este'], ['video', 'video', true]],
  musica: { cuidado: 'si', brillo: 'jurado' },
  sonidos: [['s1:valor', 'pop'], ['s1:significativo', 'focus'], ['s2:quedate', 'pop'], ['s2:interpretar', 'scan'], ['s3:valor', 'pop'], ['s3:evaluar', 'swipe'],
    ['s3:evidencia', 'tap'], ['s3:hipotesis', 'tap'], ['s4:valor', 'pop'], ['s4:tres', 'pop'], ['s5:menor', 'swipe'], ['s5:rechazar', 'success_small'],
    ['s6:cien', 'pop'], ['s7:aporta', 'tap'], ['s7:certeza', 'tap'], ['s7:importancia', 'tap'], ['s8:comparte', 'pop'], ['s8:video', 'pop']],
};
