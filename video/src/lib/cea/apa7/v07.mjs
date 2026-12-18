// APA 7 · Video 7. Una entrevista se transforma en una cita, no en una referencia.
// La voz, las marcas y los ejemplos se mantienen en tools/explica/cea-apa7-07.json.
import { loadImage } from '@napi-rs/canvas';
import { sobre3d, libro3d, mensaje3d, hoja3d, microfono3d } from './objetos07.mjs';
import path from 'node:path';
import { VIDEO } from '../../assets.mjs';
import { clamp, lerp } from '../../core.mjs';
import { A, texto, rr, sombra, sinSombra, eo, sstep, ventana } from './base.mjs';
import { confeti, onda } from './fondo.mjs';
import { directorBuho } from './viaje.mjs';
import { apa7Storyboard } from './plantilla.mjs';
import { tiempos, EST, camaraSerie, llamadaFinal, toquesCTA, clavesCTA, cuesCTA, lema, cuesMarca, cue as C } from './serie.mjs';

const ESTUDIO = await loadImage(path.join(VIDEO, 'assets/cea/apa7_07_estudio.png'));
export const SALIDA = 'group-cea_apa7-07_comunicacion-personal_47s_9x16.mp4';
const GOLD='#F4CB71', INK='#102846', PAPER='#FFFDF8', BLUE='#174E85', GREEN='#16885C';

