// Glifos académicos de línea (blanco + dorado) y piezas reutilizables para los videos de GROUP CEA:
// libros, artículos, birrete, lupa, comillas, foco, mapa conceptual, escudo, gráfico, flechas animadas,
// hojas de papel, píldoras y sellos.
import { clamp, E, lerp, TAU } from '../core.mjs';
import { rr } from '../draw.mjs';
import { CEA, goldGrad } from './brand.mjs';

const WHITE = '#FFFFFF';

function lineStyle(ctx, s, color = WHITE) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.075);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

// ------------------------------------------------------------------ íconos (centrados en 0,0; tamaño s)
export const ICONS = {
  book(ctx, s) {
    lineStyle(ctx, s);
    rr(ctx, -s * 0.3, -s * 0.38, s * 0.6, s * 0.76, s * 0.06); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.38); ctx.lineTo(-s * 0.18, s * 0.38); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.1, 0, s * 0.25, 0);
    rr(ctx, -s * 0.07, -s * 0.2, s * 0.28, s * 0.07, s * 0.035); ctx.fill();
    rr(ctx, -s * 0.07, -s * 0.07, s * 0.2, s * 0.06, s * 0.03); ctx.fill();
  },
  openBook(ctx, s) {
    lineStyle(ctx, s);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.22);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.34, -s * 0.42, -s * 0.26);
    ctx.lineTo(-s * 0.42, s * 0.26);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.18, 0, s * 0.3);
    ctx.quadraticCurveTo(s * 0.2, s * 0.18, s * 0.42, s * 0.26);
    ctx.lineTo(s * 0.42, -s * 0.26);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.34, 0, -s * 0.22);
    ctx.lineTo(0, s * 0.3);
    ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    ctx.lineWidth = Math.max(2, s * 0.05);
    for (const k of [-0.1, 0.02]) {
      ctx.beginPath(); ctx.moveTo(-s * 0.32, s * k); ctx.quadraticCurveTo(-s * 0.18, s * (k - 0.06), -s * 0.08, s * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.08, s * k); ctx.quadraticCurveTo(s * 0.18, s * (k - 0.06), s * 0.32, s * k); ctx.stroke();
    }
  },
  article(ctx, s) {
    lineStyle(ctx, s);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.4); ctx.lineTo(s * 0.14, -s * 0.4); ctx.lineTo(s * 0.3, -s * 0.24);
    ctx.lineTo(s * 0.3, s * 0.4); ctx.lineTo(-s * 0.3, s * 0.4); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.14, -s * 0.4); ctx.lineTo(s * 0.14, -s * 0.24); ctx.lineTo(s * 0.3, -s * 0.24); ctx.stroke();
    ctx.lineWidth = Math.max(2, s * 0.055);
    for (const [y, w] of [[-0.18, 0.3], [-0.04, 0.42], [0.1, 0.42], [0.24, 0.28]]) {
      ctx.beginPath(); ctx.moveTo(-s * 0.18, s * y); ctx.lineTo(-s * 0.18 + s * w, s * y); ctx.stroke();
    }
    ctx.fillStyle = goldGrad(ctx, -s * 0.2, 0, s * 0.1, 0);
    rr(ctx, -s * 0.2, -s * 0.31, s * 0.22, s * 0.07, s * 0.03); ctx.fill();
  },
  chart(ctx, s) {
    lineStyle(ctx, s);
    rr(ctx, -s * 0.32, -s * 0.4, s * 0.64, s * 0.8, s * 0.06); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.2, 0, s * 0.2, 0);
    [[-0.18, 0.12], [-0.04, 0.24], [0.1, 0.34]].forEach(([x, h]) => { rr(ctx, s * x, s * (0.26 - h), s * 0.09, s * h, s * 0.02); ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.22); ctx.lineTo(s * 0.2, -s * 0.22); ctx.stroke();
  },
  cap(ctx, s) {
    lineStyle(ctx, s);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.3); ctx.lineTo(s * 0.46, -s * 0.1); ctx.lineTo(0, s * 0.1); ctx.lineTo(-s * 0.46, -s * 0.1); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.26, 0); ctx.lineTo(-s * 0.26, s * 0.22); ctx.quadraticCurveTo(0, s * 0.36, s * 0.26, s * 0.22); ctx.lineTo(s * 0.26, 0); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.08); ctx.lineTo(s * 0.4, s * 0.22); ctx.stroke();
    ctx.fillStyle = CEA.goldLight;
    ctx.beginPath(); ctx.arc(s * 0.4, s * 0.26, s * 0.06, 0, TAU); ctx.fill();
  },
  search(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.lineWidth = Math.max(2.5, s * 0.1);
    ctx.beginPath(); ctx.arc(-s * 0.06, -s * 0.06, s * 0.26, 0, TAU); ctx.stroke();
    ctx.strokeStyle = color === WHITE ? CEA.goldLight : color;
    ctx.lineWidth = Math.max(3, s * 0.13);
    ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.14); ctx.lineTo(s * 0.36, s * 0.36); ctx.stroke();
  },
  quote(ctx, s) {
    ctx.save();
    ctx.fillStyle = goldGrad(ctx, -s * 0.4, 0, s * 0.4, 0);
    ctx.font = `${s * 1.25}px PF900`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('\u201C', 0, s * 0.3);
    ctx.restore();
  },
  bulb(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath();
    ctx.arc(0, -s * 0.1, s * 0.26, Math.PI * 0.8, Math.PI * 2.2);
    ctx.lineTo(s * 0.11, s * 0.2); ctx.lineTo(-s * 0.11, s * 0.2); ctx.closePath();
    ctx.fillStyle = 'rgba(241,203,110,0.3)';
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.1, s * 0.3); ctx.lineTo(s * 0.1, s * 0.3); ctx.stroke();
  },
  network(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    const pts = [[0, -s * 0.28], [-s * 0.3, s * 0.22], [s * 0.3, s * 0.22]];
    ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath(); ctx.stroke();
    for (const [x, y] of pts) {
      ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, TAU);
      ctx.fillStyle = color === WHITE ? CEA.goldLight : color;
      ctx.fill();
    }
  },
  shield(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.42); ctx.lineTo(s * 0.34, -s * 0.28); ctx.lineTo(s * 0.3, s * 0.08);
    ctx.quadraticCurveTo(s * 0.22, s * 0.32, 0, s * 0.44);
    ctx.quadraticCurveTo(-s * 0.22, s * 0.32, -s * 0.3, s * 0.08); ctx.lineTo(-s * 0.34, -s * 0.28); ctx.closePath();
    ctx.fillStyle = goldGrad(ctx, -s * 0.35, -s * 0.4, s * 0.35, s * 0.4);
    ctx.fill();
    ctx.strokeStyle = CEA.navyDeep;
    ctx.lineWidth = s * 0.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.0); ctx.lineTo(-s * 0.03, s * 0.12); ctx.lineTo(s * 0.17, -s * 0.12); ctx.stroke();
  },
  copy(ctx, s, color = CEA.navy) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.18, -s * 0.38, s * 0.5, s * 0.6, s * 0.06); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, -s * 0.34, -s * 0.22, s * 0.5, s * 0.6, s * 0.06); ctx.fill(); ctx.stroke();
  },
  // ---- video 2 · elegir el tema
  briefcase(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.4, -s * 0.2, s * 0.8, s * 0.52, s * 0.07); ctx.stroke();
    rr(ctx, -s * 0.14, -s * 0.34, s * 0.28, s * 0.14, s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.02); ctx.lineTo(s * 0.4, s * 0.02); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.08, 0, s * 0.08, 0);
    rr(ctx, -s * 0.08, -s * 0.03, s * 0.16, s * 0.12, s * 0.03); ctx.fill();
  },
  building(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.26, -s * 0.4, s * 0.52, s * 0.8, s * 0.04); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.4); ctx.lineTo(s * 0.42, s * 0.4); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.2, 0, s * 0.2, 0);
    for (const y of [-0.26, -0.1, 0.06]) for (const x of [-0.15, 0.04]) { rr(ctx, s * x, s * y, s * 0.11, s * 0.09, s * 0.02); ctx.fill(); }
    rr(ctx, -s * 0.07, s * 0.2, s * 0.14, s * 0.2, s * 0.02); ctx.stroke();
  },
  people(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.arc(-s * 0.16, -s * 0.16, s * 0.13, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.16, s * 0.34, s * 0.25, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.1, s * 0.11, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.2, s * 0.34, s * 0.21, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  },
  pin(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.1, s * 0.22, -s * 0.3, s * 0.06, -s * 0.3, -s * 0.12);
    ctx.arc(0, -s * 0.12, s * 0.3, Math.PI, 0);
    ctx.bezierCurveTo(s * 0.3, s * 0.06, s * 0.1, s * 0.22, 0, s * 0.42);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.1, 0, s * 0.1, 0);
    ctx.beginPath(); ctx.arc(0, -s * 0.12, s * 0.11, 0, TAU); ctx.fill();
  },
  calendar(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.36, -s * 0.3, s * 0.72, s * 0.66, s * 0.07); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.36, -s * 0.1); ctx.lineTo(s * 0.36, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.4); ctx.lineTo(-s * 0.18, -s * 0.22); ctx.moveTo(s * 0.18, -s * 0.4); ctx.lineTo(s * 0.18, -s * 0.22); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.2, 0, s * 0.2, 0);
    for (const [x, y] of [[-0.22, 0.02], [-0.05, 0.02], [0.12, 0.02], [-0.22, 0.17], [-0.05, 0.17]]) { rr(ctx, s * x, s * y, s * 0.1, s * 0.09, s * 0.02); ctx.fill(); }
  },
  database(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    const rx = s * 0.32, ry = s * 0.1;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.28, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-rx, -s * 0.28); ctx.lineTo(-rx, s * 0.28); ctx.ellipse(0, s * 0.28, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(rx, -s * 0.28); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    for (const y of [-0.08, 0.1]) { ctx.beginPath(); ctx.ellipse(0, s * y, rx, ry, 0, 0, Math.PI); ctx.stroke(); }
  },
  folder(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.32); ctx.lineTo(-s * 0.4, -s * 0.3); ctx.lineTo(-s * 0.12, -s * 0.3); ctx.lineTo(-s * 0.04, -s * 0.2);
    ctx.lineTo(s * 0.4, -s * 0.2); ctx.lineTo(s * 0.4, s * 0.32); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.3, 0, s * 0.3, 0);
    rr(ctx, -s * 0.3, -s * 0.08, s * 0.6, s * 0.07, s * 0.03); ctx.fill();
    ctx.globalAlpha *= 0.7;
    rr(ctx, -s * 0.3, s * 0.06, s * 0.42, s * 0.06, s * 0.03); ctx.fill();
  },
  lock(ctx, s, color = WHITE, open = 0) {
    lineStyle(ctx, s, color);
    ctx.save();
    ctx.translate(s * 0.2 * open, -s * 0.06 * open);
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.18, Math.PI, 0); ctx.lineTo(s * 0.18, s * 0.02); ctx.moveTo(-s * 0.18, -s * 0.08); ctx.lineTo(-s * 0.18, s * 0.02); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = goldGrad(ctx, -s * 0.3, 0, s * 0.3, 0);
    rr(ctx, -s * 0.3, s * 0.0, s * 0.6, s * 0.42, s * 0.07); ctx.fill();
    ctx.fillStyle = CEA.navyDeep;
    ctx.beginPath(); ctx.arc(0, s * 0.17, s * 0.06, 0, TAU); ctx.fill();
    rr(ctx, -s * 0.025, s * 0.18, s * 0.05, s * 0.12, s * 0.02); ctx.fill();
  },
  target(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, TAU); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.1, 0, s * 0.1, 0);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.09, 0, TAU); ctx.fill();
    ctx.strokeStyle = CEA.goldLight;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.34, -s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.24, -s * 0.4); ctx.lineTo(s * 0.34, -s * 0.34); ctx.lineTo(s * 0.4, -s * 0.24); ctx.stroke();
  },
  question(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath();
    rr(ctx, -s * 0.4, -s * 0.34, s * 0.8, s * 0.56, s * 0.14);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.18, s * 0.22); ctx.lineTo(-s * 0.26, s * 0.4); ctx.lineTo(-s * 0.02, s * 0.22); ctx.stroke();
    ctx.save();
    ctx.fillStyle = goldGrad(ctx, -s * 0.15, 0, s * 0.15, 0);
    ctx.font = `${s * 0.5}px M900`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, -s * 0.04);
    ctx.restore();
  },
  warning(ctx, s, color = CEA.red, mark = '#FFFFFF') {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.lineTo(s * 0.44, s * 0.36); ctx.lineTo(-s * 0.44, s * 0.36); ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = mark;
    rr(ctx, -s * 0.04, -s * 0.16, s * 0.08, s * 0.3, s * 0.04); ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.24, s * 0.05, 0, TAU); ctx.fill();
    ctx.restore();
  },
  // ---- video 3 · metodología
  mic(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.13, -s * 0.42, s * 0.26, s * 0.46, s * 0.13); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.24, 0.06 * Math.PI, 0.94 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.16); ctx.lineTo(0, s * 0.34); ctx.moveTo(-s * 0.16, s * 0.36); ctx.lineTo(s * 0.16, s * 0.36); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    ctx.lineWidth = Math.max(2, s * 0.045);
    for (const y of [-0.28, -0.19, -0.1]) { ctx.beginPath(); ctx.moveTo(-s * 0.055, s * y); ctx.lineTo(s * 0.055, s * y); ctx.stroke(); }
  },
  eye(ctx, s, color = WHITE, open = 1) {
    lineStyle(ctx, s, color);
    const h = s * 0.25 * Math.max(0.06, open);
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, 0);
    ctx.quadraticCurveTo(0, -h * 1.9, s * 0.42, 0);
    ctx.quadraticCurveTo(0, h * 1.9, -s * 0.42, 0);
    ctx.closePath();
    ctx.stroke();
    if (open > 0.15) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = goldGrad(ctx, -s * 0.17, 0, s * 0.17, 0);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.17, 0, TAU); ctx.fill();
      ctx.fillStyle = CEA.navyDeep;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.075, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(s * 0.05, -s * 0.05, s * 0.03, 0, TAU); ctx.fill();
      ctx.restore();
    }
  },
  bubble(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.4, -s * 0.32, s * 0.8, s * 0.5, s * 0.16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.16, s * 0.18); ctx.lineTo(-s * 0.26, s * 0.38); ctx.lineTo(s * 0.02, s * 0.18); ctx.stroke();
    ctx.fillStyle = CEA.goldLight;
    for (const x of [-0.17, 0, 0.17]) { ctx.beginPath(); ctx.arc(s * x, -s * 0.07, s * 0.05, 0, TAU); ctx.fill(); }
  },
  university(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.15); ctx.lineTo(0, -s * 0.4); ctx.lineTo(s * 0.42, -s * 0.15); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.36, s * 0.26); ctx.lineTo(s * 0.36, s * 0.26); ctx.moveTo(-s * 0.44, s * 0.37); ctx.lineTo(s * 0.44, s * 0.37); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    for (const x of [-0.26, -0.09, 0.09, 0.26]) { ctx.beginPath(); ctx.moveTo(s * x, -s * 0.05); ctx.lineTo(s * x, s * 0.17); ctx.stroke(); }
  },
  table(ctx, s, color = WHITE) {
    ctx.fillStyle = goldGrad(ctx, -s * 0.4, 0, s * 0.4, 0);
    rr(ctx, -s * 0.4, -s * 0.32, s * 0.8, s * 0.2, s * 0.06); ctx.fill();
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.4, -s * 0.32, s * 0.8, s * 0.64, s * 0.06); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.12); ctx.lineTo(s * 0.4, -s * 0.12);
    ctx.moveTo(-s * 0.4, s * 0.1); ctx.lineTo(s * 0.4, s * 0.1);
    ctx.moveTo(-s * 0.13, -s * 0.12); ctx.lineTo(-s * 0.13, s * 0.32);
    ctx.moveTo(s * 0.13, -s * 0.12); ctx.lineTo(s * 0.13, s * 0.32);
    ctx.stroke();
  },
  // ---- video 5 · sustentación
  slides(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.42, -s * 0.32, s * 0.84, s * 0.52, s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.lineTo(0, s * 0.32); ctx.moveTo(-s * 0.14, s * 0.42); ctx.lineTo(0, s * 0.32); ctx.lineTo(s * 0.14, s * 0.42); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.3, 0, s * 0.3, 0);
    for (const [x, h] of [[-0.25, 0.14], [-0.07, 0.26], [0.11, 0.19]]) { rr(ctx, s * x, s * (0.1 - h), s * 0.13, s * h, s * 0.02); ctx.fill(); }
  },
  stopwatch(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.arc(0, s * 0.07, s * 0.33, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.26); ctx.lineTo(0, -s * 0.36); ctx.moveTo(-s * 0.1, -s * 0.38); ctx.lineTo(s * 0.1, -s * 0.38); ctx.stroke();
    ctx.strokeStyle = CEA.goldLight;
    ctx.beginPath(); ctx.moveTo(0, s * 0.07); ctx.lineTo(s * 0.13, -s * 0.09); ctx.stroke();
  },
  flag(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.moveTo(-s * 0.26, s * 0.42); ctx.lineTo(-s * 0.26, -s * 0.4); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.26, 0, s * 0.34, 0);
    ctx.beginPath(); ctx.moveTo(-s * 0.23, -s * 0.38);
    ctx.quadraticCurveTo(0, -s * 0.48, s * 0.34, -s * 0.34); ctx.lineTo(s * 0.34, s * 0.02);
    ctx.quadraticCurveTo(0, s * 0.12, -s * 0.23, 0); ctx.closePath(); ctx.fill();
  },
  // ---- video 4 · analizar resultados
  clipboard(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.3, -s * 0.36, s * 0.6, s * 0.78, s * 0.06); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.14, 0, s * 0.14, 0);
    rr(ctx, -s * 0.14, -s * 0.44, s * 0.28, s * 0.14, s * 0.04); ctx.fill();
    ctx.lineWidth = Math.max(2, s * 0.05);
    for (const y of [-0.12, 0.06, 0.24]) {
      ctx.strokeStyle = CEA.goldLight;
      ctx.beginPath(); ctx.moveTo(-s * 0.2, s * y); ctx.lineTo(-s * 0.14, s * (y + 0.05)); ctx.lineTo(-s * 0.06, s * (y - 0.05)); ctx.stroke();
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(s * 0.02, s * y); ctx.lineTo(s * 0.2, s * y); ctx.stroke();
    }
  },
  flow(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.15, -s * 0.42, s * 0.3, s * 0.2, s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.22); ctx.lineTo(0, -s * 0.08); ctx.moveTo(-s * 0.26, s * 0.08); ctx.lineTo(-s * 0.26, -s * 0.08);
    ctx.lineTo(s * 0.26, -s * 0.08); ctx.lineTo(s * 0.26, s * 0.08); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.4, 0, s * 0.4, 0);
    rr(ctx, -s * 0.42, s * 0.1, s * 0.32, s * 0.22, s * 0.05); ctx.fill();
    rr(ctx, s * 0.1, s * 0.1, s * 0.32, s * 0.22, s * 0.05); ctx.fill();
  },
  xy(ctx, s, color = WHITE) {
    ctx.save();
    ctx.font = `${s * 0.52}px PF800i`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText('x', -s * 0.17, -s * 0.02);
    ctx.fillStyle = goldGrad(ctx, 0, -s * 0.2, s * 0.3, s * 0.2);
    ctx.fillText('y', s * 0.17, s * 0.02);
    ctx.restore();
  },
  calc(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    rr(ctx, -s * 0.28, -s * 0.4, s * 0.56, s * 0.8, s * 0.08); ctx.stroke();
    ctx.fillStyle = goldGrad(ctx, -s * 0.2, 0, s * 0.2, 0);
    rr(ctx, -s * 0.18, -s * 0.3, s * 0.36, s * 0.16, s * 0.03); ctx.fill();
    ctx.fillStyle = color;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.arc(s * (-0.13 + c * 0.13), s * (0.0 + r * 0.12), s * 0.035, 0, TAU); ctx.fill(); }
  },
  play(ctx, s, color = WHITE) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.24); ctx.lineTo(s * 0.26, 0); ctx.lineTo(-s * 0.16, s * 0.24); ctx.closePath(); ctx.fill();
    ctx.restore();
  },
  bell(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.3); ctx.lineTo(s * 0.42, s * 0.3); ctx.stroke();
    const f = (x) => s * 0.28 - Math.exp(-(x * x) / 0.05) * s * 0.56;
    ctx.fillStyle = 'rgba(241,203,110,0.55)';
    ctx.beginPath(); ctx.moveTo(s * 0.18, s * 0.28);
    for (let x = 0.18; x <= 0.42; x += 0.02) ctx.lineTo(s * x, f(x));
    ctx.lineTo(s * 0.42, s * 0.28); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    for (let x = -0.42; x <= 0.421; x += 0.02) { if (x === -0.42) ctx.moveTo(s * x, f(x)); else ctx.lineTo(s * x, f(x)); }
    ctx.stroke();
  },
  trend(ctx, s, color = WHITE) {
    lineStyle(ctx, s, color);
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.36); ctx.lineTo(s * 0.4, s * 0.36); ctx.stroke();
    ctx.strokeStyle = CEA.red;
    ctx.beginPath(); ctx.moveTo(-s * 0.34, s * 0.16); ctx.lineTo(-s * 0.1, -s * 0.02); ctx.lineTo(s * 0.06, s * 0.06); ctx.lineTo(s * 0.32, -s * 0.26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.28); ctx.lineTo(s * 0.33, -s * 0.27); ctx.lineTo(s * 0.32, -s * 0.12); ctx.stroke();
  },
};

