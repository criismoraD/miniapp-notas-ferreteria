// Personajes de la serie APA 7. El búho CEA (PNG original, con pico que habla y cambios de expresión secos) es el
// protagonista; a su lado, un tesista NUEVO por video (ficha propia: no se editan las fichas de las series anteriores)
// sentado frente a su laptop, que reacciona a cada error: se asusta, suda, duda, toma nota, celebra.
import { clamp, lerp, TAU } from '../../core.mjs';
import { persona, actor, BRAZOS, mezclarPose } from '../personas.mjs';
import { drawBuho } from '../buho.mjs';
import { A, rr, lin, rad, sombra, sinSombra, texto, eo, sstep, halo, azar } from './base.mjs';

const PIEL = {
  claro: { piel: '#EBC0A1', pielS: '#CA987B', pielL: '#F7D6BD', labio: '#B26F5E' },
  trigueno: { piel: '#D49C7A', pielS: '#B07A5A', pielL: '#E8B694', labio: '#A8574C' },
  canela: { piel: '#C68B66', pielS: '#A06A4C', pielL: '#DCA27C', labio: '#9C5546' },
  moreno: { piel: '#93623F', pielS: '#764A2D', pielL: '#AC7A55', labio: '#6E3A2C' },
};
const ELLA = { pestanas: true, cejaW: 3.8, corbata: null, hombros: 0.9 };

/** Tesistas de la serie (uno nuevo por video). */
export const TESISTAS_APA = {
  // video 1: tesista de moño oscuro, lentes dorados y suéter rojo ladrillo con blusa crema
  1: { ...PIEL.moreno, ...ELLA, pelo: 'mono', peloC: '#17100E', peloL: '#3C2A25', ojos: '#1E120C', lentes: '#B8862C', aretes: '#F2EEE6',
    saco: '#B8483B', sacoS: '#8E3328', camisa: '#FBF3E4', sueter: true },
};

// ------------------------------------------------------------------ escritorio y laptop (vista de frente)
/** Laptop vista desde atrás (la pantalla mira a la tesista): tapa plateada con stickers. (x, y) = centro de la base. */
export function laptopDorso(ctx, x, y, { s = 1, brillo = 1, t = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // luz de la pantalla sobre la tesista (detrás de la tapa)
  halo(ctx, 0, -230, 300, '170,210,255', 0.2 * brillo);
  // tapa
  ctx.beginPath();
  ctx.moveTo(-205, -6); ctx.lineTo(205, -6); ctx.lineTo(192, -262); ctx.lineTo(-192, -262); ctx.closePath();
  sombra(ctx, 'rgba(0,6,22,0.45)', 24, 10);
  ctx.fillStyle = lin(ctx, -205, -262, 205, 0, [[0, '#E3E8F0'], [0.55, '#C3CBD8'], [1, '#9AA4B5']]);
  ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke();
  // sticker «APA 7»
  ctx.save();
  ctx.translate(-92, -150); ctx.rotate(-0.12);
  rr(ctx, -62, -30, 124, 60, 14);
  ctx.fillStyle = A.navy; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = A.oroL; ctx.stroke();
  texto(ctx, 'APA 7', 0, 2, { f: 'M900', size: 32, color: A.oroL, align: 'center', ls: 1 });
  ctx.restore();
  // sticker redondo dorado (birrete)
  ctx.save();
  ctx.translate(96, -178); ctx.rotate(0.15);
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU);
  ctx.fillStyle = A.oro; ctx.fill();
  ctx.fillStyle = A.navyD;
  ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(0, -15); ctx.lineTo(22, -4); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-12, 12); ctx.quadraticCurveTo(0, 19, 12, 12); ctx.lineTo(12, 1); ctx.fill();
  ctx.restore();
  // sticker «tesis»
  ctx.save();
  ctx.translate(70, -92); ctx.rotate(-0.06);
  rr(ctx, -52, -20, 104, 40, 20);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  texto(ctx, '#tesis', 0, 1, { f: 'M800', size: 24, color: A.rojo, align: 'center' });
  ctx.restore();
  // base
  ctx.beginPath(); ctx.moveTo(-232, 10); ctx.lineTo(232, 10); ctx.lineTo(214, -8); ctx.lineTo(-214, -8); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -8, 0, 10, [[0, '#B4BDCB'], [1, '#7E8899']]); ctx.fill();
  ctx.restore();
}

/** Mesa de estudio (madera clara) que tapa el torso de la tesista. */
export function mesa(ctx, y, { x0 = 560, x1 = 1120 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, 1920); ctx.lineTo(x0, 1920); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 260, [[0, '#9A6B3F'], [0.06, '#7D5431'], [1, '#4A301B']]);
  ctx.fill();
  ctx.fillStyle = lin(ctx, 0, y - 22, 0, y, [[0, '#D6A66C'], [1, '#B8854F']]);
  rr(ctx, x0 - 10, y - 22, x1 - x0 + 20, 26, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x0, y - 20, x1 - x0, 3);
  ctx.restore();
}

