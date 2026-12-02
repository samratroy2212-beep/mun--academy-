/* MUN Academy · Legal context intro. Plays when you press Legal context: scales of justice draw in, treaties fly onto the pans, scales balance, gavel knock. */
(function(){
'use strict';
var cur=null;
var reduce=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function ease(x){x=Math.max(0,Math.min(1,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
function easeOut(x){x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)}
function docNames(){try{return docs.map(function(d){return String(d[0]).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim().slice(0,30)})}catch(e){return['UN Charter','UDHR','Geneva Conventions','NPT','UNCLOS','Paris Agreement','CEDAW','Rome Statute']}}
var css='#lawIntro{position:fixed;inset:0;z-index:520;background:radial-gradient(ellipse at 50% 42%,#10305a 0,#08162b 58%,#040a15 100%);opacity:0;transition:opacity .35s;overflow:hidden;cursor:pointer;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}'
+'#lawIntro.in{opacity:1}#lawIntro.out{opacity:0;pointer-events:none}#lawIntro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
+'#lawIntro:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(#e8c77614 1px,transparent 1px),linear-gradient(90deg,#e8c77614 1px,transparent 1px);background-size:46px 46px;mask-image:radial-gradient(ellipse at center,#000 25%,transparent 78%)}'
+'#lawIntro:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,#00000020 3px 4px)}'
+'#lawIntro.shake{animation:liShake .22s}@keyframes liShake{0%,100%{transform:none}25%{transform:translate(-4px,3px)}50%{transform:translate(4px,-3px)}75%{transform:translate(-2px,2px)}}'
+'.li-top,.li-bot{position:absolute;left:0;right:0;text-align:center;z-index:2;pointer-events:none;padding:0 16px}.li-top{top:5vh}.li-bot{bottom:5vh}'
+'.li-kick{font-size:11px;letter-spacing:.34em;color:#c9b27a}.li-title{font-size:clamp(26px,5vw,50px);font-weight:800;letter-spacing:.1em;color:#fff;margin:8px 0 4px;text-shadow:0 0 28px #e8c776aa}.li-sub{font-size:clamp(11px,1.5vw,14px);letter-spacing:.14em;color:#b7c6d8}'
+'.li-count{font-size:12px;letter-spacing:.24em;color:#c9b27a}.li-count b{font-size:clamp(30px,5vw,46px);color:#fff;margin-right:8px;text-shadow:0 0 18px #e8c776aa;font-variant-numeric:tabular-nums}'
+'.li-state{display:block;margin-top:8px;font-size:11px;letter-spacing:.24em;color:#8ee1bb;opacity:0;transition:.4s}.li-chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;opacity:0;transform:translateY(8px);transition:.5s}'
+'.li-chips span{font-size:11.5px;letter-spacing:.08em;padding:7px 12px;border-radius:99px;border:1px solid #e8c776;background:#06121fcc;color:#f4ead0}#lawIntro.done .li-state,#lawIntro.done .li-chips{opacity:1;transform:none}'
+'.li-btns{position:absolute;top:18px;right:18px;display:flex;gap:8px;z-index:3}.li-btns button{background:#e8c7761a;color:#f4ead0;border:1px solid #e8c77688;border-radius:99px;padding:8px 14px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.li-btns button:hover{background:#e8c776;color:#1b1405}'
+'.li-hint{position:absolute;left:0;right:0;bottom:1.6vh;text-align:center;font-size:10px;letter-spacing:.2em;color:#6d7f96;z-index:2}';
function inject(){if(document.getElementById('lawCss'))return;var s=document.createElement('style');s.id='lawCss';s.textContent=css;document.head.appendChild(s)}

function sound(tL){
  if(window.__lawMuted)return;
  try{var A=window.AudioContext||window.webkitAudioContext,ac=sound.ac=sound.ac||new A();ac.resume();var t=ac.currentTime+.03;
    function tone(type,f0,f1,at,dur,vol){var o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+at+dur);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.015);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);o.connect(g);g.connect(ac.destination);o.start(t+at);o.stop(t+at+dur+.05)}
    function knock(at,vol){tone('sine',170,52,at,.32,vol);var len=Math.floor(ac.sampleRate*.12),b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);var n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;f.type='bandpass';f.frequency.value=1400;g.gain.value=vol*1.4;n.connect(f);f.connect(g);g.connect(ac.destination);n.start(t+at)}
    tone('sawtooth',80,480,0,.8,.035);
    for(var i=0;i<14;i++)tone('triangle',700+i*40,720+i*40,.7+i*.14,.05,.02); /* soft paper-tick as treaties land */
    knock(tL+.12,.5);knock(tL+.42,.38);
    [[392,.7],[523,.85],[659,1]].forEach(function(x){tone('sine',x[0],x[0],tL+x[1]-.2,.7,.05)});
  }catch(e){}
}

