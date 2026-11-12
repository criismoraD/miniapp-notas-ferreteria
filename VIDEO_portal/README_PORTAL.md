# Portal del Cliente — GROUP CEA

> **Snapshot del portal tal como está en producción (2026-11-12, `VERSION_PORTAL 0.28`):**
> APK nativa con menú inferior y vínculos directos, notificaciones FCM (Web Push en
> navegador), `/app-update.json` para aviso de actualización, iconos oficiales, manifiesto PWA,
> `sw.js`, `_headers`, APK del portal descargable desde `https://media.grupoceaperu.com/apk/…`.
> Este directorio es copia exacta del frontend real para que el motor de video capture las
> mismas pantallas que ve el cliente (`Mi Cuenta → Notificaciones`, barra inferior estilo app).

Frontend del **Portal del Cliente**, para tesistas y asesores registrados.

Es un proyecto **independiente del backoffice**, pero consume **el mismo backend**
(`Cea_proyecto\backend`). Los dos pueden levantarse al mismo tiempo.

## Mapa del monorepo

```
Cea_proyecto/
├── backend/      <- BACKEND COMPARTIDO (FastAPI, puerto 8000)
│   └── app/routers/portal/auth.py   <- endpoints /portal/auth/*
├── frontend/     <- Backoffice ERP/CRM   (React + Vite, puerto 5173)
└── portal_front/ <- ESTE PROYECTO       (React + Vite, puerto 5174)
```

**Qué se comparte y qué no**

| Capa | Compartida con el backoffice |
| :--- | :--- |
| Backend / API | Sí — un solo proceso FastAPI, prefijo `/portal` |
| Base de datos | Sí — misma PostgreSQL, misma tabla `usuarios` |
| Secreto JWT | Sí — el portal emite tokens que el backoffice tambien valida |
| Despliegue | Sí — mismo servicio Cloud Run `cea-crm-backend` |
| Frontend | **No** — este proyecto, con su propio `package.json` y puerto |
| URL publica | **No** — `portal.grupoceaperu.com` frente a `admin.grupoceaperu.com` |

## Correrlo en local

```powershell
# 1. (solo la primera vez) dependencias del backend + los dos frontends
cd APP_BACKOFFICE
powershell -ExecutionPolicy Bypass -File ".\instalar_dependencias.ps1"

# 2. Levantar backend + portal (abre el navegador solo)
powershell -ExecutionPolicy Bypass -File ".\iniciar_portal.ps1"
```

- Portal: <http://localhost:5174/ingresar>
- API (Swagger): <http://localhost:8000/docs>

Para levantar las tres cosas a la vez (backoffice + portal), abre
`iniciar_portal.ps1` y `iniciar_servidores.ps1` en ventanas separadas.

## Configuracion (`.env`)

| Variable | Para que sirve |
| :--- | :--- |
| `VITE_API_BASE_URL` | URL de la API compartida. Local: `http://localhost:8000` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google (boton "Continuar con Google") |

> **`VITE_GOOGLE_CLIENT_ID` debe ser EXACTAMENTE el mismo valor que
> `GOOGLE_CLIENT_ID` en `Cea_proyecto\backend\.env`.** El backend valida que el
> `id_token` haya sido emitido para esa aplicacion; si difieren, responde 401.
> Si queda vacio, el boton de Google no aparece y solo funciona correo + contrasena.

### CORS (obligatorio)

El portal corre en el puerto **5174**. Si ese origen no esta en `CORS_ORIGINS`
del backend, el navegador bloquea el login. Ya se agrego al `.env` local, pero
si creas el `.env` desde cero, `Cea_proyecto\backend\.env.example` ya trae:

```
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174
```

## Reglas de acceso (las aplica el backend, no este frontend)

1. Solo entran `ROLE_CLIENT` (tesista) y `ROLE_ADVISOR` (asesor). Cualquier otro
   rol recibe 403, aunque sus credenciales sean validas.
2. **El portal nunca crea cuentas.** El correo debe estar registrado de antemano
   en la tabla `usuarios` (el equipo lo registra cuando el cliente paga).
3. Un token del portal es valido tambien para el backoffice si el rol lo
   permite: al agregar endpoints al portal, validar siempre el rol en el backend.

## Pantallas

| Ruta | Que se ve |
| :--- | :--- |
| `/ingresar` | Login. Fondo panoramico de marca + panel de texto a la izquierda y tarjeta de ingreso a la derecha. |
| `/expediente` | "Mi Expediente": avance, semaforo, asesor, versiones entregadas, servicios del contrato + **borrador de avance** (editor TipTap, IA y transcripción). |
| `/mensajes` | Chat con el asesor, en pagina aparte, con subida de archivos. |
| `/cuenta` | Datos de la cuenta. |

El chat tiene pantalla propia a proposito: es una herramienta de trabajo con
hilo largo y adjuntos, no un bloque mas de la ficha del expediente.

## Endpoints que usa este frontend

