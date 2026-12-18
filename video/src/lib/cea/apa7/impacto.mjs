// Puestas en escena de apertura para la serie APA 7. Elementos vectoriales originales, no personajes nuevos.
// Cada escena tiene acciones sincronizadas con la locución: objetos, cámara, señales y cambios de estado.
import { clamp, lerp } from '../../core.mjs';
import { A, rr, texto, eo, sstep, resorte, pulso, sombra, sinSombra, oroGrad, escalarEn } from './base.mjs';
import { rafaga, onda, brillitos } from './fondo.mjs';

const W=1080, N=A.navyD, RED='#D13643', GREEN='#167E55', WHITE='#FAFCFF';
const ev=(t,t0,d=.5)=>eo(clamp((t-t0)/d));
const l=(ctx,s,x,y,size,color=WHITE,f='M900',extra={})=>texto(ctx,s,x,y,{f,size,color,align:'center',...extra});
function box(ctx,x,y,w,h,color,r=20){rr(ctx,x,y,w,h,r);ctx.fillStyle=color;ctx.fill();}
function wrap(ctx,x,y,scale,rot,fn){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(Math.max(.001,scale),Math.max(.001,scale));fn();ctx.restore();}
function cable(ctx,x1,y1,x2,y2,k,col=A.oroL){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=8;ctx.lineCap='round';ctx.setLineDash([16,12]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(lerp(x1,x2,k),lerp(y1,y2,k));ctx.stroke();ctx.setLineDash([]);ctx.restore();}
function papel(ctx,x,y,w,h,rot=0,scale=1){wrap(ctx,x,y,scale,rot,()=>{sombra(ctx,'rgba(0,0,0,.5)',32,15);box(ctx,-w/2,-h/2,w,h,'#FCFAF1',18);sinSombra(ctx);ctx.strokeStyle='#9BB4CF';ctx.lineWidth=3;ctx.stroke();});}
function sello(ctx,t,t0,txt,x,y,color=RED){const k=ev(t,t0,.25);if(k<=0)return;wrap(ctx,x,y,lerp(1.45,1,k),-.08,()=>{ctx.globalAlpha*=k;box(ctx,-270,-57,540,114,color,17);ctx.lineWidth=5;ctx.strokeStyle=WHITE;ctx.stroke();l(ctx,txt,0,2,48,WHITE);});}
function estrella(ctx,x,y,r,color=A.oroL){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4-Math.PI/2,rrr=i%2?r*.32:r;let X=x+Math.cos(a)*rrr,Y=y+Math.sin(a)*rrr;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.closePath();ctx.fill();}
function barra(ctx,t,x,y,w,h,offset=0){box(ctx,x,y,w,h,'#112F56',10);const p=(.5+.5*Math.sin(t*6+offset));box(ctx,x+5,y+5,(w-10)*(.2+.8*p),h-10,oroGrad(ctx,x,y,x+w,y+h),7);}
function lupa(ctx,x,y,k=1,rot=.3){wrap(ctx,x,y,k,rot,()=>{ctx.fillStyle='rgba(163,222,255,.3)';ctx.beginPath();ctx.arc(0,0,70,0,Math.PI*2);ctx.fill();ctx.strokeStyle=A.oroL;ctx.lineWidth=18;ctx.stroke();ctx.strokeStyle='#F4D77C';ctx.lineWidth=21;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(49,49);ctx.lineTo(114,114);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=8;ctx.beginPath();ctx.arc(-5,-5,44,3.7,5.2);ctx.stroke();});}
function doc(ctx,x,y,w,h,label,rot=0){papel(ctx,x,y,w,h,rot);wrap(ctx,x,y,1,rot,()=>{box(ctx,-w/2,-h/2,w,52,A.azul,12);l(ctx,label,0,-h/2+26,24,WHITE);for(let i=0;i<4;i++)box(ctx,-w/2+22,-h/2+90+i*44,w-60-i%2*35,10,'#BACADA',5);});}
function libro(ctx,x,y,scale,rot,t){wrap(ctx,x,y,scale,rot,()=>{sombra(ctx,'rgba(0,0,0,.48)',30,12);box(ctx,-180,-230,360,460,'#C89B3C',24);box(ctx,-155,-220,336,440,'#FEFCF5',15);box(ctx,-165,-235,330,455,'#135098',20);sinSombra(ctx);box(ctx,-145,-212,290,8,'rgba(255,255,255,.3)',4);l(ctx,'LIBRO',0,-72,52,WHITE);for(let j=0;j<3;j++)box(ctx,-100,0+j*37,200-j*25,8,'rgba(255,255,255,.55)',4);box(ctx,-165,-235,24,455,'#C89B3C',8);});}
function cronometro(ctx,t,x,y,r){ctx.save();ctx.translate(x,y);sombra(ctx,'rgba(0,0,0,.4)',22,8);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=N;ctx.fill();sinSombra(ctx);ctx.strokeStyle=A.oroL;ctx.lineWidth=13;ctx.stroke();ctx.beginPath();ctx.strokeStyle='#E75F57';ctx.lineWidth=14;ctx.arc(0,0,r-17,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-(t%1)),false);ctx.stroke();let n=Math.max(1,3-Math.floor(t));l(ctx,String(n),0,5,r*.95,WHITE);ctx.restore();}
function baliza(ctx,t,x,y,s=1){wrap(ctx,x,y,s,0,()=>{ctx.globalAlpha=.12+.06*Math.sin(t*12);ctx.fillStyle=RED;ctx.beginPath();ctx.moveTo(0,-70);ctx.lineTo(-360,-230);ctx.lineTo(-310,45);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(0,-70);ctx.lineTo(360,-230);ctx.lineTo(310,45);ctx.closePath();ctx.fill();ctx.globalAlpha=1;box(ctx,-80,-25,160,50,'#203553',14);rr(ctx,-63,-125,126,112,55);ctx.fillStyle=RED;ctx.fill();ctx.strokeStyle=WHITE;ctx.lineWidth=6;ctx.stroke();box(ctx,-35,-103,25,65,'rgba(255,255,255,.55)',12);});}
function cuadrilla(ctx,x,y,w,h,progress=1){box(ctx,x,y,w,h,WHITE,18);ctx.strokeStyle='#778EA8';ctx.lineWidth=3;for(let j=1;j<4;j++){ctx.beginPath();ctx.moveTo(x+w*j/4,y);ctx.lineTo(x+w*j/4,y+h);ctx.stroke();}for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(x,y+h*i/4);ctx.lineTo(x+w,y+h*i/4);ctx.stroke();}ctx.save();ctx.globalAlpha*=progress;box(ctx,x+5,y+5,w-10,h/4-10,'#D5ECDD',4);ctx.restore();}

