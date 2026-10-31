// GROUP CEA · Video 5 «¿Cómo prepararte para sustentar tu tesis?» (1080 × 1920, ≈ 44 s). Último de la serie.
// Acompaña el búho de GROUP CEA (pico que habla en las 13 expresiones, balanceo suave). Escenas, sincronizadas
// con la locución (estilo: diapositivas, cronómetro, checklist y preguntas del jurado):
//  1) Gancho: pantalla de proyección «PASO FINAL · SUSTENTACIÓN» junto a un cronómetro en cuenta regresiva y
//     signos de interrogación; «con anticipación» (calendario ✓) y «marca la diferencia» (✓ dorado).
//  2) Paso 1 · Domina tu investigación: Problema, Objetivos, Metodología y Resultados se iluminan en secuencia;
//     cada bloque recibe su «¿Por qué?»; «Memorizar diapositivas» ✗ frente a «Comprender cada decisión» ✓.
//  3) Paso 2 · Prepara tus diapositivas: una diapositiva saturada de texto se limpia (68 %, palabras clave y un
//     gráfico legible); debajo, la secuencia Problema → … → Conclusiones con los hallazgos destacados.
//  4) Paso 3 · Simula las preguntas: un jurado de tres hace preguntas (método, resultados, limitaciones,
//     conclusiones); la respuesta se arma con Argumento + Evidencia → Conclusión, dentro del tiempo.
//  5) Cierre: «La seguridad se construye con preparación y práctica» + checklist de los tres pasos.
//  6) Logo GROUP CEA + «Prepárate para tu sustentación con GROUP CEA.» + servicios (diapositivas, simulacro)
//     + WhatsApp 997 489 442 (late con «¡Escríbenos!») + grupoceaperu.com; el búho dice «¡Escríbenos!».
import { clamp, E, lerp, prog, spring, popInOut, rgba, rng, noise, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, burstRings, circleReveal } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, registerCeaFonts, loadCeaLogos, bgNavy, brandBug, stepHeader, goldGrad } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { endCard as drawEndCard, owlBubble } from '../lib/cea/cierre.mjs';
import { ICONS, iconBadge, curve, pointOn, arrow, pill, stamp, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const GREEN = '#2FA866';
const SCREEN_BORDER = '#0B1E44';
const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_domina'), S3 = seg('s3_diapositivas');
  const S4 = seg('s4_preguntas'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
  const M1 = S1.marks, M2 = S2.marks, M3 = S3.marks, M4 = S4.marks, M5 = S5.marks, M6 = S6.marks;
  const END = tl.duration;
  const VOICE = voiceCurves(tl.env.narradora, tl.envRate);   // balanceo suave y pico que habla

  // ------------------------------------------------------------ tiempos
  const T = {};
  // 1 · gancho
  T.screen = -0.3;                      // pantalla de proyección
  T.title0 = 0.3;                       // se escribe «SUSTENTACIÓN»
  T.title1 = 1.0;
  T.watch = M1.acerca - 0.1;            // cronómetro
  T.warn = M1.preocupa;                 // música: tensión
  T.qm = M1.preocupa;                   // preguntas
  T.calm = M1.prepararte - 0.05;        // calendario ✓
  T.diff = M1.marca;                    // ✓ dorado en la pantalla
  T.out1 = S2.speechStart - 0.45;
  // 2 · domina tu investigación
  T.h1 = S2.speechStart - 0.15;
  T.step1 = T.h1;
  T.ghost = T.h1 + 0.3;                 // bloques atenuados
  T.lit = [M2.problema - 0.05, M2.objetivos - 0.05, M2.metodologia - 0.05, M2.resultados - 0.05];
  T.why = [0, 1, 2, 3].map((i) => M2.por - 0.1 + i * 0.2);
  T.dec = M2.decision + 0.1;            // los «¿por qué?» se confirman
  T.vs = M2.no - 0.1;                   // memorizar vs comprender
  T.memo = M2.memorizar;                // ✗ a memorizar
  T.out2 = S3.speechStart - 0.42;
  // 3 · prepara tus diapositivas
  T.h2 = S3.speechStart - 0.25;
  T.sat = T.h2 + 0.3;                   // diapositiva saturada
  T.warnTag = M3.diapositivas + 0.15;   // «Demasiado texto»
  T.clean = M3.claras;                  // se limpia
  T.keys = M3.poco - 0.05;              // 68 % y palabras clave
  T.graph = M3.graficos - 0.05;         // gráfico legible
  T.okSlide = M3.legibles + 0.35;
  T.thumbs = M3.organiza;               // secuencia de la presentación
  T.proc = M3.proceso - 0.15;           // línea del proceso
  T.star = M3.destacar;                 // hallazgos destacados
  T.out3 = S4.speechStart - 0.3;
  // 4 · simula las preguntas
  T.h3 = S4.speechStart - 0.12;
  T.jury = M4.practica - 0.1;
  T.q = [M4.metodologia - 0.05, M4.resultados - 0.05, M4.limitaciones - 0.05, M4.conclusiones - 0.05];
  T.ans = M4.ensaya - 0.05;             // tarjeta «Tu respuesta»
  T.blk = [M4.respuestas + 0.3, M4.sustentadas - 0.05, M4.investigacion - 0.05];
  T.ansOk = M4.investigacion + 0.45;
  T.time = M4.dentro - 0.05;            // barra de tiempo
  T.timeOk = M4.establecido + 0.25;
  T.out4 = S5.speechStart - 0.3;
  // 5 · cierre del contenido
  T.s5 = S5.speechStart;
  T.l1 = M5.la;
  T.chk = [0, 1, 2].map((i) => M5.seguridad + 0.15 + i * 0.32);
  T.l2 = M5.preparacion - 0.15;
  T.shield = M5.preparacion;
  T.glow = M5.practica;
  T.recuerda = S5.speechStart - 0.15;   // música: quiebre (Am breve: el cierre dura menos de 3 s)
  T.brk = 0.9;
  T.build = M5.preparacion - 0.2;       // música: subida
  // 6 · marca
  T.end = S6.speechStart - 0.42;
  T.logo = T.end + 0.3;
  T.marca = T.logo + 0.05;
  T.slogan = T.logo + 0.7;
  T.wa = T.slogan + 0.55;
  T.web = T.wa + 0.35;
  T.svc = [M6.diapositivas - 0.1, M6.practicar - 0.1];
  T.cta = M6.escribenos;
  T.follow = T.cta - 0.05;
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

  /** Cronómetro analógico: aro azul, botón dorado, arco de tiempo restante, aguja y lectura digital. */
  function stopwatch(x, y, r, { k = 1, angle = 0, arc = 1, label = '15:00', calm = 0, alpha = 1 } = {}) {
    if (k <= 0.001 || alpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.fillStyle = goldGrad(ctx, -r * 0.2, 0, r * 0.2, 0);
    rr(ctx, -r * 0.16, -r * 1.3, r * 0.32, r * 0.22, r * 0.06);
    ctx.fill();
    ctx.fillRect(-r * 0.07, -r * 1.12, r * 0.14, r * 0.16);
    ctx.save();
    ctx.rotate(Math.PI / 4);
    rr(ctx, -r * 0.08, -r * 1.16, r * 0.16, r * 0.18, r * 0.05);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = CEA.navyMid;
    ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    // arco de tiempo restante
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.09;
    ctx.strokeStyle = calm > 0.5 ? GREEN : CEA.goldLight;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.92, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(arc));
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = CEA.navy;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.lineWidth = i % 3 === 0 ? r * 0.05 : r * 0.025;
      const r0 = i % 3 === 0 ? r * 0.64 : r * 0.7;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); ctx.lineTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); ctx.stroke();
    }
    text(label, 0, r * 0.42, { size: r * 0.22, font: 'M800', color: CEA.navy });
    ctx.save();
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.strokeStyle = CEA.red;
    ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.moveTo(0, r * 0.14); ctx.lineTo(0, -r * 0.66); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU);
    ctx.fillStyle = CEA.gold;
    ctx.fill();
    ctx.restore();
  }

  /** Cuenta regresiva: ticks cada 0,5 s desde t0 (aguja con pequeño rebote). */
  function countdown(t, t0, from = 15 * 60) {
    const n = Math.max(0, Math.floor((t - t0) / 0.5));
    const f = clamp(((t - t0) / 0.5) - n);
    const s = Math.max(0, from - n);
    const label = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const angle = (n + E.outBack(clamp(f / 0.35))) * (TAU / 60);
    return { label, angle, arc: s / from };
  }

  // ------------------------------------------------------------ 1 · gancho
  const SCR = { x: 540, y: 640, w: 760, h: 428 };
  const QM = [[150, 560, 76, -0.2], [935, 520, 66, 0.22], [120, 900, 60, 0.16], [600, 1080, 58, -0.15], [960, 1110, 54, 0.2]];
  const WATCH = { x: 830, y: 990, r: 118 };
  const CAL = { x: 270, y: 1010 };

  function projector(t) {
    const k = spring(t - T.screen, 2.3, 0.62);
    const pOut = E.inCubic(prog(t, T.out1, 0.4));
    if (k <= 0.001 || pOut >= 1) return;
    const { x, y, w, h } = SCR;
    ctx.save();
    ctx.globalAlpha *= clamp((t - T.screen) / 0.2) * (1 - pOut);
    ctx.translate(x, y - pOut * 40);
    const s = lerp(0.6, 1, k) * (1 - 0.1 * pOut);
    ctx.scale(s, s);
    // trípode
    ctx.strokeStyle = '#8FA3C7';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, h / 2); ctx.lineTo(0, h / 2 + 120);
    ctx.moveTo(0, h / 2 + 70); ctx.lineTo(-120, h / 2 + 170);
    ctx.moveTo(0, h / 2 + 70); ctx.lineTo(120, h / 2 + 170);
    ctx.stroke();
    // tubo superior
    rr(ctx, -w / 2 - 26, -h / 2 - 34, w + 52, 26, 13);
    ctx.fillStyle = '#D9E2F1';
    ctx.fill();
    // pantalla
    ctx.save();
    ctx.shadowColor = 'rgba(0,6,20,0.5)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.fillStyle = SCREEN_BORDER;
    ctx.fill();
    ctx.restore();
    rr(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    // diapositiva de portada
    ctx.fillStyle = goldBg(ctx, -w / 2 + 12, w / 2);
    ctx.fillRect(-w / 2 + 12, -h / 2 + 12, w - 24, 14);
    const ca = clamp((t - T.title0 + 0.15) / 0.3);
    text('PASO FINAL', 0, -88, { size: 24, font: 'M700', color: rgba(CEA.muted, ca), ls: 8 });
    const TITLE = 'SUSTENTACIÓN';
    const tw = textW(TITLE, 68, 'M900', 1);
    const n = Math.round(TITLE.length * clamp((t - T.title0) / (T.title1 - T.title0)));
    const part = TITLE.slice(0, n);
    ctx.save();
    ctx.font = '68px M900';
    ctx.letterSpacing = '1px';
    ctx.textAlign = 'left';
    ctx.fillStyle = CEA.navy;
    ctx.fillText(part, -tw / 2, -6);
    if (t > T.title0 - 0.2 && t < T.title1 + 0.4 && Math.floor(t * 3.4) % 2 === 0) {
      ctx.fillStyle = CEA.gold;
      ctx.fillRect(-tw / 2 + ctx.measureText(part).width + 6, -58, 6, 62);
    }
    ctx.restore();
    const sub = E.outCubic(prog(t, T.title1, 0.4));
    if (sub > 0) {
      text('de tesis', 0, 56 + (1 - sub) * 10, { size: 44, font: 'PF800i', color: rgba(CEA.gold, sub) });
      ctx.fillStyle = goldBg(ctx, -tw / 2, tw / 2);
      rr(ctx, -tw / 2, 78, tw * sub, 6, 3);
      ctx.fill();
    }
    // pie de diapositiva
    ctx.fillStyle = CEA.line;
    rr(ctx, -w / 2 + 50, h / 2 - 60, 200, 12, 6); ctx.fill();
    rr(ctx, -w / 2 + 50, h / 2 - 40, 140, 10, 5); ctx.fill();
    text('1 / 12', w / 2 - 44, h / 2 - 34, { size: 18, font: 'M700', color: CEA.muted, align: 'right' });
    ctx.restore();
  }

  function sceneHook(t) {
    if (t > T.out1 + 0.5) return;
    projector(t);
    const pOut = E.inCubic(prog(t, T.out1, 0.4));
    // preguntas que inquietan
    QM.forEach(([qx, qy, qs, qr], i) => {
      const k = popInOut(t, T.qm + i * 0.12, T.calm + 0.1 + i * 0.05, 3.2, 0.42, 0.3);
      if (k > 0.001) questionMark(ctx, qx, qy + Math.sin(t * 2.2 + i) * 8, qs, { rot: qr + Math.sin(t * 3 + i) * 0.06, scale: k, gold: i % 2 === 1 });
    });
    // cronómetro en cuenta regresiva (se calma con la preparación)
    const kw = spring(t - T.watch, 3, 0.5) * (1 - pOut);
    if (kw > 0.001) {
      const cd = countdown(Math.min(t, T.calm), T.watch + 0.2);
      const calm = clamp((t - T.calm) / 0.4);
      const shake = (1 - calm) * clamp((t - T.qm) / 0.3) * Math.sin(t * 40) * 0.025;
      ctx.save();
      ctx.translate(WATCH.x, WATCH.y);
      ctx.rotate(shake);
      ctx.translate(-WATCH.x, -WATCH.y);
      stopwatch(WATCH.x, WATCH.y, WATCH.r, { k: kw, angle: cd.angle, arc: lerp(cd.arc, 1, calm), label: cd.label, calm });
      ctx.restore();
    }
    // con anticipación: calendario ✓
    const kc = spring(t - T.calm, 3, 0.5) * (1 - pOut);
    if (kc > 0.001) {
      ctx.save();
      if (popAt(CAL.x, CAL.y, kc)) {
        card(CAL.x, CAL.y, 360, 150, { r: 26, shadow: 0.42 });
        text('Con', CAL.x - 52, CAL.y - 8, { size: 24, font: 'M700', color: CEA.muted, align: 'left' });
        text('anticipación', CAL.x - 52, CAL.y + 26, { size: 28, font: 'M800', color: CEA.navy, align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, 'calendar', CAL.x - 118, CAL.y, 40, { scale: kc });
      checkBadge(CAL.x + 166, CAL.y - 62, 22, prog(t, T.calm + 0.25, 0.45));
    }
    // marca la diferencia
    if (t > T.diff && pOut < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - pOut;
      checkBadge(SCR.x + SCR.w / 2 - 20, SCR.y - SCR.h / 2 + 4, 34, prog(t, T.diff, 0.5), CEA.gold);
      ctx.restore();
      sparkBurst(ctx, t, T.diff, SCR.x + SCR.w / 2 - 20, SCR.y - SCR.h / 2 + 4, { n: 10, dist: 240, color: CEA.goldBright, seed: 17, size: 16, dur: 0.7 });
    }
  }

  // ------------------------------------------------------------ 2 · domina tu investigación
  const BLOCKS = [
    { icon: 'question', title: 'Problema', hint: '¿Qué situación investigaste?' },
    { icon: 'target', title: 'Objetivos', hint: '¿Qué querías lograr?' },
    { icon: 'flow', title: 'Metodología', hint: '¿Cómo lo investigaste?' },
    { icon: 'chart', title: 'Resultados', hint: '¿Qué encontraste?' },
  ];
  const BY = [520, 640, 760, 880], BW = 840, BH = 102, BX = 540;
  const VS = [
    { x: 290, icon: 'copy', t1: 'Memorizar', t2: 'diapositivas' },
    { x: 790, icon: 'bulb', t1: 'Comprender', t2: 'cada decisión' },
  ];
  const VS_Y = 1048, VSW = 456, VSH = 118;

  function sceneDomina(t) {
    if (t < T.h1 - 0.05 || t > T.out2 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out2);
    const left = BX - BW / 2;
    // línea de progreso por los números
    const g0 = clamp((t - T.ghost) / 0.4);
    if (g0 > 0) {
      ctx.save();
      ctx.globalAlpha *= g0;
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(left + 46, BY[0]); ctx.lineTo(left + 46, BY[3]); ctx.stroke();
      let fill = 0;
      T.lit.forEach((tl0, i) => { if (i > 0) fill += clamp((t - tl0 + 0.25) / 0.3); });
      if (fill > 0) {
        ctx.strokeStyle = CEA.goldBright;
        ctx.beginPath(); ctx.moveTo(left + 46, BY[0]); ctx.lineTo(left + 46, BY[0] + (BY[1] - BY[0]) * fill); ctx.stroke();
      }
      ctx.restore();
    }
    BLOCKS.forEach((b, i) => {
      const ka = spring(t - T.ghost - i * 0.08, 3, 0.55);
      if (ka <= 0.001) return;
      const lit = clamp((t - T.lit[i]) / 0.3);
      const pulse = 1 + 0.035 * Math.sin(Math.PI * clamp((t - T.lit[i]) / 0.35));
      const y = BY[i];
      ctx.save();
      ctx.translate(BX, y);
      ctx.scale(pulse, pulse);
      ctx.translate(-BX, -y);
      ctx.globalAlpha *= clamp(ka * 2) * lerp(0.42, 1, lit);
      if (lit > 0) {
        ctx.save();
        ctx.shadowColor = CEA.goldBright;
        ctx.shadowBlur = 36 * lit * (1 - 0.6 * clamp((t - T.lit[i] - 0.5) / 0.6));
        rr(ctx, left, y - BH / 2, BW, BH, 24);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
      card(BX, y, BW, BH, { r: 24, shadow: 0.35, stroke: lit > 0 ? (a, c) => goldBg(ctx, a, c) : null, lw: 4 });
      ctx.beginPath(); ctx.arc(left + 46, y, 22, 0, TAU);
      ctx.fillStyle = lit > 0 ? goldBg(ctx, left + 24, left + 68) : CEA.lineSoft;
      ctx.fill();
      text(String(i + 1), left + 46, y + 9, { size: 24, font: 'M900', color: lit > 0 ? CEA.navyDeep : CEA.muted });
      text(b.title, left + 178, y - 4, { size: 32, font: 'M800', color: CEA.navy, align: 'left' });
      text(b.hint, left + 178, y + 30, { size: 20, font: 'M600', color: CEA.muted, align: 'left' });
      ctx.restore();
      iconBadge(ctx, b.icon, left + 122, y, 34, { scale: ka, alpha: lerp(0.5, 1, lit) });
      // ¿por qué?
      const kw = spring(t - T.why[i], 3, 0.5);
      if (kw > 0.001) {
        const ok = clamp((t - T.dec - i * 0.08) / 0.3);
        pill(ctx, left + BW - 104, y, ok > 0.5 ? 'Lo sé' : '¿Por qué?', {
          size: 21, font: 'M800', bg: ok > 0.5 ? GREEN : goldBg, fg: ok > 0.5 ? '#FFFFFF' : CEA.navyDeep, h: 44, scale: kw * (1 + 0.15 * Math.sin(Math.PI * ok)),
        });
      }
    });
    // memorizar ✗ · comprender ✓
    VS.forEach((v, i) => {
      const k = spring(t - T.vs - i * 0.12, 3, 0.52);
      if (k <= 0.001) return;
      const dim = i === 0 ? 1 - 0.35 * clamp((t - T.memo - 0.2) / 0.4) : 1;
      const glow = i === 1 ? clamp((t - T.vs - 0.4) / 0.4) : 0;
      ctx.save();
      ctx.globalAlpha *= dim;
      if (popAt(v.x, VS_Y, k)) {
        if (glow > 0) {
          ctx.save();
          ctx.shadowColor = CEA.goldBright;
          ctx.shadowBlur = 34 * glow;
          rr(ctx, v.x - VSW / 2, VS_Y - VSH / 2, VSW, VSH, 24);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.restore();
        }
        card(v.x, VS_Y, VSW, VSH, { r: 24, shadow: 0.4, stroke: i === 1 ? (a, c) => goldBg(ctx, a, c) : null, lw: 4 });
        text(v.t1, v.x - 110, VS_Y - 4, { size: 30, font: 'M800', color: CEA.navy, align: 'left' });
        text(v.t2, v.x - 110, VS_Y + 30, { size: 21, font: 'M600', color: CEA.muted, align: 'left' });
      }
      ctx.restore();
      iconBadge(ctx, v.icon, v.x - 164, VS_Y, 36, { scale: k, alpha: dim });
    });
    if (t > T.memo) stamp(ctx, VS[0].x + 168, VS_Y, 48, prog(t, T.memo, 0.4), { kind: 'x', lw: 13 });
    if (t > T.vs + 0.5) checkBadge(VS[1].x + VSW / 2 - 22, VS_Y - VSH / 2 + 20, 22, prog(t, T.vs + 0.5, 0.45));
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · prepara tus diapositivas
  const SL = { x: 540, y: 700, w: 840, h: 472 };
  const SAT = Array.from({ length: 13 }, (_, i) => ({ y: 590 + i * 23, w: 280 + ((i * 97) % 230) }));
  const THUMBS = ['Problema', 'Objetivos', 'Método', 'Resultados', 'Conclusiones'];
  const TH_Y = 1032, TH_W = 166, TH_H = 94;
  const thX = (i) => 540 + (i - 2) * (TH_W + 16);

  function slideSaturada(t, a) {
    const L = SL.x - SL.w / 2, Tp = SL.y - SL.h / 2;
    const cp = clamp((t - T.clean) / 0.6);
    // título apretado → título grande
    const cpt = clamp((t - T.clean) / 0.25);
    if (cpt < 1) {
      ctx.save();
      ctx.globalAlpha *= a * (1 - cpt);
      text('Resultados de la investigación sobre el nivel de satisfacción', L + 34, Tp + 50, { size: 21, font: 'M800', color: CEA.navy, align: 'left' });
      text('académica de los estudiantes universitarios (2025)', L + 34, Tp + 76, { size: 21, font: 'M800', color: CEA.navy, align: 'left' });
      ctx.restore();
    }
    // renglones de texto que se barren
    SAT.forEach((ln, i) => {
      const p = clamp((t - T.clean - i * 0.03) / 0.35);
      if (p >= 1) return;
      ctx.save();
      ctx.globalAlpha *= a * (1 - p * 0.4);
      ctx.fillStyle = i % 4 === 0 ? '#9AA8C2' : '#C3CCDD';
      if (i % 4 === 0) { ctx.beginPath(); ctx.arc(L + 40, ln.y + 5, 4, 0, TAU); ctx.fill(); }
      rr(ctx, L + 54, ln.y, ln.w * (1 - E.inCubic(p)), 10, 5);
      ctx.fill();
      ctx.restore();
    });
    // gráfico diminuto ilegible
    if (cp < 1) {
      ctx.save();
      ctx.globalAlpha *= a * (1 - cp);
      ctx.strokeStyle = '#C3CCDD';
      ctx.lineWidth = 2;
      ctx.strokeRect(L + 610, Tp + 120, 200, 130);
      [0.4, 0.7, 0.5, 0.9, 0.6, 0.3, 0.8].forEach((h, j) => { ctx.fillStyle = '#B4C0D6'; ctx.fillRect(L + 620 + j * 27, Tp + 240 - 100 * h, 18, 100 * h); });
      for (let j = 0; j < 5; j++) { ctx.fillStyle = '#D6DDEA'; ctx.fillRect(L + 610, Tp + 270 + j * 16, 200 - j * 22, 7); }
      ctx.restore();
    }
  }

  function slideLimpia(t, a) {
    const L = SL.x - SL.w / 2, Tp = SL.y - SL.h / 2;
    const tp = E.outCubic(prog(t, T.clean + 0.25, 0.45));
    if (tp > 0) {
      ctx.save();
      ctx.globalAlpha *= a * tp;
      text('Resultados', L + 46, Tp + 78 + (1 - tp) * 10, { size: 46, font: 'M900', color: CEA.navy, align: 'left' });
      ctx.fillStyle = goldBg(ctx, L + 46, L + 160);
      rr(ctx, L + 46, Tp + 96, 110 * tp, 7, 3.5);
      ctx.fill();
      ctx.restore();
    }
    // 68 % + palabras clave
    const kk = spring(t - T.keys, 3, 0.5);
    if (kk > 0.001) {
      ctx.save();
      ctx.globalAlpha *= a * clamp(kk * 2);
      ctx.translate(L + 46, Tp + 236);
      ctx.scale(kk, kk);
      text('68 %', 0, 0, { size: 104, font: 'M900', color: CEA.gold, align: 'left' });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= a * clamp((t - T.keys - 0.15) / 0.3);
      text('satisfacción alta', L + 50, Tp + 284, { size: 30, font: 'M700', color: CEA.navy, align: 'left' });
      ctx.restore();
      ['tutorías', 'horarios'].forEach((kw, j) => {
        const kj = spring(t - T.keys - 0.3 - j * 0.12, 3, 0.5);
        if (kj > 0.001) {
          const w = textW(kw, 22, 'M800') + 40;
          const x0 = L + 50 + j * 150;
          ctx.save();
          ctx.globalAlpha *= a;
          ctx.translate(x0 + w / 2, Tp + 352);
          ctx.scale(kj, kj);
          rr(ctx, -w / 2, -22, w, 44, 22);
          ctx.fillStyle = CEA.navySoft;
          ctx.fill();
          text(kw, 0, 8, { size: 22, font: 'M800', color: CEA.navyLight });
          ctx.restore();
        }
      });
    }
    // gráfico legible
    const gk = prog(t, T.graph, 0.7);
    if (gk > 0) {
      ctx.save();
      ctx.globalAlpha *= a * clamp(gk * 3);
      const base = Tp + 392, gx = L + 500;
      ctx.strokeStyle = CEA.line;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, base); ctx.lineTo(gx + 300, base); ctx.stroke();
      [['Baja', 12], ['Media', 20], ['Alta', 68]].forEach(([lab, v], j) => {
        const bx = gx + 50 + j * 100;
        const bh = 230 * (v / 70) * E.outCubic(clamp((gk - j * 0.12) / 0.7));
        rr(ctx, bx - 34, base - bh, 68, bh, 9);
        ctx.fillStyle = j === 2 ? goldGrad(ctx, bx, base - bh, bx, base) : CEA.navyLight;
        ctx.fill();
        text(`${v} %`, bx, base - bh - 12, { size: 24, font: 'M800', color: j === 2 ? CEA.gold : CEA.navy });
        text(lab, bx, base + 30, { size: 21, font: 'M700', color: CEA.muted });
      });
      ctx.restore();
    }
  }

  function sceneDiapositivas(t) {
    if (t < T.h2 - 0.05 || t > T.out3 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out3);
    const k = spring(t - T.sat, 2.8, 0.55);
    if (k > 0.001) {
      ctx.save();
      if (popAt(SL.x, SL.y, k)) {
        card(SL.x, SL.y, SL.w, SL.h, { r: 18, shadow: 0.45 });
        ctx.save();
        rr(ctx, SL.x - SL.w / 2, SL.y - SL.h / 2, SL.w, SL.h, 18);
        ctx.clip();
        ctx.fillStyle = goldBg(ctx, SL.x - SL.w / 2, SL.x + SL.w / 2);
        ctx.fillRect(SL.x - SL.w / 2, SL.y - SL.h / 2, SL.w, 12);
        slideSaturada(t, 1);
        slideLimpia(t, 1);
        ctx.restore();
      }
      ctx.restore();
      // demasiado texto → clara ✓
      const kt = popInOut(t, T.warnTag, T.clean, 3, 0.5, 0.25);
      if (kt > 0.001) pill(ctx, SL.x + SL.w / 2 - 130, SL.y - SL.h / 2 - 4, 'Demasiado texto', { size: 21, font: 'M800', bg: CEA.red, fg: '#FFFFFF', icon: 'warning', iconColor: '#FFFFFF', h: 46, scale: kt });
      if (t > T.okSlide) checkBadge(SL.x + SL.w / 2 - 10, SL.y - SL.h / 2 + 6, 30, prog(t, T.okSlide, 0.45));
      // hallazgos destacados: el 68 % late
      if (t > T.star && t < T.star + 0.9) {
        burstRings(ctx, t, T.star + 0.6, SL.x - SL.w / 2 + 150, SL.y - SL.h / 2 + 200, { color: CEA.goldBright, n: 2, maxR: 160, dur: 0.6, lw: 6 });
      }
    }
    // secuencia de la presentación
    if (t > T.proc) {
      ctx.save();
      const p = E.inOutCubic(prog(t, T.proc, 0.7));
      ctx.strokeStyle = CEA.goldBright;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(thX(0), TH_Y); ctx.lineTo(lerp(thX(0), thX(4), p), TH_Y); ctx.stroke();
      ctx.restore();
    }
    THUMBS.forEach((lab, i) => {
      const kt = spring(t - T.thumbs - i * 0.22, 3, 0.52);
      if (kt <= 0.001) return;
      const star = i === 3 ? clamp((t - T.star) / 0.35) : 0;
      const x = thX(i);
      ctx.save();
      ctx.translate(x, TH_Y);
      const s = kt * (1 + 0.12 * star);
      ctx.scale(s, s);
      if (star > 0) {
        ctx.save();
        ctx.shadowColor = CEA.goldBright;
        ctx.shadowBlur = 30 * star;
        rr(ctx, -TH_W / 2, -TH_H / 2, TH_W, TH_H, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
      card(0, 0, TH_W, TH_H, { r: 10, shadow: 0.35, stroke: star > 0 ? (a, c) => goldBg(ctx, a, c) : null, lw: 4 });
      ctx.fillStyle = goldBg(ctx, -TH_W / 2, TH_W / 2);
      ctx.fillRect(-TH_W / 2 + 4, -TH_H / 2 + 4, TH_W - 8, 6);
      ctx.fillStyle = CEA.navy;
      rr(ctx, -TH_W / 2 + 14, -TH_H / 2 + 20, 70, 9, 4); ctx.fill();
      if (i === 3) {
        [0.4, 0.6, 1].forEach((h, j) => { ctx.fillStyle = j === 2 ? CEA.goldLight : CEA.navyLight; ctx.fillRect(-TH_W / 2 + 18 + j * 22, 32 - 38 * h, 16, 38 * h); });
        ctx.fillStyle = CEA.line;
        rr(ctx, 14, -6, 56, 8, 4); ctx.fill();
        rr(ctx, 14, 10, 44, 8, 4); ctx.fill();
      } else {
        ctx.fillStyle = CEA.line;
        for (let j = 0; j < 3; j++) { rr(ctx, -TH_W / 2 + 14, -6 + j * 15, TH_W - 40 - j * 18, 8, 4); ctx.fill(); }
      }
      ctx.beginPath(); ctx.arc(-TH_W / 2 + 4, -TH_H / 2 + 4, 15, 0, TAU);
      ctx.fillStyle = CEA.navy;
      ctx.fill();
      text(String(i + 1), -TH_W / 2 + 4, -TH_H / 2 + 10, { size: 16, font: 'M900', color: '#FFFFFF' });
      ctx.restore();
      text(lab, x, TH_Y + TH_H / 2 + 32, { size: 20, font: 'M700', color: rgba(star > 0 ? CEA.goldBright : '#FFFFFF', clamp(kt * 2)) });
      if (i === 3 && star > 0) {
        ctx.save();
        ctx.translate(x + TH_W / 2 - 4, TH_Y - TH_H / 2 - 4);
        const ks = spring(t - T.star, 3, 0.5);
        ctx.scale(ks, ks);
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const r = j % 2 ? 9 : 22;
          const a = -Math.PI / 2 + (j * Math.PI) / 5;
          if (j === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fillStyle = CEA.goldBright;
        ctx.fill();
        ctx.restore();
      }
    });
    sparkBurst(ctx, t, T.star, thX(3), TH_Y, { n: 10, dist: 200, color: CEA.goldBright, seed: 37, size: 15, dur: 0.7 });
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · simula las preguntas
  const JURY_X = [300, 540, 780];
  const HEAD_Y = 640, DESK = { y: 752, w: 800, h: 72 };
  const QS = [
    { j: 0, x: 222, tag: 'METODOLOGÍA', q: '¿Por qué ese método?' },
    { j: 1, x: 540, tag: 'RESULTADOS', q: '¿Qué significan?' },
    { j: 2, x: 858, tag: 'LIMITACIONES', q: '¿Y las limitaciones?' },
    { j: 0, x: 222, tag: 'CONCLUSIONES', q: '¿Qué concluyes?' },
  ];
  const QY = 512, QW = 286, QH = 86;
  const ANS = { x: 540, y: 918, w: 880, h: 206 };
  const BLK = [
    { x: 262, icon: 'quote', label: 'Argumento' },
    { x: 540, icon: 'chart', label: 'Evidencia' },
    { x: 818, icon: 'flag', label: 'Conclusión' },
  ];
  const TIME_Y = 1086;

  function juror(x, k, talk) {
    ctx.save();
    ctx.translate(x, HEAD_Y);
    ctx.scale(k, k);
    ctx.translate(0, -6 * talk);
    // hombros
    ctx.beginPath();
    ctx.ellipse(0, 92, 78, 62, 0, Math.PI, TAU);
    ctx.fillStyle = goldGrad(ctx, -78, 40, 78, 120);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 96, 70, 56, 0, Math.PI, TAU);
    ctx.fillStyle = '#2F5AA6';
    ctx.fill();
    // cabeza (silueta)
    ctx.beginPath(); ctx.arc(0, 2, 40, 0, TAU);
    const hg = ctx.createLinearGradient(0, -38, 0, 42);
    hg.addColorStop(0, '#5B84CC');
    hg.addColorStop(1, '#2F5AA6');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(241,203,110,0.85)';
    ctx.stroke();
    ctx.restore();
  }

  function sceneEnsayo(t) {
    if (t < T.jury - 0.05 || t > T.out4 + 0.5) return;
    ctx.save();
    sceneOut(t, T.out4);
    // jurado
    JURY_X.forEach((x, i) => {
      const k = spring(t - T.jury - i * 0.1, 3, 0.52);
      if (k <= 0.001) return;
      let asking = 0;
      QS.forEach((q, qi) => {
        const p = (t - T.q[qi]) / 0.6;
        if (q.j === i && p > 0 && p < 1) asking = Math.max(asking, Math.sin(Math.PI * p));
      });
      juror(x, k, asking);
    });
    const kd = spring(t - T.jury - 0.05, 3, 0.55);
    if (kd > 0.001) {
      ctx.save();
      if (popAt(540, DESK.y, kd, 0.7)) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
        rr(ctx, 540 - DESK.w / 2, DESK.y - DESK.h / 2, DESK.w, DESK.h, 14);
        ctx.fillStyle = CEA.navyMid;
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = goldBg(ctx, 540 - DESK.w / 2, 540 + DESK.w / 2);
        rr(ctx, 540 - DESK.w / 2, DESK.y - DESK.h / 2, DESK.w, 10, 5);
        ctx.fill();
        JURY_X.forEach((x) => {
          rr(ctx, x - 62, DESK.y - 8, 124, 32, 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          text('JURADO', x, DESK.y + 15, { size: 15, font: 'M800', color: CEA.navy, ls: 2 });
        });
      }
      ctx.restore();
    }
    // preguntas
    QS.forEach((qq, i) => {
      const tOut = i === 0 ? T.q[3] - 0.05 : 1e9;
      const k = popInOut(t, T.q[i], tOut, 3, 0.5, 0.25);
      if (k <= 0.001) return;
      const jx = JURY_X[qq.j];
      ctx.save();
      ctx.translate(qq.x, QY);
      ctx.rotate(Math.sin(t * 2 + i) * 0.012);
      ctx.scale(k, k);
      ctx.save();
      ctx.shadowColor = 'rgba(0,6,20,0.35)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      rr(ctx, -QW / 2, -QH / 2, QW, QH, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.beginPath();
      const tx = clamp(jx - qq.x, -QW / 2 + 40, QW / 2 - 40);
      ctx.moveTo(tx - 16, QH / 2 - 2);
      ctx.lineTo(tx + (jx - qq.x) * 0.15, QH / 2 + 24);
      ctx.lineTo(tx + 16, QH / 2 - 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      text(qq.tag, 0, -12, { size: 15, font: 'M800', color: CEA.navyLight, ls: 2 });
      text(qq.q, 0, 22, { size: 23, font: 'M800', color: CEA.navy });
      ctx.restore();
    });
    // tu respuesta = argumento + evidencia → conclusión
    const ka = spring(t - T.ans, 2.8, 0.55);
    if (ka > 0.001) {
      ctx.save();
      if (popAt(ANS.x, ANS.y, ka)) {
        card(ANS.x, ANS.y, ANS.w, ANS.h, { r: 26, shadow: 0.42 });
        text('TU RESPUESTA', ANS.x - ANS.w / 2 + 34, ANS.y - ANS.h / 2 + 40, { size: 18, font: 'M800', color: CEA.navyLight, align: 'left', ls: 3 });
        BLK.forEach((b, i) => {
          const by = ANS.y + 22;
          // hueco
          ctx.save();
          ctx.setLineDash([10, 8]);
          ctx.strokeStyle = CEA.line;
          ctx.lineWidth = 3;
          rr(ctx, b.x - 118, by - 44, 236, 88, 18);
          ctx.stroke();
          ctx.restore();
          if (i < 2) text(i === 0 ? '+' : '→', (b.x + BLK[i + 1].x) / 2, by + 14, { size: 40, font: 'M900', color: CEA.goldLight });
          const p = clamp((t - T.blk[i]) / 0.45);
          if (p <= 0) return;
          const dy = (1 - E.outBack(p)) * -90;
          ctx.save();
          ctx.globalAlpha *= clamp(p * 3);
          ctx.translate(0, dy);
          rr(ctx, b.x - 118, by - 44, 236, 88, 18);
          ctx.fillStyle = i === 2 ? goldBg(ctx, b.x - 118, b.x + 118) : CEA.navy;
          ctx.fill();
          text(b.label, b.x + 26, by + 10, { size: 26, font: 'M800', color: i === 2 ? CEA.navyDeep : '#FFFFFF' });
          ctx.restore();
        });
      }
      ctx.restore();
      BLK.forEach((b, i) => {
        const p = clamp((t - T.blk[i]) / 0.45);
        if (p > 0) iconBadge(ctx, b.icon, b.x - 80, ANS.y + 22 + (1 - E.outBack(p)) * -90, 26, { scale: ka, alpha: clamp(p * 3) });
      });
      if (t > T.ansOk) checkBadge(ANS.x + ANS.w / 2 - 24, ANS.y - ANS.h / 2 + 22, 26, prog(t, T.ansOk, 0.45));
    }
    // dentro del tiempo establecido
    const kt = spring(t - T.time, 3, 0.52);
    if (kt > 0.001) {
      ctx.save();
      ctx.globalAlpha *= clamp(kt * 2);
      const x0 = 236, x1 = 900, p = E.inOutCubic(prog(t, T.time + 0.1, 0.65));
      rr(ctx, x0, TIME_Y - 13, x1 - x0, 26, 13);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fill();
      if (p > 0) {
        rr(ctx, x0, TIME_Y - 13, (x1 - x0) * 0.955 * p, 26, 13);
        ctx.fillStyle = t > T.timeOk ? GREEN : goldBg(ctx, x0, x1);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1 - 2, TIME_Y - 24); ctx.lineTo(x1 - 2, TIME_Y + 24); ctx.stroke();
      const s = Math.round(860 * p);
      text(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / 15:00`, x1, TIME_Y - 34, { size: 24, font: 'M800', color: '#FFFFFF', align: 'right' });
      text('Tiempo establecido', x0, TIME_Y - 34, { size: 22, font: 'M700', color: rgba('#FFFFFF', 0.85), align: 'left' });
      ctx.restore();
      iconBadge(ctx, 'stopwatch', 180, TIME_Y - 4, 40, { scale: kt });
      if (t > T.timeOk) checkBadge(x1 + 42, TIME_Y, 22, prog(t, T.timeOk, 0.45));
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ 5 · cierre: preparación y práctica
  const CHK = ['Domina tu investigación', 'Diapositivas claras', 'Simula las preguntas'];
  const CL = { x: 540, y: 842, w: 780, h: 350 };

  function sceneCierre(t) {
    if (t < T.s5 - 0.15 || t > T.end + 0.7) return;
    headline(ctx, { text: 'La seguridad se construye', x: 540, y: 398, size: 64, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.l1, stagger: 0.08, ls: 0 }, t);
    headline(ctx, { text: 'con *preparación* y *práctica*', x: 540, y: 486, size: 64, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.l2, stagger: 0.08, ls: 0 }, t);
    const k = spring(t - T.s5 - 0.05, 2.8, 0.55);
    if (k <= 0.001) return;
    ctx.save();
    if (popAt(CL.x, CL.y, k)) {
      const glow = clamp((t - T.glow) / 0.35);
      if (glow > 0) {
        ctx.save();
        ctx.shadowColor = CEA.goldBright;
        ctx.shadowBlur = 50 * glow;
        rr(ctx, CL.x - CL.w / 2, CL.y - CL.h / 2, CL.w, CL.h, 30);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
      card(CL.x, CL.y, CL.w, CL.h, { r: 30, shadow: 0.45, stroke: glow > 0 ? (a, c) => goldBg(ctx, a, c) : null, lw: 5 });
      // pinza del portapapeles
      ctx.fillStyle = goldBg(ctx, CL.x - 90, CL.x + 90);
      rr(ctx, CL.x - 90, CL.y - CL.h / 2 - 22, 180, 44, 14);
      ctx.fill();
      text('CHECKLIST DE SUSTENTACIÓN', CL.x, CL.y - CL.h / 2 + 64, { size: 19, font: 'M800', color: CEA.navyLight, ls: 3 });
      CHK.forEach((lab, i) => {
        const y = CL.y - 50 + i * 82;
        const p = clamp((t - T.chk[i]) / 0.4);
        rr(ctx, CL.x - 300, y - 24, 48, 48, 12);
        ctx.fillStyle = p > 0 ? GREEN : CEA.lineSoft;
        ctx.fill();
        if (p > 0) checkStroke(ctx, CL.x - 276, y, 40, p, '#FFFFFF', 8);
        text(lab, CL.x - 228, y + 11, { size: 31, font: 'M800', color: p > 0 ? CEA.navy : CEA.muted, align: 'left' });
      });
    }
    ctx.restore();
    const ks = spring(t - T.shield, 3, 0.5);
    if (ks > 0.001) iconBadge(ctx, 'shield', CL.x + CL.w / 2 - 30, CL.y - CL.h / 2 + 30, 46, { scale: ks });
    sparkBurst(ctx, t, T.glow, CL.x, CL.y, { n: 12, dist: 380, color: CEA.goldBright, seed: 71, size: 18, dur: 0.85 });
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  const SVC = [
    { label: 'Diapositivas', icon: 'slides' },
    { label: 'Simulacro de sustentación', icon: 'mic' },
  ];
  const WA_Y = 1064, WEB_Y = 1186, SVC_Y = 950;

  function endCard(t) {
    drawEndCard(ctx, t, {
      tLogo: T.logo, tMarca: T.marca, slogan: 'Prepárate para tu sustentación|*con GROUP CEA.*', tSlogan: T.slogan,
      sloganY: 800, sloganSize: 56, tWa: T.wa, waY: WA_Y, tWeb: T.web, webY: WEB_Y,
    });
    // servicios que se nombran
    const ws = SVC.map((s) => textW(s.label, 26, 'M800') + 26 * 1.3 + 60);
    const gap = 18;
    let x = 540 - (ws[0] + ws[1] + gap) / 2;
    SVC.forEach((s, i) => {
      const k = spring(t - T.svc[i], 3, 0.5);
      if (k > 0.001) pill(ctx, x + ws[i] / 2, SVC_Y, s.label, { size: 26, font: 'M800', bg: CEA.navy, fg: '#FFFFFF', icon: s.icon, iconColor: CEA.goldBright, h: 58, scale: k });
      x += ws[i] + gap;
    });
    // ¡Escríbenos!: el botón de WhatsApp late
    burstRings(ctx, t, T.cta, 540, WA_Y, { color: GREEN, n: 3, maxR: 360, dur: 0.9, lw: 8 });
  }

  // ------------------------------------------------------------ búho
  const BUHO_KEYS = [
    [-1, 'preocupado'],                       // ¿Se acerca tu sustentación…?
    [M1.prepararte - 0.05, 'idea'],           // Prepararte con anticipación
    [M1.marca - 0.05, 'confiado'],            // …marca la diferencia
    [S2.speechStart - 0.05, 'feliz'],         // Primero, repasa…
    [M2.metodologia - 0.05, 'curioso'],       // metodología y resultados
    [M2.comprende - 0.05, 'pensativo'],       // comprende por qué…
    [M2.no - 0.05, 'serio'],                  // no te limites a memorizar
    [M3.diapositivas - 0.05, 'confundido'],   // diapositiva saturada
    [M3.graficos - 0.05, 'emocionado'],       // ¡limpia y legible!
    [M3.presentacion - 0.05, 'pensativo'],    // organiza la presentación
    [M3.destacar - 0.05, 'guino'],            // destaca tus hallazgos
    [S4.speechStart - 0.05, 'curioso'],       // Tercero, practica preguntas…
    [M4.metodologia - 0.05, 'sorprendido'],   // el jurado pregunta
    [M4.ensaya - 0.05, 'confiado'],           // ensaya respuestas claras
    [S5.speechStart - 0.05, 'feliz'],         // la seguridad se construye…
    [T.logo, 'birrete'],                      // cierre de marca
  ];
  const SPARKS = [M1.marca, M3.legibles, M4.investigacion + 0.4, M5.practica, T.cta];
  const OWL = { x: 540, y: 1716, w: 470 };

  function drawOwl(t) {
    const enter = spring(t + 0.45, 2.4, 0.6);
    const onEnd = t > T.end + 0.3;
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, voice: VOICE, enter, glow: onEnd ? 0.4 : 1, shadow: onEnd ? 0.6 : 1 });
    for (const tk of SPARKS) {
      sparkBurst(ctx, t, tk, OWL.x, OWL.y - 260, { n: 9, dist: 300, color: tk > T.end ? CEA.gold : CEA.goldBright, seed: Math.round(tk * 10), size: 18, dur: 0.65 });
    }
    owlBubble(ctx, t, T.follow, '¡Escríbenos!');
  }

  // ------------------------------------------------------------ fotograma
  function renderFrame(c, t) {
    ctx = c;
    const reveal = E.inOutCubic(prog(t, T.end, 0.62));
    if (reveal < 1) {
      bgNavy(ctx, t);
      brandBug(ctx, t, { alpha: clamp((t - 0.4) / 0.4) });
      sceneHook(t);
      sceneDomina(t);
      sceneDiapositivas(t);
      sceneEnsayo(t);
      sceneCierre(t);
      stepHeader(ctx, t, { n: 1, title: 'Domina tu investigación', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, title: 'Prepara tus diapositivas', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, title: 'Simula las preguntas', tIn: T.h3, tOut: T.out4 });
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
  cue(0.02, 'swipe', { gain: 0.5 });
  cue(T.title0 + 0.05, 'typing', { dur: T.title1 - T.title0, gain: 0.42 });
  cue(T.watch, 'pop', { gain: 0.45, pan: 0.4 });
  cue(T.watch + 0.2, 'ticks', { dur: T.calm - T.watch - 0.2, gain: 0.3, pan: 0.4 });
  QM.forEach((q, i) => cue(T.qm + i * 0.12, 'pop', { pitch: 1.0 + i * 0.08, gain: 0.26, pan: q[0] < 540 ? -0.5 : 0.5 }));
  cue(T.qm + 0.15, 'boing', { gain: 0.22 });
  cue(T.calm, 'pop_big', { gain: 0.45, pan: -0.4 });
  cue(T.calm + 0.25, 'success_small', { gain: 0.4, pan: -0.4 });
  cue(T.diff, 'shimmer', { gain: 0.45 });
  cue(T.diff + 0.05, 'success_small', { gain: 0.35 });
  cue(T.out1, 'swoosh_up', { gain: 0.35 });
  // 2 · domina
  cue(T.h1, 'step', { gain: 0.6 });
  T.lit.forEach((tl0, i) => cue(tl0, 'blip', { pitch: 1 + i * 0.12, gain: 0.4, pan: -0.1 + i * 0.07 }));
  T.why.forEach((tw, i) => cue(tw, 'pop', { pitch: 1.05 + i * 0.06, gain: 0.3, pan: 0.45 }));
  cue(T.dec, 'success_small', { gain: 0.4, pan: 0.4 });
  cue(T.vs, 'swipe', { gain: 0.4 });
  cue(T.memo, 'impact', { gain: 0.4, pan: -0.4 });
  cue(T.vs + 0.5, 'success_small', { gain: 0.35, pan: 0.4 });
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  // 3 · diapositivas
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  cue(T.sat, 'paper', { gain: 0.45 });
  cue(T.warnTag, 'blip', { pitch: 0.75, gain: 0.35, pan: 0.4 });
  cue(T.clean, 'whoosh', { dur: 0.45, gain: 0.45 });
  cue(T.keys, 'pop_big', { gain: 0.45, pan: -0.3 });
  cue(T.graph, 'ticks', { dur: 0.5, gain: 0.28, pan: 0.3 });
  cue(T.okSlide, 'success_small', { gain: 0.42, pan: 0.4 });
  THUMBS.forEach((l, i) => cue(T.thumbs + i * 0.22, 'pop', { pitch: 1 + i * 0.08, gain: 0.32, pan: -0.5 + i * 0.25 }));
  cue(T.proc, 'swipe', { gain: 0.35 });
  cue(T.star, 'shimmer', { gain: 0.45, pan: 0.25 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  // 4 · preguntas
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  cue(T.jury, 'swipe', { gain: 0.4 });
  T.q.forEach((tq, i) => cue(tq, 'pop', { pitch: 0.95 + i * 0.08, gain: 0.45, pan: [-0.45, 0, 0.45, -0.45][i] }));
  cue(T.ans, 'swipe', { gain: 0.4 });
  T.blk.forEach((tb, i) => cue(tb + 0.3, 'tap', { pitch: 1 + i * 0.1, gain: 0.45, pan: [-0.4, 0, 0.4][i] }));
  cue(T.ansOk, 'success_small', { gain: 0.42 });
  cue(T.time, 'ticks', { dur: 0.7, gain: 0.3 });
  cue(T.timeOk, 'success_small', { gain: 0.4, pan: 0.4 });
  cue(T.out4, 'swoosh_up', { gain: 0.45 });
  // 5 · cierre
  T.chk.forEach((tc, i) => cue(tc, 'success_small', { pitch: 1 + i * 0.08, gain: 0.32, pan: -0.2 + i * 0.2 }));
  cue(T.shield, 'pop_big', { gain: 0.4, pan: 0.4 });
  cue(T.glow, 'shimmer', { gain: 0.5 });
  // 6 · marca
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });
  T.svc.forEach((ts, i) => cue(ts, 'pop', { pitch: 1.1 + i * 0.1, gain: 0.4, pan: i ? 0.35 : -0.35 }));
  cue(T.cta, 'pop_big', { gain: 0.5 });
  cue(T.cta + 0.05, 'shimmer', { gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_sustentacion_44s_9x16.mp4' };
}
