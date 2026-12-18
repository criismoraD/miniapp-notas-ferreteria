// Aperturas específicas: cada objeto 3D realiza una acción relacionada con la voz.
import { clamp, lerp } from '../../core.mjs';
import { A, texto, rr, eo } from './base.mjs';
import { libro3d, hoja3d, sobre3d, cadena3d, tabla3d } from './objetos07.mjs';
const q=(t,a,d=.6)=>eo(clamp((t-a)/d));
function text(ctx,s,x,y,size,col=A.blanco,f='M900',maxW=960){texto(ctx,s,x,y,{f,size,color:col,align:'center',maxW});}
function box(ctx,x,y,w,h,c,r=15){rr(ctx,x,y,w,h,r);ctx.fillStyle=c;ctx.fill();}
function title(ctx,t,eyebrow,one,two){const k=q(t,0,.4);ctx.save();ctx.globalAlpha=k;ctx.translate(0,(1-k)*-80);box(ctx,280,290,520,55,'#A8343C',22);text(ctx,eyebrow,540,317,26);text(ctx,one,540,400,82,A.oroL);text(ctx,two,540,483,50);ctx.restore();}
function bubble(ctx,s,x,y,w,c='#1D5B98'){box(ctx,x-w/2,y-35,w,70,c,16);text(ctx,s,x,y,29);}
function rings(ctx,t,x=540,y=775){ctx.save();ctx.translate(x,y);ctx.rotate(t*.4);ctx.strokeStyle='rgba(242,201,106,.30)';ctx.lineWidth=4;ctx.setLineDash([15,24]);ctx.beginPath();ctx.ellipse(0,0,340,265,0,0,7);ctx.stroke();ctx.restore();}
// Documento 2D legible (no un icono genérico): la tesis se mueve como protagonista del meme.
function tesis2d(ctx,x,y,k,rot=0){
 if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
 ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=25;ctx.shadowOffsetY=14;box(ctx,-175,-220,350,440,'#FFFDF8',18);ctx.shadowColor='transparent';
 box(ctx,-175,-220,350,72,'#245C96',14);text(ctx,'TESIS',0,-182,48,A.blanco);text(ctx,'TESIS_FINAL',0,-72,28,A.navyD,'M900');
 text(ctx,'v8',0,-20,27,'#6D819C','M800');for(let j=0;j<3;j++)box(ctx,-110,45+j*39,220-j*25,9,'#B9C9D8',5);
 box(ctx,-108,170,216,34,'#EAF0F6',6);text(ctx,'APA 7',0,187,20,'#34577B','M900');ctx.restore();
}
function memo8(ctx,t,m){
 // El documento cae en pantalla, celebra y tropieza con la referencia ausente.
 const drop=q(t,0,.55), citas=q(t,m.citas-.5,.55), fallo=q(t,m.errores-.25,.3), y=lerp(-300,745,drop);
 ctx.save();ctx.globalAlpha=.12+.07*Math.max(0,Math.sin(t*6));ctx.fillStyle='#D04C43';ctx.beginPath();ctx.moveTo(540,470);ctx.lineTo(-100,170);ctx.lineTo(-100,1100);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(540,470);ctx.lineTo(1180,170);ctx.lineTo(1180,1100);ctx.closePath();ctx.fill();ctx.restore();
 bubble(ctx,'MODO TESISTA',540,310,410,'#AF3641');text(ctx,t<m.errores?'YO: «¡YA TERMINÉ!»':'MI TESIS:',540,405,67,A.oroL);
 text(ctx,t<m.errores?'¿TODO LISTO?':'¡FALTA UNA REFERENCIA!',540,485,49,A.blanco);
 tesis2d(ctx,lerp(540,390,citas),y+10*Math.sin(t*2),lerp(1.1,.92,citas)*drop,lerp(-.08,.05,citas)+Math.sin(t*3)*.025);
 if(citas>0){ctx.save();ctx.globalAlpha=citas;ctx.translate(110*(1-citas),0);bubble(ctx,'PÉREZ',800,650,250,'#1D5B98');bubble(ctx,'GARCÍA',800,745,250,'#1D5B98');bubble(ctx,'LÓPEZ',800,840,250,'#1D5B98');ctx.restore();}
 if(fallo>0){ctx.save();ctx.globalAlpha=fallo;ctx.translate(790,940);ctx.rotate(-.07);ctx.scale(lerp(1.5,1,fallo),lerp(1.5,1,fallo));bubble(ctx,'¡ERROR!',0,0,260,'#B92E3C');ctx.restore();ctx.save();ctx.globalAlpha=fallo;ctx.strokeStyle='#F34C46';ctx.lineWidth=8;rr(ctx,674,805,252,70,14);ctx.stroke();ctx.restore();}
}
function presentacion8(ctx,t,seg,sw){
 const k=q(t,sw+.04,.45), mv=q(t,sw+.5,1.25);ctx.save();ctx.globalAlpha=k;text(ctx,'EL BÚHO TE ENSEÑA',540,322,32,A.oroL);text(ctx,'CITAS Y',540,415,78);text(ctx,'REFERENCIAS',540,500,72,A.oroL);ctx.restore();
 tesis2d(ctx,lerp(540,300,mv),800,.8*k,-.08);ctx.save();ctx.globalAlpha=k;ctx.translate(lerp(520,770,mv),800);ctx.rotate(.06);box(ctx,-165,-200,330,400,'#FCFAF4',18);box(ctx,-165,-200,330,64,'#1D5B98',12);text(ctx,'REFERENCIAS',0,-167,27);['PÉREZ','GARCÍA','¿LÓPEZ?'].forEach((s,i)=>text(ctx,s,0,-65+i*83,28,i===2?'#BD3341':A.navyD,'M900'));ctx.restore();
 if(mv>0){ctx.save();ctx.globalAlpha=mv;ctx.strokeStyle='#E7BD61';ctx.lineWidth=7;ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(440,800);ctx.lineTo(610,800);ctx.stroke();ctx.restore();}
}
export function libro2d(ctx,x,y,k,angle=0){if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=22;ctx.shadowOffsetY=13;box(ctx,-170,-210,340,420,'#E8E3D9',20);box(ctx,-185,-225,340,420,'#175690',20);ctx.shadowColor='transparent';box(ctx,-185,-225,30,420,'#D4A647',8);text(ctx,'LIBRO',0,-92,49,A.blanco);box(ctx,-97,-15,194,9,'#96BBDA',4);box(ctx,-85,22,170,9,'#96BBDA',4);text(ctx,'APA 7',0,112,25,'#F2D28A');ctx.restore();}
function tarjeta2d(ctx,x,y,k,tipo='tabla'){if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=22;ctx.shadowOffsetY=12;box(ctx,-190,-210,380,420,'#FDFBF5',18);ctx.shadowColor='transparent';box(ctx,-190,-210,380,64,'#205C96',14);text(ctx,tipo==='tabla'?'TABLA':'ARTÍCULO',0,-178,35,A.blanco);
 if(tipo==='tabla'){ctx.strokeStyle='#83A2BA';ctx.lineWidth=5;for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(-150,-70+j*62);ctx.lineTo(150,-70+j*62);ctx.stroke();}for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(-100+j*100,-95);ctx.lineTo(-100+j*100,138);ctx.stroke();}}
 else {for(let j=0;j<4;j++)box(ctx,-130,-100+j*38,260-j%2*30,8,'#A7BDCE',4);box(ctx,-122,90,244,52,'#E4EFF7',10);text(ctx,'DOI',0,116,34,'#185B95');}ctx.restore();}
