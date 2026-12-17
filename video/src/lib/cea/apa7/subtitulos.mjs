// Subtítulos grandes tipo karaoke para la serie APA 7: trozos de 2–5 palabras en Montserrat 900 (blanco con borde
// azul noche), la palabra que se está diciendo en dorado con un leve salto, y las frases clave en una píldora dorada
// que se «pinta» de izquierda a derecha cuando el búho las dice. El texto sale del campo `sub` del segmento (lo que se
// muestra: «5», «APA 7», «GROUP CEA») y los tiempos de `words` (lo que dice la voz: «cinco», «Apa siete», «Grupo Cea»).
import { clamp, lerp } from '../../core.mjs';
import { A, medir, rr, eo, sstep, oroGrad } from './base.mjs';

export const norm = (w) => String(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]/g, '');
const FUNCION = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'lo', 'tu', 'tus', 'mi', 'mis', 'su', 'sus', 'y', 'e', 'o', 'que',
  'con', 'para', 'por', 'a', 'al', 'en', 'se', 'te', 'un', 'una', 'si', 'esa', 'ese', 'esta', 'este', 'estos', 'no', 'ni']);

/** Palabras del segmento: [{ w (texto en pantalla), n (normalizado), t, fin }]. */
export function palabras(sg) {
  const toks = String(sg.sub || sg.text).split(/\s+/).filter(Boolean);
  if (toks.length !== sg.words.length) throw new Error(`sub y words no cuadran en ${sg.id}: ${toks.length} ≠ ${sg.words.length}`);
  const out = sg.words.map(([, t], i) => ({ w: toks[i], t }));
  out.forEach((p, i) => { p.n = norm(p.w); p.fin = i + 1 < out.length ? out[i + 1].t : sg.speechEnd; });
  return out;
}

/** Marca frases clave (una o más palabras, comparadas sin tildes ni signos); cada frase recibe un id de grupo. */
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

/** Trozos de 2–5 palabras: corta en la puntuación, no parte las frases clave ni termina en palabra funcional. */
export function trozos(pals, { maxCh = 20, maxPal = 5 } = {}) {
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
  for (let i = 0; i + 1 < out.length; i++) {
    const z = out[i];
    while (z.length > 1 && FUNCION.has(z[z.length - 1].n) && !/[.,:;?!]$/.test(z[z.length - 1].w) && z[z.length - 1].kw == null) out[i + 1].unshift(z.pop());
  }
  for (let i = out.length - 1; i > 0; i--) {
    const prev = out[i - 1];
    if (out[i].length === 1 && prev.length < maxPal && !/[.,:;?!]$/.test(prev[prev.length - 1].w)) { prev.push(...out[i]); out.splice(i, 1); }
  }
  return out;
}

const F = 'M900';
/** Reparte un trozo en 1–2 renglones (lo más parejos posible) que no pasen de maxW. */
function maquetar(z, size, maxW) {
  const sp = medir(' ', F, size);
  const ws = z.map((p) => medir(p.w, F, size, 0.5));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (z.length - 1);
  let cortes = [z.length];
  if (total > maxW && z.length > 1) {
    let mejor = 1, peor = Infinity;
    for (let c = 1; c < z.length; c++) {
      const a = ws.slice(0, c).reduce((x, v) => x + v, 0) + sp * (c - 1);
      const b = ws.slice(c).reduce((x, v) => x + v, 0) + sp * (z.length - c - 1);
      // no separar una frase clave entre renglones
      if (z[c].kw != null && z[c - 1].kw === z[c].kw) continue;
      if (Math.max(a, b) < peor) { peor = Math.max(a, b); mejor = c; }
    }
    cortes = [mejor, z.length];
  }
  const renglones = [];
  let i0 = 0;
  for (const c of cortes) {
    const idx = [];
    for (let i = i0; i < c; i++) idx.push(i);
    const w = idx.reduce((a, i) => a + ws[i], 0) + sp * (idx.length - 1);
    renglones.push({ idx, w });
    i0 = c;
  }
  const esc = Math.min(1, maxW / Math.max(...renglones.map((r) => r.w)));
  return { ws, sp, renglones, esc };
}

/**
 * Prepara los subtítulos. o: { claves { segId: [frases] }, excluir [segId], corte { segId: tMax } (no mostrar palabras
 * desde ese tiempo), size, maxW }
 */
