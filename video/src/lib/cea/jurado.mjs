// GROUP CEA · serie «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» (10 videos de 25–30 s, 9:16, con el búho).
// Misma familia visual que «CEA EXPLICA» (azul marino #0B2E59, dorado #C89B3C, blanco, Montserrat) con piezas propias:
//  1) GANCHO: antetítulo con el tema + titular corto y la animación que pide el guion.
//  2) PREGUNTA DEL JURADO: «EL JURADO PREGUNTA» y la pregunta en grande, palabra por palabra con la voz, dentro del
//     marco del guion (micrófono y globo, monitor, proyector, diapositiva, fondo azul, mesa del jurado o cuestionario);
//     termina con el sello de la serie «¿Qué responderías?».
//  3) RESPUESTA MODELO: ilustración que cambia cada 2–3 s con la voz y, debajo, la tarjeta con la respuesta, que se
//     escribe al ritmo de la locución, resalta las palabras clave y avisa «Ejemplo ilustrativo · adáptalo a tu tesis».
//  4) CONSEJO: palabras clave iluminadas.
//  Cierre (solo texto, como en el guion): logo oficial que se arma por bandas, «Prepárate para responder con
//  seguridad.», sello «CEA EXPLICA», WhatsApp y web.
// El búho habla con la voz, se balancea suave y cambia de expresión de vez en cuando (cambio seco, sin fundido).
// Subtítulos sincronizados en el gancho y el consejo; en la pregunta y la respuesta el texto grande ya va con la voz.
import { clamp, E, lerp, prog, spring, rgba, TAU, noise } from '../core.mjs';
import { rr, checkStroke } from '../draw.mjs';
import { sparkBurst, burstRings, shake } from '../fx.mjs';
import { registerCeaFonts, loadCeaLogos } from './brand.mjs';
import { ICONS } from './academic.mjs';
import { WHATSAPP, WEB, globe, logoBands } from './cierre.mjs';
import { loadBuho, drawBuho, voiceCurves } from './buho.mjs';
import { EX, W, gold, goldH, txt, txtW, box, popAt, check, badge, chip, bgExplica, topBar, wipe, buildSubs, drawSubs } from './explica.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export const SERIE = 'EL JURADO PREGUNTA';
export const OWL = { x: 540, y: 1792, w: 400 };
/** Normaliza una palabra para compararla (sin tildes, minúsculas, sin puntuación salvo %). */
export const norm = (w) => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]/g, '');

// ============================================================== texto
/** Reparte palabras [{w, …}] en líneas de ancho máximo (mide con la fuente de cada palabra). */
function lineas(ctx, words, size, maxW, fontOf) {
  const sp = txtW(ctx, ' ', size, 'M700');
  const out = [];
  let cur = [], cw = 0;
  for (const wd of words) {
    const w = txtW(ctx, wd.w, size, fontOf(wd));
    if (cur.length && cw + sp + w > maxW) { out.push({ items: cur, w: cw }); cur = []; cw = 0; }
    cur.push({ ...wd, width: w });
    cw += (cur.length > 1 ? sp : 0) + w;
  }
  if (cur.length) out.push({ items: cur, w: cw });
  return { lines: out, sp };
}

/** Antetítulo dorado con ícono y filete (cabecera de cada escena). */
export function kicker(ctx, t, { text, icon = null, tIn, x = 80, y = 238, size = 26, tOut = null }) {
  const p = E.outCubic(prog(t, tIn, 0.4));
  if (p <= 0) return;
  const out = tOut != null ? E.inCubic(prog(t, tOut, 0.25)) : 0;
  ctx.save();
  ctx.globalAlpha *= p * (1 - out);
  let tx = x + (1 - p) * -36;
  if (icon) { badge(ctx, icon, tx + 26, y - 9, 26, { k: E.outBack(p) }); tx += 68; }
  txt(ctx, text, tx, y, { size, font: 'M800', color: EX.goldBright, align: 'left', ls: 4 });
  ctx.fillStyle = goldH(ctx, tx, tx + 90);
  rr(ctx, tx, y + 18, 90 * p, 6, 3);
  ctx.fill();
  ctx.restore();
}

/** Titular grande del gancho (alineado a la izquierda; *palabra* = dorado). Devuelve el borde inferior. */
export function titular(ctx, t, { text, tIn, x = 80, y = 352, size = 86, maxW = 920, stagger = 0.07 }) {
  let g = false;
  const words = text.split(' ').map((raw) => {
    const st = raw.startsWith('*');
    if (st) g = true;
    const wd = { w: raw.replace(/\*/g, ''), g };
    if (raw.endsWith('*')) g = false;
    return wd;
  });
  let sz = size;
  let L = lineas(ctx, words, sz, maxW, () => 'M900');
  while ((L.lines.length > 2 || L.lines.some((l) => l.w > maxW)) && sz > 44) { sz -= 4; L = lineas(ctx, words, sz, maxW, () => 'M900'); }
  const lh = sz * 1.06;
  let k = 0;
  L.lines.forEach((ln, li) => {
    let cx = x;
    const ly = y + li * lh;
    for (const it of ln.items) {
      const p = spring(t - tIn - k * stagger, 3.2, 0.55);
      k++;
      if (p > 0.001) {
        ctx.save();
        ctx.translate(cx + it.width / 2, ly - sz * 0.35);
        ctx.scale(lerp(0.6, 1, p), lerp(0.6, 1, p));
        ctx.globalAlpha *= clamp(p * 2.5);
        ctx.shadowColor = 'rgba(0,6,20,0.45)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        txt(ctx, it.w, -it.width / 2, sz * 0.35, { size: sz, font: 'M900', color: it.g ? EX.goldBright : '#FFFFFF', align: 'left' });
        ctx.restore();
      }
      cx += it.width + L.sp;
    }
  });
  return y + (L.lines.length - 1) * lh + sz * 0.3;
}

/**
 * Texto sincronizado con la voz: words [[palabra, t], …] aparecen una a una (sube y se funde).
 * Ajusta el tamaño para caber en (x, y, w, h). hl: palabras clave (norm) en color de realce.
 */
export function textoVoz(ctx, t, words, { x, y, w, h, size = 64, font = 'M800', color = '#FFFFFF', hl = [], hlColor = EX.goldBright, align = 'center', lh = 1.18, ghost = 0 }) {
  const items = words.map(([wd, tt]) => ({ w: wd, t: tt, hl: hl.includes(norm(wd)) }));
  let sz = size, L;
  for (;;) {
    L = lineas(ctx, items, sz, w, () => font);
    if (L.lines.length * sz * lh <= h || sz <= 30) break;
    sz -= 3;
  }
  const total = L.lines.length * sz * lh;
  let ly = y - total / 2 + sz * lh * 0.72;
  for (const ln of L.lines) {
    let cx = align === 'center' ? x - ln.w / 2 : x - w / 2;
    for (const it of ln.items) {
      const a = clamp((t - it.t + 0.06) / 0.16);
      const al = Math.max(ghost, a);
      if (al > 0.001) {
        ctx.save();
        ctx.globalAlpha *= al;
        txt(ctx, it.w, cx, ly + (1 - E.outCubic(a)) * 12, { size: sz, font, color: it.hl ? hlColor : color, align: 'left' });
        ctx.restore();
      }
      cx += it.width + L.sp;
    }
    ly += sz * lh;
  }
  return { size: sz, lines: L.lines.length, height: total };
}

