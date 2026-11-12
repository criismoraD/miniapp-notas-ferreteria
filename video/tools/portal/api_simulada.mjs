// API simulada del Portal del Cliente de GROUP CEA (solo para capturar pantallas del frontend real).
//
//   node tools/portal/api_simulada.mjs        → http://127.0.0.1:8000
//
// El frontend (VIDEO_portal, `npm run dev` con VITE_API_BASE_URL=http://127.0.0.1:8000) habla con este servidor
// como si fuera el backend del sistema integral. Datos de ejemplo ficticios (tesista, asesor, universidad,
// mensajes, cursos); el portal no se modifica.
//
// Escenarios (según el token del portal, que capturas.mjs deja en localStorage):
//   «demo»         → datos de los anuncios del portal (sin cambios)
//   «tut-tesista»  → tutorial, vista de la tesista (tools/portal/datos_tutorial.mjs)
//   «tut-asesor»   → tutorial, vista del asesor: cartera, ficha, editor de tesis APA 7 y bandeja de mensajes
import http from 'node:http';
import * as TUT from './datos_tutorial.mjs';

const PORT = Number(process.env.PORT) || 8000;
const AHORA = new Date('2026-10-30T19:20:00-05:00');
const hace = (min) => new Date(AHORA.getTime() - min * 60000).toISOString();

const TESISTA = { id: 101, email: 'valeria.rojas@correo.com', nombre_usuario: 'Valeria Rojas', rol: 'ROLE_CLIENT' };
const ASESOR = { id: 205, nombre: 'Mg. Carlos Medina' };

const EXPEDIENTE = {
  tiene_expediente: true,
  proyecto_id: 77,
  codigo_expediente: 'EXP-2026-0148',
  cliente_nombre: 'Valeria Rojas Quispe',
  nombre_completo: 'Valeria Rojas Quispe',
  universidad: 'Universidad Andina del Pacífico',
  carrera: 'Administración de Empresas',
  grado_requerido: 'TITULO',
  titulo_tesis: 'Calidad del servicio y satisfacción del cliente en una empresa comercial de Chiclayo, 2026',
  tema_tesis: 'Calidad del servicio y satisfacción del cliente',
  porcentaje_avance: 68,
  estado_etiqueta: 'En desarrollo',
  semaforo: { color: 'verde', etiqueta: 'Al día' },
  fecha_limite: '2026-12-18',
  asesor: {
    nombre_completo: 'Mg. Carlos Medina Torres',
    especialidad_carrera: 'Administración y Gestión',
    grado_maximo: 'MAESTRIA',
    horario_disponibilidad: 'Lunes a viernes · 9:00 a 18:00',
  },
  versiones_publicadas: [
    { id: 3, numero_version: 3, capitulo_o_hito: 'Capítulo III · Metodología', fecha_entrega_real: '2026-10-24', created_at: '2026-10-24T10:00:00-05:00', archivo_url: '#' },
    { id: 2, numero_version: 2, capitulo_o_hito: 'Capítulo II · Marco teórico', fecha_entrega_real: '2026-10-02', created_at: '2026-10-02T10:00:00-05:00', archivo_url: '#' },
    { id: 1, numero_version: 1, capitulo_o_hito: 'Capítulo I · Problema de investigación', fecha_entrega_real: '2026-09-12', created_at: '2026-09-12T10:00:00-05:00', archivo_url: '#' },
  ],
  avances_visibles: 3,
  servicios_plus: { psicologia: true, diapositivas: true, simulaciones_jurado: 2 },
};

const msg = (id, autor, contenido, min, archivo = null) => ({
  id,
  contenido,
  autor_id: autor === 'asesor' ? ASESOR.id : TESISTA.id,
  autor_nombre: autor === 'asesor' ? ASESOR.nombre : TESISTA.nombre_usuario,
  autor_rol: autor === 'asesor' ? 'ROLE_ADVISOR' : 'ROLE_CLIENT',
  created_at: hace(min),
  editado: false,
  tiene_archivo: Boolean(archivo),
  archivo_nombre: archivo?.nombre ?? null,
  archivo_extension: archivo?.ext ?? null,
  archivo_tamano: archivo?.tam ?? null,
  archivo_previsualizable: false,
});

