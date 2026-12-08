/* DetailDesk – 3D mode-of-action explainers (three.js r149, offline).
   One shared WebGL renderer; each product maps to a scene type + 4 step captions. */
(function(){
'use strict';
var T=window.THREE;
var C={drug:0xff5c8a,drug2:0x3fd9c6,bad:0xff4a3d,good:0x5fe08f,gold:0xffc94a,blue:0x4aa3ff,mem:0xe9c9a3,purple:0x8b7bff,white:0xf4f1ea,brown:0x6b4226,yellow:0xf2d24b};
function hex(c){return '#'+('000000'+c.toString(16)).slice(-6);}
function cl(x){return x<0?0:x>1?1:x;}
function ease(x){x=cl(x);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
function lerp(a,b,t){return a+(b-a)*t;}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function mat(c,o){o=o||{};return new T.MeshStandardMaterial({color:c,roughness:o.r==null?.45:o.r,metalness:.05,emissive:o.e||0x000000,emissiveIntensity:o.ei||1,transparent:!!o.op,opacity:o.op||1,side:o.ds?T.DoubleSide:T.FrontSide,depthWrite:o.op?false:true});}
var GEO={};function g(k,f){return GEO[k]||(GEO[k]=f());}
function sph(r,m,seg){return new T.Mesh(g('s'+r+'_'+(seg||16),function(){return new T.SphereGeometry(r,seg||16,Math.max(8,(seg||16)*.75|0));}),m);}
function caps(r,l,m){return new T.Mesh(g('c'+r+'_'+l,function(){return new T.CapsuleGeometry(r,l,6,12);}),m);}
function setE(m,c,i){m.emissive.setHex(c);m.emissiveIntensity=i;}
function membrane(w,d){var geo=g('mh',function(){return new T.SphereGeometry(.17,10,8);}),n=Math.round(w/.36)*Math.round(d/.36)*2,im=new T.InstancedMesh(geo,mat(C.mem,{r:.6}),n),k=0,o=new T.Object3D();
  for(var x=-w/2;x<w/2-.01;x+=.36)for(var z=-d/2;z<d/2-.01;z+=.36)for(var l=0;l<2;l++){if(k>=n)break;o.position.set(x+.18,l?-.55:0,z+.18);o.updateMatrix();im.setMatrixAt(k++,o.matrix);}
  im.count=k;var grp=new T.Group();grp.add(im);var tail=new T.Mesh(new T.BoxGeometry(w,.4,d),mat(0xd9b48a,{op:.55,r:.8}));tail.position.y=-.28;grp.add(tail);return grp;}
function tube(r,len,c,op){var m=new T.Mesh(new T.CylinderGeometry(r,r,len,40,1,true),mat(c,{op:op||.22,ds:true,r:.7}));m.rotation.z=Math.PI/2;return m;}

/* ---------------- scene types ---------------- */
var TYPES={};
// Receptors on a membrane: natural ligand activates, drug blocks (or drug activates when o.agonist)
TYPES.receptor=function(G,o){G.add(membrane(12,5));var R=[],xs=[-4,-2,0,2,4];
  xs.forEach(function(x,i){var gr=new T.Group(),cupM=mat(C.purple,{r:.35});var st=new T.Mesh(g('rs',function(){return new T.CylinderGeometry(.18,.22,1.1,12);}),cupM);st.position.y=.55;gr.add(st);
    var cup=new T.Mesh(g('rc',function(){return new T.TorusGeometry(.38,.13,10,20);}),cupM);cup.rotation.x=Math.PI/2;cup.position.y=1.15;gr.add(cup);gr.position.set(x,0,(i%2)*.8-.4);G.add(gr);
    var lig=sph(.26,mat(o.ligC||C.bad,{e:o.ligC||C.bad,ei:.25}));G.add(lig);var dr=caps(.2,.3,mat(C.drug,{e:C.drug,ei:.3}));G.add(dr);
    var ring=new T.Mesh(g('rr',function(){return new T.TorusGeometry(.6,.04,6,32);}),new T.MeshBasicMaterial({color:o.ligC||C.bad,transparent:true}));ring.rotation.x=Math.PI/2;ring.position.set(x,-.95,gr.position.z);G.add(ring);
    R.push({gr:gr,m:cupM,lig:lig,dr:dr,ring:ring,x:x,z:gr.position.z,o:i*.12});});
  return function(s,t,c){R.forEach(function(r,i){var top=1.25,act=0,dy=7,ly=7;
    if(s===0){ly=lerp(5.5,top,ease(t*1.7-r.o));act=ly<top+.05?1:0;}
    else if(s===1){ly=lerp(top,5.5,ease(t*2-r.o));dy=lerp(6.5,1.12,ease(t*1.6-r.o));act=o.agonist?0:cl(1-t*2);}
    else{dy=1.12;ly=1.95+Math.abs(Math.sin(c*1.8+i*1.3))*2.6;act=o.agonist?.8+.2*Math.sin(c*5):0;}
    if(o.agonist&&s===0){ly=7;act=0;}
    r.lig.position.set(r.x+Math.sin(c+i)*.06,ly,r.z);r.dr.position.set(r.x,dy,r.z);r.dr.visible=dy<6.4;r.lig.visible=ly<6.4;
    var col=o.agonist?C.good:(o.ligC||C.bad);setE(r.m,act?col:(s>=2?C.drug2:0),act?(.5+.4*Math.sin(c*7))*act:(s>=2?.18:0));
    var ph=(c*.9+i*.2)%1;r.ring.visible=act>.1;r.ring.scale.setScalar(.6+ph*2.4);r.ring.material.opacity=(1-ph)*act;});};};
TYPES.receptor.legend=function(o){return [[o.ligC||C.bad,o.lig],[C.purple,o.rec],[C.drug,o.drug]];};

// Channels / pumps / transporters through a membrane
TYPES.channel=function(G,o){G.add(membrane(12,5));var xs=[-3.3,-1.1,1.1,3.3],P=[],D=[],up=!!o.up,ent=up?-1.1:1.1;
  xs.forEach(function(x){var ch=new T.Mesh(g('ch',function(){return new T.CylinderGeometry(.42,.42,1.7,20,1,true);}),mat(C.purple,{ds:true,r:.35}));ch.position.set(x,-.27,0);G.add(ch);
    var dr=caps(.24,.35,mat(C.drug,{e:C.drug,ei:.3}));dr.rotation.z=Math.PI/2;G.add(dr);D.push(dr);});
  for(var i=0;i<44;i++){var m=sph(.11,mat(o.ionC||C.yellow,{e:o.ionC||C.yellow,ei:.35}),10);G.add(m);P.push({m:m,ch:i%4,off:rnd(i),sx:(rnd(i+9)-.5)*2.2,sz:(rnd(i+5)-.5)*2});}
  return function(s,t,c){var blocked=s>=2||(s===1&&t>.8);
    D.forEach(function(d,i){var y=s===0?7:s===1?lerp(6,ent+(up?-.3:.3),ease(t*1.5-i*.1)):ent+(up?-.3:.3);d.position.set(xs[i],y,0);d.visible=y<6.5;});
    P.forEach(function(p,i){var u=(c*.22+p.off)%1,y=lerp(3.2,-3.2,u);if(up)y=-y;var x=xs[p.ch],z=0,spread=cl((Math.abs(y)-1.05)/2);
      if(blocked){var lim=up?ent-.45:ent+.45;if(up?y>lim:y<lim){y=lim+(up?-1:1)*(.15+rnd(i)*1.4);spread=.35+rnd(i+3)*.6;y+=Math.sin(c*3+i)*.08;}}
      p.m.position.set(x+p.sx*spread+Math.sin(c*2+i)*.05,y,z+p.sz*spread);});};};
TYPES.channel.legend=function(o){return [[o.ionC||C.yellow,o.ion],[C.purple,o.rec],[C.drug,o.drug]];};

// Enzyme converting substrate→product. mode 'inhibit' (drug blocks) or 'assist' (drug/cofactor speeds it up)
TYPES.enzyme=function(G,o){var em=mat(C.purple,{r:.35}),E=sph(1.35,em,32);G.add(E);var pk=new T.Mesh(new T.TorusGeometry(.5,.14,10,24),mat(0x5b4ccf));pk.rotation.y=Math.PI/2;pk.position.x=-1.25;G.add(pk);
  var dr=caps(.26,.4,mat(C.drug,{e:C.drug,ei:.35}));dr.rotation.z=Math.PI/2;G.add(dr);var cof=[];for(var k=0;k<6;k++){var cm=sph(.18,mat(C.drug,{e:C.drug,ei:.4}));G.add(cm);cof.push(cm);}
  var P=[];for(var i=0;i<14;i++){var a=new T.Mesh(g('sb',function(){return new T.BoxGeometry(.32,.32,.32);}),mat(o.subC||C.blue,{e:o.subC||C.blue,ei:.2}));var b=new T.Mesh(g('pr',function(){return new T.OctahedronGeometry(.24);}),mat(o.proC||C.bad,{e:o.proC||C.bad,ei:.3}));G.add(a);G.add(b);P.push({a:a,b:b,off:i/14,y:(rnd(i)-.5)*2.2,z:(rnd(i+7)-.5)*2.2});}
  var assist=o.mode==='assist';
  return function(s,t,c){E.rotation.y=c*.15;var inside=assist?s>=1:s>=1;
    if(!assist){var dx=s===0?-7:s===1?lerp(-6,-1.45,ease(t*1.4)):-1.45;dr.position.set(dx,s===1?lerp(2.5,0,ease(t*1.4)):0,0);dr.visible=s>=1;cof.forEach(function(m){m.visible=false;});}
    else{dr.visible=false;cof.forEach(function(m,i){var a=i/6*Math.PI*2+c*.2,r=s===0?6:s===1?lerp(6,1.45,ease(t*1.5-i*.05)):1.45;m.visible=s>=1;m.position.set(Math.cos(a)*r,Math.sin(a)*r*.8,Math.sin(a*1.7)*.6);});}
    var blocked=!assist&&(s>=2||(s===1&&t>.75)),rate=assist?(s===0?.035:s===1?.08:.2):.17;
    setE(em,assist&&s>=1?C.good:(blocked?C.drug:0),assist&&s>=1?.25+.15*Math.sin(c*4):(blocked?.12:0));
    P.forEach(function(p,i){var u=(c*rate+p.off)%1;
      if(blocked){p.b.visible=false;p.a.visible=true;var bx=-2.05-Math.abs(Math.sin(c*1.3+i*1.7))*4.6;p.a.position.set(bx,p.y*cl((-bx-1.5)/3),p.z*cl((-bx-1.5)/3));p.a.rotation.set(c+i,c*.7,0);return;}
      if(u<.45){var x=lerp(-7.5,-1.5,u/.45);p.a.visible=true;p.b.visible=false;p.a.position.set(x,p.y*cl((-x-1.5)/3),p.z*cl((-x-1.5)/3));p.a.rotation.set(c+i,c*.7,0);}
      else if(u<.55){p.a.visible=p.b.visible=false;}
      else{var x2=lerp(1.5,7.5,(u-.55)/.45);p.b.visible=true;p.a.visible=false;p.b.position.set(x2,p.y*cl((x2-1.5)/3),p.z*cl((x2-1.5)/3));p.b.rotation.set(c*1.3+i,c,0);}});};};
TYPES.enzyme.legend=function(o){return [[o.subC||C.blue,o.sub],[C.purple,o.enz],[o.proC||C.bad,o.pro],[C.drug,o.drug]];};

// Bacteria (and fungi) killed by drug
TYPES.bacteria=function(G,o){var fl=new T.Mesh(new T.CircleGeometry(6.5,48),mat(o.floor||0x2a1f33,{r:.9}));fl.rotation.x=-Math.PI/2;fl.position.y=-.75;G.add(fl);
  var B=[],D=[],N=o.fungus?9:7;
  for(var i=0;i<N;i++){var fun=o.fungus&&i>=6,bm=mat(fun?0xe8d27a:0x7bd36b,{r:.5}),m=fun?sph(.55,bm):caps(.4,1.2,bm);var a=i/N*Math.PI*2+.3,r=i%2?3.6:2;m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.rotation.set(0,a,Math.PI/2);G.add(m);
    var deb=[];for(var k=0;k<7;k++){var d=sph(.1,mat(fun?0xe8d27a:0x7bd36b),8);G.add(d);deb.push(d);}
    var at=[];for(var q=0;q<4;q++){var dm=sph(.13,mat(q%2&&o.two?C.drug2:C.drug,{e:q%2&&o.two?C.drug2:C.drug,ei:.4}),8);G.add(dm);at.push(dm);}
    B.push({m:m,bm:bm,deb:deb,at:at,p:m.position.clone(),a:a});}
  return function(s,t,c){if(o.inflame)setE(fl.material,s<3?0x7a1020:0x0b3b36,s<3?.6:.4);
    B.forEach(function(b,i){var vis=s===0?i<3+Math.floor(t*N+1):true;var w=1+Math.sin(c*3+i)*.05;b.m.visible=vis&&!(s===2&&t>.5)&&s!==3;
      if(s===0){var sc=i>=3?cl((t*N+1-(i-2))*1.5):1;b.m.scale.set(w*sc,sc,sc);setE(b.bm,0,0);}
      if(s===1)b.m.scale.set(w,1,1);
      if(s===2){var sw=1+ease(t*2)*.35;b.m.scale.set(sw,sw,sw);setE(b.bm,0x551100,ease(t*2)*.5);}
      b.at.forEach(function(d,k){var ang=k/4*Math.PI*2+i,tgt=new T.Vector3(b.p.x+Math.cos(ang)*.55,.5+Math.sin(ang)*.3,b.p.z+Math.sin(ang)*.55);
        if(s===1){var e=ease(t*1.4-k*.08);d.visible=true;d.position.set(lerp(b.p.x*2.2,tgt.x,e),lerp(5,tgt.y,e),lerp(b.p.z*2.2,tgt.z,e));}
        else if(s===2){d.visible=t<.5;d.position.copy(tgt);}else if(s===3){d.visible=true;d.position.set(tgt.x+Math.sin(c+k)*.4,1.2+Math.sin(c*1.3+k+i)*.5,tgt.z);}else d.visible=false;});
      b.deb.forEach(function(d,k){var on=s===2&&t>.5;d.visible=on;if(on){var e=(t-.5)*2,a=k/7*Math.PI*2;d.position.set(b.p.x+Math.cos(a)*e*1.8,e*1.2*rnd(k+i),b.p.z+Math.sin(a)*e*1.8);d.scale.setScalar(1-e*.8);}});});};};
TYPES.bacteria.legend=function(o){var l=[[0x7bd36b,'Bacteria']];if(o.fungus)l.push([0xe8d27a,'Fungi']);l.push([C.drug,o.drug]);if(o.two)l.push([C.drug2,o.drug2]);return l;};

// Free radicals attack a cell, antioxidants neutralise them
TYPES.radicals=function(G,o){var cm=mat(0x6ad3ff,{op:.42,r:.2}),cell=sph(2,cm,40);G.add(cell);G.add(sph(.8,mat(0x3a7bd5,{r:.3}),24));
  var R=[],spots=[];for(var i=0;i<14;i++){var r=new T.Mesh(g('ico',function(){return new T.IcosahedronGeometry(.2,0);}),mat(C.bad,{e:C.bad,ei:.6}));var a=sph(.21,mat(C.gold,{e:C.gold,ei:.35}),12);G.add(r);G.add(a);R.push({r:r,a:a});
    var sp=sph(.16,mat(0x3a2a35),8);var th=rnd(i)*Math.PI*2,ph=Math.acos(2*rnd(i+3)-1);sp.position.set(2*Math.sin(ph)*Math.cos(th),2*Math.cos(ph),2*Math.sin(ph)*Math.sin(th));G.add(sp);spots.push(sp);}
  function rp(i,c){var a=c*(.5+i*.04)+i*.9,r=3.1+1.1*Math.sin(c*1.6+i*2.1);return new T.Vector3(Math.cos(a)*r,Math.sin(c*.8+i)*1.6,Math.sin(a)*r);}
  return function(s,t,c){var dmg=s===0?t:s===1?1:s===2?1-t:0;spots.forEach(function(p,i){p.visible=i<dmg*14;});
    cm.color.setHex(s>=3?0x7fe6ff:(s===2?0x6ad3ff:0x8f8aa8));setE(cm,s>=3?0x0c6a7a:0,s>=3?.35+.15*Math.sin(c*2):0);
    R.forEach(function(q,i){var p=rp(i,c);
      if(s<=1){q.r.visible=true;q.r.position.copy(p);q.r.rotation.set(c*2+i,c,0);}
      if(s===0)q.a.visible=false;
      if(s===1){q.a.visible=true;var st=new T.Vector3(Math.cos(i)*8,Math.sin(i*2)*3,Math.sin(i)*8);q.a.position.lerpVectors(st,p,ease(t*1.3-i*.02));}
      if(s===2){var out=p.clone().multiplyScalar(1+ease(t)*.8);q.r.position.copy(out);q.a.position.copy(out).add(new T.Vector3(.2,.1,0));var k=1-ease(t*1.2);q.r.scale.setScalar(Math.max(.01,k));q.a.scale.setScalar(Math.max(.01,k));q.r.visible=q.a.visible=k>.02;}
      if(s===3){q.r.visible=false;q.a.visible=true;q.a.scale.setScalar(.8);var a=c*.4+i/14*Math.PI*2;q.a.position.set(Math.cos(a)*2.8,Math.sin(a*2)*.6,Math.sin(a)*2.8);}
      if(s<2){q.r.scale.setScalar(1);q.a.scale.setScalar(1);}});};};
TYPES.radicals.legend=function(o){return [[C.bad,'Free radicals'],[0x6ad3ff,o.cell||'Body cell'],[C.gold,o.drug]];};

// Nerve: myelin repair (o.repair) and calming overactive endings (o.calm)
TYPES.nerve=function(G,o){var ax=new T.Mesh(new T.CylinderGeometry(.3,.3,12.6,20),mat(0xf2c6a0,{r:.5}));ax.rotation.z=Math.PI/2;G.add(ax);
  var body=sph(1.1,mat(0xf0b48c,{r:.5}),28);body.position.x=-7;G.add(body);for(var d=0;d<5;d++){var dn=new T.Mesh(new T.CylinderGeometry(.08,.16,1.6,8),mat(0xf0b48c));var a=d/5*Math.PI*2;dn.position.set(-7-Math.cos(a)*1.2*.6,Math.sin(a)*1.3,Math.cos(a+1)*.6);dn.rotation.z=a+Math.PI/2;G.add(dn);}
  var term=sph(.6,mat(0xf0b48c),20);term.position.x=6.6;G.add(term);
  var dmg=[1,3,4,6],S=[];for(var i=0;i<8;i++){var mm=mat(C.white,{r:.6}),m=caps(.55,.75,mm);m.rotation.z=Math.PI/2;m.position.x=-5.1+i*1.45;G.add(m);S.push({m:m,mm:mm,d:dmg.indexOf(i)>=0});}
  var pulse=sph(.38,new T.MeshBasicMaterial({color:C.gold}),16);G.add(pulse);
  var sp=[];for(var k=0;k<14;k++){var q=sph(.1,new T.MeshBasicMaterial({color:C.bad}),8);G.add(q);sp.push(q);}
  var P1=[],P2=[];for(var j=0;j<8;j++){var a1=sph(.16,mat(C.drug,{e:C.drug,ei:.4}),10);G.add(a1);P1.push(a1);var a2=sph(.15,mat(C.blue,{e:C.blue,ei:.4}),10);G.add(a2);P2.push(a2);}
  return function(s,t,c){var heal=s<2?0:s===2?ease(t*1.3):1;
    S.forEach(function(q){var k=q.d?lerp(.35,1,heal):1;q.m.scale.set(k,k,k);q.mm.color.setHex(q.d&&heal<.6?0x9a8f86:C.white);});
    var spd=s>=2?.55:.22,u=(c*spd)%1;pulse.position.x=lerp(-6.4,6.4,s<2?Math.pow(u,1.6):u);pulse.visible=s>=2||Math.sin(c*20)>-.4;
    var calmK=o.calm?(s===0?1:s===1?1-ease(t)*.85:.15):(s<2?1:.2);
    sp.forEach(function(q,k){var ph=(c*1.4+k/14)%1,a=k*2.4;q.visible=rnd(k)<calmK;q.position.set(6.6+Math.cos(a)*(.7+ph*1.8),Math.sin(a)*(.7+ph*1.8),Math.sin(a*1.3)*.6);q.scale.setScalar(1-ph);});
    P1.forEach(function(m,j){var a=j/8*Math.PI*2+c*.3,tg=new T.Vector3(6.6+Math.cos(a)*.75,Math.sin(a)*.75,Math.sin(a*2)*.3);m.visible=!!o.calm&&s>=1;if(s===1)m.position.lerpVectors(new T.Vector3(3,4,2),tg,ease(t*1.5-j*.05));else m.position.copy(tg);});
    P2.forEach(function(m,j){var seg=S[dmg[j%4]].m.position,tg=new T.Vector3(seg.x+(j<4?-.3:.3),.62,0);m.visible=!!o.repair&&s>=2;if(s===2)m.position.lerpVectors(new T.Vector3(seg.x,4.5,1),tg,ease(t*1.5-j*.06));else m.position.copy(tg);});};};
TYPES.nerve.legend=function(o){var l=[[C.white,'Myelin sheath'],[C.gold,'Nerve signal'],[C.bad,'Pain signals']];if(o.calm)l.push([C.drug,o.drug]);if(o.repair)l.push([C.blue,o.drug2]);return l;};

// Bone matrix strengthening
TYPES.bone=function(G,o){var nodes=[];for(var x=0;x<5;x++)for(var y=0;y<3;y++)for(var z=0;z<3;z++)nodes.push(new T.Vector3(-3.2+x*1.6+(rnd(x*9+y*3+z)-.5)*.9,-.6+y*1.3+(rnd(x+y*7+z*3)-.5)*.7,-1.6+z*1.6+(rnd(x*5+z+y)-.5)*.8));
  var bm=mat(0xd8cfc0,{r:.6}),E=[];nodes.forEach(function(a,i){nodes.forEach(function(b,j){if(j<=i||a.distanceTo(b)>2.05)return;var len=a.distanceTo(b),m=new T.Mesh(g('bs',function(){return new T.CylinderGeometry(1,1,1,8);}),bm);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());G.add(m);E.push({m:m,len:len,weak:rnd(i*31+j)<.45});});});
  nodes.forEach(function(n){var k=sph(.17,bm,10);k.position.copy(n);G.add(k);});
  var gate=new T.Mesh(new T.BoxGeometry(9,.08,5),mat(0xf2a7a0,{op:.35}));gate.position.y=-2.4;G.add(gate);
  var P=[];for(var i=0;i<34;i++){var vd=i<9,m=sph(vd?.15:.12,mat(vd?C.gold:C.white,{e:vd?C.gold:0xffffff,ei:vd?.5:.25}),10);G.add(m);P.push({m:m,vd:vd,n:nodes[i%nodes.length],x:(rnd(i)-.5)*8,z:(rnd(i+4)-.5)*4});}
  return function(s,t,c){var den=s<2?0:s===2?ease(t):1;E.forEach(function(e){var r=e.weak?lerp(.025,.12,den):lerp(.07,.13,den);e.m.scale.set(r,e.len,r);});bm.color.setHex(den>.5?0xf1e7d3:0xcfc4b4);setE(gate.material,s===1?0xffb38a:0,s===1?.4:0);
    P.forEach(function(p,i){if(s===0){p.m.visible=false;return;}p.m.visible=!(p.vd&&s>=2);
      if(s===1){var y=p.vd?lerp(-5,-2.4,ease(t*1.5)):lerp(-5,-1.6,ease(t*1.3-.25));p.m.position.set(p.x,y+Math.sin(c*2+i)*.05,p.z);}
      else{var e=s===2?ease(t*1.4-(i%10)*.03):1;p.m.position.set(lerp(p.x,p.n.x,e),lerp(-1.6,p.n.y,e),lerp(p.z,p.n.z,e));}});};};
TYPES.bone.legend=function(o){return [[0xd8cfc0,'Bone matrix'],[C.gold,o.d3||'Vitamin D3'],[C.white,o.drug||'Calcium']];};

// Blood vessel: 'iron' (RBC loading), 'platelet' (anti-aggregation), 'widen' (vasodilation)
TYPES.vessel=function(G,o){var V=tube(1.7,15,0xc0475a,.2),mode=o.mode;G.add(V);var wall=tube(1.75,15,0x7a1f30,.12);G.add(wall);
  var F=[],plaque=null,X=[];var n=mode==='iron'?18:mode==='platelet'?22:26;
  for(var i=0;i<n;i++){var m;if(mode==='platelet'){m=new T.Mesh(g('pl',function(){return new T.CylinderGeometry(.2,.2,.07,14);}),mat(0xc9b6ff,{e:0x8a6cff,ei:.15}));}else{m=sph(.38,mat(0xf3b0b8,{r:.45}),18);m.scale.set(1,.42,1);}
    G.add(m);F.push({m:m,off:rnd(i),y:(rnd(i+2)-.5)*2.1,z:(rnd(i+6)-.5)*2.1,stuck:mode==='platelet'&&i<11});}
  if(mode==='platelet'){plaque=sph(1,mat(0xe9c46a,{r:.7}),24);plaque.scale.set(1.9,.75,1.2);plaque.position.set(0,-1.55,0);G.add(plaque);}
  for(var k=0;k<16;k++){var d=sph(.12,mat(mode==='iron'?0xc0601a:(k%2&&o.two?C.drug2:C.drug),{e:mode==='iron'?0x803000:(k%2&&o.two?C.drug2:C.drug),ei:.4}),8);G.add(d);X.push(d);}
  return function(s,t,c){var R=1;if(mode==='widen'){R=s<2?.62+Math.sin(c*3)*.03:s===2?lerp(.62,1,ease(t)):1;V.scale.set(1,R,R);wall.scale.set(1,R,R);}
    var spd=mode==='widen'?(s<2?.04:.11):.08;
    F.forEach(function(f,i){var u=(c*spd+f.off)%1,x=lerp(-7.3,7.3,u),y=f.y*R*.75,z=f.z*R*.75;
      if(mode==='iron'){f.m.visible=s>=2||i<12;var load=s<2?0:s===2?ease(t*1.4-i*.02):1;f.m.material.color.setRGB(lerp(.95,.82,load),lerp(.69,.12,load),lerp(.72,.18,load));}
      if(mode==='platelet'&&f.stuck){var free=s<2?0:s===2?ease(t*1.3-i*.04):1,cx=Math.cos(i*1.9)*1.3,cy=-.85+rnd(i)*.55,cz=Math.sin(i*1.9)*.7;
        if(free<1){x=lerp(cx,x,free);y=lerp(cy,y,free);z=lerp(cz,z,free);}}
      f.m.position.set(x,y,z);f.m.rotation.set(c+i,c*.5+i,0);});
    if(plaque){var sh=o.two&&s>=2?lerp(1,.75,s===2?ease(t):1):1;plaque.scale.set(1.9*sh,.75*sh,1.2*sh);}
    X.forEach(function(d,k){if(s===0){d.visible=false;return;}d.visible=true;
      if(mode==='iron'){var tg=F[k%12].m.position;if(s===1){d.position.set(lerp(-7+k*.9,-6+k*.9,t),lerp(1.65,.4*Math.sin(k),ease(t)),Math.cos(k)*.5);}else{d.visible=s===2&&t<.6;d.position.lerp(tg,.15);}}
      else{var tgt=F[k%F.length].m.position;if(s===1){var u=(c*.1+k/16)%1;d.position.set(lerp(-7.3,7.3,u),Math.sin(k*2)*.8,Math.cos(k*3)*.8);}else{d.position.set(tgt.x+.22,tgt.y+.12,tgt.z);}}});};};
TYPES.vessel.legend=function(o){if(o.mode==='iron')return [[0xf3b0b8,'Pale red cells'],[0xd01f2e,'Haemoglobin-rich red cells'],[0xc0601a,o.drug]];
  if(o.mode==='platelet'){var l=[[0xc9b6ff,'Platelets'],[0xe9c46a,'Plaque'],[C.drug,o.drug]];if(o.two)l.push([C.drug2,o.drug2]);return l;}return [[0xc0475a,'Blood vessel'],[0xf3b0b8,'Blood flow'],[C.drug,o.drug]];};

// Hollow organ / passage: mucus, probiotic, laxative, coat, crystal, wax
TYPES.tube=function(G,o){var mode=o.mode,col={mucus:0xf1a0a8,probiotic:0xe58f9a,laxative:0xd98a8a,coat:0xe58f9a,crystal:0xe9d27a,wax:0xe6b48a}[mode]||0xe58f9a;
  var W=tube(1.8,15,col,.24);G.add(W);var W2=tube(1.85,15,0x7a3a40,.1);G.add(W2);var A=[],B=[],X=[],ulcer=null,coat=null;
  function wallPos(i,n,x0,x1){var x=lerp(x0,x1,(i+.5)/n),a=(i*2.399)%(Math.PI*2);return new T.Vector3(x,Math.cos(a)*1.45,Math.sin(a)*1.45);}
  if(mode==='mucus'){for(var i=0;i<10;i++){var m=sph(.55,mat(0xc7d36b,{op:.85,r:.25,e:0x6a7a10,ei:.15}),16);m.position.copy(wallPos(i,10,-6,6));m.scale.set(1.5,.8,.9);G.add(m);A.push(m);}}
  if(mode==='probiotic'){for(var i=0;i<12;i++){var m=sph(.28,mat(C.bad,{e:C.bad,ei:.25}),12);m.position.copy(wallPos(i,12,-6.5,6.5));G.add(m);A.push(m);}for(var j=0;j<14;j++){var gm=caps(.16,.42,mat(C.good,{e:C.good,ei:.25}));G.add(gm);B.push({m:gm,tg:wallPos(j,14,-6.5,6.5).multiplyScalar(.98)});}}
  if(mode==='laxative'){for(var i=0;i<4;i++){var m=sph(.85,mat(C.brown,{r:.9}),20);m.scale.set(1.3,1,1);G.add(m);A.push({m:m,off:i/4});}}
  if(mode==='coat'){ulcer=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0xd81b3a,side:T.DoubleSide}));ulcer.rotation.x=-Math.PI/2;ulcer.position.set(0,-1.6,0);ulcer.scale.set(1.6,1,.9);G.add(ulcer);
    coat=sph(1,mat(0xe8fff6,{op:.55,r:.15,e:0x50e0b0,ei:.25}),28);coat.position.set(0,-1.62,0);G.add(coat);}
  if(mode==='crystal'){for(var i=0;i<9;i++){var m=new T.Mesh(g('cr',function(){return new T.OctahedronGeometry(.38);}),mat(0xfff3c4,{r:.2,e:0x806a20,ei:.15}));m.position.copy(wallPos(i,9,-6,6));G.add(m);A.push(m);}}
  if(mode==='wax'){for(var i=0;i<12;i++){var m=sph(.55,mat(0xb5762f,{r:.8}),14);var p=new T.Vector3(1+(rnd(i)-.5)*1.2,(rnd(i+3)-.5)*1.9,(rnd(i+6)-.5)*1.9);m.position.copy(p);G.add(m);A.push({m:m,p:p});}}
  for(var k=0;k<36;k++){var c0=mode==='crystal'&&k<18?C.bad:(mode==='laxative'?C.blue:(mode==='wax'?0xf2b33d:(mode==='coat'?C.yellow:0xffffff))),d=sph(k<18&&mode!=='mucus'&&mode!=='probiotic'?.12:.1,mat(c0,{e:c0,ei:.3}),8);G.add(d);X.push({m:d,off:rnd(k),y:(rnd(k+1)-.5)*2.2,z:(rnd(k+2)-.5)*2.2});}
  var D=[];for(var q=0;q<12;q++){var dm=sph(.15,mat(C.drug,{e:C.drug,ei:.4}),10);G.add(dm);D.push(dm);}
  return function(s,t,c){var R=1;if(mode==='mucus'&&o.widen){R=s<2?.72:s===2?lerp(.72,1,ease(t)):1;W.scale.set(1,R,R);W2.scale.set(1,R,R);}
    D.forEach(function(d,q){var vis=mode==='coat'?s===1:s===1||(s===2&&t<.4);d.visible=vis;var u=(c*.12+q/12)%1;d.position.set(lerp(-7.3,7.3,u),Math.sin(q*1.7)*.9*R,Math.cos(q*2.3)*.9*R);});
    if(mode==='mucus')A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.2-i*.03):0;m.visible=k>.02;m.scale.set(1.5*Math.max(k,.01),.8*Math.max(k,.01),.9*Math.max(k,.01));});
    if(mode==='probiotic'){A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.3-i*.03):0;m.visible=k>.02;m.scale.setScalar(Math.max(.01,k));m.position.x+=Math.sin(c*2+i)*.003;});
      B.forEach(function(b,j){if(s===0){b.m.visible=false;return;}b.m.visible=true;var u=(c*.1+j/14)%1,free=new T.Vector3(lerp(-7.3,7.3,u),Math.sin(j)*.8,Math.cos(j)*.8);var e=s===1?0:s===2?ease(t*1.3-j*.03):1;b.m.position.lerpVectors(free,b.tg,e);b.m.rotation.set(c+j,j,0);});}
    if(mode==='laxative')A.forEach(function(a,i){var soft=s<2?0:s===2?ease(t):1,spd=lerp(.012,.07,soft),u=(c*spd+a.off)%1;a.m.position.set(lerp(-7,7,u),-.35+Math.sin(i)*.3,Math.cos(i*2)*.3);var k=lerp(1,1.22,soft);a.m.scale.set(1.3*k,k,k);a.m.material.color.setRGB(lerp(.42,.66,soft),lerp(.26,.45,soft),lerp(.15,.26,soft));});
    if(mode==='coat'){var k=s===0?0:s===1?ease(t):1;coat.visible=k>.02;coat.scale.set(1.75*k+.01,.32*k+.01,1.05*k+.01);ulcer.material.color.setHex(s>=3?0xb65060:0xd81b3a);}
    if(mode==='crystal')A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.3-i*.04)*.85:.15;m.scale.setScalar(k);m.rotation.set(c*.3+i,c*.2,0);});
    if(mode==='wax')A.forEach(function(a,i){var e=s<2?0:s===2?ease(t*1.2-i*.03):1;a.m.position.set(a.p.x+e*(3+rnd(i)*4),a.p.y*(1-e*.3),a.p.z*(1-e*.3));a.m.scale.setScalar(Math.max(.01,1-e*.7));a.m.visible=a.m.position.x<7.4;});
    X.forEach(function(x,k){var u=(c*.15+x.off)%1,px=lerp(-7.3,7.3,u),py=x.y*R*.75,pz=x.z*R*.75,vis=true;
      if(mode==='mucus'){vis=true;if(s<2){px=lerp(-7.3,-1,u);}x.m.material.color.setHex(0xffffff);}
      else if(mode==='probiotic')vis=false;
      else if(mode==='laxative'){vis=s>=1;if(s===1){var a=k*2.4;px=lerp(-6,6,x.off);var e=ease(t*1.3-x.off*.3);py=Math.cos(a)*lerp(1.75,.6,e);pz=Math.sin(a)*lerp(1.75,.6,e);}}
      else if(mode==='coat'){vis=k<20;var h=Math.abs(Math.sin(c*1.6+k));px=(rnd(k)-.5)*3;pz=(rnd(k+5)-.5)*1.6;py=s>=2?-1.05+h*1.6:-1.55+h*1.9;}
      else if(mode==='crystal'){vis=k<18?(s<2||(s===2&&t<rnd(k))):s>=1;if(k>=18)x.m.material.color.setHex(C.drug2);}
      else if(mode==='wax'){vis=s===1||s===2;px=lerp(-7.3,1,u);}
      x.m.visible=vis;x.m.position.set(px,py,pz);});};};
