// GROUP CEA · Video 1 «¿Cómo elaborar un marco teórico?» (1080 × 1920, ≈ 44 s).
// Presenta el búho de GROUP CEA (PNG que cambia de expresión de vez en cuando). Escenas, sincronizadas
// con la locución:
//  1) Gancho: hoja en blanco «Capítulo 1 · MARCO TEÓRICO»; los signos ? se vuelven libros y artículos.
//  2) Paso 1 · Busca antecedentes: buscador; tesis y artículos que se ordenan por año en una
//     matriz de antecedentes (autor/año, tema, método, resultados).
//  3) Paso 2 · Bases teóricas: dos variables conectadas por una teoría y un modelo;
//     «copiar y pegar» prohibido → foco: comprender y relacionar.
//  4) Paso 3 · Conceptos clave: definiciones, fuentes confiables, citas y sello APA.
//  5) Cierre: «¡Y recuerda!», pila de textos copiados tachada → templo: el marco teórico es la base
//     que sostiene «tu investigación».
//  6) Logo GROUP CEA + «Tu tesis, paso a paso.» + WhatsApp 997 489 442 + grupoceaperu.com;
//     el búho dice «¡Síguenos!».
import { clamp, E, lerp, prog, spring, popInOut, rgba, noise, TAU } from '../lib/core.mjs';
import { rr, circle, ring, checkStroke, icon } from '../lib/draw.mjs';
import { sparkBurst, burstRings, circleReveal, shake, twinkles } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, LOGO, registerCeaFonts, loadCeaLogos, bgNavy, bgPaper, brandBug, stepHeader, goldGrad, drawLogo } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho } from '../lib/cea/buho.mjs';
import { ICONS, iconBadge, curve, pointOn, arrow, paperSheet, textBars, pill, stamp, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_antecedentes'), S3 = seg('s3_bases');
  const S4 = seg('s4_conceptos'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;

  const env = (t) => {
    const arr = tl.env.narradora;
    const i = t * tl.envRate;
    const i0 = Math.floor(i);
    if (i0 < 0 || i0 >= arr.length - 1) return 0;
    return lerp(arr[i0], arr[i0 + 1], i - i0);
  };
  const talkAt = (t) => clamp((Math.max(env(t), env(t - 0.05), env(t - 0.1) * 0.9) - 0.3) / 0.5);

  // ------------------------------------------------------------ tiempos
  const T = {};
  // 1 · gancho
  T.sheetIn = -0.3;
  T.title0 = 0.35;
  T.title1 = 1.05;
  T.marco = M1.marco;
  T.morph = M1.aqui;
  T.paso = M1.paso;
  T.out1 = S2.speechStart - 0.5;
  // 2 · antecedentes
  T.h1 = S2.speechStart - 0.28;
  T.step1 = T.h1;
  T.search = M2.busca - 0.08;
  T.type0 = T.search + 0.14;
  T.type1 = T.type0 + 0.95;
  T.sort = M2.tema - 0.25;
  T.col = [M2.investigo, M2.metodos, M2.resultados];
  T.out2 = S3.speechStart - 0.42;
  // 3 · bases teóricas
  T.h2 = S3.speechStart - 0.26;
  T.v = M3.identifica;
  T.theory = M3.teorias;
  T.model = M3.modelos;
  T.arrows = [T.theory + 0.1, T.theory + 0.3, T.model + 0.1, T.model + 0.3];
  T.vars = M3.variables;
  T.copy = M3.no_copiar;
  T.xcopy = M3.copiar + 0.05;
  T.copyOut = M3.sino - 0.12;
  T.bulb = M3.comprenderla - 0.06;
  T.rel = M3.relacionarla;
  T.out3 = S4.speechStart - 0.42;
  // 4 · conceptos clave
  T.h3 = S4.speechStart - 0.26;
  T.defA = M4.define;
  T.defB = M4.conceptos;
  T.hl = M4.clave;
  T.src = [0, 1, 2].map((i) => M4.fuentes + i * 0.2);
  T.trust = M4.confiables;
  T.cite = [M4.cita + 0.02, M4.cita + 0.36];
  T.apa = M4.autores;
  T.out4 = S5.speechStart - 0.4;
  // 5 · cierre
  T.recuerda = M5.recuerda;
  T.recOut = M5.sino - 0.32;
  T.pile = [M5.buen + 0.05, M5.buen + 0.3, M5.marco + 0.25, M5.coleccion - 0.05, M5.coleccion + 0.2, M5.coleccion + 0.45];
  T.xpile = M5.copiados + 0.08;
  T.pileOut = M5.sino - 0.24;
  T.lema = M5.sino;
  T.base = M5.base - 0.1;
  T.cols = [0, 1, 2].map((i) => M5.cientifica + i * 0.16);
  T.roof = M5.sustenta - 0.05;
  T.roofHit = T.roof + 0.45;
  T.glow = M5.investigacion;
  // 6 · cierre de marca
  T.end = S6.speechStart - 0.42;
  T.logo = T.end + 0.3;
  T.marca = M6.marca;
  T.bubble = M6.sigue + 0.05;
  T.slogan = M6.marca + 0.35;
  T.wa = M6.aprender + 0.05;
  T.web = M6.aprender + 0.45;
  T.final = END - 1.35;

  let ctx = null;

  // ------------------------------------------------------------ 1 · gancho
  const QS = [
    [150, 440, 132, -0.22, true, 'book'],
    [935, 410, 110, 0.24, false, 'article'],
    [112, 822, 98, 0.14, false, 'openBook'],
    [968, 822, 134, -0.16, true, 'chart'],
    [182, 1132, 110, 0.2, true, 'cap'],
    [895, 1146, 102, -0.24, false, 'search'],
    [540, 248, 94, 0.08, true, 'quote'],
  ];
  T.q = QS.map((_, i) => M1.estas + 0.1 + i * 0.19);
  T.m = QS.map((_, i) => T.morph + i * 0.085);

  function sceneHook(t) {
    if (t > T.out1 + 0.6) return;
    const pOut = E.inBack(prog(t, T.out1, 0.5), 1.2);
    const pin = spring(t - T.sheetIn, 2.3, 0.62);
    const sx = 540;
    const sy = 690 - (1 - pin) * 90 - pOut * 1150;
    const rot = -0.035 + Math.sin(t * 0.8) * 0.008 + pOut * 0.35;
    const pulse = 1 + 0.05 * Math.sin(Math.PI * prog(t, T.marco, 0.45));
    const sc = lerp(0.6, 1, pin) * (1 - 0.35 * pOut) * pulse;
    const a = clamp((t - T.sheetIn) / 0.18) * (1 - clamp(pOut * 1.2));
    paperSheet(ctx, sx, sy, 560, 720, { rot, scale: sc, alpha: a, lines: 13 });

    // título sobre la hoja
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    const capA = clamp((t - T.title0) / 0.3);
    ctx.font = '26px M700';
    ctx.letterSpacing = '8px';
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(CEA.muted, capA);
    ctx.fillText('CAPÍTULO 1', 0, -150);
    ctx.fillStyle = goldGrad(ctx, -60, 0, 60, 0);
    rr(ctx, -40 * capA, -128, 80 * capA, 5, 2.5); ctx.fill();
    const lines = ['MARCO', 'TEÓRICO'];
    const total = lines.join('').length;
    const shown = Math.round(total * clamp((t - T.title0) / (T.title1 - T.title0)));
    ctx.font = '88px M900';
    ctx.letterSpacing = '3px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    let used = 0;
    let caret = null;
    lines.forEach((ln, i) => {
      const w = ctx.measureText(ln).width;
      const x0 = -w / 2;
      const y = -20 + i * 100;
      const k = clamp(shown - used, 0, ln.length);
      used += ln.length;
      const part = ln.slice(0, k);
      ctx.fillStyle = CEA.navy;
      ctx.fillText(part, x0, y);
      if (k > 0 && k <= ln.length && (shown < total ? used >= shown : i === lines.length - 1)) caret = [x0 + ctx.measureText(part).width + 6, y];
    });
    if (caret && t < T.marco && Math.floor(t * 3) % 2 === 0) {
      ctx.fillStyle = CEA.gold;
      ctx.fillRect(caret[0], caret[1] - 70, 7, 80);
    }
    const ul = E.outCubic(prog(t, T.marco, 0.42));
    if (ul > 0) {
      const w2 = ctx.measureText('TEÓRICO').width;
      ctx.fillStyle = goldGrad(ctx, -w2 / 2, 0, w2 / 2, 0);
      rr(ctx, -w2 / 2, 108, w2 * ul, 14, 7); ctx.fill();
    }
    // renglones de texto que aparecen tras «paso a paso» (la hoja empieza a llenarse)
    const fill = E.outCubic(prog(t, T.morph + 0.4, 0.8));
    if (fill > 0) {
      ctx.globalAlpha *= fill;
      textBars(ctx, -200, 170, [400, 360, 390, 250].map((w) => w * fill), { h: 13, gap: 30, color: CEA.line });
    }
    ctx.restore();

    // signos de interrogación → libros y documentos
    QS.forEach(([x, y, size, r0, gold, icon], i) => {
      const bob = Math.sin(t * 1.7 + i * 1.3) * 10;
      const wob = Math.sin(t * 2.2 + i) * 0.12;
      const dx = (x - 540) * pOut * 1.5;
      const dy = (y - 760) * pOut * 1.5;
      const qa = popInOut(t, T.q[i], null, 3.2, 0.42);
      const qm = 1 - E.inBack(prog(t, T.m[i], 0.22), 1.6);
      if (qa * qm > 0.001) questionMark(ctx, x + dx, y + bob + dy, size, { gold, rot: r0 + wob, scale: qa * qm, alpha: 1 - pOut });
      if (t > T.m[i] + 0.08) {
        const ia = spring(t - T.m[i] - 0.08, 3.0, 0.5);
        iconBadge(ctx, icon, x + dx, y + bob + dy, size * 0.5, { scale: ia, alpha: 1 - pOut, rot: wob * 0.4 });
      }
      sparkBurst(ctx, t, T.m[i] + 0.06, x, y + bob, { n: 8, dist: size * 0.95, color: CEA.goldBright, seed: 3 + i, size: 16, dur: 0.6 });
    });

    // «PASO A PASO»
    if (t > T.paso) {
      const pp = spring(t - T.paso, 3, 0.5);
      pill(ctx, 540, 1128 - pOut * 900, 'PASO A PASO', { size: 40, font: 'M800', bg: goldBg, fg: CEA.navyDeep, scale: pp, alpha: 1 - pOut, ls: 4, h: 88 });
      sparkBurst(ctx, t, T.paso + 0.05, 540, 1128, { n: 10, dist: 260, color: CEA.goldBright, seed: 21, size: 18, dur: 0.7 });
    }
  }

  // ------------------------------------------------------------ 2 · antecedentes
  const CARDS = [
    { kind: 'TESIS', year: 2022, author: 'Ramos', tema: 'Variable 1', met: 'Cuantitativo', at: [262, 852, -0.16], from: [-420, 780] },
    { kind: 'TESIS', year: 2019, author: 'Quispe', tema: 'Variable 2', met: 'Cualitativo', at: [560, 905, 0.07], from: [560, 2250] },
    { kind: 'TESIS', year: 2024, author: 'Flores', tema: 'V1 y V2', met: 'Mixto', at: [842, 842, 0.17], from: [1500, 880] },
    { kind: 'ARTÍCULO', year: 2020, author: 'Torres', tema: 'Variable 1', met: 'Cuantitativo', at: [318, 1050, 0.11], from: [-420, 1280] },
    { kind: 'ARTÍCULO', year: 2023, author: 'Díaz et al.', tema: 'V1 y V2', met: 'Cuantitativo', at: [752, 1068, -0.1], from: [1500, 1320] },
    { kind: 'ARTÍCULO', year: 2021, author: 'Vargas', tema: 'Variable 2', met: 'Mixto', at: [545, 820, -0.05], from: [560, -340] },
  ];
  CARDS.forEach((c, i) => { c.tIn = i < 3 ? M2.revisa + 0.05 + i * 0.2 : M2.articulos + (i - 3) * 0.2; });
  [...CARDS].sort((a, b) => a.year - b.year).forEach((c, r) => { c.rank = r; c.tSort = T.sort + r * 0.06; });
  const CARD_W = 270, CARD_H = 320;
  const ROW_W = 900, ROW_H = 68;
  const rowY = (r) => 776 + r * 78;
  const COLS = [[-450, -180], [-180, 10], [10, 220], [220, 450]];
  const HEAD_Y = 707;

  function cardContent(c) {
    const w = CARD_W, h = CARD_H;
    const tesis = c.kind === 'TESIS';
    ctx.save();
    rr(ctx, -w / 2, -h / 2, w, h, 18);
    ctx.clip();
    ctx.fillStyle = tesis ? CEA.navyMid : goldGrad(ctx, -w / 2, 0, w / 2, 0);
    ctx.fillRect(-w / 2, -h / 2, w, 62);
    ctx.font = '21px M800';
    ctx.letterSpacing = '3px';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = tesis ? '#FFFFFF' : CEA.navyDeep;
    ctx.fillText(c.kind, -w / 2 + 20, -h / 2 + 32);
    ctx.letterSpacing = '0px';
    ctx.font = '20px M800';
    const yw = ctx.measureText(String(c.year)).width + 22;
    rr(ctx, w / 2 - yw - 14, -h / 2 + 16, yw, 32, 16);
    ctx.fillStyle = tesis ? CEA.goldLight : CEA.navy;
    ctx.fill();
    ctx.fillStyle = tesis ? CEA.navyDeep : '#FFFFFF';
    ctx.fillText(String(c.year), w / 2 - yw - 3, -h / 2 + 33);
    ctx.fillStyle = rgba(CEA.navy, 0.85);
    rr(ctx, -w / 2 + 20, -h / 2 + 84, w - 60, 15, 7.5); ctx.fill();
    rr(ctx, -w / 2 + 20, -h / 2 + 108, w - 110, 15, 7.5); ctx.fill();
    ctx.font = '21px M600';
    ctx.fillStyle = CEA.muted;
    ctx.fillText(c.author, -w / 2 + 20, -h / 2 + 152);
    textBars(ctx, -w / 2 + 20, -h / 2 + 180, [w - 50, w - 44, w - 70, w - 120], { h: 11, gap: 24 });
    ctx.save();
    ctx.translate(-w / 2 + 40, h / 2 - 36);
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU);
    ctx.fillStyle = tesis ? CEA.navyMid : CEA.gold;
    ctx.fill();
    ICONS[tesis ? 'cap' : 'article'](ctx, 30);
    ctx.restore();
    ctx.restore();
  }

  function rowContent(c, t) {
    const tesis = c.kind === 'TESIS';
    ctx.save();
    ctx.textBaseline = 'middle';
    rr(ctx, -430, -17, 34, 34, 9);
    ctx.fillStyle = tesis ? CEA.navyMid : CEA.goldLight;
    ctx.fill();
    ctx.font = '20px M800';
    ctx.textAlign = 'center';
    ctx.fillStyle = tesis ? '#FFFFFF' : CEA.navyDeep;
    ctx.fillText(tesis ? 'T' : 'A', -413, 1);
    ctx.textAlign = 'left';
    ctx.font = '26px M700';
    ctx.fillStyle = CEA.navy;
    ctx.fillText(`${c.author} (${c.year})`, -384, 2);
    // TEMA
    const k1 = spring(t - (T.col[0] + c.rank * 0.05), 3.2, 0.5);
    if (k1 > 0.01) {
      ctx.save();
      ctx.translate(-85, 0);
      ctx.scale(k1, k1);
      ctx.font = '21px M700';
      const tw = ctx.measureText(c.tema).width + 28;
      rr(ctx, -tw / 2, -19, tw, 38, 19);
      ctx.fillStyle = CEA.navySoft;
      ctx.fill();
      ctx.fillStyle = CEA.navy;
      ctx.textAlign = 'center';
      ctx.fillText(c.tema, 0, 1);
      ctx.restore();
    }
    // MÉTODO
    const k2 = spring(t - (T.col[1] + c.rank * 0.05), 3.2, 0.5);
    if (k2 > 0.01) {
      ctx.save();
      ctx.translate(115, 0);
      ctx.scale(k2, k2);
      ctx.font = '23px M600';
      ctx.fillStyle = CEA.muted;
      ctx.textAlign = 'center';
      ctx.fillText(c.met, 0, 1);
      ctx.restore();
    }
    // RESULTADOS: minigráfico + check
    const k3 = spring(t - (T.col[2] + c.rank * 0.05), 3.2, 0.5);
    if (k3 > 0.01) {
      ctx.save();
      ctx.translate(310, 0);
      ctx.scale(k3, k3);
      ctx.fillStyle = goldGrad(ctx, -40, 0, 0, 0);
      [[-46, 12], [-32, 20], [-18, 28]].forEach(([x, hh]) => { rr(ctx, x, 14 - hh, 10, hh, 3); ctx.fill(); });
      ctx.beginPath(); ctx.arc(30, 0, 17, 0, TAU);
      ctx.fillStyle = CEA.navy;
      ctx.fill();
      checkStroke(ctx, 30, 1, 22, clamp((t - (T.col[2] + c.rank * 0.05)) / 0.3), '#FFFFFF', 4.5);
      ctx.restore();
    }
    ctx.restore();
  }

  function sceneAntecedentes(t) {
    if (t < T.search - 0.1 || t > T.out2 + 0.6) return;
    const pOut = E.inCubic(prog(t, T.out2, 0.45));
    ctx.save();
    ctx.translate(-1150 * pOut, 0);
    ctx.globalAlpha *= 1 - pOut * 0.6;
    // buscador
    const sb = spring(t - T.search, 2.6, 0.6);
    if (sb > 0.001) {
      ctx.save();
      ctx.translate(540 + (1 - sb) * 260, 588);
      ctx.globalAlpha *= clamp((t - T.search) / 0.2);
      ctx.shadowColor = 'rgba(0,6,20,0.4)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      rr(ctx, -440, -50, 880, 100, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.translate(-382, 0);
      ICONS.search(ctx, 50, CEA.navy);
      ctx.restore();
      const q = 'antecedentes de mi tema';
      const k = Math.round(q.length * clamp((t - T.type0) / (T.type1 - T.type0)));
      ctx.font = '36px M600';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CEA.navy;
      ctx.fillText(q.slice(0, k), -340, 2);
      if (t < T.type1 + 0.6 && Math.floor(t * 3.4) % 2 === 0) {
        const cw = ctx.measureText(q.slice(0, k)).width;
        ctx.fillStyle = CEA.gold;
        ctx.fillRect(-336 + cw, -22, 4, 46);
      }
      const bp = 1 + 0.12 * Math.sin(Math.PI * prog(t, T.type1, 0.3));
      ctx.save();
      ctx.translate(386, 0);
      ctx.scale(bp, bp);
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, TAU);
      ctx.fillStyle = goldGrad(ctx, -38, 0, 38, 0);
      ctx.fill();
      ICONS.search(ctx, 40, CEA.navyDeep);
      ctx.restore();
      ctx.restore();
    }
    // cabecera de la matriz
    const hp = E.outCubic(prog(t, T.sort + 0.3, 0.45));
    if (hp > 0) {
      ctx.save();
      ctx.globalAlpha *= hp;
      ctx.translate(540, HEAD_Y + (1 - hp) * 30);
      rr(ctx, -ROW_W / 2, -30, ROW_W, 60, 16);
      ctx.fillStyle = CEA.navyMid;
      ctx.fill();
      ctx.strokeStyle = rgba(CEA.goldLight, 0.8);
      ctx.lineWidth = 2;
      ctx.stroke();
      const heads = ['AUTOR (AÑO)', 'TEMA', 'MÉTODO', 'RESULTADOS'];
      heads.forEach((hd, i) => {
        const [x0, x1] = COLS[i];
        const glow = i > 0 ? Math.sin(Math.PI * clamp((t - T.col[i - 1]) / 1.1)) : 0;
        if (glow > 0.01) {
          ctx.save();
          rr(ctx, x0 + 4, -26, x1 - x0 - 8, 52, 12);
          ctx.globalAlpha *= glow;
          ctx.fillStyle = goldGrad(ctx, x0, 0, x1, 0);
          ctx.fill();
          ctx.restore();
        }
        ctx.font = '20px M800';
        ctx.letterSpacing = '1.5px';
        ctx.textBaseline = 'middle';
        ctx.textAlign = i === 0 ? 'left' : 'center';
        ctx.fillStyle = glow > 0.5 ? CEA.navyDeep : CEA.goldBright;
        ctx.fillText(hd, i === 0 ? x0 + 22 : (x0 + x1) / 2, 2);
        ctx.letterSpacing = '0px';
      });
      ctx.restore();
      // barrido dorado por la columna
      T.col.forEach((tc, i) => {
        const p = prog(t, tc, 0.7);
        if (p <= 0 || p >= 1) return;
        const [x0, x1] = COLS[i + 1];
        const yTop = HEAD_Y + 30;
        const hh = (rowY(5) + ROW_H / 2 - yTop) * E.outCubic(clamp(p * 1.6));
        ctx.save();
        ctx.globalAlpha *= 0.22 * Math.sin(Math.PI * p);
        rr(ctx, 540 + x0 + 4, yTop, x1 - x0 - 8, hh, 10);
        ctx.fillStyle = CEA.goldBright;
        ctx.fill();
        ctx.restore();
      });
    }
    // tarjetas → filas
    const order = [...CARDS].sort((a, b) => (t > T.sort ? a.rank - b.rank : 0));
    for (const c of order) {
      if (t < c.tIn) continue;
      const p = spring(t - c.tIn, 2.2, 0.62);
      const q = E.inOutCubic(prog(t, c.tSort, 0.62));
      const fx = lerp(c.from[0], c.at[0], p);
      const fy = lerp(c.from[1], c.at[1], p);
      const fr = lerp(c.at[2] + (c.from[0] < 540 ? -0.7 : 0.7), c.at[2], p);
      const x = lerp(fx, 540, q);
      const y = lerp(fy, rowY(c.rank), q);
      const w = lerp(CARD_W, ROW_W, q);
      const h = lerp(CARD_H, ROW_H, q);
      const rot = lerp(fr, 0, q);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(0,6,20,0.38)';
      ctx.shadowBlur = lerp(26, 14, q);
      ctx.shadowOffsetY = lerp(12, 5, q);
      rr(ctx, -w / 2, -h / 2, w, h, lerp(18, 14, q));
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      const aCard = 1 - clamp(q * 2.2);
      const aRow = clamp(q * 2 - 1);
      if (aCard > 0.01) {
        ctx.save();
        ctx.globalAlpha *= aCard;
        ctx.scale(w / CARD_W, h / CARD_H);
        cardContent(c);
        ctx.restore();
      }
      if (aRow > 0.01) {
        ctx.save();
        ctx.globalAlpha *= aRow;
        rowContent(c, t);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · bases teóricas
  const V1 = [215, 885], V2 = [865, 885], TH = [540, 640], MO = [540, 1108];
  const CV = [
    curve([360, 850], [455, 680], 0.22),
    curve([625, 680], [720, 850], 0.22),
    curve([360, 922], [455, 1090], -0.22),
    curve([625, 1090], [720, 922], -0.22),
  ];
  const MINI = [[92, 728, V1], [86, 1046, V1], [988, 728, V2], [994, 1046, V2], [372, 590, TH], [708, 590, TH]];

  function varNode(x, y, label, badge, k, glow) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, 0, 60, 0, 0, 230);
      g.addColorStop(0, rgba(CEA.goldBright, 0.35 * glow));
      g.addColorStop(1, rgba(CEA.goldBright, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-240, -240, 480, 480);
    }
    ctx.shadowColor = 'rgba(0,6,20,0.4)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    rr(ctx, -145, -60, 290, 120, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5;
    ctx.strokeStyle = goldGrad(ctx, -145, 0, 145, 0);
    ctx.stroke();
    ctx.font = '36px M800';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = CEA.navy;
    ctx.fillText(label, 0, 3);
    ctx.beginPath(); ctx.arc(-128, -56, 26, 0, TAU);
    ctx.fillStyle = goldGrad(ctx, -150, -80, -100, -30);
    ctx.fill();
    ctx.font = '26px M900';
    ctx.fillStyle = CEA.navyDeep;
    ctx.fillText(badge, -128, -54);
    ctx.restore();
  }

  function checkPill(x, y, label, k) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.font = '32px M800';
    const tw = ctx.measureText(label).width;
    const w = tw + 104, h = 70;
    ctx.shadowColor = 'rgba(0,6,20,0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.beginPath(); ctx.arc(-w / 2 + 38, 0, 23, 0, TAU);
    ctx.fillStyle = goldGrad(ctx, -w / 2 + 15, 0, -w / 2 + 61, 0);
    ctx.fill();
    checkStroke(ctx, -w / 2 + 38, 1, 28, clamp(k * 1.2), CEA.navyDeep, 5);
    ctx.fillStyle = CEA.navy;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -w / 2 + 74, 2);
    ctx.restore();
  }

  function sceneBases(t) {
    if (t < T.v - 0.1 || t > T.out3 + 0.5) return;
    const pOut = E.inCubic(prog(t, T.out3, 0.42));
    const dim = clamp((t - T.copy) / 0.25) * (1 - clamp((t - T.copyOut) / 0.3));
    ctx.save();
    ctx.translate(540, 880);
    ctx.scale(1 - 0.15 * pOut, 1 - 0.15 * pOut);
    ctx.translate(-540, -880);
    ctx.globalAlpha *= 1 - pOut;
    // mapa conceptual
    ctx.save();
    ctx.globalAlpha *= 1 - 0.68 * dim;
    const rel = t > T.rel;
    // mini conceptos
    MINI.forEach(([x, y, from], i) => {
      const p = E.outCubic(prog(t, T.vars + i * 0.06, 0.4));
      if (p <= 0) return;
      ctx.strokeStyle = rgba(CEA.goldLight, 0.55);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(lerp(from[0], x, p), lerp(from[1], y, p)); ctx.stroke();
      circle(ctx, x, y, 13 * p, '#FFFFFF');
      ring(ctx, x, y, 13 * p, CEA.goldLight, 4);
    });
    CV.forEach((cv, i) => {
      arrow(ctx, cv, E.inOutCubic(prog(t, T.arrows[i], 0.42)), { lw: 7, head: 24 });
      if (rel) {
        for (let k = 0; k < 3; k++) {
          const p = ((t - T.rel) * 0.85 + k / 3 + i * 0.1) % 1;
          const [x, y] = pointOn(cv, p);
          circle(ctx, x, y, 11, rgba(CEA.goldBright, 0.35));
          circle(ctx, x, y, 6, '#FFFFFF');
        }
      }
    });
    const varGlow = Math.sin(Math.PI * clamp((t - T.vars) / 0.9)) + (rel ? 0.35 + 0.25 * Math.sin(t * 5) : 0);
    varNode(V1[0], V1[1], 'Variable 1', 'X', spring(t - T.v, 3, 0.5), varGlow);
    varNode(V2[0], V2[1], 'Variable 2', 'Y', spring(t - T.v - 0.15, 3, 0.5), varGlow);
    burstRings(ctx, t, T.vars, V1[0], V1[1], { color: CEA.goldBright, n: 2, maxR: 240, lw: 6 });
    burstRings(ctx, t, T.vars, V2[0], V2[1], { color: CEA.goldBright, n: 2, maxR: 240, lw: 6 });
    const relPulse = rel ? 1 + 0.04 * Math.sin(t * 5 + 1) : 1;
    const kt = spring(t - T.theory, 3, 0.5) * relPulse;
    const km = spring(t - T.model, 3, 0.5) * relPulse;
    iconBadge(ctx, 'openBook', TH[0], TH[1], 88, { scale: kt });
    iconBadge(ctx, 'network', MO[0], MO[1], 88, { scale: km });
    pill(ctx, TH[0], TH[1] + 114, 'Teoría', { size: 30, font: 'M800', bg: goldBg, fg: CEA.navyDeep, scale: kt, h: 60 });
    pill(ctx, MO[0], MO[1] - 110, 'Modelo', { size: 30, font: 'M800', bg: goldBg, fg: CEA.navyDeep, scale: km, h: 60 });
    ctx.restore();

    // «copiar y pegar» prohibido
    const ck = spring(t - T.copy, 2.8, 0.55) * (1 - E.inBack(prog(t, T.copyOut, 0.35), 1.4));
    if (t > T.copy && ck > 0.001) {
      ctx.save();
      ctx.translate(540, 880);
      ctx.rotate(0.05 + (1 - ck) * 0.3);
      ctx.scale(ck, ck);
      ctx.shadowColor = 'rgba(0,6,20,0.45)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 12;
      rr(ctx, -230, -125, 460, 250, 26);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.translate(-140, -10);
      ICONS.copy(ctx, 150, CEA.navy);
      ctx.restore();
      ctx.font = '44px M800';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CEA.navy;
      ctx.fillText('Copiar', -40, -38);
      ctx.fillText('y pegar', -40, 14);
      ctx.font = '22px M800';
      [['Ctrl', -40, 92], ['C', 70, 50], ['V', 136, 50]].forEach(([k, x, w]) => {
        rr(ctx, x, 54, w, 44, 10);
        ctx.fillStyle = CEA.lineSoft;
        ctx.fill();
        ctx.strokeStyle = CEA.line;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = CEA.navy;
        ctx.textAlign = 'center';
        ctx.fillText(k, x + w / 2, 77);
        ctx.textAlign = 'left';
      });
      ctx.restore();
      stamp(ctx, 540, 880, 165, prog(t, T.xcopy, 0.38), { kind: 'ban', lw: 24, alpha: ck });
    }

    // foco: comprender y relacionar
    const kb = spring(t - T.bulb, 2.8, 0.5);
    if (t > T.bulb) {
      ctx.save();
      ctx.translate(540, 893);
      const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 150);
      g.addColorStop(0, rgba(CEA.goldBright, 0.45 * kb));
      g.addColorStop(1, rgba(CEA.goldBright, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-200, -200, 400, 400);
      ctx.rotate(t * 0.6);
      ctx.strokeStyle = rgba(CEA.goldBright, 0.8 * kb);
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const r0 = 64 * kb, r1 = (78 + 6 * Math.sin(t * 6 + i)) * kb;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
      }
      ctx.restore();
      iconBadge(ctx, 'bulb', 540, 893, 54, { scale: kb, fill: CEA.navyMid });
      sparkBurst(ctx, t, T.bulb + 0.05, 540, 893, { n: 10, dist: 220, color: CEA.goldBright, seed: 41, size: 18, dur: 0.7 });
    }
    checkPill(318, 508, 'Comprender', spring(t - T.bulb - 0.12, 3, 0.5));
    checkPill(764, 508, 'Relacionar', spring(t - T.rel, 3, 0.5));
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · conceptos clave
  const DEFS = [
    { y: 640, term: 'Variable', cite: '(Autor, 2023)', tIn: T.defA, widths: [580, 600, 300], hl: T.hl, src: 0 },
    { y: 892, term: 'Teoría', cite: '(Autor et al., 2021)', tIn: T.defB, widths: [600, 540, 250], hl: T.hl + 0.18, src: 2 },
  ];
  const SOURCES = [['Revistas indexadas', 'article'], ['Repositorios', 'search'], ['Libros', 'book']];
  const SRC_Y = 1110;

  function sourceLayout() {
    ctx.save();
    ctx.font = '26px M700';
    const ws = SOURCES.map(([l]) => ctx.measureText(l).width + 104);
    ctx.restore();
    const gap = 18;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = 540 - total / 2;
    return ws.map((w) => { const cx = x + w / 2; x += w + gap; return [cx, w]; });
  }

  function sceneConceptos(t) {
    if (t < T.defA - 0.1 || t > T.out4 + 0.6) return;
    const pOut = E.inCubic(prog(t, T.out4, 0.45));
    ctx.save();
    ctx.translate(0, -1300 * pOut);
    ctx.globalAlpha *= 1 - pOut * 0.5;
    const layout = sourceLayout();
    // tarjetas de definición
    DEFS.forEach((d, i) => {
      const k = spring(t - d.tIn, 2.4, 0.62);
      if (t < d.tIn) return;
      ctx.save();
      ctx.translate(540 + (1 - k) * 700, d.y);
      ctx.globalAlpha *= clamp((t - d.tIn) / 0.2);
      ctx.shadowColor = 'rgba(0,6,20,0.4)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      rr(ctx, -450, -112, 900, 224, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = goldGrad(ctx, -450, 0, -440, 0);
      rr(ctx, -450, -112, 12, 224, 6); ctx.fill();
      ctx.save();
      ctx.translate(-372, -6);
      ICONS.quote(ctx, 120);
      ctx.restore();
      ctx.font = '50px PF800';
      ctx.textBaseline = 'alphabetic';
      const tw = ctx.measureText(d.term).width;
      const mk = E.outCubic(prog(t, d.hl, 0.35));
      if (mk > 0) {
        ctx.fillStyle = rgba(CEA.goldBright, 0.55);
        rr(ctx, -300, -52, (tw + 20) * mk, 22, 11); ctx.fill();
      }
      ctx.fillStyle = CEA.navy;
      ctx.fillText(d.term, -292, -40);
      ctx.font = '22px M700';
      ctx.fillStyle = CEA.gold;
      ctx.letterSpacing = '4px';
      ctx.fillText('DEFINICIÓN', -292 + tw + 40, -44);
      ctx.letterSpacing = '0px';
      textBars(ctx, -292, -6, d.widths, { h: 14, gap: 34 });
      // cita ya colocada
      const land = T.cite[i] + 0.5;
      if (t >= land) {
        const b = 1 + 0.18 * Math.sin(Math.PI * clamp((t - land) / 0.25));
        ctx.save();
        ctx.translate(-292 + d.widths[2] + 20, 60 + 7);
        ctx.scale(b, b);
        pill(ctx, 0, 0, d.cite, { size: 23, font: 'M700', bg: goldBg, fg: CEA.navyDeep, align: 'left', h: 44 });
        ctx.restore();
      }
      ctx.restore();
    });
    // sello APA
    const ka = spring(t - T.apa, 2.6, 0.45);
    if (t > T.apa) {
      ctx.save();
      ctx.translate(948, 540);
      ctx.rotate(lerp(-0.7, -0.12, clamp((t - T.apa) / 0.4)));
      ctx.scale(ka, ka);
      ctx.shadowColor = 'rgba(0,6,20,0.45)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      ctx.beginPath(); ctx.arc(0, 0, 66, 0, TAU);
      ctx.fillStyle = goldGrad(ctx, -66, -66, 66, 66);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.setLineDash([6, 6]);
      ring(ctx, 0, 0, 54, CEA.navyDeep, 2.5);
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CEA.navyDeep;
      ctx.font = '36px M900';
      ctx.fillText('APA', 0, -8);
      ctx.font = '17px M700';
      ctx.fillText('7.ª edición', 0, 24);
      ctx.restore();
      sparkBurst(ctx, t, T.apa + 0.05, 948, 540, { n: 10, dist: 170, color: CEA.goldBright, seed: 51, size: 16, dur: 0.6 });
    }
    // fuentes confiables
    SOURCES.forEach(([label, icon], i) => {
      const [cx, w] = layout[i];
      const k = spring(t - T.src[i], 3, 0.5);
      if (t < T.src[i]) return;
      ctx.save();
      ctx.translate(cx, SRC_Y);
      ctx.scale(k, k);
      ctx.shadowColor = 'rgba(0,6,20,0.35)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      rr(ctx, -w / 2, -38, w, 76, 38);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.restore();
      iconBadge(ctx, icon, cx - w / 2 + 40 * k, SRC_Y, 27 * k, { scale: 1 });
      ctx.save();
      ctx.translate(cx, SRC_Y);
      ctx.scale(k, k);
      ctx.font = '26px M700';
      ctx.fillStyle = CEA.navy;
      ctx.textBaseline = 'middle';
      ctx.fillText(label, -w / 2 + 80, 2);
      ctx.restore();
      const ks = spring(t - T.trust - i * 0.1, 3.2, 0.45);
      if (t > T.trust + i * 0.1) {
        ctx.save();
        ctx.translate(cx + w / 2 - 12, SRC_Y - 36);
        ctx.scale(ks, ks);
        ICONS.shield(ctx, 50);
        ctx.restore();
      }
    });
    // citas que vuelan de las fuentes a las definiciones
    DEFS.forEach((d, i) => {
      const p = prog(t, T.cite[i], 0.5);
      if (p <= 0 || p >= 1) return;
      const [sx] = layout[d.src];
      const tx = 540 - 292 + d.widths[2] + 20, ty = d.y + 67;
      const e = E.inOutCubic(p);
      const x = lerp(sx - 80, tx, e);
      const y = lerp(SRC_Y, ty, e) - Math.sin(Math.PI * e) * 160;
      pill(ctx, x, y, d.cite, { size: 23, font: 'M700', bg: goldBg, fg: CEA.navyDeep, align: 'left', h: 44, scale: 1 + 0.15 * Math.sin(Math.PI * e) });
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 5 · cierre
  const PILE = [[470, 850, -0.22], [612, 878, 0.18], [538, 820, -0.05], [428, 930, 0.3], [660, 958, -0.26], [545, 900, 0.08]];
  const TEMPLE_COLS = [[270, 'ANTECEDENTES'], [540, 'TEORÍAS'], [810, 'CONCEPTOS']];

  function keycap(x, y, w, label) {
    rr(ctx, x, y, w, 46, 10);
    ctx.fillStyle = CEA.lineSoft;
    ctx.fill();
    ctx.strokeStyle = CEA.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = CEA.navy;
    ctx.font = '22px M800';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 24);
  }

  function temple(t) {
    const kBase = spring(t - T.base, 2.6, 0.6);
    if (t < T.base) return;
    // resplandor final
    const gl = clamp((t - T.glow) / 0.6);
    if (gl > 0) {
      ctx.save();
      ctx.translate(540, 860);
      const cg = ctx.createConicGradient(t * 0.25, 0, 0);
      for (let i = 0; i < 16; i++) {
        cg.addColorStop(i / 16, rgba(CEA.goldBright, 0.16 * gl));
        cg.addColorStop((i + 0.5) / 16, rgba(CEA.goldBright, 0));
      }
      cg.addColorStop(1, rgba(CEA.goldBright, 0.16 * gl));
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, 720, 0, TAU); ctx.fill();
      const rg = ctx.createRadialGradient(0, 0, 50, 0, 0, 600);
      rg.addColorStop(0, rgba(CEA.goldBright, 0.28 * gl));
      rg.addColorStop(1, rgba(CEA.goldBright, 0));
      ctx.fillStyle = rg;
      ctx.fillRect(-620, -620, 1240, 1240);
      ctx.restore();
    }
    // escalón + basamento «MARCO TEÓRICO»
    ctx.save();
    ctx.translate(0, (1 - kBase) * 80);
    ctx.globalAlpha *= clamp((t - T.base) / 0.2);
    rr(ctx, 70, 1176, 940, 24, 8);
    ctx.fillStyle = CEA.navyDeep;
    ctx.fill();
    ctx.shadowColor = 'rgba(0,6,20,0.45)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    rr(ctx, 90, 1090, 900, 88, 12);
    const bg = ctx.createLinearGradient(0, 1090, 0, 1178);
    bg.addColorStop(0, CEA.navyMid);
    bg.addColorStop(1, CEA.navy);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = goldGrad(ctx, 90, 0, 990, 0);
    ctx.stroke();
    ctx.font = '50px M900';
    ctx.letterSpacing = '7px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = goldGrad(ctx, 300, 0, 780, 0);
    ctx.fillText('MARCO TEÓRICO', 543, 1137);
    ctx.letterSpacing = '0px';
    ctx.restore();
    // columnas
    TEMPLE_COLS.forEach(([cx, label], i) => {
      const p = prog(t, T.cols[i], 0.42);
      if (p <= 0) return;
      const g = E.outBack(p, 1.3);
      const top = 1068 - 300 * g;
      ctx.save();
      // fuste
      rr(ctx, cx - 79, top, 158, 1068 - top, 6);
      const sg = ctx.createLinearGradient(cx - 79, 0, cx + 79, 0);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.7, '#E9EEF6');
      sg.addColorStop(1, '#C9D4E6');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.save();
      rr(ctx, cx - 79, top, 158, 1068 - top, 6);
      ctx.clip();
      ctx.strokeStyle = 'rgba(42,91,170,0.16)';
      ctx.lineWidth = 3;
      for (const fx of [-48, -16, 16, 48]) { ctx.beginPath(); ctx.moveTo(cx + fx, top); ctx.lineTo(cx + fx, 1068); ctx.stroke(); }
      ctx.restore();
      // capitel y base dorados
      ctx.fillStyle = goldGrad(ctx, cx - 100, 0, cx + 100, 0);
      rr(ctx, cx - 100, top - 24, 200, 26, 6); ctx.fill();
      rr(ctx, cx - 98, 1066, 196, 24, 6); ctx.fill();
      // rótulo vertical
      const la = clamp((p - 0.6) / 0.4);
      if (la > 0) {
        ctx.save();
        ctx.globalAlpha *= la;
        ctx.translate(cx, (top + 1068) / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.font = '27px M800';
        ctx.letterSpacing = '4px';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = CEA.navy;
        ctx.fillText(label, 2, 2);
        ctx.restore();
      }
      ctx.restore();
    });
    // techo: arquitrabe «TU INVESTIGACIÓN» + frontón con el isotipo
    const pr = prog(t, T.roof, 0.45);
    if (pr > 0) {
      const fall = pr < 1 ? -760 * (1 - E.inQuad(pr)) : -16 * Math.sin(Math.PI * clamp((t - T.roofHit) / 0.22));
      ctx.save();
      ctx.translate(0, fall);
      ctx.globalAlpha *= clamp(pr * 4);
      ctx.shadowColor = 'rgba(0,6,20,0.5)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 14;
      ctx.beginPath();
      ctx.moveTo(540, 536); ctx.lineTo(1000, 682); ctx.lineTo(80, 682); ctx.closePath();
      const pg = ctx.createLinearGradient(0, 536, 0, 682);
      pg.addColorStop(0, CEA.navyMid);
      pg.addColorStop(1, CEA.navy);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = goldGrad(ctx, 80, 0, 1000, 0);
      ctx.stroke();
      drawLogo(ctx, LOGO.isoNeg, 540, 628, 112);
      rr(ctx, 100, 680, 880, 66, 10);
      ctx.fillStyle = CEA.navy;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = '36px M800';
      ctx.letterSpacing = '6px';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('TU INVESTIGACIÓN', 543, 715);
      ctx.letterSpacing = '0px';
      ctx.restore();
    }
    burstRings(ctx, t, T.roofHit, 540, 700, { color: CEA.goldBright, n: 3, maxR: 560, lw: 8 });
    if (gl > 0) twinkles(ctx, t, [[150, 560, 18, 0], [930, 600, 22, 1.4], [120, 1010, 16, 2.2], [960, 1000, 20, 3.1], [540, 470, 24, 0.7]], CEA.goldBright, gl);
  }

  function sceneCierre(t) {
    if (t < T.recuerda - 0.1) return;
    // «¡Y RECUERDA!»
    const kr = spring(t - T.recuerda, 2.8, 0.45);
    const ro = E.inBack(prog(t, T.recOut, 0.3), 1.4);
    if (ro < 1) {
      ctx.save();
      ctx.translate(540, 420);
      ctx.rotate(lerp(-0.12, -0.03, kr));
      ctx.scale(kr * (1 - ro), kr * (1 - ro));
      ctx.font = '112px M900';
      ctx.letterSpacing = '2px';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = goldGrad(ctx, -380, -50, 380, 50);
      ctx.fillText('¡Y RECUERDA!', 0, 0);
      ctx.shadowColor = 'transparent';
      const ul = E.outCubic(prog(t, T.recuerda + 0.25, 0.4));
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, -300, 66, 600 * ul, 10, 5); ctx.fill();
      ctx.restore();
      sparkBurst(ctx, t, T.recuerda + 0.04, 540, 420, { n: 12, dist: 420, color: CEA.goldBright, seed: 61, size: 20, dur: 0.7 });
    }
    // pila de textos copiados
    if (t < T.pileOut + 1.0) {
      const fallOut = (i) => prog(t, T.pileOut + i * 0.04, 0.6);
      PILE.forEach(([x, y, r], i) => {
        const p = prog(t, T.pile[i], 0.38);
        if (p <= 0) return;
        const f = fallOut(i);
        const yy = lerp(y - 760, y, E.outBack(p, 0.9)) + 1700 * E.inQuad(f);
        const rr0 = r + (1 - p) * 0.6 + f * (i % 2 ? 1.4 : -1.4);
        paperSheet(ctx, x, yy, 340, 430, { rot: rr0, lines: 9, alpha: 1 });
        if (i === PILE.length - 1) {
          ctx.save();
          ctx.translate(x, yy);
          ctx.rotate(rr0);
          ctx.font = '30px M800';
          ctx.textAlign = 'center';
          ctx.fillStyle = CEA.red;
          ctx.fillText('COPIAR · PEGAR', 0, -110);
          keycap(-118, -60, 86, 'Ctrl');
          keycap(-20, -60, 50, 'C');
          keycap(48, -60, 70, 'V');
          textBars(ctx, -130, 30, [260, 230, 250, 170], { h: 12, gap: 28, color: '#E9C5C1' });
          ctx.restore();
        }
      });
      const xa = 1 - clamp((t - T.pileOut) / 0.3);
      stamp(ctx, 545, 890, 200, prog(t, T.xpile, 0.4), { kind: 'x', lw: 32, alpha: xa });
    }
    // lema
    headline(ctx, { text: 'Una base *científica*', x: 540, y: 448, size: 84, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.lema, stagger: 0.1, ls: 0 }, t);
    temple(t);
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  function globe(cx, cy, r) {
    ctx.save();
    ctx.strokeStyle = goldGrad(ctx, cx - r, cy, cx + r, cy);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.45, r, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
    for (const k of [-0.5, 0.5]) {
      const hw = r * Math.sqrt(1 - k * k);
      ctx.beginPath(); ctx.moveTo(cx - hw, cy + r * k); ctx.lineTo(cx + hw, cy + r * k); ctx.stroke();
    }
    ctx.restore();
  }

  function waBtn(cx, cy, k, t) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.font = '27px M700';
    const w1 = ctx.measureText('Escríbenos al WhatsApp').width;
    ctx.font = '66px M900';
    ctx.letterSpacing = '3px';
    const w2 = ctx.measureText('997 489 442').width;
    ctx.letterSpacing = '0px';
    const w = Math.round(146 + Math.max(w1, w2) + 66), h = 136;   // ancho según el contenido
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.shadowColor = 'rgba(1,37,93,0.35)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = CEA.navy;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = goldGrad(ctx, -w / 2, 0, w / 2, 0);
    ctx.stroke();
    // brillo que recorre el botón
    const gp = ((t - T.wa - 0.4) % 2.4) / 0.9;
    if (gp > 0 && gp < 1) {
      ctx.save();
      rr(ctx, -w / 2, -h / 2, w, h, h / 2);
      ctx.clip();
      const gx = -w / 2 - 120 + (w + 240) * gp;
      const g = ctx.createLinearGradient(gx - 90, 0, gx + 90, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(-w / 2 + 72, 0, 48, 0, TAU);
    ctx.fillStyle = '#25D366';
    ctx.fill();
    icon(ctx, 'chat', -w / 2 + 72, 3, 50, '#FFFFFF');
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '27px M700';
    ctx.fillStyle = CEA.goldBright;
    ctx.fillText('Escríbenos al WhatsApp', -w / 2 + 148, -30);
    ctx.font = '66px M900';
    ctx.letterSpacing = '3px';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('997 489 442', -w / 2 + 144, 24);
    ctx.restore();
  }

  function webPill(cx, cy, k) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.font = '38px M800';
    const label = 'grupoceaperu.com';
    const w = ctx.measureText(label).width + 128, h = 84;
    ctx.shadowColor = 'rgba(1,37,93,0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3;
    ctx.strokeStyle = CEA.navy;
    ctx.stroke();
    globe(-w / 2 + 54, 0, 22);
    ctx.fillStyle = CEA.navy;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -w / 2 + 92, 3);
    ctx.restore();
  }

  function endCard(t) {
    bgPaper(ctx, t);
    const img = LOGO.full;
    const lw = 560;
    const lh = (lw * img.height) / img.width;
    const lx = 540 - lw / 2, ly = 470 - lh / 2;
    const band = ([a, b], p, mode) => {
      if (p <= 0) return;
      const sy = a * img.height, sh = (b - a) * img.height;
      const dy = ly + a * lh, dh = (b - a) * lh;
      ctx.save();
      if (mode === 'pop') {
        const cy = dy + dh / 2;
        ctx.translate(540, cy);
        ctx.scale(lerp(0.6, 1, p), lerp(0.6, 1, p));
        ctx.translate(-540, -cy);
        ctx.globalAlpha *= clamp(p * 2);
      } else if (mode === 'wipe') {
        ctx.beginPath(); ctx.rect(lx - 10, dy - 10, (lw + 20) * clamp(p), dh + 20); ctx.clip();
      } else if (mode === 'grow') {
        ctx.beginPath(); ctx.rect(540 - (lw / 2 + 10) * clamp(p), dy - 10, (lw + 20) * clamp(p), dh + 20); ctx.clip();
      } else {
        ctx.globalAlpha *= clamp(p);
        ctx.translate(0, (1 - clamp(p)) * 18);
      }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, sy, img.width, sh, lx, dy, lw, dh);
      ctx.restore();
    };
    band(LOGO.bands.iso, spring(t - T.logo, 2.6, 0.55), 'pop');
    band(LOGO.bands.word, E.outCubic(prog(t, T.logo + 0.3, 0.5)), 'wipe');
    band(LOGO.bands.rule, E.outCubic(prog(t, T.logo + 0.55, 0.45)), 'grow');
    band(LOGO.bands.tag, E.outCubic(prog(t, T.logo + 0.72, 0.5)), 'fade');
    sparkBurst(ctx, t, T.marca, 540, ly + lh * 0.32, { n: 14, dist: 380, color: CEA.gold, seed: 71, size: 22, dur: 0.9 });
    burstRings(ctx, t, T.marca, 540, ly + lh * 0.32, { color: CEA.goldLight, n: 2, maxR: 400, lw: 6 });
    headline(ctx, { text: 'Tu tesis, *paso a paso.*', x: 540, y: 842, size: 80, font: 'PF800', color: CEA.navy, hl: CEA.gold, tIn: T.slogan, stagger: 0.12, ls: 0 }, t);
    waBtn(540, 985, t > T.wa ? spring(t - T.wa, 3, 0.5) : 0, t);
    webPill(540, 1118, t > T.web ? spring(t - T.web, 3, 0.5) : 0);
  }

  // ------------------------------------------------------------ búho
  // Expresión del búho a lo largo del video (cambia de vez en cuando, siguiendo la locución)
  const BUHO_KEYS = [
    [-1, 'curioso'],                       // ¿Estás elaborando tu tesis…?
    [M1.aqui - 0.05, 'feliz'],             // ¡Aquí te explicamos…!
    [M1.paso - 0.05, 'guino'],             // paso a paso
    [M2.primero + 0.1, 'feliz'],
    [M2.tema - 0.15, 'sorprendido'],       // las fichas se ordenan solas
    [M2.investigo + 0.5, 'feliz'],
    [M3.no_copiar, 'serio'],               // no se trata de copiar…
    [M3.sino - 0.02, 'pensativo'],         // …sino de comprenderla
    [M3.relacionarla - 0.05, 'emocionado'],
    [M4.tercero, 'feliz'],
    [M5.recuerda - 0.05, 'sorprendido'],   // ¡Y recuerda!
    [M5.no_es - 0.05, 'serio'],            // no es una colección de textos copiados
    [M5.sino, 'feliz'],
    [T.roofHit, 'emocionado'],             // el templo queda completo
    [M6.sigue - 0.1, 'feliz'],
    [M6.tesis - 0.2, 'guino'],
  ];
  const SPARKS = [M1.paso - 0.05, M3.relacionarla - 0.05, T.roofHit, M6.tesis - 0.2];
  const OWL = { x: 540, y: 1716, w: 470 };

  function bubble(t) {
    if (t < T.bubble) return;
    const k = spring(t - T.bubble, 3, 0.5);
    ctx.save();
    ctx.translate(850, 1318);
    ctx.rotate(0.03 * Math.sin(t * 2));
    ctx.scale(k, k);
    const w = 330, h = 108, r = 40;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -h / 2);
    ctx.arcTo(w / 2, -h / 2, w / 2, h / 2, r);
    ctx.arcTo(w / 2, h / 2, -w / 2, h / 2, r);
    ctx.lineTo(-w / 2 + 96, h / 2);
    ctx.lineTo(-w / 2 + 6, h / 2 + 62);       // cola hacia el búho
    ctx.lineTo(-w / 2 + 52, h / 2);
    ctx.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r);
    ctx.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r);
    ctx.closePath();
    ctx.shadowColor = 'rgba(0,6,20,0.3)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = goldGrad(ctx, -w / 2, 0, w / 2, 0);
    ctx.stroke();
    ctx.font = '46px M800';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = CEA.navy;
    ctx.fillText('¡Síguenos!', 0, 3);
    ctx.restore();
  }

  function drawOwl(t) {
    const enter = spring(t + 0.45, 2.4, 0.6);
    const onEnd = t > T.end + 0.3;
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, talk: talkAt(t), enter, glow: onEnd ? 0.4 : 1, shadow: onEnd ? 0.6 : 1 });
    for (const tk of SPARKS) {
      sparkBurst(ctx, t, tk, OWL.x, OWL.y - 260, { n: 9, dist: 300, color: tk > T.end ? CEA.gold : CEA.goldBright, seed: Math.round(tk * 10), size: 18, dur: 0.65 });
    }
    bubble(t);
  }

  // ------------------------------------------------------------ fotograma
  function renderFrame(c, t) {
    ctx = c;
    const reveal = E.inOutCubic(prog(t, T.end, 0.62));
    if (reveal < 1) {
      bgNavy(ctx, t);
      brandBug(ctx, t, { alpha: clamp((t - 0.4) / 0.4) });
      const k = [shake(t, T.xcopy + 0.1, 12, 0.35), shake(t, T.xpile + 0.1, 14, 0.4), shake(t, T.roofHit, 18, 0.45)];
      ctx.save();
      ctx.translate(k[0][0] + k[1][0] + k[2][0], k[0][1] + k[1][1] + k[2][1]);
      sceneHook(t);
      sceneAntecedentes(t);
      sceneBases(t);
      sceneConceptos(t);
      sceneCierre(t);
      ctx.restore();
      stepHeader(ctx, t, { n: 1, title: 'Busca antecedentes', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, title: 'Bases teóricas', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, title: 'Conceptos clave', tIn: T.h3, tOut: T.out4 });
      if (reveal > 0) circleReveal(ctx, reveal, 540, 860, () => endCard(t), { band: 28, bandColor: CEA.gold, maxR: 2250 });
    } else {
      endCard(t);
    }
    drawOwl(t);
  }

  // ------------------------------------------------------------ efectos de sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(0.02, 'paper', { gain: 0.6 });
  cue(T.title0, 'typing', { dur: T.title1 - T.title0, gain: 0.45 });
  T.q.forEach((tq, i) => cue(tq, 'pop', { pitch: 0.95 + i * 0.07, gain: 0.42, pan: QS[i][0] < 540 ? -0.4 : 0.4 }));
  cue(T.marco, 'swoosh_up', { gain: 0.4 });
  cue(T.morph, 'shimmer', { gain: 0.7 });
  T.m.forEach((tm, i) => cue(tm + 0.1, 'pop', { pitch: 1.3 + i * 0.05, gain: 0.3, pan: QS[i][0] < 540 ? -0.4 : 0.4 }));
  cue(T.paso, 'pop_big', { gain: 0.6 });
  cue(T.out1, 'whoosh', { dur: 0.5, gain: 0.7 });
  cue(T.h1, 'step', { gain: 0.6 });
  cue(T.search, 'swipe', { gain: 0.5 });
  cue(T.type0, 'typing', { dur: T.type1 - T.type0, gain: 0.4 });
  CARDS.forEach((c) => cue(c.tIn, 'swipe', { gain: 0.4, pan: c.from[0] < 540 ? -0.5 : c.from[0] > 540 ? 0.5 : 0 }));
  cue(T.sort, 'scan', { dur: 0.75, gain: 0.45 });
  T.col.forEach((tc) => cue(tc, 'success_small', { gain: 0.5 }));
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  cue(T.v, 'pop', { gain: 0.5, pan: -0.4 });
  cue(T.v + 0.15, 'pop', { pitch: 1.1, gain: 0.5, pan: 0.4 });
  cue(T.theory, 'pop_big', { gain: 0.5 });
  cue(T.model, 'pop_big', { pitch: 1.1, gain: 0.5 });
  T.arrows.forEach((ta) => cue(ta, 'swoosh_up', { gain: 0.25 }));
  cue(T.vars, 'shimmer', { gain: 0.4 });
  cue(T.copy, 'paper', { gain: 0.6 });
  cue(T.xcopy, 'impact', { gain: 0.6 });
  cue(T.copyOut, 'whoosh', { dur: 0.35, gain: 0.4 });
  cue(T.bulb, 'shimmer', { gain: 0.65 });
  cue(T.bulb + 0.12, 'pop', { pitch: 1.2, gain: 0.45, pan: -0.4 });
  cue(T.rel, 'pop', { pitch: 1.3, gain: 0.45, pan: 0.4 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  cue(T.defA, 'swipe', { gain: 0.5 });
  cue(T.defB, 'swipe', { gain: 0.5 });
  cue(T.hl, 'scribble', { dur: 0.4, gain: 0.3 });
  T.src.forEach((ts, i) => cue(ts, 'pop', { pitch: 1 + i * 0.1, gain: 0.4 }));
  cue(T.trust, 'success_small', { gain: 0.5 });
  T.cite.forEach((tc) => cue(tc + 0.5, 'blip', { gain: 0.5 }));
  cue(T.apa, 'pop_big', { gain: 0.55 });
  cue(T.apa + 0.08, 'success', { gain: 0.4 });
  cue(T.out4, 'whoosh', { dur: 0.5, gain: 0.65 });
  cue(T.recuerda, 'pop_big', { gain: 0.65 });
  T.pile.forEach((tp, i) => cue(tp + 0.3, 'paper', { gain: 0.42, pan: PILE[i][0] < 540 ? -0.3 : 0.3 }));
  cue(T.xpile, 'impact', { gain: 0.65 });
  cue(T.pileOut, 'whoosh', { dur: 0.45, gain: 0.5 });
  cue(T.base + 0.1, 'impact', { gain: 0.4 });
  T.cols.forEach((tc, i) => cue(tc + 0.15, 'pop', { pitch: 0.9 + i * 0.12, gain: 0.45 }));
  cue(T.roofHit, 'impact', { gain: 0.75 });
  cue(T.glow, 'shimmer', { gain: 0.6 });
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.bubble, 'pop', { pitch: 1.2, gain: 0.5 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_marco-teorico_44s_9x16.mp4' };
}
