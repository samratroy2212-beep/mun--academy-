/* MUN Academy · Right of Reply (RTR) tab for Procedures: explainer, script builder, practice quiz. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})};

/* extra row in the Points table */
try{proc.points.rows.push(['Right of Reply','A request to answer a statement that directly offended your country\u2019s dignity, sovereignty or good name (not a mere policy disagreement). See the \u201cRight of reply\u201d tab.'])}catch(e){}

var css='.ror h3{margin:22px 0 8px}.ror-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0}.ror-box{border:1px solid #d7e3e6;border-radius:14px;padding:16px 18px;background:#fff}.ror-box.yes{border-top:4px solid #1b9a6b}.ror-box.no{border-top:4px solid #d1495b}.ror-box h4{margin:0 0 8px;font-size:15px}.ror-box ul{margin:0;padding-left:18px;line-height:1.6}'
+'.ror-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}.ror-form label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700}.ror-form .full{grid-column:1/-1}.ror-form input,.ror-form select,.ror-form textarea{font:inherit;font-weight:400;padding:10px 12px;border:1px solid #c5d6da;border-radius:10px;background:#fff}.ror-form textarea{min-height:64px;resize:vertical}'
+'.ror-out{border:1px solid #c5d6da;border-left:5px solid var(--gold,#c9a227);border-radius:0 14px 14px 0;background:#fffdf6;padding:16px 18px;margin-top:12px;line-height:1.7}.ror-out p{margin:0 0 10px}.ror-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}.ror-pill{font-size:12px;font-weight:800;border-radius:99px;padding:5px 11px;background:#e6f6ee;color:#0d6b49}.ror-pill.warn{background:#fff1d6;color:#8a5a00}'
+'.ror-btn{border:0;border-radius:10px;padding:10px 15px;font-weight:800;cursor:pointer;background:var(--teal,#0f766e);color:#fff}.ror-btn.alt{background:#e8f0f2;color:#17384a}.ror-btn:hover{filter:brightness(1.08)}'
+'.ror-q{border:1px solid #d7e3e6;border-radius:14px;padding:15px 17px;margin:10px 0;background:#fff}.ror-q p{margin:0 0 10px;font-weight:600}.ror-q .row{display:flex;gap:8px;flex-wrap:wrap}.ror-q .fb{margin-top:10px;font-size:14px;line-height:1.55;display:none}.ror-q.done .fb{display:block}.ror-q.ok{border-color:#1b9a6b;background:#f2fbf6}.ror-q.bad{border-color:#d1495b;background:#fff5f6}.ror-score{font-weight:800;margin:8px 0}'
+'@media(max-width:700px){.ror-two,.ror-form{grid-template-columns:1fr}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var OFFENCES={
 insult:{label:'Personal insult to the government or people',r:[
  '{me} firmly rejects the language directed at its government and people. Remarks of this kind are incompatible with the mutual respect that the sovereign equality of all members, recognised in Article 2(1) of the UN Charter, requires.',
  '{me} cannot accept insulting language about its leadership and citizens. Respect between sovereign equals is the basis of diplomacy and of Article 2(1) of the Charter.']},
 facts:{label:'False or distorted statement about your country',r:[
  'The claim made by the delegation of {other} is factually incorrect. {me} asks that the record reflect the following: {fact}.',
  '{me} must correct the record. The statement made does not reflect the facts, which are these: {fact}.']},
 sov:{label:'Challenge to your sovereignty or territory',r:[
  '{me} categorically rejects any suggestion that questions its sovereignty or territorial integrity, which are protected by Article 2(1) and Article 2(4) of the UN Charter.',
  '{me} does not accept any claim that undermines its territorial integrity or political independence, principles at the heart of Article 2(4) of the Charter.']},
 accuse:{label:'Serious accusation without evidence',r:[
  '{me} rejects these unsubstantiated accusations. Allegations of such seriousness should rest on verified evidence and be addressed through impartial mechanisms, not through rhetoric in this chamber.',
  '{me} finds the accusations made unsupported by evidence. Claims of this gravity deserve verified sources and fair process, and we ask the delegation to provide them.']},
 stereo:{label:'Offensive stereotype or discriminatory remark',r:[
  '{me} rejects the stereotype expressed by the delegation of {other}. It misrepresents our people and has no place in respectful diplomatic debate.',
  '{me} cannot let a remark that stereotypes our people stand. Such language undermines the dignity and equality on which this body is built.']}
};
var TONES={
 formal:{open:'Honourable Chair, distinguished delegates. The delegation of {me} exercises its right of reply in response to the statement of the delegation of {other}.',close:'{me} remains committed to constructive dialogue and asks that debate return to the substance of the agenda item. Thank you, Chair.'},
 dipl:{open:'Thank you, Chair. {me} wishes to exercise its right of reply to the remarks of the esteemed delegate of {other}.',close:'We value cooperation with {other} and invite the delegation to continue the discussion on that constructive basis. Thank you, Chair.'},
 firm:{open:'Chair, {me} must exercise its right of reply. The remarks of the delegation of {other} cannot stand unanswered.',close:'We ask the delegation of {other} to withdraw the remark. {me} stays ready to work together on the substance of this agenda item. Thank you, Chair.'}
};
var SCEN=[
 ['A delegate calls your government \u201ca pack of liars\u201d in their speech.',true,'Yes. A personal insult to a government is exactly what the right of reply is for. Keep your response short and dignified.'],
 ['A delegate criticises your country\u2019s energy policy and says it should do more.',false,'No. This is a policy disagreement. Answer it in your own speech, a point of information or in caucus, not with a right of reply.'],
 ['A delegate states, wrongly, that your country invaded its neighbour.',true,'Yes. A serious false claim about your country harms its good name. Correct the record with a verified fact and a source.'],
 ['A delegate says your amendment is weak and badly drafted.',false,'No. Criticism of your proposal is normal debate. Defend the amendment when you next speak.'],
 ['A delegate makes a joke that relies on a stereotype about your nation\u2019s people.',true,'Yes. A stereotype about your people offends national dignity. Reject it calmly and move on.'],
 ['A delegate mispronounces your country\u2019s name once, by accident.',false,'No. This is not an offence. If it really bothers you, a polite word to the delegate afterwards is enough.']
];

