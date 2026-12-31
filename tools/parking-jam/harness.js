/* loads the logic either from the parts here or from the finished page */
const fs=require('fs'), W=__dirname+'/';
let src;
if(process.env.PAGE){ const h=fs.readFileSync('/home/claude/wt-parking/index.html','utf8'); src=h.slice(h.indexOf('/* ---------------- Parking Jam'),h.indexOf('/* ---------------- Mahjong')); }
else { const rec=fs.readFileSync(W+'recipes.txt','utf8').trim().split('\n').map(l=>`'${l} 1'`).join(',\n');
  src=fs.readFileSync(W+'logic.js','utf8').replace('//LEVELS',rec)+`const parking={SLOTS:7,
  path(car, C, R){ const out = [], {x, y, len, dir} = car; if(dir === 'U') for(let yy=y-1;yy>=0;yy--) out.push(yy*C + x); if(dir === 'D') for(let yy=y+len;yy<R;yy++) out.push(yy*C + x); if(dir === 'L') for(let xx=x-1;xx>=0;xx--) out.push(y*C + xx); if(dir === 'R') for(let xx=x+len;xx<C;xx++) out.push(y*C + xx); return out; },
  cells(car, C){ const v = car.dir === 'U' || car.dir === 'D', out = []; for(let i=0;i<car.len;i++) out.push(v ? (car.y+i)*C + car.x : car.y*C + car.x + i); return out; },
`+fs.readFileSync(W+'gen.js','utf8')+fs.readFileSync(W+'solve.js','utf8')+'};'; }

const pre=`function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
function seeded(seed, fn){ const orig = Math.random; let a = seed >>> 0; Math.random = ()=>{ a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try{ fn(); } finally { Math.random = orig; } }
const say=(s,v)=>s, SYM_NAME=[];`;
module.exports=new Function(pre+src+';return {parking,parkLevel,PARK,LOT,seeded};')();
