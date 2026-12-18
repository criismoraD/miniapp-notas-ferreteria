#!/usr/bin/env node
// Vista previa web de los videos de export/ — sin dependencias, solo Node 18+.
//
//   npm run preview     → página en http://0.0.0.0:8080 (se cambia con PORT y HOST)
//   npm run portadas    → regenera preview/portadas/*.jpg con ffmpeg y termina
//
// Rutas:
//   /                         página con los grupos (GROUP CEA · Tesis · Portal del Cliente · Tutoriales del Portal · Cursos · Tesis 2 · ferretería · cualquier negocio)
//   /<video>.mp4              video con soporte de Range (206); ?descargar=1 lo baja como archivo (la página agrega
//                             ?v=<tamaño+fecha> para que ninguna caché muestre una versión anterior)
//   /<video>.jpg              portada (fotograma fijo, 720 px de ancho: 720×1280 o, en los horizontales, 720×405)
//   /poster.jpg               portada del video 1
//   /icono.png                ícono de la app
//   /cea-isotipo.webp         isotipo de GROUP CEA
//   <video> = apa7-01 … apa7-11
//
// Las portadas están guardadas en el repo para que la página no necesite ffmpeg. Si falta alguna y hay
// ffmpeg (FFMPEG, imageio-ffmpeg vía PYTHON/python3, o ffmpeg del PATH), se genera al arrancar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(HERE, '..');
const EXPORT_DIR = path.join(VIDEO_DIR, 'export');
const POSTER_DIR = path.join(HERE, 'portadas');
const ICON = path.resolve(VIDEO_DIR, '..', 'app/src/main/res/drawable-xxxhdpi/ic_launcher_foreground.png');
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

// Videos APA 7 del 1 al 11; 01–06 se mantienen como versiones conservadas.
const PESTANAS = [{ id: 'normas-apa-7', titulo: 'Búho CEA te enseña · Normas APA 7' }];
const GRUPOS = [{
  id: 'apa7', pestana: 'normas-apa-7', titulo: 'GROUP CEA · Búho CEA te enseña – Normas APA 7', icono: '/cea-isotipo.webp',
  zip: { etiqueta: 'Videos 1 a 6', slug: 'apa7-videos-01-06', archivo: 'group-cea_apa7_videos_01-06.zip', carpeta: 'GROUP-CEA_APA7', videos: Array.from({length: 6}, (_, i) => `apa7-${String(i + 1).padStart(2, '0')}`) },
  nota: 'Videos APA 7 del 1 al 11. Los videos 7 al 11 son propuestas revisadas; los ejemplos son ilustrativos. Consulta también los requisitos de tu universidad.'
}];

