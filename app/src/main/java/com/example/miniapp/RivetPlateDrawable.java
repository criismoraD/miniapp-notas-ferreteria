package com.example.miniapp;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Outline;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.drawable.Drawable;

/**
 * Placa industrial tipo CAT: relleno sólido, borde de acero y tornillos
 * phillips remachados en las esquinas (y al centro si la placa es ancha).
 */
public final class RivetPlateDrawable extends Drawable {

    private final Paint fillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint strokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint rivetPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF plate = new RectF();
    private final float radius;
    private final float strokeWidth;
    private final float density;
    private int fillColor;
    private int strokeColor;
    private int alpha = 255;

    public RivetPlateDrawable(Context c, int fill, int stroke, int radiusDp) {
        density = c.getResources().getDisplayMetrics().density;
        radius = Math.max(8, Math.min(radiusDp, 16)) * density;
        strokeWidth = Math.max(2f, 2.2f * density);
        fillColor = fill;
        strokeColor = stroke;
        fillPaint.setStyle(Paint.Style.FILL);
        strokePaint.setStyle(Paint.Style.STROKE);
        strokePaint.setStrokeWidth(strokeWidth);
        rivetPaint.setStrokeCap(Paint.Cap.ROUND);
    }

    @Override
    public void draw(Canvas canvas) {
        Rect b = getBounds();
        if (b.width() <= 0 || b.height() <= 0) return;

        float inset = strokeWidth / 2f;
        plate.set(b.left + inset, b.top + inset, b.right - inset, b.bottom - inset);

        fillPaint.setColor(applyAlpha(fillColor));
        canvas.drawRoundRect(plate, radius, radius, fillPaint);

        strokePaint.setColor(applyAlpha(strokeColor));
        canvas.drawRoundRect(plate, radius, radius, strokePaint);

        float minSide = Math.min(plate.width(), plate.height());
        if (minSide < 28 * density) return;

        float rivetR = Math.max(3.4f * density, Math.min(5.8f * density, minSide * 0.055f));
        float m = Math.max(radius * 0.42f, rivetR * 1.55f);

        drawRivet(canvas, plate.left + m, plate.top + m, rivetR);
        drawRivet(canvas, plate.right - m, plate.top + m, rivetR);
        drawRivet(canvas, plate.left + m, plate.bottom - m, rivetR);
        drawRivet(canvas, plate.right - m, plate.bottom - m, rivetR);

        if (plate.width() > 220 * density && plate.height() > 88 * density) {
            drawRivet(canvas, plate.centerX(), plate.top + m, rivetR);
            drawRivet(canvas, plate.centerX(), plate.bottom - m, rivetR);
        }
    }

    private void drawRivet(Canvas canvas, float cx, float cy, float r) {
        rivetPaint.setShader(null);
        rivetPaint.setStyle(Paint.Style.FILL);

        rivetPaint.setColor(Color.argb(Math.round(70 * (alpha / 255f)), 0, 0, 0));
        canvas.drawCircle(cx + density, cy + 1.4f * density, r, rivetPaint);

        rivetPaint.setColor(applyAlpha(0xFF1A1A1A));
        canvas.drawCircle(cx, cy, r, rivetPaint);

        RadialGradient metal = new RadialGradient(
                cx - r * 0.28f, cy - r * 0.32f, r * 1.2f,
                new int[]{applyAlpha(0xFFF3F3F3), applyAlpha(0xFFB9B9B9), applyAlpha(0xFF6A6A6A)},
                new float[]{0f, 0.55f, 1f},
                Shader.TileMode.CLAMP);
        rivetPaint.setShader(metal);
        canvas.drawCircle(cx, cy, r * 0.82f, rivetPaint);
        rivetPaint.setShader(null);

        rivetPaint.setStyle(Paint.Style.STROKE);
        rivetPaint.setStrokeWidth(Math.max(1f, r * 0.1f));
        rivetPaint.setColor(applyAlpha(0xFF4A4A4A));
        canvas.drawCircle(cx, cy, r * 0.52f, rivetPaint);

        rivetPaint.setStyle(Paint.Style.FILL);
        rivetPaint.setColor(applyAlpha(0xFF242424));
        canvas.drawCircle(cx, cy, r * 0.2f, rivetPaint);

        rivetPaint.setStyle(Paint.Style.STROKE);
        rivetPaint.setStrokeWidth(Math.max(1.4f, r * 0.2f));
        rivetPaint.setColor(applyAlpha(0xFF141414));
        canvas.drawLine(cx - r * 0.4f, cy, cx + r * 0.4f, cy, rivetPaint);
        canvas.drawLine(cx, cy - r * 0.4f, cx, cy + r * 0.4f, rivetPaint);
        rivetPaint.setStyle(Paint.Style.FILL);
    }

    private int applyAlpha(int color) {
        int a = Math.round(Color.alpha(color) * (alpha / 255f));
        return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color));
    }

    @Override
    public void setAlpha(int alpha) {
        this.alpha = alpha;
        invalidateSelf();
    }

    @Override
    public void setColorFilter(ColorFilter colorFilter) {
        fillPaint.setColorFilter(colorFilter);
        strokePaint.setColorFilter(colorFilter);
        rivetPaint.setColorFilter(colorFilter);
        invalidateSelf();
    }

    @Override
    public int getOpacity() {
        return PixelFormat.TRANSLUCENT;
    }

    @Override
    public void getOutline(Outline outline) {
        outline.setRoundRect(getBounds(), radius);
    }
}
