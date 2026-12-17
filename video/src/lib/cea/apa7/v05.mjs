// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 5: «¿Parafrasear también significa citar?» (≈44 s, 9:16).
// Sincronizado con las marcas de la voz del búho (timeline.json).
//  1) Gancho «¡OJO!» desde el fotograma 0: las dos O son ojos que miran a todos lados, parpadean y bajan la vista a la
//     idea de un autor; dos palabras giran y cambian («mejora» → «aumenta», «existe» → «hay»), una mano pega la etiqueta
//     «¡YA ES MÍA!» sobre el nombre del autor y, en «tuya», la etiqueta se tacha y se despega (los ojos, desconfiados).
//  2) Intro: PARAFRASEAR (letras que caen), ✓ CORRECTAMENTE y la fórmula TUS PALABRAS + (Autor, año).
//  3) Paso 1 · idea original: tarjeta con la bombilla y el autor «Pérez (2023)»; las palabras que se suelen cambiar
//     se numeran 1, 2 y 3 («¡NO BASTA!»).
//  4) Paso 2 · ejemplo incorrecto: la idea original sube y llega la versión con sinónimos; hilos unen cada palabra con
//     la que reemplaza, aparece la casilla «?» y el sello SIN CITA.
//  5) Paso 3 · ejemplo correcto: llega la redacción propia (CON TUS PALABRAS), una insignia «=» une las dos bombillas
//     (LA MISMA IDEA), se escribe «(Pérez, 2023)» y un interruptor muestra que la página es opcional («, p. 15»); la
//     lupa la encuentra.
//  6) Cierre: PARAFRASEAR ✓ ≠ APROPIARTE ✗ (vuelve la etiqueta «¡YA ES MÍA!», tachada) y confeti.
//  7) Llamada final y 8) marca «Investigación con responsabilidad». Autor, año, página y frases: ejemplos ilustrativos.
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, eback, sstep, ventana, resorte, pulso, sacudida, insignia, halo,
  escalarEn, oroGrad, icoLibro, trazoCruz, bombilla, mano, lupa } from './base.mjs';
import { onda, rafaga, brillitos, confeti } from './fondo.mjs';
import { tarjetaCita, selloGoma } from './documento.mjs';
import { pildora } from './piezas.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C,
  seguidas } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-05_parafrasear-tambien-es-citar_44s_9x16.mp4';

/** Ojo para las O de «¡OJO!»: aro dorado, iris azul que mira hacia (mx, my) y párpado (parp 0..1). */
function ojo(ctx, x, y, R, mx, my, parp) {
  ctx.save();
  sombra(ctx, 'rgba(0,4,16,0.55)', 26, 10);
  ctx.beginPath(); ctx.arc(x, y, R + 11, 0, TAU); ctx.fillStyle = A.navyN; ctx.fill();
  sinSombra(ctx);
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = oroGrad(ctx, x - R, y - R, x + R, y + R); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R * 0.74, 0, TAU); ctx.fillStyle = A.navyN; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R * 0.7, 0, TAU); ctx.fillStyle = A.blanco; ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R * 0.7, 0, TAU); ctx.clip();
  const ix = x + mx * R * 0.3, iy = y + my * R * 0.3;
  const g = ctx.createRadialGradient(ix - R * 0.1, iy - R * 0.1, R * 0.05, ix, iy, R * 0.4);
  g.addColorStop(0, '#5B9BFF'); g.addColorStop(1, A.navyM);
  ctx.beginPath(); ctx.arc(ix, iy, R * 0.38, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.arc(ix, iy, R * 0.19, 0, TAU); ctx.fillStyle = A.navyN; ctx.fill();
  ctx.beginPath(); ctx.arc(ix - R * 0.11, iy - R * 0.12, R * 0.08, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
  if (parp > 0.01) {
    ctx.fillStyle = lin(ctx, 0, y - R, 0, y + R, [[0, A.oroL], [1, A.oro]]);
    ctx.fillRect(x - R, y - R, 2 * R, 2 * R * 0.72 * parp + R * 0.28 * parp);
    ctx.fillStyle = A.navyN;
    ctx.fillRect(x - R, y - R * 0.72 + 2 * R * 0.72 * parp - 4, 2 * R, 7);
  }
  ctx.restore();
  ctx.restore();
}

/** Etiqueta adhesiva amarilla. */
function adhesivo(ctx, txt, x, y, { rot = -0.06, k = 1, alpha = 1, size = 40 } = {}) {
  if (k <= 0.01 || alpha <= 0.01) return;
  const w = medir(txt, 'M900', size, 1) + 64, h = size * 1.9;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  sombra(ctx, 'rgba(0,4,16,0.45)', 18, 8);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 14, -h / 2); ctx.lineTo(w / 2 - 30, -h / 2); ctx.lineTo(w / 2, -h / 2 + 30); ctx.lineTo(w / 2, h / 2 - 14);
  ctx.arcTo(w / 2, h / 2, w / 2 - 14, h / 2, 14); ctx.lineTo(-w / 2 + 14, h / 2); ctx.arcTo(-w / 2, h / 2, -w / 2, h / 2 - 14, 14);
  ctx.lineTo(-w / 2, -h / 2 + 14); ctx.arcTo(-w / 2, -h / 2, -w / 2 + 14, -h / 2, 14); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -h / 2, 0, h / 2, [[0, '#FFE45C'], [1, '#F5C518']]); ctx.fill();
  sinSombra(ctx);
  // esquina doblada
  ctx.beginPath(); ctx.moveTo(w / 2 - 30, -h / 2); ctx.lineTo(w / 2 - 30, -h / 2 + 30); ctx.lineTo(w / 2, -h / 2 + 30); ctx.closePath();
  ctx.fillStyle = '#D9A90F'; ctx.fill();
  texto(ctx, txt, 0, 3, { f: 'M900', size, color: A.navyD, align: 'center', ls: 1 });
  ctx.restore();
}

/** Interruptor (on 0..1). */
function interruptor(ctx, x, y, on, { w = 104, h = 56 } = {}) {
  rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fillStyle = on > 0.5 ? A.verde : '#AEB9CA'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = A.blanco; ctx.stroke();
  const kx = lerp(x - w / 2 + h / 2, x + w / 2 - h / 2, eio(on));
  sombra(ctx, 'rgba(0,0,0,0.35)', 8, 3);
  ctx.beginPath(); ctx.arc(kx, y, h / 2 - 7, 0, TAU); ctx.fillStyle = A.blanco; ctx.fill();
  sinSombra(ctx);
}

