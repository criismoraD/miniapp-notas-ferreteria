// Búho CEA · APA 7, videos 8–11. Ejemplos ilustrativos, no fuentes reales.
import { clamp, lerp } from '../../core.mjs';
import { A, texto, rr, sombra, sinSombra, eo, sstep, ventana, escalarEn } from './base.mjs';
import { confeti, onda, rafaga } from './fondo.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { apertura3d, presentacion3d, libro2d } from './entradas08a11.mjs';
import { libro3d, sobre3d, hoja3d, tabla3d, cadena3d } from './objetos07.mjs';
import { loadImage } from '@napi-rs/canvas';
import { VIDEO } from '../../assets.mjs';
import path from 'node:path';
const ESCENAS = Object.fromEntries(await Promise.all([8,9,10,11].map(async n=>[n,await loadImage(path.join(VIDEO,`assets/cea/apa7_${String(n).padStart(2,'0')}_escena.png`))])));
import { tiempos, EST, camaraSerie, viajeTesis, invitaComentar, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C } from './serie.mjs';

const CONFIG={
  8:{archivo:'group-cea_apa7-08_citas-y-referencias_35s_9x16.mp4',lead:112,tono:3,ultimo:'calidad',gancho:['ÚLTIMA HORA · EN VIVO','¡FALTA UNA FUENTE!']},
  9:{archivo:'group-cea_apa7-09_referencia-de-libro_44s_9x16.mp4',lead:98,tono:-1,ultimo:'paso_2',gancho:['RETO APA 7','¿SABES CITAR UN LIBRO?']},
  10:{archivo:'group-cea_apa7-10_como-escribir-el-doi_41s_9x16.mp4',lead:46,tono:1,ultimo:'complicaciones',gancho:['¡ALERTA DOI!','REVISA TU REFERENCIA']},
  11:{archivo:'group-cea_apa7-11_tablas-y-figuras_55s_9x16.mp4',lead:14,tono:-2,ultimo:'tesis',gancho:['¡ATENCIÓN!','TABLAS Y FIGURAS']},
};
const white='#FFFFFF', green='#168052', red='#C73542';
function line(ctx,s,x,y,size=45,color=A.navyD,font='M900',align='center') { texto(ctx,s,x,y,{size,color,f:font,align}); }
function panel(ctx,x,y,w,h,{bg=white,border=A.oro}={}) { ctx.save();sombra(ctx,'rgba(0,4,16,.38)',24,12);rr(ctx,x,y,w,h,25);ctx.fillStyle=bg;ctx.fill();sinSombra(ctx);ctx.lineWidth=4;ctx.strokeStyle=border;ctx.stroke();ctx.restore(); }
function appear(ctx,t,t0,fn){const k=eo(clamp((t-t0)/.3)); if(k<.002)return;ctx.save();ctx.globalAlpha*=k;ctx.translate(0,(1-k)*25);fn();ctx.restore();}
function tag(ctx,s,x,y,w,color=A.azul){rr(ctx,x-w/2,y-34,w,68,15);ctx.fillStyle=color;ctx.fill();line(ctx,s,x,y,32,white);}

