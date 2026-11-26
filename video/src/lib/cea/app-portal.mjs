// Piezas comunes de los videos de la App del Portal (instalar la APK y notificaciones), verticales 9:16:
//  · capasAndroid(): decide qué pantalla de Android (android.mjs) se dibuja en el celular en cada momento, encima o en
//    lugar de la captura real que lleva el motor de tutorial.mjs, con fundidos de entrada y salida;
//  · tarjetaQR(): el QR grande que entra en escena y «aterriza» en el visor de la cámara del celular;
//  · cierreApp(): cierre con el logo, el QR de descarga (o el enlace que GROUP CEA envía) y el WhatsApp.
import { clamp, E, lerp, prog, rgba, spring, TAU } from '../core.mjs';
import { rr } from '../draw.mjs';
import { LOGO, drawLogo } from './brand.mjs';
import { PT, oro, txt, txtW } from './portal.mjs';
import { WHATSAPP } from './cierre.mjs';
import { codigoQR } from './android.mjs';

/**
 * Gancho `pantalla` del motor. segs: [{ t0, t1, dibujo(ctx, G, t), opaco = true, estado = null, entra = 0.22, sale = 0.22 }]
 * (en orden: los últimos se dibujan encima). Un segmento opaco ya entrado reemplaza la captura; mientras entra o sale,
 * la captura se ve debajo (fundido).
 */
export function capasAndroid(segs) {
  return (est, t) => {
    const vivos = [];
    let opaco = false, estado = null;
    for (const s of segs) {
      if (t < s.t0 || t >= s.t1) continue;
      const ent = s.entra ?? 0.22, sal = s.sale ?? 0.22;
      const a = Math.min(ent > 0 ? clamp((t - s.t0) / ent) : 1, sal > 0 ? 1 - clamp((t - (s.t1 - sal)) / sal) : 1);
      if (a <= 0.001) continue;
      vivos.push([s, a]);
      if ((s.opaco ?? true) && a >= 0.999) opaco = true;
      if (s.estado && a > 0.5) estado = s.estado;
    }
    if (!vivos.length) return;
    est.soloDibujo = opaco;
    if (estado) est.estado = estado;
    est.dibujo = (ctx, G) => {
      for (const [s, a] of vivos) {
        ctx.save();
        ctx.globalAlpha *= a;
        s.dibujo(ctx, G, t);
        ctx.restore();
      }
    };
  };
}

/**
 * Tarjeta blanca con el QR de descarga. k: entrada (resorte); vuelo 0..1: viaja de (x, y, lado) al visor del celular
 * (destino { x, y, lado } en px de lienzo) y se desvanece al llegar.
 */
export function tarjetaQR(ctx, t, { k, vuelo = 0, x = 540, y = 880, lado = 520, destino, titulo = 'Escanéalo con tu cámara', nota = 'Solo celulares Android' }) {
  if (k <= 0.001) return;
  const v = E.inOutCubic(clamp(vuelo));
  const W0 = lado + 80, H0 = lado + 190;
  const cx = lerp(x, destino.x, v), cy = lerp(y + 25, destino.y, v);
  const s = lerp(1, destino.lado / lado, v);
  const marco = 1 - clamp(v * 1.6);          // el cartón se esfuma antes de llegar: solo aterriza el código
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.5) * (1 - clamp((v - 0.8) / 0.2));
  ctx.translate(cx, cy);
  ctx.scale(lerp(0.75, 1, k) * s, lerp(0.75, 1, k) * s);
  ctx.rotate((1 - k) * -0.06 + Math.sin(t * 1.4) * 0.006 * (1 - v));
  if (marco > 0.001) {
    ctx.save();
    ctx.globalAlpha *= marco;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 18;
    rr(ctx, -W0 / 2, -H0 / 2 - 25, W0, H0, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= marco;
    rr(ctx, -W0 / 2, -H0 / 2 - 25, W0, H0, 40);
    ctx.clip();
    ctx.fillStyle = oro(ctx, -W0 / 2, 0, W0 / 2, 0);
    ctx.fillRect(-W0 / 2, -H0 / 2 - 25, W0, 12);
    ctx.restore();
    txt(ctx, titulo, 0, -lado / 2 - 52, { size: 38, font: 'M800', color: rgba(PT.tinta, marco) });
    txt(ctx, nota, 0, lado / 2 + 68, { size: 27, font: 'M700', color: rgba(PT.gris, marco) });
  }
  codigoQR(ctx, 0, 0, lado, { radio: 0.03 });
  ctx.restore();
}

