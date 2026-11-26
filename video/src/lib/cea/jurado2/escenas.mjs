// Escenografía 2D (vectorial, con degradados suaves, como el video de referencia) para «El jurado pregunta – Nivel 2»:
// sala de sustentación (pared con listones y letrero, piso, focos), mesa del jurado con placas, micrófonos y papeles,
// pantalla de proyección, atril, y el cuarto del tesista de noche (ventana con luna, escritorio, laptop, lámpara,
// libros). Más efectos de pantalla: polvo dorado, trazos de luz, viñeta.
// Todo se dibuja en coordenadas de escena (1080 × 1920) bajo la cámara 2D (ver camara()).
import { clamp, lerp, TAU } from '../../core.mjs';

export const P = {
  navy: '#0B2E59', navyD: '#061B3A', navyN: '#030E22', navyM: '#16477F', azul: '#2F6BC4', celeste: '#8DC2FF',
  oro: '#C89B3C', oroL: '#F2C96A', oroD: '#8F6A22', crema: '#F5EEDF', papel: '#FBF7EE', blanco: '#FFFFFF', tinta: '#0B1B33',
  madera: '#C79A5E', maderaL: '#E0B97C', maderaD: '#9A7040', rojo: '#E0564B', verde: '#3FC07E',
};

export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
/** Halo suave (sin filtros: un degradado radial). */
export function halo(ctx, x, y, r, color = '242,201,106', a = 0.5) {
  if (a <= 0.003 || r <= 1) return;
  ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, `rgba(${color},${a})`], [0.35, `rgba(${color},${a * 0.45})`], [1, `rgba(${color},0)`]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
/** Sombra de contacto (elipse con degradado). */
export function sombraSuelo(ctx, x, y, rx, ry, a = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = rad(ctx, 0, 0, 0, rx, [[0, `rgba(0,6,20,${a})`], [0.6, `rgba(0,6,20,${a * 0.5})`], [1, 'rgba(0,6,20,0)']]);
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}

// ------------------------------------------------------------------ cámara 2D
/**
 * cam: { x, y, z, rot } — punto de la escena que va al centro de la pantalla, zoom y giro (rad); dx, dy: desplazamiento
 * de pantalla de los barridos (cuenta para el desenfoque de movimiento); sx, sy: temblor de cámara (no lo cuenta).
 */
export function aplicarCamara(ctx, cam, prof = 1) {
  // prof < 1: capas lejanas (se mueven y agrandan menos: paralaje)
  const z = 1 + (cam.z - 1) * prof;
  const x = 540 + (cam.x - 540) * prof, y = 960 + (cam.y - 960) * prof;
  ctx.translate(540 + (cam.dx || 0) + (cam.sx || 0), 960 + (cam.dy || 0) + (cam.sy || 0));
  if (cam.rot) ctx.rotate(cam.rot);
  ctx.scale(z, z);
  ctx.translate(-x, -y);
}
/** Rectángulo de escena → rectángulo de pantalla con la cámara. */
export function aPantalla(cam, r, prof = 1) {
  const z = 1 + (cam.z - 1) * prof;
  const x = 540 + (cam.x - 540) * prof, y = 960 + (cam.y - 960) * prof;
  return [(r[0] - x) * z + 540 + (cam.dx || 0) + (cam.sx || 0), (r[1] - y) * z + 960 + (cam.dy || 0) + (cam.sy || 0), r[2] * z, r[3] * z];
}