// portada = segundo del fotograma que se usa como portada
const VIDEOS = [
  {
    slug: 'apa7-01', grupo: 'apa7', tipo: 'Video 1 · semana 1', titulo: '5 errores que cometes al citar con APA 7', portada: 6.6,
    archivo: 'group-cea_apa7-01_5-errores-al-citar_60s_9x16.mp4',
    desc: 'Gancho: señal de ¡ALTO! con cintas de «ATENCIÓN», «¡TESISTA!» y el documento «Tesis_final_v7.docx» con cinco subrayados rojos numerados; entra en grande «5 ERRORES AL CITAR CON APA 7». Intro: el contador de errores se llena y el error 5 queda con candado («AL FINAL DEL VIDEO»), con «¡HASTA EL FINAL!». La cámara se sumerge en la tesis y cada error es un capítulo; el búho se mueve por la pantalla. Error 1, falta la página en la cita textual (el búho se asoma por encima de la tarjeta con su lupa): sello FALTA LA PÁGINA, se escribe «p. 25» y, si no hay páginas, párrafo o marca de tiempo. Error 2, parafrasear sin reconocer al autor: sello SIN FUENTE y la idea vuelve a su autor. Error 3, et al.: la tarjeta le cae encima al búho, que tacha los apellidos de sobra volando sobre ellos; «Pérez et al.», desde la primera cita y salvo ambigüedad. Error 4, olvidar una fuente en las referencias: el búho revisa la lista con su lupa, NO ESTÁ, y la entrada se agrega. Error 5, se abre el candado: la cita va dentro del texto, la referencia completa va en la lista y un hilo dorado las une. Cierre: salimos de la tesis y el documento queda corregido («SIN ERRORES», confeti); el búho pulsa SÍGUENOS → SIGUIENDO y COMPARTE y la tarjeta de GROUP CEA con «Tu investigación merece calidad», el WhatsApp y la web. Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-02', grupo: 'apa7', tipo: 'Video 2 · semana 1', titulo: '¿Cita narrativa o cita parentética?', portada: 5.9,
    archivo: 'group-cea_apa7-02_narrativa-vs-parentetica_42s_9x16.mp4',
    desc: 'Gancho «DUELO» desde el primer instante: señal de ¡CUIDADO! colgada que se balancea, con cintas y velo rojo; llegan las dos citas, cae un «≠» entre ellas, la pantalla se parte en azul y dorado y el «≠» gira y se vuelve «VS»: NARRATIVA contra PARENTÉTICA. Intro: dos fichas, 1 y 2, que se voltean, se barajan («para que nunca vuelvas a confundirlas») y suben a la pista. Primer ejemplo, CITA NARRATIVA: «Pérez (2023) sostiene que la investigación permite generar nuevos conocimientos.» se escribe en vivo, el apellido se resalta (forma parte de la redacción) y el año va entre paréntesis; el búho se asoma por detrás de la tarjeta con su lupa. Segundo ejemplo, CITA PARENTÉTICA: «La investigación permite generar nuevos conocimientos (Pérez, 2023).», con dos paréntesis gigantes que vuelan desde los costados y se cierran sobre autor y año. Cierre: las dos tarjetas con visto, «¡AMBAS SON CORRECTAS!», sello FUENTE RECONOCIDA y confeti. ¡COMENTA!: encuesta «¿Y tú cuál usas más?» (narrativa / parentética) cuyas barras se llenan. El búho pulsa SÍGUENOS → SIGUIENDO y COMPARTE y la tarjeta de GROUP CEA con «Aprende a investigar correctamente», el WhatsApp y la web. Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-03', grupo: 'apa7', tipo: 'Video 3 · semana 1', titulo: '¿Cómo citar correctamente una frase textual?', portada: 5.9,
    archivo: 'group-cea_apa7-03_cita-textual-corta_47s_9x16.mp4',
    desc: 'Gancho «¿COPIAR Y PEGAR?» desde el primer instante: la frase seleccionada en la página de un libro y las teclas CTRL + C («COPIADO»), LIBRO y ARTÍCULO; la C gira y se vuelve V, CTRL + V pega la frase en «Tesis_final_v7.docx» y se escribe solo «(Pérez, 2023)». ¡Cuidado!: baliza de alarma con haces de luz, la tesis tiembla, aparece la casilla «?» y una flecha punteada une el número de página del libro con ella («¡FALTA INFORMACIÓN!»). Intro: dos comillas gigantes chocan y se abren: CITA TEXTUAL, sello CORTA y un contador que se llena hasta 39 casillas («MENOS DE 40 PALABRAS»). Caso 1, INCORRECTO: señal de ALTO («¡No tan rápido!»), PALABRAS EXACTAS DEL AUTOR y un pin rojo, el localizador, cae sobre la casilla. Caso 2: la tarjeta gira a CORRECTO, se escribe «, p. 25» y salen las reglas (menos de 40 palabras, comillas, autor + año + página). Caso 3, ¿la fuente no tiene páginas?: una página web con párrafos numerados («párr. 4») y un video con su barra en 12:45 («marca de tiempo»). Cierre: PARÁFRASIS ≠ CITA TEXTUAL y confeti. ¡COMENTA! «¿Alguna vez olvidaste la página?»: llegan comentarios de ejemplo y se escribe y envía una respuesta. SÍGUENOS → SIGUIENDO, COMPARTE y la tarjeta de GROUP CEA con «Tu tesis merece calidad». Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-04', grupo: 'apa7', tipo: 'Video 4 · semana 2', titulo: '¿Cómo presentar una cita de 40 palabras o más?', portada: 1.2,
    archivo: 'group-cea_apa7-04_cita-textual-larga_48s_9x16.mp4',
    desc: 'Gancho «¡ATENCIÓN, TESISTA!» desde el primer instante: sirena gigante con haces de luz y velo rojo. Aparece la página de un libro de «Pérez (2023)», se selecciona el párrafo completo («44 PALABRAS») y dos comillas gigantes intentan meterlo como una cita corta: el párrafo se aprieta, tiembla y ✗. Intro: CITA TEXTUAL y una cinta métrica que se estira hasta la marca roja del 40; «LARGA» se estira con ella («40 PALABRAS O MÁS») y la insignia APA 7. Parte 1, el error: en «Tesis_final_v7.docx» la cita larga va entre comillas dentro del párrafo (INCORRECTO, aros rojos en las comillas) y un contador cuenta las palabras, que se resaltan una a una y pasan la marca de 40. Parte 2, bloque independiente: la tesis se encoge y una lista se va marcando mientras el documento cambia con cada regla (párrafo separado con sus ¶, las comillas salen volando, sangría de 1,27 cm en la regla de Word, interlineado doble y se escribe «(Pérez, 2023, p. 45)») → CORRECTO. Parte 3, ¿dónde va la referencia?: en el final del bloque la referencia cae antes del punto (✗) y salta después de la PUNTUACIÓN FINAL (sello CORRECTO). Cierre: un medidor de palabras cuya aguja marca menos de 40 → COMILLAS y 40 o más → BLOQUE INDEPENDIENTE, con confeti. SÍGUENOS → SIGUIENDO, COMPARTE y la tarjeta de GROUP CEA con «Aprende sin complicarte». Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-05', grupo: 'apa7', tipo: 'Video 5 · semana 2', titulo: '¿Parafrasear también significa citar?', portada: 3.6,
    archivo: 'group-cea_apa7-05_parafrasear-tambien-es-citar_44s_9x16.mp4',
    desc: 'Gancho «¡OJO!» desde el primer instante: las dos O son ojos que miran a todos lados, parpadean y bajan la vista a la idea de «Pérez (2023)»; dos palabras giran y cambian («mejora» → «aumenta», «existe» → «hay») y una mano pega la etiqueta «¡YA ES MÍA!» sobre el nombre del autor, que en «tuya» se tacha y se despega. Intro: una bombilla corona PARAFRASEAR (letras que caen), ✓ CORRECTAMENTE y la fórmula TUS PALABRAS + (Autor, año). Paso 1, idea original: la tarjeta con la bombilla y el autor; las palabras que se suelen cambiar se numeran 1, 2 y 3 → ¡NO BASTA!. Paso 2, ejemplo incorrecto: la versión con sinónimos, hilos que unen cada palabra con su reemplazo, la casilla «?» y el sello SIN CITA. Paso 3, ejemplo correcto: la redacción propia (CON TUS PALABRAS y LA MISMA IDEA, con una insignia «=» entre las dos bombillas), se escribe «(Pérez, 2023)» y un interruptor muestra que la página es opcional («, p. 15»), que la lupa encuentra. Cierre: PARAFRASEAR ✓ ≠ APROPIARTE ✗ (vuelve la etiqueta «¡YA ES MÍA!», tachada) y confeti. SÍGUENOS → SIGUIENDO, COMPARTE y la tarjeta de GROUP CEA con «Investigación con responsabilidad». Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-06', grupo: 'apa7', tipo: 'Video 6 · semana 2', titulo: '¿Cómo utilizar correctamente et al. en APA 7?', portada: 5.35,
    archivo: 'group-cea_apa7-06_como-usar-et-al_45s_9x16.mp4',
    desc: 'Gancho desde el primer instante: una cita gigante «(Pérez, López, García, Torres, Ramírez, Flores, Rojas y Vargas, 2023)» que no cabe en la pantalla; los apellidos entran al compás, cada vez más rápido, y el contador de AUTORES sube hasta 8. En «citas» la cámara se aleja para mostrar lo larguísima que es (cota roja y «¡8 APELLIDOS EN UNA CITA!»), tiembla y cae el sello ¡ERROR!. Intro, ¡LA SOLUCIÓN!: la misma tira se pliega como un acordeón, apellido por apellido, hasta quedar «(Pérez et al., 2023)» con «et al.» en dorado, borde verde y APA 7. Parte 1, 3 o más autores: la ficha de una obra con 4 autores y la cita INCORRECTA con todos los apellidos; se resalta el primer autor (1.º), se tachan los demás, sus fichas se funden en «et al.» y la tarjeta gira a CORRECTO → DESDE LA 1.ª CITA. Parte 2, ¡importante!: «et al.» en cursiva ✗ frente a normal ✓; la buena crece, el punto cae en su sitio después de «al» y se explica que es una abreviatura (et al. = et alii, «y otros»). Parte 3, si hay ambigüedad: dos obras distintas quedan iguales al abreviar → ¿CUÁL ES CUÁL?; se agregan apellidos, «(Pérez, López, García, et al., 2023)» y «(Pérez, López, Ramos, et al., 2023)» → ¡YA SE DIFERENCIAN!. Cierre «¡AHORA YA SABES!» con el resumen y confeti, y la encuesta ¡COMENTA! «¿LO SABÍAS?» SÍ / NO (cada barra se llena al decir la opción). SÍGUENOS → SIGUIENDO, COMPARTE y la tarjeta de GROUP CEA con «APA 7 explicado fácilmente». Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-07', grupo: 'apa7', tipo: 'Video 7 · nueva propuesta', titulo: '¿Cómo citar una comunicación personal en APA 7?', portada: 1.4,
    archivo: 'group-cea_apa7-07_comunicacion-personal_47s_9x16.mp4',
    desc: 'El búho explica cómo citar una entrevista, correo o conversación no recuperable: ejemplo entre paréntesis y ejemplo narrativo, y por qué no se incluye en referencias. Ejemplos ilustrativos.',
  },
  { slug: 'apa7-08', grupo: 'apa7', tipo: 'Video 8 · nueva propuesta', titulo: '¿Todas tus citas aparecen en las referencias?', portada: 2.2,
    archivo: 'group-cea_apa7-08_citas-y-referencias_35s_9x16.mp4', desc: 'Revisión de citas y referencias con una apertura sobre la tesis, comparación visual y excepción de comunicaciones personales.' },
  { slug: 'apa7-09', grupo: 'apa7', tipo: 'Video 9 · nueva propuesta', titulo: '¿Cómo elaborar la referencia de un libro?', portada: 1.5,
    archivo: 'group-cea_apa7-09_referencia-de-libro_44s_9x16.mp4', desc: 'Autor, año, título en cursiva y editorial, con un ejemplo ilustrativo.' },
  { slug: 'apa7-10', grupo: 'apa7', tipo: 'Video 10 · nueva propuesta', titulo: '¿Cómo colocar correctamente el DOI?', portada: 1.5,
    archivo: 'group-cea_apa7-10_como-escribir-el-doi_41s_9x16.mp4', desc: 'Conversión al formato de enlace DOI y uso del identificador real.' },
  { slug: 'apa7-11', grupo: 'apa7', tipo: 'Video 11 · nueva propuesta', titulo: '¿Cómo presentar tablas y figuras?', portada: 1.5,
    archivo: 'group-cea_apa7-11_tablas-y-figuras_55s_9x16.mp4', desc: 'Número, título, contenido, nota y orden de aparición de tablas y figuras.' },
];
const POR_SLUG = new Map(VIDEOS.map((v) => [v.slug, v]));
const ALIAS = { 'poster.jpg': 'apa7-01.jpg', 'favicon.ico': 'icono.png' };
const CEA_ISO = path.join(VIDEO_DIR, 'assets', 'cea', 'isotipo.webp');