TYPES.tube.legend=function(o){var m={mucus:[[0xc7d36b,'Thick mucus'],[0xffffff,'Air flow'],[C.drug,o.drug]],probiotic:[[C.bad,'Harmful microbes'],[C.good,'Good bacteria'],[C.drug,o.drug]],laxative:[[C.brown,'Hard stool'],[C.blue,'Water'],[C.drug,o.drug]],
  coat:[[0xd81b3a,'Ulcer'],[C.yellow,'Acid'],[0xe8fff6,'Protective layer'],[C.drug,o.drug]],crystal:[[0xfff3c4,'Crystals'],[C.bad,'Acid (H+)'],[C.drug2,'Alkaline citrate'],[C.drug,o.drug]],wax:[[0xb5762f,'Ear wax'],[0xf2b33d,'Drops'],[C.drug,o.drug]]};return m[o.mode];};

// Tissue of cells: 'liver', 'bile', 'insulin', 'lining'
TYPES.cells=function(G,o){var mode=o.mode,H=[],base={liver:0x9a6a5a,bile:0x9a6a5a,insulin:0xd9a6b5,lining:0xf2b8c0}[mode],ok={liver:0xe58d62,bile:0xe58d62,insulin:0xf0b9c8,lining:0xe0607a}[mode];
  for(var r=0;r<6;r++)for(var q=0;q<10;q++){var m=new T.Mesh(g('hx',function(){return new T.CylinderGeometry(.56,.56,.5,6);}),mat(base,{r:.6}));m.position.set(-4.7+q*1.0+(r%2)*.5,0,-2.6+r*.87);G.add(m);H.push(m);}
  var P=[],D=[],ch=[];for(var i=0;i<30;i++){var c0=mode==='insulin'?(i<18?C.blue:C.gold):(mode==='lining'?C.gold:(mode==='bile'?0x6a8a2a:0x9b5de5)),m2=sph(.13,mat(c0,{e:c0,ei:.35}),8);G.add(m2);P.push({m:m2,off:rnd(i),x:(rnd(i+1)-.5)*9,z:(rnd(i+2)-.5)*5});}
  for(var k=0;k<12;k++){var d=sph(.17,mat(C.drug,{e:C.drug,ei:.4}),10);G.add(d);D.push({m:d,tg:H[(k*7)%H.length]});}
  var emb=null;if(mode==='lining'&&o.embryo){emb=sph(.4,mat(0xfff0e0,{e:0xffc080,ei:.3}),20);G.add(emb);}
  return function(s,t,c){var heal=s<2?0:s===2?ease(t):1;
    H.forEach(function(m,i){var cc=new T.Color(base).lerp(new T.Color(ok),heal);m.material.color.copy(cc);
      if(mode==='lining'){var h=lerp(.25,2.4,heal)+(s===0?Math.sin(c*3+i)*.05:0);m.scale.y=h;m.position.y=h*.25;}
      if(mode==='insulin'){setE(m.material,s===1||s===2?C.drug:0,s===1?ease(t)*.25:(s===2?.25*(1-t):0));}});
    D.forEach(function(d,k){d.m.visible=s===1||(s===2&&t<.5);var tg=d.tg.position;d.m.position.set(tg.x,lerp(4,(mode==='lining'?d.tg.scale.y*.5:.25)+.15,s===1?ease(t*1.4-k*.04):1),tg.z);});
    P.forEach(function(p,i){var m=p.m,u=(c*.12+p.off)%1;
      if(mode==='liver'){m.visible=s<2||(s===2&&rnd(i)>t);m.position.set(p.x+Math.sin(c+i)*.3,.6+Math.abs(Math.sin(c*1.2+i))*1.5,p.z);}
      else if(mode==='bile'){var row=(i%5)*.87*1.2-2.2;m.visible=true;var spd=s<2?.02:.12;m.position.set(lerp(-5,5,(c*spd+p.off)%1),.5,row);m.material.color.setHex(s<2?0x6a8a2a:C.gold);setE(m.material,s<2?0x223300:C.gold,s<2?.1:.4);}
      else if(mode==='insulin'){if(i<18){var gone=s<2?0:s===2?ease(t*1.3-rnd(i)*.4):1;m.visible=gone<.98;m.position.set(p.x,lerp(1.2+Math.abs(Math.sin(c+i))*1.6,.1,gone),p.z);}
        else{m.visible=s>=2;var e=s===2?ease(t*1.2-(i-18)*.03):1;m.position.set(p.x*.6,lerp(.3,2.4,e)+Math.sin(c*2+i)*.1,p.z*.6);}}
      else if(mode==='lining'){m.visible=s===1||s===2;m.position.set(p.x,lerp(3.5,.6,s===1?ease(t*1.3-p.off*.3):1),p.z);}});
    if(emb){emb.visible=s===3;emb.position.set(0,lerp(3,1.0,ease(t*1.5)),0);}};};
