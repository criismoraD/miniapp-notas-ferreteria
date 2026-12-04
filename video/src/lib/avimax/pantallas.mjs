// AviMax · pantallas del sistema para la demo del video.
//  - La captura REAL del panel de la demo (assets/avimax/panel_demo_real.png: menú + contenido, sin la barra del
//    navegador) dentro de una ventana como la del hero de la web, con las zonas de cada fila para resaltarlas.
//  - Piezas recreadas con los estilos de estilos.css (tema oscuro) donde no hay captura: el registro del día en el
//    celular, el «nuevo lote», las filas de metas en grande, el almacén, las tarjetas de engorde y ponedoras (con las
//    fotos de la web), exportar y la tarjeta amarilla del cierre.
import { loadImage, createCanvas } from '@napi-rs/canvas';
import path from 'node:path';
import { VIDEO } from '../assets.mjs';
import { clamp, lerp, TAU } from '../core.mjs';
import {
  TK, txt, medir, rr, sombra, sinSombra, eo, eback, pastilla, boton, tarjeta, etiqueta, logoAM, waIcono, flechaIcono,
  checkIcono, alertaIcono, calendarioIcono, relojIcono, descargaIcono, barrasIcono, relojPonedoraIcono, aprox,
} from './marca.mjs';

const A = (f) => path.join(VIDEO, 'assets/avimax', f);
export const IMG = {};
export async function cargarImagenes() {
  if (IMG.panel) return IMG;
  IMG.panel = await loadImage(A('panel_demo_real.png'));
  IMG.pollos = await loadImage(A('foto_pollos_engorde.jpg'));
  IMG.gallinas = await loadImage(A('foto_gallinas_ponedoras.jpg'));
  IMG.ventana = ventanaPanel(IMG.panel);
  return IMG;
}

// ------------------------------------------------------------------ ventana con la captura real
export const BARRA = 56;
/** Zonas de la captura (coordenadas de la ventana: la captura empieza en y = BARRA). [x, y, w, h] */
export const ZONA = {
  kpis: [268, 181, 1231, 112], aves: [268, 181, 235, 112], mort: [517, 181, 235, 112],
  huevos: [766, 181, 234, 112], kgHuevo: [1014, 181, 235, 112], alimento: [1263, 181, 236, 112],
  cumplimiento: [268, 313, 687, 600], anillo: [285, 365, 72, 72],
  filaMort: [289, 458, 645, 38], filaConv: [289, 500, 645, 38], filaUnif: [289, 542, 645, 38],
  filaIEP: [289, 583, 645, 43], filaReg: [289, 635, 645, 43], filaPostura: [289, 689, 645, 36],
  filaHuevo: [289, 731, 645, 36], almacen: [971, 313, 528, 482], menu: [0, 0, 244, 913],
};
for (const k of Object.keys(ZONA)) ZONA[k] = [ZONA[k][0], ZONA[k][1] + BARRA, ZONA[k][2], ZONA[k][3]];

function ventanaPanel(img) {
  const w = img.width, h = img.height + BARRA;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.save();
  rr(ctx, 0, 0, w, h, 26); ctx.clip();
  ctx.fillStyle = TK.superficie3; ctx.fillRect(0, 0, w, BARRA);
  ctx.fillStyle = TK.borde; ctx.fillRect(0, BARRA - 2, w, 2);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = TK.bordeFuerte; ctx.beginPath(); ctx.arc(28 + i * 22, BARRA / 2, 7, 0, TAU); ctx.fill(); }
  txt(ctx, 'avimax-by-dc.web.app/demo · Panel general', 110, BARRA / 2 + 7, { f: 'I500', size: 19, color: TK.textoTenue });
  pastilla(ctx, w - 24, BARRA / 2, 'DATOS DE EJEMPLO', { estilo: 'acento', size: 14, align: 'right', ls: 1.2 });
  ctx.drawImage(img, 0, BARRA);
  ctx.restore();
  ctx.lineWidth = 2; ctx.strokeStyle = TK.borde; rr(ctx, 1, 1, w - 2, h - 2, 26); ctx.stroke();
  return c;
}

