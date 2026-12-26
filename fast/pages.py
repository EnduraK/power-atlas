# The one-time change (26 Dec 2026) that pointed the pages at the fast copies. Kept to show what changed; it reads the pages as they were before.
import re,sys
SHA=sys.argv[1];CD='https://cdn.jsdelivr.net/gh/EnduraK/power-atlas@'+SHA+'/fast/';TH='https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';EC='https://cdn.jsdelivr.net/npm/earcut@2.2.4/dist/earcut.min.js'
FB="<script>/* if a fast copy does not answer, load the original files, in the same order */function FB(f){for(const u of f.split(' '))try{const x=new XMLHttpRequest;x.open('GET',u,false);x.send();if(x.status!==200)continue;const s=document.createElement('script');s.text=x.responseText;document.head.append(s)}catch(e){}}</script>"
def T(n,orig,attr=''): return f'<script src="{CD}{n}.js"{attr} onerror="FB(\'{orig}\')"></script>'
def J(l): return ' '.join('./'+x+'.js' for x in l.split())
three=f'<script src="{TH}" onerror="FB(\'https://unpkg.com/three@0.149.0/build/three.min.js\')"></script>'
ear=f'<script src="{EC}" onerror="FB(\'https://unpkg.com/earcut@2.2.4/dist/earcut.min.js\')"></script>'
def tags(l): return ''.join(f'<script src="./{x}.js"></script>' for x in l.split())
def rd(p): 
    s=open('live/'+p).read(); return re.sub(r'<script>window\.huggingface=.*?</script>','',s)
def head(s,pre,extra=''):
    c='<link rel="preconnect" href="https://cdn.jsdelivr.net"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+''.join(f'<link rel="preload" as="script" href="{u}">' for u in pre)
    m='<meta charset="utf-8">'; assert m in s
    return s.replace(m,m+extra+FB+c,1)
def rep(s,a,b): assert s.count(a)==1,(s.count(a),a[:80]); return s.replace(a,b)
def norm(s): return s.replace('</script>\n<script src=','</script><script src=')
def save(p,s): open('site/'+p,'w').write(s)
t3=f'<script src="{TH}"></script>';te=f'<script src="{EC}"></script>'
# power
s=norm(rd('power-atlas/index.html'))
s=rep(s,t3+te,three+ear)
s=rep(s,tags('map1 map2 data data2 wb voice globe'),T('power-data',J('data data2 wb voice'))+T('power-map',J('map1 map2 globe')))
s=rep(s,tags('together app history reign coups'),T('power-app',J('together app'))+T('power-later',J('history reign coups'),' fetchpriority="low"'))
s=rep(s,"if(H.test(h0))addEventListener('load',()=>{","if(H.test(h0))(f=>document.readyState==='complete'?f():addEventListener('load',f))(()=>{")
go="<script>/* first visit: straight to the 100 people, before anything heavy loads. The place the visitor came from goes along, so the visit is still counted. */\ntry{if(!location.hash&&!/[?&](play=four|four=|q=|visits)/.test(location.search)&&!localStorage['pa-in']){localStorage['pa-in']='1';let h='';try{h=new URL(document.referrer).hostname}catch(e){}const p=new URLSearchParams(location.search),k=/reddit|youtu|linkedin|lnkd|instagram|tiktok|google|whatsapp|endurak-|36lion/.exec(h),v=p.get('s')||(h?k?{youtu:'youtube',lnkd:'linkedin','endurak-':'our-sites','36lion':'our-sites'}[k[0]]||k[0]:/(^|\\.)(t\\.co|x\\.com|twitter\\.com)$/.test(h)?'x':'other':'');const m=document.createElement('meta');m.name='referrer';m.content='no-referrer';document.head.append(m);location.replace('./people.html'+(v?'?s='+encodeURIComponent(v):''))}}catch(e){}</script>"
s=head(s,[TH,CD+'power-data.js',CD+'power-map.js',CD+'power-app.js'],go);save('power-atlas/index.html',s)
s=norm(rd('power-atlas/people.html'));s=rep(s,t3,three)
s=rep(s,tags('data data2 voice wb crowd studio body together people'),T('power-data',J('data data2 wb voice'))+T('people-page',J('crowd studio body together people')))
s=head(s,[TH,CD+'power-data.js',CD+'people-page.js']);s=rep(s,'@media(prefers-reduced-motion:reduce)','@media(max-height:640px) and (min-width:761px){main{bottom:12px}#cw{margin-bottom:10px}#big{font-size:clamp(34px,8.6vh,52px)}#sub{margin-top:10px;min-height:44px;max-width:52ch}#nav{margin-top:10px}#bar{margin-top:6px}#src{margin-top:2px}main .tgf{margin:0;padding:6px 0}main .tg{margin-top:8px}}\n@media(prefers-reduced-motion:reduce)');save('power-atlas/people.html',s)
# architecture
s=norm(rd('architecture-atlas/index.html'));s=rep(s,t3+te,three+ear)
s=rep(s,tags('together map1 map2 data models more studio app'),T('architecture',J('together map1 map2 data models more studio app')))
s=head(s,[TH,CD+'architecture.js']);s=rep(s,'Building 79 models…','Building the street…');save('architecture-atlas/index.html',s)
for p,n,l in(('football-atlas','football','together goals b0 b1 b2 b3 studio body app'),('nigeria-football','nigeria','together data games b0 b1 b2 b3 studio body shots app shoot')):
    s=norm(rd(p+'/index.html'));s=rep(s,t3,three);s=rep(s,tags(l),T(n,J(l)));s=s.replace('<button id="sr">','<button id="sr" aria-label="Find a goal">');s=head(s,[TH,CD+n+'.js']);save(p+'/index.html',s)