TYPES.cells.legend=function(o){var m={liver:[[0x9a6a5a,'Stressed liver cells'],[0xe58d62,'Healthy liver cells'],[0x9b5de5,'Toxins'],[C.drug,o.drug]],bile:[[0x6a8a2a,'Sluggish bile'],[C.gold,'Free-flowing bile'],[C.drug,o.drug]],
  insulin:[[C.blue,'Glucose'],[C.gold,'Insulin'],[0xd9a6b5,'Pancreatic β-cells'],[C.drug,o.drug]],lining:[[0xf2b8c0,'Thin lining'],[0xe0607a,'Mature lining'],[C.gold,'Hormone'],[C.drug,o.drug]]};return m[o.mode];};

// Kidney tubule: 'sglt2' or 'diuretic' — reabsorption blocked, solutes leave in urine
TYPES.kidney=function(G,o){var N=tube(1.1,14,0xe9d27a,.22);N.position.y=-.9;G.add(N);var V=tube(.8,14,0xc0475a,.22);V.position.y=1.6;G.add(V);
  var xs=[-4,-1.3,1.3,4],TR=[],D=[];xs.forEach(function(x){var tr=new T.Mesh(g('tr',function(){return new T.TorusGeometry(.32,.1,8,18);}),mat(C.purple));tr.position.set(x,.25,0);G.add(tr);TR.push(tr);var d=caps(.2,.3,mat(C.drug,{e:C.drug,ei:.35}));G.add(d);D.push(d);});
  var drop=sph(.9,mat(0xf5e27a,{op:.45}),20);drop.position.set(7.6,-.9,0);drop.scale.set(.6,1,1);G.add(drop);
  var P=[];for(var i=0;i<32;i++){var c0=o.mode==='sglt2'?C.blue:(i%2?C.yellow:0x9fe8ff),m=sph(.13,mat(c0,{e:c0,ei:.35}),8);G.add(m);P.push({m:m,off:rnd(i),tr:i%4,z:(rnd(i+3)-.5)*1.2,y:(rnd(i+5)-.5)*1.2});}
  return function(s,t,c){var blocked=s>=2||(s===1&&t>.8);
    D.forEach(function(d,i){d.visible=s>=1;d.position.set(xs[i],s===1?lerp(3.5,.62,ease(t*1.4-i*.08)):.62,0);d.rotation.z=Math.PI/2;});
    var outN=0;P.forEach(function(p,i){var u=(c*.1+p.off)%1,x=lerp(-7,7,u),tx=xs[p.tr],y=-.9+p.y*.6,z=p.z*.6;
      if(!blocked&&x>tx){var k=cl((x-tx)/1.4);y=lerp(y,1.6,ease(k));}
      else if(blocked&&x>6.4){outN++;}
      p.m.position.set(x,y,z);});drop.scale.set(.6,blocked?lerp(.6,1.25,cl(outN/10)):.6,blocked?1.1:.9);};};
