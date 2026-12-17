// «EL JURADO PREGUNTA – NIVEL 3» · banco de pruebas de las aperturas (src/lib/cea/jurado3/aperturas.mjs): dibuja una
// apertura sola, sobre un fondo de sala oscuro, en varios instantes (PNG a media escala), sin necesitar audio.
// Uso: node tools/banco_aperturas.mjs <estilo> <t1> <tVoz1> <t,t,…> '<json de ficha.intro>' <prefijo de salida>
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import * as brand from '../src/lib/cea/brand.mjs';
import { registerFonts } from '../src/lib/assets.mjs';
import { apertura } from '../src/lib/cea/jurado3/aperturas.mjs';
registerFonts();
for (const k of Object.keys(brand)) if (/fuentes|fonts/i.test(k) && typeof brand[k] === 'function') brand[k]();
const [estilo, t1, tVoz1, ts, json, pre] = process.argv.slice(2);
const intro = JSON.parse(json);
for (const t of ts.split(',').map(Number)) {
  const cv = createCanvas(1080, 1920);
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#16335E'); g.addColorStop(1, '#0A1A33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(200,155,60,0.35)'; ctx.fillRect(0, 1270, 1080, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(540, 820, 150, 0, Math.PI * 2); ctx.fill();
  apertura(ctx, t, { ...intro, estilo, t1: +t1, tGolpe: 0.14, tVoz1: +tVoz1 });
  const sm = createCanvas(540, 960);
  sm.getContext('2d').drawImage(cv, 0, 0, 540, 960);
  fs.writeFileSync(`${pre}_${t.toFixed(2)}.png`, sm.toBuffer('image/png'));
}
console.log('ok', estilo);
