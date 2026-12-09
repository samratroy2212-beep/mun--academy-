/* MUN Academy · Global Crisis Grid: interactive digital world map.
   Borders load from world-110m.json (optional local copy) or the public world-atlas dataset on jsDelivr.
   If neither can load, the grid still works in "crisis node" mode using the coordinates in crisis-data.js. */
(function(){
'use strict';
var K=1000/360,LAT_TOP=84,LAT_BOT=-58,Y0=(90-LAT_TOP)*K,WH=(LAT_TOP-LAT_BOT)*K,ASP=.5;
function pad(){return Math.max(0,(1000*ASP-WH)/2)}
var SEVC={1:'#38bdf8',2:'#fbbf24',3:'#fb923c',4:'#ff4d5e'};
var SEVN=window.CRISIS_SEV||{1:'WATCH',2:'ELEVATED',3:'HIGH',4:'CRITICAL'};
var DYADS=[[804,643],[376,364],[376,275],[376,422],[887,682],[356,586],[156,158],[608,156],[764,116],[51,31],[180,646],[408,410],[231,232],[729,148],[862,328]];
var TOPO_URLS=['world-110m.json','https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json'];
var px=function(lon){return(lon+180)*K},py=function(lat){return(90-lat)*K};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};
var reduce=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches};

