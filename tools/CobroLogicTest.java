import java.util.*;

/**
 * Replica de la logica de cobro (MainActivity.registerSale / cartTotalValue,
 * CobroDialog, BoletaPdf) para verificar que el total cobrado, el vuelto y la
 * suma de las lineas de la boleta siempre coinciden.
 */
public class CobroLogicTest {

    static class Product { int id; String name; double price; int stock; Product(int id,String name,double price,int stock){this.id=id;this.name=name;this.price=price;this.stock=stock;} }
    static class Line { String name; int qty; double unit; Line(String n,int q,double u){name=n;qty=q;unit=u;} double subtotal(){return qty*unit;} }

    static int failures = 0;
    static void check(String what, boolean ok, String detail){
        System.out.println((ok?"PASS  ":"FAIL  ")+what+(detail.isEmpty()?"":"  -> "+detail));
        if(!ok) failures++;
    }
    static String money(double n){ return String.format(Locale.US,"%.2f",n); }

    // Copia exacta de MainActivity.cartTotalValue()
    static double cartTotalValue(Map<Integer,Integer> cart, Map<Integer,Double> cartPrice, List<Product> products){
        double total=0;
        for(Map.Entry<Integer,Integer> e:cart.entrySet()){
            double unit=cartPrice.containsKey(e.getKey())?cartPrice.get(e.getKey()):0;
            boolean hasUnit=unit>0;
            for(Product p:products) if(p.id==e.getKey()) total+= round2(hasUnit?unit:p.price)*e.getValue();
        }
        return round2(total);
    }

    // Copia exacta de MainActivity.registerSale() (partes de lineas y stock)
    static List<Line> registerSale(Map<Integer,Integer> cart, Map<Integer,Double> cartPrice, List<Product> products){
        List<Line> lines=new ArrayList<>();
        for(Map.Entry<Integer,Integer> e:cart.entrySet()){
            int pid=e.getKey(), q=e.getValue();
            for(Product p:products){
                if(p.id!=pid) continue;
                double unit=cartPrice.containsKey(pid)?cartPrice.get(pid):0;
                double finalUnit=round2(unit>0?unit:p.price);
                p.stock=Math.max(0,p.stock-q);
                lines.add(new Line(p.name,q,finalUnit));
            }
        }
        return lines;
    }

    // Copia exacta del calculo de vuelto de CobroDialog
    static double changeFor(double total,double got){
        if(got+0.001<total) return -1;            // bloqueado
        return Math.round((got-total)*100.0)/100.0;
    }

    // Copia exacta de MainActivity.round2()
    static double round2(double n){ return Math.round(n*100.0)/100.0; }


