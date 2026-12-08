/* DetailDesk – 3D mode-of-action explainers v2 (three.js r149, offline).
   Realistic materials (PMREM env reflections), additive glow, helix-bundle receptors, ball-and-stick molecules,
   organic noise-displaced cells, 3D-anchored labels, step headlines and per-step camera shots. */
(function(){
'use strict';
var T=window.THREE;if(!T){window.MOA={has:function(){return false;}};return;}
var C={drug:0xff4f86,drug2:0x2fe0c8,bad:0xff3b30,good:0x4ee08a,gold:0xffc23a,blue:0x47a6ff,purple:0x8c7cff,white:0xf6f2ea,yellow:0xffd84a,brown:0x6a3f22};
function hex(c){return '#'+('000000'+c.toString(16)).slice(-6);}
function cl(x){return x<0?0:x>1?1:x;}
function ease(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function lerp(a,b,t){return a+(b-a)*t;}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function V(x,y,z){return new T.Vector3(x,y,z);}
var ENV=null,GEO={};function gg(k,f){return GEO[k]||(GEO[k]=f());}
function mat(c,o){o=o||{};return new T.MeshStandardMaterial({color:c,roughness:o.r==null?.3:o.r,metalness:o.m||0,emissive:o.e||0,emissiveIntensity:o.ei==null?1:o.ei,transparent:!!o.op,opacity:o.op||1,side:o.ds?T.DoubleSide:(o.bs?T.BackSide:T.FrontSide),depthWrite:!o.op,envMap:ENV,envMapIntensity:o.env==null?1:o.env});}
function gloss(c,o){o=o||{};var m=new T.MeshPhysicalMaterial({color:c,roughness:o.r==null?.25:o.r,metalness:0,clearcoat:1,clearcoatRoughness:.15,emissive:o.e||0,emissiveIntensity:o.ei==null?1:o.ei,transparent:!!o.op,opacity:o.op||1,depthWrite:!o.op,envMap:ENV,envMapIntensity:1.1,side:o.ds?T.DoubleSide:T.FrontSide});return m;}
function setE(m,c,i){if(m&&m.emissive){m.emissive.setHex(c);m.emissiveIntensity=i;}}
var GT=null;function glowTex(){if(GT)return GT;var cv=document.createElement('canvas');cv.width=cv.height=64;var x=cv.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.6)');g.addColorStop(.55,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);GT=new T.CanvasTexture(cv);return GT;}
function glow(c,s,op){var sp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:op==null?.85:op}));sp.scale.setScalar(s);sp.userData.op=op==null?.85:op;return sp;}
function noisy(geo,amp,f,seed){var p=geo.attributes.position,v=V(0,0,0);for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var n=Math.sin(v.x*f+seed)*Math.sin(v.y*f*1.3+seed*2)*Math.sin(v.z*f*.9+seed*3)+.45*Math.sin(v.x*f*2.3+v.z*f*1.9+seed)+.25*Math.sin(v.y*f*3.1-v.x*f*2.7+seed*1.7);v.multiplyScalar(1+amp*n);p.setXYZ(i,v.x,v.y,v.z);}geo.computeVertexNormals();return geo;}
function blob(r,amp,f,seed,m,det){var d=det||4,ws=d>=5?64:d>=4?48:d>=3?32:20;return new T.Mesh(gg('b'+r+'_'+amp+'_'+f+'_'+seed+'_'+d,function(){return noisy(new T.SphereGeometry(r,ws,Math.round(ws*.66)),amp,f,seed);}),m);}
function sph(r,m,s){return new T.Mesh(gg('s'+r+'_'+(s||20),function(){return new T.SphereGeometry(r,s||20,Math.max(10,(s||20)*.7|0));}),m);}
function caps(r,l,m){return new T.Mesh(gg('c'+r+'_'+l,function(){return new T.CapsuleGeometry(r,l,8,16);}),m);}
function helixGeo(len){return gg('hx'+len,function(){var p=[];for(var i=0;i<=60;i++){var u=i/60,a=u*5*Math.PI*2;p.push(V(Math.cos(a)*.12,u*len-len/2,Math.sin(a)*.12));}return new T.TubeGeometry(new T.CatmullRomCurve3(p),120,.085,6,false);});}
function bundle(n,R,len,m,tilt){var g=new T.Group(),h=helixGeo(len);for(var i=0;i<n;i++){var a=i/n*Math.PI*2,me=new T.Mesh(h,m);me.position.set(Math.cos(a)*R,0,Math.sin(a)*R);me.rotation.set(Math.sin(a)*(tilt||.14),a,Math.cos(a)*(tilt||.14));g.add(me);}return g;}
function mol(cA,cB,n,s,seed,glowOp){var g=new T.Group(),mA=gloss(cA,{e:cA,ei:.18}),mB=gloss(cB,{r:.2}),bm=mat(0xe7ecf5,{r:.35}),P=[V(0,0,0)],par=[-1];
  for(var i=1;i<n;i++){var j=Math.floor(rnd(seed+i)*i),d=V(rnd(seed+i*3)-.5,rnd(seed+i*5)-.5,rnd(seed+i*7)-.5).normalize().multiplyScalar(.44*s);P.push(P[j].clone().add(d));par.push(j);}
  var cen=V(0,0,0);P.forEach(function(p){cen.add(p);});cen.multiplyScalar(1/n);
  P.forEach(function(p,i){p.sub(cen);var a=sph((i===0?.2:.15)*s,i%3===2?mB:mA,14);a.position.copy(p);g.add(a);});
  for(var k=1;k<n;k++){var a1=P[k],a2=P[par[k]],len=a1.distanceTo(a2),b=new T.Mesh(gg('bd',function(){return new T.CylinderGeometry(.045,.045,1,6);}),bm);b.scale.set(s,len,s);b.position.copy(a1).add(a2).multiplyScalar(.5);b.quaternion.setFromUnitVectors(V(0,1,0),a2.clone().sub(a1).normalize());g.add(b);}
  if(glowOp!==0)g.add(glow(cA,1.5*s,glowOp||.35));return g;}
function bilayer(w,d){var grp=new T.Group(),nx=Math.round(w/.34),nz=Math.round(d/.34),N=nx*nz*2,hm=gloss(0xf2d6b4,{r:.3}),tm=mat(0xe3c9a6,{r:.6,op:.9}),
  H=new T.InstancedMesh(gg('lh',function(){return new T.SphereGeometry(.15,12,9);}),hm,N),TL=new T.InstancedMesh(gg('lt',function(){return new T.CylinderGeometry(.03,.03,.42,5);}),tm,N*2),o=new T.Object3D(),k=0,q=0,col=new T.Color();
  for(var ix=0;ix<nx;ix++)for(var iz=0;iz<nz;iz++)for(var l=0;l<2;l++){var x=-w/2+ix*.34+.17+(rnd(ix*7+iz)-.5)*.05,z=-d/2+iz*.34+.17+(rnd(iz*5+ix)-.5)*.05,y=(l?-1.1:0)+(rnd(ix+iz*3+l)-.5)*.06;
    o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();H.setMatrixAt(k,o.matrix);col.setHSL(.08+rnd(k)*.03,.55,.78+rnd(k+1)*.08);H.setColorAt(k,col);k++;
    for(var t=0;t<2;t++){o.position.set(x+(t?.05:-.05),y+(l?.32:-.32),z);o.rotation.set((rnd(q)-.5)*.3,0,(rnd(q+1)-.5)*.3);o.updateMatrix();TL.setMatrixAt(q++,o.matrix);}}
  grp.add(H);grp.add(TL);return grp;}
