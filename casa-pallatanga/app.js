const $=id=>document.getElementById(id), names=['Cuenca','Ubicación','Terreno','Fachada','Planta baja','Planta alta']
let stage=0,seq=0,sc,cam,gl,low,high,roof,neighbors,lot,hide=false,cutting=false,inside=false,dirty=true,wallList=[],keys={},az=0,el=.4,rad=16,center=[6,2,-3],drag,travel=0
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function animate(ms,fn){let id=++seq,t=performance.now();function step(n){if(seq!==id)return;let x=clamp((n-t)/ms);fn(x*x*(3-2*x));dirty=true;if(x<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
for(let i=0;i<6;i++){nav.innerHTML+='<button onclick="go('+i+')">'+names[i]+'</button>';rail.innerHTML+='<button aria-label="'+names[i]+'" onclick="go('+i+')"></button>'}
function gallery(i){renderImg.src=['0da5.webp','9a95.webp','6ff5.webp','plano.png'][i];tabs.innerHTML=['Fachada','Área social','Dormitorios','Planos'].map((x,j)=>'<button class="'+(j===i?'on':'')+'" onclick="gallery('+j+')">'+x+'</button>').join('　');if(!light.open)light.showModal()}
function tiles(z){
 let n=2**z,x=n*(180-79.049943)/360,y=n*(1-Math.asinh(Math.tan(-2.907387*Math.PI/180))/Math.PI)/2
 let layer=document.createElement('div');layer.className='layer';map.append(layer)
 for(let a=Math.floor(x-innerWidth/512);a<=x+innerWidth/512;a++)for(let b=Math.floor(y-innerHeight/512);b<=y+innerHeight/512;b++){
 let im=new Image();im.style.left='calc(50% + '+((a-x)*256)+'px)';im.style.top='calc(50% + '+((b-y)*256)+'px)';im.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+z+'/'+b+'/'+a;im.onerror=()=>{im.remove();if(!map.querySelector("img"))credit.textContent='Sin conexión satelital · Abre el marcador en Apple Maps'};layer.append(im)}
 return layer
}
let maps=[]
function fly(){if(!maps.length)maps=[tiles(13),tiles(16),tiles(18)]
 animate(3400,p=>{city.style.transform='scale('+(1+p*4)+')';map.style.opacity=clamp(p*5);maps.forEach((m,i)=>{let k=[0,3,5][i];m.style.transform='scale('+2**Math.max(0,p*5-k)+')';m.style.opacity=i?clamp((p*5-k+.85)/.85):1});pin.style.opacity=clamp(p*5-3.9)})}
const roomsList=[
 ['Calle',6,6,6,-2,0],['Sala',6.9,1.1,4.85,-3,0],['Comedor',4.9,3.8,3.5,-2,0],['Cocina',2.9,3.3,.6,-1.4,0],['Baño social',5.55,4.52,4.8,-5.5,0],['Garaje',10.74,4.8,9,-1,0],['Escalera',6.7,5.7,10,-6.5,0],
 ['Dormitorio 1',3.28,2.83,1,-1,1],['Dormitorio 2',6.95,2.94,5,-1,1],['Dormitorio máster',8.15,3.15,10,-1,1],['Baño privado',9.65,4,11,-4.8,1],['Baño compartido',3.7,4.86,5.5,-5.8,1]]
function go(i){
 if(i<0||i>5)i=0
 let prev=stage;stage=i;seq++;inside=cutting=hide=false;move.style.display='none';num.textContent='0'+(i+1)
 for(let n of [nav,rail])Array.from(n.children).forEach((b,j)=>b.classList.toggle('on',i===j))
 document.body.classList.toggle('model',i>=2);hero.style.display=i?'none':'block';pin.style.display=credit.style.display=i===1?'block':'none';map.style.display=i===1?'block':'none';city.style.transform='';panel.style.display=i>=2?'grid':'none';heading.textContent=i===2?'77,40 m²':names[i];hint.textContent=['↓　Desplázate para acercarte','↓　Continuar al terreno','Arrastra para girar · Frente de 12,34 m','Arrastra para girar · Rueda para acercar','Vista sin cubierta · Arrastra para girar','Vista sin cubierta · Arrastra para girar'][i];next.textContent=i===5?'↺':'→'
 if(gl)gl.domElement.style.display=i>=2?'block':'none'
 fallback.style.display='none'
 if(i===1)fly()
 if(i<2)return
 if(!gl){try{init()}catch(e){console.error(e);fallback.style.display='block';panel.style.display='none';return}}
 build.textContent=i===2?'Construir casa ↑':'Retirar casa ↓';walls.style.display=i===2?'none':'';rooms.innerHTML='<option value="">Recorrer desde…</option>'+roomsList.map((r,j)=>!j||i!==2&&(i===3||r[5]===(i===5?1:0))?'<option value="'+j+'">'+r[0]+'</option>':'').join('')
 high.userData.steps.visible=i===5;low.visible=i===3||i===4;high.visible=i===3||i===5;roof.visible=i===3;lot.visible=i===2;neighbors.visible=i<=3;hood.textContent=neighbors.visible?'Ocultar vecinos':'Mostrar vecinos'
 wallList.forEach(g=>g.visible=true);roof.visible=i===3;updateButtons()
 low.position.y=0;high.position.y=i===5?0:3;roof.position.y=6;low.scale.y=high.scale.y=1
 let target=i===3?[6.15,2.95,0]:[5.65,0,-4],angle=i===3?.13:1.45,dist=(i===3?12:14)*Math.max(1,1.43/cam.aspect)
 if(innerWidth>850)target[0]+=1.5
 animate(i===3?1800:1050,p=>{az=(i===3?-.42:.28)*(1-p);el=angle+(i===3?.98:.22)*(1-p);rad=dist*(1+(1-p)*(prev===1?2:.55));center=target
 if(i===3){low.scale.y=Math.max(.002,clamp(2*p));high.scale.y=Math.max(.002,clamp(2*p-1));high.position.y=3*low.scale.y;roof.position.y=high.position.y+high.scale.y*3}
 orbit()})
}
function orbit(){cam.position.set(center[0]+rad*Math.sin(az)*Math.cos(el),center[1]+rad*Math.sin(el),center[2]+rad*Math.cos(az)*Math.cos(el));cam.lookAt(...center);dirty=true}
function look(){cam.rotation.set(el,az,0,'YXZ');dirty=true}
function enter(j){if(j==='')return go(stage);let [name,x,z,tx,tz,f]=roomsList[j];seq++;inside=true;cutting=false;low.scale.y=high.scale.y=1;high.position.y=stage===5?0:3;roof.position.y=stage===5?3:6
 if(stage!==2){high.userData.steps.visible=stage===5;low.visible=stage!==5;high.visible=stage!==4;roof.visible=true;if(stage===4)roof.position.y=3}
 cam.position.set(x,1.55+f*high.position.y,z*(+j===0?1:-1));az=Math.atan2(x-tx,cam.position.z-tz);el=-.13;look();move.style.display='block';heading.textContent=name;updateButtons()}
rooms.onchange=()=>{enter(rooms.value);rooms.blur()}
build.onclick=()=>go(stage===2?3:2)
hood.onclick=()=>{neighbors.visible=!neighbors.visible;hood.textContent=neighbors.visible?'Ocultar vecinos':'Mostrar vecinos';dirty=true}
function updateButtons(){walls.textContent=hide?'Mostrar muros':'Ocultar muros';cut.textContent=cutting?'Terminar corte':'Quitar un muro';help.textContent=cutting?'Toca un muro o techo para retirarlo. Restablece la vista para recuperarlo.':inside?'Arrastra para mirar. Usa las flechas o WASD para caminar.':'Entorno representativo · Geometría preliminar'}
walls.onclick=()=>{hide=!hide;wallList.forEach(g=>{if(!g.userData.neighbor&&(g!==roof||inside||stage===3))g.visible=!hide});updateButtons();dirty=true}
cut.onclick=()=>{cutting=!cutting;updateButtons()}
function init(){
 const T=THREE;gl=document.createElement('canvas').getContext('webgl2')?new T.WebGLRenderer({antialias:true}):software(T);world.append(gl.domElement);gl.setPixelRatio(Math.min(devicePixelRatio,1.65));cam=new T.PerspectiveCamera(53,innerWidth/innerHeight,.035,160);gl.setSize(innerWidth,innerHeight);sc=new T.Scene;sc.background=new T.Color(0xbad3df);sc.fog=new T.Fog(0xd9e0dc,28,76)
 sc.add(new T.HemisphereLight(0xfff7ed,0xcab7ac,1.85));let sun=new T.DirectionalLight(0xffedce,2.05);sun.position.set(-7,14,10);sc.add(sun);gl.shadowMap.enabled=true;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-23,right:23,top:21,bottom:-21,far:60});sun.shadow.normalBias=.025
 function group(parent=sc,wall=false,neigh=false){let g=new T.Group;parent.add(g);if(wall){wallList.push(g);g.userData.neighbor=neigh;g.userData.wall=true}return g}
 low=group();high=group();roof=group(sc,true);neighbors=group();lot=group()
 let cube=new T.BoxGeometry, mats={},wood=0xad7045,ivory=0xf5e9d5,black=0x283337,glass=0x54737b,linen=0xe5d5bb
 function mesh(g,geo,c,x,y,z){let m=new T.Mesh(geo,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.77,side:T.DoubleSide}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
 function box(g,x,y,z,w,h,d,c){let m=mesh(g,cube,c,x,y,z);m.scale.set(w,h,d);return m}
 function cyl(g,x,y,z,r,h,c){return mesh(g,new T.CylinderGeometry(r,r,h,24),c,x,y,z)}
 const pts=[[0,0],[12.34,0],[10.84421,-8.702385],[-.879763,-3.665913]]
 function slab(g,c,h){let shape=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));if(g===high)shape.holes.push(new T.Path([[7.65,5.32],[10.78,5.32],[10.78,7.04],[7.65,7.04]].map(p=>new T.Vector2(...p))));let m=mesh(g,new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),c,0,-h,0);m.rotation.x=-Math.PI/2}
 slab(low,0xd8b98f,.13);slab(high,0xe1c6a1,.13);slab(roof,ivory,.2);slab(lot,0xb39f65,.05)
 function edge(g,a,b,c=ivory,h=2.9,y=h/2,w=.105){let x=b[0]-a[0],z=b[1]-a[1];let m=box(g,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(x,z),h,w,c);m.rotation.y=-Math.atan2(z,x)}
 for(let j=0;j<4;j++){let a=pts[j],b=pts[(j+1)%4];edge(lot,a,b,0xffbd34,.07,.05,.14);if(j)for(let g of [low,high])edge(group(g,true),a,b)}
 function wall(g,x,z,a,b){edge(group(g,true),[x,-z],[a,-b])}
 function win(g,x,y,w,h,z=0){box(g,x,y,z,w,h,.15,black);box(g,x,y,z,w-.12,h-.13,.17,glass);box(g,x,y,z,.045,h,.195,black);box(g,x,y-h/2,z,w+.1,.06,.29,ivory)}
 function front(g,l,r,windowed=true){let p=group(g,true),x=(l+r)/2,w=r-l;box(p,x,1.5,0,w,3,.12,ivory);if(windowed)win(p,x,1.54,w-.83,1.85);return p}
 for(let [a,b] of [[0,3.85],[3.85,7.65],[7.65,12.34]])front(high,a,b)
 front(low,0,3.3);front(low,3.3,6.45);let door=front(low,6.45,7.65,false);box(door,7,1.21,.09,1.03,2.42,.1,wood);box(door,7.37,1.2,.165,.046,.65,.05,black)
 front(low,10.97,12.34,false);let beam=group(low,true);box(beam,9.31,2.8,0,3.33,.4,.18,ivory)
 for(let x of [3.85,7.65]){let p=group(high,true);for(let a=-4;a<=4;a++)box(p,x+a*.075,1.5,.115,.055,3,.11,wood)}
 wall(low,7.65,0,7.65,5.25);wall(low,4.55,4.18,5.96,4.18);wall(low,4.55,4.18,4.55,5.78);wall(low,4.55,5.78,5.96,5.78)
 for(let x of [3.85,7.65])wall(high,x,0,x,3.4)
 for(let p of [[-.815,3.4,2.7,3.4],[3.6,3.4,5.95,3.4],[6.85,3.4,7.65,3.4],[7.65,4.55,7.65,5.25],[3.32,4.49,3.32,5.47],[3.32,4.49,4.53,4.49],[5.38,4.49,5.7,4.49],[5.7,4.49,5.7,6.48],[9.32,3.55,11.72,3.55],[9.32,5.25,11.43,5.25]])wall(high,...p)
 for(let g of [low,high])wall(g,7.65,5.25,10.75,5.25)
 for(let j=0;j<16;j++){let h=(j+1)*.1875;box(low,7.8+(j<8?j:15-j)*.285,h-.087,j<8?-5.73:-6.62,.29,.175,.86,wood)}
 box(low,10.38,1.45,-6.15,.85,.16,1.8,wood)
 function bath(g,x,z){box(g,x,.39,z,.46,.76,.23,ivory);cyl(g,x,.24,z+.32,.237,.44,0xffffff);box(g,x+.71,.72,z+.19,.65,.58,.44,wood);box(g,x+.71,1,z+.19,.69,.11,.46,0xffffff);box(g,x+.71,1.62,z,.59,.83,.04,glass)}
 bath(low,4.94,-5.55);bath(high,4.05,-5.51);bath(high,9.79,-5.06)
 for(let [x,z] of [[5.23,-5.65],[11,-4.42]]){box(high,x,.06,z,.78,.12,.94,0xc6d9dc);box(high,x+.29,1.12,z,.05,2.21,.86,glass)}
 for(let [x,w,c] of [[1.33,1.13,0x77918b],[5.15,1.13,0xb98064],[10.15,1.74,0x918075]]){
 box(high,x,.25,-1.34,w,.46,2.05,wood);box(high,x,.54,-1.34,w,.24,2.04,0xfffcf4);box(high,x,.69,-1.01,w+.03,.12,1.36,c);box(high,x,.72,-2.06,w*.78,.15,.39,ivory)
 for(let j=0;j<3;j++)box(high,x-.45+j*.46,1.15,-3,.448,2.3,.53,wood)
 box(high,x+w/2+.32,.25,-2,.54,.5,.51,wood);cyl(high,x+w/2+.32,.68,-2,.14,.27,ivory)}
 for(let j=0;j<5;j++)box(low,.34,.45,-.55-j*.62,.62,.9,.6,wood)
 box(low,.34,.94,-1.79,.69,.08,3.13,ivory);box(low,1.45,.46,-3.55,2.8,.92,.59,wood);box(low,1.45,.96,-3.55,2.8,.07,.63,ivory);box(low,2.22,.5,-1.2,.55,1,1.85,wood);box(low,2.22,1.03,-1.2,.72,.08,1.91,ivory)
 for(let z of [-.72,-1.62])cyl(low,1.65,.36,z,.19,.72,black)
 cyl(low,3.82,.79,-2,.65,.09,wood);cyl(low,3.82,.39,-2,.14,.78,black)
 for(let a=0;a<6;a+=1.57){let x=3.82+.87*Math.cos(a),z=-2+.87*Math.sin(a);cyl(low,x,.245,z,.244,.49,linen)}
 box(low,5.86,.016,-2.5,1.97,.03,2.76,0xc1a983);box(low,5.79,.42,-3.72,2.26,.81,.28,linen)
 for(let x of [5.09,5.8,6.51])box(low,x,.28,-3.2,.69,.5,.82,ivory)
 cyl(low,5.87,.22,-2.22,.47,.44,wood)
 box(low,9.39,.58,-2.65,1.81,.69,4.1,0xbcc4c5);box(low,9.39,1.09,-2.85,1.62,.66,2.4,black);box(low,9.39,1.46,-2.85,1.62,.1,2.21,0xcad1d4)
 for(let x of [8.52,10.26])for(let z of [-1.4,-3.8])cyl(low,x,.36,z,.34,.21,black).rotation.z=Math.PI/2
 box(sc,4,-.26,-2,160,.3,160,0x9b9a81);box(sc,6,-.13,5.7,150,.12,8,0x525859)
 for(let z of [.87,10.51])box(sc,6,-.06,z,140,.1,1.74,0xc1bbb0)
 for(let x=-50;x<60;x+=5)box(sc,x,-.06,5.7,2.75,.01,.09,ivory)
 let stairsTop=group(high)
 for(let j=0;j<16;j++)box(stairsTop,7.8+(j<8?j:15-j)*.285,-.09-(15-j)*.054,j<8?-5.73:-6.62,.29,.15,.86,wood)
 box(stairsTop,10.38,-.46,-6.15,.85,.16,1.8,wood)
 high.userData.steps=stairsTop
 for(let x of [8.79,9.99])box(low,x,.69,-.58,.4,.15,.08,0xffefbf)
 for(let x of [8.52,10.26])for(let z of [-1.4,-3.8])cyl(low,x,.36,z,.195,.23,0xa7a8a7).rotation.z=Math.PI/2
 box(low,9.39,.46,-.58,.91,.2,.055,black)
 for(let x of [1.2,2.24]){cyl(low,x,2.54,-1.39,.015,.85,black);cyl(low,x,2.09,-1.39,.17,.2,wood)}
 box(low,1.38,1.96,-3.87,2.48,.74,.39,wood)
 box(low,.37,1,-2.1,.5,.05,.72,black)
 for(let x of [.23,.48])for(let z of [-1.95,-2.29])cyl(low,x,1.035,z,.095,.02,glass)
 for(let [g,x,z] of [[low,7.22,-.55],[low,4.25,-4.54],[high,3.38,-.55],[high,7.17,-.55],[high,8.28,-.55]]){
 cyl(g,x,.24,z,.205,.48,0xb87751)
 for(let j=0;j<6;j++){let leaf=mesh(g,new T.IcosahedronGeometry(.18,1),j%2?0x587345:0x879550,x+.15*Math.cos(j),.67+j*.07,z+.15*Math.sin(j));leaf.scale.y=2;leaf.rotation.z=Math.sin(j)*.6}}
 for(let g of [low,high])for(let p of [...g.children]){
 if(!p.userData.wall)continue
 for(let m of [...p.children])if(m.material===mats[glass]&&m.position.z===0){
 let w=m.scale.x
 for(let s of [-1,1])for(let j=0;j<5;j++)box(p,m.position.x+s*(w/2-j*.076),1.48,-.16,.085,2.65,j%2?.12:.07,j%2?0xd9c6aa:ivory)
 }}
 function neighbor(x,z,w,d,h,c){let g=group(neighbors);g.position.set(x,0,z)
 for(let side of [-1,1]){let f=group(g,true,true);box(f,0,h/2,side*d/2,w,h,.14,c);for(let j=0;j<h-1;j+=3)for(let dx of [-w*.26,w*.26])win(f,dx,j+1.56,1.52,1.34,side*d/2)
 box(group(g,true,true),side*w/2,h/2,0,.12,h,d,c)}
 box(group(g,true,true),0,h,0,w+.22,.26,d+.2,0x9f5036);box(g,0,.01,0,w,.05,d,0xcaa881)
 }
 let colors=[0xc2a18b,0xdbc3a0,0xd7d2c4,0xc6b5a8]
 for(let i=0;i<4;i++){neighbor(-4.48-i*7,-4,7,8,i%2?6:5.7,colors[i]);neighbor(15.95+i*7,-4,7,8,i%2?3:6,colors[3-i]);neighbor(i*7-4,-13,6.98,8,6,colors[i])}
 for(let i=-3;i<6;i++)neighbor(i*7,46,6.95,8,6,colors[(i+4)%4])
 for(let x of [-11,-2,14,22]){cyl(neighbors,x,1.4,1.1,.11,2.8,wood);for(let j=0;j<4;j++)mesh(neighbors,new T.IcosahedronGeometry(1.03,1),j%2?0x607936:0x738848,x+Math.cos(j*2)*.58,2.93+j*.32,1.1+Math.sin(j*2)*.53)}
 frame()
}
let last=0,stamp=-1000
function frame(t=0){requestAnimationFrame(frame);let dt=Math.min(.06,(t-last)/1000);last=t;if(stage<2)return
 if(inside){let x=(keys.d||0)-(keys.a||0),z=(keys.s||0)-(keys.w||0);if(x||z){cam.translateX(x*dt*2.6);cam.position.x+=Math.sin(az)*z*dt*2.6;cam.position.z+=Math.cos(az)*z*dt*2.6;dirty=true}}
 if(dirty){gl.render(sc,cam);dirty=false}}
