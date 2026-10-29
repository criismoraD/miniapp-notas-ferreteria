package com.example.miniapp;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Acceso a la app contra el backend de CEA GROUP.
 *
 * Se entra con el identificador del negocio y la contraseña de su usuario, no
 * con el correo: el dueño de la tienda no tiene por qué recordar un correo que
 * puso la empresa al darlo de alta.
 */
public final class LoginMiniapp {

    private static final int TIMEOUT_MS = 30000;

    public interface Callback {
        void onSuccess(String token, String identificador, String nombreComercial);
        void onError(String mensaje);
    }

    private LoginMiniapp() {}

    public static boolean estaConfigurado() {
        return !BuildConfig.MINIAPP_API_URL.isEmpty();
    }

    public static void entrar(final String identificador, final String password, final Callback cb) {
        if (!estaConfigurado()) {
            cb.onError("Falta configurar la URL del servidor (MINIAPP_API_URL).");
            return;
        }
        if (identificador == null || identificador.trim().isEmpty()) {
            cb.onError("Escribe tu usuario.");
            return;
        }
        if (password == null || password.isEmpty()) {
            cb.onError("Escribe tu contraseña.");
            return;
        }

        new Thread(() -> {
            HttpURLConnection conexion = null;
            try {
                JSONObject cuerpo = new JSONObject();
                cuerpo.put("identificador", identificador.trim().toLowerCase());
                cuerpo.put("password", password);

                String url = BuildConfig.MINIAPP_API_URL.replaceAll("/+$", "") + "/miniapp/auth/login";
                conexion = (HttpURLConnection) new URL(url).openConnection();
                conexion.setRequestMethod("POST");
                conexion.setConnectTimeout(TIMEOUT_MS);
                conexion.setReadTimeout(TIMEOUT_MS);
                conexion.setDoOutput(true);
                conexion.setRequestProperty("Content-Type", "application/json; charset=utf-8");

                OutputStream salida = conexion.getOutputStream();
                salida.write(cuerpo.toString().getBytes(StandardCharsets.UTF_8));
                salida.close();

                int codigo = conexion.getResponseCode();
                InputStream flujo = (codigo >= 200 && codigo < 300)
                        ? conexion.getInputStream() : conexion.getErrorStream();
                String respuesta = leerTodo(flujo);

                if (codigo == 401) {
                    cb.onError("Usuario o contraseña incorrectos.");
                    return;
                }
                if (codigo == 403) {
                    cb.onError(detalle(respuesta, "El acceso de este negocio está desactivado."));
                    return;
                }
                if (codigo < 200 || codigo >= 300) {
                    cb.onError("No pude entrar (HTTP " + codigo + "). " + detalle(respuesta, ""));
                    return;
                }

                JSONObject objeto = new JSONObject(respuesta);
                String token = objeto.optString("token", "");
                JSONObject negocio = objeto.optJSONObject("negocio");
                if (token.isEmpty() || negocio == null) {
                    cb.onError("El servidor respondió sin sesión.");
                    return;
                }

                cb.onSuccess(token,
                        negocio.optString("identificador", identificador.trim().toLowerCase()),
                        negocio.optString("nombre_comercial", ""));

            } catch (final Exception e) {
                cb.onError("No pude conectar con el servidor: " + e.getMessage());
            } finally {
                if (conexion != null) conexion.disconnect();
            }
        }).start();
    }

    private static String detalle(String respuesta, String porDefecto) {
        try {
            JSONObject objeto = new JSONObject(respuesta);
            String mensaje = objeto.optString("detail", "");
            return mensaje.isEmpty() ? porDefecto : mensaje;
        } catch (Exception e) {
            return porDefecto;
        }
    }

    /** Resultado de la verificación de acceso del negocio. */
    public interface EstadoCallback {
        void onEstado(boolean permitido, boolean generadorImagenes, String mensaje);
        void onError(String mensaje);
    }

    /**
     * Vuelve a preguntar al backend si el negocio sigue habilitado.
     *
     * Es lo que hace que el interruptor de acceso del backoffice corte de
     * verdad: sin esto, apagar un cliente solo impedía entrar de nuevo, y quien
     * ya tenía sesión seguía usando la app y gastando Gemini sin límite.
     */
    public static void verificarEstado(final String token, final EstadoCallback cb) {
        if (!estaConfigurado() || token == null || token.isEmpty()) {
            cb.onError("Sin sesión que verificar.");
            return;
        }

        new Thread(() -> {
            HttpURLConnection conexion = null;
            try {
                String url = BuildConfig.MINIAPP_API_URL.replaceAll("/+$", "") + "/miniapp/sesion";
                conexion = (HttpURLConnection) new URL(url).openConnection();
                conexion.setRequestMethod("GET");
                conexion.setConnectTimeout(TIMEOUT_MS);
                conexion.setReadTimeout(TIMEOUT_MS);
                conexion.setRequestProperty("Authorization", "Bearer " + token);

                int codigo = conexion.getResponseCode();
                InputStream flujo = (codigo >= 200 && codigo < 300)
                        ? conexion.getInputStream() : conexion.getErrorStream();
                String respuesta = leerTodo(flujo);

                if (codigo == 404) {
                    cb.onEstado(false, false, "Este usuario no tiene un negocio vinculado.");
                    return;
                }
                if (codigo < 200 || codigo >= 300) {
                    cb.onError("HTTP " + codigo);
                    return;
                }

                JSONObject objeto = new JSONObject(respuesta);
                cb.onEstado(objeto.optBoolean("acceso_app", false),
                        objeto.optBoolean("generador_imagenes", false),
                        objeto.optString("nombre_comercial", ""));

            } catch (final Exception e) {
                cb.onError(e.getMessage() == null ? "Error de red" : e.getMessage());
            } finally {
                if (conexion != null) conexion.disconnect();
            }
        }).start();
    }

    private static String leerTodo(InputStream flujo) throws Exception {
        if (flujo == null) return "";
        java.io.ByteArrayOutputStream buffer = new java.io.ByteArrayOutputStream();
        byte[] bloque = new byte[4096];
        int leidos;
        while ((leidos = flujo.read(bloque)) != -1) buffer.write(bloque, 0, leidos);
        flujo.close();
        return buffer.toString("UTF-8");
    }
}
