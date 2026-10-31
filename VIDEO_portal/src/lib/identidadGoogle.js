/**
 * Google Identity Services: carga e inicializacion unicas para el Portal.
 *
 * Espejo de frontend/src/lib/googleIdentity.js del backoffice, con los
 * nombres en espanol del Portal. Misma razon de existir:
 *
 * Google Identity Services admite UNA sola instancia por pagina. Si se llama a
 * google.accounts.id.initialize() mas de una vez, Google ignora todas menos la
 * ultima y el boton deja de entregar el id_token con normalidad. Por eso el
 * script se carga una vez, initialize() se llama una vez, y quien necesite el
 * id_token se suscribe como oyente.
 *
 * OJO: el Client ID del Portal es DISTINTO del backoffice
 * (VITE_GOOGLE_CLIENT_ID aqui vs el del backoffice alla). El backend valida la
 * audiencia del id_token contra GOOGLE_CLIENT_ID_PORTAL, asi que un token
 * emitido para el otro producto no abre este.
 *
 * OJO (2): que el Client ID sea distinto NO cambia el nombre que Google muestra
 * en su dialogo ("Ir a ..."). Ese texto sale de la PANTALLA DE CONSENTIMIENTO,
 * que se configura una sola vez por PROYECTO de Google Cloud. Los dos Client ID
 * de CEA viven en el mismo proyecto (mismo prefijo numerico), asi que el portal
 * hereda el nombre del backoffice. Se corrige en Google Cloud Console ->
 * APIs y servicios -> Pantalla de consentimiento, no en este archivo.
 */

const IDENTIFICADOR_SCRIPT = "google-identity-services-cea-portal";
const URL_SCRIPT_GOOGLE = "https://accounts.google.com/gsi/client";

/**
 * Sufijo obligatorio de todo Client ID de aplicacion web de Google.
 *
 * POR QUE SE COMPRUEBA
 * --------------------
 * El 31/10/2026 el portal desplegado respondia "Error 400: origin_mismatch" al
 * pulsar "Continuar con Google", mientras que en local funcionaba. La causa: la
 * variable VITE_GOOGLE_CLIENT_ID del build de Cloudflare Pages se habia pegado
 * sin este sufijo (914895036295-xxxx a secas). Google resuelve el cliente y sus
 * origenes autorizados con el Client ID COMPLETO, asi que con el valor truncado
 * no encuentra ningun cliente registrado y culpa al origen. El error que ve el
 * usuario habla de "origen", pero el problema era el identificador.
 */
const DOMINIO_CLIENTE_GOOGLE = ".apps.googleusercontent.com";

/**
 * Deja el Client ID en la forma que exige Google, o lo descarta.
 *
 * - Si viene completo, lo devuelve tal cual.
 * - Si viene sin el sufijo (copia a medias), lo completa.
 * - Si no tiene forma de Client ID, devuelve "" para no dibujar un boton que
 *   Google rechazaria igual.
 *
 * @param {string} valor  Valor crudo de la variable de entorno.
 * @returns {string}      Client ID utilizable, o "".
 */
export function normalizarClientIdGoogle(valor) {
  const sinEspacios = String(valor ?? "").trim();
  if (!sinEspacios) return "";

  const sinSufijo = sinEspacios.replace(/\.apps\.googleusercontent\.com$/i, "");
  // Forma de un Client ID: <numero de proyecto>-<hash>.
  if (!/^\d+-[a-z0-9_-]+$/i.test(sinSufijo)) return "";

  return `${sinSufijo}${DOMINIO_CLIENTE_GOOGLE}`;
}

/** Valor crudo tal como llego del build. Solo para los avisos. */
const CLIENTE_GOOGLE_CRUDO = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

/** Client ID de la aplicacion web del Portal. Vacio = Google no configurado. */
export const IDENTIFICADOR_CLIENTE_GOOGLE = normalizarClientIdGoogle(CLIENTE_GOOGLE_CRUDO);

/**
 * Aviso unico al cargar el modulo. Sin esto, un valor mal copiado no deja
 * rastro: el boton se dibuja y el unico sintoma es la pantalla de Google.
 */
