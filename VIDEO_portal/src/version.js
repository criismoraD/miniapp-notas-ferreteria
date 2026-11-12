// ============================================================
// VERSION UNICA DEL PORTAL DEL CLIENTE — CEA GROUP
// ------------------------------------------------------------
// ESTE ARCHIVO ES LA FUENTE UNICA DE VERDAD de la version del
// Portal del Cliente. Ningun otro archivo debe escribir el numero
// de version a mano.
//
// La insignia se renderiza en el pie del portal, dentro de
// componentes/diseno/CascaronPortal.jsx.
//
// INCREMENTO
// Sumar 0.01 en el segundo componente por cada despliegue
// (V0.01 -> V0.02 -> V0.03 -> ...). El primer componente (mayor)
// solo se modifica cuando el usuario lo indique de forma
// explicita.
//
// HISTORIAL
// 0.28 — La APK avisa de actualizaciones disponibles: al abrir la app, si la
//        versión instalada es menor que la última publicada en /app-update.json,
//        un banner invita a descargar la nueva desde el bucket R2 (no bloquea el
//        uso; el botón de silencio dura hasta la siguiente versión). El aviso
//        solo aparece dentro de la APK nativa.
// 0.27 — La APK / portal en móvil se siente app: menú inferior fijo (estilo
//        nativo), hamburguesa retirada, footer solo en escritorio y contenido
//        con padding inferior para no chocar con la barra. En PC se mantiene
//        la barra superior; en /mensajes la barra inferior se oculta como en
//        WhatsApp. Además: icono pequeño monocromo + icono grande CEA en las
//        notificaciones FCM nativas.
// 0.26 — Notificaciones FCM nativas dentro de la APK (Firebase Cloud Messaging),
//        en paralelo al Web Push del navegador: dentro de la aplicación Android
//        registramos el token con el puente `PortalNativo` y el backend elige FCM
//        como canal preferente (una sola notificación por cuenta y aviso, sin
//        duplicados). Vinculación silenciosa al entrar, desvinculación al cerrar
//        sesión. El Web Push queda intacto para navegadores.
// 0.25 — Aplicación Android del portal (APK distribuido fuera del Play Store)
//        y notificaciones push reales con la app cerrada (Web Push / VAPID,
//        sin Firebase): el cliente y el asesor reciben un aviso en la barra
//        del celular cuando llega un mensaje del chat, cuando el asesor
//        publica un avance de la tesis o cuando se registra un pago. Nuevo
//        manifiesto PWA, service worker propio (/sw.js), pantalla sin
//        conexión, iconos oficiales y activación guiada desde Mi Cuenta o
//        desde un aviso en la barra superior. El backend despacha el push a
//        la contraparte de la conversación; los endpoints viven en
//        /api/portal/notificaciones y la tabla es compartida con el CRM.
// 0.24 — Bugfix responsive del chat del cliente: en portátiles con pantalla
//         baja la tarjeta del chat no cedía y la caja de texto quedaba fuera
//         de la vista, así que había que hacer zoom del navegador para verla.
//         Ahora la tarjeta se encoge (min-h-0) y, si ni con eso alcanza, la
//         página permite desplazamiento vertical como red de seguridad. La
//         carcasa usa 100dvh (altura real visible con la barra del navegador).
// 0.23 — Buscador del chat estilo WhatsApp: el campo "Buscar en la
//        conversación" deja de estar siempre a la vista (el cliente lo
//        confundía con el de enviar mensaje). Ahora vive tras un icono de
//        lupa en la barra del chat; al pulsarlo se despliega con flecha de
//        retroceso y Escape lo cierra. Aplica al portal del cliente y al
//        del asesor.
// 0.22 — Un solo baul de archivos en ambos portales. Se retiran las listas
//        redundantes "Versiones entregadas y validadas" (cliente) y
//        "Avances publicados al cliente" / "Entregables y Versiones Oficiales"
//        (asesor): chat, editor y entregables viven exclusivamente en el baul,
//        que ademas muestra ahora el capitulo o hito y el estado de cada avance
//        oficial. La ficha del cliente deja un unico acceso al baul y distingue
//        la pestana de lectura de avances (visor A4, no es una lista de
//        archivos). La ficha del asesor se compacta en una banda tecnica con
//        barra de avance y el retiro de versiones o entregables se hace desde
//        la propia tarjeta del baul, sin perder historial ni confirmaciones.
// 0.21 — Notas de voz y respaldo del tiempo real del chat. Un audio ya se ve
//        como reproductor compacto tipo WhatsApp (play/pausa, barra tocable y
//        velocidad 1x/1.5x/2x): sin nombre de archivo, sin peso, sin boton de
//        descarga y sin la opcion de las opciones nativas del navegador, y los
//        audios ya no pueden marcarse como avance oficial. El hilo se relee al
//        volver a la pestana y, si el canal de Realtime se cae, sondea cada
//        5 segundos (antes 20): el mensaje del otro deja de tardar varios
//        segundos en aparecer. La burbuja propia del asesor pasa de dorado
//        oscuro a azul marino corporativo (#0F265C). El backend marca
//        previsualizables los audios aunque el Content-Type llegue con
//        parametros, y el payload de Realtime aplica la misma regla
//        (migracion 077, pendiente de ejecutar en Supabase).
// 0.20 — Cuentas de prueba del Portal (TEST Asesor y TEST Cliente con
//        expediente, contrato, cuotas y proyecto). Una cuenta de prueba con
//        rol_portal explicito ya puede iniciar sesion, y sus fichas quedan
//        ocultas en el backoffice para todo el mundo salvo la cuenta maestra:
//        se cierran los listados de clientes, comprobantes, asesores, KPIs del
//        dashboard y las fichas por id que no aplicaban el filtro.
// 0.19 — Acceso al Portal del Cliente restringido a cuentas con expediente
//        de categoria ACADEMICO. Un ROLE_CLIENT de la miniapp (Gestion
//        Empresarial) o de un servicio LEGAL ya no inicia sesion, ni con
//        contrasena ni con Google: su servicio se atiende en otro sistema.
//        El filtro se aplica en el embudo unico de autenticacion.
// 0.18 — Rediseño integral de Cursos y Diplomados. Un solo llamado
//        /api/portal/cursos/catalogo devuelve los cursos generales para todas las
//        carreras, cuatro recomendados segun la carrera real del tesista y la
//        busqueda flexible por nombre, keyword, abreviatura o area (sin tildes y
//        con coincidencias parciales, asi "Software" encuentra Ingenieria de
//        Software). El catalogador oficial de carreras vive en su propia tabla,
//        de modo que una carrera nueva se agrega sin tocar componentes. El
//        temario llega con hasta 5 modulos de 3 lecciones por curso, video real
//        de YouTube en el primer modulo y material didactico en los demas; se
//        retiran quiz, examenes y calificaciones. Selector de vista tipo
//        explorador (Iconos medianos, Lista y Detalles), todos los cursos en
//        modalidad Virtual y el candado de vigencia aplicado en el backend: si el
//        servicio del tesista vencio, la estructura responde 403 aunque se llame
//        a la API sin pasar por la pantalla.
// 0.17 — Baul de archivos compartido y editor de tesis exclusivo del portal.
//        El asesor y el cliente ven la MISMA lista de archivos (chat, editor y
//        entregables) porque ambos portales llaman al mismo servicio; los
//        avances oficiales quedan como categoria aparte y se pueden marcar
//        desde el chat o desde el editor. Cada archivo recibe etiquetas y
//        descripcion de la IA sin mandar el binario al modelo. Las imagenes del
//        editor ya no viajan como base64 dentro del JSON: mientras el asesor
//        escribe viven en su equipo y se suben al guardar, de modo que recargar
//        la pagina ya no las borra. El editor de tesis se retiro del backoffice
//        y solo existe aqui, en /asesor/:id/editor.
// 0.16 — Chat del expediente sin el salto de red a Realtime: los mensajes
//        nuevos, editados y eliminados los difunde un trigger de Postgres en el
//        mismo commit (migración 073), así que dejan de esperar a que el backend
//        alcance la API REST. El remitente deduplica el eco del propio mensaje y
//        la consola avisa si el tiempo real está deshabilitado.
// 0.15 — Chat en tiempo real con Supabase Realtime: el hilo con el asesor se
//        actualiza al instante (mensajes nuevos, editados, eliminados y chat
//        limpiado) sin esperar el sondeo. El backend emite un token de vida
//        corta acotado al canal del expediente y el navegador se conecta
//        directo a Supabase, sin abrir WebSockets en Cloud Run. Si el canal no
//        está disponible, queda el sondeo de respaldo cada 20 segundos.
// 0.14 — Baul de archivos del expediente, modo sepia/oscuro en el visor de
//        tesis, buscador rapido Ctrl+K, reporte imprimible, chat con notas de
//        voz y acceso a Cursos desde el portal del cliente.
// 0.13 — Login con Google en produccion: el Client ID se valida y se completa
//        antes de entregarlo a Google Identity Services. El despliegue quedo con
//        VITE_GOOGLE_CLIENT_ID sin el sufijo ".apps.googleusercontent.com", asi
//        que Google no reconocia el cliente y respondia "Error 400:
//        origin_mismatch" aunque el origen si estuviera bien. Ahora, si el valor
//        llega truncado se completa, y si no tiene forma de Client ID el boton no
//        se dibuja y la consola dice exactamente que revisar.
// 0.12 — Portal del Cliente publicado en Cloudflare Pages con el subdominio
//        portal.grupoceaperu.com. Se agregan Pages Functions que reenvian /api
//        y /portal a Cloud Run (sin CORS) y la base del API pasa a ser relativa
//        en produccion. Las recargas de las rutas del SPA ya funcionan en el
//        subdominio.
// 0.11 — Editor de Tesis APA 7 en el portal del asesor: cinta de opciones,
//        lienzo con hojas A4, indice automatico, referencias APA, versiones,
//        comentarios, respaldo local en el dispositivo y modo movil. Incluye
//        la importacion de un Word (.docx) para seguir editandolo aqui, con
//        tres modos: en el cursor, al final o reemplazando el borrador (con
//        respaldo privado automatico). Se retira el editor colaborativo: el
//        tesista ya no escribe nada, solo visualiza y descarga los avances
//        publicados, con el candado de cuotas vencidas.
//        RNF-01 en el editor: el titulo del proyecto, el nombre del .docx
//        exportado y la firma de los comentarios del tesista se muestran solo
//        con el PRIMER NOMBRE. La limpieza se hace al leer, asi que el dato
//        guardado queda intacto para el backoffice.
// 0.08 — Editor Word colaborativo del documento de trabajo (TipTap con tablas,
//        alineacion, encabezados, exportar a Word e imprimir, guardado con
//        marcas de tiempo y aviso de quien mas esta editando) y resumen
//        inteligente del chat con IA (resumen ejecutivo, acuerdos, proximos
//        pasos y participantes). Ademas: avisos de privacidad en el portal y
//        ajustes en Mi Expediente, Mis Proyectos y la ficha del proyecto.
// 0.07 — Carga mas ligera: cada pantalla se baja solo cuando se abre (la primera
//        descarga paso de 612 KB a 262 KB) y el editor de TipTap, que pesa 305 KB,
//        ya no se descarga hasta que el tesista pulsa "Escribir mi capitulo".
//        El editor del borrador ademas ya refleja lo que devuelve la IA y se
//        limpia al enviar.
// 0.06 — Chatalnivel de herramientas: se puede CORREGIR y BORRAR un mensaje propio
//        (el borrado es lógico: la burbuja desaparece pero el registro se
//        conserva como respaldo del expediente), BÚSQUEDA en el hilo y
//        RESPUESTAS RÁPIDAS por rol. Además, el editor del borrador ya refleja
//        lo que devuelve la IA y se limpia al enviar.
// 0.05 — Chat al estilo WhatsApp: lo propio a la derecha y lo del otro a la
//        izquierda, con el color según el rol de quien mira (dorado oscuro
//        para el asesor, azul para el cliente) y etiqueta de autor correcta.
//        El login del portal ya devuelve el id del propio usuario: sin él
//        ninguna burbuja podía reconocerse como propia.
// 0.04 — Cartera del asesor (solo ROLE_ADVISOR): Mis Proyectos con progreso,
//        semáforo y no leídos + ficha por proyecto con entregables y chat.
//        Rutas y menú separados por rol; el asesor ya no pisa el backoffice.
// Antes de este esquema unificado el portal seguia una numeracion
// semantica de tres segmentos (1.1.0, 1.2.0) que se reinicia
// aqui. Ese historial queda archivado en el historial de Git.
// ============================================================

// Version visible del Portal del Cliente (pie del portal).
export const VERSION_PORTAL = "0.28";
