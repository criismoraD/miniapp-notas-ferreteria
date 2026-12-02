// GROUP CEA · serie «EL JURADO PREGUNTA – NIVEL 2» (9:16, 1080×1920, ~45 s, con el búho).
//
// Estética 3D: cada video es una secuencia de sets three.js (src/tres/jurado2/vNN.js) que se dibuja en Chromium sin
// pantalla (src/lib/tres.mjs); aquí, en Node, se le superponen las piezas 2D nítidas:
//  · cabecera «EL JURADO PREGUNTA · NIVEL 2» con el isotipo;
//  · subtítulos karaoke arriba (17–23 % de la altura): la palabra que suena, blanca y un poco más grande; las ya dichas,
//    blancas; las que vienen, tenues; las palabras clave en dorado dentro de un recuadro de selección con tiradores;
//  · etiqueta «PREGUNTA DEL JURADO» en las preguntas al aire (sin adelantar la respuesta);
//  · tarjeta de RESPUESTA MODELO: el texto completo se queda en pantalla toda la respuesta, se ilumina con la voz y
//    resalta sus palabras clave; al pie, «Respuesta orientativa: adáptala a tu investigación»;
//  · cierre: tarjeta blanca con el logo oficial que se arma por bandas, el lema con la voz, sello «CEA EXPLICA»,
//    WhatsApp y web.
// El búho 3D (presentador) va dentro del render: habla con la voz (pico), parpadea, se balancea, cambia de expresión
// con un cambio seco y hace gestos; se ubica abajo a la derecha, abajo a la izquierda en las respuestas y al centro
// en el cierre (nunca debajo de una pieza 2D).
import { createCanvas } from '@napi-rs/canvas';
import { clamp, E, lerp, prog, spring, TAU } from '../core.mjs';
import { rr } from '../draw.mjs';
import { registerCeaFonts, loadCeaLogos, LOGO } from './brand.mjs';
import { waButton, webPill, logoBands } from './cierre.mjs';
import { voiceCurves, loadBuho, drawBuho, EXPRESIONES } from './buho.mjs';
import { abrirMotor3D } from '../tres.mjs';
import { componerDesenfoque } from './jurado2/rodaje.mjs';
import { polvo, trazos, vineta, destello, halo, sombraSuelo } from './jurado2/escenas.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

export const W = 1080, H = 1920;
export const C2 = { navy: '#0B2E59', navyD: '#061B3A', navyN: '#030E22', oro: '#C89B3C', oroL: '#F2C96A', oroD: '#8F6A22',
  blanco: '#FFFFFF', tenue: 'rgba(255,255,255,0.42)', gris: '#A9B8D3', papel: '#FBF7EE', tinta: '#0B1B33' };
/** Normaliza una palabra (sin tildes, minúsculas, sin puntuación). */
export const norm = (w) => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]/g, '');

const medidor = createCanvas(8, 8).getContext('2d');
function ancho(s, size, font = 'M800', ls = 0) {
  medidor.font = `${size}px ${font}`;
  medidor.letterSpacing = `${ls}px`;
  return medidor.measureText(s).width;
}
function oroGrad(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#B8892F'); g.addColorStop(0.45, '#F3CD6E'); g.addColorStop(1, '#C8953A');
  return g;
}

// ============================================================== palabras y claves
/** Palabras de un segmento con el texto del subtítulo (sub) y los tiempos de la voz: [{ w, n, t, fin }]. */
function palabras(sg) {
  const toks = String(sg.sub || sg.text).split(/\s+/).filter(Boolean);
  const out = sg.words.map(([w, t], i) => ({ w: toks.length === sg.words.length ? toks[i] : w, t }));
  out.forEach((p, i) => { p.n = norm(p.w); p.fin = i + 1 < out.length ? out[i + 1].t : sg.speechEnd; });
  return out;
}

/** Marca las palabras clave (frases de una o más palabras); cada grupo recibe un id para dibujar un solo recuadro. */
export function marcarClaves(pals, frases = []) {
  let gid = 0;
  for (const f of frases) {
    const fn = f.split(/\s+/).map(norm);
    for (let i = 0; i + fn.length <= pals.length; i++) {
      if (fn.every((x, j) => pals[i + j].n === x) && pals.slice(i, i + fn.length).every((p) => p.kw == null)) {
        gid++;
        for (let j = 0; j < fn.length; j++) pals[i + j].kw = gid;
        break;
      }
    }
  }
  return pals;
}

const FUNCION = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'lo', 'tu', 'tus', 'mi', 'mis', 'su', 'sus', 'y', 'e', 'o', 'que',
  'con', 'para', 'por', 'a', 'al', 'en', 'se', 'te', 'un', 'una', 'si', 'esa', 'ese', 'esta', 'este']);

/** Trozos de subtítulo de 2–5 palabras (corta en la puntuación y respeta las frases clave). */
export function trozos(pals, { maxCh = 22, maxPal = 5 } = {}) {
  const out = [];
  let cur = [];
  const cerrar = () => { if (cur.length) out.push(cur); cur = []; };
  pals.forEach((p, i) => {
    const largo = cur.reduce((a, q) => a + q.w.length + 1, 0) + p.w.length;
    const mismaClave = cur.length && p.kw != null && cur[cur.length - 1].kw === p.kw;
    if (cur.length && !mismaClave && (largo > maxCh || cur.length >= maxPal)) cerrar();
    cur.push(p);
    const sig = pals[i + 1];
    const corta = /[.,:;?!]$/.test(p.w) && !(sig && sig.kw != null && sig.kw === p.kw);
    if (corta && (cur.length >= 2 || largo > 8)) cerrar();
  });
  cerrar();
  // un trozo no termina en palabra funcional («las teorías de» → «de tu tesis»)
  for (let i = 0; i + 1 < out.length; i++) {
    const z = out[i];
    while (z.length > 1 && FUNCION.has(z[z.length - 1].n) && !/[.,:;?!]$/.test(z[z.length - 1].w)) out[i + 1].unshift(z.pop());
  }
  // no dejar una palabra sola al final si cabe en el trozo anterior
  for (let i = out.length - 1; i > 0; i--) {
    if (out[i].length === 1 && out[i - 1].length < maxPal && !/[.,:;?!]$/.test(out[i - 1][out[i - 1].length - 1].w)) {
      out[i - 1].push(...out[i]); out.splice(i, 1);
    }
  }
  return out;
}