// ---------------------------------------------------------------- utilidades
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
const hora = () => new Date().toISOString().slice(11, 19);
const archivoDe = (v) => path.join(EXPORT_DIR, v.archivo);
const portadaDe = (v) => path.join(POSTER_DIR, `${v.slug}.jpg`);
const statArchivo = (f) => {
  try {
    const s = fs.statSync(f);
    return s.isFile() ? s : null;
  } catch {
    return null;
  }
};

// Duración leyendo la caja mvhd del MP4 (sin ffprobe).
function duracionMp4(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const h = Buffer.alloc(16);
    const caja = (pos) => {
      fs.readSync(fd, h, 0, 16, pos);
      let len = h.readUInt32BE(0);
      let cab = 8;
      if (len === 1) { len = Number(h.readBigUInt64BE(8)); cab = 16; } else if (len === 0) len = size - pos;
      return { tipo: h.toString('latin1', 4, 8), len, cab };
    };
    for (let pos = 0; pos + 8 <= size;) {
      const b = caja(pos);
      if (b.len < b.cab) return null;
      if (b.tipo === 'moov') {
        for (let p = pos + b.cab; p + 8 <= pos + b.len;) {
          const c = caja(p);
          if (c.len < c.cab) return null;
          if (c.tipo === 'mvhd') {
            const m = Buffer.alloc(32);
            fs.readSync(fd, m, 0, 32, p + c.cab);
            return m[0] === 1
              ? Number(m.readBigUInt64BE(24)) / m.readUInt32BE(20)
              : m.readUInt32BE(16) / m.readUInt32BE(12);
          }
          p += c.len;
        }
        return null;
      }
      pos += b.len;
    }
    return null;
  } finally {
    fs.closeSync(fd);
  }
}

