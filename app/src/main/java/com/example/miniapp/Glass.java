package com.example.miniapp;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.view.View;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.view.animation.OvershootInterpolator;

/**
 * Sistema de diseño "Executive Premium Glass": paleta Azul Corporativo y Dorado,
 * tarjetas translúcidas con bordes metálicos/especulares y micro-animaciones fluidas.
 */
public final class Glass {

    private Glass() {}

    /* ------------ Paleta Ejecutiva: Azul Corporativo y Dorado ------------ */
    public static final int CORP_BLUE   = Color.rgb(15, 44, 89);     // #0F2C59 Azul corporativo principal
    public static final int ROYAL_BLUE  = Color.rgb(27, 73, 138);    // #1B498A Azul real luminoso
    public static final int NAVY_DEEP   = Color.rgb(10, 25, 47);     // #0A192F Azul marino profundo (texto)
    public static final int BLUE_SOFT   = Color.rgb(235, 242, 250);  // #EBF2FA Superficie azul hielo

    public static final int GOLD        = Color.rgb(212, 175, 55);   // #D4AF37 Dorado metálico clásico
    public static final int GOLD_BRIGHT = Color.rgb(243, 198, 77);   // #F3C64D Dorado brillante (acentos/CTAs)
    public static final int GOLD_DEEP   = Color.rgb(182, 139, 30);   // #B68B1E Dorado bruñido (alto contraste)
    public static final int GOLD_SOFT   = Color.rgb(253, 246, 226);  // #FDF6E2 Superficie champagne dorado

    /* Alias semánticos para mantener compatibilidad total en toda la app */
    public static final int GREEN       = CORP_BLUE;
    public static final int INK         = NAVY_DEEP;
    public static final int MUTED       = Color.rgb(71, 85, 105);    // #475569 Pizarra de alto contraste
    public static final int PAPER       = Color.rgb(242, 246, 252);  // #F2F6FC Fondo perlado ejecutivo
    public static final int LINE        = Color.rgb(203, 213, 225);  // #CBD5E1 Borde nítido
    public static final int LIME        = GOLD_BRIGHT;