// ============================================================== piezas gráficas
/** Portada de tesis (hoja blanca con banda azul, escudo y renglones). done: cinta «TERMINADA». */
export function tesis(ctx, x, y, w, h, { k = 1, rot = 0, title = 'TESIS', done = 0, alpha = 1 } = {}) {
  if (k <= 0.001 || alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2.5);
  const f = w * 0.13;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 14, -h / 2); ctx.lineTo(w / 2 - f, -h / 2); ctx.lineTo(w / 2, -h / 2 + f);
    ctx.lineTo(w / 2, h / 2 - 14); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 14, h / 2);
    ctx.lineTo(-w / 2 + 14, h / 2); ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 14);
    ctx.lineTo(-w / 2, -h / 2 + 14); ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 14, -h / 2);
    ctx.closePath();
  };
  ctx.save();
  ctx.shadowColor = 'rgba(0,6,20,0.5)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  path();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = EX.navy;
  ctx.fillRect(-w / 2, -h / 2 + h * 0.1, w, h * 0.2);
  ctx.fillStyle = goldH(ctx, -w / 2, w / 2);
  ctx.fillRect(-w / 2, -h / 2 + h * 0.3, w, h * 0.018);
  ctx.restore();
  txt(ctx, title, 0, -h / 2 + h * 0.235, { size: h * 0.085, font: 'M900', color: '#FFFFFF', ls: h * 0.012 });
  badge(ctx, 'university', 0, -h / 2 + h * 0.44, h * 0.07, { fill: EX.navyMid });
  ctx.fillStyle = EX.line;
  for (const [yy, ww] of [[0.58, 0.7], [0.64, 0.56], [0.76, 0.44], [0.81, 0.36]]) {
    rr(ctx, -w * ww / 2, -h / 2 + h * yy, w * ww, h * 0.022, h * 0.011);
    ctx.fill();
  }
  ctx.fillStyle = '#D9E0EC';
  ctx.beginPath(); ctx.moveTo(w / 2 - f, -h / 2); ctx.lineTo(w / 2 - f, -h / 2 + f); ctx.lineTo(w / 2, -h / 2 + f); ctx.closePath(); ctx.fill();
  if (done > 0) {
    const p = E.outBack(clamp(done));
    ctx.save();
    ctx.translate(0, h * 0.2);
    ctx.rotate(-0.12);
    ctx.scale(p, p);
    rr(ctx, -w * 0.46, -h * 0.055, w * 0.92, h * 0.11, h * 0.03);
    ctx.fillStyle = EX.green;
    ctx.fill();
    txt(ctx, 'TERMINADA', w * 0.06, h * 0.03, { size: h * 0.06, font: 'M900', color: '#FFFFFF', ls: 2 });
    checkStroke(ctx, -w * 0.3, 0, h * 0.07, 1, '#FFFFFF', h * 0.014);
    ctx.restore();
  }
  ctx.restore();
}

/** Sello de goma redondo que cae con fuerza (p 0..1): doble aro, texto y glifo central. */
export function sello(ctx, x, y, r, p, { glyph = '?', ring = 'SUSTENTACIÓN', color = EX.red, rot = -0.2, glyphSize = null } = {}) {
  if (p <= 0) return;
  const k = 1 + 0.9 * (1 - E.outCubic(clamp(p * 1.8)));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 4) * 0.94;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = r * 0.07;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = r * 0.03;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU); ctx.stroke();
  if (ring) {
    ctx.font = `${r * 0.15}px M900`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = [...ring];
    const span = Math.min(Math.PI * 1.15, chars.length * 0.2);
    chars.forEach((c, i) => {
      const a = -Math.PI / 2 - span / 2 + (span * (i + 0.5)) / chars.length;
      ctx.save();
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(c, 0, -r * 0.9);
      ctx.restore();
    });
  }
  if (glyph === 'check') checkStroke(ctx, 0, r * 0.08, r * 0.95, 1, color, r * 0.15);
  else {
    ctx.font = `${glyphSize || r * 1.05}px M900`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 0, r * 0.08);
  }
  ctx.restore();
}

/** Globo de diálogo blanco con cola hacia (tx, ty). */
export function globo(ctx, x, y, w, h, { k = 1, tx = null, ty = null, fill = '#FFFFFF', stroke = null, r = 44, shadow = 0.4 } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  if (!popAt(ctx, x, y, k, 0.7)) { ctx.restore(); return; }
  const L = x - w / 2, R = x + w / 2, T = y - h / 2, B = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(L + r, T);
  ctx.arcTo(R, T, R, B, r);
  ctx.arcTo(R, B, L, B, r);
  if (tx != null) {
    const bx = clamp(tx, L + r + 30, R - r - 70);
    ctx.lineTo(bx + 70, B);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx, B);
  }
  ctx.arcTo(L, B, L, T, r);
  ctx.arcTo(L, T, R, T, r);
  ctx.closePath();
  ctx.shadowColor = `rgba(0,6,20,${shadow})`;
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = typeof fill === 'function' ? fill(L, R) : fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (stroke) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = typeof stroke === 'function' ? stroke(L, R) : stroke;
    ctx.stroke();
  }
  ctx.restore();
}

/** Micrófono de pie con ondas (s ≈ alto de la cápsula). */
export function micro(ctx, x, y, s, { k = 1, waves = 0, t = 0, stand = true } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2.5);
  if (stand) {
    ctx.strokeStyle = '#8FA6CF';
    ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.moveTo(0, s * 0.62); ctx.lineTo(0, s * 1.9); ctx.stroke();
    ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 1.94); ctx.lineTo(s * 0.42, s * 1.94); ctx.stroke();
  }
  ctx.strokeStyle = gold(ctx, -s * 0.4, 0, s * 0.4, 0);
  ctx.lineWidth = s * 0.06;
  ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.36, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 16;
  rr(ctx, -s * 0.24, -s * 0.5, s * 0.48, s * 0.82, s * 0.24);
  const g = ctx.createLinearGradient(-s * 0.24, 0, s * 0.24, 0);
  g.addColorStop(0, '#2B3E5F');
  g.addColorStop(0.5, '#5B7299');
  g.addColorStop(1, '#22324E');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = s * 0.02;
  for (let i = 0; i < 5; i++) {
    const yy = -s * 0.38 + i * s * 0.11;
    ctx.beginPath(); ctx.moveTo(-s * 0.2, yy); ctx.lineTo(s * 0.2, yy); ctx.stroke();
  }
  if (waves > 0) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 1.6 + i / 3) % 1);
      ctx.strokeStyle = rgba(EX.goldBright, waves * (1 - ph) * 0.9);
      ctx.lineWidth = s * 0.05;
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(0, -s * 0.1, s * (0.5 + ph * 0.7), sgn > 0 ? -0.5 : Math.PI - 0.5, sgn > 0 ? 0.5 : Math.PI + 0.5);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Cuestionario en portapapeles: título, ítems con casillas (ticks 0..n marca las casillas). */
export function cuestionario(ctx, x, y, w, h, { k = 1, rot = 0, title = 'Cuestionario', items = 4, ticks = 0, icon = 'clipboard', head = EX.navy } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 2.5);
  box(ctx, 0, 0, w, h, { r: 22, shadow: 0.45 });
  ctx.save();
  rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.clip();
  ctx.fillStyle = head;
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.2);
  ctx.restore();
  // pinza
  ctx.fillStyle = gold(ctx, -w * 0.15, 0, w * 0.15, 0);
  rr(ctx, -w * 0.16, -h / 2 - h * 0.035, w * 0.32, h * 0.07, h * 0.03);
  ctx.fill();
  const hs = Math.min(h * 0.075, w * 0.11);
  if (ICONS[icon]) { ctx.save(); ctx.translate(-w / 2 + w * 0.13, -h / 2 + h * 0.105); ICONS[icon](ctx, hs * 1.3, '#FFFFFF'); ctx.restore(); }
  txt(ctx, title, -w / 2 + w * 0.24, -h / 2 + h * 0.13, { size: hs, font: 'M900', color: '#FFFFFF', align: 'left' });
  const top = -h / 2 + h * 0.3, step = (h * 0.64) / items;
  for (let i = 0; i < items; i++) {
    const yy = top + step * (i + 0.5);
    const bs = Math.min(step * 0.5, w * 0.1);
    ctx.lineWidth = 3;
    ctx.strokeStyle = EX.navyLight;
    rr(ctx, -w / 2 + w * 0.08, yy - bs / 2, bs, bs, 6);
    ctx.stroke();
    ctx.fillStyle = EX.line;
    rr(ctx, -w / 2 + w * 0.08 + bs + w * 0.06, yy - h * 0.012, w * (0.62 - (i % 2) * 0.16), h * 0.024, h * 0.012);
    ctx.fill();
    const tp = clamp(ticks - i);
    if (tp > 0) checkStroke(ctx, -w / 2 + w * 0.08 + bs / 2, yy, bs * 0.9, tp, EX.green, Math.max(3, bs * 0.16));
  }
  ctx.restore();
}