/* ---------- data ---------- */
var DATA=new Map();
(window.CRISIS_RAW||'').trim().split('\n').forEach(function(line){
  var p=line.split('|');if(p.length<6)return;
  var id=+p[0],items=p.slice(5).join('|').split('~').map(function(x){var q=x.split('^');return{t:q[0],s:q[1]||'',a:q[2]||'',u:(q[3]&&/^https:\/\//i.test(q[3])?q[3]:'')}});
  var ex=DATA.get(id);
  if(ex){ex.sev=Math.max(ex.sev,+p[4]);items.forEach(function(it){if(!ex.items.some(function(o){return o.t===it.t}))ex.items.push(it)})}
  else DATA.set(id,{id:id,name:p[1],lat:+p[2],lon:+p[3],sev:+p[4],items:items});
});
function normCountryName(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim()}
var DATA_BY_NAME=new Map();DATA.forEach(function(d){DATA_BY_NAME.set(normCountryName(d.name),d)});
var COUNTRY_ALIASES={
  'dem rep congo':180,'democratic republic of congo':180,'congo kinshasa':180,'dr congo':180,
  'republic of the congo':178,'congo brazzaville':178,'united republic of tanzania':834,'tanzania':834,
  'united states of america':840,'united states':840,'usa':840,'south korea':410,'republic of korea':410,
  'korea south':410,'north korea':408,'democratic peoples republic of korea':408,'korea north':408,
  'czechia':203,'czech republic':203,'eswatini':748,'swaziland':748,'palestine':275,
  'state of palestine':275,'west bank and gaza':275,'palestinian territories':275,'western sahara':732,
  'w sahara':732,'bosnia and herzegovina':70,'bosnia herzegovina':70,'central african republic':140,
  'dominican republic':214,'equatorial guinea':226,'the gambia':270,'gambia':270,'cote divoire':384,
  'ivory coast':384,'north macedonia':807,'macedonia':807,'timor leste':626,'east timor':626,
  'united arab emirates':784,'brunei':96,'bahamas':44,'bolivia':68,'venezuela':862,'moldova':498,
  'micronesia':583,'laos':418,'vietnam':704,'syria':760,'iran':364,'russia':643,'taiwan':158
};
function countryRecord(id,name){
  if(id!=null&&DATA.has(+id))return DATA.get(+id);
  var k=normCountryName(name),alias=COUNTRY_ALIASES[k];
  if(alias&&DATA.has(alias))return DATA.get(alias);
  return DATA_BY_NAME.get(k)||null;
}

function issueContext(it){
  var v=((it&&it.t)||'')+' '+((it&&it.s)||''),k=v.toLowerCase();
  if(/war|conflict|armed|insurg|militia|terror|attack|violence|ceasefire|military|drone|sanction|coup|security/.test(k))return 'The security dimension should be assessed alongside its consequences for civilians, access to essential services, displacement, state capacity and prospects for de-escalation. A careful briefing separates verified incidents from claims, identifies the actors with influence over the situation and examines which diplomatic, humanitarian or accountability mechanisms can realistically help.';
  if(/border|territor|sovereignty|maritime|sea|strait|island|waterway|pipeline|corridor|navigation|fisher/.test(k))return 'The dispute has a legal and regional dimension as well as a political one. Delegates should trace the claims made by each side, relevant treaties and prior agreements, the role of courts or regional organisations, and the practical consequences for border communities, transport, trade or resource access. The aim is to identify a peaceful process that parties could actually accept.';
  if(/refugee|displac|migration|asylum|return|humanitarian|famine|hunger|food|health|aid|human rights/.test(k))return 'The humanitarian dimension requires attention to protection, access to services, funding and the capacity of local institutions and host communities. Delegates should distinguish immediate emergency needs from longer-term recovery, examine the role of UN agencies and national authorities, and consider how assistance can reach affected people safely, fairly and without discrimination.';
  if(/climate|drought|flood|cyclone|sea.level|glacier|water|forest|environment|biodiversity|earthquake|disaster|coast/.test(k))return 'The environmental and resilience dimension connects livelihoods, infrastructure, food and water security, public finance and regional cooperation. Delegates should look for measurable exposure and impact data, identify existing adaptation or disaster-risk plans, and examine how financing, technology and cross-border coordination could support communities without undermining sustainable development.';
  if(/debt|economic|economy|fiscal|currency|inflation|trade|tariff|energy|oil|gas|employment|poverty|development|sanctions/.test(k))return 'The economic dimension should be examined through public finances, employment, trade links, access to essential goods and the ability of governments to maintain services. Delegates should identify who bears the costs, assess the role of international financial institutions and trading partners, and consider options that support stability while protecting vulnerable communities.';
  if(/election|governance|government|democra|political|protest|repression|transition|constitution|rights|accountability|judicial/.test(k))return 'The governance dimension raises questions about institutional legitimacy, public participation, accountability, rights and the delivery of basic services. Delegates should distinguish constitutional rules from political claims, review credible monitoring and election reporting, and consider how dialogue, independent oversight and inclusive institutions could reduce tensions and strengthen public trust.';
  return 'This issue should be studied as a combination of domestic policy, regional relationships and international commitments. Delegates should establish the latest verified developments, identify the communities and institutions most affected, examine the role of neighbouring states and UN bodies, and compare practical options for prevention, protection and long-term stability.';
}
function issueQuestions(it){
  var v=((it&&it.t)||'')+' '+((it&&it.s)||''),k=v.toLowerCase();
  if(/war|conflict|armed|insurg|attack|violence|military|security|ceasefire/.test(k))return ['What independent evidence confirms the current situation and its civilian impact?','Which actors can influence de-escalation, humanitarian access or negotiations?','What measures would protect civilians while respecting international law?'];
  if(/border|territor|sovereignty|maritime|sea|strait|island|corridor|navigation/.test(k))return ['Which treaty, boundary instrument or legal ruling is relevant?','What are the stated positions of the parties and where do they differ?','Which confidence-building or dispute-settlement steps are possible?'];
  if(/refugee|displac|migration|asylum|humanitarian|famine|hunger|food|health|aid/.test(k))return ['Which groups need protection and what services are under pressure?','Which national authorities and UN agencies are responsible for the response?','How could funding and responsibility-sharing become more predictable?'];
  if(/climate|drought|flood|cyclone|water|forest|environment|disaster|coast/.test(k))return ['What current data shows the scale and geography of exposure?','Which adaptation or disaster-risk plans already exist?','What finance, technology or regional cooperation is missing?'];
  if(/debt|economic|fiscal|trade|tariff|energy|oil|gas|employment|poverty|development/.test(k))return ['How are households, jobs and public services affected?','What financing, trade or policy constraints shape the response?','Which proposals are affordable and protect essential services?'];
  return ['What does the latest official reporting say, and what remains disputed?','Which domestic institutions and regional actors shape the issue?','What realistic action could this committee recommend within its mandate?'];
}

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
    var name=(g.properties&&g.properties.name)||'',rawId=g.id!=null&&g.id!==''?Number(g.id):null,id=Number.isFinite(rawId)?rawId:null;
    var matched=countryRecord(id,name);if(matched)id=matched.id;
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


/* ---------- live news (ReliefWeb, UN OCHA) ---------- */
var NEWS_CACHE={};
function newsOn(){return !!(window.NEWS_CONFIG&&NEWS_CONFIG.appname)}
function fetchNews(iso){
  if(NEWS_CACHE[iso])return NEWS_CACHE[iso];
  var n=(NEWS_CONFIG.limit||5),q='appname='+encodeURIComponent(NEWS_CONFIG.appname)+'&filter[field]=country.iso3&filter[value]='+iso+'&sort[]=date.created:desc&limit='+n+'&fields[include][]=title&fields[include][]=url&fields[include][]=date.created&fields[include][]=source.name';
  var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},9000);
  NEWS_CACHE[iso]=fetch('https://api.reliefweb.int/v2/reports?'+q,ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(to);if(!r.ok)throw 0;return r.json()}).then(function(j){
    return((j&&j.data)||[]).map(function(x){var f=x.fields||{},src=(f.source&&f.source[0]&&f.source[0].name)||'',dt=f.date&&f.date.created?String(f.date.created).slice(0,10):'';return{t:f.title||'',u:f.url||('https://reliefweb.int/node/'+x.id),s:src,d:dt}}).filter(function(x){return x.t});
  }).catch(function(){clearTimeout(to);delete NEWS_CACHE[iso];return null});
  return NEWS_CACHE[iso];
}
function loadNews(key,box){
  var num=key.charAt(0)==='i'?+key.slice(1):null,iso=num!=null&&window.NUM2ISO3&&NUM2ISO3[num];
  if(!iso||!box)return;
  fetchNews(iso).then(function(list){
    if(!document.body.contains(box))return;
    if(list===null){box.innerHTML='<div class="cmn-note">Live news is unavailable right now.</div>';return}
    if(!list.length){box.innerHTML='<div class="cmn-note">No recent reports found for this country.</div>';return}
    box.innerHTML=list.map(function(x){return'<a class="cmn-item" href="'+esc(x.u)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+(x.s&&x.d?' · ':'')+esc(x.d)+'</span></a>'}).join('')+'<div class="cmn-note">Source: ReliefWeb (UN OCHA). Headlines link to the original reports.</div>';
  });
}

/* ---------- UN News live feed ---------- */
var UN_REGION_FEEDS={global:'https://news.un.org/feed/subscribe/en/news/all/rss.xml',africa:'https://news.un.org/feed/subscribe/en/news/region/africa/feed/rss.xml','asia-pacific':'https://news.un.org/feed/subscribe/en/news/region/asia-pacific/feed/rss.xml',europe:'https://news.un.org/feed/subscribe/en/news/region/europe/feed/rss.xml','middle-east':'https://news.un.org/feed/subscribe/en/news/region/middle-east/feed/rss.xml',americas:'https://news.un.org/feed/subscribe/en/news/region/americas/feed/rss.xml'};
var activeUNRegion='global',unNewsToken=0;
function loadUNNews(region){
  region=UN_REGION_FEEDS[region]?region:'global';activeUNRegion=region;
  var list=document.getElementById('cmUNList'),status=document.getElementById('cmNewsStatus');if(!list)return;
  document.querySelectorAll('.cm-news-region').forEach(function(b){b.classList.toggle('on',b.dataset.region===region)});
  var token=++unNewsToken;list.innerHTML='<div class="cmn-note">Loading '+esc(region==='asia-pacific'?'Asia–Pacific':region.replace('-',' '))+' headlines from UN News…</div>';
  if(status)status.textContent='CONNECTING TO OFFICIAL UN RSS';
  var feed=UN_REGION_FEEDS[region],api='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed)+'&count=8';
  var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},12000);
  fetch(api,ctl?{signal:ctl.signal}:{}).then(function(r){clearTimeout(to);if(!r.ok)throw new Error('Feed request failed');return r.json()}).then(function(j){
    if(token!==unNewsToken||!document.body.contains(list))return;
    var items=(j&&j.items||[]).filter(function(x){return x.title&&x.link&&/^https:\/\/news\.un\.org\//i.test(x.link)}).slice(0,8);
    if(!items.length)throw new Error('No articles in feed');
    list.innerHTML=items.map(function(x){var dt=x.pubDate?new Date(x.pubDate):null,ds=dt&&!isNaN(dt.getTime())?dt.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Latest report';var desc=String(x.description||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();if(desc.length>165)desc=desc.slice(0,162)+'…';return'<article class="cm-un-item"><div class="cm-un-meta"><span>UN NEWS</span><time>'+esc(ds)+'</time></div><a href="'+esc(x.link)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</article>'}).join('');
    if(status)status.textContent='LIVE RSS · REFRESHED '+new Date().toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
  }).catch(function(){clearTimeout(to);if(token!==unNewsToken||!document.body.contains(list))return;list.innerHTML='<div class="cm-un-fallback"><b>UN News live preview could not load inside this browser.</b><p>The official feed is available directly. Open the selected UN News feed to read the latest global and regional reporting.</p><a href="'+esc(feed)+'" target="_blank" rel="noopener noreferrer">OPEN '+esc(region.toUpperCase())+' RSS FEED ↗</a></div>';if(status)status.textContent='OFFICIAL FEED LINK · PREVIEW UNAVAILABLE'});
}

/* ---------- intro ---------- */
function runIntro(){
  return new Promise(function(done){
    if(reduce()||document.getElementById('cmIntro')){done();return}
    var o=document.createElement('div');o.id='cmIntro';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Loading global crisis grid');
    o.innerHTML='<div class="ci2-grid"></div><div class="ci2-sweep"></div><div class="ci2-rings"><i></i><i></i><i></i></div><div class="ci2-core"><div class="ci2-kick">MUN ACADEMY · CRISIS INTELLIGENCE</div><h2 id="ci2T">GLOBAL CRISIS GRID</h2><ul class="ci2-log" id="ci2L"></ul><div class="ci2-bar"><b id="ci2B"></b></div><div class="ci2-pct"><span id="ci2S">BOOTING</span><span id="ci2P">0%</span></div></div><button class="ci2-snd" type="button" aria-label="Toggle sound">'+(window.__cmMuted?'🔇':'🔊')+'</button><button class="ci2-skip" type="button">Skip ›</button>';
    document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
    var lines=['> establishing secure link to UN data feeds…','> loading national boundaries…','> mapping country risks and policy pressure points…','> calibrating threat levels… OK'],L=document.getElementById('ci2L'),B=document.getElementById('ci2B'),P=document.getElementById('ci2P'),S=document.getElementById('ci2S'),T=document.getElementById('ci2T');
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
  host.innerHTML='<div class="cm" id="cm"><div class="cm-hud"><div class="cm-title"><b>GLOBAL CRISIS GRID</b><small class="cm-live"><i></i>COUNTRY RISK SNAPSHOT · <span id="cmN"></span> COUNTRY FILES · UPDATED 8 DEC 2026</small></div><input class="cm-search" id="cmQ" type="search" placeholder="Search a country…" aria-label="Search a country" autocomplete="off"><div class="cm-chips" id="cmChips"><button class="cm-chip on" data-f="0">ALL</button><button class="cm-chip" data-f="4">CRITICAL</button><button class="cm-chip" data-f="3">HIGH</button><button class="cm-chip" data-f="2">ELEVATED</button><button class="cm-chip" data-f="1">WATCH</button></div><button class="cm-btn" id="cmIntroBtn" type="button" title="Replay intro">▶ INTRO</button><button class="cm-btn" id="cmFull" type="button" title="Fullscreen">⛶ FULL</button></div>'
  +'<div class="cm-body"><div class="cm-stage" id="cmStage"><svg id="cmSvg" role="application" aria-label="Interactive world map of country risk. Drag to pan, scroll to zoom, click a country for its briefing." preserveAspectRatio="xMidYMid meet"></svg><div class="cm-scan"></div><i class="cm-corner a"></i><i class="cm-corner b"></i><i class="cm-corner c2"></i><i class="cm-corner d"></i>'
  +'<div class="cm-ctl"><button class="cm-btn" id="cmZi" aria-label="Zoom in">+</button><button class="cm-btn" id="cmZo" aria-label="Zoom out">−</button><button class="cm-btn" id="cmZr" aria-label="Reset view">⌂</button></div>'
  +'<div class="cm-legend"><span><i style="background:#38bdf8"></i>WATCH / BASELINE</span><span><i style="background:#fbbf24"></i>ELEVATED</span><span><i style="background:#fb923c"></i>HIGH</span><span><i style="background:#ff4d5e"></i>CRITICAL</span><span>DRAG · SCROLL · CLICK</span></div><div class="cm-coords" id="cmCo">LAT --.- · LON ---.-</div><div class="cm-tip" id="cmTip"></div><div class="cm-status" id="cmSt">LOADING BORDER DATA…</div></div></div>'
  +'<div class="cm-below"><div class="cm-below-grid"><section class="cm-overview-panel"><div class="cm-panel"><div class="cm-pin" id="cmPanel" aria-live="polite"></div></div></section><section class="cm-news-panel" aria-label="UN News headlines"><div class="cm-news-heading"><div><span class="cm-section-kicker">UNITED NATIONS · LIVE HEADLINES</span><h3>UN NEWS</h3></div><button class="cm-btn" id="cmNewsReload" type="button">↻ REFRESH</button></div><div class="cm-news-regions" id="cmNewsRegions"><button class="cm-news-region on" data-region="global">GLOBAL</button><button class="cm-news-region" data-region="africa">AFRICA</button><button class="cm-news-region" data-region="asia-pacific">ASIA–PACIFIC</button><button class="cm-news-region" data-region="europe">EUROPE</button><button class="cm-news-region" data-region="middle-east">MIDDLE EAST</button><button class="cm-news-region" data-region="americas">AMERICAS</button></div><div class="cm-un-list" id="cmUNList"><div class="cmn-note">Connecting to the official UN News feed…</div></div><div class="cm-news-bottom"><span id="cmNewsStatus">LIVE RSS · UN NEWS</span><a href="https://news.un.org/en/news/region/global" target="_blank" rel="noopener noreferrer">OPEN UN NEWS ↗</a></div></section></div><section class="cm-feed-wide"><div class="cm-feed-heading"><div><span class="cm-section-kicker">COUNTRY RISK INDEX</span><h3>HOTSPOT FEED</h3><p>Search for a country, narrow results by severity, and select any entry to open its full briefing above.</p></div><div class="cm-feed-tools"><label class="cm-feed-search-label" for="cmFeedSearch">FIND A COUNTRY</label><input class="cm-feed-search" id="cmFeedSearch" type="search" placeholder="Search a country…" aria-label="Search countries in the Hotspot Feed" aria-controls="cmFeed" autocomplete="off"><span class="cm-feed-count" aria-live="polite">196 COUNTRY BRIEFS</span></div></div><div class="cm-feed" id="cmFeed" aria-live="polite"></div></section></div>'
  +'<div class="cm-foot"><div class="cm-track" id="cmTrack"></div></div></div>';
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
  function recordForKey(k){
    if(k&&k.charAt(0)==='i'){var direct=DATA.get(+k.slice(1));if(direct)return direct}
    var f=featBy.get(k);if(!f)return null;var match=countryRecord(f.id,f.name);if(match)return match;
    return{id:null,name:f.name,lat:f.bb?(f.bb.y0+f.bb.y1)/2:0,lon:f.bb?(f.bb.x0+f.bb.x1)/2:0,sev:1,baseline:true,items:[{t:'Baseline monitoring · no separate country file',s:'This map shape is coloured blue so every country and territory remains visible. MUN Academy has not assigned a separate country-risk profile to this map entry in the current snapshot. This does not mean that the place has no challenges or that conditions are risk-free. Check current UN reporting and reliable local sources before using it in committee.',a:'Research current UN News coverage, UN country-team reporting, relevant treaty obligations and recent statements from the government concerned.',u:'https://news.un.org/en/news/region/global'}]};
  }
  var view={x:0,y:Y0-pad(),w:1000},raf=0,filter=0,query='',sel=null,moved=false,drag=null;

  /* svg markup */
  var s='<defs><filter id="cmGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="cmDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#38bdf8" opacity=".3"/></pattern></defs>';
  s+='<g class="cm-grat">';
  for(var lo=-180;lo<=180;lo+=30)s+='<line x1="'+px(lo)+'" y1="'+Y0+'" x2="'+px(lo)+'" y2="'+(Y0+WH)+'"/>';
  for(var la=-50;la<=80;la+=10)s+='<line class="'+(la===0?'eq':'')+'" x1="0" y1="'+py(la)+'" x2="1000" y2="'+py(la)+'"/>';
  s+='</g>';
  if(feats){s+='<g id="cmLand">';feats.forEach(function(f,i){var d=countryRecord(f.id,f.name),sv=d?d.sev:1;s+='<path class="c s'+sv+(d?'':' baseline')+'" data-k="'+f.key+'" style="--d:'+((i%60)*0.012).toFixed(2)+'s" d="'+f.d+'" fill-rule="evenodd" aria-label="'+esc(d?d.name:f.name)+' · '+(d?SEVN[d.sev]:'BASELINE')+'"></path>'});s+='</g>'}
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
    var d=recordForKey(k),f=featBy.get(k),name=d?d.name:(f?f.name:'');if(!name){tip.classList.remove('show');return}
    tip.innerHTML='<b>'+esc(name)+'</b>'+(d?'<span class="sevtag s'+d.sev+'">'+(d.baseline?'BASELINE · WATCH':SEVN[d.sev])+'</span><small>'+esc(d.items[0].t)+(d.items.length>1?' +'+(d.items.length-1)+' more':'')+'</small>':'<span class="sevtag s1">WATCH</span><small>Click for research links</small>');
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
  function sevTag(n){return'<span class="sevtag s'+n+'">'+(n?SEVN[n]:'NO ACTIVE FILE')+'</span>'}
  function matchingFeedRecords(){
    var arr=[];DATA.forEach(function(d){arr.push(d)});arr.sort(function(a,b){return b.sev-a.sev||a.name.localeCompare(b.name)});
    var q=query.toLowerCase();
    return arr.filter(function(d){return(!filter||d.sev===filter)&&(!q||d.name.toLowerCase().indexOf(q)>-1||d.items.some(function(i){return i.t.toLowerCase().indexOf(q)>-1}))});
  }
  function feedList(){
    var out=matchingFeedRecords();
    return out.map(function(d){return'<button class="feed s'+d.sev+'" data-k="i'+d.id+'"><i></i><b>'+esc(d.name)+'</b><em>'+SEVN[d.sev]+'</em><span>'+esc(d.items[0].t)+'</span></button>'}).join('')||'<div class="cmp-tip">No country file matches. Try another country name, clear the search, or choose a different severity filter.</div>';
  }
  function home(){
    var c={1:0,2:0,3:0,4:0};DATA.forEach(function(d){c[d.sev]++});
    panel.innerHTML='<div class="cmp-home-head"><div><span class="cm-section-kicker">GLOBAL SITUATION · ACADEMY SNAPSHOT</span><h3>GLOBAL OVERVIEW</h3><p>Country-level research briefs across conflict, humanitarian pressure, governance, climate exposure and economic resilience.</p></div><div class="cm-stats"><button class="cm-stat" data-f="4"><b style="color:#ff6878">'+c[4]+'</b><span>CRITICAL</span></button><button class="cm-stat" data-f="3"><b style="color:#fb923c">'+c[3]+'</b><span>HIGH</span></button><button class="cm-stat" data-f="2"><b style="color:#fbbf24">'+c[2]+'</b><span>ELEVATED</span></button><button class="cm-stat" data-f="1"><b style="color:#38bdf8">'+c[1]+'</b><span>WATCH</span></button></div></div><div class="cmp-home-notes"><div class="cmp-tip"><strong>HOW TO USE THE MAP</strong><br>Click a country to open its full country briefing. Use the severity buttons or search field to narrow the map and hotspot list. Dashed lines show selected relationships between countries involved in the same dispute or regional tension.</div><div class="cmp-tip"><strong>HOW TO READ SEVERITY</strong><br>CRITICAL and HIGH indicate the most acute conflict or humanitarian pressures in this Academy snapshot. ELEVATED and WATCH can include longer-term challenges such as climate exposure, debt, displacement, governance, water or infrastructure. Blue baseline map shapes are shown for geographic completeness where no separate profile is attached; this is not a claim that a country has no problems. These are MUN Academy research judgements, not an official UN ranking or live incident alert.</div></div><div class="cmp-news cmp-research-basis"><h4>RESEARCH BASIS · 2026 SNAPSHOT</h4><a class="cmn-item" href="https://drmkc.jrc.ec.europa.eu/inform-index/INFORM-Severity/Results-and-data" target="_blank" rel="noopener noreferrer"><b>INFORM Severity Index · October 2026</b><span>Humanitarian and disaster severity data</span></a><a class="cmn-item" href="https://www.oecd.org/en/publications/states-of-fragility-2026-update_866ee7f4-en/full-report.html" target="_blank" rel="noopener noreferrer"><b>OECD · States of Fragility 2026</b><span>Economic, environmental, human, political, security and societal risks</span></a><a class="cmn-item" href="https://www.unhcr.org/mid-year-trends" target="_blank" rel="noopener noreferrer"><b>UNHCR · Mid-Year Trends 2026</b><span>Forced displacement and protection trends</span></a><a class="cmn-item" href="https://www.undp.org/sites/g/files/zskgke326/files/2026-09/undp-pacific-climate-finance-state-of-play-final-2026_1.pdf" target="_blank" rel="noopener noreferrer"><b>UNDP · Pacific Climate Finance 2026</b><span>Climate vulnerability and adaptation finance</span></a><a class="cmn-item" href="https://www.iata.org/en/publications/economics/chart-week/chart-of-the-week-20-november-2026/" target="_blank" rel="noopener noreferrer"><b>IATA · Debt and fiscal pressure · 20 Nov 2026</b><span>Global debt and selected country debt-adjustment pressures</span></a></div>';
    refreshFeed();
  }
  function refreshFeed(){
    var f=$('cmFeed');if(f)f.innerHTML=feedList();
    var n=document.querySelector('.cm-feed-count');
    if(n){var shown=matchingFeedRecords().length;n.textContent=(query||filter)?('SHOWING '+shown+' OF '+DATA.size):(DATA.size+' COUNTRY BRIEFS');}
  }
  function select(k){
    sel=k;svg.querySelectorAll('.c.sel').forEach(function(p){p.classList.remove('sel')});
    var p=svg.querySelector('.c[data-k="'+k+'"]');if(p){p.classList.add('sel');p.parentNode.appendChild(p)}
    var d=recordForKey(k),f=featBy.get(k),name=d?d.name:(f?f.name:k.slice(1));
    svg.querySelectorAll('.cm-arc').forEach(function(a){a.classList.toggle('on',!!d&&!d.baseline&&(+a.dataset.a===d.id||+a.dataset.b===d.id))});
    var h='<div class="cmp-head"><button class="cm-btn" data-act="back">‹ GLOBAL OVERVIEW</button><div><span class="cm-section-kicker">COUNTRY BRIEFING · MUN RESEARCH FILE</span><h3>'+esc(name)+'</h3></div>'+sevTag(d?d.sev:1)+'</div>';
    if(d){d.items.forEach(function(it,i){h+='<article class="cmp-card s'+d.sev+'" style="animation-delay:'+(i*.08)+'s"><span class="cmp-overline">ISSUE '+String(i+1).padStart(2,'0')+'</span><b>'+esc(it.t)+'</b><p>'+esc(it.s)+'</p><div class="cmp-context"><span>WHY THIS ISSUE MATTERS</span><p>'+esc(issueContext(it))+'</p><strong>QUESTIONS TO INVESTIGATE</strong><ul>'+issueQuestions(it).map(function(q){return'<li>'+esc(q)+'</li>'}).join('')+'</ul></div>'+(it.a?'<div class="un"><em>UN / LEGAL FRAMEWORK</em>'+esc(it.a)+'</div>':'')+(it.u?'<a class="cmp-source" href="'+esc(it.u)+'" target="_blank" rel="noopener noreferrer">OPEN RESEARCH SOURCE ↗</a>':'')+'</article>'});
      h+='<section class="cmp-analysis"><span class="cm-section-kicker">HOW TO DEVELOP THIS INTO A POSITION</span><h4>Delegate research directions</h4><div class="cmp-analysis-grid"><div><b>1 · People and impact</b><p>Identify which communities, public services and livelihoods are most affected. Use dated evidence and distinguish confirmed impacts from estimates.</p></div><div><b>2 · National and regional context</b><p>Examine the domestic policy choices, neighbouring states, regional organisations and external actors that shape the issue.</p></div><div><b>3 · UN response and law</b><p>Check the latest UN reporting, Security Council or General Assembly action, relevant treaty rules and the mandate of the committee you represent.</p></div><div><b>4 · Negotiable solutions</b><p>Develop practical proposals with responsible actors, funding, timelines, safeguards and a way to review progress.</p></div></div></section>';
      h+='<div class="cmp-tip"><strong>20-SECOND DELEGATE DRILL</strong><br>Explain '+esc(name)+'’s central concern, cite one credible source or legal instrument, identify one potential partner, and propose a realistic next step consistent with your committee’s mandate.</div>';
      h+='<div class="cm-actions"><button class="cm-btn go" data-act="practice" data-n="'+esc(name)+'">PRACTISE '+esc(name.toUpperCase())+' IN CRISIS ROOM →</button></div>';
      if(d.baseline)h+='<div class="cmp-tip"><strong>MAP COMPLETENESS NOTE</strong><br>This geography is displayed in blue baseline colour so the map has no uncoloured country shapes. It has not been given a separate risk assessment in this Academy snapshot; do not interpret baseline colour as proof that there are no current challenges.</div>';
    } else h+='<div class="cmp-tip"><strong>Country shape shown for geographic completeness.</strong> No separate country profile is matched to this map entry. Check UN News, official UN country-team updates and government sources before drawing a conclusion about current conditions.</div>';
    panel.innerHTML=h;panel.scrollTop=0;
    var t;if(f&&f.bb){var b=f.bb,x0=px(b.x0),x1=px(b.x1),y0=py(b.y1),y1=py(b.y0),w=Math.max((x1-x0)*2.6,(y1-y0)*2.6/ASP,110);t={x:(x0+x1)/2-w/2,y:(y0+y1)/2-w*ASP/2,w:w}}
    else if(d&&!d.baseline){var w2=200;t={x:px(d.lon)-w2/2,y:py(d.lat)-w2*ASP/2,w:w2}}
    if(t)fly(t,750);
    if(typeof panel.scrollIntoView==='function')panel.scrollIntoView({block:'nearest',behavior:reduce()?'auto':'smooth'});
  }
  function deselect(){sel=null;svg.querySelectorAll('.c.sel').forEach(function(p){p.classList.remove('sel')});svg.querySelectorAll('.cm-arc.on').forEach(function(a){a.classList.remove('on')});home();fly({x:0,y:Y0-pad(),w:1000},650)}
  function applyFilter(){
    svg.querySelectorAll('.c').forEach(function(p){var m=/ s(\d)/.exec(' '+p.getAttribute('class'));p.classList.toggle('dim',!!filter&&+m[1]!==filter)});
    svg.querySelectorAll('.mk').forEach(function(g){g.style.opacity=(!filter||g.classList.contains('s'+filter))?1:.15});
    cm.querySelectorAll('.cm-chip').forEach(function(c){c.classList.toggle('on',+c.dataset.f===filter)});refreshFeed();
  }
  var below=document.querySelector('.cm-below');
  below.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('feed'))return select(b.dataset.k);
    if(b.classList.contains('cm-stat')){filter=+b.dataset.f;return applyFilter()}
    if(b.dataset.act==='back')return deselect();
    if(b.dataset.act==='practice'){var n=b.dataset.n;if(typeof CR!=='undefined')CR.country=n;showCrisis('room');setTimeout(function(){var i=document.getElementById('crCountry');if(i)i.value=n},60)}
  });
  $('cmChips').addEventListener('click',function(e){var b=e.target.closest('.cm-chip');if(!b)return;filter=+b.dataset.f;applyFilter()});
  $('cmNewsReload').addEventListener('click',function(){loadUNNews(activeUNRegion)});
  $('cmNewsRegions').addEventListener('click',function(e){var b=e.target.closest('.cm-news-region');if(b)loadUNNews(b.dataset.region)});
  var topSearch=$('cmQ'),feedSearch=$('cmFeedSearch');
  function syncCountrySearch(value,source){
    query=value.trim();
    if(source!==topSearch)topSearch.value=value;
    if(source!==feedSearch)feedSearch.value=value;
    refreshFeed();
  }
  function openSearchMatch(){
    var q=query.toLowerCase();if(!q)return;
    var hit=null;DATA.forEach(function(d){if(!hit&&d.name.toLowerCase().indexOf(q)===0)hit='i'+d.id});
    if(!hit)featBy.forEach(function(f){if(!hit&&f.name.toLowerCase().indexOf(q)>-1)hit=f.key});
    if(!hit)DATA.forEach(function(d){if(!hit&&d.name.toLowerCase().indexOf(q)>-1)hit='i'+d.id});
    if(hit)select(hit);else showToastSafe('No country found for “'+query+'”.');
  }
  [topSearch,feedSearch].forEach(function(input){
    input.addEventListener('input',function(e){syncCountrySearch(e.target.value,input)});
    input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();openSearchMatch()}});
  });
  function showToastSafe(m){if(window.showToast)showToast(m)}
  $('cmFull').onclick=function(){var on=cm.classList.toggle('cm-full');document.body.style.overflow=on?'hidden':'';$('cmFull').textContent=on?'✕ EXIT':'⛶ FULL'};
  document.addEventListener('keydown',function esc2(e){if(!document.body.contains(cm)){document.removeEventListener('keydown',esc2);document.body.style.overflow='';return}if(e.key==='Escape'&&cm.classList.contains('cm-full')&&!document.getElementById('cmIntro'))$('cmFull').click()});

  /* ticker */
  var tk=[];DATA.forEach(function(d){if(d.sev>=3)d.items.forEach(function(i){tk.push(d.name.toUpperCase()+': '+i.t.toUpperCase())})});
  var th=tk.map(function(t){return'<span>'+esc(t)+'</span>'}).join('');$('cmTrack').innerHTML=th+th;

  home();
  loadUNNews('global');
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
