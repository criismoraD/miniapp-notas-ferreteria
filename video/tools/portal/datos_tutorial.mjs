// Datos de ejemplo (ficticios) para los TUTORIALES del Portal: la tesista Valeria Rojas y su asesor, el Mg. Carlos
// Medina, con su cartera de tesistas. Los usa tools/portal/api_simulada.mjs cuando el token es «tut-tesista» o
// «tut-asesor»; con el token «demo» la API sigue devolviendo los datos de los anuncios (que no cambian).
const AHORA = new Date('2026-11-04T18:40:00-05:00');
const hace = (min) => new Date(AHORA.getTime() - min * 60000).toISOString();
const dia = (iso) => `${iso}T10:00:00-05:00`;

export const TESISTA = { id: 101, email: 'valeria.rojas@correo.com', nombre_usuario: 'Valeria Rojas', rol: 'ROLE_CLIENT' };
export const ASESOR = { id: 205, email: 'carlos.medina@grupoceaperu.com', nombre_usuario: 'Carlos Medina', rol: 'ROLE_ADVISOR' };

const TITULO = 'Calidad del servicio y satisfacción del cliente en una empresa comercial de Chiclayo, 2026';

// ------------------------------------------------------------------ documento de tesis (JSON de TipTap)
const t = (text, marks) => (marks ? { type: 'text', text, marks: marks.map((m) => ({ type: m })) } : { type: 'text', text });
const p = (...partes) => ({ type: 'paragraph', content: partes.map((x) => (typeof x === 'string' ? t(x) : x)) });
const h = (level, text) => ({ type: 'heading', attrs: { level }, content: [t(text)] });
const celda = (texto, cab = false) => ({ type: cab ? 'tableHeader' : 'tableCell', attrs: { colspan: 1, rowspan: 1 }, content: [p(texto)] });
const fila = (cols, cab = false) => ({ type: 'tableRow', content: cols.map((c) => celda(c, cab)) });

export const DOCUMENTO_TESIS = {
  type: 'doc',
  content: [
    h(1, 'CAPÍTULO III: METODOLOGÍA'),
    h(2, '3.1 Enfoque, tipo y diseño de investigación'),
    p('La investigación tiene un enfoque cuantitativo, porque mide la calidad del servicio y la satisfacción del cliente '
      + 'mediante datos numéricos y análisis estadístico (Hernández-Sampieri y Mendoza, 2018). Es de tipo aplicada y de '
      + 'nivel correlacional, ya que busca determinar la relación entre ambas variables.'),
    p('El diseño es no experimental y de corte transversal: las variables no se manipulan y los datos se recogen en un '
      + 'solo momento.'),
    h(2, '3.2 Población y muestra'),
    p('La población está conformada por 1250 clientes frecuentes de la empresa durante el primer semestre de 2026. Con '
      + 'un nivel de confianza del 95 % y un margen de error del 5 %, la muestra es de 294 clientes, seleccionados '
      + 'mediante muestreo probabilístico aleatorio simple.'),
    h(2, '3.3 Técnicas e instrumentos de recolección de datos'),
    p('Se empleará la técnica de la encuesta y, como instrumento, dos cuestionarios con escala de Likert de cinco puntos: '
      + 'uno para la calidad del servicio, basado en el modelo SERVQUAL (Parasuraman et al., 1988), y otro para la '
      + 'satisfacción del cliente.'),
    p(t('Tabla 1', ['bold'])),
    p(t('Dimensiones de la variable calidad del servicio', ['italic'])),
    {
      type: 'table',
      content: [
        fila(['Dimensión', 'Ítems'], true),
        fila(['Elementos tangibles', '1 – 4']),
        fila(['Fiabilidad', '5 – 8']),
        fila(['Capacidad de respuesta', '9 – 12']),
        fila(['Seguridad', '13 – 16']),
        fila(['Empatía', '17 – 20']),
      ],
    },
    h(3, '3.3.1 Validez y confiabilidad'),
    p('La validez se determinará mediante juicio de expertos y la confiabilidad, con el coeficiente alfa de Cronbach '
      + 'aplicado a una prueba piloto.'),
    h(2, '3.4 Procedimiento y análisis de datos'),
    p('Los datos se procesarán en SPSS. Se aplicará estadística descriptiva y, para contrastar las hipótesis, la prueba '
      + 'de normalidad de Kolmogorov-Smirnov y el coeficiente de correlación que corresponda.'),
    h(2, '3.5 Aspectos éticos'),
    p('Se garantiza la confidencialidad de los participantes, que firmarán un consentimiento informado, y el respeto de '
      + 'la autoría mediante la citación en normas APA.'),
  ],
};