/** Gancho independiente por video. El búho se sigue dibujando con la plantilla original. */
export function ganchoImpacto(ctx,t,n,seg){
  const m=seg.marks;rafaga(ctx,540,730,t,.05,{a:.28,d:.8,r1:800});brillitos(ctx,540,730,t,.1,{a:.35,d:1.2,r:450});
  if(n===8){
    // Estudio de noticias: dos documentos sobre la mesa y una alarma de fuente ausente.
    box(ctx,85,315,910,90,RED,13);l(ctx,'ÚLTIMA HORA',540,360,58,WHITE);box(ctx,755,420,205,60,RED,10);l(ctx,'EN VIVO',857,450,31,WHITE);
    const u=ev(t,.35,.55);doc(ctx,320-450*(1-u),735,370,440,'CITAS',-.08*(1-u));doc(ctx,760+450*(1-u),735,370,440,'REFERENCIAS',.08*(1-u));
    const ms=ev(t,m.errores-.15,.35);l(ctx,'PÉREZ',320-450*(1-u),682,40,N,'T700');l(ctx,'GARCÍA',320-450*(1-u),752,40,N,'T700');l(ctx,'LÓPEZ',320-450*(1-u),822,40,N,'T700');l(ctx,'PÉREZ',760+450*(1-u),682,40,N,'T700');l(ctx,'GARCÍA',760+450*(1-u),752,40,N,'T700');
    if(ms>0){lupa(ctx,760,820,ms*.7,-.2);sello(ctx,t,m.errores,'¡FALTA!',545,1025);}
    box(ctx,80,1100,920,60,'#1B5BA9',8);l(ctx,'REVISA CADA CITA  ·  APA 7',540,1130,29,WHITE);
  }
  if(n===9){
    // Reto: el libro gira a primer plano; reloj y piezas de referencia aparecen en cadena.
    l(ctx,'¡RETO APA 7!',540,370,76,A.oroL);const u=ev(t,.05,.7);libro(ctx,lerp(540,340,ev(t,1.2,.7)),710,lerp(1.35,.7,ev(t,1.2,.7))*u,-.22*(1-u),t);
    if(t<3.2)cronometro(ctx,t,795,680,105);else {const v=ev(t,3.2,.4);wrap(ctx,775,700,v,0,()=>{papel(ctx,0,0,400,420);l(ctx,'¿REFERENCIA?',0,-140,32,A.azul);for(let i=0;i<4;i++)box(ctx,-130,-65+i*70,260-i*25,12,'#9CB3CC',6);});}
    l(ctx,'¿PUEDES ARMARLA?',540,1055,54,WHITE);
  }
  if(n===10){
    // Alerta con lupa que barre un identificador y señal de error.
    baliza(ctx,t,540,390,.9);l(ctx,'¡ALERTA DOI!',540,550,78,A.oroL);
    const u=ev(t,.15,.5);papel(ctx,540,825,900,310,0,u);l(ctx,'DOI: 10.1234/abcd',540,800,52,N,'T700');lupa(ctx,lerp(290,795,ev(t,.8,2.1)),820,.65,-.1);
    sello(ctx,t,m.no,'¡REVÍSALO!',540,1040,RED);
  }
  if(n===11){
    // La hoja y sus piezas salen desordenadas; un golpe las acomoda en su lugar.
    baliza(ctx,t,160,365,.55);l(ctx,'¡CUIDADO!',560,365,86,WHITE);const u=ev(t,m.cuidado,.7);
    papel(ctx,540,790,880,470,lerp(-.08,0,u));
    const p=[['Tabla 1',-230,-130,'T700',50],['Resultados de evaluación',240,-25,'T400i',39],['CONTENIDO',-220,55,'M900',34],['Nota. Datos ilustrativos.',245,135,'T400i',36]];
    p.forEach(([s,dx,dy,f,sz],i)=>{ctx.save();ctx.translate(dx*(1-u),dy*(1-u));l(ctx,s,330,625+i*92,sz,N,f,{align:'left'});ctx.restore();});
    ctx.strokeStyle='#9AABC0';ctx.lineWidth=4;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(180,820+j*36);ctx.lineTo(900,820+j*36);ctx.stroke();}
    if(t>m.cuidado){onda(ctx,540,790,t,m.cuidado,{r0:80,r1:600,achata:.7,color:'242,201,106',ancho:11});l(ctx,'¡PONLA EN ORDEN!',540,1090,51,A.oroL);}
  }
}

