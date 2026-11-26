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
 * Overlay de carga unificado con la paleta industrial CAT (amarillo y negro).
 * Muestra un ícono que pulsa, barra de progreso y tipografía amplia legible.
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
        root.setBackgroundColor(Glass.withAlpha(Glass.SCRIM, 185f / 255f));

        LinearLayout card = new LinearLayout(activity);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER);
        card.setPadding(dp(32), dp(28), dp(32), dp(28));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.WHITE);
        bg.setCornerRadius(dp(14));
        bg.setStroke(dp(2), Glass.INK);
        card.setBackground(bg);
        card.setElevation(dp(12));

        final TextView icon = new TextView(activity);
        icon.setText("✨");
        icon.setTextSize(34);
        icon.setGravity(Gravity.CENTER);
        icon.setBackground(Glass.circleWithBorder(activity, Glass.GOLD_SOFT, Glass.GOLD, 36));
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(72), dp(72));
        iconLp.bottomMargin = dp(14);
        card.addView(icon, iconLp);

        TextView t = new TextView(activity);
        t.setText("Procesando con IA…");
        t.setTextSize(21);
        t.setTextColor(Glass.INK);
        t.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        t.setGravity(Gravity.CENTER);
        card.addView(t, new LinearLayout.LayoutParams(-2, -2));

        status = new TextView(activity);
        status.setText(message);
        status.setTextSize(16);
        status.setTextColor(Glass.MUTED);
        status.setGravity(Gravity.CENTER);
        status.setPadding(0, dp(10), 0, dp(18));
        card.addView(status, new LinearLayout.LayoutParams(dp(250), -2));

        ProgressBar pb = new ProgressBar(activity);
        pb.setIndeterminate(true);
        pb.setIndeterminateTintList(ColorStateList.valueOf(Glass.CAT_YELLOW));
        card.addView(pb, new LinearLayout.LayoutParams(dp(150), dp(8)));

        root.addView(card, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        dialog = new Dialog(activity, android.R.style.Theme_Black_NoTitleBar);
        dialog.setContentView(root);
        dialog.setCancelable(false);
        dialog.show();

        Glass.dialogEnter(card);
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