function ringFx(c){var m=new T.Mesh(gg('rfx',function(){return new T.RingGeometry(.45,.6,48);}),new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;return m;}
function tubeWall(r,len,c,op){var g=new T.Group(),o=new T.Mesh(gg('tw'+r+'_'+len,function(){return noisy(new T.CylinderGeometry(r,r,len,56,24,true),.025,2.2,3);}),gloss(c,{op:op||.28,ds:true,r:.35}));o.rotation.z=Math.PI/2;g.add(o);
  var inn=new T.Mesh(gg('ti'+r+'_'+len,function(){return noisy(new T.CylinderGeometry(r*.96,r*.96,len,48,20,true),.05,3,7);}),mat(new T.Color(c).multiplyScalar(.55).getHex(),{op:.35,bs:true,r:.6}));inn.rotation.z=Math.PI/2;g.add(inn);return g;}
function flash(c){var s=glow(c,.1,0);return s;}

/* ---------- scene types: each returns {u(step,t,clock), L:[labels], shots:[4]} ---------- */
var TYPES={},HEAD={};
function lab(obj,text,steps){return {o:obj,t:text,s:steps};}

TYPES.receptor=function(G,o){G.add(bilayer(13,5.4));var R=[],xs=[-4.2,-2.1,0,2.1,4.2],lc=o.ligC||C.bad;
  xs.forEach(function(x,i){var z=(i%2)*.9-.45,rm=gloss(0x9d8bff,{e:0x3a28b0,ei:.35}),b=bundle(7,.44,2.7,rm);b.position.set(x,-.2,z);G.add(b);
    var gp=blob(.4,.12,3,i+1,gloss(0x4fc3f7,{e:0x0b4f70,ei:.2}),3);gp.position.set(x,-1.75,z);G.add(gp);var gw=glow(lc,2.2,0);gw.position.copy(gp.position);G.add(gw);
    var lig=mol(lc,0xffd5d0,5,1,i*11+2,.45);G.add(lig);var dr=mol(C.drug,0xffffff,7,1.05,i*7+3,.5);G.add(dr);var ring=ringFx(lc);ring.position.set(x,-1.75,z);G.add(ring);
    R.push({b:b,m:rm,gp:gp,gw:gw,lig:lig,dr:dr,ring:ring,x:x,z:z,o:i*.1});});
  var sig=new T.Object3D();sig.position.copy(R[2].gp.position);G.add(sig);
  return {u:function(s,t,c){R.forEach(function(r,i){var top=1.45,act=0,dy=8,ly=8;
      if(s===0){ly=lerp(6,top,ease(t*1.6-r.o));act=ly<top+.05?1:0;}else if(s===1){ly=lerp(top,6,ease(t*2-r.o));dy=lerp(7,1.3,ease(t*1.5-r.o));act=cl(1-t*2.5);}
      else{dy=1.3;ly=2.25+Math.abs(Math.sin(c*1.7+i*1.3))*2.4;}
      r.lig.position.set(r.x+Math.sin(c+i)*.05,ly,r.z);r.lig.rotation.set(c*.8+i,c*.6,0);r.dr.position.set(r.x,dy,r.z);r.dr.rotation.y=c*.4+i;r.dr.visible=dy<7;r.lig.visible=ly<7;
      setE(r.m,act?lc:(s>=2?C.drug2:0x3a28b0),act?(.45+.35*Math.sin(c*7))*act:.35);setE(r.gp.material,act?lc:0x0b4f70,act?.6+.3*Math.sin(c*6):.15);r.gw.material.opacity=act*.7;
      var ph=(c*.8+i*.2)%1;r.ring.visible=act>.1;r.ring.scale.setScalar(.6+ph*3.2);r.ring.material.opacity=(1-ph)*act*.9;});},
    L:[lab(R[2].b,o.rec,[0,1,2]),lab(R[2].lig,o.lig,[0,2]),lab(R[2].dr,o.drug,[1,2,3]),lab(sig,function(s){return s===0?'Signal ON':'Signal OFF';},[0,2,3])],
    shots:[[V(0,.45,1),1,V(0,0,0)],[V(.4,.5,1),.6,V(0,1,0)],[V(.3,.15,1),.34,V(0,.5,0)],[V(-.35,.75,1),.95,V(0,0,0)]]};};
HEAD.receptor=['The natural signal','The drug arrives','Receptors blocked','The result'];

TYPES.channel=function(G,o){G.add(bilayer(13,5.4));var xs=[-3.4,-1.15,1.15,3.4],P=[],D=[],CH=[],up=!!o.up,ent=up?-1.75:.75,ic=o.ionC||C.yellow;
  xs.forEach(function(x,i){var cm=gloss(0x9d8bff,{e:0x3a28b0,ei:.35}),b=bundle(6,.52,2.3,cm,.08);b.position.set(x,-.5,0);G.add(b);CH.push({b:b,m:cm});
    var d=mol(C.drug,0xffffff,7,1.05,i*9+4,.5);G.add(d);D.push(d);});
  for(var i=0;i<46;i++){var m=sph(.1,gloss(ic,{e:ic,ei:.6}),12),gw=glow(ic,.55,.55);m.add(gw);G.add(m);P.push({m:m,ch:i%4,off:rnd(i),sx:(rnd(i+9)-.5)*2.4,sz:(rnd(i+5)-.5)*2.2});}
  return {u:function(s,t,c){var blocked=s>=2||(s===1&&t>.8);
      D.forEach(function(d,i){var y=s===0?8:s===1?lerp(up?-6:6,ent+(up?-.15:.15),ease(t*1.5-i*.1)):ent+(up?-.15:.15);d.position.set(xs[i],y,0);d.visible=Math.abs(y)<7;d.rotation.y=c*.5+i;});
      CH.forEach(function(q){setE(q.m,blocked?C.drug2:0x2b1d8a,blocked?.3:.25);});
      P.forEach(function(p,i){var u=(c*.22+p.off)%1,y=lerp(3.4,-3.6,u);if(up)y=-y-.55;var x=xs[p.ch],spread=cl((Math.abs(y+.55)-1)/2);
        if(blocked){var lim=up?ent-.55:ent+.55;if(up?y>lim:y<lim){y=lim+(up?-1:1)*(.1+rnd(i)*1.5);spread=.35+rnd(i+3)*.7;y+=Math.sin(c*3+i)*.08;}}
        p.m.position.set(x+p.sx*spread+Math.sin(c*2+i)*.05,y,p.sz*spread);});},
    L:[lab(CH[1].b,o.rec,[0,1,2]),lab(P[1].m,o.ion,[0,2]),lab(D[1],o.drug,[1,2,3])],
    shots:[[V(0,.4,1),1,V(0,-.4,0)],[V(.4,up?-.2:.55,1),.6,V(-1.1,up?-1:.5,0)],[V(.25,up?-.15:.25,1),.34,V(-1.1,up?-1.2:.3,0)],[V(-.3,.7,1),.95,V(0,-.3,0)]]};};
HEAD.channel=['Ions flow through','The drug arrives','Channel blocked','The result'];

TYPES.enzyme=function(G,o){var em=gloss(0x8f7dff,{e:0x2b1d8a,ei:.2}),E=blob(1.45,.12,2.2,2,em,5);G.add(E);
  var hm=gloss(0xb8adff,{r:.3});for(var h=0;h<5;h++){var hx=new T.Mesh(helixGeo(1.5),hm),a=h/5*Math.PI*2+.6;hx.position.set(Math.cos(a)*.5+.25,Math.sin(a)*1.2,Math.cos(a*1.3)*1.25);hx.rotation.set(a,a*.7,.4);hx.scale.setScalar(1.15);E.add(hx);}
  var site=new T.Mesh(new T.TorusGeometry(.48,.12,12,32),gloss(0x5d4cd6,{e:0x5d4cd6,ei:.3}));site.rotation.y=Math.PI/2;site.position.x=-1.38;G.add(site);var sg=glow(0xb8a6ff,1.6,.4);sg.position.x=-1.5;G.add(sg);
  var dr=mol(C.drug,0xffffff,7,1.1,5,.55);G.add(dr);var cof=[];for(var k=0;k<6;k++){var cm=mol(C.drug,0xffffff,3,.8,k*13+1,.5);G.add(cm);cof.push(cm);}
  var P=[],sc=o.subC||C.blue,pc=o.proC||C.bad;for(var i=0;i<14;i++){var a=mol(sc,0xffffff,4,.75,i*3+1,.35),b=mol(pc,0xffffff,3,.7,i*5+2,.45);G.add(a);G.add(b);P.push({a:a,b:b,off:i/14,y:(rnd(i)-.5)*2.4,z:(rnd(i+7)-.5)*2.4});}
  var assist=o.mode==='assist',fl=glow(C.white,3,0);fl.position.x=-1.5;G.add(fl);
  return {u:function(s,t,c){E.rotation.y=Math.sin(c*.3)*.25;
      if(!assist){var dx=s===0?-8:s===1?lerp(-6,-1.55,ease(t*1.4)):-1.55;dr.position.set(dx,s===1?lerp(2.5,0,ease(t*1.4)):0,0);dr.visible=s>=1;dr.rotation.x=c*.5;cof.forEach(function(m){m.visible=false;});}
      else{dr.visible=false;cof.forEach(function(m,i){var a=i/6*Math.PI*2+c*.25,r=s===0?7:s===1?lerp(7,1.6,ease(t*1.5-i*.05)):1.6;m.visible=s>=1;m.position.set(Math.cos(a)*r*.6-.2,Math.sin(a)*r,Math.sin(a*1.7)*.8+Math.cos(a)*r*.5);m.rotation.y=c+i;});}
      var blocked=!assist&&(s>=2||(s===1&&t>.75)),rate=assist?(s===0?.035:s===1?.08:.2):.16,conv=false;
      setE(em,assist&&s>=1?C.good:(blocked?C.drug:0x2b1d8a),assist&&s>=1?.25+.15*Math.sin(c*4):(blocked?.18:.2));sg.material.color.setHex(blocked?C.drug:(assist&&s>=1?C.good:0xb8a6ff));
      P.forEach(function(p,i){var u=(c*rate+p.off)%1;
        if(blocked){p.b.visible=false;p.a.visible=true;var bx=-2.15-Math.abs(Math.sin(c*1.3+i*1.7))*4.8;p.a.position.set(bx,p.y*cl((-bx-1.6)/3),p.z*cl((-bx-1.6)/3));p.a.rotation.set(c+i,c*.7,0);return;}
        if(u<.45){var x=lerp(-8,-1.6,u/.45);p.a.visible=true;p.b.visible=false;p.a.position.set(x,p.y*cl((-x-1.6)/3),p.z*cl((-x-1.6)/3));p.a.rotation.set(c+i,c*.7,0);}
        else if(u<.55){p.a.visible=p.b.visible=false;conv=true;}
        else{var x2=lerp(1.6,8,(u-.55)/.45);p.b.visible=true;p.a.visible=false;p.b.position.set(x2,p.y*cl((x2-1.6)/3),p.z*cl((x2-1.6)/3));p.b.rotation.set(c*1.3+i,c,0);}});
      fl.material.opacity=conv?.5:fl.material.opacity*.9;fl.scale.setScalar(conv?2.6:2.2);},
    L:[lab(E,o.enz,[0,1,2,3]),lab(function(){for(var i=0;i<P.length;i++)if(P[i].a.visible&&P[i].a.position.x<-2.5)return P[i].a;},o.sub,[0,2]),lab(function(){for(var i=0;i<P.length;i++)if(P[i].b.visible&&P[i].b.position.x>2.5)return P[i].b;},o.pro,[0,2,3]),lab(function(){return assist?cof[0]:dr;},o.drug,[1,2,3])],
    shots:[[V(0,.35,1),1,V(0,0,0)],[V(-.55,.35,1),.58,V(-1.8,0,0)],[V(-.4,.2,1),.38,V(-1.6,0,0)],[V(.35,.6,1),.95,V(0,0,0)]]};};
HEAD.enzyme=['The enzyme at work','The drug arrives','The enzyme is blocked','The result'];HEAD.enzymeA=['Slow conversion','Helpers arrive','Conversion speeds up','The result'];

TYPES.bacteria=function(G,o){var floor=new T.InstancedMesh(gg('tc',function(){return noisy(new T.SphereGeometry(.6,24,16),.12,3,5);}),gloss(o.inflame?0xd77b8a:0xc98fa0,{r:.45}),70),ob=new T.Object3D(),k=0;
  for(var r=0;r<7;r++)for(var q=0;q<10;q++){if(k>=70)break;ob.position.set(-5.4+q*1.2+(r%2)*.6,-1.05,-4+r*1.15);ob.scale.set(1,.45,1);ob.rotation.y=rnd(k)*3;ob.updateMatrix();floor.setMatrixAt(k++,ob.matrix);}G.add(floor);
  var inf=glow(0xff2a40,14,0);inf.position.y=-.6;G.add(inf);
  var B=[],N=o.fungus?9:7,bg=gg('bac',function(){return noisy(new T.CapsuleGeometry(.4,1.25,8,18),.04,6,2);});
  for(var i=0;i<N;i++){var fun=o.fungus&&i>=6,bm=gloss(fun?0xe9cf6a:0x6fd36b,{r:.35,e:fun?0x3a3000:0x0d3a10,ei:.3}),m=fun?blob(.55,.08,4,i,bm,3):new T.Mesh(bg,bm);
    if(!fun){var fp=[];for(var j=0;j<14;j++)fp.push(V(Math.sin(j*.9)*.18,-.95-j*.12,Math.cos(j*.9)*.18));var fg=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(fp),30,.025,5,false),mat(0xa8e6a0));m.add(fg);}
    else{var bud=sph(.25,bm,14);bud.position.set(.5,.35,0);m.add(bud);}
    var a=i/N*Math.PI*2+.3,rr=i%2?3.5:1.9;m.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);m.rotation.set(0,a,Math.PI/2);G.add(m);
    var deb=[];for(var d=0;d<8;d++){var dd=sph(.09,bm,8);G.add(dd);deb.push(dd);}var fx=glow(0xfff2c0,2.5,0);fx.position.copy(m.position);G.add(fx);
    var at=[];for(var q2=0;q2<4;q2++){var dm=mol(q2%2&&o.two?C.drug2:C.drug,0xffffff,3,.75,i*4+q2,.5);G.add(dm);at.push(dm);}
    B.push({m:m,bm:bm,deb:deb,at:at,fx:fx,p:m.position.clone(),a:a});}
  return {u:function(s,t,c){inf.material.opacity=o.inflame?(s<3?.35:.05):0;
      B.forEach(function(b,i){var vis=s===0?i<3+Math.floor(t*N+1):true,w=1+Math.sin(c*3+i)*.05;b.m.visible=vis&&!(s===2&&t>.5)&&s!==3;b.m.rotation.x=Math.sin(c*.7+i)*.2;
        if(s===0){var sc=i>=3?cl((t*N+1-(i-2))*1.5):1;b.m.scale.set(w*sc,sc,sc);setE(b.bm,0x0d3a10,.3);}
        if(s===1){b.m.scale.set(w,1,1);setE(b.bm,0x0d3a10,.3);}
        if(s===2){var sw=1+ease(t*2)*.35;b.m.scale.set(sw,sw,sw);setE(b.bm,0x661100,ease(t*2)*.6);}
        b.fx.material.opacity=s===2&&t>.45&&t<.75?Math.sin((t-.45)/.3*Math.PI):0;
        b.at.forEach(function(d,k){var ang=k/4*Math.PI*2+i,tg=V(b.p.x+Math.cos(ang)*.6,.45+Math.sin(ang)*.35,b.p.z+Math.sin(ang)*.6);d.rotation.y=c+k;
          if(s===1){var e=ease(t*1.4-k*.08);d.visible=true;d.position.set(lerp(b.p.x*2.2,tg.x,e),lerp(5,tg.y,e),lerp(b.p.z*2.2,tg.z,e));}
          else if(s===2){d.visible=t<.5;d.position.copy(tg);}else if(s===3){d.visible=true;d.position.set(tg.x+Math.sin(c+k)*.4,1.1+Math.sin(c*1.3+k+i)*.5,tg.z);}else d.visible=false;});
        b.deb.forEach(function(d,k){var on=s===2&&t>.5;d.visible=on;if(on){var e=(t-.5)*2,a=k/8*Math.PI*2;d.position.set(b.p.x+Math.cos(a)*e*2,e*1.3*rnd(k+i)-.2,b.p.z+Math.sin(a)*e*2);d.scale.setScalar(1-e*.8);}});});},
    L:[lab(B[0].m,'Bacteria',[0,1,2]),o.fungus?lab(B[6].m,'Fungi',[0,1]):null,lab(B[0].at[0],o.drug,[1]),o.two?lab(B[1].at[1],o.drug2,[1]):null,lab(B[0].fx,'Cell wall breaks',[2])].filter(Boolean),
    shots:[[V(0,.7,1),.9,V(0,0,0)],[V(.5,.5,1),.6,V(1.4,0,.8)],[V(.3,.4,1),.42,V(1.9,0,.2)],[V(-.3,.9,1),.95,V(0,0,0)]]};};