let MENSAJES = [
  msg(1, 'asesor', 'Hola, Valeria. Revisé tu Capítulo III: la metodología está bien planteada. Te dejé observaciones en el documento.', 1460, { nombre: 'Cap3_observaciones.pdf', ext: 'pdf', tam: 482113 }),
  msg(2, 'tesista', '¡Gracias, profesor! Ya corregí la muestra y la técnica de recolección. Le envío la versión 3.', 1385, { nombre: 'Tesis_Cap3_v3.docx', ext: 'docx', tam: 1260544 }),
  msg(3, 'asesor', 'Excelente avance. Para el viernes trabajemos el instrumento: 20 ítems en escala de Likert para cada variable.', 190),
  msg(4, 'tesista', 'Entendido. ¿Podemos revisarlo juntos el jueves?', 42),
  msg(5, 'asesor', 'Claro: el jueves a las 7:00 p. m. por videollamada. Te envío el enlace por aquí.', 12),
];

const RESUMEN_IA = {
  resumen_ejecutivo: 'Valeria entregó la versión 3 del Capítulo III con la muestra y la técnica de recolección corregidas. El asesor aprobó la metodología y pidió avanzar con el instrumento de medición.',
  acuerdos_y_temas: ['Metodología del Capítulo III aprobada.', 'Instrumento: 20 ítems en escala de Likert por variable.'],
  proximos_pasos: ['Enviar el instrumento antes del viernes.', 'Revisión por videollamada el jueves a las 7:00 p. m.'],
  participantes: ['Valeria Rojas', 'Mg. Carlos Medina'],
  total_mensajes: 12,
  proveedor: 'gemini',
};

const TEXTO_MEJORADO = 'La presente investigación analiza la relación entre la calidad del servicio y la satisfacción del cliente en una empresa comercial de Chiclayo, con el propósito de identificar los factores que influyen en la percepción de los usuarios y proponer mejoras sustentadas en evidencia.';

const CURSOS = [
  { id: 1, codigo: 'CEA-INV-01', nombre: 'Metodología de la investigación científica', descripcion: 'Plantea el problema, los objetivos y el diseño de tu tesis paso a paso.', modalidad: 'Virtual', duracion_horas: 24, universidad_convenio: null },
  { id: 2, codigo: 'CEA-EST-02', nombre: 'Estadística aplicada con SPSS', descripcion: 'Procesa tus datos, interpreta resultados y redacta el análisis.', modalidad: 'Virtual', duracion_horas: 32, universidad_convenio: null },
  { id: 3, codigo: 'CEA-APA-03', nombre: 'Normas APA 7.ª edición', descripcion: 'Citas, referencias y formato para tu tesis.', modalidad: 'Virtual', duracion_horas: 12, universidad_convenio: null },
];

const ESTRUCTURA = {
  fecha_vencimiento: '2027-03-31',
  progreso: { porcentaje: 40, completadas: 4, total: 10 },
  modulos: [
    {
      id: 11, titulo: 'Módulo 1 · El problema de investigación', lecciones: [
        { id: 111, titulo: 'Cómo identificar un problema', descripcion: 'De la situación real a la pregunta de investigación.', contenido: 'Observa datos, dificultades y hechos concretos para delimitar tu problema.', recurso_url: null, youtube_url: null, completada: true, quiz: null },
        { id: 112, titulo: 'Formulación de la pregunta', descripcion: 'Preguntas claras y específicas.', contenido: 'Una buena pregunta indica qué estudiarás, en quiénes y dónde.', recurso_url: null, youtube_url: null, completada: true, quiz: null },
      ],
    },
    {
      id: 12, titulo: 'Módulo 2 · Objetivos y justificación', lecciones: [
        { id: 121, titulo: 'Objetivo general y específicos', descripcion: 'Propósito principal y pasos para alcanzarlo.', contenido: 'Los objetivos específicos contribuyen al objetivo general.', recurso_url: null, youtube_url: null, completada: true, quiz: null },
        { id: 122, titulo: 'Justificación del estudio', descripcion: 'Por qué tu investigación es importante.', contenido: 'Explica la relevancia teórica, práctica y social de tu estudio.', recurso_url: null, youtube_url: null, completada: true, quiz: null },
      ],
    },
    {
      id: 13, titulo: 'Módulo 3 · Diseño metodológico', lecciones: [
        { id: 131, titulo: 'Enfoque, tipo y diseño', descripcion: 'Elige la metodología según tus objetivos.', contenido: 'El enfoque depende de lo que quieras investigar.', recurso_url: null, youtube_url: null, completada: false, quiz: null },
        { id: 132, titulo: 'Población y muestra', descripcion: 'A quiénes estudiarás.', contenido: 'Define la población, la muestra y el muestreo.', recurso_url: null, youtube_url: null, completada: false, quiz: null },
      ],
    },
  ],
};

