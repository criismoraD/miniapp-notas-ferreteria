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
//   /video.mp4, /poster.jpg   alias del anuncio de ferretería (enlaces compartidos antes)
//   /icono.png                ícono de la app (res/drawable-xxxhdpi/ic_launcher_foreground.png)
//   /cea-isotipo.webp         isotipo de GROUP CEA (assets/cea/isotipo.webp)
//   /avimax-am.png            logo «AM» de AviMax (preview/avimax-am.png, dibujado con src/lib/avimax/marca.mjs)
//   <video> = apa7-01 … apa7-11 | jurado3-01 … jurado3-10 | jurado2-01 … jurado2-10 | cea-marco-teorico | cea-tema-tesis | cea-metodologia | cea-resultados | cea-sustentacion | cea-problema | portal-motion | portal-celular | portal-celular-buho | tut-tesista-h | tut-tesista-v | tut-asesor-h | tut-asesor-v | curso-ia | cea2-problema | cea2-objetivos | cea2-metodologia | cea2-encuesta | cea2-jurado | anuncio | tutorial | anuncio-negocios | tutorial-negocios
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

// Pestañas de la página: la serie del 11/11/2026 va en su propia pestaña; el resto, en «Videos anteriores».
const PESTANAS = [
  { id: 'normas-apa-7', titulo: 'Búho CEA te enseña · Normas APA 7' },
  { id: 'avimax', titulo: 'AviMax' },
  { id: 'jurado-nivel-3', titulo: 'El jurado pregunta · Nivel 3' },
  { id: 'jurado-nivel-2', titulo: 'El jurado pregunta · Nivel 2' },
  { id: 'app-del-portal', titulo: 'App del Portal' },
  { id: 'videos-11-11-2026', titulo: 'Videos 11/11/2026' },
  { id: 'anteriores', titulo: 'Videos anteriores' },
];

