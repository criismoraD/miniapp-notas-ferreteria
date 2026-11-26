#!/usr/bin/env python3
"""Generador de imágenes para el catálogo de Venta de Café usando gemini-3.1-flash-lite-image.
Guarda las imágenes en app/src/main/res/drawable-nodpi/ con formato JPEG.
"""
import os
import sys
import json
import base64
import urllib.request
import time
from PIL import Image
import io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRAWABLE_DIR = os.path.join(ROOT, "app", "src", "main", "res", "drawable-nodpi")
PROPERTIES_PATH = os.path.join(ROOT, "local.properties")

def get_api_key():
    if os.path.exists(PROPERTIES_PATH):
        with open(PROPERTIES_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("GEMINI_PAID_KEY="):
                    k = line.split("=", 1)[1].strip()
                    if k:
                        return k
                elif line.startswith("GEMINI_FREE_KEY=") and not line.startswith("GEMINI_PAID_KEY="):
                    free_k = line.split("=", 1)[1].strip()
    return os.environ.get("GEMINI_PAID_KEY") or os.environ.get("GEMINI_FREE_KEY")

API_KEY = get_api_key()
URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent"

PRODUCTS = [
    ("product_cafe_grano.jpg", "Professional studio product photography of a premium craft paper bag of whole bean specialty coffee labeled 'Bourbon 250g' with coffee beans scattered near it, warm soft lighting, clean solid neutral studio background, 4k"),
    ("product_cafe_geisha.jpg", "Professional studio product photography of an elegant matte black coffee bag with gold lettering labeled 'Geisha Specialty Coffee 250g', clean warm studio background, premium aesthetic, 4k"),
    ("product_cafe_molido.jpg", "Professional studio product photography of a sealed artisan coffee pouch labeled 'Café Molido' next to a small wooden bowl of freshly ground coffee, warm studio lighting, 4k"),
    ("product_cafe_espresso.jpg", "Professional studio product photography of a 500g coffee package labeled 'Espresso Blend Dark Roast', rich dark espresso beans, studio lighting, clean background, 4k"),
    ("product_cold_brew.jpg", "Professional studio product photography of an amber glass bottle of cold brew coffee with minimalist label 'Cold Brew Artisanal 300ml' and condensation drops, clean studio backdrop, 4k"),
    ("product_cappuccino.jpg", "Professional studio photography of a cappuccino in a ceramic cup with latte art on top, sitting on a saucer, clean warm cafe studio lighting, 4k"),
    ("product_latte.jpg", "Professional studio photography of a vanilla latte in a glass mug with creamy foam and cinnamon dust on top, clean minimalist background, 4k"),
    ("product_americano.jpg", "Professional studio product photography of a steaming hot double Americano black coffee in a modern ceramic mug on saucer, clean solid studio background, 4k"),
    ("product_prensa_francesa.jpg", "Professional studio product photography of a modern 600ml glass and stainless steel French press coffee maker with freshly brewed coffee inside, clean studio background, 4k"),
    ("product_cafetera_moka.jpg", "Professional studio product photography of a classic polished aluminum Italian moka pot stovetop espresso maker, clean bright studio background, 4k"),
    ("product_molinillo_manual.jpg", "Professional studio product photography of a sleek stainless steel and wood manual coffee grinder with ceramic burrs, studio lighting, clean background, 4k"),
    ("product_filtros_v60.jpg", "Professional studio product photography of a box of V60 cone paper coffee filters size 02, clean white and natural look, studio lighting, 4k"),
    ("product_croissant.jpg", "Professional studio food photography of a golden flaky French butter croissant on a small white plate, bakery style, soft warm studio lighting, 4k"),
    ("product_queque_zanahoria.jpg", "Professional studio food photography of a slice of moist carrot cake with walnuts and light frosting on a ceramic dessert plate, warm studio lighting, 4k"),
    ("product_taza_ceramica.jpg", "Professional studio product photography of an artisanal matte ceramic coffee mug in warm earthy tone, clean studio background, soft lighting, 4k")
]

def generate_and_save(filename, prompt):
    dest = os.path.join(DRAWABLE_DIR, filename)
    if os.path.exists(dest):
        print(f"Skipping {filename}, already exists.")
        return True

    print(f"Generating {filename}...")
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": "1:1", "imageSize": "1K"}
        }
    }

    req = urllib.request.Request(
        URL,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": API_KEY},
        method="POST"
    )

    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                parts = data["candidates"][0]["content"]["parts"]
                for p in parts:
                    if "inlineData" in p:
                        raw_bytes = base64.b64decode(p["inlineData"]["data"])
                        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
                        # Resize to standard 720x540 or 720x720
                        img = img.resize((720, 540), Image.Resampling.LANCZOS)
                        img.save(dest, "JPEG", quality=90)
                        print(f"Saved {dest} ({img.size})")
                        return True
        except Exception as e:
            print(f"Attempt {attempt+1} failed for {filename}: {e}")
            time.sleep(2)
    return False

def generate_coffee_pattern():
    """Genera un patrón de fondo sutil con motivos de café (granos y tazas) o textura cálida."""
    dest = os.path.join(DRAWABLE_DIR, "patron_cafe.png")
    if os.path.exists(dest):
        print("patron_cafe.png already exists.")
        return
    print("Generating patron_cafe.png...")
    # Crear un patrón vectorial/suave con PIL de 512x512
    from PIL import ImageDraw
    size = 512
    # Fondo crema claro como papel
    im = Image.new("RGBA", (size, size), (247, 243, 238, 255))
    d = ImageDraw.Draw(im)
    
    # Dibujar pequeños granos de café estilizados y tazas con líneas finas y tenues
    line_col = (192, 120, 80, 28) # café terracota muy sutil
    
    # Grid de granitos de café con línea divisoria curvada
    step = 64
    for y in range(0, size, step):
        for x in range(0, size, step):
            cx = x + 32 + ((y // step) % 2) * 16
            cy = y + 32
            # Grano de café: elipse rotada o 2 curvas
            r = 10
            d.ellipse([cx - r, cy - r*1.4, cx + r, cy + r*1.4], outline=line_col, width=2)
            d.arc([cx - r*0.6, cy - r*1.2, cx + r*0.6, cy + r*1.2], start=45, end=225, fill=line_col, width=2)
            # pequeña taza cada dos filas
            if (x // step + y // step) % 3 == 0:
                tx = (cx + 32) % size
                ty = (cy + 16) % size
                d.arc([tx - 8, ty - 6, tx + 8, ty + 6], start=0, end=180, fill=line_col, width=2)
                d.line([tx - 8, ty, tx + 8, ty], fill=line_col, width=2)
                d.arc([tx + 7, ty - 4, tx + 13, ty + 4], start=270, end=90, fill=line_col, width=2)

    im.convert("RGB").save(dest, "PNG")
    print(f"Saved {dest}")

def main():
    if not API_KEY:
        print("ERROR: No Gemini API Key found!")
        sys.exit(1)
    
    generate_coffee_pattern()
    
    success = 0
    for fn, prompt in PRODUCTS:
        if generate_and_save(fn, prompt):
            success += 1
        time.sleep(1)
    print(f"Finished: {success}/{len(PRODUCTS)} images ready.")

if __name__ == "__main__":
    main()