    /**
     * Fondo de pantalla con degradado perlado-azul muy sutil (aspecto premium).
     */
    public static Drawable screenBackground(Context c) {
        GradientDrawable g = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{
                        Color.rgb(236, 242, 250),
                        Color.rgb(246, 249, 253),
                        Color.rgb(230, 238, 248)
                });
        g.setCornerRadius(0f);
        return g;
    }

    /**
     * Tarjeta glass: fondo translúcido con degradado, borde definido y esquinas suaves.
     */
    public static Drawable glassCard(Context c, int tint, int radiusDp, float alpha) {
        int base = tint == 0 ? Color.WHITE : tint;
        int top = withAlpha(lighten(base, 0.05f), alpha);
        int bottom = withAlpha(base, alpha);

        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM, new int[]{ top, bottom });
        grad.setCornerRadius(dp(c, radiusDp));

        // Borde inteligente: dorado suave si el tinte es cálido, azul/plata si es frío o blanco
        boolean warm = Color.red(base) > Color.blue(base) + 12;
        int strokeColor = warm ? Color.rgb(229, 193, 88) : Color.rgb(203, 213, 225);
        grad.setStroke(Math.max(1, dp(c, 1.4f)), strokeColor);
        return grad;
    }

    /** Tarjeta glass Champagne Dorado (para destacados y voz). */
    public static Drawable glassGold(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{ Color.rgb(255, 253, 245), Color.rgb(251, 240, 206) });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(Math.max(1, dp(c, 1.5f)), Color.rgb(229, 193, 88));
        return grad;
    }

    /** Tarjeta glass Azul Corporativo suave. */
    public static Drawable glassBlue(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{ Color.rgb(242, 247, 253), Color.rgb(223, 236, 250) });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(Math.max(1, dp(c, 1.5f)), Color.rgb(155, 187, 240));
        return grad;
    }

    /** Tarjeta glass oscura (Azul Corporativo profundo + borde Dorado metálico). */
    public static Drawable glassDark(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ ROYAL_BLUE, CORP_BLUE, Color.rgb(9, 27, 58) });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(Math.max(1, dp(c, 1.5f)), GOLD);
        return grad;
    }

    /** Botón con degradado premium. */
    public static Drawable gradientButton(Context c, int c1, int c2, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.LEFT_RIGHT, new int[]{ c1, c2 });
        grad.setCornerRadius(dp(c, radiusDp));
        return grad;
    }

    /** Botón Dorado ejecutivo con borde sutil. */
    public static Drawable goldButton(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ Color.rgb(247, 210, 94), GOLD });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(Math.max(1, dp(c, 1.2f)), GOLD_DEEP);
        return grad;
    }

    /** Botón Azul Corporativo con borde Dorado sutil. */
    public static Drawable corpBlueButton(Context c, int radiusDp) {
        GradientDrawable grad = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ ROYAL_BLUE, CORP_BLUE });
        grad.setCornerRadius(dp(c, radiusDp));
        grad.setStroke(Math.max(1, dp(c, 1.2f)), GOLD);
        return grad;
    }

    /** Insignia cuadrada redondeada con borde (como el logo del encabezado). */
    public static GradientDrawable roundedBadge(Context c, int fill, int strokeColor, int radiusDp) {
        GradientDrawable g = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ lighten(fill, 0.06f), fill });
        g.setShape(GradientDrawable.RECTANGLE);
        g.setCornerRadius(dp(c, radiusDp));
        if (strokeColor != 0) {
            g.setStroke(Math.max(1, dp(c, 1.5f)), strokeColor);
        }
        return g;
    }

    /** Círculo glass con tinte. */
    public static GradientDrawable circle(Context c, int color, int radiusDp) {
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(color);
        g.setCornerRadius(dp(c, radiusDp));
        return g;
    }

    /** Círculo con borde metálico. */
    public static GradientDrawable circleWithBorder(Context c, int fill, int strokeColor, int radiusDp) {
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(fill);
        g.setCornerRadius(dp(c, radiusDp));
        g.setStroke(Math.max(1, dp(c, 1.5f)), strokeColor);
        return g;
    }

    /* ----------------------------- Animaciones ----------------------------- */

    /** Entrada suave: fade + deslizamiento hacia arriba + leve escala. */
    public static void animateIn(View v, int delayMs) {
        if (v == null) return;
        v.setAlpha(0f);
        v.setTranslationY(dp(v.getContext(), 18));
        v.setScaleX(0.97f);
        v.setScaleY(0.97f);
        v.animate()
                .alpha(1f)
                .translationY(0f)
                .scaleX(1f)
                .scaleY(1f)
                .setStartDelay(delayMs)
                .setDuration(420)
                .setInterpolator(new DecelerateInterpolator(1.6f))
                .start();
    }

    /** Entrada en cascada para listas: retraso incremental por índice. */
    public static void animateInStaggered(View v, int index) {
        animateIn(v, Math.min(Math.max(index, 0), 12) * 55);
    }

    /** Entrada elegante para diálogos y modales (efecto spring suave). */
    public static void dialogEnter(View v) {
        if (v == null) return;
        v.setAlpha(0f);
        v.setScaleX(0.92f);
        v.setScaleY(0.92f);
        v.setTranslationY(dp(v.getContext(), 14));
        v.animate()
                .alpha(1f)
                .scaleX(1f)
                .scaleY(1f)
                .translationY(0f)
                .setDuration(340)
                .setInterpolator(new OvershootInterpolator(0.85f))
                .start();
    }

    /** Pulso infinito (para orbes / indicadores de escucha). */
    public static ObjectAnimator pulse(View v, long periodMs) {
        if (v == null) return null;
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

    /** Brillo/latido suave para insignias en vivo ("● Al día"). */
    public static void shimmerPulse(View v, long periodMs) {
        if (v == null) return;
        ObjectAnimator a = ObjectAnimator.ofFloat(v, "alpha", 1f, 0.78f, 1f);
        a.setDuration(periodMs);
        a.setRepeatCount(ValueAnimator.INFINITE);
        a.setInterpolator(new AccelerateDecelerateInterpolator());
        a.start();
    }

    /** Rebote al tocar (feedback táctil con retorno elástico). */
    public static void pressBounce(View v) {
        if (v == null) return;
        v.animate()
                .scaleX(0.95f)
                .scaleY(0.95f)
                .setDuration(85)
                .withEndAction(() -> v.animate()
                        .scaleX(1f)
                        .scaleY(1f)
                        .setDuration(160)
                        .setInterpolator(new OvershootInterpolator(1.4f))
                        .start())
                .start();
    }

    /** Animación elástica al seleccionar un filtro o chip. */
    public static void chipSelect(View v) {
        if (v == null) return;
        v.setScaleX(0.90f);
        v.setScaleY(0.90f);
        v.animate()
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(240)
                .setInterpolator(new OvershootInterpolator(1.6f))
                .start();
    }

    /** Destello de escala al actualizar un número o KPI. */
    public static void animateTextPop(View v) {
        if (v == null) return;
        v.setScaleX(0.94f);
        v.setScaleY(0.94f);
        v.animate()
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(280)
                .setInterpolator(new OvershootInterpolator(1.3f))
                .start();
    }

    /** Aparición de la pantalla completa (fade + leve escala). */
    public static void screenEnter(View v) {
        if (v == null) return;
        v.setAlpha(0f);
        v.setScaleX(0.985f);
        v.setScaleY(0.985f);
        v.animate()
                .alpha(1f)
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(300)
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
