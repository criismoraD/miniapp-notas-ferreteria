#!/usr/bin/env python3
"""Serie «CEA EXPLICA» (GROUP CEA · Tesis 2): una locución por video → escenas para audio_prep.

    python tools/explica_seg.py cea2-problema [cea2-objetivos …]     (sin argumentos: los cinco)

Cada video se graba en una sola toma TTS (todas las escenas + la llamada final). Este script:
  1. alinea todas las palabras con align_words.alinear (DTW sin reconocimiento de voz),
  2. reparte las palabras entre las escenas (mismo corte de palabras que align_words),
  3. corta en el centro de la pausa entre escenas (audio_prep ajusta el corte al silencio más cercano),
  4. escribe tools/explica/<proyecto>.json con, por escena: id, text (lo que dice la voz), sub (texto de los
     subtítulos, p. ej. «TESIS» en mayúsculas), cut, marks (todas las palabras, claves como align_words, con
     _2, _3… si se repiten dentro de la escena) y words [[palabra visible, t], …] para los subtítulos.
Las correcciones manuales (palabras cortas o fundidas que el DTW ubica mal) van en FIX[proyecto][escena].
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align_words import alinear, clave  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'assets' / 'audio' / 'raw'
OUT = Path(__file__).resolve().parent / 'explica'
TOKEN = re.compile(r"[¿¡]?[\wáéíóúüñÁÉÍÓÚÜÑ]+[^\s\w]*")

EXPLICA = {
    'cea2-problema': ('ce2_problema.wav', [
        ('s1_gancho', '¿No sabes cómo formular el problema de tu tesis? Sigue estos tres pasos.', None),
        ('s2_identifica', 'Primero, identifica una situación real que necesite ser estudiada.', None),
        ('s3_pregunta', 'Segundo, convierte esa situación en una pregunta clara y específica. Por ejemplo: '
                        '¿cómo se relaciona la calidad del servicio con la satisfacción del cliente?', None),
        ('s4_coherencia', 'Tercero, verifica que tu objetivo general responda a esa pregunta y que ambos sean '
                          'coherentes.', None),
        ('s5_cta', 'Síguenos y guarda este video.', None),
    ]),
    'cea2-objetivos': ('ce2_objetivos.wav', [
        ('s1_gancho', '¿Confundes el objetivo general con los objetivos específicos? Mira esta diferencia.', None),
        ('s2_general', 'El objetivo general expresa el propósito principal de tu investigación.', None),
        ('s3_especificos', 'Los objetivos específicos descomponen ese propósito en acciones concretas que te '
                           'ayudarán a alcanzarlo.', None),
        ('s4_coherencia', 'Recuerda: los objetivos específicos deben contribuir al objetivo general y ser '
                          'coherentes con tu problema de investigación.', None),
        ('s5_cta', 'Síguenos para más videos.', None),
    ]),
    'cea2-metodologia': ('ce2_metodologia.wav', [
        ('s1_gancho', '¿Y si el jurado te pregunta por qué elegiste esa metodología? ¡No improvises!', None),
        ('s2_relaciona', 'Tu respuesta debe relacionar tus objetivos con los datos que necesitabas obtener.', None),
        ('s3_ejemplo', 'Por ejemplo: elegí un enfoque cuantitativo porque necesitaba medir la satisfacción de los '
                       'clientes mediante datos numéricos.', None),
        ('s4_justifica', 'Recuerda: justifica tu elección según los objetivos y las características reales de tu '
                         'investigación.', None),
        ('s5_cta', 'Comenta tesis para más información.', 'Comenta TESIS para más información.'),
    ]),
    'cea2-encuesta': ('ce2_encuesta.wav', [
        ('s1_gancho', '¿Necesitas aplicar una encuesta para tu tesis? Depende de lo que quieras investigar.', None),
        ('s2_encuesta', 'Si necesitas recoger respuestas estandarizadas para medir opiniones, características o '
                        'variables, una encuesta podría ser adecuada.', None),
        ('s3_entrevista', 'Pero si buscas comprender experiencias o conocer opiniones en profundidad, una '
                          'entrevista podría ser más apropiada.', None),
        ('s4_elige', 'La elección depende de tus objetivos, tu enfoque metodológico y la información que necesitas '
                     'obtener.', None),
        ('s5_cta', 'Síguenos y guarda este video.', None),
    ]),
    'cea2-jurado': ('ce2_jurado.wav', [
        ('s1_gancho', '¿Quieres prepararte para las preguntas del jurado? Empieza repasando estos tres puntos.', None),
        ('s2_problema', 'Primero, practica cómo explicar qué problema investigaste y por qué es importante.', None),
        ('s3_metodo', 'Segundo, prepárate para justificar tu metodología y explicar tus principales resultados.', None),
        ('s4_practica', 'Tercero, realiza un simulacro, responde en voz alta y revisa qué necesitas mejorar. '
                        'Practicar te ayudará a explicar tu investigación con mayor claridad.', None),
        ('s5_cta', 'Comenta tesis para más información.', 'Comenta TESIS para más información.'),
    ]),
    # GROUP CEA · Portal del Cliente: opción 2 (laptop + celular) y su versión en celular (cea-portal-celular
    # usa esta misma toma y estos cortes: ver EXPLICA_ALIAS en audio_prep.py)
    # (toma recortada: se quitó «y tus cursos» de la escena 5, de silencio a silencio, sin regrabar)
    'cea-portal-motion': ('portal_motion_sin_cursos.wav', [
        ('s1_gancho', 'Tu tesis avanza mejor cuando estás en contacto con tu asesor.', None),
        ('s2_portal', 'Por eso, Grupo Cea creó el Portal del Cliente: una app para seguir tu tesis paso a paso, junto a '
                      'tu asesor.',
         'Por eso, GROUP CEA creó el Portal del Cliente: una app para seguir tu tesis paso a paso, junto a tu asesor.'),
        ('s3_chat', 'Chatea con tu asesor, comparte tus archivos y recibe sus respuestas en el mismo hilo, desde tu '
                    'celular o tu computadora.', None),
        ('s4_ia', 'Sus asistentes de inteligencia artificial te ayudan a mejorar tu redacción, transcribir audios y '
                  'resumir cada conversación.', None),
        ('s5_todo', 'Además, revisa tu avance, la fecha de tu entrega, tus versiones, todo en un solo lugar.', None),
        ('s6_cta', '¿Aún no tienes acceso? Contrata tu asesoría y escríbenos al WhatsApp. Grupo Cea: tu asesor, siempre '
                   'cerca.',
         '¿Aún no tienes acceso? Contrata tu asesoría y escríbenos al WhatsApp. GROUP CEA: tu asesor, siempre cerca.'),
    ]),
    # GROUP CEA · curso «Aumenta tus ventas con inteligencia artificial» (promo en motion graphics). El temario
    # (10 sesiones) se reparte en cinco escenas cortas para que cada una tenga su propia animación.
    'cea-curso-ia': ('curso_ia_ventas.wav', [
        ('s1_gancho', '¿Quieres crear publicidad atractiva, atraer más clientes, organizar tus ventas y ahorrar tiempo?',
         None),
        ('s2_curso', 'Lógralo con el curso: Aumenta tus ventas con inteligencia artificial, de Grupo Cea.',
         'Lógralo con el curso: Aumenta tus ventas con inteligencia artificial, de GROUP CEA.'),
        ('s3_anuncios', 'En diez sesiones aprenderás a crear anuncios y promociones que venden, aunque no seas '
                        'diseñador;', None),
        ('s4_whatsapp', 'a atender y vender más por WhatsApp;', None),
        ('s5_inventario', 'a ordenar tu inventario y descubrir qué productos se venden más;', None),
        ('s6_asistentes', 'a ahorrar horas con asistentes inteligentes, siempre con ética y supervisión humana.', None),
        ('s7_plan', 'Y terminas con un plan de siete días para transformar tu negocio.', None),
        ('s8_publico', 'Si eres emprendedor, comerciante o microempresario, este curso es para ti.', None),
        ('s9_fecha', 'Te esperamos este quince de noviembre, en modalidad virtual y con certificado.',
         'Te esperamos este 15 de noviembre, en modalidad virtual y con certificado.'),
        ('s10_cta', '¡No te quedes atrás! Inscríbete ahora por WhatsApp. Grupo Cea: impulsamos tu crecimiento '
                    'empresarial.',
         '¡No te quedes atrás! Inscríbete ahora por WhatsApp. GROUP CEA: impulsamos tu crecimiento empresarial.'),
    ]),
    # GROUP CEA · tutoriales del Portal (una toma por perfil; la usan sus dos versiones, horizontal con la laptop y
    # vertical con el celular: ver EXPLICA_ALIAS en audio_prep.py)
    'cea-tutorial-tesista': ('tutorial_tesista.wav', [
        ('s1_intro', 'Así funciona el Portal del Cliente de Grupo Cea.', 'Así funciona el Portal del Cliente de GROUP CEA.'),
        ('s2_ingreso', 'Entra al portal e inicia sesión con tu correo y tu contraseña.', None),
        ('s3_expediente', 'En Mi Expediente ves el avance de tu tesis, los días que faltan para tu entrega, tu ruta '
                          'académica y a tu asesor.', None),
        ('s4_avances', 'En Avances de mi Tesis lees cada versión que publica tu asesor, la descargas en Word o PDF y le '
                       'dejas observaciones.', None),
        ('s5_baul', 'El Baúl de Archivos guarda todos tus documentos en un solo lugar.', None),
        ('s6_pagos', 'En Mis Pagos revisas tus cuotas y adjuntas tu voucher.', None),
        ('s7_mensajes', 'En Mensajes chateas con tu asesor, envías archivos y notas de voz, y con el Resumen Inteligente '
                        'repasas lo acordado.', None),
        ('s8_cuenta', 'En Mi Cuenta cambias tu contraseña o vinculas tu cuenta de Google. Y con el buscador llegas a '
                      'cualquier sección.', None),
        ('s9_cierre', '¿Tienes dudas? Escríbenos al WhatsApp. Grupo Cea: tu asesor, siempre cerca.',
         '¿Tienes dudas? Escríbenos al WhatsApp. GROUP CEA: tu asesor, siempre cerca.'),
    ]),
    'cea-tutorial-asesor': ('tutorial_asesor.wav', [
        ('s1_intro', 'Así funciona el Portal del Asesor de Grupo Cea.', 'Así funciona el Portal del Asesor de GROUP CEA.'),
        ('s2_ingreso', 'Inicia sesión con tu correo y tu contraseña, y entrarás directo a Mis Proyectos.', None),
        ('s3_proyectos', 'Ahí ves a tus tesistas con su avance, su semáforo y sus mensajes sin leer; fíltralos o '
                         'búscalos al instante.', None),
        ('s4_ficha', 'Abre un proyecto para ver su ficha técnica, los avances publicados y los entregables.', None),
        ('s5_editor', 'En el Editor de Tesis redactas con normas APA siete: índice automático, referencias y '
                      'comentarios.',
         'En el Editor de Tesis redactas con normas APA 7: índice automático, referencias y comentarios.'),
        ('s6_publicar', 'Cuando el avance esté listo, publícalo y tu tesista lo verá en su portal. Además, organiza los '
                        'hitos en el cronograma.', None),
        ('s7_mensajes', 'En Mensajes atiendes a todos tus tesistas desde una sola bandeja, y con el Resumen Inteligente '
                        'repasas cada conversación.', None),
        # (la frase de Mi Cuenta se grabó aparte y se insertó en la pausa previa al cierre, de silencio a silencio)
        ('s8_cuenta', 'Y en Mi Cuenta actualizas tu contraseña cuando quieras.', None),
        ('s9_cierre', 'Grupo Cea: expertos en tu crecimiento profesional.', 'GROUP CEA: expertos en tu crecimiento profesional.'),
    ]),
}


def cifras(texto, reemplazos):
    """Subtítulos ficha por ficha cuando la voz dice una cifra en palabras: cada frase dicha
    («ciento treinta y dos») se muestra como una sola ficha («132») y las demás quedan vacías ('')."""
    toks = TOKEN.findall(texto)
    vis = list(toks)
    for dicho, visto in reemplazos.items():
        frase = dicho.split()
        for i in range(len(toks) - len(frase) + 1):
            cola = toks[i + len(frase) - 1]
            if [clave(x) for x in toks[i:i + len(frase)]] == [clave(x) for x in frase]:
                vis[i] = visto + cola[len(cola.rstrip('.,;:!?')):]   # conserva la puntuación final
                for j in range(i + 1, i + len(frase)):
                    vis[j] = ''
    return vis


# GROUP CEA · serie «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS?» (10 videos de 25–30 s, guiones del cliente al pie
# de la letra). Las tomas TTS se grabaron de a dos videos (tools/jurado_tomas.py las separa en el silencio entre
# ambos → jurado_01.wav … jurado_10.wav). Las cifras se dicen en palabras para el alineador y se ven en números.
_NBSP = '\u00a0'
JURADO = {
    1: ('¡Cuidado! Esta pregunta puede dejarte sin palabras durante tu sustentación.',
        'El jurado te pregunta: ¿Por qué elegiste este tema de investigación?',
        'Puedes responder: Elegí este tema porque identifiqué una problemática en mi área de estudio que considero '
        'importante investigar. Además, busco aportar evidencia que ayude a comprender mejor esta situación.',
        'Recuerda: explica el problema, su importancia y qué te motivó a investigarlo.'),
    2: ('¡No confundas tu objetivo con el aporte de tu investigación!',
        'El jurado te pregunta: ¿Cuál es el aporte de tu investigación?',
        'Puedes responder: Mi investigación aporta evidencia sobre la relación entre las variables estudiadas. Esto '
        'permite comprender mejor la problemática y puede servir como referencia para futuras investigaciones.',
        'No repitas tu objetivo. Explica qué conocimiento aporta tu estudio.'),
    3: ('¡Si no sabes justificar tu tipo de investigación, el jurado lo notará!',
        '¿Por qué elegiste ese tipo de investigación?',
        'Puedes responder: Mi investigación es correlacional porque busca determinar si existe una relación entre la '
        'calidad del servicio y la satisfacción del cliente, sin manipular las variables.',
        'Adapta esta explicación al tipo y alcance que realmente tiene tu investigación.'),
    4: ('¡Decir que elegiste el enfoque cuantitativo porque sí, no es una justificación!',
        '¿Por qué elegiste el enfoque cuantitativo?',
        'Puedes responder: Elegí el enfoque cuantitativo porque necesitaba medir las variables mediante datos '
        'numéricos y analizarlos estadísticamente para responder a los objetivos de mi investigación.',
        'Relaciona siempre tu enfoque con los datos que necesitabas obtener.'),
    5: ('¡Atención! El jurado puede pedirte que expliques de dónde salió tu muestra.',
        '¿Cómo determinaste tu población y muestra?',
        'Puedes responder: Mi población estuvo conformada por doscientos clientes y mi muestra por ciento treinta y '
        'dos participantes. El tamaño se determinó mediante el procedimiento de muestreo establecido en mi '
        'investigación.',
        'Memoriza tus cifras reales y conoce cómo calculaste tu muestra.'),
    6: ('¡No confundas técnica con instrumento! Son cosas diferentes.',
        '¿Qué técnica e instrumento utilizaste para recolectar tus datos?',
        'Puedes responder: Utilicé la encuesta como técnica de recolección de datos y el cuestionario como '
        'instrumento, porque me permitió obtener información directamente de los participantes.',
        'Recuerda: la técnica es el procedimiento; el instrumento es la herramienta.'),
    7: ('¡Esta pregunta puede poner a prueba tu conocimiento metodológico!',
        '¿Cómo validaste tu instrumento de investigación?',
        'Puedes responder, si utilizaste juicio de expertos: Mi instrumento fue evaluado por especialistas, quienes '
        'revisaron la claridad, pertinencia y coherencia de los ítems antes de su aplicación.',
        'No confundas validez con confiabilidad. Son procedimientos diferentes.'),
    8: ('¡No basta con mostrar gráficos! Tienes que saber interpretarlos.',
        '¿Qué significan los resultados de tu investigación?',
        'Puedes responder: Los resultados muestran que el setenta por ciento de los participantes presenta un nivel '
        'alto de satisfacción, lo que evidencia una tendencia favorable en la población estudiada.',
        'Utiliza tus resultados reales y explica qué significan en relación con tus objetivos.'),
    9: ('¡Decir que tu investigación no tuvo limitaciones puede jugarte en contra!',
        '¿Cuáles fueron las limitaciones de tu investigación?',
        'Puedes responder: Una de las limitaciones fue el acceso a los participantes debido a sus horarios '
        'disponibles. Para afrontarlo, organicé la recopilación de datos mediante horarios previamente coordinados.',
        'Reconoce una limitación real y explica cómo la afrontaste.'),
    10: ('¡El jurado también quiere saber si eres capaz de reconocer tus propios errores!',
         '¿Qué mejorarías si volvieras a realizar tu investigación?',
         'Puedes responder: Mejoraría la planificación del tiempo destinado a la recopilación de datos, porque me '
         'permitiría organizar mejor las actividades y disponer de más tiempo para analizar los resultados.',
         'Responde con sinceridad y demuestra que aprendiste durante el proceso.'),
}
JURADO_CIFRAS = {5: {'doscientos': '200', 'ciento treinta y dos': '132'}, 8: {'setenta por ciento': f'70{_NBSP}%'}}
for _n, _esc in JURADO.items():
    _ids = ('s1_gancho', 's2_pregunta', 's3_respuesta', 's4_consejo')
    EXPLICA[f'cea-jurado-{_n:02d}'] = (f'jurado_{_n:02d}.wav', [
        (sid, txt, cifras(txt, JURADO_CIFRAS[_n]) if sid == 's3_respuesta' and _n in JURADO_CIFRAS else None)
        for sid, txt in zip(_ids, _esc)])

# GROUP CEA · App del Portal (V0.28): «Instala la app» (APK, con QR de descarga) y «Notificaciones» (clientes y asesores).
# Verticales de ~45 s con las pantallas reales del portal; la voz dice «Grupo Cea» y los subtítulos muestran GROUP CEA.
# Indicaciones del cliente: la APK se baja con el QR o con el enlace que GROUP CEA le envía a cada cliente, y al asesor
# solo le llegan avisos de mensajes y comentarios de su tesista (nada de pagos).
EXPLICA['cea-app-instalar'] = ('app_instalar_apk.wav', [
    ('s1_intro', 'Lleva tu Portal del Cliente en el celular: así instalas la app de Grupo Cea.',
     'Lleva tu Portal del Cliente en el celular: así instalas la app de GROUP CEA.'),
    ('s2_qr', 'Escanea este código con tu celular Android, o abre el enlace que te enviaremos, y descarga la aplicación.', None),
    ('s3_instalar', 'Ábrelo. Si Android te lo pide, permite instalar desde esta fuente y toca Instalar.', None),
    ('s4_ingresar', 'Abre la app e inicia sesión con tu correo y tu contraseña de siempre.', None),
    ('s5_avisos', 'Permite las notificaciones: tu celular queda vinculado y te avisaremos aunque la app esté cerrada.', None),
    ('s6_actualizar', 'Cuando haya una versión nueva, la app te avisará: solo toca Actualizar.', None),
    ('s7_cierre', 'Grupo Cea: tu asesor, siempre cerca.', 'GROUP CEA: tu asesor, siempre cerca.'),
])
EXPLICA['cea-app-notificaciones'] = ('app_notificaciones.wav', [
    ('s1_gancho', '¿Mensajes, avances o pagos nuevos? Entérate al instante con las notificaciones del Portal de Grupo Cea.',
     '¿Mensajes, avances o pagos nuevos? Entérate al instante con las notificaciones del Portal de GROUP CEA.'),
    ('s2_activar', 'En la app se activan solas. En el navegador, toca Activar en el aviso o en Mi Cuenta.', None),
    ('s3_cliente', 'Si eres cliente, te avisamos cuando tu asesor te escribe, publica un avance o se registra tu pago.', None),
    # (frase grabada aparte y empalmada en la toma, de silencio a silencio: el asesor solo recibe avisos de mensajes y
    #  comentarios de su tesista, nada de pagos)
    ('s4_asesor', 'Si eres asesor, te avisamos cuando tu tesista te escribe o te deja un comentario.', None),
    ('s5_abrir', 'Toca la notificación y el portal se abre justo en esa novedad.', None),
    ('s6_prueba', 'Usa Enviar prueba para comprobarlo; y si las bloqueaste, vuelve a permitirlas en los ajustes.', None),
    ('s7_cierre', 'Grupo Cea: expertos en tu crecimiento profesional.', 'GROUP CEA: expertos en tu crecimiento profesional.'),
])

# GROUP CEA · «EL JURADO PREGUNTA: ¿QUÉ RESPONDERÍAS? – NIVEL 2» (INSTRUCIONES_NUEVAS.pdf), estética 3D (three.js).
# Ocho bloques por video: gancho, introducción, información útil, pregunta al aire, respuesta, segunda pregunta,
# segunda respuesta y llamado a la acción. La voz dice «Cea Explica» y los subtítulos muestran CEA EXPLICA.
JURADO2 = {
    1: [
        ('s1_gancho', '¡Cuidado! El jurado puede descubrir si realmente dominas las teorías de tu tesis.', None),
        ('s2_intro', 'Quédate y aprende cómo defender el sustento teórico de tu investigación.', None),
        ('s3_info', 'No basta con mencionar autores. Debes explicar qué teoría respalda tus variables.', None),
        ('s4_pregunta', 'Pero, ¿qué debes responder si te preguntan por qué elegiste esa teoría?', None),
        ('s5_respuesta', 'Puedes decir: Elegí esta teoría porque permite explicar los fundamentos de la variable que '
                         'estudio, y proporciona el respaldo conceptual para analizar mi problemática.', None),
        ('s6_pregunta2', '¿Y si el jurado te pregunta por qué utilizaste ese autor?', None),
        ('s7_respuesta2', 'Responde: Porque sus planteamientos son pertinentes para mi variable, y se relacionan con '
                          'el enfoque de mi investigación.', None),
        ('s8_cta', 'Guarda este video y prepárate para defender tu tesis. Cea Explica.',
         'Guarda este video y prepárate para defender tu tesis. CEA EXPLICA.'),
    ],
    2: [
        ('s1_gancho', '¡No confundas tus hipótesis! El jurado puede preguntarte esto en plena sustentación.', None),
        ('s2_intro', 'Quédate y aprende a diferenciarlas con un ejemplo sencillo.', None),
        ('s3_info', 'La hipótesis general responde al problema general; las específicas corresponden a los '
                    'problemas específicos.', None),
        ('s4_pregunta', '¿Cómo explicarías la hipótesis general ante el jurado?', None),
        ('s5_respuesta', 'Puedes decir: Mi hipótesis general plantea que existe una relación significativa entre '
                         'la calidad del servicio y la satisfacción del cliente.', None),
        ('s6_pregunta2', '¿Y qué diferencia a las hipótesis específicas?', None),
        ('s7_respuesta2', 'Responde: Las específicas plantean relaciones más concretas, vinculadas con cada '
                          'problema específico de mi investigación.', None),
        ('s8_cta', 'Guarda este consejo y sigue aprendiendo con Cea Explica.',
         'Guarda este consejo y sigue aprendiendo con CEA EXPLICA.'),
    ],
    3: [   # ¿Cómo operacionalizaste tus variables?
        ('s1_gancho', '¡Esta pregunta puede revelar si realmente sabes cómo mediste tus variables!', None),
        ('s2_intro', 'Quédate y aprende cómo explicar tu matriz de operacionalización.', None),
        ('s3_info', 'Operacionalizar significa transformar conceptos en elementos que pueden medirse u observarse.', None),
        ('s4_pregunta', '¿Qué responderías si te preguntan cómo identificaste sus dimensiones?', None),
        ('s5_respuesta', 'Puedes decir: Identifiqué las dimensiones considerando la definición conceptual de la variable, '
                         'y los fundamentos teóricos utilizados en mi investigación.', None),
        ('s6_pregunta2', '¿Y cómo se relacionan los indicadores con tu instrumento?', None),
        ('s7_respuesta2', 'Responde: Los indicadores permitieron establecer los aspectos que se medirían, mediante los '
                          'ítems del instrumento.', None),
        ('s8_cta', 'Guarda este video. Tu matriz también debe saber defenderse. Cea Explica.',
         'Guarda este video. Tu matriz también debe saber defenderse. CEA EXPLICA.'),
    ],
    4: [   # ¿Qué criterios utilizaste para seleccionar a tus participantes?
        ('s1_gancho', '¡No todos podían participar en tu investigación! ¿Sabes explicar por qué?', None),
        ('s2_intro', 'Quédate y aprende a defender tus criterios de selección.', None),
        ('s3_info', 'Los criterios de inclusión definen quiénes pueden participar; los de exclusión, quiénes no '
                    'cumplen las condiciones establecidas.', None),
        ('s4_pregunta', '¿Qué dirías si te preguntan por qué seleccionaste esos participantes?', None),
        ('s5_respuesta', 'Puedes responder: Seleccioné a los participantes que cumplían las características necesarias, '
                         'para proporcionar información relacionada con los objetivos de mi investigación.', None),
        ('s6_pregunta2', '¿Y por qué excluiste a determinadas personas?', None),
        ('s7_respuesta2', 'Responde: Porque no cumplían los criterios establecidos para participar, y su inclusión no '
                          'correspondía a las condiciones del estudio.', None),
        ('s8_cta', 'Guarda este video y domina cada decisión de tu metodología. Cea Explica.',
         'Guarda este video y domina cada decisión de tu metodología. CEA EXPLICA.'),
    ],
    5: [   # ¿Cómo garantizaste la ética en tu investigación?
        ('s1_gancho', '¡El jurado no solo evalúa tus resultados! También puede cuestionar tu ética.', None),
        ('s2_intro', 'Quédate y aprende cómo explicar las medidas éticas de tu estudio.', None),
        ('s3_info', 'Debes considerar la participación voluntaria, el consentimiento informado, y la protección de '
                    'los datos.', None),
        ('s4_pregunta', '¿Qué responderías si te preguntan cómo obtuviste el consentimiento?', None),
        ('s5_respuesta', 'Puedes decir: Informé a los participantes sobre el propósito del estudio, y solicité su '
                         'consentimiento antes de recolectar la información.', None),
        ('s6_pregunta2', '¿Y cómo protegiste la información que te proporcionaron?', None),
        ('s7_respuesta2', 'Responde: Protegí la información recopilada, y evité divulgar datos personales de los '
                          'participantes.', None),
        ('s8_cta', 'Una buena investigación también demuestra responsabilidad. Comparte este video. Cea Explica.',
         'Una buena investigación también demuestra responsabilidad. Comparte este video. CEA EXPLICA.'),
    ],
    6: [   # ¿Por qué utilizaste esa prueba estadística? (la voz dice «Spírman» y «Pírson»)
        ('s1_gancho', '¡No elijas una prueba estadística al azar! El jurado puede preguntarte por qué la utilizaste.', None),
        ('s2_intro', 'Quédate y aprende cómo justificar tu elección estadística.', None),
        ('s3_info', 'La prueba depende de tus objetivos, tipo de variables, y supuestos estadísticos.', None),
        ('s4_pregunta', '¿Por qué podrías utilizar Spírman en lugar de Pírson?',
         cifras('¿Por qué podrías utilizar Spírman en lugar de Pírson?', {'spírman': 'Spearman', 'pírson': 'Pearson'})),
        ('s5_respuesta', 'Puedes decir: Utilicé Spírman porque mi análisis requería evaluar una asociación monotónica '
                         'mediante rangos, de acuerdo con las características de mis datos.',
         cifras('Puedes decir: Utilicé Spírman porque mi análisis requería evaluar una asociación monotónica '
                'mediante rangos, de acuerdo con las características de mis datos.', {'spírman': 'Spearman'})),
        ('s6_pregunta2', '¿Y qué debes revisar antes de elegir una prueba?', None),
        ('s7_respuesta2', 'Responde: Debo considerar el nivel de medición, la distribución, y los supuestos que exige '
                          'cada prueba.', None),
        ('s8_cta', 'Guarda este video. La estadística también se defiende. Cea Explica.',
         'Guarda este video. La estadística también se defiende. CEA EXPLICA.'),
    ],
    7: [   # ¿Qué significa el valor p en tus resultados? (la voz dice «valor pe» y «cero punto cero tres»)
        ('s1_gancho', '¡Si el jurado te pregunta qué significa el valor pe, no respondas solamente que es significativo!',
         cifras('¡Si el jurado te pregunta qué significa el valor pe, no respondas solamente que es significativo!',
                {'pe': 'p'})),
        ('s2_intro', 'Quédate y aprende a interpretar este resultado correctamente.', None),
        ('s3_info', 'El valor pe ayuda a evaluar la evidencia estadística frente a la hipótesis nula.',
         cifras('El valor pe ayuda a evaluar la evidencia estadística frente a la hipótesis nula.', {'pe': 'p'})),
        ('s4_pregunta', '¿Qué significa si obtienes un valor pe de cero punto cero tres?',
         cifras('¿Qué significa si obtienes un valor pe de cero punto cero tres?', {'pe': 'p', 'cero punto cero tres': '0.03'})),
        ('s5_respuesta', 'Puedes responder: Como el valor pe es menor que cero punto cero cinco, existe evidencia '
                         'estadística para rechazar la hipótesis nula, considerando ese nivel de significancia.',
         cifras('Puedes responder: Como el valor pe es menor que cero punto cero cinco, existe evidencia '
                'estadística para rechazar la hipótesis nula, considerando ese nivel de significancia.',
                {'pe': 'p', 'cero punto cero cinco': '0.05'})),
        ('s6_pregunta2', '¿Eso significa que tu hipótesis está demostrada al cien por ciento?', None),
        ('s7_respuesta2', 'No. Responde: El resultado aporta evidencia estadística, pero no demuestra una certeza '
                          'absoluta, ni mide por sí solo la importancia del efecto.', None),
        ('s8_cta', 'Comparte este video con alguien que esté preparando su sustentación. Cea Explica.',
         'Comparte este video con alguien que esté preparando su sustentación. CEA EXPLICA.'),
    ],
    8: [   # ¿Por qué tus resultados son diferentes a los de otros autores?
        ('s1_gancho', '¡Tus resultados no coinciden con otros estudios! ¿Eso significa que investigaste mal?', None),
        ('s2_intro', 'Quédate y aprende cómo defender las diferencias entre investigaciones.', None),
        ('s3_info', 'Los resultados pueden variar por las características de la población, el contexto, o las '
                    'decisiones metodológicas.', None),
        ('s4_pregunta', '¿Qué dirías si el jurado encuentra resultados contradictorios?', None),
        ('s5_respuesta', 'Puedes decir: Las diferencias pueden explicarse por las características de las muestras y '
                         'los contextos analizados, por lo que deben interpretarse considerando esas condiciones.', None),
        ('s6_pregunta2', '¿Y cómo demuestras que tu resultado es válido?', None),
        ('s7_respuesta2', 'Responde: Sustento mis resultados en el procedimiento aplicado, la calidad de los datos, y '
                          'el análisis realizado.', None),
        ('s8_cta', 'Aprende a discutir tus resultados, no solo a presentarlos. Guarda este video. Cea Explica.',
         'Aprende a discutir tus resultados, no solo a presentarlos. Guarda este video. CEA EXPLICA.'),
    ],
    9: [   # ¿Por qué tus conclusiones deben responder a tus objetivos?
        ('s1_gancho', '¡Puedes tener buenos resultados, y aun así cometer un error en tus conclusiones!', None),
        ('s2_intro', 'Quédate y aprende cómo defender la coherencia de tus conclusiones.', None),
        ('s3_info', 'Cada conclusión debe responder a un objetivo, y estar respaldada por tus resultados.', None),
        ('s4_pregunta', '¿Qué responderías si te preguntan cómo elaboraste tu conclusión general?', None),
        ('s5_respuesta', 'Puedes decir: Elaboré mi conclusión general considerando el resultado principal obtenido, y '
                         'su relación directa con el objetivo general.', None),
        ('s6_pregunta2', '¿Y por qué no debes copiar tus resultados en las conclusiones?', None),
        ('s7_respuesta2', 'Responde: Porque las conclusiones sintetizan e interpretan los hallazgos, destacando qué '
                          'permiten responder respecto a los objetivos.', None),
        ('s8_cta', 'Guarda este video y revisa la coherencia de tu tesis. Cea Explica.',
         'Guarda este video y revisa la coherencia de tu tesis. CEA EXPLICA.'),
    ],
    10: [   # ¿Hasta dónde puedes generalizar los resultados de tu investigación?
        ('s1_gancho', '¡Cuidado! No todos los resultados pueden generalizarse a cualquier población.', None),
        ('s2_intro', 'Quédate y aprende cómo responder esta pregunta del jurado.', None),
        ('s3_info', 'La generalización depende del diseño, el muestreo, y las características de los participantes.', None),
        ('s4_pregunta', '¿Qué responderías si te preguntan si tus resultados sirven para otras poblaciones?', None),
        ('s5_respuesta', 'Puedes decir: Mis resultados se interpretan dentro de la población y las condiciones '
                         'estudiadas, considerando el alcance de mi diseño y muestreo.', None),
        ('s6_pregunta2', '¿Y qué pasa si otra institución quiere aplicar tus hallazgos?', None),
        ('s7_respuesta2', 'Responde: Puede tomar mis hallazgos como referencia, pero debe evaluar si las condiciones '
                          'de su contexto son comparables.', None),
        ('s8_cta', 'Defiende tus resultados con criterio. Síguenos para más consejos de sustentación. Cea Explica.',
         'Defiende tus resultados con criterio. Síguenos para más consejos de sustentación. CEA EXPLICA.'),
    ],
}
for _n, _esc in JURADO2.items():
    EXPLICA[f'cea-jurado2-{_n:02d}'] = (f'jurado2_{_n:02d}.wav', _esc)

# escenas que se alinean (para no descuadrar el resto de la toma) pero no van en el video
OMITIR = {}

# correcciones manuales verificadas con tools/plot_align.py (tiempo del archivo original)
FIX = {
    # APA 7 · 2: «¡Cuidado!» y una respiración (0,98–1,32 s) que el detector de pausas toma como voz
    'cea-apa7-02': {'s1_gancho': {'no': 1.32, 'todas': 1.68, 'las': 1.95, 'citas': 2.11, 'apa': 2.38, 'siete': 2.65, 'se': 2.93,
                                  'escriben': 3.08, 'de': 3.47, 'la': 3.63, 'misma': 3.78, 'manera': 4.05}},
    'cea2-problema': {'s3_pregunta': {'ejemplo': 15.47}, 's4_coherencia': {'esa': 24.62, 'ambos': 25.70}},
    'cea2-metodologia': {'s1_gancho': {'si': 0.40, 'el': 0.50, 'jurado': 0.56}, 's3_ejemplo': {'ejemplo': 11.12}},
    # curso de IA: palabras ubicadas por las sibilantes (quiere[s], tu[s], venta[s], [s]esiones, aprenderá[s],
    # anun[c]ios, termina[s], [s]iete, día[s], tran[s]formar, nego[c]io, cur[s]o, e[s], quede[s], atrá[s]…)
    'cea-curso-ia': {
        's1_gancho': {'crear': 0.68, 'atractiva': 1.70, 'tus': 4.76, 'ventas': 4.93, 'y': 5.62, 'ahorrar': 5.70},
        's2_curso': {'tus': 8.95, 'ventas': 9.17, 'inteligencia': 9.64, 'artificial': 10.49, 'grupo': 11.84,
                     'cea': 12.27},
        's3_anuncios': {'diez': 13.40, 'sesiones': 13.66, 'aprenderas': 14.31, 'a': 14.86, 'crear': 14.92,
                        'anuncios': 15.18, 'y': 15.75, 'promociones': 15.82, 'no': 17.58, 'seas': 17.76,
                        'disenador': 18.02},
        's6_asistentes': {'con': 26.95, 'asistentes': 27.03, 'inteligentes': 27.70, 'siempre': 28.71,
                          'etica': 29.15, 'humana': 30.30},
        's7_plan': {'terminas': 31.50, 'con': 32.02, 'un': 32.17, 'plan': 32.32, 'de': 32.55, 'siete': 32.72,
                    'dias': 33.12, 'para': 33.40, 'transformar': 33.71, 'tu': 34.30, 'negocio': 34.40},
        's8_publico': {'si': 35.50, 'eres': 35.62, 'curso': 39.28, 'es': 39.52, 'para': 39.77},
        's9_fecha': {'en': 42.80, 'modalidad': 42.90},
        's10_cta': {'te': 45.67, 'quedes': 45.80, 'atras': 46.06, 'grupo': 48.72},
    },
    # AviMax: el DTW pega «Prueba» a la cola de «desperdiciado…» (51,80 s); la frase empieza tras la pausa de 52,10–52,97 s
    # y sus palabras se reparten por sílabas hasta la pausa siguiente (54,97 s)
    'avimax-promo': {'s11_cta': {'prueba': 52.97, 'la': 53.29, 'demo': 53.47, 'de': 53.79, 'avimax': 53.97, 'hoy': 54.43,
                                 'mismo': 54.61}},
    # tutorial de la tesista: «inicia» y «sesión» por sus sibilantes (ini[c]ia, [s]e[s]ión); «archivos» por la «ch»
    'cea-tutorial-tesista': {
        's2_ingreso': {'al': 4.36, 'portal': 4.46, 'e': 5.05, 'inicia': 5.27, 'sesion': 5.80, 'con': 6.10, 'tu': 6.22,
                       'correo': 6.38, 'y': 6.66, 'tu_2': 6.80},
        's7_mensajes': {'archivos': 38.12, 'y': 38.82, 'resumen': 40.30},
    },
}


def repartir(r, min_pausa=0.2):
    """Reparte las palabras por sílabas dentro de cada tramo con voz (entre pausas ≥ min_pausa).

    El DTW acierta el tramo de cada palabra (las pausas largas son inequívocas) pero a veces junta dos o tres palabras
    en el mismo instante («sus planteamientos», «y si el»); dentro de una frase el ritmo silábico es casi parejo, así
    que cada palabra empieza en la fracción de sílabas acumuladas del tramo (la última se alarga un poco, como al
    hablar antes de una pausa). Así los subtítulos palabra por palabra no saltan de a varias."""
    v0, v1 = r['voz']
    cortes = [(a, b) for a, b in r['pausas'] if b - a >= min_pausa and v0 < a and b < v1]
    tramos, ini = [], v0
    for a, b in cortes:
        tramos.append((ini, a))
        ini = b
    tramos.append((ini, v1))

    def tramo_de(t):
        for k, (a, b) in enumerate(tramos):
            if t < b:
                return k if t >= a - 0.05 or k == 0 else (k if a - t < t - tramos[k - 1][1] else k - 1)
        return len(tramos) - 1

    grupos = {}
    for i, t in enumerate(r['inicios']):
        grupos.setdefault(tramo_de(t), []).append(i)
    nuevos = list(r['inicios'])
    for k, idx in grupos.items():
        a, b = tramos[k]
        pesos = [max(1, r['sil'][i]) + 0.25 for i in idx]
        pesos[-1] += 0.35
        tot, acc = sum(pesos), 0.0
        for i, w in zip(idx, pesos):
            nuevos[i] = round(a + (b - a) * acc / tot, 3)
            acc += w
    return nuevos


# proyectos cuyos tiempos por palabra se reparten por sílabas dentro de cada frase (ver repartir)
REPARTO = ('cea-jurado2-', 'cea-jurado3-')

# «EL JURADO PREGUNTA – NIVEL 3» (tercera tanda, guiones_tanda3/10_Guiones_El_Jurado_Pregunta_CEA_Group.pdf): diálogos
# con varias voces (un miembro del jurado, el tesista y el búho). Cada personaje graba sus líneas de un video en una sola
# toma; build3 alinea cada toma, la reparte en sus líneas y deja las escenas en el orden del guion, cada una con su
# archivo y su hablante (audio_prep.py las ubica en la línea de tiempo y arma una pista de voz por hablante).
#   escena: (id, archivo, hablante, texto)
JURADO3 = {
    # s0_alerta: la palabra de alerta del inicio (pedido del cliente: «¡ATENCIÓN!» o «¡CUIDADO!» y luego lo demás); la
    # dice el búho fuera de cuadro. En el 1 va «¡Atención!» porque el búho ya dice «¡Cuidado!» al detener la escena.
    'cea-jurado3-01': [
        ('s0_alerta', 'jurado3_01_alerta.wav', 'buho', '¡Atención!'),
        ('s1_pregunta', 'jurado3_01_presidente.wav', 'presidente',
         '¿Por qué decidió realizar su investigación precisamente en esta institución y no en otra?'),
        ('s2_reaccion', 'jurado3_01_tesista.wav', 'tesista', 'Bueno… porque allí me permitieron realizar las encuestas.'),
        ('s3_alto', 'jurado3_01_buho.wav', 'buho',
         '¡Cuidado! El acceso no es la única justificación. Debes explicar por qué ese contexto es pertinente para tu '
         'problema de investigación.'),
        ('s4_respuesta', 'jurado3_01_tesista.wav', 'tesista',
         'Elegí esta institución porque presenta las características relacionadas con el problema que deseo estudiar y '
         'constituye un contexto pertinente para alcanzar mis objetivos.'),
        ('s5_leccion', 'jurado3_01_buho.wav', 'buho',
         'Recuerda: no confundas facilidad de acceso con justificación científica.'),
        ('s6_cta', 'jurado3_01_buho.wav', 'buho', '¿Tu jurado también te preguntaría esto? Síguenos para prepararte.'),
    ],
    'cea-jurado3-02': [
        # apertura rehecha (el cliente pidió que no se pareciera a la del 1): ya no «¡Cuidado!» con la cinta
        ('s0_alerta', 'jurado3_02_alerta.wav', 'buho', '¿Tu problema existe… o es un fantasma?'),
        ('s1_pregunta', 'jurado3_02_secretaria.wav', 'secretaria',
         'Usted afirma que existe un problema en esta institución. ¿Qué evidencia tiene para demostrarlo?'),
        ('s2_reaccion', 'jurado3_02_tesista.wav', 'tesista',
         'Porque observé que muchas personas tienen dificultades con esa situación.'),
        ('s3_alto', 'jurado3_02_buho.wav', 'buho', '¡Necesitas sustentar esa afirmación con evidencias!'),
        ('s4_respuesta', 'jurado3_02_tesista.wav', 'tesista',
         'La problemática se identificó mediante antecedentes documentales, información del contexto y evidencias '
         'relacionadas con la situación estudiada, lo que permitió justificar la necesidad de investigar.'),
        ('s5_leccion', 'jurado3_02_buho.wav', 'buho',
         'Una investigación no debe partir únicamente de una percepción personal. Debe tener un problema fundamentado.'),
        ('s6_cta', 'jurado3_02_buho.wav', 'buho', 'Guarda este video para tu sustentación.'),
    ],

    # Videos 3–10: cada uno con otra apertura (pedido del cliente: «varía las intros, que diga CUIDADO TESIS, o … PERO, o
    # CUIDADO CUANDO SUSTENTES … y añade otras opciones, textos extensos»; después: «en lugar de jalar usa otra palabra,
    # desaprobar, etc.»). La dice el búho, salvo en el 6 («Desaprobé la tesis, pero…», en primera persona: la dice el
    # tesista). Nunca con una palabra que el búho repite después. En el 6 y el 7 la apertura va en su propia toma
    # (jurado3_NN_alerta.wav): la frase anterior se recortó del inicio de la toma del tesista (6) y del búho (7).
    'cea-jurado3-03': [
        ('s0_alerta', 'jurado3_03_buho.wav', 'buho', '¡Cuidado! Tesis sin hipótesis.'),
        ('s1_pregunta', 'jurado3_03_vocal.wav', 'vocal', 'He revisado su tesis y no encuentro hipótesis. ¿Por qué no las formuló?'),
        ('s2_reaccion', 'jurado3_03_tesista.wav', 'tesista', 'Pensé que todas las investigaciones debían tener hipótesis.'),
        ('s3_alto', 'jurado3_03_buho.wav', 'buho',
         '¡No necesariamente! La formulación de hipótesis depende del enfoque, alcance, diseño y criterios metodológicos '
         'de tu estudio.'),
        ('s4_respuesta', 'jurado3_03_tesista.wav', 'tesista',
         'En mi investigación, por sus características metodológicas, no corresponde formular hipótesis. Por ello, '
         'desarrollé los objetivos y las preguntas de investigación conforme al diseño seleccionado.'),
        ('s5_leccion', 'jurado3_03_buho.wav', 'buho',
         'No inventes hipótesis solamente para completar un capítulo. Justifica metodológicamente tu decisión.'),
        ('s6_cta', 'jurado3_03_buho.wav', 'buho', '¿Tu tesis necesita hipótesis? Coméntanos.'),
    ],
    'cea-jurado3-04': [
        ('s0_alerta', 'jurado3_04_buho.wav', 'buho', '¡Cuidado cuando sustentes!'),
        ('s1_pregunta', 'jurado3_04_presidente.wav', 'presidente',
         'Usted habla de variables muy generales. ¿Cómo logró convertirlas en indicadores medibles?'),
        ('s2_reaccion', 'jurado3_04_tesista.wav', 'tesista', 'Simplemente elaboré algunas preguntas para mi cuestionario.'),
        ('s3_alto', 'jurado3_04_buho.wav', 'buho', '¡Te faltó explicar el proceso!'),
        ('s4_respuesta', 'jurado3_04_tesista.wav', 'tesista',
         'Primero identifiqué las dimensiones de cada variable, después establecí los indicadores correspondientes y '
         'finalmente los traduje en ítems que permiten recoger información de acuerdo con la definición operacional.'),
        ('s5_leccion', 'jurado3_04_buho.wav', 'buho',
         '¡Así demuestras que tus variables no están solamente escritas, sino que tienen una forma de medición!'),
        ('s6_cta', 'jurado3_04_buho.wav', 'buho', 'Síguenos para aprender metodología de investigación.'),
    ],
    'cea-jurado3-05': [
        ('s0_alerta', 'jurado3_05_buho.wav', 'buho', 'Si el jurado te pregunta esto… no respondas así.'),
        ('s1_pregunta', 'jurado3_05_secretaria.wav', 'secretaria',
         '¿Cómo demuestra que su cuestionario realmente mide las variables que pretende investigar?'),
        ('s2_reaccion', 'jurado3_05_tesista.wav', 'tesista', 'Porque elaboré las preguntas de acuerdo con mi tema.'),
        ('s3_alto', 'jurado3_05_buho.wav', 'buho',
         '¡Eso no es suficiente! Debes explicar cómo verificaste la validez del instrumento.'),
        ('s4_respuesta', 'jurado3_05_tesista.wav', 'tesista',
         'El instrumento fue sometido a un proceso de validación mediante juicio de expertos, quienes evaluaron la '
         'pertinencia, claridad y coherencia de los ítems, conforme al procedimiento establecido en mi investigación.'),
        ('s5_leccion', 'jurado3_05_buho.wav', 'buho',
         'Recuerda: validez no significa simplemente que tu cuestionario esté bien redactado.'),
        ('s6_cta', 'jurado3_05_buho.wav', 'buho', '¿Ya validaste tu instrumento?'),
    ],
    'cea-jurado3-06': [
        ('s0_alerta', 'jurado3_06_alerta.wav', 'tesista', 'Desaprobé la tesis, pero…'),
        ('s1_pregunta', 'jurado3_06_vocal.wav', 'vocal',
         '¿Por qué utilizó Spearman y no Pearson para analizar la relación entre sus variables?'),
        ('s2_reaccion', 'jurado3_06_tesista.wav', 'tesista', 'Porque el programa estadístico me dio ese resultado.'),
        ('s3_alto', 'jurado3_06_buho.wav', 'buho', '¡El software calcula, pero tú debes justificar la decisión!'),
        ('s4_respuesta', 'jurado3_06_tesista.wav', 'tesista',
         'Seleccioné el coeficiente de Spearman considerando las características de los datos, su nivel de medición y '
         'los supuestos estadísticos evaluados, por lo que resultó adecuado para el análisis planteado.'),
        ('s5_leccion', 'jurado3_06_buho.wav', 'buho',
         'Nunca respondas que utilizaste una prueba solamente porque SPSS te la mostró.'),
        ('s6_cta', 'jurado3_06_buho.wav', 'buho', 'La estadística también se defiende.'),
    ],
    'cea-jurado3-07': [
        ('s0_alerta', 'jurado3_07_alerta.wav', 'buho', '¡Por esta respuesta te pueden desaprobar!'),
        ('s1_pregunta', 'jurado3_07_presidente.wav', 'presidente',
         '¿Cómo garantizó que los participantes de su investigación no fueran perjudicados?'),
        ('s2_reaccion', 'jurado3_07_tesista.wav', 'tesista', 'Solamente les pedí que respondieran las encuestas.'),
        ('s3_alto', 'jurado3_07_buho.wav', 'buho', '¡Debes explicar cómo protegiste sus derechos y su información!'),
        ('s4_respuesta', 'jurado3_07_tesista.wav', 'tesista',
         'Se informó a los participantes sobre el propósito del estudio, se respetó su participación voluntaria y se '
         'protegió la confidencialidad de la información recopilada, de acuerdo con las disposiciones éticas aplicables.'),
        ('s5_leccion', 'jurado3_07_buho.wav', 'buho',
         'Investigar no significa solamente obtener datos. También significa respetar a quienes los proporcionan.'),
        ('s6_cta', 'jurado3_07_buho.wav', 'buho', 'La ética también forma parte de tu tesis.'),
    ],
    'cea-jurado3-08': [
        ('s0_alerta', 'jurado3_08_buho.wav', 'buho', '¡Cuidado, tesista! Esta pregunta tiene trampa.'),
        ('s1_pregunta', 'jurado3_08_vocal.wav', 'vocal',
         'Si otro investigador realiza un estudio similar y obtiene resultados distintos, ¿significa que su '
         'investigación está equivocada?'),
        ('s2_reaccion', 'jurado3_08_tesista.wav', 'tesista', 'Creo que sí, porque los resultados deberían ser iguales.'),
        ('s3_alto', 'jurado3_08_buho.wav', 'buho',
         '¡No necesariamente! Los resultados pueden variar por diferencias en las muestras, contextos, procedimientos o '
         'condiciones estudiadas.'),
        ('s4_respuesta', 'jurado3_08_tesista.wav', 'tesista',
         'Las diferencias deben analizarse considerando las características metodológicas y contextuales de cada '
         'investigación, sin asumir automáticamente que una de ellas es incorrecta.'),
        ('s5_leccion', 'jurado3_08_buho.wav', 'buho',
         'La ciencia no consiste en conseguir siempre los mismos resultados, sino en interpretarlos con rigor.'),
        ('s6_cta', 'jurado3_08_buho.wav', 'buho', '¿Te han preguntado algo parecido?'),
    ],
    'cea-jurado3-09': [
        ('s0_alerta', 'jurado3_09_buho.wav', 'buho', 'La pregunta del millón: ¿la sabrías responder?'),
        ('s1_pregunta', 'jurado3_09_presidente.wav', 'presidente',
         'Explíqueme algo: ¿qué aporta realmente su investigación? ¿Qué cambia después de realizarla?'),
        ('s2_reaccion', 'jurado3_09_tesista.wav', 'tesista', 'Bueno, aporta más conocimiento sobre el tema.'),
        ('s3_alto', 'jurado3_09_buho.wav', 'buho',
         '¡Debes explicar qué conocimiento, utilidad o contribución concreta ofrece tu estudio!'),
        ('s4_respuesta', 'jurado3_09_tesista.wav', 'tesista',
         'Mi investigación aporta evidencia sobre la problemática estudiada, permite comprender mejor el comportamiento '
         'de las variables y puede servir como referencia para orientar futuras decisiones o investigaciones en este '
         'contexto.'),
        ('s5_leccion', 'jurado3_09_buho.wav', 'buho',
         'No confundas investigar un tema con generar un aporte. ¡Debes explicar para qué sirve tu investigación!'),
        ('s6_cta', 'jurado3_09_buho.wav', 'buho', '¿Cuál es el aporte de tu tesis?'),
    ],
    'cea-jurado3-10': [
        ('s0_alerta', 'jurado3_10_buho.wav', 'buho', 'Nunca digas esto en tu sustentación.'),
        ('s1_pregunta', 'jurado3_10_secretaria.wav', 'secretaria',
         'Toda investigación tiene limitaciones. ¿Cuál considera que fue la principal limitación de su estudio?'),
        ('s2_reaccion', 'jurado3_10_tesista.wav', 'tesista', 'Ninguna, profesora. Mi investigación se desarrolló correctamente.'),
        ('s3_alto', 'jurado3_10_buho.wav', 'buho',
         '¡Cuidado! Reconocer una limitación no significa que tu investigación sea deficiente.'),
        ('s4_respuesta', 'jurado3_10_tesista.wav', 'tesista',
         'Una de las limitaciones fue el acceso restringido a determinados participantes, lo que exigió ajustar el '
         'proceso de recolección de información. Sin embargo, se respetaron los criterios metodológicos establecidos y '
         'se consideró esta condición al interpretar los resultados.'),
        ('s5_leccion', 'jurado3_10_buho.wav', 'buho',
         'Un buen investigador reconoce hasta dónde llegan sus resultados y evita afirmar más de lo que sus datos '
         'permiten.'),
        ('s6_cta', 'jurado3_10_buho.wav', 'buho', 'Prepárate para las preguntas difíciles. Grupo Cea.',
         'Prepárate para las preguntas difíciles. GROUP CEA.'),
    ],
}

# AVIMAX (avimax-by-dc.web.app): promoción + demo horizontal de ~60 s con historia. Dos voces: la narradora (voice-07,
# una sola toma) y Julio, el avicultor de la historia (voice-08, una toma por frase para darle su emoción a cada una:
# la sorpresa del gancho, el alivio cuando ve la alerta a tiempo y la alegría del final).
AVIMAX = {
    'avimax-promo': [
        ('s1_gancho', 'avimax_julio_1.wav', 'julio', '¿Ciento cincuenta y cuatro bajas… y recién me entero?'),
        ('s2_problema', 'avimax_narradora.wav', 'narradora',
         'A Julio le pasaba lo que a muchos avicultores: anotaba todo en el cuaderno, pasaba las planillas a Excel los '
         'domingos… y cuando veía el problema, el ciclo ya había cerrado.'),
        ('s3_marca', 'avimax_narradora.wav', 'narradora', 'Con AviMax, el lote te dice cómo va… antes de que sea tarde.'),
        ('s4_registro', 'avimax_narradora.wav', 'narradora',
         'Ahora Julio crea su lote de engorde y, cada día, registra desde el celular las bajas, el alimento y el peso. '
         'En menos de dos minutos.'),
        ('s5_indicadores', 'avimax_narradora.wav', 'narradora',
         'Al guardar, AviMax calcula la mortalidad, la conversión y el índice de eficiencia, y los compara con la meta.'),
        ('s6_alerta', 'avimax_narradora.wav', 'narradora', 'Si algo se sale del rango, lo marca en rojo ese mismo día.'),
        ('s7_atiempo', 'avimax_julio_2.wav', 'julio', '¡Ahora sí lo veo a tiempo!'),
        ('s8_panel', 'avimax_narradora.wav', 'narradora',
         'Engorde y ponedoras en un solo sistema: postura, huevo apto, alimento en bodega… y todo se exporta a Excel.'),
        ('s9_beneficios', 'avimax_narradora.wav', 'narradora', 'Menos bajas evitables, menos alimento desperdiciado…'),
        ('s10_familia', 'avimax_julio_3.wav', 'julio', '¡Y mis domingos vuelven a ser para la familia!'),
        ('s11_cta', 'avimax_narradora.wav', 'narradora',
         'Prueba la demo de AviMax hoy mismo, o escríbenos por WhatsApp y la vemos con los números de tu granja.'),
    ],
}
# «BÚHO CEA TE ENSEÑA – NORMAS APA 7» (TikTok / Reels, 9:16, 50–60 s): el búho (voice-02) dice sus líneas del guion
# tal cual; los títulos de cada error y los ejemplos INCORRECTO / CORRECTO van solo en pantalla. Cuatro tomas por video
# (gancho + introducción · errores 1–3 · errores 4–5 · cierre + marca) que build3 reparte en sus escenas. La voz dice
# «Apa siete», «et al» y «Grupo Cea»; los subtítulos muestran «APA 7», «et al.», «GROUP CEA» y las cifras.
#   escena: (id, archivo, hablante, texto de la voz, subtítulo con las mismas palabras)
APA7 = {
    'cea-apa7-01': [
        ('s1_gancho', 'apa7_01_a.wav', 'buho',
         '¡Alto, tesista! Si estás haciendo tu tesis, podrías estar cometiendo estos cinco errores al citar con Apa '
         'siete. ¡Y quizás ni siquiera te has dado cuenta!',
         '¡Alto, tesista! Si estás haciendo tu tesis, podrías estar cometiendo estos 5 errores al citar con APA 7. '
         '¡Y quizás ni siquiera te has dado cuenta!'),
        ('s2_intro', 'apa7_01_a.wav', 'buho',
         'Quédate hasta el final, porque el quinto error puede hacer que presentes incorrectamente tus fuentes de '
         'información.'),
        ('s3_error1', 'apa7_01_b.wav', 'buho',
         'Si reproduces literalmente las palabras de un autor, debes incluir la página o un localizador alternativo '
         'cuando la fuente no esté paginada.'),
        ('s4_error2', 'apa7_01_b.wav', 'buho', '¡Aunque escribas con tus propias palabras, también debes citar!'),
        ('s5_error3', 'apa7_01_b.wav', 'buho',
         'Para una obra de tres o más autores, Apa siete utiliza el primer apellido seguido de et al, desde la primera '
         'cita, salvo casos de ambigüedad.',
         'Para una obra de 3 o más autores, APA 7 utiliza el primer apellido seguido de et al., desde la primera '
         'cita, salvo casos de ambigüedad.'),
        ('s6_error4', 'apa7_01_c.wav', 'buho',
         '¡No basta con citar! También debes permitir que el lector encuentre la fuente.'),
        ('s7_error5', 'apa7_01_c.wav', 'buho',
         'La cita identifica la fuente dentro del texto; la referencia proporciona los datos necesarios para '
         'localizarla.'),
        ('s8_cierre', 'apa7_01_d.wav', 'buho',
         '¡Ahora ya conoces estos cinco errores! ¡Síguenos y comparte este video para aprender más sobre tesis y '
         'normas Apa siete!',
         '¡Ahora ya conoces estos 5 errores! ¡Síguenos y comparte este video para aprender más sobre tesis y '
         'normas APA 7!'),
        ('s9_marca', 'apa7_01_d.wav', 'buho', 'Grupo Cea. Tu investigación merece calidad.',
         'GROUP CEA. Tu investigación merece calidad.'),
    ],
}
# Videos 2–11: una toma por video (apa7_NN.wav). Las invitaciones a comentar (2, 3, 6, 9 y 11) las pidió el cliente
# «para que tenga interacción»; van antes de la llamada final. Subtítulo como lista = fichas visibles una a una
# ('' = se funde con la anterior), p. ej. «quince de marzo de dos mil veintiséis» → «15 de marzo de 2026».
APA7.update({
    'cea-apa7-02': [
        ('s1_gancho', 'apa7_02.wav', 'buho', '¡Cuidado! No todas las citas Apa siete se escriben de la misma manera. ¿Sabes diferenciar una cita narrativa de una parentética?',
         '¡Cuidado! No todas las citas APA 7 se escriben de la misma manera. ¿Sabes diferenciar una cita narrativa de una parentética?'),
        ('s2_intro', 'apa7_02.wav', 'buho', 'Te lo explico con dos ejemplos sencillos para que nunca vuelvas a confundirlas.'),
        ('s3_narrativa', 'apa7_02.wav', 'buho', 'Aquí el apellido del autor forma parte de la redacción y el año va entre paréntesis.'),
        ('s4_parentetica', 'apa7_02.wav', 'buho', 'Aquí tanto el apellido como el año aparecen dentro de los paréntesis.'),
        ('s5_cierre', 'apa7_02.wav', 'buho', '¡Así de sencillo! Ambas formas son correctas, siempre que reconozcas adecuadamente la fuente.'),
        ('s6_comenta', 'apa7_02.wav', 'buho', '¿Y tú cuál usas más? Comenta: narrativa o parentética.'),
        ('s7_cta', 'apa7_02.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s8_marca', 'apa7_02.wav', 'buho', 'Grupo Cea. Aprende a investigar correctamente.',
         'GROUP CEA. Aprende a investigar correctamente.'),
    ],
    'cea-apa7-03': [
        ('s1_gancho', 'apa7_03.wav', 'buho', '¿Copiaste una frase de un libro o artículo y solo colocaste el apellido del autor? ¡Cuidado! Te falta información.'),
        ('s2_intro', 'apa7_03.wav', 'buho', 'Te enseño cómo realizar una cita textual corta según Apa siete.',
         'Te enseño cómo realizar una cita textual corta según APA 7.'),
        ('s3_incorrecto', 'apa7_03.wav', 'buho', '¡No tan rápido! Cuando reproduces literalmente las palabras de un autor, debes incluir un localizador.'),
        ('s4_correcto', 'apa7_03.wav', 'buho', 'Recuerda: las citas textuales de menos de cuarenta palabras llevan comillas y deben incluir autor, año y página.',
         'Recuerda: las citas textuales de menos de 40 palabras llevan comillas y deben incluir autor, año y página.'),
        ('s5_sinpaginas', 'apa7_03.wav', 'buho', '¿La fuente no tiene páginas? Puedes utilizar otro localizador, como el número de párrafo o una marca de tiempo, según el material.'),
        ('s6_cierre', 'apa7_03.wav', 'buho', '¡No confundas una paráfrasis con una cita textual!'),
        ('s7_comenta', 'apa7_03.wav', 'buho', '¿Alguna vez olvidaste la página? Cuéntanos en los comentarios.'),
        ('s8_cta', 'apa7_03.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s9_marca', 'apa7_03.wav', 'buho', 'Grupo Cea. Tu tesis merece calidad.',
         'GROUP CEA. Tu tesis merece calidad.'),
    ],
    'cea-apa7-04': [
        ('s1_gancho', 'apa7_04.wav', 'buho', '¡Atención, tesista! Si copiaste un párrafo completo de un autor, no debes presentarlo como una cita corta.'),
        ('s2_intro', 'apa7_04.wav', 'buho', 'Hoy aprenderás cómo presentar una cita textual larga según Apa siete.',
         'Hoy aprenderás cómo presentar una cita textual larga según APA 7.'),
        ('s3_error', 'apa7_04.wav', 'buho', '¡Ese es el error! Cuando la cita tiene cuarenta palabras o más, debes presentarla en un bloque independiente.',
         '¡Ese es el error! Cuando la cita tiene 40 palabras o más, debes presentarla en un bloque independiente.'),
        ('s4_puntuacion', 'apa7_04.wav', 'buho', 'Si utilizas una cita parentética, coloca la referencia después de la puntuación final del bloque.'),
        ('s5_cierre', 'apa7_04.wav', 'buho', '¡Recuerda! Menos de cuarenta palabras: comillas. Cuarenta palabras o más: bloque independiente.',
         '¡Recuerda! Menos de 40 palabras: comillas. 40 palabras o más: bloque independiente.'),
        ('s6_cta', 'apa7_04.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s7_marca', 'apa7_04.wav', 'buho', 'Grupo Cea. Aprende sin complicarte.',
         'GROUP CEA. Aprende sin complicarte.'),
    ],
    'cea-apa7-05': [
        ('s1_gancho', 'apa7_05.wav', 'buho', '¡Ojo! Cambiar algunas palabras de un autor no significa que la idea ya sea tuya.'),
        ('s2_intro', 'apa7_05.wav', 'buho', 'Te enseño cómo parafrasear correctamente sin olvidar la cita.'),
        ('s3_original', 'apa7_05.wav', 'buho', 'Imagina que esa idea pertenece a un autor. No debes limitarte a cambiar dos o tres palabras.'),
        ('s4_incorrecto', 'apa7_05.wav', 'buho', 'Si esa idea procede de otro autor, debes reconocer su autoría.'),
        ('s5_correcto', 'apa7_05.wav', 'buho', 'Una paráfrasis debe expresar la idea con una redacción propia, sin alterar su significado, e incluir autor y año. La página es opcional, aunque puede ayudar a localizar la idea.'),
        ('s6_cierre', 'apa7_05.wav', 'buho', '¡No confundas parafrasear con apropiarte de una idea!'),
        ('s7_cta', 'apa7_05.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s8_marca', 'apa7_05.wav', 'buho', 'Grupo Cea. Investigación con responsabilidad.',
         'GROUP CEA. Investigación con responsabilidad.'),
    ],
    'cea-apa7-06': [
        ('s1_gancho', 'apa7_06.wav', 'buho', '¿Todavía escribes los apellidos de todos los autores dentro de tus citas? ¡Podrías estar cometiendo un error!'),
        ('s2_intro', 'apa7_06.wav', 'buho', 'Te explico cómo utilizar correctamente et al en Apa siete.',
         'Te explico cómo utilizar correctamente et al. en APA 7.'),
        ('s3_regla', 'apa7_06.wav', 'buho', 'Para una obra con tres o más autores, Apa siete utiliza el apellido del primer autor seguido de et al, desde la primera cita.',
         'Para una obra con 3 o más autores, APA 7 utiliza el apellido del primer autor seguido de et al., desde la primera cita.'),
        ('s4_importante', 'apa7_06.wav', 'buho', '¡Importante! Et al no se escribe en cursiva. Lleva punto después de al, porque es una abreviatura.',
         '¡Importante! Et al. no se escribe en cursiva. Lleva punto después de al., porque es una abreviatura.'),
        ('s5_ambiguedad', 'apa7_06.wav', 'buho', 'Y recuerda: si la abreviación genera ambigüedad entre dos trabajos, debes incluir más apellidos para diferenciarlos.'),
        ('s6_cierre', 'apa7_06.wav', 'buho', '¡Ahora ya sabes cómo hacerlo!'),
        ('s7_comenta', 'apa7_06.wav', 'buho', '¿Lo sabías? Comenta sí o no.'),
        ('s8_cta', 'apa7_06.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s9_marca', 'apa7_06.wav', 'buho', 'Grupo Cea. Apa siete explicado fácilmente.',
         'GROUP CEA. APA 7 explicado fácilmente.'),
    ],
    'cea-apa7-07': [
        ('s1_gancho', 'apa7_07.wav', 'buho', '¿Entrevistaste a un especialista y quieres utilizar su declaración en tu tesis? ¡No la cites como si fuera un libro!'),
        ('s2_intro', 'apa7_07.wav', 'buho', 'Te explico cómo citar una comunicación personal según Apa siete.',
         'Te explico cómo citar una comunicación personal según APA 7.'),
        ('s3_soloTexto', 'apa7_07.wav', 'buho', 'Las comunicaciones personales, como entrevistas no recuperables, correos privados o conversaciones, se citan únicamente dentro del texto.'),
        ('s4_narrativa', 'apa7_07.wav', 'buho', 'También puedes incorporarla de manera narrativa: A. López, comunicación personal, quince de marzo de dos mil veintiséis, explicó que…',
         ['También', 'puedes', 'incorporarla', 'de', 'manera', 'narrativa:', 'A.', 'López', '(comunicación', 'personal,', '15', 'de', 'marzo', 'de', '2026)', '', '', 'explicó', 'que…']),
        ('s5_recuerda', 'apa7_07.wav', 'buho', '¡Recuerda! No se incluye en la lista de referencias porque el lector no puede recuperar esa comunicación.'),
        ('s6_cierre', 'apa7_07.wav', 'buho', '¡Un detalle pequeño que puede evitarte una observación!'),
        ('s7_cta', 'apa7_07.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s8_marca', 'apa7_07.wav', 'buho', 'Grupo Cea. Metodología que marca la diferencia.',
         'GROUP CEA. Metodología que marca la diferencia.'),
    ],
    'cea-apa7-08': [
        ('s1_gancho', 'apa7_08.wav', 'buho', '¡Tu tesis puede tener muchas citas y aun así presentar errores en sus referencias!'),
        ('s2_intro', 'apa7_08.wav', 'buho', 'Te enseño una revisión que debes hacer antes de entregar tu investigación.'),
        ('s3_falta', 'apa7_08.wav', 'buho', '¿Te diste cuenta? ¡Falta López!'),
        ('s4_excepcion', 'apa7_08.wav', 'buho', 'Existen excepciones, como las comunicaciones personales, que se citan en el texto, pero no se incluyen en referencias.'),
        ('s5_cierre', 'apa7_08.wav', 'buho', 'Antes de entregar tu tesis, compara ambas listas. ¡No dejes ninguna fuente olvidada!'),
        ('s6_cta', 'apa7_08.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s7_marca', 'apa7_08.wav', 'buho', 'Grupo Cea. Tu investigación merece calidad.',
         'GROUP CEA. Tu investigación merece calidad.'),
    ],
    'cea-apa7-09': [
        ('s1_gancho', 'apa7_09.wav', 'buho', '¿Tienes libros en tu marco teórico, pero no sabes cómo colocarlos en las referencias? ¡Aprende esta estructura!'),
        ('s2_intro', 'apa7_09.wav', 'buho', 'En unos segundos aprenderás cómo elaborar la referencia de un libro con Apa siete.',
         'En unos segundos aprenderás cómo elaborar la referencia de un libro con APA 7.'),
        ('s3_ejemplo', 'apa7_09.wav', 'buho', 'Vamos con un ejemplo ilustrativo.'),
        ('s4_elementos', 'apa7_09.wav', 'buho', 'Observa los elementos: Primero, apellido e inicial del autor. Segundo, año de publicación entre paréntesis. Tercero, título del libro en cursiva y con mayúscula solo donde corresponde. Cuarto, nombre de la editorial.'),
        ('s5_ciudad', 'apa7_09.wav', 'buho', '¡Y atención! En Apa siete ya no se coloca la ciudad de publicación.',
         '¡Y atención! En APA 7 ya no se coloca la ciudad de publicación.'),
        ('s6_cierre', 'apa7_09.wav', 'buho', '¡Así se estructura una referencia de libro!'),
        ('s7_comenta', 'apa7_09.wav', 'buho', '¿Qué referencia quieres aprender ahora: artículo, tesis o página web? Déjalo en los comentarios.'),
        ('s8_cta', 'apa7_09.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s9_marca', 'apa7_09.wav', 'buho', 'Grupo Cea. Aprende Apa siete paso a paso.',
         'GROUP CEA. Aprende APA 7 paso a paso.'),
    ],
    'cea-apa7-10': [
        ('s1_gancho', 'apa7_10.wav', 'buho', '¡Atención! Si utilizas artículos científicos en tu tesis, no olvides revisar si tienen DOI.'),
        ('s2_intro', 'apa7_10.wav', 'buho', 'Te enseño cómo presentar correctamente el DOI en una referencia Apa siete.',
         'Te enseño cómo presentar correctamente el DOI en una referencia APA 7.'),
        ('s3_incorrecto', 'apa7_10.wav', 'buho', 'En Apa siete, el DOI debe presentarse como un enlace URL, no con la etiqueta DOI.',
         'En APA 7, el DOI debe presentarse como un enlace URL, no con la etiqueta «DOI».'),
        ('s4_impresa', 'apa7_10.wav', 'buho', 'Además, si el artículo tiene DOI, debes incluirlo en la referencia, incluso si consultaste la versión impresa.'),
        ('s5_ilustrativo', 'apa7_10.wav', 'buho', 'Y recuerda: ese enlace es solo un ejemplo ilustrativo; debes utilizar el DOI real de tu artículo.'),
        ('s6_cierre', 'apa7_10.wav', 'buho', '¡No pierdas este detalle al elaborar tus referencias!'),
        ('s7_cta', 'apa7_10.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s8_marca', 'apa7_10.wav', 'buho', 'Grupo Cea. Apa siete sin complicaciones.',
         'GROUP CEA. APA 7 sin complicaciones.'),
    ],
    'cea-apa7-11': [
        ('s1_gancho', 'apa7_11.wav', 'buho', '¿Tus tablas y figuras están desordenadas? ¡Cuidado! Apa siete también establece cómo debes presentarlas.',
         '¿Tus tablas y figuras están desordenadas? ¡Cuidado! APA 7 también establece cómo debes presentarlas.'),
        ('s2_intro', 'apa7_11.wav', 'buho', 'Te enseño los elementos básicos que debes revisar en tu tesis.'),
        ('s3_numero', 'apa7_11.wav', 'buho', 'Primero: el número de la tabla debe ir en negrita.'),
        ('s4_titulo', 'apa7_11.wav', 'buho', 'Segundo: el título debe colocarse debajo del número, en cursiva y con una descripción clara.'),
        ('s5_contenido', 'apa7_11.wav', 'buho', 'Tercero: coloca el contenido de la tabla debajo del título.'),
        ('s6_nota', 'apa7_11.wav', 'buho', 'Cuarto: agrega una nota debajo cuando necesites explicar abreviaturas, información o la procedencia de los datos.'),
        ('s7_figura', 'apa7_11.wav', 'buho', 'Ahora observa una figura. ¡Las figuras también llevan número en negrita, título en cursiva y una nota cuando sea necesaria!'),
        ('s8_orden', 'apa7_11.wav', 'buho', 'Recuerda que las tablas y figuras deben numerarse en el orden en que aparecen y mencionarse en el texto.'),
        ('s9_cierre', 'apa7_11.wav', 'buho', '¡No basta con insertar una tabla o imagen! También debes presentarla correctamente.'),
        ('s10_comenta', 'apa7_11.wav', 'buho', '¿Qué otro tema de Apa siete quieres que expliquemos? Escríbelo en los comentarios.',
         '¿Qué otro tema de APA 7 quieres que expliquemos? Escríbelo en los comentarios.'),
        ('s11_cta', 'apa7_11.wav', 'buho', '¡Síguenos y comparte este video para aprender más sobre tesis y normas Apa siete!',
         '¡Síguenos y comparte este video para aprender más sobre tesis y normas APA 7!'),
        ('s12_marca', 'apa7_11.wav', 'buho', 'Grupo Cea. Calidad en cada detalle de tu tesis.',
         'GROUP CEA. Calidad en cada detalle de tu tesis.'),
    ],
})
# videos con diálogo de varias voces (una toma por personaje o por frase): build3
DIALOGOS = {**JURADO3, **AVIMAX, **APA7}


def build(project):
    src, scenes = EXPLICA[project]
    path = RAW / src
    full = ' '.join(s[1] for s in scenes)
    r = alinear(str(path), full)
    if project.startswith(REPARTO):
        r['inicios'] = repartir(r)
    words, starts, pauses = r['palabras'], r['inicios'], r['pausas']
    segs, i = [], 0
    for idx, (sid, text, sub) in enumerate(scenes):
        toks = TOKEN.findall(text)
        n = len(toks)
        w, t = words[i:i + n], starts[i:i + n]
        if isinstance(sub, list):              # fichas visibles una a una ('' = se funde con la anterior)
            if len(sub) != n:
                raise SystemExit(f'{project}/{sid}: {len(sub)} fichas de subtítulo para {n} palabras')
            vis, sub = sub, ' '.join(v for v in sub if v)
        else:
            vis = TOKEN.findall(sub) if sub else toks
            if len(vis) != n:
                vis = toks
        seen, marks = {}, {}
        for p, tt in zip(w, t):
            k = clave(p)
            seen[k] = seen.get(k, 0) + 1
            marks[k if seen[k] == 1 else f'{k}_{seen[k]}'] = tt
        marks.update(FIX.get(project, {}).get(sid, {}))
        segs.append(dict(id=sid, text=text, sub=sub or text, first=t[0], marks=marks,
                         words=[[v, marks.get(k, tt)] for v, tt, k in zip(vis, t, list(marks.keys())[:n]) if v]))
        i += n
    if i != len(words):
        raise SystemExit(f'{project}: {len(words)} palabras alineadas, {i} repartidas')
    # cortes en el centro de la pausa que precede a cada escena
    for a, b in zip(segs, segs[1:]):
        tb = b['first']
        prev = [(pa, pb) for pa, pb in pauses if pb <= tb + 0.06 and pb >= tb - 0.6]
        cut = (prev[-1][0] + prev[-1][1]) / 2 if prev else tb - 0.08
        a['cut_b'] = b['cut_a'] = round(cut, 3)
    segs[0]['cut_a'], segs[-1]['cut_b'] = 0.0, 99.0
    out = dict(src=src, segments=[])
    for s in segs:
        if s['id'] in OMITIR.get(project, set()):
            continue
        d = dict(id=s['id'], text=s['text'], sub=s['sub'], cut=[s['cut_a'], s['cut_b']], marks=s['marks'],
                 words=s['words'])
        if s is segs[0]:
            d['max_pause'] = 0.30
        out['segments'].append(d)
    OUT.mkdir(exist_ok=True)
    (OUT / f'{project}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{project}: {r["dur"]:.2f} s · voz {r["voz"][0]:.2f}–{r["voz"][1]:.2f} · pausas '
          + ', '.join(f'{a:.2f}–{b:.2f}' for a, b in pauses if b - a >= 0.25))
    for s in out['segments']:
        print(f'  {s["id"]:<15} cut {s["cut"][0]:6.2f}–{s["cut"][1]:6.2f} · '
              + '  '.join(f'{k}={v:.2f}' for k, v in s['marks'].items()))


# cortes manuales entre escenas de una misma toma (build3): {proyecto: {escena siguiente: segundo del archivo original}}
# · APA 7 · 1: entre «…te has dado cuenta!» y «Quédate…» hay dos pausas con una inspiración en medio (10,78–10,99 s); el
#   corte va en la primera pausa para que la inspiración quede con la frase que sigue y no alargue el gancho.
CORTES = {'cea-apa7-01': {'s2_intro': 10.62}}

# APA 7 · videos 2–11: palabras que el DTW ubica en el tramo de voz vecino (verificado con la energía de cada tramo:
# sílabas por segundo fuera de lo normal); el tiempo solo indica el tramo correcto, luego repartir() las reparte.
TRAMO_FIX = {
    'cea-apa7-02': {'s3_narrativa': {'el': 14.63, 'y': 17.66, 'el_2': 17.7}, 's4_parentetica': {'tanto': 20.85, 'el': 20.9}},
    'cea-apa7-03': {'s4_correcto': {'y_2': 27.59}},
    'cea-apa7-04': {'s6_cta': {'siguenos': 33.47}},
    'cea-apa7-05': {'s5_correcto': {'la_2': 29.28}},
    'cea-apa7-07': {'s5_recuerda': {'recuerda': 30.3, 'no': 31.26, 'se': 31.3, 'incluye': 31.35, 'en': 31.4, 'porque': 33.56,
                                    'el': 33.6}},
    'cea-apa7-09': {'s7_comenta': {'o': 40.8}},
    'cea-apa7-11': {'s7_figura': {'y': 40.06, 'una_2': 40.1}},
}


def build3(project):
    """Nivel 3: varias tomas (una por personaje) → escenas en el orden del guion, cada una con src y speaker."""
    lineas = DIALOGOS[project]
    por_src = {}
    for sid, src, quien, text, *resto in lineas:          # 5.º campo opcional: subtítulo (mismas palabras)
        por_src.setdefault(src, []).append((sid, quien, text, resto[0] if resto else text))
    hechas = {}
    for src, escenas in por_src.items():
        r = alinear(str(RAW / src), ' '.join(e[2] for e in escenas))
        v0, v1 = r['voz']
        if r['pausas'] and r['pausas'][0][0] <= v0 + 0.05:   # «voz» desde 0 por un ruidito: empieza tras la 1.ª pausa
            r['voz'] = (r['pausas'][0][1], v1)
        tf = TRAMO_FIX.get(project, {})
        if tf:                                   # palabras que el DTW deja en el tramo vecino (se corrige antes de repartir)
            ini, off = list(r['inicios']), 0
            for sid, _q, text, _s in escenas:
                vistos = {}
                for j, p in enumerate(TOKEN.findall(text)):
                    k = clave(p)
                    vistos[k] = vistos.get(k, 0) + 1
                    kk = k if vistos[k] == 1 else f'{k}_{vistos[k]}'
                    if kk in tf.get(sid, {}):
                        ini[off + j] = tf[sid][kk]
                off += len(TOKEN.findall(text))
            r['inicios'] = ini
        r['inicios'] = repartir(r)
        words, starts, pauses = r['palabras'], r['inicios'], r['pausas']
        lst, i = [], 0
        for sid, quien, text, sub in escenas:
            toks = TOKEN.findall(text)
            n = len(toks)
            w, t = words[i:i + n], starts[i:i + n]
            seen, marks, claves = {}, {}, []
            for p, tt in zip(w, t):
                k = clave(p)
                seen[k] = seen.get(k, 0) + 1
                kk = k if seen[k] == 1 else f'{k}_{seen[k]}'
                marks[kk] = tt
                claves.append(kk)
            marks.update(FIX.get(project, {}).get(sid, {}))
            # (first: la marca de la primera palabra ya corregida, para que el corte entre escenas use el tiempo bueno)
            if isinstance(sub, list):              # fichas visibles una a una ('' = se funde con la anterior)
                if len(sub) != n:
                    raise SystemExit(f'{project}/{sid}: {len(sub)} fichas de subtítulo para {n} palabras')
                pares = [[v, marks[k]] for v, k in zip(sub, claves) if v]
                sub = ' '.join(v for v in sub if v)
            else:
                pares = [[v, marks[k]] for v, k in zip(toks, claves)]
            lst.append(dict(id=sid, src=src, speaker=quien, text=text, sub=sub, first=marks[claves[0]], marks=marks,
                            words=pares))
            i += n
        if i != len(words):
            raise SystemExit(f'{project}/{src}: {len(words)} palabras alineadas, {i} repartidas')
        for a, b in zip(lst, lst[1:]):
            tb = b['first']
            prev = [(pa, pb) for pa, pb in pauses if pb <= tb + 0.06 and pb >= tb - 0.8]
            cut = (prev[-1][0] + prev[-1][1]) / 2 if prev else tb - 0.08
            cut = CORTES.get(project, {}).get(b['id'], cut)      # corte manual (tiempo del archivo original)
            a['cut_b'] = b['cut_a'] = round(cut, 3)
        lst[0]['cut_a'], lst[-1]['cut_b'] = 0.0, 99.0
        print(f'{project} · {src}: {r["dur"]:.2f} s · voz {r["voz"][0]:.2f}–{r["voz"][1]:.2f} · pausas '
              + ', '.join(f'{a:.2f}–{b:.2f}' for a, b in pauses if b - a >= 0.25))
        for s in lst:
            hechas[s['id']] = s
    out = dict(src=lineas[0][1], segments=[])
    for sid, *_ in lineas:
        s = hechas[sid]
        out['segments'].append(dict(id=sid, src=s['src'], speaker=s['speaker'], text=s['text'], sub=s['sub'],
                                    cut=[s['cut_a'], s['cut_b']], marks=s['marks'], words=s['words']))
    OUT.mkdir(exist_ok=True)
    (OUT / f'{project}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for s in out['segments']:
        print(f'  {s["id"]:<13} {s["speaker"]:<10} cut {s["cut"][0]:6.2f}–{s["cut"][1]:6.2f} · '
              + '  '.join(f'{k}={v:.2f}' for k, v in s['marks'].items()))


if __name__ == '__main__':
    for p in (sys.argv[1:] or list(EXPLICA)):
        build3(p) if p in DIALOGOS else build(p)
