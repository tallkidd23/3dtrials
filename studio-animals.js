(function(){
'use strict';
function B(w,x,y,z,sx,sy,sz,c,o){return add(w,new THREE.BoxGeometry(sx,sy,sz),M(c,o),x,y,z);}
function S(w,x,y,z,r,c,sc){const m=add(w,new THREE.SphereGeometry(r,10,8),M(c),x,y,z);if(sc)m.scale.set(sc[0],sc[1],sc[2]);return m;}
function K(w,x,y,z,r,h,c){return add(w,new THREE.ConeGeometry(r,h,6),M(c),x,y,z);}
function legs4(w,x,z,h,t,c){[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(a=>B(w,a[0]*x,h/2,a[1]*z,t,h,t,c));}
function extr(shape,depth){
  const geo=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:false});
  geo.translate(0,0,-depth/2);
  return geo;
}
function areg(key,d){
  CAT[key]=Object.assign({snap:0.5,animal:true},d,{b(){return wrap(w=>d.draw(w),d.s||1);}});
}

/* ---------- FARM ANIMALS ---------- */
areg('a_pig',{n:'Pig',e:'\u{1F416}',wander:0.4,say:'Oink oink!',voice:[220,130,0.3,'sawtooth'],draw(w){
  const p=0xf2a0b0,d=0xe88898;
  B(w,0,0.32,0,0.34,0.3,0.55,p);B(w,0,0.36,0.34,0.26,0.24,0.22,p);B(w,0,0.32,0.46,0.14,0.1,0.06,d);
  B(w,-0.09,0.5,0.32,0.07,0.1,0.04,d);B(w,0.09,0.5,0.32,0.07,0.1,0.04,d);
  legs4(w,0.1,0.2,0.17,0.07,p);S(w,0,0.4,-0.3,0.04,d);}});
areg('a_horse',{n:'Horse',e:'\u{1F434}',wander:0.55,say:'Neigh!',voice:[500,300,0.5,'sawtooth'],draw(w){
  const c=0x8b5a2b,d=0x2a1a0e;
  B(w,0,0.85,0,0.34,0.4,0.9,c);legs4(w,0.12,0.36,0.6,0.09,c);
  B(w,0,1.2,0.5,0.18,0.55,0.2,c).rotation.x=-0.45;
  B(w,0,1.45,0.72,0.17,0.2,0.4,c).rotation.x=0.3;
  B(w,0,1.32,0.4,0.05,0.45,0.1,d).rotation.x=-0.45;
  B(w,0,0.8,-0.52,0.07,0.55,0.07,d).rotation.x=0.3;
  B(w,-0.06,1.6,0.6,0.04,0.1,0.04,c);B(w,0.06,1.6,0.6,0.04,0.1,0.04,c);}});
areg('a_goat',{n:'Goat',e:'\u{1F410}',wander:0.45,say:'Meeeh!',milk:true,milkY:1.0,voice:[420,330,0.5,'triangle'],draw(w){
  const c=0xf0f0f0;
  B(w,0,0.45,0,0.26,0.28,0.5,c);legs4(w,0.08,0.2,0.3,0.06,c);
  B(w,0,0.65,0.3,0.18,0.2,0.2,c);
  B(w,-0.05,0.8,0.28,0.03,0.12,0.03,0x555555);B(w,0.05,0.8,0.28,0.03,0.12,0.03,0x555555);
  B(w,0,0.5,0.42,0.04,0.12,0.04,c);B(w,0,0.5,-0.28,0.04,0.1,0.04,c);}});
areg('a_hen',{n:'Hen',e:'\u{1F414}',wander:0.35,s:1.4,say:'Bock bock!',egg:true,voice:[700,500,0.18,'square'],draw(w){
  S(w,0,0.2,0,0.14,0xf5f0e6,[1,0.9,1.3]);S(w,0,0.36,0.14,0.07,0xf5f0e6);
  B(w,0,0.35,0.22,0.04,0.025,0.06,0xffa000);B(w,0,0.44,0.14,0.02,0.05,0.07,0xd32f2f);
  B(w,0,0.28,-0.2,0.05,0.12,0.1,0xe8e0d0);
  B(w,-0.04,0.06,0.02,0.015,0.12,0.015,0xffa000);B(w,0.04,0.06,0.02,0.015,0.12,0.015,0xffa000);}});
areg('a_rooster',{n:'Rooster',e:'\u{1F413}',wander:0.4,s:1.5,say:'Cock-a-doodle-doo!',voice:[500,900,0.5,'square'],draw(w){
  S(w,0,0.22,0,0.14,0xb5651d,[1,0.95,1.3]);S(w,0,0.4,0.14,0.07,0xb5651d);
  B(w,0,0.4,0.22,0.04,0.025,0.06,0xffa000);B(w,0,0.5,0.14,0.02,0.09,0.09,0xd32f2f);B(w,0,0.34,0.2,0.02,0.05,0.02,0xd32f2f);
  B(w,0,0.4,-0.24,0.03,0.22,0.1,0x1b7a4a).rotation.x=0.4;B(w,0.04,0.38,-0.24,0.03,0.2,0.1,0x2a5ab5).rotation.x=0.5;
  B(w,-0.04,0.38,-0.24,0.03,0.2,0.1,0xb5651d).rotation.x=0.5;
  B(w,-0.04,0.07,0.02,0.015,0.14,0.015,0xffa000);B(w,0.04,0.07,0.02,0.015,0.14,0.015,0xffa000);}});
areg('a_turkey',{n:'Turkey',e:'\u{1F983}',wander:0.35,s:1.5,say:'Gobble gobble!',voice:[300,200,0.4,'sawtooth'],draw(w){
  S(w,0,0.28,0,0.2,0x6b4a2b,[1,0.9,1.3]);
  B(w,0,0.5,-0.2,0.5,0.4,0.05,0x8b5a2b).rotation.x=-0.25;
  B(w,0,0.42,0.2,0.05,0.22,0.05,0xb08070);S(w,0,0.55,0.22,0.06,0xb08070);B(w,0,0.5,0.28,0.03,0.08,0.03,0xd32f2f);
  B(w,-0.06,0.07,0.02,0.02,0.14,0.02,0xb08070);B(w,0.06,0.07,0.02,0.02,0.14,0.02,0xb08070);}});
areg('a_donkey',{n:'Donkey',e:'\u{1FACF}',wander:0.45,s:0.85,say:'Hee-haw!',voice:[350,200,0.6,'sawtooth'],draw(w){
  const c=0x8d8d90;
  B(w,0,0.85,0,0.34,0.4,0.9,c);legs4(w,0.12,0.36,0.6,0.09,c);
  B(w,0,1.2,0.5,0.18,0.55,0.2,c).rotation.x=-0.45;
  B(w,0,1.45,0.72,0.18,0.22,0.4,c).rotation.x=0.3;
  B(w,-0.06,1.7,0.6,0.05,0.32,0.04,c);B(w,0.06,1.7,0.6,0.05,0.32,0.04,c);
  B(w,0,0.78,-0.52,0.05,0.5,0.05,0x555555).rotation.x=0.3;}});

/* ---------- PETS ---------- */
areg('a_cat',{n:'Cat',e:'\u{1F408}',wander:0.6,s:1.3,say:'Meow!',voice:[800,500,0.35,'triangle'],draw(w){
  const c=0xe8892b;
  S(w,0,0.15,0,0.09,c,[1,0.9,1.9]);S(w,0,0.24,0.16,0.08,c);
  K(w,-0.05,0.33,0.15,0.03,0.07,c);K(w,0.05,0.33,0.15,0.03,0.07,c);
  B(w,0,0.22,-0.22,0.03,0.03,0.24,c).rotation.x=0.6;
  legs4(w,0.05,0.1,0.1,0.035,c);}});
areg('a_rabbit',{n:'Rabbit',e:'\u{1F407}',wander:0.7,s:1.2,say:'*wiggles nose*',voice:[1200,900,0.1,'sine'],draw(w){
  const c=0xf5f5f5;
  S(w,0,0.13,0,0.1,c,[1,0.9,1.2]);S(w,0,0.22,0.12,0.07,c);
  B(w,-0.03,0.38,0.1,0.03,0.18,0.03,c);B(w,0.03,0.38,0.1,0.03,0.18,0.03,c);
  S(w,0,0.14,-0.13,0.04,0xffffff);}});

/* ---------- WILD ANIMALS ---------- */
areg('a_bear',{n:'Bear',e:'\u{1F43B}',wander:0.6,pred:true,say:'ROAR!',voice:[110,50,0.9,'sawtooth'],draw(w){
  const c=0x5c3b1e;
  B(w,0,0.7,0,0.7,0.7,1.1,c);legs4(w,0.25,0.4,0.45,0.2,c);
  B(w,0,0.9,0.7,0.45,0.4,0.4,c);B(w,0,0.82,0.92,0.2,0.14,0.14,0xb08a60);
  S(w,-0.17,1.14,0.62,0.09,c);S(w,0.17,1.14,0.62,0.09,c);S(w,0,0.5,-0.58,0.1,c);}});
areg('a_lion',{n:'Lion',e:'\u{1F981}',wander:0.8,pred:true,say:'ROAR!',voice:[130,55,1.0,'sawtooth'],draw(w){
  const c=0xc89b4a;
  B(w,0,0.7,0,0.4,0.42,0.95,c);legs4(w,0.14,0.36,0.45,0.1,c);
  S(w,0,0.88,0.5,0.3,0x7a4a1a);S(w,0,0.86,0.62,0.2,c);B(w,0,0.8,0.8,0.12,0.1,0.1,0xe0c090);
  B(w,0,0.65,-0.6,0.04,0.04,0.5,c).rotation.x=0.4;S(w,0,0.5,-0.8,0.07,0x7a4a1a);}});
areg('a_tiger',{n:'Tiger',e:'\u{1F405}',wander:0.8,pred:true,say:'GRRRR!',voice:[140,60,0.9,'sawtooth'],draw(w){
  const c=0xe07a1a,k=0x111111;
  B(w,0,0.65,0,0.4,0.4,1.0,c);legs4(w,0.14,0.38,0.42,0.1,c);
  for(let i=0;i<6;i++)B(w,0,0.66,-0.4+i*0.16,0.42,0.42,0.05,k);
  B(w,0,0.8,0.62,0.3,0.28,0.3,c);B(w,0,0.74,0.8,0.14,0.1,0.1,0xf0e0c0);
  K(w,-0.1,0.98,0.6,0.05,0.1,c);K(w,0.1,0.98,0.6,0.05,0.1,c);
  B(w,0,0.62,-0.62,0.05,0.05,0.5,c).rotation.x=0.4;}});
areg('a_wolf',{n:'Wolf',e:'\u{1F43A}',wander:1.0,pred:true,say:'Awooooo!',voice:[300,520,0.9,'sine'],draw(w){
  const c=0x8a8f96;
  B(w,0,0.55,0,0.28,0.3,0.8,c);legs4(w,0.1,0.3,0.4,0.07,c);
  B(w,0,0.68,0.5,0.22,0.22,0.24,c);B(w,0,0.64,0.68,0.1,0.1,0.18,0x6a6f76);
  K(w,-0.07,0.84,0.46,0.04,0.12,c);K(w,0.07,0.84,0.46,0.04,0.12,c);
  B(w,0,0.5,-0.5,0.07,0.07,0.45,c).rotation.x=0.5;}});
areg('a_fox',{n:'Fox',e:'\u{1F98A}',wander:0.9,s:0.9,say:'Ring-ding-ding!',voice:[600,900,0.3,'triangle'],draw(w){
  const c=0xd9651b;
  B(w,0,0.4,0,0.2,0.22,0.6,c);legs4(w,0.07,0.22,0.3,0.05,0x333333);
  B(w,0,0.5,0.36,0.18,0.18,0.2,c);B(w,0,0.46,0.48,0.08,0.07,0.1,0xf5f5f5);
  K(w,-0.06,0.65,0.34,0.04,0.1,c);K(w,0.06,0.65,0.34,0.04,0.1,c);
  B(w,0,0.42,-0.42,0.12,0.12,0.4,c).rotation.x=0.4;S(w,0,0.3,-0.58,0.07,0xf5f5f5);}});
areg('a_deer',{n:'Deer',e:'\u{1F98C}',wander:0.6,s:1.1,say:'*stares at you*',voice:[400,350,0.3,'triangle'],draw(w){
  const c=0xb98a52;
  B(w,0,0.8,0,0.28,0.32,0.8,c);legs4(w,0.1,0.3,0.6,0.06,c);
  B(w,0,1.1,0.42,0.12,0.45,0.14,c).rotation.x=-0.3;B(w,0,1.32,0.55,0.14,0.16,0.26,c);
  [-1,1].forEach(s=>{B(w,s*0.07,1.52,0.5,0.025,0.3,0.025,0x5a3a1a);B(w,s*0.12,1.62,0.5,0.025,0.15,0.025,0x5a3a1a).rotation.z=-s*0.5;});
  B(w,0,0.85,-0.42,0.08,0.1,0.06,0xf5f5f5);}});
areg('a_croc',{n:'Crocodile',e:'\u{1F40A}',wander:0.35,pred:true,say:'SNAP SNAP!',voice:[90,40,0.6,'square'],draw(w){
  const c=0x3f6b3a;
  B(w,0,0.16,0,0.4,0.2,1.2,c);B(w,0,0.11,-0.9,0.26,0.13,0.7,c);B(w,0,0.08,-1.4,0.14,0.08,0.5,c);
  B(w,0,0.15,0.85,0.3,0.14,0.55,c);B(w,0,0.08,1.0,0.28,0.04,0.45,0xe8e0c0);
  [[-1,0.45],[1,0.45],[-1,-0.4],[1,-0.4]].forEach(a=>B(w,a[0]*0.26,0.07,a[1],0.14,0.14,0.2,c));
  B(w,-0.1,0.26,0.7,0.07,0.06,0.07,0x222222);B(w,0.1,0.26,0.7,0.07,0.06,0.07,0x222222);
  for(let i=0;i<5;i++)B(w,0,0.28,-0.4+i*0.25,0.06,0.05,0.1,0x2f5a2a);}});
areg('a_snake',{n:'Snake',e:'\u{1F40D}',wander:0.4,pred:true,say:'Hisssss!',voice:[3000,2000,0.8,'sawtooth'],draw(w){
  for(let i=0;i<10;i++)S(w,Math.sin(i*0.8)*0.22,0.06,i*0.14-0.7,0.065-i*0.002,i%2?0x4a8a2a:0xd9b320);
  S(w,Math.sin(10*0.8)*0.22,0.08,0.78,0.09,0x4a8a2a);
  B(w,0,0.06,0.9,0.02,0.01,0.12,0xd32f2f);}});
areg('a_elephant',{n:'Elephant',e:'\u{1F418}',wander:0.35,s:1.25,say:'*TOOOT!*',voice:[250,500,0.8,'sawtooth'],draw(w){
  const c=0x8d9096;
  B(w,0,1.0,0,0.9,0.9,1.4,c);legs4(w,0.3,0.5,0.7,0.28,c);
  B(w,0,1.15,0.9,0.6,0.6,0.5,c);
  B(w,0,0.85,1.18,0.18,0.3,0.18,c);B(w,0,0.55,1.25,0.16,0.3,0.16,c);B(w,0,0.3,1.32,0.14,0.3,0.14,c);
  B(w,-0.5,1.2,0.85,0.08,0.6,0.55,0x7a7d83);B(w,0.5,1.2,0.85,0.08,0.6,0.55,0x7a7d83);
  B(w,-0.17,0.75,1.1,0.05,0.05,0.35,0xf2eedc);B(w,0.17,0.75,1.1,0.05,0.05,0.35,0xf2eedc);
  B(w,0,0.9,-0.75,0.06,0.5,0.06,c);}});
areg('a_giraffe',{n:'Giraffe',e:'\u{1F992}',wander:0.4,s:1.1,say:'*munches leaves*',voice:[200,180,0.4,'triangle'],draw(w){
  const c=0xe3b341,sp=0x7a4a1a;
  B(w,0,1.4,0,0.36,0.42,0.9,c);legs4(w,0.13,0.34,1.0,0.1,c);
  B(w,0,2.3,0.5,0.17,1.3,0.2,c).rotation.x=-0.15;B(w,0,3.0,0.6,0.16,0.18,0.35,c);
  B(w,-0.04,3.2,0.58,0.03,0.12,0.03,sp);B(w,0.04,3.2,0.58,0.03,0.12,0.03,sp);
  for(let i=0;i<9;i++){B(w,(i%2?0.19:-0.19),1.4+((i*37)%5)*0.06,-0.35+(i%4)*0.25,0.02,0.14,0.14,sp);}
  B(w,0,2.3,0.5,0.19,0.1,0.22,sp);B(w,0,2.7,0.55,0.18,0.1,0.22,sp);
  B(w,0,1.3,-0.5,0.04,0.5,0.04,c);}});
areg('a_zebra',{n:'Zebra',e:'\u{1F993}',wander:0.55,say:'*swishes tail*',voice:[450,350,0.4,'sawtooth'],draw(w){
  const c=0xf4f4f4,k=0x111111;
  B(w,0,0.85,0,0.34,0.4,0.9,c);legs4(w,0.12,0.36,0.6,0.09,c);
  for(let i=0;i<6;i++)B(w,0,0.85,-0.36+i*0.15,0.36,0.42,0.05,k);
  B(w,0,1.2,0.5,0.18,0.55,0.2,c).rotation.x=-0.45;
  B(w,0,1.45,0.72,0.17,0.2,0.4,c).rotation.x=0.3;
  B(w,0,1.32,0.4,0.05,0.45,0.1,k).rotation.x=-0.45;
  B(w,0,0.8,-0.52,0.06,0.5,0.06,k).rotation.x=0.3;}});

/* ---------- existing animals get voices / farm jobs ---------- */
if(CAT.cow){CAT.cow.animal=true;CAT.cow.milk=true;CAT.cow.milkY=1.4;CAT.cow.voice=[150,95,0.8,'sawtooth'];}
if(CAT.sheep){CAT.sheep.animal=true;CAT.sheep.voice=[330,290,0.6,'triangle'];}
if(CAT.dog){CAT.dog.animal=true;CAT.dog.voice=[420,240,0.2,'square'];}
if(CAT.duck){CAT.duck.animal=true;CAT.duck.voice=[650,420,0.18,'square'];}

/* ---------- FARM STUFF ---------- */
function reg(key,def){CAT[key]=def;}
reg('f_hay',{n:'Hay Bale',e:'\u{1F33E}',snap:0.5,solid:0.65,b(){
  const g=new THREE.Group();
  const m=add(g,new THREE.CylinderGeometry(0.45,0.45,0.9,14),M(0xd8b24a),0,0.45,0);m.rotation.z=Math.PI/2;
  const b1=add(g,new THREE.CylinderGeometry(0.46,0.46,0.06,14),M(0x8a6a2a),-0.2,0.45,0);b1.rotation.z=Math.PI/2;
  const b2=add(g,new THREE.CylinderGeometry(0.46,0.46,0.06,14),M(0x8a6a2a),0.2,0.45,0);b2.rotation.z=Math.PI/2;
  return g;}});
reg('f_scare',{n:'Scarecrow',e:'\u{1F383}',snap:0.5,solid:0.25,say:'Boo! Just kidding.',b(){
  const g=new THREE.Group();
  B(g,0,0.9,0,0.06,1.8,0.06,0x6b4a2b);B(g,0,1.3,0,1.2,0.06,0.06,0x6b4a2b);
  B(g,0,1.15,0,0.45,0.55,0.2,0xc0392b);
  S(g,0,1.65,0,0.17,0xe0c892);
  K(g,0,1.95,0,0.28,0.35,0x6b4a2b);B(g,0,1.8,0,0.5,0.04,0.5,0x6b4a2b);
  B(g,-0.7,1.2,0,0.1,0.25,0.05,0xe0c892);B(g,0.7,1.2,0,0.1,0.25,0.05,0xe0c892);
  return g;}});
reg('f_coop',{n:'Chicken Coop',e:'\u{1F6D6}',snap:0.5,solid:0.9,say:'Cluck cluck inside!',b(){
  const g=new THREE.Group();
  B(g,0,0.55,0,1.3,0.7,1.0,0xb5651d);
  const s=new THREE.Shape();s.moveTo(-0.75,0);s.lineTo(0.75,0);s.lineTo(0,0.45);s.lineTo(-0.75,0);
  add(g,extr(s,1.1),M(0x6b2a20),0,0.9,0);
  B(g,0,0.35,0.51,0.3,0.3,0.04,0x2a1a0e);
  B(g,0,0.12,0.8,0.25,0.04,0.5,0x8a5a2a).rotation.x=0.4;
  [-0.5,0.5].forEach(x=>B(g,x,0.15,0,0.08,0.3,0.08,0x6b4a2b));
  return g;}});
reg('f_wheat',{n:'Wheat Field',e:'\u{1F33E}',snap:2,b(){
  const g=new THREE.Group();
  box(g,2,0.05,2,0x6b4a2b,0,0.025,0);
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.05,0.7,0.05),M(0xe3c04a),64);
  const d=new THREE.Object3D();let i=0;
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){d.position.set(-0.85+a*0.24,0.4,-0.85+b*0.24);d.rotation.set((Math.random()-0.5)*0.2,0,(Math.random()-0.5)*0.2);d.updateMatrix();im.setMatrixAt(i++,d.matrix);}
  g.add(im);
  return g;}});
