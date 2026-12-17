import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const canvas=document.getElementById('market-canvas');
const loading=document.getElementById('market-loading');
const panel=document.getElementById('product-panel');
const titleEl=document.getElementById('panel-title');
const descEl=document.getElementById('panel-description');
const numberEl=document.getElementById('panel-number');
const linkEl=document.getElementById('panel-link');
const caption=document.getElementById('market-caption');
const hint=document.getElementById('market-hint');
const isMobile=matchMedia('(max-width:700px)').matches;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x263328);
scene.fog=new THREE.FogExp2(0x263328,0.023);
const camera=new THREE.PerspectiveCamera(isMobile?63:54,innerWidth/innerHeight,.1,120);
camera.position.set(0,3.2,13.8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isMobile,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.35:1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=!isMobile;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;

scene.add(new THREE.HemisphereLight(0xffe6bd,0x26362a,2.0));
const keyLight=new THREE.DirectionalLight(0xffd69a,3.1);
keyLight.position.set(-5,12,8);keyLight.castShadow=!isMobile;keyLight.shadow.mapSize.set(1024,1024);scene.add(keyLight);
const fillLight=new THREE.PointLight(0xffa94f,75,28);fillLight.position.set(3,5,-8);scene.add(fillLight);
const warmLight=new THREE.PointLight(0xffd79c,65,24);warmLight.position.set(-4,5,1);scene.add(warmLight);

const mat=(color,rough=.75,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
function proceduralTexture(kind,base,detail){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);
 if(kind==='wood'){for(let i=0;i<95;i++){const y=Math.random()*512;x.strokeStyle=i%3?'rgba(25,12,5,.12)':'rgba(220,165,95,.12)';x.lineWidth=Math.random()*3+1;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(150,y-12,330,y+14,512,y+(Math.random()-.5)*18);x.stroke()}for(let i=0;i<16;i++){x.strokeStyle='rgba(20,10,5,.18)';x.beginPath();x.ellipse(Math.random()*512,Math.random()*512,8+Math.random()*18,3+Math.random()*7,0,0,Math.PI*2);x.stroke()}}
 if(kind==='stone'||kind==='plaster'){for(let i=0;i<9000;i++){const a=Math.random()*.12;x.fillStyle=detail||'rgba(30,20,10,.12)';x.globalAlpha=a*7;x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*4,1+Math.random()*4)}x.globalAlpha=1;for(let i=0;i<30;i++){x.strokeStyle='rgba(255,235,195,.045)';x.lineWidth=1+Math.random()*3;x.beginPath();x.arc(Math.random()*512,Math.random()*512,10+Math.random()*80,0,Math.PI*2);x.stroke()}}
 if(kind==='fabric'){for(let i=0;i<512;i+=5){x.fillStyle=i%10?'rgba(20,10,5,.09)':'rgba(255,235,190,.09)';x.fillRect(i,0,1,512);x.fillRect(0,i,512,1)}}
 if(kind==='tile'){x.strokeStyle='rgba(25,17,10,.3)';x.lineWidth=5;for(let i=0;i<=512;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(512,i);x.stroke()}for(let i=0;i<2500;i++){x.fillStyle='rgba(255,225,170,.04)';x.fillRect(Math.random()*512,Math.random()*512,2,2)}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
const woodTex=proceduralTexture('wood','#563a25'),stoneTex=proceduralTexture('stone','#9a8769'),plasterTex=proceduralTexture('plaster','#75694f'),fabricTex=proceduralTexture('fabric','#76523a'),tileTex=proceduralTexture('tile','#76634a');
const stone=new THREE.MeshStandardMaterial({color:0xffffff,map:stoneTex,roughness:.96});
const darkStone=new THREE.MeshStandardMaterial({color:0x77705e,map:plasterTex,roughness:1});
const wood=new THREE.MeshStandardMaterial({color:0xffffff,map:woodTex,roughness:.88});
const woodLight=new THREE.MeshStandardMaterial({color:0x9b7850,map:woodTex,roughness:.82});
const gold=mat(0xc5a05c,.32,.6),floorMat=new THREE.MeshStandardMaterial({color:0xffffff,map:tileTex,roughness:.92}),cream=mat(0xd8c49b);
const spiceColors=[0xb83c20,0xd18a21,0x9b7138,0x5d7135,0xc7a13b,0x8c3424,0x6d422b,0xe0b44e,0x777a39,0x9b4e29];
const spiceColors=[0xb83c20,0xd18a21,0x9b7138,0x5d7135,0xc7a13b,0x8c3424,0x6d422b,0xe0b44e,0x777a39,0x9b4e29];
const products=[
 {name:'دنیای ادویه‌ها',en:'THE SPICE SOUK',desc:'فلفل، زردچوبه، دارچین و عطر ادویه‌های اصیل در غرفه‌های رنگارنگ بازار.',url:'products.html?category=spice',x:0,z:3},
 {name:'زعفران ناب',en:'THE GOLDEN THREAD',desc:'رشته‌های سرخ زعفران؛ طلای سرخ با عطر و رنگی ماندگار.',url:'products.html?category=saffron',x:-3.8,z:-5},
 {name:'برنج ایرانی',en:'PERSIAN RICE',desc:'دانه‌های خوش‌عطر و خوش‌پخت برای سفره‌های گرم ایرانی.',url:'products.html?category=rice',x:3.8,z:-12},
 {name:'حبوبات منتخب',en:'NATURE’S PANTRY',desc:'انتخابی از حبوبات باکیفیت برای غذاهای مقوی و روزمره.',url:'products.html?category=legume',x:-3.8,z:-19},
 {name:'خشکبار و مغزها',en:'THE FINEST HARVEST',desc:'مغزها و میوه‌های خشک با طعم دلنشین تازگی.',url:'products.html?category=nuts',x:3.8,z:-26}
];
const clickable=[];
function box(parent,w,h,d,material,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
function archShape(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h*.55);s.quadraticCurveTo(-w/2,h,w/2,h*.55);s.lineTo(w/2,0);s.lineTo(w/2-.22,0);s.lineTo(w/2-.22,h*.55);s.quadraticCurveTo(0,h-.3,-w/2+.22,h*.55);s.lineTo(-w/2+.22,0);s.closePath();return s}
function makeArch(z){const geo=new THREE.ExtrudeGeometry(archShape(10,6.4),{depth:.42,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.08,bevelThickness:.08});const a=new THREE.Mesh(geo,stone);a.position.set(0,0,z);a.castShadow=true;a.receiveShadow=true;scene.add(a);const inner=new THREE.Mesh(new THREE.TorusGeometry(4.78,.075,8,64,Math.PI),gold);inner.rotation.z=Math.PI;inner.position.set(0,3.45,z+.45);scene.add(inner)}
function bowl(parent,x,z,color,index){
 const g=new THREE.Group();g.position.set(x,.94,z);parent.add(g);
 const ceramic=new THREE.MeshStandardMaterial({color:index%2?0x9b7044:0xb18a58,roughness:.34,metalness:.08});
 const profile=[new THREE.Vector2(.43,0),new THREE.Vector2(.56,.05),new THREE.Vector2(.68,.25),new THREE.Vector2(.65,.34),new THREE.Vector2(.57,.36)];
 const body=new THREE.Mesh(new THREE.LatheGeometry(profile,36),ceramic);body.castShadow=true;body.receiveShadow=true;g.add(body);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.63,.045,10,48),mat(0xd0b27a,.3,.28));rim.rotation.x=Math.PI/2;rim.position.y=.35;g.add(rim);
 const powder=new THREE.Mesh(new THREE.SphereGeometry(.52,24,12,0,Math.PI*2,0,Math.PI*.48),mat(color,.98));powder.scale.y=.35;powder.position.y=.33;powder.castShadow=true;g.add(powder);
 const count=isMobile?65:120;const shape=index%3===0?new THREE.ConeGeometry(.035,.12,5):new THREE.DodecahedronGeometry(.055,0);
 const inst=new THREE.InstancedMesh(shape,mat(color,.96),count);const dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){const r=Math.sqrt(Math.random())*.48,a=Math.random()*Math.PI*2;dummy.position.set(Math.cos(a)*r,.38+Math.random()*.07,Math.sin(a)*r);const sc=.45+Math.random()*1.1;dummy.scale.set(sc,sc,sc);dummy.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)}
 inst.castShadow=!isMobile;g.add(inst);return g;
}
function makeJar(parent,x,y,z,tint=0xb6a17b){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const glass=new THREE.MeshPhysicalMaterial({color:0xe1d7bd,roughness:.12,metalness:0,transmission:.72,transparent:true,opacity:.48,thickness:.22});
 const jar=new THREE.Mesh(new THREE.CylinderGeometry(.19,.2,.62,20,1,true),glass);jar.position.y=.31;g.add(jar);
 const contents=new THREE.Mesh(new THREE.CylinderGeometry(.17,.18,.38,16),mat(tint,.9));contents.position.y=.2;g.add(contents);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.12,20),glass);neck.position.y=.65;g.add(neck);
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.09,20),mat(0x9a7849,.38,.35));lid.position.y=.76;g.add(lid);
 return g;
}
function makeSack(parent,x,z,color=0x9b815b){
 const g=new THREE.Group();g.position.set(x,.94,z);parent.add(g);
 const sackMat=new THREE.MeshStandardMaterial({color,map:fabricTex,roughness:1});
 const sack=new THREE.Mesh(new THREE.CylinderGeometry(.34,.48,.78,18,3),sackMat);sack.position.y=.38;sack.scale.y=1.05;sack.castShadow=true;g.add(sack);
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,8,24),mat(0x4b3726));mouth.rotation.x=Math.PI/2;mouth.position.y=.77;g.add(mouth);
 const grains=new THREE.Mesh(new THREE.SphereGeometry(.31,16,10),mat(color,.98));grains.scale.y=.22;grains.position.y=.76;g.add(grains);return g;
}
function hangHerbs(parent,x,y,z){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const cord=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.8,6),mat(0x3c2b1d));g.add(cord);
 for(let i=0;i<9;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.11,7,5),mat(i%2?0x4e6335:0x718044));leaf.scale.set(.45,1.8,.35);leaf.position.set(Math.sin(i*2.4)*.12,-.12-i*.075,0);leaf.rotation.z=(i%2?-.4:.4);g.add(leaf)}
 return g;
}
function createStall(p,index){const group=new THREE.Group();group.position.set(p.x,0,p.z);scene.add(group);
 // Heavy timber counter, hand-cut boards and carved trim
 box(group,4.35,.34,2.5,wood,0,1.04,0);box(group,4.48,.13,2.62,gold,0,1.27,0,false);box(group,4.08,.88,2.25,woodLight,0,.52,0);
 for(let k=0;k<5;k++)box(group,4.08,.035,2.27,wood,-0,.24+k*.16,0,false);
 for(let i=0;i<4;i++){box(group,.13,.78,.14,gold,-1.55+i*1.03,.59,1.02,false)}
 const back=box(group,4.35,2.5,.25,index%2?mat(0x40503a):darkStone,0,2.58,-1.08);
 // timber framing around the shop
 for(const x of [-2.05,2.05]){box(group,.17,2.65,.2,woodLight,x,2.55,-.88);box(group,.22,.18,.3,gold,x,3.88,-.88,false)}
 box(group,4.35,.18,.24,woodLight,0,3.82,-.88);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(1.55,.105,10,48,Math.PI),gold);arch.position.set(0,3.65,-.78);arch.rotation.z=Math.PI;group.add(arch);
 for(let i=0;i<5;i++){const col=spiceColors[(index*2+i)%spiceColors.length];bowl(group,-1.62+i*.81,.05,col,index+i)}
 // jars, burlap sacks and baskets make each stall feel stocked
 makeJar(group,-1.82,1.3,.7,0xb83c20);makeJar(group,1.82,1.3,.7,0xd0a33b);
 makeSack(group,-2.35,-.65,spiceColors[index]);makeSack(group,2.35,-.65,spiceColors[(index+3)%spiceColors.length]);
 // little wooden crates beneath the counter
 for(let side of [-1,1]){const crate=box(group,.8,.55,.72,wood,side*1.45,.35,-.55);for(let n=0;n<3;n++)box(group,.04,.5,.75,woodLight,side*1.45-.25+n*.25,.36,-.55,false)}
 const sign=box(group,1.9,.48,.14,woodLight,0,3.43,-.78,false);
 const signText=makeLabel(p.name,0xe8d4ac);signText.position.set(0,3.43,-.69);group.add(signText);
 // striped, slightly sagging woven canopy
 const awnMat=new THREE.MeshStandardMaterial({color:index%2?0x58613d:0x8b5938,map:fabricTex,roughness:1});
 const awn=box(group,4.65,.16,1.95,awnMat,0,3.93,.18);awn.rotation.x=-.12;
 for(let j=0;j<9;j++){const stripe=box(group,.025,.17,1.96,gold,-2.2+j*.55,3.94,.18,false);stripe.rotation.x=-.12}
 // dried herbs and chili strings hanging from the stall beam
 hangHerbs(group,-1.55,3.25,-.78);hangHerbs(group,1.55,3.25,-.78);
 for(let n=0;n<3;n++){const chili=new THREE.Mesh(new THREE.ConeGeometry(.075,.52,8),mat(0x9b2d1f));chili.position.set(-.65+n*.65,3.18,-.78);chili.rotation.z=Math.PI;group.add(chili)}
 const hit=new THREE.Mesh(new THREE.BoxGeometry(4.8,4.5,3),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.set(0,2.2,0);hit.userData.product=index;group.add(hit);clickable.push(hit);
 return group}
