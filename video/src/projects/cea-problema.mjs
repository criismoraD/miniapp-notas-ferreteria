// GROUP CEA · «¿Cómo formular el problema de tu tesis?» (1080 × 1920, ≈ 40 s).
// Guion de 25 s mejorado: un mismo ejemplo recorre los tres pasos (situación → pregunta → objetivo) y se suma el
// cierre y la llamada de la serie. Acompaña el búho (pico que habla, balanceo suave). Escenas:
//  1) Gancho: hoja en blanco «Mi tesis»; un «?» se transforma en lupa · «Cómo formular el problema de
//     investigación» · 1 Identifica · 2 Formula · 3 Comprueba.
//  2) Paso 1 · Identifica el problema: la lupa recorre el panel de una empresa y resalta un DATO (quejas +30 %),
//     una DIFICULTAD (25 min de espera) y un HECHO (clientes que no regresan) → «Situación problemática».
//  3) Paso 2 · Formula la pregunta: la situación se convierte en «¿Cómo se relaciona la calidad del servicio con
//     la satisfacción del cliente?» · Clara ✓ · Específica ✓ · Variable 1 / Variable 2.
//  4) Paso 3 · Comprueba la coherencia: la pregunta se conecta con el «Objetivo general», ambos se alinean, sello
//     «Coherentes ✓» y las mismas variables se unen de una tarjeta a la otra.
//  5) Cierre: «Un problema bien formulado orienta toda tu investigación» (brújula que se orienta).
//  6) Logo GROUP CEA + «Tu tesis empieza con una buena pregunta.» + WhatsApp + web; el búho dice «¡Síguenos!».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, circleReveal } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, registerCeaFonts, loadCeaLogos, bgNavy, brandBug, stepHeader, goldGrad } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { endCard as drawEndCard, owlBubble } from '../lib/cea/cierre.mjs';
import { ICONS, iconBadge, paperSheet, pill, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const GREEN = '#2FA866';
const V2C = '#7FB0FF';                 // color de la variable 2
const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_identifica'), S3 = seg('s3_pregunta');
  const S4 = seg('s4_coherencia'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);

  // ------------------------------------------------------------ tiempos
  const T = {};
  // 1 · gancho
  T.sheet = -0.3;
  T.title0 = 0.15; T.title1 = 0.6;      // se escribe «Mi tesis»
  T.head = M1.como - 0.1;               // «Cómo formular el problema de investigación»
  T.qm = M1.sabes - 0.15;               // aparece el «?»
  T.warn = M1.formular;                 // música: tensión breve
  T.lupa = M1.problema - 0.1;           // el «?» se vuelve lupa
  T.steps = M1.tres - 0.1;              // 1 · 2 · 3
  T.out1 = S2.speechStart - 0.45;
  // 2 · identifica el problema
  T.h1 = S2.speechStart - 0.15;
  T.step1 = T.h1;
  T.panel = M2.identifica - 0.2;
  T.scan0 = M2.identifica;              // la lupa recorre la situación
  T.hl = [M2.datos - 0.05, M2.dificultades - 0.05, M2.hechos - 0.05];
  T.all = M2.concretos;                 // los tres resaltados
  T.sit = M2.ejemplo - 0.05;            // situación problemática
  T.sitL1 = M2.empresa - 0.1;
  T.sitL2 = M2.clientes - 0.15;
  T.out2 = S3.speechStart - 0.42;
  // 3 · formula la pregunta
  T.h2 = S3.speechStart - 0.25;
  T.arrow = M3.convierte;
  T.qcard = M3.pregunta - 0.1;
  T.clara = M3.clara;
  T.espec = M3.especifica;
  T.ql = [M3.como - 0.05, M3.calidad - 0.15, M3.satisfaccion - 0.25, M3.cliente - 0.15];
  T.v1 = M3.servicio + 0.2;
  T.v2 = M3.satisfaccion + 0.35;
  T.out3 = S4.speechStart - 0.3;
  // 4 · comprueba la coherencia
  T.h3 = S4.speechStart - 0.12;
  T.q4 = T.h3 + 0.15;
  T.obj = M4.objetivo - 0.05;
  T.link = M4.responda;
  T.resp = M4.pregunta;
  T.align = M4.ambos;
  T.coh = M4.coherentes;
  T.vars = M4.mismas - 0.05;
  T.out4 = S5.speechStart - 0.3;
  // 5 · cierre del contenido
  T.s5 = S5.speechStart;
  T.l1 = M5.un;
  T.l2 = M5.orienta - 0.05;
  T.orient = M5.orienta;
  T.chips = [0, 1, 2, 3].map((i) => M5.toda - 0.05 + i * 0.2);
  T.recuerda = S5.speechStart - 0.15;   // música: quiebre
  T.brk = 1.1;
  T.build = M5.toda - 0.3;              // música: subida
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
  function card(x, y, w, h, { r = 26, fill = '#FFFFFF', stroke = null, lw = 3, shadow = 0.3 } = {}) {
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
      ctx.strokeStyle = typeof stroke === 'function' ? stroke(x - w / 2, x + w / 2) : stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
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

  /**
   * Línea alineada a la izquierda hecha de tramos [{ s, key? }]: dibuja los marcadores (hl: { key: [p, color] })
   * detrás de los tramos con clave y devuelve sus cajas { key: [x0, x1] } (en coordenadas de la línea).
   */
  function richLine(x, y, segs, { size = 40, font = 'M800', color = CEA.navy, hl = {} } = {}) {
    const boxes = {};
    let cx = x;
    for (const sg of segs) {
      const w = textW(sg.s, size, font);
      if (sg.key) {
        const lead = sg.s.length - sg.s.trimStart().length;
        const x0 = cx + (lead ? textW(sg.s.slice(0, lead), size, font) : 0);
        const x1 = cx + textW(sg.s.trimEnd(), size, font);
        boxes[sg.key] = [x0, x1];
        const h = hl[sg.key];
        if (h && h[0] > 0) {
          ctx.save();
          ctx.globalAlpha *= 0.9;
          ctx.fillStyle = rgba(h[1], 0.32);
          rr(ctx, x0 - 6, y - size * 0.82, (x1 - x0 + 12) * E.outCubic(h[0]), size * 1.08, 8);
          ctx.fill();
          ctx.fillStyle = h[1];
          rr(ctx, x0 - 6, y + size * 0.2, (x1 - x0 + 12) * E.outCubic(h[0]), 5, 2.5);
          ctx.fill();
          ctx.restore();
        }
      }
      cx += w;
    }
    cx = x;
    for (const sg of segs) {
      text(sg.s, cx, y, { size, font, color, align: 'left' });
      cx += textW(sg.s, size, font);
    }
    return boxes;
  }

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

  function sceneOut(t, tOut) {
    const p = E.inCubic(prog(t, tOut, 0.45));
    ctx.translate(-p * 260, 0);
    ctx.globalAlpha *= 1 - p;
    return p;
  }

  function popAt(x, y, k, from = 0.5) {
    if (k <= 0.001) return false;
    ctx.translate(x, y);
    const s = lerp(from, 1, k);
    ctx.scale(s, s);
    ctx.translate(-x, -y);
    ctx.globalAlpha *= clamp(k * 2.5);
    return true;
  }

  /** Lupa dorada (vidrio translúcido, aro y mango). */
  function magnifier(x, y, r, { s = 1, rot = 0, alpha = 1 } = {}) {
    if (s <= 0.001 || alpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = CEA.navyDeep;
    ctx.lineWidth = r * 0.36;
    ctx.beginPath(); ctx.moveTo(r * 0.78, r * 0.78); ctx.lineTo(r * 1.62, r * 1.62); ctx.stroke();
    ctx.strokeStyle = goldGrad(ctx, r * 0.7, r * 0.7, r * 1.7, r * 1.7);
    ctx.lineWidth = r * 0.24;
    ctx.beginPath(); ctx.moveTo(r * 0.86, r * 0.86); ctx.lineTo(r * 1.56, r * 1.56); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(0,6,20,0.45)';
    ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(214,232,255,0.22)';
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = r * 0.2;
    ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = r * 0.07;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, -2.5, -1.6); ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · gancho
  const SHEET = { x: 540, y: 772, w: 520, h: 600 };
  const STEPS = ['Identifica', 'Formula', 'Comprueba'];
  const STEP_Y = 1146;

  /** Lupa compartida por el gancho y el paso 1: posición, escala y opacidad por tramos. */
  const PANEL = { x: 540, y: 702, w: 940, h: 430 };
  const ITEMS_X = [232, 540, 848];
  const ITEM_Y = 742;
  const MAG_KEYS = () => [
    [T.lupa + 0.3, 540, 808, 1],
    [T.out1, 540, 808, 1],
    [T.panel + 0.25, 540, 720, 0.62],
    [T.scan0 + 0.85, 300, 728, 0.62],
    [T.scan0 + 1.9, 790, 728, 0.62],
    [T.hl[0] - 0.35, 540, 728, 0.62],
    [T.hl[0] + 0.15, ITEMS_X[0], 700, 0.62],
    [T.hl[1] + 0.15, ITEMS_X[1], 700, 0.62],
    [T.hl[2] + 0.15, ITEMS_X[2], 700, 0.62],
  ];
  function magState(t) {
    const K = MAG_KEYS();
    if (t <= K[0][0]) return { x: K[0][1], y: K[0][2], s: K[0][3] };
    for (let i = 0; i + 1 < K.length; i++) {
      if (t <= K[i + 1][0]) {
        const p = E.inOutCubic(clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
        return { x: lerp(K[i][1], K[i + 1][1], p), y: lerp(K[i][2], K[i + 1][2], p), s: lerp(K[i][3], K[i + 1][3], p) };
      }
    }
    const L = K[K.length - 1];
    return { x: L[1], y: L[2], s: L[3] };
  }

  function drawLupa(t) {
    if (t < T.lupa || t > T.sit + 0.6) return;
    const kIn = spring(t - T.lupa - 0.08, 2.8, 0.5);
    const out = E.inCubic(prog(t, T.all + 0.25, 0.5));
    const st = magState(t);
    const rot = lerp(-1.4, 0, clamp(kIn)) + Math.sin(t * 1.6) * 0.04;
    magnifier(st.x + Math.sin(t * 2.3) * 4 * (t > T.panel ? 1 : 0), st.y, 92, { s: st.s * kIn * (1 - 0.4 * out), rot, alpha: 1 - out });
  }

  function sceneHook(t) {
    if (t > T.out1 + 0.5) return;
    const pOut = E.inCubic(prog(t, T.out1, 0.4));
    headline(ctx, { text: 'Cómo formular el problema|*de investigación*', x: 540, y: 330, size: 58, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.head, stagger: 0.07, ls: 0, tOut: T.out1, outDur: 0.3 }, t);
    // hoja en blanco «Mi tesis»
    const k = spring(t - T.sheet, 2.3, 0.62);
    if (k > 0.001 && pOut < 1) {
      const a = clamp((t - T.sheet) / 0.2) * (1 - pOut);
      const sc = lerp(0.6, 1, k) * (1 - 0.08 * pOut);
      const y = SHEET.y + (1 - k) * 60;
      paperSheet(ctx, SHEET.x, y, SHEET.w, SHEET.h, { rot: -0.012 + Math.sin(t * 0.9) * 0.004, scale: sc, alpha: a, fold: true });
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(SHEET.x, y);
      ctx.scale(sc, sc);
      const TITLE = 'Mi tesis';
      const tw = textW(TITLE, 62, 'PF800i');
      const n = Math.round(TITLE.length * clamp((t - T.title0) / (T.title1 - T.title0)));
      const part = TITLE.slice(0, n);
      ctx.save();
      ctx.font = '62px PF800i';
      ctx.textAlign = 'left';
      ctx.fillStyle = CEA.navy;
      ctx.fillText(part, -tw / 2, -SHEET.h / 2 + 104);
      if (t > T.title0 - 0.2 && t < T.title1 + 0.35 && Math.floor(t * 3.4) % 2 === 0) {
        ctx.fillStyle = CEA.gold;
        ctx.fillRect(-tw / 2 + ctx.measureText(part).width + 6, -SHEET.h / 2 + 52, 5, 62);
      }
      ctx.restore();
      const ul = E.outCubic(prog(t, T.title1, 0.35));
      if (ul > 0) {
        ctx.fillStyle = goldBg(ctx, -tw / 2, tw / 2);
        rr(ctx, -tw / 2, -SHEET.h / 2 + 124, tw * ul, 6, 3);
        ctx.fill();
      }
      ctx.strokeStyle = CEA.lineSoft;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const ly = -SHEET.h / 2 + 190 + i * 50;
        ctx.beginPath(); ctx.moveTo(-SHEET.w / 2 + 50, ly); ctx.lineTo(SHEET.w / 2 - 50, ly); ctx.stroke();
      }
      ctx.restore();
    }
    // «?» que se vuelve lupa
    const qIn = spring(t - T.qm, 3, 0.45);
    const qOut = E.inBack(clamp((t - T.lupa) / 0.3));
    if (qIn > 0.001 && qOut < 1) {
      questionMark(ctx, SHEET.x, 820 + Math.sin(t * 2.4) * 6, 230, { rot: Math.sin(t * 3) * 0.06 + qOut * 0.8, scale: qIn * (1 - qOut), gold: true });
    }
    if (t > T.lupa && t < T.out1 + 0.5) sparkBurst(ctx, t, T.lupa + 0.12, SHEET.x, 808, { n: 10, dist: 240, color: CEA.goldBright, seed: 21, size: 16, dur: 0.7 });
    // 1 · 2 · 3
    if (t > T.steps && pOut < 1) {
      const ws = STEPS.map((s) => textW(s, 26, 'M800') + 26 * 1.3 + 44);
      const gap = 16;
      let x = 540 - (ws.reduce((a, b) => a + b, 0) + gap * 2) / 2;
      STEPS.forEach((s, i) => {
        const kk = spring(t - T.steps - i * 0.12, 3, 0.5) * (1 - pOut);
        if (kk > 0.001) {
          ctx.save();
          ctx.translate(x + ws[i] / 2, STEP_Y);
          ctx.scale(kk, kk);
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

  // ------------------------------------------------------------ 2 · identifica el problema
  const ITEMS = [
    { tag: 'DATO', t1: 'Quejas', t2: '+30 % en 3 meses' },
    { tag: 'DIFICULTAD', t1: 'Demoras', t2: '25 min de espera' },
    { tag: 'HECHO', t1: 'Clientes', t2: 'que no regresan' },
  ];
  const IW = 280, IH = 300;
  const SIT = { x: 540, y: 1056, w: 940, h: 150 };

  function itemGraphic(i, x, y, lit) {
    if (i === 0) {
      // quejas por mes que suben
      const pts = [[-96, -12], [-48, -26], [0, -52], [48, -78], [96, -104]];
      ctx.save();
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 110, y); ctx.lineTo(x + 110, y); ctx.stroke();
      ctx.strokeStyle = CEA.red;
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([px, py], j) => { if (j === 0) ctx.moveTo(x + px, y + py); else ctx.lineTo(x + px, y + py); });
      ctx.stroke();
      ctx.fillStyle = CEA.red;
      pts.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(x + px, y + py, 6, 0, TAU); ctx.fill(); });
      ctx.restore();
      if (lit > 0) pill(ctx, x + 70, y - 132, '+30 %', { size: 20, font: 'M800', bg: CEA.red, fg: '#FFFFFF', h: 38, scale: spring(lit * 0.7, 3, 0.5) });
    } else if (i === 1) {
      // reloj de espera
      ctx.save();
      ctx.translate(x, y - 54);
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = CEA.navy;
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.strokeStyle = CEA.red;
      ctx.beginPath(); ctx.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + TAU * 0.42); ctx.stroke();
      ctx.strokeStyle = CEA.navy;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -32); ctx.moveTo(0, 0); ctx.lineTo(22, 10); ctx.stroke();
      ctx.fillStyle = goldBg(ctx, -14, 14);
      rr(ctx, -14, -76, 28, 14, 5);
      ctx.fill();
      ctx.restore();
    } else {
      // clientes que se van
      ctx.save();
      ctx.translate(x - 24, y - 54);
      ctx.fillStyle = CEA.navyLight;
      ctx.beginPath(); ctx.arc(0, -22, 22, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 30, 38, 30, 0, Math.PI, TAU); ctx.fill();
      ctx.globalAlpha *= 0.55;
      ctx.beginPath(); ctx.arc(-44, -12, 17, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-44, 30, 28, 24, 0, Math.PI, TAU); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = CEA.red;
      ctx.fillStyle = CEA.red;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 24, y - 60); ctx.lineTo(x + 84, y - 60); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 98, y - 60); ctx.lineTo(x + 78, y - 76); ctx.lineTo(x + 78, y - 44); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function sceneIdentifica(t) {
    if (t < T.panel - 0.05 || t > T.out2 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out2);
    const kp = spring(t - T.panel, 2.8, 0.55);
    if (kp > 0.001) {
      ctx.save();
      if (popAt(PANEL.x, PANEL.y, kp)) {
        card(PANEL.x, PANEL.y, PANEL.w, PANEL.h, { r: 28, shadow: 0.45 });
        text('EMPRESA ABC · ATENCIÓN AL CLIENTE', PANEL.x - PANEL.w / 2 + 96, PANEL.y - PANEL.h / 2 + 50, { size: 19, font: 'M800', color: CEA.navyLight, align: 'left', ls: 2 });
        ITEMS.forEach((it, i) => {
          const x = ITEMS_X[i];
          const lit = clamp((t - T.hl[i]) / 0.3);
          const glowAll = clamp((t - T.all) / 0.3);
          ctx.save();
          ctx.globalAlpha *= lerp(0.55, 1, lit);
          if (lit > 0) {
            ctx.save();
            ctx.shadowColor = CEA.goldBright;
            ctx.shadowBlur = (18 + 18 * glowAll) * lit;
            rr(ctx, x - IW / 2, ITEM_Y - IH / 2, IW, IH, 22);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.restore();
          }
          rr(ctx, x - IW / 2, ITEM_Y - IH / 2, IW, IH, 22);
          ctx.fillStyle = lit > 0 ? '#FFFFFF' : '#F2F5FB';
          ctx.fill();
          if (lit > 0) {
            ctx.lineWidth = 4;
            ctx.strokeStyle = goldBg(ctx, x - IW / 2, x + IW / 2);
            ctx.stroke();
          }
          itemGraphic(i, x, ITEM_Y + 10, lit);
          text(it.t1, x, ITEM_Y + 74, { size: 28, font: 'M800', color: CEA.navy });
          text(it.t2, x, ITEM_Y + 106, { size: 20, font: 'M600', color: CEA.muted });
          ctx.restore();
          if (lit > 0) pill(ctx, x - IW / 2 + 72, ITEM_Y - IH / 2 + 4, it.tag, { size: 17, font: 'M800', bg: goldBg, fg: CEA.navyDeep, h: 36, scale: spring(t - T.hl[i], 3, 0.5) });
        });
      }
      ctx.restore();
      iconBadge(ctx, 'building', PANEL.x - PANEL.w / 2 + 58, PANEL.y - PANEL.h / 2 + 44, 28, { scale: kp });
    }
    // situación problemática
    if (t > T.sit) {
      ctx.save();
      ctx.strokeStyle = CEA.goldLight;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ITEMS_X.forEach((x, i) => {
        const p = E.outCubic(prog(t, T.sit + i * 0.06, 0.4));
        if (p <= 0) return;
        const y0 = ITEM_Y + IH / 2 + 4, y1 = SIT.y - SIT.h / 2 - 4;
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(lerp(x, lerp(x, SIT.x, 0.55), p), lerp(y0, y1, p)); ctx.stroke();
      });
      ctx.restore();
    }
    const ks = spring(t - T.sit - 0.2, 2.8, 0.55);
    if (ks > 0.001) {
      ctx.save();
      if (popAt(SIT.x, SIT.y, ks)) {
        card(SIT.x, SIT.y, SIT.w, SIT.h, { r: 26, shadow: 0.45, stroke: CEA.red, lw: 4 });
        text('SITUACIÓN PROBLEMÁTICA', SIT.x - SIT.w / 2 + 120, SIT.y - 34, { size: 18, font: 'M800', color: CEA.red, align: 'left', ls: 3 });
        const a1 = clamp((t - T.sitL1) / 0.35), a2 = clamp((t - T.sitL2) / 0.35);
        text('En una empresa, aumentan las quejas', SIT.x - SIT.w / 2 + 120, SIT.y + 8 + (1 - a1) * 8, { size: 30, font: 'M800', color: rgba(CEA.navy, a1), align: 'left' });
        text('de los clientes.', SIT.x - SIT.w / 2 + 120, SIT.y + 46 + (1 - a2) * 8, { size: 30, font: 'M800', color: rgba(CEA.navy, a2), align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, 'trend', SIT.x - SIT.w / 2 + 62, SIT.y, 36, { scale: ks });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · formula la pregunta
  const SIT3 = { x: 540, y: 536, w: 900, h: 104 };
  const Q3 = { x: 540, y: 806, w: 940, h: 330 };
  const QX = 152;
  const QLINES = [
    [{ s: '¿Cómo se relaciona' }],
    [{ s: 'la ' }, { s: 'calidad del servicio', key: 'v1' }],
    [{ s: 'con la ' }, { s: 'satisfacción', key: 'v2' }],
    [{ s: 'del cliente', key: 'v2b' }, { s: '?' }],
  ];
  const QLY = [Q3.y - 70, Q3.y - 12, Q3.y + 46, Q3.y + 104];

  function scenePregunta(t) {
    if (t < T.h2 - 0.05 || t > T.out3 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out3);
    // la situación de partida
    const k0 = spring(t - T.h2 - 0.15, 2.8, 0.55);
    if (k0 > 0.001) {
      ctx.save();
      if (popAt(SIT3.x, SIT3.y, k0)) {
        card(SIT3.x, SIT3.y, SIT3.w, SIT3.h, { r: 24, shadow: 0.4, stroke: CEA.red, lw: 3 });
        text('SITUACIÓN', SIT3.x - SIT3.w / 2 + 104, SIT3.y - 14, { size: 16, font: 'M800', color: CEA.red, align: 'left', ls: 3 });
        text('Aumentan las quejas de los clientes.', SIT3.x - SIT3.w / 2 + 104, SIT3.y + 24, { size: 27, font: 'M800', color: CEA.navy, align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, 'trend', SIT3.x - SIT3.w / 2 + 52, SIT3.y, 30, { scale: k0 });
    }
    // se convierte en…
    const ap = E.outCubic(prog(t, T.arrow, 0.45));
    if (ap > 0) {
      ctx.save();
      ctx.strokeStyle = CEA.goldBright;
      ctx.fillStyle = CEA.goldBright;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      const y0 = SIT3.y + SIT3.h / 2 + 6, y1 = lerp(y0, Q3.y - Q3.h / 2 - 16, ap);
      ctx.beginPath(); ctx.moveTo(540, y0); ctx.lineTo(540, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(540, y1 + 14); ctx.lineTo(524, y1 - 6); ctx.lineTo(556, y1 - 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // pregunta de investigación
    const kq = spring(t - T.qcard, 2.8, 0.55);
    if (kq > 0.001) {
      ctx.save();
      if (popAt(Q3.x, Q3.y, kq)) {
        const done = clamp((t - T.ql[3] - 0.25) / 0.4);
        if (done > 0) {
          ctx.save();
          ctx.shadowColor = CEA.goldBright;
          ctx.shadowBlur = 34 * done;
          rr(ctx, Q3.x - Q3.w / 2, Q3.y - Q3.h / 2, Q3.w, Q3.h, 28);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.restore();
        }
        card(Q3.x, Q3.y, Q3.w, Q3.h, { r: 28, shadow: 0.45, stroke: (a, b) => goldBg(ctx, a, b), lw: 4 });
        text('PREGUNTA DE INVESTIGACIÓN', QX, Q3.y - Q3.h / 2 + 44, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
        // marcador de posición hasta el ejemplo
        const ph = 1 - clamp((t - T.ql[0] + 0.1) / 0.3);
        if (ph > 0) text('¿ … ?', Q3.x, Q3.y + 40, { size: 96, font: 'PF900', color: rgba(CEA.line, ph * (0.75 + 0.25 * Math.sin(t * 4))) });
        const hl = { v1: [prog(t, T.v1, 0.45), CEA.goldLight], v2: [prog(t, T.v2, 0.4), V2C], v2b: [prog(t, Math.max(T.v2 + 0.3, T.ql[3] + 0.15), 0.35), V2C] };
        QLINES.forEach((ln, i) => {
          const a = clamp((t - T.ql[i]) / 0.3);
          if (a <= 0) return;
          ctx.save();
          ctx.globalAlpha *= a;
          ctx.translate(0, (1 - a) * 12);
          richLine(QX, QLY[i], ln, { size: 44, font: 'M800', color: CEA.navy, hl });
          ctx.restore();
        });
        // etiquetas de variables
        const kv1 = spring(t - T.v1 - 0.15, 3, 0.5), kv2 = spring(t - T.v2 - 0.15, 3, 0.5);
        if (kv1 > 0.001) pill(ctx, 846, QLY[1] - 14, 'Variable 1', { size: 19, font: 'M800', bg: goldBg, fg: CEA.navyDeep, h: 38, scale: kv1 });
        if (kv2 > 0.001) pill(ctx, 846, QLY[3] - 14, 'Variable 2', { size: 19, font: 'M800', bg: V2C, fg: CEA.navyDeep, h: 38, scale: kv2 });
      }
      ctx.restore();
    }
    // clara ✓ · específica ✓
    [['Clara', T.clara], ['Específica', T.espec]].forEach(([lab, t0], i) => {
      const k = spring(t - t0, 3, 0.5);
      if (k <= 0.001) return;
      const x = i ? 660 : 420;
      const w = textW(lab, 26, 'M800') + 92;
      ctx.save();
      ctx.translate(x, 1036);
      ctx.scale(k, k);
      ctx.shadowColor = 'rgba(0,6,20,0.3)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      rr(ctx, -w / 2, -29, w, 58, 29);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      text(lab, -w / 2 + 62, 9, { size: 26, font: 'M800', color: CEA.navy, align: 'left' });
      ctx.restore();
      checkBadge(x + (-w / 2 + 30) * k, 1036, 17, prog(t, t0 + 0.05, 0.45));
    });
    sparkBurst(ctx, t, T.ql[3] + 0.3, Q3.x, Q3.y, { n: 12, dist: 420, color: CEA.goldBright, seed: 43, size: 17, dur: 0.8 });
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · comprueba la coherencia
  const C4 = { w: 940, h: 236 };
  const Q4Y = 594, O4Y = 936, CX = 152;
  const Q4L = [
    [{ s: '¿Cómo ' }, { s: 'se relaciona', key: 'r' }],
    [{ s: 'la ' }, { s: 'calidad del servicio', key: 'v1' }, { s: ' con' }],
    [{ s: 'la ' }, { s: 'satisfacción del cliente', key: 'v2' }, { s: '?' }],
  ];
  const O4L = [
    [{ s: 'Determinar ' }, { s: 'la relación', key: 'r' }, { s: ' entre' }],
    [{ s: 'la ' }, { s: 'calidad del servicio', key: 'v1' }, { s: ' y' }],
    [{ s: 'la ' }, { s: 'satisfacción del cliente', key: 'v2' }, { s: '.' }],
  ];
  const LINE_DY = [-16, 32, 80];

  function docCard(y, label, lines, t, { hl, glow = 0, dx = 0, rot = 0, icon }) {
    ctx.save();
    ctx.translate(540 + dx, y);
    ctx.rotate(rot);
    ctx.translate(-540, -y);
    if (glow > 0) {
      ctx.save();
      ctx.shadowColor = GREEN;
      ctx.shadowBlur = 36 * glow;
      rr(ctx, 540 - C4.w / 2, y - C4.h / 2, C4.w, C4.h, 26);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
    card(540, y, C4.w, C4.h, { r: 26, shadow: 0.45, stroke: glow > 0 ? rgba(GREEN, glow) : null, lw: 4 });
    text(label, CX + 64, y - C4.h / 2 + 42, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
    const boxes = lines.map((ln, i) => richLine(CX, y + LINE_DY[i], ln, { size: 34, font: 'M800', color: CEA.navy, hl }));
    ctx.restore();
    iconBadge(ctx, icon, CX + 24 + dx, y - C4.h / 2 + 34, 24, {});
    return boxes;
  }

  function sceneCoherencia(t) {
    if (t < T.q4 - 0.05 || t > T.out4 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out4);
    const vp = prog(t, T.vars, 0.45);
    const hl = { v1: [vp, CEA.goldLight], v2: [prog(t, T.vars + 0.2, 0.45), V2C], r: [prog(t, T.resp, 0.4), '#C9D5EA'] };
    const coh = clamp((t - T.coh) / 0.35);
    // conector pregunta → objetivo
    const lp = E.outCubic(prog(t, T.link, 0.45));
    if (lp > 0) {
      ctx.save();
      ctx.strokeStyle = coh > 0 ? GREEN : CEA.goldBright;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      const y0 = Q4Y + C4.h / 2 + 6, y1 = lerp(y0, O4Y - C4.h / 2 - 16, lp);
      ctx.beginPath(); ctx.moveTo(540, y0); ctx.lineTo(540, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(540, y1 + 14); ctx.lineTo(524, y1 - 6); ctx.lineTo(556, y1 - 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // pregunta
    let qb = null, ob = null;
    const kq = spring(t - T.q4, 2.8, 0.55);
    if (kq > 0.001) {
      ctx.save();
      if (popAt(540, Q4Y, kq)) qb = docCard(Q4Y, 'PREGUNTA', Q4L, t, { hl, glow: coh, icon: 'question' });
      ctx.restore();
    }
    // objetivo general: entra torcido y se alinea con «ambos»
    const ko = spring(t - T.obj, 2.8, 0.55);
    if (ko > 0.001) {
      const al = E.outBack(clamp((t - T.align) / 0.45));
      ctx.save();
      if (popAt(540, O4Y, ko)) ob = docCard(O4Y, 'OBJETIVO GENERAL', O4L, t, { hl, glow: coh, dx: lerp(70, 0, al), rot: lerp(0.035, 0, al), icon: 'target' });
      ctx.restore();
    }
    // las mismas variables: mismo color y misma etiqueta en ambas tarjetas
    [['V1', 1, goldBg, 0], ['V2', 2, V2C, 0.2]].forEach(([lab, li, col, d]) => {
      const kv = spring(t - T.vars - d - 0.15, 3, 0.5);
      if (kv <= 0.001) return;
      if (qb) pill(ctx, 908, Q4Y + LINE_DY[li] - 12, lab, { size: 18, font: 'M800', bg: col, fg: CEA.navyDeep, h: 34, scale: kv });
      if (ob) pill(ctx, 908, O4Y + LINE_DY[li] - 12, lab, { size: 18, font: 'M800', bg: col, fg: CEA.navyDeep, h: 34, scale: kv });
    });
    // «responde» y sello «coherentes»
    const kr = spring(t - T.resp, 3, 0.5);
    if (kr > 0.001) pill(ctx, 540, (Q4Y + O4Y) / 2, coh > 0.5 ? 'Coherentes' : 'Responde', { size: 22, font: 'M800', bg: coh > 0.5 ? GREEN : goldBg, fg: coh > 0.5 ? '#FFFFFF' : CEA.navyDeep, h: 46, scale: kr * (1 + 0.15 * Math.sin(Math.PI * coh)) });
    if (t > T.coh) {
      checkBadge(540 + C4.w / 2 - 26, Q4Y - C4.h / 2 + 24, 24, prog(t, T.coh, 0.45));
      checkBadge(540 + C4.w / 2 - 26, O4Y - C4.h / 2 + 24, 24, prog(t, T.coh + 0.1, 0.45));
    }
    sparkBurst(ctx, t, T.coh, 540, (Q4Y + O4Y) / 2, { n: 12, dist: 360, color: CEA.goldBright, seed: 59, size: 17, dur: 0.8 });
    ctx.restore();
  }

  // ------------------------------------------------------------ 5 · cierre: orienta toda tu investigación
  const COMP = { x: 540, y: 780, r: 150 };
  const CHIPS = [['Objetivos', 'target'], ['Metodología', 'flow'], ['Resultados', 'chart'], ['Conclusiones', 'flag']];
  const CHIP_POS = [[330, 1030], [750, 1030], [330, 1112], [750, 1112]];

  function compass(t, k) {
    const { x, y, r } = COMP;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = CEA.navyMid;
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 8;
    ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r);
    ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ctx.strokeStyle = i % 4 === 0 ? CEA.navy : CEA.line;
      ctx.lineWidth = i % 4 === 0 ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.68, -Math.cos(a) * r * 0.68); ctx.lineTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.stroke();
    }
    const settled = clamp((t - T.orient - 0.5) / 0.3);
    text('N', 0, -r * 0.42, { size: 30, font: 'M900', color: settled > 0.5 ? CEA.gold : CEA.navy });
    text('S', 0, r * 0.56, { size: 24, font: 'M800', color: CEA.muted });
    text('E', r * 0.5, 9, { size: 24, font: 'M800', color: CEA.muted });
    text('O', -r * 0.5, 9, { size: 24, font: 'M800', color: CEA.muted });
    // aguja: oscila y se orienta al norte con «orienta»
    let a;
    if (t < T.orient) a = 0.9 * Math.sin((t - T.s5) * 6.5) + 0.35 * Math.sin((t - T.s5) * 13);
    else {
      const a0 = 0.9 * Math.sin((T.orient - T.s5) * 6.5) + 0.35 * Math.sin((T.orient - T.s5) * 13);
      const d = t - T.orient;
      a = a0 * Math.exp(-4.5 * d) * Math.cos(12 * d);
    }
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath();
    ctx.fillStyle = CEA.red;
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath();
    ctx.fillStyle = CEA.navy;
    ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU);
    ctx.fillStyle = CEA.gold;
    ctx.fill();
    ctx.restore();
  }

  function sceneCierre(t) {
    if (t < T.s5 - 0.15 || t > T.end + 0.7) return;
    headline(ctx, { text: 'Un problema bien formulado', x: 540, y: 392, size: 62, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.l1, stagger: 0.08, ls: 0 }, t);
    headline(ctx, { text: '*orienta* toda tu investigación', x: 540, y: 480, size: 62, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.l2, stagger: 0.08, ls: 0 }, t);
    const k = spring(t - T.s5, 2.8, 0.55);
    if (k > 0.001) compass(t, k);
    const glow = clamp((t - T.orient - 0.4) / 0.4);
    if (glow > 0) {
      ctx.save();
      ctx.globalAlpha *= glow * 0.8;
      const g = ctx.createRadialGradient(COMP.x, COMP.y, COMP.r * 0.9, COMP.x, COMP.y, COMP.r * 1.6);
      g.addColorStop(0, 'rgba(241,203,110,0.4)');
      g.addColorStop(1, 'rgba(241,203,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(COMP.x - COMP.r * 1.7, COMP.y - COMP.r * 1.7, COMP.r * 3.4, COMP.r * 3.4);
      ctx.restore();
    }
    CHIPS.forEach(([lab, icon], i) => {
      const kc = spring(t - T.chips[i], 3, 0.5);
      if (kc <= 0.001) return;
      const [x, y] = CHIP_POS[i];
      pill(ctx, x, y, lab, { size: 26, font: 'M800', bg: '#FFFFFF', fg: CEA.navy, icon, iconColor: CEA.gold, h: 60, scale: kc });
    });
    sparkBurst(ctx, t, T.orient + 0.35, COMP.x, COMP.y, { n: 12, dist: 320, color: CEA.goldBright, seed: 89, size: 17, dur: 0.8 });
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  const endCard = (t) => drawEndCard(ctx, t, {
    tLogo: T.logo, tMarca: T.marca, slogan: 'Tu tesis empieza con|*una buena pregunta.*', tSlogan: T.slogan,
    sloganY: 824, sloganSize: 68, tWa: T.wa, waY: 1012, tWeb: T.web, webY: 1142,
  });

  // ------------------------------------------------------------ búho
  const BUHO_KEYS = [
    [-1, 'confundido'],                       // ¿No sabes cómo formular…?
    [M1.problema - 0.05, 'idea'],             // el «?» se vuelve lupa
    [M1.sigue - 0.05, 'feliz'],               // Sigue estos tres pasos
    [M2.identifica - 0.05, 'curioso'],        // la lupa recorre la situación
    [M2.datos - 0.05, 'sorprendido'],         // datos, dificultades, hechos
    [M2.ejemplo - 0.05, 'serio'],             // aumentan las quejas
    [S3.speechStart - 0.05, 'pensativo'],     // Segundo, convierte…
    [M3.clara - 0.05, 'feliz'],               // clara y específica
    [M3.calidad - 0.05, 'guino'],             // las variables
    [S4.speechStart - 0.05, 'serio'],         // Tercero, verifica…
    [M4.coherentes - 0.05, 'confiado'],       // ¡coherentes!
    [S5.speechStart - 0.05, 'feliz'],         // Un problema bien formulado…
    [M5.orienta - 0.05, 'emocionado'],        // …orienta toda tu investigación
    [T.logo, 'birrete'],                      // cierre de marca
  ];
  const SPARKS = [M1.problema, M2.concretos, M3.cliente + 0.3, M4.coherentes, M5.orienta + 0.3, M6.sigue - 0.1];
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
      sceneHook(t);
      sceneIdentifica(t);
      drawLupa(t);
      scenePregunta(t);
      sceneCoherencia(t);
      sceneCierre(t);
      stepHeader(ctx, t, { n: 1, title: 'Identifica el problema', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, title: 'Formula la pregunta', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, title: 'Comprueba la coherencia', tIn: T.h3, tOut: T.out4 });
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
  cue(T.title0 + 0.03, 'typing', { dur: T.title1 - T.title0, gain: 0.42 });
  cue(T.head, 'swipe', { gain: 0.35 });
  cue(T.qm, 'pop', { gain: 0.45 });
  cue(T.qm + 0.1, 'boing', { gain: 0.22 });
  cue(T.lupa, 'swoosh_up', { gain: 0.45 });
  cue(T.lupa + 0.12, 'shimmer', { gain: 0.4 });
  STEPS.forEach((s, i) => cue(T.steps + i * 0.12, 'pop', { pitch: 1 + i * 0.12, gain: 0.45, pan: [-0.4, 0, 0.4][i] }));
  cue(T.out1, 'swoosh_up', { gain: 0.35 });
  // 2 · identifica
  cue(T.h1, 'step', { gain: 0.6 });
  cue(T.panel, 'swipe', { gain: 0.45 });
  cue(T.scan0 + 0.2, 'scan', { dur: 1.7, gain: 0.35 });
  T.hl.forEach((th, i) => cue(th, 'blip', { pitch: 1 + i * 0.12, gain: 0.42, pan: [-0.45, 0, 0.45][i] }));
  T.hl.forEach((th, i) => cue(th + 0.08, 'pop', { pitch: 1.1 + i * 0.08, gain: 0.3, pan: [-0.45, 0, 0.45][i] }));
  cue(T.all, 'shimmer', { gain: 0.35 });
  cue(T.sit, 'whoosh', { dur: 0.45, gain: 0.4 });
  cue(T.sit + 0.2, 'pop_big', { gain: 0.45 });
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  // 3 · pregunta
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  cue(T.h2 + 0.15, 'pop', { gain: 0.4 });
  cue(T.arrow, 'swoosh_up', { gain: 0.4 });
  cue(T.qcard, 'pop_big', { gain: 0.45 });
  cue(T.clara, 'success_small', { gain: 0.4, pan: -0.3 });
  cue(T.espec, 'success_small', { pitch: 1.1, gain: 0.4, pan: 0.3 });
  T.ql.forEach((tq, i) => cue(tq, 'typing', { dur: 0.32, gain: 0.3 }));
  cue(T.v1, 'blip', { pitch: 1.1, gain: 0.35, pan: 0.4 });
  cue(T.v2, 'blip', { pitch: 1.25, gain: 0.35, pan: 0.4 });
  cue(T.ql[3] + 0.3, 'shimmer', { gain: 0.4 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  // 4 · coherencia
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  cue(T.q4, 'pop', { gain: 0.4 });
  cue(T.obj, 'swipe', { gain: 0.45, pan: 0.3 });
  cue(T.link, 'swoosh_up', { gain: 0.4 });
  cue(T.resp, 'pop', { pitch: 1.1, gain: 0.4 });
  cue(T.align, 'tap', { gain: 0.45 });
  cue(T.coh, 'success_small', { gain: 0.5 });
  cue(T.coh + 0.05, 'shimmer', { gain: 0.35 });
  cue(T.vars, 'blip', { pitch: 1.1, gain: 0.35, pan: -0.3 });
  cue(T.vars + 0.2, 'blip', { pitch: 1.25, gain: 0.35, pan: 0.3 });
  cue(T.out4, 'swoosh_up', { gain: 0.45 });
  // 5 · cierre
  cue(T.s5, 'pop_big', { gain: 0.4 });
  cue(T.orient, 'swoosh_up', { pitch: 1.1, gain: 0.35 });
  cue(T.orient + 0.35, 'shimmer', { gain: 0.45 });
  T.chips.forEach((tc, i) => cue(tc, 'pop', { pitch: 1 + i * 0.1, gain: 0.35, pan: i % 2 ? 0.35 : -0.35 }));
  // 6 · marca
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.follow, 'pop', { pitch: 1.25, gain: 0.5 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_problema_40s_9x16.mp4' };
}
