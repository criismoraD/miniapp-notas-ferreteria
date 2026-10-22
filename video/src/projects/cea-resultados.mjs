// GROUP CEA · Video 4 «¿Cómo analizar los resultados de tu tesis?» (1080 × 1920, ≈ 44 s).
// Acompaña el búho de GROUP CEA, que ahora mueve el pico al hablar (parches de boca, ver buho.mjs) y se
// balancea muy suave. Escenas, sincronizadas con la locución (estilo: hojas de cálculo, gráficos, datos
// resaltados y objetivos conectados):
//  1) Gancho: tarjeta «Capítulo 4 · RESULTADOS»; los datos salen desordenados (números, «Mucho», «44»…),
//     se agitan con «no sabes» y vuelan a sus celdas: se arma una hoja de cálculo · 1 Organiza · 2 Selecciona
//     · 3 Interpreta.
//  2) Paso 1 · Organiza los datos: la misma hoja se revisa (barrido); la celda vacía se completa, el «44»
//     fuera de escala se corrige, las filas se ordenan por ID y la encuesta se codifica (Mucho → 5 … Nada → 1);
//     marcas ✓ Completos · Bien registrados · Organizados · Codificados → «Listo para analizar».
//  3) Paso 2 · Selecciona el análisis: objetivos, diseño y variables forman una ruta hacia un rombo de
//     decisión que lleva a «Estadística descriptiva» (histograma) y a «Pruebas inferenciales» (campana).
//  4) Paso 3 · Interpreta los resultados: un gráfico (68 % nivel alto) se conecta con el objetivo y luego con
//     una conclusión; los valores sueltos («68 %», «p = 0,032») llevan «?» hasta que se interpretan; la
//     conclusión exagerada («todos los estudiantes del país…») se tacha: tus datos no la sostienen.
//  5) Cierre: «Analizar no es solo calcular, sino comprender»: calculadora → lupa que revela un foco.
//  6) Logo GROUP CEA + «De los datos a las conclusiones.» + WhatsApp 997 489 442 + grupoceaperu.com;
//     el búho, con birrete, dice «¡Síguenos!».
import { clamp, E, lerp, prog, spring, popInOut, rgba, rng, noise, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, burstRings, circleReveal } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, registerCeaFonts, loadCeaLogos, bgNavy, brandBug, stepHeader, goldGrad } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { endCard as drawEndCard, owlBubble } from '../lib/cea/cierre.mjs';
import { ICONS, iconBadge, curve, pointOn, arrow, paperSheet, pill, stamp, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const GREEN = '#2FA866';
const AMBER = '#B8741A';
const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_organiza'), S3 = seg('s3_selecciona');
  const S4 = seg('s4_interpreta'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);   // balanceo suave y pico que habla

  // ------------------------------------------------------------ tiempos
  const T = {};
  // 1 · gancho
  T.cardIn = -0.3;
  T.title0 = 0.25;                      // se escribe «RESULTADOS»
  T.title1 = 0.85;
  T.mess = M1.datos - 0.3;              // estallan los datos desordenados
  T.warn = M1.no;                       // música: tensión («no sabes…»)
  T.qm = M1.sabes;                      // dudas y más desorden
  T.grid = M1.resultados - 0.32;        // aparece la hoja de cálculo
  T.assemble = M1.resultados - 0.12;    // los datos vuelan a sus celdas
  T.steps = M1.presta - 0.08;           // 1 · 2 · 3
  T.out1 = S2.speechStart - 0.45;
  // 2 · organiza los datos
  T.h1 = S2.speechStart - 0.15;
  T.step1 = T.h1;
  T.scan = M2.revisa;                   // barrido de revisión
  T.fill = M2.completos;                // celda vacía → completa
  T.fix = M2.bien + 0.05;               // «44» → 4
  T.sort = M2.organizados - 0.05;       // filas por ID
  T.survey = M2.si - 0.05;              // tarjeta de la encuesta
  T.map = M2.verifica;                  // códigos de la escala
  T.code = M2.respuestas - 0.25;        // P3 pasa de palabras a números
  T.ready = M2.antes - 0.05;            // «Listo para analizar»
  T.out2 = S3.speechStart - 0.42;
  // 3 · selecciona el análisis
  T.h2 = S3.speechStart - 0.25;
  T.dest = M3.selecciona;               // destinos (atenuados)
  T.k = [M3.objetivos - 0.05, M3.diseno - 0.05, M3.caracteristicas];
  T.fork = M3.puedes - 0.1;
  T.goL = M3.estadisticas - 0.1;
  T.litL = M3.descriptivas;
  T.goR = M3.pruebas - 0.15;
  T.litR = M3.inferenciales;
  T.out3 = S4.speechStart - 0.3;
  // 4 · interpreta los resultados
  T.h3 = S4.speechStart - 0.12;
  T.chart = M4.explica - 0.1;
  T.hlBar = M4.resultados;
  T.obj = M4.responden - 0.1;
  T.objHit = M4.objetivos;
  T.raw = [M4.porcentajes - 0.1, M4.valores - 0.1, M4.valores + 0.28];
  T.interp = M4.interpretalos;
  T.ok = M4.correctamente;
  T.concl = M4.correctamente + 0.4;
  T.bad = M4.evita - 0.05;
  T.badX = M4.permiten;
  T.badTag = M4.sostener;
  T.out4 = S5.speechStart - 0.3;
  // 5 · cierre del contenido
  T.s5 = S5.speechStart;
  T.l1 = M5.analizar - 0.05;
  T.calc = M5.solo - 0.1;
  T.l2 = M5.sino - 0.05;
  T.lens = M5.comprender - 0.05;
  T.reveal = M5.datos;
  T.bulb = M5.revelan;
  T.recuerda = S5.speechStart - 0.15;   // música: quiebre
  T.build = M5.sino - 0.4;              // música: subida
  // 6 · marca
  T.end = S6.speechStart - 0.42;
  T.logo = T.end + 0.3;
  T.marca = T.logo + 0.05;
  T.slogan = T.logo + 0.7;
  T.follow = M6.sigue - 0.05;
  T.wa = T.slogan + 0.55;
  T.web = T.wa + 0.35;
  T.final = END - 1.35;
  T.morph = T.step1;

  let ctx = null;

  // ------------------------------------------------------------ utilidades
  function card(x, y, w, h, { r = 26, fill = '#FFFFFF', stroke = null, lw = 3, shadow = 0.3, dash = null } = {}) {
    ctx.save();
    if (shadow) {
      ctx.shadowColor = `rgba(0,6,20,${shadow})`;
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
    }
    rr(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.fillStyle = typeof fill === 'function' ? fill(x - w / 2, x + w / 2) : fill;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (stroke) {
      if (dash) ctx.setLineDash(dash);
      ctx.strokeStyle = typeof stroke === 'function' ? stroke(x - w / 2, x + w / 2) : stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function text(str, x, y, { size = 30, font = 'M700', color = CEA.navy, align = 'center', base = 'alphabetic', ls = 0 } = {}) {
    ctx.save();
    ctx.font = `${size}px ${font}`;
    ctx.letterSpacing = `${ls}px`;
    ctx.textAlign = align;
    ctx.textBaseline = base;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function textW(str, size, font = 'M700', ls = 0) {
    ctx.save();
    ctx.font = `${size}px ${font}`;
    ctx.letterSpacing = `${ls}px`;
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  }

  /** Insignia con visto que se dibuja (p 0..1). */
  function checkBadge(x, y, r, p, color = GREEN) {
    if (p <= 0) return;
    const k = spring(p * 0.6, 3, 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    checkStroke(ctx, 0, 0, r * 1.15, clamp(p * 1.6 - 0.2), '#FFFFFF', r * 0.26);
    ctx.restore();
  }

  /** Punto dorado luminoso. */
  function glowDot(x, y, r = 9, a = 1) {
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, a);
    ctx.shadowColor = CEA.goldBright;
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = '#FFE7A3';
    ctx.fill();
    ctx.restore();
  }

  /** Salida de escena: se desliza a la izquierda y se desvanece (dentro de un save/restore). */
  function sceneOut(t, tOut) {
    const p = E.inCubic(prog(t, tOut, 0.45));
    ctx.translate(-p * 260, 0);
    ctx.globalAlpha *= 1 - p;
    return p;
  }

  /** Escala con resorte alrededor de (x, y): devuelve false si aún no aparece. */
  function popAt(x, y, k, from = 0.5) {
    if (k <= 0.001) return false;
    ctx.translate(x, y);
    const s = lerp(from, 1, k);
    ctx.scale(s, s);
    ctx.translate(-x, -y);
    ctx.globalAlpha *= clamp(k * 2.5);
    return true;
  }

  // ------------------------------------------------------------ hoja de cálculo (escenas 1 y 2)
  const TB = { x: 118, y: 486, w: 844 };
  const TITLE_H = 46, LET_H = 30, HEAD_H = 44, ROW_H = 46, NUM_W = 44;
  TB.h = TITLE_H + LET_H + HEAD_H + 6 * ROW_H;
  const COLS = [
    { h: 'ID', w: 96 }, { h: 'Edad', w: 124 }, { h: 'Sexo', w: 124 },
    { h: 'P1', w: 130 }, { h: 'P2', w: 130 }, { h: 'P3', w: 196 },
  ];
  {
    let x = TB.x + NUM_W;
    for (const c of COLS) { c.x0 = x; c.cx = x + c.w / 2; x += c.w; }
  }
  const Y_LET = TB.y + TITLE_H;
  const Y_HEAD = Y_LET + LET_H;
  const rowTop = (i) => Y_HEAD + HEAD_H + i * ROW_H;
  const rowMid = (i) => rowTop(i) + ROW_H / 2;
  const ROWS = [
    { id: 1, v: ['1', '21', 'F', '4', '5', 'Bastante'], c3: '4' },
    { id: 2, v: ['2', '19', 'M', '3', '3', 'Poco'], c3: '2' },
    { id: 3, v: ['3', '23', 'F', '5', '4', 'Mucho'], c3: '5' },
    { id: 4, v: ['4', '20', 'M', '2', '', 'Regular'], c3: '3' },   // P2 vacía → 3
    { id: 5, v: ['5', '22', 'F', '44', '4', 'Mucho'], c3: '5' },   // P1 mal registrada (escala 1–5) → 4
    { id: 6, v: ['6', '24', 'M', '5', '5', 'Bastante'], c3: '4' },
  ];
  const ORDER0 = [3, 1, 5, 2, 6, 4];                   // orden desordenado (fila → ID)
  const detectAt = (id) => T.scan + ORDER0.indexOf(id) * 0.16;
  const rowY = (id, t) => {
    const i0 = ORDER0.indexOf(id), i1 = id - 1;
    const p = E.inOutCubic(prog(t, T.sort + i1 * 0.05, 0.6));
    return { y: lerp(rowMid(i0), rowMid(i1), p), lift: i0 !== i1 ? Math.sin(Math.PI * p) : 0 };
  };
  const codeAt = (id) => T.code + (id - 1) * 0.07;

  // fragmentos desordenados del gancho (encabezados + celdas)
  const FRAG = [];
  {
    const r = rng(404);
    COLS.forEach((c, j) => FRAG.push({ txt: c.h, head: true, col: j, id: 0 }));
    ROWS.forEach((row) => row.v.forEach((v, j) => { if (v !== '') FRAG.push({ txt: v, col: j, id: row.id }); }));
    FRAG.forEach((f, k) => {
      f.mx = 120 + r() * 840;
      f.my = 560 + r() * 580;
      f.rot = (r() - 0.5) * 1.1;
      f.t0 = T.mess + r() * 0.55;
      f.seed = r() * 10;
      f.land = T.assemble + k * 0.027;
      f.tx = COLS[f.col].cx;
      f.ty = f.head ? Y_HEAD + HEAD_H / 2 : rowMid(ORDER0.indexOf(f.id));
    });
  }
  const landOf = new Map(FRAG.map((f) => [`${f.id}:${f.col}`, f.land]));

  function fragDraw(f, t) {
    if (t < f.t0 || t >= f.land) return;
    const burst = E.outCubic(prog(t, f.t0, 0.55));
    const chaos = 1 + 1.3 * clamp((t - T.qm) / 0.4) * (1 - clamp((t - T.grid) / 0.4));
    const jx = (Math.sin(t * 1.7 + f.seed) * 9 + noise(t * 0.9, f.seed) * 8) * chaos;
    const jy = (Math.cos(t * 1.3 + f.seed * 1.3) * 7 + noise(t * 0.8, f.seed + 3) * 8) * chaos;
    let x = lerp(540, f.mx, burst) + jx;
    let y = lerp(330, f.my, burst) + jy;
    let rot = f.rot * burst + Math.sin(t * 2 + f.seed) * 0.05 * chaos;
    const fp = E.inOutCubic(prog(t, f.land - 0.42, 0.42));
    x = lerp(x, f.tx, fp);
    y = lerp(y, f.ty, fp) - Math.sin(Math.PI * fp) * 40;
    rot = lerp(rot, 0, fp);
    const size = f.head ? 22 : 24;
    const font = f.head ? 'M800' : 'M700';
    const tw = textW(f.txt, size, font);
    const bgA = 1 - fp;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const s = lerp(0.3, 1, burst);
    ctx.scale(s, s);
    if (bgA > 0.01) {
      ctx.save();
      ctx.globalAlpha *= bgA;
      ctx.shadowColor = 'rgba(0,6,20,0.35)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      rr(ctx, -tw / 2 - 14, -21, tw + 28, 42, 12);
      ctx.fillStyle = f.head ? CEA.navyMid : '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
    const col = f.head ? '#FFFFFF' : f.txt === '44' ? CEA.red : f.col === 5 ? AMBER : CEA.navy;
    text(f.txt, 0, 9, { size, font, color: fp > 0.6 && f.head ? '#FFFFFF' : col });
    ctx.restore();
  }

  function tableDraw(t) {
    if (t < T.grid) return;
    const k = E.outCubic(prog(t, T.grid, 0.45));
    const { x, y, w, h } = TB;
    ctx.save();
    ctx.globalAlpha *= k;
    card(x + w / 2, y + h / 2, w, h, { r: 22, shadow: 0.45 });
    ctx.save();
    rr(ctx, x, y, w, h, 22);
    ctx.clip();
    ctx.fillStyle = CEA.lineSoft;
    ctx.fillRect(x, y, w, TITLE_H);
    ctx.fillStyle = '#EEF2F8';
    ctx.fillRect(x, Y_LET, w, LET_H);
    ctx.fillRect(x, Y_LET, NUM_W, h - TITLE_H);
    ctx.fillStyle = CEA.navy;
    ctx.fillRect(x + NUM_W, Y_HEAD, w - NUM_W, HEAD_H);
    // cuadrícula que se dibuja de izquierda a derecha
    ctx.beginPath();
    ctx.rect(x, y, w * k, h);
    ctx.clip();
    ctx.strokeStyle = CEA.line;
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(x, rowTop(i)); ctx.lineTo(x + w, rowTop(i)); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x, Y_HEAD); ctx.lineTo(x + w, Y_HEAD); ctx.stroke();
    for (const c of COLS) { ctx.beginPath(); ctx.moveTo(c.x0, Y_LET); ctx.lineTo(c.x0, y + h); ctx.stroke(); }
    ctx.restore();
    // barra de título
    [CEA.red, CEA.goldLight, GREEN].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(x + 26 + i * 22, y + TITLE_H / 2, 7, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
    });
    text('respuestas_encuesta.xlsx', x + 104, y + 31, { size: 21, font: 'M700', color: CEA.navy, align: 'left' });
    // letras de columna y números de fila
    COLS.forEach((c, j) => text('ABCDEF'[j], c.cx, Y_LET + 21, { size: 16, font: 'M700', color: CEA.muted }));
    for (let i = 0; i < 7; i++) text(String(i + 1), x + NUM_W / 2, (i === 0 ? Y_HEAD + HEAD_H / 2 : rowMid(i - 1)) + 6, { size: 16, font: 'M600', color: CEA.muted });
    // encabezados
    const sortP = spring(t - T.sort + 0.3, 3, 0.5);
    COLS.forEach((c, j) => {
      if (t < (landOf.get(`0:${j}`) ?? 0)) return;
      const dx = j === 0 && sortP > 0.01 ? -10 * clamp(sortP) : 0;
      text(c.h, c.cx + dx, Y_HEAD + 30, { size: 22, font: 'M800', color: '#FFFFFF' });
      if (j === 0 && sortP > 0.01) {
        ctx.save();
        ctx.translate(c.cx + 22, Y_HEAD + HEAD_H / 2);
        ctx.scale(sortP, sortP);
        ctx.fillStyle = CEA.goldBright;
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(8, 5); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    });
    ctx.restore();
    // barrido de revisión
    const sp = prog(t, T.scan, 1.0);
    if (sp > 0 && sp < 1) {
      const by = lerp(rowMid(0), rowMid(5), E.inOutQuad(sp));
      const a = Math.sin(Math.PI * sp);
      ctx.save();
      ctx.globalAlpha *= 0.9 * Math.min(1, a * 3);
      ctx.fillStyle = 'rgba(241,203,110,0.28)';
      ctx.fillRect(x + NUM_W, by - ROW_H / 2, w - NUM_W, ROW_H);
      ctx.strokeStyle = CEA.goldLight;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + NUM_W, by - ROW_H / 2, w - NUM_W, ROW_H);
      ctx.restore();
      iconBadge(ctx, 'search', x + w + 30, by, 30, { alpha: Math.min(1, a * 3) });
    }
    // filas
    for (const row of ROWS) {
      const { y: ry, lift } = rowY(row.id, t);
      if (lift > 0.01) {
        ctx.save();
        ctx.globalAlpha *= 0.9 * lift;
        ctx.shadowColor = 'rgba(0,6,20,0.25)';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + NUM_W + 2, ry - ROW_H / 2 + 2, w - NUM_W - 4, ROW_H - 4);
        ctx.restore();
      }
      row.v.forEach((v, j) => {
        const c = COLS[j];
        const landed = t >= (landOf.get(`${row.id}:${j}`) ?? T.grid + 0.6);
        // celda vacía → completa
        if (row.id === 4 && j === 4) {
          const det = t > detectAt(4);
          if (t < T.fill) {
            if (det && t > T.grid) {
              const a = clamp((t - detectAt(4)) / 0.2);
              ctx.save();
              ctx.globalAlpha *= a;
              ctx.fillStyle = 'rgba(214,69,58,0.14)';
              ctx.fillRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6);
              ctx.strokeStyle = CEA.red;
              ctx.lineWidth = 3;
              ctx.strokeRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6);
              text('vacía', c.cx, ry + 7, { size: 17, font: 'M700', color: CEA.red });
              ctx.restore();
            }
          } else {
            const g = 1 - clamp((t - T.fill - 0.3) / 0.8);
            if (g > 0) { ctx.fillStyle = `rgba(47,168,102,${0.22 * g})`; ctx.fillRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6); }
            const kk = spring(t - T.fill, 3.2, 0.45);
            ctx.save();
            ctx.translate(c.cx, ry);
            ctx.scale(kk, kk);
            text('3', 0, 9, { size: 24, font: 'M800', color: GREEN });
            ctx.restore();
          }
          return;
        }
        if (!landed && t < T.out1) return;
        // valor fuera de escala → corregido
        if (row.id === 5 && j === 3) {
          const det = t > detectAt(5);
          const fp = clamp((t - T.fix) / 0.25);
          if (det && fp < 1) {
            ctx.save();
            ctx.globalAlpha *= clamp((t - detectAt(5)) / 0.2) * (1 - fp);
            ctx.fillStyle = 'rgba(214,69,58,0.14)';
            ctx.fillRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6);
            ctx.strokeStyle = CEA.red;
            ctx.lineWidth = 3;
            ctx.strokeRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6);
            ctx.restore();
          }
          if (fp < 1) text('44', c.cx, ry + 9, { size: 24, font: 'M800', color: rgba(CEA.red, 1 - fp) });
          if (fp > 0) {
            const g = 1 - clamp((t - T.fix - 0.3) / 0.8);
            if (g > 0) { ctx.fillStyle = `rgba(47,168,102,${0.22 * g})`; ctx.fillRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6); }
            text('4', c.cx, ry + 9, { size: 24, font: 'M800', color: rgba(fp >= 1 && g <= 0 ? CEA.navy : GREEN, fp) });
          }
          return;
        }
        // P3: palabras de la escala → códigos
        if (j === 5) {
          const tc = codeAt(row.id);
          const cp = clamp((t - tc) / 0.3);
          if (t > T.survey) {
            const a = clamp((t - T.survey) / 0.3) * (1 - clamp((t - tc - 0.5) / 0.6));
            if (a > 0) { ctx.fillStyle = `rgba(241,203,110,${0.25 * a})`; ctx.fillRect(c.x0 + 3, ry - ROW_H / 2 + 3, c.w - 6, ROW_H - 6); }
          }
          if (cp < 1) {
            ctx.save();
            ctx.translate(c.cx, ry);
            ctx.scale(1 - cp * 0.6, 1 - cp * 0.6);
            text(v, 0, 8, { size: 21, font: 'M700', color: rgba(AMBER, 1 - cp) });
            ctx.restore();
          }
          if (cp > 0) {
            const kk = spring(t - tc - 0.08, 3.2, 0.45);
            ctx.save();
            ctx.translate(c.cx, ry);
            ctx.scale(kk, kk);
            text(row.c3, 0, 9, { size: 24, font: 'M800', color: CEA.gold });
            ctx.restore();
          }
          return;
        }
        text(v, c.cx, ry + 9, { size: 24, font: j === 0 ? 'M600' : 'M700', color: j === 0 ? CEA.muted : CEA.navy });
      });
    }
  }

  // ------------------------------------------------------------ 1 · gancho
  const QM = [[150, 1120, 70, -0.2], [930, 1110, 64, 0.22], [110, 600, 56, 0.16], [975, 590, 60, -0.18]];
  const STEPS = ['Organiza', 'Selecciona', 'Interpreta'];

  function chapterCard(t) {
    const pin = spring(t - T.cardIn, 2.3, 0.62);
    const pOut = E.inCubic(prog(t, T.out1, 0.3));
    if (pOut >= 1) return;
    const a = clamp((t - T.cardIn) / 0.2) * (1 - pOut);
    const sc = lerp(0.6, 1, pin);
    const y = 330 + (1 - pin) * 60 - pOut * 30;
    paperSheet(ctx, 540, y, 540, 200, { rot: -0.015 + Math.sin(t * 0.9) * 0.004, scale: sc, alpha: a, fold: true });
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(540, y);
    ctx.scale(sc, sc);
    const ca = clamp((t - T.title0 + 0.15) / 0.3);
    text('CAPÍTULO 4', 0, -40, { size: 24, font: 'M700', color: rgba(CEA.muted, ca), ls: 8 });
    const TITLE = 'RESULTADOS';
    const tw = textW(TITLE, 60, 'M900', 1);
    const n = Math.round(TITLE.length * clamp((t - T.title0) / (T.title1 - T.title0)));
    const part = TITLE.slice(0, n);
    ctx.save();
    ctx.font = '60px M900';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'left';
    ctx.fillStyle = CEA.navy;
    ctx.fillText(part, -tw / 2, 34);
    if (t > T.title0 - 0.2 && t < T.mess + 0.3 && Math.floor(t * 3.4) % 2 === 0) {
      ctx.fillStyle = CEA.gold;
      ctx.fillRect(-tw / 2 + ctx.measureText(part).width + 6, -14, 6, 54);
    }
    ctx.restore();
    const ul = E.outCubic(prog(t, T.title1 + 0.02, 0.4));
    if (ul > 0) {
      ctx.fillStyle = goldBg(ctx, -tw / 2, tw / 2);
      rr(ctx, -tw / 2, 54, tw * ul, 8, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  function sceneHook(t) {
    if (t > T.out1 + 0.5) return;
    chapterCard(t);
    for (const f of FRAG) fragDraw(f, t);
    QM.forEach(([qx, qy, qs, qr], i) => {
      const k = popInOut(t, T.qm + i * 0.1, T.grid + 0.1 + i * 0.05, 3.2, 0.42, 0.3);
      if (k > 0.001) questionMark(ctx, qx, qy + Math.sin(t * 2.2 + i) * 8, qs, { rot: qr + Math.sin(t * 3 + i) * 0.05, scale: k, gold: i % 2 === 1 });
    });
    // 1 · 2 · 3
    const pOut = E.inCubic(prog(t, T.out1, 0.3));
    if (t > T.steps && pOut < 1) {
      const ws = STEPS.map((s) => textW(s, 26, 'M800') + 26 * 1.3 + 44);
      const gap = 16;
      let x = 540 - (ws.reduce((a, b) => a + b, 0) + gap * 2) / 2;
      STEPS.forEach((s, i) => {
        const k = spring(t - T.steps - i * 0.12, 3, 0.5) * (1 - pOut);
        if (k > 0.001) {
          ctx.save();
          ctx.translate(x + ws[i] / 2, 960);
          ctx.scale(k, k);
          ctx.shadowColor = 'rgba(0,6,20,0.3)';
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 6;
          rr(ctx, -ws[i] / 2, -29, ws[i], 58, 29);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.beginPath(); ctx.arc(-ws[i] / 2 + 30, 0, 19, 0, TAU);
          ctx.fillStyle = goldBg(ctx, -ws[i] / 2 + 11, -ws[i] / 2 + 49);
          ctx.fill();
          text(String(i + 1), -ws[i] / 2 + 30, 8, { size: 22, font: 'M900', color: CEA.navyDeep });
          text(s, -ws[i] / 2 + 58, 9, { size: 26, font: 'M800', color: CEA.navy, align: 'left' });
          ctx.restore();
        }
        x += ws[i] + gap;
      });
    }
  }

  // ------------------------------------------------------------ 2 · organiza los datos
  const CHECKS = [['Completos', () => T.fill + 0.2], ['Bien registrados', () => T.fix + 0.2], ['Organizados', () => T.sort + 0.6], ['Codificados', () => T.code + 0.65]];
  const LIKERT = [['Mucho', '5'], ['Bastante', '4'], ['Regular', '3'], ['Poco', '2'], ['Nada', '1']];
  const CODE_Y = 1088;

  function sceneOrganiza(t) {
    if (t < T.grid || t > T.out2 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out2);
    tableDraw(t);
    // marcas de verificación
    const ws = CHECKS.map(([l]) => textW(l, 23, 'M800') + 23 * 1.2 + 40);
    const gap = 12;
    let x = 540 - (ws.reduce((a, b) => a + b, 0) + gap * (CHECKS.length - 1)) / 2;
    CHECKS.forEach(([l, tf], i) => {
      const t0 = tf();
      const k = spring(t - t0, 3, 0.5);
      if (k > 0.001) {
        const cx = x + ws[i] / 2;
        ctx.save();
        ctx.translate(cx, 942);
        ctx.scale(k, k);
        ctx.shadowColor = 'rgba(0,6,20,0.3)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        rr(ctx, -ws[i] / 2, -26, ws[i], 52, 26);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(cx, 942);
        ctx.scale(k, k);
        text(l, -ws[i] / 2 + 46, 8, { size: 23, font: 'M800', color: CEA.navy, align: 'left' });
        ctx.restore();
        checkBadge(cx + (-ws[i] / 2 + 24) * k, 942, 15, prog(t, t0 + 0.05, 0.45));
      }
      x += ws[i] + gap;
    });
    // encuesta: codificación de la escala
    const kc = spring(t - T.survey, 2.8, 0.55);
    if (kc > 0.001) {
      ctx.save();
      if (popAt(540, CODE_Y, kc)) {
        card(540, CODE_Y, 900, 172, { r: 26, shadow: 0.42 });
        text('ENCUESTA', 172, CODE_Y + 50, { size: 18, font: 'M800', color: CEA.navyLight, ls: 3 });
        text('P3 · escala', 172, CODE_Y + 74, { size: 17, font: 'M600', color: CEA.muted });
        LIKERT.forEach(([wd, num], i) => {
          const cx = 372 + i * 136;
          rr(ctx, cx - 62, CODE_Y - 70, 124, 140, 18);
          ctx.fillStyle = CEA.navySoft;
          ctx.fill();
          text(wd, cx, CODE_Y - 34, { size: 20, font: 'M700', color: AMBER });
          const mp = prog(t, T.map + i * 0.12, 0.3);
          if (mp > 0) {
            ctx.save();
            ctx.strokeStyle = CEA.navyLight;
            ctx.fillStyle = CEA.navyLight;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            const ay = CODE_Y - 18 + 22 * E.outCubic(mp);
            ctx.beginPath(); ctx.moveTo(cx, CODE_Y - 18); ctx.lineTo(cx, ay); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx - 7, ay - 6); ctx.lineTo(cx, ay + 2); ctx.lineTo(cx + 7, ay - 6); ctx.stroke();
            ctx.restore();
            const kk = spring(t - T.map - i * 0.12 - 0.15, 3.2, 0.45);
            ctx.save();
            ctx.translate(cx, CODE_Y + 40);
            ctx.scale(kk, kk);
            text(num, 0, 14, { size: 40, font: 'M900', color: CEA.gold });
            ctx.restore();
          }
        });
      }
      ctx.restore();
      iconBadge(ctx, 'clipboard', 172, CODE_Y - 22, 38, { scale: kc });
    }
    // listo para analizar
    const kr = spring(t - T.ready, 3, 0.5);
    if (kr > 0.001) {
      pill(ctx, 540, 1216, 'Listo para analizar', { size: 28, font: 'M800', bg: goldBg, fg: CEA.navyDeep, icon: 'play', iconColor: CEA.navyDeep, h: 60, scale: kr });
      sparkBurst(ctx, t, T.ready + 0.1, 540, 1216, { n: 10, dist: 260, color: CEA.goldBright, seed: 31, size: 16, dur: 0.7 });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · selecciona el análisis
  const CRIT = [
    { x: 200, icon: 'target', t1: 'Objetivos', t2: '¿qué buscas?' },
    { x: 540, icon: 'flow', t1: 'Diseño', t2: 'de investigación' },
    { x: 880, icon: 'xy', t1: 'Variables', t2: 'características' },
  ];
  const CRIT_Y = 556, CRW = 310, CRH = 120;
  const JUN = [540, 712], FORK = [540, 790], FR = 46;
  const DEST = [
    { x: 290, title: 'Estadística descriptiva', tags: 'Media · % · Frecuencias', kind: 'hist' },
    { x: 790, title: 'Pruebas inferenciales', tags: 't · Chi² · r · p < 0,05', kind: 'bell' },
  ];
  const DEST_Y = 1030, DW = 456, DH = 296;
  const critCurve = CRIT.map((c) => curve([c.x, CRIT_Y + CRH / 2 + 2], JUN, c.x < 540 ? -0.18 : c.x > 540 ? 0.18 : 0));
  const stemCurve = curve(JUN, [FORK[0], FORK[1] - FR], 0);
  const branch = DEST.map((d, i) => curve([FORK[0] + (i ? FR : -FR), FORK[1]], [d.x, DEST_Y - DH / 2 - 4], i ? -0.22 : 0.22));

  function destCard(d, i, t) {
    const appear = clamp((t - T.dest) / 0.4);
    if (appear <= 0) return;
    const tl0 = i ? T.litR : T.litL;
    const lit = clamp((t - tl0) / 0.35);
    ctx.save();
    ctx.globalAlpha *= appear * lerp(0.5, 1, lit);
    const pulse = 1 + 0.04 * Math.sin(Math.PI * clamp((t - tl0) / 0.35));
    ctx.translate(d.x, DEST_Y);
    ctx.scale(pulse, pulse);
    if (lit > 0) {
      ctx.save();
      ctx.shadowColor = CEA.goldBright;
      ctx.shadowBlur = 44 * lit;
      rr(ctx, -DW / 2, -DH / 2, DW, DH, 28);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
    card(0, 0, DW, DH, { r: 28, shadow: 0.42, stroke: lit > 0 ? (a, b) => goldBg(ctx, a, b) : null, lw: 5 });
    text(d.title, 0, -DH / 2 + 50, { size: 27, font: 'M800', color: CEA.navy });
    text(d.tags, 0, DH / 2 - 26, { size: 19, font: 'M600', color: CEA.muted });
    // gráfico
    const g = 0.35 + 0.65 * E.outCubic(clamp((t - tl0) / 0.6));
    if (d.kind === 'hist') {
      const H = [0.25, 0.48, 0.78, 1.0, 0.8, 0.5, 0.24];
      H.forEach((hv, j) => {
        const bh = 118 * hv * g;
        rr(ctx, -168 + j * 48, 66 - bh, 40, bh, 6);
        ctx.fillStyle = j === 3 ? goldGrad(ctx, 0, -60, 0, 66) : CEA.navyLight;
        ctx.fill();
      });
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-180, 68); ctx.lineTo(180, 68); ctx.stroke();
      if (lit > 0) {
        ctx.save();
        ctx.globalAlpha *= lit;
        ctx.setLineDash([8, 7]);
        ctx.strokeStyle = CEA.red;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(4, -64); ctx.lineTo(4, 68); ctx.stroke();
        ctx.restore();
        text('media', 14, -52, { size: 17, font: 'M700', color: rgba(CEA.red, lit), align: 'left' });
      }
    } else {
      const f = (x) => 66 - Math.exp(-(x * x) / (2 * 62 * 62)) * 124 * g;
      ctx.fillStyle = 'rgba(241,203,110,0.6)';
      ctx.beginPath(); ctx.moveTo(100, 66);
      for (let x = 100; x <= 180; x += 4) ctx.lineTo(x, f(x));
      ctx.lineTo(180, 66); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(42,91,170,0.12)';
      ctx.beginPath(); ctx.moveTo(-180, 66);
      for (let x = -180; x <= 100; x += 4) ctx.lineTo(x, f(x));
      ctx.lineTo(100, 66); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = CEA.navyLight;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = -180; x <= 180; x += 4) { if (x === -180) ctx.moveTo(x, f(x)); else ctx.lineTo(x, f(x)); }
      ctx.stroke();
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-180, 68); ctx.lineTo(180, 68); ctx.stroke();
      if (lit > 0) text('p < 0,05', 128, 10, { size: 18, font: 'M800', color: rgba(CEA.gold, lit) });
    }
    ctx.restore();
    if (lit > 0) checkBadge(d.x + DW / 2 - 22, DEST_Y - DH / 2 + 22, 24, prog(t, tl0 + 0.1, 0.45));
  }

  function sceneSelecciona(t) {
    if (t < T.dest - 0.05 || t > T.out3 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out3);
    // rutas de los criterios
    CRIT.forEach((c, i) => {
      const t0 = T.k[i] + 0.25;
      if (t < t0) return;
      arrow(ctx, critCurve[i], E.outCubic(prog(t, t0, 0.45)), { color: CEA.goldLight, lw: 6, head: 0, dash: [12, 10] });
      const tf = t0 + 0.45;
      if (t > tf && t < T.goL + 0.2) {
        const ph = ((t - tf) / 1.0) % 1;
        const [px, py] = pointOn(critCurve[i], ph);
        glowDot(px, py, 8, Math.sin(Math.PI * ph) * 1.3);
      }
    });
    const jk = spring(t - T.k[0] - 0.65, 3, 0.5);
    if (jk > 0.001) {
      ctx.save();
      ctx.translate(JUN[0], JUN[1]);
      ctx.scale(jk, jk);
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU);
      ctx.fillStyle = CEA.goldBright;
      ctx.fill();
      ctx.restore();
    }
    // tallo y rombo de decisión
    if (t > T.fork - 0.2) arrow(ctx, stemCurve, E.outCubic(prog(t, T.fork - 0.2, 0.25)), { color: CEA.goldLight, lw: 6, head: 0 });
    branch.forEach((cv, i) => {
      if (t < T.fork + 0.12) return;
      const lit = t > (i ? T.goR : T.goL) + 0.4;
      arrow(ctx, cv, E.outCubic(prog(t, T.fork + 0.12, 0.4)), { color: lit ? CEA.goldBright : rgba(CEA.goldLight, 0.7), lw: lit ? 7 : 5, head: 20, dash: lit ? null : [12, 10] });
    });
    const kf = spring(t - T.fork, 3, 0.5);
    if (kf > 0.001) {
      ctx.save();
      ctx.translate(FORK[0], FORK[1]);
      ctx.scale(kf, kf);
      ctx.save();
      ctx.rotate(Math.PI / 4);
      const d = FR / Math.SQRT2;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      rr(ctx, -d, -d, d * 2, d * 2, 10);
      ctx.fillStyle = CEA.navyMid;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4;
      ctx.strokeStyle = goldGrad(ctx, -d, -d, d, d);
      ctx.stroke();
      ctx.restore();
      ctx.font = '48px PF900';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CEA.goldBright;
      ctx.fillText('?', 0, 3);
      ctx.restore();
    }
    // tarjetas de criterios
    CRIT.forEach((c, i) => {
      const k = spring(t - T.k[i], 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      if (popAt(c.x, CRIT_Y, k)) {
        card(c.x, CRIT_Y, CRW, CRH, { r: 24, shadow: 0.42 });
        text(c.t1, c.x - 62, CRIT_Y - 2, { size: 27, font: 'M800', color: CEA.navy, align: 'left' });
        text(c.t2, c.x - 62, CRIT_Y + 28, { size: 18, font: 'M600', color: CEA.muted, align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, c.icon, c.x - 106, CRIT_Y, 38, { scale: k });
    });
    // destinos
    DEST.forEach((d, i) => destCard(d, i, t));
    // el punto que elige la ruta
    for (const [i, t0] of [[0, T.goL], [1, T.goR]]) {
      const p = prog(t, t0, i ? 0.45 : 0.6);
      if (p <= 0 || p >= 1) continue;
      let px, py;
      if (i === 0 && p < 0.33) [px, py] = pointOn(stemCurve, p / 0.33);
      else [px, py] = pointOn(branch[i], i === 0 ? (p - 0.33) / 0.67 : p);
      glowDot(px, py, 14, 1);
    }
    sparkBurst(ctx, t, T.litL, DEST[0].x, DEST_Y, { n: 10, dist: 260, color: CEA.goldBright, seed: 61, size: 16, dur: 0.7 });
    sparkBurst(ctx, t, T.litR, DEST[1].x, DEST_Y, { n: 10, dist: 260, color: CEA.goldBright, seed: 67, size: 16, dur: 0.7 });
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · interpreta los resultados
  const CH4 = { x: 370, y: 602, w: 560, h: 252 };
  const SIDE_X = 846;
  const OBJ = { x: 540, y: 846, w: 900, h: 122 };
  const CON = [
    { x: 290, label: 'CONCLUSIÓN', lines: ['En la muestra estudiada', 'predomina un nivel alto', 'de satisfacción.'], color: GREEN },
    { x: 790, label: 'CONCLUSIÓN', lines: ['Todos los estudiantes', 'del país están', 'satisfechos.'], color: CEA.red },
  ];
  const CON_Y = 1062, CONW = 460, CONH = 186;
  const BARS = [['Bajo', 12], ['Medio', 20], ['Alto', 68]];
  const RAW = ['68 %', 'p = 0,032', 'Media = 3,9'];
  const linkObj = curve([CH4.x, CH4.y + CH4.h / 2 + 2], [CH4.x, OBJ.y - OBJ.h / 2 - 4], 0);
  const linkCon = CON.map((c, i) => curve([OBJ.x, OBJ.y + OBJ.h / 2 + 2], [c.x, CON_Y - CONH / 2 - 4], i ? -0.2 : 0.2));

  function sceneInterpreta(t) {
    if (t < T.chart - 0.05 || t > T.out4 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out4);
    // conectores
    if (t > T.obj + 0.1) arrow(ctx, linkObj, E.outCubic(prog(t, T.obj + 0.1, 0.35)), { color: CEA.goldLight, lw: 6, head: 20 });
    const hp = prog(t, T.objHit, 0.5);
    if (hp > 0 && hp < 1) { const [px, py] = pointOn(linkObj, hp); glowDot(px, py, 12, 1); }
    if (t > T.concl) arrow(ctx, linkCon[0], E.outCubic(prog(t, T.concl, 0.4)), { color: CEA.goldLight, lw: 6, head: 20 });
    if (t > T.bad) arrow(ctx, linkCon[1], E.outCubic(prog(t, T.bad, 0.4)), { color: t > T.badX ? CEA.red : CEA.goldLight, lw: 6, head: 20, dash: [12, 10] });
    // gráfico
    const kc = spring(t - T.chart, 2.8, 0.55);
    if (kc > 0.001) {
      ctx.save();
      if (popAt(CH4.x, CH4.y, kc)) {
        card(CH4.x, CH4.y, CH4.w, CH4.h, { r: 26, shadow: 0.42 });
        text('NIVEL DE SATISFACCIÓN', CH4.x - CH4.w / 2 + 28, CH4.y - CH4.h / 2 + 40, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
        const base = CH4.y + 80;
        ctx.strokeStyle = CEA.line;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(CH4.x - 230, base); ctx.lineTo(CH4.x + 230, base); ctx.stroke();
        BARS.forEach(([lab, v], i) => {
          const bx = CH4.x - 150 + i * 150;
          const bh = 140 * (v / 70) * E.outCubic(prog(t, T.chart + 0.2 + i * 0.1, 0.6));
          const hl = i === 2;
          const pulse = hl ? 1 + 0.06 * Math.sin(Math.PI * clamp((t - T.hlBar) / 0.4)) : 1;
          if (hl && t > T.hlBar) {
            ctx.save();
            ctx.shadowColor = CEA.goldBright;
            ctx.shadowBlur = 30 * clamp((t - T.hlBar) / 0.3);
            rr(ctx, bx - 45 * pulse, base - bh, 90 * pulse, bh, 10);
            ctx.fillStyle = CEA.goldLight;
            ctx.fill();
            ctx.restore();
          }
          rr(ctx, bx - 45 * pulse, base - bh, 90 * pulse, bh, 10);
          ctx.fillStyle = hl ? goldGrad(ctx, bx, base - bh, bx, base) : CEA.navyLight;
          ctx.fill();
          text(`${v} %`, bx, base - bh - 12, { size: hl ? 26 : 22, font: 'M800', color: hl ? CEA.gold : CEA.navy });
          text(lab, bx, base + 30, { size: 20, font: 'M700', color: CEA.muted });
        });
      }
      ctx.restore();
    }
    // valores sueltos (no basta con mostrarlos) → interpretación
    const ip = E.inCubic(prog(t, T.interp, 0.3));
    RAW.forEach((r, i) => {
      const k = spring(t - T.raw[i], 3, 0.5) * (1 - ip);
      if (k <= 0.001) return;
      const y = 516 + i * 86;
      const tw = textW(r, 25, 'M800');
      ctx.save();
      ctx.translate(SIDE_X - 14, y);
      ctx.scale(k, k);
      ctx.shadowColor = 'rgba(0,6,20,0.3)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      rr(ctx, -tw / 2 - 20, -27, tw + 40, 54, 27);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      text(r, 0, 9, { size: 25, font: 'M800', color: CEA.navy });
      ctx.beginPath(); ctx.arc(tw / 2 + 26, -18, 17, 0, TAU);
      ctx.fillStyle = CEA.red;
      ctx.fill();
      text('?', tw / 2 + 26, -11, { size: 22, font: 'M900', color: '#FFFFFF' });
      ctx.restore();
    });
    const kb = spring(t - T.interp - 0.1, 3, 0.52);
    if (kb > 0.001) {
      ctx.save();
      if (popAt(SIDE_X, CH4.y, kb)) {
        const bw = 320, bh = CH4.h;
        ctx.save();
        ctx.shadowColor = 'rgba(0,6,20,0.35)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, SIDE_X - bw / 2, CH4.y - bh / 2, bw, bh, 26);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(SIDE_X - bw / 2 + 2, CH4.y - 22);
        ctx.lineTo(SIDE_X - bw / 2 - 26, CH4.y);
        ctx.lineTo(SIDE_X - bw / 2 + 2, CH4.y + 22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        text('INTERPRETACIÓN', SIDE_X, CH4.y - 78, { size: 16, font: 'M800', color: CEA.navyLight, ls: 3 });
        text('La mayoría (68 %)', SIDE_X, CH4.y - 32, { size: 25, font: 'M700', color: CEA.navy });
        text('tiene un nivel', SIDE_X, CH4.y + 4, { size: 25, font: 'M700', color: CEA.navy });
        text('alto de satisfacción.', SIDE_X, CH4.y + 40, { size: 25, font: 'M800', color: CEA.gold });
        text('(no solo «68 %»)', SIDE_X, CH4.y + 82, { size: 18, font: 'M600', color: CEA.muted });
      }
      ctx.restore();
      if (t > T.ok) checkBadge(SIDE_X + 160 - 18, CH4.y - CH4.h / 2 + 18, 24, prog(t, T.ok, 0.45));
      iconBadge(ctx, 'bulb', SIDE_X - 160 + 16, CH4.y - CH4.h / 2 + 14, 30, { scale: kb });
    }
    // objetivo
    const ko = spring(t - T.obj, 3, 0.52);
    if (ko > 0.001) {
      const glow = clamp((t - T.objHit - 0.4) / 0.3) * (1 - clamp((t - T.objHit - 1.4) / 0.6));
      ctx.save();
      if (popAt(OBJ.x, OBJ.y, ko)) {
        if (glow > 0) {
          ctx.save();
          ctx.shadowColor = CEA.goldBright;
          ctx.shadowBlur = 40 * glow;
          rr(ctx, OBJ.x - OBJ.w / 2, OBJ.y - OBJ.h / 2, OBJ.w, OBJ.h, 24);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.restore();
        }
        card(OBJ.x, OBJ.y, OBJ.w, OBJ.h, { r: 24, shadow: 0.42, stroke: glow > 0 ? CEA.goldLight : null, lw: 4 });
        text('OBJETIVO ESPECÍFICO 1', 206, OBJ.y - 14, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 2 });
        text('Determinar el nivel de satisfacción de los estudiantes.', 206, OBJ.y + 26, { size: 24, font: 'M700', color: CEA.navy, align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, 'target', 146, OBJ.y, 40, { scale: ko });
    }
    // conclusiones
    CON.forEach((c, i) => {
      const t0 = i ? T.bad : T.concl;
      const k = spring(t - t0 - 0.3, 3, 0.52);
      if (k <= 0.001) return;
      const dim = i ? 1 - 0.35 * clamp((t - T.badX - 0.2) / 0.4) : 1;
      ctx.save();
      ctx.globalAlpha *= dim;
      if (popAt(c.x, CON_Y, k)) {
        card(c.x, CON_Y, CONW, CONH, { r: 24, shadow: 0.42 });
        ctx.save();
        rr(ctx, c.x - CONW / 2, CON_Y - CONH / 2, CONW, CONH, 24);
        ctx.clip();
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x - CONW / 2, CON_Y - CONH / 2, 14, CONH);
        ctx.restore();
        text(c.label, c.x - CONW / 2 + 36, CON_Y - 50, { size: 17, font: 'M800', color: c.color, align: 'left', ls: 3 });
        c.lines.forEach((l, j) => text(l, c.x - CONW / 2 + 36, CON_Y - 10 + j * 34, { size: 24, font: 'M700', color: CEA.navy, align: 'left' }));
      }
      ctx.restore();
    });
    if (t > T.concl + 0.6) checkBadge(CON[0].x + CONW / 2 - 24, CON_Y - CONH / 2 + 22, 24, prog(t, T.concl + 0.6, 0.45));
    if (t > T.badX) {
      stamp(ctx, CON[1].x, CON_Y, 64, prog(t, T.badX, 0.4), { kind: 'x', lw: 16 });
      const kt = spring(t - T.badTag, 3, 0.5);
      if (kt > 0.001) pill(ctx, CON[1].x, CON_Y + CONH / 2 + 2, 'Tus datos no lo sostienen', { size: 20, font: 'M800', bg: CEA.red, fg: '#FFFFFF', h: 44, scale: kt });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 5 · cierre: calcular → comprender
  const CALC = { x: 290, y: 850, w: 250, h: 330 };
  const LENS = { x: 792, y: 836, r: 132 };

  function sceneCierre(t) {
    if (t < T.s5 - 0.1 || t > T.end + 0.7) return;
    headline(ctx, { text: 'Analizar no es solo *calcular*', x: 540, y: 392, size: 62, font: 'PF800i', color: '#FFFFFF', hl: '#9CC1FF', tIn: T.l1, stagger: 0.07, ls: 0 }, t);
    headline(ctx, { text: 'sino *comprender*', x: 540, y: 484, size: 76, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.l2, stagger: 0.1, ls: 0 }, t);
    // calculadora
    const kc = spring(t - T.calc, 2.8, 0.55);
    if (kc > 0.001) {
      const dimC = 1 - 0.3 * clamp((t - T.l2) / 0.4);
      ctx.save();
      ctx.globalAlpha *= dimC;
      if (popAt(CALC.x, CALC.y, kc)) {
        const { x, y, w, h } = CALC;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetY = 12;
        rr(ctx, x - w / 2, y - h / 2, w, h, 30);
        ctx.fillStyle = CEA.navyMid;
        ctx.fill();
        ctx.restore();
        ctx.lineWidth = 4;
        ctx.strokeStyle = goldGrad(ctx, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
        rr(ctx, x - w / 2, y - h / 2, w, h, 30);
        ctx.stroke();
        rr(ctx, x - w / 2 + 24, y - h / 2 + 24, w - 48, 70, 12);
        ctx.fillStyle = '#071631';
        ctx.fill();
        const n = Math.round(68 * E.outCubic(prog(t, T.calc + 0.2, 0.9)));
        text(`${n} %`, x + w / 2 - 38, y - h / 2 + 76, { size: 38, font: 'M800', color: CEA.goldBright, align: 'right' });
        const beat = Math.floor((t - T.calc) * 6);
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const kx = x - w / 2 + 34 + c * 51, ky = y - 26 + r * 50;
            const on = t < T.l2 && (beat * 7 + r * 4 + c) % 13 === 0;
            rr(ctx, kx - 18, ky - 18, 40, 38, 9);
            ctx.fillStyle = c === 3 ? (on ? CEA.goldBright : CEA.goldLight) : on ? '#FFFFFF' : 'rgba(255,255,255,0.78)';
            ctx.fill();
          }
        }
        text('Calcular', x, y + h / 2 + 52, { size: 30, font: 'M800', color: '#FFFFFF' });
      }
      ctx.restore();
    }
    // flecha → lupa
    const ap = E.outCubic(prog(t, T.l2 + 0.05, 0.4));
    if (ap > 0) {
      ctx.save();
      ctx.strokeStyle = CEA.goldBright;
      ctx.fillStyle = CEA.goldBright;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      const x0 = 440, x1 = lerp(440, 620, ap), yy = 846;
      ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1 + 14, yy); ctx.lineTo(x1 - 10, yy - 16); ctx.lineTo(x1 - 10, yy + 16); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // lupa que revela lo que dicen los datos
    const kl = spring(t - T.lens, 2.8, 0.55);
    if (kl > 0.001) {
      ctx.save();
      if (popAt(LENS.x, LENS.y, kl)) {
        const { x, y, r } = LENS;
        ctx.save();
        ctx.strokeStyle = goldGrad(ctx, x + r * 0.6, y + r * 0.6, x + r * 1.3, y + r * 1.3);
        ctx.lineWidth = 30;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + r * 0.74, y + r * 0.74); ctx.lineTo(x + r * 1.32, y + r * 1.32); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 30;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = '#F4F7FD';
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r - 4, 0, TAU);
        ctx.clip();
        // datos dentro de la lupa
        [[-62, 0.45], [-12, 0.7], [38, 1.0]].forEach(([dx, hv], i) => {
          const bh = 120 * hv;
          rr(ctx, x + dx - 20, y + 70 - bh, 40, bh, 6);
          ctx.fillStyle = i === 2 ? goldGrad(ctx, 0, y - 50, 0, y + 70) : CEA.navyLight;
          ctx.globalAlpha = 1 - 0.75 * clamp((t - T.bulb) / 0.4);
          ctx.fill();
          ctx.globalAlpha = 1;
        });
        const bp = clamp((t - T.bulb) / 0.35);
        if (bp > 0) {
          const g = ctx.createRadialGradient(x, y - 10, 6, x, y - 10, r);
          g.addColorStop(0, `rgba(255,226,140,${0.95 * bp})`);
          g.addColorStop(0.5, `rgba(241,203,110,${0.4 * bp})`);
          g.addColorStop(1, 'rgba(241,203,110,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
          ctx.save();
          ctx.translate(x, y - 6);
          const s = spring(t - T.bulb, 3, 0.5);
          ctx.scale(s, s);
          ctx.fillStyle = '#FFE38A';
          ctx.beginPath(); ctx.arc(0, -12, 30, 0, TAU); ctx.fill();
          ICONS.bulb(ctx, 120, CEA.navy);
          ctx.restore();
        }
        ctx.restore();
        ctx.lineWidth = 14;
        ctx.strokeStyle = goldGrad(ctx, x - r, y - r, x + r, y + r);
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
        text('Comprender', x, CALC.y + CALC.h / 2 + 52, { size: 30, font: 'M800', color: CEA.goldBright });
      }
      ctx.restore();
    }
    const kr = E.outCubic(prog(t, T.reveal, 0.4));
    if (kr > 0) text('lo que los datos revelan', LENS.x, CALC.y + CALC.h / 2 + 92 + (1 - kr) * 12, { size: 24, font: 'M600', color: rgba('#FFFFFF', kr) });
    sparkBurst(ctx, t, T.bulb, LENS.x, LENS.y, { n: 12, dist: 280, color: CEA.goldBright, seed: 83, size: 18, dur: 0.85 });
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  const endCard = (t) => drawEndCard(ctx, t, {
    tLogo: T.logo, tMarca: T.marca, slogan: 'De los datos a las|*conclusiones.*', tSlogan: T.slogan,
    sloganY: 824, sloganSize: 72, tWa: T.wa, waY: 1012, tWeb: T.web, webY: 1142,
  });

  // ------------------------------------------------------------ búho
  const BUHO_KEYS = [
    [-1, 'confundido'],                       // ¿Ya recopilaste tus datos, pero no sabes…?
    [M1.resultados - 0.05, 'sorprendido'],    // ¡los datos se ordenan en la hoja!
    [M1.presta - 0.05, 'serio'],              // Presta atención
    [M2.revisa - 0.05, 'curioso'],            // revisa (barrido)
    [M2.organizados + 0.2, 'feliz'],          // filas ordenadas
    [M2.codificacion - 0.1, 'pensativo'],     // codificación de la encuesta
    [S3.speechStart - 0.05, 'feliz'],         // Segundo…
    [M3.objetivos - 0.1, 'pensativo'],        // objetivos, diseño, variables
    [M3.descriptivas - 0.05, 'guino'],        // la ruta elige
    [S4.speechStart - 0.05, 'curioso'],       // Tercero, explica qué significan…
    [M4.no - 0.05, 'preocupado'],             // No basta con mostrar porcentajes…
    [M4.interpretalos - 0.05, 'pensativo'],   // interprétalos correctamente
    [M4.evita - 0.05, 'serio'],               // evita conclusiones que no se sostienen
    [S5.speechStart - 0.05, 'feliz'],         // Recuerda…
    [M5.comprender - 0.05, 'idea'],           // …comprender lo que los datos revelan
    [T.logo, 'birrete'],                      // cierre de marca
  ];
  const SPARKS = [M1.resultados - 0.05, M3.inferenciales, M5.comprender - 0.05, M6.sigue - 0.1];
  const OWL = { x: 540, y: 1716, w: 470 };

  function drawOwl(t) {
    const enter = spring(t + 0.45, 2.4, 0.6);
    const onEnd = t > T.end + 0.3;
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, voice: VOICE, enter, glow: onEnd ? 0.4 : 1, shadow: onEnd ? 0.6 : 1 });
    for (const tk of SPARKS) {
      sparkBurst(ctx, t, tk, OWL.x, OWL.y - 260, { n: 9, dist: 300, color: tk > T.end ? CEA.gold : CEA.goldBright, seed: Math.round(tk * 10), size: 18, dur: 0.65 });
    }
    owlBubble(ctx, t, T.follow, '¡Síguenos!');
  }

  // ------------------------------------------------------------ fotograma
  function renderFrame(c, t) {
    ctx = c;
    const reveal = E.inOutCubic(prog(t, T.end, 0.62));
    if (reveal < 1) {
      bgNavy(ctx, t);
      brandBug(ctx, t, { alpha: clamp((t - 0.4) / 0.4) });
      sceneOrganiza(t);
      sceneHook(t);
      sceneSelecciona(t);
      sceneInterpreta(t);
      sceneCierre(t);
      stepHeader(ctx, t, { n: 1, title: 'Organiza los datos', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, title: 'Selecciona el análisis', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, title: 'Interpreta los resultados', tIn: T.h3, tOut: T.out4 });
      if (reveal > 0) circleReveal(ctx, reveal, 540, 860, () => endCard(t), { band: 28, bandColor: CEA.gold, maxR: 2250 });
    } else {
      endCard(t);
    }
    drawOwl(t);
  }

  // ------------------------------------------------------------ efectos de sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +Math.max(0, time).toFixed(3), type, gain: 1, pan: 0, ...o });
  // 1 · gancho
  cue(0.02, 'paper', { gain: 0.6 });
  cue(T.title0 + 0.05, 'typing', { dur: T.title1 - T.title0, gain: 0.42 });
  cue(T.mess, 'whoosh', { dur: 0.45, gain: 0.5 });
  [0, 1, 2, 3, 4, 5].forEach((i) => cue(T.mess + 0.08 + i * 0.09, 'pop', { pitch: 0.9 + i * 0.07, gain: 0.22, pan: i % 2 ? 0.45 : -0.45 }));
  QM.forEach((q, i) => cue(T.qm + i * 0.1, 'pop', { pitch: 1.0 + i * 0.1, gain: 0.24, pan: q[0] < 540 ? -0.5 : 0.5 }));
  cue(T.qm + 0.1, 'boing', { gain: 0.2 });
  cue(T.grid, 'swipe', { gain: 0.45 });
  cue(T.assemble, 'ticks', { dur: 1.1, gain: 0.32 });
  cue(T.assemble + 1.1, 'success_small', { gain: 0.42 });
  STEPS.forEach((s, i) => cue(T.steps + i * 0.12, 'pop', { pitch: 1 + i * 0.12, gain: 0.45, pan: [-0.4, 0, 0.4][i] }));
  cue(T.out1, 'swoosh_up', { gain: 0.35 });
  // 2 · organiza
  cue(T.h1, 'step', { gain: 0.6 });
  cue(T.scan, 'scan', { dur: 1.0, gain: 0.42 });
  cue(detectAt(5), 'blip', { pitch: 0.8, gain: 0.3 });
  cue(detectAt(4), 'blip', { pitch: 0.8, gain: 0.3 });
  cue(T.fill, 'tap', { gain: 0.45 });
  cue(T.fill + 0.2, 'success_small', { gain: 0.4, pan: -0.45 });
  cue(T.fix, 'scribble', { dur: 0.3, gain: 0.3 });
  cue(T.fix + 0.2, 'success_small', { gain: 0.4, pan: -0.15 });
  cue(T.sort, 'whoosh', { dur: 0.45, gain: 0.45 });
  cue(T.sort + 0.6, 'success_small', { gain: 0.4, pan: 0.15 });
  cue(T.survey, 'swipe', { gain: 0.45 });
  LIKERT.forEach((l, i) => cue(T.map + i * 0.12 + 0.15, 'blip', { pitch: 1.3 - i * 0.08, gain: 0.3, pan: -0.4 + i * 0.2 }));
  cue(T.code, 'ticks', { dur: 0.45, gain: 0.3, pan: 0.4 });
  cue(T.code + 0.65, 'success_small', { gain: 0.4, pan: 0.45 });
  cue(T.ready, 'pop_big', { gain: 0.5 });
  cue(T.ready + 0.1, 'shimmer', { gain: 0.35 });
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  // 3 · selecciona
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  cue(T.dest, 'swipe', { gain: 0.35 });
  T.k.forEach((tk, i) => cue(tk, 'pop', { pitch: 1 + i * 0.1, gain: 0.5, pan: [-0.5, 0, 0.5][i] }));
  cue(T.fork, 'pop_big', { gain: 0.45 });
  cue(T.goL, 'swoosh_up', { gain: 0.4, pan: -0.4 });
  cue(T.litL, 'success_small', { gain: 0.45, pan: -0.45 });
  cue(T.goR, 'swoosh_up', { pitch: 1.1, gain: 0.4, pan: 0.4 });
  cue(T.litR, 'success_small', { gain: 0.45, pan: 0.45 });
  cue(T.litR + 0.05, 'shimmer', { gain: 0.3 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  // 4 · interpreta
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  cue(T.chart, 'swipe', { gain: 0.45, pan: -0.3 });
  cue(T.chart + 0.25, 'ticks', { dur: 0.5, gain: 0.25, pan: -0.3 });
  cue(T.hlBar, 'focus', { gain: 0.4, pan: -0.2 });
  cue(T.obj, 'pop', { gain: 0.45 });
  cue(T.objHit, 'swoosh_up', { gain: 0.3 });
  cue(T.objHit + 0.45, 'blip', { pitch: 1.2, gain: 0.35 });
  T.raw.forEach((tr, i) => cue(tr, 'pop', { pitch: 1 + i * 0.1, gain: 0.4, pan: 0.45 }));
  cue(T.interp, 'swipe', { gain: 0.4, pan: 0.45 });
  cue(T.interp + 0.1, 'pop_big', { gain: 0.4, pan: 0.45 });
  cue(T.ok, 'success_small', { gain: 0.4, pan: 0.45 });
  cue(T.concl + 0.3, 'pop', { gain: 0.45, pan: -0.4 });
  cue(T.concl + 0.6, 'success_small', { gain: 0.4, pan: -0.4 });
  cue(T.bad + 0.3, 'pop', { pitch: 0.9, gain: 0.45, pan: 0.4 });
  cue(T.badX, 'impact', { gain: 0.45, pan: 0.35 });
  cue(T.badTag, 'blip', { pitch: 0.75, gain: 0.35, pan: 0.4 });
  cue(T.out4, 'swoosh_up', { gain: 0.45 });
  // 5 · cierre
  cue(T.calc, 'pop', { gain: 0.45, pan: -0.4 });
  cue(T.calc + 0.2, 'typing', { dur: 0.9, gain: 0.3, pan: -0.4 });
  cue(T.l2, 'swoosh_up', { gain: 0.45 });
  cue(T.lens, 'pop_big', { gain: 0.45, pan: 0.4 });
  cue(T.bulb, 'shimmer', { gain: 0.55, pan: 0.3 });
  cue(T.bulb + 0.05, 'success_small', { gain: 0.35 });
  // 6 · marca
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.follow, 'pop', { pitch: 1.25, gain: 0.5 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_resultados_44s_9x16.mp4' };
}
