/* DetailDesk – real-data 3D viewers.
   BODY: organ meshes from BodyParts3D (DBCLS, CC BY 4.0) / HuBMAP female v1.5 (CC BY 4.0), decimated.
   PROT: drug-target structures from the RCSB Protein Data Bank (CC0), C-alpha cartoon + bound drug.  */
(function(){
var T=window.THREE;if(!T)return;
var R=null,scene,cam,root=null,raf=0,running=false,cur=null,glowT=null;
var COL={brain:0xd59a98,heart:0xa3202a,lungs:0xd98d99,liver:0x7a2a22,stomach:0xc76a5a,pancreas:0xd9a24f,gut:0xc27464,kidney:0x86262a,bladder:0xd6bb5a,testis:0xd08b7c,uterus:0xc24a66,ovary:0xd98aa0,nose:0xd6a090,ear:0xd6a090,nerve:0xe8c44a,spine:0xe8d39a,joint:0xdcd3c0,vessel:0xb3202c};
var NAME={brain:'Brain',spine:'Spinal cord',nerve:'Nerves',ear:'Inner ear',nose:'Nose',lungs:'Lungs / airways',heart:'Heart',liver:'Liver',stomach:'Stomach',pancreas:'Pancreas',gut:'Intestine',kidney:'Kidneys',bladder:'Bladder',testis:'Testis / prostate',bone:'Bones',joint:'Knee joint',muscle:'Muscle',vessel:'Blood vessels',skin:'Skin',uterus:'Uterus',ovary:'Ovaries'};
function V(x,y,z){return new T.Vector3(x,y,z);}
function glowTex(){if(glowT)return glowT;var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);glowT=new T.CanvasTexture(c);return glowT;}
function ensure(){if(R)return true;try{R=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){return false;}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0,0);
  scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.01,500);scene.add(cam);
  scene.add(new T.HemisphereLight(0xdfe9ff,0x2a1828,.7));var k=new T.DirectionalLight(0xfff2e6,1.15);k.position.set(.5,.8,1);cam.add(k);
  var rim=new T.DirectionalLight(0xff9ab8,.55);rim.position.set(-1.5,.6,-1.2);scene.add(rim);var f2=new T.DirectionalLight(0x9fd0ff,.45);f2.position.set(1.5,.2,1);scene.add(f2);return true;}
function clear(){if(!root)return;scene.remove(root);root.traverse(function(o){if(o.geometry&&!o.geometry._keep)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){m.dispose();});});root=null;}
function stop(){running=false;cancelAnimationFrame(raf);if(cur){if(cur.ro)cur.ro.disconnect();if(cur.timer)clearTimeout(cur.timer);}}
function unmount(){stop();clear();if(R&&R.domElement.parentNode){var p=R.domElement.parentNode,ov=p.querySelector('.v3-ov');if(ov)ov.remove();p.removeChild(R.domElement);}cur=null;}
var cache={};
function getJSON(u){if(!cache[u])cache[u]=fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json();});return cache[u];}
function getBin(u){if(!cache[u])cache[u]=fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();});return cache[u];}

