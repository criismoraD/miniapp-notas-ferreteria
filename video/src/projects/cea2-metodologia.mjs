// GROUP CEA · Tesis 2 · «CEA EXPLICA» 3 — ¿Qué responder si el jurado cuestiona tu metodología? (≈ 26,5 s).
// Fondo con diagonales. Sin personajes humanos: el jurado es una tarjeta de pregunta. Escenas:
//  1) «Pregunta del jurado: ¿Por qué elegiste esta metodología?»: diapositiva de sustentación y tarjeta con «?»;
//     «¡No improvises!».
//  2) «Objetivos + datos + metodología»: tres nodos unidos por líneas doradas alrededor de «Tu respuesta».
//  3) «Explica tu elección con argumentos»: encuesta de satisfacción → gráfico de resultados · enfoque cuantitativo ·
//     datos numéricos.
//  4) «Comprende. Justifica. Responde.»: diapositiva ordenada + lista de verificación.
//  Cierre: «Comenta TESIS para más información».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { EX, gold, goldH, txt, txtW, box, popAt, check, badge, chip, qBadge, bars, link, spark, buildSubs, explicaRender, endExplica, OWL_EX } from '../lib/cea/explica.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_relaciona'), S3 = seg('s3_ejemplo'), S4 = seg('s4_justifica'), S5 = seg('s5_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);
  const SUBS = buildSubs(tl);

  const T = {};
  T.sw = [0, S2.speechStart - 0.3, S3.speechStart - 0.3, S4.speechStart - 0.3, S5.speechStart - 0.35];
  T.end = T.sw[4];
  T.soft = 1;
  T.warn = M1.pregunta;
  T.morph = T.step1 = T.sw[1];
  T.h2 = T.sw[2];
  T.h3 = T.sw[3];
  T.recuerda = S4.speechStart - 0.1;
  T.brk = 1.3;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S4.speechEnd - 1.2);
  T.final = END - 1.35;
  // 1
  T.slide = -0.2;
  T.qcard = M1.jurado - 0.05;
  T.qmark = M1.pregunta;
  T.noimp = M1.no - 0.05;
  // 2
  T.nO = M2.objetivos - 0.1;
  T.nD = M2.datos - 0.1;
  T.nM = M2.obtener - 0.05;
  T.center = M2.relacionar - 0.1;
  // 3
  T.form = S3.speechStart;
  T.stars = M3.medir;
  T.chart = M3.satisfaccion;
  T.n = M3.clientes;
  T.cuanti = M3.cuantitativo;
  T.num = M3.numericos - 0.05;
  // 4
  T.slide4 = S4.speechStart - 0.15;
  T.chk = [M4.justifica - 0.3, M4.objetivos, M4.investigacion - 0.1];
  // cierre
  T.tA = M5.comenta - 0.05;
  T.tB = M5.tesis - 0.05;

  let ctx = null;

  /** Diapositiva 16:9 con barra superior. */
  function slide(x, y, w, h, { title, sub, k = 1, dim = 0 }) {
    ctx.save();
    if (popAt(ctx, x, y, k)) {
      box(ctx, x, y, w, h, { r: 18, shadow: 0.45 });
      ctx.save();
      rr(ctx, x - w / 2, y - h / 2, w, h, 18);
      ctx.clip();
      ctx.fillStyle = EX.navy;
      ctx.fillRect(x - w / 2, y - h / 2, w, 70);
      ctx.fillStyle = goldH(ctx, x - w / 2, x + w / 2);
      ctx.fillRect(x - w / 2, y - h / 2 + 70, w, 5);
      ctx.restore();
      txt(ctx, title, x - w / 2 + 34, y - h / 2 + 46, { size: 26, font: 'M800', color: '#FFFFFF', align: 'left' });
      if (sub) txt(ctx, sub, x + w / 2 - 30, y - h / 2 + 46, { size: 18, font: 'M700', color: EX.goldBright, align: 'right', ls: 2 });
      if (dim > 0) { ctx.fillStyle = `rgba(4,22,49,${0.35 * dim})`; rr(ctx, x - w / 2, y - h / 2, w, h, 18); ctx.fill(); }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · la pregunta del jurado
  function scene1(t) {
    const ks = spring(t - T.slide, 2.6, 0.6);
    slide(540, 640, 860, 420, { title: 'Sustentación de tesis', sub: 'METODOLOGÍA', k: ks, dim: clamp((t - T.qcard) / 0.4) });
    if (ks > 0.001) {
      ctx.save();
      ctx.globalAlpha *= clamp(ks * 2) * (1 - 0.35 * clamp((t - T.qcard) / 0.4));
      ctx.fillStyle = EX.line;
      for (let i = 0; i < 4; i++) { rr(ctx, 160, 560 + i * 54, 380 - i * 40, 14, 7); ctx.fill(); }
      bars(ctx, 760, 790, 300, 150, [30, 55, 80], 1, { size: 0, unit: '', hl: 2 });
      ctx.restore();
    }
    const kq = spring(t - T.qcard, 2.8, 0.55);
    ctx.save();
    ctx.translate(540, 960);
    ctx.rotate(-0.025 + Math.sin(t * 1.4) * 0.008);
    ctx.translate(-540, -960);
    if (popAt(ctx, 540, 960, kq)) {
      box(ctx, 540, 960, 760, 250, { r: 30, shadow: 0.5, stroke: (a, b) => goldH(ctx, a, b), lw: 4 });
      chip(ctx, 210, 860, 'JURADO', { size: 18, h: 40, bg: EX.navy, fg: EX.goldBright, align: 'left', shadow: 0 });
      txt(ctx, '¿Por qué elegiste', 360, 952, { size: 40, font: 'M900', color: EX.ink, align: 'left' });
      txt(ctx, 'esta metodología?', 360, 1004, { size: 40, font: 'M900', color: EX.ink, align: 'left' });
    }
    ctx.restore();
    qBadge(ctx, 262, 966, 70, { k: spring(t - T.qmark, 3, 0.45), rot: Math.sin(t * 3) * 0.07 });
    const kn = spring(t - T.noimp, 3, 0.45);
    if (kn > 0.001) {
      ctx.save();
      ctx.translate(540 + Math.sin(t * 40) * 6 * (1 - clamp((t - T.noimp) / 0.4)), 1150);
      ctx.translate(-540, -1150);
      chip(ctx, 540, 1150, '¡No improvises!', { size: 30, h: 66, bg: EX.red, fg: '#FFFFFF', k: kn, icon: 'warning', iconBg: '#B5362D' });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ 2 · objetivos + datos + método
  const NODES = [
    { x: 540, y: 560, icon: 'target', l: 'Objetivos', t: () => T.nO },
    { x: 290, y: 930, icon: 'database', l: 'Datos', t: () => T.nD },
    { x: 790, y: 930, icon: 'flow', l: 'Método', t: () => T.nM },
  ];
  function scene2(t) {
    const edges = [[0, 1, T.nD + 0.1], [1, 2, T.nM + 0.1], [2, 0, T.nM + 0.3]];
    edges.forEach(([a, b, t0]) => {
      const p = E.outCubic(prog(t, t0, 0.45));
      if (p <= 0) return;
      const A = NODES[a], B = NODES[b];
      link(ctx, A.x, A.y, B.x, B.y, p, { color: EX.goldBright, lw: 7, head: 0 });
      if (p >= 1) {
        const ph = ((t - t0) * 0.9) % 1;
        spark(ctx, lerp(A.x, B.x, ph), lerp(A.y, B.y, ph), 9, Math.sin(Math.PI * ph) * 1.3);
      }
    });
    const kc = spring(t - T.center, 3, 0.5);
    if (kc > 0.001) chip(ctx, 540, 806, 'Tu respuesta', { size: 30, h: 70, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: kc * (1 + 0.05 * Math.sin(t * 5)), icon: 'bubble', iconBg: EX.navyDark, iconColor: EX.goldBright });
    NODES.forEach((n) => {
      const k = spring(t - n.t(), 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      if (popAt(ctx, n.x, n.y, k)) {
        box(ctx, n.x, n.y, 330, 132, { r: 66, shadow: 0.45 });
        txt(ctx, n.l, n.x + 40, n.y + 13, { size: 38, font: 'M900', color: EX.ink });
      }
      ctx.restore();
      badge(ctx, n.icon, n.x - 110, n.y, 44, { k });
    });
  }

  // ------------------------------------------------------------ 3 · ejemplo: encuesta → resultados
  const FORM = { x: 290, y: 690, w: 440, h: 360 };
  const CH = { x: 790, y: 690, w: 440, h: 360 };
  function scene3(t) {
    const kf = spring(t - T.form, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, FORM.x, FORM.y, kf)) {
      box(ctx, FORM.x, FORM.y, FORM.w, FORM.h, { r: 26, shadow: 0.45 });
      const L = FORM.x - FORM.w / 2, Tp = FORM.y - FORM.h / 2;
      txt(ctx, 'ENCUESTA', L + 96, Tp + 54, { size: 20, font: 'M800', color: EX.navyLight, align: 'left', ls: 3 });
      txt(ctx, '¿Qué tan satisfecho', L + 36, Tp + 128, { size: 28, font: 'M800', color: EX.ink, align: 'left' });
      txt(ctx, 'está con el servicio?', L + 36, Tp + 166, { size: 28, font: 'M800', color: EX.ink, align: 'left' });
      const sp = clamp((t - T.stars) / 0.6);
      for (let i = 0; i < 5; i++) {
        const cx = L + 70 + i * 74, cy = Tp + 242;
        const on = sp * 5 > i + 0.2 && i < 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const r = j % 2 ? 13 : 30;
          const a = -Math.PI / 2 + (j * Math.PI) / 5;
          if (j === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = on ? EX.gold : EX.lineSoft;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = on ? EX.goldDeep : EX.line;
        ctx.stroke();
        ctx.restore();
      }
      chip(ctx, L + 36, Tp + FORM.h - 48, 'n = 120 clientes', { size: 21, h: 44, bg: EX.navySoft, fg: EX.navyLight, k: spring(t - T.n, 3, 0.5), align: 'left', shadow: 0 });
    }
    ctx.restore();
    badge(ctx, 'clipboard', FORM.x - FORM.w / 2 + 52, FORM.y - FORM.h / 2 + 46, 28, { k: kf });
    link(ctx, FORM.x + FORM.w / 2 + 8, FORM.y, CH.x - CH.w / 2 - 8, CH.y, E.outCubic(prog(t, T.chart - 0.2, 0.35)), { color: EX.goldBright, lw: 8, head: 20 });
    const kc = spring(t - T.chart, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, CH.x, CH.y, kc)) {
      box(ctx, CH.x, CH.y, CH.w, CH.h, { r: 26, shadow: 0.45 });
      const L = CH.x - CH.w / 2, Tp = CH.y - CH.h / 2;
      txt(ctx, 'RESULTADOS', L + 96, Tp + 54, { size: 20, font: 'M800', color: EX.navyLight, align: 'left', ls: 3 });
      bars(ctx, CH.x, Tp + 290, 360, 170, [4, 8, 18, 41, 29], prog(t, T.chart + 0.1, 0.9), { labels: ['1', '2', '3', '4', '5'], hl: 3, size: 20 });
    }
    ctx.restore();
    badge(ctx, 'chart', CH.x - CH.w / 2 + 52, CH.y - CH.h / 2 + 46, 28, { k: kc });
    const ka = spring(t - T.cuanti, 3, 0.5), kb = spring(t - T.num, 3, 0.5);
    if (ka > 0.001) chip(ctx, 540, 960, 'Enfoque cuantitativo', { size: 30, h: 70, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: ka, icon: 'calc', iconBg: EX.navyDark, iconColor: EX.goldBright });
    if (kb > 0.001) chip(ctx, 540, 1066, 'Datos numéricos', { size: 28, h: 64, bg: '#FFFFFF', fg: EX.ink, k: kb, icon: 'table', iconBg: EX.navyMid });
    sparkBurst(ctx, t, T.cuanti, 540, 960, { n: 10, dist: 300, color: EX.goldBright, seed: 23, size: 15, dur: 0.7 });
  }

  // ------------------------------------------------------------ 4 · comprende, justifica, responde
  const BUL = [['Enfoque', 'cuantitativo', 'calc'], ['Instrumento', 'encuesta', 'clipboard'], ['Muestra', '120 clientes', 'database']];
  const CHK = ['Comprende', 'Justifica', 'Responde'];
  function scene4(t) {
    const ks = spring(t - T.slide4, 2.8, 0.55);
    slide(540, 640, 900, 380, { title: 'Metodología', sub: 'DIAPOSITIVA 8', k: ks });
    BUL.forEach(([a, b, ic], i) => {
      const k = spring(t - T.slide4 - 0.2 - i * 0.12, 3, 0.5);
      if (k <= 0.001) return;
      const y = 560 + i * 82;
      badge(ctx, ic, 160, y, 26, { k });
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2);
      txt(ctx, `${a}:`, 204, y + 11, { size: 30, font: 'M700', color: EX.muted, align: 'left' });
      txt(ctx, b, 204 + txtW(ctx, `${a}: `, 30, 'M700'), y + 11, { size: 30, font: 'M900', color: EX.ink, align: 'left' });
      ctx.restore();
    });
    const kl = spring(t - T.slide4 - 0.3, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 540, 1000, kl)) {
      box(ctx, 540, 1000, 900, 200, { r: 28, shadow: 0.45 });
      CHK.forEach((c, i) => {
        const x = 250 + i * 290;
        const p = clamp((t - T.chk[i]) / 0.4);
        rr(ctx, x - 104, 972, 52, 52, 12);
        ctx.fillStyle = p > 0 ? EX.green : EX.lineSoft;
        ctx.fill();
        if (p > 0) checkStroke(ctx, x - 78, 998, 40, p, '#FFFFFF', 8);
        txt(ctx, `${c}.`, x - 40, 1010, { size: 32, font: 'M900', color: p > 0 ? EX.ink : EX.muted, align: 'left' });
      });
    }
    ctx.restore();
    if (t > T.chk[2] + 0.3) check(ctx, 540 + 450 - 30, 640 - 190 + 30, 26, prog(t, T.chk[2] + 0.3, 0.45));
  }

  // ------------------------------------------------------------ búho y fotograma
  const BUHO_KEYS = [
    [-1, 'sorprendido'],
    [M1.no - 0.05, 'preocupado'],
    [S2.speechStart - 0.05, 'pensativo'],
    [S3.speechStart - 0.05, 'feliz'],
    [M3.numericos - 0.05, 'idea'],
    [S4.speechStart - 0.05, 'serio'],
    [M4.investigacion - 0.05, 'confiado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [T.nM + 0.4, T.num + 0.2, T.chk[2] + 0.3, T.tB + 0.4];
  function owl(t) {
    drawBuho(ctx, { ...OWL_EX, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL_EX.x, OWL_EX.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    owlBubble(ctx, t, T.tB, '¡Comenta TESIS!', { x: 828, y: 1478 });
  }
  const TITLES = [
    { kicker: 'PREGUNTA DEL JURADO', title: '«¿Por qué elegiste esta metodología?»' },
    { kicker: 'TU RESPUESTA', title: 'Objetivos + datos + metodología' },
    { kicker: 'EJEMPLO', title: 'Explica tu elección con argumentos' },
    { kicker: 'RECUERDA', title: 'Comprende. Justifica. Responde.' },
  ];
  function renderFrame(c, t) {
    ctx = c;
    explicaRender(ctx, t, {
      pattern: 'diag', end: END, sw: T.sw, titles: TITLES, scenes: [scene1, scene2, scene3, scene4],
      endCard: (tt) => endExplica(ctx, tt, { tIn: T.end + 0.05, cta: 'comment', tA: T.tA, tB: T.tB }), subs: SUBS, owl,
    });
  }

  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.02, 'swipe', { gain: 0.4 });
  cue(T.qcard, 'pop_big', { gain: 0.38 });
  cue(T.qmark, 'boing', { gain: 0.2 });
  cue(T.noimp, 'impact', { gain: 0.3 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  [T.nO, T.nD, T.nM].forEach((tn, i) => cue(tn, 'pop', { pitch: 1 + i * 0.1, gain: 0.34, pan: [0, -0.4, 0.4][i] }));
  cue(T.center, 'blip', { pitch: 1.2, gain: 0.3 });
  cue(T.form, 'pop', { gain: 0.32, pan: -0.4 });
  cue(T.stars, 'ticks', { dur: 0.5, gain: 0.25, pan: -0.4 });
  cue(T.chart, 'swipe', { gain: 0.32, pan: 0.4 });
  cue(T.cuanti, 'pop_big', { gain: 0.36 });
  cue(T.num, 'pop', { gain: 0.32 });
  cue(T.slide4, 'swipe', { gain: 0.32 });
  T.chk.forEach((tc, i) => cue(tc, 'success_small', { pitch: 1 + i * 0.08, gain: 0.32, pan: -0.35 + i * 0.35 }));
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.tA, 'pop', { gain: 0.36 });
  cue(T.tB, 'typing', { dur: 0.35, gain: 0.3 });
  cue(T.tB + 0.45, 'pop_big', { gain: 0.38 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea-tesis2_metodologia_27s_9x16.mp4' };
}
