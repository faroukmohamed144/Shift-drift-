import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const BASE='https://ebjsezbhnkbvczkdahio.supabase.co/storage/v1/object/public/sd-pub/';
window.SD={
 pub:BASE,
 wa:'201060700077',
 M:[
 {id:'w',n:'CAPTAIN W',ar:'كابتن W',tag:'نقل خفيف · بنزين',p:560000,use:'توزيع جوّه المدن، خضار ومواد غذائية.',s:[['الحمولة','1.7 طن'],['الموتور','بنزين 1300 سي سي'],['القوة','87 حصان'],['الطبلية','طول 3050 × عرض 1750 مم']],pics:['car-w1','car-w2','car-w3'],b:{t:'cab2',L:4.9,wb:3.05,fo:.78,r:.29,cw:1.6,cd:1.75,cb:.78,apr:.45,fr:[[0,.30],[0,.95],[-.42,1.10],[-.95,1.90],[-1.1,1.98]],tex:'w',track:1.38,dual:true,bed:[3.05,1.75,.36],bedTxt:'3050 × 1750',lampY:1.0,lampIn:.25}},
 {id:'t',n:'CAPTAIN T',ar:'كابتن T سنجل',tag:'نقل خفيف · ديزل',p:860000,use:'نقل يومي بحمولة أكبر وموتور ديزل.',s:[['الحمولة','3,255 كجم'],['الموتور','ديزل إيسوزو 2771 سي سي'],['القوة','102 حصان'],['الطبلية','طول 3400 × عرض 1830 مم']],pics:['car-t1','car-t2','car-t3'],b:{t:'cab2',L:5.428,wb:2.8,fo:1.12,r:.33,cw:1.68,cd:1.7,cb:.95,apr:.3,fr:[[0,.42],[0,1.30],[-.18,1.98],[-.30,2.075]],tex:'t',track:1.5,dual:true,bed:[3.4,1.83,.355],bedTxt:'3400 × 1830',lampY:.95,lampIn:.2}},
 {id:'td',n:'CAPTAIN T DC',ar:'كابتن T دبل كابينة',tag:'نقل خفيف · 4 مقاعد',p:999000,use:'مقاولات وفرق بتنقل عمال ومعدات.',s:[['الحمولة','3,200 كجم'],['المقاعد','4'],['الطبلية','طول 2835 × عرض 1830 مم'],['الموتور','ديزل إيسوزو']],pics:[],b:{t:'cab2',L:5.728,wb:3.0,fo:1.23,r:.33,cw:1.68,cd:2.7,cb:.95,apr:.3,fr:[[0,.42],[0,1.30],[-.18,1.98],[-.30,2.075]],tex:'t',track:1.5,dual:true,dc:true,bed:[2.835,1.83,.355],bedTxt:'2835 × 1830',lampY:.95,lampIn:.2}},
 {id:'e',n:'CAPTAIN E',ar:'كابتن E 6000',tag:'نقل متوسط · شاسيه',p:980000,use:'شاسيه بتجهّزه على مقاس شغلك.',s:[['الحمولة','3,690 كجم'],['الموتور','ديزل إيسوزو 2800 سي سي'],['القوة','102 حصان'],['التانك','80 لتر']],pics:['car-e1','car-e2'],b:{t:'cab2',L:5.995,wb:3.308,fo:1.05,r:.39,cw:1.98,cd:1.7,cb:1.05,apr:.35,fr:[[0,.45],[0,1.45],[-.25,2.22],[-.4,2.30]],tex:'e',track:1.6,dual:true,lampY:1.23,lampIn:.28}},
 {id:'c10',n:'CAPTAIN C 10',ar:'كابتن C 10000',tag:'نقل تقيل · شاسيه',p:1250000,use:'شاسيه للنقل التقيل، فرامل هوا وإطارات 19.5.',s:[['الحمولة','6,610 كجم'],['الموتور','ديزل كمينز 3900 سي سي'],['القوة','125 حصان'],['الفتيس','6 سرعات']],pics:['car-c1','car-c2','car-c3'],b:{t:'cab2',L:6.995,wb:3.8,fo:1.2,r:.42,cw:2.2,cd:1.85,cb:1.12,apr:.35,fr:[[0,.5],[0,1.5],[-.25,2.28],[-.4,2.35]],tex:'c',track:1.8,dual:true,lampY:1.2,lampIn:.3}},
 {id:'c13',n:'CAPTAIN C 13',ar:'كابتن C 13000',tag:'نقل تقيل · شاسيه',p:1350000,use:'أكبر حمولة في التشكيلة للمسافات الطويلة.',s:[['الحمولة','9,130 كجم'],['الموتور','ديزل كمينز'],['القوة','140 حصان'],['العزم','502 نيوتن متر']],pics:['car-c3'],b:{t:'cab2',L:7.995,wb:4.4,fo:1.2,r:.42,cw:2.2,cd:1.9,cb:1.15,apr:.35,fr:[[0,.55],[0,1.62],[-.27,2.47],[-.42,2.55]],tex:'c',track:1.8,dual:true,lampY:1.3,lampIn:.3}},
 {id:'v',n:'CAPTAIN V',ar:'كابتن V كارجو',tag:'فان · ديزل',p:1325000,use:'فان مقفول لتوصيل البضاعة بأمان.',s:[['الحمولة','1,275 كجم'],['الموتور','ديزل نيسان 2300 سي سي'],['القوة','142.8 حصان'],['الصندوق','طول 3310 مم']],pics:['car-v1','car-v2','car-v3','car-v4'],b:{t:'van2',L:5.75,H:2.59,W:2.036,wb:3.61,fo:.95,r:.36,tex:'v',lampY:1.30}},
 {id:'ev',n:'EV V7',ar:'EV V7 كهربا',tag:'فان كهربا',p:1350000,use:'فان كهربا من غير بنزين ولا سولار.',s:[['المدى','350 كم'],['البطارية','53.58 ك.و.س'],['القوة','95 حصان'],['الحمولة','1,495 كجم']],pics:[],b:{t:'van2',L:5.27,H:2.0,W:1.89,wb:3.4,fo:.85,r:.31,ev:true,lampY:1.0}},
 {id:'m15',n:'MICROBUS 15',ar:'ميكروباص V 15 راكب',tag:'نقل ركاب',p:2250000,use:'نقل ركاب وموظفين ورحلات.',s:[['الركاب','15 راكب'],['المنصة','كابتن V'],['الموتور','ديزل نيسان'],['القوة','142.8 حصان']],pics:[],b:{t:'van2',L:5.75,H:2.59,W:2.036,wb:3.61,fo:.95,r:.36,tex:'v',bus:true,lampY:1.30}},
 {id:'m19',n:'MICROBUS 19',ar:'ميكروباص V 19 راكب',tag:'نقل ركاب',p:2500000,use:'أكبر سعة ركاب في التشكيلة.',s:[['الركاب','19 راكب'],['المنصة','كابتن V'],['الموتور','ديزل نيسان'],['القوة','142.8 حصان']],pics:[],b:{t:'van2',L:5.995,H:2.59,W:2.06,wb:4.21,fo:.95,r:.36,tex:'v',bus:true,lampY:1.30}}
 ]
};

