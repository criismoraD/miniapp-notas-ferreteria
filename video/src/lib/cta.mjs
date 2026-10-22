// Llamada a la acción común a los cuatro videos: botón verde de WhatsApp con
// el número. Ícono genérico de chat (sin logos de terceros). Los dígitos se
// "encienden" uno a uno cuando la locución los dice.
import { clamp, E, prog, rgba, spring } from './core.mjs';
import { rr, text, icon, circle, glint, applyShadow, tapRipple } from './draw.mjs';

export const WA_NUMBER = '997 489 442';

/**
 * o: cx, cy, w, h, tIn (entrada), tTap (toque final), digits [t × 9] (momento en
 *    que se dice cada dígito; null = todos encendidos), label, tapX (desplazamiento
 *    del toque respecto al centro)
 */
export function waButton(ctx, t, o) {
  const { cx, cy, w = 860, h = 190, tIn, tTap = null, digits = null, label = 'Escríbenos por WhatsApp', tapX = 0.3 } = o;
  const cs = spring(t - tIn, 2.6, 0.45);
  if (cs <= 0) return;
  const lastDigit = digits ? digits[digits.length - 1] : tIn;
  const idle = t > tIn + 0.6 ? 1 + 0.018 * Math.sin((t - tIn) * 5.5) : 1;
  const press = tTap == null ? 0 : Math.sin(Math.PI * clamp((t - tTap) / 0.28));

  // pulsos alrededor del botón
  for (let k = 0; k < 3; k++) {
    const ph = (t - tIn - 0.5) * 0.9 - k / 3;
    if (t < tIn + 0.5 || ph < 0) continue;
    const f = ph % 1;
    ctx.save();
    rr(ctx, cx - w / 2 - f * 56, cy - h / 2 - f * 56, w + f * 112, h + f * 112, h / 2 + f * 56);
    ctx.strokeStyle = rgba('#3BE184', (1 - f) * 0.5);
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy);
  const k = cs * idle * (1 - 0.05 * press);
  ctx.scale(k, k);
  // cuerpo
  ctx.save();
  applyShadow(ctx, { color: 'rgba(10,70,35,0.42)', blur: 40, y: 18 });
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#34E07A');
  g.addColorStop(1, '#14A04D');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.clip();
  // brillo superior sutil
  const hg = ctx.createLinearGradient(0, -h / 2, 0, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0.18)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(-w / 2, -h / 2, w, h / 2);
  glint(ctx, -w / 2, -h / 2, w, h, prog(t, tIn + 0.5, 0.7), 0.5);
  glint(ctx, -w / 2, -h / 2, w, h, prog(t, lastDigit + 0.35, 0.7), 0.55);
  ctx.restore();

  // ícono de chat
  const ix = -w / 2 + h * 0.52;
  circle(ctx, ix, 0, h * 0.33, '#FFFFFF');
  icon(ctx, 'chat', ix, h * 0.02, h * 0.36, '#1DB45A');
  for (let i = 0; i < 3; i++) circle(ctx, ix - h * 0.075 + i * h * 0.075, -h * 0.012, h * 0.022, '#FFFFFF');

  // textos
  const tx = ix + h * 0.5;
  text(ctx, label, tx, -h * 0.1, { font: 'P600', size: h * 0.19, color: 'rgba(255,255,255,0.94)' });
  const size = h * 0.37;
  ctx.save();
  ctx.font = `${size}px P800`;
  ctx.letterSpacing = '1px';
  const chars = WA_NUMBER.split('');
  let x = tx;
  let di = 0;
  const by = h * 0.3;
  for (const ch of chars) {
    const cw = ctx.measureText(ch).width + 1;
    if (ch !== ' ') {
      const td = digits ? digits[di] : null;
      const p = td == null ? 1 : clamp((t - td + 0.04) / 0.22);
      const on = td == null ? 1 : p;
      // dígito "apagado" (se lee igual) → encendido con rebote
      const sc = td == null ? 1 : 1 + 0.32 * Math.sin(Math.PI * clamp(p)) * (p < 1 ? 1 : 0);
      ctx.save();
      ctx.translate(x + cw / 2, by - size * 0.36);
      ctx.scale(sc, sc);
      if (td != null && p > 0 && p < 1) {
        circle(ctx, 0, 0, size * 0.62 * Math.sin(Math.PI * p), `rgba(255,255,255,${0.22 * (1 - p)})`);
      }
      ctx.fillStyle = `rgba(255,255,255,${0.38 + 0.62 * on})`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(ch, 0, size * 0.36);
      ctx.restore();
      di++;
    }
    x += ch === ' ' ? cw * 0.75 : cw;
  }
  ctx.restore();
  ctx.restore();
  if (tTap != null) tapRipple(ctx, cx + w * tapX, cy + 10, prog(t, tTap - 0.12, 0.6), '#FFFFFF', 100);
}
