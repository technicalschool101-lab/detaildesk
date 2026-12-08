/* DetailDesk – 2D readable mode-of-action explainer with numbered references. */
(function(){
'use strict';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var R=window.REFS||{},M=window.MOAREF||{};
function refList(id){var m=M[id];if(!m)return {list:[],num:{}};var list=[],num={};m.steps.forEach(function(st){st[1].forEach(function(k){if(k!=='PENDING'&&R[k]&&!(k in num)){num[k]=list.length+1;list.push(k);}});});return {list:list,num:num};}
function cites(id,i,rl){var m=M[id];if(!m)return '';return m.steps[i][1].map(function(k){return k==='PENDING'?'<span class="cite pend">Reference pending</span>':(rl.num[k]?'<a class="cite" href="'+esc(R[k][2])+'" target="_blank" rel="noopener">'+rl.num[k]+'</a>':'');}).join('');}
function refsHtml(id){var rl=refList(id);if(!rl.list.length)return '<p class="r2-none">No verified references yet.</p>';
  return '<ol class="r2-refs">'+rl.list.map(function(k){var r=R[k];return '<li><a href="'+esc(r[2])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a><span>'+esc(r[1])+'</span></li>';}).join('')+'</ol>';}
/* ---- body map ---- */
var ORG={
 brain:'<ellipse cx="110" cy="33" rx="17" ry="12"/>',ear:'<circle cx="83" cy="42" r="5"/><circle cx="137" cy="42" r="5"/>',nose:'<ellipse cx="110" cy="48" rx="4" ry="6"/>',
 lungs:'<path d="M95 96c-12 4-18 22-17 44 1 10 8 14 16 10 6-3 7-14 7-30 0-14-1-26-6-24z"/><path d="M125 96c12 4 18 22 17 44-1 10-8 14-16 10-6-3-7-14-7-30 0-14 1-26 6-24z"/>',
 heart:'<path d="M112 122c-3-6-14-5-14 4 0 9 12 15 16 20 4-5 15-11 15-20 0-9-11-10-14-4z" transform="translate(0,2)"/>',
 liver:'<path d="M74 160c10-8 40-10 50-4 3 2 1 8-4 11-12 7-32 12-42 9-8-3-9-12-4-16z"/>',stomach:'<path d="M126 158c10-4 22 2 20 14-2 12-16 14-24 9-5-3-3-8 1-10 4-2 4-8 3-13z"/>',
 pancreas:'<rect x="100" y="181" width="36" height="7" rx="3.5"/>',
 gut:'<rect x="86" y="194" width="48" height="36" rx="12"/><path d="M92 204h36M92 212h36M92 220h36" fill="none" stroke-width="1.2"/>',
 kidney:'<ellipse cx="84" cy="188" rx="6" ry="10"/><ellipse cx="136" cy="188" rx="6" ry="10"/>',
 bladder:'<ellipse cx="110" cy="248" rx="10" ry="7"/>',uterus:'<path d="M101 228c0-8 18-8 18 0 0 7-5 11-9 13-4-2-9-6-9-13z"/>',ovary:'<circle cx="94" cy="229" r="4"/><circle cx="126" cy="229" r="4"/>',
 testis:'<ellipse cx="104" cy="270" rx="5" ry="6"/><ellipse cx="116" cy="270" rx="5" ry="6"/>',
 spine:'<rect x="107" y="70" width="6" height="168" rx="3"/>',
 bone:'<rect x="80" y="262" width="8" height="70" rx="4"/><rect x="132" y="262" width="8" height="70" rx="4"/><rect x="80" y="342" width="7" height="62" rx="3.5"/><rect x="133" y="342" width="7" height="62" rx="3.5"/><rect x="47" y="96" width="7" height="58" rx="3.5" transform="rotate(14 50 125)"/><rect x="166" y="96" width="7" height="58" rx="3.5" transform="rotate(-14 170 125)"/>',
 joint:'<circle cx="84" cy="337" r="7"/><circle cx="136" cy="337" r="7"/>',
 muscle:'<ellipse cx="85" cy="292" rx="12" ry="26"/><ellipse cx="135" cy="292" rx="12" ry="26"/>',
 nerve:'<path d="M110 70v170M104 240l-20 170M116 240l20 170M100 92l-48 110M120 92l48 110" fill="none" stroke-width="2.2"/>',
 vessel:'<path d="M112 140v100M112 240l-22 160M112 240l22 160M106 100l-44 100M118 100l44 100" fill="none" stroke-width="2.6"/>',
 blood:'<path d="M112 140v100M112 240l-22 160M112 240l22 160M106 100l-44 100M118 100l44 100" fill="none" stroke-width="2.6"/>',
 skin:'<path d="M110 14c16 0 27 12 27 28 0 10-5 18-11 23v10c18 2 36 8 40 16l14 62c2 8-8 10-11 3l-13-48-4 78c3 20 4 50 3 64l-4 90c0 8-12 8-13 0l-9-118h-6l-9 118c-1 8-13 8-13 0l-4-90c-1-14 0-44 3-64l-4-78-13 48c-3 7-13 5-11-3l14-62c4-8 22-14 40-16V65c-6-5-11-13-11-23 0-16 11-28 27-28z" fill="none" stroke-width="2.4"/>'};
var ORGNAME={brain:'Brain',ear:'Inner ear',nose:'Nose',lungs:'Lungs & airways',heart:'Heart',liver:'Liver',stomach:'Stomach',pancreas:'Pancreas',gut:'Intestine',kidney:'Kidneys',bladder:'Bladder',uterus:'Uterus',ovary:'Ovaries',testis:'Testes',spine:'Spinal cord',bone:'Bones',joint:'Joints',muscle:'Muscle',nerve:'Nerves',vessel:'Blood vessels',blood:'Blood',skin:'Skin'};
function bodySVG(orgs){var on={};(orgs||[]).forEach(function(o){on[o]=1;});
  var order=['skin','vessel','blood','nerve','spine','bone','muscle','joint','lungs','heart','liver','stomach','pancreas','kidney','gut','bladder','uterus','ovary','testis','brain','ear','nose'];
  return '<svg class="body2d" viewBox="0 0 220 420" role="img" aria-label="Body map highlighting '+esc((orgs||[]).map(function(o){return ORGNAME[o]||o;}).join(', '))+'">'+
   '<path class="sil" d="M110 14c16 0 27 12 27 28 0 10-5 18-11 23v10c18 2 36 8 40 16l14 62c2 8-8 10-11 3l-13-48-4 78c3 20 4 50 3 64l-4 90c0 8-12 8-13 0l-9-118h-6l-9 118c-1 8-13 8-13 0l-4-90c-1-14 0-44 3-64l-4-78-13 48c-3 7-13 5-11-3l14-62c4-8 22-14 40-16V65c-6-5-11-13-11-23 0-16 11-28 27-28z"/>'+
   order.map(function(k){if(k==='skin'&&!on.skin)return '';if((k==='vessel'||k==='blood')&&!on[k])return '';if(k==='nerve'&&!on.nerve)return '';return '<g class="org'+(on[k]?' on':'')+(k==='nerve'||k==='vessel'||k==='blood'||k==='skin'?' line':'')+'">'+ORG[k]+'</g>';}).join('')+'</svg>';}
/* ---- mechanism strip ---- */
function mech(p){var d=window.MOA&&MOA.data?MOA.data(p.id):null,o=d?d.o:{},t=d?d.type:'';var A='',Tg='',E='',act='block';
  if(t==='receptor'){A=o.lig;Tg=o.rec;E='Signal & response';}
  else if(t==='channel'){A=o.ion;Tg=o.rec;E='Cell response';}
  else if(t==='enzyme'){A=o.sub;Tg=o.enz;E=o.pro;act=o.mode==='assist'?'boost':'block';}
  else if(t==='bacteria'){A='Bacteria';Tg=o.fungus?'Bacteria & fungi':'Bacterial cell wall';E='Infection';}
  else if(t==='radicals'){A='Free radicals';Tg=o.cell||'Body cells';E='Oxidative damage';}
  else if(t==='nerve'){A='Nerve damage';Tg='Nerve endings & myelin';E='Pain signals';}
  else if(t==='bone'){A='Calcium + D3';Tg='Gut absorption';E='Bone mineral';act='boost';}
  else if(t==='vessel'){if(o.mode==='iron'){A='Iron';Tg='Red-cell production';E='Haemoglobin';act='boost';}else if(o.mode==='platelet'){A='Platelets';Tg='Plaque';E='Clot';}else{A='Histamine system';Tg='Inner ear';E='Vertigo';}}
  else if(t==='tube'){var mm={mucus:['Thick mucus','Airway','Obstruction','block'],probiotic:['Harmful microbes','Gut lining','Dysbiosis','block'],laxative:['Water','Colon','Soft stool','boost'],coat:['Acid & pepsin','Ulcer','Damage & pain','block'],crystal:['Acidic urine','Urinary tract','Burning','block'],wax:['Hard wax','Ear canal','Blockage','block']}[o.mode]||['','','','block'];A=mm[0];Tg=mm[1];E=mm[2];act=mm[3];}
  else if(t==='cells'){var mc={liver:['Toxins','Liver cells','Liver injury','block'],bile:['Bile acids','Liver & bile ducts','Bile flow','boost'],insulin:['Glucose','Pancreatic β-cells','Insulin release','boost'],lining:['Hormone','Endometrium','Mature lining','boost']}[o.mode];A=mc[0];Tg=mc[1];E=mc[2];act=mc[3];}
  else if(t==='kidney'){if(o.mode==='sglt2'){A='Filtered glucose';Tg='SGLT2 transporter';E='Reabsorption';}else{A='Salt & water';Tg='Na-K-2Cl pump';E='Fluid retention';}}
  var m=M[p.id];if(m&&m.target)Tg=m.target.length<46?m.target:Tg;
  return '<div class="mech '+act+'"><div class="mn a"><i></i><b>'+esc(A)+'</b></div><div class="ma a1"><span></span></div>'+
    '<div class="mn t"><i></i><b>'+esc(Tg)+'</b><em class="pill">'+esc(p.name)+'</em><u>'+(act==='boost'?'+':'✕')+'</u></div><div class="ma a2"><span></span></div>'+
    '<div class="mn e"><i></i><b>'+esc(E)+'</b></div></div>';}
function html(p){var m=M[p.id],d=window.MOA&&MOA.data?MOA.data(p.id):null;if(!m)return '';var rl=refList(p.id),fx=window.MOA&&MOA.fx?MOA.fx(p.id):'';
  return '<div class="m2d"><div class="m2-l">'+bodySVG(m.org)+'<div class="m2-site"><small>Acts on</small><b>'+esc(m.site)+'</b><small>Target</small><b>'+esc(m.target)+'</b></div></div>'+
   '<div class="m2-r"><div class="m2-h"><div><div class="moa-k">Mode of action · referenced</div><h2>'+esc(p.name)+'</h2><div class="moa-comp">'+esc(p.comp)+'</div></div></div>'+
   mech(p)+
   '<div class="m2-cards">'+m.steps.map(function(st,i){return '<div class="m2-card" data-k="'+i+'"><div class="m2-n">'+(i+1)+'</div><div><p>'+esc(st[0])+'</p><div class="m2-c">'+cites(p.id,i,rl)+'</div></div></div>';}).join('')+'</div>'+
   '<div class="m2-ctl"><div class="m2-dots">'+m.steps.map(function(s,i){return '<button data-k2="'+i+'" aria-label="Step '+(i+1)+'"></button>';}).join('')+'</div><button data-m2play>Pause</button>'+(fx?'<span class="m2-fx">'+esc(fx)+'</span>':'')+'</div>'+
   '<details class="m2-ref" open><summary>References ('+rl.list.length+')</summary>'+refsHtml(p.id)+'</details>'+
   (d&&d.uses?'<div class="moa-uses"><div>Indications (company VA; see references)</div>'+d.uses.map(function(u){return '<span>'+esc(u)+'</span>';}).join('')+'</div>':'')+
   '<div class="moa-note">Simplified illustration for discussion with healthcare professionals. Check each claim against the cited source and your company’s approved material.</div></div></div>';}
var cur=null;
function start(el,p){stop();var box=el.querySelector('.m2d');if(!box)return;var n=M[p.id].steps.length,st={k:0,play:true,t0:performance.now(),off:0},DUR=6000;
  function set(k){st.k=k;box.className='m2d s'+k;$$(box,'.m2-card').forEach(function(c,i){c.classList.toggle('on',i===k);c.classList.toggle('dn',i<k);});$$(box,'[data-k2]').forEach(function(b,i){b.classList.toggle('on',i===k);});}
  function $$(r,s){return Array.prototype.slice.call(r.querySelectorAll(s));}
  set(0);var tm=setInterval(function(){if(!st.play)return;var e=performance.now()-st.t0;var k=Math.floor(e/DUR)%n;if(k!==st.k)set(k);var bar=box.querySelector('.m2-dots .on');if(bar)bar.style.setProperty('--p',((e%DUR)/DUR*100).toFixed(1)+'%');},120);
  box.onclick=function(e){var b=e.target.closest('[data-k2],[data-m2play],.m2-card');if(!b)return;
    if(b.hasAttribute('data-m2play')){st.play=!st.play;b.textContent=st.play?'Pause':'Play';if(st.play)st.t0=performance.now()-st.k*DUR;return;}
    var k=+(b.getAttribute('data-k2')||b.getAttribute('data-k'));st.t0=performance.now()-k*DUR;set(k);};
  cur={tm:tm};}
function stop(){if(cur){clearInterval(cur.tm);cur=null;}}
function shareText(p){var m=M[p.id];if(!m)return '';var rl=refList(p.id);
  return '*'+p.name+'* ('+p.comp+')\n\n*How it works*\n'+m.steps.filter(function(s){return s[1].indexOf('PENDING')<0;}).map(function(s,i){return (i+1)+'. '+s[0]+' '+s[1].filter(function(k){return rl.num[k];}).map(function(k){return '['+rl.num[k]+']';}).join('');}).join('\n')+
   '\n\n*References*\n'+rl.list.map(function(k,i){return '['+(i+1)+'] '+R[k][0]+'. '+R[k][1]+'. '+R[k][2];}).join('\n');}
window.MOA2D={has:function(id){return !!M[id];},html:html,start:start,stop:stop,refsHtml:refsHtml,refList:refList,cites:cites,shareText:shareText,data:function(id){return M[id];}};
})();