// ============================================================== piezas 2D
/** Recuadro de selección (como en un editor) con tiradores en las esquinas. */
function seleccion(ctx, x, y, w, h, k) {
  if (k <= 0.001) return;
  ctx.save();
  const cx = x + w / 2, cy = y + h / 2;
  ctx.translate(cx, cy);
  const s = lerp(1.18, 1, E.outBack ? E.outBack(clamp(k)) : E.outCubic(clamp(k)));
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(k * 1.6);
  ctx.fillStyle = 'rgba(242,201,106,0.16)';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = C2.oroL;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  const q = 13;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect((sx * w) / 2 - q / 2, (sy * h) / 2 - q / 2, q, q);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = C2.oro;
    ctx.strokeRect((sx * w) / 2 - q / 2, (sy * h) / 2 - q / 2, q, q);
  }
  ctx.restore();
}

/** Cabecera: isotipo + «EL JURADO PREGUNTA» + chip dorado «NIVEL 2». */
function cabecera(ctx, t, { tIn = 0.1, tOut = Infinity, y = 118, nivel = 'NIVEL 2' } = {}) {
  const k = clamp(Math.min(spring(t - tIn, 2.2, 0.7), 1 - prog(t, tOut, 0.35)));
  if (k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= k;
  ctx.translate(0, (1 - k) * -30);
  const t1 = 'EL JURADO PREGUNTA', t2 = nivel;
  const w1 = ancho(t1, 30, 'M800', 3), w2 = ancho(t2, 26, 'M900', 2);
  const iso = 54, gap = 16, padC = 18;
  const wTot = iso + gap + w1 + gap + w2 + padC * 2;
  let x = 540 - wTot / 2;
  ctx.shadowColor = 'rgba(0,8,30,0.6)'; ctx.shadowBlur = 16;
  const img = LOGO.isoNeg;
  const ih = (iso * img.height) / img.width;
  ctx.drawImage(img, x, y - ih / 2, iso, ih);
  x += iso + gap;
  ctx.font = '30px M800'; ctx.letterSpacing = '3px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(t1, x, y + 2);
  ctx.shadowColor = 'transparent';
  x += w1 + gap;
  rr(ctx, x, y - 23, w2 + padC * 2, 46, 23);
  ctx.fillStyle = oroGrad(ctx, x, y - 23, x + w2 + padC * 2, y + 23);
  ctx.fill();
  ctx.font = '26px M900'; ctx.letterSpacing = '2px';
  ctx.fillStyle = C2.navyD;
  ctx.fillText(t2, x + padC, y + 2);
  ctx.restore();
}

/** Etiqueta con micrófono: «PREGUNTA DEL JURADO» (o el texto que se pase). */
function etiqueta(ctx, t, { texto, tIn, tOut, y = 246, icono = 'mic', borde = null }) {
  const k = Math.min(spring(t - tIn, 2.6, 0.55), 1 - E.inCubic(prog(t, tOut - 0.3, 0.3)));
  if (k <= 0.01) return;
  ctx.save();
  const w = ancho(texto, 28, 'M800', 3) + 120, h = 60;
  ctx.translate(540, y);
  ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
  ctx.globalAlpha *= clamp(k * 1.5);
  ctx.shadowColor = 'rgba(0,8,30,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
  rr(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = 'rgba(6,27,58,0.92)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = borde || oroGrad(ctx, -w / 2, 0, w / 2, 0);
  ctx.stroke();
  // ícono en un círculo dorado
  const cx = -w / 2 + 34;
  ctx.beginPath(); ctx.arc(cx, 0, 22, 0, TAU);
  ctx.fillStyle = oroGrad(ctx, cx - 22, -22, cx + 22, 22);
  ctx.fill();
  ctx.strokeStyle = C2.navyD; ctx.fillStyle = C2.navyD; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  if (icono === 'mic') {
    rr(ctx, cx - 6, -13, 12, 18, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, -2, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 8); ctx.lineTo(cx, 14); ctx.stroke();
  } else if (icono === 'birrete') {          // (Nivel 3) el tesista
    ctx.beginPath(); ctx.moveTo(cx - 15, -3); ctx.lineTo(cx, -10); ctx.lineTo(cx + 15, -3); ctx.lineTo(cx, 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 8, 1); ctx.lineTo(cx - 8, 8); ctx.quadraticCurveTo(cx, 13, cx + 8, 8); ctx.lineTo(cx + 8, 1); ctx.fill();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + 13, -3); ctx.lineTo(cx + 13, 9); ctx.stroke();
  } else if (icono === 'buho') {             // (Nivel 3) el búho
    ctx.beginPath(); ctx.moveTo(cx - 13, -12); ctx.lineTo(cx - 9, -2); ctx.lineTo(cx - 15, -2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 13, -12); ctx.lineTo(cx + 9, -2); ctx.lineTo(cx + 15, -2); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 6, 1, 5.5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 6, 1, 5.5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 3, 8); ctx.lineTo(cx + 3, 8); ctx.lineTo(cx, 13); ctx.closePath(); ctx.fill();
  } else {
    ctx.font = '30px M900'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(icono, cx, 2);
  }
  ctx.font = '28px M800'; ctx.letterSpacing = '3px'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(texto, -w / 2 + 72, 2);
  ctx.restore();
}

