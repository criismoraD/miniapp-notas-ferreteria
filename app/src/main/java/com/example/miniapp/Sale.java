package com.example.miniapp;

import java.util.Date;

/** Modelo de venta registrada. */
public class Sale {
    public String name;
    public int qty;
    public double total;
    public String time;   // hora "h:mm a"
    public long when;     // timestamp en ms para agrupar por día

    public Sale(String name, int qty, double total, String time) {
        this.name = name;
        this.qty = qty;
        this.total = total;
        this.time = time;
        this.when = System.currentTimeMillis();
    }

    public Sale(String name, int qty, double total, String time, long when) {
        this.name = name;
        this.qty = qty;
        this.total = total;
        this.time = time;
        this.when = when;
    }

    public Date date() {
        return new Date(when);
    }
}
