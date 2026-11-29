/* MUN Academy · Speech planner makeover. Keeps the original ids and buildSpeech(); adds steps, chips, live time plan and outline cards. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};
var SEG=[['Opening',.15,'#6ea8ff','Address the Chair, name the issue'],['Issue & mandate',.15,'#35c4b0','Frame it within the committee\u2019s remit'],['National position',.25,'#f0b955','What your country believes and has done'],['Evidence & law',.20,'#c58cff','Named, verified sources'],['Proposals',.20,'#ff8a7a','Concrete, mandate-fit actions'],['Close',.05,'#8bd38b','Thank the Chair, invite cooperation']];
var TIPS=['Open with the Chair, then your single strongest sentence.','One clear proposal beats five vague ones.','Name your source out loud: \u201cAccording to Resolution\u2026\u201d.','Speak for your country: use \u201cwe\u201d and \u201cour delegation\u201d.','Finish early rather than getting cut off by the Chair.','Pause after your key point. Silence sounds confident.'];
var tipI=0,limit=90;

var css='.spx{--n:var(--navy,#0b2540);--t:var(--teal,#0f766e);--g:var(--gold,#c9a227)}.spx *{box-sizing:border-box}'
+'.spx-hero{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:24px 26px;border-radius:20px;color:#fff;background:radial-gradient(120% 140% at 0 0,#1a4d7a 0,#0b2540 55%,#08182b 100%);position:relative;overflow:hidden;box-shadow:0 18px 40px #0b254033}'
+'.spx-hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,#f0b95533,transparent 70%)}'
+'.spx-kick{font-size:11px;font-weight:800;letter-spacing:.24em;color:#f0c870}.spx-hero h2{margin:6px 0 6px;font-size:clamp(22px,3vw,30px);color:#fff;letter-spacing:-.02em}.spx-hero p{margin:0;color:#c6d6e8;max-width:520px;line-height:1.55}'
+'.spx-ring{flex:none;width:92px;height:92px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:22px;position:relative;z-index:1;background:conic-gradient(#f0c870 calc(var(--p,0)*1%),#ffffff22 0)}.spx-ring:before{content:"";position:absolute;inset:8px;border-radius:50%;background:#0b2540}.spx-ring b{position:relative;z-index:1}.spx-ring small{position:absolute;bottom:17px;font-size:8px;letter-spacing:.14em;color:#9fb6cf;z-index:1;font-weight:700}'
+'.spx-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(250px,.8fr);gap:18px;margin-top:18px;align-items:start}'
+'.spx-card{background:#fff;border:1px solid #dbe5ea;border-radius:16px;padding:16px 18px;margin-bottom:14px;transition:.25s;box-shadow:0 1px 0 #0001}.spx-card:focus-within{border-color:var(--t);box-shadow:0 8px 26px #0f766e1f}'
+'.spx-card header{display:flex;align-items:center;gap:12px;margin-bottom:12px}.spx-card header i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--t),#13a08f)}'
+'.spx-card header b{display:block;font-size:15px;color:var(--n)}.spx-card header span{font-size:12.5px;color:#60788b}.spx-card header em{margin-left:auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:900;background:#edf2f5;color:#b6c4cf;transition:.3s}.spx-card.done header em{background:#1b9a6b;color:#fff;box-shadow:0 0 0 4px #1b9a6b22}.spx-card.done header i{background:linear-gradient(135deg,#1b9a6b,#37c58f)}'
+'.spx label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:800;color:#334b61;letter-spacing:.03em}.spx input,.spx select,.spx textarea{font:inherit;font-weight:400;color:var(--n);padding:11px 13px;border:1px solid #cfdbe2;border-radius:11px;background:#fbfdfe;transition:.2s;width:100%}.spx input:focus,.spx select:focus,.spx textarea:focus{outline:0;border-color:var(--t);background:#fff;box-shadow:0 0 0 3px #0f766e22}.spx textarea{min-height:92px;resize:vertical;line-height:1.55}'
+'.spx-row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.spx-chips{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px;align-items:center}.spx-chips small{font-size:11px;color:#7a8fa0;font-weight:700;margin-right:2px}.spx-chip{border:1px dashed #b8cad6;background:#f4f8fa;color:#2a5470;border-radius:99px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;transition:.18s}.spx-chip:hover{background:var(--t);border-color:var(--t);color:#fff;transform:translateY(-1px)}.spx-wc{margin-left:auto;font-size:11px;color:#8a9cab;font-weight:700}'
+'.spx-actions{display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 16px}.spx-go{border:0;border-radius:13px;padding:14px 22px;font-weight:900;font-size:15px;color:#fff;cursor:pointer;background:linear-gradient(135deg,#0f766e,#13a08f);box-shadow:0 10px 24px #0f766e44;transition:.2s}.spx-go:hover{transform:translateY(-2px);box-shadow:0 14px 30px #0f766e55}.spx-alt{border:1px solid #cbd9e0;background:#fff;color:var(--n);border-radius:13px;padding:13px 17px;font-weight:800;cursor:pointer;transition:.2s}.spx-alt:hover{border-color:var(--t);color:var(--t)}'
+'.spx-side{position:sticky;top:90px}.spx-time{background:#fff;border:1px solid #dbe5ea;border-radius:16px;padding:16px 18px}.spx-time h4{margin:0 0 10px;font-size:13px;letter-spacing:.14em;color:#5b7385}.spx-limit{display:flex;gap:6px;margin-bottom:12px}.spx-limit button{flex:1;border:1px solid #cfdbe2;background:#f7fafb;border-radius:9px;padding:8px 0;font-weight:800;font-size:12.5px;cursor:pointer;color:#3d566a}.spx-limit button.on{background:var(--n);border-color:var(--n);color:#fff}'
+'.spx-bar{display:flex;height:16px;border-radius:99px;overflow:hidden;gap:2px;background:#eef3f6}.spx-bar i{display:block;height:100%;transition:.3s;opacity:.28}.spx-bar i.on{opacity:1}'
+'.spx-legend{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:7px}.spx-legend li{display:grid;grid-template-columns:10px 1fr auto;gap:9px;align-items:center;font-size:13px;color:#3d566a;opacity:.55;transition:.25s}.spx-legend li.on{opacity:1}.spx-legend li i{width:10px;height:10px;border-radius:3px}.spx-legend li b{font-size:12px;color:var(--n);font-variant-numeric:tabular-nums}.spx-legend li small{grid-column:2/4;color:#7a8fa0;font-size:11.5px;margin-top:-4px}'
+'.spx-tip{margin-top:14px;background:linear-gradient(135deg,#fff7e0,#fff);border:1px solid #f0dca6;border-radius:14px;padding:13px 15px;font-size:13.5px;line-height:1.55;color:#5d4a0d}.spx-tip b{display:block;font-size:10.5px;letter-spacing:.18em;color:#b08a16;margin-bottom:4px}'
+'.spx-out{display:grid;gap:12px;margin-top:6px}.spx-head{display:flex;gap:8px;flex-wrap:wrap;padding:14px 16px;border-radius:14px;background:var(--n);color:#fff}.spx-head span{background:#ffffff1a;border:1px solid #ffffff2a;border-radius:99px;padding:6px 12px;font-size:12.5px}.spx-head b{color:#f0c870}'
+'.spx-sec{border:1px solid #dbe5ea;border-left:5px solid var(--c);border-radius:14px;padding:14px 16px;background:#fff;animation:spxIn .4s both}.spx-sec h5{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:14px;color:var(--n)}.spx-sec h5 em{margin-left:auto;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:var(--c);border-radius:99px;padding:3px 9px}.spx-sec p{margin:0;white-space:pre-wrap;line-height:1.65;color:#2f4a5f;font-size:14.5px}.spx-sec mark{background:#fff1c9;color:#7a5200;border-radius:4px;padding:0 3px}'
+'@keyframes spxIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
+'@media(max-width:900px){.spx-grid{grid-template-columns:1fr}.spx-side{position:static;order:-1}.spx-row3{grid-template-columns:1fr}.spx-hero{flex-direction:column;align-items:flex-start}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function chips(label,items,target){return'<div class="spx-chips"><small>'+label+'</small>'+items.map(function(t){return'<button type="button" class="spx-chip" data-t="'+target+'" data-ins="'+esc(t)+'">+ '+esc(t.replace(/\s+$/,'').slice(0,34))+(t.length>34?'\u2026':'')+'</button>'}).join('')+'<span class="spx-wc" id="wc_'+target+'">0 words</span></div>'}
function page(){
  var committee=window.committeeSelect?committeeSelect('spCommittee'):'<select id="spCommittee"><option>General Assembly</option></select>';
  return'<div class="spx"><div class="spx-hero"><div><div class="spx-kick">SPEECH PLANNER</div><h2>Build a speech that wins the room</h2><p>Work through four quick steps. Your time plan updates as you type, then one click builds a structured outline.</p></div><div class="spx-ring" id="spxRing" style="--p:0"><b id="spxPct">0%</b><small>READY</small></div></div>'
  +'<div class="spx-grid"><div>'
  +'<section class="spx-card" data-f="spCountry,spAgenda"><header><i>1</i><div><b>Who are you speaking for?</b><span>Country, committee and agenda</span></div><em>\u2713</em></header><div class="spx-row3"><label>Country<input id="spCountry" placeholder="e.g. Japan" autocomplete="off"></label><label>Committee'+committee+'</label><label>Agenda<input id="spAgenda" placeholder="e.g. space security" autocomplete="off"></label></div></section>'
  +'<section class="spx-card" data-f="spPosition"><header><i>2</i><div><b>Your country\u2019s position</b><span>What does it believe? What has it done?</span></div><em>\u2713</em></header><textarea id="spPosition" placeholder="What does your country believe? What has it done?"></textarea>'+chips('Quick starters',['Our delegation believes that ','Our country has previously supported ','We are especially concerned about '],'spPosition')+'</section>'
  +'<section class="spx-card" data-f="spEvidence"><header><i>3</i><div><b>Evidence or legal source</b><span>Named and verified beats general</span></div><em>\u2713</em></header><textarea id="spEvidence" placeholder="Add a treaty article, UN resolution or verified fact."></textarea>'+chips('Quick starters',['According to UN Resolution [number], ','Article [number] of the [treaty] states that ','A [year] report by [organisation] found that '],'spEvidence')+'</section>'
  +'<section class="spx-card" data-f="spSolution"><header><i>4</i><div><b>Your proposed solution</b><span>One concrete, realistic action</span></div><em>\u2713</em></header><textarea id="spSolution" placeholder="What practical action do you recommend?"></textarea>'+chips('Quick starters',['We propose a voluntary fund to ','We call for a working group to ','We urge member states to report on progress by '],'spSolution')+'</section>'
  +'<div class="spx-actions"><button class="spx-go" id="spxGo" type="button">\u2728 Build speech outline</button><button class="spx-alt" type="button" onclick="copyOutput(\'speechOut\')">Copy outline</button><button class="spx-alt" type="button" id="spxPractice">\ud83c\udf99 Practise aloud</button></div>'
  +'<div class="output" id="speechOut" style="display:none"></div><div class="spx-out" id="spxCards"></div></div>'
  +'<aside class="spx-side"><div class="spx-time"><h4>TIME PLAN</h4><div class="spx-limit" id="spxLimit"><button type="button" data-t="60">1 min</button><button type="button" data-t="90" class="on">90 s</button><button type="button" data-t="120">2 min</button><button type="button" data-t="180">3 min</button></div><div class="spx-bar" id="spxBar"></div><ul class="spx-legend" id="spxLegend"></ul></div><div class="spx-tip"><b>COACH TIP</b><span id="spxTip">'+TIPS[0]+'</span></div></aside></div></div>';
}
function words(s){return(s.trim().match(/\S+/g)||[]).length}
function val(id){var e=$(id);return e?e.value.trim():''}
function update(){
  var ids=['spCountry','spAgenda','spPosition','spEvidence','spSolution'],filled=ids.filter(function(i){return val(i)}).length,pct=Math.round(filled/ids.length*100);
  $('spxRing').style.setProperty('--p',pct);$('spxPct').textContent=pct+'%';
  document.querySelectorAll('.spx-card').forEach(function(c){var f=c.dataset.f.split(',');c.classList.toggle('done',f.every(function(i){return val(i)}))});
  ['spPosition','spEvidence','spSolution'].forEach(function(i){var w=$('wc_'+i);if(w)w.textContent=words(val(i))+' words'});
  var on=[val('spCountry')&&val('spAgenda'),val('spAgenda'),val('spPosition'),val('spEvidence'),val('spSolution'),true];
  $('spxBar').innerHTML=SEG.map(function(s,i){return'<i class="'+(on[i]?'on':'')+'" style="flex:'+s[1]+';background:'+s[2]+'"></i>'}).join('');
  $('spxLegend').innerHTML=SEG.map(function(s,i){var sec=Math.round(limit*s[1]),w=Math.round(sec*130/60);return'<li class="'+(on[i]?'on':'')+'"><i style="background:'+s[2]+'"></i><span>'+s[0]+'</span><b>'+sec+'s \u00b7 ~'+w+' words</b><small>'+s[3]+'</small></li>'}).join('');
}
function cards(){
  var raw=($('speechOut').textContent||'').replace(/\r/g,''),parts=raw.split(/\n\n(?=\d\. )/),head=parts.shift()||'';
  var meta={};head.split('\n').forEach(function(l){var m=/^(Delegation|Committee|Agenda):\s*(.*)$/.exec(l);if(m)meta[m[1]]=m[2]});
  var h='<div class="spx-head"><span><b>Delegation</b> \u00b7 '+esc(meta.Delegation||'')+'</span><span><b>Committee</b> \u00b7 '+esc(meta.Committee||'')+'</span><span><b>Agenda</b> \u00b7 '+esc(meta.Agenda||'')+'</span></div>';
  h+=parts.map(function(p,i){var lines=p.split('\n'),t=/^\d\.\s*(.*?)(?:\s*\(([^)]*)\))?$/.exec(lines[0])||[],title=t[1]||lines[0],pc=t[2]||'',body=esc(lines.slice(1).join('\n').trim()).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>'),c=SEG[i]?SEG[i][2]:'#6ea8ff';
    return'<div class="spx-sec" style="--c:'+c+';animation-delay:'+(i*.07)+'s"><h5>'+esc(title)+(pc?'<em>'+esc(pc)+'</em>':'')+'</h5><p>'+body+'</p></div>'}).join('');
  $('spxCards').innerHTML=h;var first=$('spxCards');if(first&&first.scrollIntoView)first.scrollIntoView({behavior:'smooth',block:'start'});
}
function wire(){
  document.querySelectorAll('.spx input,.spx textarea,.spx select').forEach(function(e){e.addEventListener('input',update);e.addEventListener('change',update)});
  document.querySelectorAll('.spx-chip').forEach(function(b){b.onclick=function(){var t=$(b.dataset.t),ins=b.dataset.ins;t.value=(t.value&&!/\s$/.test(t.value)?t.value+'\n':t.value)+ins;t.focus();t.setSelectionRange(t.value.length,t.value.length);update()}});
  $('spxLimit').onclick=function(e){var b=e.target.closest('button');if(!b)return;limit=+b.dataset.t;this.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});update()};
  $('spxGo').onclick=function(){if(typeof buildSpeech==='function')buildSpeech();cards();tipI=(tipI+1)%TIPS.length;$('spxTip').textContent=TIPS[tipI]};
  $('spxPractice').onclick=function(){if(typeof showTool==='function')showTool('speechcoach')};
  update();
}
var _st=window.showTool;
window.showTool=function(key,btn){
  var r=_st.apply(this,arguments);
  if(key==='speech'){var c=$('toolContent');if(c){c.innerHTML=page();wire()}}
  return r;
};
})();
