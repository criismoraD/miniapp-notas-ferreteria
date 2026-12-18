// «BÚHO CEA TE ENSEÑA – NORMAS APA 7» · Video 4: «¿Cómo presentar una cita de 40 palabras o más?» (≈48 s, 9:16).
// Sincronizado con las marcas de la voz del búho (timeline.json).
//  1) Gancho «¡ATENCIÓN, TESISTA!» desde el fotograma 0: sirena gigante con haces de luz, velo rojo y el búho en primer
//     plano. La sirena se va a la esquina, aparece la página del libro y se selecciona el párrafo completo (44 palabras);
//     dos comillas gigantes intentan meterlo «como una cita corta»: el párrafo se aprieta, tiembla y ✗.
//  2) Intro: CITA TEXTUAL y una cinta métrica que se estira hasta 40+: «LARGA» se estira con ella; insignia APA 7.
//  3) Parte 1 · el error: la tesis con la cita larga entre comillas dentro del párrafo (INCORRECTO); un contador cuenta las
//     palabras resaltándolas y pasa la marca de 40; «bloque independiente».
//     Parte 2 narrada: las cinco reglas una por una, cada una con su cambio en el documento: párrafo separado (¶),
//     sin comillas (salen volando), sangría de 1,27 cm (la regla de Word y la flecha), interlineado doble y autor, año y
//     página (se escribe la referencia) → CORRECTO.
//  4) Parte 3 · ¿dónde va la referencia?: final del bloque en grande; la referencia cae antes del punto (✗) y salta
//     después de la puntuación final (✓).
//  5) Cierre: medidor de palabras; la aguja marca menos de 40 → COMILLAS y 40 o más → BLOQUE INDEPENDIENTE; confeti.
//  6) Llamada final y 7) marca «Aprende sin complicarte». Autor, año, página y texto citado: ejemplos ilustrativos.
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, texto, rr, lin, sombra, sinSombra, eo, eio, eback, sstep, ventana, resorte, pulso, sacudida, insignia, halo,
  escalarEn, oroGrad, flecha, icoLibro, trazoCruz, envolver } from './base.mjs';
import { onda, rafaga, brillitos, confeti } from './fondo.mjs';
import { selloGoma, maquetar, dibujarTexto, ventanaDoc } from './documento.mjs';
import { pildora } from './piezas.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C,
  baliza } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-04_cita-textual-larga_48s_9x16.mp4';

const CITA = 'La investigación científica constituye un proceso sistemático, ordenado y riguroso que permite al estudiante ' +
  'formular preguntas relevantes, recoger información confiable, analizar los datos obtenidos con criterio y construir ' +
  'conclusiones sólidas que contribuyan al conocimiento de su disciplina y a la solución de problemas reales';
const PALS = CITA.split(' ');
const NP = PALS.length;                                   // 44 palabras
const REF = '(Pérez,\u00A02023,\u00A0p.\u00A045)';
const ANTES = 'Investigar exige método y disciplina:';
const DESPUES = 'Por ello, conviene planificar cada etapa del estudio.';
const REGLAS = ['En un párrafo separado.', 'Sin comillas.', 'Con sangría de 1,27 centímetros desde el margen izquierdo.',
  'Con interlineado doble.', 'Con autor, año y página o localizador correspondiente.'];

