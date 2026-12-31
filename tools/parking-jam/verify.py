# every level: winnable, same twice, deal time, `has` is on the lot, some car can always move, old rules of size; run in the real page
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8441','-d','/home/claude/wt-parking'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL); time.sleep(.8)
try:
  with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':393,'height':759}); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text))
    g.goto('http://localhost:8441/'); g.evaluate("()=>{prefs.seen=Object.keys(parking.mechs).map(k=>'parking.'+k).join(' ');prefs['how-parking']=1;STATS['parking:levels']={played:1,level:999};go('parking')}"); g.wait_for_timeout(500)
    tot=dict(bad=[],ms=[],stuck=0,states=0,nodes=0); rows=[]
    for a in range(1,int(sys.argv[1]) if len(sys.argv)>1 else 161,10):
        r=g.evaluate("""a=>{const out=[];const T=parking;
          const dealt=L=>{Levels.pick.parking=L;let t=performance.now();seeded(T.levelSeed(L),()=>{T.dealtMs=0;const s=performance.now();T.st={...T.gen(L),slots:[]};T.dealtMs=performance.now()-s});return T.st};
          for(let L=a;L<a+10;L++){ const inf=T.levelInfo(L),st=dealt(L),ms=T.dealtMs,s1=JSON.stringify(st),same=JSON.stringify(dealt(L))===s1,bad=[];
            if(!same)bad.push('not same'); const c=parkLevel(L);
            if(st.cars.length!==c.N||st.cars.length%3)bad.push('cars '+st.cars.length+'/'+c.N);
            const cnt={};st.cars.forEach(x=>cnt[x.c]=(cnt[x.c]||0)+1);if(Object.values(cnt).some(n=>n%3))bad.push('colors');
            const on={bed:st.walls.length>0,mystery:st.cars.some(x=>x.hid),gate:st.gates.length>0,garage:st.garages.length>0,ice:st.cars.some(x=>x.ice),key:st.cars.some(x=>x.key)&&st.cars.some(x=>x.lock),pair:st.cars.some(x=>x.tie!=null)};
            for(const k in on)if(on[k]!==inf.has.includes(k))bad.push('has '+k);
            if(st.C>9||st.R>13)bad.push('size');
            /* play the solver's way with an independent check of every step on the square map */
            const S={...JSON.parse(s1),slots:[]};T.st=S;let w=0,k=0;const row={};
            const step=u=>{const gone=T.gone(),occ=T.occ(),team=u.ids.map(i=>S.cars[i]);
              for(const x of team){ if(x.gone||T.inside(x))return 'gone/inside'; if(x.ice&&x.ice>gone)return 'ice'; if(x.lock&&S.cars.some(y=>y.key&&!y.gone))return 'lock'; if(!T.path(x,S.C,S.R).every(q=>occ[q]<0))return 'way'; }
              team.forEach(x=>{x.gone=true;row[x.c]=(row[x.c]||0)+1;w++;}); team.forEach(x=>{if(row[x.c]>=3){row[x.c]-=3;w-=3}}); S.gates=S.gates.filter(q=>q.n>T.gone());
              S.slots=Object.keys(row).flatMap(q=>Array(row[q]).fill(0).map(()=>({c:+q}))); return w>=7?'full':'';};
            const ms0=T.moves(JSON.parse(s1)); while(S.cars.some(x=>!x.gone)){const id=T.solveNext();if(id==null){bad.push('no way at '+k);break}const e=step(ms0.find(u=>u.id===id));if(e){bad.push('step '+k+' '+e);break}k++;}
            /* wandering at random, ignoring the row: never stuck, and rules() agrees with the map */
            let states=0,stuck=0; for(let r=0;r<12;r++){const Q={...JSON.parse(s1),slots:[]};T.st=Q;let left=ms0.slice();while(left.length){const occ=T.occ(),gone=T.gone();const ok=u=>u.ids.every(i=>{const x=Q.cars[i];return !T.inside(x)&&!(x.ice&&x.ice>gone)&&!(x.lock&&Q.cars.some(y=>y.key&&!y.gone))&&T.path(x,Q.C,Q.R).every(q=>occ[q]<0)});
                const f=left.filter(ok);let a=0,b=0;Q.cars.forEach(x=>{if(x.gone)x.id<32?a|=1<<x.id:b|=1<<x.id-32});const f2=left.filter(u=>!(u.a&~a)&&!(u.b&~b)&&gone>=u.need);
                if(f.length!==f2.length||f.some((x,i)=>x!==f2[i])){bad.push('rules differ');break} states++; if(!f.length){stuck++;break}
                const u=f[Math.random()*f.length|0];u.ids.forEach(i=>Q.cars[i].gone=true);left=left.filter(x=>x!==u);Q.gates=Q.gates.filter(q=>q.n>T.gone());}}
            const ff=ms0.filter(u=>!u.a&&!u.b&&!u.need).length;
            out.push({L,bad,ms:+ms.toFixed(1),states,stuck,N:st.cars.length,lot:st.C+'x'+st.R,free:ff,hard:inf.hard,has:inf.has.join(' ')}); }
          return out}""",a)
        for x in r:
            tot['states']+=x['states']; tot['stuck']+=x['stuck']; tot['ms'].append(x['ms'])
            if x['bad'] or x['stuck']: print('BAD',x)
        rows+=r
    d=[x['ms'] for x in rows if x['L']<=120]; e=[x['ms'] for x in rows if x['L']>120]
    print(len(rows),'levels, bad:',[x['L'] for x in rows if x['bad']],'| states walked',tot['states'],'stuck',tot['stuck'],'| deal ms designed max',max(d),'avg',round(sum(d)/len(d),1),'| beyond max',max(e or [0]),'avg',round(sum(e)/max(1,len(e)),1)); print('levelInfo x160 ms:',g.evaluate("()=>{const t=performance.now();for(let i=1;i<=160;i++)parking.levelInfo(i);return performance.now()-t}"))
    print('errs',errs)
finally: srv.kill()
