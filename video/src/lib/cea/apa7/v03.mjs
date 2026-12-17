// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 3: «¿Cómo citar correctamente una frase textual?» (≈47 s, 9:16).
// Sincronizado con las marcas de la voz del búho (timeline.json).
//  1) Gancho «COPIAR Y PEGAR»: desde el fotograma 0, la página del libro con la frase seleccionada y las teclas CTRL + C;
//     se copia («COPIADO»), aparecen LIBRO y ARTÍCULO, la C gira y se vuelve V, la página se encoge a una miniatura y
//     CTRL + V pega la frase en la tesis; se escribe solo «(Pérez, 2023)». ¡Cuidado!: baliza de alarma con haces de luz,
//     la tesis tiembla, aparece la casilla «?» y una flecha punteada une el número de página del libro con esa casilla.
//  2) Intro: dos comillas gigantes llegan de los costados, chocan y se abren: «CITA TEXTUAL», sello CORTA y un contador
//     de 40 casillas que se llena hasta 39 («MENOS DE 40 PALABRAS»), insignia APA 7.
//  3) Caso 1 · incorrecto: señal de ALTO («¡No tan rápido!»), las palabras exactas se resaltan, la casilla «?» y un pin
//     de mapa (el «localizador») cae sobre ella.
//  4) Caso 2 · correcto: la misma tarjeta gira a CORRECTO y se escribe «, p. 25»; reglas: menos de 40 palabras, comillas,
//     autor + año + página (cada una con el color de su parte en la cita).
//  5) Caso 3 · sin páginas: página web con párrafos numerados (párr. 4) y video con la barra en 12:45.
//  6) Cierre: PARÁFRASIS ≠ CITA TEXTUAL. 7) Invitación a comentar (comentarios de ejemplo y respuesta que se envía).
//  8) Llamada final y 9) marca. Autores, años y páginas: ejemplos ilustrativos.
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, sstep, ventana, resorte, pulso, sacudida, insignia, halo, escalarEn,
  oroGrad, flecha, icoLibro, icoDoc, trazoCruz } from './base.mjs';
import { onda, rafaga, brillitos, confeti } from './fondo.mjs';
import { tarjetaCita, selloGoma, maquetar, dibujarTexto, ventanaDoc } from './documento.mjs';
import { pildora, octagono } from './piezas.mjs';
import { signo } from './personajes.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, invitaComentar, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca,
  cue as C, seguidas, tecla, baliza } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-03_cita-textual-corta_47s_9x16.mp4';

/** Pin de mapa (el «localizador») con la punta en (x, y). */
function pin(ctx, x, y, s, { color = A.rojo, colorD = A.rojoD, txt = '?', k = 1, rot = 0, icono = null } = {}) {
  if (k <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale((k * s) / 100, (k * s) / 100);
  sombra(ctx, 'rgba(0,4,16,0.55)', 18, 8);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-16, -30, -50, -58, -50, -96);
  ctx.arc(0, -96, 50, Math.PI, 0);
  ctx.bezierCurveTo(50, -58, 16, -30, 0, 0);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -146, 0, 0, [[0, color], [1, colorD]]); ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 6; ctx.strokeStyle = A.blanco; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -96, 30, 0, TAU); ctx.fillStyle = A.blanco; ctx.fill();
  if (icono) icono(ctx, 0, -96, 40);
  else texto(ctx, txt, 0, -93, { f: 'M900', size: 40, color: colorD, align: 'center' });
  ctx.restore();
}

/** Cursor de texto (I) parpadeante. */
function cursorI(ctx, x, y, h, t, a = 1) {
  if (Math.floor(t * 2.6) % 2) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = A.navyM;
  ctx.fillRect(x, y - h / 2, 4, h);
  ctx.restore();
}