function removeWall(e){let ray=new THREE.Raycaster;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 for(let hit of ray.intersectObjects(wallList,true)){let obj=hit.object,ok=true,g;while(obj){if(!obj.visible)ok=false;if(obj.userData.wall)g=obj;obj=obj.parent}if(ok&&g){g.visible=false;dirty=true;return}}}
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.clientX,e.clientY]}
world.onpointermove=e=>{if(!drag||stage<2||!gl)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag[0]=e.clientX;drag[1]=e.clientY;if(inside){az-=dx*.006;el=clamp(el-dy*.006,-1.5,1.5);look()}else{az-=dx*.007;el=clamp(el+dy*.006,.028,1.56);orbit()}}
world.onpointerup=e=>{if(!drag)return;let dy=drag[3]-e.clientY;if(stage<2&&Math.abs(dy)>30)go(stage+Math.sign(dy));else if(cutting&&Math.abs(dy)+Math.abs(e.clientX-drag[2])<9)removeWall(e);drag=null}
world.onpointercancel=()=>drag=null
window.onwheel=e=>{if(light.open||e.target.closest('#panel')||!e.deltaY)return;if(stage<2){if(performance.now()-stamp>950){stamp=performance.now()+(stage===0?2150:0);go(Math.max(0,stage+Math.sign(e.deltaY)))}}
 else if(gl&&performance.now()-stamp>950){if(inside){cam.position.x-=Math.sin(az)*Math.sign(e.deltaY)*.23;cam.position.z-=Math.cos(az)*Math.sign(e.deltaY)*.23;dirty=true}else{rad=clamp(rad*Math.exp(e.deltaY*.0013),2,53);orbit()}}}