// ------------------------------------------------------------------ celular
/** Celular centrado en (cx, cy) con alto h. pantalla(ctx, W=390, H=844) dibuja en coordenadas lógicas. */
export function telefono(ctx, cx, cy, h, pantalla, { rot = 0, alpha = 1, brillo = 0.5 } = {}) {
  if (alpha <= 0.001) return;
  const w = h * 0.49;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  sombra(ctx, 'rgba(0,0,0,0.6)', 70, 34);
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.16); ctx.fillStyle = '#0c0c0f'; ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = w * 0.012; ctx.strokeStyle = '#3a3a42'; ctx.stroke();
  // botones laterales
  ctx.fillStyle = '#26262c';
  rr(ctx, w / 2 - 2, -h * 0.22, w * 0.02, h * 0.12, 3); ctx.fill();
  rr(ctx, -w / 2 - w * 0.016, -h * 0.28, w * 0.02, h * 0.07, 3); ctx.fill();
  rr(ctx, -w / 2 - w * 0.016, -h * 0.18, w * 0.02, h * 0.07, 3); ctx.fill();
  const m = w * 0.04;
  const sx = -w / 2 + m, sy = -h / 2 + m, sw = w - 2 * m, sh = h - 2 * m;
  ctx.save();
  rr(ctx, sx, sy, sw, sh, w * 0.125); ctx.clip();
  ctx.fillStyle = TK.fondo; ctx.fillRect(sx, sy, sw, sh);
  ctx.translate(sx, sy);
  ctx.scale(sw / 390, sh / 844);
  pantalla(ctx, 390, 844);
  ctx.restore();
  // isla y reflejo
  ctx.fillStyle = '#000'; rr(ctx, -w * 0.16, sy + h * 0.012, w * 0.32, h * 0.034, h * 0.017); ctx.fill();
  if (brillo > 0) {
    ctx.save();
    rr(ctx, sx, sy, sw, sh, w * 0.125); ctx.clip();
    const g = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh * 0.6);
    g.addColorStop(0, `rgba(255,255,255,${0.07 * brillo})`); g.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
  }
  ctx.restore();
}

function barraEstado(ctx, W) {
  txt(ctx, '8:05', 34, 38, { f: 'I700', size: 16, color: TK.texto });
  ctx.fillStyle = TK.texto;
  for (let i = 0; i < 4; i++) ctx.fillRect(W - 98 + i * 6, 34 - 4 - i * 3, 4, 4 + i * 3);
  rr(ctx, W - 62, 24, 26, 13, 4); ctx.lineWidth = 1.6; ctx.strokeStyle = TK.texto; ctx.stroke();
  ctx.fillRect(W - 59, 27, 17, 7);
}

function cabeceraApp(ctx, W, titulo, sub) {
  logoAM(ctx, 42, 84, 34, { glow: 0 });
  txt(ctx, 'AviMax', 68, 81, { f: 'I800', size: 16, color: TK.texto });
  txt(ctx, 'CONTROL DE LOTES', 68, 96, { f: 'I600', size: 8.5, color: TK.textoTenue, ls: 0.8 });
  ctx.strokeStyle = TK.textoSuave; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(W - 46, 76 + i * 7); ctx.lineTo(W - 26, 76 + i * 7); ctx.stroke(); }
  txt(ctx, titulo, 24, 152, { f: 'I800', size: 27, color: TK.texto, ls: -0.6 });
  if (sub) txt(ctx, sub, 24, 178, { f: 'I500', size: 14, color: TK.textoTenue });
}

/**
 * Registro del día (celular). e: { foco: índice del campo activo, k: [k0…k3] cuánto se tipeó cada valor,
 * press: botón Guardar (0…1), ok: aviso de guardado (0…1) }.
 */
