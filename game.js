const mobile=matchMedia("(pointer:coarse)").matches || (navigator.maxTouchPoints>0 && !matchMedia("(hover:hover)").matches);
const T=THREE,$=id=>document.getElementById(id),[meshes,trees,blocks,edge]=DATA,scene=new T.Scene,cam=new T.PerspectiveCamera(64,1,.09,800),renderer=new T.WebGLRenderer({antialias:!mobile}),canvas=renderer.domElement;
document.body.prepend(canvas);function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}resize();onresize=resize;
const sky=new T.HemisphereLight(0xfffaff,0xc5c8ad,1.78),sun=new T.DirectionalLight(0xfff0cf,2.1);sun.position.set(-90,120,65);scene.add(sky,sun);scene.background=new T.Color(0xb8e2fa);scene.fog=new T.FogExp2(0xc9e1e7,.004);
const texture=new T.TextureLoader().load(mobile?'terrain.jpg':photo);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=mobile?1:4;
const surface=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),aerial=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
for(const [name,points,faces,mats] of meshes){
 let pos=[],rgb=[],uv=[],idx=[],tex=[];
 for(let [a,b,c,k] of faces){
 let [m,r,g,l]=mats[k];if(m.startsWith('DJI')){tex.push(a,b,c);continue}
 for(let i of [a,b,c]){let [x,y,z]=points[i];pos.push(x,y,z);rgb.push(r,g,l)}
 }
 function attr(g,n,v,s=3){g.setAttribute(n,new T.Float32BufferAttribute(v,s))}
 if(pos.length){let g=new T.BufferGeometry;attr(g,'position',pos);attr(g,'color',rgb);g.computeVertexNormals();scene.add(new T.Mesh(g,surface))}
 if(tex.length){let g=new T.BufferGeometry;attr(g,'position',points.flat());attr(g,'uv',points.flatMap(([x,y,z])=>[.5+x*1.435/1348,.5-z*1.435/896]),2);g.setIndex(tex);scene.add(new T.Mesh(g,aerial))}
}
const dummy=new T.Object3D;
function forest(geo,color,fn){let obj=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color,flatShading:true}),trees.length);trees.forEach(([x,z,h],i)=>{fn(x,z,h,i,obj);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)});scene.add(obj)}
forest(new T.CylinderGeometry(.16,.29,1,6),0x67462d,(x,z,h)=>{dummy.position.set(x,h/2,z);dummy.scale.set(1,h,1)});
for(let j=0;j<2;j++)forest(new T.IcosahedronGeometry(1,0),0xffffff,(x,z,h,i,obj)=>{let r=2.3+(i%9)*.16;dummy.position.set(x+j*1.3,h+j*1.8-.6,z);dummy.scale.set(r,r*.96,r);dummy.rotation.y=i;obj.setColorAt(i,new T.Color([0x417345,0x618545,0x497837,0x82a34b][(i+j)%4]))});
const box=new T.BoxGeometry(),mats={};
function part(group,x,y,z,w,h,d,c,geo=box){let m=new T.Mesh(geo,mats[c]??=new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m}
const types=['On foot','Hatchback','Motorcycle','Campus shuttle'],models=[],wheels=[],legs=[];
function person(g,y=0){part(g,0,y+1.14,0,.49,.65,.32,0x176779);part(g,0,y+1.66,0,.33,.37,.34,0xb87c54);part(g,0,y+1.83,.01,.36,.15,.38,0x21252f);part(g,0,y+1.14,.22,.36,.5,.19,0xe8952c);for(let a of [-1,1]){let l=part(g,a*.14,y+.44,0,.21,.8,.23,0x263e58);if(!y)legs.push(l);part(g,a*.31,y+1.12,-.05,.14,.58,.17,0xb87c54)}}
for(let i=0;i<4;i++){let g=new T.Group;let shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x09121c,transparent:true,opacity:.4,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set([.54,1.3,.6,1.55][i],[.46,2.6,1.4,4][i],1);shadow.position.y=.012;g.add(shadow);models.push(g);scene.add(g);wheels[i]=[];if(!i){person(g);continue}
let bike=i==2,bus=i==3,w=bike?.42:bus?2.34:1.86,d=bike?1.52:bus?6.6:4.05,c=[0,0xd8492b,0x1589bb,0xffb722][i];
part(g,0,.75,0,w,bike?.45:.76,d,c);part(g,0,.45,0,w+.04,.18,d+.05,0x222b35);
if(bike){person(g,.25);part(g,0,1.26,-.6,.88,.08,.12,0x252b33);part(g,0,2.01,0,.42,.36,.44,0x12263d)}
else{let h=bus?1.35:.67,L=bus?d-.16:2.65;part(g,0,1.12+h/2,.07,w-.12,h,L,0x27495d);part(g,0,1.15+h,.07,w,.13,L+.1,bus?0xfff6dc:c);
for(let a of [-1,1])for(let z=-L/2;z<=L/2+.001;z+=L/(bus?6:2))part(g,a*(w/2-.06),1.12+h/2,z+.07,.11,h,.12,c);
part(g,0,.73,d/2+.03,.54,.2,.06,0xf9f2c7)}
for(let a of [-1,1]){part(g,a*w*.35,.84,d/2+.03,w*.19,.2,.08,0x941c25);part(g,a*w*.35,.84,-d/2-.03,w*.2,.2,.08,0xfff5d1)}
for(let a of bike?[0]:[-1,1])for(let s of [-1,1]){let wheel=new T.Group;wheel.position.set(a*w*.47,bus?.49:.38,s*(bike?.88:d*.33));g.add(wheel);wheels[i].push(wheel);
for(let k=0;k<2;k++){let r=(bus?.5:.38)*(k?.57:1);part(wheel,0,0,0,r,k?.34:.31,r,k?0xaab6bc:0x171c23,new T.CylinderGeometry(1,1,1,16)).rotation.z=Math.PI/2}}
}
let x,z,yaw,v,mode=0,view=0,look=0,dusk=false,step=0,phase=0,msg='',until=0,keys={},park=null;
const {sin,cos,hypot}=Math,toX=a=>(a-674)/1.435,toZ=a=>(a-448)/1.435;
function reset(){x=toX(307);z=toZ(576);yaw=-1.433;look=v=0;park=null}reset();
function inside(p,x,z){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes}return yes}
const walls=blocks.map(p=>[p,Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]);
function solid(x,z){return walls.some(([p,a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d&&inside(p,x,z))}
function free(x,z,i=mode){let r=[.34,1,.48,1.22][i],L=[0,1.95,1,3.25][i];for(let u of [-L,0,L])for(let a of [-r,0,r]){let X=x+u*sin(yaw)+a*cos(yaw),Z=z+u*cos(yaw)-a*sin(yaw);if(!inside(edge,X,Z)||solid(X,Z))return false}return true}
function say(s){msg=s;until=performance.now()+2200}
function ride(i){if(!free(x,z,i))return say('Move to an open space');mode=i;park=null;v=look=0;say(types[i])}
function toggleHelp(){$('help').hidden=!$('help').hidden;keys={}}
onkeydown=e=>{if(!playing||finished)return;if(e.code=="KeyT"){startNight();return}let k=e.code;keys[k]=true;if(e.repeat)return;
if(k=='KeyH'||k=='Escape'){if(!$('big').hidden)$('big').hidden=true;else toggleHelp();return}
if(!$('help').hidden)return;
if(k=='KeyM'){$('big').hidden=!$('big').hidden;return}
if(/^Digit[123]$/.test(k))ride(+k.at(-1));
if(k=='KeyC')view=(view+1)%3;
if(k=='KeyR')reset();
if(k=='KeyT')step=0;
if(k=='KeyN'){dusk=!dusk;sky.intensity=dusk?.75:1.78;sun.intensity=dusk?.78:2.1;scene.background.set(dusk?0xde917f:0xb8e2fa);scene.fog.color.set(dusk?0xd69c92:0xc9e1e7)}
if(k=='KeyE'){if(Math.abs(v)>1)return say('Brake before switching');
if(mode){for(let a of [1,-1]){let X=x+cos(yaw)*a*1.95,Z=z-sin(yaw)*a*1.95;if(free(X,Z,0)){park={x,z,yaw,mode};x=X;z=Z;mode=v=0;return}}say('Find space to exit')}
else if(park&&hypot(x-park.x,z-park.z)<5){({x,z,yaw,mode}=park);park=null;v=0}else ride(1)}};
onkeyup=e=>keys[e.code]=false;onblur=()=>keys={};canvas.onmousemove=e=>{if(e.buttons)look-=e.movementX*.006};canvas.onmouseup=()=>look=0;

const stops=[[415,561,'Agriculture Pond'],[540,561,'Academic Building'],[745,520,'Administration'],[913,486,'Nazrul Hall'],[1097,352,'Student Centre'],[1123,194,'Second Gate'],[268,641,'First Gate']].map(([a,b,n])=>[toX(a),toZ(b),n]);
let beacon=new T.Group;scene.add(beacon);let ring=new T.Mesh(new T.TorusGeometry(3.8,.22,8,36),new T.MeshBasicMaterial({color:0xffbf19}));ring.rotation.x=Math.PI/2;beacon.add(ring);let arrow=new T.Mesh(new T.ConeGeometry(1,2,6),ring.material);arrow.rotation.z=Math.PI;beacon.add(arrow);
const chart=document.createElement('canvas');chart.width=1348;chart.height=896;const ctx=chart.getContext('2d');ctx.fillStyle='#15323a';ctx.fillRect(0,0,1348,896);ctx.translate(674,448);ctx.scale(1.435,1.435);
function shape(p,c){ctx.fillStyle=c;ctx.beginPath();for(let q of p)ctx.lineTo(...q);ctx.closePath();ctx.fill()}
shape(edge,'#82a777');for(let [n,p,f] of meshes)if(n=='Campus asphalt')for(let t of f)shape(t.slice(0,3).map(i=>[p[i][0],p[i][2]]),'#243441');
blocks.forEach((p,i)=>shape(p,i<3?'#308fb0':'#f7edd5'));
function map(el,large){let c=el.getContext('2d'),w=el.width,h=el.height;c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#15323a';c.fillRect(0,0,w,h);
let k=large?1:1.35;c.translate(w/2,h/2);c.scale(k,k);if(!large)c.translate(-x*1.435,-z*1.435);c.drawImage(chart,-674,-448);
for(let [i,[a,b,n]] of stops.entries()){if(!large)continue;c.fillStyle=i==step?'#ffca36':'white';c.beginPath();c.arc(a*1.435,b*1.435,9,0,7);c.fill();if(large){c.font='bold 19px system-ui';c.lineWidth=5;c.strokeStyle='#172e37';c.textAlign='center';c.strokeText(n,a*1.435,b*1.435-15);c.fillText(n,a*1.435,b*1.435-15)}}
for(let q of flock)if(q.g.visible){c.fillStyle='#a61ae0';c.beginPath();c.arc(q.g.position.x*1.435,q.g.position.z*1.435,4,0,7);c.fill()}c.translate(x*1.435,z*1.435);c.rotate(-yaw);c.lineWidth=3;c.strokeStyle='white';c.beginPath();c.moveTo(0,-15);c.lineTo(10,11);c.lineTo(0,6);c.lineTo(-10,11);c.closePath();c.fillStyle='#dd3727';c.fill();c.stroke();c.restore();c.fillStyle='white';c.font='bold 21px system-ui';c.fillText(large?'N ↑       M  ·  Close map':'N ↑',12,26)}
const flock=[],effects=[],aim=new T.Vector2(),ray=new T.Raycaster(),walls3=scene.children.filter(q=>q.isMesh),V=T.Vector3;
let queuedShot=false,playing=false,elapsed=0,score=0,cool=0,held=false,pitch=.22,roundTime=90,finished=false,sound,flashTime=0,streak=0;
function tone(a,b,time,vol=.065){
 if(!sound)return;let osc=sound.createOscillator(),gain=sound.createGain(),now=sound.currentTime;osc.type='triangle';osc.connect(gain);gain.connect(sound.destination);osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+time);gain.gain.setValueAtTime(vol,now);gain.gain.exponentialRampToValueAtTime(.0001,now+time);osc.start();osc.stop(now+time)}
const membrane=new T.Shape();
membrane.moveTo(0,.18);membrane.quadraticCurveTo(.55,.88,1.65,.53);membrane.quadraticCurveTo(1.22,.36,1.16,-.31);membrane.quadraticCurveTo(.88,.03,.67,-.47);membrane.quadraticCurveTo(.4,-.15,0,-.48);membrane.closePath();
const skin=new T.ShapeGeometry(membrane),purple=new T.MeshBasicMaterial({color:0x301644,side:T.DoubleSide}),outlineBat=new T.MeshBasicMaterial({color:0xee79ff,side:T.DoubleSide}),eye=new T.MeshBasicMaterial({color:0xffbd59}),orb=new T.SphereGeometry(.05,6,5);
function spawn(q,initial=false){
 let i=q.i,a=yaw+Math.PI+(initial&&i<6?(i-2.5)*.29:Math.random()*6.28),r=initial&&i<6?16+2*i:17+Math.random()*38;
 q.cx=x+sin(a)*r;q.cz=z+cos(a)*r;q.cy=initial&&i<6?5+i%3*2:5+Math.random()*12;q.phase=Math.random()*6;q.g.visible=true;q.wait=0}
for(let i=0;i<24;i++){
 let g=new T.Group;scene.add(g);
 part(g,0,0,0,.24,.43,.24,0x190e26,new T.IcosahedronGeometry(1,1));
 let wings=[];
 for(let a of [-1,1]){
 let side=new T.Group;side.scale.x=a;g.add(side);let w=new T.Group;wings.push(w);side.add(w);
 let wing=new T.Mesh(skin,purple),rim=new T.Mesh(skin,outlineBat);rim.scale.set(1.025,1.09,1);rim.position.z=-.02;w.add(wing,rim);
 part(g,a*.135,.38,0,.12,.4,.12,0x24132e,new T.ConeGeometry(1,1,5));
 let e=new T.Mesh(orb,eye);e.position.set(a*.094,.15,.22);g.add(e)}
 let q={i,g,wings};flock.push(q);spawn(q,true)}
const gun=new T.Group;gun.scale.setScalar(.72);cam.add(gun);scene.add(cam);
part(gun,0,0,0,.16,.15,.58,0x203145);part(gun,0,.07,-.08,.12,.06,.42,0x496681);part(gun,0,-.08,-.24,.15,.07,.27,0xd29835);
for(let a of [-1,1]){let stripe=new T.Mesh(box,new T.MeshBasicMaterial({color:0x60ffdf}));stripe.scale.set(.016,.03,.34);stripe.position.set(a*.081,.03,0);gun.add(stripe)}
let muzzle=new T.Mesh(new T.IcosahedronGeometry(.105,0),new T.MeshBasicMaterial({color:0xffec80}));muzzle.position.z=-.38;gun.add(muzzle);
const beamMat=new T.LineBasicMaterial({color:0xffed87}),burstMat=new T.MeshBasicMaterial({color:0xffcb42});
function fire(){
 if(mode||cool>0||finished)return;cool=.18;flashTime=.09;cam.updateMatrixWorld();ray.setFromCamera(aim,cam);
 let hit=null,range=90;
 for(const q of flock)if(q.g.visible){
 let p=q.g.position,d=ray.ray.origin.distanceTo(p);if(d<range&&ray.ray.distanceToPoint(p)<1.22&&ray.ray.direction.dot(p.clone().sub(cam.position))>0){hit=q;range=d}}
 ray.far=range;let cover=ray.intersectObjects(walls3,false)[0];if(cover){hit=null;range=cover.distance}
 let end=ray.ray.at(range,new V()),line=new T.Line(new T.BufferGeometry().setFromPoints([muzzle.getWorldPosition(new V()),end]),beamMat);scene.add(line);effects.push({g:line,t:.11});
 tone(480,39,.17,.15);
 if(hit){score++;streak++;hit.wait=2.3;hit.g.visible=false;tone(820,1530,.21);say('+'+100+'  •  '+(streak>1?streak+' in a row':'Bat tagged'));until=performance.now()+650;
 for(let i=0;i<10;i++){let g=new T.Mesh(orb,burstMat);g.position.copy(hit.g.position);g.scale.setScalar(3);scene.add(g);effects.push({g,t:.44,v:new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(7)})}
 }else streak=0}
function aimAt(e){aim.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);$('ret').style.left=e.clientX+'px';$('ret').style.top=e.clientY+'px'}
canvas.onmousemove=e=>{if(e.sourceCapabilities?.firesTouchEvents)return;aimAt(e);if(e.buttons&2){yaw-=e.movementX*.004;pitch=Math.max(-.4,Math.min(1.05,pitch-e.movementY*.003))}};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onmousedown=e=>{if(e.sourceCapabilities?.firesTouchEvents)return;aimAt(e);if(!e.button)held=true};
addEventListener('mouseup',()=>held=false);addEventListener('blur',()=>{held=false;if(playing&&!finished)$('help').hidden=false});
function startNight(){
 if(!sound)try{sound=new AudioContext()}catch{}sound?.resume();playing=true;finished=false;score=elapsed=streak=0;held=false;mode=0;view=1;cool=0;flashTime=0;until=0;reset();pitch=.22;keys={};flock.forEach(q=>spawn(q,true));$('intro').hidden=true;$('help').hidden=true;$('big').hidden=true;aim.set(0,0);$('ret').style.left='50%';$('ret').style.top='50%';tone(230,690,.4)}