/** Ícono dentro de una insignia circular azul con anillo dorado. */
export function iconBadge(ctx, name, x, y, r, { scale = 1, alpha = 1, rot = 0, fill = CEA.navyMid } = {}) {
  if (scale <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = r * 0.09;
  ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r);
  ctx.stroke();
  ICONS[name](ctx, r * 1.15);
  ctx.restore();
}

// ------------------------------------------------------------------ flechas animadas
/** Muestrea una curva cúbica [p0, c1, c2, p3]. */
function cubicPts(p0, c1, c2, p3, n = 40) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
    ]);
  }
  return out;
}

export function curve(p0, p3, bend = 0.25) {
  // control perpendicular para una curva suave entre dos puntos
  const dx = p3[0] - p0[0], dy = p3[1] - p0[1];
  const nx = -dy * bend, ny = dx * bend;
  const c1 = [p0[0] + dx * 0.3 + nx, p0[1] + dy * 0.3 + ny];
  const c2 = [p0[0] + dx * 0.7 + nx, p0[1] + dy * 0.7 + ny];
  const pts = cubicPts(p0, c1, c2, p3);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1] };
}

export function pointOn(cv, p) {
  const d = clamp(p) * cv.total;
  let i = 1;
  while (i < cv.len.length - 1 && cv.len[i] < d) i++;
  const k = (d - cv.len[i - 1]) / Math.max(1e-6, cv.len[i] - cv.len[i - 1]);
  const a = cv.pts[i - 1], b = cv.pts[i];
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
}

