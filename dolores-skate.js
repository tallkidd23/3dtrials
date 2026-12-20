(function(){
'use strict';
const SB='env(safe-area-inset-bottom)',ST_='env(safe-area-inset-top)';
const S={on:false,x:0,z:0,psi:0,v:0,y:0,vy:0,air:false,airT:0,view:'chase',bail:0,tuck:0,push:0,brake:0,left:0,right:0,jumpReq:0,top:0,steer:0,trick:0,trickT:0,sync:0};
let best=0;
try{best=+localStorage.getItem('lcSkateTop')||0;}catch(e){}
const keysDown={};
window.__lcSkate=null;

/* ---------- models ---------- */
function lam(c){return new THREE.MeshLambertMaterial({color:c});}
function mkBoard(){
  const g=new THREE.Group();
  const deck=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.03,0.85),lam(0x1b1b1f));deck.position.y=0.1;g.add(deck);
  const art=new THREE.Mesh(new THREE.BoxGeometry(0.262,0.006,0.852),lam(0xff7a2a));art.position.y=0.083;g.add(art);
  [-1,1].forEach(s=>{
    const k=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.03,0.13),lam(0x1b1b1f));
    k.position.set(0,0.118,s*0.46);k.rotation.x=-s*0.35;g.add(k);
    const tr=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.03,0.05),lam(0x9a9a9a));tr.position.set(0,0.068,s*0.28);g.add(tr);
    [-1,1].forEach(w=>{
      const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.036,0.036,0.045,10),lam(0xf2f2f2));
      wh.rotation.z=Math.PI/2;wh.position.set(w*0.13,0.036,s*0.28);g.add(wh);
    });
  });
  return g;
}
window.__lcMkBoard=mkBoard;
function mkRider(){
  const g=new THREE.Group();
  const board=mkBoard();g.add(board);
  const lean=new THREE.Group();g.add(lean);
  const skin=lam(0xe0b48a),shirt=lam(0x2a6fd0),pants=lam(0x2a3550),shoe=lam(0xf2f2f2),hel=lam(0xd32f2f);
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);lean.add(o);return o;};
  [-1,1].forEach(s=>{
    add(new THREE.BoxGeometry(0.12,0.55,0.12),pants,0,0.42,s*0.25).rotation.x=-s*0.22;
    add(new THREE.BoxGeometry(0.2,0.07,0.12),shoe,0.03,0.14,s*0.27);
  });
  add(new THREE.BoxGeometry(0.2,0.55,0.4),shirt,0,0.92,0);
  add(new THREE.SphereGeometry(0.13,10,8),skin,0.02,1.4,0);
  const h=add(new THREE.SphereGeometry(0.15,10,8,0,Math.PI*2,0,Math.PI/2),hel,0.02,1.43,0);
  [-1,1].forEach(s=>{
    add(new THREE.BoxGeometry(0.08,0.08,0.5),skin,0,1.05,s*0.34).rotation.x=s*0.35;
  });
  g.userData.board=board;g.userData.lean=lean;
  return g;
}
let rider=null;

