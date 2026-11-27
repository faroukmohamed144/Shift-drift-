
let cur=null,curI=-1,from=null;
const holder=new THREE.Group();S.add(holder);
const hotEl=document.getElementById('hots');
function dispose(o){if(o.userData.glb)return;o.traverse(c=>{if(c.geometry)c.geometry.dispose()})}
function make(i){hotspots.length=0;const b=M[i].b;const G=b.t==='van2'?buildVan2(b):b.t==='cab2'?buildTruck2(b):b.t==='van'?buildVan(b):buildTruck(b);
 const bb=new THREE.Box3().setFromObject(G);const c=bb.getCenter(new THREE.Vector3());G.position.set(-c.x,0,-c.z);
 hotspots.forEach(h=>{h[1].x-=c.x;h[1].z-=c.z});
 const wheels=[],lamps=[];G.traverse(o=>{if(o.userData.wheel)wheels.push(o);if(o.userData.lamp)lamps.push(o)});
 const body=new THREE.Group();body.add(G);
 const wrap=new THREE.Group();wrap.add(body);
 wrap.userData={len:bb.max.x-bb.min.x,h:bb.max.y,hs:hotspots.map(h=>[h[0],h[1].clone()]),wheels,lamps,body,x:0,v:0,mode:'in',t:0};
 return wrap}
/* v9: models built in Blender (site/blender/truck.py), one GLB per model, meshopt-compressed.
   The code-built model above stays as the fallback if a file can't load. */
const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),glbs={},emiss=new Map();
/* v11: Meshy models made from the factory photos (by Claude chat, approved by Farouk). Only these models;
   the rest (T double cab, C 13000, EV V7, microbus 19) keep the photo-front build until we have their own. */
const M3D={w:'m3d-w',t:'m3d-t',c10:'m3d-c10',e:'m3d-e',v:'m3d-v',m15:'m3d-m15'};
const loadEl=document.getElementById('gload');
function loadGLB(id){if(!M3D[id])return Promise.resolve(null);return glbs[id]??=gltf.loadAsync(SD.pub+M3D[id]+'.glb').then(g=>g.scene).catch(()=>null)}
function fromGLB(i,src){const b=M[i].b,G=new THREE.Group(),inner=src.clone(true);G.add(inner);
 inner.rotation.y=Math.PI;inner.updateMatrixWorld(true);{const b0=new THREE.Box3().setFromObject(inner,true),k=b.L/(b0.max.x-b0.min.x);inner.scale.multiplyScalar(k)}
 G.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const mt=o.material;if(mt.transparent)mt.depthWrite=false;if(mt.emissive&&mt.emissiveIntensity>0&&mt.emissive.getHex()&&!emiss.has(mt))emiss.set(mt,mt.emissiveIntensity)});
 G.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(G,true);
 const wheels=[],lamps=[];G.traverse(o=>{if(/^wheel_/.test(o.name)){const wb=new THREE.Box3().setFromObject(o,true);o.userData.wheel=Math.max(.2,(wb.max.y-wb.min.y)/2);wheels.push(o)}});
 const lens=G.getObjectByName('lamp_lens');if(lens){const lb=new THREE.Box3().setFromObject(lens,true),y=(lb.min.y+lb.max.y)/2,x=lb.max.x+.04;[lb.min.z+.14,lb.max.z-.14].forEach(z=>{const g=glow(x,y,z,.42);G.add(g);lamps.push(g)})}
 const c=bb.getCenter(new THREE.Vector3());G.position.set(-c.x,-bb.min.y,-c.z);
 const fx=bb.max.x-c.x,z=bb.max.z-c.z,top=bb.max.y-bb.min.y,len=bb.max.x-bb.min.x,van=b.t==='van2';
 const hs=[['الكابينة',new THREE.Vector3(fx-(van?1.3:.75),top-(van?.6:.4),z)],['الموتور',new THREE.Vector3(fx-(van?.5:1.1),van?.8:1.0,z)]];
 hs.push([van?(b.bus?'كراسي الركاب':b.ev?'بطارية 53.58 ك.و.س':'صندوق البضاعة'):M[i].s[0][0]+' '+M[i].s[0][1],new THREE.Vector3(fx-len*.68,van?top-.5:1.2,z)]);
 const body=new THREE.Group();body.add(G);const wrap=new THREE.Group();wrap.add(body);
 wrap.userData={len,h:top,hs,wheels,lamps,body,x:0,v:0,mode:'in',t:0,glb:true};return wrap}
