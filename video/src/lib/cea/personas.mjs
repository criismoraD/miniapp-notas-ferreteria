// Personas vectoriales (estilo «SVG» con degradados suaves, como el video de referencia) para la serie
// «El jurado pregunta – Nivel 2»: bustos articulados de tesistas y jurados que interactúan en el fondo.
// Cada video lleva personas distintas: las fichas del video 1 (tesista, presidente, secretaria, vocal) y las del
// video 2 (tesista2, presidenta, secretario, vocal2). Para un video nuevo se agregan fichas, no se cambian las que hay.
// Peinados: 'corto', 'canoso', 'mono', 'barba', 'coleta', 'melena', 'rizado', 'calvo' (todos con vista de espaldas);
// opcionales por ficha: lentes, bigote, aretes, pestanas, cejasC (color), cejaW (grosor), sueter.
// AviMax (personas fuera del jurado): polo (polo con cuello y botones, sin saco), cuello: 'redondo' (blusa o polo de
// cuello redondo), mangaCorta (antebrazo descubierto), gorra { c, cS, visera } (gorra con visera sobre el pelo); manos
// 'celular' (el reverso del celular hacia la cámara) y 'celularPantalla' (la pantalla hacia la cámara, con pantalla(ctx)
// opcional en la ficha para dibujar su contenido).
//
// persona(ctx, P, pose, { x, y, s, partes, recorteY }) dibuja el busto con el origen en la base del cuello (x, y) y
// escala s (1 = cabeza de 140 px de alto). P es la ficha del personaje (colores, peinado, accesorios) y pose el
// estado del fotograma:
//   cabeza { inc (rad), giro (−1…1, ¾ de perfil), dy }, torso { inc, dx, dy },
//   ojos { cierre 0…1, mira [dx, dy] (−1…1), feliz 0…1 }, cejas { y, ang }, boca ('neutra' | 'sonrisa' | 'abierta' |
//   'o' | 'preocupada' | 'amplia'), habla 0…1, sudor 0…1,
//   brazoI / brazoD { a1, a2, mano ('abierta' | 'puno' | 'indice' | 'pulgar' | 'pluma' | 'aplauso' | 'micro'),
//                     rm (giro extra de la mano), delante (se dibuja sobre la cara) }.
// Ángulos de los brazos: 0 = colgando; π/2 = horizontal hacia afuera; π = arriba. Negativo = hacia el centro.
// partes: 'todo' | 'cuerpo' (sin brazos) | 'brazos' (solo brazos). recorteY: corta el torso por debajo (mesa, atril).
import { Path2D } from '@napi-rs/canvas';
import { clamp, lerp, TAU } from '../core.mjs';

// ------------------------------------------------------------------ fichas
export const FICHAS = {
  tesista: {
    piel: '#C68B66', pielS: '#A06A4C', pielL: '#DCA27C', labio: '#9C5546',
    pelo: 'corto', peloC: '#1B1719', peloL: '#3C3337', ojos: '#2A1A12',
    saco: '#14417A', sacoS: '#0B2E59', camisa: '#F4F6FA', corbata: '#C89B3C', corbataS: '#94702A',
    hombros: 1.0,
  },
  presidente: {
    piel: '#E2B391', pielS: '#C18F6E', pielL: '#F0C8AA', labio: '#B26F5E',
    pelo: 'canoso', peloC: '#B8BDC6', peloL: '#DDE1E7', ojos: '#3A2A20', bigote: '#A9AEB8',
    lentes: '#20242C', saco: '#2B3446', sacoS: '#1B2231', camisa: '#F4F6FA', corbata: '#8C2436', corbataS: '#5E1624',
    hombros: 1.08,
  },
  secretaria: {
    piel: '#D49C7A', pielS: '#B07A5A', pielL: '#E8B694', labio: '#A8474C',
    pelo: 'mono', peloC: '#3A241E', peloL: '#5E3B30', ojos: '#2A1A12', aretes: '#E2B65C',
    saco: '#7A2C3C', sacoS: '#561C2A', camisa: '#F3E9DA', corbata: null,
    hombros: 0.94,
  },
  vocal: {
    piel: '#93623F', pielS: '#764A2D', pielL: '#AC7A55', labio: '#6E3A2C',
    pelo: 'barba', peloC: '#1A1513', peloL: '#3A302C', ojos: '#1E120C', barba: '#211A17',
    saco: '#566173', sacoS: '#3D4657', camisa: '#BFD6EE', corbata: null, sueter: true,
    hombros: 1.04,
  },
  // ---- video 2: otra tesista y otro jurado (cada video de la serie con personas distintas)
  tesista2: {   // tesista: coleta alta castaña, aretes dorados, saco camel y blusa blanca
    piel: '#E2AC88', pielS: '#C08765', pielL: '#F1C5A4', labio: '#B4515A',
    pelo: 'coleta', peloC: '#2B1912', peloL: '#5A372A', ojos: '#3A2418', aretes: '#E2B65C', pestanas: true, cejaW: 3.8,
    saco: '#B88B5B', sacoS: '#916740', camisa: '#FBF8F2', corbata: null,
    hombros: 0.9,
  },
  presidenta: {   // presidenta: melena canosa a la mandíbula, lentes color vino, saco azul acero
    piel: '#EBC0A1', pielS: '#CA987B', pielL: '#F7D6BD', labio: '#A8474C',
    pelo: 'melena', peloC: '#A9AFBA', peloL: '#E6E9EE', ojos: '#3A2A20', cejasC: '#8C919B', pestanas: true, cejaW: 3.8,
    lentes: '#6E2A34', aretes: '#F2EEE6',
    saco: '#2E4A72', sacoS: '#1D3251', camisa: '#F4F6FA', corbata: null,
    hombros: 0.96,
  },
  secretario: {   // secretario joven: pelo rizado, saco verde oliva, sin corbata
    piel: '#8E5C3E', pielS: '#704329', pielL: '#AA7352', labio: '#6E3A2C',
    pelo: 'rizado', peloC: '#151012', peloL: '#3A2F31', ojos: '#1E120C',
    saco: '#4E6A49', sacoS: '#364F38', camisa: '#F4F6FA', corbata: null,
    hombros: 1.02,
  },
  // ---- AviMax: Julio, el avicultor de la historia (polo celeste y gorra, como en la foto de la web), y su esposa
  julio: {
    piel: '#B47A55', pielS: '#8E5A3B', pielL: '#C99069', labio: '#8C4C3D',
    pelo: 'corto', peloC: '#17110E', peloL: '#382B25', ojos: '#24160F', bigote: '#2A1D17', cejaW: 4.2,
    saco: '#86C3E6', sacoS: '#5E9DC6', camisa: '#A6D4EE', corbata: null,
    polo: true, mangaCorta: true,
    gorra: { c: '#26384C', cS: '#16222F', visera: '#2E4560', frente: '#F1E8D4', frenteS: '#D9CDB2', parche: '#26384C' },
    hombros: 1.06,
  },
  esposa: {
    piel: '#C48C6A', pielS: '#9E6A4C', pielL: '#D9A483', labio: '#A9474E',
    pelo: 'melena', peloC: '#21160F', peloL: '#4A3326', ojos: '#2A1A12', aretes: '#E8C35A', pestanas: true, cejaW: 3.6,
    saco: '#E07A5F', sacoS: '#B85A43', camisa: '#E07A5F', corbata: null, cuello: 'redondo', mangaCorta: true,
    hombros: 0.92,
  },
  vocal2: {   // vocal mayor: calvo con canas a los costados, bigote blanco, saco marrón y corbata azul
    piel: '#F0C4A2', pielS: '#D09C7C', pielL: '#FBDAC2', labio: '#B26F5E',
    pelo: 'calvo', peloC: '#B6BBC4', peloL: '#E4E7EB', ojos: '#3A2A20', cejasC: '#9A9EA6', bigote: '#D2D5DB',
    saco: '#6A4E3A', sacoS: '#4B3626', camisa: '#F4F6FA', corbata: '#2F5C8F', corbataS: '#1E3F66',
    hombros: 1.06,
  },
};

