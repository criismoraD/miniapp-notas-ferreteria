// Búho CEA · APA 7, videos 8–11. Ejemplos ilustrativos, no fuentes reales.
import { clamp, lerp } from '../../core.mjs';
import { A, texto, rr, sombra, sinSombra, eo, sstep, ventana, escalarEn } from './base.mjs';
import { confeti } from './fondo.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, invitaComentar, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C } from './serie.mjs';

const CONFIG={
  8:{archivo:'group-cea_apa7-08_citas-y-referencias_41s_9x16.mp4',lead:112,tono:3,ultimo:'calidad',gancho:['ÚLTIMA HORA · EN VIVO','¡FALTA UNA FUENTE!']},
  9:{archivo:'group-cea_apa7-09_referencia-de-libro_46s_9x16.mp4',lead:98,tono:-1,ultimo:'paso_2',gancho:['RETO APA 7','¿SABES CITAR UN LIBRO?']},
  10:{archivo:'group-cea_apa7-10_como-escribir-el-doi_42s_9x16.mp4',lead:46,tono:1,ultimo:'complicaciones',gancho:['¡ALERTA DOI!','REVISA TU REFERENCIA']},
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
  function hook(ctx,t){
    appear(ctx,t,.02,()=>{tag(ctx,Q.gancho[0],540,365,700,n===8?red:A.oroD);line(ctx,Q.gancho[1],540,510,61,white);});
    if(n===8){appear(ctx,t,.5,()=>{panel(ctx,145,610,790,290);line(ctx,'CITAS',330,682,43,A.azul);line(ctx,'REFERENCIAS',730,682,40,A.azul);line(ctx,'Pérez · García · López',540,780,46);line(ctx,'¿TODAS APARECEN?',540,856,39,red);});}
    if(n===9){appear(ctx,t,.35,()=>{panel(ctx,125,600,830,300);line(ctx,t<1.3?'3':t<2.15?'2':'1',540,675,76,A.azul);line(ctx,'AUTOR  +  AÑO',540,776,51);line(ctx,'TÍTULO  +  EDITORIAL',540,848,43);});}
    if(n===10){appear(ctx,t,.35,()=>{panel(ctx,120,625,840,260);line(ctx,'DOI: 10.1234/abcd',540,715,53,A.rojo,'T700');line(ctx,'¿ESTÁ BIEN ESCRITO?',540,810,39);});}
    if(n===11){
      // La tabla desordenada se recompone: número, título, celdas y nota vuelan a su sitio.
      const k=trayectoria(t,mark('gancho','cuidado')+.1,1.0);hoja(ctx,540,790,810,470,-.04*(1-k));
      const piezas=[['Tabla 1',-260,-110,'T700'],['Resultados de evaluación',180,-40,'T400i'],['GRUPO     N     RESULTADO',-180,45,'T400'],['Nota. Datos ilustrativos.',230,145,'T400i']];
      piezas.forEach(([txt,dx,dy,f],j)=>{const yy=640+j*92,xx=165;ctx.save();ctx.translate(dx*(1-k),dy*(1-k));if(j===2){ctx.strokeStyle='#8CA2B9';ctx.lineWidth=3;for(let q=0;q<3;q++){ctx.beginPath();ctx.moveTo(145,yy-32+q*30);ctx.lineTo(920,yy-32+q*30);ctx.stroke();}}line(ctx,txt,xx,yy, j===1?38:43,A.navyD,f,'left');ctx.restore();});
    }
  }
  function intro(ctx,t){
    const subtitles={8:['REVISA TU TESIS','CITAS Y REFERENCIAS'],9:['REFERENCIA DE LIBRO','PASO A PASO'],10:['EL DOI CORRECTO','EN FORMATO DE URL'],11:['TABLAS Y FIGURAS','ORDEN Y CLARIDAD']};
    title(ctx,t,sw[1]+.05,subtitles[n]);
    appear(ctx,t,sw[1]+.55,()=>{panel(ctx,125,640,830,285);line(ctx,n===8?'¿FALTA ALGUIEN?':n===9?'CUATRO ELEMENTOS':n===10?'https://doi.org/…':'NÚMERO · TÍTULO · CONTENIDO',540,745,n===11?37:48);line(ctx,n===11?'Y NOTA CUANDO CORRESPONDA':'NORMAS APA 7',540,835,37,A.azul);});
  }
  function compare(ctx,t){
    const t0=porId.s2_intro.speechEnd+.25, k=trayectoria(t,t0,.65);hoja(ctx,300-520*(1-k),715,420,560,-.035*(1-k));hoja(ctx,780+520*(1-k),715,420,560,.035*(1-k));
    line(ctx,'CITAS',300,505,43,A.azul);line(ctx,'REFERENCIAS',780,505,34,A.azul);
    const names=['Pérez, 2023','García, 2022','López, 2021'];
    names.forEach((x,i)=>{let y=600+i*125;const entry=t0+.45+i*.45;appear(ctx,t,entry,()=>line(ctx,`(${x})`,300,y,40,A.navyD,'T700'));if(i<2){appear(ctx,t,entry+.25,()=>line(ctx,x,780,y,40,A.navyD,'T700'));flecha(ctx,495,y,580,y,trayectoria(t,entry+.35,.45),green);appear(ctx,t,entry+.8,()=>visto(ctx,970,y,.9));}});
    appear(ctx,t,mark('falta','falta')-.1,()=>{ctx.save();ctx.translate(780,850);ctx.rotate(-.08);rr(ctx,-196,-42,392,84,12);ctx.fillStyle=red;ctx.fill();line(ctx,'¡FALTA LÓPEZ!',0,0,34,white);ctx.restore();});
  }
  function excepcion(ctx,t){
    const m=S[find('excepcion')].marks;const k=trayectoria(t,sw[3],.6);hoja(ctx,300-400*(1-k),720,400,520,-.05);hoja(ctx,780+400*(1-k),720,400,520,.05);
    line(ctx,'TEXTO',300,520,43,A.azul);line(ctx,'REFERENCIAS',780,520,34,A.azul);
    for(let j=0;j<3;j++){ctx.fillStyle='#B5CADC';rr(ctx,165,590+j*70,270-j*25,10,5);ctx.fill();rr(ctx,645,590+j*70,270-j*25,10,5);ctx.fill();}
    const u=trayectoria(t,m.comunicaciones-.15,.6);if(u>0){ctx.save();ctx.globalAlpha*=Math.min(1,u*3);ctx.translate(300,850+100*(1-u));ctx.strokeStyle=green;ctx.lineWidth=8;rr(ctx,-90,-45,180,100,12);ctx.stroke();ctx.beginPath();ctx.moveTo(-85,-40);ctx.lineTo(0,20);ctx.lineTo(85,-40);ctx.stroke();ctx.restore();}
    const x=trayectoria(t,m.no,.5);if(x>0){ctx.strokeStyle=red;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(675,790);ctx.lineTo(lerp(675,885,x),lerp(790,900,x));ctx.moveTo(885,790);ctx.lineTo(lerp(885,675,x),lerp(790,900,x));ctx.stroke();}
    appear(ctx,t,m.excepciones,()=>tag(ctx,'EXCEPCIÓN',540,1050,390,red));
  }
  function libro(ctx,t){
    const m=S[find('elementos')].marks, ts=[m.primero,m.segundo,m.tercero,m.cuarto];
    const start=sw[find('ejemplo')];const k=trayectoria(t,start,.65);libroDibujo(ctx,275-350*(1-k),690,-.12+.12*k);
    hoja(ctx,715+430*(1-k),700,530,600,.03*(1-k));line(ctx,'REFERENCIA',715,470,35,A.azul);
    const vals=['Pérez, J.','(2023).','Metodología de la','Editorial Académica.'];
    const ys=[560,655,750,930];
    vals.forEach((v,i)=>{const u=trayectoria(t,ts[i]-.1,.65), at=ts[i]-.1; if(t<at)return;
      const x=lerp(330,495,u),y=lerp(650,ys[i],u);ctx.save();ctx.globalAlpha*=Math.min(1,u*3);if(i===2){line(ctx,v,x,y,37,A.navyD,'T400i','left');line(ctx,'investigación científica.',x,y+47,35,A.navyD,'T400i','left');}else line(ctx,v,x,y,i===3?35:44,A.navyD,'T700','left');ctx.restore();
      if(u<1)flecha(ctx,405,690,480,ys[i],u,A.oroD);
    });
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
      line(ctx,'https://doi.org/',555,798,46,A.navyD,'T700');line(ctx,'10.1234/abcd.2023.001',555,865,42,A.navyD,'T700');ctx.restore();}
  }
  function doiExtra(ctx,t,i){
    const k=trayectoria(t,sw[i],.7);hoja(ctx,390-300*(1-k),690,500,600,-.05*(1-k));
    line(ctx,i===3?'ARTÍCULO IMPRESO':'ARTÍCULO REAL',390,460,30,A.azul);for(let j=0;j<7;j++){rr(ctx,190,520+j*48,400-j%3*55,10,5);ctx.fillStyle='#B5CADC';ctx.fill();}
    const tm=i===3?mark('impresa','doi'):mark('ilustrativo','real');const u=trayectoria(t,tm-.2,.55);ctx.save();ctx.translate(600+330*(1-u),770);ctx.globalAlpha*=Math.min(1,u*3);rr(ctx,-135,-52,270,105,16);ctx.fillStyle=green;ctx.fill();line(ctx,'DOI',0,0,50,white);ctx.restore();
    flecha(ctx,610,770,830,770,u,green);appear(ctx,t,tm,()=>{tag(ctx,i===3?'INCLÚYELO':'USA EL REAL',720,930,400,green);});
  }
  function tabla(ctx,t,i){
    hoja(ctx,540,720,900,650);line(ctx,'TABLA EN APA 7',540,445,38,A.azul);
    const rows=[{txt:'Tabla 1',f:'T700',size:50},{txt:'Resultados de la evaluación de los participantes',f:'T400i',size:33},{txt:'Grupo A          25          75 %',f:'T400',size:39},{txt:'Nota. Datos ilustrativos.',f:'T400i',size:36}];
    rows.forEach((v,k)=>{let y=550+k*120;const entry=sw[k+2],u=trayectoria(t,entry,.6);if(t<entry)return;ctx.save();ctx.translate((1-u)*(k%2?340:-340),(1-u)*70);ctx.globalAlpha*=Math.min(1,u*3);if(i===k+2){rr(ctx,108,y-40,860,80,14);ctx.fillStyle='#DDF4E7';ctx.fill();}if(k===2){ctx.strokeStyle='#8CA2B9';ctx.lineWidth=3;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(135,y-42+j*35);ctx.lineTo(930,y-42+j*35);ctx.stroke();}}line(ctx,v.txt,135,y,v.size,A.navyD,v.f,'left');ctx.restore();});
    const cur=Math.max(0,Math.min(3,i-2));const p=trayectoria(t,sw[i]+.1,.5);ctx.save();ctx.translate(950,550+cur*120);ctx.rotate(.4*Math.sin((t-sw[i])*4)*(1-p));visto(ctx,0,0,p);ctx.restore();
  }
  function figura(ctx,t,i){panel(ctx,80,430,920,555);line(ctx,i===6?'FIGURA 1':'ORDEN DE APARICIÓN',540,510,45,A.azul);if(i===6){line(ctx,'Figura 1',170,610,52,A.navyD,'T700','left');line(ctx,'Distribución de los participantes',170,680,40,A.navyD,'T400i','left');line(ctx,'según edad',170,730,40,A.navyD,'T400i','left');ctx.fillStyle='#6C9BC9';[140,210,170,245].forEach((v,j)=>{rr(ctx,265+j*135,895-v*.52,85,v*.52,6);ctx.fill();});line(ctx,'NOTA SI ES NECESARIA',540,940,37,green);}else{line(ctx,'NUMERA EN ORDEN',540,640,53);line(ctx,'Y MENCIONA EN EL TEXTO',540,755,40,green);}}
  function closing(ctx,t){const captions={8:['COMPARA AMBAS LISTAS','¡NO OLVIDES FUENTES!'],9:['¡REFERENCIA LISTA!','AUTOR · AÑO · TÍTULO · EDITORIAL'],10:['REVISA TU DOI','USA EL ENLACE REAL'],11:['NO BASTA CON INSERTAR','PRESENTA CORRECTAMENTE']};title(ctx,t,sw[ci]+.08,captions[n]);}
  function comenta(ctx,t){const cm=mk(S[comment].id);invitaComentar(ctx,t,{t0:sw[comment]+.05,tOut:sw[ctaIdx]-.1,pregunta:n===9?'¿QUÉ REFERENCIA SIGUE?':'¿QUÉ TEMA EXPLICAMOS?',tPreg:sw[comment]+.2,
    burbujas:n===9?[{user:'Ana',txt:'Artículo',t:cm('articulo')},{user:'Luis',txt:'Tesis',t:cm('tesis')},{user:'Eva',txt:'Página web',t:cm('pagina')}]:[{user:'Ana',txt:'Más ejemplos APA',t:cm('tema')},{user:'Luis',txt:'Referencias',t:cm('expliquemos')}],
    escribe:{txt:n===9?'¡Artículo!':'¡Más APA!',t0:sw[comment]+.6,t1:sw[ctaIdx]-.8,tEnvia:sw[ctaIdx]-.45}});}
  function renderScene(i){return (ctx,t)=>{if(i===0)return hook(ctx,t);if(i===1)return intro(ctx,t);if(i===ci)return closing(ctx,t);if(i===comment)return comenta(ctx,t);if(i===ctaIdx)return llamadaFinal(ctx,t,{tSig:cta('siguenos'),tCom:cta('comparte'),tTes:cta('tesis'),tApa:cta('apa'),tapS,tapC});
    if(n===8){if(i===2)compare(ctx,t);else excepcion(ctx,t);}else if(n===9){if(i===2||i===3)libro(ctx,t);else ciudad(ctx,t);}else if(n===10){if(i===2)doi(ctx,t);else doiExtra(ctx,t,i);}else{if(i<=5)tabla(ctx,t,i);else figura(ctx,t,i);}
  };}
  // La comparación del vídeo 8 empieza durante la pausa previa a «¡Falta López!».
  const escenaSw=[...sw];if(n===8)escenaSw[2]=porId.s2_intro.speechEnd+.3;
  const director=directorBuho([[0,{x:540,y:1945,w:600,piso:1},0],[.7,{...EST.ESQ},.5,{arco:-100}],[sw[1]-.1,{x:540,y:1840,w:440},.45,{arco:-80}],
    [escenaSw[2]-.06,{x:540,y:900,w:46,alpha:0,piso:0},.5,{curva:'entra',arco:-150}], [escenaSw[2]+.54,{x:-240,y:1800,w:400,alpha:1,piso:1},0],[escenaSw[2]+.56,{...EST.BI},.5,{curva:'sale'}],
    ...Array.from({length:Math.max(0,ci-2)},(_,k)=>[sw[k+3]-.05,{...(k%2?EST.BI:EST.PRI)},.45,{arco:-70}]),
    [sw[ci]-.05,{x:540,y:1840,w:470},.45,{arco:-70}],...(comment>=0?[[sw[comment]-.05,{...EST.ESQ},.4,{arco:-65}]]:[]),...clavesCTA({tapS,tapC,tPara:cta('para'),tMarca:marcaInicio})],
    {saltos:[[.4,45,.3],...S.slice(2,ctaIdx).map(s=>[s.speechStart,40,.28])]});
  const buho={glow:.85,claves:[[0,'sorprendido'],[sw[1],'feliz'],...S.slice(2,ctaIdx).map((s,k)=>[s.speechStart,['curioso','pensativo','idea','confiado'][k%4]]),[sw[ctaIdx],'guino'],[marcaInicio,'birrete']]};
  const cues=[C(.02,n===8?'noticia':'boom',.5),C(.1,'whoosh',.5),...S.slice(1,ctaIdx).flatMap(s=>[C(s.speechStart-.18,'whoosh',.3),C(s.speechStart+.1,'pop',.38)]),...cuesCTA(cta,{tapS,tapC}),...cuesMarca(marcaInicio,marca,Q.ultimo)];
  if(n===8){const t0=porId.s2_intro.speechEnd+.25;cues.push(C(t0,'paper',.5),C(t0+.55,'swipe',.4),C(t0+1.0,'ding',.4),C(mark('falta','falta'),'error',.5),C(mark('excepcion','comunicaciones'),'paper',.4),C(mark('excepcion','no'),'scratch',.35));}
  if(n===9){for(const w of ['primero','segundo','tercero','cuarto']){const q=mark('elementos',w);cues.push(C(q-.1,'swipe',.45),C(q+.4,'tap',.4),C(q+.45,'ding',.3));}cues.push(C(mark('ciudad','no'),'scratch',.4));}
  if(n===10){cues.push(C(mark('incorrecto','url')-.1,'swipe',.45),C(mark('incorrecto','no'),'scratch',.4),C(mark('impresa','doi'),'scan',.4),C(mark('ilustrativo','real'),'ding',.4));}
  if(n===11){for(const s of S.slice(2,6))cues.push(C(s.speechStart-.1,'swipe',.4),C(s.speechStart+.4,'ding',.3));cues.push(C(mark('figura','figura'),'pop_big',.4));}
  const T={gancho:0,alto:.2,drop:S[0].speechStart+1.4,intro:sw[1],cierre:sw[ci],cta:sw[ctaIdx],marca:marcaInicio,fin:marca(Q.ultimo)+.6,confeti:sw[ci]+.2,logo:marca('grupo'),tono:Q.tono,lead:Q.lead};
  for(let i=2;i<ci;i++)T[`e${i-1}`]=sw[i];if(comment>=0)T.comenta=sw[comment];
  return apa7Storyboard(tl,{output:Q.archivo,escenas:S.slice(0,endIdx).map((_,i)=>({desde:escenaSw[i],hasta:escenaSw[i+1],dibujar:renderScene(i),pasa:i<ctaIdx?'camara':undefined,salida:.4})),
    marca:{tIn:marcaInicio+.02,tLogo:marca('grupo')-.05,lemaPals:lema(S[endIdx],1),tWa:marca(Q.ultimo)+.2,tWeb:marca(Q.ultimo)+.55,y0:300,y1:1290},
    barraAlpha:t=>1-sstep((t-marcaInicio)/.3),buho,director,mundo:viajeTesis(S.slice(2,ci+1).map((s,i)=>[s.speechStart-.2,i===ci-2?-2.2:1.8,.7]),{desde:escenaSw[2],hasta:marcaInicio}),
    camara:camaraSerie({punches:[[.3,.04,.5],...S.slice(2,ci+1).map(s=>[s.speechStart,.03,.4])],respira:[[escenaSw[2],sw[ctaIdx]]],deriva:[escenaSw[2],marcaInicio]}),
    subs:{excluir:[S[endIdx].id]},subsAlpha:t=>Math.min(1-ventana(t,sw[ci]+.05,sw[ci+1]+.1,.12,.12),comment>=0?1-ventana(t,sw[comment]+.05,sw[ctaIdx]+.1,.12,.12):1),
    encima:(ctx,t)=>{confeti(ctx,t,sw[ci]+.2,{n:70,d:2.4,semilla:n*7});confeti(ctx,t,marca('grupo'),{n:70,d:2.8,semilla:n*9});},cues,T});
}
