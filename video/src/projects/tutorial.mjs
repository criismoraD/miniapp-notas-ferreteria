// Video tutorial "Así funciona Manos a la Obra" (1080 × 1920, 30–40 s).
// Muestra los flujos reales de la app paso a paso:
//   1) alta de producto con foto + IA, 2) lectura de la lista del cliente,
//   3) venta por dictado, 4) cobro + boleta PDF, 5) stock y ventas del día,
// y cierra con el botón de WhatsApp y el número.
// makeTutorial(tl, TH) arma el video con un "tema" (TH): este archivo trae la
// versión de ferretería; tutorial-negocios.mjs la versión para cualquier negocio
// (cada paso en un rubro distinto, con insignia de rubro y cambio de tienda).
import { C, IMG, usePattern } from '../lib/assets.mjs';
import { clamp, E, lerp, prog, spring, popInOut, rgba, mix, soles, noise, TAU } from '../lib/core.mjs';
import { rr, fillRR, strokeRR, text, icon, circle, ring, sparkle, speechBubble, tapRipple, glint, checkStroke, applyShadow, measure, appIcon, hand } from '../lib/draw.mjs';
import { drawPhone, appToCanvas } from '../lib/phone.mjs';
import * as UI from '../lib/ui.mjs';
import * as U2 from '../lib/ui2.mjs';
import { drawDonJose, blinkAt } from '../lib/donjose.mjs';
import { W, H, bgCream, particles, confetti, burstRings, sparkBurst, twinkles, vignette, pillTag } from '../lib/fx.mjs';
import { headline, typed, counter } from '../lib/kinetic.mjs';
import { noteList, listItemY } from '../lib/paper.mjs';
import { waButton } from '../lib/cta.mjs';
import { glyph } from '../lib/glyphs.mjs';
import { RUBROS, RUBROS_CARRUSEL } from '../lib/rubros.mjs';

