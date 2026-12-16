var APPV='v32';
(function(){
'use strict';
/* ---------- storage ---------- */
var KEY='detaildesk.v1';
function blank(){return {me:{name:'',hq:'',awake:false},doctors:[],chemists:[],patches:[],plans:{},visits:[],cvisits:[],tracks:{},days:{},prodx:[],active:null,appts:{},updates:[],shares:[]};}
var S=(function(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'){var b=blank();for(var k in s)b[k]=s[k];return b;}}catch(e){}return blank();})();
S.me=S.me||{};if(!S.me.coName||S.me.coName==='Your company name')S.me.coName='Deepkamal Health Services Pvt. Ltd.';if(!S.me.logo)S.me.logo='co/logo.png';
var saveT=null;
function save(now){clearTimeout(saveT);var f=function(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){toast('Storage is full. Export a backup in Settings and clear old routes.');}};if(now)f();else saveT=setTimeout(f,150);}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}

/* ---------- helpers ---------- */
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function pad(n){return (n<10?'0':'')+n;}
function dstr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function today(){return dstr(new Date());}
function pdate(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function addDays(s,n){var d=pdate(s);d.setDate(d.getDate()+n);return dstr(d);}
function niceDate(s){return pdate(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});}
function tm(t){return t?new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'–';}
function dur(ms){if(!ms||ms<0)return '0m';var m=Math.round(ms/60000);if(m<60)return m+'m';return Math.floor(m/60)+'h '+pad(m%60)+'m';}
function clock(ms){var s=Math.max(0,Math.floor(ms/1000));return pad(Math.floor(s/60))+':'+pad(s%60);}
function hav(a,b){var R=6371000,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r;var x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x));}
function km(track){var t=0;for(var i=1;i<(track||[]).length;i++)t+=hav(track[i-1],track[i]);return t/1000;}
function daysAgo(s){return Math.round((pdate(today())-pdate(s))/864e5);}
function toast(m){$$('.toast').forEach(function(x){x.remove();});var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove();},2600);}
function ask(msg,ok,cb,danger){var d=document.createElement('div');d.className='dlg';d.innerHTML='<div><p style="margin:0 0 16px;font-weight:600">'+esc(msg)+'</p><div class="row" style="justify-content:flex-end"><button class="btn" data-x>Cancel</button><button class="btn '+(danger?'d':'p')+'" data-ok>'+esc(ok)+'</button></div></div>';document.body.appendChild(d);d.onclick=function(e){if(e.target.hasAttribute('data-ok')){d.remove();cb();}else if(e.target===d||e.target.hasAttribute('data-x'))d.remove();};}
function specName(c){for(var i=0;i<SPECS.length;i++)if(SPECS[i][0]===c)return SPECS[i][1];return c||'';}
var COLORS=['#a3164a','#0b7f7a','#c26a00','#2f5fb3','#7b3fb0','#3f8f2f','#b3261e','#0a6c95','#8a6d00','#c2185b'];

/* ---------- data access ---------- */
function prods(){return CATALOG.concat(S.prodx);}
function prod(id){var a=prods();for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null;}
function doc(id){for(var i=0;i<S.doctors.length;i++)if(S.doctors[i].id===id)return S.doctors[i];return null;}
function chem(id){for(var i=0;i<S.chemists.length;i++)if(S.chemists[i].id===id)return S.chemists[i];return null;}
function patch(id){for(var i=0;i<S.patches.length;i++)if(S.patches[i].id===id)return S.patches[i];return null;}
function visit(id){for(var i=0;i<S.visits.length;i++)if(S.visits[i].id===id)return S.visits[i];return null;}
function patchChip(id){var p=patch(id);return p?'<span class="chip"><span class="dot" style="background:'+p.color+'"></span>'+esc(p.name)+'</span>':'<span class="chip mut">No patch</span>';}
function suggest(d){var out=[];prods().forEach(function(p){if(p.tags&&p.tags.indexOf(d.spec)>=0)out.push(p.id);});return out.slice(0,6);}
function docVisits(id){return S.visits.filter(function(v){return v.doc===id&&v.tout;}).sort(function(a,b){return b.tin-a.tin;});}
function docStats(id){var v=docVisits(id),tot=0;v.forEach(function(x){tot+=x.tout-x.tin;});return {n:v.length,avg:v.length?tot/v.length:0,last:v[0]||null,tot:tot};}
function dueIn(d){var st=docStats(d.id);if(!st.last)return -1;var f=+d.freq||freqOf(d.cls);return f-daysAgo(st.last.date);}
function freqOf(c){return c==='A'?7:c==='B'?15:30;}
function thumb(p,big){if(p.img)return p.img;if(p.pages&&p.pages.length)return (big?'va/':'vt/')+pad(p.pages[0])+'.jpg';return '';}
function planOf(date){return S.plans[date]||null;}
var DAYN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WK=[1,2,3,4,5,6,0],NTH=[['1','1st'],['2','2nd'],['3','3rd'],['4','4th'],['L','Last']];
var VIAS=['Doctor himself','Hospital / clinic reception','Medical store','Assistant / compounder','Phone call'];
function t12(s){if(!s)return '';var p=s.split(':'),h=+p[0],mi=p[1]||'00';return (h%12||12)+(mi!=='00'?':'+mi:'')+' '+(h<12?'am':'pm');}
function hmNow(){var n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes());}
function hmMin(s){var p=(s||'0:0').split(':');return (+p[0])*60+(+p[1]);}
function hasSched(d){return !!(d&&d.sched&&d.sched.days&&d.sched.days.length);}
function meetsOn(d,ds){if(!hasSched(d))return null;var s=d.sched,dt=pdate(ds),wd=dt.getDay();if(s.days.indexOf(wd)<0)return false;
  if(s.mode==='nth'){var n=Math.ceil(dt.getDate()/7),last=dt.getDate()+7>new Date(dt.getFullYear(),dt.getMonth()+1,0).getDate();return (s.nth||[]).some(function(x){return x==='L'?last:+x===n;});}
  if(s.mode==='alt'){if(!s.start)return true;var w=Math.floor(Math.round((dt-pdate(s.start))/864e5)/7);return ((w%2)+2)%2===0;}
  return true;}
function metInMonth(d,ds){var m=ds.slice(0,7);return S.visits.some(function(v){return v.doc===d.id&&v.tout&&v.date.slice(0,7)===m&&v.date!==ds;});}
function schedTime(d){var s=d.sched;return s&&s.from?t12(s.from)+(s.to?'–'+t12(s.to):''):'';}
function schedText(d){if(!hasSched(d))return d&&d.best?'best '+d.best:(d&&d.sched&&d.sched.from?schedTime(d):'');var s=d.sched,days=WK.filter(function(w){return s.days.indexOf(w)>=0;}).map(function(w){return DAYN[w];}).join(', ');
  var pat=s.mode==='nth'?NTH.filter(function(x){return (s.nth||[]).indexOf(x[0])>=0;}).map(function(x){return x[1];}).join(' & ')+' ':s.mode==='alt'?'Alternate ':'';
  var tail=s.mode==='month'?' (once a month)':'';return [pat+days+tail,schedTime(d)].filter(Boolean).join(' · ');}
function nextMeets(d,n){var out=[],ds=today(),seenM={};for(var i=0;i<200&&out.length<n;i++){if(meetsOn(d,ds)===true){var mk=ds.slice(0,7);if(d.sched.mode!=='month'||!seenM[mk]){out.push(ds);seenM[mk]=1;}}ds=addDays(ds,1);}return out;}
function apptsFor(ds){var out=[];[[ds,'same'],[addDays(ds,1),'before']].forEach(function(x){var p=planOf(x[0]);if(!p||!p.docs)return;
  p.docs.forEach(function(id){var d=doc(id);if(d&&d.appt&&d.appt.need&&(d.appt.when||'same')===x[1])out.push({d:d,date:x[0],key:x[0]+'|'+id,rec:(S.appts||{})[x[0]+'|'+id]||null});});});
  out.sort(function(a,b){return (a.d.appt.at||'99').localeCompare(b.d.appt.at||'99');});return out;}
function apptVia(d){var a=d.appt||{},c=a.via==='Medical store'&&chem(a.chem);return (a.via||'Appointment')+(c?' – '+c.name:'');}
function apptChip(d,ds){if(!d.appt||!d.appt.need)return '';var r=(S.appts||{})[ds+'|'+d.id];
  if(r&&r.status==='taken')return ' · <b style="color:var(--teal)">Appt '+(r.slot?t12(r.slot):'taken')+'</b>';
  if(r&&r.status==='no')return ' · <b style="color:var(--red)">No appointment</b>';return ' · <b style="color:var(--amber)">Appointment pending</b>';}
function dayVisits(date){return S.visits.filter(function(v){return v.date===date;});}

/* ---------- location ---------- */
var LAST=null,watchId=null;
function onPos(p){var c=p.coords;LAST={lat:c.latitude,lng:c.longitude,acc:c.accuracy,t:Date.now()};var d=today(),day=S.days[d];
  if(!day||!day.on||c.accuracy>150)return;var tr=S.tracks[d]||(S.tracks[d]=[]),pt=[+c.latitude.toFixed(6),+c.longitude.toFixed(6),Date.now()],l=tr[tr.length-1];
  if(!l||hav(l,pt)>25||(pt[2]-l[2]>180000&&hav(l,pt)>8)){tr.push(pt);save();var k=$('#kmlive');if(k)k.textContent=km(tr).toFixed(1);}}
var errShown=0;
function onPosErr(e,force){if(!force&&Date.now()-errShown<60000)return;errShown=Date.now();
  if(e.code===1)locHelp('Location is blocked for DetailDesk.');
  else if(e.code===3)toast('Location is taking too long. Move near a window or turn Wi-Fi on, then try again.');
  else toast('iPad could not find your location. Turn on Wi-Fi (a Wi-Fi-only iPad needs it for location) and try again.');}
function locHelp(title){$$('.toast').forEach(function(x){x.remove();});var d=document.createElement('div');d.className='dlg';d.innerHTML='<div><h2>'+esc(title)+'</h2><ol class="sm" style="padding-left:20px;margin:0 0 14px"><li>iPad <b>Settings › Privacy &amp; Security › Location Services</b>: turn it <b>On</b>.</li><li>In the same list tap <b>Safari Websites</b>: choose <b>While Using the App</b> and turn <b>Precise Location</b> on.</li><li>In Safari, open the DetailDesk link, tap <b>aA › Website Settings › Location</b>: choose <b>Allow</b>.</li><li>Close DetailDesk fully (swipe it away) and open it again from the home screen icon.</li></ol><div class="row" style="justify-content:flex-end"><button class="btn p" data-x>OK</button></div></div>';document.body.appendChild(d);d.onclick=function(e){if(e.target===d||e.target.hasAttribute('data-x'))d.remove();};}
function startWatch(){if(watchId!==null||!navigator.geolocation)return;watchId=navigator.geolocation.watchPosition(onPos,onPosErr,{enableHighAccuracy:true,maximumAge:5000,timeout:30000});}
function stopWatch(){if(watchId!==null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null;}
function getLoc(cb,quiet){if(LAST&&Date.now()-LAST.t<60000)return cb(LAST);
  if(!navigator.geolocation||!window.isSecureContext){if(!quiet)toast('Location needs the https link (technicalschool101-lab.github.io/detaildesk).');return cb(null);}
  if(!quiet)toast('Finding your location…');var g=navigator.geolocation;
  g.getCurrentPosition(function(p){onPos(p);cb(LAST);},function(e){
    if(e.code===1){if(!quiet)onPosErr(e,true);return cb(null);}
    // retry without GPS (Wi-Fi based), accepting a recent fix
    g.getCurrentPosition(function(p){onPos(p);cb(LAST);},function(e2){if(!quiet)onPosErr(e2,true);cb(null);},{enableHighAccuracy:false,timeout:25000,maximumAge:300000});
  },{enableHighAccuracy:true,timeout:12000,maximumAge:30000});}
function navUrl(o){return 'https://maps.apple.com/?daddr='+o.lat+','+o.lng;}
function gUrl(o){return 'https://www.google.com/maps/dir/?api=1&destination='+o.lat+','+o.lng;}
/* screen wake lock (iPadOS 16.4+) */
var wl=null;function wake(){if(!S.me.awake||!('wakeLock' in navigator))return;navigator.wakeLock.request('screen').then(function(l){wl=l;}).catch(function(){});}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){wake();if(S.days[today()]&&S.days[today()].on)startWatch();}else save(true);});

/* ---------- nav ---------- */
var ICON={
 today:'<path d="M4 7h16v13H4zM4 11h16M9 3v4M15 3v4"/>',
 plan:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
 doctors:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 medicals:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
 products:'<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',
 map:'<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 reports:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'};
var VIEWS=[['today','Today'],['plan','Plan'],['doctors','Doctors'],['medicals','Medicals'],['products','Products'],['map','Map'],['reports','Reports'],['settings','Settings']];
$('#nav').insertAdjacentHTML('beforeend',VIEWS.map(function(v){return '<a href="#'+v[0]+'" data-v="'+v[0]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[v[0]]+'</svg>'+v[1]+'</a>';}).join(''));
var cur='today',MAP=null;
function route(){var h=(location.hash||'').slice(1);var ok=VIEWS.some(function(v){return v[0]===h;});cur=ok?h:'today';render();}
window.addEventListener('hashchange',route);
function render(){if(MAP){MAP.remove();MAP=null;}$$('#nav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-v')===cur);});var m=$('#main');m.scrollTop=0;
  try{({today:vToday,plan:vPlan,doctors:vDoctors,medicals:vMedicals,products:vProducts,map:vMap,reports:vReports,settings:vSettings})[cur](m);}catch(e){m.innerHTML='<div class="empty">Something went wrong: '+esc(e.message)+'</div>';console.error(e);}}
function rerender(){var y=$('#main').scrollTop;render();$('#main').scrollTop=y;}

/* ---------- overlay panel ---------- */
var ovClose=null;
function openPanel(title,body,opts){opts=opts||{};var o=$('#ov');o.classList.toggle('full',!!opts.full);
  $('#ovhd').innerHTML='<h2 style="margin:0;flex:1">'+title+'</h2>'+(opts.head||'')+'<button class="btn s" id="ovx">Close</button>';
  $('#ovbd').innerHTML=body;$('#ovbd').scrollTop=0;o.classList.add('on');ovClose=opts.onClose||null;
  $('#ovx').onclick=closePanel;if(opts.mount)opts.mount($('#ovbd'));}
function closePanel(){var f=ovClose;ovClose=null;$('#ov').classList.remove('on');$('#ovbd').innerHTML='';if(f)f();}
$('#ovbk').onclick=function(){if(!$('#ov').classList.contains('full'))closePanel();};

/* =========================================================
   TODAY
   ========================================================= */
var dayView=today();
function vToday(m){var d=dayView,isT=d===today(),pl=planOf(d),day=S.days[d]||{},vs=dayVisits(d),done=vs.filter(function(v){return v.tout;});
  var tot=0;done.forEach(function(v){tot+=v.tout-v.tin;});
  var docs=pl?pl.docs.map(doc).filter(Boolean):[];
  var extra=vs.filter(function(v){return !pl||pl.docs.indexOf(v.doc)<0;}).map(function(v){return doc(v.doc);}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});
  var all=docs.concat(extra);
  var h='<div class="top"><div><div class="mut sm">'+(isT?'Today':'Day view')+'</div><h1>'+niceDate(d)+'</h1></div><span class="sp"></span>'+
    '<button class="btn s" id="dprev" aria-label="Previous day">‹</button><input type="date" id="dpick" value="'+d+'" style="width:auto"><button class="btn s" id="dnext" aria-label="Next day">›</button></div>';
  if(S.active){var av=visit(S.active),ad=av&&doc(av.doc);if(ad)h+='<div class="card" style="border-color:var(--amber);margin-bottom:14px"><div class="row"><div><div class="sm mut">Call in progress</div><h3>'+esc(ad.name)+'</h3></div><span class="sp"></span><span class="timer" data-since="'+av.tin+'">'+clock(Date.now()-av.tin)+'</span><button class="btn a" id="resume">Open call</button></div></div>';}
  if(isT)h+=remCard();
  // day card
  var tr=S.tracks[d]||[];
  h+='<div class="kpis"><div class="kpi"><b>'+done.length+'<span style="font-size:16px;color:var(--mut)"> / '+all.length+'</span></b><span>Doctors met</span></div>'+
     '<div class="kpi"><b>'+dur(tot)+'</b><span>Time with doctors</span></div>'+
     '<div class="kpi"><b>'+(done.length?dur(tot/done.length):'–')+'</b><span>Avg per call</span></div>'+
     '<div class="kpi"><b><span id="kmlive" style="font-size:inherit;color:inherit">'+km(tr).toFixed(1)+'</span> km</b><span>Route travelled</span></div></div>';
  h+='<div class="card" style="margin-bottom:16px"><div class="row"><div><h3>'+(pl&&pl.patch?'Patch: '+esc((patch(pl.patch)||{}).name||'—'):(pl&&pl.type&&pl.type!=='field'?esc(pl.type):'No patch planned'))+'</h3><div class="sm mut">'+
     (day.start?'Day started '+tm(day.start)+(day.end?' · ended '+tm(day.end)+' · field time '+dur(day.end-day.start):' · route tracking on'):'Start the day to record your route on the map')+'</div></div><span class="sp"></span>'+
     '<button class="btn p s" id="planday">📋 Plan day calls</button><button class="btn s" id="editplan">'+(pl?'Patch / day type':'Plan by patch')+'</button>'+
     (isT?(day.on?'<button class="btn d" id="endday">End day</button>':'<button class="btn p" id="startday">'+(day.start?'Resume day':'Start day')+'</button>'):'')+'</div></div>';
  var aps=apptsFor(d);
  if(aps.length){var nowM=hmMin(hmNow());h+='<h2>Appointments to take</h2><div class="list" style="margin-bottom:18px">'+aps.map(function(a){var ap=a.d.appt,r=a.rec,c=ap.via==='Medical store'&&chem(ap.chem),place=c&&c.lat?c:(a.d.lat?a.d:null),late=isT&&!r&&ap.at&&hmMin(ap.at)<=nowM&&a.date===d||isT&&!r&&a.date!==d&&ap.at&&hmMin(ap.at)<=nowM;
    var stx=r?(r.status==='taken'?'<span style="color:var(--teal);font-weight:700">✓ Taken'+(r.slot?' · slot '+t12(r.slot):'')+'</span>':'<span style="color:var(--red);font-weight:700">Not given</span>')+(r.note?' · '+esc(r.note):''):(late?'<span style="color:var(--red);font-weight:700">Time to take it now</span>':'Pending');
    return '<div class="item" style="cursor:default'+(late?';border-color:var(--red)':r&&r.status==='taken'?';border-color:var(--teal)':'')+'"><div style="width:74px;flex:none;font-weight:800;font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap">'+(ap.at?t12(ap.at):'—')+'</div>'+
      '<div style="flex:1"><div class="nm">'+esc(a.d.name)+' <span class="chip">'+(a.date===d?'call today':'call '+niceDate(a.date))+'</span></div><div class="meta">'+esc(apptVia(a.d))+(ap.who?' · '+esc(ap.who):'')+(ap.phone?' · '+esc(ap.phone):'')+'</div>'+(ap.note?'<div class="meta">'+esc(ap.note)+'</div>':'')+'<div class="meta">'+stx+'</div></div>'+
      (ap.phone?'<a class="btn s" href="tel:'+esc(ap.phone.replace(/[^0-9+]/g,''))+'" data-stop>Call</a>':'')+(place?'<a class="btn s" href="'+navUrl(place)+'" target="_blank" rel="noopener" data-stop>Go</a>':'')+
      (r?'<button class="btn s" data-aundo="'+a.key+'">Change</button>':'<button class="btn t s" data-aok="'+a.key+'">Taken</button><button class="btn s" data-ano="'+a.key+'">Not given</button>')+'</div>';}).join('')+'</div>';}
  h+='<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Doctor calls</h2><span class="sp"></span><button class="btn s" id="adddoc">+ Unplanned call</button></div>';
  if(!all.length)h+='<div class="empty">No doctors planned for this day.<br>Tap <b>Plan this day</b> to pick a patch, or add an unplanned call.</div>';
  else h+='<div class="list">'+all.map(function(dc,i){var v=vs.filter(function(x){return x.doc===dc.id;}).sort(function(a,b){return b.tin-a.tin;})[0];
    var st=v?(v.tout?'done':'live'):'',due=dueIn(dc);
    return '<div class="item st-'+st+'" data-doc="'+dc.id+'"><div class="num">'+(i+1)+'</div><div style="flex:1"><div class="nm">'+esc(dc.name)+' <span class="chip">'+esc(dc.spec)+'</span>'+(dc.cls?' <span class="chip">'+esc(dc.cls)+'</span>':'')+'</div>'+
      '<div class="meta">'+esc([dc.clinic,dc.area].filter(Boolean).join(' · '))+(schedText(dc)?' · '+esc(schedText(dc)):'')+apptChip(dc,d)+'</div>'+
      (v&&v.tout?'<div class="meta">'+tm(v.tin)+'–'+tm(v.tout)+' · detailed '+v.prods.length+' product'+(v.prods.length===1?'':'s')+'</div>':'')+
      (!v&&due!==-1&&due<0?'<div class="meta" style="color:var(--red)">Overdue by '+(-due)+' days</div>':'')+'</div>'+
      (v&&v.tout?'<span class="dur" style="color:var(--teal)">'+dur(v.tout-v.tin)+'</span>':'')+
      (dc.lat?'<a class="btn s" href="'+navUrl(dc)+'" target="_blank" rel="noopener" data-stop>Go</a>':'')+
      (isT?(v&&!v.tout?'<button class="btn a s" data-open="'+v.id+'">Open</button>':'<button class="btn '+(v?'s':'p s')+'" data-start="'+dc.id+'">'+(v?'Again':'Start call')+'</button>'):'')+'</div>';}).join('')+'</div>';
  // medicals
  var meds=pl&&pl.meds?pl.meds.map(chem).filter(Boolean):[];
  if(meds.length){h+='<h2 style="margin-top:22px">Medical stores</h2><div class="list">'+meds.map(function(c){var cv=S.cvisits.filter(function(x){return x.chem===c.id&&x.date===d;})[0];
    return '<div class="item" data-chem="'+c.id+'"><div class="num" style="border-radius:8px;'+(cv?'background:var(--teal);color:#fff':'')+'">Rx</div><div style="flex:1"><div class="nm">'+esc(c.name)+'</div><div class="meta">'+esc(c.addr||'')+(cv?' · visited '+tm(cv.t):'')+'</div></div>'+
    (c.lat?'<a class="btn s" href="'+navUrl(c)+'" target="_blank" rel="noopener" data-stop>Go</a>':'')+(isT&&!cv?'<button class="btn s" data-cvisit="'+c.id+'">Mark visited</button>':'')+'</div>';}).join('')+'</div>';}
  m.innerHTML=h;if(terrNext()){var tb=document.createElement("div");tb.innerHTML=terrBanner();var tp=m.querySelector(".top");if(tb.firstChild&&tp)tp.parentNode.insertBefore(tb.firstChild,tp.nextSibling);terrHook();}
  $('#dpick').onchange=function(){if(this.value){dayView=this.value;render();}};
  $('#dprev').onclick=function(){dayView=addDays(dayView,-1);render();};
  $('#dnext').onclick=function(){dayView=addDays(dayView,1);render();};
  $('#editplan').onclick=function(){dayPlanPanel(d,render);};
  $('#planday').onclick=function(){planDay(d,render);};remHook(m);
  $('#adddoc').onclick=function(){pickDoctor(function(id){var p=S.plans[d]||(S.plans[d]={type:'field',patch:'',docs:[],meds:[]});if(p.docs.indexOf(id)<0)p.docs.push(id);save();render();});};
  if($('#resume'))$('#resume').onclick=function(){visitPanel(S.active);};
  if($('#startday'))$('#startday').onclick=function(){var dd=S.days[d]||(S.days[d]={});if(!dd.start)dd.start=Date.now();dd.on=true;dd.end=null;save(true);startWatch();wake();toast('Day started. Keep DetailDesk open for an accurate route.');render();};
  if($('#endday'))$('#endday').onclick=function(){ask('End the day and stop route tracking?','End day',function(){var dd=S.days[d];dd.on=false;dd.end=Date.now();stopWatch();save(true);render();});};
  m.onclick=function(e){var t=e.target.closest('[data-start],[data-open],[data-cvisit],[data-stop],[data-doc],[data-chem],[data-aok],[data-ano],[data-aundo]');if(!t)return;
    if(t.hasAttribute('data-stop'))return;
    if(t.hasAttribute('data-aok'))return apptDialog(t.getAttribute('data-aok'),'taken');
    if(t.hasAttribute('data-ano'))return apptDialog(t.getAttribute('data-ano'),'no');
    if(t.hasAttribute('data-aundo')){delete S.appts[t.getAttribute('data-aundo')];save();render();return;}
    if(t.hasAttribute('data-start'))return startVisit(t.getAttribute('data-start'));
    if(t.hasAttribute('data-open'))return visitPanel(t.getAttribute('data-open'));
    if(t.hasAttribute('data-cvisit')){var id=t.getAttribute('data-cvisit');getLoc(function(l){S.cvisits.push({id:uid(),chem:id,date:d,t:Date.now(),loc:l?[l.lat,l.lng]:null});var c=chem(id);if(c&&!c.lat&&l){c.lat=l.lat;c.lng=l.lng;}save();render();});return;}
    if(t.hasAttribute('data-doc'))return doctorPanel(t.getAttribute('data-doc'));
    if(t.hasAttribute('data-chem'))return chemPanel(t.getAttribute('data-chem'));};
}
function apptDialog(key,status){var w=document.createElement('div');w.className='dlg';var dc=doc(key.split('|')[1])||{name:''};
  w.innerHTML='<div><h2>'+(status==='taken'?'Appointment taken':'Appointment not given')+'</h2><p class="sm mut" style="margin-top:0">'+esc(dc.name)+'</p>'+(status==='taken'?'<label class="f">Time slot given<input type="time" id="ad_slot"></label>':'')+'<label class="f" style="margin-top:10px">Note<input id="ad_note" placeholder="'+(status==='taken'?'e.g. token 14':'e.g. doctor on leave')+'"></label><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-x>Cancel</button><button class="btn p" data-ok>Save</button></div></div>';
  document.body.appendChild(w);w.onclick=function(e){if(e.target===w||e.target.hasAttribute('data-x')){w.remove();return;}if(e.target.hasAttribute('data-ok')){S.appts=S.appts||{};S.appts[key]={status:status,slot:status==='taken'?$('#ad_slot',w).value:'',note:$('#ad_note',w).value.trim(),t:Date.now()};save(true);w.remove();if(cur==='today')rerender();}};}
