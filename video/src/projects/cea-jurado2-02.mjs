// GROUP CEA · «EL JURADO PREGUNTA – NIVEL 2» · 2 — ¿Cuál es la diferencia entre tu hipótesis general y las específicas?
// Misma estética del video 1 (personas 2D que interactúan + piezas 3D + el búho de imágenes PNG), con más jugo:
// golpes y temblores de cámara, ráfagas, chispas, ondas, rayos, sellos, palabras cinéticas, líneas de foco, eslabones,
// vistos y confeti (src/lib/cea/jurado2/efectos.mjs). Escenas en src/lib/cea/jurado2/v02.mjs y piezas 3D en
// src/tres/jurado2/v02.js (documentos que se cruzan los títulos, bombilla, árbol de hipótesis, hipótesis general,
// «?» y la relación entre variables y dimensiones).
import { jurado2Storyboard } from '../lib/cea/jurado2.mjs';
import { crearEscenas } from '../lib/cea/jurado2/v02.mjs';

export function buildStoryboard(tl) {
  return jurado2Storyboard(tl, {
    salida: 'group-cea_jurado2-02_hipotesis-general-y-especificas',
    modulo: '/src/tres/jurado2/v02.js',
    escenas: crearEscenas,
    preguntas: ['s4_pregunta', 's6_pregunta2'],
    respuestas: { s5_respuesta: 2, s7_respuesta2: 1 },   // n.º de palabras de entrada («Puedes decir:», «Responde:»)
    claves: {
      s1_gancho: ['confundas', 'hipótesis', 'jurado', 'sustentación'],
      s2_intro: ['diferenciarlas', 'ejemplo sencillo'],
      s3_info: ['hipótesis general', 'problema general', 'específicas', 'problemas específicos'],
      s4_pregunta: ['explicarías', 'hipótesis general'],
      s5_respuesta: ['hipótesis general', 'relación significativa', 'calidad del servicio', 'satisfacción del cliente'],
      s6_pregunta2: ['diferencia', 'hipótesis específicas'],
      s7_respuesta2: ['específicas', 'relaciones más concretas', 'problema específico'],
      s8_cta: ['Guarda', 'consejo'],
    },
    // la tarjeta de cierre entra con «y sigue aprendiendo…»
    tFin: (m) => m('s8_cta', 'y') - 0.05,
    lema: (m) => [
      { t: m('s8_cta', 'sigue'), txt: 'Sigue', oro: false },
      { t: m('s8_cta', 'aprendiendo'), txt: 'aprendiendo', oro: true },
    ],
    marcasMusica: (m) => ({ cuidado: m('s1_gancho', 'no'), brillo: m('s1_gancho', 'jurado') }),
    buho: (m, sw, fin) => {
      const g = 's1_gancho', i = 's2_intro', d = 's3_info', p = 's4_pregunta', r = 's5_respuesta', q = 's6_pregunta2', s = 's7_respuesta2', c = 's8_cta';
      return {
        claves: [
          [0, 'sorprendido'], [m(g, 'confundas') + 0.5, 'preocupado'], [m(g, 'jurado') - 0.05, 'serio'], [m(g, 'sustentacion') - 0.05, 'confiado'],
          [sw[1] + 0.1, 'feliz'], [m(i, 'diferenciarlas') - 0.05, 'pensativo'], [m(i, 'sencillo') - 0.1, 'idea'],
          [sw[2] + 0.08, 'confiado'], [m(d, 'las') - 0.05, 'emocionado'], [m(d, 'problemas') - 0.05, 'feliz'],
          [sw[3] + 0.08, 'curioso'], [m(p, 'general') - 0.05, 'pensativo'],
          [sw[4] + 0.1, 'confiado'], [m(r, 'relacion') - 0.05, 'emocionado'], [m(r, 'satisfaccion') - 0.05, 'feliz'],
          [sw[5] + 0.08, 'curioso'], [m(q, 'diferencia') - 0.05, 'confundido'],
          [sw[6] + 0.1, 'confiado'], [m(s, 'relaciones') - 0.05, 'idea'], [m(s, 'vinculadas') - 0.05, 'feliz'], [m(s, 'investigacion') - 0.05, 'riendo'],
          [sw[7] + 0.08, 'guino'], [fin + 0.3, 'feliz'], [fin + 0.55, 'birrete'],   // se pone el birrete en el cierre
        ],
        gestos: [
          [0.22, 1.0, 'alas'],
          [m(g, 'jurado') - 0.05, m(g, 'preguntarte') + 0.25, 'senalaI'],
          [m(i, 'aprende') - 0.05, m(i, 'diferenciarlas') + 0.4, 'senalaI'],
          [m(i, 'sencillo') - 0.12, m(i, 'sencillo') + 0.38, 'salto'],
          [m(d, 'general') - 0.05, m(d, 'general') + 0.6, 'giro'],
          [m(d, 'especificas') + 0.15, m(d, 'especificos') + 0.3, 'senalaI'],
          [m(p, 'como') - 0.1, sw[4] - 0.18, 'piensa'],
          [m(r, 'relacion') - 0.1, m(r, 'significativa') + 0.35, 'senala'],
          [m(r, 'satisfaccion') - 0.05, m(r, 'satisfaccion') + 0.45, 'salto'],
          [m(q, 'diferencia') - 0.1, sw[6] - 0.18, 'piensa'],
          [m(s, 'relaciones') - 0.1, m(s, 'concretas') + 0.35, 'senala'],
          [m(s, 'especifico') - 0.05, m(s, 'especifico') + 0.45, 'salto'],
          [m(c, 'guarda') - 0.05, fin - 0.1, 'alas'],
          [fin + 0.55, 999, 'birrete'],
          [m(c, 'cea') - 0.05, m(c, 'cea') + 0.95, 'alas'],
        ],
      };
    },
    sfx: (m, sw, fin) => {
      const g = 's1_gancho', i = 's2_intro', d = 's3_info', p = 's4_pregunta', r = 's5_respuesta', q = 's6_pregunta2', s = 's7_respuesta2', c = 's8_cta';
      const tSwapFin = m(g, 'confundas') + 0.57, tSello = m(g, 'hipotesis') + 0.17;
      const splitC = m(d, 'especificas') - 0.05, splitF = m(q, 'especificas') - 0.05;
      const llegC = [0, 1, 2].map((k) => splitC + (0.95 * (1 + 0.32 * k)) / 1.64), llegF = [0, 1].map((k) => splitF + (0.7 * (1 + 0.32 * k)) / 1.32);
      const tG2 = m(s, 'vinculadas') - 0.12, tG3 = m(s, 'de') - 0.05, tD2 = m(p, 'general') - 0.25, tF2 = m(q, 'las') - 0.1;
      return [
        // 1 · gancho: los documentos se cruzan los títulos, alarma y sello; el jurado
        { type: 'impact', t: m(g, 'no') - 0.04, gain: 0.85 },
        { type: 'pop_big', t: m(g, 'no') + 0.02, gain: 0.6 },
        { type: 'swipe', t: m(g, 'confundas') + 0.02, gain: 0.5, pan: -0.35 },
        { type: 'swipe', t: m(g, 'confundas') + 0.1, gain: 0.45, pan: 0.35 },
        { type: 'impact', t: tSwapFin - 0.02, gain: 0.55 },
        { type: 'blip', t: tSwapFin - 0.1, gain: 0.35, pan: -0.5 },
        { type: 'blip', t: tSwapFin + 0.12, gain: 0.35, pan: 0.5 },
        { type: 'blip', t: tSwapFin + 0.34, gain: 0.3, pan: -0.5 },
        { type: 'impact', t: tSello - 0.03, gain: 0.7 },
        { type: 'paper', t: tSello, gain: 0.4 },
        { type: 'whoosh', t: m(g, 'el') - 0.3, gain: 0.5, pan: 0.4 },
        { type: 'shutter', t: m(g, 'jurado') - 0.14, gain: 0.45 },
        { type: 'focus', t: m(g, 'jurado') + 0.05, gain: 0.4 },
        { type: 'swoosh_up', t: m(g, 'preguntarte') - 0.15, gain: 0.4 },
        { type: 'pop_big', t: m(g, 'esto') - 0.05, gain: 0.5, pan: 0.3 },
        { type: 'shimmer', t: m(g, 'sustentacion') - 0.08, gain: 0.55 },
        { type: 'swoosh_up', t: sw[1] - 0.7, gain: 0.4 },
        // 2 · dos recuadros con «VS» y la bombilla
        { type: 'whoosh', t: sw[1] - 0.12, gain: 0.5 },
        { type: 'impact', t: m(i, 'quedate') + 0.1, gain: 0.45, pan: -0.35 },
        { type: 'pop', t: m(i, 'quedate') + 0.12, gain: 0.4, pan: -0.35 },
        { type: 'impact', t: m(i, 'aprende') + 0.1, gain: 0.45, pan: 0.35 },
        { type: 'pop', t: m(i, 'aprende') + 0.12, gain: 0.4, pan: 0.35 },
        { type: 'pop_big', t: m(i, 'diferenciarlas') + 0.02, gain: 0.55 },
        { type: 'pop', t: m(i, 'con'), gain: 0.35, pan: 0.2 },
        { type: 'blip', t: m(i, 'sencillo') - 0.12, gain: 0.4, pan: 0.2 },
        { type: 'shimmer', t: m(i, 'sencillo') - 0.06, gain: 0.55, pan: 0.2 },
        // 3 · problema general ⛓ hipótesis general → específicas ⛓ problemas específicos
        { type: 'whoosh', t: sw[2] - 0.25, gain: 0.45, pan: -0.3 },
        { type: 'pop_big', t: m(d, 'hipotesis') - 0.06, gain: 0.5 },
        { type: 'shimmer', t: m(d, 'general') - 0.03, gain: 0.4 },
        { type: 'pop', t: m(d, 'problema') - 0.03, gain: 0.4 },
        { type: 'tap', t: m(d, 'general_2') + 0.12, gain: 0.45 },
        { type: 'whoosh', t: m(d, 'las') - 0.2, gain: 0.45 },
        { type: 'swipe', t: splitC, gain: 0.45 },
        { type: 'pop', t: llegC[0], gain: 0.4, pan: -0.45 },
        { type: 'pop', t: llegC[1], gain: 0.4 },
        { type: 'pop', t: llegC[2], gain: 0.45, pan: 0.45 },
        { type: 'pop', t: m(d, 'problemas') - 0.03, gain: 0.35, pan: -0.45 },
        { type: 'pop', t: m(d, 'problemas') + 0.09, gain: 0.35 },
        { type: 'pop', t: m(d, 'problemas') + 0.21, gain: 0.35, pan: 0.45 },
        { type: 'tap', t: m(d, 'especificos') + 0.14, gain: 0.4, pan: -0.45 },
        { type: 'tap', t: m(d, 'especificos') + 0.24, gain: 0.4 },
        { type: 'tap', t: m(d, 'especificos') + 0.34, gain: 0.4, pan: 0.45 },
        { type: 'success_small', t: m(d, 'especificos') + 0.42, gain: 0.45 },
        // 4 · pregunta 1: el presidente; se ilumina la hipótesis general
        { type: 'riser', t: sw[3] - 0.5, gain: 0.35 },
        { type: 'mic_on', t: sw[3] + 0.06, gain: 0.45 },
        { type: 'impact', t: m(p, 'como') - 0.02, gain: 0.35 },
        { type: 'pop_big', t: m(p, 'explicarias') + 0.02, gain: 0.5, pan: -0.3 },
        { type: 'whoosh', t: tD2 - 0.15, gain: 0.45, pan: -0.3 },
        { type: 'focus', t: m(p, 'general') - 0.08, gain: 0.45 },
        { type: 'shimmer', t: m(p, 'general') - 0.02, gain: 0.5 },
        { type: 'ticks', t: m(p, 'jurado') - 0.05, gain: 0.3 },
        // 5 · respuesta 1: la relación entre las dos variables
        { type: 'whoosh', t: sw[4] - 0.25, gain: 0.45 },
        { type: 'swoosh_up', t: sw[4] + 0.1, gain: 0.35 },
        { type: 'pop', t: m(r, 'mi') - 0.08, gain: 0.4, pan: 0.3 },
        { type: 'shimmer', t: m(r, 'hipotesis') - 0.02, gain: 0.4, pan: 0.3 },
        { type: 'blip', t: m(r, 'plantea') + 0.02, gain: 0.35, pan: 0.3 },
        { type: 'whoosh', t: m(r, 'que') - 0.2, gain: 0.4 },
        { type: 'pop', t: m(r, 'existe') - 0.03, gain: 0.4, pan: -0.45 },
        { type: 'pop', t: m(r, 'existe') + 0.14, gain: 0.4, pan: 0.45 },
        { type: 'scan', t: m(r, 'relacion') - 0.05, gain: 0.4 },
        { type: 'impact', t: m(r, 'significativa') + 0.02, gain: 0.45 },
        { type: 'pop_big', t: m(r, 'significativa') + 0.04, gain: 0.45 },
        { type: 'swipe', t: m(r, 'calidad') - 0.06, gain: 0.45, pan: -0.45 },
        { type: 'pop', t: m(r, 'calidad') + 0.14, gain: 0.4, pan: -0.45 },
        { type: 'swipe', t: m(r, 'satisfaccion') - 0.06, gain: 0.45, pan: 0.45 },
        { type: 'pop', t: m(r, 'satisfaccion') + 0.14, gain: 0.4, pan: 0.45 },
        { type: 'success_small', t: m(r, 'cliente') + 0.1, gain: 0.5 },
        // 6 · pregunta 2: el vocal; la general se divide en dos ramas
        { type: 'whoosh', t: sw[5] - 0.25, gain: 0.45, pan: 0.3 },
        { type: 'mic_on', t: sw[5] + 0.06, gain: 0.4, pan: 0.3 },
        { type: 'impact', t: m(q, 'y') + 0.03, gain: 0.3, pan: 0.3 },
        { type: 'whoosh', t: tF2 - 0.15, gain: 0.45, pan: -0.3 },
        { type: 'pop_big', t: tF2 + 0.14, gain: 0.45, pan: 0.35 },
        { type: 'swipe', t: splitF, gain: 0.45 },
        { type: 'pop', t: llegF[0], gain: 0.4, pan: -0.4 },
        { type: 'pop', t: llegF[1], gain: 0.4, pan: 0.4 },
        // 7 · respuesta 2: dimensiones, relaciones concretas, cada una con su problema específico
        { type: 'whoosh', t: sw[6] - 0.12, gain: 0.45 },
        { type: 'swoosh_up', t: sw[6] + 0.1, gain: 0.35 },
        { type: 'impact', t: m(s, 'especificas') + 0.03, gain: 0.45, pan: -0.4 },
        { type: 'swipe', t: m(s, 'especificas') + 0.05, gain: 0.4, pan: -0.4 },
        { type: 'scan', t: m(s, 'relaciones') - 0.08, gain: 0.4 },
        { type: 'pop', t: m(s, 'mas') - 0.03, gain: 0.4, pan: 0.1 },
        { type: 'pop', t: m(s, 'concretas') - 0.03, gain: 0.4, pan: 0.1 },
        { type: 'shimmer', t: m(s, 'concretas') + 0.15, gain: 0.4, pan: 0.4 },
        { type: 'whoosh', t: tG2 - 0.15, gain: 0.45 },
        { type: 'pop', t: tG2 + 0.07, gain: 0.35, pan: -0.4 },
        { type: 'pop', t: tG2 + 0.19, gain: 0.35, pan: 0.4 },
        { type: 'tap', t: m(s, 'vinculadas') + 0.2, gain: 0.4, pan: -0.4 },
        { type: 'tap', t: m(s, 'vinculadas') + 0.3, gain: 0.4, pan: 0.4 },
        { type: 'success_small', t: m(s, 'especifico') - 0.03, gain: 0.4, pan: -0.4 },
        { type: 'success_small', t: m(s, 'especifico') + 0.11, gain: 0.4, pan: 0.4 },
        { type: 'whoosh', t: tG3 - 0.15, gain: 0.4, pan: -0.3 },
        { type: 'success', t: tG3 + 0.22, gain: 0.45 },
        // 8 · cierre
        { type: 'whoosh', t: sw[7] - 0.25, gain: 0.45 },
        { type: 'impact', t: m(c, 'guarda') - 0.03, gain: 0.5 },
        { type: 'pop_big', t: m(c, 'guarda') - 0.01, gain: 0.45 },
        { type: 'impact', t: m(c, 'este') - 0.03, gain: 0.5 },
        { type: 'pop_big', t: m(c, 'este') - 0.01, gain: 0.45 },
        { type: 'confetti', t: m(c, 'este') + 0.4, gain: 0.45 },
        { type: 'swoosh_up', t: fin - 0.05, gain: 0.5 },
        { type: 'logo', t: fin + 0.25, gain: 0.6 },
        { type: 'impact', t: m(c, 'cea') - 0.05, gain: 0.45 },
        { type: 'confetti', t: m(c, 'cea') + 0.02, gain: 0.4 },
        { type: 'pop', t: m(c, 'cea') + 0.55, gain: 0.4 },
        { type: 'pop', t: m(c, 'cea') + 0.85, gain: 0.35 },
      ];
    },
  });
}
