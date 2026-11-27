/* materials */
const paint=new THREE.MeshPhysicalMaterial({color:'#eef0f3',metalness:.15,roughness:.4,clearcoat:.9,clearcoatRoughness:.08});
const glass=new THREE.MeshPhysicalMaterial({color:'#0a1222',metalness:.3,roughness:.03,clearcoat:1,envMapIntensity:1.8,side:THREE.DoubleSide});
const black=new THREE.MeshStandardMaterial({color:'#121419',roughness:.55,metalness:.25});
const plastic=new THREE.MeshStandardMaterial({color:'#1d2029',roughness:.7,metalness:.05});
const chrome=new THREE.MeshStandardMaterial({color:'#eef2f7',metalness:1,roughness:.1});
const alu=new THREE.MeshStandardMaterial({color:'#c7ccd4',metalness:.8,roughness:.3});
const rubber=new THREE.MeshStandardMaterial({color:'#0e0f12',roughness:.9});
const rimM=new THREE.MeshStandardMaterial({color:'#c4c9d1',metalness:.9,roughness:.22});
const rimD=new THREE.MeshStandardMaterial({color:'#7e858f',metalness:.9,roughness:.3});
const lampM=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#e6eeff',emissiveIntensity:2.2,roughness:.1});
const lensM=new THREE.MeshPhysicalMaterial({color:'#1a2333',metalness:.6,roughness:.05,clearcoat:1});
const tailM=new THREE.MeshStandardMaterial({color:'#4a0006',emissive:'#ff1a2e',emissiveIntensity:1.3});
const ambM=new THREE.MeshStandardMaterial({color:'#6b3e00',emissive:'#ff9a1a',emissiveIntensity:1.1});
const blueM=new THREE.MeshStandardMaterial({color:'#1d33a8',metalness:.4,roughness:.35});
const seamM=new THREE.MeshStandardMaterial({color:'#5b616b',roughness:.6});
const logoTex=new THREE.TextureLoader().load(SD.pub+'logo-gold-256.png');logoTex.colorSpace=THREE.SRGBColorSpace;logoTex.anisotropy=8;
const logoM=new THREE.MeshStandardMaterial({map:logoTex,transparent:true,metalness:.6,roughness:.3,polygonOffset:true,polygonOffsetFactor:-2});
/* aluminium boards */
const tc=document.createElement('canvas');tc.width=8;tc.height=128;const tg=tc.getContext('2d');for(let y=0;y<128;y++){tg.fillStyle=(y%32<2)?'#6f757e':(y%32<4?'#f2f4f7':'#cdd2d9');tg.fillRect(0,y,8,1)}
const boardTex=new THREE.CanvasTexture(tc);boardTex.colorSpace=THREE.SRGBColorSpace;boardTex.wrapS=boardTex.wrapT=THREE.RepeatWrapping;
const boardM=new THREE.MeshStandardMaterial({map:boardTex,metalness:.7,roughness:.32});


/* canvas decals: grille wordmark + front plate */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const wordTex=canvasTex(1024,170,(x,w,h)=>{x.fillStyle='#e9edf3';x.font='900 128px "Barlow Condensed",Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('DONGFENG',w/2,h/2+6)});
const plateTex=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#f4f6f9';x.fillRect(0,0,w,h);x.fillStyle='#1d33a8';x.fillRect(0,0,w,34);x.fillStyle='#fff';x.font='700 24px Cairo,Arial';x.textAlign='center';x.fillText('EGYPT  مصر',w/2,25);x.fillStyle='#111';x.font='800 64px "Barlow Condensed",Arial';x.fillText('S & D',w/2,104);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6)});
function decal(tex,w,h,x,y,z){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:true,metalness:.3,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.y=Math.PI/2;m.position.set(x,y,z);return m}
const box=(w,h,d,m,x,y,z,r=0)=>{const g=r?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o};
const cyl=(rt,rb,h,m,seg=32)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.castShadow=true;return o};
const both=(G,f)=>[1,-1].forEach(s=>f(s,G));

function tireGeo(r,w){const pts=[],ri=r*.64,rr=w*.24;pts.push(new THREE.Vector2(ri,-w/2+.01));
 for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new THREE.Vector2(r-rr+Math.cos(a)*rr,-w/2+rr+Math.sin(a)*rr))}
 for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new THREE.Vector2(r-rr+Math.cos(a)*rr,w/2-rr+Math.sin(a)*rr))}
 pts.push(new THREE.Vector2(ri,w/2-.01));const g=new THREE.LatheGeometry(pts,56);g.rotateX(Math.PI/2);return g}