export function pantallaRegistro(ctx, W, H, e = {}) {
  ctx.fillStyle = TK.fondo; ctx.fillRect(0, 0, W, H);
  barraEstado(ctx, W);
  cabeceraApp(ctx, W, 'Registro del día', 'ENG-2026-04 · Galpón 1 · Día 28');
  pastilla(ctx, 24, 212, 'jueves 3 dic', { estilo: 'neutro', size: 13, punto: true });
  pastilla(ctx, W - 24, 212, 'ENGORDE', { estilo: 'acento', size: 11, align: 'right', ls: 1 });
  const campos = [
    { l: 'Bajas', v: '6', u: 'aves', extra: 'Causa: calor' },
    { l: 'Alimento', v: '842.5', u: 'kg' },
    { l: 'Peso promedio', v: '1 300', u: 'g' },
    { l: 'Uniformidad', v: '84.4', u: '%' },
  ];
  let y = 250;
  campos.forEach((c, i) => {
    etiqueta(ctx, c.l, 24, y + 12, { size: 11, color: TK.textoSuave });
    const by = y + 22, bh = 54;
    const activo = e.foco === i;
    if (activo) {
      ctx.save();
      rr(ctx, 21, by - 3, W - 42, bh + 6, 14); ctx.fillStyle = 'rgba(255,210,63,0.30)'; ctx.fill();
      ctx.restore();
    }
    rr(ctx, 24, by, W - 48, bh, 11);
    ctx.fillStyle = activo ? TK.superficie : TK.superficie2; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = activo ? TK.acento : TK.bordeFuerte; ctx.stroke();
    const k = clamp(e.k?.[i] ?? 0);
    const n = Math.round(c.v.length * k);
    const v = c.v.slice(0, n);
    if (n > 0) txt(ctx, v, 42, by + 35, { f: 'I700', size: 21, color: TK.texto });
    else txt(ctx, '—', 42, by + 35, { f: 'I500', size: 19, color: TK.textoTenue });
    if (activo && k < 1) {
      const cx = 44 + medir(ctx, v, 'I700', 21);
      if (Math.floor((e.t ?? 0) * 2.4) % 2 === 0) { ctx.fillStyle = TK.acento; ctx.fillRect(cx, by + 15, 2, 26); }
    }
    txt(ctx, c.u, W - 42, by + 35, { f: 'I600', size: 16, color: TK.textoTenue, align: 'right' });
    if (c.extra && k >= 1) pastilla(ctx, W - 92, by + bh / 2, c.extra, { estilo: 'warn', size: 11, align: 'right' });
    y += 96;
  });
  boton(ctx, 24, 664, W - 48, 58, 'Guardar registro', { tipo: 'primario', size: 18, press: e.press ?? 0, r: 14 });
  txt(ctx, 'Si el dato ya existe, se actualiza: nunca se duplica.', W / 2, 752, { f: 'I500', size: 12, color: TK.textoTenue, align: 'center' });
  // aviso de guardado
  const ok = clamp(e.ok ?? 0);
  if (ok > 0) {
    ctx.save();
    ctx.globalAlpha *= clamp(ok * 3);
    ctx.fillStyle = 'rgba(15,13,8,0.72)'; ctx.fillRect(0, 0, W, H);
    const s = eback(ok);
    ctx.translate(W / 2, H * 0.47); ctx.scale(s, s);
    tarjeta(ctx, -150, -120, 300, 230, { r: 26, fondo: TK.superficie, borde: TK.bordeFuerte });
    ctx.fillStyle = TK.okBg; ctx.beginPath(); ctx.arc(0, -46, 38, 0, TAU); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(111,206,120,0.4)'; ctx.stroke();
    checkIcono(ctx, 0, -46, 46, TK.ok, clamp(ok * 1.6));
    txt(ctx, 'Registro guardado', 0, 30, { f: 'I800', size: 22, color: TK.texto, align: 'center' });
    txt(ctx, 'Indicadores actualizados', 0, 60, { f: 'I500', size: 15, color: TK.textoSuave, align: 'center' });
    ctx.restore();
  }
}

/** Cumplimiento de metas en el celular (Julio ve la alerta). pulso: brillo de la fila fuera de meta. */
export function pantallaMetasMovil(ctx, W, H, { pulso = 0 } = {}) {
  ctx.fillStyle = TK.fondo; ctx.fillRect(0, 0, W, H);
  barraEstado(ctx, W);
  cabeceraApp(ctx, W, 'Panel general', '2 lotes activos · 7,816 aves vivas');
  tarjeta(ctx, 16, 204, W - 32, 600, { r: 20, sombraK: 0 });
  txt(ctx, 'Cumplimiento de metas', 34, 244, { f: 'I700', size: 18, color: TK.texto });
  const filas = [
    ['Mortalidad', '3.08%', 'meta 5%', true], ['Conversión', '1.394 kg/kg', 'meta 2 kg/kg', true],
    ['Uniformidad', '84.44%', 'meta 80%', true], ['IEP', '180.8', 'meta 380', false],
  ];
  filas.forEach(([n, v, m, ok], i) => {
    const y = 272 + i * 104;
    if (!ok) {
      rr(ctx, 26, y, W - 52, 92, 14);
      ctx.fillStyle = TK.warnBg; ctx.fill();
      ctx.lineWidth = 2 + 3 * pulso; ctx.strokeStyle = `rgba(255,90,78,${0.35 + 0.55 * pulso})`; ctx.stroke();
    }
    if (ok) { ctx.fillStyle = TK.okBg; ctx.beginPath(); ctx.arc(52, y + 32, 13, 0, TAU); ctx.fill(); checkIcono(ctx, 52, y + 32, 17, TK.ok); }
    else alertaIcono(ctx, 52, y + 32, 22, TK.warn, TK.warnBg);
    txt(ctx, n, 76, y + 30, { f: 'I700', size: 17, color: ok ? TK.texto : TK.warn });
    txt(ctx, 'ENG-2026-04', 76, y + 50, { f: 'I500', size: 12, color: TK.textoTenue });
    txt(ctx, v, W - 40, y + 30, { f: 'I800', size: 17, color: ok ? TK.texto : TK.warn, align: 'right' });
    txt(ctx, m, W - 40, y + 50, { f: 'I500', size: 12, color: TK.textoTenue, align: 'right' });
    pastilla(ctx, W - 40, y + 76, ok ? 'En meta' : 'Fuera de meta', { estilo: ok ? 'enMeta' : 'error', size: 12, align: 'right' });
  });
}

