/**
 * Service Worker del Portal del Cliente de GROUP CEA.
 *
 * Vive en la raíz (/sw.js) para controlar todo el origen. Hace tres cosas:
 *   1. Permite instalar el portal como PWA y abrirlo sin barra del navegador.
 *   2. Muestra una pantalla propia cuando no hay internet.
 *   3. Recibe las notificaciones Web Push (VAPID) y las deja en la barra de
 *      Android aunque la aplicación esté cerrada. Al tocarlas, abre la ruta
 *      exacta del portal (mensajes, pagos o expediente).
 *
 * No cachea /api ni /portal: las respuestas del backend siempre van a la red.
 */

const VERSION_SW = "portal-cea-v1";
const CACHE_ESTATICO = `portal-cea-estatico-${VERSION_SW}`;
const CACHE_PERMITIDO = new Set([CACHE_ESTATICO]);

const ARCHIVOS_BASE = [
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_ESTATICO);
      // addAll falla entero si un archivo no existe; se agregan uno por uno
      // para que un icono ausente no impida instalar el service worker.
      await Promise.all(
        ARCHIVOS_BASE.map((ruta) =>
          cache.add(ruta).catch((error) => {
            console.warn("[SW Portal] No se pudo precachear", ruta, error);
          }),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(
        nombres
          .filter((nombre) => !CACHE_PERMITIDO.has(nombre))
          .map((nombre) => caches.delete(nombre)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (evento) => {
  if (evento.data?.tipo === "OMITIR_ESPERA") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (evento) => {
  const solicitud = evento.request;

  // Las escrituras y las peticiones externas nunca se interceptan.
  if (solicitud.method !== "GET") return;

  const url = new URL(solicitud.url);
  if (url.origin !== self.location.origin) return;

  // El backend y el proxy de Cloudflare Pages siempre van directo a la red.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/portal/")) {
    return;
  }

  // Navegación: red primero y, si no hay internet, pantalla offline propia.
  if (solicitud.mode === "navigate") {
    evento.respondWith(
      fetch(solicitud).catch(async () => {
        const offline = await caches.match("/offline.html");
        return (
          offline ||
          new Response("Sin conexión", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
    return;
  }

  // Recursos estáticos con hash o iconos: caché primero y se refresca solo.
  const esRecursoEstatico =
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/assets/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".webp") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".woff2");

  if (!esRecursoEstatico) return;

  evento.respondWith(
    (async () => {
      const enCache = await caches.match(solicitud);
      if (enCache) return enCache;

      const respuesta = await fetch(solicitud);
      if (respuesta.ok) {
        const copia = respuesta.clone();
        const cache = await caches.open(CACHE_ESTATICO);
        cache.put(solicitud, copia).catch(() => {});
      }
      return respuesta;
    })(),
  );
});

// ============================================================
// Web Push (VAPID): llega con la aplicación cerrada
// ============================================================
self.addEventListener("push", (evento) => {
  let datos = {};
  if (evento.data) {
    try {
      datos = evento.data.json();
    } catch {
      datos = { cuerpo: evento.data.text() };
    }
  }

  const titulo = datos.titulo || "Portal CEA";
  const etiqueta = datos.tag || "portal-cea";
  const opciones = {
    body: datos.cuerpo || "Tienes una novedad en tu portal.",
    icon: datos.icono || "/icons/icon-192.png",
    badge: datos.badge || "/icons/icon-192.png",
    tag: etiqueta,
    renotify: Boolean(datos.tag),
    data: datos.data || { url: "/" },
    actions: Array.isArray(datos.actions) && datos.actions.length
      ? datos.actions
      : [{ action: "abrir", title: "Abrir portal" }],
    vibrate: [200, 100, 200],
    requireInteraction: false,
  };

  evento.waitUntil(self.registration.showNotification(titulo, opciones));
});

// ============================================================
// Clic en la notificación: enfocar la app o abrir la ruta exacta
// ============================================================
self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();

  const ruta = evento.notification.data?.url || "/";
  const destino = new URL(ruta, self.location.origin).href;

  evento.waitUntil(
    (async () => {
      const ventanas = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const ventana of ventanas) {
        if (ventana.url.startsWith(self.location.origin)) {
          await ventana.focus();
          if ("navigate" in ventana) {
            return ventana.navigate(destino);
          }
          return undefined;
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow(destino);
      }
      return undefined;
    })(),
  );
});