HEAD.bacteria=['The infection','The drug attacks','Bacteria burst','Infection cleared'];

TYPES.radicals=function(G,o){var cm=gloss(0x6fd2ff,{op:.5,r:.15,e:0x062a3a,ei:.4}),cell=blob(2.05,.025,1.4,3,cm,5);G.add(cell);var nuc=blob(.8,.1,3,4,gloss(0x3a6fd5,{e:0x0a1a50,ei:.3}),4);G.add(nuc);
  for(var mi=0;mi<6;mi++){var mt=caps(.14,.38,gloss(0xff9a5a,{e:0x401800,ei:.3}));var a=mi*1.05;mt.position.set(Math.cos(a)*1.25,Math.sin(a*1.7)*.8,Math.sin(a)*1.25);mt.rotation.set(a,a*2,0);G.add(mt);}
  var halo=glow(0x6fd2ff,7,.0);G.add(halo);var R=[],spots=[];
  for(var i=0;i<14;i++){var r=new T.Mesh(gg('rad',function(){return new T.OctahedronGeometry(.17,0);}),gloss(C.bad,{e:C.bad,ei:.7}));r.add(glow(C.bad,.9,.6));var an=mol(C.gold,0xffffff,4,.8,i*5+1,.55);G.add(r);G.add(an);
    var fx=glow(C.white,1.4,0);G.add(fx);R.push({r:r,a:an,fx:fx});
    var sp=blob(.16,.2,8,i,mat(0x3a2232,{r:.8}),1);var th=rnd(i)*Math.PI*2,ph=Math.acos(2*rnd(i+3)-1);sp.position.set(2.02*Math.sin(ph)*Math.cos(th),2.02*Math.cos(ph),2.02*Math.sin(ph)*Math.sin(th));G.add(sp);spots.push(sp);}
  function rp(i,c){var a=c*(.5+i*.04)+i*.9,r=3.1+1.1*Math.sin(c*1.6+i*2.1);return V(Math.cos(a)*r,Math.sin(c*.8+i)*1.6,Math.sin(a)*r);}
  return {u:function(s,t,c){var dmg=s===0?t:s===1?1:s===2?1-t:0;spots.forEach(function(p,i){p.visible=i<dmg*14;});
      cm.color.setHex(s>=3?0x86ecff:(s===2?0x6fd2ff:0x9a8fb4));halo.material.opacity=s>=3?.35+.1*Math.sin(c*2):0;cell.rotation.y=c*.1;
      R.forEach(function(q,i){var p=rp(i,c);q.fx.material.opacity*=.85;
        if(s<=1){q.r.visible=true;q.r.position.copy(p);q.r.rotation.set(c*2+i,c,0);q.r.scale.setScalar(1);q.a.scale.setScalar(1);}
        if(s===0)q.a.visible=false;
        if(s===1){q.a.visible=true;q.a.position.lerpVectors(V(Math.cos(i)*9,Math.sin(i*2)*3,Math.sin(i)*9),p,ease(t*1.3-i*.02));}
        if(s===2){var out=p.clone().multiplyScalar(1+ease(t)*.7);q.r.position.copy(out);q.a.position.copy(out).add(V(.22,.1,0));var k=1-ease(t*1.2);q.r.scale.setScalar(Math.max(.01,k));q.a.scale.setScalar(Math.max(.01,k));q.r.visible=q.a.visible=k>.02;
          if(t>.15&&t<.3){q.fx.position.copy(out);q.fx.material.opacity=.8;}}
        if(s===3){q.r.visible=false;q.a.visible=true;q.a.scale.setScalar(.8);var a=c*.35+i/14*Math.PI*2;q.a.position.set(Math.cos(a)*2.9,Math.sin(a*2)*.6,Math.sin(a)*2.9);q.a.rotation.y=c;}});},
    L:[lab(R[0].r,'Free radical',[0,1]),lab(R[1].a,o.drug,[1,2,3]),lab(spots[0],'Oxidative damage',[0]),lab(nuc,o.cell||'Body cell',[0,3])],
    shots:[[V(0,.3,1),1,V(0,0,0)],[V(.6,.3,1),.7,V(1,0,1)],[V(.3,.5,1),.5,V(1.5,0,1.5)],[V(-.4,.5,1),.85,V(0,0,0)]]};};