# wealth
s=rd('wealth-atlas/index.html')
s=rep(s,'<script src="deep.js"></script><script src="deep2.js"></script>',T('wealth-deep','deep.js deep2.js'))
s=rep(s,'<script src="ask.js"></script><script src="share.js"></script><script src="https://endurak-power-atlas.static.hf.space/talk.js"></script>',f"<script>window.FOUR_SRC='{CD}'</script>"+T('wealth-ask','ask.js share.js')+f'<script src="{CD}talk.js" onerror="FOUR_SRC=\'\';FB(\'https://endurak-power-atlas.static.hf.space/talk.js\')"></script>')
a="Promise.all([...Array(7).keys()].map(i=>fetch('d'+i+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}))).then("
s=rep(s,a,f"fetch('{CD}wealth-data.json').then(r=>{{if(!r.ok)throw 0;return r.json()}}).catch(()=>{a[:-6]}).then(")
s=head(s,[]).replace(FB,FB+f'<link rel="preload" as="fetch" crossorigin href="{CD}wealth-data.json">',1);save('wealth-atlas/index.html',s)
# shared
s=open('live/wealth-atlas/ask.js').read();o="Promise.all([0,1,2].map(i=>fetch('g'+i+'.json').then(r=>r.json())))"
s=rep(s,o,"(window.FOUR_SRC?fetch(FOUR_SRC+'wealth-words.json').then(r=>{if(!r.ok)throw 0;return r.json()}):Promise.reject()).catch(()=>"+o+")");save('wealth-atlas/ask.js',s)
s=open('live/power-atlas/talk.js').read();s=rep(s,"x.src='https://endurak-power-atlas.static.hf.space/explore.js'","x.src=(window.FOUR_SRC||'https://endurak-power-atlas.static.hf.space/')+'explore.js'");save('power-atlas/talk.js',s)
s=open('live/power-atlas/explore.js').read();s=rep(s,"x.src=HF+'sense-'+S+'.js'","x.src=(window.FOUR_SRC||HF)+'sense-'+S+'.js'");save('power-atlas/explore.js',s)
s=open('live/power-atlas/daily.js').read()
k="document.body.append(b)};";i=s.index("const tab=()=>");j=s.index(k,i);s=s[:j]+"if(S==='architecture-atlas')b.style.top='34%';"+s[j:];save('power-atlas/daily.js',s)
s=open('live/power-atlas/share.js').read();i=s.index('const k=document');s=s[:i]+f"""The talk, ask and daily files come as small fast copies (fast/build.mjs); if those do not answer, the originals next to this file are used. */
const H='https://endurak-power-atlas.static.hf.space/',go=(b,e)=>{{const k=document.createElement('script');k.src=b+'talk.js';k.onerror=e;document.head.append(k)}};window.FOUR_SRC=window.FOUR_SRC||'{CD}';go(window.FOUR_SRC,()=>{{window.FOUR_SRC=H;go(H)}})}})();
""" if False else s[:i]+f"""/* talk, ask and daily come as small fast copies (fast/build.mjs). If those do not answer, the originals next to this file are used. */
const H='https://endurak-power-atlas.static.hf.space/',go=(b,e)=>{{const k=document.createElement('script');k.src=b+'talk.js';k.onerror=e;document.head.append(k)}};window.FOUR_SRC=window.FOUR_SRC||'{CD}';go(window.FOUR_SRC,()=>{{window.FOUR_SRC=H;go(H)}})}})();
""";save('power-atlas/share.js',s)