/** Versión diminuta para la pantalla del celular en la mano de Julio (66 × 130). */
export function miniPantallaAlerta(pulso = 0) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = TK.fondo; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = TK.marca; rr(ctx, x + 6, y + 10, 12, 12, 3); ctx.fill();
    ctx.fillStyle = TK.textoSuave; ctx.fillRect(x + 22, y + 13, 30, 5);
    for (let i = 0; i < 4; i++) {
      const yy = y + 32 + i * 22;
      const bad = i === 2;
      ctx.fillStyle = bad ? TK.warnBg : TK.superficie; rr(ctx, x + 5, yy, w - 10, 18, 4); ctx.fill();
      if (bad) { ctx.lineWidth = 1.5 + pulso * 1.5; ctx.strokeStyle = `rgba(255,90,78,${0.5 + 0.5 * pulso})`; ctx.stroke(); }
      ctx.fillStyle = bad ? TK.warn : TK.ok; ctx.beginPath(); ctx.arc(x + 12, yy + 9, 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = bad ? TK.warn : TK.textoSuave; ctx.fillRect(x + 19, yy + 7, 20, 4);
    }
  };
}

// ------------------------------------------------------------------ «Nuevo lote»
/** Tarjeta para crear el lote. e: { k: entrada, sel: 0…1 elige Engorde, press, hecho } */
export function tarjetaNuevoLote(ctx, cx, cy, s, e = {}) {
  const w = 640, h = 560;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-w / 2, -h / 2);
  tarjeta(ctx, 0, 0, w, h, { r: 28, fondo: TK.superficie, borde: TK.bordeFuerte });
  txt(ctx, 'Nuevo lote', 36, 68, { f: 'I800', size: 34, color: TK.texto, ls: -0.8 });
  txt(ctx, 'Crea el lote y empieza a registrar el día.', 36, 102, { f: 'I500', size: 19, color: TK.textoTenue });
  etiqueta(ctx, 'Tipo de crianza', 36, 156, { size: 15, color: TK.textoSuave });
  // control segmentado
  rr(ctx, 36, 172, w - 72, 64, 16); ctx.fillStyle = TK.superficie2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = TK.borde; ctx.stroke();
  const sel = eo(e.sel ?? 0);
  const segW = (w - 72 - 12) / 2;
  if (sel > 0) {
    ctx.save(); ctx.globalAlpha *= sel;
    const g = ctx.createLinearGradient(42, 178, 42 + segW, 230);
    g.addColorStop(0, TK.marca); g.addColorStop(1, TK.marca2);
    rr(ctx, 42, 178, segW, 52, 12); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
  barrasIcono(ctx, 42 + segW / 2 - 66, 204, 24, sel > 0.5 ? TK.marcaTexto : TK.textoSuave);
  txt(ctx, 'Engorde', 42 + segW / 2 + 12, 212, { f: 'I700', size: 22, color: sel > 0.5 ? TK.marcaTexto : TK.textoSuave, align: 'center' });
  relojPonedoraIcono(ctx, 48 + segW * 1.5 - 70, 204, 24, TK.textoTenue);
  txt(ctx, 'Ponedora', 48 + segW * 1.5 + 10, 212, { f: 'I700', size: 22, color: TK.textoTenue, align: 'center' });
  const campo = (lab, val, y, x = 36, ww = w - 72) => {
    etiqueta(ctx, lab, x, y, { size: 15, color: TK.textoSuave });
    rr(ctx, x, y + 14, ww, 58, 13); ctx.fillStyle = TK.superficie2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = TK.bordeFuerte; ctx.stroke();
    txt(ctx, val, x + 20, y + 52, { f: 'I600', size: 22, color: TK.texto });
  };
  campo('Galpón', 'Galpón 1 · 1 200 m²', 278);
  campo('Aves ingresadas', '5 000', 376, 36, (w - 90) / 2);
  campo('Fecha de entrada', '05/11/2026', 376, 54 + (w - 90) / 2, (w - 90) / 2);
  boton(ctx, 36, 478, w - 72, 60, e.hecho ? 'Lote creado' : 'Crear lote', { tipo: 'primario', size: 22, press: e.press ?? 0, r: 16, icono: e.hecho ? (c, x, y, sz, col) => checkIcono(c, x, y, sz, col) : null });
  ctx.restore();
}