var reminded={};
function apptTick(){var d=today(),nowM=hmMin(hmNow());apptsFor(d).forEach(function(a){var at=a.d.appt.at;if(!at||a.rec||reminded[a.key])return;var diff=nowM-hmMin(at);if(diff>=0&&diff<=30){reminded[a.key]=1;
  var w=document.createElement('div');w.className='dlg';w.innerHTML='<div><h2>Time to take an appointment</h2><p style="margin:0 0 6px"><b>'+esc(a.d.name)+'</b> · '+(a.date===d?'call today':'call '+esc(niceDate(a.date)))+'</p><p class="sm" style="margin:0 0 14px">'+esc(apptVia(a.d))+(a.d.appt.who?' · '+esc(a.d.appt.who):'')+(a.d.appt.phone?' · '+esc(a.d.appt.phone):'')+(a.d.appt.note?'<br>'+esc(a.d.appt.note):'')+'</p><div class="row" style="justify-content:flex-end"><button class="btn p" data-x>OK</button></div></div>';
  document.body.appendChild(w);w.onclick=function(e){if(e.target===w||e.target.hasAttribute('data-x')){w.remove();if(cur==='today')rerender();}};}});}
setInterval(apptTick,30000);setTimeout(apptTick,3000);
setInterval(function(){$$('[data-since]').forEach(function(el){el.textContent=clock(Date.now()-(+el.getAttribute('data-since')));});},1000);

/* ---------- visits ---------- */
function startVisit(docId){if(S.active){var a=visit(S.active);if(a&&!a.tout){toast('Finish the call that is open first');return visitPanel(S.active);}}
  var dc=doc(docId),planned=(dc.prods&&dc.prods.length?dc.prods:suggest(dc)).slice();
  var v={id:uid(),doc:docId,date:today(),tin:Date.now(),tout:null,loc:null,planned:planned,prods:[],samples:'',fb:'',notes:'',next:addDays(today(),+dc.freq||freqOf(dc.cls))};
  S.visits.push(v);S.active=v.id;save(true);
  var dd=S.days[today()];if(!dd||!dd.on){var x=S.days[today()]||(S.days[today()]={});if(!x.start)x.start=Date.now();x.on=true;startWatch();}
  getLoc(function(l){if(l){v.loc=[l.lat,l.lng];if(!dc.lat){dc.lat=l.lat;dc.lng=l.lng;toast('Saved this spot as '+dc.name+'’s location');}save();}},true);
  visitPanel(v.id);}