HEAD.radicals=['Oxidative stress','Antioxidants arrive','Radicals neutralised','The cell is protected'];

TYPES.nerve=function(G,o){var nm=gloss(0xf2c19a,{r:.35,e:0x3a1a08,ei:.2}),body=blob(1.15,.14,2.5,6,nm,4);body.position.x=-7;G.add(body);
  for(var d=0;d<7;d++){var pts=[],a=d/7*Math.PI*2;for(var j=0;j<6;j++)pts.push(V(-7-Math.cos(a)*(1+j*.35)*(a>1.2&&a<5?1:.4),Math.sin(a)*(1+j*.35)+Math.sin(j+d)*.2,Math.cos(a+d)*(.4+j*.15)));G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.09,6,false),nm));}
  var path=new T.CatmullRomCurve3([V(-6.2,0,0),V(-3,.25,.2),V(0,-.1,0),V(3,.2,-.2),V(6.4,0,0)]);G.add(new T.Mesh(new T.TubeGeometry(path,80,.26,10,false),nm));
  var term=blob(.6,.15,4,8,nm,3);term.position.x=6.7;G.add(term);var tg=glow(C.bad,3,0);tg.position.x=6.9;G.add(tg);
  var dmg=[1,3,4,6],S=[];for(var i=0;i<8;i++){var mm=gloss(C.white,{r:.2}),m=caps(.52,.72,mm),u=.07+i*.118,p=path.getPointAt(u),tn=path.getTangentAt(u);m.position.copy(p);m.quaternion.setFromUnitVectors(V(0,1,0),tn);G.add(m);S.push({m:m,mm:mm,d:dmg.indexOf(i)>=0});}
  var pulse=glow(C.gold,1.6,1),pc=sph(.2,mat(C.gold,{e:C.gold,ei:1}),12);pulse.add(pc);G.add(pulse);
  var sp=[];for(var k=0;k<14;k++){var q=glow(C.bad,.55,.9);G.add(q);sp.push(q);}
  var P1=[],P2=[];for(var j2=0;j2<8;j2++){var a1=mol(C.drug,0xffffff,3,.8,j2*3+1,.5);G.add(a1);P1.push(a1);var a2=mol(C.blue,0xffffff,4,.8,j2*7+2,.5);G.add(a2);P2.push(a2);}
  return {u:function(s,t,c){var heal=s<2?0:s===2?ease(t*1.3):1;
      S.forEach(function(q){var k=q.d?lerp(.3,1,heal):1;q.m.scale.set(k,1,k);q.mm.color.setHex(q.d&&heal<.6?0x9c8f86:C.white);setE(q.mm,q.d&&s===2?C.blue:0,q.d&&s===2?.35*(1-t):0);});
      var spd=s>=2?.5:.2,u=(c*spd)%1,uu=s<2?Math.pow(u,1.6):u;pulse.position.copy(path.getPointAt(cl(uu)));pulse.visible=s>=2||Math.sin(c*20)>-.4;pulse.material.opacity=s>=2?1:.6;
      var calmK=o.calm?(s===0?1:s===1?1-ease(t)*.85:.12):(s<2?1:.15);tg.material.opacity=.5*calmK;
      sp.forEach(function(q,k){var ph=(c*1.4+k/14)%1,a=k*2.4;q.visible=rnd(k)<calmK;q.position.set(6.8+Math.cos(a)*(.7+ph*1.9),Math.sin(a)*(.7+ph*1.9),Math.sin(a*1.3)*.6);q.scale.setScalar(.55*(1-ph)+.05);});
      P1.forEach(function(m,j){var a=j/8*Math.PI*2+c*.3,tgt=V(6.7+Math.cos(a)*.8,Math.sin(a)*.8,Math.sin(a*2)*.35);m.visible=!!o.calm&&s>=1;m.rotation.y=c+j;if(s===1)m.position.lerpVectors(V(3,4,2),tgt,ease(t*1.5-j*.05));else m.position.copy(tgt);});
      P2.forEach(function(m,j){var seg=S[dmg[j%4]].m.position,tgt=V(seg.x+(j<4?-.3:.3),seg.y+.62,0);m.visible=!!o.repair&&s>=2;m.rotation.y=c+j;if(s===2)m.position.lerpVectors(V(seg.x,4.5,1),tgt,ease(t*1.5-j*.06));else m.position.copy(tgt);});},
    L:[lab(S[1].m,function(s){return s<2?'Damaged myelin':'Myelin repaired';},[0,2,3]),lab(S[5].m,'Myelin sheath',[0]),lab(term,'Pain signals',[0]),o.calm?lab(P1[0],o.drug,[1]):null,o.repair?lab(P2[1],o.drug2,[2]):null,lab(pulse,'Nerve signal',[3])].filter(Boolean),
    shots:[[V(0,.35,1),1,V(0,0,0)],[V(.5,.25,1),.42,V(5.6,0,0)],[V(-.2,.35,1),.45,V(-1.5,0,0)],[V(.2,.55,1),.95,V(0,0,0)]]};};
HEAD.nerve=['A damaged nerve','Calming pain signals','Repairing the myelin','Healthy signalling'];

TYPES.bone=function(G,o){var nodes=[];for(var x=0;x<5;x++)for(var y=0;y<3;y++)for(var z=0;z<3;z++)nodes.push(V(-3.2+x*1.6+(rnd(x*9+y*3+z)-.5)*.9,-.4+y*1.3+(rnd(x+y*7+z*3)-.5)*.7,-1.6+z*1.6+(rnd(x*5+z+y)-.5)*.8));
  var bm=gloss(0xe8dcc6,{r:.5}),E=[];nodes.forEach(function(a,i){nodes.forEach(function(b,j){if(j<=i||a.distanceTo(b)>2.05)return;var len=a.distanceTo(b),m=new T.Mesh(gg('bs',function(){return new T.CylinderGeometry(1,1,1,10);}),bm);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());G.add(m);E.push({m:m,len:len,weak:rnd(i*31+j)<.45});});});
  var NS=[];nodes.forEach(function(n,i){var k=blob(.2,.2,6,i%5,bm,2);k.position.copy(n);G.add(k);NS.push(k);});
  var gate=new T.Mesh(gg('gate',function(){return noisy(new T.BoxGeometry(10,.25,5.2,30,2,14),.06,2,2);}),gloss(0xf09a9a,{op:.5,r:.4}));gate.position.y=-2.6;G.add(gate);var gw=glow(0xffb38a,9,0);gw.position.y=-2.5;G.add(gw);
  var P=[];for(var i=0;i<34;i++){var vd=i<9,m=vd?mol(C.gold,0xffffff,3,.75,i*3,.6):sph(.12,gloss(0xffffff,{e:0xbfd8ff,ei:.5}),12);if(!vd)m.add(glow(0xcfe3ff,.6,.6));G.add(m);P.push({m:m,vd:vd,n:nodes[i%nodes.length],x:(rnd(i)-.5)*8,z:(rnd(i+4)-.5)*4});}
  return {u:function(s,t,c){var den=s<2?0:s===2?ease(t):1;E.forEach(function(e){var r=e.weak?lerp(.025,.13,den):lerp(.07,.14,den);e.m.scale.set(r,e.len,r);});bm.color.setHex(den>.5?0xf5ead6:0xcfc2ae);setE(bm,0x40301a,den*.2);gw.material.opacity=s===1?.35:0;
      P.forEach(function(p,i){if(s===0){p.m.visible=false;return;}p.m.visible=!(p.vd&&s>=2);p.m.rotation.y=c+i;
        if(s===1){var y=p.vd?lerp(-6,-2.6,ease(t*1.5)):lerp(-6,-1.6,ease(t*1.3-.25));p.m.position.set(p.x,y+Math.sin(c*2+i)*.05,p.z);}
        else{var e=s===2?ease(t*1.4-(i%10)*.03):1;p.m.position.set(lerp(p.x,p.n.x,e),lerp(-1.6,p.n.y,e),lerp(p.z,p.n.z,e));}});},
    L:[lab(NS[22],function(s){return s<2?'Porous bone':'Dense bone';},[0,3]),lab(gate,'Gut wall',[1]),lab(P[0].m,o.d3||'Vitamin D3',[1]),lab(P[12].m,o.drug||'Calcium',[1,2])],
    shots:[[V(0,.35,1),1,V(0,.4,0)],[V(.2,-.05,1),.7,V(0,-2,0)],[V(.4,.35,1),.55,V(.5,.6,0)],[V(-.4,.5,1),.95,V(0,.4,0)]]};};
HEAD.bone=['Weak, porous bone','Better calcium absorption','Calcium laid into bone','Stronger bone'];