onkeydown=e=>{if(light.open||e.target.tagName==='SELECT')return;let k=e.key.toLowerCase();if(k==='escape')go(stage);if(inside)keys[({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k]=1;else if(!e.repeat&&k.startsWith('arrow'))go(stage+(['arrowleft','arrowup'].includes(k)?-1:1))}
onkeyup=()=>keys={};onblur=()=>keys={}
for(let b of move.children)if(b.dataset.k){b.style.touchAction='none';b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1};b.onlostpointercapture=()=>keys={}}
onresize=()=>{if(gl){gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}if(stage===1){map.replaceChildren();maps=[];fly()}}
go(0)
// Rasterizador alternativo para navegadores sin aceleración gráfica.
function software(T){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let width,height,img,pixels,depth
 function size(w,h){
 let s=Math.min(1.2,1100/Math.max(w,h));width=canvas.width=Math.floor(w*s);height=canvas.height=Math.floor(h*s)
 img=ctx.createImageData(width,height);pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(width*height)
 }
 function triangle(a,b,c,color){
 let x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(width-1,Math.floor(Math.max(a.x,b.x,c.x))),y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(height-1,Math.floor(Math.max(a.y,b.y,c.y)))
 if(x0>x1||y0>y1)return
 let dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-dy*ex
 if(Math.abs(det)<.0001)return
 let du=ey/det,dv=-dy/det
 for(let y=y0;y<=y1;y++){
 let u=(x0-a.x)*du-(y-a.y)*ex/det,v=(x0-a.x)*dv+(y-a.y)*dx/det
 for(let x=x0,k=y*width+x0;x<=x1;x++,k++,u+=du,v+=dv){
 if(u<-.000001||v<-.000001||u+v>1.000001)continue
 let z=a.z+u*(b.z-a.z)+v*(c.z-a.z)
 if(z>depth[k]){depth[k]=z;pixels[k]=color}
 }}}
 function draw(scene,camera){
 scene.updateMatrixWorld();camera.updateMatrixWorld();pixels.fill(0xffdfd3ba);depth.fill(0)
 let f=height*.5*camera.projectionMatrix.elements[5],sun=new T.Vector3(-7,14,10).normalize()
 scene.traverseVisible(o=>{
 if(!o.isMesh)return
 let geo=o.geometry,attr=geo.attributes.position,idx=geo.index,mat=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
 if(!geo.boundingSphere)geo.computeBoundingSphere()
 let sp=geo.boundingSphere.clone().applyMatrix4(mat);if(sp.center.z>sp.radius||sp.center.z < -70-sp.radius)return
 let pts=[],normal=new T.Matrix3().getNormalMatrix(o.matrixWorld),col=o.material.color.getHex()
 for(let i=0;i<attr.count;i++)pts.push(new T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mat))
 for(let i=0;i<(idx?idx.count:attr.count);i+=3){
 let j=idx?idx.getX(i):i,a=pts[j],b=pts[idx?idx.getX(i+1):i+1],c=pts[idx?idx.getX(i+2):i+2]
 if(Math.min(a.z,b.z,c.z)>-.05)continue
 let n=new T.Vector3().fromBufferAttribute(geo.attributes.normal,j).applyMatrix3(normal).normalize()
 let l=.748+.26*Math.max(0,n.dot(sun))+.065*n.y
 let color=0xff000000|(Math.min(255,(col&255)*l)<<16)|(Math.min(255,((col>>8)&255)*l)<<8)|Math.min(255,(col>>16)*l)
 let poly=[],prev=c
 for(let v of [a,b,c]){
 if((prev.z<-.05)!==(v.z<-.05))poly.push(prev.clone().lerp(v,(-.05-prev.z)/(v.z-prev.z)))
 if(v.z<-.05)poly.push(v);prev=v}
 let p=poly.map(v=>({x:width/2-f*v.x/v.z,y:height/2+f*v.y/v.z,z:-1/v.z}))
 if(p.length>2)triangle(p[0],p[1],p[2],color)
 if(p.length===4)triangle(p[0],p[2],p[3],color)
 }})
 ctx.putImageData(img,0,0)
 }
 return {domElement:canvas,shadowMap:{},setSize:size,setPixelRatio(){},render:draw}
}
