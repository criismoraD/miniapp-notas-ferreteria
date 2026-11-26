package com.example.miniapp;

import android.app.Application;
import android.content.Context;

/** Contexto global de la app (para utilidades estáticas). */
public class App extends Application {
    private static Context ctx;

    @Override public void onCreate() {
        super.onCreate();
        ctx = getApplicationContext();
        // Skin guardado (terracota por defecto) antes de que se infle cualquier UI.
        Glass.applySkin(getSkin());
    }

    public static Context get() {
        return ctx;
    }

    public static final int RUBRO_FERRETERIA = 0;
    public static final int RUBRO_CAFE = 1;

    /** Skin activo: 0 = Terracota & Crema (defecto), 1 = Clásico CAT. */
    public static int getSkin() {
        if (ctx == null) return Glass.SKIN_TERRACOTA;
        return ctx.getSharedPreferences("ferreteria", MODE_PRIVATE)
                .getInt("skin", Glass.SKIN_TERRACOTA);
    }

    public static void setSkin(int skin) {
        if (ctx == null) return;
        ctx.getSharedPreferences("ferreteria", MODE_PRIVATE)
                .edit().putInt("skin", skin).apply();
    }

    /**
     * Rubro activo.
     *
     * La app dejó de preguntar si el negocio es ferretería o cafetería: ahora es
     * siempre "personalizado" y el usuario escribe su propio nombre. Se conserva
     * la constante para no romper las preferencias ya guardadas en los equipos
     * que venían usando la versión anterior.
     */
    public static int getRubro() {
        return RUBRO_FERRETERIA;
    }

    public static void setRubro(int rubro) {
        if (ctx == null) return;
        ctx.getSharedPreferences("ferreteria", MODE_PRIVATE)
                .edit().putInt("rubro", rubro).apply();
    }

    public static boolean isCafe() {
        return getRubro() == RUBRO_CAFE;
    }
}
