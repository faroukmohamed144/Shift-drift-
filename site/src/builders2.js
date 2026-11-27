
/* ===== v8: models at the official Dongfeng dimensions (Specs June 2026), front faces skinned with the
   real photo of the same model, rectified to a straight-on view. Units: metres, front of the cab at x=0,
   the truck runs toward -x. ===== */
const texCache={};
function photoTex(k){if(!texCache[k]){const t=new THREE.TextureLoader().load(SD.pub+'tex-front-'+k+'.jpg');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[k]=t}return texCache[k]}
/* the photo goes on every face of the body that looks forward, projected straight from the front */
function frontSkin(mesh,tex,w,y0,y1,minN=.5){const g=mesh.geometry,p=g.attributes.position,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();
 const idx=g.index?g.index.array:null,cnt=idx?idx.length:p.count,P=[],U=[];
 for(let i=0;i<cnt;i+=3){const ia=idx?idx[i]:i,ib=idx?idx[i+1]:i+1,ic=idx?idx[i+2]:i+2;a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib);c.fromBufferAttribute(p,ic);
  n.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a)).normalize();if(n.x<minN)continue;
  for(const v of [a,b,c]){P.push(v.x+.004,v.y,v.z);U.push(THREE.MathUtils.clamp((w/2-v.z)/w,0,1),THREE.MathUtils.clamp((v.y-y0)/(y1-y0),0,1))}}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));sg.computeVertexNormals();
 const m=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:tex,roughness:.42,metalness:.05,envMapIntensity:.55,polygonOffset:true,polygonOffsetFactor:-1}));m.castShadow=false;m.receiveShadow=true;return m}
function bodyFrom(pts,width,bevel,mat){return shapeBody(s=>{s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1])},width,bevel,mat)}

function buildTruck2(b){const G=new THREE.Group();const {L,wb,fo,r,cw,cd,cb,apr,fr,tex}=b;const y0=fr[0][1],yTop=Math.max(...fr.map(p=>p[1]));
 /* cab: forward profile from the photo, flat roof back to the cab rear, floor above the front wheel */
 const prof=[...fr,[-cd,yTop],[-cd,cb],[-apr,cb],[-apr,y0]];
 const cab=bodyFrom(prof,cw,.04,paint);G.add(cab);
 if(tex)G.add(frontSkin(cab,photoTex(tex),cw,y0,yTop));
 /* side glass + door: door from the windshield back to the cab rear (or two doors on the double cab) */
 const wsBase=fr[fr.length-3]??fr[1],gy0=Math.max(cb+.55,wsBase[1]+.02),gy1=yTop-.14,xF=fr[fr.length-2][0]-.06;
 const win=(x0,x1,slant)=>sides(G,[[x0,gy0],[x0,gy1],[x1-(slant?.18:0),gy1],[x1,gy0+(slant?.12:0)],[x1,gy0]],cw/2+.004,glass);
 if(b.dc){win(-cd+.12,-cd/2-.05,false);win(-cd/2+.05,xF,true)}else win(-cd+.14,xF,true);
 const seams=b.dc?[-cd+.05,-cd/2,xF+.02]:[-cd+.05,xF+.02];
 seams.forEach(x=>both(G,s=>G.add(box(.012,yTop-cb-.12,.006,seamM,x,cb+(yTop-cb)/2-.04,s*(cw/2+.006)))));
 both(G,s=>{const dc=b.dc?-cd*.75:-cd*.55;G.add(box(.13,.03,.03,black,dc,gy0-.12,s*(cw/2+.02),.01));
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),logoM);lg.position.set(-cd*.5,cb+(gy0-cb)*.45,s*(cw/2+.008));if(s<0)lg.rotation.y=Math.PI;G.add(lg)});
 /* step under the door and a black fender over the front wheel */
 const fx=-fo;both(G,s=>{G.add(box(.42,.05,.16,black,Math.min(-apr-.25,fx-r-.25),cb-.2,s*(cw/2-.06)));arch(G,fx,r*.98,r*1.2,cw/2-.02)});
 /* mirrors on arms, as on the real trucks */
 both(G,s=>{G.add(box(.04,.04,.28,black,xF-.05,gy1-.15,s*(cw/2+.14)));const mr=box(.07,.42,.17,black,xF-.03,gy1-.42,s*(cw/2+.28),.03);G.add(mr)});
 /* chassis rails, tank, wheels at the official wheelbase and tyre size */
 const ra=fx-wb,tail=-L,railY=r*1.15;
 both(G,s=>G.add(box(-(tail)-apr-.1,.18,.07,black,(tail-apr-.1)/2+.02,railY,s*.34*Math.min(cw,1.9))));
 for(let x=-apr-.3;x>tail+.15;x-=.8)G.add(box(.06,.13,.68*Math.min(cw,1.9),black,x,railY,0));
 const tank=cyl(.22,.22,.7,alu,28);tank.rotation.z=Math.PI/2;tank.position.set(fx-r-.75,r*.95,-(Math.min(cw,1.9)/2-.24));G.add(tank);
 both(G,s=>{const w=wheel(r,r*.62,false,s);w.position.set(fx,r,s*(b.track/2));G.add(w)});
 both(G,s=>{const w=wheel(r,r*.54,b.dual,s);w.position.set(ra,r,s*(b.track/2-(b.dual?.12:0)));G.add(w)});
 both(G,s=>G.add(box(.04,.36,.32,rubber,ra-r-.16,r*.7,s*(b.track/2))));
 if(b.bed){const [bl,bw,bh]=b.bed,bx=tail+bl,y=railY+.13;
  G.add(box(bl,.08,bw,alu,bx-bl/2,y,0));
  both(G,s=>G.add(box(bl,bh,.035,boardM,bx-bl/2,y+bh/2+.04,s*bw/2)));
  G.add(box(.035,bh,bw,boardM,tail+.02,y+bh/2+.04,0));G.add(box(.035,bh,bw,boardM,bx-.02,y+bh/2+.04,0));
  for(let i=1;i<4;i++)both(G,s=>G.add(box(.04,bh+.02,.045,alu,bx-bl*i/4,y+bh/2+.04,s*bw/2)));
  const hb=new THREE.Group();both(hb,s=>hb.add(box(.05,yTop-y+.05,.05,alu,0,(yTop-y+.05)/2,s*(bw/2-.03))));for(let i=0;i<4;i++)hb.add(box(.04,.03,bw-.05,alu,0,.35+i*(yTop-y-.3)/4,0));hb.position.set(bx-.04,y,0);G.add(hb);
  both(G,s=>{G.add(box(.04,.1,.24,tailM,tail-.02,y-.12,s*(bw/2-.22)));G.add(glow(tail-.1,y-.12,s*(bw/2-.22),.5,'#ff3344'))});
  hotspots.push(['الطبلية '+b.bedTxt,new THREE.Vector3(bx-bl/2,y+bh+.2,bw/2)])}
 else{G.add(box(.09,.14,1.6,black,tail+.05,railY,0));both(G,s=>G.add(box(.04,.1,.2,tailM,tail+.02,railY+.12,s*.62)));
  hotspots.push(['شاسيه جاهز للتجهيز',new THREE.Vector3((ra+tail)/2,railY+.3,cw/2)])}
 /* headlight glows sit on the photo's lamps for the night mode */
 both(G,s=>G.add(glow(.06,b.lampY,s*(cw/2-b.lampIn),.42)));
 hotspots.push(['الكابينة',new THREE.Vector3(-cd*.5,yTop-.35,cw/2)]);
 hotspots.push(['الموتور',new THREE.Vector3(fx-.2,cb-.05,cw/2)]);
 return G}

