/* Tekent de koppelingen tussen AI-apps en diensten, zonder MCP (elk met elk) en met MCP (elk één keer). */
(function(){
'use strict';
const $=i=>document.getElementById(i),D=['Gmail','Slack','Database','Agenda','Bestanden'],svg=$('net');
// m: met MCP (1) of zonder (0), a: aantal AI-apps, d: aantal diensten
const s={m:1,a:3,d:3};
const P='var(--papier)',{pad,vak,rond}=window.Plaat;
/* een laptop, midden op (x,y) */
const app=(x,y)=>vak(x-44,y-38,88,58,P,1.6,4)+vak(x-37,y-31,74,44,'url(#ets-licht)',1)+pad(`M${x-26} ${y-20}h34M${x-26} ${y-11}h48M${x-26} ${y-2}h22`,'none',2)+pad(`M${x-44} ${y+20}h88l10 12h-108Z`,'url(#ets-half)',1.5)+vak(x-12,y+23,24,4,P,.8);
/* de diensten: envelop, twee tekstballonnen, trommel, kalender, map */
const DING=[
 (x,y)=>vak(x-44,y-30,88,60,P,1.6)+pad(`M${x-44} ${y+30}l34 -32M${x+44} ${y+30}l-34 -32`,'none',1)+pad(`M${x-44} ${y-30}L${x} ${y+10}L${x+44} ${y-30}Z`,'url(#ets-half)',1.5),
 (x,y)=>pad(`M${x-44} ${y-32}h60v36h-38l-12 12v-12h-10Z`,'url(#ets-half)',1.6)+pad(`M${x-16} ${y-10}h60v36h-8v12l-12 -12h-40Z`,P,1.6)+pad(`M${x-6} ${y+3}h40M${x-6} ${y+13}h26`,'none',2),
 (x,y)=>pad(`M${x-34} ${y-26}v54a34 11 0 0 0 68 0v-54`,P,1.6)+pad(`M${x+6} ${y-15}v54a34 11 0 0 0 28 -11v-54a34 11 0 0 1 -28 11Z`,'url(#ets-half)',.8)+pad(`M${x-34} ${y-8}a34 11 0 0 0 68 0M${x-34} ${y+10}a34 11 0 0 0 68 0`,'none',1.3)+`<ellipse cx="${x}" cy="${y-26}" rx="34" ry="11" fill="url(#ets-licht)" stroke="var(--inkt)" stroke-width="1.6"/>`,
 (x,y)=>vak(x-36,y-30,72,66,P,1.6)+vak(x-36,y-30,72,17,'url(#ets-diep)',1.4)+pad(`M${x-20} ${y-38}v14M${x+20} ${y-38}v14`,'none',3)+pad([0,1,2].map(r=>[0,1,2,3].map(k=>`M${x-28+k*15} ${y-6+r*13}h9v7h-9Z`).join('')).join(''),'none',.9)+vak(x+2,y+7,9,7,'var(--accent)',.9),
 (x,y)=>pad(`M${x-42} ${y+32}v-62h28l8 10h44v52Z`,'url(#ets-half)',1.6)+vak(x-30,y-18,58,36,P,1)+pad(`M${x-48} ${y-4}h88l-6 36h-76Z`,P,1.6)];
/* zonder standaard heeft elke koppeling zijn eigen vorm stekker */
const VORM=[(x,y)=>rond(x,y,9),(x,y)=>vak(x-9,y-9,18,18),(x,y)=>pad(`M${x-10} ${y+8}L${x} ${y-10}L${x+10} ${y+8}Z`,P),(x,y)=>pad(`M${x} ${y-11}l11 11l-11 11l-11 -11Z`,P),(x,y)=>vak(x-12,y-6,24,12,P,1.4,6)];
function draw(){
 const smal=svg.clientWidth<640,W=smal?700:1180,H=smal?680:600,{m,a,d}=s,maat=Math.max(18,15/((svg.clientWidth||W)/W));
 const y=(i,n)=>H*(i+.5)/n-maat*.6,ax=smal?76:120,dx=W-ax,L=ax+56,R=dx-56,C=W/2;
 const kabel=(x1,y1,x2,y2,k)=>{const q=`M${x1} ${y1}C${(x1+x2)/2} ${y1} ${(x1+x2)/2} ${y2} ${x2} ${y2}`;return`<path d="${q}" fill="none" stroke="var(--inkt)" stroke-width="9"/><path d="${q}" fill="none" stroke="${k?'var(--accent)':P}" stroke-width="6"/>`+(k?'':`<path d="${q}" fill="none" stroke="var(--inkt)" stroke-width=".8" transform="translate(0 1.6)"/>`)};
 const naam=(x,yy,t)=>`<text x="${x}" y="${yy+36+maat}" text-anchor="middle" style="font-size:${maat}px">${t}</text>`;
 let o='';
 if(!m){for(let i=0;i<a;i++)for(let j=0;j<d;j++){
   const y1=y(i,a)+(j-(d-1)/2)*13,y2=y(j,d)+(i-(a-1)/2)*13;o+=kabel(L+6,y1,R-6,y2)}
  for(let i=0;i<a;i++)for(let j=0;j<d;j++)o+=VORM[(i*2+j)%5](L+8+(j%2)*16,y(i,a)+(j-(d-1)/2)*13)+VORM[(i*2+j)%5](R-8-(i%2)*16,y(j,d)+(i-(a-1)/2)*13)}
 else{
  const bw=smal?64:92,st=52,top=H/2-150,py=(i,n)=>H/2+10+(i-(n-1)/2)*st,bus=C;
  for(let i=0;i<a;i++)o+=kabel(L,y(i,a),C-bw-18,py(i,a),1);
  for(let j=0;j<d;j++)o+=kabel(C+bw+18,py(j,d),R,y(j,d),1);
  // de kast, van voren opengewerkt: wand, holte, en in het midden de rail waar alles op uitkomt
  o+=pad(`M${C-bw} ${top}l26 -20h${2*bw}l-26 20Z`,P,1.6)+pad(`M${C+bw} ${top}l26 -20v310l-26 20Z`,'url(#ets-half)',1.6)+vak(C-bw,top,2*bw,310,'url(#ets-diep)',1.8)+vak(C-bw+12,top+44,2*bw-24,254,P,1.3);
  o+=vak(C-bw+12,top+8,2*bw-24,30,P,1.2)+`<text x="${C}" y="${top+30}" text-anchor="middle" style="font:700 ${Math.max(22,maat)}px var(--titel)">MCP</text>`;
  for(let i=0;i<a;i++)o+=pad(`M${C-bw+16} ${py(i,a)}H${bus}`,'none',5);
  for(let j=0;j<d;j++)o+=pad(`M${bus} ${py(j,d)}H${C+bw-16}`,'none',5);
  o+=vak(bus-9,top+54,18,234,'var(--accent)',1.6)+[62,280].map(q=>rond(bus,top+q,3,P,1)).join('');
  for(let i=0;i<a;i++)o+=vak(C-bw-6,py(i,a)-12,20,24,P,1.4)+vak(C-bw-34,py(i,a)-9,30,18,'url(#ets-licht)',1.4,5);
  for(let j=0;j<d;j++)o+=vak(C+bw-14,py(j,d)-12,20,24,P,1.4)+vak(C+bw+4,py(j,d)-9,30,18,'url(#ets-licht)',1.4,5);
  for(let i=0;i<a;i++)o+=vak(L-6,y(i,a)-9,30,18,'url(#ets-licht)',1.4,5);
  for(let j=0;j<d;j++)o+=vak(R-24,y(j,d)-9,30,18,'url(#ets-licht)',1.4,5);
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