TYPES.kidney.legend=function(o){return o.mode==='sglt2'?[[C.blue,'Glucose'],[C.purple,'SGLT2 transporter'],[0xc0475a,'Back to blood'],[0xf5e27a,'Out in urine'],[C.drug,o.drug]]:[[C.yellow,'Salt (Na+)'],[0x9fe8ff,'Water'],[C.purple,'Na-K-2Cl pump'],[0xf5e27a,'Out in urine'],[C.drug,o.drug]];};

var WID={receptor:12.5,channel:12.5,enzyme:15.5,bacteria:13.5,radicals:10.5,nerve:17,bone:10.5,vessel:15.5,tube:15.5,cells:11.5,kidney:17};
/* ---------------- product content ---------------- */
function P(type,o,steps,uses){return {type:type,o:o,steps:steps,uses:uses};}
var abx=function(drug,first,uses,two,drug2,step2){return P('bacteria',{drug:drug,two:two,drug2:drug2},['Bacteria multiply and keep building their protective cell wall.',first,step2||'Without a complete wall the bacterium swells and bursts.','Infection clears as bacteria are killed (bactericidal).'],uses);};
var nsaid=function(drug,a,b,uses){return P('enzyme',{mode:'inhibit',enz:'COX enzyme',sub:'Arachidonic acid',pro:'Prostaglandins (pain, swelling, fever)',drug:drug},['Injury switches on COX enzymes, which turn arachidonic acid into prostaglandins.',a,'Fewer prostaglandins: less pain, swelling and fever.',b],uses);};
var MOA={
 'rejudeep-nt':P('nerve',{calm:1,repair:1,drug:'Pregabalin',drug2:'Methylcobalamin'},['Damaged nerves lose their myelin cover and fire extra pain signals.','Pregabalin binds the α2δ subunit of calcium channels on overactive nerve endings and cuts excess pain signalling.','Methylcobalamin (active B12) supports myelin repair and nerve regeneration.','Nortriptyline strengthens the body’s own pain-blocking pathway (serotonin, noradrenaline) and improves sleep.'],['Diabetic neuropathy','PIVD, low back & neck pain','Sciatica','Neuralgia & radiculopathy','Fibromyalgia']),
 'deepcharge':P('radicals',{drug:'Lycopene, Astaxanthin & co.'},['Stress, illness, diabetes and ageing produce free radicals that damage cells (oxidative stress).','Lycopene, astaxanthin and grape-seed extract are released as powerful antioxidants.','Each antioxidant neutralises a free radical before it harms the cell.','L-carnitine, benfotiamine, biotin and methylcobalamin support cell energy and nerve health.'],['General weakness & fatigue','Recovery after illness','Diabetes support','Nutritional deficiency']),
 'deepcharge-syp':P('radicals',{drug:'Lycopene + vitamins & minerals'},['Poor diet, illness and pregnancy increase oxidative stress and nutrient needs.','Lycopene plus 12 vitamins, 10 minerals and amino acids are absorbed.','Antioxidants neutralise free radicals; vitamins and minerals refill body stores.','Better energy, appetite and recovery.'],['Weakness & poor appetite','Recovery after illness','Pregnancy & lactation support','Growing children']),
 'deepcharge-m':P('radicals',{drug:'Antioxidant & nutrient blend'},['Oxidative stress and nutrient gaps lower energy, stamina and vitality.','The antioxidant and nutrient blend is absorbed.','Antioxidants neutralise free radicals and protect cells.','Supports vigour, stamina and overall wellness.'],['Low stamina & fatigue','Sexual wellness support','Stress']),
 'deepcharge-q':P('radicals',{drug:'Glutathione, Lycopene, Astaxanthin…',cell:'Sperm cell'},['Oxidative stress damages sperm DNA and lowers motility.','Glutathione, lycopene, astaxanthin and resveratrol neutralise free radicals.','L-carnitine and ubiquinol fuel sperm energy; zinc and L-arginine support sperm production.','Better sperm count, motility and morphology.'],['Male infertility','Oligo-asthenozoospermia','Pre-conception care']),
 'd-calup':P('bone',{drug:'Calcium citrate + Mg + Zinc'},['Low calcium and vitamin D thin the bone matrix, especially in pregnancy and lactation.','Vitamin D3 increases calcium absorption from the gut.','Calcium citrate, magnesium and zinc are laid down in the bone matrix.','Denser, stronger bones for mother and baby.'],['Pregnancy & lactation','Calcium deficiency','Osteopenia']),
 'd-calup-forte':P('bone',{drug:'Calcium citrate malate + K2-7'},['Bone loss makes the matrix porous and fragile (osteopenia, osteoporosis).','Vitamin D3 increases calcium absorption from the gut.','Vitamin K2-7 directs calcium into bone; magnesium and zinc help mineralisation.','Higher bone density and fewer fractures; methylfolate, B12 and B6 add nerve support.'],['Osteoporosis','Post-menopausal women','Fracture healing','Pregnancy & lactation']),
 'deep-d3-nano':P('bone',{d3:'Nano vitamin D3',drug:'Calcium from diet'},['Vitamin D deficiency reduces calcium absorption and weakens bones and muscles.','Nano-sized D3 is well absorbed and converted to its active form.','Active vitamin D helps the gut absorb calcium for the bones.','Stronger bones and muscles; supports immunity.'],['Vitamin D deficiency','Osteoporosis & osteomalacia','Pregnancy','Muscle aches & weakness']),
 'cazodep-xt':P('vessel',{mode:'iron',drug:'Ferrous ascorbate'},['Iron deficiency means fewer, paler red cells carrying less oxygen.','Ferrous ascorbate is well absorbed; vitamin C keeps iron in its absorbable form.','Iron and folic acid build haemoglobin and new red cells; zinc supports the process.','More oxygen reaches the body: less tiredness and breathlessness.'],['Iron-deficiency anaemia','Pregnancy & lactation','Menorrhagia','Post-partum anaemia']),
 'cazodep-syp':P('vessel',{mode:'iron',drug:'Iron + B-vitamins'},['Low iron and B-vitamins lead to anaemia and weakness.','Iron, vitamin B12, folic acid and zinc are absorbed.','They help build haemoglobin and new red blood cells.','Better energy, appetite and stamina.'],['Nutritional anaemia','Weakness','Children & adolescents','Pregnancy']),
 'celiclave-625':abx('Amoxicillin + Clavulanate','Clavulanic acid blocks β-lactamase, the enzyme bacteria use to destroy amoxicillin; amoxicillin then binds penicillin-binding proteins.',['Respiratory tract infections','ENT infections','Urinary tract infections','Skin & soft-tissue infections','Dental infections'],1,'Clavulanic acid'),
 'deepoxime':abx('Cefuroxime','Cefuroxime binds penicillin-binding proteins and stops cell-wall building; it resists many β-lactamases.',['Respiratory tract infections','Sinusitis & otitis media','Urinary tract infections','Skin & soft-tissue infections']),
 'deepfix-200':abx('Cefixime','Cefixime binds penicillin-binding proteins and stops cell-wall building.',['Typhoid fever','Urinary tract infections','Respiratory tract infections','Gonorrhoea']),
 'deepfix-ds':abx('Cefixime','Cefixime binds penicillin-binding proteins and stops cell-wall building.',['Typhoid fever in children','Otitis media','Pharyngitis & tonsillitis','Urinary tract infections']),
 'podkam':abx('Cefpodoxime','Cefpodoxime binds penicillin-binding proteins and stops cell-wall building.',['Respiratory tract infections','Sinusitis & pharyngitis','Urinary tract infections','Skin infections']),
 'nitrodeep':P('bacteria',{drug:'Nitrofurantoin'},['Bacteria multiply in the bladder and cause cystitis.','Nitrofurantoin concentrates in urine; bacterial enzymes convert it into reactive forms.','These damage bacterial DNA, ribosomes and cell wall at many sites, so resistance is uncommon.','The bladder is cleared of infection.'],['Uncomplicated UTI (cystitis)','UTI prophylaxis','UTI in pregnancy (as advised)']),
 'floradeep':P('tube',{mode:'probiotic',drug:'Probiotics'},['Antibiotics, infection or stress upset the balance of gut (or vaginal) flora.','Probiotic bacteria arrive and prebiotics feed them.','Good bacteria attach to the lining and crowd out harmful microbes.','Balanced flora: less diarrhoea, better digestion and comfort.'],['Antibiotic-associated diarrhoea','IBS & bloating','Vaginal flora support','Infective diarrhoea']),
 'acidlow-dsr':P('channel',{up:1,ion:'Acid (H+)',rec:'Proton pump (H+/K+ ATPase)',drug:'Rabeprazole',ionC:C.yellow},['Proton pumps in the stomach lining push acid (H+) into the stomach.','Rabeprazole reaches the pump and binds it.','The blocked pumps stop releasing acid, so the lining can heal.','Domperidone speeds stomach emptying and reduces reflux, bloating and nausea.'],['GERD','Dyspepsia & gastritis','Peptic ulcer','NSAID-related acidity']),
 'deepacid-o':P('tube',{mode:'coat',drug:'Sucralfate + Oxetacaine'},['Acid and pepsin attack an ulcer or inflamed lining, causing pain.','Sucralfate forms a sticky protective gel over the ulcer.','The barrier keeps acid away while the lining heals.','Oxetacaine numbs the lining for quick pain relief.'],['Gastritis','Peptic ulcer','Heartburn & oesophagitis','Gastric pain']),
 'stoolday':P('tube',{mode:'laxative',drug:'Lactulose'},['Hard, dry stool moves slowly through the colon.','Lactulose reaches the colon unabsorbed and draws water in (osmotic effect).','Stool softens and gains volume, so it moves easily.','Gentle, regular bowel movements.'],['Constipation','Hepatic encephalopathy','Piles & fissure','Constipation in pregnancy & elderly']),
 'stoolday-plus':P('tube',{mode:'laxative',drug:'Paraffin + MoM + Picosulfate'},['Hard stool and a sluggish bowel cause constipation.','Liquid paraffin lubricates; milk of magnesia draws water into the bowel.','Sodium picosulfate stimulates bowel movement; softened stool moves along.','Easy, complete evacuation.'],['Constipation','Before & after surgery','Piles & fissure']),
 'nitrodeep_':null,
 'uroslate':P('tube',{mode:'crystal',drug:'Disodium hydrogen citrate'},['Acidic urine forms crystals and causes burning on urination.','Disodium hydrogen citrate is absorbed and excreted as alkaline citrate.','Urine becomes less acidic, easing burning and helping uric-acid crystals dissolve.','Comfortable urination.'],['Burning micturition','UTI symptom relief','Uric-acid stones','Gout support']),
 'deepoliv':P('cells',{mode:'liver',drug:'Silymarin + LOLA'},['Toxins, alcohol, drugs and fatty liver stress liver cells.','Silymarin protects liver-cell membranes as an antioxidant; L-ornithine L-aspartate helps clear ammonia.','Toxins are cleared and liver cells recover.','Healthier liver function and better appetite.'],['Fatty liver','Liver support','Drug-induced liver stress','Poor appetite']),
 'ursodeep':P('cells',{mode:'bile',drug:'Ursodeoxycholic acid'},['Sluggish, toxic bile acids build up and harm liver cells (cholestasis).','UDCA replaces harmful bile acids with a gentler one.','Bile flows freely again and liver cells are protected.','Itching settles and liver tests improve.'],['Intrahepatic cholestasis of pregnancy','Gallstones (cholesterol)','Primary biliary cholangitis','Fatty liver']),
 'impraliv-sp':nsaid('Diclofenac + Paracetamol','Diclofenac blocks COX; paracetamol works centrally on pain and fever.','Serratiopeptidase breaks down inflammatory proteins and reduces swelling.',['Post-operative pain & swelling','Dental pain','Sprains & trauma','ENT inflammation']),
 'dhpl-ap':nsaid('Aceclofenac + Paracetamol','Aceclofenac blocks COX; paracetamol works centrally on pain and fever.','Fast relief with good gastric tolerability.',['Musculoskeletal pain','Arthritis','Dental pain','Fever with pain']),
 'dhpl-sp':nsaid('Aceclofenac + Paracetamol','Aceclofenac blocks COX; paracetamol works centrally on pain and fever.','Serratiopeptidase breaks down inflammatory proteins and reduces swelling.',['Pain with swelling','Post-operative pain','Sprains & trauma','Dental pain']),
 'dhpl-np':nsaid('Nimesulide + Paracetamol','Nimesulide preferentially blocks COX-2; paracetamol works centrally.','Quick relief of pain with fever.',['Acute pain','Fever with body ache','Dysmenorrhoea (adults)']),
 'dhpl-650':nsaid('Paracetamol','Paracetamol mainly reduces prostaglandin production in the brain.','It resets the brain’s temperature centre and eases pain.',['Fever','Headache','Body ache','Post-vaccination fever']),
 'dhpl-1000':nsaid('Paracetamol','Paracetamol mainly reduces prostaglandin production in the brain.','It resets the brain’s temperature centre and eases pain.',['High fever','Headache & body ache','Musculoskeletal pain']),
 'caremon-lc':P('receptor',{lig:'Histamine & leukotrienes',rec:'H1 & CysLT1 receptors',drug:'Levocetirizine + Montelukast'},['Allergens trigger release of histamine and leukotrienes, which bind their receptors.','Levocetirizine blocks H1 receptors; montelukast blocks CysLT1 receptors.','Histamine and leukotrienes can no longer act.','Sneezing, itching, runny nose and airway swelling settle.'],['Allergic rhinitis','Urticaria','Allergic cough','Asthma (add-on)']),
 'caremon-xt':P('tube',{mode:'mucus',widen:1,drug:'Ambroxol + Guaiphenesin + Terbutaline'},['Thick mucus sticks to the airway and narrows it.','Ambroxol and guaiphenesin thin the mucus; terbutaline relaxes airway muscle.','Mucus breaks up and is coughed out; airways widen.','Menthol soothes: cough becomes easier and productive.'],['Productive cough','Acute bronchitis','Bronchospasm with mucus']),
 'pulmodeep':P('tube',{mode:'mucus',widen:1,drug:'Acebrophylline + NAC'},['Chronic inflammation and thick mucus block the airways.','Acebrophylline relaxes and calms the airways; N-acetylcysteine breaks mucus bonds.','Mucus clears and airways open up.','NAC also acts as an antioxidant: easier breathing, fewer flare-ups.'],['COPD','Chronic bronchitis','Asthma with mucus']),
 'caremon-cp':P('tube',{mode:'mucus',widen:1,drug:'Phenylephrine + Paracetamol + …'},['Cold viruses swell the nasal lining and cause fever, ache and running nose.','Phenylephrine narrows swollen vessels; diphenhydramine dries secretions.','The nose opens and drainage reduces.','Paracetamol eases fever and ache; caffeine helps beat drowsiness.'],['Common cold','Flu-like symptoms','Sinus congestion']),
 'fondastop-c':P('bacteria',{fungus:1,two:1,inflame:1,drug:'Ofloxacin + Ornidazole',drug2:'Itraconazole'},['Mixed skin infections: bacteria, fungi and inflammation together.','Ofloxacin and ornidazole kill bacteria (including anaerobes); itraconazole stops fungal growth.','Microbes are cleared from the skin.','Clobetasol settles itching, redness and swelling (use short-term).'],['Mixed skin infections','Infected dermatitis','Fungal infection with inflammation']),
 'gidstop':P('vessel',{mode:'widen',drug:'Betahistine'},['Poor inner-ear blood flow and raised fluid pressure cause vertigo.','Betahistine acts on histamine H1 (weak agonist) and H3 (antagonist) receptors.','Inner-ear blood vessels widen and fluid pressure falls.','Less vertigo, nausea and tinnitus.'],['Ménière’s disease','Vestibular vertigo','Tinnitus with vertigo']),
 'wax-aura':P('tube',{mode:'wax',drug:'Wax Aura drops'},['Hard ear wax blocks the canal, causing fullness and dull hearing.','The drops seep into the wax plug.','Turpentine oil, chlorbutol and paradichlorobenzene soften and break up the wax; benzocaine numbs discomfort.','Wax clears easily, by itself or with gentle syringing.'],['Impacted ear wax','Before ear syringing','Ear discomfort from wax']),
 'dhpl-fol':P('enzyme',{mode:'assist',enz:'Methionine synthase / CBS',sub:'Homocysteine',pro:'Methionine & cysteine',subC:C.bad,proC:C.good,drug:'L-methylfolate + B12 + P-5-P'},['High homocysteine harms blood vessels, nerves and pregnancy outcomes.','Active L-methylfolate, methylcobalamin and P-5-P (active B6) reach the enzymes.','Homocysteine is recycled to methionine or cleared as cysteine.','Homocysteine falls; active forms work even with MTHFR variations.'],['Hyperhomocysteinemia','Pregnancy & recurrent pregnancy loss','Neuropathy','PCOS']),
 'dobudeep-sr':P('cells',{mode:'lining',embryo:1,drug:'Natural micronised progesterone'},['Low progesterone leaves the uterine lining thin and unstable.','Micronised progesterone binds progesterone receptors in the lining.','The lining matures and stays stable; the uterus stays relaxed.','The pregnancy is supported.'],['Threatened miscarriage','Luteal-phase support (IVF/IUI)','Preterm labour prevention']),
 'dhpl-let':P('enzyme',{mode:'inhibit',enz:'Aromatase',sub:'Androgens',pro:'Estrogen',drug:'Letrozole'},['Aromatase converts androgens into estrogen.','Letrozole binds and blocks aromatase.','Estrogen falls, so the brain releases more FSH.','A follicle grows and ovulation occurs.'],['Ovulation induction (PCOS)','Unexplained infertility','HR+ breast cancer']),
 'dhpl-e2':P('cells',{mode:'lining',drug:'Estradiol valerate'},['Low estrogen means a thin lining and menopause symptoms.','Estradiol binds estrogen receptors.','The lining builds up (proliferates).','Lining ready for embryo transfer; hot flushes ease.'],['Endometrial preparation (FET)','Thin endometrium','Hormone replacement therapy']),
 'gliplite':P('cells',{mode:'insulin',drug:'Glimepiride + Metformin'},['In type 2 diabetes, glucose stays high because insulin is too low or works poorly.','Glimepiride closes KATP channels on pancreatic β-cells.','Insulin is released and glucose moves into body cells.','Metformin lowers glucose output from the liver and improves insulin sensitivity.'],['Type 2 diabetes','Uncontrolled on metformin alone']),
 'metvilda':P('enzyme',{mode:'inhibit',enz:'DPP-4 enzyme',sub:'GLP-1 (incretin)',pro:'Inactive fragments',subC:C.gold,proC:0x777788,drug:'Vildagliptin'},['After a meal the gut releases GLP-1, which boosts insulin.','The DPP-4 enzyme quickly breaks GLP-1 down.','Vildagliptin blocks DPP-4, so GLP-1 stays active longer.','More insulin, less glucagon; metformin lowers liver glucose, with low risk of hypoglycaemia.'],['Type 2 diabetes','Uncontrolled on metformin alone']),
 'vogdeep-r':P('enzyme',{mode:'inhibit',enz:'α-glucosidase (gut)',sub:'Carbohydrates',pro:'Glucose',proC:C.blue,subC:0xd9b48a,drug:'Voglibose'},['Gut α-glucosidase enzymes break carbohydrates into glucose.','Voglibose blocks α-glucosidase.','Carbohydrate digestion slows, so post-meal glucose spikes flatten.','Repaglinide gives a quick, short insulin burst with each meal.'],['Post-prandial hyperglycaemia','Type 2 diabetes']),
 'dg-turn-m':P('kidney',{mode:'sglt2',drug:'Dapagliflozin'},['The kidney filters glucose; SGLT2 transporters pull it back into the blood.','Dapagliflozin blocks SGLT2.','Excess glucose leaves in the urine (about 70 g a day).','Lower glucose, weight and BP, with heart and kidney benefits; metformin adds liver action.'],['Type 2 diabetes','T2DM with heart failure or CKD','Overweight T2DM']),
 'toriflow-s':P('kidney',{mode:'diuretic',drug:'Torsemide + Spironolactone'},['In heart failure and edema the kidney holds on to salt and water.','Torsemide blocks the Na-K-2Cl pump in the loop of Henle.','Salt and water leave in the urine; spironolactone blocks aldosterone and saves potassium.','Swelling and breathlessness reduce.'],['Congestive heart failure','Edema & ascites','Resistant hypertension']),
 'deepmet-xl':P('receptor',{lig:'Adrenaline',rec:'β1 receptors (heart)',drug:'Metoprolol'},['Adrenaline acts on β1 receptors in the heart, causing fast, forceful beats.','Metoprolol occupies the β1 receptors.','Adrenaline can no longer push the heart.','Heart rate, BP and oxygen demand fall.'],['Hypertension','Angina','Post-MI','Heart failure (stable)','Arrhythmias']),
 'nicodeep':P('enzyme',{mode:'inhibit',enz:'3-KAT enzyme',sub:'Fatty acids',pro:'Energy (oxygen-costly)',subC:C.yellow,proC:C.bad,drug:'Trimetazidine'},['Ischaemic heart cells burn fatty acids, which uses more oxygen.','Trimetazidine blocks 3-KAT, a key fatty-acid oxidation enzyme.','Cells switch to glucose and make more energy per unit of oxygen.','Fewer angina attacks without changing heart rate or BP.'],['Stable angina (add-on)','Ischaemic heart disease']),
 'rosedeep-gold':P('vessel',{mode:'platelet',two:1,drug:'Clopidogrel + Aspirin',drug2:'Rosuvastatin'},['Cholesterol plaque narrows the artery and platelets clump on it.','Clopidogrel blocks P2Y12 and aspirin blocks COX-1 on platelets; rosuvastatin lowers LDL.','Platelets stop sticking; the plaque stabilises and shrinks.','Lower risk of heart attack, stroke and stent thrombosis.'],['Post-ACS','CAD with dyslipidaemia','After PCI / stent','Stroke prevention']),
 'ticodeep-90':P('vessel',{mode:'platelet',drug:'Ticagrelor'},['After an acute coronary syndrome, platelets clump on the damaged plaque.','Ticagrelor reversibly blocks P2Y12 receptors on platelets.','Platelets no longer aggregate, so the clot cannot grow.','Fewer heart attacks and stent thromboses.'],['Acute coronary syndrome','After PCI / stent','Prior MI']),
 'prosartan':P('receptor',{lig:'Angiotensin II',rec:'AT1 receptors',drug:'Telmisartan'},['Angiotensin II binds AT1 receptors and tightens blood vessels, raising BP.','Telmisartan occupies the AT1 receptors.','Angiotensin II cannot act, so vessels relax.','BP falls smoothly over 24 h, with heart and kidney protection.'],['Hypertension','Diabetic nephropathy','Cardiovascular risk reduction']),
 'prosartan-h':P('receptor',{lig:'Angiotensin II',rec:'AT1 receptors',drug:'Telmisartan + HCTZ'},['Angiotensin II binds AT1 receptors and tightens blood vessels, raising BP.','Telmisartan occupies the AT1 receptors.','Vessels relax; hydrochlorothiazide removes extra salt and water.','Two complementary actions: stronger BP control.'],['Stage II hypertension','Uncontrolled on monotherapy']),
 'creatlog':P('enzyme',{mode:'assist',enz:'Transamination',sub:'Waste nitrogen',pro:'Essential amino acids',subC:C.bad,proC:C.good,drug:'Keto-analogues'},['In CKD, waste nitrogen builds up as urea.','Keto-analogues arrive and pick up the waste nitrogen.','They turn into essential amino acids without adding nitrogen load.','Lower urea while nutrition is kept on a low-protein diet.'],['Chronic kidney disease','CKD on low-protein diet','Pre-dialysis']),
 'tosles':P('channel',{ion:'Calcium (Ca2+)',rec:'L & N-type calcium channels',drug:'Cilnidipine',ionC:C.white},['Calcium entering vessel muscle through L-type channels makes vessels contract.','Cilnidipine blocks both L-type and N-type calcium channels.','Vessels relax; N-type block calms sympathetic nerves, so less reflex tachycardia.','BP falls with less ankle edema and less proteinuria (kidney protection).'],['Hypertension','Hypertension with diabetes','Hypertension with CKD'])
};
delete MOA['nitrodeep_'];