/* ---------- shared orbit stage ---------- */
function stage(el,ovHTML,o){if(!ensure())return null;stop();clear();
  el.appendChild(R.domElement);R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  var ov=el.querySelector('.v3-ov');if(ov)ov.remove();ov=document.createElement('div');ov.className='v3-ov';ov.innerHTML=ovHTML||'';el.appendChild(ov);
  root=new T.Group();scene.add(root);
  var st={yaw:o.yaw||0,pitch:o.pitch||0,dist:o.dist,tDist:o.dist,c:V(0,0,0),tc:V(0,0,0),idle:0,last:performance.now(),t:0,ptr:{},pinch:null,w:1,h:1,labels:[]};
  st.c.copy(o.center||V(0,0,0));st.tc.copy(st.c);
  function size(){var w=el.clientWidth||600,h=el.clientHeight||400;st.w=w;st.h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  size();var ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(el);
  var cv=R.domElement;
  cv.onpointerdown=function(e){st.ptr[e.pointerId]=[e.clientX,e.clientY];st.idle=0;try{cv.setPointerCapture(e.pointerId);}catch(x){}var k=Object.keys(st.ptr);if(k.length===2){var a=st.ptr[k[0]],b=st.ptr[k[1]];st.pinch=[Math.hypot(a[0]-b[0],a[1]-b[1]),st.tDist];}};
  cv.onpointermove=function(e){var p=st.ptr[e.pointerId];if(!p)return;st.idle=0;var k=Object.keys(st.ptr);
    if(k.length>=2&&st.pinch){st.ptr[e.pointerId]=[e.clientX,e.clientY];var a=st.ptr[k[0]],b=st.ptr[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);st.tDist=Math.max(o.min,Math.min(o.max,st.pinch[1]*st.pinch[0]/Math.max(20,d)));return;}
    st.yaw-=(e.clientX-p[0])*.008;st.pitch=Math.max(-1.2,Math.min(1.2,st.pitch+(e.clientY-p[1])*.006));st.ptr[e.pointerId]=[e.clientX,e.clientY];};
  cv.onpointerup=cv.onpointercancel=function(e){delete st.ptr[e.pointerId];st.pinch=null;};
  cv.onwheel=function(e){e.preventDefault();st.idle=0;st.tDist=Math.max(o.min,Math.min(o.max,st.tDist*(e.deltaY>0?1.1:.9)));};
  var tv=V(0,0,0);
  function frame(now){if(!running)return;var dt=Math.max(0,Math.min(.05,(now-st.last)/1000));st.last=now;st.t+=dt;st.idle+=dt;
    if(st.idle>2.5&&!Object.keys(st.ptr).length)st.yaw+=dt*(o.spin||.25);
    var k=1-Math.pow(.02,dt);st.c.lerp(st.tc,k);st.dist+=(st.tDist-st.dist)*k;
    var cp=Math.cos(st.pitch);cam.position.set(st.c.x+st.dist*Math.sin(st.yaw)*cp,st.c.y+st.dist*Math.sin(st.pitch),st.c.z+st.dist*Math.cos(st.yaw)*cp);cam.near=st.dist/200;cam.far=st.dist*20;cam.updateProjectionMatrix();cam.lookAt(st.c);
    if(o.tick)try{o.tick(st.t,dt);}catch(x){console.error(x);}
    root.updateMatrixWorld(true);
    st.labels.forEach(function(L){tv.copy(L.p);if(L.o)L.o.localToWorld(tv);tv.project(cam);var show=L.on!==false&&tv.z<1&&Math.abs(tv.x)<.97&&Math.abs(tv.y)<.95;L.d.classList.toggle('on',show);if(show)L.d.style.transform='translate('+((tv.x*.5+.5)*st.w).toFixed(1)+'px,'+((-tv.y*.5+.5)*st.h).toFixed(1)+'px)';});
    R.render(scene,cam);raf=requestAnimationFrame(frame);}
  cur={st:st,ro:ro,frame:frame,ov:ov,el:el};running=true;raf=requestAnimationFrame(frame);
  st.label=function(txt,pos,obj,cls){var d=document.createElement('div');d.className='moa-lbl v3-l'+(cls?' '+cls:'');d.innerHTML='<span></span>';d.firstChild.textContent=txt;ov.appendChild(d);var L={d:d,p:pos.clone(),o:obj};st.labels.push(L);return L;};
  st.focus=function(c,d){st.tc.copy(c);st.tDist=d;st.idle=2;};
  return st;}
document.addEventListener('visibilitychange',function(){if(!cur)return;if(document.hidden){running=false;cancelAnimationFrame(raf);}else if(!running&&cur.frame){running=true;cur.st.last=performance.now();raf=requestAnimationFrame(cur.frame);}});

/* ---------- BODY: real organ meshes ---------- */
function fresnel(c,a0,a1){return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(c)},a0:{value:a0},a1:{value:a1}},
  vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c;uniform float a0;uniform float a1;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(c*(0.55+0.9*f),a0+a1*f);}'});}
