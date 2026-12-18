// Piezas de interfaz de la serie APA 7 (todas vectoriales y deterministas, función de t):
//  · barraSerie — «BÚHO CEA TE ENSEÑA · NORMAS APA 7» arriba
//  · pista — los pasos/errores 1…N: grande en el escenario (intro) y chica arriba (resto del video), con el actual
//            resaltado, los resueltos en verde con visto y el último con candado que se abre
//  · cabeceraError — «ERROR n» + título: entra grande al centro y se acomoda como cabecera
//  · pildora, octagono («ALTO»), cinta de precaución, numeroGigante, avatar de autor, botonCTA, corazones
//  · tarjetaMarca — cierre de marca: logo oficial por bandas, lema con la voz, WhatsApp y web
import { clamp, lerp, TAU, spring } from '../../core.mjs';
import { LOGO } from '../brand.mjs';
import { logoBands, waButton, webPill } from '../cierre.mjs';
import { A, W, medir, texto, envolver, rr, lin, rad, oroGrad, sombra, sinSombra, eo, eio, sstep, resorte, ventana, pulso,
  insignia, trazoVisto, icoCandado, halo, azar, escalarEn, icoCompartir, icoMas, icoCorazon } from './base.mjs';

// ------------------------------------------------------------------ barra de la serie
export function barraSerie(ctx, t, { alpha = 1, y = 172 } = {}) {
  if (alpha <= 0.01) return;
  const t1 = 'BÚHO CEA TE ENSEÑA', t2 = 'NORMAS APA 7';
  const w1 = medir(t1, 'M800', 25, 2.5), w2 = medir(t2, 'M900', 23, 2);
  const iso = 44, gap = 14, padC = 16, padE = 20;
  const wTot = padE + iso + gap + w1 + gap + w2 + padC * 2 + 8;
  let x = 540 - wTot / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  rr(ctx, x, y - 32, wTot, 64, 32);
  ctx.fillStyle = 'rgba(3,14,34,0.62)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(242,201,106,0.55)'; ctx.stroke();
  x += padE;
  const img = LOGO.isoNeg;
  const ih = (iso * img.height) / img.width;
  ctx.drawImage(img, x, y - ih / 2, iso, ih);
  x += iso + gap;
  texto(ctx, t1, x, y + 2, { f: 'M800', size: 25, ls: 2.5, color: A.blanco });
  x += w1 + gap;
  rr(ctx, x, y - 21, w2 + padC * 2, 42, 21);
  ctx.fillStyle = oroGrad(ctx, x, y - 21, x + w2 + padC * 2, y + 21); ctx.fill();
  texto(ctx, t2, x + padC, y + 2, { f: 'M900', size: 23, ls: 2, color: A.navyD });
  ctx.restore();
}

// ------------------------------------------------------------------ pista de errores
/**
 * o: { n (5), m (0 grande en el escenario … 1 chica arriba), kIn, llenado (0..1, línea dorada en modo grande),
 *      activo (índice 0.. o -1), tActivo, hechos [t por índice | null], candado { i, tAbre } , yG, yC, alpha, foco5 }
 */