/** Intro corto y visual que continúa la historia abierta, sin repetir una tarjeta genérica. */
export function introImpacto(ctx,t,n,seg,sw){
  if(t < sw + .22) return;
  const d=t-sw, p=ev(t,sw+.22,.55);
  if(n===8){
    l(ctx,'REVISIÓN EN VIVO',540,380,61,A.oroL);doc(ctx,310-400*(1-p),755,410,485,'TEXTO',-.035);doc(ctx,770+400*(1-p),755,410,485,'REFERENCIAS',.035);
    const x=lerp(310,770,ev(t,sw+.9,1.4));lupa(ctx,x,770,.7,0);cable(ctx,490,700,590,700,ev(t,sw+.7,.7),GREEN);
    l(ctx,'¿COINCIDEN?',540,1080,55,WHITE);
  }
  if(n===9){
    l(ctx,'EL LIBRO TIENE',540,380,58,WHITE);l(ctx,'4 PIEZAS',540,455,76,A.oroL);libro(ctx,300,765,.68,-.12,t);
    const labels=['AUTOR','AÑO','TÍTULO','EDITORIAL'];labels.forEach((v,i)=>{const k=ev(t,sw+.25+i*.32,.4);if(!k)return;wrap(ctx,lerp(390,760,k),570+i*125,k,0,()=>{box(ctx,-200,-45,400,90,i%2?'#2463A7':A.oroD,16);l(ctx,v,0,0,35,WHITE);});});
  }
  if(n===10){
    l(ctx,'UN DOI',540,380,64,WHITE);l(ctx,'UNA DIRECCIÓN',540,458,72,A.oroL);
    box(ctx,110,605,860,320,'#F7F9FC',25);box(ctx,110,605,860,65,'#C5D6E7',20);['#FF7777','#F3C45C','#71CA91'].forEach((c,i)=>{ctx.beginPath();ctx.arc(155+i*48,638,12,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();});
    const k=ev(t,sw+.5,1);box(ctx,160,738,760,85,'#E0EDF9',15);ctx.save();ctx.beginPath();ctx.rect(175,735,730*k,100);ctx.clip();l(ctx,'https://doi.org/…',540,780,53,N,'T700');ctx.restore();
    const v=ev(t,sw+1.4,.4);wrap(ctx,830,860,v,0,()=>{ctx.beginPath();ctx.arc(0,0,46,0,Math.PI*2);ctx.fillStyle=GREEN;ctx.fill();ctx.strokeStyle=WHITE;ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-23,0);ctx.lineTo(-6,18);ctx.lineTo(26,-20);ctx.stroke();});
  }
  if(n===11){
    l(ctx,'ARMA TU TABLA',540,380,66,WHITE);cuadrilla(ctx,275,570,530,360,ev(t,sw+.8,.6));
    const labels=['NÚMERO','TÍTULO','CONTENIDO','NOTA'];labels.forEach((v,i)=>{const k=ev(t,sw+.1+i*.23,.45);if(!k)return;wrap(ctx,lerp(i%2?1100:-100,i%2?820:260,k),540+i*150,k,0,()=>{box(ctx,-130,-38,260,76,i%2?A.azul:A.oroD,13);l(ctx,v,0,0,29,WHITE);});});
  }
}