export function buildStoryboard(tl) {
  const { porId, mk, sw } = tiempos(tl, { s3_incorrecto: 0.1, s4_correcto: 0.2 });
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_incorrecto'), s4 = mk('s4_correcto'), s5 = mk('s5_sinpaginas');
  const s6 = mk('s6_cierre'), s7 = mk('s7_comenta'), s8 = mk('s8_cta'), s9 = mk('s9_marca');
  const FIJO = sw.map((v) => v + 0.62);
  const desde = (k, tt) => Math.max(FIJO[k] + 0.1, tt);

  // ================================================================ 1) GANCHO · copiar y pegar
  const tC1 = s1('copiaste') + 0.02, tFlip = s1('y') - 0.05, tMin = s1('y') - 0.15, tV = s1('colocaste') - 0.02;
  const tAu0 = s1('el') - 0.05, tAut = s1('autor'), tCui = s1('cuidado'), tHueco = s1('te'), tFal = s1('falta');
  const FU = { x: 100, y: 380, w: 880, h: 400 };            // página del libro (tamaño completo)
  const MIN = { cx: 800, cy: 468, s: 0.36 };               // miniatura arriba a la derecha
  const TXT_FU = [{ s: 'La investigación es un proceso sistemático', id: 'sel' }, { s: ', ordenado y riguroso.' }];
  const LF = maquetar(TXT_FU, { size: 50, maxW: 760 });
  const Q = '“La investigación es un proceso sistemático”';
  const DOC = { x: 60, y: 600, w: 960, h: 440 };
  let hueco = null;                                          // casilla «?» de la tesis (para la flecha)

  /** Transformación de la página del libro: completa → miniatura. */
  function trFuente(t) {
    const m = eio(clamp((t - tMin) / 0.45));
    const cx = lerp(FU.x + FU.w / 2, MIN.cx, m), cy = lerp(FU.y + FU.h / 2, MIN.cy, m) + Math.sin(t * 2.2) * 4 * m;
    return { m, cx, cy, s: lerp(1, MIN.s, m) };
  }
  function paginaFuente(ctx, t, tr, sel) {
    ctx.save();
    ctx.translate(tr.cx, tr.cy); ctx.scale(tr.s, tr.s); ctx.rotate(-0.03 * tr.m); ctx.translate(-FU.w / 2, -FU.h / 2);
    sombra(ctx, 'rgba(0,4,16,0.55)', 40, 16);
    rr(ctx, 0, 0, FU.w, FU.h, 22); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,46,89,0.2)'; ctx.stroke();
    ctx.fillStyle = 'rgba(11,46,89,0.16)';
    [[60, 62, 760], [60, 104, 690]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 14, 7); ctx.fill(); });
    [[60, 300, 720], [60, 342, 520]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 14, 7); ctx.fill(); });
    const tramos = [{ ...TXT_FU[0], hl: '80,140,255', hlK: sel, hlA: 0.34 }, TXT_FU[1]];
    dibujarTexto(ctx, t, tramos, LF, 60, 140, { size: 50 });
    const c = LF.cajas.sel;
    if (c && tr.m < 0.5) {
      const r = c.renglones[Math.max(...Object.keys(c.renglones).map(Number))];
      cursorI(ctx, 60 + r.x1 + 2, 140 + r.y, 58, t, 1 - tr.m * 2);
    }
    texto(ctx, '25', FU.w - 46, FU.h - 34, { f: 'T700', size: 36, color: A.tinta2, align: 'right' });
    ctx.restore();
  }
  function gancho(ctx, t) {
    const tr = trFuente(t);
    // ---- título «¿COPIAR Y PEGAR?» (desde el fotograma 0; sube y se va cuando la página se encoge)
    const kTi = 1 - eio(clamp((t - (tMin - 0.05)) / 0.35));
    if (kTi > 0.01) {
      ctx.save();
      ctx.globalAlpha *= kTi;
      ctx.translate(0, (1 - kTi) * -90);
      const pT = 1 + 0.08 * pulso(t, tC1, 0.35);
      escalarEn(ctx, 540, 292, pT);
      const est = { f: 'M900', size: 78, ls: 2, trazo: A.navyN, grosor: 14, sombra: ['rgba(0,4,16,0.6)', 24, 8] };
      const w1 = medir('¿COPIAR Y ', 'M900', 78, 2), w2 = medir('PEGAR?', 'M900', 78, 2);
      const x0 = 540 - (w1 + w2) / 2;
      texto(ctx, '¿COPIAR Y ', x0, 292, { ...est, color: A.blanco });
      texto(ctx, 'PEGAR?', x0 + w1, 292, { ...est, color: A.oroL });
      ctx.restore();
    }
    // ---- baliza de alarma (detrás de todo) con haces de luz
    const kB = resorte(t, tCui - 0.08, Infinity, 3.2, 0.5);
    const onB = ventana(t, tCui - 0.05, sw[1] - 0.3, 0.08, 0.3);
    baliza(ctx, t, 215, 500, 120, { k: kB, on: onB });
    // ---- la tesis: llega desde el fondo con el pegado
    const kD = eo(clamp((t - (tV - 0.2)) / 0.4));
    if (kD > 0.01) {
      const [sx, sy] = sacudida(t, tCui, 0.45, 14, 3);
      const sc = lerp(0.5, 1, kD);
      ctx.save();
      ctx.translate(sx, sy);
      escalarEn(ctx, 540, 860, sc);
      ctx.globalAlpha *= clamp(kD * 2);
      const in_ = ventanaDoc(ctx, t, { ...DOC, archivo: 'Tesis_final_v7.docx' });
      rr(ctx, in_.x, in_.y - 14, in_.w, in_.h + 4, 10); ctx.fillStyle = A.blanco; ctx.fill();
      ctx.fillStyle = 'rgba(11,46,89,0.14)';
      [[in_.x + 40, in_.y + 14, 700], [in_.x + 40, in_.y + 48, 760]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 12, 6); ctx.fill(); });
      const pA = clamp((t - tAu0) / 0.5);
      const ty = seguidas([{ s: ' (' }, { s: 'Pérez,\u00A02023', id: 'ay', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tAut) / 0.3)), hlA: 0.5 },
        { s: ').' }], pA);
      ty[2].cursor = pA > 0 && pA < 1;
      const tramos = [
        { s: Q, id: 'q', vis: t >= tV ? 1 : 0, hl: '80,140,255', hlK: 1, hlA: 0.34 * (1 - clamp((t - tV - 0.15) / 0.5)) },
        ty[0], ty[1],
        { s: '?', id: 'hueco', padX: 20, vis: t >= tHueco ? 1 : 0, caja: { color: A.rojo }, c: A.rojo, f: 'M900' },
        ty[2],
      ];
      const L = maquetar(tramos, { size: 48, maxW: in_.w - 80 });
      const x0 = in_.x + 40, y0 = in_.y + 84;
      dibujarTexto(ctx, t, tramos, L, x0, y0, { size: 48 });
      const h = L.cajas.hueco;
      hueco = h ? { cx: 540 + (x0 + (h.x0 + h.x1) / 2 - 540) * sc + sx, y0: 860 + (y0 + h.y0 - 860) * sc + sy, x1: x0 + h.x1 } : null;
      ctx.fillStyle = 'rgba(11,46,89,0.14)';
      [[in_.x + 40, y0 + L.alto + 26, 620]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 12, 6); ctx.fill(); });
      if (t >= tV && t < tV + 0.5) halo(ctx, 540, y0 + 60, 420, '120,175,255', 0.5 * (1 - (t - tV) / 0.5));
      ctx.restore();
      if (h && t >= tHueco) onda(ctx, hueco.cx, hueco.y0 + 30, t, tHueco, { r0: 30, r1: 200, color: '224,49,43', ancho: 10 });
    }
    // ---- página del libro (encima de la tesis mientras se encoge)
    const kF = 1;
    if (kF > 0) {
      const sel = 1;
      paginaFuente(ctx, t, tr, sel);
      // brillo de la selección al decir «frase»
      if (tr.m < 0.2) brillitos(ctx, 540, 520, t, s1('frase'), { r: 360, n: 10 });
      // chips LIBRO / ARTÍCULO
      const kL = resorte(t, s1('libro') - 0.06, Infinity, 3, 0.55), kA = resorte(t, s1('articulo') - 0.06, Infinity, 3, 0.55);
      const yc = lerp(FU.y, MIN.cy - FU.h * MIN.s / 2, tr.m), sC = lerp(1, 0.62, tr.m);
      const xL = lerp(FU.x + 30, MIN.cx - FU.w * MIN.s / 2 - 10, tr.m);
      ctx.save();
      escalarEn(ctx, xL, yc, sC);
      const wL = pildora(ctx, 'LIBRO', xL, yc, { k: kL, bg: A.navyD, fg: A.blanco, borde: A.oroL, size: 34, h: 70, f: 'M900', align: 'left',
        icono: (c, x, y, s) => icoLibro(c, x, y, s * 1.1, A.oroL) });
      pildora(ctx, 'ARTÍCULO', xL + wL + 16, yc, { k: kA, bg: A.blanco, fg: A.navy, size: 34, h: 70, f: 'M900', align: 'left',
        icono: (c, x, y, s) => icoDoc(c, x, y, s * 1.1, A.navy) });
      ctx.restore();
      // el número de página del libro: «¡la información está aquí!»
      if (t >= tFal - 0.05) {
        const px = MIN.cx + (FU.w - 46 - 18 - FU.w / 2) * MIN.s, py = MIN.cy + (FU.h - 34 - FU.h / 2) * MIN.s;
        const kR = resorte(t, tFal - 0.05, Infinity, 3, 0.5);
        ctx.save();
        ctx.lineWidth = 6; ctx.strokeStyle = A.rojo; ctx.globalAlpha *= clamp(kR);
        ctx.beginPath(); ctx.arc(px, py, Math.max(1, 32 * kR + 4 * Math.sin(t * 9) * clamp(kR)), 0, TAU); ctx.stroke();
        ctx.restore();
        if (hueco) flecha(ctx, px - 10, py + 34, hueco.cx + 8, hueco.y0 - 12, eo(clamp((t - tFal - 0.12) / 0.45)),
          { color: A.rojo, ancho: 6, curva: -0.35, punta: 22, guion: [14, 10] });
      }
    }
    // ---- teclas CTRL + C → CTRL + V
    const kOutT = eio(clamp((t - (tV + 0.3)) / 0.4));
    if (kOutT < 1) {
      ctx.save();
      ctx.translate(0, kOutT * 520);
      ctx.globalAlpha *= 1 - kOutT;
      const yT = lerp(905, 1105, eio(clamp((t - tMin) / 0.4)));
      const prC = Math.max(pulso(t, tC1, 0.34), pulso(t, tV, 0.34));
      const glow = t < tC1 ? 0.55 + 0.45 * Math.sin(t * 9) : pulso(t, tC1, 0.5) + pulso(t, tV, 0.5);
      const gir = clamp((t - tFlip) / 0.24);
      const letra = gir < 0.5 ? 'C' : 'V';
      tecla(ctx, 420, yT, 270, 160, 'CTRL', { press: prC, glow, size: 56 });
      texto(ctx, '+', 597, yT - 6, { f: 'M900', size: 76, color: A.oroL, align: 'center', trazo: A.navyN, grosor: 10 });
      tecla(ctx, 715, yT, 170, 160, letra, { press: prC, glow: glow + (gir > 0 && gir < 1 ? 0.5 : 0), size: 84, escX: Math.abs(Math.cos(gir * Math.PI)) });
      onda(ctx, 540, yT, t, tC1, { r0: 80, r1: 420, achata: 0.45, ancho: 12 });
      void signo;
      onda(ctx, 540, yT, t, tV, { r0: 80, r1: 420, achata: 0.45, ancho: 12, color: '156,195,255' });
      ctx.restore();
    }
    // ---- «COPIADO»
    const kCo = resorte(t, tC1 + 0.12, tMin, 3, 0.55);
    if (kCo > 0.01) pildora(ctx, 'COPIADO', 540, 1072, { k: kCo, bg: A.verde, fg: A.blanco, size: 36, h: 72, f: 'M900', ls: 2,
      icono: (c, x, y, s) => insignia(c, x, y, s * 0.6, 'bien', 1, 1, { borde: null }) });
    // ---- «¡FALTA INFORMACIÓN!»
    const kFa = resorte(t, tFal - 0.04, Infinity, 3, 0.5);
    if (kFa > 0.01) {
      onda(ctx, 540, 1060, t, tFal, { r0: 60, r1: 420, achata: 0.3, color: '224,49,43', ancho: 12 });
      pildora(ctx, '¡FALTA INFORMACIÓN!', 540, 1060, { k: kFa * (1 + 0.04 * Math.sin(t * 10)), bg: lin(ctx, 0, 1020, 0, 1100, [[0, '#F0463F'], [1, A.rojoD]]),
        fg: A.blanco, borde: A.blanco, size: 44, h: 88, f: 'M900', ls: 1.5 });
    }
  }

  // ================================================================ 2) INTRO · comillas gigantes, CITA TEXTUAL CORTA
  function intro(ctx, t) {
    const t0 = sw[1] + 0.02;
    const tRe = s2('realizar'), tCi = s2('cita'), tTx = s2('textual'), tCo = s2('corta'), tApa = s2('apa');
    const kIn = eo(clamp((t - t0) / 0.42));
    const kAb = eio(clamp((t - (tRe - 0.1)) / 0.45));
    const yQ = 760;
    const dx = lerp(105, 418, kAb);
    const xL = lerp(-300, 540 - dx, kIn), xR = lerp(1380, 540 + dx, kIn);
    const sz = lerp(560, 400, kAb) * (1 + 0.1 * pulso(t, t0 + 0.42, 0.3));
    if (kAb < 0.05) rafaga(ctx, 540, yQ - 120, t, t0 + 0.42, { r0: 120, r1: 520, n: 16 });
    const est = { f: 'T700', size: sz, color: A.oroL, align: 'center', trazo: A.navyN, grosor: sz * 0.045, sombra: ['rgba(0,4,16,0.5)', 30, 10] };
    texto(ctx, '“', xL, yQ, est);
    texto(ctx, '”', xR, yQ, est);
    // CITA / TEXTUAL
    const kC = resorte(t, tCi - 0.06, Infinity, 3, 0.5), kT = resorte(t, tTx - 0.06, Infinity, 3, 0.5);
    if (kC > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 560, kC);
      texto(ctx, 'CITA', 540, 560, { f: 'M900', size: 128, color: A.blanco, align: 'center', ls: 6, trazo: A.navyN, grosor: 16 });
      ctx.restore();
    }
    if (kT > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 700, kT);
      texto(ctx, 'TEXTUAL', 540, 700, { f: 'M900', size: 116, color: A.oroL, align: 'center', ls: 3, trazo: A.navyN, grosor: 16 });
      ctx.restore();
    }
    selloGoma(ctx, 'CORTA', 790, 812, t, tCo - 0.06, { color: A.verde, tam: 58, rot: -0.1 });
    // contador de 40 casillas que se llena hasta 39
    const kCont = eo(clamp((t - (tCo - 0.1)) / 0.3));
    if (kCont > 0.01) {
      const n = Math.floor(39 * eio(clamp((t - tCo) / 0.9)));
      const x0 = 540 - (20 * 38 - 8) / 2, y0 = 920;
      ctx.save();
      ctx.globalAlpha *= kCont;
      ctx.translate(0, (1 - kCont) * 30);
      for (let i = 0; i < 40; i++) {
        const fx = x0 + (i % 20) * 38, fy = y0 + Math.floor(i / 20) * 46;
        rr(ctx, fx, fy, 30, 34, 7);
        if (i < n) { ctx.fillStyle = A.verde; ctx.fill(); }
        else if (i === 39) { ctx.lineWidth = 4; ctx.strokeStyle = A.rojo; ctx.stroke(); }
        else { ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); }
      }
      if (n >= 39) trazoCruz(ctx, x0 + 19 * 38 + 15, y0 + 46 + 17, 22, 1, A.rojo, 5);
      ctx.restore();
      const kP = resorte(t, tCo + 0.5, Infinity, 3, 0.55);
      pildora(ctx, 'MENOS DE 40 PALABRAS', 540, 1078, { k: kP, bg: A.blanco, fg: A.navyD, size: 38, h: 78, f: 'M900', ls: 1 });
    }
    const kApa = resorte(t, tApa - 0.06, Infinity, 3.2, 0.5);
    if (kApa > 0.01) {
      ctx.save(); ctx.translate(865, 450); ctx.rotate(0.14); escalarEn(ctx, 0, 0, kApa);
      ctx.beginPath(); ctx.arc(0, 0, 82, 0, TAU); ctx.fillStyle = oroGrad(ctx, -82, -82, 82, 82); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = A.blanco; ctx.stroke();
      texto(ctx, 'APA', 0, -16, { f: 'M900', size: 44, color: A.navyD, align: 'center' });
      texto(ctx, '7', 0, 34, { f: 'M900', size: 54, color: A.navyD, align: 'center' });
      ctx.restore();
      brillitos(ctx, 865, 450, t, tApa, { r: 140, n: 8 });
    }
  }

  // ================================================================ 3–4) CASO 1 (incorrecto) y CASO 2 (correcto)
  const YC = 500;
  const tGiro = sw[3] + 0.15, tPag = tGiro + 0.42;
  let ultHueco = null;
  function casos(ctx, t) {
    const tNo = s3('no'), tLit = s3('literalmente'), tInc = s3('incluir'), tLoc = s3('localizador');
    const tMen = s4('menos'), tCom = s4('comillas'), tAu = s4('autor'), tAn = s4('ano'), tPg = s4('pagina');
    const t0 = desde(2, sw[2] + 0.5);
    const kG = eio(clamp((t - tGiro) / 0.5));
    const enHueco = t < tPag;
    const hlQ = { hl: '242,201,106', hlK: eo(clamp((t - tCom) / 0.25)), hlA: 0.7 };
    const tramos = [
      { s: '“', id: 'qa', f: 'T700', ...hlQ },
      { s: 'La investigación es un proceso sistemático', id: 'q', onda: t >= tLit && t < tGiro ? '47,107,196' : null,
        hl: '120,175,255', hlK: eo(clamp((t - tLit) / 0.7)) * (1 - eo(clamp((t - tGiro) / 0.3))), hlA: 0.26 },
      { s: '”', id: 'qb', f: 'T700', ...hlQ },
      { s: ' (' },
      { s: 'Pérez', id: 'au', f: 'T700', hl: '120,175,255', hlK: eo(clamp((t - tAu) / 0.3)), hlA: 0.5 },
      { s: ',\u00A0' },
      { s: '2023', id: 'an', f: 'T700', hl: '242,201,106', hlK: eo(clamp((t - tAn) / 0.3)), hlA: 0.6 },
      enHueco ? { s: '?', id: 'hueco', padX: 22, vis: t >= tInc ? 1 : 0, caja: { color: A.rojo }, c: A.rojo, f: 'M900' }
        : { s: ',\u00A0p.\u00A025', id: 'pag', vis: clamp((t - tPag) / 0.4), cursor: t < tPag + 0.9, c: A.verdeD, f: 'T700',
          hl: '30,200,120', hlK: eo(clamp((t - tPg) / 0.3)), hlA: 0.45 },
      { s: ').' },
    ];
    const r = tarjetaCita(ctx, t, { x: 70, y: YC, w: 940, estado: 'mal', etiqueta: 'INCORRECTO', estado2: 'bien', etiqueta2: 'CORRECTO', kGiro: kG,
      nota: 'Ejemplo ilustrativo', size: 54, k: eo(clamp((t - t0) / 0.45)), desde: 'fondo', tramos,
      sacudir: sacudida(t, tNo, 0.4, 12, 2).map((v, i) => v + sacudida(t, tInc, 0.3, 8, 5)[i]) });
    const yR1 = r.y + r.h + 82, yR2 = yR1 + 116;
    // ---- caso 1: ¡ALTO!, palabras exactas, casilla y pin
    const kO = resorte(t, tNo - 0.1, s3('cuando') + 0.1, 3.4, 0.45);
    if (kO > 0.01) {
      octagono(ctx, 862, YC + 10, 112, { k: kO, rot: -0.16 + 0.04 * Math.sin(t * 7) });
      rafaga(ctx, 862, YC + 10, t, tNo - 0.02, { r0: 130, r1: 330, n: 14, color: '255,190,180' });
    }
    const kOut1 = 1 - sstep((t - (tGiro - 0.2)) / 0.3);
    if (kOut1 > 0.01) {
      ctx.save();
      ctx.globalAlpha *= kOut1;
      const kE = resorte(t, tLit - 0.04, Infinity, 3, 0.55);
      pildora(ctx, 'PALABRAS EXACTAS DEL AUTOR', 540, yR1, { k: kE, bg: A.navyD, fg: A.blanco, borde: A.celeste, size: 36, h: 76, f: 'M900',
        icono: (c, x, y) => texto(c, '“ ”', x, y + 10, { f: 'T700', size: 50, color: A.oroL, align: 'center' }) });
      const kF = resorte(t, tLoc - 0.02, Infinity, 3, 0.55);
      pildora(ctx, 'FALTA EL LOCALIZADOR', 540, yR2, { k: kF, bg: lin(ctx, 0, yR2 - 40, 0, yR2 + 40, [[0, '#F0463F'], [1, A.rojoD]]), fg: A.blanco,
        size: 38, h: 80, f: 'M900', icono: (c, x, y, s) => insignia(c, x, y, s * 0.62, 'mal', 1, 1, { borde: A.blanco }) });
      ctx.restore();
    }
    // pin del localizador: cae sobre la casilla; en el caso 2 se vuelve verde y entra en la cita
    if (r.cajas.hueco) ultHueco = r.cajas.hueco;
    const h = r.cajas.hueco || ultHueco;
    if (h && t >= tLoc - 0.3) {
      const u = clamp((t - (tLoc - 0.3)) / 0.36);
      const caida = u < 1 ? (1 - eo(u)) * -420 : Math.abs(Math.sin((t - tLoc - 0.06) * 9)) * 26 * Math.exp(-(t - tLoc) * 3);
      const verde = t >= tGiro + 0.1;
      const kP = 1 - sstep((t - (tPag - 0.05)) / 0.25);
      pin(ctx, h.cx, h.y0 - 6 + caida, 92, { k: kP * clamp(u * 3), color: verde ? A.verde : A.rojo, colorD: verde ? A.verdeD : A.rojoD,
        txt: verde ? 'p.' : '?', rot: Math.sin(t * 4) * 0.05 });
      if (t >= tLoc + 0.06) onda(ctx, h.cx, h.cy, t, tLoc + 0.06, { r0: 30, r1: 190, color: '224,49,43', ancho: 10 });
    }
    if (r.cajas.pag) brillitos(ctx, r.cajas.pag.cx, r.cajas.pag.cy, t, tPag + 0.4, { r: 130, n: 10 });
    // ---- caso 2: reglas
    const kIn2 = clamp((t - tGiro) / 0.2);
    if (kIn2 > 0) {
      const p1 = { txt: 'MENOS DE 40 PALABRAS', t0: tMen - 0.06, o: { bg: A.blanco, fg: A.navyD, size: 34, f: 'M900' } };
      const p2 = { txt: 'COMILLAS', t0: tCom - 0.06, o: { bg: oroGrad(ctx, 0, yR1 - 36, 400, yR1 + 36), fg: A.navyD, size: 34, f: 'M900',
        icono: (c, x, y) => texto(c, '“ ”', x, y + 10, { f: 'T700', size: 50, color: A.navyD, align: 'center' }) } };
      const ws = [p1, p2].map((p) => pildora(ctx, p.txt, 0, 0, { ...p.o, h: 72, k: 0 }));
      let x = 540 - (ws[0] + ws[1] + 20) / 2;
      [p1, p2].forEach((p, i) => { pildora(ctx, p.txt, x, yR1, { ...p.o, h: 72, k: resorte(t, p.t0, Infinity, 3, 0.55), align: 'left' }); x += ws[i] + 20; });
      const chips = [
        { txt: 'AUTOR', t0: tAu - 0.06, bg: '#2F6BC4', fg: A.blanco },
        { txt: 'AÑO', t0: tAn - 0.06, bg: A.oroL, fg: A.navyD },
        { txt: 'PÁGINA', t0: tPg - 0.06, bg: A.verde, fg: A.blanco },
      ];
      const wc = chips.map((c) => pildora(ctx, c.txt, 0, 0, { k: 0, size: 36, h: 76, f: 'M900' }));
      const gap = 64;
      x = 540 - (wc.reduce((a, b) => a + b, 0) + gap * 2) / 2;
      chips.forEach((c, i) => {
        const k = resorte(t, c.t0, Infinity, 3, 0.55);
        pildora(ctx, c.txt, x, yR2, { k, bg: c.bg, fg: c.fg, size: 36, h: 76, f: 'M900', align: 'left', borde: A.blanco });
        if (i < 2) texto(ctx, '+', x + wc[i] + gap / 2, yR2 + 2, { f: 'M900', size: 54, color: A.oroL, align: 'center', alpha: clamp(resorte(t, chips[i + 1].t0, Infinity, 3, 0.55)) });
        x += wc[i] + gap;
      });
    }
  }

  // ================================================================ 5) CASO 3 · fuentes sin páginas
  const tPags = s5('paginas'), tOtro = s5('localizador'), tPar = s5('parrafo'), tMar = s5('marca'), tTie = s5('tiempo'), tSeg = s5('segun');
  function navegador(ctx, x, y, w, h, t) {
    sombra(ctx, 'rgba(0,4,16,0.35)', 16, 6);
    rr(ctx, x, y, w, h, 16); ctx.fillStyle = '#EEF2F8'; ctx.fill();
    sinSombra(ctx);
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    ctx.fillStyle = '#DCE3EE'; ctx.fillRect(x, y, w, 40);
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(x + 20 + i * 20, y + 20, 6, 0, TAU); ctx.fillStyle = c; ctx.fill(); });
    rr(ctx, x + 84, y + 10, w - 100, 20, 10); ctx.fillStyle = A.blanco; ctx.fill();
    texto(ctx, 'revista-ejemplo.org', x + 96, y + 21, { f: 'M600', size: 14, color: '#7B879C' });
    ctx.restore();
    const kN = eo(clamp((t - (tPar - 0.08)) / 0.3));
    const parrafos = [];
    for (let i = 0; i < 4; i++) {
      const py = y + 62 + i * 52;
      const act = i === 3 && kN > 0;
      if (act) { rr(ctx, x + 8, py - 10, w - 16, 44, 8); ctx.fillStyle = `rgba(242,201,106,${0.45 * kN})`; ctx.fill(); }
      ctx.fillStyle = 'rgba(11,46,89,0.22)';
      rr(ctx, x + 58, py, w - 84, 9, 4); ctx.fill();
      rr(ctx, x + 58, py + 16, (w - 84) * (i % 2 ? 0.6 : 0.82), 9, 4); ctx.fill();
      if (kN > 0) texto(ctx, `¶${i + 1}`, x + 32, py + 10, { f: 'M900', size: 22, color: act ? A.oroD : '#7B879C', align: 'center', alpha: kN });
      parrafos.push(py + 10);
    }
    return parrafos;
  }
  function reproductor(ctx, x, y, w, h, t) {
    sombra(ctx, 'rgba(0,4,16,0.35)', 16, 6);
    rr(ctx, x, y, w, h, 16); ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#1B2A44'], [1, '#0A1426']]); ctx.fill();
    sinSombra(ctx);
    const kPr = eio(clamp((t - (tTie - 0.25)) / 0.7));
    const prog = 0.08 + 0.345 * kPr;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 18, 34, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 10, y + h / 2 - 36); ctx.lineTo(x + w / 2 + 18, y + h / 2 - 18); ctx.lineTo(x + w / 2 - 10, y + h / 2); ctx.closePath();
    ctx.fillStyle = A.navy; ctx.fill();
    const by = y + h - 30;
    rr(ctx, x + 18, by - 4, w - 36, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
    rr(ctx, x + 18, by - 4, (w - 36) * prog, 8, 4); ctx.fillStyle = '#FF3B5C'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 18 + (w - 36) * prog, by, 11, 0, TAU); ctx.fillStyle = A.blanco; ctx.fill();
    const seg = Math.round(lerp(144, 765, kPr));
    const mm = String(Math.floor(seg / 60)).padStart(2, '0'), ss = String(seg % 60).padStart(2, '0');
    texto(ctx, `${mm}:${ss}`, x + 22, y + 24, { f: 'M800', size: 22, color: A.blanco });
    return { px: x + 18 + (w - 36) * prog, py: by };
  }
  function fila(ctx, t, y, k, giro) {
    if (k <= 0.01) return false;
    const e = eo(k), sc = lerp(0.4, 1, e);
    const cx = 540, cy = y + 130;
    ctx.translate((540 - cx) * (1 - sc), (860 - cy) * (1 - sc));
    escalarEn(ctx, cx, cy, sc);
    ctx.translate(cx, cy); ctx.rotate((1 - e) * giro); ctx.translate(-cx, -cy);
    ctx.globalAlpha *= clamp(k * 2.2);
    sombra(ctx, 'rgba(0,6,22,0.5)', 34, 14);
    rr(ctx, 70, y, 940, 270, 28); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    return true;
  }
  function caso3(ctx, t) {
    const t0 = desde(4, sw[4] + 0.6);
    const pS = pulso(t, tSeg, 0.45);
    // ---- fila A: página web → número de párrafo
    const yA = 470;
    ctx.save();
    if (fila(ctx, t, yA, clamp((t - t0) / 0.45), -0.06)) {
      ctx.save(); escalarEn(ctx, 540, yA + 135, 1 + 0.03 * pS);
      const par = navegador(ctx, 100, yA + 30, 310, 230, t);
      // «p. ?» tachado (no hay páginas)
      const kX = resorte(t, tPags - 0.04, tPar - 0.1, 3, 0.55);
      if (kX > 0.01) {
        ctx.save(); ctx.translate(352, yA + 222); ctx.scale(kX, kX);
        rr(ctx, -50, -26, 100, 52, 14); ctx.fillStyle = A.rojoP; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = A.rojo; ctx.stroke();
        texto(ctx, 'p. ?', 0, 2, { f: 'T700', size: 32, color: A.rojo, align: 'center' });
        trazoCruz(ctx, 0, 0, 52, clamp((t - tPags) / 0.25), A.rojo, 6);
        ctx.restore();
      }
      // pin dorado sobre el párrafo 4 («otro localizador»)
      if (t >= tOtro - 0.3) {
        const u = clamp((t - (tOtro - 0.3)) / 0.36);
        pin(ctx, 330, par[3] - 4 + (1 - eo(u)) * -300, 70, { k: clamp(u * 3), color: A.oroL, colorD: A.oroD, txt: '¶' });
      }
      const lbl = t < tOtro - 0.05 ? ['¿SIN PÁGINAS?', A.rojo] : t < tPar - 0.05 ? ['OTRO LOCALIZADOR', A.oroD] : ['NÚMERO DE PÁRRAFO', A.navyM];
      const kLb = resorte(t, t < tOtro - 0.05 ? t0 + 0.2 : t < tPar - 0.05 ? tOtro - 0.05 : tPar - 0.05, Infinity, 3.4, 0.5);
      ctx.save(); escalarEn(ctx, 450, yA + 72, kLb);
      texto(ctx, lbl[0], 450, yA + 72, { f: 'M900', size: 38, color: lbl[1], ls: 0.5 });
      ctx.restore();
      const tr = t < tPar ? [{ s: '(Pérez,\u00A02023,\u00A0' }, { s: 'p.\u00A0?', id: 'x', f: 'T700', c: A.rojo, tachar: eo(clamp((t - tPags) / 0.3)) }, { s: ')' }]
        : [{ s: '(Pérez,\u00A02023,\u00A0' }, { s: 'párr.\u00A04', id: 'p', f: 'T700', c: A.navyM, vis: clamp((t - tPar) / 0.35), cursor: t < tPar + 0.8,
          hl: '242,201,106', hlK: eo(clamp((t - tPar - 0.4) / 0.3)), hlA: 0.6 }, { s: ')' }];
      const L = maquetar(tr, { size: 46, maxW: 520 });
      dibujarTexto(ctx, t, tr, L, 450, yA + 128, { size: 46 });
      if (L.cajas.p) brillitos(ctx, 450 + (L.cajas.p.x0 + L.cajas.p.x1) / 2, yA + 128 + (L.cajas.p.y0 + L.cajas.p.y1) / 2, t, tPar + 0.4, { r: 110, n: 8 });
      ctx.restore();
    }
    ctx.restore();
    // ---- fila B: video → marca de tiempo
    const yB = 790;
    ctx.save();
    if (fila(ctx, t, yB, clamp((t - (tMar - 0.3)) / 0.45), 0.06)) {
      ctx.save(); escalarEn(ctx, 540, yB + 135, 1 + 0.03 * pS);
      const rp = reproductor(ctx, 100, yB + 40, 310, 200, t);
      if (t >= tTie) halo(ctx, rp.px, rp.py, 60, '255,59,92', 0.6 * (1 - clamp((t - tTie) / 0.8)));
      texto(ctx, 'MARCA DE TIEMPO', 450, yB + 72, { f: 'M900', size: 38, color: A.navyM, ls: 0.5 });
      const tr = [{ s: '(Pérez,\u00A02023,\u00A0' }, { s: '12:45', id: 'm', f: 'T700', c: A.navyM, vis: clamp((t - tTie) / 0.3), cursor: t < tTie + 0.8,
        hl: '255,120,140', hlK: eo(clamp((t - tTie - 0.35) / 0.3)), hlA: 0.4 }, { s: ')' }];
      const L = maquetar(tr, { size: 46, maxW: 520 });
      dibujarTexto(ctx, t, tr, L, 450, yB + 128, { size: 46 });
      ctx.restore();
    }
    ctx.restore();
  }

  // ================================================================ 6) CIERRE · PARÁFRASIS ≠ CITA TEXTUAL
  const tTxC = s6('textual');
  function cierre(ctx, t) {
    const tPa = s6('parafrasis'), tCon = s6('con'), tCi = s6('cita');
    const tarjeta = (y, k, titulo, sub, oro, pul) => {
      if (k <= 0.01) return;
      ctx.save();
      escalarEn(ctx, 540, y, Math.min(1.06, k) * (1 + 0.05 * pul));
      ctx.globalAlpha *= clamp(k * 1.6);
      sombra(ctx, 'rgba(0,4,16,0.5)', 30, 12);
      rr(ctx, 110, y - 100, 860, 200, 34);
      ctx.fillStyle = oro ? oroGrad(ctx, 110, y - 100, 970, y + 100) : lin(ctx, 0, y - 100, 0, y + 100, [[0, '#2A6AC0'], [1, A.navyD]]);
      ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = oro ? '#FFF1C9' : A.oroL; ctx.stroke();
      texto(ctx, titulo, 540, y - 26, { f: 'M900', size: 66, color: oro ? A.navyD : A.blanco, align: 'center', ls: 2 });
      texto(ctx, sub, 540, y + 50, { f: 'M700', size: 34, color: oro ? A.navy : A.celeste, align: 'center' });
      ctx.restore();
    };
    tarjeta(560, resorte(t, sw[5] + 0.2, Infinity, 3, 0.55), 'PARÁFRASIS', 'Con tus propias palabras · autor y año', false, pulso(t, tPa, 0.4));
    tarjeta(900, resorte(t, sw[5] + 0.45, Infinity, 3, 0.55), 'CITA TEXTUAL', 'Palabras exactas · “ ” · página', true, pulso(t, tCi, 0.4));
    const kN = resorte(t, tCon - 0.06, Infinity, 3.4, 0.45);
    if (kN > 0.01) {
      onda(ctx, 540, 730, t, tCon, { r0: 60, r1: 320, ancho: 12, color: '224,49,43' });
      ctx.save(); ctx.translate(540, 730); ctx.scale(kN * (1 + 0.12 * pulso(t, tTxC, 0.4)), kN);
      sombra(ctx, 'rgba(0,4,16,0.6)', 24, 8);
      ctx.beginPath(); ctx.arc(0, 0, 74, 0, TAU); ctx.fillStyle = lin(ctx, 0, -74, 0, 74, [[0, '#FF4A3D'], [1, A.rojoD]]); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 7; ctx.strokeStyle = A.blanco; ctx.stroke();
      ctx.fillStyle = A.blanco;
      rr(ctx, -38, -24, 76, 15, 7); ctx.fill(); rr(ctx, -38, 9, 76, 15, 7); ctx.fill();
      ctx.save(); ctx.rotate(0.5); rr(ctx, -8, -50, 16, 100, 8); ctx.fill(); ctx.restore();
      ctx.restore();
    }
  }

  // ================================================================ 7) INVITACIÓN A COMENTAR
  function comenta(ctx, t) {
    invitaComentar(ctx, t, {
      t0: sw[6] + 0.05, tOut: sw[7] - 0.12, pregunta: '¿ALGUNA VEZ OLVIDASTE LA PÁGINA?', tPreg: s7('alguna'),
      burbujas: [{ user: '@ana.tesis', txt: '¡Sí! En mi primer avance', t: s7('pagina') }, { user: '@luis_inv', txt: 'Mi asesor siempre lo marca', t: s7('cuentanos') + 0.05 }],
      escribe: { txt: '¡Ya no me vuelve a pasar!', t0: s7('cuentanos') + 0.15, t1: s7('comentarios') + 0.05, tEnvia: s7('comentarios') + 0.25 },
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
    [0, { ...ESQ, capa: 'frente', piso: 1 }, 0],
    [s1('frase') - 0.1, { rot: -0.08 }, 0.3],
    [s1('articulo') - 0.1, { rot: 0.06 }, 0.3],
    [s1('colocaste') - 0.1, { rot: 0 }, 0.25],
    // ¡Cuidado!: salta al centro, más cerca
    [tCui - 0.14, { x: 540, y: 1890, w: 540 }, 0.42, { arco: -170 }],
    [sw[1] - 0.05, { x: 540, y: 1840, w: 440 }, 0.45],
    // → casos: se zambulle en la tesis y vuelve deslizándose por la izquierda
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.55, { curva: 'entra', arco: -150 }],
    [sw[2] + 0.62, { x: -240, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[2] + 0.64, { ...BI, rot: 0 }, 0.5, { curva: 'sale' }],
    // «localizador»: primer plano al centro con la lupa
    [s3('localizador') - 0.4, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    // correcto: primer plano a la izquierda
    [sw[3] + 0.1, { ...PRI, lupa: 0 }, 0.5, { arco: -60 }],
    // → caso 3: se zambulle y vuelve desde el fondo
    [sw[4] - 0.12, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.5, { curva: 'entra', arco: -120 }],
    [sw[4] + 0.42, { ...BI, alpha: 1, piso: 1 }, 0.55, { curva: 'sale' }],
    // cierre: al centro, niega con la cabeza
    [sw[5] - 0.1, { x: 540, y: 1850, w: 470 }, 0.45, { arco: -90 }],
    // invitación a comentar
    [sw[6] - 0.05, { x: 520, y: 1880, w: 520 }, 0.5, { arco: -90 }],
    [s7('pagina') - 0.1, { rot: -0.08 }, 0.25],
    [s7('cuentanos') - 0.1, { rot: 0.06 }, 0.25],
    [sw[7] - 0.25, { rot: 0 }, 0.2],
    ...clavesCTA({ tapS, tapC, tPara: s8('para'), tMarca: sw[8] }),
  ], {
    saltos: [[tC1 - 0.04, 40, 0.26], [tV - 0.04, 50, 0.28], [s2('corta') - 0.05, 60, 0.3], [s4('autor') - 0.05, 40, 0.26], [s4('ano') - 0.05, 40, 0.26],
      [s4('pagina') - 0.05, 60, 0.3], [s5('tiempo') - 0.05, 50, 0.28], [tTxC - 0.05, 60, 0.3], [s7('cuentanos') - 0.05, 60, 0.3]],
    niega: [[s3('no') - 0.02, s3('rapido') + 0.35], [s6('no') - 0.02, s6('confundas') + 0.45]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'pensativo'], [s1('frase') - 0.05, 'curioso'], [s1('colocaste') - 0.05, 'serio'], [s1('apellido') - 0.05, 'pensativo'],
      [tCui - 0.06, 'sorprendido'], [s1('te') - 0.05, 'preocupado'],
      [s2('te') - 0.06, 'feliz'], [s2('cita') - 0.05, 'emocionado'], [s2('corta') - 0.05, 'guino'], [s2('apa') - 0.05, 'feliz'],
      [sw[2] - 0.06, 'emocionado'], [s3('no') - 0.06, 'serio'], [s3('literalmente') - 0.05, 'pensativo'], [s3('localizador') - 0.4, 'curioso'],
      [sw[3] - 0.05, 'sorprendido'], [tGiro + 0.3, 'feliz'], [s4('recuerda') - 0.05, 'confiado'], [s4('comillas') - 0.05, 'idea'],
      [s4('autor') - 0.05, 'emocionado'], [s4('pagina') + 0.3, 'feliz'],
      [sw[4], 'curioso'], [s5('paginas') - 0.05, 'confundido'], [s5('puedes') - 0.05, 'idea'], [s5('parrafo') - 0.05, 'emocionado'],
      [s5('tiempo') - 0.05, 'guino'], [s5('segun') - 0.05, 'confiado'],
      [sw[5], 'serio'], [s6('parafrasis') - 0.05, 'pensativo'], [s6('cita') - 0.05, 'confiado'],
      [sw[6], 'curioso'], [s7('pagina') - 0.05, 'riendo'], [s7('cuentanos') - 0.05, 'guino'],
      [sw[7], 'emocionado'], [s8('siguenos') - 0.05, 'guino'], [s8('para') - 0.05, 'feliz'],
      [sw[8], 'birrete'],
    ],
  };

  // ================================================================ mundo, cámara, efectos encima
  const mundo = viajeTesis([[sw[2] - 0.12, 2.6, 0.85], [sw[4] - 0.1, 2.2, 0.7], [sw[5] - 0.08, -2.4, 0.9]], { desde: sw[2], hasta: sw[8] });
  const camara = camaraSerie({
    punches: [[tC1, 0.04, 0.45], [tV, 0.05, 0.5], [tCui, 0.06, 0.55], [s2('cita'), 0.03, 0.4], [s3('no'), 0.04, 0.45], [tGiro + 0.2, 0.03, 0.45],
      [s6('con'), 0.04, 0.45]],
    golpes: [[tV, 8], [tCui, 14], [s3('no'), 9], [s6('con'), 7]],
    respira: [[sw[2], sw[4]], [sw[4], sw[5]]],
    deriva: [sw[2], sw[8]],
  });
  function encima(ctx, t) {
    confeti(ctx, t, tTxC + 0.1, { n: 100, d: 3.0, semilla: 17 });
    confeti(ctx, t, s9('grupo') + 0.1, { n: 70, d: 3.2, semilla: 31, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const cues = [
    C(0.0, 'blip', 0.45), C(tC1, 'tap', 0.85), C(tC1 + 0.03, 'focus', 0.45), C(tC1 + 0.14, 'pop', 0.55), C(s1('frase'), 'shimmer', 0.4),
    C(s1('libro') - 0.06, 'pop', 0.55, -0.3), C(s1('articulo') - 0.06, 'pop', 0.55, 0.2), C(tFlip, 'swipe', 0.45, 0.3), C(tMin, 'whoosh', 0.55, 0.4),
    C(tV, 'tap', 0.85), C(tV + 0.02, 'impact', 0.6), C(tV + 0.04, 'paper', 0.45), C(tV + 0.32, 'whoosh', 0.45),
    C(tAu0 + 0.05, 'typing', 0.45), C(tAut - 0.02, 'tap', 0.45),
    { ...C(tCui - 0.06, 'sirena', 0.6), dur: 1.3, duck: [0.1, 1.3] }, C(tCui - 0.02, 'boom', 0.6), C(tCui, 'impact', 0.55),
    C(tHueco - 0.02, 'error', 0.6), C(tFal - 0.04, 'pop_big', 0.6), C(tFal + 0.15, 'scribble', 0.35),
    C(sw[1] - 0.12, 'whoosh', 0.7),
    // intro
    C(sw[1] + 0.05, 'swipe', 0.5, -0.5), C(sw[1] + 0.08, 'swipe', 0.5, 0.5), C(sw[1] + 0.44, 'impact', 0.65), C(s2('realizar') - 0.1, 'swoosh_up', 0.5),
    C(s2('cita') - 0.06, 'pop_big', 0.6, -0.2), C(s2('textual') - 0.06, 'pop_big', 0.6, 0.2), C(s2('corta') - 0.06, 'impact', 0.5),
    C(s2('corta'), 'ticks', 0.45), C(s2('corta') + 0.5, 'pop', 0.5), C(s2('apa') - 0.06, 'pop', 0.6, 0.4), C(s2('apa'), 'shimmer', 0.45),
    C(sw[2] - 0.45, 'whoosh', 0.6),
    // caso 1
    C(desde(2, sw[2] + 0.5), 'swoosh_up', 0.55), C(s3('no') - 0.08, 'whistle', 0.55), C(s3('no') - 0.04, 'pop_big', 0.6, 0.4),
    C(s3('literalmente') - 0.02, 'scan', 0.35), C(s3('literalmente'), 'pop', 0.5), C(s3('incluir') - 0.02, 'error', 0.55),
    C(s3('localizador') - 0.3, 'whoosh', 0.4), C(s3('localizador') + 0.04, 'boing', 0.5), C(s3('localizador') + 0.05, 'pop', 0.55),
    // caso 2
    C(tGiro - 0.02, 'swipe', 0.6), C(tGiro + 0.3, 'success_small', 0.5), C(tPag, 'typing', 0.5), C(tPag + 0.42, 'success', 0.6),
    C(s4('menos') - 0.06, 'pop', 0.5, -0.3), C(s4('comillas') - 0.06, 'pop', 0.55, 0.3), C(s4('comillas'), 'shimmer', 0.35),
    C(s4('autor') - 0.04, 'tap', 0.55, -0.4), C(s4('ano') - 0.04, 'tap', 0.55), C(s4('pagina') - 0.04, 'tap', 0.55, 0.4), C(s4('pagina') + 0.25, 'success_small', 0.5),
    C(sw[4] - 0.15, 'whoosh', 0.7),
    // caso 3
    C(desde(4, sw[4] + 0.6), 'swoosh_up', 0.55), C(tPags - 0.02, 'error', 0.5), C(tOtro - 0.3, 'whoosh', 0.35), C(tOtro + 0.04, 'boing', 0.45),
    C(tPar - 0.04, 'pop', 0.55), C(tPar, 'typing', 0.45), C(tPar + 0.4, 'success_small', 0.45), C(tMar - 0.3, 'swoosh_up', 0.55),
    C(tTie - 0.2, 'ticks', 0.4), C(tTie, 'typing', 0.4), C(tTie + 0.35, 'success_small', 0.45), C(tSeg, 'shimmer', 0.45),
    C(sw[5] - 0.15, 'whoosh', 0.7),
    // cierre
    C(sw[5] + 0.2, 'pop_big', 0.55, -0.2), C(sw[5] + 0.45, 'pop_big', 0.55, 0.2), C(s6('con') - 0.04, 'impact', 0.6), C(s6('con'), 'buzzer', 0.35),
    C(tTxC + 0.08, 'confetti', 0.7), C(tTxC + 0.1, 'success', 0.55),
    // invitación a comentar
    C(sw[6] + 0.02, 'swoosh_up', 0.6), C(sw[6] + 0.1, 'pop_big', 0.6), C(s7('pagina') - 0.04, 'pop', 0.55, -0.2), C(s7('cuentanos'), 'pop', 0.55, 0.2),
    C(s7('cuentanos') + 0.15, 'typing', 0.45), C(s7('comentarios') + 0.25, 'blip', 0.6), C(s7('comentarios') + 0.35, 'ding', 0.45),
    C(sw[7] - 0.15, 'whoosh', 0.6),
    ...cuesCTA(s8, { tapS, tapC }),
    // búho narrador
    C(tCui - 0.14, 'boing', 0.4, -0.2), C(sw[2] + 0.64, 'swipe', 0.45, -0.5), C(s3('localizador') - 0.4, 'swoosh_up', 0.35),
    C(sw[4] + 0.42, 'whoosh', 0.4), C(sw[6] - 0.05, 'swipe', 0.35),
    ...cuesMarca(sw[8], s9, 'calidad'),
  ];

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[1], dibujar: gancho, pasa: 'camara', salida: 0.42 },
      { desde: sw[1], hasta: sw[2], dibujar: intro, pasa: 'camara', salida: 0.42 },
      { desde: sw[2], hasta: sw[4], dibujar: casos, pasa: 'camara', salida: 0.42 },
      { desde: sw[4], hasta: sw[5], dibujar: caso3, pasa: 'fondo', salida: 0.5 },
      { desde: sw[5], hasta: sw[6], dibujar: cierre, pasa: 'camara', salida: 0.42 },
      { desde: sw[6], hasta: sw[7], dibujar: comenta },
      { desde: sw[7], hasta: sw[8], dibujar: cta },
    ],
    cabeceras: [
      { n: 1, etiqueta: 'CASO', color: A.rojo, titulo: 'CITA TEXTUAL *SIN PÁGINA*', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: sw[3] - 0.1 },
      { n: 2, etiqueta: 'CASO', color: A.verde, colorD: A.verdeD, titulo: 'EJEMPLO *CORRECTO*', tIn: sw[3] + 0.12, tFijo: sw[3] - 0.08, tOut: sw[4] - 0.1 },
      { n: 3, etiqueta: 'CASO', color: A.oro, titulo: '¿LA FUENTE NO TIENE *PÁGINAS?*', tIn: sw[4] + 0.12, tFijo: FIJO[4], tOut: sw[5] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[2] - 0.15) return { kIn: 0 };
      const act = t < sw[3] ? 0 : t < sw[4] ? 1 : t < sw[5] ? 2 : -1;
      return { n: 3, m: 1, kIn: eo(clamp((t - (sw[2] - 0.15)) / 0.35)), activo: act, hechos: [tGiro + 0.3, s4('pagina') + 0.3, tSeg + 0.3],
        alpha: 1 - sstep((t - sw[8]) / 0.3), fiesta: tTxC };
    },
    marca: { tIn: sw[8] + 0.02, tLogo: s9('grupo') - 0.05, lemaPals: lema(porId.s9_marca, 1), tWa: s9('calidad') + 0.2, tWeb: s9('calidad') + 0.55, y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[8]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['apellido del autor?', 'información.'], s2_intro: ['cita textual corta'], s3_incorrecto: ['literalmente', 'localizador.'],
        s4_correcto: ['comillas', 'página.'], s5_sinpaginas: ['número de párrafo', 'marca de tiempo,'], s6_cierre: ['paráfrasis', 'cita textual!'],
        s7_comenta: ['comentarios.'], s8_cta: ['APA 7!'],
      },
      excluir: ['s9_marca'],
    },
    subsAlpha: (t) => Math.min(1 - ventana(t, s2('una') - 0.12, sw[2] - 0.1, 0.12, 0.12), 1 - ventana(t, sw[6] + 0.05, sw[7] - 0.15, 0.12, 0.12)),
    camara,
    rojo: (t) => 0.75 * ventana(t, tCui - 0.04, sw[1] - 0.35, 0.08, 0.45) * (0.75 + 0.25 * Math.sin(t * 15)),
    destello: (t) => 0.3 * pulso(t, tV, 0.25) + 0.35 * pulso(t, tCui, 0.3),
    encima,
    cues,
    T: { gancho: 0, alto: tCui, drop: tV, intro: sw[1], e1: sw[2], e2: sw[3], e3: sw[4], cierre: sw[5], comenta: sw[6], cta: sw[7],
      marca: sw[8], fin: s9('calidad') + 0.6, confeti: tTxC + 0.1, logo: s9('grupo'), tono: -2, lead: 13 },
  });
}
