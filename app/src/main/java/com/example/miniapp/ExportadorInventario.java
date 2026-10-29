package com.example.miniapp;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Exporta todo el inventario a un ZIP listo para moverlo a otro equipo.
 *
 * Dentro del ZIP:
 *
 *   inventario.json      datos de productos (y ventas si se piden)
 *   imagenes/*.jpg       las fotos, con el mismo nombre que referencia el JSON
 *   LEEME.txt            qué es esto y cómo se vuelve a importar
 *
 * Se eligió ZIP y no un JSON único con las imágenes en base64 porque el base64
 * engorda un tercio el archivo y un inventario de 40 productos con dos fotos
 * cada uno pasa de 25 MB, que WhatsApp no deja enviar. El ZIP con la carpeta de
 * imágenes queda en la mitad y se comparte sin problema.
 */
public final class ExportadorInventario {

    public static final String FORMATO = "cea-miniapp-inventario";
    public static final int VERSION = 1;

    private ExportadorInventario() {}

    /**
     * Construye el ZIP y devuelve el archivo creado.
     *
     * @param incluirImagenes copia las fotos dentro del ZIP
     * @param incluirVentas   agrega el historial de ventas al JSON
     */
    public static File exportar(Context contexto, List<Product> productos, List<Sale> ventas,
                                String nombreNegocio, String rubro,
                                boolean incluirImagenes, boolean incluirVentas) throws Exception {

        File carpeta = new File(contexto.getCacheDir(), "exportaciones");
        if (!carpeta.exists() && !carpeta.mkdirs()) {
            throw new Exception("No pude crear la carpeta de exportación.");
        }

        String marca = new SimpleDateFormat("yyyy-MM-dd_HHmm", Locale.US).format(new Date());
        File zip = new File(carpeta, "inventario_" + marca + ".zip");

        JSONObject raiz = new JSONObject();
        raiz.put("formato", FORMATO);
        raiz.put("version", VERSION);
        raiz.put("exportado_en", new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssZ", Locale.US).format(new Date()));

        JSONObject negocio = new JSONObject();
        negocio.put("nombre", texto(nombreNegocio));
        negocio.put("rubro", texto(rubro));
        raiz.put("negocio", negocio);

        JSONArray productosJson = new JSONArray();
        List<String> imagenesFaltantes = new ArrayList<>();
        int imagenesIncluidas = 0;

        ZipOutputStream salida = new ZipOutputStream(
                new BufferedOutputStream(new FileOutputStream(zip)));

        try {
            for (Product producto : productos) {
                JSONObject item = new JSONObject();
                item.put("id", producto.id);
                item.put("nombre", texto(producto.name));
                item.put("categoria", texto(producto.category));
                item.put("precio", producto.price);
                item.put("stock", producto.stock);
                item.put("descripcion", texto(producto.desc));

                if (incluirImagenes) {
                    JSONObject imagenes = new JSONObject();

                    if (producto.photoPath != null && !producto.photoPath.isEmpty()) {
                        String entrada = "imagenes/foto_" + producto.id + ".jpg";
                        if (copiarAlZip(salida, producto.photoPath, entrada)) {
                            imagenes.put("foto", entrada);
                            imagenesIncluidas++;
                        } else {
                            imagenesFaltantes.add(entrada);
                        }
                    }

                    if (producto.catalogPath != null && !producto.catalogPath.isEmpty()) {
                        String entrada = "imagenes/catalogo_" + producto.id + ".jpg";
                        if (copiarAlZip(salida, producto.catalogPath, entrada)) {
                            imagenes.put("catalogo", entrada);
                            imagenesIncluidas++;
                        } else {
                            imagenesFaltantes.add(entrada);
                        }
                    }

                    if (imagenes.length() > 0) item.put("imagenes", imagenes);
                }

                productosJson.put(item);
            }

            raiz.put("productos", productosJson);

            if (incluirVentas) {
                raiz.put("ventas", ventasJson(ventas));
            }

            JSONObject totales = new JSONObject();
            totales.put("productos", productos.size());
            totales.put("imagenes", imagenesIncluidas);
            if (incluirVentas) totales.put("ventas", ventas == null ? 0 : ventas.size());
            raiz.put("totales", totales);

            if (!imagenesFaltantes.isEmpty()) {
                raiz.put("imagenes_faltantes", new JSONArray(imagenesFaltantes));
            }

            escribirTexto(salida, "inventario.json", raiz.toString(2));
            escribirTexto(salida, "LEEME.txt", leerme(nombreNegocio, productos.size(),
                    imagenesIncluidas, incluirVentas ? (ventas == null ? 0 : ventas.size()) : 0));

        } finally {
            salida.close();
        }

        return zip;
    }

    private static JSONArray ventasJson(List<Sale> ventas) throws Exception {
        JSONArray arreglo = new JSONArray();
        if (ventas == null) return arreglo;

        for (Sale venta : ventas) {
            JSONObject item = new JSONObject();
            item.put("codigo", texto(venta.code));
            item.put("fecha", new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssZ", Locale.US)
                    .format(new Date(venta.when)));
            item.put("total", venta.payableTotal());
            item.put("metodo_pago", texto(venta.payMethod));
            item.put("recibido", venta.received);
            item.put("vuelto", venta.change);

            JSONArray lineas = new JSONArray();
            for (Sale.Line linea : venta.lines) {
                JSONObject detalle = new JSONObject();
                detalle.put("nombre", texto(linea.name));
                detalle.put("cantidad", linea.qty);
                detalle.put("precio_unitario", linea.unit);
                lineas.put(detalle);
            }
            item.put("lineas", lineas);
            arreglo.put(item);
        }
        return arreglo;
    }

    /** Copia un archivo del disco al ZIP. Devuelve false si ya no existe. */
    private static boolean copiarAlZip(ZipOutputStream salida, String ruta, String entrada) {
        File archivo = new File(ruta);
        if (!archivo.exists() || !archivo.isFile()) return false;

        try (InputStream origen = new FileInputStream(archivo)) {
            salida.putNextEntry(new ZipEntry(entrada));
            byte[] bloque = new byte[8192];
            int leidos;
            while ((leidos = origen.read(bloque)) != -1) {
                salida.write(bloque, 0, leidos);
            }
            salida.closeEntry();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static void escribirTexto(ZipOutputStream salida, String entrada, String contenido)
            throws Exception {
        salida.putNextEntry(new ZipEntry(entrada));
        salida.write(contenido.getBytes("UTF-8"));
        salida.closeEntry();
    }

    private static String leerme(String negocio, int productos, int imagenes, int ventas) {
        return "Inventario exportado desde la app de " + texto(negocio) + "\n"
                + "\n"
                + "Contenido:\n"
                + "  inventario.json  " + productos + " productos, " + imagenes + " imágenes"
                + (ventas > 0 ? ", " + ventas + " ventas" : "") + "\n"
                + "  imagenes/        fotos referenciadas desde el JSON\n"
                + "\n"
                + "Cada producto trae su id, nombre, categoría, precio, stock y descripción.\n"
                + "El campo \"imagenes\" guarda la ruta del archivo dentro de este ZIP.\n"
                + "\n"
                + "Para restaurarlo en otro equipo, importá este ZIP desde la app.\n"
                + "No borres la carpeta imagenes/: sin ella las fotos no se recuperan.\n";
    }

    private static String texto(String valor) {
        return valor == null ? "" : valor;
    }
}
