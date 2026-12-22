/* Tekent de koppelingen tussen AI-apps en diensten, zonder MCP (elk met elk) en met MCP (elk één keer). */
(function(){
'use strict';
const $=i=>document.getElementById(i),D=['Gmail','Slack','Database','Agenda','Bestanden'],svg=$('net');
// m: met MCP (1) of zonder (0), a: aantal AI-apps, d: aantal diensten
const s={m:1,a:3,d:3};
function draw(){
 const W=svg.clientWidth,H=svg.clientHeight,bw=Math.min(112,W*.29),bh=40,{m,a,d}=s;
 if(!W)return;
 const y=(i,n)=>H*(i+.5)/n,L=bw,R=W-bw,C=W/2;
 const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}C${(x1+x2)/2} ${y1} ${(x1+x2)/2} ${y2} ${x2} ${y2}" fill="none" stroke="#04140d" stroke-width="2.5"/>`;
 const box=(x,yy,t,f)=>`<rect x="${x}" y="${yy-bh/2}" width="${bw}" height="${bh}" rx="6" fill="${f}"/><text x="${x+bw/2}" y="${yy+5}" text-anchor="middle" fill="#04140d">${t}</text>`;
 let o='';
 for(let i=0;i<a;i++){if(m)o+=line(L,y(i,a),C,H/2);else for(let j=0;j<d;j++)o+=line(L,y(i,a),R,y(j,d))}
 if(m){for(let j=0;j<d;j++)o+=line(C,H/2,R,y(j,d));o+=`<rect x="${C-34}" y="${H/2-34}" width="68" height="68" rx="10" fill="#04140d"/><text x="${C}" y="${H/2+6}" text-anchor="middle" fill="#fff" style="font-size:18px">MCP</text>`}
 for(let i=0;i<a;i++)o+=box(0,y(i,a),'AI-app '+'ABCDE'[i],'#fff');
 for(let j=0;j<d;j++)o+=box(R,y(j,d),D[j],'#ffd6e0');
 svg.innerHTML=o;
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
const ro=new ResizeObserver(draw);ro.observe(svg);
})();