// ------------------------------------------------------------------ subtítulos karaoke
export const SUB = { size: 66, font: 'M800', maxW: 950, y: 362, lh: 86 };

/** Posición de cada palabra de un trozo (1 o 2 renglones); pos.anchos = ancho de cada renglón (para validar). */
export function maquetarTrozo(tz) {
  const sp = ancho(' ', SUB.size, SUB.font) + 6;
  const AIRE = 14;
  const antes = tz.map((p, i) => (p.kw != null && (i === 0 || tz[i - 1].kw !== p.kw) ? AIRE : 0));
  const despues = tz.map((p, i) => (p.kw != null && (i === tz.length - 1 || tz[i + 1].kw !== p.kw) ? AIRE : 0));
  const wr = tz.map((p) => ancho(p.w, SUB.size, SUB.font));
  const ws = wr.map((w, i) => w + antes[i] + despues[i]);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (tz.length - 1);
  let lineas = [tz.map((_, i) => i)];
  if (total > SUB.maxW && tz.length > 1) {
    // dos líneas lo más parejas posible (sin partir una frase clave)
    let mejor = null;
    for (let c = 1; c < tz.length; c++) {
      if (tz[c].kw != null && tz[c].kw === tz[c - 1].kw) continue;
      const a = ws.slice(0, c).reduce((x, y) => x + y, 0) + sp * (c - 1);
      const b = ws.slice(c).reduce((x, y) => x + y, 0) + sp * (tz.length - c - 1);
      const m = Math.max(a, b);
      if (!mejor || m < mejor.m) mejor = { c, m };
    }
    // (si todo el trozo es una sola frase clave que no cabe, se parte igual por su punto más parejo)
    if (!mejor) {
      for (let c = 1; c < tz.length; c++) {
        const m = Math.max(ws.slice(0, c).reduce((x, y) => x + y, 0), ws.slice(c).reduce((x, y) => x + y, 0));
        if (!mejor || m < mejor.m) mejor = { c, m };
      }
    }
    lineas = [[...Array(mejor.c).keys()], [...Array(tz.length - mejor.c).keys()].map((i) => i + mejor.c)];
  }
  const pos = [];
  pos.anchos = [];
  lineas.forEach((ix, li) => {
    const wl = ix.reduce((a, i) => a + ws[i], 0) + sp * (ix.length - 1);
    pos.anchos.push(wl);
    let x = 540 - wl / 2;
    const y = SUB.y + (li - (lineas.length - 1) / 2) * SUB.lh;
    for (const i of ix) { pos[i] = { x: x + antes[i], y, w: wr[i] }; x += ws[i] + sp; }
  });
  return pos;
}

function veloSub(ctx, a) {
  if (a <= 0.01) return;
  const g = ctx.createLinearGradient(0, 196, 0, 560);
  g.addColorStop(0, 'rgba(3,14,34,0)');
  g.addColorStop(0.32, `rgba(3,14,34,${0.5 * a})`);
  g.addColorStop(0.62, `rgba(3,14,34,${0.5 * a})`);
  g.addColorStop(1, 'rgba(3,14,34,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 196, W, 364);
}

function dibujarTrozo(ctx, t, tz, pos, tIn, tOut) {
  const kIn = E.outCubic(prog(t, tIn, 0.14)), kOut = 1 - prog(t, tOut - 0.08, 0.1);
  const a = Math.min(kIn, kOut);
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const s0 = lerp(0.92, 1, kIn);
  ctx.translate(540, SUB.y); ctx.scale(s0, s0); ctx.translate(-540, -SUB.y);
  // recuadros de las palabras clave ya dichas (uno por grupo)
  const grupos = new Map();
  tz.forEach((p, i) => {
    if (p.kw == null) return;
    const g = grupos.get(p.kw) || { t: p.t, x0: Infinity, x1: -Infinity, y: pos[i].y, lineas: new Set() };
    g.x0 = Math.min(g.x0, pos[i].x); g.x1 = Math.max(g.x1, pos[i].x + pos[i].w); g.lineas.add(pos[i].y);
    grupos.set(p.kw, g);
  });
  for (const g of grupos.values()) {
    if (g.lineas.size > 1) continue;
    seleccion(ctx, g.x0 - 14, g.y - SUB.size * 0.62, g.x1 - g.x0 + 28, SUB.size * 1.2, prog(t, g.t - 0.04, 0.2));
  }
  ctx.font = `${SUB.size}px ${SUB.font}`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  tz.forEach((p, i) => {
    const { x, y, w } = pos[i];
    const dicha = t >= p.t - 0.03;
    const actual = dicha && t < p.fin;
    const s = actual ? 1 + 0.04 * E.outCubic(prog(t, p.t - 0.03, 0.1)) : 1;
    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,8,30,0.85)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3;
    if (p.kw != null && dicha) ctx.fillStyle = oroGrad(ctx, -w / 2, -30, w / 2, 30);
    else ctx.fillStyle = dicha ? '#FFFFFF' : C2.tenue;
    ctx.fillText(p.w, -w / 2, 4);
    ctx.restore();
  });
  ctx.restore();
}

// ------------------------------------------------------------------ tarjeta de respuesta modelo
const CARD = { x: 54, w: 972, pad: 44, size: 47, font: 'M700', lh: 66, base: 1574 };

