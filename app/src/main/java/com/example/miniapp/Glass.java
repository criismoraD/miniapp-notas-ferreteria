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
 * Paleta CAT: amarillo maquinaria, negro de chasis y blanco de taller,
 * con placas remachadas en las tarjetas.
 */
public final class Glass {

    private Glass() {}

    /* Roles de marca CAT. Los nombres antiguos se conservan para no tocar la lógica. */
    public static final int CAT_YELLOW  = Color.rgb(255, 205, 17);     // #FFCD11
    public static final int CAT_BLACK   = Color.rgb(17, 17, 17);       // #111111

    public static final int CORP_BLUE   = CAT_BLACK;                   // placas y texto de alto contraste
    public static final int ROYAL_BLUE  = Color.rgb(42, 42, 42);
    public static final int NAVY_DEEP   = CAT_BLACK;
    public static final int BLUE_SOFT   = Color.rgb(255, 243, 176);    // contenedor amarillo pálido

    public static final int GOLD        = CAT_YELLOW;
    public static final int GOLD_BRIGHT = CAT_YELLOW;
    public static final int GOLD_DEEP   = CAT_BLACK;                   // texto sobre amarillo
    public static final int GOLD_SOFT   = CAT_YELLOW;

    public static final int GREEN       = CORP_BLUE;
    public static final int INK         = CAT_BLACK;
    public static final int MUTED       = Color.rgb(74, 74, 74);
    public static final int PAPER       = Color.rgb(239, 236, 227);    // taller crema
    public static final int LINE        = Color.rgb(42, 42, 42);
    public static final int LIME        = GOLD_BRIGHT;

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

    /** Placa amarillo CAT con tornillos y borde negro. */
    public static Drawable glassGold(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, GOLD_SOFT, INK, radiusDp);
    }

    /** Contenedor tonal claro con remaches. */
    public static Drawable glassBlue(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, BLUE_SOFT, INK, radiusDp);
    }

    /** Placa negra CAT con borde amarillo y remaches. */
    public static Drawable glassDark(Context c, int radiusDp) {
        return new RivetPlateDrawable(c, CORP_BLUE, GOLD_BRIGHT, radiusDp);
    }

    /** Botón de color plano, coherente con las superficies Material. */
    public static Drawable gradientButton(Context c, int c1, int c2, int radiusDp) {
        return solid(c, c1, radiusDp, plateStroke(c1));
    }

    /** Botón amarillo CAT; se usa con texto negro. */
    public static Drawable goldButton(Context c, int radiusDp) {
        return solid(c, GOLD_BRIGHT, radiusDp, INK);
    }

    /** Botón negro CAT con borde amarillo. */
    public static Drawable corpBlueButton(Context c, int radiusDp) {
        return solid(c, CORP_BLUE, radiusDp, GOLD_BRIGHT);
    }

    private static int plateStroke(int fill) {
        float lum = (0.299f * Color.red(fill) + 0.587f * Color.green(fill) + 0.114f * Color.blue(fill)) / 255f;
        return lum < 0.4f ? GOLD_BRIGHT : INK;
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
        shape.setCornerRadius(dp(c, Math.min(Math.max(radiusDp, 8), 16)));
        if (strokeColor != 0) shape.setStroke(Math.max(2, dp(c, 2)), strokeColor);
        return shape;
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