(function advertirSiElClienteGoogleEstaMal() {
  const crudo = String(CLIENTE_GOOGLE_CRUDO).trim();
  if (!crudo) return;

  if (!IDENTIFICADOR_CLIENTE_GOOGLE) {
    console.error(
      "[Google] VITE_GOOGLE_CLIENT_ID no tiene forma de Client ID " +
        "(se espera 123456789-abcdef.apps.googleusercontent.com). " +
        "El boton de Google no se mostrara. Revisa la variable de entorno " +
        "del despliegue y el .env del portal.",
    );
    return;
  }

  if (crudo !== IDENTIFICADOR_CLIENTE_GOOGLE) {
    console.warn(
      `[Google] VITE_GOOGLE_CLIENT_ID llego sin el sufijo "${DOMINIO_CLIENTE_GOOGLE}": ` +
        `se uso "${IDENTIFICADOR_CLIENTE_GOOGLE}". Corrige la variable de ` +
        "entorno del despliegue para que el valor sea el que muestra Google " +
        "Cloud Console.",
    );
  }
})();

let promesaCargaScript = null;
let inicializado = false;
let inicializacionFallida = false;
const oyentes = new Set();

function cargarScript() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (promesaCargaScript) return promesaCargaScript;

  promesaCargaScript = new Promise((resolver, rechazar) => {
    const alCargar = () => {
      if (window.google?.accounts?.id) {
        resolver(window.google.accounts.id);
      } else {
        promesaCargaScript = null;
        rechazar(new Error("El script de Google se descargo pero no quedo disponible."));
      }
    };
    const alFallar = () => {
      // Se libera la cache para permitir reintentar en un proximo montaje.
      promesaCargaScript = null;
      rechazar(new Error("No se pudo cargar el servicio de identidad de Google."));
    };

    const existente = document.getElementById(IDENTIFICADOR_SCRIPT);
    if (existente) {
      existente.addEventListener("load", alCargar);
      existente.addEventListener("error", alFallar);
      return;
    }

    const script = document.createElement("script");
    script.id = IDENTIFICADOR_SCRIPT;
    script.src = URL_SCRIPT_GOOGLE;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", alCargar);
    script.addEventListener("error", alFallar);
    document.head.appendChild(script);
  });

  return promesaCargaScript;
}

/**
 * Entrega el id_token a todos los oyentes suscritos.
 *
 * Google conserva la referencia al callback registrado en initialize(), de modo
 * que al desuscribir un componente el callback sigue siendo el mismo: no se
 * reinicializa nada.
 */
function entregarCredencial(respuesta) {
  if (!respuesta?.credential) return;
  oyentes.forEach((oyente) => {
    try {
      oyente(respuesta.credential);
    } catch (error) {
      console.warn(`[Google] un oyente lanzo un error: ${error.message}`);
    }
  });
}

/**
 * Prepara Google Identity Services. Es idempotente: llamarlo varias veces solo
 * inicializa una vez.
 *
 * @returns {Promise<object|null>} la instancia, o null si no hay Client ID.
 */
export async function prepararIdentidadGoogle() {
  if (!IDENTIFICADOR_CLIENTE_GOOGLE) return null;
  if (inicializado) return window.google?.accounts?.id ?? null;

  const identidad = await cargarScript();

  if (!inicializado) {
    identidad.initialize({
      client_id: IDENTIFICADOR_CLIENTE_GOOGLE,
      // Sin selector de cuenta: Google muestra su propio dialogo.
      callback: entregarCredencial,
    });
    inicializado = true;
  }

  return identidad;
}

/**
 * Se suscribe al id_token que emite Google.
 *
 * @param {Function} alRecibir  Recibe el `credential` (id_token).
 * @returns {Function}          Funcion para cancelar la suscripcion.
 */
export function suscribirCredencialGoogle(alRecibir) {
  oyentes.add(alRecibir);
  return () => oyentes.delete(alRecibir);
}

/** Google ya esta listo en esta pagina. */
export function identidadGoogleLista() {
  return inicializado && Boolean(window.google?.accounts?.id);
}

/** La inicializacion fallo (sin internet, bloqueado por el navegador...). */
export function googleFalloAlIniciar() {
  return inicializacionFallida;
}

export function marcarFalloDeGoogle() {
  inicializacionFallida = true;
}
