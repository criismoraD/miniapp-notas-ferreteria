// Pantallas REALES del portal V0.28 para los videos «Instala la app» y «Notificaciones» (celular, vertical).
// Ventana de 390 × 794 px CSS: exactamente lo que se ve debajo de la barra de estado del celular del video, con el menú
// inferior fijo abajo (por eso aquí no se captura la página completa: se centra lo que el video señala).
//
// Dos modos, como en producción:
//   apk(versión)   → el portal corre dentro de la aplicación Android: el puente nativo `PortalNativo` dice la versión
//                    instalada (1.2 muestra el aviso «Hay una versión nueva disponible»; la última publicada es 1.3) y
//                    entrega un token FCM de ejemplo, así Mi Cuenta muestra «Este dispositivo está vinculado».
//   web(permiso)   → el portal en Chrome: permiso de notificaciones («default», «granted» o «denied») y suscripción Web Push
//                    simulados (headless no tiene servicio push), así «Activar» y «Enviar prueba» terminan como en el celular.
const TESISTA = 'tut-tesista', ASESOR = 'tut-asesor';
const VISTA = { width: 390, height: 794, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const BASE = { zona: 'America/Lima', calidad: 90, vista: VISTA };

const apk = (version) => ({
  inyectar: (v) => {
    window.PortalNativo = {
      esAppNativa: () => true,
      obtenerVersion: () => v,
      // cada pedido responde a SU devolución (el cascarón y la tarjeta de Mi Cuenta piden el token casi a la vez)
      solicitarTokenFcm: () => { const cb = window.__recibirTokenFcmNativo; setTimeout(() => cb?.('fcm-token-ejemplo'), 150); },
      obtenerTokenFcm: () => 'fcm-token-ejemplo',
    };
  },
  inyectarArgs: [version],
});

const web = (permiso, suscrito = false) => ({
  inyectar: (permiso, suscrito) => {
    let estado = permiso, sub = suscrito;
    const SUB = { endpoint: 'https://push.ejemplo/portal', toJSON: () => ({ keys: { p256dh: 'BEjemplo', auth: 'ejemplo' } }), unsubscribe: async () => { sub = false; return true; } };
    const REG = { pushManager: { getSubscription: async () => (sub ? SUB : null), subscribe: async () => { sub = true; return SUB; } } };
    try {
      Object.defineProperty(Notification, 'permission', { get: () => estado, configurable: true });
      Notification.requestPermission = async () => { estado = 'granted'; return 'granted'; };
    } catch { /* sin API de notificaciones */ }
    try {
      const sw = navigator.serviceWorker;
      sw.register = async () => REG;
      Object.defineProperty(sw, 'ready', { get: () => Promise.resolve(REG), configurable: true });
    } catch { /* sin service worker */ }
  },
  inyectarArgs: [permiso, suscrito],
});

const NAV = 'nav[aria-label="Navegación principal"]';
const BARRA = {
  barra: { selector: NAV }, tabExpediente: { selector: `${NAV} a[href="/expediente"]` }, tabPagos: { selector: `${NAV} a[href="/pagos"]` },
  tabMensajes: { selector: `${NAV} a[href="/mensajes"]` }, tabCuenta: { selector: `${NAV} a[href="/cuenta"]` },
};
const BARRA_A = {
  barra: { selector: NAV }, tabProyectos: { selector: `${NAV} a[href="/asesor"]` },
  tabMensajes: { selector: `${NAV} a[href="/asesor/mensajes"]` }, tabCuenta: { selector: `${NAV} a[href="/cuenta"]` },
};
const LOGIN = {
  tarjeta: { texto: 'Iniciar sesion', subir: 2 }, correo: { selector: 'input:not([type=password]):not([type=checkbox])' },
  clave: { selector: 'input[type=password]' }, ingresar: { texto: 'Ingresar', cierre: 'button' },
};
const TARJETA = '.animate-aparicion-suave';

export function pantallasApp({ esperar, texto, centrar }) {
  const L = [];
  const escribir = async (p, sel, valor) => { await p.click(sel, { clickCount: 3 }); await p.type(sel, valor, { delay: 0 }); };
  /** Pulsa el n-ésimo botón (o enlace) cuyo texto es exactamente `t`. */
  const boton = async (p, t, n = 0) => {
    await texto(p, t);
    await p.evaluate((t, n) => {
      const norma = (x) => (x || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const els = [...document.querySelectorAll('button, a')].filter((e) => norma(e.textContent) === norma(t));
      (els[n] || els[0]).click();
    }, t, n);
  };
  const expediente = async (p) => { await texto(p, 'Porcentaje de Avance'); await esperar(1300); };
  const tarjeta = async (p, titulo) => { await centrar(p, titulo); await esperar(700); };

  // ------------------------------------------------------------ app Android (APK)
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_login_movil', ruta: '/ingresar', auth: false, cajas: LOGIN, pasos: async () => { await esperar(1500); } });
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_login_lleno_movil', ruta: '/ingresar', auth: false, cajas: LOGIN, pasos: async (p) => {
    await esperar(800);
    await escribir(p, LOGIN.correo.selector, 'valeria.rojas@correo.com');
    await escribir(p, LOGIN.clave.selector, 'tutorial');
    await p.evaluate(() => document.activeElement?.blur());
    await esperar(500);
  } });
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_apk_inicio_movil', ruta: '/expediente', auth: TESISTA, cajas: { ...BARRA, avance: { texto: 'avance acumulado', subir: 2 } }, pasos: expediente });
  L.push({ ...BASE, ...apk('1.2'), nombre: 'tut_n_apk_actualizar_movil', ruta: '/expediente', auth: TESISTA,
    cajas: { ...BARRA, aviso: { texto: 'Hay una versión nueva disponible', subir: 3 }, actualizar: { texto: 'Actualizar', cierre: 'a' }, version: { texto: 'Tienes la v1.2' } },
    pasos: async (p) => { await texto(p, 'Hay una versión nueva disponible'); await expediente(p); } });
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_apk_cuenta_movil', ruta: '/cuenta', auth: TESISTA,
    cajas: { ...BARRA, tarjeta: { texto: 'Notificaciones de la aplicación', cierre: TARJETA }, estado: { texto: 'Este dispositivo está vinculado.' }, mensaje: { texto: 'Este dispositivo quedó vinculado', subir: 1 }, vincular: { texto: 'Volver a vincular', cierre: 'button' } },
    pasos: async (p) => { await texto(p, 'Este dispositivo está vinculado.'); await tarjeta(p, 'Notificaciones de la aplicación'); } });
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_mensajes_movil', ruta: '/mensajes', auth: TESISTA,
    cajas: { ultimo: { texto: 'videollamada', subir: 1 }, entrada: { selector: 'textarea' } },
    pasos: async (p) => { await texto(p, 'videollamada'); await esperar(1500); } });
  L.push({ ...BASE, ...apk('1.3'), nombre: 'tut_n_asesor_proyectos_movil', ruta: '/asesor', auth: ASESOR,
    cajas: { ...BARRA_A, cabecera: { texto: 'Mis Proyectos Asignados', subir: 2 } },
    pasos: async (p) => { await texto(p, 'Mis Proyectos Asignados'); await esperar(1500); } });

  // ------------------------------------------------------------ portal en el navegador (Web Push)
  const CUENTA = { tarjeta: { texto: 'Notificaciones en tu celular', cierre: TARJETA } };
  L.push({ ...BASE, ...web('default'), nombre: 'tut_n_aviso_movil', ruta: '/expediente', auth: TESISTA,
    cajas: { ...BARRA, aviso: { texto: 'Entérate al instante', subir: 3 }, activar: { texto: 'Activar', cierre: 'button' } },
    pasos: async (p) => { await texto(p, 'Entérate al instante'); await expediente(p); } });
  L.push({ ...BASE, ...web('default'), nombre: 'tut_n_cuenta_off_movil', ruta: '/cuenta', auth: TESISTA,
    cajas: { ...BARRA, ...CUENTA, estado: { texto: 'Aún no activadas en este dispositivo' }, activar: { texto: 'Activar', cierre: 'button', n: 1 } },
    pasos: async (p) => { await texto(p, 'Aún no activadas'); await tarjeta(p, 'Notificaciones en tu celular'); } });
  L.push({ ...BASE, ...web('default'), nombre: 'tut_n_cuenta_on_movil', ruta: '/cuenta', auth: TESISTA,
    cajas: { ...BARRA, ...CUENTA, estado: { texto: 'Activadas en este dispositivo' }, prueba: { texto: 'Enviar prueba', cierre: 'button' }, desactivar: { texto: 'Desactivar', cierre: 'button' }, mensaje: { texto: 'Notificaciones activadas en este dispositivo', subir: 1 } },
    pasos: async (p) => {
      await texto(p, 'Aún no activadas');
      await tarjeta(p, 'Notificaciones en tu celular');
      await boton(p, 'Activar', 1);                      // el de la tarjeta (el primero es el del aviso de arriba)
      await texto(p, 'Notificaciones activadas en este dispositivo');
      await tarjeta(p, 'Notificaciones en tu celular');
    } });
  L.push({ ...BASE, ...web('granted', true), nombre: 'tut_n_cuenta_prueba_movil', ruta: '/cuenta', auth: TESISTA,
    cajas: { ...BARRA, ...CUENTA, estado: { texto: 'Activadas en este dispositivo' }, prueba: { texto: 'Enviar prueba', cierre: 'button' }, mensaje: { texto: 'Notificación de prueba enviada', subir: 1 } },
    pasos: async (p) => {
      await texto(p, 'Activadas en este dispositivo');
      await tarjeta(p, 'Notificaciones en tu celular');
      await boton(p, 'Enviar prueba');
      await texto(p, 'Notificación de prueba enviada');
      await tarjeta(p, 'Notificaciones en tu celular');
    } });
  L.push({ ...BASE, ...web('denied'), nombre: 'tut_n_cuenta_bloqueado_movil', ruta: '/cuenta', auth: TESISTA,
    cajas: { ...BARRA, ...CUENTA, ayuda: { texto: 'El navegador bloqueó las notificaciones del portal', subir: 1 } },
    pasos: async (p) => { await texto(p, 'El navegador bloqueó'); await tarjeta(p, 'Notificaciones en tu celular'); } });
  return L;
}