reg('f_corn',{n:'Corn Field',e:'\u{1F33D}',snap:2,b(){
  const g=new THREE.Group();
  box(g,2,0.05,2,0x5a3e22,0,0.025,0);
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.09,1.3,0.09),M(0x4f9a3f),25);
  const d=new THREE.Object3D();let i=0;
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){d.position.set(-0.8+a*0.4,0.7,-0.8+b*0.4);d.updateMatrix();im.setMatrixAt(i++,d.matrix);}
  g.add(im);
  const cobs=new THREE.InstancedMesh(new THREE.BoxGeometry(0.1,0.22,0.1),M(0xf2c230),25);i=0;
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){d.position.set(-0.8+a*0.4+0.08,0.8,-0.8+b*0.4);d.updateMatrix();cobs.setMatrixAt(i++,d.matrix);}
  g.add(cobs);
  return g;}});
function box(g,w,h,d,c,x,y,z,o){return add(g,new THREE.BoxGeometry(w,h,d),M(c,o),x,y,z);}
reg('f_windmill',{n:'Windmill',e:'\u{1F3ED}',snap:0.5,solid:0.7,say:'Whoosh!',b(){
  const g=new THREE.Group();
  add(g,new THREE.CylinderGeometry(0.4,0.7,2.8,8),M(0xe8dcc0),0,1.4,0);
  add(g,new THREE.ConeGeometry(0.55,0.6,8),M(0x8a2a1e),0,3.1,0);
  const bl=new THREE.Group();bl.position.set(0,2.7,0.55);
  B(bl,0,0,0,0.12,0.12,0.12,0x333333);
  for(let i=0;i<4;i++){
    const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;
    B(arm,0,0.6,0,0.06,1.2,0.06,0x6b4a2b);B(arm,0.15,0.7,0,0.28,0.8,0.02,0xf5f0e6);
    bl.add(arm);
  }
  g.add(bl);
  g.userData.blades=bl;
  return g;}});
