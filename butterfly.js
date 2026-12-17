(()=>{
  'use strict';
  const stops=[...document.querySelectorAll('[data-butterfly-stop]')];
  if(!stops.length) return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const butterfly=document.createElement('div');
  butterfly.id='rb-butterfly-live';
  butterfly.setAttribute('aria-hidden','true');
  butterfly.innerHTML=`
    <svg viewBox="0 0 200 160" role="presentation">
      <defs>
        <linearGradient id="monarchTop" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffcf75"/><stop offset=".48" stop-color="#ed812f"/><stop offset="1" stop-color="#b84420"/></linearGradient>
        <linearGradient id="monarchUnder" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#f8b65b"/><stop offset="1" stop-color="#d65b2b"/></linearGradient>
        <filter id="wingShadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5"/></filter>
      </defs>
      <g class="wing wing-left">
        <path class="wing-shadow" d="M99 77 C78 37 37 5 12 20 C-3 31 8 81 39 111 C58 129 82 113 99 91Z"/>
        <path class="wing-fill" d="M99 77 C78 37 37 5 12 20 C-3 31 8 81 39 111 C58 129 82 113 99 91Z"/>
        <path class="veins" d="M97 83 Q55 38 14 22 M87 77 Q51 68 10 54 M78 87 Q47 91 27 103 M69 96 Q58 113 45 116 M87 67 Q74 35 48 13"/>
        <path class="black-edge" d="M12 20 Q-3 31 8 81 Q20 109 39 111 M12 20 Q37 5 58 22"/>
        <g class="spots"><circle cx="18" cy="34" r="3.1"/><circle cx="13" cy="48" r="2.7"/><circle cx="17" cy="64" r="2.5"/><circle cx="24" cy="82" r="2.6"/><circle cx="35" cy="99" r="2.5"/><circle cx="47" cy="108" r="2.2"/></g>
      </g>
      <g class="wing wing-right">
        <path class="wing-shadow" d="M101 77 C122 37 163 5 188 20 C203 31 192 81 161 111 C142 129 118 113 101 91Z"/>
        <path class="wing-fill" d="M101 77 C122 37 163 5 188 20 C203 31 192 81 161 111 C142 129 118 113 101 91Z"/>
        <path class="veins" d="M103 83 Q145 38 186 22 M113 77 Q149 68 190 54 M122 87 Q153 91 173 103 M131 96 Q142 113 155 116 M113 67 Q126 35 152 13"/>
        <path class="black-edge" d="M188 20 Q203 31 192 81 Q180 109 161 111 M188 20 Q163 5 142 22"/>
        <g class="spots"><circle cx="182" cy="34" r="3.1"/><circle cx="187" cy="48" r="2.7"/><circle cx="183" cy="64" r="2.5"/><circle cx="176" cy="82" r="2.6"/><circle cx="165" cy="99" r="2.5"/><circle cx="153" cy="108" r="2.2"/></g>
      </g>
      <g class="lower-wings">
        <path d="M96 87 Q71 91 63 119 Q76 143 96 113Z" fill="url(#monarchUnder)" stroke="#29231e" stroke-width="3"/>
        <path d="M104 87 Q129 91 137 119 Q124 143 104 113Z" fill="url(#monarchUnder)" stroke="#29231e" stroke-width="3"/>
        <path d="M93 99L69 119 M107 99L131 119" stroke="#382820" stroke-width="2" fill="none"/>
      </g>
      <path d="M100 48 C94 64 94 99 100 121 C106 99 106 64 100 48Z" fill="#30251f"/>
      <circle cx="100" cy="47" r="7" fill="#30251f"/>
      <path d="M97 43 Q83 22 78 25 M103 43 Q117 22 122 25" fill="none" stroke="#30251f" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  const style=document.createElement('style');
  style.textContent=`
    #rb-butterfly-live{position:fixed;left:0;top:0;width:clamp(74px,10vw,112px);height:auto;z-index:19;pointer-events:none;opacity:0;will-change:transform;filter:drop-shadow(0 10px 12px rgba(0,0,0,.32));transform-origin:50% 50%;transition:opacity .45s}
    #rb-butterfly-live.visible{opacity:1}
    #rb-butterfly-live svg{display:block;width:100%;overflow:visible}
    #rb-butterfly-live .wing{transform-box:view-box;transform-origin:100px 83px;transform-style:preserve-3d}
    #rb-butterfly-live .wing-left{animation:rb-flap-left .24s ease-in-out infinite alternate}
    #rb-butterfly-live .wing-right{animation:rb-flap-right .24s ease-in-out infinite alternate}
    #rb-butterfly-live .wing-fill{fill:url(#monarchTop);stroke:#29231e;stroke-width:4;stroke-linejoin:round}
    #rb-butterfly-live .veins{fill:none;stroke:#34251e;stroke-width:2.1;stroke-linecap:round;opacity:.94}
    #rb-butterfly-live .black-edge{fill:none;stroke:#29231e;stroke-width:5;stroke-linecap:round}
    #rb-butterfly-live .spots circle{fill:#fff0d9;stroke:#30251f;stroke-width:1.2}
    #rb-butterfly-live .wing-shadow{fill:#000;opacity:.13;filter:url(#wingShadow)}
    #rb-butterfly-live.flying{filter:drop-shadow(0 14px 17px rgba(0,0,0,.4))}
    #rb-butterfly-live.perched .wing-left,#rb-butterfly-live.perched .wing-right{animation-duration:1.35s}
    #rb-butterfly-live.perched{filter:drop-shadow(0 5px 7px rgba(0,0,0,.25))}
    @keyframes rb-flap-left{from{transform:rotateY(0deg) rotateZ(-3deg)}to{transform:rotateY(66deg) rotateZ(5deg)}}
    @keyframes rb-flap-right{from{transform:rotateY(0deg) rotateZ(3deg)}to{transform:rotateY(-66deg) rotateZ(-5deg)}}
    @media(prefers-reduced-motion:reduce){#rb-butterfly-live .wing{animation:none!important}}
  `;
  document.head.appendChild(style);document.body.appendChild(butterfly);
  let current=-1,flightUntil=0,lastScroll=window.scrollY,velocity=0,scrollTimer=0;
  let x=innerWidth*.22,y=innerHeight*.36,tx=x,ty=y,angle=0,scale=innerWidth<640?.48:.68;
  function targetFor(el){
    const r=el.getBoundingClientRect();
    const px=clamp(Number(el.dataset.butterflyX||.22),.08,.92);
    const py=clamp(Number(el.dataset.butterflyY||.36),.12,.88);
    return {x:r.left+r.width*px,y:r.top+r.height*py};
  }
  function chooseStop(){
    const mid=innerHeight*.5;
    let best=-1,bestDist=Infinity;
    stops.forEach((el,i)=>{
      const r=el.getBoundingClientRect();
      if(r.bottom<=0||r.top>=innerHeight)return;
      const d=Math.abs(r.top+r.height*.46-mid);
      if(d<bestDist){best=i;bestDist=d;}
    });
    if(best<0)return;
    const p=targetFor(stops[best]);tx=p.x;ty=p.y;
    if(best!==current){current=best;flightUntil=performance.now()+1050;butterfly.classList.add('flying');butterfly.classList.remove('perched');}
  }
  function onScroll(){
    const delta=scrollY-lastScroll;lastScroll=scrollY;
    velocity=clamp(velocity*.55+delta*.45,-70,70);
    chooseStop();butterfly.classList.add('flying');butterfly.classList.remove('perched');
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{velocity=0;},180);
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{scale=innerWidth<640?.48:.68;chooseStop();},{passive:true});
  chooseStop();
  if(current<0){current=0;const p=targetFor(stops[0]);tx=p.x;ty=p.y;}
  x=tx;y=ty;butterfly.classList.add('visible','perched');
  let previous=performance.now();
  function frame(now){
    const dt=Math.min((now-previous)/1000,.05);previous=now;
    if(!reduce){
      x+=(tx-x)*Math.min(1,dt*5.2);y+=(ty-y)*Math.min(1,dt*5.2);
      const moving=now<flightUntil||Math.abs(velocity)>1.8;
      if(moving){butterfly.classList.add('flying');butterfly.classList.remove('perched');}
      else{butterfly.classList.remove('flying');butterfly.classList.add('perched');}
      const desired=clamp(-velocity*.006,-.55,.55);angle+=(desired-angle)*.08;
      const bob=moving?Math.sin(now*.012)*5:Math.sin(now*.002)*1.5;
      const s=scale*(moving?1.12:1);
      butterfly.style.transform=`translate3d(${x}px,${y+bob}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${s})`;
    }else{
      butterfly.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();