export const CONFIG_APA = {
  fuente: 'Times New Roman', tamano_fuente_pt: 12, interlineado: 2, sangria_primera_linea_cm: 1.27,
  margen_superior_cm: 2.54, margen_inferior_cm: 2.54, margen_izquierdo_cm: 2.54, margen_derecho_cm: 2.54,
};
export const PLANTILLA = { id: 1, codigo: 'APA7', nombre: 'APA 7.ª edición', universidad: 'Universidad Andina del Pacífico', configuracion_pagina: CONFIG_APA };

// ------------------------------------------------------------------ expediente de la tesista
export const EXPEDIENTE = {
  tiene_expediente: true,
  proyecto_id: 77,
  codigo_expediente: 'EXP-2026-0148',
  cliente_nombre: 'Valeria Rojas Quispe',
  nombre_completo: 'Valeria Rojas Quispe',
  universidad: 'Universidad Andina del Pacífico',
  carrera: 'Administración de Empresas',
  grado_requerido: 'TITULO',
  titulo_tesis: TITULO,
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
    { id: 3, numero_version: 3, capitulo_o_hito: 'Capítulo III · Metodología', fecha_entrega_real: '2026-10-24', created_at: dia('2026-10-24'), archivo_url: '#' },
    { id: 2, numero_version: 2, capitulo_o_hito: 'Capítulo II · Marco teórico', fecha_entrega_real: '2026-10-02', created_at: dia('2026-10-02'), archivo_url: '#' },
    { id: 1, numero_version: 1, capitulo_o_hito: 'Capítulo I · Problema de investigación', fecha_entrega_real: '2026-09-12', created_at: dia('2026-09-12'), archivo_url: '#' },
  ],
  avances_visibles: 3,
  servicios_plus: { psicologia: true, diapositivas: true, simulaciones_jurado: 2 },
};

// ------------------------------------------------------------------ chat tesista ↔ asesor (proyecto 77)
const msg = (id, autor, contenido, min, archivo = null) => ({
  id,
  contenido,
  autor_id: autor === 'asesor' ? ASESOR.id : TESISTA.id,
  autor_nombre: autor === 'asesor' ? 'Mg. Carlos Medina' : TESISTA.nombre_usuario,
  autor_rol: autor === 'asesor' ? 'ROLE_ADVISOR' : 'ROLE_CLIENT',
  created_at: hace(min),
  editado: false,
  tiene_archivo: Boolean(archivo),
  archivo_nombre: archivo?.nombre ?? null,
  archivo_extension: archivo?.ext ?? null,
  archivo_tamano: archivo?.tam ?? null,
  archivo_previsualizable: Boolean(archivo?.ver),
});

export const MENSAJES = [
  msg(1, 'asesor', 'Hola, Valeria. Revisé tu Capítulo III: la metodología está bien planteada. Te dejé observaciones en el documento.', 2950, { nombre: 'Cap3_observaciones.pdf', ext: 'pdf', tam: 482113 }),
  msg(2, 'tesista', '¡Gracias, profesor! Ya corregí la muestra y la técnica de recolección. Le envío la versión 3.', 2875, { nombre: 'Tesis_Cap3_v3.docx', ext: 'docx', tam: 1260544 }),
  msg(3, 'asesor', 'Excelente avance. Para el viernes trabajemos el instrumento: 20 ítems en escala de Likert para cada variable.', 1580),
  msg(4, 'tesista', 'Le comparto la base de la prueba piloto.', 1510, { nombre: 'Prueba_piloto_30_encuestas.xlsx', ext: 'xlsx', tam: 86016 }),
  msg(5, 'tesista', '', 64, { nombre: 'Nota_de_voz.webm', ext: 'webm', tam: 196608, ver: true }),
  msg(6, 'tesista', 'Entendido. ¿Podemos revisarlo juntos el jueves?', 42),
  msg(7, 'asesor', 'Claro: el jueves a las 7:00 p. m. por videollamada. Te envío el enlace por aquí.', 12),
];
export const ID_NOTA_DE_VOZ = 5;