// ------------------------------------------------------------------ filas de metas en grande
/** Fila del cumplimiento de metas (como en la captura, en grande). d: { n, lote, v, meta, ok }. foco: brillo. */
export function filaMeta(ctx, x, y, w, d, { k = 1, foco = 0, pulso = 0 } = {}) {
  if (k <= 0) return;
  const h = 104;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.2);
  const e = eback(k, 1.3);
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e)); ctx.translate(-w / 2, -h / 2);
  sombra(ctx, 'rgba(0,0,0,0.5)', 40, 18);
  rr(ctx, 0, 0, w, h, 20);
  ctx.fillStyle = d.ok ? TK.superficie : '#2c2011'; ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 2 + (d.ok ? 0 : 3 * pulso); ctx.strokeStyle = d.ok ? TK.bordeFuerte : `rgba(255,90,78,${0.45 + 0.5 * pulso})`; ctx.stroke();
  if (foco > 0) { ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,216,115,${0.8 * foco})`; rr(ctx, -4, -4, w + 8, h + 8, 24); ctx.stroke(); }
  if (d.ok) {
    ctx.fillStyle = TK.okBg; ctx.beginPath(); ctx.arc(52, h / 2, 24, 0, TAU); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(111,206,120,0.35)'; ctx.stroke();
    checkIcono(ctx, 52, h / 2, 30, TK.ok, clamp(k * 1.4));
  } else {
    ctx.fillStyle = '#3a1714'; ctx.beginPath(); ctx.arc(52, h / 2, 24, 0, TAU); ctx.fill();
    alertaIcono(ctx, 52, h / 2 + 1, 26, TK.error, '#3a1714');
  }
  txt(ctx, d.n, 94, 48, { f: 'I800', size: 30, color: d.ok ? TK.texto : TK.warn, ls: -0.4 });
  txt(ctx, d.lote, 94, 78, { f: 'I500', size: 19, color: TK.textoTenue });
  const px = w - 26;
  const pw = pastilla(ctx, px, h / 2, d.ok ? 'En meta' : 'Fuera de meta', { estilo: d.ok ? 'enMeta' : 'error', size: 19, align: 'right' });
  txt(ctx, d.v, px - pw - 22, 50, { f: 'I800', size: 30, color: d.ok ? TK.texto : TK.warn, align: 'right' });
  txt(ctx, d.meta, px - pw - 22, 78, { f: 'I500', size: 19, color: TK.textoTenue, align: 'right' });
  ctx.restore();
}

/** Anillo «7/10 indicadores en meta». */
export function anilloMetas(ctx, cx, cy, r, k, { alpha = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
  ctx.strokeStyle = TK.superficie3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TK.marca;
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * 0.7 * eo(k)); ctx.stroke();
  const n = Math.round(7 * eo(k));
  txt(ctx, String(n), cx - r * 0.12, cy + r * 0.2, { f: 'I800', size: r * 0.62, color: TK.texto, align: 'center' });
  txt(ctx, '/10', cx + r * 0.32, cy + r * 0.2, { f: 'I600', size: r * 0.3, color: TK.textoTenue, align: 'center' });
  ctx.restore();
}

// ------------------------------------------------------------------ engorde y ponedoras (tarjetas de la web)
/** Tarjeta de línea productiva (como .linea de la web) con la foto arriba. chips: [[valor, texto, k], …]. */
export function tarjetaLinea(ctx, x, y, w, img, { titulo, ciclo, tag, azul = false, items = [], chips = [], alpha = 1 } = {}) {
  if (alpha <= 0.001) return;
  const fh = w * 0.62, h = fh + 300;
  ctx.save();
  ctx.globalAlpha *= alpha;
  tarjeta(ctx, x, y, w, h, { r: 30, fondo: TK.superficie, borde: TK.borde });
  ctx.save();
  rr(ctx, x, y, w, h, 30); ctx.clip();
  const k = Math.max(w / img.width, fh / img.height);
  ctx.drawImage(img, x + (w - img.width * k) / 2, y + (fh - img.height * k) / 2, img.width * k, img.height * k);
  ctx.restore();
  const hy = y + fh + 54;
  rr(ctx, x + 30, hy - 28, 56, 56, 16);
  ctx.fillStyle = azul ? TK.azulBg : TK.acentoSuave; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = azul ? '#1e3646' : TK.acentoBorde; ctx.stroke();
  (azul ? relojPonedoraIcono : barrasIcono)(ctx, x + 58, hy, 30, azul ? TK.azul : TK.acento);
  txt(ctx, titulo, x + 104, hy - 2, { f: 'I800', size: 30, color: TK.texto, ls: -0.5 });
  txt(ctx, ciclo, x + 104, hy + 28, { f: 'I500', size: 19, color: TK.textoTenue });
  pastilla(ctx, x + w - 30, hy - 6, tag, { estilo: azul ? 'azul' : 'acento', size: 15, align: 'right', ls: 1.4 });
  items.forEach((it, i) => {
    const iy = hy + 80 + i * 40;
    ctx.fillStyle = TK.marca; ctx.beginPath(); ctx.arc(x + 40, iy - 7, 5, 0, TAU); ctx.fill();
    txt(ctx, it, x + 58, iy, { f: 'I500', size: 21, color: TK.textoSuave, maxW: w - 90 });
  });
  let cx = x + 30;
  chips.forEach(([v, t, kc]) => {
    const kk = clamp(kc ?? 1);
    if (kk <= 0) return;
    const s = `${v} ${t}`;
    const cw = medir(ctx, v, 'I800', 21) + medir(ctx, ' ' + t, 'I500', 21) + 34;
    ctx.save();
    ctx.globalAlpha *= clamp(kk * 2);
    const e = eback(kk);
    const cyy = y + h - 48;
    ctx.translate(cx + cw / 2, cyy); ctx.scale(e, e); ctx.translate(-(cx + cw / 2), -cyy);
    rr(ctx, cx, cyy - 22, cw, 44, 12); ctx.fillStyle = TK.superficie2; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = kk < 1 ? TK.acento : TK.borde; ctx.stroke();
    txt(ctx, v, cx + 17, cyy + 8, { f: 'I800', size: 21, color: TK.texto });
    txt(ctx, ' ' + t, cx + 17 + medir(ctx, v, 'I800', 21), cyy + 8, { f: 'I500', size: 21, color: TK.textoTenue });
    ctx.restore();
    cx += cw + 12;
    void s;
  });
  ctx.restore();
}

// ------------------------------------------------------------------ almacén de alimento (de la captura, en grande)
export function tarjetaAlmacen(ctx, x, y, s, { k = 1, alpha = 1 } = {}) {
  if (alpha <= 0.001) return;
  const w = 760, h = 640;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); ctx.scale(s, s);
  tarjeta(ctx, 0, 0, w, h, { r: 30 });
  txt(ctx, 'Almacén de alimento', 40, 66, { f: 'I800', size: 30, color: TK.texto, ls: -0.4 });
  txt(ctx, 'Ver almacén →', w - 40, 64, { f: 'I500', size: 19, color: TK.textoTenue, align: 'right' });
  etiqueta(ctx, 'Saldo disponible', 40, 124, { size: 16, color: TK.textoSuave });
  const kk = eo(clamp(k * 1.4));
  txt(ctx, Math.round(3540 * kk).toLocaleString('en-US'), 40, 196, { f: 'I800', size: 64, color: TK.texto, ls: -1.5 });
  txt(ctx, 'kg', 40 + medir(ctx, '3,540', 'I800', 64, -1.5) + 14, 196, { f: 'I600', size: 26, color: TK.textoTenue });
  // chip de autonomía (≈ 4 días)
  const cw = 290, cxp = w - 40 - cw;
  rr(ctx, cxp, 150, cw, 46, 23); ctx.fillStyle = TK.warnBg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(240,164,74,0.3)'; ctx.stroke();
  aprox(ctx, cxp + 22, 173, 22, TK.warn);
  txt(ctx, '4 día(s) de autonomía', cxp + 50, 181, { f: 'I700', size: 19, color: TK.warn });
  // barra consumido / saldo
  rr(ctx, 40, 228, w - 80, 16, 8); ctx.fillStyle = TK.superficie3; ctx.fill();
  rr(ctx, 40, 228, (w - 80) * 0.8 * eo(clamp(k * 1.2)), 16, 8); ctx.fillStyle = TK.marca; ctx.fill();
  ctx.fillStyle = TK.marca; ctx.beginPath(); ctx.arc(48, 274, 7, 0, TAU); ctx.fill();
  txt(ctx, 'consumido 13,960 kg', 64, 281, { f: 'I500', size: 18, color: TK.textoSuave });
  ctx.lineWidth = 2; ctx.strokeStyle = TK.textoTenue; ctx.beginPath(); ctx.arc(290, 274, 6, 0, TAU); ctx.stroke();
  txt(ctx, 'saldo 3,540 kg', 304, 281, { f: 'I500', size: 18, color: TK.textoSuave });
  ctx.fillStyle = TK.borde; ctx.fillRect(40, 310, w - 80, 2);
  const datos = [['Comprado', '17,500 kg'], ['Costo total', 'S/ 32,087.00'], ['Costo por kg', 'S/ 1.83'], ['Costo por ave', 'S/ 4.11']];
  datos.forEach(([l, v], i) => {
    const xx = 40 + (i % 2) * 360, yy = 352 + Math.floor(i / 2) * 78;
    txt(ctx, l, xx, yy, { f: 'I500', size: 18, color: TK.textoTenue });
    txt(ctx, v, xx, yy + 32, { f: 'I800', size: 24, color: TK.texto });
  });
  // consumo diario (barras)
  txt(ctx, 'Consumo diario (kg)', 40, 540, { f: 'I500', size: 17, color: TK.textoTenue });
  txt(ctx, 'máx. 895', w - 40, 540, { f: 'I500', size: 17, color: TK.textoTenue, align: 'right' });
  const alt = [0.74, 0.77, 0.78, 0.8, 0.82, 0.8, 0.86, 0.88, 0.88, 0.9, 0.92, 0.94, 0.96, 1];
  const bw = (w - 80 - 13 * 6) / 14;
  alt.forEach((a, i) => {
    const kb = eo(clamp(k * 1.6 - i * 0.04));
    const bh = 64 * a * kb;
    ctx.fillStyle = i === 13 ? TK.marca : '#8a7333';
    ctx.fillRect(40 + i * (bw + 6), 616 - bh, bw, bh);
  });
  ctx.restore();
}

// ------------------------------------------------------------------ exportar a CSV / Excel
/** Archivo «CSV» (hoja con esquina doblada). */
export function archivoCSV(ctx, cx, cy, s, { alpha = 1, rot = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy); ctx.rotate(rot);
  const w = s * 0.78, h = s;
  sombra(ctx, 'rgba(0,0,0,0.45)', 30, 14);
  ctx.fillStyle = '#f6efdd';
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2 - s * 0.22, -h / 2); ctx.lineTo(w / 2, -h / 2 + s * 0.22); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
  sinSombra(ctx);
  ctx.fillStyle = '#d9cdb0';
  ctx.beginPath(); ctx.moveTo(w / 2 - s * 0.22, -h / 2); ctx.lineTo(w / 2 - s * 0.22, -h / 2 + s * 0.22); ctx.lineTo(w / 2, -h / 2 + s * 0.22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = TK.marca; rr(ctx, -w / 2 - s * 0.08, -s * 0.02, w * 0.86, s * 0.26, s * 0.06); ctx.fill();
  txt(ctx, 'CSV', -w / 2 - s * 0.08 + w * 0.43, s * 0.17, { f: 'I900', size: s * 0.18, color: TK.marcaTexto, align: 'center' });
  ctx.strokeStyle = '#b9ab88'; ctx.lineWidth = s * 0.025;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.3, s * 0.32 + i * s * 0.05 - s * 0.6); ctx.lineTo(w * 0.25, s * 0.32 + i * s * 0.05 - s * 0.6); ctx.stroke(); }
  ctx.restore();
}

/** Hoja de cálculo genérica (cuadrícula verde) con el rótulo «Excel». */
export function hojaExcel(ctx, cx, cy, s, { alpha = 1, k = 1 } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  const e = eback(k);
  ctx.scale(e, e);
  sombra(ctx, 'rgba(0,0,0,0.5)', 40, 18);
  rr(ctx, -s / 2, -s / 2, s, s, s * 0.16); ctx.fillStyle = '#1f7a45'; ctx.fill();
  sinSombra(ctx);
  ctx.fillStyle = '#ffffff'; rr(ctx, -s * 0.34, -s * 0.3, s * 0.68, s * 0.5, s * 0.04); ctx.fill();
  ctx.strokeStyle = '#1f7a45'; ctx.lineWidth = s * 0.02;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.34 + i * s * 0.17, -s * 0.3); ctx.lineTo(-s * 0.34 + i * s * 0.17, s * 0.2); ctx.stroke(); }
  for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(-s * 0.34, -s * 0.3 + j * s * 0.125); ctx.lineTo(s * 0.34, -s * 0.3 + j * s * 0.125); ctx.stroke(); }
  txt(ctx, 'Excel', 0, s * 0.4, { f: 'I800', size: s * 0.16, color: '#ffffff', align: 'center' });
  ctx.restore();
}

// ------------------------------------------------------------------ cronómetro «menos de 2 minutos»
export function insigniaMinutos(ctx, cx, cy, s, k) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.5);
  const e = eback(k);
  ctx.translate(cx, cy); ctx.scale(e, e);
  sombra(ctx, 'rgba(0,0,0,0.5)', 40, 16);
  rr(ctx, -s * 1.5, -s * 0.5, s * 3, s, s * 0.5);
  ctx.fillStyle = TK.superficie; ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 3; ctx.strokeStyle = TK.acento; ctx.stroke();
  ctx.lineWidth = s * 0.09; ctx.strokeStyle = TK.superficie3; ctx.beginPath(); ctx.arc(-s * 0.98, 0, s * 0.3, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TK.marca; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-s * 0.98, 0, s * 0.3, -Math.PI / 2, -Math.PI / 2 + TAU * 0.9 * eo(k)); ctx.stroke();
  relojIcono(ctx, -s * 0.98, s * 0.01, s * 0.34, TK.acento);
  txt(ctx, 'MENOS DE', -s * 0.56, -s * 0.06, { f: 'I700', size: s * 0.2, color: TK.textoSuave, ls: s * 0.02 });
  txt(ctx, '2 minutos', -s * 0.56, s * 0.28, { f: 'I800', size: s * 0.33, color: TK.texto });
  ctx.restore();
}

// ------------------------------------------------------------------ cierre: tarjeta amarilla de la web
/** Tarjeta amarilla del cierre (.cierre-caja). e: { k, pressDemo, kWa: [k1, k2], kNota, kChip } */
export function tarjetaCierre(ctx, x, y, w, h, e = {}) {
  const k = clamp(e.k ?? 1);
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2);
  const s = lerp(0.92, 1, eo(k));
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
  sombra(ctx, 'rgba(0,0,0,0.6)', 70, 30);
  const g = ctx.createLinearGradient(0, 0, w * 0.6, h);
  g.addColorStop(0, '#ffdc63'); g.addColorStop(0.46, '#ffd23f'); g.addColorStop(1, '#f3bd0d');
  rr(ctx, 0, 0, w, h, 40); ctx.fillStyle = g; ctx.fill();
  sinSombra(ctx);
  ctx.save();
  rr(ctx, 0, 0, w, h, 40); ctx.clip();
  const gl = ctx.createRadialGradient(w * 0.12, 0, 0, w * 0.12, 0, w * 0.45);
  gl.addColorStop(0, 'rgba(255,255,255,0.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
  const gr = ctx.createRadialGradient(w + 40, h + 60, 0, w + 40, h + 60, 420);
  gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  ctx.restore();
  // columna izquierda: prueba la demo
  etiqueta(ctx, 'Acceso inmediato', 70, 96, { size: 20, color: '#7a5a00' });
  txt(ctx, 'Prueba la demo', 70, 172, { f: 'I800', size: 66, color: TK.claroTexto, ls: -2 });
  txt(ctx, 'de AviMax', 70, 246, { f: 'I800', size: 66, color: TK.claroTexto, ls: -2 });
  txt(ctx, 'Con datos de ejemplo, desde cualquier equipo', 70, 304, { f: 'I500', size: 25, color: 'rgba(42,32,5,0.78)' });
  txt(ctx, 'y sin instalar nada.', 70, 338, { f: 'I500', size: 25, color: 'rgba(42,32,5,0.78)' });
  boton(ctx, 70, 384, 360, 78, 'Probar la demo', { tipo: 'claro', size: 26, flecha: true, press: e.pressDemo ?? 0, r: 20 });
  // web
  ctx.save();
  rr(ctx, 70, 488, 470, 56, 28); ctx.fillStyle = 'rgba(255,255,255,0.38)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(42,32,5,0.22)'; ctx.stroke();
  ctx.restore();
  txt(ctx, 'avimax-by-dc.web.app', 305, 525, { f: 'I700', size: 25, color: TK.claroTexto2, align: 'center' });
  // columna derecha: WhatsApp
  const rx = w * 0.53;
  etiqueta(ctx, 'Atención directa', rx, 96, { size: 20, color: '#7a5a00' });
  txt(ctx, 'Escríbenos por WhatsApp', rx, 150, { f: 'I800', size: 40, color: TK.claroTexto, ls: -1 });
  const contactos = [['Braulio Delgado', '+51 988 316 533'], ['Renato Delgado', '+51 950 254 106']];
  contactos.forEach(([n, tel], i) => {
    const kk = clamp(e.kWa?.[i] ?? 1);
    if (kk <= 0) return;
    const yy = 196 + i * 98;
    ctx.save();
    ctx.globalAlpha *= clamp(kk * 2);
    ctx.translate((1 - eo(kk)) * 60, 0);
    sombra(ctx, 'rgba(120,80,0,0.25)', 24, 10);
    rr(ctx, rx, yy, w - rx - 70, 80, 40); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
    sinSombra(ctx);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(245,193,24,0.6)'; ctx.stroke();
    waIcono(ctx, rx + 44, yy + 40, 38);
    txt(ctx, n, rx + 80, yy + 50, { f: 'I600', size: 26, color: TK.claroTexto });
    txt(ctx, tel, w - 100, yy + 50, { f: 'I800', size: 26, color: TK.claroTexto, align: 'right' });
    ctx.restore();
  });
  txt(ctx, 'Responde una persona, no un bot.', rx, 430, { f: 'I600', size: 22, color: 'rgba(42,32,5,0.8)', alpha: clamp(e.kNota ?? 1) });
  txt(ctx, 'Lunes a sábado, de 8 a 18 h.', rx, 462, { f: 'I500', size: 22, color: 'rgba(42,32,5,0.7)', alpha: clamp(e.kNota ?? 1) });
  const kc = clamp(e.kChip ?? 1);
  if (kc > 0) {
    ctx.save();
    ctx.globalAlpha *= clamp(kc * 2);
    const ee = eback(kc);
    const frase = 'Veinte minutos con tus propios números';
    const cw = medir(ctx, frase, 'I700', 22) + 84;
    ctx.translate(rx + cw / 2, 520); ctx.scale(ee, ee); ctx.translate(-(rx + cw / 2), -520);
    rr(ctx, rx, 494, cw, 52, 26); ctx.fillStyle = '#2a2005'; ctx.fill();
    relojIcono(ctx, rx + 34, 520, 26, TK.marca);
    txt(ctx, frase, rx + 58, 529, { f: 'I700', size: 22, color: TK.marca });
    ctx.restore();
  }
  ctx.restore();
}