// Objetos del relato: hojas, libros y piezas viajan entre posiciones; no son solo rótulos.
function trayectoria(t,t0,d=0.7){return eo(clamp((t-t0)/d));}
function hoja(ctx,x,y,w,h,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);sombra(ctx,'rgba(0,4,16,.35)',20,10);rr(ctx,-w/2,-h/2,w,h,14);ctx.fillStyle='#FEFCF6';ctx.fill();sinSombra(ctx);ctx.strokeStyle='#C7D6E5';ctx.lineWidth=3;ctx.stroke();ctx.restore();}
function flecha(ctx,x1,y1,x2,y2,k,color=A.oroD){k=clamp(k);if(k<=0)return;let x=x1+(x2-x1)*k,y=y1+(y2-y1)*k;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=8;ctx.lineCap='round';ctx.setLineDash([14,12]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);if(k>.8){ctx.beginPath();ctx.moveTo(x-20,y-15);ctx.lineTo(x,y);ctx.lineTo(x-20,y+15);ctx.stroke();}ctx.restore();}
function visto(ctx,x,y,k){if(k<=0)return;ctx.save();ctx.strokeStyle=green;ctx.lineWidth=10;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x-22,y);ctx.lineTo(x-5,y+17);ctx.lineTo(x+28,y-23);ctx.stroke();ctx.restore();}
function lupaMovil(ctx,x,y,scale=.55){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle='#DDB75B';ctx.lineWidth=16;ctx.fillStyle='rgba(186,220,255,.18)';ctx.beginPath();ctx.arc(0,0,67,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(49,49);ctx.lineTo(110,110);ctx.stroke();ctx.restore();}
function distintivo(ctx,t,t0,txt,x,y,col=A.azul){const k=trayectoria(t,t0,.35);if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(.75+.25*k,.75+.25*k);ctx.globalAlpha*=k;box(ctx,-190,-37,380,74,col,14);line(ctx,txt,0,0,29,white);ctx.restore();}
function box(ctx,x,y,w,h,c,r=14){rr(ctx,x,y,w,h,r);ctx.fillStyle=c;ctx.fill();}
function libroDibujo(ctx,x,y,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);sombra(ctx,'rgba(0,0,0,.38)',18,8);rr(ctx,-150,-185,300,370,18);ctx.fillStyle='#1D5792';ctx.fill();sinSombra(ctx);rr(ctx,-126,-160,252,320,10);ctx.fillStyle='#FAF8EE';ctx.fill();ctx.fillStyle='#C89B3C';rr(ctx,-150,-185,28,370,7);ctx.fill();line(ctx,'LIBRO',8,-70,42,A.azul);for(let i=0;i<4;i++){rr(ctx,-85,-8+i*38,170-i*12,9,5);ctx.fillStyle='#B6C8D9';ctx.fill();}ctx.restore();}

