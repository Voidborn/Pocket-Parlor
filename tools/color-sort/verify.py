# all levels: dealt as the search tool deals them, twice the same, solvable (page solver, replayed with separately written rules), mechanics as announced;
# random positions: dead-end check and hint solver against the C solver
import subprocess,time,sys,collections
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8161','-d','/home/claude/wt-bottles'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL); time.sleep(.8)
SETUP="""()=>{STATS['bottles:levels']={level:9999};go('bottles')}"""
JS="""()=>{
 const T={small:1,funnel:2,only:3,lock:4,cloth:5,ice:6};
 window.dealL=L=>{Levels.pick.bottles=L;bottles.started=false;const t=performance.now();seeded(bottles.levelSeed(L),()=>bottles.newGame('levels'));return performance.now()-t};
 window.dump=st=>st.b.map((x,i)=>{const m=st.m&&st.m[i];return (m?T[m.k]:0)+':'+(m?(m.c!=null?m.c:m.n||0):0)+':'+x.map(c=>String.fromCharCode(97+c)).join('')}).join(' ');
 // the rules once more, written on their own
 window.play=(st,path)=>{const b=st.b.map(x=>x.slice()),m=st.m||[],cap=st.cap;let p=0;const fin=x=>x.length===cap&&new Set(x).size===1;const open=i=>{const k=m[i];if(!k)return true;const f=b.filter(fin);if(k.k==='lock')return f.some(x=>x[0]===k.c);if(k.k==='cloth')return f.length>=k.n;if(k.k==='ice')return p>=k.n;return true};
   for(const [i,j] of path){if(i===j||!open(i)||!open(j)||!b[i].length||fin(b[i])||m[i]&&m[i].k==='funnel')return 'bad move';const c=b[i].at(-1),mx=m[j]&&m[j].k==='small'?2:cap;if(m[j]&&m[j].k==='only'&&m[j].c!==c)return 'tag';if(b[j].length&&b[j].at(-1)!==c||b[j].length>=mx)return 'target';let n=0;while(b[i].length&&b[i].at(-1)===c&&b[j].length<mx){b[j].push(b[i].pop());n++}p++}
   return b.every(x=>!x.length||fin(x))&&m.every((k,i)=>open(i))?'ok':'unsolved'};
}"""
try:
  with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':393,'height':759}); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto('http://localhost:8161/'); g.evaluate(SETUP); g.wait_for_timeout(500); g.evaluate('closeModal()'); g.evaluate(JS)
    r=g.evaluate("""()=>{const out=[];for(let L=1;L<=280;L++){const ms=dealL(L),a=JSON.stringify(bottles.st),d=dump(bottles.st),st=JSON.parse(a);const has=bottles.levelInfo(L).has.join(),on=bottles.onBoard().join();dealL((L*37)%160+1);const ms2=dealL(L);const t=performance.now(),path=bottles.solve(bottles.st.b,0),sm=performance.now()-t;
      out.push([L,JSON.stringify(bottles.st)===a,Math.max(ms,ms2),path?play(st,path):String(path),path?path.length:0,sm,has===on,d,has,!!bottles.levelInfo(L).hard,bottles.st.b.length])}return out}""")
    c={int(l.split()[0]):l.split('|')[1].strip() for l in open('gen/check.txt')}
    print('levels',len(r),'| dealt differently the 2nd time',[x[0] for x in r if not x[1]],'| not solved by page + replay',[(x[0],x[3]) for x in r if x[3]!='ok'],'| has wrong',[x[0] for x in r if not x[6]],'| differs from C',[x[0] for x in r if x[0]<=160 and x[7]!=c[x[0]]])
    print('deal ms max %.1f mean %.1f | solve ms max %.0f mean %.0f'%(max(x[2] for x in r),sum(x[2] for x in r)/len(r),max(x[5] for x in r),sum(x[5] for x in r)/len(r)),'| most bottles',max(x[10] for x in r),'| hard',[x[0] for x in r if x[9]][:14])
    first={}; 
    for x in r:
        for k in x[8].split(','): first.setdefault(k,x[0])
    print('first seen',first); t=time.time(); g.evaluate("()=>{for(let k=0;k<100;k++)for(let L=1;L<=120;L++)bottles.levelInfo(L)}"); print('levelInfo x120: %.2f ms'%((time.time()-t)*10))
    n=int(sys.argv[1]) if len(sys.argv)>1 else 4
    # random play: every position with what the page says about it
    pos=g.evaluate("""n=>{const out=[];const T={small:1,funnel:2,only:3,lock:4,cloth:5,ice:6};let seed=1;for(let L=1;L<=160;L++)for(let r=0;r<n;r++){dealL(L);const st=bottles.st;if(r%2){st.b.push([]);if(st.hide)st.hide.push(0)}seeded(++seed,()=>{for(let d=0;d<150;d++){
       const all=bottles.pours(st.b,st.p,true);const t0=performance.now(),tr=bottles.trapped(),t1=performance.now();const s=(d%6===5||tr)?bottles.solve(st.b,st.p):0;const t2=performance.now();
       out.push([L,r,d,tr,s===0?'-':s?play1(st,s):String(s),t1-t0,t2-t1,[st.b.length,st.cap,st.p].concat(st.b.flatMap((x,i)=>{const m=st.m&&st.m[i];return [m?T[m.k]:0,m?(m.c!=null?m.c:m.n||0):0,x.length,...x]})).join(' ')]);
       if(!all.length||tr||bottles.solved(st.b))break;let w=all.map(([i,j,k])=>st.b[j].length?(k+st.b[j].length===st.cap?20:6):1),x=Math.random()*w.reduce((a,b)=>a+b),q=0;while(q<w.length-1&&(x-=w[q])>0)q++;const [i,j,k]=all[q];st.b=bottles.poured(st.b,i,j,k);st.p++}})}return out}""".replace('play1(st,s)',"'path'"),n)
    o=subprocess.run(['gen/cs','pos'],input='\n'.join(x[7] for x in pos),capture_output=True,text=True).stdout.split(); assert len(o)==len(pos)
    fa=[x[:3] for x,y in zip(pos,o) if x[3] and y!='0']; print('positions',len(pos),'C says dead',o.count('0'),'undecided',o.count('-1'),'| alarms',sum(x[3] for x in pos),'false alarms',fa)
    print('hint solver vs C',collections.Counter((x[4],y) for x,y in zip(pos,o) if x[4]!='-'),'max ms trapped %.0f solve %.0f mean solve %.0f'%(max(x[5] for x in pos),max(x[6] for x in pos),sum(x[6] for x in pos)/max(1,sum(x[4]!='-' for x in pos))))
    # alarms once more, trying every legal pour without any shortcut
    print('alarms, searched without shortcuts [solvable, dead, too big]:',g.evaluate('''p=>{const K=['','small','funnel','only','lock','cloth','ice'],o=[0,0,0];for(const s of p){const v=s.split(' ').map(Number);let q=3;const b=[],m=[];for(let i=0;i<v[0];i++){const [t,x,l]=v.slice(q,q+3);b.push(v.slice(q+3,q+3+l));m.push(t?{k:K[t],c:x,n:x}:null);q+=3+l}
      bottles.CAP=v[1];bottles.st={b,m,cap:v[1],p:v[2]};const mx=Math.max(0,...m.map(k=>k&&k.k==='ice'?k.n:0)),seen=new Set([JSON.stringify([b,Math.min(mx,v[2])])]),Q=[[b,v[2]]];let r=1;
      for(let h=0;h<Q.length&&r===1;h++){const [c,p]=Q[h];if(bottles.solved(c)){r=0;break}const sh=bottles.shut(c,p);for(let i=0;i<c.length;i++)if(!bottles.full(c[i]))for(let j=0;j<c.length;j++){const n=bottles.amt(c,i,j,sh);if(!n)continue;const d=bottles.poured(c,i,j,n),k=JSON.stringify([d,Math.min(mx,p+1)]);if(!seen.has(k)){seen.add(k);Q.push([d,p+1]);if(Q.length>300000){r=2;break}}}}
      o[r]++}return o}''',[x[7] for x in pos if x[3]]))
    # how long after a position is lost the player hears about it
    lag=[];never=0;runs=collections.defaultdict(list)
    for x,y in zip(pos,o): runs[(x[0],x[1])].append((x[3],y))
    for v in runs.values():
        d=next((i for i,(a,y) in enumerate(v) if y=='0'),None)
        if d is None: continue
        a=next((i for i,(t,y) in enumerate(v) if t),None)
        if a is None: never+=1
        else: lag.append(a-d)
    lag.sort(); print('runs lost',len(lag)+never,'never told',never,'pours until told: median',lag[len(lag)//2],'90%',lag[int(len(lag)*.9)],'max',lag[-1]); print('errs',errs)
finally: srv.kill()
