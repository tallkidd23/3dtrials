(function(){
'use strict';
const RAD=2.4,RIN=2.2,ROUT=2.62,DOORA=0.33,DOORM=0.27;
const SEATS=[[-1,-0.2],[0,-0.2],[1,-0.2],[-1,0.9],[0,0.9],[1,0.9]];
const MS=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.7,flatShading:true},o||{}));
function BX(g,x,y,z,sx,sy,sz,c,o){return add(g,new THREE.BoxGeometry(sx,sy,sz),MS(c,o),x,y,z);}
const EM=(c,i)=>({emissive:c,emissiveIntensity:i||1});

CAT.r_crew={n:'Crew Rocket',e:'\u{1F680}',snap:0.5,crew:true,say:'Walk in, sit down, and launch together!',b(){
  const g=new THREE.Group();
  const dbl={side:THREE.DoubleSide};
  const arc=Math.PI*2-2*DOORA;
  add(g,new THREE.CylinderGeometry(RIN+0.1,RIN+0.1,0.12,32),MS(0x5d6674),0,0.06,0);
  add(g,new THREE.CylinderGeometry(RAD,RAD,3.4,40,1,true,DOORA,arc),MS(0xf2f4f7,dbl),0,1.82,0);
  add(g,new THREE.CylinderGeometry(RAD+0.01,RAD+0.01,0.4,40,1,true,DOORA,arc),MS(0xd9382a,dbl),0,0.9,0);
  add(g,new THREE.CylinderGeometry(RAD+0.01,RAD+0.01,0.25,40,1,true,DOORA,arc),MS(0x1e3a8a,dbl),0,3.2,0);
  add(g,new THREE.CylinderGeometry(RAD,RAD,0.12,32),MS(0xdfe3e8),0,3.58,0);
  add(g,new THREE.ConeGeometry(RAD,2.6,32),MS(0xd9382a),0,4.94,0);
  BX(g,0,2.9,2.38,1.6,1.2,0.16,0xdfe3e8);
  BX(g,-0.8,1.7,2.3,0.14,3.4,0.2,0x3a4150);BX(g,0.8,1.7,2.3,0.14,3.4,0.2,0x3a4150);
  [0.95,-0.95,2.1,-2.1,Math.PI].forEach(th=>{
    const w=add(g,new THREE.CylinderGeometry(0.32,0.32,0.06,16),MS(0x5ecbff,EM(0x5ecbff,0.7)),Math.sin(th)*2.41,2.4,Math.cos(th)*2.41);
    w.rotation.order='YXZ';w.rotation.y=th;w.rotation.x=Math.PI/2;
  });
  const fs=new THREE.Shape();fs.moveTo(0,0);fs.lineTo(1.1,0);fs.lineTo(0,2.2);fs.lineTo(0,0);
  const fg=new THREE.ExtrudeGeometry(fs,{depth:0.12,bevelEnabled:false});fg.translate(0,0,-0.06);
  [Math.PI/2,Math.PI,Math.PI*1.5].forEach(th=>{
    const m=add(g,fg,MS(0xd9382a),Math.sin(th)*(RAD-0.05),0.12,Math.cos(th)*(RAD-0.05));
    m.rotation.y=th-Math.PI/2;
  });
  SEATS.forEach(s=>{
    const x=s[0],z=s[1];
    BX(g,x,0.2,z,0.34,0.4,0.34,0x1b2433);
    BX(g,x,0.45,z,0.5,0.12,0.5,0x2a4a8a);
    BX(g,x,0.85,z+0.24,0.5,0.7,0.1,0x2a4a8a);
    BX(g,x,1.28,z+0.24,0.3,0.18,0.12,0x2a4a8a);
    BX(g,x-0.14,0.85,z+0.17,0.06,0.55,0.02,0xff7a2a);BX(g,x+0.14,0.85,z+0.17,0.06,0.55,0.02,0xff7a2a);
  });
  BX(g,0,0.5,-1.85,2.2,1.0,0.5,0x1c2430);
  BX(g,0,1.2,-1.78,2.0,0.5,0.05,0x2fd0ff,EM(0x2fd0ff,0.8)).rotation.x=-0.4;
  [-0.7,-0.35,0,0.35,0.7].forEach((x,i)=>BX(g,x,1.02,-1.62,0.12,0.06,0.12,[0xd32f2f,0x43a047,0xfdd835,0x1e88e5,0xfb8c00][i],EM([0xd32f2f,0x43a047,0xfdd835,0x1e88e5,0xfb8c00][i],0.6)));
  BX(g,0,3.5,0,0.9,0.04,0.9,0xffffff,EM(0xffffff,1));
  const door=BX(g,0,1.3,2.36,1.56,2.2,0.1,0x9aa3ad);
  door.visible=false;door.scale.x=0.01;
  const flame=add(g,new THREE.ConeGeometry(0.9,2.4,16),new THREE.MeshBasicMaterial({color:0xffa030}),0,-1.3,0);
  flame.rotation.x=Math.PI;flame.visible=false;
  g.userData.door=door;g.userData.flame=flame;
  return g;
}};
window.__lcMenus=(window.__lcMenus||[]).concat([
  {n:'Props',keys:['fence','bench','lamp','solar','fire','rocket','r_crew']}
]);