export function construir(tl,n){
  const Q=CONFIG[n], {S,porId,mk,sw}=tiempos(tl), N=S.length, endIdx=N-1, ctaIdx=N-2;
  const find=id=>S.findIndex(s=>s.id.includes(id)), mark=(id,k)=>mk(S[find(id)].id)(k);
  const ci=find('cierre'), comment=find('comenta'), marca=mk(S[endIdx].id), cta=mk(S[ctaIdx].id);
  const {tapS,tapC}=toquesCTA(cta), marcaInicio=sw[endIdx];
  const jump = i=>Math.min(i,ctaIdx-1);
  function title(ctx,t,top,subtitle){
    appear(ctx,t,top,()=>{line(ctx,subtitle[0],540,410,64,A.oroL);line(ctx,subtitle[1],540,500,subtitle[1].length>27?40:56,white);});
  }
  function hook(ctx,t){ apertura3d(ctx,t,n,S[0]); }
  function intro(ctx,t){ presentacion3d(ctx,t,n,S[1],sw[1]); }
  function compare(ctx,t){
    const t0=porId.s2_intro.speechEnd-.7, k=trayectoria(t,t0,.5);hoja(ctx,300-520*(1-k),715,420,560,-.035*(1-k));hoja(ctx,780+520*(1-k),715,420,560,.035*(1-k));
    ctx.save();ctx.globalAlpha*=k;line(ctx,'CITAS',300,505,43,A.azul);line(ctx,'REFERENCIAS',780,505,34,A.azul);ctx.restore();
    const names=['Pérez, 2023','García, 2022','López, 2021'];
    names.forEach((x,i)=>{let y=600+i*125;const entry=t0+.45+i*.45;const active=trayectoria(t,entry,.25)*(1-trayectoria(t,entry+.65,.35));if(active>0){ctx.save();ctx.globalAlpha=.35*active;box(ctx,105,y-38,390,76,i===2?'#F8D8D4':'#CDEBDC',12);if(i<2)box(ctx,585,y-38,390,76,'#CDEBDC',12);ctx.restore();}appear(ctx,t,entry,()=>line(ctx,`(${x})`,300,y,40,A.navyD,'T700'));if(i<2){appear(ctx,t,entry+.25,()=>line(ctx,x.replace(', ', ' (') + ')',780,y,40,A.navyD,'T700'));flecha(ctx,495,y,580,y,trayectoria(t,entry+.35,.45),green);appear(ctx,t,entry+.8,()=>visto(ctx,970,y,.9));}});
    const scan=clamp((t-t0-.3)/2.2);const sx=lerp(310,775,scan),sy=lerp(600,725,scan);if(t<mark('falta','falta')+.4)lupaMovil(ctx,sx,sy,.46);
    const ok=Math.min(2,Math.max(0,Math.floor((t-t0-.9)/.5)+1));distintivo(ctx,t,t0+.5,`${ok} DE 3 COINCIDEN`,540,1055,ok===2?green:A.azul);
    appear(ctx,t,mark('falta','falta')-.1,()=>{ctx.save();ctx.translate(780,850);ctx.rotate(-.08);rr(ctx,-196,-42,392,84,12);ctx.fillStyle=red;ctx.fill();line(ctx,'¡FALTA LÓPEZ!',0,0,34,white);ctx.restore();});
  }
  function excepcion(ctx,t){
    const m=S[find('excepcion')].marks;const k=trayectoria(t,sw[3],.6);hoja(ctx,300-400*(1-k),720,400,520,-.05);hoja(ctx,780+400*(1-k),720,400,520,.05);
    ctx.save();ctx.globalAlpha*=k;line(ctx,'TEXTO',300,520,43,A.azul);line(ctx,'REFERENCIAS',780,520,34,A.azul);
    for(let j=0;j<3;j++){ctx.fillStyle='#B5CADC';rr(ctx,165,590+j*70,270-j*25,10,5);ctx.fill();rr(ctx,645,590+j*70,270-j*25,10,5);ctx.fill();}ctx.restore();
    const u=trayectoria(t,m.comunicaciones-.15,.6);if(u>0){sobre3d(ctx,{x:lerp(540,300,u),y:lerp(1040,850,u),scale:.6*u,rx:-.2,ry:lerp(3,.2,u)+.15*Math.sin(t*2),rz:-.1,alpha:Math.min(1,u*3)});}
    const x=trayectoria(t,m.no,.5);if(x>0){ctx.strokeStyle=red;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(675,790);ctx.lineTo(lerp(675,885,x),lerp(790,900,x));ctx.moveTo(885,790);ctx.lineTo(lerp(885,675,x),lerp(790,900,x));ctx.stroke();}
    appear(ctx,t,m.excepciones,()=>tag(ctx,'EXCEPCIÓN',540,1050,390,red));
  }
  function libro(ctx,t){
    const m=S[find('elementos')].marks, ts=[m.primero,m.segundo,m.tercero,m.cuarto];
    const start=sw[find('ejemplo')];const k=trayectoria(t,start,.65);libro2d(ctx,275-350*(1-k),690,.9*k,-.16*(1-k)+.035*Math.sin(t*1.3));
    hoja(ctx,715+430*(1-k),700,530,600,.03*(1-k));line(ctx,'REFERENCIA',715,470,35,A.azul);
    const vals=['Pérez, J.','(2023).','Metodología de la','Editorial Académica.'];
    const ys=[560,655,750,930];
    vals.forEach((v,i)=>{const u=trayectoria(t,ts[i]-.1,.65), at=ts[i]-.1; if(t<at)return;
      const x=lerp(330,495,u),y=lerp(650,ys[i],u);ctx.save();ctx.globalAlpha*=Math.min(1,u*3);if(i===2){line(ctx,v,x,y,37,A.navyD,'T400i','left');line(ctx,'investigación científica.',x,y+47,35,A.navyD,'T400i','left');}else line(ctx,v,x,y,i===3?35:44,A.navyD,'T400','left');ctx.restore();
      if(u<1)flecha(ctx,405,690,480,ys[i],u,A.oroD);
    });
    ctx.save();ctx.strokeStyle='rgba(242,201,106,.6)';ctx.lineWidth=4;ctx.setLineDash([9,10]);ctx.beginPath();ctx.arc(275,690,220,.5,Math.PI*1.6);ctx.stroke();ctx.restore();
    for(let j=0;j<4;j++){const inK=trayectoria(t,ts[j]-.4,.45);if(inK>0){const leave=trayectoria(t,ts[j],.65),ang=1.6+j*.8+t*.15;ctx.save();ctx.globalAlpha=(1-leave)*inK;ctx.translate(275+175*Math.cos(ang),690+150*Math.sin(ang));ctx.rotate(.12*Math.sin(t*3+j));box(ctx,-35,-32,70,64,j%2?'#2263A3':'#BE9037',14);line(ctx,String(j+1),0,0,29,white);ctx.restore();}}
    const activo=ts.reduce((a,v,i)=>t>=v?i:a,-1), et=['1 · AUTOR','2 · AÑO','3 · TÍTULO EN CURSIVA','4 · EDITORIAL'];
    if(activo>=0){distintivo(ctx,t,ts[activo],et[activo],540,1050,activo===3?green:A.azul);const z=trayectoria(t,ts[activo],.6);onda(ctx,490,ys[activo],t,ts[activo],{r0:20,r1:100,achata:.65,color:'242,201,106',ancho:5});}
  }
  function ciudad(ctx,t){panel(ctx,100,455,880,470);line(ctx,'ANTES',540,545,42,A.azul);line(ctx,'Editorial Académica',540,620,53,A.navyD,'T700');line(ctx,'Ciudad',540,700,53,A.navyD,'T700');ctx.strokeStyle=red;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(420,680);ctx.lineTo(660,715);ctx.stroke();appear(ctx,t,mark('ciudad','no'),()=>{tag(ctx,'APA 7: SIN CIUDAD',540,775,690,green);});}
  function doi(ctx,t){
    const m=S[find('incorrecto')].marks;const k=trayectoria(t,sw[2],.6);hoja(ctx,540,690+400*(1-k),910,580,.08*(1-k));
    // Una etiqueta roja se tacha y un enlace completo se construye sobre el documento.
    tag(ctx,'INCORRECTO',540,490,430,red);line(ctx,'DOI: 10.1234/abcd.2023.001',540,585,43,A.navyD,'T700');
    const cross=trayectoria(t,m.no,.5);ctx.strokeStyle=red;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(165,560);ctx.lineTo(lerp(165,915,cross),lerp(560,610,cross));ctx.stroke();
    const u=trayectoria(t,m.url-.2,.8);if(u>0){ctx.save();ctx.globalAlpha*=Math.min(1,u*3);ctx.translate(0,100*(1-u));tag(ctx,'CORRECTO',540,710,430,green);
      // Eslabones dibujados: la URL se conecta visualmente al identificador.
      ctx.strokeStyle=green;ctx.lineWidth=9;ctx.beginPath();ctx.arc(203,812,27,-1.1,2.3);ctx.stroke();ctx.beginPath();ctx.arc(236,812,27,2.0,5.3);ctx.stroke();
      const typing=trayectoria(t,m.url-.15,1.15);ctx.save();ctx.beginPath();ctx.rect(200,755,760*typing,150);ctx.clip();line(ctx,'https://doi.org/',555,798,46,A.navyD,'T700');line(ctx,'10.1234/abcd.2023.001',555,865,42,A.navyD,'T700');ctx.restore();ctx.restore();}
    const scan=trayectoria(t,sw[2]+.3,1.6);if(t<m.no)lupaMovil(ctx,lerp(290,800,scan),585,.46);
  }
  function doiExtra(ctx,t,i){
    const k=trayectoria(t,sw[i],.7);hoja(ctx,390-300*(1-k),690,500,600,-.05*(1-k));
    line(ctx,i===3?'ARTÍCULO IMPRESO':'ARTÍCULO REAL',390,460,30,A.azul);for(let j=0;j<7;j++){rr(ctx,190,520+j*48,400-j%3*55,10,5);ctx.fillStyle='#B5CADC';ctx.fill();}
    const tm=i===3?mark('impresa','doi'):mark('ilustrativo','real');const u=trayectoria(t,tm-.2,.55);if(t<tm){let u2=trayectoria(t,sw[i]+.1,1.1);lupaMovil(ctx,lerp(250,480,u2),580+25*Math.sin(t*2),.42);} ctx.save();ctx.translate(600+330*(1-u),770);ctx.globalAlpha*=Math.min(1,u*3);rr(ctx,-135,-52,270,105,16);ctx.fillStyle=green;ctx.fill();line(ctx,'DOI',0,0,50,white);ctx.restore();
    flecha(ctx,610,770,830,770,u,green);appear(ctx,t,tm,()=>{tag(ctx,i===3?'INCLÚYELO':'USA EL REAL',720,930,400,green);});
  }
  function tabla(ctx,t,i){
    const step=Math.min(3,Math.max(0,i-2)), tEnter=trayectoria(t,sw[i],.35);ctx.save();ctx.globalAlpha=.85*tEnter;for(let j=0;j<4;j++){let xx=372+j*112;ctx.beginPath();ctx.arc(xx,355,28,0,7);ctx.fillStyle=j<=step?'#CFA144':'rgba(255,255,255,.22)';ctx.fill();line(ctx,String(j+1),xx,355,25,j<=step?A.navyD:white);}ctx.restore();
    hoja(ctx,540,720,900,650);line(ctx,'TABLA EN APA 7',540,445,38,A.azul);
    const rows=[{txt:'Tabla 1',f:'T700',size:50},{txt:'Resultados de la evaluación de los participantes',f:'T400i',size:33},{txt:'Grupo A          25          75 %',f:'T400',size:39},{txt:'Nota. Datos ilustrativos.',f:'T400i',size:36}];
    rows.forEach((v,k)=>{let y=550+k*120;const entry=sw[k+2],u=trayectoria(t,entry,.6);if(t<entry)return;ctx.save();ctx.translate((1-u)*(k%2?340:-340),(1-u)*70);ctx.globalAlpha*=Math.min(1,u*3);if(i===k+2){rr(ctx,108,y-40,860,80,14);ctx.fillStyle='#DDF4E7';ctx.fill();}if(k===2){ctx.strokeStyle='#8CA2B9';ctx.lineWidth=3;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(135,y-42+j*35);ctx.lineTo(930,y-42+j*35);ctx.stroke();}}line(ctx,v.txt,135,y,v.size,A.navyD,v.f,'left');ctx.restore();});
    const cur=Math.max(0,Math.min(3,i-2));const p=trayectoria(t,sw[i]+.1,.5);ctx.save();ctx.translate(950,550+cur*120);ctx.rotate(.4*Math.sin((t-sw[i])*4)*(1-p));visto(ctx,0,0,p);ctx.restore();
    const labels=['1 · NÚMERO EN NEGRITA','2 · TÍTULO EN CURSIVA','3 · CONTENIDO','4 · NOTA SI ES NECESARIA'];distintivo(ctx,t,sw[i]+.2,labels[cur],540,1100,cur===3?green:A.azul);
    onda(ctx,920,550+cur*120,t,sw[i]+.35,{r0:15,r1:110,achata:.7,color:'242,201,106',ancho:5});
  }
  function figura(ctx,t,i){panel(ctx,80,430,920,555);line(ctx,i===6?'FIGURA 1':'ORDEN DE APARICIÓN',540,510,45,A.azul);if(i===6){line(ctx,'Figura 1',170,610,52,A.navyD,'T700','left');line(ctx,'Distribución de los participantes',170,680,40,A.navyD,'T400i','left');line(ctx,'según edad',170,730,40,A.navyD,'T400i','left');[140,210,170,245].forEach((v,j)=>{const k=trayectoria(t,sw[i]+.2+j*.18,.65),hh=v*.52*k;ctx.fillStyle=j===2?A.oroD:'#6C9BC9';rr(ctx,265+j*135,895-hh,85,Math.max(1,hh),6);ctx.fill();});line(ctx,'NOTA SI ES NECESARIA',540,940,37,green);}else{line(ctx,'TABLAS: 1, 2, 3…',540,635,50);line(ctx,'FIGURAS: 1, 2, 3…',540,720,50);line(ctx,'POR SEPARADO Y EN ORDEN',540,810,37,green);}}
  function closing(ctx,t){const captions={8:['COMPARA AMBAS LISTAS','¡NO OLVIDES FUENTES!'],9:['¡REFERENCIA LISTA!','AUTOR · AÑO · TÍTULO · EDITORIAL'],10:['REVISA TU DOI','USA EL ENLACE REAL'],11:['NO BASTA CON INSERTAR','PRESENTA CORRECTAMENTE']};title(ctx,t,sw[ci]+.08,captions[n]);
    const p=trayectoria(t,sw[ci]+.15,.6),turn=(1-p)*2+Math.sin(t*1.3)*.3;if(p<=0)return;
    if(n===8){ctx.save();ctx.globalAlpha=p;hoja(ctx,360,800,300,375,-.08*(1-p));hoja(ctx,720,800,300,375,.08*(1-p));line(ctx,'TESIS',360,670,34,A.azul);line(ctx,'REFERENCIAS',720,670,26,A.azul);for(let j=0;j<3;j++){box(ctx,260,735+j*62,200-j*24,8,'#9DB5C8',4);box(ctx,620,735+j*62,200-j*24,8,'#9DB5C8',4);}flecha(ctx,500,800,580,800,p,green);ctx.restore();}
    if(n===9){libro3d(ctx,{x:370,y:790,scale:1.25*p,rx:-.2,ry:turn,rz:-.08});hoja3d(ctx,{x:710,y:790,scale:1.15*p,rx:.1,ry:-turn,rz:.08});flecha(ctx,470,800,605,800,p,green);}
    if(n===10){cadena3d(ctx,{x:540,y:800,scale:1.45*p,rx:-.2,ry:t*.8,rz:.08});}
    if(n===11){tabla3d(ctx,{x:370,y:805,scale:1.05*p,rx:-.2,ry:turn,rz:-.08});hoja3d(ctx,{x:740,y:805,scale:1.05*p,rx:.1,ry:-turn,rz:.08});}
  }
  function comenta(ctx,t){const cm=mk(S[comment].id);invitaComentar(ctx,t,{t0:sw[comment]+.05,tOut:sw[ctaIdx]-.1,pregunta:n===9?'¿QUÉ REFERENCIA SIGUE?':'¿QUÉ TEMA EXPLICAMOS?',tPreg:sw[comment]+.2,
    burbujas:n===9?[{user:'Ana',txt:'Artículo',t:cm('articulo')},{user:'Luis',txt:'Tesis',t:cm('tesis')},{user:'Eva',txt:'Página web',t:cm('pagina')}]:[{user:'Ana',txt:'Más ejemplos APA',t:cm('tema')},{user:'Luis',txt:'Referencias',t:cm('expliquemos')}],
    escribe:{txt:n===9?'¡Artículo!':'¡Más APA!',t0:sw[comment]+.6,t1:sw[ctaIdx]-.8,tEnvia:sw[ctaIdx]-.45}});}
  function renderScene(i){return (ctx,t)=>{if(i===0)return hook(ctx,t);if(i===1)return intro(ctx,t);if(i===ci)return closing(ctx,t);if(i===comment)return comenta(ctx,t);if(i===ctaIdx)return llamadaFinal(ctx,t,{tSig:cta('siguenos'),tCom:cta('comparte'),tTes:cta('tesis'),tApa:cta('apa'),tapS,tapC});
    if(n===8){if(i===2)compare(ctx,t);else excepcion(ctx,t);}else if(n===9){if(i===2||i===3)libro(ctx,t);else ciudad(ctx,t);}else if(n===10){if(i===2)doi(ctx,t);else doiExtra(ctx,t,i);}else{if(i<=5)tabla(ctx,t,i);else figura(ctx,t,i);}
  };}
  // La comparación del vídeo 8 empieza durante la pausa previa a «¡Falta López!».
  const escenaSw=[...sw];if(n===8)escenaSw[2]=porId.s2_intro.speechEnd-.7;
  const director=directorBuho([[0,{x:540,y:1945,w:600,piso:1},0],[.7,{...EST.ESQ},.5,{arco:-100}],[sw[1]-.1,{x:540,y:1840,w:440},.45,{arco:-80}],
    [escenaSw[2]-.06,{x:540,y:900,w:46,alpha:0,piso:0},.5,{curva:'entra',arco:-150}], [escenaSw[2]+.54,{x:-240,y:1800,w:400,alpha:1,piso:1},0],[escenaSw[2]+.56,{...EST.BI},.5,{curva:'sale'}],
    ...Array.from({length:Math.max(0,ci-2)},(_,k)=>[sw[k+3]-.05,{...(k%2?EST.BI:EST.PRI)},.45,{arco:-70}]),
    [sw[ci]-.05,{x:540,y:1840,w:470},.45,{arco:-70}],...(comment>=0?[[sw[comment]-.05,{...EST.ESQ},.4,{arco:-65}]]:[]),...clavesCTA({tapS,tapC,tPara:cta('para'),tMarca:marcaInicio})],
    {saltos:[[.4,45,.3],...S.slice(2,ctaIdx).map(s=>[s.speechStart,40,.28])]});
  const buho={glow:.85,claves:[[0,'sorprendido'],[sw[1],'feliz'],...S.slice(2,ctaIdx).map((s,k)=>[s.speechStart,['curioso','pensativo','idea','confiado'][k%4]]),[sw[ctaIdx],'guino'],[marcaInicio,'birrete']]};
  const cues=[C(.02,n===8?'noticia':'boom',.5),C(.1,'whoosh',.5),...S.slice(1,ctaIdx).flatMap(s=>[C(s.speechStart-.18,'whoosh',.3),C(s.speechStart+.1,'pop',.38)]),...cuesCTA(cta,{tapS,tapC}),...cuesMarca(marcaInicio,marca,Q.ultimo)];
  if(n===8){const t0=porId.s2_intro.speechEnd-.7;cues.push(C(.35,'paper',.35),C(.65,'paper',.35),C(S[0].marks.errores,'error',.35),C(sw[1]+.4,'scan',.3),C(t0,'paper',.5),C(t0+.55,'swipe',.4),C(t0+1.0,'ding',.4),C(mark('falta','falta'),'error',.5),C(mark('excepcion','comunicaciones'),'paper',.4),C(mark('excepcion','no'),'scratch',.35));}
  if(n===9){cues.push(C(.15,'ticks',.28),C(1.2,'whoosh',.3),C(3.2,'paper',.35),C(sw[1]+.4,'swipe',.3));for(const w of ['primero','segundo','tercero','cuarto']){const q=mark('elementos',w);cues.push(C(q-.1,'swipe',.45),C(q+.4,'tap',.4),C(q+.45,'ding',.3));}cues.push(C(mark('ciudad','no'),'scratch',.4));}
  if(n===10){cues.push(C(.15,'sirena',.25),C(.8,'scan',.3),C(sw[1]+.5,'typing',.3),C(mark('incorrecto','url')-.1,'swipe',.45),C(mark('incorrecto','no'),'scratch',.4),C(mark('impresa','doi'),'scan',.4),C(mark('ilustrativo','real'),'ding',.4));}
  if(n===11){cues.push(C(.12,'paper',.25),C(sw[1]+.25,'swipe',.3));for(const s of S.slice(2,6))cues.push(C(s.speechStart-.1,'swipe',.4),C(s.speechStart+.4,'ding',.3));cues.push(C(mark('figura','figura'),'pop_big',.4));}
  const T={gancho:0,alto:.2,drop:S[0].speechStart+1.4,intro:sw[1],cierre:sw[ci],cta:sw[ctaIdx],marca:marcaInicio,fin:marca(Q.ultimo)+.6,confeti:sw[ci]+.2,logo:marca('grupo'),tono:Q.tono,lead:Q.lead};
  for(let i=2;i<ci;i++)T[`e${i-1}`]=sw[i];if(comment>=0)T.comenta=sw[comment];
  return apa7Storyboard(tl,{output:Q.archivo,escenas:S.slice(0,endIdx).map((_,i)=>({desde:escenaSw[i],hasta:escenaSw[i+1],dibujar:renderScene(i),pasa:i<ctaIdx?'camara':undefined,salida:(i>=1 || n!==8)?0:.22})),
    marca:{tIn:marcaInicio+.02,tLogo:marca('grupo')-.05,lemaPals:lema(S[endIdx],1),tWa:marca(Q.ultimo)+.2,tWeb:marca(Q.ultimo)+.55,y0:300,y1:1290},
    barraAlpha:t=>1-sstep((t-marcaInicio)/.3),buho,director,mundo:(ctx,t,cam)=>{ctx.save();ctx.translate(540+cam.sx*.3,960+cam.sy*.3);const z=1.04+.012*Math.sin(t*.23);ctx.scale(z,z);ctx.drawImage(ESCENAS[n],-540,-960,1080,1920);ctx.restore();ctx.fillStyle='rgba(0,13,33,.48)';ctx.fillRect(0,0,1080,1920);ctx.save();for(let j=0;j<14;j++){let d=.3+(j%4)*.2,x=(j*179+Math.sin(t*.35+j)*35+1080)%1080,y=(j*239-t*(12+d*20)+19200)%1700;ctx.globalAlpha=.1+d*.12;ctx.fillStyle='#F6D387';ctx.beginPath();ctx.arc(x,y,1.5+d*3,0,7);ctx.fill();}ctx.restore();const g=ctx.createLinearGradient(0,900,0,1760);g.addColorStop(0,'rgba(0,12,31,0)');g.addColorStop(.8,'rgba(0,12,31,.65)');ctx.fillStyle=g;ctx.fillRect(0,900,1080,1020);} ,
    camara:camaraSerie({punches:[[.3,.06,.5],[S[0].speechStart+1.4,.045,.45],...S.slice(2,ci+1).flatMap(s=>[[s.speechStart,.065,.45],[s.speechStart+(s.speechEnd-s.speechStart)*.4,.045,.4],[s.speechStart+(s.speechEnd-s.speechStart)*.75,.03,.4]])],respira:[[escenaSw[2],sw[ctaIdx]]],deriva:[escenaSw[2],marcaInicio]}),
    subs:{excluir:[S[endIdx].id]},subsAlpha:t=>Math.min(1-ventana(t,sw[ci]+.05,sw[ci+1]+.1,.12,.12),comment>=0?1-ventana(t,sw[comment]+.05,sw[ctaIdx]+.1,.12,.12):1),
    encima:(ctx,t)=>{confeti(ctx,t,sw[ci]+.2,{n:70,d:2.4,semilla:n*7});confeti(ctx,t,marca('grupo'),{n:70,d:2.8,semilla:n*9});},cues,T});
}