TYPES.vessel=function(G,o){var mode=o.mode,W=tubeWall(1.75,16,0xc0475a,.24);G.add(W);var F=[],plaque=null,X=[],n=mode==='iron'?20:mode==='platelet'?22:26;
  var rbcG=gg('rbc',function(){var p=[];for(var i=0;i<=16;i++){var u=i/16,r=u*.42,h=.06+.1*Math.pow(Math.sin(u*Math.PI*.95),1)*(u>.35?1:.45);p.push(new T.Vector2(r,h));}for(var j=16;j>=0;j--){var u2=j/16;p.push(new T.Vector2(u2*.42,-(.06+.1*Math.sin(u2*Math.PI*.95)*(u2>.35?1:.45))));}return new T.LatheGeometry(p,28);});
  for(var i=0;i<n;i++){var m;if(mode==='platelet')m=blob(.2,.35,6,i%4,gloss(0xc9b6ff,{e:0x5a3cff,ei:.2}),2);else{m=new T.Mesh(rbcG,gloss(0xf2a0aa,{r:.3}));}
    G.add(m);F.push({m:m,off:rnd(i),y:(rnd(i+2)-.5)*2.1,z:(rnd(i+6)-.5)*2.1,stuck:mode==='platelet'&&i<11});}
  if(mode==='platelet'){plaque=blob(1,.1,3,2,gloss(0xeac46a,{r:.5}),4);plaque.scale.set(2,.8,1.25);plaque.position.set(0,-1.55,0);G.add(plaque);for(var r2=0;r2<8;r2++){var rb=new T.Mesh(rbcG,gloss(0xd0303c,{r:.3}));G.add(rb);F.push({m:rb,off:rnd(r2+40),y:(rnd(r2+41)-.5)*2,z:(rnd(r2+42)-.5)*2,rbc:1});}}
  for(var k=0;k<16;k++){var d=mode==='iron'?sph(.1,gloss(0xd06a1a,{e:0x803000,ei:.6}),10):mol(k%2&&o.two?C.drug2:C.drug,0xffffff,3,.75,k*3,.5);if(mode==='iron')d.add(glow(0xff9a3a,.6,.7));G.add(d);X.push(d);}
  return {u:function(s,t,c){var R=1;if(mode==='widen'){R=s<2?.6+Math.sin(c*3)*.03:s===2?lerp(.6,1,ease(t)):1;W.scale.set(1,R,R);}
      var spd=mode==='widen'?(s<2?.035:.1):.07;
      F.forEach(function(f,i){var u=(c*spd+f.off)%1,x=lerp(-7.6,7.6,u),y=f.y*R*.75,z=f.z*R*.75;
        if(mode==='iron'){f.m.visible=s>=2||i<12;var load=s<2?0:s===2?ease(t*1.4-i*.02):1;f.m.material.color.setRGB(lerp(.95,.8,load),lerp(.63,.1,load),lerp(.67,.16,load));setE(f.m.material,0x550008,load*.25);}
        if(mode==='platelet'&&f.stuck){var free=s<2?0:s===2?ease(t*1.3-i*.04):1,cx=Math.cos(i*1.9)*1.35,cy=-.82+rnd(i)*.55,cz=Math.sin(i*1.9)*.75;if(free<1){x=lerp(cx,x,free);y=lerp(cy,y,free);z=lerp(cz,z,free);}}
        f.m.position.set(x,y,z);f.m.rotation.set(c*.7+i,c*.5+i,Math.sin(c+i));});
      if(plaque){var sh=o.two&&s>=2?lerp(1,.72,s===2?ease(t):1):1;plaque.scale.set(2*sh,.8*sh,1.25*sh);}
      X.forEach(function(d,k){if(s===0){d.visible=false;return;}d.visible=true;d.rotation.y=c+k;
        if(mode==='iron'){var tg=F[k%12].m.position;if(s===1)d.position.set(lerp(-7+k*.9,-6+k*.9,t),lerp(1.7,.4*Math.sin(k),ease(t)),Math.cos(k)*.5);else{d.visible=s===2&&t<.6;d.position.lerp(tg,.15);}}
        else{var tgt=F[k%11].m.position;if(s===1){var u=(c*.1+k/16)%1;d.position.set(lerp(-7.6,7.6,u),Math.sin(k*2)*.8,Math.cos(k*3)*.8);}else d.position.set(tgt.x+.25,tgt.y+.15,tgt.z);}});},
    L:mode==='iron'?[lab(F[2].m,function(s){return s<2?'Pale red cell':'Haemoglobin-rich red cell';},[0,2,3]),lab(X[3],o.drug,[1])]:mode==='platelet'?[lab(plaque,'Plaque',[0,2,3]),lab(F[1].m,function(s){return s<2?'Platelets clumping':'Platelets free';},[0,2]),lab(X[0],o.drug,[1]),o.two?lab(X[1],o.drug2,[1]):null].filter(Boolean):[lab(W,function(s){return s<2?'Narrowed vessel':'Vessel widens';},[0,2,3]),lab(X[2],o.drug,[1])],
    shots:mode==='platelet'?[[V(0,.25,1),.9,V(0,-.3,0)],[V(.4,.3,1),.55,V(-.5,0,0)],[V(.25,.15,1),.38,V(0,-.8,0)],[V(-.3,.4,1),.95,V(0,0,0)]]:[[V(0,.3,1),.95,V(0,0,0)],[V(.4,.3,1),.55,V(-3,0,0)],[V(.3,.2,1),.4,V(0,0,0)],[V(-.3,.45,1),.95,V(0,0,0)]]};};
HEAD.vessel={iron:['Pale, iron-poor red cells','Iron is absorbed','Haemoglobin builds up','More oxygen delivered'],platelet:['A clot is forming','The drug acts on platelets','The clot breaks up','Blood flows freely'],widen:['Narrowed vessels','The drug arrives','Vessels widen','Better blood flow']};

