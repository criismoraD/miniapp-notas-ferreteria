// Tipografía cinética: titulares que entran palabra por palabra con máscara.
import { C } from './assets.mjs';
import { clamp, E, prog } from './core.mjs';

/**
 * spec:
 *  text     'Registra ventas|*solo hablando*'  ('|' = salto, *x* = resaltado)
 *  x, y     posición de la primera línea (línea base); align 'center' | 'left'
 *  size, lh (interlineado en múltiplos del tamaño), font
 *  color, hl (color resaltado), marker (color del subrayado de resaltado)
 *  tIn, stagger, dur, tOut, outDur
 */
export function headline(ctx, spec, t) {
  const {
    text: src, x, y, size = 96, lh = 1.08, font = 'P800', color = C.ink, hl = C.terra,
    marker = null, align = 'center', tIn = 0, stagger = 0.06, dur = 0.55, tOut = null, outDur = 0.32, ls = -1.5,
    shadow = null,
  } = spec;
  if (t < tIn - 0.01) return;
  if (tOut != null && t > tOut + outDur + stagger * 12) return;
  const lines = src.split('|').map((l) => parseWords(l));
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.letterSpacing = `${ls}px`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const space = ctx.measureText(' ').width;
  let idx = 0;
  lines.forEach((words, li) => {
    const widths = words.map((w) => ctx.measureText(w.w).width);
    const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
    let cx = align === 'center' ? x - total / 2 : x;
    const by = y + li * size * lh;
    words.forEach((w, wi) => {
      const pIn = E.outCubic(prog(t, tIn + idx * stagger, dur));
      const pOut = tOut != null ? E.inCubic(prog(t, tOut + idx * stagger * 0.5, outDur)) : 0;
      idx++;
      if (pIn > 0 && pOut < 1) {
        const dy = (1 - pIn) * size * 1.15 - pOut * size * 1.15;
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - size * 0.3, by - size * 1.05, widths[wi] + size * 0.6, size * 1.4);
        ctx.clip();
        // subrayado tipo marcador detrás de la palabra resaltada
        if (w.hl && marker) {
          const mp = E.outCubic(prog(t, tIn + idx * stagger + 0.25, 0.45)) * (1 - pOut);
          if (mp > 0) {
            ctx.fillStyle = marker;
            const mh = size * 0.3;
            ctx.beginPath();
            ctx.roundRect(cx - size * 0.06, by - mh * 0.55 + dy, (widths[wi] + size * 0.12) * mp, mh, mh / 2);
            ctx.fill();
          }
        }
        if (shadow) {
          ctx.shadowColor = shadow;
          ctx.shadowBlur = 24;
          ctx.shadowOffsetY = 8;
        }
        ctx.fillStyle = w.hl ? hl : color;
        ctx.fillText(w.w, cx, by + dy);
        ctx.restore();
      }
      cx += widths[wi] + space;
    });
  });
  ctx.restore();
}

function parseWords(line) {
  const out = [];
  let hl = false;
  for (const raw of line.split(' ').filter(Boolean)) {
    let w = raw;
    let on = hl;
    if (w.startsWith('*')) { on = true; w = w.slice(1); hl = true; }
    if (w.endsWith('*')) { w = w.slice(0, -1); hl = false; }
    out.push({ w, hl: on });
  }
  return out;
}

/** Texto que aparece con efecto máquina de escribir (devuelve el substring visible). */
export function typed(str, t, t0, t1) {
  const p = clamp((t - t0) / Math.max(0.001, t1 - t0));
  return str.slice(0, Math.round(str.length * p));
}

/** Contador animado con easing. */
export function counter(t, t0, dur, from, to, ease = E.outCubic) {
  return from + (to - from) * ease(prog(t, t0, dur));
}