export const RESUMEN_IA = {
  resumen_ejecutivo: 'Valeria entregó la versión 3 del Capítulo III con la muestra y la técnica de recolección corregidas. El asesor aprobó la metodología y pidió avanzar con el instrumento de medición.',
  acuerdos_y_temas: ['Metodología del Capítulo III aprobada.', 'Instrumento: 20 ítems en escala de Likert por variable.'],
  proximos_pasos: ['Enviar el instrumento antes del viernes.', 'Revisión por videollamada el jueves a las 7:00 p. m.'],
  participantes: ['Valeria Rojas', 'Mg. Carlos Medina'],
  total_mensajes: 14,
  proveedor: 'gemini',
};

// ------------------------------------------------------------------ visor de avances (lo que publicó el asesor)
export const VERSIONES_DOC = [
  { id: 3, numero_version: 3, titulo_version: 'Capítulo III · Metodología', tipo_version: 'AVANCE_VISIBLE', visible_para_cliente: true, resumen_cambio: 'Se corrigieron la muestra y la técnica de recolección.', autor_nombre: 'Carlos Medina', created_at: dia('2026-10-24'), conteo_palabras: 4820, entregable_nombre: null },
  { id: 2, numero_version: 2, titulo_version: 'Capítulo II · Marco teórico', tipo_version: 'ENTREGABLE_FINAL', visible_para_cliente: true, resumen_cambio: 'Bases teóricas y antecedentes con citas APA.', autor_nombre: 'Carlos Medina', created_at: dia('2026-10-02'), conteo_palabras: 3910, entregable_nombre: 'Capítulo II' },
  { id: 1, numero_version: 1, titulo_version: 'Capítulo I · Problema de investigación', tipo_version: 'ENTREGABLE_FINAL', visible_para_cliente: true, resumen_cambio: 'Realidad problemática, formulación y objetivos.', autor_nombre: 'Carlos Medina', created_at: dia('2026-09-12'), conteo_palabras: 2675, entregable_nombre: 'Capítulo I' },
];
export const PERMISOS = { puede_copiar_texto: true, puede_descargar_archivos: true, monto_vencido: 0, cuotas_vencidas: 0 };
export const COMENTARIOS_VISOR = [
  { id: 12, autor_nombre: 'Valeria', autor_tipo: 'CLIENTE', estado: 'ABIERTO', texto: '¿Incluyo el cálculo del tamaño de la muestra en los anexos?', created_at: hace(300) },
  { id: 11, autor_nombre: 'Carlos Medina', autor_tipo: 'ASESOR', estado: 'RESUELTO', texto: 'Precisa la técnica de muestreo en el punto 3.2.', created_at: hace(2400) },
];

// ------------------------------------------------------------------ pagos
export const PAGOS = {
  tiene_mora_global: false,
  mensaje_mora_global: null,
  expedientes: [{
    contrato_id: 31,
    codigo_expediente: 'EXP-2026-0148',
    contrato_codigo: 'CT-2026-0148',
    tipo_servicio: 'Asesoría de tesis · Título profesional',
    precio_total: 2500,
    resumen: { saldo_pendiente: 1500, pagadas: 2, pendientes: 3, vencidas: 0, proxima_fecha_de_pago: '2026-11-15', tiene_mora: false, mensaje_mora: null },
    cuotas: [
      { id: 301, cuota: 1, monto_total: 500, saldo: 0, fecha_vencimiento: '2026-08-15', fecha_pago_real: '2026-08-14', estado: 'PAGADO', comprobante_url: '#' },
      { id: 302, cuota: 2, monto_total: 500, saldo: 0, fecha_vencimiento: '2026-09-15', fecha_pago_real: '2026-09-15', estado: 'PAGADO', comprobante_url: '#' },
      { id: 303, cuota: 3, monto_total: 500, saldo: 500, fecha_vencimiento: '2026-11-15', fecha_pago_real: null, estado: 'PROXIMO', comprobante_url: null },
      { id: 304, cuota: 4, monto_total: 500, saldo: 500, fecha_vencimiento: '2026-12-15', fecha_pago_real: null, estado: 'AL_DIA', comprobante_url: null },
      { id: 305, cuota: 5, monto_total: 500, saldo: 500, fecha_vencimiento: '2027-01-15', fecha_pago_real: null, estado: 'AL_DIA', comprobante_url: null },
    ],
  }],
};