function rect(ctx,x,y,w,h,fill,r=20){rr(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();}
function txt(ctx,s,x,y,size=42,color=PAPER,f='M800',align='center',maxW=960){texto(ctx,s,x,y,{size,color,f,align,maxW});}
function grow(t,t0,d=.5){return eo(clamp((t-t0)/d));}
function inAt(ctx,t,t0,fn,{x=0,y=45,scale=.92,d=.5}={}){const k=grow(t,t0,d);if(k<=0)return;ctx.save();ctx.globalAlpha*=k;ctx.translate(x*(1-k),y*(1-k));ctx.translate(540,670);ctx.scale(scale+(1-scale)*k,scale+(1-scale)*k);ctx.translate(-540,-670);fn(k);ctx.restore();}
function sheet(ctx,x,y,w,h,{color=PAPER,rotate=0}={}){ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(rotate);sombra(ctx,'rgba(0,5,19,.65)',34,18);rect(ctx,-w/2,-h/2,w,h,color,20);sinSombra(ctx);ctx.strokeStyle='rgba(232,195,113,.9)';ctx.lineWidth=3;ctx.stroke();ctx.restore();}
function tag(ctx,s,x,y,w,color=BLUE){rect(ctx,x-w/2,y-23,w,46,color,23);txt(ctx,s,x,y,23,PAPER,'M900','center',w-20);}
function lines(ctx,x,y,width,n=4,gap=36){ctx.strokeStyle='#C4D0DD';ctx.lineWidth=7;ctx.lineCap='round';for(let j=0;j<n;j++){ctx.beginPath();ctx.moveTo(x,y+j*gap);ctx.lineTo(x+width*(j===n-1?.68:1),y+j*gap);ctx.stroke();}}
function arrow(ctx,x1,y1,x2,y2,k,color=GOLD){ctx.save();ctx.lineWidth=7;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';ctx.setLineDash([12,11]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(lerp(x1,x2,k),lerp(y1,y2,k));ctx.stroke();ctx.setLineDash([]);if(k>.95){ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-17,y2-27);ctx.lineTo(x2+17,y2-27);ctx.closePath();ctx.fill();}ctx.restore();}
function icon(ctx,type,x,y,size=80,color=BLUE){ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.strokeStyle=color;ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';if(type==='mic'){rr(ctx,-22,-45,44,62,20);ctx.stroke();ctx.beginPath();ctx.arc(0,-12,37,0,Math.PI);ctx.moveTo(0,25);ctx.lineTo(0,47);ctx.moveTo(-23,47);ctx.lineTo(23,47);ctx.stroke();}if(type==='mail'){rr(ctx,-46,-31,92,62,9);ctx.stroke();ctx.beginPath();ctx.moveTo(-42,-25);ctx.lineTo(0,5);ctx.lineTo(42,-25);ctx.stroke();}if(type==='chat'){rr(ctx,-45,-35,90,63,15);ctx.stroke();ctx.beginPath();ctx.moveTo(-20,28);ctx.lineTo(-25,48);ctx.lineTo(2,28);ctx.stroke();}if(type==='lock'){rr(ctx,-36,-3,72,54,9);ctx.stroke();ctx.beginPath();ctx.arc(0,-5,24,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(0,20,4,0,7);ctx.fillStyle=color;ctx.fill();}ctx.restore();}
function escenario(ctx,t,cam){ctx.save();const z=1.04+0.012*Math.sin(t*.23);ctx.translate(540+cam.sx*.3,960+cam.sy*.3);ctx.scale(z,z);ctx.drawImage(ESTUDIO,-540,-960,1080,1920);ctx.restore();ctx.fillStyle='rgba(0,13,33,.42)';ctx.fillRect(0,0,1080,1920);ctx.save();for(let i=0;i<17;i++){const z=.3+(i%4)*.22,x=((i*179+Math.sin(t*.35+i)*35+cam.sx*z)%1120),y=(i*239-t*(12+z*20)+19200)%1700;ctx.globalAlpha=.10+z*.12;ctx.fillStyle='#F6D387';ctx.beginPath();ctx.arc(x,y,1.5+z*3,0,7);ctx.fill();}ctx.restore();const g=ctx.createLinearGradient(0,900,0,1760);g.addColorStop(0,'rgba(0,12,31,0)');g.addColorStop(.8,'rgba(0,12,31,.65)');ctx.fillStyle=g;ctx.fillRect(0,900,1080,1020);}
function waveform(ctx,t,x,y,w){ctx.save();ctx.strokeStyle=GOLD;ctx.lineCap='round';ctx.lineWidth=7;for(let i=0;i<25;i++){let h=8+36*(.25+.75*Math.abs(Math.sin(i*.8+t*4)))*(1-Math.abs(i-12)/15);ctx.beginPath();ctx.moveTo(x+i*w/24,y-h);ctx.lineTo(x+i*w/24,y+h);ctx.stroke();}ctx.restore();}

export function buildStoryboard(tl){
 const {porId,mk,sw}=tiempos(tl,{s3_soloTexto:.25,s4_narrativa:.25});
 const a=mk('s1_gancho'), b=mk('s2_intro'), c=mk('s3_soloTexto'), d=mk('s4_narrativa'), e=mk('s5_recuerda'), f=mk('s6_cierre'), g=mk('s7_cta'), h=mk('s8_marca');
 const {tapS,tapC}=toquesCTA(g);
 function hook(ctx,t){
  // Intro de impacto: la cámara entra a una cabina de grabación y el micrófono
  // 3D gira en primer plano. Sale para dar paso a la entrevista y el libro.
  const appear=grow(t,0,.5), switcher=grow(t,2.35,.8), shot=grow(t,2.55,.75), alert=grow(t,a('no')-.12,.25);
  ctx.save();ctx.globalAlpha=.12+.08*Math.max(0,Math.sin(t*9));ctx.fillStyle='#F04031';ctx.beginPath();ctx.moveTo(540,445);ctx.lineTo(-100,180);ctx.lineTo(-100,900);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(540,445);ctx.lineTo(1180,180);ctx.lineTo(1180,900);ctx.closePath();ctx.fill();ctx.restore();
  // Anillos y rayos de luz ocupan distintas profundidades; rotan detrás del micrófono.
  const halo=1-switcher;ctx.save();ctx.globalAlpha=.75*halo;ctx.translate(540,755);ctx.rotate(t*.6);ctx.strokeStyle='rgba(242,201,106,.45)';ctx.lineWidth=5;ctx.setLineDash([14,20]);ctx.beginPath();ctx.ellipse(0,0,260,270,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='rgba(255,232,163,.22)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,355,365,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.cos(a)*280,Math.sin(a)*285);ctx.lineTo(Math.cos(a)*320,Math.sin(a)*330);ctx.stroke();}ctx.restore();
  inAt(ctx,t,.02,()=>{tag(ctx,'AVISO PARA TESISTAS',540,310,510,'#AF2730');const pulse=1+.035*Math.sin(t*6);ctx.save();ctx.translate(540,405);ctx.scale(pulse,pulse);txt(ctx,'¡ATENCIÓN!',0,0,112,GOLD,'M900','center',930);ctx.restore();txt(ctx,'¿HICISTE UNA ENTREVISTA?',540,490,42,PAPER);},{scale:.55,d:.32});
  // Entra desde el fondo, gira y se aparta: cápsula, rejilla, soporte y peana son mallas 3D.
  const arrival=grow(t,.02,.8), depart=grow(t,2.25,.9);
  if(depart<1){microfono3d(ctx,{x:lerp(540,-190,depart),y:lerp(810,910,depart),scale:lerp(.28,1.5,arrival)*(1-.2*depart),rx:-.24+.12*Math.sin(t*2),ry:lerp(-1.9,.5,arrival)+t*.8,rz:lerp(-.42,.06,arrival)-depart*.5,alpha:1-depart});}
  if(halo>0){ctx.save();ctx.globalAlpha=halo*.75;waveform(ctx,t,195,1015,690);ctx.restore();}
  const enter=grow(t,2.1,.65);if(enter>0){sobre3d(ctx,{x:lerp(1120,315,shot),y:755+11*Math.sin(t*3),scale:1.05*enter,rx:-.28+.25*Math.sin(t*2.2),ry:(1-enter)*3.3+.45+Math.sin(t*2)*.45,rz:-.13,alpha:enter});libro3d(ctx,{x:lerp(1270,770,shot),y:755+10*Math.sin(t*2),scale:1.15*shot,rx:-.3,ry:lerp(1.9,-.5,shot)+.3*Math.sin(t*2),rz:.1});}
  inAt(ctx,t,3.05,()=>{tag(ctx,'ENTREVISTA',295,1000,260,BLUE);tag(ctx,'LIBRO',780,1000,235,BLUE);},{y:70});
  if(alert>0){ctx.save();ctx.translate(770,755);ctx.rotate(-.14);ctx.globalAlpha=alert;ctx.strokeStyle='#F44543';ctx.lineWidth=28;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-135,-145);ctx.lineTo(135,145);ctx.moveTo(135,-145);ctx.lineTo(-135,145);ctx.stroke();ctx.restore();onda(ctx,770,755,t,a('no'),{r0:80,r1:480,achata:.8,color:'239,63,54',ancho:12});inAt(ctx,t,a('no')-.1,()=>{ctx.save();ctx.translate(540,1100);ctx.rotate(-.04);rect(ctx,-405,-51,810,102,'#B72B39',16);txt(ctx,'¡NO LA CITES COMO LIBRO!',0,0,43);ctx.restore();},{scale:1.4,d:.25});}
 }
 function intro(ctx,t){
  const entry=grow(t,sw[1]+.05,.55), travel=grow(t,b('comunicacion')-.25,1.2);
  // Cabecera de serie propia: los títulos llegan en capas, brilla el sello y el marco se dibuja.
  const introT=t-sw[1], ring=grow(t,sw[1]+.12,.65);
  ctx.save();ctx.translate(540,480);ctx.globalAlpha=.26*ring;ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.setLineDash([10,22]);ctx.rotate(introT*.23);ctx.beginPath();ctx.ellipse(0,0,450,210,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  inAt(ctx,t,sw[1]+.05,()=>tag(ctx,'EL BÚHO TE EXPLICA',540,310,420,'#A97828'),{y:-90});
  inAt(ctx,t,sw[1]+.18,()=>txt(ctx,'COMUNICACIÓN',540,400,69,PAPER),{x:-180,scale:.8,d:.48});
  inAt(ctx,t,sw[1]+.36,()=>txt(ctx,'PERSONAL',540,485,88,GOLD),{x:180,scale:.7,d:.5});
  inAt(ctx,t,sw[1]+.58,()=>{rect(ctx,417,540,246,6,GOLD,3);tag(ctx,'NORMA APA 7',540,580,260,'#A97828');},{y:40});
  // Sobre en perspectiva: de primer plano a una página; una ruta punteada muestra la dirección.
  inAt(ctx,t,sw[1]+.25,()=>{sheet(ctx,590,650,330,390,{rotate:.04});tag(ctx,'TU TEXTO',755,694,220,BLUE);lines(ctx,655,750,205,4,44);},{x:180});
  if(entry>0){sobre3d(ctx,{x:lerp(180,755,travel),y:lerp(805,880,travel)+Math.sin(t*3)*12,scale:lerp(1.25,.42,travel)*entry,rx:-.35+travel*.5,ry:.8+travel*3.8+Math.sin(t*2)*.3,rz:-.12+travel*.25});}
  arrow(ctx,300,955,650,955,grow(t,b('comunicacion')-.25,.9),GOLD);
  inAt(ctx,t,b('personal')-.2,()=>{rect(ctx,145,1055,790,74,'#123C62',20);txt(ctx,'SI EL LECTOR NO PUEDE RECUPERARLA',540,1092,29,PAPER,'M900');},{y:60});
 }
 function ejemplo(ctx,t){
  inAt(ctx,t,sw[2],()=>{tag(ctx,'EJEMPLOS NO RECUPERABLES',540,335,550,'#A97828');txt(ctx,'¿QUÉ TIENEN EN COMÚN?',540,410,48,PAPER);});
  const ts=[c('entrevistas')-.15,c('correos')-.15,c('conversaciones')-.15], names=['ENTREVISTA','CORREO PRIVADO','CONVERSACIÓN'];
  const pre=grow(t,sw[2],.5)*(1-grow(t,c('entrevistas')-.7,.55));
  if(pre>0){const time=t-sw[2];sobre3d(ctx,{x:540+135*Math.sin(time*1.5),y:690+25*Math.sin(time*2.5),scale:1.25*pre,rx:-.35+.18*Math.sin(time*3),ry:time*2.1,rz:-.15,alpha:pre});hoja3d(ctx,{x:300,y:770,scale:.65*pre,rx:-.3,ry:-.6+time*.8,rz:-.2,alpha:pre});mensaje3d(ctx,{x:800,y:700,scale:.6*pre,rx:.2,ry:.8-time*.8,rz:.16,alpha:pre});}
  // Tres objetos entran desde el fondo girando, flotan, y luego se reúnen para convertirse en una cita.
  ts.forEach((start,i)=>{const u=grow(t,start,.65); if(!u)return;let merge=grow(t,c('unicamente')-.6,.85), x=lerp(230+i*310,540,merge),y=lerp(690,900,merge)+Math.sin(t*3+i)*10,scale=lerp(.68,.22,merge)*u,ry=(1-u)*4.5+Math.sin(t*2+i)*.55,rz=(i-1)*.13;
   if(i===0)hoja3d(ctx,{x,y,scale:scale*1.1,rx:-.15,ry,rz});if(i===1)sobre3d(ctx,{x,y,scale,rx:-.15,ry,rz});if(i===2)mensaje3d(ctx,{x,y,scale,rx:-.15,ry,rz});
   ctx.save();ctx.globalAlpha*=1-merge;tag(ctx,names[i],230+i*310,850,270,BLUE);ctx.restore();
  });
  let merge=grow(t,c('unicamente')-.6,.8);if(merge>0){[230,540,850].forEach(x=>arrow(ctx,x,900,540,950,merge));}
  inAt(ctx,t,c('unicamente')-.18,()=>{sheet(ctx,82,915,916,215);tag(ctx,'CITA ENTRE PARÉNTESIS',540,951,475,GREEN);txt(ctx,'(A. López, comunicación personal,',540,1017,42,INK,'T400');txt(ctx,'15 de marzo de 2026).',540,1070,43,INK,'T400');},{y:100,d:.4});
 }
 function narrativa(ctx,t){
  inAt(ctx,t,sw[3],()=>{tag(ctx,'OTRA FORMA DE CITAR',540,350,425,'#A97828');txt(ctx,'CITA NARRATIVA',540,425,62,PAPER);});
  inAt(ctx,t,sw[3]+.12,()=>{sheet(ctx,92,490,896,545);tag(ctx,'DENTRO DEL TEXTO',540,550,380,BLUE);lines(ctx,170,670,735,5,66);},{x:-120});
  if(t<d('lopez')+.2){let fly=grow(t,sw[3]+.1,1.8);sobre3d(ctx,{x:lerp(150,760,fly),y:lerp(1080,600,fly),scale:lerp(.65,.25,fly),rx:-.15,ry:t*2,rz:-.2,alpha:1-grow(t,d('lopez')-.3,.45)});}
  const phrase=(time,s,y,size=47,font='T400')=>inAt(ctx,t,time,()=>{rect(ctx,148,y-27,785,57,PAPER,2);txt(ctx,s,540,y,size,INK,font,'center',760);},{y:12,scale:1,d:.28});
  phrase(d('lopez')-.15,'A. López',658,60,'T700');phrase(d('comunicacion')-.1,'(comunicación personal,',735,47);phrase(d('quince')-.1,'15 de marzo de 2026)',805,47);phrase(d('explico')-.1,'explicó que…',880,49);
  if(t>=d('lopez')){let y=t<d('comunicacion')?658:t<d('quince')?735:t<d('explico')?805:880;let start=y===658?d('lopez'):y===735?d('comunicacion'):y===805?d('quince'):d('explico');let k=grow(t,start,.5);ctx.strokeStyle='#C18C2B';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(300,y+35);ctx.lineTo(lerp(300,780,k),y+35);ctx.stroke();}
 }
 function referencias(ctx,t){
  inAt(ctx,t,sw[4],()=>{tag(ctx,'REGLA IMPORTANTE',540,350,390,'#A97828');txt(ctx,'¿VA EN REFERENCIAS?',540,430,60,PAPER);});
  inAt(ctx,t,sw[4]+.12,()=>{sheet(ctx,130,505,820,520);tag(ctx,'REFERENCIAS',540,570,320,BLUE);lines(ctx,210,645,660,5,55);txt(ctx,'Entrevista personal',540,830,44,INK,'T400');},{x:120});
  inAt(ctx,t,e('no')-.05,()=>{let k=grow(t,e('no')-.05,.45);ctx.strokeStyle='#C12B38';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(185,830);ctx.lineTo(lerp(185,895,k),830);ctx.stroke();tag(ctx,'NO SE INCLUYE',540,950,400,'#B52D3C');},{scale:.9});
  const out=grow(t,e('no')-.1,1.1), fade=1-grow(t,e('porque')+.4,.5);if(out>0&&fade>0){sobre3d(ctx,{x:lerp(660,950,out),y:lerp(640,370,out),scale:lerp(.38,.64,out),rx:-.25,ry:out*4,rz:out*.35,alpha:fade});}
  inAt(ctx,t,e('porque')-.1,()=>{rect(ctx,190,1055,700,92,'#10365C',20);icon(ctx,'lock',265,1100,53,GOLD);txt(ctx,'EL LECTOR NO PUEDE RECUPERARLA',590,1100,29,PAPER,'M900','center',570);},{y:45});
 }
 function resumen(ctx,t){
  inAt(ctx,t,sw[5]+.05,()=>{tag(ctx,'RECUERDA',540,360,280,'#A97828');txt(ctx,'UNA IDEA, DOS DESTINOS',540,440,48,PAPER);});
  const sweep=grow(t,sw[5]+.1,.6)*(1-grow(t,sw[5]+1.1,.5));if(sweep>0){sobre3d(ctx,{x:lerp(400,250,grow(t,sw[5]+.1,1.2)),y:620,scale:.9,ry:t*2,rx:.2,alpha:sweep});hoja3d(ctx,{x:lerp(680,840,grow(t,sw[5]+.1,1.2)),y:680,scale:.85,ry:-t*2,rx:-.2,alpha:sweep});}
  inAt(ctx,t,sw[5]+.2,()=>{sheet(ctx,85,515,420,395);sheet(ctx,575,515,420,395);icon(ctx,'chat',295,630,100,BLUE);icon(ctx,'lock',785,630,100,BLUE);txt(ctx,'EN EL TEXTO',295,735,37,INK);txt(ctx,'REFERENCIAS',785,735,35,INK);tag(ctx,'SÍ',295,828,170,GREEN);tag(ctx,'NO',785,828,170,'#B52D3C');},{y:90});
 }
 function cta(ctx,t){llamadaFinal(ctx,t,{tSig:g('siguenos'),tCom:g('comparte'),tTes:g('tesis'),tApa:g('apa'),tapS,tapC});}
 const director=directorBuho([[0,{x:540,y:1970,w:660,capa:'frente',piso:1},0],[.7,{...EST.ESQ},.55,{arco:-90}], [sw[1],{x:800,y:1860,w:410},.55,{arco:-90}], [sw[2],{...EST.BI},.55,{arco:-100}], [sw[3],{...EST.PRI},.55,{arco:-80}], [sw[4],{...EST.BI},.5,{arco:-80}], [sw[5],{x:540,y:1900,w:500},.5,{arco:-80}],...clavesCTA({tapS,tapC,tPara:g('para'),tMarca:sw[7]})],{saltos:[[a('no'),55,.3],[c('unicamente'),45,.3],[e('referencias'),45,.3]],niega:[[a('no'),a('libro')+.2],[e('no'),e('referencias')+.2]]});
 const buho={glow:.85,claves:[[0,'curioso'],[a('no'),'serio'],[sw[1],'feliz'],[sw[2],'pensativo'],[c('unicamente'),'idea'],[sw[3],'confiado'],[sw[4],'serio'],[sw[5],'emocionado'],[sw[6],'guino'],[sw[7],'birrete']]};
 const cues=[C(.02,'mic_on',.48),C(.09,'boom',.32),C(2.15,'swoosh_up',.28),C(a('tesis'),'swipe',.3),C(a('no'),'error',.45),C(sw[1],'whoosh',.35),C(sw[2],'paper',.4),...['entrevistas','correos','conversaciones','unicamente'].map(x=>C(c(x),'pop',.32)),C(sw[3],'paper',.4),C(d('lopez'),'typing',.28),C(sw[4],'whoosh',.35),C(e('no'),'error',.35),C(sw[5],'success',.4),...cuesCTA(g,{tapS,tapC}),...cuesMarca(sw[7],h,'diferencia')];
 return apa7Storyboard(tl,{output:SALIDA,escenas:[hook,intro,ejemplo,narrativa,referencias,resumen,cta].map((dibujar,i)=>({desde:sw[i],hasta:sw[i+1],dibujar,pasa:'camara',salida:.22})),
  mundo:escenario,buho,director,marca:{tIn:sw[7]+.02,tLogo:h('grupo')-.05,lemaPals:lema(porId.s8_marca,1),tWa:h('diferencia')+.2,tWeb:h('diferencia')+.55,y0:300,y1:1290},barraAlpha:t=>1-sstep((t-sw[7])/.3),
  camara:camaraSerie({punches:[[.12,.08,.45],[a('especialista'),.04,.45],[a('no'),.09,.45],[sw[1],.055,.5],[c('entrevistas'),.035,.4],[c('correos'),.035,.4],[c('conversaciones'),.035,.4],[c('unicamente'),.06,.4],[e('no'),.06,.4]],respira:[[0,sw[6]]],deriva:[0,sw[7]]}),
  subs:{excluir:['s8_marca'],claves:{s1_gancho:['un libro!'],s3_soloTexto:['únicamente dentro del texto.'],s5_recuerda:['lista de referencias']}},subsAlpha:t=>1-ventana(t,sw[5]+.05,sw[6]+.12,.12,.1),
  encima:(ctx,t)=>{confeti(ctx,t,f('detalle'),{n:55,d:2.4,semilla:29});confeti(ctx,t,h('grupo'),{n:65,d:3,semilla:42});},cues,
  T:{gancho:0,alto:a('no'),drop:a('tesis'),intro:sw[1],e1:sw[2],e2:sw[3],e3:sw[4],cierre:sw[5],cta:sw[6],marca:sw[7],fin:h('diferencia')+.6,confeti:f('detalle'),logo:h('grupo'),tono:2,lead:8}});
}
