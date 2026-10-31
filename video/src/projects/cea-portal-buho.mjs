// GROUP CEA · Portal del Cliente — opción 1: con el búho (recorrido didáctico, ≈ 41 s, 1080 × 1920).
// Pantallas REALES del portal (assets/portal/, capturadas de VIDEO_portal) en un celular; el búho presenta.
//  1) Plano de la oficina de GROUP CEA (fondo oficial del portal) → «Portal del Cliente» + inicio de sesión.
//  2) Tu expediente: asesor asignado, 68 % de avance y la ruta académica (desplazamiento + foco).
//  3) Mensajes: chat directo con el asesor, archivos y todo guardado en el expediente.
//  4) Asistentes de IA: «Mejorar con IA» reescribe el borrador, «Transcribir audio/video» y «Resumen con IA».
//  5) Cursos y diplomados: catálogo y lecciones.
//  6) Cierre: logo, «¿Quieres tu acceso? Contrata tu asesoría con GROUP CEA» + WhatsApp; el búho con birrete.
import { clamp, E, lerp, prog, spring, rgba } from '../lib/core.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { buildSubs, drawSubs, sceneTitle, wipe } from '../lib/cea/explica.mjs';
import { PT, CAP, caja, loadPortal, bgPortal, topBarPortal, phone, foco, toque, etiqueta, destellos, barrido, endPortal } from '../lib/cea/portal.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();
await loadPortal();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_expediente'), S3 = seg('s3_mensajes'), S4 = seg('s4_ia'), S5 = seg('s5_cursos'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);
  const SUBS = buildSubs(tl, { maxChars: 30 });

  const T = {};
  T.sw = [0, S2.speechStart - 0.3, S3.speechStart - 0.3, S4.speechStart - 0.3, S5.speechStart - 0.3, S6.speechStart - 0.35];
  T.end = T.sw[5];
  T.morph = T.step1 = T.sw[1];
  T.h2 = T.sw[2];
  T.h3 = T.sw[3];
  T.recuerda = S5.speechStart - 0.1;
  T.brk = 1.2;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S5.speechEnd - 1.0);
  T.final = END - 1.35;
  // 1
  T.presenta = M1.presento - 0.05;
  T.telefono = M1.portal - 0.1;
  T.login = M1.cliente + 0.2;
  // 2
  T.asesor = M2.asesor - 0.25;
  T.avance = M2.porcentaje - 0.25;
  T.ruta = M2.etapa - 0.2;
  // 3
  T.directo = M3.conversas;
  T.archivos = M3.archivos - 0.15;
  T.guardado = M3.guardado - 0.1;
  // 4
  T.ia = M4.asistentes;
  T.mejorar = M4.mejoran - 0.2;
  T.transcribir = M4.transcriben - 0.15;
  T.resumen = M4.resumen - 0.3;
  // 5
  T.lecciones = M5.lecciones - 0.25;
  T.videos = M5.videos - 0.1;
  T.evaluaciones = M5.evaluaciones - 0.1;
  // 6
  T.wa = M6.contrata;
  T.escribe = M6.escribenos;

  let ctx = null;
  const PH = { x: 648, y: 912, w: 492 };
  const CHIP_X = 48;

  /** Etiquetas de la columna izquierda (aparecen en sus tiempos). */
  function chips(t, lista, y0 = 560, paso = 116) {
    lista.forEach(([texto, icono, t0, sub], i) => {
      etiqueta(ctx, CHIP_X, y0 + i * paso, texto, { k: spring(t - t0, 3, 0.5), icono, align: 'left', size: 26, h: 68, sub });
    });
  }

  // ------------------------------------------------------------ 1 · gancho
  function scene1(t) {
    const cine = 1 - E.inOutCubic(prog(t, T.presenta, 0.7));
    bgPortal(ctx, t, { fx: lerp(0.27, 0.31, clamp(t / 5)), fy: 0.4, zoom: lerp(1.0, 1.14, clamp(t / 5)), nitida: cine, oscuro: lerp(0.78, 0.18, cine) });
    if (t > T.presenta - 0.1) sceneTitle(ctx, t, { kicker: 'GROUP CEA', title: 'Portal del Cliente', tIn: T.presenta, y: 232, size: 62 });
    const k = spring(t - T.telefono, 2.4, 0.6);
    if (k > 0.001) {
      ctx.save();
      ctx.translate(0, (1 - k) * 900);
      const m = phone(ctx, PH.x, PH.y, PH.w, { cap: 'login_movil' });
      foco(ctx, m.pant, m.map(caja('login_movil', 'tarjeta')), clamp((t - T.login) / 0.4) * (1 - clamp((t - T.sw[1] + 0.4) / 0.3)));
      ctx.restore();
      chips(t, [['Tu tesis', 'cap', T.login + 0.1, 'siempre a la vista'], ['Tu asesor', 'bubble', T.login + 0.35, 'a un mensaje']], 720);
    }
  }

  // ------------------------------------------------------------ 2 · expediente
  function scene2(t) {
    bgPortal(ctx, t, { fx: 0.32, zoom: 1.1, oscuro: 0.8 });
    const box = (k) => caja('expediente_movil', k);
    const objetivo = (b, arriba) => b[1] - arriba;
    const keys = [[T.sw[1], 0], [T.asesor, objetivo(box('asesor'), 170)], [T.avance, objetivo(box('avance'), 330)], [T.ruta, objetivo(box('ruta'), 190)]];
    let scroll = 0;
    for (let i = 0; i < keys.length; i++) {
      if (t >= keys[i][0]) {
        const prev = i === 0 ? 0 : keys[i - 1][1];
        scroll = lerp(prev, keys[i][1], E.inOutCubic(clamp((t - keys[i][0]) / 0.55)));
      }
    }
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap: 'expediente_movil', scroll });
    const pA = clamp((t - T.asesor - 0.45) / 0.3) * (1 - clamp((t - T.avance) / 0.2));
    const pV = clamp((t - T.avance - 0.45) / 0.3) * (1 - clamp((t - T.ruta) / 0.2));
    const pR = clamp((t - T.ruta - 0.45) / 0.3);
    foco(ctx, m.pant, m.map(box('asesor')), pA);
    foco(ctx, m.pant, m.map(box('avance')), pV);
    foco(ctx, m.pant, m.map(box('ruta')), pR);
    chips(t, [['Asesor asignado', 'cap', T.asesor + 0.3], ['68 % de avance', 'chart', T.avance + 0.3], ['Etapas de tu tesis', 'flow', T.ruta + 0.3]]);
  }

  // ------------------------------------------------------------ 3 · mensajes
  function scene3(t) {
    bgPortal(ctx, t, { fx: 0.55, zoom: 1.1, oscuro: 0.8 });
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap: 'mensajes_movil' });
    const b = (k) => caja('mensajes_movil', k);
    foco(ctx, m.pant, m.map(b('ultimo')), clamp((t - T.directo) / 0.35) * (1 - clamp((t - T.archivos) / 0.2)));
    foco(ctx, m.pant, m.map(b('adjunto')), clamp((t - T.archivos - 0.1) / 0.35) * (1 - clamp((t - T.guardado) / 0.25)));
    chips(t, [['Chat directo', 'bubble', T.directo + 0.1, 'con tu asesor'], ['Avances y archivos', 'folder', T.archivos + 0.15], ['Todo queda guardado', 'shield', T.guardado, 'en tu expediente']]);
  }

  // ------------------------------------------------------------ 4 · asistentes de IA
  function scene4(t) {
    bgPortal(ctx, t, { fx: 0.62, zoom: 1.1, oscuro: 0.8 });
    const aRes = E.inOutCubic(prog(t, T.resumen, 0.4));
    const pCross = clamp((t - T.mejorar - 0.55) / 0.35);
    const ba = (k) => caja('borrador_antes_movil', k), bd = (k) => caja('borrador_despues_movil', k);
    const m = phone(ctx, PH.x, PH.y, PH.w, {
      cap: aRes >= 1 ? 'resumen_ia_movil' : 'borrador_antes_movil',
      otra: aRes >= 1 ? null : aRes > 0 ? { cap: 'resumen_ia_movil', p: aRes } : { cap: 'borrador_despues_movil', p: pCross },
    });
    if (aRes < 1) {
      const fade = 1 - aRes;
      const mej = m.map(ba('mejorar'));
      if (mej) toque(ctx, mej[0] + mej[2] / 2, mej[1] + mej[3] / 2, t, T.mejorar + 0.25);
      barrido(ctx, m.map(ba('editor')), clamp((t - T.mejorar - 0.3) / 0.7));
      foco(ctx, m.pant, m.map(bd('editor')), clamp((t - T.mejorar - 0.95) / 0.3) * (1 - clamp((t - T.transcribir) / 0.2)) * fade);
      foco(ctx, m.pant, m.map(ba('transcribir')), clamp((t - T.transcribir) / 0.3) * (1 - clamp((t - T.resumen) / 0.25)));
    }
    const br = (k) => caja('resumen_ia_movil', k);
    foco(ctx, m.pant, m.map(br('ejecutivo')), clamp((t - T.resumen - 0.4) / 0.3) * (1 - clamp((t - T.resumen - 1.3) / 0.25)));
    foco(ctx, m.pant, m.map(br('pasos')), clamp((t - T.resumen - 1.35) / 0.3));
    destellos(ctx, PH.x + PH.w / 2 - 10, PH.y - 470, 60, t, clamp((t - T.ia) / 0.4) * (1 - clamp((t - T.ia - 1.6) / 0.5)));
    chips(t, [['Mejora tu redacción', 'bulb', T.mejorar + 0.3], ['Transcribe tus audios', 'mic', T.transcribir + 0.1], ['Resume tus conversaciones', 'article', T.resumen + 0.3]]);
    if (t > T.ia - 0.1) etiqueta(ctx, CHIP_X, 440, 'IA', { k: spring(t - T.ia, 3, 0.5), size: 30, h: 60, fondo: (a, b) => `${PT.dorado}`, color: PT.tinta, align: 'left', icono: 'bulb', iconoFondo: PT.tinta });
  }

  // ------------------------------------------------------------ 5 · cursos
  function scene5(t) {
    bgPortal(ctx, t, { fx: 0.72, zoom: 1.1, oscuro: 0.8 });
    const p = clamp((t - T.lecciones) / 0.35);
    const m = phone(ctx, PH.x, PH.y, PH.w, { cap: p >= 1 ? 'curso_detalle_movil' : 'cursos_movil', otra: p >= 1 ? null : { cap: 'curso_detalle_movil', p } });
    foco(ctx, m.pant, m.map(caja('cursos_movil', 'curso')), clamp((t - T.sw[4] - 0.5) / 0.3) * (1 - p));
    foco(ctx, m.pant, m.map(caja('curso_detalle_movil', 'progreso')), clamp((t - T.lecciones - 0.4) / 0.3), { pad: 10 });
    chips(t, [['Lecciones', 'book', T.lecciones + 0.1], ['Videos', 'play', T.videos], ['Evaluaciones', 'clipboard', T.evaluaciones]]);
  }

  // ------------------------------------------------------------ 6 · cierre
  function scene6(t) {
    bgPortal(ctx, t, { fx: 0.3, zoom: 1.15, oscuro: 0.82 });
    endPortal(ctx, t, { tIn: T.end + 0.05, tWa: T.wa, pregunta: '¿Quieres tu acceso?', llamada: 'Contrata tu asesoría con GROUP CEA' });
  }

  // ------------------------------------------------------------ búho y fotograma
  const OWL = { x: 872, y: 1892, w: 300 };
  const BUHO_KEYS = [
    [-1, 'curioso'],
    [M1.presento - 0.05, 'feliz'],
    [S2.speechStart - 0.05, 'confiado'],
    [S3.speechStart - 0.05, 'feliz'],
    [M3.archivos - 0.05, 'guino'],
    [S4.speechStart - 0.05, 'sorprendido'],
    [M4.mejoran - 0.05, 'idea'],
    [S5.speechStart - 0.05, 'emocionado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [M1.presento, M4.mejoran + 0.4, T.escribe];
  const ESCENAS = [scene1, scene2, scene3, scene4, scene5, scene6];
  const TITULOS = [null, ['AL INGRESAR', 'Tu expediente'], ['MENSAJES', 'Habla con tu asesor'], ['INTELIGENCIA ARTIFICIAL', 'Asistentes de IA'], ['CURSOS Y DIPLOMADOS', 'Aprende a tu ritmo'], null];

  function renderFrame(c, t) {
    ctx = c;
    let i = 0;
    while (i + 1 < T.sw.length && t >= T.sw[i + 1]) i++;
    ESCENAS[i](t);
    if (TITULOS[i]) sceneTitle(ctx, t, { kicker: TITULOS[i][0], title: TITULOS[i][1], tIn: T.sw[i] + 0.05, y: 232, size: 56 });
    for (let k = 1; k < T.sw.length; k++) wipe(ctx, t, T.sw[k]);
    topBarPortal(ctx, t, { end: END, alpha: clamp((t - 0.3) / 0.4) });
    drawSubs(ctx, t, SUBS, { y: 1582, size: 40, maxW: 900 });
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t - 0.25, 2.4, 0.6), glow: 0.7 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL.x, OWL.y - 160, { n: 9, dist: 220, color: PT.doradoSuave, seed: Math.round(tk * 10), size: 15, dur: 0.6 });
    owlBubble(ctx, t, T.escribe - 0.05, '¡Escríbenos!', { x: 560, y: 1760, w: 300, h: 96 });
  }

  // ------------------------------------------------------------ efectos (discretos)
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.05, 'riser', { dur: 1.2, gain: 0.25 });
  cue(T.presenta, 'swoosh_up', { gain: 0.4 });
  cue(T.telefono + 0.2, 'pop_big', { gain: 0.38 });
  cue(T.login + 0.1, 'pop', { gain: 0.3, pan: -0.4 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.4 }));
  [T.asesor, T.avance, T.ruta].forEach((x, i) => cue(x + 0.3, 'pop', { pitch: 1 + i * 0.1, gain: 0.3, pan: -0.4 }));
  [T.directo, T.archivos, T.guardado].forEach((x, i) => cue(x + 0.1, 'pop', { pitch: 1 + i * 0.1, gain: 0.3, pan: -0.4 }));
  cue(T.ia, 'shimmer', { gain: 0.35 });
  cue(T.mejorar + 0.25, 'tap', { gain: 0.45 });
  cue(T.mejorar + 0.35, 'shimmer', { gain: 0.3 });
  cue(T.transcribir + 0.1, 'pop', { gain: 0.3, pan: -0.4 });
  cue(T.resumen, 'swipe', { gain: 0.32 });
  cue(T.resumen + 0.3, 'pop', { pitch: 1.2, gain: 0.3, pan: -0.4 });
  [T.lecciones, T.videos, T.evaluaciones].forEach((x, i) => cue(x + 0.1, 'pop', { pitch: 1 + i * 0.1, gain: 0.3, pan: -0.4 }));
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.wa, 'pop_big', { gain: 0.42 });
  cue(T.escribe, 'pop', { pitch: 1.25, gain: 0.4 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_portal-cliente_buho_41s_9x16.mp4' };
}