function enviar(res, status, cuerpo) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  });
  res.end(cuerpo === undefined ? '' : JSON.stringify(cuerpo));
}

function leerCuerpo(req) {
  return new Promise((resolve) => {
    let d = '';
    req.on('data', (c) => { d += c; });
    req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } });
  });
}

function enviarBinario(res, tipo, cuerpo) {
  res.writeHead(200, { 'Content-Type': tipo, 'Access-Control-Allow-Origin': '*', 'Content-Length': cuerpo.length });
  res.end(cuerpo);
}

/** Tutoriales: devuelve true si atendió la petición. */
async function tutorial(req, res, p, rol) {
  const m = req.method;
  const yo = rol === 'asesor' ? TUT.ASESOR : TUT.TESISTA;
  if (p === '/portal/auth/me') return enviar(res, 200, yo), true;
  if (p === '/portal/auth/google/mi-vinculacion') return enviar(res, 200, rol === 'asesor' ? TUT.VINCULACION_GOOGLE_ASESOR : TUT.VINCULACION_GOOGLE), true;
  // ---- tesista
  if (p === '/api/portal/expediente') return enviar(res, 200, TUT.EXPEDIENTE), true;
  if (p === '/api/portal/mensajes/no-leidos') return enviar(res, 200, { no_leidos: 2 }), true;
  if (p === '/api/portal/mensajes/resumen-ia') return enviar(res, 200, TUT.RESUMEN_IA), true;
  if (p === '/api/portal/mensajes' && m === 'GET') return enviar(res, 200, TUT.MENSAJES), true;
  let r = p.match(/^\/api\/portal\/(?:asesor\/proyectos\/\d+\/)?mensajes\/(\d+)\/archivo$/);
  if (r) {
    if (Number(r[1]) === TUT.ID_NOTA_DE_VOZ) return enviarBinario(res, 'audio/wav', TUT.notaDeVozWav()), true;
    return enviarBinario(res, 'application/octet-stream', Buffer.from('archivo de ejemplo')), true;
  }
  if (p === '/api/portal/cursos/acceso') return enviar(res, 200, { tiene_acceso: false }), true;   // los tutoriales no muestran Cursos
  // notificaciones (V0.25+): clave pública VAPID de ejemplo para que «Activar» complete la suscripción simulada
  if (p === '/api/portal/notificaciones/clave-publica') return enviar(res, 200, { habilitado: true, clave_publica: 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U' }), true;
  if (p === '/api/portal/pagos') return enviar(res, 200, TUT.PAGOS), true;
  r = p.match(/^\/api\/portal\/tesis\/\d+\/versiones(?:\/(\d+))?(\/comentarios)?$/);
  if (r) {
    if (!r[1]) return enviar(res, 200, { permisos: TUT.PERMISOS, versiones: TUT.VERSIONES_DOC }), true;
    if (r[2]) return enviar(res, 200, TUT.COMENTARIOS_VISOR), true;
    const version = TUT.VERSIONES_DOC.find((v) => v.id === Number(r[1])) || TUT.VERSIONES_DOC[0];
    return enviar(res, 200, {
      titulo_proyecto: TUT.EXPEDIENTE.titulo_tesis, version, contenido: TUT.DOCUMENTO_TESIS,
      configuracion_pagina: TUT.CONFIG_APA, permisos: TUT.PERMISOS, comentarios: TUT.COMENTARIOS_VISOR,
    }), true;
  }
  // ---- asesor
  if (p === '/api/portal/asesor/proyectos') return enviar(res, 200, TUT.CARTERA), true;
  if (p === '/api/portal/asesor/no-leidos') return enviar(res, 200, { no_leidos: 6 }), true;
  if (p === '/api/portal/asesor/conversaciones') return enviar(res, 200, TUT.CONVERSACIONES), true;
  r = p.match(/^\/api\/portal\/asesor\/proyectos\/(\d+)(\/mensajes(\/resumen-ia)?)?$/);
  if (r) {
    if (r[3]) return enviar(res, 200, TUT.RESUMEN_IA), true;
    if (r[2]) return enviar(res, 200, TUT.hiloDe(r[1])), true;
    const c = TUT.CARTERA.find((x) => x.proyecto_id === Number(r[1])) || TUT.CARTERA[0];
    return enviar(res, 200, { ...c, entregables: c.proyecto_id === 77 ? TUT.ENTREGABLES : [] }), true;
  }
  if (p === '/api/editor-tesis/plantillas') return enviar(res, 200, [TUT.PLANTILLA]), true;
  if (/^\/api\/editor-tesis\/proyectos\/\d+\/documento$/.test(p)) return enviar(res, 200, { documento: TUT.DOCUMENTO, creado: false }), true;
  if (/^\/api\/editor-tesis\/proyectos\/\d+\/cronograma$/.test(p) && m === 'GET') return enviar(res, 200, TUT.CRONOGRAMA), true;
  r = p.match(/^\/api\/editor-tesis\/documentos\/\d+\/(versiones|referencias|comentarios|borrador)$/);
  if (r) {
    if (r[1] === 'borrador') return enviar(res, 200, TUT.DOCUMENTO), true;
    if (m === 'GET') return enviar(res, 200, { versiones: TUT.VERSIONES_DOC, referencias: TUT.REFERENCIAS, comentarios: TUT.COMENTARIOS_DOC }[r[1]]), true;
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  if (req.method === 'OPTIONS') return enviar(res, 204);
  console.log(`${req.method} ${p}`);
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (p === '/portal/auth/login') {
    // login de los tutoriales: el correo del asesor entra como asesor; el de la tesista, como tesista
    const b = await leerCuerpo(req);
    if (String(b.email || '').startsWith('carlos.medina')) return enviar(res, 200, { access_token: 'tut-asesor', token_type: 'bearer', usuario: TUT.ASESOR });
    if (String(b.email || '').startsWith('valeria.rojas') && b.password === 'tutorial') return enviar(res, 200, { access_token: 'tut-tesista', token_type: 'bearer', usuario: TUT.TESISTA });
  }
  if (token === 'tut-tesista' || token === 'tut-asesor') {
    if (await tutorial(req, res, p, token === 'tut-asesor' ? 'asesor' : 'tesista')) return;
    return enviar(res, 200, req.method === 'GET' ? {} : { ok: true });
  }
  if (p === '/portal/auth/me') return enviar(res, 200, TESISTA);
  if (p === '/portal/auth/login') return enviar(res, 200, { access_token: 'demo', usuario: TESISTA });
  if (p === '/portal/auth/google/mi-vinculacion') return enviar(res, 200, { vinculaciones: [] });
  if (p === '/api/portal/expediente') return enviar(res, 200, EXPEDIENTE);
  if (p === '/api/portal/mensajes/no-leidos') return enviar(res, 200, { no_leidos: 2 });
  if (p === '/api/portal/mensajes/resumen-ia') return enviar(res, 200, RESUMEN_IA);
  if (p === '/api/portal/mensajes' && req.method === 'GET') return enviar(res, 200, MENSAJES);
  if (p === '/api/portal/mensajes' && req.method === 'POST') {
    const b = await leerCuerpo(req);
    const nuevo = msg(MENSAJES.length + 1, 'tesista', b.contenido || '', 0);
    MENSAJES = [...MENSAJES, nuevo];
    return enviar(res, 200, nuevo);
  }
  if (p === '/api/portal/asistencia-redaccion') return enviar(res, 200, { texto_mejorado: TEXTO_MEJORADO, proveedor: 'gemini' });
  if (p === '/api/portal/transcribir') return enviar(res, 200, { texto: 'Transcripción de la reunión con el asesor.', embedding: [] });
  if (p === '/api/portal/cursos/acceso') return enviar(res, 200, { tiene_acceso: true });
  if (p === '/api/portal/cursos') return enviar(res, 200, CURSOS);
  if (/^\/api\/portal\/cursos\/\d+\/estructura$/.test(p)) return enviar(res, 200, ESTRUCTURA);
  if (p.startsWith('/api/portal/tesis/')) return enviar(res, 200, []);
  if (p === '/api/portal/pagos') return enviar(res, 200, []);
  return enviar(res, 200, req.method === 'GET' ? {} : { ok: true });
});

server.listen(PORT, '127.0.0.1', () => console.log(`API simulada del portal en http://127.0.0.1:${PORT}`));