function wheel(r,w,dual,side){const g=new THREE.Group();
 const mk=(off,face)=>{const t=new THREE.Mesh(tireGeo(r,w),rubber);t.castShadow=true;t.position.z=off;g.add(t);
  const zf=off+face*w*.3;
  const rim=cyl(r*.63,r*.63,w*.5,rimM,48);rim.rotation.x=Math.PI/2;rim.position.z=off;g.add(rim);
  const dish=new THREE.Mesh(new THREE.CylinderGeometry(r*.52,r*.6,.03,48),rimD);dish.rotation.x=Math.PI/2;dish.position.z=zf;g.add(dish);
  for(let i=0;i<(r>.42?10:6);i++){const a=i/(r>.42?10:6)*Math.PI*2;const h=new THREE.Mesh(new THREE.CylinderGeometry(r*.07,r*.07,.034,14),black);h.rotation.x=Math.PI/2;h.position.set(Math.cos(a)*r*.38,Math.sin(a)*r*.38,zf+face*.004);g.add(h)}
  const hub=cyl(r*.19,r*.22,.08,chrome,28);hub.rotation.x=Math.PI/2;hub.position.z=zf+face*.02;g.add(hub);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const n=cyl(r*.025,r*.025,.05,chrome,8);n.rotation.x=Math.PI/2;n.position.set(Math.cos(a)*r*.14,Math.sin(a)*r*.14,zf+face*.05);g.add(n)}};
 if(dual){mk(side*w*.53,side);mk(-side*w*.53,-side*0)}else mk(0,side);g.userData.wheel=r;return g}

function slant(w,p1,p2,m,z=0,out=.012,pad=0){const dx=p2.x-p1.x,dy=p1.y-p2.y,len=Math.hypot(dx,dy)+pad,th=Math.atan2(dx,dy);
 const g=new THREE.PlaneGeometry(w,len);g.rotateY(Math.PI/2);const o=new THREE.Mesh(g,m);o.rotation.z=th;o.position.set((p1.x+p2.x)/2+Math.cos(th)*out,(p1.y+p2.y)/2+Math.sin(th)*out,z);return o}
function sides(G,pts,z,m,holes){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s,12);both(G,(sg)=>{const o=new THREE.Mesh(g,m);o.position.z=sg*z;G.add(o)})}
function shapeBody(build,width,bevel,mat){const s=new THREE.Shape();build(s);
 const g=new THREE.ExtrudeGeometry(s,{depth:width-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:6,curveSegments:16});g.translate(-bevel,0,-(width-2*bevel)/2);g.computeVertexNormals();/* the bevel grows the outline outward: pull it back so the front face sits at x=0 where the glass, grille and lamps are */const o=new THREE.Mesh(g,mat);o.castShadow=true;o.receiveShadow=true;return o}
function arch(G,x,y,r,z){const s=new THREE.Shape();s.absarc(0,0,r,0,Math.PI,false);s.lineTo(-r,-.02);s.lineTo(r,-.02);const h=new THREE.Path();h.absarc(0,0,r-.06,0,Math.PI,false);const g=new THREE.ShapeGeometry(s,24);both(G,sg=>{const o=new THREE.Mesh(g,black);o.position.set(x,y,sg*z);G.add(o)})}

