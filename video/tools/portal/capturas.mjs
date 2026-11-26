// Captura las pantallas REALES del Portal del Cliente (frontend de VIDEO_portal) con Chromium sin interfaz.
//
// Requisitos (una vez, fuera del repo):
//   mkdir -p ~/.cache/navegador && cd ~/.cache/navegador && npm init -y && npm i @sparticuz/chromium puppeteer-core @fontsource/tinos
// Antes de capturar (dos terminales):
//   node tools/portal/api_simulada.mjs                                     (API de ejemplo en :8000)
//   cd ../VIDEO_portal && npm install && VITE_API_BASE_URL=http://127.0.0.1:8000 npx vite --host 127.0.0.1
// Uso:
//   node tools/portal/capturas.mjs [nombre…|prefijo*]  → assets/portal/<nombre>.jpg (OUT_DIR=… para otra carpeta)
//
// Las pantallas «tut_*» (tutoriales) entran con el token «tut-tesista» o «tut-asesor» de la API simulada, se ven con
// la hora de Lima y escriben, pulsan y abren menús como lo haría la persona (pasos de cada pantalla).
// Las «tut_n_*» (app Android y notificaciones, portal V0.28) están en pantallas_app.mjs.
//
// Las fuentes del portal (Lato y Montserrat, de Google Fonts) y el isotipo remoto se sirven desde archivos locales
// (@fontsource y assets/cea), porque el entorno no tiene salida a esas webs. El portal no se modifica.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEO = path.resolve(HERE, '../..');
const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(VIDEO, 'assets', 'portal');
const NAV = process.env.NAVEGADOR_DIR || path.join(process.env.HOME, '.cache', 'navegador');
const BASE = process.env.PORTAL_URL || 'http://127.0.0.1:5174';
const req = createRequire(path.join(NAV, 'package.json'));
const chromium = (await import(pathToFileURL(req.resolve('@sparticuz/chromium')).href)).default;
const puppeteer = (await import(pathToFileURL(req.resolve('puppeteer-core')).href)).default;

// ------------------------------------------------------------ bibliotecas de Chromium (Amazon Linux 2023)
const SPZ = '/tmp/spz';
function prepararBibliotecas() {
  const bin = path.join(NAV, 'node_modules', '@sparticuz', 'chromium', 'bin');
  for (const n of ['al2023', 'swiftshader', 'fonts']) {
    const dst = path.join(SPZ, n);
    if (fs.existsSync(dst)) continue;
    fs.mkdirSync(dst, { recursive: true });
    const tar = path.join(SPZ, `${n}.tar`);
    fs.writeFileSync(tar, zlib.brotliDecompressSync(fs.readFileSync(path.join(bin, `${n}.tar.br`))));
    execFileSync('tar', ['-xf', tar, '-C', dst]);
  }
  return `${SPZ}/al2023/lib:${SPZ}/swiftshader`;
}

// ------------------------------------------------------------ fuentes y logo locales
const FS = (pkg, f) => path.join(VIDEO, 'node_modules', '@fontsource', pkg, 'files', f);
const FUENTES = {
  'lato-400': FS('lato', 'lato-latin-400-normal.woff2'),
  'lato-700': FS('lato', 'lato-latin-700-normal.woff2'),
  'lato-900': FS('lato', 'lato-latin-900-normal.woff2'),
  'montserrat-500': FS('montserrat', 'montserrat-latin-500-normal.woff2'),
  'montserrat-600': FS('montserrat', 'montserrat-latin-600-normal.woff2'),
  'montserrat-700': FS('montserrat', 'montserrat-latin-700-normal.woff2'),
  'montserrat-800': FS('montserrat', 'montserrat-latin-800-normal.woff2'),
  'montserrat-900': FS('montserrat', 'montserrat-latin-900-normal.woff2'),
};
// Hojas de la tesis (visor del tesista y editor del asesor): «Times New Roman» con Tinos, de métrica compatible.
const TINOS = path.join(NAV, 'node_modules', '@fontsource', 'tinos', 'files');
const CSS_TINOS = ['Times New Roman', 'Georgia'].flatMap((fam) => [[400, 'normal'], [700, 'normal'], [400, 'italic'], [700, 'italic']]
  .map(([w, st]) => `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:block;src:url(https://fuentes.local/tinos/tinos-latin-${w}-${st}.woff2) format('woff2');}`)).join('\n');
