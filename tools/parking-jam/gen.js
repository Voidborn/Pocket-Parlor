  /* A lot is built backwards: every car that is added has a clear way out past those already there, so it can leave before them.
     The last one added is the first to go, and that order always solves the lot. */
  lot(c){
    const {C, R, N} = c, occ = new Array(C*R).fill(-1), cars = [], garages = [], lo = new Array(C*R).fill(0), hi = new Array(C*R).fill(0), keep = new Set();
    c.walls.forEach(k=>occ[k] = BED); c.gates.forEach((g, i)=>g.cells.forEach(k=>occ[k] = GATE + i));
    const clear = (car, after)=>this.path(car, C, R).every(k=>occ[k] < 0 || (occ[k] >= GATE && after < N - c.gates[occ[k] - GATE].n));
    const fits = cs=>cs.every(k=>occ[k] < 0 && !keep.has(k));
    /* how many cars something on these squares would hold up; those that could still leave count for more */
    const knots = cs=>{ let a = 0, b = 0; for(const k of cs){ a |= lo[k]; b |= hi[k]; } return (bits(a) + bits(b))*.4 + (bits(a & fa) + bits(b & fb))*2; };
    let fa = 0, fb = 0;   /* the cars that nothing holds up yet */
    const spot = len=>{ const dir = 'UDLR'[Math.random()*4|0], v = dir === 'U' || dir === 'D'; return {x:Math.random()*(C - (v ? 1 : len) + 1)|0, y:Math.random()*(R - (v ? len : 1) + 1)|0, len, dir}; };
    const add = car=>{
      car.id = cars.length; cars.push(car); const cs = this.cells(car, C); for(const k of cs){ occ[k] = car.id; fa &= ~lo[k]; fb &= ~hi[k]; }
      if(car.id < 32) fa |= 1 << car.id; else fb |= 1 << car.id - 32;
      for(const k of this.path(car, C, R)) if(car.id < 32) lo[k] |= 1 << car.id; else hi[k] |= 1 << car.id - 32;
    };
    /* of a few possible places take the one in the way of the most cars */
    const best = (tries, n, make)=>{
      let pick = null, top = -1;
      for(let t=0, found=0; t<tries && found<n; t++){
        const m = make(); if(!m) continue;
        found++; const s = m.score + Math.random()*.5; if(s > top){ top = s; pick = m; }
      }
      return pick;
    };
    const homes = c.homes.map((n, i)=>({n, at:Math.random()*N*.3 + i*2|0})), ties = []; for(let i=0;i<c.tie;i++) ties.push(N*(.1 + .8*(i + Math.random())/c.tie)|0);
    let inside = 0;
    while(cars.length < N){
      const i = cars.length;
      if(inside && (N - i <= inside || Math.random() < .35)){
        const g = garages.find(x=>x.left), {x, y, len, dir} = g; add({x, y, len, dir, g:garages.indexOf(g)});
        inside--; if(!--g.left) this.path(g, C, R).forEach(k=>keep.delete(k));
      } else if(homes.length && homes[0].at <= i){
        /* a garage stands with its back to the edge or to a flower bed */
        const {n} = homes.shift(), g = best(400, 6, ()=>{
          const s = spot(2), rear = this.rear(s, C, R), body = rear.slice(0, 2), back = rear[2], way = this.path(s, C, R); if(body.length < 2) return null;
          return fits(this.cells(s, C)) && fits(body) && !body.some(k=>lo[k] || hi[k]) && (back == null || occ[back] === BED) && way.length > 1 && way.every(k=>occ[k] < 0) ? {s, body, score:Math.min(way.length, 5)} : null;
        });
        if(!g || i + inside + n > N) return null;
        g.body.forEach(k=>occ[k] = GARAGE + garages.length);
        garages.push({...g.s, left:n - 1}); inside += n - 1; add({...g.s, g:garages.length - 1}); if(n > 1) this.path(g.s, C, R).forEach(k=>keep.add(k));
      } else if(ties.length && ties[0] <= i && N - i - inside > 1){
        ties.shift();
        const p = best(500, c.pickN, ()=>{
          const a = spot(2), v = a.dir === 'U' || a.dir === 'D', b = {...a, x:a.x + (v ? 1 : 0), y:a.y + (v ? 0 : 1)}; if(b.x >= C || b.y >= R) return null;
          const cs = this.cells(a, C).concat(this.cells(b, C));
          return fits(cs) && clear(a, i + 1) && clear(b, i + 1) ? {a, b, score:knots(cs)} : null;
        });
        if(!p) return null;
        p.a.tie = i + 1; p.b.tie = i; add(p.a); add(p.b);
      } else {
        const p = best(500, c.pickN, ()=>{
          const s = spot(Math.random() < c.truck ? 3 : 2), cs = this.cells(s, C);
          if(!fits(cs) || !clear(s, i)) return null;
          /* early cars rather look across the lot, where others can get in their way */
          const way = this.path(s, C, R); return {s, score:knots(cs) + way.length*.8*(1 - i/N) + (way.some(k=>occ[k] >= GATE) ? 2 : 0)};
        });
        if(!p) return null;
        add(p.s);
      }
    }
    if(homes.length || ties.length) return null;
    const st = {C, R, cars, walls:c.walls, gates:c.gates.map(g=>({n:g.n, cells:g.cells})), garages:garages.map(({x, y, dir})=>({x, y, dir}))};
    return this.dress(st, c, this.paint(st, c)) ? st : null;
  },
  /* the squares behind a car, nearest first; a garage takes up the first two */
  rear(car, C, R){ return this.path({...car, dir:{U:'D', D:'U', L:'R', R:'L'}[car.dir]}, C, R); },
  /* The colors: first an order in which all cars can leave, either any one or (q) one that digs along the chains, so that the cars standing
     free from the start belong to later sets. Along it colors come in threes with at most `open` sets begun at once, which always fits the pickup row. */
  paint(st, c){
    const T = st.cars.length/3, sets = [], open = [], turn = []; let next = 0, left = this.moves(st), a = 0, b = 0, gone = 0;
    for(let t=0;t<T;t++) sets.push(t < c.P ? t : Math.random()*c.P|0);
    shuffle(sets);
    while(left.length){
      const free = left.filter(u=>!(u.a & ~a) && !(u.b & ~b) && gone >= u.need); let u = anyOf(free);
      for(const f of free) if(f.at == null) f.at = gone + Math.random();
      if(Math.random() < c.dig) for(const f of free) if(f.at > u.at) u = f;
      a |= u.la; b |= u.lb; left = left.filter(x=>x !== u);
      for(const i of u.ids){
        turn[i] = gone++;
        while(open.length < c.open && next < T) open.push({c:sets[next++], left:3});
        const o = anyOf(open); st.cars[i].c = o.c; if(!--o.left) open.splice(open.indexOf(o), 1);
      }
    }
    return turn;
  },
  /* keys, ice and mystery cars. A car thaws at the latest when its turn comes in the order that solves the lot. */
  dress(st, c, turns){
    const cars = st.cars, N = cars.length, need = [];
    const measure = ()=>{   /* how many cars have to leave before this one can */
      const m = this.rules(st), a = [], b = [];
      for(let i=N-1;i>=0;i--){ a[i] = m[i].a; b[i] = m[i].b; for(let j=i+1;j<N;j++) if(j < 32 ? m[i].a >>> j & 1 : m[i].b >>> j - 32 & 1){ a[i] |= a[j]; b[i] |= b[j]; } need[i] = Math.max(m[i].need, bits(a[i]) + bits(b[i])); }
      return (i, j)=>j < 32 ? a[i] >>> j & 1 : b[i] >>> j - 32 & 1;
    };
    const turn = x=>turns[x.id], plain = x=>x.g == null && x.tie == null && !x.key && !x.lock && !x.ice;
    const some = (list, by)=>{ let r = null; for(let i=0;i<4;i++){ const x = anyOf(list); if(!r || by(x) > by(r)) r = x; } return r; };
    let after = measure();
    if(c.lock){
      const ks = cars.filter(x=>plain(x) && turn(x) >= N*.12 && turn(x) <= N*.5); if(!ks.length) return false;
      const key = some(ks, x=>need[x.id]); key.key = 1;
      for(let i=0;i<c.lock;i++){ const ls = cars.filter(x=>plain(x) && turn(x) > turn(key) && !after(x.id, key.id)); if(!ls.length) return false; some(ls, x=>-need[x.id]).lock = 1; }
      after = measure();
    }
    for(let i=0;i<c.ice;i++){
      const from = x=>Math.max(3, need[x.id] + 1), is = cars.filter(x=>plain(x) && turn(x) >= from(x)); if(!is.length) return false;
      const x = some(is, y=>-need[y.id]), n = from(x); x.ice = n + Math.random()*(Math.min(turn(x), n + 9) - n + 1)|0;
    }
    if(c.hide){
      measure(); let n = 0;
      for(const x of cars) if(plain(x) && need[x.id] && Math.random() < c.hide){ x.hid = true; n++; }
      if(n < 2) return false;
    }
    return true;
  },
  /* What every car waits for: a, b = the cars that have to be gone (one bit each), need = how many have to be gone in all.
     Each car that leaves only ever helps the others, so some car can always move until the lot is empty. */
  rules(st){
    const {C, R, cars} = st, S = C*R, lo = new Array(S).fill(0), hi = new Array(S).fill(0), need = new Array(S).fill(0), out = [];
    for(const c of cars) for(const k of this.cells(c, C)) if(c.id < 32) lo[k] |= 1 << c.id; else hi[k] |= 1 << c.id - 32;
    for(const g of st.gates || []) for(const k of g.cells) need[k] = g.n;
    const key = cars.find(c=>c.key);
    for(const c of cars){
      const m = out[c.id] = {a:0, b:0, need:c.ice || 0}, on = x=>{ if(x.id < 32) m.a |= 1 << x.id; else m.b |= 1 << x.id - 32; };
      for(const k of this.path(c, C, R)){ m.a |= lo[k]; m.b |= hi[k]; m.need = Math.max(m.need, need[k]); }
      if(c.g != null) cars.forEach(x=>{ if(x.g === c.g && x.id > c.id) on(x); });
      if(c.lock && key) on(key);
    }
    return out;
  },
  /* the moves of a lot: single cars, and linked cars as one */
  moves(st){
    const m = this.rules(st), out = [];
    for(const c of st.cars){
      if(c.tie == null) out.push({id:c.id, ids:[c.id], cs:[c.c], n:1, ...m[c.id], la:c.id < 32 ? 1 << c.id : 0, lb:c.id < 32 ? 0 : 1 << c.id - 32});
      else if(c.tie > c.id){
        const p = m[c.id], q = m[c.tie], la = (c.id < 32 ? 1 << c.id : 0) | (c.tie < 32 ? 1 << c.tie : 0), lb = (c.id < 32 ? 0 : 1 << c.id - 32) | (c.tie < 32 ? 0 : 1 << c.tie - 32);
        out.push({id:c.id, ids:[c.id, c.tie], cs:[c.c, st.cars.find(x=>x.id === c.tie).c], n:2, a:(p.a | q.a) & ~la, b:(p.b | q.b) & ~lb, need:Math.max(p.need, q.need), la, lb});
      }
    }
    return out;
  },
  /* what waits in the pickup row after a move */
  park(cnt, u){ let d = 0; for(const c of u.cs){ if(++cnt[c] === 3){ cnt[c] = 0; d -= 2; } else d++; } return d; },
  /* How good a move looks to somebody who plays sensibly but does not calculate: finish a set, then go on with a color that is waiting
     and has more cars free, then a color with three cars free, then whatever sets other cars free. */
  look(u, cnt, avail){ let s = 0; for(const c of u.cs){ const w = cnt[c], a = avail[c]; s += w === 2 ? 100 : w + a >= 3 ? 50 + w*10 : w ? 22 : a*5; } return s/u.n; },
  /* one game of that player; true if the lot ends up empty */
  trial(ms){
    let a = 0, b = 0, gone = 0, wait = 0, left = ms; const cnt = new Array(9).fill(0);
    while(left.length){
      const free = left.filter(u=>!(u.a & ~a) && !(u.b & ~b) && gone >= u.need), avail = new Array(9).fill(0); let pick = null, top = -1;
      for(const u of free) for(const c of u.cs) avail[c]++;
      for(const u of free){
        let s = this.look(u, cnt, avail) + Math.random()*12;
        for(const v of left) if((v.a & ~a & u.la || v.b & ~b & u.lb) && !(v.a & ~(a | u.la)) && !(v.b & ~(b | u.lb))) s += 4;
        if(s > top){ top = s; pick = u; }
      }
      a |= pick.la; b |= pick.lb; gone += pick.n; wait += this.park(cnt, pick); if(wait >= this.SLOTS) return false;
      left = left.filter(u=>u !== pick);
    }
    return true;
  },
  /* the lot of a level. For the designed levels the seed decides; later ones take the best of a few by their simulated difficulty. */
  gen(L){
    const c = parkLevel(L); let best = null, off = 9;
    for(let t=0, k=0; t<60 && k<(L > PARK.length ? 4 : 1); t++){
      const st = this.lot(c); if(!st) continue;
      k++; if(L <= PARK.length) return st;
      const ms = this.moves(st); let w = 0; for(let i=0;i<16;i++) if(this.trial(ms)) w++;
      const d = Math.abs(w/16 - (c.hard ? .1 : .3)); if(d < off){ off = d; best = st; }
    }
    return best || this.lot({...c, C:9, R:12, N:27, homes:[], walls:[], gates:[], ice:0, lock:0, tie:0, hide:0, pickN:1});
  },