/** Monitor con pie; devuelve el rectángulo de la pantalla. */
export function monitor(ctx, x, y, w, h, { k = 1, title = 'Sustentación de tesis' } = {}) {
  const scr = { x, y, w: w - 44, h: h - 44 };
  if (k <= 0.001) return scr;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.7)) {
    ctx.fillStyle = '#8FA6CF';
    rr(ctx, x - 26, y + h / 2 - 4, 52, 104, 8); ctx.fill();
    rr(ctx, x - 160, y + h / 2 + 94, 320, 22, 11); ctx.fill();
    box(ctx, x, y, w, h, { r: 26, shadow: 0.55, fill: EX.navyDark });
    rr(ctx, x - w / 2 + 22, y - h / 2 + 22, w - 44, h - 44, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.save();
    rr(ctx, x - w / 2 + 22, y - h / 2 + 22, w - 44, h - 44, 12);
    ctx.clip();
    ctx.fillStyle = EX.navySoft;
    ctx.fillRect(x - w / 2 + 22, y - h / 2 + 22, w - 44, 64);
    ctx.restore();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - w / 2 + 58 + i * 26, y - h / 2 + 54, 8, 0, TAU); ctx.fillStyle = [EX.red, EX.goldLight, EX.green][i]; ctx.fill(); }
    txt(ctx, title, x - w / 2 + 150, y - h / 2 + 63, { size: 26, font: 'M800', color: EX.navy, align: 'left' });
    ctx.beginPath(); ctx.arc(x + w / 2 - 70, y - h / 2 + 54, 9, 0, TAU);
    ctx.fillStyle = EX.red;
    ctx.fill();
    txt(ctx, 'EN VIVO', x + w / 2 - 88, y - h / 2 + 63, { size: 20, font: 'M800', color: EX.red, align: 'right', ls: 2 });
  }
  ctx.restore();
  return { x, y: y + 32, w: w - 110, h: h - 150 };
}

/** Pantalla de proyección colgada de una barra, con el haz del proyector. */
export function proyector(ctx, x, y, w, h, { k = 1, t = 0 } = {}) {
  const r = { x, y, w: w - 100, h: h - 120 };
  if (k <= 0.001) return r;
  const p = E.outCubic(clamp(k));
  ctx.save();
  // barra
  ctx.fillStyle = '#8FA6CF';
  rr(ctx, x - w / 2 - 30, y - h / 2 - 34, w + 60, 26, 13);
  ctx.fill();
  // tela que baja
  const hh = h * p;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - w / 2 - 10, y - h / 2 - 12, w + 20, hh + 24); ctx.clip();
  box(ctx, x, y, w, h, { r: 10, shadow: 0.5 });
  const g = ctx.createRadialGradient(x, y, 40, x, y, w * 0.7);
  g.addColorStop(0, 'rgba(255,240,200,0.0)');
  g.addColorStop(1, 'rgba(11,46,89,0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = EX.navyDark;
  ctx.fillRect(x - w / 2, y - h / 2 + hh - 18, w, 18);
  ctx.restore();
  // haz de luz desde abajo
  if (p > 0.6) {
    ctx.save();
    ctx.globalAlpha *= clamp((p - 0.6) / 0.4) * (0.55 + 0.06 * Math.sin(t * 9));
    const bg = ctx.createLinearGradient(x, y + h / 2 + 330, x, y - h / 2);
    bg.addColorStop(0, 'rgba(255,231,163,0.55)');
    bg.addColorStop(1, 'rgba(255,231,163,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(x - 30, y + h / 2 + 330); ctx.lineTo(x + 30, y + h / 2 + 330);
    ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x - w / 2, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = EX.navyMid;
    rr(ctx, x - 70, y + h / 2 + 316, 140, 56, 14); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + h / 2 + 330, 16, 0, TAU);
    ctx.fillStyle = '#FFE7A3';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  return r;
}

/** Diapositiva 16:9 (encabezado azul, número y pie); devuelve el área del texto. */
export function diapositiva(ctx, x, y, w, h, { k = 1, title = 'Sustentación · preguntas del jurado', n = 12 } = {}) {
  const r = { x, y: y + 34, w: w - 120, h: h - 190 };
  if (k <= 0.001) return r;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((1 - clamp(k)) * -0.08);
  ctx.translate(-x, -y);
  if (popAt(ctx, x, y, k, 0.75)) {
    box(ctx, x, y, w, h, { r: 18, shadow: 0.55 });
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, 18);
    ctx.clip();
    ctx.fillStyle = EX.navy;
    ctx.fillRect(x - w / 2, y - h / 2, w, 86);
    ctx.fillStyle = goldH(ctx, x - w / 2, x + w / 2);
    ctx.fillRect(x - w / 2, y - h / 2 + 86, w, 8);
    ctx.fillStyle = EX.lineSoft;
    ctx.fillRect(x - w / 2, y + h / 2 - 56, w, 56);
    ctx.restore();
    txt(ctx, title, x - w / 2 + 40, y - h / 2 + 56, { size: 26, font: 'M800', color: '#FFFFFF', align: 'left' });
    txt(ctx, String(n), x + w / 2 - 40, y - h / 2 + 56, { size: 26, font: 'M800', color: EX.goldBright, align: 'right' });
    txt(ctx, 'GROUP CEA', x - w / 2 + 40, y + h / 2 - 20, { size: 20, font: 'M800', color: EX.muted, align: 'left', ls: 3 });
    ctx.fillStyle = EX.line;
    rr(ctx, x + w / 2 - 240, y + h / 2 - 34, 200, 12, 6); ctx.fill();
  }
  ctx.restore();
  return r;
}

