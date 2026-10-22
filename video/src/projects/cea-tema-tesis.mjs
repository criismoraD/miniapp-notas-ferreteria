// GROUP CEA · Video 2 «¿Cómo elegir el tema de tu tesis?» (1080 × 1920, ≈ 45 s).
// Acompaña el búho de GROUP CEA (PNG que cambia de expresión de vez en cuando). Escenas, sincronizadas
// con la locución:
//  1) Gancho: hoja «Capítulo 2 · TEMA DE TESIS» rodeada de decenas de ideas que caen en una lista
//     desordenada; «Educación» crece hasta no caber en la pantalla («demasiado amplio») y se enreda.
//  2) Paso 1 · Identifica un problema: panel de datos; la rotación de personal se resalta como problema
//     y salen sus orígenes: entorno profesional, una organización, estudios anteriores.
//  3) Paso 2 · Verifica la información: una lupa revisa artículos, bases de datos y documentos;
//     fuentes confiables ✓, acceso a los datos ✓ y medidor de viabilidad → «¡VIABLE!».
//  4) Paso 3 · Delimita el tema: embudo con cuatro filtros (fenómeno, población, lugar, periodo);
//     «Satisfacción laboral» entra en general y sale delimitado.
//  5) Cierre: el tema delimitado lleva a mejores objetivos y preguntas de investigación.
//  6) Logo GROUP CEA + «Te acompañamos en tu investigación» + WhatsApp 997 489 442 + grupoceaperu.com;
//     el búho dice «¡Guárdalo!» y «¡Síguenos!».
import { clamp, E, lerp, prog, spring, popInOut, keys, noise, rng, mix, rgba, TAU } from '../lib/core.mjs';
import { rr, checkStroke } from '../lib/draw.mjs';
import { sparkBurst, burstRings, circleReveal, shake } from '../lib/fx.mjs';
import { headline } from '../lib/kinetic.mjs';
import { CEA, registerCeaFonts, loadCeaLogos, bgNavy, brandBug, stepHeader, goldGrad } from '../lib/cea/brand.mjs';
import { loadBuho, drawBuho, voiceCurves } from '../lib/cea/buho.mjs';
import { endCard as drawEndCard, owlBubble } from '../lib/cea/cierre.mjs';
import { ICONS, iconBadge, curve, arrow, paperSheet, pill, questionMark } from '../lib/cea/academic.mjs';

registerCeaFonts();
await loadCeaLogos();
await loadBuho();

const GREEN = '#2FA866';
const goldBg = (c, x0, x1) => goldGrad(c, x0, 0, x1, 0);

