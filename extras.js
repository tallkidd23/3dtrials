import * as THREE from 'three';

/* ---------- Bartop arcade cabinet linking to scan.html ---------- */
function buildBartopArcade(scene, orig, W, L, counterY, barX, barZ, barL) {
  const add = o => orig.call(scene, o);
  const ax = barX + 0.15;
  const az = barZ - barL / 2 + 0.45;
  const ay = counterY + 0.002;

  const cabGroup = new THREE.Group();
  cabGroup.position.set(ax, ay, az);
  cabGroup.rotation.y = Math.PI / 2;

  const cabWood = new THREE.MeshStandardMaterial({ color: 0x140a1c, roughness: 0.4, metalness: 0.2 });
  const tMolding = new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.3, emissive: 0x0077aa, emissiveIntensity: 0.6 });

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.34), cabWood);
  body.position.set(0, 0.22, 0);
  cabGroup.add(body);

  // Marquee
  const mqC = document.createElement('canvas'); mqC.width = 256; mqC.height = 64;
  const mqG = mqC.getContext('2d');
  mqG.fillStyle = '#05020c'; mqG.fillRect(0, 0, 256, 64);
  mqG.strokeStyle = '#00ffff'; mqG.lineWidth = 4; mqG.strokeRect(4, 4, 248, 56);
  mqG.shadowColor = '#00ffff'; mqG.shadowBlur = 12;
  mqG.fillStyle = '#ffffff'; mqG.font = 'bold 22px monospace'; mqG.textAlign = 'center';
  mqG.fillText('3D SCAN', 128, 40);
  const mqTex = new THREE.CanvasTexture(mqC);
  const mqMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), new THREE.MeshBasicMaterial({ map: mqTex }));
  mqMesh.position.set(0, 0.39, 0.171);
  cabGroup.add(mqMesh);

  // CRT Screen (canvas is 768x604 so the C64 terminal can draw crisp text on it)
  const scC = document.createElement('canvas'); scC.width = 768; scC.height = 604;
  const scG = scC.getContext('2d');
  scG.scale(3, 3.02);
  scG.fillStyle = '#08111e'; scG.fillRect(0, 0, 256, 200);
  scG.fillStyle = '#00ffcc'; scG.font = 'bold 18px monospace'; scG.textAlign = 'center';
  scG.fillText('> TAP TO ENTER <', 128, 85);
  scG.fillStyle = '#ff00aa'; scG.font = '14px monospace';
  scG.fillText('3DPALUSCAN 3DGS', 128, 120);
  scG.strokeStyle = '#00ffff'; scG.lineWidth = 2; scG.strokeRect(20, 20, 216, 160);
  const scTex = new THREE.CanvasTexture(scC);
  window.__arcadeScreen = { canvas: scC, tex: scTex };
  const scMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), new THREE.MeshBasicMaterial({ map: scTex }));
  scMesh.position.set(0, 0.24, 0.172);
  scMesh.rotation.x = -0.15;
  cabGroup.add(scMesh);

  // Screen neon glow
  const screenGlow = new THREE.PointLight(0x00e5ff, 1.8, 2.2, 2);
  screenGlow.position.set(0, 0.24, 0.3);
  cabGroup.add(screenGlow);
  window.__arcadeScreen.light = screenGlow;

  // Control panel (buttons and joystick)
  const cp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.12), cabWood);
  cp.position.set(0, 0.08, 0.22);
  cp.rotation.x = 0.2;
  cabGroup.add(cp);

  // Joystick
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9 }));
  stick.position.set(-0.08, 0.12, 0.22);
  cabGroup.add(stick);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff0044, roughness: 0.2 }));
  ball.position.set(-0.08, 0.145, 0.22);
  cabGroup.add(ball);

  // Arcade buttons
  const btnCols = [0x00ffcc, 0xff0066, 0xffcc00];
  btnCols.forEach((col, idx) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 10), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4 }));
    b.position.set(0.02 + idx * 0.04, 0.10, 0.22);
    cabGroup.add(b);
  });

  add(cabGroup);

  // Interaction check function
  return function checkArcade(pos, isTouch) {
    const dist = Math.hypot(pos.x - ax, pos.z - az);
    if (dist < 2.0) {
      return {
        near: true,
        hint: isTouch ? 'Tap here to use the C64' : 'Press X: use the C64 terminal',
        launch: () => {
          if (window.__c64 && window.__c64.open) window.__c64.open();
          else location.href = 'scan.html';
        }
      };
    }
    return { near: false };
  };
}