function makeLabel(text,color){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.clearRect(0,0,512,128);ctx.fillStyle='#f0dfbd';ctx.font='bold 48px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));return m}
function makeLantern(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const cage=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,.65,8,1,true),gold);g.add(cage);const glow=new THREE.PointLight(0xffb95c,22,8);glow.position.y=-.3;g.add(glow);const cap=new THREE.Mesh(new THREE.ConeGeometry(.29,.25,8),gold);cap.position.y=.45;g.add(cap);box(g,.035,.8,.035,gold,0,.8,0,false)}
// Long bazaar architecture
const floor=new THREE.Mesh(new THREE.PlaneGeometry(13,52),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.05,-10);floor.receiveShadow=true;scene.add(floor);
 // individual worn stone slabs, subtle grout lines and border strips
 for(let z=14;z>-37;z-=2){for(let x of [-4.3,-1.45,1.45,4.3]){const tile=new THREE.Mesh(new THREE.PlaneGeometry(2.72,1.92),mat((Math.floor(z/2)+Math.round(x))%2?0x85745b:0x6d5b44,.94));tile.rotation.x=-Math.PI/2;tile.position.set(x,-.025,z);tile.receiveShadow=true;scene.add(tile)}}
 for(let side of [-1,1]){const border=box(scene,.16,.04,52,gold,side*6.15,.01,-10,false);}
