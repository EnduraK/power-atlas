const {chromium,devices}=require('playwright');const fs=require('fs');const LIVE=process.argv[2]==='live',W='/home/claude/power-atlas/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader']});
const run=async(name,url,ref,o={},f)=>{const c=await b.newContext({ignoreHTTPSErrors:true,...o}),p=await c.newPage(),E=[],P=[];await p.addInitScript(()=>{window.__countTest=1});p.on('pageerror',e=>E.push(e.message));
await p.route(/workers\.dev/,r=>{const d=r.request().postData();P.push(d);const v=JSON.parse(d||'{}').v;return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'content-type'},body:'{"c":"GB","n":4,"avg":0.5,"all":40,"allAvg":0.5,"by":[]}'})});
if(!LIVE)await p.route(/static\.hf\.space\/(share|together)\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(W+(/share/.test(r.request().url())?'share.js':(/power/.test(r.request().url())?'together.js':'together.old')),'utf8')}));
await p.goto(url,{waitUntil:'load',referer:ref});await p.waitForTimeout(5000);if(f)await f(p);console.log(name,p.url().slice(8,70),P.filter(x=>/visit|day|from|shared/.test(x)),'errors',E);await c.close()};
const B='https://endurak-power-atlas.static.hf.space/';
await run('first visit from reddit',B+'index.html','https://www.reddit.com/');
await run('tagged',B+'index.html?s=yt#cn');
await run('people from inside',B+'people.html',B+'index.html');
await run('other atlas',"https://endurak-architecture-atlas.static.hf.space/index.html",'https://www.youtube.com/');
await run('share laptop',B+'index.html#cn','',{viewport:{width:1280,height:575}},async p=>{await p.locator('#card [data-share]').click();await p.waitForTimeout(300);await p.locator('#shd a').first().click({noWaitAfter:true});await p.waitForTimeout(500)});
await run('numbers',B+'index.html?visits#cn','',{viewport:{width:1280,height:575}},p=>p.screenshot({path:'vis.png'}));
await run('numbers phone',B+'index.html?visits#cn','',devices['iPhone SE'],p=>p.screenshot({path:'vis2.png'}));await b.close()})()
