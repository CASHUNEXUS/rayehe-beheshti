(()=>{
  const css = document.createElement('style');
  css.textContent = `
  #rb-assistant-launch{position:fixed;left:24px;bottom:24px;z-index:9999;width:62px;height:62px;border:1px solid #e0c58d;border-radius:50%;background:linear-gradient(145deg,#d9bd86,#b49358);color:#1e281f;box-shadow:0 9px 28px #0004;display:grid;place-items:center;font-size:27px;cursor:grab;touch-action:none;user-select:none;transition:box-shadow .2s}
  #rb-assistant-launch:active{cursor:grabbing;box-shadow:0 13px 35px #0005}
  #rb-assistant-launch .rb-pulse{position:absolute;inset:-5px;border:1px solid #c5a66b;border-radius:50%;opacity:.5;animation:rbPulse 2.2s infinite;pointer-events:none}
  @keyframes rbPulse{0%{transform:scale(.9);opacity:.55}100%{transform:scale(1.28);opacity:0}}
  #rb-assistant-panel{position:fixed;left:24px;bottom:100px;width:min(350px,calc(100vw - 32px));height:430px;background:#fffdf8;z-index:9998;box-shadow:0 15px 50px #0003;border:1px solid #ddd4c1;display:none;flex-direction:column;font-family:Vazirmatn,sans-serif}
  #rb-assistant-panel.rb-open{display:flex}
  #rb-assistant-panel .rb-head{background:#263329;color:#fff;padding:17px;display:flex;justify-content:space-between;align-items:center}
  #rb-assistant-panel .rb-head b{font-size:14px}
  #rb-assistant-panel .rb-head small{display:block;color:#d9c79f;font-size:10px;margin-top:4px}
  #rb-assistant-panel .rb-close{border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer}
  #rb-assistant-panel .rb-body{padding:15px;overflow:auto;flex:1;font-size:12px;line-height:2;color:#333}
  #rb-assistant-panel .rb-bubble{padding:10px 12px;background:#f0ede4;margin:8px 0;max-width:92%;border-radius:2px}
  #rb-assistant-panel .rb-bubble.rb-user{background:#e5eadf;margin-right:auto}
  #rb-assistant-panel .rb-form{display:flex;border-top:1px solid #e5dfd2}
  #rb-assistant-panel .rb-form input{flex:1;min-width:0;border:0;padding:13px;background:#fffdf8;font:inherit;font-size:12px;outline:0}
  #rb-assistant-panel .rb-form button{border:0;background:#c5a66b;color:#1e281f;padding:0 17px;cursor:pointer;font:inherit;font-size:12px}
  @media(max-width:640px){#rb-assistant-launch{width:58px;height:58px;left:18px;bottom:18px}#rb-assistant-panel{left:16px;bottom:88px}}
  `;
  document.head.appendChild(css);
  const panel=document.createElement('section');
  panel.id='rb-assistant-panel';
  panel.setAttribute('aria-label','دستیار رایحه بهشتی');
  panel.innerHTML='<div class="rb-head"><div><b>دستیار رایحه بهشتی</b><small>راهنمای انتخاب محصولات</small></div><button class="rb-close" aria-label="بستن">×</button></div><div class="rb-body" id="rb-assistant-body"><div class="rb-bubble">سلام! خوش اومدید 🌿 برای چه غذایی دنبال ادویه هستید یا چه محصولی می‌خواهید پیدا کنید؟</div></div><form class="rb-form"><input id="rb-assistant-input" placeholder="پیامتان را بنویسید..." autocomplete="off"><button type="submit">ارسال</button></form>';
  document.body.appendChild(panel);
  const btn=document.createElement('button');
  btn.id='rb-assistant-launch';btn.type='button';btn.setAttribute('aria-label','باز کردن دستیار هوشمند');
  btn.innerHTML='<span class="rb-pulse"></span><span aria-hidden="true">✧</span>';
  document.body.appendChild(btn);
  const saved=localStorage.getItem('rb-assistant-position');
  if(saved){try{const p=JSON.parse(saved);btn.style.left=p.left+'px';btn.style.top=p.top+'px';btn.style.bottom='auto'}catch(e){}}
  const toggle=()=>panel.classList.toggle('rb-open');
  btn.addEventListener('pointerdown',e=>{btn.dataset.startX=e.clientX;btn.dataset.startY=e.clientY;btn.dataset.dragged='0';btn.setPointerCapture(e.pointerId)});
  btn.addEventListener('pointermove',e=>{
    if(!btn.hasPointerCapture(e.pointerId))return;
    const dx=e.clientX-Number(btn.dataset.startX),dy=e.clientY-Number(btn.dataset.startY);
    if(Math.abs(dx)+Math.abs(dy)<8)return;
    btn.dataset.dragged='1';
    const r=btn.getBoundingClientRect(),w=r.width,h=r.height;
    const left=Math.max(8,Math.min(innerWidth-w,r.left+dx));
    const top=Math.max(8,Math.min(innerHeight-h,r.top+dy));
    btn.style.left=left+'px';btn.style.top=top+'px';btn.style.bottom='auto';
    btn.dataset.startX=e.clientX;btn.dataset.startY=e.clientY;
  });
  btn.addEventListener('pointerup',()=>{if(btn.dataset.dragged==='1'){const r=btn.getBoundingClientRect();localStorage.setItem('rb-assistant-position',JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}))}else toggle()});
  btn.addEventListener('pointercancel',()=>{if(btn.dataset.dragged==='1'){const r=btn.getBoundingClientRect();localStorage.setItem('rb-assistant-position',JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}))}});
  panel.querySelector('.rb-close').addEventListener('click',()=>panel.classList.remove('rb-open'));
  panel.querySelector('form').addEventListener('submit',e=>{
    e.preventDefault();const input=panel.querySelector('input'),v=input.value.trim();if(!v)return;
    const body=panel.querySelector('.rb-body'),user=document.createElement('div'),reply=document.createElement('div');
    user.className='rb-bubble rb-user';user.textContent=v;
    reply.className='rb-bubble';reply.textContent='ممنون از پرسشتون! در نسخه نهایی، دستیار بر اساس موجودی و مشخصات واقعی محصولات رایحه بهشتی راهنمایی‌تون می‌کنه. فعلاً این بخش نمونه نمایشی است.';
    body.append(user,reply);input.value='';body.scrollTop=body.scrollHeight;
  });
  window.toggleChat=toggle;
})();