var geoCache={};
function bodyGeo(set,H,buf,k){var key=set+k;if(geoCache[key])return geoCache[key];var g=H.g[k];if(!g)return null;
  var q=new Uint16Array(buf,g[0],g[1]*3),ix=new Uint16Array(buf,g[2],g[3]),pos=new Float32Array(g[1]*3);
  for(var i=0;i<pos.length;i++){var a=i%3;pos[i]=H.mn[a]+q[i]/65535*H.sz[a];}
  var ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(pos,3));ge.setIndex(new T.BufferAttribute(ix,1));ge.computeVertexNormals();ge.computeBoundingBox();ge._keep=true;geoCache[key]=ge;return ge;}
function orgKeys(orgs){var o=[];(orgs||[]).forEach(function(k){if(k==='blood')k='vessel';if(o.indexOf(k)<0)o.push(k);});return o;}
function bodySet(orgs){return orgs.some(function(k){return k==='uterus'||k==='ovary';})?'f':'m';}
function mountBody(el,orgs,opt){opt=opt||{};var keys=orgKeys(orgs),set=opt.set||bodySet(keys);
  var st=stage(el,'<div class="v3-load">Loading 3D anatomy…</div>',{dist:2.6,min:.25,max:4,center:V(0,.95,0),pitch:.05,spin:.22,tick:function(t){pulse.forEach(function(m){m.emissiveIntensity=.35+.35*(.5+.5*Math.sin(t*3.2));});}});
  if(!st)return false;var my=cur,pulse=[];
  Promise.all([getJSON('anat3d/'+set+'.json'),getBin('anat3d/'+set+'.bin')]).then(function(r){if(cur!==my)return;var H=r[0],buf=r[1];my.ov.querySelector('.v3-load').remove();
    var hit=keys.filter(function(k){return H.g[k];}),box=new T.Box3();
    Object.keys(H.g).forEach(function(k){var ge=bodyGeo(set,H,buf,k),m,tg=hit.indexOf(k)>=0;
      if(k==='skin')m=new T.Mesh(ge,fresnel(tg?0xff4f86:0xbcd3f2,tg?.12:.03,tg?.6:.42));
      else if(k==='bone')m=new T.Mesh(ge,new T.MeshStandardMaterial({color:0xefe6d6,roughness:.55,transparent:!tg,opacity:tg?1:.3,depthWrite:tg}));
      else if(tg){var mt=new T.MeshStandardMaterial({color:0xff3d7a,emissive:0xd0104a,emissiveIntensity:.5,roughness:.3});pulse.push(mt);m=new T.Mesh(ge,mt);}
      else m=new T.Mesh(ge,new T.MeshStandardMaterial({color:COL[k]||0xcccccc,roughness:.45,transparent:true,opacity:k==='vessel'?.45:.8,depthWrite:false}));
      m.renderOrder=k==='skin'?5:(k==='bone'&&!tg)?4:tg?1:3;root.add(m);
      if(tg){box.union(ge.boundingBox);var c=V(0,0,0);ge.boundingBox.getCenter(c);st.label(NAME[k]||k,c,null,'v3-org');}});
    var list=my.ov.querySelector('.v3-chips');
    if(!hit.length){st.focus(V(0,.95,0),2.6);return;}
    var c=V(0,0,0),s=V(0,0,0);box.getCenter(c);box.getSize(s);var d=Math.max(.45,Math.max(s.x,s.y,s.z)*2.4);
    my.timer=setTimeout(function(){if(cur===my)st.focus(c,d);},1800);
    my.focusOrg=function(){st.focus(c,d);};my.whole=function(){st.focus(V(0,.92,0),2.6);};
  }).catch(function(e){if(cur!==my)return;var l=my.ov.querySelector('.v3-load');if(l)l.textContent='3D anatomy needs one online visit to download ('+e.message+').';});
  return true;}