const ceiling=box(scene,12,.45,48,darkStone,0,7,-10,false);
for(let z=12;z>=-34;z-=7.5){makeArch(z);for(const x of [-5.7,5.7]){const pillar=box(scene,.48,6.4,.55,stone,x,3.2,z);const base=box(scene,.8,.35,.85,gold,x, .18,z);const cap=box(scene,.8,.28,.85,gold,x,6.25,z)}}
for(let z=10;z>=-32;z-=5.8){makeLantern(-2.2,5.7,z);makeLantern(2.2,5.7,z)}
// Side plaster walls, recessed shop niches, timber shelves and pottery
for(let side of [-1,1]){
 const wall=box(scene,.34,6.6,49,stone,side*6.35,3.25,-10,false);
 for(let z=10;z>=-32;z-=7.5){
  const x=side*5.75;
  box(scene,.18,3.9,2.4,darkStone,x,1.95,z,false);
  box(scene,.2,3.65,2.15,plasterTex?darkStone:stone,x-side*.12,1.9,z,false);
  for(let y=1.1;y<3.35;y+=.78){box(scene,1.15,.13,.7,woodLight,side*5.65,y,z-.25);for(let k=0;k<3;k++)makeJar(scene,side*5.55+ (side<0?1:-1)*k*.27,y+.08,z-.22,spiceColors[(k+Math.round(z))%spiceColors.length]||0x9a6332)}
  box(scene,.12,4,.18,woodLight,side*5.15,2,z-1.22,false);
 }
}
products.forEach((p,i)=>createStall(p,i));
// market rugs
for(let z=8;z>=-30;z-=7.5){const rug=new THREE.Mesh(new THREE.PlaneGeometry(3.2,4.8),mat(0x70412b));rug.rotation.x=-Math.PI/2;rug.position.set(0,.01,z-2.4);scene.add(rug);const edge=new THREE.Mesh(new THREE.PlaneGeometry(2.9,4.5),mat(0x9b794b));edge.rotation.x=-Math.PI/2;edge.position.set(0,.018,z-2.4);scene.add(edge)}
// Dust motes floating in shafts of warm light
const dustCount=isMobile?180:420;const dustGeo=new THREE.BufferGeometry();const dustPos=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*11;dustPos[i*3+1]=Math.random()*6;dustPos[i*3+2]=-34+Math.random()*48}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf0d49a,size:isMobile?.035:.045,transparent:true,opacity:.48}));scene.add(dust);