export function pista(ctx, t, o) {
  const { n = 5, m = 1, kIn = 1, llenado = 0, activo = -1, tActivo = 0, hechos = [], candado = null, alpha = 1, yG = 470, yC = 268 } = o;
  if (kIn <= 0.01 || alpha <= 0.01) return;
  const mm = eio(m);
  const sepG = 190, sepC = 84, rG = 62, rC = 27;
  const sep = lerp(sepG, sepC, mm), r = lerp(rG, rC, mm), y = lerp(yG, yC, mm);
  const x0 = 540 - (sep * (n - 1)) / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // línea base y llenado
  ctx.lineCap = 'round';
  ctx.lineWidth = lerp(12, 6, mm);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  const kL = eo(clamp(kIn * 1.2));
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + sep * (n - 1) * kL, y); ctx.stroke();
  // progreso: hasta el último hecho (modo chico) o el llenado (modo grande)
  let prog = llenado;
  hechos.forEach((th, i) => { if (th != null && t >= th) prog = Math.max(prog, i / (n - 1)); });
  if (prog > 0) {
    ctx.strokeStyle = oroGrad(ctx, x0, y - 6, x0 + sep * (n - 1), y + 6);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + sep * (n - 1) * clamp(prog), y); ctx.stroke();
    if (llenado > 0 && llenado < 1) halo(ctx, x0 + sep * (n - 1) * llenado, y, 70, '255,214,120', 0.8);
  }
  for (let i = 0; i < n; i++) {
    const cx = x0 + sep * i;
    const ki = resorte(t, o.tIn != null ? o.tIn + i * 0.07 : -1, Infinity, 3, 0.55);
    const k = o.tIn != null ? ki : kIn;
    if (k <= 0.01) continue;
    const hecho = hechos[i] != null && t >= hechos[i];
    const esAct = i === activo && !hecho;
    const kH = hecho ? eo(clamp((t - hechos[i]) / 0.3)) : 0;
    const p = Math.max(hecho ? pulso(t, hechos[i], 0.45) : 0, o.fiesta != null ? pulso(t, o.fiesta + i * 0.07, 0.45) : 0);
    ctx.save();
    ctx.translate(cx, y);
    const esc = k * (1 + 0.3 * p + (esAct ? 0.12 + 0.04 * Math.sin(t * 6) : 0));
    ctx.scale(esc, esc);
    if (esAct) {
      halo(ctx, 0, 0, r * 2.4, '242,201,106', 0.55);
      ctx.beginPath(); ctx.arc(0, 0, r + lerp(9, 6, mm), 0, TAU);
      ctx.lineWidth = lerp(5, 3.5, mm); ctx.strokeStyle = A.oroL; ctx.stroke();
    }
    sombra(ctx, 'rgba(0,6,22,0.5)', 14, 5);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = hecho ? A.verde : esAct ? oroGrad(ctx, -r, -r, r, r) : A.blanco;
    ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = lerp(5, 3, mm); ctx.strokeStyle = hecho ? '#BFF0D4' : esAct ? '#FFF1C9' : 'rgba(11,46,89,0.25)'; ctx.stroke();
    const conCandado = candado && candado.i === i && !(t >= candado.tAbre + 0.55);
    if (hecho && kH > 0.5) {
      trazoVisto(ctx, 0, 0, r * 1.55, clamp((kH - 0.5) * 2), A.blanco, r * 0.26);
    } else if (conCandado) {
      const abre = candado.tAbre != null ? eo(clamp((t - candado.tAbre) / 0.3)) : 0;
      const sac = candado.tSacude != null && t > candado.tSacude && t < candado.tSacude + 0.5 ? Math.sin((t - candado.tSacude) * 50) * 0.18 * (1 - (t - candado.tSacude) / 0.5) : 0;
      ctx.save();
      ctx.rotate(sac);
      ctx.globalAlpha *= 1 - sstep((t - candado.tAbre - 0.3) / 0.25);
      icoCandado(ctx, 0, 0, r * 1.15, esAct ? A.navyD : A.oro, abre);
      ctx.restore();
      if (t > candado.tAbre + 0.3) texto(ctx, String(i + 1), 0, 2, { f: 'M900', size: r * 1.05, color: esAct ? A.navyD : A.navy, align: 'center', alpha: sstep((t - candado.tAbre - 0.3) / 0.25) });
    } else {
      texto(ctx, String(i + 1), 0, 2, { f: 'M900', size: r * 1.05, color: hecho ? A.blanco : esAct ? A.navyD : A.navy, align: 'center' });
    }
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ cabecera de cada error
function lineasTitulo(titulo, size, maxW) {
  // *texto* = dorado; devuelve renglones de palabras { w, oro }
  const pals = [];
  let oro = false;
  for (const tok of titulo.split(/[ \t\n]+/)) {      // (el espacio no separable \u00A0 mantiene unidas «ET AL.»)
    let s = tok;
    let abre = false, cierra = false;
    if (s.startsWith('*')) { abre = true; s = s.slice(1); }
    if (s.endsWith('*')) { cierra = true; s = s.slice(0, -1); }
    if (abre) oro = true;
    pals.push({ s, oro });
    if (cierra) oro = false;
  }
  const sp = medir(' ', 'M900', size);
  const lineas = [];
  let cur = [], cw = 0;
  for (const p of pals) {
    const w = medir(p.s, 'M900', size, 1);
    if (cur.length && cw + sp + w > maxW) { lineas.push({ pals: cur, w: cw }); cur = []; cw = 0; }
    cw += (cur.length ? sp : 0) + w;
    cur.push({ ...p, w });
  }
  if (cur.length) lineas.push({ pals: cur, w: cw });
  return { lineas, sp };
}
function dibujarTitulo(ctx, L, x, y, size, { align = 'center', lh = 1.08, sombraT = true } = {}) {
  const paso = size * lh;
  L.lineas.forEach((ln, li) => {
    let xx = align === 'center' ? x - ln.w / 2 : x;
    const yy = y + (li - (L.lineas.length - 1) / 2) * paso;
    for (const p of ln.pals) {
      texto(ctx, p.s, xx, yy, { f: 'M900', size, ls: 1, color: p.oro ? A.oroL : A.blanco, trazo: sombraT ? A.navyN : null, grosor: sombraT ? size * 0.16 : 0,
        sombra: sombraT ? ['rgba(0,4,16,0.55)', 14, 5] : null });
      xx += p.w + L.sp;
    }
  });
}
/**
 * «ERROR n» + título. Entra grande al centro en tIn y se acomoda como cabecera (y ≈ yC) en tFijo; sale en tOut.
 * o: { n, titulo ('*dorado*'), tIn, tFijo, tOut, yG (centro grande), yC (centro cabecera), etiqueta ('ERROR') }
 */
export function cabeceraError(ctx, t, o) {
  const { n, titulo, tIn, tFijo, tOut = Infinity, yG = 700, yC = 392, etiqueta = 'ERROR', color = A.rojo } = o;
  const colD = o.colorD ?? (color === A.rojo ? A.rojoD : A.oroD);
  if (t < tIn || t > tOut + 0.3) return;
  const kOut = 1 - sstep((t - tOut) / 0.25);
  const m = eio(clamp((t - tFijo) / 0.38));
  ctx.save();
  ctx.globalAlpha *= kOut;
  ctx.translate(0, -(1 - kOut) * 40);
  // --- versión grande (se encoge y se desvanece hacia la cabecera)
  if (m < 1) {
    const kE = resorte(t, tIn, Infinity, 2.8, 0.55);
    const Lg = lineasTitulo(titulo, 66, 900);
    ctx.save();
    ctx.globalAlpha *= 1 - sstep(m * 1.6);
    const yy = lerp(yG, yC, m);
    escalarEn(ctx, 540, yy, lerp(1, 0.55, m));
    // etiqueta «ERROR n»
    const kP = resorte(t, tIn, Infinity, 3.2, 0.5);
    ctx.save();
    escalarEn(ctx, 540, yy - 120 - Lg.lineas.length * 30, kP);
    const lbl = `${etiqueta} ${n}`;
    const wl = medir(lbl, 'M900', 54, 6) + 70;
    sombra(ctx, 'rgba(0,4,16,0.5)', 20, 8);
    rr(ctx, 540 - wl / 2, yy - 120 - Lg.lineas.length * 30 - 42, wl, 84, 42);
    ctx.fillStyle = lin(ctx, 0, yy - 160, 0, yy - 80, [[0, color], [1, colD]]); ctx.fill();
    sinSombra(ctx);
    texto(ctx, lbl, 540, yy - 120 - Lg.lineas.length * 30 + 3, { f: 'M900', size: 54, ls: 6, color: A.blanco, align: 'center' });
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= clamp(kE * 1.5);
    escalarEn(ctx, 540, yy, lerp(0.7, 1, eo(clamp(kE))));
    dibujarTitulo(ctx, Lg, 540, yy + 10, 66);
    ctx.restore();
    ctx.restore();
  }
  // --- cabecera
  if (m > 0) {
    const Lc = lineasTitulo(titulo, 38, 790);
    const k = sstep((m - 0.25) / 0.75);
    ctx.save();
    ctx.globalAlpha *= k;
    escalarEn(ctx, 540, yC, lerp(1.15, 1, k));
    const hC = Lc.lineas.length * 38 * 1.08 + 40;
    sombra(ctx, 'rgba(0,4,16,0.45)', 24, 10);
    rr(ctx, 50, yC - hC / 2, 980, hC, 26);
    ctx.fillStyle = 'rgba(6,27,58,0.9)'; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(242,201,106,0.5)'; ctx.stroke();
    // insignia con el número
    ctx.save();
    const p = pulso(t, tFijo + 0.3, 0.5);
    ctx.translate(124, yC); ctx.scale(1 + 0.2 * p, 1 + 0.2 * p);
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU);
    ctx.fillStyle = lin(ctx, 0, -50, 0, 50, [[0, color], [1, colD]]); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
    texto(ctx, etiqueta, 0, -21, { f: 'M900', size: etiqueta.length > 5 ? 13 : 15, ls: etiqueta.length > 5 ? 1 : 2, color: 'rgba(255,255,255,0.9)', align: 'center' });
    texto(ctx, String(n), 0, 13, { f: 'M900', size: 46, color: A.blanco, align: 'center' });
    ctx.restore();
    const paso = 38 * 1.08;
    Lc.lineas.forEach((ln, li) => {
      let xx = 196;
      const yy = yC + (li - (Lc.lineas.length - 1) / 2) * paso + 2;
      for (const pz of ln.pals) {
        texto(ctx, pz.s, xx, yy, { f: 'M900', size: 38, ls: 1, color: pz.oro ? A.oroL : A.blanco });
        xx += pz.w + Lc.sp;
      }
    });
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ píldoras y botones
/** Píldora con ícono opcional: icono(ctx, x, y, s). Devuelve el ancho. */
export function pildora(ctx, txt, x, y, { k = 1, bg = A.blanco, fg = A.navy, borde = null, icono = null, size = 30, h = 62, f = 'M800',
  align = 'center', ls = 0.5, sombraP = true, icoBg = null } = {}) {
  const wIco = icono ? h * 0.72 + 12 : 0;
  const w = medir(txt, f, size, ls) + wIco + 48;
  if (k <= 0.01) return w;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  escalarEn(ctx, x0 + w / 2, y, k);
  ctx.globalAlpha *= clamp(k * 1.6);
  if (sombraP) sombra(ctx, 'rgba(0,6,22,0.45)', 18, 6);
  rr(ctx, x0, y - h / 2, w, h, h / 2);
  ctx.fillStyle = bg; ctx.fill();
  sinSombra(ctx);
  if (borde) { ctx.lineWidth = 3; ctx.strokeStyle = borde; ctx.stroke(); }
  if (icono) {
    const ix = x0 + 24 + h * 0.36;
    if (icoBg) { ctx.beginPath(); ctx.arc(ix, y, h * 0.38, 0, TAU); ctx.fillStyle = icoBg; ctx.fill(); }
    icono(ctx, ix, y, h * 0.5);
  }
  texto(ctx, txt, x0 + 24 + wIco, y + 2, { f, size, ls, color: fg });
  ctx.restore();
  return w;
}

/** Botón grande de llamada a la acción. estilo: 'oro' | 'blanco' | 'verde' | 'rojo'. press 0..1 lo hunde. */
export function botonCTA(ctx, txt, x, y, { k = 1, w = 560, h = 120, estilo = 'oro', icono = null, press = 0, size = 50 } = {}) {
  if (k <= 0.01) return;
  const est = {
    oro: { bg: (c) => oroGrad(c, x - w / 2, y - h / 2, x + w / 2, y + h / 2), fg: A.navyD, lado: A.oroD },
    blanco: { bg: () => A.blanco, fg: A.navy, lado: '#B9C4D6' },
    verde: { bg: (c) => lin(c, 0, y - h / 2, 0, y + h / 2, [[0, '#27B36D'], [1, A.verdeD]]), fg: A.blanco, lado: '#0E5A35' },
    rojo: { bg: (c) => lin(c, 0, y - h / 2, 0, y + h / 2, [[0, '#FF3B5C'], [1, '#D61F45']]), fg: A.blanco, lado: '#9E1230' },
  }[estilo];
  ctx.save();
  escalarEn(ctx, x, y, k * (1 - 0.06 * press));
  ctx.globalAlpha *= clamp(k * 1.6);
  const dy = 10 * (1 - press);
  sombra(ctx, 'rgba(0,6,22,0.5)', 30, 12);
  rr(ctx, x - w / 2, y - h / 2 + 10, w, h, h / 2);
  ctx.fillStyle = est.lado; ctx.fill();
  sinSombra(ctx);
  rr(ctx, x - w / 2, y - h / 2 + 10 - dy, w, h, h / 2);
  ctx.fillStyle = est.bg(ctx); ctx.fill();
  ctx.save();
  rr(ctx, x - w / 2, y - h / 2 + 10 - dy, w, h, h / 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x - w / 2, y - h / 2 + 10 - dy, w, h * 0.42);
  ctx.restore();
  const wt = medir(txt, 'M900', size, 2);
  const wi = icono ? h * 0.5 + 18 : 0;
  const xt = x - (wt + wi) / 2;
  if (icono) icono(ctx, xt + h * 0.25, y + 10 - dy, h * 0.5, est.fg);
  texto(ctx, txt, xt + wi, y + 12 - dy, { f: 'M900', size, ls: 2, color: est.fg });
  ctx.restore();
}

/** Corazones (y otros íconos) que suben como en un en vivo, desde (x, y). */
export function corazones(ctx, t, t0, t1, { x = 900, y = 1100, n = 14, semilla = 5 } = {}) {
  if (t < t0) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const nace = t0 + (i / n) * (t1 - t0);
    const u = (t - nace) / 1.6;
    if (u <= 0 || u >= 1) continue;
    const px = x + Math.sin(u * 5 + i) * 34 + (azar(i, semilla) - 0.5) * 60;
    const py = y - u * 520;
    const s = 46 * (0.7 + 0.5 * azar(i, semilla + 1)) * (u < 0.15 ? u / 0.15 : 1);
    ctx.globalAlpha = 1 - sstep((u - 0.6) / 0.4);
    const col = ['#FF3B5C', '#F2C96A', '#FF6B8B', '#FFFFFF'][i % 4];
    icoCorazon(ctx, px, py, s, col);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ señales del gancho
/** Señal octogonal roja «ALTO» con borde blanco. */
export function octagono(ctx, x, y, r, { k = 1, txt = 'ALTO', rot = 0 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const oct = (rr2) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * TAU) / 8;
      i ? ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
    }
    ctx.closePath();
  };
  sombra(ctx, 'rgba(60,0,0,0.55)', 40, 16);
  oct(r); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  sinSombra(ctx);
  oct(r * 0.9);
  ctx.fillStyle = lin(ctx, 0, -r, 0, r, [[0, '#F0463F'], [1, '#B8130E']]); ctx.fill();
  oct(r * 0.84); ctx.lineWidth = r * 0.025; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
  // brillo
  ctx.save(); oct(r * 0.9); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.55, r * 0.95, r * 0.42, -0.2, 0, TAU); ctx.fill();
  ctx.restore();
  texto(ctx, txt, 0, r * 0.04, { f: 'M900', size: r * 0.5, color: '#FFFFFF', align: 'center', ls: r * 0.02, maxW: r * 1.5 });
  ctx.restore();
}

