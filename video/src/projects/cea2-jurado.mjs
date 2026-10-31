// GROUP CEA · Tesis 2 · «CEA EXPLICA» 5 — Cómo prepararte para responder al jurado (≈ 28 s).
// Fondo con hexágonos. Escenas:
//  1) «Cómo preparar tu sustentación»: presentación de tesis en pantalla + tarjeta «Preguntas del jurado» · 1·2·3.
//  2) «1. El problema y su relevancia»: la tesis resalta la formulación del problema y la justificación ·
//     «¿Por qué es importante?».
//  3) «2. Metodología y resultados»: tarjetas Metodología (enfoque → encuesta → análisis) y Resultados (68 %).
//  4) «3. Practica antes de sustentar»: cronómetro junto a la presentación; la lista de preguntas se vuelve lista de
//     verificación (simulacro, voz alta, mejorar) · «¡Más claridad!».
//  Cierre: «Comenta TESIS para más información».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { EX, gold, goldH, txt, txtW, box, popAt, check, badge, chip, qBadge, bars, link, stopwatch, buildSubs, explicaRender, endExplica, OWL_EX } from '../lib/cea/explica.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_problema'), S3 = seg('s3_metodo'), S4 = seg('s4_practica'), S5 = seg('s5_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);
  const SUBS = buildSubs(tl);

  const T = {};
  T.sw = [0, S2.speechStart - 0.3, S3.speechStart - 0.3, S4.speechStart - 0.3, S5.speechStart - 0.35];
  T.end = T.sw[4];
  T.soft = 1;
  T.morph = T.step1 = T.sw[1];
  T.h2 = T.sw[2];
  T.h3 = T.sw[3];
  T.recuerda = Math.max(S4.speechStart - 0.1, S4.speechEnd - 4.4);
  T.brk = 1.4;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S4.speechEnd - 1.3);
  T.final = END - 1.35;
  // 1
  T.qcard = M1.preguntas - 0.1;
  T.steps = M1.tres - 0.1;
  // 2
  T.hlP = M2.problema - 0.05;
  T.hlJ = M2.importante - 0.1;
  T.callout = M2.importante;
  // 3
  T.cM = M3.preparate;
  T.just = M3.justificar;
  T.cR = M3.explicar - 0.1;
  T.expl = M3.resultados;
  // 4
  T.watch = S4.speechStart - 0.1;
  T.list = M4.realiza - 0.1;
  T.chk = [M4.simulacro, M4.alta, M4.mejorar];
  T.clar = M4.claridad - 0.1;
  // cierre
  T.tA = M5.comenta - 0.05;
  T.tB = M5.tesis - 0.05;

  let ctx = null;

  function screen(x, y, w, h, k, { title, lines, stand = true }) {
    ctx.save();
    if (popAt(ctx, x, y, k)) {
      if (stand) {
        ctx.strokeStyle = '#8FA6CF';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y + h / 2); ctx.lineTo(x, y + h / 2 + 90);
        ctx.moveTo(x, y + h / 2 + 50); ctx.lineTo(x - 100, y + h / 2 + 130);
        ctx.moveTo(x, y + h / 2 + 50); ctx.lineTo(x + 100, y + h / 2 + 130);
        ctx.stroke();
      }
      box(ctx, x, y, w, h, { r: 16, shadow: 0.5, fill: EX.navyDark });
      rr(ctx, x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = goldH(ctx, x - w / 2, x + w / 2);
      ctx.fillRect(x - w / 2 + 12, y - h / 2 + 12, w - 24, 12);
      txt(ctx, title, x, y - h / 2 + 84, { size: Math.round(h * 0.075), font: 'M900', color: EX.ink });
      lines.forEach((ln, i) => txt(ctx, ln, x, y - h / 2 + 84 + (i + 1) * h * 0.1, { size: Math.round(h * 0.058), font: 'M700', color: EX.navyLight }));
      ctx.fillStyle = EX.line;
      rr(ctx, x - w / 2 + 48, y + h / 2 - 58, w * 0.3, 12, 6); ctx.fill();
      rr(ctx, x - w / 2 + 48, y + h / 2 - 38, w * 0.2, 10, 5); ctx.fill();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · cómo preparar tu sustentación
  function scene1(t) {
    screen(540, 650, 820, 450, spring(t + 0.2, 2.4, 0.6), { title: 'Sustentación de tesis', lines: ['Calidad del servicio y', 'satisfacción del cliente'] });
    const kq = spring(t - T.qcard, 2.8, 0.55);
    ctx.save();
    ctx.translate(540, 1000);
    ctx.rotate(0.02 + Math.sin(t * 1.5) * 0.008);
    ctx.translate(-540, -1000);
    if (popAt(ctx, 540, 1000, kq)) {
      box(ctx, 540, 1000, 700, 170, { r: 30, shadow: 0.5, stroke: (a, b) => goldH(ctx, a, b), lw: 4 });
      txt(ctx, 'Preguntas', 420, 988, { size: 40, font: 'M900', color: EX.ink, align: 'left' });
      txt(ctx, 'del jurado', 420, 1036, { size: 40, font: 'M900', color: EX.ink, align: 'left' });
    }
    ctx.restore();
    qBadge(ctx, 320, 1000, 64, { k: spring(t - T.qcard - 0.12, 3, 0.45), rot: Math.sin(t * 3) * 0.07 });
    const labels = ['Problema', 'Metodología', 'Práctica'];
    const ws = labels.map((l) => txtW(ctx, l, 24, 'M800') + 24 * 1.3 + 48);
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + 28) / 2;
    labels.forEach((l, i) => { chip(ctx, x, 1150, l, { size: 24, h: 56, num: i + 1, k: spring(t - T.steps - i * 0.12, 3, 0.5), align: 'left' }); x += ws[i] + 14; });
  }

  // ------------------------------------------------------------ 2 · el problema y su relevancia
  const DOC = { x: 470, y: 800, w: 760, h: 640 };
  const SECS = [['1.1', 'Realidad problemática', null], ['1.2', 'Formulación del problema', 'P'], ['1.3', 'Justificación', 'J'], ['1.4', 'Objetivos', null]];
  function scene2(t) {
    const k = spring(t - T.sw[1] - 0.05, 2.8, 0.55);
    const L = DOC.x - DOC.w / 2, Tp = DOC.y - DOC.h / 2;
    ctx.save();
    if (popAt(ctx, DOC.x, DOC.y, k)) {
      box(ctx, DOC.x, DOC.y, DOC.w, DOC.h, { r: 24, shadow: 0.45 });
      ctx.save();
      rr(ctx, L, Tp, DOC.w, DOC.h, 24);
      ctx.clip();
      ctx.fillStyle = EX.navy;
      ctx.fillRect(L, Tp, DOC.w, 84);
      ctx.restore();
      txt(ctx, 'TESIS · CAPÍTULO I', L + 40, Tp + 54, { size: 22, font: 'M800', color: EX.goldBright, align: 'left', ls: 3 });
      SECS.forEach(([n, s, key], i) => {
        const y = Tp + 156 + i * 128;
        const hp = key === 'P' ? E.outCubic(prog(t, T.hlP, 0.4)) : key === 'J' ? E.outCubic(prog(t, T.hlJ, 0.4)) : 0;
        if (hp > 0) {
          ctx.fillStyle = key === 'P' ? 'rgba(240,207,122,0.5)' : 'rgba(141,184,255,0.4)';
          rr(ctx, L + 28, y - 38, (DOC.w - 56) * hp, 56, 10);
          ctx.fill();
        }
        txt(ctx, n, L + 48, y, { size: 30, font: 'M900', color: EX.goldDeep, align: 'left' });
        txt(ctx, s, L + 118, y, { size: 30, font: 'M800', color: EX.ink, align: 'left' });
        ctx.fillStyle = EX.lineSoft;
        rr(ctx, L + 118, y + 32, DOC.w - 200, 10, 5); ctx.fill();
        rr(ctx, L + 118, y + 54, DOC.w - 320, 10, 5); ctx.fill();
      });
    }
    ctx.restore();
    // ¿por qué es importante?
    const kc = spring(t - T.callout, 3, 0.5);
    if (kc > 0.001) {
      ctx.save();
      if (popAt(ctx, 800, 1080, kc)) {
        box(ctx, 800, 1080, 420, 130, { r: 26, shadow: 0.5, fill: (a, b) => goldH(ctx, a, b) });
        txt(ctx, '¿Por qué es', 852, 1068, { size: 30, font: 'M900', color: EX.navyDark });
        txt(ctx, 'importante?', 852, 1106, { size: 30, font: 'M900', color: EX.navyDark });
      }
      ctx.restore();
      badge(ctx, 'bulb', 650, 1080, 40, { k: kc, fill: EX.navyDark });
    }
  }

  // ------------------------------------------------------------ 3 · metodología y resultados
  const MET = ['Enfoque cuantitativo', 'Encuesta · 120 clientes', 'Análisis estadístico'];
  function scene3(t) {
    const kM = spring(t - T.cM, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 290, 800, kM)) {
      box(ctx, 290, 800, 450, 580, { r: 28, shadow: 0.45 });
      txt(ctx, 'Metodología', 330, 576, { size: 36, font: 'M900', color: EX.ink });
      MET.forEach((m, i) => {
        const y = 680 + i * 140;
        const p = clamp((t - T.cM - 0.25 - i * 0.18) / 0.3);
        if (p <= 0) return;
        ctx.save();
        ctx.globalAlpha *= p;
        rr(ctx, 100, y - 44, 380, 88, 20);
        ctx.fillStyle = EX.navySoft;
        ctx.fill();
        const words = m.split(' · ');
        txt(ctx, words[0], 290, y + (words[1] ? -6 : 10), { size: 26, font: 'M800', color: EX.ink });
        if (words[1]) txt(ctx, words[1], 290, y + 28, { size: 22, font: 'M700', color: EX.navyLight });
        ctx.restore();
        if (i < 2 && p >= 1) link(ctx, 290, y + 48, 290, y + 92, clamp((t - T.cM - 0.5 - i * 0.18) / 0.25), { color: EX.gold, lw: 5, head: 14 });
      });
    }
    ctx.restore();
    badge(ctx, 'flow', 140, 568, 32, { k: kM });
    chip(ctx, 290, 1120, 'Justifica', { size: 26, h: 58, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: spring(t - T.just, 3, 0.5) });
    const kR = spring(t - T.cR, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 790, 800, kR)) {
      box(ctx, 790, 800, 450, 580, { r: 28, shadow: 0.45 });
      txt(ctx, 'Resultados', 830, 576, { size: 36, font: 'M900', color: EX.ink });
      bars(ctx, 790, 930, 360, 250, [12, 20, 68], prog(t, T.cR + 0.2, 0.9), { labels: ['Baja', 'Media', 'Alta'], hl: 2, size: 22 });
      txt(ctx, 'Satisfacción alta', 790, 1030, { size: 26, font: 'M800', color: rgba(EX.goldDeep, clamp((t - T.cR - 0.9) / 0.3)) });
    }
    ctx.restore();
    badge(ctx, 'chart', 640, 568, 32, { k: kR });
    chip(ctx, 790, 1120, 'Explica', { size: 26, h: 58, bg: EX.navyMid, fg: '#FFFFFF', k: spring(t - T.expl, 3, 0.5) });
  }

  // ------------------------------------------------------------ 4 · practica antes de sustentar
  const QS = ['¿Por qué elegiste este tema?', '¿Cómo seleccionaste la muestra?', '¿Qué mejorarías de tu estudio?'];
  function scene4(t) {
    const kw = spring(t - T.watch, 3, 0.5);
    const n = Math.max(0, Math.floor((t - T.watch) / 0.5));
    const sLeft = Math.max(0, 600 - n);
    const green = clamp((t - T.clar) / 0.4);
    stopwatch(ctx, 230, 616, 98, { k: kw, angle: (n + E.outBack(clamp((((t - T.watch) / 0.5) - n) / 0.35))) * (TAU / 60), arc: lerp(sLeft / 600, 1, green), label: `${Math.floor(sLeft / 60)}:${String(sLeft % 60).padStart(2, '0')}`, arcColor: green > 0.5 ? EX.green : EX.goldLight });
    screen(720, 610, 500, 282, spring(t - T.watch - 0.15, 2.8, 0.55), { title: 'Sustentación', lines: ['Simulacro'], stand: false });
    QS.forEach((q, i) => {
      const k = spring(t - T.list - i * 0.15, 3, 0.52);
      if (k <= 0.001) return;
      const y = 836 + i * 108;
      const p = clamp((t - T.chk[i]) / 0.35);
      ctx.save();
      if (popAt(ctx, 540, y, k)) {
        box(ctx, 540, y, 900, 90, { r: 45, shadow: 0.4, stroke: p > 0 ? EX.green : null, lw: 4 });
        txt(ctx, q, 168, y + 11, { size: 30, font: 'M800', color: p > 0 ? EX.ink : EX.muted, align: 'left' });
        ctx.beginPath(); ctx.arc(126, y, 28, 0, TAU);
        ctx.fillStyle = p > 0.5 ? EX.green : EX.goldLight;
        ctx.fill();
        if (p > 0.5) checkStroke(ctx, 126, y, 32, clamp(p * 2 - 1), '#FFFFFF', 7);
        else txt(ctx, '?', 126, y + 13, { size: 36, font: 'M900', color: EX.navyDark });
      }
      ctx.restore();
    });
    const kc = spring(t - T.clar, 3, 0.5);
    if (kc > 0.001) chip(ctx, 540, 1166, '¡Más claridad!', { size: 30, h: 66, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: kc, icon: 'bulb', iconBg: EX.navyDark, iconColor: EX.goldBright });
    sparkBurst(ctx, t, T.clar + 0.1, 540, 1166, { n: 12, dist: 360, color: EX.goldBright, seed: 87, size: 16, dur: 0.8 });
  }

  // ------------------------------------------------------------ búho y fotograma
  const BUHO_KEYS = [
    [-1, 'curioso'],
    [M1.tres - 0.05, 'feliz'],
    [S2.speechStart - 0.05, 'pensativo'],
    [M2.importante - 0.05, 'idea'],
    [S3.speechStart - 0.05, 'serio'],
    [M3.resultados - 0.05, 'feliz'],
    [S4.speechStart - 0.05, 'confiado'],
    [M4.claridad - 0.05, 'emocionado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [T.callout, T.expl + 0.2, T.clar + 0.1, T.tB + 0.4];
  function owl(t) {
    drawBuho(ctx, { ...OWL_EX, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL_EX.x, OWL_EX.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    owlBubble(ctx, t, T.tB, '¡Comenta TESIS!', { x: 828, y: 1478 });
  }
  const TITLES = [
    { kicker: 'SUSTENTACIÓN', title: 'Cómo preparar tu sustentación' },
    { kicker: 'PUNTO 1', title: 'El problema y su relevancia' },
    { kicker: 'PUNTO 2', title: 'Metodología y resultados' },
    { kicker: 'PUNTO 3', title: 'Practica antes de sustentar' },
  ];
  function renderFrame(c, t) {
    ctx = c;
    explicaRender(ctx, t, {
      pattern: 'hex', end: END, sw: T.sw, titles: TITLES, scenes: [scene1, scene2, scene3, scene4],
      endCard: (tt) => endExplica(ctx, tt, { tIn: T.end + 0.05, cta: 'comment', tA: T.tA, tB: T.tB }), subs: SUBS, owl,
    });
  }

  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.02, 'swipe', { gain: 0.4 });
  cue(T.qcard, 'pop_big', { gain: 0.36 });
  cue(T.qcard + 0.12, 'boing', { gain: 0.2 });
  [0, 1, 2].forEach((i) => cue(T.steps + i * 0.12, 'pop', { pitch: 1 + i * 0.12, gain: 0.32, pan: [-0.4, 0, 0.4][i] }));
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  cue(T.hlP, 'scribble', { dur: 0.35, gain: 0.25 });
  cue(T.hlJ, 'scribble', { dur: 0.35, gain: 0.22 });
  cue(T.callout, 'pop_big', { gain: 0.34, pan: 0.4 });
  cue(T.cM, 'swipe', { gain: 0.32, pan: -0.35 });
  cue(T.just, 'pop', { gain: 0.32, pan: -0.35 });
  cue(T.cR, 'swipe', { gain: 0.32, pan: 0.35 });
  cue(T.expl, 'pop', { pitch: 1.1, gain: 0.32, pan: 0.35 });
  cue(T.watch, 'ticks', { dur: 1.6, gain: 0.22, pan: -0.4 });
  T.chk.forEach((tc, i) => cue(tc, 'success_small', { pitch: 1 + i * 0.08, gain: 0.34 }));
  cue(T.clar, 'shimmer', { gain: 0.38 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.tA, 'pop', { gain: 0.36 });
  cue(T.tB, 'typing', { dur: 0.35, gain: 0.3 });
  cue(T.tB + 0.45, 'pop_big', { gain: 0.38 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea-tesis2_jurado_28s_9x16.mp4' };
}
