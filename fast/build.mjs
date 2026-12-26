/* Makes the small, fast copies the atlases load. Run: node fast/build.mjs   (npm i esbuild@0.25.0 first)
   The files in the five Hugging Face Spaces stay the originals: change those first, then run this, commit, push,
   and put the new commit number in each page (search for "power-atlas@" in index.html, people.html and share.js).
   node fast/build.mjs --check   says whether a copy is older than its original.
   LIVE=folder reads the originals from folder/<space>/ instead of the web. */
import {transform} from 'esbuild';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),L=process.env.LIVE,AA='https://cdn.jsdelivr.net/gh/EnduraK/architecture-atlas@c3e636ad7b6e6212d8941c103dfdb9cbda098fe0/',PP='https://cdn.jsdelivr.net/gh/EnduraK/power-atlas@2b8707b335848bcf769b6038f4b4a3cc9e5f76a9/';
const P='power-atlas/',A='architecture-atlas/',W='wealth-atlas/',F='football-atlas/',N='nigeria-football/',b=['b0','b1','b2','b3','studio','body'];
const S={'power-data':['data','data2','wb','voice'].map(x=>P+x),'power-map':['map1','map2','globe'].map(x=>P+x),'power-app':['together','app'].map(x=>P+x),'power-later':['history','reign','coups'].map(x=>P+x),
'people-page':[...['crowd','studio','body','together'].map(x=>P+x),PP+'people'],
architecture:[...['together','map1','map2','data','more','studio'].map(x=>A+x),...['models','parts','days','people','app'].map(x=>AA+x)],
football:['together','goals',...b,'app'].map(x=>F+x),nigeria:['together','data','games',...b,'shots','app','shoot'].map(x=>N+x),
'wealth-deep':['deep','deep2'].map(x=>W+x),'wealth-ask':['ask','share'].map(x=>W+x),
...Object.fromEntries(['talk','explore','daily','four','sense-power-atlas','sense-architecture-atlas'].map(x=>[x,[P+x]]))};
const get=async f=>{const e=/\.json$/.test(f)?'':'.js';if(L&&!/^https/.test(f))return fs.readFileSync(path.join(L,f+e),'utf8');const u=/^https/.test(f)?f+e:`https://endurak-${f.split('/')[0]}.static.hf.space/${f.split('/')[1]}${e}`,r=await fetch(u);if(!r.ok)throw Error(r.status+' '+u);return r.text()};
const out={};for(const[k,v]of Object.entries(S)){const t=(await Promise.all(v.map(get))).join('\n;\n');out[k+'.js']='/* (c) 2026 Khalik Oketokoun. All rights reserved. Made by fast/build.mjs from the original files. */\n'+(await transform(t,{loader:'js',minifyWhitespace:true,minifySyntax:true,charset:'utf8',legalComments:'none',target:'es2022'})).code}
out['wealth-data.json']='['+(await Promise.all([0,1,2,3,4,5,6].map(i=>get(W+'d'+i+'.json')))).join(',')+']';out['wealth-words.json']='['+(await Promise.all([0,1,2].map(i=>get(W+'g'+i+'.json')))).join(',')+']';
let old=0;for(const[k,v]of Object.entries(out)){const p=path.join(here,k),same=fs.existsSync(p)&&fs.readFileSync(p,'utf8')===v;if(process.argv.includes('--check')){if(!same){old++;console.log('OUT OF DATE',k)}}else{fs.writeFileSync(p,v);console.log(k,v.length)}}
if(process.argv.includes('--check')){console.log(old?old+' to rebuild':'All copies match the originals');process.exit(old?1:0)}
