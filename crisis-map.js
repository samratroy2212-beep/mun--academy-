/* MUN Academy · Global Crisis Grid: interactive digital world map.
   Borders load from world-110m.json (optional local copy) or the public world-atlas dataset on jsDelivr.
   If neither can load, the grid still works in "crisis node" mode using the coordinates in crisis-data.js. */
(function(){
'use strict';
var K=1000/360,LAT_TOP=84,LAT_BOT=-58,Y0=(90-LAT_TOP)*K,WH=(LAT_TOP-LAT_BOT)*K,ASP=.5;
function pad(){return Math.max(0,(1000*ASP-WH)/2)}
var SEVC={1:'#38bdf8',2:'#fbbf24',3:'#fb923c',4:'#ff4d5e'};
var SEVN=window.CRISIS_SEV||{1:'WATCH',2:'ELEVATED',3:'HIGH',4:'CRITICAL'};
var DYADS=[[804,643],[376,364],[376,275],[376,422],[887,682],[356,586],[156,158],[608,156],[764,116],[51,31],[180,646],[408,410],[231,232],[840,364],[840,862],[840,192],[729,231],[112,428],[586,4],[156,392],[504,12],[364,414],[729,148],[862,328]];
var TOPO_URLS=['world-110m.json','https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json'];
var px=function(lon){return(lon+180)*K},py=function(lat){return(90-lat)*K};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};
var reduce=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};

/* ---------- data ---------- */
var DATA=new Map();
(window.CRISIS_RAW||'').trim().split('\n').forEach(function(line){
  var p=line.split('|');if(p.length<6)return;
  var id=+p[0],items=p.slice(5).join('|').split('~').map(function(x){var q=x.split('^');return{t:q[0],s:q[1]||'',a:q[2]||'',o:q[3]||''}});
  var ex=DATA.get(id);
  if(ex){ex.sev=Math.max(ex.sev,+p[4]);items.forEach(function(it){if(!ex.items.some(function(o){return o.t===it.t}))ex.items.push(it)})}
  else DATA.set(id,{id:id,name:p[1],lat:+p[2],lon:+p[3],sev:+p[4],items:items});
});

/* ---------- topology ---------- */
function loadTopo(){
  if(window.__cmTopo)return Promise.resolve(window.__cmTopo);
  var i=0;
  function next(){
    if(i>=TOPO_URLS.length)return Promise.resolve(null);
    var u=TOPO_URLS[i++],ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},9000);
    return fetch(u,ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(to);if(!r.ok)throw 0;return r.json()}).then(function(j){if(j&&j.arcs&&j.objects){window.__cmTopo=j;return j}throw 0}).catch(function(){clearTimeout(to);return next()});
  }
  return next();
}
function unwrap(pts){var out=[],off=0;for(var i=0;i<pts.length;i++){var lon=pts[i][0];if(i>0){var dd=lon+off-out[i-1][0];if(dd>180)off-=360;else if(dd<-180)off+=360}out.push([lon+off,pts[i][1]])}return out}
function rp(pts,shift){return'M'+pts.map(function(p){return px(p[0]+shift).toFixed(1)+' '+py(p[1]).toFixed(1)}).join('L')+'Z'}
function build(topo){
  var t=topo.transform;
  var arcs=topo.arcs.map(function(a){var x=0,y=0;return a.map(function(p){x+=p[0];y+=p[1];return t?[x*t.scale[0]+t.translate[0],y*t.scale[1]+t.translate[1]]:[x,y]})});
  function ring(idx){var out=[];idx.forEach(function(i,n){var a=i<0?arcs[~i].slice().reverse():arcs[i];for(var k=n?1:0;k<a.length;k++)out.push(a[k])});return out}
  var obj=topo.objects.countries||topo.objects[Object.keys(topo.objects)[0]],feats=[];
  obj.geometries.forEach(function(g){
    var polys=g.type==='Polygon'?[g.arcs]:g.type==='MultiPolygon'?g.arcs:[];if(!polys.length)return;
    var name=(g.properties&&g.properties.name)||'',id=g.id!=null&&g.id!==''?+g.id:null;
    if(id===10||name==='Antarctica')return;
    var d='',best=null;
    polys.forEach(function(poly){poly.forEach(function(r,ri){
      var pts=unwrap(ring(r));
      /* draw the ring, plus a copy shifted by one world width when it crosses the date line (Russia, Fiji...) */
      var hi=false,lo=false;pts.forEach(function(p){if(p[0]>180)hi=true;if(p[0]<-180)lo=true});
      d+=rp(pts,0);if(hi)d+=rp(pts,-360);if(lo)d+=rp(pts,360);
      if(ri===0){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});var area=(x1-x0)*(y1-y0);if(!best||area>best.area)best={area:area,x0:x0,x1:x1,y0:y0,y1:y1}}
    })});
    feats.push({key:id!=null?'i'+id:'n'+name,id:id,name:name,d:d,bb:best});
  });
  return feats;
}