function maquetarRespuesta(pals, lead) {
  // lead: cuántas palabras iniciales son la entrada («Puedes decir:», «Responde:»); el resto va entre comillas
  const items = pals.map((p, i) => ({ ...p, entrada: i < lead, txt: p.w }));
  if (items.length > lead) {
    items[lead].txt = '«' + items[lead].txt;
    const u = items[items.length - 1];
    u.txt = u.txt + '»';
  }
  const maxW = CARD.w - CARD.pad * 2;
  const sp = ancho(' ', CARD.size, CARD.font);
  const AIRE = 9;
  items.forEach((it, i) => {
    it.antes = it.kw != null && (i === 0 || items[i - 1].kw !== it.kw) ? AIRE : 0;
    it.despues = it.kw != null && (i === items.length - 1 || items[i + 1].kw !== it.kw) ? AIRE : 0;
  });
  const lineas = [];
  let cur = [], cw = 0;
  for (const it of items) {
    it.ancho = ancho(it.txt, CARD.size, it.entrada ? 'M600' : CARD.font);
    const wi = it.ancho + it.antes + it.despues;
    if (cur.length && cw + sp + wi > maxW) { lineas.push({ items: cur, w: cw }); cur = []; cw = 0; }
    cw += (cur.length ? sp : 0) + wi;
    cur.push(it);
  }
  if (cur.length) lineas.push({ items: cur, w: cw });
  const hCab = 58, gap1 = 30, gap2 = 26, hPie = 36;
  const h = CARD.pad + hCab + gap1 + lineas.length * CARD.lh + gap2 + hPie + CARD.pad - 8;
  const y0 = CARD.base - h;
  lineas.forEach((ln, li) => {
    let x = CARD.x + CARD.pad;
    const y = y0 + CARD.pad + hCab + gap1 + li * CARD.lh + CARD.lh / 2;
    for (const it of ln.items) { it.x = x + it.antes; it.y = y; x += it.antes + it.ancho + it.despues + sp; }
  });
  return { items, lineas, h, y0, yPie: y0 + h - CARD.pad + 8 - hPie / 2, yCab: y0 + CARD.pad + hCab / 2 };
}

function tarjetaRespuesta(ctx, t, R) {
  const { tIn, tOut } = R;
  const kIn = spring(t - tIn, 2.0, 0.72), kOut = 1 - E.inCubic(prog(t, tOut - 0.32, 0.32));
  const k = Math.min(clamp(kIn), kOut);
  if (k <= 0.01) return;
  const L = R.lay;
  ctx.save();
  ctx.globalAlpha *= k;
  ctx.translate(0, (1 - clamp(kIn)) * 90 + (1 - kOut) * 60);
  // vidrio azul con borde dorado
  ctx.shadowColor = 'rgba(0,6,22,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  rr(ctx, CARD.x, L.y0, CARD.w, L.h, 36);
  ctx.fillStyle = 'rgba(5,22,50,0.9)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = oroGrad(ctx, CARD.x, L.y0, CARD.x + CARD.w, L.y0 + L.h);
  ctx.stroke();
  // brillo que recorre el borde superior al entrar
  const gp = prog(t, tIn + 0.15, 0.9);
  if (gp > 0 && gp < 1) {
    ctx.save();
    rr(ctx, CARD.x, L.y0, CARD.w, L.h, 36); ctx.clip();
    const gx = CARD.x - 200 + (CARD.w + 400) * E.inOutCubic(gp);
    const g = ctx.createLinearGradient(gx - 160, 0, gx + 160, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,236,190,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(CARD.x, L.y0, CARD.w, L.h);
    ctx.restore();
  }
  // cabecera: chip dorado «RESPUESTA MODELO»
  const chip = 'RESPUESTA MODELO';
  const wc = ancho(chip, 26, 'M900', 3) + 96;
  const xc = CARD.x + CARD.pad - 6, yc = L.yCab;
  rr(ctx, xc, yc - 27, wc, 54, 27);
  ctx.fillStyle = oroGrad(ctx, xc, yc - 27, xc + wc, yc + 27);
  ctx.fill();
  ctx.beginPath(); ctx.arc(xc + 30, yc, 17, 0, TAU); ctx.fillStyle = C2.navyD; ctx.fill();
  ctx.strokeStyle = C2.oroL; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(xc + 22, yc + 1); ctx.lineTo(xc + 28, yc + 7); ctx.lineTo(xc + 39, yc - 6); ctx.stroke();
  ctx.font = '26px M900'; ctx.letterSpacing = '3px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = C2.navyD;
  ctx.fillText(chip, xc + 60, yc + 2);
  ctx.letterSpacing = '0px';
  // grupos de palabras clave (recuadro por línea)
  const grupos = new Map();
  for (const it of L.items) {
    if (it.kw == null) continue;
    const key = `${it.kw}_${it.y}`;
    const g = grupos.get(key) || { t: it.t, x0: Infinity, x1: -Infinity, y: it.y };
    g.t = Math.min(g.t, it.t); g.x0 = Math.min(g.x0, it.x); g.x1 = Math.max(g.x1, it.x + it.ancho);
    grupos.set(key, g);
  }
  for (const g of grupos.values()) seleccion(ctx, g.x0 - 10, g.y - CARD.size * 0.66, g.x1 - g.x0 + 20, CARD.size * 1.3, prog(t, g.t - 0.04, 0.2));
  // texto: tenue hasta que suena; la entrada en celeste; las claves en dorado
  for (const it of L.items) {
    const kd = prog(t, it.t - 0.05, 0.12);
    ctx.font = `${CARD.size}px ${it.entrada ? 'M600' : CARD.font}`;
    let color;
    if (it.entrada) color = kd > 0 ? '#9CC3FF' : 'rgba(156,195,255,0.4)';
    else if (it.kw != null && kd > 0) color = oroGrad(ctx, it.x, it.y - 24, it.x + it.ancho, it.y + 24);
    else color = kd > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.34)';
    ctx.save();
    if (kd > 0 && kd < 1) { ctx.globalAlpha *= lerp(0.55, 1, kd); }
    ctx.fillStyle = color;
    ctx.fillText(it.txt, it.x, it.y + 3);
    ctx.restore();
  }
  // pie: aviso orientativo
  const yp = L.yPie;
  ctx.globalAlpha *= clamp(prog(t, tIn + 0.5, 0.4));
  ctx.beginPath(); ctx.arc(CARD.x + CARD.pad + 12, yp, 13, 0, TAU);
  ctx.lineWidth = 2.5; ctx.strokeStyle = C2.gris; ctx.stroke();
  ctx.fillStyle = C2.gris; ctx.font = '19px M800'; ctx.textAlign = 'center';
  ctx.fillText('i', CARD.x + CARD.pad + 12, yp + 1);
  ctx.textAlign = 'left'; ctx.font = '25px M600';
  ctx.fillText('Respuesta orientativa: adáptala a tu investigación real.', CARD.x + CARD.pad + 38, yp + 2);
  ctx.restore();
}

