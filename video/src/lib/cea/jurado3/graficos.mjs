// «EL JURADO PREGUNTA – NIVEL 3» · ilustraciones vectoriales (con volumen simulado) para el cuerpo de los videos 3 a 10.
// Pedido del cliente: «usar más elementos gráficos, pueden ser vectoriales o 3D»; cada una sigue el visual que pide el
// guion del PDF para la explicación del búho o la respuesta correcta:
//   documentos2     dos documentos: enfoque cuantitativo / cualitativo (video 3)
//   escalera        variable → dimensiones → indicadores → ítems en bloques 3D que suben (video 4)
//   expertos        tres expertos (personas del elenco) revisan el cuestionario y dan su visto bueno (video 5)
//   monitor         computadora con la salida del software estadístico (video 6)
//   distribucion    histograma de los datos con la curva normal encima (video 6)
//   consentimiento  hoja de consentimiento informado: casilla marcada y firma que se traza (video 7)
//   grupos          dos grupos de participantes en contextos distintos: ciudad y campo (video 8)
//   institucion     edificio de la institución con columnas y bandera (video 9)
// Se usan en las listas de la ficha (alto / respuesta): { tipo: 'ilustracion', dibujo, x, y, en, …parámetros }.
// La firma de cada una: (ctx, t, k, e, Rb) con k = entrada (golpe con rebote) y Rb = momento de una palabra.
import { clamp, lerp, TAU } from '../../core.mjs';
import { persona, actor, FICHAS, BRAZOS } from '../personas.mjs';
import { P, rr } from '../jurado2/escenas.mjs';
import * as D from './drama.mjs';

const sstep = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
function ajustar(ctx, txt, tam, maxW, fuente = 'M900') {
  ctx.font = `${tam}px ${fuente}`;
  const w = ctx.measureText(txt).width;
  if (w > maxW) { tam = Math.floor((tam * maxW) / w); ctx.font = `${tam}px ${fuente}`; }
  return tam;
}
/** Hoja de papel con sombra (centrada en 0,0). */
function hoja(ctx, w, h, { color = P.papel, r = 12 } = {}) {
  ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, r); ctx.fillStyle = color; ctx.fill();
  ctx.shadowColor = 'transparent';
}
function lineasTexto(ctx, x, y, w, n, { paso = 22, alto = 8, color = 'rgba(11,46,89,0.22)' } = {}) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) { rr(ctx, x, y + i * paso, i === n - 1 ? w * 0.55 : w, alto, alto / 2); ctx.fill(); }
}
/** Etiqueta (píldora) con texto. */
function pildora(ctx, txt, x, y, { tam = 26, fondo = P.oroL, tinta = P.navy, padX = 18, h = null } = {}) {
  ctx.save();
  ctx.font = `${tam}px M900`; ctx.letterSpacing = '1px';
  const w = ctx.measureText(txt).width + padX * 2, hh = h ?? tam + 20;
  ctx.shadowColor = 'rgba(0,6,20,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(ctx, x - w / 2, y - hh / 2, w, hh, hh / 2); ctx.fillStyle = fondo; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y + 1);
  ctx.restore();
}