/** Rayos suaves detrás de la bombilla. */
function rayosIdea(ctx, x, y, t, r, a) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(t * 0.4);
  ctx.globalAlpha *= 0.55 * a;
  const g = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  g.addColorStop(0, 'rgba(255,226,140,0.95)'); g.addColorStop(0.6, 'rgba(242,190,80,0.45)'); g.addColorStop(1, 'rgba(242,190,80,0)');
  ctx.fillStyle = g;
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, -r * 0.09); ctx.lineTo(r, r * 0.09); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/** Lápiz (ícono). */
function lapiz(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.78);
  const L = s * 1.15, W = s * 0.34;
  ctx.fillStyle = A.oro; rr(ctx, -L / 2, -W / 2, L * 0.78, W, 3); ctx.fill();
  ctx.fillStyle = '#F4B7B2'; rr(ctx, -L / 2 - 2, -W / 2, L * 0.16, W, 3); ctx.fill();
  ctx.fillStyle = '#F3D9A8';
  ctx.beginPath(); ctx.moveTo(L * 0.28, -W / 2); ctx.lineTo(L * 0.52, 0); ctx.lineTo(L * 0.28, W / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = A.navyN;
  ctx.beginPath(); ctx.moveTo(L * 0.44, -W * 0.17); ctx.lineTo(L * 0.52, 0); ctx.lineTo(L * 0.44, W * 0.17); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Signo «=» dibujado (sin depender de la fuente). */
function igual(ctx, x, y, s, color, tacha = 0) {
  ctx.save();
  ctx.fillStyle = color;
  rr(ctx, x - s, y - s * 0.42, 2 * s, s * 0.3, s * 0.15); ctx.fill();
  rr(ctx, x - s, y + s * 0.12, 2 * s, s * 0.3, s * 0.15); ctx.fill();
  if (tacha > 0.01) {
    ctx.strokeStyle = color; ctx.lineWidth = s * 0.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * 0.55, y - s * 0.95);
    ctx.lineTo(lerp(x + s * 0.55, x - s * 0.55, tacha), lerp(y - s * 0.95, y + s * 0.95, tacha)); ctx.stroke();
  }
  ctx.restore();
}