function renderHots(){hotEl.innerHTML=(cur?cur.userData.hs:[]).map((h,k)=>`<div class="hot" data-k="${k}"><button type="button" aria-label="${h[0]}"></button><span>${h[0]}</span></div>`).join('')}
hotEl.addEventListener('click',e=>{const d=e.target.closest('.hot');if(!d)return;const o=d.classList.contains('open');hotEl.querySelectorAll('.hot').forEach(x=>x.classList.remove('open'));if(!o)d.classList.add('open')});
const camGoal=new THREE.Vector3(),tgtGoal=new THREE.Vector3();let camT=1,baseD=10;
function fitDist(u){const asp=cv.clientWidth/Math.max(1,cv.clientHeight),f=2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2));
 return Math.max(u.len*1.25/(f*asp),u.h*2.3/f,mobile?6:8)*(mobile?1.16:1.38)}
function frameCam(first){if(!cur)return;const u=cur.userData;const d=fitDist(u);baseD=d;tgtGoal.set(0,u.h*.5,0);
 ctl.minDistance=d*.42;ctl.maxDistance=d*1.35;
 const dir=first?new THREE.Vector3(1,.32,.5).normalize():cam.position.clone().sub(ctl.target).setY(0).normalize().setY(.32).normalize();
 camGoal.copy(dir).multiplyScalar(d).add(tgtGoal);if(first){cam.position.copy(camGoal);ctl.target.copy(tgtGoal);camT=1}else camT=0}

/* drive-in: the new truck rolls in from behind the stage and brakes on its mark; the old one drives off */
let setTok=0;
async function set(i){if(i===curI)return;curI=i;const tok=++setTok;
 if(M3D[M[i].id]&&!glbs[M[i].id]&&loadEl)loadEl.hidden=false;
 const src=await loadGLB(M[i].id);if(loadEl)loadEl.hidden=true;if(tok!==setTok)return;
 if(cur){if(from&&from!==cur){holder.remove(from)}from=cur;from.userData.mode='out';from.userData.t=0}
 cur=src?fromGLB(i,src):make(i);const u=cur.userData;u.x=still?0:-(u.len*1.2+9);u.mode=still?'park':'in';u.t=0;cur.position.x=u.x;applyNight(cur);
 holder.add(cur);renderHots();frameCam(!from);scanT=0;ringM.opacity=1;ring.scale.setScalar(.8)}
function roll(m,dx){m.userData.wheels.forEach(w=>{w.rotation.z-=dx/w.userData.wheel})}
function step(m,dt){const u=m.userData;
 if(u.mode==='in'){u.t+=dt;const T=1.7,k=Math.min(1,u.t/T),e=1-Math.pow(1-k,3);const nx=u.x0??(u.x0=u.x);const x=nx*(1-e);roll(m,x-m.position.x);m.position.x=x;
  u.body.rotation.z=-Math.sin(k*Math.PI)*.012;
  if(k>=1){u.mode='brake';u.t=0}}
 else if(u.mode==='brake'){u.t+=dt;u.body.rotation.z=Math.sin(u.t*9)*Math.exp(-u.t*4.5)*.028;if(u.t>1.2){u.mode='park';u.body.rotation.z=0}}
 else if(u.mode==='out'){u.t+=dt;const a=u.t*u.t*9;const x=a;roll(m,x-m.position.x);m.position.x=x;u.body.rotation.z=Math.min(.02,u.t*.05);
  if(x>u.len+14){holder.remove(m);dispose(m);if(from===m)from=null;return false}}
 return true}

/* night mode: headlights on, room dims */
let isNight=false;const lampMats=[lampM,tailM,ambM];
function applyNight(m){m.userData.lamps.forEach(s=>{s.scale.setScalar(s.userData.lamp*(isNight?2.6:1));s.material.opacity=isNight?1:.75})}
function night(on){isNight=on;S.environmentIntensity=on?.28:.8;key.intensity=on?.55:1.75;fill.intensity=on?.15:.5;hemi.intensity=on?.12:.3;
 lampM.emissiveIntensity=on?7:2.2;tailM.emissiveIntensity=on?4:1.3;ambM.emissiveIntensity=on?3:1.1;
 rimA.intensity=on?70:42;rimB.intensity=on?18:12;beams.forEach(b=>b.material.opacity=on?.2:.11);
 emiss.forEach((v,mt)=>mt.emissiveIntensity=v*(on?2.4:1));
 holder.children.forEach(applyNight)}
function color(c){paint.color.set(c)}
function zoom(k){const off=cam.position.clone().sub(ctl.target);const d=THREE.MathUtils.clamp(off.length()*k,ctl.minDistance,ctl.maxDistance);camGoal.copy(off.setLength(d)).add(ctl.target);tgtGoal.copy(ctl.target);camT=0;ctl.autoRotate=false;clearTimeout(idleT);idleT=setTimeout(()=>ctl.autoRotate=!still,6000)}
function reset(){if(!cur)return;const d=baseD;camGoal.copy(new THREE.Vector3(1,.32,.5).normalize().multiplyScalar(d)).add(tgtGoal.set(0,cur.userData.h*.5,0));camT=0;ctl.autoRotate=!still}
let lastTap=0;cv.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;const n=performance.now();if(n-lastTap<300)reset();lastTap=n});
cv.addEventListener('dblclick',reset);

