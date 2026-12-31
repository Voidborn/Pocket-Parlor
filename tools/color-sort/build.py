# bakes found.txt into the table and puts block.js into index.html
import re
rows={}
for l in open('/home/claude/tools-bottles/gen/found.txt'):
    m=re.match(r'(\d+) (\d+) (\d+) (\d+) (\d+) (\S+) seed (\d+) fail (\S+)',l)
    if m: L,n,k,e,g,mods,seed,f=m.groups(); rows[int(L)]='.'.join([n,k,e,g,'' if mods=='-' else mods,seed])
for i in range(1,161): 
    if i not in rows: print('missing',i); rows[i]=rows.get(i-1,rows[1])
b=open('/home/claude/tools-bottles/gen/block.js').read().replace('@@TABLE@@',' '.join(rows[i] for i in range(1,161)))
p='/home/claude/wt-bottles/index.html'; s=open(p).read()
a=s.index('/* ---------------- Color Sort ---------------- */'); z=s.index('/* ---------------- Parking Jam ---------------- */')
open(p,'w').write(s[:a]+b+s[z:])