    public static void main(String[] args){
        List<Product> products=new ArrayList<>();
        products.add(new Product(1,"Cemento",25.50,10));
        products.add(new Product(2,"Clavos",1.00,50));
        products.add(new Product(3,"Pintura",48.00,4));

        // --- Caso 1: pago mixto con precio forzado por voz ---
        Map<Integer,Integer> cart=new LinkedHashMap<>();
        Map<Integer,Double> cartPrice=new HashMap<>();
        cart.put(1,2); cart.put(2,6); cart.put(3,1);
        cartPrice.put(1,30.00);              // voz: "2 cementos por S/ 60"
        double total=cartTotalValue(cart,cartPrice,products);
        check("Total = 2x30 + 6x1 + 1x48 = 114", Math.abs(total-114.0)<1e-9, money(total));

        int stockAntes=products.get(0).stock;
        List<Line> lines=registerSale(cart,cartPrice,products);
        double suma=0; for(Line l:lines) suma+=l.subtotal();
        check("Suma de lineas = total cobrado", Math.abs(suma-total)<1e-9, money(suma)+" vs "+money(total));
        check("Stock descontado (cemento 10->8)", products.get(0).stock==stockAntes-2, ""+products.get(0).stock);
        check("Stock descontado (clavos 50->44)", products.get(1).stock==44, ""+products.get(1).stock);
        check("Stock descontado (pintura 4->3)", products.get(2).stock==3, ""+products.get(2).stock);

        // --- Caso 2: efectivo exacto ---
        check("Efectivo exacto -> vuelto 0", changeFor(114.0,114.0)==0.0, money(changeFor(114.0,114.0)));
        // --- Caso 3: efectivo con vuelto ---
        double chg=changeFor(114.0,150.0);
        check("Efectivo 150 -> vuelto 36", Math.abs(chg-36.0)<1e-9, money(chg));
        // --- Caso 4: efectivo insuficiente ---
        check("Efectivo insuficiente bloqueado", changeFor(114.0,100.0)==-1, "faltan "+money(14.0));
        // --- Caso 5: redondeo a 2 decimales ---
        double chg2=changeFor(round2(10.005),20.0);
        check("Vuelto redondeado a 2 decimales", Math.abs(chg2-9.99)<1e-9, money(chg2));
        check("Total redondeado antes de cobrar", Math.abs(round2(10.005)-10.01)<1e-9, money(round2(10.005)));
        // El total redondeado + el vuelto debe reconstruir lo recibido
        check("Total + vuelto = recibido (sin centavo perdido)",
                Math.abs(round2(10.005)+chg2-20.0)<1e-9, money(round2(10.005)+chg2));

        // --- Caso 6: pago digital = exacto ---
        check("Pago digital: recibido=total, vuelto 0", changeFor(114.0,114.0)==0.0, "");


        // --- Caso 7: sin precio forzado usa precio de catalogo ---
        Map<Integer,Integer> c2=new LinkedHashMap<>(); Map<Integer,Double> p2=new HashMap<>();
        c2.put(1,2); c2.put(3,1);
        double t2=cartTotalValue(c2,p2,products);
        List<Line> l2=registerSale(c2,p2,products);
        double s2=0; for(Line l:l2) s2+=l.subtotal();
        check("Catalogo: total 2x25.50 + 48 = 99", Math.abs(t2-99.0)<1e-9, money(t2));
        check("Catalogo: lineas cuadran", Math.abs(s2-t2)<1e-9, money(s2));

        // --- Caso 8: producto sin coincidencia no genera linea ---
        Map<Integer,Integer> c3=new LinkedHashMap<>(); Map<Integer,Double> p3=new HashMap<>();
        c3.put(99,1);
        List<Line> l3=registerSale(c3,p3,products);
        check("Producto inexistente -> 0 lineas", l3.isEmpty(), ""+l3.size());

        // --- Caso 9: numero correlativo de boleta ---
        StringBuilder codes=new StringBuilder();
        for(int i=1;i<=3;i++) codes.append("B001-").append(String.format(Locale.US,"%06d",i)).append(" ");
        check("Codigos correlativos", codes.toString().trim().equals("B001-000001 B001-000002 B001-000003"), codes.toString().trim());

        // --- Caso 10: stock insuficiente se limita a 0 ---
        Map<Integer,Integer> c4=new LinkedHashMap<>(); Map<Integer,Double> p4=new HashMap<>();
        List<Product> prod2=new ArrayList<>();
        prod2.add(new Product(7,"Tornillo",1.0,2));
        c4.put(7,5);
        registerSale(c4,p4,prod2);
        check("Stock nunca queda negativo", prod2.get(0).stock==0, ""+prod2.get(0).stock);

        // --- Caso 11: decimales que se acumulan (3 x 0.335) ---
        List<Product> prod3=new ArrayList<>();
        prod3.add(new Product(8,"Clavos",0.335,10));
        Map<Integer,Integer> c5=new LinkedHashMap<>(); Map<Integer,Double> p5=new HashMap<>();
        c5.put(8,3);
        double t5=cartTotalValue(c5,p5,prod3);
        List<Line> l5=registerSale(c5,p5,prod3);
        double s5=0; for(Line l:l5) s5+=l.subtotal();
        check("3 x 0.335 -> unitario 0.34, total 1.02", Math.abs(t5-1.02)<1e-9 && l5.get(0).unit==0.34, money(t5)+" (unit "+money(l5.get(0).unit)+")");
        check("3 x 0.335 -> lineas cuadran con el total", Math.abs(s5-t5)<1e-9, money(s5)+" vs "+money(t5));

        // --- Caso 12: override de voz fraccionario ---
        List<Product> prod4=new ArrayList<>();
        prod4.add(new Product(9,"Tornillo",5.00,10));
        Map<Integer,Integer> c6=new LinkedHashMap<>(); Map<Integer,Double> p6=new HashMap<>();
        c6.put(9,2); p6.put(9,3.335);   // voz: "2 tornillos por S/ 6.67"
        double t6=cartTotalValue(c6,p6,prod4);
        List<Line> l6=registerSale(c6,p6,prod4);
        double s6=0; for(Line l:l6) s6+=l.subtotal();
        check("Override de voz 3.335 -> linea 3.34", l6.get(0).unit==3.34, money(l6.get(0).unit));
        check("Override de voz: lineas cuadran con el total", Math.abs(s6-t6)<1e-9, money(s6)+" vs "+money(t6));

        // --- Caso 13: el vuelto nunca deja centavo perdido ---
        Map<Integer,Integer> c7=new LinkedHashMap<>(); Map<Integer,Double> p7=new HashMap<>();
        List<Product> prod5=new ArrayList<>();
        prod5.add(new Product(10,"Araña",0.335,10));
        c7.put(10,3);
        double t7=cartTotalValue(c7,p7,prod5);
        double chg7=changeFor(t7,2.00);
        check("Vuelto con total 1.02 y recibido 2.00 = 0.98", Math.abs(chg7-0.98)<1e-9, money(chg7));
        check("Total + vuelto = recibido exacto", Math.abs(t7+chg7-2.00)<1e-9, money(t7+chg7));

        System.out.println("\n"+(failures==0?"TODAS LAS PRUEBAS PASARON":(failures+" PRUEBAS FALLARON")));
        if(failures>0) System.exit(1);
    }
}