// ------------------------------------------------------------------ video 3 · dos documentos
function iconoBarras(ctx, x, y, s, k = 1) {
  const v = [0.45, 0.7, 0.55, 1.0];
  ctx.fillStyle = 'rgba(11,46,89,0.25)'; ctx.fillRect(x - 70 * s, y + 4 * s, 140 * s, 4 * s);
  v.forEach((h, i) => {
    const hh = 90 * s * h * clamp(k * 1.3 - i * 0.12);
    const g = ctx.createLinearGradient(0, y - hh, 0, y);
    g.addColorStop(0, i === 3 ? '#F2C96A' : '#2F6BC4'); g.addColorStop(1, i === 3 ? '#C89B3C' : P.navy);
    ctx.fillStyle = g; rr(ctx, x - 64 * s + i * 34 * s, y - hh, 26 * s, hh, 5 * s); ctx.fill();
  });
}
function iconoDialogo(ctx, x, y, s) {
  const burbuja = (bx, by, w, h, color, cola) => {
    ctx.beginPath(); rr(ctx, bx - w / 2, by - h / 2, w, h, 16 * s);
    ctx.moveTo(bx + cola * w * 0.2, by + h / 2 - 2); ctx.lineTo(bx + cola * w * 0.36, by + h / 2 + 20 * s); ctx.lineTo(bx + cola * w * 0.02, by + h / 2 - 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 2; i++) { rr(ctx, bx - w / 2 + 14 * s, by - 12 * s + i * 18 * s, (i ? 0.5 : 0.75) * w, 8 * s, 4 * s); ctx.fill(); }
  };
  burbuja(x - 26 * s, y - 40 * s, 120 * s, 62 * s, '#C89B3C', -1);
  burbuja(x + 30 * s, y + 26 * s, 120 * s, 62 * s, '#2F6BC4', 1);
}
function documentos2(ctx, t, k, e, Rb) {
  const docs = e.docs ?? [{ titulo: 'CUANTITATIVO', icono: 'barras', color: P.navy }, { titulo: 'CUALITATIVO', icono: 'dialogo', color: '#8F6A22' }];
  const dx = e.dx ?? 340;
  docs.forEach((d, i) => {
    const t0 = Rb(e.en) + i * 0.2;
    const ki = D.golpeEntrada(t, t0, 0.2);
    if (ki <= 0.01) return;
    ctx.save();
    ctx.translate(e.x + (i - (docs.length - 1) / 2) * dx, e.y + (1 - Math.min(1, ki)) * -60);
    ctx.rotate((i - (docs.length - 1) / 2) * 0.12);
    ctx.scale(ki, ki);
    const w = e.w ?? 290, h = e.h ?? 360;
    for (let j = 2; j >= 1; j--) { rr(ctx, -w / 2 + j * 6, -h / 2 + j * 7, w, h, 12); ctx.fillStyle = j === 2 ? '#D9D2C2' : '#ECE6D8'; ctx.fill(); }
    hoja(ctx, w, h);
    ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.clip();
    ctx.fillStyle = d.color; ctx.fillRect(-w / 2, -h / 2, w, 76);
    ctx.restore();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
    ajustar(ctx, d.titulo, 30, w - 36);
    ctx.fillText(d.titulo, 0, -h / 2 + 40);
    if (d.icono === 'barras') iconoBarras(ctx, 0, -h / 2 + 200, 1, clamp((t - t0) / 0.5));
    else iconoDialogo(ctx, 0, -h / 2 + 170, 1);
    lineasTexto(ctx, -w / 2 + 30, h / 2 - 104, w - 60, 4);
    ctx.restore();
  });
  if (e.pregunta) {   // «¿?» entre los dos
    const kq = D.golpeEntrada(t, Rb(e.pregunta), 0.18);
    D.textoMeme(ctx, '¿?', e.x, e.y - 10, { tam: 110, color: '#FFE45C', k: kq, rot: 0.05 * Math.sin(t * 3) });
  }
}

