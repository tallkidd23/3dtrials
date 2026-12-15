import * as THREE from 'three';

/* ---------- wall art: fill the bar's three picture frames from art/*.jpg|png ---------- */
(function(){
  const orig=THREE.Object3D.prototype.add;
  const ART={'0.8x1':'victoria','0.7x0.9':'beer','1.2x0.8':'map'};
  const exts=['jpg','JPG','jpeg','JPEG','png','PNG','webp','WEBP'];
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
        if(o&&o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x-3.35)<0.01&&Math.abs(o.position.y-2.0)<0.01&&!o.userData.artDone){
          const p=o.geometry.parameters,k=p.width+'x'+p.height;
          if(ART[k]){o.userData.artDone=true;fillFrame(o,ART[k],p.width,p.height);}
        }
      }catch(e){}
    }
    return r;
  };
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
