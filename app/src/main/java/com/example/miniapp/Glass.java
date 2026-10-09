package com.example.miniapp;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.LayerDrawable;
import android.view.View;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;

/**
 * Utilidades de estética "premium glass": fondos translúcidos con degradado,
 * bordes suaves, sombras y animaciones reutilizables.
 */
public final class Glass {

    private Glass() {}

    /** Paleta glass de la app. */
    public static final int GREEN   = Color.rgb(24, 76, 58);
    public static final int INK     = Color.rgb(30, 48, 38);
    public static final int MUTED   = Color.rgb(118, 128, 120);
    public static final int PAPER   = Color.rgb(244, 247, 243);
    public static final int LINE    = Color.rgb(228, 233, 227);
    public static final int LIME    = Color.rgb(216, 240, 120);

    /**
     * Fondo de pantalla con degradado muy sutil (efecto premium).
     * Se usa como fondo del root; el contenido glass flota encima.
     */
    public static Drawable screenBackground(Context c) {
        GradientDrawable g = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{ Color.rgb(238, 243, 236), Color.rgb(246, 248, 244), Color.rgb(232, 238, 230) });
        g.setCornerRadius(0f);
        return g;
    }

    /**
     * Tarjeta glass: fondo blanco translúcido con degradado, borde claro y esquinas.
     * @param tint color de tinte (p. ej. verde suave); usa Color.WHITE para neutra.
     */
    public static Drawable glassCard(Context c, int tint, int radiusDp, float alpha) {
        int base = tint == 0 ? Color.WHITE : tint;
        int top = withAlpha(lighten(base, 0.06f), alpha);
        int bottom = withAlpha(base, alpha);

        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM, new int[]{ top, bottom });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(dp(c, 1), withAlpha(Color.WHITE, 0.55f));

        return grad;
    }

    /** Tarjeta glass oscura (para secciones verdes/premium). */
    public static Drawable glassDark(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ Color.rgb(32, 92, 70), Color.rgb(18, 62, 47) });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(dp(c, 1), Color.rgb(66, 120, 96));
        return grad;
    }

    /** Botón con degradado premium. */
    public static Drawable gradientButton(Context c, int c1, int c2, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.LEFT_RIGHT, new int[]{ c1, c2 });
        grad.setCornerRadius(dp(c, radiusDp));
        return grad;
    }

    /** Círculo glass con tinte. */
    public static GradientDrawable circle(Context c, int color, int radiusDp) {
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(color);
        g.setCornerRadius(dp(c, radiusDp));
        return g;
    }

    /* ----------------------------- Animaciones ----------------------------- */

    /** Entrada suave: fade + deslizamiento hacia arriba. */
    public static void animateIn(View v, int delayMs) {
        v.setAlpha(0f);
        v.setTranslationY(dp(v.getContext(), 16));
        v.animate().alpha(1f).translationY(0f)
                .setStartDelay(delayMs)
                .setDuration(420)
                .setInterpolator(new DecelerateInterpolator())
                .start();
    }

    /** Entrada en cascada para listas: retraso incremental por índice. */
    public static void animateInStaggered(View v, int index) {
        animateIn(v, Math.min(index, 12) * 55);
    }

    /** Pulso infinito (para orbes / indicadores de escucha). */
    public static ObjectAnimator pulse(View v, long periodMs) {
        ObjectAnimator a = ObjectAnimator.ofFloat(v, "scaleX", 1f, 1.12f, 1f);
        a.setDuration(periodMs);
        a.setRepeatCount(ValueAnimator.INFINITE);
        a.setInterpolator(new AccelerateDecelerateInterpolator());
        a.start();
        ObjectAnimator b = ObjectAnimator.ofFloat(v, "scaleY", 1f, 1.12f, 1f);
        b.setDuration(periodMs);
        b.setRepeatCount(ValueAnimator.INFINITE);
        b.setInterpolator(new AccelerateDecelerateInterpolator());
        b.start();
        return a;
    }

    /** Rebote al tocar (feedback táctil). */
    public static void pressBounce(View v) {
        v.animate().scaleX(0.96f).scaleY(0.96f).setDuration(90)
                .withEndAction(() -> v.animate().scaleX(1f).scaleY(1f).setDuration(120).start())
                .start();
    }

    /** Aparición de la pantalla completa (fade + leve escala). */
    public static void screenEnter(View v) {
        v.setAlpha(0f);
        v.setScaleX(0.985f);
        v.setScaleY(0.985f);
        v.animate().alpha(1f).scaleX(1f).scaleY(1f)
                .setDuration(320)
                .setInterpolator(new DecelerateInterpolator())
                .start();
    }

    /* ------------------------------- Helpers ------------------------------- */

    public static int dp(Context c, float n) {
        return Math.round(n * c.getResources().getDisplayMetrics().density);
    }

    public static int withAlpha(int color, float a) {
        int alpha = Math.round(Color.alpha(color) * a);
        return Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color));
    }

    public static int lighten(int color, float amount) {
        int r = Math.min(255, Math.round(Color.red(color) + 255 * amount));
        int g = Math.min(255, Math.round(Color.green(color) + 255 * amount));
        int b = Math.min(255, Math.round(Color.blue(color) + 255 * amount));
        return Color.rgb(r, g, b);
    }
}
