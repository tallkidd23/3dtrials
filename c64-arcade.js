/* C64 terminal for the bar arcade cabinet.
   Draws a live Commodore 64 screen on the cabinet CRT (canvas shared by extras.js via window.__arcadeScreen)
   and opens full screen when the player presses X / taps the prompt. If anything fails, the old arcade screen stays. */
(function(){
'use strict';
const PROGRAMS={
  SCAN:'scan.html',
  JESSEOS:'https://jesseos.tallkidd.com',
  PAREIDOLIA:'https://pareidolia.tallkidd.com',
  CCTV:'https://cctv.tallkidd.com',
  PALUDARIUM:'https://paludarium.tallkidd.com'
};
const DISK=['SCAN','JESSEOS','PAREIDOLIA','CCTV','PALUDARIUM'];
const COLS=40,ROWS=25,S=2,CW=8*S,CH=8*S,IW=COLS*CW,IH=ROWS*CH,W=768,H=604;
const BX=(W-IW)/2,BY=(H-IH)/2,MAXBUF=38;
const BORDER='#6c5eb5',BG='#352879',FG='#6c5eb5';

function start(scr){
  const canvas=scr.canvas,tex=scr.tex,light=scr.light;
  if(!canvas||canvas.width!==W||canvas.height!==H){console.warn('c64 arcade: canvas size mismatch, leaving old screen');return;}
  const ctx=canvas.getContext('2d');
  let lines=[],buf='',ready=false,loaded=null,cursorOn=true,dirty=true,overlay=null,input=null;

  try{
    const ff=new FontFace('C64Pro','url(https://raw.githubusercontent.com/tallkidd23/JesseOS/main/C64_Pro-STYLE.woff2)');
    ff.load().then(f=>{document.fonts.add(f);dirty=true;}).catch(()=>{});
  }catch(e){}

  function draw(){
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle=BORDER;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=BG;ctx.fillRect(BX,BY,IW,IH);
    ctx.font=(8*S)+'px C64Pro, "Courier New", monospace';
    ctx.textBaseline='top';
    ctx.fillStyle=FG;
    const rows=lines.concat([ready?buf:'']).slice(-ROWS);
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      for(let j=0;j<r.length&&j<COLS;j++){
        const ch=r[j];
        if(ch!==' ')ctx.fillText(ch,BX+j*CW,BY+i*CH);
      }
    }
    if(ready&&cursorOn){
      const row=rows.length-1;
      ctx.fillRect(BX+Math.min(buf.length,COLS-1)*CW,BY+row*CH,CW,CH);
    }
    tex.needsUpdate=true;
  }

  function push(text){
    text=String(text||'');
    if(!text){lines.push('');}
    else for(let i=0;i<text.length;i+=COLS)lines.push(text.slice(i,i+COLS));
    if(lines.length>200)lines=lines.slice(-200);
    dirty=true;
  }

  function directory(){
    push('0 "TALLKIDD DISK" 00 2A');
    DISK.forEach((n,i)=>push((10*(i+1))+' "'+n+'" PRG'));
    push('38911 BLOCKS FREE.');
  }

  function loadProgram(name){
    if(!(name in PROGRAMS)){push('?FILE NOT FOUND ERROR');push('READY.');return;}
    loaded=name;
    push('SEARCHING FOR '+name);
    push('LOADING');
    push('READY.');
  }

  function execute(){
    if(!ready)return;
    const raw=buf,cmd=raw.trim().toUpperCase();
    push(raw);buf='';
    if(!cmd){push('READY.');return;}
    if(cmd==='DIR'||cmd==='DIRECTORY'||cmd==='LIST'||/^LOAD\s*["']\$["']/.test(cmd)){directory();push('READY.');return;}
    if(cmd==='HELP'||cmd==='?'){
      push('DIR              LIST THE DISK');
      push('LOAD "SCAN",8,1  LOAD A PROGRAM');
      push('RUN              START IT');
      push('EXIT             BACK TO THE BAR');
      push('READY.');return;
    }
    if(cmd==='EXIT'||cmd==='QUIT'||cmd==='BYE'||cmd==='CLOSE'){close();return;}
    if(cmd==='RUN'){
      if(!loaded){push('?FILE NOT FOUND ERROR');push('READY.');return;}
      push('BOOTING '+loaded+'...');
      const url=PROGRAMS[loaded];
      setTimeout(()=>{location.assign(url);},700);
      return;
    }
    const official=cmd.match(/^LOAD\s+["']?([A-Z0-9]+)["']?\s*(?:,\s*8\s*(?:,\s*1)?)?$/);
    const casual=cmd.match(/^([A-Z0-9]+)(?:\s+LOAD\s*,?\s*8\s*(?:,\s*1)?)?$/);
    const name=official?official[1]:(casual?casual[1]:null);
    if(!name){push('?SYNTAX ERROR');push('READY.');return;}
    loadProgram(name);
  }

  function add(text){
    for(const ch of String(text)){
      if(ch&&ch!=='\n'&&ch!=='\r'&&buf.length<MAXBUF)buf+=ch.toUpperCase();
    }
    dirty=true;
  }
  function erase(){buf=buf.slice(0,-1);dirty=true;}

  function onKey(e){
    if(e.ctrlKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key==='Enter'){e.preventDefault();if(input)input.value='';execute();return;}
    if(e.key==='Backspace'){e.preventDefault();erase();return;}
    if(e.key&&e.key.length===1){e.preventDefault();if(input)input.value='';add(e.key);}
  }

  function open(){
    if(overlay)return;
    try{if(document.exitPointerLock)document.exitPointerLock();}catch(e){}
    overlay=document.createElement('div');
    overlay.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:100;background:rgba(2,3,10,0.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;touch-action:none;-webkit-user-select:none;user-select:none;';
    canvas.style.cssText='width:min(96vw,calc(80vh * 1.2715),980px);height:auto;border-radius:18px;box-shadow:0 0 60px 10px #6c5eb5aa,0 0 140px #6c5eb555;cursor:text;display:block;';
    const tip=document.createElement('div');
    tip.style.cssText='color:#8f84d6;font:13px monospace;text-align:center;padding:0 12px;';
    tip.textContent='DIR \u00b7 LOAD "SCAN",8,1 \u00b7 RUN \u00b7 EXIT (Esc)';
    const x=document.createElement('button');
    x.textContent='\u2715 EXIT';
    x.style.cssText='font:14px monospace;color:#8f84d6;background:#0a0a1a;border:2px solid #6c5eb5;border-radius:10px;padding:8px 16px;cursor:pointer;';
    x.addEventListener('click',e=>{e.stopPropagation();close();});
    input=document.createElement('input');
    input.setAttribute('autocomplete','off');input.setAttribute('autocapitalize','characters');
    input.setAttribute('spellcheck','false');input.setAttribute('enterkeyhint','done');
    input.style.cssText='position:absolute;opacity:0;width:1px;height:1px;left:0;top:0;border:0;';
    input.addEventListener('beforeinput',e=>{if(e.inputType==='deleteContentBackward'){e.preventDefault();erase();}});
    input.addEventListener('input',()=>{const t=input.value.replace(/[\r\n]/g,'');if(t)add(t);input.value='';});
    overlay.addEventListener('click',()=>{if(input)input.focus();});
    overlay.appendChild(x);overlay.appendChild(canvas);overlay.appendChild(tip);overlay.appendChild(input);
    document.body.appendChild(overlay);
    addEventListener('keydown',onKey,true);
    setTimeout(()=>{if(input)input.focus();},60);
    dirty=true;
  }

  function close(){
    if(!overlay)return;
    removeEventListener('keydown',onKey,true);
    overlay.remove();overlay=null;input=null;
    canvas.style.cssText='';
  }

  window.__c64={open:open,close:close,isOpen:()=>!!overlay};

  const base=light?(light.intensity>2?light.intensity:2.6):0;
  if(light){try{light.color.setHex(0x7a6cff);light.distance=3.8;}catch(e){}}
  let tick=0;
  setInterval(()=>{
    tick++;
    if(tick%4===0){cursorOn=!cursorOn;dirty=true;}
    if(light)light.intensity=base*(0.94+0.08*Math.sin(tick*0.7));
    if(dirty){dirty=false;draw();}
  },125);

  const intro=['**** COMMODORE 64 BASIC V2 ****','','64K RAM SYSTEM 38911 BASIC BYTES FREE','','READY.'];
  let n=0;
  (function next(){
    if(n<intro.length){push(intro[n++]);setTimeout(next,175);return;}
    ready=true;dirty=true;
  })();
  draw();
}

let tries=0;
const t=setInterval(()=>{
  try{
    if(window.__arcadeScreen){clearInterval(t);start(window.__arcadeScreen);}
    else if(++tries>80)clearInterval(t);
  }catch(e){clearInterval(t);console.warn('c64 arcade',e);}
},250);
})();
