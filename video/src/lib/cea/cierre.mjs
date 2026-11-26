// Cierre de marca de GROUP CEA, común a todos los videos de la serie: fondo claro, logo completo que
// se arma por bandas (isotipo · GROUP CEA · filete · lema), titular, botón «Escríbenos al WhatsApp»
// con el número, web y el globo de diálogo del búho («¡Síguenos!», «¡Guárdalo!»…).
import { clamp, E, lerp, prog, spring, TAU } from '../core.mjs';
import { rr, icon } from '../draw.mjs';
import { sparkBurst, burstRings } from '../fx.mjs';
import { headline } from '../kinetic.mjs';
import { CEA, LOGO, bgPaper, goldGrad } from './brand.mjs';

export const WHATSAPP = '997 489 442';
export const WEB = 'grupoceaperu.com';

/** Globo terráqueo de línea dorada (ícono de la web). */
export function globe(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = goldGrad(ctx, cx - r, cy, cx + r, cy);
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.45, r, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  for (const k of [-0.5, 0.5]) {
    const hw = r * Math.sqrt(1 - k * k);
    ctx.beginPath(); ctx.moveTo(cx - hw, cy + r * k); ctx.lineTo(cx + hw, cy + r * k); ctx.stroke();
  }
  ctx.restore();
}

/** Botón azul con borde dorado: ícono de chat genérico + «Escríbenos al WhatsApp» + número. */
export function waButton(ctx, cx, cy, k, t, tIn) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.font = '27px M700';
  const w1 = ctx.measureText('Escríbenos al WhatsApp').width;
  ctx.font = '66px M900';
  ctx.letterSpacing = '3px';
  const w2 = ctx.measureText(WHATSAPP).width;
  ctx.letterSpacing = '0px';
  const w = Math.round(146 + Math.max(w1, w2) + 66), h = 136;   // ancho según el contenido
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(1,37,93,0.35)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = CEA.navy;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4;
  ctx.strokeStyle = goldGrad(ctx, -w / 2, 0, w / 2, 0);
  ctx.stroke();
  // brillo que recorre el botón
  const gp = ((t - tIn - 0.4) % 2.4) / 0.9;
  if (gp > 0 && gp < 1) {
    ctx.save();
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.clip();
    const gx = -w / 2 - 120 + (w + 240) * gp;
    const g = ctx.createLinearGradient(gx - 90, 0, gx + 90, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(-w / 2 + 72, 0, 48, 0, TAU);
  ctx.fillStyle = '#25D366';
  ctx.fill();
  icon(ctx, 'chat', -w / 2 + 72, 3, 50, '#FFFFFF');
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '27px M700';
  ctx.fillStyle = CEA.goldBright;
  ctx.fillText('Escríbenos al WhatsApp', -w / 2 + 148, -30);
  ctx.font = '66px M900';
  ctx.letterSpacing = '3px';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(WHATSAPP, -w / 2 + 144, 24);
  ctx.restore();
}

/** Píldora blanca con globo dorado + grupoceaperu.com. */
export function webPill(ctx, cx, cy, k) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.font = '38px M800';
  const w = ctx.measureText(WEB).width + 128, h = 84;
  ctx.shadowColor = 'rgba(1,37,93,0.22)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = CEA.navy;
  ctx.stroke();
  globe(ctx, -w / 2 + 54, 0, 22);
  ctx.fillStyle = CEA.navy;
  ctx.textBaseline = 'middle';
  ctx.fillText(WEB, -w / 2 + 92, 3);
  ctx.restore();
}