/** Apertura del 7: el micrófono pasa a entrevista escrita; un libro intenta quedarse con ella y se rechaza. */
export function ganchoEntrevista(ctx,t,seg){
  const m=seg.marks;const move=ev(t,m.especialista+.15,.7);const x=lerp(540,240,move),y=lerp(630,625,move),sc=lerp(1.45,.7,move);
  rafaga(ctx,540,680,t,.05,{a:.38,d:.9,r1:800});
  l(ctx,'STORYTIME',540,355,85,A.oroL);
  // Micrófono con profundidad, ondas y medidor de audio que responden al ritmo.
  wrap(ctx,x,y,sc,-.1+.1*move,()=>{
    sombra(ctx,'rgba(0,0,0,.55)',25,10);box(ctx,-78,-150,156,250,'#C89B3C',78);sinSombra(ctx);box(ctx,-59,-131,118,208,'#E3BC62',60);
    for(let j=0;j<5;j++)box(ctx,-50,-100+j*37,100,8,'rgba(11,46,89,.35)',4);
    ctx.strokeStyle=WHITE;ctx.lineWidth=12;ctx.beginPath();ctx.arc(0,-15,120,0,Math.PI);ctx.stroke();box(ctx,-10,100,20,65,WHITE,9);box(ctx,-65,155,130,14,WHITE,7);
    ctx.lineWidth=7;ctx.strokeStyle=A.oroL;for(let j=0;j<3;j++){ctx.globalAlpha=.58-j*.12;const r=160+j*38+8*Math.sin(t*5-j);ctx.beginPath();ctx.arc(0,-45,r,-.62,.62);ctx.stroke();ctx.beginPath();ctx.arc(0,-45,r,Math.PI-.62,Math.PI+.62);ctx.stroke();}
  });
  if(move>0){const k=ev(t,m.especialista+.25,.6);papel(ctx,760,705,400,430,.06*(1-k),k);l(ctx,'ENTREVISTA',760,565,31,A.azul);for(let j=0;j<4;j++)box(ctx,625,625+j*47,270-j%2*40,11,'#AFC5D9',5);barra(ctx,t,650,860,220,28,1);}
  if(t>=m.no-.1)sello(ctx,t,m.no-.1,'¡NO ES UN LIBRO!',540,1040,RED);
  else l(ctx,'¿ENTREVISTASTE A ALGUIEN?',540,1040,40,WHITE);
}

/** La entrevista se convierte en cita dentro del texto; se separa de la lista de referencias. */
export function introEntrevista(ctx,t,seg,sw){
  if(t<sw+.22)return;const k=ev(t,sw+.22,.6);
  l(ctx,'COMUNICACIÓN',540,375,67,WHITE);l(ctx,'PERSONAL',540,450,78,A.oroL);
  doc(ctx,350-420*(1-k),765,420,470,'TEXTO',-.05);doc(ctx,780+420*(1-k),765,390,470,'REFERENCIAS',.05);
  const u=ev(t,seg.marks.comunicacion-.2,.7);if(u>0){wrap(ctx,lerp(540,350,u),lerp(560,850,u),lerp(.85,.65,u),0,()=>{box(ctx,-115,-67,230,134,'#E6F4EB',15);ctx.strokeStyle=GREEN;ctx.lineWidth=8;rr(ctx,-100,-52,200,105,10);ctx.stroke();ctx.beginPath();ctx.moveTo(-95,-47);ctx.lineTo(0,15);ctx.lineTo(95,-47);ctx.stroke();});}
  const kx=ev(t,seg.marks.personal+.25,.5);if(kx>0){ctx.save();ctx.strokeStyle=RED;ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(685,810);ctx.lineTo(lerp(685,865,kx),lerp(810,945,kx));ctx.moveTo(865,810);ctx.lineTo(lerp(865,685,kx),lerp(810,945,kx));ctx.stroke();ctx.restore();}
}
