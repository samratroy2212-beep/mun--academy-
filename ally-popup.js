/* MUN Academy · Alliance network pop-up. Plays when a bloc is clicked: member countries light up and link into a network. */
(function(){
'use strict';
var VW=960,VH=440,cache=null,cur=null;
var reduce=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};
function ease(x){x=Math.max(0,Math.min(1,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function easeOut(x){x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hexA(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function centroid(path){
  var best=null;path.split('M').forEach(function(sub){var nums=sub.match(/-?\d+\.?\d*/g);if(!nums||nums.length<6)return;var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(var i=0;i+1<nums.length;i+=2){var x=+nums[i],y=+nums[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    var a=(x1-x0)*(y1-y0);if(!best||a>best.a)best={a:a,x:(x0+x1)/2,y:(y0+y1)/2}});
  return best||{x:VW/2,y:VH/2};
}
function prepare(countries){
  if(cache&&cache.src===countries)return cache;
  cache={src:countries,items:countries.map(function(c){return{c:c,p:new Path2D(c.path),pt:centroid(c.path)}})};return cache;
}
var css='#allyPop{position:fixed;inset:0;z-index:500;background:radial-gradient(ellipse at 50% 40%,#0d2a4a 0,#06101d 65%,#030811 100%);opacity:0;transition:opacity .35s;overflow:hidden;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;cursor:pointer}'
+'#allyPop.in{opacity:1}#allyPop.out{opacity:0;pointer-events:none}#allyPop canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
+'#allyPop:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(#78caff10 1px,transparent 1px),linear-gradient(90deg,#78caff10 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse at center,#000 30%,transparent 80%)}'
+'#allyPop:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,#00000022 3px 4px)}'
+'.ap-top,.ap-bot{position:absolute;left:0;right:0;text-align:center;pointer-events:none;z-index:2;padding:0 16px}.ap-top{top:6vh}.ap-bot{bottom:7vh}'
+'.ap-kick{font-size:11px;letter-spacing:.34em;color:#8fb3d6}.ap-name{font-size:clamp(30px,6vw,58px);font-weight:800;letter-spacing:.08em;color:#fff;margin:8px 0 2px;text-shadow:0 0 26px var(--c)}.ap-full{font-size:clamp(11px,1.6vw,14px);color:#b9cce0;letter-spacing:.12em}'
+'.ap-count{font-size:12px;letter-spacing:.24em;color:#8fb3d6}.ap-count b{font-size:clamp(30px,5vw,46px);color:#fff;letter-spacing:.04em;margin-right:8px;text-shadow:0 0 18px var(--c);font-variant-numeric:tabular-nums}'
+'.ap-chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;opacity:0;transform:translateY(8px);transition:.5s}.ap-chips span{font-size:11.5px;letter-spacing:.08em;padding:7px 12px;border-radius:99px;border:1px solid var(--c);background:#06121fcc;color:#e4f0fb}.ap-chips b{color:var(--c)}'
+'#allyPop.active .ap-chips{opacity:1;transform:none}.ap-state{display:block;margin-top:10px;font-size:11px;letter-spacing:.24em;color:#8ee1bb;opacity:0;transition:.4s}#allyPop.active .ap-state{opacity:1}'
+'.ap-btns{position:absolute;top:18px;right:18px;display:flex;gap:8px;z-index:3}.ap-btns button{background:#78caff1a;color:#e4f0fb;border:1px solid #78caff66;border-radius:99px;padding:8px 14px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.ap-btns button:hover{background:#78caff;color:#03121f}'
+'.ap-hint{position:absolute;left:0;right:0;bottom:2.4vh;text-align:center;font-size:10px;letter-spacing:.2em;color:#58779a;z-index:2}';
function injectCss(){if(document.getElementById('allyCss'))return;var s=document.createElement('style');s.id='allyCss';s.textContent=css;document.head.appendChild(s)}

/* sound: scheduled link blips and a closing chime */
function sound(o,n,tEnd){
  if(window.__allyMuted)return;
  try{var A=window.AudioContext||window.webkitAudioContext,ac=sound.ac=sound.ac||new A();ac.resume();var t=ac.currentTime+.03;
    function tone(type,f0,f1,at,dur,vol){var os=ac.createOscillator(),g=ac.createGain();os.type=type;os.frequency.setValueAtTime(f0,t+at);os.frequency.exponentialRampToValueAtTime(f1,t+at+dur);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.02);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);os.connect(g);g.connect(ac.destination);os.start(t+at);os.stop(t+at+dur+.05)}
    tone('sawtooth',90,700,0,.9,.05);tone('sine',70,34,0,1.1,.28);
    var ticks=Math.min(26,Math.max(6,n));for(var i=0;i<ticks;i++){var at=.5+i/(ticks-1)*2.3;tone('square',420+i*34,520+i*38,at,.07,.022)}
    [[523,0],[659,.12],[784,.24],[1047,.4]].forEach(function(x){tone('sine',x[0],x[0],tEnd+.1+x[1],.55,.07)});
  }catch(e){}
}

function show(o){
  injectCss();close(true);
  if(reduce())return;
  var data=prepare(o.countries||[]),members=data.items.filter(function(it){return o.isMember(it.c)});
  var el=document.createElement('div');el.id='allyPop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',o.name+' alliance animation');el.style.setProperty('--c',o.color);
  el.innerHTML='<canvas></canvas><div class="ap-top"><div class="ap-kick">ALLIANCE NETWORK \u00b7 LINKING MEMBERS</div><div class="ap-name">'+esc(o.name)+'</div><div class="ap-full">'+esc(o.full)+'</div></div>'
   +'<div class="ap-bot"><div class="ap-count"><b id="apN">0</b>/ '+esc(o.count)+' MEMBERS LINKED<span class="ap-state">\u25cf ALLIANCE ACTIVE</span></div><div class="ap-chips"><span>Commitment: <b>'+esc(o.type||'')+'</b></span><span>Decisions: <b>'+esc(o.rule||'')+'</b></span></div></div>'
   +'<div class="ap-btns"><button type="button" class="ap-snd">'+(window.__allyMuted?'\ud83d\udd07 Sound off':'\ud83d\udd0a Sound on')+'</button><button type="button" class="ap-skip">Skip \u203a</button></div><div class="ap-hint">CLICK ANYWHERE OR PRESS ESC TO CLOSE</div>';
  document.body.appendChild(el);document.body.style.overflow='hidden';requestAnimationFrame(function(){el.classList.add('in')});
  var cv=el.querySelector('canvas'),ctx=cv.getContext('2d'),W=0,H=0,dpr=1,sc=1,ox=0,oy=0;
  function size(){var r=el.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);sc=Math.min(W*.96/VW,H*.62/VH);ox=(W-VW*sc)/2;oy=H*.52-VH*sc/2}
  size();
  /* network: hub = centre of members; members light up outward from it, each linking to the nearest already-linked member */
  var hx=0,hy=0;members.forEach(function(m){hx+=m.pt.x;hy+=m.pt.y});hx/=Math.max(1,members.length);hy/=Math.max(1,members.length);
  members.sort(function(a,b){return Math.hypot(a.pt.x-hx,a.pt.y-hy)-Math.hypot(b.pt.x-hx,b.pt.y-hy)});
  var n=members.length,T0=.5,SPAN=2.3;
  members.forEach(function(m,i){m.t=T0+(n>1?i/(n-1):0)*SPAN;m.par=null;if(i>0){var bd=1e9;for(var j=0;j<i;j++){var d=Math.hypot(m.pt.x-members[j].pt.x,m.pt.y-members[j].pt.y);if(d<bd){bd=d;m.par=members[j]}}}});
  var tLast=T0+SPAN,tEnd=tLast+1.6,start=performance.now(),raf=0,lastN=-1,active=false,closed=false;
  var nEl=el.querySelector('#apN');
  sound(o,n||8,tLast);
  function frame(now){
    if(closed)return;var t=(now-start)/1000;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);
    var base=easeOut(t/.6);ctx.lineWidth=.55/1;
    /* dim world */
    ctx.globalAlpha=base;ctx.fillStyle='#0c2742';ctx.strokeStyle='#1f4f7c';for(var i=0;i<data.items.length;i++){ctx.fill(data.items[i].p);ctx.stroke(data.items[i].p)}ctx.globalAlpha=1;
    /* member countries lighting up */
    for(var k=0;k<n;k++){var m=members[k],a=easeOut((t-m.t)/.55);if(a<=0)continue;
      ctx.globalAlpha=.62*a;ctx.fillStyle=o.color;ctx.fill(m.p);ctx.globalAlpha=a;ctx.strokeStyle='#ffffff';ctx.lineWidth=.9;ctx.stroke(m.p);ctx.globalAlpha=1}
    /* links as animated arcs */
    ctx.lineCap='round';
    for(var q=0;q<n;q++){var mm=members[q];if(!mm.par)continue;var p=easeOut((t-mm.t)/.6);if(p<=0)continue;
      var ax=mm.par.pt.x,ay=mm.par.pt.y,bx=mm.pt.x,by=mm.pt.y,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,cx=(ax+bx)/2-dy*.22,cy=(ay+by)/2+dx*.22-len*.12;
      ctx.beginPath();ctx.moveTo(ax,ay);var steps=18,lim=Math.max(1,Math.round(steps*p));for(var s2=1;s2<=lim;s2++){var u=s2/steps,x=(1-u)*(1-u)*ax+2*(1-u)*u*cx+u*u*bx,y=(1-u)*(1-u)*ay+2*(1-u)*u*cy+u*u*by;ctx.lineTo(x,y)}
      ctx.strokeStyle=hexA(o.color,.9);ctx.lineWidth=1.7;ctx.shadowColor=o.color;ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
      /* data packet running along a finished link */
      if(t>mm.t+.6){var f=((t*.55+q*.137)%1),x2=(1-f)*(1-f)*ax+2*(1-f)*f*cx+f*f*bx,y2=(1-f)*(1-f)*ay+2*(1-f)*f*cy+f*f*by;ctx.fillStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x2,y2,1.6,0,6.283);ctx.fill();ctx.shadowBlur=0}}
    /* nodes + activation rings */
    for(var r=0;r<n;r++){var nd=members[r],ta=t-nd.t;if(ta<0)continue;
      ctx.fillStyle='#fff';ctx.shadowColor=o.color;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(nd.pt.x,nd.pt.y,2.4,0,6.283);ctx.fill();ctx.shadowBlur=0;
      if(ta<.9){ctx.globalAlpha=1-ta/.9;ctx.strokeStyle=o.color;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(nd.pt.x,nd.pt.y,3+ta*26,0,6.283);ctx.stroke();ctx.globalAlpha=1}}
    /* finishing sweep across the network */
    if(t>tLast+.1&&t<tLast+1.2){var sw=(t-tLast-.1)/1.1,sx=sw*VW;var g=ctx.createLinearGradient(sx-90,0,sx+90,0);g.addColorStop(0,hexA(o.color,0));g.addColorStop(.5,hexA(o.color,.3));g.addColorStop(1,hexA(o.color,0));ctx.fillStyle=g;ctx.fillRect(sx-90,0,180,VH)}
    /* counter + state */
    var linked=0;for(var z=0;z<n;z++)if(t>=members[z].t)linked++;
    var shown=n?Math.min(o.count,Math.round(o.count*(linked/n))):o.count;if(t>=tLast+.2)shown=o.count;
    if(shown!==lastN){lastN=shown;nEl.textContent=shown}
    if(!active&&t>=tLast+.5){active=true;el.classList.add('active')}
    if(t>=tEnd){close();return}
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  function onKey(e){if(e.key==='Escape')close()}
  document.addEventListener('keydown',onKey);window.addEventListener('resize',size);
  el.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b&&b.classList.contains('ap-snd')){e.stopPropagation();window.__allyMuted=!window.__allyMuted;b.textContent=window.__allyMuted?'\ud83d\udd07 Sound off':'\ud83d\udd0a Sound on';if(window.__allyMuted&&sound.ac){try{sound.ac.close();sound.ac=null}catch(x){}}return}close()});
  cur={el:el,stop:function(instant){closed=true;cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);window.removeEventListener('resize',size);document.body.style.overflow='';if(sound.ac&&window.__allyMuted){}
    if(instant){el.remove()}else{el.classList.add('out');setTimeout(function(){el.remove()},420)}}};
}
function close(instant){if(cur){var c=cur;cur=null;c.stop(instant)}}
window.AllyPop={show:show,close:close};
})();