TYPES.tube=function(G,o){var mode=o.mode,col={mucus:0xe8909c,probiotic:0xe58f9a,laxative:0xd98a8a,coat:0xe58f9a,crystal:0xe9d27a,wax:0xe6b48a}[mode]||0xe58f9a;
  var W=tubeWall(1.85,16,col,.26);G.add(W);var A=[],B=[],X=[],ulcer=null,coat=null;
  function wallPos(i,n,x0,x1){var x=lerp(x0,x1,(i+.5)/n),a=(i*2.399)%(Math.PI*2);return V(x,Math.cos(a)*1.45,Math.sin(a)*1.45);}
  if(mode==='probiotic'||mode==='laxative'||mode==='coat'){var vi=new T.InstancedMesh(gg('vil',function(){return new T.CapsuleGeometry(.07,.32,4,8);}),gloss(new T.Color(col).multiplyScalar(.85).getHex(),{r:.4}),180),ob=new T.Object3D();
    for(var v=0;v<180;v++){var a=rnd(v)*Math.PI*2,x=-7.6+rnd(v+3)*15.2;ob.position.set(x,Math.cos(a)*1.66,Math.sin(a)*1.66);ob.lookAt(x,0,0);ob.rotateX(Math.PI/2);ob.updateMatrix();vi.setMatrixAt(v,ob.matrix);}G.add(vi);}
  if(mode==='mucus')for(var i=0;i<10;i++){var m=blob(.55,.25,3,i,gloss(0xc8d86a,{op:.85,r:.2,e:0x4a5a08,ei:.25}),3);m.position.copy(wallPos(i,10,-6,6));m.userData.s=V(1.5,.85,.95);G.add(m);A.push(m);}
  if(mode==='probiotic'){for(var i=0;i<12;i++){var m=blob(.28,.35,7,i%5,gloss(C.bad,{e:0x600000,ei:.35}),2);m.position.copy(wallPos(i,12,-6.5,6.5));G.add(m);A.push(m);}for(var j=0;j<14;j++){var gm=caps(.15,.42,gloss(C.good,{e:0x0a5020,ei:.35}));gm.add(glow(C.good,.7,.35));G.add(gm);B.push({m:gm,tg:wallPos(j,14,-6.5,6.5).multiplyScalar(.98)});}}
  if(mode==='laxative')for(var i=0;i<4;i++){var m=blob(.85,.18,2.5,i,gloss(C.brown,{r:.7}),4);m.scale.set(1.3,1,1);G.add(m);A.push({m:m,off:i/4});}
  if(mode==='coat'){ulcer=blob(1,.15,3,3,mat(0xd81b3a,{e:0x8a0010,ei:.6,r:.6}),3);ulcer.scale.set(1.6,.12,.9);ulcer.position.set(0,-1.62,0);G.add(ulcer);var ug=glow(0xff2040,3.5,.5);ug.position.set(0,-1.4,0);G.add(ug);ulcer.userData.g=ug;
    coat=sph(1,gloss(0xe8fff6,{op:.55,r:.1,e:0x40e0b0,ei:.3}),32);coat.position.set(0,-1.62,0);G.add(coat);}
  if(mode==='crystal')for(var i=0;i<9;i++){var m=new T.Mesh(gg('cr',function(){return new T.OctahedronGeometry(.4,0);}),new T.MeshPhysicalMaterial({color:0xfff6d0,roughness:.05,metalness:.1,clearcoat:1,envMap:ENV,envMapIntensity:1.6}));m.position.copy(wallPos(i,9,-6,6));G.add(m);A.push(m);}
  if(mode==='wax')for(var i=0;i<12;i++){var m=blob(.55,.2,4,i%4,gloss(0xb5762f,{r:.6}),3),p=V(1+(rnd(i)-.5)*1.2,(rnd(i+3)-.5)*1.9,(rnd(i+6)-.5)*1.9);m.position.copy(p);G.add(m);A.push({m:m,p:p});}
  for(var k=0;k<36;k++){var c0=mode==='crystal'&&k<18?C.bad:(mode==='laxative'?C.blue:(mode==='wax'?0xf2b33d:(mode==='coat'?C.yellow:0xffffff))),d=sph(k<18&&mode!=='mucus'&&mode!=='probiotic'?.11:.09,mat(c0,{e:c0,ei:.6}),10);d.add(glow(c0,.55,.5));G.add(d);X.push({m:d,off:rnd(k),y:(rnd(k+1)-.5)*2.2,z:(rnd(k+2)-.5)*2.2});}
  var D=[];for(var q=0;q<12;q++){var dm=mol(C.drug,0xffffff,4,.8,q*5,.5);G.add(dm);D.push(dm);}
  return {u:function(s,t,c){var R=1;if(mode==='mucus'&&o.widen){R=s<2?.72:s===2?lerp(.72,1,ease(t)):1;W.scale.set(1,R,R);}
      D.forEach(function(d,q){var vis=mode==='coat'?s===1:s===1||(s===2&&t<.4);d.visible=vis;d.rotation.y=c+q;var u=(c*.12+q/12)%1;d.position.set(lerp(-7.6,7.6,u),Math.sin(q*1.7)*.9*R,Math.cos(q*2.3)*.9*R);});
      if(mode==='mucus')A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.2-i*.03):0,sc=m.userData.s;m.visible=k>.02;m.scale.set(sc.x*Math.max(k,.01),sc.y*Math.max(k,.01),sc.z*Math.max(k,.01));m.rotation.y=Math.sin(c+i)*.1;});
      if(mode==='probiotic'){A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.3-i*.03):0;m.visible=k>.02;m.scale.setScalar(Math.max(.01,k));m.rotation.set(c+i,c,0);});
        B.forEach(function(b,j){if(s===0){b.m.visible=false;return;}b.m.visible=true;var u=(c*.1+j/14)%1,free=V(lerp(-7.6,7.6,u),Math.sin(j)*.8,Math.cos(j)*.8),e=s===1?0:s===2?ease(t*1.3-j*.03):1;b.m.position.lerpVectors(free,b.tg,e);b.m.rotation.set(c+j,j,0);});}
      if(mode==='laxative')A.forEach(function(a,i){var soft=s<2?0:s===2?ease(t):1,u=(c*lerp(.012,.07,soft)+a.off)%1;a.m.position.set(lerp(-7,7,u),-.35+Math.sin(i)*.3,Math.cos(i*2)*.3);var k=lerp(1,1.22,soft);a.m.scale.set(1.3*k,k,k);a.m.material.color.setRGB(lerp(.42,.66,soft),lerp(.25,.45,soft),lerp(.13,.26,soft));a.m.rotation.x=c*lerp(.05,.4,soft);});
      if(mode==='coat'){var k=s===0?0:s===1?ease(t):1;coat.visible=k>.02;coat.scale.set(1.75*k+.01,.3*k+.01,1.05*k+.01);ulcer.userData.g.material.opacity=s>=3?.1:.5+.2*Math.sin(c*5);}
      if(mode==='crystal')A.forEach(function(m,i){var k=s<2?1:s===2?1-ease(t*1.3-i*.04)*.85:.15;m.scale.setScalar(k);m.rotation.set(c*.3+i,c*.2,0);});
      if(mode==='wax')A.forEach(function(a,i){var e=s<2?0:s===2?ease(t*1.2-i*.03):1;a.m.position.set(a.p.x+e*(3+rnd(i)*4),a.p.y*(1-e*.3),a.p.z*(1-e*.3));a.m.scale.setScalar(Math.max(.01,1-e*.7));a.m.visible=a.m.position.x<7.6;});
      X.forEach(function(x,k){var u=(c*.15+x.off)%1,px=lerp(-7.6,7.6,u),py=x.y*R*.75,pz=x.z*R*.75,vis=true;
        if(mode==='mucus'){if(s<2)px=lerp(-7.6,-1,u);}else if(mode==='probiotic')vis=false;
        else if(mode==='laxative'){vis=s>=1;if(s===1){var a=k*2.4,e=ease(t*1.3-x.off*.3);px=lerp(-6,6,x.off);py=Math.cos(a)*lerp(1.75,.6,e);pz=Math.sin(a)*lerp(1.75,.6,e);}}
        else if(mode==='coat'){vis=k<20;var h=Math.abs(Math.sin(c*1.6+k));px=(rnd(k)-.5)*3;pz=(rnd(k+5)-.5)*1.6;py=s>=2?-1.1+h*1.6:-1.55+h*1.9;}
        else if(mode==='crystal'){vis=k<18?(s<2||(s===2&&t<rnd(k))):s>=1;}
        else if(mode==='wax'){vis=s===1||s===2;px=lerp(-7.6,1,u);}
        x.m.visible=vis;x.m.position.set(px,py,pz);});},
    L:(function(){return ({mucus:function(){return [lab(A[4],'Thick mucus',[0,1]),lab(D[3],o.drug,[1]),lab(X[2].m,'Air flow',[3])];},probiotic:function(){return [lab(A[5],'Harmful microbes',[0,1]),lab(B[4].m,'Good bacteria',[1,2,3])];},laxative:function(){return [lab(A[0].m,function(s){return s<2?'Hard stool':'Soft stool';},[0,2,3]),lab(X[4].m,'Water',[1])];},
      coat:function(){return [lab(ulcer,'Ulcer',[0]),lab(X[1].m,'Acid',[0,2]),lab(coat,'Protective layer',[1,2,3])];},crystal:function(){return [lab(A[3],'Crystals',[0,2]),lab(X[3].m,'Acid (H+)',[0]),lab(D[2],o.drug,[1])];},wax:function(){return [lab(A[0].m,'Ear wax plug',[0,2]),lab(X[3].m,'Drops',[1])];}})[mode]();})(),
    shots:mode==='coat'?[[V(0,.55,1),.8,V(0,-1,0)],[V(.3,.5,1),.45,V(0,-1.2,0)],[V(.2,.35,1),.4,V(0,-1.2,0)],[V(-.3,.5,1),.85,V(0,0,0)]]:[[V(0,.3,1),.95,V(0,0,0)],[V(.45,.25,1),.55,V(-2.5,0,0)],[V(.3,.3,1),.45,V(1,0,0)],[V(-.35,.4,1),.95,V(0,0,0)]]};};
HEAD.tube={mucus:['A blocked airway','The drug arrives','Mucus breaks up','A clear airway'],probiotic:['Disturbed flora','Good bacteria arrive','They take over','A balanced gut'],laxative:['Hard, slow stool','Water is drawn in','Stool softens','Easy passage'],coat:['Acid attacks the ulcer','A protective coat forms','Acid is kept away','Pain relief'],crystal:['Acidic urine','Citrate arrives','Crystals dissolve','Comfortable urination'],wax:['A wax blockage','Drops seep in','Wax breaks up','A clear ear canal']};

