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

    /** Rubro activo: 0 = Ferretería (defecto), 1 = Venta de café. */
    public static int getRubro() {
        if (ctx == null) return Rubro.FERRETERIA;
        return ctx.getSharedPreferences("ferreteria", MODE_PRIVATE)
                .getInt("rubro", Rubro.FERRETERIA);
    }

    public static void setRubro(int rubro) {
        if (ctx == null) return;
        ctx.getSharedPreferences("ferreteria", MODE_PRIVATE)
                .edit().putInt("rubro", rubro).apply();
    }
}
