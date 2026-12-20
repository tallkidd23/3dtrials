(function(){
'use strict';
const NEW=new Set();
function reg(key,def){CAT[key]=def;NEW.add(key);}
function box(g,w,h,d,c,x,y,z,o){return add(g,new THREE.BoxGeometry(w,h,d),M(c,o),x,y,z);}
function dec(g,w,d,c,x,z,rot,y){const m=add(g,new THREE.BoxGeometry(w,0.012,d),M(c),x,y||0.066,z);if(rot)m.rotation.y=rot;return m;}
const ASPH=0x3a3a3e,WHITE=0xf2f2f2,YEL=0xe0b020;
function roadTile(g,w,d){box(g,w,0.06,d,ASPH,0,0.03,0);}
function extr(shape,depth){
  const geo=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:false});
  geo.translate(0,0,-depth/2);
  return geo;
}

/* ---------- ROADS ---------- */
let cobT=null;
function cobbleTex(){
  if(cobT)return cobT;
  const c=document.createElement('canvas');c.width=c.height=256;
  const x=c.getContext('2d');
  x.fillStyle='#5f5a52';x.fillRect(0,0,256,256);
  for(let r=0;r<8;r++){
    for(let q=0;q<9;q++){
      const ox=(r%2)*16-16,sh=105+Math.floor(Math.random()*60);
      x.fillStyle='rgb('+sh+','+(sh-5)+','+(sh-12)+')';
      x.fillRect(q*32+ox+2,r*32+2,28,28);
    }
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  cobT=t;
  return t;
}
reg('r_curve',{n:'Curve',e:'\u21AA',snap:2,b(){
  const g=new THREE.Group();roadTile(g,2,2);
  for(let i=0;i<7;i++){
    const t=Math.PI+(i+0.5)/7*Math.PI/2;
    const dx=-Math.sin(t),dz=-Math.cos(t);
    dec(g,0.22,0.06,YEL,1+Math.cos(t),-1-Math.sin(t),Math.atan2(-dz,dx));
  }
  return g;}});
reg('r_cross',{n:'Intersection',e:'\u271A',snap:2,b(){
  const g=new THREE.Group();roadTile(g,2,2);
  for(let s=-1;s<=1;s+=2){
    for(let i=-2;i<=2;i++){
      dec(g,0.14,0.4,WHITE,i*0.3,s*0.78);
      dec(g,0.4,0.14,WHITE,s*0.78,i*0.3);
    }
  }
  return g;}});
reg('r_t',{n:'T-Junction',e:'T',snap:2,b(){
  const g=new THREE.Group();roadTile(g,2,2);
  for(let i=0;i<7;i++)dec(g,0.2,0.05,YEL,-0.9+i*0.3,0);
  for(let i=0;i<3;i++)dec(g,0.05,0.2,YEL,0,0.25+i*0.3);
  box(g,2,0.07,0.4,0xbdb8ad,0,0.035,-0.8);
  return g;}});
reg('r_round',{n:'Roundabout',e:'\u{1F504}',snap:2,b(){
  const g=new THREE.Group();roadTile(g,4,4);
  const isl=add(g,new THREE.CylinderGeometry(1.0,1.0,0.1,24),M(0x5f9f45),0,0.05,0);
  const rim=add(g,new THREE.TorusGeometry(1.02,0.05,6,24),M(0xbdb8ad),0,0.07,0);rim.rotation.x=Math.PI/2;
  for(let sx=-1;sx<=1;sx+=2)for(let sz=-1;sz<=1;sz+=2)box(g,1.2,0.08,1.2,0x6aa84f,sx*1.7,0.04,sz*1.7);
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2;
    dec(g,0.28,0.06,WHITE,Math.cos(a)*1.45,Math.sin(a)*1.45,-a+Math.PI/2);
  }
  add(g,new THREE.IcosahedronGeometry(0.3,0),M(0x3f8a3a),0,0.35,0);
  return g;}});