// ------------------------------------------------------------------ cierre
function sello(ctx, cx, cy, k) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  const s = lerp(1.6, 1, clamp(k)) * (k > 1 ? k : 1);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(k * 2);
  ctx.rotate(lerp(-0.08, -0.02, clamp(k)));
  const w = 470, h = 96;
  ctx.shadowColor = 'rgba(1,37,93,0.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h / 2, w, h, 20);
  ctx.fillStyle = C2.navy; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5; ctx.strokeStyle = oroGrad(ctx, -w / 2, 0, w / 2, 0); ctx.stroke();
  rr(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 13);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(242,201,106,0.55)'; ctx.stroke();
  ctx.font = '50px M900'; ctx.letterSpacing = '6px'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const a = 'CEA ', b = 'EXPLICA';
  const wa = ancho(a, 50, 'M900', 6), wb = ancho(b, 50, 'M900', 6);
  const x0 = -(wa + wb) / 2;
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(a, x0, 3);
  ctx.fillStyle = oroGrad(ctx, x0 + wa, -24, x0 + wa + wb, 24); ctx.fillText(b, x0 + wa, 3);
  ctx.restore();
}

function lemaCierre(ctx, t, pals, y, maxW = 950) {
  // «Prepárate para defender tu tesis.» palabra por palabra con la voz; «defender tu tesis» en dorado
  const sp = ancho(' ', 50, 'M800');
  const ws = pals.map((p) => ancho(p.txt, 50, 'M800'));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (pals.length - 1);
  if (total > maxW && pals.length > 1) {     // no cabe en la tarjeta (948 px): dos líneas lo más parejas posible
    let mejor = 1, dif = Infinity;
    for (let c = 1; c < pals.length; c++) {
      const a = ws.slice(0, c).reduce((x, v) => x + v, 0) + sp * (c - 1);
      const b = ws.slice(c).reduce((x, v) => x + v, 0) + sp * (pals.length - c - 1);
      if (Math.max(a, b) < dif) { dif = Math.max(a, b); mejor = c; }
    }
    lemaCierre(ctx, t, pals.slice(0, mejor), y - 32, maxW);
    lemaCierre(ctx, t, pals.slice(mejor), y + 34, maxW);
    return;
  }
  let x = 540 - total / 2;
  ctx.save();
  ctx.font = '50px M800'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  pals.forEach((p, i) => {
    const k = E.outCubic(prog(t, p.t - 0.08, 0.22));
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.translate(0, (1 - k) * 16);
      ctx.fillStyle = p.oro ? oroGrad(ctx, x, y - 26, x + ws[i], y + 26) : C2.navy;
      ctx.fillText(p.txt, x, y);
      if (p.oro) {
        const ku = E.outCubic(prog(t, p.t + 0.05, 0.3));
        ctx.fillStyle = 'rgba(200,155,60,0.35)';
        ctx.fillRect(x - 4, y + 22, (ws[i] + 8 + (i + 1 < pals.length && pals[i + 1].oro ? sp : 0)) * ku, 8);
      }
      ctx.restore();
    }
    x += ws[i] + sp;
  });
  ctx.restore();
}

