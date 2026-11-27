{
const {M}=window.SD;
const cv=document.getElementById('gl');
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('nogl');throw e}
const mobile=matchMedia('(max-width:700px)').matches;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.75:2));
R.setClearColor(0x000000,0);
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.88;R.outputColorSpace=THREE.SRGBColorSpace;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();
const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.8;
const cam=new THREE.PerspectiveCamera(28,1,.1,140);
const ctl=new OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.enablePan=false;ctl.enableZoom=true;ctl.zoomSpeed=.9;ctl.minPolarAngle=.45;ctl.maxPolarAngle=1.48;ctl.autoRotate=!still;ctl.autoRotateSpeed=1.2;ctl.rotateSpeed=.75;
/* phones: one finger sideways turns the truck, up/down still scrolls the page, two fingers pinch-zoom */
cv.style.touchAction='pan-y';
/* desktop: the wheel scrolls the page; ctrl+wheel (or trackpad pinch) zooms */
cv.addEventListener('wheel',e=>{if(!e.ctrlKey)e.stopImmediatePropagation();else e.preventDefault()},{capture:true,passive:false});
let idleT;const dragHint=document.getElementById('drag');
ctl.addEventListener('start',()=>{ctl.autoRotate=false;clearTimeout(idleT);dragHint.style.opacity=0});
ctl.addEventListener('end',()=>{idleT=setTimeout(()=>ctl.autoRotate=!still,6000)});

/* lights */
const key=new THREE.DirectionalLight('#ffffff',1.75);key.position.set(5,11,6);key.castShadow=true;key.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:32});key.shadow.bias=-.0005;key.shadow.radius=8;S.add(key);
const fill=new THREE.DirectionalLight('#c9d6ff',.5);fill.position.set(-6,4,-3);S.add(fill);
const rimA=new THREE.PointLight('#3d5cff',42,22,1.6);rimA.position.set(-5,2.6,-5);S.add(rimA);
const rimB=new THREE.PointLight('#ff2a40',12,18,1.6);rimB.position.set(3,1.2,-9);S.add(rimB);
const hemi=new THREE.HemisphereLight('#dfe6ff','#0a0f24',.3);S.add(hemi);

/* stage: reflective disc fading out, light rings, beams from the ceiling, gold dust */
const gc=document.createElement('canvas');gc.width=gc.height=256;const gx=gc.getContext('2d');const gr=gx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#bbb');gr.addColorStop(1,'#000');gx.fillStyle=gr;gx.fillRect(0,0,256,256);
const fade=new THREE.CanvasTexture(gc);
const discM=new THREE.MeshStandardMaterial({color:'#0f1a44',roughness:.22,metalness:.8,transparent:true,alphaMap:fade,depthWrite:false});
const disc=new THREE.Mesh(new THREE.CircleGeometry(10,96),discM);disc.rotation.x=-Math.PI/2;S.add(disc);
const lc=document.createElement('canvas');lc.width=lc.height=1024;const lx=lc.getContext('2d');lx.strokeStyle='rgba(120,150,255,.16)';lx.lineWidth=1.2;for(let r=60;r<512;r+=34){lx.beginPath();lx.arc(512,512,r,0,Math.PI*2);lx.stroke()}lx.strokeStyle='rgba(120,150,255,.08)';for(let a=0;a<72;a++){const t=a/72*Math.PI*2;lx.beginPath();lx.moveTo(512+Math.cos(t)*120,512+Math.sin(t)*120);lx.lineTo(512+Math.cos(t)*512,512+Math.sin(t)*512);lx.stroke()}
const grid=new THREE.Mesh(new THREE.CircleGeometry(10,96),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lc),transparent:true,alphaMap:fade,depthWrite:false,blending:THREE.AdditiveBlending}));grid.rotation.x=-Math.PI/2;grid.position.y=.002;S.add(grid);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.ShadowMaterial({opacity:.55}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;shadow.receiveShadow=true;S.add(shadow);
const ringM=new THREE.MeshBasicMaterial({color:'#5a78ff',transparent:true,opacity:.9,blending:THREE.AdditiveBlending});
const ring=new THREE.Mesh(new THREE.TorusGeometry(5.6,.018,8,220),ringM);ring.rotation.x=Math.PI/2;ring.position.y=.02;S.add(ring);
const ring2=new THREE.Mesh(new THREE.TorusGeometry(6.5,.007,6,220),new THREE.MeshBasicMaterial({color:'#f6b81a',transparent:true,opacity:.45}));ring2.rotation.x=Math.PI/2;ring2.position.y=.01;S.add(ring2);
/* a scan ring that sweeps out when a new truck arrives */
const scanM=new THREE.MeshBasicMaterial({color:'#f6b81a',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const scan=new THREE.Mesh(new THREE.RingGeometry(.96,1,160),scanM);scan.rotation.x=-Math.PI/2;scan.position.y=.03;S.add(scan);let scanT=1;
/* light beams */
const bc=document.createElement('canvas');bc.width=8;bc.height=256;const bx=bc.getContext('2d');const bg=bx.createLinearGradient(0,0,0,256);bg.addColorStop(0,'rgba(255,255,255,.55)');bg.addColorStop(1,'rgba(255,255,255,0)');bx.fillStyle=bg;bx.fillRect(0,0,8,256);
const beamTex=new THREE.CanvasTexture(bc);const beams=[];
[[-3.2,'#8fa6ff'],[3.2,'#ffd27a']].forEach(([x,c])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.25,2.6,11,48,1,true),new THREE.MeshBasicMaterial({map:beamTex,color:c,transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,5.5,-1.2);S.add(m);beams.push(m)});
/* gold dust */
const DN=mobile?160:420,dpos=new Float32Array(DN*3),dsp=new Float32Array(DN);for(let i=0;i<DN;i++){dpos[i*3]=(Math.random()-.5)*20;dpos[i*3+1]=Math.random()*7;dpos[i*3+2]=(Math.random()-.5)*14;dsp[i]=.08+Math.random()*.25}
const dgeo=new THREE.BufferGeometry();dgeo.setAttribute('position',new THREE.BufferAttribute(dpos,3));
const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d');const sg=sx.createRadialGradient(64,64,0,64,64,64);sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(.25,'rgba(200,220,255,.55)');sg.addColorStop(1,'rgba(120,150,255,0)');sx.fillStyle=sg;sx.fillRect(0,0,128,128);
const glowTex=new THREE.CanvasTexture(sc);
const dust=new THREE.Points(dgeo,new THREE.PointsMaterial({map:glowTex,color:'#f6c25a',size:.07,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));S.add(dust);

/* glow sprite for lamps (tagged so night mode can brighten them) */
const glow=(x,y,z,s=.9,c='#cfe0ff')=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75}));m.position.set(x,y,z);m.scale.setScalar(s);m.userData.lamp=s;return m};
