# last step for every story page: the visitor's own part comes early, one real question to argue about, and the rest folded until somebody asks for it
import re,sys
SHA=sys.argv[1];B='https://cdn.jsdelivr.net/gh/EnduraK/power-atlas@'+SHA+'/press/'
P={'/home/claude/press/born.html':('power-atlas-story-born','Should every leader have to leave after a fixed time?','Yes, always','No, let the voters decide','band'),
'/home/claude/press/w/names.html':('wealth-atlas-story-names','Is anybody really self-made?','Yes, some people are','No, somebody always helps','s g'),
'/home/claude/press/a/shorter.html':('architecture-atlas-story-shorter','You can stand on top of one of them. Which?','The Great Pyramid','The Burj Khalifa','s g'),
'/home/claude/press/f/ninety.html':('football-atlas-story-ninety','Do you ever leave before the end?','Yes, to beat the traffic','Never, not once','s g gg')}
CSS='''.fold{padding-block:0!important}.fold summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;padding-block:26px}.fold summary::-webkit-details-marker{display:none}.fold summary h2{font-size:clamp(26px,3vw,38px)}.fold summary::after{content:'+';font-size:42px;line-height:1;font-weight:500}.fold details[open] summary::after{content:'\\2212'}.fold details[open]{padding-bottom:clamp(40px,5vw,72px)}'''
for f,(i,q,y,n,c) in P.items():
    s=open(f).read();s=re.sub(r'power-atlas@(?:[0-9a-f]{40}|__SHA__)/press/','power-atlas@'+SHA+'/press/',s)
    if 'id="talk"' not in s:
        for a,b in(('For editors','Want to print it?'),('How it was counted','How do we know?')):
            m=re.search(r'<section class="([^"]*)"><div class="(in|w)"><h2>'+a+'</h2>(.*?)</div></section>',s,re.S);assert m,(f,a)
            s=s[:m.start()]+f'<section class="{m[1]} fold"><div class="{m[2]}"><details><summary><h2>{b}</h2></summary>{m[3]}</details></div></section>'+s[m.end():]
        e=s.index('<section',0);k=re.search(r'<section class="[^"]*fold"',s).start();w='w' if c=='band' else 'in'
        s=s[:k]+f'<section class="{c}"><div class="{w}"><h2>{q}</h2><div id="talk" data-id="{i}" data-q="{q}" data-y="{y}" data-n="{n}"></div></div></section>'+s[k:]
        s=s.replace('</style>',CSS+'</style>',1);j=s.rindex('</body>');s=s[:j]+f'<script src="{B}story-talk.js"></script>'+s[j:]
    def r(a,b,must=1):
        global s;assert not must or s.count(a)==1,(f,a,s.count(a));s=s.replace(a,b)
    if 'born.html' in f and 'your country?' not in s:
        m=re.search(r'<section class="band"><div class="w find">.*?</section>',s,re.S);x=m[0];s=s.replace(x,'').replace('<main>','<main>'+x);r('Now look up yours','What about your country?')
    if 'names.html' in f and 'Is your name here?' not in s:
        r('<h2>Look closer</h2>','<h2>Is your name here?</h2>');r('value="Mohamed"','placeholder="Your first name"');r('>Type a first name<','>Your first name<');r('>Choose a country<','>Your country<')
        r('</ol></section><section class="b g">','</ol><button class="al">Show all 110</button></section><section class="b g">');k=s.index('</ol></section></div>');s=s[:k]+'</ol><button class="al">Show all 111</button>'+s[k+5:]
        r('</style>','.al{display:none}@media(max-width:900px){.two ol:not(.op) li:nth-child(n+13){display:none}.two ol:not(.op)+.al{display:block;font:inherit;font-weight:700;color:inherit;background:none;border:2.5px solid currentColor;border-radius:26px;min-height:52px;padding:0 24px;margin-top:22px;cursor:pointer}}</style>')
        r("name();\n","name();document.querySelectorAll('.al').forEach(b=>b.onclick=()=>b.previousElementSibling.classList.add('op'));\n")
    if 'shorter.html' in f and 'when you were born' not in s:
        r('<h2>Pick a year</h2>','<h2>What was tallest when you were born?</h2>');r('>The year<','>Your year<');r('max="2026" value="1800"','max="2026" value="1995"')
    open(f,'w').write(s);print(f,len(s.encode()))