function cierre(ctx, t, F) {
  const { tIn } = F;
  if (t < tIn - 0.05) return;
  // velo azul sobre el 3D y tarjeta blanca que sube
  const kv = E.outCubic(prog(t, tIn - 0.05, 0.5));
  // (el velo se abre alrededor del búho, que va dentro del render 3D, para no apagarlo)
  const vg = ctx.createRadialGradient(540, 1650, 170, 540, 1650, 360);
  vg.addColorStop(0, 'rgba(3,14,34,0)');
  vg.addColorStop(1, `rgba(3,14,34,${0.45 * kv})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  const ks = spring(t - tIn, 1.6, 0.78);
  const y0 = 286, y1 = 1392, x0 = 66, x1 = 1014;
  ctx.save();
  ctx.translate(0, (1 - ks) * 1200);
  ctx.shadowColor = 'rgba(0,6,22,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rr(ctx, x0, y0, x1 - x0, y1 - y0, 46);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28, 36);
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(200,155,60,0.55)'; ctx.stroke();
  logoBands(ctx, t, tIn + 0.25, { cx: 540, cy: 548, w: 470 });
  lemaCierre(ctx, t, F.lema, 822, F.lemaMaxW);
  sello(ctx, 540, 960, t > F.tSello ? spring(t - F.tSello, 2.6, 0.5) : 0);
  waButton(ctx, 540, 1132, t > F.tWa ? spring(t - F.tWa, 3, 0.5) * 0.94 : 0, t, F.tWa);
  webPill(ctx, 540, 1290, t > F.tWeb ? spring(t - F.tWeb, 3, 0.5) : 0);
  ctx.restore();
}

// ============================================================== storyboard
/**
 * G: { salida, modulo (página 3D), claves { segId: [frases] }, respuestas { segId: nEntrada }, preguntas [segId],
 *      buho(m, sw, fin) → { claves, gestos }, sfx(m, sw, fin) → cues, tFin(m)?, destellos(sw)?, marcasMusica(m, sw)?,
 *      escala?, lemaMaxW? (ancho para partir el lema en dos líneas), lema(m, fin)? → [{ t, txt, oro }] (lema de la
 *      tarjeta de cierre; por defecto, las palabras de la última
 *      frase desde tFin con las 3 últimas en dorado) }
 * G.escenas() puede devolver además sobre(ctx, t) (efectos de pantalla encima de la escena y del búho, debajo de los
 * textos) y encima(ctx, t) (efectos encima de todo, incluso de la tarjeta de cierre).
 */
export function jurado2Storyboard(tl, G) {
  const S = tl.segments;
  const END = tl.duration;
  const porId = Object.fromEntries(S.map((s) => [s.id, s]));
  const m = (id, k) => {
    const v = porId[id]?.marks?.[k];
    if (v == null) throw new Error(`Falta la marca ${id}.${k}`);
    return v;
  };
  // cambios de bloque: un poco antes de que empiece cada frase (nunca antes de que termine la anterior)
  const sw = [0];
  for (let k = 1; k < S.length; k++) sw.push(Math.max(S[k - 1].speechEnd + 0.05, S[k].speechStart - 0.22));
  sw.push(END);
  const ultimo = S[S.length - 1];
  const tFin = G.tFin ? G.tFin(m) : ultimo.speechStart + 0.9;   // entra la tarjeta de cierre

  // ---- textos
  const subs = [];
  const velos = [];
  const tarjetas = [];
  S.forEach((sg, k) => {
    if (G.sinSubtitulo?.includes(sg.id)) return;      // (p. ej. la palabra de alerta del Nivel 3, que va en grande)
    const pals = marcarClaves(palabras(sg), G.claves?.[sg.id] || []);
    if (G.respuestas && G.respuestas[sg.id] != null) {
      tarjetas.push({ tIn: sw[k] + 0.12, tOut: sw[k + 1], lay: maquetarRespuesta(pals, G.respuestas[sg.id]) });
      return;
    }
    const usar = sg === ultimo ? pals.filter((p) => p.t < tFin - 0.1) : pals;
    const tz = trozos(usar);
    tz.forEach((z, i) => {
      const tIn = z[0].t - 0.12;
      let tOut = i + 1 < tz.length ? tz[i + 1][0].t - 0.12 : sg.speechEnd + 0.35;
      if (sg === ultimo) tOut = Math.min(tOut, tFin + 0.1);
      if (k + 1 < S.length) tOut = Math.min(tOut, sw[k + 1] + 0.05);
      subs.push({ tz: z, pos: maquetarTrozo(z), tIn, tOut });
    });
    if (tz.length) velos.push({ tIn: tz[0][0].t - 0.2, tOut: subs[subs.length - 1].tOut });
  });
  const etiquetas = G.etiquetas ? G.etiquetas(m, sw, S) : (G.preguntas || []).map((id, i) => {
    const k = S.findIndex((s) => s.id === id);
    return { texto: G.preguntas.length > 1 ? `PREGUNTA DEL JURADO · ${i + 1}` : 'PREGUNTA DEL JURADO', tIn: sw[k] + 0.08, tOut: sw[k + 1] };
  });
  // lema del cierre (palabras de la última frase desde tFin, sin «CEA EXPLICA»)
  const palsFin = palabras(ultimo).filter((p) => p.t >= tFin - 0.15 && !['cea', 'explica'].includes(p.n));
  const lema = G.lema ? G.lema(m, tFin) : palsFin.filter((p) => p.n !== 'y').map((p, i, arr) => ({
    t: p.t, txt: i === 0 ? p.w[0].toUpperCase() + p.w.slice(1) : p.w, oro: i >= arr.length - 3,
  }));
  const tCea = G.tCea ? G.tCea(m, tFin, END) : palabras(ultimo).find((p) => p.n === 'cea')?.t ?? END - 3;
  // lemaMaxW (opcional): ancho a partir del cual el lema va en dos líneas (950 por defecto; el Nivel 3 usa 840 para
  // dejar margen dentro de la tarjeta)
  const F = { tIn: tFin, lema, tSello: tCea - 0.05, tWa: tCea + 0.55, tWeb: tCea + 0.85, lemaMaxW: G.lemaMaxW ?? 950 };

  // ---- búho: rectángulos en pantalla (abajo a la derecha · abajo a la izquierda en las respuestas · centro al cierre)
  const RD = [668, 1428, 384, 460], RI = [26, 1588, 272, 326], RC = [348, 1408, 384, 460];
  const cero = (r) => [r[0] + r[2] / 2, r[1] + r[3], 0, 0];
  const rect = [[0, RD]];
  const mover = (t, de, a) => {
    rect.push([t - 0.02, cero(de), 0.24], [t, cero(a), 0.02], [t + 0.26, a, 0.26]);
  };
  let actual = RD;
  S.forEach((sg, k) => {
    if (k === 0) return;
    const resp = G.respuestas && G.respuestas[sg.id] != null;
    const nuevo = resp ? RI : RD;
    if (nuevo !== actual) { mover(sw[k] + 0.1, actual, nuevo); actual = nuevo; }
  });
  mover(tFin + 0.15, actual, RC);
  const B = G.buho(m, sw, tFin);

  // modo híbrido (G.escenas): escenas 2D con personas + pocas piezas 3D + el búho 3D que entra a la escena
  // El búho de las escenas híbridas es el de imágenes (13 expresiones en PNG, src/lib/cea/buho.mjs), salvo G.buho3d.
  const usarPNG = G.buho3d !== true;
  const ESC = G.escenas ? G.escenas({ m, sw, tFin, END, buhoPNG: usarPNG, segs: S }) : null;
  const BUHO_PNG = !!ESC && usarPNG;
  const gestosBuho = ESC ? [...B.gestos, ...ESC.saltosBuho.map(([a, b]) => [a - 0.05, b + 0.1, 'vuela'])] : B.gestos;
  if (BUHO_PNG) for (const [, e] of B.claves) if (!EXPRESIONES.includes(e)) throw new Error(`El búho de imágenes no tiene la expresión «${e}»`);
  // (el búho 3D no tiene «birrete» como expresión: allí es un gesto)
  const clavesB3 = B.claves.map(([tt, e]) => [tt, e === 'birrete' ? 'feliz' : e]);
  const plan = {
    W, H, escala: G.escala ?? 0.8, modulo: G.modulo, trans: 0.6, env: 'oro', sw,
    seg: S.map((s) => ({ id: s.id, marks: s.marks, speechStart: s.speechStart, speechEnd: s.speechEnd })),
    buho: { claves: clavesB3, gestos: gestosBuho, rect },
    ...(ESC ? { pagina: 'capas.html' } : {}),
  };
  const VOICE = voiceCurves(tl.env[G.vozBuho || 'narradora'], tl.envRate);   // (Nivel 3: el búho habla con su pista)
  const estado = ESC
    ? (t) => { const e = ESC.estado3d(t); return { boca: VOICE.mouth(t), habla: VOICE.act(t), buho: e.buho, piezas: e.piezas }; }
    : (t) => ({ boca: VOICE.mouth(t), habla: VOICE.act(t) });

  // marcas para la música (tools/audio_mix.py · build_music_jurado2)
  const T = { end: END, sw, fin: tFin, cea: tCea, preguntas: etiquetas.map((e) => e.tIn), respuestas: tarjetas.map((r) => r.tIn),
    ...(G.marcasMusica ? G.marcasMusica(m, sw) : {}) };
  const cues = (G.sfx ? G.sfx(m, sw, tFin) : []).filter((c) => c.t >= 0 && c.t < END).sort((a, b) => a.t - b.t);

  // ---- búho de imágenes: podio 2D, gestos (se inclina hacia lo que señala, salta, rebota) y vuelo en arco
  function podio2D(ctx, { cx, pie, h, k }) {
    if (k <= 0.02) return;
    const rx = 0.42 * h * k, ry = 0.095 * h * k, alto = 0.12 * h * k;
    halo(ctx, cx, pie + alto, rx * 1.6, '242,201,106', 0.16 * k);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - rx, pie);
    ctx.lineTo(cx - rx, pie + alto);
    ctx.ellipse(cx, pie + alto, rx, ry, 0, Math.PI, 0, true);
    ctx.lineTo(cx + rx, pie);
    ctx.closePath();
    const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, '#1C4F8E'); g.addColorStop(0.45, '#0E3366'); g.addColorStop(1, '#061B3A');
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, pie + alto * 0.55, rx, ry, 0, 0, Math.PI);
    ctx.lineWidth = Math.max(1.5, 0.008 * h * k); ctx.strokeStyle = 'rgba(242,201,106,0.65)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, pie, rx, ry, 0, 0, TAU);
    const g2 = ctx.createLinearGradient(0, pie - ry, 0, pie + ry);
    g2.addColorStop(0, '#2A64A8'); g2.addColorStop(1, '#123E78');
    ctx.fillStyle = g2; ctx.fill();
    ctx.lineWidth = Math.max(2, 0.02 * h * k);
    ctx.strokeStyle = oroGrad(ctx, cx - rx, 0, cx + rx, 0);
    ctx.stroke();
    ctx.restore();
  }
  function gesto2D(t) {
    let lean = 0, hop = 0, squash = 0, dx = 0;
    for (const [a, b, tipo, v] of gestosBuho) {
      if (t < a - 0.01 || t > b + 0.4) continue;
      const k = clamp(Math.min((t - a) / 0.25, (b - t) / 0.3));
      if (tipo === 'senala') { lean += 0.1 * k; dx += 10 * k; }
      else if (tipo === 'senalaI') { lean -= 0.1 * k; dx -= 10 * k; }
      else if (tipo === 'piensa') lean += (0.07 + 0.025 * Math.sin((t - a) * 2.4)) * k;
      else if (tipo === 'giro') lean += 0.3 * (v ?? 0.3) * k;
      else if (tipo === 'salto') {
        const u = (t - a) / 0.5;
        if (u > 0 && u < 1) hop += Math.sin(u * Math.PI) * 48;
        if (u > 0 && u < 0.14) squash += 0.07 * Math.sin((u / 0.14) * Math.PI);
        if (u > 1 && u < 1.16) squash += 0.08 * Math.sin(((u - 1) / 0.16) * Math.PI);
      } else if (tipo === 'alas' || tipo === 'aplaude' || tipo === 'saluda') {
        hop += Math.abs(Math.sin((t - a) * Math.PI * 2.6)) * 18 * k;   // saltitos de entusiasmo
      }
    }
    return { lean, hop, squash, dx };
  }
  function buhoImagenes(ctx, t) {
    const b = ESC.buho(t);
    for (const pd of b.podios) podio2D(ctx, pd);
    const g = gesto2D(t);
    let lean = g.lean, squash = g.squash;
    if (b.volando) {
      // se inclina hacia donde va, se estira al despegar y se aplasta al aterrizar
      lean += b.sentido * 0.24 * Math.sin(b.u * Math.PI);
      if (b.u < 0.18) squash -= 0.07 * Math.sin((b.u / 0.18) * Math.PI);
      if (b.u > 0.82) squash += 0.09 * Math.sin(((b.u - 0.82) / 0.18) * Math.PI);
    }
    const w = b.h;
    const altura = b.suelo - b.pie + g.hop;
    // sombra en la superficie donde se apoya (no sube con el salto) y aro dorado al aterrizar
    sombraSuelo(ctx, b.cx, b.suelo + 4, w * 0.3 * Math.max(0.4, 1 - altura / 500), w * 0.05, 0.42 * Math.max(0.3, 1 - altura / 400));
    for (const [, tb] of ESC.calma ? [] : ESC.saltosBuho) {   // sin aro al aterrizar en modo tranquilo
      const k = (t - tb) / 0.45;
      if (k > 0 && k < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - k;
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(242,201,106,0.9)';
        ctx.beginPath(); ctx.ellipse(b.cx, b.suelo + 4, w * (0.25 + 0.35 * k), w * (0.25 + 0.35 * k) * 0.22, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.save();
    ctx.translate(b.cx + g.dx, b.pie - g.hop);
    ctx.rotate(lean);
    ctx.scale(1 + squash, 1 - squash);
    drawBuho(ctx, { x: 0, y: 0, w, t, keys: B.claves, voice: VOICE, enter: spring(t + 0.45, 2.4, 0.6), glow: 0.75, shadow: 0 });
    ctx.restore();
  }

  let motor = null;
  let LZ = null;
  /** Escena 2D (con las piezas 3D en su capa) + desenfoque de los barridos + el búho encima. */
  function componerHibrido(ctx, t, r) {
    if (!LZ) LZ = createCanvas(W, H);
    const g = LZ.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = C2.navyN; g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const { toma } = ESC.rodaje.dibujar(g, t, r.capas);
    g.setTransform(1, 0, 0, 1, 0, 0);
    polvo(g, t, { n: 40, semilla: 3, a: toma.polvo ?? 0.8 });
    trazos(g, t, { n: 3, semilla: 5, a: 0.8 });
    vineta(g, 0.5);
    componerDesenfoque(ctx, LZ, ESC.rodaje.velocidad(t));
    destello(ctx, ESC.rodaje.destelloEn(t), { x: 540, y: 900 });
    const velo = ESC.rodaje.veloEn ? ESC.rodaje.veloEn(t) : 0;   // fundido a azul marino de los cambios «suave»
    if (velo > 0.001) { ctx.save(); ctx.globalAlpha = velo; ctx.fillStyle = C2.navyN; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (BUHO_PNG) buhoImagenes(ctx, t);
    else {
      const ob = r.capas.find((c) => c.id === 'buho');
      if (ob) ctx.drawImage(ob.img, ob.rect[0], ob.rect[1], ob.rect[2], ob.rect[3]);
    }
    if (ESC.sobre) { ctx.save(); ESC.sobre(ctx, t); ctx.restore(); }
  }
  async function renderFrame(ctx, t, pista = {}) {
    if (!motor) motor = await abrirMotor3D(plan);
    const sig = pista.next != null ? { t: pista.next, estado: estado(pista.next) } : null;
    const r = await motor.cuadro(t, estado(t), sig);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (ESC) componerHibrido(ctx, t, r);
    else ctx.drawImage(r.img, 0, 0, W, H);
    ctx.restore();
    // destello que tapa el corte «a través del libro» (cambios de tipo «corte»)
    for (const tc of G.destellos ? G.destellos(sw) : []) {
      const a = Math.max(0, 1 - Math.abs(t - tc) / 0.16);
      if (a > 0) {
        const g = ctx.createRadialGradient(540, 860, 40, 540, 860, 1100);
        g.addColorStop(0, `rgba(255,246,220,${0.95 * a})`); g.addColorStop(0.6, `rgba(242,201,106,${0.55 * a})`); g.addColorStop(1, `rgba(242,201,106,${0.2 * a})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
    }
    cabecera(ctx, t, { tOut: tFin, nivel: G.nivel || 'NIVEL 2' });
    for (const v of velos) veloSub(ctx, Math.min(prog(t, v.tIn, 0.3), 1 - prog(t, v.tOut - 0.1, 0.3)));
    for (const e of etiquetas) etiqueta(ctx, t, e);
    for (const s of subs) if (t >= s.tIn - 0.01 && t < s.tOut + 0.2) dibujarTrozo(ctx, t, s.tz, s.pos, s.tIn, s.tOut);
    for (const r of tarjetas) if (t >= r.tIn - 0.01 && t < r.tOut + 0.05) tarjetaRespuesta(ctx, t, r);
    cierre(ctx, t, F);
    if (ESC?.encima) { ctx.save(); ESC.encima(ctx, t); ctx.restore(); }
  }

  return {
    duration: END, T, cues, crf: 18, preset: 'medium',
    output: `${G.salida}_${Math.round(END)}s_9x16.mp4`,
    renderFrame,
    async close() { if (motor) await motor.cerrar(); motor = null; },
  };
}