// ------------------------------------------------------------------ video 4 · escalera de bloques 3D
function bloque(ctx, x, yb, w, h, dx, dy, { cara = P.navy, tapa = '#2F6BC4', lado = '#061B3A', borde = 'rgba(255,255,255,0.18)' } = {}) {
  ctx.beginPath(); ctx.moveTo(x + w, yb - h); ctx.lineTo(x + w + dx, yb - h + dy); ctx.lineTo(x + w + dx, yb + dy); ctx.lineTo(x + w, yb); ctx.closePath();
  ctx.fillStyle = lado; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, yb - h); ctx.lineTo(x + dx, yb - h + dy); ctx.lineTo(x + w + dx, yb - h + dy); ctx.lineTo(x + w, yb - h); ctx.closePath();
  ctx.fillStyle = tapa; ctx.fill();
  const g = ctx.createLinearGradient(0, yb - h, 0, yb);
  g.addColorStop(0, cara); g.addColorStop(1, lado);
  ctx.fillStyle = g; ctx.fillRect(x, yb - h, w, h);
  ctx.lineWidth = 2; ctx.strokeStyle = borde; ctx.strokeRect(x + 1, yb - h + 1, w - 2, h - 2);
}
function escalera(ctx, t, k, e, Rb) {
  // e.etiquetas: 'cara' (texto en la cara del bloque) o 'arriba' (número grande en la cara y la etiqueta en una píldora
  // sobre el bloque, para palabras largas como «INDICADORES»)
  const pasos = e.pasos;
  const n = pasos.length, bw = e.bw ?? 192, gap = e.gap ?? 24, x0 = e.x - (n * bw + (n - 1) * gap) / 2;
  const dx = 24, dy = -20;
  const arriba = e.etiquetas === 'arriba';
  const pildoras = [];
  ctx.save();
  ctx.beginPath(); ctx.ellipse(e.x + 20, e.y + 12, (n * bw + (n - 1) * gap) / 2 + 40, 22, 0, 0, TAU);
  ctx.fillStyle = `rgba(0,6,20,${0.4 * clamp(k)})`; ctx.fill();
  pasos.forEach((p, i) => {
    const hgt = (e.h0 ?? 120) + i * (e.dh ?? 52);
    const xl = x0 + i * (bw + gap);
    if (e.vacia) {   // el proceso que faltó: huecos oscuros punteados con «?»
      const ki = D.golpeEntrada(t, Rb(e.en) + i * 0.1, 0.18);
      if (ki <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= clamp(ki);
      ctx.fillStyle = 'rgba(4,16,38,0.72)'; ctx.fillRect(xl, e.y - hgt, bw, hgt);
      ctx.setLineDash([16, 11]); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.strokeRect(xl, e.y - hgt, bw, hgt);
      ctx.setLineDash([]);
      D.textoMeme(ctx, '?', xl + bw / 2, e.y - hgt / 2, { tam: 104, color: '#FFE45C', k: ki, grosor: 12 });
      ctx.restore();
      return;
    }
    const ki = D.golpeEntrada(t, Rb(p.en), 0.24);
    if (ki <= 0.01) return;
    const hh = hgt * Math.min(1.04, ki);
    const oro = p.oro ?? i === n - 1;
    bloque(ctx, xl, e.y, bw, hh, dx, dy, oro ? { cara: '#E7B84A', tapa: '#FFE08A', lado: '#8F6A22' } : { cara: '#1F5FB8', tapa: '#5C93E0', lado: '#0B2E59' });
    ctx.save();
    ctx.globalAlpha *= clamp((ki - 0.5) * 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
    const lin = Array.isArray(p.txt) ? p.txt : [p.txt];
    if (arriba) {
      // número grande en la cara
      ctx.fillStyle = oro ? P.navy : '#FFFFFF'; ctx.font = `${Math.min(84, hh * 0.5)}px M900`;
      ctx.fillText(String(i + 1), xl + bw / 2, e.y - hh / 2 + 4);
      pildoras.push({ lin, x: xl + bw / 2 + dx / 2, y: e.y - hh + dy - 40, oro, a: clamp((ki - 0.5) * 2) });
    } else {
      // número en la tapa y texto en la cara
      ctx.fillStyle = oro ? P.navy : '#FFFFFF';
      const tam = Math.min(...lin.map((l) => ajustar(ctx, l, e.tam ?? 30, bw - 22)));
      ctx.font = `${tam}px M900`;
      lin.forEach((l, j) => ctx.fillText(l, xl + bw / 2, e.y - hh / 2 + (j - (lin.length - 1) / 2) * (tam + 6)));
      ctx.beginPath(); ctx.arc(xl + bw / 2 + dx / 2, e.y - hh + dy / 2, 22, 0, TAU);
      ctx.fillStyle = oro ? P.navy : '#FFFFFF'; ctx.fill();
      ctx.fillStyle = oro ? '#FFE08A' : P.navy; ctx.font = '26px M900';
      ctx.fillText(String(i + 1), xl + bw / 2 + dx / 2, e.y - hh + dy / 2 + 1);
    }
    ctx.restore();
    if (i > 0 && gap >= 20) D.flechaGruesa(ctx, xl - gap - 4, e.y - hgt / 2 - 10, xl + 8, e.y - hgt / 2 - 10, clamp((t - Rb(p.en)) / 0.25), { ancho: 9 });
  });
  // las etiquetas van encima de todos los bloques (pueden ser más anchas que el bloque)
  for (const q of pildoras) {
    ctx.save();
    ctx.globalAlpha *= q.a;
    pildora(ctx, q.lin.join(' '), q.x, q.y, { tam: e.tam ?? 28, fondo: q.oro ? '#FFE08A' : '#FFFFFF', tinta: P.navy, padX: 16, h: 50 });
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ video 5 · tres expertos
const EXPERTOS = [FICHAS.presidenta, FICHAS.secretario, FICHAS.vocal2];
const actoresCache = new WeakMap();
function expertos(ctx, t, k, e, Rb) {
  const vistos = (e.vistos || []).map((v) => Rb(v));
  let acts = actoresCache.get(e);
  if (!acts) {
    acts = EXPERTOS.map((F, i) => actor(F, {
      semilla: 40 + i * 5,
      base: { brazoI: BRAZOS.papel(), brazoD: BRAZOS.papel(), boca: 'neutra', cejas: { y: 2, ang: -0.12 }, ojos: { mira: [0.05, 0.8] }, cabeza: { inc: 0.12 } },
      claves: vistos[i] != null ? [[vistos[i] - 0.1, { boca: 'sonrisa', cejas: { y: -3, ang: 0.1 }, ojos: { mira: [0, 0], feliz: 0.5 }, cabeza: { inc: 0 }, brazoD: BRAZOS.pulgar() }, 0.2]] : [],
      asiente: vistos[i] != null ? [[vistos[i], vistos[i] + 0.8]] : [],
    }));
    actoresCache.set(e, acts);
  }
  const W2 = e.w ?? 900, H2 = e.h ?? 390;
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale(k, k); ctx.translate(-e.x, -e.y);
  ctx.globalAlpha *= clamp(k * 1.4);
  ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, e.x - W2 / 2, e.y - H2 / 2, W2, H2, 28);
  const g = ctx.createLinearGradient(0, e.y - H2 / 2, 0, e.y + H2 / 2);
  g.addColorStop(0, 'rgba(22,71,127,0.96)'); g.addColorStop(1, 'rgba(6,27,58,0.96)');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4; ctx.strokeStyle = P.oroL; ctx.stroke();
  ctx.save();
  rr(ctx, e.x - W2 / 2, e.y - H2 / 2, W2, H2, 28); ctx.clip();
  acts.forEach((A, i) => {
    const x = e.x + (i - 1) * 290;
    ctx.save();
    ctx.globalAlpha *= clamp((t - Rb(e.en) - i * 0.12) / 0.2);
    persona(ctx, A.P, A.pose(t), { x, y: e.y + 70, s: 0.62 });
    ctx.restore();
  });
  ctx.restore();
  acts.forEach((A, i) => {
    const x = e.x + (i - 1) * 290;
    pildora(ctx, `EXPERTO ${i + 1}`, x, e.y + H2 / 2 - 34, { tam: 24 });
    if (vistos[i] != null) D.iconoVisto(ctx, x + 84, e.y - H2 / 2 + 62, 30, D.golpeEntrada(t, vistos[i], 0.16));
  });
  ctx.restore();
}

// ------------------------------------------------------------------ video 6 · computadora, distribución
function monitor(ctx, t, k, e, Rb) {
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 1.4);
  const w = e.w ?? 420, h = e.h ?? 290;
  // pie y base
  ctx.beginPath(); ctx.moveTo(-36, h / 2); ctx.lineTo(36, h / 2); ctx.lineTo(54, h / 2 + 62); ctx.lineTo(-54, h / 2 + 62); ctx.closePath();
  ctx.fillStyle = '#4A505B'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, h / 2 + 66, 130, 18, 0, 0, TAU);
  const gb = ctx.createLinearGradient(-130, 0, 130, 0);
  gb.addColorStop(0, '#3A3F48'); gb.addColorStop(0.5, '#9AA1AD'); gb.addColorStop(1, '#3A3F48');
  ctx.fillStyle = gb; ctx.fill();
  // marco
  ctx.shadowColor = 'rgba(0,6,20,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = '#1E2229'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, 14, 8); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
  // pantalla
  const sw = w - 36, sh = h - 36;
  rr(ctx, -sw / 2, -sh / 2, sw, sh, 10);
  const gs = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2);
  gs.addColorStop(0, '#E9F1FC'); gs.addColorStop(1, '#C9D9EF');
  ctx.fillStyle = gs; ctx.fill();
  ctx.save(); rr(ctx, -sw / 2, -sh / 2, sw, sh, 10); ctx.clip();
  ctx.fillStyle = '#2F6BC4'; ctx.fillRect(-sw / 2, -sh / 2, sw, 40);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '22px M800'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ctx.fillText(e.titulo ?? 'SOFTWARE ESTADÍSTICO', -sw / 2 + 16, -sh / 2 + 21);
  // tabla de salida
  const filas = e.filas ?? [['Correlación', 'ρ'], ['Sig. (bilateral)', 'p'], ['N', 'n']];
  filas.forEach((f, i) => {
    const y = -sh / 2 + 70 + i * 40;
    ctx.fillStyle = i % 2 ? 'rgba(47,107,196,0.08)' : 'rgba(47,107,196,0.16)';
    ctx.fillRect(-sw / 2 + 14, y - 17, sw * 0.62, 34);
    ctx.fillStyle = P.navy; ctx.font = '21px M700'; ctx.textAlign = 'left';
    ctx.fillText(f[0], -sw / 2 + 24, y);
    ctx.font = '22px M900'; ctx.textAlign = 'right';
    ctx.fillText(f[1], -sw / 2 + 14 + sw * 0.62 - 12, y);
  });
  // mini gráfico
  [0.5, 0.85, 0.65, 0.35].forEach((v, i) => {
    const bh = 120 * v * clamp((t - Rb(e.en)) / 0.6 - i * 0.1);
    ctx.fillStyle = i === 1 ? '#C89B3C' : '#2F6BC4';
    ctx.fillRect(sw * 0.16 + i * 26, sh / 2 - 18 - bh, 18, bh);
  });
  // engranaje que gira (calcula)
  ctx.save();
  ctx.translate(sw / 2 - 52, -sh / 2 + 84); ctx.rotate(t * 2.4);
  ctx.fillStyle = '#0B2E59';
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i / 8) * TAU); ctx.fillRect(-6, -30, 12, 14); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fillStyle = '#E9F1FC'; ctx.fill();
  ctx.restore();
  // brillo del vidrio
  ctx.beginPath(); ctx.moveTo(-sw / 2, -sh / 2); ctx.lineTo(-sw / 2 + 170, -sh / 2); ctx.lineTo(-sw / 2 + 40, sh / 2); ctx.lineTo(-sw / 2, sh / 2); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
