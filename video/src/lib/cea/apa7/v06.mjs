// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 6: «¿Cómo utilizar correctamente et al. en APA 7?» (≈45 s, 9:16).
// Sincronizado con las marcas de la voz del búho (timeline.json).
//  1) Gancho: desde el fotograma 0, una cita gigante «(Pérez, López, García, Torres, Ramírez, Flores, Rojas y Vargas,
//     2023)» que no cabe en la pantalla; los apellidos entran al compás (cada vez más rápido) y un contador de AUTORES
//     sube; en «citas» la cámara se aleja para mostrar lo larguísima que es; tiembla y en «error» cae el sello ¡ERROR!
//  2) Intro (la solución): la misma tira se pliega como un acordeón, apellido por apellido, hasta quedar
//     «(Pérez et al., 2023)» con «et al.» en dorado; borde verde y píldora APA 7.
//  3) Parte 1 · 3 o más autores: ficha de la obra con 4 autores; la cita INCORRECTA con los 4 apellidos, se resalta el
//     primer autor (1.º), se tachan los otros (sus fichas se funden en «et al.») y la tarjeta gira a CORRECTO;
//     «DESDE LA 1.ª CITA».
//  4) Parte 2 · ¡Importante!: «et al.» en cursiva ✗ frente a «et al.» normal ✓; la buena crece, el punto cae en su
//     sitio después de «al» y se explica que es una abreviatura (et alii = «y otros»).
//  5) Parte 3 · si hay ambigüedad: dos obras distintas quedan iguales al abreviar «(Pérez et al., 2023)» → ¿CUÁL ES
//     CUÁL?; se agregan apellidos «(Pérez, López, García, et al., 2023)» / «(…, Ramos, et al., 2023)» → se diferencian.
//  6) Cierre «¡Ahora ya sabes!», 7) encuesta «¿Lo sabías?» SÍ / NO, 8) llamada final y 9) marca «APA 7 explicado
//     fácilmente». Apellidos, años y obras: ejemplos ilustrativos.
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, sstep, ventana, resorte, pulso, sacudida, insignia, halo,
  escalarEn, oroGrad, icoLibro, trazoCruz, flecha } from './base.mjs';
import { onda, rafaga, brillitos, confeti } from './fondo.mjs';
import { tarjetaCita } from './documento.mjs';
import { selloGoma } from './documento.mjs';
import { pildora } from './piezas.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, invitaComentar, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca,
  cue as C } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-06_como-usar-et-al_45s_9x16.mp4';