/* ---------------- runtime: one shared renderer ---------------- */
var R=null,scene,cam,root,upd=null,raf=0,running=false,cur=null,DUR=5200;
function ensure(){if(R)return true;try{R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}catch(e){return false;}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));R.outputEncoding=T.sRGBEncoding;scene=new T.Scene();scene.background=new T.Color(0x0b1422);scene.fog=new T.Fog(0x0b1422,18,34);
  cam=new T.PerspectiveCamera(40,1,.1,100);scene.add(new T.HemisphereLight(0xcfe3ff,0x2a1630,1.05));var dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(5,9,7);scene.add(dl);var bl=new T.DirectionalLight(0xff8fb0,.35);bl.position.set(-6,-2,-5);scene.add(bl);return true;}
function clear(){if(root){scene.remove(root);root.traverse(function(o){if(o.material&&!o.material._keep){o.material.dispose&&o.material.dispose();}});root=null;}upd=null;}
function mount(el,id,ui){var p=MOA[id];if(!p||!T)return false;if(!ensure())return false;stop();clear();
  root=new T.Group();var spin=new T.Group();root.add(spin);upd=TYPES[p.type](spin,p.o);scene.add(root);
  el.appendChild(R.domElement);R.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  var st={t:0,c:0,play:true,last:performance.now(),rotY:-.35,rotX:.32,drag:null,step:-1};
  function size(){var w=el.clientWidth||600,h=el.clientHeight||400;R.setSize(w,h,false);cam.aspect=w/h;var half=(WID[p.type]||14)/2,tn=Math.tan(20*Math.PI/180),far=Math.max(11,half*.92/(tn*cam.aspect),half*.75/tn);cam.position.set(0,far*.34,far);scene.fog.near=far*.95;scene.fog.far=far*2.2;cam.lookAt(0,0,0);cam.updateProjectionMatrix();}
  size();var ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(el);
  var cv=R.domElement;cv.onpointerdown=function(e){st.drag=[e.clientX,e.clientY,st.rotY,st.rotX];try{cv.setPointerCapture(e.pointerId);}catch(x){}};
  cv.onpointermove=function(e){if(!st.drag)return;st.rotY=st.drag[2]+(e.clientX-st.drag[0])*.008;st.rotX=Math.max(-.2,Math.min(1.1,st.drag[3]+(e.clientY-st.drag[1])*.006));};
  cv.onpointerup=cv.onpointercancel=function(){st.drag=null;};
  cur={id:id,st:st,ui:ui,ro:ro,n:p.steps.length,frame:null};
  function frame(now){if(!running)return;var dt=Math.min(.05,(now-st.last)/1000);st.last=now;st.c+=dt;if(st.play)st.t+=dt*1000;
    var total=DUR*cur.n,tt=st.t%total,s=Math.floor(tt/DUR),f=(tt%DUR)/DUR;if(!st.play){s=Math.min(cur.n-1,Math.floor(st.t/DUR));f=Math.min(.999,(st.t-s*DUR)/DUR);}
    if(s!==st.step){st.step=s;if(ui&&ui.onStep)ui.onStep(s);}if(ui&&ui.onProg)ui.onProg(f);
    if(!st.drag)st.rotY+=dt*.06;spin.rotation.y=st.rotY;root.rotation.x=st.rotX*.5;
    try{upd(s,f,st.c);}catch(e){console.error(e);}R.render(scene,cam);raf=requestAnimationFrame(frame);}
  cur.frame=frame;running=true;raf=requestAnimationFrame(frame);return true;}