/* ---------- helpers ---------- */
function me(){return window.__lcMe?window.__lcMe():'me';}
function rid(o){if(!o.userData.id)o.userData.id='c'+Math.random().toString(36).slice(2,8);return o.userData.id;}
function crewObjs(){return objs.filter(o=>CAT[o.userData.k]&&CAT[o.userData.k].crew);}
function toWorld(o,lx,lz){
  const r=o.rotation.y,s=o.scale.x;lx*=s;lz*=s;
  return {x:o.position.x+lx*Math.cos(r)+lz*Math.sin(r),z:o.position.z-lx*Math.sin(r)+lz*Math.cos(r)};
}
function toLocal(o,x,z){
  const r=o.rotation.y,s=o.scale.x,dx=x-o.position.x,dz=z-o.position.z;
  return {x:(dx*Math.cos(r)-dz*Math.sin(r))/s,z:(dx*Math.sin(r)+dz*Math.cos(r))/s};
}
const OCC={},ANIM={};
const S={seated:false,o:null,idx:0,rid:'',lastSend:0};
function seatTaken(r,i){const e=OCC[r+':'+i];return !!(e&&e.i!==me()&&performance.now()-e.t<4000);}
function crewCount(r){let n=0;const now=performance.now();for(let i=0;i<6;i++){const e=OCC[r+':'+i];if(e&&now-e.t<4000)n++;}return n;}
function net(ev,p){p.i=me();if(window.__lcSend)window.__lcSend(ev,p);}

/* ---------- ui ---------- */
const SB='env(safe-area-inset-bottom)',ST='env(safe-area-inset-top)';
function mk(txt,css){
  const e=document.createElement('div');
  e.className='b';
  e.style.cssText='position:fixed;z-index:8;display:none;'+css;
  e.textContent=txt;
  document.body.appendChild(e);
  ['touchstart','touchmove','touchend','mousedown','pointerdown'].forEach(t=>e.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
  return e;
}
const bSit=mk('SIT','right:22px;bottom:calc(40px + '+SB+');width:84px;height:84px;border-radius:50%;font-size:14px;font-weight:bold;background:#2a6fd0;color:#fff;border-color:#a8c8ff;');
const bLaunch=mk('LAUNCH','right:16px;bottom:calc(36px + '+SB+');width:96px;height:96px;border-radius:50%;font-size:14px;font-weight:bold;background:#d32f2f;color:#fff;border-color:#ffb0a8;');
const bStand=mk('STAND','left:10px;top:calc(10px + '+ST+');');
const bAbort=mk('ABORT','left:10px;top:calc(10px + '+ST+');background:#b8372f;color:#fff;');
const hud=document.createElement('div');
hud.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(14px + '+ST+');z-index:8;display:none;color:#fff;background:#000a;border-radius:12px;padding:4px 12px;font:bold 14px monospace;pointer-events:none';
document.body.appendChild(hud);
const big=document.createElement('div');
big.style.cssText='position:fixed;left:0;right:0;top:22%;text-align:center;font:bold 84px monospace;color:#fff;text-shadow:0 0 18px #ff8a30,0 2px 8px #000;z-index:9;pointer-events:none;display:none';
document.body.appendChild(big);
const fade=document.createElement('div');
fade.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;transition:opacity 1.4s;z-index:20;pointer-events:none';
document.body.appendChild(fade);

/* ---------- sound ---------- */
let ac=null,rumble=null;
function actx(){
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
  return ac;
}
function beep(f,dur,vol){
  const a=actx();
  if(!a)return;
  try{
    const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
    o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.02);
  }catch(e){}
}
function rumbleStart(){
  const a=actx();
  if(!a||rumble)return;
  try{
    const g=a.createGain();
    g.gain.setValueAtTime(0.01,a.currentTime);
    g.gain.linearRampToValueAtTime(0.16,a.currentTime+6);
    g.connect(a.destination);
    const o1=a.createOscillator(),o2=a.createOscillator();
    o1.type='sawtooth';o1.frequency.value=42;
    o2.type='square';o2.frequency.value=63;
    o1.connect(g);o2.connect(g);o1.start();o2.start();
    rumble={o1:o1,o2:o2};
  }catch(e){}
}
function rumbleStop(){
  if(!rumble)return;
  try{rumble.o1.stop();rumble.o2.stop();}catch(e){}
  rumble=null;
}

