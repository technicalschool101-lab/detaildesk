/* DetailDesk – single-page animated MoA explainer (one slide after the VA page).
   Data: moappt.js (ingredients), refs.js (REFS). Anatomy: anat/*.webp (BodyParts3D / HuBMAP, CC BY 4.0). */
(function(){
if(!window.MOAPPT)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var LAY={m:['bladder','bone','brain','ear','gut','heart','joint','kidney','liver','lungs','muscle','nerve','nose','pancreas','skin','spine','stomach','testis','vessel'],f:['bladder','bone','brain','gut','heart','kidney','liver','lungs','ovary','skin','uterus','vessel']};
var ON={blood:'Blood',vessel:'Blood vessels',nerve:'Nerves',spine:'Spinal cord',brain:'Brain',bone:'Bones',joint:'Joints',lungs:'Lungs',nose:'Nose',stomach:'Stomach',gut:'Intestine',liver:'Liver',kidney:'Kidneys',bladder:'Bladder',heart:'Heart',pancreas:'Pancreas',skin:'Skin',ear:'Inner ear',uterus:'Uterus',ovary:'Ovaries',testis:'Testis',muscle:'Muscle'};
var LANE=2.4; /* seconds per ingredient */
/* ---------- object graphics, viewBox 0 0 300 90 ---------- */

function mem(){var s='<g class="o-mem">';for(var x=112;x<300;x+=12)s+='<circle cx="'+x+'" cy="70" r="4"/><circle cx="'+x+'" cy="84" r="4"/>';return s+'<rect x="106" y="73" width="194" height="8" class="t"/></g>';}
function rec(){return '<g class="o-rec"><path d="M166 76v-26q0-10 8-10h4v20h12v-20h4q8 0 8 10v26z"/><circle cx="184" cy="64" r="3" class="dot"/></g>';}
var ICON={zinc:'Zn²⁺',calcium:'Ca²⁺',magnesium:'Mg²⁺',iron:'Fe²⁺',citrate:'Citrate',mom:'Mg(OH)₂',paraffin:'Oil',k2:'K2',mecobalamin:'B12',multivit:'Vit',antiox:'AOX',lycopene:'Lyc',lola:'LOLA',ketoanalogue:'KA',sucralfate:'Al-gel',probiotic:'Pro',serratio:'Enz',acebrophylline:'ABP'};
function DRUG(k){var M=window.MOLS||{};
  if(M[k])return {st:'<g class="o-mol"><rect x="0" y="1" width="106" height="74" rx="14" class="bg"/><image href="mol/'+k+'.svg" xlink:href="mol/'+k+'.svg" x="1" y="2" width="104" height="71"/><text x="53" y="86" class="fm">'+esc(M[k][0])+'</text></g>',mv:'<image href="mol/'+k+'.svg" xlink:href="mol/'+k+'.svg" x="-18" y="-12" width="36" height="25"/>'};
  var t=ICON[k]||'Rx';return {st:'<g class="o-mol"><circle cx="49" cy="40" r="28" class="ion"/><circle cx="40" cy="30" r="8" class="hi"/><text x="49" y="46" class="ic">'+esc(t)+'</text></g>',mv:'<circle r="9" class="ion"/><text y="3.5" class="ic sm">'+esc(t)+'</text>'};}
function G(fx,k){var s='',dr=DRUG(k),PILL='<g class="o-pill">'+dr.mv+'</g>';
 if(fx==='block'||fx==='boost'){s=mem()+rec()+
   '<g class="o-lig">'+[0,1,2].map(function(i){return '<circle class="l'+i+'" cx="'+(196+i*22)+'" cy="8" r="5"/>';}).join('')+'</g>'+PILL.replace('o-pill','o-pill to-rec')+
   (fx==='block'?'<g class="o-lock"><rect x="176" y="18" width="16" height="12" rx="2"/><path d="M179 18v-4a5 5 0 0 1 10 0v4"/></g>':'<g class="o-wave"><circle cx="184" cy="78" r="10"/><circle cx="184" cy="78" r="10" class="w2"/><circle cx="184" cy="78" r="10" class="w3"/></g><g class="o-plus"><circle cx="184" cy="24" r="9"/><path d="M184 19v10M179 24h10"/></g>');}
 else if(fx==='kill'){s='<g class="o-bug"><rect x="150" y="26" width="90" height="38" rx="19" class="wall"/><rect x="156" y="31" width="78" height="28" rx="14" class="cyt"/><path d="M168 45q8-8 16 0t16 0 16 0" class="dna"/><path d="M240 45q14 -10 24 4t20 -2" class="fl"/></g>'+
   '<g class="o-frag"><path d="M150 40l-8-6M195 26l4-9M238 40l9-4M190 64l-2 9M165 60l-8 6"/></g>'+[0,1,2,3,4].map(function(i){return '<circle class="o-shot s'+i+'" cx="100" cy="'+(26+i*9)+'" r="3.5"/>';}).join('');}
 else if(fx==='coat'){s='<path d="M0 58q30-8 60 0t60 0h20q30 26 60 0h40q30-8 60 0v32H0z" class="o-tis"/><path d="M140 58q30 26 60 0" class="o-ulc"/>'+
   [0,1,2].map(function(i){return '<path class="o-acid a'+i+'" d="M'+(150+i*20)+' 6q4 7 0 10q-4-3 0-10z"/>';}).join('')+'<path d="M128 56q42 36 84 0" class="o-gel"/>';}
 else if(fx==='flush'){s='<rect x="104" y="22" width="190" height="40" rx="20" class="o-tub"/><g class="o-pump"><rect x="150" y="14" width="18" height="16" rx="4"/></g>'+
   [0,1,2,3,4,5].map(function(i){return '<circle class="o-h2o w'+i+'" cx="118" cy="'+(36+(i%3)*6)+'" r="'+(i%2?4:5)+'"/>';}).join('')+'<path d="M262 42h26m-8-8l8 8-8 8" class="o-out"/>'+PILL.replace('o-pill','o-pill to-pump');}
 else if(fx==='thin'){s='<g class="o-net"><path d="M140 30l30 18 30-16 26 22-30 14-28-10-24 12z"/></g>'+[[140,30],[170,48],[200,32],[226,54],[196,68],[168,58],[144,70]].map(function(p,i){return '<circle class="o-blob b'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="9"/>';}).join('')+
   [0,1,2].map(function(i){return '<circle class="o-cut c'+i+'" cx="100" cy="'+(36+i*12)+'" r="3"/>';}).join('');}
 else if(fx==='relax'){s='<g class="o-air"><circle cx="190" cy="45" r="36" class="mus"/><circle cx="190" cy="45" r="27" class="muc"/><circle cx="190" cy="45" r="9" class="lum"/></g><path d="M120 45h30m100 0h40" class="o-flow"/>'+PILL.replace('o-pill','o-pill to-air');}
 else if(fx==='feed'){s='<g class="o-cellf"><rect x="150" y="16" width="110" height="58" rx="18" class="c"/><circle cx="182" cy="45" r="11" class="n"/><rect x="214" y="30" width="30" height="32" rx="5" class="g"/><rect x="214" y="62" width="30" height="0" rx="5" class="gf"/></g>'+
   [0,1,2,3,4].map(function(i){return '<circle class="o-nut u'+i+'" cx="100" cy="'+(28+i*9)+'" r="4.5"/>';}).join('')+'<g class="o-spk"><path d="M266 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>';}
 else if(fx==='numb'){s='<path d="M104 50h40l10-18 12 34 10-26 8 10h110" class="o-nrv"/>'+[0,1,2].map(function(i){return '<circle class="o-zap z'+i+'" cx="104" cy="50" r="5"/>';}).join('')+'<g class="o-cloud"><circle cx="190" cy="30" r="16"/><circle cx="210" cy="26" r="13"/><circle cx="172" cy="34" r="12"/></g><g class="o-snow"><path d="M190 54v22M180 59l20 12M200 59l-20 12"/></g>';}
 else {s='<g class="o-cells"><rect x="170" y="34" width="90" height="46" rx="16"/><circle cx="200" cy="56" r="9" class="n"/></g><path d="M150 76a65 65 0 0 1 130 0" class="o-shd"/>'+
   [0,1,2].map(function(i){return '<path class="o-ros r'+i+'" d="M'+(180+i*30)+' 4l3 6 6-2-2 6 6 3-6 3 2 6-6-2-3 6-3-6-6 2 2-6-6-3 6-3-2-6 6 2z"/>';}).join('');}
 return '<svg viewBox="0 0 300 90" class="og og-'+fx+'" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">'+dr.st+s+'</svg>';}
function deck(id){return MOAPPT.deck(id);}
function html(p){var d=deck(p.id);if(!d)return '';var R=window.REFS||{};
  var keys=d.i.filter(function(k){return MOAPPT.ing(k);}),ing=keys.map(function(k){return MOAPPT.ing(k);}),n=ing.length;
  var orgs=[];ing.forEach(function(x){var o=x.o==='blood'?'vessel':x.o;if(orgs.indexOf(o)<0)orgs.push(o);});
  var set=orgs.some(function(o){return o==='uterus'||o==='ovary';})?'f':'m';
  var refs=[],rmap={};ing.forEach(function(x){x.r.forEach(function(k){if(R[k]&&!rmap[k]){rmap[k]=refs.length+1;refs.push(k);}});});
  var parts=String(p.comp||'').split(/\s*\+\s*|,\s*/).filter(function(s){return s.trim();});
  var end=0.9+n*LANE;
  var h='<div class="ex'+(n>=5?' ex-dense':'')+'" style="--n:'+n+'"><div class="ex-hd"><div class="ex-tt"><h2>'+esc(p.name)+'</h2><span>'+esc(p.use||'')+'</span></div><div class="ex-cp">'+parts.map(function(s,i){return '<i style="animation-delay:'+(0.15+i*.12).toFixed(2)+'s">'+esc(s.trim())+'</i>';}).join('')+'</div><button data-share="'+esc(p.id)+'" class="ex-wa" aria-label="Share on WhatsApp">WhatsApp</button></div>'+
   '<div class="ex-mn"><div class="ex-bd"><img src="anat/base_'+set+'.webp" alt="">'+orgs.map(function(o){var k=LAY[set].indexOf(o)>=0?o:'vessel',first=0;ing.some(function(x,i){if((x.o==='blood'?'vessel':x.o)===o){first=i;return true;}});
       return '<img class="ex-hl" src="anat/hl_'+set+'_'+k+'.webp" alt="'+esc(ON[o]||o)+'" style="animation-delay:'+(0.9+first*LANE).toFixed(2)+'s,'+(1.5+first*LANE).toFixed(2)+'s">';}).join('')+
     '<div class="ex-ol">'+orgs.map(function(o){return '<b>'+esc(ON[o]||o)+'</b>';}).join('')+'</div></div>'+
   '<div class="ex-ln">'+ing.map(function(x,i){var dly=(0.9+i*LANE).toFixed(2);var cs=x.r.filter(function(k){return rmap[k];}).map(function(k){return rmap[k];});
       return '<div class="ex-l" style="--d:'+dly+'s"><div class="ex-nm"><em>'+(i+1)+'</em><div><b>'+esc(x.n)+'</b><small>'+esc(x.c)+'</small></div></div>'+
       '<div class="ex-g">'+G(x.fx,keys[i])+'<span class="ex-tg">'+esc(x.t)+'</span></div><div class="ex-fx"><b>'+esc(x.e)+'</b><small>'+esc(x.h)+(cs.length?' <sup>'+cs.join(',')+'</sup>':' <sup class="pd">ref pending</sup>')+'</small></div></div>';}).join('')+'</div></div>'+
   '<div class="ex-ft"><div class="ex-rs" style="animation-delay:'+end.toFixed(2)+'s"><b>Result</b> '+esc(d.w)+'</div><div class="ex-rf">'+refs.map(function(k,i){return '<a href="'+esc(R[k][2])+'" target="_blank" rel="noopener">'+(i+1)+'. '+esc(R[k][0])+'</a>';}).join('')+
   ((d.m||[]).length?'<a href="'+MOAPPT.m1(d.m[0])+'" target="_blank" rel="noopener">Composition: Tata 1mg</a>':'')+'</div></div><button class="ex-rp" data-exr>↻</button></div>';
  return h;}
function play(el){var e=el&&el.querySelector('.ex');if(!e)return;e.classList.remove('run');void e.offsetWidth;e.classList.add('run');}
function stop(){var a=document.querySelectorAll('.ex.run');Array.prototype.forEach.call(a,function(e){e.classList.remove('run');});}
document.addEventListener('click',function(ev){var e=ev.target.closest('.ex');if(!e||ev.target.closest('a,[data-share]'))return;play(e.parentNode);});
window.EXPL={has:function(id){return !!deck(id);},html:html,play:play,stop:stop};
})();