/** Flecha que se dibuja progresivamente (p 0..1) con punta. */
export function arrow(ctx, cv, p, { color = CEA.goldLight, lw = 7, head = 22, alpha = 1, dash = null } = {}) {
  if (p <= 0 || alpha <= 0.001) return;
  const d = clamp(p) * cv.total;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(cv.pts[0][0], cv.pts[0][1]);
  for (let i = 1; i < cv.pts.length; i++) {
    if (cv.len[i] <= d) ctx.lineTo(cv.pts[i][0], cv.pts[i][1]);
    else { const [x, y] = pointOn(cv, p); ctx.lineTo(x, y); break; }
  }
  ctx.stroke();
  ctx.setLineDash([]);
  if (p > 0.05) {
    const [x, y, a] = pointOn(cv, p);
    const hs = head * clamp(p * 3);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * hs * 0.6, y + Math.sin(a) * hs * 0.6);
    ctx.lineTo(x + Math.cos(a + 2.5) * hs, y + Math.sin(a + 2.5) * hs);
    ctx.lineTo(x + Math.cos(a - 2.5) * hs, y + Math.sin(a - 2.5) * hs);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ papel y tarjetas
/** Hoja de papel blanca con esquina doblada y renglones opcionales (centrada en x, y). */
export function paperSheet(ctx, x, y, w, h, { rot = 0, scale = 1, alpha = 1, lines = 0, fold = true, shadow = true } = {}) {
  if (alpha <= 0.001 || scale <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  const f = fold ? Math.min(w, h) * 0.12 : 0;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 10, -h / 2);
    ctx.lineTo(w / 2 - f, -h / 2);
    ctx.lineTo(w / 2, -h / 2 + f);
    ctx.lineTo(w / 2, h / 2 - 10);
    ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 10, h / 2);
    ctx.lineTo(-w / 2 + 10, h / 2);
    ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 10);
    ctx.lineTo(-w / 2, -h / 2 + 10);
    ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 10, -h / 2);
    ctx.closePath();
  };
  if (shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,6,20,0.45)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    path();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }
  path();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(1, '#F1F4F9');
  ctx.fillStyle = g;
  ctx.fill();
  if (lines > 0) {
    ctx.strokeStyle = 'rgba(42,91,170,0.13)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= lines; i++) {
      const ly = -h / 2 + (h * i) / (lines + 1);
      ctx.beginPath(); ctx.moveTo(-w / 2 + 26, ly); ctx.lineTo(w / 2 - 26, ly); ctx.stroke();
    }
  }
  if (fold) {
    ctx.fillStyle = '#D9E0EC';
    ctx.beginPath(); ctx.moveTo(w / 2 - f, -h / 2); ctx.lineTo(w / 2 - f, -h / 2 + f); ctx.lineTo(w / 2, -h / 2 + f); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Barras grises que simulan renglones de texto. */
export function textBars(ctx, x, y, widths, { h = 12, gap = 26, color = CEA.line } = {}) {
  ctx.fillStyle = color;
  widths.forEach((w, i) => { rr(ctx, x, y + i * gap, w, h, h / 2); ctx.fill(); });
}

/** Píldora con texto (y opcionalmente un ícono a la izquierda). Devuelve el ancho. */
export function pill(ctx, x, y, label, { size = 30, font = 'M700', bg = '#FFFFFF', fg = CEA.navy, icon = null, iconColor = null, scale = 1, alpha = 1, align = 'center', h = null, ls = 0, border = null } = {}) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  if (ls) ctx.letterSpacing = `${ls}px`;
  const tw = ctx.measureText(label).width;
  const ph = h || size * 2.1;
  const iw = icon ? ph * 0.72 : 0;
  const w = tw + size * 1.3 + iw;
  if (alpha > 0.001 && scale > 0.001) {
    ctx.globalAlpha *= alpha;
    const cx = align === 'center' ? x : align === 'left' ? x + w / 2 : x - w / 2;
    ctx.translate(cx, y);
    ctx.scale(scale, scale);
    ctx.shadowColor = 'rgba(0,6,20,0.3)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    rr(ctx, -w / 2, -ph / 2, w, ph, ph / 2);
    ctx.fillStyle = typeof bg === 'function' ? bg(ctx, -w / 2, w / 2) : bg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 3; ctx.stroke(); }
    if (icon) {
      ctx.save();
      ctx.translate(-w / 2 + size * 0.65 + iw * 0.45, 0);
      ICONS[icon](ctx, ph * 0.62, iconColor || fg);
      ctx.restore();
    }
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -w / 2 + size * 0.65 + iw, size * 0.06);
  }
  ctx.restore();
  return w;
}