// ------------------------------------------------------------------ sala de sustentación
/** Pared del fondo: listones verticales azules, zócalo, franja dorada y letrero iluminado. */
export function paredSala(ctx, { y1 = 1300, letrero = 'SUSTENTACIÓN DE TESIS', yLetrero = 690, t = 0, ancho = [-500, 1580], alfaLetrero = 1 } = {}) {
  const [x0, x1] = ancho;
  ctx.fillStyle = lin(ctx, 0, -300, 0, y1, [[0, '#0A2550'], [0.5, '#0E3366'], [1, '#0B2A55']]);
  ctx.fillRect(x0, -400, x1 - x0, y1 + 400);
  // listones (paneles acústicos de madera teñida de azul)
  const paso = 54;
  for (let x = x0 - (x0 % paso); x < x1; x += paso) {
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(x, -400, paso * 0.5, y1 + 400);
    ctx.fillStyle = 'rgba(0,8,25,0.22)';
    ctx.fillRect(x + paso * 0.5, -400, 3, y1 + 400);
  }
  // luz cálida bañando la pared (desde los focos)
  for (const [fx, fy, fr, fa] of [[540, 640, 760, 0.18], [120, 600, 420, 0.08], [960, 600, 420, 0.08]]) halo(ctx, fx, fy, fr, '255,214,150', fa);
  // zócalo y franja dorada
  const yz = y1 - 170;
  ctx.fillStyle = lin(ctx, 0, yz, 0, y1, [[0, '#0A2148'], [1, '#071833']]);
  ctx.fillRect(x0, yz, x1 - x0, y1 - yz);
  ctx.fillStyle = lin(ctx, x0, 0, x1, 0, [[0, P.oroD], [0.5, P.oroL], [1, P.oroD]]);
  ctx.fillRect(x0, yz - 6, x1 - x0, 6);
  if (letrero && alfaLetrero > 0.01) {
    // letrero: placa azul oscura con texto dorado iluminado desde atrás
    ctx.save();
    ctx.globalAlpha *= alfaLetrero;
    ctx.font = '800 40px M800';
    ctx.letterSpacing = '9px';
    const w = ctx.measureText(letrero).width + 110, h = 88;
    const lx = 540 - w / 2, ly = yLetrero - h / 2;
    halo(ctx, 540, yLetrero, w * 0.62, '242,201,106', 0.12 + 0.02 * Math.sin(t * 2));
    ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rr(ctx, lx, ly, w, h, 14);
    ctx.fillStyle = lin(ctx, 0, ly, 0, ly + h, [[0, '#0F3A72'], [1, '#08244B']]);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3; ctx.strokeStyle = lin(ctx, lx, 0, lx + w, 0, [[0, P.oroD], [0.5, P.oroL], [1, P.oroD]]);
    ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = lin(ctx, 0, ly + 20, 0, ly + h - 20, [[0, '#FFE3A0'], [1, P.oro]]);
    ctx.fillText(letrero, 540 + 4, yLetrero + 2);
    ctx.restore();
  }
}

/** Piso alfombrado con líneas de fuga suaves. */
export function piso(ctx, { y0 = 1300, y1 = 2300, x0 = -500, x1 = 1580, fuga = [540, 900] } = {}) {
  ctx.fillStyle = lin(ctx, 0, y0, 0, y1, [[0, '#0A2045'], [0.4, '#081A3A'], [1, '#040F25']]);
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.strokeStyle = 'rgba(140,180,255,0.05)'; ctx.lineWidth = 2;
  for (let i = -12; i <= 12; i++) {
    ctx.beginPath(); ctx.moveTo(fuga[0] + i * 40, y0); ctx.lineTo(fuga[0] + i * 260, y1); ctx.stroke();
  }
  ctx.restore();
  halo(ctx, 540, y0 + 160, 620, '120,160,255', 0.08);
}

/** Conos de luz de los focos del techo (aditivos). */
export function focos(ctx, lista, a = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y0, y1, w0, w1, op] of lista) {
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x + w0 / 2, y0); ctx.lineTo(x + w1 / 2, y1); ctx.lineTo(x - w1 / 2, y1); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, y0, 0, y1, [[0, `rgba(255,226,170,${0.16 * op * a})`], [0.7, `rgba(255,226,170,${0.05 * op * a})`], [1, 'rgba(255,226,170,0)']]);
    ctx.fill();
  }
  ctx.restore();
}

/** Mesa del jurado (vista de frente): cubierta de madera clara y faldón azul con franja dorada y emblema. */
export function mesaJurado(ctx, { x0 = 40, x1 = 1040, y = 1240, alto = 270, prof = 46 } = {}) {
  // sombra en el piso
  sombraSuelo(ctx, (x0 + x1) / 2, y + alto + 6, (x1 - x0) * 0.56, 40, 0.5);
  // faldón
  ctx.fillStyle = lin(ctx, 0, y, 0, y + alto, [[0, '#123E78'], [0.55, '#0C2D5C'], [1, '#081F42']]);
  ctx.fillRect(x0, y, x1 - x0, alto);
  // paneles del faldón
  const n = 3, pw = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    rr(ctx, x0 + i * pw + 22, y + 34, pw - 44, alto - 64, 10);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(242,201,106,0.22)'; ctx.stroke();
  }
  ctx.fillStyle = lin(ctx, x0, 0, x1, 0, [[0, P.oroD], [0.5, P.oroL], [1, P.oroD]]);
  ctx.fillRect(x0, y + 12, x1 - x0, 5);
  // cubierta (canto y superficie en perspectiva)
  ctx.beginPath();
  ctx.moveTo(x0 - 14, y); ctx.lineTo(x1 + 14, y); ctx.lineTo(x1 - 6, y - prof); ctx.lineTo(x0 + 6, y - prof); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, y - prof, 0, y, [[0, '#D9B57C'], [1, '#C59A5C']]);
  ctx.fill();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 16, [[0, '#A97C43'], [1, '#7E5A2E']]);
  ctx.fillRect(x0 - 14, y, x1 - x0 + 28, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x0 - 14, y, x1 - x0 + 28, 2);
}