reg('r_hwy',{n:'Highway',e:'\u{1F6E3}',snap:2,b(){
  const g=new THREE.Group();
  box(g,4,0.06,2,0x2f2f33,0,0.03,0);
  dec(g,0.08,2,WHITE,-1.85,0,0);dec(g,0.08,2,WHITE,1.85,0,0);
  dec(g,0.06,2,YEL,-0.05,0,0);dec(g,0.06,2,YEL,0.05,0,0);
  for(let i=0;i<4;i++){dec(g,0.07,0.6,WHITE,-1,-0.75+i*0.5,0);dec(g,0.07,0.6,WHITE,1,-0.75+i*0.5,0);}
  box(g,0.1,0.3,2,0x9a9a9a,-1.97,0.2,0);box(g,0.1,0.3,2,0x9a9a9a,1.97,0.2,0);
  return g;}});
reg('r_cobble',{n:'Cobblestone',e:'\u{1FAA8}',snap:2,b(){
  const g=new THREE.Group();
  add(g,new THREE.BoxGeometry(2,0.06,2),new THREE.MeshStandardMaterial({map:cobbleTex(),roughness:1}),0,0.03,0);
  return g;}});
reg('r_dirt',{n:'Dirt Road',e:'\u{1F7EB}',snap:2,b(){
  const g=new THREE.Group();
  box(g,2,0.05,2,0x9a7b52,0,0.025,0);
  box(g,0.25,0.012,2,0x7d6240,-0.5,0.052,0);box(g,0.25,0.012,2,0x7d6240,0.5,0.052,0);
  return g;}});
reg('r_walk',{n:'Crosswalk',e:'\u{1F6B8}',snap:2,b(){
  const g=new THREE.Group();roadTile(g,2,2);
  for(let i=-3;i<=3;i++)dec(g,0.2,1.4,WHITE,i*0.27,0);
  return g;}});
reg('r_park',{n:'Parking Lot',e:'\u{1F17F}',snap:2,b(){
  const g=new THREE.Group();roadTile(g,2,2);
  for(let i=-2;i<=2;i++)dec(g,0.05,0.9,WHITE,i*0.4,-0.5);
  for(let i=-2;i<=2;i++)dec(g,0.05,0.9,WHITE,i*0.4,0.5);
  return g;}});
reg('r_side',{n:'Sidewalk',e:'\u2B1C',snap:2,b(){
  const g=new THREE.Group();
  box(g,2,0.08,2,0xcfcac0,0,0.04,0);
  for(let i=-1;i<=1;i+=2){dec(g,2,0.02,0xb3aea3,0,i*0.5,0,0.081);dec(g,0.02,2,0xb3aea3,i*0.5,0,0,0.081);}
  return g;}});
reg('r_tunnel',{n:'Tunnel',e:'\u{1F687}',snap:2,b(){
  const g=new THREE.Group();
  const s=new THREE.Shape();
  s.moveTo(-1.7,0);s.lineTo(1.7,0);s.lineTo(1.7,1.1);s.absarc(0,1.1,1.7,0,Math.PI,false);s.lineTo(-1.7,0);
  const h=new THREE.Path();
  h.moveTo(-1.15,0);h.lineTo(-1.15,0.95);h.absarc(0,0.95,1.15,Math.PI,0,true);h.lineTo(1.15,0);h.lineTo(-1.15,0);
  s.holes.push(h);
  add(g,extr(s,4),M(0x9a9a95),0,0,0);
  box(g,2.3,0.06,4,ASPH,0,0.03,0);
  for(let i=0;i<5;i++)dec(g,0.06,0.4,YEL,0,-1.6+i*0.8);
  box(g,3.7,0.12,0.2,0x7a7a75,0,2.85,-1.95);
  box(g,3.7,0.12,0.2,0x7a7a75,0,2.85,1.95);
  return g;}});