/** Silueta de persona (ícono de autor). */
function persona(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 0.21, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.36, s * 0.36, s * 0.3, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Signo «=» dibujado; tacha 0..1 lo convierte en «≠». */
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

/** Línea de texto con tramos { s, f, c, hl ('r,g,b'), hlK, hlA, alpha }. Devuelve { W, cajas }. */
function lineaRica(ctx, partes, x, y, { size = 48, align = 'left', alpha = 1 } = {}) {
  const ws = partes.map((p) => medir(p.s, p.f || 'T400', size));
  const W = ws.reduce((a, b) => a + b, 0);
  let xx = align === 'center' ? x - W / 2 : align === 'right' ? x - W : x;
  const cajas = {};
  if (alpha <= 0.003) return { W, cajas };
  ctx.save();
  ctx.globalAlpha *= alpha;
  partes.forEach((p, i) => {
    const hk = p.hlK ?? 1;
    if (p.hl && hk > 0.01) {
      ctx.fillStyle = `rgba(${p.hl},${p.hlA ?? 0.5})`;
      rr(ctx, xx - 6, y - size * 0.6, (ws[i] + 12) * hk, size * 1.16, Math.min(10, size * 0.2)); ctx.fill();
    }
    texto(ctx, p.s, xx, y, { f: p.f || 'T400', size, color: p.c || A.tinta, alpha: p.alpha ?? 1 });
    if (p.id) cajas[p.id] = { x0: xx, x1: xx + ws[i], cx: xx + ws[i] / 2, cy: y };
    xx += ws[i];
  });
  ctx.restore();
  return { W, cajas };
}

/** Tamaño de letra que hace caber s (fuente f) en maxW, sin pasar de size. */
const ajustar = (s, f, size, maxW) => Math.min(size, (size * maxW) / medir(s, f, size));

export function buildStoryboard(tl) {
  const { porId, mk, sw } = tiempos(tl, { s3_regla: 0.25, s4_importante: 0.15, s8_cta: 0.7 });
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_regla'), s4 = mk('s4_importante'), s5 = mk('s5_ambiguedad');
  const s6 = mk('s6_cierre'), s7 = mk('s7_comenta'), s8 = mk('s8_cta'), s9 = mk('s9_marca');
  const FIJO = sw.map((v) => v + 0.62);

  // ================================================================ 1–2) APERTURA · la cita que no cabe → et al.
  const B = 0.5;                                                     // pulso de la música (120 BPM)
  const tDrop = s1('citas');                                         // el compás arranca aquí (alejamiento)
  const tPod = s1('podrias'), tErr = s1('error');
  const tn = [0, tDrop - 5 * B, tDrop - 4 * B, tDrop - 3 * B, tDrop - 2 * B, tDrop - 1.5 * B, tDrop - B, tDrop - 0.5 * B];
  const tZ = tDrop + 0.04;
  const tSol = s2('te') + 0.06, tC0 = s2('utilizar') - 0.08, tEt = s2('et'), tApa2 = s2('apa');
  const FS = 150, YT = 800;
  const NOM = ['Pérez', 'López', 'García', 'Torres', 'Ramírez', 'Flores', 'Rojas', 'Vargas'];
  const PZ = [{ s: '(' }, { s: 'Pérez', nom: 0 }, { s: ' et al.', etal: true }];
  for (let i = 1; i < NOM.length; i++) {
    PZ.push({ s: i === NOM.length - 1 ? ' y ' : ', ', medio: i });
    PZ.push({ s: NOM[i], nom: i, medio: i });
  }
  PZ.push({ s: ', ' }, { s: '2023)', fin: true });
  for (const p of PZ) p.w = medir(p.s, 'T400', FS);
  const xs = [];
  let acc = 0;
  for (const p of PZ) { xs.push(acc); if (!p.etal) acc += p.w; }
  const WT0 = acc, FIT = 960 / WT0, SMAX = 0.62;
  const iFin = PZ.length - 1, cFin = xs[iFin] + PZ[iFin].w / 2;
  const offs = [...NOM.map((_, i) => PZ.findIndex((p) => p.nom === i)), iFin].map((i) => 540 - (xs[i] + PZ[i].w / 2));
  const tLand = [...tn, tDrop];
  const desplaz = (t) => {
    let o = offs[0];
    for (let i = 1; i < offs.length; i++) {
      const d = Math.min(0.3, 0.8 * (tLand[i] - tLand[i - 1]));
      o = lerp(o, offs[i], eio(clamp((t - (tLand[i] - d)) / d)));
    }
    return o;
  };
  const tColapso = (m) => tC0 + (NOM.length - 1 - m) * 0.17;
  function estadoTira(t) {
    for (const p of PZ) {
      if (p.etal) p.q = eo(clamp((t - (tEt - 0.1)) / 0.35));
      else if (p.medio) p.q = 1 - eio(clamp((t - tColapso(p.medio)) / 0.28));
      else p.q = 1;
    }
    const WT = PZ.reduce((a, p) => a + p.w * p.q, 0);
    if (t < tZ) return { X0: desplaz(t), s: 1 };
    if (t < sw[1]) {
      const m = eio(clamp((t - tZ) / 0.5));
      const s = Math.exp(lerp(0, Math.log(FIT), m));
      const P = lerp(540, 540 - (WT0 * FIT) / 2 + cFin * FIT, m);
      return { X0: P - cFin * s, s };
    }
    const s = Math.min(SMAX, 960 / WT);
    return { X0: 540 - (WT * s) / 2, s };
  }
  function tira(ctx, t) {
    const { X0, s } = estadoTira(t);
    const WT = PZ.reduce((a, p) => a + p.w * p.q, 0);
    let tx = 0, ty = 0;
    if (t >= tPod && t < tErr) {
      const amp = 7 * clamp((t - tPod) / (tErr - tPod));
      tx = Math.sin(t * 61) * amp; ty = Math.cos(t * 47) * amp * 0.5;
    } else { [tx, ty] = sacudida(t, tErr, 0.45, 18, 3); }
    const pad = 52 * s, h = FS * 1.62 * s, y = YT + ty;
    const x0 = X0 - pad + tx, x1 = X0 + WT * s + pad + tx;
    ctx.save();
    if (t < 0.6) halo(ctx, 540, YT, 520, '242,201,106', 0.25 * (1 - t / 0.6));
    sombra(ctx, 'rgba(0,4,16,0.5)', 26 * s + 8, 10 * s + 3);
    rr(ctx, x0, y - h / 2, x1 - x0, h, Math.min(30, h * 0.24));
    ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    const kR = clamp((t - (tErr - 0.04)) / 0.15) * (1 - clamp((t - tC0) / 0.6));
    const kV = clamp((t - (tEt + 0.3)) / 0.3);
    if (kR > 0.01 || kV > 0.01) {
      ctx.lineWidth = Math.max(5, 9 * s);
      ctx.strokeStyle = kV > 0.01 ? `rgba(30,158,94,${kV})` : `rgba(224,49,43,${kR})`;
      ctx.stroke();
    }
    let x = X0 + tx;
    const cajas = {};
    for (const p of PZ) {
      const w = p.w * p.q * s;
      if (p.q > 0.01) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s * p.q, s);
        if (p.etal) {
          ctx.fillStyle = 'rgba(242,201,106,0.7)';
          rr(ctx, 14, -FS * 0.58, p.w - 8, FS * 1.12, 16); ctx.fill();
        }
        const rojo = p.medio && t >= tErr - 0.04;
        texto(ctx, p.s, 0, 0, { f: 'T400', size: FS, color: rojo ? A.rojoD : A.tinta, alpha: clamp(p.q * 2) });
        ctx.restore();
        if (p.medio && p.q < 0.98) {                               // pliegues del acordeón
          ctx.save();
          ctx.strokeStyle = `rgba(11,46,89,${0.45 * (1 - p.q)})`; ctx.lineWidth = 2;
          for (let k = 0; k <= 3; k++) {
            const xx = x + (w * k) / 3;
            ctx.beginPath(); ctx.moveTo(xx, y - h * 0.36); ctx.lineTo(xx, y + h * 0.36); ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (p.etal) cajas.etal = { x0: x, x1: x + w, cx: x + w / 2, cy: y };
      x += w;
    }
    ctx.restore();
    return { x0, x1, y, h, cajas };
  }
  function contador(ctx, t) {
    const kIn = resorte(t, -0.3, Infinity, 3, 0.55), kOut = 1 - sstep((t - (sw[1] + 0.02)) / 0.22);
    const k = kIn * kOut;
    if (k <= 0.01) return;
    const n = 1 + tn.slice(1).filter((x) => t >= x - 0.05).length;
    const err = t >= tErr - 0.04;
    const lbl = n === 1 ? 'AUTOR' : 'AUTORES';
    const wL = medir('AUTORES', 'M900', 40, 3), w = 104 + wL + 40, h = 100, x0 = 540 - w / 2, y = 470;
    ctx.save();
    escalarEn(ctx, 540, y, k);
    sombra(ctx, 'rgba(0,4,16,0.55)', 24, 10);
    rr(ctx, x0, y - h / 2, w, h, h / 2); ctx.fillStyle = A.navyN; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 5; ctx.strokeStyle = err ? A.rojo : A.oro; ctx.stroke();
    const pop = 1 + 0.32 * Math.max(...tn.slice(1).map((x) => pulso(t, x, 0.25)));
    ctx.save();
    escalarEn(ctx, x0 + 52, y, pop);
    ctx.beginPath(); ctx.arc(x0 + 52, y, 38, 0, TAU);
    ctx.fillStyle = err ? A.rojo : oroGrad(ctx, x0 + 14, y - 38, x0 + 90, y + 38); ctx.fill();
    texto(ctx, String(n), x0 + 52, y + 3, { f: 'M900', size: 50, color: err ? A.blanco : A.navyD, align: 'center' });
    ctx.restore();
    texto(ctx, lbl, x0 + 104, y + 3, { f: 'M900', size: 40, color: A.blanco, ls: 3 });
    ctx.restore();
  }
  function apertura(ctx, t) {
    contador(ctx, t);
    const r = tira(ctx, t);
    // ---- tras alejarse: cota roja bajo la tira y «¡8 APELLIDOS EN UNA CITA!»
    const kFin = 1 - sstep((t - (sw[1] + 0.02)) / 0.22);
    const kCota = clamp((t - (tZ + 0.4)) / 0.3) * kFin;
    const yc = r.y + r.h / 2 + 34;
    if (kCota > 0.01) {
      const xm = (r.x0 + r.x1) / 2, half = ((r.x1 - r.x0) / 2 - 6) * eo(kCota);
      ctx.save();
      ctx.globalAlpha *= clamp(kCota * 2);
      ctx.strokeStyle = A.rojo; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(xm - half, yc); ctx.lineTo(xm + half, yc); ctx.stroke();
      for (const xx of [xm - half, xm + half]) { ctx.beginPath(); ctx.moveTo(xx, yc - 16); ctx.lineTo(xx, yc + 16); ctx.stroke(); }
      ctx.restore();
    }
    const kP8 = resorte(t, tZ + 0.55, Infinity, 3, 0.55) * kFin;
    pildora(ctx, '¡8 APELLIDOS EN UNA CITA!', 540, yc + 76, { k: kP8, bg: lin(ctx, 0, yc + 36, 0, yc + 116, [[0, '#F0463F'], [1, A.rojoD]]),
      fg: A.blanco, size: 36, h: 80, f: 'M900', ls: 1 });
    // ---- ¡ERROR!
    selloGoma(ctx, '¡ERROR!', 540, YT + 6, t, tErr - 0.06, { color: A.rojo, tam: 96, rot: -0.1, tOut: sw[1] + 0.12, icono: 'cruz' });
    if (t >= tErr) rafaga(ctx, 540, YT, t, tErr, { r0: 200, r1: 560, n: 18, color: '255,130,120' });
    // ---- la solución
    const kS = resorte(t, tSol, Infinity, 3, 0.55);
    pildora(ctx, '¡LA SOLUCIÓN!', 540, 470, { k: kS, bg: oroGrad(ctx, 300, 424, 780, 516), fg: A.navyD, size: 46, h: 96, f: 'M900', ls: 2 });
    if (t >= tSol + 0.1) brillitos(ctx, 540, 470, t, tSol + 0.1, { r: 260, n: 10 });
    if (r.cajas.etal && t >= tEt + 0.05) {
      brillitos(ctx, r.cajas.etal.cx, r.y, t, tEt + 0.05, { r: 200, n: 12 });
      onda(ctx, r.cajas.etal.cx, r.y, t, tEt + 0.02, { r0: 40, r1: 300, ancho: 10 });
    }
    const kA = resorte(t, tApa2 - 0.06, Infinity, 3, 0.55);
    pildora(ctx, 'APA 7', 540, YT + 150, { k: kA, bg: lin(ctx, 0, YT + 110, 0, YT + 190, [[0, A.verde], [1, A.verdeD]]), fg: A.blanco, size: 40,
      h: 82, f: 'M900', ls: 3, icono: (c, x, y, sz) => insignia(c, x, y, sz * 0.6, 'bien', 1, 1, { borde: A.blanco }) });
  }

  // ================================================================ 3) PARTE 1 · 3 o más autores
  const tObra = s3('para') - 0.05;
  const tCh = [s3('con') - 0.04, s3('tres') - 0.04, s3('o') - 0.02, s3('mas') - 0.02];
  const tB3 = s3('autores') - 0.04, tCard = s3('apa') - 0.12, tHlP = s3('apellido') - 0.05, tPrim = s3('primer') - 0.04;
  const tSeg = s3('seguido');
  const tTach = [tSeg - 0.02, tSeg + 0.14, tSeg + 0.3];
  const tFlip = s3('et') - 0.1, tDesde = s3('primera') - 0.12;
  const YO = 466, HO = 196, YC = 712;
  const CH = { size: 32, h: 66, f: 'M800' };
  const chW = NOM.slice(0, 4).map((n) => medir(n, CH.f, CH.size, 0.5) + CH.h * 0.72 + 12 + 48);
  const chGap = 18, chTot = chW.reduce((a, b) => a + b, 0) + 3 * chGap;
  const chX = [];
  { let x = 540 - chTot / 2; for (const w of chW) { chX.push(x + w / 2); x += w + chGap; } }
  const xMerge = (chX[1] + chX[3]) / 2, yCh = YO + 134;
  function obra(ctx, t) {
    const k = resorte(t, tObra, Infinity, 2.8, 0.55);
    if (k <= 0.01) return;
    const x = 70, w = 940;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 1.6);
    ctx.translate(0, (1 - Math.min(1, k)) * 140);
    sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
    rr(ctx, x, YO, w, HO, 30); ctx.fillStyle = lin(ctx, 0, YO, 0, YO + HO, [[0, '#1C5CA8'], [1, A.navyD]]); ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 4; ctx.strokeStyle = A.oro; ctx.stroke();
    icoLibro(ctx, x + 52, YO + 50, 40, A.oroL);
    texto(ctx, 'UNA OBRA · 2023', x + 90, YO + 52, { f: 'M900', size: 30, color: A.oroL, ls: 2 });
    const kB = resorte(t, tB3, Infinity, 3.2, 0.5);
    pildora(ctx, '3 O MÁS AUTORES', x + w - 22, YO + 50, { k: kB, align: 'right', bg: oroGrad(ctx, 600, YO + 24, 1000, YO + 76), fg: A.navyD,
      size: 26, h: 54, f: 'M900' });
    if (t >= tB3 + 0.1) brillitos(ctx, x + w - 150, YO + 50, t, tB3 + 0.1, { r: 140, n: 8 });
    // fichas de autores
    const icoP = (c, xx, yy, sz) => persona(c, xx, yy, sz * 0.95, A.navyM);
    NOM.slice(0, 4).forEach((n, i) => {
      const kc = resorte(t, tCh[i], Infinity, 3.2, 0.5);
      if (kc <= 0.01) return;
      let xx = chX[i], sc = 1, al = 1;
      if (i > 0) {
        const u = eio(clamp((t - (tTach[0] + (i - 1) * 0.08)) / 0.45));
        xx = lerp(chX[i], xMerge, u); sc = 1 - 0.45 * u; al = 1 - sstep((t - (tFlip - 0.05)) / 0.2);
      }
      if (al <= 0.01) return;
      const dest = i === 0 && t >= tHlP;
      ctx.save();
      ctx.globalAlpha *= al;
      escalarEn(ctx, xx, yCh, sc);
      pildora(ctx, n, xx, yCh, { k: kc, bg: A.blanco, fg: A.navyD, borde: dest ? A.oroL : null, size: CH.size, h: CH.h, f: CH.f, icono: icoP });
      if (i > 0 && t >= tTach[i - 1]) {
        ctx.strokeStyle = A.rojo; ctx.lineWidth = 6; ctx.lineCap = 'round';
        const ww = chW[i] * 0.42 * clamp((t - tTach[i - 1]) / 0.2);
        ctx.beginPath(); ctx.moveTo(xx - chW[i] * 0.42, yCh); ctx.lineTo(xx - chW[i] * 0.42 + 2 * ww, yCh); ctx.stroke();
      }
      ctx.restore();
      if (dest) halo(ctx, xx, yCh, 120, '242,201,106', 0.3 * eo(clamp((t - tHlP) / 0.3)));
    });
    // «1.º» sobre el primer autor
    const k1 = resorte(t, tPrim, Infinity, 3.4, 0.5);
    if (k1 > 0.01) {
      const bx = chX[0] - chW[0] / 2 + 8, by = yCh - 38;
      ctx.save(); escalarEn(ctx, bx, by, k1);
      ctx.beginPath(); ctx.arc(bx, by, 26, 0, TAU); ctx.fillStyle = oroGrad(ctx, bx - 26, by - 26, bx + 26, by + 26); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = A.blanco; ctx.stroke();
      texto(ctx, '1.º', bx, by + 2, { f: 'M900', size: 22, color: A.navyD, align: 'center' });
      ctx.restore();
    }
    // las fichas se funden en «et al.»
    const kE = resorte(t, tFlip, Infinity, 3.2, 0.5);
    if (kE > 0.01) {
      const wE = medir('et al.', 'T700', 38) + 48;
      ctx.save(); escalarEn(ctx, xMerge, yCh, kE);
      sombra(ctx, 'rgba(0,4,16,0.4)', 14, 5);
      rr(ctx, xMerge - wE / 2, yCh - 33, wE, 66, 33); ctx.fillStyle = oroGrad(ctx, xMerge - wE / 2, yCh - 33, xMerge + wE / 2, yCh + 33); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 3; ctx.strokeStyle = '#FFF1C9'; ctx.stroke();
      texto(ctx, 'et al.', xMerge, yCh + 2, { f: 'T700', size: 38, color: A.navyD, align: 'center' });
      ctx.restore();
      if (t >= tFlip + 0.1) brillitos(ctx, xMerge, yCh, t, tFlip + 0.1, { r: 150, n: 10 });
    }
    ctx.restore();
  }
  let hCard = 0;
  function regla(ctx, t) {
    obra(ctx, t);
    const kG = eio(clamp((t - tFlip) / 0.5));
    const hlP = { hl: '120,175,255', hlK: eo(clamp((t - tHlP) / 0.3)), hlA: 0.5 };
    const antes = [
      { s: '(' }, { s: 'Pérez', id: 'p', ...hlP },
      { s: ', ' }, { s: 'López', tachar: clamp((t - tTach[0]) / 0.2), c: t >= tTach[0] ? A.rojoD : A.tinta },
      { s: ', ' }, { s: 'García', tachar: clamp((t - tTach[1]) / 0.2), c: t >= tTach[1] ? A.rojoD : A.tinta },
      { s: ' y ' }, { s: 'Torres', tachar: clamp((t - tTach[2]) / 0.2), c: t >= tTach[2] ? A.rojoD : A.tinta },
      { s: ',\u00A02023).' },
    ];
    const despues = [
      { s: '(' }, { s: 'Pérez', id: 'p', ...hlP }, { s: ' ' },
      { s: 'et\u00A0al.', id: 'ea', hl: '242,201,106', hlK: eo(clamp((t - (tFlip + 0.3)) / 0.3)), hlA: 0.7 },
      { s: ',\u00A02023).' },
    ];
    const base = { x: 70, y: YC, w: 940, size: 54, estado: 'mal', etiqueta: 'INCORRECTO', estado2: 'bien', etiqueta2: 'CORRECTO',
      nota: 'Ejemplo ilustrativo' };
    if (!hCard) hCard = tarjetaCita(ctx, t, { ...base, tramos: antes, k: 0 }).h;
    const kC = eo(clamp((t - tCard) / 0.45));
    if (kC > 0.01) {
      const r = tarjetaCita(ctx, t, { ...base, tramos: kG < 0.5 ? antes : despues, kGiro: kG, minH: hCard, k: kC, desde: 'fondo',
        sacudir: sacudida(t, tTach[0], 0.35, 8, 2) });
      if (r.cajas.ea && t >= tFlip + 0.35) brillitos(ctx, r.cajas.ea.cx, r.cajas.ea.cy, t, tFlip + 0.35, { r: 140, n: 10 });
      const yP = r.y + r.h + 70;
      const kD = resorte(t, tDesde, Infinity, 3, 0.55);
      pildora(ctx, 'DESDE LA 1.ª CITA', 540, yP, { k: kD, bg: lin(ctx, 0, yP - 40, 0, yP + 40, [[0, A.verde], [1, A.verdeD]]), fg: A.blanco,
        size: 38, h: 82, f: 'M900', ls: 2, icono: (c, x, y, sz) => {
          c.beginPath(); c.arc(x, y, sz * 0.5, 0, TAU); c.fillStyle = A.blanco; c.fill();
          texto(c, '1', x, y + 2, { f: 'M900', size: sz * 0.62, color: A.verdeD, align: 'center' });
        } });
      if (t >= tDesde + 0.15) brillitos(ctx, 540, yP, t, tDesde + 0.15, { r: 220, n: 10 });
    }
  }

  // ================================================================ 4) PARTE 2 · ¡Importante!
  const tImp = s4('importante'), tEt4 = s4('et'), tNo4 = s4('no'), tCur = s4('cursiva'), tLle = s4('lleva'), tPun = s4('punto');
  const tDes = s4('despues'), tPor = s4('porque'), tAbr = s4('abreviatura');
  const tMorf = tLle - 0.3;
  const YB = 650;
  function baldosa(ctx, t, { cx, cy, w, h, k, italica, ver, size, band = 1, alpha = 1, rot = 0, punto = 1, yPunto = 0, oroPunto = 0 }) {
    if (k <= 0.01 || alpha <= 0.01) return null;
    ctx.save();
    ctx.globalAlpha *= alpha * clamp(k * 1.6);
    ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(Math.min(1.06, k), Math.min(1.06, k)); ctx.translate(-cx, -cy);
    const x = cx - w / 2, y = cy - h / 2, hb = 60 * band;
    sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
    rr(ctx, x, y, w, h, 30); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    const col = ver > 0.5 ? (italica ? A.rojo : A.verde) : A.navyM;
    if (band > 0.01) {
      ctx.save();
      rr(ctx, x, y, w, h, 30); ctx.clip();
      ctx.globalAlpha *= band;
      ctx.fillStyle = col; ctx.fillRect(x, y, w, hb);
      texto(ctx, italica ? 'EN CURSIVA' : 'SIN CURSIVA', cx, y + hb / 2 + 2, { f: 'M900', size: 28, color: A.blanco, align: 'center', ls: 3 });
      ctx.restore();
    }
    ctx.lineWidth = 5; ctx.strokeStyle = ver > 0.5 ? col : 'rgba(11,46,89,0.25)';
    rr(ctx, x, y, w, h, 30); ctx.stroke();
    // «et al» + «.»
    const f = italica ? 'T400i' : 'T400';
    const ty = y + hb + (h - hb) / 2;
    const wTxt = medir('et al', f, size), wDot = medir('.', f, size);
    const x0 = cx - (wTxt + wDot) / 2;
    texto(ctx, 'et al', x0, ty, { f, size, color: A.tinta });
    let dot = null;
    if (punto > 0.01) {
      texto(ctx, '.', x0 + wTxt, ty + yPunto, { f, size, color: oroPunto > 0.5 ? A.oroD : A.tinta, alpha: punto });
      dot = { x: x0 + wTxt + wDot / 2, y: ty + size * 0.3 + yPunto };
    }
    ctx.restore();
    return { x0, wTxt, ty, dot };
  }
  function importante(ctx, t) {
    const uM = eio(clamp((t - tMorf) / 0.45));
    // ---- baldosa izquierda: cursiva ✗ (se cae al transformarse)
    const kL = resorte(t, tNo4 + 0.04, Infinity, 3, 0.55);
    const verL = clamp((t - (tCur - 0.02)) / 0.15);
    if (uM < 1) {
      const caida = uM * uM;
      baldosa(ctx, t, { cx: 295 - uM * 60, cy: YB + caida * 900, w: 450, h: 300, k: kL, italica: true, ver: verL, size: 116,
        alpha: 1 - uM, rot: -0.35 * uM });
      if (verL > 0 && uM < 0.6) trazoCruz(ctx, 295 - uM * 60, YB + 30 + caida * 900, 210, verL, A.rojo, 22);
    }
    // ---- baldosa derecha: normal ✓ → crece al centro con el punto
    const kR = resorte(t, tEt4 - 0.06, Infinity, 3, 0.55);
    const verR = clamp((t - (tCur + 0.18)) / 0.15);
    const uD = clamp((t - (tPun - 0.32)) / 0.3);
    const rebote = t >= tPun - 0.02 ? Math.abs(Math.sin((t - tPun + 0.02) * 11)) * 34 * Math.exp(-(t - tPun) * 6) : 0;
    const sinPunto = t >= tMorf + 0.1 && uD <= 0;
    const r = baldosa(ctx, t, { cx: lerp(785, 540, uM), cy: lerp(YB, YB + 10, uM), w: lerp(450, 820, uM), h: lerp(300, 340, uM), k: kR,
      italica: false, ver: verR, size: lerp(116, 184, uM), band: 1 - uM,
      punto: sinPunto ? 0 : 1, yPunto: uD > 0 ? -330 * (1 - eo(uD)) - rebote : 0, oroPunto: t >= tPun - 0.35 ? 1 : 0 });
    if (verR > 0 && uM < 0.5) insignia(ctx, lerp(785, 540, uM) + 200, YB - 140, 34, 'bien', 1 - uM * 2, verR, { borde: A.blanco });
    if (!r) return;
    // ---- el punto: aro dorado y píldora con flecha
    if (r.dot && t >= tPun - 0.02) {
      onda(ctx, r.dot.x, r.dot.y, t, tPun, { r0: 20, r1: 170, ancho: 9 });
      const kA = ventana(t, tPun, tPor - 0.05, 0.2, 0.25);
      if (kA > 0.01) {
        ctx.save();
        ctx.globalAlpha *= kA;
        ctx.beginPath(); ctx.arc(r.dot.x, r.dot.y, 30 + 3 * Math.sin(t * 8), 0, TAU);
        ctx.lineWidth = 6; ctx.strokeStyle = A.oro; ctx.stroke();
        ctx.restore();
        const px = clamp(r.dot.x, 260, 820), py = 930;
        flecha(ctx, px, py - 46, r.dot.x, r.dot.y + 44, kA, { color: A.oroL, ancho: 8, punta: 24 });
        pildora(ctx, 'PUNTO DESPUÉS DE «al»', px, py, { k: kA, bg: oroGrad(ctx, px - 260, py - 40, px + 260, py + 40), fg: A.navyD, size: 34, h: 80,
          f: 'M900' });
      }
    }
    // «al» subrayado
    const kU = clamp((t - (tDes + 0.1)) / 0.35) * (1 - sstep((t - (sw[4] - 0.3)) / 0.2));
    if (kU > 0.01 && uM >= 1) {
      const size = 184, xa = r.x0 + medir('et ', 'T400', size), wa = medir('al', 'T400', size);
      ctx.save();
      ctx.strokeStyle = A.oro; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(xa, r.ty + size * 0.42); ctx.lineTo(xa + (wa + 40) * kU, r.ty + size * 0.42); ctx.stroke();
      ctx.restore();
    }
    // ---- abreviatura: et al. = et alii («y otros»)
    const kAb = resorte(t, tPor + 0.05, Infinity, 3, 0.55);
    if (kAb > 0.01) {
      ctx.save();
      escalarEn(ctx, 540, 940, kAb);
      ctx.globalAlpha *= clamp(kAb * 1.6);
      const wBox = 820, hBox = 170;
      sombra(ctx, 'rgba(0,4,16,0.5)', 24, 10);
      rr(ctx, 540 - wBox / 2, 940 - hBox / 2, wBox, hBox, 30); ctx.fillStyle = A.navyN; ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 4; ctx.strokeStyle = A.oro; ctx.stroke();
      lineaRica(ctx, [{ s: 'et al.', c: A.blanco }, { s: '  =  ', f: 'M900', c: A.oroL }, { s: 'et ', c: A.blanco }, { s: 'alii', c: A.oroL }],
        540, 912, { size: 62, align: 'center' });
      texto(ctx, 'ABREVIATURA LATINA DE «Y OTROS»', 540, 980, { f: 'M800', size: 26, color: A.blanco, align: 'center', ls: 2,
        alpha: clamp((t - (tAbr - 0.1)) / 0.25) });
      ctx.restore();
      if (t >= tAbr) brillitos(ctx, 700, 912, t, tAbr, { r: 160, n: 8 });
    }
  }

  // ================================================================ 5) PARTE 3 · si hay ambigüedad
  const tAbv = s5('abreviacion'), tGen = s5('genera'), tAmb = s5('ambiguedad'), tDos5 = s5('dos'), tTrab = s5('trabajos');
  const tIncl = s5('incluir'), tApe = s5('apellidos'), tDif = s5('diferenciarlos');
  const OBRAS = [
    { L: 'A', y: 474, full: 'Pérez, López, García, Torres y Ruiz (2023)', dif: 'García', col: A.oroL, t0: sw[4] + 0.1, pulso: tDos5 },
    { L: 'B', y: 800, full: 'Pérez, López, Ramos, Díaz y Vega (2023)', dif: 'Ramos', col: A.celeste, t0: sw[4] + 0.25, pulso: tTrab },
  ];
  const HA = 200;
  function obraAB(ctx, t, o, i) {
    const k = eo(clamp((t - o.t0) / 0.45));
    if (k <= 0.01) return;
    const x = 70, w = 940, y = o.y;
    const [dx, dy] = sacudida(t, tAmb + i * 0.06, 0.45, 12, 3 + i);
    ctx.save();
    ctx.globalAlpha *= k;
    ctx.translate((1 - k) * (i ? 760 : -760) + dx, dy);
    sombra(ctx, 'rgba(0,4,16,0.5)', 26, 10);
    rr(ctx, x, y, w, HA, 26); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    ctx.save();
    rr(ctx, x, y, w, HA, 26); ctx.clip();
    ctx.fillStyle = lin(ctx, x, 0, x + 96, 0, [[0, A.navyM], [1, A.navyD]]); ctx.fillRect(x, y, 96, HA);
    ctx.restore();
    const kp = 1 + 0.22 * pulso(t, o.pulso, 0.35);
    ctx.save(); escalarEn(ctx, x + 48, y + HA / 2 - 16, kp);
    texto(ctx, o.L, x + 48, y + HA / 2 - 16, { f: 'M900', size: 68, color: o.col, align: 'center' });
    ctx.restore();
    texto(ctx, 'OBRA', x + 48, y + HA / 2 + 46, { f: 'M900', size: 20, color: A.blanco, align: 'center', ls: 3 });
    texto(ctx, 'Ejemplo ilustrativo', x + w - 22, y + 26, { f: 'M600', size: 20, color: A.gris, align: 'right' });
    const xT = x + 96 + 30, wT = w - 96 - 56, cxT = xT + wT / 2, yT = y + HA / 2 + 10;
    const tA2 = tAbv - 0.05 + i * 0.15, tA3 = tIncl - 0.05 + i * 0.15;
    const k2 = (t - tA2) / 0.45, k3 = (t - tA3) / 0.45;
    const a1 = 1 - sstep(1.7 * k2), a2 = sstep(1.7 * k2 - 0.7) * (1 - sstep(1.7 * k3)), a3 = sstep(1.7 * k3 - 0.7);
    if (a1 > 0.003) {
      const sz = ajustar(o.full, 'T400', 44, wT);
      lineaRica(ctx, [{ s: o.full }], xT, yT, { size: sz, alpha: a1 });
    }
    if (a2 > 0.003) {
      const malo = t >= tAmb - 0.03;
      lineaRica(ctx, [{ s: '(Pérez ', c: malo ? A.rojoD : A.tinta }, { s: 'et al.', hl: '242,201,106', hlA: 0.6, c: malo ? A.rojoD : A.tinta },
        { s: ', 2023)', c: malo ? A.rojoD : A.tinta }], cxT, yT - (1 - Math.min(1, a2)) * 14, { size: 56, align: 'center', alpha: a2 });
    }
    if (a3 > 0.003) {
      const s3t = `(Pérez, López, ${o.dif}, et al., 2023)`;
      const sz = ajustar(s3t, 'T400', 48, wT);
      lineaRica(ctx, [{ s: '(Pérez, López, ' }, { s: o.dif, hl: '242,201,106', hlK: eo(clamp((t - tApe) / 0.3)), hlA: 0.75 },
        { s: ', ' }, { s: 'et al.', hl: '242,201,106', hlA: 0.35 }, { s: ', 2023)' }], cxT, yT, { size: sz, align: 'center', alpha: a3 });
    }
    ctx.restore();
  }
  function ambiguedad(ctx, t) {
    OBRAS.forEach((o, i) => obraAB(ctx, t, o, i));
    // signo entre las dos obras: = (rojo) → ≠ (verde)
    const yq = (OBRAS[0].y + HA + OBRAS[1].y) / 2;
    const kQ = resorte(t, tGen - 0.06, Infinity, 3.2, 0.5);
    if (kQ > 0.01) {
      const ok = t >= tApe + 0.2;
      ctx.save(); escalarEn(ctx, 540, yq, kQ * (1 + 0.12 * pulso(t, tAmb, 0.35) + 0.12 * pulso(t, tApe + 0.2, 0.35)));
      sombra(ctx, 'rgba(0,4,16,0.5)', 18, 6);
      ctx.beginPath(); ctx.arc(540, yq, 46, 0, TAU); ctx.fillStyle = ok ? A.verde : A.rojo; ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = A.blanco; ctx.stroke();
      igual(ctx, 540, yq, 21, A.blanco, ok ? clamp((t - (tApe + 0.2)) / 0.25) : 0);
      ctx.restore();
      const kInt = ventana(t, tAmb - 0.05, tApe + 0.15, 0.2, 0.2);
      if (kInt > 0.01) {
        for (const [xq, ph] of [[420, 0], [660, 1.7]]) {
          texto(ctx, '?', xq, yq - 6 + Math.sin(t * 6 + ph) * 8, { f: 'M900', size: 64, color: A.rojo, align: 'center', alpha: kInt,
            trazo: A.blanco, grosor: 8 });
        }
      }
    }
    // píldora: ¿CUÁL ES CUÁL? → ¡YA SE DIFERENCIAN!
    const yP = OBRAS[1].y + HA + 78;
    const kM = resorte(t, tAmb + 0.02, tDif - 0.12, 3, 0.55);
    if (kM > 0.01) pildora(ctx, '¿CUÁL ES CUÁL?', 540, yP, { k: kM, bg: lin(ctx, 0, yP - 40, 0, yP + 40, [[0, '#F0463F'], [1, A.rojoD]]), fg: A.blanco,
      size: 40, h: 82, f: 'M900', ls: 2 });
    const kB = resorte(t, tDif - 0.06, Infinity, 3, 0.55);
    if (kB > 0.01) {
      pildora(ctx, '¡YA SE DIFERENCIAN!', 540, yP, { k: kB, bg: lin(ctx, 0, yP - 40, 0, yP + 40, [[0, A.verde], [1, A.verdeD]]), fg: A.blanco,
        size: 40, h: 82, f: 'M900', ls: 2, icono: (c, x, y, sz) => insignia(c, x, y, sz * 0.6, 'bien', 1, 1, { borde: A.blanco }) });
      if (t >= tDif + 0.1) brillitos(ctx, 540, yP, t, tDif + 0.1, { r: 260, n: 12 });
    }
  }

  // ================================================================ 6) CIERRE · ¡Ahora ya sabes!
  const tAh = s6('ahora'), tYa = s6('ya'), tSab = s6('sabes'), tCo6 = s6('como'), tHac = s6('hacerlo');
  function cierre(ctx, t) {
    const kT = resorte(t, tAh - 0.06, Infinity, 3.2, 0.5);
    if (kT > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 500, kT);
      texto(ctx, '¡AHORA YA SABES!', 540, 500, { f: 'M900', size: 80, color: A.oroL, align: 'center', ls: 2, trazo: A.navyN, grosor: 14,
        sombra: ['rgba(0,4,16,0.5)', 24, 8] });
      ctx.restore();
    }
    const kC = resorte(t, tYa - 0.06, Infinity, 3, 0.55);
    if (kC > 0.01) {
      const x = 110, y = 600, w = 860, h = 190;
      ctx.save(); escalarEn(ctx, 540, y + h / 2, kC);
      sombra(ctx, 'rgba(0,4,16,0.55)', 30, 12);
      rr(ctx, x, y, w, h, 32); ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#1C5CA8'], [1, A.navyD]]); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 6; ctx.strokeStyle = oroGrad(ctx, x, y, x + w, y + h); ctx.stroke();
      lineaRica(ctx, [{ s: '(Pérez ', c: A.blanco }, { s: 'et al.', c: A.oroL }, { s: ', 2023)', c: A.blanco }], 540, y + h / 2 + 2,
        { size: 78, align: 'center' });
      ctx.restore();
      insignia(ctx, x + w - 12, y + 8, 40, 'bien', resorte(t, tSab - 0.04, Infinity, 3.4, 0.5), clamp((t - tSab) / 0.3), { borde: A.blanco });
    }
    const pil = (txt, x, y, t0) => pildora(ctx, txt, x, y, { k: resorte(t, t0, Infinity, 3.2, 0.5), bg: A.blanco, fg: A.navyD, size: 30, h: 68, f: 'M900',
      icono: (c, xx, yy, sz) => insignia(c, xx, yy, sz * 0.55, 'bien', 1, 1, { borde: A.blanco }) });
    pil('DESDE LA 1.ª CITA', 540, 880, tCo6 - 0.12);
    pil('SIN CURSIVA', 330, 972, tCo6 + 0.04);
    pil('CON PUNTO', 750, 972, tHac - 0.06);
  }

  // ================================================================ 7) ENCUESTA · ¿Lo sabías?
  function comenta(ctx, t) {
    invitaComentar(ctx, t, {
      t0: sw[6] + 0.05, tOut: sw[7] - 0.12, pregunta: '¿LO SABÍAS?', tPreg: s7('lo') - 0.05,
      opciones: [{ txt: 'SÍ', t: s7('lo'), tLlena: s7('si'), pct: 0.42 }, { txt: 'NO', t: s7('lo') + 0.12, tLlena: s7('no'), pct: 0.58 }],
    });
  }

  // ================================================================ 8) LLAMADA FINAL
  const { tapS, tapC } = toquesCTA(s8);
  function cta(ctx, t) {
    llamadaFinal(ctx, t, { tSig: s8('siguenos'), tCom: s8('comparte'), tTes: s8('tesis'), tApa: s8('apa'), tapS, tapC });
  }

  // ================================================================ búho narrador
  const { ESQ, BI, PRI, PRC } = EST;
  const director = directorBuho([
    [0, { x: 540, y: 1935, w: 600, capa: 'frente', piso: 1 }, 0],
    [0.72, { ...ESQ }, 0.5, { arco: -110 }],
    [tDrop - 0.08, { x: 310, y: 1830, w: 500, rot: -0.05 }, 0.35, { arco: -60 }],
    [sw[1] - 0.05, { x: 540, y: 1840, w: 440, rot: 0 }, 0.45, { arco: -80 }],
    // → parte 1: se zambulle en la tesis y vuelve por la izquierda
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.55, { curva: 'entra', arco: -150 }],
    [sw[2] + 0.62, { x: -240, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[2] + 0.64, { ...BI, rot: 0 }, 0.5, { curva: 'sale' }],
    [tHlP - 0.3, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    [tSeg - 0.1, { ...BI, lupa: 0 }, 0.45, { arco: -60 }],
    // parte 2
    [sw[3] - 0.1, { ...PRI }, 0.5, { arco: -90 }],
    [tLle - 0.35, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    [tPor - 0.1, { ...BI, lupa: 0 }, 0.45, { arco: -60 }],
    // parte 3
    [sw[4] - 0.05, { ...ESQ }, 0.45, { arco: -80 }],
    // cierre y encuesta
    [sw[5] - 0.05, { x: 540, y: 1850, w: 470 }, 0.45, { arco: -80 }],
    [sw[6] - 0.05, { ...ESQ }, 0.45, { arco: -60 }],
    ...clavesCTA({ tapS, tapC, tPara: s8('para'), tMarca: sw[8] }),
  ], {
    saltos: [[tDrop, 50, 0.28], [tErr - 0.02, 60, 0.3], [tEt - 0.05, 55, 0.3], [s3('tres') - 0.05, 40, 0.26], [s3('et') - 0.05, 55, 0.3],
      [tImp - 0.05, 60, 0.3], [tPun - 0.05, 45, 0.28], [tAmb - 0.05, 40, 0.26], [tDif - 0.05, 50, 0.28], [tHac - 0.05, 60, 0.3],
      [s7('si') - 0.05, 40, 0.26], [s7('no') - 0.05, 40, 0.26]],
    niega: [[tPod, tErr + 0.35], [tNo4 - 0.02, tCur + 0.3], [tAmb - 0.05, s5('entre') + 0.3]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'sorprendido'], [s1('escribes') - 0.05, 'curioso'], [s1('todos') - 0.05, 'confundido'], [tDrop - 0.05, 'sorprendido'],
      [tPod - 0.05, 'serio'], [tErr - 0.05, 'preocupado'],
      [sw[1], 'feliz'], [s2('utilizar') - 0.05, 'confiado'], [tEt - 0.05, 'emocionado'], [tApa2 - 0.05, 'guino'],
      [sw[2] - 0.06, 'emocionado'], [s3('para') - 0.05, 'pensativo'], [s3('tres') - 0.05, 'serio'], [tHlP - 0.05, 'curioso'],
      [tSeg - 0.05, 'idea'], [s3('et') - 0.05, 'feliz'], [s3('desde') - 0.05, 'confiado'],
      [sw[3], 'serio'], [tImp - 0.05, 'sorprendido'], [tNo4 - 0.05, 'serio'], [tCur + 0.15, 'feliz'], [tLle - 0.05, 'curioso'],
      [tPor - 0.05, 'idea'], [tAbr - 0.05, 'confiado'],
      [sw[4], 'pensativo'], [tAmb - 0.05, 'confundido'], [s5('debes') - 0.05, 'serio'], [tDif - 0.05, 'feliz'],
      [sw[5], 'emocionado'], [tHac - 0.05, 'riendo'],
      [sw[6], 'curioso'], [s7('comenta') - 0.05, 'guino'],
      [sw[7], 'emocionado'], [s8('siguenos') - 0.05, 'guino'], [s8('para') - 0.05, 'feliz'],
      [sw[8], 'birrete'],
    ],
  };

  // ================================================================ mundo, cámara, efectos encima
  const mundo = viajeTesis([[sw[2] - 0.12, 2.6, 0.85], [sw[3] - 0.08, 1.8, 0.6], [sw[4] - 0.08, 1.6, 0.6], [sw[5] - 0.08, -2.4, 0.9],
    [sw[6] - 0.08, 1.4, 0.5]], { desde: sw[2], hasta: sw[8] });
  const camara = camaraSerie({
    punches: [[0.22, 0.03, 0.4], [tDrop, 0.05, 0.5], [tErr, 0.06, 0.55], [tEt, 0.04, 0.45], [s3('tres'), 0.02, 0.3], [s3('et'), 0.04, 0.45],
      [tImp, 0.04, 0.45], [tCur, 0.03, 0.4], [tPun, 0.03, 0.4], [tAmb, 0.04, 0.45], [tDif, 0.03, 0.4], [tHac, 0.04, 0.45]],
    golpes: [[tErr, 14], [s3('et'), 6], [tCur, 6], [tAmb, 8]],
    respira: [[sw[2], sw[6]]],
    deriva: [sw[2], sw[8]],
  });
  function encima(ctx, t) {
    confeti(ctx, t, tHac + 0.05, { n: 100, d: 3.0, semilla: 31 });
    confeti(ctx, t, s9('grupo') + 0.1, { n: 70, d: 3.2, semilla: 43, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const cues = [
    C(0.0, 'boom', 0.5), C(0.02, 'whoosh', 0.5), C(0.06, 'paper', 0.45),
    ...tn.slice(1).flatMap((x, i) => [C(x - 0.18, 'swipe', 0.28, i % 2 ? 0.35 : -0.35), C(x, 'tap', 0.38 + i * 0.03), C(x + 0.02, 'blip', 0.3)]),
    C(tDrop - 0.02, 'whoosh', 0.6), C(tDrop + 0.05, 'swoosh_up', 0.4), C(tZ + 0.4, 'scan', 0.35), C(tZ + 0.55, 'pop_big', 0.5), C(tPod, 'heartbeat', 0.4), C(tErr - 0.08, 'impact', 0.7),
    C(tErr - 0.05, 'error', 0.6), C(tErr - 0.03, 'buzzer', 0.45),
    // intro: la solución
    C(sw[1] + 0.05, 'paper', 0.4), C(tSol, 'pop_big', 0.55), C(tSol + 0.08, 'shimmer', 0.35), C(tC0, 'scribble', 0.45),
    ...NOM.slice(1).map((_, i) => C(tColapso(i + 1) + 0.1, 'tap', 0.28, 0.3 - i * 0.1)),
    C(tEt - 0.08, 'pop_big', 0.6), C(tEt, 'ding', 0.5), C(tEt + 0.05, 'shimmer', 0.45), C(tEt + 0.3, 'success_small', 0.5),
    C(tApa2 - 0.06, 'pop_big', 0.5), C(sw[2] - 0.45, 'whoosh', 0.6),
    // parte 1
    C(tObra, 'swoosh_up', 0.5), ...tCh.map((x, i) => C(x, 'pop', 0.45, -0.45 + i * 0.3)), C(tB3, 'pop_big', 0.5),
    C(tCard, 'whoosh', 0.5), C(tCard + 0.15, 'paper', 0.45), C(tHlP, 'scan', 0.4), C(tPrim, 'ding', 0.4),
    ...tTach.map((x) => C(x, 'scribble', 0.35)), C(tTach[0] + 0.1, 'swoosh_up', 0.3), C(tFlip, 'swipe', 0.5), C(tFlip + 0.1, 'success', 0.55),
    C(tFlip + 0.15, 'shimmer', 0.4), C(tDesde, 'pop_big', 0.5), C(tDesde + 0.06, 'success_small', 0.45), C(sw[3] - 0.15, 'whoosh', 0.6),
    // parte 2
    C(sw[3] + 0.1, 'pop_big', 0.55), C(tImp - 0.02, 'impact', 0.45), C(s4('importante') + 0.45, 'swoosh_up', 0.35),
    C(tEt4 - 0.06, 'pop', 0.5, 0.4), C(tNo4 + 0.04, 'pop', 0.5, -0.4), C(tCur - 0.04, 'error', 0.5, -0.4), C(tCur, 'tap', 0.5, -0.4),
    C(tCur + 0.18, 'success_small', 0.5, 0.4), C(tMorf, 'whoosh', 0.45), C(tMorf + 0.05, 'swipe', 0.35, -0.5),
    C(tPun - 0.32, 'swoosh_up', 0.3), C(tPun - 0.03, 'boing', 0.45), C(tPun, 'pop', 0.45), C(tPun + 0.08, 'ding', 0.4),
    C(tDes + 0.1, 'scan', 0.35), C(tPor + 0.05, 'pop_big', 0.5), C(tAbr, 'shimmer', 0.4), C(sw[4] - 0.15, 'whoosh', 0.6),
    // parte 3
    C(OBRAS[0].t0, 'paper', 0.45, -0.4), C(OBRAS[1].t0, 'paper', 0.45, 0.4), C(tAbv - 0.05, 'swipe', 0.4, -0.3),
    C(tAbv + 0.1, 'swipe', 0.4, 0.3), C(tGen - 0.06, 'pop_big', 0.5), C(tAmb - 0.03, 'error', 0.5), C(tAmb, 'boing', 0.4),
    C(tAmb + 0.02, 'pop', 0.45), C(tDos5, 'tap', 0.4, -0.3), C(tTrab, 'tap', 0.4, 0.3), C(tIncl - 0.05, 'typing', 0.5),
    C(tIncl + 0.1, 'typing', 0.45), C(tApe, 'ding', 0.4), C(tApe + 0.2, 'swipe', 0.35), C(tDif - 0.06, 'success', 0.55),
    C(tDif + 0.05, 'shimmer', 0.4), C(sw[5] - 0.15, 'whoosh', 0.6),
    // cierre
    C(tAh - 0.06, 'pop_big', 0.6), C(tYa - 0.06, 'swoosh_up', 0.45), C(tSab, 'success_small', 0.5), C(tCo6 - 0.12, 'pop', 0.4),
    C(tCo6 + 0.04, 'pop', 0.4, -0.3), C(tHac - 0.06, 'pop', 0.4, 0.3), C(tHac + 0.05, 'confetti', 0.75), C(tHac + 0.08, 'success', 0.5),
    // encuesta
    C(sw[6] + 0.02, 'swoosh_up', 0.6), C(sw[6] + 0.1, 'pop_big', 0.6), C(s7('comenta') - 0.05, 'ding', 0.45),
    C(s7('si') - 0.04, 'pop', 0.6, -0.2), C(s7('si') + 0.3, 'ticks', 0.4), C(s7('no') - 0.04, 'pop', 0.6, 0.2), C(s7('no') + 0.3, 'ticks', 0.4),
    C(sw[7] - 0.15, 'whoosh', 0.6),
    ...cuesCTA(s8, { tapS, tapC }),
    // búho narrador
    C(0.72, 'swipe', 0.35, -0.4), C(sw[2] + 0.64, 'swipe', 0.45, -0.5), C(tHlP - 0.3, 'swoosh_up', 0.35), C(tLle - 0.35, 'swoosh_up', 0.35),
    ...cuesMarca(sw[8], s9, 'facilmente'),
  ];

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[2], dibujar: apertura, pasa: 'camara', salida: 0.42 },
      { desde: sw[2], hasta: sw[3], dibujar: regla, pasa: 'camara', salida: 0.42 },
      { desde: sw[3], hasta: sw[4], dibujar: importante, pasa: 'camara', salida: 0.42 },
      { desde: sw[4], hasta: sw[5], dibujar: ambiguedad, pasa: 'camara', salida: 0.42 },
      { desde: sw[5], hasta: sw[6], dibujar: cierre, pasa: 'camara', salida: 0.42 },
      { desde: sw[6], hasta: sw[7], dibujar: comenta },
      { desde: sw[7], hasta: sw[8], dibujar: cta },
    ],
    cabeceras: [
      { n: 1, etiqueta: 'PARTE', color: A.oro, titulo: '*3 O MÁS* AUTORES', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: sw[3] - 0.1 },
      { n: 2, etiqueta: 'PARTE', color: A.rojo, titulo: '*¡IMPORTANTE!*', tIn: sw[3] + 0.12, tFijo: tImp + 0.45, tOut: sw[4] - 0.1 },
      { n: 3, etiqueta: 'PARTE', color: A.azul, colorD: A.navyD, titulo: 'SI HAY *AMBIGÜEDAD*', tIn: sw[4] + 0.12, tFijo: sw[4] - 0.08,
        tOut: sw[5] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[2] - 0.15) return { kIn: 0 };
      const act = t < sw[3] ? 0 : t < sw[4] ? 1 : t < sw[5] ? 2 : -1;
      return { n: 3, m: 1, kIn: eo(clamp((t - (sw[2] - 0.15)) / 0.35)), activo: act, hechos: [tFlip + 0.4, tPun + 0.3, tDif + 0.3],
        alpha: 1 - sstep((t - sw[8]) / 0.3), fiesta: tHac };
    },
    marca: { tIn: sw[8] + 0.02, tLogo: s9('grupo') - 0.05, lemaPals: lema(porId.s9_marca, 1), tWa: s9('facilmente') + 0.2,
      tWeb: s9('facilmente') + 0.55, y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[8]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['todos los autores', 'un error!'], s2_intro: ['et al.'], s3_regla: ['3 o más autores,', 'primer autor', 'primera cita.'],
        s4_importante: ['cursiva.', 'punto', 'abreviatura.'], s5_ambiguedad: ['ambigüedad', 'más apellidos'], s7_comenta: ['sí o no.'],
        s8_cta: ['APA 7!'],
      },
      excluir: ['s9_marca'],
    },
    subsAlpha: (t) => Math.min(1 - ventana(t, sw[3] + 0.05, tImp + 0.5, 0.1, 0.12), 1 - ventana(t, sw[5] + 0.05, sw[6] + 0.12, 0.12, 0.1),
      1 - ventana(t, sw[6] + 0.05, sw[7] + 0.12, 0.12, 0.12)),
    camara,
    rojo: (t) => 0.5 * ventana(t, tErr - 0.05, tErr + 0.35, 0.05, 0.3) + 0.2 * ventana(t, tAmb - 0.03, tAmb + 0.3, 0.05, 0.25),
    destello: (t) => 0.25 * pulso(t, 0.02, 0.25) + 0.25 * pulso(t, tErr, 0.25) + 0.15 * pulso(t, tEt, 0.25),
    encima,
    cues,
    T: { gancho: 0, alto: tErr - 0.02, drop: tDrop, intro: sw[1], e1: sw[2], e2: sw[3], e3: sw[4], cierre: sw[5], comenta: sw[6], cta: sw[7],
      marca: sw[8], fin: s9('facilmente') + 0.6, confeti: tHac + 0.05, logo: s9('grupo'), tono: -3, lead: 9 },
  });
}
