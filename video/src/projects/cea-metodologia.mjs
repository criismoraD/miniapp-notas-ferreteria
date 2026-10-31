// GROUP CEA · Video 3 «¿Cómo elegir la metodología de tu tesis?» (1080 × 1920, ≈ 44 s).
// Acompaña el búho de GROUP CEA (PNG que cambia de expresión de vez en cuando; aquí estrena confundido,
// idea, riendo, preocupado, confiado y birrete). Escenas, sincronizadas con la locución:
//  1) Gancho: hoja «Capítulo 3 · METODOLOGÍA» con la pregunta de investigación, que se divide en dos rutas
//     (rombo de decisión) hacia CUANTITATIVA y CUALITATIVA; «depende» las balancea y se resalta la pregunta.
//  2) Ruta 1 · Enfoque cuantitativo: una tabla de datos (horas de estudio vs. nota) marca sus variables y se
//     transforma en gráfico de barras, porcentajes y diagrama de dispersión con recta de regresión; chips de
//     procedimientos estadísticos (media, correlación, regresión, p < 0,05).
//  3) Ruta 2 · Enfoque cualitativo: grabadora de entrevista (la onda sigue la voz); las respuestas salen en
//     burbujas de diálogo y se ordenan en categorías (experiencias, opiniones, significados); técnicas:
//     entrevistas, observación y análisis de documentos → «según los objetivos del estudio».
//  4) ¿Cuál elegir? · Toma la decisión: cuatro tarjetas (pregunta, objetivos, tipo de información,
//     orientaciones de tu universidad) se conectan con el nodo METODOLOGÍA → «elegida con criterio».
//  5) Cierre: letrero de rutas; «Más fácil» se tacha y «La que responde a tu investigación» se ilumina.
//  6) Logo GROUP CEA + «Investiga con criterio.» + WhatsApp 997 489 442 + grupoceaperu.com;
//     el búho, con birrete, dice «¡Síguenos!».
import { clamp, E, lerp, prog, spring, popInOut, rgba, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, burstRings, circleReveal } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, registerCeaFonts, loadCeaLogos, bgNavy, brandBug, stepHeader, goldGrad } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { endCard as drawEndCard, owlBubble } from '../lib/cea/cierre.mjs';
import { ICONS, iconBadge, curve, pointOn, arrow, paperSheet, textBars, pill, stamp, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const GREEN = '#2FA866';
const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_cuanti'), S3 = seg('s3_cuali');
  const S4 = seg('s4_decide'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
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
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);   // balanceo suave y pico que habla

  // ------------------------------------------------------------ tiempos
  const T = {};
  // 1 · gancho
  T.sheetIn = -0.3;
  T.title0 = 0.3;                       // se escribe «METODOLOGÍA»
  T.title1 = 1.0;
  T.qline = 1.0;                        // recuadro de la pregunta de investigación
  T.split = M1.cuantitativa - 0.3;      // la hoja sube y se abre el diagrama
  T.fork = M1.cuantitativa - 0.14;      // rombo de decisión
  T.r1 = M1.cuantitativa;               // ruta 1
  T.r2 = M1.cualitativa;                // ruta 2
  T.warn = M1.o;                        // música: golpe del dilema («…o cualitativa?»)
  T.qm = M1.pregunta_fin - 0.35;        // signos de duda
  T.resp = M1.respuesta;                // el «?» del rombo se vuelve lupa
  T.dep = M1.depende;                   // las rutas se balancean
  T.hlq = M1.quieras - 0.05;            // se resalta la pregunta («lo que quieras investigar»)
  T.flow = M1.investigar;               // puntos que recorren las rutas
  T.out1 = S2.speechStart - 0.5;        // zoom hacia la ruta cuantitativa
  // 2 · ruta 1: enfoque cuantitativo
  T.h1 = S2.speechStart - 0.16;
  T.step1 = T.h1;
  T.tab = M2.el + 0.12;
  T.rows = [0, 1, 2, 3, 4].map((i) => T.tab + 0.4 + i * 0.13);
  T.medir = M2.medir - 0.05;            // se marcan las columnas
  T.vars = M2.variables + 0.05;         // «VARIABLE X / Y»
  T.toBars = M2.analizar - 0.05;        // la tabla se transforma en gráficos
  T.pct = M2.numericos - 0.12;          // porcentajes
  T.sc = M2.evaluar - 0.08;             // diagrama de dispersión
  T.reg = M2.relaciones + 0.22;         // recta de regresión
  T.proc = M2.procedimientos - 0.35;    // «Procedimientos estadísticos»
  T.chips = [M2.procedimientos - 0.25, M2.procedimientos + 0.1, M2.estadisticos - 0.12, M2.estadisticos + 0.22];
  T.out2 = S3.speechStart - 0.42;
  // 3 · ruta 2: enfoque cualitativo
  T.h2 = S3.speechStart - 0.26;
  T.rec = M3.el + 0.05;                 // grabadora
  T.recOn = M3.cualitativo + 0.05;      // ● REC
  T.bub = [M3.permite - 0.05, M3.permite + 0.2, M3.comprender + 0.05];   // salen las respuestas
  T.cat = [M3.experiencias, M3.opiniones, M3.significados];               // se ordenan en categorías
  T.meth = [M3.entrevistas - 0.05, M3.observaciones - 0.05, M3.analisis - 0.05];
  T.segun = M3.segun - 0.05;
  T.obj = M3.objetivos;
  T.out3 = S4.speechStart - 0.25;
  // 4 · ¿cuál elegir? toma la decisión
  T.h3 = S4.speechStart - 0.12;
  T.node = M4.elegir - 0.1;             // nodo METODOLOGÍA
  T.c = [M4.pregunta - 0.05, M4.objetivos - 0.05, M4.tipo - 0.05, M4.orientaciones - 0.05];
  T.sel = M4.metodologicas + 0.38;      // la metodología queda elegida
  T.out4 = S5.speechStart - 0.27;
  // 5 · cierre del contenido
  T.s5 = S5.speechStart;
  T.signL = M5.no - 0.05;               // letrero «Más fácil»
  T.tempt = M5.solo;                    // tienta…
  T.xEasy = M5.facil + 0.05;            // …y se tacha
  T.elige = M5.elige - 0.1;             // «Elige con criterio»
  T.signR = M5.elige;                   // «La que responde a tu investigación»
  T.okR = M5.mejor;
  T.done = M5.investigacion;
  T.recuerda = S5.speechStart - 0.15;   // música: quiebre
  T.build = M5.elige - 0.35;            // música: subida
  // 6 · marca
  T.end = S6.speechStart - 0.42;
  T.logo = T.end + 0.3;
  T.marca = T.logo + 0.05;
  T.slogan = T.logo + 0.7;
  T.follow = M6.siguenos - 0.05;
  T.wa = T.slogan + 0.55;
  T.web = T.wa + 0.35;
  T.final = END - 1.35;
  T.morph = T.step1;                    // música: la intro tensa dura hasta la ruta 1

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

  /** Insignia verde con visto que se dibuja (p 0..1). */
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
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    checkStroke(ctx, 0, 0, r * 1.15, clamp(p * 1.6 - 0.2), '#FFFFFF', r * 0.26);
    ctx.restore();
  }

  /** Insignia circular (como iconBadge) con un dibujo propio. */
  function badgeWith(x, y, r, k, draw) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = CEA.navyMid;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = r * 0.09;
    ctx.strokeStyle = goldGrad(ctx, -r, -r, r, r);
    ctx.stroke();
    draw(r * 1.15);
    ctx.restore();
  }

  /** Punto dorado luminoso (flujo por las rutas y conectores). */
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

  // ------------------------------------------------------------ 1 · gancho: una pregunta, dos rutas
  const SHEET = { x: 540, y: 690, w: 560, h: 640 };
  const SHEET_UP = { y: 556, s: 0.62 };
  const FORK = { x: 540, y: 884, r: 64 };
  const ROUTE = [
    { x: 282, y: 1092, label: 'CUANTITATIVA', sub: 'Números y medición', icon: 'chart', side: -1 },
    { x: 798, y: 1092, label: 'CUALITATIVA', sub: 'Experiencias y significados', icon: 'bubble', side: 1 },
  ];
  const QM = [[116, 640, 80, -0.2], [964, 628, 72, 0.22], [104, 942, 62, 0.16], [978, 930, 66, -0.18]];
  const TITLE = 'METODOLOGÍA';

  function sheetState(t) {
    const pin = spring(t - T.sheetIn, 2.3, 0.62);
    const up = E.inOutCubic(prog(t, T.split, 0.55));
    const sc = lerp(0.65, 1, pin) * lerp(1, SHEET_UP.s, up);
    const y = lerp(SHEET.y, SHEET_UP.y, up) + (1 - pin) * 120;
    const rot = lerp(-0.035, 0, up) * pin + Math.sin(t * 0.9) * 0.005;
    return { y, sc, rot, a: clamp((t - T.sheetIn) / 0.2), up };
  }

  function sheetContent(t) {
    const ca = clamp((t - T.title0 + 0.15) / 0.3);
    text('CAPÍTULO 3', 0, -214, { size: 26, font: 'M700', color: rgba(CEA.muted, ca), ls: 8 });
    ctx.fillStyle = goldBg(ctx, -50, 50);
    rr(ctx, -40 * ca, -194, 80 * ca, 5, 2.5);
    ctx.fill();
    // título que se escribe
    const tw = textW(TITLE, 58, 'M900', 1);
    const n = Math.round(TITLE.length * clamp((t - T.title0) / (T.title1 - T.title0)));
    const part = TITLE.slice(0, n);
    ctx.save();
    ctx.font = '58px M900';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'left';
    ctx.fillStyle = CEA.navy;
    ctx.fillText(part, -tw / 2, -114);
    if (t > T.title0 - 0.2 && t < T.split && Math.floor(t * 3.4) % 2 === 0) {
      ctx.fillStyle = CEA.gold;
      ctx.fillRect(-tw / 2 + ctx.measureText(part).width + 6, -160, 6, 54);
    }
    ctx.restore();
    const ul = E.outCubic(prog(t, T.title1 + 0.02, 0.4));
    if (ul > 0) {
      ctx.fillStyle = goldBg(ctx, -tw / 2, tw / 2);
      rr(ctx, -tw / 2, -88, tw * ul, 9, 4.5);
      ctx.fill();
    }
    // la pregunta de investigación
    const qa = E.outCubic(prog(t, T.qline, 0.35));
    if (qa > 0) {
      ctx.save();
      ctx.globalAlpha *= qa;
      ctx.translate(0, (1 - qa) * 20);
      text('PREGUNTA DE INVESTIGACIÓN', 0, -18, { size: 21, font: 'M800', color: CEA.navyLight, ls: 3 });
      rr(ctx, -232, 10, 464, 132, 22);
      ctx.fillStyle = CEA.navySoft;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgba(CEA.navyLight, 0.35);
      ctx.stroke();
      const hp = E.outCubic(prog(t, T.hlq, 0.5));
      if (hp > 0) {
        ctx.fillStyle = rgba(CEA.goldBright, 0.75);
        rr(ctx, -168, 38, 336 * hp, 76, 14);
        ctx.fill();
      }
      ctx.font = '70px PF900';
      ctx.fillStyle = CEA.navy;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¿', -196, 80);
      ctx.fillText('?', 196, 80);
      textBars(ctx, -150, 52, [300, 230], { h: 15, gap: 38, color: rgba(CEA.navy, 0.3) });
      ctx.restore();
    }
    textBars(ctx, -232, 196, [464, 420, 444, 300], { h: 12, gap: 30, color: CEA.line });
  }

  function seesaw(t, i) {
    const p = prog(t, T.dep, 1.25);
    if (p <= 0 || p >= 1) return 0;
    return Math.sin((t - T.dep) * 7.5) * 20 * Math.sin(Math.PI * p) * (i === 0 ? -1 : 1);
  }

  function routeCard(r, x, y, k) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    const s = lerp(0.4, 1, k);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(k * 2.5);
    card(0, 0, 424, 166, { r: 30, fill: CEA.navyMid, stroke: (a, b) => goldBg(ctx, a, b), lw: 4, shadow: 0.45 });
    text(r.label, 0, 26, { size: 36, font: 'M900', color: '#FFFFFF', ls: 2 });
    text(r.sub, 0, 64, { size: 23, font: 'M600', color: CEA.goldBright });
    ctx.restore();
    iconBadge(ctx, r.icon, x, y - 84, 46, { scale: k });
  }

  function diamond(t) {
    if (t < T.fork) return;
    const k = spring(t - T.fork, 3, 0.5);
    const fl = prog(t, T.resp, 0.36);
    const sx = fl > 0 && fl < 1 ? Math.max(0.03, Math.abs(Math.cos(Math.PI * fl))) : 1;
    const lens = fl >= 0.5;
    const pulse = 1 + 0.06 * Math.sin((t - T.qm) * 9) * clamp((t - T.qm) / 0.3) * (1 - clamp((t - T.resp) / 0.2));
    ctx.save();
    ctx.translate(FORK.x, FORK.y);
    ctx.scale(k * sx * pulse, k * pulse);
    ctx.save();
    ctx.rotate(Math.PI / 4);
    const d = FORK.r / Math.SQRT2;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    rr(ctx, -d, -d, d * 2, d * 2, 12);
    ctx.fillStyle = lens ? '#FFFFFF' : CEA.navyMid;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5;
    ctx.strokeStyle = goldGrad(ctx, -d, -d, d, d);
    ctx.stroke();
    ctx.restore();
    if (lens) {
      ICONS.search(ctx, 70, CEA.navy);
    } else {
      ctx.font = '64px PF900';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = CEA.goldBright;
      ctx.fillText('?', 0, 4);
    }
    ctx.restore();
  }

  function sceneHook(t) {
    if (t > T.out1 + 0.6) return;
    const z = E.inQuad(prog(t, T.out1, 0.5));
    const zx = ROUTE[0].x, zy = ROUTE[0].y - 30;
    ctx.save();
    ctx.globalAlpha *= 1 - clamp((t - T.out1) / 0.38);
    ctx.translate(zx, zy);
    ctx.scale(1 + 1.6 * z, 1 + 1.6 * z);
    ctx.translate(-zx, -zy);

    const st = sheetState(t);
    paperSheet(ctx, SHEET.x, st.y, SHEET.w, SHEET.h, { rot: st.rot, scale: st.sc, alpha: st.a });
    ctx.save();
    ctx.globalAlpha *= st.a;
    ctx.translate(SHEET.x, st.y);
    ctx.rotate(st.rot);
    ctx.scale(st.sc, st.sc);
    sheetContent(t);
    ctx.restore();

    // tallo: hoja → rombo
    const stemTop = st.y + (SHEET.h / 2) * st.sc - 4;
    const sp = E.outCubic(prog(t, T.split + 0.32, 0.25));
    if (sp > 0) {
      ctx.save();
      ctx.strokeStyle = CEA.goldLight;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(540, stemTop); ctx.lineTo(540, lerp(stemTop, FORK.y - FORK.r, sp)); ctx.stroke();
      ctx.restore();
    }
    // rutas y tarjetas
    ROUTE.forEach((r, i) => {
      const tr = [T.r1, T.r2][i];
      if (t < tr) return;
      const dy = seesaw(t, i);
      const cv = curve([FORK.x + r.side * FORK.r, FORK.y], [r.x, r.y - 132 + dy], r.side * -0.32);
      arrow(ctx, cv, E.outCubic(prog(t, tr, 0.42)), { color: CEA.goldLight, lw: 7, head: 24, dash: [16, 13] });
      for (let j = 0; j < 3; j++) {
        const fp = prog(t, T.flow + j * 0.15, 0.55);
        if (fp > 0 && fp < 1) {
          const [px, py] = pointOn(cv, E.inOutCubic(fp));
          glowDot(px, py, 10, Math.sin(Math.PI * fp) * 1.4);
        }
      }
      routeCard(r, r.x, r.y + dy, spring(t - tr - 0.2, 3, 0.52));
    });
    diamond(t);
    // dudas
    QM.forEach(([qx, qy, qs, qr], i) => {
      const k = popInOut(t, T.qm + i * 0.09, T.resp + 0.1 + i * 0.05, 3.2, 0.42, 0.3);
      if (k > 0.001) questionMark(ctx, qx, qy + Math.sin(t * 2.2 + i) * 8, qs, { rot: qr + Math.sin(t * 3 + i) * 0.05, scale: k, gold: i % 2 === 1 });
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 2 · ruta 1: enfoque cuantitativo
  const TAB = { x: 540, y: 744, w: 900, h: 410 };
  const TT = TAB.y - TAB.h / 2;                           // 509
  const HEAD = TT + 60;                                   // fila de encabezados
  const ROWH = 56;
  const rowC = (i) => HEAD + 54 + ROWH / 2 + i * ROWH;
  const COLS = [
    { h: 'N.°', x: 170, w: 120 },
    { h: 'Edad', x: 330, w: 150 },
    { h: 'Horas de estudio', x: 576, w: 280 },
    { h: 'Nota', x: 840, w: 190 },
  ];
  const DATA = [[1, 21, 6, 13], [2, 24, 9, 16], [3, 22, 4, 11], [4, 27, 11, 18], [5, 23, 7, 14]];
  const BARC = { x: 300, y: 759, w: 460, h: 430 };
  const BASE = 914;
  const barX = (i) => 132 + i * 74;
  const barH = (v) => (v / 20) * 250;
  const DON = { x: 790, y: 649, w: 400, h: 210 };
  const SCC = { x: 790, y: 870, w: 400, h: 210 };
  const PTS = [[1.5, 9.6], [2.6, 10.1], [3.4, 11.8], [4.3, 11.2], [5.2, 12.9], [6.1, 13.4], [6.9, 14.8], [7.8, 14.1], [8.7, 16.2], [9.6, 16.6], [10.5, 17.9]];
  const spx = (h) => -160 + (h / 12) * 330;
  const spy = (v) => 82 - ((v - 8) / 12) * 120;
  const CHIPS = ['Media', 'Correlación', 'Regresión', 'p < 0,05'];

  function tableDraw(t) {
    const { x, w, h } = TAB;
    card(x, TAB.y, w, h, { r: 28, shadow: 0.45 });
    ctx.save();
    rr(ctx, x - w / 2, TT, w, h, 28);
    ctx.clip();
    ctx.fillStyle = CEA.lineSoft;
    ctx.fillRect(x - w / 2, TT, w, 60);
    ctx.fillStyle = CEA.navy;
    ctx.fillRect(x - w / 2, HEAD, w, 54);
    for (let i = 1; i < 5; i += 2) {
      ctx.fillStyle = 'rgba(42,91,170,0.06)';
      ctx.fillRect(x - w / 2, HEAD + 54 + i * ROWH, w, ROWH);
    }
    ctx.restore();
    [CEA.red, CEA.goldLight, GREEN].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(x - w / 2 + 34 + i * 26, TT + 30, 8, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
    });
    text('Base de datos · encuesta', x - w / 2 + 126, TT + 39, { size: 25, font: 'M700', color: CEA.navy, align: 'left' });
    pill(ctx, x + w / 2 - 22, TT + 30, 'n = 120', { size: 20, font: 'M800', bg: CEA.navy, fg: '#FFFFFF', align: 'right', h: 38 });
    COLS.forEach((c) => text(c.h, c.x, HEAD + 36, { size: 23, font: 'M800', color: '#FFFFFF' }));
    DATA.forEach((row, i) => {
      const ra = E.outCubic(prog(t, T.rows[i], 0.3));
      if (ra <= 0) return;
      row.forEach((v, j) => {
        if (j === 3 && t > T.toBars) return;               // la nota vuela a las barras
        text(String(v), COLS[j].x + (1 - ra) * 30, rowC(i) + 10, { size: 28, font: j === 0 ? 'M600' : 'M700', color: rgba(j === 0 ? CEA.muted : CEA.navy, ra) });
      });
    });
    // variables que se miden
    const hv = E.outCubic(prog(t, T.medir, 0.4));
    if (hv > 0) {
      [2, 3].forEach((j, n) => {
        const c = COLS[j];
        ctx.save();
        ctx.globalAlpha *= hv;
        ctx.lineWidth = 5;
        ctx.strokeStyle = goldGrad(ctx, c.x - c.w / 2, 0, c.x + c.w / 2, 0);
        rr(ctx, c.x - c.w / 2, HEAD - 6, c.w, 54 + 5 * ROWH + 12, 18);
        ctx.stroke();
        ctx.restore();
        const kk = spring(t - T.vars - n * 0.12, 3, 0.5);
        pill(ctx, c.x, TT + h + 2, n === 0 ? 'VARIABLE X' : 'VARIABLE Y', { size: 20, font: 'M800', bg: goldBg, fg: CEA.navyDeep, h: 42, ls: 2, scale: kk });
      });
    }
  }

  function chartsDraw(t) {
    // gráfico de barras
    const kb = clamp((t - T.toBars - 0.1) / 0.35);
    if (kb > 0) {
      ctx.save();
      ctx.globalAlpha *= kb;
      card(BARC.x, BARC.y, BARC.w, BARC.h, { r: 28, shadow: 0.4 });
      const lx = BARC.x - BARC.w / 2 + 30, ty = BARC.y - BARC.h / 2;
      text('GRÁFICO DE BARRAS', lx, ty + 48, { size: 19, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
      text('Nota por estudiante', lx, ty + 80, { size: 22, font: 'M600', color: CEA.muted, align: 'left' });
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = CEA.lineSoft;
      for (const v of [5, 10, 15, 20]) {
        const gy = BASE - barH(v);
        ctx.beginPath(); ctx.moveTo(112, gy); ctx.lineTo(500, gy); ctx.stroke();
      }
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(112, BASE); ctx.lineTo(500, BASE); ctx.stroke();
      ctx.restore();
    }
    // las celdas «Nota» vuelan desde la tabla y se convierten en barras
    DATA.forEach((row, i) => {
      const v = row[3];
      const p = E.inOutCubic(prog(t, T.toBars + i * 0.05, 0.62));
      const bh = barH(v);
      const tx = barX(i) + 25, ty = BASE - bh / 2;
      const cx = lerp(COLS[3].x, tx, p), cy = lerp(rowC(i), ty, p) - Math.sin(Math.PI * p) * 70;
      const w = lerp(150, 50, p), h = lerp(44, bh, p);
      const q = clamp((p - 0.25) / 0.4);
      ctx.save();
      ctx.shadowColor = 'rgba(0,6,20,0.25)';
      ctx.shadowBlur = 12 * Math.sin(Math.PI * p);
      rr(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(12, w / 2));
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha *= 1 - q;
      ctx.fill();
      ctx.globalAlpha = q;
      ctx.fillStyle = goldGrad(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
      ctx.fill();
      ctx.restore();
      if (p < 0.45) text(String(v), cx, cy + 10, { size: 28, font: 'M700', color: rgba(CEA.navy, 1 - p / 0.45) });
      const la = clamp((p - 0.8) / 0.2) * clamp((t - T.toBars - 0.1) / 0.35);
      if (la > 0) {
        text(String(v), tx, BASE - bh - 14, { size: 24, font: 'M800', color: rgba(CEA.navy, la) });
        text(String(i + 1), tx, BASE + 30, { size: 18, font: 'M600', color: rgba(CEA.muted, la) });
      }
    });
    // porcentajes
    const kd = spring(t - T.pct, 3, 0.55);
    if (kd > 0.001) {
      ctx.save();
      ctx.translate(DON.x, DON.y);
      ctx.scale(lerp(0.5, 1, kd), lerp(0.5, 1, kd));
      ctx.globalAlpha *= clamp(kd * 2.5);
      card(0, 0, DON.w, DON.h, { r: 26, shadow: 0.4 });
      text('PORCENTAJES', -DON.w / 2 + 26, -DON.h / 2 + 40, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
      const v = 0.72 * E.outCubic(prog(t, T.pct + 0.15, 0.9));
      const cx = -100, cy = 18, r = 56;
      ctx.lineWidth = 22;
      ctx.strokeStyle = CEA.lineSoft;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
      if (v > 0.005) {
        ctx.lineCap = 'round';
        ctx.strokeStyle = goldGrad(ctx, cx - r, cy - r, cx + r, cy + r);
        ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * v); ctx.stroke();
      }
      text(`${Math.round(v * 100)} %`, cx, cy + 10, { size: 27, font: 'M900', color: CEA.navy });
      text('Aprobados', 0, cy - 2, { size: 30, font: 'M800', color: CEA.navy, align: 'left' });
      text('del total', 0, cy + 32, { size: 22, font: 'M600', color: CEA.muted, align: 'left' });
      ctx.restore();
    }
    // diagrama de dispersión + regresión
    const ks = spring(t - T.sc, 3, 0.55);
    if (ks > 0.001) {
      ctx.save();
      ctx.translate(SCC.x, SCC.y);
      ctx.scale(lerp(0.5, 1, ks), lerp(0.5, 1, ks));
      ctx.globalAlpha *= clamp(ks * 2.5);
      card(0, 0, SCC.w, SCC.h, { r: 26, shadow: 0.4 });
      text('DIAGRAMA DE DISPERSIÓN', -SCC.w / 2 + 26, -SCC.h / 2 + 40, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-162, -40); ctx.lineTo(-162, 84); ctx.lineTo(172, 84); ctx.stroke();
      PTS.forEach(([h, v], i) => {
        const kp = spring(t - T.sc - 0.15 - i * 0.045, 3.5, 0.5);
        if (kp <= 0.001) return;
        ctx.beginPath(); ctx.arc(spx(h), spy(v), 9 * kp, 0, TAU);
        ctx.fillStyle = CEA.navyLight;
        ctx.fill();
      });
      const rp = E.outCubic(prog(t, T.reg, 0.5));
      if (rp > 0) {
        const x0 = spx(1), y0 = spy(8.4 + 0.88), x1 = spx(11.4), y1 = spy(8.4 + 0.88 * 11.4);
        ctx.strokeStyle = CEA.gold;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, rp), lerp(y0, y1, rp)); ctx.stroke();
        pill(ctx, -72, -18, 'r = 0,82', { size: 19, font: 'M800', bg: goldBg, fg: CEA.navyDeep, h: 36, scale: spring(t - T.reg - 0.35, 3, 0.5) });
      }
      ctx.restore();
    }
  }

  function sceneCuanti(t) {
    if (t < T.tab - 0.05 || t > T.out2 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out2);
    const mp = E.inOutCubic(prog(t, T.toBars, 0.6));
    if (mp < 1) {
      const k = spring(t - T.tab, 2.8, 0.55);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2) * (1 - mp);
      ctx.translate(TAB.x, TAB.y);
      const s = lerp(0.6, 1, k) * lerp(1, 0.94, mp);
      ctx.scale(s, s);
      ctx.translate(-TAB.x, -TAB.y);
      tableDraw(t);
      ctx.restore();
    }
    if (t > T.toBars) chartsDraw(t);
    // procedimientos estadísticos
    const pa = E.outCubic(prog(t, T.proc, 0.35));
    if (pa > 0) text('Procedimientos estadísticos', 540, 1036 + (1 - pa) * 16, { size: 28, font: 'M700', color: rgba(CEA.goldBright, pa) });
    const ws = CHIPS.map((c) => textW(c, 28, 'M800') + 28 * 1.3);
    const gap = 18;
    let cx = 540 - (ws.reduce((a, b) => a + b, 0) + gap * (CHIPS.length - 1)) / 2;
    CHIPS.forEach((c, i) => {
      const k = spring(t - T.chips[i], 3, 0.5);
      pill(ctx, cx + ws[i] / 2, 1098, c, { size: 28, font: 'M800', bg: i === 3 ? goldBg : '#FFFFFF', fg: i === 3 ? CEA.navyDeep : CEA.navy, h: 62, scale: k });
      cx += ws[i] + gap;
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · ruta 2: enfoque cualitativo
  const REC = { x: 226, y: 688, w: 236, h: 396 };
  const CAT_X = 712, CAT_W = 520, CAT_H = 112;
  const CAT = [
    { y: 556, name: 'EXPERIENCIAS', quote: '«Al inicio me sentí perdida.»', color: CEA.gold, wait: [600, 940] },
    { y: 688, name: 'OPINIONES', quote: '«El horario no me ayuda.»', color: CEA.navyLight, wait: [862, 900] },
    { y: 820, name: 'SIGNIFICADOS', quote: '«Estudiar es superarme.»', color: GREEN, wait: [782, 1022] },
  ];
  const METH = [
    { x: 196, icon: 'mic', l1: 'Entrevistas' },
    { x: 540, icon: 'eye', l1: 'Observación' },
    { x: 884, icon: 'article', l1: 'Análisis de', l2: 'documentos' },
  ];
  const METH_Y = 1062;
  const OBJ_Y = 1202;

  function recorder(t) {
    if (t < T.rec) return;
    const k = spring(t - T.rec, 2.8, 0.55);
    const { x, y, w, h } = REC;
    ctx.save();
    ctx.translate(x, y);
    const s = lerp(0.6, 1, k) * (1 + 0.04 * Math.sin(Math.PI * clamp((t - T.meth[0]) / 0.4)));
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(k * 2);
    // cuerpo
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
    rr(ctx, -w / 2, -h / 2, w, h, 46);
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, '#1A4A8F');
    g.addColorStop(1, CEA.navyDeep);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = goldGrad(ctx, -w / 2, -h / 2, w / 2, h / 2);
    ctx.stroke();
    ctx.restore();
    // rejilla del micrófono
    const my = -h / 2 + 80;
    ctx.beginPath(); ctx.arc(0, my, 56, 0, TAU);
    ctx.fillStyle = '#0A2550';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = CEA.goldLight;
    ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, my, 48, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let gy = -48, row = 0; gy <= 48; gy += 13, row++) {
      for (let gx = -52; gx <= 52; gx += 14) {
        ctx.beginPath(); ctx.arc(gx + (row % 2 ? 7 : 0), my + gy, 3.4, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
    // pantalla
    const sy = 30;
    rr(ctx, -94, sy - 64, 188, 128, 16);
    ctx.fillStyle = '#061430';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.stroke();
    const on = t > T.recOn;
    if (on) {
      const blinkOn = Math.floor((t - T.recOn) * 2.2) % 2 === 0;
      ctx.beginPath(); ctx.arc(-68, sy - 40, 8, 0, TAU);
      ctx.fillStyle = blinkOn ? '#FF4D4D' : 'rgba(255,77,77,0.3)';
      ctx.fill();
      text('REC', -54, sy - 33, { size: 19, font: 'M800', color: '#FFFFFF', align: 'left', ls: 1 });
      const secs = Math.floor(t - T.recOn) + 12;
      text(`00:${String(secs).padStart(2, '0')}`, 80, sy - 33, { size: 19, font: 'M700', color: CEA.goldBright, align: 'right' });
    }
    // onda: sigue la voz de la locución
    for (let i = 0; i < 14; i++) {
      const bx = -79 + i * 12.2;
      const e = on ? talkAt(t - i * 0.035) : 0;
      const bh = 6 + (on ? e * 44 + 5 * Math.abs(Math.sin(t * 9 + i * 1.7)) : 0);
      rr(ctx, bx - 3.5, sy + 16 - bh / 2, 7, bh, 3.5);
      ctx.fillStyle = CEA.goldBright;
      ctx.fill();
    }
    // botones
    [[-62, '#E8564B'], [0, CEA.goldLight], [62, '#DDE6F4']].forEach(([bx, c]) => {
      ctx.beginPath(); ctx.arc(bx, h / 2 - 70, 21, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Burbuja de diálogo (m = 0) que se convierte en tarjeta de categoría (m = 1). */
  function respCard(c, x, y, m, k, t) {
    const w = lerp(172, CAT_W, m), h = lerp(86, CAT_H, m);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.save();
    ctx.shadowColor = 'rgba(0,6,20,0.35)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, -w / 2, -h / 2, w, h, Math.min(lerp(43, 22, m), h / 2));
    ctx.fill();
    if (m < 1) {
      ctx.globalAlpha *= 1 - m;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 26, h / 2 - 10);
      ctx.lineTo(-w / 2 - 8, h / 2 + 22);
      ctx.lineTo(-w / 2 + 58, h / 2 - 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    if (m < 0.5) {
      for (let d = 0; d < 3; d++) {
        const bob = Math.sin(t * 9 - d * 0.9) * 5;
        ctx.beginPath(); ctx.arc(-30 + d * 30, bob, 9, 0, TAU);
        ctx.fillStyle = rgba(c.color, 1 - m * 2);
        ctx.fill();
      }
    }
    const ca = clamp((m - 0.55) / 0.45);
    if (ca > 0) {
      ctx.save();
      ctx.globalAlpha *= ca;
      ctx.save();
      rr(ctx, -w / 2, -h / 2, w, h, 22);
      ctx.clip();
      ctx.fillStyle = c.color;
      ctx.fillRect(-w / 2, -h / 2, 14, h);
      ctx.restore();
      text(c.name, -w / 2 + 38, -14, { size: 21, font: 'M900', color: c.color, align: 'left', ls: 3 });
      text(c.quote, -w / 2 + 38, 32, { size: 28, font: 'PF800i', color: CEA.navy, align: 'left' });
      ctx.restore();
    }
    ctx.restore();
  }

  function sceneCuali(t) {
    if (t < T.rec - 0.05 || t > T.out3 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out3);
    // «entrevistas»: la grabadora se conecta con su técnica
    const lp = E.outCubic(prog(t, T.meth[0] + 0.12, 0.3));
    if (lp > 0) {
      ctx.save();
      ctx.strokeStyle = CEA.goldLight;
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 9]);
      ctx.beginPath(); ctx.moveTo(REC.x - 15, REC.y + REC.h / 2 + 4); ctx.lineTo(REC.x - 15, lerp(REC.y + REC.h / 2 + 4, METH_Y - 108, lp)); ctx.stroke();
      ctx.restore();
    }
    recorder(t);
    burstRings(ctx, t, T.meth[0], REC.x, REC.y, { color: CEA.goldLight, n: 2, maxR: 280, lw: 5 });
    // respuestas: burbujas que se ordenan en categorías
    CAT.forEach((c, i) => {
      const tb = T.bub[i];
      if (t < tb) return;
      const fly = E.outCubic(prog(t, tb, 0.5));
      const sx = REC.x + 60, sy = REC.y - 130;
      let x = lerp(sx, c.wait[0], fly) + Math.sin(t * 1.6 + i * 2) * 6 * fly;
      let y = lerp(sy, c.wait[1], fly) - Math.sin(Math.PI * fly) * 60 + Math.cos(t * 1.9 + i) * 6 * fly;
      const m = E.inOutCubic(prog(t, T.cat[i], 0.5));
      x = lerp(x, CAT_X, m);
      y = lerp(y, c.y, m);
      respCard(c, x, y, m, lerp(0.3, 1, spring(t - tb, 3, 0.55)), t);
    });
    // técnicas
    METH.forEach((m, i) => {
      const k = spring(t - T.meth[i], 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      ctx.translate(m.x, METH_Y);
      ctx.scale(lerp(0.5, 1, k), lerp(0.5, 1, k));
      ctx.globalAlpha *= clamp(k * 2.5);
      card(0, 0, 304, 132, { r: 26, fill: CEA.navyMid, stroke: (a, b) => goldBg(ctx, a, b), lw: 3, shadow: 0.45 });
      if (m.l2) {
        text(m.l1, 0, 22, { size: 27, font: 'M800', color: '#FFFFFF' });
        text(m.l2, 0, 54, { size: 27, font: 'M800', color: '#FFFFFF' });
      } else {
        text(m.l1, 0, 40, { size: 29, font: 'M800', color: '#FFFFFF' });
      }
      ctx.restore();
      if (m.icon === 'eye') {
        const b = (tt) => { const p = prog(t, tt, 0.24); return p > 0 && p < 1 ? Math.abs(Math.cos(Math.PI * p)) : 1; };
        const open = Math.min(b(T.meth[1] + 0.5), b(T.meth[1] + 1.9), b(T.meth[1] + 3.3));
        badgeWith(m.x, METH_Y - 66, 40, k, (s) => ICONS.eye(ctx, s, '#FFFFFF', open));
      } else {
        iconBadge(ctx, m.icon, m.x, METH_Y - 66, 40, { scale: k });
      }
    });
    // según los objetivos del estudio
    const ko = spring(t - T.segun, 3, 0.5);
    if (ko > 0.001) {
      METH.forEach((m, i) => {
        const cp = E.outCubic(prog(t, T.segun + 0.05 + i * 0.06, 0.3));
        if (cp <= 0) return;
        const x0 = m.x, y0 = METH_Y + 68, x1 = [380, 540, 700][i], y1 = OBJ_Y - 30;
        ctx.save();
        ctx.strokeStyle = CEA.goldLight;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, cp), lerp(y0, y1, cp)); ctx.stroke();
        ctx.restore();
      });
      pill(ctx, 540, OBJ_Y, 'Según los objetivos del estudio', { size: 27, font: 'M800', bg: goldBg, fg: CEA.navyDeep, icon: 'target', iconColor: CEA.navyDeep, h: 64, scale: ko });
      sparkBurst(ctx, t, T.obj, 540, OBJ_Y, { n: 10, dist: 300, color: CEA.goldBright, seed: 23, size: 16, dur: 0.7 });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · ¿cuál elegir? toma la decisión
  const NODE = { x: 540, y: 822, w: 424, h: 170 };
  const CW = 480, CH = 150;
  const CRIT = [
    { x: 272, y: 578, icon: 'question', t1: 'Pregunta', t2: 'de investigación', a: [352, 655], b: [450, 735] },
    { x: 808, y: 578, icon: 'target', t1: 'Objetivos', t2: 'general y específicos', a: [728, 655], b: [630, 735] },
    { x: 272, y: 1066, icon: 'database', t1: 'Tipo de información', t2: '¿números o significados?', a: [352, 989], b: [450, 909] },
    { x: 808, y: 1066, icon: 'university', t1: 'Orientaciones', t2: 'metodológicas de tu universidad', a: [728, 989], b: [630, 909] },
  ];
  const LINKS = CRIT.map((c, i) => curve(c.a, c.b, i % 3 === 0 ? 0.18 : -0.18));

  function sceneDecide(t) {
    if (t < T.node - 0.05 || t > T.out4 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out4);
    const selP = clamp((t - T.sel) / 0.3);
    // conectores tarjeta → metodología
    CRIT.forEach((c, i) => {
      const t0 = T.c[i] + 0.3;
      if (t < t0) return;
      arrow(ctx, LINKS[i], E.outCubic(prog(t, t0, 0.4)), { color: selP > 0 ? CEA.goldBright : CEA.goldLight, lw: 6 + 2 * selP, head: 20, dash: [12, 10] });
      const tf = t0 + 0.45;
      if (t > tf && t < T.sel + 0.6) {
        const ph = ((t - tf) / 1.1) % 1;
        const [px, py] = pointOn(LINKS[i], ph);
        glowDot(px, py, 8, Math.sin(Math.PI * ph) * 1.3);
      }
    });
    // nodo METODOLOGÍA
    const kn = spring(t - T.node, 2.8, 0.55);
    if (kn > 0.001) {
      ctx.save();
      ctx.translate(NODE.x, NODE.y);
      const pulse = 1 + 0.05 * Math.sin(Math.PI * clamp((t - T.sel) / 0.35));
      const s = lerp(0.5, 1, kn) * pulse;
      ctx.scale(s, s);
      ctx.globalAlpha *= clamp(kn * 2.5);
      if (selP > 0) {
        ctx.save();
        ctx.shadowColor = CEA.goldBright;
        ctx.shadowBlur = 60 * selP;
        rr(ctx, -NODE.w / 2, -NODE.h / 2, NODE.w, NODE.h, 32);
        ctx.fillStyle = CEA.navyMid;
        ctx.fill();
        ctx.restore();
      }
      card(0, 0, NODE.w, NODE.h, { r: 32, fill: CEA.navyMid, stroke: (a, b) => goldBg(ctx, a, b), lw: 5, shadow: 0.5 });
      text('METODOLOGÍA', 0, -12, { size: 38, font: 'M900', color: '#FFFFFF', ls: 3 });
      const oa = 1 - selP;
      if (oa > 0) {
        const u = 0.5 + 0.5 * Math.sin((t - T.node) * 3.2);
        const hx = lerp(-98, 98, u);
        ctx.save();
        ctx.globalAlpha *= oa;
        rr(ctx, hx - 88, 22, 176, 44, 22);
        ctx.fillStyle = rgba(CEA.goldBright, 0.22);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = CEA.goldLight;
        ctx.stroke();
        text('Cuantitativa', -98, 52, { size: 22, font: 'M700', color: '#FFFFFF' });
        text('Cualitativa', 98, 52, { size: 22, font: 'M700', color: '#FFFFFF' });
        ctx.restore();
      }
      const kp = spring(t - T.sel - 0.1, 3, 0.5);
      if (kp > 0.001) pill(ctx, 0, 44, 'ELEGIDA CON CRITERIO', { size: 21, font: 'M800', bg: goldBg, fg: CEA.navyDeep, h: 46, ls: 2, scale: kp });
      ctx.restore();
      if (t > T.sel) checkBadge(NODE.x + NODE.w / 2 - 12, NODE.y - NODE.h / 2 + 10, 26, prog(t, T.sel + 0.05, 0.45), CEA.gold);
      burstRings(ctx, t, T.sel, NODE.x, NODE.y, { color: CEA.goldLight, n: 2, maxR: 380, lw: 6 });
      sparkBurst(ctx, t, T.sel, NODE.x, NODE.y, { n: 12, dist: 330, color: CEA.goldBright, seed: 41, size: 20, dur: 0.85 });
    }
    // cuatro tarjetas que revisas
    CRIT.forEach((c, i) => {
      const k = spring(t - T.c[i], 3, 0.52);
      if (k <= 0.001) return;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(lerp(0.5, 1, k), lerp(0.5, 1, k));
      ctx.globalAlpha *= clamp(k * 2.5);
      card(0, 0, CW, CH, { r: 26, shadow: 0.42 });
      text(c.t1, -122, -4, { size: 30, font: 'M800', color: CEA.navy, align: 'left' });
      text(c.t2, -122, 32, { size: 21, font: 'M600', color: CEA.muted, align: 'left' });
      ctx.restore();
      iconBadge(ctx, c.icon, c.x - 178, c.y, 42, { scale: k });
      checkBadge(c.x + CW / 2 - 30, c.y - CH / 2 + 30, 18, prog(t, T.c[i] + 0.4, 0.45));
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 5 · cierre: el letrero de rutas
  const POLE = { x: 540, top: 606, bot: 1236 };
  const SIGN_L = { cx: 332, cy: 718, w: 452, h: 128 };
  const SIGN_R = { cx: 772, cy: 960, w: 524, h: 170 };

  function signPath(cx, cy, w, h, dir) {
    const tip = 54, r = 16;
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    ctx.beginPath();
    if (dir < 0) {
      ctx.moveTo(x0, cy);
      ctx.lineTo(x0 + tip, y0);
      ctx.lineTo(x1 - r, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + r);
      ctx.lineTo(x1, y1 - r); ctx.quadraticCurveTo(x1, y1, x1 - r, y1);
      ctx.lineTo(x0 + tip, y1);
    } else {
      ctx.moveTo(x1, cy);
      ctx.lineTo(x1 - tip, y1);
      ctx.lineTo(x0 + r, y1); ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
      ctx.lineTo(x0, y0 + r); ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
      ctx.lineTo(x1 - tip, y0);
    }
    ctx.closePath();
  }

  function sceneCierre(t) {
    if (t < T.signL - 0.15 || t > T.end + 0.7) return;
    headline(ctx, { text: 'No elijas por lo *fácil*', x: 540, y: 400, size: 78, font: 'PF800i', color: '#FFFFFF', hl: '#FF8E80', tIn: T.s5 - 0.1, stagger: 0.08, ls: 0, tOut: T.elige - 0.38 }, t);
    headline(ctx, { text: 'Elige con *criterio*', x: 540, y: 400, size: 82, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.elige, stagger: 0.1, ls: 0 }, t);
    const kp = spring(t - T.signL, 2.6, 0.6);
    if (kp <= 0.001) return;
    // poste
    ctx.save();
    ctx.fillStyle = 'rgba(0,8,30,0.35)';
    ctx.beginPath(); ctx.ellipse(POLE.x, POLE.bot, 120 * clamp(kp), 18 * clamp(kp), 0, 0, TAU); ctx.fill();
    const topY = lerp(POLE.bot, POLE.top, kp);
    const g = ctx.createLinearGradient(POLE.x - 14, 0, POLE.x + 14, 0);
    g.addColorStop(0, '#C9D3E3');
    g.addColorStop(0.5, '#FFFFFF');
    g.addColorStop(1, '#AEB9CC');
    ctx.fillStyle = g;
    rr(ctx, POLE.x - 13, topY, 26, POLE.bot - topY, 10);
    ctx.fill();
    ctx.fillStyle = goldBg(ctx, POLE.x - 20, POLE.x + 20);
    ctx.beginPath(); ctx.arc(POLE.x, topY, 20, 0, TAU); ctx.fill();
    ctx.restore();
    // letrero «Más fácil»: tienta, se tacha y se cae
    const kl = spring(t - T.signL - 0.25, 3, 0.5);
    if (kl > 0.001) {
      const wig = t > T.tempt && t < T.xEasy ? Math.sin((t - T.tempt) * 14) * 0.07 * Math.exp(-(t - T.tempt) * 1.6) : 0;
      const droop = E.outBack(clamp((t - T.xEasy - 0.15) / 0.5));
      ctx.save();
      ctx.translate(POLE.x, SIGN_L.cy);
      ctx.rotate(wig - 0.24 * droop);
      ctx.scale(kl, kl);
      ctx.translate(-POLE.x, -SIGN_L.cy);
      ctx.globalAlpha *= 1 - 0.35 * clamp(droop);
      ctx.save();
      ctx.shadowColor = 'rgba(0,6,20,0.4)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      signPath(SIGN_L.cx, SIGN_L.cy, SIGN_L.w, SIGN_L.h, -1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 4;
      ctx.strokeStyle = CEA.line;
      ctx.stroke();
      const lx = SIGN_L.cx + 22;
      text('Más fácil', lx, SIGN_L.cy + 17, { size: 50, font: 'M900', color: CEA.navy });
      const sp = E.outCubic(prog(t, T.xEasy + 0.12, 0.3));
      if (sp > 0) {
        const tw = textW('Más fácil', 50, 'M900') + 24;
        ctx.strokeStyle = CEA.red;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(lx - tw / 2, SIGN_L.cy); ctx.lineTo(lx - tw / 2 + tw * sp, SIGN_L.cy); ctx.stroke();
      }
      stamp(ctx, SIGN_L.cx - 154, SIGN_L.cy, 32, prog(t, T.xEasy, 0.35), { kind: 'x', lw: 12 });
      ctx.restore();
    }
    // letrero «La que responde a tu investigación»
    sparkBurst(ctx, t, T.done, SIGN_R.cx, SIGN_R.cy, { n: 12, dist: 340, color: CEA.goldBright, seed: 53, size: 20, dur: 0.85 });
    const kr = E.outBack(clamp((t - T.signR) / 0.45));
    if (kr > 0.001) {
      const ax = POLE.x - 20;
      ctx.save();
      ctx.translate(ax, SIGN_R.cy);
      ctx.scale(Math.max(0.02, kr), 1);
      ctx.translate(-ax, -SIGN_R.cy);
      const glow = t > T.okR ? 0.6 + 0.4 * Math.sin((t - T.okR) * 5) : 0;
      ctx.save();
      ctx.shadowColor = glow > 0 ? CEA.goldBright : 'rgba(0,6,20,0.4)';
      ctx.shadowBlur = 24 + 34 * glow;
      ctx.shadowOffsetY = glow > 0 ? 0 : 10;
      signPath(SIGN_R.cx, SIGN_R.cy, SIGN_R.w, SIGN_R.h, 1);
      ctx.fillStyle = goldGrad(ctx, SIGN_R.cx - SIGN_R.w / 2, SIGN_R.cy - SIGN_R.h / 2, SIGN_R.cx + SIGN_R.w / 2, SIGN_R.cy + SIGN_R.h / 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      text('La que responde a', SIGN_R.cx - 24, SIGN_R.cy - 12, { size: 36, font: 'M700', color: CEA.navyDeep });
      text('tu investigación', SIGN_R.cx - 24, SIGN_R.cy + 38, { size: 39, font: 'M900', color: CEA.navyDeep });
      ctx.restore();
      checkBadge(SIGN_R.cx + SIGN_R.w / 2 - 74, SIGN_R.cy - SIGN_R.h / 2 - 4, 30, prog(t, T.okR, 0.45));
    }
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  const endCard = (t) => drawEndCard(ctx, t, {
    tLogo: T.logo, tMarca: T.marca, slogan: 'Investiga con|*criterio.*', tSlogan: T.slogan,
    sloganY: 824, sloganSize: 76, tWa: T.wa, waY: 1012, tWeb: T.web, webY: 1142,
  });

  // ------------------------------------------------------------ búho
  const BUHO_KEYS = [
    [-1, 'confundido'],                       // ¿No sabes si… cuantitativa o cualitativa?
    [M1.respuesta - 0.05, 'idea'],            // La respuesta depende… (+ foco)
    [S2.speechStart - 0.05, 'feliz'],         // ruta 1
    [M2.medir - 0.05, 'pensativo'],           // medir variables, analizar datos
    [M2.relaciones + 0.25, 'sorprendido'],    // ¡la recta de regresión!
    [S3.speechStart - 0.05, 'feliz'],         // ruta 2
    [M3.experiencias - 0.05, 'curioso'],      // escucha las respuestas
    [M3.significados - 0.05, 'riendo'],
    [M3.entrevistas - 0.05, 'guino'],         // entrevistas
    [M3.analisis - 0.05, 'pensativo'],        // análisis de documentos
    [S4.speechStart - 0.05, 'serio'],         // Antes de elegir, revisa…
    [M4.objetivos - 0.1, 'curioso'],
    [M4.orientaciones - 0.1, 'confiado'],     // …y la metodología queda elegida
    [S5.speechStart - 0.05, 'preocupado'],    // No elijas solo porque parece más fácil
    [M5.elige - 0.1, 'emocionado'],           // Elige la que responda mejor…
    [T.logo, 'birrete'],                      // cierre de marca: búho graduado
  ];
  const SPARKS = [M1.respuesta - 0.05, T.sel, M5.elige - 0.1, M6.siguenos - 0.1];
  const OWL = { x: 540, y: 1716, w: 470 };

  /** Foco encendido sobre la cabeza del búho mientras tiene la idea. */
  function ideaBulb(t) {
    const k = popInOut(t, M1.respuesta + 0.08, S2.speechStart - 0.3, 3.2, 0.42, 0.3);
    if (k <= 0.001) return;
    const x = OWL.x + 230, y = OWL.y - 434 + Math.sin(t * 2.1) * 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.2 + Math.sin(t * 3) * 0.05);
    ctx.scale(k, k);
    const g = ctx.createRadialGradient(0, -10, 4, 0, -10, 92);
    g.addColorStop(0, 'rgba(255,226,140,0.9)');
    g.addColorStop(0.45, 'rgba(241,203,110,0.35)');
    g.addColorStop(1, 'rgba(241,203,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -10, 92, 0, TAU); ctx.fill();
    ctx.strokeStyle = CEA.goldBright;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.44;
      const r0 = 56, r1 = 70 + 5 * Math.sin(t * 8 + i);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, -10 + Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, -10 + Math.sin(a) * r1); ctx.stroke();
    }
    ctx.fillStyle = '#FFE38A';
    ctx.beginPath(); ctx.arc(0, -12, 27, 0, TAU); ctx.fill();
    ICONS.bulb(ctx, 104);
    ctx.restore();
  }

  function drawOwl(t) {
    const enter = spring(t + 0.45, 2.4, 0.6);
    const onEnd = t > T.end + 0.3;
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, voice: VOICE, enter, glow: onEnd ? 0.4 : 1, shadow: onEnd ? 0.6 : 1 });
    ideaBulb(t);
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
      sceneCuanti(t);
      sceneCuali(t);
      sceneDecide(t);
      sceneCierre(t);
      stepHeader(ctx, t, { n: 1, label: 'RUTA 1', title: 'Enfoque cuantitativo', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, label: 'RUTA 2', title: 'Enfoque cualitativo', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, label: '¿CUÁL ELEGIR?', title: 'Toma la decisión', tIn: T.h3, tOut: T.out4 });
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
  cue(T.qline, 'blip', { pitch: 0.9, gain: 0.35 });
  cue(T.split, 'whoosh', { dur: 0.45, gain: 0.5 });
  cue(T.fork, 'pop_big', { gain: 0.5 });
  cue(T.r1, 'swoosh_up', { gain: 0.42, pan: -0.4 });
  cue(T.r1 + 0.22, 'pop', { pitch: 1.0, gain: 0.5, pan: -0.45 });
  cue(T.r2, 'swoosh_up', { pitch: 1.1, gain: 0.42, pan: 0.4 });
  cue(T.r2 + 0.22, 'pop', { pitch: 1.12, gain: 0.5, pan: 0.45 });
  QM.forEach((q, i) => cue(T.qm + i * 0.09, 'pop', { pitch: 0.95 + i * 0.1, gain: 0.26, pan: q[0] < 540 ? -0.5 : 0.5 }));
  cue(T.resp, 'swipe', { gain: 0.4 });
  cue(T.resp + 0.18, 'focus', { gain: 0.4 });
  cue(T.dep, 'boing', { gain: 0.22 });
  cue(T.hlq, 'scribble', { dur: 0.45, gain: 0.3 });
  cue(T.flow, 'shimmer', { gain: 0.3 });
  cue(T.out1, 'whoosh', { dur: 0.55, gain: 0.7 });
  // 2 · ruta 1
  cue(T.h1, 'step', { gain: 0.6 });
  cue(T.tab, 'swipe', { gain: 0.5 });
  cue(T.rows[0], 'typing', { dur: 0.65, gain: 0.3 });
  cue(T.medir, 'focus', { gain: 0.35 });
  cue(T.vars, 'pop', { pitch: 1.0, gain: 0.42, pan: 0.15 });
  cue(T.vars + 0.12, 'pop', { pitch: 1.15, gain: 0.42, pan: 0.4 });
  cue(T.toBars, 'whoosh', { dur: 0.4, gain: 0.45 });
  cue(T.toBars + 0.25, 'ticks', { dur: 0.45, gain: 0.3, pan: -0.4 });
  cue(T.pct, 'pop', { gain: 0.42, pan: 0.4 });
  cue(T.pct + 0.15, 'ticks', { dur: 0.8, gain: 0.25, pan: 0.4 });
  cue(T.sc, 'pop', { pitch: 1.1, gain: 0.42, pan: 0.4 });
  cue(T.sc + 0.15, 'ticks', { dur: 0.5, gain: 0.25, pan: 0.4 });
  cue(T.reg, 'swoosh_up', { gain: 0.35, pan: 0.4 });
  cue(T.reg + 0.35, 'success_small', { gain: 0.4, pan: 0.3 });
  T.chips.forEach((tc, i) => cue(tc, 'pop', { pitch: 1 + i * 0.1, gain: 0.45, pan: [-0.45, -0.15, 0.15, 0.45][i] }));
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  // 3 · ruta 2
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  cue(T.rec, 'pop_big', { gain: 0.5, pan: -0.4 });
  cue(T.recOn, 'mic_on', { gain: 0.55, pan: -0.4 });
  T.bub.forEach((tb, i) => cue(tb, 'pop', { pitch: 1.05 + i * 0.1, gain: 0.38, pan: 0.2 + i * 0.1 }));
  T.cat.forEach((tc, i) => {
    cue(tc, 'swipe', { pitch: 1 + i * 0.08, gain: 0.35, pan: 0.35 });
    cue(tc + 0.3, 'blip', { pitch: 1 + i * 0.12, gain: 0.35, pan: 0.35 });
  });
  T.meth.forEach((tm, i) => cue(tm, 'pop', { pitch: 1 + i * 0.1, gain: 0.5, pan: [-0.5, 0, 0.5][i] }));
  cue(T.meth[1] + 0.5, 'tap', { gain: 0.3 });
  cue(T.segun, 'swoosh_up', { gain: 0.4 });
  cue(T.obj, 'success_small', { gain: 0.45 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  // 4 · ¿cuál elegir?
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  cue(T.node, 'pop_big', { gain: 0.5 });
  T.c.forEach((tc, i) => {
    const pan = i % 2 ? 0.45 : -0.45;
    cue(tc, 'pop', { pitch: 1 + i * 0.1, gain: 0.5, pan });
    cue(tc + 0.3, 'swipe', { pitch: 1.1, gain: 0.25, pan: pan * 0.6 });
    cue(tc + 0.42, 'blip', { pitch: 1.1 + i * 0.1, gain: 0.3, pan });
  });
  cue(T.sel, 'success', { gain: 0.5 });
  cue(T.sel + 0.05, 'shimmer', { gain: 0.4 });
  cue(T.out4, 'swoosh_up', { gain: 0.45 });
  // 5 · cierre
  cue(T.signL, 'pop', { gain: 0.45 });
  cue(T.signL + 0.25, 'pop', { pitch: 1.1, gain: 0.42, pan: -0.4 });
  cue(T.tempt, 'boing', { gain: 0.3, pan: -0.4 });
  cue(T.xEasy, 'impact', { gain: 0.45, pan: -0.3 });
  cue(T.xEasy + 0.12, 'scribble', { dur: 0.35, gain: 0.35, pan: -0.3 });
  cue(T.signR, 'swoosh_up', { gain: 0.5, pan: 0.35 });
  cue(T.okR, 'success_small', { gain: 0.45, pan: 0.4 });
  cue(T.done, 'shimmer', { gain: 0.55 });
  cue(T.done + 0.05, 'success_small', { gain: 0.35 });
  // 6 · marca
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.follow, 'pop', { pitch: 1.25, gain: 0.5 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_metodologia_44s_9x16.mp4' };
}