export const VINCULACION_GOOGLE = { cuentas: [{ id: 1, email_google: 'valeria.rojas@gmail.com', origen: 'AUTOVINCULO', created_at: dia('2026-08-12') }] };
// (sin cuenta vinculada, «Mi Cuenta» diría que el acceso con Google no está configurado: el entorno de capturas no tiene
// VITE_GOOGLE_CLIENT_ID; en producción sí lo tiene)
export const VINCULACION_GOOGLE_ASESOR = { cuentas: [{ id: 2, email_google: 'carlos.medina.cea@gmail.com', origen: 'AUTOVINCULO', created_at: dia('2026-03-02') }] };

// ------------------------------------------------------------------ cartera del asesor
const proyecto = (id, nombre, codigo, titulo, tema, avance, color, etiqueta, fecha, noLeidos, extra = {}) => ({
  proyecto_id: id, cliente_nombre: nombre, codigo_expediente: codigo, titulo_tesis: titulo, tema_tesis: tema,
  porcentaje_avance: avance, semaforo: { color, etiqueta }, fecha_limite: fecha, mensajes_no_leidos: noLeidos,
  estado: 'EN_DESARROLLO', estado_etiqueta: 'En desarrollo', universidad: 'Universidad Andina del Pacífico',
  carrera: 'Administración de Empresas', ...extra,
});
export const CARTERA = [
  proyecto(77, 'Valeria Rojas Quispe', 'EXP-2026-0148', TITULO, 'Calidad del servicio y satisfacción del cliente', 68, 'verde', 'Al día', '2026-12-18', 2),
  proyecto(81, 'Diego Paredes Silva', 'EXP-2026-0153', 'Gestión de inventarios y rentabilidad en una distribuidora de Lambayeque, 2026', 'Gestión de inventarios y rentabilidad', 45, 'ambar', 'Por vencer', '2026-11-14', 1, { carrera: 'Contabilidad' }),
  proyecto(84, 'Lucía Fernández Torres', 'EXP-2026-0160', 'Estrés laboral y desempeño docente en instituciones educativas de Chiclayo', 'Estrés laboral y desempeño docente', 82, 'verde', 'Al día', '2027-01-20', 0, { carrera: 'Educación' }),
  proyecto(90, 'Martín Chávez Ruiz', 'EXP-2026-0171', 'Marketing digital y decisión de compra en una tienda de ropa de Chiclayo', 'Marketing digital y decisión de compra', 30, 'rojo', 'Atrasado', '2026-11-10', 3, { carrera: 'Marketing' }),
  proyecto(93, 'Ana Vera Campos', 'EXP-2026-0177', 'Clima organizacional y satisfacción laboral en una municipalidad distrital', 'Clima organizacional y satisfacción laboral', 55, 'azul', 'En revisión', '2026-12-30', 0, { carrera: 'Psicología' }),
];
export const ENTREGABLES = [
  { id: 3, numero_version: 3, capitulo_o_hito: 'Capítulo III · Metodología', estado: 'APROBADO', archivo_url: '#' },
  { id: 2, numero_version: 2, capitulo_o_hito: 'Capítulo II · Marco teórico', estado: 'APROBADO', archivo_url: '#' },
  { id: 1, numero_version: 1, capitulo_o_hito: 'Capítulo I · Problema de investigación', estado: 'APROBADO', archivo_url: '#' },
];
const ULTIMOS = {
  77: ['Entendido. ¿Podemos revisarlo juntos el jueves?', 42, false],
  81: ['Profesor, ya subí la base de datos del inventario.', 95, false],
  84: ['Perfecto, sigue con la discusión de resultados.', 380, true],
  90: ['¿Me puede dar una prórroga para el capítulo II?', 160, false],
  93: ['Revisé tu instrumento: está listo para el piloto.', 1500, true],
};
export const CONVERSACIONES = CARTERA.map((c) => ({
  proyecto_id: c.proyecto_id, cliente_nombre: c.cliente_nombre, codigo_expediente: c.codigo_expediente, titulo_tesis: c.titulo_tesis,
  ultimo_mensaje: ULTIMOS[c.proyecto_id][0], ultimo_mensaje_fecha: hace(ULTIMOS[c.proyecto_id][1]),
  ultimo_mensaje_es_mio: ULTIMOS[c.proyecto_id][2], mensajes_no_leidos: c.mensajes_no_leidos,
})).sort((a, b) => new Date(b.ultimo_mensaje_fecha) - new Date(a.ultimo_mensaje_fecha));

