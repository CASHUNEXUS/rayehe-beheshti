(()=> {
  const stops=[...document.querySelectorAll('[data-butterfly-stop]')];
  if(!stops.length) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const MODEL_URL='https://vinish-models.pages.dev/butterflies/monarch-butterfly.glb';
  const CREDIT='Monarch Butterfly by vinish.dev, CC BY 4.0 — https://vinish.dev/free-3d-models/';
  const boot=async()=>{
    const THREE=await import('https://esm.sh/three@0.164.1');
    const {GLTFLoader}=await import('https://esm.sh/three@0.164.1/examples/jsm/loaders/GLTFLoader.js');
    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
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
    let mixer=null,actions={},current='Idle',model=null,loaded=false;
    const loader=new GLTFLoader();
    let fallbackWings=[],fallbackMode=false;
    let gltf=null;
    try { gltf=await loader.loadAsync(MODEL_URL); } catch(loadError) { console.warn('Remote GLB failed; showing local 3D butterfly fallback.',loadError); }
    if(gltf){
      model=gltf.scene; model.scale.setScalar(10); model.rotation.set(0,0,0);
      model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;if(o.material)o.material.side=THREE.DoubleSide;}});
      root.add(model); mixer=new THREE.AnimationMixer(model);
      gltf.animations.forEach(clip=>{actions[clip.name]=mixer.clipAction(clip);});
    } else {
      fallbackMode=true; model=new THREE.Group(); root.add(model);
      const bodyMat=new THREE.MeshStandardMaterial({color:0x29221e,roughness:.72});
      const wingMat=new THREE.MeshPhysicalMaterial({color:0xe87932,roughness:.42,side:THREE.DoubleSide,clearcoat:.25});
      const veinMat=new THREE.MeshStandardMaterial({color:0x201c1a,roughness:.55});
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.52,5,10),bodyMat);body.rotation.x=Math.PI/2;model.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),bodyMat);head.position.z=.37;model.add(head);
      for(const side of [-1,1]){
        const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0x080808}));eye.position.set(side*.085,.035,.43);model.add(eye);
        for(const y of [.13,-.13]){
          const wing=new THREE.Group();wing.position.set(side*.045,y,.12);model.add(wing);fallbackWings.push({wing,side,y});
          const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(side*.22,.12,side*.56,.36,side*.72,.19);sh.bezierCurveTo(side*.9,-.04,side*.48,-.22,side*.08,-.12);sh.closePath();
          const mesh=new THREE.Mesh(new THREE.ShapeGeometry(sh,18),wingMat);mesh.position.z=.02;wing.add(mesh);
          const vein=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,.035),new THREE.Vector3(side*.22,.04,.035),new THREE.Vector3(side*.48,.12,.035),new THREE.Vector3(side*.68,.17,.035)]),16,.008,5,false),veinMat);wing.add(vein);
          const spots=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:0xf7e9d5}));spots.position.set(side*.56,.13,.04);wing.add(spots);
        }
        const antenna=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(side*.04,.07,.45),new THREE.Vector3(side*.15,.28,.48),new THREE.Vector3(side*.2,.32,.5)),12,.008,5,false),bodyMat);model.add(antenna);
      }
      model.scale.setScalar(1.05);
    }
    const play=(name,fade=.25)=>{
      if(fallbackMode){current=name;return;}
      if(!actions[name]||current===name)return;
      const next=actions[name];next.reset().fadeIn(fade).play();
      if(actions[current])actions[current].fadeOut(fade);
      current=name;
    };
    play('Idle',0); loaded=true;

    // Small initial, almost-flat pose, then a depth-rich lift as scrolling begins.
    let target={x:-2.1,y:1.15,z:-.15,scale:.82,rotY:0,rotZ:0};
    let from={...target},started=performance.now(),flightProgress=0,lastIndex=-1;
    let activeIndex=0,flightUntil=0,scrolling=false,lastScroll=scrollY,scrollVelocity=0;
    const clock=new THREE.Clock();
    const vmin=(v,a,b)=>Math.max(a,Math.min(b,v));
    function viewportWorld(){
      const hh=2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.position.z;
      return {w:hh*camera.aspect,h:hh};
    }
    function targetFor(el,index){
      const r=el.getBoundingClientRect(),vw=viewportWorld();
      const px=el.dataset.butterflyX?Number(el.dataset.butterflyX):.22;
      const py=el.dataset.butterflyY?Number(el.dataset.butterflyY):.37;
      const x=(px-.5)*vw.w;
      const y=(.5-py)*vw.h;
      return {x,y,z:-.18,scale:innerWidth<640?.66:.88,rotY:0,rotZ:0};
    }
    function locate(){
      const mid=innerHeight*.5;
      let best=-1,dist=Infinity;
      stops.forEach((el,i)=>{const r=el.getBoundingClientRect();const d=Math.abs((r.top+r.height*.48)-mid);if(r.bottom>0&&r.top<innerHeight&&d<dist){best=i;dist=d;}});
      if(best<0)return;
      if(best!==activeIndex){
        from={x:root.position.x,y:root.position.y,z:root.position.z,scale:root.scale.x,rotY:root.rotation.y,rotZ:root.rotation.z};
        activeIndex=best;target=targetFor(stops[best],best);
        flightUntil=performance.now()+1050;
        play('Fly',.18);
      }else target=targetFor(stops[best],best);
    }
    let scrollPending=false;
    function onScroll(){
      const now=performance.now(),delta=scrollY-lastScroll;
      scrollVelocity=scrollVelocity*.65+delta*.35;lastScroll=scrollY;scrolling=true;
      if(!scrollPending){scrollPending=true;requestAnimationFrame(()=>{locate();scrollPending=false;});}
      clearTimeout(onScroll.timer);onScroll.timer=setTimeout(()=>{scrolling=false;},180);
    }
    addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();locate();});
    locate();
    root.position.set(target.x,target.y,target.z);root.scale.setScalar(target.scale);

    function animate(){
      requestAnimationFrame(animate);
      const dt=Math.min(clock.getDelta(),.04),now=performance.now(),t=clock.elapsedTime;
      if(mixer)mixer.update(dt);\n      if(fallbackMode){const flap=Math.sin(t* (flying?17:5))*(flying?.75:.22);fallbackWings.forEach(({wing,side,y})=>{wing.rotation.z=side*(.16+flap);wing.rotation.x=flying?Math.sin(t*8)*.08:0;});}
      const flying=now<flightUntil||scrolling&&Math.abs(scrollVelocity)>1.2;
      if(flying)play('Fly',.22);else play('Idle',.38);
      const ease=flying?.075:.11;
      root.position.x+=(target.x-root.position.x)*ease;
      root.position.y+=(target.y-root.position.y)*ease;
      root.position.z+=(target.z-root.position.z)*ease;
      const flightLift=flying?Math.sin(t*7)*.10:Math.sin(t*2.2)*.018;
      root.position.y+=flightLift;
      const turn=vmin(-scrollVelocity*.0012,-.55,.55);
      root.rotation.y+=(turn-root.rotation.y)*.055;
      root.rotation.z+=((flying?Math.sin(t*5)*.11:0)-root.rotation.z)*.07;
      const desiredScale=target.scale*(flying?1.13:1);
      const s=root.scale.x+(desiredScale-root.scale.x)*.06;
      root.scale.setScalar(s);
      // A subtle perspective pop while the butterfly travels between panels.
      camera.position.z+=((flying?8.35:9)-camera.position.z)*.08;
      renderer.render(scene,camera);
    }
    animate();
    const credit=document.createElement('span');credit.className='sr-only';credit.textContent=CREDIT;document.body.appendChild(credit);
  };
  boot().catch(err=>{console.error('Butterfly 3D setup failed:',err); const note=document.createElement('div');note.style.cssText='position:fixed;bottom:8px;left:8px;z-index:9999;color:transparent;pointer-events:none';document.body.appendChild(note);});
})();