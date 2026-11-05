// Pantallas REALES del portal para los tutoriales (tesista y asesor), en laptop (1440 × 900) y celular (390 × 844).
// Las usa tools/portal/capturas.mjs: cada entrada abre una ruta con el token del escenario (API simulada), da los
// pasos de la persona (escribir, pulsar, abrir menús y paneles) y guarda la captura y la caja de los elementos que el
// video señala (assets/portal/<nombre>.json, en px CSS de la página).
const TESISTA = 'tut-tesista', ASESOR = 'tut-asesor';
const BASE = { zona: 'America/Lima', tinos: true, calidad: 88 };

// menú de cada rol: en la laptop, enlaces de la cabecera; en el celular, el botón ☰ y el buscador
const NAV_T = {
  navExpediente: { selector: 'header a[href="/expediente"]' }, navPagos: { selector: 'header a[href="/pagos"]' },
  navMensajes: { selector: 'header a[href="/mensajes"]' }, navCuenta: { selector: 'header a[href="/cuenta"]' },
  buscar: { selector: 'button[title^="Buscar"]' }, menu: { selector: 'button[aria-label="Abrir menu"]' },
};
const NAV_A = {
  navProyectos: { selector: 'header a[href="/asesor"]' }, navMensajes: { selector: 'header a[href="/asesor/mensajes"]' },
  navCuenta: { selector: 'header a[href="/cuenta"]' }, buscar: { selector: 'button[title^="Buscar"]' },
  menu: { selector: 'button[aria-label="Abrir menu"]' },
};
const LOGIN = {
  tarjeta: { texto: 'Iniciar sesion', subir: 2 }, correo: { selector: 'input:not([type=password]):not([type=checkbox])' },
  clave: { selector: 'input[type=password]' }, ingresar: { texto: 'Ingresar', cierre: 'button' },
};

