package com.example.miniapp;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * Sesión del negocio en la app.
 *
 * Guarda el token que devuelve el backend al entrar, más el identificador y el
 * nombre comercial. Vive en su propio archivo de preferencias (no en las del
 * negocio) porque sobrevive a los cambios de configuración y no depende del
 * rubro, que ya no existe.
 */
public final class SesionMiniapp {

    private static final String ARCHIVO = "sesion_miniapp";
    private static final String CLAVE_TOKEN = "token";
    private static final String CLAVE_IDENTIFICADOR = "identificador";
    private static final String CLAVE_NOMBRE = "nombre_comercial";

    private SesionMiniapp() {}

    private static SharedPreferences preferencias(Context contexto) {
        return contexto.getSharedPreferences(ARCHIVO, Context.MODE_PRIVATE);
    }

    public static boolean tieneSesion(Context contexto) {
        return !token(contexto).isEmpty();
    }

    public static String token(Context contexto) {
        return preferencias(contexto).getString(CLAVE_TOKEN, "");
    }

    public static String identificador(Context contexto) {
        return preferencias(contexto).getString(CLAVE_IDENTIFICADOR, "");
    }

    public static String nombreComercial(Context contexto) {
        return preferencias(contexto).getString(CLAVE_NOMBRE, "");
    }

    public static void guardar(Context contexto, String token, String identificador, String nombre) {
        preferencias(contexto).edit()
                .putString(CLAVE_TOKEN, token == null ? "" : token)
                .putString(CLAVE_IDENTIFICADOR, identificador == null ? "" : identificador)
                .putString(CLAVE_NOMBRE, nombre == null ? "" : nombre)
                .apply();
    }

    public static void cerrar(Context contexto) {
        preferencias(contexto).edit().clear().apply();
    }
}