/* ---------- ui ---------- */
function mk(txt,css){
  const e=document.createElement('div');
  e.className='btn';
  e.style.cssText='position:fixed;z-index:8;display:none;pointer-events:auto;'+css;
  e.textContent=txt;
  document.body.appendChild(e);
  ['touchstart','touchmove','touchend','mousedown','pointerdown'].forEach(t=>e.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
  return e;
}
const round='border-radius:50%;font-weight:bold;';
const bSkate=mk('SKATE','left:16px;bottom:calc(200px + '+SB+');width:64px;height:64px;font-size:12px;'+round+'background:#ff7a2acc;color:#1a0e08;border-color:#ffd0a8;');
const bHill=mk('HILL','left:16px;bottom:calc(280px + '+SB+');width:64px;height:64px;font-size:12px;'+round+'background:#d32f2fcc;color:#fff;border-color:#ffb0a8;');
const bPush=mk('PUSH','right:14px;bottom:calc(30px + '+SB+');width:92px;height:92px;font-size:15px;'+round+'background:#2e9e4a;color:#fff;border-color:#9ff0b0;');
const bTuck=mk('TUCK','right:114px;bottom:calc(30px + '+SB+');width:76px;height:76px;font-size:13px;'+round+'background:#2a6fd0;color:#fff;border-color:#a8c8ff;');
const bJump=mk('JUMP','right:14px;bottom:calc(134px + '+SB+');width:76px;height:76px;font-size:13px;'+round+'background:#8e24aa;color:#fff;border-color:#e0b0f0;');
const bBrake=mk('BRAKE','right:100px;bottom:calc(118px + '+SB+');width:68px;height:68px;font-size:12px;'+round+'background:#b8372f;color:#fff;border-color:#ffb0a8;');
const bLeft=mk('\u25C0','left:14px;bottom:calc(30px + '+SB+');width:84px;height:84px;font-size:30px;'+round);
const bRight=mk('\u25B6','left:112px;bottom:calc(30px + '+SB+');width:84px;height:84px;font-size:30px;'+round);
const bOff=mk('GET OFF','left:10px;top:calc(10px + '+ST_+');height:40px;border-radius:20px;padding:0 14px;');
const bView=mk('VIEW','left:96px;top:calc(10px + '+ST_+');height:40px;border-radius:20px;padding:0 14px;');
const hud=document.createElement('div');
hud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(14px + '+ST_+');z-index:8;display:none;color:#fff;font:bold 20px monospace;text-shadow:0 2px 6px #000;pointer-events:none;text-align:center;line-height:1.2';
document.body.appendChild(hud);
const msg=document.createElement('div');
msg.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(86px + '+ST_+');z-index:8;display:none;color:#fff;background:#000a;border-radius:10px;padding:6px 14px;font:bold 14px monospace;pointer-events:none;text-align:center;max-width:84vw';
document.body.appendChild(msg);
let msgUntil=0;
function say(t,ms){msg.textContent=t;msg.style.display='block';msgUntil=performance.now()+(ms||1800);}
function hold(e,flag){
  const on=ev=>{S[flag]=1;try{e.setPointerCapture(ev.pointerId);}catch(x){}};
  const off=()=>{S[flag]=0;};
  e.addEventListener('pointerdown',on);
  e.addEventListener('pointerup',off);
  e.addEventListener('pointercancel',off);
}
hold(bPush,'push');hold(bTuck,'tuck');hold(bBrake,'brake');hold(bLeft,'left');hold(bRight,'right');
bJump.addEventListener('pointerdown',()=>{S.jumpReq=1;});
window.addEventListener('keydown',e=>{keysDown[e.code]=1;if(S.on&&e.code==='Space')S.jumpReq=1;});
window.addEventListener('keyup',e=>{keysDown[e.code]=0;});

/* ---------- sound ---------- */
let ac=null,roll=null;
function actx(){
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
  return ac;
}
function rollStart(){
  const a=actx();
  if(!a||roll)return;
  try{
    const buf=a.createBuffer(1,a.sampleRate,a.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const src=a.createBufferSource();src.buffer=buf;src.loop=true;
    const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=400;bp.Q.value=0.8;
    const g=a.createGain();g.gain.value=0;
    src.connect(bp);bp.connect(g);g.connect(a.destination);src.start();
    roll={src:src,bp:bp,g:g};
  }catch(e){}
}
function rollSet(v,air){
  if(!roll||!ac)return;
  roll.g.gain.setTargetAtTime(air?0:Math.min(0.14,Math.abs(v)*0.01),ac.currentTime,0.05);
  roll.bp.frequency.setTargetAtTime(300+Math.abs(v)*45,ac.currentTime,0.05);
}
function rollStop(){
  if(roll){try{roll.src.stop();}catch(e){}roll=null;}
}
function tone(f0,f1,dur,type,vol){
  const a=actx();
  if(!a)return;
  try{
    const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.02);
  }catch(e){}
}

/* ---------- mount / dismount ---------- */
const hideIds=['bTime','bRun','bBino'];
function hideTheirs(on){
  hideIds.forEach(id=>{const e=document.getElementById(id);if(e)e.style.visibility=on?'hidden':'';});
}
function showRideUI(on){
  const d=on?'flex':'none';
  [bPush,bTuck,bJump,bBrake,bLeft,bRight,bOff,bView].forEach(b=>{b.style.display=d;});
  hud.style.display=on?'block':'none';
}
function mount(x,z,psi){
  if(!rider){rider=mkRider();scene.add(rider);rider.rotation.order='YXZ';}
  rider.visible=true;
  S.on=true;S.x=x;S.z=z;S.psi=psi;S.v=0;S.y=0;S.vy=0;S.air=false;S.bail=0;S.steer=0;S.trick=0;S.sync=0;
  S.top=0;
  hideTheirs(true);showRideUI(true);
  bSkate.style.display='none';bHill.style.display='none';
  rollStart();
  say('Hold PUSH to roll. Hold TUCK to go fast. JUMP to ollie!',3200);
}
function dismount(){
  if(!S.on)return;
  S.on=false;
  rollStop();
  if(rider)rider.visible=false;
  window.__lcSkate=null;
  if(S.top>best){best=S.top;try{localStorage.setItem('lcSkateTop',String(best));}catch(e){}}
  camera.fov=65;camera.updateProjectionMatrix();
  setCamWorld(S.x,hAt(S.x,S.z)+1.7,S.z);
  camera.rotation.set(0,S.psi,0);
  hideTheirs(false);showRideUI(false);
}
function camPsiFromView(){
  const d=new THREE.Vector3();
  camera.getWorldDirection(d);
  return Math.atan2(-d.x,-d.z);
}
function setCamWorld(x,y,z){
  const p=new THREE.Vector3(x,y,z);
  if(camera.parent&&camera.parent!==scene)camera.parent.worldToLocal(p);
  camera.position.copy(p);
}
bSkate.addEventListener('click',()=>{
  const p=new THREE.Vector3();
  camera.getWorldPosition(p);
  mount(p.x,p.z,camPsiFromView());
});
const SPOTS=[
  {n:'Top of Dolores St',x:-94,z:248},
  {n:'Top of Church St',x:88,z:248}
];
let spotIdx=0;
bHill.addEventListener('click',()=>{
  const sp=SPOTS[spotIdx%SPOTS.length];spotIdx++;
  mount(sp.x,sp.z,0);
  say('HILL BOMB! '+sp.n+'. Hold TUCK and let it fly!',3500);
});
bOff.addEventListener('click',dismount);
bView.addEventListener('click',()=>{S.view=S.view==='chase'?'first':'chase';say(S.view==='chase'?'Chase view':'Rider view',1200);});

/* ---------- physics + camera ---------- */
function startBail(){
  if(S.bail>0)return;
  S.bail=1.8;
  S.v*=0.6;
  S.air=false;S.y=0;S.vy=0;
  say('WIPEOUT!',1800);
  tone(120,40,0.4,'sawtooth',0.14);
}
const shk=new THREE.Vector3();
function ride(dt,now){
  const k=keysDown;
  const gas=S.push||k.ArrowUp||k.KeyW,br=S.brake||k.ArrowDown||k.KeyS,tuck=S.tuck||k.ShiftLeft||k.ShiftRight;
  let st=(S.left||k.ArrowLeft||k.KeyA?1:0)-(S.right||k.ArrowRight||k.KeyD?1:0);
  S.steer+=(st-S.steer)*Math.min(1,dt*8);
  const f={x:-Math.sin(S.psi),z:-Math.cos(S.psi)};
  const e=0.7;
  const sl=(hAt(S.x+f.x*e,S.z+f.z*e)-hAt(S.x-f.x*e,S.z-f.z*e))/(2*e);
  if(S.bail>0){
    S.bail-=dt;
    S.v*=Math.max(0,1-1.6*dt);
    if(S.bail<=0){S.bail=0;S.v=0;S.trick=0;}
  }else{
    if(!S.air){
      let a=-15*sl/Math.sqrt(1+sl*sl);
      if(Math.abs(S.v)>0.05)a-=Math.sign(S.v)*0.18;
      const cda=tuck?0.0019:0.0042;
      a-=cda*S.v*Math.abs(S.v);
      if(gas&&S.v<7.5)a+=3.2*(1-Math.max(0,S.v)/9);
      if(br)a-=(S.v>0?6.5:2);
      const before=S.v;
      S.v+=a*dt;
      if(br&&before>0&&S.v<0)S.v=0;
      if(!gas&&!br&&Math.abs(S.v)<0.12&&Math.abs(a)<0.6)S.v=0;
      const om=S.steer*1.8/(1+0.02*S.v*S.v);
      S.psi+=om*dt*(S.v>=0?1:-1);
      S.v*=1-Math.min(0.4,Math.abs(om)*0.07*dt*(1+Math.abs(S.v)*0.1));
    }else{
      S.vy-=9.81*dt;S.y+=S.vy*dt;S.airT+=dt;
      if(S.y<=0){
        S.y=0;S.vy=0;S.air=false;
        tone(220,90,0.12,'square',0.1);
        if(S.airT>0.6)say('NICE AIR!',1200);
        S.trick=0;
      }
    }
    if(S.jumpReq){
      S.jumpReq=0;
      if(!S.air){S.air=true;S.vy=4.6;S.y=0.02;S.airT=0;S.trickT=0;S.trick=Math.random()<0.5?1:2;tone(500,900,0.1,'square',0.07);}
    }
    if(S.v>17&&!tuck)S.psi+=(Math.random()-0.5)*0.02*(S.v-17);
    const nx=S.x+f.x*S.v*dt,nz=S.z+f.z*S.v*dt;
    if(Math.abs(nx)>380||Math.abs(nz)>630){S.v=0;}
    else if(blocked(nx,nz)){
      if(Math.abs(S.v)>6.5)startBail();else S.v=-S.v*0.2;
    }else{S.x=nx;S.z=nz;}
  }
  const kmh=Math.abs(S.v)*3.6;
  if(kmh>S.top)S.top=kmh;
  rollSet(S.v,S.air||S.bail>0);

  const gy=hAt(S.x,S.z);
  rider.position.set(S.x,gy+S.y,S.z);
  rider.rotation.y=S.psi;
  rider.rotation.x=Math.atan(sl);
  const lean=rider.userData.lean,board=rider.userData.board;
  if(S.bail>0){
    const t=1.8-S.bail;
    rider.rotation.x=t*5;rider.rotation.z=t*3;
    rider.position.y=gy+0.3+Math.abs(Math.sin(t*4))*0.6;
    lean.rotation.z=0;board.rotation.set(0,0,0);
  }else{
    rider.rotation.z=0;
    lean.rotation.z=S.steer*0.3-(tuck?0:0);
    lean.rotation.x=0;
    lean.scale.y=tuck?0.8:1;
    if(S.air){
      S.trickT+=dt;
      if(S.trick===1)board.rotation.z=Math.min(1,S.trickT/0.5)*Math.PI*2;
      else if(S.trick===2)board.rotation.y=Math.min(1,S.trickT/0.5)*Math.PI;
    }else{board.rotation.set(0,0,0);}
  }
  window.__lcSkate={x:S.x,z:S.z,w:S.psi,v:S.v};

  const rp=rider.position;
  if(S.view==='chase'){
    const dist=4.2+Math.min(3,Math.abs(S.v)*0.12);
    const cx=S.x-f.x*dist,cz=S.z-f.z*dist;
    const cy=Math.max(hAt(cx,cz)+1.2,rp.y+1.7);
    shk.set(0,0,0);
    if(kmh>50)shk.set((Math.random()-0.5)*(kmh-50)*0.002,(Math.random()-0.5)*(kmh-50)*0.002,0);
    setCamWorld(cx+shk.x,cy+shk.y,cz);
    camera.lookAt(S.x,rp.y+0.9,S.z);
  }else{
    const eye=rp.y+(tuck?0.85:1.45);
    setCamWorld(S.x+f.x*0.15,eye,S.z+f.z*0.15);
    camera.lookAt(S.x+f.x*10,eye-sl*10-0.4,S.z+f.z*10);
    if(S.bail>0)camera.rotation.z=(1.8-S.bail)*3;
  }
  const fov=65+Math.min(28,kmh*0.45);
  if(Math.abs(camera.fov-fov)>0.3){camera.fov=fov;camera.updateProjectionMatrix();}
  hud.innerHTML=Math.round(kmh)+' km/h<br><span style="font-size:12px">TOP '+Math.round(Math.max(best,S.top))+'</span>';
}

/* ---------- loop ---------- */
const uiEl=document.getElementById('ui');
let last=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if(msgUntil&&now>msgUntil){msg.style.display='none';msgUntil=0;}
  const uiOn=!!uiEl&&getComputedStyle(uiEl).display!=='none';
  if(!uiOn){
    if(S.on)dismount();
    bSkate.style.display='none';bHill.style.display='none';
    return;
  }
  if(!S.on){
    bSkate.style.display='flex';bHill.style.display='flex';
    return;
  }
  ride(dt,now);
}
tick();
})();