/** Logo completo que se arma por bandas a partir de tLogo. Devuelve su rectángulo. */
export function logoBands(ctx, t, tLogo, { cx = 540, cy = 470, w = 560 } = {}) {
  const img = LOGO.full;
  const lw = w;
  const lh = (lw * img.height) / img.width;
  const lx = cx - lw / 2, ly = cy - lh / 2;
  const band = ([a, b], p, mode) => {
    if (p <= 0) return;
    const sy = a * img.height, sh = (b - a) * img.height;
    const dy = ly + a * lh, dh = (b - a) * lh;
    ctx.save();
    if (mode === 'pop') {
      const by = dy + dh / 2;
      ctx.translate(cx, by);
      ctx.scale(lerp(0.6, 1, p), lerp(0.6, 1, p));
      ctx.translate(-cx, -by);
      ctx.globalAlpha *= clamp(p * 2);
    } else if (mode === 'wipe') {
      ctx.beginPath(); ctx.rect(lx - 10, dy - 10, (lw + 20) * clamp(p), dh + 20); ctx.clip();
    } else if (mode === 'grow') {
      ctx.beginPath(); ctx.rect(cx - (lw / 2 + 10) * clamp(p), dy - 10, (lw + 20) * clamp(p), dh + 20); ctx.clip();
    } else {
      ctx.globalAlpha *= clamp(p);
      ctx.translate(0, (1 - clamp(p)) * 18);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, sy, img.width, sh, lx, dy, lw, dh);
    ctx.restore();
  };
  band(LOGO.bands.iso, spring(t - tLogo, 2.6, 0.55), 'pop');
  band(LOGO.bands.word, E.outCubic(prog(t, tLogo + 0.3, 0.5)), 'wipe');
  band(LOGO.bands.rule, E.outCubic(prog(t, tLogo + 0.55, 0.45)), 'grow');
  band(LOGO.bands.tag, E.outCubic(prog(t, tLogo + 0.72, 0.5)), 'fade');
  return { lx, ly, lw, lh };
}

/**
 * Tarjeta final completa sobre fondo claro.
 * o: { tLogo, tMarca, slogan ('|' = salto, *x* = dorado), tSlogan, sloganY, sloganSize, tWa, waY, tWeb, webY }
 */
export function endCard(ctx, t, o) {
  const { tLogo, tMarca, slogan, tSlogan, sloganY = 842, sloganSize = 80, tWa, waY = 985, tWeb, webY = 1118 } = o;
  bgPaper(ctx, t);
  const { ly, lh } = logoBands(ctx, t, tLogo);
  sparkBurst(ctx, t, tMarca, 540, ly + lh * 0.32, { n: 14, dist: 380, color: CEA.gold, seed: 71, size: 22, dur: 0.9 });
  burstRings(ctx, t, tMarca, 540, ly + lh * 0.32, { color: CEA.goldLight, n: 2, maxR: 400, lw: 6 });
  headline(ctx, { text: slogan, x: 540, y: sloganY, size: sloganSize, font: 'PF800', color: CEA.navy, hl: CEA.gold, tIn: tSlogan, stagger: 0.12, ls: 0 }, t);
  waButton(ctx, 540, waY, t > tWa ? spring(t - tWa, 3, 0.5) : 0, t, tWa);
  webPill(ctx, 540, webY, t > tWeb ? spring(t - tWeb, 3, 0.5) : 0);
}

/** Marcador (ícono «guardar») en línea, centrado en 0,0. */
function bookmarkGlyph(ctx, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * 0.45);
  ctx.lineTo(s * 0.3, -s * 0.45);
  ctx.lineTo(s * 0.3, s * 0.45);
  ctx.lineTo(0, s * 0.22);
  ctx.lineTo(-s * 0.3, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Globo de diálogo del búho (blanco, borde dorado, cola hacia abajo a la izquierda).
 * Aparece con resorte desde tIn; icon: null | 'bookmark'.
 */
export function owlBubble(ctx, t, tIn, label, { x = 850, y = 1318, w: wMin = 330, h = 108, icon: ic = null } = {}) {
  if (t < tIn) return;
  const k = spring(t - tIn, 3, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.03 * Math.sin(t * 2));
  ctx.scale(k, k);
  ctx.font = '46px M800';
  const tw = ctx.measureText(label).width;
  const iw = ic ? 52 : 0;
  const w = Math.max(wMin, tw + iw + 76), r = 40;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + r, -h / 2);
  ctx.arcTo(w / 2, -h / 2, w / 2, h / 2, r);
  ctx.arcTo(w / 2, h / 2, -w / 2, h / 2, r);
  ctx.lineTo(-w / 2 + 96, h / 2);
  ctx.lineTo(-w / 2 + 6, h / 2 + 62);       // cola hacia el búho
  ctx.lineTo(-w / 2 + 52, h / 2);
  ctx.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r);
  ctx.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r);
  ctx.closePath();
  ctx.shadowColor = 'rgba(0,6,20,0.3)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4;
  ctx.strokeStyle = goldGrad(ctx, -w / 2, 0, w / 2, 0);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CEA.navy;
  if (ic === 'bookmark') {
    const x0 = -(tw + iw) / 2;
    ctx.save();
    ctx.translate(x0 + 18, 1);
    bookmarkGlyph(ctx, 40, CEA.gold);
    ctx.restore();
    ctx.fillText(label, x0 + iw + tw / 2, 3);
  } else {
    ctx.fillText(label, 0, 3);
  }
  ctx.restore();
}
