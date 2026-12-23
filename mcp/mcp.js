/* Tekent de koppelingen tussen AI-apps en diensten, zonder MCP (elk met elk) en met MCP (elk één keer). */
(function(){
'use strict';
const $=i=>document.getElementById(i),D=['Gmail','Slack','Database','Agenda','Bestanden'],svg=$('net');
// m: met MCP (1) of zonder (0), a: aantal AI-apps, d: aantal diensten
const s={m:1,a:3,d:3};
const {pad,vak,rond,lijn,halte,LIJN}=window.Teken;
const KLEUR=[LIJN.mail,LIJN.slack,LIJN.data,LIJN.agenda,LIJN.bestanden];
/* een laptop, midden op (x,y) */
const app=(x,y)=>vak(x-44,y-38,88,58,'#17473a',2.6,7)+vak(x-37,y-31,74,44,'#e9fff5',0,3)+rond(x-22,y-18,5,'#ffd84a',0)+pad(`M${x-10} ${y-18}h34M${x-26} ${y-5}h50M${x-26} ${y+5}h32`,'none',4,'#7fcdb0')+pad(`M${x-44} ${y+20}h88l10 12h-108Z`,'#c9d8d2',2.6);
/* de diensten: envelop, twee tekstballonnen, trommel, kalender, map */
const DING=[
 (x,y)=>vak(x-44,y-30,88,60,'#ffffff',2.6,6)+pad(`M${x-42} ${y+28}l34 -30M${x+42} ${y+28}l-34 -30`,'none',2)+pad(`M${x-43} ${y-28}L${x} ${y+10}L${x+43} ${y-28}Z`,'#ff7a66',2.6),
 (x,y)=>pad(`M${x-44} ${y-32}h60v36h-38l-12 12v-12h-10Z`,'#8a4fe0',2.6)+pad(`M${x-16} ${y-10}h60v36h-8v12l-12 -12h-40Z`,'#ffffff',2.6)+pad(`M${x-6} ${y+3}h40M${x-6} ${y+13}h26`,'none',4,'#c3a5f5'),
 (x,y)=>pad(`M${x-34} ${y-26}v54a34 11 0 0 0 68 0v-54`,'#4b9bf0',2.6)+pad(`M${x+12} ${y+38}v-53a34 11 0 0 0 21 -9v53a34 11 0 0 1 -21 9Z`,'#1c62b8',0)+pad(`M${x-34} ${y-8}a34 11 0 0 0 68 0M${x-34} ${y+10}a34 11 0 0 0 68 0`,'none',2.6,'#ffffff')+pad(`M${x-34} ${y-26}v54a34 11 0 0 0 68 0v-54`,'none',2.6)+`<ellipse cx="${x}" cy="${y-26}" rx="34" ry="11" fill="#b7dbff" stroke="#04261a" stroke-width="2.6"/>`,
 (x,y)=>vak(x-36,y-30,72,66,'#ffffff',2.6,6)+pad(`M${x-36} ${y-13}v-11q0 -6 6 -6h60q6 0 6 6v11Z`,'#f28a00',2.6)+pad(`M${x-20} ${y-38}v14M${x+20} ${y-38}v14`,'none',5)+[0,1,2].map(r=>[0,1,2,3].map(k=>vak(x-28+k*15,y-6+r*13,10,8,r==1&&k==2?'#e5432f':'#ffe0b0',0,2)).join('')).join(''),
 (x,y)=>pad(`M${x-42} ${y+32}v-62h28l8 10h44v52Z`,'#c21f70',2.6)+vak(x-30,y-18,58,36,'#ffffff',2)+pad(`M${x-48} ${y-4}h88l-6 36h-76Z`,'#f66fae',2.6)];
/* zonder standaard heeft elke koppeling zijn eigen vorm stekker */
const VORM=[(x,y)=>rond(x,y,8.5),(x,y)=>vak(x-8,y-8,16,16),(x,y)=>pad(`M${x-9} ${y+7}L${x} ${y-9}L${x+9} ${y+7}Z`,'#ffffff'),(x,y)=>pad(`M${x} ${y-10}l10 10l-10 10l-10 -10Z`,'#ffffff'),(x,y)=>vak(x-11,y-6,22,12,'#ffffff',2.4,6)];
function draw(){
 const smal=svg.clientWidth<640,W=smal?700:1180,H=smal?700:600,{m,a,d}=s,maat=Math.max(18,15/((svg.clientWidth||W)/W));
 const y=(i,n)=>H*(i+.5)/n-maat*.6,ax=smal?76:120,dx=W-ax,L=ax+58,R=dx-58,C=W/2;
 /* metrolijn: recht, onder 45 graden schuin, weer recht */
 const spoor=(x1,y1,x2,y2)=>{const h=y2-y1,b=x2-x1,s=Math.min(Math.abs(h),b-60),m=(x1+x2)/2;return`M${x1} ${y1}H${m-s/2}L${m+s/2} ${y2}H${x2}`};
 const naam=(x,yy,t)=>`<text x="${x}" y="${yy+36+maat}" text-anchor="middle" style="font-size:${maat}px;font-weight:600">${t}</text>`;
 let o='';
 if(!m){const y1=(i,j)=>y(i,a)+(j-(d-1)/2)*14,y2=(i,j)=>y(j,d)+(i-(a-1)/2)*14;
  for(let j=0;j<d;j++)for(let i=0;i<a;i++)o+=lijn(spoor(L+8,y1(i,j),R-8,y2(i,j)),KLEUR[j],smal?5:6);
  for(let i=0;i<a;i++)for(let j=0;j<d;j++)o+=VORM[(i*2+j)%5](L+10+(j%2)*17,y1(i,j))+VORM[(i*2+j)%5](R-10-(i%2)*17,y2(i,j))}
 else{
  const bw=smal?62:96,st=46,py=(i,n)=>H/2+22+(i-(n-1)/2)*st,hoog=300,top=H/2-hoog/2-4;
  for(let i=0;i<a;i++)o+=lijn(spoor(L,y(i,a),C-bw,py(i,a)),LIJN.mcp,12);
  for(let j=0;j<d;j++)o+=lijn(spoor(C+bw,py(j,d),R,y(j,d)),KLEUR[j],12);
  // het overstapstation: één perron waar alle lijnen op dezelfde halte uitkomen
  o+=vak(C-bw+7,top+8,2*bw,hoog,'#04261a',0,26)+vak(C-bw,top,2*bw,hoog,'#ffffff',4.5,26)+pad(`M${C-bw} ${top+58}v-32q0 -26 26 -26h${2*bw-52}q26 0 26 26v32Z`,LIJN.mcp,4.5)+`<text x="${C}" y="${top+42}" text-anchor="middle" style="font:800 ${smal?32:36}px var(--titel);fill:#fff">MCP</text>`;
  for(let i=0;i<a;i++)o+=pad(`M${C-bw+2} ${py(i,a)}H${C}`,'none',12,LIJN.mcp);
  for(let j=0;j<d;j++)o+=pad(`M${C} ${py(j,d)}H${C+bw-2}`,'none',12,KLEUR[j]);
  const n=Math.max(a,d);o+=vak(C-13,py(0,n)-15,26,(n-1)*st+30,'#ffffff',5,13);
  for(let i=0;i<a;i++)o+=halte(C-bw,py(i,a));for(let j=0;j<d;j++)o+=halte(C+bw,py(j,d));
  for(let i=0;i<a;i++)o+=halte(L+8,y(i,a));for(let j=0;j<d;j++)o+=halte(R-8,y(j,d));
 }
 for(let i=0;i<a;i++)o+=app(ax,y(i,a))+naam(ax,y(i,a),'AI-app '+'ABCDE'[i]);
 for(let j=0;j<d;j++)o+=DING[j](dx,y(j,d))+naam(dx,y(j,d)+4,D[j]);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=o;
 $('zonder').ariaPressed=String(!m);$('met').ariaPressed=String(!!m);
 $('a-t').textContent=a+' AI-apps';$('d-t').textContent=d+' diensten';
 $('n').textContent=m?a+d:a*d;
 $('som').textContent=m?`aansluitingen op de standaard (${a} + ${d})`:`koppelingen op maat (${a} × ${d})`;
 for(const k of['a','d']){$(k+'-min').disabled=s[k]<=2;$(k+'-plus').disabled=s[k]>=5}
}
const on=(i,f)=>$(i).addEventListener('click',()=>{f();draw()});
on('zonder',()=>s.m=0);on('met',()=>s.m=1);
for(const k of['a','d']){on(k+'-min',()=>s[k]--);on(k+'-plus',()=>s[k]++)}
draw();
addEventListener('resize',draw);
})();
