import json,collections as C,csv
D=json.load(open('/home/claude/wealth-atlas/data.json'))['p'];W=set(json.load(open('/tmp/wo.json')))
P=[p for p in D if p[2]>=1000];S=[p for p in P if p[7]==0]
f=[p for p in S if p[14] in W];m=[p for p in S if p[14] not in W and p[0].split()[0] in('John','David','Michael')]
o={'men':[[p[0],p[2],p[3],p[6]] for p in m],'women':[[p[0],p[2],p[3],p[6]] for p in f]}
from collections import OrderedDict
cc={}
for p in P:
  c=cc.setdefault(p[3],[0,0,0,0]);w=p[14] in W;c[2 if w else 0]+=1;
  if p[7]==0:c[3 if w else 1]+=1
o['cc']=cc;w=[p for p in P if p[14] in W]
o['n']=dict(all=len(P),women=len(w),built=len(S),wbuilt=len(f),mbuilt=len(S)-len(f),unk=sum(p[7]==3 for p in P),wunk=sum(p[7]==3 for p in w),winh=sum(p[7]==2 for p in w),wgrow=sum(p[7]==1 for p in w),men3=len(m),each=C.Counter(p[0].split()[0] for p in m),menworth=sum(p[2] for p in m),wworth=sum(p[2] for p in f),total=sum(p[2] for p in P))
print(o['n']);json.dump(o,open('d.json','w'),ensure_ascii=False,separators=(',',':'))
r=csv.writer(open('names.csv','w',newline='',encoding='utf-8-sig'));r.writerow(['group','name','fortune, million dollars, 25 December 2026','country of citizenship','where the money came from'])
for g,k in(('Named John, David or Michael','men'),('Women','women')):
  for x in o[k]:r.writerow([g]+x)
print(sorted([(v[1],k,v) for k,v in cc.items() if v[3]==0],reverse=True)[:12]);print({k:cc[k] for k in('us','cn','de','in','ru','ng','fr','gb')})
