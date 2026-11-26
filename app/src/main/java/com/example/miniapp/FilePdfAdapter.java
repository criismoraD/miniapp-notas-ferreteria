package com.example.miniapp;

import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** Adapter simple para imprimir un PDF ya generado. */
public class FilePdfAdapter extends PrintDocumentAdapter {
    private final File file;

    public FilePdfAdapter(File file) { this.file = file; }

    @Override
    public void onLayout(PrintAttributes oldAttrs, PrintAttributes newAttrs,
                         CancellationSignal cancel, LayoutResultCallback cb, android.os.Bundle extras) {
        if (cancel.isCanceled()) { cb.onLayoutCancelled(); return; }
        PrintDocumentInfo info = new PrintDocumentInfo.Builder("reporte_ventas.pdf")
                .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                .setPageCount(PrintDocumentInfo.PAGE_COUNT_UNKNOWN)
                .build();
        cb.onLayoutFinished(info, true);
    }

    @Override
    public void onWrite(PageRange[] pages, ParcelFileDescriptor dest,
                        CancellationSignal cancel, WriteResultCallback cb) {
        try {
            InputStream in = new FileInputStream(file);
            OutputStream out = new FileOutputStream(dest.getFileDescriptor());
            byte[] buf = new byte[8192];
            int r;
            while ((r = in.read(buf)) > 0) out.write(buf, 0, r);
            in.close();
            out.close();
            cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
        } catch (Exception e) {
            cb.onWriteFailed(e.getMessage());
        }
    }
}