reg('r_bridge',{n:'Bridge',e:'\u{1F309}',snap:2,b(){
  const g=new THREE.Group();
  box(g,2.4,0.18,3,ASPH,0,0.55,0);
  for(let i=0;i<4;i++)dec(g,0.06,0.4,YEL,0,-1.1+i*0.7,0,0.65);
  box(g,0.08,0.3,3,0x9a9a9a,-1.16,0.79,0);box(g,0.08,0.3,3,0x9a9a9a,1.16,0.79,0);
  const rampA=box(g,2.4,0.16,1.5,ASPH,0,0.28,2.2);rampA.rotation.x=-0.35;
  const rampB=box(g,2.4,0.16,1.5,ASPH,0,0.28,-2.2);rampB.rotation.x=0.35;
  [[-1,-1.3],[1,-1.3],[-1,1.3],[1,1.3]].forEach(a=>box(g,0.25,0.5,0.25,0x8a8a85,a[0],0.25,a[1]));
  return g;}});

/* ---------- SHAPES (15 shapes x 8 colors) ---------- */
const COLN=['Red','Blue','Yellow','Green','Orange','Purple','White','Grey'];
const COLC=[0xe53935,0x1e88e5,0xfdd835,0x43a047,0xfb8c00,0x8e24aa,0xf5f5f5,0x757575];
const SHP={
  cube:{n:'Cube',e:'\u{1F7E5}',s:0.65,b(g,c){box(g,1,1,1,c,0,0.5,0);}},
  slab:{n:'Flat Slab',e:'\u2B1B',s:0,b(g,c){box(g,2,0.2,2,c,0,0.1,0);}},
  wall:{n:'Wall',e:'\u{1F9F1}',s:1.0,b(g,c){box(g,2,1.2,0.2,c,0,0.6,0);}},
  plank:{n:'Plank',e:'\u{1F4CF}',s:0,b(g,c){box(g,3,0.1,0.4,c,0,0.05,0);}},
  pillar:{n:'Pillar',e:'\u{1F3DB}',s:0.3,b(g,c){add(g,new THREE.CylinderGeometry(0.25,0.25,2,12),M(c),0,1,0);}},
  cylinder:{n:'Cylinder',e:'\u{1F96B}',s:0.55,b(g,c){add(g,new THREE.CylinderGeometry(0.5,0.5,1,16),M(c),0,0.5,0);}},
  sphere:{n:'Ball',e:'\u26BD',s:0.5,b(g,c){add(g,new THREE.SphereGeometry(0.5,14,10),M(c),0,0.5,0);}},
  cone:{n:'Cone',e:'\u{1F53A}',s:0.5,b(g,c){add(g,new THREE.ConeGeometry(0.5,1,14),M(c),0,0.5,0);}},
  pyramid:{n:'Pyramid',e:'\u25B2',s:0.7,b(g,c){const m=add(g,new THREE.ConeGeometry(0.75,1,4),M(c),0,0.5,0);m.rotation.y=Math.PI/4;}},
  dome:{n:'Dome',e:'\u{1F306}',s:1.0,b(g,c){add(g,new THREE.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),M(c),0,0,0);}},
  arch:{n:'Arch',e:'\u{1F309}',s:0,b(g,c){
    const s=new THREE.Shape();
    s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(1,0.9);s.absarc(0,0.9,1,0,Math.PI,false);s.lineTo(-1,0);
    const h=new THREE.Path();
    h.moveTo(-0.6,0);h.lineTo(-0.6,0.8);h.absarc(0,0.8,0.6,Math.PI,0,true);h.lineTo(0.6,0);h.lineTo(-0.6,0);
    s.holes.push(h);
    add(g,extr(s,0.4),M(c),0,0,0);}},
  ramp:{n:'Ramp',e:'\u{1F4D0}',s:0,b(g,c){
    const s=new THREE.Shape();
    s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(1,0.8);s.lineTo(-1,0);
    add(g,extr(s,1.4),M(c),0,0,0);}},
  stairs:{n:'Stairs',e:'\u{1FA9C}',s:1.0,b(g,c){for(let i=0;i<4;i++)box(g,0.5,0.25*(i+1),1.2,c,-0.75+i*0.5,0.125*(i+1),0);}},
  ring:{n:'Hoop',e:'\u2B55',s:0,b(g,c){add(g,new THREE.TorusGeometry(0.6,0.12,8,22),M(c),0,0.75,0);}},
  tube:{n:'Tube',e:'\u{1F6CF}',s:0,b(g,c){const m=add(g,new THREE.CylinderGeometry(0.5,0.5,2,16,1,true),M(c,{side:THREE.DoubleSide}),0,0.5,0);m.rotation.z=Math.PI/2;}}
};
const SHAPE_IDS=Object.keys(SHP);
SHAPE_IDS.forEach(id=>{
  COLC.forEach((c,ci)=>{
    const sp=SHP[id];
    reg('sh_'+id+'_'+ci,{n:sp.n+' '+COLN[ci],e:sp.e,snap:0.5,solid:sp.s||undefined,b(){
      const g=new THREE.Group();
      sp.b(g,c);
      return g;
    }});
  });
});

