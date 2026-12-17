// Documentos y citas de la serie APA 7: texto enriquecido con Tinos (métrica de Times New Roman, como una tesis en
// Word) que se maqueta en cada fotograma, para que las correcciones se vean «en vivo»: un tramo que se escribe con
// cursor (y empuja el resto del renglón), resaltado dorado que barre de izquierda a derecha, tachado rojo, subrayado
// ondulado de error y casillas vacías punteadas («p. ?»). Más la tarjeta de ejemplo con su franja INCORRECTO / CORRECTO
// (que puede girar de una a otra), páginas con renglones grises y la ventana del procesador de textos.
//
// Tramos: { s, f ('T400' | 'T400i' | 'T700'), c (color), id, vis (0..1 escrito), cursor (true: cursor al final),
//           hl ('r,g,b'), hlK (0..1 barrido), tachar (0..1), onda ('r,g,b' subrayado ondulado), caja ({ color }: casilla
//           punteada alrededor del tramo), alpha }
import { clamp, lerp, TAU } from '../../core.mjs';
import { A, medir, rr, lin, sombra, sinSombra, texto, insignia, eo, sstep, trazoVisto, trazoCruz, azar } from './base.mjs';

/** Maqueta los tramos visibles en renglones de ancho maxW. Devuelve { lineas, cajas, alto, cursor }. */
export function maquetar(tramos, { size = 44, lh = 1.38, maxW = 800, alinear = 'izq' } = {}) {
  const piezas = [];
  tramos.forEach((tr, ri) => {
    const visible = tr.vis == null ? tr.s : tr.s.slice(0, Math.round(tr.s.length * clamp(tr.vis)));
    const f = tr.f || 'T400';
    if (!visible) { piezas.push({ ri, txt: '', w: 0, vacio: true, f }); return; }
    // separa en palabras y espacios (los espacios pueden partir renglón)
    for (const m of visible.matchAll(/([^\S\u00A0]+)|((?:[^\s]|\u00A0)+)/g)) {   // (\u00A0 no parte renglón)
      const txt = m[0];
      const pad = !m[1] && tr.padX ? tr.padX : 0;
      piezas.push({ ri, txt, w: medir(m[1] ? ' ' : txt, f, size) + pad * 2, pad, esp: !!m[1], f });
    }
  });
  const lineas = [];
  let cur = [], cw = 0;
  const cerrar = () => {
    while (cur.length && cur[cur.length - 1].esp) { cw -= cur[cur.length - 1].w; cur.pop(); }
    lineas.push({ items: cur, w: cw });
    cur = []; cw = 0;
  };
  // une piezas sin espacio entre sí (p. ej. «2023» + «, p. 25» + «).») en bloques que no se parten
  const bloques = [];
  for (const p of piezas) {
    const ult = bloques[bloques.length - 1];
    if (p.esp || !ult || ult.esp) bloques.push({ esp: p.esp, w: p.w, items: [p] });
    else { ult.items.push(p); ult.w += p.w; }
  }
  for (const b of bloques) {
    if (b.esp) { if (cur.length) { cur.push(...b.items); cw += b.w; } continue; }
    if (cur.length && cw + b.w > maxW) cerrar();
    cur.push(...b.items); cw += b.w;
  }
  if (cur.length || !lineas.length) cerrar();
  const paso = size * lh;
  const cajas = {};
  let cursor = null;
  lineas.forEach((ln, li) => {
    let x = alinear === 'centro' ? (maxW - ln.w) / 2 : 0;
    const y = li * paso + paso / 2;
    for (const it of ln.items) {
      it.x = x; it.y = y;
      const tr = tramos[it.ri];
      if (tr.id && !it.esp) {
        const c = cajas[tr.id] || (cajas[tr.id] = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, renglones: {} });
        c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x + it.w);
        c.y0 = Math.min(c.y0, y - size * 0.62); c.y1 = Math.max(c.y1, y + size * 0.5);
        const r = c.renglones[li] || (c.renglones[li] = { x0: Infinity, x1: -Infinity, y });
        r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x + it.w);
      }
      if (tr.cursor && !it.esp) cursor = { x: x + it.w, y };
      x += it.w;
    }
  });
  // cursor de un tramo que aún no tiene letras: al final del tramo anterior visible
  tramos.forEach((tr, ri) => {
    if (tr.cursor && !cursor) {
      let prev = null;
      for (const ln of lineas) for (const it of ln.items) if (it.ri < ri && !it.esp) prev = it;
      cursor = prev ? { x: prev.x + prev.w, y: prev.y } : { x: 0, y: paso / 2 };
    }
  });
  return { lineas, cajas, alto: lineas.length * paso, paso, cursor };
}