/* ---------- sound (synthesised, no audio files) ---------- */
var AC=null;
function sfx(){
  var A=window.AudioContext||window.webkitAudioContext;if(!A||window.__cmMuted)return null;
  try{AC=AC||new A();if(AC.state==='suspended')AC.resume()}catch(e){return null}
  return AC;
}
function env(g,t,vol,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
function tone(ac,type,f0,f1,t,dur,vol){var o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,vol,dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.05)}
function introSound(ac){
  var t=ac.currentTime+.05;
  tone(ac,'sine',95,26,t,1.7,.9); /* deep boom as the title slams in */
  var o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(900,t+1.1);
  f.type='lowpass';f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5000,t+1.1);
  env(g,t,.16,1.3);o.connect(f);f.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+1.4); /* rising digital sweep */
  var len=Math.floor(ac.sampleRate*.45),buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
  var n=ac.createBufferSource(),hp=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=buf;hp.type='highpass';hp.frequency.value=900;ng.gain.value=.3;n.connect(hp);hp.connect(ng);ng.connect(ac.destination);n.start(t); /* impact crackle */
  tone(ac,'sine',660,660,t+1.1,.5,.14);tone(ac,'sine',990,990,t+1.2,.6,.12); /* lock-on pings */
}
function blip(ac){tone(ac,'square',1100,1700,ac.currentTime,.07,.045)}
function chime(ac){var t=ac.currentTime;tone(ac,'sine',784,784,t,.5,.2);tone(ac,'sine',1175,1175,t+.12,.7,.2);tone(ac,'sine',1568,1568,t+.24,1,.15)}


/* ---------- live news: automatic, no redeploy needed ---------- */
/* Provider 1: ReliefWeb (UN OCHA) when an approved appname is set in news-config.js.
   Provider 2: GDELT DOC API (free, no key) as the default. Both refresh automatically while a panel is open. */