/** Cinta de precaución amarilla y negra (y centro, rot, desplazamiento d en x). */
export function cinta(ctx, t, y, rot, { k = 1, txt = 'ATENCIÓN', vel = 120 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(540, y); ctx.rotate(rot);
  ctx.translate((1 - eo(k)) * -1400, 0);
  const h = 74, L = 1500;
  sombra(ctx, 'rgba(0,0,0,0.45)', 18, 6);
  ctx.fillStyle = '#FFCF2E';
  ctx.fillRect(-L / 2, -h / 2, L, h);
  sinSombra(ctx);
  ctx.save();
  ctx.beginPath(); ctx.rect(-L / 2, -h / 2, L, h); ctx.clip();
  ctx.fillStyle = '#141414';
  const off = (t * vel) % 80;
  for (let x = -L / 2 - 80 + off; x < L / 2 + 80; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, -h / 2); ctx.lineTo(x + 34, -h / 2); ctx.lineTo(x + 34 - h, h / 2); ctx.lineTo(x - h, h / 2); ctx.closePath(); ctx.fill();
  }
  // franja de texto
  ctx.fillStyle = '#FFCF2E';
  ctx.fillRect(-L / 2, -h / 2 + 14, L, h - 28);
  ctx.font = '34px M900'; ctx.letterSpacing = '6px'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#141414';
  const paso = medir(txt + '  ·  ', 'M900', 34, 6);
  for (let x = -L / 2 - paso + ((t * vel * 0.6) % paso); x < L / 2; x += paso) ctx.fillText(txt + '  ·  ', x, 2);
  ctx.restore();
  ctx.restore();
}