const html=await fetch(BASE+'body-v8.html').then(r=>{if(!r.ok)throw new Error('body '+r.status);return r.text()});
document.getElementById('root').innerHTML=html;
{
const {pub,wa,M}=SD;
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString('ar-EG');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const waLink=t=>'https://wa.me/'+wa+'?text='+encodeURIComponent(t);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
document.querySelectorAll('.js-wa').forEach(a=>{a.href=waLink('السلام عليكم، عايز أستفسر عن عربيات دونج فينج');a.target='_blank';a.rel='noopener'});

/* kinetic text: split into letters that rise in, re-run on every change */
function kinetic(el,txt){el.textContent='';el.setAttribute('aria-label',txt);[...txt].forEach((ch,k)=>{const s=document.createElement('span');s.className='ch';s.setAttribute('aria-hidden','true');s.textContent=ch===' '?' ':ch;s.style.animationDelay=(still?0:k*38)+'ms';el.append(s)})}

/* model ui */
let cur=1;
const top=$('top'),rail=$('rail');
rail.innerHTML=M.map((m,i)=>`<button class="mdl" data-i="${i}" aria-pressed="${i===cur}"><b>${esc(m.n)}</b><small>${fmt(m.p)} ج</small></button>`).join('');
function countTo(el,v,ms=800){if(still){el.textContent=fmt(v);return}const s=performance.now(),f=+el.dataset.v||0;el.dataset.v=v;const step=t=>{const k=Math.min(1,(t-s)/ms),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(f+(v-f)*e));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function showSpec(i){const m=M[i];$('sTag').textContent=m.tag;kinetic($('sName'),m.n);$('sUse').textContent=m.use;countTo($('sPrice'),m.p);
 $('sDl').innerHTML=m.s.map((x,k)=>`<div style="--d:${k*70}ms"><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('');
 const spec=$('spec');spec.classList.remove('swap');void spec.offsetWidth;spec.classList.add('swap');
 $('sAsk').href=waLink('السلام عليكم، عايز أعرف تفاصيل '+m.ar);$('sPics').hidden=!m.pics.length;kinetic($('hName'),m.n);$('ghost').textContent=m.n.split(' ')[0];
 rail.querySelectorAll('.mdl').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i))}
window.SDpick=(i,scroll)=>{cur=i;showSpec(i);window.SD3?.set(i);const b=rail.children[i];b&&b.scrollIntoView({inline:'center',block:'nearest',behavior:still?'auto':'smooth'});if(scroll)$('hero').scrollIntoView({behavior:still?'auto':'smooth'})};
rail.addEventListener('click',e=>{const b=e.target.closest('.mdl');if(b)SDpick(+b.dataset.i)});
rail.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();SDpick(Math.min(M.length-1,cur+1))}if(e.key==='ArrowRight'){e.preventDefault();SDpick(Math.max(0,cur-1))}});
document.querySelector('.colors')?.addEventListener('click',e=>{const b=e.target.closest('.sw');if(!b)return;document.querySelectorAll('.sw').forEach(x=>x.setAttribute('aria-pressed',x===b));window.SD3?.color(b.dataset.c)});
$('night').onclick=()=>{const on=$('night').getAttribute('aria-pressed')!=='true';$('night').setAttribute('aria-pressed',on);$('hero').classList.toggle('night',on);window.SD3?.night(on)};
$('zIn').onclick=()=>window.SD3?.zoom(.8);$('zOut').onclick=()=>window.SD3?.zoom(1.25);$('zRe').onclick=()=>window.SD3?.reset();
showSpec(cur);

/* lightbox */
const lb=$('lb'),lbR=$('lbR');let lbI=0,lbN=0;
function openPics(i){const m=M[i];if(!m.pics.length)return;$('lbH').textContent=m.n;lbR.innerHTML=m.pics.map(p=>`<img src="${pub+p}.webp" alt="${esc(m.ar)}" loading="lazy">`).join('');lbI=0;lbN=m.pics.length;$('lbC').textContent=`1 / ${lbN}`;lb.showModal();lbR.scrollTo({left:0})}
const lbGo=d=>{lbI=(lbI+d+lbN)%lbN;lbR.children[lbI].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});$('lbC').textContent=`${lbI+1} / ${lbN}`};
$('lbN').onclick=()=>lbGo(1);$('lbP').onclick=()=>lbGo(-1);$('lbX').onclick=()=>lb.close();
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')lbGo(1);if(e.key==='ArrowRight')lbGo(-1)});
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
$('sPics').onclick=()=>openPics(cur);

/* cards: every model. Real photos where we have them, a studio render of the 3D model otherwise */
$('cards').innerHTML=M.map((m,i)=>`<article class="card rv" data-i="${i}" style="--d:${(i%3)*90}ms"><div class="cimg">${m.pics.length?`<img src="${pub+m.pics[0]}.webp" alt="${esc(m.ar)}" loading="lazy">`:`<img data-render="${i}" alt="${esc(m.ar)} — نموذج ثلاثي الأبعاد" hidden>`}</div><span class="shine"></span><span class="stripe"></span><span class="num en">${String(i+1).padStart(2,'0')}</span>${m.pics.length?'':'<span class="r3d">3D</span>'}<div class="cc"><small>${esc(m.tag)}</small><b class="en">${esc(m.n)}</b><span>${fmt(m.p)} <em>جنيه</em></span><div class="cbtn"><button class="pill sm" type="button" data-a="3d">شوفها 3D</button>${m.pics.length?'<button class="pill sm" type="button" data-a="pics">الصور</button>':''}<a class="pill sm wa" target="_blank" rel="noopener" href="${waLink('السلام عليكم، عايز أعرف تفاصيل '+m.ar)}">اسأل</a></div></div></article>`).join('');
$('cards').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;const a=e.target.closest('[data-a]')?.dataset.a;if(a==='pics')openPics(+c.dataset.i);else if(a==='3d'||!e.target.closest('a'))SDpick(+c.dataset.i,true)});
window.SDthumb=(i,url)=>{const im=document.querySelector(`img[data-render="${i}"]`);if(im){im.src=url;im.hidden=false}};
/* tilt + shine follow the finger / mouse */
if(!still)document.querySelectorAll('.card').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--rx',(-y*9).toFixed(2)+'deg');c.style.setProperty('--ry',(x*11).toFixed(2)+'deg');c.style.setProperty('--mx',((x+.5)*100).toFixed(1)+'%');c.style.setProperty('--my',((y+.5)*100).toFixed(1)+'%')});c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})});

/* sign in */
const si=$('si');let hasRt=false;try{hasRt=!!localStorage.getItem('sd_staff_rt')}catch(e){}
const APP=location.pathname.startsWith('/site')?'/':'/app';
if(hasRt)$('siTxt').textContent='افتح السيستم';
$('siBtn').onclick=()=>{if(hasRt){location.href=APP;return}$('siE').textContent='';si.showModal();setTimeout(()=>$('em').focus(),50)};
$('siX').onclick=()=>si.close();si.addEventListener('click',e=>{if(e.target===si)si.close()});
$('siF').addEventListener('submit',async e=>{e.preventDefault();const go=$('siGo');go.disabled=true;go.textContent='لحظة…';$('siE').textContent='';
 try{const r=await fetch('https://ebjsezbhnkbvczkdahio.supabase.co/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:'sb_publishable_805sIr9ic-qf0VIiJ9YY3A_3yvnqU7s','Content-Type':'application/json'},body:JSON.stringify({email:$('em').value.trim(),password:$('pw').value})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status===400?'الإيميل أو الباسورد غلط':'السيستم مش بيرد، جرّب تاني');
  try{sessionStorage.setItem('sd_staff_tok',j.access_token);localStorage.setItem('sd_staff_rt',j.refresh_token)}catch(_){}
  $('pw').value='';go.textContent='بيفتح…';location.href=APP}
 catch(err){$('siE').textContent=err.message||'حصلت مشكلة';go.disabled=false;go.textContent='ادخل'}});

/* film: sprite sheets 4x4 of 960x540, 112 frames */
const fc=$('fc'),fx=fc.getContext('2d'),film=$('film'),N=112,SH=7,sheets=[];let fcur=-1,fwant=0,loaded=0;
for(let s=0;s<SH;s++){const im=new Image();im.crossOrigin='anonymous';im.decoding='async';im.onload=()=>{loaded++;$('lb1').style.width=(40+loaded/SH*60)+'%';if(loaded===SH)done();paintF(fwant,true)};im.onerror=()=>{loaded++;if(loaded===SH)done()};im.src=pub+'film-'+(s+1)+'.webp';sheets[s]=im}
function paintF(i,force){if(i===fcur&&!force)return;let s=Math.floor(i/16),im=sheets[s];if(!im||!im.complete||!im.naturalWidth){for(let k=s;k>=0;k--){if(sheets[k].complete&&sheets[k].naturalWidth){im=sheets[k];i=k*16+15;s=k;break}}if(!im||!im.naturalWidth)return}
 const f=i%16,sx=(f%4)*960,sy=Math.floor(f/4)*540,W=fc.width,H=fc.height,sc=Math.max(W/960,H/540),w=960*sc,h=540*sc;fx.filter='contrast(1.08) saturate(1.12)';fx.drawImage(im,sx,sy,960,540,(W-w)/2,(H-h)/2,w,h);fcur=i}
const fsize=()=>{const r=Math.min(devicePixelRatio||1,2);fc.width=fc.clientWidth*r;fc.height=fc.clientHeight*r;paintF(fwant,true)};
new ResizeObserver(fsize).observe(fc);
const lines=[...document.querySelectorAll('.line')],ticks=[...document.querySelectorAll('.ticks i')];

/* marquee rows skew with scroll speed */
const mq=[...document.querySelectorAll('.mq')];let lastY=scrollY,vel=0,mqx=0;
document.querySelectorAll('.mq .row').forEach(r=>{r.innerHTML=(r.innerHTML+r.innerHTML)});

/* journey path draws itself */
const jp=$('jpath'),jlen=jp?jp.getTotalLength():0;if(jp){jp.style.strokeDasharray=jlen;jp.style.strokeDashoffset=jlen}
const jsteps=[...document.querySelectorAll('.step')];

/* gauge */
const gn=$('gneedle'),gv=$('gval');let gauged=false;

/* scroll engine */
const strip=$('showroom'),track=$('track'),power=$('power'),journey=$('journey'),bar=$('sbar');
let counted=false,tk=false;
function counters(root){root.querySelectorAll('.cnt').forEach(b=>{if(b.dataset.done)return;b.dataset.done=1;const em=b.querySelector('em');const v=+b.dataset.v;const tn=document.createTextNode('0');b.textContent='';b.append(tn);if(em)b.append(em);const s=performance.now();const st=k=>{const a=Math.min(1,(k-s)/1600),e=1-Math.pow(1-a,4);tn.textContent=Math.round(v*e).toLocaleString('en-US');if(a<1)requestAnimationFrame(st)};still?tn.textContent=v.toLocaleString('en-US'):requestAnimationFrame(st)})}
function onScroll(){tk=false;const y=scrollY;top.classList.toggle('solid',y>40);
 bar.style.transform=`scaleX(${Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`;
 const r=film.getBoundingClientRect(),span=film.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/span));
 if(r.top<innerHeight&&r.bottom>0){fwant=still?0:Math.round(p*(N-1));paintF(fwant);$('fp').style.width=p*100+'%';lines.forEach((l,k)=>{const on=p>=+l.dataset.a&&p<+l.dataset.b;l.classList.toggle('on',on);ticks[k].classList.toggle('on',on)})}
 const q=strip.getBoundingClientRect(),sp=strip.offsetHeight-innerHeight,t=Math.min(1,Math.max(0,-q.top/sp));
 if(q.top<innerHeight&&q.bottom>0){const max=track.scrollWidth-innerWidth;track.style.transform=`translateX(${t*max}px)`;track.querySelectorAll('.shot img').forEach((im,k)=>im.style.transform=`translateX(${(t-.5)*-60+k*4}px) scale(1.12)`)}
 window.SD3?.vis(y<($('hero').offsetHeight)*1.05);
 if(!counted&&power.getBoundingClientRect().top<innerHeight*.75){counted=true;counters(power)}
 if(!gauged&&gn&&power.getBoundingClientRect().top<innerHeight*.75){gauged=true;gaugeTo(140)}
 const st=$('stats');if(st&&st.getBoundingClientRect().top<innerHeight*.85)counters(st);
 if(jp){const jr=journey.getBoundingClientRect(),jt=Math.min(1,Math.max(0,(innerHeight*.8-jr.top)/(jr.height*.9)));jp.style.strokeDashoffset=jlen*(1-jt);jsteps.forEach((s,k)=>s.classList.toggle('on',jt>=k/(jsteps.length)+.04))}
}
function gaugeTo(v){const s=performance.now(),dur=still?0:1800;const st=k=>{const a=dur?Math.min(1,(k-s)/dur):1,e=a<1?1-Math.pow(1-a,3)+Math.sin(a*Math.PI)*.04:1;const val=v*e;gn.style.transform=`rotate(${-120+val/160*240}deg)`;gv.textContent=Math.round(val);if(a<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(onScroll)}},{passive:true});
addEventListener('resize',onScroll);
/* marquee loop (independent of scroll events so it keeps drifting) */
if(!still)(function mqLoop(){const y=scrollY;vel+=((y-lastY)-vel)*.12;lastY=y;mqx-=.6+Math.abs(vel)*.35;mq.forEach((m,k)=>{const r=m.querySelector('.row');const w=r.scrollWidth/2||1;const x=((k%2?-mqx:mqx)%w+w)%w;r.style.transform=`translateX(${k%2?-x:x-w}px) skewX(${Math.max(-12,Math.min(12,-vel*.5))}deg)`});requestAnimationFrame(mqLoop)})();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv:not(.in)').forEach(el=>io.observe(el));
/* desktop: soft gold light follows the cursor, buttons lean toward it */
if(fine&&!still){const glow=$('cglow');addEventListener('pointermove',e=>{glow.style.transform=`translate(${e.clientX-200}px,${e.clientY-200}px)`;glow.style.opacity=1},{passive:true});
 document.querySelectorAll('.pill.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.25}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')})}
let isDone=false;function done(){if(isDone)return;isDone=true;$('lb1').style.width='100%';setTimeout(()=>{$('loader').classList.add('done');document.body.classList.add('ready')},250)}
setTimeout(done,4500);
onScroll();
}