// ------------------------------------------------------------------ reacciones
/** Signo grande de reacción («!», «?», «!?») que salta junto a la cabeza. */
export function signo(ctx, s, x, y, t, t0, { tOut = t0 + 1.2, color = A.ambar, tam = 92, rot = 0.12 } = {}) {
  const k = t < t0 ? 0 : Math.min(1, (t - t0) / 0.16);
  const kOut = 1 - sstep((t - tOut) / 0.2);
  if (k <= 0 || kOut <= 0) return;
  const pop = 1 + 0.25 * Math.sin(Math.min(1, (t - t0) / 0.3) * Math.PI) ;
  ctx.save();
  ctx.translate(x, y - (1 - eo(k)) * 30);
  ctx.rotate(rot + Math.sin((t - t0) * 6) * 0.06);
  ctx.scale(pop * k, pop * k);
  ctx.globalAlpha *= kOut;
  texto(ctx, s, 0, 0, { f: 'M900', size: tam, color, align: 'center', trazo: A.navyN, grosor: 14, sombra: ['rgba(0,0,0,0.4)', 12, 4] });
  ctx.restore();
}
/** Gotitas de sudor que saltan (nervios). */
export function gotas(ctx, x, y, t, t0, { tOut = t0 + 1.4, n = 3 } = {}) {
  if (t < t0 || t > tOut + 0.3) return;
  const kOut = 1 - sstep((t - tOut) / 0.3);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const u = ((t - t0) * 1.4 + i / n) % 1;
    const ang = -0.6 + i * 0.6;
    const px = x + Math.cos(ang - Math.PI / 2) * 60 * u + (i - 1) * 10;
    const py = y - 40 * Math.sin(u * Math.PI) + 30 * u;
    ctx.globalAlpha = kOut * (1 - u);
    ctx.fillStyle = '#9FD3FF';
    ctx.beginPath();
    ctx.moveTo(px, py - 14); ctx.quadraticCurveTo(px + 9, py, px, py + 7); ctx.quadraticCurveTo(px - 9, py, px, py - 14); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ búho
/** Búho CEA en (x, y) (base) con su sombra de piso y un leve rebote en los golpes (rebote = [t...]). */
export function buho(ctx, t, { x, y, w, claves, voz, entrada = 1, alpha = 1, glow = 0.85 } = {}) {
  drawBuho(ctx, { x, y, w, t, keys: claves, voice: voz, enter: entrada, alpha, glow, shadow: 1 });
}

// ------------------------------------------------------------------ tesista en su escritorio
/**
 * Arma la tesista del video con sus claves de pose. claves: [[t, cambios, dur?]]; eventos: { asiente, niega, escribe,
 * aplaude } como en personas.actor. Devuelve dibujar(ctx, t, { x, y, s, alpha, enY }).
 */
export function tesistaEscritorio(P, { claves = [], asiente = [], niega = [], escribe = [], aplaude = [], semilla = 3 } = {}) {
  const base = {
    cabeza: { inc: 0.02, giro: -0.22 }, ojos: { mira: [-0.35, 0.15] }, boca: 'neutra',
    brazoI: BRAZOS.teclea(0), brazoD: BRAZOS.teclea(1.3),
  };
  const ac = actor(P, { base, claves, semilla, asiente, niega, aplaude });
  return function dibujar(ctx, t, { x = 820, y = 1650, s = 1.3, alpha = 1, mesaY = 1772, laptopS = 0.62, teclear = [] } = {}) {
    if (alpha <= 0.01) return;
    let pose = ac.pose(t);
    // teclea (las manos detrás de la tapa) en los tramos indicados
    for (const [a, b] of [...escribe, ...teclear]) {
      const k = clamp(Math.min((t - a) / 0.25, (b - t) / 0.25));
      if (k > 0) {
        pose.brazoI = mezclarPose(pose.brazoI, BRAZOS.teclea(t * 15), k);
        pose.brazoD = mezclarPose(pose.brazoD, BRAZOS.teclea(t * 15 + 1.7), k);
        pose.ojos.mira = [lerp(pose.ojos.mira[0], 0, k), lerp(pose.ojos.mira[1], 0.6, k)];
      }
    }
    ctx.save();
    ctx.globalAlpha *= alpha;
    // silla (respaldo detrás)
    ctx.save();
    rr(ctx, x - 150 * s, y - 40 * s, 300 * s, 420 * s, 60 * s);
    ctx.fillStyle = lin(ctx, x - 150 * s, 0, x + 150 * s, 0, [[0, '#24324A'], [1, '#141E30']]);
    ctx.fill();
    ctx.restore();
    persona(ctx, P, pose, { x, y, s });
    mesa(ctx, mesaY, { x0: x - 300 * s, x1: x + 330 * s });
    laptopDorso(ctx, x - 6, mesaY - 4, { s: laptopS, t });
    ctx.restore();
  };
}