/** Mesa del jurado (sin personas): placas Presidente · Secretario · Vocal y micrófonos de mesa. */
export function mesaJurado(ctx, x, y, w, { k = 1, t = 0, hot = 1 } = {}) {
  const mics = [-1, 0, 1].map((i) => ({ x: x + i * w * 0.32, y: y - 70 }));
  if (k <= 0.001) return mics;
  ctx.save();
  ctx.translate(0, (1 - E.outCubic(clamp(k))) * 160);
  ctx.globalAlpha *= clamp(k * 2);
  // tablero
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  rr(ctx, x - w / 2, y, w, 150, 18);
  const g = ctx.createLinearGradient(0, y, 0, y + 150);
  g.addColorStop(0, EX.navyMid);
  g.addColorStop(1, EX.navyDark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = goldH(ctx, x - w / 2, x + w / 2);
  rr(ctx, x - w / 2 - 14, y - 12, w + 28, 22, 11);
  ctx.fill();
  ['PRESIDENTE', 'SECRETARIO', 'VOCAL'].forEach((lb, i) => {
    const px = x + (i - 1) * w * 0.32;
    // micrófono de mesa
    ctx.strokeStyle = '#8FA6CF';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px + 70, y - 8); ctx.quadraticCurveTo(px + 70, y - 60, px + 30, y - 76); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 22, y - 80, 14, 0, TAU);
    ctx.fillStyle = i === hot ? EX.goldBright : '#5B7299';
    ctx.fill();
    if (i === hot) {
      ctx.save();
      ctx.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 8);
      ctx.beginPath(); ctx.arc(px + 22, y - 80, 26, 0, TAU);
      ctx.strokeStyle = EX.goldBright;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    // placa
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 10;
    rr(ctx, px - 120, y + 34, 240, 64, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    txt(ctx, lb, px, y + 76, { size: 22, font: 'M900', color: EX.navy, ls: 2 });
  });
  ctx.restore();
  return mics;
}

/** Tarjeta de concepto: círculo con ícono + rótulo; lit 0..1 = borde dorado y halo. */
export function concepto(ctx, x, y, { w = 280, h = 250, icon, label, sub = null, k = 1, lit = 0, color = EX.navyMid } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  const s = 1 + 0.06 * lit;
  if (popAt(ctx, x, y, k * s, 0.6)) {
    if (lit > 0.01) {
      ctx.save();
      ctx.globalAlpha *= lit * 0.7;
      ctx.shadowColor = EX.goldBright;
      ctx.shadowBlur = 40;
      rr(ctx, x - w / 2, y - h / 2, w, h, 30);
      ctx.fillStyle = EX.goldBright;
      ctx.fill();
      ctx.restore();
    }
    box(ctx, x, y, w, h, { r: 30, shadow: 0.42, stroke: lit > 0.5 ? (a, b) => goldH(ctx, a, b) : null, lw: 5 });
    badge(ctx, icon, x, y - h * 0.16, h * 0.2, { fill: lit > 0.5 ? EX.navy : color });
    const sz = Math.min(34, (w - 30) / Math.max(4, label.length) * 1.7);
    txt(ctx, label, x, y + h * 0.27, { size: sz, font: 'M900', color: EX.ink });
    if (sub) txt(ctx, sub, x, y + h * 0.27 + sz * 0.95 + 6, { size: Math.max(22, sz * 0.72), font: 'M800', color: EX.goldDeep });
  }
  ctx.restore();
}

/** Palabra iluminada (consejo): de tenue a dorada con brillo; p 0..1. */
export function palabraLuz(ctx, x, y, text, p, { size = 84, align = 'center', dim = 0.22, sub = null, subColor = 'rgba(255,255,255,0.85)' } = {}) {
  const a = E.outCubic(clamp(p));
  ctx.save();
  const s = 1 + 0.12 * Math.sin(Math.PI * clamp(p * 1.4)) * (p < 1 ? 1 : 0);
  ctx.translate(x, y);
  ctx.scale(s, s);
  const w = txtW(ctx, text, size, 'M900', 2);
  const x0 = align === 'center' ? -w / 2 : 0;
  ctx.globalAlpha *= dim + (1 - dim) * a;
  if (a > 0.01) {
    ctx.shadowColor = rgba(EX.goldBright, 0.8 * a);
    ctx.shadowBlur = 36 * a;
  }
  ctx.font = `${size}px M900`;
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = a > 0.02 ? gold(ctx, x0, -size, x0 + w, 0) : '#FFFFFF';
  ctx.fillText(text, x0, size * 0.35);
  ctx.restore();
  if (sub && a > 0.02) {
    ctx.save();
    ctx.globalAlpha *= a;
    txt(ctx, sub, align === 'center' ? x : x, y + size * 0.35 + 44 + (1 - a) * 10, { size: 30, font: 'M700', color: subColor, align });
    ctx.restore();
  }
  return w;
}

/** Etiqueta pequeña con aro dorado (p. ej. «EJEMPLO ILUSTRATIVO»). */
export function etiqueta(ctx, x, y, text, { k = 1, align = 'center', size = 20, color = EX.goldBright, bg = 'rgba(4,22,49,0.75)' } = {}) {
  if (k <= 0.001) return;
  const w = txtW(ctx, text, size, 'M800', 2) + 40, h = size * 2;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  ctx.translate(x0 + w / 2, y);
  ctx.scale(lerp(0.8, 1, clamp(k)), lerp(0.8, 1, clamp(k)));
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.stroke();
  txt(ctx, text, 0, size * 0.36, { size, font: 'M800', color, ls: 2 });
  ctx.restore();
}

/** Ícono de persona (pictograma), centrado en (x, y), alto s. */
export function persona(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - s * 0.28, s * 0.2, 0, TAU); ctx.fill();
  rr(ctx, x - s * 0.27, y - s * 0.04, s * 0.54, s * 0.5, s * 0.22);
  ctx.fill();
}