let scrollProgress=0,targetProgress=0,mouseX=0,mouseY=0,selected=0;
function updateCaption(){const idx=Math.min(products.length-1,Math.floor(scrollProgress*products.length));caption.querySelector('span').textContent=String(idx+1).padStart(2,'0');caption.querySelector('b').textContent=products[idx].name;caption.querySelector('small').textContent=products[idx].en;caption.classList.toggle('visible',scrollProgress>.12)}
function onScroll(){const max=document.documentElement.scrollHeight-innerHeight;targetProgress=max>0?THREE.MathUtils.clamp(scrollY/max,0,1):0;updateCaption()}
addEventListener('scroll',onScroll,{passive:true});onScroll();
addEventListener('pointermove',e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2},{passive:true});
document.getElementById('start-walk').addEventListener('click',()=>scrollTo({top:innerHeight*.72,behavior:'smooth'}));
function openProduct(i){selected=i;const p=products[i];titleEl.textContent=p.name;descEl.textContent=p.desc;numberEl.textContent=String(i+1).padStart(2,'0')+' / 05';linkEl.href=p.url;panel.classList.add('open');hint.style.opacity='0'}
document.getElementById('panel-close').addEventListener('click',()=>panel.classList.remove('open'));
document.getElementById('panel-add').addEventListener('click',()=>{let n=Number(sessionStorage.getItem('rb-cart')||0)+1;sessionStorage.setItem('rb-cart',n);document.getElementById('cart-count').textContent=String(n).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);const t=document.getElementById('cart-toast');t.textContent='محصول به سبد نمایشی اضافه شد';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)});
document.getElementById('cart-count').textContent=String(Number(sessionStorage.getItem('rb-cart')||0)).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
document.getElementById('cart-open').addEventListener('click',()=>{const t=document.getElementById('cart-toast');t.textContent='سبد خرید در نسخه نمایشی است؛ اتصال فروشگاه در مرحله بعد انجام می‌شود.';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)});
const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();let downX=0,downY=0;
canvas.addEventListener('pointerdown',e=>{downX=e.clientX;downY=e.clientY});
canvas.addEventListener('pointerup',e=>{if(Math.hypot(e.clientX-downX,e.clientY-downY)>8)return;pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(clickable,false);if(hits.length)openProduct(hits[0].object.userData.product)});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);canvas.style.cursor=raycaster.intersectObjects(clickable,false).length?'pointer':'grab'}});
const clock=new THREE.Clock();let frame=0;
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();const desiredZ=13.8-scrollProgress*45;const desiredY=3.1+Math.sin(scrollProgress*Math.PI)*.38;camera.position.z+=(desiredZ-camera.position.z)*.055;camera.position.y+=(desiredY-camera.position.y)*.035;const desiredLookZ=camera.position.z-7.5;camera.lookAt(mouseX*.35,2.25-mouseY*.16,desiredLookZ);if(!reduced){camera.position.x+=(mouseX*(isMobile?.12:.35)-camera.position.x)*.025;camera.rotation.z=Math.sin(t*.25)*.0015;dust.rotation.y=t*.008;dust.position.y=Math.sin(t*.4)*.08;for(const child of scene.children){if(child.userData&&child.userData.lantern)child.rotation.y=Math.sin(t)*.04}}renderer.render(scene,camera);scrollProgress+=(targetProgress-scrollProgress)*.045;frame++;if(frame===12)loading.classList.add('done')}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?63:54;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.35:1.8));renderer.setSize(innerWidth,innerHeight)});
