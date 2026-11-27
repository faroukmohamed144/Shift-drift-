const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const T=process.env.THREE,M=process.env.M;
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=u.startsWith('/three/')?path.join(T,u.slice(7)):path.join(M,u);
 try{const b=fs.readFileSync(f);s.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});s.end(b)}catch(e){s.writeHead(404);s.end()}}).listen(8765);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1000,height:700}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 for(const id of process.argv.slice(2)){await p.goto(`http://localhost:8765/viewer.html?m=/glb/${id}.glb`);await p.waitForFunction(()=>window.ready,null,{timeout:120000});
  console.log(id,JSON.stringify(await p.evaluate(()=>info)));
  for(const [n,v] of Object.entries(process.env.ONE?{fq:[.8,.18,.6]}:{fq:[.8,.18,.6],side:[.05,.12,1],rear:[-.75,.25,.6],front:[1,.08,.02]})){await p.evaluate(([v,d])=>shot(v[0],v[1],v[2],d),[v,id.startsWith('c')?11:9]);await p.screenshot({path:`${M}/shots/${id}-${n}.png`})}}
 await b.close();srv.close()})();