/** Signo «distinto de» dibujado (dos barras y una diagonal), p 0..1. */
export function distinto(ctx, x, y, s, p, color = EX.red) {
  if (p <= 0) return;
  const k = E.outBack(clamp(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.16;
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(-s * 0.45, -s * 0.18); ctx.lineTo(s * 0.45, -s * 0.18);
  ctx.moveTo(-s * 0.45, s * 0.18); ctx.lineTo(s * 0.45, s * 0.18);
  ctx.moveTo(s * 0.26, -s * 0.5); ctx.lineTo(-s * 0.26, s * 0.5);
  ctx.stroke();
  ctx.restore();
}

/** Cilindro de base de datos. */
export function baseDatos(ctx, x, y, w, h, { k = 1, fill = 1 } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.6)) {
    const ry = w * 0.18;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = EX.navyMid;
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2, w / 2, ry, 0, Math.PI, 0);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.ellipse(x, y + h / 2, w / 2, ry, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    for (let i = 1; i <= 2; i++) {
      const yy = y - h / 2 + (h * i) / 3;
      ctx.strokeStyle = rgba(EX.goldBright, 0.4 + 0.6 * clamp(fill * 3 - (3 - i)));
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, yy, w / 2, ry, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = EX.navyLight;
    ctx.beginPath(); ctx.ellipse(x, y - h / 2, w / 2, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = gold(ctx, x - w / 2, 0, x + w / 2, 0);
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

/** Calendario semanal (L–V × filas); cells(i, j) → null | {color, label, check}. */
export function calendario(ctx, x, y, w, h, { k = 1, title = 'Agenda de recolección', rows = 3, cells = () => null } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.7)) {
    box(ctx, x, y, w, h, { r: 26, shadow: 0.45 });
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, 26);
    ctx.clip();
    ctx.fillStyle = EX.navy;
    ctx.fillRect(x - w / 2, y - h / 2, w, 70);
    ctx.restore();
    badge(ctx, 'calendar', x - w / 2 + 44, y - h / 2 + 35, 22, { fill: EX.navyMid });
    txt(ctx, title, x - w / 2 + 80, y - h / 2 + 45, { size: 26, font: 'M800', color: '#FFFFFF', align: 'left' });
    const days = ['L', 'M', 'X', 'J', 'V'];
    const gx = x - w / 2 + 90, gw = w - 120, cw = gw / 5;
    const gy = y - h / 2 + 116, gh = h - 146, ch = gh / rows;
    days.forEach((d, i) => txt(ctx, d, gx + cw * (i + 0.5), gy - 12, { size: 24, font: 'M800', color: EX.muted }));
    ['8 h', '12 h', '16 h', '19 h'].slice(0, rows).forEach((hh, j) => txt(ctx, hh, gx - 14, gy + ch * (j + 0.5) + 8, { size: 20, font: 'M700', color: EX.muted, align: 'right' }));
    for (let i = 0; i < 5; i++) for (let j = 0; j < rows; j++) {
      const cx = gx + cw * i + 6, cy = gy + ch * j + 6;
      rr(ctx, cx, cy, cw - 12, ch - 12, 10);
      ctx.fillStyle = EX.lineSoft;
      ctx.fill();
      const c = cells(i, j);
      if (c && c.k > 0.001) {
        ctx.save();
        const ccx = cx + (cw - 12) / 2, ccy = cy + (ch - 12) / 2;
        ctx.translate(ccx, ccy);
        ctx.scale(E.outBack(clamp(c.k)), E.outBack(clamp(c.k)));
        rr(ctx, -(cw - 12) / 2, -(ch - 12) / 2, cw - 12, ch - 12, 10);
        ctx.fillStyle = c.color;
        ctx.fill();
        if (c.check) checkStroke(ctx, 0, 0, Math.min(cw, ch) * 0.34, clamp(c.k * 1.5 - 0.3), '#FFFFFF', 5);
        else if (c.x) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          const d = Math.min(cw, ch) * 0.16;
          ctx.beginPath(); ctx.moveTo(-d, -d); ctx.lineTo(d, d); ctx.moveTo(d, -d); ctx.lineTo(-d, d); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

/** Tarjeta blanca con barras (gráfico) — valores en %, hl = índice resaltado. */
export function graficoBarras(ctx, x, y, w, h, { k = 1, values = [10, 20, 70], labels = ['Bajo', 'Medio', 'Alto'], p = 1, hl = -1, title = null, hlP = 1, valores = true } = {}) {
  if (k <= 0.001) return;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.7)) {
    box(ctx, x, y, w, h, { r: 26, shadow: 0.45 });
    if (title) txt(ctx, title, x - w / 2 + 34, y - h / 2 + 52, { size: 26, font: 'M800', color: EX.ink, align: 'left' });
    const top = y - h / 2 + (title ? 120 : 70), base = y + h / 2 - 70;
    const n = values.length, gw = w - 100, bw = Math.min(110, (gw / n) * 0.6);
    ctx.strokeStyle = EX.line;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - gw / 2, base); ctx.lineTo(x + gw / 2, base); ctx.stroke();
    values.forEach((v, i) => {
      const bx = x - gw / 2 + (gw / n) * (i + 0.5);
      const q = E.outCubic(clamp((p - i * 0.12) / 0.7));
      const bh = (base - top - 40) * (v / Math.max(...values)) * q;
      const isH = i === hl && hlP > 0;
      if (bh > 1) {
        rr(ctx, bx - bw / 2, base - bh, bw, bh, 10);
        ctx.fillStyle = isH ? gold(ctx, bx, base - bh, bx, base) : EX.navyLight;
        ctx.fill();
        if (isH) {
          ctx.save();
          ctx.globalAlpha *= hlP;
          ctx.shadowColor = EX.goldBright;
          ctx.shadowBlur = 30;
          rr(ctx, bx - bw / 2, base - bh, bw, bh, 10);
          ctx.strokeStyle = EX.goldBright;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        }
      }
      if (q > 0.5 && valores) txt(ctx, `${v}\u00a0%`, bx, base - bh - 14, { size: isH ? 40 : 28, font: 'M900', color: isH ? EX.goldDeep : EX.ink });
      txt(ctx, labels[i], bx, base + 38, { size: 24, font: 'M700', color: EX.muted });
    });
  }
  ctx.restore();
}

// ============================================================== marcos de la pregunta (escena 2)
// Cada marco dibuja su entrada desde t0 y devuelve el área del texto { x, y, w, h, color, size, hl }.
export const MARCOS = {
  microfono(ctx, t, t0) {
    const k = spring(t - t0 - 0.05, 2.6, 0.6);
    micro(ctx, 178, 1050, 150, { k: spring(t - t0 - 0.12, 2.8, 0.55), waves: clamp((t - t0 - 0.4) / 0.4), t });
    globo(ctx, 580, 690, 860, 560, { k, tx: 250, ty: 980, stroke: (a, b) => goldH(ctx, a, b) });
    return { x: 580, y: 690, w: 740, h: 440, color: EX.ink, hlColor: EX.goldDeep, size: 84 };
  },
  monitor(ctx, t, t0, o = {}) {
    const r = monitor(ctx, 540, 700, 940, 640, { k: spring(t - t0 - 0.05, 2.6, 0.6), title: o.titulo || 'Sustentación de tesis' });
    return { ...r, color: EX.ink, hlColor: EX.goldDeep, size: 84 };
  },
  proyector(ctx, t, t0) {
    const r = proyector(ctx, 540, 660, 940, 620, { k: clamp((t - t0 - 0.02) / 0.55), t });
    return { ...r, color: EX.ink, hlColor: EX.goldDeep, size: 86 };
  },
  diapositiva(ctx, t, t0) {
    const r = diapositiva(ctx, 540, 700, 960, 620, { k: spring(t - t0 - 0.05, 2.4, 0.62) });
    return { ...r, color: EX.ink, hlColor: EX.goldDeep, size: 82 };
  },
  panel(ctx, t, t0, o = {}) {
    const marino = o.marino;
    const p = E.outCubic(clamp((t - t0 - 0.02) / 0.5));
    if (p > 0) {
      ctx.save();
      const x = 540, y = 720, w = 960 * lerp(0.6, 1, p), h = 820 * lerp(0.6, 1, p);
      ctx.globalAlpha *= clamp(p * 2);
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 40;
      rr(ctx, x - w / 2, y - h / 2, w, h, 40);
      const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
      if (marino) { g.addColorStop(0, '#0A2A55'); g.addColorStop(1, '#03122B'); } else { g.addColorStop(0, '#2C64B0'); g.addColorStop(1, '#123F78'); }
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 5;
      ctx.strokeStyle = gold(ctx, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
      ctx.stroke();
      ctx.save();
      rr(ctx, x - w / 2, y - h / 2, w, h, 40);
      ctx.clip();
      ctx.font = '520px M900';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = marino ? 'rgba(221,180,92,0.08)' : 'rgba(255,255,255,0.08)';
      ctx.fillText('?', x + 250 + Math.sin(t * 0.8) * 10, y + 120);
      ctx.fillText('¿', x - 270 - Math.sin(t * 0.8) * 10, y - 90);
      ctx.restore();
      if (marino) {
        ctx.strokeStyle = EX.goldBright;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        for (const [cx, cy, sx, sy] of [[x - w / 2 + 34, y - h / 2 + 34, 1, 1], [x + w / 2 - 34, y - h / 2 + 34, -1, 1], [x - w / 2 + 34, y + h / 2 - 34, 1, -1], [x + w / 2 - 34, y + h / 2 - 34, -1, -1]]) {
          ctx.beginPath(); ctx.moveTo(cx, cy + sy * 60); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * 60, cy); ctx.stroke();
        }
      }
      ctx.restore();
    }
    return { x: 540, y: 720, w: 820, h: 640, color: '#FFFFFF', hlColor: EX.goldBright, size: 96 };
  },
  jurado(ctx, t, t0) {
    const mics = mesaJurado(ctx, 540, 1030, 900, { k: clamp((t - t0) / 0.5), t, hot: 1 });
    globo(ctx, 540, 600, 920, 480, { k: spring(t - t0 - 0.3, 2.6, 0.6), tx: mics[1].x + 22, ty: mics[1].y - 30, stroke: (a, b) => goldH(ctx, a, b) });
    return { x: 540, y: 600, w: 800, h: 380, color: EX.ink, hlColor: EX.goldDeep, size: 80 };
  },
  cuestionario(ctx, t, t0) {
    cuestionario(ctx, 300, 960, 360, 440, { k: spring(t - t0 - 0.05, 2.6, 0.6), rot: -0.1, items: 4, ticks: 0 });
    const kc = spring(t - t0 - 0.2, 2.6, 0.6);
    ctx.save();
    if (popAt(ctx, 600, 640, kc, 0.7)) {
      box(ctx, 600, 640, 820, 470, { r: 34, shadow: 0.5, stroke: (a, b) => goldH(ctx, a, b), lw: 5 });
      ctx.save();
      rr(ctx, 190, 405, 820, 470, 34);
      ctx.clip();
      ctx.fillStyle = EX.navySoft;
      ctx.fillRect(190, 405, 820, 70);
      ctx.restore();
      txt(ctx, 'SOBRE TU INSTRUMENTO', 600, 452, { size: 24, font: 'M800', color: EX.navy, ls: 3 });
    }
    ctx.restore();
    return { x: 600, y: 680, w: 720, h: 360, color: EX.ink, hlColor: EX.goldDeep, size: 78 };
  },
};

// ============================================================== tarjeta de la respuesta (escena 3)
const layoutCache = new Map();
/**
 * Tarjeta «RESPUESTA MODELO»: la respuesta se escribe palabra por palabra con la voz (las palabras clave se
 * subrayan con marcador dorado). Devuelve su rectángulo (para ubicar la ilustración encima).
 */
export function tarjetaRespuesta(ctx, t, { words, tIn, tLabel, hl = [], tag = null, tTag = 0, bottom = 1322, size = 40, nota = 'Ejemplo ilustrativo · adáptalo a tu tesis', tFin = 1e9 }) {
  const w = 964, padX = 52, maxW = w - padX * 2;
  const key = words.map((x) => x[0]).join(' ') + size;
  let L = layoutCache.get(key);
  if (!L) {
    const items = words.map(([wd, tt]) => ({ w: wd, t: tt, hl: hl.includes(norm(wd)) }));
    L = lineas(ctx, items, size, maxW, (it) => (it.hl ? 'M800' : 'M700'));
    layoutCache.set(key, L);
  }
  const lh = size * 1.36;
  const head = 92, foot = 66;
  const h = head + L.lines.length * lh + foot + 16;
  const x = 540, y = bottom - h / 2;
  const rect = { x0: x - w / 2, y0: bottom - h, x1: x + w / 2, y1: bottom, h };
  const k = spring(t - tIn, 2.6, 0.62);
  if (k <= 0.001) return rect;
  ctx.save();
  if (popAt(ctx, x, y, k, 0.82)) {
    const gl = Math.sin(Math.PI * clamp((t - tFin) / 0.7));
    if (gl > 0.01) {
      ctx.save();
      ctx.globalAlpha *= gl;
      ctx.shadowColor = EX.goldBright;
      ctx.shadowBlur = 46;
      rr(ctx, x - w / 2, y - h / 2, w, h, 34);
      ctx.lineWidth = 8;
      ctx.strokeStyle = EX.goldBright;
      ctx.stroke();
      ctx.restore();
    }
    box(ctx, x, y, w, h, { r: 34, shadow: 0.5 });
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, 34);
    ctx.clip();
    ctx.fillStyle = goldH(ctx, x - w / 2, x + w / 2);
    ctx.fillRect(x - w / 2, y - h / 2, w, 12);
    ctx.fillStyle = EX.lineSoft;
    ctx.fillRect(x - w / 2, y + h / 2 - foot, w, foot);
    ctx.restore();
    // cabecera: comillas + «PUEDES RESPONDER» (se enciende con la voz) + condición opcional
    const top = y - h / 2;
    const lp = clamp((t - tLabel + 0.05) / 0.25);
    ctx.save();
    ctx.translate(x - w / 2 + 70, top + 58);
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU);
    ctx.fillStyle = lp > 0.5 ? goldH(ctx, -30, 30) : EX.navySoft;
    ctx.fill();
    txt(ctx, '\u201C', 0, 30, { size: 64, font: 'PF900', color: lp > 0.5 ? EX.navyDark : EX.navyLight });
    ctx.restore();
    txt(ctx, 'PUEDES RESPONDER', x - w / 2 + 116, top + 68, { size: 26, font: 'M900', color: lp > 0.5 ? EX.goldDeep : EX.navyLight, align: 'left', ls: 3 });
    const kf = clamp((t - tFin) / 0.3);
    if (kf > 0 && !tag) {
      const cx = x - w / 2 + 116 + txtW(ctx, 'PUEDES RESPONDER', 26, 'M900', 3) + 34;
      ctx.beginPath(); ctx.arc(cx, top + 58, 20 * E.outBack(kf), 0, TAU);
      ctx.fillStyle = EX.green;
      ctx.fill();
      checkStroke(ctx, cx, top + 58, 22, clamp(kf * 1.4 - 0.3), '#FFFFFF', 4.5);
    }
    if (tag) {
      const kt = spring(t - tTag, 3, 0.55);
      chip(ctx, x + w / 2 - 34, top + 58, tag, { size: 21, h: 48, bg: EX.navy, fg: '#FFFFFF', k: kt, align: 'right', icon: 'cap', iconBg: (a, b) => goldH(ctx, a, b), iconColor: EX.navyDark, shadow: 0.15 });
    }
    // texto
    let ly = top + head + lh * 0.74;
    for (const ln of L.lines) {
      let cx = x - w / 2 + padX;
      for (const it of ln.items) {
        const a = clamp((t - it.t + 0.05) / 0.14);
        if (a > 0.001) {
          if (it.hl) {
            const mp = E.outCubic(clamp((t - it.t - 0.02) / 0.32));
            ctx.fillStyle = 'rgba(240,207,122,0.55)';
            rr(ctx, cx - 6, ly - size * 0.78, (it.width + 12) * mp, size * 1.02, 8);
            ctx.fill();
          }
          ctx.save();
          ctx.globalAlpha *= a;
          txt(ctx, it.w, cx, ly + (1 - E.outCubic(a)) * 10, { size, font: it.hl ? 'M800' : 'M700', color: EX.ink, align: 'left' });
          ctx.restore();
        }
        cx += it.width + L.sp;
      }
      ly += lh;
    }
    // nota al pie
    const fy = y + h / 2 - foot / 2;
    ctx.beginPath(); ctx.arc(x - w / 2 + 58, fy, 15, 0, TAU);
    ctx.fillStyle = EX.goldDeep;
    ctx.fill();
    txt(ctx, 'i', x - w / 2 + 58, fy + 8, { size: 22, font: 'M900', color: '#FFFFFF' });
    txt(ctx, nota, x - w / 2 + 86, fy + 8, { size: 23, font: 'M700', color: EX.muted, align: 'left' });
  }
  ctx.restore();
  return rect;
}

