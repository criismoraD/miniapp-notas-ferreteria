// GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» — los 10 guiones del cliente convertidos en escenas.
// Cada guion: gancho (escena 1), marco de la pregunta (escena 2), ilustración de la respuesta modelo (escena 3),
// consejo (escena 4), expresiones del búho y efectos. Los tiempos salen de las marcas de cada palabra (M[escena].palabra,
// alineadas con tools/explica_seg.py), así cada cambio visual cae con la voz (cada 2–3 s, como pide el guion).
// Las cifras y ejemplos metodológicos se rotulan como ilustrativos (la tarjeta de la respuesta lo dice siempre).
import { clamp, E, lerp, prog, spring, rgba, TAU, noise } from '../core.mjs';
import { rr, checkStroke } from '../draw.mjs';
import { sparkBurst, burstRings } from '../fx.mjs';
import { stamp, questionMark } from './academic.mjs';
import { EX, gold, goldH, txt, txtW, box, popAt, badge, chip, qBadge, magnifier, link } from './explica.mjs';
import { tesis, sello, globo, micro, cuestionario, concepto, palabraLuz, etiqueta, persona, distinto, baseDatos, calendario, graficoBarras } from './jurado.mjs';

const sp = (t, t0, f = 3, z = 0.55) => spring(t - t0, f, z);
const mid = (z) => (z.y0 + z.y1) / 2;
const oro = (ctx) => (a, b) => goldH(ctx, a, b);

// ------------------------------------------------------------------ piezas compartidas por varios guiones
/** Tres tarjetas de concepto en fila con flechas; la última nombrada queda encendida. */
function fila3(ctx, t, z, items, { w = 296, h = 260, y = null } = {}) {
  const yy = y ?? mid(z) + 16;
  const xs = [192, 540, 888];
  items.forEach((it, i) => {
    const k = sp(t, it.t - 0.1, 2.8, 0.55);
    const next = items[i + 1];
    const lit = clamp((t - it.t) / 0.25) * (next && t > next.t ? 0.6 : 1);
    if (i > 0) link(ctx, xs[i - 1] + w / 2 - 6, yy, xs[i] - w / 2 + 6, yy, clamp((t - it.t + 0.15) / 0.3), { color: EX.goldLight, lw: 6, head: 16 });
    concepto(ctx, xs[i], yy, { w, h, icon: it.icon, label: it.label, sub: it.sub, k, lit });
  });
}

/** Palabras apiladas: entran tenues al empezar el consejo y se iluminan cuando la voz las nombra. */
function pila(ctx, t, A, items, { size = 84, gap = 200, y = null } = {}) {
  const t0 = A.T.sw[3];
  const n = items.length;
  const y0 = (y ?? mid(A.zona)) - (gap * (n - 1)) / 2;
  items.forEach((it, i) => {
    const yy = y0 + i * gap;
    const kin = sp(t, t0 + 0.12 + i * 0.1, 2.6, 0.6);
    if (kin <= 0.001) return;
    const p = prog(t, it.t - 0.06, 0.35);
    const sz = it.size || size;
    ctx.save();
    ctx.globalAlpha *= clamp(kin * 2);
    ctx.translate(0, (1 - clamp(kin)) * 30);
    const off = it.icon ? 44 : 0;
    const w = palabraLuz(ctx, 540 + off, yy, it.text, p, { size: sz, sub: it.sub });
    if (it.icon) badge(ctx, it.icon, 540 + off - w / 2 - 66, yy - sz * 0.02, 42, { k: lerp(0.8, 1, E.outBack(clamp(p))), fill: p > 0.5 ? EX.navy : EX.navyMid });
    ctx.restore();
    sparkBurst(ctx, t, it.t, 540 + off, yy, { n: 10, dist: 300, color: EX.goldBright, seed: 31 + i * 7, size: 15, dur: 0.7 });
  });
}

/** Tarjeta con texto grande (para «técnica = procedimiento», «limitación → solución»…). */
function rotulo(ctx, t, x, y, w, h, { k, title, sub = null, pSub = 1, icon, dark = true }) {
  if (k <= 0.001) return;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.7)) {
    box(ctx, x, y, w, h, { r: 34, shadow: 0.5, fill: dark ? EX.navy : oro(ctx), stroke: dark ? oro(ctx) : null, lw: 5 });
    badge(ctx, icon, x - w / 2 + 84, y, 50, { fill: dark ? EX.navyMid : EX.navyDark });
    txt(ctx, title, x - w / 2 + 160, y + (sub ? -8 : 20), { size: 58, font: 'M900', color: dark ? '#FFFFFF' : EX.navyDark, align: 'left' });
    if (sub && pSub > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(pSub);
      txt(ctx, sub, x - w / 2 + 162 + (1 - E.outCubic(clamp(pSub))) * 20, y + 52, { size: 36, font: 'M800', color: dark ? EX.goldBright : EX.navy, align: 'left' });
      ctx.restore();
    }
  }
  ctx.restore();
}

/** Sello redondo con texto horizontal (validez / confiabilidad). */
function selloTexto(ctx, x, y, r, p, { text, fill, fg, ring }) {
  if (p <= 0) return;
  const k = 1 + 0.7 * (1 - E.outCubic(clamp(p * 1.8)));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12 + 0.04 * Math.sin(p * 3));
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 4);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = r * 0.07;
  ctx.strokeStyle = ring;
  ctx.stroke();
  ctx.setLineDash([r * 0.08, r * 0.06]);
  ctx.lineWidth = r * 0.025;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  const sz = Math.min(r * 0.34, (r * 1.28) / (text.length * 0.66));
  txt(ctx, text, 0, sz * 0.36, { size: sz, font: 'M900', color: fg, ls: 1 });
  checkStroke(ctx, 0, r * 0.48, r * 0.3, clamp(p * 2 - 0.6), fg, r * 0.06);
  ctx.restore();
}

