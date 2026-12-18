// Personajes de la serie APA 7. El búho CEA (PNG original, con pico que habla y cambios de expresión secos) es el
// protagonista; a su lado, un personaje NUEVO por video (ficha propia: no se editan las fichas de las series
// anteriores). Video 1: un JURADO en su mesa que califica cada ejemplo con una paleta roja «OBSERVADO» ✗ y la voltea a
// verde «APROBADO» ✓ cuando entra la corrección (juradoMesa). Queda disponible la tesista en su escritorio
// (tesistaEscritorio), que se reemplazó porque detrás de la laptop no sumaba.
import { clamp, lerp, TAU } from '../../core.mjs';
import { persona, actor, BRAZOS, mezclarPose } from '../personas.mjs';
import { drawBuho } from '../buho.mjs';
import { A, rr, lin, rad, sombra, sinSombra, texto, eo, sstep, halo, azar, trazoVisto, trazoCruz } from './base.mjs';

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

// ------------------------------------------------------------------ jurado con paletas de calificación
/** Jurados de la serie (uno nuevo por video; fichas propias, distintas de las de series anteriores). */
export const JURADOS_APA = {
  // video 1: barba entrecana, lentes de montura negra, terno gris perla y corbata verde petróleo
  1: { ...PIEL.trigueno, pelo: 'barba', peloC: '#4F5258', peloL: '#8C9097', ojos: '#2A1A12', barba: '#8E9198', cejasC: '#3E4045', cejaW: 5.6,
    lentes: '#1A1D24', saco: '#A7AFBC', sacoS: '#7C8596', camisa: '#F7F8FA', corbata: '#1F6F6A', corbataS: '#134A46' },
};

/** Brazo con la paleta en alto, junto a la cabeza (como brazoI queda del lado del centro de la pantalla). */
export const PALETA_ARRIBA = () => ({ c: [222, 128], m: [205, -4], mano: 'puno', capa: 'atras' });
/** Brazo abajo, detrás de la mesa (la paleta queda escondida). */
export const PALETA_ABAJO = () => ({ c: [196, 214], m: [178, 300], mano: 'puno', capa: 'atras' });

/**
 * Paleta de calificación: círculo con borde blanco, ícono grande y franja con el veredicto, sobre un mango de madera.
 * (x, y) = punto de agarre (centro del puño); ang = inclinación del mango (0 = vertical); cara 'roja' (OBSERVADO ✗) o
 * 'verde' (APROBADO ✓); fx = escala horizontal de la cara (volteo); pop = escala de la cara; s = escala general.
 */
export function paleta(ctx, x, y, { ang = 0, cara = 'roja', fx = 1, pop = 1, s = 1, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  const R = 92, L = 104;
  const roja = cara === 'roja';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  // mango de madera (abajo lo tapa el puño)
  sombra(ctx, 'rgba(0,6,22,0.35)', 10, 4);
  ctx.fillStyle = lin(ctx, -10, 0, 10, 0, [[0, '#A8743F'], [0.45, '#E3B47A'], [1, '#8C5E32']]);
  rr(ctx, -10, -L - 14, 20, L + 44, 9); ctx.fill();
  sinSombra(ctx);
  // cara
  ctx.translate(0, -L - R + 4);
  ctx.scale(Math.max(0.03, fx) * pop, pop);
  sombra(ctx, 'rgba(0,6,22,0.5)', 22, 10);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  sinSombra(ctx);
  ctx.beginPath(); ctx.arc(0, 0, R - 9, 0, TAU);
  ctx.fillStyle = roja ? lin(ctx, 0, -R, 0, R, [[0, '#F24A42'], [1, '#B81E19']]) : lin(ctx, 0, -R, 0, R, [[0, '#2DBE70'], [1, '#12804A']]);
  ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, R - 9, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.ellipse(-26, -48, 66, 30, -0.45, 0, TAU); ctx.fill();
  ctx.restore();
  if (roja) trazoCruz(ctx, 0, -22, 84, 1, '#FFFFFF', 15);
  else trazoVisto(ctx, 2, -22, 94, 1, '#FFFFFF', 15);
  // franja con el veredicto (sobresale del círculo, como una cinta)
  sombra(ctx, 'rgba(0,6,22,0.35)', 10, 4);
  rr(ctx, -124, 28, 248, 52, 16);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  sinSombra(ctx);
  texto(ctx, roja ? 'OBSERVADO' : 'APROBADO', 0, 55, { f: 'M900', size: 31, color: roja ? A.rojoD : A.verdeD, align: 'center', ls: 1, maxW: 228 });
  ctx.restore();
}

/** Sillón de cuero de respaldo alto (detrás del jurado). */
function sillon(ctx, x, y, s) {
  ctx.save();
  rr(ctx, x - 168 * s, y - 128 * s, 336 * s, 540 * s, 72 * s);
  sombra(ctx, 'rgba(0,6,22,0.45)', 26, 10);
  ctx.fillStyle = lin(ctx, x - 168 * s, 0, x + 168 * s, 0, [[0, '#3E2721'], [0.5, '#56382C'], [1, '#2B1A15']]);
  ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,214,170,0.14)'; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (const [dx, dy] of [[-92, -60], [0, -84], [92, -60], [-112, 30], [112, 30]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 5.5 * s, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Mesa del jurado: tablero de madera, mantel guinda con ribete dorado y placa «JURADO» al frente. */
export function mesaJurado(ctx, y, { x0 = 470, x1 = 1200, placaX = 900 } = {}) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y, x1 - x0, 1920 - y);
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 190, [[0, '#7C2434'], [1, '#481220']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 7;
  for (let px = x0 + 46; px < x1; px += 78) { ctx.beginPath(); ctx.moveTo(px, y + 34); ctx.lineTo(px - 5, 1920); ctx.stroke(); }
  ctx.fillStyle = lin(ctx, x0, 0, x1, 0, [[0, A.oroD], [0.5, A.oroL], [1, A.oroD]]);
  ctx.fillRect(x0, y + 14, x1 - x0, 7);
  ctx.fillStyle = lin(ctx, 0, y - 20, 0, y + 6, [[0, '#8E5E38'], [1, '#5C381F']]);
  rr(ctx, x0 - 12, y - 20, x1 - x0 + 24, 26, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x0, y - 18, x1 - x0, 3);
  // placa
  const pw = 244, ph = 60, py = y + 44;
  sombra(ctx, 'rgba(0,0,0,0.45)', 14, 6);
  rr(ctx, placaX - pw / 2, py, pw, ph, 12);
  ctx.fillStyle = lin(ctx, 0, py, 0, py + ph, [[0, A.navyM], [1, A.navyD]]);
  ctx.fill();
  sinSombra(ctx);
  ctx.lineWidth = 4; ctx.strokeStyle = A.oro; ctx.stroke();
  texto(ctx, 'JURADO', placaX, py + ph / 2 + 1, { f: 'M900', size: 32, color: A.oroL, align: 'center', ls: 6 });
  ctx.restore();
}