export function makeTutorial(tl, TH) {
  usePattern(TH.pattern || 'herramientas');
  const seg = (id) => tl.segments.find((s) => s.id === id);
  const S0 = seg('n_intro');
  const S1 = seg('n_paso1');
  const S2 = seg('n_paso2');
  const S3 = seg('n_paso3');
  const DJ = seg('dj_venta');
  const SL = seg('n_lista');
  const S4 = seg('n_paso4');
  const S5 = seg('n_paso5');
  const WA = seg('n_whatsapp');
  const END = tl.duration;
  const SW = !!TH.switches;       // cambio de tienda entre pasos (versión general)
  const P1 = TH.p1, P2 = TH.p2, SALE = TH.sale, P5 = TH.p5;

  const env = (name, t) => {
    const arr = tl.env[name];
    const i = t * tl.envRate;
    const i0 = Math.floor(i);
    if (i0 < 0 || i0 >= arr.length - 1) return 0;
    return lerp(arr[i0], arr[i0 + 1], i - i0);
  };
  const mouthAt = (t) => clamp((Math.max(env('donjose', t), env('donjose', t - 0.025) * 0.85) - 0.36) / 0.48);

  // ------------------------------------------------------------ tiempos
  const T = {};
  // Intro: tocar el ícono de la app
  T.phoneIn = 0.0;
  T.iconHl = 0.95;
  T.tapIcon = 1.95;
  T.open = 2.08;          // animación de apertura (ícono → splash)
  T.splash = T.open + 0.42;
  T.home0 = 2.95;
  // Paso 1
  T.step1 = S1.speechStart - 0.25;
  T.tapInv = S1.marks.primero + 0.42;
  T.inv1 = T.tapInv + 0.08;
  T.tapFoto = S1.marks.productos + 0.02;
  T.cam1 = T.tapFoto + 0.2;
  T.shot1 = S1.marks.foto + 0.02;
  T.ai1 = T.shot1 + 0.36;
  T.ai1b = S1.marks.ia;
  T.review = S1.marks.completa - 0.22;
  T.fillName = S1.marks.completa;
  T.fillPrice = T.fillName + 0.28;
  T.fillCat = T.fillPrice + 0.2;
  T.fillDesc = S1.marks.datos;
  T.tapStock = S1.speechEnd - 0.08;
  T.typeStock = T.tapStock + 0.14;
  T.tapSave = T.typeStock + 0.42;
  T.saved = T.tapSave + 0.2;
  // Paso 2
  T.step2 = S2.speechStart - 0.32;
  T.tapHome2 = T.step2 + 0.28;
  T.home2 = T.tapHome2 + 0.08;
  T.sw2 = T.step2 + 0.12;          // (general) cambio de tienda: boutique → librería
  T.paperIn = S2.marks.cliente;
  T.tapNotes = S2.marks.lista + 0.4;
  T.cam2 = T.tapNotes + 0.22;
  T.shot2 = S2.marks.foto + 0.02;
  T.paperOut = T.shot2 + 0.3;
  T.ai2 = T.shot2 + 0.32;
  T.ai2b = T.ai2 + 0.3;
  T.result = S2.marks.aplicacion + 0.32;
  T.rows2 = [0, 1, 2].map((i) => S2.marks.encuentra + 0.04 + i * 0.2);
  T.sim2 = S2.marks.producto - 0.02;
  T.btn2 = T.sim2 + 0.12;
  T.tapAdd = S2.speechEnd + 0.18;
  T.added = T.tapAdd + 0.16;
  // Paso 3
  T.step3 = S3.speechStart - 0.3;
  T.sw3 = T.step3 + 0.02;          // (general) cambio de tienda: librería → cafetería
  T.tapVoz = S3.marks.vender + 0.18;
  T.dict = T.tapVoz + 0.2;
  T.tapPlay = S3.marks.habla + 0.05;
  T.listen = T.tapPlay + 0.1;
  T.djIn = DJ.speechStart - 0.25;
  T.djOut = DJ.speechEnd + 0.22;
  T.tapSend = DJ.speechEnd + 0.24;
  T.saleDlg = T.tapSend + 0.22;
  T.lines3 = [0, 1, 2, 3, 4].map((i) => SL.marks.venta + i * 0.11);
  T.tapCobrar = SL.speechEnd + 0.22;
  // Paso 4
  T.step4 = S4.speechStart - 0.32;
  T.cobro = T.tapCobrar + 0.14;
  T.sel = [S4.marks.cobra + 0.12, S4.marks.cobra + 0.32, S4.marks.cobra + 0.5, S4.marks.prefieras];
  T.cash = S4.marks.prefieras + 0.14;
  T.typeCash = T.cash + 0.1;
  T.change = T.typeCash + 0.3;
  T.tapConfirm = S4.marks.comparte - 0.08;
  T.genBoleta = T.tapConfirm + 0.12;
  T.boleta = S4.marks.boleta - 0.12;
  T.tapShare = S4.marks.pdf + 0.12;
  T.share = T.tapShare + 0.14;
  T.tapWa = T.share + 0.62;
  T.pdfFly = T.tapWa + 0.12;
  // Paso 5
  T.step5 = S5.speechStart - 0.32;
  T.inv5 = T.step5 + 0.12;
  T.dec1 = S5.marks.stock + 0.06;
  T.dec2 = S5.marks.descuenta + 0.1;
  T.tapVentas = S5.marks.solo + 0.36;
  T.sales5 = T.tapVentas + 0.08;
  T.count5 = S5.marks.ventas - 0.05;
  T.row5 = T.count5 + 0.3;
  // Cierre: marca + WhatsApp con el número (los dígitos se encienden al decirlos)
  T.outro = WA.speechStart - 0.75;
  T.logo = T.outro + 0.2;
  T.word = T.outro + 0.4;
  T.tag = T.word + 0.6;
  T.cta = WA.speechStart - 0.1;
  T.digits = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'].map((k) => WA.marks[k]);
  T.ctaTap = WA.speechEnd + 0.3;
  T.end = END;

  const STEPS = [
    { n: 1, t0: T.step1, t1: T.step2, title: 'Agrega productos|*con una foto*' },
    { n: 2, t0: T.step2, t1: T.step3, title: 'Lee la lista|*de tu cliente*' },
    { n: 3, t0: T.step3, t1: T.step4, title: 'Registra ventas|*hablando*' },
    { n: 4, t0: T.step4, t1: T.step5, title: 'Cobra y comparte|*la boleta en PDF*' },
    { n: 5, t0: T.step5, t1: T.outro, title: 'Stock y ventas|*siempre al día*' },
  ];
  // Rubro de la app en cada paso (en la intro, el del paso 1)
  const BIZ = TH.biz;   // [paso1, paso2, paso3, paso4, paso5]
  const bizAt = (t) => {
    const i = STEPS.filter((s) => t >= s.t0).length - 1;
    return BIZ[Math.max(0, i)];
  };

  // ------------------------------------------------------------ teléfono
  const PH = { cx: 540, cy: 1192, sw: 520 };
  function phoneAt(t) {
    const pin = spring(t - T.phoneIn, 1.7, 0.7);
    const out = E.inOutCubic(prog(t, T.outro, 0.7));
    return {
      cx: PH.cx,
      cy: lerp(2700, PH.cy, pin) + lerp(0, 1660 - PH.cy, out),
      sw: lerp(PH.sw, 470, out),
      rot: lerp(0, -0.06, out),
    };
  }
  const A = (ax, ay) => appToCanvas(PH, ax, ay);

  // ------------------------------------------------------------ mano (toques)
  const saleDlgBtnY = () => {
    const lines = 5, btns = 3;
    const h = 92 + lines * 24 + btns * 44 + 18;
    const y0 = 844 / 2 - h / 2 - 10;
    return y0 + 92 + lines * 24 + 10 + 2 * 44 + 19;  // "Cobrar ahora" (último botón)
  };
  const boletaDlgBtnY = () => {
    const lines = 3, btns = 3;
    const h = 92 + lines * 24 + btns * 44 + 18;
    const y0 = 844 / 2 - h / 2 - 10;
    return y0 + 92 + lines * 24 + 10 + 1 * 44 + 19;  // "Compartir"
  };
  // Cada toque: [tiempo, x_app, y_app]
  const TAPS = [
    [T.tapIcon, U2.LAUNCHER_ICON.x, U2.LAUNCHER_ICON.y],
    [T.tapInv, 195, 792],
    [T.tapFoto, 292, 226],
    [T.shot1, 195, 768],
    [T.tapStock, 200, 538],
    [T.tapSave, 270, 767],
    ...(SW ? [] : [[T.tapHome2, 65, 792]]),   // en la versión general el paso 2 es otra tienda
    [T.tapNotes, 230, 607],
    [T.shot2, 195, 768],
    [T.tapAdd, 195, 602],
    [T.tapVoz, 230, 497],
    [T.tapPlay, 111, U2.DICT_BTN_Y],
    [T.tapSend, 308, U2.DICT_BTN_Y],
    [T.tapCobrar, 300, saleDlgBtnY()],
    [T.tapConfirm, 195, 732],
    [T.tapShare, 300, boletaDlgBtnY()],
    [T.tapWa, 58, 648],
    [T.tapVentas, 325, 792],
  ];

  function handState(t) {
    if (t < T.tapIcon - 0.75 || t > T.tapVentas + 0.6) return null;
    let i = TAPS.findIndex((k) => k[0] >= t);
    if (i < 0) i = TAPS.length - 1;
    const cur = TAPS[i];
    const prev = TAPS[i - 1];
    const tgt = A(cur[1], cur[2]);
    let pos = tgt;
    let alpha = 1;
    if (prev) {
      const pp = A(prev[1], prev[2]);
      const gap = cur[0] - prev[0];
      if (gap > 1.6) {
        // se retira tras el toque anterior y reaparece cerca del siguiente destino
        if (t < prev[0] + 0.62) {
          pos = pp;
          alpha = 1 - clamp((t - prev[0] - 0.3) / 0.3);
        } else {
          const a = clamp((t - (cur[0] - 0.62)) / 0.28);
          const mp = E.outCubic(clamp((t - (cur[0] - 0.62)) / 0.56));
          pos = { x: lerp(tgt.x + 130, tgt.x, mp), y: lerp(tgt.y + 170, tgt.y, mp) };
          alpha = a;
        }
      } else {
        const moveDur = Math.min(0.42, gap * 0.6);
        const mp = E.inOutCubic(clamp((t - (cur[0] - moveDur - 0.04)) / moveDur));
        pos = { x: lerp(pp.x, tgt.x, mp), y: lerp(pp.y, tgt.y, mp) - Math.sin(Math.PI * mp) * 40 };
      }
    } else {
      alpha = clamp((t - (cur[0] - 0.75)) / 0.3);
      pos = { x: lerp(tgt.x + 160, tgt.x, E.outCubic(alpha)), y: lerp(tgt.y + 200, tgt.y, E.outCubic(alpha)) };
    }
    let press = 0;
    for (const k of TAPS) {
      const d = t - k[0];
      if (d > -0.12 && d < 0.2) press = Math.max(press, Math.sin(Math.PI * clamp((d + 0.12) / 0.32)));
    }
    if (t > TAPS[TAPS.length - 1][0] + 0.2) alpha = Math.min(alpha, 1 - clamp((t - TAPS[TAPS.length - 1][0] - 0.2) / 0.3));
    return { x: pos.x, y: pos.y, press, alpha };
  }
  function drawHand(ctx, t) {
    for (const k of TAPS) {
      const p = prog(t, k[0] - 0.02, 0.5);
      if (p > 0 && p < 1) {
        const c = A(k[1], k[2]);
        tapRipple(ctx, c.x, c.y, p, '#FFFFFF', 80);
      }
    }
    const h = handState(t);
    if (h && h.alpha > 0) hand(ctx, h.x + 4, h.y + 6, { press: h.press, alpha: h.alpha, scale: 1.05 });
  }

  // ------------------------------------------------------------ estados de la app
  const DJ_WORDS = TH.dj.words;
  const DJ_TIMES = TH.dj.times(DJ.marks);

  function slide(c, p, drawA, drawB) {
    const k = E.inOutCubic(clamp(p));
    if (k <= 0) return drawA(c);
    if (k >= 1) return drawB(c);
    c.save(); c.translate(-390 * k * 0.3, 0); drawA(c); c.fillStyle = `rgba(0,0,0,${0.25 * k})`; c.fillRect(0, 0, 390, 844); c.restore();
    c.save(); c.translate(390 * (1 - k), 0); applyShadow(c, { color: 'rgba(0,0,0,0.25)', blur: 20, x: -6, y: 0 }); c.fillStyle = C.cream; c.fillRect(0, 0, 390, 844); c.restore();
    c.save(); c.translate(390 * (1 - k), 0); drawB(c); c.restore();
  }
  function slideUp(c, p, drawA, drawB) {
    const k = E.inOutCubic(clamp(p));
    if (k <= 0) return drawA(c);
    if (k >= 1) return drawB(c);
    drawA(c);
    c.save(); c.translate(0, 844 * (1 - k)); drawB(c); c.restore();
  }
  /** Cambio de tienda (versión general): círculo que revela la app de otro rubro. */
  function switchReveal(c, p, bizA, drawA, bizB, drawB) {
    const k = E.inOutCubic(clamp(p));
    if (k < 1) UI.withBiz(bizA, () => drawA(c));
    if (k <= 0) return;
    const r = 520 * k;
    if (k < 1) {
      c.save();
      circle(c, 195, 430, r + 10, C.peach);
      c.restore();
    }
    c.save();
    c.beginPath();
    c.arc(195, 430, Math.max(0, r), 0, TAU);
    c.clip();
    UI.withBiz(bizB, () => drawB(c));
    c.restore();
  }

  const home = (tt, extra = {}) => (c) => UI.homeScreen(c, { sales: 94, ...extra });
  const inventory1 = (tt) => (c) => U2.inventoryScreen(c, {
    rows: tt >= T.saved ? [{ ...P1.newRow, hl: 1 - prog(tt, T.saved + 1.6, 0.6), badge: 'NUEVO' }, ...P1.inv0] : P1.inv0,
    insertP: tt >= T.saved ? prog(tt, T.saved, 0.45) : null,
    pressFoto: Math.sin(Math.PI * clamp((tt - T.tapFoto + 0.1) / 0.3)),
    enter: (i) => clamp(spring(tt - T.inv1 - 0.1 - i * 0.06, 2.6, 0.78)),
    toast: tt >= T.saved ? { text: 'Producto guardado en el inventario', p: Math.min(prog(tt, T.saved + 0.15, 0.2), 1 - prog(tt, T.saved + 1.3, 0.25)) } : null,
  });
  const productPreview = (tt, frozen) => (c) => {
    const j = frozen ? 0 : 1;
    const img = IMG[P1.photo];
    c.save();
    c.translate(noise(tt * 1.4, 7) * 5 * j, noise(tt * 1.2, 8) * 5 * j);
    c.drawImage(img, -10, 50, 410, 410 * (img.height / img.width));
    c.restore();
  };
  const cameraProduct = (tt) => (c) => U2.systemCamera(c, {
    preview: productPreview(tt, tt >= T.shot1),
    focus: (tt - (T.cam1 + 0.35)) / 0.35, fx: 205, fy: 400,
    flash: tt >= T.shot1 ? 1 - prog(tt, T.shot1, 0.3) : 0,
    shutter: Math.sin(Math.PI * clamp((tt - T.shot1 + 0.1) / 0.3)),
    thumb: tt >= T.shot1 + 0.1 ? IMG[P1.thumb] : null,
  });
  const reviewState = (tt) => ({
    t: tt,
    photo: P1.photo, catalog: P1.catalog,
    imgP: E.inOutCubic(prog(tt, T.review + 0.15, 0.55)),
    fields: {
      name: typed(P1.fields.name, tt, T.fillName, T.fillName + 0.3),
      price: typed(P1.fields.price, tt, T.fillPrice, T.fillPrice + 0.12),
      stock: typed(P1.fields.stock, tt, T.typeStock, T.typeStock + 0.16),
      cat: typed(P1.fields.cat, tt, T.fillCat, T.fillCat + 0.15),
      desc: typed(P1.fields.desc, tt, T.fillDesc, T.fillDesc + 0.35),
    },
    ai: {
      name: prog(tt, T.fillName, 0.7), price: prog(tt, T.fillPrice, 0.7), cat: prog(tt, T.fillCat, 0.7), desc: prog(tt, T.fillDesc, 0.7),
    },
    focus: tt >= T.tapStock && tt < T.tapSave ? 2 : -1,
    caret: true,
    pressSave: Math.sin(Math.PI * clamp((tt - T.tapSave + 0.1) / 0.3)),
    enter: (i) => clamp(spring(tt - T.review - i * 0.06, 2.8, 0.8)),
  });
  const listPreview = (tt, frozen) => (c) => {
    const j = frozen ? 0 : 1;
    c.save();
    c.fillStyle = '#6B5A4F';
    c.fillRect(0, 70, 390, 600);
    c.translate(195 + noise(tt * 1.5, 3) * 5 * j, 372 + noise(tt * 1.3, 4) * 5 * j);
    c.rotate(-0.035 + noise(tt * 1.1, 5) * 0.012 * j);
    c.scale(0.56, 0.56);
    noteList(c, { ...P2.list });
    c.restore();
  };
  const cameraList = (tt) => (c) => U2.systemCamera(c, {
    preview: listPreview(tt, tt >= T.shot2),
    focus: (tt - (T.cam2 + 0.4)) / 0.35, fx: 190, fy: 360,
    flash: tt >= T.shot2 ? 1 - prog(tt, T.shot2, 0.3) : 0,
    shutter: Math.sin(Math.PI * clamp((tt - T.shot2 + 0.1) / 0.3)),
    thumb: SW ? null : (tt >= T.shot1 + 0.1 ? IMG[P1.thumb] : null),
  });
  const dictState = (tt) => {
    const nWords = DJ_TIMES.filter((x) => tt >= x - 0.02).length;
    return {
      t: tt,
      p: prog(tt, T.dict, 0.3),
      listening: tt >= T.listen && tt < T.tapSend ? 1 : 0,
      level: clamp(Math.max(env('donjose', tt) * 1.1, 0.1 + 0.05 * Math.sin(tt * 13))),
      transcript: nWords ? DJ_WORDS.slice(0, nWords).join(' ') : '—',
      pressPlay: Math.sin(Math.PI * clamp((tt - T.tapPlay + 0.1) / 0.3)),
      pressSend: Math.sin(Math.PI * clamp((tt - T.tapSend + 0.1) / 0.3)),
      sent: tt >= T.tapSend + 0.05,
    };
  };
  let _c = null;
  const _ctx = () => _c;
  const saleDialog = (tt) => ({
    p: prog(tt, T.saleDlg, 0.3) * (1 - prog(tt, T.tapCobrar + 0.08, 0.15)),
    title: 'Anoté tu venta',
    iconFn: (x, y) => { circle(_ctx(), x, y, 15, C.success); checkStroke(_ctx(), x, y, 20, 1, '#FFFFFF', 3.5); },
    lines: [
      { t: 'Productos:', bold: true, p: prog(tt, T.lines3[0], 0.25) },
      { t: SALE.lines[0], p: prog(tt, T.lines3[1], 0.25) },
      { t: SALE.lines[1], p: prog(tt, T.lines3[2], 0.25) },
      { t: '', p: 1 },
      { t: `Total: ${soles(SALE.total)}`, bold: true, color: C.terraDeep, p: prog(tt, T.lines3[4], 0.25) },
    ],
    buttons: ['Cerrar', 'Seguir vendiendo', 'Cobrar ahora'],
    press: { 2: Math.sin(Math.PI * clamp((tt - T.tapCobrar + 0.1) / 0.3)) },
  });
  const salesState = (tt, final = false) => ({
    enter: final ? undefined : (i) => clamp(spring(tt - T.sales5 - 0.1 - i * 0.05, 2.6, 0.78)),
    today: final ? 94 + SALE.total : counter(tt, T.count5, 0.9, 94, 94 + SALE.total),
    count: final || tt > T.count5 + 0.4 ? 4 : 3,
    week: final ? 206.5 + SALE.total : counter(tt, T.count5, 0.9, 206.5, 206.5 + SALE.total),
    newRow: final ? 1 : prog(tt, T.row5, 0.5),
    rowName: SALE.rowName,
    rowMeta: '11:02 a. m. · 4 productos · Efectivo',
    rowValue: SALE.total,
  });
  const cobroState = (tt) => {
    const sel = (a, b) => prog(tt, a, 0.12) * (b == null ? 1 : 1 - prog(tt, b, 0.12));
    return {
      under: (u) => UI.salesScreen(u, { today: 94, count: 3, week: 206.5, newRow: 0 }),
      sheet: prog(tt, T.cobro, 0.4),
      total: SALE.total, count: 4, changeValue: SALE.change,
      sel: { Yape: sel(T.sel[0], T.sel[1]), Plin: sel(T.sel[1], T.sel[2]), Tarjeta: sel(T.sel[2], T.sel[3]), Efectivo: sel(T.sel[3]) },
      cash: prog(tt, T.cash, 0.3),
      received: typed(SALE.received, tt, T.typeCash, T.typeCash + 0.22),
      change: prog(tt, T.change, 0.3),
      press: Math.sin(Math.PI * clamp((tt - T.tapConfirm + 0.1) / 0.3)),
      paid: 0,
    };
  };
  const boletaDialog = (tt) => ({
    p: prog(tt, T.boleta, 0.3) * (1 - prog(tt, T.tapShare + 0.06, 0.15)),
    title: `Boleta ${SALE.boleta}`,
    iconFn: (x, y) => icon(_ctx(), 'receipt', x, y, 28, C.terra),
    lines: [
      { t: `Venta registrada por ${soles(SALE.total)}` },
      { t: 'Método: Efectivo' },
      { t: `Recibido: ${SALE.received} · Vuelto: ${soles(SALE.change)}`, color: C.muted },
    ],
    buttons: ['Abrir PDF', 'Compartir', 'Cerrar'],
    press: { 1: Math.sin(Math.PI * clamp((tt - T.tapShare + 0.1) / 0.3)) },
  });
  const inventory5 = (tt) => (c) => U2.inventoryScreen(c, {
    rows: [
      { ...P5.rows[0], stockP: tt > T.dec1 ? prog(tt, T.dec1, 0.5) : undefined, deltaP: (tt - T.dec1) / 1.1, delta: '−2', hl: Math.sin(Math.PI * clamp((tt - T.dec1) / 1.1)) },
      { ...P5.rows[1], stockP: tt > T.dec2 ? prog(tt, T.dec2, 0.5) : undefined, deltaP: (tt - T.dec2) / 1.1, delta: '−2', hl: Math.sin(Math.PI * clamp((tt - T.dec2) / 1.1)) },
      { ...P5.rows[2] },
    ],
    enter: (i) => clamp(spring(tt - T.inv5 - 0.1 - i * 0.06, 2.6, 0.78)),
  });
  const noteState = (tt) => ({
    p: prog(tt, T.result, 0.3) * (1 - prog(tt, T.tapAdd + 0.1, 0.15)),
    rows: P2.rows.map((r, i) => ({ ...r, p: prog(tt, T.rows2[i], 0.3) })),
    similar: P2.similar.map((r) => ({ ...r, p: prog(tt, T.sim2, 0.3) })),
    buttonsP: prog(tt, T.btn2, 0.3),
    pressAdd: Math.sin(Math.PI * clamp((tt - T.tapAdd + 0.1) / 0.3)),
  });
  const homeWithNotes = (tt) => (c) => {
    UI.homeScreen(c, { sales: 94 });
    U2.noteResultDialog(c, noteState(tt));
    U2.toast(c, '3 productos añadidos al carrito', Math.min(prog(tt, T.added + 0.1, 0.2), 1 - prog(tt, T.added + 1.0, 0.25)));
  };
  const homeVoz = (tt) => (c) => UI.homeScreen(c, { sales: 94, press: Math.sin(Math.PI * clamp((tt - T.tapVoz + 0.1) / 0.3)) });

  function screenAt(c, tt) {
    _c = c;
    UI.setBiz(bizAt(tt));
    // ---- Intro
    if (tt < T.open) {
      U2.launcherScreen(c, { t: tt, hl: prog(tt, T.iconHl, 0.4), press: Math.sin(Math.PI * clamp((tt - T.tapIcon + 0.1) / 0.3)) });
      return;
    }
    if (tt < T.home0) {
      if (tt < T.splash) {
        U2.launcherScreen(c, { t: tt, hideApp: 1 });
        const p = E.inOutCubic(prog(tt, T.open, T.splash - T.open));
        const L = U2.LAUNCHER_ICON;
        const x = lerp(L.x - 30, 0, p), y = lerp(L.y - 30, 0, p), w = lerp(60, 390, p), h = lerp(60, 844, p);
        c.save();
        rr(c, x, y, w, h, lerp(18, 40, p));
        c.fillStyle = C.cream;
        c.fill();
        c.clip();
        appIcon(c, IMG.appIcon, x + w / 2, y + h / 2 - 10 * p, lerp(60, 132, p), { shadow: p > 0.5 });
        c.restore();
        return;
      }
      U2.splashScreen(c, { p: prog(tt, T.splash, 0.3) });
      return;
    }
    // ---- Inicio de la app → Paso 1
    if (tt < T.inv1) {
      U2.splashScreen(c, {});
      c.save();
      c.globalAlpha = prog(tt, T.home0, 0.3);
      UI.homeScreen(c, { sales: 94, enter: (i) => clamp(spring(tt - T.home0 - i * 0.06, 2.6, 0.78)) });
      c.restore();
      return;
    }
    if (tt < T.cam1) return slide(c, prog(tt, T.inv1, 0.36), home(tt, { nav: 'Inventario' }), inventory1(tt));
    if (tt < T.ai1) return slideUp(c, prog(tt, T.cam1, 0.3), inventory1(tt), cameraProduct(tt));
    if (tt < T.review + 0.25) {
      cameraProduct(tt)(c);
      U2.aiOverlay(c, { t: tt, p: prog(tt, T.ai1, 0.25) * (1 - prog(tt, T.review, 0.25)), status: tt < T.ai1b ? 'Foto recibida. Preparando…' : 'La IA está leyendo tu producto…' });
      if (tt >= T.review) {
        c.save(); c.globalAlpha = prog(tt, T.review, 0.25); U2.reviewScreen(c, reviewState(tt)); c.restore();
        U2.aiOverlay(c, { t: tt, p: 1 - prog(tt, T.review, 0.25), status: 'La IA está leyendo tu producto…' });
      }
      return;
    }
    if (tt < T.saved) return U2.reviewScreen(c, reviewState(tt));
    // ---- Paso 2
    if (SW) {
      // otra tienda: la boutique da paso a la librería
      if (tt < T.sw2) return UI.withBiz(BIZ[0], () => inventory1(tt)(c));
      if (tt < T.cam2) {
        const pn = Math.sin(Math.PI * clamp((tt - T.tapNotes + 0.1) / 0.3));
        return switchReveal(c, prog(tt, T.sw2, 0.5), BIZ[0], inventory1(tt), BIZ[1], home(tt, { pressNotes: pn }));
      }
    } else {
      if (tt < T.home2) return inventory1(tt)(c);
      if (tt < T.cam2) return slide(c, prog(tt, T.home2, 0.36), inventory1(tt), home(tt, { pressNotes: Math.sin(Math.PI * clamp((tt - T.tapNotes + 0.1) / 0.3)) }));
    }
    if (tt < T.ai2) return slideUp(c, prog(tt, T.cam2, 0.3), home(tt), cameraList(tt));
    if (tt < T.result + 0.25) {
      cameraList(tt)(c);
      U2.aiOverlay(c, { t: tt, p: prog(tt, T.ai2, 0.25) * (1 - prog(tt, T.result, 0.25)), status: tt < T.ai2b ? 'Foto recibida. Preparando…' : 'Leyendo tu nota con IA…' });
      if (tt >= T.result) {
        c.save(); c.globalAlpha = prog(tt, T.result, 0.25); UI.homeScreen(c, { sales: 94 }); c.restore();
        U2.noteResultDialog(c, noteState(tt));
      }
      return;
    }
    if (SW) {
      // otra tienda: la librería da paso a la cafetería
      if (tt < T.sw3) return UI.withBiz(BIZ[1], () => homeWithNotes(tt)(c));
      if (tt < T.sw3 + 0.5) return switchReveal(c, prog(tt, T.sw3, 0.5), BIZ[1], homeWithNotes(tt), BIZ[2], homeVoz(tt));
    } else if (tt < T.step3 + 0.3) {
      return homeWithNotes(tt)(c);
    }
    // ---- Paso 3
    if (tt < T.cobro) {
      homeVoz(tt)(c);
      const ds = dictState(tt);
      ds.p = prog(tt, T.dict, 0.3) * (1 - prog(tt, T.saleDlg - 0.05, 0.2));
      U2.dictationDialog(c, ds);
      U2.alertDialog(c, saleDialog(tt));
      return;
    }
    // ---- Paso 4
    if (tt < T.genBoleta) return UI.cobroScreen(c, cobroState(tt));
    if (tt < T.share + 0.5) {
      UI.cobroScreen(c, { ...cobroState(tt), sheet: 1 - prog(tt, T.genBoleta, 0.25) });
      U2.loadingDialog(c, { t: tt, p: prog(tt, T.genBoleta, 0.2) * (1 - prog(tt, T.boleta - 0.05, 0.15)), text: 'Generando boleta…' });
      U2.alertDialog(c, boletaDialog(tt));
      U2.shareSheet(c, { p: prog(tt, T.share, 0.35), press: 0, pressP: Math.sin(Math.PI * clamp((tt - T.tapWa + 0.1) / 0.3)), file: `Boleta ${SALE.boleta}.pdf` });
      return;
    }
    if (tt < T.inv5) {
      UI.salesScreen(c, { today: 94, count: 3, week: 206.5, newRow: 0 });
      U2.shareSheet(c, { p: 1 - prog(tt, T.pdfFly + 0.25, 0.3), press: 0, pressP: Math.sin(Math.PI * clamp((tt - T.tapWa + 0.1) / 0.3)), file: `Boleta ${SALE.boleta}.pdf` });
      return;
    }
    // ---- Paso 5
    if (tt < T.sales5) return slide(c, prog(tt, T.inv5, 0.36), (cc) => UI.salesScreen(cc, { today: 94, count: 3, week: 206.5, newRow: 0 }), inventory5(tt));
    if (tt < T.outro) return slide(c, prog(tt, T.sales5, 0.36), inventory5(tt), (cc) => UI.salesScreen(cc, salesState(tt)));
    // ---- Cierre
    UI.homeScreen(c, { sales: 94 + SALE.total, count: 4, units: 160, week: 206.5 + SALE.total });
  }

  // ------------------------------------------------------------ cabecera
  /** Insignia de rubro (versión general): ícono de línea + nombre del rubro. */
  function bizPill(ctx, x, y, r, s, alpha = 1) {
    if (s <= 0.001 || alpha <= 0.001) return 0;
    const R = RUBROS[r];
    ctx.save();
    ctx.font = '34px P700';
    const tw = ctx.measureText(R.label).width;
    const w = 76 + tw + 30, h = 76;
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.scale(s, s);
    fillRR(ctx, -w / 2, -h / 2, w, h, h / 2, C.white, { color: 'rgba(46,38,34,0.18)', blur: 18, y: 8 });
    strokeRR(ctx, -w / 2, -h / 2, w, h, h / 2, rgba(C.terra, 0.35), 2.5);
    circle(ctx, -w / 2 + 38, 0, 28, C.peachSoft);
    glyph(ctx, R.glyph, -w / 2 + 38, 0, 36, { color: C.terraDeep, lw: 3.4 });
    text(ctx, R.label, -w / 2 + 76, 12, { font: 'P700', size: 34, color: C.ink });
    ctx.restore();
    return w;
  }
  function stepHeader(ctx, t) {
    const vis = prog(t, T.step1 - 0.1, 0.35) * (1 - prog(t, T.outro, 0.3));
    if (vis <= 0) return;
    ctx.save();
    ctx.globalAlpha *= vis;
    // barra de progreso de 5 segmentos
    const segW = 120, gap = 14, x0 = 540 - (5 * segW + 4 * gap) / 2, y = 112;
    STEPS.forEach((s, i) => {
      const x = x0 + i * (segW + gap);
      fillRR(ctx, x, y, segW, 12, 6, C.containerHi);
      const f = clamp((t - s.t0) / (s.t1 - s.t0));
      if (f > 0) fillRR(ctx, x, y, segW * f, 12, 6, C.terra);
    });
    // insignia con el número del paso (+ rubro en la versión general)
    const ci = Math.max(0, STEPS.filter((s) => t >= s.t0 - 0.05).length - 1);
    const cur = STEPS[ci];
    const flip = spring(t - cur.t0, 3.2, 0.5);
    let px = 540;
    if (TH.badges) {
      const r = BIZ[ci];
      const prevR = ci > 0 ? BIZ[ci - 1] : r;
      ctx.save();
      ctx.font = '34px P700';
      const wCur = 76 + ctx.measureText(RUBROS[r].label).width + 30;
      ctx.restore();
      const total = 232 + 18 + wCur;
      px = 540 - total / 2 + 116;
      const bx = px + 116 + 18 + wCur / 2;
      // el rubro cambia con un giro solo cuando cambia de tienda
      const changed = r !== prevR || ci === 0;
      const bs = changed ? spring(t - cur.t0 - 0.08, 3.0, 0.5) : 1;
      bizPill(ctx, bx, 222, r, bs);
    }
    ctx.save();
    ctx.translate(px, 222);
    ctx.scale(flip, flip);
    fillRR(ctx, -116, -38, 232, 76, 38, C.terra, { color: 'rgba(164,74,42,0.35)', blur: 18, y: 8 });
    text(ctx, `PASO ${cur.n}`, -14, 16, { font: 'P800', size: 40, color: C.onTerra, align: 'center', ls: 2 });
    text(ctx, `/5`, 76, 14, { font: 'P600', size: 30, color: C.peachSoft, align: 'center' });
    ctx.restore();
    ctx.restore();
    // título del paso
    for (const s of STEPS) {
      const tOut = s.t1 - 0.28;
      // durante el pedido de Don José el título cede su lugar al globo
      if (s.n === 3) {
        headline(ctx, { text: s.title, x: 540, y: 380, size: 86, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: s.t0 + 0.05, tOut: T.djIn - 0.1 }, t);
        headline(ctx, { text: s.title, x: 540, y: 380, size: 86, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: T.djOut + 0.05, tOut }, t);
        continue;
      }
      headline(ctx, { text: s.title, x: 540, y: 380, size: 86, color: C.ink, hl: C.terra, marker: C.peachSoft, tIn: s.t0 + 0.05, tOut }, t);
    }
  }

  // ------------------------------------------------------------ llamadas laterales
  function callout(ctx, t, t0, t1, x, y, label, { kind = 'check', anchor = null, size = 30 } = {}) {
    const s = popInOut(t, t0, t1, 3.2, 0.5, 0.25);
    if (s <= 0) return;
    if (anchor) {
      ctx.save();
      ctx.globalAlpha *= clamp(s);
      ctx.strokeStyle = rgba(C.terra, 0.8);
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(anchor.x, anchor.y); ctx.lineTo(x - 120, y); ctx.stroke();
      ctx.setLineDash([]);
      circle(ctx, anchor.x, anchor.y, 7, C.terra);
      ctx.restore();
    }
    pillTag(ctx, x, y, label, {
      scale: s, size, font: 'P700',
      iconFn: (ix, iy, d) => {
        if (kind === 'check') { circle(ctx, ix, iy, d / 2, C.success); checkStroke(ctx, ix, iy, d * 0.6, clamp((t - t0 - 0.1) / 0.3), '#FFFFFF', 5); }
        else if (kind === 'ai') { circle(ctx, ix, iy, d / 2, C.terra); icon(ctx, 'sparkle', ix, iy, d * 0.62, C.onTerra); }
        else if (kind === 'minus') { circle(ctx, ix, iy, d / 2, '#D2453A'); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ix - d * 0.22, iy - 3, d * 0.44, 6); }
        else if (kind === 'swap') { circle(ctx, ix, iy, d / 2, C.terra); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ix, iy, d * 0.2, 0.4, 5.3); ctx.stroke(); }
        else if (kind === 'money') { circle(ctx, ix, iy, d / 2, C.success); text(ctx, 'S/', ix, iy + d * 0.14, { font: 'P800', size: d * 0.42, color: '#FFFFFF', align: 'center' }); }
      },
    });
  }

  // ------------------------------------------------------------ boleta PDF que sale volando
  function pdfCard(ctx, t) {
    const p = prog(t, T.pdfFly, 0.6);
    if (p <= 0) return;
    const out = prog(t, T.step5 - 0.15, 0.35);
    if (out >= 1) return;
    const from = A(58, 648);
    const k = E.outBack(clamp(p), 1.3);
    const x = lerp(from.x, 925, E.outCubic(p));
    const y = lerp(from.y, 1010, E.outCubic(p)) - Math.sin(Math.PI * clamp(p)) * 120;
    ctx.save();
    ctx.globalAlpha *= 1 - out;
    ctx.translate(x, y + Math.sin(t * 2) * 6);
    ctx.rotate(lerp(-0.5, 0.08, E.outCubic(p)));
    ctx.scale((0.3 + 0.7 * k) * 0.72, (0.3 + 0.7 * k) * 0.72);
    fillRR(ctx, -150, -200, 300, 400, 18, '#FFFFFF', { color: 'rgba(46,38,34,0.3)', blur: 36, y: 16 });
    fillRR(ctx, -150, -200, 300, 70, 18, C.terra);
    ctx.fillStyle = C.terra; ctx.fillRect(-150, -150, 300, 20);
    text(ctx, 'BOLETA DE VENTA', 0, -158, { font: 'P700', size: 22, color: C.onTerra, align: 'center' });
    text(ctx, SALE.boleta, 0, -100, { font: 'P600', size: 20, color: C.muted, align: 'center' });
    SALE.pdfLines.forEach(([a, b], i) => {
      text(ctx, a, -122, -50 + i * 40, { font: 'P500', size: 20 });
      text(ctx, b, 122, -50 + i * 40, { font: 'P600', size: 20, align: 'right' });
    });
    ctx.fillStyle = C.hair; ctx.fillRect(-122, 40, 244, 3);
    text(ctx, 'TOTAL', -122, 84, { font: 'P800', size: 24 });
    text(ctx, soles(SALE.total), 122, 84, { font: 'P800', size: 24, color: C.terraDeep, align: 'right' });
    fillRR(ctx, -60, 120, 120, 50, 12, '#D2453A');
    text(ctx, 'PDF', 0, 154, { font: 'P800', size: 26, color: '#FFFFFF', align: 'center' });
    ctx.restore();
  }

  // ------------------------------------------------------------ papel (lista del cliente)
  function paper(ctx, t) {
    const pin = spring(t - T.paperIn, 1.9, 0.65);
    const po = E.inBack(prog(t, T.paperOut, 0.5), 1.3);
    if (pin <= 0 || po >= 1) return;
    ctx.save();
    ctx.translate(lerp(-500, 205, pin) - po * 700, 980 + po * 100);
    ctx.rotate(lerp(-0.8, -0.13, pin) - po * 0.4);
    ctx.scale(0.62, 0.62);
    noteList(ctx, { ...P2.list });
    ctx.restore();
  }

  // ------------------------------------------------------------ Don José
  function donJose(ctx, t) {
    const ap = popInOut(t, T.djIn, T.djOut, 2.8, 0.55, 0.28);
    if (ap <= 0) return;
    const ax = 178, ay = 470, r = 112;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(ap, ap);
    ctx.save();
    applyShadow(ctx, { color: 'rgba(46,38,34,0.3)', blur: 30, y: 12 });
    circle(ctx, 0, 0, r + 9, C.terra);
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, C.peachSoft); g.addColorStop(1, C.peach);
    ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
    drawDonJose(ctx, { x: 0, y: 24, s: 0.5, t, mood: 'happy', mouth: mouthAt(t), blink: blinkAt(t, 0.7), lookX: 0.6, lookY: 0.2, tilt: Math.sin(t * 2.4) * 0.04 });
    ctx.restore();
    fillRR(ctx, -84, r - 6, 168, 48, 24, C.white, { color: 'rgba(46,38,34,0.2)', blur: 14, y: 6 });
    text(ctx, 'Don José', 0, r + 26, { font: 'P700', size: 27, align: 'center' });
    ctx.restore();
    const bp = popInOut(t, T.djIn + 0.1, T.djOut, 3.0, 0.55, 0.25);
    if (bp > 0) {
      const bx = 318, by = 330, bw = 712, bh = 200;
      ctx.save();
      ctx.translate(318, 470);
      ctx.scale(bp, bp);
      ctx.translate(-318, -470);
      // globo con cola hacia la izquierda (hacia el avatar)
      ctx.save();
      applyShadow(ctx, { color: 'rgba(46,38,34,0.2)', blur: 30, y: 12 });
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 46);
      ctx.moveTo(bx + 4, by + 110); ctx.quadraticCurveTo(bx - 30, by + 140, ax + r - 4, ay + 6); ctx.quadraticCurveTo(bx - 10, by + 160, bx + 6, by + 168);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.restore();
      // palabras sincronizadas
      ctx.font = '54px P700';
      const words = DJ_WORDS.map((w, i) => (i === 0 ? '“' : '') + w + (i === DJ_WORDS.length - 1 ? '”' : ''));
      const space = ctx.measureText(' ').width;
      const lines = TH.dj.lines;
      lines.forEach((ln, li) => {
        const ws = ln.map((i) => ctx.measureText(words[i]).width);
        const tot = ws.reduce((a, b) => a + b, 0) + space * (ln.length - 1);
        let x = bx + bw / 2 - tot / 2;
        ln.forEach((i, j) => {
          const p = clamp((t - DJ_TIMES[i] + 0.05) / 0.16);
          if (p > 0) {
            ctx.save();
            ctx.globalAlpha *= clamp(p * 1.5);
            const k = 0.6 + 0.4 * E.outBack(p, 2.2);
            ctx.translate(x + ws[j] / 2, by + 88 + li * 70 - 18);
            ctx.scale(k, k);
            text(ctx, words[i], 0, 18, { font: 'P700', size: 54, align: 'center' });
            ctx.restore();
          }
          x += ws[j] + space;
        });
      });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ intro y cierre
  function introHeader(ctx, t) {
    const out = prog(t, T.step1 - 0.35, 0.3);
    if (out >= 1) return;
    const s = spring(t - 0.12, 2.4, 0.5);
    ctx.save();
    ctx.globalAlpha *= 1 - out;
    appIcon(ctx, IMG.appIcon, 540, 214 - out * 60, 170, { scale: s, rot: (1 - s) * -0.4, glow: 0.8 });
    sparkBurst(ctx, t, 0.2, 540, 214, { color: C.terra, dist: 190, n: 10, size: 20, seed: 4 });
    ctx.restore();
    headline(ctx, { text: 'Así funciona', x: 540, y: 420, size: 86, color: C.ink, tIn: S0.marks.asi - 0.05, stagger: 0.08, tOut: T.step1 - 0.4 }, t);
    headline(ctx, { text: '*Manos a la Obra*', x: 540, y: 515, size: 86, color: C.ink, hl: C.terra, tIn: S0.marks.marca - 0.08, stagger: 0.08, tOut: T.step1 - 0.36 }, t);
  }
  /** (general) Rubros que aparecen alrededor del teléfono con "en cualquier negocio". */
  function introCarousel(ctx, t) {
    if (!TH.carousel) return;
    const t0 = S0.marks.negocio - 0.1;
    const spots = [[150, 770, -0.05], [930, 840, 0.05], [150, 1060, 0.04], [930, 1130, -0.04], [150, 1350, -0.03], [930, 1420, 0.04]];
    RUBROS_CARRUSEL.forEach((r, i) => {
      const [x, y, rot] = spots[i];
      const s = popInOut(t, t0 + i * 0.11, T.step1 - 0.45 + i * 0.03, 3.2, 0.45, 0.25);
      if (s <= 0) return;
      pillTag(ctx, x, y + Math.sin(t * 2.2 + i) * 7, RUBROS[r].label, {
        scale: s, rot, size: 28, font: 'P700',
        iconFn: (ix, iy, d) => { circle(ctx, ix, iy, d / 2, C.terra); glyph(ctx, RUBROS[r].glyph, ix, iy, d * 0.6, { color: C.onTerra, lw: 2.6 }); },
      });
    });
  }

  function outro(ctx, t) {
    if (t < T.outro) return;
    const ls = spring(t - T.logo, 2.4, 0.5);
    burstRings(ctx, t, T.logo + 0.05, 540, 400, { color: C.peach, maxR: 520, n: 3, lw: 10 });
    sparkBurst(ctx, t, T.logo + 0.08, 540, 400, { color: C.terra, dist: 280, n: 12, size: 26, seed: 12 });
    appIcon(ctx, IMG.appIcon, 540, 400 + Math.sin(t * 2) * 6, 270, { scale: ls, rot: (1 - ls) * 0.5, glow: 1 });
    headline(ctx, { text: 'Manos a la Obra', x: 540, y: 680, size: 100, color: C.ink, tIn: T.word, stagger: 0.07 }, t);
    headline(ctx, { text: TH.tagline, x: 540, y: 768, size: 50, font: 'P600', color: C.muted, hl: C.terra, tIn: T.tag, stagger: 0.05 }, t);
    // (general) corona de rubros alrededor del ícono: la misma app para todos
    if (TH.outroGlyphs) {
      RUBROS_CARRUSEL.forEach((r, i) => {
        const s = spring(t - T.logo - 0.3 - i * 0.07, 3.0, 0.5);
        if (s <= 0) return;
        const a = (-172 + i * 32.8) * Math.PI / 180;
        const rad = 232 + 6 * Math.sin(t * 2 + i);
        const x = 540 + Math.cos(a) * rad, y = 400 + Math.sin(a) * rad;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        ctx.save();
        applyShadow(ctx, { color: 'rgba(46,38,34,0.18)', blur: 16, y: 6 });
        circle(ctx, 0, 0, 38, C.white);
        ctx.restore();
        ring(ctx, 0, 0, 38, rgba(C.terra, 0.3), 2.5);
        glyph(ctx, RUBROS[r].glyph, 0, 0, 44, { color: C.terraDeep, lw: 3.4 });
        ctx.restore();
      });
    }
    // botón de WhatsApp con el número (ícono genérico de chat, sin logos de terceros)
    waButton(ctx, t, { cx: 540, cy: 935, w: 880, h: 196, tIn: T.cta, tTap: T.ctaTap, digits: T.digits });
  }

  // ------------------------------------------------------------ fotograma
  function renderFrame(ctx, tt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    bgCream(ctx, tt);
    introHeader(ctx, tt);
    stepHeader(ctx, tt);
    paper(ctx, tt);
    const ph = phoneAt(tt);
    drawPhone(ctx, { ...ph, screen: (c) => screenAt(c, tt) });
    if (tt < T.outro) drawHand(ctx, tt);
    introCarousel(ctx, tt);
    // llamadas del paso 1 (campos llenados por la IA)
    const fy = (ay) => A(342, ay).y;
    callout(ctx, tt, T.review + 0.55, T.tapStock - 0.1, 938, A(0, 262).y, 'Foto de catálogo', { kind: 'ai', size: 25 });
    callout(ctx, tt, T.fillName + 0.1, T.tapSave, 938, fy(382), 'Nombre', { size: 27 });
    callout(ctx, tt, T.fillPrice + 0.1, T.tapSave, 938, fy(460), 'Precio sugerido', { size: 25 });
    callout(ctx, tt, T.fillCat + 0.1, T.tapSave, 938, fy(616), 'Categoría', { size: 27 });
    callout(ctx, tt, T.fillDesc + 0.1, T.tapSave, 938, fy(700), 'Descripción', { size: 27 });
    // paso 2
    callout(ctx, tt, T.rows2[2] + 0.15, T.tapAdd, 938, A(0, 250).y, '3 en stock', { size: 27 });
    callout(ctx, tt, T.sim2 + 0.15, T.tapAdd, 938, A(0, 640).y, '1 parecido', { kind: 'swap', size: 27 });
    // paso 3
    callout(ctx, tt, T.lines3[4] + 0.1, T.tapCobrar, 938, A(0, 250).y, soles(SALE.total), { kind: 'money', size: 30 });
    // paso 4
    callout(ctx, tt, T.change + 0.1, T.tapConfirm + 0.2, 938, A(0, 470).y, `Vuelto S/ ${Number.isInteger(SALE.change) ? SALE.change : SALE.change.toFixed(2)}`, { kind: 'money', size: 27 });
    pdfCard(ctx, tt);
    // paso 5
    callout(ctx, tt, T.dec1 + 0.1, T.tapVentas, 938, A(0, 455).y, P5.callouts[0], { kind: 'minus', size: 27 });
    callout(ctx, tt, T.dec2 + 0.1, T.tapVentas, 938, A(0, 597).y, P5.callouts[1], { kind: 'minus', size: 27 });
    callout(ctx, tt, T.count5 + 0.5, T.outro, 938, A(0, 180).y, `Hoy S/ ${Math.round(94 + SALE.total)}`, { kind: 'money', size: 27 });
    donJose(ctx, tt);
    outro(ctx, tt);
    vignette(ctx, 0.12);
  }

  // ------------------------------------------------------------ efectos de sonido
  const cues = [];
  const cue = (time, type, o = {}) => cues.push({ t: +time.toFixed(3), type, gain: 1, pan: 0, ...o });
  cue(T.phoneIn + 0.05, 'swoosh_up', { gain: 0.55 });
  cue(0.15, 'logo', { gain: 0.5 });
  cue(T.iconHl, 'shimmer', { gain: 0.35 });
  for (const k of TAPS) cue(k[0], 'tap', { gain: 0.75, pan: (A(k[1], k[2]).x - 540) / 900 });
  cue(T.open, 'swoosh_up', { gain: 0.5 });
  cue(T.splash + 0.05, 'shimmer', { gain: 0.35 });
  if (TH.carousel) RUBROS_CARRUSEL.forEach((r, i) => cue(S0.marks.negocio - 0.1 + i * 0.11, 'pop', { gain: 0.42, pitch: 1 + i * 0.08, pan: i % 2 ? 0.5 : -0.5 }));
  STEPS.forEach((s, i) => {
    cue(s.t0, 'whoosh', { gain: 0.45, dur: 0.45 });
    cue(s.t0 + 0.05, 'step', { gain: 0.6, pitch: 1 + i * 0.06 });
  });
  // paso 1
  cue(T.inv1, 'swipe', { gain: 0.45 });
  cue(T.cam1, 'swipe', { gain: 0.45 });
  cue(T.cam1 + 0.4, 'focus', { gain: 0.5 });
  cue(T.shot1, 'shutter', { gain: 0.9 });
  cue(T.ai1, 'pop', { gain: 0.45, pitch: 0.9 });
  cue(T.ai1 + 0.1, 'scan', { dur: T.review - T.ai1 - 0.1, gain: 0.35 });
  cue(T.review + 0.15, 'shimmer', { gain: 0.55 });
  cue(T.fillName, 'typing', { dur: 0.3, gain: 0.35 });
  cue(T.fillPrice, 'typing', { dur: 0.15, gain: 0.3 });
  cue(T.fillCat, 'typing', { dur: 0.18, gain: 0.3 });
  cue(T.fillDesc, 'typing', { dur: 0.35, gain: 0.3 });
  [T.fillName, T.fillPrice, T.fillCat, T.fillDesc].forEach((x, i) => cue(x + 0.1, 'pop', { gain: 0.45, pitch: 1.0 + i * 0.12, pan: 0.5 }));
  cue(T.typeStock, 'typing', { dur: 0.16, gain: 0.35 });
  cue(T.saved, 'success_small', { gain: 0.6 });
  // paso 2
  if (SW) {
    cue(T.sw2, 'swoosh_up', { gain: 0.5 });
    cue(T.sw2 + 0.12, 'shimmer', { gain: 0.4 });
  } else cue(T.home2, 'swipe', { gain: 0.4 });
  cue(T.paperIn, 'paper', { gain: 0.55, pan: -0.5 });
  cue(T.cam2, 'swipe', { gain: 0.45 });
  cue(T.cam2 + 0.45, 'focus', { gain: 0.5 });
  cue(T.shot2, 'shutter', { gain: 0.9 });
  cue(T.paperOut, 'whoosh', { gain: 0.35, dur: 0.45, pan: -0.5 });
  cue(T.ai2 + 0.1, 'scan', { dur: T.result - T.ai2 - 0.1, gain: 0.35 });
  cue(T.result, 'shimmer', { gain: 0.45 });
  T.rows2.forEach((x, i) => cue(x, 'pop', { gain: 0.5, pitch: 1 + i * 0.12 }));
  cue(T.sim2, 'pop', { gain: 0.5, pitch: 0.85 });
  cue(T.added, 'success_small', { gain: 0.55 });
  // paso 3
  if (SW) {
    cue(T.sw3, 'swoosh_up', { gain: 0.5 });
    cue(T.sw3 + 0.12, 'shimmer', { gain: 0.4 });
  }
  cue(T.dict, 'swipe', { gain: 0.4 });
  cue(T.listen, 'mic_on', { gain: 0.55 });
  cue(T.djIn, 'pop', { gain: 0.5, pitch: 0.8, pan: -0.5 });
  cue(T.saleDlg, 'success', { gain: 0.65 });
  // paso 4
  cue(T.cobro, 'swipe', { gain: 0.45 });
  T.sel.forEach((x, i) => cue(x, 'blip', { gain: 0.35, pitch: 1 + i * 0.1 }));
  cue(T.typeCash, 'typing', { dur: 0.22, gain: 0.35 });
  cue(T.change, 'coins', { gain: 0.7 });
  cue(T.boleta, 'pop', { gain: 0.5 });
  cue(T.share, 'swipe', { gain: 0.45 });
  cue(T.pdfFly, 'whoosh', { gain: 0.6, dur: 0.5, pan: 0.5 });
  cue(T.pdfFly + 0.45, 'success_small', { gain: 0.5 });
  // paso 5
  cue(T.inv5, 'swipe', { gain: 0.4 });
  cue(T.dec1, 'ticks', { dur: 0.4, gain: 0.4 });
  cue(T.dec2, 'ticks', { dur: 0.4, gain: 0.4 });
  cue(T.sales5, 'swipe', { gain: 0.4 });
  cue(T.count5, 'ticks', { dur: 0.9, gain: 0.4 });
  cue(T.row5, 'pop', { gain: 0.45 });
  // cierre
  cue(T.outro, 'whoosh', { gain: 0.7, dur: 0.6 });
  cue(T.logo + 0.04, 'impact', { gain: 0.55 });
  cue(T.logo + 0.06, 'logo', { gain: 0.7 });
  if (TH.outroGlyphs) RUBROS_CARRUSEL.forEach((r, i) => cue(T.logo + 0.35 + i * 0.07, 'pop', { gain: 0.3, pitch: 1.1 + i * 0.07 }));
  cue(T.cta, 'pop_big', { gain: 0.75 });
  cue(T.cta + 0.05, 'shimmer', { gain: 0.5 });
  T.digits.forEach((td, i) => cue(td, 'blip', { gain: 0.2, pitch: 1 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.12 }));
  cue(T.ctaTap, 'tap', { gain: 0.75 });
  cues.sort((a, b) => a.t - b.t);

  return { T, renderFrame, cues, duration: END, output: TH.output };
}

