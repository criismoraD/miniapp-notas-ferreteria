// Objetos de la historia: polígonos proyectados en perspectiva real, sin imágenes prerenderizadas.
// Las rotaciones, posición y escala varían en cada fotograma; painter's algorithm para ordenar las caras.
import { clamp } from '../../core.mjs';

function rot([x,y,z],ax,ay,az){
 let c=Math.cos(ax),s=Math.sin(ax); [y,z]=[y*c-z*s,y*s+z*c];
 c=Math.cos(ay);s=Math.sin(ay); [x,z]=[x*c+z*s,-x*s+z*c];
 c=Math.cos(az);s=Math.sin(az); [x,y]=[x*c-y*s,x*s+y*c];
 return [x,y,z];
}
function render(ctx,faces,{x,y,scale=1,rx=0,ry=0,rz=0,alpha=1}){
 if(alpha<=0)return;
 const dist=900, transformed=faces.map(face=>{
  const v=face.p.map(q=>rot(q,rx,ry,rz));
  return {...face,v,depth:v.reduce((a,p)=>a+p[2],0)/v.length};
 }).sort((a,b)=>a.depth-b.depth);
 ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(x,y);ctx.scale(scale,scale);
 for(const f of transformed){ctx.beginPath();f.v.forEach(([px,py,pz],i)=>{const k=dist/(dist-pz);i?ctx.lineTo(px*k,py*k):ctx.moveTo(px*k,py*k);});ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle=f.stroke||'rgba(4,30,54,.35)';ctx.lineWidth=f.lw||2.3;ctx.lineJoin='round';ctx.stroke();}
 ctx.restore();
}
const face=(p,c,stroke)=>({p,c,stroke});
function box(w,h,d,front,side,top,back){const x=w/2,y=h/2,z=d/2;return [
 face([[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z]],back||side),
 face([[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],side),
 face([[x,-y,-z],[x,y,-z],[x,y,z],[x,-y,z]],side),
 face([[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]],top),
 face([[-x,y,-z],[-x,y,z],[x,y,z],[x,y,-z]],side),
 face([[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],front)
 ];}
export function sobre3d(ctx,o){
 let f=box(300,205,36,'#E1C084','#9B6D32','#FFEBBD','#AA7C3E');
 // Las solapas forman un sobre físico: cara inferior y triángulo superior con costuras.
 f.push(face([[-150,102,19],[0,9,19],[150,102,19]],'#CBA46D','#9B7442'));
 f.push(face([[-150,-102,20],[150,-102,20],[0,10,20]],'#FFE6B0','#AC8B58'));
 f.push(face([[-18,-4,22],[0,-22,22],[18,-4,22],[0,14,22]],'#BA842E','#F7D878'));
 render(ctx,f,o);
}
export function libro3d(ctx,o){
 let f=[...box(210,290,75,'#15579C','#103462','#3479B6','#12335D')];
 // Franja dorada y páginas como superficies de la cubierta.
 f.push(face([[-105,-145,39],[-77,-145,39],[-77,145,39],[-105,145,39]],'#DBAD50','#F6DB97'));
 for(let i=0;i<3;i++)f.push(face([[-43,-34+i*30,40],[62,-34+i*30,40],[62,-27+i*30,40],[-43,-27+i*30,40]],'#9DC9E2'));
 render(ctx,f,o);
}
export function mensaje3d(ctx,o){
 let f=box(265,185,40,'#D9EDFC','#4D85AD','#F0FAFF','#5E94B9');
 // Pico del globo y líneas en relieve.
 f.push(face([[-65,92,22],[-78,140,22],[-20,92,22]],'#D9EDFC'));
 for(let i=0;i<3;i++)f.push(face([[-80,-45+i*42,22],[i===2?30:82,-45+i*42,22],[i===2?30:82,-36+i*42,22],[-80,-36+i*42,22]],'#4A80A5'));
 render(ctx,f,o);
}
export function hoja3d(ctx,o){
 let f=box(190,255,16,'#FAF5E8','#B7AD97','#FFFFFF','#C8C0AC');
 for(let i=0;i<5;i++)f.push(face([[-67,-62+i*29,9],[i===4?25:66,-62+i*29,9],[i===4?25:66,-56+i*29,9],[-67,-56+i*29,9]],'#7B9CB5'));
 render(ctx,f,o);
}

// Micrófono vintage modelado como malla: cuerpo de revolución con rejilla,
// horquilla en arco, pivotes, varilla y peana. Cada pieza comparte coordenadas 3D.
const MICRO = (()=>{
 const f=[], N=20;
 const punto=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
 function torno(profile, palette){
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){
   const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;
   const light=.55+.45*Math.max(0,Math.cos((a+b)/2-.85));
   const base=palette(j,light);let q=face([punto(profile[j][1],profile[j][0],a),punto(profile[j][1],profile[j][0],b),punto(profile[j+1][1],profile[j+1][0],b),punto(profile[j+1][1],profile[j+1][0],a)],base,'rgba(23,20,14,.2)');q.lw=.7;f.push(q);
  }
 }
 function metal(light){const r=Math.round(115+125*light),g=Math.round(79+103*light),b=Math.round(31+75*light);return `rgb(${r},${g},${b})`;}
 const profile=[[-185,5],[-180,36],[-169,65],[-153,82],[-140,90]];
 for(let y=-136;y<=20;y+=13){profile.push([y,91]);profile.push([y+4,91]);}
 profile.push([40,86],[53,76],[62,52],[65,12]);
 torno(profile,(j,l)=>j>=4&&j<profile.length-5&&j%2===1?'#283344':metal(l));
 // Corona y anillos inferiores de metal.
 torno([[52,85],[58,90],[67,86],[72,75]],(_,l)=>metal(l));
 // Arco de sujeción: un tubo facetado que rodea la cápsula, más profundo que la rejilla.
 const arc=[];for(let i=0;i<=18;i++){const a=Math.PI*i/18;arc.push([-125*Math.cos(a),-40+145*Math.sin(a)]);}
 for(let i=0;i<arc.length-1;i++){const [x1,y1]=arc[i],[x2,y2]=arc[i+1];const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),nx=-dy/len*10,ny=dx/len*10;f.push(face([[x1+nx,y1+ny,-18],[x2+nx,y2+ny,-18],[x2-nx,y2-ny,-18],[x1-nx,y1-ny,-18]],'#D6A74E'));}
 torno([[99,18],[170,18],[176,28]],(_,l)=>metal(l));
 torno([[170,35],[179,65],[190,105],[198,110],[206,105],[212,48]],(_,l)=>metal(l));
 // Pequeños pivotes laterales, en dos planos.
 for(const x of [-124,124]){f.push(face([[x-13,-51,0],[x+13,-51,0],[x+13,-25,0],[x-13,-25,0]],'#F1CA72'));}
 return f;
})();
export function microfono3d(ctx,o){render(ctx,MICRO,o);}
export function tabla3d(ctx,o){
 const f=box(330,230,25,'#F8F5E9','#7996AD','#FFFFFF','#A8C0D0');
 for(let i=0;i<5;i++)f.push(face([[-150,-70+i*36,14],[150,-70+i*36,14],[150,-65+i*36,14],[-150,-65+i*36,14]],'#557D9C'));
 for(let i=0;i<3;i++)f.push(face([[-70+i*95,-90,14],[-65+i*95,-90,14],[-65+i*95,90,14],[-70+i*95,90,14]],'#7297AE'));
 render(ctx,f,o);
}
export function cadena3d(ctx,o){
 const f=[], n=24, k=7;
 for(const cx of [-62,62])for(let i=0;i<n;i++)for(let j=0;j<k;j++){
  const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,c=j*2*Math.PI/k,d=(j+1)*2*Math.PI/k;
  const point=(theta,phi)=>[cx+(77+16*Math.cos(phi))*Math.cos(theta),(.66*77+16*Math.cos(phi))*Math.sin(theta),16*Math.sin(phi)+(cx>0?5:-5)];
  const bright=.5+.5*Math.max(0,Math.sin(c+.6));f.push(face([point(a,c),point(b,c),point(b,d),point(a,d)],`rgb(${Math.round(150+90*bright)},${Math.round(104+93*bright)},${Math.round(38+88*bright)})`,'rgba(60,40,5,.2)'));
 }
 render(ctx,f,o);
}