TYPES.cells=function(G,o){var mode=o.mode,base=new T.Color({liver:0x8f6155,bile:0x8f6155,insulin:0xd9a6b5,lining:0xf2c4cc}[mode]),ok=new T.Color({liver:0xe8906a,bile:0xe8906a,insulin:0xf5c2cf,lining:0xe0607a}[mode]),N=60;
  var IM=new T.InstancedMesh(gg('cel',function(){return noisy(new T.SphereGeometry(.56,24,16),.08,4,3);}),gloss(0xffffff,{r:.35}),N),NU=new T.InstancedMesh(gg('nuc',function(){return new T.SphereGeometry(.18,12,9);}),gloss(0x5a3a8a,{r:.3}),N),ob=new T.Object3D(),pos=[],col=new T.Color();
  for(var r=0;r<6;r++)for(var q=0;q<10;q++){pos.push(V(-4.7+q*1.0+(r%2)*.5,0,-2.6+r*.87));}
  G.add(IM);G.add(NU);var Hgt=[];for(var i=0;i<N;i++)Hgt.push(.5);
  function place(){for(var i=0;i<N;i++){var h=Hgt[i];ob.position.set(pos[i].x,h*.5,pos[i].z);ob.scale.set(1,h,1);ob.rotation.set(0,i,0);ob.updateMatrix();IM.setMatrixAt(i,ob.matrix);ob.position.y=h*.5+h*.28;ob.scale.setScalar(1);ob.updateMatrix();NU.setMatrixAt(i,ob.matrix);}IM.instanceMatrix.needsUpdate=true;NU.instanceMatrix.needsUpdate=true;}
  var P=[],D=[];for(var i=0;i<30;i++){var c0=mode==='insulin'?(i<18?C.blue:C.gold):(mode==='lining'?C.gold:(mode==='bile'?0x7a9a2a:0xa66dff)),m2=sph(.12,mat(c0,{e:c0,ei:.6}),10);m2.add(glow(c0,.6,.55));G.add(m2);P.push({m:m2,off:rnd(i),x:(rnd(i+1)-.5)*9,z:(rnd(i+2)-.5)*5});}
  for(var k=0;k<12;k++){var d=mol(C.drug,0xffffff,4,.8,k*7,.5);G.add(d);D.push({m:d,i:(k*7)%N});}
  var emb=null;if(mode==='lining'&&o.embryo){emb=blob(.45,.06,6,2,gloss(0xfff0e0,{e:0xffb070,ei:.25}),3);emb.add(glow(0xffd0a0,1.8,.5));G.add(emb);}
  var anchor=new T.Object3D();anchor.position.set(0,.6,0);G.add(anchor);
  return {u:function(s,t,c){var heal=s<2?0:s===2?ease(t):1;
      for(var i=0;i<N;i++){var h=mode==='lining'?lerp(.35,1.45,heal)+(s===0?Math.sin(c*3+i)*.05:0):.55+Math.sin(c*1.5+i)*.02;Hgt[i]=h;col.copy(base).lerp(ok,heal);if(mode==='insulin'&&(s===1||s===2))col.lerp(new T.Color(C.drug),(s===1?ease(t):1-t)*.25);IM.setColorAt(i,col);}
      IM.instanceColor.needsUpdate=true;place();anchor.position.y=Hgt[0]+.2;
      D.forEach(function(d){d.m.visible=s===1||(s===2&&t<.5);var tg=pos[d.i];d.m.rotation.y=c;d.m.position.set(tg.x,lerp(4,Hgt[d.i]+.35,s===1?ease(t*1.4-d.i*.01):1),tg.z);});
      P.forEach(function(p,i){var m=p.m;
        if(mode==='liver'){m.visible=s<2||(s===2&&rnd(i)>t);m.position.set(p.x+Math.sin(c+i)*.3,.9+Math.abs(Math.sin(c*1.2+i))*1.5,p.z);}
        else if(mode==='bile'){var row=(i%5)*1.04-2.1;m.visible=true;m.position.set(lerp(-5,5,(c*(s<2?.02:.12)+p.off)%1),.75,row+.43);m.material.color.setHex(s<2?0x6a8a2a:C.gold);setE(m.material,s<2?0x223300:C.gold,s<2?.2:.7);}
        else if(mode==='insulin'){if(i<18){var gone=s<2?0:s===2?ease(t*1.3-rnd(i)*.4):1;m.visible=gone<.98;m.position.set(p.x,lerp(1.4+Math.abs(Math.sin(c+i))*1.6,.4,gone),p.z);}
          else{m.visible=s>=2;var e=s===2?ease(t*1.2-(i-18)*.03):1;m.position.set(p.x*.6,lerp(.5,2.6,e)+Math.sin(c*2+i)*.1,p.z*.6);}}
        else if(mode==='lining'){m.visible=s===1||s===2;m.position.set(p.x,lerp(3.8,Hgt[0]+.3,s===1?ease(t*1.3-p.off*.3):1),p.z);}});
      if(emb){emb.visible=s===3;emb.position.set(0,lerp(3.5,Hgt[0]+.5,ease(t*1.5)),0);}},
    L:{liver:[lab(anchor,function(s){return s<2?'Stressed liver cells':'Healthy liver cells';},[0,2,3]),lab(P[2].m,'Toxins',[0,1]),lab(D[0].m,o.drug,[1])],bile:[lab(P[1].m,function(s){return s<2?'Sluggish bile':'Bile flowing';},[0,2,3]),lab(D[0].m,o.drug,[1])],
      insulin:[lab(P[1].m,'Glucose',[0,1]),lab(D[0].m,o.drug,[1]),lab(P[20].m,'Insulin',[2,3]),lab(anchor,'Pancreatic β-cells',[0,1])],lining:[lab(anchor,function(s){return s<2?'Thin lining':'Mature lining';},[0,2,3]),lab(D[0].m,o.drug,[1]),emb?lab(emb,'Embryo',[3]):null].filter(Boolean)}[mode],
    shots:[[V(0,.75,1),.9,V(0,0,0)],[V(.4,.55,1),.6,V(-1,.5,0)],[V(.3,.35,1),.45,V(0,.6,0)],[V(-.35,.7,1),.9,V(0,.3,0)]]};};
HEAD.cells={liver:['Stressed liver cells','Protection arrives','Toxins are cleared','A healthier liver'],bile:['Sluggish, toxic bile','UDCA arrives','Bile flows again','Liver cells protected'],insulin:['High blood glucose','The drug acts on β-cells','Insulin is released','Glucose comes down'],lining:['A thin lining','The hormone arrives','The lining builds up','Ready and stable']};

TYPES.kidney=function(G,o){var N=tubeWall(1.1,15,0xe9d27a,.3);N.position.y=-1;G.add(N);var Vs=tubeWall(.8,15,0xc0475a,.3);Vs.position.y=1.7;G.add(Vs);
  var xs=[-4,-1.3,1.3,4],TR=[],D=[];xs.forEach(function(x,i){var tm=gloss(0x8f7dff,{e:0x2b1d8a,ei:.25}),b=bundle(5,.28,1.1,tm,.06);b.position.set(x,.35,0);G.add(b);TR.push({b:b,m:tm});var d=mol(C.drug,0xffffff,5,.9,i*7+2,.5);G.add(d);D.push(d);});
  var drop=blob(.9,.05,3,1,gloss(0xf5e27a,{op:.55}),3);drop.position.set(8,-1,0);drop.scale.set(.6,1,1);G.add(drop);
  var P=[];for(var i=0;i<34;i++){var c0=o.mode==='sglt2'?C.blue:(i%2?C.yellow:0x9fe8ff),m=sph(.12,mat(c0,{e:c0,ei:.6}),10);m.add(glow(c0,.6,.55));G.add(m);P.push({m:m,off:rnd(i),tr:i%4,z:(rnd(i+3)-.5)*1.2,y:(rnd(i+5)-.5)*1.2});}
  return {u:function(s,t,c){var blocked=s>=2||(s===1&&t>.8),outN=0;
      D.forEach(function(d,i){d.visible=s>=1;d.position.set(xs[i],s===1?lerp(3.8,1.05,ease(t*1.4-i*.08)):1.05,0);d.rotation.y=c+i;});
      TR.forEach(function(q){setE(q.m,blocked?C.drug2:0x2b1d8a,blocked?.3:.25);});
      P.forEach(function(p){var u=(c*.1+p.off)%1,x=lerp(-7.3,7.3,u),tx=xs[p.tr],y=-1+p.y*.6,z=p.z*.6;
        if(!blocked&&x>tx){var k=cl((x-tx)/1.4);y=lerp(y,1.7,ease(k));}else if(blocked&&x>6.4)outN++;p.m.position.set(x,y,z);});
      drop.scale.set(.6,blocked?lerp(.6,1.3,cl(outN/10)):.6,blocked?1.15:.9);},
    L:[lab(N,'Kidney tubule',[0]),lab(Vs,'Blood',[0]),lab(TR[1].b,o.mode==='sglt2'?'SGLT2 transporter':'Na-K-2Cl pump',[0,1,2]),lab(D[2],o.drug,[1,2]),lab(drop,'Urine',[2,3])],
    shots:[[V(0,.3,1),.95,V(0,.3,0)],[V(.4,.3,1),.5,V(-1.3,.4,0)],[V(.35,.2,1),.5,V(4,0,0)],[V(-.35,.45,1),.95,V(0,.3,0)]]};};
HEAD.kidney={sglt2:['Glucose is reabsorbed','The drug arrives','Glucose leaves in urine','The result'],diuretic:['Salt and water are held','The drug arrives','Salt and water are flushed','Less swelling']};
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

var FX={'rejudeep-nt':'Pain ↓  ·  Nerve repair ↑','deepcharge':'Oxidative stress ↓  ·  Energy ↑','deepcharge-syp':'Energy ↑  ·  Recovery ↑','deepcharge-m':'Stamina ↑','deepcharge-q':'Sperm quality ↑',
 'd-calup':'Bone strength ↑','d-calup-forte':'Bone density ↑','deep-d3-nano':'Vitamin D ↑','cazodep-xt':'Haemoglobin ↑','cazodep-syp':'Haemoglobin ↑','floradeep':'Healthy flora ↑','acidlow-dsr':'Acid ↓  ·  Reflux ↓',
 'deepacid-o':'Pain ↓  ·  Healing ↑','stoolday':'Regular, easy motion','stoolday-plus':'Easy evacuation','uroslate':'Burning ↓','deepoliv':'Liver health ↑','ursodeep':'Bile flow ↑','dhpl-650':'Fever ↓  ·  Pain ↓','dhpl-1000':'Fever ↓  ·  Pain ↓',
 'caremon-lc':'Allergy symptoms ↓','caremon-xt':'Mucus ↓  ·  Airway ↑','pulmodeep':'Mucus ↓  ·  Breathing ↑','caremon-cp':'Congestion ↓','fondastop-c':'Infection ↓  ·  Itch ↓','gidstop':'Vertigo ↓','wax-aura':'Wax cleared',
 'dhpl-fol':'Homocysteine ↓','dobudeep-sr':'Pregnancy supported','dhpl-let':'Ovulation ↑','dhpl-e2':'Endometrium ↑','gliplite':'Blood glucose ↓','metvilda':'Blood glucose ↓','vogdeep-r':'Post-meal sugar ↓','dg-turn-m':'Glucose ↓  ·  Weight ↓',
 'toriflow-s':'Edema ↓','deepmet-xl':'Heart rate ↓  ·  BP ↓','nicodeep':'Angina attacks ↓','rosedeep-gold':'Clot risk ↓  ·  LDL ↓','ticodeep-90':'Clot risk ↓','prosartan':'BP ↓','prosartan-h':'BP ↓↓','creatlog':'Urea ↓','tosles':'BP ↓  ·  Edema ↓'};
function fxOf(id,p){if(FX[id])return FX[id];if(p.type==='bacteria')return 'Infection cleared';if(p.type==='enzyme'&&/COX/.test(p.o.enz))return 'Pain ↓  ·  Swelling ↓';return '';}
function headOf(p){var h=HEAD[p.type];if(p.type==='enzyme'&&p.o.mode==='assist')h=HEAD.enzymeA;if(h&&!Array.isArray(h))h=h[p.o.mode];return h||['','','',''];}