export function buildStoryboard(tl) {
  const { porId, mk, sw } = tiempos(tl, { s3_original: 0.25, s4_incorrecto: 0.15, s5_correcto: 0.15 });
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_original'), s4 = mk('s4_incorrecto'), s5 = mk('s5_correcto');
  const s6 = mk('s6_cierre'), s7 = mk('s7_cta'), s8 = mk('s8_marca');
  const FIJO = sw.map((v) => v + 0.62);
  const desde = (k, tt) => Math.max(FIJO[k] + 0.1, tt);

  // ================================================================ 1) GANCHO · ¡OJO!
  const tOjo = s1('ojo'), tCam = s1('cambiar'), tAlg = s1('algunas'), tPal = s1('palabras'), tAut = s1('autor'), tNo = s1('no');
  const tSig = s1('significa'), tIdea = s1('idea'), tTuya = s1('tuya');
  const tF1 = tAlg - 0.08, tF2 = tPal - 0.08;                       // giros de las palabras
  const tSl = tNo + 0.02;                                           // la mano pega «¡YA ES MÍA!»
  const MIRA = [[0, 0, 0], [0.16, -0.95, -0.15], [0.38, 0.95, -0.15], [0.62, 0, 0.9], [tF1, -0.55, 0.95], [tF2, 0.25, 0.95],
    [tAut - 0.1, -0.75, 0.8], [tSl + 0.2, -0.6, 0.85], [tIdea, 0, 0.1], [tTuya - 0.1, 0, 0]];
  const mirada = (t) => {
    let a = MIRA[0];
    for (const m of MIRA) {
      if (t >= m[0]) {
        const u = eio(clamp((t - m[0]) / 0.16));
        a = [m[0], lerp(a[1], m[1], u), lerp(a[2], m[2], u)];
      }
    }
    return [a[1], a[2]];
  };
  const parpadeo = (t) => Math.max(...[0.56, 2.0, 3.25].map((tb) => Math.max(0, 1 - Math.abs(t - tb) / 0.08))),
    desconfia = (t) => 0.42 * ventana(t, tTuya - 0.2, Infinity, 0.15);
  function tituloOjo(ctx, t, cx, cy, s) {
    const size = 240;
    const est = { f: 'M900', size, color: A.oroL, align: 'center', trazo: A.navyN, grosor: 22, sombra: ['rgba(0,4,16,0.55)', 26, 10] };
    const wE = medir('O', 'M900', size) * 1.02, wI = medir('¡', 'M900', size), wJ = medir('J', 'M900', size), wX = medir('!', 'M900', size);
    const gap = 16;
    const total = wI + wE + wJ + wE + wX + gap * 4;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(s, s);
    let x = -total / 2;
    const [mx, my] = mirada(t);
    const parp = Math.max(parpadeo(t), desconfia(t));
    texto(ctx, '¡', x + wI / 2, 0, est); x += wI + gap;
    ojo(ctx, x + wE / 2, 6, wE * 0.47, mx, my, parp); x += wE + gap;
    texto(ctx, 'J', x + wJ / 2, 0, est); x += wJ + gap;
    ojo(ctx, x + wE / 2, 6, wE * 0.47, mx, my, parp); x += wE + gap;
    texto(ctx, '!', x + wX / 2, 0, est);
    ctx.restore();
  }
  const GC = { x: 70, w: 940, size: 50 };
  function gancho(ctx, t) {
    // ---- ¡OJO! gigante → arriba
    const mT = eio(clamp((t - 0.6) / 0.42));
    const kIn = 1 + 0.25 * (1 - eo(clamp(t / 0.3)));
    const pop = 1 + 0.12 * pulso(t, tOjo, 0.35);
    if (t < 0.6) rafaga(ctx, 540, 780, t, tOjo, { r0: 220, r1: 640, n: 20, color: '255,214,120' });
    tituloOjo(ctx, t, 540, lerp(780, 452, mT), lerp(1, 0.5, mT) * kIn * pop);
    // ---- la idea de un autor
    const kC = eo(clamp((t - 0.62) / 0.36));
    if (kC <= 0.01) return;
    const u1 = clamp((t - tF1) / 0.32), u2 = clamp((t - tF2) / 0.32);
    const palabra = (u, a, b) => (u < 0.5 ? a : b);
    const tr = [
      { s: 'El aprendizaje ' },
      { s: palabra(u1, 'mejora', 'aumenta'), id: 'f1', c: kC < 1 ? A.tinta : 'rgba(0,0,0,0)', hl: '242,164,36', hlK: eo(clamp((t - tF1) / 0.2)), hlA: 0.42 },
      { s: ' cuando ' },
      { s: palabra(u2, 'existe', 'hay'), id: 'f2', c: kC < 1 ? A.tinta : 'rgba(0,0,0,0)', hl: '242,164,36', hlK: eo(clamp((t - tF2) / 0.2)), hlA: 0.42 },
      { s: ' participación activa del estudiante.' },
    ];
    const med = tarjetaCita(ctx, t, { ...GC, y: 0, tramos: tr, estado: 'oro', etiqueta: 'IDEA DE PÉREZ (2023)', k: 0 });
    const y = 805 - med.h / 2;
    const r = tarjetaCita(ctx, t, { ...GC, y, tramos: tr, estado: 'oro', etiqueta: 'IDEA DE PÉREZ (2023)', k: kC, desde: 'abajo',
      sacudir: sacudida(t, tTuya, 0.4, 10, 3) });
    // palabras que giran
    for (const [id, u] of [['f1', u1], ['f2', u2]]) {
      const c = r.cajas[id];
      if (!c || kC < 1) continue;
      const giro = u > 0 && u < 1 ? Math.abs(Math.cos(Math.PI * u)) : 1;
      ctx.save();
      ctx.globalAlpha *= clamp(kC * 1.8);
      escalarEn(ctx, c.cx, c.cy, 1, Math.max(0.04, giro));
      texto(ctx, tr[id === 'f1' ? 1 : 3].s, c.x0, c.cy + GC.size * 0.1, { f: 'T400', size: GC.size, color: u > 0 ? '#9A5B00' : A.tinta });
      ctx.restore();
      if (u > 0) brillitos(ctx, c.cx, c.cy, t, (id === 'f1' ? tF1 : tF2) + 0.16, { r: 90, n: 6, tam: 14 });
    }
    // ---- «¡YA ES MÍA!»: la mano la pega sobre el nombre del autor; en «tuya» se tacha y se despega
    const wLab = medir('IDEA DE PÉREZ (2023)', 'M900', 27, 3.5);
    const tamS = Math.max(40, 40 * (wLab + 40) / (medir('¡YA ES MÍA!', 'M900', 40, 1) + 64));
    const xS = 96 + wLab / 2, yS = y + 31;
    const uS = clamp((t - tSl) / 0.22);
    if (uS > 0) {
      const uOff = clamp((t - (tTuya + 0.22)) / 0.7);
      const kS = lerp(1.7, 1, eo(uS));
      adhesivo(ctx, '¡YA ES MÍA!', xS + uOff * 140, yS + 760 * uOff * uOff, { rot: -0.05 + uOff * 1.1, k: kS, alpha: clamp(uS * 3) * (1 - uOff), size: tamS });
      if (t >= tSl + 0.2) onda(ctx, xS, yS, t, tSl + 0.2, { r0: 40, r1: 260, color: '255,214,80', ancho: 9 });
      // mano
      const kM = ventana(t, tSl - 0.3, tSl + 0.6, 0.22, 0.3);
      if (kM > 0.01) {
        const press = pulso(t, tSl + 0.18, 0.3);
        mano(ctx, xS + 90 + (1 - kM) * 260, yS + 22 + (1 - kM) * 220 + press * 10, { press, alpha: clamp(kM * 1.5), s: 1.15, rot: -0.35 });
      }
      const kX = clamp((t - (tTuya - 0.04)) / 0.2);
      if (kX > 0 && uOff < 1) trazoCruz(ctx, xS + uOff * 140, yS + 760 * uOff * uOff, 150, kX, A.rojo, 24);
      if (t >= tTuya) rafaga(ctx, xS, yS, t, tTuya, { r0: 90, r1: 330, n: 14, color: '255,130,120' });
      if (t >= tTuya + 0.45) brillitos(ctx, xS, yS, t, tTuya + 0.45, { r: 160, n: 10 });
    }
  }

  // ================================================================ 2) INTRO · PARAFRASEAR correctamente sin olvidar la cita
  function intro(ctx, t) {
    const tPa = s2('parafrasear'), tCo = s2('correctamente'), tSin = s2('sin'), tOl = s2('olvidar'), tCi = s2('cita');
    // la idea (bombilla) llega grande al centro y sube a coronar el título
    const kBi = resorte(t, sw[1] + 0.05, Infinity, 2.8, 0.5);
    if (kBi > 0.01) {
      const m = eio(clamp((t - (tPa - 0.3)) / 0.45));
      const bx = 540, by = lerp(800, 418, m), bs = lerp(230, 92, m);
      if (m < 1) rayosIdea(ctx, bx, by - bs * 0.1, t, bs * 1.6, (1 - m) * clamp(kBi));
      bombilla(ctx, bx, by, bs, { k: kBi, luz: 0.75 + 0.25 * Math.sin(t * 5), rot: 0.08 * Math.sin(t * 2.6) });
      if (t >= sw[1] + 0.3) brillitos(ctx, bx, by, t, sw[1] + 0.3, { r: bs * 1.1, n: 10 });
    }
    const W = 'PARAFRASEAR', size = 104;
    const ws = [...W].map((ch) => medir(ch, 'M900', size, 0));
    const total = ws.reduce((a, b) => a + b, 0) + 4 * (W.length - 1);
    let x = 540 - total / 2;
    [...W].forEach((ch, i) => {
      const u = clamp((t - (tPa - 0.12 + i * 0.035)) / 0.4);
      if (u > 0) {
        const e = eback(u, 2);
        ctx.save();
        ctx.translate(x + ws[i] / 2, 560 - (1 - e) * 160);
        ctx.rotate((1 - eo(u)) * (i % 2 ? 0.4 : -0.4));
        ctx.globalAlpha *= clamp(u * 3);
        texto(ctx, ch, 0, 0, { f: 'M900', size, color: A.oroL, align: 'center', trazo: A.navyN, grosor: 15, sombra: ['rgba(0,4,16,0.5)', 22, 8] });
        ctx.restore();
      }
      x += ws[i] + 4;
    });
    // lápiz que subraya
    const uL = clamp((t - (tPa + 0.3)) / 0.5);
    if (uL > 0) {
      ctx.save();
      ctx.strokeStyle = A.blanco; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath();
      const x0 = 540 - total / 2, x1 = x0 + total * eo(uL);
      for (let i = 0; i <= 24; i++) { const xx = lerp(x0, x1, i / 24); const yy = 632 + Math.sin(i * 0.9) * 4; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke();
      ctx.restore();
    }
    const kCo = resorte(t, tCo - 0.06, Infinity, 3, 0.55);
    pildora(ctx, 'CORRECTAMENTE', 540, 712, { k: kCo, bg: lin(ctx, 0, 676, 0, 748, [[0, A.verde], [1, A.verdeD]]), fg: A.blanco, size: 38, h: 76, f: 'M900', ls: 2,
      icono: (c, xx, yy, s) => insignia(c, xx, yy, s * 0.6, 'bien', 1, 1, { borde: A.blanco }) });
    // fórmula: TUS PALABRAS + (Autor, año)
    const y = 900;
    const wP1 = pildora(ctx, 'TUS PALABRAS', 0, 0, { k: 0, size: 40, h: 88, f: 'M900' });
    const wP2 = medir('(Autor, año)', 'T700', 50) + 56;
    const wTot = wP1 + 70 + wP2, xa = 540 - wTot / 2;
    const k1 = resorte(t, tSin - 0.06, Infinity, 3, 0.55);
    pildora(ctx, 'TUS PALABRAS', xa, y, { k: k1, align: 'left', bg: A.blanco, fg: A.navyD, size: 40, h: 88, f: 'M900' });
    const kMas = resorte(t, tOl - 0.04, Infinity, 3.2, 0.5);
    if (kMas > 0.01) {
      ctx.save(); escalarEn(ctx, xa + wP1 + 35, y, kMas);
      ctx.fillStyle = A.oroL; rr(ctx, xa + wP1 + 35 - 22, y - 6, 44, 12, 6); ctx.fill(); rr(ctx, xa + wP1 + 35 - 6, y - 22, 12, 44, 6); ctx.fill();
      ctx.restore();
    }
    const u2 = clamp((t - (tCi - 0.25)) / 0.35);
    if (u2 > 0) {
      const xP = xa + wP1 + 70 + (1 - eo(u2)) * 520;
      ctx.save();
      ctx.translate(xP + wP2 / 2, y); ctx.rotate((1 - eo(u2)) * 0.5);
      sombra(ctx, 'rgba(0,4,16,0.5)', 20, 8);
      rr(ctx, -wP2 / 2, -44, wP2, 88, 44); ctx.fillStyle = oroGrad(ctx, -wP2 / 2, -44, wP2 / 2, 44); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 4; ctx.strokeStyle = '#FFF1C9'; ctx.stroke();
      texto(ctx, '(Autor, año)', 0, 2, { f: 'T700', size: 50, color: A.navyD, align: 'center' });
      ctx.restore();
      if (u2 >= 1) brillitos(ctx, xP + wP2 / 2, y, t, tCi + 0.1, { r: 150, n: 10 });
    }
  }

  // ================================================================ 3–5) IDEA ORIGINAL · INCORRECTO · CORRECTO (una escena)
  const tIm = s3('imagina'), tId3 = s3('idea'), tPer = s3('pertenece'), tAu3 = s3('autor'), tNo3 = s3('no'), tCm3 = s3('cambiar');
  const tDos = s3('dos'), tTres = s3('tres'), tPals3 = s3('palabras');
  const tId4 = s4('idea'), tPro = s4('procede'), tOtro = s4('otro'), tAu4 = s4('autor'), tDeb4 = s4('debes'), tRec = s4('reconocer');
  const tAuto = s4('autoria');
  const tPf = s5('parafrasis'), tExp = s5('expresar'), tId5 = s5('idea'), tRed = s5('redaccion'), tPro5 = s5('propia'), tSinA = s5('sin');
  const tSig5 = s5('significado'), tInc = s5('incluir'), tAu5 = s5('autor'), tAno = s5('ano'), tLa2 = s5('la_2'), tPag = s5('pagina');
  const tOpc = s5('opcional'), tLoc = s5('localizar');
  const tO = desde(2, sw[2] + 0.5);                     // llega la idea original
  const tI = desde(3, sw[3] + 0.3);                     // llega el ejemplo incorrecto
  const tC = desde(4, sw[4] + 0.35);                    // llega el ejemplo correcto
  const SO = 0.76, Y2 = 736;                            // escala de la idea original arriba; y de la segunda tarjeta
  const OC = { x: 70, w: 940, size: 52, lh: 1.62 };
  function tramosOriginal(t) {
    const marca = (i, t0) => ({ hl: '242,164,36', hlK: eo(clamp((t - t0) / 0.22)), hlA: 0.4 * (t < tC - 0.3 ? 1 : 1 - eo(clamp((t - tC + 0.3) / 0.4))) });
    return [
      { s: 'El aprendizaje ' },
      { s: 'mejora', id: 'o1', ...marca(1, tDos - 0.05) },
      { s: ' cuando existe ' },
      { s: 'participación', id: 'o2', ...marca(2, tDos + 0.1) },
      { s: ' ' },
      { s: 'activa', id: 'o3', ...marca(3, tTres - 0.05) },
      { s: ' del estudiante.' },
    ];
  }
  let hO = 0;
  function escena(ctx, t) {
    // ---------------------------------------------------- tarjeta 1 · IDEA ORIGINAL
    const trO = tramosOriginal(t);
    if (!hO) hO = tarjetaCita(ctx, t, { ...OC, y: 0, tramos: trO, estado: 'oro', etiqueta: 'IDEA ORIGINAL', k: 0 }).h;
    const kUp = eio(clamp((t - (sw[3] - 0.05)) / 0.55));
    const s = lerp(1, SO, kUp);
    const cy0 = 790, cy1 = lerp(cy0, 478 + (hO * SO) / 2, kUp);
    const P = (x, y) => [540 + (x - 540) * s, cy1 + (y - cy0) * s];
    const kO = eo(clamp((t - tO) / 0.5));
    let rO = null;
    if (kO > 0.01) {
      ctx.save();
      ctx.translate(0, cy1 - cy0);
      escalarEn(ctx, 540, cy0, s);
      rO = tarjetaCita(ctx, t, { ...OC, y: cy0 - hO / 2, tramos: trO, estado: 'oro', etiqueta: 'IDEA ORIGINAL', k: kO, desde: 'fondo',
        sacudir: sacudida(t, tNo3, 0.35, 9, 2) });
      const yB = rO.y + 31;
      // bombilla de la idea
      const kB = resorte(t, tId3 - 0.1, Infinity, 3.2, 0.5);
      if (kB > 0.01) {
        const luz = 0.5 + 0.5 * pulso(t, tId3, 0.6) + 0.5 * pulso(t, tSinA, 0.8) + 0.3 * pulso(t, tSig5, 0.6);
        bombilla(ctx, 436, yB - 6, 64, { k: kB, luz: Math.min(1, luz), rot: 0.1 * Math.sin(t * 3) });
      }
      // autor
      const kA = resorte(t, tAu3 - 0.06, Infinity, 3, 0.55);
      pildora(ctx, 'Pérez (2023)', rO.x + rO.w - 18, yB, { k: kA, align: 'right', bg: A.navyD, fg: A.blanco, borde: A.oroL, size: 28, h: 48, f: 'M900',
        icono: (c, x, y, sz) => icoLibro(c, x, y, sz * 1.05, A.oroL) });
      if (t >= tAu3) brillitos(ctx, rO.x + rO.w - 120, yB, t, tAu3 + 0.05, { r: 120, n: 8 });
      // las palabras que se suelen cambiar, numeradas
      const kNum = 1 - sstep((t - (sw[3] + 0.4)) / 0.3);
      if (kNum > 0.01) {
        [['o1', tDos - 0.05], ['o2', tDos + 0.1], ['o3', tTres - 0.05]].forEach(([id, t0], i) => {
          const c = rO.cajas[id];
          const k = resorte(t, t0, Infinity, 3.4, 0.5) * kNum;
          if (!c || k <= 0.01) return;
          const yb = c.y0 - 13;
          ctx.save();
          escalarEn(ctx, c.cx, yb, k);
          ctx.beginPath(); ctx.arc(c.cx, yb, 19, 0, TAU); ctx.fillStyle = A.ambar; ctx.fill();
          ctx.lineWidth = 3.5; ctx.strokeStyle = A.blanco; ctx.stroke();
          texto(ctx, String(i + 1), c.cx, yb + 2, { f: 'M900', size: 24, color: A.navyN, align: 'center' });
          ctx.restore();
        });
      }
      ctx.restore();
    }
    // ¡NO BASTA! (debajo de la idea sola)
    const kNB = resorte(t, tPals3 - 0.05, sw[3] + 0.1, 3, 0.55);
    const yNB = cy0 + hO / 2 + 74;
    if (kNB > 0.01 && rO) pildora(ctx, '¡NO BASTA!', 540, yNB, { k: kNB, bg: lin(ctx, 0, yNB - 41, 0, yNB + 41, [[0, '#F0463F'], [1, A.rojoD]]),
      fg: A.blanco, size: 40, h: 82, f: 'M900', ls: 2, icono: (c, x, y, sz) => insignia(c, x, y, sz * 0.6, 'mal', 1, 1, { borde: A.blanco }) });

    // ---------------------------------------------------- tarjeta 2 · INCORRECTO (sinónimos y sin cita)
    const uOutI = clamp((t - (sw[4] - 0.15)) / 0.5);
    const kI = eo(clamp((t - tI) / 0.5));
    let rI = null;
    if (kI > 0.01 && uOutI < 1) {
      const trI = [
        { s: 'El aprendizaje ' },
        { s: 'aumenta', id: 'i1', hl: '242,164,36', hlK: eo(clamp((t - tId4) / 0.22)), hlA: 0.42 },
        { s: ' cuando el estudiante ' },
        { s: 'participa', id: 'i2', hl: '242,164,36', hlK: eo(clamp((t - tId4 - 0.15) / 0.22)), hlA: 0.42 },
        { s: ' ' },
        { s: 'activamente', id: 'i3', hl: '242,164,36', hlK: eo(clamp((t - tId4 - 0.3) / 0.22)), hlA: 0.42 },
        { s: '?', id: 'hueco', padX: 20, vis: t >= tRec - 0.05 ? 1 : 0, caja: { color: A.rojo }, c: A.rojo, f: 'M900' },
        { s: '.' },
      ];
      ctx.save();
      if (uOutI > 0) {
        const e = eio(uOutI);
        ctx.translate(-1250 * e, 120 * e);
        ctx.translate(540, Y2 + 150); ctx.rotate(-0.35 * e); ctx.translate(-540, -(Y2 + 150));
      }
      rI = tarjetaCita(ctx, t, { x: 70, y: Y2, w: 940, tramos: trI, size: 50, estado: 'mal', etiqueta: 'INCORRECTO', nota: 'Ejemplo ilustrativo',
        k: kI, desde: 'fondo', extraB: 78, sacudir: sacudida(t, tRec, 0.35, 10, 4) });
      selloGoma(ctx, 'SIN CITA', rI.x + rI.w - 190, rI.y + rI.h - 56, t, tAuto - 0.06, { color: A.rojo, tam: 40, rot: -0.08, icono: 'cruz' });
      if (rI.cajas.hueco && t >= tRec) onda(ctx, rI.cajas.hueco.cx, rI.cajas.hueco.cy, t, tRec, { r0: 30, r1: 200, color: '224,49,43', ancho: 10 });
      ctx.restore();
      // hilos: cada palabra original → su sinónimo
      if (rO && uOutI <= 0) {
        [['o1', 'i1', tId4], ['o2', 'i2', tId4 + 0.15], ['o3', 'i3', tId4 + 0.3]].forEach(([a, b, t0]) => {
          const ca = rO.cajas[a], cb = rI.cajas[b];
          const k = eo(clamp((t - t0) / 0.4)) * (1 - sstep((t - (tDeb4 - 0.1)) / 0.3));
          if (!ca || !cb || k <= 0.01) return;
          const [x0, y0] = P(ca.cx, ca.y1 + 4);
          const x1 = cb.cx, y1 = cb.y0 - 4;
          const xm = (x0 + x1) / 2 + 30, ym = (y0 + y1) / 2;
          ctx.save();
          ctx.setLineDash([10, 8]); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(242,164,36,${0.95 * k})`; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, y0);
          const n = 20;
          for (let i = 1; i <= n * k; i++) { const u = i / n; ctx.lineTo((1 - u) ** 2 * x0 + 2 * (1 - u) * u * xm + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * ym + u * u * y1); }
          ctx.stroke();
          ctx.restore();
          for (const [x, y, kk] of [[x0, y0, k], [x1, y1, clamp(k * 2 - 1)]]) {
            if (kk <= 0.01) continue;
            ctx.beginPath(); ctx.arc(x, y, 8 * kk, 0, TAU); ctx.fillStyle = A.ambar; ctx.fill();
          }
        });
      }
    }

    // ---------------------------------------------------- tarjeta 3 · CORRECTO (redacción propia + autor y año)
    const kCc = eo(clamp((t - tC) / 0.5));
    if (kCc > 0.01) {
      const pOn = t < tPag - 0.05 ? 0 : t < tOpc + 0.05 ? 1 : t < tOpc + 0.5 ? 0 : 1;
      const kPag = t < tPag - 0.05 ? 0 : t < tOpc + 0.05 ? clamp((t - (tPag - 0.05)) / 0.35) : t < tOpc + 0.5 ? 1 - clamp((t - tOpc - 0.05) / 0.15) : clamp((t - tOpc - 0.5) / 0.2);
      const cita = seguidas([{ s: ' (' }, { s: 'Pérez', id: 'au', f: 'T700', hl: '120,175,255', hlK: eo(clamp((t - tAu5) / 0.3)), hlA: 0.5 },
        { s: ',\u00A0' }, { s: '2023', id: 'an', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tAno) / 0.3)), hlA: 0.65 }], clamp((t - tInc) / 0.5));
      const trC = [
        { s: 'La participación activa del estudiante favorece su proceso de aprendizaje' },
        ...cita,
        ...(t >= tPag - 0.05 ? [{ s: ',\u00A0p.\u00A015', id: 'pag', f: 'T700', vis: kPag, alpha: 0.85, c: A.verdeD, caja: { color: A.verde, fondo: 'rgba(30,158,94,0.10)' } }] : []),
        { s: t < tInc ? '.' : t < tInc + 0.5 ? '' : ').' },
      ];
      const rC = tarjetaCita(ctx, t, { x: 70, y: Y2, w: 940, tramos: trC, size: 48, estado: 'bien', etiqueta: 'CORRECTO', nota: 'Ejemplo ilustrativo',
        k: kCc, desde: 'fondo', brillo: clamp((t - tRed) / 0.9) });
      const yB = rC.y + 31;
      // bombilla de la paráfrasis (la misma idea)
      const kB2 = resorte(t, tExp - 0.08, Infinity, 3.2, 0.5);
      if (kB2 > 0.01) bombilla(ctx, 400, yB - 6, 64, { k: kB2, luz: Math.min(1, 0.5 + 0.5 * pulso(t, tId5, 0.6) + 0.5 * pulso(t, tSinA, 0.8) + 0.3 * pulso(t, tSig5, 0.6)) });
      if (rC.cajas.an && t >= tAno + 0.25) brillitos(ctx, rC.cajas.an.cx, rC.cajas.an.cy, t, tAno + 0.25, { r: 120, n: 8 });
      // insignia «=» entre las dos tarjetas
      const kEq = resorte(t, tSinA - 0.06, Infinity, 3.2, 0.5);
      if (kEq > 0.01) {
        const yq = (478 + hO * SO + Y2) / 2;
        ctx.save(); escalarEn(ctx, 540, yq, kEq);
        sombra(ctx, 'rgba(0,4,16,0.5)', 18, 6);
        ctx.beginPath(); ctx.arc(540, yq, 36, 0, TAU); ctx.fillStyle = oroGrad(ctx, 504, yq - 36, 576, yq + 36); ctx.fill();
        sinSombra(ctx);
        ctx.lineWidth = 5; ctx.strokeStyle = A.blanco; ctx.stroke();
        igual(ctx, 540, yq, 17, A.navyD);
        ctx.restore();
        if (t >= tSinA) onda(ctx, 540, yq, t, tSinA, { r0: 30, r1: 200, ancho: 9 });
      }
      // fila de píldoras: CON TUS PALABRAS · LA MISMA IDEA → interruptor de la página
      const yF = rC.y + rC.h + 62;
      const kFila = 1 - sstep((t - (tLa2 - 0.2)) / 0.25);
      if (kFila > 0.01) {
        ctx.save();
        ctx.globalAlpha *= kFila;
        const kP1 = resorte(t, tRed - 0.06, Infinity, 3, 0.55);
        pildora(ctx, 'CON TUS PALABRAS', 70, yF, { k: kP1, align: 'left', bg: A.blanco, fg: A.navyD, size: 30, h: 70, f: 'M900',
          icono: (c, x, y) => lapiz(c, x, y, 30) });
        const kP2 = resorte(t, tSig5 - 0.08, Infinity, 3, 0.55);
        pildora(ctx, 'LA MISMA IDEA', 1010, yF, { k: kP2, align: 'right', bg: oroGrad(ctx, 600, yF - 35, 1010, yF + 35), fg: A.navyD, size: 30, h: 70, f: 'M900',
          icono: (c, x, y) => bombilla(c, x, y + 4, 26, { luz: 0 }) });
        ctx.restore();
      }
      const kSw = resorte(t, tLa2 - 0.04, Infinity, 3, 0.55);
      if (kSw > 0.01) {
        const wL = medir('PÁGINA', 'M900', 30, 1), wO = medir('OPCIONAL', 'M900', 26, 2) + 40;
        const wT = 30 + wL + 22 + 104 + 22 + wO + 30;
        const x0 = 540 - wT / 2;
        ctx.save();
        escalarEn(ctx, 540, yF, kSw);
        sombra(ctx, 'rgba(0,4,16,0.45)', 20, 8);
        rr(ctx, x0, yF - 42, wT, 84, 42); ctx.fillStyle = A.blanco; ctx.fill();
        sinSombra(ctx);
        texto(ctx, 'PÁGINA', x0 + 30, yF + 2, { f: 'M900', size: 30, color: A.navyD, ls: 1 });
        interruptor(ctx, x0 + 30 + wL + 22 + 52, yF, pOn ? clamp((t - (t < tOpc + 0.5 ? tPag - 0.05 : tOpc + 0.5)) / 0.2) : 1 - clamp((t - tOpc - 0.05) / 0.2));
        const kOp = resorte(t, tOpc - 0.06, Infinity, 3.2, 0.5);
        pildora(ctx, 'OPCIONAL', x0 + wT - 26, yF, { k: kOp, align: 'right', bg: A.navyD, fg: A.oroL, size: 26, h: 54, f: 'M900', ls: 2 });
        ctx.restore();
      }
      // lupa que encuentra la página («ayuda a localizar la idea»)
      const c = rC.cajas.pag;
      const kL = ventana(t, tLoc - 0.35, sw[5] - 0.1, 0.3, 0.2);
      if (c && kL > 0.01) {
        const lx = c.cx + Math.sin(t * 3) * 5, ly = c.cy + 2;
        lupa(ctx, lx + (1 - eo(kL)) * 240, ly + (1 - eo(kL)) * 200, 64, { ang: 0.8, alpha: clamp(kL * 1.4) });
        if (t >= tLoc + 0.1) onda(ctx, lx, ly, t, tLoc + 0.1, { r0: 50, r1: 170, color: '30,200,120', ancho: 8 });
      }
    }
  }

  // ================================================================ 6) CIERRE · PARAFRASEAR ≠ APROPIARTE
  const tNoC = s6('no'), tPaC = s6('parafrasear'), tConC = s6('con'), tApr = s6('apropiarte'), tIdC = s6('idea');
  function cierre(ctx, t) {
    const kT = resorte(t, tNoC - 0.06, Infinity, 3.2, 0.5);
    if (kT > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 500, kT);
      texto(ctx, '¡NO CONFUNDAS!', 540, 500, { f: 'M900', size: 84, color: A.oroL, align: 'center', ls: 2, trazo: A.navyN, grosor: 14,
        sombra: ['rgba(0,4,16,0.5)', 24, 8] });
      ctx.restore();
    }
    const tile = (x, ok, k, kSel) => {
      if (k <= 0.01) return;
      const w = 450, h = 380, y = 600;
      ctx.save();
      escalarEn(ctx, x + w / 2, y + h / 2, Math.min(1.06, k) * (1 + 0.05 * pulso(t, ok ? tIdC : tApr + 0.3, 0.4)));
      ctx.globalAlpha *= clamp(k * 1.6);
      ctx.translate(x + w / 2, y + h / 2); ctx.rotate((ok ? -1 : 1) * 0.03 * (1 - clamp(k))); ctx.translate(-(x + w / 2), -(y + h / 2));
      sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
      rr(ctx, x, y, w, h, 34);
      ctx.fillStyle = ok ? lin(ctx, 0, y, 0, y + h, [[0, '#23B56C'], [1, A.verdeD]]) : lin(ctx, 0, y, 0, y + h, [[0, '#F0463F'], [1, A.rojoD]]);
      ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
      insignia(ctx, x + w / 2, y + 92, 52, ok ? 'bien' : 'mal', 1, clamp(kSel), { borde: A.blanco });
      texto(ctx, ok ? 'PARAFRASEAR' : 'APROPIARTE', x + w / 2, y + 196, { f: 'M900', size: 43, color: A.blanco, align: 'center', ls: 1 });
      texto(ctx, ok ? 'tus palabras' : 'de una idea', x + w / 2, y + 262, { f: 'M800', size: 30, color: 'rgba(255,255,255,0.92)', align: 'center' });
      if (ok) texto(ctx, '+ (Autor, año)', x + w / 2, y + 312, { f: 'T700', size: 36, color: A.oroL, align: 'center' });
      else texto(ctx, 'sin citar al autor', x + w / 2, y + 304, { f: 'M800', size: 30, color: 'rgba(255,255,255,0.92)', align: 'center' });
      ctx.restore();
    };
    tile(70, true, resorte(t, tPaC - 0.08, Infinity, 3, 0.55), clamp((t - tPaC) / 0.3));
    tile(560, false, resorte(t, tApr - 0.08, Infinity, 3, 0.55), clamp((t - tApr) / 0.3));
    // ≠ entre las dos
    const kNe = resorte(t, tConC - 0.06, Infinity, 3.2, 0.5);
    if (kNe > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 790, kNe);
      sombra(ctx, 'rgba(0,4,16,0.5)', 16, 6);
      ctx.beginPath(); ctx.arc(540, 790, 50, 0, TAU); ctx.fillStyle = A.navyN; ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = A.oroL; ctx.stroke();
      igual(ctx, 540, 790, 22, A.oroL, clamp((t - tConC) / 0.25));
      ctx.restore();
    }
    // vuelve «¡YA ES MÍA!» y se tacha
    const uS = clamp((t - (tApr + 0.25)) / 0.22);
    if (uS > 0) {
      adhesivo(ctx, '¡YA ES MÍA!', 785, 1060, { rot: 0.06, k: lerp(1.6, 1, eo(uS)), alpha: clamp(uS * 3), size: 36 });
      const kX = clamp((t - (tApr + 0.6)) / 0.2);
      if (kX > 0) trazoCruz(ctx, 785, 1060, 140, kX, A.rojo, 22);
    }
  }

  // ================================================================ 7) LLAMADA FINAL
  const { tapS, tapC } = toquesCTA(s7);
  function cta(ctx, t) {
    llamadaFinal(ctx, t, { tSig: s7('siguenos'), tCom: s7('comparte'), tTes: s7('tesis'), tApa: s7('apa'), tapS, tapC });
  }

  // ================================================================ búho narrador
  const { ESQ, BI, PRI, PRC } = EST;
  const director = directorBuho([
    [0, { x: 540, y: 1935, w: 600, capa: 'frente', piso: 1 }, 0],
    [tCam - 0.15, { ...ESQ }, 0.5, { arco: -110 }],
    [tTuya - 0.25, { x: 300, y: 1830, w: 500, rot: -0.05 }, 0.35, { arco: -60 }],
    [sw[1] - 0.05, { x: 540, y: 1840, w: 440, rot: 0 }, 0.45, { arco: -80 }],
    // → paso 1: se zambulle en la tesis y vuelve por la izquierda
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.55, { curva: 'entra', arco: -150 }],
    [sw[2] + 0.62, { x: -240, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[2] + 0.64, { ...BI, rot: 0 }, 0.5, { curva: 'sale' }],
    // revisa con la lupa las palabras que se cambian
    [tCm3 - 0.35, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    [sw[3] - 0.1, { ...PRI, lupa: 0 }, 0.5, { arco: -60 }],
    [sw[4] - 0.1, { ...BI }, 0.5, { arco: -90 }],
    [tLoc - 0.4, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    [sw[5] - 0.05, { x: 540, y: 1850, w: 470, lupa: 0 }, 0.45, { arco: -80 }],
    ...clavesCTA({ tapS, tapC, tPara: s7('para'), tMarca: sw[7] }),
  ], {
    saltos: [[tOjo + 0.02, 60, 0.3], [tAlg - 0.05, 36, 0.24], [tPal - 0.05, 36, 0.24], [tTuya - 0.02, 55, 0.3], [s2('parafrasear') - 0.05, 60, 0.3],
      [s2('cita') - 0.05, 50, 0.28], [tAu3 - 0.05, 45, 0.28], [tRec - 0.05, 45, 0.28], [tPro5 - 0.05, 45, 0.28], [tAno - 0.05, 50, 0.28],
      [tOpc - 0.05, 40, 0.26], [tPaC - 0.05, 50, 0.28], [tIdC - 0.05, 60, 0.3]],
    niega: [[tNo - 0.02, tSig + 0.45], [tNo3 + 0.02, s3('limitarte') + 0.3], [tDeb4, tRec + 0.3], [tApr + 0.05, tApr + 0.55]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'sorprendido'], [tCam - 0.05, 'curioso'], [tAlg - 0.05, 'pensativo'], [tAut - 0.05, 'serio'], [tNo - 0.05, 'preocupado'],
      [tIdea - 0.05, 'serio'], [tTuya - 0.05, 'confundido'],
      [sw[1], 'feliz'], [s2('parafrasear') - 0.05, 'emocionado'], [s2('correctamente') - 0.05, 'confiado'], [s2('cita') - 0.05, 'guino'],
      [sw[2] - 0.06, 'emocionado'], [tIm - 0.05, 'pensativo'], [tAu3 - 0.05, 'idea'], [tNo3 - 0.05, 'serio'], [tCm3 - 0.2, 'curioso'],
      [tPals3 - 0.05, 'preocupado'],
      [sw[3], 'serio'], [tPro - 0.05, 'pensativo'], [tDeb4 - 0.05, 'serio'], [tAuto - 0.05, 'preocupado'],
      [sw[4], 'feliz'], [tPf - 0.05, 'confiado'], [tRed - 0.05, 'emocionado'], [tSinA - 0.05, 'idea'], [tAu5 - 0.05, 'feliz'],
      [tPag - 0.05, 'pensativo'], [tOpc - 0.05, 'guino'], [tLoc - 0.2, 'curioso'],
      [sw[5], 'serio'], [tPaC - 0.05, 'feliz'], [tApr - 0.05, 'preocupado'], [tIdC - 0.05, 'riendo'],
      [sw[6], 'emocionado'], [s7('siguenos') - 0.05, 'guino'], [s7('para') - 0.05, 'feliz'],
      [sw[7], 'birrete'],
    ],
  };

  // ================================================================ mundo, cámara, efectos encima
  const mundo = viajeTesis([[sw[2] - 0.12, 2.6, 0.85], [sw[3] - 0.08, 1.6, 0.6], [sw[4] - 0.08, 1.8, 0.6], [sw[5] - 0.08, -2.4, 0.9]],
    { desde: sw[2], hasta: sw[7] });
  const camara = camaraSerie({
    punches: [[tOjo, 0.06, 0.55], [tAlg, 0.02, 0.3], [tPal, 0.02, 0.3], [tTuya, 0.05, 0.5], [s2('parafrasear'), 0.03, 0.4], [tAu3, 0.03, 0.4],
      [tAuto, 0.04, 0.45], [tAno, 0.03, 0.4], [tOpc, 0.02, 0.35], [tApr, 0.04, 0.45]],
    golpes: [[tOjo, 12], [tSl + 0.18, 8], [tTuya, 12], [tRec, 6], [tAuto, 8]],
    respira: [[sw[2], sw[5]]],
    deriva: [sw[2], sw[7]],
  });
  function encima(ctx, t) {
    confeti(ctx, t, tIdC + 0.05, { n: 100, d: 3.0, semilla: 29 });
    confeti(ctx, t, s8('grupo') + 0.1, { n: 70, d: 3.2, semilla: 41, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const cues = [
    C(0.0, 'boom', 0.55), C(tOjo - 0.02, 'impact', 0.7), C(tOjo, 'pop_big', 0.6), C(0.16, 'swipe', 0.35, -0.6), C(0.38, 'swipe', 0.35, 0.6),
    C(0.56, 'blip', 0.4), C(0.6, 'whoosh', 0.5), C(0.62, 'paper', 0.5), C(tF1 + 0.1, 'scratch', 0.35), C(tF1 + 0.16, 'pop', 0.5, -0.3),
    C(tF2 + 0.1, 'scratch', 0.35), C(tF2 + 0.16, 'pop', 0.5, 0.3), C(tAut - 0.06, 'tap', 0.45, -0.4), C(tSl - 0.25, 'swoosh_up', 0.4, 0.4),
    C(tSl + 0.16, 'tap', 0.6), C(tSl + 0.18, 'impact', 0.5), C(2.0, 'blip', 0.3), C(3.25, 'blip', 0.3), C(tTuya - 0.06, 'error', 0.6),
    C(tTuya - 0.02, 'buzzer', 0.45), C(tTuya + 0.25, 'paper', 0.5), C(tTuya + 0.45, 'shimmer', 0.4), C(sw[1] - 0.12, 'whoosh', 0.7),
    // intro
    C(s2('parafrasear') - 0.12, 'ticks', 0.45), C(s2('parafrasear') + 0.05, 'pop_big', 0.6), C(s2('parafrasear') + 0.3, 'scribble', 0.5),
    C(s2('correctamente') - 0.06, 'success_small', 0.55), C(s2('sin') - 0.06, 'pop', 0.55, -0.3), C(s2('olvidar') - 0.04, 'pop', 0.45),
    C(s2('cita') - 0.25, 'swoosh_up', 0.5, 0.4), C(s2('cita') + 0.1, 'shimmer', 0.45), C(sw[2] - 0.45, 'whoosh', 0.6),
    // paso 1 · idea original
    C(tO, 'swoosh_up', 0.55), C(tId3 - 0.1, 'pop', 0.55, -0.3), C(tId3, 'ding', 0.4), C(tAu3 - 0.06, 'pop_big', 0.55, 0.4), C(tAu3, 'shimmer', 0.35),
    C(tNo3, 'impact', 0.4), C(tDos - 0.05, 'pop', 0.5, -0.4), C(tDos + 0.1, 'pop', 0.5, 0), C(tTres - 0.05, 'pop', 0.5, 0.4),
    C(tPals3 - 0.05, 'buzzer', 0.4), C(tPals3, 'pop_big', 0.5),
    // paso 2 · incorrecto
    C(sw[3] - 0.05, 'swoosh_up', 0.5), C(tI, 'whoosh', 0.5), C(tI + 0.2, 'paper', 0.45), C(tId4, 'scribble', 0.4), C(tId4 + 0.1, 'blip', 0.4),
    C(tId4 + 0.25, 'blip', 0.4), C(tId4 + 0.4, 'blip', 0.4), C(tRec - 0.05, 'error', 0.5), C(tRec, 'tap', 0.5), C(tAuto - 0.06, 'impact', 0.6),
    C(tAuto - 0.02, 'buzzer', 0.4), C(sw[4] - 0.15, 'swipe', 0.6, -0.6),
    // paso 3 · correcto
    C(tC, 'swoosh_up', 0.55), C(tC + 0.25, 'success_small', 0.5), C(tExp - 0.08, 'pop', 0.5, -0.4), C(tId5, 'ding', 0.4),
    C(tRed - 0.06, 'pop_big', 0.5, -0.4), C(tRed, 'shimmer', 0.35), C(tSinA - 0.06, 'pop_big', 0.55), C(tSinA, 'ding', 0.45),
    C(tSig5 - 0.08, 'pop', 0.5, 0.4), C(tInc, 'typing', 0.55), C(tAu5, 'pop', 0.45, 0.1), C(tAno, 'pop', 0.45, 0.3), C(tAno + 0.25, 'success', 0.55),
    C(tLa2 - 0.04, 'pop_big', 0.5), C(tPag - 0.05, 'tap', 0.55), C(tPag, 'typing', 0.4), C(tOpc + 0.05, 'tap', 0.5), C(tOpc + 0.5, 'tap', 0.5),
    C(tOpc - 0.06, 'pop', 0.45, 0.4), C(tLoc - 0.35, 'swoosh_up', 0.45, 0.3), C(tLoc + 0.1, 'ding', 0.5), C(sw[5] - 0.15, 'whoosh', 0.7),
    // cierre
    C(tNoC - 0.06, 'pop_big', 0.6), C(tPaC - 0.08, 'pop_big', 0.55, -0.4), C(tPaC + 0.05, 'success_small', 0.5, -0.4),
    C(tConC - 0.06, 'pop', 0.5), C(tConC + 0.05, 'swipe', 0.4), C(tApr - 0.08, 'pop_big', 0.55, 0.4), C(tApr + 0.05, 'error', 0.45, 0.4),
    C(tApr + 0.4, 'tap', 0.55, 0.4), C(tApr + 0.6, 'scratch', 0.4, 0.4), C(tIdC + 0.05, 'confetti', 0.75), C(tIdC + 0.08, 'success', 0.55),
    C(sw[6] - 0.15, 'whoosh', 0.6),
    ...cuesCTA(s7, { tapS, tapC }),
    // búho narrador
    C(tCam - 0.15, 'swipe', 0.35, -0.4), C(sw[2] + 0.64, 'swipe', 0.45, -0.5), C(tCm3 - 0.35, 'swoosh_up', 0.35), C(sw[3] - 0.1, 'whoosh', 0.35),
    C(tLoc - 0.4, 'swoosh_up', 0.35),
    ...cuesMarca(sw[7], s8, 'responsabilidad'),
  ];

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[1], dibujar: gancho, pasa: 'camara', salida: 0.42 },
      { desde: sw[1], hasta: sw[2], dibujar: intro, pasa: 'camara', salida: 0.42 },
      { desde: sw[2], hasta: sw[5], dibujar: escena, pasa: 'camara', salida: 0.42 },
      { desde: sw[5], hasta: sw[6], dibujar: cierre, pasa: 'camara', salida: 0.42 },
      { desde: sw[6], hasta: sw[7], dibujar: cta },
    ],
    cabeceras: [
      { n: 1, etiqueta: 'PASO', color: A.oro, titulo: 'IDEA *ORIGINAL*', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: sw[3] - 0.1 },
      { n: 2, etiqueta: 'PASO', color: A.rojo, titulo: 'EJEMPLO *INCORRECTO*', tIn: sw[3] + 0.12, tFijo: sw[3] - 0.08, tOut: sw[4] - 0.1 },
      { n: 3, etiqueta: 'PASO', color: A.verde, colorD: A.verdeD, titulo: 'EJEMPLO *CORRECTO*', tIn: sw[4] + 0.12, tFijo: sw[4] - 0.08, tOut: sw[5] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[2] - 0.15) return { kIn: 0 };
      const act = t < sw[3] ? 0 : t < sw[4] ? 1 : t < sw[5] ? 2 : -1;
      return { n: 3, m: 1, kIn: eo(clamp((t - (sw[2] - 0.15)) / 0.35)), activo: act, hechos: [tAu3 + 0.3, tAuto + 0.3, tAno + 0.3],
        alpha: 1 - sstep((t - sw[7]) / 0.3), fiesta: tIdC };
    },
    marca: { tIn: sw[7] + 0.02, tLogo: s8('grupo') - 0.05, lemaPals: lema(porId.s8_marca, 1), tWa: s8('responsabilidad') + 0.2,
      tWeb: s8('responsabilidad') + 0.55, y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[7]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['algunas palabras', 'sea tuya.'], s2_intro: ['parafrasear correctamente'], s3_original: ['un autor.', 'dos o tres palabras.'],
        s4_incorrecto: ['reconocer su autoría.'], s5_correcto: ['redacción propia,', 'autor y año.', 'es opcional,'], s6_cierre: ['apropiarte'],
        s7_cta: ['APA 7!'],
      },
      excluir: ['s8_marca'],
    },
    subsAlpha: (t) => Math.min(sstep((t - (tCam - 0.15)) / 0.12), 1 - ventana(t, s2('parafrasear') - 0.12, sw[2] + 0.12, 0.12, 0.12),
      1 - ventana(t, sw[5] + 0.05, sw[6] + 0.12, 0.12, 0.1)),
    camara,
    rojo: (t) => 0.5 * ventana(t, tTuya - 0.05, tTuya + 0.35, 0.05, 0.3),
    destello: (t) => 0.3 * pulso(t, tOjo, 0.25) + 0.2 * pulso(t, tTuya, 0.25),
    encima,
    cues,
    T: { gancho: 0, alto: tOjo, drop: tNo - 0.02, intro: sw[1], e1: sw[2], e2: sw[3], e3: sw[4], cierre: sw[5], cta: sw[6],
      marca: sw[7], fin: s8('responsabilidad') + 0.6, confeti: tIdC + 0.05, logo: s8('grupo'), tono: -1, lead: 10 },
  });
}