function memeTema(ctx,t,n,seg){
 const m=seg.marks, drop=q(t,.02,.55), next=q(t,n===9?m.pero:n===10?m.tesis:m.cuidado,.45), reveal=q(t,n===9?m.aprende:n===10?m.revisar:m.apa,.5);
 const info={9:['MODO TESISTA','YO: «TENGO EL LIBRO»','¿Y LA REFERENCIA?'],10:['MODO INVESTIGADOR','YO: «TENGO EL DOI»','¿Y EL ENLACE?'],11:['MODO TESISTA','YO: «YA INSERTÉ LA TABLA»','¿Y EL FORMATO?']}[n];
 ctx.save();ctx.globalAlpha=.12+.06*Math.max(0,Math.sin(t*6));ctx.fillStyle='#D35045';ctx.beginPath();ctx.moveTo(540,470);ctx.lineTo(-120,100);ctx.lineTo(-120,1120);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(540,470);ctx.lineTo(1200,100);ctx.lineTo(1200,1120);ctx.closePath();ctx.fill();ctx.restore();
 bubble(ctx,info[0],540,310,460,'#AF3641');text(ctx,next>0?info[2]:info[1],540,415,n===11?49:58,A.oroL);text(ctx,next>0?'¡REVISEMOS!':'¿TODO LISTO?',540,485,42,A.blanco);
 const x=lerp(540,315,next),y=lerp(-240,760,drop);if(n===9)libro2d(ctx,x,y,lerp(1.05,.87,next)*drop,-.08+.08*next+Math.sin(t*3)*.025);else tarjeta2d(ctx,x,y,lerp(1,.82,next)*drop,n===10?'articulo':'tabla');
 if(next>0){ctx.save();ctx.globalAlpha=next;ctx.translate((1-next)*260,0);
 if(n===9){['AUTOR','AÑO','TÍTULO','EDITORIAL'].forEach((v,i)=>{const k=q(t,m.pero+i*.24,.35);if(k){ctx.save();ctx.globalAlpha=k;bubble(ctx,v,800,625+i*112,265,i%2?'#A67A30':'#1D5B98');ctx.restore();}});}
 if(n===10){bubble(ctx,'https://doi.org/',790,690,385,'#168052');bubble(ctx,'10.1234/…',790,795,385,'#1D5B98');}
 if(n===11){['NÚMERO','TÍTULO','CONTENIDO','NOTA'].forEach((v,i)=>{const k=q(t,m.cuidado+i*.18,.3);if(k){ctx.save();ctx.globalAlpha=k;bubble(ctx,v,795,620+i*112,270,i%2?'#A67A30':'#1D5B98');ctx.restore();}});}
 ctx.restore();}if(reveal>0){ctx.save();ctx.globalAlpha=reveal;ctx.translate(790,1080);ctx.rotate(-.05);ctx.scale(lerp(1.4,1,reveal),lerp(1.4,1,reveal));bubble(ctx,n===9?'¡APRENDE!':n===10?'¡REVÍSALO!':'¡ORDÉNALA!',0,0,300,'#B92E3C');ctx.restore();}
}
function presentaTema(ctx,t,n,seg,sw){
 const k=q(t,sw+.04,.45),mv=q(t,sw+.45,1.15), label={9:['REFERENCIA','DE LIBRO'],10:['EL DOI','EN APA 7'],11:['TABLAS','Y FIGURAS']}[n];
 ctx.save();ctx.globalAlpha=k;text(ctx,'EL BÚHO TE ENSEÑA',540,322,32,A.oroL);text(ctx,label[0],540,415,76);text(ctx,label[1],540,500,72,A.oroL);ctx.restore();
 if(n===9)libro2d(ctx,lerp(540,305,mv),800,.85*k,-.05);else tarjeta2d(ctx,lerp(540,305,mv),800,.78*k,n===10?'articulo':'tabla');
 ctx.save();ctx.globalAlpha=k;ctx.translate(lerp(540,770,mv),800);ctx.rotate(.05);box(ctx,-165,-200,330,400,'#FCFAF4',18);box(ctx,-165,-200,330,64,'#1D5B98',12);text(ctx,n===11?'GUÍA':'REFERENCIA',0,-167,27);const words=n===9?['AUTOR','AÑO','TÍTULO','EDITORIAL']:n===10?['https://doi.org/','10.1234/…']:['NÚMERO','TÍTULO','CONTENIDO','NOTA'];words.forEach((w,i)=>text(ctx,w,0,-85+i*(n===10?90:67),n===10?25:27,A.navyD,'M900'));ctx.restore();
 if(mv>0){ctx.save();ctx.globalAlpha=mv;ctx.strokeStyle='#E7BD61';ctx.lineWidth=7;ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(440,800);ctx.lineTo(610,800);ctx.stroke();ctx.restore();}
}
export function apertura3d(ctx,t,n,seg){
 const k=q(t,0,.5), second=q(t,1.25,.8), move=q(t,2.5,.9);rings(ctx,t);
 if(n===8){memo8(ctx,t,seg.marks);return;}
 if(n>=9){memeTema(ctx,t,n,seg);return;}
}
export function presentacion3d(ctx,t,n,seg,sw){
 if(n===8){presentacion8(ctx,t,seg,sw);return;}
 presentaTema(ctx,t,n,seg,sw);
}