/** Placa con nombre sobre la mesa (prisma triangular). */
export function placaNombre(ctx, x, y, texto, { w = 230, h = 54 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,6,20,0.35)';
  ctx.fillRect(-w / 2 + 6, -4, w, 8);
  // cara frontal
  rr(ctx, -w / 2, -h, w, h, 6);
  ctx.fillStyle = lin(ctx, 0, -h, 0, 0, [[0, '#FFFFFF'], [1, '#E7ECF4']]);
  ctx.fill();
  ctx.fillStyle = lin(ctx, -w / 2, 0, w / 2, 0, [[0, P.oroD], [0.5, P.oroL], [1, P.oroD]]);
  ctx.fillRect(-w / 2, -8, w, 8);
  ctx.font = '800 22px M800';
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = P.navy;
  ctx.fillText(texto, 2, -h / 2 - 3);
  ctx.restore();
}

/** Micrófono de mesa con cuello de cisne. */
export function microfono(ctx, x, y, { lado = 1, encendido = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1B2230';
  rr(ctx, -26, -14, 52, 16, 6); ctx.fill();
  ctx.strokeStyle = '#2B3446'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.bezierCurveTo(0, -70, lado * 20, -110, lado * 52, -126); ctx.stroke();
  ctx.save();
  ctx.translate(lado * 58, -130);
  ctx.rotate(lado * 0.9);
  ctx.fillStyle = '#20252E';
  rr(ctx, -9, -26, 18, 34, 8); ctx.fill();
  ctx.fillStyle = encendido ? '#FF5A4E' : '#5A6372';
  ctx.beginPath(); ctx.arc(0, 12, 3.5, 0, TAU); ctx.fill();
  ctx.restore();
  if (encendido) halo(ctx, lado * 58, -122, 22, '255,90,78', 0.5);
  ctx.restore();
}

/** Vaso de agua. */
export function vaso(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-16, -56); ctx.lineTo(16, -56); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(190,220,255,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(14, -34); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(140,190,255,0.35)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, -56); ctx.lineTo(-12, 0); ctx.lineTo(12, 0); ctx.lineTo(16, -56); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-10, -50, 4, 40);
  ctx.restore();
}

/** Papeles / tesis impresa sobre la mesa (vista oblicua). */
export function papeles(ctx, x, y, { w = 150, rot = -0.06, tapa = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.transform(1, 0, -0.35, 0.36, 0, 0);
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = i === 0 ? (tapa ? P.navy : '#FBF8F2') : '#E9E4DA';
    ctx.fillRect(-w / 2 + i * 5, -w * 0.7 + i * 4, w, w * 1.3);
  }
  if (!tapa) {
    ctx.fillStyle = 'rgba(11,46,89,0.28)';
    for (let k = 0; k < 7; k++) ctx.fillRect(-w / 2 + 14, -w * 0.55 + k * 22, w - 28 - (k % 3) * 18, 7);
  } else {
    ctx.fillStyle = P.oroL;
    ctx.fillRect(-w / 2 + 20, -w * 0.3, w - 40, 10);
  }
  ctx.restore();
}

/** Pantalla de proyección con marco; devuelve el rectángulo interior para la diapositiva. */
export function pantallaProy(ctx, { x, y, w, h, brillo = 1 }) {
  ctx.save();
  // luz que derrama la pantalla en la pared
  halo(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.75, '150,190,255', 0.14 * brillo);
  ctx.shadowColor = 'rgba(0,6,20,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rr(ctx, x - 16, y - 16, w + 32, h + 32, 14);
  ctx.fillStyle = '#0A1A33'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(242,201,106,0.55)'; ctx.stroke();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#F7F9FC'], [1, '#E3E9F2']]);
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  return { x, y, w, h };
}