// ============================================================== cierre
/** Cierre de la serie: panel blanco con el logo que se arma, el lema, el sello CEA EXPLICA y el contacto. */
export function cierreJurado(ctx, t, tIn) {
  const k = spring(t - tIn, 2.6, 0.6);
  if (k <= 0.001) return;
  const P = { x: 540, y: 790, w: 940, h: 1000 };
  ctx.save();
  if (popAt(ctx, P.x, P.y, k, 0.85)) {
    box(ctx, P.x, P.y, P.w, P.h, { r: 44, shadow: 0.45 });
    ctx.save();
    rr(ctx, P.x - P.w / 2, P.y - P.h / 2, P.w, P.h, 44);
    ctx.clip();
    ctx.fillStyle = goldH(ctx, P.x - P.w / 2, P.x + P.w / 2);
    ctx.fillRect(P.x - P.w / 2, P.y - P.h / 2, P.w, 14);
    ctx.restore();
    const top = P.y - P.h / 2;
    logoBands(ctx, t, tIn + 0.1, { cx: P.x, cy: top + 210, w: 430 });
    ctx.fillStyle = EX.line;
    ctx.fillRect(P.x - 300, top + 400, 600 * E.outCubic(prog(t, tIn + 0.4, 0.4)), 2);
    // lema
    const l1 = 'Prepárate para responder', l2a = 'con ', l2b = 'seguridad.';
    const p1 = E.outCubic(prog(t, tIn + 0.45, 0.4)), p2 = E.outCubic(prog(t, tIn + 0.62, 0.4));
    ctx.save();
    ctx.globalAlpha *= p1;
    txt(ctx, l1, P.x, top + 498 + (1 - p1) * 16, { size: 54, font: 'M900', color: EX.ink });
    ctx.restore();
    if (p2 > 0) {
      ctx.save();
      ctx.globalAlpha *= p2;
      const wa = txtW(ctx, l2a, 54, 'M900'), wb = txtW(ctx, l2b, 54, 'M900');
      const x0 = P.x - (wa + wb) / 2, yy = top + 566 + (1 - p2) * 16;
      txt(ctx, l2a, x0, yy, { size: 54, font: 'M900', color: EX.ink, align: 'left' });
      ctx.fillStyle = 'rgba(240,207,122,0.5)';
      rr(ctx, x0 + wa - 6, yy - 42, (wb + 12) * E.outCubic(prog(t, tIn + 0.85, 0.35)), 52, 8);
      ctx.fill();
      txt(ctx, l2b, x0 + wa, yy, { size: 54, font: 'M900', color: EX.goldDeep, align: 'left' });
      ctx.restore();
    }
    // sello CEA EXPLICA
    const ks = spring(t - tIn - 0.95, 3, 0.5);
    if (ks > 0.001) {
      ctx.save();
      ctx.translate(P.x, top + 680);
      ctx.scale(ks, ks);
      const lbl = 'CEA EXPLICA';
      const lw = txtW(ctx, lbl, 34, 'M900', 6) + 110;
      rr(ctx, -lw / 2, -40, lw, 80, 40);
      ctx.fillStyle = EX.navy;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = gold(ctx, -lw / 2, 0, lw / 2, 0);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-lw / 2 + 42, 0, 10, 0, TAU);
      ctx.fillStyle = EX.goldBright;
      ctx.fill();
      txt(ctx, lbl, -lw / 2 + 68, 13, { size: 34, font: 'M900', color: EX.goldBright, align: 'left', ls: 6 });
      ctx.restore();
    }
    // contacto
    const kc = clamp((t - tIn - 1.2) / 0.4);
    if (kc > 0) {
      ctx.save();
      ctx.globalAlpha *= kc;
      const yy = P.y + P.h / 2 - 82;
      ctx.fillStyle = EX.lineSoft;
      rr(ctx, P.x - P.w / 2 + 40, yy - 50, P.w - 80, 100, 50);
      ctx.fill();
      ctx.beginPath(); ctx.arc(P.x - 330, yy, 28, 0, TAU);
      ctx.fillStyle = '#25A35A';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, P.x - 345, yy - 13, 30, 22, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(P.x - 338, yy + 7); ctx.lineTo(P.x - 345, yy + 18); ctx.lineTo(P.x - 330, yy + 8); ctx.fill();
      txt(ctx, WHATSAPP, P.x - 290, yy + 12, { size: 34, font: 'M900', color: EX.ink, align: 'left', ls: 1 });
      globe(ctx, P.x + 70, yy, 22);
      txt(ctx, WEB, P.x + 104, yy + 11, { size: 30, font: 'M800', color: EX.ink, align: 'left' });
      ctx.restore();
    }
  }
  ctx.restore();
}