var NEWS_CACHE={},NEWS_TTL=5*60*1000,WIRE_TTL=10*60*1000,newsTimer=null,wireTimer=null;
function newsOn(){return !!(window.NEWS_CONFIG&&NEWS_CONFIG.appname)}
function newsAny(){return newsOn()||!(window.NEWS_CONFIG&&NEWS_CONFIG.gdelt===false)}
function ymd(s){s=String(s||'');return/^\d{8}T/.test(s)?s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6,8):s.slice(0,10)}
function ctlFetch(u,ms){var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},ms||9000);return fetch(u,ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(to);if(!r.ok)throw 0;return r.json()},function(e){clearTimeout(to);throw e})}
function reliefNews(iso){
  var n=(NEWS_CONFIG.limit||5),q='appname='+encodeURIComponent(NEWS_CONFIG.appname)+'&filter[field]=country.iso3&filter[value]='+iso+'&sort[]=date.created:desc&limit='+n+'&fields[include][]=title&fields[include][]=url&fields[include][]=date.created&fields[include][]=source.name';
  return ctlFetch('https://api.reliefweb.int/v2/reports?'+q).then(function(j){
    return((j&&j.data)||[]).map(function(x){var f=x.fields||{},src=(f.source&&f.source[0]&&f.source[0].name)||'';return{t:f.title||'',u:f.url||('https://reliefweb.int/node/'+x.id),s:src,d:f.date&&f.date.created?String(f.date.created).slice(0,10):''}}).filter(function(x){return x.t});
  });
}
var GD_NAME={268:'Georgia Tbilisi',324:'Guinea Conakry',562:'Niger Niamey',148:'Chad Ndjamena',400:'Jordan Amman',792:'Turkey',180:'"DR Congo" OR "Democratic Republic of Congo"',840:'"United States" military OR sanctions OR blockade',826:'"United Kingdom" Falklands OR Gibraltar',643:'Russia Kremlin',275:'Palestinian OR Gaza OR "West Bank"',376:'Israel',158:'Taiwan',51:'Armenia',31:'Azerbaijan',70:'Bosnia',140:'"Central African Republic"',728:'"South Sudan"',732:'"Western Sahara"',410:'"South Korea"',408:'"North Korea"',598:'"Papua New Guinea"',144:'"Sri Lanka"'};
function gdeltQuery(num,name){var term=GD_NAME[num]||('"'+name+'"');return term+' (crisis OR conflict OR war OR ceasefire OR talks OR sanctions OR humanitarian) sourcelang:english'}
function gdeltFetch(query,max,span){
  var u='https://api.gdeltproject.org/api/v2/doc/doc?query='+encodeURIComponent(query)+'&mode=artlist&format=json&sort=datedesc&maxrecords='+(max||8)+'&timespan='+(span||'7d');
  return ctlFetch(u,12000).then(function(j){var seen={};return((j&&j.articles)||[]).map(function(a){return{t:(a.title||'').replace(/\s+/g,' ').trim(),u:a.url||'',s:a.domain||'',d:ymd(a.seendate)}}).filter(function(x){var k=x.t.toLowerCase().slice(0,60);if(!x.t||!x.u||seen[k])return false;seen[k]=1;return true}).slice(0,NEWS_CONFIG&&NEWS_CONFIG.limit||5)});
}
function fetchNews(num,name){
  var key='n'+num,c=NEWS_CACHE[key];if(c&&Date.now()-c.t<NEWS_TTL)return c.p;
  var iso=window.NUM2ISO3&&NUM2ISO3[num],p=(newsOn()&&iso?reliefNews(iso):Promise.reject(0)).then(function(l){return l&&l.length?{list:l,src:'ReliefWeb (UN OCHA)'}:Promise.reject(0)}).catch(function(){return gdeltFetch(gdeltQuery(num,name),8,'14d').then(function(l){return{list:l,src:'GDELT news index'}})}).catch(function(){delete NEWS_CACHE[key];return null});
  NEWS_CACHE[key]={t:Date.now(),p:p};return p;
}
function newsLinks(name,iso){
  var q=encodeURIComponent(name);
  return'<div class="cmn-links"><a href="https://news.google.com/search?q='+q+'%20crisis" target="_blank" rel="noopener noreferrer">Google News</a><a href="https://news.un.org/en/search/'+q+'" target="_blank" rel="noopener noreferrer">UN News</a>'+(iso?'<a href="https://reliefweb.int/country/'+iso.toLowerCase()+'" target="_blank" rel="noopener noreferrer">ReliefWeb</a>':'')+'<a href="https://www.crisisgroup.org/crisiswatch" target="_blank" rel="noopener noreferrer">CrisisWatch</a></div>';
}
function newsHTML(r,name,iso){
  if(r===null)return'<div class="cmn-note">Live headlines could not be loaded just now (you may be offline or the news service is busy). Open them directly:</div>'+newsLinks(name,iso);
  if(!r.list.length)return'<div class="cmn-note">No recent headlines found.</div>'+newsLinks(name,iso);
  return r.list.map(function(x){return'<a class="cmn-item" href="'+esc(x.u)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+(x.s&&x.d?' · ':'')+esc(x.d)+'</span></a>'}).join('')+'<div class="cmn-note">Auto-refreshes every 5 minutes. Source: '+esc(r.src)+'. Headlines link to the original reports; check them before you cite.</div>'+newsLinks(name,iso);
}
function loadNews(key,box,name){
  var num=key.charAt(0)==='i'?+key.slice(1):null;if(num==null||!box)return;
  var iso=window.NUM2ISO3&&NUM2ISO3[num];clearInterval(newsTimer);
  function go(){fetchNews(num,name).then(function(r){if(!document.body.contains(box)){clearInterval(newsTimer);return}box.innerHTML=newsHTML(r,name,iso)})}
  go();newsTimer=setInterval(go,NEWS_TTL);
}
function wireHTML(r){
  if(r===null)return'<div class="cmn-note">World wire unavailable right now.</div>'+newsLinks('world','');
  return r.list.slice(0,6).map(function(x){return'<a class="cmn-item" href="'+esc(x.u)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+(x.s&&x.d?' · ':'')+esc(x.d)+'</span></a>'}).join('')+'<div class="cmn-note">Auto-refreshes every 10 minutes. Source: GDELT news index.</div>';
}
function loadWire(box){
  if(!box)return;clearInterval(wireTimer);
  function go(){var c=NEWS_CACHE.wire;if(!(c&&Date.now()-c.t<WIRE_TTL)){var p=gdeltFetch('(war OR ceasefire OR "Security Council" OR sanctions OR humanitarian OR coup) sourcelang:english',12,'1d').then(function(l){return{list:l,src:'GDELT'}}).catch(function(){delete NEWS_CACHE.wire;return null});NEWS_CACHE.wire={t:Date.now(),p:p}}
    NEWS_CACHE.wire.p.then(function(r){if(!document.body.contains(box)){clearInterval(wireTimer);return}box.innerHTML=wireHTML(r)})}
  go();wireTimer=setInterval(go,WIRE_TTL);
}
function freshness(){
  var iso=window.CRISIS_ASOF||'',d=Date.parse(iso);if(!d)return'';
  var days=Math.floor((Date.now()-d)/864e5),txt=window.CRISIS_ASOF_TEXT||iso;
  return'<div class="cmp-fresh'+(days>45?' old':'')+'"><b>Files reviewed '+esc(txt)+'</b>'+(days>45?' · '+days+' days ago. Treat the written summaries as background and rely on the live wire and sources below for anything recent.':' · '+(days<=0?'today':days+' day'+(days===1?'':'s')+' ago')+'. Live headlines below update automatically.')+'</div>';
}