const CSS_FUENTES = Object.keys(FUENTES).map((k) => {
  const [fam, w] = k.split('-');
  const nombre = fam === 'lato' ? 'Lato' : 'Montserrat';
  return `@font-face{font-family:'${nombre}';font-style:normal;font-weight:${w};font-display:block;src:url(https://fuentes.local/${k}.woff2) format('woff2');}`;
}).join('\n');
// Emojis del portal (🎓, 📎…): Noto Color Emoji por subconjuntos, declarados también dentro de las familias Lato y
// Montserrat (solo para sus rangos Unicode y para cualquier peso) para que no salgan como cuadros.
const EMOJI_DIR = path.join(VIDEO, 'node_modules', '@fontsource', 'noto-color-emoji');
// (.woff: este Chromium carga los .woff2 de color pero no los dibuja). Se omiten los rangos ASCII/Latin-1 (dígitos,
// #, *, ©, ®), que la fuente trae para los emojis de tecla y que si no reemplazarían a los números del texto.
const CSS_EMOJI = [...fs.readFileSync(path.join(EMOJI_DIR, '400.css'), 'utf8').matchAll(/url\(\.\/files\/([^)]+)\.woff2\)[^;]*;\s*unicode-range:\s*([^;]+);/g)]
  .map(([, base, rango]) => [base, rango.split(',').map((x) => x.trim()).filter((x) => parseInt(x.replace(/^U\+/i, '').split('-')[0], 16) >= 0x2000).join(',')])
  .filter(([, rango]) => rango)
  // Chrome agrupa las caras de una familia por descriptores idénticos: los emojis se declaran con los MISMOS pesos que
  // las caras latinas (si no, quedan en otro grupo y nunca se consultan).
  .flatMap(([base, rango]) => [['Noto Color Emoji', 400], ...[400, 700, 900].map((w) => ['Lato', w]), ...[500, 600, 700, 800, 900].map((w) => ['Montserrat', w])]
    .map(([fam, w]) => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:block;src:url(https://fuentes.local/emoji/${base}.woff) format('woff');unicode-range:${rango};}`))
  .join('\n');
const ISOTIPO = path.join(VIDEO, 'assets', 'cea', 'isotipo.webp');

// ------------------------------------------------------------ pantallas
const BORRADOR = '<p>la investigacion analiza la calidad del servicio y la satisfaccion del cliente en una empresa de chiclayo para ver que factores influyen en los usuarios</p>';
const MOVIL = { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const PC = { width: 1440, height: 900, deviceScaleFactor: 2 };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function texto(page, t, timeout = 15000) {
  return page.waitForSelector(`::-p-text(${t})`, { timeout });
}
async function centrar(page, t) {
  const el = await texto(page, t);
  await el.evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await esperar(600);
  return el;
}
async function clic(page, t) {
  const el = await texto(page, t);
  await el.evaluate((n) => (n.closest('button') || n).click());
}

const PANTALLAS = [
  { nombre: 'login_pc', ruta: '/ingresar', vista: PC, auth: false, cajas: { tarjeta: { texto: 'Iniciar sesion', subir: 2 }, lema: { texto: 'Consulta el avance' } }, pasos: async (p) => { await esperar(1800); } },
  { nombre: 'login_movil', ruta: '/ingresar', vista: MOVIL, auth: false, cajas: { tarjeta: { texto: 'Iniciar sesion', subir: 2 } }, pasos: async (p) => { await esperar(1800); } },
  { nombre: 'expediente_pc', ruta: '/expediente', vista: PC, cajas: { chat: { texto: 'Chat con Asesor', cierre: 'button' }, faltan: { texto: 'Faltan ' }, avance: { texto: 'avance acumulado', subir: 2 }, ruta: { texto: 'ruta académica', subir: 2 }, asesor: { texto: 'mi asesor asignado', subir: 3 }, proyecto: { texto: 'Calidad del servicio y satisfacción del cliente en una', subir: 1 }, baul: { texto: 'Baúl de Archivos', cierre: 'button' } }, pasos: async (p) => { await texto(p, 'Porcentaje de Avance'); await esperar(1500); } },
  { nombre: 'expediente_movil', ruta: '/expediente', vista: MOVIL, completa: true, cajas: { chat: { texto: 'Chat con Asesor', cierre: 'button' }, faltan: { texto: 'Faltan ' }, avance: { texto: 'avance acumulado', subir: 2 }, ruta: { texto: 'ruta académica', subir: 2 }, asesor: { texto: 'mi asesor asignado', subir: 3 }, proyecto: { texto: 'Calidad del servicio y satisfacción del cliente en una', subir: 1 }, baul: { texto: 'Baúl de Archivos', cierre: 'button' } }, pasos: async (p) => { await texto(p, 'Porcentaje de Avance'); await esperar(1500); } },
  { nombre: 'borrador_antes_movil', ruta: '/borrador', vista: MOVIL, cajas: { mejorar: { texto: 'Mejorar con IA', cierre: 'button' }, transcribir: { texto: 'Transcribir', cierre: 'button' }, editor: { selector: '.ProseMirror' }, enviar: { texto: 'Enviar al asesor', cierre: 'button' } }, pasos: async (p) => { await centrar(p, 'Mejorar con IA'); } },
  { nombre: 'borrador_despues_movil', ruta: '/borrador', vista: MOVIL, cajas: { mejorar: { texto: 'Mejorar con IA', cierre: 'button' }, editor: { selector: '.ProseMirror' }, aviso: { texto: 'Borrador mejorado con IA' } }, pasos: async (p) => { await centrar(p, 'Mejorar con IA'); await clic(p, 'Mejorar con IA'); await texto(p, 'Borrador mejorado con IA'); await esperar(700); } },
  { nombre: 'borrador_antes_pc', ruta: '/borrador', vista: PC, cajas: { mejorar: { texto: 'Mejorar con IA', cierre: 'button' }, transcribir: { texto: 'Transcribir', cierre: 'button' }, editor: { selector: '.ProseMirror' }, enviar: { texto: 'Enviar al asesor', cierre: 'button' } }, pasos: async (p) => { await centrar(p, 'Mejorar con IA'); } },
  { nombre: 'borrador_despues_pc', ruta: '/borrador', vista: PC, cajas: { mejorar: { texto: 'Mejorar con IA', cierre: 'button' }, editor: { selector: '.ProseMirror' }, aviso: { texto: 'Borrador mejorado con IA' } }, pasos: async (p) => { await centrar(p, 'Mejorar con IA'); await clic(p, 'Mejorar con IA'); await texto(p, 'Borrador mejorado con IA'); await esperar(700); } },
  { nombre: 'mensajes_movil', ruta: '/mensajes', vista: MOVIL, cajas: { adjunto: { texto: 'Cap3_observaciones.pdf', subir: 2 }, resumen: { texto: 'Resumen con IA', cierre: 'button' }, ultimo: { texto: 'videollamada', subir: 1 }, entrada: { selector: 'textarea' } }, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(1200); } },
  { nombre: 'mensajes_pc', ruta: '/mensajes', vista: PC, cajas: { adjunto: { texto: 'Cap3_observaciones.pdf', subir: 2 }, resumen: { texto: 'Resumen con IA', cierre: 'button' }, ultimo: { texto: 'videollamada', subir: 1 }, entrada: { selector: 'textarea' }, cabecera: { texto: 'Mensajes con mi asesor', subir: 1 } }, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(1200); } },
  { nombre: 'resumen_ia_movil', ruta: '/mensajes', vista: MOVIL, cajas: { modal: { texto: 'Resumen Inteligente del Chat', cierre: '[role=dialog], .fixed > div', subir: 0 }, pasos: { texto: 'próximos pasos', subir: 1 }, ejecutivo: { texto: 'Valeria entregó', subir: 1 } }, pasos: async (p) => { await texto(p, 'videollamada'); await clic(p, 'Resumen con IA'); await texto(p, 'Valeria entregó'); await esperar(900); } },
  { nombre: 'resumen_ia_pc', ruta: '/mensajes', vista: PC, cajas: { modal: { texto: 'Resumen Inteligente del Chat', cierre: '[role=dialog], .fixed > div', subir: 0 }, pasos: { texto: 'próximos pasos', subir: 1 }, ejecutivo: { texto: 'Valeria entregó', subir: 1 } }, pasos: async (p) => { await texto(p, 'videollamada'); await clic(p, 'Resumen con IA'); await texto(p, 'Valeria entregó'); await esperar(900); } },
  { nombre: 'cursos_movil', ruta: '/cursos', vista: MOVIL, cajas: { curso: { texto: 'Metodología de la investigación científica', subir: 2 } }, pasos: async (p) => { await texto(p, 'Metodología de la investigación'); await esperar(1000); } },
  { nombre: 'cursos_pc', ruta: '/cursos', vista: PC, cajas: { curso: { texto: 'Metodología de la investigación científica', subir: 2 }, titulo: { texto: 'Cursos y Diplomados' } }, pasos: async (p) => { await texto(p, 'Metodología de la investigación'); await esperar(1000); } },
  { nombre: 'curso_detalle_pc', ruta: '/cursos', vista: PC, cajas: { progreso: { texto: '40%', subir: 1 }, modulos: { texto: 'módulo 1 -', subir: 2 } }, pasos: async (p) => { await clic(p, 'Metodología de la investigación'); await texto(p, 'Módulo 1'); await esperar(1000); } },
  { nombre: 'curso_detalle_movil', ruta: '/cursos', vista: MOVIL, cajas: { progreso: { texto: '40%', subir: 1 }, modulos: { texto: 'módulo 1 -', subir: 2 } }, pasos: async (p) => { await clic(p, 'Metodología de la investigación'); await texto(p, 'Módulo 1'); await esperar(1000); } },
];

PANTALLAS.push(...(await import('./pantallas_tutorial.mjs')).pantallasTutorial({ MOVIL, PC, esperar, texto, centrar, clic }));
PANTALLAS.push(...(await import('./pantallas_app.mjs')).pantallasApp({ esperar, texto, centrar }));

async function main() {
  const solo = process.argv.slice(2);
  if (process.env.DIAG) console.log(`CSS_EMOJI: ${CSS_EMOJI.length} car. · ${CSS_EMOJI.split('@font-face').length - 1} reglas · ${CSS_EMOJI.slice(0, 260)}`);
  fs.mkdirSync(OUT, { recursive: true });
  const ld = prepararBibliotecas();
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--font-render-hinting=none', '--lang=es-PE'],
    headless: true,
    env: { ...process.env, LD_LIBRARY_PATH: ld, FONTCONFIG_PATH: `${SPZ}/fonts` },
  });
  for (const s of PANTALLAS) {
    if (solo.length && !solo.some((x) => (x.endsWith('*') ? s.nombre.startsWith(x.slice(0, -1)) : s.nombre === x))) continue;
    const page = await browser.newPage();
    if (s.nombre.startsWith('tut_')) {
      // los tutoriales empiezan cada pantalla sin datos guardados por la anterior (p. ej. el borrador local del editor)
      const cdp = await page.createCDPSession();
      await cdp.send('Storage.clearDataForOrigin', { origin: new URL(BASE).origin, storageTypes: 'all' });
      await cdp.detach();
    }
    await page.setViewport(s.vista);
    await page.setRequestInterception(true);
    page.on('request', (r) => {
      const u = r.url();
      if (u.startsWith('https://fonts.googleapis.com/')) return r.respond({ status: 200, contentType: 'text/css', body: `${CSS_FUENTES}\n${CSS_EMOJI}${s.tinos ? `\n${CSS_TINOS}` : ''}` });
      if (u.startsWith('https://fuentes.local/tinos/')) return r.respond({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(path.join(TINOS, u.split('/').pop())), headers: { 'Access-Control-Allow-Origin': '*' } });
      if (u.startsWith('https://fuentes.local/emoji/')) {
        if (process.env.DIAG) console.log('   emoji ←', u.split('/').pop());
        return r.respond({ status: 200, contentType: 'font/woff', body: fs.readFileSync(path.join(EMOJI_DIR, 'files', u.split('/').pop())), headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      if (u.startsWith('https://fuentes.local/')) {
        const k = u.split('/').pop().replace('.woff2', '');
        return r.respond({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(FUENTES[k]), headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      if (u.includes('isotipo.png')) return r.respond({ status: 200, contentType: 'image/webp', body: fs.readFileSync(ISOTIPO) });
      if (u.startsWith(BASE) || u.startsWith('http://127.0.0.1:8000') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
      return r.abort();
    });
    if (s.zona) await page.emulateTimezone(s.zona);
    const token = s.auth === false ? null : typeof s.auth === 'string' ? s.auth : 'demo';
    await page.evaluateOnNewDocument((token, borrador) => {
      try {
        if (token) localStorage.setItem('cea_portal_token', token); else localStorage.removeItem('cea_portal_token');
        localStorage.setItem('cea-portal-borrador-avance', borrador);   // cada carga empieza con el borrador sin pulir
      } catch { /* sin almacenamiento */ }
    }, token, BORRADOR);
    // inyectar: guion que corre antes que el portal (p. ej. el puente nativo de la APK o el permiso de notificaciones)
    if (s.inyectar) await page.evaluateOnNewDocument(s.inyectar, ...(s.inyectarArgs || []));
    await page.goto(BASE + s.ruta, { waitUntil: 'networkidle0', timeout: 45000 });
    try {
      await s.pasos(page);
    } catch (e) {
      console.warn(`  ! ${s.nombre}: ${e.message.split('\n')[0]}`);
    }
    // página completa: desde arriba (si el chat se desplazó solo al último mensaje, la cabecera fija quedaría al medio)
    if (s.completa && s.nombre.startsWith('tut_')) { await page.evaluate(() => window.scrollTo(0, 0)); await esperar(400); }
    if (process.env.DIAG) {
      console.log(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status !== 'unloaded').map((f) => `${f.family}:${f.status}`).join(' | '); }));
    }
    if (s.cajas) {
      const cajas = await page.evaluate((specs, completa) => {
        const out = {};
        for (const [k, sp] of Object.entries(specs)) {
          let el = null;
          if (sp.selector) el = document.querySelectorAll(sp.selector)[sp.n || 0] || null;
          else {
            // sin distinguir mayúsculas (el portal pone etiquetas en mayúsculas con CSS): el elemento más interno que lo contiene
            const norma = (t) => (t || '').replace(/\s+/g, ' ').trim().toLowerCase();
            const buscado = norma(sp.texto);
            const todos = [...document.body.querySelectorAll('*')].filter((n) => norma(n.textContent).includes(buscado));
            // n: cuál de las apariciones (el portal repite textos, p. ej. «Referencias» en la cinta y en el panel)
            el = todos.filter((n) => ![...n.children].some((c) => norma(c.textContent).includes(buscado)))[sp.n || 0] || null;
          }
          if (!el) continue;
          for (let i = 0; i < (sp.subir || 0) && el.parentElement; i++) el = el.parentElement;
          if (sp.cierre) el = el.closest(sp.cierre) || el;
          const b = el.getBoundingClientRect();
          out[k] = [b.left + (completa ? scrollX : 0), b.top + (completa ? scrollY : 0), b.width, b.height].map((v) => Math.round(v));
        }
        return out;
      }, s.cajas, Boolean(s.completa));
      // anchoPagina: en el celular algunas páginas del portal (hoja A4, tabla de cuotas) son más anchas que la pantalla
      // scrollY: desplazamiento de la ventana al capturar (para empalmar una captura de ventana con la de página completa)
      const [anchoPagina, scrollY] = await page.evaluate(() => [document.documentElement.scrollWidth, Math.round(window.scrollY)]);
      fs.writeFileSync(path.join(OUT, `${s.nombre}.json`), JSON.stringify({ dpr: s.vista.deviceScaleFactor, ancho: s.vista.width, ...(s.completa && anchoPagina > s.vista.width + 2 ? { anchoPagina } : {}), ...(scrollY && !s.completa ? { scrollY } : {}), cajas }, null, 1));
    }
    const file = path.join(OUT, `${s.nombre}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: s.calidad || 92, fullPage: Boolean(s.completa) });
    console.log(`✔ ${path.relative(VIDEO, file)}`);
    await page.close();
  }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
