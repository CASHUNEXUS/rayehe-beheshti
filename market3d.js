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
const stone=mat(0x927c5d),darkStone=mat(0x4b4534),wood=mat(0x493321),woodLight=mat(0x765033),gold=mat(0xc5a05c,.32,.6),floorMat=mat(0x66553e),cream=mat(0xd8c49b);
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
function bowl(parent,x,z,color,index){const g=new THREE.Group();g.position.set(x,.94,z);parent.add(g);const bowlMat=mat(index%2?0x8a6038:0x9a784b,.42);const body=new THREE.Mesh(new THREE.CylinderGeometry(.68,.53,.34,32,1,true),bowlMat);body.position.y=.12;body.castShadow=true;g.add(body);const rim=new THREE.Mesh(new THREE.TorusGeometry(.66,.055,8,36),gold);rim.rotation.x=Math.PI/2;rim.position.y=.29;g.add(rim);
 const pileMat=mat(color,.98);const count=isMobile?45:85;const geo=new THREE.SphereGeometry(.09,7,5);const inst=new THREE.InstancedMesh(geo,pileMat,count);const dummy=new THREE.Object3D();for(let i=0;i<count;i++){const r=Math.sqrt(Math.random())*.54,a=Math.random()*Math.PI*2;dummy.position.set(Math.cos(a)*r,.29+Math.random()*.16,Math.sin(a)*r);const s=.55+Math.random()*.85;dummy.scale.set(s,s*.7,s);dummy.rotation.set(Math.random(),Math.random(),Math.random());dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)}inst.castShadow=!isMobile;g.add(inst);return g}
function createStall(p,index){const group=new THREE.Group();group.position.set(p.x,0,p.z);scene.add(group);
 box(group,4.2,.35,2.4,wood,0,1.05,0);box(group,4.35,.15,2.52,gold,0,1.3,0,false);box(group,4,.9,2.2,woodLight,0,.53,0);
 for(let i=0;i<4;i++){box(group,.16,.7,.16,gold,-1.45+i*.96,.58,.98,false)}
 const back=box(group,4.3,2.4,.22,darkStone,0,2.55,-1.02);back.material=mat(index%2?0x394333:0x493a2b);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,10,40,Math.PI),gold);arch.position.set(0,3.65,-.88);arch.rotation.z=Math.PI;group.add(arch);
 for(let i=0;i<5;i++){const col=spiceColors[(index*2+i)%spiceColors.length];bowl(group,-1.55+i*.77,.05,col,index+i)}
 const sign=box(group,1.65,.43,.12,woodLight,0,3.45,-.82,false);
 const signText=makeLabel(p.name,0xe8d4ac);signText.position.set(0,3.45,-.73);group.add(signText);
 const hit=new THREE.Mesh(new THREE.BoxGeometry(4.8,4.3,3),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.set(0,2.2,0);hit.userData.product=index;group.add(hit);clickable.push(hit);
 // woven awning
 const awn=box(group,4.5,.14,1.8,index%2?mat(0x6d4932):mat(0x4b593b),0,3.8,.15);awn.rotation.x=-.1;
 for(let j=0;j<7;j++){const stripe=box(group,.035,.16,1.82,gold,-2.1+j*.7,3.82,.15,false);stripe.rotation.x=-.1}
 return group}
function makeLabel(text,color){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.clearRect(0,0,512,128);ctx.fillStyle='#f0dfbd';ctx.font='bold 48px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));return m}
function makeLantern(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const cage=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,.65,8,1,true),gold);g.add(cage);const glow=new THREE.PointLight(0xffb95c,22,8);glow.position.y=-.3;g.add(glow);const cap=new THREE.Mesh(new THREE.ConeGeometry(.29,.25,8),gold);cap.position.y=.45;g.add(cap);box(g,.035,.8,.035,gold,0,.8,0,false)}
// Long bazaar architecture
const floor=new THREE.Mesh(new THREE.PlaneGeometry(13,52),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.05,-10);floor.receiveShadow=true;scene.add(floor);
const ceiling=box(scene,12,.45,48,darkStone,0,7,-10,false);
for(let z=12;z>=-34;z-=7.5){makeArch(z);for(const x of [-5.7,5.7]){const pillar=box(scene,.48,6.4,.55,stone,x,3.2,z);const base=box(scene,.8,.35,.85,gold,x, .18,z);const cap=box(scene,.8,.28,.85,gold,x,6.25,z)}}
for(let z=10;z>=-32;z-=5.8){makeLantern(-2.2,5.7,z);makeLantern(2.2,5.7,z)}
// Side shop fronts, rugs and shelves
for(let side of [-1,1]){for(let z=10;z>=-32;z-=7.5){const x=side*5.1;box(scene,1.1,3.6,.4,wood,x,1.8,z);for(let y=1;y<3.2;y+=.85)box(scene,1.25,.12,.65,woodLight,x-side*.1,y,z-.3);}}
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
