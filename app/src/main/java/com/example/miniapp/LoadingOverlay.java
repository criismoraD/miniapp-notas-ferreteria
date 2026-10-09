package com.example.miniapp;

import android.animation.ObjectAnimator;
import android.app.Activity;
import android.app.Dialog;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

/**
 * Overlay de carga elegante a pantalla completa. Muestra un ícono que pulsa,
 * una barra de progreso indeterminada y un mensaje de estado que el llamador
 * va actualizando ("Preparando…", "La IA está generando tu imagen…", etc.).
 */
public class LoadingOverlay {
    private final Activity activity;
    private Dialog dialog;
    private TextView status;
    private ObjectAnimator pulse;

    public LoadingOverlay(Activity activity) { this.activity = activity; }

    private int dp(float n) {
        return (int) (n * activity.getResources().getDisplayMetrics().density + .5f);
    }

    /** Muestra el overlay con un mensaje inicial. Debe llamarse en el hilo UI. */
    public void show(String message) {
        if (activity.isFinishing()) return;
        dismiss();
        FrameLayout root = new FrameLayout(activity);
        root.setBackgroundColor(Color.argb(178, 10, 18, 14));

        LinearLayout card = new LinearLayout(activity);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER);
        card.setPadding(dp(30), dp(28), dp(30), dp(26));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.WHITE);
        bg.setCornerRadius(dp(26));
        card.setBackground(bg);
        card.setElevation(dp(8));

        final TextView icon = new TextView(activity);
        icon.setText("⚡");
        icon.setTextSize(40);
        icon.setGravity(Gravity.CENTER);
        card.addView(icon, new LinearLayout.LayoutParams(dp(90), dp(90)));

        TextView t = new TextView(activity);
        t.setText("Trabajando…");
        t.setTextSize(19);
        t.setTextColor(Color.rgb(30, 48, 38));
        t.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        t.setGravity(Gravity.CENTER);
        card.addView(t, new LinearLayout.LayoutParams(-2, -2));

        status = new TextView(activity);
        status.setText(message);
        status.setTextSize(14);
        status.setTextColor(Color.rgb(118, 128, 120));
        status.setGravity(Gravity.CENTER);
        status.setPadding(0, dp(8), 0, dp(16));
        card.addView(status, new LinearLayout.LayoutParams(dp(230), -2));

        ProgressBar pb = new ProgressBar(activity);
        pb.setIndeterminate(true);
        pb.setIndeterminateTintList(ColorStateList.valueOf(Color.rgb(24, 76, 58)));
        card.addView(pb, new LinearLayout.LayoutParams(dp(140), dp(6)));

        root.addView(card, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        dialog = new Dialog(activity, android.R.style.Theme_Black_NoTitleBar);
        dialog.setContentView(root);
        dialog.setCancelable(false);
        dialog.show();

        pulse = ObjectAnimator.ofFloat(icon, "scaleX", 1f, 1.12f, 1f);
        pulse.setDuration(1000);
        pulse.setRepeatCount(ObjectAnimator.INFINITE);
        pulse.setInterpolator(new AccelerateDecelerateInterpolator());
        pulse.start();
    }

    /** Actualiza el texto de estado. Seguro desde cualquier hilo. */
    public void update(final String message) {
        if (activity.isFinishing() || status == null) return;
        activity.runOnUiThread(new Runnable() {
            @Override public void run() { if (status != null) status.setText(message); }
        });
    }

    /** Oculta y libera el overlay. Seguro desde cualquier hilo. */
    public void dismiss() {
        if (activity.isFinishing()) { dialog = null; return; }
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (pulse != null) { pulse.cancel(); pulse = null; }
                if (dialog != null && dialog.isShowing()) dialog.dismiss();
                dialog = null; status = null;
            }
        });
    }
}