/* ---------- seating ---------- */
function announce(on){net('seat',{rid:S.rid,idx:S.idx,on:on?1:0});}
function sit(o,i){
  S.seated=true;S.o=o;S.idx=i;S.rid=rid(o);S.lastSend=0;
  const sw=toWorld(o,SEATS[i][0],SEATS[i][1]);
  yaw=o.rotation.y;pitch=0;
  window.__lcDriveObj=o;
  window.__lcDrive={x:sw.x,z:sw.z,w:yaw,s:1};
  OCC[S.rid+':'+i]={i:me(),t:performance.now()};
  bUse.style.display='none';bExit.style.display='none';bSit.style.display='none';
  bStand.style.display='flex';bLaunch.style.display='flex';hud.style.display='block';
  announce(true);
  flash('Seated! Wait for your crew, then tap LAUNCH.');
}
function stand(){
  if(!S.seated)return;
  const o=S.o,key=S.rid+':'+S.idx;
  const w=toWorld(o,SEATS[S.idx][0],SEATS[S.idx][1]+0.6);
  camera.position.set(w.x,1.6,w.z);
  yaw=o.rotation.y+Math.PI;pitch=0;
  announce(false);
  delete OCC[key];
  S.seated=false;S.o=null;
  window.__lcDrive=null;window.__lcDriveObj=null;
  bUse.style.display='flex';bExit.style.display='flex';
  bStand.style.display='none';bLaunch.style.display='none';bAbort.style.display='none';
  hud.style.display='none';big.style.display='none';
}
bStand.addEventListener('click',stand);

/* ---------- launch ---------- */
function resetRocket(o){
  const u=o.userData;
  o.position.y=0;o.visible=true;
  if(u.door){u.door.visible=false;u.door.scale.x=0.01;}
  if(u.flame){u.flame.visible=false;u.flame.scale.set(1,1,1);}
}
function startLaunch(o){
  const r=rid(o);
  if(ANIM[r])return;
  ANIM[r]={o:o,t0:performance.now(),ph:'count',n:0,fade:false,rumble:false,lt0:0};
  if(S.seated&&S.rid===r){
    bLaunch.style.display='none';bStand.style.display='none';bAbort.style.display='flex';big.style.display='block';
    beep(620,0.15,0.07);
  }else flash('A rocket is about to launch!');
}
function abortLaunch(o){
  const r=rid(o),a=ANIM[r];
  if(!a||a.ph!=='count')return;
  delete ANIM[r];
  resetRocket(o);
  rumbleStop();
  if(S.seated&&S.rid===r){
    bAbort.style.display='none';bLaunch.style.display='flex';bStand.style.display='flex';big.style.display='none';
  }
  flash('Launch aborted.');
}
bLaunch.addEventListener('click',()=>{
  if(!S.seated||ANIM[S.rid])return;
  startLaunch(S.o);
  net('rk',{act:'go',rid:S.rid});
});
bAbort.addEventListener('click',()=>{
  if(!S.seated)return;
  const o=S.o;
  abortLaunch(o);
  net('rk',{act:'abort',rid:S.rid});
});
window.__lcRecv=function(ev,p){
  if(!p)return;
  if(ev==='seat'){
    const k=p.rid+':'+p.idx;
    if(p.on)OCC[k]={i:p.i,t:performance.now()};else delete OCC[k];
  }else if(ev==='rk'){
    const o=objs.find(x=>x.userData.id===p.rid);
    if(!o)return;
    if(p.act==='go')startLaunch(o);else if(p.act==='abort')abortLaunch(o);
  }
};
function goSpace(){
  let room='';
  try{room=(window.__lcRoom&&window.__lcRoom())||'';}catch(e){}
  room=String(room).replace(/[^a-z0-9_-]/gi,'').slice(0,24);
  location.href='space-co.html?fly=1'+(room?('&mp=1&room='+room+'crew'):'');
}
function animate(now){
  for(const r in ANIM){
    const a=ANIM[r],o=a.o,u=o.userData;
    if(objs.indexOf(o)<0){delete ANIM[r];continue;}
    const t=(now-a.t0)/1000,here=S.seated&&S.rid===r;
    if(a.ph==='count'){
      if(u.door){const k=Math.max(0,Math.min(1,(t-1)/1.5));u.door.visible=k>0;u.door.scale.x=Math.max(0.01,k);}
      const n=Math.ceil(10-t);
      if(here&&n>0&&n!==a.n){a.n=n;big.textContent=String(n);beep(n<=3?900:620,0.15,0.07);}
      if(t>=7&&!a.rumble){a.rumble=true;rumbleStart();}
      if(t>=10){
        a.ph='lift';a.lt0=now;
        if(here){big.textContent='LIFTOFF!';bAbort.style.display='none';}
        if(u.flame)u.flame.visible=true;
      }
    }else{
      const lt=(now-a.lt0)/1000;
      o.position.y=3*lt*lt;
      if(u.flame)u.flame.scale.set(1+Math.random()*0.15,1+Math.random()*0.35,1+Math.random()*0.15);
      if(here){
        if(lt>2.5)big.style.display='none';
        if(lt>5&&!a.fade){a.fade=true;fade.style.opacity='1';}
        if(lt>6.6){delete ANIM[r];rumbleStop();goSpace();return;}
      }else{
        if(lt>9&&o.visible)o.visible=false;
        if(lt>16){resetRocket(o);delete ANIM[r];}
      }
    }
  }
}