const R = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

// ------------------------------------------------------------------ torso
function torso(ctx, P) {
  const k = P.hombros || 1;
  const W = 132 * k;
  // espalda/hombros
  ctx.beginPath();
  ctx.moveTo(-26, -14);
  ctx.bezierCurveTo(-70, -4, -W + 8, 6, -W, 52);
  ctx.lineTo(-W - 12, 330);
  ctx.lineTo(W + 12, 330);
  ctx.lineTo(W, 52);
  ctx.bezierCurveTo(W - 8, 6, 70, -4, 26, -14);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, -W, 0, W, 0, [[0, P.saco], [0.55, P.saco], [1, P.sacoS]]);
  ctx.fill();
  // brillo suave en el hombro izquierdo (luz desde arriba a la izquierda)
  ctx.save();
  ctx.clip();
  const gl = ctx.createRadialGradient(-W * 0.55, 20, 4, -W * 0.55, 20, 120);
  gl.addColorStop(0, 'rgba(255,255,255,0.16)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(-W - 20, -20, W * 2 + 40, 360);
  ctx.restore();
  if (P.polo) { cuelloPolo(ctx, P); return; }
  if (P.cuello === 'redondo') { cuelloRedondo(ctx, P); return; }
  if (P.sueter) {
    // suéter con cuello de camisa
    ctx.beginPath();
    ctx.moveTo(-30, -12); ctx.lineTo(0, 46); ctx.lineTo(30, -12); ctx.closePath();
    ctx.fillStyle = P.camisa; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, -12); ctx.lineTo(-12, 22); ctx.lineTo(-4, 4); ctx.closePath();
    ctx.moveTo(30, -12); ctx.lineTo(12, 22); ctx.lineTo(4, 4); ctx.closePath();
    ctx.fillStyle = '#DDE9F6'; ctx.fill();
    ctx.strokeStyle = P.sacoS; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(0, 54); ctx.lineTo(34, -10); ctx.stroke();
    return;
  }
  // camisa en la V
  ctx.beginPath();
  ctx.moveTo(-27, -13); ctx.lineTo(27, -13); ctx.lineTo(0, 132); ctx.closePath();
  ctx.fillStyle = P.camisa; ctx.fill();
  // cuello de la camisa
  ctx.fillStyle = '#E3E7EE';
  ctx.beginPath(); ctx.moveTo(-27, -14); ctx.lineTo(-6, 18); ctx.lineTo(-16, 26); ctx.lineTo(-33, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(27, -14); ctx.lineTo(6, 18); ctx.lineTo(16, 26); ctx.lineTo(33, -4); ctx.closePath(); ctx.fill();
  if (P.corbata) {
    ctx.fillStyle = P.corbataS;
    ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(8, 10); ctx.lineTo(5, 24); ctx.lineTo(-5, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lin(ctx, -10, 0, 10, 0, [[0, P.corbata], [1, P.corbataS]]);
    ctx.beginPath(); ctx.moveTo(-5, 24); ctx.lineTo(5, 24); ctx.lineTo(12, 112); ctx.lineTo(0, 126); ctx.lineTo(-12, 112); ctx.closePath(); ctx.fill();
  }
  // solapas
  ctx.fillStyle = P.sacoS;
  ctx.beginPath(); ctx.moveTo(-27, -13); ctx.lineTo(-48, 0); ctx.lineTo(-38, 40); ctx.lineTo(-52, 52); ctx.lineTo(-4, 150); ctx.lineTo(-10, 110); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(27, -13); ctx.lineTo(48, 0); ctx.lineTo(38, 40); ctx.lineTo(52, 52); ctx.lineTo(4, 150); ctx.lineTo(10, 110); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(-38, 40); ctx.lineTo(-52, 52); ctx.stroke();
  // botón / pañuelo dorado discreto
  ctx.fillStyle = 'rgba(200,155,60,0.9)';
  ctx.beginPath(); ctx.moveTo(-96, 92); ctx.lineTo(-70, 92); ctx.lineTo(-74, 102); ctx.lineTo(-92, 102); ctx.closePath(); ctx.fill();
}

// ------------------------------------------------------------------ cabeza
function caraPath() {
  // cráneo + mandíbula (centro de la cara en (0, −120); mentón en y = −52)
  const p = new Path2D();
  p.moveTo(-56, -126);
  p.bezierCurveTo(-56, -172, -30, -192, 0, -192);
  p.bezierCurveTo(30, -192, 56, -172, 56, -126);
  p.bezierCurveTo(56, -96, 47, -74, 29, -61);
  p.bezierCurveTo(19, -54, 9, -51, 0, -51);
  p.bezierCurveTo(-9, -51, -19, -54, -29, -61);
  p.bezierCurveTo(-47, -74, -56, -96, -56, -126);
  p.closePath();
  return p;
}
const CARA_P = caraPath();

function peloAtras(ctx, P) {
  ctx.fillStyle = P.peloC;
  if (P.pelo === 'mono') {
    // moño arriba atrás
    const g = ctx.createRadialGradient(-10, -214, 4, 0, -206, 34);
    g.addColorStop(0, P.peloL); g.addColorStop(1, P.peloC);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(4, -204, 34, 27, 0.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(4, -204, 18, 0.4, 2.6); ctx.stroke();
  } else if (P.pelo === 'coleta') {
    // coleta alta: asoma por detrás de la cabeza a la derecha y cae hasta el hombro
    ctx.fillStyle = lin(ctx, 30, -210, 90, -30, [[0, P.peloL], [0.45, P.peloC], [1, P.peloC]]);
    ctx.beginPath();
    ctx.moveTo(14, -206);
    ctx.bezierCurveTo(64, -226, 104, -186, 94, -128);
    ctx.bezierCurveTo(88, -88, 96, -54, 80, -18);
    ctx.bezierCurveTo(70, -44, 62, -70, 58, -104);
    ctx.bezierCurveTo(54, -146, 44, -178, 14, -190);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, -200); ctx.bezierCurveTo(88, -180, 84, -130, 80, -96); ctx.stroke();
    // volumen detrás de la nuca
    ctx.fillStyle = P.peloC;
    ctx.beginPath(); ctx.ellipse(0, -150, 62, 56, 0, 0, TAU); ctx.fill();
  } else if (P.pelo === 'melena') {
    // melena a la altura de la mandíbula: la masa de atrás (se ve a los lados del cuello)
    ctx.fillStyle = lin(ctx, -70, -210, 70, -40, [[0, P.peloL], [0.5, P.peloC], [1, P.peloC]]);
    ctx.beginPath();
    ctx.moveTo(-64, -150);
    ctx.bezierCurveTo(-66, -196, -36, -214, 2, -214);
    ctx.bezierCurveTo(40, -214, 70, -196, 64, -150);
    ctx.bezierCurveTo(70, -112, 74, -74, 76, -48);
    ctx.quadraticCurveTo(40, -40, 0, -46);
    ctx.quadraticCurveTo(-40, -40, -76, -48);
    ctx.bezierCurveTo(-74, -74, -70, -112, -64, -150);
    ctx.closePath();
    ctx.fill();
  } else if (P.pelo === 'rizado') {
    // rizos: volumen alrededor de la cabeza (atrás de las orejas)
    ctx.fillStyle = P.peloC;
    for (const [x, y, r] of [[-56, -150, 22], [56, -150, 22], [-60, -128, 16], [60, -128, 16]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
}

/** Rizos: cúmulo de círculos sobre la cabeza (frente). */
function rizos(ctx, P) {
  const c = P.peloC, l = P.peloL;
  const bolas = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1.02 + (i / 12) * 0.96);
    bolas.push([Math.cos(a) * 60, -150 + Math.sin(a) * 62, 19 + (i % 3) * 2.5]);
  }
  for (const [x, y, r] of [[-30, -196, 20], [-6, -206, 22], [20, -202, 21], [38, -188, 18], [-44, -178, 17], [4, -184, 18]]) bolas.push([x, y, r]);
  ctx.fillStyle = lin(ctx, -60, -220, 60, -130, [[0, l], [0.5, c], [1, c]]);
  ctx.beginPath();
  ctx.moveTo(-58, -124);
  ctx.bezierCurveTo(-62, -168, -36, -200, 2, -200);
  ctx.bezierCurveTo(40, -200, 64, -168, 58, -124);
  ctx.bezierCurveTo(52, -140, 40, -156, 24, -160);
  ctx.bezierCurveTo(6, -164, -18, -162, -34, -156);
  ctx.bezierCurveTo(-48, -148, -54, -136, -58, -124);
  ctx.closePath();
  ctx.fill();
  for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  // brillos en algunos rizos
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  bolas.forEach(([x, y, r], i) => { if (i % 2 === 0 && y < -150) { ctx.beginPath(); ctx.arc(x, y, r * 0.6, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); } });
}

function peloDelante(ctx, P) {
  const c = P.peloC, l = P.peloL;
  ctx.save();
  if (P.pelo === 'corto') {
    ctx.fillStyle = lin(ctx, -60, -200, 60, -130, [[0, l], [0.45, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-59, -118);
    ctx.bezierCurveTo(-66, -168, -40, -206, 4, -205);
    ctx.bezierCurveTo(46, -204, 68, -172, 59, -118);
    ctx.bezierCurveTo(56, -138, 50, -150, 40, -156);
    ctx.bezierCurveTo(22, -150, -2, -156, -18, -168);
    ctx.bezierCurveTo(-26, -150, -44, -146, -50, -138);
    ctx.bezierCurveTo(-54, -130, -56, -124, -59, -118);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [a, b, cc, d] of [[-30, -190, 8, -172], [-8, -198, 26, -176], [14, -196, 44, -170]]) {
      ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + cc) / 2, b - 6, cc, d); ctx.stroke();
    }
    // patillas
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(-58, -124); ctx.lineTo(-52, -124); ctx.lineTo(-53, -100); ctx.lineTo(-57, -104); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(58, -124); ctx.lineTo(52, -124); ctx.lineTo(53, -100); ctx.lineTo(57, -104); ctx.closePath(); ctx.fill();
  } else if (P.pelo === 'canoso') {
    // entradas: pelo en los costados y un poco arriba; coronilla con brillo
    ctx.fillStyle = lin(ctx, -60, -160, 60, -100, [[0, l], [1, c]]);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 58, -98);
      ctx.bezierCurveTo(s * 64, -130, s * 60, -162, s * 36, -178);
      ctx.bezierCurveTo(s * 40, -162, s * 46, -146, s * 50, -128);
      ctx.bezierCurveTo(s * 52, -118, s * 52, -108, s * 52, -98);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(-36, -178); ctx.bezierCurveTo(-18, -192, 18, -192, 36, -178);
    ctx.bezierCurveTo(16, -186, -16, -186, -36, -178); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (P.pelo === 'mono') {
    ctx.fillStyle = lin(ctx, -60, -200, 60, -120, [[0, l], [0.5, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-58, -104);
    ctx.bezierCurveTo(-66, -170, -34, -200, 4, -199);
    ctx.bezierCurveTo(44, -198, 66, -168, 58, -104);
    ctx.bezierCurveTo(54, -132, 44, -158, 22, -166);
    ctx.bezierCurveTo(4, -170, -18, -166, -34, -158);
    ctx.bezierCurveTo(-48, -146, -54, -128, -58, -104);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (const x of [-30, -6, 18]) {
      ctx.beginPath(); ctx.moveTo(x - 6, -170); ctx.quadraticCurveTo(x + 4, -192, x + 22, -196); ctx.stroke();
    }
  } else if (P.pelo === 'barba') {
    ctx.fillStyle = lin(ctx, -60, -200, 60, -140, [[0, l], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-58, -122);
    ctx.bezierCurveTo(-62, -176, -34, -202, 2, -201);
    ctx.bezierCurveTo(40, -200, 64, -176, 58, -122);
    ctx.bezierCurveTo(54, -146, 44, -160, 24, -166);
    ctx.bezierCurveTo(4, -170, -20, -168, -38, -162);
    ctx.bezierCurveTo(-50, -152, -55, -138, -58, -122);
    ctx.closePath();
    ctx.fill();
  } else if (P.pelo === 'coleta') {
    // recogido hacia atrás con raya al costado y un flequillo que barre la frente
    ctx.fillStyle = lin(ctx, -60, -206, 60, -130, [[0, l], [0.45, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-58, -112);
    ctx.bezierCurveTo(-66, -170, -38, -207, 2, -207);
    ctx.bezierCurveTo(44, -207, 68, -172, 58, -112);
    ctx.bezierCurveTo(56, -134, 52, -146, 44, -152);
    ctx.bezierCurveTo(30, -150, 4, -160, -14, -180);
    ctx.bezierCurveTo(-26, -162, -42, -150, -50, -138);
    ctx.bezierCurveTo(-55, -128, -57, -120, -58, -112);
    ctx.closePath();
    ctx.fill();
    // mechón del flequillo (de la raya hacia la sien derecha)
    ctx.fillStyle = lin(ctx, -10, -190, 50, -140, [[0, l], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-16, -184);
    ctx.bezierCurveTo(6, -170, 30, -160, 50, -138);
    ctx.bezierCurveTo(54, -132, 56, -124, 57, -116);
    ctx.bezierCurveTo(58, -150, 46, -180, 18, -192);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const [a, b, cc, d] of [[-40, -186, -8, -200], [-4, -194, 30, -192], [10, -182, 44, -160]]) {
      ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + cc) / 2, Math.min(b, d) - 8, cc, d); ctx.stroke();
    }
    // liga dorada de la coleta (asoma arriba a la derecha)
    ctx.fillStyle = '#D9A944';
    ctx.beginPath(); ctx.ellipse(46, -200, 9, 6, 0.7, 0, TAU); ctx.fill();
  } else if (P.pelo === 'melena') {
    // melena con raya al costado: enmarca la cara y tapa las orejas hasta la mandíbula
    ctx.fillStyle = lin(ctx, -70, -214, 70, -60, [[0, l], [0.45, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-70, -60);
    ctx.bezierCurveTo(-74, -110, -72, -176, -40, -200);
    ctx.bezierCurveTo(-16, -216, 30, -216, 52, -196);
    ctx.bezierCurveTo(74, -176, 74, -110, 70, -60);
    ctx.quadraticCurveTo(62, -52, 52, -58);
    ctx.bezierCurveTo(54, -96, 54, -128, 46, -150);
    ctx.bezierCurveTo(30, -162, 0, -166, -20, -186);
    ctx.bezierCurveTo(-34, -168, -46, -150, -50, -128);
    ctx.bezierCurveTo(-54, -104, -54, -80, -52, -58);
    ctx.quadraticCurveTo(-62, -52, -70, -60);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const [a, b, cc, d] of [[-56, -170, -62, -90], [40, -196, 62, -110], [-18, -200, 30, -176]]) {
      ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + cc) / 2 - 6, (b + d) / 2, cc, d); ctx.stroke();
    }
  } else if (P.pelo === 'rizado') {
    rizos(ctx, P);
  } else if (P.pelo === 'calvo') {
    // calvo: canas solo a los costados y brillo en la coronilla
    ctx.fillStyle = lin(ctx, -60, -150, 60, -96, [[0, l], [1, c]]);
    for (const sg of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sg * 58, -96);
      ctx.bezierCurveTo(sg * 64, -118, sg * 62, -140, sg * 50, -156);
      ctx.bezierCurveTo(sg * 50, -140, sg * 50, -124, sg * 51, -110);
      ctx.bezierCurveTo(sg * 51, -104, sg * 52, -100, sg * 52, -96);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(-16, -176, 20, 8, -0.35, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function barba(ctx, P, boca) {
  if (P.pelo !== 'barba') return;
  ctx.save();
  ctx.fillStyle = P.barba;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(-55, -118);
  ctx.bezierCurveTo(-54, -92, -44, -70, -26, -58);
  ctx.bezierCurveTo(-14, -49, 14, -49, 26, -58);
  ctx.bezierCurveTo(44, -70, 54, -92, 55, -118);
  ctx.bezierCurveTo(50, -100, 42, -88, 30, -84);
  ctx.bezierCurveTo(18, -90, 8, -90, 0, -88);
  ctx.bezierCurveTo(-8, -90, -18, -90, -30, -84);
  ctx.bezierCurveTo(-42, -88, -50, -100, -55, -118);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function ojos(ctx, P, o, giro) {
  const cierre = clamp(o.cierre || 0), feliz = clamp(o.feliz || 0);
  const [mx, my] = o.mira || [0, 0];
  for (const s of [-1, 1]) {
    // en ¾ el ojo del lado lejano se angosta un poco
    const lejos = s * giro < 0 ? 1 - Math.abs(giro) * 0.28 : 1;
    const cx = s * 21 + giro * 9, cy = -116;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(lejos, 1);
    if (feliz > 0.5 || cierre > 0.85) {
      ctx.strokeStyle = '#2B1D17'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      if (feliz > 0.5) ctx.arc(0, 3, 8, Math.PI * 1.15, Math.PI * 1.85);
      else { ctx.moveTo(-8, 1); ctx.quadraticCurveTo(0, 4, 8, 1); }
      ctx.stroke();
      ctx.restore();
      continue;
    }
    const h = 7.4 * (1 - cierre);
    // blanco del ojo
    ctx.beginPath(); ctx.ellipse(0, 0, 10, Math.max(0.6, h), 0, 0, TAU);
    ctx.fillStyle = '#FBF8F4'; ctx.fill();
    ctx.save();
    ctx.clip();
    // iris
    ctx.beginPath(); ctx.arc(mx * 3.6, my * 2.6, 5.6, 0, TAU);
    ctx.fillStyle = P.ojos; ctx.fill();
    ctx.beginPath(); ctx.arc(mx * 3.6 + 1.8, my * 2.6 - 1.8, 1.6, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    ctx.restore();
    // párpado superior
    ctx.strokeStyle = '#2B1D17'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 0.5, 10.4, Math.max(0.6, h + 0.5), 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    if (P.pestanas && h > 2) {
      // pestañas en la esquina exterior
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s * 8.5, -h * 0.55); ctx.lineTo(s * 13, -h * 0.55 - 4);
      ctx.moveTo(s * 5, -h * 0.9); ctx.lineTo(s * 8, -h * 0.9 - 4.5);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function cejas(ctx, P, c, giro) {
  const y = c.y || 0, ang = c.ang || 0;
  ctx.save();
  ctx.strokeStyle = P.cejasC || (P.pelo === 'canoso' ? '#8E929B' : P.peloC);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const cx = s * 21 + giro * 9, cy = -135 + y;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-s * ang);
    ctx.lineWidth = P.cejaW || 4.6;
    ctx.beginPath(); ctx.moveTo(-s * -11, 1.5); ctx.quadraticCurveTo(0, -2.5, s * 12, 1); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function boca(ctx, P, tipo, habla, giro) {
  const x = giro * 8, y = -73;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const abre = clamp(habla || 0);
  if (tipo === 'abierta' || tipo === 'o' || tipo === 'amplia' || abre > 0.08) {
    const w = tipo === 'o' ? 7 : tipo === 'amplia' ? 15 : 11;
    const h = tipo === 'o' ? 7 : tipo === 'amplia' ? 9 : 3 + 7 * abre;
    ctx.beginPath();
    if (tipo === 'amplia') { ctx.moveTo(-w, -2); ctx.quadraticCurveTo(0, h * 1.6, w, -2); ctx.quadraticCurveTo(0, 2, -w, -2); }
    else ctx.ellipse(0, 1, w, h / 2 + 0.5, 0, 0, TAU);
    ctx.fillStyle = '#5B1E22'; ctx.fill();
    if (tipo === 'amplia' || h > 5) {
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-w, -4, w * 2, tipo === 'amplia' ? 4 : 2.6);
      ctx.restore();
    }
  } else {
    ctx.strokeStyle = P.labio; ctx.lineWidth = 3.2;
    ctx.beginPath();
    if (tipo === 'sonrisa') { ctx.moveTo(-12, -2); ctx.quadraticCurveTo(0, 8, 12, -2); }
    else if (tipo === 'preocupada') { ctx.moveTo(-10, 3); ctx.quadraticCurveTo(-4, -2, 0, 1); ctx.quadraticCurveTo(5, 3, 10, -1); }
    else { ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, 2, 9, 0); }
    ctx.stroke();
  }
  ctx.restore();
}

function lentes(ctx, P, giro) {
  if (!P.lentes) return;
  ctx.save();
  ctx.strokeStyle = P.lentes; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    const cx = s * 21 + giro * 9;
    const lejos = s * giro < 0 ? 1 - Math.abs(giro) * 0.28 : 1;
    ctx.save();
    ctx.translate(cx, -116);
    ctx.scale(lejos, 1);
    R(ctx, -15, -11, 30, 21, 6);
    ctx.fillStyle = 'rgba(200,225,255,0.10)'; ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(-2, -6); ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-6 + giro * 9, -118); ctx.quadraticCurveTo(giro * 9, -122, 6 + giro * 9, -118); ctx.stroke();
  ctx.restore();
}

// polo: abertura con botones y cuello de dos solapas (sin saco)
function cuelloPolo(ctx, P) {
  // piel en la abertura
  ctx.fillStyle = P.pielS;
  ctx.beginPath(); ctx.moveTo(-17, -14); ctx.lineTo(17, -14); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
  // tapeta con dos botones
  ctx.fillStyle = P.sacoS;
  ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(11, 2); ctx.lineTo(11, 86); ctx.lineTo(-11, 86); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.saco;
  ctx.fillRect(-8, 4, 16, 80);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const y of [34, 62]) { ctx.beginPath(); ctx.arc(0, y, 3.6, 0, TAU); ctx.fill(); }
  // cuello: dos solapas con su sombra
  for (const s of [-1, 1]) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.moveTo(s * 20, -14); ctx.lineTo(s * 4, 30); ctx.lineTo(s * 50, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lin(ctx, s * 50, -10, s * 4, 20, [[0, P.camisa], [1, P.saco]]);
    ctx.beginPath();
    ctx.moveTo(s * 18, -18); ctx.quadraticCurveTo(s * 34, -24, s * 44, -10);
    ctx.lineTo(s * 52, 16); ctx.lineTo(s * 6, 26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s * 52, 16); ctx.lineTo(s * 6, 26); ctx.stroke();
  }
}

// blusa o polo de cuello redondo
function cuelloRedondo(ctx, P) {
  ctx.fillStyle = P.pielS;
  ctx.beginPath(); ctx.ellipse(0, -10, 40, 26, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = P.piel;
  ctx.beginPath(); ctx.ellipse(0, -12, 34, 21, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = P.sacoS; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, -10, 40, 26, 0, 0.08, Math.PI - 0.08); ctx.stroke();
}

// gorra con visera (vista de frente; la visera se corre con el giro de la cabeza). G.frente: color del panel delantero
// (gorra de chofer: frente claro y costados de malla oscura)
function gorra(ctx, P, giro) {
  const G = P.gorra;
  const gx = giro * 12;
  ctx.save();
  // sombra de la visera sobre la frente
  ctx.save();
  ctx.clip(CARA_P);
  ctx.fillStyle = 'rgba(30,14,8,0.34)';
  ctx.beginPath(); ctx.ellipse(gx, -142, 64, 16, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // copa: costados oscuros
  ctx.fillStyle = lin(ctx, -64, -214, 64, -150, [[0, G.c], [0.6, G.c], [1, G.cS]]);
  ctx.beginPath();
  ctx.moveTo(-62, -146);
  ctx.bezierCurveTo(-66, -186, -42, -214, 2, -214);
  ctx.bezierCurveTo(46, -214, 68, -186, 62, -146);
  ctx.quadraticCurveTo(0, -156, -62, -146);
  ctx.closePath();
  ctx.fill();
  // malla de los costados (puntos)
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let yy = -196; yy < -152; yy += 7) for (let xx = -58; xx <= 58; xx += 7) {
    if (Math.abs(xx) < 36) continue;
    ctx.beginPath(); ctx.arc(xx + ((yy / 7) % 2 ? 3 : 0), yy, 1.6, 0, TAU); ctx.fill();
  }
  // panel delantero claro
  const fr = G.frente || G.c;
  ctx.fillStyle = lin(ctx, -40, -216, 40, -150, [[0, fr], [1, G.frenteS || fr]]);
  ctx.beginPath();
  ctx.moveTo(-40 + gx * 0.5, -150);
  ctx.bezierCurveTo(-44 + gx * 0.5, -186, -26 + gx * 0.5, -214, 2 + gx * 0.5, -214);
  ctx.bezierCurveTo(30 + gx * 0.5, -214, 48 + gx * 0.5, -186, 44 + gx * 0.5, -150);
  ctx.quadraticCurveTo(2 + gx * 0.5, -156, -40 + gx * 0.5, -150);
  ctx.closePath();
  ctx.fill();
  if (G.parche) {
    ctx.fillStyle = G.parche;
    ctx.beginPath(); ctx.ellipse(2 + gx * 0.6, -180, 17, 12, 0, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = G.cS; ctx.beginPath(); ctx.arc(2 + gx * 0.4, -213, 5.5, 0, TAU); ctx.fill();
  // visera (se ve su cara de arriba, curvada, saliendo hacia la cámara)
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(gx * 1.2, -132, 60, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -156, 0, -124, [[0, G.visera || G.cS], [1, G.cS]]);
  ctx.beginPath();
  ctx.moveTo(-60 + gx, -150);
  ctx.quadraticCurveTo(gx * 1.1, -158, 60 + gx, -150);
  ctx.bezierCurveTo(70 + gx * 1.3, -140, 52 + gx * 1.3, -126, gx * 1.3, -124);
  ctx.bezierCurveTo(-52 + gx * 1.3, -126, -70 + gx * 1.3, -140, -60 + gx, -150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-50 + gx, -147); ctx.quadraticCurveTo(gx * 1.1, -153, 50 + gx, -147); ctx.stroke();
  ctx.restore();
}

function cabeza(ctx, P, pose) {
  const c = pose.cabeza || {};
  const giro = clamp(c.giro || 0, -1, 1);
  ctx.save();
  ctx.translate(0, c.dy || 0);
  ctx.translate(0, -52);
  ctx.rotate(c.inc || 0);
  ctx.translate(0, 52);
  // cuello
  ctx.fillStyle = lin(ctx, -24, 0, 24, 0, [[0, P.piel], [1, P.pielS]]);
  ctx.beginPath(); ctx.moveTo(-22, -70); ctx.lineTo(22, -70); ctx.lineTo(25, -6); ctx.lineTo(-25, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(70,30,20,0.25)';
  ctx.beginPath(); ctx.ellipse(giro * 4, -54, 22, 9, 0, 0, Math.PI); ctx.fill();
  peloAtras(ctx, P);
  // orejas
  for (const s of [-1, 1]) {
    const ox = s * 55 + giro * (s > 0 ? -6 : -6);
    ctx.fillStyle = P.pielS;
    ctx.beginPath(); ctx.ellipse(ox, -116, 9, 15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.piel;
    ctx.beginPath(); ctx.ellipse(ox + s * 1.5, -116, 5, 10, 0, 0, TAU); ctx.fill();
    if (P.aretes) {
      ctx.fillStyle = P.aretes;
      ctx.beginPath(); ctx.arc(ox, -97, 4, 0, TAU); ctx.fill();
    }
  }
  // cara con degradado (luz arriba a la izquierda) y sombra del lado derecho
  ctx.save();
  ctx.translate(giro * 2, 0);
  ctx.fillStyle = lin(ctx, -56, -170, 56, -60, [[0, P.pielL], [0.45, P.piel], [1, P.pielS]]);
  ctx.fill(CARA_P);
  ctx.save();
  ctx.clip(CARA_P);
  ctx.fillStyle = 'rgba(80,30,20,0.12)';
  ctx.beginPath(); ctx.ellipse(56 - giro * 14, -110, 26, 70, 0, 0, TAU); ctx.fill();
  // rubor
  ctx.fillStyle = 'rgba(232,110,100,0.16)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 31 + giro * 8, -92, 11, 7, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  barba(ctx, P);
  // nariz
  ctx.save();
  ctx.strokeStyle = 'rgba(90,40,25,0.42)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  const nx = giro * 11;
  ctx.beginPath(); ctx.moveTo(nx - 2, -108); ctx.quadraticCurveTo(nx + 5, -96, nx + 1, -90); ctx.quadraticCurveTo(nx - 3, -88, nx - 6, -90); ctx.stroke();
  ctx.restore();
  if (P.bigote) {
    ctx.fillStyle = P.bigote;
    ctx.beginPath();
    ctx.moveTo(-17 + giro * 8, -78); ctx.quadraticCurveTo(giro * 8, -90, 17 + giro * 8, -78);
    ctx.quadraticCurveTo(giro * 8, -82, -17 + giro * 8, -78); ctx.closePath(); ctx.fill();
  }
  ojos(ctx, P, pose.ojos || {}, giro);
  cejas(ctx, P, pose.cejas || {}, giro);
  boca(ctx, P, pose.boca || 'neutra', pose.habla || 0, giro);
  lentes(ctx, P, giro);
  peloDelante(ctx, P);
  if (P.gorra) gorra(ctx, P, giro);
  // gota de sudor (nervios)
  const sd = clamp(pose.sudor || 0);
  if (sd > 0.01) {
    ctx.save();
    ctx.globalAlpha = sd;
    ctx.translate(58, -150 + (1 - sd) * -10);
    ctx.fillStyle = 'rgba(170,215,255,0.95)';
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 2, 0, 8); ctx.quadraticCurveTo(-9, 2, 0, -12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(-2, 1, 2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ brazos y manos
// Un brazo se define por la posición del codo (c) y de la muñeca (m) en coordenadas del busto, escritas para el brazo
// derecho de la pantalla (x > 0); el izquierdo se refleja. capa: 'atras' (detrás de la cabeza), 'delante' (sobre la
// cara) o 'sobre' (encima de la mesa o del atril, que se dibujan antes).
function mano(ctx, P, tipo, ang) {
  ctx.save();
  ctx.rotate(ang);
  // eje local: +y hacia los dedos
  const piel = lin(ctx, -20, 0, 20, 0, [[0, P.pielL], [1, P.pielS]]);
  ctx.fillStyle = piel;
  ctx.strokeStyle = 'rgba(80,35,22,0.32)'; ctx.lineWidth = 2;
  if (tipo === 'abierta' || tipo === 'aplauso') {
    R(ctx, -19, -4, 38, 38, 15); ctx.fill();
    for (let i = 0; i < 4; i++) { R(ctx, -18 + i * 9.4, 26, 8.4, 27 - Math.abs(i - 1.4) * 4, 4.2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(-21, 12, 7.5, 15, -0.55, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 28); ctx.lineTo(-10, 34); ctx.moveTo(0, 30); ctx.lineTo(0, 36); ctx.moveTo(9, 29); ctx.lineTo(9, 34); ctx.stroke();
  } else {
    R(ctx, -19, -4, 38, 36, 15); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, 24); ctx.lineTo(13, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 24); ctx.lineTo(-4, 31); ctx.moveTo(5, 24); ctx.lineTo(5, 31); ctx.stroke();
    if (tipo === 'indice') { R(ctx, -18, 22, 10, 38, 5); ctx.fill(); }
    else if (tipo === 'frente') {   // índice hacia la cámara (escorzo): la yema
      ctx.beginPath(); ctx.arc(-6, 30, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-6, 30, 4, 3, 0, 0, TAU); ctx.fill();
    } else if (tipo === 'pulgar') {
      // pulgar siempre hacia arriba en pantalla (sea cual sea el ángulo del antebrazo)
      ctx.save();
      ctx.translate(-4, 8);
      ctx.rotate(-ang);
      ctx.fillStyle = lin(ctx, -11, 0, 11, 0, [[0, P.pielL], [1, P.pielS]]);
      R(ctx, -11, -56, 22, 54, 11); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.32)'; R(ctx, -6, -51, 11, 13, 5.5); ctx.fill();
      ctx.restore();
    }
    else if (tipo === 'pluma') {
      ctx.save(); ctx.rotate(0.55);
      ctx.fillStyle = '#1F2633'; R(ctx, -4, -34, 8, 82, 4); ctx.fill();
      ctx.fillStyle = '#C89B3C'; ctx.fillRect(-4, -34, 8, 11);
      ctx.restore();
      ctx.fillStyle = piel; R(ctx, -19, 4, 38, 26, 12); ctx.fill();
    } else if (tipo === 'micro') {
      ctx.fillStyle = '#20252E'; R(ctx, -8, -10, 16, 66, 7); ctx.fill();
      ctx.fillStyle = '#5B6475'; ctx.beginPath(); ctx.arc(0, 62, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = piel; R(ctx, -19, 4, 38, 26, 12); ctx.fill();
    } else if (tipo === 'celular' || tipo === 'celularPantalla') {
      ctx.save();
      ctx.rotate(-ang);
      ctx.translate(0, -58);
      ctx.rotate(-0.08);
      // palma detrás del celular
      ctx.fillStyle = piel; R(ctx, -26, 6, 52, 52, 18); ctx.fill();
      // cuerpo del celular
      ctx.fillStyle = '#121318'; R(ctx, -38, -70, 76, 140, 13); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; R(ctx, -38, -70, 76, 140, 13); ctx.stroke();
      if (tipo === 'celularPantalla') {
        ctx.save();
        R(ctx, -33, -65, 66, 130, 9); ctx.clip();
        ctx.fillStyle = '#0f0d08'; ctx.fillRect(-33, -65, 66, 130);
        if (P.pantalla) P.pantalla(ctx, -33, -65, 66, 130);
        ctx.restore();
      } else {
        ctx.fillStyle = '#23252D'; R(ctx, -34, -66, 68, 132, 10); ctx.fill();
        ctx.fillStyle = '#0B0C10'; R(ctx, -27, -58, 26, 34, 8); ctx.fill();
        ctx.fillStyle = '#3A3F4D';
        for (const [cx, cy] of [[-20, -50], [-8, -50], [-14, -34]]) { ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, TAU); ctx.fill(); }
      }
      // dedos que lo sujetan (derecha) y pulgar (izquierda)
      ctx.fillStyle = piel;
      for (let k = 0; k < 4; k++) { R(ctx, 30, -26 + k * 17, 16, 15, 7); ctx.fill(); }
      R(ctx, -46, 4, 17, 34, 8); ctx.fill();
      ctx.restore();
    } else if (tipo === 'papel') {
      ctx.fillStyle = '#FBF8F2'; R(ctx, -34, 14, 60, 78, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(11,46,89,0.35)'; ctx.lineWidth = 3;
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-26, 30 + k * 12); ctx.lineTo(16 - (k % 2) * 12, 30 + k * 12); ctx.stroke(); }
      ctx.fillStyle = piel; R(ctx, -19, -4, 38, 30, 13); ctx.fill();
    }
  }
  ctx.restore();
}

function brazo(ctx, P, s, b) {
  if (!b) return;
  const k = P.hombros || 1;
  const sx = s * 120 * k, sy = 46;
  const ex = s * b.c[0], ey = b.c[1];
  const wx = s * b.m[0], wy = b.m[1];
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (P.mangaCorta) {
    // antebrazo descubierto: piel del codo a la muñeca y manga corta hasta media distancia del codo
    const qx = sx + (ex - sx) * 0.58, qy = sy + (ey - sy) * 0.58;
    ctx.strokeStyle = P.pielS; ctx.lineWidth = 40;
    ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.strokeStyle = P.piel; ctx.lineWidth = 32;
    ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(ex - s * 7, ey); ctx.lineTo(wx - s * 7, wy); ctx.stroke();
    const L = Math.hypot(qx - sx, qy - sy) || 1;
    const dx = (qx - sx) / L, dy = (qy - sy) / L, nx = -dy, ny = dx;
    const manga = (r0, r1, color) => {     // cuerpo de la manga y hombro redondo (rellenos aparte: sin huecos)
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(sx + nx * r0, sy + ny * r0);
      ctx.lineTo(qx + nx * r1, qy + ny * r1);
      ctx.lineTo(qx - nx * r1, qy - ny * r1);
      ctx.lineTo(sx - nx * r0, sy - ny * r0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy, r0, 0, TAU); ctx.fill();
    };
    manga(33, 30, P.sacoS);
    manga(28, 25, P.saco);
    // basta (dobladillo) y brillo
    ctx.strokeStyle = P.sacoS; ctx.lineWidth = 5; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(qx + nx * 27 - dx * 7, qy + ny * 27 - dy * 7); ctx.lineTo(qx - nx * 27 - dx * 7, qy - ny * 27 - dy * 7); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(sx - s * 10, sy + 4); ctx.lineTo(qx - s * 10 - dx * 12, qy - dy * 12); ctx.stroke();
    const ang = Math.atan2(wy - ey, wx - ex) - Math.PI / 2;
    ctx.translate(wx, wy);
    mano(ctx, P, b.mano || 'puno', ang + (b.rm || 0) * s);
    ctx.restore();
    return;
  }
  // manga: contorno oscuro, color y brillo
  ctx.strokeStyle = P.sacoS; ctx.lineWidth = 56;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
  ctx.strokeStyle = P.saco; ctx.lineWidth = 46;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(sx - s * 10, sy + 4); ctx.lineTo(ex - s * 10, ey); ctx.stroke();
  // puño de la camisa y mano
  const ang = Math.atan2(wy - ey, wx - ex) - Math.PI / 2;
  ctx.translate(wx, wy);
  ctx.save();
  ctx.rotate(ang);
  ctx.fillStyle = P.camisa;
  R(ctx, -24, -8, 48, 16, 7); ctx.fill();
  ctx.restore();
  mano(ctx, P, b.mano || 'puno', ang + (b.rm || 0) * s);
  ctx.restore();
}

// ------------------------------------------------------------------ busto completo
export function persona(ctx, P, pose = {}, { x = 0, y = 0, s = 1, partes = 'todo', recorteY = null, alpha = 1, voltear = false, vista = 'frente' } = {}) {
  if (alpha <= 0.01) return;
  const tor = pose.torso || {};
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x + (tor.dx || 0) * s, y + (tor.dy || 0) * s);
  ctx.scale(voltear ? -s : s, s);
  ctx.rotate(tor.inc || 0);
  if (vista === 'espalda') { espalda(ctx, P, pose); ctx.restore(); return; }
  const bI = pose.brazoI, bD = pose.brazoD;
  if (partes !== 'brazos') {
    ctx.save();
    if (recorteY != null) { ctx.beginPath(); ctx.rect(-400, -400, 800, 400 + (recorteY - y) / s); ctx.clip(); }
    torso(ctx, P);
    ctx.restore();
    if (bI && (bI.capa || 'atras') === 'atras') brazo(ctx, P, -1, bI);
    if (bD && (bD.capa || 'atras') === 'atras') brazo(ctx, P, 1, bD);
    cabeza(ctx, P, pose);
    if (bI && bI.capa === 'delante') brazo(ctx, P, -1, bI);
    if (bD && bD.capa === 'delante') brazo(ctx, P, 1, bD);
  }
  if (partes !== 'cuerpo') {
    if (bI && bI.capa === 'sobre') brazo(ctx, P, -1, bI);
    if (bD && bD.capa === 'sobre') brazo(ctx, P, 1, bD);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ de espaldas (planos sobre el hombro)
function espalda(ctx, P, pose) {
  const k = P.hombros || 1;
  const W = 132 * k;
  const c = pose.cabeza || {};
  // brazos levantados (se ven por los costados)
  for (const [s, b] of [[-1, pose.brazoI], [1, pose.brazoD]]) if (b && b.m[1] < 40) brazo(ctx, { ...P, saco: P.sacoS }, s, { ...b, mano: b.mano === 'indice' ? 'indice' : 'puno' });
  // espalda del saco
  ctx.beginPath();
  ctx.moveTo(-30, -16);
  ctx.bezierCurveTo(-70, -6, -W + 8, 4, -W, 52);
  ctx.lineTo(-W - 12, 330); ctx.lineTo(W + 12, 330); ctx.lineTo(W, 52);
  ctx.bezierCurveTo(W - 8, 4, 70, -6, 30, -16);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, -W, 0, W, 0, [[0, P.saco], [0.6, P.sacoS], [1, P.sacoS]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, 330); ctx.stroke();
  // luz de contorno (separa la silueta del fondo oscuro)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(120,170,255,0.30)'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-W - 10, 300); ctx.lineTo(-W, 52); ctx.bezierCurveTo(-W + 8, 4, -70, -6, -30, -16);
  ctx.moveTo(30, -16); ctx.bezierCurveTo(70, -6, W - 8, 4, W, 52); ctx.lineTo(W + 10, 300);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-W + 14, 60); ctx.bezierCurveTo(-W + 30, 20, -60, 4, -30, -4); ctx.stroke();
  // cuello del saco y de la camisa
  ctx.fillStyle = P.camisa;
  rr0(ctx, -30, -30, 60, 22, 8); ctx.fill();
  ctx.fillStyle = P.sacoS;
  ctx.beginPath(); ctx.moveTo(-36, -12); ctx.quadraticCurveTo(0, -2, 36, -12); ctx.lineTo(40, 6); ctx.quadraticCurveTo(0, 16, -40, 6); ctx.closePath(); ctx.fill();
  // cabeza de espaldas
  ctx.save();
  ctx.translate(0, c.dy || 0);
  ctx.translate(0, -52); ctx.rotate(c.inc || 0); ctx.translate(0, 52);
  ctx.fillStyle = lin(ctx, -24, 0, 24, 0, [[0, P.piel], [1, P.pielS]]);
  ctx.beginPath(); ctx.moveTo(-22, -74); ctx.lineTo(22, -74); ctx.lineTo(24, -22); ctx.lineTo(-24, -22); ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.fillStyle = P.pielS;
    ctx.beginPath(); ctx.ellipse(s * 55 - (c.giro || 0) * 6, -116, 9, 15, 0, 0, TAU); ctx.fill();
  }
  if (P.pelo === 'calvo' || P.pelo === 'melena') espaldaPelo(ctx, P);
  else {
    ctx.fillStyle = lin(ctx, -60, -200, 60, -80, [[0, P.peloL], [0.5, P.peloC], [1, P.peloC]]);
    ctx.beginPath();
    ctx.moveTo(-57, -112);
    ctx.bezierCurveTo(-64, -172, -36, -206, 2, -206);
    ctx.bezierCurveTo(40, -206, 66, -172, 57, -112);
    ctx.bezierCurveTo(54, -86, 36, -72, 18, -70);
    ctx.quadraticCurveTo(0, -66, -18, -70);
    ctx.bezierCurveTo(-36, -72, -54, -86, -57, -112);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,185,255,0.28)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-57, -112); ctx.bezierCurveTo(-64, -172, -36, -206, 2, -206); ctx.bezierCurveTo(40, -206, 66, -172, 57, -112); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [a, b2] of [[-24, -186], [0, -194], [22, -186]]) { ctx.beginPath(); ctx.moveTo(a, b2); ctx.quadraticCurveTo(a + 6, b2 + 40, a - 4, b2 + 80); ctx.stroke(); }
    if (P.pelo === 'coleta' || P.pelo === 'rizado') espaldaPelo(ctx, P);
  }
  const sd = clamp(pose.sudor || 0);
  if (sd > 0.01) {
    ctx.globalAlpha *= sd;
    ctx.translate(62, -140);
    ctx.fillStyle = 'rgba(170,215,255,0.95)';
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 2, 0, 8); ctx.quadraticCurveTo(-9, 2, 0, -12); ctx.fill();
  }
  ctx.restore();
}
/** Peinados nuevos vistos de espaldas: coleta que cae por la espalda, rizos, melena y calvicie con canas. */
function espaldaPelo(ctx, P) {
  const c = P.peloC, l = P.peloL;
  ctx.save();
  if (P.pelo === 'coleta') {
    // liga dorada y coleta que cae por el centro de la espalda
    ctx.fillStyle = lin(ctx, -20, -200, 20, -30, [[0, l], [0.4, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-14, -196);
    ctx.bezierCurveTo(-30, -160, -26, -100, -8, -36);
    ctx.quadraticCurveTo(2, -24, 10, -36);
    ctx.bezierCurveTo(28, -100, 30, -160, 14, -196);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -180); ctx.bezierCurveTo(-14, -140, -10, -90, 0, -46); ctx.stroke();
    ctx.fillStyle = '#D9A944';
    R(ctx, -17, -204, 34, 13, 6); ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,185,255,0.22)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-14, -190); ctx.bezierCurveTo(-30, -160, -26, -100, -8, -36); ctx.stroke();
    ctx.restore();
  } else if (P.pelo === 'rizado') {
    ctx.fillStyle = c;
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.02 + (i / 12) * 0.96);
      ctx.beginPath(); ctx.arc(Math.cos(a) * 58, -146 + Math.sin(a) * 62, 18 + (i % 3) * 2.5, 0, TAU); ctx.fill();
    }
    for (const [x, y, r] of [[-30, -170, 20], [6, -178, 22], [34, -160, 19], [-12, -134, 19], [22, -120, 17], [-36, -112, 16]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,185,255,0.24)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -146, 80, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.restore();
  } else if (P.pelo === 'melena') {
    ctx.fillStyle = lin(ctx, -70, -214, 70, -40, [[0, l], [0.5, c], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-62, -150);
    ctx.bezierCurveTo(-66, -196, -36, -214, 2, -214);
    ctx.bezierCurveTo(40, -214, 70, -196, 62, -150);
    ctx.bezierCurveTo(68, -112, 72, -74, 74, -50);
    ctx.quadraticCurveTo(38, -38, 0, -44);
    ctx.quadraticCurveTo(-38, -38, -74, -50);
    ctx.bezierCurveTo(-72, -74, -68, -112, -62, -150);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [a, b2] of [[-34, -196], [0, -204], [32, -196]]) { ctx.beginPath(); ctx.moveTo(a, b2); ctx.quadraticCurveTo(a + 8, b2 + 70, a - 4, b2 + 150); ctx.stroke(); }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,185,255,0.26)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-74, -52); ctx.bezierCurveTo(-70, -110, -70, -196, 2, -214); ctx.bezierCurveTo(70, -196, 70, -110, 74, -52); ctx.stroke();
    ctx.restore();
  } else if (P.pelo === 'calvo') {
    // cráneo (piel) con brillo y la herradura de canas
    ctx.fillStyle = lin(ctx, -60, -200, 60, -80, [[0, P.pielL], [0.5, P.piel], [1, P.pielS]]);
    ctx.beginPath();
    ctx.moveTo(-56, -112);
    ctx.bezierCurveTo(-62, -170, -34, -202, 2, -202);
    ctx.bezierCurveTo(38, -202, 64, -170, 56, -112);
    ctx.bezierCurveTo(52, -86, 34, -72, 18, -70);
    ctx.quadraticCurveTo(0, -66, -18, -70);
    ctx.bezierCurveTo(-34, -72, -52, -86, -56, -112);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.ellipse(-14, -178, 22, 10, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = lin(ctx, -60, -140, 60, -70, [[0, l], [1, c]]);
    ctx.beginPath();
    ctx.moveTo(-57, -126);
    ctx.bezierCurveTo(-40, -112, 40, -112, 57, -126);
    ctx.bezierCurveTo(56, -96, 40, -74, 18, -70);
    ctx.quadraticCurveTo(0, -66, -18, -70);
    ctx.bezierCurveTo(-40, -74, -56, -96, -57, -126);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(140,185,255,0.26)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-56, -112); ctx.bezierCurveTo(-62, -170, -34, -202, 2, -202); ctx.bezierCurveTo(38, -202, 64, -170, 56, -112); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function rr0(ctx, x, y, w, h, r) { R(ctx, x, y, w, h, r); }

// ------------------------------------------------------------------ actores (poses con claves + vida propia)
const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
function fusionar(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && !('c' in v) && a?.[k] && typeof a[k] === 'object') out[k] = { ...a[k], ...v };
    else out[k] = v;
  }
  return out;
}
const env = (t, a, b, d = 0.25) => clamp(Math.min((t - a) / d, (b - t) / d));

/**
 * Personaje con poses por claves y «vida»: respira, se balancea, parpadea, y puede asentir, negar, escribir, aplaudir
 * o hablar (boca) en intervalos.
 *   claves: [[t, poseParcial, d = 0.35]] (los brazos se reemplazan enteros; cabeza, ojos y cejas se fusionan)
 *   asiente / niega / escribe / aplaude / habla: [[a, b], …]
 */
export function actor(P, { base = {}, claves = [], semilla = 0, asiente = [], niega = [], escribe = [], aplaude = [], habla = [], brazoEscribe = 'brazoD' } = {}) {
  const cl = [...claves].sort((a, b) => a[0] - b[0]);
  const seq = [base];
  for (const c of cl) seq.push(fusionar(seq[seq.length - 1], c[1]));
  function pose(t) {
    let i = -1;
    while (i + 1 < cl.length && cl[i + 1][0] <= t) i++;
    let p = i < 0 ? seq[0] : mezclarPose(seq[i], seq[i + 1], eio((t - cl[i][0]) / (cl[i][2] ?? 0.35)));
    p = JSON.parse(JSON.stringify(p));
    p.cabeza = { inc: 0, giro: 0, dy: 0, ...(p.cabeza || {}) };
    p.torso = { inc: 0, dx: 0, dy: 0, ...(p.torso || {}) };
    p.ojos = { cierre: 0, mira: [0, 0], ...(p.ojos || {}) };
    // vida propia
    p.torso.dy += Math.sin(t * 1.7 + semilla) * 1.6;
    p.cabeza.inc += Math.sin(t * 0.8 + semilla * 1.3) * 0.022;
    p.cabeza.giro += Math.sin(t * 0.5 + semilla * 2.1) * 0.05;
    p.ojos.cierre = Math.max(p.ojos.cierre || 0, parpadeo(t, semilla));
    for (const [a, b] of asiente) { const k = env(t, a, b); if (k > 0) { p.cabeza.inc += 0.1 * Math.sin((t - a) * TAU * 2.1) * k; p.cabeza.dy += 3 * Math.abs(Math.sin((t - a) * TAU * 2.1)) * k; } }
    for (const [a, b] of niega) { const k = env(t, a, b); if (k > 0) p.cabeza.giro += 0.32 * Math.sin((t - a) * TAU * 2.4) * k; }
    for (const [a, b] of escribe) {
      const k = env(t, a, b, 0.3);
      if (k > 0) {
        p[brazoEscribe] = mezclarPose(p[brazoEscribe] || BRAZOS.mesa(), BRAZOS.mesaPluma(t * 9), k);
        p.cabeza.inc += 0.1 * k;
        p.cabeza.dy += 6 * k;
        p.ojos.mira = [lerp(p.ojos.mira[0], 0.1, k), lerp(p.ojos.mira[1], 0.9, k)];
      }
    }
    for (const [a, b] of aplaude) {
      const k = env(t, a, b, 0.2);
      if (k > 0) {
        const q = Math.abs(Math.sin((t - a) * Math.PI * 3.4));
        p.brazoI = mezclarPose(p.brazoI || BRAZOS.baja(), BRAZOS.aplaude(q), k);
        p.brazoD = mezclarPose(p.brazoD || BRAZOS.baja(), BRAZOS.aplaude(q), k);
      }
    }
    for (const [a, b] of habla) {
      const k = env(t, a, b, 0.12);
      if (k > 0) {
        const v = 0.5 + 0.5 * Math.sin((t - a) * 23) * Math.sin((t - a) * 7.3 + 1);
        p.habla = Math.max(p.habla || 0, v * k);
      }
    }
    return p;
  }
  return { P, pose };
}

// ------------------------------------------------------------------ poses
/** Parpadeo natural: cerrado ~0,12 s cada 3–5 s (desfasado por personaje). */
export function parpadeo(t, semilla = 0) {
  const per = 3.4 + (semilla % 3) * 0.7;
  const u = ((t + semilla * 1.37) % per) / per;
  const d = 0.12 / per;
  return u < d ? Math.sin((u / d) * Math.PI) : 0;
}

/** Mezcla dos poses (números y arreglos; las cadenas cambian a mitad de camino). */
export function mezclarPose(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const out = {};
  for (const key of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    const va = a?.[key], vb = b?.[key];
    if (va == null) out[key] = vb;
    else if (vb == null) out[key] = va;
    else if (typeof va === 'number' && typeof vb === 'number') out[key] = lerp(va, vb, k);
    else if (Array.isArray(va) && Array.isArray(vb)) out[key] = va.map((v, i) => lerp(v, vb[i] ?? v, k));
    else if (typeof va === 'object' && typeof vb === 'object') out[key] = mezclarPose(va, vb, k);
    else out[key] = k < 0.5 ? va : vb;
  }
  return out;
}

// Brazos típicos (codo c y muñeca m para el brazo derecho de la pantalla; el izquierdo se refleja).
// Mesa del jurado: el borde de la mesa queda a ~y 230 del cuello.
export const BRAZOS = {
  mesa: () => ({ c: [176, 232], m: [64, 262], mano: 'puno', capa: 'sobre' }),
  mesaPluma: (k = 0) => ({ c: [172, 226], m: [58 + 10 * Math.sin(k), 254 + 3 * Math.cos(k * 1.3)], mano: 'pluma', capa: 'sobre' }),
  papel: () => ({ c: [168, 222], m: [70, 238], mano: 'papel', capa: 'sobre' }),
  levanta: () => ({ c: [212, 12], m: [196, -150], mano: 'abierta', capa: 'atras' }),
  indiceArriba: () => ({ c: [176, 168], m: [128, -6], mano: 'indice', capa: 'delante' }),
  barbilla: () => ({ c: [140, 196], m: [30, -42], mano: 'puno', capa: 'delante' }),
  lentes: () => ({ c: [150, 140], m: [50, -96], mano: 'abierta', capa: 'delante', rm: -0.4 }),
  frente: () => ({ c: [170, 170], m: [92, 118], mano: 'frente', capa: 'delante' }),
  senalaLado: () => ({ c: [238, 6], m: [380, -64], mano: 'indice', capa: 'atras' }),
  palma: () => ({ c: [214, 166], m: [214, 34], mano: 'abierta', capa: 'atras', rm: 0.25 }),
  pecho: () => ({ c: [160, 190], m: [44, 96], mano: 'abierta', capa: 'delante', rm: -0.3 }),
  pulgar: () => ({ c: [176, 192], m: [120, 62], mano: 'pulgar', capa: 'delante' }),
  aplaude: (k = 0) => ({ c: [158, 196], m: [20 + 34 * k, 70], mano: 'aplauso', capa: 'delante', rm: 0.15 }),
  cruzado: () => ({ c: [170, 214], m: [-64, 170], mano: 'puno', capa: 'delante' }),
  baja: () => ({ c: [150, 210], m: [158, 360], mano: 'puno', capa: 'atras' }),
  atril: () => ({ c: [178, 224], m: [86, 262], mano: 'abierta', capa: 'sobre', rm: -1.2 }),
  senalaArriba: () => ({ c: [204, -14], m: [300, -184], mano: 'indice', capa: 'atras' }),
  teclea: (k = 0) => ({ c: [170, 236], m: [232 + 7 * Math.sin(k), 262 + 3 * Math.cos(k * 1.7)], mano: 'puno', capa: 'sobre' }),
  celebra: () => ({ c: [196, -26], m: [170, -196], mano: 'puno', capa: 'atras' }),
};