function datos(v) {
  const st = statArchivo(archivoDe(v));
  if (!st) return null;
  let dur = null;
  try { dur = duracionMp4(archivoDe(v)); } catch { /* se muestra sin duración */ }
  return { mb: st.size / 1e6, dur, portada: !!statArchivo(portadaDe(v)) };
}

// ---------------------------------------------------------------- portadas (ffmpeg opcional)
let ffCache;
function ffmpegPath() {
  if (ffCache !== undefined) return ffCache;
  const funciona = (exe) => spawnSync(exe, ['-hide_banner', '-version'], { stdio: 'ignore' }).status === 0;
  const candidatos = [];
  if (process.env.FFMPEG) candidatos.push(process.env.FFMPEG);
  for (const py of [process.env.PYTHON, 'python3', 'python'].filter(Boolean)) {
    try {
      candidatos.push(execFileSync(py, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
      break;
    } catch { /* probar el siguiente intérprete */ }
  }
  candidatos.push('ffmpeg');
  ffCache = candidatos.find(funciona) ?? null;
  return ffCache;
}

function generarPortada(v, ff) {
  const src = archivoDe(v);
  if (!statArchivo(src)) return false;
  fs.mkdirSync(POSTER_DIR, { recursive: true });
  const tmp = path.join(POSTER_DIR, `.${v.slug}.tmp.jpg`);
  const r = spawnSync(ff, [
    '-hide_banner', '-loglevel', 'error', '-y', '-ss', String(v.portada), '-i', src,
    '-frames:v', '1', '-vf', 'scale=720:-2:flags=lanczos', '-q:v', '3', '-update', '1', tmp,
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  if (r.status !== 0 || !statArchivo(tmp)) {
    fs.rmSync(tmp, { force: true });
    console.warn(`  ! no se pudo generar la portada de ${v.slug}: ${String(r.stderr || r.error || '').trim().split('\n').pop()}`);
    return false;
  }
  fs.renameSync(tmp, portadaDe(v));
  return true;
}

function prepararPortadas(todas) {
  const pendientes = VIDEOS.filter((v) => todas || !statArchivo(portadaDe(v)));
  if (!pendientes.length) return true;
  const ff = ffmpegPath();
  if (!ff) {
    console.warn(`  ! sin ffmpeg: faltan las portadas de ${pendientes.map((v) => v.slug).join(', ')} (la página funciona igual, sin portada)`);
    return false;
  }
  let ok = true;
  for (const v of pendientes) {
    const hecho = generarPortada(v, ff);
    if (hecho) console.log(`  portada ${v.slug}.jpg ← fotograma de ${coma(v.portada)} s`);
    ok = ok && hecho;
  }
  return ok;
}

// ---------------------------------------------------------------- ZIP para descargar un grupo completo
// Se arma aquí mismo, sin dependencias: ZIP «stored» (sin comprimir, los MP4 ya vienen comprimidos) con CRC-32 y nombres
// UTF-8. Queda en export/, junto a los videos (también va en la rama para bajarlo desde GitHub). Se rehace solo si falta
// o si su contenido ya no coincide con los videos (nombre o tamaño de cada MP4; no se miran las fechas, que cambian al
// clonar), con fecha interna fija para que el mismo contenido dé siempre el mismo ZIP.
// «zip» del grupo: un objeto { slug, archivo, carpeta } o, si los videos pasan de 100 MB (el límite de GitHub por
// archivo), una lista de partes con { etiqueta, videos: [slugs], fecha: [año, mes 0-11, día] }.
const ZIP_DIR = EXPORT_DIR;
const CRC_TABLA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf, crc = 0) {
  let c = ~crc >>> 0;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLA[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return ~c >>> 0;
}
function fechaDos(d) {
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: (Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

const FECHA_ZIP = fechaDos(new Date(2026, 10, 11, 12, 0, 0));

/** Lee el directorio central de un ZIP → [{ nombre, size }] (null si no es un ZIP legible). */
function entradasZip(f) {
  const st = statArchivo(f);
  if (!st || st.size < 22) return null;
  const fd = fs.openSync(f, 'r');
  try {
    const cola = Buffer.alloc(Math.min(st.size, 65557));
    fs.readSync(fd, cola, 0, cola.length, st.size - cola.length);
    const i = cola.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (i < 0) return null;
    const n = cola.readUInt16LE(i + 10);
    const cd = Buffer.alloc(cola.readUInt32LE(i + 12));
    fs.readSync(fd, cd, 0, cd.length, cola.readUInt32LE(i + 16));
    const out = [];
    let p = 0;
    for (let k = 0; k < n; k++) {
      if (cd.readUInt32LE(p) !== 0x02014b50) return null;
      const largo = cd.readUInt16LE(p + 28);
      out.push({ nombre: cd.toString('utf8', p + 46, p + 46 + largo), size: cd.readUInt32LE(p + 24) });
      p += 46 + largo + cd.readUInt16LE(p + 30) + cd.readUInt16LE(p + 32);
    }
    return out;
  } catch {
    return null;
  } finally {
    fs.closeSync(fd);
  }
}

function armarZip(destino, archivos, fecha = FECHA_ZIP) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const tmp = `${destino}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  const buf = Buffer.allocUnsafe(1 << 20);
  const central = [];
  let pos = 0;
  const escribir = (b) => { fs.writeSync(fd, b, 0, b.length, pos); pos += b.length; };
  try {
    for (const a of archivos) {
      const st = fs.statSync(a.ruta);
      const nombre = Buffer.from(a.nombre, 'utf8');
      const { time, date } = fecha;
      const offset = pos;
      const h = Buffer.alloc(30);
      h.writeUInt32LE(0x04034b50, 0);
      h.writeUInt16LE(20, 4);
      h.writeUInt16LE(0x0800, 6);          // nombres en UTF-8
      h.writeUInt16LE(0, 8);               // sin compresión
      h.writeUInt16LE(time, 10);
      h.writeUInt16LE(date, 12);
      h.writeUInt32LE(st.size, 18);
      h.writeUInt32LE(st.size, 22);
      h.writeUInt16LE(nombre.length, 26);
      escribir(h);
      escribir(nombre);
      const entrada = fs.openSync(a.ruta, 'r');
      let crc = 0;
      let n;
      try {
        while ((n = fs.readSync(entrada, buf, 0, buf.length, null)) > 0) {
          crc = crc32(buf.subarray(0, n), crc);
          fs.writeSync(fd, buf, 0, n, pos);
          pos += n;
        }
      } finally {
        fs.closeSync(entrada);
      }
      const c = Buffer.alloc(4);
      c.writeUInt32LE(crc, 0);
      fs.writeSync(fd, c, 0, 4, offset + 14);   // CRC en la cabecera local
      central.push({ nombre, crc, size: st.size, time, date, offset });
    }
    const inicio = pos;
    for (const e of central) {
      const h = Buffer.alloc(46);
      h.writeUInt32LE(0x02014b50, 0);
      h.writeUInt16LE(20, 4);
      h.writeUInt16LE(20, 6);
      h.writeUInt16LE(0x0800, 8);
      h.writeUInt16LE(e.time, 12);
      h.writeUInt16LE(e.date, 14);
      h.writeUInt32LE(e.crc, 16);
      h.writeUInt32LE(e.size, 20);
      h.writeUInt32LE(e.size, 24);
      h.writeUInt16LE(e.nombre.length, 28);
      h.writeUInt32LE(e.offset, 42);
      escribir(h);
      escribir(e.nombre);
    }
    const cierre = Buffer.alloc(22);
    cierre.writeUInt32LE(0x06054b50, 0);
    cierre.writeUInt16LE(central.length, 8);
    cierre.writeUInt16LE(central.length, 10);
    cierre.writeUInt32LE(pos - inicio, 12);
    cierre.writeUInt32LE(inicio, 16);
    escribir(cierre);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, destino);
}

const zipsDe = (g) => (g.zip ? (Array.isArray(g.zip) ? g.zip : [g.zip]) : []);
const zipDe = (z) => path.join(ZIP_DIR, z.archivo);
const videosDelZip = (g, z) => VIDEOS.filter((v) => v.grupo === g.id && (!z.videos || z.videos.includes(v.slug)));
const fechaZip = (z) => (z.fecha ? fechaDos(new Date(z.fecha[0], z.fecha[1], z.fecha[2], 12, 0, 0)) : FECHA_ZIP);
/** La página solo muestra los videos que tienen su MP4 en export/. */
const disponible = (v) => Boolean(statArchivo(archivoDe(v)));

/** Devuelve la ruta del ZIP (o de la parte) del grupo —lo arma si falta o quedó viejo—, o null si falta algún video. */
function asegurarZip(g, z) {
  const vids = videosDelZip(g, z);
  const sts = vids.map((v) => statArchivo(archivoDe(v)));
  if (!vids.length || (z.videos && vids.length !== z.videos.length) || sts.some((st) => !st)) return null;
  const esperado = vids.map((v, i) => ({ nombre: `${z.carpeta}/${v.archivo}`, size: sts[i].size }));
  const actual = entradasZip(zipDe(z));
  if (actual && actual.length === esperado.length && actual.every((e, i) => e.nombre === esperado[i].nombre && e.size === esperado[i].size)) return zipDe(z);
  const t0 = Date.now();
  armarZip(zipDe(z), vids.map((v) => ({ ruta: archivoDe(v), nombre: `${z.carpeta}/${v.archivo}` })), fechaZip(z));
  console.log(`  zip ${z.archivo} ← ${vids.length} videos · ${coma(statArchivo(zipDe(z)).size / 1048576)} MB (${Date.now() - t0} ms)`);
  return zipDe(z);
}

function prepararZips() {
  for (const g of GRUPOS) {
    for (const z of zipsDe(g)) {
      if (!videosDelZip(g, z).every(disponible)) continue;
      try {
        if (!asegurarZip(g, z)) console.warn(`  ! zip ${z.archivo}: falta algún video del grupo`);
      } catch (e) {
        console.warn(`  ! no se pudo armar ${z.archivo}: ${e.message}`);
      }
    }
  }
}

// ---------------------------------------------------------------- respuestas
function noEncontrado(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('No encontrado\n');
}

function parsearRango(cabecera, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(cabecera).trim());
  if (!m || (m[1] === '' && m[2] === '')) return null; // varios rangos o mal formado → archivo completo
  let start;
  let end;
  if (m[1] === '') { // bytes=-N → los últimos N bytes
    const n = Number(m[2]);
    if (n === 0) return 'fuera';
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) return 'fuera';
  return { start, end };
}

function enviarArchivo(req, res, file, { tipo, descarga = null, cache = 'no-cache' }) {
  const st = statArchivo(file);
  if (!st) return noEncontrado(res);
  const size = st.size;
  const etag = `"${size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const lastModified = st.mtime.toUTCString();
  const validadores = { ETag: etag, 'Last-Modified': lastModified, 'Cache-Control': cache };
  const headers = { ...validadores, 'Content-Type': tipo, 'Accept-Ranges': 'bytes' };
  if (descarga) headers['Content-Disposition'] = `attachment; filename="${descarga}"`;

  let start = 0;
  let end = size - 1;
  let status = 200;
  const rango = req.headers.range;
  const ifRange = req.headers['if-range'];
  if (rango && (!ifRange || ifRange === etag || ifRange === lastModified)) {
    const r = parsearRango(rango, size);
    if (r === 'fuera') {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    if (r) {
      ({ start, end } = r);
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
  } else if (!rango && req.headers['if-none-match'] === etag) {
    res.writeHead(304, validadores);
    return res.end();
  }
  headers['Content-Length'] = size === 0 ? 0 : end - start + 1;
  res.writeHead(status, headers);
  if (req.method === 'HEAD' || size === 0) return res.end();
  pipeline(fs.createReadStream(file, { start, end }), res, (err) => {
    if (err && err.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.warn(`  ! ${req.url}: ${err.message}`);
  });
}

// ---------------------------------------------------------------- página
const CSS = `
:root{--terra:#C05B36;--terra-osc:#A64A29;--crema:#F7F3EE;--cacao:#46332B;--tinta:#2E2622;--durazno:#F0A987}
*{box-sizing:border-box}
body{margin:0;background:var(--crema);color:var(--tinta);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
header{background:var(--cacao);color:var(--crema)}
.marca{max-width:1160px;margin:0 auto;padding:18px 20px;display:flex;align-items:center;gap:14px}
.icono{width:58px;height:58px;border-radius:23%;overflow:hidden;flex:none;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)}
.icono img{width:100%;height:100%;display:block;transform:scale(1.06)}
h1{margin:0;font-size:1.45rem;letter-spacing:.2px}
.sub{margin:2px 0 0;color:var(--durazno);font-size:.95rem}
.wa{display:inline-block;margin-top:7px;color:var(--crema);border:1px solid rgba(240,169,135,.5);background:rgba(240,169,135,.14);border-radius:999px;padding:2px 11px;font-size:.85rem;font-weight:600}
main{max-width:1160px;margin:0 auto;padding:6px 20px 30px}
section{margin-top:26px}
.sec h2{margin:0;color:var(--terra);font-size:1.25rem;display:flex;align-items:center;gap:10px}
.gico{width:34px;height:34px;flex:none;display:inline-flex;align-items:center;justify-content:center}
.gico img{max-width:100%;max-height:100%;display:block}
.gico.app{border-radius:23%;overflow:hidden;background:#fff}
.gico.app img{width:100%;height:100%;transform:scale(1.06)}
.sec p{margin:2px 0 14px;color:#6b5a52;font-size:.95rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,360px));gap:20px}
.card{background:#fff;border-radius:18px;padding:14px;box-shadow:0 2px 12px rgba(46,38,34,.09);display:flex;flex-direction:column;gap:10px}
.top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.chip{background:var(--terra);color:#fff;border-radius:999px;padding:2px 10px;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
.chip.tut{background:var(--cacao)}
.chip.cea{background:#01255D}
.info{color:#7a6a62;font-size:.85rem;font-variant-numeric:tabular-nums}
h3{margin:0;font-size:1.05rem}
video{display:block;width:100%;aspect-ratio:9/16;background:#1d1714;border-radius:12px}
.card p{margin:0;color:#5a4a43;font-size:.92rem}
.btn{margin-top:auto;display:block;text-align:center;background:var(--terra);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:10px 14px}
.btn:hover,.btn:focus-visible{background:var(--terra-osc)}
.zip{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;padding:11px 20px;border-radius:999px;background:#01255D;color:#F0CF7A;border:2px solid #C89B3C;font-weight:800;text-decoration:none;box-shadow:0 2px 10px rgba(1,37,93,.25)}
.zip:hover,.zip:focus-visible{background:#0B3A80;color:#fff}
.zips{display:flex;flex-wrap:wrap;gap:0 12px}
.falta{aspect-ratio:9/16;display:flex;align-items:center;justify-content:center;text-align:center;background:#f1e9e2;border-radius:12px;color:#7a6a62;padding:16px}
video.h,.falta.h{aspect-ratio:16/9}
@media (min-width:621px){.card.h{grid-column:span 2}}
.tabs{position:sticky;top:0;z-index:5;display:flex;gap:10px;margin:0 -20px;padding:14px 20px 12px;background:var(--crema);border-bottom:1px solid #e7ddd4;overflow-x:auto}
.tab{flex:none;display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:#fff;color:var(--cacao);text-decoration:none;font-weight:700;box-shadow:0 1px 6px rgba(46,38,34,.1)}
.tab:hover,.tab:focus-visible{box-shadow:0 0 0 2px #C89B3C}
.tab[aria-selected=true]{background:#01255D;color:#fff}
.tab .cnt{border-radius:999px;padding:0 8px;font-size:.78rem;background:rgba(70,51,43,.1)}
.tab[aria-selected=true] .cnt{background:#C89B3C;color:#01255D}
.js .panel:not(.activa){display:none}
@media (max-width:620px){.tabs{margin:0 -16px;padding:12px 16px 10px}}
footer{max-width:1160px;margin:0 auto;padding:0 20px 28px;color:#8a7a72;font-size:.85rem}
@media (max-width:620px){.grid{grid-template-columns:1fr}.marca{padding:14px 16px}main{padding:4px 16px 24px}footer{padding:0 16px 24px}}
`;

// Solo un video sonando a la vez.
const JS = `const vids=[...document.querySelectorAll('video')];
for(const v of vids)v.addEventListener('play',()=>{for(const o of vids)if(o!==v)o.pause();});
const tabs=[...document.querySelectorAll('[role=tab]')];
function abrir(id,marcar){for(const t of tabs){const on=t.dataset.tab===id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById('p-'+t.dataset.tab).classList.toggle('activa',on);}for(const v of document.querySelectorAll('.panel:not(.activa) video'))v.pause();if(marcar)history.replaceState(null,'','#'+id);}
for(const t of tabs)t.addEventListener('click',(e)=>{e.preventDefault();abrir(t.dataset.tab,true);});
const h=decodeURIComponent(location.hash.slice(1));if(tabs.some((t)=>t.dataset.tab===h))abrir(h,false);
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(tabs.some((t)=>t.dataset.tab===id))abrir(id,false);});`;

function origen(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
    || (/\.e2b\.(app|dev)$/.test(host.split(':')[0]) ? 'https' : 'http');
  return `${proto}://${host}`;
}

/** Botón «Descargar los N videos (ZIP)» (o uno por parte: «Videos 1 a 5 (ZIP)»…) si están todos sus videos. */
function botonZip(g) {
  const botones = zipsDe(g).map((z) => {
    const vids = videosDelZip(g, z);
    const sts = vids.map((v) => statArchivo(archivoDe(v)));
    if (!vids.length || (z.videos && vids.length !== z.videos.length) || sts.some((st) => !st)) return '';
    const zst = statArchivo(zipDe(z));
    const mb = (zst ? zst.size : sts.reduce((a, st) => a + st.size, 0)) / 1048576;
    const texto = z.etiqueta ? `${z.etiqueta} (ZIP · ${coma(mb, 0)} MB)` : `Descargar los ${vids.length} videos (ZIP · ${coma(mb, 0)} MB)`;
    return `<a class="zip" href="/${z.slug}.zip?v=${version(zipDe(z))}" download="${esc(z.archivo)}">⬇ ${esc(texto)}</a>`;
  }).filter(Boolean);
  return botones.length > 1 ? `<div class="zips">${botones.join('')}</div>` : botones.join('');
}

/** «?v=…» según tamaño y fecha del archivo: si el video o la portada cambian, cambia la dirección y ninguna caché
 *  (navegador, proxy de la vista previa) puede seguir mostrando la versión anterior. */
function version(file) {
  const st = statArchivo(file);
  return st ? `${st.size.toString(36)}${Math.floor(st.mtimeMs).toString(36)}` : '0';
}

function tarjeta(v) {
  const d = datos(v);
  const info = d ? [d.dur != null ? `${coma(d.dur)} s` : null, `${coma(d.mb)} MB`].filter(Boolean).join(' · ') : 'no disponible';
  const h = v.horizontal ? ' class="h"' : '';
  const medio = d
    ? `<video${h} controls playsinline preload="metadata"${d.portada ? ` poster="/${v.slug}.jpg?v=${version(portadaDe(v))}"` : ''} src="/${v.slug}.mp4?v=${version(archivoDe(v))}"></video>`
    : `<div class="falta${v.horizontal ? ' h' : ''}">Falta el archivo<br><code>export/${esc(v.archivo)}</code></div>`;
  const boton = d ? `\n    <a class="btn" href="/${v.slug}.mp4?descargar=1&amp;v=${version(archivoDe(v))}" download="${esc(v.archivo)}">Descargar MP4</a>` : '';
  return `
  <article class="card${v.horizontal ? ' h' : ''}">
    <div class="top"><span class="chip${v.tipo === 'Tutorial' ? ' tut' : v.grupo === 'cea' || v.grupo === 'jurado' || v.grupo === 'app' ? ' cea' : ''}">${esc(v.tipo)}</span><span class="info">${info}</span></div>
    <h3>${esc(v.titulo)}</h3>
    ${medio}
    <p>${esc(v.desc)}</p>${boton}
  </article>`;
}

function pagina(req) {
  const seccion = (g) => `
<section>
  <div class="sec"><h2>${g.icono ? `<span class="gico${g.app ? ' app' : ''}"><img src="${g.icono}" alt="" onerror="this.parentNode.remove()"></span>` : ''}${esc(g.titulo)}</h2><p>${esc(g.nota)}</p>${botonZip(g)}</div>
  <div class="grid">${VIDEOS.filter((v) => v.grupo === g.id && disponible(v)).map(tarjeta).join('')}
  </div>
</section>`;
  const deLa = (p) => GRUPOS.filter((g) => (g.pestana || 'anteriores') === p.id && VIDEOS.some((v) => v.grupo === g.id && disponible(v)));
  const cuenta = (p) => VIDEOS.filter((v) => disponible(v) && deLa(p).some((g) => g.id === v.grupo)).length;
  const visibles = PESTANAS.filter((p) => deLa(p).length);
  const barra = visibles.length < 2 ? '' : `
<nav class="tabs" role="tablist" aria-label="Pestañas de videos">${visibles.map((p, i) => `
  <a class="tab" role="tab" id="tab-${p.id}" data-tab="${p.id}" href="#${p.id}" aria-controls="p-${p.id}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>${esc(p.titulo)} <span class="cnt">${cuenta(p)}</span></a>`).join('')}
</nav>`;
  const vacio = `
<section class="sec"><h2>Todavía no hay videos en esta rama</h2><p>Los MP4 se generan con <code>npm run build:&lt;proyecto&gt;</code> y aparecen aquí solos.</p></section>`;
  const grupos = !visibles.length ? vacio : barra + visibles.map((p, i) => `
<div class="panel${i === 0 ? ' activa' : ''}" id="p-${p.id}" role="tabpanel" aria-labelledby="tab-${p.id}">${deLa(p).map(seccion).join('')}
</div>`).join('');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Videos APA 7 · GROUP CEA</title>
<meta name="theme-color" content="#46332B">
<link rel="icon" href="/icono.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Videos APA 7 · GROUP CEA">
<meta property="og:description" content="Videos educativos de GROUP CEA sobre normas APA 7.">
<meta property="og:image" content="${esc(origen(req))}/poster.jpg">
<script>document.documentElement.classList.add('js')</script>
<style>${CSS}</style>
</head>
<body>
<header>
  <div class="marca">
    <span class="icono"><img src="/icono.png" alt="" onerror="this.parentNode.remove()"></span>
    <div>
      <h1>Videos de normas APA 7</h1>
      <p class="sub">GROUP CEA · Videos 1 al 11 — verticales 9:16, voz en español</p>
      <span class="wa">WhatsApp 997 489 442</span>
    </div>
  </div>
</header>
<main>${grupos}
</main>
<footer>1080×1920 (o 1920×1080) · 30 fps · H.264 + AAC · −14 LUFS — archivos en <code>video/export/</code></footer>
<script>${JS}</script>
</body>
</html>
`;
}

function enviarPagina(req, res) {
  const html = pagina(req);
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Length': Buffer.byteLength(html) });
  res.end(html);
}

// ---------------------------------------------------------------- servidor
const server = http.createServer((req, res) => {
  const t0 = Date.now();
  res.on('close', () => {
    const rango = req.headers.range ? ` [${req.headers.range}]` : '';
    const corte = res.writableFinished ? '' : ' (interrumpida)';
    console.log(`${hora()} ${req.method} ${req.url} → ${res.statusCode}${rango}${corte} ${Date.now() - t0} ms`);
  });
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Método no permitido\n');
  }
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return noEncontrado(res);
  }
  let nombre = url.pathname.replace(/^\/+/, '');
  nombre = ALIAS[nombre] ?? nombre;

  if (nombre === '' || nombre === 'index.html') return enviarPagina(req, res);
  if (nombre === 'icono.png') return enviarArchivo(req, res, ICON, { tipo: 'image/png', cache: 'public, max-age=3600' });
  if (nombre === 'cea-isotipo.webp') return enviarArchivo(req, res, CEA_ISO, { tipo: 'image/webp', cache: 'public, max-age=3600' });
  if (nombre === 'avimax-am.png') return enviarArchivo(req, res, path.join(HERE, 'avimax-am.png'), { tipo: 'image/png', cache: 'public, max-age=3600' });
  const mz = /^([a-z0-9-]+)\.zip$/.exec(nombre);
  if (mz) {
    const g = GRUPOS.find((x) => zipsDe(x).some((z) => z.slug === mz[1]));
    const z = g && zipsDe(g).find((x) => x.slug === mz[1]);
    let f = null;
    try {
      f = z && asegurarZip(g, z);
    } catch (e) {
      console.warn(`  ! ${nombre}: ${e.message}`);
    }
    return f ? enviarArchivo(req, res, f, { tipo: 'application/zip', descarga: z.archivo }) : noEncontrado(res);
  }
  const m = /^([a-z0-9-]+)\.(mp4|jpg)$/.exec(nombre);
  const v = m && POR_SLUG.get(m[1]);
  if (!v) return noEncontrado(res);
  if (m[2] === 'jpg') return enviarArchivo(req, res, portadaDe(v), { tipo: 'image/jpeg' });
  const descargar = url.searchParams.has('descargar') && url.searchParams.get('descargar') !== '0';
  return enviarArchivo(req, res, archivoDe(v), { tipo: 'video/mp4', descarga: descargar ? v.archivo : null });
});

if (process.argv.includes('--portadas')) {
  process.exit(prepararPortadas(true) ? 0 : 1);
}

prepararPortadas(false);
prepararZips();
server.on('error', (e) => {
  console.error(`No se pudo abrir ${HOST}:${PORT}: ${e.message}`);
  process.exit(1);
});
server.listen(PORT, HOST, () => {
  console.log(`Vista previa de los videos en http://${HOST}:${PORT}`);
  let ausentes = 0;
  for (const v of VIDEOS) {
    const d = datos(v);
    if (!d) { ausentes++; continue; }
    console.log(`  /${v.slug}.mp4  ${d.dur != null ? coma(d.dur, 2) + ' s' : 'duración ?'} · ${coma(d.mb)} MB · portada ${d.portada ? 'sí' : 'no'}`);
  }
  if (ausentes) console.log(`  (${ausentes} videos del catálogo sin MP4 en export/: no se muestran; se regeneran con npm run build:<proyecto>)`);
});
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { server.close(); process.exit(0); });