/* ---------- VEHICLES (front points +X) ---------- */
function veh(parts,wheels){
  const g=new THREE.Group();
  parts.forEach(p=>box(g,p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7]));
  const wm=M(0x111111);
  wheels.forEach(w=>{
    const r=w[2];
    const m=add(g,new THREE.CylinderGeometry(r,r,w[3]||0.12,12),wm,w[0],r,w[1]);
    m.rotation.x=Math.PI/2;
  });
  return g;
}
const GL={roughness:0.2},HL={emissive:0xffd070,emissiveIntensity:1},TL={emissive:0xff2020,emissiveIntensity:0.9},BL={emissive:0x2060ff,emissiveIntensity:0.9};
function lights(len,y,zz){
  return [
    [0.05,0.08,0.16,0xfff0b0,len/2,y,zz,HL],[0.05,0.08,0.16,0xfff0b0,len/2,y,-zz,HL],
    [0.05,0.08,0.16,0xff3030,-len/2,y,zz,TL],[0.05,0.08,0.16,0xff3030,-len/2,y,-zz,TL]
  ];
}
function W4(xf,xr,zz,r,w){return [[xf,zz,r,w],[xf,-zz,r,w],[xr,zz,r,w],[xr,-zz,r,w]];}
function vreg(key,n,e,solid,parts,wheels,say){
  reg(key,{n:n,e:e,snap:0.5,solid:solid,drive:true,say:say,b(){return veh(parts,wheels);}});
}
vreg('v_sports','Sports Car','\u{1F3CE}',0.9,[
  [1.7,0.2,0.8,0xe31b23,0,0.27,0],[0.75,0.18,0.66,0x1b2733,-0.12,0.46,0,GL],[0.14,0.04,0.8,0xe31b23,-0.82,0.52,0]
].concat(lights(1.7,0.3,0.28)),W4(0.55,-0.55,0.41,0.16,0.14),'Vroom!');
vreg('v_taxi','Taxi','\u{1F695}',0.9,[
  [1.6,0.35,0.8,0xf7c600,0,0.35,0],[0.8,0.3,0.7,0x9fd4ff,-0.1,0.67,0,GL],[0.25,0.1,0.14,0xffffff,-0.1,0.88,0,{emissive:0xffffff,emissiveIntensity:0.6}]
].concat(lights(1.6,0.4,0.25)),W4(0.5,-0.5,0.4,0.17,0.12),'Taxi!');
vreg('v_police','Police Car','\u{1F693}',0.9,[
  [1.6,0.35,0.8,0xf2f2f2,0,0.35,0],[1.62,0.1,0.82,0x151515,0,0.27,0],[0.8,0.3,0.7,0x9fd4ff,-0.1,0.67,0,GL],
  [0.1,0.08,0.3,0xff2020,-0.1,0.86,0.14,TL],[0.1,0.08,0.3,0x2060ff,-0.1,0.86,-0.14,BL]
].concat(lights(1.6,0.4,0.25)),W4(0.5,-0.5,0.4,0.17,0.12),'Stop right there!');
vreg('v_pickup','Pickup Truck','\u{1F6FB}',1.1,[
  [2.0,0.3,0.8,0x2e6fb5,0,0.33,0],[0.65,0.3,0.7,0x9fd4ff,0.3,0.63,0,GL],
  [0.8,0.16,0.04,0x2e6fb5,-0.55,0.56,0.38],[0.8,0.16,0.04,0x2e6fb5,-0.55,0.56,-0.38],[0.04,0.16,0.8,0x2e6fb5,-0.95,0.56,0]
].concat(lights(2.0,0.38,0.28)),W4(0.65,-0.65,0.41,0.19,0.14),'Honk!');
vreg('v_van','Van','\u{1F690}',1.1,[
  [2.0,0.7,0.85,0xe8e8e8,0,0.55,0],[0.05,0.28,0.72,0x9fd4ff,1.0,0.72,0,GL],[0.7,0.22,0.87,0x9fd4ff,0.4,0.8,0,GL]
].concat(lights(2.0,0.35,0.3)),W4(0.65,-0.65,0.43,0.19,0.14),'Beep beep!');
vreg('v_bus','City Bus','\u{1F68C}',1.9,[
  [3.6,0.9,0.95,0x1e88e5,0,0.78,0],[3.3,0.28,0.96,0x9fd4ff,-0.05,0.95,0,GL],[0.05,0.4,0.85,0x9fd4ff,1.8,0.9,0,GL],[3.62,0.08,0.97,0xffffff,0,0.45,0]
].concat(lights(3.6,0.4,0.35)),[[1.2,0.45,0.22,0.14],[1.2,-0.45,0.22,0.14],[-1.1,0.45,0.22,0.14],[-1.1,-0.45,0.22,0.14]],'All aboard!');
vreg('v_school','School Bus','\u{1F68C}',1.9,[
  [3.6,0.9,0.95,0xf9b800,0,0.78,0],[3.3,0.28,0.96,0x9fd4ff,-0.05,0.95,0,GL],[0.05,0.4,0.85,0x9fd4ff,1.8,0.9,0,GL],[3.62,0.06,0.97,0x111111,0,0.62,0],[0.02,0.2,0.2,0xd32f2f,1.0,0.75,0.5]
].concat(lights(3.6,0.4,0.35)),[[1.2,0.45,0.22,0.14],[1.2,-0.45,0.22,0.14],[-1.1,0.45,0.22,0.14],[-1.1,-0.45,0.22,0.14]],'School is out!');
vreg('v_rv','RV Motorhome','\u{1F699}',1.8,[
  [2.8,1.0,1.0,0xf4f4f4,0,0.75,0],[0.7,0.5,0.9,0xf4f4f4,1.5,0.5,0],[0.05,0.3,0.8,0x9fd4ff,1.86,0.62,0,GL],
  [2.82,0.12,1.02,0xd2691e,0,0.62,0],[0.5,0.15,0.4,0xcccccc,-0.3,1.3,0],[0.4,0.5,0.02,0x8d6e63,-0.4,0.7,0.51],
  [0.5,0.3,0.02,0x9fd4ff,0.4,0.9,0.51,GL],[0.5,0.3,0.02,0x9fd4ff,0.4,0.9,-0.51,GL]
].concat(lights(3.0,0.35,0.35)),[[1.1,0.47,0.22,0.14],[1.1,-0.47,0.22,0.14],[-0.9,0.47,0.22,0.14],[-0.9,-0.47,0.22,0.14]],'Road trip!');
vreg('v_semi','Transport Truck','\u{1F69B}',2.4,[
  [0.9,0.8,0.95,0xc0392b,2.0,0.7,0],[0.05,0.3,0.8,0x9fd4ff,2.46,0.85,0,GL],[4.8,0.12,0.5,0x222222,0.1,0.3,0],
  [3.0,1.15,1.0,0xf0f0f0,-0.85,1.0,0],[3.02,0.2,1.01,0xc0392b,-0.85,1.35,0],[0.08,0.8,0.08,0xaaaaaa,1.7,1.1,0.4]
].concat(lights(4.9,0.4,0.35)),[[2.0,0.45,0.25,0.16],[2.0,-0.45,0.25,0.16],[0.8,0.45,0.22,0.16],[0.8,-0.45,0.22,0.16],[-1.5,0.45,0.22,0.16],[-1.5,-0.45,0.22,0.16],[-2.0,0.45,0.22,0.16],[-2.0,-0.45,0.22,0.16]],'HONK HONK!');
vreg('v_dump','Dump Truck','\u{1F69A}',1.7,[
  [0.9,0.8,0.95,0xf2b705,1.0,0.7,0],[0.05,0.3,0.8,0x9fd4ff,1.46,0.82,0,GL],[2.6,0.14,0.8,0x333333,0,0.3,0],
  [1.6,0.5,1.0,0xf2b705,-0.4,0.75,0],[0.1,0.55,1.0,0xd99a00,-1.2,0.78,0]
].concat(lights(2.9,0.38,0.3)),[[1.0,0.45,0.25,0.16],[1.0,-0.45,0.25,0.16],[-0.5,0.45,0.25,0.16],[-0.5,-0.45,0.25,0.16],[-1.0,0.45,0.25,0.16],[-1.0,-0.45,0.25,0.16]],'Beep beep beep!');
vreg('v_fire','Fire Truck','\u{1F692}',1.8,[
  [2.6,0.7,0.95,0xd32f2f,0,0.6,0],[0.8,0.55,0.95,0xd32f2f,0.95,1.0,0],[0.05,0.28,0.8,0x9fd4ff,1.36,1.05,0,GL],
  [2.0,0.06,0.22,0xcccccc,-0.3,1.1,0.3],[2.0,0.06,0.22,0xcccccc,-0.3,1.1,-0.3],[2.62,0.1,0.96,0xffffff,0,0.62,0],
  [0.1,0.08,0.4,0xff2020,0.9,1.33,0,TL]
].concat(lights(2.6,0.4,0.35)),[[0.9,0.48,0.24,0.14],[0.9,-0.48,0.24,0.14],[-0.9,0.48,0.24,0.14],[-0.9,-0.48,0.24,0.14]],'Wee-ooh wee-ooh!');
vreg('v_ambu','Ambulance','\u{1F691}',1.2,[
  [2.2,0.8,0.9,0xffffff,0,0.6,0],[0.05,0.28,0.78,0x9fd4ff,1.1,0.78,0,GL],
  [0.3,0.08,0.02,0xd32f2f,-0.2,0.85,0.46],[0.08,0.3,0.02,0xd32f2f,-0.2,0.85,0.46],
  [0.3,0.08,0.02,0xd32f2f,-0.2,0.85,-0.46],[0.08,0.3,0.02,0xd32f2f,-0.2,0.85,-0.46],
  [0.1,0.08,0.3,0xff2020,0.5,1.05,0.15,TL],[0.1,0.08,0.3,0x2060ff,0.5,1.05,-0.15,BL],[2.22,0.1,0.92,0xd32f2f,0,0.35,0]
].concat(lights(2.2,0.4,0.3)),W4(0.7,-0.7,0.45,0.2,0.14),'Help is on the way!');
vreg('v_tractor','Tractor','\u{1F69C}',1.0,[
  [1.1,0.5,0.6,0x2e7d32,0.2,0.62,0],[0.6,0.35,0.5,0x2e7d32,0.8,0.7,0],[0.6,0.8,0.6,0x9fd4ff,-0.15,1.1,0,GL],
  [0.65,0.06,0.66,0x1b5e20,-0.15,1.55,0],[0.06,0.5,0.06,0x333333,0.95,1.0,0.12],[0.04,0.07,0.16,0xfff0b0,1.1,0.72,0.17,HL],[0.04,0.07,0.16,0xfff0b0,1.1,0.72,-0.17,HL]
],[[-0.35,0.45,0.45,0.2],[-0.35,-0.45,0.45,0.2],[0.8,0.35,0.25,0.12],[0.8,-0.35,0.25,0.12]],'Putt putt putt!');
vreg('v_combine','Combine Harvester','\u{1F33E}',1.7,[
  [2.2,0.9,1.1,0xfdd835,0,0.95,0],[0.4,0.5,2.0,0xc0392b,1.45,0.55,0],[0.8,0.6,0.9,0x9fd4ff,0.55,1.6,0,GL],
  [0.9,0.5,0.6,0xfdd835,-0.9,1.55,0],[0.06,0.7,0.06,0x333333,0.0,1.7,0.3]
],[[0.6,0.6,0.4,0.22],[0.6,-0.6,0.4,0.22],[-0.8,0.45,0.25,0.14],[-0.8,-0.45,0.25,0.14]],'Harvest time!');
vreg('v_moto','Motorbike','\u{1F3CD}',0.6,[
  [0.9,0.12,0.2,0x333333,0,0.4,0],[0.32,0.2,0.22,0xd32f2f,0.15,0.56,0],[0.42,0.08,0.2,0x111111,-0.2,0.52,0],
  [0.05,0.05,0.5,0x777777,0.42,0.78,0],[0.06,0.4,0.06,0x777777,0.42,0.55,0],[0.04,0.07,0.1,0xfff0b0,0.5,0.7,0,HL]
],[[0.5,0,0.25,0.08],[-0.5,0,0.25,0.08]],'Brum brum!');