function buildVan2(b){const G=new THREE.Group();const {L,H,W,wb,fo,r,tex}=b;const y0=.26;
 /* side profile of the Captain V: short nose, raked windshield, high roof */
 const fr=[[0,y0],[0,1.02],[-.12,1.18],[-.62,1.34],[-1.42,H-.14],[-1.62,H]];
 const prof=[...fr,[-L+.12,H],[-L,H-.12],[-L,.42],[-L+.15,.32],[-.2,.32]];
 const body=bodyFrom(prof,W,.07,paint);G.add(body);
 if(tex)G.add(frontSkin(body,photoTex(tex),W,y0,H,.22));
 else{/* no photo of this model yet: plain lamps and grille */
  G.add(box(.04,.34,W*.56,plastic,.01,.7,0,.02));for(let i=0;i<5;i++)G.add(box(.02,.012,W*.52,chrome,.035,.58+i*.06,0));
  both(G,s=>{G.add(box(.05,.12,.34,lensM,.0,1.0,s*(W/2-.26),.02));G.add(box(.02,.06,.26,lampM,.03,1.0,s*(W/2-.26),.01))});
  G.add(slant(W*.84,{x:-1.44,y:H-.2},{x:-.66,y:1.4},glass,0,.075))}
 both(G,s=>G.add(glow(.05,b.lampY,s*(W/2-.24),.4)));
 /* side windows: front door glass; passenger rows on the microbus */
 sides(G,[[-1.55,1.4],[-1.55,H-.2],[-1.5,H-.2],[-.75,1.42],[-.72,1.4]],W/2+.004,glass);
 if(b.bus){const n=Math.floor((L-2.9)/.95);for(let i=0;i<n;i++){const x0=-1.85-i*.95;sides(G,[[x0,1.42],[x0,H-.32],[x0-.85,H-.32],[x0-.85,1.42]],W/2+.004,glass)}}
 else both(G,s=>G.add(box(.012,H-.7,.006,seamM,-1.78,.38+(H-.7)/2,s*(W/2+.006))));
 both(G,s=>{G.add(box(.13,.03,.03,black,-1.0,1.32,s*(W/2+.02),.01));G.add(box(L*.9,.03,.006,blueM,-L/2-.1,.62,s*(W/2+.007)));
  G.add(box(.08,.24,.05,black,-.95,1.6,s*(W/2+.13),.02));G.add(box(.05,.05,.1,black,-.95,1.7,s*(W/2+.05)))});
 both(G,s=>G.add(box(.04,.6,.12,tailM,-L-.01,1.2,s*(W/2-.1))));
 if(b.ev)both(G,s=>G.add(box(.5,.12,.006,blueM,-L*.45,.5,s*(W/2+.01))));
 const fa=-fo,ra=fa-wb;
 [fa,ra].forEach(x=>{arch(G,x,r,r*1.14,W/2+.004);both(G,s=>{const w=wheel(r,r*.6,false,s);w.position.set(x,r,s*(W/2-r*.32));G.add(w)})});
 hotspots.push([b.bus?'كراسي الركاب':(b.ev?'بطارية 53.58 ك.و.س':'صندوق 3310 × 1810 × 1950'),new THREE.Vector3(-L*.6,H-.4,W/2)]);
 hotspots.push(['الكابينة',new THREE.Vector3(-1.1,H-.55,W/2)]);
 return G}
