// Búho CEA te enseña · 07: comunicaciones personales. Ejemplos ilustrativos.
import { clamp, lerp } from '../../core.mjs';
import { A, texto, rr, sombra, sinSombra, eo, sstep, ventana, pulso, escalarEn } from './base.mjs';
import { confeti, onda } from './fondo.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { ganchoEntrevista, introEntrevista } from './impacto.mjs';
import { tiempos, EST, camaraSerie, viajeTesis, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C } from './serie.mjs';

export const SALIDA = 'group-cea_apa7-07_comunicacion-personal_47s_9x16.mp4';

export function buildStoryboard(tl) {
  const {porId, mk, sw} = tiempos(tl, {s3_soloTexto: 0.25, s4_narrativa: 0.25});
  const a = mk('s1_gancho'), b = mk('s2_intro'), c = mk('s3_soloTexto'), d = mk('s4_narrativa');
  const e = mk('s5_recuerda'), f = mk('s6_cierre'), g = mk('s7_cta'), h = mk('s8_marca');
  const {tapS,tapC} = toquesCTA(g);
  // Papel y tarjetas con márgenes generosos; el contenido entra por partes al compás de la voz.
  function tarjeta(ctx, t, {x=90,y=430,w=900,h=450,t0, color='#FFFFFF', borde=A.oro, giro=0}) {
    const k=eo(clamp((t-t0)/0.38));
    if(k<=0) return false;
    ctx.save(); ctx.globalAlpha*=k; ctx.translate(x+w/2,y+h/2+(1-k)*70); ctx.rotate(giro*(1-k)); ctx.scale(.92+.08*k,.92+.08*k);
    sombra(ctx,'rgba(0,4,16,.48)',28,14); rr(ctx,-w/2,-h/2,w,h,28); ctx.fillStyle=color; ctx.fill(); sinSombra(ctx);
    ctx.strokeStyle=borde; ctx.lineWidth=5; ctx.stroke(); ctx.restore(); return true;
  }
  function label(ctx,s,x,y,{size=40,color=A.navyD,f='M900',align='center'}={}) { texto(ctx,s,x,y,{f,size,color,align}); }
  function pop(ctx,t,t0,draw) { const k=eo(clamp((t-t0)/.3)); if(k<=0)return; ctx.save();ctx.globalAlpha*=k;ctx.translate(0,18*(1-k));draw();ctx.restore(); }
  function apertura(ctx,t) { ganchoEntrevista(ctx,t,porId.s1_gancho); }
  function intro(ctx,t) { introEntrevista(ctx,t,porId.s2_intro,sw[1]); }
  function solo(ctx,t) {
    // Tres comunicaciones visuales: micrófono, sobre y diálogo. Los iconos viajan hacia el texto.
    const t0=[sw[2]+.25,c('correos'),c('conversaciones')];const names=['ENTREVISTA','CORREO','DIÁLOGO'];
    t0.forEach((ts,j)=>{const u=eo(clamp((t-ts+.3)/.5));if(u<=0)return;const settle=j===0?eo(clamp((t-c('correos')+.7)/.6)):j===2?eo(clamp((t-ts)/.65)):1;
      const dest=220+j*320,x=lerp(540,dest,settle),y=565;ctx.save();ctx.globalAlpha*=u;ctx.translate(x,y+(1-u)*90);ctx.rotate((1-u)*(j-1)*.3);const sc=j===0?lerp(1.45,1,settle):1;ctx.scale(sc,sc);ctx.fillStyle='#F7FAFD';rr(ctx,-125,-105,250,210,26);ctx.fill();ctx.strokeStyle=A.oroD;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=A.azul;ctx.lineWidth=9;
      if(j===0){ctx.beginPath();ctx.arc(0,-20,36,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,60);ctx.lineTo(40,60);ctx.stroke();}
      if(j===1){rr(ctx,-66,-45,132,95,12);ctx.stroke();ctx.beginPath();ctx.moveTo(-63,-39);ctx.lineTo(0,6);ctx.lineTo(63,-39);ctx.stroke();}
      if(j===2){rr(ctx,-68,-50,136,96,22);ctx.stroke();ctx.beginPath();ctx.moveTo(-32,46);ctx.lineTo(-47,71);ctx.lineTo(1,46);ctx.stroke();}
      label(ctx,names[j],0,82,{size:25,color:A.navyD});ctx.restore();});
    // Las tres comunicaciones confluyen en la hoja: rutas punteadas y un destello acompañan la voz.
    const route=eo(clamp((t-c('unicamente')+.5)/.6));if(route>0){ctx.save();ctx.strokeStyle=A.oroL;ctx.lineWidth=7;ctx.setLineDash([13,12]);[220,540,860].forEach(x=>{ctx.beginPath();ctx.moveTo(x,680);ctx.lineTo(lerp(x,540,route),lerp(680,745,route));ctx.stroke();});ctx.setLineDash([]);ctx.restore();onda(ctx,540,745,t,c('unicamente'),{r0:20,r1:190,achata:.5,color:'242,201,106',ancho:7});}
    pop(ctx,t,c('unicamente')-.4,()=>{const u=eo(clamp((t-c('unicamente')+.4)/.6));ctx.save();ctx.translate(0,120*(1-u));tarjeta(ctx,t,{x:90,y:750,w:900,h:285,t0:c('unicamente')-.4});label(ctx,'SOLO EN EL TEXTO',540,805,{size:42,color:'#137B4B'});ctx.strokeStyle=A.oroD;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(540,705);ctx.lineTo(540,742);ctx.stroke();ctx.restore();});
    pop(ctx,t,c('dentro')-.1,()=>{label(ctx,'(A. López, comunicación personal,',540,893,{f:'T400',size:43});label(ctx,'15 de marzo de 2026).',540,957,{f:'T400',size:46});});
  }
  function narrativa(ctx,t) {
    tarjeta(ctx,t,{y:465,h:460,t0:sw[3]+.1});
    if(t<d('lopez')){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#A9BFD2';rr(ctx,260,620,560,12,6);ctx.fill();rr(ctx,310,700,460,12,6);ctx.fill();rr(ctx,355,780,370,12,6);ctx.fill();ctx.restore();}
    pop(ctx,t,sw[3]+.25,()=>label(ctx,'CITA NARRATIVA',540,540,{size:46,color:A.azul}));
    pop(ctx,t,d('lopez')-.1,()=>label(ctx,'A. López',540,638,{size:63,f:'T700'}));
    pop(ctx,t,d('comunicacion')-.1,()=>label(ctx,'(comunicación personal,',540,720,{size:48,f:'T400'}));
    pop(ctx,t,d('quince')-.1,()=>label(ctx,'15 de marzo de 2026)',540,790,{size:48,f:'T400'}));
    pop(ctx,t,d('explico')-.1,()=>label(ctx,'explicó que…',540,865,{size:48,f:'T400'}));
    // Pluma y subrayado: sigue el apellido, la fecha y la conclusión al ritmo del ejemplo.
    const active=t<d('comunicacion')?638:t<d('quince')?720:t<d('explico')?790:865;
    const ink=eo(clamp((t-(active===638?d('lopez'):active===720?d('comunicacion'):active===790?d('quince'):d('explico')))/.5));
    ctx.save();ctx.strokeStyle='#C89B3C';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(325,active+35);ctx.lineTo(lerp(325,755,ink),active+35);ctx.stroke();ctx.translate(lerp(325,755,ink),active+22);ctx.rotate(.5);rr(ctx,-6,-30,12,60,6);ctx.fillStyle='#1B5AA3';ctx.fill();ctx.restore();

  }
  function recuerda(ctx,t) {
    tarjeta(ctx,t,{y:460,h:440,t0:sw[4]+.1});
    pop(ctx,t,sw[4]+.25,()=>{label(ctx,'LISTA DE REFERENCIAS',540,555,{size:40});label(ctx,'ENTREVISTA PERSONAL',540,665,{size:43,f:'T700'});ctx.strokeStyle=A.rojo;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(175,645);const u=eo(clamp((t-e('no'))/.5));ctx.lineTo(lerp(175,905,u),lerp(645,685,u));ctx.stroke();});
    if(t>e('no'))onda(ctx,540,660,t,e('no'),{r0:30,r1:420,achata:.4,color:'220,65,60',ancho:9});
    pop(ctx,t,e('porque')-.15,()=>{rr(ctx,145,740,790,100,20);ctx.fillStyle='#FFEBE7';ctx.fill();label(ctx,'NO ES RECUPERABLE',540,790,{size:45,color:A.rojo});});
  }
  function cierre(ctx,t){ pop(ctx,t,sw[5]+.1,()=>{label(ctx,'¡RECUERDA!',540,560,{size:80,color:A.oroL});label(ctx,'EN EL TEXTO',540,710,{size:66,color:A.blanco});label(ctx,'NO EN REFERENCIAS',540,825,{size:58,color:A.blanco});}); }
  function cta(ctx,t){llamadaFinal(ctx,t,{tSig:g('siguenos'),tCom:g('comparte'),tTes:g('tesis'),tApa:g('apa'),tapS,tapC});}
  const director=directorBuho([
    [0,{x:540,y:1950,w:620,capa:'frente',piso:1},0], [.7,{...EST.ESQ},.5,{arco:-100}],
    [sw[1]-.1,{x:540,y:1840,w:440},.45,{arco:-80}],
    [sw[2]-.1,{x:540,y:900,w:46,alpha:0,piso:0},.5,{curva:'entra',arco:-150}],
    [sw[2]+.55,{x:-240,y:1800,w:400,alpha:1,piso:1},0], [sw[2]+.57,{...EST.BI},.5,{curva:'sale'}],
    [sw[3]-.1,{...EST.PRI},.5,{arco:-85}], [sw[4]-.1,{...EST.BI},.5,{arco:-70}],
    [sw[5]-.05,{x:540,y:1840,w:480},.45,{arco:-70}], ...clavesCTA({tapS,tapC,tPara:g('para'),tMarca:sw[7]})
  ],{saltos:[[a('no'),50,.3],[c('unicamente'),50,.3],[d('lopez'),40,.3],[e('referencias'),45,.3],[f('detalle'),45,.3]],niega:[[a('no'),a('libro')+.3],[e('no'),e('referencias')+.3]]});
  const buho={glow:.85,claves:[[0,'curioso'],[a('no'),'serio'],[sw[1],'feliz'],[sw[2],'pensativo'],[c('unicamente'),'idea'],[sw[3],'confiado'],[sw[4],'serio'],[sw[5],'emocionado'],[sw[6],'guino'],[sw[7],'birrete']]};
  const cues=[C(.02,'mic_on',.6),C(.05,'boom',.45),C(a('especialista')+.15,'swipe',.35),C(a('no'),'error',.55),C(sw[1],'whoosh',.5),C(b('comunicacion')-.2,'paper',.35),C(sw[2],'paper',.5),
    ...['entrevistas','correos','conversaciones','unicamente'].map(x=>C(c(x),'pop',.45)),C(sw[3],'swipe',.5),C(d('lopez'),'typing',.4),
    C(sw[4],'whoosh',.5),C(e('referencias'),'error',.5),C(e('porque'),'ding',.45),C(sw[5],'success',.5),...cuesCTA(g,{tapS,tapC}),...cuesMarca(sw[7],h,'diferencia')];
  return apa7Storyboard(tl,{
    output:SALIDA,escenas:[apertura,intro,solo,narrativa,recuerda,cierre,cta].map((dibujar,i)=>({desde:sw[i],hasta:sw[i+1],dibujar,pasa:i<6?'camara':undefined,salida:.4})),
    cabeceras:[{n:1,etiqueta:'PARTE',color:A.oro,titulo:'SOLO EN EL *TEXTO*',tIn:sw[2]+.1,tFijo:sw[2]+.65,tOut:sw[3]-.1},
      {n:2,etiqueta:'EJEMPLO',color:A.azul,titulo:'CITA *NARRATIVA*',tIn:sw[3]+.1,tFijo:sw[3]+.65,tOut:sw[4]-.1},
      {n:3,etiqueta:'RECUERDA',color:A.rojo,titulo:'NO VA EN *REFERENCIAS*',tIn:sw[4]+.1,tFijo:sw[4]+.65,tOut:sw[5]-.1}],
    marca:{tIn:sw[7]+.02,tLogo:h('grupo')-.05,lemaPals:lema(porId.s8_marca,1),tWa:h('diferencia')+.2,tWeb:h('diferencia')+.55,y0:300,y1:1290},
    barraAlpha:t=>1-sstep((t-sw[7])/.3), buho,director,
    mundo:viajeTesis([[sw[2]-.1,2.6,.85],[sw[3]-.1,1.8,.65],[sw[4]-.1,1.8,.65],[sw[5]-.1,-2,.7]],{desde:sw[2],hasta:sw[7]}),
    camara:camaraSerie({punches:[[a('no'),.05,.5],[c('unicamente'),.04,.5],[e('referencias'),.04,.5]],respira:[[sw[2],sw[6]]],deriva:[sw[2],sw[7]]}),
    subs:{excluir:['s8_marca'],claves:{s1_gancho:['un libro!'],s3_soloTexto:['únicamente dentro del texto.'],s5_recuerda:['lista de referencias']}},
    subsAlpha:t=>1-ventana(t,sw[5]+.05,sw[6]+.12,.12,.1),
    encima:(ctx,t)=>{confeti(ctx,t,f('detalle'),{n:70,d:2.5,semilla:29});confeti(ctx,t,h('grupo'),{n:70,d:3,semilla:42});},cues,
    T:{gancho:0,alto:a('no'),drop:a('tesis'),intro:sw[1],e1:sw[2],e2:sw[3],e3:sw[4],cierre:sw[5],cta:sw[6],marca:sw[7],fin:h('diferencia')+.6,confeti:f('detalle'),logo:h('grupo'),tono:2,lead:8}
  });
}
