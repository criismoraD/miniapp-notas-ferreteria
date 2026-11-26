// Papeles escritos a mano: el cuaderno de ventas (problema) y la lista del
// cliente (que la IA lee). Dibujados en coordenadas locales centradas.
import { C } from './assets.mjs';
import { clamp, E, prog, rgba, TAU } from './core.mjs';
import { rr, applyShadow } from './draw.mjs';

const INK = '#2B3A67';
const RED = '#D2453A';

/** Lápiz vectorial; (x, y) = punta. */
export function pencil(ctx, x, y, rot = -0.6, s = 1, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.save();
  applyShadow(ctx, { color: 'rgba(40,25,15,0.25)', blur: 14, x: 8, y: 10 });
  ctx.fillStyle = '#E8B54A';
  ctx.fillRect(34, -11, 230, 22);
  ctx.restore();
  ctx.fillStyle = '#F1C866';
  ctx.fillRect(34, -11, 230, 7);
  ctx.fillStyle = '#C99632';
  ctx.fillRect(34, 5, 230, 6);
  ctx.fillStyle = '#B8B8B8';
  ctx.fillRect(262, -11, 22, 22);
  ctx.fillStyle = '#E58A8A';
  rr(ctx, 282, -11, 34, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#F3D9B8';
  ctx.beginPath();
  ctx.moveTo(34, -11); ctx.lineTo(34, 11); ctx.lineTo(0, 0); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3A3A3A';
  ctx.beginPath();
  ctx.moveTo(11, -3.7); ctx.lineTo(11, 3.7); ctx.lineTo(0, 0); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function handLine(ctx, str, x, y, p, { font = 'CV500', size = 50, color = INK } = {}) {
  if (p <= 0) return null;
  ctx.save();
  ctx.font = `${size}px ${font}`;
  const w = ctx.measureText(str).width;
  ctx.beginPath();
  ctx.rect(x - 10, y - size * 1.1, (w + 20) * p, size * 1.6);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
  return { w, head: x + w * p };
}

/** Trazo a mano alzada (línea temblorosa) con progreso. */
function scribbleLine(ctx, x0, y0, x1, y1, p, color, lw, seed = 1) {
  if (p <= 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const n = 24;
  for (let i = 0; i <= n * p; i++) {
    const k = i / n;
    const x = x0 + (x1 - x0) * k;
    const y = y0 + (y1 - y0) * k + Math.sin(k * 9 + seed) * 3;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Cuaderno de ventas. o.t tiempo, o.lines [{text, t0, dur}], o.total {t0,dur},
 * o.strike {t0,dur}, o.circle {t0,dur}. Devuelve la posición de la punta del lápiz.
 */
export function notebook(ctx, o) {
  const { t, w = 640, h = 780 } = o;
  const x0 = -w / 2, y0 = -h / 2;
  // hojas inferiores desfasadas (grosor del cuaderno)
  ctx.save();
  applyShadow(ctx, { color: 'rgba(60,35,20,0.28)', blur: 50, y: 26 });
  rr(ctx, x0 + 10, y0 + 12, w, h, 16);
  ctx.fillStyle = '#E9DFD0';
  ctx.fill();
  ctx.restore();
  rr(ctx, x0 + 5, y0 + 6, w, h, 16);
  ctx.fillStyle = '#F4EDE1';
  ctx.fill();
  rr(ctx, x0, y0, w, h, 16);
  ctx.fillStyle = '#FFFDF6';
  ctx.fill();
  // renglones y margen
  ctx.strokeStyle = '#CFDDEB';
  ctx.lineWidth = 2;
  for (let y = y0 + 150; y < y0 + h - 30; y += 70) {
    ctx.beginPath(); ctx.moveTo(x0 + 16, y + 18); ctx.lineTo(x0 + w - 16, y + 18); ctx.stroke();
  }
  ctx.strokeStyle = '#EBA7A0';
  ctx.beginPath(); ctx.moveTo(x0 + 92, y0 + 70); ctx.lineTo(x0 + 92, y0 + h - 16); ctx.stroke();
  // espiral
  for (let i = 0; i < 11; i++) {
    const x = x0 + 54 + (i * (w - 108)) / 10;
    ctx.fillStyle = '#E3D9CB';
    ctx.beginPath(); ctx.arc(x, y0 + 30, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6F655E';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(x, y0 + 16, 8, 24, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  }
  // título
  handLine(ctx, o.title || 'Ventas · sábado', x0 + 110, y0 + 118, 1, { font: 'CV700', size: 56 });
  let tip = null;
  (o.lines || []).forEach((ln, i) => {
    const p = prog(t, ln.t0, ln.dur);
    const r = handLine(ctx, ln.text, x0 + 110, y0 + 222 + i * 70, p, { size: 50 });
    if (p > 0 && p < 1 && r) tip = { x: r.head, y: y0 + 212 + i * 70 };
  });
  // línea de suma
  const ty = y0 + 222 + 4 * 70 + 12;
  if (o.total) {
    const p0 = prog(t, o.total.t0 - 0.2, 0.2);
    scribbleLine(ctx, x0 + 330, ty - 52, x0 + w - 60, ty - 54, p0, INK, 4, 2);
    const p = prog(t, o.total.t0, o.total.dur);
    const r = handLine(ctx, o.total.text || 'Total:  170.50', x0 + 110, ty + 18, p, { font: 'CV700', size: 58 });
    if (p > 0 && p < 1 && r) tip = { x: r.head, y: ty + 6 };
  }
  if (o.strike) {
    const p = E.outQuad(prog(t, o.strike.t0, o.strike.dur));
    scribbleLine(ctx, x0 + 268, ty + 2, x0 + 450, ty - 4, p, RED, 7, 4);
    scribbleLine(ctx, x0 + 272, ty + 14, x0 + 446, ty + 8, clamp(p * 1.4 - 0.4), RED, 7, 6);
    if (p > 0 && p < 1) tip = { x: x0 + 268 + 182 * p, y: ty };
  }
  if (o.circle) {
    const p = E.inOutQuad(prog(t, o.circle.t0, o.circle.dur));
    if (p > 0) {
      ctx.save();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const n = 60;
      for (let i = 0; i <= n * p * 1.15; i++) {
        const a = -Math.PI * 0.9 + (i / n) * TAU;
        const rx = 250 + Math.sin(i * 0.4) * 6, ry = 62;
        const x = x0 + 290 + Math.cos(a) * rx;
        const y = ty - 2 + Math.sin(a) * ry + i * 0.25;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  return tip;
}

export const LIST_ITEMS = ['2 tubos PVC ½"', '1 llave inglesa', '1 foco LED 12 W', '1 pintura blanca 1 gal'];

/**
 * Lista del cliente escrita a mano. o.hl [p0..p3] resaltado por línea,
 * o.scan (0..1 posición de la línea de escaneo) o null.
 */
export function noteList(ctx, o = {}) {
  const w = 600, h = 740;
  const x0 = -w / 2, y0 = -h / 2;
  ctx.save();
  if (o.shadow !== false) applyShadow(ctx, { color: 'rgba(20,10,5,0.35)', blur: 46, y: 24 });
  ctx.beginPath();
  ctx.moveTo(x0, y0 + 10);
  // borde superior rasgado
  for (let i = 0; i <= 24; i++) ctx.lineTo(x0 + (i * w) / 24, y0 + (i % 2 ? 0 : 12));
  ctx.lineTo(x0 + w, y0 + h);
  ctx.lineTo(x0, y0 + h);
  ctx.closePath();
  ctx.fillStyle = '#FFFEF7';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#D9E3EE';
  ctx.lineWidth = 2;
  for (let y = y0 + 150; y < y0 + h - 20; y += 105) {
    ctx.beginPath(); ctx.moveTo(x0 + 24, y + 26); ctx.lineTo(x0 + w - 24, y + 26); ctx.stroke();
  }
  // cinta adhesiva
  ctx.save();
  ctx.translate(0, y0 + 8);
  ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(240,169,135,0.75)';
  ctx.fillRect(-110, -28, 220, 56);
  ctx.restore();
  handLine(ctx, o.title || 'Pedido · Sra. Rosa', x0 + 56, y0 + 124, 1, { font: 'CV700', size: 58 });
  (o.items || LIST_ITEMS).forEach((s, i) => {
    const by = y0 + 236 + i * 105;
    const hp = (o.hl || [])[i] || 0;
    if (hp > 0) {
      ctx.save();
      ctx.font = '54px CV500';
      const tw = ctx.measureText(s).width;
      const k = E.outBack(clamp(hp), 1.6);
      ctx.translate(x0 + 44 + (tw + 28) / 2, by - 17);
      ctx.scale(k, k);
      rr(ctx, -(tw + 28) / 2, -40, tw + 28, 80, 16);
      ctx.fillStyle = rgba(C.peach, 0.28 * clamp(hp));
      ctx.fill();
      ctx.strokeStyle = rgba(C.terra, clamp(hp));
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
    handLine(ctx, s, x0 + 58, by, 1, { size: 54 });
  });
  if (o.scan != null && o.scan > 0 && o.scan < 1) {
    const sy = y0 + 40 + (h - 60) * o.scan;
    const g = ctx.createLinearGradient(0, sy - 120, 0, sy);
    g.addColorStop(0, rgba(C.peach, 0));
    g.addColorStop(1, rgba(C.peach, 0.45));
    ctx.fillStyle = g;
    ctx.fillRect(x0, sy - 120, w, 120);
    ctx.save();
    ctx.shadowColor = C.peach;
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#FFE9DC';
    ctx.fillRect(x0 - 10, sy - 4, w + 20, 8);
    ctx.restore();
  }
}

/** Línea base (y local) del ítem i de la lista; útil para sincronizar el escaneo. */
export const listItemY = (i) => -370 + 236 + i * 105;
