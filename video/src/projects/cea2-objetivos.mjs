// GROUP CEA · Tesis 2 · «CEA EXPLICA» 2 — Objetivo general y objetivos específicos (≈ 27 s, 1080 × 1920).
// Fondo con matriz de puntos. Escenas:
//  1) «¿Cuál es la diferencia?»: tarjetas «Objetivo general» y «Objetivos específicos» frente a frente (VS).
//  2) «General = propósito principal»: el objetivo de ejemplo («Determinar la relación entre la calidad del servicio
//     y la satisfacción del cliente»), verbo en infinitivo y una diana.
//  3) «Específicos = pasos para alcanzar el propósito»: tres objetivos específicos en escalera (identificar, medir,
//     establecer) unidos por flechas hasta el objetivo general.
//  4) «¡Asegura la coherencia de tus objetivos!»: esquema Problema → Objetivo general ← OE1·OE2·OE3, con checks.
//  Cierre: «Síguenos para más videos».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { EX, gold, goldH, txt, txtW, box, popAt, check, badge, chip, link, spark, buildSubs, explicaRender, endExplica, OWL_EX } from '../lib/cea/explica.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_general'), S3 = seg('s3_especificos'), S4 = seg('s4_coherencia'), S5 = seg('s5_cta');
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
  T.brk = 1.4;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S4.speechEnd - 1.3);
  T.final = END - 1.35;
  // 1
  T.cg = M1.objetivo - 0.1;
  T.ce = M1.objetivos - 0.05;
  T.vs = M1.diferencia - 0.25;
  // 2
  T.verb = M2.expresa;
  T.target = M2.proposito;
  T.hit = M2.principal + 0.1;
  // 3
  T.oe = [M3.descomponen - 0.05, M3.acciones - 0.05, M3.concretas - 0.05];
  T.climb = M3.ayudaran - 0.1;
  T.reach = M3.alcanzarlo;
  // 4
  T.nodes = S4.speechStart - 0.15;
  T.contrib = M4.contribuir;
  T.coh = M4.coherentes;
  T.prob = M4.problema;
  // cierre
  T.tA = M5.siguenos - 0.05;
  T.tB = M5.videos - 0.1;

  let ctx = null;

  // ------------------------------------------------------------ 1 · ¿cuál es la diferencia?
  const C1 = [{ x: 290, title: ['Objetivo', 'general'], icon: 'target', goldCard: true }, { x: 790, title: ['Objetivos', 'específicos'], icon: 'flow', goldCard: false }];
  function scene1(t) {
    C1.forEach((c, i) => {
      const k = spring(t - (i ? T.ce : T.cg), 2.8, 0.55);
      ctx.save();
      const y = 800 + Math.sin(t * 1.6 + i * 2) * 6;
      ctx.translate(c.x, y);
      ctx.rotate((i ? 1 : -1) * 0.035 * Math.sin(Math.PI * clamp((t - T.vs) / 0.6)) + (i ? 0.02 : -0.02));
      ctx.translate(-c.x, -y);
      if (popAt(ctx, c.x, y, k)) {
        box(ctx, c.x, y, 430, 440, { r: 30, shadow: 0.45, fill: c.goldCard ? (a, b) => goldH(ctx, a, b) : '#FFFFFF' });
        c.title.forEach((ln, j) => txt(ctx, ln, c.x, y + 34 + j * 52, { size: 44, font: 'M900', color: EX.navyDark }));
        ctx.save();
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = c.goldCard ? 'rgba(4,22,49,0.4)' : EX.line;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(c.x - 120, y + 150); ctx.lineTo(c.x + 120, y + 150); ctx.stroke();
        ctx.restore();
        txt(ctx, '¿…?', c.x, y + 196, { size: 34, font: 'M800', color: c.goldCard ? 'rgba(4,22,49,0.55)' : EX.muted });
      }
      ctx.restore();
      badge(ctx, c.icon, c.x, y - 110, 58, { k, fill: c.goldCard ? EX.navy : EX.navyMid });
    });
    const kv = spring(t - T.vs, 3, 0.45);
    if (kv > 0.001) {
      const pulse = 1 + 0.12 * Math.sin(Math.PI * clamp((t - T.vs - 0.2) / 0.4));
      ctx.save();
      ctx.translate(540, 800);
      ctx.scale(kv * pulse, kv * pulse);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU);
      ctx.fillStyle = EX.navyDark;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 6;
      ctx.strokeStyle = gold(ctx, -58, -58, 58, 58);
      ctx.stroke();
      txt(ctx, 'VS', 0, 15, { size: 40, font: 'M900', color: EX.goldBright });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ 2 · general = propósito principal
  const G = { x: 540, y: 806, w: 940, h: 560 };
  function scene2(t) {
    const k = spring(t - T.sw[1] - 0.05, 2.8, 0.55);
    const L = G.x - G.w / 2, Tp = G.y - G.h / 2;
    ctx.save();
    if (popAt(ctx, G.x, G.y, k)) {
      box(ctx, G.x, G.y, G.w, G.h, { r: 30, shadow: 0.45 });
      ctx.save();
      rr(ctx, L, Tp, G.w, G.h, 30);
      ctx.clip();
      ctx.fillStyle = goldH(ctx, L, L + G.w);
      ctx.fillRect(L, Tp, G.w, 16);
      ctx.restore();
      txt(ctx, 'OBJETIVO GENERAL', L + 140, Tp + 82, { size: 22, font: 'M800', color: EX.navyLight, align: 'left', ls: 3 });
      const vp = E.outCubic(prog(t, T.verb, 0.4));
      const lines = ['Determinar la relación entre', 'la calidad del servicio y la', 'satisfacción del cliente.'];
      if (vp > 0) {
        const vw = txtW(ctx, 'Determinar', 44, 'M800');
        ctx.fillStyle = 'rgba(240,207,122,0.5)';
        rr(ctx, L + 60, Tp + 168 - 38, (vw + 14) * vp, 52, 10);
        ctx.fill();
      }
      lines.forEach((ln, i) => txt(ctx, ln, L + 66, Tp + 178 + i * 62, { size: 44, font: 'M800', color: EX.ink, align: 'left' }));
      chip(ctx, L + 66, Tp + G.h - 74, 'Verbo en infinitivo', { size: 22, h: 46, bg: EX.navySoft, fg: EX.navyLight, k: spring(t - T.verb - 0.3, 3, 0.5), align: 'left', shadow: 0 });
      // diana: el propósito principal
      const kt = spring(t - T.target, 3, 0.5);
      if (kt > 0.001) {
        const cx = L + G.w - 130, cy = Tp + G.h - 120;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(kt, kt);
        [[78, EX.navy], [58, '#FFFFFF'], [40, EX.navy], [22, EX.gold]].forEach(([r, c]) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); });
        const ap = E.outCubic(prog(t, T.hit - 0.3, 0.3));
        if (ap > 0) {
          const ax = lerp(-260, -4, ap), ay = lerp(-150, -2, ap);
          ctx.strokeStyle = EX.goldDeep;
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ax - 90, ay - 52); ctx.lineTo(ax, ay); ctx.stroke();
          ctx.fillStyle = EX.navyDark;
          ctx.beginPath(); ctx.moveTo(ax + 8, ay + 4); ctx.lineTo(ax - 22, ay - 2); ctx.lineTo(ax - 10, ay - 26); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        chip(ctx, cx - 100, cy + 6, 'Propósito principal', { size: 22, h: 46, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: spring(t - T.hit, 3, 0.5), align: 'right', shadow: 0.2 });
      }
    }
    ctx.restore();
    badge(ctx, 'target', L + 86, Tp + 76, 38, { k });
    sparkBurst(ctx, t, T.hit, G.x + G.w / 2 - 130, G.y + G.h / 2 - 120, { n: 10, dist: 220, color: EX.goldBright, seed: 31, size: 15, dur: 0.7 });
  }

  // ------------------------------------------------------------ 3 · específicos = pasos
  const BAN = { x: 540, y: 500, w: 940, h: 100 };
  const OE = [
    { x: 380, y: 1080, verb: 'Identificar', rest: ['el nivel de calidad', 'del servicio.'] },
    { x: 460, y: 900, verb: 'Medir', rest: ['el nivel de satisfacción', 'del cliente.'] },
    { x: 540, y: 720, verb: 'Establecer', rest: ['la relación entre', 'ambas variables.'] },
  ];
  const OW = 620, OH = 140;
  function scene3(t) {
    const kb = spring(t - T.sw[2] - 0.05, 2.8, 0.55);
    const reach = clamp((t - T.reach) / 0.35);
    ctx.save();
    if (popAt(ctx, BAN.x, BAN.y, kb)) {
      if (reach > 0) {
        ctx.save();
        ctx.shadowColor = EX.goldBright;
        ctx.shadowBlur = 40 * reach;
        rr(ctx, BAN.x - BAN.w / 2, BAN.y - BAN.h / 2, BAN.w, BAN.h, 50);
        ctx.fillStyle = EX.gold;
        ctx.fill();
        ctx.restore();
      }
      box(ctx, BAN.x, BAN.y, BAN.w, BAN.h, { r: 50, shadow: 0.4, fill: (a, b) => goldH(ctx, a, b) });
      txt(ctx, 'Objetivo general', BAN.x - BAN.w / 2 + 108, BAN.y - 6, { size: 30, font: 'M900', color: EX.navyDark, align: 'left' });
      txt(ctx, 'determinar la relación entre ambas variables', BAN.x - BAN.w / 2 + 108, BAN.y + 28, { size: 22, font: 'M700', color: 'rgba(4,22,49,0.75)', align: 'left' });
    }
    ctx.restore();
    badge(ctx, 'target', BAN.x - BAN.w / 2 + 56, BAN.y, 34, { k: kb, fill: EX.navyDark });
    // flechas de la escalera
    for (let i = 0; i < 3; i++) {
      const a = OE[i];
      const p = E.outCubic(prog(t, T.climb + i * 0.22, 0.35));
      if (p <= 0) continue;
      const x0 = a.x + OW / 2 - 40, y0 = a.y - OH / 2;
      const x1 = i < 2 ? OE[i + 1].x + OW / 2 - 40 : BAN.x + 300, y1 = i < 2 ? OE[i + 1].y + OH / 2 + 4 : BAN.y + BAN.h / 2 + 6;
      link(ctx, x0 + 60, y0 - 4, x1 + 60, y1, p, { color: EX.goldBright, lw: 7, head: 20, bend: -0.25 });
    }
    OE.forEach((o, i) => {
      const k = spring(t - T.oe[i], 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      if (popAt(ctx, o.x, o.y, k)) {
        box(ctx, o.x, o.y, OW, OH, { r: 24, shadow: 0.4, stripe: (a, b) => goldH(ctx, a, b) });
        const L = o.x - OW / 2;
        txt(ctx, `OE${i + 1}`, L + 52, o.y + 12, { size: 30, font: 'M900', color: EX.goldDeep });
        const vw = txtW(ctx, o.verb, 30, 'M900');
        txt(ctx, o.verb, L + 104, o.y - 14, { size: 30, font: 'M900', color: EX.ink, align: 'left' });
        txt(ctx, ` ${o.rest[0]}`, L + 104 + vw, o.y - 14, { size: 28, font: 'M700', color: EX.ink, align: 'left' });
        txt(ctx, o.rest[1], L + 104, o.y + 30, { size: 28, font: 'M700', color: EX.ink, align: 'left' });
      }
      ctx.restore();
    });
    sparkBurst(ctx, t, T.reach, BAN.x + 300, BAN.y, { n: 12, dist: 300, color: EX.goldBright, seed: 41, size: 16, dur: 0.8 });
  }

  // ------------------------------------------------------------ 4 · coherencia
  const PN = { x: 540, y: 520, w: 700, h: 96 };
  const GN = { x: 540, y: 700, w: 700, h: 104 };
  const OEN = [{ x: 220, l: 'Identificar' }, { x: 540, l: 'Medir' }, { x: 860, l: 'Establecer' }];
  const OEY = 936, OEW = 290, OEH = 130;
  function scene4(t) {
    const kp = spring(t - T.nodes, 2.8, 0.55);
    const glowP = clamp((t - T.prob) / 0.3);
    // enlaces OE → general (contribuyen)
    OEN.forEach((o, i) => {
      const p = E.outCubic(prog(t, T.contrib + i * 0.1, 0.45));
      if (p <= 0) return;
      link(ctx, o.x, OEY - OEH / 2 - 6, lerp(GN.x - 200, GN.x + 200, i / 2), GN.y + GN.h / 2 + 8, p, { color: t > T.coh ? EX.green : EX.goldBright, lw: 6, head: 18 });
      if (p >= 1) {
        const ph = ((t - T.contrib) * 1.3 + i * 0.33) % 1;
        const x = lerp(o.x, lerp(GN.x - 200, GN.x + 200, i / 2), ph), y = lerp(OEY - OEH / 2 - 6, GN.y + GN.h / 2 + 8, ph);
        spark(ctx, x, y, 8, Math.sin(Math.PI * ph) * 1.2);
      }
    });
    link(ctx, PN.x, PN.y + PN.h / 2 + 4, GN.x, GN.y - GN.h / 2 - 8, E.outCubic(prog(t, T.nodes + 0.35, 0.35)), { color: glowP > 0 ? EX.green : EX.goldLight, lw: 6, head: 18 });
    ctx.save();
    if (popAt(ctx, PN.x, PN.y, kp)) {
      if (glowP > 0) {
        ctx.save();
        ctx.shadowColor = EX.green;
        ctx.shadowBlur = 34 * glowP;
        rr(ctx, PN.x - PN.w / 2, PN.y - PN.h / 2, PN.w, PN.h, 48);
        ctx.fillStyle = EX.navyMid;
        ctx.fill();
        ctx.restore();
      }
      box(ctx, PN.x, PN.y, PN.w, PN.h, { r: 48, shadow: 0.4, fill: EX.navyMid, stroke: (a, b) => goldH(ctx, a, b), lw: 3 });
      txt(ctx, 'Problema de investigación', PN.x + 30, PN.y + 11, { size: 30, font: 'M800', color: '#FFFFFF' });
    }
    ctx.restore();
    badge(ctx, 'question', PN.x - PN.w / 2 + 52, PN.y, 30, { k: kp });
    const kg = spring(t - T.nodes - 0.2, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, GN.x, GN.y, kg)) {
      box(ctx, GN.x, GN.y, GN.w, GN.h, { r: 50, shadow: 0.4, fill: (a, b) => goldH(ctx, a, b) });
      txt(ctx, 'Objetivo general', GN.x + 30, GN.y + 12, { size: 34, font: 'M900', color: EX.navyDark });
    }
    ctx.restore();
    badge(ctx, 'target', GN.x - GN.w / 2 + 56, GN.y, 32, { k: kg, fill: EX.navyDark });
    OEN.forEach((o, i) => {
      const k = spring(t - T.nodes - 0.4 - i * 0.12, 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      if (popAt(ctx, o.x, OEY, k)) {
        box(ctx, o.x, OEY, OEW, OEH, { r: 24, shadow: 0.4, stroke: t > T.coh ? EX.green : null, lw: 4 });
        txt(ctx, `OE${i + 1}`, o.x, OEY - 14, { size: 26, font: 'M900', color: EX.goldDeep });
        txt(ctx, o.l, o.x, OEY + 30, { size: 30, font: 'M800', color: EX.ink });
      }
      ctx.restore();
      if (t > T.coh) check(ctx, o.x + OEW / 2 - 22, OEY - OEH / 2 + 18, 20, prog(t, T.coh + i * 0.1, 0.45));
    });
    const kc = spring(t - T.coh - 0.25, 3, 0.5);
    if (kc > 0.001) chip(ctx, 540, 1100, 'Objetivos coherentes', { size: 26, h: 56, bg: EX.green, fg: '#FFFFFF', k: kc, icon: 'shield', iconBg: '#1F8A50' });
    sparkBurst(ctx, t, T.coh, 540, OEY, { n: 12, dist: 420, color: EX.goldBright, seed: 57, size: 16, dur: 0.8 });
  }

  // ------------------------------------------------------------ búho y fotograma
  const BUHO_KEYS = [
    [-1, 'confundido'],
    [M1.diferencia - 0.05, 'curioso'],
    [S2.speechStart - 0.05, 'feliz'],
    [M2.principal - 0.05, 'guino'],
    [S3.speechStart - 0.05, 'pensativo'],
    [M3.alcanzarlo - 0.05, 'emocionado'],
    [S4.speechStart - 0.05, 'serio'],
    [M4.coherentes - 0.05, 'confiado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [T.hit, T.reach, T.coh, T.tA];
  function owl(t) {
    drawBuho(ctx, { ...OWL_EX, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL_EX.x, OWL_EX.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    owlBubble(ctx, t, T.tA, '¡Síguenos!', { x: 852, y: 1478 });
  }
  const TITLES = [
    { kicker: 'OBJETIVOS DE INVESTIGACIÓN', title: '¿Cuál es la diferencia?' },
    { kicker: 'OBJETIVO GENERAL', title: 'General = propósito principal' },
    { kicker: 'OBJETIVOS ESPECÍFICOS', title: 'Específicos = pasos para alcanzar el propósito' },
    { kicker: 'RECUERDA', title: '¡Asegura la coherencia de tus objetivos!' },
  ];
  function renderFrame(c, t) {
    ctx = c;
    explicaRender(ctx, t, {
      pattern: 'dots', end: END, sw: T.sw, titles: TITLES, scenes: [scene1, scene2, scene3, scene4],
      endCard: (tt) => endExplica(ctx, tt, { tIn: T.end + 0.05, cta: 'follow_more', tA: T.tA, tB: T.tB }), subs: SUBS, owl,
    });
  }

  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(T.cg, 'pop_big', { gain: 0.36, pan: -0.35 });
  cue(T.ce, 'pop_big', { gain: 0.36, pan: 0.35 });
  cue(T.vs, 'impact', { gain: 0.28 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  cue(T.verb, 'scribble', { dur: 0.35, gain: 0.25 });
  cue(T.target, 'pop', { gain: 0.32, pan: 0.4 });
  cue(T.hit - 0.05, 'swoosh_up', { gain: 0.3, pan: 0.4 });
  cue(T.hit, 'tap', { gain: 0.4, pan: 0.4 });
  T.oe.forEach((to, i) => cue(to, 'pop', { pitch: 1 + i * 0.1, gain: 0.34, pan: -0.3 + i * 0.3 }));
  cue(T.climb, 'swoosh_up', { gain: 0.3 });
  cue(T.reach, 'shimmer', { gain: 0.35 });
  cue(T.nodes, 'swipe', { gain: 0.32 });
  cue(T.contrib, 'blip', { pitch: 1.1, gain: 0.28 });
  cue(T.coh, 'success_small', { gain: 0.42 });
  cue(T.prob, 'blip', { pitch: 1.25, gain: 0.28 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.tA, 'pop_big', { gain: 0.4 });
  cue(T.tB, 'pop', { pitch: 1.2, gain: 0.36 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea-tesis2_objetivos_27s_9x16.mp4' };
}