function playNight(dt,t){
 if(!playing||finished)return;
 if(!$('big').hidden){held=false;return}
 elapsed+=realDelta;cool-=dt;flashTime-=dt;
 if(!mode&&view==1)cam.rotation.set(pitch,yaw,0,'YXZ');
 gun.visible=!mode;if(mobile)gun.scale.setScalar(innerWidth<innerHeight?.42:.62);gun.position.set((mobile&&innerWidth<innerHeight?.10:.195)+aim.x*.055,-.176+aim.y*.045,-.54+Math.max(0,flashTime)*.65);gun.rotation.set(aim.y*.39+.07,-aim.x*.53+.18,0);muzzle.visible=flashTime>0;
 $('ret').hidden=!!mode;canvas.style.cursor=mode?'auto':'none';
 for(let q of flock){
 if(q.wait>0){q.wait-=dt;if(q.wait<=0)spawn(q);continue}
 let a=elapsed*(.54+q.i%4*.08)+q.phase;
 q.g.position.set(q.cx+sin(a)*5,q.cy+sin(a*2)*1.7,q.cz+cos(a)*4);
 if(hypot(q.cx-x,q.cz-z)>72||solid(q.g.position.x,q.g.position.z)){spawn(q);continue}
 q.g.lookAt(cam.position);q.g.rotateZ(.17*sin(a));q.wings.forEach(w=>w.rotation.z=.72*sin(elapsed*13+q.phase))}
 if(held||keys.KeyF||queuedShot){fire();queuedShot=false}
 for(let i=effects.length-1;i>=0;i--){let e=effects[i];if(e.v)e.g.position.addScaledVector(e.v,dt);if((e.t-=dt)<0){scene.remove(e.g);if(!e.v)e.g.geometry.dispose();effects.splice(i,1)}}
 let left=Math.max(0,Math.ceil(roundTime-elapsed));$('goal').textContent=score*100+' pts  ·  '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');$('progress').textContent=score+' / 15 bats  ·  '+(mode?mobile?'Brake, then exit':'Stop and press E to fire on foot':mobile?'Tap a bat to fire':'Aim with mouse  ·  Click to fire');
 $('hint').textContent=t<until?msg:'';
 if(!left||score>=15){finished=true;held=false;$('intro').hidden=false;$('start').textContent='Play again';$('subtitle').textContent=(score>=15?'Mission complete':'Time up')+'  •  '+score+' bats  /  '+score*100+' points';tone(600,220,.5)}
}
sky.intensity=1.28;sun.intensity=1.25;scene.background.set(0xffb48c);scene.fog.color.set(0xebadc0);dusk=true;
scene.add(new T.AmbientLight(0xecdfff,.21));
function ready(){renderer.render(scene,cam);$('start').disabled=false;$('start').textContent='Start mission   →';$('bar').style.width='100%'}
$('start').onclick=startNight;