reg('f_well',{n:'Well',e:'\u{1FAA3}',snap:0.5,solid:0.55,say:'Splash!',b(){
  const g=new THREE.Group();
  add(g,new THREE.CylinderGeometry(0.4,0.42,0.6,12),M(0x8a8a8a),0,0.3,0);
  add(g,new THREE.CylinderGeometry(0.32,0.32,0.02,12),M(0x2a6fa8),0,0.58,0);
  B(g,-0.38,0.9,0,0.06,0.9,0.06,0x6b4a2b);B(g,0.38,0.9,0,0.06,0.9,0.06,0x6b4a2b);
  const s=new THREE.Shape();s.moveTo(-0.55,0);s.lineTo(0.55,0);s.lineTo(0,0.3);s.lineTo(-0.55,0);
  add(g,extr(s,0.8),M(0x8a2a1e),0,1.35,0).rotation.y=Math.PI/2;
  return g;}});
reg('f_trough',{n:'Water Trough',e:'\u{1F6B0}',snap:0.5,solid:0.5,b(){
  const g=new THREE.Group();
  B(g,0,0.2,0,1.2,0.3,0.4,0x8a5a33);B(g,0,0.33,0,1.1,0.04,0.3,0x2a6fa8);
  B(g,-0.5,0.08,0,0.08,0.16,0.4,0x6b4a2b);B(g,0.5,0.08,0,0.08,0.16,0.4,0x6b4a2b);
  return g;}});