/** Sello circular rojo de "prohibido" (⊘) o una X, dibujado progresivamente. */
export function stamp(ctx, x, y, r, p, { kind = 'x', color = CEA.red, lw = 22, alpha = 1 } = {}) {
  if (p <= 0 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  const k = 1 + 0.25 * (1 - E.outBack(clamp(p * 1.6)));
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 14;
  if (kind === 'ban') {
    const a = clamp(p * 1.5);
    ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * a); ctx.stroke();
    const b = clamp((p - 0.5) * 2);
    if (b > 0) {
      const d = r * Math.SQRT1_2;
      ctx.beginPath(); ctx.moveTo(-d, -d); ctx.lineTo(lerp(-d, d, b), lerp(-d, d, b)); ctx.stroke();
    }
  } else {
    const a = clamp(p * 2), b = clamp(p * 2 - 1);
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(lerp(-r, r, a), lerp(-r, r, a)); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(r, -r); ctx.lineTo(lerp(r, -r, b), lerp(-r, r, b)); ctx.stroke(); }
  }
  ctx.restore();
}

/** Signo de interrogación grande (Playfair) con sombra. */
export function questionMark(ctx, x, y, size, { color = '#FFFFFF', rot = 0, scale = 1, alpha = 1, gold = false } = {}) {
  if (scale <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = `${size}px PF900`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = gold ? goldGrad(ctx, -size * 0.3, -size * 0.4, size * 0.3, size * 0.4) : color;
  ctx.fillText('?', 0, size * 0.04);
  ctx.restore();
}
