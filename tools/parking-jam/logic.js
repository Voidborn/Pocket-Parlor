/* A lot, seen from above: '.' asphalt, '#' flower bed, 'a' and 'b' barriers. '6x8' is a plain one of that size;
   a name with ~ is mirrored, with ! upside down. */
const LOT = {
  island:'....../....../....../..##../..##../....../....../......',
  nooks:'#...../....../....../...##./....../....../....../.....#',
  ring:'......./......./......./..###../..###../..###../......./......./.......',
  bigring:'......../......../......../..####../..####../..####../..####../..####../......../......../........',
  cross:'##....##/##....##/##....##/......../......../......../......../##....##/##....##/##....##',
  ell:'....####/....####/....####/....####/......../......../......../......../......../........',
  tee:'........./........./........./........./##.....##/##.....##/##.....##/##.....##/##.....##/##.....##/##.....##',
  aitch:'...###.../...###.../...###.../........./........./........./........./...###.../...###.../...###...',
  lanes:'........./........./..#...#../..#...#../..#...#../..#...#../..#...#../..#...#../..#...#../........./.........',
  slalom:'......../......../......../#####.../......../......../......../...#####/......../......../........',
  four:'....#..../....#..../....#..../....#..../....#..../####.####/....#..../....#..../....#..../....#..../....#....',
  waist:'......../......../......../#......#/##....##/##....##/##....##/#......#/......../......../........',
  gem:'##.....##/#.......#/........./........./........./........./........./........./........./#.......#/##.....##',
  dots:'......../.#....#./......../...#..../......../......../....#.../......../.#....#./........',
  twins:'........./........./........./...###.../...###.../........./........./........./...###.../...###.../........./........./.........',
  wheel:'...#..../...#..../...#..../......../......../.....###/###...../......../......../....#.../....#.../....#...',
  steps:'.....###/.....###/......##/......##/.......#/.......#/......../......../......../......../........',
  cup:'...##.../...##.../...##.../...##.../...##.../......../......../......../......../........',
  alley:'#.......#/#.......#/........./........./#.......#/#.......#/#.......#/#.......#/........./........./#.......#/#.......#',
  zig:'....###../......#../......#../........./........./........./........./..#....../..#....../..###....',
  exit:'......./......./......./......./......./......./......./......./#.aaa.#',
  courts:'......./......./......./......./##aaa##/......./......./......./.......',
  halves:'....#..../....#..../....#..../....#..../....a..../....a..../....a..../....#..../....#..../....#..../....#....',
  toll:'#aaa#bbb#/........./........./........./........./........./........./........./........./........./........./.........',
  yard:'......../.######./.#....#./.#....#./.#....#./.#....#./.#....#./.##aa##./......../......../........',
  ferry:'......../......../......../......../#aaaaaa#/......../......../......../#bbbbbb#/......../......../......../........',
  sides:'........./........./a......../a......../a......../a.......b/........b/........b/........b/........./.........',
  pier:'........./........./........./#aaa#..../........./........./........./........./....#bbb#/........./........./.........'
};
/* The levels: lot, cars, colors, trucks in percent, what else is there, seed. The seeds were picked from 3000 each by how often
   two simulated players win (trial() below, and a careless one), so changing how a lot is built means picking new seeds.
   a40 b70: barrier opens after 40 / 70 percent of the cars; g4: garage with four cars; i3: three frozen cars; k2: a key and two locked cars;
   p2: two linked pairs; h40: 40 percent mystery cars; n9: how entangled the cars are; q8: how deep the next car of a set hides, up to 10;
   o2: at most two colors begun at once on the way that solves it (else three); x1: a hard level besides every tenth */
const PARK = [
//LEVELS
];
const BED = 1000, GARAGE = 2000, GATE = 3000;   /* in the map of the lot: these numbers and up are no cars */
const parkSpecs = {};
function parkLevel(L){
  if(parkSpecs[L]) return parkSpecs[L];
  /* past the designed levels the later recipes come around again, each time with new cars */
  const [lot, N, P, truck, more, seed] = PARK[L <= PARK.length ? L - 1 : 60 + (L - PARK.length)*23 % 60].split(' ');
  const c = {N:+N, P:+P, truck:truck/100, open:3, pickN:1, dig:0, hide:0, ice:0, lock:0, tie:0, homes:[], walls:[], gates:[],
    seed:L <= PARK.length ? parseInt(seed, 36) : 0, undos:L <= 10 ? Infinity : L <= 40 ? 5 : L <= 80 ? 3 : 2, hard:L % 10 === 0};
  const part = {};
  for(const [, k, n] of more.matchAll(/([a-z])(\d+)/g)){
    if(k === 'g') c.homes.push(+n);
    else if(k === 'a' || k === 'b') part[k] = Math.round(N*n/100);
    else if(k === 'h') c.hide = n/100;
    else if(k === 'x') c.hard = true;
    else if(k === 'q') c.dig = n/10;
    else c[{i:'ice', k:'lock', p:'tie', n:'pickN', o:'open'}[k]] = +n;
  }
  const map = LOT[lot.replace(/\W/g, '')], size = lot.split('x');
  let rows = map ? map.split('/') : Array(+size[1]).fill('.'.repeat(size[0]));
  if(lot.includes('~')) rows = rows.map(r=>r.split('').reverse().join(''));
  if(lot.includes('!')) rows = rows.reverse();
  c.C = rows[0].length; c.R = rows.length;
  rows.join('').split('').forEach((ch, k)=>{
    if(ch === '#') c.walls.push(k);
    else if(ch !== '.'){ let g = c.gates.find(x=>x.ch === ch); if(!g) c.gates.push(g = {ch, n:part[ch], cells:[]}); g.cells.push(k); }
  });
  c.has = [c.walls.length && 'bed', c.hide && 'mystery', c.gates.length && 'gate', c.homes.length && 'garage', c.ice && 'ice', c.lock && 'key', c.tie && 'pair'].filter(Boolean);
  return parkSpecs[L] = c;
}
const bits = v=>{ let n = 0; for(;v;v &= v - 1) n++; return n; };
const anyOf = a=>a[Math.random()*a.length|0];