/* ---------- PROT: PDB structures ---------- */
var EL={C:0x5fe0a0,O:0xff4d4d,N:0x4d8bff,S:0xffd23f,F:0x9cff7a,l:0x7ad957,b:0xa0522d,P:0xff9d3a,f:0xe07a3a};
function hue(f){return new T.Color().setHSL(.66*(1-f),.88,.5);}
function cartoon(grp,o,CM){var tot=0;o.ch.forEach(function(s){tot+=s.ss.length;});var done=0;
  o.ch.forEach(function(s){var n=s.ss.length,P=[];for(var i=0;i<n;i++)P.push(V(s.ca[i*3],s.ca[i*3+1],s.ca[i*3+2]));
    var curve=new T.CatmullRomCurve3(P,false,'centripetal'),i0=0;
    while(i0<n){var t=s.ss[i0],i1=i0;while(i1+1<n&&s.ss[i1+1]===t)i1++;
      var a=Math.max(0,i0-(i0>0?.5:0)),b=Math.min(n-1,i1+(i1<n-1?.5:0)),seg=Math.max(2,Math.round((b-a)*5)),pts=[];
      for(var j=0;j<=seg;j++)pts.push(curve.getPoint((a+(b-a)*j/seg)/(n-1)));
      var r=t==='H'?1.15:t==='E'?.75:.32,col=hue((done+(i0+i1)/2)/tot);
      var g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,t==='C'?6:10,false);
      var mt=new T.MeshStandardMaterial({color:col,roughness:.4,metalness:.05,transparent:true,opacity:1});CM.push(mt);var m=new T.Mesh(g,mt);grp.add(m);
      if(t!=='C'){[0,pts.length-1].forEach(function(e){var cap=new T.Mesh(new T.SphereGeometry(r,10,8),m.material);cap.position.copy(pts[e]);grp.add(cap);});}
      i0=i1+1;}
    done+=n;});}
function atoms(grp,a,o){var n=a.e.length,sg=new T.SphereGeometry(1,14,10),cg=new T.CylinderGeometry(1,1,1,8,1,true),mats={};
  function mat(e){var k=e+'|'+(o.tint||'');if(!mats[k])mats[k]=new T.MeshStandardMaterial({color:(e==='C'&&o.c)?o.c:(EL[e]||0xdddddd),roughness:.35,metalness:.05,emissive:o.em?(e==='C'&&o.c?o.c:(EL[e]||0xdddddd)):0,emissiveIntensity:o.em||0,transparent:!!o.op,opacity:o.op||1,depthWrite:!o.op});return mats[k];}
  var P=[];for(var i=0;i<n;i++){P.push(V(a.x[i*3],a.x[i*3+1],a.x[i*3+2]));var s=new T.Mesh(sg,mat(a.e[i]));s.scale.setScalar(o.r);s.position.copy(P[i]);grp.add(s);}
  if(o.br){var bm=new T.MeshStandardMaterial({color:o.bc||0xe8eef7,roughness:.4,emissive:o.em?0x334455:0,transparent:!!o.op,opacity:o.op||1});
    for(var j=0;j<a.b.length;j+=2){var p=P[a.b[j]],q=P[a.b[j+1]];if(!p||!q)continue;var c=new T.Mesh(cg,bm),d=p.distanceTo(q);c.scale.set(o.br,d,o.br);c.position.copy(p).add(q).multiplyScalar(.5);c.quaternion.setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize());grp.add(c);}}
  return P;}