const GRUPOS = [
  { id: 'apa7', pestana: 'normas-apa-7', titulo: 'GROUP CEA · Búho CEA te enseña – Normas APA 7', icono: '/cea-isotipo.webp',
    zip: { slug: 'apa7-serie-completa', archivo: 'group-cea_apa7_serie-completa_01-11.zip', carpeta: 'GROUP-CEA_APA7', videos: Array.from({length: 11}, (_, i) => `apa7-${String(i + 1).padStart(2, '0')}`) },
    nota: 'Serie nueva de tutoriales animados para TikTok y Facebook Reels (9:16, 40 a 60 s) con el búho de GROUP CEA como protagonista: gancho, introducción, explicación con ejemplos visuales en tarjetas tipo documento (INCORRECTO ✗ / CORRECTO ✓, con letra tipo Times) y cierre con «¡Síguenos y comparte…!» y el logo. Más interactiva y contada como una historia: el búho narrador se mueve por la pantalla (se asoma, salta, se acerca en primer plano, revisa con su lupa), con profundidad (hojas de la tesis en 3D, tarjetas que llegan desde el fondo), sellos, casillas que se completan y contador de errores. Música nueva con instrumentos reales (piano eléctrico, marimba, kalimba, cuerdas, metales y batería). Autores, títulos y DOI son ilustrativos; cada universidad puede pedir requisitos adicionales. Serie completa: videos 1 al 11.' },
  { id: 'avimax', pestana: 'avimax', titulo: 'AviMax · Promoción y demo (avimax-by-dc.web.app)', icono: '/avimax-am.png',
    nota: 'Video horizontal 16:9 de unos 64 s, con historia y demo: Julio, un avicultor (personaje ficticio), descubre las bajas cuando el ciclo ya cerró; con AviMax crea el lote, registra el día desde el celular, ve los indicadores contra su meta y la alerta en rojo el mismo día. Usa la identidad de la web (tema oscuro, amarillo pollito, letra Inter y el logo «AM»), la captura real del panel de la demo, las fotos de la web y una música nueva. Voces: narradora y Julio.' },
  { id: 'jurado3', pestana: 'jurado-nivel-3', titulo: 'GROUP CEA · El jurado pregunta – Nivel 3 (tercera tanda)', icono: '/cea-isotipo.webp',
    nota: 'Tercera tanda, a partir del video viral del Nivel 2 (más de 60 mil vistas) y de su reporte: diálogos con voces distintas para el jurado, el tesista y el búho, los mismos personajes del video viral y un gancho exagerado «tipo meme» (apertura llamativa, zoom dramático, pánico, «ASÍ NO», grillos, el búho que congela el tiempo, rebobinado y «ASÍ SÍ»). Los 10 guiones, de 37 a 44 s. Cada video abre con un gancho distinto (cinta «¡ATENCIÓN!», fantasma «¿TU PROBLEMA EXISTE… O ES UN FANTASMA?», letrero de piso mojado, ventanas de error, noticiero, «DESAPROBÉ LA TESIS, PERO…», bomba, ratonera, «la pregunta del millón», señal de prohibido) y suma ilustraciones vectoriales y piezas 3D. Para bajarlos todos: 2 ZIP (videos 1 a 5 y 6 a 10; GitHub no acepta archivos de más de 100 MB), que al descomprimirlos quedan en la misma carpeta.',
    zip: [
      { slug: 'jurado-nivel-3-videos-01-05', etiqueta: 'Videos 1 a 5', archivo: 'group-cea_el-jurado-pregunta_nivel-3_videos-01-a-05.zip', carpeta: 'GROUP-CEA_El-jurado-pregunta_Nivel-3', fecha: [2026, 9, 21],
        videos: ['jurado3-01', 'jurado3-02', 'jurado3-03', 'jurado3-04', 'jurado3-05'] },
      { slug: 'jurado-nivel-3-videos-06-10', etiqueta: 'Videos 6 a 10', archivo: 'group-cea_el-jurado-pregunta_nivel-3_videos-06-a-10.zip', carpeta: 'GROUP-CEA_El-jurado-pregunta_Nivel-3', fecha: [2026, 9, 21],
        videos: ['jurado3-06', 'jurado3-07', 'jurado3-08', 'jurado3-09', 'jurado3-10'] },
    ] },
  { id: 'jurado2', pestana: 'jurado-nivel-2', titulo: 'GROUP CEA · El jurado pregunta: ¿qué responderías? – Nivel 2', icono: '/cea-isotipo.webp',
    nota: 'Serie nueva al estilo del video de ejemplo: escenas 2D con personas que interactúan (el jurado y el tesista), algunas piezas en 3D (three.js) y el búho de GROUP CEA de siempre como presentador, que también entra a la escena. Gancho, introducción, información útil, dos preguntas del jurado con su respuesta modelo en pantalla (orientativa) y cierre con el logo. Los 10 videos de la serie.' },
  { id: 'app', pestana: 'app-del-portal', titulo: 'GROUP CEA · App del Portal (APK y notificaciones)', icono: '/cea-isotipo.webp', nota: 'Dos tutoriales verticales de unos 45 s con las pantallas reales del portal V0.28 y las de Android: cómo instalar la APK (con el código QR o con el enlace que GROUP CEA le envía a cada cliente) y cómo funcionan las notificaciones para clientes y asesores.' },
  { id: 'jurado', pestana: 'videos-11-11-2026', titulo: 'GROUP CEA · El jurado pregunta: ¿qué responderías?', icono: '/cea-isotipo.webp',
    zip: { slug: 'jurado-11-11-2026', archivo: 'group-cea_el-jurado-pregunta_10-videos_11-11-2026.zip', carpeta: 'GROUP-CEA_El-jurado-pregunta_11-11-2026' },
    nota: 'Serie de 10 videos de 25 a 30 s con el búho: gancho, la pregunta del jurado, la respuesta modelo que se escribe palabra por palabra con la voz (cifras y ejemplos marcados como ilustrativos) y un consejo. Cierra con el logo y «Prepárate para responder con seguridad. CEA EXPLICA».' },
  { id: 'cea', titulo: 'GROUP CEA · Tesis', icono: '/cea-isotipo.webp', nota: 'Serie para tesistas con el búho de GROUP CEA: problema, marco teórico, tema, metodología, resultados y sustentación.' },
  { id: 'portal', titulo: 'GROUP CEA · Portal del Cliente', icono: '/cea-isotipo.webp', nota: 'Anuncio con las pantallas reales del portal (chat con el asesor, asistentes de IA y expediente): opción 2 con laptop y celular, opción 2 todo en el celular (la laptop como secundaria) y opción 3, en el celular con el búho.' },
  { id: 'tutoriales', titulo: 'GROUP CEA · Tutoriales del Portal', icono: '/cea-isotipo.webp', nota: 'Cómo se usa el portal, desde el ingreso, con sus pantallas reales y datos de ejemplo: un tutorial para la tesista y otro para el asesor, cada uno en horizontal (laptop) y en vertical (celular).' },
  { id: 'cursos', titulo: 'GROUP CEA · Cursos', icono: '/cea-isotipo.webp', nota: 'Promo del curso virtual «Aumenta tus ventas con inteligencia artificial» (15 de noviembre, con certificado de participación), con el estilo del flyer del curso.' },
  { id: 'cea2', titulo: 'GROUP CEA · Tesis 2', icono: '/cea-isotipo.webp', nota: 'Serie «CEA EXPLICA»: 5 tutoriales de 25 a 30 s con diseño nuevo (patrones de fondo, subtítulos sincronizados) que cierran con síguenos, guarda o comenta TESIS.' },
  { id: 'ferreteria', titulo: 'Manos a la Obra · Ferretería', icono: '/icono.png', app: true, nota: 'Don José, martillos, alicates y la lista de la Sra. Rosa.' },
  { id: 'negocios', titulo: 'Manos a la Obra · Cualquier negocio', icono: '/icono.png', app: true, nota: 'Bodega, boutique, librería, cafetería, botica…: la misma app en cualquier rubro.' },
];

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
    slug: 'apa7-07', grupo: 'apa7', tipo: 'Video 7 · semana 3', titulo: '¿Cómo citar una comunicación personal en APA 7?', portada: 2.0,
    archivo: 'group-cea_apa7-07_comunicacion-personal_47s_9x16.mp4',
    desc: 'Gancho STORYTIME con micrófono y ondas; entrevista, sobre y diálogo se convierten en una cita, y el búho recuerda que una entrevista no recuperable no se cita como un libro. El búho explica las comunicaciones no recuperables, presenta citas parentética y narrativa ilustrativas y recuerda que no van en la lista de referencias. Cierre con SÍGUENOS, COMPARTE y GROUP CEA.',
  },
  {
    slug: 'apa7-08', grupo: 'apa7', tipo: 'Video 8 · semana 3', titulo: '¿Todas tus citas aparecen en las referencias?', portada: 1.2,
    archivo: 'group-cea_apa7-08_citas-y-referencias_41s_9x16.mp4',
    desc: 'Última hora: dos hojas entran en escena; sus citas y referencias se emparejan y una queda sin pareja. Un sobre representa la excepción de comunicaciones personales. Ejemplos ilustrativos.',
  },
  {
    slug: 'apa7-09', grupo: 'apa7', tipo: 'Video 9 · semana 3', titulo: '¿Cómo elaborar la referencia de un libro?', portada: 1.2,
    archivo: 'group-cea_apa7-09_referencia-de-libro_46s_9x16.mp4',
    desc: 'Reto APA 7: las piezas vuelan desde un libro y construyen la referencia: autor, año, título en cursiva y editorial, sin ciudad. Incluye invitación a comentar. Ejemplo ilustrativo.',
  },
  {
    slug: 'apa7-10', grupo: 'apa7', tipo: 'Video 10 · semana 4', titulo: '¿Cómo colocar correctamente el DOI?', portada: 1.2,
    archivo: 'group-cea_apa7-10_como-escribir-el-doi_42s_9x16.mp4',
    desc: 'Alerta DOI: una etiqueta se corrige a formato URL; una hoja de artículo y una ficha ilustran el DOI en obras impresas y la necesidad de usar el DOI real. El enlace mostrado es ilustrativo.',
  },
  {
    slug: 'apa7-11', grupo: 'apa7', tipo: 'Video 11 · semana 4', titulo: '¿Cómo presentar tablas y figuras?', portada: 4.0,
    archivo: 'group-cea_apa7-11_tablas-y-figuras_55s_9x16.mp4',
    desc: 'Una tabla desordenada se recompone; sus piezas llegan una a una: número, título, contenido y nota. Después aparecen una figura, su orden y las menciones en el texto. Incluye invitación a comentar. Datos ilustrativos.',
  },
  {
    slug: 'avimax-promo', grupo: 'avimax', tipo: 'Promoción + demo · horizontal', titulo: 'AviMax: el lote te dice cómo va antes de que sea tarde', portada: 18.7, horizontal: true,
    archivo: 'avimax_promocion-demo_64s_16x9.mp4',
    desc: 'Gancho: «¿Ciento cincuenta y cuatro bajas… y recién me entero?» (cierre del ciclo, cuaderno con el total en rojo). El problema: cuaderno, planillas y Excel los domingos; el pico de bajas del día 18 se ve recién el día 42 («CICLO CERRADO»). Entra la marca con su lema. Demo en los tres pasos de la web: 01 crea el lote, 02 registra el día en el celular (bajas, alimento, peso; menos de 2 minutos), 03 decide con indicadores (la captura real del panel en 3D y sus filas en grande: mortalidad, conversión e IEP fuera de meta, 7/10). La alerta en rojo el mismo día y Julio: «¡Ahora sí lo veo a tiempo!». Engorde y ponedoras en un solo sistema (las fotos de la web), almacén de alimento y exportación a Excel. Beneficios con la nota de cifras ilustrativas de la web, el domingo en familia y el cierre con la demo y los dos WhatsApp.',
  },
  {
    slug: 'jurado3-01', grupo: 'jurado3', tipo: 'Video 1', titulo: '¿Por qué delimitaste tu investigación en ese lugar y no en otro?', portada: 0.5,
    archivo: 'group-cea_jurado3-01_delimitacion-del-lugar_41s_9x16.mp4',
    desc: '«¡ATENCIÓN!» desde el primer instante (sirena, velo rojo y cinta de precaución). El presidente revisa la tesis, levanta la mirada (brillo en los lentes) y pregunta; zoom dramático en escalones y ¡DUUUN!: el tesista en pánico (manos a la cara, «!?», «MODO PÁNICO: ACTIVADO») responde «porque allí me permitieron realizar las encuestas»; chicharra, sello «ASÍ NO» y grillos. El búho congela el tiempo («¡ALTO!»): ACCESO ≠ JUSTIFICACIÓN, CONTEXTO PERTINENTE → TU PROBLEMA DE INVESTIGACIÓN. Rebobinado y «ASÍ SÍ SE RESPONDE»: características del problema, contexto pertinente y objetivos; el jurado aprueba. Lección en formato meme: FACILIDAD DE ACCESO ✗ / JUSTIFICACIÓN CIENTÍFICA ✓. «¿Tu jurado también te preguntaría esto? Síguenos para prepararte.»',
  },
  {
    slug: 'jurado3-02', grupo: 'jurado3', tipo: 'Video 2', titulo: '¿Cómo sabe que su problema de investigación realmente existe?', portada: 0.5,
    archivo: 'group-cea_jurado3-02_realidad-problematica_42s_9x16.mp4',
    desc: '«ALERTA PARANORMAL: ¿TU PROBLEMA EXISTE… O ES UN FANTASMA?» desde el primer instante: un fantasma flota entre la niebla, se lanza a la cámara con la voz («¡buu!») y se esfuma girando. La secretaria revisa el capítulo I y pregunta qué evidencia tiene; zoom dramático y el tesista en pánico («ERROR 404: EVIDENCIA NO ENCONTRADA») responde que lo observó; rayón de disco, sello «ASÍ NO» con «FUENTE: CONFÍA EN MÍ». El búho congela el tiempo con su lupa: AFIRMACIÓN → EVIDENCIAS (datos, antecedentes, fuentes). Rebobinado y «ASÍ SÍ SE RESPONDE»: antecedentes documentales, información del contexto y evidencias de la situación → PROBLEMA FUNDAMENTADO. Lección: PERCEPCIÓN PERSONAL ✗ / PROBLEMA FUNDAMENTADO ✓. «Guarda este video para tu sustentación.»',
  },
  {
    slug: 'jurado3-03', grupo: 'jurado3', tipo: 'Video 3', titulo: '¿Por qué su investigación no tiene hipótesis?', portada: 0.5,
    archivo: 'group-cea_jurado3-03_hipotesis-segun-el-enfoque_44s_9x16.mp4',
    desc: '«¡CUIDADO! TESIS SIN HIPÓTESIS» en un letrero amarillo de piso mojado (con charco) que se resbala al salir. El vocal revisa la tesis: «no encuentro hipótesis, ¿por qué no las formuló?»; pánico «BUSCANDO HIPÓTESIS… 0 RESULTADOS», «pensé que todas las investigaciones debían tener hipótesis», sello «ASÍ NO · FUENTE: ME DIJERON» y grillos. El búho congela el tiempo («¡ALTO!» con «¡No necesariamente!»): documentos CUANTITATIVO y CUALITATIVO con «¿?», ENFOQUE · ALCANCE · DISEÑO · CRITERIOS. Rebobinado y «ASÍ SÍ SE RESPONDE»: características metodológicas, no corresponde formular hipótesis, objetivos y preguntas, conforme al diseño. Lección: INVENTAR HIPÓTESIS PARA RELLENAR ✗ / JUSTIFICAR TU DECISIÓN ✓. «¿Tu tesis necesita hipótesis? Coméntanos.»',
  },
  {
    slug: 'jurado3-04', grupo: 'jurado3', tipo: 'Video 4', titulo: '¿Cómo convirtió sus variables en algo que se puede medir?', portada: 0.5,
    archivo: 'group-cea_jurado3-04_operacionalizacion-de-variables_37s_9x16.mp4',
    desc: 'Ventanas de error que se cuelgan y dejan estela: «¡CUIDADO CUANDO SUSTENTES! El jurado te puede preguntar esto.», botones ACEPTAR / ENTRAR EN PÁNICO y avisos «VARIABLES NO MEDIBLES» y «JURADO.EXE PREGUNTANDO…»; sale como un televisor que se apaga. El presidente pregunta cómo convirtió sus variables en indicadores medibles; «CARGANDO RESPUESTA… 1 %», «elaboré algunas preguntas», sello «MÉTODO: AL TANTEO». El búho: «¡Te faltó explicar el proceso!» con cuatro huecos «?». «ASÍ SÍ»: escalera de bloques 3D VARIABLE → DIMENSIONES → INDICADORES → ÍTEMS y DEFINICIÓN OPERACIONAL. Lección: VARIABLES SOLO ESCRITAS ✗ / UNA FORMA DE MEDICIÓN ✓. «Síguenos para aprender metodología de investigación.»',
  },
  {
    slug: 'jurado3-05', grupo: 'jurado3', tipo: 'Video 5', titulo: '¿Cómo demuestra que su instrumento realmente mide lo que debe medir?', portada: 0.5,
    archivo: 'group-cea_jurado3-05_validez-del-instrumento_40s_9x16.mp4',
    desc: 'Noticiero «ÚLTIMA HORA · EN VIVO» con globo terráqueo, titular «SI EL JURADO TE PREGUNTA ESTO… NO RESPONDAS ASÍ» y cintillo que corre. La secretaria pregunta cómo demuestra que su cuestionario mide lo que debe medir; «VALIDEZ… ¿CON QUÉ SE COME?», «elaboré las preguntas de acuerdo con mi tema», «VALIDADO POR: YO MISMO». El búho: NO ES SUFICIENTE ✗ → VALIDEZ DEL INSTRUMENTO, con tres expertos que revisan el cuestionario (✓ ✓ ✓). «ASÍ SÍ»: proceso de validación, juicio de expertos, pertinencia · claridad · coherencia, procedimiento establecido. Lección: SOLO «BIEN REDACTADO» ✗ / VALIDEZ DEMOSTRADA ✓. «¿Ya validaste tu instrumento?»',
  },
  {
    slug: 'jurado3-06', grupo: 'jurado3', tipo: 'Video 6', titulo: '¿Por qué utilizó esa prueba estadística y no otra?', portada: 0.5,
    archivo: 'group-cea_jurado3-06_prueba-estadistica_37s_9x16.mp4',
    desc: '«STORYTIME: DESAPROBÉ LA TESIS, PERO…» (lo dice el tesista) con el sello rojo DESAPROBADO estampado sobre su tesis. El vocal pregunta por qué Spearman y no Pearson; «¿SPEARMAN? ¿PEARSON? ¿QUIÉNES SON?», «el programa estadístico me dio ese resultado», «FUENTE: EL PROGRAMA». El búho: computadora con la salida del software y barras 3D que crecen, CALCULA → TÚ JUSTIFICAS LA DECISIÓN. «ASÍ SÍ»: coeficiente de Spearman, la distribución de los datos frente a la curva normal, nivel de medición y supuestos evaluados. Lección: «EL PROGRAMA ME LA DIO» ✗ / JUSTIFICAR LA PRUEBA ✓. «La estadística también se defiende.»',
  },
  {
    slug: 'jurado3-07', grupo: 'jurado3', tipo: 'Video 7', titulo: '¿Qué hizo para proteger la información de sus participantes?', portada: 0.5,
    archivo: 'group-cea_jurado3-07_etica-y-participantes_40s_9x16.mp4',
    desc: 'Bomba con la mecha encendida: «¡POR ESTA RESPUESTA TE PUEDEN DESAPROBAR!»; explota justo en el corte. El presidente pregunta cómo garantizó que los participantes no fueran perjudicados; «¿ÉTICA? NO ESTABA EN EL TEMARIO», «solo les pedí que respondieran las encuestas», «PROTOCOLO: NINGUNO». El búho: consentimiento informado que se marca y se firma, candado 3D que se cierra, DERECHOS e INFORMACIÓN. «ASÍ SÍ»: propósito informado, participación voluntaria, confidencialidad y disposiciones éticas. Lección: SOLO OBTENER DATOS ✗ / RESPETAR A LOS PARTICIPANTES ✓. «La ética también forma parte de tu tesis.»',
  },
  {
    slug: 'jurado3-08', grupo: 'jurado3', tipo: 'Video 8', titulo: '¿Qué haría si otro investigador obtiene resultados diferentes a los suyos?', portada: 0.5,
    archivo: 'group-cea_jurado3-08_resultados-diferentes_44s_9x16.mp4',
    desc: 'Ratonera con una tesis de carnada: «¡CUIDADO, TESISTA! ESTA PREGUNTA TIENE TRAMPA»; se dispara con «¡CLAC!». El vocal pregunta si resultados distintos significan que su investigación está equivocada; «CEREBRO.EXE DEJÓ DE FUNCIONAR», «creo que sí…», «CONCLUSIÓN: APRESURADA». El búho («¡No necesariamente!»): dos grupos de participantes en contextos distintos (ciudad y campo, ≠) y MUESTRAS · CONTEXTOS · PROCEDIMIENTOS · CONDICIONES. «ASÍ SÍ»: analizar las diferencias, metodología y contexto, sin asumir un error. Lección: SIEMPRE LOS MISMOS RESULTADOS ✗ / INTERPRETAR CON RIGOR ✓. «¿Te han preguntado algo parecido?»',
  },
  {
    slug: 'jurado3-09', grupo: 'jurado3', tipo: 'Video 9', titulo: '¿Cuál es el verdadero aporte de su investigación?', portada: 0.5,
    archivo: 'group-cea_jurado3-09_aporte-de-la-investigacion_43s_9x16.mp4',
    desc: 'Concurso de TV: «LA PREGUNTA DEL MILLÓN · ¿LA SABRÍAS RESPONDER?» con focos cruzados y monedas de S/ que caen. El presidente pide explicar el verdadero aporte; «MODO: RESPUESTA GENÉRICA», «aporta más conocimiento sobre el tema», «APORTE: MUY GENÉRICO». El búho: la institución y un foco 3D que se enciende con «conocimiento»; CONOCIMIENTO · UTILIDAD · CONTRIBUCIÓN. «ASÍ SÍ»: evidencia sobre el problema, comprender las variables, referencia para decidir. Lección: INVESTIGAR UN TEMA ✗ / GENERAR UN APORTE ✓. «¿Cuál es el aporte de tu tesis?»',
  },
  {
    slug: 'jurado3-10', grupo: 'jurado3', tipo: 'Video 10', titulo: '¿Cuál es la mayor limitación de su investigación?', portada: 0.5,
    archivo: 'group-cea_jurado3-10_limitaciones-del-estudio_44s_9x16.mp4',
    desc: 'Señal de prohibido sobre un globo de diálogo: «NUNCA DIGAS ESTO EN TU SUSTENTACIÓN» (se sacude con un «no-no» y sale volando hacia la cámara). La secretaria pregunta por la principal limitación; «¿LIMITACIONES? MI TESIS ES PERFECTA», «ninguna, profesora», «TESIS PERFECTA: NO EXISTE». El búho («¡Cuidado!»): advertencia y lupa 3D, RECONOCER UNA LIMITACIÓN ≠ INVESTIGACIÓN DEFICIENTE (tachada). «ASÍ SÍ»: acceso restringido, ajuste en la recolección, criterios respetados y considerada al interpretar. Lección: «NINGUNA LIMITACIÓN» ✗ / HASTA DÓNDE LLEGAN TUS DATOS ✓. «Prepárate para las preguntas difíciles. GROUP CEA.»',
  },
  {
    slug: 'jurado2-01', grupo: 'jurado2', tipo: 'Video 1', titulo: '¿En qué teorías se sustenta tu investigación?', portada: 17.6,
    archivo: 'group-cea_jurado2-01_teorias-de-tu-investigacion_45s_9x16.mp4',
    desc: 'En la sala de sustentación el jurado reacciona al «¡Cuidado!» y sube el libro 3D TEORÍAS; de noche, el búho salta a los libros del escritorio del tesista y le abre la tesis en el marco teórico; el tesista expone (teoría → variable); el presidente y luego el vocal preguntan por qué esa teoría y por qué ese autor; respuestas modelo con sus claves (fundamentos, respaldo conceptual, pertinencia, enfoque) mientras el jurado asiente, y «Guarda este video» con aplausos. Música nueva.',
  },
  {
    slug: 'jurado2-02', grupo: 'jurado2', tipo: 'Video 2', titulo: '¿Cuál es la diferencia entre tu hipótesis general y las específicas?', portada: 14.2,
    archivo: 'group-cea_jurado2-02_hipotesis-general-y-especificas_43s_9x16.mp4',
    desc: 'Con otras personas (la tesista de coleta, la presidenta, el secretario y el vocal) y ritmo tranquilo: dos documentos 3D se cruzan los títulos (sello «¡ERROR!»), los focos de la sala se encienden y aparece el «?»; de noche caen los recuadros GENERAL vs ESPECÍFICAS y se enciende la bombilla; en la pantalla, PROBLEMA GENERAL ⛓ HIPÓTESIS GENERAL, que se divide en HE1-HE3, cada una encadenada a su problema específico; la presidenta pregunta y se ilumina la general; respuesta modelo: CALIDAD DEL SERVICIO ↔ SATISFACCIÓN DEL CLIENTE con un arco de luz; el vocal pregunta, la variable se divide en dos dimensiones (HE1, HE2) y cada una se vincula con su problema; el jurado aprueba y GENERAL y ESPECÍFICAS se resaltan en el cierre.',
  },
  {
    slug: 'jurado2-03', grupo: 'jurado2', tipo: 'Video 3', titulo: '¿Cómo operacionalizaste tus variables?', portada: 12.7,
    archivo: 'group-cea_jurado2-03_operacionalizacion-de-variables_42s_9x16.mp4',
    desc: 'Tesista de pelo rizado y lentes. La losa 3D VARIABLE se transforma en dimensiones, indicadores y preguntas; la matriz de operacionalización se arma de noche; en la pantalla, VARIABLE → DIMENSIÓN → INDICADOR (se mide u observa); el presidente pregunta cómo identificó las dimensiones; respuesta modelo: la variable se conecta con sus dimensiones desde la definición conceptual y los fundamentos teóricos; la secretaria pregunta por el instrumento: el indicador se vuelve un ítem del cuestionario.',
  },
  {
    slug: 'jurado2-04', grupo: 'jurado2', tipo: 'Video 4', titulo: '¿Qué criterios utilizaste para seleccionar a tus participantes?', portada: 13.1,
    archivo: 'group-cea_jurado2-04_criterios-de-seleccion_45s_9x16.mp4',
    desc: 'Tesista de melena negra. Siluetas de participantes y algunas quedan fuera del círculo; listas de inclusión y exclusión; se iluminan CRITERIOS DE INCLUSIÓN y DE EXCLUSIÓN; la presidenta pregunta y la lupa 3D destaca a un participante; respuesta modelo: requisitos conectados con los objetivos; el vocal pregunta por los excluidos: un participante sale del grupo y la lista de condiciones no cumplidas.',
  },
  {
    slug: 'jurado2-05', grupo: 'jurado2', tipo: 'Video 5', titulo: '¿Cómo garantizaste la ética en tu investigación?', portada: 13.5,
    archivo: 'group-cea_jurado2-05_etica-en-la-investigacion_45s_9x16.mp4',
    desc: 'Tesista de saco azul. El documento recibe el sello ÉTICA y aparece el candado 3D; consentimiento, privacidad y confidencialidad; el candado protege la base de datos y el consentimiento; respuesta modelo: el consentimiento se firma con la marca VOLUNTARIO; la base de datos se cierra con el candado y los datos quedan codificados y protegidos.',
  },
  {
    slug: 'jurado2-06', grupo: 'jurado2', tipo: 'Video 6', titulo: '¿Por qué utilizaste esa prueba estadística?', portada: 12.1,
    archivo: 'group-cea_jurado2-06_prueba-estadistica_41s_9x16.mp4',
    desc: 'Tesista de moño y lentes. Varias pruebas estadísticas y SPEARMAN queda resaltada; la base de datos se vuelve un gráfico; la prueba depende de objetivos, variables y supuestos; Spearman o Pearson; respuesta modelo: dispersión por rangos con tendencia monotónica; la distribución de los datos; nivel de medición, distribución y supuestos, con las barras 3D.',
  },
  {
    slug: 'jurado2-07', grupo: 'jurado2', tipo: 'Video 7', titulo: '¿Qué significa el valor p en tus resultados?', portada: 11.8,
    archivo: 'group-cea_jurado2-07_valor-p_45s_9x16.mp4',
    desc: 'Tesista de barba castaña. p = 0.03 en grande y dorado (3D); la tabla resalta el valor p; la línea de referencia en 0.05; p = 0.03 frente a 0.05; respuesta modelo: el valor queda debajo de 0.05 (evidencia para rechazar H0); ¿100 %?: la advertencia 3D junto a «aporta evidencia, no es certeza absoluta ni mide la importancia del efecto».',
  },
  {
    slug: 'jurado2-08', grupo: 'jurado2', tipo: 'Video 8', titulo: '¿Por qué tus resultados son diferentes a los de otros autores?', portada: 13.7,
    archivo: 'group-cea_jurado2-08_resultados-diferentes-a-otros-autores_45s_9x16.mp4',
    desc: 'Tesista de coleta. Dos gráficos 3D con resultados distintos; dos estudios y una lupa; se comparan población, contexto y metodología; dos resultados contradictorios; respuesta modelo: cada resultado con su muestra y contexto; la lupa 3D sobre dos artículos; procedimiento, calidad de los datos y análisis, con el escudo 3D.',
  },
  {
    slug: 'jurado2-09', grupo: 'jurado2', tipo: 'Video 9', titulo: '¿Por qué tus conclusiones deben responder a tus objetivos?', portada: 12.3,
    archivo: 'group-cea_jurado2-09_conclusiones-y-objetivos_44s_9x16.mp4',
    desc: 'Tesista de lentes marrones. OBJETIVO y CONCLUSIÓN desconectados con la advertencia 3D y alerta roja; objetivo → resultado → conclusión; cada objetivo con su resultado y conclusión; se ilumina el objetivo general; respuesta modelo: la conclusión general sustentada por el resultado principal y el objetivo general; copia = repetición; la tabla se vuelve una interpretación breve.',
  },
  {
    slug: 'jurado2-10', grupo: 'jurado2', tipo: 'Video 10', titulo: '¿Hasta dónde puedes generalizar los resultados de tu investigación?', portada: 12.3,
    archivo: 'group-cea_jurado2-10_generalizar-resultados_45s_9x16.mp4',
    desc: 'Tesista de pelo rizado. Una muestra pequeña y una flecha hacia toda la población que se detiene con la advertencia 3D; muestra y población; diseño, muestreo y participantes; ¿otras poblaciones?; respuesta modelo: la población y las condiciones estudiadas; otra institución y el «?»; dos contextos que se comparan.',
  },
  {
    slug: 'app-instalar', grupo: 'app', tipo: 'Instalar la app', titulo: 'Cómo instalar la app del Portal (APK)', portada: 7.8,
    archivo: 'group-cea_app-portal-instalar-apk_45s_9x16.mp4',
    desc: 'Descarga con el código QR (escaneable desde el video) o con el enlace que GROUP CEA envía; permitir esta fuente e instalar; ingreso con correo y contraseña; permiso de notificaciones y «Este dispositivo está vinculado»; aviso «Hay una versión nueva disponible» → Actualizar. Cierra con el QR, el enlace y el WhatsApp.',
  },
  {
    slug: 'app-notificaciones', grupo: 'app', tipo: 'Notificaciones', titulo: 'Notificaciones del Portal para clientes y asesores', portada: 3.4,
    archivo: 'group-cea_app-portal-notificaciones_46s_9x16.mp4',
    desc: 'En la app se activan solas; en el navegador, «Activar» en el aviso o en Mi Cuenta. Cliente: mensaje del asesor, avance publicado y pago registrado. Asesor: solo mensajes y comentarios de su tesista (nada de pagos). Tocar el aviso abre el chat; «Enviar prueba» y cómo volver a permitirlas si se bloquearon.',
  },
  {
    slug: 'jurado-01', grupo: 'jurado', tipo: 'Video 1', titulo: '¿Por qué elegiste este tema?', portada: 8.45,
    archivo: 'group-cea_jurado-01_por-que-elegiste-este-tema_29s_9x16.mp4',
    desc: 'La tesis recibe un sello rojo de interrogación («¡Cuidado!») y te quedas sin palabras; la pregunta sale de un micrófono en un globo; la respuesta enciende Problemática → Importancia → Aporte, y el consejo ilumina problema, importancia y motivación.',
  },
  {
    slug: 'jurado-02', grupo: 'jurado', tipo: 'Video 2', titulo: '¿Cuál es el aporte de tu investigación?', portada: 7.1,
    archivo: 'group-cea_jurado-02_aporte-de-tu-investigacion_27s_9x16.mp4',
    desc: 'Objetivo ≠ aporte junto a un signo de interrogación gigante; la pregunta en un monitor; documentos, un gráfico de dispersión y las palabras clave (evidencia, relación, comprensión, referencia); consejo: no repitas tu objetivo, explica el conocimiento que aportas.',
  },
  {
    slug: 'jurado-03', grupo: 'jurado', tipo: 'Video 3', titulo: '¿Por qué elegiste ese tipo de investigación?', portada: 7.2,
    archivo: 'group-cea_jurado-03_tipo-de-investigacion_27s_9x16.mp4',
    desc: 'Descriptiva, correlacional y explicativa: el selector se detiene en correlacional y la lupa del jurado lo nota; la pregunta en una diapositiva; calidad del servicio y satisfacción del cliente unidas por una línea (ejemplo ilustrativo), sin manipular variables.',
  },
  {
    slug: 'jurado-04', grupo: 'jurado', tipo: 'Video 4', titulo: '¿Por qué elegiste el enfoque cuantitativo?', portada: 7.45,
    archivo: 'group-cea_jurado-04_enfoque-cuantitativo_26s_9x16.mp4',
    desc: 'La encuesta se vuelve números y gráficos, y «¿porque sí?» queda tachado; la pregunta sobre fondo azul; encuesta → base de datos → gráfico estadístico para responder a los objetivos; consejo: medición, datos y análisis estadístico.',
  },
  {
    slug: 'jurado-05', grupo: 'jurado', tipo: 'Video 5', titulo: '¿Cómo determinaste tu población y muestra?', portada: 7.75,
    archivo: 'group-cea_jurado-05_poblacion-y-muestra_28s_9x16.mp4',
    desc: 'Una multitud de íconos se reduce a un grupo pequeño; la pregunta en la pantalla del proyector; población ilustrativa de 200 y muestra de 132 (los puntos se vuelven dorados) y el procedimiento de muestreo; consejo: población, muestra y muestreo.',
  },
  {
    slug: 'jurado-06', grupo: 'jurado', tipo: 'Video 6', titulo: '¿Qué técnica e instrumento utilizaste?', portada: 7.9,
    archivo: 'group-cea_jurado-06_tecnica-e-instrumento_27s_9x16.mp4',
    desc: 'Encuesta y cuestionario se intercambian de lugar (¡no los confundas!); la pregunta desde la mesa del jurado (presidente, secretario y vocal, sin personas); la encuesta (técnica) se conecta con el cuestionario (instrumento); técnica = procedimiento, instrumento = herramienta.',
  },
  {
    slug: 'jurado-07', grupo: 'jurado', tipo: 'Video 7', titulo: '¿Cómo validaste tu instrumento?', portada: 6.9,
    archivo: 'group-cea_jurado-07_validacion-del-instrumento_27s_9x16.mp4',
    desc: 'El cuestionario recibe un sello de aprobación; la pregunta sobre el instrumento; los expertos revisan claridad, pertinencia y coherencia (si usaste juicio de expertos); consejo con dos sellos: validez ≠ confiabilidad.',
  },
  {
    slug: 'jurado-08', grupo: 'jurado', tipo: 'Video 8', titulo: '¿Qué significan los resultados de tu investigación?', portada: 6.85,
    archivo: 'group-cea_jurado-08_resultados_27s_9x16.mp4',
    desc: 'El gráfico se transforma en un signo de interrogación (¡interprétalos!); la pregunta en un monitor; 70 % de satisfacción alta resaltado como dato ilustrativo y tendencia favorable; consejo: el gráfico se conecta con la conclusión y tus objetivos.',
  },
  {
    slug: 'jurado-09', grupo: 'jurado', tipo: 'Video 9', titulo: '¿Cuáles fueron las limitaciones de tu investigación?', portada: 7.55,
    archivo: 'group-cea_jurado-09_limitaciones_27s_9x16.mp4',
    desc: 'Tu investigación avanza por un camino y choca con un obstáculo; la pregunta desde la mesa del jurado; el calendario pasa de horarios no disponibles a horarios coordinados; consejo: limitación real → solución.',
  },
  {
    slug: 'jurado-10', grupo: 'jurado', tipo: 'Video 10', titulo: '¿Qué mejorarías si volvieras a realizar tu investigación?', portada: 7.7,
    archivo: 'group-cea_jurado-10_que-mejorarias_27s_9x16.mp4',
    desc: 'La tesis terminada se rebobina y aparece una oportunidad de mejora; la pregunta sobre fondo azul marino; el cronograma se reorganiza y el análisis gana tiempo; consejo: reflexión y mejora.',
  },
  {
    slug: 'cea-marco-teorico', grupo: 'cea', tipo: 'Video 1', titulo: '¿Cómo elaborar un marco teórico?', portada: 5.4,
    archivo: 'group-cea_marco-teorico_44s_9x16.mp4',
    desc: 'El búho acompaña los 3 pasos: antecedentes, bases teóricas y conceptos clave; cierra con el logo, el WhatsApp 997 489 442 y grupoceaperu.com.',
  },
  {
    slug: 'cea-tema-tesis', grupo: 'cea', tipo: 'Video 2', titulo: '¿Cómo elegir el tema de tu tesis?', portada: 2.3,
    archivo: 'group-cea_tema-tesis_45s_9x16.mp4',
    desc: 'De la lluvia de ideas al tema delimitado: identifica un problema, verifica la información y pásalo por el embudo (fenómeno, población, lugar, periodo).',
  },
  {
    slug: 'cea-metodologia', grupo: 'cea', tipo: 'Video 3', titulo: '¿Cómo elegir la metodología de tu tesis?', portada: 3.4,
    archivo: 'group-cea_metodologia_44s_9x16.mp4',
    desc: 'Tu pregunta se divide en dos rutas: cuantitativa (datos, gráficos y estadística) o cualitativa (entrevistas y categorías); cuatro criterios te ayudan a elegir con criterio.',
  },
  {
    slug: 'cea-resultados', grupo: 'cea', tipo: 'Video 4', titulo: '¿Cómo analizar los resultados de tu tesis?', portada: 4.6,
    archivo: 'group-cea_resultados_44s_9x16.mp4',
    desc: 'De los datos desordenados a la hoja de cálculo: organiza y codifica, elige el análisis (descriptivo o inferencial) y conecta cada resultado con tu objetivo y tu conclusión.',
  },
  {
    slug: 'cea-sustentacion', grupo: 'cea', tipo: 'Video 5', titulo: '¿Cómo prepararte para sustentar tu tesis?', portada: 3.2,
    archivo: 'group-cea_sustentacion_44s_9x16.mp4',
    desc: 'Domina tu investigación, limpia tus diapositivas y ensaya las preguntas del jurado (argumento, evidencia y conclusión, dentro del tiempo); cierra con los servicios de GROUP CEA y «¡Escríbenos!».',
  },
  {
    slug: 'cea-problema', grupo: 'cea', tipo: 'Video 6', titulo: '¿Cómo formular el problema de tu tesis?', portada: 2.4,
    archivo: 'group-cea_problema_40s_9x16.mp4',
    desc: 'Un mismo ejemplo en tres pasos: identifica la situación (datos, dificultades y hechos), conviértela en una pregunta clara y comprueba que el objetivo general sea coherente con ella.',
  },
  {
    slug: 'portal-motion', grupo: 'portal', tipo: 'Opción 2 · laptop', titulo: 'Portal del Cliente · motion graphics', portada: 6.9,
    archivo: 'group-cea_portal-cliente_motion_40s_9x16.mp4',
    desc: 'Anuncio con tipografía cinética, laptop y celular: chatea con tu asesor, comparte archivos, asistentes de IA y tu avance, fecha de entrega y versiones en un solo lugar. Cierra con «¿Aún no tienes acceso?», el WhatsApp y «Tu asesor, siempre cerca».',
  },
  {
    slug: 'portal-celular', grupo: 'portal', tipo: 'Opción 2 · celular', titulo: 'Portal del Cliente · todo en el celular', portada: 9.5,
    archivo: 'group-cea_portal-cliente_celular_40s_9x16.mp4',
    desc: 'La misma locución con el portal a pantalla completa en el celular: la página baja hasta tu ruta paso a paso y tu asesor, mensajes con archivos y respuestas en un mismo hilo, asistentes de IA y tu avance, fecha de entrega y versiones. La laptop aparece como opción secundaria («También en tu computadora»).',
  },
  {
    slug: 'portal-celular-buho', grupo: 'portal', tipo: 'Opción 3 · celular con el búho', titulo: 'Portal del Cliente · el búho en el celular', portada: 13.4,
    archivo: 'group-cea_portal-cliente_celular-buho_40s_9x16.mp4',
    desc: 'El mismo recorrido en el celular, presentado por el búho de GROUP CEA desde la esquina: habla con la locución, cambia de expresión de vez en cuando y en el cierre se pone el birrete y dice «¡Escríbenos!».',
  },
  {
    slug: 'tut-tesista-h', grupo: 'tutoriales', tipo: 'Tesista · horizontal', titulo: 'Tutorial del Portal del Cliente · laptop', portada: 10.6, horizontal: true,
    archivo: 'group-cea_tutorial-portal-tesista_56s_16x9.mp4',
    desc: 'Paso a paso en la laptop, con cursor y acercamientos: ingreso, Mi Expediente (avance, días para la entrega, ruta académica y asesor), Avances de mi Tesis (modo sepia, Word o PDF y observaciones), Baúl de Archivos, Mis Pagos y voucher, Mensajes con notas de voz y Resumen Inteligente, Mi Cuenta y el buscador. Cierra con «¿Tienes dudas?» y el WhatsApp.',
  },
  {
    slug: 'tut-tesista-v', grupo: 'tutoriales', tipo: 'Tesista · vertical', titulo: 'Tutorial del Portal del Cliente · celular', portada: 19.2,
    archivo: 'group-cea_tutorial-portal-tesista_56s_9x16.mp4',
    desc: 'El mismo recorrido en el celular, con toques y el menú ☰: la hoja de la tesis y la tabla de cuotas (más anchas que la pantalla) se amplían flotando sobre el teléfono.',
  },
  {
    slug: 'tut-asesor-h', grupo: 'tutoriales', tipo: 'Asesor · horizontal', titulo: 'Tutorial del Portal del Asesor · laptop', portada: 25.7, horizontal: true,
    archivo: 'group-cea_tutorial-portal-asesor_56s_16x9.mp4',
    desc: 'Ingreso y Mis Proyectos (avance, semáforo, mensajes sin leer, filtros y buscador), ficha del proyecto, Editor de Tesis APA 7 (estilos, índice, referencias y comentarios), publicar un avance visible (así lo ve el tesista) y el cronograma, Mensajes con Resumen Inteligente y Mi Cuenta.',
  },
  {
    slug: 'tut-asesor-v', grupo: 'tutoriales', tipo: 'Asesor · vertical', titulo: 'Tutorial del Portal del Asesor · celular', portada: 33.7,
    archivo: 'group-cea_tutorial-portal-asesor_56s_9x16.mp4',
    desc: 'El mismo recorrido en el celular: la cartera, la ficha, el editor en modo móvil con su panel (índice, referencias, comentarios y versiones con el cronograma), publicar, la bandeja de mensajes y Mi Cuenta.',
  },
  {
    slug: 'curso-ia', grupo: 'cursos', tipo: 'Promo', titulo: 'Curso «Aumenta tus ventas con IA»', portada: 10.1,
    archivo: 'group-cea_curso-ia-ventas_44s_9x16.mp4',
    desc: 'Promo dinámica en motion graphics: gancho con los cuatro íconos del flyer, título del curso, las 10 sesiones del temario (publicidad, WhatsApp, inventario, asistentes de IA con ética y el plan de 7 días), para quién es, 15 de noviembre · virtual · certificado, y cierre con «¡Inscríbete ahora!» y el WhatsApp 997 489 442.',
  },
  {
    slug: 'cea2-problema', grupo: 'cea2', tipo: 'Tutorial 1', titulo: 'Cómo formular el problema de tu tesis', portada: 3.0,
    archivo: 'group-cea-tesis2_problema_27s_9x16.mp4',
    desc: 'Tres pasos: identifica una situación real (dato, dificultad y hecho), conviértela en una pregunta clara y específica, y comprueba que tu objetivo general sea coherente con ella.',
  },
  {
    slug: 'cea2-objetivos', grupo: 'cea2', tipo: 'Tutorial 2', titulo: 'Objetivo general y objetivos específicos', portada: 4.6,
    archivo: 'group-cea-tesis2_objetivos_27s_9x16.mp4',
    desc: 'El general es el propósito principal; los específicos son los pasos para alcanzarlo (identificar, medir, establecer) y deben ser coherentes con tu problema.',
  },
  {
    slug: 'cea2-metodologia', grupo: 'cea2', tipo: 'Tutorial 3', titulo: '¿Qué responder si el jurado cuestiona tu metodología?', portada: 4.8,
    archivo: 'group-cea-tesis2_metodologia_27s_9x16.mp4',
    desc: 'Relaciona tus objetivos con los datos que necesitabas: por ejemplo, un enfoque cuantitativo para medir la satisfacción con datos numéricos. Comprende, justifica y responde.',
  },
  {
    slug: 'cea2-encuesta', grupo: 'cea2', tipo: 'Tutorial 4', titulo: 'Cómo saber si tu tesis necesita una encuesta', portada: 4.4,
    archivo: 'group-cea-tesis2_encuesta_28s_9x16.mp4',
    desc: 'Encuesta para respuestas estandarizadas y variables; entrevista para experiencias y opiniones en profundidad. Elige según tus objetivos, tu enfoque y la información que necesitas.',
  },
  {
    slug: 'cea2-jurado', grupo: 'cea2', tipo: 'Tutorial 5', titulo: 'Cómo prepararte para responder al jurado', portada: 4.6,
    archivo: 'group-cea-tesis2_jurado_28s_9x16.mp4',
    desc: 'Repasa el problema y su relevancia, justifica tu metodología y explica tus resultados, y haz un simulacro en voz alta antes de sustentar.',
  },
  {
    slug: 'anuncio', grupo: 'ferreteria', tipo: 'Anuncio', titulo: 'Anuncio · ferretería', portada: 6.9,
    archivo: 'manos-a-la-obra_anuncio-ferreteria_35s_9x16.mp4',
    desc: 'Del cuaderno que no cuadra a la venta por voz, la foto de la lista, el cobro y el WhatsApp.',
  },
  {
    slug: 'tutorial', grupo: 'ferreteria', tipo: 'Tutorial', titulo: 'Tutorial «Así funciona» · ferretería', portada: 8.3,
    archivo: 'manos-a-la-obra_tutorial-ferreteria_39s_9x16.mp4',
    desc: 'Los 5 pasos de la app: productos con foto, lista del cliente, venta hablando, boleta en PDF y stock.',
  },
  {
    slug: 'anuncio-negocios', grupo: 'negocios', tipo: 'Anuncio', titulo: 'Anuncio · cualquier negocio', portada: 7.3,
    archivo: 'manos-a-la-obra_anuncio-negocios_35s_9x16.mp4',
    desc: 'La misma historia con ejemplos de varios rubros: cafetería, librería, bodega…',
  },
  {
    slug: 'tutorial-negocios', grupo: 'negocios', tipo: 'Tutorial', titulo: 'Tutorial «Así funciona» · cualquier negocio', portada: 9.6,
    archivo: 'manos-a-la-obra_tutorial-negocios_39s_9x16.mp4',
    desc: 'Los 5 pasos, cada uno en una tienda distinta: boutique, librería y cafetería.',
  },
];
const POR_SLUG = new Map(VIDEOS.map((v) => [v.slug, v]));
const ALIAS = { 'video.mp4': 'anuncio.mp4', 'poster.jpg': 'anuncio.jpg', 'favicon.ico': 'icono.png' };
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
/** El catálogo conserva los videos eliminados de la rama; la página solo muestra los que tienen su MP4 en export/. */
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
<title>Videos · Manos a la Obra y GROUP CEA</title>
<meta name="theme-color" content="#46332B">
<link rel="icon" href="/icono.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Videos · Manos a la Obra y GROUP CEA">
<meta property="og:description" content="Videos 11/11/2026: GROUP CEA · El jurado pregunta (10 videos con el búho) · Videos anteriores: Tesis, Portal del Cliente, tutoriales del portal, cursos, Tesis 2 (CEA EXPLICA) y Manos a la Obra.">
<meta property="og:image" content="${esc(origen(req))}/poster.jpg">
<script>document.documentElement.classList.add('js')</script>
<style>${CSS}</style>
</head>
<body>
<header>
  <div class="marca">
    <span class="icono"><img src="/icono.png" alt="" onerror="this.parentNode.remove()"></span>
    <div>
      <h1>Videos promocionales</h1>
      <p class="sub">Manos a la Obra · GROUP CEA — verticales 9:16 (y tutoriales también en 16:9), voz en español</p>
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
