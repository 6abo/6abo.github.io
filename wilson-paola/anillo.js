// Project a gold torus and brilliant-cut stone into a transparent canvas.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),mail=document.querySelector('#mail'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const {sin,cos,PI}=Math, tau=PI*2
let start=null,previous=-100,center,diameter
history.scrollRestoration='manual'
function measure(){
 const r=mail.getBoundingClientRect()
 center=[innerWidth/2,r.top+r.height*.55];diameter=Math.min(154,r.width*.35)
}
measure()
document.fonts.ready.then(()=>{if(start===null)measure()})
addEventListener('resize',()=>{if(start===null)measure()})
function openCard(){
 if(start!==null)return
 measure();start=performance.now();document.body.classList.add('go')
 document.querySelector('#intro').inert=true
 setTimeout(()=>{document.querySelector('#intro').remove();document.body.classList.remove('closed');document.querySelector('main').inert=false},reduced?0:1430)
}
mail.onclick=document.querySelector('#tap').onclick=openCard
const mesh=[]
function band(a,b){let r=98+10*cos(b);return [r*cos(a),r*sin(a)+21,13*sin(b)]}
for(let i=0;i<84;i++)for(let j=0;j<16;j++){
 let a=tau*i/84,b=tau*j/16,d=tau/84,h=tau/16
 mesh.push([[band(a,b),band(a+d,b),band(a+d,b+h),band(a,b+h)],-1])
}
function cut(i,r,y){return [r*cos(tau*i/12),y,r*sin(tau*i/12)]}
for(let i=0;i<12;i++){
 let a=cut(i,48,-114),b=cut(i+1,48,-114),c=cut(i+.5,29,-144),d=cut(i+1.5,29,-144)
 mesh.push([[a,b,[0,-61,0]],i],[[a,b,c],i+3],[[b,c,d],i+1],[[c,d,[0,-144,0]],i+4])
}
let gold=['#643710','#a06127','#ffda83','#fffbd5','#df9847','#fff5b5','#ae6221','#6d3c16','#edac56','#fff7ce','#fffef0']
let diamond=['#fff','#adc2cf','#fdfcff','#8494ab','#eefbff','#fff','#c0c5da','#fef5e9']
function paint(t){
 requestAnimationFrame(paint)
 if(t-previous<32)return
 previous=t
 let w=innerWidth,h=innerHeight,p=start===null?0:reduced?1:Math.max(0,Math.min(1,(t-start)/1450))
 let k=p*p*(3-2*p),s=scrollY/Math.max(1,document.documentElement.scrollHeight-h)
 let edge=Math.min(346,w*.455),x=w*.5+edge*Math.sin(Math.min(1,s*5)*PI/2)*cos(s*2*PI),y=h*.13+Math.min(h*.63,420)*s
 if(reduced){x=w/2;y=72-scrollY}
 let size=diameter*(1-k)+k*(Math.min(122,h*.16)-(Math.min(122,h*.16)-Math.min(80,w*.14))*Math.min(1,s*7))
 x=center[0]*(1-k)+k*x+sin(k*PI)*w*.24;y=center[1]*(1-k)+k*y
 canvas.style.opacity=s>.09&&!reduced?Math.min(1,.12+Math.pow(Math.abs(cos(s*2*PI)),6)) : 1
 canvas.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+size/360+')'
 let time=reduced?0:t*.001,ang=.34+.32*sin(time*1.4)+(reduced?0:k*tau+s*tau*2),tilt=-.42+.13*cos(time),z=.22+.12*sin(time*.8)
 function project([a,b,c]){
 let u=a*cos(ang)+c*sin(ang),v=c*cos(ang)-a*sin(ang),q=b*cos(tilt)-v*sin(tilt)
 return [180+1.22*(u*cos(z)-q*sin(z)),180+1.22*(q*cos(z)+u*sin(z)),v*cos(tilt)+b*sin(tilt)]
 }
 ctx.clearRect(0,0,360,360)
 let faces=mesh.map(([points,id])=>{
 let pts=points.map(project),[a,b,c]=pts
 let [l,m,n]=b.map((v,i)=>v-a[i]),[o,r,f]=c.map((v,i)=>v-a[i])
 let L=m*f-n*r,M=n*o-l*f,N=l*r-m*o
 let light=(L*.45-M*.79+N*.41)/Math.hypot(L,M,N)
 let color=id<0?gold[Math.max(0,Math.min(10,Math.round(5+5*light)))]:diamond[(id+Math.floor(12+light*5))%8]
 return [pts.reduce((sum,v)=>sum+v[2],0)/pts.length,pts,color]
 })
 faces.sort((a,b)=>a[0]-b[0])
 for(let [,pts,color] of faces){ctx.beginPath();for(let [u,v] of pts)ctx.lineTo(u,v);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=color;ctx.fill();ctx.stroke()}
 let [u,v]=project([27,-131,22]),a=6+20*Math.pow(Math.max(0,cos(time*3)),10)
 ctx.fillStyle='white';ctx.beginPath();for(let i=0;i<8;i++){let r=i%2?3:a;ctx.lineTo(u+r*cos(i*PI/4),v+r*sin(i*PI/4))}ctx.fill()
}
requestAnimationFrame(paint)
