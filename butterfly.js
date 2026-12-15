(()=> {
  const stops=[...document.querySelectorAll('[data-butterfly-stop]')];
  if(!stops.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const start=async()=>{
    const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js');
    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
    renderer.setSize(innerWidth,innerHeight);
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.domElement.id='rb-butterfly-canvas';
    renderer.domElement.setAttribute('aria-hidden','true');
    Object.assign(renderer.domElement.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'18',pointerEvents:'none'});
    document.body.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-innerWidth/100/2,innerWidth/100/2,innerHeight/100/2,-innerHeight/100/2,.1,100);
    camera.position.z=30;
    scene.add(new THREE.AmbientLight(0xffffff,2.0));
    const key=new THREE.DirectionalLight(0xffe6b1,2.7);key.position.set(-4,7,10);scene.add(key);
    const rim=new THREE.DirectionalLight(0xffffff,1.2);rim.position.set(5,-3,6);scene.add(rim);

    const butterfly=new THREE.Group();scene.add(butterfly);
    const gold=new THREE.MeshPhysicalMaterial({color:0xc9953e,metalness:.48,roughness:.27,clearcoat:1,clearcoatRoughness:.2,side:THREE.DoubleSide});
    const paleGold=new THREE.MeshPhysicalMaterial({color:0xf4d99a,metalness:.35,roughness:.3,side:THREE.DoubleSide});
    const dark=new THREE.MeshStandardMaterial({color:0x49321d,roughness:.48});
    const black=new THREE.MeshStandardMaterial({color:0x17130f,roughness:.2});

    function wingShape(side){
      const s=new THREE.Shape();
      s.moveTo(0,0);
      s.bezierCurveTo(side*.28,.42,side*.73,.83,side*1.03,.62);
      s.bezierCurveTo(side*1.32,.42,side*1.05,.03,side*.62,-.04);
      s.bezierCurveTo(side*.42,-.09,side*.2,-.04,0,0);
      return s;
    }
    function makeWing(side,upper){
      const pivot=new THREE.Group();pivot.position.set(side*.075,.13,0);butterfly.add(pivot);
      const shape=upper?wingShape(side):new THREE.Shape();
      if(!upper){shape.moveTo(0,0);shape.bezierCurveTo(side*.3,-.08,side*.7,-.18,side*.83,-.43);shape.bezierCurveTo(side*.95,-.7,side*.55,-.77,side*.34,-.53);shape.bezierCurveTo(side*.18,-.34,side*.1,-.12,0,0);}
      const geom=new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.018});
      const mesh=new THREE.Mesh(geom,upper?gold:paleGold);mesh.position.z=.04; pivot.add(mesh);
      const pts=upper?[
        [[0,0],[side*.3,.25],[side*.7,.56],[side*.99,.61]],
        [[0,0],[side*.42,.16],[side*.9,.27],[side*1.16,.35]],
        [[0,0],[side*.25,-.01],[side*.52,-.03],[side*.76,-.02]]
      ]:[
        [[0,0],[side*.22,-.18],[side*.52,-.43],[side*.8,-.52]],
        [[0,0],[side*.3,-.12],[side*.65,-.26],[side*.83,-.4]]
      ];
      pts.forEach((arr,i)=>{
        const curve=new THREE.CatmullRomCurve3(arr.map(p=>new THREE.Vector3(p[0],p[1],.09)));
        pivot.add(new THREE.Mesh(new THREE.TubeGeometry(curve,18,.006,5,false),i===0?paleGold:gold));
      });
      return pivot;
    }
    const leftUpper=makeWing(-1,true),rightUpper=makeWing(1,true);
    const leftLower=makeWing(-1,false),rightLower=makeWing(1,false);
    // Fuzzy thorax and tapered abdomen
    const thorax=new THREE.Mesh(new THREE.SphereGeometry(.115,20,16),dark);thorax.scale.set(1,1.18,1);butterfly.add(thorax);
    const abdomen=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.43,6,12),dark);abdomen.rotation.z=Math.PI/2;abdomen.position.set(0,-.32,0);abdomen.scale.set(.78,1,1);butterfly.add(abdomen);
    for(let i=0;i<5;i++){const band=new THREE.Mesh(new THREE.TorusGeometry(.065,.012,6,18),gold);band.rotation.y=Math.PI/2;band.position.set(0,-.16-i*.075,.008);butterfly.add(band);}
    const head=new THREE.Mesh(new THREE.SphereGeometry(.105,20,16),dark);head.position.set(0,.22,.02);butterfly.add(head);
    [-1,1].forEach(side=>{
      const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),black);eye.position.set(side*.075,.24,.085);butterfly.add(eye);
      const antenna=new THREE.QuadraticBezierCurve3(new THREE.Vector3(side*.035,.29,.02),new THREE.Vector3(side*.14,.55,.04),new THREE.Vector3(side*.27,.54,.04));
      butterfly.add(new THREE.Mesh(new THREE.TubeGeometry(antenna,16,.009,5,false),dark));
      for(let leg=0;leg<3;leg++){
        const x=side*(.04+leg*.035);
        const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,-.02,.02),new THREE.Vector3(side*(.13+leg*.035),-.17,.04),new THREE.Vector3(side*(.18+leg*.035),-.25,.04));
        butterfly.add(new THREE.Mesh(new THREE.TubeGeometry(curve,8,.009,5,false),dark));
      }
    });
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.82,40),new THREE.MeshBasicMaterial({color:0xe9c77f,transparent:true,opacity:.09,depthWrite:false}));glow.position.z=-.2;butterfly.add(glow);

    let targetX=0,targetY=0,visible=false,lastX=0,lastY=0,flight=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize(){
      renderer.setSize(innerWidth,innerHeight);
      camera.left=-innerWidth/200;camera.right=innerWidth/200;camera.top=innerHeight/200;camera.bottom=-innerHeight/200;camera.updateProjectionMatrix();
    }
    function locate(){
      const vh=innerHeight,center=vh*.52;let best=null,dist=Infinity;
      for(const el of stops){const r=el.getBoundingClientRect(),cy=r.top+r.height*.33,d=Math.abs(cy-center);if(r.bottom>0&&r.top<vh&&d<dist){dist=d;best={r,cy};}}
      if(!best){visible=false;return;}
      targetX=(best.r.left+best.r.width*.72-innerWidth/2)/100;
      targetY=(innerHeight/2-best.cy)/100;
      visible=true;
      butterfly.userData.perched=dist<vh*.105;
    }
    let scrollTick=false;
    function onScroll(){if(!scrollTick){scrollTick=true;requestAnimationFrame(()=>{locate();scrollTick=false;});}}
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{resize();locate();});
    locate();resize();
    const clock=new THREE.Clock();
    function render(){
      const t=clock.getElapsedTime(),dt=Math.min(clock.getDelta(),.04);
      flight+=dt;
      butterfly.position.x+=(targetX-butterfly.position.x)*.055;
      butterfly.position.y+=(targetY-butterfly.position.y)*.055;
      const dx=targetX-lastX,dy=targetY-lastY;
      const moving=Math.abs(dx)+Math.abs(dy)>.006;
      butterfly.rotation.z+=(THREE.MathUtils.clamp(-dx*.65,-.32,.32)-butterfly.rotation.z)*.035;
      butterfly.rotation.x=Math.sin(t*2.1)*.035;
      const flap=butterfly.userData.perched?.38:1;
      const beat=Math.sin(t*(butterfly.userData.perched?5.5:15))*flap;
      leftUpper.rotation.y=-.12-beat*.78;rightUpper.rotation.y=.12+beat*.78;
      leftLower.rotation.y=-.08-beat*.55;rightLower.rotation.y=.08+beat*.55;
      butterfly.position.y+=Math.sin(t*2.4)*(butterfly.userData.perched?.012:.035);
      butterfly.scale.setScalar(innerWidth<640?.72:1);
      renderer.domElement.style.opacity=visible?'1':'0';
      renderer.render(scene,camera);
      lastX=targetX;lastY=targetY;
      requestAnimationFrame(render);
    }
    render();
  };
  start().catch(err=>console.warn('3D butterfly could not start:',err));
})();