export function prepararSubs(tl, { claves = {}, excluir = [], corte = {}, size = 66, maxW = 960, maxCh = 20 } = {}) {
  const S = tl.segments;
  const subs = [];
  S.forEach((sg, k) => {
    if (excluir.includes(sg.id) || !sg.words?.length) return;
    let pals = marcarClaves(palabras(sg), claves[sg.id] || []);
    if (corte[sg.id] != null) pals = pals.filter((p) => p.t < corte[sg.id]);
    const tz = trozos(pals, { maxCh });
    const sigInicio = k + 1 < S.length ? S[k + 1].speechStart - 0.2 : Infinity;
    tz.forEach((z, i) => {
      const tIn = z[0].t - 0.1;
      let tOut = i + 1 < tz.length ? tz[i + 1][0].t - 0.1 : Math.min(sg.speechEnd + 0.4, sigInicio);
      if (corte[sg.id] != null) tOut = Math.min(tOut, corte[sg.id] + 0.05);
      subs.push({ z, tIn, tOut, lay: maquetar(z, size, maxW), size });
    });
  });
  return subs;
}

/** Dibuja el subtítulo vigente centrado en (540, y). */
export function dibujarSubs(ctx, t, subs, { y = 1236, x = 540, alpha = 1 } = {}) {
  const s = subs.find((q) => t >= q.tIn && t < q.tOut);
  if (!s || alpha <= 0.01) return;
  const { z, lay, size } = s;
  const kIn = clamp((t - s.tIn) / 0.14), kOut = 1 - clamp((t - (s.tOut - 0.07)) / 0.07);
  const lh = size * 1.18;
  ctx.save();
  ctx.translate(x, y);
  const e = lerp(0.86, 1, eo(kIn)) * lay.esc;
  ctx.scale(e, e);
  ctx.globalAlpha *= alpha * Math.min(clamp(kIn * 2), kOut);
  ctx.font = `${size}px ${F}`;
  ctx.letterSpacing = '0.5px';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  const nR = lay.renglones.length;
  // posiciones
  const pos = [];
  lay.renglones.forEach((r, ri) => {
    let xx = -r.w / 2;
    const yy = (ri - (nR - 1) / 2) * lh;
    for (const i of r.idx) { pos[i] = { x: xx, y: yy, w: lay.ws[i] }; xx += lay.ws[i] + lay.sp; }
  });
  // palabra actual
  let cur = -1;
  z.forEach((p, i) => { if (t >= p.t - 0.03) cur = i; });
  // píldoras doradas detrás de las frases clave ya dichas (se pintan de izquierda a derecha)
  const grupos = {};
  z.forEach((p, i) => { if (p.kw != null) (grupos[p.kw] ||= []).push(i); });
  for (const idx of Object.values(grupos)) {
    const t0 = z[idx[0]].t - 0.04;
    const k = eo(clamp((t - t0) / 0.2));
    if (k <= 0) continue;
    // por renglón
    const porR = {};
    for (const i of idx) (porR[pos[i].y] ||= []).push(i);
    for (const ids of Object.values(porR)) {
      const x0 = pos[ids[0]].x - 16, x1 = pos[ids[ids.length - 1]].x + pos[ids[ids.length - 1]].w + 16;
      const yy = pos[ids[0]].y;
      ctx.save();
      ctx.shadowColor = 'rgba(0,6,22,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      rr(ctx, x0, yy - size * 0.6, (x1 - x0) * k, size * 1.16, 16);
      ctx.fillStyle = oroGrad(ctx, x0, yy - size * 0.6, x1, yy + size * 0.6);
      ctx.fill();
      ctx.restore();
    }
  }
  z.forEach((p, i) => {
    const { x: px, y: py, w } = pos[i];
    const dicho = i <= cur;
    const activa = i === cur;
    const enClave = p.kw != null && t >= z[grupos[p.kw][0]].t - 0.04 + 0.08;
    const salto = activa ? Math.sin(clamp((t - p.t + 0.03) / 0.22) * Math.PI) : 0;
    ctx.save();
    ctx.translate(px + w / 2, py - salto * 6);
    const es = 1 + 0.07 * salto;
    ctx.scale(es, es);
    ctx.translate(-w / 2, 0);
    if (!enClave) {
      ctx.shadowColor = 'rgba(0,4,16,0.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
      ctx.lineWidth = size * 0.2; ctx.strokeStyle = A.navyN;
      ctx.strokeText(p.w, 0, 3);
      ctx.shadowColor = 'transparent';
    }
    ctx.fillStyle = enClave ? A.navyN : activa ? '#FFD66B' : dicho ? A.blanco : 'rgba(255,255,255,0.92)';
    ctx.fillText(p.w, 0, 3);
    ctx.restore();
  });
  ctx.restore();
}
