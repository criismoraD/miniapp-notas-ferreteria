// Puente Node ↔ motor 3D (three.js en Chromium sin pantalla, WebGL2 por software con SwiftShader).
//
// Sirve la carpeta video/ en 127.0.0.1 (puerto libre), abre src/tres/pagina.html con puppeteer-core y el Chromium de
// @sparticuz/chromium (trae sus propias bibliotecas, no hace falta instalar nada en el sistema) y pide cada fotograma
// como JPEG. El fotograma 3D se compone luego en Node (subtítulos, tarjetas y cierre en 2D con @napi-rs/canvas).
//
// Mientras Node compone y codifica el fotograma n, el navegador ya está dibujando el n + 1 (pedido anticipado).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { loadImage } from '@napi-rs/canvas';
import { VIDEO } from './assets.mjs';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function servir() {
  return new Promise((res) => {
    const srv = http.createServer((req, resp) => {
      const p = path.join(VIDEO, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(VIDEO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { resp.writeHead(404); return resp.end(); }
      resp.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(p).pipe(resp);
    });
    srv.listen(0, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

async function lanzar() {
  const { default: puppeteer } = await import('puppeteer-core');
  if (process.env.CHROME) return puppeteer.launch({ executablePath: process.env.CHROME, headless: 'shell', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // @sparticuz/chromium solo prepara sus bibliotecas (libnss, libnspr…) si cree estar en AWS Lambda
  process.env.AWS_LAMBDA_JS_RUNTIME ??= 'nodejs22.x';
  const { default: chromium } = await import('@sparticuz/chromium');
  const exe = await chromium.executablePath();
  return puppeteer.launch({ executablePath: exe, args: chromium.args, headless: 'shell', protocolTimeout: 600000 });
}

/**
 * Abre el motor. plan: datos serializables que recibe la página (W, H, modulo, sw, seg, buho…; pagina: 'pagina.html'
 * (escena 3D completa, por defecto) o 'capas.html' (capa transparente con el búho y unas pocas piezas 3D)).
 * Devuelve { cuadro(t, estado, siguiente?) → Promise<{ img (Image de @napi-rs/canvas), vel: [vx, vy] }
 *   | { capas: [{ id, rect, img }] }>, cerrar() }.
 */
export async function abrirMotor3D(plan) {
  const { srv, port } = await servir();
  const browser = await lanzar();
  const page = await browser.newPage();
  await page.setViewport({ width: Math.round(plan.W / 4), height: Math.round(plan.H / 4) });
  const errores = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') console.log('  [3D]', m.text()); });
  page.on('pageerror', (e) => { errores.push(e.message); console.log('  [3D error]', e.message); });
  await page.goto(`http://127.0.0.1:${port}/src/tres/${plan.pagina || 'pagina.html'}`);
  await page.waitForFunction('window.listo === true', { timeout: 120000 }).catch((e) => {
    throw new Error(`La página 3D no cargó: ${errores.join(' · ') || e.message}`);
  });
  await page.evaluate((p) => window.iniciar(p), plan);

  let pendiente = null;   // { clave, promesa }
  const clave = (t) => t.toFixed(5);
  const pedir = (t, estado) => page.evaluate((o) => window.cuadro(o), { t, ...estado });
  async function cuadro(t, estado, siguiente = null) {
    let r;
    if (pendiente && pendiente.clave === clave(t)) r = await pendiente.promesa;
    else { if (pendiente) await pendiente.promesa.catch(() => {}); r = await pedir(t, estado); }
    pendiente = siguiente ? { clave: clave(siguiente.t), promesa: pedir(siguiente.t, siguiente.estado) } : null;
    const decodificar = (u) => loadImage(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
    // modo «capas» (src/tres/capas.js): varias imágenes con alfa, cada una con su rectángulo
    if (r.capas) {
      const capas = await Promise.all(r.capas.map(async (c) => ({ id: c.id, rect: c.rect, img: await decodificar(c.img) })));
      return { capas, perf: r.perf };
    }
    return { img: await decodificar(r.img), vel: r.vel, perf: r.perf };
  }
  async function cerrar() {
    if (pendiente) await pendiente.promesa.catch(() => {});
    await browser.close().catch(() => {});
    srv.close();
  }
  return { cuadro, cerrar, page };
}