/* ---------- intro ---------- */
function runIntro(){
  return new Promise(function(done){
    if(reduce()||document.getElementById('cmIntro')){done();return}
    var o=document.createElement('div');o.id='cmIntro';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Loading global crisis grid');
    o.innerHTML='<div class="ci2-grid"></div><div class="ci2-sweep"></div><div class="ci2-rings"><i></i><i></i><i></i></div><div class="ci2-core"><div class="ci2-kick">MUN ACADEMY · CRISIS INTELLIGENCE</div><h2 id="ci2T">GLOBAL CRISIS GRID</h2><ul class="ci2-log" id="ci2L"></ul><div class="ci2-bar"><b id="ci2B"></b></div><div class="ci2-pct"><span id="ci2S">BOOTING</span><span id="ci2P">0%</span></div></div><button class="ci2-snd" type="button" aria-label="Toggle sound">'+(window.__cmMuted?'🔇':'🔊')+'</button><button class="ci2-skip" type="button">Skip ›</button>';
    document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
    var lines=['> establishing secure link to UN data feeds…','> loading national boundaries…','> mapping active crises and fault lines…','> calibrating threat levels… OK'],L=document.getElementById('ci2L'),B=document.getElementById('ci2B'),P=document.getElementById('ci2P'),S=document.getElementById('ci2S'),T=document.getElementById('ci2T');
    var pct=0,li=0,finished=false,iv,timers=[];
    function finish(){if(finished)return;finished=true;clearInterval(iv);timers.forEach(clearTimeout);document.removeEventListener('keydown',key);o.classList.add('out');setTimeout(function(){o.remove();done()},420)}
    function key(e){if(e.key==='Escape')finish()}
    document.addEventListener('keydown',key);o.querySelector('.ci2-skip').onclick=finish;
    var ac=sfx();if(ac)introSound(ac);
    o.querySelector('.ci2-snd').onclick=function(){window.__cmMuted=!window.__cmMuted;this.textContent=window.__cmMuted?'🔇':'🔊';if(!window.__cmMuted){var a=sfx();if(a)blip(a)}};
    iv=setInterval(function(){
      pct=Math.min(100,pct+0.9+Math.random()*0.8);B.style.width=pct+'%';P.textContent=Math.floor(pct)+'%';
      var want=Math.min(lines.length,Math.floor(pct/25)+1);
      while(li<want){var e=document.createElement('li');e.textContent=lines[li++];L.appendChild(e);var a=sfx();if(a&&li>1)blip(a)}
      if(pct>=100){clearInterval(iv);var a2=sfx();if(a2)chime(a2);S.textContent='ACCESS GRANTED';T.textContent='ACCESS GRANTED';timers.push(setTimeout(finish,550))}
    },40);
  });
}

/* ---------- map ---------- */
var token=0;
function open(forceIntro){
  var host=document.getElementById('crisisContent');if(!host)return;
  var my=++token;
  host.innerHTML='<div class="cm" id="cm"><div class="cm-hud"><div class="cm-title"><b>GLOBAL CRISIS GRID</b><small class="cm-live"><i></i>LIVE TRAINING DATASET · <span id="cmN"></span> COUNTRY FILES</small></div><input class="cm-search" id="cmQ" type="search" placeholder="Search a country…" aria-label="Search a country" autocomplete="off"><div class="cm-chips" id="cmChips"><button class="cm-chip on" data-f="0">ALL</button><button class="cm-chip" data-f="4">CRITICAL</button><button class="cm-chip" data-f="3">HIGH</button><button class="cm-chip" data-f="2">ELEVATED</button><button class="cm-chip" data-f="1">WATCH</button></div><button class="cm-btn" id="cmIntroBtn" type="button" title="Replay intro">▶ INTRO</button><button class="cm-btn" id="cmFull" type="button" title="Fullscreen">⛶ FULL</button></div>'
  +'<div class="cm-body"><div class="cm-stage" id="cmStage"><svg id="cmSvg" role="application" aria-label="Interactive world map of international crises. Drag to pan, scroll to zoom, click a country." preserveAspectRatio="xMidYMid meet"></svg><div class="cm-scan"></div><i class="cm-corner a"></i><i class="cm-corner b"></i><i class="cm-corner c2"></i><i class="cm-corner d"></i>'
  +'<div class="cm-ctl"><button class="cm-btn" id="cmZi" aria-label="Zoom in">+</button><button class="cm-btn" id="cmZo" aria-label="Zoom out">−</button><button class="cm-btn" id="cmZr" aria-label="Reset view">⌂</button></div>'
  +'<div class="cm-legend"><span><i style="background:#38bdf8"></i>WATCH</span><span><i style="background:#fbbf24"></i>ELEVATED</span><span><i style="background:#fb923c"></i>HIGH</span><span><i style="background:#ff4d5e"></i>CRITICAL</span><span>DRAG · SCROLL · CLICK</span></div><div class="cm-coords" id="cmCo">LAT --.- · LON ---.-</div><div class="cm-tip" id="cmTip"></div><div class="cm-status" id="cmSt">LOADING BORDER DATA…</div></div>'
  +'<aside class="cm-panel"><div class="cm-pin" id="cmPanel" aria-live="polite"></div></aside></div><div class="cm-foot"><div class="cm-track" id="cmTrack"></div></div></div>';
  var cm=document.getElementById('cm');document.getElementById('cmN').textContent=DATA.size;

  var playIntro=forceIntro||!window.__cmIntroPlayed;window.__cmIntroPlayed=true;
  var introP=playIntro?runIntro():Promise.resolve();
  loadTopo().then(function(topo){
    if(my!==token||!document.body.contains(cm))return;
    var feats=null;try{feats=topo?build(topo):null}catch(e){feats=null}
    init(cm,feats);
    introP.then(function(){if(my!==token)return;cm.classList.add('cm-on')});
  });
  document.getElementById('cmIntroBtn').onclick=function(){runIntro()};
}

