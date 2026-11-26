// GROUP CEA · Tesis 2 · «CEA EXPLICA» 1 — Cómo formular el problema de tu tesis (≈ 27 s, 1080 × 1920).
// Diseño de la serie (lib/cea/explica.mjs): fondo con cuadrícula, títulos editoriales, subtítulos sincronizados,
// barridos dorados y cierre «Síguenos y guarda este video». Escenas:
//  1) «Cómo formular el problema de investigación»: documento «Mi tesis» en blanco; un «?» se vuelve lupa · 1·2·3.
//  2) Paso 1 · Identifica el problema: la lupa recorre un informe y el resaltador marca DATO, DIFICULTAD y HECHO.
//  3) Paso 2 · Formula la pregunta: la situación se convierte en «¿Cómo se relaciona la calidad del servicio con la
//     satisfacción del cliente?» · Clara ✓ · Específica ✓ · variables 1 y 2.
//  4) Paso 3 · Comprueba la coherencia: pregunta y objetivo general entran desalineados, se conectan y encajan con
//     guías de alineación · «Coherentes ✓» · mismas variables.
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr } from '../lib/draw.mjs';
import { sparkBurst } from '../lib/fx.mjs';
import { registerCeaFonts, loadCeaLogos } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { owlBubble } from '../lib/cea/cierre.mjs';
import { EX, gold, goldH, txt, txtW, box, popAt, check, badge, chip, qBadge, magnifier, link, buildSubs, explicaRender, endExplica, OWL_EX } from '../lib/cea/explica.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_identifica'), S3 = seg('s3_pregunta'), S4 = seg('s4_coherencia'), S5 = seg('s5_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);
  const SUBS = buildSubs(tl);

  const T = {};
  T.sw = [0, S2.speechStart - 0.3, S3.speechStart - 0.3, S4.speechStart - 0.3, S5.speechStart - 0.35];
  T.end = T.sw[4];
  // música (suave)
  T.soft = 1;
  T.warn = M1.formular;
  T.morph = T.step1 = T.sw[1];
  T.h2 = T.sw[2];
  T.h3 = T.sw[3];
  T.recuerda = S4.speechStart - 0.1;
  T.brk = 1.2;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S4.speechEnd - 1.2);
  T.final = END - 1.35;
  // 1
  T.q = M1.sabes - 0.1;
  T.lupa = M1.problema - 0.08;
  T.steps = M1.tres - 0.1;
  // 2
  T.hl = [M2.identifica - 0.05, M2.real - 0.1, M2.necesite - 0.05];
  // 3
  T.arrow = M3.convierte;
  T.qcard = M3.pregunta - 0.1;
  T.clara = M3.clara;
  T.espec = M3.especifica;
  T.ql = [M3.como - 0.05, M3.calidad - 0.12, M3.satisfaccion - 0.2, M3.cliente - 0.12];
  T.v1 = M3.servicio + 0.15;
  T.v2 = M3.cliente + 0.2;
  // 4
  T.oa = M4.objetivo - 0.05;
  T.link = M4.responda;
  T.snap = M4.ambos - 0.05;
  T.coh = M4.coherentes;
  // cierre
  T.tA = M5.siguenos - 0.05;
  T.tB = M5.guarda - 0.05;

  let ctx = null;

  /** Línea alineada a la izquierda hecha de tramos { s, key? } con marcadores detrás de los tramos con clave. */
  function richLine(x, y, segs, { size = 40, font = 'M800', color = EX.ink, hl = {} } = {}) {
    let cx = x;
    for (const sg of segs) {
      const w = txtW(ctx, sg.s, size, font);
      const h = sg.key && hl[sg.key];
      if (h && h[0] > 0) {
        const lead = sg.s.length - sg.s.trimStart().length;
        const x0 = cx + (lead ? txtW(ctx, sg.s.slice(0, lead), size, font) : 0);
        const x1 = cx + txtW(ctx, sg.s.trimEnd(), size, font);
        ctx.save();
        ctx.fillStyle = rgba(h[1], 0.3);
        rr(ctx, x0 - 6, y - size * 0.82, (x1 - x0 + 12) * E.outCubic(h[0]), size * 1.08, 8);
        ctx.fill();
        ctx.fillStyle = h[1];
        rr(ctx, x0 - 6, y + size * 0.2, (x1 - x0 + 12) * E.outCubic(h[0]), 5, 2.5);
        ctx.fill();
        ctx.restore();
      }
      cx += w;
    }
    cx = x;
    for (const sg of segs) { txt(ctx, sg.s, cx, y, { size, font, color, align: 'left' }); cx += txtW(ctx, sg.s, size, font); }
  }

  // ------------------------------------------------------------ 1 · gancho
  const DOC = { x: 540, y: 792, w: 620, h: 540 };
  function scene1(t) {
    const k = spring(t + 0.2, 2.4, 0.6);
    ctx.save();
    if (popAt(ctx, DOC.x, DOC.y, k)) {
      box(ctx, DOC.x, DOC.y, DOC.w, DOC.h, { r: 26, shadow: 0.45 });
      ctx.save();
      rr(ctx, DOC.x - DOC.w / 2, DOC.y - DOC.h / 2, DOC.w, DOC.h, 26);
      ctx.clip();
      ctx.fillStyle = EX.navy;
      ctx.fillRect(DOC.x - DOC.w / 2, DOC.y - DOC.h / 2, DOC.w, 96);
      ctx.fillStyle = goldH(ctx, DOC.x - DOC.w / 2, DOC.x + DOC.w / 2);
      ctx.fillRect(DOC.x - DOC.w / 2, DOC.y - DOC.h / 2 + 96, DOC.w, 6);
      ctx.restore();
      const title = 'Mi tesis';
      const n = Math.round(title.length * clamp((t - 0.25) / 0.45));
      txt(ctx, title.slice(0, n), DOC.x - DOC.w / 2 + 40, DOC.y - DOC.h / 2 + 64, { size: 44, font: 'M900', color: '#FFFFFF', align: 'left' });
      [EX.red, EX.goldLight, EX.green].forEach((c, i) => {
        ctx.beginPath(); ctx.arc(DOC.x + DOC.w / 2 - 110 + i * 30, DOC.y - DOC.h / 2 + 48, 9, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill();
      });
      ctx.strokeStyle = EX.lineSoft;
      ctx.lineWidth = 4;
      for (let i = 0; i < 7; i++) {
        const y = DOC.y - DOC.h / 2 + 156 + i * 52;
        ctx.beginPath(); ctx.moveTo(DOC.x - DOC.w / 2 + 50, y); ctx.lineTo(DOC.x + DOC.w / 2 - 50, y); ctx.stroke();
      }
    }
    ctx.restore();
    const qk = spring(t - T.q, 3, 0.45) * (1 - E.inBack(clamp((t - T.lupa) / 0.3)));
    qBadge(ctx, DOC.x, DOC.y + 44, 96, { k: qk, rot: Math.sin(t * 3) * 0.08 });
    const mk = spring(t - T.lupa - 0.12, 2.8, 0.5);
    if (mk > 0.001) magnifier(ctx, DOC.x - 24, DOC.y + 24, 92, { s: mk, rot: lerp(-1.2, 0, clamp(mk)) + Math.sin(t * 1.6) * 0.04 });
    sparkBurst(ctx, t, T.lupa + 0.15, DOC.x, DOC.y + 30, { n: 10, dist: 260, color: EX.goldBright, seed: 21, size: 16, dur: 0.7 });
    const labels = ['Identifica', 'Formula', 'Comprueba'];
    const ws = labels.map((l) => txtW(ctx, l, 26, 'M800') + 26 * 1.3 + 50);
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + 32) / 2;
    labels.forEach((l, i) => { chip(ctx, x, 1134, l, { num: i + 1, k: spring(t - T.steps - i * 0.12, 3, 0.5), align: 'left' }); x += ws[i] + 16; });
  }

  // ------------------------------------------------------------ 2 · identifica el problema
  const REP = { x: 540, y: 808, w: 920, h: 600 };
  const FACTS = [
    { label: 'Quejas de clientes', value: '+30 %', tag: 'DATO', dy: -132 },
    { label: 'Tiempo de espera', value: '25 min', tag: 'DIFICULTAD', dy: 18 },
    { label: 'Clientes que no regresan', value: '1 de 4', tag: 'HECHO', dy: 168 },
  ];
  function scene2(t) {
    const k = spring(t - T.sw[1] - 0.05, 2.8, 0.55);
    const L = REP.x - REP.w / 2, Tp = REP.y - REP.h / 2;
    ctx.save();
    if (popAt(ctx, REP.x, REP.y, k)) {
      box(ctx, REP.x, REP.y, REP.w, REP.h, { r: 26, shadow: 0.45 });
      ctx.save();
      rr(ctx, L, Tp, REP.w, REP.h, 26);
      ctx.clip();
      ctx.fillStyle = EX.navySoft;
      ctx.fillRect(L, Tp, REP.w, 92);
      ctx.restore();
      txt(ctx, 'INFORME · ATENCIÓN AL CLIENTE', L + 104, Tp + 58, { size: 21, font: 'M800', color: EX.navyLight, align: 'left', ls: 2 });
      FACTS.forEach((f, i) => {
        const y = REP.y + f.dy;
        const hp = E.outCubic(prog(t, T.hl[i], 0.4));
        if (hp > 0) {
          ctx.fillStyle = 'rgba(240,207,122,0.45)';
          rr(ctx, L + 40, y - 46, (REP.w - 80) * hp, 64, 12);
          ctx.fill();
        }
        txt(ctx, f.label, L + 64, y, { size: 32, font: 'M700', color: EX.ink, align: 'left' });
        txt(ctx, f.value, L + REP.w - 64, y, { size: 36, font: 'M900', color: hp > 0.5 ? EX.red : EX.ink, align: 'right' });
        ctx.fillStyle = EX.lineSoft;
        rr(ctx, L + 64, y + 34, 360, 10, 5); ctx.fill();
        rr(ctx, L + 444, y + 34, 220, 10, 5); ctx.fill();
        if (i < FACTS.length - 1) { ctx.fillStyle = EX.line; ctx.fillRect(L + 40, y + 76, REP.w - 80, 2); }
        const kt = spring(t - T.hl[i] - 0.2, 3, 0.5);
        if (kt > 0.001) chip(ctx, L + REP.w - 64, y - 70, f.tag, { size: 17, h: 36, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: kt, align: 'right', shadow: 0.15 });
      });
    }
    ctx.restore();
    badge(ctx, 'building', L + 56, Tp + 46, 28, { k });
    // la lupa recorre los hechos
    const keys = [[T.sw[1], 540, 900], [T.hl[0], L + 150, REP.y + FACTS[0].dy - 10], [T.hl[1], L + 150, REP.y + FACTS[1].dy - 10], [T.hl[2], L + 150, REP.y + FACTS[2].dy - 10]];
    let mx = keys[0][1], my = keys[0][2];
    for (let i = 0; i + 1 < keys.length; i++) {
      if (t >= keys[i][0]) {
        const p = E.inOutCubic(clamp((t - keys[i][0]) / Math.max(0.2, keys[i + 1][0] - keys[i][0])));
        mx = lerp(keys[i][1], keys[i + 1][1], p);
        my = lerp(keys[i][2], keys[i + 1][2], p);
      }
    }
    const out = E.inCubic(prog(t, T.hl[2] + 0.5, 0.4));
    magnifier(ctx, mx, my, 70, { s: 1 - 0.3 * out, alpha: 1 - out, rot: Math.sin(t * 1.7) * 0.05 });
  }

  // ------------------------------------------------------------ 3 · formula la pregunta
  const SITU = { x: 540, y: 520, w: 900, h: 100 };
  const QC = { x: 540, y: 808, w: 940, h: 404 };
  const QX = 128;
  const QL = [
    [{ s: '¿Cómo se relaciona la' }],
    [{ s: 'calidad del servicio', key: 'v1' }],
    [{ s: 'con la ' }, { s: 'satisfacción', key: 'v2' }],
    [{ s: 'del cliente', key: 'v2b' }, { s: '?' }],
  ];
  const QLY = [QC.y - 92, QC.y - 28, QC.y + 36, QC.y + 100];
  function scene3(t) {
    const k0 = spring(t - T.sw[2] - 0.05, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, SITU.x, SITU.y, k0)) {
      box(ctx, SITU.x, SITU.y, SITU.w, SITU.h, { r: 24, shadow: 0.4, stripe: EX.red });
      txt(ctx, 'SITUACIÓN', SITU.x - SITU.w / 2 + 108, SITU.y - 12, { size: 16, font: 'M800', color: EX.red, align: 'left', ls: 3 });
      txt(ctx, 'Aumentan las quejas de los clientes.', SITU.x - SITU.w / 2 + 108, SITU.y + 26, { size: 28, font: 'M800', color: EX.ink, align: 'left' });
    }
    ctx.restore();
    badge(ctx, 'trend', SITU.x - SITU.w / 2 + 58, SITU.y, 30, { k: k0 });
    link(ctx, 540, SITU.y + SITU.h / 2 + 6, 540, QC.y - QC.h / 2 - 8, E.outCubic(prog(t, T.arrow, 0.45)), { color: EX.goldBright, lw: 8, head: 22 });
    const kq = spring(t - T.qcard, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, QC.x, QC.y, kq)) {
      const done = clamp((t - T.ql[3] - 0.3) / 0.4);
      if (done > 0) {
        ctx.save();
        ctx.shadowColor = EX.goldBright;
        ctx.shadowBlur = 34 * done;
        rr(ctx, QC.x - QC.w / 2, QC.y - QC.h / 2, QC.w, QC.h, 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
      box(ctx, QC.x, QC.y, QC.w, QC.h, { r: 28, shadow: 0.45, stroke: (a, b) => goldH(ctx, a, b), lw: 4 });
      chip(ctx, QX, QC.y - QC.h / 2 + 44, 'EJEMPLO', { size: 18, h: 38, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, align: 'left', shadow: 0 });
      txt(ctx, 'PREGUNTA DE INVESTIGACIÓN', QX + 156, QC.y - QC.h / 2 + 51, { size: 18, font: 'M800', color: EX.navyLight, align: 'left', ls: 2 });
      const ph = 1 - clamp((t - T.ql[0] + 0.1) / 0.3);
      if (ph > 0) txt(ctx, '¿ … ?', QC.x, QC.y + 50, { size: 96, font: 'M900', color: rgba(EX.line, ph * (0.75 + 0.25 * Math.sin(t * 4))) });
      const hl = { v1: [prog(t, T.v1, 0.45), EX.goldLight], v2: [prog(t, T.v2, 0.4), EX.blue2], v2b: [prog(t, T.v2 + 0.2, 0.35), EX.blue2] };
      QL.forEach((ln, i) => {
        const a = clamp((t - T.ql[i]) / 0.3);
        if (a <= 0) return;
        ctx.save();
        ctx.globalAlpha *= a;
        ctx.translate(0, (1 - a) * 12);
        richLine(QX, QLY[i], ln, { size: 46, hl });
        ctx.restore();
      });
      chip(ctx, QC.x + QC.w / 2 - 36, QLY[1] - 14, 'Variable 1', { size: 19, h: 38, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: spring(t - T.v1 - 0.15, 3, 0.5), align: 'right', shadow: 0 });
      chip(ctx, QC.x + QC.w / 2 - 36, QLY[3] - 14, 'Variable 2', { size: 19, h: 38, bg: EX.blue2, fg: EX.navyDark, k: spring(t - T.v2 - 0.1, 3, 0.5), align: 'right', shadow: 0 });
    }
    ctx.restore();
    [['Clara', T.clara], ['Específica', T.espec]].forEach(([lab, t0], i) => {
      const kc = spring(t - t0, 3, 0.5);
      if (kc <= 0.001) return;
      const x = i ? 660 : 420;
      chip(ctx, x, 1084, lab, { size: 26, k: kc, icon: null });
      check(ctx, x - txtW(ctx, lab, 26, 'M800') / 2 - 40, 1084, 17, prog(t, t0 + 0.05, 0.45));
    });
    sparkBurst(ctx, t, T.ql[3] + 0.3, QC.x, QC.y, { n: 12, dist: 420, color: EX.goldBright, seed: 43, size: 17, dur: 0.8 });
  }

  // ------------------------------------------------------------ 4 · comprueba la coherencia
  const CW = 920, CH = 232, QY = 568, OY = 912;
  const QA = [
    [{ s: '¿Cómo ' }, { s: 'se relaciona', key: 'r' }, { s: ' la' }],
    [{ s: 'calidad del servicio', key: 'v1' }],
    [{ s: 'con la ' }, { s: 'satisfacción del cliente', key: 'v2' }, { s: '?' }],
  ];
  const OA = [
    [{ s: 'Determinar ' }, { s: 'la relación', key: 'r' }, { s: ' entre la' }],
    [{ s: 'calidad del servicio', key: 'v1' }],
    [{ s: 'y la ' }, { s: 'satisfacción del cliente', key: 'v2' }, { s: '.' }],
  ];
  const LDY = [-22, 28, 78];
  function docCard(y, label, icon, lines, { dx, rot, hl, ok }) {
    ctx.save();
    ctx.translate(540 + dx, y);
    ctx.rotate(rot);
    ctx.translate(-540, -y);
    if (ok > 0) {
      ctx.save();
      ctx.shadowColor = EX.green;
      ctx.shadowBlur = 34 * ok;
      rr(ctx, 540 - CW / 2, y - CH / 2, CW, CH, 26);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
    box(ctx, 540, y, CW, CH, { r: 26, shadow: 0.45, stroke: ok > 0 ? rgba(EX.green, ok) : null, lw: 4 });
    txt(ctx, label, 196, y - CH / 2 + 46, { size: 18, font: 'M800', color: EX.navyLight, align: 'left', ls: 3 });
    lines.forEach((ln, i) => richLine(132, y + LDY[i], ln, { size: 36, hl }));
    badge(ctx, icon, 158, y - CH / 2 + 40, 22, {});
    ctx.restore();
  }
  function scene4(t) {
    const ok = clamp((t - T.coh) / 0.35);
    const hl = { r: [prog(t, T.link + 0.2, 0.4), '#C9D5EA'], v1: [prog(t, T.coh + 0.15, 0.45), EX.goldLight], v2: [prog(t, T.coh + 0.35, 0.45), EX.blue2] };
    const snap = E.outBack(clamp((t - T.snap) / 0.45));
    // conector
    link(ctx, 540, QY + CH / 2 + 6, 540, OY - CH / 2 - 10, E.outCubic(prog(t, T.link, 0.45)), { color: ok > 0 ? EX.green : EX.goldBright, lw: 8, head: 22 });
    const kq = spring(t - T.sw[3] - 0.05, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 540, QY, kq)) docCard(QY, 'PREGUNTA', 'question', QA, { dx: lerp(-70, 0, snap), rot: lerp(-0.02, 0, snap), hl, ok });
    ctx.restore();
    const ko = spring(t - T.oa, 2.8, 0.55);
    ctx.save();
    if (popAt(ctx, 540, OY, ko)) docCard(OY, 'OBJETIVO GENERAL', 'target', OA, { dx: lerp(80, 0, snap), rot: lerp(0.028, 0, snap), hl, ok });
    ctx.restore();
    // guías de alineación
    const g = clamp((t - T.snap) / 0.2) * (1 - clamp((t - T.snap - 0.9) / 0.4));
    if (g > 0) {
      ctx.save();
      ctx.globalAlpha *= g;
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = EX.goldBright;
      ctx.lineWidth = 3;
      for (const gx of [540 - CW / 2, 540 + CW / 2]) { ctx.beginPath(); ctx.moveTo(gx, QY - CH / 2 - 40); ctx.lineTo(gx, OY + CH / 2 + 40); ctx.stroke(); }
      ctx.restore();
    }
    const kr = spring(t - T.link - 0.25, 3, 0.5);
    if (kr > 0.001) chip(ctx, 540, (QY + OY) / 2, ok > 0.5 ? 'Coherentes' : 'Responde', { size: 23, h: 48, bg: ok > 0.5 ? EX.green : (a, b) => goldH(ctx, a, b), fg: ok > 0.5 ? '#FFFFFF' : EX.navyDark, k: kr * (1 + 0.15 * Math.sin(Math.PI * ok)) });
    if (t > T.coh) {
      check(ctx, 540 + CW / 2 - 28, QY - CH / 2 + 26, 24, prog(t, T.coh, 0.45));
      check(ctx, 540 + CW / 2 - 28, OY - CH / 2 + 26, 24, prog(t, T.coh + 0.1, 0.45));
    }
    sparkBurst(ctx, t, T.coh, 540, (QY + OY) / 2, { n: 12, dist: 380, color: EX.goldBright, seed: 59, size: 17, dur: 0.8 });
  }

  // ------------------------------------------------------------ búho y fotograma
  const BUHO_KEYS = [
    [-1, 'confundido'],
    [M1.problema - 0.05, 'idea'],
    [M1.sigue - 0.05, 'feliz'],
    [S2.speechStart - 0.05, 'curioso'],
    [S3.speechStart - 0.05, 'pensativo'],
    [M3.ejemplo - 0.05, 'feliz'],
    [S4.speechStart - 0.05, 'serio'],
    [M4.coherentes - 0.05, 'confiado'],
    [T.end + 0.3, 'birrete'],
  ];
  const SPARKS = [M1.problema, M3.cliente + 0.3, M4.coherentes, M5.guarda];
  function owl(t) {
    drawBuho(ctx, { ...OWL_EX, t, keys: BUHO_KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of SPARKS) sparkBurst(ctx, t, tk, OWL_EX.x, OWL_EX.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    owlBubble(ctx, t, T.tB, '¡Guárdalo!', { x: 852, y: 1478 });
  }
  const TITLES = [
    { kicker: 'GUÍA RÁPIDA', title: 'Cómo formular el problema de investigación' },
    { kicker: 'PASO 1', title: 'Identifica el problema' },
    { kicker: 'PASO 2', title: 'Formula la pregunta' },
    { kicker: 'PASO 3', title: 'Comprueba la coherencia' },
  ];
  function renderFrame(c, t) {
    ctx = c;
    explicaRender(ctx, t, {
      pattern: 'grid', end: END, sw: T.sw, titles: TITLES, scenes: [scene1, scene2, scene3, scene4],
      endCard: (tt) => endExplica(ctx, tt, { tIn: T.end + 0.05, cta: 'follow_save', tA: T.tA, tB: T.tB }), subs: SUBS, owl,
    });
  }

  // ------------------------------------------------------------ efectos (discretos)
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.02, 'paper', { gain: 0.45 });
  cue(0.27, 'typing', { dur: 0.42, gain: 0.32 });
  cue(T.q, 'pop', { gain: 0.38 });
  cue(T.lupa, 'swoosh_up', { gain: 0.35 });
  cue(T.lupa + 0.15, 'shimmer', { gain: 0.3 });
  [0, 1, 2].forEach((i) => cue(T.steps + i * 0.12, 'pop', { pitch: 1 + i * 0.12, gain: 0.32, pan: [-0.4, 0, 0.4][i] }));
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.42 }));
  T.hl.forEach((th, i) => cue(th, 'scribble', { dur: 0.3, gain: 0.22, pan: -0.2 + i * 0.2 }));
  T.hl.forEach((th, i) => cue(th + 0.2, 'blip', { pitch: 1 + i * 0.1, gain: 0.28, pan: 0.4 }));
  cue(T.arrow, 'swoosh_up', { gain: 0.3 });
  cue(T.qcard, 'pop_big', { gain: 0.35 });
  cue(T.clara, 'success_small', { gain: 0.3, pan: -0.3 });
  cue(T.espec, 'success_small', { pitch: 1.1, gain: 0.3, pan: 0.3 });
  T.ql.forEach((tq) => cue(tq, 'typing', { dur: 0.3, gain: 0.22 }));
  cue(T.ql[3] + 0.3, 'shimmer', { gain: 0.32 });
  cue(T.oa, 'swipe', { gain: 0.35, pan: 0.3 });
  cue(T.link, 'swoosh_up', { gain: 0.3 });
  cue(T.snap, 'tap', { gain: 0.38 });
  cue(T.coh, 'success_small', { gain: 0.42 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.tA, 'pop_big', { gain: 0.4 });
  cue(T.tB, 'pop', { pitch: 1.2, gain: 0.4 });
  cue(T.tB + 0.25, 'success_small', { gain: 0.32 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea-tesis2_problema_27s_9x16.mp4' };
}
