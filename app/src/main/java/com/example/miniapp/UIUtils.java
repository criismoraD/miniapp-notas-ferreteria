package com.example.miniapp;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.LinearInterpolator;
import android.view.animation.RotateAnimation;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * Utilidades de interfaz reutilizables: pantalla de carga ejecutiva animada
 * (Azul Corporativo y Dorado) y helpers de fecha/hora para los reportes.
 */
public final class UIUtils {
    private UIUtils() {}

    /** Devuelve "HH:mm" en formato peruano (am/pm). */
    public static String nowTime() {
        return new SimpleDateFormat("hh:mm a", new Locale("es", "PE")).format(new Date());
    }

    /** Devuelve "EEE d MMM" (p. ej. "lun 12 may"). */
    public static String shortDate(Date d) {
        return new SimpleDateFormat("EEE d MMM", new Locale("es", "PE")).format(d);
    }

    /** Días transcurridos entre dos fechas (0 = hoy). */
    public static int daysAgo(Date date) {
        Calendar a = Calendar.getInstance();
        a.setTime(date);
        Calendar b = Calendar.getInstance();
        a.set(Calendar.HOUR_OF_DAY, 0); a.set(Calendar.MINUTE, 0);
        a.set(Calendar.SECOND, 0); a.set(Calendar.MILLISECOND, 0);
        b.set(Calendar.HOUR_OF_DAY, 0); b.set(Calendar.MINUTE, 0);
        b.set(Calendar.SECOND, 0); b.set(Calendar.MILLISECOND, 0);
        long diff = b.getTimeInMillis() - a.getTimeInMillis();
        return (int) Math.round(diff / 86400000.0);
    }

    /** Etiqueta legible del día: "Hoy", "Ayer" o fecha corta. */
    public static String dayLabel(Date date) {
        int d = daysAgo(date);
        if (d <= 0) return "Hoy";
        if (d == 1) return "Ayer";
        return shortDate(date);
    }

    /**
     * Muestra un overlay a pantalla completa con estética Azul Corporativo y Dorado,
     * spinner giratorio y tipografía amplia legible.
     */
    public static TextView showLoading(Activity act, String message) {
        FrameLayout decor = (FrameLayout) act.getWindow().getDecorView();
        View existing = decor.findViewWithTag("loading-overlay");
        if (existing != null) return updateLoading(act, message);

        FrameLayout overlay = new FrameLayout(act);
        overlay.setTag("loading-overlay");
        overlay.setBackgroundColor(Color.argb(185, 10, 25, 47));
        overlay.setClickable(true);
        overlay.setFocusable(true);
        overlay.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout card = new LinearLayout(act);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        card.setPadding(dp(act, 30), dp(act, 28), dp(act, 30), dp(act, 28));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.WHITE);
        bg.setCornerRadius(dp(act, 26));
        bg.setStroke(dp(act, 2), Glass.GOLD);
        card.setBackground(bg);
        card.setElevation(dp(act, 12));

        // Spinner: anillo Dorado Champagne con arco Azul Corporativo girando.
        FrameLayout ringWrap = new FrameLayout(act);
        View ringOuter = new View(act);
        GradientDrawable outer = new GradientDrawable();
        outer.setShape(GradientDrawable.OVAL);
        outer.setColor(Glass.GOLD_SOFT);
        outer.setStroke(dp(act, 5), Glass.GOLD_BRIGHT);
        outer.setSize(dp(act, 64), dp(act, 64));
        ringOuter.setBackground(outer);

        View ringTop = new View(act);
        GradientDrawable top = new GradientDrawable();
        top.setShape(GradientDrawable.OVAL);
        top.setColor(Color.TRANSPARENT);
        top.setStroke(dp(act, 5), Glass.CORP_BLUE);
        top.setSize(dp(act, 64), dp(act, 64));
        ringTop.setBackground(top);
        RotateAnimation spin = new RotateAnimation(0, 360,
                Animation.RELATIVE_TO_SELF, 0.5f, Animation.RELATIVE_TO_SELF, 0.5f);
        spin.setDuration(900);
        spin.setRepeatCount(Animation.INFINITE);
        spin.setInterpolator(new LinearInterpolator());
        ringTop.startAnimation(spin);

        TextView centerIcon = new TextView(act);
        centerIcon.setText("✨");
        centerIcon.setTextSize(22);
        centerIcon.setGravity(Gravity.CENTER);

        FrameLayout.LayoutParams ringLp = new FrameLayout.LayoutParams(dp(act, 64), dp(act, 64));
        ringLp.gravity = Gravity.CENTER;
        ringWrap.addView(ringOuter, ringLp);
        ringWrap.addView(ringTop, ringLp);
        ringWrap.addView(centerIcon, ringLp);
        card.addView(ringWrap);

        TextView title = new TextView(act);
        title.setText("Procesando con IA");
        title.setTextColor(Glass.CORP_BLUE);
        title.setTextSize(20);
        title.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tl = new LinearLayout.LayoutParams(-1, -2);
        tl.setMargins(0, dp(act, 18), 0, dp(act, 8));
        card.addView(title, tl);

        final TextView status = new TextView(act);
        status.setTag("loading-status");
        status.setText(message);
        status.setTextColor(Glass.MUTED);
        status.setTextSize(16);
        status.setGravity(Gravity.CENTER);
        card.addView(status);

        FrameLayout.LayoutParams cardLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        cardLp.gravity = Gravity.CENTER;
        overlay.addView(card, cardLp);

        decor.addView(overlay);
        Glass.dialogEnter(card);
        return status;
    }

    /** Actualiza el texto del overlay de carga. */
    public static TextView updateLoading(Activity act, String message) {
        FrameLayout decor = (FrameLayout) act.getWindow().getDecorView();
        View overlay = decor.findViewWithTag("loading-overlay");
        if (overlay == null) return showLoading(act, message);
        TextView status = overlay.findViewWithTag("loading-status");
        if (status != null) status.setText(message);
        return status;
    }

    /** Oculta el overlay de carga si existe. */
    public static void hideLoading(Activity act) {
        FrameLayout decor = (FrameLayout) act.getWindow().getDecorView();
        View overlay = decor.findViewWithTag("loading-overlay");
        if (overlay != null) decor.removeView(overlay);
    }

    private static int dp(Activity act, float n) {
        return (int) (n * act.getResources().getDisplayMetrics().density + .5f);
    }
}
