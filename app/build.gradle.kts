import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

// Lee local.properties (fuera de control de versiones) para inyectar las claves
// de Gemini en BuildConfig. Así el código fuente NUNCA contiene secretos.
val localProps = Properties().apply {
    val f = rootProject.file("local.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun secret(name: String): String =
    (localProps.getProperty(name) ?: System.getenv(name) ?: "").trim()

// Backend al que apunta cada build. El release habla con producción y el debug
// con el servidor local, para probar sin tocar datos reales. 10.0.2.2 es el
// "localhost" del emulador; en un teléfono físico hay que poner la IP de la PC.
val apiUrlProd = (localProps.getProperty("MINIAPP_API_URL_PROD")
    ?: System.getenv("MINIAPP_API_URL_PROD")
    ?: "https://cea-crm-backend-914895036295.southamerica-east1.run.app").trim()
val apiUrlLocal = (localProps.getProperty("MINIAPP_API_URL_LOCAL")
    ?: System.getenv("MINIAPP_API_URL_LOCAL")
    ?: "http://10.0.2.2:8000").trim()

android {
    namespace = "com.example.miniapp"
    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = "com.example.miniapp"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        // Las claves llegan aquí desde local.properties o variables de entorno.
        // Si no existen, quedan en "" y la app lo avisa en vez de fallar.
        buildConfigField("String", "GEMINI_FREE_KEY", "\"${secret("GEMINI_FREE_KEY")}\"")
        buildConfigField("String", "GEMINI_PAID_KEY", "\"${secret("GEMINI_PAID_KEY")}\"")

        // Reporte de consumo al backoffice. Si la clave queda vacía, la app no
        // reporta nada y sigue funcionando igual.
        buildConfigField("String", "MINIAPP_API_URL", "\"$apiUrlProd\"")
        buildConfigField("String", "MINIAPP_IDENTIFICADOR", "\"${secret("MINIAPP_IDENTIFICADOR")}\"")
        buildConfigField("String", "MINIAPP_CLAVE_REPORTE", "\"${secret("MINIAPP_CLAVE_REPORTE")}\"")

        // Respaldo gratuito de texto cuando se agota el nivel de Gemini.
        buildConfigField("String", "GROQ_API_KEY", "\"${secret("GROQ_API_KEY")}\"")
        buildConfigField("String", "GROQ_MODEL", "\"${secret("GROQ_MODEL")}\"")
    }

    buildFeatures {
        buildConfig = true
    }

    // Keystore de release. Las credenciales pueden venir de local.properties
    // (RELEASE_STORE_FILE, RELEASE_STORE_PASSWORD, RELEASE_KEY_ALIAS,
    // RELEASE_KEY_PASSWORD) o de variables de entorno. Si no hay ninguna, el
    // build de release cae a la firma de debug.
    val releaseStoreFile = (localProps.getProperty("RELEASE_STORE_FILE")
        ?: System.getenv("RELEASE_STORE_FILE") ?: "").trim()
    val releaseStorePassword = (localProps.getProperty("RELEASE_STORE_PASSWORD")
        ?: System.getenv("RELEASE_STORE_PASSWORD") ?: "").trim()
    val releaseKeyAlias = (localProps.getProperty("RELEASE_KEY_ALIAS")
        ?: System.getenv("RELEASE_KEY_ALIAS") ?: "").trim()
    val releaseKeyPassword = (localProps.getProperty("RELEASE_KEY_PASSWORD")
        ?: System.getenv("RELEASE_KEY_PASSWORD") ?: "").trim()


    signingConfigs {
        if (releaseStoreFile.isNotEmpty() && releaseStorePassword.isNotEmpty()) {
            create("release") {
                storeFile = rootProject.file(releaseStoreFile)
                storePassword = releaseStorePassword
                keyAlias = releaseKeyAlias
                keyPassword = releaseKeyPassword
            }
        }
    }

    buildTypes {
        debug {
            // Los tests van contra el backend local.
            buildConfigField("String", "MINIAPP_API_URL", "\"$apiUrlLocal\"")
        }
        release {
            optimization {
                enable = true
                packageScope = setOf("androidx.**", "kotlin.**", "kotlinx.**")
            }
            // Firma con el keystore del proyecto (carpeta keys/, ignorada por git).
            // Si el keystore no está, se firma con la clave de debug para que el
            // build no falle en equipos sin credenciales de release.
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
            // Minificación y shrink de recursos para un APK más liviano.
            isMinifyEnabled = true
            isShrinkResources = true
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    // Lint vital (análisis bloqueante en release) requiere dependencias de lint
    // que no siempre están en caché offline. Se desactiva para que
    // `assembleRelease` funcione sin conexión.
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}

dependencies {
    implementation(libs.activity.ktx)
    implementation(libs.appcompat)
    implementation(libs.constraintlayout)
    implementation(libs.material)
    // WebSocket para la Gemini Live API (voz conversacional en vivo).
    implementation(libs.okhttp)
    testImplementation(libs.junit)
    androidTestImplementation(libs.espresso.core)
    androidTestImplementation(libs.ext.junit)
}