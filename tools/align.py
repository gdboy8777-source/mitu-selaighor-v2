#!/usr/bin/env python3
"""Audio-guided sentence alignment.
Inputs : ../storyboard/blocks.json (storyboard parsed), env.json (10ms RMS envelope of the supplied audio)
Output : ../src/film/cues.json  -> per block: sentences [{text,s,e}] in seconds taken from the REAL audio.
Method : speech/pause segmentation of the real audio, then monotone DP that assigns every storyboard sentence
         (in order) to one or more detected speech segments (storyboard time windows are only a soft prior)."""
import json,re,sys,math
env=json.load(open(sys.argv[1])); blocks=json.load(open(sys.argv[2])); out=sys.argv[3]
PAUSE=float(sys.argv[4]) if len(sys.argv)>4 else 0.22
def seg(thr,pause,minsp=0.12):
    segs=[];st=None;q=0
    for i,v in enumerate(env):
        if v>=thr:
            if st is None: st=i
            q=0
        elif st is not None:
            q+=1
            if q>=pause*100: segs.append((st/100,(i-q+1)/100)); st=None;q=0
    if st is not None: segs.append((st/100,len(env)/100))
    return [s for s in segs if s[1]-s[0]>=minsp]
S=seg(0.012,PAUSE)
SENT=re.compile(r'[^।?!…]+[।?!…]*(?:\s*\.\.\.)?')
items=[] # sentences
for bi,b in enumerate(blocks):
    t=b['audio']
    if not t: continue
    parts=[p.strip() for p in SENT.findall(t) if p.strip(' .।')]
    merged=[]
    for p in parts:
        if merged and len(merged[-1])<14: merged[-1]+=' '+p
        else: merged.append(p)
    if len(merged)>1 and len(merged[-1])<10:
        last=merged.pop(); merged[-1]+=' '+last
    tot=sum(len(x) for x in merged); g0=b['f0']/30; g1=b['f1']/30; acc=0
    for x in merged:
        items.append(dict(b=bi,text=x,w=len(x),g=g0+(g1-g0)*acc/tot, ge=g0+(g1-g0)*(acc+len(x))/tot)); acc+=len(x)
N=len(items); M=len(S); print('sentences',N,'segments',M)
RATE=13.0
INF=1e18
def gcost(i,r,p,q):
    w=sum(items[k]['w'] for k in range(i,i+r))
    spoken=sum(S[k][1]-S[k][0] for k in range(p,q+1))
    span=S[q][1]-S[p][0]
    D=w/RATE
    c=2.0*((spoken-D)/(D+1.2))**2*0.6+2.0*((span-D)/(D+1.5))**2*0.4
    c+=((S[p][0]-items[i]['g'])/2.5)**2
    c+=((S[q][1]-items[i+r-1]['ge'])/3.5)**2*0.5
    c+=0.12*(q-p)+0.15*(r-1)
    if len({items[k]['b'] for k in range(i,i+r)})>1 and not items[i+r-2]['text'].rstrip().endswith('...'): c+=3.0
    return c
from collections import defaultdict
f=[dict() for _ in range(N+1)]; back={}
f[0][0]=0.0
for i in range(N):
    for j,cv in list(f[i].items()):
        gi=items[i]['g']
        for s in range(0,7):
            p=j+s
            if p>=M: break
            if S[p][0]>gi+25: break
            if S[p][0]<gi-25: continue
            for q in range(p,min(M,p+6)):
                for r in (1,2,3):
                    if i+r>N: break
                    c=cv+gcost(i,r,p,q)+0.5*s
                    k=q+1
                    if c<f[i+r].get(k,INF): f[i+r][k]=c; back[(i+r,k)]=(i,j,p,q,r)
best=min(f[N].items(),key=lambda kv:kv[1]); print('cost',best[1], 'per sent',best[1]/N)
st=(N,best[0]); asg=[]
while st[0]>0:
    i,j,p,q,r=back[st]; asg.append((i,r,p,q)); st=(i,j)
asg.reverse()
for (i,r,p,q) in asg:
    segs=S[p:q+1]; spoken=sum(e-s for s,e in segs); w=sum(items[k]['w'] for k in range(i,i+r))
    def at(u):
        rest=u*spoken
        for s,e in segs:
            if rest<=e-s+1e-9: return s+rest
            rest-=e-s
        return segs[-1][1]
    acc=0
    for k in range(i,i+r):
        a=at(acc/w); acc+=items[k]['w']; b=at(acc/w)
        items[k]['s']=round(a,3); items[k]['e']=round(b,3); items[k]['seg']=[p,q]
res=[[] for _ in blocks]
for it in items: res[it['b']].append(dict(text=it['text'],s=it['s'],e=it['e'],seg=it['seg']))
json.dump(dict(blocks=res,segments=S),open(out,'w'),ensure_ascii=False)
# report
bad=0
for bi,b in enumerate(blocks):
    if not res[bi]: continue
    d=res[bi][0]['s']-b['f0']/30
    if abs(d)>2.0: bad+=1; print('block',bi,b['who'],'guide',round(b['f0']/30,1),'got',res[bi][0]['s'],'delta',round(d,2))
print('blocks with |delta|>2s:',bad)