function centroid(P){var c=V(0,0,0);P.forEach(function(p){c.add(p);});return c.multiplyScalar(1/Math.max(1,P.length));}
function mountProt(el,id,opt){opt=opt||{};var CM=[],fade=1,fadeT=1,glow=null;
  var st=stage(el,'<div class="v3-load">Loading protein structure…</div>',{dist:90,min:8,max:220,spin:.3,tick:function(t,dt){if(Math.abs(fade-fadeT)>.005){fade+=(fadeT-fade)*Math.min(1,dt*4);CM.forEach(function(m){m.opacity=fade;m.depthWrite=fade>.95;});}if(glow){var s=7+1.6*Math.sin(t*3);glow.scale.set(s,s,1);glow.material.opacity=.45+.2*Math.sin(t*3);}}});
  if(!st)return false;var my=cur;
  getJSON('prot/'+id+'.json').then(function(o){if(cur!==my)return;my.ov.querySelector('.v3-load').remove();my.data=o;
    var g=new T.Group();root.add(g);cartoon(g,o,CM);
    var all=[];o.ch.forEach(function(s){for(var i=0;i<s.ca.length;i+=3)all.push(V(s.ca[i],s.ca[i+1],s.ca[i+2]));});
    (o.cof||[]).forEach(function(c){atoms(g,c,{r:.3,br:.14,c:0xc8503c,bc:0xb06050});});
    if(o.pk)atoms(g,o.pk,o.ch.length?{r:.22,br:.11,c:0xb8c4d6,bc:0x9aa7ba}:{r:.85,c:0x8fa3c0,op:.55});
    if(!all.length&&o.pk)for(var i=0;i<o.pk.x.length;i+=3)all.push(V(o.pk.x[i],o.pk.x[i+1],o.pk.x[i+2]));
    var C=centroid(all),Rm=0;all.forEach(function(p){Rm=Math.max(Rm,p.distanceTo(C));});
    var whole=Math.max(30,Rm*4.3);st.focus(C,whole);st.dist=whole*1.4;st.c.copy(C);
    if(o.lig){var lg=new T.Group();g.add(lg);var LP=atoms(lg,o.lig,{r:.5,br:.2,c:0xff3d7a,em:.35,bc:0xffd6e4}),lc=centroid(LP);lg.traverse(function(x){x.renderOrder=10;});
      glow=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:0xff4f86,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));glow.position.copy(lc);g.add(glow);
      st.label(o.lig.n,lc.clone().add(V(0,3,0)),null,'v3-drug');
      my.site=function(){fadeT=.2;st.focus(lc,34);};my.timer=setTimeout(function(){if(cur===my)my.site();},2600);}
    my.whole=function(){fadeT=1;st.focus(C,whole);};
  }).catch(function(e){if(cur!==my)return;var l=my.ov.querySelector('.v3-load');if(l)l.textContent='Structure needs one online visit to download ('+e.message+').';});
  return true;}