function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(cur)frameCam(false)}
new ResizeObserver(resize).observe(cv);

/* studio renders for the cards of models that have no photo yet: drawn on this same canvas between
   two frames (never shown), copied to a picture, then the real frame is drawn on top */
const thumbQ=M.map((m,i)=>m.pics.length?-1:i).filter(i=>i>=0);
const tcam=new THREE.PerspectiveCamera(26,4/5,.1,140);
async function shoot(i){const m=make(i);m.position.set(0,0,0);applyNight(m);const vis=holder.visible;holder.visible=false;S.add(m);
 const u=m.userData,W=R.domElement.width,H=R.domElement.height;tcam.aspect=W/H;
 const f=2*Math.tan(THREE.MathUtils.degToRad(tcam.fov/2)),d=Math.max(u.len*.98/(f*.8),u.h*2.2/f)*1.08;
 tcam.position.copy(new THREE.Vector3(1,.34,.62).normalize().multiplyScalar(d)).add(new THREE.Vector3(0,u.h*.45,0));tcam.lookAt(0,u.h*.45,0);tcam.updateProjectionMatrix();
 const dv=dust.visible;dust.visible=false;beams.forEach(b=>b.visible=false);
 R.render(S,tcam);
 const out=document.createElement('canvas'),ow=640,oh=800;out.width=ow;out.height=oh;const ox=out.getContext('2d');
 const g=ox.createLinearGradient(0,0,0,oh);g.addColorStop(0,'#0c1638');g.addColorStop(1,'#05070f');ox.fillStyle=g;ox.fillRect(0,0,ow,oh);
 const sw=Math.min(W,H*ow/oh),sh=sw*oh/ow;ox.drawImage(R.domElement,(W-sw)/2,(H-sh)/2,sw,sh,0,0,ow,oh);
 S.remove(m);dispose(m);holder.visible=vis;dust.visible=dv;beams.forEach(b=>b.visible=true);
 out.toBlob(b=>{if(b)window.SDthumb?.(i,URL.createObjectURL(b))},'image/webp',.86)}

let visible=true;
const clock=new THREE.Clock();const v3=new THREE.Vector3();
const ease=t=>1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);
let frame=0,shooting=false;
function loop(){requestAnimationFrame(loop);frame++;
 /* one studio render every few frames once the page is idle */
 if(thumbQ.length&&frame>40&&frame%6===0&&cv.clientWidth&&!shooting){shooting=true;shoot(thumbQ.shift()).finally(()=>shooting=false)}
 if(!visible)return;const dt=Math.min(clock.getDelta(),.05),T=clock.elapsedTime;
 holder.children.slice().forEach(m=>step(m,dt));
 if(camT<1){camT=Math.min(1,camT+dt*.9);cam.position.lerp(camGoal,.07);ctl.target.lerp(tgtGoal,.09)}
 ring.scale.lerp(new THREE.Vector3(1,1,1),.05);ringM.opacity+=(.55-ringM.opacity)*.03;
 if(scanT<1){scanT=Math.min(1,scanT+dt*.55);const r=.5+scanT*7.5;scan.scale.setScalar(r);scanM.opacity=(1-scanT)*.9}
 if(!still){const p=dgeo.attributes.position.array;for(let i=0;i<DN;i++){p[i*3+1]+=dsp[i]*dt;p[i*3]+=Math.sin(T*.3+i)*dt*.04;if(p[i*3+1]>7)p[i*3+1]=0}dgeo.attributes.position.needsUpdate=true;
  beams.forEach((b,k)=>{b.rotation.z=Math.sin(T*.25+k*2)*.12})}
 ctl.update(dt);
 if(cur){const r=cv.getBoundingClientRect(),W=r.width,H=r.height;const kids=hotEl.children;const parked=cur.userData.mode==='park';cur.userData.hs.forEach((h,k)=>{const el=kids[k];if(!el)return;v3.copy(h[1]);const facing=h[1].z>0?cam.position.z>0:true;v3.project(cam);el.style.left=(r.left+(v3.x*.5+.5)*W)+'px';el.style.top=(r.top+(-v3.y*.5+.5)*H)+'px';el.style.opacity=(parked&&facing&&v3.z<1)?1:0})}
 R.render(S,cam)}
window.SD3={set,color,night,zoom,reset,vis:v=>{visible=v;hotEl.style.display=v?'':'none'},dbg:()=>({cam:cam.position.toArray(),tgt:ctl.target.toArray(),len:cur?.userData.len,h:cur?.userData.h,mode:cur?.userData.mode,x:cur?.position.x,thumbs:thumbQ.length})};
resize();set(1);loop();
}