/** Mini gráfico de dispersión con línea de tendencia (p dibuja la línea). */
function dispersion(ctx, x, y, w, h, { k = 1, p = 1 } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.7)) {
    box(ctx, x, y, w, h, { r: 24, shadow: 0.45 });
    const L = x - w / 2 + 40, B = y + h / 2 - 40, Wd = w - 80, Hd = h - 80;
    ctx.strokeStyle = EX.line;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(L, y - h / 2 + 34); ctx.lineTo(L, B); ctx.lineTo(L + Wd + 6, B); ctx.stroke();
    const pts = [[0.08, 0.2], [0.2, 0.28], [0.3, 0.26], [0.42, 0.45], [0.52, 0.5], [0.62, 0.58], [0.72, 0.62], [0.84, 0.78], [0.92, 0.84]];
    pts.forEach(([u, v], i) => {
      const a = clamp(k * 3 - i * 0.2);
      ctx.beginPath(); ctx.arc(L + u * Wd, B - v * Hd, 9 * a, 0, TAU);
      ctx.fillStyle = EX.navyLight;
      ctx.fill();
    });
    if (p > 0) {
      ctx.strokeStyle = EX.gold;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(L + 0.04 * Wd, B - 0.14 * Hd); ctx.lineTo(L + lerp(0.04, 0.96, p) * Wd, B - lerp(0.14, 0.88, p) * Hd); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Documento con renglones y un mini gráfico (para «documentos y gráficos»). */
function docGrafico(ctx, x, y, w, h, { k = 1, rot = 0 } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.translate(-x, -y);
  if (popAt(ctx, x, y, k, 0.7)) {
    box(ctx, x, y, w, h, { r: 20, shadow: 0.45 });
    ctx.fillStyle = EX.navy;
    rr(ctx, x - w / 2 + 26, y - h / 2 + 26, w * 0.5, 16, 8); ctx.fill();
    ctx.fillStyle = EX.line;
    for (let i = 0; i < 3; i++) { rr(ctx, x - w / 2 + 26, y - h / 2 + 64 + i * 26, w - 52 - (i % 2) * 40, 11, 5.5); ctx.fill(); }
    const base = y + h / 2 - 34;
    [0.35, 0.6, 0.45, 0.85].forEach((v, i) => {
      const bw = (w - 80) / 4 * 0.6, bx = x - w / 2 + 40 + ((w - 80) / 4) * (i + 0.2);
      const bh = (h * 0.38) * v * clamp(k * 1.5 - i * 0.1);
      rr(ctx, bx, base - bh, bw, bh, 5);
      ctx.fillStyle = i === 3 ? EX.gold : EX.navyLight;
      ctx.fill();
    });
  }
  ctx.restore();
}

/** Barrera de obra (franjas rojas y blancas sobre patas). */
function barrera(ctx, x, y, w, k) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(E.outBack(clamp(k)), E.outBack(clamp(k)));
  ctx.fillStyle = '#C9D3E3';
  rr(ctx, -w / 2 + 20, -10, 18, 120, 6); ctx.fill();
  rr(ctx, w / 2 - 38, -10, 18, 120, 6); ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 16;
  rr(ctx, -w / 2, -70, w, 64, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, -w / 2, -70, w, 64, 12);
  ctx.clip();
  ctx.fillStyle = EX.red;
  for (let i = -3; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + i * 56, -6); ctx.lineTo(-w / 2 + i * 56 + 28, -6); ctx.lineTo(-w / 2 + i * 56 + 64, -70); ctx.lineTo(-w / 2 + i * 56 + 36, -70);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/** Ícono «rebobinar» (dos triángulos) en un círculo dorado. */
function rebobinar(ctx, x, y, r, k) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(200,155,60,0.6)';
  ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = gold(ctx, -r, -r, r, r);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = EX.navyDark;
  for (const dx of [-r * 0.42, r * 0.04]) {
    ctx.beginPath(); ctx.moveTo(dx + r * 0.38, -r * 0.34); ctx.lineTo(dx + r * 0.38, r * 0.34); ctx.lineTo(dx, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Contador animado (número grande + rótulo). */
function contador(ctx, x, y, valor, p, { label, size = 96, color = '#FFFFFF', labelColor = EX.goldBright }) {
  if (p <= 0) return;
  const k = E.outBack(clamp(p * 1.4));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
  ctx.globalAlpha *= clamp(p * 3);
  txt(ctx, String(Math.round(valor * E.outCubic(clamp(p)))), 0, 0, { size, font: 'M900', color });
  txt(ctx, label, 0, 46, { size: 26, font: 'M800', color: labelColor, ls: 3 });
  ctx.restore();
}

// ------------------------------------------------------------------ los 10 guiones
export const GUIONES = {
  // ============================================================ 1 · ¿Por qué elegiste este tema?
  1: {
    salida: 'group-cea_jurado-01_por-que-elegiste-este-tema',
    patron: 'preguntas',
    tema: 'TEMA DE INVESTIGACIÓN', temaIcono: 'target',
    titulo: '¡*CUIDADO*!',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      tesis(ctx, 560, y + 30, 400, 540, { k: sp(t, 0.22, 2.6, 0.6), rot: -0.05 + Math.sin(t * 1.3) * 0.012 });
      sello(ctx, 660, y - 40, 132, prog(t, m.pregunta - 0.06, 0.3), { glyph: '?', ring: 'SUSTENTACIÓN' });
      // «sin palabras»: globo con puntos suspensivos que se apagan uno a uno
      const kb = sp(t, m.sin - 0.05);
      globo(ctx, 250, y - 230, 280, 160, { k: kb, tx: 350, ty: y - 120 });
      if (kb > 0.001) {
        ctx.save();
        popAt(ctx, 250, y - 230, kb, 0.7);
        for (let i = 0; i < 3; i++) {
          const a = 1 - clamp((t - m.palabras - 0.15 - i * 0.14) / 0.25);
          ctx.beginPath(); ctx.arc(250 + (i - 1) * 56, y - 230, 15, 0, TAU);
          ctx.fillStyle = rgba(EX.navy, 0.15 + 0.85 * a);
          ctx.fill();
        }
        ctx.restore();
      }
      chip(ctx, 560, y + 360, 'Sustentación de tesis', { size: 30, h: 72, icon: 'mic', bg: EX.navy, fg: '#FFFFFF', k: sp(t, m.sustentacion - 0.1) });
    },
    marco: 'microfono', clavesPregunta: ['este', 'tema'],
    claves: ['problemática', 'importante', 'evidencia'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona;
      chip(ctx, 540, z.y0 + 34, 'Mi tema', { size: 30, h: 70, icon: 'target', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.elegi - 0.1) });
      fila3(ctx, t, z, [
        { icon: 'warning', label: 'Problemática', t: m.problematica },
        { icon: 'bulb', label: 'Importancia', t: m.importante },
        { icon: 'trend', label: 'Aporte', sub: 'evidencia', t: m.aportar },
      ], { y: mid(z) + 50 });
    },
    consejoTitulo: 'RECUERDA',
    consejo(ctx, t, A) {
      const m = A.M[3];
      pila(ctx, t, A, [
        { text: 'PROBLEMA', icon: 'target', t: m.problema },
        { text: 'IMPORTANCIA', icon: 'bulb', t: m.importancia },
        { text: 'MOTIVACIÓN', icon: 'flag', t: m.motivo },
      ], { size: 80, gap: 210 });
    },
    temblor: (M) => M[0].pregunta - 0.02,
    buho: (M, T, S) => [[-1, 'sorprendido'], [M[0].sin - 0.1, 'preocupado'], [S[1].speechStart - 0.1, 'curioso'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].ademas - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].motivo - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.22, 'pop_big', { gain: 0.3 });
      cue(M[0].pregunta - 0.06, 'impact', { gain: 0.5 });
      cue(M[0].sin - 0.05, 'pop', { gain: 0.3, pan: -0.4 });
      cue(M[0].sustentacion - 0.1, 'pop', { gain: 0.26 });
      cue(M[2].elegi - 0.1, 'pop', { gain: 0.28 });
      [M[2].problematica, M[2].importante, M[2].aportar].forEach((tt, i) => cue(tt - 0.1, 'pop_big', { gain: 0.28, pan: [-0.4, 0, 0.4][i], pitch: 1 + i * 0.1 }));
      [M[3].problema, M[3].importancia, M[3].motivo].forEach((tt, i) => cue(tt - 0.06, 'shimmer', { gain: 0.24, pitch: 1 + i * 0.08 }));
    },
  },

  // ============================================================ 2 · ¿Cuál es el aporte de tu investigación?
  2: {
    salida: 'group-cea_jurado-02_aporte-de-tu-investigacion',
    patron: 'ondas',
    tema: 'APORTE DE LA INVESTIGACIÓN', temaIcono: 'trend',
    titulo: '¿*OBJETIVO* O *APORTE*?',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona);
      const kq = sp(t, 0.3, 2.2, 0.5);
      tesis(ctx, 360, y + 50, 330, 440, { k: sp(t, 0.18, 2.6, 0.6), rot: -0.08 });
      questionMark(ctx, 745, y - 10, 560, { gold: true, scale: kq, rot: 0.08 * Math.sin(t * 2.4), alpha: 0.95 });
      const ko = sp(t, m.objetivo - 0.1), ka = sp(t, m.aporte - 0.1);
      chip(ctx, 270, y + 330, 'Objetivo', { size: 34, h: 82, icon: 'target', bg: EX.navy, fg: '#FFFFFF', k: ko });
      chip(ctx, 810, y + 330, 'Aporte', { size: 34, h: 82, icon: 'trend', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: ka });
      distinto(ctx, 540, y + 330, 70, prog(t, m.aporte + 0.15, 0.3));
    },
    marco: 'monitor', clavesPregunta: ['aporte'],
    claves: ['evidencia', 'relación', 'referencia'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 10;
      docGrafico(ctx, 200, y, 250, 330, { k: sp(t, m.evidencia - 0.15, 2.6, 0.6), rot: -0.05 });
      dispersion(ctx, 510, y, 300, 300, { k: sp(t, m.relacion - 0.15, 2.6, 0.6), p: prog(t, m.relacion + 0.1, 0.6) });
      [['Evidencia', 'article', m.evidencia], ['Relación', 'xy', m.relacion], ['Comprensión', 'bulb', m.comprender], ['Referencia', 'book', m.referencia]].forEach(([lb, ic, tt], i) => {
        chip(ctx, 690, y - 165 + i * 110, lb, { size: 28, h: 74, icon: ic, bg: i === 3 ? oro(ctx) : '#FFFFFF', fg: i === 3 ? EX.navyDark : EX.ink, iconBg: i === 3 ? EX.navyDark : null, iconColor: i === 3 ? EX.goldBright : EX.navyDark, k: sp(t, tt - 0.05), align: 'left' });
      });
    },
    consejo(ctx, t, A) {
      const m = A.M[3], t0 = A.T.sw[3];
      const ko = sp(t, t0 + 0.15, 2.8, 0.55);
      const wch = chip(ctx, 540, 430, 'Repetir tu objetivo', { size: 34, h: 84, icon: 'target', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k: ko });
      const px = prog(t, m.repitas - 0.05, 0.35);
      if (px > 0 && wch) {
        ctx.save();
        ctx.strokeStyle = EX.red;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(540 - wch / 2 + 70, 432); ctx.lineTo(lerp(540 - wch / 2 + 70, 540 + wch / 2 - 24, E.outCubic(px)), 432); ctx.stroke();
        ctx.restore();
        stamp(ctx, 540 + wch / 2 + 46, 430, 24, clamp(px * 1.5 - 0.3), { kind: 'x', lw: 10 });
      }
      pila(ctx, t, A, [
        { text: 'EVIDENCIA', icon: 'article', t: m.explica },
        { text: 'CONOCIMIENTO', icon: 'bulb', t: m.conocimiento },
        { text: 'UTILIDAD', icon: 'target', t: m.estudio },
      ], { size: 74, gap: 175, y: 820 });
    },
    buho: (M, T, S) => [[-1, 'serio'], [M[0].aporte - 0.1, 'confundido'], [S[1].speechStart - 0.1, 'curioso'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].esto - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'serio'], [M[3].explica - 0.1, 'confiado'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.18, 'pop', { gain: 0.26 });
      cue(0.3, 'boing', { gain: 0.24 });
      cue(M[0].objetivo - 0.1, 'pop_big', { gain: 0.3, pan: -0.4 });
      cue(M[0].aporte - 0.1, 'pop_big', { gain: 0.3, pan: 0.4 });
      cue(M[0].aporte + 0.15, 'impact', { gain: 0.3 });
      cue(M[2].evidencia - 0.15, 'paper', { gain: 0.3, pan: -0.4 });
      cue(M[2].relacion - 0.15, 'pop', { gain: 0.28 });
      [M[2].comprender, M[2].referencia].forEach((tt) => cue(tt - 0.05, 'pop', { gain: 0.24, pan: 0.4 }));
      cue(M[3].repitas - 0.05, 'impact', { gain: 0.36 });
      [M[3].explica, M[3].conocimiento, M[3].estudio].forEach((tt, i) => cue(tt - 0.06, 'shimmer', { gain: 0.22, pitch: 1 + i * 0.08 }));
    },
  },

  // ============================================================ 3 · ¿Por qué elegiste ese tipo de investigación?
  3: {
    salida: 'group-cea_jurado-03_tipo-de-investigacion',
    patron: 'dots',
    tema: 'TIPO DE INVESTIGACIÓN', temaIcono: 'flow',
    titulo: '¿SABES *JUSTIFICARLO*?',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) - 10;
      const ops = ['Descriptiva', 'Correlacional', 'Explicativa'];
      const sel = clamp((t - 0.9) / 0.45) + clamp((t - m.tipo + 0.1) / 0.45);   // 0 → 1 → 2 (se detiene en «Correlacional»)
      const fin = Math.min(1, sel);
      ops.forEach((o, i) => {
        const k = sp(t, 0.25 + i * 0.14, 2.8, 0.55);
        const yy = y - 175 + i * 175;
        const on = i === 1 && t > m.tipo + 0.2;
        ctx.save();
        if (popAt(ctx, 470, yy, k, 0.7)) {
          box(ctx, 470, yy, 640, 132, { r: 66, shadow: 0.4, fill: on ? oro(ctx) : '#FFFFFF' });
          ctx.beginPath(); ctx.arc(470 - 320 + 66, yy, 36, 0, TAU);
          ctx.fillStyle = on ? EX.navyDark : EX.navySoft;
          ctx.fill();
          txt(ctx, String.fromCharCode(65 + i), 470 - 320 + 66, yy + 14, { size: 38, font: 'M900', color: on ? EX.goldBright : EX.navy });
          txt(ctx, o, 470 - 320 + 130, yy + 16, { size: 46, font: 'M900', color: on ? EX.navyDark : EX.ink, align: 'left' });
        }
        ctx.restore();
      });
      // selector dorado
      if (t > 0.85) {
        const yy = y - 175 + 175 * fin;
        ctx.save();
        ctx.lineWidth = 8;
        ctx.strokeStyle = EX.goldBright;
        ctx.shadowColor = EX.goldBright;
        ctx.shadowBlur = 24;
        rr(ctx, 470 - 334, yy - 80, 668, 160, 80);
        ctx.globalAlpha *= clamp((t - 0.85) / 0.2);
        ctx.stroke();
        ctx.restore();
      }
      magnifier(ctx, 860, y + 40, 90, { s: sp(t, m.jurado - 0.1, 2.6, 0.5), rot: -0.3 + Math.sin(t * 3) * 0.08 });
      qBadge(ctx, 930, y - 130, 54, { k: sp(t, m.notara - 0.1), rot: Math.sin(t * 3) * 0.1 });
    },
    marco: 'diapositiva', clavesPregunta: ['tipo'],
    claves: ['correlacional', 'relación', 'manipular'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 30;
      etiqueta(ctx, 1010, z.y0 + 6, 'EJEMPLO ILUSTRATIVO', { k: sp(t, A.T.card + 0.4), align: 'right' });
      chip(ctx, 540, z.y0 + 70, 'Correlacional', { size: 32, h: 76, icon: 'xy', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.correlacional - 0.1) });
      const pl = prog(t, m.relacion + 0.2, 0.45);
      if (pl > 0) {
        ctx.save();
        ctx.setLineDash([16, 12]);
        ctx.lineDashOffset = -t * 60;
        link(ctx, 395, y, 685, y, pl, { color: EX.goldBright, lw: 9, head: 0 });
        ctx.restore();
        const u = (t * 0.8) % 1;
        if (pl >= 1) { ctx.beginPath(); ctx.arc(lerp(395, 685, u), y, 12, 0, TAU); ctx.fillStyle = '#FFE7A3'; ctx.fill(); }
        txt(ctx, 'relación', 540, y - 26, { size: 28, font: 'M800', color: rgba(EX.goldBright, clamp(pl * 2 - 1)) });
      }
      concepto(ctx, 225, y, { w: 330, h: 250, icon: 'shield', label: 'Calidad', sub: 'del servicio', k: sp(t, m.relacion - 0.3, 2.8, 0.55), lit: clamp((t - m.calidad) / 0.3) });
      concepto(ctx, 855, y, { w: 330, h: 250, icon: 'people', label: 'Satisfacción', sub: 'del cliente', k: sp(t, m.relacion - 0.15, 2.8, 0.55), lit: clamp((t - m.satisfaccion) / 0.3) });
      chip(ctx, 540, Math.min(z.y1 - 30, y + 180), 'Sin manipular variables', { size: 28, h: 70, icon: 'lock', bg: EX.navy, fg: '#FFFFFF', k: sp(t, m.sin - 0.1) });
    },
    consejo(ctx, t, A) {
      const m = A.M[3], t0 = A.T.sw[3];
      badge(ctx, 'xy', 540, 440, 78, { k: sp(t, t0 + 0.1, 2.6, 0.55) });
      pila(ctx, t, A, [
        { text: 'RELACIÓN', t: t0 + 0.55 },
        { text: 'VARIABLES', t: m.explicacion },
      ], { size: 96, gap: 190, y: 700 });
      chip(ctx, 380, 1010, 'Tipo', { size: 34, h: 82, icon: 'flow', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k: sp(t, m.tipo - 0.08) });
      chip(ctx, 700, 1010, 'Alcance', { size: 34, h: 82, icon: 'target', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.alcance - 0.02) });
    },
    buho: (M, T, S) => [[-1, 'preocupado'], [M[0].jurado - 0.1, 'serio'], [S[1].speechStart - 0.1, 'pensativo'], [T.qEnd - 0.25, 'curioso'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].relacion - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'guino'], [M[3].alcance - 0.1, 'confiado'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      [0.25, 0.39, 0.53].forEach((tt, i) => cue(tt, 'pop', { gain: 0.24, pitch: 1 + i * 0.1 }));
      cue(0.9, 'swipe', { gain: 0.22 });
      cue(M[0].tipo - 0.1, 'swipe', { gain: 0.24 });
      cue(M[0].tipo + 0.2, 'success_small', { gain: 0.26 });
      cue(M[0].jurado - 0.1, 'focus', { gain: 0.3 });
      cue(M[0].notara - 0.1, 'boing', { gain: 0.2 });
      cue(M[2].correlacional - 0.1, 'pop_big', { gain: 0.28 });
      cue(M[2].relacion - 0.3, 'pop', { gain: 0.26, pan: -0.4 });
      cue(M[2].relacion - 0.15, 'pop', { gain: 0.26, pan: 0.4 });
      cue(M[2].relacion + 0.2, 'scan', { gain: 0.22 });
      cue(M[2].calidad, 'blip', { gain: 0.2, pan: -0.4 });
      cue(M[2].satisfaccion, 'blip', { gain: 0.2, pan: 0.4 });
      cue(M[2].sin - 0.1, 'pop', { gain: 0.26 });
      cue(M[3].tipo - 0.08, 'pop', { gain: 0.26, pan: -0.3 });
      cue(M[3].alcance - 0.02, 'pop', { gain: 0.26, pan: 0.3 });
    },
  },

  // ============================================================ 4 · ¿Por qué elegiste el enfoque cuantitativo?
  4: {
    salida: 'group-cea_jurado-04_enfoque-cuantitativo',
    patron: 'diag',
    tema: 'ENFOQUE DE INVESTIGACIÓN', temaIcono: 'chart',
    titulo: '¿«PORQUE *SÍ*»?',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 20;
      const tm = m.cuantitativo - 0.1;
      cuestionario(ctx, 290, y + 40, 330, 420, { k: sp(t, 0.22, 2.6, 0.6), rot: -0.06, title: 'Encuesta', items: 4, ticks: clamp((t - 0.5) / 0.7) * 4 });
      // los datos salen de la encuesta
      const digits = ['5', '3', '4', '2', '5', '4', '1'];
      digits.forEach((d, i) => {
        const p = clamp((t - tm - i * 0.07) / 0.6);
        if (p <= 0 || p >= 1) return;
        const u = E.outCubic(p);
        const x = lerp(330, 760, u), yy = y + 40 - Math.sin(u * Math.PI) * (90 + i * 18) + (i - 3) * 20;
        txt(ctx, d, x, yy, { size: 54, font: 'M900', color: rgba(EX.goldBright, 1 - p * 0.3) });
      });
      graficoBarras(ctx, 790, y + 40, 400, 400, { k: sp(t, tm + 0.25, 2.6, 0.6), values: [30, 55, 80], labels: ['A', 'B', 'C'], p: prog(t, tm + 0.45, 0.7) });
      const kb = sp(t, m.porque - 0.1);
      globo(ctx, 540, y - 250, 470, 150, { k: kb, tx: 470, ty: y - 160, stroke: oro(ctx) });
      if (kb > 0.001) {
        ctx.save();
        popAt(ctx, 540, y - 250, kb, 0.7);
        txt(ctx, '¿Porque sí?', 540, y - 234, { size: 52, font: 'M900', color: EX.ink });
        ctx.restore();
      }
      stamp(ctx, 540, y - 250, 92, prog(t, m.justificacion - 0.1, 0.4), { kind: 'x', lw: 18 });
    },
    marco: 'panel', clavesPregunta: ['cuantitativo'],
    claves: ['medir', 'numéricos', 'estadísticamente'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 30;
      chip(ctx, 540, z.y0 + 36, 'Enfoque cuantitativo', { size: 30, h: 72, icon: 'chart', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.elegi - 0.1) });
      const k1 = sp(t, m.medir - 0.12, 2.8, 0.55), k2 = sp(t, m.datos - 0.12, 2.8, 0.55), k3 = sp(t, m.estadisticamente - 0.15, 2.8, 0.55);
      cuestionario(ctx, 200, y, 230, 290, { k: k1, title: 'Encuesta', items: 3, ticks: clamp((t - m.medir) / 0.6) * 3 });
      link(ctx, 330, y, 420, y, clamp((t - m.datos + 0.1) / 0.3), { color: EX.goldLight, lw: 6, head: 16 });
      baseDatos(ctx, 540, y, 190, 210, { k: k2, fill: clamp((t - m.datos) / 0.8) });
      if (k2 > 0.5) txt(ctx, '0110', 540, y + 18, { size: 34, font: 'M900', color: rgba(EX.goldBright, clamp(k2)), ls: 3 });
      link(ctx, 660, y, 750, y, clamp((t - m.estadisticamente + 0.15) / 0.3), { color: EX.goldLight, lw: 6, head: 16 });
      graficoBarras(ctx, 880, y, 240, 290, { k: k3, values: [40, 65, 90], labels: ['', '', ''], p: prog(t, m.estadisticamente, 0.6), valores: false });
      chip(ctx, 540, Math.min(z.y1 - 28, y + 190), 'Responde a los objetivos', { size: 28, h: 70, icon: 'target', bg: EX.navy, fg: '#FFFFFF', k: sp(t, m.objetivos - 0.1) });
    },
    consejo(ctx, t, A) {
      const m = A.M[3];
      pila(ctx, t, A, [
        { text: 'MEDICIÓN', icon: 'calc', t: m.relaciona },
        { text: 'DATOS', icon: 'database', t: m.datos },
        { text: 'ANÁLISIS ESTADÍSTICO', icon: 'chart', t: m.necesitabas, size: 56 },
      ], { size: 84, gap: 200 });
    },
    buho: (M, T, S) => [[-1, 'curioso'], [M[0].porque - 0.1, 'confundido'], [S[1].speechStart - 0.1, 'serio'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].estadisticamente - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].obtener - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.22, 'paper', { gain: 0.3 });
      cue(M[0].cuantitativo - 0.1, 'swoosh_up', { gain: 0.3 });
      cue(M[0].cuantitativo + 0.15, 'pop', { gain: 0.26, pan: 0.4 });
      cue(M[0].porque - 0.1, 'pop_big', { gain: 0.3 });
      cue(M[0].justificacion - 0.1, 'impact', { gain: 0.42 });
      cue(M[2].elegi - 0.1, 'pop', { gain: 0.26 });
      cue(M[2].medir - 0.12, 'pop', { gain: 0.26, pan: -0.4 });
      cue(M[2].datos - 0.12, 'pop', { gain: 0.26 });
      cue(M[2].estadisticamente - 0.15, 'pop', { gain: 0.26, pan: 0.4 });
      cue(M[2].objetivos - 0.1, 'success_small', { gain: 0.26 });
      [M[3].relaciona, M[3].datos, M[3].necesitabas].forEach((tt, i) => cue(tt - 0.06, 'shimmer', { gain: 0.22, pitch: 1 + i * 0.08 }));
    },
  },

  // ============================================================ 5 · ¿Cómo determinaste tu población y muestra?
  5: {
    salida: 'group-cea_jurado-05_poblacion-y-muestra',
    patron: 'hex',
    tema: 'POBLACIÓN Y MUESTRA', temaIcono: 'people',
    titulo: '¡*ATENCIÓN*!',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      const cols = 9, rows = 6, cell = 98;
      const x0 = 540 - ((cols - 1) * cell) / 2, y0 = y - ((rows - 1) * cell) / 2;
      const tr = m.salio - 0.1;            // la multitud se reduce a un grupo pequeño
      const pr = E.inOutCubic(clamp((t - tr) / 0.8));
      const elegidos = new Set([12, 14, 21, 22, 23, 30, 31, 32, 40, 24]);
      let k = 0;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++, k++) {
        const d = Math.hypot(i - 4, j - 2.5);
        const a = clamp((t - 0.2 - d * 0.06) / 0.25);
        if (a <= 0) continue;
        const sel = elegidos.has(k);
        let x = x0 + i * cell, yy = y0 + j * cell;
        if (sel) {
          const idx = [...elegidos].indexOf(k);
          const gx = 540 + ((idx % 5) - 2) * 92, gy = y - 46 + Math.floor(idx / 5) * 110;
          x = lerp(x, gx, pr); yy = lerp(yy, gy, pr);
        }
        ctx.save();
        ctx.globalAlpha *= a * (sel ? 1 : 1 - pr * 0.88);
        const s = (sel ? lerp(1, 1.25, pr) : lerp(1, 0.7, pr)) * 72;
        persona(ctx, x, yy, s, sel && pr > 0.05 ? EX.goldBright : 'rgba(255,255,255,0.85)');
        ctx.restore();
      }
      const ml = clamp((t - m.jurado + 0.1) / 0.3) * (1 - clamp((t - tr) / 0.3));
      if (ml > 0) magnifier(ctx, lerp(260, 820, clamp((t - m.jurado) / (tr - m.jurado))), y - 60 + Math.sin(t * 4) * 30, 80, { s: ml, rot: -0.4 });
      chip(ctx, 540, y + 330, 'Muestra', { size: 34, h: 80, icon: 'people', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.muestra - 0.05) });
    },
    marco: 'proyector', clavesPregunta: ['población', 'muestra'],
    claves: ['población', '200', 'muestra', '132', 'muestreo'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 34;
      etiqueta(ctx, 1010, z.y0 + 6, 'DATOS ILUSTRATIVOS', { k: sp(t, A.T.card + 0.4), align: 'right' });
      const cols = 20, rows = 10, cell = 25;
      const gx0 = 540 - ((cols - 1) * cell) / 2, gy0 = y - ((rows - 1) * cell) / 2 - 10;
      const pa = clamp((t - m.poblacion + 0.1) / 0.6), pm = clamp((t - m.ciento) / 0.9);
      if (pa > 0) {
        ctx.save();
        box(ctx, 540, y - 10, cols * cell + 50, rows * cell + 50, { r: 24, shadow: 0.35, fill: 'rgba(4,22,49,0.55)', stroke: 'rgba(255,255,255,0.15)', lw: 2 });
        for (let k = 0; k < 200; k++) {
          const i = k % cols, j = Math.floor(k / cols);
          const a = clamp(pa * 1.6 - (k / 200) * 0.6);
          if (a <= 0) continue;
          const sel = k < Math.round(132 * pm);
          ctx.beginPath(); ctx.arc(gx0 + i * cell, gy0 + j * cell, 8.5 * a, 0, TAU);
          ctx.fillStyle = sel ? EX.goldBright : 'rgba(255,255,255,0.75)';
          ctx.fill();
        }
        ctx.restore();
      }
      contador(ctx, 140, y - 20, 200, prog(t, m.doscientos - 0.1, 0.7), { label: 'POBLACIÓN' });
      contador(ctx, 940, y - 20, 132, prog(t, m.ciento - 0.05, 0.9), { label: 'MUESTRA', color: EX.goldBright, labelColor: '#FFFFFF' });
      chip(ctx, 540, Math.min(z.y1 - 28, y + 182), 'Procedimiento de muestreo', { size: 28, h: 70, icon: 'flow', bg: EX.navy, fg: '#FFFFFF', k: sp(t, m.muestreo - 0.1) });
    },
    consejo(ctx, t, A) {
      const m = A.M[3];
      pila(ctx, t, A, [
        { text: 'POBLACIÓN', icon: 'people', t: m.cifras },
        { text: 'MUESTRA', icon: 'target', t: m.conoce },
        { text: 'MUESTREO', icon: 'calc', t: m.calculaste },
      ], { size: 84, gap: 205 });
    },
    buho: (M, T, S) => [[-1, 'sorprendido'], [M[0].jurado - 0.1, 'serio'], [S[1].speechStart - 0.1, 'curioso'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].ciento - 0.1, 'emocionado'], [M[2].muestreo - 0.3, 'feliz'], [S[3].speechStart - 0.05, 'serio'], [M[3].calculaste - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.25, 'shimmer', { gain: 0.2 });
      cue(M[0].jurado - 0.1, 'focus', { gain: 0.3 });
      cue(M[0].salio - 0.1, 'swoosh_up', { gain: 0.3 });
      cue(M[0].muestra - 0.05, 'pop_big', { gain: 0.3 });
      cue(M[2].poblacion - 0.1, 'scan', { gain: 0.22 });
      cue(M[2].doscientos - 0.1, 'pop', { gain: 0.26, pan: -0.4 });
      cue(M[2].ciento - 0.05, 'pop_big', { gain: 0.28, pan: 0.4 });
      cue(M[2].ciento + 0.1, 'ticks', { dur: 0.8, gain: 0.16 });
      cue(M[2].muestreo - 0.1, 'pop', { gain: 0.26 });
      [M[3].cifras, M[3].conoce, M[3].calculaste].forEach((tt, i) => cue(tt - 0.06, 'shimmer', { gain: 0.22, pitch: 1 + i * 0.08 }));
    },
  },

  // ============================================================ 6 · ¿Qué técnica e instrumento utilizaste?
  6: {
    salida: 'group-cea_jurado-06_tecnica-e-instrumento',
    patron: 'preguntas',
    tema: 'TÉCNICA E INSTRUMENTO', temaIcono: 'clipboard',
    titulo: '¡NO LOS *CONFUNDAS*!',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      const ps = E.inOutCubic(clamp((t - m.instrumento + 0.05) / 0.7));   // se intercambian de posición
      const xa = lerp(260, 820, ps), xb = lerp(820, 260, ps);
      const lift = Math.sin(ps * Math.PI) * 120;
      concepto(ctx, xa, y - lift, { w: 360, h: 330, icon: 'bubble', label: 'Encuesta', k: sp(t, 0.25, 2.8, 0.55) });
      concepto(ctx, xb, y + lift, { w: 360, h: 330, icon: 'clipboard', label: 'Cuestionario', k: sp(t, 0.42, 2.8, 0.55) });
      if (ps > 0 && ps < 1) qBadge(ctx, 540, y, 56, { k: Math.sin(ps * Math.PI), rot: ps * 2 });
      distinto(ctx, 540, y, 80, prog(t, m.diferentes - 0.08, 0.35));
      const kd = sp(t, m.diferentes + 0.1);
      etiqueta(ctx, 820, y + 220, 'TÉCNICA', { k: kd, size: 24 });
      etiqueta(ctx, 260, y + 220, 'INSTRUMENTO', { k: kd, size: 24 });
    },
    marco: 'jurado', clavesPregunta: ['técnica', 'instrumento'],
    claves: ['encuesta', 'técnica', 'cuestionario', 'instrumento'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 4;
      chip(ctx, 540, z.y0 + 34, 'Recolección de datos', { size: 28, h: 68, icon: 'database', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k: sp(t, m.recoleccion - 0.1) });
      concepto(ctx, 230, y, { w: 340, h: 260, icon: 'bubble', label: 'Encuesta', sub: clamp((t - m.tecnica) / 0.2) > 0 ? 'técnica' : null, k: sp(t, m.encuesta - 0.12, 2.8, 0.55), lit: clamp((t - m.encuesta) / 0.3) * (t > m.cuestionario ? 0.6 : 1) });
      link(ctx, 410, y, 670, y, clamp((t - m.cuestionario + 0.1) / 0.35), { color: EX.goldBright, lw: 8, head: 22 });
      concepto(ctx, 850, y, { w: 340, h: 260, icon: 'clipboard', label: 'Cuestionario', sub: clamp((t - m.instrumento) / 0.2) > 0 ? 'instrumento' : null, k: sp(t, m.cuestionario - 0.12, 2.8, 0.55), lit: clamp((t - m.cuestionario) / 0.3) });
      const kp = clamp((t - m.participantes + 0.1) / 0.4);
      for (let i = 0; i < 5; i++) {
        const a = clamp(kp * 2 - i * 0.2);
        if (a <= 0) continue;
        ctx.save();
        ctx.globalAlpha *= a;
        persona(ctx, 540 + (i - 2) * 64, Math.min(z.y1 - 40, y + 190), 60 * E.outBack(a), EX.goldBright);
        ctx.restore();
      }
    },
    consejoTitulo: 'RECUERDA',
    consejo(ctx, t, A) {
      const m = A.M[3];
      rotulo(ctx, t, 540, 560, 920, 230, { k: sp(t, m.tecnica - 0.15, 2.6, 0.6), title: 'TÉCNICA', sub: '= el procedimiento', pSub: prog(t, m.procedimiento - 0.08, 0.3), icon: 'flow', dark: true });
      rotulo(ctx, t, 540, 860, 920, 230, { k: sp(t, m.instrumento - 0.15, 2.6, 0.6), title: 'INSTRUMENTO', sub: '= la herramienta', pSub: prog(t, m.herramienta - 0.08, 0.3), icon: 'clipboard', dark: false });
      distinto(ctx, 540, 710, 46, prog(t, m.instrumento + 0.2, 0.3), EX.goldBright);
    },
    buho: (M, T, S) => [[-1, 'serio'], [M[0].instrumento - 0.1, 'confundido'], [M[0].diferentes - 0.1, 'serio'], [S[1].speechStart - 0.1, 'curioso'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].cuestionario - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].herramienta - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.25, 'pop', { gain: 0.26, pan: -0.4 });
      cue(0.42, 'pop', { gain: 0.26, pan: 0.4 });
      cue(M[0].instrumento - 0.05, 'swipe', { gain: 0.3 });
      cue(M[0].diferentes - 0.08, 'impact', { gain: 0.32 });
      cue(M[2].recoleccion - 0.1, 'pop', { gain: 0.24 });
      cue(M[2].encuesta - 0.12, 'pop_big', { gain: 0.28, pan: -0.4 });
      cue(M[2].cuestionario - 0.12, 'pop_big', { gain: 0.28, pan: 0.4 });
      cue(M[2].participantes - 0.1, 'pop', { gain: 0.24 });
      cue(M[3].tecnica - 0.15, 'swipe', { gain: 0.3, pan: -0.3 });
      cue(M[3].instrumento - 0.15, 'swipe', { gain: 0.3, pan: 0.3 });
      cue(M[3].herramienta - 0.08, 'shimmer', { gain: 0.24 });
    },
  },

  // ============================================================ 7 · ¿Cómo validaste tu instrumento?
  7: {
    salida: 'group-cea_jurado-07_validacion-del-instrumento',
    patron: 'ondas',
    tema: 'VALIDACIÓN DEL INSTRUMENTO', temaIcono: 'shield',
    titulo: '¡A *PRUEBA*!',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      cuestionario(ctx, 520, y, 420, 540, { k: sp(t, 0.22, 2.6, 0.6), rot: 0.04 + Math.sin(t * 1.2) * 0.01, items: 5, ticks: clamp((t - 0.6) / 0.8) * 5 });
      sello(ctx, 690, y + 110, 120, prog(t, m.prueba - 0.06, 0.3), { glyph: 'check', ring: 'APROBADO', color: EX.green, rot: -0.22 });
      chip(ctx, 540, y + 370, 'Conocimiento metodológico', { size: 30, h: 74, icon: 'flow', bg: EX.navy, fg: '#FFFFFF', k: sp(t, m.metodologico - 0.15) });
    },
    marco: 'cuestionario', clavesPregunta: ['validaste', 'instrumento'],
    claves: ['especialistas', 'claridad', 'pertinencia', 'coherencia'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 20;
      cuestionario(ctx, 540, y, 250, 320, { k: sp(t, A.T.card + 0.15, 2.6, 0.6), items: 3, ticks: clamp((t - m.items) / 0.6) * 3 });
      // jueces expertos (sin personas: birretes)
      [0, 1, 2].forEach((i) => {
        const yy = y - 120 + i * 120;
        const k = sp(t, m.juicio - 0.1 + i * 0.1);
        badge(ctx, 'cap', 170, yy, 46, { k, fill: t > m.especialistas ? EX.navy : EX.navyMid });
        if (k > 0.5) link(ctx, 222, yy, 400, y + (i - 1) * 60, clamp((t - m.especialistas + 0.1 - i * 0.08) / 0.3), { color: EX.goldLight, lw: 4, head: 12, dash: [10, 8] });
      });
      etiqueta(ctx, 170, y + 210, 'EXPERTOS', { k: sp(t, m.expertos - 0.05), size: 22 });
      [['Claridad', m.claridad], ['Pertinencia', m.pertinencia], ['Coherencia', m.coherencia]].forEach(([lb, tt], i) => {
        const yy = y - 120 + i * 120;
        const k = sp(t, tt - 0.1);
        chip(ctx, 700, yy, lb, { size: 30, h: 74, icon: 'shield', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k, align: 'left' });
        if (k > 0.5) {
          const w = txtW(ctx, lb, 30, 'M800') + 30 * 1.3 + 66;
          ctx.save();
          ctx.translate(700 + w + 34, yy);
          const p = clamp((t - tt) / 0.3);
          ctx.beginPath(); ctx.arc(0, 0, 24 * E.outBack(p), 0, TAU);
          ctx.fillStyle = EX.green;
          ctx.fill();
          checkStroke(ctx, 0, 0, 26, clamp(p * 1.4 - 0.3), '#FFFFFF', 5);
          ctx.restore();
        }
      });
    },
    consejo(ctx, t, A) {
      const m = A.M[3];
      selloTexto(ctx, 290, 640, 200, prog(t, m.validez - 0.08, 0.4), { text: 'VALIDEZ', fill: EX.navy, fg: '#FFFFFF', ring: EX.goldBright });
      selloTexto(ctx, 790, 640, 200, prog(t, m.confiabilidad - 0.08, 0.4), { text: 'CONFIABILIDAD', fill: EX.goldLight, fg: EX.navyDark, ring: EX.navy });
      const p1 = clamp((t - m.validez - 0.3) / 0.3), p2 = clamp((t - m.confiabilidad - 0.3) / 0.3);
      if (p1 > 0) { ctx.save(); ctx.globalAlpha *= p1; txt(ctx, '¿Mide lo que', 290, 900, { size: 30, font: 'M800', color: '#FFFFFF' }); txt(ctx, 'debe medir?', 290, 940, { size: 30, font: 'M800', color: '#FFFFFF' }); ctx.restore(); }
      if (p2 > 0) { ctx.save(); ctx.globalAlpha *= p2; txt(ctx, '¿Mide de forma', 790, 900, { size: 30, font: 'M800', color: '#FFFFFF' }); txt(ctx, 'consistente?', 790, 940, { size: 30, font: 'M800', color: '#FFFFFF' }); ctx.restore(); }
      distinto(ctx, 540, 640, 70, prog(t, m.diferentes - 0.1, 0.35), EX.goldBright);
      chip(ctx, 540, 1080, 'Procedimientos diferentes', { size: 30, h: 74, icon: 'flow', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.procedimientos - 0.1) });
    },
    temblor: (M) => M[0].prueba - 0.02,
    buho: (M, T, S) => [[-1, 'curioso'], [M[0].prueba - 0.05, 'sorprendido'], [S[1].speechStart - 0.1, 'pensativo'], [T.qEnd - 0.25, 'curioso'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].claridad - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'serio'], [M[3].procedimientos - 0.1, 'confiado'], [T.end + 0.3, 'birrete']],
    sfx(cue, M) {
      cue(0.22, 'paper', { gain: 0.3 });
      cue(M[0].prueba - 0.06, 'impact', { gain: 0.48 });
      cue(M[0].prueba + 0.05, 'success_small', { gain: 0.26 });
      cue(M[0].metodologico - 0.15, 'pop', { gain: 0.26 });
      cue(M[2].juicio - 0.1, 'pop', { gain: 0.24, pan: -0.4 });
      cue(M[2].especialistas - 0.1, 'scan', { gain: 0.2 });
      [M[2].claridad, M[2].pertinencia, M[2].coherencia].forEach((tt, i) => cue(tt, 'success_small', { gain: 0.24, pitch: 1 + i * 0.08, pan: 0.35 }));
      cue(M[3].validez - 0.08, 'impact', { gain: 0.36, pan: -0.3 });
      cue(M[3].confiabilidad - 0.08, 'impact', { gain: 0.36, pan: 0.3 });
      cue(M[3].procedimientos - 0.1, 'pop', { gain: 0.24 });
    },
  },

  // ============================================================ 8 · ¿Qué significan los resultados?
  8: {
    salida: 'group-cea_jurado-08_resultados',
    patron: 'grid',
    tema: 'RESULTADOS', temaIcono: 'chart',
    titulo: '¡*INTERPRÉTALOS*!',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      const tq = m.interpretarlos - 0.1;
      const out = E.inCubic(clamp((t - tq) / 0.35));
      ctx.save();
      ctx.globalAlpha *= 1 - out;
      graficoBarras(ctx, 540, y, 760, 560, { k: sp(t, 0.22, 2.6, 0.6) * lerp(1, 0.5, out), values: [35, 60, 45, 80], labels: ['2022', '2023', '2024', '2025'], p: prog(t, 0.4, 0.9), hl: t > m.graficos - 0.05 ? 3 : -1, hlP: clamp((t - m.graficos) / 0.3) });
      ctx.restore();
      const kq = sp(t, tq + 0.12, 2.4, 0.5);
      questionMark(ctx, 540, y, 620, { gold: true, scale: kq, rot: 0.06 * Math.sin(t * 2.4) });
      burstRings(ctx, t, tq + 0.15, 540, y, { color: EX.goldLight, n: 2, maxR: 420, lw: 6 });
    },
    marco: 'monitor', marcoOpts: { titulo: 'Defensa de resultados' }, clavesPregunta: ['significan', 'resultados'],
    claves: ['70 %', 'alto', 'satisfacción', 'favorable'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 16;
      const h = Math.min(430, z.y1 - z.y0 - 10);
      graficoBarras(ctx, 320, y, 520, h, { k: sp(t, A.T.card + 0.15, 2.6, 0.6), values: [10, 20, 70], labels: ['Bajo', 'Medio', 'Alto'], title: 'Nivel de satisfacción', p: prog(t, A.T.card + 0.4, 0.8), hl: 2, hlP: clamp((t - m.setenta) / 0.3) });
      sparkBurst(ctx, t, m.setenta, 460, y - 60, { n: 10, dist: 220, color: EX.goldBright, seed: 9, size: 14, dur: 0.6 });
      etiqueta(ctx, 320, z.y0 + 4, 'DATO ILUSTRATIVO', { k: sp(t, m.setenta + 0.2) });
      chip(ctx, 612, y - 90, 'Satisfacción alta', { size: 27, h: 72, icon: 'people', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k: sp(t, m.satisfaccion - 0.1), align: 'left' });
      chip(ctx, 612, y + 30, 'Tendencia favorable', { size: 27, h: 72, icon: 'trend', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.tendencia - 0.1), align: 'left' });
    },
    consejo(ctx, t, A) {
      const m = A.M[3], y = 640;
      concepto(ctx, 270, y, { w: 380, h: 330, icon: 'chart', label: 'Resultados', sub: 'reales', k: sp(t, m.utiliza - 0.1, 2.8, 0.55), lit: clamp((t - m.reales) / 0.3) });
      link(ctx, 470, y, 610, y, clamp((t - m.significan + 0.05) / 0.35), { color: EX.goldBright, lw: 9, head: 24 });
      concepto(ctx, 810, y, { w: 380, h: 330, icon: 'flag', label: 'Conclusión', k: sp(t, m.significan - 0.1, 2.8, 0.55), lit: clamp((t - m.significan) / 0.3) });
      chip(ctx, 540, 960, 'En relación con tus objetivos', { size: 32, h: 80, icon: 'target', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.objetivos - 0.12) });
    },
    buho: (M, T, S) => [[-1, 'serio'], [M[0].interpretarlos - 0.1, 'confundido'], [S[1].speechStart - 0.1, 'curioso'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].setenta - 0.05, 'emocionado'], [M[2].lo - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].objetivos - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M, T) {
      cue(0.22, 'pop', { gain: 0.26 });
      cue(0.45, 'swoosh_up', { gain: 0.22 });
      cue(M[0].graficos - 0.05, 'pop', { gain: 0.24 });
      cue(M[0].interpretarlos - 0.1, 'boing', { gain: 0.3 });
      cue(T.card + 0.4, 'swoosh_up', { gain: 0.2 });
      cue(M[2].setenta, 'pop_big', { gain: 0.3 });
      cue(M[2].satisfaccion - 0.1, 'pop', { gain: 0.24, pan: 0.4 });
      cue(M[2].tendencia - 0.1, 'pop', { gain: 0.24, pan: 0.4 });
      cue(M[3].utiliza - 0.1, 'pop', { gain: 0.26, pan: -0.4 });
      cue(M[3].significan - 0.1, 'pop_big', { gain: 0.28, pan: 0.4 });
      cue(M[3].objetivos - 0.12, 'success_small', { gain: 0.26 });
    },
  },

  // ============================================================ 9 · ¿Cuáles fueron las limitaciones?
  9: {
    salida: 'group-cea_jurado-09_limitaciones',
    patron: 'checks',
    tema: 'LIMITACIONES', temaIcono: 'warning',
    titulo: '¿*SIN* LIMITACIONES?',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 60;
      const tb = m.limitaciones - 0.05;           // choca con el obstáculo
      // camino
      ctx.save();
      rr(ctx, -20, y + 40, 1120, 150, 30);
      ctx.fillStyle = 'rgba(4,22,49,0.75)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.setLineDash([46, 34]);
      ctx.lineDashOffset = t < tb ? t * 160 : tb * 160;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-20, y + 115); ctx.lineTo(1100, y + 115); ctx.stroke();
      ctx.restore();
      const run = clamp((t - 0.3) / (tb - 0.3));
      const bump = t > tb ? Math.sin(clamp((t - tb) / 0.35) * Math.PI) * -40 : 0;
      const x = lerp(140, 610, E.inOutQuad(run)) + bump;
      tesis(ctx, x, y - 20 + Math.abs(Math.sin(t * 9)) * (t < tb ? -10 : 0), 190, 250, { k: sp(t, 0.2, 2.8, 0.55), rot: t > tb ? -0.12 * Math.exp(-(t - tb) * 2) : 0.04 });
      barrera(ctx, 820, y + 30, 300, sp(t, tb - 0.25, 3, 0.5));
      const kw = sp(t, m.contra - 0.15, 3, 0.5);
      if (kw > 0.001) { ctx.save(); ctx.translate(820, y - 200); ctx.scale(kw, kw); badge(ctx, 'warning', 0, 0, 70, { fill: EX.red }); ctx.restore(); }
      chip(ctx, 300, y - 230, 'Mi investigación', { size: 28, h: 68, icon: 'article', bg: '#FFFFFF', fg: EX.ink, iconColor: EX.navyDark, k: sp(t, 0.5) * (1 - clamp((t - tb) / 0.3)) });
    },
    marco: 'jurado', clavesPregunta: ['limitaciones'],
    claves: ['limitaciones', 'acceso', 'horarios', 'coordinados'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 40;
      const lim = [[0, 0], [2, 1], [4, 0], [1, 2], [3, 2]], ok = [[1, 0], [3, 0], [0, 1], [2, 2], [4, 1]];
      const tsol = m.organice - 0.1;
      const h = Math.min(400, z.y1 - z.y0 - 90);
      calendario(ctx, 540, y, 860, h, { k: sp(t, A.T.card + 0.15, 2.6, 0.6), cells: (i, j) => {
        const li = lim.findIndex(([a, b]) => a === i && b === j);
        if (li >= 0) {
          const kin = clamp((t - m.horarios + 0.1 - li * 0.08) / 0.25), kout = clamp((t - tsol - li * 0.06) / 0.3);
          return kin > 0 && kout < 1 ? { k: kin * (1 - kout), color: EX.red, x: true } : null;
        }
        const oi = ok.findIndex(([a, b]) => a === i && b === j);
        if (oi >= 0) return { k: clamp((t - tsol - 0.2 - oi * 0.12) / 0.3), color: EX.green, check: true };
        return null;
      } });
      const sol = t > m.coordinados - 0.1;
      const kc = sol ? sp(t, m.coordinados - 0.1) : sp(t, m.acceso - 0.1);
      chip(ctx, 540, z.y0 + 34, sol ? 'Solución: horarios coordinados' : 'Limitación: acceso a participantes', { size: 28, h: 70, icon: sol ? 'calendar' : 'warning', bg: sol ? EX.green : '#FFFFFF', fg: sol ? '#FFFFFF' : EX.ink, iconBg: sol ? '#FFFFFF' : EX.red, iconColor: sol ? EX.green : '#FFFFFF', k: kc });
    },
    consejo(ctx, t, A) {
      const m = A.M[3];
      pila(ctx, t, A, [
        { text: 'LIMITACIÓN', icon: 'warning', t: m.limitacion, sub: 'real' },
        { text: 'SOLUCIÓN', icon: 'bulb', t: m.afrontaste, sub: 'cómo la afrontaste' },
      ], { size: 92, gap: 300, y: 720 });
      link(ctx, 540, 676, 540, 768, clamp((t - m.explica + 0.1) / 0.3), { color: EX.goldBright, lw: 8, head: 22 });
    },
    temblor: (M) => M[0].limitaciones - 0.03,
    buho: (M, T, S) => [[-1, 'curioso'], [M[0].limitaciones - 0.05, 'preocupado'], [S[1].speechStart - 0.1, 'serio'], [T.qEnd - 0.25, 'pensativo'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].organice - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].afrontaste - 0.1, 'guino'], [T.end + 0.3, 'birrete']],
    sfx(cue, M, T) {
      cue(0.3, 'swoosh_up', { gain: 0.2 });
      cue(M[0].limitaciones - 0.3, 'pop', { gain: 0.24, pan: 0.4 });
      cue(M[0].limitaciones - 0.05, 'impact', { gain: 0.5 });
      cue(M[0].contra - 0.15, 'boing', { gain: 0.24 });
      cue(T.card + 0.15, 'paper', { gain: 0.24 });
      cue(M[2].horarios - 0.1, 'ticks', { dur: 0.5, gain: 0.18 });
      cue(M[2].organice - 0.1, 'swipe', { gain: 0.26 });
      cue(M[2].coordinados - 0.1, 'success', { gain: 0.26 });
      cue(M[3].limitacion - 0.06, 'shimmer', { gain: 0.22 });
      cue(M[3].afrontaste - 0.06, 'shimmer', { gain: 0.24, pitch: 1.12 });
    },
  },

  // ============================================================ 10 · ¿Qué mejorarías si volvieras a realizarla?
  10: {
    salida: 'group-cea_jurado-10_que-mejorarias',
    patron: 'hex',
    tema: 'AUTOEVALUACIÓN', temaIcono: 'eye',
    titulo: 'RECONOCE TUS *ERRORES*',
    gancho(ctx, t, A) {
      const m = A.M[0], y = mid(A.zona) + 10;
      const tr = m.reconocer - 0.1;
      const pr = E.inOutCubic(clamp((t - tr) / 0.7));       // rebobina
      const x = lerp(460, 330, pr);
      for (let g = 3; g >= 1; g--) {                         // estela del rebobinado
        if (pr <= 0 || pr >= 1) break;
        tesis(ctx, x + g * 40, y, 380, 500, { k: 1, rot: -pr * TAU + g * 0.25, alpha: 0.12 });
      }
      tesis(ctx, x, y, 380, 500, { k: sp(t, 0.22, 2.6, 0.6), rot: -pr * TAU + 0.04, done: clamp((t - 0.7) / 0.35) * (1 - pr) });
      rebobinar(ctx, 540, y - 330, 62, sp(t, tr - 0.05) * (1 - clamp((t - tr - 1.0) / 0.3)));
      const km = sp(t, m.errores - 0.1, 2.6, 0.55);
      concepto(ctx, 800, y + 140, { w: 360, h: 300, icon: 'trend', label: 'Mejora', sub: 'oportunidad', k: km, lit: clamp((t - m.errores) / 0.3) });
      sparkBurst(ctx, t, m.errores, 800, y + 140, { n: 12, dist: 300, color: EX.goldBright, seed: 3, size: 16, dur: 0.8 });
    },
    marco: 'panel', marcoOpts: { marino: true }, clavesPregunta: ['mejorarías'],
    claves: ['planificación', 'organizar', 'analizar'],
    respuesta(ctx, t, A) {
      const m = A.M[2], z = A.zona, y = mid(z) + 40;
      const h = Math.min(380, z.y1 - z.y0 - 90), w = 900;
      const k = sp(t, A.T.card + 0.15, 2.6, 0.6);
      chip(ctx, 540, z.y0 + 34, 'Planificación del tiempo', { size: 28, h: 70, icon: 'calendar', bg: oro(ctx), fg: EX.navyDark, iconBg: EX.navyDark, iconColor: EX.goldBright, k: sp(t, m.planificacion - 0.1) });
      ctx.save();
      if (popAt(ctx, 540, y, k, 0.7)) {
        box(ctx, 540, y, w, h, { r: 26, shadow: 0.45 });
        const tasks = [['Recolección', 0.0, 0.42, [0.35, 0.3]], ['Análisis', 0.42, 0.28, [-0.25, 0.2]], ['Redacción', 0.7, 0.26, [-0.4, 0.15]]];
        const po = E.inOutCubic(clamp((t - m.planificacion) / 0.8));      // se ordenan
        const pa = E.inOutCubic(clamp((t - m.analizar + 0.1) / 0.6));     // más tiempo para analizar
        const pg = clamp((t - m.organizar) / 0.4);
        const L = 540 - w / 2 + 250, Wd = w - 290, rowH = (h - 70) / 3;
        tasks.forEach(([lb, s0, d0, [dx, dd]], i) => {
          const yy = y - h / 2 + 50 + rowH * (i + 0.5);
          txt(ctx, lb, 540 - w / 2 + 34, yy + 10, { size: 26, font: 'M800', color: EX.ink, align: 'left' });
          const s = lerp(s0 + dx, s0, po) + (i === 2 ? pa * 0.06 : 0);
          let d = lerp(d0 + dd, d0, po);
          if (i === 1) d += pa * 0.1;
          if (i === 2) d -= pa * 0.06;
          const bx = L + clamp(s, -0.05, 1) * Wd, bw = d * Wd;
          rr(ctx, bx, yy - rowH * 0.28, bw, rowH * 0.56, 12);
          ctx.fillStyle = po < 0.5 ? EX.red : i === 1 && pa > 0 ? gold(ctx, bx, 0, bx + bw, 0) : EX.navyLight;
          ctx.fill();
          if (pg > 0 && po >= 1) checkStroke(ctx, bx + bw - 26, yy, 24, pg, '#FFFFFF', 5);
        });
        ctx.strokeStyle = EX.line;
        ctx.lineWidth = 2;
        for (let i = 0; i <= 4; i++) { const gx = L + (Wd * i) / 4; ctx.beginPath(); ctx.moveTo(gx, y - h / 2 + 40); ctx.lineTo(gx, y + h / 2 - 20); ctx.stroke(); }
        if (pa > 0.3) txt(ctx, '+ tiempo', L + Wd * 0.62, y - h / 2 + 50 + rowH * 1.5 - rowH * 0.34, { size: 22, font: 'M800', color: rgba(EX.goldDeep, clamp(pa * 2 - 0.6)), align: 'left' });
      }
      ctx.restore();
    },
    consejo(ctx, t, A) {
      const m = A.M[3];
      pila(ctx, t, A, [
        { text: 'REFLEXIÓN', icon: 'eye', t: m.sinceridad, sub: 'con sinceridad' },
        { text: 'MEJORA', icon: 'trend', t: m.aprendiste, sub: 'lo que aprendiste' },
      ], { size: 100, gap: 300, y: 720 });
    },
    buho: (M, T, S) => [[-1, 'curioso'], [M[0].reconocer - 0.1, 'sorprendido'], [M[0].errores - 0.1, 'riendo'], [S[1].speechStart - 0.1, 'pensativo'], [T.qEnd - 0.25, 'curioso'],
      [S[2].speechStart - 0.05, 'idea'], [M[2].organizar - 0.1, 'feliz'], [S[3].speechStart - 0.05, 'confiado'], [M[3].aprendiste - 0.1, 'emocionado'], [T.end + 0.3, 'birrete']],
    sfx(cue, M, T) {
      cue(0.22, 'pop', { gain: 0.26 });
      cue(0.7, 'success_small', { gain: 0.24 });
      cue(M[0].reconocer - 0.1, 'swoosh_up', { gain: 0.32 });
      cue(M[0].errores - 0.1, 'pop_big', { gain: 0.3, pan: 0.4 });
      cue(T.card + 0.15, 'paper', { gain: 0.22 });
      cue(M[2].planificacion - 0.1, 'swipe', { gain: 0.26 });
      cue(M[2].organizar, 'success_small', { gain: 0.24 });
      cue(M[2].analizar - 0.1, 'swoosh_up', { gain: 0.2 });
      cue(M[3].sinceridad - 0.06, 'shimmer', { gain: 0.22 });
      cue(M[3].aprendiste - 0.06, 'shimmer', { gain: 0.24, pitch: 1.12 });
    },
  },
};
