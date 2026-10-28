// GROUP CEA · Tesis 2 · «CEA EXPLICA» 4 — Cómo saber si tu tesis necesita una encuesta (≈ 28 s).
// Fondo con casillas de formulario. Escenas:
//  1) «¿Tu tesis necesita una encuesta?»: encuesta digital en un teléfono + «?»; «depende»: Encuesta ⇄ Entrevista.
//  2) «Encuesta = recopilar datos mediante preguntas estructuradas»: formularios que se completan → gráfico de
//     respuestas · opiniones · características · variables · adecuada ✓.
//  3) «Entrevista = explorar experiencias y significados»: el formulario se vuelve tarjetas de preguntas abiertas
//     con respuestas largas y un micrófono · apropiada ✓.
//  4) «Elige tu instrumento según tu investigación»: objetivos, enfoque e información → instrumento → encuesta o
//     entrevista.
//  Cierre: «Síguenos y guarda este video».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr } from '../lib/draw.mjs';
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
  const S1 = seg('s1_gancho'), S2 = seg('s2_encuesta'), S3 = seg('s3_entrevista'), S4 = seg('s4_elige'), S5 = seg('s5_cta');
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
  T.recuerda = S4.speechStart - 0.1;
  T.brk = 1.2;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S4.speechEnd - 1.2);
  T.final = END - 1.35;
  // 1
  T.q = M1.encuesta;
  T.dep = M1.depende - 0.05;
  // 2
  T.forms = [M2.recoger - 0.1, M2.respuestas - 0.05, M2.estandarizadas];
  T.chart = M2.medir - 0.1;
  T.tags = [M2.opiniones - 0.05, M2.caracteristicas - 0.05, M2.variables - 0.05];
  T.ok2 = M2.adecuada;
  // 3
  T.qs = [M3.experiencias - 0.1, M3.opiniones - 0.1, M3.profundidad - 0.05];
  T.mic = M3.entrevista - 0.1;
  T.ok3 = M3.apropiada;
  // 4
  T.crit = [M4.objetivos - 0.05, M4.enfoque - 0.05, M4.informacion - 0.05];
  T.node = M4.depende - 0.05;
  T.outs = M4.informacion;
  // cierre
  T.tA = M5.siguenos - 0.05;
  T.tB = M5.guarda - 0.05;

  let ctx = null;

  /** Formulario con preguntas de opción múltiple (filled 0..1 marca las respuestas). */
  function form(x, y, w, h, { k = 1, filled = 0, title = 'Encuesta', rows = 3, rot = 0 }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.translate(-x, -y);
    if (popAt(ctx, x, y, k)) {
      box(ctx, x, y, w, h, { r: 22, shadow: 0.42 });
      const L = x - w / 2, Tp = y - h / 2;
      ctx.save();
      rr(ctx, L, Tp, w, h, 22);
      ctx.clip();
      ctx.fillStyle = EX.navy;
      ctx.fillRect(L, Tp, w, 62);
      ctx.restore();
      txt(ctx, title, L + 28, Tp + 42, { size: 26, font: 'M800', color: '#FFFFFF', align: 'left' });
      for (let r = 0; r < rows; r++) {
        const ry = Tp + 104 + r * ((h - 120) / rows);
        ctx.fillStyle = EX.line;
        rr(ctx, L + 28, ry - 12, w * 0.62, 12, 6);
        ctx.fill();
        for (let o = 0; o < 4; o++) {
          const cx = L + 44 + o * ((w - 70) / 4), cy = ry + 30;
          ctx.beginPath(); ctx.arc(cx, cy, 12, 0, TAU);
          ctx.lineWidth = 3;
          ctx.strokeStyle = EX.line;
          ctx.stroke();
          const on = filled * rows > r + 0.3 && o === (r * 2 + 1) % 4;
          if (on) { ctx.beginPath(); ctx.arc(cx, cy, 7, 0, TAU); ctx.fillStyle = EX.gold; ctx.fill(); }
        }
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · ¿necesita una encuesta?
  function scene1(t) {
    const k = spring(t + 0.2, 2.4, 0.6);
    const PH = { x: 430, y: 800, w: 440, h: 620 };
    ctx.save();
    if (popAt(ctx, PH.x, PH.y, k)) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 14;
      rr(ctx, PH.x - PH.w / 2, PH.y - PH.h / 2, PH.w, PH.h, 54);
      ctx.fillStyle = EX.navyDark;
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 4;
      ctx.strokeStyle = gold(ctx, PH.x - PH.w / 2, PH.y - PH.h / 2, PH.x + PH.w / 2, PH.y + PH.h / 2);
      rr(ctx, PH.x - PH.w / 2, PH.y - PH.h / 2, PH.w, PH.h, 54);
      ctx.stroke();
      rr(ctx, PH.x - 50, PH.y - PH.h / 2 + 18, 100, 14, 7);
      ctx.fillStyle = '#1B3B6B';
      ctx.fill();
    }
    ctx.restore();
    form(PH.x, PH.y + 24, PH.w - 44, PH.h - 92, { k, filled: clamp((t - 0.6) / 2.2), title: 'Encuesta', rows: 4 });
    qBadge(ctx, 820, 600, 92, { k: spring(t - T.q, 3, 0.45), rot: Math.sin(t * 3) * 0.08 });
    // depende: encuesta ⇄ entrevista
    const kd = spring(t - T.dep, 3, 0.5);
    if (kd > 0.001) {
      const tilt = Math.sin((t - T.dep) * 4) * 0.12 * Math.exp(-(t - T.dep) * 0.6);
      ctx.save();
      ctx.translate(836, 960);
      ctx.rotate(tilt);
      ctx.scale(kd, kd);
      ctx.fillStyle = EX.goldLight;
      rr(ctx, -200, -6, 400, 12, 6);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(836, 1000);
      ctx.scale(kd, kd);
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(26, 10); ctx.lineTo(-26, 10); ctx.closePath();
      ctx.fillStyle = EX.goldLight;
      ctx.fill();
      ctx.restore();
      chip(ctx, 836 - 108 * Math.cos(tilt), 918 - 108 * Math.sin(tilt), 'Encuesta', { size: 22, h: 48, k: kd });
      chip(ctx, 836 + 108 * Math.cos(tilt), 918 + 108 * Math.sin(tilt), 'Entrevista', { size: 22, h: 48, k: kd, bg: EX.navyMid, fg: '#FFFFFF' });
    }
  }

  // ------------------------------------------------------------ 2 · encuesta
  function scene2(t) {
    T.forms.forEach((tf, i) => {
      const k = spring(t - tf, 2.8, 0.55);
      form(250 + i * 34, 700 + i * 30, 360, 420, { k, filled: clamp((t - tf - 0.2) / 0.8), title: `Encuesta ${i + 1}`, rot: (i - 1) * 0.05 });
    });
    link(ctx, 470, 760, 600, 760, E.outCubic(prog(t, T.chart - 0.15, 0.35)), { color: EX.goldBright, lw: 8, head: 20 });
    const kc = spring(t - T.chart, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 800, 740, kc)) {
      box(ctx, 800, 740, 380, 380, { r: 26, shadow: 0.45 });
      txt(ctx, 'RESPUESTAS', 652, 600, { size: 19, font: 'M800', color: EX.navyLight, align: 'left', ls: 3 });
      bars(ctx, 800, 870, 320, 200, [22, 35, 58, 41], prog(t, T.chart + 0.15, 0.9), { labels: ['A', 'B', 'C', 'D'], hl: 2, size: 20 });
    }
    ctx.restore();
    const tags = [['Opiniones', 'bubble'], ['Características', 'table'], ['Variables', 'xy']];
    const ws = tags.map(([l]) => txtW(ctx, l, 24, 'M800') + 24 * 1.3 + 50);
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + 28) / 2;
    tags.forEach(([l, ic], i) => { chip(ctx, x, 1010, l, { size: 24, h: 58, icon: ic, iconBg: EX.navyMid, k: spring(t - T.tags[i], 3, 0.5), align: 'left' }); x += ws[i] + 14; });
    const ko = spring(t - T.ok2, 3, 0.5);
    if (ko > 0.001) {
      chip(ctx, 540, 1106, 'Encuesta: adecuada', { size: 26, h: 60, bg: EX.green, fg: '#FFFFFF', k: ko, icon: 'clipboard', iconBg: '#1F8A50' });
    }
  }

  // ------------------------------------------------------------ 3 · entrevista
  const OPEN = [
    { x: 420, y: 560, q: '¿Cómo viviste esa experiencia?' },
    { x: 620, y: 760, q: '¿Qué opinas de… y por qué?' },
    { x: 420, y: 960, q: '¿Qué significó para ti?' },
  ];
  function scene3(t) {
    OPEN.forEach((o, i) => {
      const k = spring(t - T.qs[i], 2.8, 0.55);
      if (k <= 0.001) return;
      const w = 600, h = 168;
      ctx.save();
      if (popAt(ctx, o.x, o.y, k)) {
        ctx.save();
        ctx.shadowColor = 'rgba(2,10,28,0.4)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, o.x - w / 2, o.y - h / 2, w, h, 30);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.beginPath();
        const side = i % 2 ? 1 : -1;
        ctx.moveTo(o.x + side * (w / 2 - 70), o.y + h / 2 - 2);
        ctx.lineTo(o.x + side * (w / 2 - 40), o.y + h / 2 + 30);
        ctx.lineTo(o.x + side * (w / 2 - 110), o.y + h / 2 - 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        txt(ctx, o.q, o.x - w / 2 + 34, o.y - 26, { size: 29, font: 'M800', color: EX.ink, align: 'left' });
        const lp = clamp((t - T.qs[i] - 0.25) / 0.8);
        ctx.fillStyle = EX.line;
        [0.92, 0.8, 0.58].forEach((f, j) => {
          const lw = (w - 68) * f * clamp(lp * 3 - j);
          if (lw > 0) { rr(ctx, o.x - w / 2 + 34, o.y + 12 + j * 26, lw, 12, 6); ctx.fill(); }
        });
      }
      ctx.restore();
    });
    // micrófono de entrevista
    const km = spring(t - T.mic, 3, 0.5);
    if (km > 0.001) {
      badge(ctx, 'mic', 900, 520, 62, { k: km });
      for (let j = 1; j <= 3; j++) {
        const a = 0.5 * (0.5 + 0.5 * Math.sin(t * 6 - j)) * km;
        ctx.save();
        ctx.strokeStyle = rgba(EX.goldBright, a);
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(900, 520, 62 + j * 18, -0.7, 0.7); ctx.stroke();
        ctx.beginPath(); ctx.arc(900, 520, 62 + j * 18, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
        ctx.restore();
      }
    }
    const ko = spring(t - T.ok3, 3, 0.5);
    if (ko > 0.001) chip(ctx, 540, 1112, 'Entrevista: apropiada', { size: 26, h: 60, bg: EX.green, fg: '#FFFFFF', k: ko, icon: 'mic', iconBg: '#1F8A50' });
  }

  // ------------------------------------------------------------ 4 · elige tu instrumento
  const CRIT = [{ x: 200, l: 'Objetivos', ic: 'target' }, { x: 540, l: 'Enfoque', ic: 'flow' }, { x: 880, l: 'Información', ic: 'database' }];
  const NODE = { x: 540, y: 780 };
  const OUTS = [{ x: 300, l: 'Encuesta', ic: 'clipboard' }, { x: 780, l: 'Entrevista', ic: 'mic' }];
  function scene4(t) {
    CRIT.forEach((c, i) => {
      const k = spring(t - T.crit[i], 3, 0.52);
      if (k <= 0.001) return;
      link(ctx, c.x, 600, NODE.x + (i - 1) * 60, NODE.y - 70, E.outCubic(prog(t, T.crit[i] + 0.2, 0.4)), { color: EX.goldLight, lw: 6, head: 16 });
      chip(ctx, c.x, 556, c.l, { size: 25, h: 62, icon: c.ic, iconBg: EX.navyMid, k });
    });
    const kn = spring(t - T.node, 3, 0.5);
    if (kn > 0.001) {
      ctx.save();
      ctx.translate(NODE.x, NODE.y);
      ctx.scale(kn, kn);
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 22;
      rr(ctx, -64, -64, 128, 128, 18);
      ctx.fillStyle = EX.navyDark;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 5;
      ctx.strokeStyle = gold(ctx, -64, -64, 64, 64);
      ctx.stroke();
      ctx.restore();
      txt(ctx, '?', 0, 22, { size: 64, font: 'M900', color: EX.goldBright });
      ctx.restore();
      chip(ctx, NODE.x, NODE.y + 128, 'Instrumento', { size: 24, h: 52, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: kn, shadow: 0.2 });
    }
    OUTS.forEach((o, i) => {
      const p = E.outCubic(prog(t, T.outs + i * 0.12, 0.4));
      if (p <= 0) return;
      link(ctx, NODE.x + (i ? 70 : -70), NODE.y + 40, o.x, 960, p, { color: EX.goldBright, lw: 6, head: 18, bend: i ? -0.15 : 0.15 });
      const k = spring(t - T.outs - 0.25 - i * 0.12, 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      if (popAt(ctx, o.x, 1036, k)) {
        box(ctx, o.x, 1036, 400, 130, { r: 65, shadow: 0.45 });
        txt(ctx, o.l, o.x + 44, 1050, { size: 36, font: 'M900', color: EX.ink });
      }
      ctx.restore();
      badge(ctx, o.ic, o.x - 128, 1036, 42, { k });
    });
    sparkBurst(ctx, t, T.outs + 0.4, 540, 1036, { n: 12, dist: 420, color: EX.goldBright, seed: 77, size: 16, dur: 0.8 });
  }

  // ------------------------------------------------------------ búho y fotograma
  const BUHO_KEYS = [
    [-1, 'curioso'],
    [M1.depende - 0.05, 'pensativo'],
    [S2.speechStart - 0.05, 'feliz'],
    [M2.adecuada - 0.05, 'guino'],
    [S3.speechStart - 0.05, 'pensativo'],
    [M3.apropiada - 0.05, 'feliz'],
    [S4.speechStart - 0.05, 'serio'],
    [M4.obtener - 0.05, 'confiado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [T.ok2, T.ok3, T.outs + 0.4, T.tB];
  function owl(t) {
    drawBuho(ctx, { ...OWL_EX, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL_EX.x, OWL_EX.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    owlBubble(ctx, t, T.tB, '¡Guárdalo!', { x: 852, y: 1478 });
  }
  const TITLES = [
    { kicker: 'INSTRUMENTOS', title: '¿Tu tesis necesita una encuesta?' },
    { kicker: 'ENCUESTA =', title: 'recopilar datos mediante preguntas estructuradas' },
    { kicker: 'ENTREVISTA =', title: 'explorar experiencias y significados' },
    { kicker: 'TU ELECCIÓN', title: 'Elige tu instrumento según tu investigación' },
  ];
  function renderFrame(c, t) {
    ctx = c;
    explicaRender(ctx, t, {
      pattern: 'checks', end: END, sw: T.sw, titles: TITLES, scenes: [scene1, scene2, scene3, scene4],
      endCard: (tt) => endExplica(ctx, tt, { tIn: T.end + 0.05, cta: 'follow_save', tA: T.tA, tB: T.tB }), subs: SUBS, owl,
    });
  }

  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.02, 'pop', { gain: 0.35, pan: -0.3 });
  cue(0.6, 'ticks', { dur: 1.6, gain: 0.2, pan: -0.3 });
  cue(T.q, 'pop_big', { gain: 0.34, pan: 0.4 });
  cue(T.dep, 'boing', { gain: 0.22, pan: 0.4 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  T.forms.forEach((tf, i) => cue(tf, 'paper', { gain: 0.3, pan: -0.4 + i * 0.1 }));
  cue(T.chart, 'swipe', { gain: 0.32, pan: 0.4 });
  T.tags.forEach((tg, i) => cue(tg, 'pop', { pitch: 1 + i * 0.1, gain: 0.3, pan: -0.4 + i * 0.4 }));
  cue(T.ok2, 'success_small', { gain: 0.4 });
  T.qs.forEach((tq, i) => cue(tq, 'pop', { pitch: 0.95 + i * 0.08, gain: 0.32, pan: i % 2 ? 0.3 : -0.3 }));
  cue(T.mic, 'blip', { pitch: 1.2, gain: 0.3, pan: 0.4 });
  cue(T.ok3, 'success_small', { gain: 0.4 });
  T.crit.forEach((tc, i) => cue(tc, 'pop', { pitch: 1 + i * 0.1, gain: 0.32, pan: [-0.4, 0, 0.4][i] }));
  cue(T.node, 'pop_big', { gain: 0.34 });
  cue(T.outs, 'swoosh_up', { gain: 0.3 });
  cue(T.outs + 0.4, 'shimmer', { gain: 0.3 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.tA, 'pop_big', { gain: 0.4 });
  cue(T.tB, 'pop', { pitch: 1.2, gain: 0.4 });
  cue(T.tB + 0.25, 'success_small', { gain: 0.32 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea-tesis2_encuesta_28s_9x16.mp4' };
}