/** Flecha doble (cota) entre dos puntos. */
function cota(ctx, x0, y0, x1, y1, { color = A.oroD, ancho = 4, punta = 12, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = ancho; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  for (const [x, y, a] of [[x0, y0, ang + Math.PI], [x1, y1, ang]]) {
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2);
    ctx.lineTo(x - Math.cos(a - 0.5) * punta, y - Math.sin(a - 0.5) * punta);
    ctx.lineTo(x - Math.cos(a + 0.5) * punta, y - Math.sin(a + 0.5) * punta);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function buildStoryboard(tl) {
  const { porId, mk, sw } = tiempos(tl, { s3_error: 0.05 });
  const s1 = mk('s1_gancho'), s2 = mk('s2_intro'), s3 = mk('s3_error'), s4 = mk('s4_puntuacion'), s5 = mk('s5_cierre');
  const s6 = mk('s6_cta'), s7 = mk('s7_marca');
  const FIJO = sw.map((v) => v + 0.62);
  const desde = (k, tt) => Math.max(FIJO[k] + 0.1, tt);
  // reglas narradas entre la parte 1 y la parte 3
  const R = [0, 1, 2, 3, 4].map((i) => porId.s3_error.speechEnd + 0.04 + i * 1.15);

  // ================================================================ 1) GANCHO · ¡ATENCIÓN, TESISTA!
  const tAt = s1('atencion'), tTe = s1('tesista'), tSi = s1('si'), tCop = s1('copiaste'), tCom = s1('completo'), tAut = s1('autor');
  const tNo = s1('no'), tPre = s1('presentarlo'), tComo = s1('como'), tCita = s1('cita'), tCorta = s1('corta');
  const PG = { x: 90, y: 420, w: 900, h: 610 };
  function paginaLibro(ctx, t, nSel) {
    sombra(ctx, 'rgba(0,4,16,0.55)', 40, 16);
    rr(ctx, PG.x, PG.y, PG.w, PG.h, 22); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,46,89,0.2)'; ctx.stroke();
    ctx.fillStyle = 'rgba(11,46,89,0.16)';
    [[PG.x + 50, PG.y + 66, 780], [PG.x + 50, PG.y + 106, 690]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 14, 7); ctx.fill(); });
    const tr = PALS.map((w, i) => ({ s: (i ? ' ' : '') + w + (i === NP - 1 ? '.' : ''), id: 'w' + i, hl: '80,140,255', hlK: clamp(nSel - i), hlA: 0.34 }));
    const L = maquetar(tr, { size: 36, lh: 1.4, maxW: PG.w - 100 });
    dibujarTexto(ctx, t, tr, L, PG.x + 50, PG.y + 140, { size: 36 });
    const yb = PG.y + 140 + L.alto + 24;
    ctx.fillStyle = 'rgba(11,46,89,0.16)';
    [[PG.x + 50, yb, 760], [PG.x + 50, yb + 40, 600]].forEach(([x, y, w]) => { rr(ctx, x, y, w, 14, 7); ctx.fill(); });
    texto(ctx, '45', PG.x + PG.w - 46, PG.y + PG.h - 36, { f: 'T700', size: 32, color: A.tinta2, align: 'right' });
  }
  function gancho(ctx, t) {
    // ---- sirena: gigante al centro → esquina superior izquierda
    const mB = eio(clamp((t - (tSi - 0.15)) / 0.45));
    const onB = ventana(t, -1, sw[1] - 0.25, 0.1, 0.3) * lerp(1, 0.5, mB);
    baliza(ctx, t, lerp(540, 122, mB), lerp(540, 322, mB), lerp(175, 70, mB) * (1 + 0.07 * pulso(t, tAt, 0.3)), { on: onB, vel: 8.5 });
    // ---- título
    const kOutT = eio(clamp((t - (tSi - 0.12)) / 0.35));
    if (kOutT < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - kOutT;
      ctx.translate(0, -kOutT * 220);
      const est = { f: 'M900', align: 'center', sombra: ['rgba(0,4,16,0.6)', 28, 10] };
      ctx.save();
      escalarEn(ctx, 540, 830, (1 + 0.12 * pulso(t, tAt, 0.35)) * lerp(1, 0.7, kOutT));
      texto(ctx, '¡ATENCIÓN,', 540, 830, { ...est, size: 124, ls: 3, color: A.blanco, trazo: A.rojoD, grosor: 18 });
      ctx.restore();
      const kT = resorte(t, tTe - 0.06, Infinity, 3.4, 0.45);
      if (kT > 0.01) {
        ctx.save();
        escalarEn(ctx, 540, 985, kT * (1 + 0.08 * pulso(t, tTe + 0.12, 0.3)));
        texto(ctx, 'TESISTA!', 540, 985, { ...est, size: 150, ls: 4, color: A.oroL, trazo: A.navyN, grosor: 18 });
        ctx.restore();
        rafaga(ctx, 540, 985, t, tTe, { r0: 200, r1: 560, n: 18 });
      }
      ctx.restore();
    }
    // ---- página del libro con el párrafo completo
    const kP = eo(clamp((t - (tSi - 0.05)) / 0.45));
    if (kP > 0.01) {
      const kSq = eio(clamp((t - tComo) / (tCita + 0.1 - tComo)));
      const tiembla = kSq > 0 ? Math.sin(t * 46) * 0.025 * kSq : 0;
      const sx = lerp(1, 0.44, kSq) * (1 + tiembla), sy = lerp(1, 1.1, kSq) * (1 - tiembla);
      const [dx, dy] = sacudida(t, tCorta, 0.4, 16, 4);
      const cx = PG.x + PG.w / 2, cy = PG.y + PG.h / 2;
      ctx.save();
      ctx.translate(dx, dy + (1 - kP) * 520);
      ctx.globalAlpha *= clamp(kP * 1.6);
      escalarEn(ctx, cx, cy, sx * lerp(0.8, 1, kP), sy * lerp(0.8, 1, kP));
      const nSel = NP * clamp((t - tCop) / (tCom + 0.2 - tCop));
      paginaLibro(ctx, t, nSel);
      const kA = resorte(t, tAut - 0.06, Infinity, 3, 0.55);
      pildora(ctx, 'Pérez (2023)', PG.x + 24, PG.y - 2, { k: kA, bg: A.navyD, fg: A.blanco, borde: A.oroL, size: 32, h: 68, f: 'M900',
        align: 'left', icono: (c, x, y, s) => icoLibro(c, x, y, s * 1.1, A.oroL) });
      const kN = resorte(t, tCom + 0.25, Infinity, 3, 0.55);
      pildora(ctx, `${NP} PALABRAS`, PG.x + PG.w - 24, PG.y + PG.h, { k: kN, bg: oroGrad(ctx, 0, PG.y + PG.h - 34, 300, PG.y + PG.h + 34),
        fg: A.navyD, size: 30, h: 64, f: 'M900', align: 'right' });
      ctx.restore();
      // ---- comillas gigantes que intentan meterlo «como una cita corta»
      const kQ = eo(clamp((t - tPre) / 0.5));
      if (kQ > 0.01) {
        const half = (PG.w * sx) / 2;
        const xL = lerp(-260, cx - half - 92, kQ) + dx, xR = lerp(1340, cx + half + 92, kQ) + dx;
        const sz = 330 * (1 + 0.06 * Math.sin(t * 30) * kSq);
        const estQ = { f: 'T700', size: sz, color: A.oroL, align: 'center', trazo: A.navyN, grosor: 14, sombra: ['rgba(0,4,16,0.5)', 30, 10] };
        texto(ctx, '“', xL, cy + 150 + dy, estQ);
        texto(ctx, '”', xR, cy + 150 + dy, estQ);
      }
      // ---- ✗: así no
      const kX = clamp((t - (tCorta - 0.04)) / 0.22);
      if (kX > 0) {
        rafaga(ctx, cx, cy, t, tCorta, { r0: 160, r1: 560, n: 16, color: '255,120,110' });
        trazoCruz(ctx, cx + dx, cy + dy, 330, kX, A.rojo, 40);
      }
    }
  }

  // ================================================================ 2) INTRO · CITA TEXTUAL LARGA con cinta métrica
  function cintaMetrica(ctx, t, y, kCaja, kMove, kCinta, t40) {
    if (kCaja <= 0.01) return;
    const x0 = lerp(540, 150, kMove), yE = lerp(720, y, kMove);
    const esc = lerp(1.9, 1, kMove) * eback(clamp(kCaja), 2.2);
    const xFin = lerp(x0 + 60, 965, kCinta);
    const px = (n) => x0 + 82 + n * 16;          // 16 px por palabra
    ctx.save();
    // cinta
    if (kCinta > 0) {
      sombra(ctx, 'rgba(0,4,16,0.45)', 16, 6);
      ctx.fillStyle = lin(ctx, 0, y - 30, 0, y + 30, [[0, '#FFE27A'], [1, '#E5B731']]);
      ctx.fillRect(x0 + 40, y - 30, xFin - x0 - 40, 60);
      sinSombra(ctx);
      ctx.save();
      ctx.beginPath(); ctx.rect(x0 + 40, y - 34, xFin - x0 - 40, 70); ctx.clip();
      ctx.fillStyle = '#1C1C1C';
      for (let n = 0; n <= 52; n++) {
        const x = px(n);
        const h = n % 10 === 0 ? 26 : n % 5 === 0 ? 18 : 10;
        ctx.fillRect(x - 1.5, y - 30, 3, h);
        if (n % 10 === 0 && n > 0) texto(ctx, String(n), x, y + 12, { f: 'M800', size: 24, color: n === 40 ? A.rojo : '#1C1C1C', align: 'center' });
      }
      ctx.restore();
      // gancho metálico al final
      ctx.fillStyle = '#9AA5B5';
      rr(ctx, xFin - 6, y - 36, 14, 72, 4); ctx.fill();
      // marca roja del 40
      const k40 = resorte(t, t40, Infinity, 3, 0.55);
      if (xFin > px(40) + 4 && k40 > 0.01) {
        ctx.save();
        ctx.strokeStyle = A.rojo; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(px(40), y - 44); ctx.lineTo(px(40), y + 44); ctx.stroke();
        ctx.restore();
        pildora(ctx, '40+', px(40), y - 82, { k: k40, bg: lin(ctx, 0, y - 112, 0, y - 52, [[0, '#F0463F'], [1, A.rojoD]]), fg: A.blanco, size: 34, h: 62, f: 'M900' });
      }
    }
    // carcasa
    ctx.save();
    ctx.translate(x0, yE);
    ctx.scale(Math.max(0.01, esc), Math.max(0.01, esc));
    ctx.rotate(-0.06 + 0.04 * Math.sin(t * 3) - (1 - clamp(kCaja)) * 3 + 0.5 * Math.sin(Math.PI * kMove));
    sombra(ctx, 'rgba(0,4,16,0.55)', 22, 8);
    rr(ctx, -70, -70, 140, 140, 34); ctx.fillStyle = lin(ctx, 0, -70, 0, 70, [[0, '#FFD54A'], [1, '#D99A12']]); ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 6; ctx.strokeStyle = '#3A2A06'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fillStyle = '#2A2A2A'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fillStyle = '#FFD54A'; ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function intro(ctx, t) {
    const t0 = sw[1] + 0.02;
    const tPr = s2('presentar'), tCi = s2('cita'), tTx = s2('textual'), tLa = s2('larga'), tApa = s2('apa');
    const kC = resorte(t, tCi - 0.06, Infinity, 3, 0.5), kT = resorte(t, tTx - 0.06, Infinity, 3, 0.5);
    if (kC > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 500, kC);
      texto(ctx, 'CITA', 540, 500, { f: 'M900', size: 120, color: A.blanco, align: 'center', ls: 6, trazo: A.navyN, grosor: 16 });
      ctx.restore();
    }
    if (kT > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 628, kT);
      texto(ctx, 'TEXTUAL', 540, 628, { f: 'M900', size: 112, color: A.oroL, align: 'center', ls: 3, trazo: A.navyN, grosor: 16 });
      ctx.restore();
    }
    cintaMetrica(ctx, t, 790, clamp((t - t0) / 0.5), eio(clamp((t - (tPr - 0.42)) / 0.42)), eio(clamp((t - tPr) / 0.8)), tLa + 0.3);
    // «LARGA» se estira (elástico) con flechas a los lados
    const u = clamp((t - (tLa - 0.06)) / 0.55);
    if (u > 0) {
      const e = eback(u, 2.4);
      const wob = 0.05 * Math.sin((t - tLa) * 17) * Math.exp(-Math.max(0, t - tLa) * 4);
      const sx = lerp(0.3, 1.12, e) + wob, sy = lerp(1.35, 1, eo(u)) - wob * 0.6;
      ctx.save();
      escalarEn(ctx, 540, 952, sx, sy);
      ctx.globalAlpha *= clamp(u * 4);
      texto(ctx, 'LARGA', 540, 952, { f: 'M900', size: 150, color: A.oroL, align: 'center', ls: 8, trazo: A.navyN, grosor: 16,
        sombra: ['rgba(0,4,16,0.5)', 26, 10] });
      ctx.restore();
      const half = (medir('LARGA', 'M900', 150, 8) * sx) / 2;
      const kF = eo(clamp((u - 0.25) / 0.6));
      flecha(ctx, 540 - half - 24, 952, 540 - half - 24 - 120, 952, kF, { color: A.blanco, ancho: 9, punta: 30 });
      flecha(ctx, 540 + half + 24, 952, 540 + half + 24 + 120, 952, kF, { color: A.blanco, ancho: 9, punta: 30 });
    }
    const kP = resorte(t, tLa + 0.4, Infinity, 3, 0.55);
    pildora(ctx, '40 PALABRAS O MÁS', 540, 1092, { k: kP, bg: A.blanco, fg: A.navyD, size: 38, h: 78, f: 'M900', ls: 1 });
    const kApa = resorte(t, tApa - 0.06, Infinity, 3.2, 0.5);
    if (kApa > 0.01) {
      ctx.save(); ctx.translate(872, 452); ctx.rotate(0.14); escalarEn(ctx, 0, 0, kApa);
      ctx.beginPath(); ctx.arc(0, 0, 82, 0, TAU); ctx.fillStyle = oroGrad(ctx, -82, -82, 82, 82); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = A.blanco; ctx.stroke();
      texto(ctx, 'APA', 0, -16, { f: 'M900', size: 44, color: A.navyD, align: 'center' });
      texto(ctx, '7', 0, 34, { f: 'M900', size: 54, color: A.navyD, align: 'center' });
      ctx.restore();
      brillitos(ctx, 872, 452, t, tApa, { r: 140, n: 8 });
    }
  }

  // ================================================================ 3) PARTE 1 (error) + PARTE 2 (las cinco reglas)
  const D = { x: 50, y: 440, w: 980, h: 740 };
  const PAGE = { x: D.x + 24, y: D.y + 172, w: D.w - 48, h: D.h - 190 };
  const X0 = PAGE.x + 36, W0 = PAGE.w - 72, Y0 = PAGE.y + 26;
  const IND = 100;                                         // 1,27 cm en la regla
  const LH2 = 2.0;                                         // interlineado doble
  const SZ = 34;                                           // tamaño de letra en la hoja
  const ESC_R = 0.78;                                      // escala del documento mientras se ven las reglas
  const CM = IND / 1.27;
  const tDoc = desde(2, sw[2] + 0.5);
  const tEse = s3('ese'), tErr = s3('error'), tCnt0 = s3('la') - 0.1, tCua = s3('cuarenta'), tDeb = s3('debes'), tBlo = s3('bloque');
  const cuenta = (t) => t < tCua + 0.1 ? 40 * clamp((t - tCnt0) / (tCua + 0.1 - tCnt0)) : 40 + (NP - 40) * clamp((t - tCua - 0.1) / 0.3);
  function regla(ctx, t, ind, brillo) {
    const y = D.y + 142, h = 24;
    rr(ctx, PAGE.x, y, PAGE.w, h, 6); ctx.fillStyle = A.blanco; ctx.fill();
    ctx.fillStyle = '#C9D3E1';
    ctx.fillRect(PAGE.x + 6, y + 3, X0 - PAGE.x - 6, h - 6);
    ctx.fillRect(X0 + W0, y + 3, PAGE.x + PAGE.w - 6 - X0 - W0, h - 6);
    ctx.fillStyle = '#33415C';
    for (let i = 1; i * CM * 0.25 < W0; i++) {
      const x = X0 + i * CM * 0.25;
      if (i % 4 === 0) texto(ctx, String(i / 4), x, y + h / 2 + 1, { f: 'M700', size: 14, color: '#33415C', align: 'center' });
      else ctx.fillRect(x - 1, y + (i % 2 ? 9 : 7), 2, i % 2 ? 6 : 10);
    }
    // marcadores de sangría
    const xm = X0 + ind;
    if (brillo > 0.01) halo(ctx, xm, y + h / 2, 46, '47,107,196', 0.6 * brillo);
    ctx.fillStyle = '#2F6BC4';
    ctx.beginPath(); ctx.moveTo(xm - 9, y + 1); ctx.lineTo(xm + 9, y + 1); ctx.lineTo(xm, y + 11); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(xm - 9, y + h - 1); ctx.lineTo(xm + 9, y + h - 1); ctx.lineTo(xm, y + h - 11); ctx.closePath(); ctx.fill();
  }
  function chipInterlineado(ctx, k) {
    const x = D.x + D.w - 330, y = D.y + 101;
    rr(ctx, x - 70, y - 17, 140, 34, 8);
    ctx.fillStyle = k > 0.01 ? `rgba(242,201,106,${0.35 + 0.65 * k})` : '#DDE3EC'; ctx.fill();
    if (k > 0.01) { ctx.lineWidth = 2.5; ctx.strokeStyle = A.oroD; ctx.stroke(); }
    cota(ctx, x - 44, y - 11, x - 44, y + 11, { color: '#33415C', ancho: 2.5, punta: 7 });
    texto(ctx, k > 0.5 ? '2,0' : '1,0', x + 10, y + 1, { f: 'M800', size: 20, color: '#33415C', align: 'center' });
  }
  function documento(ctx, t) {
    const kIn = eo(clamp((t - tDoc) / 0.45));
    if (kIn <= 0.01) return;
    const kSep = eio(clamp((t - (R[0] + 0.05)) / 0.45));
    const kSinC = eio(clamp((t - (R[1] + 0.05)) / 0.4));
    const kInd = eio(clamp((t - (R[2] + 0.05)) / 0.5));
    const kLh = eio(clamp((t - (R[3] + 0.05)) / 0.5));
    const kRef = clamp((t - (R[4] + 0.1)) / 0.5);
    const ind = IND * kInd;
    ctx.save();
    const [sx, sy] = sacudida(t, tEse, 0.4, 12, 2);
    ctx.translate(sx, sy);
    escalarEn(ctx, 540, 860, lerp(0.5, 1, kIn));
    escalarEn(ctx, 540, D.y, lerp(1, ESC_R, eio(clamp((t - (R[0] - 0.2)) / 0.5))));
    ctx.globalAlpha *= clamp(kIn * 2);
    ventanaDoc(ctx, t, { ...D, archivo: 'Tesis_final_v7.docx' });
    regla(ctx, t, ind, ventana(t, R[2], R[3], 0.1, 0.3));
    chipInterlineado(ctx, ventana(t, R[3] + 0.05, Infinity, 0.2));
    rr(ctx, PAGE.x, PAGE.y, PAGE.w, PAGE.h, 10); ctx.fillStyle = A.blanco; ctx.fill();
    ctx.save();
    rr(ctx, PAGE.x, PAGE.y, PAGE.w, PAGE.h, 10); ctx.clip();
    // ---- versión INCORRECTA: la cita larga entre comillas dentro del párrafo
    if (kSep < 1) {
      const n = cuenta(t);
      const kBlo = eo(clamp((t - (tBlo - 0.05)) / 0.3));
      const errQ = t >= tErr - 0.05 && t < R[0] ? { color: A.rojo } : null;
      const trA = [
        { s: ANTES + ' ' },
        { s: '“', id: 'qa', f: 'T700', caja: errQ, c: errQ ? A.rojo : A.tinta },
        ...PALS.map((w, i) => {
          const cont = clamp(n - i);
          const hl = kBlo > 0 ? '242,201,106' : i >= 40 ? '224,49,43' : '80,140,255';
          return { s: (i ? ' ' : '') + w, id: 'w' + i, hl, hlK: Math.max(cont, kBlo), hlA: kBlo > 0 ? 0.55 : i >= 40 ? 0.4 : 0.3 };
        }),
        { s: '”', id: 'qb', f: 'T700', caja: errQ, c: errQ ? A.rojo : A.tinta },
        { s: ' ' + REF + '. ' },
        { s: DESPUES },
      ];
      const LA = maquetar(trA, { size: SZ, lh: 1.42, maxW: W0 });
      dibujarTexto(ctx, t, trA, LA, X0, Y0 - kSep * 20, { size: SZ, alpha: 1 - sstep(kSep * 1.7) });
      const kAro = ventana(t, tErr - 0.05, tCnt0 + 0.3, 0.05, 0.3) * (1 - kSep);
      if (kAro > 0.01) {
        for (const [j, id] of ['qa', 'qb'].entries()) {
          const c = LA.cajas[id];
          if (!c) continue;
          const kq = resorte(t, tErr - 0.05 + j * 0.12, Infinity, 3.2, 0.5);
          if (kq <= 0.01) continue;
          ctx.save();
          ctx.globalAlpha *= kAro;
          ctx.lineWidth = 6; ctx.strokeStyle = A.rojo;
          ctx.beginPath(); ctx.arc(X0 + (c.x0 + c.x1) / 2, Y0 + (c.y0 + c.y1) / 2, Math.max(1, (34 + 4 * Math.sin(t * 10)) * kq), 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
      // contador de palabras (abajo, en la parte libre de la hoja)
      const kCnt = ventana(t, tCnt0 - 0.15, tDeb + 0.1, 0.2, 0.3);
      if (kCnt > 0.01) {
        const yC = PAGE.y + PAGE.h - 70, nn = Math.floor(n + 1e-6);
        ctx.save();
        ctx.globalAlpha *= kCnt;
        texto(ctx, String(nn), X0 + 70, yC - 6, { f: 'M900', size: 74, color: nn >= 40 ? A.rojo : A.navy, align: 'center' });
        texto(ctx, 'PALABRAS', X0 + 70, yC + 44, { f: 'M800', size: 20, color: A.tinta2, align: 'center', ls: 2 });
        const bx0 = X0 + 160, bx1 = X0 + W0 - 10, by = yC;
        rr(ctx, bx0, by - 13, bx1 - bx0, 26, 13); ctx.fillStyle = '#E3E8F0'; ctx.fill();
        const px = (v) => bx0 + (bx1 - bx0) * (v / 50);
        rr(ctx, bx0, by - 13, Math.max(26, px(Math.min(n, 40)) - bx0), 26, 13); ctx.fillStyle = '#2F6BC4'; ctx.fill();
        if (n > 40) { rr(ctx, px(40) - 13, by - 13, px(n) - px(40) + 13, 26, 13); ctx.fillStyle = A.rojo; ctx.fill(); }
        ctx.fillStyle = A.oroD; ctx.fillRect(px(40) - 3, by - 26, 6, 52);
        texto(ctx, '40', px(40), by - 44, { f: 'M900', size: 26, color: A.oroD, align: 'center' });
        ctx.restore();
        if (t >= tCua + 0.1) {
          rafaga(ctx, px(40), by, t, tCua + 0.1, { r0: 40, r1: 160, n: 12, color: '224,49,43', ancho: 6 });
          pildora(ctx, '40+', px(40) + 70, by - 50, { k: resorte(t, tCua + 0.1, tDeb, 3, 0.5) * kCnt, bg: A.rojo, fg: A.blanco, size: 28, h: 54, f: 'M900' });
        }
      }
    }
    // ---- versión CORRECTA: párrafo · bloque · párrafo
    if (kSep > 0) {
      const lhB = lerp(1.42, LH2, kLh);
      const quitar = kInd > 0;
      const trP1 = [{ s: ANTES }];
      const L1 = maquetar(trP1, { size: SZ, lh: 1.42, maxW: W0 });
      const hlB = 0.5 * (1 - eo(clamp((t - R[0] - 0.4) / 0.6)));
      const trB = [
        ...(quitar ? [] : [{ s: '“', id: 'qa', f: 'T700', alpha: 1 - kSinC }]),
        ...PALS.map((w, i) => ({ s: (i ? ' ' : '') + w + (i === NP - 1 ? '.' : ''), id: 'w' + i, hl: '242,201,106', hlK: 1, hlA: hlB })),
        ...(quitar ? [] : [{ s: '”', id: 'qb', f: 'T700', alpha: 1 - kSinC }]),
        { s: ' ' + REF, id: 'ref', vis: kRef, cursor: t >= R[4] && t < R[4] + 1.0, c: A.verdeD, f: 'T700', hl: '30,200,120',
          hlK: eo(clamp((t - R[4] - 0.62) / 0.3)), hlA: 0.35 },
      ];
      const LB = maquetar(trB, { size: SZ, lh: lhB, maxW: W0 - (quitar ? IND : 0) });
      const trP2 = [{ s: DESPUES }];
      const L2 = maquetar(trP2, { size: SZ, lh: 1.42, maxW: W0 });
      const gap = 12 * kSep;
      const LBf = maquetar(trB.filter((x) => x.id !== 'qa' && x.id !== 'qb').map((x) => (x.id === 'ref' ? { ...x, vis: 1 } : x)),
        { size: SZ, lh: LH2, maxW: W0 - IND });
      const totalF = L1.alto + 24 + LBf.alto + L2.alto;
      const scroll = Math.max(0, totalF - (PAGE.h - 40)) * eio(clamp((t - R[2]) / (R[3] + 0.6 - R[2])));
      const yP1 = Y0 - scroll + (1 - kSep) * 22;
      const yBl = yP1 + L1.alto + gap, yP2 = yBl + LB.alto + gap;
      ctx.save();
      ctx.globalAlpha *= sstep(kSep * 1.7 - 0.7);
      // párrafo separado: marco punteado alrededor del bloque
      const kMarco = ventana(t, R[0] + 0.1, R[1] + 0.2, 0.2, 0.3);
      if (kMarco > 0.01) {
        ctx.save();
        ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(47,107,196,${kMarco})`;
        rr(ctx, X0 + ind - 12, yBl - 4, W0 - ind + 20, LB.alto + 8, 12); ctx.stroke();
        ctx.restore();
      }
      dibujarTexto(ctx, t, trP1, L1, X0, yP1, { size: SZ });
      dibujarTexto(ctx, t, trB, LB, X0 + ind, yBl, { size: SZ });
      dibujarTexto(ctx, t, trP2, L2, X0, yP2, { size: SZ });
      // marcas de párrafo ¶
      const kPil = ventana(t, R[0] + 0.15, sw[3], 0.3, 0.2) * 0.85;
      if (kPil > 0.01) {
        const marca = (L, x, y) => {
          const ln = L.lineas[L.lineas.length - 1];
          texto(ctx, '¶', x + ln.w + 10, y + (L.lineas.length - 1) * L.paso + L.paso / 2 + 2, { f: 'T400', size: 30, color: '#5B8DEF', alpha: kPil });
        };
        marca(L1, X0, yP1); marca(LB, X0 + ind, yBl); marca(L2, X0, yP2);
      }
      // cota de la sangría (1,27 cm) en el margen que queda libre
      if (kInd > 0.05) {
        const yc = yBl + Math.min(LB.alto * 0.36, 120);
        cota(ctx, X0 + 2, yc, X0 + ind - 8, yc, { color: A.oroD, ancho: 4, alpha: clamp(kInd * 2) });
        texto(ctx, '1,27 cm', X0 + ind / 2 - 3, yc - 22, { f: 'M900', size: 20, color: A.oroD, align: 'center', alpha: clamp(kInd * 2 - 0.6) });
      }
      // interlineado doble: cota vertical entre dos renglones
      if (kLh > 0.05 && kInd > 0.9) {
        const ya = yBl + LB.paso * 2.5, yb = yBl + LB.paso * 3.5;
        cota(ctx, X0 + 70, ya - 2, X0 + 70, yb + 2, { color: '#2F6BC4', ancho: 4, punta: 11, alpha: clamp(kLh * 2) });
        texto(ctx, '2,0', X0 + 30, (ya + yb) / 2, { f: 'M900', size: 22, color: '#2F6BC4', align: 'center', alpha: clamp(kLh * 2 - 0.5) });
      }
      ctx.restore();
      // comillas que salen volando
      const uQ = clamp((t - (R[1] + 0.05)) / 0.6);
      if (uQ > 0 && uQ < 1 && !quitar) {
        for (const [id, dir] of [['qa', -1], ['qb', 1]]) {
          const c = LB.cajas[id];
          if (!c) continue;
          const x = X0 + ind + (c.x0 + c.x1) / 2 + dir * 160 * eo(uQ), y = yBl + (c.y0 + c.y1) / 2 - 240 * eo(uQ) + 300 * uQ * uQ;
          ctx.save();
          ctx.globalAlpha *= 1 - uQ;
          ctx.translate(x, y); ctx.rotate(dir * 2.2 * uQ);
          texto(ctx, id === 'qa' ? '“' : '”', 0, 10, { f: 'T700', size: SZ * (1 + 2.2 * eo(uQ)), color: A.rojo, align: 'center' });
          trazoCruz(ctx, 0, 0, 70 * (1 + eo(uQ)), clamp(uQ * 3), A.rojo, 7);
          ctx.restore();
        }
      }
      if (LB.cajas.ref && kRef >= 1) {
        const c = LB.cajas.ref;
        brillitos(ctx, X0 + ind + (c.x0 + c.x1) / 2, yBl + (c.y0 + c.y1) / 2, t, R[4] + 0.62, { r: 140, n: 10 });
      }
    }
    ctx.restore();   // recorte de la hoja
    // ---- estado: INCORRECTO → CORRECTO (en la barra de título)
    const kMal = resorte(t, tEse - 0.05, R[0], 3, 0.55);
    if (kMal > 0.01) pildora(ctx, 'INCORRECTO', D.x + D.w - 22, D.y + 35, { k: kMal, align: 'right', bg: lin(ctx, 0, D.y + 8, 0, D.y + 62, [[0, '#F0463F'], [1, A.rojoD]]),
      fg: A.blanco, size: 26, h: 54, f: 'M900', ls: 2, icono: (c, x, y, s) => insignia(c, x, y, s * 0.6, 'mal', 1, 1, { borde: A.blanco }) });
    const kBien = resorte(t, R[4] + 0.55, Infinity, 3, 0.55);
    if (kBien > 0.01) pildora(ctx, 'CORRECTO', D.x + D.w - 22, D.y + 35, { k: kBien, align: 'right', bg: lin(ctx, 0, D.y + 8, 0, D.y + 62, [[0, A.verde], [1, A.verdeD]]),
      fg: A.blanco, size: 26, h: 54, f: 'M900', ls: 2, icono: (c, x, y, s) => insignia(c, x, y, s * 0.6, 'bien', 1, 1, { borde: A.blanco }) });
    if (t >= tEse) onda(ctx, D.x + D.w - 150, D.y + 35, t, tEse, { r0: 30, r1: 220, color: '224,49,43', ancho: 10 });
    if (t >= R[4] + 0.55) onda(ctx, D.x + D.w - 150, D.y + 35, t, R[4] + 0.55, { r0: 30, r1: 260, color: '30,200,120', ancho: 10 });
    ctx.restore();
    // ---- las cinco reglas (abajo, donde van los subtítulos: la pausa no tiene voz)
    reglas(ctx, t);
  }
  const LST = { x: 70, w: 940, y: 1040, size: 36, lh: 46, gap: 12, padT: 40, padB: 24, cx: 70 + 24 + 30 };
  const TXR = LST.cx + 30 + 24;
  const lineasR = REGLAS.map((r) => envolver(r, 'M800', LST.size, LST.x + LST.w - 30 - TXR));
  const altoR = lineasR.map((ls) => ls.length * LST.lh);
  const hR = LST.padT + LST.padB + altoR.reduce((a, b) => a + b, 0) + LST.gap * 4;
  function reglas(ctx, t) {
    const kP = eo(clamp((t - (R[0] - 0.12)) / 0.4)) * (1 - sstep((t - (sw[3] - 0.3)) / 0.25));
    if (kP <= 0.01) return;
    ctx.save();
    ctx.translate(0, (1 - kP) * 300);
    ctx.globalAlpha *= clamp(kP * 1.5);
    sombra(ctx, 'rgba(0,6,22,0.5)', 30, 12);
    rr(ctx, LST.x, LST.y, LST.w, hR, 30); ctx.fillStyle = A.blanco; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 5; ctx.strokeStyle = A.verde; ctx.stroke();
    let y = LST.y + LST.padT;
    lineasR.forEach((ls, i) => {
      const k = resorte(t, R[i] - 0.04, Infinity, 3.2, 0.55);
      const yc = y + altoR[i] / 2;
      const actual = t >= R[i] - 0.04 && (i === 4 ? t < R[4] + 1.2 : t < R[i + 1] - 0.04);
      if (actual) {
        rr(ctx, LST.x + 12, y - 7, LST.w - 24, altoR[i] + 14, 18);
        ctx.fillStyle = `rgba(30,158,94,${0.13 * clamp(k)})`; ctx.fill();
      }
      if (k > 0.01) {
        insignia(ctx, LST.cx, yc, 27, 'bien', k, clamp((t - R[i]) / 0.3));
        ctx.save();
        ctx.globalAlpha *= clamp(k * 1.4);
        ctx.translate((1 - Math.min(1, k)) * 50, 0);
        ls.forEach((ln, j) => texto(ctx, ln, TXR, y + LST.lh / 2 + j * LST.lh + 2, { f: 'M800', size: LST.size, color: A.navyD }));
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(LST.cx, yc, 24, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = '#D5DCE6'; ctx.stroke();
        ctx.fillStyle = '#E6EBF3';
        ls.forEach((ln, j) => { rr(ctx, TXR, y + LST.lh / 2 + j * LST.lh - 9, medir(ln, 'M800', LST.size) * 0.9, 18, 9); ctx.fill(); });
      }
      y += altoR[i] + LST.gap;
    });
    const kL = resorte(t, R[0] - 0.08, Infinity, 3, 0.55);
    pildora(ctx, 'CORRECTO', LST.x + 34, LST.y, { k: kL, align: 'left', bg: lin(ctx, 0, LST.y - 26, 0, LST.y + 26, [[0, A.verde], [1, A.verdeD]]),
      fg: A.blanco, size: 26, h: 52, f: 'M900', ls: 2, icono: (c, x, yy, sz) => insignia(c, x, yy, sz * 0.6, 'bien', 1, 1, { borde: A.blanco }) });
    ctx.restore();
  }

  // ================================================================ 4) PARTE 3 · ¿dónde va la referencia?
  const tCiP = s4('cita'), tRef = s4('referencia'), tDes = s4('despues'), tPun = s4('puntuacion'), tBl = s4('bloque');
  function puntuacion(ctx, t) {
    const t0 = desde(3, sw[3] + 0.6);
    const kP = resorte(t, tCiP - 0.06, Infinity, 3, 0.55);
    pildora(ctx, 'CITA PARENTÉTICA', 540, 500, { k: kP, bg: A.navyD, fg: A.blanco, borde: A.oroL, size: 36, h: 76, f: 'M900', ls: 1,
      icono: (c, x, y) => texto(c, '( )', x, y + 2, { f: 'T700', size: 40, color: A.oroL, align: 'center' }) });
    const kC = eo(clamp((t - t0) / 0.45));
    if (kC <= 0.01) return;
    const CX = 70, CY = 580, CW = 940, CH = 400;
    ctx.save();
    escalarEn(ctx, 540, 780, lerp(0.5, 1, kC));
    ctx.globalAlpha *= clamp(kC * 2);
    const [sx, sy] = sacudida(t, tRef + 0.1, 0.35, 9, 6);
    ctx.translate(sx, sy);
    sombra(ctx, 'rgba(0,6,22,0.5)', 34, 14);
    rr(ctx, CX, CY, CW, CH, 28); ctx.fillStyle = A.papel; ctx.fill();
    sinSombra(ctx);
    ctx.save();
    rr(ctx, CX, CY, CW, CH, 28); ctx.clip();
    ctx.fillStyle = lin(ctx, CX, 0, CX + CW, 0, [[0, A.navyM], [1, A.navy]]);
    ctx.fillRect(CX, CY, CW, 56);
    ctx.restore();
    texto(ctx, 'FINAL DEL BLOQUE', CX + 26, CY + 29, { f: 'M900', size: 24, ls: 3.5, color: A.blanco });
    texto(ctx, 'Ejemplo ilustrativo', CX + CW - 24, CY + 29, { f: 'M600', size: 19, color: 'rgba(255,255,255,0.86)', align: 'right' });
    // margen y sangría
    const xM = CX + 40, xL = xM + 70;
    ctx.save();
    ctx.setLineDash([8, 8]); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(47,107,196,0.45)';
    ctx.beginPath(); ctx.moveTo(xM, CY + 76); ctx.lineTo(xM, CY + CH - 20); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(11,46,89,0.16)';
    [[CY + 112, 790], [CY + 182, 760]].forEach(([y, w]) => { rr(ctx, xL, y, w, 16, 8); ctx.fill(); });
    // el renglón final con el punto y la referencia
    const yL = CY + 262, S = 44;
    const s0 = '…problemas reales';
    const w0 = medir(s0, 'T400', S), wP = medir('.', 'T400', S);
    const wR = medir(REF, 'T700', 40) + 30;
    texto(ctx, s0, xL, yL, { f: 'T400', size: S, color: A.tinta });
    // posiciones: «antes del punto» (mal) y «después del punto» (bien)
    const xRmal = xL + w0 + 12, xPmal = xRmal + wR + 6;
    const xPbien = xL + w0, xRbien = xPbien + wP + 16;
    const uH = eio(clamp((t - tDes) / 0.4));
    const enMal = t < tDes;
    const kAbre = eo(clamp((t - (tRef - 0.25)) / 0.3));
    const xP = enMal ? lerp(xPbien, xPmal, kAbre) : lerp(xPmal, xPbien, uH);
    const kPun = pulso(t, tPun, 0.5);
    if (t >= tPun - 0.05) {
      halo(ctx, xP + wP / 2, yL + 8, 60, '242,201,106', 0.55 * ventana(t, tPun - 0.05, Infinity, 0.15));
      ctx.save();
      ctx.lineWidth = 5; ctx.strokeStyle = A.oroD;
      ctx.beginPath(); ctx.arc(xP + wP / 2, yL + 12, 22 + 6 * kPun, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    texto(ctx, '.', xP, yL, { f: 'T700', size: S + 6 * kPun, color: t >= tPun - 0.05 ? A.oroD : A.tinta });
    // la referencia: cae (mal), ✗, salta por encima del punto (bien)
    if (t >= tRef - 0.25) {
      const caida = (1 - eo(clamp((t - (tRef - 0.25)) / 0.3))) * -170;
      const xR = enMal ? xRmal : lerp(xRmal, xRbien, uH);
      const yR = yL - 2 + caida - Math.sin(Math.PI * uH) * 120;
      const mal = t >= tRef + 0.05 && enMal;
      ctx.save();
      ctx.translate(xR + wR / 2, yR);
      ctx.rotate(enMal ? 0 : Math.sin(Math.PI * uH) * 0.15);
      sombra(ctx, 'rgba(0,6,22,0.35)', 14, 5);
      rr(ctx, -wR / 2, -32, wR, 64, 32);
      ctx.fillStyle = mal ? A.rojoP : t >= tBl - 0.1 ? A.verdeP : A.oroP; ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 3.5; ctx.strokeStyle = mal ? A.rojo : t >= tBl - 0.1 ? A.verde : A.oroD; ctx.stroke();
      texto(ctx, REF, 0, 2, { f: 'T700', size: 40, color: mal ? A.rojoD : A.navyD, align: 'center' });
      ctx.restore();
      if (mal) {
        insignia(ctx, xR + wR / 2, yL - 66, 26, 'mal', resorte(t, tRef + 0.05, Infinity, 3.4, 0.5), clamp((t - tRef - 0.05) / 0.25));
        onda(ctx, xR + wR / 2, yL, t, tRef + 0.05, { r0: 40, r1: 230, color: '224,49,43', ancho: 9 });
      }
    }
    // «PUNTUACIÓN FINAL»
    const kLb = resorte(t, tPun - 0.04, Infinity, 3, 0.55);
    if (kLb > 0.01) {
      flecha(ctx, xP + wP / 2 + 30, yL + 92, xP + wP / 2 + 4, yL + 42, eo(clamp((t - tPun) / 0.3)), { color: A.oroD, ancho: 6, punta: 20, curva: 0.2 });
      pildora(ctx, 'PUNTUACIÓN FINAL', xP + wP / 2 - 40, yL + 108, { k: kLb, bg: oroGrad(ctx, 0, yL + 76, 400, yL + 140), fg: A.navyD, size: 28, h: 58, f: 'M900' });
    }
    ctx.restore();
    selloGoma(ctx, 'CORRECTO', 838, 708, t, tBl - 0.06, { color: A.verde, tam: 40, rot: -0.1, icono: 'visto' });
  }

  // ================================================================ 5) CIERRE · medidor de palabras
  const tInd = s5('independiente');
  function cierre(ctx, t) {
    const tRe = s5('recuerda'), tMe = s5('menos'), tCo = s5('comillas'), tC2 = s5('cuarenta_2'), tBq = s5('bloque');
    const kR = resorte(t, tRe - 0.06, Infinity, 3.2, 0.5);
    if (kR > 0.01) {
      ctx.save(); escalarEn(ctx, 540, 470, kR);
      texto(ctx, '¡RECUERDA!', 540, 470, { f: 'M900', size: 92, color: A.oroL, align: 'center', ls: 3, trazo: A.navyN, grosor: 16,
        sombra: ['rgba(0,4,16,0.5)', 24, 8] });
      ctx.restore();
    }
    const GX = 540, GY = 915, GR = 280;
    const kG = eo(clamp((t - (sw[4] + 0.25)) / 0.45));
    if (kG <= 0.01) return;
    const ang = (v) => Math.PI + (v / 80) * Math.PI;
    let v = 26 * eback(clamp((t - (tMe - 0.05)) / 0.6), 1.6);
    if (t > tC2 - 0.1) v = lerp(26, 60, eback(clamp((t - (tC2 - 0.1)) / 0.7), 1.6));
    v += Math.sin(t * 23) * 0.6 * (v > 1 ? 1 : 0);
    const zonaIzq = t >= tMe - 0.05 && t < tC2 - 0.1, zonaDer = t >= tC2 - 0.1;
    ctx.save();
    escalarEn(ctx, GX, GY, lerp(0.6, 1, kG));
    ctx.globalAlpha *= clamp(kG * 2);
    // fondo del medidor
    sombra(ctx, 'rgba(0,4,16,0.55)', 30, 10);
    ctx.beginPath(); ctx.arc(GX, GY, GR + 46, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, GY - GR - 46, 0, GY, [[0, '#17407A'], [1, A.navyD]]); ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 5; ctx.strokeStyle = A.oroL; ctx.stroke();
    // zonas
    ctx.lineWidth = 44; ctx.lineCap = 'butt';
    ctx.strokeStyle = zonaIzq ? '#4C8DF0' : 'rgba(76,141,240,0.55)';
    ctx.beginPath(); ctx.arc(GX, GY, GR - 22, ang(0), ang(40)); ctx.stroke();
    ctx.strokeStyle = zonaDer ? A.oroL : 'rgba(242,201,106,0.5)';
    ctx.beginPath(); ctx.arc(GX, GY, GR - 22, ang(40), ang(80)); ctx.stroke();
    if (zonaIzq) halo(ctx, GX - GR * 0.55, GY - GR * 0.55, 150, '76,141,240', 0.35);
    if (zonaDer) halo(ctx, GX + GR * 0.55, GY - GR * 0.55, 150, '242,201,106', 0.35);
    // marcas
    for (let n = 0; n <= 80; n += 5) {
      const a = ang(n), r0 = GR - (n % 10 === 0 ? 70 : 56), r1 = GR - 50;
      ctx.strokeStyle = A.blanco; ctx.lineWidth = n % 10 === 0 ? 5 : 3;
      ctx.beginPath(); ctx.moveTo(GX + Math.cos(a) * r0, GY + Math.sin(a) * r0); ctx.lineTo(GX + Math.cos(a) * r1, GY + Math.sin(a) * r1); ctx.stroke();
      if (n % 20 === 0 && n !== 40) texto(ctx, String(n), GX + Math.cos(a) * (GR - 102), GY + Math.sin(a) * (GR - 102) + 4, { f: 'M800', size: 28, color: A.blanco, align: 'center' });
    }
    // el 40
    ctx.strokeStyle = A.rojo; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(GX, GY - GR - 40); ctx.lineTo(GX, GY - GR + 64); ctx.stroke();
    texto(ctx, '40', GX, GY - GR + 108, { f: 'M900', size: 46, color: A.blanco, align: 'center', trazo: A.rojo, grosor: 8 });
    // aguja
    const a = ang(v);
    ctx.save();
    ctx.translate(GX, GY); ctx.rotate(a);
    sombra(ctx, 'rgba(0,0,0,0.5)', 10, 4);
    ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(GR - 40, 0); ctx.lineTo(-26, 12); ctx.closePath();
    ctx.fillStyle = A.blanco; ctx.fill();
    sinSombra(ctx);
    ctx.restore();
    ctx.beginPath(); ctx.arc(GX, GY, 30, 0, TAU); ctx.fillStyle = A.navyN; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = A.oroL; ctx.stroke();
    ctx.restore();
    // tarjetas de resultado
    const tarjeta = (x, lbl, grande, sub, oro, kLuz, kTxt) => {
      if (kTxt <= 0.01) return;
      const w = 450, h = 178, y = 1010;
      ctx.save();
      escalarEn(ctx, x + w / 2, y + h / 2, (0.92 + 0.08 * clamp(kLuz)) * (1 + 0.05 * pulso(t, oro ? tBq : tCo, 0.4)));
      ctx.globalAlpha *= clamp(kTxt) * lerp(0.45, 1, clamp(kLuz));
      sombra(ctx, 'rgba(0,4,16,0.5)', 26, 10);
      rr(ctx, x, y, w, h, 30);
      ctx.fillStyle = oro ? oroGrad(ctx, x, y, x + w, y + h) : lin(ctx, 0, y, 0, y + h, [[0, '#2A6AC0'], [1, A.navyD]]); ctx.fill();
      sinSombra(ctx);
      ctx.lineWidth = 5; ctx.strokeStyle = oro ? '#FFF1C9' : A.oroL; ctx.stroke();
      texto(ctx, lbl, x + w / 2, y + 40, { f: 'M800', size: 28, color: oro ? A.navy : A.celeste, align: 'center', ls: 1 });
      texto(ctx, grande, x + w / 2, y + 98, { f: 'M900', size: oro ? 54 : 46, color: oro ? A.navyD : A.blanco, align: 'center', ls: 1.5 });
      if (sub) texto(ctx, sub, x + w / 2, y + 148, { f: 'M800', size: 26, color: oro ? A.navy : A.celeste, align: 'center', ls: 1 });
      ctx.restore();
    };
    tarjeta(70, 'MENOS DE 40', '“ ” COMILLAS', 'dentro del párrafo', false, resorte(t, tCo - 0.08, Infinity, 3, 0.55), eo(clamp((t - (tMe - 0.1)) / 0.35)));
    tarjeta(560, '40 O MÁS', 'BLOQUE', 'INDEPENDIENTE', true, resorte(t, tBq - 0.08, Infinity, 3, 0.55), eo(clamp((t - (tC2 - 0.15)) / 0.35)));
  }

  // ================================================================ 6) LLAMADA FINAL
  const { tapS, tapC } = toquesCTA(s6);
  function cta(ctx, t) {
    llamadaFinal(ctx, t, { tSig: s6('siguenos'), tCom: s6('comparte'), tTes: s6('tesis'), tApa: s6('apa'), tapS, tapC });
  }

  // ================================================================ búho narrador
  const { ESQ, BI, PRI, PRC } = EST;
  const director = directorBuho([
    [0, { x: 540, y: 1935, w: 600, capa: 'frente', piso: 1 }, 0],
    [tTe - 0.08, { rot: 0.07 }, 0.2],
    [tSi - 0.12, { ...ESQ, rot: 0 }, 0.5, { arco: -110 }],
    [tNo - 0.12, { x: 560, y: 1890, w: 520 }, 0.42, { arco: -150 }],
    [sw[1] - 0.05, { x: 540, y: 1840, w: 440 }, 0.45],
    // → parte 1: se zambulle en la tesis y vuelve deslizándose por la izquierda
    [sw[2] - 0.06, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.55, { curva: 'entra', arco: -150 }],
    [sw[2] + 0.62, { x: -240, y: 1800, w: 400, alpha: 1, rot: 0.2, piso: 1 }, 0],
    [sw[2] + 0.64, { ...BI, rot: 0 }, 0.5, { curva: 'sale' }],
    // cuenta las palabras con la lupa, en primer plano
    [s3('cuando') - 0.3, { ...PRC, lupa: 1 }, 0.42, { arco: -70 }],
    [tDeb - 0.15, { ...BI, lupa: 0 }, 0.45, { arco: -60 }],
    // → parte 3: se zambulle y vuelve en primer plano a la izquierda
    [sw[3] - 0.12, { x: 540, y: 900, w: 46, alpha: 0, piso: 0 }, 0.5, { curva: 'entra', arco: -120 }],
    [sw[3] + 0.42, { ...PRI, alpha: 1, piso: 1 }, 0.55, { curva: 'sale' }],
    // cierre: al centro
    [sw[4] - 0.1, { x: 540, y: 1850, w: 470 }, 0.45, { arco: -90 }],
    ...clavesCTA({ tapS, tapC, tPara: s6('para'), tMarca: sw[6] }),
  ], {
    saltos: [[tTe - 0.05, 60, 0.3], [s2('larga') - 0.05, 60, 0.3], [tBlo - 0.05, 50, 0.28], ...R.map((r) => [r + 0.02, 40, 0.26]),
      [tDes - 0.02, 50, 0.28], [tBl - 0.05, 60, 0.3], [s5('comillas') - 0.05, 50, 0.28], [s5('bloque') - 0.05, 60, 0.3]],
    niega: [[tNo - 0.02, s1('debes') + 0.4], [tRef + 0.08, tRef + 0.55]],
  });
  const buho = {
    glow: 0.85,
    claves: [
      [0, 'sorprendido'], [tTe - 0.05, 'emocionado'], [tSi - 0.05, 'serio'], [s1('parrafo') - 0.05, 'pensativo'], [tAut - 0.05, 'curioso'],
      [tNo - 0.05, 'serio'], [tComo - 0.05, 'preocupado'], [tCorta - 0.02, 'sorprendido'],
      [sw[1], 'feliz'], [s2('cita') - 0.05, 'emocionado'], [s2('larga') - 0.05, 'riendo'], [s2('apa') - 0.05, 'feliz'],
      [sw[2] - 0.06, 'emocionado'], [tEse - 0.06, 'serio'], [s3('cuando') - 0.2, 'curioso'], [tCua - 0.05, 'sorprendido'],
      [tDeb - 0.05, 'confiado'], [tBlo - 0.05, 'idea'],
      [R[0], 'feliz'], [R[1], 'guino'], [R[2], 'emocionado'], [R[3], 'feliz'], [R[4], 'confiado'], [R[4] + 0.6, 'riendo'],
      [sw[3], 'curioso'], [tCiP - 0.05, 'pensativo'], [tRef + 0.05, 'preocupado'], [tDes - 0.05, 'idea'], [tPun - 0.05, 'emocionado'],
      [tBl - 0.05, 'feliz'],
      [sw[4], 'confiado'], [s5('recuerda') - 0.05, 'idea'], [s5('menos') - 0.05, 'pensativo'], [s5('comillas') - 0.05, 'guino'],
      [s5('cuarenta_2') - 0.05, 'emocionado'], [s5('bloque') - 0.05, 'feliz'],
      [sw[5], 'emocionado'], [s6('siguenos') - 0.05, 'guino'], [s6('para') - 0.05, 'feliz'],
      [sw[6], 'birrete'],
    ],
  };

  // ================================================================ mundo, cámara, efectos encima
  const mundo = viajeTesis([[sw[2] - 0.12, 2.6, 0.85], [sw[3] - 0.1, 2.2, 0.7], [sw[4] - 0.08, -2.4, 0.9]], { desde: sw[2], hasta: sw[6] });
  const camara = camaraSerie({
    punches: [[tAt, 0.05, 0.5], [tTe, 0.05, 0.5], [tNo, 0.04, 0.45], [tCorta, 0.06, 0.55], [s2('larga'), 0.03, 0.4], [tEse, 0.04, 0.45],
      [tCua + 0.1, 0.03, 0.4], [R[4] + 0.55, 0.03, 0.45], [tDes, 0.03, 0.4], [s5('bloque'), 0.04, 0.45]],
    golpes: [[tAt, 12], [tTe, 10], [tCorta, 14], [tEse, 8], [tRef + 0.1, 6]],
    respira: [[sw[2], sw[3]], [sw[3], sw[4]]],
    deriva: [sw[2], sw[6]],
  });
  function encima(ctx, t) {
    confeti(ctx, t, tInd + 0.05, { n: 100, d: 3.0, semilla: 23 });
    confeti(ctx, t, s7('grupo') + 0.1, { n: 70, d: 3.2, semilla: 37, desde: [540, 560], fuerza: 0.9 });
  }

  // ================================================================ efectos de sonido
  const cues = [
    { ...C(0.02, 'sirena', 0.55), dur: 1.9, duck: [0.15, 1.9] }, C(tAt - 0.02, 'impact', 0.7), C(tAt, 'boom', 0.5),
    C(tTe - 0.06, 'pop_big', 0.65), C(tTe - 0.02, 'impact', 0.5), C(tSi - 0.15, 'whoosh', 0.55), C(tSi + 0.02, 'paper', 0.5),
    C(tCop + 0.02, 'scan', 0.45), C(tCom + 0.25, 'pop', 0.5, 0.4), C(tAut - 0.06, 'pop', 0.55, -0.3), C(tNo - 0.04, 'whistle', 0.5),
    C(tNo, 'impact', 0.55), C(tPre - 0.05, 'swipe', 0.5, -0.5), C(tPre, 'swipe', 0.5, 0.5), C(tComo - 0.1, 'riser', 0.45),
    C(tCorta - 0.04, 'error', 0.6), C(tCorta - 0.02, 'boom', 0.6), C(tCorta, 'impact', 0.6), C(sw[1] - 0.12, 'whoosh', 0.7),
    // intro
    C(sw[1] + 0.05, 'swoosh_up', 0.5, -0.5), C(s2('presentar') - 0.1, 'ticks', 0.45), C(s2('presentar'), 'swipe', 0.5, 0.4),
    C(s2('cita') - 0.06, 'pop_big', 0.6, -0.2), C(s2('textual') - 0.06, 'pop_big', 0.6, 0.2), C(s2('larga') - 0.06, 'boing', 0.6),
    C(s2('larga') - 0.02, 'swoosh_up', 0.5), C(s2('larga') + 0.3, 'pop', 0.5, 0.3), C(s2('larga') + 0.4, 'pop', 0.45),
    C(s2('apa') - 0.06, 'pop', 0.6, 0.4), C(s2('apa'), 'shimmer', 0.45), C(sw[2] - 0.45, 'whoosh', 0.6),
    // parte 1 · el error
    C(tDoc, 'swoosh_up', 0.55), C(tEse - 0.05, 'error', 0.6), C(tEse, 'impact', 0.5), C(tErr - 0.02, 'pop', 0.5, 0.4),
    C(tCnt0, 'ticks', 0.55), C(tCua + 0.1, 'pop_big', 0.55), C(tCua + 0.12, 'buzzer', 0.3), C(tBlo - 0.06, 'swoosh_up', 0.5),
    C(tBlo + 0.02, 'pop_big', 0.55), C(s3('independiente'), 'shimmer', 0.4),
    // parte 2 · las reglas
    C(R[0], 'pop', 0.5, -0.3), C(R[0] + 0.05, 'paper', 0.6),
    C(R[1], 'pop', 0.5, -0.1), C(R[1] + 0.06, 'swipe', 0.5, 0.3), C(R[1] + 0.1, 'error', 0.3),
    C(R[2], 'pop', 0.5, 0.1), C(R[2] + 0.06, 'whoosh', 0.45, 0.3), C(R[2] + 0.1, 'ticks', 0.35),
    C(R[3], 'pop', 0.5, 0.3), C(R[3] + 0.06, 'swoosh_up', 0.45),
    C(R[4], 'pop', 0.5, 0.5), C(R[4] + 0.1, 'typing', 0.5), C(R[4] + 0.55, 'success', 0.6),
    C(sw[3] - 0.15, 'whoosh', 0.7),
    // parte 3 · la referencia
    C(desde(3, sw[3] + 0.6), 'swoosh_up', 0.5), C(tCiP - 0.06, 'pop_big', 0.55), C(tRef - 0.25, 'whoosh', 0.45), C(tRef + 0.05, 'tap', 0.55),
    C(tRef + 0.1, 'buzzer', 0.45), C(tDes - 0.02, 'boing', 0.55), C(tDes + 0.38, 'tap', 0.55), C(tPun - 0.04, 'ding', 0.5),
    C(tPun, 'shimmer', 0.4), C(tBl - 0.06, 'impact', 0.5), C(tBl - 0.02, 'success', 0.6), C(sw[4] - 0.15, 'whoosh', 0.7),
    // cierre
    C(sw[4] + 0.22, 'swoosh_up', 0.5), C(s5('recuerda') - 0.06, 'pop_big', 0.6), C(s5('menos') - 0.05, 'ticks', 0.5),
    C(s5('comillas') - 0.08, 'pop_big', 0.55, -0.4), C(s5('comillas'), 'success_small', 0.5, -0.4), C(s5('cuarenta_2') - 0.1, 'swoosh_up', 0.5),
    C(s5('cuarenta_2') + 0.45, 'boing', 0.4, 0.3), C(s5('bloque') - 0.08, 'pop_big', 0.6, 0.4), C(tInd + 0.05, 'confetti', 0.75),
    C(tInd + 0.08, 'success', 0.55), C(sw[5] - 0.15, 'whoosh', 0.6),
    ...cuesCTA(s6, { tapS, tapC }),
    // búho narrador
    C(tSi - 0.12, 'swipe', 0.35, -0.4), C(tNo - 0.12, 'boing', 0.4), C(sw[2] + 0.64, 'swipe', 0.45, -0.5), C(s3('cuando') - 0.3, 'swoosh_up', 0.35),
    C(sw[3] + 0.42, 'whoosh', 0.4),
    ...cuesMarca(sw[6], s7, 'complicarte'),
  ];

  return apa7Storyboard(tl, {
    output: SALIDA,
    escenas: [
      { desde: 0, hasta: sw[1], dibujar: gancho, pasa: 'camara', salida: 0.42 },
      { desde: sw[1], hasta: sw[2], dibujar: intro, pasa: 'camara', salida: 0.42 },
      { desde: sw[2], hasta: sw[3], dibujar: documento, pasa: 'camara', salida: 0.42 },
      { desde: sw[3], hasta: sw[4], dibujar: puntuacion, pasa: 'fondo', salida: 0.5 },
      { desde: sw[4], hasta: sw[5], dibujar: cierre, pasa: 'camara', salida: 0.42 },
      { desde: sw[5], hasta: sw[6], dibujar: cta },
    ],
    cabeceras: [
      { n: 1, etiqueta: 'PARTE', color: A.rojo, titulo: 'EL *ERROR*', tIn: sw[2] + 0.12, tFijo: FIJO[2], tOut: R[0] - 0.1 },
      { n: 2, etiqueta: 'PARTE', color: A.verde, colorD: A.verdeD, titulo: '*BLOQUE* INDEPENDIENTE', tIn: R[0] - 0.05, tFijo: R[0] - 0.25, tOut: sw[3] - 0.1 },
      { n: 3, etiqueta: 'PARTE', color: A.oro, titulo: '¿DÓNDE VA LA *REFERENCIA?*', tIn: sw[3] + 0.12, tFijo: FIJO[3], tOut: sw[4] - 0.1 },
    ],
    pista: (t) => {
      if (t < sw[2] - 0.15) return { kIn: 0 };
      const act = t < R[0] - 0.05 ? 0 : t < sw[3] ? 1 : t < sw[4] ? 2 : -1;
      return { n: 3, m: 1, kIn: eo(clamp((t - (sw[2] - 0.15)) / 0.35)), activo: act, hechos: [R[0] - 0.1, R[4] + 0.6, tBl + 0.2],
        alpha: 1 - sstep((t - sw[6]) / 0.3), fiesta: tInd };
    },
    marca: { tIn: sw[6] + 0.02, tLogo: s7('grupo') - 0.05, lemaPals: lema(porId.s7_marca, 1), tWa: s7('complicarte') + 0.2, tWeb: s7('complicarte') + 0.55,
      y0: 300, y1: 1290 },
    barraAlpha: (t) => 1 - sstep((t - sw[6]) / 0.3),
    buho,
    director,
    mundo,
    subs: {
      claves: {
        s1_gancho: ['párrafo completo', 'cita corta.'], s2_intro: ['cita textual larga'], s3_error: ['error!', 'bloque independiente.'],
        s4_puntuacion: ['cita parentética,', 'puntuación final'], s5_cierre: ['¡Recuerda!'], s6_cta: ['APA 7!'],
      },
      excluir: ['s7_marca'],
      corte: { s3_error: porId.s3_error.speechEnd },
    },
    subsAlpha: (t) => Math.min(sstep((t - (tSi - 0.15)) / 0.12), 1 - ventana(t, s2('una') - 0.12, sw[2] - 0.1, 0.12, 0.12),
      1 - ventana(t, porId.s3_error.speechEnd + 0.05, sw[3], 0.12, 0.12),
      1 - ventana(t, sw[4] + 0.05, sw[5] + 0.12, 0.12, 0.1)),
    camara,
    rojo: (t) => 0.75 * ventana(t, -1, tSi - 0.1, 0.1, 0.5) * (0.72 + 0.28 * Math.sin(t * 14)) + 0.45 * ventana(t, tCorta - 0.05, tCorta + 0.35, 0.05, 0.3),
    destello: (t) => 0.3 * pulso(t, tAt, 0.25) + 0.25 * pulso(t, tTe, 0.25) + 0.3 * pulso(t, tCorta, 0.3),
    encima,
    cues,
    T: { gancho: 0, alto: tAt, drop: tNo - 0.02, intro: sw[1], e1: sw[2], e2: R[0] - 0.05, e3: sw[3], cierre: sw[4], cta: sw[5],
      marca: sw[6], fin: s7('complicarte') + 0.6, confeti: tInd + 0.05, logo: s7('grupo'), tono: 1, lead: 114 },
  });
}
