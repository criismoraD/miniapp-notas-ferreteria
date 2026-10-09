package com.example.miniapp;

import android.app.Application;
import android.content.Context;

/** Contexto global de la app (para utilidades estáticas). */
public class App extends Application {
    private static Context ctx;

    @Override public void onCreate() {
        super.onCreate();
        ctx = getApplicationContext();
    }

    public static Context get() {
        return ctx;
    }
}