/** Cierre de «Instala la app»: logo, «APP DEL PORTAL», el QR de descarga, el enlace que se envía y el WhatsApp. */
export function cierreApp(ctx, t, L, { tIn, lema, tLema }) {
  const k = spring(t - tIn, 2.6, 0.6);
  if (k <= 0.001) return;
  const P = { x: 540, y: 850, w: 940, h: 1150 };
  const top = P.y - P.h / 2;
  ctx.save();
  ctx.translate(P.x, P.y);
  ctx.scale(lerp(0.88, 1, k), lerp(0.88, 1, k));
  ctx.translate(-P.x, -P.y);
  ctx.globalAlpha *= clamp(k * 2.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  rr(ctx, P.x - P.w / 2, top, P.w, P.h, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, P.x - P.w / 2, top, P.w, P.h, 40);
  ctx.clip();
  ctx.fillStyle = oro(ctx, P.x - P.w / 2, 0, P.x + P.w / 2, 0);
  ctx.fillRect(P.x - P.w / 2, top, P.w, 14);
  ctx.restore();
  const lk = E.outBack(clamp((t - tIn - 0.12) / 0.5));
  drawLogo(ctx, LOGO.full, P.x, top + 150, 320, { alpha: clamp(lk * 2), scale: lerp(0.7, 1, lk) });
  const ak = clamp((t - tIn - 0.35) / 0.35);
  txt(ctx, 'APP DEL PORTAL', P.x, top + 318, { size: 28, font: 'M800', color: rgba(PT.azul, ak), ls: 6 });
  ctx.fillStyle = rgba(PT.dorado, ak);
  ctx.fillRect(P.x - 60, top + 338, 120, 5);
  // QR de descarga
  const qk = E.outBack(clamp((t - tIn - 0.45) / 0.5));
  if (qk > 0.001) {
    ctx.save();
    ctx.translate(P.x, top + 600);
    ctx.scale(qk, qk);
    ctx.save();
    ctx.shadowColor = 'rgba(8,33,58,0.25)';
    ctx.shadowBlur = 24;
    rr(ctx, -232, -232, 464, 464, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = oro(ctx, -232, 0, 232, 0);
    rr(ctx, -232, -232, 464, 464, 26);
    ctx.stroke();
    codigoQR(ctx, 0, 0, 430, { radio: 0.03 });
    ctx.restore();
  }
  const bk = clamp((t - tIn - 0.75) / 0.35);
  txt(ctx, 'Escanéalo con tu celular Android', P.x, top + 890, { size: 38, font: 'M900', color: rgba(PT.tinta, bk) });
  // «o abre el enlace que te enviamos»
  const ek = clamp((t - tIn - 0.95) / 0.35);
  if (ek > 0) {
    const texto = 'o abre el enlace que te enviamos';
    const w = txtW(ctx, texto, 32, 'M700') + 96;
    ctx.save();
    ctx.globalAlpha *= ek;
    rr(ctx, P.x - w / 2, top + 920, w, 64, 32);
    ctx.fillStyle = '#EEF3FB';
    ctx.fill();
    ctx.strokeStyle = PT.azul;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    const ix = P.x - w / 2 + 40, iy = top + 952;
    ctx.beginPath(); ctx.arc(ix - 5, iy, 9, 0.6, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(ix + 7, iy, 9, 3.7, 8.7); ctx.stroke();
    txt(ctx, texto, ix + 26, iy + 11, { size: 32, font: 'M700', color: PT.azul, align: 'left' });
    ctx.restore();
  }
  // ayuda por WhatsApp
  const wk = clamp((t - tIn - 1.2) / 0.35);
  if (wk > 0) {
    ctx.save();
    ctx.globalAlpha *= wk;
    const y = top + 1062;
    ctx.beginPath(); ctx.arc(P.x - 236, y - 10, 24, 0, TAU);
    ctx.fillStyle = '#25A35A';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, P.x - 249, y - 22, 26, 19, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(P.x - 243, y - 5); ctx.lineTo(P.x - 249, y + 4); ctx.lineTo(P.x - 236, y - 4); ctx.fill();
    txt(ctx, '¿Dudas? WhatsApp', P.x - 198, y, { size: 30, font: 'M700', color: PT.gris, align: 'left' });
    txt(ctx, WHATSAPP, P.x - 198 + txtW(ctx, '¿Dudas? WhatsApp ', 30, 'M700'), y, { size: 30, font: 'M900', color: PT.tinta, align: 'left', ls: 1 });
    ctx.restore();
  }
  ctx.restore();
  if (lema && tLema != null) {
    const lk2 = E.outCubic(prog(t, tLema, 0.5));
    if (lk2 > 0) txt(ctx, lema, P.x, P.y + P.h / 2 + 90 + (1 - lk2) * 16, { size: 48, font: 'M900', color: rgba(PT.doradoSuave, lk2) });
  }
}
