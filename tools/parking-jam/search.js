const {parking,parkLevel,PARK,seeded}=require('./harness.js'), fs=require('fs');
const from=+process.argv[2],to=+process.argv[3],K=+process.argv[4]||600,OUT=process.argv[5]||'seeds.json';
function careless(ms){let a=0,b=0,g=0,w=0,left=ms;const cnt=Array(9).fill(0);while(left.length){const f=left.filter(u=>!(u.a&~a)&&!(u.b&~b)&&g>=u.need);if(!f.length)throw Error('stuck');let p=[],t=-1;for(const u of f){const s=Math.max(...u.cs.map(c=>cnt[c]));if(s>t){t=s;p=[u]}else if(s===t)p.push(u)}const u=p[Math.random()*p.length|0];a|=u.la;b|=u.lb;g+=u.n;w+=parking.park(cnt,u);if(w>=7)return false;left=left.filter(x=>x!==u)}return true}
const rate=(ms,n)=>{let s=0,c=0;for(let i=0;i<n;i++){if(parking.trial(ms))s++;if(careless(ms))c++}return [s/n,c/n]};
const base=[.97,.9,.82,.75,.69,.63,.57,.52,.47,.43,.39,.35], off=[.2,.08,.05,0,-.06,.1,.02,-.08,.04,-.25];
const teach=[1,2,3,4,5,6,7,14,22,32,42,52,62];
function target(L){ const k=(L-1)/10|0,p=(L-1)%10,c=parkLevel(L); if(teach.includes(L)) return .97; if(p===9) return Math.max(.14,[.8,.6,.52,.44,.36,.3,.26,.22,.19,.17,.15,.14][k]); if(c.hard) return Math.max(.18,base[k]-.2); return Math.min(.97,Math.max(.2,base[k]+off[p])); }
/* longest chain of cars that wait for each other */
function facts(st,ms){ const m=parking.rules(st), N=st.cars.length, d=Array(N).fill(1); let chain=1;
  for(let i=N-1;i>=0;i--){ for(let j=i+1;j<N;j++) if(j<32?m[i].a>>>j&1:m[i].b>>>j-32&1) d[i]=Math.max(d[i],d[j]+1); chain=Math.max(chain,d[i]); }
  const free=ms.filter(u=>!u.a&&!u.b&&!u.need).length; let gate=9; for(const g of st.gates){ let n=0; for(const c of st.cars) if(parking.path(c,st.C,st.R).some(k=>g.cells.includes(k))) n++; gate=Math.min(gate,n); }
  const dir={}; st.cars.forEach(c=>dir[c.dir]=(dir[c.dir]||0)+1); const mind=Math.min(...'UDLR'.split('').map(x=>dir[x]||0));
  const near=st.cars.length; return {free,chain,gate,mind}; }
module.exports={careless,rate,target,facts};
if(require.main===module){
const res=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT)):{};
for(let L=from;L<=to;L++){ const c=parkLevel(L),t=target(L),pool=[]; const t0=Date.now(), N=c.N; let ok=0;
  const pen=(f)=>{ let p=0; const lo=L<=10?3:3, hi=L<=10?N*.62:Math.max(5,N*(.42-.0011*L)); if(f.free<lo) p+=(lo-f.free)*.15; if(f.free>hi) p+=(f.free-hi)*.03; const want=L<=5?2:Math.min(9,2+N/6+L/40); if(f.chain<want) p+=(want-f.chain)*.03; if(st.gates.length&&f.gate<3) p+=(3-f.gate)*.2; if(f.mind<N/12) p+=.05; return p; };
  let st;
  for(let s=1;s<=K;s++) seeded(s*9973+L*31,()=>{ st=parking.lot(c); if(!st) return; ok++; const ms=parking.moves(st), f=facts(st,ms), p=pen(f); if(p>.3) return; const [a,b]=rate(ms,20); if(a<.1) return; const sc=Math.abs((a+b)/2-t)+Math.max(0,b-a-.03)*.7+p; pool.push([sc,s*9973+L*31]); });
  pool.sort((x,y)=>x[0]-y[0]); let best=null;
  for(const [,s] of pool.slice(0,14)) seeded(s,()=>{ st=parking.lot(c); const ms=parking.moves(st), f=facts(st,ms); const [a,b]=rate(ms,200); parking.st={...st,slots:[]}; if(parking.solveNext()==null) return; const sc=Math.abs((a+b)/2-t)+Math.max(0,b-a-.03)*.7+Math.max(0,.15-a)*2+pen(f); if(!best||sc<best.sc) best={sc,s,a,b,t,...f}; });
  if(!best){ console.log(L,PARK[L-1],'NONE ok',ok,'pool',pool.length); continue; }
  res[L]={seed:best.s,a:best.a,b:best.b,free:best.free,chain:best.chain,r:PARK[L-1].split(' ').slice(0,5).join(' ')}; fs.writeFileSync(OUT,JSON.stringify(res));
  console.log(String(L).padStart(3),PARK[L-1].slice(0,-2).padEnd(46),'ok',(ok/K).toFixed(2),'target',t.toFixed(2),'smart',best.a.toFixed(2),'careless',best.b.toFixed(2),'free',best.free,'chain',best.chain,'gate',best.gate,'sc',best.sc.toFixed(2),'s',((Date.now()-t0)/1000).toFixed(1));
}}