/* ---------- Dolores Park dressing for the lawn at the east end of 18th Street ---------- */
function dressPark(scene,orig){
  const add=o=>orig.call(scene,o);
  let seed=4242;
  const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const R=(a,b)=>a+(b-a)*rnd();
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const GY=2.0,X0=-82,X1=-12,ZC=-212,ZH=130;
  const dummy=new THREE.Object3D();
  function inst(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;add(m);return m;}

  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#5f8f38';g.fillRect(0,0,512,512);
  const greens=['#6aa040','#4f7d2f','#78a84a','#8bb25a','#a3a65a','#5a8a34','#3f6f2a'];
  for(let i=0;i<5000;i++){
    g.fillStyle=pick(greens);g.globalAlpha=R(0.15,0.5);
    const s=R(2,14);g.beginPath();g.ellipse(R(0,512),R(0,512),s,s*R(0.4,1),R(0,3),0,6.3);g.fill();
  }
  g.globalAlpha=1;
  const grass=new THREE.CanvasTexture(c);grass.wrapS=grass.wrapT=THREE.RepeatWrapping;
  grass.repeat.set((X1-X0)/14,(2*ZH)/14);grass.colorSpace=THREE.SRGBColorSpace;
  const lawn=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,2*ZH),new THREE.MeshLambertMaterial({map:grass}));
  lawn.rotation.x=-Math.PI/2;lawn.position.set((X0+X1)/2,GY+0.04,ZC);add(lawn);

  const pathMat=new THREE.MeshLambertMaterial({color:0xcbb994});
  const paths=[[-47,ZC,72,0],[-47,ZC,90,0.55],[-47,ZC,90,-0.55],[-30,ZC-70,60,1.45],[-30,ZC+70,60,1.45]];
  paths.forEach(p=>{
    const geo=new THREE.PlaneGeometry(p[2],3);geo.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(geo,pathMat);m.position.set(p[0],GY+0.06,p[1]);m.rotation.y=p[3];add(m);
  });
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(7,32),new THREE.MeshLambertMaterial({color:0xd8c9a4}));
  plaza.rotation.x=-Math.PI/2;plaza.position.set(-47,GY+0.07,ZC);add(plaza);

  /* palm row along the Dolores Street edge */
  const palmSpots=[];
  for(let z=ZC-ZH+8;z<ZC+ZH-4;z+=13){if(Math.abs(z-ZC)<11)continue;palmSpots.push([-87+R(-0.6,0.6),z+R(-1,1),R(11,15)]);}
  const trunk=inst(new THREE.CylinderGeometry(0.28,0.46,1,8),new THREE.MeshLambertMaterial({color:0x7a6248}),palmSpots.length);
  const frondGeo=new THREE.ConeGeometry(0.5,6,4);frondGeo.translate(0,3,0);frondGeo.scale(1,1,0.25);
  const FR=12;
  const fronds=inst(frondGeo,new THREE.MeshLambertMaterial({color:0x3f7f2a}),palmSpots.length*FR);
  palmSpots.forEach((p,i)=>{
    dummy.rotation.set(0,0,0);dummy.position.set(p[0],GY+p[2]/2,p[1]);dummy.scale.set(1,p[2],1);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix);
    for(let k=0;k<FR;k++){
      dummy.rotation.order='YZX';dummy.rotation.set(0,k*Math.PI*2/FR+R(-0.2,0.2),R(0.9,1.35));
      dummy.position.set(p[0],GY+p[2],p[1]);dummy.scale.set(1,R(0.85,1.15),1);dummy.updateMatrix();fronds.setMatrixAt(i*FR+k,dummy.matrix);
    }
  });
  dummy.rotation.order='XYZ';

  /* shade trees */
  const tspots=[];
  for(let i=0;i<46;i++){
    const x=R(X0+4,X1-3),z=R(ZC-ZH+4,ZC+ZH-4);
    if(Math.abs(z-ZC)<14&&x<-30)continue;
    if(Math.abs((z-ZC)-(x+47)*1.0)<4&&Math.abs(x+47)<40)continue;
    tspots.push([x,z,R(3.5,6)]);
  }
  const tt=inst(new THREE.CylinderGeometry(0.3,0.45,1,7),new THREE.MeshLambertMaterial({color:0x5b4631}),tspots.length);
  const tc=inst(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),tspots.length);
  const col=new THREE.Color();
  tspots.forEach((p,i)=>{
    dummy.rotation.set(0,0,0);dummy.position.set(p[0],GY+2.2,p[1]);dummy.scale.set(1,4.4,1);dummy.updateMatrix();tt.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p[0],GY+4.4+p[2]*0.6,p[1]);dummy.scale.set(p[2],p[2]*R(0.8,1.1),p[2]);dummy.updateMatrix();tc.setMatrixAt(i,dummy.matrix);
    tc.setColorAt(i,col.set(pick(['#3d6b34','#4a7a38','#2f5a2c','#557f3a','#386a4a'])));
  });

  /* picnic blankets and people */
  const NB=55;
  const bl=inst(new THREE.BoxGeometry(2,0.03,1.5),new THREE.MeshLambertMaterial({color:0xffffff}),NB);
  const spots=[];
  for(let i=0;i<NB;i++){
    const x=R(X0+6,X1-4),z=R(ZC-ZH+8,ZC+ZH-8);
    spots.push([x,z]);
    dummy.rotation.set(0,R(0,3.14),0);dummy.position.set(x,GY+0.08,z);dummy.scale.set(R(0.8,1.3),1,R(0.8,1.3));dummy.updateMatrix();bl.setMatrixAt(i,dummy.matrix);
    bl.setColorAt(i,col.set(pick(['#d94a4a','#3d7ad9','#f2c14e','#f4f4f4','#b05fd1','#f28a3d','#42b8c4','#e87aa0'])));
  }
  const people=[];
  spots.forEach(s=>{const n=Math.floor(R(2,5));for(let k=0;k<n;k++)people.push([s[0]+R(-1.4,1.4),s[1]+R(-1,1)]);});
  const shirts=['#d94a4a','#3d7ad9','#f2c14e','#58b368','#b05fd1','#f28a3d','#f4f4f4','#2f3b52','#e87aa0','#42b8c4'];
  const skins=['#f1c9a5','#d9a273','#a8734a','#7a4e32','#f6d8bf','#5c3a26'];
  const body=inst(new THREE.CapsuleGeometry(0.2,0.5,3,8),new THREE.MeshLambertMaterial({color:0xffffff}),people.length);
  const head=inst(new THREE.SphereGeometry(0.12,8,6),new THREE.MeshLambertMaterial({color:0xffffff}),people.length);
  people.forEach((p,i)=>{
    dummy.rotation.set(0,R(0,6.28),0);dummy.scale.set(1,1,1);
    dummy.position.set(p[0],GY+0.55,p[1]);dummy.updateMatrix();body.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p[0],GY+1.05,p[1]);dummy.updateMatrix();head.setMatrixAt(i,dummy.matrix);
    body.setColorAt(i,col.set(pick(shirts)));head.setColorAt(i,col.set(pick(skins)));
  });
}