// ------------------------------------------------------------------ editor de tesis del asesor
export const DOCUMENTO = {
  id: 501, proyecto_id: 77, titulo: TITULO, contenido_borrador: DOCUMENTO_TESIS, configuracion_pagina: CONFIG_APA,
  plantilla: PLANTILLA, conteo_palabras: 4820, updated_at: hace(30),
};
export const REFERENCIAS = [
  { id: 1, clave_cita: 'hernandez2018', texto_apa: 'Hernández-Sampieri, R., & Mendoza, C. P. (2018). Metodología de la investigación: Las rutas cuantitativa, cualitativa y mixta. McGraw-Hill Education.' },
  { id: 2, clave_cita: 'oliver1980', texto_apa: 'Oliver, R. L. (1980). A cognitive model of the antecedents and consequences of satisfaction decisions. Journal of Marketing Research, 17(4), 460–469.' },
  { id: 3, clave_cita: 'parasuraman1988', texto_apa: 'Parasuraman, A., Zeithaml, V. A., & Berry, L. L. (1988). SERVQUAL: A multiple-item scale for measuring consumer perceptions of service quality. Journal of Retailing, 64(1), 12–40.' },
];
export const COMENTARIOS_DOC = [
  { id: 21, autor_nombre: 'Valeria', autor_tipo: 'CLIENTE', estado: 'ABIERTO', texto: '¿Incluyo el cálculo del tamaño de la muestra en los anexos?', created_at: hace(300) },
  { id: 20, autor_nombre: 'Carlos Medina', autor_tipo: 'ASESOR', estado: 'RESUELTO', texto: 'Precisa la técnica de muestreo en el punto 3.2.', created_at: hace(2400) },
];
export const CRONOGRAMA = {
  proyecto_id: 77, total: 5, entregados: 3,
  hitos: [
    { id: 1, nombre: 'Plan de tesis', fecha_limite: '2026-08-20', entregado: true },
    { id: 2, nombre: 'Capítulos I y II', fecha_limite: '2026-10-02', entregado: true },
    { id: 3, nombre: 'Capítulo III · Metodología', fecha_limite: '2026-10-24', entregado: true },
    { id: 4, nombre: 'Resultados y conclusiones', fecha_limite: '2026-11-28', entregado: false },
    { id: 5, nombre: 'Informe final y sustentación', fecha_limite: '2026-12-18', entregado: false },
  ],
};

/** Hilo corto para los demás tesistas de la cartera (el de Valeria es MENSAJES). */
export function hiloDe(proyectoId) {
  if (Number(proyectoId) === 77) return MENSAJES;
  const c = CARTERA.find((x) => x.proyecto_id === Number(proyectoId));
  if (!c) return [];
  const [ultimo, min, mio] = ULTIMOS[c.proyecto_id];
  return [{ ...msg(900 + c.proyecto_id, mio ? 'asesor' : 'tesista', ultimo, min), autor_nombre: mio ? 'Mg. Carlos Medina' : c.cliente_nombre.split(' ')[0] }];
}

/** Nota de voz de ejemplo: WAV mono de 12 s, casi en silencio (solo para que el reproductor muestre su duración). */
export function notaDeVozWav(seg = 12, sr = 8000) {
  const n = seg * sr;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(i / 9) * 30 * Math.sin((Math.PI * i) / n)), 44 + i * 2);
  return buf;
}
