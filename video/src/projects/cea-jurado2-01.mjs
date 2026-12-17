// GROUP CEA · «EL JURADO PREGUNTA – NIVEL 2» · 1 — ¿En qué teorías se sustenta tu investigación?
// Versión híbrida: escenas 2D con personas (jurado y tesista) en src/lib/cea/jurado2/v01.mjs, pocas piezas 3D en
// src/tres/jurado2/v01.js, el búho de GROUP CEA de siempre (la serie de imágenes PNG con 13 expresiones, que narra
// desde su podio y también entra a la escena) y la capa de textos y cierre en src/lib/cea/jurado2.mjs.
// (La versión anterior, toda en 3D y con el búho 3D, quedó en src/tres/jurado2/v01_3d.js.)
import { jurado2Storyboard } from '../lib/cea/jurado2.mjs';
import { crearEscenas } from '../lib/cea/jurado2/v01.mjs';

export function buildStoryboard(tl) {
  return jurado2Storyboard(tl, {
    salida: 'group-cea_jurado2-01_teorias-de-tu-investigacion',
    modulo: '/src/tres/jurado2/v01.js',
    escenas: crearEscenas,
    preguntas: ['s4_pregunta', 's6_pregunta2'],
    respuestas: { s5_respuesta: 2, s7_respuesta2: 1 },   // n.º de palabras de entrada («Puedes decir:», «Responde:»)
    claves: {
      s1_gancho: ['¡Cuidado!', 'jurado', 'teorías', 'tesis'],
      s2_intro: ['defender', 'sustento teórico'],
      s3_info: ['autores', 'teoría', 'variables'],
      s4_pregunta: ['elegiste', 'teoría'],
      s5_respuesta: ['teoría', 'fundamentos', 'variable', 'respaldo conceptual', 'problemática'],
      s6_pregunta2: ['autor'],
      s7_respuesta2: ['planteamientos', 'pertinentes', 'variable', 'enfoque', 'investigación'],
      s8_cta: ['Guarda', 'video'],
    },
    // la tarjeta de cierre entra con «y prepárate…»
    tFin: (m) => m('s8_cta', 'y') - 0.05,
    marcasMusica: (m) => ({ cuidado: m('s1_gancho', 'cuidado'), brillo: m('s1_gancho', 'teorias') }),
    buho: (m, sw, fin) => ({
      claves: [
        [0, 'sorprendido'], [m('s1_gancho', 'jurado') - 0.05, 'serio'], [m('s1_gancho', 'teorias'), 'idea'],
        [sw[1] + 0.1, 'feliz'], [m('s2_intro', 'sustento') - 0.05, 'confiado'],
        [sw[2] + 0.08, 'serio'], [m('s3_info', 'debes') - 0.05, 'pensativo'], [m('s3_info', 'respalda') - 0.05, 'confiado'],
        [sw[3] + 0.08, 'curioso'],
        [sw[4] + 0.1, 'confiado'], [m('s5_respuesta', 'fundamentos') - 0.05, 'feliz'], [m('s5_respuesta', 'respaldo') - 0.05, 'idea'],
        [m('s5_respuesta', 'problematica') - 0.05, 'confiado'],
        [sw[5] + 0.08, 'curioso'],
        [sw[6] + 0.1, 'confiado'], [m('s7_respuesta2', 'pertinentes') - 0.05, 'feliz'],
        [sw[7] + 0.08, 'guino'], [fin + 0.3, 'feliz'], [fin + 0.55, 'birrete'],   // se pone el birrete en el cierre
      ],
      gestos: [
        [0.22, 1.0, 'alas'],
        [m('s1_gancho', 'jurado') - 0.05, m('s1_gancho', 'realmente'), 'senalaI'],
        [m('s2_intro', 'aprende') - 0.05, m('s2_intro', 'sustento') + 0.2, 'senalaI'],
        [m('s3_info', 'teoria') - 0.1, m('s3_info', 'variables') + 0.3, 'senalaI'],
        [m('s4_pregunta', 'que') - 0.1, sw[4] - 0.1, 'piensa'],
        [m('s5_respuesta', 'elegi') - 0.1, m('s5_respuesta', 'porque') + 0.3, 'senala'],
        [m('s5_respuesta', 'respaldo') - 0.05, m('s5_respuesta', 'respaldo') + 0.45, 'salto'],
        [m('s6_pregunta2', 'jurado') - 0.1, sw[6] - 0.1, 'piensa'],
        [m('s7_respuesta2', 'planteamientos') - 0.1, m('s7_respuesta2', 'pertinentes') + 0.4, 'senala'],
        [m('s8_cta', 'guarda') - 0.05, fin - 0.1, 'senalaI'],
        [fin + 0.55, 999, 'birrete'],
        [m('s8_cta', 'cea') - 0.05, m('s8_cta', 'cea') + 0.95, 'alas'],
      ],
    }),
    sfx: (m, sw, fin) => {
      const g = 's1_gancho', i = 's2_intro', d = 's3_info', p = 's4_pregunta', r = 's5_respuesta', q = 's6_pregunta2', s = 's7_respuesta2', c = 's8_cta';
      return [
        // 1 · gancho
        { type: 'impact', t: m(g, 'cuidado') - 0.04, gain: 0.8 },
        { type: 'pop_big', t: m(g, 'cuidado') + 0.02, gain: 0.6 },
        { type: 'whoosh', t: m(g, 'jurado') - 0.2, gain: 0.45, pan: 0.4 },
        { type: 'scan', t: m(g, 'descubrir'), gain: 0.35 },
        { type: 'swipe', t: m(g, 'las') - 0.12, gain: 0.4 },
        { type: 'shimmer', t: m(g, 'teorias') - 0.05, gain: 0.55 },
        { type: 'swoosh_up', t: sw[1] - 0.75, gain: 0.45 },
        // 2 · tesis
        { type: 'whoosh', t: sw[1] - 0.12, gain: 0.5 },
        { type: 'paper', t: m(i, 'aprende') - 0.05, gain: 0.55 },
        { type: 'paper', t: m(i, 'aprende') + 0.35, gain: 0.4 },
        { type: 'focus', t: m(i, 'sustento') - 0.08, gain: 0.5 },
        // 3 · teoría, autor, variable
        { type: 'whoosh', t: sw[2] - 0.25, gain: 0.45, pan: -0.3 },
        { type: 'pop', t: m(d, 'no'), gain: 0.35, pan: -0.4 },
        { type: 'pop', t: m(d, 'no') + 0.16, gain: 0.35 },
        { type: 'pop', t: m(d, 'no') + 0.32, gain: 0.35, pan: 0.4 },
        { type: 'tap', t: m(d, 'autores'), gain: 0.45 },
        { type: 'swipe', t: m(d, 'autores') + 0.4, gain: 0.4, pan: -0.4 },
        { type: 'step', t: m(d, 'debes') - 0.05, gain: 0.45 },
        { type: 'shimmer', t: m(d, 'teoria') - 0.05, gain: 0.45 },
        { type: 'blip', t: m(d, 'respalda'), gain: 0.4 },
        { type: 'success_small', t: m(d, 'variables') + 0.05, gain: 0.45, pan: 0.3 },
        // 4 · pregunta 1
        { type: 'riser', t: sw[3] - 0.5, gain: 0.35 },
        { type: 'mic_on', t: sw[3] + 0.08, gain: 0.45 },
        { type: 'pop_big', t: m(p, 'que') + 0.2, gain: 0.5 },
        { type: 'ticks', t: m(p, 'preguntan'), gain: 0.3 },
        // 5 · respuesta 1
        { type: 'whoosh', t: sw[4] - 0.25, gain: 0.45 },
        { type: 'swoosh_up', t: sw[4] + 0.1, gain: 0.35 },
        { type: 'pop', t: m(r, 'elegi'), gain: 0.35, pan: -0.3 },
        { type: 'blip', t: m(r, 'permite'), gain: 0.4 },
        { type: 'swipe', t: m(r, 'fundamentos') - 0.12, gain: 0.4, pan: 0.4 },
        { type: 'pop', t: m(r, 'variable') - 0.04, gain: 0.35, pan: 0.3 },
        { type: 'shimmer', t: m(r, 'respaldo') - 0.1, gain: 0.5 },
        { type: 'scan', t: m(r, 'analizar') - 0.1, gain: 0.35 },
        { type: 'pop', t: m(r, 'problematica') - 0.06, gain: 0.4 },
        // 6 · pregunta 2
        { type: 'whoosh', t: sw[5] - 0.25, gain: 0.45, pan: 0.3 },
        { type: 'mic_on', t: sw[5] + 0.08, gain: 0.4 },
        { type: 'pop', t: m(q, 'y') - 0.1, gain: 0.35, pan: -0.4 },
        { type: 'pop', t: m(q, 'y') + 0.08, gain: 0.35, pan: 0.4 },
        { type: 'pop_big', t: m(q, 'pregunta') - 0.1, gain: 0.45 },
        { type: 'tap', t: m(q, 'utilizaste'), gain: 0.35, pan: -0.4 },
        { type: 'tap', t: m(q, 'utilizaste') + 0.34, gain: 0.35, pan: 0.4 },
        { type: 'tap', t: m(q, 'autor') - 0.05, gain: 0.4, pan: -0.4 },
        // 7 · respuesta 2
        { type: 'whoosh', t: sw[6] - 0.25, gain: 0.45 },
        { type: 'swoosh_up', t: sw[6] + 0.1, gain: 0.35 },
        { type: 'swipe', t: m(s, 'porque') - 0.1, gain: 0.4, pan: 0.4 },
        { type: 'focus', t: m(s, 'planteamientos') - 0.1, gain: 0.45 },
        { type: 'paper', t: m(s, 'planteamientos'), gain: 0.35 },
        { type: 'success_small', t: m(s, 'pertinentes') - 0.02, gain: 0.45, pan: 0.3 },
        { type: 'success_small', t: m(s, 'relacionan') - 0.02, gain: 0.45, pan: 0.3 },
        { type: 'shimmer', t: m(s, 'investigacion') - 0.05, gain: 0.45 },
        // 8 · cierre
        { type: 'whoosh', t: sw[7] - 0.25, gain: 0.45 },
        { type: 'pop_big', t: m(c, 'guarda') - 0.05, gain: 0.5 },
        { type: 'success', t: m(c, 'video') - 0.02, gain: 0.45 },
        { type: 'swoosh_up', t: fin - 0.05, gain: 0.5 },
        { type: 'logo', t: fin + 0.25, gain: 0.6 },
        { type: 'impact', t: m(c, 'cea') - 0.05, gain: 0.45 },
        { type: 'pop', t: m(c, 'cea') + 0.55, gain: 0.4 },
        { type: 'pop', t: m(c, 'cea') + 0.85, gain: 0.35 },
      ];
    },
  });
}
