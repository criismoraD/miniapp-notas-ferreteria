package com.example.miniapp;

import android.Manifest;
import android.animation.ObjectAnimator;
import android.content.ClipData;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.chip.Chip;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;

import android.content.res.Configuration;
import androidx.annotation.NonNull;

import java.io.File;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends AppCompatActivity {
    private final int CORP_BLUE=Glass.CORP_BLUE, ROYAL_BLUE=Glass.ROYAL_BLUE, GREEN=Glass.CORP_BLUE,
            INK=Glass.INK, MUTED=Glass.MUTED, PAPER=Glass.PAPER, LINE=Glass.LINE,
            ON_ACCENT=Glass.ON_ACCENT, PLATE_ACCENT=Glass.PLATE_ACCENT,
            ON_SECONDARY=Glass.ON_SECONDARY, SURFACE_WHITE=Glass.SURFACE_WHITE,
            OUTLINE_VARIANT=Glass.OUTLINE_VARIANT, PRIMARY_DEEP=Glass.PRIMARY_DEEP,
            PRIMARY_CONTAINER=Glass.PRIMARY_CONTAINER, LABEL_ON_DARK=Glass.LABEL_ON_DARK,
            MUTED_ON_DARK=Glass.MUTED_ON_DARK, CAT_BLACK=Glass.CAT_BLACK, CAT_YELLOW=Glass.CAT_YELLOW,
            GOLD=Glass.GOLD, GOLD_BRIGHT=Glass.GOLD_BRIGHT, GOLD_DEEP=Glass.GOLD_DEEP,
            GOLD_SOFT=Glass.GOLD_SOFT, BLUE_SOFT=Glass.BLUE_SOFT, LIME=Glass.GOLD_BRIGHT, WHITE=Color.WHITE,
            GREEN_OK=0xFF1B8A4B, RED_ALERT=0xFFC0392B;
    private LinearLayout root, body, cartPanel, homeXml;
    private BottomNavigationView bottomNav;
    private String current="Inicio", activeCategory="Todos", searchText="";
    private EditText searchField;
    private final List<Product> products=new ArrayList<>();
    private final List<Sale> sales=new ArrayList<>();
    private final Map<Integer,Integer> cart=new HashMap<>();
    private final Map<Integer,Double> cartPrice=new HashMap<>();
    private SpeechRecognizer recognizer;
    private TextView voiceTranscript, voiceButton;
    private View voiceOrb;
    private android.app.AlertDialog voiceDialog;
    private ObjectAnimator pulse;
    private ActivityResultLauncher<Intent> cameraLauncher;
    private ActivityResultLauncher<String> galleryLauncher;
    private android.net.Uri pendingPhotoUri;
    private String pendingPhotoPath;
    private String noteFlow="venta", photoPurpose="nota";
    private Bitmap pendingCatRef, pendingCatImage;
    private LoadingOverlay noteOverlay, catOverlay;
    /* ---- Dictado con IA: HUD de grabación + análisis de la foto ---- */
    private android.app.AlertDialog recHud;
    private TextView recHudText;
    private ObjectAnimator recPulse;
    private View recOrb;
    private String pendingCatInfo;   // JSON de la foto (nombre/categoría/descripción)
    private android.speech.tts.TextToSpeech tts;   // lectura por voz / vista previa de voces
    /** Día seleccionado en la pestaña Ventas (clave "yyyy-MM-dd"); null = hoy. */
    private String selectedDay=null;
    /** Cliente de la Gemini Live API para el modo conversación por voz. */
    private GeminiLiveClient liveClient;
    private android.app.AlertDialog liveDialog;
    private TextView liveStatus, liveUserText, liveModelText, liveOrb;
    private ScrollView liveModelScroll;
    /** Panel "En pantalla": muestra lo que el asistente trae a la vista. */
    private TextView liveResultBox;

    /** Botones de control del micrófono del modo Live. */
    private androidx.appcompat.widget.AppCompatButton livePauseBtn, liveResumeBtn;
    /** true cuando el usuario silenció el micrófono del asistente en vivo. */
    private boolean livePaused=false;
    /** Contenedor de acciones interactivas dentro del diálogo de voz. */
    private LinearLayout liveActionContainer;

    /** Manejo de foto manual para producto nuevo o editado */
    private ImageView currentManualProductImageView;
    private Bitmap currentManualProductBitmap;

    /** Manejo de formulario/CRUD de catálogo IA y retención ante rotación de pantalla */
    private BottomSheetDialog currentCatalogDialog;
    private EditText activeCatName, activeCatPrice, activeCatStock, activeCatCat, activeCatDesc;
    /** Diálogo de producto manual para ajuste de tamaño en rotación */
    private android.app.AlertDialog currentManualProductDialog;

    /* ---- Módulo de debug OCULTO: se desbloquea tocando el logo 7 veces ---- */
    private static final String PREF_DEBUG = "debug_unlocked";
    private static final int DEBUG_TAPS_NEEDED = 7;
    private static final long DEBUG_TAP_WINDOW_MS = 3000L;
    private boolean debugUnlocked = false;
    private int debugTapCount = 0;
    private long firstDebugTap = 0L;

    @Override protected void onCreate(Bundle saved){
        super.onCreate(saved);
        debugUnlocked=getPreferences(MODE_PRIVATE).getBoolean(PREF_DEBUG,false);
        configureEdgeToEdge();
        restoreCameraState();
        registerNoteReaders();
        seed();
        // Al entrar por primera vez desde el login, el negocio ya tiene nombre:
        // se descarta el catálogo de ejemplo antes de pintar la app.
        if(getIntent()!=null&&getIntent().getBooleanExtra("limpiar_demo",false)){
            getIntent().removeExtra("limpiar_demo");
            quitarCatalogoDeEjemplo();
        }
        buildShell();
        applySafeInsets();
        show("Inicio");
        if(root!=null) root.post(this::entrarSiFaltaSesion);
        warnIfKeysMissing();
        if(saved!=null && saved.getBoolean("state_catalog_dialog_open", false)){
            final String dName=saved.getString("draft_name","");
            final String dPrice=saved.getString("draft_price","");
            final String dStock=saved.getString("draft_stock","");
            final String dCat=saved.getString("draft_cat","");
            final String dDesc=saved.getString("draft_desc","");
            final String dInfo=saved.getString("draft_info",null);
            if(dInfo!=null) pendingCatInfo=dInfo;
            if(root!=null){
                root.post(()->{
                    openCatalogDataForm();
                    if(activeCatName!=null && !dName.isEmpty()) activeCatName.setText(dName);
                    if(activeCatPrice!=null && !dPrice.isEmpty()) activeCatPrice.setText(dPrice);
                    if(activeCatStock!=null && !dStock.isEmpty()) activeCatStock.setText(dStock);
                    if(activeCatCat!=null && !dCat.isEmpty()) activeCatCat.setText(dCat);
                    if(activeCatDesc!=null && !dDesc.isEmpty()) activeCatDesc.setText(dDesc);
                });
            }
        }
    }

    @Override
    public void onConfigurationChanged(@NonNull Configuration newConfig){
        super.onConfigurationChanged(newConfig);
        if(currentCatalogDialog!=null && currentCatalogDialog.isShowing()){
            View sheet=currentCatalogDialog.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if(sheet!=null){
                ViewGroup.LayoutParams sheetParams=sheet.getLayoutParams();
                sheetParams.height=(int)(getResources().getDisplayMetrics().heightPixels*0.90f);
                sheet.setLayoutParams(sheetParams);
                BottomSheetBehavior<View> behavior=BottomSheetBehavior.from(sheet);
                behavior.setSkipCollapsed(true);
                behavior.setState(BottomSheetBehavior.STATE_EXPANDED);
            }
        }
        if(currentManualProductDialog!=null && currentManualProductDialog.isShowing() && currentManualProductDialog.getWindow()!=null){
            currentManualProductDialog.getWindow().setLayout(
                (int)(getResources().getDisplayMetrics().widthPixels*0.94),
                (int)(getResources().getDisplayMetrics().heightPixels*0.88)
            );
        }
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState){
        super.onSaveInstanceState(outState);
        boolean catalogOpen = (currentCatalogDialog!=null && currentCatalogDialog.isShowing());
        outState.putBoolean("state_catalog_dialog_open", catalogOpen);
        if(catalogOpen){
            if(activeCatName!=null) outState.putString("draft_name", activeCatName.getText().toString());
            if(activeCatPrice!=null) outState.putString("draft_price", activeCatPrice.getText().toString());
            if(activeCatStock!=null) outState.putString("draft_stock", activeCatStock.getText().toString());
            if(activeCatCat!=null) outState.putString("draft_cat", activeCatCat.getText().toString());
            if(activeCatDesc!=null) outState.putString("draft_desc", activeCatDesc.getText().toString());
            if(pendingCatInfo!=null) outState.putString("draft_info", pendingCatInfo);
        }
    }

    /** Edge-to-edge nativo: el contenido respeta insets y las barras son transparentes. */
    private void configureEdgeToEdge(){
        WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if(android.os.Build.VERSION.SDK_INT>=29){
            getWindow().setStatusBarContrastEnforced(false);
            getWindow().setNavigationBarContrastEnforced(false);
        }
        WindowInsetsControllerCompat bars=new WindowInsetsControllerCompat(
                getWindow(),getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(true);
        bars.setAppearanceLightNavigationBars(true);
    }

    /** Avisa si no se configuraron las claves de Gemini (local.properties). */
    private void warnIfKeysMissing(){
        if(GeminiConfig.hasKeys())return;
        AiLog.add("Config","WARN","Sin claves de Gemini configuradas");
        new android.app.AlertDialog.Builder(this)
                .setTitle("🔑 Faltan tus claves de Gemini")
                .setMessage(GeminiConfig.missingKeysMessage()
                        +"\n\nBloque de ejemplo para local.properties:\n\n"
                        +"GEMINI_FREE_KEY=AQ....\nGEMINI_PAID_KEY=AQ....\n\n"
                        +"La app abre igual, pero las funciones de IA no responderán.")
                .setPositiveButton("Entendido",null)
                .setNeutralButton("¿Cómo funciona?",null)
                .show();
    }
    private void applySafeInsets(){
        ViewCompat.setOnApplyWindowInsetsListener(root,(view,windowInsets)->{
            Insets safe=windowInsets.getInsets(WindowInsetsCompat.Type.systemBars()|WindowInsetsCompat.Type.displayCutout());
            view.setPadding(safe.left,safe.top,safe.right,safe.bottom);
            return windowInsets;
        });
        ViewCompat.requestApplyInsets(root);
        if(bottomNav!=null){
            // El BottomNavigationView aplica su propio relleno con el inset de la barra
            // de navegacion y lo duplica: aqui se anula para que no quede hueco blanco.
            // OJO: hay que pedir de nuevo los insets, si no este listener nunca se ejecuta
            // y se queda el relleno que puso Material al adjuntar la vista.
            bottomNav.post(()->{
                ViewCompat.setOnApplyWindowInsetsListener(bottomNav,(v,insets)->{
                    v.setPadding(0,0,0,0);
                    return insets;
                });
                ViewCompat.requestApplyInsets(bottomNav);
            });
        }
    }
    private void seed(){
        products.clear();
        // El catálogo de ejemplo solo existe mientras la app no tiene dueño.
        // En cuanto el negocio escribe su nombre, el inventario es suyo: los
        // productos salen únicamente de lo que él registre. Sin esta condición
        // los productos de muestra volvían a aparecer en cada arranque, aunque
        // el usuario los hubiera borrado.
        final boolean modoDemo=!ConfiguracionNegocio.tieneNombre(this);
        if(modoDemo){
            if(isCafe()){
                seedCafeCatalog();
            }else{
                seedFerreteriaCatalog();
            }
        }

        android.content.SharedPreferences pref=prefs();
        if(modoDemo&&pref.getString("sales",null)==null)seedWeekSales();

        if(modoDemo){
            // Se recuerda qué ids son de ejemplo para poder retirarlos después
            // sin tocar los productos que el usuario haya creado por su cuenta.
            org.json.JSONArray idsDemo=new org.json.JSONArray();
            for(Product p:products)idsDemo.put(p.id);
            pref.edit().putString("demo_ids",idsDemo.toString()).apply();
        }
        String storedStock=pref.getString("stock",null);
        String storedSales=pref.getString("sales",null);
        try{
            if(storedStock!=null){
                org.json.JSONArray a=new org.json.JSONArray(storedStock);
                for(int i=0;i<a.length();i++){
                    org.json.JSONObject o=a.getJSONObject(i);
                    for(Product p:products)if(p.id==o.getInt("id"))p.stock=o.getInt("stock");
                }
            }
            String storedProds=pref.getString("products",null);
            if(storedProds!=null){
                org.json.JSONArray a=new org.json.JSONArray(storedProds);
                for(int i=0;i<a.length();i++){
                    org.json.JSONObject o=a.getJSONObject(i);
                    Product foundP=null;
                    for(Product p:products)if(p.id==o.optInt("id",-1)){foundP=p;break;}
                    if(foundP==null){
                        int defaultImg=isCafe()?R.drawable.product_cafe_grano:R.drawable.product_hammer;
                        String defaultCat=isCafe()?"Café en Grano":"Herramientas";
                        foundP=new Product(o.optInt("id",1),o.optString("name","Producto"),o.optString("cat",defaultCat),o.optDouble("price",0),o.optInt("stock",0),defaultImg);
                        products.add(foundP);
                    }
                    String d=o.optString("desc","");
                    if(!d.isEmpty())foundP.desc=d;
                    String ph=o.optString("photo","");
                    String ci=o.optString("catimg","");
                    if(!ph.isEmpty()){foundP.photoPath=ph;foundP.photo=BitmapFactory.decodeFile(ph);}
                    if(!ci.isEmpty()){foundP.catalogPath=ci;foundP.catalogImage=BitmapFactory.decodeFile(ci);}
                }
            }
            if(storedSales!=null){
                sales.clear();
                org.json.JSONArray a=new org.json.JSONArray(storedSales);
                for(int i=0;i<a.length();i++){
                    org.json.JSONObject o=a.getJSONObject(i);
                    Sale s=new Sale(o.getString("name"),o.getInt("qty"),o.getDouble("total"),o.getString("time"),o.optLong("when",System.currentTimeMillis()));
                    s.payMethod=o.optString("pay","Efectivo");
                    s.received=o.optDouble("rec",0);
                    s.change=o.optDouble("chg",0);
                    s.code=o.optString("code","");
                    org.json.JSONArray ln=o.optJSONArray("lines");
                    if(ln!=null)for(int j=0;j<ln.length();j++){org.json.JSONObject lo=ln.getJSONObject(j);s.addLine(lo.optString("n",""),lo.optInt("q",0),lo.optDouble("u",0));}
                    sales.add(s);
                }
            }
        }catch(Exception ignored){}
    }

    private void seedFerreteriaCatalog(){
        products.add(new Product(1,"Martillo de uña","Herramientas",28.5,8,R.drawable.product_hammer));
        products.add(new Product(2,"Taladro percutor","Eléctricos",189,4,R.drawable.product_drill));
        products.add(new Product(3,"Clavos 2 pulgadas","Fijaciones",5,35,R.drawable.product_nails));
        products.add(new Product(4,"Cinta métrica 5 m","Herramientas",18,12,R.drawable.product_tape));
        products.add(new Product(5,"Pintura blanca 1 gal","Pinturas",48,6,R.drawable.product_paint));
        products.add(new Product(6,"Destornillador plano","Herramientas",12,2,R.drawable.product_pliers));
        products.add(new Product(7,"Foco LED 12 W","Eléctricos",9.5,24,R.drawable.product_bulb));
        Product p8=new Product(8,"Tubo PVC ½ pulgada","Plomería",7,16,R.drawable.product_pvc);
        p8.desc="Tubo de PVC para agua fría y desagüe";
        products.add(p8);
        Product p9=new Product(9,"Alicate universal","Herramientas",32,7,R.drawable.product_alicate);
        p9.desc="Alicate universal con mangos aislados y corte reforzado";
        products.add(p9);
        Product p10=new Product(10,"Llave inglesa","Herramientas",22,3,R.drawable.product_wrench);
        p10.desc="Llave inglesa ajustable de acero al cromo vanadio";
        products.add(p10);
        products.add(new Product(11,"Tornillos surtidos","Fijaciones",3,30,R.drawable.product_nails));
        Product p12=new Product(12,"Llave de paso ½","Plomería",16,9,R.drawable.product_valve);
        p12.desc="Válvula de bola esférica de latón para corte de agua";
        products.add(p12);
        Product p13=new Product(13,"Cola sintética 250 g","Fijaciones",8.5,20,R.drawable.product_glue);
        p13.desc="Pegamento blanco extra fuerte para madera y carpintería";
        products.add(p13);
        Product p14=new Product(14,"Tarugos y tornillos surtidos","Fijaciones",6,40,R.drawable.product_tarugos);
        p14.desc="Juego de tarugos de plástico y tornillos para pared";
        products.add(p14);
        Product p15=new Product(15,"Caño con llave de paso ½","Plomería",24,15,R.drawable.product_cano_llave_paso);
        p15.desc="Grifo de latón para jardín o lavandería con llave integrada";
        products.add(p15);
    }

    private void seedCafeCatalog(){
        Product c1=new Product(101,"Café Bourbon en Grano 250g","Café en Grano",32.0,18,R.drawable.product_cafe_grano);
        c1.desc="Café de especialidad en grano entero, notas a chocolate negro y caramelo";
        products.add(c1);

        Product c2=new Product(102,"Café Geisha de Altura 250g","Café en Grano",46.0,10,R.drawable.product_cafe_geisha);
        c2.desc="Variedad Geisha de altura, perfil floral delicado con notas a jazmín";
        products.add(c2);

        Product c3=new Product(103,"Café Molido Tueste Medio 250g","Café Molido",28.5,24,R.drawable.product_cafe_molido);
        c3.desc="Tueste medio equilibrado, molienda versátil para filtro o prensa";
        products.add(c3);

        Product c4=new Product(104,"Café Espresso Blend 500g","Café Molido",54.0,15,R.drawable.product_cafe_espresso);
        c4.desc="Mezcla oscura para espresso, cuerpo denso y crema persistente";
        products.add(c4);

        Product c5=new Product(105,"Cold Brew Botella 300ml","Bebidas",13.5,20,R.drawable.product_cold_brew);
        c5.desc="Extracción en frío por 16 horas, suave, refrescante y aromático";
        products.add(c5);

        Product c6=new Product(106,"Cappuccino Artesanal","Bebidas",11.0,35,R.drawable.product_cappuccino);
        c6.desc="Doble espresso con leche vaporizada y latte art artesanal";
        products.add(c6);

        Product c7=new Product(107,"Latte Vainilla & Canela","Bebidas",12.5,30,R.drawable.product_latte);
        c7.desc="Espresso suave con leche cremosa, vainilla y toque de canela";
        products.add(c7);

        Product c8=new Product(108,"Americano Doble de Altura","Bebidas",8.5,40,R.drawable.product_americano);
        c8.desc="Doble extracción de café de especialidad con agua purificada caliente";
        products.add(c8);

        Product c9=new Product(109,"Prensa Francesa 600ml","Cafeteras",48.0,8,R.drawable.product_prensa_francesa);
        c9.desc="Cafetera de émbolo de vidrio borosilicato y acero inoxidable";
        products.add(c9);

        Product c10=new Product(110,"Cafetera Moka Italiana (3 tazas)","Cafeteras",65.0,6,R.drawable.product_cafetera_moka);
        c10.desc="Cafetera italiana clásica de aluminio pulido para hornilla";
        products.add(c10);

        Product c11=new Product(111,"Molinillo Manual de Muelas","Cafeteras",75.0,5,R.drawable.product_molinillo_manual);
        c11.desc="Molino manual con muelas cónicas de cerámica y ajuste fino";
        products.add(c11);

        Product c12=new Product(112,"Filtros de Papel V60 (100 u.)","Insumos",22.0,30,R.drawable.product_filtros_v60);
        c12.desc="Filtros de papel cónicos tamaño 02 para método V60";
        products.add(c12);

        Product c13=new Product(113,"Croissant Francés de Mantequilla","Pastelería",7.5,22,R.drawable.product_croissant);
        c13.desc="Croissant artesanal hojaldrado con mantequilla pura, recién horneado";
        products.add(c13);

        Product c14=new Product(114,"Queque de Zanahoria & Nuez","Pastelería",8.0,18,R.drawable.product_queque_zanahoria);
        c14.desc="Porción casera de queque húmedo de zanahoria con nueces tostadas";
        products.add(c14);

        Product c15=new Product(115,"Taza Cerámica Barista 250ml","Insumos",25.0,14,R.drawable.product_taza_ceramica);
        c15.desc="Taza artesanal con esmalte mate y retención térmica ideal";
        products.add(c15);
    }
    private void buildShell(){
        setContentView(R.layout.activity_main);
        root=findViewById(R.id.root);
        homeXml=findViewById(R.id.home_xml);
        body=findViewById(R.id.dynamic_content);
        cartPanel=findViewById(R.id.cart_panel);
        bottomNav=findViewById(R.id.bottom_nav);

        View voiceCardV=findViewById(R.id.voice_card_xml);
        View noteCardV=findViewById(R.id.note_card_xml);
        View openInv=findViewById(R.id.open_inventory);
        View openSales=findViewById(R.id.open_sales);
        View hdrDebug=findViewById(R.id.hdr_debug);
        View hdrAvatar=findViewById(R.id.hdr_avatar);
        View hdrLogo=findViewById(R.id.hdr_logo);

        if(voiceCardV!=null)voiceCardV.setOnClickListener(v->{Glass.pressBounce(v);openVoice();});
        if(noteCardV!=null)noteCardV.setOnClickListener(v->{Glass.pressBounce(v);openNoteCamera();});
        if(openInv!=null)openInv.setOnClickListener(v->{Glass.pressBounce(v);show("Inventario");});
        if(openSales!=null)openSales.setOnClickListener(v->{Glass.pressBounce(v);show("Ventas");});
        if(hdrDebug!=null)hdrDebug.setOnClickListener(v->{Glass.pressBounce(v);AiLog.show(this);});
        if(hdrAvatar!=null)hdrAvatar.setOnClickListener(v->{Glass.pressBounce(v);openVoicePicker();});
        if(hdrLogo!=null)hdrLogo.setOnClickListener(v->onLogoTapped());
        View hdrTheme=findViewById(R.id.hdr_theme);
        if(hdrTheme!=null)hdrTheme.setOnClickListener(v->{Glass.pressBounce(hdrTheme);openThemePicker();});
        // El rubro se eliminó: la app es de negocio personalizado y ya no
        // pregunta si es ferretería o cafetería. El botón queda oculto.
        View hdrRubro=findViewById(R.id.hdr_rubro);
        if(hdrRubro!=null)hdrRubro.setVisibility(View.GONE);
        applyThemeXml();

        bottomNav.setOnItemSelectedListener(item->{
            int id=item.getItemId();
            if(id==R.id.nav_home)show("Inicio");
            else if(id==R.id.nav_inventory)show("Inventario");
            else if(id==R.id.nav_sales)show("Ventas");
            else if(id==R.id.nav_more)show("Debug IA");
            else return false;
            return true;
        });

        applyDebugVisibility();
        updateCart();
        refreshHomeKpis();
        Glass.animateIn(findViewById(R.id.kpi_card),60);
        Glass.animateInStaggered(voiceCardV,1);
        Glass.animateInStaggered(noteCardV,2);
        Glass.animateInStaggered(openInv,3);
        Glass.animateInStaggered(openSales,4);
    }

    /* --------------------------- Rubro y Tema --------------------------- */

    private boolean isCafe(){return App.isCafe();}
    private String storeName(){
        String configurado=ConfiguracionNegocio.nombre(this);
        if(!configurado.isEmpty())return configurado;
        return ConfiguracionNegocio.nombrePorDefecto(isCafe());
    }
    private String storeSubtitle(){return "Tu negocio";}
    /** Inicial del nombre del negocio: la app ya no tiene rubro fijo. */
    private String storeLogoChar(){
        String nombre=ConfiguracionNegocio.nombre(this);
        if(!nombre.isEmpty())return nombre.substring(0,1).toUpperCase();
        return "M";
    }
    private String storeGreeting(){
        String configurado=ConfiguracionNegocio.nombre(this);
        return configurado.isEmpty()?"¡Hola!":"¡Hola, "+configurado+"!";
    }
    private String storeGreetingSub(){return isCafe()?"Así va tu cafetería y venta de café hoy":"Así va tu negocio hoy";}

    /* ---------- Nombre del negocio (primer arranque y configuración) ---------- */

    /** En el primer arranque pide el nombre, en vez de llamar "Don José" a todos. */
    private void preguntarNombreSiFalta(){
        if(ConfiguracionNegocio.tieneNombre(this))return;
        mostrarDialogoNombre(true);
    }

    /* ---------- Acceso ---------- */

    /**
     * Sin sesión no se entra: se abre la pantalla de acceso a pantalla completa.
     * MainActivity se cierra para que el botón atrás no vuelva a una app vacía.
     *
     * Con sesión, se vuelve a preguntar al backend si el negocio sigue
     * habilitado: apagar un cliente desde el backoffice debe cerrar la app
     * aunque el token siga guardado en el teléfono. Y si no se puede verificar
     * porque no hay internet, tampoco se entra: la IA no funciona sin red, así
     * que una app sin conexión no tiene nada que ofrecer.
     */
    private void entrarSiFaltaSesion(){
        if(!SesionMiniapp.tieneSesion(this)){
            startActivity(new Intent(this,LoginActivity.class));
            finish();
            return;
        }
        preguntarNombreSiFalta();

        UIUtils.showLoading(this,"Verificando tu acceso…");
        LoginMiniapp.verificarEstado(SesionMiniapp.token(this), new LoginMiniapp.EstadoCallback(){
            private void irAlLogin(String motivo){
                runOnUiThread(()->{
                    UIUtils.hideLoading(MainActivity.this);
                    SesionMiniapp.cerrar(MainActivity.this);
                    toast(motivo);
                    startActivity(new Intent(MainActivity.this,LoginActivity.class));
                    finish();
                });
            }

            @Override public void onEstado(final boolean permitido,final boolean generador,final String mensaje){
                runOnUiThread(()->UIUtils.hideLoading(MainActivity.this));
                if(!permitido){
                    irAlLogin("Acceso desactivado. "+mensaje);
                    return;
                }
                // El interruptor del backoffice manda sobre el local: si el
                // cliente tiene el generador apagado, la app no puede encenderlo.
                runOnUiThread(()->ConfiguracionNegocio.activarGeneradorImagenes(MainActivity.this,generador));
            }
            @Override public void onError(String mensaje){
                irAlLogin("Sin conexión con el servidor. "+mensaje);
            }
        });
    }

    /**
     * Diálogo para escribir o cambiar el nombre del negocio.
     * En el primer arranque no se puede cancelar: es el dato que reemplaza al
     * nombre que la app traía escrito a mano.
     */
    private void mostrarDialogoNombre(final boolean primeraVez){
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));

        panel.addView(label(primeraVez?"¿Cómo se llama tu negocio?":"Nombre del negocio",22,INK,true));
        panel.addView(label(primeraVez
                        ?"Aparecerá en el saludo, en las boletas y en los PDF. Podrás cambiarlo cuando quieras."
                        :"Se usa en el saludo, en las boletas y en los PDF.",
                16,MUTED,false),params(-1,-2,0,dp(6),0,dp(16)));

        final EditText campo=new EditText(this);
        campo.setText(ConfiguracionNegocio.nombre(this));
        campo.setHint(isCafe()?"Ej.: Café de la Esquina":"Ej.: Ferretería San Martín");
        campo.setTextSize(18);
        campo.setTextColor(INK);
        campo.setHintTextColor(MUTED);
        campo.setSingleLine(true);
        campo.setBackground(Glass.glassCard(this,WHITE,14,1f));
        campo.setPadding(dp(14),dp(12),dp(14),dp(12));
        panel.addView(campo,params(-1,-2,0,0,0,0));

        final android.app.AlertDialog dlg=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .setPositiveButton("Guardar",null)
                .create();
        if(!primeraVez){
            dlg.setButton(android.app.AlertDialog.BUTTON_NEGATIVE,"Cancelar",(d,w)->{});
        }
        dlg.setCancelable(!primeraVez);
        dlg.setOnShowListener(d->dlg.getButton(android.app.AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            String nombre=campo.getText().toString().trim();
            if(nombre.isEmpty()){toast("Escribe un nombre para continuar");return;}
            boolean primerNombre=!ConfiguracionNegocio.tieneNombre(this);
            ConfiguracionNegocio.guardarNombre(this,nombre);
            if(primerNombre)quitarCatalogoDeEjemplo();
            dlg.dismiss();
            show("Inicio");
            toast("Listo, "+nombre);
        }));
        dlg.show();
        Glass.dialogEnter(panel);
        if(dlg.getWindow()!=null){
            dlg.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            dlg.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),-2);
        }
        campo.requestFocus();
    }

    /**
     * Deja el inventario vacío al convertir la app en un negocio real.
     *
     * Borra SOLO los productos que vinieron del catálogo de ejemplo (sus ids se
     * guardaron al sembrarlo), no todo: si alguien ya venía usando la app con
     * productos propios, esos se conservan. Las ventas de ejemplo se descartan
     * únicamente si siguen siendo exactamente las sembradas, para no borrar una
     * venta real.
     */
    private void quitarCatalogoDeEjemplo(){
        try{
            String guardado=prefs().getString("demo_ids",null);
            if(guardado!=null){
                org.json.JSONArray ids=new org.json.JSONArray(guardado);
                java.util.HashSet<Integer> deEjemplo=new java.util.HashSet<>();
                for(int i=0;i<ids.length();i++)deEjemplo.add(ids.getInt(i));
                for(int i=products.size()-1;i>=0;i--){
                    if(deEjemplo.contains(products.get(i).id))products.remove(i);
                }
            }

            int ventasDemo=prefs().getInt("demo_ventas",-1);
            if(ventasDemo>=0&&sales.size()==ventasDemo)sales.clear();

            prefs().edit().remove("demo_ids").remove("demo_ventas").apply();
            saveData();
        }catch(Exception ignored){}
    }
    private String currentRubroPrefKey(){return isCafe()?"negocio_cafe":"ferreteria";}

    /** Recolorea las vistas del XML (home, header, nav, hazard) según el skin activo y rubro. */
    private void applyThemeXml(){
        getWindow().setStatusBarColor(PAPER);
        getWindow().setNavigationBarColor(PAPER);
        root.setBackgroundColor(PAPER);
        View sc=findViewById(R.id.screen_content);
        if(sc!=null){
            if(Glass.skin==Glass.SKIN_CLASICO)sc.setBackgroundResource(R.drawable.bg_tool_pattern_cat);
            else if(isCafe())sc.setBackgroundResource(R.drawable.bg_tool_pattern_cafe);
            else sc.setBackgroundResource(R.drawable.bg_tool_pattern);
        }

        TextView ht=findViewById(R.id.hdr_title); if(ht!=null){ht.setText(storeName());ht.setTextColor(INK);}
        TextView hs=findViewById(R.id.hdr_sub); if(hs!=null){hs.setText(storeSubtitle());hs.setTextColor(MUTED);}
        TextView gt=findViewById(R.id.greet_title); if(gt!=null){gt.setText(storeGreeting());gt.setTextColor(INK);}
        TextView gs=findViewById(R.id.greet_sub); if(gs!=null){gs.setText(storeGreetingSub());gs.setTextColor(MUTED);}
        setTxt(R.id.sec_atajos,INK); setTxt(R.id.sec_acceso,INK);

        TextView logo=findViewById(R.id.hdr_logo);
        if(logo!=null){logo.setText(storeLogoChar());logo.setTextColor(ON_ACCENT);logo.setBackground(Glass.roundedBadge(this,GOLD_BRIGHT,0,16));}
        ImageView av=findViewById(R.id.hdr_avatar);
        if(av!=null){av.setBackground(Glass.circle(this,GOLD_BRIGHT,20));av.setImageTintList(ColorStateList.valueOf(ON_ACCENT));}
        ImageView dbg=findViewById(R.id.hdr_debug);
        if(dbg!=null){dbg.setBackground(Glass.circle(this,GOLD_BRIGHT,20));dbg.setImageTintList(ColorStateList.valueOf(ON_ACCENT));}
        TextView th=findViewById(R.id.hdr_theme);
        if(th!=null)th.setBackground(Glass.circle(this,SURFACE_WHITE,20));
        TextView rb=findViewById(R.id.hdr_rubro);
        if(rb!=null){rb.setText(isCafe()?"☕":"🔨");rb.setBackground(Glass.circle(this,SURFACE_WHITE,20));}

        com.google.android.material.card.MaterialCardView kpi=findViewById(R.id.kpi_card);
        if(kpi!=null)kpi.setCardBackgroundColor(CAT_BLACK);
        setTxt(R.id.kpi_label,MUTED_ON_DARK);
        TextView pill=findViewById(R.id.kpi_live_pill);
        if(pill!=null){pill.setBackground(Glass.roundedBadge(this,GOLD_BRIGHT,0,20));pill.setTextColor(ON_ACCENT);}
        setTxt(R.id.kpi_total,PLATE_ACCENT);
        View div=findViewById(R.id.kpi_divider); if(div!=null)div.setBackgroundColor(PLATE_ACCENT);
        setTxt(R.id.kpi_l1,LABEL_ON_DARK); setTxt(R.id.kpi_l2,LABEL_ON_DARK); setTxt(R.id.kpi_l3,LABEL_ON_DARK);
        setTxt(R.id.kpi_week,PLATE_ACCENT);

        applyHazard(findViewById(R.id.hazard_top));
        applyHazard(findViewById(R.id.hazard_mid));
        applyHazard(findViewById(R.id.hazard_bottom));

        com.google.android.material.card.MaterialCardView vc=findViewById(R.id.voice_card_xml);
        if(vc!=null)vc.setCardBackgroundColor(GOLD_BRIGHT);
        ImageView vi=findViewById(R.id.voice_icon);
        if(vi!=null){vi.setBackground(Glass.circle(this,CAT_BLACK,24));vi.setImageTintList(ColorStateList.valueOf(PLATE_ACCENT));}
        setTxt(R.id.voice_title,ON_ACCENT); setTxt(R.id.voice_sub,ON_ACCENT);
        ImageView vch=findViewById(R.id.voice_chev); if(vch!=null)vch.setImageTintList(ColorStateList.valueOf(ON_ACCENT));

        com.google.android.material.card.MaterialCardView nc=findViewById(R.id.note_card_xml);
        if(nc!=null)nc.setCardBackgroundColor(CAT_BLACK);
        ImageView ni=findViewById(R.id.note_icon);
        if(ni!=null){ni.setBackground(Glass.circle(this,GOLD_BRIGHT,24));ni.setImageTintList(ColorStateList.valueOf(ON_ACCENT));}
        setTxt(R.id.note_title,ON_SECONDARY); setTxt(R.id.note_sub,MUTED_ON_DARK);
        ImageView nch=findViewById(R.id.note_chev); if(nch!=null)nch.setImageTintList(ColorStateList.valueOf(PLATE_ACCENT));

        com.google.android.material.card.MaterialCardView oi=findViewById(R.id.open_inventory);
        if(oi!=null){oi.setCardBackgroundColor(SURFACE_WHITE);oi.setStrokeColor(OUTLINE_VARIANT);}
        ImageView oii=findViewById(R.id.open_inv_icon); if(oii!=null)oii.setImageTintList(ColorStateList.valueOf(INK));
        setTxt(R.id.open_inv_text,INK);
        com.google.android.material.card.MaterialCardView os=findViewById(R.id.open_sales);
        if(os!=null)os.setCardBackgroundColor(GOLD_BRIGHT);
        ImageView osi=findViewById(R.id.open_sales_icon); if(osi!=null)osi.setImageTintList(ColorStateList.valueOf(ON_ACCENT));
        setTxt(R.id.open_sales_text,ON_ACCENT);

        if(cartPanel!=null)cartPanel.setBackground(Glass.glassDark(this,14));

        if(bottomNav!=null){
            bottomNav.setItemActiveIndicatorColor(ColorStateList.valueOf(PRIMARY_CONTAINER));
            int[][] states={{android.R.attr.state_checked},{-android.R.attr.state_checked}};
            ColorStateList csl=new ColorStateList(states,new int[]{PRIMARY_DEEP,MUTED});
            bottomNav.setItemIconTintList(csl);
            bottomNav.setItemTextColor(csl);
        }
    }

    private void setTxt(int id,int color){ TextView t=findViewById(id); if(t!=null)t.setTextColor(color); }

    private void applyHazard(View bar){
        if(bar==null)return;
        int stripe=Glass.skin==Glass.SKIN_CLASICO?R.drawable.bg_thread_stripe_cat:R.drawable.bg_thread_stripe;
        if(bar instanceof LinearLayout){
            LinearLayout h=(LinearLayout)bar;
            if(h.getChildCount()==3){
                h.getChildAt(0).setBackgroundColor(CAT_BLACK);
                h.getChildAt(1).setBackgroundResource(stripe);
                h.getChildAt(2).setBackgroundColor(CAT_BLACK);
            }
        }else{
            bar.setBackgroundResource(stripe);
        }
    }

    /** Selector de tema: Terracota por defecto, Clásico CAT opcional. */
    private void openThemePicker(){
        String[] names={"Terracota & Crema (recomendado)","Clásico CAT (amarillo y negro)"};
        final int cur=App.getSkin();
        new android.app.AlertDialog.Builder(this)
                .setTitle("Tema de la app")
                .setSingleChoiceItems(names,cur,(d,w)->{
                    d.dismiss();
                    if(w!=cur){App.setSkin(w);Glass.applySkin(w);recreate();}
                })
                .setNegativeButton("Cancelar",(d,w)->d.dismiss())
                .show();
    }

    /**
     * Rellena la tarjeta de KPIs del XML con DATOS REALES y animación de actualización.
     */
    private void refreshHomeKpis(){
        TextView total=findViewById(R.id.kpi_total);
        TextView count=findViewById(R.id.kpi_count);
        TextView stock=findViewById(R.id.kpi_stock);
        TextView week=findViewById(R.id.kpi_week);
        if(total==null)return;

        total.setText("S/ "+money(salesDayTotal(new java.util.Date())));
        count.setText(String.valueOf(salesDayCount()));
        int nProd=0;for(Product p:products)nProd+=p.stock;
        stock.setText(String.valueOf(nProd));
        week.setText("S/ "+money(salesWeekTotal()));
        Glass.animateTextPop(total);
    }
    private void show(String page){
        if(page.equals("Más")||page.equals("Ajustes"))page="Debug IA";
        current=page;
        int selectedId=page.equals("Inicio")?R.id.nav_home
                :page.equals("Inventario")?R.id.nav_inventory
                :page.equals("Ventas")?R.id.nav_sales:R.id.nav_more;
        if(bottomNav!=null){
            android.view.MenuItem selected=bottomNav.getMenu().findItem(selectedId);
            if(selected!=null&&selected.isVisible()&&!selected.isChecked())selected.setChecked(true);
        }
        searchField=null;
        ScrollView contentScroll=findViewById(R.id.content_scroll);
        if(contentScroll!=null)contentScroll.scrollTo(0,0);
        if(page.equals("Inicio")){
            homeXml.setVisibility(View.VISIBLE);
            body.setVisibility(View.GONE);
            refreshHomeKpis();
            updateCart();
            Glass.screenEnter(homeXml);
            return;
        }
        homeXml.setVisibility(View.GONE);
        body.setVisibility(View.VISIBLE);
        body.removeAllViews();
        if(page.equals("Inventario"))inventoryPage();
        else if(page.equals("Debug IA"))morePage();
        else salesPage();
        Glass.screenEnter(body);
        updateCart();
    }
    private void header(){headerTo(body);}

    /* ---------------- Módulo de debug oculto (gesto secreto) ---------------- */

    /**
     * Oculta o muestra los accesos al módulo de debug:
     *  - el botón 🧪 del encabezado,
     *  - la pestaña "Debug IA" de la barra inferior.
     * Cuando está bloqueado, la barra inferior muestra solo 3 secciones.
     */
    private void applyDebugVisibility(){
        View hdrDebug=findViewById(R.id.hdr_debug);
        if(hdrDebug!=null)hdrDebug.setVisibility(debugUnlocked?View.VISIBLE:View.GONE);

        if(bottomNav!=null){
            android.view.MenuItem debugItem=bottomNav.getMenu().findItem(R.id.nav_more);
            // La pestaña queda siempre visible: dentro viven los ajustes del
            // negocio. Las herramientas técnicas siguen ocultas tras el desbloqueo.
            if(debugItem!=null)debugItem.setVisible(true);
        }

        // El identificador de marca mantiene el mismo contraste en ambos estados.
        View hdrLogo=findViewById(R.id.hdr_logo);
        if(hdrLogo!=null)hdrLogo.setAlpha(1f);
    }

    /** Cuenta los toques seguidos en el logo; a los 7 desbloquea el debug. */
    private void onLogoTapped(){
        long now=System.currentTimeMillis();
        if(now-firstDebugTap>DEBUG_TAP_WINDOW_MS){debugTapCount=0;firstDebugTap=now;}
        debugTapCount++;
        int faltan=DEBUG_TAPS_NEEDED-debugTapCount;
        if(faltan<=0){
            debugTapCount=0;
            if(debugUnlocked){
                toast("El módulo de debug ya está activado");
            }else{
                debugUnlocked=true;
                getPreferences(MODE_PRIVATE).edit().putBoolean(PREF_DEBUG,true).apply();
                applyDebugVisibility();
                new android.app.AlertDialog.Builder(this)
                        .setTitle("🧪  Modo debug activado")
                        .setMessage("Ya puedes entrar desde la pestaña «Debug IA» de la barra "
                                +"inferior, o desde el botón 🧪 del encabezado.\n\n"
                                +"Para volver a ocultarlo, toca 7 veces más el logo.")
                        .setPositiveButton("Ver debug",(d,w)->show("Debug IA"))
                        .setNegativeButton("Cerrar",null)
                        .show();
            }
            return;
        }
        // Aviso discreto a partir de la mitad del gesto.
        if(debugTapCount>=4)toast("Faltan "+faltan+" toques…");
    }
    /** Encabezado de marca compacto y consistente entre pantallas. */
    private void headerTo(LinearLayout host){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);

        TextView mark=label(storeLogoChar(),18,ON_ACCENT,true);
        mark.setGravity(Gravity.CENTER);
        mark.setBackground(Glass.roundedBadge(this,GOLD_BRIGHT,INK,12));
        mark.setContentDescription(storeName()+", inicio");
        mark.setMinimumWidth(dp(40));
        mark.setMinimumHeight(dp(40));
        mark.setOnClickListener(v->onLogoTapped());
        row.addView(mark,new LinearLayout.LayoutParams(dp(40),dp(40)));

        LinearLayout names=new LinearLayout(this);
        names.setOrientation(LinearLayout.VERTICAL);
        names.setPadding(dp(12),0,0,0);
        names.addView(label(storeName(),17,INK,true));
        names.addView(label(storeSubtitle(),12,MUTED,false));
        row.addView(names,new LinearLayout.LayoutParams(0,-2,1));


        TextView themeBtn=label("🎨",18,INK,false);
        themeBtn.setGravity(Gravity.CENTER);
        themeBtn.setBackground(Glass.circle(this,SURFACE_WHITE,20));
        themeBtn.setContentDescription("Cambiar tema");
        LinearLayout.LayoutParams tlp=new LinearLayout.LayoutParams(dp(40),dp(40));
        tlp.leftMargin=dp(8);
        row.addView(themeBtn,tlp);
        themeBtn.setOnClickListener(v->{Glass.pressBounce(themeBtn);openThemePicker();});

        ImageView avatar=new ImageView(this);
        avatar.setImageResource(R.drawable.ic_person_24);
        avatar.setColorFilter(INK);
        avatar.setPadding(dp(9),dp(9),dp(9),dp(9));
        avatar.setBackground(Glass.circleWithBorder(this,GOLD_BRIGHT,INK,20));
        avatar.setForeground(Glass.rippleForeground(this,20));
        avatar.setContentDescription("Elegir voz del asistente");
        avatar.setOnClickListener(v->{Glass.pressBounce(avatar);openVoicePicker();});
        row.addView(avatar,new LinearLayout.LayoutParams(dp(40),dp(40)));

        ImageView gear=new ImageView(this);
        gear.setImageResource(R.drawable.ic_nav_debug);
        gear.setColorFilter(INK);
        gear.setPadding(dp(9),dp(9),dp(9),dp(9));
        gear.setBackground(Glass.circleWithBorder(this,GOLD_BRIGHT,INK,20));
        gear.setForeground(Glass.rippleForeground(this,20));
        gear.setContentDescription("Ver registro de IA");
        LinearLayout.LayoutParams gearLp=new LinearLayout.LayoutParams(dp(40),dp(40));
        gearLp.leftMargin=dp(8);
        row.addView(gear,gearLp);
        gear.setVisibility(debugUnlocked?View.VISIBLE:View.GONE);
        gear.setOnClickListener(v->{Glass.pressBounce(gear);AiLog.show(this);});
        host.addView(row,params(-1,dp(56),0,0,0,dp(14)));
    }
    private void summaryCard(){summaryCard(body);}
    /** Superficie principal de KPIs con contraste tonal y jerarquía Material. */
    private void summaryCard(LinearLayout host){
        double hoy=salesDayTotal(new java.util.Date());
        int nVentas=salesDayCount();
        int nProductos=0;
        for(Product p:products)nProductos+=p.stock;
        double porCobrar=salesWeekTotal();

        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(22),dp(20),dp(22),dp(20));
        card.setBackground(Glass.glassDark(this,26));
        card.setElevation(dp(10));
        card.setClipToOutline(true);

        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.addView(label("Ventas de hoy",17,MUTED_ON_DARK,true),new LinearLayout.LayoutParams(0,-2,1));
        TextView live=label("Hoy",15,ON_ACCENT,true);
        live.setPadding(dp(14),dp(7),dp(14),dp(7));
        live.setBackground(Glass.roundedBadge(this,GOLD_BRIGHT,INK,20));
        row.addView(live);
        card.addView(row);

        card.addView(label("S/ "+money(hoy),38,PLATE_ACCENT,true),params(-1,-2,0,dp(10),0,dp(16)));

        View line=new View(this);
        line.setBackgroundColor(PLATE_ACCENT);
        card.addView(line,new LinearLayout.LayoutParams(-1,dp(2)));

        LinearLayout stats=new LinearLayout(this);
        String[][] values={
                {"Ventas",String.valueOf(nVentas)},
                {"Stock",String.valueOf(nProductos)},
                {"Semana","S/ "+money(porCobrar)}};
        for(int i=0;i<values.length;i++){
            String[] val=values[i];
            LinearLayout col=new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            col.addView(label(val[0],15,LABEL_ON_DARK,true));
            col.addView(label(val[1],20,i==2?PLATE_ACCENT:WHITE,true),params(-1,-2,0,dp(4),0,0));
            stats.addView(col,new LinearLayout.LayoutParams(0,-2,1));
        }
        stats.setPadding(0,dp(14),0,0);
        card.addView(stats);
        host.addView(card,params(-1,-2,0,0,0,dp(6)));
        Glass.animateInStaggered(card,2);
    }
    private void voiceCard(){voiceCard(body);}
    private void voiceCard(LinearLayout host){
        LinearLayout card=new LinearLayout(this);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(16),dp(16),dp(16),dp(16));
        card.setBackground(Glass.glassGold(this,24));
        card.setElevation(dp(5));
        card.setClipToOutline(true);
        TextView mic=label("🎙",25,PLATE_ACCENT,true);
        mic.setGravity(Gravity.CENTER);
        mic.setBackground(Glass.circleWithBorder(this,CORP_BLUE,PLATE_ACCENT,28));
        card.addView(mic,new LinearLayout.LayoutParams(dp(56),dp(56)));
        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(14),0,dp(8),0);
        copy.addView(label("Registra hablando",19,INK,true));
        copy.addView(label(isCafe()?"“Vendí dos cappuccinos y un croissant”":"“Vendí dos martillos y un clavo”",16,MUTED,false),params(-1,-2,0,dp(4),0,0));
        card.addView(copy,new LinearLayout.LayoutParams(0,-2,1));
        card.addView(label("›",32,GOLD_DEEP,true));
        card.setOnClickListener(v->{Glass.pressBounce(card);openVoice();});
        host.addView(card,params(-1,-2,0,dp(18),0,dp(6)));
        Glass.animateInStaggered(card,3);
    }
    private View shortcut(String emoji,String title,String target){
        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(18),dp(16),dp(18),dp(16));
        card.setBackground(Glass.glassCard(this,Color.WHITE,22,0.96f));
        card.setElevation(dp(4));
        card.addView(label(emoji,26,INK,false));
        card.addView(label(title,18,INK,true),params(-1,-2,0,dp(8),0,0));
        card.setOnClickListener(v->{Glass.pressBounce(card);show(target);});
        return card;
    }
    private void inventoryPage(){
        header();
        title("Inventario","Productos y existencias de tu tienda");

        LinearLayout actions=new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        MaterialButton addBtn=materialActionButton("Nuevo producto",R.drawable.ic_add_24,true);
        MaterialButton aiBtn=materialActionButton("Foto con IA",R.drawable.ic_camera_24,false);
        actions.addView(addBtn,new LinearLayout.LayoutParams(0,-2,1f));
        LinearLayout.LayoutParams aiLp=new LinearLayout.LayoutParams(0,-2,1f);
        aiLp.leftMargin=dp(8);
        actions.addView(aiBtn,aiLp);
        body.addView(actions,params(-1,-2,0,dp(12),0,dp(4)));
        addBtn.setOnClickListener(v->openProductForm(null));
        aiBtn.setOnClickListener(v->openAddProduct());

        // Exportar todo el inventario a PDF y compartirlo (por defecto WhatsApp).
        MaterialButton pdfBtn=materialActionButton("Exportar inventario a PDF",R.drawable.ic_file_24,false);
        body.addView(pdfBtn,params(-1,-2,0,0,0,dp(4)));
        pdfBtn.setOnClickListener(v->exportInventoryPdf());

        TextInputLayout searchBox=new TextInputLayout(this);
        searchBox.setHint("Buscar productos");
        searchBox.setStartIconDrawable(R.drawable.ic_search_24);
        searchBox.setStartIconContentDescription("Buscar");
        searchBox.setStartIconTintList(ColorStateList.valueOf(MUTED));
        searchBox.setEndIconMode(TextInputLayout.END_ICON_CLEAR_TEXT);
        searchBox.setEndIconContentDescription("Borrar búsqueda");
        searchBox.setBoxBackgroundMode(TextInputLayout.BOX_BACKGROUND_OUTLINE);
        searchBox.setBoxCornerRadii(dp(12),dp(12),dp(12),dp(12));
        searchBox.setBoxStrokeColor(INK);
        searchField=new TextInputEditText(searchBox.getContext());
        searchField.setSingleLine(true);
        searchField.setTextSize(16);
        searchField.setTextColor(INK);
        searchField.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_SEARCH);
        if(searchText!=null&&!searchText.isEmpty())searchField.setText(searchText);
        searchBox.addView(searchField,new LinearLayout.LayoutParams(-1,dp(56)));
        body.addView(searchBox,params(-1,-2,0,dp(12),0,dp(12)));
        searchField.addTextChangedListener(new android.text.TextWatcher(){
            public void beforeTextChanged(CharSequence s,int st,int c,int a){}
            public void onTextChanged(CharSequence s,int st,int before,int count){
                searchText=s.toString();
                renderInventoryList();
            }
            public void afterTextChanged(android.text.Editable e){}
        });

        final LinearLayout filters=new LinearLayout(this);
        filters.setOrientation(LinearLayout.HORIZONTAL);
        filters.setGravity(Gravity.CENTER_VERTICAL);
        android.widget.HorizontalScrollView horizontal=new android.widget.HorizontalScrollView(this);
        horizontal.setHorizontalScrollBarEnabled(false);
        horizontal.setClipToPadding(false);
        horizontal.addView(filters);
        body.addView(horizontal,params(-1,dp(52),0,0,0,dp(8)));

        final String[] cats=isCafe()
                ? new String[]{"Todos","Café en Grano","Café Molido","Bebidas","Cafeteras","Pastelería","Insumos"}
                : new String[]{"Todos","Herramientas","Eléctricos","Fijaciones","Pinturas","Plomería"};
        final Runnable refreshChips=new Runnable(){
            @Override public void run(){
                filters.removeAllViews();
                for(final String c:cats){
                    boolean isSel=c.equals(activeCategory);
                    Chip chip=new Chip(MainActivity.this);
                    chip.setText(c);
                    chip.setTextSize(13);
                    chip.setCheckable(true);
                    chip.setChecked(isSel);
                    chip.setChipMinHeight(dp(40));
                    chip.setEnsureMinTouchTargetSize(true);
                    chip.setChipCornerRadius(dp(12));
                    chip.setChipBackgroundColor(ColorStateList.valueOf(isSel?GOLD_BRIGHT:Color.WHITE));
                    chip.setChipStrokeColor(ColorStateList.valueOf(INK));
                    chip.setChipStrokeWidth(dp(2));
                    chip.setTextColor(INK);
                    chip.setRippleColor(ColorStateList.valueOf(Glass.withAlpha(INK,0.12f)));
                    LinearLayout.LayoutParams cp=params(-2,dp(44),0,dp(2),dp(8),dp(2));
                    filters.addView(chip,cp);
                    chip.setOnClickListener(v->{
                        activeCategory=c;
                        this.run();
                        renderInventoryList();
                    });
                }
            }
        };
        refreshChips.run();

        LinearLayout list=new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        list.setTag("inventory-list");
        body.addView(list);
        renderInventoryList();
    }
    private void renderInventoryList(){
        View found=body.findViewWithTag("inventory-list");
        if(found==null)return;
        LinearLayout list=(LinearLayout)found;
        list.removeAllViews();
        int idx=0;
        for(Product p:products){
            if(!activeCategory.equals("Todos")&&!p.category.equals(activeCategory))continue;
            if(!p.name.toLowerCase(Locale.ROOT).contains(searchText.toLowerCase(Locale.ROOT)))continue;
            list.addView(productRow(p,false,idx++));
        }
        if(list.getChildCount()==0){
            TextView empty=label("No encontramos ese producto en esta categoría",17,MUTED,true);
            empty.setGravity(Gravity.CENTER);
            empty.setPadding(dp(18),dp(28),dp(18),dp(28));
            empty.setBackground(Glass.glassCard(this,Color.WHITE,20,0.92f));
            list.addView(empty,params(-1,-2,0,dp(10),0,dp(10)));
        }
    }
    private View productRow(Product p,boolean compact){return productRow(p,compact,0);}
    private View productRow(Product p,boolean compact,int index){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(12),dp(12),dp(12),dp(12));
        row.setBackground(Glass.glassCard(this,Color.WHITE,16,1f));
        row.setForeground(Glass.rippleForeground(this,16));
        row.setClickable(true);
        row.setFocusable(true);
        row.setContentDescription(p.name+", S/ "+money(p.price)+", "+p.stock+" disponibles. Toca para editar.");

        ImageView image=new ImageView(this);
        Bitmap disp=p.displayBitmap();
        if(disp!=null)image.setImageBitmap(disp);else image.setImageResource(p.image);
        image.setScaleType(ImageView.ScaleType.CENTER_CROP);
        image.setBackground(Glass.roundedBadge(this,PAPER,0,12));
        image.setClipToOutline(true);
        image.setContentDescription(p.name);
        int imgSz=dp(compact?68:72);
        row.addView(image,new LinearLayout.LayoutParams(imgSz,imgSz));

        LinearLayout info=new LinearLayout(this);
        info.setOrientation(LinearLayout.VERTICAL);
        info.setPadding(dp(12),0,dp(8),0);
        TextView name=label(p.name,16,INK,true);
        name.setMaxLines(1);
        name.setEllipsize(android.text.TextUtils.TruncateAt.END);
        info.addView(name);
        if(p.desc!=null&&!p.desc.trim().isEmpty()){
            TextView description=label(p.desc,13,MUTED,false);
            description.setMaxLines(1);
            description.setEllipsize(android.text.TextUtils.TruncateAt.END);
            info.addView(description,params(-1,-2,0,dp(2),0,0));
        }
        boolean lowStock=p.stock<=3;
        TextView stockTv=label(p.category+" · "+(lowStock?"Pocas unidades · ":"")+p.stock+" disp.",
                12,lowStock?GOLD_DEEP:MUTED,true);
        stockTv.setMaxLines(1);
        stockTv.setEllipsize(android.text.TextUtils.TruncateAt.END);
        info.addView(stockTv,params(-1,-2,0,dp(3),0,0));
        info.addView(label("S/ "+money(p.price),17,INK,true),params(-1,-2,0,dp(4),0,0));
        row.addView(info,new LinearLayout.LayoutParams(0,-2,1));

        TextView add=label("+",24,INK,true);
        add.setGravity(Gravity.CENTER);
        add.setBackground(Glass.goldButton(this,12));
        add.setContentDescription("Agregar "+p.name+" a la venta");
        add.setClickable(true);
        add.setFocusable(true);
        row.addView(add,new LinearLayout.LayoutParams(dp(44),dp(48)));
        add.setOnClickListener(v->{Glass.pressBounce(add);add(p);});
        row.setOnClickListener(v->{Glass.pressBounce(row);openProductForm(p);});

        row.setLayoutParams(params(-1,-2,0,dp(4),0,dp(6)));
        Glass.animateInStaggered(row,index);
        return row;
    }
    private void salesPage(){
        header();
        java.util.Date ref = selectedDay==null ? new java.util.Date() : parseDayKey(selectedDay);
        boolean isToday = selectedDay==null;
        java.text.SimpleDateFormat full=new java.text.SimpleDateFormat("EEEE d 'de' MMMM",new Locale("es","PE"));

        title(isToday?"Tus ventas":"Ventas del día",isToday?"Hoy y tu última semana":full.format(ref));

        double total=salesDayTotal(ref);
        int n=salesDayCount(ref);

        LinearLayout balance=new LinearLayout(this);
        balance.setOrientation(LinearLayout.VERTICAL);
        balance.setPadding(dp(20),dp(18),dp(20),dp(18));
        balance.setBackground(Glass.glassDark(this,20));
        balance.setElevation(dp(2));
        balance.setClipToOutline(true);
        balance.addView(label(isToday?"Ingresos de hoy":"Ingresos del día seleccionado",14,MUTED_ON_DARK,true));
        balance.addView(label("S/ "+money(total),34,PLATE_ACCENT,true),params(-1,-2,0,dp(6),0,dp(6)));
        balance.addView(label(n+" venta"+(n==1?"":"s")+"  ·  Semana S/ "+money(salesWeekTotal()),14,WHITE,true));
        body.addView(balance,params(-1,-2,0,dp(14),0,dp(12)));
        Glass.animateInStaggered(balance,1);

        section("Elige un día",null);
        weeklyStrip();
        reportButtons();
        boletaConfigButton();
        section("Movimientos recientes",null);

        // Solo las ventas del día elegido.
        int shown=0;
        for(Sale s:sales){
            if(!sameDay(s.when,ref))continue;
            body.addView(saleRow(s,shown));
            shown++;
        }
        if(shown==0){
            TextView empty=label("Sin ventas registradas en este día.",17,MUTED,true);
            empty.setGravity(Gravity.CENTER);
            empty.setPadding(dp(18),dp(26),dp(18),dp(26));
            empty.setBackground(Glass.glassCard(this,Color.WHITE,20,0.92f));
            body.addView(empty,params(-1,-2,0,0,0,dp(10)));
        }
    }

    /** ¿El timestamp cae dentro del día indicado? */
    private boolean sameDay(long when, java.util.Date day){
        java.util.Calendar c=java.util.Calendar.getInstance();
        c.setTime(day);c.set(java.util.Calendar.HOUR_OF_DAY,0);
        c.set(java.util.Calendar.MINUTE,0);c.set(java.util.Calendar.SECOND,0);
        c.set(java.util.Calendar.MILLISECOND,0);
        long from=c.getTimeInMillis();
        return when>=from && when<from+86400000L;
    }
    private View saleRow(Sale s){return saleRow(s,0);}
    private View saleRow(Sale s,int index){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(12),dp(12),dp(14),dp(12));
        row.setBackground(Glass.glassCard(this,Color.WHITE,16,1f));
        row.setElevation(dp(1));

        ImageView icon=new ImageView(this);
        icon.setImageResource(R.drawable.ic_nav_sales);
        icon.setColorFilter(INK);
        icon.setPadding(dp(11),dp(11),dp(11),dp(11));
        icon.setBackground(Glass.goldButton(this,12));
        icon.setContentDescription("");
        row.addView(icon,new LinearLayout.LayoutParams(dp(44),dp(44)));

        LinearLayout txt=new LinearLayout(this);
        txt.setOrientation(LinearLayout.VERTICAL);
        txt.setPadding(dp(12),0,dp(8),0);
        TextView name=label(s.name,15,INK,true);
        name.setMaxLines(2);
        name.setEllipsize(android.text.TextUtils.TruncateAt.END);
        txt.addView(name);
        txt.addView(label(s.time+"  ·  "+s.qty+" producto"+(s.qty==1?"":"s"),13,MUTED,false),
                params(-1,-2,0,dp(3),0,0));
        String meta=s.payMethod==null?"":s.payMethod;
        if(s.code!=null&&!s.code.isEmpty())meta=(meta.isEmpty()?"":meta+"  ·  ")+s.code;
        if(!meta.isEmpty())txt.addView(label(meta,12,MUTED,false),params(-1,-2,0,dp(2),0,0));
        row.addView(txt,new LinearLayout.LayoutParams(0,-2,1));

        TextView total=label("S/ "+money(s.total),16,INK,true);
        total.setGravity(Gravity.CENTER_VERTICAL);
        row.addView(total);
        row.setLayoutParams(params(-1,-2,0,0,0,dp(8)));
        Glass.animateInStaggered(row,index+1);
        // Tocar la venta vuelve a abrir su boleta en PDF.
        if(s.code!=null&&!s.code.isEmpty())row.setOnClickListener(v->openSaleBoleta(s));
        return row;
    }

    /** Regenera el PDF de una venta ya registrada y lo abre. */
    private void openSaleBoleta(final Sale s){
        UIUtils.showLoading(this,"Generando boleta…");
        new Thread(()->{
            BoletaPdf.build(s,storeName(),storeAddress(),storeRuc(),storePhone(),new BoletaPdf.Done(){
                @Override public void onOk(final java.io.File file){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        openPdfFile(file,"Abrir boleta en PDF");
                    });
                }
                @Override public void onError(final String message){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        toast("No pude crear el PDF. "+message);
                    });
                }
            });
        }).start();
    }

    /** Diálogo para cargar los datos de empresa que salen en la boleta. */
    private void showBoletaConfig(){
        final LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(20),dp(8),dp(20),dp(4));
        final EditText ruc=field(box,"RUC",storeRuc());
        final EditText phone=field(box,"Teléfono",storePhone());
        final EditText address=field(box,"Dirección",storeAddress());
        new android.app.AlertDialog.Builder(this)
                .setTitle("🧾 Datos de la boleta")
                .setMessage("Estos datos aparecen al pie de cada comprobante.")
                .setView(box)
                .setPositiveButton("Guardar",(d,w)->{
                    prefs().edit()
                            .putString("ruc",ruc.getText().toString().trim())
                            .putString("phone",phone.getText().toString().trim())
                            .putString("address",address.getText().toString().trim())
                            .apply();
                    toast("Datos de la boleta guardados");
                })
                .setNegativeButton("Cancelar",null)
                .show();
    }

    /** Botón para editar los datos de empresa que salen en la boleta. */
    private void boletaConfigButton(){
        MaterialButton btn=materialActionButton("Datos de la boleta",R.drawable.ic_file_24,false);
        btn.setOnClickListener(v->showBoletaConfig());
        body.addView(btn,params(-1,-2,0,0,0,dp(8)));
    }

    /** Campo de texto con etiqueta dentro del diálogo de datos de la boleta. */
    private EditText field(LinearLayout box,String hint,String value){
        box.addView(label(hint,14,MUTED,true),params(-1,-2,0,dp(10),0,dp(4)));
        EditText e=new EditText(this);
        e.setText(value);
        e.setTextSize(16);
        e.setTextColor(INK);
        e.setHint(hint);
        e.setSingleLine(true);
        e.setBackground(Glass.glassCard(this,Color.WHITE,14,1f));
        box.addView(e,params(-1,dp(48),0,0,0,dp(4)));
        return e;
    }
    /* ---------- Módulo de DEBUG de IA (reemplaza a "Configuración") ---------- */
    private void morePage(){
        header();
        title("Configuración","Tu negocio y las herramientas de IA");

        // --- Ajustes del negocio ---
        debugAction("🏪","Nombre del negocio",storeName()+". Tócalo para cambiarlo.",()->mostrarDialogoNombre(false));
        debugAction("📤","Exportar inventario (ZIP)","Empaqueta productos, fotos y ventas en un ZIP para mover el inventario a otro equipo.",()->exportInventoryZip());
        debugSwitch("🎨","Generador de imágenes",
                "Apagado: se usa tu foto real. Encendido: Gemini mejora la foto del producto (imagen a imagen) y consume créditos.",
                ConfiguracionNegocio.generadorImagenesActivo(this),
                (boton,activo)->{
                    ConfiguracionNegocio.activarGeneradorImagenes(this,activo);
                    toast(activo?"Generador encendido":"Generador apagado: se usarán tus fotos");
                });
        debugSwitch("⏱","Cortar la voz a los 5 segundos",
                "Encendido: si nadie habla durante 5 segundos, la conversación en vivo se cierra sola y deja de gastar. Apagado: el asistente sigue escuchando sin límite.",
                ConfiguracionNegocio.cortePorSilencioActivo(this),
                (boton,activo)->{
                    ConfiguracionNegocio.activarCortePorSilencio(this,activo);
                    if(liveClient!=null){try{liveClient.setCortePorSilencio(activo);}catch(Exception ignored){}}
                    toast(activo?"La voz se cortará a los 5 s de silencio":"La voz seguirá escuchando sin límite");
                });

        // Las herramientas técnicas siguen detrás del desbloqueo (7 toques al logo).
        if(debugUnlocked){
        // Prueba 1: texto
        debugAction("💬","Probar TEXTO","Envía una frase al modelo de texto y muestra la respuesta.",()->debugText());
        // Prueba 2: OCR
        debugAction("📷","Probar OCR (foto)","Toma una foto o elige una imagen y extrae el texto.",()->openNoteReader());
        // Prueba 3: JSON estructurado
        debugAction("🧾","Probar JSON estructurado","Pide al modelo un JSON de prueba (salida estructurada).",()->debugJson());
        // Prueba 4: generación de imagen
        debugAction("🎨","Probar IMAGEN (Gemini)","Genera una imagen de prueba con el modelo de imagen y la clave de pago.",()->openImageGenerator());
        // Prueba 5: dictado
        debugAction("🎙","Probar DICTADO","Abre el formulario con dictado por voz y log en vivo.",()->openCatalogDataForm());
        // Ver / compartir log
        debugAction("📜","Ver y compartir LOG","Historial completo de llamadas a la IA (comparte por WhatsApp/correo).",()->AiLog.show(this));
        // Limpiar log
        debugAction("🗑","Limpiar LOG","Borra el historial de llamadas a la IA.",()->{AiLog.clear();toast("Log de IA limpiado");});
        // Diálogo rápido para enviar texto libre a la IA
        debugAction("⌨️","Chat rápido con la IA","Escribe algo y mira la respuesta del modelo.",()->quickAiChat());
        // Diagnóstico de claves
        debugAction("🔑","Estado de claves (gratis/pago)","Muestra si las claves están cargadas y prueba la de pago.",()->debugKeys());
        // Voz del asistente (Live)
        debugAction("🗣","Voz del asistente","Elige y escucha la voz para el modo conversacional (Live).",()->openVoicePicker());
        // Conversación en vivo con la Live API real (WebSocket)
        debugAction("🎧","Hablar con el asistente (Live)","Conversa por voz con gemini-3.8-live usando la voz elegida.",()->openLiveConversation());
        // Detalle técnico de la configuración Live
        debugAction("ℹ️","Configuración del Live","Modelo, endpoint, voz y formato de audio que usa la sesión.",()->showLiveInfo());
        // Cómo funciona el dictado (¿se manda mi audio?)
        debugAction("🎤","¿Cómo funciona el dictado?","Explica qué motor transcribe tu voz y qué se envía a la IA.",()->showDictationInfo());
        }
    }

    /** Aclara el flujo del dictado: qué es local y qué llega a Gemini. */
    private void showDictationInfo(){
        String info=
                "DICTADO DE PRODUCTOS\n\n"
                + "1) Tu voz la captura y transcribe el RECONOCEDOR DE VOZ DE ANDROID\n"
                + "   (SpeechRecognizer), que corre EN TU TELÉFONO.\n"
                + "   → El audio NO se envía a Gemini.\n\n"
                + "2) Android devuelve TEXTO (ej.: «martillo de uña, precio 28.5, stock 10»).\n"
                + "   → SOLO ese texto viaja a Gemini.\n\n"
                + "3) Gemini (" + GeminiConfig.VISION_MODEL + ") lo convierte a JSON con\n"
                + "   salida estructurada y rellena los campos.\n\n"
                + "4) Si Gemini falla, hay un parser LOCAL de respaldo (no pierdes el dictado).\n\n"
                + "MODO CONTINUO\n"
                + "• Botón ▶ Iniciar / ⏸ Pausar.\n"
                + "• Al detectar una pausa, el reconocedor se REINICIA solo y sigue\n"
                + "  escuchando: la pausa ya NO cierra la grabación.\n"
                + "• Todo lo dicho se acumula en «Lo que vas diciendo».\n"
                + "• Tocas «Aplicar a los campos» y la IA reparte los datos.\n\n"
                + "PARA CONVERSACIÓN REAL (audio a audio) usa 🎧 Hablar con el asistente\n"
                + "en el módulo Debug: ahí sí se manda tu voz a gemini-3.8-live.";

        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(18),dp(22),dp(18));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));
        TextView tv=label(info,15,INK,false);
        tv.setTextIsSelectable(true);
        panel.addView(tv);

        android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
                .setView(panel).setPositiveButton("Entendido",null).create();
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.80));
        }
    }

    /* ================== MODO CONVERSACIÓN (Gemini Live API) ================== */

    /**
     * Abre una sesión conversacional bidireccional por WebSocket contra
     * gemini-3.8-live usando la voz elegida (NO una voz predefinida).
     * Muestra transcripciones en pantalla mientras se conversa.
     */
    private void openLiveConversation(){
        if(!hasMicPermission()){requestMicPermission();return;}
        if(liveClient!=null&&liveClient.isConnected()){toast("Ya hay una sesión de voz abierta");return;}

        final VoiceOption voice=VoiceOption.byId(selectedVoiceId());

        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));

        // Encabezado con el orbe animado (negro CAT + amarillo maquinaria).
        LinearLayout head=new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        liveOrb=label("🎧",26,PLATE_ACCENT,true);
        liveOrb.setGravity(Gravity.CENTER);
        liveOrb.setBackground(Glass.circleWithBorder(this,CORP_BLUE,PLATE_ACCENT,28));
        head.addView(liveOrb,new LinearLayout.LayoutParams(dp(56),dp(56)));
        LinearLayout headTxt=new LinearLayout(this);
        headTxt.setOrientation(LinearLayout.VERTICAL);
        headTxt.setPadding(dp(14),0,0,0);
        headTxt.addView(label("Asistente en vivo",22,INK,true));
        headTxt.addView(label("Voz "+voice.id+" · "+voice.style,15,MUTED,true),params(-1,-2,0,dp(3),0,0));
        head.addView(headTxt,new LinearLayout.LayoutParams(0,-2,1));
        panel.addView(head,params(-1,-2,0,0,0,dp(14)));

        // Estado.
        liveStatus=label("Conectando…",16,CORP_BLUE,true);
        liveStatus.setPadding(dp(14),dp(10),dp(14),dp(10));
        liveStatus.setBackground(Glass.glassGold(this,16));
        panel.addView(liveStatus,params(-1,-2,0,0,0,dp(10)));

        // --- Control del micrófono: Pausar / Reanudar (siempre visibles) ---
        LinearLayout micCtl=new LinearLayout(this);
        micCtl.setOrientation(LinearLayout.HORIZONTAL);
        livePauseBtn=liveMicButton("⏸  Pausar",ROYAL_BLUE);
        liveResumeBtn=liveMicButton("▶  Reanudar",GREEN_OK);
        micCtl.addView(livePauseBtn,new LinearLayout.LayoutParams(0,dp(50),1f));
        LinearLayout.LayoutParams resLp=new LinearLayout.LayoutParams(0,dp(50),1f);
        resLp.leftMargin=dp(10);
        micCtl.addView(liveResumeBtn,resLp);
        panel.addView(micCtl,params(-1,-2,0,0,0,dp(12)));
        livePauseBtn.setOnClickListener(v->{Glass.pressBounce(livePauseBtn);setLivePaused(true);});
        liveResumeBtn.setOnClickListener(v->{Glass.pressBounce(liveResumeBtn);setLivePaused(false);});
        syncLiveMicButtons();

        // Transcripción del usuario y respuesta destacada del modelo.
        panel.addView(label("Tú dices",16,MUTED,true),params(-1,-2,0,0,0,dp(5)));
        liveUserText=label("—",17,INK,false);
        liveUserText.setPadding(dp(14),dp(12),dp(14),dp(12));
        liveUserText.setMinHeight(dp(54));
        liveUserText.setBackground(Glass.glassCard(this,PAPER,16,0.96f));
        panel.addView(liveUserText,params(-1,-2,0,0,0,dp(10)));

        panel.addView(label("✦  Respuesta del asistente",17,CORP_BLUE,true),
                params(-1,-2,0,0,0,dp(6)));
        liveModelText=label("Tu respuesta aparecerá aquí…",20,PLATE_ACCENT,true);
        liveModelText.setPadding(dp(16),dp(14),dp(16),dp(14));
        liveModelText.setMinHeight(dp(82));
        liveModelText.setLineSpacing(dp(4),1.06f);
        liveModelText.setTextIsSelectable(true);
        liveModelText.setBackground(Glass.corpBlueButton(this,18));
        liveModelScroll=new ScrollView(this);
        liveModelScroll.setFillViewport(false);
        liveModelScroll.setVerticalScrollBarEnabled(true);
        liveModelScroll.addView(liveModelText,new FrameLayout.LayoutParams(-1,-2));
        panel.addView(liveModelScroll,params(-1,dp(146),0,0,0,dp(12)));

        // --- Resultados que el asistente trae a la pantalla (inventario, ventas…) ---
        panel.addView(label("En pantalla",16,MUTED,true),params(-1,-2,0,0,0,dp(5)));
        liveResultBox=label("Cuando pidas ver el inventario, las ventas o el resumen, aparecerá aquí con todo su detalle.",15,INK,false);
        liveResultBox.setPadding(dp(14),dp(12),dp(14),dp(12));
        liveResultBox.setBackground(Glass.glassCard(this,Color.WHITE,16,1f));
        liveResultBox.setTextIsSelectable(true);
        liveResultBox.setMinLines(3);
        ScrollView resultScroll=new ScrollView(this);
        resultScroll.addView(liveResultBox,new android.widget.FrameLayout.LayoutParams(-1,-2));
        LinearLayout.LayoutParams scrollLp=new LinearLayout.LayoutParams(
                android.view.ViewGroup.LayoutParams.MATCH_PARENT,0,1.0f);
        scrollLp.setMargins(0,0,0,dp(10));
        panel.addView(resultScroll,scrollLp);

        // Contenedor para acciones interactivas dinámicas (ej.: Tomar foto / Galería)
        liveActionContainer=new LinearLayout(this);
        liveActionContainer.setOrientation(LinearLayout.VERTICAL);
        liveActionContainer.setVisibility(View.GONE);
        panel.addView(liveActionContainer,params(-1,-2,0,0,0,dp(8)));

        panel.addView(label(isCafe()
                ? "Habla con naturalidad. Pídele «añade 5 bolsas de café al stock», «cuánto vendí hoy» o «muéstrame el inventario»."
                : "Habla con naturalidad. Pídele «añade 5 martillos al stock», «quiero añadir un producto» o «muéstrame el inventario».",15,MUTED,false),
                params(-1,-2,0,dp(2),0,0));

        liveDialog=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .setNegativeButton("Terminar",(d,w)->stopLiveConversation())
                .setPositiveButton("Reiniciar",null)
                .create();
        liveDialog.setOnDismissListener(d->stopLiveConversation());
        liveDialog.show();
        Glass.dialogEnter(panel);
        if(liveDialog.getWindow()!=null){
            liveDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            liveDialog.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.90));
        }
        liveDialog.getButton(android.app.AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            if(liveClient!=null){try{liveClient.close();}catch(Exception ignored){}liveClient=null;}
            livePaused=false;
            syncLiveMicButtons();
            setLiveStatus("Conectando…");
            startLiveConversation(voice);
        });

        startLiveConversation(voice);
    }

    private void startLiveConversation(VoiceOption voice){
        final StringBuilder modelBuf=new StringBuilder();
        if(liveUserText!=null)liveUserText.setText("—");
        if(liveModelText!=null)liveModelText.setText("Te escucho. Tu respuesta aparecerá aquí…");
        if(liveModelScroll!=null)liveModelScroll.scrollTo(0,0);
        liveClient=new GeminiLiveClient(GeminiConfig.CLAVE_PRINCIPAL,voice.id,new GeminiLiveClient.Listener(){
            @Override public void onReady(){runOnUiThread(()->{
                setLiveStatus(livePaused
                        ? "⏸  Micrófono en pausa · El asistente no te escucha"
                        : "🟢 Conectado · Escuchando…");
                if(liveOrb!=null){if(livePaused)liveOrb.animate().cancel();else Glass.pulse(liveOrb,1400);}
            });}

            @Override public void onUserSaid(String text){runOnUiThread(()->{
                if(liveUserText!=null)liveUserText.setText(text);
            });}

            @Override public void onModelSaid(String text){runOnUiThread(()->{
                modelBuf.append(text);
                if(liveModelText!=null)liveModelText.setText(modelBuf.toString());
                if(liveModelScroll!=null)liveModelScroll.post(()->liveModelScroll.fullScroll(View.FOCUS_DOWN));
            });}

            @Override public void onStatus(String status){runOnUiThread(()->setLiveStatus(status));}

            @Override public void onInterrupted(){runOnUiThread(()->{
                modelBuf.setLength(0);
                if(liveModelText!=null)liveModelText.setText("Te escucho. Tu respuesta aparecerá aquí…");
                if(liveModelScroll!=null)liveModelScroll.scrollTo(0,0);
                setLiveStatus(livePaused
                        ? "⏸  Micrófono en pausa · El asistente no te escucha"
                        : "✋ Interrumpido · Escuchando…");
            });}

            @Override public void onError(String message){runOnUiThread(()->{
                setLiveStatus("🔴 "+message);
                toast(message);
            });}

            @Override public void onClosed(){runOnUiThread(()->{
                if(liveOrb!=null)liveOrb.animate().cancel();
                setLiveStatus("Sesión finalizada");
            });}

            @Override public org.json.JSONObject onToolCall(String name,org.json.JSONObject args){
                // El modelo pide controlar la app. Ejecutamos en el hilo principal
                // y devolvemos el resultado para que siga hablando.
                final org.json.JSONObject[] out={new org.json.JSONObject()};
                final java.util.concurrent.CountDownLatch latch=new java.util.concurrent.CountDownLatch(1);
                runOnUiThread(()->{
                    try{out[0]=executeLiveTool(name,args);}
                    catch(Exception e){
                        try{out[0].put("error","No se pudo ejecutar "+name+": "+e.getMessage());}
                        catch(Exception ignored){}
                    }
                    latch.countDown();
                });
                try{latch.await(8,java.util.concurrent.TimeUnit.SECONDS);}catch(Exception ignored){}
                return out[0];
            }
        });
        // Si nadie habla en 5 segundos, la sesión se cierra sola: la Live API
        // cobra por minuto de audio en los dos sentidos. Se puede apagar en
        // Configuración para una demostración.
        liveClient.setCortePorSilencio(ConfiguracionNegocio.cortePorSilencioActivo(this));
        liveClient.connect();
    }

    private void setLiveStatus(String s){
        if(liveStatus!=null)liveStatus.setText(s);
    }

    /** Botón grande y visible de control del micrófono (Pausar / Reanudar). */
    private androidx.appcompat.widget.AppCompatButton liveMicButton(String text,int bg){
        androidx.appcompat.widget.AppCompatButton b=new androidx.appcompat.widget.AppCompatButton(this);
        b.setText(text);
        b.setAllCaps(false);
        b.setTextSize(16);
        b.setTextColor(WHITE);
        b.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        b.setBackground(Glass.roundedBadge(this,bg,0,14));
        b.setPadding(dp(6),0,dp(6),0);
        // Una sola línea siempre: sin salto de texto y encogiendo la letra si hace falta.
        b.setSingleLine(true);
        b.setMaxLines(1);
        b.setEllipsize(android.text.TextUtils.TruncateAt.END);
        b.setIncludeFontPadding(false);
        b.setGravity(Gravity.CENTER);
        b.setAutoSizeTextTypeUniformWithConfiguration(10,16,1,
                android.util.TypedValue.COMPLEX_UNIT_SP);
        return b;
    }

    /** Pausa o reanuda el micrófono del modo Live sin cerrar la sesión. */
    private void setLivePaused(boolean p){
        livePaused=p;
        if(liveClient!=null){try{liveClient.setPaused(p);}catch(Exception ignored){}}
        if(liveOrb!=null){if(p)liveOrb.animate().cancel();else Glass.pulse(liveOrb,1400);}
        setLiveStatus(p
                ? "⏸  Micrófono en pausa · El asistente no te escucha"
                : "🟢 Escuchando… habla con naturalidad");
        AiLog.add("Live",p?"INFO":"OK",p?"Micrófono pausado por el usuario":"Micrófono reanudado");
        toast(p?"Micrófono en pausa":"Micrófono activo otra vez");
        syncLiveMicButtons();
    }

    /** Resalta el botón del estado actual (Pausar o Reanudar). */
    private void syncLiveMicButtons(){
        if(livePauseBtn==null||liveResumeBtn==null)return;
        if(livePaused){
            livePauseBtn.setBackground(Glass.roundedBadge(this,LINE,0,14));
            livePauseBtn.setTextColor(MUTED);
            liveResumeBtn.setBackground(Glass.roundedBadge(this,GREEN_OK,0,14));
            liveResumeBtn.setTextColor(WHITE);
        }else{
            livePauseBtn.setBackground(Glass.roundedBadge(this,ROYAL_BLUE,0,14));
            livePauseBtn.setTextColor(WHITE);
            liveResumeBtn.setBackground(Glass.roundedBadge(this,LINE,0,14));
            liveResumeBtn.setTextColor(MUTED);
        }
    }

    /** Muestra texto en el panel "En pantalla" del asistente en vivo. */
    private void setLiveResult(String s){
        if(liveResultBox!=null)liveResultBox.setText(s);
    }

    /**
     * Ejecuta una herramienta pedida por voz y devuelve el resultado al modelo.
     * Aquí es donde la conversación se convierte en acciones reales de la app.
     */
    private org.json.JSONObject executeLiveTool(String name,org.json.JSONObject args){
        org.json.JSONObject r=new org.json.JSONObject();
        AiLog.add("LIVE","TOOL","Ejecutando "+name);
        try{
            switch(name==null?"":name){
                case "ver_inventario":        return toolVerInventario(args);
                case "ver_ventas":            return toolVerVentas(args);
                case "abrir_camara":          return toolAbrirCamara(args);
                case "buscar_producto":       return toolBuscarProducto(args);
                case "registrar_producto":    return toolRegistrarProducto(args);
                case "agregar_stock":         return toolAgregarStock(args);
                case "registrar_venta":       return toolRegistrarVenta(args);
                case "cancelar_venta":         return toolCancelarVenta(args);
                case "modificar_producto":      return toolModificarProducto(args);
                case "eliminar_producto":       return toolEliminarProducto(args);
                case "ajustar_precio":         return toolAjustarPrecio(args);
                case "filtrar_inventario":     return toolFiltrarInventario(args);
                case "cierre_caja":            return toolCierreCaja(args);
                case "iniciar_alta_producto": return toolIniciarAltaProducto(args);
                case "ver_resumen":           return toolVerResumen(args);
                case "abrir_pantalla":        return toolAbrirPantalla(args);
                default:
                    r.put("ok",false);
                    r.put("mensaje","No conozco la herramienta "+name);
                    return r;
            }
        }catch(Exception e){
            try{r.put("ok",false);r.put("mensaje","Error: "+e.getMessage());}catch(Exception ignored){}
            return r;
        }
    }

    /** 📋 Muestra el inventario en el panel del asistente. */
    private org.json.JSONObject toolVerInventario(org.json.JSONObject args) throws Exception{
        String filtro=args==null?"":args.optString("filtro","").trim();
        String f=norm(filtro);
        java.util.ArrayList<Product> visibles=new java.util.ArrayList<>();
        for(Product p:products){
            if(f.isEmpty()||norm(p.name).contains(f)||norm(p.category).contains(f))visibles.add(p);
        }
        StringBuilder sb=new StringBuilder();
        sb.append("📋  INVENTARIO DE PRODUCTOS");
        if(!filtro.isEmpty())sb.append(" · \"").append(filtro).append("\"");
        sb.append("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("Total: ").append(visibles.size()).append(" productos encontrados\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n");
        if(visibles.isEmpty()){
            sb.append("No encontré productos con ese filtro.");
        }else{
            int shown=0;
            for(Product p:visibles){
                if(shown>=50){sb.append("… y ").append(visibles.size()-shown).append(" productos más.\n");break;}
                sb.append("• ").append(p.name).append("\n")
                  .append("   Precio: S/ ").append(money(p.price))
                  .append("  |  Stock: ").append(p.stock).append(" un.  |  ").append(p.category).append("\n\n");
                shown++;
            }
        }
        setLiveResult(sb.toString().trim());

        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);
        r.put("cantidad",visibles.size());
        r.put("mostrado_en_pantalla",true);
        StringBuilder corto=new StringBuilder();
        int c=0;
        for(Product p:visibles){
            if(c>=6)break;
            if(corto.length()>0)corto.append("; ");
            corto.append(p.name).append(" S/").append(money(p.price)).append(" stock ").append(p.stock);
            c++;
        }
        r.put("productos",corto.toString());
        return r;
    }

    /** 🧾 Muestra el historial de ventas en el panel del asistente. */
    private org.json.JSONObject toolVerVentas(org.json.JSONObject args) throws Exception{
        String periodo=args==null?"hoy":args.optString("periodo","hoy").trim().toLowerCase(new Locale("es","PE"));
        boolean semana=periodo.contains("seman");
        java.util.ArrayList<Sale> lista=new java.util.ArrayList<>();
        long lim=System.currentTimeMillis()-(semana?7L*86400000L:86400000L);
        for(Sale s:sales)if(s.when>=lim)lista.add(s);

        double total=0;
        for(Sale s:lista)total+=s.total;

        StringBuilder sb=new StringBuilder();
        sb.append(semana?"📊  VENTAS DE LA SEMANA":"🧾  DETALLE DE VENTAS DE HOY").append("\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("💰 TOTAL VENDIDO: S/ ").append(money(total)).append("\n");
        sb.append("📦 OPERACIONES:   ").append(lista.size()).append(" ventas registradas\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n");

        if(lista.isEmpty()){
            sb.append("Aún no tienes ventas registradas en este periodo.\n\n")
              .append("Puedes registrar una venta diciendo por ejemplo:\n")
              .append(isCafe()?"«Registra venta de 2 cappuccinos a 22 soles».":"«Registra venta de 2 martillos a 50 soles».");
        }else{
            sb.append("Detalle de las operaciones:\n\n");
            int idx=1;
            for(Sale s:lista){
                sb.append(idx++).append(".  ").append(s.time).append("\n")
                  .append("    • ").append(s.name).append("\n")
                  .append("    • Total cobrado: S/ ").append(money(s.total)).append("\n\n");
            }
        }
        setLiveResult(sb.toString().trim());

        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);
        r.put("periodo",semana?"semana":"hoy");
        r.put("cantidad",lista.size());
        r.put("total",money(total));
        r.put("mostrado_en_pantalla",true);
        return r;
    }

    /** 📷 Abre la cámara en el modo que pidió el usuario. */
    private org.json.JSONObject toolAbrirCamara(org.json.JSONObject args) throws Exception{
        String modo=args==null?"producto":args.optString("modo","producto").trim().toLowerCase(new Locale("es","PE"));
        String etiqueta;
        if(modo.contains("cliente")){
            noteFlow="cliente";photoPurpose="nota";etiqueta="lista del cliente";
        }else if(modo.contains("prof")||modo.contains("venta")||modo.contains("apunte")){
            noteFlow="venta";photoPurpose="nota";etiqueta="apuntes de ventas";
        }else{
            photoPurpose="producto";etiqueta="catálogo de producto";
        }
        saveCameraState();
        setLiveResult("📷  Abriendo la cámara para "+etiqueta+"…\n\n"
                +"Cuando tomes la foto, el asistente la leerá.");
        // Cerramos el diálogo de voz para que la cámara quede libre tras enviar respuesta
        root.postDelayed(()->{
            if(liveDialog!=null){try{liveDialog.dismiss();}catch(Exception ignored){}}
            launchCamera();
        },400);

        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);
        r.put("modo",etiqueta);
        r.put("mensaje","La cámara está abierta en modo "+etiqueta+".");
        return r;
    }

    /** 🔍 Busca un producto concreto y responde su precio y stock. */
    private org.json.JSONObject toolBuscarProducto(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        Match m=bestMatch(nombre);
        org.json.JSONObject r=new org.json.JSONObject();
        if(m==null){
            setLiveResult("🔍  Busqué \""+nombre+"\" y no lo encontré en el inventario.");
            r.put("ok",false);
            r.put("mensaje","No tengo \""+nombre+"\" en el inventario.");
            return r;
        }
        String pantalla="🔍  \""+nombre+"\"\n\n• "+m.product.name
                +"  —  S/ "+money(m.product.price)+"  ·  stock "+m.product.stock
                +(m.exact?"":"\n\n(El más parecido que tienes.)");
        setLiveResult(pantalla);
        r.put("ok",true);
        r.put("producto",m.product.name);
        r.put("precio",money(m.product.price));
        r.put("stock",m.product.stock);
        r.put("coincidencia_exacta",m.exact);
        return r;
    }

    /** ➕ Registra un producto nuevo y lo muestra en pantalla. */
    private org.json.JSONObject toolRegistrarProducto(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        double precio=args==null?0:args.optDouble("precio",0);
        int stock=args==null?0:args.optInt("stock",0);
        String cat=args==null?"":args.optString("categoria","").trim();
        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){
            r.put("ok",false);
            r.put("mensaje","Necesito al menos el nombre del producto.");
            return r;
        }
        if(precio<0)precio=0;
        if(stock<0)stock=0;
        if(cat.isEmpty())cat=isCafe()?"Café en Grano":"Herramientas";
        saveManualProduct(nombre,cat,precio,stock,"Registrado por voz con el asistente.");

        setLiveResult("✅  Producto registrado\n\n• "+nombre
                +"\n• Precio: S/ "+money(precio)
                +"\n• Stock: "+stock
                +"\n• Categoría: "+cat);
        r.put("ok",true);
        r.put("mensaje","Registré \""+nombre+"\" con precio "+money(precio)+" soles y stock "+stock+".");
        r.put("producto",nombre);
        r.put("precio",money(precio));
        r.put("stock",stock);
        r.put("categoria",cat);
        return r;
    }

    /** 📦 Añade o incrementa unidades al stock de un producto existente. */
    private org.json.JSONObject toolAgregarStock(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        int cantidad=args==null?1:args.optInt("cantidad",1);
        if(cantidad==0)cantidad=1;
        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){
            r.put("ok",false);
            r.put("mensaje","Necesito el nombre del producto para añadir stock.");
            return r;
        }
        Match m=bestMatch(nombre);
        if(m==null){
            String noEncontrado="⚠️ No encontré \""+nombre+"\" en el inventario para añadir stock.\n\n"
                    +"Puedes decir «Quiero añadir un producto» para registrarlo con su foto.";
            setLiveResult(noEncontrado);
            r.put("ok",false);
            r.put("mensaje","No encontré \""+nombre+"\" en el inventario.");
            return r;
        }
        int stockAnterior=m.product.stock;
        m.product.stock=Math.max(0,m.product.stock+cantidad);
        saveData();
        show(current);

        StringBuilder sb=new StringBuilder();
        sb.append("📦  STOCK ACTUALIZADO\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("• Producto:       ").append(m.product.name).append("\n");
        sb.append("• Añadido:        +").append(cantidad).append(" unidades\n");
        sb.append("• Stock anterior: ").append(stockAnterior).append(" un.\n");
        sb.append("• Stock actual:   ").append(m.product.stock).append(" un.\n");
        sb.append("• Precio:         S/ ").append(money(m.product.price)).append("\n");
        sb.append("• Categoría:      ").append(m.product.category).append("\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        setLiveResult(sb.toString());
        toast("📦 +"+cantidad+" "+m.product.name+" (Stock: "+m.product.stock+")");

        r.put("ok",true);
        r.put("producto",m.product.name);
        r.put("cantidad_agregada",cantidad);
        r.put("stock_anterior",stockAnterior);
        r.put("nuevo_stock",m.product.stock);
        r.put("mensaje","Se añadieron "+cantidad+" unidades a "+m.product.name+". El nuevo stock es de "+m.product.stock+" unidades.");
        return r;
    }

    /** 🧾 Registra una venta: añade el producto a las ventas y descuenta stock. */
    private org.json.JSONObject toolRegistrarVenta(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        int cantidad=args==null?1:args.optInt("cantidad",1);
        if(cantidad<=0)cantidad=1;
        double totalArg=args==null?0:args.optDouble("total",0);
        double precioArg=args==null?0:args.optDouble("precio",0);

        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){
            r.put("ok",false);
            r.put("mensaje","Necesito el nombre del producto para registrar la venta.");
            return r;
        }
        Match m=bestMatch(nombre);
        if(m==null){
            String msg="⚠️ No encontré \""+nombre+"\" en el inventario para registrar la venta.\n\n"
                    +"Puedes decir «Quiero añadir un producto» para registrarlo.";
            setLiveResult(msg);
            r.put("ok",false);
            r.put("mensaje","No encontré \""+nombre+"\" en el inventario.");
            return r;
        }
        Product p=m.product;
        if(p.stock<cantidad){
            String msg="⚠️ Stock insuficiente para \""+p.name+"\".\n\n"
                    +"Stock actual: "+p.stock+" un.  ·  Pedido: "+cantidad+" un.";
            setLiveResult(msg);
            r.put("ok",false);
            r.put("mensaje","Stock insuficiente: solo quedan "+p.stock+" unidades de "+p.name+".");
            return r;
        }

        double unitPrice=precioArg>0?precioArg:p.price;
        double total=round2(totalArg>0?totalArg:unitPrice*cantidad);
        unitPrice=round2(unitPrice);
        // Si el modelo dio un total explícito ("por S/ 60") y no un precio unitario,
        // el unitario se deriva del total para que las líneas cuadren con el cobro.
        if(totalArg>0&&precioArg<=0){
            unitPrice=round2(total/cantidad);
        }
        int stockAnterior=p.stock;
        p.stock=Math.max(0,p.stock-cantidad);
        String time=new SimpleDateFormat("h:mm a",new Locale("es","PE")).format(new Date());
        Sale sale=new Sale(p.name,cantidad,total,time);
        sale.payMethod="Efectivo";
        sale.received=total;
        sale.change=0;
        sale.code=nextBoletaCode();
        sale.addLine(p.name,cantidad,unitPrice);
        sales.add(0,sale);
        saveData();
        show(current);
        emitBoleta(sale);

        StringBuilder sb=new StringBuilder();
        sb.append("🧾  VENTA REGISTRADA\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("• Producto:       ").append(p.name).append("\n");
        sb.append("• Cantidad:       ").append(cantidad).append(" un.\n");
        sb.append("• Precio unitario: S/ ").append(money(unitPrice)).append("\n");
        sb.append("• Total:          S/ ").append(money(total)).append("\n");
        sb.append("• Stock anterior: ").append(stockAnterior).append(" un.\n");
        sb.append("• Stock actual:   ").append(p.stock).append(" un.\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        setLiveResult(sb.toString());
        toast("🧾 Venta registrada: "+cantidad+" "+p.name+" · S/ "+money(total));

        r.put("ok",true);
        r.put("producto",p.name);
        r.put("cantidad",cantidad);
        r.put("total",money(total));
        r.put("stock_anterior",stockAnterior);
        r.put("nuevo_stock",p.stock);
        r.put("mensaje","Registré la venta de "+cantidad+" "+p.name+" por S/ "+money(total)+". Stock restante: "+p.stock+" unidades.");
        return r;
    }

    /** 🗑 Cancela una venta registrada y repone el stock. */
    private org.json.JSONObject toolCancelarVenta(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        org.json.JSONObject r=new org.json.JSONObject();
        if(sales.isEmpty()){
            setLiveResult("ℹ️ No hay ventas registradas para cancelar.");
            r.put("ok",false);
            r.put("mensaje","No hay ventas registradas.");
            return r;
        }
        Sale target=null;
        if(nombre.isEmpty()){
            target=sales.get(0);
        }else{
            for(Sale s:sales){
                if(norm(s.name).contains(norm(nombre))){target=s;break;}
            }
            if(target==null){
                setLiveResult("⚠️ No encontré una venta de \""+nombre+"\" para cancelar.");
                r.put("ok",false);
                r.put("mensaje","No encontré una venta de "+nombre+".");
                return r;
            }
        }

        // Reponer stock de los productos de la venta.
        // Se prefieren las líneas exactas de la boleta; si no hay, se parsea el texto.
        boolean repuesto=false;
        if(!target.lines.isEmpty()){
            for(Sale.Line ln:target.lines){
                if(ln==null||ln.name==null||ln.name.trim().isEmpty()||ln.qty<=0)continue;
                Match m=bestMatch(ln.name);
                if(m!=null){m.product.stock=Math.max(0,m.product.stock+ln.qty);repuesto=true;}
            }
        }else{
            for(String seg:target.name.split(",")){
                String s=seg.trim();
                int q=1;
                java.util.regex.Matcher mq=java.util.regex.Pattern.compile("^\\s*(\\d+)").matcher(s);
                if(mq.find()){try{q=Integer.parseInt(mq.group(1));}catch(Exception ignored){};s=s.replaceFirst("^\\s*\\d+\\s*","").trim();}
                if(s.isEmpty())continue;
                Match m=bestMatch(s);
                if(m!=null){m.product.stock=Math.max(0,m.product.stock+q);repuesto=true;}
            }
        }
        sales.remove(target);
        saveData();
        show(current);

        StringBuilder sb=new StringBuilder();
        sb.append("🗑  VENTA CANCELADA\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("• Venta:   ").append(target.name).append("\n");
        sb.append("• Cantidad: ").append(target.qty).append(" un.\n");
        sb.append("• Total:    S/ ").append(money(target.total)).append("\n");
        sb.append("• Hora:     ").append(target.time).append("\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append(repuesto?"Stock repuesto.":"No se repuso stock (producto no encontrado).");
        setLiveResult(sb.toString());
        toast("🗑 Venta cancelada: "+target.name);

        r.put("ok",true);
        r.put("venta",target.name);
        r.put("cantidad",target.qty);
        r.put("total",money(target.total));
        r.put("mensaje","Cancelé la venta de "+target.name+" y repuse el stock.");
        return r;
    }

    /** ✏️ Modifica un producto del inventario. */
    private org.json.JSONObject toolModificarProducto(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){r.put("ok",false);r.put("mensaje","Necesito el nombre del producto.");return r;}
        Match m=bestMatch(nombre);
        if(m==null){
            setLiveResult("⚠️ No encontré \""+nombre+"\" para modificar.");
            r.put("ok",false);r.put("mensaje","No encontré "+nombre+".");return r;
        }
        Product p=m.product;
        String nn=args==null?"":args.optString("nuevo_nombre","").trim();
        if(!nn.isEmpty())p.name=nn;
        if(args!=null&&args.has("precio")){double pr=args.optDouble("precio",p.price);if(pr>=0)p.price=pr;}
        if(args!=null&&args.has("stock")){int st=args.optInt("stock",p.stock);if(st>=0)p.stock=st;}
        String cat=args==null?"":args.optString("categoria","").trim();
        if(!cat.isEmpty())p.category=cat;
        saveData();show(current);
        StringBuilder sb=new StringBuilder();
        sb.append("✏️  PRODUCTO MODIFICADO\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("• Nombre:  ").append(p.name).append("\n");
        sb.append("• Precio:  S/ ").append(money(p.price)).append("\n");
        sb.append("• Stock:   ").append(p.stock).append("\n");
        sb.append("• Categoría: ").append(p.category).append("\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        setLiveResult(sb.toString());
        toast("✏️ "+p.name+" actualizado");
        r.put("ok",true);r.put("producto",p.name);r.put("precio",money(p.price));r.put("stock",p.stock);r.put("categoria",p.category);
        r.put("mensaje","Modifiqué "+p.name+": S/ "+money(p.price)+", stock "+p.stock+", categoría "+p.category+".");
        return r;
    }

    /** 🗑 Elimina un producto del inventario. */
    private org.json.JSONObject toolEliminarProducto(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){r.put("ok",false);r.put("mensaje","Necesito el nombre del producto.");return r;}
        Match m=bestMatch(nombre);
        if(m==null){
            setLiveResult("⚠️ No encontré \""+nombre+"\" para eliminar.");
            r.put("ok",false);r.put("mensaje","No encontré "+nombre+".");return r;
        }
        String removed=m.product.name;
        products.remove(m.product);
        saveData();show(current);
        setLiveResult("🗑  PRODUCTO ELIMINADO\n\n• "+removed);
        toast("🗑 Eliminado: "+removed);
        r.put("ok",true);r.put("producto",removed);r.put("mensaje","Eliminé "+removed+" del inventario.");
        return r;
    }

    /** 💲 Cambia solo el precio de un producto. */
    private org.json.JSONObject toolAjustarPrecio(org.json.JSONObject args) throws Exception{
        String nombre=args==null?"":args.optString("nombre","").trim();
        double precio=args==null?0:args.optDouble("precio",0);
        org.json.JSONObject r=new org.json.JSONObject();
        if(nombre.isEmpty()){r.put("ok",false);r.put("mensaje","Necesito el nombre del producto.");return r;}
        Match m=bestMatch(nombre);
        if(m==null){
            setLiveResult("⚠️ No encontré \""+nombre+"\".");
            r.put("ok",false);r.put("mensaje","No encontré "+nombre+".");return r;
        }
        if(precio<0)precio=0;
        m.product.price=precio;
        saveData();show(current);
        setLiveResult("💲  PRECIO ACTUALIZADO\n\n• "+m.product.name+"\n• Nuevo precio: S/ "+money(precio));
        toast("💲 "+m.product.name+" ahora S/ "+money(precio));
        r.put("ok",true);r.put("producto",m.product.name);r.put("precio",money(precio));
        r.put("mensaje","El precio de "+m.product.name+" ahora es S/ "+money(precio)+".");
        return r;
    }

    /** 🔍 Filtra inventario por categoría, stock bajo o texto. */
    private org.json.JSONObject toolFiltrarInventario(org.json.JSONObject args) throws Exception{
        String cat=args==null?"":args.optString("categoria","").trim();
        boolean stockBajo=args!=null&&args.optBoolean("stock_bajo",false);
        String txt=args==null?"":args.optString("texto","").trim();
        java.util.ArrayList<Product> vis=new java.util.ArrayList<>();
        for(Product p:products){
            boolean ok=true;
            if(!cat.isEmpty()&&!norm(p.category).contains(norm(cat)))ok=false;
            if(stockBajo&&(p.stock>3))ok=false;
            if(!txt.isEmpty()&&!(norm(p.name).contains(norm(txt))||norm(p.category).contains(norm(txt))))ok=false;
            if(ok)vis.add(p);
        }
        StringBuilder sb=new StringBuilder();
        sb.append("📋  INVENTARIO FILTRADO");
        if(!cat.isEmpty())sb.append(" · ").append(cat);
        if(stockBajo)sb.append(" · stock bajo");
        if(!txt.isEmpty())sb.append(" · \"").append(txt).append("\"");
        sb.append("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("Total: ").append(vis.size()).append(" productos\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n");
        if(vis.isEmpty())sb.append("No encontré productos con ese filtro.");
        else{
            int shown=0;
            for(Product p:vis){
                if(shown>=50){sb.append("… y ").append(vis.size()-shown).append(" más.\n");break;}
                sb.append("• ").append(p.name).append("\n   Precio: S/ ").append(money(p.price))
                  .append("  |  Stock: ").append(p.stock).append(" un.  |  ").append(p.category).append("\n\n");
                shown++;
            }
        }
        setLiveResult(sb.toString().trim());
        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);r.put("cantidad",vis.size());r.put("mostrado_en_pantalla",true);
        return r;
    }

    /** 💰 Cierre/resumen de caja. */
    private org.json.JSONObject toolCierreCaja(org.json.JSONObject args) throws Exception{
        double hoy=salesDayTotal(new Date());
        int nHoy=salesDayCount(new Date());
        double semana=salesWeekTotal();
        int stockTotal=0;for(Product p:products)stockTotal+=p.stock;
        StringBuilder sb=new StringBuilder();
        sb.append("💰  CIERRE DE CAJA\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        sb.append("Ventas hoy:   ").append(nHoy).append("  ·  S/ ").append(money(hoy)).append("\n");
        sb.append("Ventas semana: S/ ").append(money(semana)).append("\n");
        sb.append("Productos:     ").append(products.size()).append("\n");
        sb.append("Stock total:   ").append(stockTotal).append(" un.\n");
        sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        setLiveResult(sb.toString());
        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);r.put("ventas_hoy",nHoy);r.put("total_hoy",money(hoy));
        r.put("total_semana",money(semana));r.put("productos",products.size());r.put("stock_total",stockTotal);
        r.put("mensaje","Hoy: "+nHoy+" ventas por S/ "+money(hoy)+". Semana: S/ "+money(semana)+".");
        return r;
    }

    /** 📸 Inicia el proceso interactivo de nuevo producto con foto (cámara, galería o preguntar). */
    private org.json.JSONObject toolIniciarAltaProducto(org.json.JSONObject args) throws Exception{
        String metodo=args==null?"preguntar":args.optString("metodo","preguntar").trim().toLowerCase(new Locale("es","PE"));
        org.json.JSONObject r=new org.json.JSONObject();

        if(metodo.contains("cam")||metodo.contains("foto")){
            setLiveResult("📸  Abriendo la cámara para tomar foto del nuevo producto…\n\nAl capturarla, la IA analizará el producto y armará su ficha de catálogo.");
            r.put("ok",true);
            r.put("metodo","camara");
            r.put("mensaje","Cámara abierta para tomar la foto del producto.");
            root.postDelayed(()->iniciarCapturaProducto("camara"),450);
            return r;
        }else if(metodo.contains("gal")||metodo.contains("imagen")||metodo.contains("archivo")){
            setLiveResult("🖼  Abriendo la galería para seleccionar la foto del nuevo producto…\n\nAl seleccionarla, la IA analizará el producto y armará su ficha de catálogo.");
            r.put("ok",true);
            r.put("metodo","galeria");
            r.put("mensaje","Galería abierta para elegir la foto del producto.");
            root.postDelayed(()->iniciarCapturaProducto("galeria"),450);
            return r;
        }else{
            // Modo interactivo: muestra opciones con botones en pantalla y le pide al modelo preguntar por voz
            StringBuilder sb=new StringBuilder();
            sb.append("📸  NUEVO PRODUCTO CON IA\n");
            sb.append("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
            sb.append("Para registrar un producto nuevo, necesitamos su foto.\n\n");
            sb.append("👉 Elige una opción en pantalla o dímelo por voz:\n");
            sb.append("   • \"Tomar foto con la cámara\"\n");
            sb.append("   • \"Elegir foto de la galería\"\n");
            setLiveResult(sb.toString().trim());

            showLiveProductActionOptions();

            r.put("ok",true);
            r.put("metodo","preguntar");
            r.put("mensaje","Opciones interactivas mostradas en pantalla. Pregúntale a Don José en voz alta si prefiere tomar una foto con la cámara o si ya tiene una foto en su galería.");
            return r;
        }
    }

    /** Muestra los botones táctiles interactivos en el asistente en vivo. */
    private void showLiveProductActionOptions(){
        if(liveActionContainer==null)return;
        liveActionContainer.removeAllViews();
        liveActionContainer.setVisibility(View.VISIBLE);

        LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(14),dp(12),dp(14),dp(12));
        box.setBackground(Glass.glassCard(this,PAPER,18,0.98f));

        TextView promptTitle=label("¿Cómo deseas ingresar la foto?",15,CORP_BLUE,true);
        promptTitle.setGravity(Gravity.CENTER);
        box.addView(promptTitle,params(-1,-2,0,0,0,dp(10)));

        LinearLayout btnRow=new LinearLayout(this);
        btnRow.setOrientation(LinearLayout.HORIZONTAL);

        TextView btnCam=label("📷  Tomar foto",15,Color.WHITE,true);
        btnCam.setGravity(Gravity.CENTER);
        btnCam.setPadding(dp(12),dp(12),dp(12),dp(12));
        btnCam.setBackground(Glass.corpBlueButton(this,16));
        btnCam.setOnClickListener(v->{
            Glass.pressBounce(v);
            iniciarCapturaProducto("camara");
        });
        btnRow.addView(btnCam,new LinearLayout.LayoutParams(0,-2,1f));

        View spacer=new View(this);
        btnRow.addView(spacer,new LinearLayout.LayoutParams(dp(10),-1));

        TextView btnGal=label("🖼  De galería",15,INK,true);
        btnGal.setGravity(Gravity.CENTER);
        btnGal.setPadding(dp(12),dp(12),dp(12),dp(12));
        btnGal.setBackground(Glass.goldButton(this,16));
        btnGal.setOnClickListener(v->{
            Glass.pressBounce(v);
            iniciarCapturaProducto("galeria");
        });
        btnRow.addView(btnGal,new LinearLayout.LayoutParams(0,-2,1f));

        box.addView(btnRow,params(-1,-2,0,0,0,0));
        liveActionContainer.addView(box,params(-1,-2,0,0,0,dp(6)));
        Glass.animateIn(box,0);
    }

    /** Abre la cámara o la galería para capturar la foto del producto y procesarla con IA. */
    private void iniciarCapturaProducto(String metodo){
        photoPurpose="producto";
        saveCameraState();
        if(liveDialog!=null){try{liveDialog.dismiss();}catch(Exception ignored){}}
        if("galeria".equalsIgnoreCase(metodo)){
            galleryLauncher.launch("image/*");
        }else{
            launchCamera();
        }
    }

    /** 📊 Muestra el resumen del negocio. */
    private org.json.JSONObject toolVerResumen(org.json.JSONObject args) throws Exception{
        double hoy=salesDayTotal(new Date());
        int nHoy=salesDayCount(new Date());
        double semana=salesWeekTotal();
        int stockTotal=0;
        for(Product p:products)stockTotal+=p.stock;
        String txt="📊  RESUMEN EJECUTIVO DEL NEGOCIO\n"
                +"━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                +"• Ventas de hoy:    S/ "+money(hoy)+" ("+nHoy+" operaciones)\n"
                +"• Ventas semana:    S/ "+money(semana)+"\n"
                +"• Total productos:  "+products.size()+" en catálogo\n"
                +"• Unidades stock:   "+stockTotal+" unidades disponibles\n"
                +"━━━━━━━━━━━━━━━━━━━━━━━━━━━━";
        setLiveResult(txt);
        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);
        r.put("ventas_hoy",money(hoy));
        r.put("operaciones_hoy",nHoy);
        r.put("ventas_semana",money(semana));
        r.put("productos",products.size());
        r.put("stock_total",stockTotal);
        return r;
    }

    /** 🧭 Abre una sección concreta de la app. */
    private org.json.JSONObject toolAbrirPantalla(org.json.JSONObject args) throws Exception{
        String sec=args==null?"":args.optString("seccion","").trim().toLowerCase(new Locale("es","PE"));
        String destino;
        if(sec.contains("invent")||sec.contains("producto"))destino="Inventario";
        else if(sec.contains("venta")||sec.contains("registro"))destino="Ventas";
        else if(sec.contains("mas")||sec.contains("más")||sec.contains("ajuste")||sec.contains("debug"))destino="Más";
        else destino="Inicio";
        show(destino);
        setLiveResult("🧭  Abrí la pantalla de "+destino+".");
        org.json.JSONObject r=new org.json.JSONObject();
        r.put("ok",true);
        r.put("pantalla",destino);
        r.put("mensaje","Abrí la pantalla de "+destino+".");
        return r;
    }

    private void stopLiveConversation(){
        try{if(liveClient!=null){liveClient.close();liveClient=null;}}catch(Exception ignored){}
        livePaused=false;
        liveOrb=null;liveStatus=null;liveUserText=null;liveModelText=null;liveModelScroll=null;liveResultBox=null;
        livePauseBtn=null;liveResumeBtn=null;
        if(liveActionContainer!=null){liveActionContainer.removeAllViews();liveActionContainer=null;}
    }

    /** Ficha técnica de la configuración que usa el modo Live. */
    private void showLiveInfo(){
        VoiceOption v=VoiceOption.byId(selectedVoiceId());
        String info=
                "Modelo real:  " + GeminiConfig.LIVE_MODEL + "\n"
                + "Endpoint:\n" + GeminiConfig.LIVE_WS_URL + "\n\n"
                + "Voz elegida:  " + v.id + "  (" + v.style + ", " + (v.gender.equals("F")?"femenina":"masculina") + ")\n"
                + "Se envía en setup.generationConfig.speechConfig.\n"
                + "  voiceConfig.prebuiltVoiceConfig.voiceName\n\n"
                + "Modalidad de respuesta:  AUDIO\n"
                + "Idioma de síntesis:  es-US\n"
                + "Micrófono:  PCM 16 bits · " + GeminiLiveClient.SEND_SAMPLE_RATE + " Hz · mono\n"
                + "Reproducción:  PCM 16 bits · " + GeminiLiveClient.RECEIVE_SAMPLE_RATE + " Hz · mono\n"
                + "Transcripciones:  entrada + salida activadas\n"
                + "Voces oficiales disponibles:  " + VoiceOption.all().size();

        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(18),dp(22),dp(18));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));
        TextView tv=label(info,15,INK,false);
        tv.setTypeface(android.graphics.Typeface.MONOSPACE);
        tv.setTextIsSelectable(true);
        panel.addView(tv);
        TextView list=label("Voces oficiales: "+voiceNamesSummary(),15,MUTED,false);
        panel.addView(list,params(-1,-2,0,dp(12),0,0));

        android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
                .setView(panel).setPositiveButton("Cerrar",null).create();
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.78));
        }
    }

    private String voiceNamesSummary(){
        StringBuilder sb=new StringBuilder();
        int i=0;
        for(VoiceOption o:VoiceOption.all()){
            if(i>0)sb.append(", ");
            sb.append(o.id);
            i++;
        }
        return sb.toString();
    }

    /* ---------- Selector de voz (Live) ---------- */

    /** Preferencias para guardar la voz elegida. */
    private android.content.SharedPreferences prefs(){return getSharedPreferences(currentRubroPrefKey(),MODE_PRIVATE);}
    private String selectedVoiceId(){return prefs().getString("voiceId",VoiceOption.DEFAULT_ID);}

    /**
     * Selector de voz: lista las 30 voces OFICIALES prediseñadas de Gemini.
     * La elegida se envía literalmente en el setup de la Live API.
     */
    private void openVoicePicker(){
        final java.util.List<VoiceOption> voices=VoiceOption.all();
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(20),dp(18),dp(20),dp(18));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));

        TextView head=label("🗣  Voz del asistente",22,INK,true);
        panel.addView(head);
        panel.addView(label("30 voces oficiales de Gemini Live. La elegida se envía al modelo "
                +"gemini-3.8-live. Toca ▶ para oír una muestra.",15,MUTED,false),params(-1,-2,0,dp(4),0,dp(14)));

        String current=selectedVoiceId();

        ScrollView sc=new ScrollView(this);
        LinearLayout list=new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        for(int i=0;i<voices.size();i++){
            final VoiceOption vo=voices.get(i);
            LinearLayout row=new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(dp(14),dp(14),dp(14),dp(14));
            boolean isSel=vo.id.equals(current);
            row.setBackground(isSel?Glass.glassGold(this,18):Glass.glassCard(this,Color.WHITE,18,0.96f));
            TextView play=label("▶",17,CORP_BLUE,true);
            play.setGravity(Gravity.CENTER);
            play.setBackground(Glass.circleWithBorder(this,BLUE_SOFT,CORP_BLUE,16));
            row.addView(play,new LinearLayout.LayoutParams(dp(44),dp(44)));
            LinearLayout copy=new LinearLayout(this);
            copy.setOrientation(LinearLayout.VERTICAL);
            copy.setPadding(dp(14),0,0,0);
            copy.addView(label(vo.emoji+"  "+vo.id,18,INK,true));
            copy.addView(label(vo.style+(vo.id.equals(current)?"   ·  EN USO":""),15,isSel?GOLD_DEEP:MUTED,isSel),params(-1,-2,0,dp(3),0,0));
            row.addView(copy,new LinearLayout.LayoutParams(0,-2,1));
            final TextView check=label(isSel?"●":"○",20,isSel?CORP_BLUE:LINE,true);
            row.addView(check);
            LinearLayout.LayoutParams rp=params(-1,-2,0,0,0,dp(9));
            list.addView(row,rp);
            Glass.animateInStaggered(row,i);
            play.setOnClickListener(v->{Glass.pressBounce(play);speakPreview(vo);});
            row.setOnClickListener(v->{
                prefs().edit().putString("voiceId",vo.id).apply();
                AiLog.add("Voz","OK","Voz seleccionada: "+vo.id+" ("+vo.style+")");
                check.setText("●");check.setTextColor(CORP_BLUE);
                row.setBackground(Glass.glassGold(this,18));
                for(int k=0;k<list.getChildCount();k++){
                    if(k==list.indexOfChild(row))continue;
                    LinearLayout other=(LinearLayout)list.getChildAt(k);
                    if(other.getChildCount()<3)continue;
                    TextView c=(TextView)other.getChildAt(other.getChildCount()-1);
                    c.setText("○");c.setTextColor(LINE);
                    other.setBackground(Glass.glassCard(this,Color.WHITE,18,0.96f));
                }
                toast("Voz: "+vo.id+" · "+vo.style);
            });
        }
        sc.addView(list);
        panel.addView(sc,new LinearLayout.LayoutParams(-1,0,1));

        android.app.AlertDialog d=new android.app.AlertDialog.Builder(this).setView(panel)
                .setPositiveButton("Listo",null).create();
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.93),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.82));
        }
    }

    /**
     * Muestra una aproximación de la voz con el TTS del sistema.
     * Aclara que la voz real la pone Gemini en la sesión Live.
     */
    private void speakPreview(VoiceOption vo){
        try{
            if(tts==null){
                tts=new android.speech.tts.TextToSpeech(this,status->{
                    if(status==android.speech.tts.TextToSpeech.SUCCESS&&tts!=null)
                        tts.setLanguage(new Locale("es","US"));
                });
            }
            tts.setOnUtteranceProgressListener(null);
            // Aproximación local: el modelo real aplica el timbre exacto.
            float pitch=1.0f, rate=1.0f;
            switch(vo.id){
                case "Zephyr":        pitch=1.35f; rate=1.05f; break;
                case "Puck":          pitch=1.12f; rate=1.15f; break;
                case "Charon":        pitch=0.70f; rate=0.92f; break;
                case "Kore":          pitch=1.00f; rate=1.00f; break;
                case "Fenrir":        pitch=0.62f; rate=1.06f; break;
                case "Leda":          pitch=1.42f; rate=0.96f; break;
                case "Orus":          pitch=0.74f; rate=0.90f; break;
                case "Aoede":         pitch=1.20f; rate=0.98f; break;
                case "Callirrhoe":    pitch=1.18f; rate=0.88f; break;
                case "Autonoe":       pitch=1.30f; rate=1.00f; break;
                case "Enceladus":     pitch=0.78f; rate=0.94f; break;
                case "Iapetus":       pitch=0.90f; rate=1.02f; break;
                case "Umbriel":       pitch=0.82f; rate=0.95f; break;
                case "Algieba":       pitch=0.86f; rate=0.97f; break;
                case "Despina":       pitch=1.22f; rate=0.96f; break;
                case "Erinome":       pitch=1.25f; rate=1.02f; break;
                case "Algenib":       pitch=0.68f; rate=0.93f; break;
                case "Rasalgethi":    pitch=0.80f; rate=1.08f; break;
                case "Laomedeia":     pitch=1.28f; rate=1.06f; break;
                case "Achernar":      pitch=1.32f; rate=0.94f; break;
                case "Alnilam":       pitch=0.72f; rate=0.95f; break;
                case "Schedar":       pitch=0.95f; rate=1.00f; break;
                case "Gacrux":        pitch=1.05f; rate=0.90f; break;
                case "Pulcherrima":   pitch=1.15f; rate=1.12f; break;
                case "Achird":        pitch=1.00f; rate=1.05f; break;
                case "Zubenelgenubi": pitch=0.88f; rate=1.10f; break;
                case "Vindemiatrix":  pitch=1.26f; rate=0.92f; break;
                case "Sadachbia":     pitch=0.84f; rate=1.12f; break;
                case "Sadaltager":    pitch=0.76f; rate=1.00f; break;
                case "Sulafat":       pitch=1.16f; rate=0.96f; break;
            }
            tts.setPitch(pitch);
            tts.setSpeechRate(rate);
            tts.speak("Hola, soy la voz "+vo.id+". Así sueno.",
                    android.speech.tts.TextToSpeech.QUEUE_FLUSH,null,"voz");
        }catch(Exception e){toast("Este teléfono no puede reproducir la muestra.");}
    }

    /** Muestra el estado de las claves y prueba explícitamente la de pago. */
    private void debugKeys(){
        String free=GeminiConfig.FREE_API_KEY, paid=GeminiConfig.PAID_API_KEY;
        String info="Clave GRATIS: "+mask(free)+"\nClave PAGO:   "+mask(paid)
                +"\n\nLa gratis se usa para texto/OCR/dictado.\nSi falla, se reintenta con la de PAGO.\n"
                +"\n¿Probar ahora la clave de PAGO con un texto?";
        new android.app.AlertDialog.Builder(this)
                .setTitle("🔑 Claves de Gemini")
                .setMessage(info)
                .setPositiveButton("Probar PAGO",(d,w)->{
                    AiLog.add("Prueba PAGO","INFO","Enviando con la clave de pago…");
                    UIUtils.showLoading(this,"Probando la clave de pago…");
                    GeminiClient.generateTextWithKey("Responde en una frase: ¿funciona la clave de pago?",GeminiConfig.PAID_API_KEY,new GeminiClient.Callback(){
                        @Override public void onSuccess(String text){runOnUiThread(()->{
                            UIUtils.hideLoading(MainActivity.this);
                            AiLog.add("Prueba PAGO","OK",text);
                            toast("✅ La clave de pago funciona: "+text);
                        });}
                        @Override public void onError(String message){runOnUiThread(()->{
                            UIUtils.hideLoading(MainActivity.this);
                            AiLog.add("Prueba PAGO","ERROR",message);
                            toast("❌ Error con la clave de pago: "+message);
                        });}
                    });
                })
                .setNegativeButton("Cerrar",null)
                .show();
    }

    /** Enmascara una clave para mostrarla sin exponerla entera. */
    private String mask(String k){
        if(k==null||k.isEmpty())return "(vacía)";
        if(k.length()<=12)return k;
        return k.substring(0,8)+"…"+k.substring(k.length()-4);
    }

    /** Fila de acción dentro del módulo de debug con estética Azul Corporativo y Dorado. */
    private void debugAction(String emoji,String title,String desc,Runnable onClick){
        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(16),dp(16),dp(16),dp(16));
        card.setBackground(Glass.glassCard(this,Color.WHITE,22,0.96f));
        card.setElevation(dp(4));

        TextView ic=label(emoji,24,INK,true);
        ic.setGravity(Gravity.CENTER);
        ic.setBackground(Glass.circleWithBorder(this,GOLD_SOFT,GOLD,16));
        card.addView(ic,new LinearLayout.LayoutParams(dp(52),dp(52)));

        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(14),0,dp(8),0);
        copy.addView(label(title,18,INK,true));
        copy.addView(label(desc,15,MUTED,false),params(-1,-2,0,dp(4),0,0));
        card.addView(copy,new LinearLayout.LayoutParams(0,-2,1));

        card.addView(label("›",28,CORP_BLUE,true));
        card.setOnClickListener(v->{Glass.pressBounce(card);onClick.run();});
        body.addView(card,params(-1,-2,0,0,0,dp(12)));
        Glass.animateInStaggered(card,body.getChildCount());
    }

    /** Fila con interruptor, para los ajustes que se prenden y apagan. */
    private void debugSwitch(String emoji,String title,String desc,boolean activo,
                             android.widget.CompoundButton.OnCheckedChangeListener alCambiar){
        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(16),dp(16),dp(16),dp(16));
        card.setBackground(Glass.glassCard(this,Color.WHITE,22,0.96f));
        card.setElevation(dp(4));

        TextView ic=label(emoji,24,INK,true);
        ic.setGravity(Gravity.CENTER);
        ic.setBackground(Glass.circleWithBorder(this,GOLD_SOFT,GOLD,16));
        card.addView(ic,new LinearLayout.LayoutParams(dp(52),dp(52)));

        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(14),0,dp(12),0);
        copy.addView(label(title,18,INK,true));
        copy.addView(label(desc,15,MUTED,false),params(-1,-2,0,dp(4),0,0));
        card.addView(copy,new LinearLayout.LayoutParams(0,-2,1));

        androidx.appcompat.widget.SwitchCompat interruptor=new androidx.appcompat.widget.SwitchCompat(this);
        interruptor.setChecked(activo);
        interruptor.setOnCheckedChangeListener(alCambiar);
        card.addView(interruptor,new LinearLayout.LayoutParams(-2,-2));

        body.addView(card,params(-1,-2,0,0,0,dp(12)));
        Glass.animateInStaggered(card,body.getChildCount());
    }

    /** Prueba de texto: envía una frase fija al modelo y muestra la respuesta. */
    private void debugText(){
        String prompt="Responde en una sola frase corta: ¿estás funcionando?";
        AiLog.add("Prueba TEXTO","INFO","Enviando: "+prompt);
        UIUtils.showLoading(this,"Probando el modelo de texto…");
        GeminiClient.generateText(prompt,new GeminiClient.Callback(){
            @Override public void onSuccess(String text){runOnUiThread(()->{
                UIUtils.hideLoading(MainActivity.this);
                AiLog.add("Prueba TEXTO","OK",text);
                new android.app.AlertDialog.Builder(MainActivity.this)
                        .setTitle("✅ El modelo responde")
                        .setMessage(text)
                        .setPositiveButton("Cerrar",null).show();
            });}
            @Override public void onError(String message){runOnUiThread(()->{
                UIUtils.hideLoading(MainActivity.this);
                AiLog.add("Prueba TEXTO","ERROR",message);
                toast("Falló: "+message);
            });}
        });
    }

    /** Prueba de salida estructurada (JSON garantizado). */
    private void debugJson(){
        String prompt="Devuelve un JSON con los campos: ok (booleano true) y mensaje (texto corto).";
        AiLog.add("Prueba JSON","INFO","Enviando: "+prompt);
        UIUtils.showLoading(this,"Probando salida JSON…");
        GeminiClient.generateStructured(prompt,null,new GeminiClient.Callback(){
            @Override public void onSuccess(String text){runOnUiThread(()->{
                UIUtils.hideLoading(MainActivity.this);
                AiLog.add("Prueba JSON","OK",text);
                new android.app.AlertDialog.Builder(MainActivity.this)
                        .setTitle("✅ JSON recibido")
                        .setMessage(text)
                        .setPositiveButton("Cerrar",null).show();
            });}
            @Override public void onError(String message){runOnUiThread(()->{
                UIUtils.hideLoading(MainActivity.this);
                AiLog.add("Prueba JSON","ERROR",message);
                toast("Falló: "+message);
            });}
        });
    }

    /** Chat rápido: envía lo que escriba el usuario y muestra la respuesta. */
    private void quickAiChat(){
        final EditText input=new EditText(this);
        input.setHint("Escribe tu pregunta para la IA…");
        input.setTextSize(15);
        input.setPadding(dp(14),dp(12),dp(14),dp(12));
        new android.app.AlertDialog.Builder(this)
                .setTitle("⌨️ Chat con la IA")
                .setView(input)
                .setPositiveButton("Enviar",(d,w)->{
                    String q=input.getText().toString().trim();
                    if(q.isEmpty()){toast("Escribe algo");return;}
                    AiLog.add("Chat IA","INFO","Tú: "+q);
                    UIUtils.showLoading(this,"Pensando…");
                    GeminiClient.generateText(q,new GeminiClient.Callback(){
                        @Override public void onSuccess(String text){runOnUiThread(()->{
                            UIUtils.hideLoading(MainActivity.this);
                            AiLog.add("Chat IA","OK",text);
                            new android.app.AlertDialog.Builder(MainActivity.this)
                                    .setTitle("🤖 Respuesta")
                                    .setMessage(text)
                                    .setPositiveButton("Cerrar",null).show();
                        });}
                        @Override public void onError(String message){runOnUiThread(()->{
                            UIUtils.hideLoading(MainActivity.this);
                            AiLog.add("Chat IA","ERROR",message);
                            toast("Falló: "+message);
                        });}
                    });
                })
                .setNegativeButton("Cancelar",null)
                .show();
    }
    private MaterialButton materialActionButton(String text,int iconRes,boolean primary){
        MaterialButton button=new MaterialButton(this);
        button.setText(text);
        button.setTextSize(13);
        button.setAllCaps(false);
        button.setMaxLines(1);
        button.setMinHeight(dp(52));
        button.setInsetTop(0);
        button.setInsetBottom(0);
        button.setCornerRadius(dp(12));
        button.setIconResource(iconRes);
        button.setIconSize(dp(16));
        button.setIconPadding(dp(6));
        button.setIconGravity(MaterialButton.ICON_GRAVITY_TEXT_START);
        // Padding contenido: con el padding por defecto de Material el texto
        // se partia en dos lineas y el borde inferior se recortaba.
        button.setPaddingRelative(dp(12),0,dp(12),0);
        button.setBackgroundTintList(ColorStateList.valueOf(primary?GOLD_BRIGHT:Color.WHITE));
        button.setTextColor(primary?ON_ACCENT:INK);
        button.setIconTint(ColorStateList.valueOf(primary?ON_ACCENT:INK));
        button.setStrokeWidth(dp(1));
        button.setStrokeColor(ColorStateList.valueOf(LINE));
        button.setRippleColor(ColorStateList.valueOf(Glass.withAlpha(INK,0.12f)));
        // Sin sombra: el relieve se comia el filo negro inferior del borde.
        button.setElevation(0);
        return button;
    }

    private void title(String a,String b){
        View t1=label(a,26,INK,true);
        body.addView(t1,params(-1,-2,0,dp(4),0,dp(3)));
        View t2=label(b,15,MUTED,false);
        body.addView(t2,params(-1,-2,0,0,0,dp(8)));
        Glass.animateIn(t1,0);
        Glass.animateIn(t2,35);
        hazardDivider(body);
    }
    /** Franja de precaucion CAT bajo los titulos de las pantallas dinamicas. */
    private void hazardDivider(LinearLayout host){
        View bar=new View(this);
        bar.setBackgroundResource(R.drawable.bg_hazard_divider);
        host.addView(bar,params(-1,dp(8),0,dp(2),0,dp(10)));
        Glass.animateInStaggered(bar,1);
    }
    private void section(String text,String action){sectionTo(body,text,action);}
    /** Título de sección; {@code host} es el contenedor destino. */
    private void sectionTo(LinearLayout host,String text,String action){
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.addView(label(text,18,INK,true),new LinearLayout.LayoutParams(0,-2,1));
        if(action!=null){
            TextView btn=label(action,14,CORP_BLUE,true);
            row.addView(btn);
            btn.setOnClickListener(v->show("Inventario"));
        }
        host.addView(row,params(-1,-2,0,dp(16),0,dp(8)));
    }
    private void add(Product p){
        if(p.stock<=0){toast("Ya no queda stock");return;}
        int count=cart.containsKey(p.id)?cart.get(p.id):0;
        if(count>=p.stock){toast("No queda más stock de este producto");return;}
        cart.put(p.id,count+1);
        updateCart();
        if(cartPanel!=null)Glass.animateTextPop(cartPanel);
        toast(p.name+" agregado");
    }
    private void openCartDialog(){
        if(cart.isEmpty()){toast("El carrito está vacío");return;}
        final android.app.AlertDialog[] dialogHolder=new android.app.AlertDialog[1];
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(22));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));

        LinearLayout headerRow=new LinearLayout(this);
        headerRow.setGravity(Gravity.CENTER_VERTICAL);
        TextView titleTv=label("🛒 Venta actual",22,INK,true);
        headerRow.addView(titleTv,new LinearLayout.LayoutParams(0,-2,1));

        TextView emptyBtn=label("🗑 Vaciar",15,Color.rgb(185,40,40),true);
        emptyBtn.setPadding(dp(12),dp(8),dp(12),dp(8));
        emptyBtn.setBackground(round(Color.rgb(254,232,232),dp(12)));
        headerRow.addView(emptyBtn);
        panel.addView(headerRow,params(-1,-2,0,0,0,dp(6)));

        TextView subtitleTv=label("Revisa productos o ajusta cantidades.",16,MUTED,false);
        panel.addView(subtitleTv,params(-1,-2,0,0,0,dp(14)));

        ScrollView sv=new ScrollView(this);
        final LinearLayout itemsList=new LinearLayout(this);
        itemsList.setOrientation(LinearLayout.VERTICAL);
        sv.addView(itemsList,new FrameLayout.LayoutParams(-1,-2));
        panel.addView(sv,params(-1,dp(280),0,0,0,dp(12)));

        LinearLayout totalRow=new LinearLayout(this);
        totalRow.setGravity(Gravity.CENTER_VERTICAL);
        totalRow.setPadding(dp(16),dp(14),dp(16),dp(14));
        totalRow.setBackground(Glass.glassGold(this,16));
        TextView totalLabel=label("Total a cobrar:",17,INK,true);
        final TextView totalVal=label(cartTotal(),22,CORP_BLUE,true);
        totalVal.setGravity(Gravity.END);
        totalRow.addView(totalLabel,new LinearLayout.LayoutParams(0,-2,1));
        totalRow.addView(totalVal);
        panel.addView(totalRow,params(-1,-2,0,0,0,dp(16)));

        LinearLayout actionsRow=new LinearLayout(this);
        actionsRow.setOrientation(LinearLayout.HORIZONTAL);

        Button closeBtn=new Button(this);
        closeBtn.setText("+ Agregar más");
        closeBtn.setTextColor(INK);
        closeBtn.setTextSize(16);
        closeBtn.setTypeface(null,Typeface.BOLD);
        closeBtn.setAllCaps(false);
        closeBtn.setBackground(Glass.glassCard(this,Color.WHITE,16,1f));

        final Button payBtn=new Button(this);
        payBtn.setText("Cobrar →");
        payBtn.setTextColor(INK);
        payBtn.setTextSize(16);
        payBtn.setTypeface(null,Typeface.BOLD);
        payBtn.setAllCaps(false);
        payBtn.setBackground(Glass.goldButton(this,16));

        actionsRow.addView(closeBtn,new LinearLayout.LayoutParams(0,dp(54),1));
        LinearLayout.LayoutParams payLp=new LinearLayout.LayoutParams(0,dp(54),1.15f);
        payLp.leftMargin=dp(10);
        actionsRow.addView(payBtn,payLp);
        panel.addView(actionsRow,params(-1,-2,0,0,0,0));

        final Runnable refreshContent=new Runnable(){
            @Override public void run(){
                if(cart.isEmpty()){
                    if(dialogHolder[0]!=null)dialogHolder[0].dismiss();
                    updateCart();
                    return;
                }
                itemsList.removeAllViews();
                for(Map.Entry<Integer,Integer> entry:new HashMap<>(cart).entrySet()){
                    final int prodId=entry.getKey();
                    final int currentQty=entry.getValue();
                    Product prod=null;
                    for(Product p:products){if(p.id==prodId){prod=p;break;}}
                    if(prod==null)continue;
                    final Product p=prod;

                    double unitPrice=cartPrice.containsKey(prodId)?cartPrice.get(prodId):p.price;
                    double subtotal=unitPrice*currentQty;

                    LinearLayout card=new LinearLayout(MainActivity.this);
                    card.setOrientation(LinearLayout.VERTICAL);
                    card.setPadding(dp(14),dp(12),dp(14),dp(12));
                    card.setBackground(Glass.glassCard(MainActivity.this,WHITE,16,1f));
                    card.setElevation(dp(2));

                    LinearLayout topRow=new LinearLayout(MainActivity.this);
                    topRow.setGravity(Gravity.CENTER_VERTICAL);

                    LinearLayout infoCol=new LinearLayout(MainActivity.this);
                    infoCol.setOrientation(LinearLayout.VERTICAL);
                    infoCol.addView(label(p.name,18,INK,true));
                    TextView priceTv=label("S/ "+money(unitPrice)+" c/u  ·  Subtotal: S/ "+money(subtotal),15,MUTED,false);
                    infoCol.addView(priceTv,params(-1,-2,0,dp(3),0,0));
                    topRow.addView(infoCol,new LinearLayout.LayoutParams(0,-2,1));

                    TextView delBtn=label("🗑",18,Color.rgb(185,40,40),true);
                    delBtn.setGravity(Gravity.CENTER);
                    delBtn.setPadding(dp(10),dp(8),dp(10),dp(8));
                    delBtn.setBackground(round(Color.rgb(254,236,236),dp(10)));
                    delBtn.setOnClickListener(v->{
                        cart.remove(prodId);
                        cartPrice.remove(prodId);
                        updateCart();
                        toast(p.name+" eliminado");
                        this.run();
                    });
                    topRow.addView(delBtn);
                    card.addView(topRow);

                    LinearLayout bottomRow=new LinearLayout(MainActivity.this);
                    bottomRow.setGravity(Gravity.CENTER_VERTICAL);
                    bottomRow.setPadding(0,dp(10),0,0);

                    TextView stockHint=label("Stock disponible: "+p.stock,15,p.stock<=3?GOLD_DEEP:MUTED,true);
                    bottomRow.addView(stockHint,new LinearLayout.LayoutParams(0,-2,1));

                    LinearLayout stepper=new LinearLayout(MainActivity.this);
                    stepper.setGravity(Gravity.CENTER_VERTICAL);

                    TextView minusBtn=label("−",20,INK,true);
                    minusBtn.setGravity(Gravity.CENTER);
                    minusBtn.setBackground(Glass.roundedBadge(MainActivity.this,BLUE_SOFT,LINE,10));
                    stepper.addView(minusBtn,new LinearLayout.LayoutParams(dp(40),dp(40)));
                    minusBtn.setOnClickListener(v->{
                        Glass.pressBounce(minusBtn);
                        if(currentQty>1){
                            cart.put(prodId,currentQty-1);
                        }else{
                            cart.remove(prodId);
                            cartPrice.remove(prodId);
                            toast(p.name+" eliminado");
                        }
                        updateCart();
                        this.run();
                    });

                    TextView qtyTv=label(""+currentQty,18,INK,true);
                    qtyTv.setGravity(Gravity.CENTER);
                    stepper.addView(qtyTv,new LinearLayout.LayoutParams(dp(42),-2));

                    TextView plusBtn=label("+",20,INK,true);
                    plusBtn.setGravity(Gravity.CENTER);
                    plusBtn.setBackground(Glass.goldButton(MainActivity.this,10));
                    stepper.addView(plusBtn,new LinearLayout.LayoutParams(dp(40),dp(40)));
                    plusBtn.setOnClickListener(v->{
                        Glass.pressBounce(plusBtn);
                        if(currentQty<p.stock){
                            cart.put(prodId,currentQty+1);
                            updateCart();
                            this.run();
                        }else{
                            toast("Máximo stock alcanzado ("+p.stock+")");
                        }
                    });

                    bottomRow.addView(stepper);
                    card.addView(bottomRow);

                    itemsList.addView(card,params(-1,-2,0,0,0,dp(10)));
                }
                totalVal.setText(cartTotal());
                payBtn.setText("Cobrar →");
            }
        };

        emptyBtn.setOnClickListener(v->{
            new android.app.AlertDialog.Builder(this)
                    .setTitle("¿Vaciar lista de venta?")
                    .setMessage("Se quitarán todos los productos que agregaste a la venta actual.")
                    .setPositiveButton("Sí, vaciar",(d,w)->{
                        cart.clear();
                        cartPrice.clear();
                        updateCart();
                        if(dialogHolder[0]!=null)dialogHolder[0].dismiss();
                        toast("Lista vaciada");
                    })
                    .setNegativeButton("Cancelar",null)
                    .show();
        });

        closeBtn.setOnClickListener(v->{
            if(dialogHolder[0]!=null)dialogHolder[0].dismiss();
        });

        payBtn.setOnClickListener(v->{
            if(dialogHolder[0]!=null)dialogHolder[0].dismiss();
            checkout();
        });

        refreshContent.run();

        android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .create();
        dialogHolder[0]=d;
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),-2);
        }
    }

    private void updateCart(){
        refreshHomeKpis();
        if(cartPanel==null)return;
        cartPanel.removeAllViews();
        int qty=0;double total=0;
        for(Map.Entry<Integer,Integer> e:cart.entrySet()){
            qty+=e.getValue();
            double unit=cartPrice.containsKey(e.getKey())?cartPrice.get(e.getKey()):0;
            boolean hasUnit=unit>0;
            for(Product p:products)if(p.id==e.getKey())total+=hasUnit?unit*e.getValue():p.price*e.getValue();
        }
        cartPanel.setVisibility(qty==0?View.GONE:View.VISIBLE);
        if(qty==0)return;

        LinearLayout info=new LinearLayout(this);
        info.setOrientation(LinearLayout.VERTICAL);
        info.setGravity(Gravity.CENTER_VERTICAL);
        TextView q=label(qty+" producto"+(qty==1?"":"s")+" · S/ "+money(total),15,WHITE,true);
        TextView hint=label("Toca para revisar",12,PLATE_ACCENT,false);
        info.addView(q);
        info.addView(hint);
        cartPanel.addView(info,new LinearLayout.LayoutParams(0,-2,1));

        MaterialButton viewListBtn=new MaterialButton(this);
        viewListBtn.setText("Lista");
        viewListBtn.setTextSize(13);
        viewListBtn.setAllCaps(false);
        viewListBtn.setTextColor(ON_ACCENT);
        viewListBtn.setBackgroundTintList(ColorStateList.valueOf(GOLD_BRIGHT));
        viewListBtn.setCornerRadius(dp(12));
        viewListBtn.setStrokeWidth(dp(1));
        viewListBtn.setStrokeColor(ColorStateList.valueOf(LINE));
        viewListBtn.setInsetTop(0);
        viewListBtn.setInsetBottom(0);
        viewListBtn.setMinHeight(dp(44));
        cartPanel.addView(viewListBtn,params(-2,dp(44),0,0,dp(8),0));

        MaterialButton charge=new MaterialButton(this);
        charge.setText("Cobrar");
        charge.setTextColor(ON_ACCENT);
        charge.setTextSize(14);
        charge.setAllCaps(false);
        charge.setBackgroundTintList(ColorStateList.valueOf(GOLD_BRIGHT));
        charge.setCornerRadius(dp(12));
        charge.setStrokeWidth(dp(1));
        charge.setStrokeColor(ColorStateList.valueOf(LINE));
        charge.setInsetTop(0);
        charge.setInsetBottom(0);
        charge.setMinHeight(dp(48));
        cartPanel.addView(charge,new LinearLayout.LayoutParams(-2,dp(48)));

        info.setOnClickListener(v->openCartDialog());
        viewListBtn.setOnClickListener(v->openCartDialog());
        charge.setOnClickListener(v->checkout());
        cartPanel.setOnClickListener(v->openCartDialog());
    }
    /** Punto de entrada del cobro: abre el diálogo de pago. */
    private void checkout(){
        if(cart.isEmpty()){toast("El carrito está vacío");return;}
        openCobroDialog();
    }

    /** Datos de empresa que aparecen en la boleta (configurables). */
    private String storeRuc(){return prefs().getString("ruc","");}
    private String storePhone(){return prefs().getString("phone","");}
    private String storeAddress(){return prefs().getString("address","Chiclayo");}

    /** Siguiente número correlativo de boleta. */
    private String nextBoletaCode(){
        int seq=prefs().getInt("boletaSeq",0)+1;
        prefs().edit().putInt("boletaSeq",seq).apply();
        return "B001-"+String.format(Locale.US,"%06d",seq);
    }

    /** Abre el diálogo de cobro con el total del carrito. */
    private void openCobroDialog(){
        final double total=cartTotalValue();
        int qty=0;
        for(Map.Entry<Integer,Integer> e:cart.entrySet())qty+=e.getValue();
        final int qtyFinal=qty;
        CobroDialog.show(this,storeName(),total,qtyFinal,(method,received,change)->registerSale(method,received,change,total,qtyFinal));
    }

    /** Registra la venta cobrada: descuenta stock, guarda y emite la boleta. */
    private void registerSale(String method,double received,double change,double total,int qty){
        ArrayList<String> names=new ArrayList<>();
        ArrayList<Sale.Line> lines=new ArrayList<>();
        for(Map.Entry<Integer,Integer> e:cart.entrySet()){
            int pid=e.getKey();
            int q=e.getValue();
            for(Product p:products){
                if(p.id!=pid)continue;
                double unit=cartPrice.containsKey(pid)?cartPrice.get(pid):0;
                double finalUnit=round2(unit>0?unit:p.price);
                p.stock=Math.max(0,p.stock-q);
                names.add(q+" "+p.name.toLowerCase(Locale.ROOT)+(unit>0?" por S/ "+money(finalUnit*q):""));
                lines.add(new Sale.Line(p.name,q,finalUnit));
            }
        }
        String time=new SimpleDateFormat("h:mm a",new Locale("es","PE")).format(new Date());
        Sale sale=new Sale(android.text.TextUtils.join(", ",names),qty,total,time);
        sale.payMethod=method;
        sale.received=received;
        sale.change=change;
        sale.code=nextBoletaCode();
        for(Sale.Line l:lines)sale.addLine(l.name,l.qty,l.unit);
        sales.add(0,sale);
        cart.clear();
        cartPrice.clear();
        saveData();
        updateCart();
        show(current);
        toast("¡Venta anotada! "+sale.code+" · S/ "+money(total));
        emitBoleta(sale);
    }

    /** Genera el PDF de la boleta y ofrece abrirlo o compartirlo. */
    private void emitBoleta(final Sale sale){
        UIUtils.showLoading(this,"Generando boleta…");
        new Thread(()->{
            BoletaPdf.build(sale,storeName(),storeAddress(),storeRuc(),storePhone(),new BoletaPdf.Done(){
                @Override public void onOk(final java.io.File file){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        new android.app.AlertDialog.Builder(MainActivity.this)
                                .setTitle("🧾 Boleta "+sale.code)
                                .setMessage("Venta registrada por S/ "+money(sale.total)+"\nMétodo: "+sale.payMethod
                                        +("\nEfectivo".equals(sale.payMethod)?("\nRecibido: S/ "+money(sale.received)+"  ·  Vuelto: S/ "+money(sale.change)):""))
                                .setPositiveButton("Abrir PDF",(d,w)->openPdfFile(file,"Abrir boleta en PDF"))
                                .setNeutralButton("Compartir",(d,w)->sharePdfChooser(file,"Boleta "+sale.code,
                                        "Boleta de venta "+sale.code+" · "+storeName()))
                                .setNegativeButton("Cerrar",null)
                                .show();
                    });
                }
                @Override public void onError(final String message){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        toast("No pude crear el PDF. "+message);
                    });
                }
            });
        }).start();
    }
    private void saveData(){try{org.json.JSONArray stock=new org.json.JSONArray(),sold=new org.json.JSONArray(),prods=new org.json.JSONArray();for(Product p:products){org.json.JSONObject o=new org.json.JSONObject();o.put("id",p.id);o.put("stock",p.stock);stock.put(o);org.json.JSONObject q=new org.json.JSONObject();q.put("id",p.id);q.put("name",p.name);q.put("cat",p.category);q.put("price",p.price);q.put("stock",p.stock);q.put("desc",p.desc==null?"":p.desc);if(p.photoPath!=null)q.put("photo",p.photoPath);if(p.catalogPath!=null)q.put("catimg",p.catalogPath);prods.put(q);}for(Sale s:sales){org.json.JSONObject o=new org.json.JSONObject();o.put("name",s.name);o.put("qty",s.qty);o.put("total",s.total);o.put("time",s.time);o.put("when",s.when);o.put("pay",s.payMethod);o.put("rec",s.received);o.put("chg",s.change);o.put("code",s.code);org.json.JSONArray ln=new org.json.JSONArray();for(Sale.Line l:s.lines){org.json.JSONObject lo=new org.json.JSONObject();lo.put("n",l.name);lo.put("q",l.qty);lo.put("u",l.unit);ln.put(lo);}o.put("lines",ln);sold.put(o);}prefs().edit().putString("stock",stock.toString()).putString("sales",sold.toString()).putString("products",prods.toString()).apply();}catch(Exception ignored){}}
    /* ---------- "Registrar hablando": dos caminos ---------- */
    // 1) Dictado por voz  → el teléfono transcribe y la IA arma los datos.
    // 2) Hablar con el modelo (Live) → conversación de audio en tiempo real.
    private void openVoice(){
        if(!SpeechRecognizer.isRecognitionAvailable(this)){
            toast("Este teléfono no tiene reconocimiento de voz");
        }
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(24),dp(16),dp(24),dp(24));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,28,0.99f));

        TextView handle=label("━━━━",15,LINE,true);
        handle.setGravity(Gravity.CENTER);
        panel.addView(handle,params(-1,-2,0,0,0,dp(8)));

        panel.addView(label("Registrar hablando",25,INK,true),params(-1,-2,0,0,0,dp(6)));
        TextView hint=label("Elige cómo quieres registrar tu operación.",16,MUTED,false);
        panel.addView(hint,params(-1,-2,0,0,0,dp(18)));

        // --- Opción 1: dictado por voz (Dorado Champagne + Azul Corporativo) ---
        panel.addView(voiceOptionCard("🎙","Dictado por voz",
                "Dices los datos y la IA los ordena en los campos. Puedes pausar sin perder nada.",
                GOLD_SOFT,CORP_BLUE,true),params(-1,-2,0,0,0,dp(14)));

        // --- Opción 2: conversación en vivo con el modelo (Azul Corporativo Suave) ---
        panel.addView(voiceOptionCard("🎧","Hablar con el modelo",
                "Conversación de ida y vuelta en tiempo real, como una llamada. Puedes interrumpirlo.",
                BLUE_SOFT,ROYAL_BLUE,false),params(-1,-2,0,0,0,dp(14)));

        TextView cancel=label("Ahora no",17,MUTED,true);
        cancel.setGravity(Gravity.CENTER);
        cancel.setBackground(Glass.glassCard(this,PAPER,16,1f));
        panel.addView(cancel,new LinearLayout.LayoutParams(-1,dp(52)));

        voiceDialog=new android.app.AlertDialog.Builder(this).setView(panel).create();
        cancel.setOnClickListener(v->voiceDialog.dismiss());
        voiceDialog.setOnDismissListener(d->stopListening());
        voiceDialog.show();
        if(voiceDialog.getWindow()!=null){
            voiceDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            voiceDialog.getWindow().setLayout(getResources().getDisplayMetrics().widthPixels,-2);
        }
        Glass.dialogEnter(panel);
    }

    /** Tarjeta pulsable para cada opción del menú "Registrar hablando". */
    private LinearLayout voiceOptionCard(String emoji,String title,String detail,
                                         int bg,int accent,boolean dictation){
        LinearLayout card=new LinearLayout(this);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(16),dp(16),dp(16),dp(16));
        card.setBackground(dictation?Glass.glassGold(this,22):Glass.glassBlue(this,22));
        card.setElevation(dp(4));
        card.setClipToOutline(true);

        TextView ic=label(emoji,26,dictation?GOLD_BRIGHT:WHITE,true);
        ic.setGravity(Gravity.CENTER);
        ic.setBackground(Glass.circleWithBorder(this,accent,PLATE_ACCENT,28));
        card.addView(ic,new LinearLayout.LayoutParams(dp(56),dp(56)));

        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(14),0,dp(8),0);
        copy.addView(label(title,19,INK,true));
        copy.addView(label(detail,15,MUTED,false),params(-1,-2,0,dp(4),0,0));
        card.addView(copy,new LinearLayout.LayoutParams(0,-2,1));

        card.addView(label("›",30,dictation?GOLD_DEEP:CORP_BLUE,true));

        card.setOnClickListener(v->{
            Glass.pressBounce(card);
            if(voiceDialog!=null)voiceDialog.dismiss();
            if(dictation)openSoldByVoice();       // flujo clásico: vender dictando
            else openLiveConversation();          // conversación con gemini-3.8-live
        });
        return card;
    }

    /** Flujo clásico: dictas la venta y se llena el carrito. */
    private void openSoldByVoice(){
        openDictationDialog(
                "🎙  Cuéntame tu venta",
                "Habla como siempre. Puedes hacer pausas: el dictado sigue hasta que toques Pausar.",
                isCafe()?"Ej.: «Vendí dos cappuccinos y un croissant»":"Ej.: «Vendí dos martillos y un taladro»",
                texto->{
                    java.util.ArrayList<String> found=matchProducts(texto);
                    if(found.isEmpty()){
                        new android.app.AlertDialog.Builder(this)
                                .setTitle("🤔  No reconocí productos")
                                .setMessage("Dijiste:\n«"+texto+"»\n\n"
                                        +"No encontré esos productos en tu inventario. "
                                        +"Revisa la lista o vuelve a intentarlo con el nombre exacto.")
                                .setPositiveButton("Revisar inventario",(d,w)->show("Inventario"))
                                .setNegativeButton("Cerrar",null)
                                .show();
                        return;
                    }
                    String resumen=android.text.TextUtils.join(", ",found);
                    AiLog.add("Dictado","OK","Venta por voz: "+resumen);
                    new android.app.AlertDialog.Builder(this)
                            .setTitle("✅  Anoté tu venta")
                            .setMessage("Productos:\n• "+android.text.TextUtils.join("\n• ",found)
                                    +"\n\nTotal: "+cartTotal())
                            .setPositiveButton("Cobrar ahora",(d,w)->{
                                checkout();show("Ventas");
                            })
                            .setNeutralButton("Seguir vendiendo",(d,w)->openSoldByVoice())
                            .setNegativeButton("Cerrar",null)
                            .show();
                });
    }


    private ArrayList<String> matchProducts(String raw){String text=raw.toLowerCase(new Locale("es","PE"));double forcedTotal=parseSpokenTotal(text);boolean byKilo=text.matches(".*\\b(kilo|kilos|kilogramo|medio kilo|medios? kilos?)\\b.*");int quantity=parseSpokenQty(text,byKilo?1:10);ArrayList<String> found=new ArrayList<>();for(Product p:products){String key=p.name.toLowerCase(Locale.ROOT);String first=key.split(" ")[0];if(text.contains(key)||text.contains(first)&&first.length()>4){int added=0;for(int i=0;i<quantity&&p.stock>(cart.containsKey(p.id)?cart.get(p.id):0);i++){add(p);added++;}if(added>0){if(forcedTotal>0)cartPrice.put(p.id,forcedTotal/added);found.add(added+" "+p.name.toLowerCase(Locale.ROOT)+(forcedTotal>0?" por S/ "+money(forcedTotal):""));}}}return found;}
    private int parseSpokenQty(String text,int cap){String[] words={"diez","nueve","ocho","siete","seis","cinco","cuatro","tres","dos","una","uno","un"};int[] values={10,9,8,7,6,5,4,3,2,1,1,1};for(int i=0;i<words.length;i++)if(text.matches(".*\\b"+words[i]+"\\b.*"))return values[i];java.util.regex.Matcher m=java.util.regex.Pattern.compile("\\b(\\d+)\\b").matcher(text);if(m.find())try{return Math.max(1,Math.min(cap,Integer.parseInt(m.group(1))));}catch(Exception ignored){}return 1;}
    private double parseSpokenTotal(String text){java.util.regex.Matcher m=java.util.regex.Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*(sol|soles|s\\/\\s*\\.?|luca|lucas)").matcher(text);double best=0;while(m.find()){try{double v=Double.parseDouble(m.group(1).replace(",","."));if(v>best)best=v;}catch(Exception ignored){}}if(best>0)return best;String[] words={"diez","nueve","ocho","siete","seis","cinco","cuatro","tres","dos","una","uno","un"};int[] values={10,9,8,7,6,5,4,3,2,1,1,1};for(int i=0;i<words.length;i++){if(text.matches(".*\\b"+words[i]+"\\b\\s*(sol|soles|s\\/\\s*\\.?|luca|lucas)\\b.*"))return values[i];}if(text.matches(".*\\bun\\s+sol\\b.*"))return 1;return 0;}
    private String cartTotal(){return "S/ "+money(cartTotalValue());}
    /**
     * Total del carrito. Usa exactamente la misma regla que {@code registerSale}:
     * precio de voz si hay override, si no el de catálogo, y cada línea se redondea
     * a céntimos ANTES de multiplicar por la cantidad, para que la suma de las
     * líneas sea siempre igual al total cobrado.
     */
    private double cartTotalValue(){double total=0;for(Map.Entry<Integer,Integer> e:cart.entrySet()){double unit=cartPrice.containsKey(e.getKey())?cartPrice.get(e.getKey()):0;boolean hasUnit=unit>0;for(Product p:products)if(p.id==e.getKey())total+=round2(hasUnit?unit:p.price)*e.getValue();}return round2(total);}
    /** Redondea a céntimos para que el total mostrado, el cobrado y el vuelto no difieran en un centavo. */
    private double round2(double n){return Math.round(n*100.0)/100.0;}
    private void stopListening(){if(pulse!=null){pulse.cancel();pulse=null;}if(recognizer!=null){try{recognizer.cancel();recognizer.destroy();}catch(Exception ignored){}recognizer=null;}if(voiceOrb!=null){voiceOrb.setScaleX(1f);voiceOrb.setScaleY(1f);}}
    private TextView label(String text,int size,int color,boolean bold){
        TextView v=new TextView(this);
        v.setText(text);
        v.setTextSize(Math.max(size,15));
        v.setTextColor(color);
        v.setFontFeatureSettings("kern");
        v.setTypeface(Typeface.create("sans-serif",bold?Typeface.BOLD:Typeface.NORMAL));
        return v;
    }
    private GradientDrawable round(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(radius);return d;}
    private LinearLayout.LayoutParams params(int w,int h,int l,int t,int r,int b){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(w,h);p.setMargins(l,t,r,b);return p;}
    private int dp(float n){return (int)(n*getResources().getDisplayMetrics().density+.5f);}private String money(double n){return String.format(Locale.US,"%.2f",n);}private void toast(String m){Toast.makeText(this,m,Toast.LENGTH_SHORT).show();}
    /** ¿Tenemos permiso de micrófono? */
    private boolean hasMicPermission(){
        return ContextCompat.checkSelfPermission(this,Manifest.permission.RECORD_AUDIO)
                ==PackageManager.PERMISSION_GRANTED;
    }

    /** Pide el permiso de micrófono (requestCode 43 = modo Live). */
    private void requestMicPermission(){
        ActivityCompat.requestPermissions(this,new String[]{Manifest.permission.RECORD_AUDIO},43);
    }

    @Override public void onRequestPermissionsResult(int requestCode,String[] permissions,int[] grantResults){super.onRequestPermissionsResult(requestCode,permissions,grantResults);if(grantResults.length==0||grantResults[0]!=PackageManager.PERMISSION_GRANTED){if(requestCode==42)toast("Sin permiso de cámara no puedo tomar la foto");if(requestCode==41||requestCode==43)toast("Sin permiso de micrófono no puedo escucharte");return;}if(requestCode==42)launchCamera();else if(requestCode==43)openLiveConversation();else if(requestCode==41)toast("✅ Micrófono listo. Toca otra vez el botón para dictar.");}
    /* ---------- Leer notas escritas a mano con Gemini (clave GRATIS) ---------- */

    private void saveCameraState(){
        try{
            getSharedPreferences("camera_state",MODE_PRIVATE).edit()
                    .putString("photo_path",pendingPhotoPath)
                    .putString("photo_uri",pendingPhotoUri!=null?pendingPhotoUri.toString():"")
                    .putString("photo_purpose",photoPurpose)
                    .putString("note_flow",noteFlow)
                    .apply();
        }catch(Exception ignored){}
    }

    private void restoreCameraState(){
        try{
            android.content.SharedPreferences sp=getSharedPreferences("camera_state",MODE_PRIVATE);
            if(pendingPhotoPath==null||pendingPhotoPath.isEmpty()){
                pendingPhotoPath=sp.getString("photo_path",null);
            }
            if(pendingPhotoUri==null){
                String u=sp.getString("photo_uri",null);
                if(u!=null&&!u.isEmpty())pendingPhotoUri=Uri.parse(u);
            }
            String p=sp.getString("photo_purpose",null);
            if(p!=null&&!p.isEmpty())photoPurpose=p;
            String f=sp.getString("note_flow",null);
            if(f!=null&&!f.isEmpty())noteFlow=f;
        }catch(Exception ignored){}
    }

    private Bitmap loadSafeBitmap(Uri uri){
        try{
            BitmapFactory.Options boundsOpts=new BitmapFactory.Options();
            boundsOpts.inJustDecodeBounds=true;
            InputStream is1=getContentResolver().openInputStream(uri);
            if(is1==null)return null;
            BitmapFactory.decodeStream(is1,null,boundsOpts);
            is1.close();
            if(boundsOpts.outWidth<=0||boundsOpts.outHeight<=0)return null;

            int maxDim=Math.max(boundsOpts.outWidth,boundsOpts.outHeight);
            int sampleSize=1;
            while(maxDim/sampleSize>2048){sampleSize*=2;}

            BitmapFactory.Options opts=new BitmapFactory.Options();
            opts.inSampleSize=sampleSize;
            opts.inPreferredConfig=Bitmap.Config.ARGB_8888;
            InputStream is2=getContentResolver().openInputStream(uri);
            if(is2==null)return null;
            Bitmap bmp=BitmapFactory.decodeStream(is2,null,opts);
            is2.close();
            if(bmp==null)return null;

            try{
                InputStream is3=getContentResolver().openInputStream(uri);
                if(is3!=null){
                    android.media.ExifInterface exif=new android.media.ExifInterface(is3);
                    int orientation=exif.getAttributeInt(
                            android.media.ExifInterface.TAG_ORIENTATION,
                            android.media.ExifInterface.ORIENTATION_NORMAL);
                    is3.close();
                    int rotation=0;
                    if(orientation==android.media.ExifInterface.ORIENTATION_ROTATE_90)rotation=90;
                    else if(orientation==android.media.ExifInterface.ORIENTATION_ROTATE_180)rotation=180;
                    else if(orientation==android.media.ExifInterface.ORIENTATION_ROTATE_270)rotation=270;

                    if(rotation!=0){
                        Matrix matrix=new Matrix();
                        matrix.postRotate(rotation);
                        Bitmap rotated=Bitmap.createBitmap(bmp,0,0,bmp.getWidth(),bmp.getHeight(),matrix,true);
                        if(rotated!=bmp){
                            bmp.recycle();
                            bmp=rotated;
                        }
                    }
                }
            }catch(Throwable ignored){}
            return bmp;
        }catch(Throwable t){
            android.util.Log.e("MainActivity","Error decoding image safely",t);
            return null;
        }
    }

    private void registerNoteReaders(){
        cameraLauncher=registerForActivityResult(new ActivityResultContracts.StartActivityForResult(),result->{
            restoreCameraState();
            File f=pendingPhotoPath!=null?new File(pendingPhotoPath):null;
            boolean hasData=f!=null&&f.exists()&&f.length()>0;
            if(result.getResultCode()==RESULT_OK||hasData){
                if("manual_product".equals(photoPurpose)){
                    Bitmap bmp=null;
                    if(pendingPhotoUri!=null)bmp=loadSafeBitmap(pendingPhotoUri);
                    else if(f!=null&&hasData)bmp=loadSafeBitmap(Uri.fromFile(f));
                    if(bmp!=null){
                        handleManualProductPhoto(bmp);
                    }else{
                        toast("No se pudo obtener la foto");
                    }
                    return;
                }
                if(pendingPhotoUri!=null){
                    handleNoteUri(pendingPhotoUri);
                }else if(f!=null&&hasData){
                    handleNoteUri(Uri.fromFile(f));
                }else{
                    toast("No se pudo obtener la foto de la cámara");
                }
            }else{
                toast("No se tomó ninguna foto");
            }
        });
        galleryLauncher=registerForActivityResult(new ActivityResultContracts.GetContent(),uri->{
            if(uri!=null){
                restoreCameraState();
                if("manual_product".equals(photoPurpose)){
                    Bitmap bmp=loadSafeBitmap(uri);
                    if(bmp!=null){
                        handleManualProductPhoto(bmp);
                    }else{
                        toast("No se pudo abrir la imagen");
                    }
                    return;
                }
                handleNoteUri(uri);
            }
        });
    }

    private void handleManualProductPhoto(Bitmap bmp){
        currentManualProductBitmap=bmp;
        if(currentManualProductImageView!=null){
            currentManualProductImageView.setImageBitmap(bmp);
            currentManualProductImageView.setVisibility(View.VISIBLE);
        }
        toast("📸 Foto seleccionada para el producto");
    }

    private void openNoteReader(){
        final String[] opts={"📷  Tomar foto de la nota","🖼  Elegir de la galería"};
        new android.app.AlertDialog.Builder(this)
                .setTitle("Leer nota escrita a mano")
                .setItems(opts,(d,w)->{if(w==0)launchCamera();else galleryLauncher.launch("image/*");}).show();
    }

    private void launchCamera(){
        if(ContextCompat.checkSelfPermission(this,Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED){
            ActivityCompat.requestPermissions(this,new String[]{Manifest.permission.CAMERA},42);
            toast("Permite la cámara para tomar la foto");
            return;
        }
        try{
            File dir=new File(getCacheDir(),"notas");
            if(!dir.exists())dir.mkdirs();
            File photo=new File(dir,"nota_"+System.currentTimeMillis()+".jpg");
            if(!photo.exists())photo.createNewFile();
            pendingPhotoPath=photo.getAbsolutePath();
            pendingPhotoUri=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",photo);
            saveCameraState();

            Intent intent=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            intent.putExtra(MediaStore.EXTRA_OUTPUT,pendingPhotoUri);
            intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.setClipData(ClipData.newRawUri("",pendingPhotoUri));
            List<ResolveInfo> resInfoList=getPackageManager().queryIntentActivities(intent,PackageManager.MATCH_DEFAULT_ONLY);
            for(ResolveInfo resolveInfo:resInfoList){
                grantUriPermission(resolveInfo.activityInfo.packageName,pendingPhotoUri,
                        Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            cameraLauncher.launch(intent);
        }catch(Exception e){
            toast("No pude abrir la cámara: "+e.getMessage());
        }
    }

    private void handleNoteUri(android.net.Uri uri){
        restoreCameraState();
        Bitmap bmp=loadSafeBitmap(uri);
        if(bmp==null){toast("No pude abrir la imagen");return;}
        if("producto".equals(photoPurpose)){handleCatalogPhoto(bmp);return;}
        readHandwrittenNote(bmp);
    }
    private void readHandwrittenNote(Bitmap bmp){
        noteOverlay=new LoadingOverlay(this);
        noteOverlay.show("Foto recibida. Preparando…");
        noteOverlay.update("La IA está mirando la imagen…");
        if(voiceTranscript!=null)voiceTranscript.setText("Analizando la imagen…");

        // 1) Primero CLASIFICAMOS la imagen. Sin esto, el modelo se veía obligado
        //    a "leer una nota" y terminaba inventando productos de una captura
        //    de Yape o de cualquier foto que no fuera una proforma.
        String inventario=inventoryListForPrompt();
        String catalogo=inventoryNamesCsv();
        String rubroNota=isCafe()?"una comanda o apunte de ventas de cafetería":"una proforma o apunte de ventas de la ferretería";
        String tipo=noteFlow.equals("cliente")
                ? "una lista de compras escrita por un cliente"
                : rubroNota;
        String rubroTienda=isCafe()?"una cafetería y venta de café en Perú":"una ferretería en Perú";
        String prodDesc=isCafe()?"productos de café, bebidas, cafeteras o pastelería":"productos de ferretería";
        String prompt="Analiza esta imagen para "+rubroTienda+". "
                +"Responde SOLO con JSON, sin texto extra, con esta forma exacta:\n"
                +"{\"es_nota\":true|false,"
                +"\"tipo_detectado\":\"proforma|comanda|lista_cliente|boleta|yape|otro\","
                +"\"confianza\":0.0-1.0,"
                +"\"motivo\":\"por qué sí o por qué no\","
                +"\"texto_visible\":\"el texto que logras leer en la imagen\","
                +"\"lineas\":[{\"cantidad\":1,\"producto\":\"nombre tal como aparece\"}]}\n\n"
                +"REGLAS IMPORTANTES:\n"
                +"- es_nota = true SOLO si la imagen es realmente "+tipo+", "
                +"con "+prodDesc+" escritos (a mano o impresos).\n"
                +"- Si es un comprobante de pago (Yape, Plin, transferencia), un ticket, "
                +"una boleta, una factura, una captura de pantalla, un meme, un paisaje, "
                +"un rostro o cualquier cosa sin "+prodDesc+", entonces "
                +"es_nota = false y lineas = []. NO inventes productos.\n"
                +"- En lineas pon SOLO lo que aparece escrito en la imagen, sin agregar nada. "
                +"Si no hay productos, deja el arreglo vacío.\n"
                +"- Si un producto de la imagen no está en el inventario, escríbelo igual "
                +"tal como aparece: nosotros lo comparamos después.\n"
                +"- texto_visible: transcribe todo el texto que alcances a leer.\n\n"
                +"Productos que SÍ existen hoy en el inventario (referencia, no obligación): "
                +catalogo+".";
        GeminiClient.analyzeNoteStructured(bmp,prompt,new GeminiClient.Callback(){
            @Override public void onSuccess(String json){runOnUiThread(()->{
                AiLog.add("OCR","OK","Análisis: "+json.replace("\n"," "));
                if(noteOverlay!=null){noteOverlay.update("Listo. Revisando resultados…");noteOverlay.dismiss();}
                handleNoteAnalysis(json);
            });}
            @Override public void onError(final String message){runOnUiThread(()->{
                // Si el modelo no soporta JSON estructurado, caemos al modo antiguo.
                AiLog.add("OCR","FALLBACK","Sin estructura ("+message+"). Lectura directa.");
                if(noteOverlay!=null){noteOverlay.update("Reintentando sin clasificar…");}
                readHandwrittenNoteLegacy(bmp,inventario);
            });}
        });
    }

    /** Lista del inventario en formato "nombre (stock)" para el prompt. */
    private String inventoryListForPrompt(){
        if(products.isEmpty())return "(inventario vacío)";
        StringBuilder sb=new StringBuilder();
        for(Product p:products){
            if(sb.length()>420)break;
            if(sb.length()>0)sb.append(", ");
            sb.append(p.name).append(" (stock ").append(p.stock).append(")");
        }
        return sb.toString();
    }

    /** Solo nombres, separados por coma (referencia corta para el modelo). */
    private String inventoryNamesCsv(){
        if(products.isEmpty())return "ninguno";
        StringBuilder sb=new StringBuilder();
        for(Product p:products){
            if(sb.length()>300)break;
            if(sb.length()>0)sb.append(", ");
            sb.append(p.name);
        }
        return sb.toString();
    }

    /** Decide qué hacer con el JSON de análisis de la imagen. */
    private void handleNoteAnalysis(String json){
        String motivo="",tipo="otro",visible="";
        boolean esNota=false;
        org.json.JSONArray lineas=null;
        try{
            String s=json.trim();
            int a=s.indexOf("{"),b=s.lastIndexOf("}");
            if(a>=0&&b>a){
                org.json.JSONObject o=new org.json.JSONObject(s.substring(a,b+1));
                esNota=o.optBoolean("es_nota",false);
                tipo=o.optString("tipo_detectado","otro");
                motivo=o.optString("motivo","");
                visible=o.optString("texto_visible","");
                lineas=o.optJSONArray("lineas");
            }
        }catch(Exception e){
            AiLog.add("OCR","WARN","JSON de análisis ilegible: "+e.getMessage());
        }

        // ---- Caso 1: la imagen NO es una nota/lista del rubro ----
        if(!esNota||lineas==null||lineas.length()==0){
            showNotANoteDialog(tipo,motivo,visible);
            return;
        }

        // ---- Caso 2: sí es una nota. Extraemos productos y los cruzamos. ----
        java.util.ArrayList<String> pedidos=new java.util.ArrayList<>();
        for(int i=0;i<lineas.length();i++){
            org.json.JSONObject l=lineas.optJSONObject(i);
            if(l==null)continue;
            String nombre=l.optString("producto","").trim();
            if(nombre.isEmpty())continue;
            int qty=Math.max(1,l.optInt("cantidad",1));
            pedidos.add(qty+"|"+nombre);
        }
        if(pedidos.isEmpty()){showNotANoteDialog(tipo,motivo,visible);return;}

        if(noteFlow.equals("cliente"))reportClientList(pedidos,visible);
        else reportProforma(pedidos,visible);
    }

    /** Avisa que la imagen no es lo que se esperaba y muestra lo poco que se leyó. */
    private void showNotANoteDialog(String tipo,String motivo,String visible){
        String prodNombre=isCafe()?"cafetería o venta de café":"ferretería";
        String nombreTipo;
        switch(tipo==null?"":tipo){
            case "yape": case "plin": nombreTipo="un comprobante de pago (Yape/Plin)";break;
            case "boleta": nombreTipo="una boleta o factura";break;
            case "comanda": case "proforma": nombreTipo=isCafe()?"una comanda, pero no pude leer productos claros":"una proforma, pero no pude leer productos claros";break;
            case "lista_cliente": nombreTipo="una lista, pero no tiene productos de "+prodNombre;break;
            default: nombreTipo="una imagen sin productos de "+prodNombre;break;
        }
        StringBuilder sb=new StringBuilder();
        sb.append("Esta imagen parece ").append(nombreTipo).append(".\n\n");
        sb.append("Para leerla necesito una foto de ").append(
                noteFlow.equals("cliente")
                        ? "la lista de compras del cliente escrita a mano."
                        : (isCafe() ? "tus comandas o pedidos (escritos a mano)." : "tus apuntes de ventas (una proforma escrita a mano)."));
        if(motivo!=null&&!motivo.trim().isEmpty())sb.append("\n\nQué vi: ").append(motivo.trim());
        if(visible!=null&&!visible.trim().isEmpty()){
            String v=visible.trim();
            if(v.length()>220)v=v.substring(0,220)+"…";
            sb.append("\n\nTexto que alcancé a leer: ").append(v);
        }else{
            sb.append("\n\nNo encontré ningún producto de ").append(prodNombre).append(" en la imagen.");
        }
        AiLog.add("OCR","RECHAZO","tipo="+tipo+" motivo="+motivo);
        new android.app.AlertDialog.Builder(this)
                .setTitle("⚠️  Esa imagen no es "+(noteFlow.equals("cliente")?"una lista":"una comanda o proforma"))
                .setMessage(sb.toString())
                .setPositiveButton("Elegir otra imagen",(d,w)->{
                    if(noteFlow.equals("cliente"))openClientListReader();else openSalesNoteReader();
                })
                .setNegativeButton("Cerrar",null)
                .show();
    }
    private void readHandwrittenNoteLegacy(Bitmap bmp,String inventario){
        noteOverlay=new LoadingOverlay(this);
        noteOverlay.show("Foto recibida. Preparando…");
        noteOverlay.update(noteFlow.equals("cliente")?"La IA está leyendo la lista del cliente…":(isCafe()?"La IA está leyendo tu comanda…":"La IA está leyendo tu proforma…"));
        if(voiceTranscript!=null)voiceTranscript.setText("Leyendo tu nota con IA…");
        String names=inventoryNamesCsv();
        String prompt="Eres un asistente de "+(isCafe()?"una cafetería y tienda de café":"una ferretería")+" en Perú. Lee esta nota ESCRITA A MANO. "
                +"Devuelve SOLO una lista con una línea por producto en el formato 'cantidad|nombre', "
                +"por ejemplo: '"+(isCafe()?"2|cappuccino":"3|martillo de uña")+"'. Si no hay cantidad, usa 1. "
                +"No agregues texto extra ni encabezados. Nombres de productos disponibles: "+names+".";
        GeminiClient.readHandwriting(bmp,prompt,new GeminiClient.Callback(){
            @Override public void onSuccess(String text){runOnUiThread(()->{
                AiLog.add("OCR","OK","Nota leída: "+text.replace("\n"," | "));
                if(noteOverlay!=null){noteOverlay.update("¡Listo! Procesando resultados…");noteOverlay.dismiss();}
                if(noteFlow.equals("cliente"))compareClientList(text);else applyNoteLines(text);
            });}
            @Override public void onError(final String message){runOnUiThread(()->{
                AiLog.add("OCR","ERROR",message);
                if(noteOverlay!=null)noteOverlay.dismiss();
                if(voiceTranscript!=null)voiceTranscript.setText("No pude leer la nota. "+message);
                else toast("No pude leer la nota. "+message);});}
        });
    }

    /* ---------- Reportes de lectura: proforma y lista del cliente ---------- */

    public static class ScannedItem {
        public final Product product;
        public final int qty;
        public final String requestedName;
        public final boolean exact;
        public ScannedItem(Product product, int qty, String requestedName, boolean exact) {
            this.product = product;
            this.qty = qty;
            this.requestedName = requestedName;
            this.exact = exact;
        }
    }

    private void addScannedItemsToCart(java.util.List<ScannedItem> items, String tipo){
        int countAdded=0;
        for(ScannedItem item:items){
            if(item.product==null)continue;
            Product p=item.product;
            if(p.stock<=0)continue;
            int currentInCart=cart.containsKey(p.id)?cart.get(p.id):0;
            int canAdd=Math.min(item.qty,p.stock-currentInCart);
            if(canAdd>0){
                cart.put(p.id,currentInCart+canAdd);
                countAdded+=canAdd;
            }
        }
        updateCart();
        if(countAdded>0){
            toast("Añadidas "+countAdded+" unidades ("+tipo+") a la lista");
            openCartDialog();
        }else{
            toast("No hay stock suficiente para añadir esos productos");
        }
    }

    /**
     * Cruza cada producto pedido contra el inventario real y devuelve:
     * exactos, similares (con el nombre del producto que sí tienes) y faltantes.
     */
    private void reportProforma(java.util.ArrayList<String> pedidos,String visible){
        java.util.ArrayList<ScannedItem> exact=new java.util.ArrayList<>();
        java.util.ArrayList<ScannedItem> similar=new java.util.ArrayList<>();
        java.util.ArrayList<String> falta=new java.util.ArrayList<>();
        for(String ped:pedidos){
            String[] parts=ped.split("\\|",2);
            int qty=1;String nombre=parts.length>1?parts[1].trim():parts[0].trim();
            try{qty=Math.max(1,Integer.parseInt(parts[0].replaceAll("[^0-9]","")));}catch(Exception ignored){}
            if(nombre.isEmpty())continue;
            Match m=bestMatch(nombre);
            if(m==null){falta.add("• "+qty+" "+nombre+"  →  no lo tenemos");continue;}
            if(m.exact){
                exact.add(new ScannedItem(m.product,qty,nombre,true));
            }else{
                similar.add(new ScannedItem(m.product,qty,nombre,false));
            }
        }
        StringBuilder sb=new StringBuilder();
        sb.append("✅ Lo tenemos tal cual (").append(exact.size()).append(")\n");
        for(ScannedItem it:exact){
            sb.append("• ").append(it.qty).append(" ").append(it.product.name).append("  →  hay ").append(it.product.stock);
            if(it.product.stock<it.qty) sb.append("  ⚠️ falta ").append(it.qty-it.product.stock);
            sb.append("\n");
        }
        if(!similar.isEmpty()){
            sb.append("\n🔁 Parecidos en tu inventario (").append(similar.size()).append(")\n");
            for(ScannedItem it:similar){
                sb.append("• Pediste: ").append(it.qty).append(" ").append(it.requestedName)
                  .append("\n   ¿Era: ").append(it.product.name).append("? (hay ").append(it.product.stock).append(")\n");
            }
        }
        if(!falta.isEmpty()){
            sb.append("\n❌ No lo tenemos (").append(falta.size()).append(")\n");
            for(String s:falta)sb.append(s).append("\n");
        }
        if(exact.isEmpty()&&similar.isEmpty()&&falta.isEmpty()){
            sb.append("\nNo reconocí productos en la nota.");
        }
        if(visible!=null&&!visible.trim().isEmpty()){
            String v=visible.trim();
            if(v.length()>160)v=v.substring(0,160)+"…";
            sb.append("\n\n📄 Leí: ").append(v);
        }
        AiLog.add("OCR","RESUMEN","exactos="+exact.size()+" similares="+similar.size()+" faltan="+falta.size());
        String titulo=similar.isEmpty()?"🧾  Nota leída":"🧾  Nota leída · revisa los parecidos";
        showNoteResultDialog(titulo,sb.toString().trim(),exact,similar);
    }

    /** Igual que reportProforma pero para la lista de un cliente. */
    private void reportClientList(java.util.ArrayList<String> pedidos,String visible){
        java.util.ArrayList<ScannedItem> ok=new java.util.ArrayList<>();
        java.util.ArrayList<ScannedItem> similar=new java.util.ArrayList<>();
        java.util.ArrayList<String> miss=new java.util.ArrayList<>();
        for(String ped:pedidos){
            String[] parts=ped.split("\\|",2);
            int qty=1;String nombre=parts.length>1?parts[1].trim():parts[0].trim();
            try{qty=Math.max(1,Integer.parseInt(parts[0].replaceAll("[^0-9]","")));}catch(Exception ignored){}
            if(nombre.isEmpty())continue;
            Match m=bestMatch(nombre);
            if(m==null){miss.add("• "+qty+" "+nombre+"  →  no lo tenemos");continue;}
            if(m.exact&&m.product.stock>0){
                ok.add(new ScannedItem(m.product,qty,nombre,true));
            }else if(m.exact){
                miss.add("• "+qty+" "+m.product.name+"  →  sin stock");
            }else{
                similar.add(new ScannedItem(m.product,qty,nombre,false));
            }
        }
        StringBuilder sb=new StringBuilder();
        sb.append("✅ Podemos darle (").append(ok.size()).append(")\n");
        for(ScannedItem it:ok){
            sb.append("• ").append(it.qty).append(" ").append(it.product.name).append("  →  hay ").append(it.product.stock).append("\n");
        }
        if(!similar.isEmpty()){
            sb.append("\n🔁 Podemos ofrecerle algo parecido (").append(similar.size()).append(")\n");
            for(ScannedItem it:similar){
                sb.append("• Pidió: ").append(it.qty).append(" ").append(it.requestedName)
                  .append("\n   ¿Ofrecer: ").append(it.product.name).append("? (hay ").append(it.product.stock).append(")\n");
            }
        }
        if(!miss.isEmpty()){
            sb.append("\n❌ No tenemos (").append(miss.size()).append(")\n");
            for(String s:miss)sb.append(s).append("\n");
        }
        if(visible!=null&&!visible.trim().isEmpty()){
            String v=visible.trim();
            if(v.length()>160)v=v.substring(0,160)+"…";
            sb.append("\n\n📄 Leí: ").append(v);
        }
        AiLog.add("OCR","RESUMEN-CLIENTE","ok="+ok.size()+" similares="+similar.size()+" faltan="+miss.size());
        showNoteResultDialog("🛒  Lista del cliente",sb.toString().trim(),ok,similar);
    }

    /** Diálogo común de resultados: permite pasar lo disponible o lo sugerido al carrito. */
    private void showNoteResultDialog(String titulo,String cuerpo,
                                      java.util.ArrayList<ScannedItem> exactItems,
                                      java.util.ArrayList<ScannedItem> similarItems){
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));
        panel.addView(label(titulo,22,INK,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(label("Comparado con tu inventario actual.",16,MUTED,false),params(-1,-2,0,0,0,dp(14)));

        final android.widget.ScrollView sv=new android.widget.ScrollView(this);
        TextView r=label(cuerpo,16,INK,false);
        r.setPadding(dp(14),dp(12),dp(14),dp(12));
        r.setBackground(Glass.glassCard(this,WHITE,16,1f));
        sv.addView(r,new android.widget.FrameLayout.LayoutParams(-1,-2));
        panel.addView(sv,params(-1,dp(270),0,0,0,dp(14)));

        final android.app.AlertDialog[] dlg=new android.app.AlertDialog[1];
        LinearLayout btnBar=new LinearLayout(this);
        btnBar.setOrientation(LinearLayout.VERTICAL);

        if(!exactItems.isEmpty()&&!similarItems.isEmpty()){
            Button allBtn=new Button(this);
            allBtn.setText("🛒 Añadir TODO (exactas + sugeridas)");
            allBtn.setTextColor(INK);
            allBtn.setTextSize(16);
            allBtn.setTypeface(null,Typeface.BOLD);
            allBtn.setAllCaps(false);
            allBtn.setBackground(Glass.goldButton(this,14));
            btnBar.addView(allBtn,params(-1,dp(50),0,0,0,dp(8)));
            allBtn.setOnClickListener(v->{
                if(dlg[0]!=null)dlg[0].dismiss();
                java.util.ArrayList<ScannedItem> all=new java.util.ArrayList<>(exactItems);
                all.addAll(similarItems);
                addScannedItemsToCart(all,"todas");
            });

            LinearLayout row2=new LinearLayout(this);
            row2.setOrientation(LinearLayout.HORIZONTAL);

            Button exactBtn=new Button(this);
            exactBtn.setText("Solo exactas ("+exactItems.size()+")");
            exactBtn.setTextColor(WHITE);
            exactBtn.setTextSize(15);
            exactBtn.setTypeface(null,Typeface.BOLD);
            exactBtn.setAllCaps(false);
            exactBtn.setBackground(Glass.corpBlueButton(this,14));
            row2.addView(exactBtn,new LinearLayout.LayoutParams(0,dp(48),1));
            exactBtn.setOnClickListener(v->{
                if(dlg[0]!=null)dlg[0].dismiss();
                addScannedItemsToCart(exactItems,"exactas");
            });

            Button simBtn=new Button(this);
            simBtn.setText("Sugeridas ("+similarItems.size()+")");
            simBtn.setTextColor(INK);
            simBtn.setTextSize(15);
            simBtn.setTypeface(null,Typeface.BOLD);
            simBtn.setAllCaps(false);
            simBtn.setBackground(Glass.glassBlue(this,14));
            LinearLayout.LayoutParams simLp=new LinearLayout.LayoutParams(0,dp(48),1);
            simLp.leftMargin=dp(8);
            row2.addView(simBtn,simLp);
            simBtn.setOnClickListener(v->{
                if(dlg[0]!=null)dlg[0].dismiss();
                addScannedItemsToCart(similarItems,"sugeridas");
            });

            btnBar.addView(row2,params(-1,-2,0,0,0,dp(8)));
        }else if(!exactItems.isEmpty()){
            Button exactBtn=new Button(this);
            exactBtn.setText("🛒 Añadir al carrito ("+exactItems.size()+")");
            exactBtn.setTextColor(INK);
            exactBtn.setTextSize(16);
            exactBtn.setTypeface(null,Typeface.BOLD);
            exactBtn.setAllCaps(false);
            exactBtn.setBackground(Glass.goldButton(this,14));
            btnBar.addView(exactBtn,params(-1,dp(50),0,0,0,dp(8)));
            exactBtn.setOnClickListener(v->{
                if(dlg[0]!=null)dlg[0].dismiss();
                addScannedItemsToCart(exactItems,"exactas");
            });
        }else if(!similarItems.isEmpty()){
            Button simBtn=new Button(this);
            simBtn.setText("🔁 Añadir sugeridas al carrito ("+similarItems.size()+")");
            simBtn.setTextColor(INK);
            simBtn.setTextSize(16);
            simBtn.setTypeface(null,Typeface.BOLD);
            simBtn.setAllCaps(false);
            simBtn.setBackground(Glass.goldButton(this,14));
            btnBar.addView(simBtn,params(-1,dp(50),0,0,0,dp(8)));
            simBtn.setOnClickListener(v->{
                if(dlg[0]!=null)dlg[0].dismiss();
                addScannedItemsToCart(similarItems,"sugeridas");
            });
        }

        Button closeBtn=new Button(this);
        closeBtn.setText("Cerrar");
        closeBtn.setTextColor(INK);
        closeBtn.setTextSize(15);
        closeBtn.setTypeface(null,Typeface.BOLD);
        closeBtn.setAllCaps(false);
        closeBtn.setBackground(Glass.glassCard(this,WHITE,12,1f));
        btnBar.addView(closeBtn,params(-1,dp(46),0,0,0,0));
        closeBtn.setOnClickListener(v->{
            if(dlg[0]!=null)dlg[0].dismiss();
        });

        panel.addView(btnBar,params(-1,-2,0,0,0,0));

        android.app.AlertDialog b=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .create();
        dlg[0]=b;
        b.show();
        Glass.dialogEnter(panel);
        if(b.getWindow()!=null){
            b.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            b.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),-2);
        }
    }

    /** Resultado de la comparación con una pista de por qué se eligió. */
    private static class Match{
        Product product; boolean exact;
        Match(Product p,boolean e){product=p;exact=e;}
    }

    /**
     * Busca el mejor producto del inventario para un nombre dictado/leído.
     * Devuelve null si de verdad no hay nada parecido (no inventa coincidencias).
     */
    private Match bestMatch(String nombre){
        String q=norm(nombre);
        if(q.isEmpty())return null;
        // 1) Coincidencia exacta por nombre completo.
        for(Product p:products){
            if(norm(p.name).equals(q))return new Match(p,true);
        }
        // 2) Contención clara en cualquiera de los dos sentidos.
        for(Product p:products){
            String k=norm(p.name);
            if(k.length()>3&&(q.contains(k)||k.contains(q)))return new Match(p,true);
        }
        // 3) Palabra principal con longitud suficiente (tool-word matching).
        Product best=null;int bestScore=0;
        for(Product p:products){
            for(String w:q.split(" ")){
                if(w.length()<4)continue;
                for(String pw:norm(p.name).split(" ")){
                    if(pw.length()<3)continue;
                    if(pw.startsWith(w)||w.startsWith(pw)){
                        int score=Math.min(w.length(),pw.length());
                        if(score>bestScore){bestScore=score;best=p;}
                    }
                }
            }
        }
        if(best!=null&&bestScore>=5)return new Match(best,false);
        return null;
    }

    /** Normaliza para comparar: minúsculas, sin tildes ni signos. */
    private String norm(String s){
        if(s==null)return "";
        String t=java.text.Normalizer.normalize(s.toLowerCase(new Locale("es","PE")),java.text.Normalizer.Form.NFD);
        t=t.replaceAll("\\p{InCombiningDiacriticalMarks}+","");
        return t.replaceAll("[^a-z0-9\\s]"," ").replaceAll("\\s+"," ").trim();
    }

    private void applyNoteLines(String text){
        // Camino de respaldo (cuando el modelo no soporta JSON estructurado):
        // sigue pasando por el cruce con inventario, nunca agrega a ciegas.
        java.util.ArrayList<String> pedidos=new java.util.ArrayList<>();
        for(String line:text.split("\\r?\\n")){
            String l=line.trim();
            if(l.isEmpty())continue;
            String[] parts=l.split("\\|");
            if(parts.length>=2&&!parts[1].trim().isEmpty()){
                pedidos.add(parts[0].trim()+"|"+parts[1].trim());
            }else{
                pedidos.add("1|"+l);
            }
        }
        if(pedidos.isEmpty()){
            if(voiceTranscript!=null)voiceTranscript.setText("No encontré productos en la nota. Intenta con otra foto.");
            else toast("No encontré productos en la nota");
            return;
        }
        reportProforma(pedidos,"");
    }

    /* ---------- Generador de imágenes con Nano Banana (clave de PAGO) ---------- */

    private void openImageGenerator(){
        if(!ConfiguracionNegocio.generadorImagenesActivo(this)){
            toast("El generador está apagado. Enciéndelo en Configuración.");
            return;
        }
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));
        panel.addView(label("🎨  Generar imagen (Gemini)",22,INK,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(label("Describe lo que quieres ver. Usa la clave de pago.",16,MUTED,false),params(-1,-2,0,0,0,dp(14)));
        final EditText input=new EditText(this);
        input.setHint("Ej.: un taladro percutor dorado sobre un banco de madera");
        input.setTextSize(17);
        input.setTextColor(INK);
        input.setHintTextColor(MUTED);
        input.setPadding(dp(14),dp(12),dp(14),dp(12));
        input.setBackground(Glass.glassCard(this,WHITE,14,1f));
        panel.addView(input,params(-1,-2,0,0,0,dp(14)));
        ScrollView scroll=new ScrollView(this);
        final ImageView preview=new ImageView(this);
        preview.setAdjustViewBounds(true);
        preview.setScaleType(ImageView.ScaleType.FIT_CENTER);
        preview.setContentDescription("Imagen generada por IA");
        scroll.addView(preview,new FrameLayout.LayoutParams(-1,dp(240)));
        panel.addView(scroll,params(-1,dp(240),0,0,0,0));
        final android.app.AlertDialog dlg=new android.app.AlertDialog.Builder(this).setView(panel)
                .setPositiveButton("Generar",null)
                .setNegativeButton("Cerrar",null).create();
        dlg.setOnShowListener(d->dlg.getButton(android.app.AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            String prompt=input.getText().toString().trim();
            if(prompt.isEmpty()){toast("Escribe una descripción");return;}
            if(!GeminiConfig.hasKeys()){
                toast("Falta configurar las claves de Gemini en local.properties");
                return;
            }
            toast("Generando imagen… (Gemini, clave de pago)");
            GeminiClient.generateImage(prompt,new GeminiClient.ImageCallback(){
                @Override public void onSuccess(Bitmap bitmap){runOnUiThread(()->preview.setImageBitmap(bitmap));}
                @Override public void onError(String message){runOnUiThread(()->toast("No se pudo generar. "+message));}
            });
        }));
        dlg.show();
        Glass.dialogEnter(panel);
        if(dlg.getWindow()!=null){
            dlg.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            dlg.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),-2);
        }
    }
 
    /* ---------- Ventas de ejemplo repartidas en la semana (solo 1ª vez) ---------- */
 
    private void seedWeekSales(){
        sales.clear();
        long now=System.currentTimeMillis();
        long day=86400000L;
        sales.add(new Sale("3 bolsas de cemento",3,75,"10:42 a. m.",now-1000L*60*20));
        sales.add(new Sale("6 clavos 2 pulgadas por S/ 1.00",6,1,"10:18 a. m.",now-1000L*60*65));
        sales.add(new Sale("2 tornillos surtidos",2,18,"9:56 a. m.",now-1000L*60*120));
        sales.add(new Sale("1 foco LED 12 W",1,9.5,"6:12 p. m.",now-1*day));
        sales.add(new Sale("2 tubos PVC ½ pulgada",2,14,"11:05 a. m.",now-2*day));
        sales.add(new Sale("1 pintura blanca 1 gal",1,48,"4:40 p. m.",now-3*day));
        sales.add(new Sale("1 cinta métrica 5 m",1,18,"9:20 a. m.",now-4*day));
        sales.add(new Sale("4 clavos 2 pulgadas por S/ 1.00",4,1,"5:15 p. m.",now-5*day));
        sales.add(new Sale("1 llave inglesa",1,22,"12:30 p. m.",now-6*day));
        // Cuántas ventas se sembraron: sirve para retirarlas después solo si
        // siguen intactas (si el usuario ya vendió algo, no se toca nada).
        prefs().edit().putInt("demo_ventas",sales.size()).apply();
        saveData();
    }
 
    /* ---------- CRUD de producto: alta manual y edición ---------- */
 
    private void openProductForm(final Product edit){
        ScrollView sc=new ScrollView(this);
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));
        panel.addView(label(edit==null?"➕  Nuevo producto":"✏️  Editar producto",22,INK,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(label(edit==null?"Llena los datos a mano o díctalos por voz.":"Cambia lo que necesites o dicta los nuevos datos.",16,MUTED,false),params(-1,-2,0,0,0,dp(12)));

        TextView dictBtn=label("🎙  Dictar datos por voz",17,INK,true);
        dictBtn.setGravity(Gravity.CENTER);
        dictBtn.setPadding(dp(16),dp(14),dp(16),dp(14));
        dictBtn.setBackground(Glass.glassGold(this,16));
        dictBtn.setElevation(dp(4));
        panel.addView(dictBtn,params(-1,-2,0,0,0,dp(14)));

        // Selector de foto del producto (Galería y Cámara)
        final ImageView photoPreview=new ImageView(this);
        photoPreview.setScaleType(ImageView.ScaleType.CENTER_CROP);
        photoPreview.setBackground(Glass.roundedBadge(this,Color.WHITE,LINE,16));
        photoPreview.setClipToOutline(true);

        Bitmap existingBmp=(edit!=null)?edit.displayBitmap():null;
        if(existingBmp!=null){
            currentManualProductBitmap=existingBmp;
            photoPreview.setImageBitmap(existingBmp);
            photoPreview.setVisibility(View.VISIBLE);
        }else{
            currentManualProductBitmap=null;
            photoPreview.setVisibility(View.GONE);
        }
        currentManualProductImageView=photoPreview;

        LinearLayout photoRow=new LinearLayout(this);
        photoRow.setOrientation(LinearLayout.HORIZONTAL);
        photoRow.setGravity(Gravity.CENTER_VERTICAL);

        TextView pickGal=label("🖼  Elegir de galería",15,INK,true);
        pickGal.setGravity(Gravity.CENTER);
        pickGal.setPadding(dp(8),dp(12),dp(8),dp(12));
        pickGal.setBackground(Glass.glassGold(this,14));
        pickGal.setElevation(dp(3));
        LinearLayout.LayoutParams pLp1=new LinearLayout.LayoutParams(0,dp(48),1f);
        pLp1.rightMargin=dp(6);
        photoRow.addView(pickGal,pLp1);

        TextView pickCam=label("📷  Tomar foto",15,WHITE,true);
        pickCam.setGravity(Gravity.CENTER);
        pickCam.setPadding(dp(8),dp(12),dp(8),dp(12));
        pickCam.setBackground(Glass.corpBlueButton(this,14));
        pickCam.setElevation(dp(3));
        LinearLayout.LayoutParams pLp2=new LinearLayout.LayoutParams(0,dp(48),1f);
        pLp2.leftMargin=dp(6);
        photoRow.addView(pickCam,pLp2);

        pickGal.setOnClickListener(v->{
            Glass.pressBounce(v);
            currentManualProductImageView=photoPreview;
            photoPurpose="manual_product";
            saveCameraState();
            galleryLauncher.launch("image/*");
        });

        pickCam.setOnClickListener(v->{
            Glass.pressBounce(v);
            currentManualProductImageView=photoPreview;
            photoPurpose="manual_product";
            saveCameraState();
            launchCamera();
        });

        panel.addView(label("Foto del producto (opcional)",15,MUTED,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(photoPreview,params(-1,dp(150),0,0,0,dp(8)));
        panel.addView(photoRow,params(-1,-2,0,0,0,dp(14)));

        final EditText name=new EditText(this);
        final EditText price=new EditText(this);
        price.setInputType(android.text.InputType.TYPE_CLASS_NUMBER|android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);
        final EditText stock=new EditText(this);
        stock.setInputType(android.text.InputType.TYPE_CLASS_NUMBER);
        final EditText cat=new EditText(this);
        final EditText desc=new EditText(this);
        desc.setMinLines(2);desc.setSingleLine(false);
        if(edit!=null){name.setText(edit.name);price.setText(String.valueOf(edit.price));stock.setText(String.valueOf(edit.stock));cat.setText(edit.category);if(edit.desc!=null)desc.setText(edit.desc);}

        addLabeledField(panel,"Nombre del producto",isCafe()?"Ej.: Café Bourbon 250g":"Ej.: Cemento Sol 42.5 kg",name);
        addLabeledField(panel,"Precio en soles (S/)","Ej.: 28.5",price);
        addLabeledField(panel,"Stock","Ej.: 10",stock);
        addLabeledField(panel,"Categoría",isCafe()?"Ej.: Café en Grano":"Ej.: Construcción",cat);
        addLabeledField(panel,"Descripción corta (opcional)","Cómo es el producto",desc);

        sc.addView(panel);
        android.app.AlertDialog.Builder b=new android.app.AlertDialog.Builder(this).setView(sc)
                .setPositiveButton(edit==null?"Guardar":"Guardar cambios",null)
                .setNegativeButton("Cancelar",null);
        if(edit!=null)b.setNeutralButton("🗑 Eliminar",null);
        final android.app.AlertDialog d=b.create();
        currentManualProductDialog=d;
        d.setOnDismissListener(dd->{
            currentManualProductImageView=null;
            if(currentManualProductDialog==d)currentManualProductDialog=null;
        });
        d.setOnShowListener(dd->{
            dictBtn.setOnClickListener(v->{
                Glass.pressBounce(dictBtn);
                fillCatalogFormByVoice(name,price,stock,cat,desc);
            });
            d.getButton(android.app.AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
                String n=name.getText().toString().trim();
                if(n.isEmpty()){toast("Ponle un nombre");return;}
                double p=0;try{p=Double.parseDouble(price.getText().toString().trim().replace(",","."));}catch(Exception ignored){}
                int s=0;try{s=Integer.parseInt(stock.getText().toString().trim());}catch(Exception ignored){}
                String c=cat.getText().toString().trim();if(c.isEmpty())c=isCafe()?"Café en Grano":"Herramientas";
                String ds=desc.getText().toString().trim();

                Bitmap photoToSave=currentManualProductBitmap;
                String photoSavedPath=null;
                if(photoToSave!=null){
                    try{photoSavedPath=saveInternalBitmap(photoToSave,"manual_prod_"+System.currentTimeMillis()+".jpg");}
                    catch(Exception ignored){}
                }

                if(edit==null){
                    int id=1;for(Product x:products)id=Math.max(id,x.id+1);
                    Product np=new Product(id,n,c,p,Math.max(0,s),isCafe()?R.drawable.product_cafe_grano:R.drawable.product_hammer);
                    np.desc=ds;
                    if(photoToSave!=null){
                        np.photo=photoToSave;
                        np.photoPath=photoSavedPath;
                    }
                    products.add(0,np);
                    saveData();show("Inventario");
                    toast("✅ "+n+" añadido con "+s+" en inventario");
                }else{
                    edit.name=n;edit.price=p;edit.stock=Math.max(0,s);edit.category=c;edit.desc=ds;
                    if(photoToSave!=null){
                        edit.photo=photoToSave;
                        edit.photoPath=photoSavedPath;
                    }
                    saveData();show("Inventario");toast("✅ Cambios guardados");
                }
                currentManualProductBitmap=null;
                currentManualProductImageView=null;
                d.dismiss();
            });
            if(edit!=null)d.getButton(android.app.AlertDialog.BUTTON_NEUTRAL).setOnClickListener(v->{
                products.remove(edit);saveData();show("Inventario");d.dismiss();toast("🗑 Producto eliminado");
            });
        });
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.88));
        }
    }
 
    private void saveManualProduct(String n,String c,double p,int s,String ds){
        int id=1;for(Product x:products)id=Math.max(id,x.id+1);
        Product np=new Product(id,n,c,p,s,isCafe()?R.drawable.product_cafe_grano:R.drawable.product_hammer);
        np.desc=ds;
        products.add(0,np);
        saveData();show("Inventario");
        toast("✅ "+n+" añadido con "+s+" en inventario");
    }
 
    /* ---------- Botón de foto de notas en el Inicio ---------- */
    private void notePhotoCard(){notePhotoCard(body);}
    private void notePhotoCard(LinearLayout host){
        LinearLayout card=new LinearLayout(this);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(16),dp(16),dp(16),dp(16));
        card.setBackground(Glass.glassBlue(this,24));
        card.setElevation(dp(5));
        card.setClipToOutline(true);
        TextView cam=label("📷",25,INK,true);
        cam.setGravity(Gravity.CENTER);
        cam.setBackground(Glass.circleWithBorder(this,Color.WHITE,ROYAL_BLUE,28));
        card.addView(cam,new LinearLayout.LayoutParams(dp(56),dp(56)));
        LinearLayout copy=new LinearLayout(this);
        copy.setOrientation(LinearLayout.VERTICAL);
        copy.setPadding(dp(14),0,dp(8),0);
        copy.addView(label("Leer apuntes o listas",19,INK,true));
        copy.addView(label("Pasa tus notas de ventas o la lista del cliente",16,MUTED,false),params(-1,-2,0,dp(4),0,0));
        card.addView(copy,new LinearLayout.LayoutParams(0,-2,1));
        card.addView(label("›",32,CORP_BLUE,true));
        card.setOnClickListener(v->{Glass.pressBounce(card);openNoteCamera();});
        host.addView(card,params(-1,-2,0,dp(14),0,dp(6)));
        Glass.animateInStaggered(card,4);
    }

    /* ---------- Leer notas: acceso directo a la cámara ---------- */
    /**
     * Al tocar "Leer notas o listas" se abre la cámara de una:
     * la IA ya deduce sola si es proforma o lista del cliente,
     * asi que no hace falta preguntar nada antes.
     */
    private void openNoteCamera(){noteFlow="venta";photoPurpose="nota";saveCameraState();launchCamera();}

    private void openSalesNoteReader(){final String[] opts={"📷  Tomar foto","🖼  Elegir de la galería"};new android.app.AlertDialog.Builder(this).setTitle("Leer proforma de ventas").setItems(opts,(d,w)->{noteFlow="venta";photoPurpose="nota";saveCameraState();if(w==0)launchCamera();else galleryLauncher.launch("image/*");}).show();}
    private void openClientListReader(){final String[] opts={"📷  Tomar foto","🖼  Elegir de la galería"};new android.app.AlertDialog.Builder(this).setTitle("Leer lista del cliente").setItems(opts,(d,w)->{noteFlow="cliente";photoPurpose="nota";saveCameraState();if(w==0)launchCamera();else galleryLauncher.launch("image/*");}).show();}
    /* ---------- HUD de grabación: señal visual de que estás hablando ---------- */

    private void showRecHud(String msg){
        if(recHud!=null)return;
        LinearLayout card=new LinearLayout(this);
        card.setOrientation(LinearLayout.HORIZONTAL);
        card.setGravity(Gravity.CENTER_VERTICAL);
        card.setPadding(dp(20),dp(14),dp(20),dp(14));
        card.setBackground(Glass.glassDark(this,24));
        recOrb=new TextView(this);
        ((TextView)recOrb).setText("🎙");
        ((TextView)recOrb).setTextSize(24);
        ((TextView)recOrb).setGravity(Gravity.CENTER);
        recOrb.setBackground(Glass.circleWithBorder(this,ROYAL_BLUE,PLATE_ACCENT,30));
        card.addView(recOrb,new LinearLayout.LayoutParams(dp(50),dp(50)));
        recHudText=label(msg,16,WHITE,true);
        recHudText.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams textLp=new LinearLayout.LayoutParams(0,-2,1);
        textLp.leftMargin=dp(14);
        card.addView(recHudText,textLp);
        TextView stop=label("Detener",15,PLATE_ACCENT,true);
        stop.setGravity(Gravity.CENTER);
        stop.setPadding(dp(12),dp(8),dp(12),dp(8));
        card.addView(stop,new LinearLayout.LayoutParams(-2,-2));
        recHud=new android.app.AlertDialog.Builder(this).setView(card).setCancelable(false).create();
        recHud.show();
        recHud.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        android.view.Window w=recHud.getWindow();
        if(w!=null){
            w.setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.92),
                       android.view.ViewGroup.LayoutParams.WRAP_CONTENT);
            w.setGravity(Gravity.BOTTOM);
            android.view.WindowManager.LayoutParams lp=w.getAttributes();
            lp.y=dp(34);
            w.setAttributes(lp);
        }
        recPulse=ObjectAnimator.ofFloat(recOrb,"scaleX",1f,1.15f,1f);
        recPulse.setDuration(700);
        recPulse.setRepeatCount(ObjectAnimator.INFINITE);
        recPulse.setInterpolator(new AccelerateDecelerateInterpolator());
        recPulse.start();
        ObjectAnimator pulseY=ObjectAnimator.ofFloat(recOrb,"scaleY",1f,1.15f,1f);
        pulseY.setDuration(700);
        pulseY.setRepeatCount(ObjectAnimator.INFINITE);
        pulseY.setInterpolator(new AccelerateDecelerateInterpolator());
        pulseY.start();
        View.OnClickListener stopClick=v->{
            AiLog.add("Dictado","INFO","Grabación detenida por el usuario");
            if(recognizer!=null)recognizer.stopListening();
        };
        card.setOnClickListener(stopClick);
        stop.setOnClickListener(stopClick);
    }

    private void updateRecHud(String msg){
        if(recHudText!=null&&msg!=null)recHudText.setText(msg);
    }

    private void hideRecHud(){
        if(recPulse!=null){recPulse.cancel();recPulse=null;}
        if(recHud!=null){
            try{if(recHud.isShowing())recHud.dismiss();}catch(Exception ignored){}
            recHud=null;recHudText=null;recOrb=null;
        }
    }

    /**
     * Motor de dictado reutilizable con controles explícitos de ▶ Play y
     * ➤ Enviar, tipografía grande y paleta Azul Corporativo y Dorado.
     */
    private void openDictationDialog(String title,String hint,String example,
                                     final java.util.function.Consumer<String> onSend){
        if(!DictationEngine.isAvailable(this)){toast("Este teléfono no tiene reconocimiento de voz");return;}
        if(!DictationEngine.hasPermission(this)){
            ActivityCompat.requestPermissions(this,new String[]{Manifest.permission.RECORD_AUDIO},41);
            toast("Permite el micrófono y vuelve a intentar");return;
        }

        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));
        panel.addView(label(title,23,INK,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(label(hint,16,MUTED,false),params(-1,-2,0,0,0,dp(14)));

        final TextView estado=label("Toca ▶ para empezar",16,CORP_BLUE,true);
        estado.setPadding(dp(14),dp(12),dp(14),dp(12));
        estado.setBackground(Glass.glassGold(this,16));
        panel.addView(estado,params(-1,-2,0,0,0,dp(14)));

        panel.addView(label("Lo que vas diciendo",15,MUTED,true),params(-1,-2,0,0,0,dp(6)));
        final TextView transcripcion=label("—",17,INK,false);
        transcripcion.setPadding(dp(14),dp(12),dp(14),dp(12));
        transcripcion.setBackground(Glass.glassCard(this,PAPER,16,0.96f));
        transcripcion.setMinLines(3);
        panel.addView(transcripcion,params(-1,-2,0,0,0,dp(12)));

        if(example!=null&&!example.isEmpty()){
            panel.addView(label(example,15,MUTED,false),params(-1,-2,0,0,0,dp(14)));
        }

        // Fila de controles: ▶ Play  ·  🗑  ·  ➤ Enviar
        LinearLayout row=new LinearLayout(this);
        row.setGravity(Gravity.CENTER_VERTICAL);

        final TextView play=label("▶  Play",17,WHITE,true);
        play.setGravity(Gravity.CENTER);
        play.setBackground(Glass.corpBlueButton(this,16));
        play.setElevation(dp(5));
        row.addView(play,new LinearLayout.LayoutParams(0,dp(56),1.4f));

        final TextView clearBtn=label("🗑",20,INK,true);
        clearBtn.setGravity(Gravity.CENTER);
        clearBtn.setBackground(Glass.glassCard(this,PAPER,16,1f));
        LinearLayout.LayoutParams cb=new LinearLayout.LayoutParams(0,dp(56),0.5f);
        cb.leftMargin=dp(8);
        row.addView(clearBtn,cb);

        final TextView send=label("➤  Enviar",17,INK,true);
        send.setGravity(Gravity.CENTER);
        send.setBackground(Glass.goldButton(this,16));
        send.setElevation(dp(5));
        send.setAlpha(0.45f);
        LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(0,dp(56),1.15f);
        sp.leftMargin=dp(8);
        row.addView(send,sp);
        panel.addView(row,params(-1,-2,0,0,0,0));

        final android.app.AlertDialog[] holder=new android.app.AlertDialog[1];
        final DictationEngine[] engine={null};

        engine[0]=new DictationEngine(this,new DictationEngine.Listener(){
            @Override public void onPartial(String accumulated){
                transcripcion.setText(accumulated.isEmpty()?"—":accumulated);
                send.setAlpha(accumulated.isEmpty()?0.45f:1f);
            }
            @Override public void onSentence(String accumulated){
                transcripcion.setText(accumulated.isEmpty()?"—":accumulated);
                send.setAlpha(accumulated.isEmpty()?0.45f:1f);
            }
            @Override public void onState(int state,String message){
                estado.setText(message);
                switch(state){
                    case DictationEngine.STATE_LISTENING:
                        play.setText("⏸  Pausar");
                        break;
                    case DictationEngine.STATE_PAUSED:
                        play.setText("▶  Reanudar");
                        break;
                    case DictationEngine.STATE_PROCESSING:
                        play.setText("⏸  Pausar");
                        break;
                    case DictationEngine.STATE_ERROR:
                        play.setText("▶  Reintentar");
                        break;
                    default:
                        play.setText("▶  Play");
                        break;
                }
            }
        });

        play.setOnClickListener(v->{
            Glass.pressBounce(play);
            if(engine[0].isListening())engine[0].pause();else engine[0].start();
        });

        clearBtn.setOnClickListener(v->{
            Glass.pressBounce(clearBtn);
            engine[0].clear();
            transcripcion.setText("—");
            send.setAlpha(0.45f);
            estado.setText("Listo para empezar de nuevo");
        });

        send.setOnClickListener(v->{
            Glass.pressBounce(send);
            String texto=engine[0].text();
            if(texto.isEmpty()){toast("Primero dicta algo con el botón ▶");return;}
            engine[0].stop();
            AiLog.add("Dictado","INFO","Texto enviado: \""+texto+"\"");
            estado.setText("Enviando…");
            if(holder[0]!=null)holder[0].dismiss();
            onSend.accept(texto);
        });

        final android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .setNegativeButton("Cerrar",null)
                .create();
        holder[0]=d;
        d.setOnDismissListener(dd->engine[0].stop());
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),
                    (int)(getResources().getDisplayMetrics().heightPixels*0.74));
        }
    }

    /** Dictado para rellenar los campos de un producto (CRUD y formulario por IA). */
    private void fillCatalogFormByVoice(final EditText name,final EditText price,
                                        final EditText stock,final EditText cat,final EditText desc){
        openDictationDialog(
                "🎙  Dictar datos",
                "Habla con calma. Puedes dictar todo junto o solo lo que falta (ej. 'stock diez' o 'precio 28').",
                isCafe()?"Ej.: «café bourbon grano, precio treinta y dos, stock dieciocho, categoría café en grano»":"Ej.: «martillo de uña, precio veintiocho cincuenta, stock diez, categoría herramientas»",
                texto->{
                    LinearLayout panel=new LinearLayout(this);
                    panel.setOrientation(LinearLayout.VERTICAL);
                    panel.setPadding(dp(22),dp(18),dp(22),dp(18));
                    panel.setBackground(Glass.glassCard(this,Color.WHITE,26,1f));
                    TextView msg=label("La IA está entendiendo tus datos…",15,INK,true);
                    panel.addView(msg);
                    android.app.AlertDialog busy=new android.app.AlertDialog.Builder(this)
                            .setView(panel).setCancelable(false).create();
                    busy.show();
                    parseDictationWithAI(texto,name,price,stock,cat,desc,()->{
                        busy.dismiss();
                    });
                });
    }

    private void applyCatalogVoice(String raw,EditText name,EditText price,EditText stock,
                                     EditText cat,EditText desc,
                                     String curName,String curPrice,String curStock,
                                     String curCat,String curDesc){
        String t=raw.toLowerCase(new Locale("es","PE")).trim();

        // Conversión de números hablados comunes a dígitos
        String[] words={"veintiocho","veinticinco","veinticuatro","veintidos","veinte","quince","doce","once","diez","nueve","ocho","siete","seis","cinco","cuatro","tres","dos","una","uno","un"};
        int[] values={28,25,24,22,20,15,12,11,10,9,8,7,6,5,4,3,2,1,1,1};
        for(int i=0;i<words.length;i++)t=t.replaceAll("\\b"+words[i]+"\\b",String.valueOf(values[i]));

        boolean mentionsStock = t.matches(".*\\b(stock|unidad|unidades|quedan|hay|cant|cantidad|piezas|paquetes)\\b.*");
        boolean mentionsPrice = t.matches(".*\\b(precio|soles|sol|cuesta|vale|costo|s\\/)\\b.*");

        java.util.regex.Matcher m=java.util.regex.Pattern.compile("\\b(\\d+(?:[.,]\\d+)?)\\b").matcher(t);
        java.util.ArrayList<String> nums=new java.util.ArrayList<>();
        while(m.find())nums.add(m.group(1).replace(",","."));

        // Caso A: Dictado enfocado SOLO en el stock (ej. "el stock es 10" o "10 unidades de stock")
        if(mentionsStock && !mentionsPrice && !nums.isEmpty()){
            stock.setText(nums.get(0).split("\\.")[0]);
            toast("✅ Stock actualizado a "+nums.get(0).split("\\.")[0]);
            return;
        }

        // Caso B: Dictado enfocado SOLO en el precio (ej. "cuesta 30 soles" o "precio 28")
        if(mentionsPrice && !mentionsStock && !nums.isEmpty()){
            price.setText(nums.get(0));
            toast("✅ Precio actualizado a S/ "+nums.get(0));
            return;
        }

        // Caso C: Dictado completo o mixto
        if(nums.size()>=2){
            price.setText(nums.get(0));
            stock.setText(nums.get(nums.size()-1).split("\\.")[0]);
        }else if(nums.size()==1){
            if(mentionsStock) stock.setText(nums.get(0).split("\\.")[0]);
            else if(mentionsPrice) price.setText(nums.get(0));
            else if(curPrice.isEmpty()) price.setText(nums.get(0));
            else if(curStock.isEmpty()) stock.setText(nums.get(0).split("\\.")[0]);
        }

        // Para el nombre: solo actualizar si no existía o si hay un nombre claro que no sea palabra de comando
        String cleanName=t.replaceAll("\\b\\d+(?:[.,]\\d+)?\\b"," ")
                .replaceAll("\\b(soles|sol|s\\/|nuevos|unidad(es)?|producto(s)?|precio|stock|de|el|la|con|y|llamado|se llama|agrega|ponle|añade|en|me|olvide|es|por|favor)\\b"," ")
                .replaceAll("\\s+"," ").trim();

        if(!cleanName.isEmpty() && (curName.isEmpty() || cleanName.length() >= 4)){
            StringBuilder sb=new StringBuilder();
            for(String w:cleanName.split(" ")){
                if(w.isEmpty())continue;
                sb.append(Character.toUpperCase(w.charAt(0)));
                if(w.length()>1)sb.append(w.substring(1));
                sb.append(" ");
            }
            name.setText(sb.toString().trim());
        }
        toast("Escuché: \""+raw+"\" · Revisa y guarda");
    }

    /* ---- El LLM convierte tu dictado en datos (salida estructurada JSON) ---- */

    private void parseDictationWithAI(final String raw,final EditText name,final EditText price,
                                       final EditText stock,final EditText cat,final EditText desc){
        parseDictationWithAI(raw,name,price,stock,cat,desc,null);
    }

    /** Versión con callback: avisa cuando ya escribió los datos en los campos. */
    private void parseDictationWithAI(final String raw,final EditText name,final EditText price,
                                       final EditText stock,final EditText cat,final EditText desc,
                                       final Runnable onDone){
        final String curName = name != null ? name.getText().toString().trim() : "";
        final String curPrice = price != null ? price.getText().toString().trim() : "";
        final String curStock = stock != null ? stock.getText().toString().trim() : "";
        final String curCat = cat != null ? cat.getText().toString().trim() : "";
        final String curDesc = desc != null ? desc.getText().toString().trim() : "";

        AiLog.add("Dictado","INFO","Texto reconocido: \""+raw+"\" | Actual: ["+curName+", P:"+curPrice+", S:"+curStock+"]");

        String prompt="Eres el asistente de una tienda en Perú llenando o actualizando una ficha de producto.\n"
                +"ESTADO ACTUAL DEL FORMULARIO:\n"
                +"- Nombre actual: "+(curName.isEmpty()?"(vacío)":curName)+"\n"
                +"- Precio actual: "+(curPrice.isEmpty()?"(vacío)":curPrice)+"\n"
                +"- Stock actual: "+(curStock.isEmpty()?"(vacío)":curStock)+"\n"
                +"- Categoría actual: "+(curCat.isEmpty()?"(vacío)":curCat)+"\n"
                +"- Descripción actual: "+(curDesc.isEmpty()?"(vacío)":curDesc)+"\n\n"
                +"NUEVO DICTADO: \""+raw+"\"\n\n"
                +"INSTRUCCIONES:\n"
                +"1. Devuelve SOLO un JSON con claves: {\"nombre\":\"\",\"precio\":0,\"stock\":0,\"categoria\":\"\",\"descripcion\":\"\"}.\n"
                +"2. Si el dictado solo completa o cambia UN campo (ejemplo: 'stock 10', 'me olvidé el stock son 5 unidades', o 'cuesta 35 soles'), "
                +"CONSERVA EXACTAMENTE los demás campos con sus valores actuales. ¡NUNCA borres el nombre ni el precio si el dictado solo menciona el stock!\n"
                +"3. Si el nombre actual no está vacío y el dictado no indica un nuevo nombre de producto, conserva el nombre actual tal cual. No uses la palabra 'Stock' o 'Precio' como nombre.\n"
                +"4. precio y stock deben ser números.\n"
                +"5. categoria: una categoría corta en español que agrupe el producto (por ejemplo: Herramientas, Pinturas, Accesorios).";

        GeminiClient.generateStructured(prompt,null,new GeminiClient.Callback(){
            @Override public void onSuccess(String jsonText){runOnUiThread(()->{
                boolean ok=applyStructuredDictation(jsonText,name,price,stock,cat,desc,raw,curName,curPrice,curStock,curCat,curDesc);
                AiLog.add("Dictado",ok?"OK":"FALLBACK","JSON: "+jsonText);
                if(!ok)applyCatalogVoice(raw,name,price,stock,cat,desc,curName,curPrice,curStock,curCat,curDesc);
                hideRecHud();
                if(onDone!=null)onDone.run();
            });}
            @Override public void onError(final String message){runOnUiThread(()->{
                AiLog.add("Dictado","FALLBACK","Sin IA ("+message+"). Parseo local.");
                applyCatalogVoice(raw,name,price,stock,cat,desc,curName,curPrice,curStock,curCat,curDesc);
                hideRecHud();
                if(onDone!=null)onDone.run();
            });}
        });
    }

    private boolean applyStructuredDictation(String jsonText,EditText name,EditText price,
                                             EditText stock,EditText cat,EditText desc,
                                             String raw,String curName,String curPrice,
                                             String curStock,String curCat,String curDesc){
        try{
            String s=jsonText.trim();
            int a=s.indexOf("{"),b=s.lastIndexOf("}");
            if(a<0||b<a)return false;
            s=s.substring(a,b+1);
            org.json.JSONObject o=new org.json.JSONObject(s);
            String n=o.optString("nombre","").trim();
            String c=o.optString("categoria","").trim();
            String d=o.optString("descripcion","").trim();

            String rawLower=raw.toLowerCase(new Locale("es","PE"));
            boolean rawMentionsPrice=rawLower.matches(".*\\b(precio|soles|sol|cuesta|vale|costo|s\\/)\\b.*");
            boolean rawMentionsStock=rawLower.matches(".*\\b(stock|unidad|unidades|quedan|hay|cant|cantidad|piezas|paquetes)\\b.*");
            boolean rawMentionsName=rawLower.matches(".*\\b(nombre|llama|llamar|cambia el nombre|ponle de nombre)\\b.*");

            // --- Nombre ---
            if(!n.isEmpty()){
                boolean isPlaceholder=n.equalsIgnoreCase("stock") || n.equalsIgnoreCase("precio")
                        || n.equalsIgnoreCase("producto") || n.matches("(?i)^(stock|precio|unidad(es)?).*");
                if(!curName.isEmpty() && !rawMentionsName && (rawMentionsStock || rawMentionsPrice) && isPlaceholder){
                    // Conservamos curName intacto
                }else if(!curName.isEmpty() && !rawMentionsName && rawMentionsStock && !rawMentionsPrice && !n.equalsIgnoreCase(curName)){
                    // Si el usuario solo dictó stock y la IA cambió el nombre sin que el usuario lo mencionara, conservamos curName
                    boolean userMentionedPart=false;
                    for(String w:n.toLowerCase().split("\\s+")){
                        if(w.length()>3 && rawLower.contains(w)){userMentionedPart=true;break;}
                    }
                    if(userMentionedPart) name.setText(n);
                }else{
                    name.setText(n);
                }
            }

            // --- Categoría ---
            if(!c.isEmpty()){
                cat.setText(c);
            }

            // --- Descripción ---
            if(!d.isEmpty()&&desc!=null){
                desc.setText(d);
            }

            // --- Precio ---
            if(o.has("precio")&&!o.isNull("precio")){
                double p=o.optDouble("precio",-1);
                if(p>0){
                    String pStr=(p==(long)p)?String.valueOf((long)p):String.valueOf(p);
                    price.setText(pStr);
                }else if(p==0){
                    if(curPrice.isEmpty() || rawLower.contains("cero") || rawLower.contains("gratis")){
                        price.setText("0");
                    }
                    // Si curPrice ya tenía un valor y el nuevo dictado fue solo de stock, NO se borra
                }
            }

            // --- Stock ---
            if(o.has("stock")&&!o.isNull("stock")){
                int st=o.optInt("stock",-1);
                if(st>=0){
                    if(st>0 || curStock.isEmpty() || rawMentionsStock || rawLower.contains("cero") || rawLower.contains("sin stock")){
                        stock.setText(String.valueOf(st));
                    }
                }
            }

            toast("✅ Datos actualizados. Revisa y guarda.");
            return true;
        }catch(Exception e){return false;}
    }



    private void saveCatalogProduct(String n,String c,double p,int s,String ds){
        int id=1;for(Product x:products)id=Math.max(id,x.id+1);
        Product np=new Product(id,n,c,p,s,isCafe()?R.drawable.product_cafe_grano:R.drawable.product_hammer);
        np.desc=ds;
        np.photo=pendingCatRef;np.catalogImage=pendingCatImage;
        try{
            if(pendingCatRef!=null)np.photoPath=saveInternalBitmap(pendingCatRef,"foto_"+id+".jpg");
            if(pendingCatImage!=null)np.catalogPath=saveInternalBitmap(pendingCatImage,"catalogo_"+id+".jpg");
        }catch(Exception e){toast("Guardé el producto, pero no las fotos: "+e.getMessage());}
        products.add(0,np);
        saveData();show("Inventario");
        pendingCatRef=null;pendingCatImage=null;
        toast("✅ "+n+" añadido con "+s+" en inventario");
    }

    private String saveInternalBitmap(Bitmap b,String file) throws Exception{
        File dir=new File(getFilesDir(),"catalogo");
        if(!dir.exists())dir.mkdirs();
        File f=new File(dir,file);
        java.io.FileOutputStream o=new java.io.FileOutputStream(f);
        b.compress(Bitmap.CompressFormat.JPEG,88,o);
        o.close();
        return f.getAbsolutePath();
    }

    /* ---- Rellena el formulario con lo que la IA detectó en la foto ---- */

    private void precacheCatalogInfo(EditText name,EditText price,EditText stock,
                                     EditText cat,EditText desc){
        if(pendingCatInfo==null||pendingCatInfo.isEmpty())return;
        try{
            String s=pendingCatInfo.trim();
            int a=s.indexOf("{"),b=s.lastIndexOf("}");
            if(a<0||b<a)return;
            org.json.JSONObject o=new org.json.JSONObject(s.substring(a,b+1));
            String n=o.optString("nombre","").trim();
            String c=o.optString("categoria","").trim();
            String d=o.optString("descripcion","").trim();
            if(!n.isEmpty())name.setText(n);
            if(!c.isEmpty())cat.setText(c);
            if(!d.isEmpty())desc.setText(d);
            if(o.has("precio")&&!o.isNull("precio")){
                double p=o.optDouble("precio",-1);
                if(p>0)price.setText(String.valueOf(p));
            }
        }catch(Exception ignored){}
    }

    private void openCatalogDataForm(){
        final BottomSheetDialog dialog=new BottomSheetDialog(this);
        // El formulario no se cierra por accidente: ni tocando fuera ni con el
        // botón atrás. Solo sale guardando el producto o con la X / Cancelar.
        // Antes, un toque al borde descartaba todo lo que la IA había leído.
        dialog.setCancelable(false);
        dialog.setCanceledOnTouchOutside(false);
        currentCatalogDialog=dialog;
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(20),dp(12),dp(20),dp(8));
        panel.setBackground(Glass.glassCard(this,Color.WHITE,24,1f));

        View handle=new View(this);
        handle.setBackground(round(LINE,dp(3)));
        LinearLayout handleRow=new LinearLayout(this);
        handleRow.setGravity(Gravity.CENTER);
        handleRow.addView(handle,new LinearLayout.LayoutParams(dp(36),dp(5)));
        panel.addView(handleRow,params(-1,dp(18),0,0,0,dp(8)));

        LinearLayout titleRow=new LinearLayout(this);
        titleRow.setOrientation(LinearLayout.HORIZONTAL);
        titleRow.setGravity(Gravity.CENTER_VERTICAL);
        titleRow.addView(label("Revisar producto",22,INK,true),new LinearLayout.LayoutParams(0,-2,1f));
        TextView closeBtn=label("✕",20,MUTED,true);
        closeBtn.setGravity(Gravity.CENTER);
        closeBtn.setBackground(Glass.circleWithBorder(this,WHITE,LINE,18));
        closeBtn.setContentDescription("Cerrar sin guardar");
        closeBtn.setOnClickListener(v->dialog.dismiss());
        titleRow.addView(closeBtn,new LinearLayout.LayoutParams(dp(36),dp(36)));
        panel.addView(titleRow,params(-1,-2,0,0,0,dp(3)));
        panel.addView(label("La IA sugirió estos datos. Confirma o corrige antes de guardar.",14,MUTED,false),
                params(-1,-2,0,0,0,dp(12)));

        ScrollView sc=new ScrollView(this);
        sc.setFillViewport(false);
        sc.setClipToPadding(false);
        LinearLayout content=new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(0,0,0,dp(10));

        com.google.android.material.card.MaterialCardView photoCard=
                new com.google.android.material.card.MaterialCardView(this);
        photoCard.setCardBackgroundColor(PAPER);
        photoCard.setRadius(dp(12));
        photoCard.setCardElevation(dp(1));
        photoCard.setStrokeColor(INK);
        photoCard.setStrokeWidth(dp(2));
        ImageView prev=new ImageView(this);
        prev.setAdjustViewBounds(true);
        prev.setScaleType(ImageView.ScaleType.FIT_CENTER);
        prev.setBackgroundColor(PAPER);
        prev.setPadding(dp(12),dp(8),dp(12),dp(8));
        if(pendingCatImage!=null){
            prev.setImageBitmap(pendingCatImage);
            prev.setContentDescription("Foto de catálogo generada con IA");
        }else if(pendingCatRef!=null){
            prev.setImageBitmap(pendingCatRef);
            prev.setContentDescription("Foto original del producto");
        }else{
            prev.setImageResource(R.drawable.ic_camera_24);
            prev.setColorFilter(CORP_BLUE);
            prev.setContentDescription("Aún no se añadió una foto");
        }
        photoCard.addView(prev,new FrameLayout.LayoutParams(-1,dp(148)));
        content.addView(photoCard,params(-1,-2,0,0,0,dp(8)));
        TextView photoCaption=label(pendingCatImage!=null?"Foto mejorada con IA":"Foto de referencia",
                13,CORP_BLUE,true);
        content.addView(photoCaption,params(-1,-2,0,0,0,dp(5)));

        final EditText name=new EditText(this);
        final EditText price=new EditText(this);
        price.setInputType(android.text.InputType.TYPE_CLASS_NUMBER|android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);
        final EditText stock=new EditText(this);
        stock.setInputType(android.text.InputType.TYPE_CLASS_NUMBER);
        final EditText cat=new EditText(this);
        final EditText desc=new EditText(this);
        desc.setMinLines(2);
        desc.setSingleLine(false);

        activeCatName=name;
        activeCatPrice=price;
        activeCatStock=stock;
        activeCatCat=cat;
        activeCatDesc=desc;

        dialog.setOnDismissListener(d->{
            if(currentCatalogDialog==dialog){
                currentCatalogDialog=null;
                activeCatName=null;
                activeCatPrice=null;
                activeCatStock=null;
                activeCatCat=null;
                activeCatDesc=null;
            }
        });

        addLabeledField(content,"Nombre del producto",isCafe()?"Ej.: Café Bourbon 250g":"Ej.: Martillo de uña",name);
        addLabeledField(content,"Precio en soles (S/)","Ej.: 28.5",price);
        addLabeledField(content,"Stock inicial","Ej.: 10",stock);
        addLabeledField(content,"Categoría",isCafe()?"Ej.: Café en Grano":"Ej.: Herramientas",cat);
        addLabeledField(content,"Descripción corta (opcional)",isCafe()?"Ej.: Café de especialidad en grano entero":"Ej.: Martillo con mango de fibra",desc);
        sc.addView(content,new FrameLayout.LayoutParams(-1,-2));
        panel.addView(sc,new LinearLayout.LayoutParams(-1,0,1f));
        precacheCatalogInfo(name,price,stock,cat,desc);

        View divider=new View(this);
        divider.setBackgroundColor(LINE);
        panel.addView(divider,new LinearLayout.LayoutParams(-1,dp(1)));

        LinearLayout footer=new LinearLayout(this);
        footer.setOrientation(LinearLayout.VERTICAL);
        footer.setPadding(0,dp(10),0,dp(4));
        LinearLayout actions=new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        MaterialButton dictate=materialActionButton("Dictar",R.drawable.ic_mic_24,false);
        MaterialButton save=materialActionButton("Guardar",R.drawable.ic_add_24,true);
        actions.addView(dictate,new LinearLayout.LayoutParams(0,-2,1f));
        LinearLayout.LayoutParams saveLp=new LinearLayout.LayoutParams(0,-2,1f);
        saveLp.leftMargin=dp(8);
        actions.addView(save,saveLp);
        footer.addView(actions,new LinearLayout.LayoutParams(-1,-2));

        MaterialButton cancel=new MaterialButton(this);
        cancel.setText("Cancelar");
        cancel.setTextSize(14);
        cancel.setAllCaps(false);
        cancel.setMinHeight(dp(44));
        cancel.setInsetTop(0);
        cancel.setInsetBottom(0);
        cancel.setCornerRadius(dp(14));
        cancel.setBackgroundTintList(ColorStateList.valueOf(Color.TRANSPARENT));
        cancel.setTextColor(MUTED);
        cancel.setRippleColor(ColorStateList.valueOf(Glass.withAlpha(CORP_BLUE,0.10f)));
        footer.addView(cancel,new LinearLayout.LayoutParams(-1,dp(44)));
        panel.addView(footer,new LinearLayout.LayoutParams(-1,-2));

        dictate.setOnClickListener(v->fillCatalogFormByVoice(name,price,stock,cat,desc));
        cancel.setOnClickListener(v->dialog.dismiss());
        save.setOnClickListener(v->{
            String n=name.getText().toString().trim();
            if(n.isEmpty()){
                name.setError("Escribe el nombre del producto");
                name.requestFocus();
                sc.post(()->sc.smoothScrollTo(0,0));
                return;
            }
            double p=0;
            try{p=Double.parseDouble(price.getText().toString().trim().replace(",","."));}
            catch(Exception ignored){}
            int quantity=0;
            try{quantity=Integer.parseInt(stock.getText().toString().trim());}
            catch(Exception ignored){}
            String category=cat.getText().toString().trim();
            if(category.isEmpty())category="General";
            String description=desc.getText().toString().trim();
            dialog.dismiss();
            if(currentCatalogDialog==dialog){
                currentCatalogDialog=null;
                activeCatName=null;
                activeCatPrice=null;
                activeCatStock=null;
                activeCatCat=null;
                activeCatDesc=null;
            }
            saveCatalogProduct(n,category,p,Math.max(0,quantity),description);
        });

        dialog.setContentView(panel);
        dialog.setOnShowListener(ignored->{
            View sheet=dialog.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if(sheet!=null){
                ViewGroup.LayoutParams sheetParams=sheet.getLayoutParams();
                sheetParams.height=(int)(getResources().getDisplayMetrics().heightPixels*0.90f);
                sheet.setLayoutParams(sheetParams);
                BottomSheetBehavior<View> behavior=BottomSheetBehavior.from(sheet);
                behavior.setSkipCollapsed(true);
                behavior.setState(BottomSheetBehavior.STATE_EXPANDED);
            }
        });
        dialog.show();
        if(dialog.getWindow()!=null){
            dialog.getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        }
        Glass.dialogEnter(panel);
    }

    /**
     * Añade al panel una etiqueta fija + su campo con tipografía grande.
     */
    private void addLabeledField(LinearLayout panel,String labelText,String hint,EditText field){
        TextView lb=label(labelText,16,CORP_BLUE,true);
        panel.addView(lb,params(-1,-2,0,dp(8),0,dp(6)));
        field.setHint(hint);
        field.setTextSize(17);
        field.setTextColor(INK);
        field.setHintTextColor(MUTED);
        field.setPadding(dp(14),dp(12),dp(14),dp(12));
        field.setBackground(Glass.glassCard(this,Color.WHITE,14,1f));
        panel.addView(field,params(-1,-2,0,0,0,dp(6)));
    }

    /* ---------- Añadir producto nuevo con foto → imagen de catálogo ---------- */

    private void openAddProduct(){
        photoPurpose="producto";
        saveCameraState();
        final String[] opts={"📷  Tomar foto del producto","🖼  Elegir de la galería"};
        new android.app.AlertDialog.Builder(this)
                .setTitle("Nuevo producto: foto primero")
                .setItems(opts,(d,w)->{if(w==0)launchCamera();else galleryLauncher.launch("image/*");}).show();
    }

    private void handleCatalogPhoto(Bitmap bmp){
        photoPurpose="nota";
        saveCameraState();
        pendingCatRef=bmp;
        pendingCatImage=null;
        pendingCatInfo=null;

        // Interruptor de Configuración. Apagado (por defecto) la app se queda
        // con la foto real: cero costo de generación y el producto no se altera.
        final boolean generarImagen=ConfiguracionNegocio.generadorImagenesActivo(this);

        catOverlay=new LoadingOverlay(this);
        catOverlay.show("Foto recibida. Preparando…");
        catOverlay.update(generarImagen
                ?"La IA está leyendo tu producto…"
                :"La IA está leyendo tu producto. Usaré tu foto tal cual.");

        // Dos tareas: leer el producto (gratis) y, solo si está encendido el
        // interruptor, crear la imagen de catálogo (de pago).
        final boolean[] done=new boolean[2];
        done[1]=!generarImagen;   // sin generador, esa tarea ya está resuelta
        final Runnable[] check={null};
        check[0]=()->{
            if(done[0]&&done[1]){
                runOnUiThread(()->{
                    if(catOverlay!=null){
                        catOverlay.update("¡Listo! Revisa los datos.");
                        catOverlay.dismiss();
                    }
                    openCatalogDataForm();
                });
            }
        };
 
        // 1) Análisis de la foto -> JSON estructurado (clave GRATIS).
        String analysisPrompt="Analiza esta FOTO de un producto de una tienda. "+
                "Devuelve SOLO un JSON con estas claves: "+
                "{\"nombre\":\"\",\"categoria\":\"\",\"precio\":0,\"descripcion\":\"\"}. "+
                "Reglas: nombre = nombre corto del producto en español. "+
                "categoria = una categoría corta en español que agrupe el producto "+
                "(por ejemplo: Herramientas, Pinturas, Accesorios). "+
                "precio = precio de mercado sugerido en soles (número, sin S/). "+
                "descripcion = una frase corta (máx 90 caracteres) describiendo el producto para el catálogo.";
        GeminiClient.generateStructured(analysisPrompt,bmp,new GeminiClient.Callback(){
            @Override public void onSuccess(String jsonText){
                pendingCatInfo=jsonText;
                done[0]=true;
                if(generarImagen){
                    runOnUiThread(()->{if(catOverlay!=null)catOverlay.update("Datos detectados. Creando la imagen de catálogo…");});
                }
                check[0].run();
            }
            @Override public void onError(final String message){
                done[0]=true;
                check[0].run();
            }
        });

        // 2) Imagen de catálogo (clave de PAGO).
        // Gemini es el único proveedor que acepta la foto como referencia
        // (imagen a imagen) y devuelve el MISMO producto limpio. Cloudflare
        // Workers AI no tiene img2img: ignora la foto y genera otra cosa.
        if(!generarImagen)return;

        String imgPrompt="Foto de producto para catálogo de "+(isCafe()?"cafetería y café de especialidad":"ferretería")+" en Perú. "+
                "Genera una imagen de estudio limpia del MISMO producto de la foto de referencia: "+
                "fondo claro uniforme, buena luz, encuadre centrado, aspecto profesional de tienda. "+
                "No agregues texto ni marcas de agua.";
        GeminiClient.generateImageFromImage(bmp,imgPrompt,new GeminiClient.ImageCallback(){
            @Override public void onSuccess(Bitmap bitmap){
                pendingCatImage=bitmap;
                done[1]=true;
                // El consumo y su costo los reporta GeminiClient al leer los
                // tokens de la respuesta: aquí solo se cuenta la tarea.
                check[0].run();
            }
            @Override public void onError(final String message){
                pendingCatImage=null;
                done[1]=true;
                runOnUiThread(()->toast("No pude generar la imagen. Usaré tu foto."));
                check[0].run();
            }
        });
    }
 
    /* ---------- Comparar lista del cliente con el inventario ---------- */

    private void compareClientList(String text){
        // Camino de respaldo: reusa el cruce con inventario (exactos/similares/faltan).
        java.util.ArrayList<String> pedidos=new java.util.ArrayList<>();
        for(String line:text.split("\\r?\\n")){
            String l=line.trim();
            if(l.isEmpty())continue;
            String[] parts=l.split("\\|");
            if(parts.length>=2&&!parts[1].trim().isEmpty()){
                pedidos.add(parts[0].trim()+"|"+parts[1].trim());
            }else{
                pedidos.add("1|"+l);
            }
        }
        if(pedidos.isEmpty()){toast("No entendí la lista. Intenta con otra foto.");return;}
        reportClientList(pedidos,"");
    }

    private void printReport(){
        UIUtils.showLoading(this,"Preparando impresión…");
        new Thread(()->{
            final java.util.List<Sale> week=new java.util.ArrayList<>();
            long now=System.currentTimeMillis();
            for(Sale s:sales)if(now-s.when<7L*86400000L)week.add(s);
            ReportPdf.build(week,salesWeekTotal(),"la última semana",new ReportPdf.Done(){
                @Override public void onOk(final java.io.File file){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        doPrintPdf(file);
                    });
                }
                @Override public void onError(final String message){
                    runOnUiThread(()->{UIUtils.hideLoading(MainActivity.this);toast("No pude crear el PDF. "+message);});
                }
            });
        }).start();
    }

    private void doPrintPdf(final java.io.File file){
        android.print.PrintManager pm=(android.print.PrintManager)getSystemService(PRINT_SERVICE);
        if(pm==null){toast("Este teléfono no soporta impresión");return;}
        try{
            pm.print("Reporte de ventas",new FilePdfAdapter(file),null);
        }catch(Exception e){toast("No pude imprimir: "+e.getMessage());}
    }

    /** Pregunta el período (día / semana / mes) antes de exportar el PDF de ventas. */
    private void exportPdf(final boolean openAfter){
        new android.app.AlertDialog.Builder(this)
                .setTitle("¿De qué período quieres el reporte?")
                .setItems(new String[]{"📅  Un día (hoy)","🗓  Una semana","📆  Un mes"},(d,w)->{
                    long window;
                    switch(w){
                        case 1: window=7L*86400000L; break;
                        case 2: window=30L*86400000L; break;
                        default: window=86400000L;
                    }
                    exportSalesPdf(window,openAfter);
                })
                .setNegativeButton("Cancelar",null)
                .show();
    }

    private void exportSalesPdf(final long windowMs,final boolean openAfter){
        UIUtils.showLoading(this,openAfter?"Generando archivo PDF…":"Preparando PDF…");
        new Thread(()->{
            final java.util.List<Sale> sel=new java.util.ArrayList<>();
            long now=System.currentTimeMillis();
            double total=0;
            for(Sale s:sales)if(now-s.when<windowMs){sel.add(s);total+=s.total;}
            final double grand=total;
            final String periodo=windowMs<=86400000L?"un día":(windowMs<=7L*86400000L?"una semana":"un mes");
            ReportPdf.build(sel,grand,periodo,new ReportPdf.Done(){
                @Override public void onOk(final java.io.File file){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        if(openAfter)openPdfFile(file,"Abrir reporte en PDF");
                        else sharePdfChooser(file,"Reporte de ventas · "+storeName(),
                                "Te comparto el reporte de ventas de "+periodo+".");
                    });
                }
                @Override public void onError(final String message){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        toast("No pude crear el PDF. "+message);
                    });
                }
            });
        }).start();
    }

    /** Comparte un PDF por el selector del sistema (WhatsApp, Drive, correo…). */
    private void sharePdfChooser(java.io.File file,String subject,String text){
        compartirArchivo(file,"application/pdf",subject,text);
    }

    /** Comparte cualquier archivo por el selector del sistema (WhatsApp incluido). */
    private void compartirArchivo(java.io.File file,String mime,String subject,String text){
        try{
            android.net.Uri uri=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",file);
            Intent i=new Intent(Intent.ACTION_SEND);
            i.setType(mime);
            i.putExtra(Intent.EXTRA_STREAM,uri);
            i.putExtra(Intent.EXTRA_SUBJECT,subject);
            i.putExtra(Intent.EXTRA_TEXT,text);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            try{startActivity(Intent.createChooser(i,"Compartir archivo"));}
            catch(Exception e){toast("No pude compartir: "+e.getMessage());}
        }catch(Exception e){toast("No pude compartir: "+e.getMessage());}
    }

    /**
     * Empaqueta inventario, fotos y ventas en un ZIP y lo comparte.
     * Es el camino para mover el catálogo a otro equipo sin volver a cargarlo.
     */
    private void exportInventoryZip(){
        if(products==null||products.isEmpty()){
            toast("El inventario está vacío.");
            return;
        }
        UIUtils.showLoading(this,"Empaquetando el inventario…");
        new Thread(()->{
            try{
                final java.util.List<Product> productosSnapshot=new java.util.ArrayList<>(products);
                final java.util.List<Sale> ventasSnapshot=new java.util.ArrayList<>(sales);
                final java.io.File zip=ExportadorInventario.exportar(
                        MainActivity.this,productosSnapshot,ventasSnapshot,
                        storeName(),isCafe()?"cafe":"personalizado",true,true);
                runOnUiThread(()->{
                    UIUtils.hideLoading(MainActivity.this);
                    compartirArchivo(zip,"application/zip",
                            "Inventario · "+storeName(),
                            "Te comparto el inventario completo de "+storeName()+" con sus fotos.");
                });
            }catch(final Exception e){
                runOnUiThread(()->{
                    UIUtils.hideLoading(MainActivity.this);
                    toast("No pude exportar. "+e.getMessage());
                });
            }
        }).start();
    }

    /** 📦 Exporta TODO el inventario a PDF (con fotos miniatura) y ofrece abrirlo o compartirlo. */
    private void exportInventoryPdf(){
        if(products==null||products.isEmpty()){
            toast("El inventario está vacío.");
            return;
        }
        UIUtils.showLoading(this,"Generando el PDF del inventario…");
        new Thread(()->{
            final java.util.List<Product> snapshot=new java.util.ArrayList<>(products);
            InventoryPdf.build(snapshot,new InventoryPdf.Done(){
                @Override public void onOk(final java.io.File file){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        askOpenOrShare(file);
                    });
                }
                @Override public void onError(final String message){
                    runOnUiThread(()->{
                        UIUtils.hideLoading(MainActivity.this);
                        toast("No pude crear el PDF. "+message);
                    });
                }
            });
        }).start();
    }

    /** Diálogo tras generar el PDF: abrirlo o compartirlo por donde el usuario elija. */
    private void askOpenOrShare(final java.io.File file){
        new android.app.AlertDialog.Builder(this)
                .setTitle("📄  PDF del inventario listo")
                .setMessage("¿Qué quieres hacer con el archivo?")
                .setItems(new String[]{"📂  Abrir el PDF","📤  Compartir…"},(d,w)->{
                    if(w==0)openPdfFile(file,"Abrir inventario en PDF");
                    else sharePdfChooser(file,"Inventario completo · "+storeName(),
                            "Te comparto el inventario completo de "+storeName()+".");
                })
                .setNegativeButton("Cerrar",null)
                .show();
    }

    /** Selector horizontal compacto de 7 días, con selección tonal y resumen por fecha. */
    private void weeklyStrip(){
        final java.util.Calendar hoy=java.util.Calendar.getInstance();
        java.text.SimpleDateFormat f=new java.text.SimpleDateFormat("EEE",new Locale("es","PE"));
        java.text.SimpleDateFormat dayNum=new java.text.SimpleDateFormat("d",new Locale("es","PE"));
        java.text.SimpleDateFormat full=new java.text.SimpleDateFormat("EEEE d 'de' MMMM",new Locale("es","PE"));

        LinearLayout head=new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL);
        head.addView(label(selectedDay==null?"Últimos 7 días":"Día seleccionado",18,INK,true),
                new LinearLayout.LayoutParams(0,-2,1));
        if(selectedDay!=null){
            TextView clear=label("✕  Ver hoy",15,INK,true);
            clear.setPadding(dp(14),dp(8),dp(14),dp(8));
            clear.setBackground(Glass.glassGold(this,16));
            clear.setOnClickListener(v->{Glass.pressBounce(v);selectedDay=null;body.removeAllViews();salesPage();});
            head.addView(clear);
        }
        body.addView(head,params(-1,-2,0,dp(4),0,dp(10)));

        android.widget.HorizontalScrollView sc=new android.widget.HorizontalScrollView(this);
        sc.setHorizontalScrollBarEnabled(false);
        sc.setClipToPadding(false);

        LinearLayout strip=new LinearLayout(this);
        strip.setOrientation(LinearLayout.HORIZONTAL);
        for(int i=6;i>=0;i--){
            final java.util.Calendar d=(java.util.Calendar)hoy.clone();
            d.add(java.util.Calendar.DAY_OF_YEAR,-i);
            String key=dayKey(d);
            double t=salesDayTotal(d.getTime());
            boolean isToday=(i==0);
            boolean isSel=selectedDay==null ? isToday : key.equals(selectedDay);

            LinearLayout col=new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            col.setGravity(Gravity.CENTER);
            col.setPadding(dp(6),dp(8),dp(6),dp(8));
            col.setBackground(isSel?Glass.corpBlueButton(this,16)
                    :(isToday?Glass.glassGold(this,16):Glass.glassCard(this,Color.WHITE,16,1f)));
            col.setClipToOutline(true);
            col.setForeground(Glass.rippleForeground(this,16));
            col.setClickable(true);
            col.setFocusable(true);

            String dayLabelStr=DictationEngine.capitalize(f.format(d.getTime()).replace(".",""))+" "+dayNum.format(d.getTime());
            col.setContentDescription(dayLabelStr+", S/ "+money(t)+(isToday?", hoy":"")+", filtrar ventas de ese día");
            col.addView(label(dayLabelStr,12,isSel?PLATE_ACCENT:MUTED,true));
            col.addView(label("S/ "+money(t),13,isSel?WHITE:INK,true),params(-2,-2,0,dp(4),0,dp(2)));
            col.addView(label(isToday?"Hoy":" ",11,isSel?PLATE_ACCENT:INK,true));

            LinearLayout.LayoutParams colLp=params(dp(82),-2,0,dp(2),dp(6),dp(4));
            strip.addView(col,colLp);
            Glass.animateInStaggered(col,6-i);
            col.setOnClickListener(v->{
                Glass.chipSelect(col);
                selectedDay=key;
                body.removeAllViews();
                salesPage();
                toast(full.format(d.getTime()));
            });
        }
        sc.addView(strip);
        sc.post(()->sc.fullScroll(View.FOCUS_RIGHT));
        body.addView(sc,params(-1,-2,0,0,0,dp(8)));

        // Resumen del periodo mostrado con tipografía legible.
        String note;
        if(selectedDay==null){
            note="Semana S/ "+money(salesWeekTotal())+" · Toca un día para filtrar";
        }else{
            java.util.Date sel=parseDayKey(selectedDay);
            int cnt=salesDayCount(sel);
            note=DictationEngine.capitalize(full.format(sel))+" · S/ "+money(salesDayTotal(sel))
                    +" · "+cnt+" venta"+(cnt==1?"":"s");
        }
        body.addView(label(note,13,MUTED,false),params(-1,-2,0,dp(2),0,dp(10)));
    }

    /* ---------- Selección de día ---------- */

    private String dayKey(java.util.Calendar c){
        return new java.text.SimpleDateFormat("yyyy-MM-dd",Locale.US).format(c.getTime());
    }

    private java.util.Date parseDayKey(String key){
        try{
            return new java.text.SimpleDateFormat("yyyy-MM-dd",Locale.US).parse(key);
        }catch(Exception e){return new java.util.Date();}
    }

    private void reportButtons(){
        body.addView(label("Comparte tu reporte",18,INK,true),params(-1,-2,0,dp(8),0,dp(8)));
        LinearLayout row=new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);

        MaterialButton btnShare=materialActionButton("Compartir",R.drawable.ic_share_24,true);
        LinearLayout.LayoutParams shareLp=new LinearLayout.LayoutParams(0,-2,1f);
        shareLp.rightMargin=dp(6);
        row.addView(btnShare,shareLp);
        btnShare.setOnClickListener(v->exportPdf(false));

        MaterialButton btnPdf=materialActionButton("Exportar PDF",R.drawable.ic_file_24,false);
        LinearLayout.LayoutParams pdfLp=new LinearLayout.LayoutParams(0,-2,1f);
        pdfLp.leftMargin=dp(6);
        row.addView(btnPdf,pdfLp);
        btnPdf.setOnClickListener(v->exportAndOpenPdf());

        body.addView(row,params(-1,-2,0,0,0,dp(8)));
    }

    private void exportAndOpenPdf(){
        exportPdf(true);
    }

    private void openPdfFile(java.io.File file,String chooserTitle){
        try{
            android.net.Uri uri=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",file);
            Intent viewIntent=new Intent(Intent.ACTION_VIEW);
            viewIntent.setDataAndType(uri,"application/pdf");
            viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(Intent.createChooser(viewIntent,chooserTitle));
            toast("📄 PDF generado con éxito");
        }catch(Exception e){
            sharePdfChooser(file,"PDF · "+storeName(),"Te comparto el PDF.");
        }
    }

    /* ---------- Reporte semanal + exportar / imprimir / WhatsApp ---------- */

    private double salesDayTotal(java.util.Date day){
        java.util.Calendar c=java.util.Calendar.getInstance();
        c.setTime(day);c.set(java.util.Calendar.HOUR_OF_DAY,0);
        c.set(java.util.Calendar.MINUTE,0);c.set(java.util.Calendar.SECOND,0);
        c.set(java.util.Calendar.MILLISECOND,0);
        long from=c.getTimeInMillis();long to=from+86400000L;
        double t=0;for(Sale s:sales)if(s.when>=from&&s.when<to)t+=s.total;
        return t;
    }

    private double salesWeekTotal(){
        double t=0;long now=System.currentTimeMillis();
        for(Sale s:sales)if(now-s.when<7L*86400000L)t+=s.total;
        return t;
    }

    private int salesDayCount(){
        return salesDayCount(new java.util.Date());
    }

    /** Ventas de un día concreto (misma lógica de franja que salesDayTotal). */
    private int salesDayCount(java.util.Date day){
        java.util.Calendar c=java.util.Calendar.getInstance();
        c.setTime(day);c.set(java.util.Calendar.HOUR_OF_DAY,0);
        c.set(java.util.Calendar.MINUTE,0);c.set(java.util.Calendar.SECOND,0);
        c.set(java.util.Calendar.MILLISECOND,0);
        long from=c.getTimeInMillis();long to=from+86400000L;
        int n=0;for(Sale s:sales)if(s.when>=from&&s.when<to)n++;
        return n;
    }


    /* ---------- Registrar venta por texto ---------- */
    private void openTextSale(){
        LinearLayout panel=new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(22),dp(20),dp(22),dp(20));
        panel.setBackground(Glass.glassCard(this,PAPER,26,1f));
        panel.addView(label("Escribe tu venta",22,INK,true),params(-1,-2,0,0,0,dp(6)));
        panel.addView(label(isCafe()?"Ej.: 2 cappuccinos, 1 latte y un croissant":"Ej.: 3 martillos, 2 clavos y un foco",16,MUTED,false),params(-1,-2,0,0,0,dp(14)));
        final EditText input=new EditText(this);
        input.setTextSize(17);
        input.setTextColor(INK);
        input.setHintTextColor(MUTED);
        input.setHint("cantidad y producto…");
        input.setSingleLine(false);
        input.setMinLines(2);
        input.setPadding(dp(14),dp(12),dp(14),dp(12));
        input.setBackground(Glass.glassCard(this,WHITE,14,1f));
        panel.addView(input,params(-1,-2,0,0,0,dp(10)));
        final TextView assistant=label("✍️ Escribe lo que vendiste y toca 「Anotar」.",15,CORP_BLUE,true);
        assistant.setPadding(dp(2),dp(4),dp(2),dp(4));
        panel.addView(assistant,params(-1,-2,0,0,0,dp(6)));
        final android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
                .setView(panel)
                .setPositiveButton("Anotar",null)
                .setNegativeButton("Cancelar",null)
                .create();
        d.setOnShowListener(dd->{
            d.getButton(android.app.AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
                String t=input.getText().toString().trim();
                if(t.isEmpty()){assistant.setText("✍️ Escribe algo primero.");return;}
                java.util.ArrayList<String> found=matchProducts(t);
                if(found.isEmpty()){
                    assistant.setText("🔎 No encontré esos productos. Usa los nombres del inventario.");
                    return;
                }
                AiLog.add("Texto","OK","Venta escrita: "+android.text.TextUtils.join(", ",found));
                assistant.setText("✅ Anoté: "+android.text.TextUtils.join(", ",found)+"  ·  Toca 「Anotar」 para terminar.");
                updateCart();
                d.dismiss();
                toast("Anoté: "+android.text.TextUtils.join(", ",found));
            });
        });
        d.show();
        Glass.dialogEnter(panel);
        if(d.getWindow()!=null){
            d.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
            d.getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*0.94),-2);
        }
    }


    @Override public void onDestroy(){stopListening();stopLiveConversation();try{if(tts!=null){tts.stop();tts.shutdown();tts=null;}}catch(Exception ignored){}super.onDestroy();}
    @Override public void onPause(){super.onPause();if(liveClient!=null&&liveClient.isConnected()){/* la sesión sigue si el diálogo está visible */}}
    @Override protected void onStop(){super.onStop();if(isFinishing())stopLiveConversation();}
}