/* ---------- cartoon first-person hand (replaces the simple fist on the street page) ---------- */
function buildCartoonHand(g,orig){
  const add=c=>orig.call(g,c);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const UP=V(0,1,0);
  const skin=new THREE.MeshLambertMaterial({color:0xf5c08a});
  const ink=new THREE.MeshBasicMaterial({color:0x1a0f08,side:THREE.BackSide});
  const sleeveM=new THREE.MeshLambertMaterial({color:0x2f4e7e});
  const cuffM=new THREE.MeshLambertMaterial({color:0xf2f2f2});
  const redM=new THREE.MeshLambertMaterial({color:0xd02a2a});
  function sph(p,r,sx,sy,sz){
    const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),skin);
    m.position.copy(p);m.scale.set(sx,sy,sz);add(m);
    const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),ink);
    o.position.copy(p);o.scale.set(sx*1.22,sy*1.22,sz*1.22);add(o);
  }
  function seg(a,b,r,mat,outline){
    const d=new THREE.Vector3().subVectors(b,a),len=d.length();
    const q=new THREE.Quaternion().setFromUnitVectors(UP,d.clone().normalize());
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),mat);
    m.position.copy(a).addScaledVector(d,0.5);m.quaternion.copy(q);add(m);
    if(outline){
      const o=new THREE.Mesh(new THREE.CylinderGeometry(r*1.22,r*1.22,len+0.002,12),ink);
      o.position.copy(m.position);o.quaternion.copy(q);add(o);
    }
  }
  const armA=V(0.24,-0.55,-0.12),W=V(0.075,-0.255,-0.48);
  const s1=armA.clone().lerp(W,0.9),c1=armA.clone().lerp(W,0.9),c2=armA.clone().lerp(W,0.97);
  seg(armA,s1,0.045,sleeveM,false);
  seg(c1,c2,0.05,cuffM,false);
  sph(V(0.07,-0.292,-0.505),0.04,1.3,0.85,1.0);
  const fx=[0.031,0.057,0.083,0.109];
  fx.forEach(x=>{
    const pts=[V(x,-0.31,-0.532),V(x,-0.352,-0.531),V(x,-0.378,-0.512),V(x,-0.364,-0.489)];
    for(let i=0;i<pts.length-1;i++)seg(pts[i],pts[i+1],0.0125,skin,true);
    pts.forEach((p,i)=>sph(p,i===pts.length-1?0.0145:0.0128,1,1,1));
  });
  const th=[V(0.018,-0.285,-0.49),V(0.02,-0.33,-0.552),V(0.046,-0.352,-0.552)];
  for(let i=0;i<th.length-1;i++)seg(th[i],th[i+1],0.0145,skin,true);
  th.forEach((p,i)=>sph(p,i===th.length-1?0.0165:0.0148,1,1,1));
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.011,0.011,0.17,10),redM);
  bar.rotation.z=Math.PI/2;bar.position.set(0.07,-0.355,-0.51);add(bar);
  for(const sx of [-1,1]){
    const cap=new THREE.Mesh(new THREE.SphereGeometry(0.0155,10,8),redM);
    cap.position.set(0.07+sx*0.085,-0.355,-0.51);add(cap);
  }
  g.add=function(){return this;};
}