/* ---------- product → structure map (RCSB PDB, CC0) ---------- */
var S=function(id,note){return [id,note];};
var PMAP={
 'd-calup':[S('1db1','Vitamin D3 is turned into calcitriol (shown) in the liver and kidney; calcitriol works through this receptor.')],
 'd-calup-forte':[S('1db1','Vitamin D3 is turned into calcitriol (shown) in the liver and kidney; calcitriol works through this receptor.')],
 'deep-d3-nano':[S('1db1','Vitamin D3 is turned into calcitriol (shown) in the liver and kidney; calcitriol works through this receptor.')],
 'cazodep-xt':[S('4hhb','Iron sits at the centre of each haem group (shown) that carries oxygen in haemoglobin.')],
 'cazodep-syp':[S('4hhb','Iron sits at the centre of each haem group (shown) that carries oxygen in haemoglobin.')],
 'celiclave-625':[S('1blc','Clavulanic acid is caught bound in the active site of this β-lactamase, the enzyme that would otherwise destroy amoxicillin.')],
 'acidlow-dsr':[S('5ylu','Rabeprazole blocks this proton pump. The drug is not included in this structure file.'),S('6cm4','Domperidone blocks D2 receptors. The drug is not included in this structure file.')],
 'impraliv-sp':[S('1pxx','Diclofenac shown inside the COX-2 active site.'),S('1eqg','A related NSAID (ibuprofen) shown in the COX-1 channel.')],
 'dhpl-ap':[S('1pxx','Shows diclofenac (a related NSAID) in the COX-2 active site.'),S('1eqg','A related NSAID (ibuprofen) shown in the COX-1 channel.')],
 'dhpl-sp':[S('1pxx','Shows diclofenac (a related NSAID) in the COX-2 active site.'),S('1eqg','A related NSAID (ibuprofen) shown in the COX-1 channel.')],
 'dhpl-np':[S('1pxx','Shows diclofenac (a related NSAID) in the COX-2 active site.'),S('1eqg','A related NSAID (ibuprofen) shown in the COX-1 channel.')],
 'dhpl-650':[S('1eqg','The cyclo-oxygenase enzyme, shown here with ibuprofen. This is not paracetamol.')],
 'dhpl-1000':[S('1eqg','The cyclo-oxygenase enzyme, shown here with ibuprofen. This is not paracetamol.')],
 'caremon-lc':[S('3rze','Levocetirizine blocks this H1 receptor. The drug is not included in this structure file.'),S('6rz5','Montelukast blocks this CysLT1 receptor. The drug is not included in this structure file.')],
 'caremon-cp':[S('3rze','Diphenhydramine blocks this H1 receptor. The drug is not included in this structure file.')],
 'gidstop':[S('3rze','Betahistine is a weak H1 agonist (it also acts on H3). The drug is not included in this structure file.')],
 'fondastop-c':[S('1m2z','Dexamethasone shown; clobetasol is another corticosteroid that works through this same receptor.')],
 'dobudeep-sr':[S('1a28','Progesterone shown in the pocket of its receptor.')],
 'dhpl-e2':[S('1ere','Estradiol valerate releases estradiol, which acts here. The drug is not included in this structure file.')],
 'dhpl-let':[S('3eqm','Shows the natural substrate androstenedione at the haem active site. Letrozole blocks this enzyme.')],
 'metvilda':[S('1x70','Sitagliptin shown; vildagliptin is another DPP-4 inhibitor that blocks the same enzyme.')],
 'vogdeep-r':[S('2qmj','Acarbose shown; voglibose is another intestinal α-glucosidase inhibitor.')],
 'toriflow-s':[S('2oax','Spironolactone shown in the mineralocorticoid receptor.')],
 'deepmet-xl':[S('4amj','Metoprolol blocks the β1 receptor. The drug is not included in this structure file.')],
 'rosedeep-gold':[S('1hwl','Rosuvastatin shown in the active site of HMG-CoA reductase.'),S('4ntj','Clopidogrel’s active metabolite blocks this P2Y12 receptor. The drug is not included in this structure file.'),S('1eqg','Aspirin blocks COX-1. Shown here with ibuprofen in the channel.')],
 'prosartan':[S('4zud','Telmisartan blocks this AT1 receptor. The drug is not included in this structure file.')],
 'prosartan-h':[S('4zud','Telmisartan blocks this AT1 receptor. The drug is not included in this structure file.')],
 'ticodeep-90':[S('4ntj','Ticagrelor blocks this P2Y12 receptor. The drug is not included in this structure file.')]
};
var TITLE={'1db1':'Vitamin D receptor','4hhb':'Haemoglobin','1blc':'TEM-1 β-lactamase','5ylu':'H⁺/K⁺-ATPase (proton pump)','6cm4':'Dopamine D2 receptor','1pxx':'COX-2','1eqg':'COX-1','3rze':'Histamine H1 receptor','6rz5':'CysLT1 receptor','1m2z':'Glucocorticoid receptor','1a28':'Progesterone receptor','1ere':'Oestrogen receptor-α','3eqm':'Aromatase (CYP19A1)','1x70':'DPP-4','2qmj':'α-Glucosidase','2oax':'Mineralocorticoid receptor','4amj':'β1-Adrenoceptor','1hwl':'HMG-CoA reductase','4ntj':'P2Y12 receptor','4zud':'AT1 receptor'};
window.VIEW3D={unmount:unmount,stop:stop,mountBody:mountBody,mountProt:mountProt,prot:function(pid){return PMAP[pid]||null;},title:function(id){return TITLE[id]||id.toUpperCase();},
  ctl:function(a){if(!cur)return;if(a==='site'&&cur.site)cur.site();else if(a==='organ'&&cur.focusOrg)cur.focusOrg();else if(cur.whole)cur.whole();},data:function(){return cur&&cur.data;},orgName:function(k){return NAME[k==='blood'?'vessel':k]||k;},orgKeys:orgKeys};
})();