/** Dibuja el texto maquetado con su origen en (x, y) (esquina superior izquierda del bloque). */
export function dibujarTexto(ctx, t, tramos, L, x, y, { size = 44, alpha = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  const a0 = ctx.globalAlpha;            // opacidad heredada (p. ej., la tarjeta que entra con fundido)
  // resaltados (detrás) y casillas
  tramos.forEach((tr, ri) => {
    if (!tr.id) return;
    const c = L.cajas[tr.id];
    if (!c) return;
    if (tr.hl && (tr.hlK ?? 1) > 0) {
      for (const r of Object.values(c.renglones)) {
        const w = (r.x1 - r.x0 + 14) * clamp(tr.hlK ?? 1);
        rr(ctx, r.x0 - 7, r.y - size * 0.6, w, size * 1.14, 8);
        ctx.fillStyle = `rgba(${tr.hl},${tr.hlA ?? 0.32})`;
        ctx.fill();
      }
    }
    if (tr.caja) {
      ctx.save();
      ctx.setLineDash([9, 7]);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = tr.caja.color || A.rojo;
      rr(ctx, c.x0 - 8, c.y0 - 4, c.x1 - c.x0 + 16, c.y1 - c.y0 + 8, 10);
      ctx.fillStyle = tr.caja.fondo || 'rgba(224,49,43,0.08)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });
  ctx.textBaseline = 'middle';
  for (const ln of L.lineas) {
    for (const it of ln.items) {
      if (it.esp || !it.txt) continue;
      const tr = tramos[it.ri];
      ctx.font = `${size}px ${it.f}`;
      ctx.fillStyle = tr.c || A.tinta;
      ctx.globalAlpha = a0 * (tr.alpha ?? 1);
      ctx.fillText(it.txt, it.x + (it.pad || 0), it.y + size * 0.04);
    }
  }
  ctx.globalAlpha = a0;
  // tachado y subrayado ondulado (encima)
  tramos.forEach((tr) => {
    if (!tr.id) return;
    const c = L.cajas[tr.id];
    if (!c) return;
    if ((tr.tachar ?? 0) > 0) {
      ctx.strokeStyle = A.rojo; ctx.lineWidth = size * 0.11; ctx.lineCap = 'round';
      for (const r of Object.values(c.renglones)) {
        ctx.beginPath(); ctx.moveTo(r.x0 - 4, r.y + 2); ctx.lineTo(r.x0 - 4 + (r.x1 - r.x0 + 8) * clamp(tr.tachar), r.y + 2); ctx.stroke();
      }
    }
    if (tr.onda) {
      ctx.strokeStyle = `rgba(${tr.onda},${tr.ondaA ?? 1})`; ctx.lineWidth = 3.2;
      for (const r of Object.values(c.renglones)) {
        ctx.beginPath();
        const yy = r.y + size * 0.52;
        for (let xx = r.x0; xx <= r.x1; xx += 3) { const v = Math.sin((xx - r.x0) * 0.55) * 3.5; xx === r.x0 ? ctx.moveTo(xx, yy + v) : ctx.lineTo(xx, yy + v); }
        ctx.stroke();
      }
    }
  });
  // cursor de escritura (parpadea cuando no escribe)
  if (L.cursor) {
    const escribe = tramos.some((tr) => tr.cursor && tr.vis != null && tr.vis > 0 && tr.vis < 1);
    const on = escribe || Math.floor(t * 2.6) % 2 === 0;
    if (on) {
      ctx.fillStyle = A.navyM;
      ctx.fillRect(L.cursor.x + 3, L.cursor.y - size * 0.56, Math.max(3, size * 0.07), size * 1.08);
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ tarjeta de ejemplo
const ESTADO = {
  mal: { color: A.rojo, oscuro: A.rojoD, claro: A.rojoP, txt: 'INCORRECTO', tipo: 'mal' },
  bien: { color: A.verde, oscuro: A.verdeD, claro: A.verdeP, txt: 'CORRECTO', tipo: 'bien' },
  neutro: { color: A.navyM, oscuro: A.navy, claro: A.grisP, txt: '', tipo: null },
  oro: { color: A.oro, oscuro: A.oroD, claro: A.oroP, txt: '', tipo: null },
};
function franja(ctx, x, y, w, hB, st, etiqueta, nota, kTrazo, r) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hB, r); ctx.lineTo(x + w, y + hB); ctx.lineTo(x, y + hB); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  ctx.fillStyle = lin(ctx, x, y, x + w, y, [[0, st.color], [1, st.oscuro]]);
  ctx.fill();
  let xt = x + 26;
  if (st.tipo) {
    insignia(ctx, x + 26 + hB * 0.32, y + hB / 2, hB * 0.32, st.tipo, 1, kTrazo, { borde: 'rgba(255,255,255,0.9)' });
    xt = x + 26 + hB * 0.64 + 16;
  }
  texto(ctx, etiqueta ?? st.txt, xt, y + hB / 2 + 1, { f: 'M900', size: Math.round(hB * 0.44), ls: 3.5, color: A.blanco });
  if (nota) texto(ctx, nota, x + w - 24, y + hB / 2 + 1, { f: 'M600', size: Math.round(hB * 0.33), color: 'rgba(255,255,255,0.86)', align: 'right' });
  ctx.restore();
}

/**
 * Tarjeta de papel con franja de estado y texto en Tinos. Devuelve { x, y, w, h, cajas (absolutas), L }.
 * o: { x, y, w, tramos, size, lh, pad, estado ('mal' | 'bien' | 'neutro' | 'oro'), estado2 + kGiro (gira la franja de
 *      estado a estado2), etiqueta, etiqueta2, nota (texto chico a la derecha de la franja), cab (línea de contexto en
 *      Montserrat sobre el texto), k (entrada 0..1), desde ('izq' | 'der' | 'abajo' | 'arriba'), kTrazo (signo ✓/✗),
 *      minH, alinear, brillo (0..1 barrido de luz), sacudir ([dx, dy]) }
 */
export function tarjetaCita(ctx, t, o) {
  const { x, y, w, tramos, size = 44, lh = 1.38, pad = 34, estado = 'neutro', k = 1, desde = 'abajo', cab = null, minH = 0,
    alinear = 'izq', kTrazo = 1, nota = null, hB = 62, r = 28, sacudir = [0, 0], extraB = 0 } = o;
  const L = maquetar(tramos, { size, lh, maxW: w - pad * 2, alinear });
  const hCab = cab ? 46 : 0;
  const h = Math.max(minH, (estado ? hB : 0) + pad * 0.85 + hCab + L.alto + pad * 0.75 + extraB);
  const res = { x, y, w, h, L, cajas: {} };
  const y0txt = y + (estado ? hB : 0) + pad * 0.85 + hCab;
  for (const [id, c] of Object.entries(L.cajas)) {
    res.cajas[id] = { x0: x + pad + c.x0, x1: x + pad + c.x1, y0: y0txt + c.y0, y1: y0txt + c.y1, cx: x + pad + (c.x0 + c.x1) / 2, cy: y0txt + (c.y0 + c.y1) / 2 };
  }
  if (L.cursor) res.cursor = { x: x + pad + L.cursor.x, y: y0txt + L.cursor.y };
  if (k <= 0.01) return res;
  const kk = clamp(k);
  ctx.save();
  const cx = x + w / 2, cy = y + h / 2;
  if (desde === 'fondo') {
    // llega desde el punto de fuga del viaje (540, 860): pequeña y lejana → crece hasta su lugar, con un leve giro
    const e = eo(kk), sc = lerp(0.36, 1, e);
    ctx.translate(sacudir[0], sacudir[1]);
    ctx.translate((540 - cx) * (1 - sc), (860 - cy) * (1 - sc));
    ctx.translate(cx, cy);
    ctx.rotate((1 - e) * (o.giro ?? -0.08));
    ctx.scale(sc, sc);
    ctx.translate(-cx, -cy);
    ctx.globalAlpha *= clamp(kk * 2.2);
  } else {
    const off = (1 - eo(kk)) * 140;
    const [dx, dy] = desde === 'izq' ? [-off * 1.6, 0] : desde === 'der' ? [off * 1.6, 0] : desde === 'arriba' ? [0, -off] : [0, off];
    ctx.translate(dx + sacudir[0], dy + sacudir[1]);
    ctx.globalAlpha *= clamp(kk * 1.8);
    // leve giro 3D al entrar (se «asienta»)
    ctx.translate(cx, cy);
    ctx.rotate((1 - eo(kk)) * (desde === 'izq' ? -0.06 : desde === 'der' ? 0.06 : 0.025));
    ctx.scale(lerp(0.92, 1, eo(kk)), lerp(0.92, 1, eo(kk)));
    ctx.translate(-cx, -cy);
  }
  // papel
  sombra(ctx, 'rgba(0,6,22,0.5)', 34, 14);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = A.papel; ctx.fill();
  sinSombra(ctx);
  let st = ESTADO[estado] || ESTADO.neutro;
  const kG = clamp(o.kGiro ?? 0);
  let etiqueta = o.etiqueta;
  let escY = 1;
  if (o.estado2 && kG > 0) {
    escY = Math.abs(Math.cos(kG * Math.PI));
    if (kG >= 0.5) { st = ESTADO[o.estado2]; etiqueta = o.etiqueta2; }
  }
  // borde del color del estado
  rr(ctx, x, y, w, h, r);
  ctx.lineWidth = 4; ctx.strokeStyle = estado ? `${st.color}` : 'rgba(11,46,89,0.25)'; ctx.globalAlpha *= 0.9; ctx.stroke(); ctx.globalAlpha /= 0.9;
  if (estado) {
    ctx.save();
    const yc = y + hB / 2;
    ctx.translate(0, yc); ctx.scale(1, Math.max(0.02, escY)); ctx.translate(0, -yc);
    franja(ctx, x, y, w, hB, st, etiqueta, o.estado2 && kG >= 0.5 ? (o.nota2 ?? nota) : nota, kG > 0 && kG >= 0.5 ? clamp((kG - 0.5) * 3) : kTrazo, r);
    ctx.restore();
  }
  if (cab) texto(ctx, cab, x + pad, y + (estado ? hB : 0) + pad * 0.85 + 16, { f: 'M700', size: 27, color: A.tinta2, ls: 0.5 });
  dibujarTexto(ctx, t, tramos, L, x + pad, y0txt, { size });
  // barrido de luz
  const bk = o.brillo ?? 0;
  if (bk > 0 && bk < 1) {
    ctx.save();
    rr(ctx, x, y, w, h, r); ctx.clip();
    const gx = x - 200 + (w + 400) * bk;
    ctx.fillStyle = lin(ctx, gx - 140, y, gx + 140, y + h, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,248,220,0.55)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  ctx.restore();
  return res;
}

// ------------------------------------------------------------------ página con renglones
/**
 * Página de documento (blanca, con sombra) con título y renglones grises; filas: { i (renglón), tramos, size } se dibujan
 * como texto real en ese renglón. Devuelve { cajas (absolutas por id), filaY(i) }.
 */
export function pagina(ctx, t, { x, y, w, h, titulo = null, tamTitulo = 30, filas = [], renglones = 12, paso = 46, semilla = 3, k = 1,
  margen = 44, yTexto = null, alpha = 1, rot = 0, sangria = [], vacios = [] } = {}) {
  const res = { cajas: {}, filaY: (i) => y + (yTexto ?? (titulo ? 112 : 56)) + i * paso };
  if (k <= 0.01 || alpha <= 0.01) return res;
  ctx.save();
  ctx.globalAlpha *= alpha * clamp(k * 1.6);
  const cx = x + w / 2, cy = y + h / 2;
  ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(lerp(0.9, 1, eo(k)), lerp(0.9, 1, eo(k))); ctx.translate(-cx, -cy + (1 - eo(k)) * 60);
  sombra(ctx, 'rgba(0,6,22,0.45)', 30, 12);
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = A.papel; ctx.fill();
  sinSombra(ctx);
  if (titulo) {
    texto(ctx, titulo, x + w / 2, y + 62, { f: 'T700', size: tamTitulo, color: A.tinta, align: 'center', maxW: w - margen * 2 });
  }
  const ocup = new Set(filas.map((f) => f.i));
  for (let i = 0; i < renglones; i++) {
    const yy = res.filaY(i);
    if (yy > y + h - 30) break;
    if (ocup.has(i) || vacios.includes(i)) continue;
    const ind = sangria.includes(i) ? 50 : 0;
    const largo = (i + 1) % 5 === 0 ? 0.55 : lerp(0.82, 1, azar(i, semilla));
    rr(ctx, x + margen + ind, yy - 6, (w - margen * 2 - ind) * largo, 12, 6);
    ctx.fillStyle = 'rgba(11,27,51,0.13)'; ctx.fill();
  }
  for (const f of filas) {
    const yy = res.filaY(f.i);
    const size = f.size || 30;
    const L = maquetar(f.tramos, { size, lh: 1.25, maxW: w - margen * 2 - (f.ind || 0) });
    const x0 = x + margen + (f.ind || 0), y0 = yy - L.paso / 2;
    dibujarTexto(ctx, t, f.tramos, L, x0, y0, { size, alpha: f.alpha ?? 1 });
    for (const [id, c] of Object.entries(L.cajas)) {
      res.cajas[id] = { x0: x0 + c.x0, x1: x0 + c.x1, y0: y0 + c.y0, y1: y0 + c.y1, cx: x0 + (c.x0 + c.x1) / 2, cy: y0 + (c.y0 + c.y1) / 2 };
    }
  }
  ctx.restore();
  return res;
}

/** Ventana de procesador de textos (barra con el nombre del archivo y cinta de herramientas) que contiene una página. */
export function ventanaDoc(ctx, t, { x, y, w, h, archivo = 'Tesis_final_v7.docx', k = 1 } = {}) {
  if (k <= 0.01) return { x: x + 40, y: y + 150, w: w - 80, h: h - 170 };
  ctx.save();
  ctx.globalAlpha *= clamp(k * 1.5);
  sombra(ctx, 'rgba(0,4,16,0.6)', 50, 20);
  rr(ctx, x, y, w, h, 26);
  ctx.fillStyle = '#E9EDF3'; ctx.fill();
  sinSombra(ctx);
  // barra de título
  ctx.save();
  rr(ctx, x, y, w, h, 26); ctx.clip();
  ctx.fillStyle = lin(ctx, x, y, x, y + 70, [[0, '#1F5FAF'], [1, '#174C8F']]);
  ctx.fillRect(x, y, w, 70);
  ctx.fillStyle = '#F7F9FC';
  ctx.fillRect(x, y + 70, w, 62);
  ctx.restore();
  for (const [i, c] of ['#FF5F57', '#FEBC2E', '#28C840'].entries()) { ctx.beginPath(); ctx.arc(x + 34 + i * 30, y + 35, 9, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
  texto(ctx, archivo, x + w / 2, y + 36, { f: 'M700', size: 26, color: A.blanco, align: 'center' });
  // cinta: íconos genéricos (B, I, U, alineación)
  const iy = y + 101;
  ['B', 'I', 'U'].forEach((s, i) => texto(ctx, s, x + 44 + i * 46, iy, { f: i === 1 ? 'T700i' : 'T700', size: 30, color: '#33415C', align: 'center' }));
  ctx.fillStyle = '#33415C';
  for (let j = 0; j < 3; j++) for (let r = 0; r < 4; r++) { rr(ctx, x + 200 + j * 52, iy - 13 + r * 8, r % 2 ? 22 : 30, 4, 2); ctx.fill(); }
  rr(ctx, x + w - 230, iy - 17, 190, 34, 8); ctx.fillStyle = '#DDE3EC'; ctx.fill();
  texto(ctx, 'Times New Roman · 12', x + w - 135, iy + 1, { f: 'M600', size: 18, color: '#33415C', align: 'center' });
  ctx.restore();
  return { x: x + 40, y: y + 160, w: w - 80, h: h - 180 };
}

/** Sello de goma («FALTA LA PÁGINA», «SIN FUENTE»…) que cae girado. */
export function selloGoma(ctx, txt, x, y, t, t0, { color = A.rojo, tam = 40, rot = -0.12, tOut = Infinity, icono = null } = {}) {
  const u = (t - t0) / 0.14;
  if (u <= 0) return;
  const kOut = 1 - sstep((t - tOut) / 0.2);
  if (kOut <= 0.01) return;
  const esc = u < 1 ? lerp(1.8, 1, eo(u)) : 1 + 0.03 * Math.exp(-(u - 1) * 2) * Math.sin((u - 1) * 5);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(esc, esc);
  ctx.globalAlpha *= clamp(u * 2) * kOut;
  const wI = icono ? tam * 1.5 : 0;
  const tw = medir(txt, 'M900', tam, 3);
  const w = tw + 56 + wI, h = tam * 1.7;
  rr(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
  rr(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 9); ctx.lineWidth = 2.5; ctx.stroke();
  const xi = -w / 2 + 26 + tam * 0.5;
  if (icono === 'cruz') trazoCruz(ctx, xi, 0, tam * 0.8, 1, color, tam * 0.16);
  if (icono === 'visto') trazoVisto(ctx, xi, 0, tam * 0.95, 1, color, tam * 0.17);
  texto(ctx, txt, -w / 2 + 28 + wI + tw / 2, 2, { f: 'M900', size: tam, ls: 3, color, align: 'center' });
  ctx.restore();
}