/* ---------- scene hooks: wall art in the bar, cartoon hand and park dressing on the street ---------- */
let checkArcadeGlobal = null;
(function(){
  const orig=THREE.Object3D.prototype.add;
  const ART={'0.8x1':'victoria','0.7x0.9':'beer','1.2x0.8':'map'};
  const exts=['jpg','JPG','jpeg','JPEG','png','PNG','webp','WEBP'];
  const lawnRef=new THREE.Color(0x6e9a3e);
  let parkDone=false;
  let arcadeDone=false;

  function fillFrame(mesh,name,w,h){
    const loader=new THREE.TextureLoader();
    let i=0;
    const tryNext=()=>{
      if(i>=exts.length)return;
      loader.load('art/'+name+'.'+exts[i++],apply,undefined,tryNext);
    };
    function apply(tex){
      tex.colorSpace=THREE.SRGBColorSpace;
      const fa=w/h,ia=tex.image.width/tex.image.height;
      if(ia>fa){tex.repeat.x=fa/ia;tex.offset.x=(1-tex.repeat.x)/2;}
      else{tex.repeat.y=ia/fa;tex.offset.y=(1-tex.repeat.y)/2;}
      mesh.material=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:0.45,roughness:0.6});
      const gold=new THREE.MeshStandardMaterial({color:0xb8892f,metalness:0.7,roughness:0.35});
      const t=0.04,d=0.035,z=0.012;
      const parts=[[w+2*t,t,0,h/2+t/2],[w+2*t,t,0,-h/2-t/2],[t,h,-w/2-t/2,0],[t,h,w/2+t/2,0]];
      parts.forEach(p=>{
        const b=new THREE.Mesh(new THREE.BoxGeometry(p[0],p[1],d),gold);
        b.position.set(p[2],p[3],z);mesh.add(b);
      });
    }
    tryNext();
  }

  THREE.Object3D.prototype.add=function(...objs){
    const r=orig.apply(this,objs);
    for(const o of objs){
      try{
        if(this.isCamera&&o&&o.isGroup&&o.children.length===0&&!o.userData.cartoon){
          o.userData.cartoon=true;buildCartoonHand(o,orig);
        }
        if(this.isScene&&!parkDone&&o&&o.isMesh&&o.material&&o.material.color&&o.geometry&&o.geometry.type==='BufferGeometry'){
          const c=o.material.color;
          if(Math.abs(c.r-lawnRef.r)<0.003&&Math.abs(c.g-lawnRef.g)<0.003&&Math.abs(c.b-lawnRef.b)<0.003){parkDone=true;dressPark(this,orig);}
        }
        if(this.isScene&&!arcadeDone&&o&&o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&o.position.x===-1.4&&Math.abs(o.position.y-1.12)<0.01){
          arcadeDone=true;
          checkArcadeGlobal = buildBartopArcade(this, orig, 6.8, 14, 1.16, -1.4, -0.4, 8.6);
        }
        if(o&&o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x-3.35)<0.01&&Math.abs(o.position.y-2.0)<0.01&&!o.userData.artDone){
          const p=o.geometry.parameters,k=p.width+'x'+p.height;
          if(ART[k]){o.userData.artDone=true;fillFrame(o,ART[k],p.width,p.height);}
        }
      }catch(e){}
    }
    return r;
  };
})();

