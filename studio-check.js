(function(){
'use strict';
const problems=[];
function t(name,fn){
  try{if(!fn())problems.push(name+' not as expected');}
  catch(e){problems.push(name+' missing');}
}
t('add()',()=>typeof add==='function');
t('M()',()=>typeof M==='function');
t('M color',()=>M(0xff0000).color.getHex()===0xff0000);
t('M options',()=>{const m=M(0xff0000,{emissive:0x00ff00});return !!(m&&m.emissive&&m.emissive.getHex()===0x00ff00);});
t('M side option',()=>M(0xff0000,{side:THREE.DoubleSide}).side===THREE.DoubleSide);
t('wrap()',()=>typeof wrap==='function');
t('person()',()=>typeof person==='function');
t('blocked()',()=>typeof blocked==='function');
t('flash()',()=>typeof flash==='function');
t('setMode()',()=>typeof setMode==='function');
t('markPal()',()=>typeof markPal==='function');
t('commit()',()=>typeof commit==='function');
t('persist()',()=>typeof persist==='function');
t('restore()',()=>typeof restore==='function');
t('snap()',()=>typeof snap==='function');
t('select()',()=>typeof select==='function');
t('removeObj()',()=>typeof removeObj==='function');
t('makeObj()',()=>typeof makeObj==='function');
t('launch()',()=>typeof launch==='function');
t('mkTool()',()=>typeof mkTool==='function');
t('applySky()',()=>typeof applySky==='function');
t('objs',()=>Array.isArray(objs));
t('CAT',()=>typeof CAT==='object');
t('LIST',()=>Array.isArray(LIST));
t('KEY',()=>typeof KEY==='string');
t('hist',()=>Array.isArray(hist));
t('camera',()=>!!camera.position);
t('scene',()=>!!scene.add);
t('controls',()=>!!controls.target);
t('palEl',()=>!!palEl);
t('bUse',()=>!!bUse);
t('bExit',()=>!!bExit);
t('keys',()=>typeof keys==='object');
t('yaw',()=>typeof yaw==='number');
t('pitch',()=>typeof pitch==='number');
t('playing',()=>typeof playing==='boolean');
t('skyIdx',()=>typeof skyIdx==='number');
t('hi',()=>typeof hi==='number');

const names=window.__lcNames||[];
const ok=window.__lcOK||{};
const fails=(window.__lcErr||[]).slice();
names.forEach(n=>{if(n!=='studio-check.js'&&!ok[n]&&!fails.some(f=>f.indexOf(n)===0))fails.push(n+': did not finish');});

const feats=[
  ['menus',()=>!!document.getElementById('menus')],
  ['roads',()=>!!CAT.r_curve&&!!CAT.r_tunnel],
  ['shapes',()=>!!CAT.sh_cube_0],
  ['vehicles',()=>!!CAT.v_sports&&!!CAT.v_semi],
  ['animals',()=>!!CAT.a_pig&&!!CAT.a_lion],
  ['crew rocket',()=>!!CAT.r_crew],
  ['avatars',()=>typeof window.__lcAvatarBuild==='function'],
  ['multiplayer',()=>typeof window.__lcSend==='function']
];
const featFail=[];
feats.forEach(f=>{let good=false;try{good=f[1]();}catch(e){}if(!good)featFail.push(f[0]);});

const bad=problems.length||fails.length||featFail.length;
const box=document.createElement('div');
box.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:99;padding:8px 10px;border-radius:10px;font:11px monospace;line-height:1.4;white-space:pre-wrap;word-break:break-word;'+(bad?'background:#7a1010f0;color:#fff;':'background:#0f5a2af0;color:#fff;')+'transition:opacity .6s';
let msg='';
if(bad){
  msg='CO-OP CHECK: something is off. Tap to hide.\n';
  if(fails.length)msg+='Files: '+fails.join(' | ')+'\n';
  if(featFail.length)msg+='Features not ready: '+featFail.join(', ')+'\n';
  if(problems.length)msg+='Studio parts: '+problems.join(', ');
}else{
  msg='Co-op ready: all '+(names.length-1)+' add-ons loaded.';
}
box.textContent=msg.trim();
document.body.appendChild(box);
box.addEventListener('click',()=>{box.style.display='none';});
if(!bad)setTimeout(()=>{box.style.opacity='0';setTimeout(()=>{box.style.display='none';},700);},3500);
})();
