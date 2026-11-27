const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const W=__dirname, three=path.join(W,'node_modules/three');
async function setup(ctx){
 await ctx.route('**/*',async r=>{const u=r.request().url();
  if(u.startsWith('https://site.test/'))return r.fulfill({body:fs.readFileSync(W+'/shell.html'),contentType:'text/html'});
  if(u.includes('/rest/v1/site_cfg'))return r.fulfill({body:'[{"v":"v11"}]',contentType:'application/json'});
  const m=u.match(/sd-pub\/(.+)$/);if(m&&m[1].startsWith('m3d-'))return r.fulfill({body:fs.readFileSync('/tmp/claude-0/-home-user-Shift-drift-/2cb06408-63b9-5f65-9ba8-31bf21602d1e/scratchpad/m3d/meshy/'+m[1]),contentType:'model/gltf-binary'});if(m&&m[1].startsWith('models/'))return r.fulfill({body:fs.readFileSync('/tmp/claude-0/-home-user-Shift-drift-/2cb06408-63b9-5f65-9ba8-31bf21602d1e/scratchpad/m3d/glbz/'+m[1].replace('models/','').replace(/\?.*$/,'')),contentType:'model/gltf-binary'});if(m&&m[1].startsWith('tex-'))return r.fulfill({body:fs.readFileSync('/tmp/claude-0/-home-user-Shift-drift-/2cb06408-63b9-5f65-9ba8-31bf21602d1e/scratchpad/m3d/tex/'+m[1].replace('tex-','')),contentType:'image/jpeg'});
  if(m){const f=m[1];if(/^(app-v11\.(js|css)|body-v8\.html)$/.test(f))return r.fulfill({body:fs.readFileSync(W+'/dist/'+f),contentType:'text/plain'});
   if(f.startsWith('film'))return r.fulfill({body:fs.readFileSync(W+'/mock/film.png'),contentType:'image/png'});
   if(f.startsWith('logo'))return r.fulfill({body:fs.readFileSync(W+'/mock/logo.png'),contentType:'image/png'});
   return r.fulfill({body:fs.readFileSync(W+'/mock/car.png'),contentType:'image/png'})}
  const t=u.match(/three@0\.170\.0\/(.+)$/);if(t)return r.fulfill({body:fs.readFileSync(path.join(three,t[1])),contentType:'text/javascript'});
  return r.abort()})}
(async()=>{const mode=process.argv[2]||'desk';
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext(mode==='mob'?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});
 await setup(ctx);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 await p.goto('https://site.test/');await p.waitForTimeout(6000);
 await p.screenshot({path:W+`/shots/${mode}-hero.png`});
 console.log('dbg',JSON.stringify(await p.evaluate(()=>window.SD3?.dbg())));
 await p.evaluate(()=>SDpick(4));await p.waitForTimeout(900);await p.screenshot({path:W+`/shots/${mode}-drive.png`});
 await p.waitForTimeout(2500);await p.screenshot({path:W+`/shots/${mode}-c10.png`});
 await p.evaluate(()=>document.getElementById('night').click());await p.waitForTimeout(800);await p.screenshot({path:W+`/shots/${mode}-night.png`});
 await p.evaluate(()=>document.getElementById('night').click());
 await p.waitForTimeout(3000);
 for(const id of ['lineup','power','journey','why','visit']){await p.evaluate(i=>document.getElementById(i).scrollIntoView(),id);await p.waitForTimeout(1500);await p.screenshot({path:W+`/shots/${mode}-${id}.png`})}
 await p.evaluate(()=>{const f=document.getElementById('film');scrollTo(0,f.offsetTop+f.offsetHeight*.4)});await p.waitForTimeout(800);await p.screenshot({path:W+`/shots/${mode}-film.png`});
 console.log('thumbs left',JSON.stringify(await p.evaluate(()=>window.SD3?.dbg().thumbs)),'rendered',await p.evaluate(()=>[...document.querySelectorAll('img[data-render]')].filter(i=>!i.hidden).length));
 console.log('overflowX',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 console.log(errs.join('\n')||'no errors');await b.close()})();