/** Atril (podio del tesista) visto de frente; (x, y) = centro del borde superior. */
export function atril(ctx, x, y, { s = 1, frente = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  sombraSuelo(ctx, 0, 560, 230, 30, 0.5);
  // cuerpo trapezoidal
  ctx.beginPath();
  ctx.moveTo(-170, 30); ctx.lineTo(170, 30); ctx.lineTo(130, 560); ctx.lineTo(-130, 560); ctx.closePath();
  ctx.fillStyle = lin(ctx, -170, 0, 170, 0, [[0, '#134282'], [0.5, '#0E3366'], [1, '#09234A']]);
  ctx.fill();
  if (frente) {
    ctx.fillStyle = lin(ctx, -150, 0, 150, 0, [[0, P.oroD], [0.5, P.oroL], [1, P.oroD]]);
    ctx.fillRect(-150, 70, 300, 5);
    // emblema: libro abierto dorado en un aro
    ctx.save();
    ctx.translate(0, 230);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(242,201,106,0.85)';
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(242,201,106,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-22, -26, -38, -20); ctx.lineTo(-38, 22); ctx.quadraticCurveTo(-22, 16, 0, 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(22, -26, 38, -20); ctx.lineTo(38, 22); ctx.quadraticCurveTo(22, 16, 0, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // tapa inclinada
  ctx.beginPath();
  ctx.moveTo(-196, 34); ctx.lineTo(196, 34); ctx.lineTo(176, -6); ctx.lineTo(-176, -6); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -6, 0, 34, [[0, '#D9B57C'], [1, '#B98B4E']]);
  ctx.fill();
  ctx.fillStyle = '#7E5A2E';
  ctx.fillRect(-196, 34, 392, 10);
  ctx.restore();
}

// ------------------------------------------------------------------ cuarto del tesista (noche)
export function paredCuarto(ctx, { y1 = 1500, t = 0 } = {}) {
  ctx.fillStyle = lin(ctx, 0, -300, 0, y1, [[0, '#0B1F45'], [0.6, '#10295A'], [1, '#0C2250']]);
  ctx.fillRect(-500, -400, 2080, y1 + 400);
  // papel tapiz: rombos muy tenues
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'; ctx.lineWidth = 2;
  for (let x = -500; x < 1580; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x + 900, y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 900, -400); ctx.lineTo(x, y1); ctx.stroke();
  }
  ctx.restore();
  void t;
}

/** Ventana de noche con luna, estrellas y ciudad. */
export function ventanaNoche(ctx, { x, y, w, h, t = 0 }) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,6,20,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, x - 18, y - 18, w + 36, h + 36, 10);
  ctx.fillStyle = '#E9EEF6'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#13254F'], [0.6, '#2A3C78'], [1, '#5A4E8E']]);
  ctx.fillRect(x, y, w, h);
  // estrellas
  for (let i = 0; i < 26; i++) {
    const sx = x + ((i * 97.3) % w), sy = y + ((i * 53.7) % (h * 0.6));
    const a = 0.4 + 0.4 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath(); ctx.arc(sx, sy, 1.6 + (i % 3) * 0.6, 0, TAU); ctx.fill();
  }
  // luna
  const mx = x + w * 0.68, my = y + h * 0.26;
  halo(ctx, mx, my, 120, '255,246,220', 0.35);
  ctx.fillStyle = '#FFF8E6';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, TAU); ctx.fill();
  // ciudad
  for (let i = 0; i < 9; i++) {
    const bw = 40 + ((i * 37) % 50), bh = 60 + ((i * 71) % 140), bx = x + i * (w / 8) - 20;
    ctx.fillStyle = '#0B1736';
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,214,130,0.75)';
    for (let k = 0; k < 6; k++) if ((i * 13 + k * 7) % 3 === 0) ctx.fillRect(bx + 8 + (k % 2) * 16, y + h - bh + 12 + Math.floor(k / 2) * 22, 7, 9);
  }
  ctx.restore();
  // marco en cruz
  ctx.fillStyle = '#E9EEF6';
  ctx.fillRect(x + w / 2 - 7, y, 14, h);
  ctx.fillRect(x, y + h * 0.48 - 7, w, 14);
}