// ============================================================== storyboard común
const IDS = ['s1_gancho', 's2_pregunta', 's3_respuesta', 's4_consejo'];

/**
 * Arma el storyboard de un video de la serie. G (guion) define: salida, patron, tema, titulo, gancho(),
 * marco (+ marcoOpts), clavesPregunta, claves (respuesta), respuesta(), consejoTitulo, consejo(), buho(), sfx().
 * Las funciones de escena reciben (ctx, t, A) con A = { T, M: [M1..M4], S: [S1..S4], zona, card, cue }.
 */
export function juradoStoryboard(tl, G) {
  const S = IDS.map((id) => tl.segments.find((s) => s.id === id));
  const M = S.map((s) => s.marks);
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);
  const SUBS = buildSubs({ segments: [S[0], S[3]] });

  const T = {};
  T.sw = [0, S[1].speechStart - 0.3, S[2].speechStart - 0.34, S[3].speechStart - 0.22, S[3].speechEnd + 0.38];
  T.end = T.sw[4];
  T.final = END - 1.35;
  // música (build_music_cea): intro tensa con el gancho y la pregunta, el groove entra con la respuesta, quiebre en el
  // consejo, subida y acorde final con el logo
  T.soft = 1;
  T.warn = 0.55;
  T.morph = T.step1 = S[2].speechStart - 0.06;
  T.recuerda = S[3].speechStart - 0.1;
  T.brk = 1.2;
  T.build = Math.max(T.recuerda + T.brk + 0.6, S[3].speechEnd - 1.2);
  T.fills = [G.relleno ? G.relleno(M[2]) : (S[2].speechStart + S[2].speechEnd) / 2];

  // palabras de la pregunta (sin «El jurado te pregunta:») y de la respuesta (sin «Puedes responder…:»)
  const w2 = S[1].words;
  const q0 = Math.max(0, w2.findIndex(([w]) => w.startsWith('¿')));
  const QWORDS = w2.slice(q0);
  const w3 = S[2].words;
  const a0 = w3.findIndex(([w]) => w.endsWith(':')) + 1;
  const AWORDS = w3.slice(a0);
  const lead = w3.slice(0, a0);
  const condicion = lead.length > 2 ? lead.slice(2).map(([w]) => w.replace(/[,:]/g, '')).join(' ') : null;
  const TAG = condicion ? condicion[0].toUpperCase() + condicion.slice(1) : null;
  const tTag = lead.length > 2 ? lead[2][1] : 0;
  T.qEnd = S[1].speechEnd;
  T.card = S[2].speechStart - 0.1;
  T.aFin = Math.max(AWORDS.length ? AWORDS[AWORDS.length - 1][1] + 0.3 : 0, S[2].speechEnd - 0.05);

  let ctx = null;
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  const A = { T, M, S, cue, END };

  // ------------------------------------------------------------ escenas
  function scene1(t) {
    kicker(ctx, t, { text: G.tema, icon: G.temaIcono || 'question', tIn: 0.08 });
    const yb = titular(ctx, t, { text: G.titulo, tIn: 0.18, size: G.tituloSize || 86 });
    G.gancho(ctx, t, { ...A, zona: { y0: yb + 40, y1: 1190 } });
  }

  function scene2(t) {
    const t0 = T.sw[1];
    kicker(ctx, t, { text: 'PREGUNTA DEL JURADO', icon: 'mic', tIn: t0 + 0.05 });
    const r = MARCOS[G.marco](ctx, t, t0, G.marcoOpts || {});
    // mientras la voz dice «El jurado te pregunta:», el marco «escribe» (tres puntos que saltan)
    const tq0 = QWORDS.length ? QWORDS[0][1] : t0;
    const ty = clamp((t - t0 - 0.35) / 0.2) * (1 - clamp((t - tq0 + 0.12) / 0.12));
    if (ty > 0.001) {
      for (let i = 0; i < 3; i++) {
        const b = Math.max(0, Math.sin((t * 2.6 - i * 0.18) * TAU));
        ctx.beginPath(); ctx.arc(r.x + (i - 1) * 46, r.y - b * 16, 14, 0, TAU);
        ctx.fillStyle = rgba(r.color === '#FFFFFF' ? '#FFFFFF' : EX.navyLight, ty * (0.45 + 0.4 * b));
        ctx.fill();
      }
    }
    textoVoz(ctx, t, QWORDS, { x: r.x, y: r.y, w: r.w, h: r.h, size: r.size, color: r.color, hl: (G.clavesPregunta || []).map(norm), hlColor: r.hlColor });
    // sello de la serie: «¿Qué responderías?»
    const kq = spring(t - T.qEnd + 0.25, 3, 0.5);
    if (kq > 0.001) {
      ctx.save();
      ctx.translate(540, 1262);
      ctx.rotate(-0.025 + Math.sin(t * 2.2) * 0.012);
      chip(ctx, 0, 0, '¿Qué responderías?', { size: 40, h: 92, bg: (a, b) => goldH(ctx, a, b), fg: EX.navyDark, k: kq, icon: 'question', iconBg: EX.navyDark, iconColor: EX.goldBright, shadow: 0.4 });
      ctx.restore();
    }
  }

  function scene3(t) {
    const t0 = T.sw[2];
    kicker(ctx, t, { text: 'RESPUESTA MODELO', icon: 'quote', tIn: t0 + 0.05 });
    const card = tarjetaRespuesta(ctx, t, { words: AWORDS, tIn: T.card, tLabel: S[2].speechStart, hl: (G.claves || []).map(norm), tag: TAG, tTag, tFin: T.aFin });
    G.respuesta(ctx, t, { ...A, zona: { y0: 300, y1: card.y0 - 26 }, card });
  }

  function scene4(t) {
    const t0 = T.sw[3];
    kicker(ctx, t, { text: G.consejoTitulo || 'CONSEJO', icon: 'bulb', tIn: t0 + 0.05 });
    G.consejo(ctx, t, { ...A, zona: { y0: 320, y1: 1190 } });
  }

  // ------------------------------------------------------------ búho
  const KEYS = G.buho(M, T, S);
  function owl(t) {
    drawBuho(ctx, { ...OWL, t, keys: KEYS, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.8 });
    for (const tk of [T.card + 0.1, S[3].speechStart, T.end + 1.0]) {
      sparkBurst(ctx, t, tk, OWL.x, OWL.y - 220, { n: 9, dist: 260, color: EX.goldBright, seed: Math.round(tk * 10), size: 16, dur: 0.65 });
    }
  }

  function renderFrame(c, t) {
    ctx = c;
    bgExplica(ctx, t, { pattern: G.patron });
    let i = 0;
    while (i + 1 < T.sw.length && t >= T.sw[i + 1]) i++;
    const [sx, sy] = G.temblor ? shake(t, G.temblor(M, T), 16, 0.4) : [0, 0];
    ctx.save();
    ctx.translate(sx, sy);
    if (i === 0) scene1(t);
    else if (i === 1) scene2(t);
    else if (i === 2) scene3(t);
    else if (i === 3) scene4(t);
    else cierreJurado(ctx, t, T.end + 0.05);
    ctx.restore();
    for (let k = 1; k < T.sw.length; k++) wipe(ctx, t, T.sw[k]);
    topBar(ctx, t, { end: END, label: SERIE });
    drawSubs(ctx, t, SUBS);
    owl(t);
  }

  // ------------------------------------------------------------ efectos comunes (+ los del guion)
  cue(0.02, 'swipe', { gain: 0.35 });
  T.sw.slice(1).forEach((s) => cue(s - 0.3, 'whoosh', { dur: 0.5, gain: 0.4 }));
  cue(T.sw[1] + 0.1, G.marco === 'microfono' || G.marco === 'jurado' ? 'mic_on' : 'pop_big', { gain: 0.3 });
  cue(T.qEnd - 0.25, 'pop_big', { gain: 0.34 });
  cue(T.qEnd - 0.15, 'boing', { gain: 0.16 });
  cue(T.card, 'swipe', { gain: 0.3 });
  if (TAG) cue(tTag, 'pop', { gain: 0.28, pan: 0.35 });
  AWORDS.filter(([w]) => (G.claves || []).map(norm).includes(norm(w))).forEach(([, tt], i) => cue(tt + 0.02, 'scribble', { dur: 0.3, gain: 0.16, pan: [-0.3, 0, 0.3][i % 3] }));
  cue(T.aFin, 'success_small', { gain: 0.22 });
  cue(T.end + 0.05, 'logo', { gain: 0.6 });
  cue(T.end + 1.0, 'shimmer', { gain: 0.3 });
  G.sfx(cue, M, T, S);

  return { T, renderFrame, cues, duration: END, output: `${G.salida}_${Math.round(END)}s_9x16.mp4`, crf: 20 };
}