function words(t){return(t.trim().match(/\S+/g)||[]).length}
function build(variant){
  var me=($('rorMe').value.trim())||'[Your country]',other=($('rorOther').value.trim())||'[Other country]';
  var off=OFFENCES[$('rorOff').value],tone=TONES[$('rorTone').value],quote=$('rorQuote').value.trim(),fact=$('rorFact').value.trim()||'[insert your verified fact and its source]';
  var fill=function(s){return s.replace(/\{me\}/g,me).replace(/\{other\}/g,other).replace(/\{fact\}/g,fact)};
  var parts=[fill(tone.open)];
  if(quote)parts.push('In particular, '+me+' notes the remark that \u201c'+quote+'\u201d.');
  parts.push(fill(off.r[variant%off.r.length]));
  parts.push(fill(tone.close));
  return parts;
}
var variant=0;
function render(){
  var parts=build(variant),all=parts.join(' '),w=words(all),sec=Math.round(w/2.2);
  $('rorOut').innerHTML=parts.map(function(p){return'<p>'+esc(p)+'</p>'}).join('');
  var long=w>95;
  $('rorMeta').innerHTML='<span class="ror-pill'+(long?' warn':'')+'">'+w+' words \u00b7 about '+sec+' seconds</span><span style="font-size:13px;color:#4b6573">'+(long?'Too long for most conferences. Trim the quote or fact.':'Good length. Most chairs want it under about a minute.')+'</span>';
  $('rorText').value=all;
}
var score={a:0,c:0};
function wire(){
  ['rorMe','rorOther','rorOff','rorTone','rorQuote','rorFact'].forEach(function(id){$(id).addEventListener('input',function(){variant=0;render()});$(id).addEventListener('change',function(){variant=0;render()})});
  $('rorRemix').onclick=function(){variant++;render()};
  $('rorCopy').onclick=function(){var t=$('rorText').value,b=$('rorCopy');var done=function(){b.textContent='Copied \u2713';setTimeout(function(){b.textContent='Copy script'},1500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){$('rorText').select();document.execCommand('copy');done()});else{$('rorText').select();document.execCommand('copy');done()}};
  document.querySelectorAll('#rorQuiz .ror-q').forEach(function(q){q.querySelectorAll('button').forEach(function(b){b.onclick=function(){
    if(q.classList.contains('done'))return;var want=q.dataset.ans==='1',got=b.dataset.v==='1',ok=want===got;
    q.classList.add('done',ok?'ok':'bad');score.a++;if(ok)score.c++;
    q.querySelector('.fb').innerHTML='<b>'+(ok?'Correct. ':'Not quite. ')+'</b>'+esc(q.dataset.why);
    $('rorScore').textContent='Score: '+score.c+' / '+score.a+' answered'+(score.a===SCEN.length?' \u2014 '+(score.c>=5?'excellent judgement.':score.c>=3?'good, review the ones you missed.':'re-read the \u201cWhen to use it\u201d box and try again.'):'')}})});
  $('rorReset').onclick=function(){score={a:0,c:0};document.querySelectorAll('#rorQuiz .ror-q').forEach(function(q){q.classList.remove('done','ok','bad')});$('rorScore').textContent='Score: 0 / 0 answered'};
  render();
}
function page(){
  var opts=Object.keys(OFFENCES).map(function(k){return'<option value="'+k+'">'+OFFENCES[k].label+'</option>'}).join('');
  var quiz=SCEN.map(function(s){return'<div class="ror-q" data-ans="'+(s[1]?1:0)+'" data-why="'+esc(s[2])+'"><p>'+esc(s[0])+'</p><div class="row"><button class="ror-btn" data-v="1">Use right of reply</button><button class="ror-btn alt" data-v="0">Don\u2019t use it</button></div><div class="fb"></div></div>'}).join('');
  return'<div class="ror"><h2>Right of reply</h2><p>The right of reply lets a delegation answer a statement that <b>offended its country</b>: an insult, a false claim about it, or a challenge to its sovereignty. It protects your country\u2019s dignity and good name. It is <b>not</b> a way to argue with a policy you dislike.</p>'
  +'<div class="callout gold-callout"><b>In real UN practice.</b> In the General Assembly the President may grant a right of reply (rule 73 in plenary, rule 115 in committees). Under the Assembly\u2019s streamlining rules, delegations should use it at the end of the day, with at most two interventions per item, the first up to 10 minutes and the second up to 5. MUN conferences usually make it far shorter, often 30 to 60 seconds, so <b>always check your own rules of procedure</b>.</div>'
  +'<div class="ror-two"><div class="ror-box yes"><h4>\u2705 When to use it</h4><ul><li>Your government or people were insulted</li><li>A serious false claim was made about your country</li><li>Your sovereignty or territorial integrity was challenged</li><li>A stereotype or discriminatory remark targeted your nation</li></ul></div><div class="ror-box no"><h4>\u274c When NOT to use it</h4><ul><li>You simply disagree with a policy or argument</li><li>Your draft or amendment was criticised</li><li>You want extra speaking time</li><li>The remark was a small slip or mispronunciation</li></ul></div></div>'
  +'<h3>How to do it</h3><ol><li><b>Wait</b> for the speaker to finish. Never interrupt.</li><li><b>Signal the Chair</b> using your conference\u2019s method, usually raising your placard and saying \u201cRight of reply.\u201d</li><li><b>Wait for the Chair\u2019s decision.</b> The Chair decides whether it is granted and when, sometimes at the end of the session.</li><li><b>Reject, correct, close.</b> Reject the remark, correct the facts, then return to constructive debate.</li><li><b>Stay short and calm.</b> Replying to the reply is usually not allowed, so make your one intervention count.</li></ol>'
  +'<h3>Script builder</h3><p>Fill in the details and get a ready-to-edit reply. Always check any fact you add before you say it.</p>'
  +'<div class="ror-form"><label>Your country<input id="rorMe" value="" placeholder="e.g. Brazil"></label><label>Country that offended you<input id="rorOther" value="" placeholder="e.g. Argentina"></label><label>What kind of offence?<select id="rorOff">'+opts+'</select></label><label>Tone<select id="rorTone"><option value="formal">Formal</option><option value="dipl">Diplomatic</option><option value="firm">Firm</option></select></label><label class="full">What was said (optional, short)<input id="rorQuote" placeholder="e.g. your government hides the truth"></label><label class="full">Correct fact and source (for false statements)<textarea id="rorFact" placeholder="e.g. no military action was taken, as stated in the committee report"></textarea></label></div>'
  +'<div class="ror-out" id="rorOut"></div><div class="ror-meta" id="rorMeta"></div><textarea id="rorText" style="position:absolute;left:-9999px" aria-hidden="true"></textarea><div class="ror-meta"><button class="ror-btn" id="rorCopy">Copy script</button><button class="ror-btn alt" id="rorRemix">Rephrase</button></div>'
  +'<h3>Practice: should you reply?</h3><div id="rorQuiz">'+quiz+'</div><div class="ror-score" id="rorScore">Score: 0 / 0 answered</div><button class="ror-btn alt" id="rorReset">Reset quiz</button>'
  +'<div class="callout gold-callout" style="margin-top:22px"><b>Conference rule reminder:</b> The name of this point, who may use it, the time limit and whether it needs a written request all differ between conferences. Read your rules of procedure before the session.</div></div>';
}
var _sp=window.showProc;
window.showProc=function(key,btn){
  if(key!=='reply')return _sp.apply(this,arguments);
  var c=$('procContent');if(!c)return;score={a:0,c:0};variant=0;c.innerHTML=page();
  document.querySelectorAll('#view-procedures .side button').forEach(function(b){b.classList.remove('active')});
  if(btn)btn.classList.add('active');else{var b=[].find.call(document.querySelectorAll('#view-procedures .side button'),function(x){return/right of reply/i.test(x.textContent)});if(b)b.classList.add('active')}
  wire();
};
})();