/** Repisa con libros. */
export function repisa(ctx, x, y, w, { semilla = 1 } = {}) {
  ctx.fillStyle = '#7E5A2E';
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = 'rgba(0,6,20,0.3)';
  ctx.fillRect(x, y + 14, w, 10);
  const colores = [P.navy, P.oro, '#7A2C3C', P.crema, '#2F6BC4', '#3D4657', P.navyM];
  let bx = x + 12, i = semilla;
  while (bx < x + w - 30) {
    const bw = 22 + ((i * 17) % 18), bh = 90 + ((i * 29) % 50);
    const inc = i % 7 === 3 ? 0.18 : 0;
    ctx.save();
    ctx.translate(bx, y);
    ctx.rotate(inc);
    ctx.fillStyle = colores[i % colores.length];
    rr(ctx, 0, -bh, bw, bh, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(3, -bh + 10, bw - 6, 4);
    ctx.fillRect(3, -22, bw - 6, 4);
    ctx.restore();
    bx += bw + 3 + (inc ? 16 : 0);
    i++;
  }
}

/** Escritorio de madera (vista frontal): cubierta y frente. */
export function escritorio(ctx, { x0 = -200, x1 = 1280, y = 1470, alto = 520 } = {}) {
  ctx.beginPath();
  ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1 - 20, y - 60); ctx.lineTo(x0 + 20, y - 60); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, y - 60, 0, y, [[0, '#C9A06A'], [1, '#B08350']]);
  ctx.fill();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + alto, [[0, '#8C6236'], [0.2, '#7A5530'], [1, '#4E3520']]);
  ctx.fillRect(x0, y, x1 - x0, alto);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x0, y, x1 - x0, 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x0, y + 40 + k * 70); ctx.bezierCurveTo(300, y + 30 + k * 70, 700, y + 60 + k * 70, x1, y + 44 + k * 70); ctx.stroke(); }
}

/** Laptop vista desde atrás/costado (la pantalla mira al tesista); (x, y) = centro de la base. */
export function laptop(ctx, x, y, { s = 1, brillo = 1, haciaIzq = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(haciaIzq ? s : -s, s);
  // luz de la pantalla hacia el tesista
  halo(ctx, -120, -120, 260, '150,200,255', 0.22 * brillo);
  // base
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.lineTo(120, -26); ctx.lineTo(-120, -26); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -26, 0, 0, [[0, '#C5CCD8'], [1, '#8E97A8']]); ctx.fill();
  // tapa (dorso)
  ctx.beginPath(); ctx.moveTo(-118, -26); ctx.lineTo(118, -26); ctx.lineTo(132, -210); ctx.lineTo(-104, -222); ctx.closePath();
  ctx.fillStyle = lin(ctx, -118, 0, 132, 0, [[0, '#D9DEE7'], [1, '#A3ABBA']]); ctx.fill();
  ctx.fillStyle = 'rgba(200,155,60,0.9)';
  ctx.beginPath(); ctx.arc(12, -122, 13, 0, TAU); ctx.fill();
  // borde iluminado de la pantalla
  ctx.strokeStyle = `rgba(160,210,255,${0.7 * brillo})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-104, -222); ctx.lineTo(-118, -26); ctx.stroke();
  ctx.restore();
}

/** Lámpara de escritorio con luz cálida; (x, y) = base. */
export function lampara(ctx, x, y, { encendida = 1, s = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // cono de luz
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath(); ctx.moveTo(70, -250); ctx.lineTo(140, -240); ctx.lineTo(420, 30); ctx.lineTo(-40, 30); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -250, 0, 30, [[0, `rgba(255,214,140,${0.24 * encendida})`], [1, 'rgba(255,214,140,0)']]);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1F2633';
  rr(ctx, -50, -16, 100, 18, 8); ctx.fill();
  ctx.strokeStyle = '#2B3446'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-30, -170); ctx.lineTo(90, -250); ctx.stroke();
  ctx.save();
  ctx.translate(100, -252);
  ctx.rotate(0.65);
  ctx.fillStyle = lin(ctx, -40, 0, 40, 0, [[0, P.oro], [1, P.oroD]]);
  ctx.beginPath(); ctx.moveTo(-26, -20); ctx.lineTo(26, -20); ctx.lineTo(52, 34); ctx.lineTo(-52, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,240,200,${encendida})`;
  ctx.beginPath(); ctx.ellipse(0, 34, 50, 10, 0, 0, TAU); ctx.fill();
  ctx.restore();
  halo(ctx, 112, -226, 140, '255,220,150', 0.4 * encendida);
  ctx.restore();
}

