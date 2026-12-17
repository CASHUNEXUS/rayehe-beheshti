(()=>{
  const stops=[...document.querySelectorAll('[data-butterfly-stop]')];
  if(!stops.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const MODEL_URL='https://vinish-models.pages.dev/butterflies/monarch-butterfly.glb';
  const CREDIT='Monarch Butterfly by vinish.dev, CC BY 4.0 — https://vinish.dev/free-3d-models/';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  async function boot(){
    const THREE=await import('https://esm.sh/three@0.164.1');
    const {GLTFLoader}=await import('https://esm.sh/three@0.164.1/examples/jsm/loaders/GLTFLoader.js');

    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(innerWidth,innerHeight);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.15;
    renderer.domElement.id='rb-butterfly-canvas';
    Object.assign(renderer.domElement.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'18',pointerEvents:'none'});
    renderer.domElement.setAttribute('aria-hidden','true');
    document.body.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.1,100);
    camera.position.set(0,0,9);
    scene.add(new THREE.HemisphereLight(0xfff8e9,0x443b2d,2.1));
    const key=new THREE.DirectionalLight(0xffffff,2.8);key.position.set(-3,5,7);scene.add(key);
    const fill=new THREE.DirectionalLight(0xe4efff,1.15);fill.position.set(4,-2,5);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xffdca2,1.2);rim.position.set(0,3,-4);scene.add(rim);

    const root=new THREE.Group();scene.add(root);
    let mixer=null,actions={},current='',fallbackMode=false;
    const fallbackWings=[];
    let model=null;
    try{
      const gltf=await new GLTFLoader().loadAsync(MODEL_URL);
      model=gltf.scene;
      model.scale.setScalar(10);
      model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;if(o.material)o.material.side=THREE.DoubleSide;}});
      root.add(model);
      mixer=new THREE.AnimationMixer(model);
      gltf.animations.forEach(clip=>{actions[clip.name]=mixer.clipAction(clip);});
    }catch(error){
      console.warn('Monarch model could not be loaded; using local butterfly fallback.',error);
      fallbackMode=true;
      model=new THREE.Group();root.add(model);
      const dark=new THREE.MeshStandardMaterial({color:0x29221e,roughness:.72});
      const orange=new THREE.MeshPhysicalMaterial({color:0xe87932,roughness:.42,side:THREE.DoubleSide,clearcoat:.25});
      const cream=new THREE.MeshBasicMaterial({color:0xf7e9d5});
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.48,5,10),dark);body.rotation.x=Math.PI/2;model.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),dark);head.position.z=.31;model.add(head);
      for(const side of [-1,1]){
        for(const y of [.12,-.12]){
          const wing=new THREE.Group();
          wing.position.set(side*.035,y,.1);model.add(wing);
          fallbackWings.push({wing,side,y});
          const shape=new THREE.Shape();
          shape.moveTo(0,0);
          shape.bezierCurveTo(side*.18,.12,side*.48,.34,side*.68,.18);
          shape.bezierCurveTo(side*.84,-.04,side*.45,-.22,side*.06,-.12);
          shape.closePath();
          const surface=new THREE.Mesh(new THREE.ShapeGeometry(shape,20),orange);surface.position.z=.015;wing.add(surface);
          const vein=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
            new THREE.Vector3(0,0,.03),new THREE.Vector3(side*.2,.04,.03),
            new THREE.Vector3(side*.43,.12,.03),new THREE.Vector3(side*.64,.16,.03)
          ]),16,.006,5,false),dark);wing.add(vein);
          const spot=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),cream);spot.position.set(side*.53,.12,.035);wing.add(spot);
        }
        const antenna=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(side*.035,.05,.35),new THREE.Vector3(side*.12,.23,.39),new THREE.Vector3(side*.18,.28,.4)
        ),12,.006,5,false),dark);model.add(antenna);
      }
      model.scale.setScalar(1.05);
    }

    function play(name,fade=.25){
      if(fallbackMode){current=name;return;}
      if(!actions[name]) name=actions.Fly?'Fly':Object.keys(actions)[0];
      if(!name||current===name)return;
      const next=actions[name];next.reset().fadeIn(fade).play();
      if(actions[current])actions[current].fadeOut(fade);
      current=name;
    }

    function viewportWorld(){
      const h=2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.position.z;
      return {w:h*camera.aspect,h};
    }
    function targetFor(el,index){
      const vw=viewportWorld();
      const px=el.dataset.butterflyX?Number(el.dataset.butterflyX):.76;
      const py=el.dataset.butterflyY?Number(el.dataset.butterflyY):.38;
      return {x:(px-.5)*vw.w,y:(.5-py)*vw.h,z:-.15,scale:innerWidth<640?.72:.9,rotY:0,rotZ:0};
    }

    let target={x:-2,y:1,z:0,scale:.7,rotY:0,rotZ:0};
    let activeIndex=-1,flightUntil=0,scrolling=false,lastScroll=scrollY,scrollVelocity=0;
    const clock=new THREE.Clock();
    let pending=false;
    function locate(){
      const mid=innerHeight*.5;
      let best=-1,dist=Infinity;
      stops.forEach((el,i)=>{
        const r=el.getBoundingClientRect();
        const d=Math.abs((r.top+r.height*.48)-mid);
        if(r.bottom>0&&r.top<innerHeight&&d<dist){best=i;dist=d;}
      });
      if(best<0)return;
      const next=targetFor(stops[best],best);
      if(best!==activeIndex){
        activeIndex=best;
        flightUntil=performance.now()+1150;
        play('Fly',.16);
      }
      target=next;
    }
    function onScroll(){
      const delta=scrollY-lastScroll;lastScroll=scrollY;
      scrollVelocity=scrollVelocity*.62+delta*.38;
      scrolling=true;
      if(!pending){pending=true;requestAnimationFrame(()=>{locate();pending=false;});}
      clearTimeout(onScroll.timer);
      onScroll.timer=setTimeout(()=>{scrolling=false;scrollVelocity=0;},220);
    }
    addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',()=>{
      renderer.setSize(innerWidth,innerHeight);
      camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();locate();
    });
    locate();
    if(activeIndex<0){activeIndex=0;target=targetFor(stops[0],0);}
    root.position.set(target.x,target.y,target.z);
    root.scale.setScalar(target.scale);

    function animate(){
      requestAnimationFrame(animate);
      const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime,now=performance.now();
      const flying=now<flightUntil||(scrolling&&Math.abs(scrollVelocity)>1.2);
      if(mixer)mixer.update(dt);
      if(flying)play('Fly',.2);else play('Idle',.35);
      if(fallbackMode){
        const flap=Math.sin(t*(flying?18:5))*(flying?.78:.2);
        fallbackWings.forEach(({wing,side})=>{
          wing.rotation.z=side*(.18+flap);
          wing.rotation.x=flying?Math.sin(t*8)*.09:0;
        });
      }
      const ease=flying?.09:.12;
      root.position.x+=(target.x-root.position.x)*ease;
      root.position.y+=(target.y-root.position.y)*ease;
      root.position.z+=(target.z-root.position.z)*ease;
      root.position.y+=flying?Math.sin(t*7)*.075:Math.sin(t*2.1)*.012;
      const turn=clamp(-scrollVelocity*.0011,-.5,.5);
      root.rotation.y+=(turn-root.rotation.y)*.06;
      root.rotation.z+=((flying?Math.sin(t*5)*.1:0)-root.rotation.z)*.07;
      const wantedScale=target.scale*(flying?1.16:1);
      root.scale.setScalar(root.scale.x+(wantedScale-root.scale.x)*.07);
      camera.position.z+=( (flying?8.2:9)-camera.position.z)*.08;
      renderer.render(scene,camera);
    }
    animate();
    const credit=document.createElement('span');credit.className='sr-only';credit.textContent=CREDIT;document.body.appendChild(credit);
  }
  boot().catch(error=>console.error('Butterfly animation setup failed:',error));
})();