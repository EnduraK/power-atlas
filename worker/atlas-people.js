// atlas-people: guesses counted by country, and corrections waiting for a person to check. No names, addresses or devices are kept with a guess.
// Fake counts: each address gets a limited number of tries. Addresses live only in this program's memory for an hour, scrambled, and are never saved.
const OK=new Set(["power-atlas","architecture-atlas","football-atlas","nigeria-football"]);
const site=o=>{const m=/^https:\/\/endurak-([a-z-]+)\.static\.hf\.space$/.exec(o);return m&&OK.has(m[1])?m[1]:""};
const T=["CREATE TABLE IF NOT EXISTS g(a TEXT,q TEXT,c TEXT,n INTEGER,s REAL,PRIMARY KEY(a,q,c))","CREATE TABLE IF NOT EXISTS fix(id INTEGER PRIMARY KEY,a TEXT,item TEXT,said TEXT,should TEXT,src TEXT,c TEXT,at TEXT,status TEXT DEFAULT 'waiting')"];
let ready;const seen=new Map(),salt=crypto.randomUUID(),HOUR=36e5;
// true when this address did the same thing more than max times in the last ms
const over=(k,max,ms)=>{const t=Date.now();if(seen.size>20000)for(const[x,l]of seen)if(t-l[l.length-1]>HOUR)seen.delete(x);if(seen.size>40000)seen.clear();const l=(seen.get(k)||[]).filter(x=>t-x<ms);if(l.length>=max){seen.set(k,l);return true}l.push(t);seen.set(k,l);return false};
const hide=async x=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+x)))].slice(0,9).map(y=>y.toString(36)).join("-");
const BOT=/bot|crawl|spider|slurp|headless|python|curl|wget|scrapy|monitor|preview|facebookexternalhit/i,COUNT=/^(visit|back|shared|day-|from-)/;
export default{async fetch(r,env){const o=r.headers.get("origin")||"",a=site(o),h={"Access-Control-Allow-Origin":a?o:"null","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"content-type","Vary":"Origin","content-type":"application/json","cache-control":"no-store"},say=(x,c=200)=>new Response(JSON.stringify(x),{status:c,headers:h});
if(r.method==="OPTIONS")return new Response(null,{headers:h});if(!a||r.method!=="POST")return say({error:"no"},403);
let b;try{const t=await r.text();if(t.length>3000)throw 0;b=JSON.parse(t)}catch(e){return say({error:"bad"},400)}
const me=await hide(r.headers.get("cf-connecting-ip")||"none"),bot=BOT.test(r.headers.get("user-agent")||"");
if(over("all"+me,240,HOUR/6))return say({error:"Too many at once. Try again in ten minutes."},429);
const db=env.DB;ready=ready||db.batch(T.map(x=>db.prepare(x)));try{await ready}catch(e){ready=null;return say({error:"store"},503)}
const c=/^[A-Z]{2}$/.test(r.cf?.country||"")?r.cf.country:"XX",s=(x,n)=>String(x??"").trim().slice(0,n);
if(b.q!==undefined){const q=s(b.q,60),v=+b.v;if(!/^[a-zA-Z0-9:_-]{2,60}$/.test(q)||!Number.isFinite(v)||v<0||v>5000)return say({error:"bad"},400);
const count=COUNT.test(q),read=count&&v===0;if(count&&v!==0&&v!==1)return say({error:"bad"},400);
// reading adds nothing. One connection adds at most 6 visits in half an hour (a family can share one), and 40 guesses an hour on a question (a class can too)
const skip=read||bot||over(q+me,count?6:40,count?HOUR/2:HOUR);
if(!skip)await db.prepare("INSERT INTO g VALUES(?,?,?,1,?) ON CONFLICT(a,q,c) DO UPDATE SET n=n+1,s=s+excluded.s").bind(a,q,c,v).run();
const L=(await db.prepare("SELECT c,n,s FROM g WHERE a=? AND q=?").bind(a,q).all()).results,m=L.find(x=>x.c===c),n=L.reduce((t,x)=>t+x.n,0),S=L.reduce((t,x)=>t+x.s,0);
return say({c,n:m?m.n:0,avg:m?m.s/m.n:0,all:n,allAvg:n?S/n:0,by:L.filter(x=>x.n>=20&&x.c!=="XX").map(x=>[x.c,x.s/x.n,x.n])})}
const f={item:s(b.item,160),said:s(b.said,400),should:s(b.should,600),src:s(b.src,400)};if(f.should.length<3||!/^https?:\/\/[^\s]+\.[^\s]+/.test(f.src))return say({error:"Add what is right and a link to a source."},400);
if(bot||over("fix"+me,6,HOUR))return say({error:"That is many corrections in one hour. Please send the rest later."},429);
if((f.should.match(/https?:\/\//g)||[]).length>2)return say({error:"Put one link in the source box, and plain words above it."},400);
if(await db.prepare("SELECT 1 x FROM fix WHERE a=? AND item=? AND should=? LIMIT 1").bind(a,f.item,f.should).first())return say({ok:1});
const d=(await db.prepare("SELECT count(*) n FROM fix WHERE at>datetime('now','-1 day')").first()).n;if(d>=300)return say({error:"Many corrections came in today. Please try again tomorrow."},429);
await db.prepare("INSERT INTO fix(a,item,said,should,src,c,at) VALUES(?,?,?,?,?,?,datetime('now'))").bind(a,f.item,f.said,f.should,f.src,c).run();return say({ok:1})}};