| Metodo | Ruta | Descripcion |
| :--- | :--- | :--- |
| POST | `/portal/auth/google` | Login con Google OAuth (`id_token`) |
| POST | `/portal/auth/login` | Login con correo + contrasena (fallback) |
| GET | `/portal/auth/me` | Datos del usuario autenticado |
| GET | `/api/portal/expediente` | Ficha del expediente del cliente autenticado |
| GET | `/api/portal/mensajes` | Hilo con el asesor (marca como leidos) |
| POST | `/api/portal/mensajes` | Enviar un mensaje de texto |
| POST | `/api/portal/mensajes/adjunto` | Subir un archivo (multipart: `archivo` + `contenido`) |
| GET | `/api/portal/mensajes/{id}/archivo` | Descargar el adjunto de un mensaje |
| GET | `/api/portal/mensajes/no-leidos` | Contador de mensajes sin leer |
| POST | `/api/portal/asistencia-redaccion` | Mejorar un borrador con IA (`texto` + `instruccion`: mejorar/formalizar/resumir/corregir) |
| POST | `/api/portal/transcribir` | Transcribir audio/video a texto (multipart: `archivo`), devuelve el texto transcrito |
| GET | `/api/portal/notificaciones/clave-publica` | Clave publica VAPID para suscribir este navegador |
| POST | `/api/portal/notificaciones/suscripcion` | Registrar/renovar la suscripcion push de este dispositivo |
| POST | `/api/portal/notificaciones/desuscripcion` | Eliminar la suscripcion push de este dispositivo |
| POST | `/api/portal/notificaciones/test` | Notificacion de prueba al usuario autenticado |

**Ninguno de estos endpoints acepta un `expediente_id`:** el backend siempre
resuelve el expediente a partir del usuario del token. Por eso no hay forma de
que un cliente pida el chat o el archivo de otra tesista cambiando un id.

Los adjuntos se descargan pidiendo el blob con axios, no con un `<a href>`: el
endpoint exige el JWT, que viaja en la cabecera y no en la URL.

**Todavia no hay endpoints de pagos ni comprobantes.** Por eso el panel muestra
esos modulos marcados como "Proximamente". Cuando se agreguen, crear un servicio
nuevo en `src/servicios/` siguiendo el patron de `servicioAutenticacionPortal.js`.

## Estructura del proyecto

```
src/
├── App.jsx                              # rutas del portal
├── main.jsx                             # punto de entrada
├── index.css                            # tokens de marca + animaciones
├── version.js                           # VERSION_PORTAL (pie del portal)
├── lib/utilidades.js                    # cn() + etiquetas de rol
├── servicios/                           # llamadas HTTP (axios)
├── contexto/                            # estado de sesion
├── rutas/                               # RutaProtegidaPortal
├── componentes/
│   ├── comunes/                         # Marca, Boton, Etiqueta, Tarjeta, EditorTextoPortal, BorradorAvance...
│   ├── autenticacion/                   # BotonGoogleIdentity
│   └── diseno/                          # CascaronPortal (layout)
└── paginas/                             # IniciarSesion, MiExpediente, Mensajes, MiCuenta
```

### Borrador de avance (editor + IA + transcripción)

`BorradorAvance.jsx` (en `/expediente`) combina:

- **Editor tipo Word**: TipTap (`@tiptap/react` + `@tiptap/starter-kit`, MIT):
  negrita, cursiva, H1/H2, listas, cita, deshacer/rehacer. Contenido en HTML.
- **IA de redacción**: botón "Mejorar con IA" → `POST /api/portal/asistencia-redaccion`
  (mock local por defecto; OpenAI/Gemini con llaves). Reemplaza el borrador.
- **Transcripción**: botón "Transcribir audio/video" → `POST /api/portal/transcribir`
  (mp3/wav/m4a/ogg/webm/mp4/mov/avi/mkv). El texto se agrega al borrador.
- **Guardado local**: el borrador vive en `localStorage` (`cea-portal-borrador-avance`).
- **Envío al asesor**: manda el texto plano por `POST /api/portal/mensajes`
  (queda trazabilidad en el chat, RF-03.3).

Convenciones: identificadores y carpetas en **espanol**; iconos **Lucide**
(la marca prohibe emojis); sin archivos monolithicos.

## Compilar para produccion

```powershell
npm run build     # genera dist/
```

`public\_redirects` ya incluye la regla `/*  /index.html  200` de Cloudflare
Pages para que las rutas del portal funcionen al recargar.

## Aplicacion Android (APK)

El portal tambien se distribuye como **APK directo** (fuera del Play Store),
compilado en `APP_BACKOFFICE\app_portal_android`. Es una **TWA**: abre el portal
en Chrome con icono propio y permite **notificaciones push con la app cerrada**
(Web Push / VAPID, sin Firebase). Para que Chrome verifique la app, este
proyecto publica en `public\.well-known\assetlinks.json` las huellas SHA-256 de
los keystores que firman el APK. Detalles completos de compilacion, firma,
distribucion y limitaciones: `APP_BACKOFFICE\app_portal_android\README.md`.

Las notificaciones se activan en el portal en **Mi Cuenta -> Notificaciones en
tu celular** (o con el aviso que aparece en la barra superior). Llegan cuando:
el asesor escribre un mensaje, publica un avance de la tesis, el backoffice
registra un pago, o el cliente sube un voucher (avisa al asesor).