let last=0,realDelta=0;
function frame(t){if(mobile)window.syncPad?.();requestAnimationFrame(frame);let dt=Math.min(.05,(t-last)/1000);realDelta=(t-last)/1000;last=t;
if(!playing||finished||!$('help').hidden)return;
let throttle=+!!keys.KeyW-!!keys.KeyS,turn=+!!keys.KeyA-!!keys.KeyD;if($('big').hidden){const max=mode?[0,21,25,14][mode]:keys.ShiftLeft?6:3.2;
let target=throttle*max*(mode&&throttle<0?.38:1),rate=mode?(keys.Space?20:throttle?8:4):25;if(keys.Space)target=0;
v+=Math.sign(target-v)*Math.min(Math.abs(target-v),dt*rate);
let old=yaw;yaw+=turn*dt*(mode?Math.sign(v)*Math.min(Math.abs(v)*.42,mode==3?.91:1.65):2.25);if(!free(x,z))yaw=old;
let X=x-sin(yaw)*v*dt,Z=z-cos(yaw)*v*dt;if(free(X,Z)){x=X;z=Z}else v=0;
phase+=v*dt*2.8;legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*sin(phase)*.48*Math.min(1,Math.abs(v)));wheels[mode].forEach(q=>q.rotation.x-=v*dt*2.6)}
models.forEach((g,i)=>{g.visible=i==mode||i==park?.mode;if(i==mode){g.position.set(x,.14,z);g.rotation.y=yaw}else if(i==park?.mode){g.position.set(park.x,.14,park.z);g.rotation.y=park.yaw}});
let d=view==2?30:view==1?0:[5.8,9,7,13][mode],a=yaw+look;
for(let i=1;i<d;i+=.5)if(solid(x+sin(a)*i,z+cos(a)*i)){d=i-.6;break}
let first=d<1.6;if(first)models[mode].visible=false;
cam.position.set(x+sin(a)*d,first?[1.74,1.6,2,2.75][mode]:view==2?49:[3.1,4.6,3.6,6.4][mode],z+cos(a)*d);cam.lookAt(x-sin(a)*5,first?cam.position.y-.45:1.15,z-cos(a)*5);
beacon.visible=false;
$('mode').textContent=types[mode].toUpperCase();$('speed').textContent=Math.round(Math.abs(v)*3.6)+' km/h';$('hint').textContent=t<until?msg:mode?'':park&&hypot(x-park.x,z-park.z)<5?'E  ·  Get back in':'1  Car     /     2  Motorcycle     /     3  Shuttle';
playNight(dt,t);map($('mini'),false);if(!$('big').hidden)map($('big'),true);renderer.render(scene,cam)}
requestAnimationFrame(frame);




let loaded=setInterval(()=>{if(texture.image){clearInterval(loaded);ready()}},150);