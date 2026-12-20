(function(){
'use strict';
function B(g,x,y,z,sx,sy,sz,c,o){return add(g,new THREE.BoxGeometry(sx,sy,sz),M(c,o),x,y,z);}
function S(g,x,y,z,r,c,sc,o){const m=add(g,new THREE.SphereGeometry(r,12,10),M(c,o),x,y,z);if(sc)m.scale.set(sc[0],sc[1],sc[2]);return m;}
function K(g,x,y,z,r,h,c,o){return add(g,new THREE.ConeGeometry(r,h,8),M(c,o),x,y,z);}
function Cy(g,x,y,z,rt,rb,h,c,o){return add(g,new THREE.CylinderGeometry(rt,rb,h,12),M(c,o),x,y,z);}
const EM=(c,i)=>({emissive:c,emissiveIntensity:i||1});

const AV={
  person:{n:'Person',e:'\u{1F9CD}',h:1.75,eye:1.6,sp:1},
  knight:{n:'Knight',e:'\u2694\uFE0F',h:2.0,eye:1.75,sp:1,act:'CLANG',say:'For the kingdom!',build(g){
    const a=0xaab2bb,d=0x8f98a2;
    B(g,-0.12,0.42,0,0.18,0.84,0.2,d);B(g,0.12,0.42,0,0.18,0.84,0.2,d);
    B(g,-0.12,0.06,0.04,0.2,0.12,0.28,0x4a4f55);B(g,0.12,0.06,0.04,0.2,0.12,0.28,0x4a4f55);
    B(g,0,1.15,0,0.5,0.6,0.3,0xb8c0c8);B(g,0,1.05,0.16,0.26,0.62,0.02,0xc0392b);
    B(g,0,0.85,0,0.52,0.06,0.32,0x5a3a22);
    S(g,-0.33,1.42,0,0.13,a);S(g,0.33,1.42,0,0.13,a);
    B(g,-0.34,1.1,0,0.13,0.55,0.15,d);B(g,0.34,1.1,0,0.13,0.55,0.15,d);
    B(g,0,1.62,0,0.3,0.32,0.3,a);B(g,0,1.62,0.155,0.22,0.04,0.01,0x111111);B(g,0,1.54,0.155,0.02,0.14,0.01,0x111111);
    B(g,0,1.86,-0.03,0.06,0.2,0.32,0xc0392b);
    B(g,0.46,1.25,0.28,0.05,0.95,0.02,0xe6eaee);B(g,0.46,0.8,0.28,0.24,0.04,0.05,0xd4a017);B(g,0.46,0.72,0.28,0.04,0.12,0.04,0x4a2a12);
    B(g,-0.46,1.12,0.18,0.05,0.55,0.42,0x1e5aa8);B(g,-0.485,1.12,0.18,0.02,0.2,0.2,0xf2c230);
  }},
  astronaut:{n:'Astronaut',e:'\u{1F468}\u200D\u{1F680}',h:1.95,eye:1.62,sp:1,act:'BEEP',say:'Houston, we are go!',build(g){
    const w=0xf5f5f5;
    B(g,-0.13,0.42,0,0.2,0.84,0.22,w);B(g,0.13,0.42,0,0.2,0.84,0.22,w);
    B(g,-0.13,0.06,0.03,0.22,0.12,0.3,0x8a8f95);B(g,0.13,0.06,0.03,0.22,0.12,0.3,0x8a8f95);
    B(g,0,1.15,0,0.55,0.62,0.34,w);B(g,0,1.22,0.18,0.24,0.16,0.02,0x2a6fd0,EM(0x2a6fd0,0.6));
    B(g,-0.1,1.02,0.18,0.06,0.06,0.02,0xd32f2f);B(g,0.1,1.02,0.18,0.06,0.06,0.02,0x43a047);
    B(g,-0.38,1.12,0,0.16,0.6,0.18,w);B(g,0.38,1.12,0,0.16,0.6,0.18,w);
    B(g,-0.38,0.78,0,0.17,0.12,0.19,0xc8c8c8);B(g,0.38,0.78,0,0.17,0.12,0.19,0xc8c8c8);
    B(g,0,1.18,-0.27,0.42,0.6,0.2,0xdcdcdc);
    S(g,0,1.66,0,0.25,0xf8f8f8);
    S(g,0,1.66,0.08,0.19,0xd9a520,[1,0.85,0.75],{metalness:0.6,roughness:0.2});
  }},
  mascot_bear:{n:'Bear Mascot',e:'\u{1F43B}',h:2.4,eye:2.0,sp:1,act:'CHEER',say:'GO TEAM GO!',build(g){
    const c=0x8b5a2b;
    B(g,-0.2,0.4,0,0.28,0.8,0.3,c);B(g,0.2,0.4,0,0.28,0.8,0.3,c);
    B(g,-0.2,0.06,0.1,0.3,0.12,0.4,0x6b4a2b);B(g,0.2,0.06,0.1,0.3,0.12,0.4,0x6b4a2b);
    S(g,0,1.0,0,0.45,c,[1,1.15,0.9]);B(g,0,1.0,0,0.8,0.6,0.58,0x1e88e5);B(g,0,1.02,0.3,0.3,0.3,0.02,0xffffff);
    B(g,-0.52,1.0,0,0.2,0.6,0.22,c);B(g,0.52,1.0,0,0.2,0.6,0.22,c);
    S(g,0,1.75,0,0.46,c);S(g,-0.34,2.12,0,0.15,c);S(g,0.34,2.12,0,0.15,c);
    S(g,-0.34,2.12,0.07,0.08,0xe8a0a0);S(g,0.34,2.12,0.07,0.08,0xe8a0a0);
    S(g,0,1.65,0.38,0.19,0xe8c898,[1,0.8,0.8]);S(g,0,1.7,0.55,0.06,0x111111);
    S(g,-0.17,1.84,0.38,0.08,0xffffff);S(g,0.17,1.84,0.38,0.08,0xffffff);
    S(g,-0.17,1.84,0.45,0.04,0x111111);S(g,0.17,1.84,0.45,0.04,0x111111);
  }},
  mascot_bird:{n:'Bird Mascot',e:'\u{1F424}',h:2.4,eye:2.0,sp:1,act:'CHEEP',say:'Cheep cheep! Let us go!',build(g){
    const y=0xffd23a,o=0xff8a1a;
    S(g,0,0.95,0,0.5,y,[1,1.1,0.9]);S(g,0,1.8,0,0.45,y);
    K(g,0,1.72,0.52,0.15,0.36,o).rotation.x=Math.PI/2;
    S(g,-0.18,1.9,0.38,0.09,0xffffff);S(g,0.18,1.9,0.38,0.09,0xffffff);
    S(g,-0.18,1.9,0.46,0.045,0x111111);S(g,0.18,1.9,0.46,0.045,0x111111);
    K(g,-0.1,2.3,0,0.06,0.25,o);K(g,0,2.35,0,0.06,0.3,o);K(g,0.1,2.3,0,0.06,0.25,o);
    B(g,-0.58,1.0,0,0.1,0.6,0.4,0xffc107);B(g,0.58,1.0,0,0.1,0.6,0.4,0xffc107);
    B(g,-0.15,0.3,0,0.07,0.6,0.07,o);B(g,0.15,0.3,0,0.07,0.6,0.07,o);
    B(g,-0.15,0.04,0.12,0.2,0.05,0.3,o);B(g,0.15,0.04,0.12,0.2,0.05,0.3,o);
    B(g,0,1.35,0.4,0.3,0.1,0.06,0xd32f2f);
  }},
  robot:{n:'Robot',e:'\u{1F916}',h:2.3,eye:1.9,sp:1,act:'BEEP',say:'BEEP BOOP. HELLO FRIEND.',build(g){
    const s=0xc0c6cc;
    B(g,-0.16,0.45,0,0.2,0.9,0.22,0x9aa0a6);B(g,0.16,0.45,0,0.2,0.9,0.22,0x9aa0a6);
    B(g,-0.16,0.05,0.05,0.24,0.1,0.34,0x555a60);B(g,0.16,0.05,0.05,0.24,0.1,0.34,0x555a60);
    B(g,0,1.2,0,0.6,0.7,0.4,s);B(g,0,1.25,0.21,0.2,0.2,0.02,0x33ff99,EM(0x33ff99,1));
    B(g,-0.42,1.2,0,0.14,0.7,0.16,0x9aa0a6);B(g,0.42,1.2,0,0.14,0.7,0.16,0x9aa0a6);
    B(g,-0.42,0.8,0,0.18,0.12,0.2,0x555a60);B(g,0.42,0.8,0,0.18,0.12,0.2,0x555a60);
    B(g,0,1.78,0,0.4,0.34,0.36,0xd6dbe0);
    B(g,-0.1,1.8,0.19,0.1,0.06,0.02,0x44ccff,EM(0x44ccff,1));B(g,0.1,1.8,0.19,0.1,0.06,0.02,0x44ccff,EM(0x44ccff,1));
    B(g,0,2.04,0,0.03,0.2,0.03,0x555a60);S(g,0,2.17,0,0.055,0xff4444,null,EM(0xff4444,1));
  }},
  wizard:{n:'Wizard',e:'\u{1F9D9}',h:2.4,eye:1.7,sp:1,act:'ZAP',say:'Abra-ca-dabra!',build(g){
    const p=0x4a2a8a;
    add(g,new THREE.CylinderGeometry(0.2,0.5,1.15,12),M(p),0,0.58,0);
    B(g,0,0.95,0,0.5,0.06,0.4,0xd4a017);
    B(g,-0.3,1.1,0,0.14,0.5,0.16,p);B(g,0.3,1.1,0,0.14,0.5,0.16,p);
    S(g,0,1.5,0,0.2,0xe0b48a);K(g,0,1.28,0.12,0.14,0.42,0xeeeeee).rotation.x=Math.PI;
    Cy(g,0,1.66,0,0.42,0.42,0.04,p);K(g,0,2.0,0,0.24,0.7,p);
    B(g,0,1.9,0.2,0.08,0.08,0.02,0xf2c230,EM(0xf2c230,0.6));
    B(g,0.46,1.0,0.18,0.04,1.8,0.04,0x6b4a2b);S(g,0.46,1.95,0.18,0.1,0x66ccff,null,EM(0x66ccff,1));
  }},
  godzilla:{n:'Godzilla',e:'\u{1F432}',h:7.8,eye:5.0,sp:2.2,step:5,sc:2,act:'ROAR',say:'GODZILLA ROARS!',build(g){
    const d=0x35473d,l=0x56695d,pl=0xa9c8e8,pe=EM(0x4a80c0,0.5);
    B(g,-0.4,0.75,0,0.5,1.5,0.6,d);B(g,0.4,0.75,0,0.5,1.5,0.6,d);
    B(g,-0.4,0.08,0.25,0.55,0.16,0.9,d);B(g,0.4,0.08,0.25,0.55,0.16,0.9,d);
    B(g,0,2.2,0,1.3,1.6,0.9,d);B(g,0,2.1,0.46,0.9,1.3,0.06,l);
    B(g,-0.82,2.4,0.3,0.25,0.7,0.25,d);B(g,0.82,2.4,0.3,0.25,0.7,0.25,d);
    B(g,-0.82,2.0,0.4,0.2,0.1,0.2,0xf2eedc);B(g,0.82,2.0,0.4,0.2,0.1,0.2,0xf2eedc);
    B(g,0,3.15,0.15,0.6,0.4,0.6,d);B(g,0,3.45,0.35,0.7,0.6,0.85,d);B(g,0,3.12,0.45,0.6,0.16,0.7,d);
    for(let i=0;i<6;i++){B(g,-0.22+i*0.088,3.2,0.83,0.05,0.08,0.04,0xffffff);}
    B(g,-0.2,3.58,0.78,0.12,0.08,0.02,0xffee55,EM(0xffee55,1));B(g,0.2,3.58,0.78,0.12,0.08,0.02,0xffee55,EM(0xffee55,1));
    for(let i=0;i<6;i++){B(g,0,3.2-i*0.42,-0.5-i*0.02,0.08,0.5,0.5,pl,pe).rotation.x=Math.PI/4;}
    for(let i=0;i<5;i++){
      B(g,0,1.4-i*0.17,-0.7-i*0.6,0.7-i*0.12,0.65-i*0.1,0.8,d);
      B(g,0,1.4-i*0.17+0.4-i*0.05,-0.7-i*0.6,0.08,0.3,0.3,pl,pe).rotation.x=Math.PI/4;
    }
  }},
  trex:{n:'T-Rex',e:'\u{1F996}',h:3.7,eye:2.9,sp:1.8,step:3,sc:1.3,act:'ROAR',say:'RAWWWR!',build(g){
    const c=0x6b8e3a,b=0xcbd89a;
    B(g,-0.32,0.65,0.05,0.34,1.3,0.45,c);B(g,0.32,0.65,0.05,0.34,1.3,0.45,c);
    B(g,-0.32,0.06,0.28,0.36,0.12,0.6,c);B(g,0.32,0.06,0.28,0.36,0.12,0.6,c);
    B(g,0,1.55,-0.1,0.75,0.85,1.6,c);B(g,0,1.4,0.1,0.55,0.5,1.1,b);
    B(g,0,2.0,0.65,0.5,0.6,0.5,c);B(g,0,2.2,1.1,0.55,0.55,0.95,c);B(g,0,1.85,1.25,0.48,0.14,0.8,c);
    for(let i=0;i<5;i++){B(g,-0.18+i*0.09,2.0,1.6,0.04,0.08,0.04,0xffffff);}
    B(g,-0.2,2.4,1.2,0.1,0.08,0.02,0xffee55,EM(0xffee55,0.8));B(g,0.2,2.4,1.2,0.1,0.08,0.02,0xffee55,EM(0xffee55,0.8));
    B(g,-0.3,1.5,0.85,0.1,0.35,0.12,c);B(g,0.3,1.5,0.85,0.1,0.35,0.12,c);
    B(g,0,1.4,-1.2,0.55,0.5,1.0,c);B(g,0,1.2,-2.0,0.35,0.3,1.0,c);B(g,0,1.0,-2.8,0.2,0.18,0.9,c);
    for(let i=0;i<5;i++)K(g,0,2.05-i*0.12,-0.3-i*0.45,0.07,0.2,0x4a6a2a);
  }},
  trike:{n:'Triceratops',e:'\u{1F995}',h:2.4,eye:1.8,sp:1.3,step:2.4,sc:1.1,act:'BELLOW',say:'MOOOOAR!',build(g){
    const c=0x8a7a4a;
    B(g,0,0.95,0,0.95,0.85,1.7,c);B(g,0,0.7,0.05,0.8,0.3,1.3,0xcbbf90);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(a=>B(g,a[0]*0.38,0.35,a[1]*0.55,0.32,0.7,0.34,c));
    B(g,0,1.35,0.95,1.2,1.0,0.1,0xa8553a).rotation.x=-0.35;
    for(let i=-2;i<=2;i++)K(g,i*0.25,1.86,0.82,0.06,0.15,0xe8d9a0);
    B(g,0,0.95,1.3,0.5,0.5,0.7,c);B(g,0,0.78,1.72,0.2,0.18,0.25,0xe8d9a0);
    K(g,-0.22,1.3,1.5,0.06,0.6,0xf5efd8).rotation.x=1.2;K(g,0.22,1.3,1.5,0.06,0.6,0xf5efd8).rotation.x=1.2;
    K(g,0,1.05,1.7,0.07,0.25,0xf5efd8).rotation.x=1.0;
    B(g,-0.2,1.1,1.62,0.08,0.08,0.02,0x111111);B(g,0.2,1.1,1.62,0.08,0.08,0.02,0x111111);
    B(g,0,0.8,-1.1,0.4,0.35,0.7,c);B(g,0,0.7,-1.6,0.2,0.2,0.5,c);
  }},
  raptor:{n:'Raptor',e:'\u{1F98E}',h:2.0,eye:1.55,sp:1.9,step:2,sc:1.1,act:'SCREECH',say:'SKREEEE!',build(g){
    const c=0x4a7a5a,o=0xe0832a;
    B(g,0,0.95,0,0.28,0.4,0.9,c);B(g,0,0.8,0.05,0.2,0.15,0.7,0xc9d8a0);
    [-1,1].forEach(s=>{
      B(g,s*0.17,0.75,-0.05,0.14,0.5,0.22,c);B(g,s*0.17,0.35,0.1,0.1,0.5,0.12,c);B(g,s*0.17,0.05,0.22,0.12,0.06,0.3,c);
      K(g,s*0.17,0.12,0.38,0.03,0.12,0xf5efd8).rotation.x=Math.PI/2;
      B(g,s*0.17,0.95,0.5,0.06,0.3,0.06,c);
    });
    B(g,0,1.25,0.5,0.14,0.45,0.16,c).rotation.x=-0.3;
    B(g,0,1.5,0.75,0.18,0.18,0.45,c);B(g,0,1.4,0.85,0.14,0.05,0.38,0xf5efd8);
    B(g,-0.1,1.56,0.8,0.04,0.05,0.04,0xffee55,EM(0xffee55,0.8));B(g,0.1,1.56,0.8,0.04,0.05,0.04,0xffee55,EM(0xffee55,0.8));
    B(g,0,0.95,-0.9,0.16,0.18,1.0,c);B(g,0,0.9,-1.7,0.1,0.1,0.8,c);
    for(let i=0;i<4;i++)B(g,0,1.17,-0.25+i*0.25,0.3,0.03,0.08,o);
  }}
};
const ORDER=['person','knight','astronaut','mascot_bear','mascot_bird','robot','wizard','godzilla','trex','trike','raptor'];
window.__lcAvatarInfo=id=>AV[id]||AV.person;
window.__lcAvatarBuild=id=>{
  const a=AV[id];
  if(!a||!a.build)return null;
  const g=new THREE.Group();
  a.build(g);
  if(a.sc&&a.sc!==1)g.scale.setScalar(a.sc);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  return g;
};

let myAv='person';
try{const s=localStorage.getItem('lcAvatar');if(s&&AV[s])myAv=s;}catch(e){}
window.__lcAvatar=myAv;

const menuRow=document.getElementById('menus');
const selAv=document.createElement('select');
selAv.className='sel';
ORDER.forEach(id=>{const o=document.createElement('option');o.value=id;o.textContent=AV[id].e+' Me: '+AV[id].n;selAv.appendChild(o);});
selAv.value=myAv;
if(menuRow)menuRow.insertBefore(selAv,menuRow.firstChild);
selAv.addEventListener('change',()=>{
  myAv=selAv.value;
  window.__lcAvatar=myAv;
  try{localStorage.setItem('lcAvatar',myAv);}catch(e){}
  if(myAv==='person'&&playing)camera.position.y=1.6;
  flash('You are now: '+AV[myAv].n+'. Tap PLAY to try it!');
});

/* ---------- sounds ---------- */
let ac=null;
function actx(){
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
  return ac;
}
function tone(f0,f1,delay,dur,type,vol){
  const a=actx();
  if(!a)return;
  try{
    const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
    o.type=type;
    o.frequency.setValueAtTime(f0,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(vol,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g);g.connect(a.destination);
    o.start(t);o.stop(t+dur+0.02);
  }catch(e){}
}
const SND={
  godzilla:v=>{tone(180,40,0,1.4,'sawtooth',v);tone(120,35,0.05,1.4,'square',v*0.6);tone(900,300,0,0.5,'sawtooth',v*0.3);},
  trex:v=>{tone(220,50,0,1.0,'sawtooth',v);tone(150,40,0.05,1.0,'square',v*0.5);},
  trike:v=>{tone(140,90,0,0.8,'sawtooth',v);tone(210,130,0,0.8,'triangle',v*0.5);},
  raptor:v=>{tone(1600,700,0,0.35,'square',v*0.6);tone(1900,900,0.18,0.3,'square',v*0.5);},
  knight:v=>{tone(1200,900,0,0.35,'triangle',v);tone(1850,1400,0,0.3,'triangle',v*0.6);},
  astronaut:v=>{[0,0.2,0.4].forEach(d=>tone(1000,1000,d,0.1,'sine',v*0.8));},
  mascot_bear:v=>{tone(260,260,0,0.5,'sawtooth',v*0.8);tone(330,330,0,0.5,'sawtooth',v*0.6);},
  mascot_bird:v=>{tone(1800,1200,0,0.12,'square',v*0.5);tone(1900,1300,0.2,0.12,'square',v*0.5);},
  robot:v=>{tone(500,500,0,0.12,'square',v*0.5);tone(900,900,0.15,0.2,'square',v*0.5);},
  wizard:v=>{tone(2200,120,0,0.5,'sawtooth',v*0.7);}
};
window.__lcFx=p=>{
  if(!p||!SND[p.a])return;
  const d=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);
  const v=0.14*Math.max(0,1-d/45);
  if(v>0.01)SND[p.a](v);
};

/* ---------- action button ---------- */
const SB='env(safe-area-inset-bottom)';
const bAct=document.createElement('div');
bAct.className='b';
bAct.style.cssText='position:fixed;z-index:8;display:none;right:26px;bottom:calc(232px + '+SB+');width:76px;height:76px;border-radius:50%;font-size:12px;font-weight:bold;background:#2a6fd0;color:#fff;border-color:#a8c8ff;';
document.body.appendChild(bAct);
['touchstart','touchmove','touchend','mousedown','pointerdown'].forEach(t=>bAct.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
bAct.addEventListener('click',()=>{
  const a=AV[myAv];
  if(!a||!a.act||!SND[myAv])return;
  SND[myAv](0.12);
  flash(a.say||'');
  if(window.__lcSend)window.__lcSend('fx',{i:window.__lcMe?window.__lcMe():'',a:myAv,x:camera.position.x,z:camera.position.z});
});

/* ---------- size, speed, footsteps ---------- */
function blk(x,z,r){
  for(const o of objs){
    const d=CAT[o.userData.k];
    if(!d||!d.solid)continue;
    if(Math.hypot(x-o.position.x,z-o.position.z)<d.solid*o.scale.x+r)return true;
  }
  return false;
}
const lastP=new THREE.Vector3();
let stepD=0;
function tick(){
  requestAnimationFrame(tick);
  const inf=AV[myAv]||AV.person;
  if(!playing||window.__lcDriveObj){
    bAct.style.display='none';
    lastP.copy(camera.position);
    return;
  }
  bAct.style.display=inf.act?'flex':'none';
  if(inf.act)bAct.textContent=inf.act;
  if(myAv!=='person'){
    camera.position.y=inf.eye;
    const dx=camera.position.x-lastP.x,dz=camera.position.z-lastP.z,m=Math.hypot(dx,dz);
    if(m>0&&m<1.2){
      if(inf.sp>1){
        const nx=Math.max(-40,Math.min(40,camera.position.x+dx*(inf.sp-1)));
        const nz=Math.max(-40,Math.min(40,camera.position.z+dz*(inf.sp-1)));
        if(!blk(nx,nz,Math.max(0.3,inf.h*0.1))){camera.position.x=nx;camera.position.z=nz;}
      }
      if(inf.step){
        stepD+=m*(inf.sp||1);
        if(stepD>inf.step){stepD=0;tone(80,35,0,0.25,'sine',0.12);}
      }
    }
  }
  lastP.copy(camera.position);
}
tick();
})();
