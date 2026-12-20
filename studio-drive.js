(function(){
'use strict';
const SPEC={
  car:{max:11,h:0.9},v_sports:{max:16,h:0.6},v_taxi:{max:11,h:0.95},v_police:{max:13,h:0.95},
  v_pickup:{max:11,h:1.15},v_van:{max:10,h:1.25},v_bus:{max:8,h:1.7},v_school:{max:8,h:1.7},
  v_rv:{max:8,h:1.5},v_semi:{max:9,h:1.9},v_dump:{max:8,h:1.5},v_fire:{max:10,h:1.5},
  v_ambu:{max:12,h:1.3},v_tractor:{max:5,h:1.7},v_combine:{max:4,h:2.0},v_moto:{max:14,h:1.2}
};
if(CAT.car)CAT.car.drive=true;
const St={on:false,veh:null,v:0,r:0,gas:0,brake:0,left:0,right:0,view:'chase',lookOff:0,lastYaw:0,sync:0};
window.__lcDrive=null;
window.__lcDriveObj=null;

function mkBtn(txt,css){
  const e=document.createElement('div');
  e.className='b';
  e.style.cssText='position:fixed;z-index:8;display:none;'+css;
  e.textContent=txt;
  document.body.appendChild(e);
  ['touchstart','touchmove','touchend','mousedown','pointerdown'].forEach(t=>e.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
  return e;
}
const SB='env(safe-area-inset-bottom)',ST='env(safe-area-inset-top)';
const big='width:84px;height:84px;border-radius:50%;font-size:14px;font-weight:bold;';
const bDrive=mkBtn('DRIVE','right:22px;bottom:calc(40px + '+SB+');'+big+'background:#ff7a2a;color:#1a0e08;');
const bGas=mkBtn('GAS','right:14px;bottom:calc(30px + '+SB+');width:96px;height:96px;border-radius:50%;font-size:16px;font-weight:bold;background:#2e9e4a;color:#fff;border-color:#9ff0b0;');
const bBrake=mkBtn('BRAKE','right:122px;bottom:calc(30px + '+SB+');width:76px;height:76px;border-radius:50%;font-size:12px;font-weight:bold;background:#b8372f;color:#fff;border-color:#ffb0a8;');
const bLeft=mkBtn('\u25C0','left:14px;bottom:calc(30px + '+SB+');width:84px;height:84px;border-radius:50%;font-size:30px;');
const bRight=mkBtn('\u25B6','left:112px;bottom:calc(30px + '+SB+');width:84px;height:84px;border-radius:50%;font-size:30px;');
const bOut=mkBtn('GET OUT','left:10px;top:calc(10px + '+ST+');');
const bView=mkBtn('VIEW','left:98px;top:calc(10px + '+ST+');');
const bHonk=mkBtn('HONK','left:166px;top:calc(10px + '+ST+');');
const hud=document.createElement('div');
hud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(14px + '+ST+');z-index:8;display:none;color:#ffb870;font:bold 16px monospace;text-shadow:0 1px 4px #000;pointer-events:none';
document.body.appendChild(hud);

function hold(e,flag){
  const on=ev=>{St[flag]=1;try{e.setPointerCapture(ev.pointerId);}catch(x){}};
  const off=()=>{St[flag]=0;};
  e.addEventListener('pointerdown',on);
  e.addEventListener('pointerup',off);
  e.addEventListener('pointercancel',off);
}
hold(bGas,'gas');hold(bBrake,'brake');hold(bLeft,'left');hold(bRight,'right');

/* ---------- sound ---------- */
let ac=null,eng=null;
function audio(){
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
  return ac;
}
function engineStart(){
  try{
    if(!audio()||eng)return;
    const o=ac.createOscillator(),g=ac.createGain();
    o.type='sawtooth';o.frequency.value=45;g.gain.value=0.02;
    o.connect(g);g.connect(ac.destination);o.start();
    eng={o:o,g:g};
  }catch(e){}
}
function engineSet(v){
  if(eng&&ac)eng.o.frequency.setTargetAtTime(45+Math.abs(v)*7,ac.currentTime,0.1);
}
function engineStop(){
  if(eng){try{eng.o.stop();}catch(e){}eng=null;}
}
function honk(){
  try{
    if(!audio())return;
    const t=ac.currentTime;
    [330,415].forEach(f=>{
      const o=ac.createOscillator(),g=ac.createGain();
      o.type='square';o.frequency.value=f;
      g.gain.setValueAtTime(0.05,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.35);
      o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+0.35);
    });
  }catch(e){}
}
bHonk.addEventListener('click',honk);

/* ---------- helpers ---------- */
function specOf(o){return SPEC[o.userData.k]||{max:10,h:1.2};}
function vehBlocked(x,z){
  const veh=St.veh,d0=CAT[veh.userData.k]||{},rv=(d0.solid||0.8)*veh.scale.x*0.7;
  for(const o of objs){
    if(o===veh)continue;
    const d=CAT[o.userData.k];
    if(!d||!d.solid)continue;
    if(Math.hypot(x-o.position.x,z-o.position.z)<d.solid*o.scale.x+rv)return true;
  }
  return false;
}
function nearestVehicle(){
  let best=null,bd=1e9;
  const px=camera.position.x,pz=camera.position.z;
  for(const o of objs){
    const d=CAT[o.userData.k];
    if(!d||!d.drive)continue;
    const dist=Math.hypot(px-o.position.x,pz-o.position.z);
    if(dist<(d.solid||1)*o.scale.x+2.4&&dist<bd){bd=dist;best=o;}
  }
  return best;
}

/* ---------- mount / dismount ---------- */
let nearObj=null;
function showDriveUI(on){
  const d=on?'flex':'none';
  [bGas,bBrake,bLeft,bRight,bOut,bView,bHonk].forEach(b=>{b.style.display=d;});
  hud.style.display=on?'block':'none';
}
function mount(o){
  const u=o.userData;
  if(u.rmT&&performance.now()-u.rmT<1500){flash('Someone else is driving that!');return;}
  select(null);
  St.on=true;St.veh=o;St.v=0;St.r=o.rotation.y;
  St.gas=St.brake=St.left=St.right=0;
  St.lookOff=0;St.lastYaw=yaw;St.sync=0;
  pitch=-0.12;
  window.__lcDriveObj=o;
  bDrive.style.display='none';
  bUse.style.display='none';
  bExit.style.display='none';
  showDriveUI(true);
  engineStart();
  flash('Hold GAS to go. Steer with the arrows. VIEW changes the camera.');
}
function dismount(){
  if(!St.on)return;
  const o=St.veh,r=St.r;
  St.on=false;St.veh=null;St.gas=St.brake=St.left=St.right=0;
  window.__lcDrive=null;window.__lcDriveObj=null;
  engineStop();
  const sc=o.scale.x,off=((CAT[o.userData.k]||{}).solid||1)*sc+1.3;
  const lx=-Math.sin(r),lz=-Math.cos(r);
  let px=o.position.x+lx*off,pz=o.position.z+lz*off;
  if(blocked(px,pz)){px=o.position.x-lx*off;pz=o.position.z-lz*off;}
  if(blocked(px,pz)){px=o.position.x+Math.cos(r)*off;pz=o.position.z-Math.sin(r)*off;}
  camera.position.set(Math.max(-40,Math.min(40,px)),1.6,Math.max(-40,Math.min(40,pz)));
  yaw=r-Math.PI/2;pitch=0;
  camera.rotation.set(0,yaw,0);
  showDriveUI(false);
  bUse.style.display='flex';
  bExit.style.display='flex';
  commit();
}
bDrive.addEventListener('click',()=>{if(nearObj&&!St.on)mount(nearObj);});
bOut.addEventListener('click',dismount);
bView.addEventListener('click',()=>{St.view=St.view==='chase'?'driver':'chase';flash(St.view==='chase'?'Chase view':'Driver view');});

/* ---------- driving ---------- */
function drive(dt){
  const veh=St.veh,sp=specOf(veh),sc=veh.scale.x;
  let gas=St.gas?1:0,br=St.brake?1:0,st=(St.left?1:0)-(St.right?1:0);
  if(keys.KeyW||keys.ArrowUp)gas=1;
  if(keys.KeyS||keys.ArrowDown)br=1;
  if(keys.KeyA||keys.ArrowLeft)st+=1;
  if(keys.KeyD||keys.ArrowRight)st-=1;
  st=Math.max(-1,Math.min(1,st));
  let target=0,rate=0.9;
  if(gas){target=sp.max;rate=1.8;}
  else if(br){target=St.v>0.3?0:-sp.max*0.4;rate=St.v>0.3?3.5:1.6;}
  St.v+=(target-St.v)*Math.min(1,dt*rate);
  if(!gas&&!br&&Math.abs(St.v)<0.05)St.v=0;
  const turn=st*1.7*Math.min(1,Math.abs(St.v)/(sp.max*0.35))*(St.v>=0?1:-1)/Math.sqrt(Math.max(1,sc));
  St.r+=turn*dt;
  const p=veh.position;
  let nx=p.x+Math.cos(St.r)*St.v*dt,nz=p.z-Math.sin(St.r)*St.v*dt;
  nx=Math.max(-40,Math.min(40,nx));nz=Math.max(-40,Math.min(40,nz));
  if(vehBlocked(nx,nz)){
    if(Math.abs(St.v)>2.5)flash('Bump!');
    St.v*=-0.25;nx=p.x;nz=p.z;
  }
  p.set(nx,0,nz);
  veh.rotation.y=St.r;
  engineSet(St.v);

  const heading=St.r-Math.PI/2;
  St.lookOff+=yaw-St.lastYaw;
  St.lookOff*=Math.exp(-dt*0.6);
  yaw=heading+St.lookOff;
  St.lastYaw=yaw;
  const fx=Math.cos(St.r),fz=-Math.sin(St.r);
  if(St.view==='chase'){
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw),dist=3.2+(sp.h*1.5)*sc;
    camera.position.set(p.x-dx*dist,sp.h*sc+1.5,p.z-dz*dist);
  }else{
    camera.position.set(p.x+fx*0.1,sp.h*sc,p.z+fz*0.1);
  }
  camera.rotation.set(pitch,yaw,0);

  hud.textContent=Math.round(Math.abs(St.v)*3.6)+' km/h';
  St.sync+=dt;
  window.__lcDrive={x:p.x,z:p.z,w:heading};
  if(St.sync>0.15){St.sync=0;persist();}
}

/* ---------- loop ---------- */
let last=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if(!playing){
    if(St.on)dismount();
    bDrive.style.display='none';
    return;
  }
  if(St.on){drive(dt);return;}
  nearObj=nearestVehicle();
  bDrive.style.display=nearObj?'flex':'none';
  if(nearObj){
    const k=nearObj.userData.k;
    bDrive.textContent='DRIVE';
  }
}
tick();
})();