// ------------------------------------------------------------ tema: ferretería
const P = U2.PRODUCTS;
export const TUT_FERRETERIA = {
  output: 'manos-a-la-obra_tutorial-ferreteria_39s_9x16.mp4',
  pattern: 'herramientas',
  biz: ['ferreteria', 'ferreteria', 'ferreteria', 'ferreteria', 'ferreteria'],
  tagline: 'Tu ferretería, *en tu celular*',
  // paso 1: brocha fotografiada → foto de catálogo + datos
  p1: {
    photo: 'brochaFoto', catalog: 'brochaCat', thumb: 'brochaThumb',
    fields: { name: 'Brocha de 3 pulgadas', price: '8.50', stock: '12', cat: 'Pinturas', desc: 'Cerdas sintéticas para látex y esmalte' },
    newRow: P.brocha,
    inv0: [P.martillo, P.taladro, P.clavos],
  },
  // paso 2: lista del cliente
  p2: {
    list: { title: 'Pedido · Sra. Rosa', items: ['2 tubos PVC ½"', '1 llave inglesa', '1 foco LED 12 W', '1 pintura blanca 1 gal'] },
    rows: [
      { img: 'pvc', qty: 2, name: 'Tubo PVC ½ pulgada', stock: 16 },
      { img: 'valve', qty: 1, name: 'Llave de paso ½', stock: 9 },
      { img: 'bulb', qty: 3, name: 'Foco LED 12 W', stock: 24 },
    ],
    similar: [{ img: 'wrench', qty: 1, asked: 'llave francesa', name: 'Llave inglesa', stock: 3 }],
  },
  // paso 3: dictado (misma cantidad para ambos productos, como exige matchProducts)
  dj: {
    words: ['Vendí', 'dos', 'martillos', 'y', 'dos', 'alicates'],
    lines: [[0, 1, 2], [3, 4, 5]],
    times: (m) => [m.vendi, m.dos, m.item1, m.item1 + 0.48, m.dos2, m.item2],
  },
  // pasos 3–4: venta, cobro y boleta
  sale: {
    lines: ['• 2 martillo de uña', '• 2 alicate universal'],
    total: 121, received: 'S/ 150.00', change: 29, boleta: 'B001-000125',
    pdfLines: [['2 Martillo de uña', '57.00'], ['2 Alicate universal', '64.00']],
    rowName: 'Martillos y alicates',
  },
  // paso 5: stock que se descuenta
  p5: {
    rows: [
      { ...P.martillo, stockFrom: 8, stockTo: 6 },
      { ...P.alicate, stockFrom: 7, stockTo: 5 },
      { ...P.llave },
    ],
    callouts: ['Martillo  −2', 'Alicate  −2'],
  },
};

export const buildStoryboard = (tl) => makeTutorial(tl, TUT_FERRETERIA);
