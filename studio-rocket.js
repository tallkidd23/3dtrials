(function(){
'use strict';
const R={on:false,o:null,t0:0,ph:'',lt0:0,y0:0,manual:false,checked:false,v:0,a0:0,fading:false,lastN:0,pos0:null,near:null};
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
const bBoard=mk('BOARD','right:22px;bottom:calc(40px + '+SB+');width:84px;height:84px;border-radius:50%;font-size:13px;font-weight:bold;background:#d9531e;color:#fff;border-color:#ffc0a0;');
const bAbort=mk('ABORT','left:10px;top:calc(10px + '+ST+');background:#b8372f;color:#fff;');
const big=document.createElement('div');
big.style.cssText='position:fixed;left:0;right:0;top:24%;text-align:center;font:bold 84px monospace;color:#fff;text-shadow:0 0 18px #ff8a30,0 2px 8px #000;z-index:9;pointer-events:none;display:none';
document.body.appendChild(big);
const fade=document.createElement('div');
fade.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;transition:opacity 1.4s;z-index:20;pointer-events:none';
document.body.appendChild(fade);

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
    rumble={o1:o1,o2:o2,g:g};
  }catch(e){}
}
function rumbleStop(){
  if(!rumble)return;
  try{rumble.o1.stop();rumble.o2.stop();}catch(e){}
  rumble=null;
}

const box3=new THREE.Box3(),cen=new THREE.Vector3();
function measure(o){box3.setFromObject(o);box3.getCenter(cen);}

function board(o){
  if(window.__lcAvatar!=='astronaut'){
    flash('Only astronauts can board! Pick "Me: Astronaut" in the menu.');
    return;
  }
  R.on=true;R.o=o;R.t0=performance.now();R.ph='count';R.checked=false;R.manual=false;R.v=0;R.fading=false;R.lastN=0;
  R.a0=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z);
  R.pos0=camera.position.clone();
  window.__lcDriveObj=o;
  window.__lcDrive={x:o.position.x,z:o.position.z,w:0};
  bUse.style.display='none';
  bExit.style.display='none';
  bBoard.style.display='none';
  bAbort.style.display='flex';
  big.style.display='block';
  flash('Astronaut aboard! Launch in 5 seconds. ABORT to cancel.');
  beep(600,0.2,0.08);
}
function abort(){
  if(!R.on||R.ph!=='count')return;
  R.on=false;
  window.__lcDriveObj=null;
  window.__lcDrive=null;
  bAbort.style.display='none';
  big.style.display='none';
  bUse.style.display='flex';
  bExit.style.display='flex';
  if(R.pos0)camera.position.copy(R.pos0);
  flash('Launch aborted.');
}
bBoard.addEventListener('click',()=>{if(R.near&&!R.on)board(R.near);});
bAbort.addEventListener('click',abort);

function run(now,dt){
  const o=R.o,t=(now-R.t0)/1000;
  measure(o);
  if(R.ph==='count'){
    const n=Math.ceil(5-t);
    if(n>0&&n!==R.lastN){R.lastN=n;big.textContent=String(n);beep(n===1?900:660,0.18,0.08);}
    if(t>=5){
      R.ph='lift';R.lt0=now;R.y0=box3.max.y;
      big.textContent='LIFTOFF!';
      bAbort.style.display='none';
      rumbleStart();
      try{launch(o);}catch(e){}
    }
  }else if(R.ph==='lift'){
    const lt=(now-R.lt0)/1000;
    if(lt>1.2&&!R.checked){
      R.checked=true;
      R.manual=(box3.max.y-R.y0)<0.3;
    }
    if(R.manual){R.v+=7*dt;o.position.y+=R.v*dt;}
    if(lt>2.5)big.style.display='none';
    if(lt>6.5&&!R.fading){R.fading=true;fade.style.opacity='1';}
    if(lt>8.2){
      R.on=false;
      rumbleStop();
      location.href='space-co.html?fly=1';
      return;
    }
  }
  const lt2=R.ph==='lift'?(now-R.lt0)/1000:0;
  const ang=R.a0+t*0.25;
  const dist=7+lt2*2.5;
  const cy=R.ph==='lift'?Math.max(2,cen.y-3):Math.max(1.8,cen.y*0.5+1.2);
  camera.position.set(o.position.x+Math.sin(ang)*dist,cy,o.position.z+Math.cos(ang)*dist);
  camera.lookAt(cen.x,cen.y,cen.z);
}

let last=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if(R.on){run(now,dt);return;}
  if(!playing||window.__lcDriveObj){bBoard.style.display='none';return;}
  let best=null,bd=1e9;
  for(const o of objs){
    const d=CAT[o.userData.k];
    if(!d||!d.rocket)continue;
    const dist=Math.hypot(camera.position.x-o.position.x,camera.position.z-o.position.z);
    if(dist<4.5&&dist<bd){bd=dist;best=o;}
  }
  R.near=best;
  bBoard.style.display=best?'flex':'none';
}
tick();
})();
