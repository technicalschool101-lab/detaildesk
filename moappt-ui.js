/* PPT-style MoA deck player. Needs moappt.js (data), refs.js (REFS), products.js. */
(function(){
if(!window.MOAPPT)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var LAY={m:['bladder','bone','brain','ear','gut','heart','joint','kidney','liver','lungs','muscle','nerve','nose','pancreas','skin','spine','stomach','testis','vessel'],f:['bladder','bone','brain','gut','heart','kidney','liver','lungs','ovary','skin','uterus','vessel']};
var ONAME={blood:'Blood',vessel:'Blood vessels',nerve:'Nerves',spine:'Spinal cord',brain:'Brain',bone:'Bones',joint:'Joints',lungs:'Lungs & airways',nose:'Nose',stomach:'Stomach',gut:'Intestine',liver:'Liver',kidney:'Kidneys',bladder:'Bladder',heart:'Heart',pancreas:'Pancreas',skin:'Skin',ear:'Inner ear',uterus:'Uterus',ovary:'Ovaries',testis:'Testis',muscle:'Muscle'};
function body(o){var k=o==='blood'?'vessel':o,set=(k==='uterus'||k==='ovary')?'f':'m';if(LAY[set].indexOf(k)<0)k='vessel';
  return '<div class="pp-body"><img src="anat/base_'+set+'.webp" alt=""><img class="h" src="anat/hl_'+set+'_'+k+'.webp" alt="'+esc(ONAME[o]||o)+'"></div>';}
/* ---- motion graphics (SVG + CSS keyframes) ---- */
function mg(fx,t,e){var T='<text x="160" y="172" class="mg-t">'+esc(t)+'</text>',E='<text x="160" y="24" class="mg-e">'+esc(e)+'</text>',pill='<g class="mg-pill"><rect x="-17" y="-8" width="34" height="16" rx="8"/><rect x="0" y="-8" width="17" height="16" rx="0" class="r"/></g>';
  var s='';
  if(fx==='block'||fx==='boost'){s='<rect x="20" y="104" width="280" height="22" rx="6" class="mg-mem"/><path d="M140 104v-30h10v18h20v-18h10v30z" class="mg-rec"/>'+pill.replace('mg-pill','mg-pill dock')+
     (fx==='block'?'<g class="mg-x"><circle cx="160" cy="62" r="15"/><path d="M153 55l14 14M167 55l-14 14"/></g><g class="mg-sig stop"><circle cx="160" cy="140" r="4"/><circle cx="160" cy="152" r="4"/></g>':
      '<g class="mg-plus"><circle cx="160" cy="62" r="15"/><path d="M160 54v16M152 62h16"/></g><g class="mg-sig go"><circle cx="150" cy="140" r="4"/><circle cx="170" cy="146" r="4"/><circle cx="160" cy="156" r="4"/></g>');}
  else if(fx==='kill'){s='<g class="mg-bug"><rect x="110" y="70" width="100" height="44" rx="22"/><path d="M130 92h60" class="dna"/><path class="crack" d="M170 70l-8 14 10 6-6 14"/></g>'+[0,1,2,3].map(function(i){return '<circle class="mg-dot d'+i+'" cx="40" cy="'+(70+i*14)+'" r="5"/>';}).join('');}
  else if(fx==='coat'){s='<path d="M20 120h100q40 30 80 0h100v30H20z" class="mg-tis"/><path d="M120 120q40 30 80 0" class="mg-ulc"/><path d="M110 118q50 40 100 0" class="mg-coat"/>';}
  else if(fx==='flush'){s='<path d="M30 70h260v50H30z" class="mg-tube"/>'+[0,1,2,3,4].map(function(i){return '<circle class="mg-drop q'+i+'" cx="50" cy="95" r="6"/>';}).join('')+'<path d="M270 95l20 0m-8-8l8 8-8 8" class="mg-arr"/>';}
  else if(fx==='thin'){s=[0,1,2,3,4,5].map(function(i){return '<circle class="mg-muc m'+i+'" cx="'+(140+(i%3)*20)+'" cy="'+(82+Math.floor(i/3)*20)+'" r="16"/>';}).join('')+pill.replace('mg-pill','mg-pill hit');}
  else if(fx==='relax'){s='<g class="mg-air"><circle cx="160" cy="96" r="44" class="wall"/><circle cx="160" cy="96" r="14" class="lum"/></g>'+pill.replace('mg-pill','mg-pill dock2');}
  else if(fx==='feed'){s='<rect x="100" y="66" width="120" height="60" rx="14" class="mg-cell"/><rect x="100" y="66" width="120" height="60" rx="14" class="mg-fill"/>'+[0,1,2,3,4].map(function(i){return '<circle class="mg-nut n'+i+'" cx="30" cy="'+(70+i*12)+'" r="5"/>';}).join('');}
  else if(fx==='numb'){s='<path d="M60 96h120l20-20 20 40 20-20h40" class="mg-nrv"/><path d="M200 50l-10 22h12l-10 22" class="mg-bolt"/><g class="mg-snow"><path d="M160 60v30M147 68l26 14M173 68l-26 14"/></g>';}
  else {s='<rect x="110" y="70" width="100" height="56" rx="16" class="mg-cell"/><path d="M90 98a70 70 0 0 1 140 0" class="mg-shield"/>'+[0,1,2].map(function(i){return '<circle class="mg-rad r'+i+'" cx="'+(110+i*50)+'" cy="20" r="6"/>';}).join('');}
  return '<svg viewBox="0 0 320 180" class="mg mg-'+fx+'" role="img" aria-label="'+esc(t+' → '+e)+'">'+E+s+T+'</svg>';}
function refs(keys){var R=window.REFS||{};return keys.filter(function(k){return R[k];}).map(function(k){return R[k];});}
function build(p){var d=MOAPPT.deck(p.id);if(!d)return null;var ing=d.i.map(function(k){var x=MOAPPT.ing(k);return x?{k:k,x:x}:null;}).filter(Boolean),S=[];
  var parts=String(p.comp||'').split(/\s*\+\s*|,\s*(?![^()]*\))/).filter(function(s){return s.trim();});
  S.push({d:3800,h:'<div class="pp pp-title"><div class="pp-orb a"></div><div class="pp-orb b"></div><div class="pp-k a1">Mode of action</div><h1 class="a2">'+esc(p.name)+'</h1><div class="pp-use a3">'+esc(p.use||'')+'</div>'+(p.pages&&p.pages[0]?'<img class="pp-va a4" src="vt/'+('0'+p.pages[0]).slice(-2)+'.jpg" alt="">':'')+'</div>'});
  S.push({d:2600+parts.length*650,h:'<div class="pp pp-combo"><div class="pp-k a1">Composition</div><h2 class="a1">'+esc(p.name)+'</h2><div class="pp-pills">'+parts.map(function(s,i){return '<span class="pp-pill" style="animation-delay:'+(0.5+i*.55).toFixed(2)+'s">'+esc(s.trim())+'</span>';}).join('')+'</div>'+
    '<p class="pp-why" style="animation-delay:'+(0.7+parts.length*.55).toFixed(2)+'s">'+esc(d.w)+'</p>'+((d.m||[]).length?'<div class="pp-src" style="animation-delay:'+(1+parts.length*.55).toFixed(2)+'s">Composition info cross-checked with '+d.m.map(function(m){return '<a href="'+MOAPPT.m1(m)+'" target="_blank" rel="noopener">Tata 1mg</a>';}).join(', ')+'</div>':'')+'</div>'});
  ing.forEach(function(g,i){var x=g.x,rs=refs(x.r);
    S.push({d:9500,h:'<div class="pp pp-ing">'+body(x.o)+'<div class="pp-r"><div class="pp-k a1">Ingredient '+(i+1)+' of '+ing.length+' · acts on '+esc(ONAME[x.o]||x.o)+'</div><h2 class="a1">'+esc(x.n)+'</h2><span class="pp-cls a2">'+esc(x.c)+'</span>'+
      '<div class="pp-mg a2">'+mg(x.fx,x.t,x.e)+'</div><p class="pp-how a3">'+esc(x.h)+'</p>'+
      '<div class="pp-refs a4">'+(rs.length?rs.map(function(r){return '<a href="'+esc(r[2])+'" target="_blank" rel="noopener">'+esc(r[1])+': '+esc(r[0])+'</a>';}).join(''):'<span class="pend">Reference pending — add company literature</span>')+(x.m?'<a href="'+MOAPPT.m1(x.m)+'" target="_blank" rel="noopener">Tata 1mg: salt information</a>':'')+'</div></div></div>'});});
  if(ing.length>1)S.push({d:3000+ing.length*1200,h:'<div class="pp pp-tog"><div class="pp-k a1">Working together</div><h2 class="a1">'+esc(p.name)+'</h2><div class="pp-grid">'+ing.map(function(g,i){return '<div class="pp-card" style="animation-delay:'+(0.4+i*.8).toFixed(1)+'s"><b>'+esc(g.x.n)+'</b><span>'+esc(g.x.t)+'</span><i>→ '+esc(g.x.e)+'</i></div>';}).join('')+'</div>'+
    '<p class="pp-why" style="animation-delay:'+(0.6+ing.length*.8).toFixed(1)+'s">'+esc(d.w)+'</p>'+(window.MOA&&MOA.fx(p.id)?'<div class="pp-res" style="animation-delay:'+(1.1+ing.length*.8).toFixed(1)+'s">'+esc(MOA.fx(p.id))+'</div>':'')+'</div>'});
  var seen={},all=[];ing.forEach(function(g){g.x.r.forEach(function(k){if(!seen[k]){seen[k]=1;all.push(k);}});});
  var mr=window.MOAREF&&MOAREF[p.id];if(mr)mr.steps.forEach(function(s){(s[1]||[]).forEach(function(k){if(k!=='PENDING'&&!seen[k]){seen[k]=1;all.push(k);}});});
  var rr=refs(all);
  S.push({d:0,h:'<div class="pp pp-ev"><div class="pp-k a1">Evidence &amp; references</div><h2 class="a1">'+esc(p.name)+'</h2><ol class="pp-list">'+rr.map(function(r,i){return '<li style="animation-delay:'+(0.3+i*.25).toFixed(2)+'s"><a href="'+esc(r[2])+'" target="_blank" rel="noopener"><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></a></li>';}).join('')+'</ol>'+
    '<div class="pp-note">Educational summary written from the sources listed. Check claims against your company’s approved material before detailing.</div></div>'});
  return S;}
var cur=null;
function html(p){var S=build(p);if(!S)return '';return '<div class="ppt"><div class="pp-stage"></div><div class="pp-bar"><button data-pp="prev" aria-label="Previous">‹</button><button data-pp="play" class="pl">Pause</button><button data-pp="next" aria-label="Next">›</button><div class="pp-dots">'+S.map(function(_,i){return '<i data-pi="'+i+'"></i>';}).join('')+'</div><div class="pp-prog"><b></b></div></div></div>';}
function stop(){if(cur){clearTimeout(cur.t);cancelAnimationFrame(cur.r);}cur=null;}
function start(el,p){stop();var box=el.querySelector('.ppt');if(!box)return;var S=build(p),stg=box.querySelector('.pp-stage'),dots=box.querySelectorAll('.pp-dots i'),pb=box.querySelector('.pp-prog b'),pl=box.querySelector('[data-pp="play"]');
  var c={i:-1,play:true,S:S,t0:0,t:0,r:0};cur=c;
  function show(i){if(cur!==c)return;i=Math.max(0,Math.min(S.length-1,i));c.i=i;stg.innerHTML=S[i].h;Array.prototype.forEach.call(dots,function(d,j){d.classList.toggle('on',j===i);d.classList.toggle('dn',j<i);});c.t0=performance.now();sched();}
  function sched(){clearTimeout(c.t);if(c.play&&S[c.i].d&&c.i<S.length-1)c.t=setTimeout(function(){show(c.i+1);},S[c.i].d);}
  function tick(){if(cur!==c)return;var d=S[c.i]&&S[c.i].d;pb.style.width=(d&&c.play?Math.min(100,(performance.now()-c.t0)/d*100):c.i===S.length-1?100:0).toFixed(1)+'%';c.r=requestAnimationFrame(tick);}
  c.go=function(a){if(a==='prev')show(c.i-1);else if(a==='next')show(c.i+1);else if(a==='play'){c.play=!c.play;pl.textContent=c.play?'Pause':'Play';if(c.play&&c.i===S.length-1)show(0);else{c.t0=performance.now();sched();}}else show(+a);};
  box.onclick=function(e){var b=e.target.closest('[data-pp],[data-pi]');if(e.target.closest('a'))return;if(b){e.stopPropagation();c.go(b.getAttribute('data-pp')||b.getAttribute('data-pi'));return;}if(e.target.closest('.pp-stage'))c.go('next');};
  show(0);tick();}
window.MOAPPTUI={has:function(id){return MOAPPT.has(id);},html:html,start:start,stop:stop};
})();