/** Pila de libros 2D; (x, y) = base al centro. Devuelve la altura (para apoyar algo encima). */
export function pilaLibros(ctx, x, y, { s = 1, specs = null } = {}) {
  const L = specs || [[230, 40, P.navy], [210, 34, P.crema], [222, 38, '#7A2C3C'], [200, 30, P.oro]];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  sombraSuelo(ctx, 0, 2, 150, 14, 0.4);
  let yy = 0;
  L.forEach(([w, h, c], i) => {
    const dx = [4, -8, 6, -3, 5][i % 5];
    rr(ctx, -w / 2 + dx, yy - h, w, h, 5);
    ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(-w / 2 + dx + 8, yy - h + 6, w - 16, 3);
    ctx.fillStyle = '#F4EFE4';
    ctx.fillRect(w / 2 + dx - 10, yy - h + 4, 6, h - 8);
    yy -= h;
  });
  ctx.restore();
  return -yy * s;
}

/** Taza de café con vapor. */
export function taza(ctx, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = P.blanco;
  rr(ctx, -28, -56, 56, 56, 10); ctx.fill();
  ctx.strokeStyle = P.blanco; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(30, -30, 13, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = P.oro; ctx.fillRect(-28, -40, 56, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const o = (t * 0.6 + i * 0.5) % 1;
    ctx.globalAlpha = Math.sin(o * Math.PI) * 0.9;
    ctx.beginPath(); ctx.moveTo(-8 + i * 16, -64 - o * 60);
    ctx.bezierCurveTo(-20 + i * 16, -84 - o * 60, 4 + i * 16, -100 - o * 60, -8 + i * 16, -120 - o * 60); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ efectos de pantalla
/** Polvo dorado/blanco en suspensión (determinista). */
export function polvo(ctx, t, { n = 46, semilla = 1, a = 1, zona = [0, 0, 1080, 1920] } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const h1 = Math.sin(i * 12.9898 + semilla * 78.233) * 43758.5453, h2 = Math.sin(i * 39.346 + semilla * 11.135) * 24634.6345;
    const fx = h1 - Math.floor(h1), fy = h2 - Math.floor(h2);
    const vel = 8 + (i % 5) * 5;
    const x = zona[0] + ((fx * zona[2] + Math.sin(t * 0.4 + i) * 22) % zona[2]);
    const y = zona[1] + ((((fy * zona[3] - t * vel) % zona[3]) + zona[3]) % zona[3]);
    const r = 1.4 + (i % 4) * 0.9;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (1 + (i % 3) * 0.7) + i));
    const col = i % 3 === 0 ? '255,255,255' : '242,201,106';
    ctx.fillStyle = `rgba(${col},${0.55 * tw * a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (i % 6 === 0) halo(ctx, x, y, r * 7, col, 0.12 * tw * a);
  }
  ctx.restore();
}

/** Trazos de luz diagonales que cruzan la pantalla (como en el video de referencia). */
export function trazos(ctx, t, { n = 3, semilla = 2, a = 1 } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const per = 5.5 + i * 1.7;
    const u = ((t + semilla * 1.3 + i * 2.1) % per) / per;
    if (u > 0.5) continue;
    const k = u / 0.5;
    const x0 = -200 + ((i * 431 + semilla * 97) % 900), y0 = 1900 - ((i * 613) % 700);
    const len = 700;
    const px = x0 + k * 1400, py = y0 - k * 1400 * 1.4;
    const g = ctx.createLinearGradient(px, py, px - len * 0.55, py + len * 0.77);
    const al = Math.sin(k * Math.PI) * 0.22 * a;
    g.addColorStop(0, `rgba(255,236,190,${al})`);
    g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - len * 0.55, py + len * 0.77); ctx.stroke();
  }
  ctx.restore();
}

/** Viñeta suave. */
export function vineta(ctx, a = 0.55) {
  ctx.fillStyle = rad(ctx, 540, 900, 520, 1250, [[0, 'rgba(0,4,14,0)'], [1, `rgba(0,4,14,${a})`]]);
  ctx.fillRect(0, 0, 1080, 1920);
}

/** Destello (para tapar cortes). */
export function destello(ctx, a, { x = 540, y = 900 } = {}) {
  if (a <= 0.003) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 40, x, y, 1200);
  g.addColorStop(0, `rgba(255,246,220,${0.9 * a})`); g.addColorStop(0.55, `rgba(242,201,106,${0.45 * a})`); g.addColorStop(1, `rgba(242,201,106,${0.12 * a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
export { clamp, lerp };