const hotspots=[];
function buildTruck(b){const G=new THREE.Group();const {cl,ch,cw,wr}=b;const cb=wr*1.2,ct=cb+ch,n=b.nose;
 const ws0=cb+ch*.5; /* windshield bottom */
 G.add(shapeBody(s=>{s.moveTo(-cl,cb);s.lineTo(-cl,ct-.12);s.quadraticCurveTo(-cl,ct,-cl+.12,ct);s.lineTo(-n-.3,ct);s.quadraticCurveTo(-n-.05,ct,-n,ct-.14);s.lineTo(-.03,ws0);s.lineTo(0,cb+.25);s.lineTo(0,cb)},cw,.08,paint));
 /* windshield with black frame */
 const p1={x:-n+.02,y:ct-.2},p2={x:-.04,y:ws0+.05};
 G.add(slant(cw*.9,{x:p1.x-.02,y:p1.y+.04},{x:p2.x+.005,y:p2.y-.04},black,0,.006));
 G.add(slant(cw*.84,p1,p2,glass,0,.012));
 /* wiper */
 G.add(slant(.025,{x:p2.x-.01,y:p2.y+.1},{x:p2.x,y:p2.y+.02},black,cw*.15,.02));
 /* front: chrome badge band, black grille, lamps */
 const badge=new THREE.Mesh(new THREE.TorusGeometry(.09,.016,12,48),chrome);badge.rotation.y=Math.PI/2;badge.position.set(.01,ws0-.12,0);G.add(badge);
 G.add(box(.02,.022,.2,chrome,.012,ws0-.12,0));
 const gh=ch*.2,gy=cb+gh/2+.06;
 G.add(box(.05,gh,cw*.98,plastic,.005,gy,0,.02));
 for(let i=0;i<4;i++)G.add(box(.02,.014,cw*.46,chrome,.035,gy-gh*.3+i*gh*.2,0));
 both(G,s=>{G.add(box(.04,gh*.72,cw*.2,lensM,.03,gy,s*(cw/2-cw*.13),.02));G.add(box(.02,gh*.32,cw*.16,lampM,.046,gy+gh*.08,s*(cw/2-cw*.13),.01));G.add(box(.02,gh*.12,cw*.08,ambM,.046,gy-gh*.22,s*(cw/2-cw*.08),.005));G.add(glow(.09,gy+gh*.08,s*(cw/2-cw*.13),.38))});
 G.add(decal(wordTex,cw*.42,cw*.42/6,.04,gy+gh*.5+.035,0));
 /* bumper */
 G.add(box(.22,.2,cw+.06,black,-.05,cb-.04,0,.05));
 G.add(decal(plateTex,.52,.13,.065,cb-.04,0));
 both(G,s=>G.add(box(.03,.05,.14,lampM,.06,cb-.04,s*(cw/2-.24),.01)));
 /* side: windows, door seams, handle, logo, stripe, step, arch */
 const dx0=-cl+(b.dc?.2:.16),wy0=ws0+.02,wy1=ct-.13;
 const win=(x0,x1,slantFront)=>sides(G,[[x0,wy0],[x0,wy1],[x1-(slantFront?.22:0),wy1],[x1,wy0+(slantFront?.15:0)],[x1,wy0]],cw/2+.006,glass);
 if(b.dc){win(-cl+.18,-1.25,false);win(-1.15,-n-.02,true)}else win(dx0,-n-.02,true);
 const seamsX=b.dc?[-cl+.1,-1.2,-.12]:[-cl+.1,-.12];
 seamsX.forEach(x=>both(G,s=>G.add(box(.012,ch*.86,.006,seamM,x,cb+ch*.44,s*(cw/2+.008)))));
 both(G,s=>{G.add(box((b.dc?1.0:cl)-.2,.008,.006,seamM,b.dc?-.66:-cl/2,ct-.06,s*(cw/2+.008)))});
 const doorC=b.dc?-.66:-cl/2;
 both(G,s=>{G.add(box(.14,.035,.03,black,doorC-.25,ws0-.08,s*(cw/2+.02),.01));
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),logoM);lg.position.set(doorC+.02,cb+ch*.26,s*(cw/2+.012));if(s<0)lg.rotation.y=Math.PI;G.add(lg);
  G.add(box(cl*.96,.035,.006,blueM,-cl/2,cb+ch*.08,s*(cw/2+.009)));
  G.add(box(.04,.025,.08,ambM,-.35,cb+ch*.45,s*(cw/2+.01)));
  G.add(box(.42,.05,.16,black,doorC,cb-.08,s*(cw/2-.04)))});
 const fa=-cl*.45;arch(G,fa,wr*1.0,wr*1.16,cw/2+.01);
 /* mirrors */
 both(G,s=>{G.add(box(.05,.05,.32,black,-n-.18,ct-.42,s*(cw/2+.15)));G.add(box(.06,.03,.05,black,-n-.18,ct-.95,s*(cw/2+.28)));G.add(box(.05,.03,.04,black,-n-.18,ct-.95,s*(cw/2+.1)));const mr=box(.08,.46,.2,black,-n-.16,ct-.66,s*(cw/2+.33),.03);G.add(mr)});
 /* chassis */
 const ra=fa-b.wb;const rearEnd=b.bed==='flat'?-cl-.1-b.bl:Math.min(ra-b.bl*.3,ra-1.1)-.5;
 both(G,s=>G.add(box(-rearEnd-cl*.3,.2,.08,black,(rearEnd-cl*.3)/2,wr*1.05,s*.36*cw)));
 for(let x=-cl-.2;x>rearEnd+.15;x-=.85)G.add(box(.07,.15,.72*cw,black,x,wr*1.05,0));
 const tank=cyl(.24,.24,.8,alu,32);tank.rotation.z=Math.PI/2;tank.position.set(fa-1.0,wr*.95,-(cw/2-.26));G.add(tank);
 G.add(box(.5,.34,.3,black,fa-1.0,wr*.95,cw/2-.3,.04));
 both(G,s=>{const w=wheel(wr,wr*.6,false,s);w.position.set(fa,wr,s*(cw/2-wr*.3+.05));G.add(w)});
 both(G,s=>{const w=wheel(wr,wr*.52,b.dual,s);w.position.set(ra,wr,s*(cw/2-(b.dual?.33:.2)));G.add(w)});
 both(G,s=>G.add(box(.04,.38,.34,rubber,ra-wr-.14,wr*.68,s*(cw/2-.3))));
 if(b.bed==='flat'){const bx=-cl-.1,y=wr*1.05+.2,L=b.bl,W=b.bw;
  G.add(box(L,.08,W,alu,bx-L/2,y,0));
  both(G,s=>G.add(box(L,.44,.035,boardM,bx-L/2,y+.26,s*W/2)));
  G.add(box(.035,.44,W,boardM,bx-L+.02,y+.26,0));G.add(box(.035,.44,W,boardM,bx-.02,y+.26,0));
  for(let i=1;i<4;i++)both(G,s=>G.add(box(.04,.46,.045,alu,bx-L*i/4,y+.26,s*W/2)));
  const hb=new THREE.Group();both(hb,s=>hb.add(box(.05,1.2,.05,alu,0,.6,s*(W/2-.03))));for(let i=0;i<5;i++)hb.add(box(.04,.03,W-.05,alu,0,.3+i*.22,0));hb.position.set(bx-.04,y+.04,0);G.add(hb);
  both(G,s=>{G.add(box(.04,.1,.24,tailM,bx-L-.02,y-.14,s*(W/2-.22)));G.add(glow(bx-L-.12,y-.14,s*(W/2-.22),.5,'#ff3344'))});
  hotspots.push(['الطبلية',new THREE.Vector3(bx-L/2,y+.5,W/2)]);
 }else{G.add(box(.09,.14,cw*.9,black,rearEnd+.05,wr*1.05,0));both(G,s=>G.add(box(.04,.1,.2,tailM,rearEnd+.02,wr*1.05+.12,s*cw*.35)));
  const sp=wheel(wr,wr*.5,false,1);sp.userData.wheel=0;sp.rotation.x=Math.PI/2;sp.position.set(rearEnd+1.2,wr*.72,0);G.add(sp);
  hotspots.push(['شاسيه جاهز للتجهيز',new THREE.Vector3((ra+rearEnd)/2+.4,wr*1.3,cw/2)])}
 hotspots.push(['الكابينة',new THREE.Vector3(-cl*.5,ct-.3,cw/2)]);
 hotspots.push(['الموتور',new THREE.Vector3(fa-.3,cb+.05,cw/2)]);
 return G}

