import json,re,csv
d=json.load(open('2026-worldcup.json'))['matches'];O=[];n=0;late=0;ch=0;chm=set()
SN={'USA':'United States','Turkey':'Türkiye','Bosnia & Herzegovina':'Bosnia'}
for i,m in enumerate(sorted(d,key=lambda m:(m['date'],m.get('num',0)))):
  L=[]
  for t in(1,2):
    for g in m.get('goals%d'%t,[]):
      a=re.match(r'(\d+)(?:\+(\d+))?',str(g['minute']));mi=int(a[1]);st=int(a[2] or 0)
      if m['team1']=='England' and m['team2']=='Argentina' and mi==92:mi,st=90,2
      L.append([3 if mi>90 else 1 if mi<=45 else 2,mi,st,t,g['name'],bool(g.get('owngoal'))])
  L.sort(key=lambda x:x[:3]);s=[0,0];R=[]
  for p,mi,st,t,nm,og in L:
    f=lambda:(s[0]>s[1])-(s[0]<s[1]);b=f();s[t-1]+=1;c=int(f()!=b);n+=1
    if mi==90 and st:
      late+=1;ch+=c
      if c:chm.add(i)
    nm={'Stephan Eustáquio':'Stephen Eustáquio','Ermin Mahmic':'Ermin Mahmić','Sasa Kalajdzic':'Saša Kalajdžić','Marko Arnautovic':'Marko Arnautović','Jáminton Campaz':'Jaminton Campaz'}.get(nm,nm);R.append([mi,st,nm,c if mi==90 and st else 0,t])
  x=m['score'].get('et') or m['score']['ft'];assert s==x,(m,s)
  O.append([SN.get(m['team1'],m['team1']),SN.get(m['team2'],m['team2']),s,R,m['round'] if not m.get('group') else m['group'],m['date'],m['score'].get('p')])
print(len(O),n,late,ch,len(chm),max(len(o[0]+o[1]) for o in O));json.dump(O,open('d.json','w'),ensure_ascii=False,separators=(',',':'))
w=csv.writer(open('late-goals.csv','w',newline='',encoding='utf-8-sig'));w.writerow(['date','stage','team 1','team 2','final score','scorer','minutes after 90','changed the result'])
for o in O:
  for r in o[3]:
    if r[0]==90 and r[1]:w.writerow([o[5],o[4],o[0],o[1],f'{o[2][0]}-{o[2][1]}',r[2],r[1],'yes' if r[3] else 'no'])
