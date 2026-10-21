package com.example.miniapp;

import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.chip.Chip;

import java.util.Locale;

/**
 * Diálogo de cobro: método de pago, monto recibido y cálculo automático del
 * vuelto (misma lógica del POS de zapatos, adaptada al estilo de la app).
 */
public final class CobroDialog {

    /** Resultado del cobro confirmado por el usuario. */
    public interface Result {
        /** @param method método de pago elegido
         *  @param received monto recibido (el total si el pago no fue en efectivo)
         *  @param change vuelto entregado (0 si el pago no fue en efectivo) */
        void onPaid(String method, double received, double change);
    }

    private CobroDialog() {}

    private static final String[] METHODS = {"Efectivo", "Tarjeta", "Yape", "Plin", "Transferencia"};

    /** Densidad de pantalla cacheada para convertir dp sin recibir la Activity. */
    private static float density = 1f;

    public static void show(AppCompatActivity act, String store, double total, int qty, Result cb) {
        density = act.getResources().getDisplayMetrics().density;
        final LinearLayout panel=new LinearLayout(act);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(dp(act,22),dp(act,20),dp(act,22),dp(act,22));
        panel.setBackground(Glass.glassCard(act,Glass.PAPER,26,1f));

        panel.addView(tv(act,"💳 Cobrar venta",22,Glass.INK,true));
        panel.addView(tv(act,qty+" producto"+(qty==1?"":"s")+"  ·  "+store,16,Glass.MUTED,false),
                lp(0,0,0,14));

        LinearLayout totalRow=new LinearLayout(act);
        totalRow.setGravity(Gravity.CENTER_VERTICAL);
        totalRow.setPadding(dp(act,16),dp(act,14),dp(act,16),dp(act,14));
        totalRow.setBackground(Glass.glassGold(act,16));
        totalRow.addView(tv(act,"Total a cobrar:",17,Glass.INK,true),new LinearLayout.LayoutParams(0,-2,1f));
        totalRow.addView(tv(act,"S/ "+money(total),22,Glass.CORP_BLUE,true));
        panel.addView(totalRow,lp(0,0,0,14));

        panel.addView(tv(act,"Método de pago",16,Glass.INK,true),lp(0,0,0,8));
        HorizontalScrollView sc=new HorizontalScrollView(act);
        sc.setHorizontalScrollBarEnabled(false);
        sc.setClipToPadding(false);
        LinearLayout chips=new LinearLayout(act);
        chips.setOrientation(LinearLayout.HORIZONTAL);
        sc.addView(chips);
        panel.addView(sc,lp(0,0,0,12));

        // --- Bloque efectivo: monto recibido y vuelto ---
        final LinearLayout cashBox=new LinearLayout(act);
        cashBox.setOrientation(LinearLayout.VERTICAL);
        cashBox.setPadding(dp(act,14),dp(act,12),dp(act,14),dp(act,14));
        cashBox.setBackground(Glass.glassCard(act,Color.WHITE,18,1f));

        cashBox.addView(tv(act,"Monto recibido",15,Glass.INK,true));
        final EditText amount=new EditText(act);
        amount.setInputType(InputType.TYPE_CLASS_NUMBER|InputType.TYPE_NUMBER_FLAG_DECIMAL);
        amount.setText(String.format(Locale.US,"%.2f",total));
        amount.setTextSize(18);
        amount.setTextColor(Glass.INK);
        amount.setHint("0.00");
        amount.setPadding(dp(act,14),dp(act,10),dp(act,14),dp(act,10));
        amount.setBackground(Glass.glassCard(act,Glass.SURFACE_CONTAINER,14,1f));
        cashBox.addView(amount,lp(0,0,0,10));

        // Montos rápidos (billetes y monedas frecuentes).
        LinearLayout quick=new LinearLayout(act);
        quick.setOrientation(LinearLayout.HORIZONTAL);
        final double[] suggestions={Math.ceil(total),Math.ceil(total/10)*10,Math.ceil(total/50)*50,Math.ceil(total/100)*100};
        for(int i=0;i<suggestions.length;i++){
            final double val=suggestions[i];
            if(val<=0)continue;
            final Chip q=new Chip(act);
            q.setText("S/ "+money(val));
            q.setTextSize(13);
            q.setCheckable(false);
            q.setChipMinHeight(dp(40));
            q.setChipCornerRadius(dp(12));
            q.setChipBackgroundColor(ColorStateList.valueOf(Color.WHITE));
            q.setChipStrokeColor(ColorStateList.valueOf(Glass.LINE));
            q.setChipStrokeWidth(dp(1));
            q.setTextColor(Glass.INK);
            q.setOnClickListener(v->{
                Glass.pressBounce(q);
                amount.setText(String.format(Locale.US,"%.2f",val));
                amount.setSelection(amount.getText().length());
            });
            quick.addView(q);
        }
        cashBox.addView(quick,lp(0,0,0,12));

        final LinearLayout changeRow=new LinearLayout(act);
        changeRow.setGravity(Gravity.CENTER_VERTICAL);
        changeRow.setPadding(dp(act,14),dp(act,10),dp(act,14),dp(act,10));
        changeRow.setBackground(Glass.glassGold(act,14));
        changeRow.addView(tv(act,"Vuelto:",17,Glass.INK,true),new LinearLayout.LayoutParams(0,-2,1f));
        final TextView changeVal=tv(act,"S/ 0.00",20,Glass.CORP_BLUE,true);
        changeRow.addView(changeVal);
        cashBox.addView(changeRow);

        final Runnable refreshChange=new Runnable(){
            @Override public void run(){
                double got=parse(amount.getText().toString());
                double chg=got-total;
                if(chg<0){
                    changeVal.setText("Falta S/ "+money(-chg));
                    changeVal.setTextColor(Color.rgb(185,40,40));
                }else{
                    changeVal.setText("S/ "+money(chg));
                    changeVal.setTextColor(Glass.CORP_BLUE);
                }
            }
        };
        amount.addTextChangedListener(new TextWatcher(){
            @Override public void beforeTextChanged(CharSequence s,int a,int b,int c){}
            @Override public void onTextChanged(CharSequence s,int a,int b,int c){refreshChange.run();}
            @Override public void afterTextChanged(Editable s){}
        });

        panel.addView(cashBox,lp(0,0,0,14));

        // --- Botones ---
        LinearLayout actions=new LinearLayout(act);
        actions.setOrientation(LinearLayout.HORIZONTAL);

        Button cancel=new Button(act);
        cancel.setText("Cancelar");
        cancel.setTextColor(Glass.INK);
        cancel.setTextSize(16);
        cancel.setTypeface(null,Typeface.BOLD);
        cancel.setAllCaps(false);
        cancel.setBackground(Glass.glassCard(act,Color.WHITE,16,1f));

        final Button confirm=new Button(act);
        confirm.setText("Confirmar pago");
        confirm.setTextColor(Glass.INK);
        confirm.setTextSize(16);
        confirm.setTypeface(null,Typeface.BOLD);
        confirm.setAllCaps(false);
        confirm.setBackground(Glass.goldButton(act,16));

        actions.addView(cancel,new LinearLayout.LayoutParams(0,dp(54),1f));
        LinearLayout.LayoutParams confirmLp=new LinearLayout.LayoutParams(0,dp(54),1.35f);
        confirmLp.leftMargin=dp(act,10);
        actions.addView(confirm,confirmLp);
        panel.addView(actions,lp(0,0,0,0));

        // --- Chips de método de pago ---
        final String[] selected={METHODS[0]};
        final Chip[] chipRefs=new Chip[METHODS.length];
        for(int i=0;i<METHODS.length;i++){
            final String m=METHODS[i];
            final Chip c=new Chip(act);
            c.setText(m);
            c.setTextSize(13);
            c.setCheckable(true);
            c.setChecked(i==0);
            c.setChipMinHeight(dp(40));
            c.setEnsureMinTouchTargetSize(true);
            c.setChipCornerRadius(dp(12));
            c.setChipBackgroundColor(ColorStateList.valueOf(i==0?Glass.GOLD_BRIGHT:Color.WHITE));
            c.setChipStrokeColor(ColorStateList.valueOf(Glass.INK));
            c.setChipStrokeWidth(dp(2));
            c.setTextColor(Glass.INK);
            c.setRippleColor(ColorStateList.valueOf(Glass.withAlpha(Glass.INK,0.12f)));
            LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(-2,dp(44));
            cp.setMargins(0,dp(act,2),dp(act,8),dp(act,2));
            chips.addView(c,cp);
            chipRefs[i]=c;
            final int index=i;
            c.setOnClickListener(v->{
                selected[0]=m;
                for(int j=0;j<chipRefs.length;j++){
                    chipRefs[j].setChipBackgroundColor(ColorStateList.valueOf(j==index?Glass.GOLD_BRIGHT:Color.WHITE));
                }
                // En efectivo se pide el monto recibido; en el resto el pago es exacto.
                cashBox.setVisibility("Efectivo".equals(m)?View.VISIBLE:View.GONE);
                refreshChange.run();
            });
        }

        refreshChange.run();

        final android.app.AlertDialog[] holder=new android.app.AlertDialog[1];
        android.app.AlertDialog dlg=new android.app.AlertDialog.Builder(act)
                .setView(panel)
                .setCancelable(true)
                .create();
        holder[0]=dlg;

        cancel.setOnClickListener(v->{if(holder[0]!=null)holder[0].dismiss();});
        confirm.setOnClickListener(v->{
            String method=selected[0];
            if("Efectivo".equals(method)){
                double got=parse(amount.getText().toString());
                if(got+0.001<total){
                    Toast.makeText(act,"El monto recibido es menor al total",Toast.LENGTH_SHORT).show();
                    return;
                }
                double chg=Math.round((got-total)*100.0)/100.0;
                if(holder[0]!=null)holder[0].dismiss();
                cb.onPaid(method,got,chg);
                return;
            }
            if(holder[0]!=null)holder[0].dismiss();
            cb.onPaid(method,total,0);
        });

        dlg.show();
        Glass.dialogEnter(panel);
    }

    /** Convierte el texto del monto a número; 0 si no es válido. */
    private static double parse(String s){
        if(s==null)return 0;
        String clean=s.trim().replace(",",".");
        if(clean.isEmpty())return 0;
        try{return Double.parseDouble(clean);}catch(Exception e){return 0;}
    }

    private static TextView tv(AppCompatActivity act,String text,int size,int color,boolean bold){
        TextView v=new TextView(act);
        v.setText(text);
        v.setTextSize(size);
        v.setTextColor(color);
        v.setTypeface(Typeface.create("sans-serif",bold?Typeface.BOLD:Typeface.NORMAL));
        return v;
    }

    private static LinearLayout.LayoutParams lp(int l,int t,int r,int b){
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);
        p.setMargins(l,t,r,b);
        return p;
    }

    private static int dp(AppCompatActivity act,float n){
        return (int)(n*act.getResources().getDisplayMetrics().density+.5f);
    }

    /** Convierte dp a píxeles usando la densidad cacheada. */
    private static int dp(int n){
        return (int)(n*density+.5f);
    }

    private static String money(double n){
        return String.format(Locale.US,"%.2f",n);
    }
}