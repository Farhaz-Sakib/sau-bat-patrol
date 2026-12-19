if(mobile){
 document.documentElement.classList.add('touch');
 const pad=$('pad'),stick=$('stick'),knob=stick.firstChild;
 document.querySelector('#intro h1').innerHTML='BAT<br><span>PATROL</span>';
 document.querySelector('#intro p').textContent='Tap a bat to shoot. Drag to look around. Use the left stick to move and turn.';
 document.querySelector('#intro small').textContent='Rotate your phone for a wider view';
 $('help').innerHTML='<div><b>BAT PATROL</b><h1>Paused</h1>Use the stick to move and turn. Tap a bat to shoot, or hold Fire and drag the view with another finger.<p>Choose Vehicles to drive. Hold Brake until stopped, then tap Exit. Shoot on foot.</p><p>Tap the large map to close it. Purple dots are bats.</p><button onclick="toggleHelp()">Resume</button> <button onclick="startNight()">Restart</button> <button id="home">Reset position</button></div>';
 $('home').onclick=()=>{reset();toggleHelp()};
 function key(code){onkeydown({code});keys[code]=false}
 let fingers=new Map(),lastMode=-1;
 function release(id){
  const f=fingers.get(id);if(!f)return;
  if(f.kind==='move'){keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=keys.ShiftLeft=false;knob.style.transform=''}
  if(f.kind==='fire'){held=false;keys.Space=false}
  fingers.delete(id)
 }
 function clearPad(){for(let id of fingers.keys())release(id);queuedShot=false;held=false;$('garage').hidden=true}
 function capture(el,kind,move,down){
  el.onpointerdown=e=>{if(e.pointerType==='mouse'&&el===canvas)return;e.preventDefault();if(!playing||finished||!$('help').hidden||!$('big').hidden)return;
   el.setPointerCapture(e.pointerId);let f={kind,x:e.clientX,y:e.clientY};fingers.set(e.pointerId,f);down?.(e,f);move?.(e,f)};
  el.onpointermove=e=>{let f=fingers.get(e.pointerId);if(f)move?.(e,f)};
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>release(e.pointerId)
 }
 capture(stick,'move',e=>{
  let b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,s=Math.max(1,Math.hypot(dx,dy)/36);
  dx/=s;dy/=s;knob.style.transform='translate('+dx+'px,'+dy+'px)';
  keys.KeyW=dy< -10;keys.KeyS=dy>10;keys.KeyA=dx< -12;keys.KeyD=dx>12;keys.ShiftLeft=dy< -29
 });
 const center=()=>aimAt({clientX:innerWidth/2,clientY:innerHeight/2});
 capture(canvas,'look',(e,f)=>{
  let dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;
  if(!dx&&!dy)return;
  if(!mode){yaw-=dx*.006;pitch=Math.max(-.45,Math.min(1.15,pitch-dy*.005))}else look-=dx*.006;
  center()
 },e=>{if(!mode&&!held){aimAt(e);queuedShot=true}});
 capture($('action'),'fire',null,()=>{if(mode)keys.Space=true;else{center();held=true;queuedShot=true}});
 $('ride').onclick=()=>{if(mode){key('KeyE');if(!mode)view=1}else $('garage').hidden=!$('garage').hidden};
 for(let b of pad.querySelectorAll('[data-key]'))b.onclick=()=>{clearPad();key(b.dataset.key);if(mode&&b.dataset.key.startsWith('Digit'))view=0};
 $('big').onclick=()=>key('KeyM');
 addEventListener('blur',clearPad);addEventListener('resize',()=>{clearPad();center()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!finished){clearPad();$('help').hidden=false}});
 window.syncPad=()=>{
  let hide=!playing||finished||!$('help').hidden||!$('big').hidden;
  if(hide!==pad.hidden){pad.hidden=hide;if(hide)clearPad()}
  if(mode!==lastMode){lastMode=mode;look=0;$('ride').textContent=mode?'Exit':'Vehicles';$('action').textContent=mode?'Brake':'Fire'}
 };
}