/* ---------- EXTRA BUILDINGS ---------- */
reg('b_barn',{n:'Barn',e:'\u{1F3DA}',snap:0.5,solid:1.5,say:'Moo? No, just a barn.',b(){
  const g=new THREE.Group();
  box(g,2.4,1.4,1.8,0xb23a2e,0,0.7,0);
  const s=new THREE.Shape();s.moveTo(-1.3,0);s.lineTo(1.3,0);s.lineTo(0,0.95);s.lineTo(-1.3,0);
  const rg=extr(s,2.0);add(g,rg,M(0x6b2a20),0,1.4,0);
  box(g,0.8,1.0,0.04,0xf5f5f5,0,0.5,0.91);
  const x1=box(g,0.04,1.12,0.05,0xb23a2e,0,0.5,0.93);x1.rotation.z=0.7;
  const x2=box(g,0.04,1.12,0.05,0xb23a2e,0,0.5,0.93);x2.rotation.z=-0.7;
  return g;}});
reg('b_silo',{n:'Silo',e:'\u{1F3ED}',snap:0.5,solid:0.7,b(){
  const g=new THREE.Group();
  add(g,new THREE.CylinderGeometry(0.5,0.5,3,14),M(0xbfc5c9),0,1.5,0);
  add(g,new THREE.SphereGeometry(0.5,14,8,0,Math.PI*2,0,Math.PI/2),M(0x8a9094),0,3,0);
  return g;}});
