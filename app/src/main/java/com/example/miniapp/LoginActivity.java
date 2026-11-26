package com.example.miniapp;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

/**
 * Pantalla de acceso de la app.
 *
 * Ocupa toda la pantalla y es la primera que se ve: sin sesión no se llega al
 * inventario. Se entra con el identificador del negocio y su contraseña.
 *
 * El ojo para mostrar la contraseña es el del propio TextInputLayout, así que se
 * comporta como el resto de campos del sistema (mantiene el cursor, no pierde el
 * texto y funciona con el gestor de contraseñas).
 */
public class LoginActivity extends AppCompatActivity {

    private TextInputEditText campoUsuario;
    private TextInputEditText campoClave;
    private TextView aviso;
    private MaterialButton botonEntrar;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);

        // Si ya hay sesión guardada, no tiene sentido volver a pedirla.
        if (SesionMiniapp.tieneSesion(this)) {
            abrirApp(false);
            return;
        }

        getWindow().setStatusBarColor(Glass.PAPER);
        getWindow().setNavigationBarColor(Glass.PAPER);

        LinearLayout raiz = new LinearLayout(this);
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setBackgroundColor(Glass.PAPER);
        raiz.setPadding(dp(28), dp(28), dp(28), dp(24));
        raiz.setGravity(Gravity.CENTER_VERTICAL);

        // --- Marca ---
        TextView logo = new TextView(this);
        logo.setText("CEA");
        logo.setTextSize(18);
        logo.setTypeface(Typeface.DEFAULT_BOLD);
        logo.setGravity(Gravity.CENTER);
        logo.setTextColor(Glass.ON_ACCENT);
        logo.setBackground(Glass.circle(this, Glass.GOLD_BRIGHT, 26));
        LinearLayout.LayoutParams logoLp = new LinearLayout.LayoutParams(dp(64), dp(64));
        logoLp.bottomMargin = dp(20);
        raiz.addView(logo, logoLp);

        raiz.addView(texto("Bienvenido", 30, Glass.INK, true));
        raiz.addView(texto("Entra con el usuario y la contraseña de tu negocio.", 16, Glass.MUTED, false),
                margen(0, dp(6), 0, dp(26)));

        // --- Usuario ---
        campoUsuario = campo("Usuario", "Ej.: papeleria", false);
        raiz.addView(envolver(campoUsuario, "Usuario", false), margen(0, 0, 0, dp(14)));

        // --- Contraseña, con ojo para verla ---
        campoClave = campo("Contraseña", "Tu contraseña", true);
        raiz.addView(envolver(campoClave, "Contraseña", true), margen(0, 0, 0, dp(10)));

        aviso = texto("", 14, 0xFFC0392B, false);
        aviso.setVisibility(View.GONE);
        raiz.addView(aviso, margen(0, 0, 0, dp(10)));

        botonEntrar = new MaterialButton(this);
        botonEntrar.setText("Entrar");
        botonEntrar.setTextSize(16);
        botonEntrar.setAllCaps(false);
        botonEntrar.setCornerRadius(dp(16));
        botonEntrar.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Glass.CORP_BLUE));
        botonEntrar.setTextColor(Color.WHITE);
        botonEntrar.setOnClickListener(v -> intentarEntrar());
        raiz.addView(botonEntrar, new LinearLayout.LayoutParams(-1, dp(54)));

        // Se muestra el servidor al que apunta este build: en debug es el
        // local y en release producción, y así se sabe de un vistazo.
        TextView pie = texto("CEA GROUP · " + hostServidor(), 12, Glass.MUTED, false);
        pie.setGravity(Gravity.CENTER);
        raiz.addView(pie, margen(0, dp(24), 0, 0));

        setContentView(raiz);
    }

    private void intentarEntrar() {
        String usuario = campoUsuario.getText() == null ? "" : campoUsuario.getText().toString().trim();
        String clave = campoClave.getText() == null ? "" : campoClave.getText().toString();

        aviso.setVisibility(View.GONE);

        if (usuario.isEmpty()) {
            mostrarError("Escribe tu usuario.");
            return;
        }
        if (clave.isEmpty()) {
            mostrarError("Escribe tu contraseña.");
            return;
        }

        botonEntrar.setEnabled(false);
        botonEntrar.setText("Entrando…");

        LoginMiniapp.entrar(usuario, clave, new LoginMiniapp.Callback() {
            @Override
            public void onSuccess(final String token, final String identificador, final String nombreComercial) {
                runOnUiThread(() -> {
                    SesionMiniapp.guardar(LoginActivity.this, token, identificador, nombreComercial);

                    // El nombre que ya existe en el servidor reemplaza al que la
                    // app pedía a mano: el dueño no tiene que escribirlo dos veces.
                    boolean sinNombre = !ConfiguracionNegocio.tieneNombre(LoginActivity.this);
                    if (sinNombre) {
                        String nombre = nombreComercial == null || nombreComercial.trim().isEmpty()
                                ? identificador : nombreComercial.trim();
                        ConfiguracionNegocio.guardarNombre(LoginActivity.this, nombre);
                    }

                    abrirApp(sinNombre);
                });
            }

            @Override
            public void onError(final String mensaje) {
                runOnUiThread(() -> {
                    mostrarError(mensaje);
                    botonEntrar.setEnabled(true);
                    botonEntrar.setText("Entrar");
                });
            }
        });
    }

    private void abrirApp(boolean limpiarCatalogoDeEjemplo) {
        Intent intent = new Intent(this, MainActivity.class);
        intent.putExtra("limpiar_demo", limpiarCatalogoDeEjemplo);
        startActivity(intent);
        finish();
    }

    /** Host del backend configurado, sin protocolo ni ruta. */
    private String hostServidor() {
        String url = BuildConfig.MINIAPP_API_URL;
        String limpio = url.replace("https://", "").replace("http://", "");
        int barra = limpio.indexOf('/');
        return barra > 0 ? limpio.substring(0, barra) : limpio;
    }

    private void mostrarError(String mensaje) {
        aviso.setText(mensaje);
        aviso.setVisibility(View.VISIBLE);
    }

    /* ---------- Utilidades de UI ---------- */

    private TextInputEditText campo(String etiqueta, String pista, boolean esClave) {
        TextInputEditText campo = new TextInputEditText(this);
        campo.setHint(pista);
        campo.setTextSize(17);
        campo.setSingleLine(true);
        campo.setInputType(esClave
                ? InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD
                : InputType.TYPE_CLASS_TEXT);
        return campo;
    }

    /** Envuelve el campo en un TextInputLayout; en la contraseña activa el ojo. */
    private TextInputLayout envolver(TextInputEditText campo, String etiqueta, boolean esClave) {
        TextInputLayout caja = new TextInputLayout(this);
        caja.setHint(etiqueta);
        caja.setBoxBackgroundMode(TextInputLayout.BOX_BACKGROUND_OUTLINE);
        caja.setBoxCornerRadii(dp(14), dp(14), dp(14), dp(14));
        caja.setBoxStrokeColor(Glass.INK);
        caja.setHintTextColor(android.content.res.ColorStateList.valueOf(Glass.MUTED));

        if (esClave) {
            // El ojo que muestra u oculta la contraseña, del propio componente.
            caja.setEndIconMode(TextInputLayout.END_ICON_PASSWORD_TOGGLE);
            caja.setEndIconContentDescription("Mostrar u ocultar la contraseña");
        }

        caja.addView(campo, new LinearLayout.LayoutParams(-1, dp(58)));
        return caja;
    }

    private TextView texto(String contenido, int tamano, int color, boolean negrita) {
        TextView tv = new TextView(this);
        tv.setText(contenido);
        tv.setTextSize(tamano);
        tv.setTextColor(color);
        if (negrita) tv.setTypeface(Typeface.DEFAULT_BOLD);
        return tv;
    }

    private LinearLayout.LayoutParams margen(int izq, int arriba, int der, int abajo) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.setMargins(izq, arriba, der, abajo);
        return lp;
    }

    private int dp(int valor) {
        return Math.round(valor * getResources().getDisplayMetrics().density);
    }
}
