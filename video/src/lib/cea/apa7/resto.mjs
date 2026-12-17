// Búho CEA · APA 7, videos 8–11. Ejemplos ilustrativos, no fuentes reales.
import { clamp } from '../../core.mjs';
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
    if(n===11){appear(ctx,t,.35,()=>{panel(ctx,130,605,820,300);line(ctx,'TÍTULO    Nº    NOTA',540,685,46,A.rojo);line(ctx,'¿TODO DESORDENADO?',540,790,43);line(ctx,'¡ORDÉNALO EN APA 7!',540,855,38,A.azul);});}
  }
  function intro(ctx,t){
    const subtitles={8:['REVISA TU TESIS','CITAS Y REFERENCIAS'],9:['REFERENCIA DE LIBRO','PASO A PASO'],10:['EL DOI CORRECTO','EN FORMATO DE URL'],11:['TABLAS Y FIGURAS','ORDEN Y CLARIDAD']};
    title(ctx,t,sw[1]+.05,subtitles[n]);
    appear(ctx,t,sw[1]+.55,()=>{panel(ctx,125,640,830,285);line(ctx,n===8?'¿FALTA ALGUIEN?':n===9?'CUATRO ELEMENTOS':n===10?'https://doi.org/…':'NÚMERO · TÍTULO · CONTENIDO',540,745,n===11?37:48);line(ctx,n===11?'Y NOTA CUANDO CORRESPONDA':'NORMAS APA 7',540,835,37,A.azul);});
  }
  function compare(ctx,t){
    panel(ctx,70,425,940,575);line(ctx,'CITAS EN EL TEXTO',310,495,34,A.azul);line(ctx,'REFERENCIAS',785,495,34,A.azul);
    const names=['Pérez, 2023','García, 2022','López, 2021'];
    names.forEach((x,i)=>{appear(ctx,t,sw[1]+.25+i*.35,()=>line(ctx,`(${x})`,300,590+i*100,43,A.navyD,'T700'));if(i<2)appear(ctx,t,sw[1]+.4+i*.4,()=>line(ctx,x,775,590+i*100,43,A.navyD,'T700'));});
    appear(ctx,t,mark('falta','falta')-.1,()=>{tag(ctx,'¡FALTA LÓPEZ!',775,790,405,red);});
  }
  function excepcion(ctx,t){panel(ctx,80,430,920,535);line(ctx,'REGLA GENERAL',540,510,46,A.azul);line(ctx,'CADA OBRA CITADA',540,595,46);line(ctx,'Y CADA REFERENCIA',540,670,43);appear(ctx,t,mark('excepcion','excepciones'),()=>{tag(ctx,'EXCEPCIÓN',540,765,420,red);line(ctx,'COMUNICACIÓN PERSONAL',540,865,37);});}
  function libro(ctx,t){
    panel(ctx,75,420,930,590);line(ctx,'REFERENCIA DE LIBRO',540,490,44,A.azul);
    const s=S[find('elementos')], m=s.marks; const timings=[m.primero,m.segundo,m.tercero,m.cuarto];
    const labels=['1. AUTOR','2. AÑO','3. TÍTULO','4. EDITORIAL'];const vals=['Pérez, J.','(2023).','Metodología de la','Editorial Académica.'];
    const current=timings.reduce((a,b,i)=>t>=b?i:a,-1);
    labels.forEach((v,i)=>{const y=[570,665,760,900][i];if(current===i){rr(ctx,110,y-38,860,i===2?125:75,15);ctx.fillStyle='#DDF4E7';ctx.fill();}line(ctx,v,135,y,30,i===current?green:A.azul,'M900','left');line(ctx,vals[i],455,y,40,A.navyD,i===2?'T400i':'T700','left');if(i===2)line(ctx,'investigación científica.',455,y+50,40,A.navyD,'T400i','left');});
  }
  function ciudad(ctx,t){panel(ctx,100,455,880,470);line(ctx,'ANTES',540,545,42,A.azul);line(ctx,'Editorial Académica',540,620,53,A.navyD,'T700');line(ctx,'Ciudad',540,700,53,A.navyD,'T700');ctx.strokeStyle=red;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(420,680);ctx.lineTo(660,715);ctx.stroke();appear(ctx,t,mark('ciudad','no'),()=>{tag(ctx,'APA 7: SIN CIUDAD',540,775,690,green);});}
  function doi(ctx,t){panel(ctx,75,430,930,540);tag(ctx,'INCORRECTO',540,515,520,red);line(ctx,'DOI: 10.1234/abcd.2023.001',540,605,42,A.navyD,'T700');appear(ctx,t,mark('incorrecto','url')-.2,()=>{tag(ctx,'CORRECTO',540,730,480,green);line(ctx,'https://doi.org/',540,810,49,A.navyD,'T700');line(ctx,'10.1234/abcd.2023.001',540,880,43,A.navyD,'T700');});}
  function doiExtra(ctx,t,i){panel(ctx,85,450,910,470);if(i===3){line(ctx,'¿VERSIÓN IMPRESA?',540,550,49,A.azul);line(ctx,'SI TIENE DOI,',540,660,53);line(ctx,'INCLÚYELO',540,750,64,green);}else{line(ctx,'EJEMPLO ILUSTRATIVO',540,550,45,A.azul);line(ctx,'UTILIZA EL DOI REAL',540,690,53);line(ctx,'DE TU ARTÍCULO',540,770,50);}}
  function tabla(ctx,t,i){
    panel(ctx,80,420,920,590);line(ctx,'ELEMENTOS DE UNA TABLA',540,485,40,A.azul);
    const steps=[{txt:'Tabla 1',f:'T700',size:53},{txt:'Resultados de la evaluación de los participantes',f:'T400i',size:32},{txt:'Grupo A            25            75 %',f:'T400',size:39},{txt:'Nota. Datos ilustrativos.',f:'T400i',size:36}];
    steps.forEach((v,k)=>{let y=580+k*100; if(i===k+2){rr(ctx,115,y-42,850,80,14);ctx.fillStyle='#DDF4E7';ctx.fill();}line(ctx,v.txt,135,y,v.size,A.navyD,v.f,'left');});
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
  const T={gancho:0,alto:.2,drop:S[0].speechStart+1.4,intro:sw[1],cierre:sw[ci],cta:sw[ctaIdx],marca:marcaInicio,fin:marca(Q.ultimo)+.6,confeti:sw[ci]+.2,logo:marca('grupo'),tono:Q.tono,lead:Q.lead};
  for(let i=2;i<ci;i++)T[`e${i-1}`]=sw[i];if(comment>=0)T.comenta=sw[comment];
  return apa7Storyboard(tl,{output:Q.archivo,escenas:S.slice(0,endIdx).map((_,i)=>({desde:escenaSw[i],hasta:escenaSw[i+1],dibujar:renderScene(i),pasa:i<ctaIdx?'camara':undefined,salida:.4})),
    marca:{tIn:marcaInicio+.02,tLogo:marca('grupo')-.05,lemaPals:lema(S[endIdx],1),tWa:marca(Q.ultimo)+.2,tWeb:marca(Q.ultimo)+.55,y0:300,y1:1290},
    barraAlpha:t=>1-sstep((t-marcaInicio)/.3),buho,director,mundo:viajeTesis(S.slice(2,ci+1).map((s,i)=>[s.speechStart-.2,i===ci-2?-2.2:1.8,.7]),{desde:escenaSw[2],hasta:marcaInicio}),
    camara:camaraSerie({punches:[[.3,.04,.5],...S.slice(2,ci+1).map(s=>[s.speechStart,.03,.4])],respira:[[escenaSw[2],sw[ctaIdx]]],deriva:[escenaSw[2],marcaInicio]}),
    subs:{excluir:[S[endIdx].id]},subsAlpha:t=>Math.min(1-ventana(t,sw[ci]+.05,sw[ci+1]+.1,.12,.12),comment>=0?1-ventana(t,sw[comment]+.05,sw[ctaIdx]+.1,.12,.12):1),
    encima:(ctx,t)=>{confeti(ctx,t,sw[ci]+.2,{n:70,d:2.4,semilla:n*7});confeti(ctx,t,marca('grupo'),{n:70,d:2.8,semilla:n*9});},cues,T});
}