export function getArcadeCheck(){ return checkArcadeGlobal; }

/* ---------- arcade launch prompt: self-contained, no change to bar.html needed ---------- */
(function(){
  try{
    if(!document.getElementById('bBeer'))return;
    const touchDev=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
    const hintEl=document.createElement('div');
    hintEl.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);padding:10px 16px;border-radius:12px;background:#000c;color:#00ffee;border:2px solid #00e5ff;font:15px monospace;z-index:8;display:none;text-align:center;-webkit-user-select:none;user-select:none;'+(touchDev?'pointer-events:auto;cursor:pointer;':'pointer-events:none;');
    document.body.appendChild(hintEl);
    let info=null;
    const launch=()=>{ if(info&&info.near&&info.launch)info.launch(); };
    const proto=THREE.PerspectiveCamera.prototype;
    const prevUMW=proto.updateMatrixWorld;
    proto.updateMatrixWorld=function(...a){
      const r=prevUMW.apply(this,a);
      try{
        if(checkArcadeGlobal&&Math.abs(this.aspect-innerWidth/innerHeight)<0.01){
          info=checkArcadeGlobal(this.position,touchDev);
          if(info&&info.near){hintEl.textContent=info.hint;hintEl.style.display='block';}
          else hintEl.style.display='none';
        }
      }catch(e){}
      return r;
    };
    addEventListener('keydown',e=>{ if(e.code==='KeyX'&&!e.repeat)launch(); });
    hintEl.addEventListener('touchstart',e=>{ e.preventDefault(); launch(); },{passive:false});
    hintEl.addEventListener('click',launch);
  }catch(e){ console.warn('arcade prompt',e); }
})();