export function pantallasTutorial({ MOVIL, PC, esperar, texto, centrar, clic }) {
  const L = [];
  const escribir = async (p, sel, valor) => { await p.click(sel, { clickCount: 3 }); await p.type(sel, valor, { delay: 0 }); };
  const login = (correo) => async (p) => {
    await esperar(800);
    await escribir(p, LOGIN.correo.selector, correo);
    await escribir(p, LOGIN.clave.selector, 'tutorial');
    await p.evaluate(() => document.activeElement?.blur());
    await esperar(500);
  };
  /** Pulsa el n-ésimo botón (o enlace) cuyo texto es exactamente `t`. */
  const boton = async (p, t, n = 0) => {
    await texto(p, t);
    await p.evaluate((t, n) => {
      const norma = (x) => (x || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const els = [...document.querySelectorAll('button, a')].filter((e) => norma(e.textContent) === norma(t));
      (els[n] || els[0]).click();
    }, t, n);
  };
  const porSelector = async (p, sel) => { await (await p.waitForSelector(sel)).evaluate((n) => n.click()); };
  const buscador = async (p) => { await porSelector(p, 'button[title^="Buscar"]'); await texto(p, 'Navegación inteligente'); await esperar(600); };
  const expediente = async (p) => { await texto(p, 'Porcentaje de Avance'); await esperar(1200); };
  // el editor (modo desarrollo de Vite) guarda una copia local al montarse y luego avisa «Hay un borrador guardado en
  // este dispositivo…»: se descarta como lo haría el asesor, con el botón del propio aviso
  const editor = async (p) => {
    await texto(p, 'METODOLOGÍA');
    await esperar(1500);
    if (await p.$('::-p-text(Descartar)')) { await boton(p, 'Descartar'); await esperar(500); }
  };

  for (const [suf, vista] of [['pc', PC], ['movil', MOVIL]]) {
    const movil = suf === 'movil';
    const V = { ...BASE, vista };
    // ------------------------------------------------------------ tesista
    L.push({ ...V, nombre: `tut_t_login_${suf}`, ruta: '/ingresar', auth: false, cajas: LOGIN, pasos: async () => { await esperar(1500); } });
    L.push({ ...V, nombre: `tut_t_login_lleno_${suf}`, ruta: '/ingresar', auth: false, cajas: LOGIN, pasos: login('valeria.rojas@correo.com') });
    L.push({ ...V, nombre: `tut_t_expediente_${suf}`, ruta: '/expediente', auth: TESISTA, completa: true, cajas: { ...NAV_T, faltan: { texto: 'Faltan ' }, avance: { texto: 'avance acumulado', subir: 2 }, ruta: { texto: 'ruta académica', subir: 2 }, asesor: { texto: 'mi asesor asignado', subir: 3 }, datos: { texto: 'Datos de la tesis', subir: 3 }, versiones: { texto: 'Versiones entregadas', subir: 4 }, imprimir: { texto: 'Imprimir Ficha', cierre: 'button' }, chat: { texto: 'Chat con Asesor', cierre: 'button' }, tabAvances: { texto: 'Avances de mi Tesis', cierre: 'button' }, tabBaul: { texto: 'Baúl de Archivos', cierre: 'button' } }, pasos: expediente });
    for (const modo of movil ? [''] : ['', 'sepia']) {        // el modo sepia solo se filma en la laptop
      L.push({ ...V, nombre: `tut_t_avances${modo ? `_${modo}` : ''}_${suf}`, ruta: '/expediente', auth: TESISTA, completa: true, cajas: { ...NAV_T, tabAvances: { texto: 'Avances de mi Tesis', cierre: 'button' }, lectura: { texto: 'Solo lectura', subir: 3 }, version: { selector: 'select' }, word: { texto: 'Word', cierre: 'button' }, pdf: { texto: 'PDF', cierre: 'button' }, aldia: { texto: 'Tus cuotas están al día', subir: 0 }, zoom: { texto: 'Zoom:', subir: 1 }, sepia: { texto: 'Sepia', cierre: 'button' }, modos: { texto: 'Normal', cierre: 'button' }, hoja: { selector: '.hoja-tesis-cliente' }, observaciones: { selector: 'aside' }, observacion: { selector: 'textarea' } }, pasos: async (p) => { await expediente(p); await boton(p, 'Avances de mi Tesis'); await texto(p, 'Solo lectura'); await esperar(1200); if (modo) { await boton(p, 'Sepia'); await esperar(700); } } });
    }
    L.push({ ...V, nombre: `tut_t_baul_${suf}`, ruta: '/expediente', auth: TESISTA, completa: true, cajas: { ...NAV_T, tabBaul: { texto: 'Baúl de Archivos', cierre: 'button' }, baul: { texto: 'Baúl de Archivos del Proyecto', subir: 3 }, buscar: { selector: 'input[placeholder^="Buscar por nombre"]' }, filtros: { texto: 'Documentos / Word', subir: 1 }, audio: { texto: 'Nota_de_voz.webm', subir: 3 }, excel: { texto: 'Prueba_piloto_30_encuestas.xlsx', subir: 3 } }, pasos: async (p) => { await expediente(p); await boton(p, 'Baúl de Archivos'); await texto(p, 'Nota_de_voz'); await esperar(1200); } });
    L.push({ ...V, nombre: `tut_t_pagos_${suf}`, ruta: '/pagos', auth: TESISTA, completa: movil, cajas: { ...NAV_T, tarjeta: { texto: 'Saldo del contrato', subir: 3 }, saldo: { texto: 'Saldo del contrato', subir: 1 }, contadores: { texto: 'pagada(s)', subir: 3 }, estado: { texto: 'Estado de cuenta (PDF)', cierre: 'button' }, tabla: { selector: 'table' }, voucher: { texto: 'Adjuntar voucher', cierre: 'button,label' }, porVencer: { texto: 'POR VENCER', subir: 2 }, cuota3: { texto: 'Cuota 3', cierre: 'tr' } }, pasos: async (p) => { await texto(p, 'Saldo del contrato'); await esperar(1200); } });
    L.push({ ...V, nombre: `tut_t_mensajes_${suf}`, ruta: '/mensajes', auth: TESISTA, completa: true, cajas: { ...NAV_T, resumen: { texto: 'Resumen con IA', cierre: 'button' }, voz: { selector: 'audio', subir: 2 }, adjuntar: { selector: 'button[title*="rchivo"], button[aria-label*="rchivo"], label[title*="rchivo"]' }, microfono: { selector: 'button[aria-label="Grabar nota de voz"]' }, entrada: { selector: 'textarea' }, rapidas: { texto: '¿En qué fecha me entregan', cierre: 'button' }, ultimo: { texto: 'videollamada', subir: 1 }, excel: { texto: 'Prueba_piloto_30', subir: 2 } }, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(1500); } });
    L.push({ ...V, nombre: `tut_t_resumen_${suf}`, ruta: '/mensajes', auth: TESISTA, cajas: { modal: { texto: 'Resumen Inteligente del Chat', cierre: '[role=dialog], .fixed > div', subir: 0 }, pasos: { texto: 'próximos pasos', subir: 1 }, ejecutivo: { texto: 'Valeria entregó', subir: 1 } }, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(800); await p.evaluate(() => window.scrollTo(0, 0)); await esperar(400); await clic(p, 'Resumen con IA'); await texto(p, 'Valeria entregó'); await esperar(900); } });
    L.push({ ...V, nombre: `tut_t_cuenta_${suf}`, ruta: '/cuenta', auth: TESISTA, completa: true, cajas: { ...NAV_T, datos: { texto: 'Correo electronico', subir: 4 }, google: { texto: 'Puedes vincular una cuenta de Google', subir: 2 }, clave: { texto: 'Cambiar contrasena', subir: 2 } }, pasos: async (p) => { await texto(p, 'Mi Cuenta'); await esperar(1500); } });
    L.push({ ...V, nombre: `tut_t_buscador_${suf}`, ruta: '/cuenta', auth: TESISTA, cajas: { ...NAV_T, paleta: { selector: 'input[placeholder^="Buscar sección"]', subir: 2 }, opciones: { texto: 'Secciones del portal', subir: 1 } }, pasos: async (p) => { await texto(p, 'Mi Cuenta'); await esperar(1200); await buscador(p); } });
    // menú ☰ abierto en cada página desde la que se navega en el celular (el ítem activo cambia según la página)
    const MENU_T = { lista: { selector: 'header > nav ul' }, pagos: { selector: 'header > nav a[href="/pagos"]' }, mensajes: { selector: 'header > nav a[href="/mensajes"]' }, cuenta: { selector: 'header > nav a[href="/cuenta"]' }, expediente: { selector: 'header > nav a[href="/expediente"]' } };
    if (movil) {
      for (const [pag, ruta, listo] of [['', '/expediente', 'Porcentaje de Avance'], ['_pagos', '/pagos', 'Saldo del contrato'], ['_mensajes', '/mensajes', 'videollamada']]) {
        L.push({ ...V, nombre: `tut_t_menu${pag}_${suf}`, ruta, auth: TESISTA, cajas: MENU_T, pasos: async (p) => { await texto(p, listo); await esperar(900); await p.evaluate(() => window.scrollTo(0, 0)); await porSelector(p, 'button[aria-label="Abrir menu"]'); await esperar(500); } });
      }
    }

    // ------------------------------------------------------------ asesor
    L.push({ ...V, nombre: `tut_a_login_lleno_${suf}`, ruta: '/ingresar', auth: false, cajas: LOGIN, pasos: login('carlos.medina@grupoceaperu.com') });
    L.push({ ...V, nombre: `tut_a_proyectos_${suf}`, ruta: '/asesor', auth: ASESOR, completa: true, cajas: { ...NAV_A, cabecera: { texto: 'Mis Proyectos Asignados', subir: 2 }, buscar: { selector: 'input[placeholder^="Buscar por cliente"]' }, filtros: { texto: 'Con mensajes sin leer', subir: 2 }, todos: { texto: 'Todos', cierre: 'button' }, alerta: { texto: 'En alerta', cierre: 'button' }, valeria: { texto: 'EXP-2026-0148', subir: 3 }, diego: { texto: 'EXP-2026-0153', subir: 3 }, martin: { texto: 'EXP-2026-0171', subir: 3 }, semaforo: { texto: 'Atrasado' }, gestionar: { texto: 'Gestionar expediente', cierre: 'a,button' } }, pasos: async (p) => { await texto(p, 'Panel de Asesoría Académica'); await esperar(1500); } });
    L.push({ ...V, nombre: `tut_a_ficha_${suf}`, ruta: '/asesor/77', auth: ASESOR, completa: true, cajas: { ...NAV_A, hero: { texto: 'Conversación con', subir: 2 }, conversacion: { texto: 'Conversación con', cierre: 'button' }, editor: { texto: 'Editor de Tesis (Word', cierre: 'button' }, ficha: { texto: 'Ficha Técnica de la Tesis', subir: 1 }, avances: { texto: 'Avances publicados al cliente', subir: 4 }, entregables: { texto: 'Entregables y Versiones Oficiales', subir: 4 } }, pasos: async (p) => { await texto(p, 'Tesista Asignado'); await esperar(1500); } });
    const CAJAS_EDITOR = { publicar: { texto: 'Publicar', cierre: 'button' }, hoja: { selector: '.ProseMirror' }, estado: { texto: 'palabras', subir: 2 } };
    L.push({ ...V, nombre: `tut_a_editor_${suf}`, ruta: '/asesor/77/editor', auth: ASESOR, cajas: { ...CAJAS_EDITOR, cinta: { texto: 'Normal (APA)', subir: 4 }, panel: { texto: '3.1 Enfoque, tipo', subir: 4 }, barra: { selector: 'button[title="Negrita"]', subir: 2 }, indiceBtn: { selector: 'button[title="Índice"]' } }, pasos: editor });
    for (const [clave, tab] of [['indice', 'Índice'], ['refs', 'Referencias'], ['coment', 'Comentarios'], ['versiones', 'Versiones']]) {
      if (!movil && clave === 'indice') continue;           // en la laptop el índice ya se ve en tut_a_editor
      L.push({ ...V, nombre: `tut_a_editor_${clave}_${suf}`, ruta: '/asesor/77/editor', auth: ASESOR, cajas: { ...CAJAS_EDITOR, pestana: { texto: tab, cierre: 'button', n: movil ? 0 : (tab === 'Referencias' ? 1 : 0) }, panel: { texto: { indice: '3.2 Población', refs: 'Parasuraman, A.', coment: 'tamaño de la muestra', versiones: 'Resultados y conclusiones' }[clave], subir: 3 }, cronograma: { texto: 'Resultados y conclusiones', subir: 2 } }, pasos: async (p) => { await editor(p); if (movil) { await porSelector(p, 'button[title="Índice"]'); await esperar(500); } if (tab !== 'Índice') await boton(p, tab, movil ? 0 : (tab === 'Referencias' ? 1 : 0)); await esperar(900); } });
    }
    L.push({ ...V, nombre: `tut_a_publicar_${suf}`, ruta: '/asesor/77/editor', auth: ASESOR, cajas: { modal: { texto: 'Publicar versión', subir: 3 }, visible: { texto: 'Avance visible', subir: 2 } }, pasos: async (p) => { await editor(p); await boton(p, 'Publicar'); await texto(p, 'Avance visible'); await esperar(800); } });
    L.push({ ...V, nombre: `tut_a_mensajes_${suf}`, ruta: '/asesor/mensajes?proyecto=77', auth: ASESOR, cajas: { ...NAV_A, bandeja: { selector: 'aside' }, valeria: { texto: 'Valeria Rojas Quispe', cierre: 'button', n: 0 }, hilo: { selector: 'section' }, resumen: { texto: 'Resumen con IA', cierre: 'button' }, voz: { selector: 'audio', subir: 2 }, rapidas: { texto: 'Adjunta tu capítulo', cierre: 'button' } }, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(1500); } });
    L.push({ ...V, nombre: `tut_a_resumen_${suf}`, ruta: '/asesor/mensajes?proyecto=77', auth: ASESOR, cajas: { modal: { texto: 'Resumen Inteligente del Chat', cierre: '[role=dialog], .fixed > div', subir: 0 }, ejecutivo: { texto: 'Valeria entregó', subir: 1 } }, pasos: async (p) => { await texto(p, 'videollamada'); await clic(p, 'Resumen con IA'); await texto(p, 'Valeria entregó'); await esperar(900); } });
    L.push({ ...V, nombre: `tut_a_cuenta_${suf}`, ruta: '/cuenta', auth: ASESOR, completa: true, cajas: { ...NAV_A, datos: { texto: 'Correo electronico', subir: 4 }, clave: { texto: 'Cambiar contrasena', subir: 2 } }, pasos: async (p) => { await texto(p, 'Mi Cuenta'); await esperar(1500); } });
    const MENU_A = { lista: { selector: 'header > nav ul' }, proyectos: { selector: 'header > nav a[href="/asesor"]' }, mensajes: { selector: 'header > nav a[href="/asesor/mensajes"]' }, cuenta: { selector: 'header > nav a[href="/cuenta"]' } };
    if (movil) {
      L.push({ ...V, nombre: `tut_a_menu_${suf}`, ruta: '/asesor', auth: ASESOR, cajas: MENU_A, pasos: async (p) => { await texto(p, 'Panel de Asesoría Académica'); await esperar(800); await porSelector(p, 'button[aria-label="Abrir menu"]'); await esperar(500); } });
      L.push({ ...V, nombre: `tut_a_menu_mensajes_${suf}`, ruta: '/asesor/mensajes?proyecto=77', auth: ASESOR, cajas: MENU_A, pasos: async (p) => { await texto(p, 'videollamada'); await esperar(900); await porSelector(p, 'button[aria-label="Abrir menu"]'); await esperar(500); } });
    }
  }
  return L;
}