function distribucion(ctx, t, k, e, Rb) {
  const w = e.w ?? 700, h = e.h ?? 230;
  const v = e.valores ?? [0.3, 0.82, 1.0, 0.74, 0.5, 0.34, 0.22, 0.13, 0.08];
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 1.4);
  ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = 'rgba(251,247,238,0.97)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  const x0 = -w / 2 + 40, x1 = w / 2 - 40, yb = h / 2 - 34, ht = h - 90;
  ctx.fillStyle = 'rgba(11,46,89,0.5)'; ctx.fillRect(x0 - 6, yb, x1 - x0 + 12, 4);
  const bw = (x1 - x0) / v.length;
  const t0 = Rb(e.en);
  v.forEach((a, i) => {
    const bh = ht * a * sstep((t - t0) / 0.5 - i * 0.07);
    const g = ctx.createLinearGradient(0, yb - bh, 0, yb);
    g.addColorStop(0, '#5C93E0'); g.addColorStop(1, P.navy);
    ctx.fillStyle = g; rr(ctx, x0 + i * bw + 4, yb - bh, bw - 8, bh, 6); ctx.fill();
  });
  // curva normal (simétrica) que no calza con los datos
  const kc = clamp((t - t0 - 0.5) / 0.6);
  if (kc > 0) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 - 10, -h / 2, (x1 - x0 + 20) * kc, h); ctx.clip();
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, z = (u - 0.5) / 0.16;
      const y = yb - ht * 0.92 * Math.exp(-0.5 * z * z);
      i ? ctx.lineTo(lerp(x0, x1, u), y) : ctx.moveTo(lerp(x0, x1, u), y);
    }
    ctx.setLineDash([16, 10]); ctx.lineWidth = 7; ctx.strokeStyle = '#C89B3C'; ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = P.navy; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ajustar(ctx, e.titulo ?? 'DISTRIBUCIÓN DE LOS DATOS', 26, w - 80);
  ctx.fillText(e.titulo ?? 'DISTRIBUCIÓN DE LOS DATOS', -w / 2 + 34, -h / 2 + 30);
  ctx.restore();
}