function stop(){running=false;cancelAnimationFrame(raf);if(cur&&cur.ro)cur.ro.disconnect();}
function unmount(){stop();clear();if(R&&R.domElement.parentNode)R.domElement.parentNode.removeChild(R.domElement);cur=null;}
function go(s){if(!cur)return;cur.st.t=s*DUR+1;cur.st.step=-1;}
function toggle(){if(!cur)return true;cur.st.play=!cur.st.play;if(cur.st.play)cur.st.last=performance.now();return cur.st.play;}
document.addEventListener('visibilitychange',function(){if(!cur)return;if(document.hidden){running=false;cancelAnimationFrame(raf);}else if(!running&&cur.frame){running=true;cur.st.last=performance.now();raf=requestAnimationFrame(cur.frame);}});
function legend(id){var p=MOA[id];return p?TYPES[p.type].legend(p.o).filter(function(x){return x&&x[1];}).map(function(x){return [hex(x[0]),x[1]];}):[];}
window.MOA={has:function(id){return !!MOA[id]&&!!T;},data:function(id){return MOA[id];},legend:legend,mount:mount,unmount:unmount,go:go,toggle:toggle,
  playing:function(){return !!(cur&&cur.st.play);},current:function(){return cur?cur.id:null;},ids:function(){return Object.keys(MOA);}};
})();