function init(cm,feats){
  var $=function(id){return document.getElementById(id)};
  var svg=$('cmSvg'),stage=$('cmStage'),tip=$('cmTip'),panel=$('cmPanel'),st=$('cmSt');
  var featBy=new Map();(feats||[]).forEach(function(f){featBy.set(f.key,f)});
  var view={x:0,y:Y0-pad(),w:1000},raf=0,filter=0,query='',sel=null,moved=false,drag=null;

  /* svg markup */
  var s='<defs><filter id="cmGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="cmDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#38bdf8" opacity=".3"/></pattern></defs>';
  s+='<g class="cm-grat">';
  for(var lo=-180;lo<=180;lo+=30)s+='<line x1="'+px(lo)+'" y1="'+Y0+'" x2="'+px(lo)+'" y2="'+(Y0+WH)+'"/>';
  for(var la=-50;la<=80;la+=10)s+='<line class="'+(la===0?'eq':'')+'" x1="0" y1="'+py(la)+'" x2="1000" y2="'+py(la)+'"/>';
  s+='</g>';
  if(feats){s+='<g id="cmLand">';feats.forEach(function(f,i){var d=f.id!=null?DATA.get(f.id):null;s+='<path class="c s'+(d?d.sev:0)+'" data-k="'+f.key+'" style="--d:'+((i%60)*0.012).toFixed(2)+'s" d="'+f.d+'" fill-rule="evenodd" aria-label="'+esc(d?d.name:f.name)+'"></path>'});s+='</g>'}
  s+='<g id="cmArcs">';
  DYADS.forEach(function(p){var a=DATA.get(p[0]),b=DATA.get(p[1]);if(!a||!b)return;var ax=px(a.lon),ay=py(a.lat),bx=px(b.lon),by=py(b.lat),mx=(ax+bx)/2,my=(ay+by)/2-Math.hypot(bx-ax,by-ay)*.3;s+='<path class="cm-arc" data-a="'+p[0]+'" data-b="'+p[1]+'" d="M'+ax.toFixed(1)+' '+ay.toFixed(1)+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+bx.toFixed(1)+' '+by.toFixed(1)+'"/>'});
  s+='</g><g id="cmMk">';
  DATA.forEach(function(d){if(feats&&d.sev<2)return;s+='<g class="mk s'+d.sev+'" data-k="i'+d.id+'"><circle class="pulse" cx="'+px(d.lon).toFixed(1)+'" cy="'+py(d.lat).toFixed(1)+'" r="3" stroke="'+SEVC[d.sev]+'"/><circle class="core" cx="'+px(d.lon).toFixed(1)+'" cy="'+py(d.lat).toFixed(1)+'" r="3" fill="'+SEVC[d.sev]+'"/>'+(feats?'':'<text x="'+(px(d.lon)+5).toFixed(1)+'" y="'+(py(d.lat)+2).toFixed(1)+'" font-size="7">'+esc(d.name)+'</text>')+'</g>'});
  s+='</g>';
  svg.innerHTML=s;

  function updMk(){var sc=view.w/1000;svg.querySelectorAll('.mk').forEach(function(g){var sv=+g.className.baseVal.slice(-1),r=(2.2+sv*.9)*Math.max(sc,.12)*1.05;g.querySelectorAll('circle').forEach(function(c){c.setAttribute('r',r.toFixed(2))});var t=g.querySelector('text');if(t){t.setAttribute('font-size',(7*Math.max(sc,.2)).toFixed(2));t.setAttribute('stroke-width',(2*Math.max(sc,.2)).toFixed(2))}})}
  function setView(v){view=v;svg.setAttribute('viewBox',v.x.toFixed(2)+' '+v.y.toFixed(2)+' '+v.w.toFixed(2)+' '+(v.w*ASP).toFixed(2));updMk()}
  function clamp(v){v.w=Math.max(60,Math.min(1000,v.w));var h=v.w*ASP;v.x=Math.max(0,Math.min(1000-v.w,v.x));var p=pad();v.y=Math.max(Y0-p,Math.min(Y0+WH+p-h,v.y));return v}
  function fly(t,ms){cancelAnimationFrame(raf);t=clamp(t);if(reduce()||!ms){setView(t);return}var a={x:view.x,y:view.y,w:view.w},t0=performance.now(),ease=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};(function step(now){var k=Math.min(1,(now-t0)/ms),e=ease(k);setView({x:a.x+(t.x-a.x)*e,y:a.y+(t.y-a.y)*e,w:a.w+(t.w-a.w)*e});if(k<1)raf=requestAnimationFrame(step)})(t0)}
  function zoomBy(f){var cx=view.x+view.w/2,cy=view.y+view.w*ASP/2,nw=Math.max(60,Math.min(1000,view.w*f));fly({x:cx-nw/2,y:cy-nw*ASP/2,w:nw},300)}
  function syncAsp(){var r=stage.getBoundingClientRect();if(r.width>0&&r.height>0){ASP=r.height/r.width;setView(clamp({x:view.x,y:view.y,w:view.w}))}}
  if(window.ResizeObserver)new ResizeObserver(syncAsp).observe(stage);
  syncAsp();setView(clamp(view));

  /* tooltip + coords */
  function tipFor(k,e){
    var d=k.charAt(0)==='i'?DATA.get(+k.slice(1)):null,f=featBy.get(k),name=d?d.name:(f?f.name:'');if(!name){tip.classList.remove('show');return}
    tip.innerHTML='<b>'+esc(name)+'</b>'+(d?'<span class="sevtag s'+d.sev+'">'+SEVN[d.sev]+'</span><small>'+esc(d.items[0].t)+(d.items.length>1?' +'+(d.items.length-1)+' more':'')+'</small>':'<span class="sevtag s0">NO ACTIVE FILE</span><small>Click for research links</small>');
    var r=stage.getBoundingClientRect(),x=e.clientX-r.left+14,y=e.clientY-r.top+14;tip.style.left=Math.min(x,r.width-250)+'px';tip.style.top=Math.min(y,r.height-90)+'px';tip.classList.add('show');
  }
  svg.addEventListener('pointermove',function(e){
    var r=svg.getBoundingClientRect(),vx=view.x+(e.clientX-r.left)/r.width*view.w,vy=view.y+(e.clientY-r.top)/r.height*view.w*ASP;
    $('cmCo').textContent='LAT '+(90-vy/K).toFixed(1)+' · LON '+(vx/K-180).toFixed(1);
    if(drag){var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dx)+Math.abs(dy)>5){moved=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}tip.classList.remove('show')}
      if(moved){cancelAnimationFrame(raf);var sc=view.w/r.width;setView(clamp({x:drag.vx-dx*sc,y:drag.vy-dy*sc,w:view.w}));return}}
    var el=e.target.closest&&e.target.closest('[data-k]');if(el)tipFor(el.getAttribute('data-k'),e);else tip.classList.remove('show');
  });
  svg.addEventListener('pointerleave',function(){tip.classList.remove('show')});
  svg.addEventListener('pointerdown',function(e){moved=false;drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y}});
  window.addEventListener('pointerup',function(){drag=null});
  svg.addEventListener('wheel',function(e){e.preventDefault();var r=svg.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width,my=(e.clientY-r.top)/r.height,nw=Math.max(60,Math.min(1000,view.w*Math.exp(e.deltaY*.0016)));cancelAnimationFrame(raf);setView(clamp({x:view.x+(view.w-nw)*mx,y:view.y+(view.w-nw)*ASP*my,w:nw}))},{passive:false});
  svg.addEventListener('click',function(e){if(moved){moved=false;return}var el=e.target.closest&&e.target.closest('[data-k]');if(el)select(el.getAttribute('data-k'))});
  $('cmZi').onclick=function(){zoomBy(.6)};$('cmZo').onclick=function(){zoomBy(1/.6)};$('cmZr').onclick=function(){deselect()};

  /* panel */
  function ovHTML(it,open){
    if(!it.o)return'';
    return'<details class="cmp-ov"'+(open?' open':'')+'><summary>DETAILED OVERVIEW</summary>'+it.o.split('\u00b6').map(function(p){return'<p>'+esc(p).replace(/^(Background|Now[^:]{0,30}|Positions|Why it matters|MUN angle):/,'<b>$1</b>')+'</p>'}).join('')+'</details>'
  }
  function sevTag(n){return'<span class="sevtag s'+n+'">'+(n?SEVN[n]:'NO ACTIVE FILE')+'</span>'}
  function feedList(){
    var arr=[];DATA.forEach(function(d){arr.push(d)});arr.sort(function(a,b){return b.sev-a.sev||a.name.localeCompare(b.name)});
    var q=query.toLowerCase(),out=arr.filter(function(d){return(!filter||d.sev===filter)&&(!q||d.name.toLowerCase().indexOf(q)>-1||d.items.some(function(i){return(i.t+' '+i.s+' '+(i.o||'')).toLowerCase().indexOf(q)>-1}))});
    return out.map(function(d){return'<button class="feed s'+d.sev+'" data-k="i'+d.id+'"><i></i><b>'+esc(d.name)+'</b><em>'+SEVN[d.sev]+'</em><span>'+esc(d.items[0].t)+'</span></button>'}).join('')||'<div class="cmp-tip">No country file matches. Try another name, or pick a different filter.</div>';
  }
  function home(){
    var c={1:0,2:0,3:0,4:0};DATA.forEach(function(d){c[d.sev]++});
    panel.innerHTML='<div><h4>GLOBAL OVERVIEW</h4><div class="cm-stats"><button class="cm-stat" data-f="4"><b style="color:#ff4d5e">'+c[4]+'</b><span>CRITICAL</span></button><button class="cm-stat" data-f="3"><b style="color:#fb923c">'+c[3]+'</b><span>HIGH</span></button><button class="cm-stat" data-f="2"><b style="color:#fbbf24">'+c[2]+'</b><span>ELEVATED</span></button><button class="cm-stat" data-f="1"><b style="color:#38bdf8">'+c[1]+'</b><span>WATCH</span></button></div></div><div class="cmp-tip"><strong>How to use it.</strong> Click any country to zoom in and open its crisis file. Dashed lines link countries that are parties to the same dispute. Every file ends with the UN or legal hook a delegate should cite.</div>'+freshness()+(newsAny()?'<div class="cmp-news"><h4>WORLD WIRE · LIVE</h4><div id="cmWire"><div class="cmn-note">Loading latest headlines…</div></div></div>':'')+'<div><h4>HOTSPOT FEED</h4><div class="cm-feed" id="cmFeed">'+feedList()+'</div></div>';if(newsAny())loadWire($('cmWire'));else clearInterval(wireTimer);
  }
  function refreshFeed(){var f=$('cmFeed');if(f)f.innerHTML=feedList()}
  function select(k){
    sel=k;svg.querySelectorAll('.c.sel').forEach(function(p){p.classList.remove('sel')});
    var p=svg.querySelector('.c[data-k="'+k+'"]');if(p){p.classList.add('sel');p.parentNode.appendChild(p)}
    var d=k.charAt(0)==='i'?DATA.get(+k.slice(1)):null,f=featBy.get(k),name=d?d.name:(f?f.name:k.slice(1));
    svg.querySelectorAll('.cm-arc').forEach(function(a){a.classList.toggle('on',!!d&&(+a.dataset.a===d.id||+a.dataset.b===d.id))});
    var h='<div class="cmp-head"><button class="cm-btn" data-act="back">‹ WORLD VIEW</button><h3>'+esc(name)+'</h3>'+sevTag(d?d.sev:0)+'</div>';
    if(d){d.items.forEach(function(it,i){h+='<div class="cmp-card s'+d.sev+'" style="animation-delay:'+(i*.08)+'s"><b>'+esc(it.t)+'</b><p>'+esc(it.s)+'</p>'+(it.a?'<div class="un"><em>UN / LEGAL ANGLE</em>'+esc(it.a)+'</div>':'')+ovHTML(it,i===0)+'</div>'});
      h+='<div class="cmp-tip"><strong>Delegate drill (20 seconds):</strong> state '+esc(name)+'\'s position on “'+esc(d.items[0].t)+'”, cite one document or article, then close on a peaceful path (Article 33).</div>'}
    else h+='<div class="cmp-tip"><strong>No dedicated crisis file yet.</strong> This country is on the map but has no major standing crisis in the Academy dataset. For live updates check the UN Security Council programme of work, UN News, OCHA and ReliefWeb, then research its foreign policy before you represent it.</div>';
    var hasNews=newsAny()&&k.charAt(0)==='i';
    if(hasNews)h+='<div class="cmp-news"><h4>LATEST NEWS · LIVE</h4><div id="cmNews"><div class="cmn-note">Loading latest reports…</div></div></div>';
    h+='<div class="cm-actions"><button class="cm-btn go" data-act="practice" data-n="'+esc(name)+'">PRACTISE '+esc(name.toUpperCase())+' IN CRISIS ROOM →</button></div>';
    panel.innerHTML=h;panel.scrollTop=0;if(hasNews)loadNews(k,$('cmNews'),name);else clearInterval(newsTimer);
    var t;if(f&&f.bb){var b=f.bb,x0=px(b.x0),x1=px(b.x1),y0=py(b.y1),y1=py(b.y0),w=Math.max((x1-x0)*2.6,(y1-y0)*2.6/ASP,110);t={x:(x0+x1)/2-w/2,y:(y0+y1)/2-w*ASP/2,w:w}}
    else if(d){var w2=200;t={x:px(d.lon)-w2/2,y:py(d.lat)-w2*ASP/2,w:w2}}
    if(t)fly(t,750);
  }
  function deselect(){clearInterval(newsTimer);sel=null;svg.querySelectorAll('.c.sel').forEach(function(p){p.classList.remove('sel')});svg.querySelectorAll('.cm-arc.on').forEach(function(a){a.classList.remove('on')});home();fly({x:0,y:Y0-pad(),w:1000},650)}
  function applyFilter(){
    svg.querySelectorAll('.c').forEach(function(p){var m=/ s(\d)/.exec(' '+p.getAttribute('class'));p.classList.toggle('dim',!!filter&&+m[1]!==filter)});
    svg.querySelectorAll('.mk').forEach(function(g){g.style.opacity=(!filter||g.classList.contains('s'+filter))?1:.15});
    cm.querySelectorAll('.cm-chip').forEach(function(c){c.classList.toggle('on',+c.dataset.f===filter)});refreshFeed();
  }
  panel.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('feed'))return select(b.dataset.k);
    if(b.classList.contains('cm-stat')){filter=+b.dataset.f;return applyFilter()}
    if(b.dataset.act==='back')return deselect();
    if(b.dataset.act==='practice'){var n=b.dataset.n;if(typeof CR!=='undefined')CR.country=n;showCrisis('room');setTimeout(function(){var i=document.getElementById('crCountry');if(i)i.value=n},60)}
  });
  $('cmChips').addEventListener('click',function(e){var b=e.target.closest('.cm-chip');if(!b)return;filter=+b.dataset.f;applyFilter()});
  $('cmQ').addEventListener('input',function(e){query=e.target.value.trim();if(!sel)refreshFeed()});
  $('cmQ').addEventListener('keydown',function(e){
    if(e.key!=='Enter')return;var q=query.toLowerCase();if(!q)return;
    var hit=null;DATA.forEach(function(d){if(!hit&&d.name.toLowerCase().indexOf(q)===0)hit='i'+d.id});
    if(!hit)featBy.forEach(function(f){if(!hit&&f.name.toLowerCase().indexOf(q)>-1)hit=f.key});
    if(!hit)DATA.forEach(function(d){if(!hit&&d.name.toLowerCase().indexOf(q)>-1)hit='i'+d.id});
    if(hit)select(hit);else showToastSafe('No country found for “'+query+'”.');
  });
  function showToastSafe(m){if(window.showToast)showToast(m)}
  $('cmFull').onclick=function(){var on=cm.classList.toggle('cm-full');document.body.style.overflow=on?'hidden':'';$('cmFull').textContent=on?'✕ EXIT':'⛶ FULL'};
  document.addEventListener('keydown',function esc2(e){if(!document.body.contains(cm)){document.removeEventListener('keydown',esc2);document.body.style.overflow='';return}if(e.key==='Escape'&&cm.classList.contains('cm-full')&&!document.getElementById('cmIntro'))$('cmFull').click()});

  /* ticker */
  var tk=[];DATA.forEach(function(d){if(d.sev>=3)d.items.forEach(function(i){tk.push(d.name.toUpperCase()+': '+i.t.toUpperCase())})});
  var th=tk.map(function(t){return'<span>'+esc(t)+'</span>'}).join('');$('cmTrack').innerHTML=th+th;

  home();
  if(!feats){st.textContent='';var n=document.createElement('div');n.className='cm-note';n.textContent='BORDER DATA OFFLINE · SHOWING CRISIS NODES. REFRESH WHEN ONLINE FOR FULL COUNTRY SHAPES.';stage.appendChild(n)}
  st.classList.add('hide');
}

/* ---------- hook into the existing Crisis section ---------- */
var _show=window.showCrisis;
window.showCrisis=function(key){
  var host=document.getElementById('crisisContent');
  if(key==='map'){
    window.__ciPlayed=true; /* the red crisis cinematic would clash with the blue grid intro */
    document.querySelectorAll('#view-crisis .side button').forEach(function(b,i){b.classList.toggle('active',i===3)});
    if(host)host.classList.add('cm-host');
    open(false);
    if(typeof scrollToInfo==='function')scrollToInfo('crisis');
    return;
  }
  token++;if(host)host.classList.remove('cm-host');document.body.style.overflow='';
  return _show.apply(this,arguments);
};
window.openCrisisMap=function(){navigate('crisis','map')};
})();
