import re,json,sys
W='/home/claude/tools-parking/w/'; P='/home/claude/wt-parking/index.html'
h=open(P).read(); a=h.index('/* ---------------- Parking Jam'); b=h.index('/* ---------------- Mahjong'); old=__import__('subprocess').check_output(['git','-C','/home/claude/wt-parking','show','e5ea1d8:index.html'],text=True)
o=old[old.index('/* ---------------- Parking Jam'):old.index('/* ---------------- Mahjong')]
r=lambda n:open(W+n).read()
head='''/* ---------------- Parking Jam ---------------- */
const CARC = ['#FF5D8F','#FFC83D','#2EC4A6','#3D7BFF','#B69CFF','#FF8A2B','#9BE15D','#29C5F6','#A0662F'];
const CAR_HID = '#9C96B6';
'''
rec=r('recipes.txt').strip().split('\n'); seeds=json.load(open(sys.argv[1])) if len(sys.argv)>1 else {}
def b36(n):
    s=''
    while n: n,d=divmod(n,36); s='0123456789abcdefghijklmnopqrstuvwxyz'[d]+s
    return s or '0'
rows=["'%s %s'"%(x,b36(seeds.get(str(i+1),{}).get('seed',1))) for i,x in enumerate(rec)]
lv='\n'.join('  '+', '.join(rows[i:i+5])+(',' if i+5<120 else '')+('   /* %d */'%(i//10*10+1) if i%10==0 else '') for i in range(0,120,5))
logic=r('logic.js').replace('//LEVELS',lv)
carsvg=o[o.index('/* top-down car / truck drawing'):o.index('const parking = {')]
undo=o[o.index('  check(){'):o.index('  solveNext(){')].replace("clearTimeout(this.clrT);\n    const left","clearTimeout(this.clrT); this.next = null;\n    const left")
tail=o[o.index("  key(e){ if((e.ctrlKey"):]
new=head+logic+r('ui1.js')+carsvg+r('ui2.js')+'\n'+r('ui3.js').replace('//GEN\n',r('gen.js'))+r('ui4.js')+undo+r('solve.js')+r('ui5.js')+tail
h=h[:a]+new+h[b:]
open(P,'w').write(h)
