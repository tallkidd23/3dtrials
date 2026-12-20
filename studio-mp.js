(function(){
'use strict';
const SB_URL='https://ocmywrzxxwtwmmpdimyz.supabase.co';
const SB_KEY='sb_publishable_TF6zUmD0g6B8BAhgZWVSCA_5IQvMm7h';
const MP={want:false,on:false,sb:null,ch:null,id:Math.random().toString(36).slice(2,8),name:'',room:'',host:true,t0:0,remotes:new Map(),pilots:1,others:[],n:0,known:new Map(),dead:new Map(),lastSky:-1,lastWorld:0,lastPos:0,lastSent:{f:-1,x:0,z:0,w:0,d:0,a:'',s:0},fromRemote:false,locked:false};
window.__lcMe=()=>MP.id;
window.__lcRoom=()=>MP.on?MP.room:'';
const r2=v=>Math.round(v*100)/100;
function nid(){return MP.id+'-'+(MP.n++);}
function hueOf(id){let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%360;return h;}
function send(ev,payload){
  if(!MP.ch||!MP.on)return;
  try{MP.ch.send({type:'broadcast',event:ev,payload});}catch(e){}
}
window.__lcSend=send;
function rec(o){
  const u=o.userData;
  return [u.id,u.k,+o.position.x.toFixed(3),+o.position.z.toFixed(3),+o.rotation.y.toFixed(4),+o.scale.x.toFixed(3)];
}
function findObj(id){for(const o of objs){if(o.userData.id===id)return o;}return null;}
function ensureIds(){for(const o of objs){if(!o.userData.id)o.userData.id=nid();}}

/* ----- hook the studio's own functions ----- */
const _make=makeObj;
makeObj=function(r){
  const g=_make(r);
  if(g&&!g.userData.id)g.userData.id=(r&&r.id)||nid();
  return g;
};
const _persist=persist;
persist=function(){
  if(!MP.on){_persist();return;}
  ensureIds();
  try{
    if(hist[hi]&&hist[hi].length===objs.length){
      hist[hi].forEach((r,i)=>{r.id=objs[i].userData.id;});
    }
  }catch(e){}
  diff();
  if(skyIdx!==MP.lastSky){MP.lastSky=skyIdx;send('sky',{i:skyIdx});}
};
const _launch=launch;
launch=function(g){
  _launch(g);
  if(MP.on&&!MP.fromRemote&&g&&g.userData.id)send('launch',{id:g.userData.id});
};

/* ----- world sync ----- */
function diff(){
  if(!MP.on)return;
  const now=performance.now(),puts=[],cur=new Set();
  for(const o of objs){
    if(!o.userData.id)o.userData.id=nid();
    const r=rec(o),s=r.join('|');
    cur.add(r[0]);
    if(MP.known.get(r[0])!==s){MP.known.set(r[0],s);o.userData.touch=now;puts.push(r);}
  }
  const dels=[];
  for(const id of Array.from(MP.known.keys())){
    if(!cur.has(id)){MP.known.delete(id);MP.dead.set(id,now);dels.push(id);}
  }
  for(let i=0;i<puts.length;i+=50)send('put',{o:puts.slice(i,i+50)});
  if(dels.length)send('del',{d:dels});
}
function applyRec(r){
  const id=r[0],now=performance.now();
  if(MP.dead.has(id)&&now-MP.dead.get(id)<4000)return;
  let o=findObj(id);
  if(!o){
    if(!CAT[r[1]])return;
    o=makeObj({id:id,k:r[1],x:r[2],z:r[3],r:r[4],s:r[5]});
    if(!o)return;
    o.userData.id=id;
  }else{
    if(now-(o.userData.touch||0)<2500)return;
    const u=o.userData;
    if(CAT[u.k]&&CAT[u.k].drive){
      if(Math.abs(o.position.x-r[2])>0.001||Math.abs(o.position.z-r[3])>0.001)u.rmT=now;
      u.tx=r[2];u.tz=r[3];u.tr=r[4];
      o.scale.setScalar(r[5]);
      if(Math.hypot(o.position.x-r[2],o.position.z-r[3])>8){o.position.x=r[2];o.position.z=r[3];o.rotation.y=r[4];}
    }else{
      o.position.x=r[2];o.position.z=r[3];
      o.rotation.y=r[4];
      o.scale.setScalar(r[5]);
    }
    if(sel===o&&selBox)selBox.setFromObject(o);
  }
  MP.known.set(id,rec(o).join('|'));
}
function smoothVehicles(dt){
  const k=1-Math.exp(-9*dt);
  for(const o of objs){
    const u=o.userData;
    if(u.tx===undefined||o===window.__lcDriveObj)continue;
    const dx=u.tx-o.position.x,dz=u.tz-o.position.z;
    const da=((u.tr-o.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    if(Math.abs(dx)<0.002&&Math.abs(dz)<0.002&&Math.abs(da)<0.002){
      if(o.position.x!==u.tx||o.position.z!==u.tz){
        o.position.x=u.tx;o.position.z=u.tz;o.rotation.y=u.tr;
        if(MP.on)MP.known.set(u.id,rec(o).join('|'));
      }
      continue;
    }
    o.position.x+=dx*k;o.position.z+=dz*k;o.rotation.y+=da*k;
    if(MP.on)MP.known.set(u.id,rec(o).join('|'));
  }
}
function rmObj(id){
  const o=findObj(id);
  if(o){if(sel===o)select(null);removeObj(o);}
  MP.known.delete(id);
}
function applyWorld(w){
  const ids=new Set(),now=performance.now();
  (w.o||[]).forEach(r=>{ids.add(r[0]);applyRec(r);});
  for(const o of objs.slice()){
    const id=o.userData.id;
    if(!ids.has(id)&&now-(o.userData.touch||0)>4000){
      if(sel===o)select(null);
      removeObj(o);
      MP.known.delete(id);
    }
  }
  if(typeof w.sky==='number'&&w.sky!==skyIdx){
    skyIdx=w.sky;applySky(skyIdx);MP.lastSky=skyIdx;
  }
}
function sendWorld(){
  if(!MP.on||!MP.host)return;
  ensureIds();
  MP.lastWorld=performance.now();
  send('world',{o:objs.map(rec),sky:skyIdx});
}

/* ----- avatars ----- */
function mkLabel(text,bg,fg,W,H,fs){
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');
  x.font='bold '+fs+'px monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillStyle=bg;x.fillRect(0,H*0.12,W,H*0.76);
  x.fillStyle=fg;x.fillText(text,W/2,H/2+2);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  s.renderOrder=20;s.userData.ar=W/H;
  return s;
}
function freeSprite(s){
  if(!s)return;
  if(s.parent)s.parent.remove(s);
  if(s.material){if(s.material.map)s.material.map.dispose();s.material.dispose();}
}
function buildPerson(hue){
  const shirt=new THREE.Color().setHSL(hue,0.7,0.55).getHex();
  const body=person(shirt,0x2a3550,0x2a1a10,0xe0b48a,1,false);
  body.traverse(m=>{if(m.isMesh){m.castShadow=true;}});
  return body;
}
function disposeTree(root){
  root.traverse(o=>{
    if(o.geometry)o.geometry.dispose();
    if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}
  });
}
function setAvBody(a,id){
  let nb=null;
  if(id!=='person'&&window.__lcAvatarBuild)nb=window.__lcAvatarBuild(id);
  if(!nb){nb=buildPerson(a.hue);id='person';}
  const old=a.body;
  if(old){a.g.remove(old);disposeTree(old);}
  a.g.add(nb);
  a.body=nb;
  a.av=id;
}
function makeAvatar(id,name){
  const hue=hueOf(id)/360;
  const body=buildPerson(hue);
  const mark=new THREE.Mesh(new THREE.OctahedronGeometry(0.22),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(hue,0.9,0.6)}));
  mark.position.y=1.5;mark.visible=false;
  const g=new THREE.Group();
  g.add(body);g.add(mark);
  const lab=mkLabel(name||'Player','#000a','#fff',256,64,30);
  g.add(lab);
  scene.add(g);
  return {g:g,body:body,mark:mark,lab:lab,say:null,sayT:0,tp:new THREE.Vector3(),ty:0,f:0,d:0,s:0,seen:0,first:true,name:name||'Player',hue:hue,av:'person'};
}
function onPos(p){
  if(!p||p.i===MP.id)return;
  let a=MP.remotes.get(p.i);
  if(!a){a=makeAvatar(p.i,p.n);MP.remotes.set(p.i,a);}
  else if(p.n&&p.n!==a.name){
    a.name=p.n;freeSprite(a.lab);
    a.lab=mkLabel(p.n,'#000a','#fff',256,64,30);a.g.add(a.lab);
  }
  const av=p.a||'person';
  if(av!==a.av)setAvBody(a,av);
  a.f=p.f?1:0;
  a.d=p.d?1:0;
  a.s=p.s?1:0;
  a.tp.set(p.x,0,p.z);
  a.ty=(p.w||0)+Math.PI;
  if(a.first){a.g.position.copy(a.tp);a.g.rotation.y=a.ty;a.first=false;}
  a.seen=performance.now();
  a.g.visible=true;
}
function onSay(p){
  if(!p||p.i===MP.id)return;
  const a=MP.remotes.get(p.i);
  const t=String(p.t||'').slice(0,40);
  if(!t)return;
  flash((p.n||'Player')+': '+t);
  if(!a)return;
  freeSprite(a.say);
  a.say=mkLabel(t,'#fffffff0','#111',512,96,34);
  a.g.add(a.say);
  a.sayT=performance.now()+6000;
}
function dropAvatar(id){
  const a=MP.remotes.get(id);
  if(!a)return;
  freeSprite(a.lab);freeSprite(a.say);
  scene.remove(a.g);
  disposeTree(a.g);
  MP.remotes.delete(id);
}
const tmpV=new THREE.Vector3();
function updateRemotes(dt,now){
  const k=1-Math.exp(-10*dt);
  for(const a of MP.remotes.values()){
    if(now-a.seen>6000){a.g.visible=false;continue;}
    const dist=a.g.position.distanceTo(a.tp);
    a.g.position.lerp(a.tp,k);
    let da=((a.ty-a.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    a.g.rotation.y+=da*k;
    a.body.visible=!!a.f&&!a.d;
    a.mark.visible=!a.f;
    const inf=(window.__lcAvatarInfo&&window.__lcAvatarInfo(a.av))||{h:1.75};
    if(a.f)a.body.position.y=(dist>0.03?Math.abs(Math.sin(now*0.012))*0.04*(inf.sc||1):0)-(a.s?0.42*(inf.sc||1):0);
    else{a.mark.position.y=1.5+Math.sin(now*0.004)*0.12;a.mark.rotation.y+=dt*2;}
    const d=camera.position.distanceTo(a.g.position);
    const h=Math.max(0.35,d*0.04);
    const topY=a.f?(a.d?2.2:Math.max(1.7,inf.h-0.05)):2.0;
    tmpV.set(0,topY+h*0.6,0).applyQuaternion(a.g.quaternion.clone().invert());
    a.lab.position.copy(tmpV);
    a.lab.scale.set(h*a.lab.userData.ar,h,1);
    if(a.say){
      if(now>a.sayT){freeSprite(a.say);a.say=null;}
      else{
        const hs=h*1.3;
        tmpV.set(0,topY+h*1.6+hs*0.5,0).applyQuaternion(a.g.quaternion.clone().invert());
        a.say.position.copy(tmpV);
        a.say.scale.set(hs*a.say.userData.ar,hs,1);
      }
    }
  }
}
function sendPos(now){
  let f,x,z,w=0,dv=0,sv=0;
  const av=window.__lcAvatar||'person';
  const dr=window.__lcDrive;
  if(dr){f=1;x=dr.x;z=dr.z;w=dr.w;if(dr.s){sv=1;}else{dv=1;}}
  else if(playing){f=1;x=camera.position.x;z=camera.position.z;w=yaw;}
  else{f=0;x=controls.target.x;z=controls.target.z;}
  const ls=MP.lastSent;
  const moved=f!==ls.f||dv!==ls.d||sv!==ls.s||av!==ls.a||Math.abs(x-ls.x)>0.03||Math.abs(z-ls.z)>0.03||Math.abs(w-ls.w)>0.03;
  const iv=moved?(MP.pilots<=3?200:350):1000;
  if(now-MP.lastPos<iv)return;
  MP.lastPos=now;
  MP.lastSent={f:f,x:x,z:z,w:w,d:dv,a:av,s:sv};
  send('pos',{i:MP.id,n:MP.name,f:f,d:dv,s:sv,a:av,x:r2(x),z:r2(z),w:r2(w)});
}

/* ----- connection ----- */
let bM=null;
function updateBtn(){
  if(!bM)return;
  bM.textContent=MP.on?('ROOM '+MP.pilots+(MP.host?' \u2605':'')):(MP.want?'MULTI...':'MULTI');
  bM.classList.toggle('on',MP.on);
}
function lockUndo(){
  if(MP.locked)return;
  MP.locked=true;
  document.querySelectorAll('#tools .b').forEach(b=>{
    if(b.textContent==='UNDO'||b.textContent==='REDO'){
      const nb=b.cloneNode(true);
      b.replaceWith(nb);
      nb.addEventListener('click',()=>flash('Undo is off in shared rooms. Use ERASE or DELETE.'));
    }
  });
}
function updatePilots(){
  if(!MP.ch)return;
  const st=MP.ch.presenceState(),list=[];
  for(const k in st){const m=st[k][0]||{};list.push({id:k,name:m.name||'Player',t:m.t||0});}
  list.sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));
  const was=MP.host;
  MP.pilots=Math.max(1,list.length);
  MP.host=list.length===0||list[0].id===MP.id;
  MP.others=list.filter(x=>x.id!==MP.id).map(x=>x.name);
  for(const id of Array.from(MP.remotes.keys())){if(!list.some(x=>x.id===id))dropAvatar(id);}
  if(MP.host&&!was&&MP.on){flash('You are the host now.');sendWorld();}
  updateBtn();
}
async function connect(){
  MP.want=true;
  updateBtn();
  if(MP.ch){try{await MP.sb.removeChannel(MP.ch);}catch(e){}MP.ch=null;}
  try{
    if(!MP.sb){
      const m=await import('https://esm.sh/@supabase/supabase-js@2');
      MP.sb=m.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:20}}});
    }
  }catch(err){
    flash('Could not load the multiplayer library.');
    MP.want=false;updateBtn();return;
  }
  if(!MP.t0)MP.t0=Date.now();
  const ch=MP.sb.channel('studio:'+MP.room,{config:{broadcast:{self:false,ack:false},presence:{key:MP.id}}});
  MP.ch=ch;
  ch.on('broadcast',{event:'put'},m=>{const p=m.payload;if(p&&p.o)p.o.forEach(applyRec);});
  ch.on('broadcast',{event:'del'},m=>{
    const p=m.payload;if(!p||!p.d)return;
    const now=performance.now();
    p.d.forEach(id=>{MP.dead.set(id,now);rmObj(id);});
  });
  ch.on('broadcast',{event:'sky'},m=>{
    const p=m.payload;
    if(p&&typeof p.i==='number'&&p.i!==skyIdx){skyIdx=p.i;applySky(skyIdx);MP.lastSky=skyIdx;}
  });
  ch.on('broadcast',{event:'world'},m=>{if(!MP.host&&m.payload)applyWorld(m.payload);});
  ch.on('broadcast',{event:'launch'},m=>{
    const p=m.payload;if(!p)return;
    const g=findObj(p.id);
    if(g&&CAT[g.userData.k]&&CAT[g.userData.k].rocket){
      MP.fromRemote=true;
      try{launch(g);}finally{MP.fromRemote=false;}
    }
  });
  ch.on('broadcast',{event:'pos'},m=>onPos(m.payload));
  ch.on('broadcast',{event:'say'},m=>onSay(m.payload));
  ch.on('broadcast',{event:'fx'},m=>{const p=m.payload;if(p&&p.i!==MP.id&&window.__lcFx)window.__lcFx(p);});
  ['seat','rk'].forEach(ev=>{
    ch.on('broadcast',{event:ev},m=>{const p=m.payload;if(p&&p.i!==MP.id&&window.__lcRecv)window.__lcRecv(ev,p);});
  });
  ch.on('presence',{event:'sync'},()=>updatePilots());
  ch.on('presence',{event:'join'},p=>{if(MP.host&&p.key!==MP.id)setTimeout(sendWorld,500);});
  ch.on('presence',{event:'leave'},p=>{dropAvatar(p.key);});
  ch.subscribe(async status=>{
    if(status==='SUBSCRIBED'){
      MP.on=true;
      ensureIds();
      MP.known.clear();
      for(const o of objs)MP.known.set(o.userData.id,rec(o).join('|'));
      MP.lastSky=skyIdx;
      lockUndo();
      try{await ch.track({name:MP.name,t:MP.t0});}catch(e){}
      updatePilots();
      flash('Joined "'+MP.room+'". Share: studio-co.html?room='+MP.room);
    }else if(status==='CLOSED'||status==='CHANNEL_ERROR'||status==='TIMED_OUT'){
      MP.on=false;updateBtn();
      if(MP.want)setTimeout(()=>{if(MP.want&&!MP.on&&!document.hidden)connect();},2500);
    }
  });
}
function toggle(){
  if(MP.want){
    if(confirm('Leave room "'+MP.room+'"? The page will reload with your own saved studio.'))location.href='studio.html';
    return;
  }
  if(!MP.name){
    let n='';
    try{n=localStorage.getItem('spacePilot')||'';}catch(e){}
    if(!n){
      n=(prompt('Your name?','Player'+Math.floor(Math.random()*90+10))||'').trim().slice(0,14);
      if(!n)n='Player'+Math.floor(Math.random()*90+10);
      try{localStorage.setItem('spacePilot',n);}catch(e){}
    }
    MP.name=n;
  }
  if(!MP.room){
    const q=new URLSearchParams(location.search).get('room')||'studiohangout';
    MP.room=q.replace(/[^a-z0-9_-]/gi,'').slice(0,32)||'studiohangout';
  }
  connect();
}
function sayPrompt(){
  if(!MP.on){flash('Tap MULTI to join a room first.');return;}
  const t=(prompt('Say something (short):','')||'').trim().slice(0,40);
  if(!t)return;
  send('say',{i:MP.id,n:MP.name,t:t});
  flash('You: '+t);
}
bM=mkTool('MULTI',toggle);
mkTool('CHAT',sayPrompt);
const chatBtn=document.createElement('div');
chatBtn.className='b';
chatBtn.textContent='CHAT';
chatBtn.style.cssText='position:fixed;left:84px;top:calc(10px + env(safe-area-inset-top));z-index:6;display:none';
document.body.appendChild(chatBtn);
chatBtn.addEventListener('click',sayPrompt);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&MP.want&&!MP.on)connect();
});

let lastT=performance.now();
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.1,(now-lastT)/1000);
  lastT=now;
  if(MP.on){
    sendPos(now);
    if(MP.host&&now-MP.lastWorld>12000)sendWorld();
  }
  smoothVehicles(dt);
  updateRemotes(dt,now);
  chatBtn.style.display=(MP.on&&playing&&!window.__lcDrive)?'flex':'none';
}
tick();

if(new URLSearchParams(location.search).get('room'))toggle();
})();