function visitPanel(vid){var v=visit(vid);if(!v)return;var dc=doc(v.doc)||{name:'?'};
  function body(){var list=v.planned.slice();v.prods.forEach(function(p){if(list.indexOf(p)<0)list.push(p);});
    return '<div class="row" style="margin-bottom:12px"><div><div class="sm mut">'+esc(dc.spec)+' · '+esc(dc.clinic||'')+'</div><div class="sm mut">In at '+tm(v.tin)+(v.tout?' · out '+tm(v.tout):'')+'</div></div><span class="sp"></span>'+
      (v.tout?'<span class="dur" style="font-size:26px;color:var(--teal)">'+dur(v.tout-v.tin)+'</span>':'<span class="timer" data-since="'+v.tin+'">'+clock(Date.now()-v.tin)+'</span>')+'</div>'+
      '<button class="btn p" id="vdetail" style="width:100%;min-height:56px;font-size:18px">Show VA &amp; detail '+list.length+' product'+(list.length===1?'':'s')+'</button>'+
      '<div class="sec">Products for this call · tick what you detailed</div><div class="list" id="vplist">'+list.map(function(id,i){var p=prod(id);if(!p)return '';var ok=v.prods.indexOf(id)>=0;
        return '<div class="pr'+(ok?' ok':'')+'"><button class="chk'+(ok?' on':'')+'" data-tick="'+id+'" aria-label="Detailed">'+(ok?'✓':'')+'</button>'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="" loading="lazy">':'<div class="ph"></div>')+
        '<div style="flex:1"><b>'+esc(p.name)+'</b><div class="sm mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(p.comp)+'</div></div><button class="btn s" data-show="'+i+'">Show</button><button class="btn s" data-rm="'+id+'" aria-label="Remove">×</button></div>';}).join('')+'</div>'+
      '<div class="row" style="margin-top:8px"><button class="btn s" id="vadd">+ Add product</button><button class="btn s t" id="vwa">Share on WhatsApp</button></div>'+
      '<div class="sec">Call notes</div><div class="grid2"><label class="f">Samples / inputs given<input id="vs1" value="'+esc(v.samples)+'" placeholder="e.g. Rejudeep-NT 2 strips"></label>'+
      '<label class="f">Doctor response<select id="vfb">'+['','Will prescribe','Already prescribing','Positive','Neutral','Not interested','Needs more data'].map(function(o){return '<option'+(o===v.fb?' selected':'')+'>'+o+'</option>';}).join('')+'</select></label></div>'+
      '<label class="f" style="margin-top:10px">Remarks / queries<textarea id="vnotes">'+esc(v.notes)+'</textarea></label>'+
      '<label class="f" style="margin-top:10px">Next visit<input type="date" id="vnext" value="'+esc(v.next||'')+'"></label>'+
      '<div class="row" style="margin-top:18px">'+(v.tout?'<button class="btn p" id="vsave">Save changes</button>':'<button class="btn t" id="vend" style="min-height:52px;flex:1">End call &amp; save</button>')+'<button class="btn d" id="vdel">'+(v.tout?'Delete call':'Discard')+'</button></div>';}
  function grab(){var a=$('#vs1');if(!a)return;v.samples=a.value;v.fb=$('#vfb').value;v.notes=$('#vnotes').value;v.next=$('#vnext').value;}
  function mount(b){b.onclick=function(e){var t=e.target.closest('button');if(!t)return;grab();var list=v.planned.slice();v.prods.forEach(function(p){if(list.indexOf(p)<0)list.push(p);});
      if(t.id==='vdetail'){var L=list.map(prod).filter(Boolean);preCall(L,v,function(){viewer(L,0,v,{cfg:v.cfg});});return;}
      if(t.hasAttribute('data-show')){viewer(list.map(prod).filter(Boolean),+t.getAttribute('data-show'),v,{jump:true,cfg:v.cfg});return;}
      if(t.hasAttribute('data-tick')){var id=t.getAttribute('data-tick'),k=v.prods.indexOf(id);if(k>=0)v.prods.splice(k,1);else v.prods.push(id);save();refresh();return;}
      if(t.hasAttribute('data-rm')){var r=t.getAttribute('data-rm');v.planned=v.planned.filter(function(x){return x!==r;});v.prods=v.prods.filter(function(x){return x!==r;});save();refresh();return;}
      if(t.id==='vwa'){save();callShare(v);return;}
      if(t.id==='vadd'){pickProduct(function(pid){if(v.planned.indexOf(pid)<0)v.planned.push(pid);save();refresh();});return;}
      if(t.id==='vend'){v.tout=Date.now();if(S.active===v.id)S.active=null;if(v.next)dc.nextVisit=v.next;save(true);closePanel();toast('Call saved · '+dur(v.tout-v.tin));return;}
      if(t.id==='vsave'){if(v.next)dc.nextVisit=v.next;save(true);closePanel();toast('Saved');return;}
      if(t.id==='vdel'){ask(v.tout?'Delete this call record?':'Discard this call?','Delete',function(){S.visits=S.visits.filter(function(x){return x!==v;});if(S.active===v.id)S.active=null;save(true);closePanel();},true);}};}
  function refresh(){var b=$('#ovbd'),y=b.scrollTop;b.innerHTML=body();mount(b);b.scrollTop=y;}
  openPanel(esc(dc.name),body(),{full:true,mount:mount,onClose:function(){grab();save(true);if(cur==='today'||cur==='doctors')rerender();}});
  VREFRESH=refresh;}
var VREFRESH=null;

/* ---------- VA viewer ---------- */
window.DDviewer=function(){return viewer.apply(null,arguments);};window.DDpre=function(L,v,go){return preCall(L,v,go);};
function vaPages(p){var DUPPG={6:4,39:21},o=[];(p.pages||[]).forEach(function(g){g=DUPPG[g]||g;if(o.indexOf(g)<0)o.push(g);});return o;}
function prefFor(id){var P=S.me.callPref||{};return P[id]||{vi:0,ex:true};}
function preCall(L,v,go){v.cfg=v.cfg||{};L.forEach(function(p){if(!v.cfg[p.id])v.cfg[p.id]=JSON.parse(JSON.stringify(prefFor(p.id)));});
  var d=document.createElement('div');d.className='dlg pc';
  function body(){return '<div><h3 style="margin:0 0 4px">Set up this call</h3><p class="sm mut" style="margin:0 0 12px">Pick the VA version and whether to show the explainer for each product. Your choice is remembered for next time.</p><div class="pc-l">'+
    L.map(function(p){var pg=vaPages(p),c=v.cfg[p.id],hasEx=window.EXPL&&EXPL.has(p.id);
      return '<div class="pc-r"><div class="pc-h"><b>'+esc(p.name)+'</b>'+(hasEx?'<label class="pc-x"><input type="checkbox" data-ex="'+p.id+'"'+(c.ex!==false?' checked':'')+'> Explainer</label>':'')+'</div>'+
      (pg.length?'<div class="pc-v">'+pg.map(function(g,i){return '<button class="pc-t'+(i===(c.vi||0)?' on':'')+'" data-vp="'+p.id+'" data-vi="'+i+'"><img src="vt/'+pad(g)+'.jpg" alt=""><span>'+(pg.length>1?'Version '+(i+1):'VA page')+'</span></button>';}).join('')+'</div>':'<div class="sm mut">No VA page</div>')+'</div>';}).join('')+
    '</div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-x>Cancel</button><button class="btn p" data-go style="min-height:50px">Start detailing</button></div></div>';}
  d.innerHTML=body();document.body.appendChild(d);
  d.onclick=function(e){var t=e.target.closest('[data-vp],[data-go],[data-x]');var cb=e.target.closest('[data-ex]');
    if(cb){v.cfg[cb.getAttribute('data-ex')].ex=cb.checked;return;}
    if(e.target===d||(t&&t.hasAttribute('data-x'))){d.remove();return;}
    if(!t)return;
    if(t.hasAttribute('data-vp')){var id=t.getAttribute('data-vp');v.cfg[id].vi=+t.getAttribute('data-vi');Array.prototype.forEach.call(d.querySelectorAll('[data-vp="'+id+'"]'),function(b){b.classList.toggle('on',b===t);});return;}
    if(t.hasAttribute('data-go')){S.me.callPref=S.me.callPref||{};L.forEach(function(p){S.me.callPref[p.id]={vi:v.cfg[p.id].vi||0,ex:v.cfg[p.id].ex!==false};});save();d.remove();go();}};}
function viewer(list,start,v,opt){opt=opt||{};var slides=[],useMoa=!S.me.moaOff&&window.EXPL;
  if(v||opt.co){slides.push({kind:'brand',p:null});slides.push({kind:'co',p:null});}
  var seenPg={},cfg=opt.cfg||{};
  list.forEach(function(p){var pages=vaPages(p).filter(function(g){return !seenPg[g];});pages.forEach(function(g){seenPg[g]=1;});var c=cfg[p.id]||prefFor(p.id),vi=Math.min(c.vi||0,Math.max(0,pages.length-1));
    if(pages.length)slides.push({kind:'img',p:p,src:'va/'+pad(pages[vi])+'.jpg',pg:pages[vi],all:pages,vi:vi});else if(!(p.pages||[]).length)slides.push({kind:p.img?'img':'txt',p:p,src:p.img||''});
    if(useMoa&&EXPL.has(p.id)&&c.ex!==false)slides.push({kind:'moa',p:p});});
  if(!slides.length)return;var first=0;if(opt.jump||!slides[0].kind||slides[0].kind!=='brand'){for(var i=0;i<slides.length;i++)if(slides[i].p&&slides[i].p===list[start]){first=i;break;}}
  var vw=$('#vw'),vs=$('#vs'),hasCo=slides[0].kind==='brand';
  $('#vtabs').innerHTML=(hasCo?'<button data-j="co">'+esc(S.me.coName||'Company')+'</button>':'')+list.map(function(p,i){return '<button data-j="'+i+'" class="'+(v&&v.prods.indexOf(p.id)>=0?'dn':'')+'">'+esc(p.name)+'</button>';}).join('');
  vs.innerHTML=slides.map(function(s,i){if(s.kind==='brand')return '<div>'+brandSlide(list)+'</div>';if(s.kind==='co')return '<div>'+coSlide(list,v)+'</div>';if(s.kind==='moa')return '<div class="exs">'+EXPL.html(s.p)+'</div>';
    if(s.pg)return '<div>'+vaHtml(s)+'</div>';
    return '<div>'+(s.src?'<img src="'+esc(s.src)+'" alt="'+esc(s.p.name)+' visual aid" loading="lazy" decoding="async">':'<div class="txt"><h1>'+esc(s.p.name)+'</h1><p>'+esc(s.p.comp)+'</p><p class="mut">'+esc(s.p.use||'')+'</p></div>')+'</div>';}).join('');
  vw.classList.add('on');var idx=-1,timerT=null,pen=$('#vpen'),pctx=pen.getContext('2d'),penOn=false,drawing=null;
  function show(i){var el=vs.children[i];if(el)vs.scrollTo({left:el.offsetLeft,behavior:'auto'});}
  function clearPen(){pctx.clearRect(0,0,pen.width,pen.height);}
  function sizePen(){var r=vs.getBoundingClientRect(),dpr=window.devicePixelRatio||1;pen.style.left=r.left+'px';pen.style.top=r.top+'px';pen.style.width=r.width+'px';pen.style.height=r.height+'px';pen.width=r.width*dpr;pen.height=r.height*dpr;pctx.setTransform(dpr,0,0,dpr,0,0);pctx.lineCap=pctx.lineJoin='round';pctx.lineWidth=5;pctx.strokeStyle='#ff2f6d';}
  function setPen(on){penOn=on;pen.style.display=on?'block':'none';$('#vpenb').classList.toggle('t',on);if(on)sizePen();else clearPen();}
  pen.onpointerdown=function(e){drawing=[e.offsetX,e.offsetY];try{pen.setPointerCapture(e.pointerId);}catch(x){}};
  pen.onpointermove=function(e){if(!drawing)return;pctx.beginPath();pctx.moveTo(drawing[0],drawing[1]);pctx.lineTo(e.offsetX,e.offsetY);pctx.stroke();drawing=[e.offsetX,e.offsetY];};
  pen.onpointerup=pen.onpointercancel=function(){drawing=null;};
  $('#vpenb').onclick=function(){setPen(!penOn);};$('#vpenc').onclick=clearPen;
  function onIdx(){var i=Math.round(vs.scrollLeft/Math.max(1,vs.clientWidth));if(i===idx)return;idx=i;var s=slides[i];if(!s)return;clearPen();
    $('#vinfo').textContent=(s.kind==='brand'?'DHPL – Deepkamal Health Services':s.kind==='co'?(S.me.coName||'Company'):s.p.name+(s.kind==='moa'?' · mode of action':s.pg?' · VA page '+s.pg:''))+' · '+(i+1)+'/'+slides.length;
    $$('#vtabs button').forEach(function(b){var j=b.getAttribute('data-j');b.classList.toggle('on',j==='co'?(s.kind==='co'||s.kind==='brand'):list[+j]===s.p);});
    var on=$('#vtabs button.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
    vbPlay(vs.children[i]);
    if(window.EXPL){if(s.kind==='moa')EXPL.play(vs.children[i]);else EXPL.stop();}
    clearTimeout(timerT);if(v&&s.p)timerT=setTimeout(function(){if(v.prods.indexOf(s.p.id)<0){v.prods.push(s.p.id);if(v.planned.indexOf(s.p.id)<0)v.planned.push(s.p.id);save();if(on)on.classList.add('dn');}},2500);}
  vs.onscroll=function(){clearTimeout(vs._t);vs._t=setTimeout(onIdx,80);};
  function mountMoa(el,p){var box=el.querySelector('.moa'),mode=box.getAttribute('data-mode');
    if(window.MOAPPTUI&&mode!=='ppt')MOAPPTUI.stop();
    if(mode==='ppt'){MOA.unmount();if(window.VIEW3D)VIEW3D.unmount();if(window.MOA2D)MOA2D.stop();MOAPPTUI.start(el,p);return;}
    if(mode==='2d'){MOA.unmount();if(window.VIEW3D)VIEW3D.unmount();MOA2D.start(el,p);return;}
    if(window.MOA2D)MOA2D.stop();
    if(mode==='body'||mode==='prot'){MOA.unmount();var xs=el.querySelector('.moa-x[data-x="'+mode+'"] .moa-stage');
      if(mode==='body')VIEW3D.mountBody(xs,(window.MOAREF&&MOAREF[p.id]&&MOAREF[p.id].org)||[]);
      else{var pc=el.querySelector('.moa-x[data-x="prot"] .v3-pick.on');protInfo(el,p,pc?pc.getAttribute('data-pdb'):VIEW3D.prot(p.id)[0][0]);}
      return;}
    if(window.VIEW3D)VIEW3D.unmount();var stg=el.querySelector('.moa-3d:not(.moa-x) .moa-stage'),lis=$$('.moa-st li',el),pb=el.querySelector('.moa-3d [data-mplay]');
    MOA.mount(stg,p.id,{onStep:function(k){lis.forEach(function(li,j){li.classList.toggle('on',j===k);li.classList.toggle('dn',j<k);});},onProg:function(f){var a=el.querySelector('.moa-st li.on i');if(a)a.style.width=(f*100).toFixed(1)+'%';}});
    if(pb)pb.textContent='Pause';}
  vs.addEventListener('click',function(e){var t=e.target.closest('.moa-tabs [data-mode],.moa-tabs [data-share],.ex [data-share]');if(!t)return;var sl=t.closest('#vs>div'),i=Array.prototype.indexOf.call(vs.children,sl),s=slides[i];if(!s)return;
    if(t.hasAttribute('data-share')){shareMoa(s.p,v);return;}
    var box=sl.querySelector('.moa'),mode=t.getAttribute('data-mode');box.setAttribute('data-mode',mode);$$('.moa-tabs [data-mode]',box).forEach(function(x){x.classList.toggle('on',x===t);});
    var d2=box.querySelector('.moa-2d'),d3=box.querySelector('.moa-3d:not(.moa-x)');if(d2)d2.hidden=mode!=='2d';var dp=box.querySelector('.moa-ppt');if(dp)dp.hidden=mode!=='ppt';d3.hidden=mode!=='3d';$$('.moa-x',box).forEach(function(x){x.hidden=x.getAttribute('data-x')!==mode;});mountMoa(sl,s.p);});
  vs.addEventListener('click',function(e){var b=e.target.closest('.vbd');if(!b)return;var sl=b.closest('#vs>div');
    if(e.target.closest('[data-vv]')){var k=Array.prototype.indexOf.call(vs.children,sl),s=slides[k];if(s&&s.all){e.preventDefault();var x=vs.scrollLeft;s.vi=((s.vi||0)+1)%s.all.length;s.pg=s.all[s.vi];var nb=document.createElement('div');nb.innerHTML=vaHtml(s);b.parentNode.replaceChild(nb.firstChild,b);vs.scrollLeft=x;requestAnimationFrame(function(){vs.scrollLeft=x;show(k);});vbPlay(sl);$('#vinfo').textContent=s.p.name+' · VA page '+s.pg+' · '+(k+1)+'/'+slides.length;}return;}
    if(e.target.closest('[data-vbr]'))vbPlay(sl);else if(!b.classList.contains('done'))vbPlay(sl,true);});
  vs.addEventListener('click',function(e){var t=e.target.closest('[data-v3],.v3-pick');if(!t)return;var sl=t.closest('#vs>div'),i=Array.prototype.indexOf.call(vs.children,sl),s=slides[i];if(!s)return;
    if(t.classList.contains('v3-pick')){$$('.v3-pick',sl).forEach(function(x){x.classList.toggle('on',x===t);});protInfo(sl,s.p,t.getAttribute('data-pdb'));return;}
    VIEW3D.ctl(t.getAttribute('data-v3'));});
  vs.onclick=function(e){var b=e.target.closest('[data-s],[data-mplay],[data-mprev],[data-mnext],[data-goto]');if(!b)return;if(!b.hasAttribute('data-goto')&&!window.MOA)return;if(b.closest('.moa-2d'))return;var el=b.closest('.moa'),cur=$$('.moa-st li',el||vs).findIndex(function(li){return li.classList.contains('on');}),n=$$('.moa-st li',el||vs).length;
    if(b.hasAttribute('data-goto')){var j=+b.getAttribute('data-goto');for(var q=0;q<slides.length;q++)if(slides[q].p===list[j]){show(q);break;}return;}
    if(b.hasAttribute('data-s'))MOA.go(+b.getAttribute('data-s'));else if(b.hasAttribute('data-mprev'))MOA.go(Math.max(0,cur-1));else if(b.hasAttribute('data-mnext'))MOA.go(Math.min(n-1,cur+1));
    else{var pl=MOA.toggle();b.textContent=pl?'Pause':'Play';}};
  $('#vtabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;var j=b.getAttribute('data-j');if(j==='co')return show(0);var p=list[+j];for(var i=0;i<slides.length;i++)if(slides[i].p===p){show(i);break;}};
  $('#vwprev').onclick=function(){show(Math.max(0,idx-1));};$('#vwnext').onclick=function(){show(Math.min(slides.length-1,idx+1));};
  $('#vclose').onclick=close;
  function key(e){if(e.key==='ArrowRight')$('#vwnext').click();else if(e.key==='ArrowLeft')$('#vwprev').click();else if(e.key==='Escape')close();}
  document.addEventListener('keydown',key);window.addEventListener('resize',onRs);function onRs(){if(penOn)sizePen();}
  function close(){vbStop();clearTimeout(timerT);setPen(false);if(window.EXPL)EXPL.stop();if(window.MOA)MOA.unmount();if(window.MOA2D)MOA2D.stop();if(window.VIEW3D)VIEW3D.unmount();if(window.MOAPPTUI)MOAPPTUI.stop();vw.classList.remove('on');vs.innerHTML='';document.removeEventListener('keydown',key);window.removeEventListener('resize',onRs);if(v&&VREFRESH&&$('#ov').classList.contains('on'))VREFRESH();}
  requestAnimationFrame(function(){show(first);setTimeout(onIdx,60);});}
function vaHtml(s){var g=s.all?s.all[s.vi||0]:s.pg,vv=s.all&&s.all.length>1?'<button class="vb-v" data-vv>⇄ Version '+((s.vi||0)+1)+' of '+s.all.length+'</button>':'';
  if(window.VABUILD&&VABUILD[pad(g)]&&!S.me.buildOff)return vaBuild(pad(g),s.p,vv);
  return '<div class="vbd done" style="background:#fff"><img class="vb-plate" src="va/'+pad(g)+'.jpg" alt="'+esc(s.p.name)+' visual aid">'+vv+'</div>';}
function vaBuild(pg,p,vv){var B=VABUILD[pg];
  return '<div class="vbd" data-pg="'+pg+'"><img class="vb-plate" src="va/plate/'+pg+'.jpg" alt="'+esc(p.name)+' visual aid" decoding="async">'+B.map(function(b,i){var w=b[2]-b[0],h=b[3]-b[1],
    px=w>=.999?0:b[0]/(1-w)*100,py=h>=.999?0:b[1]/(1-h)*100;
    var c=b[5]||(i===0?'t':b[4]?'p':'d');return '<i class="vb-e vb-'+c+'" style="left:'+(b[0]*100).toFixed(3)+'%;top:'+(b[1]*100).toFixed(3)+'%;width:'+(w*100).toFixed(3)+'%;height:'+(h*100).toFixed(3)+'%;background-image:url(va/'+pg+'.jpg);background-size:'+(100/w).toFixed(3)+'% '+(100/h).toFixed(3)+'%;background-position:'+px.toFixed(3)+'% '+py.toFixed(3)+'%"></i>';}).join('')+
    (vv||'')+'<button class="vb-r" data-vbr aria-label="Replay build">↻ Replay</button></div>';}
var VBT=[];
function vbStop(){VBT.forEach(clearTimeout);VBT=[];}
function vbPlay(el,instant){vbStop();var box=el&&el.querySelector('.vbd');if(!box)return;var es=box.querySelectorAll('.vb-e');
  Array.prototype.forEach.call(es,function(e){e.classList.remove('on');});box.classList.remove('done');
  if(instant){Array.prototype.forEach.call(es,function(e){e.classList.add('on');});box.classList.add('done');return;}
  var t=250;Array.prototype.forEach.call(es,function(e,i){VBT.push(setTimeout(function(){e.classList.add('on');if(i===es.length-1)box.classList.add('done');},t));var cl=e.classList;t+=cl.contains('vb-t')?1100:cl.contains('vb-u')?800:cl.contains('vb-s')?1200:cl.contains('vb-p')?900:650;});}
function moaSlide(p){var d=MOA.data(p.id),m=window.MOA2D&&MOA2D.data(p.id),rl=m?MOA2D.refList(p.id):null,has2=!!m,pm=window.VIEW3D&&VIEW3D.prot(p.id);
  var steps=m?m.steps.map(function(st,i){return '<li data-s="'+i+'"><span>'+esc(st[0])+' '+MOA2D.cites(p.id,i,rl)+'</span><b><i></i></b></li>';}).join(''):d.steps.map(function(t,i){return '<li data-s="'+i+'"><span>'+esc(t)+'</span><b><i></i></b></li>';}).join('');
  var hp=window.MOAPPTUI&&MOAPPTUI.has(p.id),m0=hp?'ppt':has2?'2d':'3d';
  return '<div class="moa" data-mode="'+m0+'"><div class="moa-tabs">'+(hp?'<button data-mode="ppt" class="on">MoA slides</button>':'')+(has2?'<button data-mode="2d"'+(m0==='2d'?' class="on"':'')+'>2D explainer</button>':'')+(window.VIEW3D?'<button data-mode="body">Body 3D</button>'+(pm?'<button data-mode="prot">Protein 3D</button>':''):'')+'<button data-mode="3d"'+(m0==='3d'?' class="on"':'')+'>Cell animation</button><span class="sp"></span><button data-share="'+esc(p.id)+'" class="wa">Share on WhatsApp</button></div>'+
  '<div class="moa-body">'+(hp?'<div class="moa-ppt">'+MOAPPTUI.html(p)+'</div>':'')+(has2?'<div class="moa-2d"'+(m0==='2d'?'':' hidden')+'>'+MOA2D.html(p)+'</div>':'')+
  (window.VIEW3D?bodyPane(p)+(pm?protPane(p,pm):''):'')+
  '<div class="moa-3d"'+(m0==='3d'?'':' hidden')+'><div class="moa-stage"></div><div class="moa-pn"><div class="moa-k">Mode of action · drag the model to rotate</div><h2>'+esc(p.name)+'</h2><div class="moa-comp">'+esc(p.comp)+'</div>'+
  '<ol class="moa-st">'+steps+'</ol>'+
  '<div class="moa-ctl"><button data-mprev aria-label="Previous step">‹ Step</button><button data-mplay>Pause</button><button data-mnext aria-label="Next step">Step ›</button></div>'+
  (m?'<details class="m2-ref"><summary>References ('+rl.list.length+')</summary>'+MOA2D.refsHtml(p.id)+'</details>':'')+
  '<div class="moa-note">Simplified illustration. Check claims against the cited sources and your company’s approved material.</div></div></div></div></div>';}
function bodyPane(p){var r=window.MOAREF&&MOAREF[p.id],org=VIEW3D.orgKeys(r?r.org:[]),f=org.some(function(k){return k==='uterus'||k==='ovary';});
  return '<div class="moa-x moa-3d" data-x="body" hidden><div class="moa-stage"></div><div class="moa-pn"><div class="moa-k">Real 3D anatomy · drag to rotate · pinch to zoom</div><h2>'+esc(p.name)+'</h2><div class="moa-comp">'+esc(p.comp)+'</div>'+
  '<div class="v3-h">Where it acts</div><div class="m2-orgs">'+org.map(function(k){return '<span>'+esc(VIEW3D.orgName(k))+'</span>';}).join('')+'</div>'+
  (r&&r.site?'<p class="v3-p">'+esc(r.site)+'</p>':'')+
  '<div class="moa-ctl"><button data-v3="whole">Whole body</button><button data-v3="organ">Zoom to organ</button></div>'+
  '<div class="anat-credit">Organ meshes: '+(f?'HuBMAP 3D Reference Organ Set, female v1.5 (Browne &amp; Schlehlein, CC BY 4.0)':'BodyParts3D © DBCLS (CC BY 4.0)')+', simplified for the iPad.'+(f?'':' This male model has airways but no lung tissue, and no peripheral nerves.')+'</div></div></div>';}
function protPane(p,pm){return '<div class="moa-x moa-3d" data-x="prot" hidden><div class="moa-stage"></div><div class="moa-pn"><div class="moa-k">Drug target · real crystal structure · drag to rotate</div><h2>'+esc(p.name)+'</h2>'+
  (pm.length>1?'<div class="v3-picks">'+pm.map(function(x,i){return '<button class="v3-pick'+(i?'':' on')+'" data-pdb="'+x[0]+'">'+esc(VIEW3D.title(x[0]))+'</button>';}).join('')+'</div>':'')+
  '<div class="v3-info"></div><div class="moa-ctl"><button data-v3="whole">Whole protein</button><button data-v3="site">Binding site</button></div>'+
  '<div class="anat-credit">Structure data: RCSB Protein Data Bank (CC0). The ribbon follows the protein backbone, coloured from the start of the chain (blue) to the end (red).</div></div></div>';}
function protInfo(el,p,id){var pm=VIEW3D.prot(p.id)||[],row=pm.filter(function(x){return x[0]===id;})[0]||pm[0];if(!row)return;var box=el.querySelector('.moa-x[data-x="prot"]'),inf=box.querySelector('.v3-info');
  inf.innerHTML='<div class="v3-h">'+esc(VIEW3D.title(row[0]))+'</div><p class="v3-p">'+esc(row[1])+'</p><p class="v3-p v3-src">Loading…</p>';
  VIEW3D.mountProt(box.querySelector('.moa-stage'),row[0]);
  var tries=0;(function w(){var d=VIEW3D.data();if(d&&d.id===row[0].toUpperCase()){inf.querySelector('.v3-src').innerHTML=esc(d.t)+(d.lig?'<br>Bound molecule: <b>'+esc(d.lig.n)+'</b>'+(d.pkr?' · '+d.pkr+' residues around it':''):'')+'<br>Source: <a href="https://www.rcsb.org/structure/'+d.id+'" target="_blank" rel="noopener">RCSB PDB '+d.id+'</a> · doi:'+esc(d.doi);
      box.querySelector('[data-v3="site"]').hidden=!d.lig;return;}if(++tries<60)setTimeout(w,150);else inf.querySelector('.v3-src').textContent='Structure needs one online visit to download.';})();}
var BRANDS=[['DHPL-CV',800,128,'celiclave'],['CREATLOG',318,254,'creatlog'],['DEEPOXIME',1278,254,'deepoxime'],['DEEPCHARGE',252,393,'deepcharge'],['DEEPFIX',1347,393,'deepfix'],['DEEP D3 NANO',235,525,'deep-d3'],['REJUDEEP',1361,525,'rejudeep'],['NITRODEEP',296,681,'nitrodeep'],['ROSEDEEP',1302,681,'rosedeep'],['URSODEEP',502,838,'ursodeep'],['DEEPOLIV',1096,838,'deepoliv']];
function brandSlide(list){return '<div class="brd"><img src="co/brands.jpg" alt="DHPL Deepkamal Health Services Pvt. Ltd. – brand portfolio">'+BRANDS.map(function(b,i){var j=-1;list.some(function(p,k){if(p.id.indexOf(b[3])===0){j=k;return true;}});
  return '<button class="brd-h'+(j>=0?' in':'')+'" style="left:'+(b[1]/1597*100-13.6).toFixed(2)+'%;top:'+(b[2]/985*100-3.7).toFixed(2)+'%;animation-delay:'+(0.5+i*.12).toFixed(2)+'s"'+(j>=0?' data-goto="'+j+'"':' disabled')+' aria-label="'+b[0]+'"></button>';}).join('')+'</div>';}
function coSlide(list,v){var me=S.me,dc=v?doc(v.doc):null,has=!!(me.coName||me.logo);
  return '<div class="co"><div class="co-band"></div><div class="co-in">'+(me.logo?'<img class="co-logo" src="'+me.logo+'" alt="Company logo">':'<div class="co-logo co-ph">'+esc((me.coName||'Your company').split(/\s+/).map(function(w){return w[0];}).join('').slice(0,3).toUpperCase())+'</div>')+
    '<h1>'+esc(me.coName||'Your company name')+'</h1>'+(me.coTag?'<p class="co-tag">'+esc(me.coTag)+'</p>':'')+
    '<div class="co-meta">'+esc([me.coDiv,me.coWeb,me.coAddr].filter(Boolean).join('  ·  '))+'</div>'+
    (has?'':'<p class="co-tip">Add your company logo and details in Settings › Company slide.</p>')+
    '<div class="co-row"><div class="co-rep"><small>Presented by</small><b>'+esc(me.name||'Your name')+'</b><span>'+esc([me.hq,me.phone].filter(Boolean).join(' · '))+'</span></div>'+
    (dc?'<div class="co-rep"><small>For</small><b>'+esc(dc.name)+'</b><span>'+esc([dc.qual,dc.clinic].filter(Boolean).join(' · '))+'</span></div>':'')+'</div>'+
    (list.length?'<div class="co-ag"><small>Today’s discussion</small><div>'+list.map(function(p,j){return '<button data-goto="'+j+'">'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="">':'')+'<span>'+esc(p.name)+'</span></button>';}).join('')+'</div></div>':'')+'</div></div>';}

/* ---------- WhatsApp sharing & study updates ---------- */
var IDB=null;function idb(cb){if(IDB)return cb(IDB);try{var r=indexedDB.open('detaildesk-files',1);r.onupgradeneeded=function(){r.result.createObjectStore('pdf');};r.onsuccess=function(){IDB=r.result;cb(IDB);};r.onerror=function(){cb(null);};}catch(e){cb(null);}}
function pdfPut(id,blob,cb){idb(function(db){if(!db)return cb&&cb(false);var t=db.transaction('pdf','readwrite');t.objectStore('pdf').put(blob,id);t.oncomplete=function(){cb&&cb(true);};t.onerror=function(){cb&&cb(false);};});}
function pdfGet(id,cb){idb(function(db){if(!db)return cb(null);var q=db.transaction('pdf').objectStore('pdf').get(id);q.onsuccess=function(){cb(q.result||null);};q.onerror=function(){cb(null);};});}
function pdfDel(id){idb(function(db){if(db)db.transaction('pdf','readwrite').objectStore('pdf').delete(id);});}
function library(id){var out=[],R=window.REFS||{},m=window.MOA2D&&MOA2D.data(id);if(m){MOA2D.refList(id).list.forEach(function(k){var r=R[k];if(!r)return;
    if(window.OA&&OA[k])out.push({kind:'Open-access full text (free PDF)',title:r[0],src:r[1],url:'https://pmc.ncbi.nlm.nih.gov/articles/'+OA[k]+'/'});
    else if(/StatPearls|Bookshelf/.test(r[1]))out.push({kind:'StatPearls chapter (free, NCBI)',title:r[0],src:r[1],url:r[2]});
    else out.push({kind:'PubMed abstract',title:r[0],src:r[1],url:r[2]});});}
  ((window.FDA||{})[id]||[]).forEach(function(g){out.push({kind:'FDA prescribing information · public domain (PDF on label page)',title:g.replace(/\b\w/g,function(c){return c.toUpperCase();})+' — US FDA label',src:'DailyMed, U.S. National Library of Medicine',url:'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query='+encodeURIComponent(g)});});
  return out;}
function libText(p,d){return '*'+p.name+'* — '+d.title+'\n'+d.kind+'\n'+d.src+'\n'+d.url+sig();}
function sharePdf(u,p){pdfGet(u.id,function(b){if(!b)return toast('PDF not found on this iPad');var f;try{f=new File([b],(u.title||'study').replace(/[^\w\- ]+/g,'').slice(0,60)+'.pdf',{type:'application/pdf'});}catch(e){return toast('This iPad cannot share files from here');}
  var data={files:[f],title:p.name+' — '+u.title,text:p.name+' — '+u.title+'\nReference: '+u.src+(u.url?'\n'+u.url:'')};
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share(data).then(function(){S.shares.push({id:uid(),doc:'',ph:'',prod:p.id,kind:'Study PDF',title:u.title,t:Date.now()});save(true);}).catch(function(){});
  else toast('File sharing is not supported here. Use "Share on WhatsApp" to send the link.');});}
function normPhone(x){var d=String(x||'').replace(/\D/g,'');var cc=(S.me.cc||'91').replace(/\D/g,'');if(d.length===10)d=cc+d;else if(d.length===11&&d[0]==='0')d=cc+d.slice(1);return d.length>=11?d:'';}
function sig(){var me=S.me;return '\n\n— '+[me.name,me.coName,me.phone].filter(Boolean).join(' | ');}
function updText(p,u){return '*'+p.name+' — '+u.title+'*'+(u.date?'\n'+niceDate(u.date):'')+'\n\n'+u.text+'\n\n*Reference:* '+u.src+(u.url?'\n'+u.url:'')+sig();}
function shareMoa(p,v){if(!window.MOA2D||!MOA2D.has(p.id))return toast('No referenced summary for this product yet');shareDialog({text:MOA2D.shareText(p)+sig(),doc:v?v.doc:'',prod:p.id,kind:'MoA summary',title:'How '+p.name+' works'});}
function shareDialog(o){var w=document.createElement('div');w.className='dlg';var docs=S.doctors.filter(function(d){return d.phone;}).sort(function(a,b){return a.name.localeCompare(b.name);});
  w.innerHTML='<div style="width:min(560px,94vw);max-height:88vh;overflow-y:auto"><h2>Share on WhatsApp</h2><p class="sm mut" style="margin-top:0">Opens WhatsApp with the message ready for this number. You don’t need to save the number as a contact.</p>'+
   '<label class="f">Doctor<select id="sh_doc"><option value="">— type a number below —</option>'+docs.map(function(d){return '<option value="'+d.id+'"'+(d.id===o.doc?' selected':'')+'>'+esc(d.name)+' · '+esc(d.phone)+'</option>';}).join('')+'</select></label>'+
   '<label class="f" style="margin-top:10px">WhatsApp number<input id="sh_ph" type="tel" inputmode="tel" placeholder="10-digit mobile, e.g. 98765 43210"></label>'+
   '<label class="f" style="margin-top:10px">Message<textarea id="sh_tx" style="min-height:220px;font-size:14px">'+esc(o.text)+'</textarea></label>'+
   '<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-x>Cancel</button><a class="btn p" id="sh_go" target="_blank" rel="noopener">Open WhatsApp</a></div></div>';
  document.body.appendChild(w);var sel=$('#sh_doc',w),ph=$('#sh_ph',w),tx=$('#sh_tx',w),go=$('#sh_go',w);
  function fill(){var d=doc(sel.value);if(d)ph.value=d.phone;upd();}
  function upd(){var n=normPhone(ph.value);go.href=n?'https://wa.me/'+n+'?text='+encodeURIComponent(tx.value):'#';go.classList.toggle('off',!n);}
  sel.onchange=fill;ph.oninput=upd;tx.oninput=upd;fill();
  go.onclick=function(e){var n=normPhone(ph.value);if(!n){e.preventDefault();toast('Enter a valid mobile number');return;}
    S.shares.push({id:uid(),doc:sel.value||'',ph:n,prod:o.prod||'',kind:o.kind||'',title:o.title||'',t:Date.now()});save(true);setTimeout(function(){w.remove();toast('Opening WhatsApp…');},300);};
  w.onclick=function(e){if(e.target===w||e.target.hasAttribute('data-x'))w.remove();};}
function productInfo(id){var p=prod(id);if(!p)return;var m=window.MOA2D&&MOA2D.data(id),rl=m?MOA2D.refList(id):null,ups=S.updates.filter(function(u){return u.prod===id;}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');});
  var body='<div class="sm mut">'+esc(p.comp)+'</div>'+
   (m?'<div class="sec">How it works · referenced</div><ol style="margin:0;padding-left:20px">'+m.steps.map(function(st,i){return '<li style="margin-bottom:6px">'+esc(st[0])+' '+MOA2D.cites(id,i,rl)+'</li>';}).join('')+'</ol><div class="sec">References</div>'+MOA2D.refsHtml(id)+'<button class="btn s" id="pi_moa" style="margin-top:6px">Share mode of action on WhatsApp</button>':'<div class="empty" style="margin-top:12px">No referenced mode of action for this product yet.</div>')+
   (function(){var L=library(id);return L.length?'<div class="sec">Free studies & labels to share</div><div class="list">'+L.map(function(d,i){return '<div class="item" style="cursor:default;padding:9px 12px"><div style="flex:1"><div class="nm" style="font-size:14.5px"><a href="'+esc(d.url)+'" target="_blank" rel="noopener">'+esc(d.title)+'</a></div><div class="meta">'+esc(d.kind)+'</div></div><button class="btn t s" data-lib="'+i+'">WhatsApp</button></div>';}).join('')+'</div>':'';})()+
   '<div class="row" style="margin:20px 0 8px"><h3 style="margin:0;flex:1">Study updates</h3><button class="btn p s" id="pi_add">+ Add update</button></div>'+
   (ups.length?'<div class="list">'+ups.map(function(u){var n=S.shares.filter(function(x){return x.title===u.title&&x.prod===id;}).length;return '<div class="card" style="padding:12px 14px"><div class="row"><b style="flex:1">'+esc(u.title)+'</b><span class="sm mut">'+(u.date?niceDate(u.date):'')+'</span></div><p style="margin:6px 0">'+esc(u.text)+'</p><div class="sm mut">Reference: '+(u.url?'<a href="'+esc(u.url)+'" target="_blank" rel="noopener">'+esc(u.src)+'</a>':esc(u.src))+'</div>'+
     '<div class="row" style="margin-top:8px"><button class="btn t s" data-ush="'+u.id+'">Share on WhatsApp</button>'+(u.pdf?'<button class="btn s" data-upf="'+u.id+'">Send PDF file</button>':'')+'<button class="btn s" data-ued="'+u.id+'">Edit</button><button class="btn s d" data-udel="'+u.id+'">Delete</button><span class="sp"></span><span class="sm mut">'+(n?'Shared '+n+'×':'')+'</span></div></div>';}).join('')+'</div>':'<div class="empty">Add new study findings for '+esc(p.name)+' with their reference, then share them with doctors on WhatsApp.</div>');
  openPanel(esc(p.name),body,{mount:function(b){
    if($('#pi_moa'))$('#pi_moa').onclick=function(){shareMoa(p,null);};$('#pi_add').onclick=function(){updatePanel(id,null);};
    b.onclick=function(e){var t=e.target.closest('[data-ush],[data-ued],[data-udel],[data-lib],[data-upf]');if(!t)return;var u;
      if(t.hasAttribute('data-lib')){var d=library(id)[+t.getAttribute('data-lib')];shareDialog({text:libText(p,d),prod:id,kind:d.kind,title:d.title});return;}
      if((u=t.getAttribute('data-upf'))){sharePdf(S.updates.filter(function(q){return q.id===u;})[0],p);return;}
      if((u=t.getAttribute('data-ush'))){var x=S.updates.filter(function(q){return q.id===u;})[0];shareDialog({text:updText(p,x),prod:id,kind:'Study update',title:x.title});}
      else if((u=t.getAttribute('data-ued')))updatePanel(id,u);
      else if((u=t.getAttribute('data-udel')))ask('Delete this study update?','Delete',function(){S.updates=S.updates.filter(function(q){return q.id!==u;});pdfDel(u);save(true);productInfo(id);},true);};}});}
function updatePanel(pid,uid0){var p=prod(pid),u=uid0?S.updates.filter(function(q){return q.id===uid0;})[0]:{id:uid(),prod:pid,date:today(),title:'',text:'',src:'',url:''},isNew=!uid0;
  openPanel((isNew?'New study update · ':'Edit update · ')+esc(p.name),'<label class="f">Headline<input id="u_t" value="'+esc(u.title)+'" placeholder="e.g. New meta-analysis on renal protection"></label>'+
   '<label class="f" style="margin-top:10px">Date<input type="date" id="u_d" value="'+esc(u.date)+'"></label>'+
   '<label class="f" style="margin-top:10px">Key finding (in your words)<textarea id="u_x" style="min-height:110px">'+esc(u.text)+'</textarea></label>'+
   '<label class="f" style="margin-top:10px">Reference (authors, journal, year) <b style="color:var(--red)">required</b><input id="u_s" value="'+esc(u.src)+'" placeholder="e.g. Mehta KK et al. J Assoc Physicians India 2024"></label>'+
   '<label class="f" style="margin-top:10px">Link (PubMed / DOI)<input id="u_u" type="url" value="'+esc(u.url)+'" placeholder="https://pubmed.ncbi.nlm.nih.gov/…"></label>'+
   '<label class="f" style="margin-top:10px">Attach the study PDF (optional, open-access or your company copy)<input type="file" id="u_f" accept="application/pdf"></label><div class="sm mut" id="u_fs">'+(u.pdf?'PDF attached: '+esc(u.pdf):'')+'</div>'+
   '<p class="sm mut">Only share findings you can verify in the source, and follow your company’s rules for promotional material.</p>'+
   '<div class="row"><button class="btn p" id="u_save">Save</button></div>',{mount:function(){
     $('#u_save').onclick=function(){u.title=$('#u_t').value.trim();u.date=$('#u_d').value;u.text=$('#u_x').value.trim();u.src=$('#u_s').value.trim();u.url=$('#u_u').value.trim();
       if(!u.title||!u.text)return toast('Add a headline and the finding');if(!u.src&&!u.url)return toast('A reference is required');if(u.url&&!/^https?:\/\//.test(u.url))return toast('Link must start with https://');
       var fl=$('#u_f').files[0];if(fl){if(fl.size>15e6)return toast('PDF is larger than 15 MB');pdfPut(u.id,fl,function(ok){if(ok){u.pdf=fl.name;}else toast('Could not store the PDF on this iPad');if(isNew&&S.updates.indexOf(u)<0)S.updates.push(u);save(true);productInfo(pid);});return;}
       if(isNew)S.updates.push(u);save(true);productInfo(pid);};}});}
/* ---------- prescription reminders & doctor requests ---------- */
var REMEV=[['','Off'],['7','Every week'],['15','Every 15 days'],['30','Every month']];
function remDue(d){var r=d.rem||{};if(!r.every||!(d.rx||[]).length)return false;return !r.last||addDays(r.last,+r.every)<=today();}
function reqDue(d){return (d.reqs||[]).filter(function(q){return !q.done&&q.due&&q.due<=today();});}
function remText(d,withQ){var me=S.me,L=(d.rx||[]).map(function(x){var p=prod(x.p);return p?'• *'+p.name+'* – '+p.comp+(withQ&&x.q?' ('+x.q+')':''):'';}).filter(Boolean);
  return 'Dear '+(/^dr\b/i.test(d.name)?d.name:'Dr. '+d.name)+',\nGreetings from '+String(me.coName||'DHPL').replace(/\.$/,'')+'.\n\nA gentle reminder for our products you prescribe:\n'+L.join('\n')+'\n\nThank you for your continued trust and support.'+sig();}
function remCard(){var due=S.doctors.filter(remDue),rq=[];S.doctors.forEach(function(d){reqDue(d).forEach(function(q){rq.push([d,q]);});});
  if(!due.length&&!rq.length)return '';
  return '<div class="card" style="margin-bottom:16px;border-color:var(--teal)"><h3 style="margin:0 0 8px">🔔 Reminders due · '+(due.length+rq.length)+'</h3><div class="list">'+
   due.map(function(d){var r=d.rem||{};return '<div class="item" data-doc="'+d.id+'"><div style="flex:1"><div class="nm">'+esc(d.name)+'</div><div class="meta">WhatsApp reminder · '+esc((d.rx||[]).map(function(x){return (prod(x.p)||{}).name;}).filter(Boolean).join(', '))+' · '+(r.last?'last sent '+niceDate(r.last):'never sent')+'</div></div><button class="btn t s" data-remd="'+d.id+'">Send</button><button class="btn s" data-remsk="'+d.id+'">Skip</button></div>';}).join('')+
   rq.map(function(a){return '<div class="item" data-doc="'+a[0].id+'"><div style="flex:1"><div class="nm">'+esc(a[0].name)+' asked: '+esc(a[1].t)+'</div><div class="meta">Request · due '+niceDate(a[1].due)+'</div></div><button class="btn p s" data-reqok="'+a[0].id+'|'+a[1].id+'">Done</button></div>';}).join('')+'</div></div>';}
function remHook(m){$$('[data-remd],[data-remsk],[data-reqok]',m).forEach(function(b){b.onclick=function(e){e.stopPropagation();var v;
  if((v=b.getAttribute('data-remd')))return remDialog(doc(v),render);
  if((v=b.getAttribute('data-remsk'))){var d=doc(v);d.rem=d.rem||{};d.rem.last=today();save(true);render();return;}
  v=b.getAttribute('data-reqok').split('|');(doc(v[0]).reqs||[]).forEach(function(q){if(q.id===v[1]){q.done=true;q.doneOn=today();}});save(true);render();};});}
function remDialog(d,after){if(!d)return;var rx=(d.rx||[]).filter(function(x){return prod(x.p);});if(!rx.length)return toast('Add the products he prescribes first');
  var withQ=rx.some(function(x){return x.q;}),files={},ready=0;
  var w=document.createElement('div');w.className='dlg';
  w.innerHTML='<div style="width:min(600px,95vw);max-height:90vh;overflow-y:auto"><h2>Reminder for '+esc(d.name)+'</h2>'+
   '<label class="f">WhatsApp number<input id="rm_ph" type="tel" inputmode="tel" value="'+esc(d.phone||'')+'" placeholder="10-digit mobile"></label>'+
   '<label class="row" style="cursor:pointer;margin-top:10px;font-weight:600"><input type="checkbox" id="rm_q" style="width:24px;min-height:24px"'+(withQ?' checked':'')+'> Include quantities / quota in the message</label>'+
   '<label class="f" style="margin-top:8px">Message<textarea id="rm_tx" style="min-height:200px;font-size:14px"></textarea></label>'+
   '<div class="sec">Product images to send</div><div class="row" id="rm_im" style="gap:8px;flex-wrap:wrap">'+rx.map(function(x){var p=prod(x.p),src=thumb(p,true);return src?'<label style="cursor:pointer;text-align:center;width:118px"><img src="'+esc(thumb(p))+'" alt="" style="width:118px;border-radius:8px;display:block"><span class="sm"><input type="checkbox" data-im="'+p.id+'" checked style="width:18px;min-height:18px;vertical-align:middle"> '+esc(p.name)+'</span></label>':'';}).join('')+'</div>'+
   '<p class="sm mut">Step 1 opens WhatsApp with the message for this number. Step 2 opens the share sheet: pick WhatsApp, then '+esc(d.name)+'.</p>'+
   '<div class="row" style="justify-content:flex-end;margin-top:10px;flex-wrap:wrap"><button class="btn" data-x>Close</button><a class="btn t" id="rm_go" target="_blank" rel="noopener">1 · Send message</a><button class="btn p" id="rm_img">2 · Send images</button></div></div>';
  document.body.appendChild(w);var ph=$('#rm_ph',w),tx=$('#rm_tx',w),go=$('#rm_go',w),q=$('#rm_q',w);
  tx.value=remText(d,q.checked);
  function upd(){var n=normPhone(ph.value);go.href=n?'https://wa.me/'+n+'?text='+encodeURIComponent(tx.value):'#';go.classList.toggle('off',!n);}
  q.onchange=function(){tx.value=remText(d,q.checked);upd();};ph.oninput=upd;tx.oninput=upd;upd();
  rx.forEach(function(x){var p=prod(x.p),src=thumb(p,true);if(!src)return;fetch(src).then(function(r){return r.blob();}).then(function(b){try{files[p.id]=new File([b],p.name.replace(/[^\w\- ]+/g,'')+'.jpg',{type:'image/jpeg'});}catch(e){}ready++;}).catch(function(){});});
  function mark(kind){d.rem=d.rem||{};d.rem.last=today();S.shares.push({id:uid(),doc:d.id,ph:normPhone(ph.value),prod:rx[0].p,kind:kind,title:'Prescription reminder',t:Date.now()});save(true);}
  go.onclick=function(e){if(!normPhone(ph.value)){e.preventDefault();return toast('Enter a valid mobile number');}if(!d.phone){d.phone=ph.value.trim();}mark('Reminder message');toast('Opening WhatsApp… then come back for step 2');};
  $('#rm_img',w).onclick=function(){var F=$$('[data-im]',w).filter(function(c){return c.checked;}).map(function(c){return files[c.getAttribute('data-im')];}).filter(Boolean);
    if(!F.length)return toast('Images are still loading – try again in a moment');
    if(!(navigator.canShare&&navigator.canShare({files:F})))return toast('This browser cannot share images. Update iPadOS / Safari.');
    navigator.share({files:F}).then(function(){mark('Reminder images');toast('Images shared');}).catch(function(){});};
  w.onclick=function(e){if(e.target===w||e.target.hasAttribute('data-x')){w.remove();if(after)after();}};}
function callShare(v){var dc=doc(v.doc)||{},list=v.planned.slice();v.prods.forEach(function(x){if(list.indexOf(x)<0)list.push(x);});
  var items=[];list.forEach(function(id){var p=prod(id);if(!p)return;if(window.MOA2D&&MOA2D.has(id))items.push({p:p,k:'m',t:'How '+p.name+' works (with references)'});S.updates.filter(function(u){return u.prod===id;}).forEach(function(u){items.push({p:p,k:'u',u:u,t:p.name+' — '+u.title});});});
  var w=document.createElement('div');w.className='dlg';w.innerHTML='<div style="width:min(520px,94vw);max-height:80vh;overflow-y:auto"><h2>Share with '+esc(dc.name||'doctor')+'</h2>'+(dc.phone?'':'<p class="sm" style="color:var(--amber)">No phone saved for this doctor; you can type it in the next step.</p>')+
    '<div class="list">'+(items.length?items.map(function(x,i){return '<button class="item" data-i="'+i+'" style="text-align:left;width:100%"><div style="flex:1"><div class="nm">'+esc(x.t)+'</div><div class="meta">'+(x.k==='m'?'Mode of action summary':'Study update · '+esc(x.u.src))+'</div></div></button>';}).join(''):'<div class="empty">No referenced content for this call’s products yet.</div>')+'</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-x>Close</button></div></div>';
  document.body.appendChild(w);w.onclick=function(e){if(e.target===w||e.target.hasAttribute('data-x')){w.remove();return;}var b=e.target.closest('[data-i]');if(!b)return;var x=items[+b.getAttribute('data-i')];w.remove();
    if(x.k==='m')shareDialog({text:MOA2D.shareText(x.p)+sig(),doc:v.doc,prod:x.p.id,kind:'MoA summary',title:'How '+x.p.name+' works'});else shareDialog({text:updText(x.p,x.u),doc:v.doc,prod:x.p.id,kind:'Study update',title:x.u.title});};}

/* ---------- pickers ---------- */
function pickDoctor(cb,exclude,cancel){var q='',picked=false;exclude=exclude||[];
  function list(){var a=S.doctors.filter(function(d){return exclude.indexOf(d.id)<0&&(d.name+' '+d.clinic+' '+d.area+' '+d.spec).toLowerCase().indexOf(q)>=0;});
    return a.length?a.map(function(d){return '<div class="item" data-pick="'+d.id+'"><div style="flex:1"><div class="nm">'+esc(d.name)+' <span class="chip">'+esc(d.spec)+'</span></div><div class="meta">'+esc([d.clinic,d.area].filter(Boolean).join(' · '))+'</div></div>'+patchChip(d.patch)+'</div>';}).join(''):'<div class="empty">No doctors found. Add doctors in the Doctors tab.</div>';}
  openPanel('Choose doctor','<input id="pq" placeholder="Search name, clinic, area" style="margin-bottom:12px"><div class="list" id="pl">'+list()+'</div>',{onClose:function(){if(!picked&&cancel)setTimeout(cancel,0);},mount:function(b){$('#pq').oninput=function(){q=this.value.toLowerCase();$('#pl').innerHTML=list();};b.onclick=function(e){var t=e.target.closest('[data-pick]');if(t){var id=t.getAttribute('data-pick');picked=true;closePanel();cb(id);}};}});}
function pickProduct(cb){var q='';
  var wrap=document.createElement('div');wrap.className='dlg';wrap.innerHTML='<div style="width:min(560px,94vw);max-height:80vh;display:flex;flex-direction:column"><div class="row" style="margin-bottom:10px"><h2 style="margin:0;flex:1">Add product</h2><button class="btn s" data-x>Close</button></div><input id="ppq" placeholder="Search product or molecule" style="margin-bottom:10px"><div class="list" id="ppl" style="overflow-y:auto"></div></div>';
  document.body.appendChild(wrap);
  function draw(){$('#ppl',wrap).innerHTML=prods().filter(function(p){return (p.name+' '+p.comp+' '+p.use).toLowerCase().indexOf(q)>=0;}).map(function(p){return '<div class="pr" data-pp="'+p.id+'" style="cursor:pointer">'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="" loading="lazy">':'<div class="ph"></div>')+'<div style="flex:1"><b>'+esc(p.name)+'</b><div class="sm mut">'+esc(p.comp)+'</div></div></div>';}).join('');}
  draw();$('#ppq',wrap).oninput=function(){q=this.value.toLowerCase();draw();};
  wrap.onclick=function(e){if(e.target===wrap||e.target.hasAttribute('data-x')){wrap.remove();return;}var t=e.target.closest('[data-pp]');if(t){wrap.remove();cb(t.getAttribute('data-pp'));}};}

/* =========================================================
   PLAN: patches + calendar
   ========================================================= */
var calMonth=today().slice(0,7);
function vPlan(m){var h='<div class="top"><div><div class="mut sm">Tour programme</div><h1>Patches &amp; day plan</h1></div></div>';
  h+='<div style="display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px" id="plg">';
  h+='<div><div class="row" style="margin-bottom:10px"><h2 style="margin:0;flex:1">Patches</h2><button class="btn p s" id="addpatch">+ Patch</button></div>';
  if(!S.patches.length)h+='<div class="empty">A patch is an area you cover on one day, e.g. "Civil Lines" or "Station Road". Create patches, then assign doctors to them.</div>';
  h+='<div class="list">'+S.patches.map(function(p){var nd=S.doctors.filter(function(d){return d.patch===p.id;}).length,nc=S.chemists.filter(function(c){return c.patch===p.id;}).length;
    return '<div class="item" data-patch="'+p.id+'"><span class="dot" style="background:'+p.color+';width:14px;height:14px"></span><div style="flex:1"><div class="nm">'+esc(p.name)+'</div><div class="meta">'+nd+' doctors · '+nc+' medicals'+(p.days?' · usually '+esc(p.days):'')+'</div></div></div>';}).join('')+'</div></div>';
  // calendar
  var y=+calMonth.slice(0,4),mo=+calMonth.slice(5,7)-1,first=new Date(y,mo,1),n=new Date(y,mo+1,0).getDate(),off=(first.getDay()+6)%7;
  h+='<div><div class="row" style="margin-bottom:10px"><button class="btn s" id="cprev" aria-label="Previous month">‹</button><h2 style="margin:0;flex:1;text-align:center">'+first.toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</h2><button class="btn s" id="cnext" aria-label="Next month">›</button></div>';
  h+='<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(function(w){return '<div class="sm mut" style="text-align:center;font-weight:700">'+w+'</div>';}).join('');
  for(var i=0;i<off;i++)h+='<div></div>';
  for(var dd=1;dd<=n;dd++){var ds=y+'-'+pad(mo+1)+'-'+pad(dd),pl=planOf(ds),pt=pl&&patch(pl.patch),vc=dayVisits(ds).filter(function(v){return v.tout;}).length,isT=ds===today();
    h+='<button data-day="'+ds+'" style="min-height:78px;border-radius:12px;border:'+(isT?'2px solid var(--wine2)':'1px solid var(--line)')+';background:'+(pt?pt.color+'1f':'var(--card)')+';text-align:left;padding:6px 7px;display:flex;flex-direction:column;gap:2px;cursor:pointer;overflow:hidden">'+
      '<b style="font-size:14px">'+dd+'</b>'+(pt?'<span style="font-size:12px;font-weight:700;color:'+pt.color+';line-height:1.15">'+esc(pt.name)+'</span>':(pl&&pl.type&&pl.type!=='field'?'<span class="sm mut" style="font-size:12px">'+esc(pl.type)+'</span>':''))+
      (pl&&pl.docs&&pl.docs.length?'<span class="mut" style="font-size:12px">'+(vc?vc+'/':'')+pl.docs.length+' dr</span>':'')+'</button>';}
  h+='</div><p class="sm mut">Tap a day to choose its patch and doctors. Doctors in a patch are added automatically; untick anyone you’ll skip.</p></div></div>';
  m.innerHTML=h;
  var mq=window.matchMedia('(max-width:820px)');if(mq.matches)$('#plg').style.gridTemplateColumns='minmax(0,1fr)';
  $('#addpatch').onclick=function(){patchPanel(null);};
  $('#cprev').onclick=function(){var d=new Date(y,mo-1,1);calMonth=dstr(d).slice(0,7);render();};
  $('#cnext').onclick=function(){var d=new Date(y,mo+1,1);calMonth=dstr(d).slice(0,7);render();};
  m.onclick=function(e){var t=e.target.closest('[data-patch],[data-day]');if(!t)return;if(t.hasAttribute('data-patch'))patchPanel(t.getAttribute('data-patch'));else dayPlanPanel(t.getAttribute('data-day'),render);};}
function patchPanel(id){var p=id?patch(id):{id:uid(),name:'',color:COLORS[S.patches.length%COLORS.length],days:''},isNew=!id;
  var docs=S.doctors.filter(function(d){return d.patch===p.id;});
  openPanel(isNew?'New patch':esc(p.name),'<label class="f">Patch / area name<input id="pn" value="'+esc(p.name)+'" placeholder="e.g. Civil Lines"></label>'+
    '<label class="f" style="margin-top:10px">Usual days (optional)<input id="pdays" value="'+esc(p.days||'')+'" placeholder="e.g. Mon & Thu"></label>'+
    '<div class="sec">Colour</div><div class="row" id="pcol">'+COLORS.map(function(c){return '<button class="chk'+(c===p.color?' on':'')+'" data-c="'+c+'" style="background:'+c+';border-color:'+(c===p.color?'var(--ink)':c)+';width:40px;height:40px;border-width:3px" aria-label="Colour"></button>';}).join('')+'</div>'+
    (isNew?'':'<div class="sec">Doctors in this patch ('+docs.length+')</div><div class="list">'+(docs.map(function(d){return '<div class="item" style="cursor:default"><div style="flex:1"><div class="nm">'+esc(d.name)+'</div><div class="meta">'+esc(d.spec)+' · '+esc(d.clinic||'')+'</div></div></div>';}).join('')||'<div class="empty">Set the patch on each doctor’s card.</div>')+'</div>')+
    '<div class="row" style="margin-top:18px"><button class="btn p" id="psave">Save</button>'+(isNew?'':'<button class="btn d" id="pdel">Delete patch</button>')+'</div>',
    {mount:function(b){$('#pcol').onclick=function(e){var t=e.target.closest('[data-c]');if(!t)return;p.color=t.getAttribute('data-c');$$('#pcol .chk').forEach(function(x){x.classList.toggle('on',x===t);x.style.borderColor=x===t?'var(--ink)':x.getAttribute('data-c');});};
      $('#psave').onclick=function(){var nm=$('#pn').value.trim();if(!nm)return toast('Give the patch a name');p.name=nm;p.days=$('#pdays').value.trim();if(isNew)S.patches.push(p);save(true);closePanel();rerender();};
      if($('#pdel'))$('#pdel').onclick=function(){ask('Delete patch "'+p.name+'"? Doctors stay, without a patch.','Delete',function(){S.patches=S.patches.filter(function(x){return x!==p;});S.doctors.forEach(function(d){if(d.patch===p.id)d.patch='';});S.chemists.forEach(function(d){if(d.patch===p.id)d.patch='';});save(true);closePanel();rerender();},true);};}});}
function schedBadge(d,ds){var m=meetsOn(d,ds),x='';
  if(m===true)x='<span style="color:var(--teal);font-weight:600">✓ Meets this day'+(schedTime(d)?' · '+schedTime(d):'')+'</span>'+(d.sched.mode==='month'&&metInMonth(d,ds)?' · <span style="color:var(--amber)">already met this month</span>':'');
  else if(m===false)x='<span style="color:var(--amber);font-weight:600">Not his day · '+esc(schedText(d))+'</span>';
  else if(schedText(d))x=esc(schedText(d));
  if(d.appt&&d.appt.need)x+=(x?' · ':'')+'Appt: '+esc(apptVia(d))+', '+(d.appt.when==='before'?'day before':'same day')+(d.appt.at?' '+t12(d.appt.at):'');
  return x?'<div class="sm">'+x+'</div>':'';}
function dayPlanPanel(ds,after){var pl=S.plans[ds]?JSON.parse(JSON.stringify(S.plans[ds])):{type:'field',patch:'',docs:[],meds:[]};
  function body(){var inP=S.doctors.filter(function(d){return pl.patch&&d.patch===pl.patch;}),others=pl.docs.map(doc).filter(function(d){return d&&inP.indexOf(d)<0;});
    var order=pl.docs.map(doc).filter(Boolean);inP.forEach(function(d){if(order.indexOf(d)<0)order.push(d);});
    var medsP=S.chemists.filter(function(c){return pl.patch&&c.patch===pl.patch;});
    return '<div class="grid2"><label class="f">Day type<select id="dtype">'+['field','Meeting','Leave','Holiday','Admin day'].map(function(t){return '<option value="'+t+'"'+(t===pl.type?' selected':'')+'>'+(t==='field'?'Field work':t)+'</option>';}).join('')+'</select></label>'+
      '<label class="f">Patch<select id="dpatch"><option value="">— choose —</option>'+S.patches.map(function(p){return '<option value="'+p.id+'"'+(p.id===pl.patch?' selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select></label></div>'+
      '<div class="row" style="margin-top:12px"><button class="btn p s" id="dbuild">📋 Choose & order from all doctors</button><button class="btn s" id="dmeet">+ All doctors who meet on '+pdate(ds).toLocaleDateString('en-IN',{weekday:'long'})+'</button><button class="btn s" id="dsrt">Sort by meeting time</button></div>'+
      '<div class="sec">Doctors · in calling order</div>'+(order.length?'<div class="list">'+order.map(function(d){var on=pl.docs.indexOf(d.id)>=0,due=dueIn(d),st=docStats(d.id);
        return '<div class="pr'+(on?' ok':'')+'"><button class="chk'+(on?' on':'')+'" data-dt="'+d.id+'" aria-label="Include">'+(on?'✓':'')+'</button><div style="flex:1"><b>'+esc(d.name)+'</b> <span class="chip">'+esc(d.spec)+'</span>'+(d.cls?' <span class="chip">'+esc(d.cls)+'</span>':'')+
        '<div class="sm mut">'+(st.last?'Last met '+daysAgo(st.last.date)+'d ago'+(due<0?' · <span style="color:var(--red)">overdue</span>':''):'Not met yet')+(st.n?' · avg '+dur(st.avg):'')+'</div>'+schedBadge(d,ds)+'</div>'+
        (on?'<button class="btn s" data-up="'+d.id+'" aria-label="Move up">↑</button><button class="btn s" data-dn="'+d.id+'" aria-label="Move down">↓</button>':'')+'</div>';}).join('')+'</div>':'<div class="empty">'+(pl.patch?'No doctors in this patch yet.':'Choose a patch to load its doctors.')+'</div>')+
      '<button class="btn s" id="dadd" style="margin-top:8px">+ Add doctor from another patch</button>'+
      (medsP.length?'<div class="sec">Medical stores</div><div class="list">'+medsP.map(function(c){var on=(pl.meds||[]).indexOf(c.id)>=0;return '<div class="pr'+(on?' ok':'')+'"><button class="chk'+(on?' on':'')+'" data-mt="'+c.id+'" aria-label="Include">'+(on?'✓':'')+'</button><div style="flex:1"><b>'+esc(c.name)+'</b><div class="sm mut">'+esc(c.addr||'')+'</div></div></div>';}).join('')+'</div>':'')+
      '<div class="row" style="margin-top:18px"><button class="btn p" id="dsave">Save plan</button><button class="btn" id="drep">Save &amp; repeat weekly this month</button>'+(S.plans[ds]?'<button class="btn d" id="dclr">Clear day</button>':'')+'</div>';}
  function mount(b){$('#dpatch').onchange=function(){pl.patch=this.value;pl.docs=S.doctors.filter(function(d){return d.patch===pl.patch;}).map(function(d){return d.id;});pl.meds=S.chemists.filter(function(c){return c.patch===pl.patch;}).map(function(c){return c.id;});refresh();};
    $('#dtype').onchange=function(){pl.type=this.value;};
    b.onclick=function(e){var t=e.target.closest('button');if(!t)return;var id;
      if((id=t.getAttribute('data-dt'))){var k=pl.docs.indexOf(id);if(k>=0)pl.docs.splice(k,1);else pl.docs.push(id);refresh();}
      else if((id=t.getAttribute('data-mt'))){pl.meds=pl.meds||[];var j=pl.meds.indexOf(id);if(j>=0)pl.meds.splice(j,1);else pl.meds.push(id);refresh();}
      else if((id=t.getAttribute('data-up'))||(id=t.getAttribute('data-dn'))){var i=pl.docs.indexOf(id),to=i+(t.hasAttribute('data-up')?-1:1);if(to>=0&&to<pl.docs.length){pl.docs.splice(i,1);pl.docs.splice(to,0,id);}refresh();}
      else if(t.id==='dmeet'){var c=0;S.doctors.forEach(function(x){if(meetsOn(x,ds)===true&&pl.docs.indexOf(x.id)<0&&!(x.sched.mode==='month'&&metInMonth(x,ds))){pl.docs.push(x.id);c++;}});toast(c?'Added '+c+' doctor'+(c===1?'':'s'):'No more doctors meet on this day');refresh();}
      else if(t.id==='dsrt'){var key=function(id){var x=doc(id)||{};return (x.sched&&x.sched.from)||'99';};pl.docs.sort(function(a,b){return key(a).localeCompare(key(b));});refresh();}
      else if(t.id==='dadd'){pickDoctor(function(nid){if(pl.docs.indexOf(nid)<0)pl.docs.push(nid);reopen();},pl.docs,reopen);}
      else if(t.id==='dbuild'){S.plans[ds]=pl;save(true);closePanel();planDay(ds,after);}
      else if(t.id==='dsave'){S.plans[ds]=pl;save(true);closePanel();if(after)after();}
      else if(t.id==='drep'){S.plans[ds]=pl;var d=ds,c=0;while(true){d=addDays(d,7);if(d.slice(0,7)!==ds.slice(0,7))break;S.plans[d]=JSON.parse(JSON.stringify(pl));c++;}save(true);closePanel();toast('Copied to '+c+' more '+pdate(ds).toLocaleDateString('en-IN',{weekday:'long'})+(c===1?'':'s'));if(after)after();}
      else if(t.id==='dclr'){delete S.plans[ds];save(true);closePanel();if(after)after();}};}
  function refresh(){var b=$('#ovbd'),y=b.scrollTop;b.innerHTML=body();mount(b);b.scrollTop=y;}
  function reopen(){openPanel('Plan · '+niceDate(ds),body(),{mount:mount});}
  reopen();}

/* ---------- Plan day: sortable call list ---------- */
var pbF={q:'',meet:true,due:false,spec:'',cls:'',area:'',patch:'',sort:'time',tw:'',tf:'',tt:''};
var TWIN={am:['00:00','12:00','Morning (before 12)'],noon:['12:00','16:00','Afternoon (12–4 pm)'],eve:['16:00','23:59','Evening (after 4 pm)']};
function timeIn(d,a,b){var s=d.sched;if(!s||!s.from)return false;var f=hmMin(s.from),t=s.to?hmMin(s.to):f+60;return f<hmMin(b)&&t>hmMin(a);}
function twRange(tw,tf,tt){if(tw==='custom')return (tf||tt)?[tf||'00:00',tt||'23:59']:null;return TWIN[tw]?TWIN[tw].slice(0,2):null;}
function docArea(d){return (d.area||'').trim();}
function planDay(ds,after){var base=S.plans[ds]?JSON.parse(JSON.stringify(S.plans[ds])):{type:'field',patch:'',docs:[],meds:[]};
  var sel=base.docs.filter(function(id){return !!doc(id);}),f=pbF,wd=pdate(ds).toLocaleDateString('en-IN',{weekday:'long'});
  function tkey(d){return (d.sched&&d.sched.from)||'99:99';}
  function ago(d){var s=docStats(d.id);return s.last?daysAgo(s.last.date):9999;}
  function cand(){var q=f.q.toLowerCase();return S.doctors.filter(function(d){if(sel.indexOf(d.id)>=0)return false;
      if(f.meet&&meetsOn(d,ds)!==true)return false;if(f.due&&dueIn(d)>=0)return false;if(f.spec&&d.spec!==f.spec)return false;if(f.cls&&d.cls!==f.cls)return false;
      if(f.area&&docArea(d)!==f.area)return false;if(f.patch&&d.patch!==f.patch)return false;var R=twRange(f.tw,f.tf,f.tt);if(R&&!timeIn(d,R[0],R[1]))return false;
      return !q||(d.name+' '+(d.clinic||'')+' '+(d.addr||'')+' '+docArea(d)).toLowerCase().indexOf(q)>=0;})
    .sort(function(a,b){if(f.sort==='time')return tkey(a).localeCompare(tkey(b))||a.name.localeCompare(b.name);if(f.sort==='due')return dueIn(a)-dueIn(b);if(f.sort==='ago')return ago(b)-ago(a);
      if(f.sort==='area')return (docArea(a)+(a.addr||'')).localeCompare(docArea(b)+(b.addr||''));if(f.sort==='cls')return (a.cls||'Z').localeCompare(b.cls||'Z')||tkey(a).localeCompare(tkey(b));return a.name.localeCompare(b.name);});}
  function line(d){var s=docStats(d.id),due=dueIn(d),m=meetsOn(d,ds);
    return '<div class="sm mut">'+esc([d.clinic,docArea(d)].filter(Boolean).join(' · '))+'</div><div class="sm">'+(m===true?'<span style="color:var(--teal);font-weight:600">✓ '+(schedTime(d)||'meets '+wd)+'</span>':m===false?'<span style="color:var(--amber)">'+esc(schedText(d))+'</span>':'<span class="mut">No meeting day set</span>')+
      ' · '+(s.last?'met '+daysAgo(s.last.date)+'d ago'+(due<0?' · <b style="color:var(--red)">overdue</b>':''):'<span style="color:var(--red)">never met</span>')+'</div>';}
  function opts(list,val,all){return '<option value="">'+all+'</option>'+list.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===val?' selected':'')+'>'+esc(o[1])+'</option>';}).join('');}
  function body(){var c=cand(),areas={};S.doctors.forEach(function(d){if(docArea(d))areas[docArea(d)]=1;});
    var h='<div class="sec" style="margin-top:0">Day calls · '+sel.length+' doctor'+(sel.length===1?'':'s')+' <span class="mut" style="font-weight:500">– drag ≡ to change order</span></div>';
    h+=sel.length?'<div class="list" id="pbsel">'+sel.map(function(id,i){var d=doc(id);return '<div class="pr ok" data-sid="'+id+'"><span class="pbh" data-drag="'+id+'" aria-label="Drag">≡</span><div class="num">'+(i+1)+'</div><div style="flex:1;min-width:0"><b>'+esc(d.name)+'</b> <span class="chip">'+esc(d.spec)+'</span>'+(d.cls?' <span class="chip">'+esc(d.cls)+'</span>':'')+line(d)+'</div>'+
        '<button class="btn s" data-up="'+id+'" aria-label="Move up">↑</button><button class="btn s" data-dn="'+id+'" aria-label="Move down">↓</button><button class="btn s" data-rm="'+id+'" aria-label="Remove">×</button></div>';}).join('')+'</div>'+
      '<div class="row" style="margin-top:8px"><button class="btn s" data-so="time">Order by meeting time</button><button class="btn s" data-so="area">Order by area</button><button class="btn s" data-so="due">Overdue first</button><button class="btn s" data-so="clr">Clear all</button></div>'
      :'<div class="empty">No doctors yet. Tick doctors below to add them to this day.</div>';
    h+='<div class="sec">Add doctors · '+c.length+' shown</div>'+
      '<input id="pbq" placeholder="Search name, clinic, address" value="'+esc(f.q)+'" style="margin-bottom:8px">'+
      '<div class="row" style="margin-bottom:8px"><button class="chip pbt'+(f.meet?' on':'')+'" data-tg="meet">Meets on '+wd+'</button><button class="chip pbt'+(f.due?' on':'')+'" data-tg="due">Due / overdue</button></div>'+
      '<div class="row" style="margin-bottom:8px;align-items:center"><span class="sm mut" style="font-weight:600">🕒 Meeting time</span>'+[['','Any time'],['am','Morning'],['noon','Afternoon'],['eve','Evening'],['custom','Custom']].map(function(x){return '<button class="chip pbt'+(f.tw===x[0]?' on':'')+'" data-tw="'+x[0]+'">'+x[1]+'</button>';}).join('')+
      (f.tw==='custom'?'<input type="time" id="pbtf" value="'+esc(f.tf)+'" style="width:auto"><span class="sm mut">to</span><input type="time" id="pbtt" value="'+esc(f.tt)+'" style="width:auto">':'')+'</div>'+
      '<div class="row" style="margin-bottom:8px">'+
      '<select id="pbspec" style="flex:1;min-width:120px">'+opts(SPECS.map(function(s){return [s[0],s[1]];}),f.spec,'All specialties')+'</select>'+
      '<select id="pbcls" style="flex:1;min-width:90px">'+opts([['A','Class A'],['B','Class B'],['C','Class C']],f.cls,'All classes')+'</select>'+
      '<select id="pbarea" style="flex:1;min-width:120px">'+opts(Object.keys(areas).sort().map(function(a){return [a,a];}),f.area,'All areas')+'</select>'+
      (S.patches.length?'<select id="pbpatch" style="flex:1;min-width:120px">'+opts(S.patches.map(function(p){return [p.id,p.name];}),f.patch,'All patches')+'</select>':'')+
      '<select id="pbsort" style="flex:1;min-width:150px">'+[['time','Sort: meeting time'],['due','Sort: most overdue'],['ago','Sort: not met longest'],['area','Sort: area / address'],['cls','Sort: class A→C'],['name','Sort: name']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===f.sort?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div>'+
      (c.length?'<div class="row" style="margin-bottom:8px"><button class="btn s" id="pball">+ Add all '+c.length+' shown</button></div>':'')+
      '<div class="list">'+(c.slice(0,150).map(function(d){return '<div class="pr" data-add="'+d.id+'" style="cursor:pointer"><button class="chk" data-add="'+d.id+'" aria-label="Add"></button><div style="flex:1;min-width:0"><b>'+esc(d.name)+'</b> <span class="chip">'+esc(d.spec)+'</span>'+(d.cls?' <span class="chip">'+esc(d.cls)+'</span>':'')+line(d)+'</div>'+patchChip(d.patch)+'</div>';}).join('')||'<div class="empty">No doctors match these filters'+(f.meet?' – try turning off “Meets on '+wd+'”':'')+'.</div>')+'</div>'+
      (c.length>150?'<div class="sm mut" style="margin-top:6px">Showing first 150 – narrow the filters to see more.</div>':'')+
      '<div class="row" style="margin-top:18px;position:sticky;bottom:0;background:var(--card);padding:10px 0"><button class="btn p" id="pbsave">Save day plan ('+sel.length+')</button><button class="btn" id="pbcancel">Cancel</button></div>';
    return h;}
  function refresh(keepQ){var b=$('#ovbd'),y=b.scrollTop;b.innerHTML=body();mount(b);b.scrollTop=y;if(keepQ){var i=$('#pbq');i.focus();try{i.setSelectionRange(i.value.length,i.value.length);}catch(e){}}}
  function mount(b){$('#pbq').oninput=function(){f.q=this.value;refresh(true);};
    ['spec','cls','area','patch','sort'].forEach(function(k){var el=$('#pb'+k);if(el)el.onchange=function(){f[k]=this.value;refresh();};});
    ['tf','tt'].forEach(function(k){var el=$('#pb'+k);if(el)el.onchange=function(){f[k]=this.value;refresh();};});
    b.onclick=function(e){var t=e.target.closest('[data-add],[data-up],[data-dn],[data-rm],[data-tg],[data-tw],[data-so],button');if(!t)return;var id;
      if(t.hasAttribute('data-tw')){f.tw=t.getAttribute('data-tw');refresh();return;}
      if((id=t.getAttribute('data-add'))){sel.push(id);refresh();}
      else if((id=t.getAttribute('data-rm'))){sel.splice(sel.indexOf(id),1);refresh();}
      else if((id=t.getAttribute('data-up'))||(id=t.getAttribute('data-dn'))){var i=sel.indexOf(id),to=i+(t.hasAttribute('data-up')?-1:1);if(to>=0&&to<sel.length){sel.splice(i,1);sel.splice(to,0,id);}refresh();}
      else if((id=t.getAttribute('data-tg'))){f[id]=!f[id];refresh();}
      else if((id=t.getAttribute('data-so'))){if(id==='clr')sel=[];else{var D=sel.map(doc);D.sort(function(a,b){return id==='time'?tkey(a).localeCompare(tkey(b)):id==='area'?(docArea(a)+(a.addr||'')).localeCompare(docArea(b)+(b.addr||'')):dueIn(a)-dueIn(b);});sel=D.map(function(d){return d.id;});}refresh();}
      else if(t.id==='pball'){cand().slice(0,150).forEach(function(d){sel.push(d.id);});refresh();}
      else if(t.id==='pbsave'){base.docs=sel;if(!base.type)base.type='field';S.plans[ds]=base;save(true);closePanel();toast(sel.length+' doctors planned for '+niceDate(ds));if(after)after();}
      else if(t.id==='pbcancel')closePanel();};
    var L=$('#pbsel');if(L)dragList(L,function(order){sel=order;refresh();});}
  openPanel('Plan day · '+niceDate(ds),body(),{full:true,mount:mount});}
function dragList(L,done){var drag=null;
  function mv(e){if(!drag)return;e.preventDefault();var rows=[].slice.call(L.children);for(var i=0;i<rows.length;i++){var r=rows[i];if(r===drag)continue;var bx=r.getBoundingClientRect();
      if(e.clientY>bx.top&&e.clientY<bx.bottom){if(e.clientY<bx.top+bx.height/2)L.insertBefore(drag,r);else L.insertBefore(drag,r.nextSibling);break;}}}
  function end(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',end);document.removeEventListener('pointercancel',end);if(!drag)return;drag.classList.remove('pbdrag');drag=null;done([].slice.call(L.children).map(function(r){return r.getAttribute('data-sid');}));}
  L.addEventListener('pointerdown',function(e){var h=e.target.closest('[data-drag]');if(!h)return;e.preventDefault();drag=h.closest('[data-sid]');drag.classList.add('pbdrag');
    document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);});}
/* =========================================================
   DOCTORS
   ========================================================= */
var dq='',dpf='',dsf='',dsort='name',dF={cls:'',area:'',day:'',status:'',data:'',src:'',time:''},dMore=false;
function docPass(d){var f=dF;if(f.cls&&d.cls!==f.cls)return false;if(f.area&&docArea(d)!==f.area)return false;
  if(f.day!==''&&!(hasSched(d)&&d.sched.days.indexOf(+f.day)>=0))return false;
  if(f.time){var R=twRange(f.time);if(R&&!timeIn(d,R[0],R[1]))return false;}
  if(f.status){var st=docStats(d.id),due=dueIn(d);if(f.status==='over'&&!(st.last&&due<0))return false;if(f.status==='week'&&!(st.last&&due>=0&&due<=7))return false;if(f.status==='never'&&st.last)return false;if(f.status==='month'&&!(st.last&&st.last.date.slice(0,7)===today().slice(0,7)))return false;if(f.status==='notmonth'&&st.last&&st.last.date.slice(0,7)===today().slice(0,7))return false;}
  if(f.data){var n=d.notes||'';if(f.data==='nogps'&&d.lat)return false;if(f.data==='nophone'&&d.phone)return false;if(f.data==='nosched'&&hasSched(d))return false;if(f.data==='noqual'&&d.qual)return false;if(f.data==='noaddr'&&d.addr)return false;if(f.data==='noprod'&&d.prods&&d.prods.length)return false;if(f.data==='check'&&!/DUPLICATE|Web check|Check:/.test(n))return false;}
  if(f.src){var n2=d.notes||'';if(f.src==='trk'&&n2.indexOf('Daily Call Tracker')<0)return false;if(f.src==='akn'&&!/Dr code:|Dec-2025 calls|Apr-26 plan|Attached medical/.test(n2))return false;if(f.src==='man'&&/Daily Call Tracker|Dr code:|Dec-2025 calls|Apr-26 plan/.test(n2))return false;}
  return true;}
function nkey(n){return String(n||'').toUpperCase().replace(/\bDR\b\.?/g,'').replace(/[^A-Z]/g,'');}
function importList(o){var byK={};S.doctors.forEach(function(d){byK[nkey(d.name)]=d;});var add=0,upd=0,vis=0;
  o.doctors.forEach(function(x){var d=byK[nkey(x.name)]||(x.aka?byK[nkey(x.aka)]:null);if(d&&x.aka&&nkey(d.name)===nkey(x.aka)){d.name=x.name;byK[nkey(x.name)]=d;}
    if(!d){d={id:uid(),name:x.name,qual:'',spec:x.spec||'GP',clinic:'',addr:'',area:'',patch:'',phone:'',cls:x.cls||'B',freq:'',best:'',notes:'',lat:null,lng:null,prods:[]};S.doctors.push(d);byK[nkey(x.name)]=d;add++;}else upd++;
    var fresh=!o.update||(d.notes||'').indexOf('Source: Daily Call Tracker')>=0;['qual','spec','clinic','addr','area','phone','cls','freq','geo','mail'].forEach(function(k){if(x[k]&&(!d[k]||(o.update&&fresh&&['qual','spec','clinic','addr','phone'].indexOf(k)>=0)))d[k]=x[k];});if(o.update&&fresh&&x.notes&&(d.notes||'').indexOf('Source: Daily Call Tracker')>=0){d.notes=x.notes;}
    if(x.lat&&!d.lat){d.lat=x.lat;d.lng=x.lng;}
    if(x.sched&&!hasSched(d))d.sched=x.sched;
    if(x.notes&&(d.notes||'').indexOf(x.notes.split('\n')[0])<0)d.notes=(d.notes?d.notes+'\n':'')+x.notes;
    if(!d.prods||!d.prods.length)try{d.prods=suggest(d).slice(0,6);}catch(e){}});
  var fix=0;(o.patch||[]).forEach(function(x){var d=byK[nkey(x.name)];if(!d)return;var ch=0;Object.keys(x.set||{}).forEach(function(k){var v=x.set[k],cur=d[k]||'';if(!v)return;if(!cur||cur===((x.old||{})[k]||'')){if(cur!==v){d[k]=v;ch=1;}}});if(x.note&&(d.notes||'').indexOf(x.note)<0){d.notes=(d.notes?d.notes+'\n':'')+x.note;ch=1;}if(ch)fix++;});
  var cK={};S.chemists.forEach(function(c){cK[nkey(c.name)]=c;});
  (o.chemists||[]).forEach(function(c){if(cK[nkey(c.name)])return;var n={id:uid(),name:c.name,owner:c.owner||'',phone:c.phone||'',addr:c.addr||'',patch:'',lat:null,lng:null,stock:[],notes:c.notes||''};S.chemists.push(n);cK[nkey(c.name)]=n;});
  var have={};S.visits.forEach(function(v){have[v.doc+'|'+v.tin]=1;});
  (o.visits||[]).forEach(function(x){var d=byK[nkey(x.name)];if(!d)return;var p=x.date.split('-'),t=new Date(+p[0],+p[1]-1,+p[2],x.h,x.m).getTime();if(have[d.id+'|'+t])return;have[d.id+'|'+t]=1;
    S.visits.push({id:uid(),doc:d.id,date:x.date,tin:t,tout:t+10*60000,loc:null,planned:[],prods:[],samples:'',fb:'',notes:'Imported call ('+(o.title||'list')+')',next:'',imp:1});vis++;});
  save(true);render();
  var msg=o.patch?fix+' doctors corrected / flagged. Search "Web check" or "DUPLICATE" in doctor notes.':add+' doctors added, '+upd+' updated, '+vis+' past calls imported.';
  if(o.plan&&o.plan.length){var ym=today().slice(0,7);
    var d=document.createElement('div');d.className='dlg';d.innerHTML='<div><h3 style="margin:0 0 6px">Imported</h3><p class="sm" style="margin:0 0 12px">'+esc(msg)+'</p><p style="margin:0 0 8px;font-weight:650">Also create day plans from the 24-day work plan?</p><p class="sm mut" style="margin:0 0 10px">Week 1–4 Monday–Saturday of the chosen month get the same doctors as in the plan.</p><label class="f">Month<input type="month" id="pm_m" value="'+ym+'"></label><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-x>Skip</button><button class="btn p" data-ok>Create plans</button></div></div>';
    document.body.appendChild(d);d.onclick=function(e){if(e.target.hasAttribute('data-ok')){var n=applyPlan(o.plan,$('#pm_m').value,byK);d.remove();toast(n+' days planned');render();}else if(e.target===d||e.target.hasAttribute('data-x'))d.remove();};}
  else toast(msg);}
function applyPlan(plan,ym,byK){if(!/^\d{4}-\d{2}$/.test(ym||''))return 0;var y=+ym.slice(0,4),mo=+ym.slice(5,7)-1,first=new Date(y,mo,1),days=0,touched={};
  var mon=new Date(first);mon.setDate(1-((first.getDay()+6)%7));
  plan.forEach(function(x){var d=byK[nkey(x.name)];if(!d)return;var dt=new Date(mon);dt.setDate(mon.getDate()+(x.week-1)*7+(x.wd-1));if(dt.getMonth()!==mo){if(x.week>=5)return;dt.setDate(dt.getDate()+7);if(dt.getMonth()!==mo)return;}
    var ds=dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate());var p=S.plans[ds]||(S.plans[ds]={type:'field',patch:'',docs:[],meds:[]});if(p.docs.indexOf(d.id)<0)p.docs.push(d.id);touched[ds]=1;});
  save(true);return Object.keys(touched).length;}
var TERRS=[{id:'aurangabad',file:'data/aurangabad.bin',title:'Aurangabad doctor list (108 doctors, Dec-25 calls, 24-day plan)'},{id:'aurangabad2b',file:'data/aurangabad2b.bin',title:'Daily Call Tracker – 88 Aurangabad doctors (cleaned + web details)'},{id:'fix1',file:'data/fix1.bin',title:'Doctor list check – corrections & duplicate flags'}],TERR=TERRS[0];
function terrNext(){S.impDone=S.impDone||{};for(var i=0;i<TERRS.length;i++)if(!S.impDone[TERRS[i].id])return TERRS[i];return null;}
function terrBanner(){var t=terrNext();if(!t)return '';TERR=t;return '<div class="card" id="terrb" style="display:flex;align-items:center;gap:12px;margin-bottom:14px;border:2px solid #c2185b"><div style="flex:1"><b>'+(TERR.id==='aurangabad'?'Your doctor list is ready':'New doctor list is ready')+'</b><div class="sm mut">'+esc(TERR.title)+'</div></div><button class="btn p" id="terrgo">Import now</button></div>';}
function terrHook(){var b=$('#terrgo');if(!b)return;b.onclick=function(){
  var d=document.createElement('div');d.className='dlg';d.innerHTML='<div><h3 style="margin:0 0 6px">Import doctor list</h3><p class="sm mut" style="margin:0 0 10px">Enter the import code you were given. The list is encrypted and only opens with this code.</p><input id="terrc" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX" style="width:100%;font-size:20px;letter-spacing:.12em;text-transform:uppercase"><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-x>Cancel</button><button class="btn p" data-ok>Import</button></div></div>';
  document.body.appendChild(d);setTimeout(function(){$('#terrc').focus();},50);
  d.onclick=function(e){if(e.target===d||e.target.hasAttribute('data-x')){d.remove();return;}if(!e.target.hasAttribute('data-ok'))return;var code=$('#terrc').value.trim().toUpperCase();if(!code)return;e.target.textContent='Opening…';
    var T=TERR;terrOpen(code).then(function(o){d.remove();S.impDone[T.id]=Date.now();importList(o);}).catch(function(err){e.target.textContent='Import';toast(err&&err.message==='net'?'Needs internet once to download the list':'Wrong code — check and try again');});};};}
function terrOpen(code){var C=window.crypto&&crypto.subtle;if(!C)return Promise.reject(new Error('crypto'));
  return fetch(TERR.file,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('net');return r.arrayBuffer();},function(){throw new Error('net');}).then(function(buf){var u=new Uint8Array(buf),salt=u.slice(0,16),iv=u.slice(16,28),ct=u.slice(28);
    return C.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']).then(function(k){return C.deriveKey({name:'PBKDF2',salt:salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']);})
      .then(function(key){return C.decrypt({name:'AES-GCM',iv:iv},key,ct);}).then(function(pt){var o=JSON.parse(new TextDecoder().decode(pt));if(o.type!=='detaildesk-import')throw new Error('bad');return o;});});}
var gpsBusy=false;
function findGps(){if(gpsBusy)return;var L=S.doctors.filter(function(d){return !d.lat&&(d.addr||d.geo);});if(!L.length)return;if(!navigator.onLine)return toast('Needs internet');gpsBusy=true;var i=0,ok=0;toast('Finding '+L.length+' locations… keep the app open');
  (function next(){if(i>=L.length){gpsBusy=false;save(true);render();toast('Found GPS for '+ok+' of '+L.length+' doctors. Set the rest on the map in each doctor.');return;}
    var d=L[i++],q=(d.geo||d.addr)+(/aurangabad|sambhaji/i.test(d.geo||d.addr)?'':', '+(d.area||'Aurangabad'))+', Maharashtra, India';
    fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q='+encodeURIComponent(q.replace(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3},?\s*/,''))).then(function(r){return r.json();}).then(function(j){if(j&&j[0]){d.lat=+(+j[0].lat).toFixed(6);d.lng=+(+j[0].lon).toFixed(6);d.gpsApprox=1;ok++;}}).catch(function(){}).then(function(){setTimeout(next,1200);});})();}
function vDoctors(m){var a=S.doctors.filter(function(d){return (!dpf||d.patch===dpf)&&(!dsf||d.spec===dsf)&&(d.name+' '+(d.clinic||'')+' '+(d.area||'')+' '+(d.addr||'')+' '+(d.qual||'')+' '+(d.phone||'')).toLowerCase().indexOf(dq)>=0&&docPass(d);});
  var st={};a.forEach(function(d){st[d.id]=docStats(d.id);});
  a.sort(function(x,y){if(dsort==='last'){var lx=st[x.id].last?st[x.id].last.tin:0,ly=st[y.id].last?st[y.id].last.tin:0;return lx-ly;}if(dsort==='time')return st[y.id].avg-st[x.id].avg;if(dsort==='meet'){var tx=(x.sched&&x.sched.from)||'99',ty=(y.sched&&y.sched.from)||'99';return tx.localeCompare(ty)||x.name.localeCompare(y.name);}if(dsort==='area')return (docArea(x)+(x.addr||'')).localeCompare(docArea(y)+(y.addr||''));if(dsort==='cls')return (x.cls||'Z').localeCompare(y.cls||'Z')||x.name.localeCompare(y.name);if(dsort==='due')return dueIn(x)-dueIn(y);if(dsort==='spec')return specName(x.spec).localeCompare(specName(y.spec))||x.name.localeCompare(y.name);return x.name.localeCompare(y.name);});
  var h='<div class="top"><div><div class="mut sm">'+S.doctors.length+' doctors</div><h1>Doctors</h1></div><span class="sp"></span>'+(function(){var n=S.doctors.filter(function(d){return !d.lat&&(d.addr||d.geo);}).length;return n?'<button class="btn" id="dgeo">📍 Find GPS for '+n+'</button>':'';})()+'<label class="btn" style="cursor:pointer">⬆ Import list<input type="file" id="dimp" accept=".json,application/json" hidden></label><button class="btn p" id="dnew">+ Add doctor</button></div>'+
    '<div class="row" style="margin-bottom:12px"><input id="dq" placeholder="Search name, clinic, area" value="'+esc(dq)+'" style="flex:2;min-width:200px">'+
    '<select id="dpf" style="flex:1;min-width:140px"><option value="">All patches</option>'+S.patches.map(function(p){return '<option value="'+p.id+'"'+(p.id===dpf?' selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select>'+
    '<select id="dsf" style="flex:1;min-width:140px"><option value="">All specialties</option>'+SPECS.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===dsf?' selected':'')+'>'+s[1]+'</option>';}).join('')+'</select>'+
    '<select id="dsort" style="flex:1;min-width:140px">'+[['name','Sort: name'],['last','Sort: not met longest'],['due','Sort: most overdue'],['meet','Sort: meeting time'],['area','Sort: area / address'],['cls','Sort: class A→C'],['spec','Sort: specialty'],['time','Sort: most time spent']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===dsort?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div>'+(function(){var areas={};S.doctors.forEach(function(d){if(docArea(d))areas[docArea(d)]=1;});var nAct=['cls','area','day','time','status','data','src'].filter(function(k){return dF[k]!=='';}).length;
    var op=function(id,list,val,all){return '<select id="'+id+'" style="flex:1;min-width:140px"><option value="">'+all+'</option>'+list.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(val)?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select>';};
    return '<div class="row" style="margin:-4px 0 10px"><button class="chip dft'+(dMore||nAct?' on':'')+'" id="dmore">⚙ More filters'+(nAct?' ('+nAct+')':'')+'</button><span class="sm mut" style="flex:1">'+a.length+' of '+S.doctors.length+' shown</span>'+(nAct||dq||dpf||dsf?'<button class="btn s" id="dclear">Clear filters</button>':'')+'</div>'+
    (dMore?'<div class="card" style="margin-bottom:12px;padding:12px"><div class="row">'+
      op('fcls',[['A','Class A'],['B','Class B'],['C','Class C']],dF.cls,'All classes')+
      op('farea',Object.keys(areas).sort().map(function(x){return [x,x];}),dF.area,'All areas / cities')+
      op('fday',[[1,'Meets Monday'],[2,'Meets Tuesday'],[3,'Meets Wednesday'],[4,'Meets Thursday'],[5,'Meets Friday'],[6,'Meets Saturday'],[0,'Meets Sunday']],dF.day,'Any meeting day')+
      op('ftime',[['am','Morning (before 12)'],['noon','Afternoon (12–4 pm)'],['eve','Evening (after 4 pm)']],dF.time,'Any meeting time')+
      '</div><div class="row" style="margin-top:8px">'+
      op('fstatus',[['over','Overdue'],['week','Due in next 7 days'],['never','Never met'],['month','Met this month'],['notmonth','Not met this month']],dF.status,'Any visit status')+
      op('fdata',[['nogps','No GPS location'],['nophone','No phone'],['nosched','No meeting day'],['noqual','No qualification'],['noaddr','No address'],['noprod','No products planned'],['check','Needs check (duplicate / web)']],dF.data,'Any data')+
      op('fsrc',[['akn','From doctor list (Akned)'],['trk','From call tracker'],['man','Added by me']],dF.src,'Any source')+
      '</div></div>':'');})()+'';
  h+=terrBanner();
  if(!S.doctors.length)h+='<div class="empty">Add your doctors here: name, specialty, clinic address, patch and the products you want to detail to each.<br><br><button class="btn" id="demo">Load sample data to try the app</button></div>';
  else if(!a.length)h+='<div class="empty">No doctors match.</div>';
  h+='<div class="list">'+a.map(function(d){var s=st[d.id],due=dueIn(d);
    return '<div class="item" data-doc="'+d.id+'"><div class="num" style="background:'+((patch(d.patch)||{}).color||'var(--bg2)')+';color:#fff">'+esc((d.name.replace(/^dr\.?\s*/i,'')[0]||'?').toUpperCase())+'</div>'+
      '<div style="flex:1"><div class="nm">'+esc(d.name)+' <span class="chip">'+esc(d.spec)+'</span>'+(d.cls?' <span class="chip">'+esc(d.cls)+'</span>':'')+(d.lat?'':' <span class="chip" style="color:var(--amber)">no location</span>')+'</div>'+
      '<div class="meta">'+esc([d.clinic,d.area].filter(Boolean).join(' · '))+' · '+(d.prods&&d.prods.length?d.prods.length+' products planned':'products not planned')+'</div>'+
      '<div class="meta">'+(s.last?'Last met '+niceDate(s.last.date)+' ('+daysAgo(s.last.date)+'d)'+(due<0?' · <span style="color:var(--red)">overdue</span>':''):'Not met yet')+(s.n?' · '+s.n+' calls · avg '+dur(s.avg):'')+'</div>'+(schedText(d)||(d.appt&&d.appt.need)?'<div class="meta">'+esc(schedText(d))+(d.appt&&d.appt.need?(schedText(d)?' · ':'')+'Appt via '+esc(apptVia(d)):'')+'</div>':'')+'</div>'+patchChip(d.patch)+'</div>';}).join('')+'</div>';
  m.innerHTML=h;
  $('#dq').oninput=function(){dq=this.value.toLowerCase();var p=this.selectionStart;render();var i=$('#dq');i.focus();try{i.setSelectionRange(p,p);}catch(e){}};
  $('#dpf').onchange=function(){dpf=this.value;render();};
  $('#dmore').onclick=function(){dMore=!dMore;render();};if($('#dclear'))$('#dclear').onclick=function(){dq='';dpf='';dsf='';dF={cls:'',area:'',day:'',status:'',data:'',src:'',time:''};render();};
  [['fcls','cls'],['farea','area'],['fday','day'],['ftime','time'],['fstatus','status'],['fdata','data'],['fsrc','src']].forEach(function(x){var el=$('#'+x[0]);if(el)el.onchange=function(){dF[x[1]]=this.value;render();};});$('#dsf').onchange=function(){dsf=this.value;render();};$('#dsort').onchange=function(){dsort=this.value;render();};
  $('#dnew').onclick=function(){doctorPanel(null);};if($('#demo'))$('#demo').onclick=loadDemo;
  $('#dimp').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o||o.type!=='detaildesk-import'||!o.doctors)throw 0;importList(o);}catch(e){toast('That file is not a DetailDesk doctor list');}};r.readAsText(f);};
  if($('#dgeo'))$('#dgeo').onclick=findGps;terrHook();
  m.onclick=function(e){var t=e.target.closest('[data-doc]');if(t)doctorPanel(t.getAttribute('data-doc'));};}

function doctorPanel(id){var d=id?doc(id):{id:uid(),name:'',qual:'',spec:'GP',clinic:'',addr:'',area:'',patch:dpf||'',phone:'',cls:'B',freq:'',best:'',notes:'',lat:null,lng:null,prods:[]},isNew=!id;
  var tmp={lat:d.lat,lng:d.lng,prods:(d.prods||[]).slice(),rx:JSON.parse(JSON.stringify(d.rx||[])),reqs:JSON.parse(JSON.stringify(d.reqs||[]))},mm=null,mk=null;
  function rxRead(){$$('[data-rq]').forEach(function(el){var x=tmp.rx[+el.getAttribute('data-rq')];if(x)x.q=el.value.trim();});}
  function rxRows(){return tmp.rx.length?tmp.rx.map(function(x,i){var p=prod(x.p);if(!p)return '';return '<div class="pr">'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="" loading="lazy">':'<div class="ph"></div>')+'<div style="flex:1;min-width:0"><b>'+esc(p.name)+'</b><input data-rq="'+i+'" value="'+esc(x.q||'')+'" placeholder="Quota, e.g. 20 strips / month" style="margin-top:4px;min-height:38px"></div><button class="btn s" data-rx="'+i+'" aria-label="Remove">×</button></div>';}).join(''):'<div class="empty">Add the products he prescribes and his quota, so you can send him WhatsApp reminders with product images.</div>';}
  function reqRows(){return tmp.reqs.length?tmp.reqs.map(function(q,i){return '<div class="item" style="cursor:default;padding:8px 12px"><input type="checkbox" data-qd="'+i+'"'+(q.done?' checked':'')+' style="width:24px;min-height:24px"><div style="flex:1'+(q.done?';opacity:.55;text-decoration:line-through':'')+'"><div class="nm" style="font-size:14.5px">'+esc(q.t)+'</div><div class="meta">'+(q.due?'Remind me '+niceDate(q.due):'No date')+(q.done&&q.doneOn?' · done '+niceDate(q.doneOn):'')+'</div></div><button class="btn s" data-qx="'+i+'" aria-label="Remove">×</button></div>';}).join(''):'<div class="empty">No requests noted.</div>';}
  function prodRows(){return tmp.prods.length?tmp.prods.map(function(pid,i){var p=prod(pid);if(!p)return '';return '<div class="pr"><div class="num">'+(i+1)+'</div>'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="" loading="lazy">':'<div class="ph"></div>')+'<div style="flex:1"><b>'+esc(p.name)+'</b><div class="sm mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(p.comp)+'</div></div><button class="btn s" data-pu="'+i+'" aria-label="Move up">↑</button><button class="btn s" data-px="'+i+'" aria-label="Remove">×</button></div>';}).join(''):'<div class="empty">No products planned. Add them or use the suggestions for '+esc(specName(d.spec))+'.</div>';}
  var hist=docVisits(d.id),st=docStats(d.id);
  var sc=d.sched?JSON.parse(JSON.stringify(d.sched)):{from:'',to:'',days:[],mode:'every',nth:[],start:''};sc.days=sc.days||[];sc.nth=sc.nth||[];var ap=d.appt||{need:false,via:VIAS[1],when:'same',at:'09:00'};
  var body='<div class="grid2"><label class="f">Doctor name<input id="f_name" value="'+esc(d.name)+'" placeholder="Dr. "></label><label class="f">Qualification<input id="f_qual" value="'+esc(d.qual)+'" placeholder="MBBS, MD"></label>'+
    '<label class="f">Specialty<select id="f_spec">'+SPECS.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===d.spec?' selected':'')+'>'+s[1]+'</option>';}).join('')+'</select></label>'+
    '<label class="f">Patch<select id="f_patch"><option value="">— none —</option>'+S.patches.map(function(p){return '<option value="'+p.id+'"'+(p.id===d.patch?' selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select></label>'+
    '<label class="f">Clinic / hospital<input id="f_clinic" value="'+esc(d.clinic)+'"></label><label class="f">Area / locality<input id="f_area" value="'+esc(d.area)+'"></label>'+
    '<label class="f">Class<select id="f_cls">'+['A','B','C'].map(function(c){return '<option'+(c===d.cls?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label>'+
    '<label class="f">Visit every (days)<input id="f_freq" inputmode="numeric" value="'+esc(d.freq)+'" placeholder="A 7 · B 15 · C 30"></label>'+
    '<label class="f">Phone<input id="f_phone" type="tel" value="'+esc(d.phone)+'"></label></div>'+
    '<div class="sec">When the doctor meets MRs</div><div class="grid2"><label class="f">From<input type="time" id="s_from" value="'+esc(sc.from||'')+'"></label><label class="f">To<input type="time" id="s_to" value="'+esc(sc.to||'')+'"></label></div>'+
    '<div class="sm mut" style="margin:10px 0 4px;font-weight:600">Days</div><div class="row" id="s_days" style="gap:6px">'+WK.map(function(w){return '<button class="btn s'+(sc.days.indexOf(w)>=0?' t':'')+'" data-wd="'+w+'">'+DAYN[w]+'</button>';}).join('')+'</div>'+
    '<div class="grid2" style="margin-top:10px"><label class="f">Repeat<select id="s_mode">'+[['every','Every week'],['nth','Selected weeks (1st, 2nd…)'],['alt','Every alternate week'],['month','Once a month']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===sc.mode?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'+
    '<div id="s_nthw"><div class="sm mut" style="font-weight:600">Which weeks of the month</div><div class="row" id="s_nth" style="gap:6px;margin-top:4px">'+NTH.map(function(x){return '<button class="btn s'+(sc.nth.indexOf(x[0])>=0?' t':'')+'" data-nth="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div></div>'+
    '<label class="f" id="s_altw">Starting from (a day he meets)<input type="date" id="s_start" value="'+esc(sc.start||'')+'"></label></div>'+
    (d.best&&!hasSched(d)?'<div class="sm mut" style="margin-top:6px">Old note: best '+esc(d.best)+'</div>':'')+
    '<div class="sm" id="s_prev" style="margin-top:8px;color:var(--teal);font-weight:600"></div>'+
    '<div class="sec">Appointment</div><label class="row" style="cursor:pointer;font-weight:600"><input type="checkbox" id="a_need" style="width:26px;min-height:26px"'+(ap.need?' checked':'')+'> Needs an appointment before the call</label>'+
    '<div id="a_box"><div class="grid2" style="margin-top:10px"><label class="f">Taken from<select id="a_via">'+VIAS.map(function(v){return '<option'+(v===ap.via?' selected':'')+'>'+v+'</option>';}).join('')+'</select></label>'+
    '<label class="f" id="a_chemw">Which medical store<select id="a_chem"><option value="">— choose —</option>'+S.chemists.map(function(c){return '<option value="'+c.id+'"'+(c.id===ap.chem?' selected':'')+'>'+esc(c.name)+'</option>';}).join('')+'</select></label>'+
    '<label class="f">Contact person<input id="a_who" value="'+esc(ap.who||'')+'" placeholder="e.g. Ramesh at reception"></label><label class="f">Contact phone<input type="tel" id="a_phone" value="'+esc(ap.phone||'')+'"></label>'+
    '<label class="f">When to take it<select id="a_when"><option value="same"'+(ap.when!=='before'?' selected':'')+'>Same day, before the call</option><option value="before"'+(ap.when==='before'?' selected':'')+'>One day before</option></select></label>'+
    '<label class="f">At what time<input type="time" id="a_at" value="'+esc(ap.at||'')+'"></label></div>'+
    '<label class="f" style="margin-top:10px">Appointment note<input id="a_note" value="'+esc(ap.note||'')+'" placeholder="e.g. token at counter 2, carry visiting card"></label></div>'+
    '<label class="f" style="margin-top:10px">Full address<textarea id="f_addr" style="min-height:60px">'+esc(d.addr)+'</textarea></label>'+
    '<label class="f" style="margin-top:10px">Notes (prescribing habits, competitor brands, birthday…)<textarea id="f_notes">'+esc(d.notes)+'</textarea></label>'+
    '<div class="sec">Products to detail · in order</div><div class="list" id="dprods">'+prodRows()+'</div><div class="row" style="margin-top:8px"><button class="btn s" id="padd">+ Add product</button><button class="btn s" id="psug">Use suggestions for specialty</button></div>'+
    '<div class="sec">Prescribes · quota & WhatsApp reminder</div><div class="list" id="drx">'+rxRows()+'</div><div class="row" style="margin-top:8px"><button class="btn s" id="rxadd">+ Product he prescribes</button><button class="btn s" id="rxcopy">Copy from detailing list</button></div>'+'<div class="grid2" style="margin-top:10px"><label class="f">Remind him on WhatsApp<select id="r_every">'+REMEV.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===String((d.rem||{}).every||'')?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label><div style="display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:6px"><span class="sm mut">'+((d.rem||{}).last?'Last sent '+niceDate(d.rem.last):'Not sent yet')+'</span><button class="btn t s" id="rsend">Send reminder now</button></div></div>'+'<div class="sec">His requests</div><div class="list" id="dreq">'+reqRows()+'</div><div class="grid2" style="margin-top:8px"><label class="f">What he asked for<input id="q_t" placeholder="e.g. 10 samples of Rosedeep-10, literature, CME"></label><label class="f">Remind me on<input type="date" id="q_due"></label></div><button class="btn s" id="qadd" style="margin-top:8px">+ Add request</button>'+'<div class="sec">Location</div><div class="row"><span class="sm" id="locs">'+(tmp.lat?tmp.lat.toFixed(5)+', '+tmp.lng.toFixed(5):'Not set. Tap the map, use your current location, or it is saved at your first call.')+'</span><span class="sp"></span><button class="btn s" id="lme">Use my location</button>'+(tmp.lat?'<a class="btn s" href="'+navUrl(tmp)+'" target="_blank" rel="noopener">Apple Maps</a><a class="btn s" href="'+gUrl(tmp)+'" target="_blank" rel="noopener">Google Maps</a>':'')+'</div><div class="mini-map" id="dmap"></div>'+
    (isNew?'':'<div class="sec">Call history · '+st.n+' calls · avg '+dur(st.avg)+' · total '+dur(st.tot)+'</div>'+(hist.length?'<div class="scroll"><table><thead><tr><th>Date</th><th>In–out</th><th class="r">Time</th><th>Detailed</th><th>Response</th></tr></thead><tbody>'+hist.map(function(v){return '<tr data-v="'+v.id+'" style="cursor:pointer"><td>'+niceDate(v.date)+'</td><td>'+tm(v.tin)+'–'+tm(v.tout)+'</td><td class="r">'+dur(v.tout-v.tin)+'</td><td>'+esc(v.prods.map(function(p){return (prod(p)||{}).name;}).join(', '))+'</td><td>'+esc(v.fb||'')+'</td></tr>';}).join('')+'</tbody></table></div>':'<div class="empty">No calls yet.</div>'))+
    (function(){var sh=S.shares.filter(function(x){return x.doc===d.id;}).sort(function(a,b){return b.t-a.t;});return isNew||!sh.length?'':'<div class="sec">Shared on WhatsApp · '+sh.length+'</div><div class="list">'+sh.map(function(x){return '<div class="item" style="cursor:default;padding:8px 12px"><div style="flex:1"><div class="nm" style="font-size:14.5px">'+esc(x.title||x.kind)+'</div><div class="meta">'+esc((prod(x.prod)||{}).name||'')+' · '+esc(x.kind)+'</div></div><span class="sm mut">'+niceDate(dstr(new Date(x.t)))+'</span></div>';}).join('')+'</div>';})()+
    '<div class="row" style="margin-top:18px"><button class="btn p" id="dsave">Save</button>'+(isNew?'':'<button class="btn t" id="dcall">Start call now</button><button class="btn d" id="ddel">Delete</button>')+'</div>';
  function setLoc(lat,lng){tmp.lat=lat;tmp.lng=lng;$('#locs').textContent=lat.toFixed(5)+', '+lng.toFixed(5);if(mm){if(mk)mk.setLatLng([lat,lng]);else mk=L.marker([lat,lng],{icon:pin(((patch($('#f_patch').value)||{}).color)||'#a3164a','')}).addTo(mm);}}
  function readSched(){sc.from=$('#s_from').value;sc.to=$('#s_to').value;sc.mode=$('#s_mode').value;sc.start=$('#s_start').value;return sc;}
  function schedUi(){readSched();$('#s_nthw').style.display=sc.mode==='nth'?'':'none';$('#s_altw').style.display=sc.mode==='alt'?'':'none';$('#a_box').style.display=$('#a_need').checked?'':'none';$('#a_chemw').style.display=$('#a_via').value==='Medical store'?'':'none';
    var t={sched:sc,id:d.id},nm=hasSched(t)?nextMeets(t,4):[];$('#s_prev').textContent=!hasSched(t)?'Pick at least one day.':sc.mode==='nth'&&!sc.nth.length?'Pick which weeks of the month.':(nm.length?'Next meetings: '+nm.map(niceDate).join(' · '):'');}
  function grab(){['name','qual','spec','patch','clinic','area','cls','freq','phone','addr','notes'].forEach(function(k){d[k]=$('#f_'+k).value.trim();});readSched();d.sched=JSON.parse(JSON.stringify(sc));
    d.appt={need:$('#a_need').checked,via:$('#a_via').value,chem:$('#a_chem').value,who:$('#a_who').value.trim(),phone:$('#a_phone').value.trim(),when:$('#a_when').value,at:$('#a_at').value,note:$('#a_note').value.trim()};d.lat=tmp.lat;d.lng=tmp.lng;d.prods=tmp.prods.slice();rxRead();d.rx=tmp.rx.filter(function(x){return prod(x.p);});d.reqs=tmp.reqs;d.rem=d.rem||{};d.rem.every=$('#r_every').value;}
  openPanel(isNew?'New doctor':esc(d.name),body,{onClose:function(){if(mm){mm.remove();mm=null;}},mount:function(b){
    try{mm=L.map('dmap',{zoomControl:true}).setView(tmp.lat?[tmp.lat,tmp.lng]:(LAST?[LAST.lat,LAST.lng]:[22.6,78.9]),tmp.lat||LAST?16:5);tiles(mm);if(tmp.lat)mk=L.marker([tmp.lat,tmp.lng],{icon:pin(((patch(d.patch)||{}).color)||'#a3164a','')}).addTo(mm);
      mm.on('click',function(e){setLoc(e.latlng.lat,e.latlng.lng);});setTimeout(function(){mm&&mm.invalidateSize();},250);}catch(e){}
    $('#f_spec').onchange=function(){d.spec=this.value;};b.addEventListener('change',function(e){var c=e.target;if(c.hasAttribute&&c.hasAttribute('data-qd')){var q=tmp.reqs[+c.getAttribute('data-qd')];q.done=c.checked;q.doneOn=c.checked?today():'';$('#dreq').innerHTML=reqRows();}});schedUi();
    ['s_from','s_to','s_mode','s_start','a_need','a_via'].forEach(function(k){$('#'+k).onchange=schedUi;});
    b.onclick=function(e){var t=e.target.closest('button,[data-v]');if(!t)return;var i;
      if(t.hasAttribute('data-v')){grab();closePanel();visitPanel(t.getAttribute('data-v'));return;}
      if(t.hasAttribute('data-wd')){var w=+t.getAttribute('data-wd'),k=sc.days.indexOf(w);if(k>=0)sc.days.splice(k,1);else sc.days.push(w);t.classList.toggle('t',k<0);schedUi();return;}
      if(t.hasAttribute('data-nth')){var n=t.getAttribute('data-nth'),j=sc.nth.indexOf(n);if(j>=0)sc.nth.splice(j,1);else sc.nth.push(n);t.classList.toggle('t',j<0);schedUi();return;}
      if(t.id==='rxadd'){rxRead();pickProduct(function(pid){if(!tmp.rx.some(function(x){return x.p===pid;}))tmp.rx.push({p:pid,q:''});$('#drx').innerHTML=rxRows();});return;}
      if(t.id==='rxcopy'){rxRead();tmp.prods.forEach(function(pid){if(!tmp.rx.some(function(x){return x.p===pid;}))tmp.rx.push({p:pid,q:''});});$('#drx').innerHTML=rxRows();return;}
      if(t.hasAttribute('data-rx')){rxRead();tmp.rx.splice(+t.getAttribute('data-rx'),1);$('#drx').innerHTML=rxRows();return;}
      if(t.id==='qadd'){var qt=$('#q_t').value.trim();if(!qt)return toast('Type what he asked for');tmp.reqs.push({id:uid(),t:qt,due:$('#q_due').value,done:false,on:today()});$('#q_t').value='';$('#dreq').innerHTML=reqRows();return;}
      if(t.hasAttribute('data-qx')){tmp.reqs.splice(+t.getAttribute('data-qx'),1);$('#dreq').innerHTML=reqRows();return;}
      if(t.id==='rsend'){grab();if(!d.name)return toast('Enter the doctor’s name');if(isNew){S.doctors.push(d);isNew=false;}save(true);remDialog(d);return;}
      if(t.id==='padd')pickProduct(function(pid){if(tmp.prods.indexOf(pid)<0)tmp.prods.push(pid);$('#dprods').innerHTML=prodRows();});
      else if(t.id==='psug'){suggest({spec:$('#f_spec').value}).forEach(function(pid){if(tmp.prods.indexOf(pid)<0)tmp.prods.push(pid);});$('#dprods').innerHTML=prodRows();}
      else if(t.hasAttribute('data-pu')){i=+t.getAttribute('data-pu');if(i>0){var x=tmp.prods.splice(i,1)[0];tmp.prods.splice(i-1,0,x);}$('#dprods').innerHTML=prodRows();}
      else if(t.hasAttribute('data-px')){tmp.prods.splice(+t.getAttribute('data-px'),1);$('#dprods').innerHTML=prodRows();}
      else if(t.id==='lme')getLoc(function(l){if(l){setLoc(l.lat,l.lng);if(mm)mm.setView([l.lat,l.lng],17);toast('Location set (±'+Math.round(l.acc)+' m)');}});
      else if(t.id==='dsave'){grab();if(!d.name)return toast('Enter the doctor’s name');if(isNew)S.doctors.push(d);save(true);closePanel();rerender();}
      else if(t.id==='dcall'){grab();save(true);closePanel();startVisit(d.id);}
      else if(t.id==='ddel')ask('Delete '+d.name+'? Their call history is kept in reports.','Delete',function(){S.doctors=S.doctors.filter(function(x){return x!==d;});Object.keys(S.plans).forEach(function(k){S.plans[k].docs=(S.plans[k].docs||[]).filter(function(x){return x!==d.id;});});save(true);closePanel();rerender();},true);};}});}

/* =========================================================
   MEDICALS (chemists)
   ========================================================= */
function vMedicals(m){var h='<div class="top"><div><div class="mut sm">'+S.chemists.length+' stores</div><h1>Medical stores</h1></div><span class="sp"></span><button class="btn p" id="cnew">+ Add medical</button></div>';
  if(!S.chemists.length)h+='<div class="empty">Add chemists and medical stores near your doctors. Record which of your products they stock and mark visits from the Today screen.</div>';
  h+='<div class="list">'+S.chemists.slice().sort(function(a,b){return a.name.localeCompare(b.name);}).map(function(c){var last=S.cvisits.filter(function(x){return x.chem===c.id;}).sort(function(a,b){return b.t-a.t;})[0];
    return '<div class="item" data-chem="'+c.id+'"><div class="num" style="border-radius:8px;background:'+((patch(c.patch)||{}).color||'var(--bg2)')+';color:#fff;font-size:12px">Rx</div><div style="flex:1"><div class="nm">'+esc(c.name)+(c.lat?'':' <span class="chip" style="color:var(--amber)">no location</span>')+'</div><div class="meta">'+esc(c.addr||'')+'</div><div class="meta">'+(c.stock&&c.stock.length?c.stock.length+' of our products stocked':'Stock not recorded')+(last?' · visited '+niceDate(last.date):'')+'</div></div>'+patchChip(c.patch)+'</div>';}).join('')+'</div>';
  m.innerHTML=h;$('#cnew').onclick=function(){chemPanel(null);};m.onclick=function(e){var t=e.target.closest('[data-chem]');if(t)chemPanel(t.getAttribute('data-chem'));};}
function chemPanel(id){var c=id?chem(id):{id:uid(),name:'',owner:'',phone:'',addr:'',patch:'',lat:null,lng:null,stock:[],notes:''},isNew=!id,tmp={lat:c.lat,lng:c.lng,stock:(c.stock||[]).slice()},mm=null,mk=null;
  var body='<div class="grid2"><label class="f">Store name<input id="c_name" value="'+esc(c.name)+'"></label><label class="f">Owner / contact<input id="c_owner" value="'+esc(c.owner)+'"></label>'+
    '<label class="f">Phone<input id="c_phone" type="tel" value="'+esc(c.phone)+'"></label><label class="f">Patch<select id="c_patch"><option value="">— none —</option>'+S.patches.map(function(p){return '<option value="'+p.id+'"'+(p.id===c.patch?' selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select></label></div>'+
    '<label class="f" style="margin-top:10px">Address<textarea id="c_addr" style="min-height:60px">'+esc(c.addr)+'</textarea></label><label class="f" style="margin-top:10px">Notes<textarea id="c_notes">'+esc(c.notes)+'</textarea></label>'+
    '<div class="sec">Our products in stock · tap to toggle</div><div class="row" id="cstock" style="gap:6px">'+prods().map(function(p){var on=tmp.stock.indexOf(p.id)>=0;return '<button class="btn s'+(on?' t':'')+'" data-s="'+p.id+'">'+esc(p.name)+'</button>';}).join('')+'</div>'+
    '<div class="sec">Location</div><div class="row"><span class="sm" id="clocs">'+(tmp.lat?tmp.lat.toFixed(5)+', '+tmp.lng.toFixed(5):'Not set. Tap the map or use your location.')+'</span><span class="sp"></span><button class="btn s" id="clme">Use my location</button>'+(tmp.lat?'<a class="btn s" href="'+navUrl(tmp)+'" target="_blank" rel="noopener">Maps</a>':'')+'</div><div class="mini-map" id="cmap"></div>'+
    '<div class="row" style="margin-top:18px"><button class="btn p" id="csave">Save</button>'+(isNew?'':'<button class="btn d" id="cdel">Delete</button>')+'</div>';
  function setLoc(lat,lng){tmp.lat=lat;tmp.lng=lng;$('#clocs').textContent=lat.toFixed(5)+', '+lng.toFixed(5);if(mm){if(mk)mk.setLatLng([lat,lng]);else mk=L.marker([lat,lng],{icon:pin('#0b7f7a','Rx',true)}).addTo(mm);}}
  openPanel(isNew?'New medical store':esc(c.name),body,{onClose:function(){if(mm){mm.remove();mm=null;}},mount:function(b){
    try{mm=L.map('cmap').setView(tmp.lat?[tmp.lat,tmp.lng]:(LAST?[LAST.lat,LAST.lng]:[22.6,78.9]),tmp.lat||LAST?16:5);tiles(mm);if(tmp.lat)mk=L.marker([tmp.lat,tmp.lng],{icon:pin('#0b7f7a','Rx',true)}).addTo(mm);mm.on('click',function(e){setLoc(e.latlng.lat,e.latlng.lng);});setTimeout(function(){mm&&mm.invalidateSize();},250);}catch(e){}
    b.onclick=function(e){var t=e.target.closest('button');if(!t)return;
      if(t.hasAttribute('data-s')){var pid=t.getAttribute('data-s'),k=tmp.stock.indexOf(pid);if(k>=0)tmp.stock.splice(k,1);else tmp.stock.push(pid);t.classList.toggle('t',k<0);}
      else if(t.id==='clme')getLoc(function(l){if(l){setLoc(l.lat,l.lng);if(mm)mm.setView([l.lat,l.lng],17);}});
      else if(t.id==='csave'){['name','owner','phone','patch','addr','notes'].forEach(function(k){c[k]=$('#c_'+k).value.trim();});if(!c.name)return toast('Enter the store name');c.lat=tmp.lat;c.lng=tmp.lng;c.stock=tmp.stock;if(isNew)S.chemists.push(c);save(true);closePanel();rerender();}
      else if(t.id==='cdel')ask('Delete '+c.name+'?','Delete',function(){S.chemists=S.chemists.filter(function(x){return x!==c;});save(true);closePanel();rerender();},true);};}});}

/* =========================================================
   PRODUCTS
   ========================================================= */
var pf='',pq='';
function vProducts(m){var cnt={};S.visits.forEach(function(v){v.prods.forEach(function(p){cnt[p]=(cnt[p]||0)+1;});});
  var a=prods().filter(function(p){return (!pf||(p.tags||[]).indexOf(pf)>=0)&&(p.name+' '+p.comp+' '+p.use).toLowerCase().indexOf(pq)>=0;});
  var h='<div class="top"><div><div class="mut sm">'+prods().length+' products · app '+APPV+'</div><h1>Products</h1></div><span class="sp"></span><button class="btn s" id="pall">Show full VA</button><button class="btn p" id="pnew">+ Add product</button></div>'+
    '<div class="row" style="margin-bottom:12px"><input id="pq" placeholder="Search brand, molecule or use" value="'+esc(pq)+'" style="flex:2;min-width:200px"><select id="pf" style="flex:1;min-width:160px"><option value="">For all specialties</option>'+SPECS.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===pf?' selected':'')+'>For '+s[1]+'</option>';}).join('')+'</select></div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px">'+a.map(function(p){return '<div class="card" data-p="'+p.id+'" style="padding:0;overflow:hidden;cursor:pointer">'+(thumb(p)?'<img src="'+esc(thumb(p))+'" alt="'+esc(p.name)+'" loading="lazy" style="width:100%;aspect-ratio:1.54;object-fit:cover;display:block;border-bottom:1px solid var(--line)">':'<div style="aspect-ratio:1.54;background:var(--bg2);display:grid;place-items:center;font-weight:800;font-size:22px;color:var(--wine2)">'+esc(p.name)+'</div>')+
      '<div style="padding:10px 12px"><b>'+esc(p.name)+'</b><div class="sm mut" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">'+esc(p.comp)+'</div><div class="row" style="margin-top:6px;gap:5px"><span class="chip">'+esc(p.use||'')+'</span>'+(cnt[p.id]?'<span class="chip" style="color:var(--teal)">detailed '+cnt[p.id]+'×</span>':'')+'<button class="btn s" data-pi="'+p.id+'">Info & updates</button>'+(p.custom?'<button class="btn s" data-pe="'+p.id+'">Edit</button>':'')+(S.updates.some(function(u){return u.prod===p.id;})?'<span class="chip" style="color:var(--teal)">'+S.updates.filter(function(u){return u.prod===p.id;}).length+' updates</span>':'')+'</div></div></div>';}).join('')+'</div>';
  m.innerHTML=h;
  $('#pq').oninput=function(){pq=this.value.toLowerCase();var p=this.selectionStart;render();var i=$('#pq');i.focus();try{i.setSelectionRange(p,p);}catch(e){}};
  $('#pf').onchange=function(){pf=this.value;render();};$('#pnew').onclick=function(){productPanel(null);};
  $('#pall').onclick=function(){var all=[],SPL={23:[68,69,70,71,72],38:[66,67],56:[64,65,62,63]};for(var i=1;i<=61;i++)(SPL[i]||[i]).forEach(function(g){all.push({id:'va'+g,name:'Page '+g,comp:'',pages:[g]});});for(i=73;i<=90;i++)all.push({id:'va'+i,name:'Page '+i,comp:'',pages:[i]});viewer(all,0,null);};
  m.onclick=function(e){var t=e.target.closest('[data-pi]');if(t){e.stopPropagation();return productInfo(t.getAttribute('data-pi'));}t=e.target.closest('[data-pe]');if(t){e.stopPropagation();return productPanel(t.getAttribute('data-pe'));}t=e.target.closest('[data-p]');if(t)viewer([prod(t.getAttribute('data-p'))],0,null);};}
function productPanel(id){var p=id?prod(id):{id:'c'+uid(),name:'',comp:'',use:'',pages:[],tags:[],custom:true,img:''},isNew=!id,img=p.img;
  openPanel(isNew?'New product':esc(p.name),'<label class="f">Brand name<input id="x_name" value="'+esc(p.name)+'"></label><label class="f" style="margin-top:10px">Composition<input id="x_comp" value="'+esc(p.comp)+'"></label><label class="f" style="margin-top:10px">Indication / use<input id="x_use" value="'+esc(p.use)+'"></label>'+
    '<div class="sec">Suggest for specialties</div><div class="row" id="xtags" style="gap:6px">'+SPECS.map(function(s){var on=p.tags.indexOf(s[0])>=0;return '<button class="btn s'+(on?' t':'')+'" data-tg="'+s[0]+'">'+s[1]+'</button>';}).join('')+'</div>'+
    '<div class="sec">Visual aid image (photo or screenshot)</div><input type="file" id="x_img" accept="image/*"><div id="x_prev" style="margin-top:8px">'+(img?'<img src="'+img+'" style="max-width:100%;border-radius:10px" alt="">':'')+'</div>'+
    '<div class="row" style="margin-top:18px"><button class="btn p" id="xsave">Save</button>'+(isNew?'':'<button class="btn d" id="xdel">Delete</button>')+'</div>',
    {mount:function(b){var tags=p.tags.slice();
      $('#x_img').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var W=Math.min(1400,im.width),H=Math.round(im.height*W/im.width),c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);img=c.toDataURL('image/jpeg',.72);$('#x_prev').innerHTML='<img src="'+img+'" style="max-width:100%;border-radius:10px" alt="">';};im.src=r.result;};r.readAsDataURL(f);};
      b.onclick=function(e){var t=e.target.closest('button');if(!t)return;
        if(t.hasAttribute('data-tg')){var g=t.getAttribute('data-tg'),k=tags.indexOf(g);if(k>=0)tags.splice(k,1);else tags.push(g);t.classList.toggle('t',k<0);}
        else if(t.id==='xsave'){p.name=$('#x_name').value.trim();if(!p.name)return toast('Enter a brand name');p.comp=$('#x_comp').value.trim();p.use=$('#x_use').value.trim();p.tags=tags;p.img=img;if(isNew)S.prodx.push(p);save(true);closePanel();rerender();}
        else if(t.id==='xdel')ask('Delete '+p.name+'?','Delete',function(){S.prodx=S.prodx.filter(function(x){return x!==p;});save(true);closePanel();rerender();},true);};}});}

/* =========================================================
   MAP
   ========================================================= */
function tiles(mp){L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mp);}
function pin(color,label,square){return L.divIcon({className:'',iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-14],html:'<div style="width:30px;height:30px;border-radius:'+(square?'8px':'50%')+';background:'+color+';border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);color:#fff;font:700 12px/24px -apple-system,sans-serif;text-align:center">'+esc(label)+'</div>'});}
var mapDate=today(),mapShow={d:true,c:true,r:true},mapPatch='';
function vMap(m){var vs=dayVisits(mapDate).filter(function(v){return v.tout;}).sort(function(a,b){return a.tin-b.tin;}),tr=S.tracks[mapDate]||[],day=S.days[mapDate]||{};
  m.style.padding='0';
  m.innerHTML='<div style="display:grid;grid-template-columns:minmax(0,1fr) 300px;height:100%" id="mg"><div id="bigmap" style="height:100%;min-height:420px"></div>'+
   '<div style="overflow-y:auto;padding:calc(env(safe-area-inset-top) + 14px) 16px 30px;border-left:1px solid var(--line)"><h1 style="font-size:24px">Map &amp; route</h1>'+
   '<label class="f" style="margin-top:12px">Route for day<input type="date" id="mdate" value="'+mapDate+'"></label>'+
   '<label class="f" style="margin-top:10px">Patch<select id="mpatch"><option value="">All patches</option>'+S.patches.map(function(p){return '<option value="'+p.id+'"'+(p.id===mapPatch?' selected':'')+'>'+esc(p.name)+'</option>';}).join('')+'</select></label>'+
   '<div class="seg" style="margin-top:10px" id="mseg"><button data-k="d" class="'+(mapShow.d?'on':'')+'">Doctors</button><button data-k="c" class="'+(mapShow.c?'on':'')+'">Medicals</button><button data-k="r" class="'+(mapShow.r?'on':'')+'">Route</button></div>'+
   '<div class="kpis" style="margin-top:14px;grid-template-columns:1fr 1fr"><div class="kpi"><b>'+km(tr).toFixed(1)+'</b><span>km travelled</span></div><div class="kpi"><b>'+vs.length+'</b><span>calls</span></div>'+
   '<div class="kpi"><b>'+(day.start?tm(day.start):'–')+'</b><span>day start</span></div><div class="kpi"><b>'+(day.end?tm(day.end):(day.on?'live':'–'))+'</b><span>day end</span></div></div>'+
   '<button class="btn s" id="mme" style="width:100%;margin-bottom:12px">Show my location</button>'+
   '<div class="sec">Calls on '+niceDate(mapDate)+'</div><div class="list" id="mlist">'+(vs.length?vs.map(function(v,i){var d=doc(v.doc)||{name:'(deleted)'};return '<div class="item" data-fly="'+(v.loc?v.loc.join(','):(d.lat?d.lat+','+d.lng:''))+'" style="padding:9px 11px"><div class="num" style="background:var(--teal);color:#fff">'+(i+1)+'</div><div style="flex:1"><div class="nm" style="font-size:14.5px">'+esc(d.name)+'</div><div class="meta">'+tm(v.tin)+'–'+tm(v.tout)+'</div></div><span class="dur">'+dur(v.tout-v.tin)+'</span></div>';}).join(''):'<div class="empty" style="padding:16px">No calls recorded.</div>')+'</div>'+
   (S.patches.length?'<div class="sec">Patches</div>'+S.patches.map(function(p){return '<div class="row sm" style="margin:4px 0"><span class="dot" style="background:'+p.color+'"></span>'+esc(p.name)+'</div>';}).join(''):'')+
   '<p class="sm mut">Map tiles need internet. Tap a pin for address, average call time and directions.</p></div></div>';
  if(window.matchMedia('(max-width:820px)').matches){$('#mg').style.gridTemplateColumns='minmax(0,1fr)';$('#mg').style.gridTemplateRows='55vh auto';$('#mg').style.height='auto';}
  var pts=[];MAP=L.map('bigmap');tiles(MAP);
  function pop(d){var st=docStats(d.id);return '<b>'+esc(d.name)+'</b><br>'+esc(specName(d.spec))+(d.clinic?' · '+esc(d.clinic):'')+'<br><span style="color:#666">'+esc(d.addr||d.area||'')+'</span><br>'+(st.n?st.n+' calls · avg <b>'+dur(st.avg)+'</b> · last '+niceDate(st.last.date):'Not met yet')+(schedText(d)?'<br>Meets: '+esc(schedText(d)):'')+(d.appt&&d.appt.need?'<br>Appointment: '+esc(apptVia(d)):'')+'<br><a href="'+navUrl(d)+'" target="_blank" rel="noopener">Apple Maps</a> · <a href="'+gUrl(d)+'" target="_blank" rel="noopener">Google Maps</a> · <a href="#" data-od="'+d.id+'">Open</a>';}
  if(mapShow.d)S.doctors.forEach(function(d){if(!d.lat||(mapPatch&&d.patch!==mapPatch))return;var c=(patch(d.patch)||{}).color||'#a3164a';L.marker([d.lat,d.lng],{icon:pin(c,(d.name.replace(/^dr\.?\s*/i,'')[0]||'?').toUpperCase())}).addTo(MAP).bindPopup(pop(d));pts.push([d.lat,d.lng]);});
  if(mapShow.c)S.chemists.forEach(function(c){if(!c.lat||(mapPatch&&c.patch!==mapPatch))return;L.marker([c.lat,c.lng],{icon:pin('#0b7f7a','Rx',true)}).addTo(MAP).bindPopup('<b>'+esc(c.name)+'</b><br>'+esc(c.addr||'')+'<br><a href="'+navUrl(c)+'" target="_blank" rel="noopener">Directions</a>');pts.push([c.lat,c.lng]);});
  if(mapShow.r){if(tr.length>1){var ll=tr.map(function(p){return [p[0],p[1]];});L.polyline(ll,{color:'#a3164a',weight:5,opacity:.85}).addTo(MAP);L.circleMarker(ll[0],{radius:7,color:'#fff',weight:3,fillColor:'#0b7f7a',fillOpacity:1}).addTo(MAP).bindPopup('Start '+tm(tr[0][2]));L.circleMarker(ll[ll.length-1],{radius:7,color:'#fff',weight:3,fillColor:'#c26a00',fillOpacity:1}).addTo(MAP).bindPopup('Last point '+tm(tr[tr.length-1][2]));pts=pts.concat(ll);}
    vs.forEach(function(v,i){var d=doc(v.doc),loc=v.loc||(d&&d.lat?[d.lat,d.lng]:null);if(!loc)return;L.marker(loc,{icon:pin('#1c1a1d',String(i+1)),zIndexOffset:500}).addTo(MAP).bindPopup('<b>'+(i+1)+'. '+esc(d?d.name:'')+'</b><br>'+tm(v.tin)+'–'+tm(v.tout)+' · <b>'+dur(v.tout-v.tin)+'</b><br>Detailed: '+esc(v.prods.map(function(p){return (prod(p)||{}).name;}).join(', ')||'—'));pts.push(loc);});}
  if(pts.length)MAP.fitBounds(pts,{padding:[40,40],maxZoom:16});else if(LAST)MAP.setView([LAST.lat,LAST.lng],14);else MAP.setView([22.6,78.9],5);
  setTimeout(function(){MAP&&MAP.invalidateSize();},200);
  MAP.on('popupopen',function(e){var a=e.popup.getElement().querySelector('[data-od]');if(a)a.onclick=function(ev){ev.preventDefault();doctorPanel(a.getAttribute('data-od'));};});
  $('#mdate').onchange=function(){if(this.value){mapDate=this.value;render();}};$('#mpatch').onchange=function(){mapPatch=this.value;render();};
  $('#mseg').onclick=function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-k');mapShow[k]=!mapShow[k];render();};
  $('#mme').onclick=function(){getLoc(function(l){if(!l||!MAP)return;L.circle([l.lat,l.lng],{radius:Math.min(l.acc,2000),color:'#2f5fb3',weight:1,fillOpacity:.12}).addTo(MAP);L.circleMarker([l.lat,l.lng],{radius:9,color:'#fff',weight:3,fillColor:'#2f5fb3',fillOpacity:1}).addTo(MAP).bindPopup('You (±'+Math.round(l.acc)+' m)').openPopup();MAP.setView([l.lat,l.lng],16);});};
  $('#mlist').onclick=function(e){var t=e.target.closest('[data-fly]');if(t&&t.getAttribute('data-fly')&&MAP){var p=t.getAttribute('data-fly').split(',');MAP.setView([+p[0],+p[1]],17);}};}
var _render=render;render=function(){$('#main').style.padding='';_render();};

/* =========================================================
   REPORTS
   ========================================================= */
var rFrom=today().slice(0,8)+'01',rTo=today(),rTab='doc';
function vReports(m){var vs=S.visits.filter(function(v){return v.tout&&v.date>=rFrom&&v.date<=rTo;}),tot=0,docsMet={},kmT=0,fdays=0;
  vs.forEach(function(v){tot+=v.tout-v.tin;docsMet[v.doc]=1;});
  for(var d=rFrom;d<=rTo;d=addDays(d,1)){kmT+=km(S.tracks[d]);if(dayVisits(d).some(function(v){return v.tout;}))fdays++;if(d>'2100')break;}
  var h='<div class="top"><div><div class="mut sm">Reports</div><h1>Call analysis</h1></div><span class="sp"></span><label class="f">From<input type="date" id="rf" value="'+rFrom+'"></label><label class="f">To<input type="date" id="rt" value="'+rTo+'"></label></div>'+
   '<div class="kpis"><div class="kpi"><b>'+vs.length+'</b><span>Calls</span></div><div class="kpi"><b>'+Object.keys(docsMet).length+'<span style="font-size:15px;color:var(--mut)"> / '+S.doctors.length+'</span></b><span>Doctors covered</span></div><div class="kpi"><b>'+(vs.length?dur(tot/vs.length):'–')+'</b><span>Avg call time</span></div><div class="kpi"><b>'+dur(tot)+'</b><span>Total with doctors</span></div><div class="kpi"><b>'+kmT.toFixed(0)+'</b><span>km travelled</span></div><div class="kpi"><b>'+fdays+'</b><span>Field days</span></div></div>'+
   '<div class="row" style="margin-bottom:12px"><div class="seg" id="rseg">'+[['doc','By doctor'],['prod','By product'],['day','By day'],['miss','Missed / due']].map(function(t){return '<button data-t="'+t[0]+'" class="'+(t[0]===rTab?'on':'')+'">'+t[1]+'</button>';}).join('')+'</div><span class="sp"></span><button class="btn s" id="rcsv">Download CSV</button></div>';
  var rows=[],head=[];
  if(rTab==='doc'){head=['Doctor','Specialty','Patch','Calls','Total time','Avg time','Last call','Products detailed'];
    var g={};vs.forEach(function(v){(g[v.doc]=g[v.doc]||[]).push(v);});
    rows=Object.keys(g).map(function(id){var a=g[id],t=0,pc={};a.forEach(function(v){t+=v.tout-v.tin;v.prods.forEach(function(p){pc[p]=(pc[p]||0)+1;});});var d=doc(id)||{name:'(deleted)',spec:''};
      return [d.name,d.spec,(patch(d.patch)||{}).name||'',a.length,{v:t,t:dur(t)},{v:t/a.length,t:dur(t/a.length)},niceDate(a.map(function(v){return v.date;}).sort().pop()),Object.keys(pc).map(function(p){return ((prod(p)||{}).name||p)+(pc[p]>1?' ×'+pc[p]:'');}).join(', ')];}).sort(function(a,b){return b[4].v-a[4].v;});}
  else if(rTab==='prod'){head=['Product','Times detailed','Doctors','Specialties reached'];var pg={};vs.forEach(function(v){var d=doc(v.doc)||{};v.prods.forEach(function(p){var o=pg[p]||(pg[p]={n:0,d:{},s:{}});o.n++;o.d[v.doc]=1;if(d.spec)o.s[d.spec]=1;});});
    rows=Object.keys(pg).map(function(p){return [(prod(p)||{}).name||p,pg[p].n,Object.keys(pg[p].d).length,Object.keys(pg[p].s).join(', ')];}).sort(function(a,b){return b[1]-a[1];});}
  else if(rTab==='day'){head=['Date','Patch','Planned','Met','Coverage','Time with doctors','Day start','Day end','km'];
    for(var x=rTo;x>=rFrom;x=addDays(x,-1)){var pl=planOf(x),dv=dayVisits(x).filter(function(v){return v.tout;}),dk=km(S.tracks[x]),dy=S.days[x]||{};if(!pl&&!dv.length&&!dk)continue;var tt=0;dv.forEach(function(v){tt+=v.tout-v.tin;});var met={};dv.forEach(function(v){met[v.doc]=1;});var np=pl&&pl.docs?pl.docs.length:0;
      rows.push([niceDate(x),pl?((patch(pl.patch)||{}).name||(pl.type!=='field'?pl.type:'')):'',np,Object.keys(met).length,np?Math.round(Object.keys(met).length/np*100)+'%':'–',dur(tt),dy.start?tm(dy.start):'',dy.end?tm(dy.end):'',dk.toFixed(1)]);if(x<'2000')break;}}
  else{head=['Doctor','Specialty','Class','Patch','Last met','Days since','Due'];
    rows=S.doctors.map(function(d){var st=docStats(d.id),due=dueIn(d);return [d.name,d.spec,d.cls||'',(patch(d.patch)||{}).name||'',st.last?niceDate(st.last.date):'Never',st.last?daysAgo(st.last.date):'',due===-1?'Not met yet':due<0?'Overdue '+(-due)+'d':'in '+due+'d',due===-1?-1e9:due];}).sort(function(a,b){return a[7]-b[7];}).map(function(r){return r.slice(0,7);});}
  var numCol=function(i){return rows.length&&(typeof rows[0][i]==='number'||(rows[0][i]&&rows[0][i].t));};
  h+=rows.length?'<div class="scroll card" style="padding:0"><table><thead><tr>'+head.map(function(c,i){return '<th'+(numCol(i)?' class="r"':'')+'>'+c+'</th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td'+(numCol(i)?' class="r"':'')+'>'+esc(c&&c.t!==undefined?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>':'<div class="empty">No calls in this period yet.</div>';
  m.innerHTML=h;
  $('#rf').onchange=function(){if(this.value){rFrom=this.value;render();}};$('#rt').onchange=function(){if(this.value){rTo=this.value;render();}};
  $('#rseg').onclick=function(e){var b=e.target.closest('button');if(b){rTab=b.getAttribute('data-t');render();}};
  $('#rcsv').onclick=function(){var q=function(s){s=String(s&&s.t!==undefined?s.t:s);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};download('detaildesk-'+rTab+'-'+rFrom+'-to-'+rTo+'.csv',[head].concat(rows).map(function(r){return r.map(q).join(',');}).join('\n'),'text/csv');};}
function download(name,text,type){var b=new Blob([text],{type:type}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}

/* =========================================================
   SETTINGS
   ========================================================= */
function vSettings(m){var size=0;try{size=(localStorage.getItem(KEY)||'').length;}catch(e){}
  var tn=0;Object.keys(S.tracks).forEach(function(k){tn+=S.tracks[k].length;});
  m.innerHTML='<div class="top"><div><div class="mut sm">Settings</div><h1>Profile &amp; data</h1></div></div>'+
   '<div class="card" style="max-width:720px"><div class="grid2"><label class="f">Your name<input id="s_name" value="'+esc(S.me.name)+'"></label><label class="f">Headquarters<input id="s_hq" value="'+esc(S.me.hq)+'"></label></div>'+
   '<label class="row" style="margin-top:14px;cursor:pointer"><input type="checkbox" id="s_aw" style="width:24px;min-height:24px"'+(S.me.awake?' checked':'')+'> Keep the screen on while the app is open (helps route tracking)</label>'+
   '<button class="btn p" id="ssave" style="margin-top:12px">Save</button></div>'+
   '<h2 style="margin-top:24px">Company slide</h2><div class="card" style="max-width:720px"><p class="sm" style="margin-top:0">Shown first whenever you open the VA during a doctor call.</p>'+
   '<div class="row" style="align-items:flex-start"><div id="s_logo" style="width:150px;height:96px;border:1.5px dashed var(--line);border-radius:12px;display:grid;place-items:center;overflow:hidden;background:#fff">'+(S.me.logo?'<img src="'+S.me.logo+'" alt="Logo" style="max-width:100%;max-height:100%;object-fit:contain">':'<span class="sm mut">No logo</span>')+'</div>'+
   '<div style="display:flex;flex-direction:column;gap:8px"><label class="btn s" style="position:relative;overflow:hidden">Choose logo image<input type="file" id="s_logof" accept="image/*" style="position:absolute;inset:0;opacity:0"></label>'+(S.me.logo?'<button class="btn s d" id="s_logox">Remove logo</button>':'')+'</div></div>'+
   '<div class="grid2" style="margin-top:12px"><label class="f">Company name<input id="s_co" value="'+esc(S.me.coName||'')+'"></label><label class="f">Tagline<input id="s_tag" value="'+esc(S.me.coTag||'')+'"></label>'+
   '<label class="f">Division<input id="s_div" value="'+esc(S.me.coDiv||'')+'"></label><label class="f">Website<input id="s_web" value="'+esc(S.me.coWeb||'')+'"></label>'+
   '<label class="f">Address / city<input id="s_addr" value="'+esc(S.me.coAddr||'')+'"></label><label class="f">Your phone<input id="s_ph" type="tel" value="'+esc(S.me.phone||'')+'"></label>'+
   '<label class="f">WhatsApp country code<input id="s_cc" inputmode="numeric" value="'+esc(S.me.cc||'91')+'"></label></div>'+
   '<label class="row" style="margin-top:14px;cursor:pointer"><input type="checkbox" id="s_moa" style="width:24px;min-height:24px"'+(S.me.moaOff?'':' checked')+'> Show the animated mode-of-action explainer after each product’s first VA page</label>'+
   '<label class="row" style="margin-top:10px;cursor:pointer"><input type="checkbox" id="s_bld" style="width:24px;min-height:24px"'+(S.me.buildOff?'':' checked')+'> Animate VA pages like a slideshow (title, then composition, then each point, then images)</label>'+
   '<div class="row" style="margin-top:12px"><button class="btn p" id="scos">Save</button><button class="btn" id="scop">Preview company slide</button></div></div>'+
   '<h2 style="margin-top:24px">Backup</h2><div class="card" style="max-width:720px"><p class="sm" style="margin-top:0">Everything stays on this iPad only. Download a backup every week and keep it in Files. You can restore it here, or move it to a new device.</p>'+
   '<div class="row"><button class="btn t" id="sexp">Download backup</button><label class="btn" style="position:relative;overflow:hidden">Restore backup<input type="file" id="simp" accept=".json,application/json" style="position:absolute;inset:0;opacity:0"></label></div>'+
   '<p class="sm mut">'+S.doctors.length+' doctors · '+S.chemists.length+' medicals · '+S.visits.length+' calls · '+tn+' route points · '+(size/1024).toFixed(0)+' KB used of about 5,000 KB</p>'+
   '<div class="row"><button class="btn s" id="sold">Delete routes older than 60 days</button><button class="btn s d" id="sreset">Erase all data</button>'+(S.doctors.length?'':'<button class="btn s" id="sdemo">Load sample data</button>')+'</div></div>'+
   '<h2 style="margin-top:24px">Install on iPad</h2><div class="card" style="max-width:720px"><ol class="sm" style="margin:0;padding-left:20px"><li>Open this app’s link in Safari.</li><li>Tap Share › <b>Add to Home Screen</b>. Open it from the home-screen icon from then on: it works offline and keeps its own data.</li><li>Allow Location when asked. For route tracking keep the app open during field work; iPadOS pauses location when the screen locks or you switch apps.</li><li>A Wi-Fi-only iPad finds location from nearby Wi-Fi, so routes are rough. A Cellular iPad has GPS and gives accurate routes.</li></ol></div>';
  $('#ssave').onclick=function(){S.me.name=$('#s_name').value.trim();S.me.hq=$('#s_hq').value.trim();S.me.awake=$('#s_aw').checked;save(true);wake();toast('Saved');};
  function coSave(){S.me.coName=$('#s_co').value.trim();S.me.coTag=$('#s_tag').value.trim();S.me.coDiv=$('#s_div').value.trim();S.me.coWeb=$('#s_web').value.trim();S.me.coAddr=$('#s_addr').value.trim();S.me.phone=$('#s_ph').value.trim();S.me.cc=($('#s_cc').value||'91').replace(/\D/g,'')||'91';S.me.moaOff=!$('#s_moa').checked;S.me.buildOff=!$('#s_bld').checked;save(true);}
  $('#scos').onclick=function(){coSave();toast('Company slide saved');};
  $('#s_bld').onchange=function(){S.me.buildOff=!this.checked;save(true);};$('#s_moa').onchange=function(){S.me.moaOff=!this.checked;save(true);};
  $('#scop').onclick=function(){coSave();var demo=prods().slice(0,3);viewer(demo,0,null,{co:true});};
  if($('#s_logox'))$('#s_logox').onclick=function(){S.me.logo='';save(true);render();};
  $('#s_logof').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var W=Math.min(640,im.width),H=Math.round(im.height*W/im.width),c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);
    var png=c.toDataURL('image/png');S.me.logo=png.length<450000?png:c.toDataURL('image/jpeg',.85);coSave();toast('Logo saved');render();};im.src=r.result;};r.readAsDataURL(f);};
  $('#sexp').onclick=function(){download('detaildesk-backup-'+today()+'.json',JSON.stringify(S),'application/json');};
  $('#simp').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o||!o.doctors)throw 0;ask('Replace all data on this iPad with this backup ('+o.doctors.length+' doctors, '+(o.visits||[]).length+' calls)?','Restore',function(){var b=blank();for(var k in o)b[k]=o[k];S=b;save(true);toast('Backup restored');render();},true);}catch(e){toast('That file is not a DetailDesk backup');}};r.readAsText(f);};
  $('#sold').onclick=function(){var cut=addDays(today(),-60),n=0;Object.keys(S.tracks).forEach(function(k){if(k<cut){delete S.tracks[k];n++;}});save(true);toast('Removed '+n+' old route'+(n===1?'':'s'));render();};
  $('#sreset').onclick=function(){ask('Erase every doctor, plan, call and route on this iPad? Download a backup first.','Erase all',function(){S=blank();save(true);stopWatch();render();},true);};
  if($('#sdemo'))$('#sdemo').onclick=loadDemo;}

/* ---------- sample data ---------- */
function loadDemo(){var base=LAST?[LAST.lat,LAST.lng]:[23.2599,77.4126];
  var P=[{id:uid(),name:'MP Nagar',color:COLORS[0],days:'Mon & Thu'},{id:uid(),name:'New Market',color:COLORS[1],days:'Tue & Fri'},{id:uid(),name:'Kolar Road',color:COLORS[3],days:'Wed & Sat'}];
  var D=[['Dr. A. Sharma','MBBS, MD','PHY','Sharma Clinic','B',0],['Dr. R. Verma','MBBS','GP','Verma Clinic','A',0],['Dr. S. Khan','MS (OBG)','GYN','City Women’s Hospital','A',0],['Dr. P. Jain','MS (Ortho)','ORTHO','Jain Bone & Joint','B',1],['Dr. N. Gupta','MD, DM','CARD','Heart Care Centre','A',1],['Dr. K. Mishra','MBBS, DDM','DIAB','Sugar Care Clinic','B',1],['Dr. V. Patel','MS (ENT)','ENT','Patel ENT Clinic','C',2],['Dr. M. Singh','MBBS','GP','Singh Polyclinic','B',2]];
  var docs=D.map(function(r,i){var a=Math.random()*6.28,dist=.004+.01*Math.random(),o=[[0,0],[.025,.01],[-.02,.025]][r[5]];var d={id:uid(),name:r[0],qual:r[1],spec:r[2],clinic:r[3],cls:r[4],area:P[r[5]].name,addr:r[3]+', '+P[r[5]].name,patch:P[r[5]].id,phone:'',freq:'',sched:{from:'11:00',to:'13:00',days:[[1,4],[2,5],[3,6]][r[5]],mode:'every',nth:[],start:''},appt:i===2?{need:true,via:'Hospital / clinic reception',who:'Reception desk',phone:'',when:'same',at:'09:30',chem:'',note:'Token from counter'}:{need:false},notes:'',lat:base[0]+o[0]+Math.cos(a)*dist,lng:base[1]+o[1]+Math.sin(a)*dist,prods:[]};d.prods=suggest(d).slice(0,4);return d;});
  var C=[{id:uid(),name:'Shree Medicals',owner:'',phone:'',addr:'Near bus stand, '+P[0].name,patch:P[0].id,lat:base[0]+.003,lng:base[1]-.002,stock:['acidlow-dsr','dhpl-650'],notes:''}];
  S.patches=S.patches.concat(P);S.doctors=S.doctors.concat(docs);S.chemists=S.chemists.concat(C);
  var t=today(),y=addDays(t,-1);S.plans[t]={type:'field',patch:P[0].id,docs:docs.filter(function(d){return d.patch===P[0].id;}).map(function(d){return d.id;}),meds:[C[0].id]};
  S.plans[y]={type:'field',patch:P[1].id,docs:docs.filter(function(d){return d.patch===P[1].id;}).map(function(d){return d.id;}),meds:[]};
  var start=pdate(y);start.setHours(10,5);var tt=start.getTime(),tr=[],last=[base[0]+.024,base[1]+.008];
  docs.filter(function(d){return d.patch===P[1].id;}).forEach(function(d,i){for(var k=0;k<8;k++){tr.push([last[0]+(d.lat-last[0])*k/8+(Math.random()-.5)*.0006,last[1]+(d.lng-last[1])*k/8+(Math.random()-.5)*.0006,tt]);tt+=90000;}last=[d.lat,d.lng];var len=(6+Math.round(Math.random()*12))*60000;
    S.visits.push({id:uid(),doc:d.id,date:y,tin:tt,tout:tt+len,loc:[d.lat,d.lng],planned:d.prods.slice(),prods:d.prods.slice(0,3),samples:'',fb:['Will prescribe','Positive','Neutral'][i%3],notes:'',next:addDays(y,15)});tt+=len+20*60000;});
  tr.push([last[0],last[1],tt]);S.tracks[y]=tr;S.days[y]={start:start.getTime(),end:tt+600000,on:false};
  save(true);toast('Sample data loaded. Yesterday has a sample route; delete it any time in Settings.');render();}

/* ---------- boot ---------- */
if(S.days[today()]&&S.days[today()].on)startWatch();
Object.keys(S.days).forEach(function(k){if(k<today()&&S.days[k].on){S.days[k].on=false;if(!S.days[k].end)S.days[k].end=S.days[k].start;}});
wake();route();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){var hadSW=!!navigator.serviceWorker.controller,swR=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(hadSW&&!swR){swR=true;location.reload();}});
  navigator.serviceWorker.register('sw.js').then(function(r){try{r.update();}catch(e){}document.addEventListener('visibilitychange',function(){if(!document.hidden)try{r.update();}catch(e){}});}).catch(function(){});}
})();
