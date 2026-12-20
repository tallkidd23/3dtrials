(function(){
'use strict';
const SB_URL='https://ocmywrzxxwtwmmpdimyz.supabase.co';
const SB_KEY='sb_publishable_TF6zUmD0g6B8BAhgZWVSCA_5IQvMm7h';
const MP={want:false,on:false,sb:null,ch:null,id:Math.random().toString(36).slice(2,8),name:'',room:'',host:true,t0:0,remotes:new Map(),pilots:1,others:[],lastPos:0,lastSent:{x:0,z:0,w:0,k:0},blocks:new Map(),dead:new Map(),bn:0,mine:[],lastWorld:0};
const r2=v=>Math.round(v*100)/100;
function nid(){return MP.id+'-'+(MP.bn++);}
function hueOf(id){let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%360;return h;}
function send(ev,payload){
  if(!MP.ch||!MP.on)return;
  try{MP.ch.send({type:'broadcast',event:ev,payload});}catch(e){}
}
const tmpA=new THREE.Vector3(),tmpB=new THREE.Vector3();

/* ---------- DOM ---------- */
function mk(tag,css,txt,cls){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  e.style.cssText=css;
  if(txt!==undefined)e.textContent=txt;
  document.body.appendChild(e);
  return e;
}
function guard(e){
  ['touchstart','touchmove','touchend','pointerdown','mousedown'].forEach(t=>e.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
}
const SAFE_B='env(safe-area-inset-bottom)',SAFE_T='env(safe-area-inset-top)';
const round='display:none;position:fixed;z-index:7;width:60px;height:60px;font-size:11px;pointer-events:auto;';
const bMulti=mk('div',round+'right:16px;top:calc(70px + '+SAFE_T+');width:52px;height:52px;','MULTI','btn');
const bBuild=mk('div',round+'right:20px;bottom:calc(270px + '+SAFE_B+');','BUILD','btn');
const bSeek=mk('div',round+'right:20px;bottom:calc(350px + '+SAFE_B+');','SEEK','btn');
const bFound=mk('div',round+'right:20px;bottom:calc(430px + '+SAFE_B+');background:#a8501ccc;border-color:#ffb870;color:#fff;','FOUND!','btn');
const tray=mk('div','display:none;position:fixed;z-index:7;left:50%;transform:translateX(-50%);bottom:calc(96px + '+SAFE_B+');gap:6px;pointer-events:auto;');
const pill='position:static;width:auto;height:44px;border-radius:22px;padding:0 14px;font-size:12px;pointer-events:auto;display:flex;';
function pillBtn(t){
  const e=document.createElement('div');
  e.className='btn';e.style.cssText=pill;e.textContent=t;
  tray.appendChild(e);guard(e);
  return e;
}
const bPlace=pillBtn('PLACE');
const bShape=pillBtn('BLOCK');
const bColor=pillBtn('COLOR');
const bUndo=pillBtn('UNDO');
const bClear=pillBtn('CLEAR MINE');
[bMulti,bBuild,bSeek,bFound].forEach(guard);
const banner=mk('div','display:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(60px + '+SAFE_T+');max-width:84vw;padding:8px 14px;border-radius:10px;background:#000b;color:#fff;font:bold 14px monospace;text-align:center;z-index:9;pointer-events:none;');
const blind=mk('div','display:none;position:fixed;left:0;top:0;right:0;bottom:0;background:#000;color:#fff;align-items:center;justify-content:center;flex-direction:column;font:bold 22px monospace;text-align:center;z-index:8;pointer-events:none;');
let bannerUntil=0;
function say(t,ms){banner.textContent=t;banner.style.display='block';bannerUntil=ms?performance.now()+ms:0;}

/* ---------- avatars ---------- */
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
function mkPerson(hue){
  const g=new THREE.Group();
  const shirt=new THREE.MeshLambertMaterial({color:new THREE.Color().setHSL(hue,0.7,0.55)});
  const skin=new THREE.MeshLambertMaterial({color:0xe0b48a});
  const pants=new THREE.MeshLambertMaterial({color:0x2a3550});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.27,0.6,4,8),shirt);body.position.y=1.15;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),skin);head.position.y=1.72;g.add(head);
  const legL=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.8,6),pants);legL.geometry.translate(0,-0.4,0);legL.position.set(-0.13,0.8,0);g.add(legL);
  const legR=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.8,6),pants);legR.geometry.translate(0,-0.4,0);legR.position.set(0.13,0.8,0);g.add(legR);
  g.userData.legL=legL;g.userData.legR=legR;
  if(!isTouch)g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  return g;
}
function makeAvatar(id,name){
  const g=new THREE.Group();
  const body=mkPerson(hueOf(id)/360);
  g.add(body);
  const lab=mkLabel(name||'Player','#000a','#fff',256,64,30);
  g.add(lab);
  scene.add(g);
  return {g:g,body:body,lab:lab,tp:new THREE.Vector3(),ty:0,seen:0,first:true,name:name||'Player',found:false,walk:0,k:0,board:null};
}
function onPos(p){
  if(!p||p.i===MP.id)return;
  let a=MP.remotes.get(p.i);
  if(!a){a=makeAvatar(p.i,p.n);MP.remotes.set(p.i,a);}
  else if(p.n&&p.n!==a.name){
    a.name=p.n;freeSprite(a.lab);
    a.lab=mkLabel(p.n,'#000a','#fff',256,64,30);a.g.add(a.lab);
  }
  a.k=p.k?1:0;
  a.tp.set(p.x,0,p.z);
  a.ty=(p.w||0)+Math.PI;
  if(a.first){a.g.position.set(p.x,hAt(p.x,p.z),p.z);a.g.rotation.y=a.ty;a.first=false;}
  a.seen=performance.now();
}
function dropAvatar(id){
  const a=MP.remotes.get(id);
  if(!a)return;
  freeSprite(a.lab);
  scene.remove(a.g);
  a.g.traverse(o=>{
    if(o.geometry)o.geometry.dispose();
    if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}
  });
  MP.remotes.delete(id);
}
function updateRemotes(dt,now){
  const k=1-Math.exp(-10*dt);
  camera.getWorldPosition(tmpA);
  for(const a of MP.remotes.values()){
    const live=now-a.seen<6000&&!a.found;
    a.g.visible=live;
    if(!live)continue;
    const px=a.g.position.x,pz=a.g.position.z;
    const nx=px+(a.tp.x-px)*k,nz=pz+(a.tp.z-pz)*k;
    const moved=Math.hypot(nx-px,nz-pz)/Math.max(dt,0.001);
    a.g.position.set(nx,hAt(nx,nz),nz);
    const da=((a.ty-a.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    a.g.rotation.y+=da*k;
    if(a.k&&!a.board&&window.__lcMkBoard){a.board=window.__lcMkBoard();a.g.add(a.board);}
    if(a.board)a.board.visible=!!a.k;
    a.walk+=moved>0.3?dt*9:0;
    const sw=(moved>0.3&&!a.k)?Math.sin(a.walk)*0.6:0;
    a.body.userData.legL.rotation.x=sw;
    a.body.userData.legR.rotation.x=-sw;
    a.lab.visible=!HS.on;
    const d=tmpA.distanceTo(a.g.position);
    const h=Math.max(0.35,d*0.045);
    tmpB.set(0,2.0+h*0.6,0).applyQuaternion(a.g.quaternion.clone().invert());
    a.lab.position.copy(tmpB);
    a.lab.scale.set(h*a.lab.userData.ar,h,1);
  }
}
function sendPos(now){
  camera.getWorldPosition(tmpA);
  camera.getWorldDirection(tmpB);
  let x=tmpA.x,z=tmpA.z,w=Math.atan2(-tmpB.x,-tmpB.z),kk=0;
  const sk=window.__lcSkate;
  if(sk){x=sk.x;z=sk.z;w=sk.w;kk=1;}
  const ls=MP.lastSent;
  const moved=kk!==ls.k||Math.abs(x-ls.x)>0.05||Math.abs(z-ls.z)>0.05||Math.abs(w-ls.w)>0.05;
  const iv=moved?(MP.pilots<=3?200:350):1000;
  if(now-MP.lastPos<iv)return;
  MP.lastPos=now;MP.lastSent={x:x,z:z,w:w,k:kk};
  send('pos',{i:MP.id,n:MP.name,x:r2(x),z:r2(z),w:r2(w),k:kk});
}

/* ---------- kid block builder ---------- */
const COLORS=[0xe53935,0x1e88e5,0xfdd835,0x43a047,0xfb8c00,0x8e24aa,0xf5f5f5,0x6d4c41];
const SHAPES=[
  {n:'BLOCK',h:1.2,geo:()=>new THREE.BoxGeometry(1.2,1.2,1.2),obs:[[0,0,0.85]]},
  {n:'WALL',h:1.8,geo:()=>new THREE.BoxGeometry(3,1.8,0.3),obs:[[-1.1,0,0.45],[0,0,0.45],[1.1,0,0.45]]},
  {n:'CRATE',h:2.4,geo:()=>new THREE.BoxGeometry(2.4,2.4,2.4),obs:[[0,0,1.6]]},
  {n:'LOG',h:0.7,geo:()=>{const g=new THREE.CylinderGeometry(0.35,0.35,3,10);g.rotateZ(Math.PI/2);return g;},obs:[[-1.1,0,0.5],[0,0,0.5],[1.1,0,0.5]]},
  {n:'TENT',h:2,geo:()=>{const g=new THREE.ConeGeometry(1.5,2,4);g.rotateY(Math.PI/4);return g;},obs:[[0,0,1.3]]}
];
const geoCache=SHAPES.map(s=>s.geo());
let curShape=0,curColor=0;
function refreshPills(){
  bShape.textContent=SHAPES[curShape].n;
  bColor.textContent='COLOR';
  bColor.style.borderColor='#'+COLORS[curColor].toString(16).padStart(6,'0');
  bColor.style.boxShadow='0 0 0 4px #'+COLORS[curColor].toString(16).padStart(6,'0')+'88 inset';
}
function addBlock(r){
  const id=r[0];
  if(MP.blocks.has(id)||!SHAPES[r[1]])return;
  const sh=SHAPES[r[1]];
  const m=new THREE.Mesh(geoCache[r[1]],new THREE.MeshLambertMaterial({color:COLORS[r[2]%COLORS.length]}));
  m.position.set(r[3],hAt(r[3],r[4])+sh.h/2,r[4]);
  m.rotation.y=r[5];
  if(!isTouch){m.castShadow=true;m.receiveShadow=true;}
  scene.add(m);
  const c=Math.cos(r[5]),s=Math.sin(r[5]),obs=[];
  sh.obs.forEach(o=>{
    const wx=r[3]+o[0]*c+o[1]*s,wz=r[4]-o[0]*s+o[1]*c;
    const ob=[wx,wz,o[2]];
    obstacles.push(ob);obs.push(ob);
  });
  MP.blocks.set(id,{rec:r,mesh:m,obs:obs,born:performance.now()});
}
function removeBlock(id){
  const b=MP.blocks.get(id);
  if(!b)return;
  scene.remove(b.mesh);
  b.mesh.material.dispose();
  b.obs.forEach(o=>{const i=obstacles.indexOf(o);if(i>=0)obstacles.splice(i,1);});
  MP.blocks.delete(id);
}
function placeBlock(){
  if(MP.mine.length>=60){say('You have 60 blocks. UNDO or CLEAR MINE first.',2500);return;}
  if(MP.blocks.size>=300){say('The park is full of blocks!',2500);return;}
  camera.getWorldDirection(tmpB);tmpB.y=0;
  if(tmpB.lengthSq()<1e-4)return;
  tmpB.normalize();
  camera.getWorldPosition(tmpA);
  let x=tmpA.x+tmpB.x*3.2,z=tmpA.z+tmpB.z*3.2;
  x=Math.round(x/0.6)*0.6;z=Math.round(z/0.6)*0.6;
  const yaw=Math.atan2(-tmpB.x,-tmpB.z);
  const r=Math.round(yaw/(Math.PI/2))*(Math.PI/2);
  const rec=[nid(),curShape,curColor,+x.toFixed(2),+z.toFixed(2),+r.toFixed(3)];
  addBlock(rec);
  MP.mine.push(rec[0]);
  send('bput',{b:[rec]});
}
function undoBlock(){
  const id=MP.mine.pop();
  if(!id){say('Nothing to undo.',1500);return;}
  removeBlock(id);
  MP.dead.set(id,performance.now());
  send('bdel',{d:[id]});
}
function clearMine(){
  if(!MP.mine.length){say('You have no blocks.',1500);return;}
  const ids=MP.mine.slice();
  MP.mine.length=0;
  const now=performance.now();
  ids.forEach(id=>{removeBlock(id);MP.dead.set(id,now);});
  send('bdel',{d:ids});
}
bBuild.addEventListener('click',()=>{
  tray.style.display=(tray.style.display==='none')?'flex':'none';
  bBuild.classList.toggle('on',tray.style.display==='flex');
  refreshPills();
});
bPlace.addEventListener('click',placeBlock);
bShape.addEventListener('click',()=>{curShape=(curShape+1)%SHAPES.length;refreshPills();});
bColor.addEventListener('click',()=>{curColor=(curColor+1)%COLORS.length;refreshPills();});
bUndo.addEventListener('click',undoBlock);
bClear.addEventListener('click',clearMine);
function sendBlockWorld(){
  if(!MP.on||!MP.host)return;
  MP.lastWorld=performance.now();
  const all=[];
  MP.blocks.forEach(b=>all.push(b.rec));
  for(let i=0;i<Math.max(1,all.length);i+=60)send('bworld',{b:all.slice(i,i+60),first:i===0,last:i+60>=all.length});
}
let worldIds=null;
function onBWorld(p){
  if(!p||MP.host)return;
  if(p.first)worldIds=new Set();
  const now=performance.now();
  (p.b||[]).forEach(r=>{
    if(worldIds)worldIds.add(r[0]);
    if(MP.dead.has(r[0])&&now-MP.dead.get(r[0])<4000)return;
    addBlock(r);
  });
  if(p.last&&worldIds){
    for(const id of Array.from(MP.blocks.keys())){
      const b=MP.blocks.get(id);
      const mine=MP.mine.indexOf(id)>=0;
      if(!worldIds.has(id)&&!(mine&&now-b.born<4000)&&!mine)removeBlock(id);
    }
    worldIds=null;
  }
}

/* ---------- hide and seek ---------- */
const HS={on:false,seeker:'',sname:'',phase:'',endAt:0,found:new Set(),total:0,t0:0,lastTxt:0};
const HIDE_MS=30000,SEEK_MS=180000;
function hsStart(sid,sname,total){
  HS.on=true;HS.seeker=sid;HS.sname=sname;HS.phase='count';
  HS.endAt=performance.now()+HIDE_MS;HS.t0=performance.now();
  HS.found=new Set();HS.total=total;
  MP.remotes.forEach(a=>{a.found=false;});
  bSeek.textContent='STOP';bSeek.classList.add('on');
}
function hsEnd(msg){
  if(!HS.on)return;
  HS.on=false;
  blind.style.display='none';
  bFound.style.display='none';
  bSeek.textContent='SEEK';bSeek.classList.remove('on');
  MP.remotes.forEach(a=>{a.found=false;});
  say(msg,7000);
}
function mmss(ms){
  const s=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function markFound(id){
  HS.found.add(id);
  const a=MP.remotes.get(id);
  if(a)a.found=true;
  if(id===MP.id)say('You were found! Good hiding!',4000);
  if(HS.seeker===MP.id&&HS.found.size>=HS.total){
    const m='Everyone found in '+mmss(performance.now()-HS.t0).replace(/^/,'')+'!';
    send('hs',{k:'end',m:m});
    hsEnd(m);
  }
}
bSeek.addEventListener('click',()=>{
  if(HS.on){
    send('hs',{k:'end',m:'Round stopped.'});
    hsEnd('Round stopped.');
    return;
  }
  if(!MP.on||MP.pilots<2){say('Hide and seek needs friends in the room. Tap MULTI first.',3500);return;}
  const total=MP.pilots-1;
  send('hs',{k:'start',s:MP.id,n:MP.name,t:total});
  hsStart(MP.id,MP.name,total);
});
bFound.addEventListener('click',()=>{
  if(!HS.on||HS.seeker!==MP.id||HS.phase!=='seek')return;
  camera.getWorldPosition(tmpA);
  camera.getWorldDirection(tmpB);tmpB.y=0;tmpB.normalize();
  let best=null,bd=1e9;
  MP.remotes.forEach((a,id)=>{
    if(a.found||performance.now()-a.seen>6000)return;
    const dx=a.g.position.x-tmpA.x,dz=a.g.position.z-tmpA.z,d=Math.hypot(dx,dz);
    if(d>4.5||d<0.01)return;
    const dot=(dx*tmpB.x+dz*tmpB.z)/d;
    if(dot<0.4)return;
    if(d<bd){bd=d;best=id;}
  });
  if(!best){say('Nobody close enough in front of you.',1800);return;}
  send('hs',{k:'found',id:best});
  markFound(best);
});
function onHS(p){
  if(!p)return;
  if(p.k==='start'){
    if(HS.on)return;
    hsStart(p.s,p.n,p.t);
  }else if(p.k==='found'){
    if(HS.on)markFound(p.id);
  }else if(p.k==='end'){
    hsEnd(p.m||'Round over.');
  }
}
function hsTick(now){
  if(!HS.on){
    if(bannerUntil&&now>bannerUntil){banner.style.display='none';bannerUntil=0;}
    blind.style.display='none';
    bFound.style.display='none';
    return;
  }
  if(HS.phase==='count'&&now>=HS.endAt){HS.phase='seek';HS.endAt=now+SEEK_MS;}
  else if(HS.phase==='seek'&&now>=HS.endAt){
    hsEnd(HS.seeker===MP.id?'Time is up! The hiders win!':'Time is up! You stayed hidden - you win!');
    return;
  }
  if(now-HS.lastTxt<200)return;
  HS.lastTxt=now;
  const left=HS.endAt-now;
  const iAmSeeker=HS.seeker===MP.id;
  bFound.style.display=(iAmSeeker&&HS.phase==='seek')?'flex':'none';
  if(iAmSeeker&&HS.phase==='count'){
    blind.style.display='flex';
    blind.innerHTML='<div>Close your eyes and count!</div><div style="font-size:80px;margin-top:12px">'+Math.ceil(left/1000)+'</div><div style="font-size:14px;margin-top:10px">Players are hiding...</div>';
    banner.style.display='none';
  }else{
    blind.style.display='none';
    banner.style.display='block';
    bannerUntil=0;
    if(HS.phase==='count')banner.textContent=iAmSeeker?'':(HS.sname+' is counting! HIDE! '+Math.ceil(left/1000));
    else if(iAmSeeker)banner.textContent='Find everyone! Found '+HS.found.size+'/'+HS.total+'  -  '+mmss(left);
    else banner.textContent=(HS.found.has(MP.id)?'You were found! ':'Stay hidden! ')+mmss(left)+' left';
  }
}

/* ---------- connection ---------- */
function updateBtn(){
  bMulti.textContent=MP.on?(MP.pilots+(MP.host?'\u2605':'')+' IN'):(MP.want?'...':'MULTI');
  bMulti.classList.toggle('on',MP.on);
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
  if(HS.on&&HS.seeker!==MP.id&&!list.some(x=>x.id===HS.seeker))hsEnd('The seeker left. Round over.');
  if(MP.host&&!was&&MP.on)sendBlockWorld();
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
    say('Could not load the multiplayer library.',3000);
    MP.want=false;updateBtn();return;
  }
  if(!MP.t0)MP.t0=Date.now();
  const ch=MP.sb.channel('dolores:'+MP.room,{config:{broadcast:{self:false,ack:false},presence:{key:MP.id}}});
  MP.ch=ch;
  ch.on('broadcast',{event:'pos'},m=>onPos(m.payload));
  ch.on('broadcast',{event:'bput'},m=>{
    const p=m.payload;if(!p||!p.b)return;
    const now=performance.now();
    p.b.forEach(r=>{if(MP.dead.has(r[0])&&now-MP.dead.get(r[0])<4000)return;addBlock(r);});
  });
  ch.on('broadcast',{event:'bdel'},m=>{
    const p=m.payload;if(!p||!p.d)return;
    const now=performance.now();
    p.d.forEach(id=>{MP.dead.set(id,now);removeBlock(id);});
  });
  ch.on('broadcast',{event:'bworld'},m=>onBWorld(m.payload));
  ch.on('broadcast',{event:'hs'},m=>onHS(m.payload));
  ch.on('presence',{event:'sync'},()=>updatePilots());
  ch.on('presence',{event:'join'},p=>{if(MP.host&&p.key!==MP.id)setTimeout(sendBlockWorld,500);});
  ch.on('presence',{event:'leave'},p=>{dropAvatar(p.key);});
  ch.subscribe(async status=>{
    if(status==='SUBSCRIBED'){
      MP.on=true;
      try{await ch.track({name:MP.name,t:MP.t0});}catch(e){}
      updatePilots();
      say('Joined "'+MP.room+'". Share: dolores-co.html?room='+MP.room,4000);
    }else if(status==='CLOSED'||status==='CHANNEL_ERROR'||status==='TIMED_OUT'){
      MP.on=false;updateBtn();
      if(MP.want)setTimeout(()=>{if(MP.want&&!MP.on&&!document.hidden)connect();},2500);
    }
  });
}
async function leave(){
  MP.want=false;MP.on=false;
  if(MP.ch&&MP.sb){try{await MP.sb.removeChannel(MP.ch);}catch(e){}}
  MP.ch=null;MP.host=true;MP.pilots=1;MP.others=[];
  for(const id of Array.from(MP.remotes.keys()))dropAvatar(id);
  if(HS.on)hsEnd('Left the room.');
  updateBtn();
  say('Left the room. Your blocks stay with you.',3000);
}
function toggle(){
  if(MP.want){
    if(confirm('Leave room "'+MP.room+'"?'))leave();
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
    const q=new URLSearchParams(location.search).get('room')||'doloreshangout';
    MP.room=q.replace(/[^a-z0-9_-]/gi,'').slice(0,32)||'doloreshangout';
  }
  connect();
}
bMulti.addEventListener('click',toggle);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&MP.want&&!MP.on)connect();
});

/* ---------- main tick ---------- */
const uiEl=document.getElementById('ui');
let lastT=performance.now(),vis=false;
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.1,(now-lastT)/1000);
  lastT=now;
  const show=!!uiEl&&getComputedStyle(uiEl).display!=='none';
  if(show!==vis){
    vis=show;
    const d=show?'flex':'none';
    bMulti.style.display=d;bBuild.style.display=d;bSeek.style.display=d;
    if(!show)tray.style.display='none';
  }
  if(MP.on){
    sendPos(now);
    if(MP.host&&now-MP.lastWorld>12000)sendBlockWorld();
  }
  updateRemotes(dt,now);
  hsTick(now);
}
refreshPills();
tick();

if(new URLSearchParams(location.search).get('room'))toggle();
})();
