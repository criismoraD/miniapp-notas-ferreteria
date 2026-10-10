package com.example.miniapp;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.view.View;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;

/**
 * Compatibilidad visual para las pantallas creadas programáticamente.
 * Paleta Material 3 "Terracota & Crema": terracota, cacao y crema con
 * radios amplios y elevación suave (sin remaches ni bordes).
 */
public final class Glass {

    private Glass() {}

    public static final int SKIN_TERRACOTA = 0;
    public static final int SKIN_CLASICO = 1;
    public static int skin = SKIN_TERRACOTA;

    /* Roles de color mutables por skin (los nombres antiguos se conservan
       para no tocar la lógica). Se fijan con applySkin(). */
    public static int CAT_YELLOW, CAT_BLACK, CORP_BLUE, ROYAL_BLUE, NAVY_DEEP, BLUE_SOFT;
    public static int GOLD, GOLD_BRIGHT, GOLD_DEEP, GOLD_SOFT, GREEN, INK, MUTED, PAPER, LINE, LIME;
    public static int ON_ACCENT, PLATE_ACCENT, ON_SECONDARY, SURFACE_WHITE, SURFACE_CONTAINER;
    public static int OUTLINE_VARIANT, PRIMARY_DEEP, PRIMARY_CONTAINER, LABEL_ON_DARK,
            MUTED_ON_DARK, SCRIM;

    static { applySkin(SKIN_TERRACOTA); }

    /** Aplica la paleta de un skin a todos los roles. Llamar antes de inflar
        la UI (App.onCreate); después, recreate() la actividad. */
    public static void applySkin(int which) {
        skin = which;
        if (which == SKIN_CLASICO) {
            // Paleta CAT original: amarillo maquinaria + negro chasis.
            CAT_YELLOW = Color.rgb(255, 205, 17);
            CAT_BLACK  = Color.rgb(17, 17, 17);
            ROYAL_BLUE = Color.rgb(28, 28, 28);
            BLUE_SOFT  = Color.rgb(255, 243, 176);
            MUTED      = Color.rgb(74, 74, 74);
            PAPER      = Color.rgb(239, 236, 227);
            LINE       = Color.rgb(42, 42, 42);
            ON_ACCENT  = Color.rgb(17, 17, 17);
            PLATE_ACCENT = Color.rgb(255, 205, 17);
            ON_SECONDARY = Color.rgb(255, 205, 17);
            SURFACE_WHITE = Color.rgb(255, 254, 250);
            SURFACE_CONTAINER = Color.rgb(228, 224, 212);
            OUTLINE_VARIANT = Color.rgb(196, 192, 180);
            PRIMARY_DEEP = Color.rgb(17, 17, 17);
            PRIMARY_CONTAINER = Color.rgb(255, 229, 102);
            LABEL_ON_DARK = Color.rgb(184, 184, 184);
            MUTED_ON_DARK = Color.rgb(208, 208, 208);
            SCRIM = Color.rgb(17, 17, 17);
        } else {
            // Terracota & Crema (por defecto).
            CAT_YELLOW = Color.rgb(192, 91, 54);
            CAT_BLACK  = Color.rgb(70, 51, 43);
            ROYAL_BLUE = Color.rgb(92, 70, 60);
            BLUE_SOFT  = Color.rgb(246, 220, 207);
            MUTED      = Color.rgb(107, 93, 84);
            PAPER      = Color.rgb(247, 243, 238);
            LINE       = Color.rgb(160, 141, 128);
            ON_ACCENT  = Color.rgb(255, 246, 240);
            PLATE_ACCENT = Color.rgb(240, 169, 135);
            ON_SECONDARY = Color.rgb(246, 237, 231);
            SURFACE_WHITE = Color.rgb(255, 255, 255);
            SURFACE_CONTAINER = Color.rgb(238, 231, 224);
            OUTLINE_VARIANT = Color.rgb(226, 216, 207);
            PRIMARY_DEEP = Color.rgb(164, 74, 42);
            PRIMARY_CONTAINER = Color.rgb(246, 220, 207);
            LABEL_ON_DARK = Color.rgb(203, 182, 171);
            MUTED_ON_DARK = Color.rgb(232, 221, 214);
            SCRIM = Color.rgb(58, 44, 38);
        }
        CORP_BLUE = CAT_BLACK;
        NAVY_DEEP = CAT_BLACK;
        GOLD = CAT_YELLOW;
        GOLD_BRIGHT = CAT_YELLOW;
        GOLD_DEEP = CAT_BLACK;
        GOLD_SOFT = CAT_YELLOW;
        GREEN = CORP_BLUE;
        INK = CAT_BLACK;
        LIME = GOLD_BRIGHT;
    }

