package com.example.miniapp;

import android.graphics.Bitmap;

/** Modelo de producto del inventario. */
public class Product {
    public int id;
    public String name;
    public String category;
    public double price;
    public int stock;
    public int image;              // drawable local de ejemplo
    public Bitmap photo;           // foto original tomada (opcional)
    public Bitmap catalogImage;    // imagen de catálogo generada por IA (opcional)
    public String desc;            // descripción corta del producto
    public String photoPath;       // ruta interna de la foto (persistencia)
    public String catalogPath;     // ruta interna de la imagen de catálogo (persistencia)

    public Product(int id, String name, String category, double price, int stock, int image) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.price = price;
        this.stock = stock;
        this.image = image;
    }

    /** Imagen a mostrar: la de catálogo si existe; si no, la foto; si no, el drawable. */
    public Bitmap displayBitmap() {
        if (catalogImage != null) return catalogImage;
        if (photo != null) return photo;
        return null;
    }
}