/** Número gigante dorado con borde azul y contorno blanco. */
export function numeroGigante(ctx, s, x, y, size, { k = 1, rot = 0 } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `${size}px M900`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  sombra(ctx, 'rgba(0,4,16,0.6)', 40, 18);
  ctx.lineWidth = size * 0.16; ctx.strokeStyle = A.blanco; ctx.strokeText(s, 0, 0);
  sinSombra(ctx);
  ctx.lineWidth = size * 0.09; ctx.strokeStyle = A.navyN; ctx.strokeText(s, 0, 0);
  ctx.fillStyle = lin(ctx, 0, -size * 0.45, 0, size * 0.45, [[0, '#FFE9A8'], [0.45, '#F2C14E'], [0.55, '#D9A33A'], [1, '#A8761F']]);
  ctx.fillText(s, 0, 0);
  ctx.restore();
}

/** Avatar genérico de autor (cabeza y hombros) en un círculo de color, con el apellido debajo. */
export function avatar(ctx, x, y, r, { k = 1, color = A.azul, nombre = null, dim = 0, brillo = 0, piel = '#E0AC84', pelo = '#2B1B12' } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  escalarEn(ctx, x, y, k);
  ctx.globalAlpha *= clamp(k * 1.6) * (1 - 0.6 * dim);
  if (brillo > 0) halo(ctx, x, y, r * 2.2, '242,201,106', 0.7 * brillo);
  sombra(ctx, 'rgba(0,6,22,0.45)', 16, 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color; ctx.fill();
  sinSombra(ctx);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.95, r * 0.72, r * 0.55, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = piel;
  ctx.beginPath(); ctx.arc(x, y - r * 0.12, r * 0.36, 0, TAU); ctx.fill();
  ctx.fillStyle = pelo;
  ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 0.37, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.restore();
  ctx.lineWidth = r * 0.09; ctx.strokeStyle = brillo > 0 ? A.oroL : 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  if (nombre) texto(ctx, nombre, x, y + r + 30, { f: 'M800', size: 28, color: A.blanco, align: 'center', trazo: A.navyN, grosor: 6 });
  ctx.restore();
}

// ------------------------------------------------------------------ cierre de marca
function lema(ctx, t, pals, y, size = 54, maxW = 860) {
  const sp = medir(' ', 'M800', size);
  const ws = pals.map((p) => medir(p.txt, 'M800', size));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (pals.length - 1);
  if (total > maxW && pals.length > 1) {
    let mejor = 1, dif = Infinity;
    for (let c = 1; c < pals.length; c++) {
      const a = ws.slice(0, c).reduce((x, v) => x + v, 0) + sp * (c - 1);
      const b = ws.slice(c).reduce((x, v) => x + v, 0) + sp * (pals.length - c - 1);
      if (Math.max(a, b) < dif) { dif = Math.max(a, b); mejor = c; }
    }
    lema(ctx, t, pals.slice(0, mejor), y - size * 0.62, size, maxW);
    lema(ctx, t, pals.slice(mejor), y + size * 0.62, size, maxW);
    return;
  }
  let x = 540 - total / 2;
  pals.forEach((p, i) => {
    const k = eo(clamp((t - p.t + 0.08) / 0.22));
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.translate(0, (1 - k) * 16);
      ctx.font = `${size}px M800`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillStyle = p.oro ? oroGrad(ctx, x, y - size / 2, x + ws[i], y + size / 2) : A.navy;
      ctx.fillText(p.txt, x, y);
      if (p.oro) {
        const ku = eo(clamp((t - p.t - 0.05) / 0.3));
        ctx.fillStyle = 'rgba(200,155,60,0.35)';
        ctx.fillRect(x - 4, y + size * 0.44, (ws[i] + 8 + (i + 1 < pals.length && pals[i + 1].oro ? sp : 0)) * ku, 8);
      }
      ctx.restore();
    }
    x += ws[i] + sp;
  });
}
/** Tarjeta blanca de cierre con logo oficial por bandas, lema palabra a palabra, WhatsApp y web. */
export function tarjetaMarca(ctx, t, { tIn, tLogo, lemaPals, tWa, tWeb, y0 = 300, y1 = 1300 } = {}) {
  if (t < tIn - 0.05) return;
  const ks = spring(t - tIn, 1.7, 0.78);
  ctx.save();
  ctx.translate(0, (1 - ks) * 1300);
  sombra(ctx, 'rgba(0,6,22,0.55)', 50, 18);
  rr(ctx, 66, y0, 948, y1 - y0, 46);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  sinSombra(ctx);
  rr(ctx, 80, y0 + 14, 920, y1 - y0 - 28, 36);
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(200,155,60,0.55)'; ctx.stroke();
  logoBands(ctx, t, tLogo, { cx: 540, cy: y0 + 250, w: 450 });
  lema(ctx, t, lemaPals, y0 + 540);
  waButton(ctx, 540, y0 + 720, t > tWa ? spring(t - tWa, 3, 0.5) * 0.94 : 0, t, tWa);
  webPill(ctx, 540, y0 + 870, t > tWeb ? spring(t - tWeb, 3, 0.5) : 0);
  ctx.restore();
}