/* ---------- menus (picked up by studio-extras.js) ---------- */
window.__lcDropMenus=(window.__lcDropMenus||[]).concat(['Animals']);
window.__lcMenus=(window.__lcMenus||[]).concat([
  {n:'Farm Animals',keys:['cow','sheep','duck','a_pig','a_horse','a_goat','a_hen','a_rooster','a_turkey','a_donkey']},
  {n:'Wild Animals',keys:['a_bear','a_lion','a_tiger','a_wolf','a_fox','a_deer','a_croc','a_snake','a_elephant','a_giraffe','a_zebra']},
  {n:'Pets',keys:['dog','a_cat','a_rabbit']},
  {n:'Farm Stuff',keys:['b_barn','b_silo','f_hay','f_scare','f_coop','f_wheat','f_corn','f_windmill','f_well','f_trough','fence']}
]);

/* ---------- gameplay: voices, milk, eggs, predators ---------- */
let ac=null;
function actx(){
  try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
  }catch(e){}
  return ac;
}
function voice(v,vol){
  if(!v)return;
  const a=actx();
  if(!a)return;
  try{
    const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
    o.type=v[3]||'sawtooth';
    o.frequency.setValueAtTime(v[0],t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,v[1]),t+v[2]);
    g.gain.setValueAtTime(vol||0.08,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+v[2]);
    o.connect(g);g.connect(a.destination);
    o.start(t);o.stop(t+v[2]);
  }catch(e){}
}
function emojiSprite(ch){
  const c=document.createElement('canvas');c.width=c.height=64;
  const x=c.getContext('2d');
  x.font='46px serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText(ch,32,36);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));
  s.scale.set(0.5,0.5,1);s.renderOrder=15;
  return s;
}
let farm={milk:0,eggs:0};
try{const d=JSON.parse(localStorage.getItem('lcFarm')||'null');if(d){farm.milk=d.milk|0;farm.eggs=d.eggs|0;}}catch(e){}
function saveFarm(){try{localStorage.setItem('lcFarm',JSON.stringify(farm));}catch(e){}}