/**
 * Jurado en su mesa con la paleta de calificación. claves: [[t, cambios, dur?]] (como personas.actor; el brazo derecho
 * hace los gestos: lentes, barbilla, índice, pulgar, festejo, saludo); asiente/niega/aplaude: tramos [a, b].
 * paletas: [{ sube, baja, verde?, cara? }] — la paleta sube en `sube` (negativo = ya arriba en el primer fotograma),
 * se voltea a verde en `verde` y baja en `baja`; `cara: 'verde'` la levanta directamente en verde.
 * Devuelve dibujar(ctx, t, { x, y, s, alpha, mesaY, sp }).
 */
export function juradoMesa(P, { claves = [], asiente = [], niega = [], aplaude = [], paletas = [], semilla = 5 } = {}) {
  const base = {
    cabeza: { inc: 0.02, giro: -0.18 }, ojos: { mira: [-0.35, -0.4] }, boca: 'neutra', cejas: { y: 1, ang: 0.1 },
    brazoI: PALETA_ABAJO(), brazoD: BRAZOS.mesa(),
  };
  const ac = actor(P, { base, claves, semilla, asiente, niega, aplaude });
  const lista = [...paletas].sort((a, b) => a.sube - b.sube);
  function estado(t) {
    for (const p of lista) {
      if (t < p.sube || t > p.baja + 0.4) continue;
      const tu = t - p.sube;
      const k = (p.sube < 0 ? 1 : eo(tu / 0.3)) * (1 - sstep((t - p.baja) / 0.32));
      let cara = p.cara || 'roja', fx = 1, pop = 1;
      if (p.verde != null && t >= p.verde) {
        const u = clamp((t - p.verde) / 0.3);
        fx = Math.abs(Math.cos(u * Math.PI));
        if (u >= 0.5) cara = 'verde';
        pop = 1 + 0.14 * Math.sin(u * Math.PI);
      }
      if (p.sube >= 0) pop *= 1 + 0.16 * Math.sin(clamp(tu / 0.42) * Math.PI) * (1 - clamp(tu / 0.42));
      const temb = cara === 'roja' && p.sube >= 0 ? 0.07 * Math.sin(tu * 22) * Math.exp(-tu * 3.2) : 0;
      return { k, cara, fx, pop, temb };
    }
    return null;
  }
  return function dibujar(ctx, t, { x = 880, y = 1660, s = 1.32, alpha = 1, mesaY = 1772, sp = 1.1 } = {}) {
    if (alpha <= 0.01) return;
    const pose = ac.pose(t);
    const e = estado(t);
    const k = e ? e.k : 0;
    if (k > 0) pose.brazoI = mezclarPose(pose.brazoI, PALETA_ARRIBA(), k);
    ctx.save();
    ctx.globalAlpha *= alpha;
    sillon(ctx, x, y, s);
    if (e && k > 0.01) {
      // la paleta va detrás del brazo: el puño (que se dibuja después) sujeta el mango
      const b = pose.brazoI, tor = pose.torso || {};
      const co = Math.cos(tor.inc || 0), si = Math.sin(tor.inc || 0);
      const W = (px, py) => [x + (tor.dx || 0) * s + s * (co * px - si * py), y + (tor.dy || 0) * s + s * (si * px + co * py)];
      const [wx, wy] = W(-b.m[0], b.m[1]);
      const [ex, ey] = W(-b.c[0], b.c[1]);
      const L = Math.hypot(wx - ex, wy - ey) || 1;
      const dx = (wx - ex) / L, dy = (wy - ey) / L;
      const ang = clamp(Math.atan2(dx, -dy), -0.4, 0.4) * 0.6 + e.temb;
      paleta(ctx, wx + dx * 14 * s, wy + dy * 14 * s + (1 - k) * 90, { ang, cara: e.cara, fx: e.fx, pop: e.pop, s: sp, alpha: clamp(k * 2.5) });
    }
    persona(ctx, P, pose, { x, y, s });
    mesaJurado(ctx, mesaY, { x0: x - 400, x1: x + 330, placaX: x + 20 });
    ctx.restore();
  };
}