export function makeDog(){
  const g=new THREE.Group();
  const fur=new THREE.MeshStandardMaterial({color:0xa4521f,roughness:0.95});
  const dark=new THREE.MeshStandardMaterial({color:0x2a1812,roughness:0.95});
  const black=new THREE.MeshStandardMaterial({color:0x050505,roughness:0.3});
  const top=new THREE.Group();g.add(top);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.075,0.16,4,10),fur);
  torso.rotation.x=Math.PI/2;torso.position.set(0,0.22,0);top.add(torso);
  const chest=new THREE.Mesh(new THREE.SphereGeometry(0.085,12,10),fur);
  chest.position.set(0,0.225,0.1);top.add(chest);
  const head=new THREE.Group();head.position.set(0,0.31,0.17);top.add(head);
  const skull=new THREE.Mesh(new THREE.SphereGeometry(0.07,14,12),fur);skull.scale.set(1,0.95,0.9);head.add(skull);
  const mask=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,10),dark);mask.scale.set(1.1,0.9,0.7);mask.position.set(0,-0.01,0.045);head.add(mask);
  const muzzle=new THREE.Mesh(new THREE.SphereGeometry(0.028,10,8),dark);muzzle.scale.set(1.1,0.8,0.6);muzzle.position.set(0,-0.025,0.085);head.add(muzzle);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.013,8,6),black);nose.position.set(0,-0.012,0.1);head.add(nose);
  for(const sx of [-1,1]){
    const eye=new THREE.Mesh(new THREE.SphereGeometry(0.015,8,6),black);eye.position.set(sx*0.034,0.02,0.07);head.add(eye);
    const ear=new THREE.Mesh(new THREE.ConeGeometry(0.028,0.06,8),fur);ear.position.set(sx*0.05,0.065,-0.005);ear.rotation.set(0.4,0,-sx*0.5);head.add(ear);
  }
  const beard=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.055,8),dark);beard.rotation.x=Math.PI;beard.position.set(0,-0.065,0.075);head.add(beard);
  const tailG=new THREE.Group();tailG.position.set(0,0.28,-0.17);top.add(tailG);
  const tail=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.014,0.1,6),fur);tail.position.set(0,0.04,-0.03);tail.rotation.x=-0.6;tailG.add(tail);
  const legs=[];
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach((s,i)=>{
    const pv=new THREE.Group();pv.position.set(s[0]*0.04,0.15,s[1]*0.1);g.add(pv);
    const l=new THREE.Mesh(new THREE.CylinderGeometry(0.017,0.015,0.15,6),fur);l.position.y=-0.075;pv.add(l);
    const paw=new THREE.Mesh(new THREE.SphereGeometry(0.02,8,6),dark);paw.position.y=-0.145;paw.scale.set(1,0.6,1.3);pv.add(paw);
    legs.push(pv);
  });
  const paws=[];
  for(const sx of [-1,1]){const p=new THREE.Mesh(new THREE.SphereGeometry(0.022,8,6),dark);p.scale.set(1,0.6,1.4);p.position.set(sx*0.035,0.016,0.2);p.visible=false;g.add(p);paws.push(p);}
  const phase=[0,Math.PI,Math.PI,0];
  return {
    g,
    setLying(b){top.position.y=b?-0.13:0;head.rotation.x=b?0.25:0;legs.forEach(l=>l.visible=!b);paws.forEach(p=>p.visible=b);},
    animate(t,moving,lying){
      legs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(t*11+phase[i])*0.6:0;});
      tailG.rotation.y=Math.sin(t*(lying?2:9))*(lying?0.15:0.45);
      top.position.y=(lying?-0.13:0)+(moving?Math.abs(Math.sin(t*11))*0.012:0);
      head.rotation.x=lying?0.25:(moving?0:Math.sin(t*0.9)*0.05);
    },
    collar(v){return g.localToWorld(v.set(0,0.27,0.13));}
  };
}

const HP_TRACKS=[
  {file:'music/hp1.mp3',title:'Headphones 1'},
  {file:'music/hp2.mp3',title:'Headphones 2'},
  {file:'music/hp3.mp3',title:'Headphones 3'}
];

export function makeHeadphones(hint){
  const a=new Audio();a.preload='none';
  let idx=-1;
  const save=v=>{try{if(v<0)sessionStorage.removeItem('hpIdx');else sessionStorage.setItem('hpIdx',String(v));}catch(e){}};
  function play(i){
    idx=i;a.src=HP_TRACKS[i].file;
    a.play().then(()=>{save(i);hint('\u{1F3A7} '+HP_TRACKS[i].title+' \u00b7 provided by mobygratis');}).catch(()=>{idx=-1;save(-1);hint('Track missing: add '+HP_TRACKS[i].file+' to the repo');});
  }
  function off(){a.pause();idx=-1;save(-1);hint('Headphones off');}
  a.addEventListener('ended',()=>{if(idx<HP_TRACKS.length-1)play(idx+1);else{idx=-1;save(-1);}});
  return {
    cycle(){if(idx<0)play(0);else if(idx<HP_TRACKS.length-1)play(idx+1);else off();},
    off,
    on:()=>idx>=0,
    resume(){let s=null;try{s=sessionStorage.getItem('hpIdx');}catch(e){}if(s!==null&&idx<0)play(Math.min(HP_TRACKS.length-1,Math.max(0,parseInt(s,10)||0)));}
  };
}

if(document.getElementById('bBeer')){import('./multiplayer.js').catch(e=>console.warn(e));}
if(document.getElementById('bBeer')){import('./c64-arcade.js').catch(e=>console.warn('c64 arcade',e));}