function play(){
  inject();close(true);if(reduce())return;
  var names=docNames(),N=names.length;
  var el=document.createElement('div');el.id='lawIntro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Legal context intro');
  el.innerHTML='<canvas></canvas><div class="li-top"><div class="li-kick">LEGAL ARCHIVE \u00b7 MUN ACADEMY</div><div class="li-title">INTERNATIONAL LAW</div><div class="li-sub">Indexing treaties, conventions and charters</div></div>'
   +'<div class="li-bot"><div class="li-count"><b id="liN">0</b>/ '+N+' INSTRUMENTS INDEXED</div><span class="li-state">\u25cf ARCHIVE READY</span><div class="li-chips"><span>Treaties</span><span>Conventions</span><span>Charters</span><span>Key articles</span></div></div>'
   +'<div class="li-btns"><button type="button" class="li-snd">'+(window.__lawMuted?'\ud83d\udd07 Sound off':'\ud83d\udd0a Sound on')+'</button><button type="button" class="li-skip">Skip \u203a</button></div><div class="li-hint">CLICK ANYWHERE OR PRESS ESC TO SKIP</div>';
  document.body.appendChild(el);document.body.style.overflow='hidden';requestAnimationFrame(function(){el.classList.add('in')});
  var cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),W=0,H=0,dpr=1,U=1;
  function size(){var r=el.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);U=Math.min(W/900,H/780)}
  size();
  var T0=.7,SPAN=1.7,DUR=.6,tL=T0+SPAN+DUR,tEnd=tL+1.6;
  var cards=names.map(function(nm,i){return{nm:nm,side:i%2?1:0,ts:T0+i*SPAN/Math.max(1,N-1),y0:.08+Math.random()*.5,landed:false,w:0}});
  var cnt=[0,0],theta=0,omega=0,landedN=0,done=false,closed=false,shook1=false,shook2=false,start=performance.now(),last=start,raf=0,nEl=el.querySelector('#liN');
  sound(tL);
  var GOLD='#e8c776',CY='#78caff';
  function geom(){
    var cx=W/2,pivotY=H*.5-150*U+8*U,L=190*U,cl=135*U;
    var eL={x:cx-L*Math.cos(theta),y:pivotY+L*Math.sin(theta)},eR={x:cx+L*Math.cos(theta),y:pivotY-L*Math.sin(theta)};
    return{cx:cx,pivotY:pivotY,L:L,eL:eL,eR:eR,pan:[{x:eL.x,y:eL.y+cl},{x:eR.x,y:eR.y+cl}],baseY:pivotY+360*U};
  }
  function line(a,b,w,col,glow){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.shadowColor=glow||col;ctx.shadowBlur=glow===0?0:10*U;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.shadowBlur=0}
  function frame(now){
    if(closed)return;var t=(now-start)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
    /* spring: beam rocks as treaties land, settles at balance */
    var target=(cnt[0]-cnt[1])*.05;omega+=(-60*(theta-target)-7*omega)*dt;theta+=omega*dt;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
    var g=geom(),reveal=easeOut(t/.9);
    ctx.save();ctx.beginPath();ctx.rect(0,g.pivotY-40*U,W,(g.baseY-g.pivotY+90*U)*reveal);ctx.clip();
    /* base + pillar */
    var bg=ctx.createLinearGradient(0,g.baseY-24*U,0,g.baseY+6*U);bg.addColorStop(0,'#6b5a2e');bg.addColorStop(1,'#2a220f');
    ctx.fillStyle=bg;ctx.strokeStyle=GOLD;ctx.lineWidth=2.4*U;ctx.shadowColor=GOLD;ctx.shadowBlur=12*U;ctx.beginPath();ctx.moveTo(g.cx-95*U,g.baseY+6*U);ctx.lineTo(g.cx+95*U,g.baseY+6*U);ctx.lineTo(g.cx+62*U,g.baseY-24*U);ctx.lineTo(g.cx-62*U,g.baseY-24*U);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
    line({x:g.cx,y:g.pivotY},{x:g.cx,y:g.baseY-24*U},7*U,GOLD);
    /* beam, chains, pans */
    line(g.eL,g.eR,8*U,GOLD);
    [g.eL,g.eR].forEach(function(e,i){ctx.fillStyle=GOLD;ctx.shadowColor=GOLD;ctx.shadowBlur=12*U;ctx.beginPath();ctx.arc(e.x,e.y,6.5*U,0,6.283);ctx.fill();ctx.shadowBlur=0;
      var p=g.pan[i],hw=72*U;line(e,{x:p.x-hw,y:p.y},2*U,CY,0);line(e,{x:p.x+hw,y:p.y},2*U,CY,0);
      /* bowl */
      var bowl=ctx.createLinearGradient(0,p.y,0,p.y+44*U);bowl.addColorStop(0,'rgba(232,199,118,.32)');bowl.addColorStop(1,'rgba(232,199,118,.08)');
      ctx.beginPath();ctx.moveTo(p.x-hw,p.y);ctx.quadraticCurveTo(p.x,p.y+58*U,p.x+hw,p.y);ctx.closePath();ctx.fillStyle=bowl;ctx.fill();ctx.strokeStyle=GOLD;ctx.lineWidth=3*U;ctx.shadowColor=GOLD;ctx.shadowBlur=10*U;ctx.stroke();ctx.shadowBlur=0;
      /* stacked treaties in the pan */
      var n=cnt[i],h=Math.min(5.5*U,90*U/Math.max(1,n));for(var k=0;k<n;k++){var y=p.y+26*U-(k+1)*h,wd=(112-(k%3)*10)*U;ctx.fillStyle=k%2?'#f4e3b0':'#d9bb6a';ctx.globalAlpha=.9;ctx.fillRect(p.x-wd/2,y,wd,Math.max(1.5*U,h-1.2*U));ctx.globalAlpha=1}
    });
    /* finial */
    ctx.fillStyle='#fff';ctx.shadowColor=GOLD;ctx.shadowBlur=16*U;ctx.beginPath();ctx.arc(g.cx,g.pivotY,10*U,0,6.283);ctx.fill();ctx.shadowBlur=0;
    ctx.restore();
    /* flying treaty cards */
    ctx.font=(12.5*U)+'px ui-monospace,Menlo,Consolas,monospace';ctx.textBaseline='middle';ctx.textAlign='center';
    for(var i=0;i<cards.length;i++){var c=cards[i];if(t<c.ts)continue;var p=(t-c.ts)/DUR;
      if(p>=1){if(!c.landed){c.landed=true;cnt[c.side]++;landedN++;omega+=(c.side?-1:1)*1.7;}continue}
      if(!c.w)c.w=ctx.measureText(c.nm).width+22*U;
      var tgt=g.pan[c.side],e=ease(p),sx=c.side?W+c.w:-c.w,sy=H*c.y0,x=sx+(tgt.x-sx)*e,y=sy+(tgt.y-6*U-sy)*e-Math.sin(Math.PI*p)*70*U,s=1-.5*e*e,a=Math.min(1,p*5);
      ctx.save();ctx.translate(x,y);ctx.rotate((c.side?1:-1)*(1-e)*.35);ctx.scale(s,s);ctx.globalAlpha=a;ctx.fillStyle='rgba(8,22,43,.92)';ctx.strokeStyle=GOLD;ctx.lineWidth=1.6*U;ctx.shadowColor=GOLD;ctx.shadowBlur=10*U;
      var w=c.w,h=24*U,r=6*U;ctx.beginPath();ctx.moveTo(-w/2+r,-h/2);ctx.lineTo(w/2-r,-h/2);ctx.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);ctx.lineTo(w/2,h/2-r);ctx.quadraticCurveTo(w/2,h/2,w/2-r,h/2);ctx.lineTo(-w/2+r,h/2);ctx.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);ctx.lineTo(-w/2,-h/2+r);ctx.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
      ctx.fillStyle='#f4ead0';ctx.fillText(c.nm,0,.5*U);ctx.restore()}
    /* balanced: glow ring on the finial */
    if(t>tL){var q=t-tL;ctx.globalAlpha=Math.max(0,1-q/1.2);ctx.strokeStyle=GOLD;ctx.lineWidth=2*U;ctx.shadowColor=GOLD;ctx.shadowBlur=14*U;ctx.beginPath();ctx.arc(g.cx,g.pivotY,12*U+q*150*U,0,6.283);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1}
    nEl.textContent=done?N:Math.min(N,landedN);
    if(t>=tL+.1&&!done){done=true;nEl.textContent=N;el.classList.add('done')}
    if(t>=tL+.12&&!shook1){shook1=true;el.classList.add('shake');setTimeout(function(){el.classList.remove('shake')},230)}
    if(t>=tL+.42&&!shook2){shook2=true;el.classList.add('shake');setTimeout(function(){el.classList.remove('shake')},230)}
    if(t>=tEnd){close();return}
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  function onKey(e){if(e.key==='Escape')close()}
  document.addEventListener('keydown',onKey);window.addEventListener('resize',size);
  el.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&b.classList.contains('li-snd')){e.stopPropagation();window.__lawMuted=!window.__lawMuted;b.textContent=window.__lawMuted?'\ud83d\udd07 Sound off':'\ud83d\udd0a Sound on';if(window.__lawMuted&&sound.ac){try{sound.ac.close()}catch(x){}sound.ac=null}return}close()});
  cur={stop:function(instant){closed=true;cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);window.removeEventListener('resize',size);document.body.style.overflow='';if(window.__lawMuted&&sound.ac){try{sound.ac.close()}catch(x){}sound.ac=null}if(instant)el.remove();else{el.classList.add('out');setTimeout(function(){el.remove()},400)}}};
}
function close(instant){if(cur){var c=cur;cur=null;c.stop(instant)}}

/* hook: play whenever someone enters Legal context from another page */
var _nav=window.navigate;
window.navigate=function(view,sub){
  var was=(typeof activeView!=='undefined')?activeView:null;
  var r=_nav.apply(this,arguments);
  if(view==='law'&&was!=='law')play();
  return r;
};
window.LawIntro={play:play,close:close};
})();