/* ---------- main loop ---------- */
const lastP=new THREE.Vector3();
let last=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000);
  last=now;
  animate(now);
  if(S.seated){
    const o=S.o;
    if(!o||objs.indexOf(o)<0||!playing){
      if(o)announce(false);
      S.seated=false;S.o=null;window.__lcDrive=null;window.__lcDriveObj=null;
      bStand.style.display='none';bLaunch.style.display='none';bAbort.style.display='none';hud.style.display='none';big.style.display='none';
      if(playing){bUse.style.display='flex';bExit.style.display='flex';}
    }else{
      const sw=toWorld(o,SEATS[S.idx][0],SEATS[S.idx][1]);
      const a=ANIM[S.rid];
      let sh=0;
      if(a){const t=(now-a.t0)/1000;sh=a.ph==='count'?Math.max(0,t-7)*0.01:Math.min(0.06,0.03+(now-a.lt0)/1000*0.01);}
      camera.position.set(sw.x+(Math.random()-0.5)*sh,1.15*o.scale.x+o.position.y+(Math.random()-0.5)*sh,sw.z+(Math.random()-0.5)*sh);
      if(window.__lcDrive){window.__lcDrive.x=sw.x;window.__lcDrive.z=sw.z;window.__lcDrive.w=yaw;}
      OCC[S.rid+':'+S.idx]={i:me(),t:now};
      if(now-S.lastSend>1200){S.lastSend=now;announce(true);}
      hud.textContent='CREW '+crewCount(S.rid)+'/6';
    }
    lastP.copy(camera.position);
    return;
  }
  if(!playing||window.__lcDriveObj){
    bSit.style.display='none';
    lastP.copy(camera.position);
    return;
  }
  let best=null,bi=-1,bd=1.1;
  const cx=camera.position.x,cz=camera.position.z;
  for(const o of crewObjs()){
    const r=rid(o);
    if(Math.hypot(cx-o.position.x,cz-o.position.z)>7*o.scale.x)continue;
    const l=toLocal(o,cx,cz),pr=Math.hypot(l.x,l.z),ang=Math.atan2(l.x,l.z);
    if(!ANIM[r]&&o.position.y<0.3&&pr>RIN&&pr<ROUT&&Math.abs(ang)>DOORM){
      const pl=toLocal(o,lastP.x,lastP.z),pp=Math.hypot(pl.x,pl.z);
      const tr=pp<(RIN+ROUT)/2?RIN-0.03:ROUT+0.03,s=tr/pr;
      const w=toWorld(o,l.x*s,l.z*s);
      camera.position.x=w.x;camera.position.z=w.z;
    }
    if(ANIM[r])continue;
    for(let i=0;i<6;i++){
      const sw=toWorld(o,SEATS[i][0],SEATS[i][1]);
      const d=Math.hypot(camera.position.x-sw.x,camera.position.z-sw.z);
      if(d<bd&&!seatTaken(r,i)){bd=d;best=o;bi=i;}
    }
  }
  lastP.copy(camera.position);
  if(best){
    bSit.style.display='flex';
    bSit.onclick=()=>sit(best,bi);
  }else bSit.style.display='none';
}
tick();
})();