reg('b_tower',{n:'Skyscraper',e:'\u{1F3E2}',snap:0.5,solid:1.2,b(){
  const g=new THREE.Group();
  const c=document.createElement('canvas');c.width=64;c.height=256;
  const x=c.getContext('2d');
  x.fillStyle='#3b4a5a';x.fillRect(0,0,64,256);
  for(let r=0;r<16;r++)for(let q=0;q<4;q++){x.fillStyle=Math.random()<0.35?'#ffe9a0':'#8fb4d6';x.fillRect(q*16+3,r*16+3,10,10);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  add(g,new THREE.BoxGeometry(1.6,6,1.6),new THREE.MeshStandardMaterial({map:t,roughness:0.6}),0,3,0);
  box(g,1.7,0.15,1.7,0x555555,0,6.05,0);
  box(g,0.06,0.8,0.06,0x999999,0,6.5,0);
  return g;}});
reg('b_shop',{n:'Shop',e:'\u{1F3EA}',snap:0.5,solid:1.2,say:'Open for business!',b(){
  const g=new THREE.Group();
  box(g,2.2,1.2,1.5,0xf0e0c0,0,0.6,0);
  box(g,2.3,0.08,1.7,0x6b4a2b,0,1.24,0);
  box(g,1.2,0.6,0.04,0x9fd4ff,-0.3,0.55,0.77,GL);
  box(g,0.4,0.9,0.04,0x5a3a22,0.7,0.45,0.77);
  for(let i=0;i<5;i++)box(g,0.4,0.05,0.4,i%2?0xd32f2f:0xffffff,-0.8+i*0.4,1.0,0.98);
  return g;}});

/* ---------- MENUS ---------- */
const MENUS=[
  {n:'Roads',keys:['road','r_curve','r_cross','r_t','r_round','r_hwy','r_cobble','r_dirt','r_walk','r_park','r_side','r_tunnel','r_bridge']},
  {n:'Shapes',shapes:true},
  {n:'Vehicles',keys:['car','v_sports','v_taxi','v_police','v_pickup','v_van','v_bus','v_school','v_rv','v_semi','v_dump','v_fire','v_ambu','v_tractor','v_combine','v_moto']},
  {n:'Buildings',keys:['house','bar','tent','b_barn','b_silo','b_tower','b_shop']},
  {n:'Nature',keys:['pine','oak','bush','flowers','rock','pond']},
  {n:'Ground',keys:['grass','dirt','path','blanket']},
  {n:'Animals',keys:['duck','dog','cow','sheep']},
  {n:'People',keys:['man','woman','kid']},
  {n:'Props',keys:['fence','bench','lamp','solar','fire','rocket']}
];
(window.__lcDropMenus||[]).forEach(n=>{const i=MENUS.findIndex(m=>m.n===n);if(i>=0)MENUS.splice(i,1);});
(window.__lcMenus||[]).forEach(m=>{
  const i=MENUS.findIndex(x=>x.n===m.n);
  const entry={n:m.n,keys:m.keys};
  if(i>=0)MENUS[i]=entry;else{
    const pi=MENUS.findIndex(x=>x.n==='People');
    MENUS.splice(pi>=0?pi:MENUS.length,0,entry);
  }
});
MENUS.forEach(m=>{
  if(m.shapes){
    m.items=SHAPE_IDS.map(id=>({v:id,t:SHP[id].e+' '+SHP[id].n}));
  }else{
    m.items=m.keys.filter(k=>CAT[k]).map(k=>({v:k,t:CAT[k].e+' '+CAT[k].n}));
  }
});

const css=document.createElement('style');
css.textContent='.sel{height:40px;border-radius:20px;border:2px solid #ff7a2a99;background:#1a0e08d9;color:#ffb870;font:12px monospace;padding:0 12px;flex:0 0 auto;max-width:44vw;-webkit-appearance:none;appearance:none;touch-action:manipulation}';
document.head.appendChild(css);
const menuRow=document.createElement('div');
menuRow.className='row';menuRow.id='menus';
palEl.parentNode.insertBefore(menuRow,palEl);
palEl.style.display='none';
const selCat=document.createElement('select'),selItem=document.createElement('select'),selCol=document.createElement('select');
[selCat,selItem,selCol].forEach(s=>{s.className='sel';menuRow.appendChild(s);});
MENUS.forEach(m=>{const o=document.createElement('option');o.value=m.n;o.textContent=m.n;selCat.appendChild(o);});
COLN.forEach((n,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=n;selCol.appendChild(o);});
function curMenu(){return MENUS.find(m=>m.n===selCat.value)||MENUS[0];}
function fillItems(){
  const m=curMenu();
  selItem.innerHTML='';
  m.items.forEach(it=>{const o=document.createElement('option');o.value=it.v;o.textContent=it.t;selItem.appendChild(o);});
  selCol.style.display=m.shapes?'':'none';
}
function choose(){
  const m=curMenu();
  let key=selItem.value;
  if(m.shapes)key='sh_'+key+'_'+selCol.value;
  if(!CAT[key])return;
  cur=key;
  setMode('build');
  markPal();
}
selCat.addEventListener('change',()=>{fillItems();choose();});
selItem.addEventListener('change',choose);
selCol.addEventListener('change',choose);
selCat.value='Nature';
fillItems();
selItem.value='pine';

/* items saved in a previous co-op session use keys added by the add-on files, so reload them */
try{
  const d=JSON.parse(localStorage.getItem(KEY)||'null');
  if(d&&d.items&&d.items.some(r=>CAT[r.k]&&LIST.indexOf(r.k)<0)){
    restore(d.items);
    hist[hi]=snap();
  }
}catch(e){}
})();