    /** Fondo liso de superficie, sin degradados que compitan con el contenido. */
    public static Drawable screenBackground(Context c) {
        return new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{PAPER, PAPER});
    }

    /** Placa remachada; se mantienen intactas las llamadas antiguas. */
    public static Drawable glassCard(Context c, int tint, int radiusDp, float alpha) {
        int base = tint == 0 ? Color.WHITE : tint;
        return new RivetPlateDrawable(c, base, plateStroke(base), radiusDp);
    }

    /** Placa terracota sin borde (M3). */
    public static Drawable glassGold(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, GOLD_SOFT, INK, radiusDp);
    }

    /** Contenedor tonal claro con remaches. */
    public static Drawable glassBlue(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, BLUE_SOFT, INK, radiusDp);
    }

    /** Placa cacao con acento terracota claro. */
    public static Drawable glassDark(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, CORP_BLUE, GOLD_BRIGHT, radiusDp);
    }

    /** Botón de color plano, coherente con las superficies Material. */
    public static Drawable gradientButton(Context c, int c1, int c2, int radiusDp) {
        return solid(c, c1, radiusDp, plateStroke(c1));
    }

    /** Botón terracota; se usa con texto crema. */
    public static Drawable goldButton(Context c, int radiusDp) {
        return solid(c, GOLD_BRIGHT, radiusDp, INK);
    }

    /** Botón cacao con acento claro. */
    public static Drawable corpBlueButton(Context c, int radiusDp) {
        return solid(c, CORP_BLUE, radiusDp, GOLD_BRIGHT);
    }

    private static int plateStroke(int fill) {
        return 0; // M3: sin borde; la separación la da la elevación/tono.
    }

    /** Insignia simple de marca. */
    public static GradientDrawable roundedBadge(Context c, int fill, int strokeColor, int radiusDp) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(fill);
        shape.setCornerRadius(dp(c, radiusDp));
        if (strokeColor != 0) shape.setStroke(Math.max(1, dp(c, 1)), strokeColor);
        return shape;
    }

    /** Círculo de superficie. */
    public static GradientDrawable circle(Context c, int color, int radiusDp) {
        GradientDrawable shape = new GradientDrawable();
        shape.setShape(GradientDrawable.OVAL);
        shape.setColor(color);
        return shape;
    }

    /** Círculo con contorno de bajo énfasis. */
    public static GradientDrawable circleWithBorder(Context c, int fill, int strokeColor, int radiusDp) {
        GradientDrawable shape = circle(c, fill, radiusDp);
        shape.setStroke(Math.max(1, dp(c, 1)), strokeColor);
        return shape;
    }

    /** Capa de ripple recortada al radio de una superficie pulsable. */
    public static Drawable rippleForeground(Context c, int radiusDp) {
        GradientDrawable mask = new GradientDrawable();
        mask.setColor(Color.WHITE);
        mask.setCornerRadius(dp(c, radiusDp));
        return new RippleDrawable(ColorStateList.valueOf(withAlpha(INK, 0.14f)), null, mask);
    }

    private static GradientDrawable solid(Context c, int fill, int radiusDp, int strokeColor) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(fill);
        shape.setCornerRadius(dp(c, Math.min(Math.max(radiusDp, 12), 28)));
        return shape; // M3: botones llenos sin contorno.
    }

    /* ----------------------------- Animaciones ----------------------------- */

    /** Aparición breve y discreta; evita movimientos o rebotes excesivos. */
    public static void animateIn(View v, int delayMs) {
        if (v == null) return;
        v.setAlpha(0f);
        v.setTranslationY(dp(v.getContext(), 8));
        v.animate()
                .alpha(1f)
                .translationY(0f)
                .setStartDelay(Math.max(0, Math.min(delayMs, 180)))
                .setDuration(200)
                .setInterpolator(new DecelerateInterpolator())
                .start();
    }

    /** Desfase corto para listas; no prolonga la entrada cuando hay muchos elementos. */
    public static void animateInStaggered(View v, int index) {
        animateIn(v, Math.min(Math.max(index, 0), 6) * 30);
    }

    /** Entrada modal sin efecto elástico. */
    public static void dialogEnter(View v) {
        if (v == null) return;
        v.setAlpha(0f);
        v.setTranslationY(dp(v.getContext(), 8));
        v.animate()
                .alpha(1f)
                .translationY(0f)
                .setDuration(180)
                .setInterpolator(new DecelerateInterpolator())
                .start();
    }

    /** Pulso muy sutil mientras el micrófono está escuchando. */
    public static ObjectAnimator pulse(View v, long periodMs) {
        if (v == null) return null;
        ObjectAnimator animator = ObjectAnimator.ofFloat(v, "scaleX", 1f, 1.04f, 1f);
        animator.setDuration(periodMs);
        animator.setRepeatCount(ValueAnimator.INFINITE);
        animator.setInterpolator(new AccelerateDecelerateInterpolator());
        animator.start();
        ObjectAnimator y = ObjectAnimator.ofFloat(v, "scaleY", 1f, 1.04f, 1f);
        y.setDuration(periodMs);
        y.setRepeatCount(ValueAnimator.INFINITE);
        y.setInterpolator(new AccelerateDecelerateInterpolator());
        y.start();
        return animator;
    }

    /** Conservado por compatibilidad; el estado "al día" ahora es estático y no parpadea. */
    public static void shimmerPulse(View v, long periodMs) {
        if (v != null) v.setAlpha(1f);
    }

    /** Feedback breve al tocar. */
    public static void pressBounce(View v) {
        if (v == null) return;
        v.animate().cancel();
        v.animate()
                .scaleX(0.98f)
                .scaleY(0.98f)
                .setDuration(70)
                .withEndAction(() -> v.animate()
                        .scaleX(1f)
                        .scaleY(1f)
                        .setDuration(90)
                        .start())
                .start();
    }

    /** Selección de filtro con feedback sin rebote elástico. */
    public static void chipSelect(View v) {
        if (v == null) return;
        v.setScaleX(0.98f);
        v.setScaleY(0.98f);
        v.animate().scaleX(1f).scaleY(1f).setDuration(100).start();
    }

    /** Cambio de KPI con transición corta. */
    public static void animateTextPop(View v) {
        if (v == null) return;
        v.setAlpha(0.78f);
        v.animate().alpha(1f).setDuration(160).start();
    }

    /** Entrada de pantalla solo con transición de opacidad. */
    public static void screenEnter(View v) {
        if (v == null) return;
        v.setAlpha(0f);
        v.animate().alpha(1f).setDuration(180).start();
    }

    /* ------------------------------- Helpers ------------------------------- */

    public static int dp(Context c, float n) {
        return Math.round(n * c.getResources().getDisplayMetrics().density);
    }

    public static int withAlpha(int color, float alpha) {
        int a = Math.round(Color.alpha(color) * alpha);
        return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color));
    }

    public static int lighten(int color, float amount) {
        int r = Math.min(255, Math.round(Color.red(color) + 255 * amount));
        int g = Math.min(255, Math.round(Color.green(color) + 255 * amount));
        int b = Math.min(255, Math.round(Color.blue(color) + 255 * amount));
        return Color.rgb(r, g, b);
    }
}