const SB='env(safe-area-inset-bottom)',ST='env(safe-area-inset-top)';
const bAnimal=document.createElement('div');
bAnimal.className='b';
bAnimal.style.cssText='position:fixed;z-index:8;display:none;right:26px;bottom:calc(138px + '+SB+');width:76px;height:76px;border-radius:50%;font-size:13px;font-weight:bold;background:#7a4a1a;color:#fff;border-color:#ffd9a0;';
document.body.appendChild(bAnimal);
['touchstart','touchmove','touchend','mousedown','pointerdown'].forEach(t=>bAnimal.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
const hud=document.createElement('div');
hud.style.cssText='position:fixed;right:14px;top:calc(14px + '+ST+');z-index:8;display:none;color:#1a0e08;background:#ffffffcc;border-radius:12px;padding:4px 10px;font:bold 14px monospace;pointer-events:none';
document.body.appendChild(hud);
function updHud(){hud.textContent='\u{1F95B} '+farm.milk+'   \u{1F95A} '+farm.eggs;}
updHud();

const eggs=[];
const eggGeo=new THREE.SphereGeometry(0.06,8,6);
function layEgg(o,u,wp){
  const m=new THREE.Mesh(eggGeo,M(0xfaf6ea));
  m.scale.set(1,1.3,1);
  m.position.set(wp.x+(Math.random()-0.5)*0.4,0.07,wp.z+(Math.random()-0.5)*0.4);
  m.castShadow=true;
  scene.add(m);
  u.egg=m;
  eggs.push({mesh:m,o:o});
  voice([800,600,0.12,'square'],0.04);
}
function dropEgg(e){
  const i=eggs.indexOf(e);if(i>=0)eggs.splice(i,1);
  scene.remove(e.mesh);e.mesh.material.dispose();
  if(e.o&&e.o.userData)e.o.userData.egg=null;
}
const wp=new THREE.Vector3();
let near=null,nearKind='';
bAnimal.addEventListener('click',()=>{
  if(!near)return;
  const now=performance.now();
  if(nearKind==='egg'){
    dropEgg(near);
    near.o.userData.eggAt=now+25000+Math.random()*20000;
    farm.eggs++;saveFarm();updHud();
    voice([500,900,0.1,'sine'],0.06);
    flash('+1 egg! You have '+farm.eggs+'.');
  }else if(nearKind==='milk'){
    const u=near.userData;
    if(u.milkSpr){u.milkSpr.parent.remove(u.milkSpr);u.milkSpr.material.map.dispose();u.milkSpr.material.dispose();u.milkSpr=null;}
    u.milkAt=now+20000+Math.random()*10000;
    farm.milk++;saveFarm();updHud();
    voice([300,150,0.25,'sine'],0.06);
    flash('+1 milk! You have '+farm.milk+'.');
  }else{
    const d=CAT[near.userData.k];
    voice(d.voice,d.pred?0.14:0.08);
    flash(d.pred?(d.n+' roars back! '+(d.say||'')):(d.say||'...'));
  }
});

let last=performance.now(),scan=0;
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000);
  last=now;
  const inCar=!!window.__lcDriveObj;
  const cx=camera.position.x,cz=camera.position.z;
  let bestD=1e9,best=null,kind='';
  for(const o of objs){
    const u=o.userData,d=CAT[u.k];
    if(!d)continue;
    if(u.k==='f_windmill'&&u.blades)u.blades.rotation.z+=dt*0.9;
    if(!d.animal||!u.w)continue;
    u.w.getWorldPosition(wp);
    const dx=cx-wp.x,dz=cz-wp.z,dist=Math.hypot(dx,dz);
    if(d.pred&&playing&&!inCar&&dist<9){
      const ty=Math.atan2(dx,dz);
      const da=((ty-u.w.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
      u.w.rotation.y+=da*Math.min(1,dt*4);
      u.w.userData.wait=0.4;
      if(dist<5&&now>(u.growlT||0)){
        u.growlT=now+7000+Math.random()*3000;
        voice(d.voice,0.04+0.1*(1-dist/9));
        flash(d.n+' growls!');
      }
    }
    if(d.milk){
      if(u.milkAt===undefined)u.milkAt=now+8000+Math.random()*6000;
      if(now>=u.milkAt&&!u.milkSpr){u.milkSpr=emojiSprite('\u{1F95B}');u.milkSpr.position.y=d.milkY||1.2;u.w.add(u.milkSpr);}
    }
    if(d.egg){
      if(u.eggAt===undefined)u.eggAt=now+10000+Math.random()*10000;
      if(now>=u.eggAt&&!u.egg)layEgg(o,u,wp);
    }
    if(playing&&!inCar&&dist<3&&dist<bestD){
      bestD=dist;best=o;
      kind=(d.milk&&u.milkSpr)?'milk':'pet';
    }
  }
  if(playing&&!inCar){
    for(const e of eggs){
      const dist=Math.hypot(cx-e.mesh.position.x,cz-e.mesh.position.z);
      if(dist<2.2&&dist<bestD+1.5){best=e;bestD=dist;kind='egg';}
    }
  }
  scan+=dt;
  if(scan>0.6){
    scan=0;
    for(const e of eggs.slice()){if(objs.indexOf(e.o)<0)dropEgg(e);}
  }
  near=(playing&&!inCar)?best:null;
  nearKind=kind;
  if(near){
    bAnimal.style.display='flex';
    if(kind==='egg')bAnimal.textContent='EGG';
    else if(kind==='milk')bAnimal.textContent='MILK';
    else bAnimal.textContent=CAT[near.userData.k].pred?'ROAR':'PET';
  }else bAnimal.style.display='none';
  hud.style.display=(playing&&!inCar)?'block':'none';
}
tick();
})();