// ------------------------------------------------------------------ video 7 · consentimiento informado
function consentimiento(ctx, t, k, e, Rb) {
  const w = e.w ?? 380, h = e.h ?? 470;
  ctx.save();
  ctx.translate(e.x, e.y); ctx.rotate(e.rot ?? -0.05); ctx.scale(k, k);
  ctx.globalAlpha *= clamp(k * 1.4);
  hoja(ctx, w, h);
  ctx.fillStyle = P.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
  ctx.font = '30px M900';
  ctx.fillText('CONSENTIMIENTO', 0, -h / 2 + 52);
  ctx.fillText('INFORMADO', 0, -h / 2 + 88);
  ctx.fillStyle = P.oro; ctx.fillRect(-60, -h / 2 + 110, 120, 5);
  lineasTexto(ctx, -w / 2 + 34, -h / 2 + 140, w - 68, 5);
  // casilla «participo voluntariamente»
  const yc = h / 2 - 150;
  ctx.lineWidth = 4; ctx.strokeStyle = P.navy;
  ctx.strokeRect(-w / 2 + 34, yc - 18, 36, 36);
  ctx.fillStyle = P.navy; ctx.textAlign = 'left'; ctx.letterSpacing = '0px';
  ajustar(ctx, 'Participo voluntariamente', 23, w - 116, 'M700');
  ctx.fillText('Participo voluntariamente', -w / 2 + 86, yc + 1);
  if (e.visto != null) {
    const kv = clamp((t - Rb(e.visto)) / 0.2);
    if (kv > 0) {
      ctx.beginPath(); ctx.moveTo(-w / 2 + 40, yc); ctx.lineTo(-w / 2 + 40 + 12 * Math.min(1, kv * 2), yc + 12 * Math.min(1, kv * 2));
      if (kv > 0.5) ctx.lineTo(-w / 2 + 52 + 26 * (kv - 0.5) * 2, yc + 12 - 32 * (kv - 0.5) * 2);
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = '#2FB36B'; ctx.stroke();
    }
  }
  // firma que se traza
  const yf = h / 2 - 66;
  ctx.fillStyle = 'rgba(11,46,89,0.5)'; ctx.fillRect(-w / 2 + 34, yf + 16, w - 68, 3);
  if (e.firma != null) {
    const kf = clamp((t - Rb(e.firma)) / 0.7);
    if (kf > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(-w / 2 + 30, yf - 50, (w - 60) * kf, 80); ctx.clip();
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80, x = lerp(-w / 2 + 50, w / 2 - 60, u);
        const y = yf - 6 + Math.sin(u * 22) * 16 * (1 - u * 0.5) + Math.sin(u * 7) * 6;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1F3F8F'; ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ video 8 · dos grupos en contextos distintos
function muneco(ctx, x, y, s, color, piel) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - 30 * s, y + 70 * s); ctx.quadraticCurveTo(x - 32 * s, y + 8 * s, x, y + 6 * s); ctx.quadraticCurveTo(x + 32 * s, y + 8 * s, x + 30 * s, y + 70 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 18 * s, 21 * s, 0, TAU); ctx.fillStyle = piel; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 24 * s, 21 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = '#1E1714'; ctx.fill();
}
function grupos(ctx, t, k, e, Rb) {
  const pw = e.pw ?? 400, ph = e.ph ?? 340, dx = e.dx ?? 222;
  const pieles = ['#EBC0A1', '#C68B66', '#93623F', '#D49C7A', '#7A4E33'];
  [['ciudad', e.titulos?.[0] ?? 'CONTEXTO A'], ['campo', e.titulos?.[1] ?? 'CONTEXTO B']].forEach(([tipo, titulo], j) => {
    const t0 = Rb(e.en) + j * 0.22;
    const kj = D.golpeEntrada(t, t0, 0.2);
    if (kj <= 0.01) return;
    const cx = e.x + (j ? dx : -dx);
    ctx.save();
    ctx.translate(cx, e.y); ctx.rotate(j ? 0.03 : -0.03); ctx.scale(kj, kj);
    ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rr(ctx, -pw / 2, -ph / 2, pw, ph, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    rr(ctx, -pw / 2 + 10, -ph / 2 + 10, pw - 20, ph - 20, 18); ctx.clip();
    const cielo = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2);
    if (tipo === 'ciudad') { cielo.addColorStop(0, '#9CC3F2'); cielo.addColorStop(1, '#DCEBFA'); }
    else { cielo.addColorStop(0, '#FFD9A0'); cielo.addColorStop(1, '#FFF1D6'); }
    ctx.fillStyle = cielo; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    if (tipo === 'ciudad') {
      [[-170, 150], [-120, 220], [-60, 170], [0, 250], [60, 190], [120, 230], [175, 160]].forEach(([x, hh], i) => {
        ctx.fillStyle = i % 2 ? '#2F5F9E' : '#1F4A82';
        ctx.fillRect(x - 28, ph / 2 - 80 - hh, 56, hh + 80);
        ctx.fillStyle = 'rgba(255,230,150,0.85)';
        for (let r = 0; r < Math.floor(hh / 34); r++) for (let c = 0; c < 2; c++) if (hash(i * 9 + r * 2 + c, 3) > 0.35) ctx.fillRect(x - 18 + c * 22, ph / 2 - 60 - hh + r * 34, 12, 16);
      });
    } else {
      ctx.beginPath(); ctx.arc(120, -ph / 2 + 80, 40, 0, TAU); ctx.fillStyle = '#FFC24A'; ctx.fill();
      ctx.fillStyle = '#8FBF6A';
      ctx.beginPath(); ctx.moveTo(-pw / 2, ph / 2 - 90); ctx.lineTo(-90, -40); ctx.lineTo(10, ph / 2 - 120); ctx.lineTo(90, -10); ctx.lineTo(pw / 2, ph / 2 - 100); ctx.lineTo(pw / 2, ph / 2); ctx.lineTo(-pw / 2, ph / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6FA34F';
      ctx.beginPath(); ctx.moveTo(-pw / 2, ph / 2 - 60); ctx.quadraticCurveTo(0, ph / 2 - 130, pw / 2, ph / 2 - 50); ctx.lineTo(pw / 2, ph / 2); ctx.lineTo(-pw / 2, ph / 2); ctx.closePath(); ctx.fill();
      for (const x of [-150, 160]) {
        ctx.fillStyle = '#6B4A2E'; ctx.fillRect(x - 6, ph / 2 - 150, 12, 50);
        ctx.beginPath(); ctx.arc(x, ph / 2 - 160, 34, 0, TAU); ctx.fillStyle = '#3F8A4A'; ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-pw / 2, ph / 2 - 60, pw, 60);
    // participantes que saltan uno a uno
    const colores = j ? ['#C89B3C', '#E0564B', '#3FC07E', '#8B5CF6', '#2F6BC4'] : ['#2F6BC4', '#0B2E59', '#E0564B', '#3FC07E', '#C89B3C'];
    for (let i = 0; i < 5; i++) {
      const ki = D.golpeEntrada(t, t0 + 0.15 + i * 0.07, 0.16);
      if (ki <= 0.01) continue;
      const x = -144 + i * 72, y = ph / 2 - 110 + (i % 2) * 14;
      ctx.save(); ctx.translate(x, y + 70); ctx.scale(ki, ki); ctx.translate(-x, -(y + 70));
      muneco(ctx, x, y, 0.9, colores[i], pieles[(i + j * 2) % 5]);
      ctx.restore();
    }
    ctx.restore();
    pildora(ctx, titulo, 0, -ph / 2 - 4, { tam: 26, fondo: j ? '#C89B3C' : P.navy, tinta: '#FFFFFF' });
    ctx.restore();
  });
  if (e.distinto) D.distinto(ctx, e.x, e.y, D.golpeEntrada(t, Rb(e.distinto), 0.18), { tam: 70 });
}

// ------------------------------------------------------------------ video 9 · institución
function institucion(ctx, t, k, e, Rb) {
  ctx.save();
  ctx.translate(e.x, e.y); ctx.scale((e.s ?? 1) * k, (e.s ?? 1) * k);
  ctx.globalAlpha *= clamp(k * 1.4);
  ctx.beginPath(); ctx.ellipse(10, 196, 250, 22, 0, 0, TAU); ctx.fillStyle = 'rgba(0,6,20,0.4)'; ctx.fill();
  // escalinata
  [[0, 190, 470], [0, 168, 430], [0, 146, 392]].forEach(([x, y, w], i) => {
    const g = ctx.createLinearGradient(0, y - 22, 0, y);
    g.addColorStop(0, '#F4F1EA'); g.addColorStop(1, '#C9C2B2');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - 22, w, 22);
  });
  // columnas
  for (let i = 0; i < 5; i++) {
    const x = -160 + i * 80;
    const g = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
    g.addColorStop(0, '#CFC8B8'); g.addColorStop(0.45, '#FFFFFF'); g.addColorStop(1, '#BDB5A3');
    ctx.fillStyle = g; ctx.fillRect(x - 20, -40, 40, 166);
    ctx.fillStyle = '#E6E0D2'; ctx.fillRect(x - 27, -48, 54, 12); ctx.fillRect(x - 27, 118, 54, 10);
  }
  ctx.fillStyle = 'rgba(11,46,89,0.25)'; ctx.fillRect(-190, -36, 380, 154);
  // frontón con emblema
  ctx.fillStyle = '#EDE8DC'; ctx.fillRect(-215, -76, 430, 30);
  ctx.beginPath(); ctx.moveTo(-230, -76); ctx.lineTo(0, -176); ctx.lineTo(230, -76); ctx.closePath();
  const gf = ctx.createLinearGradient(0, -176, 0, -76);
  gf.addColorStop(0, '#FFFFFF'); gf.addColorStop(1, '#D8D1C2');
  ctx.fillStyle = gf; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#B5AD9C'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -112, 24, 0, TAU); ctx.fillStyle = P.oro; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -112, 14, 0, TAU); ctx.fillStyle = P.navy; ctx.fill();
  // bandera que ondea
  ctx.fillStyle = '#6B7280'; ctx.fillRect(-4, -290, 8, 116);
  for (let i = 0; i < 12; i++) {
    const x0 = 4 + i * 9, ola = (x) => Math.sin(t * 5 + x * 0.08) * 6 * (x / 110);
    ctx.fillStyle = i < 4 || i >= 8 ? '#D91E2A' : '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(x0, -286 + ola(x0)); ctx.lineTo(x0 + 9.5, -286 + ola(x0 + 9)); ctx.lineTo(x0 + 9.5, -236 + ola(x0 + 9)); ctx.lineTo(x0, -236 + ola(x0));
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (e.etiqueta !== false) {
    ctx.save();
    ctx.globalAlpha *= clamp((k - 0.4) * 2);
    pildora(ctx, e.etiqueta ?? 'INSTITUCIÓN', e.x, e.y + 236 * (e.s ?? 1), { tam: 26, fondo: P.navy, tinta: '#FFFFFF' });
    ctx.restore();
  }
}

export const ILUSTRACIONES = { documentos2, escalera, expertos, monitor, distribucion, consentimiento, grupos, institucion };