function buildVan(b){const G=new THREE.Group();const {L,H,W,wr}=b;const y0=wr*.72,yt=y0+H-wr*.5,hood=.95,wsTop=-1.6;
 const yh=y0+(yt-y0)*.44;
 G.add(shapeBody(s=>{s.moveTo(-L+.05,y0);s.lineTo(-L,yt-.16);s.quadraticCurveTo(-L,yt,-L+.16,yt);s.lineTo(wsTop-.15,yt);s.quadraticCurveTo(wsTop+.05,yt,wsTop+.1,yt-.08);s.lineTo(-hood,yh+.12);s.quadraticCurveTo(-hood+.15,yh+.02,-.3,yh-.02);s.quadraticCurveTo(-.02,yh-.05,0,yh-.25);s.lineTo(.02,y0+.15);s.lineTo(-.06,y0)},W,.09,paint));
 G.add(slant(W*.86,{x:wsTop+.08,y:yt-.1},{x:-hood-.02,y:yh+.14},black,0,.096));
 G.add(slant(W*.8,{x:wsTop+.1,y:yt-.14},{x:-hood-.05,y:yh+.18},glass,0,.102));
 sides(G,[[-2.05,yh+.12],[-2.05,yt-.12],[wsTop-.05,yt-.12],[-hood-.12,yh+.2],[-hood-.18,yh+.12]],W/2+.006,glass);
 if(b.bus){const n=Math.floor((L-2.7)/.92);for(let i=0;i<n;i++){const x0=-2.25-i*.92;sides(G,[[x0,yh+.12],[x0,yt-.14],[x0-.82,yt-.14],[x0-.82,yh+.12]],W/2+.006,glass)}}
 else{both(G,s=>G.add(box(.012,(yt-y0)*.8,.006,seamM,-2.1,y0+(yt-y0)*.46,s*(W/2+.008))))}
 both(G,s=>{G.add(box(L*.45,.022,.008,black,-L*.6,yt-.28,s*(W/2+.008)));G.add(box(L*.92,.03,.006,blueM,-L/2-.08,y0+.36,s*(W/2+.009)));
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),logoM);lg.position.set(-L*.62,y0+(yt-y0)*.5,s*(W/2+.012));if(s<0)lg.rotation.y=Math.PI;if(!b.bus)G.add(lg)});
 /* front */
 both(G,s=>{G.add(slant(.34,{x:-.3,y:yh-.03},{x:-.04,y:yh-.2},lensM,s*(W/2-.26),.104));G.add(slant(.26,{x:-.26,y:yh-.05},{x:-.07,y:yh-.17},lampM,s*(W/2-.26),.11));G.add(glow(.08,yh-.12,s*(W/2-.26),.38))});
 G.add(box(.05,.26,W*.56,plastic,.02,y0+.34,0,.02));for(let i=0;i<5;i++)G.add(box(.02,.012,W*.52,chrome,.05,y0+.24+i*.05,0));
 const bdg=new THREE.Mesh(new THREE.TorusGeometry(.08,.015,12,40),chrome);bdg.rotation.y=Math.PI/2;bdg.position.set(.035,y0+.52,0);G.add(bdg);
 G.add(decal(wordTex,W*.36,W*.36/6,.045,y0+.62,0));
 G.add(box(.22,.2,W+.04,black,-.05,y0-.02,0,.06));
 G.add(decal(plateTex,.52,.13,.065,y0-.02,0));
 both(G,s=>{G.add(box(.04,.55,.12,tailM,-L-.01,y0+.75,s*(W/2-.1)));G.add(box(.08,.22,.05,black,wsTop+.05,yt-.62,s*(W/2+.14),.02));G.add(box(.05,.05,.12,black,wsTop+.05,yt-.52,s*(W/2+.06)))});
 if(b.ev)both(G,s=>{G.add(box(.4,.12,.006,blueM,-L*.4,y0+.1,s*(W/2+.01)))});
 const fa=-.82,ra=-L+1.02;
 [fa,ra].forEach(x=>{arch(G,x,wr,wr*1.13,W/2+.006);both(G,s=>{const w=wheel(wr,wr*.62,false,s);w.position.set(x,wr,s*(W/2-wr*.31+.05));G.add(w)})});
 hotspots.push([b.bus?'كراسي الركاب':(b.ev?'بطارية 53.58 ك.و.س':'صندوق البضاعة'),new THREE.Vector3(-L*.62,yt-.35,W/2)]);
 hotspots.push(['الكابينة',new THREE.Vector3(-1.5,yt-.45,W/2)]);
 return G}