/* ---------------- runtime: one shared renderer ---------------- */
var R=null,scene,cam,root,raf=0,running=false,cur=null,DUR=6000,dust=null;
function buildEnv(){try{var es=new T.Scene(),g=new T.SphereGeometry(20,32,16),cols=[],p=g.attributes.position,c=new T.Color();
    for(var i=0;i<p.count;i++){var y=p.getY(i)/20;if(y>0)c.setRGB(lerp(.10,.75,y),lerp(.14,.85,y),lerp(.24,1,y));else c.setRGB(lerp(.10,.35,-y),lerp(.14,.12,-y),lerp(.24,.2,-y));cols.push(c.r,c.g,c.b);}
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3));es.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
    var pa=new T.Mesh(new T.PlaneGeometry(14,6),new T.MeshBasicMaterial({color:0xffffff}));pa.position.set(0,15,4);pa.lookAt(0,0,0);es.add(pa);
    var pb=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({color:0xff7aa6}));pb.position.set(-15,2,-6);pb.lookAt(0,0,0);es.add(pb);
    var pc=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({color:0x6ad0ff}));pc.position.set(15,4,-4);pc.lookAt(0,0,0);es.add(pc);
    var pm=new T.PMREMGenerator(R);ENV=pm.fromScene(es,.02).texture;pm.dispose();}catch(e){ENV=null;}}
function ensure(){if(R)return true;try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){return false;}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.setClearColor(0x000000,0);
  scene=new T.Scene();scene.fog=new T.Fog(0x0c1626,18,40);cam=new T.PerspectiveCamera(38,1,.1,120);buildEnv();
  scene.add(new T.HemisphereLight(0xcfe3ff,0x2a1630,.55));var k=new T.DirectionalLight(0xfff4e8,1.25);k.position.set(5,10,7);scene.add(k);var rim=new T.DirectionalLight(0xff7aa6,.8);rim.position.set(-7,3,-8);scene.add(rim);var f=new T.DirectionalLight(0x6ad0ff,.45);f.position.set(8,-2,-4);scene.add(f);
  var dg=new T.BufferGeometry(),dp=[];for(var i=0;i<260;i++)dp.push((rnd(i)-.5)*34,(rnd(i+500)-.5)*18,(rnd(i+900)-.5)*22-4);dg.setAttribute('position',new T.Float32BufferAttribute(dp,3));
  dust=new T.Points(dg,new T.PointsMaterial({size:.14,map:glowTex(),color:0x7fb2ff,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));scene.add(dust);return true;}
function clear(){if(root){scene.remove(root);root.traverse(function(o){if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){m.dispose();});}if(o.geometry&&!o.geometry._shared&&o.isInstancedMesh)o.dispose&&o.dispose();});root=null;}}
var tv=null;
function mount(el,id,ui){var p=MOA[id];if(!p)return false;if(!ensure())return false;stop();clear();tv=tv||V(0,0,0);
  root=new T.Group();var res=TYPES[p.type](root,p.o);scene.add(root);
  el.appendChild(R.domElement);R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  var ov=el.querySelector('.moa-ov');if(ov)ov.remove();ov=document.createElement('div');ov.className='moa-ov';el.appendChild(ov);
  var H=headOf(p),fx=fxOf(id,p);ov.innerHTML='<div class="moa-cap"><small></small><b></b></div><div class="moa-fx">'+fx.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>';
  var capS=ov.querySelector('.moa-cap small'),capB=ov.querySelector('.moa-cap b'),fxEl=ov.querySelector('.moa-fx');
  var LB=(res.L||[]).map(function(l){var d=document.createElement('div');d.className='moa-lbl';d.innerHTML='<span></span>';ov.appendChild(d);return {l:l,d:d,sp:d.firstChild,txt:null};});
  var st={t:0,c:0,play:true,last:performance.now(),yaw:0,pitch:0,drag:null,step:-1,far:15,w:1,h:1};
  function size(){var w=el.clientWidth||600,h=el.clientHeight||400;st.w=w;st.h=h;R.setSize(w,h,false);cam.aspect=w/h;var half=(WID[p.type]||14)/2,tn=Math.tan(19*Math.PI/180);st.far=Math.max(11,half*.95/(tn*cam.aspect),half*.78/tn);scene.fog.near=st.far*.9;scene.fog.far=st.far*2.4;cam.updateProjectionMatrix();}
  size();var ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(el);
  var cv=R.domElement;cv.onpointerdown=function(e){st.drag=[e.clientX,e.clientY,st.yaw,st.pitch];try{cv.setPointerCapture(e.pointerId);}catch(x){}};
  cv.onpointermove=function(e){if(!st.drag)return;st.yaw=st.drag[2]-(e.clientX-st.drag[0])*.007;st.pitch=Math.max(-.5,Math.min(.6,st.drag[3]+(e.clientY-st.drag[1])*.005));};
  cv.onpointerup=cv.onpointercancel=function(){st.drag=null;};
  var n=p.steps.length,shots=res.shots,D0=V(0,0,0),D1=V(0,0,0),T0=V(0,0,0),T1=V(0,0,0),dir=V(0,0,0),tgt=V(0,0,0),up=V(0,1,0);
  cur={id:id,st:st,ui:ui,ro:ro,n:n,frame:null};
  function frame(now){if(!running)return;var dt=Math.max(0,Math.min(.05,(now-st.last)/1000));st.last=now;st.c+=dt;if(st.play)st.t+=dt*1000;
    var total=DUR*n,s,f;if(st.play){var tt=st.t%total;s=Math.floor(tt/DUR);f=(tt%DUR)/DUR;}else{s=Math.min(n-1,Math.floor(st.t/DUR));f=Math.min(.999,(st.t-s*DUR)/DUR);}
    if(s!==st.step){st.step=s;if(ui&&ui.onStep)ui.onStep(s);capS.textContent='Step '+(s+1)+' of '+n;capB.textContent=H[s]||'';fxEl.classList.toggle('on',s===n-1&&!!fx);}
    if(ui&&ui.onProg)ui.onProg(f);
    var a=shots[(s+n-1)%n],b=shots[s],k=ease(cl(f/.4));D0.copy(a[0]).normalize();D1.copy(b[0]).normalize();dir.copy(D0).lerp(D1,k).normalize();T0.copy(a[2]);T1.copy(b[2]);tgt.copy(T0).lerp(T1,k);var dist=lerp(a[1],b[1],k)*st.far;
    if(!st.drag){st.yaw*=.985;st.pitch*=.985;}dir.applyAxisAngle(up,st.yaw+Math.sin(st.c*.25)*.07);var right=V(0,0,0).crossVectors(up,dir).normalize();dir.applyAxisAngle(right,-st.pitch).normalize();
    cam.position.copy(tgt).addScaledVector(dir,dist);cam.lookAt(tgt);if(dust)dust.rotation.y=st.c*.01;
    try{res.u(s,f,st.c);}catch(e){console.error(e);}
    root.updateMatrixWorld(true);
    LB.forEach(function(L){var o=typeof L.l.o==='function'?L.l.o():L.l.o,show=!!o&&L.l.s.indexOf(s)>=0;if(show){var q=o;while(q){if(!q.visible){show=false;break;}q=q.parent;}}
      if(show){o.getWorldPosition(tv);tv.y+=.55;tv.project(cam);if(tv.z>1||Math.abs(tv.x)>.96||tv.y>.9||tv.y<-.96)show=false;else L.d.style.transform='translate('+((tv.x*.5+.5)*st.w).toFixed(1)+'px,'+((-tv.y*.5+.5)*st.h).toFixed(1)+'px)';}
      L.d.classList.toggle('on',show);if(show){var tx=typeof L.l.t==='function'?L.l.t(s):L.l.t;if(tx!==L.txt){L.txt=tx;L.sp.textContent=tx||'';}}});
    R.render(scene,cam);
    if(!st.q){st.fa=(st.fa||0)+1;st.ft=(st.ft||0)+(now-(st.pn||now));st.pn=now;if(st.fa>=90){if(st.ft/st.fa>40&&R.getPixelRatio()>1){R.setPixelRatio(1);size();}st.q=1;}}
    raf=requestAnimationFrame(frame);}
  cur.frame=frame;running=true;raf=requestAnimationFrame(frame);return true;}
function stop(){running=false;cancelAnimationFrame(raf);if(cur&&cur.ro)cur.ro.disconnect();}
function unmount(){stop();clear();if(R&&R.domElement.parentNode){var ov=R.domElement.parentNode.querySelector('.moa-ov');if(ov)ov.remove();R.domElement.parentNode.removeChild(R.domElement);}cur=null;}
function go(s){if(!cur)return;cur.st.t=s*DUR+1;cur.st.step=-1;}
function toggle(){if(!cur)return true;cur.st.play=!cur.st.play;if(cur.st.play)cur.st.last=performance.now();return cur.st.play;}
document.addEventListener('visibilitychange',function(){if(!cur)return;if(document.hidden){running=false;cancelAnimationFrame(raf);}else if(!running&&cur.frame){running=true;cur.st.last=performance.now();raf=requestAnimationFrame(cur.frame);}});
window.MOA={has:function(id){return !!MOA[id];},data:function(id){return MOA[id];},legend:function(){return [];},fx:function(id){return MOA[id]?fxOf(id,MOA[id]):'';},mount:mount,unmount:unmount,go:go,toggle:toggle,
  playing:function(){return !!(cur&&cur.st.play);},current:function(){return cur?cur.id:null;},ids:function(){return Object.keys(MOA);}};
})();