export function buildStoryboard(tl) {
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S1 = seg('s1_gancho'), S2 = seg('s2_problema'), S3 = seg('s3_verifica');
  const S4 = seg('s4_delimita'), S5 = seg('s5_cierre'), S6 = seg('s6_cta');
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
  T.title0 = 0.3;
  T.title1 = 1.0;
  T.list = M1.pregunta_fin - 0.1;
  T.warn = M1.cuidado;
  T.broad = M1.un;
  T.lift = M1.un + 0.22;
  T.demasiado = M1.demasiado;
  T.amplio = M1.amplio;
  T.knot = M1.complicar;
  T.out1 = S2.speechStart - 0.45;
  // 2 · identifica un problema
  T.h1 = S2.speechStart - 0.28;
  T.step1 = T.h1;
  T.panel = M2.primero + 0.02;
  T.kpi = [0, 1, 2].map((i) => M2.primero + 0.3 + i * 0.14);
  T.bars = M2.identifica - 0.05;
  T.scan = M2.identifica + 0.15;
  T.hl = M2.situacion;
  T.prob = M2.merezca - 0.05;
  T.probTag = M2.investigada + 0.05;
  T.src = [M2.entorno, M2.de_una, M2.o];
  T.out2 = S3.speechStart - 0.42;
  // 3 · verifica la información
  T.h2 = S3.speechStart - 0.26;
  T.res = [0, 1, 2].map((i) => M3.segundo + 0.12 + i * 0.13);
  T.lens0 = M3.comprueba - 0.1;
  T.chk = [M3.existan + 0.12, M3.academicas + 0.05, M3.confiables + 0.2];
  T.lensOut = T.chk[2] + 0.45;
  T.row1 = M3.fuentes;
  T.row1ok = M3.confiables + 0.25;
  T.row2 = M3.puedas - 0.1;
  T.unlock = M3.datos;
  T.gauge = M3.un - 0.05;
  T.needle = [M3.interesante, M3.tambien + 0.1];
  T.viable = M3.viable - 0.2;
  T.out3 = S4.speechStart - 0.25;
  // 4 · delimita el tema
  T.h3 = S4.speechStart - 0.12;
  T.fun = M4.delimita - 0.1;
  T.f = [M4.que, M4.en, M4.donde, M4.en_que];
  T.opt = M4.cuando;
  T.ex = M4.por - 0.05;
  T.gen = M4.pasa - 0.05;
  T.genTag = M4.general;
  T.drop = M4.general + 0.32;
  T.pass = [T.drop + 0.22, M4.trabajadores, M4.empresa, M4.empresa + 0.36];
  T.exit = T.pass[3] + 0.18;
  T.land = M4.especifica;
  T.out4 = S5.speechStart - 0.35;
  // 5 · cierre del contenido
  T.s5 = S5.speechStart;
  T.ok = M5.delimitado;
  T.arrows = M5.formular - 0.1;
  T.obj = M5.objetivos;
  T.preg = M5.preguntas;
  T.done = M5.investigacion;
  T.recuerda = S5.speechStart - 0.15;   // música: quiebre emotivo
  T.build = T.recuerda + 2.4;           // música: subida hacia el logo
  // 6 · cierre de marca
  T.end = S6.speechStart - 0.42;
  T.logo = T.end + 0.3;
  T.marca = T.logo + 0.05;
  T.slogan = T.logo + 0.7;
  T.save = M6.guarda;
  T.follow = M6.siguenos;
  T.wa = M6.siguenos + 0.12;
  T.web = T.wa + 0.35;
  T.final = END - 1.35;
  T.morph = T.step1;                    // música: la intro tensa dura hasta el paso 1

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

  /** Píldora roja de advertencia con triángulo blanco. */
  function warnPill(x, y, label, k, { size = 36 } = {}) {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.font = `${size}px M900`;
    ctx.letterSpacing = '2px';
    const tw = ctx.measureText(label).width;
    const h = size * 2, iw = size * 1.25;
    const w = tw + iw + size * 1.4;
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = CEA.red;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    ctx.translate(-w / 2 + size * 0.7 + iw / 2, -2);
    ICONS.warning(ctx, size * 1.15, '#FFFFFF', CEA.red);
    ctx.restore();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -w / 2 + size * 0.7 + iw + size * 0.25, size * 0.06);
    ctx.restore();
  }

  // ------------------------------------------------------------ 1 · gancho
  const SHEET = { x: 540, y: 700, w: 560, h: 720 };
  // texto, x, y, rotación, estilo (0 blanco · 1 dorado · 2 azul), fila en la lista (−1: se absorbe)
  const IDEAS = [
    ['Redes sociales', 236, 262, -0.08, 0, 0],
    ['Inteligencia artificial', 560, 232, 0.04, 2, 2],
    ['Motivación', 892, 288, 0.1, 1, 1],
    ['Clima laboral', 150, 452, 0.07, 1, 3],
    ['Liderazgo', 936, 470, -0.09, 0, 6],
    ['Marketing digital', 168, 622, -0.05, 0, 5],
    ['Salud mental', 924, 640, 0.06, 2, 7],
    ['Educación', 150, 792, 0.1, 0, 4],
    ['Turismo', 944, 800, -0.12, 0, 8],
    ['Ventas', 942, 950, 0.09, 1, 9],
    ['Estrés laboral', 172, 952, -0.06, 2, -1],
    ['Emprendimiento', 205, 1108, 0.05, 0, -1],
    ['Medio ambiente', 878, 1100, -0.07, 0, -1],
    ['Calidad de servicio', 424, 884, 0.04, 0, -1],
    ['Desempeño', 694, 922, -0.06, 1, -1],
    ['Innovación', 462, 1012, -0.1, 2, -1],
    ['Teletrabajo', 690, 1034, 0.08, 0, -1],
    ['Gestión pública', 398, 1152, 0.06, 0, -1],
    ['Comercio electrónico', 696, 1170, -0.04, 2, -1],
    ['Satisfacción laboral', 540, 374, -0.03, 0, -1],
  ];
  T.idea = IDEAS.map((_, i) => M1.todavia + 0.05 + i * 0.09);
  // filas de la lista desordenada: desplazamiento x, giro, cuerpo, marca
  const ROWS = [
    [-6, -0.02, 30, ''], [22, 0.03, 28, 'strike'], [-14, -0.035, 30, ''], [30, 0.02, 31, 'q'],
    [-4, -0.01, 32, ''], [18, 0.04, 28, 'strike'], [-20, -0.03, 30, 'circle'], [10, 0.025, 29, ''],
    [-10, -0.04, 30, 'strike'], [26, 0.03, 29, ''],
  ];
  const ROW_X = -200, ROW_Y0 = -168, ROW_DY = 50;
  const KNOT = (() => {
    const r = rng(42);
    const pts = [];
    let a = 0;
    for (let i = 0; i < 64; i++) {
      a += 0.8 + r() * 1.7;
      const rad = 0.15 + r() * 0.85;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    return pts;
  })();

  function sheetState(t) {
    const pOut = E.inBack(prog(t, T.out1, 0.5), 1.2);
    const pin = spring(t - T.sheetIn, 2.3, 0.62);
    const rot = -0.03 + Math.sin(t * 0.8) * 0.008 + pOut * 0.35;
    const sc = lerp(0.6, 1, pin) * (1 - 0.35 * pOut);
    const x = SHEET.x;
    const y = SHEET.y - (1 - pin) * 90 - pOut * 1150;
    const a = clamp((t - T.sheetIn) / 0.18) * (1 - clamp(pOut * 1.2));
    return { x, y, rot, sc, a, pOut };
  }
  const toScreen = (st, lx, ly) => [
    st.x + (lx * Math.cos(st.rot) - ly * Math.sin(st.rot)) * st.sc,
    st.y + (lx * Math.sin(st.rot) + ly * Math.cos(st.rot)) * st.sc,
  ];

  function ideaChip(label, x, y, { size = 28, style = 0, rot = 0, scale = 1, alpha = 1, bgA = 1, fg = null } = {}) {
    if (scale <= 0.001 || alpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.font = `${size}px M700`;
    const tw = ctx.measureText(label).width;
    const w = tw + size * 1.2, h = size * 2.05;
    if (bgA > 0.01) {
      ctx.save();
      ctx.globalAlpha *= bgA;
      ctx.shadowColor = 'rgba(0,6,20,0.35)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      rr(ctx, -w / 2, -h / 2, w, h, h / 2);
      ctx.fillStyle = style === 1 ? goldGrad(ctx, -w / 2, 0, w / 2, 0) : style === 2 ? CEA.navyMid : '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      if (style === 2) { ctx.strokeStyle = CEA.goldLight; ctx.lineWidth = 2.5; ctx.stroke(); }
      ctx.restore();
    }
    ctx.fillStyle = fg || (style === 2 ? '#FFFFFF' : CEA.navy);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, size * 0.06);
    ctx.restore();
  }

  function sceneHook(t) {
    if (t > T.out1 + 0.6) return;
    const st = sheetState(t);
    const { pOut } = st;
    paperSheet(ctx, st.x, st.y, SHEET.w, SHEET.h, { rot: st.rot, scale: st.sc, alpha: st.a, lines: 13 });

    // título de la hoja (escrito) que luego se encoge arriba como encabezado de la lista
    const shrink = E.inOutCubic(prog(t, T.list, 0.5));
    ctx.save();
    ctx.globalAlpha *= st.a;
    ctx.translate(st.x, st.y);
    ctx.rotate(st.rot);
    ctx.scale(st.sc, st.sc);
    ctx.save();
    ctx.translate(0, lerp(0, -262, shrink));
    ctx.scale(lerp(1, 0.36, shrink), lerp(1, 0.36, shrink));
    const capA = clamp((t - T.title0) / 0.3);
    ctx.font = '26px M700';
    ctx.letterSpacing = '8px';
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(CEA.muted, capA);
    ctx.fillText('CAPÍTULO 2', 0, -150);
    ctx.fillStyle = goldGrad(ctx, -60, 0, 60, 0);
    rr(ctx, -40 * capA, -128, 80 * capA, 5, 2.5); ctx.fill();
    const lines = ['TEMA DE', 'TESIS'];
    const total = lines.join('').length;
    const shown = Math.round(total * clamp((t - T.title0) / (T.title1 - T.title0)));
    ctx.font = '82px M900';
    ctx.letterSpacing = '3px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    let used = 0;
    let caret = null;
    lines.forEach((ln, i) => {
      const w = ctx.measureText(ln).width;
      const x0 = -w / 2;
      const y = -20 + i * 96;
      const k = clamp(shown - used, 0, ln.length);
      used += ln.length;
      const part = ln.slice(0, k);
      ctx.fillStyle = CEA.navy;
      ctx.fillText(part, x0, y);
      if (k > 0 && k <= ln.length && (shown < total ? used >= shown : i === lines.length - 1)) caret = [x0 + ctx.measureText(part).width + 6, y];
    });
    if (caret && t < T.list && Math.floor(t * 3) % 2 === 0) {
      ctx.fillStyle = CEA.gold;
      ctx.fillRect(caret[0], caret[1] - 66, 7, 76);
    }
    const ul = E.outCubic(prog(t, T.title1 + 0.1, 0.42));
    if (ul > 0) {
      const w2 = ctx.measureText('TEMA DE').width;
      ctx.fillStyle = goldGrad(ctx, -w2 / 2, 0, w2 / 2, 0);
      rr(ctx, -w2 / 2, 104, w2 * ul, 13, 6.5); ctx.fill();
    }
    ctx.restore();

    // filas ya asentadas en la hoja (lista desordenada)
    const tLift = T.lift;
    IDEAS.forEach(([label, , , , , row]) => {
      if (row < 0) return;
      const tr = T.list + row * 0.035;
      if (t < tr + 0.55) return;
      if (row === 4 && t > tLift) return;            // «Educación» sale de la lista
      const [dx, r0, size, mark] = ROWS[row];
      const lx = ROW_X + dx, ly = ROW_Y0 + row * ROW_DY;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(r0);
      // casilla
      ctx.save();
      ctx.globalAlpha *= clamp((t - tr - 0.55) / 0.2);
      ctx.strokeStyle = CEA.navyLight;
      ctx.lineWidth = 3;
      rr(ctx, -40, -24, 24, 24, 5); ctx.stroke();
      ctx.restore();
      // resaltado de «Educación»
      if (row === 4 && t > T.broad) {
        const hp = E.outCubic(prog(t, T.broad, 0.2));
        ctx.font = `${size}px M700`;
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = rgba(CEA.goldBright, 0.75);
        rr(ctx, -6, -size * 0.72, (tw + 12) * hp, size * 0.95, 8); ctx.fill();
      }
      ctx.font = `${size}px M700`;
      ctx.fillStyle = CEA.navy;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(label, 0, 0);
      const tw = ctx.measureText(label).width;
      const mp = E.outCubic(prog(t, T.list + 0.75 + row * 0.04, 0.3));
      if (mark === 'strike' && mp > 0) {
        ctx.strokeStyle = CEA.red;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4, -size * 0.32); ctx.lineTo(-4 + (tw + 10) * mp, -size * 0.28 + 3 * mp); ctx.stroke();
      } else if (mark === 'q' && mp > 0) {
        ctx.font = '34px PF900';
        ctx.fillStyle = rgba(CEA.red, mp);
        ctx.fillText('¿?', tw + 14, 2);
      } else if (mark === 'circle' && mp > 0) {
        ctx.strokeStyle = CEA.red;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(tw / 2, -size * 0.32, tw / 2 + 22, size * 0.78, -0.05, -Math.PI * 0.6, -Math.PI * 0.6 + TAU * 0.98 * mp);
        ctx.stroke();
      }
      ctx.restore();
    });
    // garabato que une dos filas (más desorden)
    const ap = E.outCubic(prog(t, T.list + 1.0, 0.45));
    if (ap > 0) {
      ctx.save();
      ctx.strokeStyle = rgba(CEA.red, 0.85);
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      const cv = curve([230, ROW_Y0 + 0 * ROW_DY - 10], [200, ROW_Y0 + 7 * ROW_DY - 12], 0.35);
      arrow(ctx, cv, ap, { color: rgba(CEA.red, 0.85), lw: 3.5, head: 16 });
      ctx.restore();
    }
    ctx.restore();

    // ideas flotando → vuelan a la lista (o se absorben en la hoja)
    IDEAS.forEach(([label, x, y, r0, style, row], i) => {
      const tIn = T.idea[i];
      if (t < tIn) return;
      const fx = x + noise(t * 0.55 + i * 1.7, 3) * 12;
      const fy = y + noise(t * 0.5 + i * 2.3, 9) * 12;
      const fr = r0 + Math.sin(t * 1.4 + i) * 0.035;
      const sIn = popInOut(t, tIn, null, 3.2, 0.45);
      if (row >= 0) {
        const tr = T.list + row * 0.035;
        const p = E.inOutCubic(prog(t, tr, 0.55));
        if (p >= 1) return;
        const [dx, rr0, size] = ROWS[row];
        const tw = textW(label, size);
        const [cx, cy] = toScreen(st, ROW_X + dx + tw / 2, ROW_Y0 + row * ROW_DY - size * 0.36);
        const px = lerp(fx, cx, p), py = lerp(fy, cy, p) - Math.sin(Math.PI * p) * 70;
        ideaChip(label, px, py, {
          size: lerp(28, size * st.sc, p), style, rot: lerp(fr, st.rot + rr0, p), scale: sIn,
          bgA: 1 - p, fg: style === 2 ? mix('#FFFFFF', CEA.navy, p) : CEA.navy, alpha: 1 - clamp(pOut * 1.2),
        });
      } else {
        const p = E.inCubic(prog(t, T.list + (i % 7) * 0.03, 0.42));
        if (p >= 1) return;
        ideaChip(label, lerp(fx, st.x, p), lerp(fy, st.y, p), { style, rot: fr, scale: sIn * (1 - p), alpha: 1 - p * 0.5 });
      }
    });

    // ¡Cuidado!
    if (t > T.warn && t < T.lift + 0.4) {
      const k = popInOut(t, T.warn, T.lift, 3.2, 0.42, 0.3);
      warnPill(540, 252, '¡CUIDADO!', k, { size: 40 });
    }

    // «Educación»: sale de la lista, crece… y ya no cabe
    if (t > T.lift) {
      const dim = E.outCubic(prog(t, T.lift, 0.4)) * (1 - clamp(pOut * 1.2));
      ctx.fillStyle = `rgba(0,14,42,${0.6 * dim})`;
      ctx.fillRect(0, 0, 1080, 1920);
      const [dx, r0, size] = ROWS[4];
      const tw0 = textW('Educación', size);
      const [rx, ry] = toScreen(st, ROW_X + dx + tw0 / 2, ROW_Y0 + 4 * ROW_DY - size * 0.36);
      const pl = E.outBack(prog(t, T.lift, 0.55), 1.3);
      const pa = E.outCubic(prog(t, T.amplio - 0.08, 0.6));
      const sk = shake(t, T.knot, 16, 0.5);
      const cx = lerp(rx, 540, clamp(pl)) + sk[0];
      const cy = lerp(ry, 760, clamp(pl)) + sk[1] - pOut * 1150;
      const fs = lerp(size, 92, pl) + 34 * pa;
      const tw = textW('Educación', fs, 'M900');
      const w = tw + lerp(24, 130, pl) + 460 * pa, h = fs * 1.85 + 36 * pa;
      ctx.save();
      ctx.globalAlpha *= 1 - clamp(pOut * 1.2);
      ctx.translate(cx, cy);
      ctx.rotate(lerp(st.rot + r0, 0, clamp(pl)));
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 14;
      rr(ctx, -w / 2, -h / 2, w, h, 26 + 10 * pl);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 4 + 4 * pa;
      ctx.strokeStyle = mix(CEA.goldLight, CEA.red, pa);
      ctx.stroke();
      ctx.font = `${fs}px M900`;
      ctx.fillStyle = CEA.navy;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Educación', 0, fs * 0.05);
      // nudo de ideas: el tema se enreda
      const kp = prog(t, T.knot, 1.3);
      if (kp > 0) {
        const n = Math.floor(KNOT.length * kp);
        ctx.strokeStyle = rgba(CEA.red, 0.88);
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const sx = w * 0.5, sy = h * 0.62;
        ctx.moveTo(KNOT[0][0] * sx, KNOT[0][1] * sy);
        for (let i = 1; i < n - 1; i++) {
          const [x1, y1] = KNOT[i], [x2, y2] = KNOT[i + 1];
          ctx.quadraticCurveTo(x1 * sx, y1 * sy, ((x1 + x2) / 2) * sx, ((y1 + y2) / 2) * sy);
        }
        ctx.stroke();
      }
      ctx.restore();
      // flechas: demasiado ancho
      if (t > T.amplio - 0.1) {
        const ap2 = E.outCubic(prog(t, T.amplio - 0.1, 0.5));
        const yy = 760 - h / 2 - 54 - pOut * 1150;
        const oa = 1 - clamp(pOut * 1.2);
        arrow(ctx, curve([440, yy], [40, yy], 0), ap2, { color: CEA.red, lw: 8, head: 26, alpha: oa });
        arrow(ctx, curve([640, yy], [1040, yy], 0), ap2, { color: CEA.red, lw: 8, head: 26, alpha: oa });
      }
      if (t > T.demasiado) {
        const k = spring(t - T.demasiado, 3, 0.5) * (1 - clamp(pOut * 1.2));
        warnPill(540, 990 + sk[1] * 0.5 - pOut * 1150, 'DEMASIADO AMPLIO', k, { size: 36 });
      }
      // signos de duda alrededor cuando se complica
      [[150, 610, 90, -0.2], [930, 640, 80, 0.25], [210, 1010, 70, 0.15], [880, 1020, 76, -0.2]].forEach(([qx, qy, qs, qr], i) => {
        const qa = popInOut(t, T.knot + 0.3 + i * 0.12, null, 3.2, 0.42);
        if (qa > 0.001) questionMark(ctx, qx, qy + Math.sin(t * 2 + i) * 8 - pOut * 1150, qs, { color: '#FFFFFF', rot: qr, scale: qa, alpha: 1 - clamp(pOut * 1.2) });
      });
    }
  }

  // ------------------------------------------------------------ 2 · identifica un problema
  const PANEL = { x: 100, y: 462, w: 880, h: 390 };
  const KPIS = [
    ['Ventas', '+4 %', GREEN, 1],
    ['Clientes', '+2 %', GREEN, 1],
    ['Rotación de personal', '38 %', CEA.red, 1],
  ];
  const BARS = [26, 30, 28, 36, 40, 46, 58, 74, 92, 112];
  const ORIG = [
    { x: 200, icon: 'briefcase', l1: 'Entorno', l2: 'profesional' },
    { x: 540, icon: 'building', l1: 'Una', l2: 'organización' },
    { x: 880, icon: 'openBook', l1: 'Estudios', l2: 'anteriores' },
  ];
  const tileRect = (i) => [124 + i * 286, 540, 260, 112];

  function tri(x, y, s, up, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    if (up) { ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x + s * 0.6, y + s * 0.4); ctx.lineTo(x - s * 0.6, y + s * 0.4); }
    else { ctx.moveTo(x, y + s * 0.6); ctx.lineTo(x + s * 0.6, y - s * 0.4); ctx.lineTo(x - s * 0.6, y - s * 0.4); }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function sceneProblema(t) {
    if (t < T.panel - 0.05 || t > T.out2 + 0.6) return;
    const pOut = E.inBack(prog(t, T.out2, 0.5), 1.2);
    const oa = 1 - clamp(pOut * 1.2);
    ctx.save();
    ctx.globalAlpha *= oa;
    ctx.translate(-pOut * 1200, 0);
    // panel
    const pin = spring(t - T.panel, 2.6, 0.62);
    ctx.save();
    ctx.translate(540, PANEL.y + PANEL.h / 2);
    ctx.scale(lerp(0.7, 1, pin), lerp(0.7, 1, pin));
    ctx.translate(-540, -(PANEL.y + PANEL.h / 2));
    ctx.globalAlpha *= clamp((t - T.panel) / 0.15);
    card(540, PANEL.y + PANEL.h / 2, PANEL.w, PANEL.h, { r: 28, shadow: 0.45 });
    // barra superior
    ctx.save();
    rr(ctx, PANEL.x, PANEL.y, PANEL.w, 58, 28);
    ctx.clip();
    ctx.fillStyle = CEA.navySoft;
    ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, 58);
    ctx.restore();
    ['#E8665A', '#F1C04F', '#58C27D'].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(PANEL.x + 34 + i * 26, PANEL.y + 29, 8, 0, TAU); ctx.fillStyle = c; ctx.fill();
    });
    text('Panel de indicadores · Empresa ABC', PANEL.x + 120, PANEL.y + 38, { size: 24, font: 'M700', color: CEA.navy, align: 'left' });
    pill(ctx, PANEL.x + PANEL.w - 78, PANEL.y + 29, '2025', { size: 20, font: 'M800', bg: '#FFFFFF', fg: CEA.navy, h: 36 });
    // indicadores
    KPIS.forEach(([label, value, color], i) => {
      const [x, y, w, h] = tileRect(i);
      const k = popInOut(t, T.kpi[i], null, 3, 0.55);
      if (k <= 0.001) return;
      const isProb = i === 2;
      const hl = isProb ? E.outBack(prog(t, T.hl, 0.4)) : 0;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(k * (1 + 0.06 * hl), k * (1 + 0.06 * hl));
      ctx.translate(-(x + w / 2), -(y + h / 2));
      rr(ctx, x, y, w, h, 18);
      ctx.fillStyle = isProb && hl > 0 ? mix(CEA.lineSoft, '#FDECEA', hl) : CEA.lineSoft;
      ctx.fill();
      if (hl > 0) { ctx.lineWidth = 4; ctx.strokeStyle = rgba(CEA.red, hl); ctx.stroke(); }
      text(label, x + 20, y + 38, { size: 20, font: 'M600', color: CEA.muted, align: 'left' });
      text(value, x + 20, y + 92, { size: 46, font: 'M900', color: isProb ? CEA.red : CEA.navy, align: 'left' });
      tri(x + 30 + textW(value, 46, 'M900'), y + 76, 16, true, color);
      ctx.restore();
      // pulsos rojos al resaltar el problema
      if (isProb && t > T.hl) {
        for (let j = 0; j < 2; j++) {
          const pp = prog(t, T.hl + j * 0.45, 0.8);
          if (pp <= 0 || pp >= 1) continue;
          const g = 10 + 40 * E.outCubic(pp);
          ctx.save();
          ctx.strokeStyle = rgba(CEA.red, 0.7 * (1 - pp));
          ctx.lineWidth = 5;
          rr(ctx, x - g, y - g, w + 2 * g, h + 2 * g, 18 + g);
          ctx.stroke();
          ctx.restore();
        }
      }
    });
    // barras «Renuncias por mes»
    if (t > T.bars - 0.05) {
      text('Renuncias por mes', 150, 694, { size: 21, font: 'M700', color: CEA.muted, align: 'left' });
      const base = 828;
      BARS.forEach((bh, i) => {
        const p = E.outCubic(prog(t, T.bars + i * 0.05, 0.4));
        if (p <= 0) return;
        const x = 168 + i * 77;
        const hot = i >= 7;
        const hl = hot ? clamp((t - T.hl) / 0.3) : 0;
        rr(ctx, x, base - bh * p, 44, bh * p, 8);
        ctx.fillStyle = hot ? mix('#E9A39C', CEA.red, hl) : '#C9D6EC';
        ctx.fill();
      });
      ctx.fillStyle = CEA.line;
      ctx.fillRect(150, base + 2, 790, 3);
      // tendencia
      const tp = E.outCubic(prog(t, T.hl + 0.15, 0.6));
      if (tp > 0) {
        const pts = BARS.map((bh, i) => [190 + i * 77, 828 - bh - 16]);
        ctx.save();
        ctx.beginPath();
        ctx.rect(150, 600, 30 + 790 * tp, 260);
        ctx.clip();
        ctx.strokeStyle = CEA.red;
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.restore();
      }
    }
    // barrido de análisis
    const sp = prog(t, T.scan, 0.8);
    if (sp > 0 && sp < 1) {
      ctx.save();
      rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 28);
      ctx.clip();
      const sx = PANEL.x - 120 + (PANEL.w + 240) * E.inOutCubic(sp);
      const g = ctx.createLinearGradient(sx - 110, 0, sx + 110, 0);
      g.addColorStop(0, 'rgba(214,168,76,0)');
      g.addColorStop(0.5, 'rgba(214,168,76,0.28)');
      g.addColorStop(1, 'rgba(214,168,76,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - 110, PANEL.y, 220, PANEL.h);
      ctx.restore();
    }
    ctx.restore();

    // tarjeta del problema (sale del indicador resaltado)
    if (t > T.prob) {
      const p = E.outBack(prog(t, T.prob, 0.5), 1.2);
      const [x, y, w, h] = tileRect(2);
      const cx = lerp(x + w / 2, 540, clamp(p)), cy = lerp(y + h / 2, 928, clamp(p));
      const s = lerp(0.3, 1, p);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      card(0, 0, 880, 96, { r: 24, shadow: 0.4 });
      ctx.save();
      rr(ctx, -440, -48, 880, 96, 24);
      ctx.clip();
      ctx.fillStyle = CEA.red;
      ctx.fillRect(-440, -48, 14, 96);
      ctx.restore();
      ctx.save();
      ctx.translate(-372, 2);
      ICONS.question(ctx, 58, CEA.navy);
      ctx.restore();
      text('¿Por qué renuncian los trabajadores?', -320, 12, { size: 32, font: 'M800', color: CEA.navy, align: 'left' });
      const tg = spring(t - T.prob - 0.2, 3, 0.5);
      if (tg > 0.001) pill(ctx, -300, -50, 'PROBLEMA', { size: 19, font: 'M800', bg: CEA.red, fg: '#FFFFFF', ls: 3, h: 38, scale: tg });
      ctx.restore();
      if (t > T.probTag) iconBadge(ctx, 'search', 924, 928, 34, { scale: spring(t - T.probTag, 3, 0.5) });
      sparkBurst(ctx, t, T.probTag + 0.05, 924, 928, { n: 8, dist: 120, color: CEA.goldBright, seed: 31, size: 14, dur: 0.6 });
    }

    // de dónde surge
    ORIG.forEach((o, i) => {
      if (t < T.src[i]) return;
      const k = spring(t - T.src[i], 3, 0.52);
      const cy = 1128;
      ctx.save();
      ctx.translate(o.x, cy + (1 - k) * 60);
      ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
      ctx.globalAlpha *= clamp(k * 2);
      card(0, 0, 290, 168, { r: 26, fill: CEA.navyMid, stroke: (a, b) => goldGrad(ctx, a, 0, b, 0), lw: 3, shadow: 0.4 });
      text(o.l1, 0, 22, { size: 29, font: 'M800', color: '#FFFFFF' });
      text(o.l2, 0, 60, { size: 29, font: 'M800', color: CEA.goldBright });
      ctx.restore();
      iconBadge(ctx, o.icon, o.x, cy - 84 + (1 - k) * 60, 42, { scale: k });
      // conector hacia el problema
      const cp = E.outCubic(prog(t, T.src[i] + 0.1, 0.35));
      if (cp > 0) {
        ctx.save();
        ctx.setLineDash([8, 10]);
        ctx.strokeStyle = rgba(CEA.goldLight, 0.8);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(o.x, 1002);
        ctx.lineTo(o.x, lerp(1002, 980, cp));
        ctx.stroke();
        ctx.restore();
      }
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 3 · verifica la información
  const RES = [
    { x: 200, icon: 'article', title: 'Artículos', sub: 'Scopus · SciELO' },
    { x: 540, icon: 'database', title: 'Bases de datos', sub: 'Repositorios' },
    { x: 880, icon: 'folder', title: 'Documentos', sub: 'Informes · normas' },
  ];
  const RES_Y = 606, RES_W = 296, RES_H = 236;

  function resCards(t, k = null) {
    RES.forEach((c, i) => {
      const s = k == null ? spring(t - T.res[i], 3, 0.55) : k;
      if (s <= 0.001) return;
      ctx.save();
      ctx.translate(c.x, RES_Y);
      ctx.scale(s, s);
      card(0, 0, RES_W, RES_H, { r: 26, shadow: 0.4 });
      text(c.title, 0, 58, { size: 30, font: 'M800', color: CEA.navy });
      text(c.sub, 0, 94, { size: 21, font: 'M600', color: CEA.muted });
      ctx.restore();
      iconBadge(ctx, c.icon, c.x, RES_Y - 44, 50, { scale: s });
      if (t > T.chk[i]) checkBadge(c.x + RES_W / 2 - 22, RES_Y - RES_H / 2 + 22, 26, prog(t, T.chk[i], 0.45));
    });
  }

  function lens(t) {
    if (t < T.lens0 || t > T.lensOut + 0.5) return;
    const lx = keys(t, [[T.lens0, -170], [T.chk[0] - 0.05, 200], [T.chk[1] - 0.05, 540], [T.chk[2] - 0.05, 880], [T.lensOut + 0.4, 1290]]);
    const ly = RES_Y - 6 + Math.sin(t * 3) * 8 + keys(t, [[T.lensOut, 0], [T.lensOut + 0.4, -160]]);
    const R = 98;
    // vista ampliada dentro del lente
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, R - 6, 0, TAU); ctx.clip();
    ctx.fillStyle = CEA.navyDeep;
    ctx.fillRect(lx - R, ly - R, R * 2, R * 2);
    ctx.translate(lx, ly);
    ctx.scale(1.45, 1.45);
    ctx.translate(-lx, -ly);
    resCards(t, 1);
    ctx.restore();
    // brillo del vidrio, aro y mango
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(lx, ly, R - 26, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ctx.translate(lx, ly);
    ctx.rotate(Math.PI / 4);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    rr(ctx, R - 4, -15, 120, 30, 15);
    ctx.fillStyle = CEA.navyDeep;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4;
    ctx.strokeStyle = goldGrad(ctx, R, 0, R + 120, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
    ctx.lineWidth = 16;
    ctx.strokeStyle = goldGrad(ctx, -R, -R, R, R);
    ctx.stroke();
    ctx.restore();
  }

  function checkRow(y, label, tIn, tOk, t, { lock = false } = {}) {
    if (t < tIn) return;
    const k = spring(t - tIn, 3, 0.55);
    ctx.save();
    ctx.translate(540 + (1 - k) * -120, y);
    ctx.globalAlpha *= clamp(k * 2);
    card(0, 0, 840, 80, { r: 40, shadow: 0.35 });
    const ok = prog(t, tOk, 0.45);
    if (ok > 0) checkBadge(-372, 0, 25, ok);
    else { ctx.beginPath(); ctx.arc(-372, 0, 24, 0, TAU); ctx.strokeStyle = CEA.line; ctx.lineWidth = 4; ctx.stroke(); }
    text(label, -330, 11, { size: 31, font: 'M800', color: CEA.navy, align: 'left' });
    if (lock) {
      ctx.save();
      ctx.translate(360, 0);
      ICONS.lock(ctx, 54, ok > 0 ? GREEN : CEA.navy, E.outBack(prog(t, T.unlock, 0.4)));
      ctx.restore();
    }
    ctx.restore();
  }

  function gauge(t) {
    if (t < T.gauge) return;
    const k = spring(t - T.gauge, 2.8, 0.55);
    const cx = 540, cy = 1162, R = 148;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.lineCap = 'butt';
    ctx.lineWidth = 30;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, TAU); ctx.stroke();
    [[CEA.red, 1, 1.33], ['#F1B83A', 1.34, 1.66], [GREEN, 1.67, 2]].forEach(([c, a, b]) => {
      ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * a, Math.PI * b); ctx.stroke();
    });
    const v = keys(t, [[T.gauge + 0.2, 0.06], [T.needle[0] + 0.45, 0.46], [T.needle[1] + 0.5, 0.9]]) + Math.sin(t * 9) * 0.006;
    const ang = Math.PI + v * Math.PI;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * (R - 30), Math.sin(ang) * (R - 30)); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU);
    ctx.fillStyle = goldGrad(ctx, -20, 0, 20, 0);
    ctx.fill();
    ctx.restore();
    text('VIABILIDAD', cx, cy + 52, { size: 25, font: 'M800', color: CEA.goldBright, ls: 6 });
    // sello «¡VIABLE!»
    if (t > T.viable) {
      const p = clamp((t - T.viable) / 0.28);
      const s = lerp(1.7, 1, E.outCubic(p));
      ctx.save();
      ctx.translate(830, 1092);
      ctx.rotate(-0.16);
      ctx.scale(s, s);
      ctx.globalAlpha *= p;
      ctx.font = '50px M900';
      ctx.letterSpacing = '2px';
      const tw = ctx.measureText('¡VIABLE!').width;
      rr(ctx, -tw / 2 - 26, -44, tw + 52, 88, 18);
      ctx.fillStyle = 'rgba(47,168,102,0.16)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = GREEN;
      ctx.stroke();
      ctx.fillStyle = '#6BE39B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¡VIABLE!', 0, 3);
      ctx.restore();
      sparkBurst(ctx, t, T.viable + 0.05, 830, 1092, { n: 12, dist: 220, color: '#6BE39B', seed: 61, size: 16, dur: 0.7 });
    }
  }

  function sceneVerifica(t) {
    if (t < T.res[0] - 0.05 || t > T.out3 + 0.6) return;
    const pOut = E.inBack(prog(t, T.out3, 0.5), 1.2);
    ctx.save();
    ctx.globalAlpha *= 1 - clamp(pOut * 1.2);
    ctx.translate(-pOut * 1200, 0);
    resCards(t);
    lens(t);
    checkRow(822, 'Fuentes académicas confiables', T.row1, T.row1ok, t);
    checkRow(922, 'Acceso a los datos', T.row2, T.unlock + 0.2, t, { lock: true });
    gauge(t);
    ctx.restore();
  }

  // ------------------------------------------------------------ 4 · delimita el tema (embudo)
  const FUN_TOP = 470, SEG_H = 104, SEG_GAP = 9;
  const FUN_BOT = FUN_TOP + 4 * SEG_H + 3 * SEG_GAP;
  const fw = (y) => lerp(920, 330, (y - FUN_TOP) / (FUN_BOT - FUN_TOP));
  const FSEG = [
    { label: 'FENÓMENO', q: '¿Qué estudiarás?', icon: 'bulb' },
    { label: 'POBLACIÓN', q: '¿En quiénes?', icon: 'people' },
    { label: 'LUGAR', q: '¿Dónde?', icon: 'pin' },
    { label: 'PERIODO', q: '¿Cuándo?', icon: 'calendar' },
  ];
  const segY = (i) => FUN_TOP + i * (SEG_H + SEG_GAP);
  const segMid = (i) => segY(i) + SEG_H / 2;
  const CHIPS = [null, 'trabajadores', 'Empresa ABC · Chiclayo', '2025'];
  const FINAL_Y = 1092;

  function funnel(t, oa) {
    FSEG.forEach((s, i) => {
      const tIn = T.fun + i * 0.1;
      if (t < tIn) return;
      const a = clamp((t - tIn) / 0.25) * oa;
      const y0 = segY(i), y1 = y0 + SEG_H;
      const w0 = fw(y0), w1 = fw(y1);
      const on = E.outCubic(prog(t, T.f[i], 0.35));
      const flash = t > T.pass[i] ? Math.max(0, 1 - (t - T.pass[i]) / 0.4) : 0;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.beginPath();
      ctx.moveTo(540 - w0 / 2, y0); ctx.lineTo(540 + w0 / 2, y0); ctx.lineTo(540 + w1 / 2, y1); ctx.lineTo(540 - w1 / 2, y1); ctx.closePath();
      if (on > 0) {
        ctx.shadowColor = rgba(CEA.goldLight, 0.55 * on);
        ctx.shadowBlur = 26 * on;
      }
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, mix(CEA.navyMid, CEA.navyLight, 0.35 * on, 0.25 + 0.7 * on));
      g.addColorStop(1, mix(CEA.navyDeep, CEA.navyMid, on, 0.25 + 0.7 * on));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 3 + 1.5 * on;
      ctx.strokeStyle = on > 0 ? goldGrad(ctx, 540 - w0 / 2, 0, 540 + w0 / 2, 0) : 'rgba(255,255,255,0.3)';
      ctx.stroke();
      if (flash > 0) {
        ctx.fillStyle = rgba(CEA.goldBright, 0.45 * flash);
        ctx.fill();
      }
      // rótulo: ícono + filtro + pregunta
      const la = 0.35 + 0.65 * on;
      const lw = Math.max(textW(s.label, 30, 'M800', 3), textW(s.q, 24, 'M600'));
      const gx = 540 - (46 + 18 + lw) / 2;
      const ym = y0 + SEG_H / 2;
      const ik = 1 + 0.25 * Math.sin(Math.PI * prog(t, T.f[i], 0.35));
      ctx.globalAlpha *= la;
      ctx.save();
      ctx.translate(gx + 23, ym);
      ctx.scale(ik, ik);
      ICONS[s.icon](ctx, 50, '#FFFFFF');
      ctx.restore();
      text(s.label, gx + 64, ym - 4, { size: 30, font: 'M800', color: '#FFFFFF', align: 'left', ls: 3 });
      text(s.q, gx + 64, ym + 30, { size: 24, font: 'M600', color: CEA.goldBright, align: 'left' });
      ctx.restore();
    });
    // boquilla
    const na = clamp((t - T.fun - 0.4) / 0.25) * oa;
    if (na > 0) {
      ctx.save();
      ctx.globalAlpha *= na;
      ctx.beginPath();
      ctx.moveTo(540 - fw(FUN_BOT) / 2, FUN_BOT); ctx.lineTo(540 + fw(FUN_BOT) / 2, FUN_BOT);
      ctx.lineTo(540 + 80, FUN_BOT + 38); ctx.lineTo(540 - 80, FUN_BOT + 38); ctx.closePath();
      ctx.fillStyle = 'rgba(11,58,128,0.55)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(214,168,76,0.8)';
      ctx.stroke();
      ctx.restore();
    }
    // «si corresponde» junto al periodo
    if (t > T.opt) {
      const k = popInOut(t, T.opt, null, 3, 0.5) * oa;
      const y = segMid(3);
      pill(ctx, 540 + fw(y) / 2 + 128, y, 'si corresponde', { size: 22, font: 'M700', bg: CEA.goldPale, fg: CEA.navy, scale: k, h: 44 });
    }
  }

  /** Tarjeta del tema delimitado (también la usa el cierre). */
  function topicCard(x, y, s, t, { check = 0 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    card(0, 0, 880, 206, { r: 28, stroke: (a, b) => goldGrad(ctx, a, 0, b, 0), lw: 5, shadow: 0.45 });
    text('TEMA DELIMITADO', 0, -56, { size: 21, font: 'M800', color: CEA.gold, ls: 5 });
    text('Satisfacción laboral de los trabajadores', 0, 0, { size: 32, font: 'M800', color: CEA.navy });
    text('de la empresa ABC · Chiclayo · 2025', 0, 52, { size: 32, font: 'M800', color: CEA.navyLight });
    ctx.restore();
    if (check > 0) checkBadge(x + 430 * s - 8, y - 103 * s + 8, 30, check, CEA.gold);
  }

  function sceneDelimita(t) {
    if (t < T.fun - 0.05 || t > T.out4 + 0.7) return;
    const pOut = E.inCubic(prog(t, T.out4, 0.45));
    const oa = 1 - pOut;
    funnel(t, oa);
    // «EJEMPLO»
    if (t > T.ex) pill(ctx, 540, 304, 'EJEMPLO', { size: 28, font: 'M800', bg: goldBg, fg: CEA.navyDeep, ls: 5, h: 58, scale: spring(t - T.ex, 3, 0.5), alpha: oa });
    // tema general → ficha que cae por el embudo → tema delimitado
    if (t > T.gen && t < T.exit + 0.05) {
      const k = spring(t - T.gen, 3, 0.55);
      const d = E.inOutCubic(prog(t, T.drop, 0.3));
      const y = t < T.drop ? 392 : keys(t, [[T.drop, 392], [T.pass[0], segMid(0)], [T.pass[1], segMid(1)], [T.pass[2], segMid(2)], [T.pass[3], segMid(3)], [T.exit, FUN_BOT + 30]]);
      const w = lerp(880, 400, d), h = lerp(96, 66, d), fs = lerp(42, 28, d);
      ctx.save();
      ctx.translate(540, y);
      ctx.scale(k, k);
      card(0, 0, w, h, { r: h / 2, stroke: d < 0.5 ? CEA.navyLight : (a, b) => goldGrad(ctx, a, 0, b, 0), lw: 3 + 2 * d, dash: d < 0.5 ? [12, 9] : null, shadow: 0.4 });
      const gt = t > T.genTag && d < 0.5 ? spring(t - T.genTag, 3, 0.5) * (1 - d * 2) : 0;
      const tw = textW('Satisfacción laboral', fs, 'M800');
      const shift = gt > 0 ? -90 * Math.min(1, gt) : 0;
      text('Satisfacción laboral', shift, fs * 0.36, { size: fs, font: 'M800', color: CEA.navy });
      if (gt > 0.001) pill(ctx, shift + tw / 2 + 108, 0, 'en general', { size: 24, font: 'M700', bg: CEA.navySoft, fg: CEA.navy, scale: gt, h: 48 });
      ctx.restore();
    }
    // fichas que se suman en cada filtro
    for (let i = 1; i < 4; i++) {
      const tp = T.pass[i] - 0.28;
      if (t < tp || t > T.pass[i] + 0.1) continue;
      const p = E.inOutCubic(prog(t, tp, 0.36));
      const y = segMid(i);
      const x0 = 540 + fw(y) / 2 + 40;
      pill(ctx, lerp(x0 + 60, 560, p), lerp(y - 50, y, p), CHIPS[i], { size: 22, font: 'M800', bg: CEA.goldPale, fg: CEA.navy, h: 44, scale: 1 - 0.6 * p, alpha: oa * (1 - clamp((p - 0.8) * 5)) });
    }
    // sale el tema delimitado
    if (t > T.exit) {
      const p = E.outBack(prog(t, T.exit, 0.45), 1.2);
      const up = E.inOutCubic(prog(t, T.out4, 0.6));
      const y = lerp(lerp(FUN_BOT + 30, FINAL_Y, clamp(p)), 560, up);
      const s = lerp(0.42, 1, p) * lerp(1, 0.94, up);
      topicCard(540, y, s, t, { check: prog(t, T.land + 0.12, 0.45) });
      if (up <= 0) sparkBurst(ctx, t, T.land + 0.05, 540, FINAL_Y, { n: 14, dist: 380, color: CEA.goldBright, seed: 81, size: 18, dur: 0.8 });
    }
  }

  // ------------------------------------------------------------ 5 · cierre del contenido
  const OUT = [
    { x: 300, icon: 'target', title: 'Objetivos', lines: ['General', 'Específicos'], tk: 'obj' },
    { x: 780, icon: 'question', title: 'Preguntas', lines: ['¿Qué…?', '¿Cómo…?', '¿Por qué…?'], tk: 'preg' },
  ];
  function sceneCierre(t) {
    if (t < T.out4 - 0.05 || t > T.end + 0.7) return;
    headline(ctx, { text: 'Un tema bien *delimitado*', x: 540, y: 392, size: 74, font: 'PF800i', color: '#FFFFFF', hl: CEA.goldBright, tIn: T.s5 - 0.05, stagger: 0.1, ls: 0 }, t);
    if (t > T.out4 + 0.6) {
      topicCard(540, 560, 0.94, t, { check: 1 });
      sparkBurst(ctx, t, T.ok, 540 + 404, 560 - 97, { n: 10, dist: 160, color: CEA.goldBright, seed: 91, size: 16, dur: 0.6 });
    }
    // flechas hacia objetivos y preguntas
    const a1 = E.outCubic(prog(t, T.arrows, 0.5)), a2 = E.outCubic(prog(t, T.arrows + 0.12, 0.5));
    arrow(ctx, curve([440, 668], [312, 804], 0.18), a1, { color: CEA.goldLight, lw: 7, head: 24 });
    arrow(ctx, curve([640, 668], [768, 804], -0.18), a2, { color: CEA.goldLight, lw: 7, head: 24 });
    OUT.forEach((o, i) => {
      const tIn = T[o.tk];
      if (t < tIn) return;
      const k = spring(t - tIn, 3, 0.5);
      const cy = 980;
      ctx.save();
      ctx.translate(o.x, cy + (1 - k) * 50);
      ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
      ctx.globalAlpha *= clamp(k * 2);
      card(0, 0, 404, 300, { r: 28, shadow: 0.45 });
      text(o.title, 0, -50, { size: 38, font: 'M800', color: CEA.navy });
      o.lines.forEach((ln, j) => {
        const yy = (o.lines.length === 2 ? 8 : -2) + j * (o.lines.length === 2 ? 52 : 44);
        ctx.beginPath(); ctx.arc(-120, yy - 9, 7, 0, TAU); ctx.fillStyle = CEA.goldLight; ctx.fill();
        text(ln, -100, yy, { size: 27, font: 'M700', color: CEA.muted, align: 'left' });
      });
      ctx.restore();
      iconBadge(ctx, o.icon, o.x, cy - 150 + (1 - k) * 50, 48, { scale: k });
      if (t > T.done) checkBadge(o.x + 202 - 24, cy - 150 + 24, 26, prog(t, T.done + i * 0.1, 0.45));
      sparkBurst(ctx, t, T.done + i * 0.1, o.x, cy, { n: 10, dist: 240, color: CEA.goldBright, seed: 97 + i, size: 16, dur: 0.7 });
    });
  }

  // ------------------------------------------------------------ 6 · cierre de marca
  const endCard = (t) => drawEndCard(ctx, t, {
    tLogo: T.logo, tMarca: T.marca, slogan: 'Te acompañamos en|*tu investigación.*', tSlogan: T.slogan,
    sloganY: 824, sloganSize: 72, tWa: T.wa, waY: 1012, tWeb: T.web, webY: 1142,
  });

  // ------------------------------------------------------------ búho
  const BUHO_KEYS = [
    [-1, 'curioso'],                          // ¿Todavía no sabes qué tema elegir…?
    [M1.cuidado - 0.05, 'sorprendido'],       // ¡Cuidado!
    [M1.complicar - 0.05, 'serio'],           // …puede complicar toda tu investigación
    [M2.primero, 'feliz'],
    [M2.identifica + 0.2, 'pensativo'],       // revisa el panel de datos
    [M2.situacion + 0.1, 'sorprendido'],      // ¡ahí hay un problema!
    [M2.puede, 'feliz'],
    [M3.comprueba, 'pensativo'],              // la lupa revisa las fuentes
    [M3.confiables + 0.15, 'feliz'],
    [M3.viable - 0.25, 'guino'],              // ¡viable!
    [M4.tercero, 'feliz'],
    [M4.por, 'curioso'],                      // por ejemplo…
    [M4.especifica - 0.05, 'emocionado'],     // sale el tema delimitado
    [M5.un, 'feliz'],
    [M5.investigacion - 0.1, 'emocionado'],
    [M6.guarda - 0.1, 'feliz'],
    [M6.siguenos - 0.1, 'guino'],
  ];
  const SPARKS = [M3.viable - 0.25, M4.especifica - 0.05, M5.investigacion - 0.1, M6.siguenos - 0.1];
  const OWL = { x: 540, y: 1716, w: 470 };

  function drawOwl(t) {
    const enter = spring(t + 0.45, 2.4, 0.6);
    const onEnd = t > T.end + 0.3;
    drawBuho(ctx, { ...OWL, t, keys: BUHO_KEYS, voice: VOICE, enter, glow: onEnd ? 0.4 : 1, shadow: onEnd ? 0.6 : 1 });
    for (const tk of SPARKS) {
      sparkBurst(ctx, t, tk, OWL.x, OWL.y - 260, { n: 9, dist: 300, color: tk > T.end ? CEA.gold : CEA.goldBright, seed: Math.round(tk * 10), size: 18, dur: 0.65 });
    }
    if (t < T.follow) owlBubble(ctx, t, T.save, '¡Guárdalo!', { icon: 'bookmark' });
    else owlBubble(ctx, t, T.follow, '¡Síguenos!');
  }

  // ------------------------------------------------------------ fotograma
  function renderFrame(c, t) {
    ctx = c;
    const reveal = E.inOutCubic(prog(t, T.end, 0.62));
    if (reveal < 1) {
      bgNavy(ctx, t);
      brandBug(ctx, t, { alpha: clamp((t - 0.4) / 0.4) });
      const k = shake(t, T.warn, 12, 0.35);
      ctx.save();
      ctx.translate(k[0], k[1]);
      sceneHook(t);
      sceneProblema(t);
      sceneVerifica(t);
      sceneDelimita(t);
      sceneCierre(t);
      ctx.restore();
      stepHeader(ctx, t, { n: 1, title: 'Identifica un problema', tIn: T.h1, tOut: T.out2 });
      stepHeader(ctx, t, { n: 2, title: 'Verifica la información', tIn: T.h2, tOut: T.out3 });
      stepHeader(ctx, t, { n: 3, title: 'Delimita el tema', tIn: T.h3, tOut: T.ex });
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
  cue(T.title0 + 0.1, 'typing', { dur: T.title1 - T.title0, gain: 0.42 });
  T.idea.forEach((ti, i) => cue(ti, 'pop', { pitch: 0.9 + (i % 6) * 0.08, gain: 0.28, pan: IDEAS[i][1] < 540 ? -0.45 : IDEAS[i][1] > 540 ? 0.45 : 0 }));
  cue(T.list, 'whoosh', { dur: 0.5, gain: 0.6 });
  cue(T.list + 0.45, 'paper', { gain: 0.5 });
  cue(T.warn, 'impact', { gain: 0.6 });
  cue(T.list + 0.8, 'scribble', { dur: 0.45, gain: 0.3 });
  cue(T.lift, 'swoosh_up', { gain: 0.5 });
  cue(T.demasiado, 'pop_big', { gain: 0.55 });
  cue(T.amplio - 0.1, 'riser', { dur: 0.55, gain: 0.35 });
  cue(T.knot, 'scribble', { dur: 1.1, gain: 0.45 });
  cue(T.knot + 0.05, 'impact', { gain: 0.45 });
  cue(T.out1, 'whoosh', { dur: 0.5, gain: 0.7 });
  cue(T.h1, 'step', { gain: 0.6 });
  cue(T.panel, 'swipe', { gain: 0.5 });
  T.kpi.forEach((tk, i) => cue(tk, 'blip', { pitch: 1 + i * 0.12, gain: 0.35 }));
  cue(T.bars, 'ticks', { dur: 0.5, gain: 0.3 });
  cue(T.scan, 'scan', { dur: 0.8, gain: 0.45 });
  cue(T.hl, 'pop_big', { gain: 0.55 });
  cue(T.hl + 0.02, 'focus', { gain: 0.4 });
  cue(T.prob, 'swipe', { gain: 0.5 });
  cue(T.probTag, 'success_small', { gain: 0.45 });
  T.src.forEach((ts, i) => cue(ts, 'pop', { pitch: 1 + i * 0.1, gain: 0.5, pan: [-0.5, 0, 0.5][i] }));
  cue(T.out2, 'whoosh', { dur: 0.5, gain: 0.7 });
  cue(T.h2, 'step', { pitch: 1.12, gain: 0.6 });
  T.res.forEach((tr, i) => cue(tr, 'pop', { pitch: 1 + i * 0.1, gain: 0.42, pan: [-0.5, 0, 0.5][i] }));
  cue(T.lens0, 'swoosh_up', { gain: 0.4 });
  T.chk.forEach((tc, i) => cue(tc, 'success_small', { gain: 0.42, pan: [-0.5, 0, 0.5][i] }));
  cue(T.row1, 'swipe', { gain: 0.45 });
  cue(T.row1ok, 'blip', { gain: 0.45 });
  cue(T.row2, 'swipe', { gain: 0.45 });
  cue(T.unlock, 'tap', { gain: 0.5 });
  cue(T.unlock + 0.2, 'success_small', { gain: 0.45 });
  cue(T.gauge, 'pop', { gain: 0.45 });
  cue(T.needle[0], 'ticks', { dur: 0.45, gain: 0.3 });
  cue(T.needle[1], 'ticks', { dur: 0.5, gain: 0.32 });
  cue(T.viable, 'pop_big', { gain: 0.6 });
  cue(T.viable + 0.05, 'success', { gain: 0.45 });
  cue(T.out3, 'whoosh', { dur: 0.5, gain: 0.65 });
  cue(T.h3, 'step', { pitch: 1.25, gain: 0.6 });
  [0, 1, 2, 3].forEach((i) => cue(T.fun + i * 0.1, 'swipe', { pitch: 1 + i * 0.08, gain: 0.28 }));
  T.f.forEach((tf, i) => cue(tf, 'pop', { pitch: 0.95 + i * 0.12, gain: 0.5 }));
  T.f.forEach((tf) => cue(tf + 0.04, 'shimmer', { gain: 0.18 }));
  cue(T.opt, 'blip', { pitch: 1.2, gain: 0.35 });
  cue(T.ex, 'pop', { gain: 0.45 });
  cue(T.gen, 'swipe', { gain: 0.5 });
  cue(T.genTag, 'blip', { gain: 0.4 });
  cue(T.drop, 'whoosh', { dur: 0.35, gain: 0.4 });
  T.pass.forEach((tp, i) => cue(tp, 'blip', { pitch: 0.9 + i * 0.15, gain: 0.42 }));
  cue(T.exit, 'pop_big', { gain: 0.5 });
  cue(T.land, 'success', { gain: 0.5 });
  cue(T.land + 0.05, 'shimmer', { gain: 0.4 });
  cue(T.out4, 'swoosh_up', { gain: 0.45 });
  cue(T.ok, 'success_small', { gain: 0.4 });
  cue(T.arrows, 'swoosh_up', { gain: 0.3, pan: -0.3 });
  cue(T.arrows + 0.12, 'swoosh_up', { pitch: 1.1, gain: 0.3, pan: 0.3 });
  cue(T.obj, 'pop_big', { gain: 0.5, pan: -0.4 });
  cue(T.preg, 'pop_big', { pitch: 1.1, gain: 0.5, pan: 0.4 });
  cue(T.done, 'shimmer', { gain: 0.55 });
  cue(T.done + 0.05, 'success_small', { gain: 0.4 });
  cue(T.end - 0.55, 'riser', { dur: 0.6, gain: 0.4 });
  cue(T.end, 'swoosh_up', { gain: 0.6 });
  cue(T.marca, 'logo', { gain: 0.8 });
  cue(T.save, 'pop', { pitch: 1.1, gain: 0.5 });
  cue(T.follow, 'pop', { pitch: 1.25, gain: 0.5 });
  cue(T.wa, 'pop_big', { gain: 0.5 });
  cue(T.web, 'blip', { pitch: 1.2, gain: 0.35 });

  return { T, renderFrame, cues, duration: END, output: 'group-cea_tema-tesis_45s_9x16.mp4' };
}
