(function(){
  var defs=[['bBino','B binoculars'],['bTime','T time of day'],['bHead','H headphones'],['bBar','L Last Call']];
  var parts=['WASD move','Shift run'];
  defs.forEach(function(d){if(document.getElementById(d[0]))parts.push(d[1]);});
  parts.push('Esc pause');
  var legend=document.createElement('div');
  legend.style.cssText='position:fixed;left:14px;bottom:calc(12px + env(safe-area-inset-bottom));font:11px/1.4 monospace;color:rgba(255,255,255,0.55);text-shadow:0 1px 3px #000;pointer-events:none;z-index:6;display:none';
  legend.textContent=parts.join(' \u00b7 ');
  document.body.appendChild(legend);
  var on=false;
  function btns(show){
    var list=document.querySelectorAll('.btn');
    for(var i=0;i<list.length;i++){
      if(show)list[i].style.removeProperty('display');
      else list[i].style.setProperty('display','none','important');
    }
  }
  function kb(){
    if(on)return;
    on=true;
    btns(false);
    legend.style.display='block';
    var h=document.getElementById('hud');
    if(h){while(h.children.length>2)h.removeChild(h.lastChild);}
  }
  function touch(){
    if(!on)return;
    on=false;
    btns(true);
    legend.style.display='none';
  }
  document.addEventListener('pointerlockchange',function(){if(document.pointerLockElement)kb();});
  addEventListener('keydown',function(e){if(/^(Key[WASDTBHL]|Shift|Arrow)/.test(e.code))kb();});
  addEventListener('touchstart',touch,{passive:true});
})();
