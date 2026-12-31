// Color Sort level search. Same generator and rules as index.html; proves levels solvable and measures how hard they are.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <math.h>
typedef uint32_t u32; typedef uint64_t u64;
static u32 A; static double rnd(){ A=A+0x6D2B79F5u; u32 t=(A^(A>>15))*(1|A); t=(t+((t^(t>>7))*(61|t)))^t; return ((t^(t>>14)))/4294967296.0; }
static u64 X=88172645463325252ull; static double r2(){ X^=X<<13; X^=X>>7; X^=X<<17; return (X>>11)*(1.0/9007199254740992.0); }
enum {PL,SM,IN,ON,LO,CL,IC};
#define MB 18
typedef struct { u32 c[MB]; int8_t l[MB]; int p; } S;      // layers 4 bits each, colour+1; p = pours so far
static int nb,cap,T[MB],V[MB],hasIce,maxIce,ncol,CP[MB];
static inline int top(const S*s,int i){ return s->l[i]? (s->c[i]>>(4*(s->l[i]-1)))&15:0; }
static inline int run(const S*s,int i){ int n=0,c=top(s,i); for(int k=s->l[i]-1;k>=0&&((s->c[i]>>(4*k))&15)==c;k--)n++; return n; }
static u32 REP[16];
static inline int full(const S*s,int i){ return s->l[i]==cap && s->c[i]==REP[s->c[i]&15]; }
typedef struct { int fin; u32 cols; int8_t f[MB],sh[MB]; } I;
static void info(const S*s,I*q){ q->fin=0;q->cols=0; for(int i=0;i<nb;i++){ q->f[i]=full(s,i); if(q->f[i]){q->fin++; q->cols|=1u<<(s->c[i]&15);} }
  for(int i=0;i<nb;i++) q->sh[i]= T[i]==LO? !(q->cols>>V[i]&1): T[i]==CL? q->fin<V[i]: T[i]==IC? s->p<V[i]:0; }
static int solved(const S*s,const I*q){ for(int i=0;i<nb;i++) if(s->l[i]&&!q->f[i]) return 0; return 1; }
static u64 key(const S*s,const I*q){ u64 v[MB]; for(int i=0;i<nb;i++){ int t=0; if(!q->f[i]){ if(T[i]==SM)t=1; else if(T[i]==IN)t=2; else if(T[i]==ON)t=16+V[i]; else if(q->sh[i]) t=T[i]==LO?32+V[i]:T[i]==CL?48+V[i]:64+V[i]-s->p; }
    u64 x=s->c[i]|(u64)t<<24; int j=i; while(j&&v[j-1]>x){v[j]=v[j-1];j--;} v[j]=x; }
  u64 h=1469598103934665603ull; for(int i=0;i<nb;i++){ h^=v[i]; h*=0x9E3779B97F4A7C15ull; h^=h>>29; } return h?h:1; }
typedef struct { int8_t i,j,n; double w; } M;
static int isEmptyPlain(const I*q,int j){ return T[j]!=SM&&T[j]!=IN&&T[j]!=ON; }
static int moves(const S*s,const I*q,M*m,int wait){ int n=0; int ice=0; if(hasIce) for(int i=0;i<nb;i++) if(T[i]==IC&&q->sh[i]) ice=1;
  for(int i=0;i<nb;i++){ if(!s->l[i]||q->f[i]||q->sh[i]||T[i]==IN) continue; int c=top(s,i),r=run(s,i),mono=r==s->l[i],seenE=0;
    for(int j=0;j<nb;j++){ if(j==i||q->sh[j]||s->l[j]>=CP[j]) continue; if(T[j]==ON&&V[j]!=c) continue; if(s->l[j]&&top(s,j)!=c) continue;
      int w=0; if(!s->l[j]&&isEmptyPlain(q,j)){ if(seenE) continue; seenE=1; if(mono&&isEmptyPlain(q,i)){ if(!(ice&&wait)) continue; w=1; } }
      int a=CP[j]-s->l[j]; if(r<a)a=r; M*x=&m[n++]; x->i=i;x->j=j;x->n=a;
      int fin= s->l[j]+a==cap && (!s->l[j]||run(s,j)==s->l[j]);
      // how tempting a pour looks to somebody who does not plan ahead
      x->w = w? .02 : fin? 30 : s->l[j]? (T[j]==SM? 2 : a==r? 8 : 1.2) : T[j]==ON? 8 : T[j]==IN? .8 : T[j]==SM? 1 : 1;
      if(!w && mono && s->l[j] && a==r) x->w*=1.6;
      if(T[i]==SM && s->l[j]) x->w*=1.5;
    } } return n; }
static void app(S*s,const M*m){ int c=top(s,m->i); for(int k=0;k<m->n;k++){ s->l[m->i]--; s->c[m->i]&=~(15u<<(4*s->l[m->i])); s->c[m->j]|=(u32)c<<(4*s->l[m->j]); s->l[m->j]++; } s->p++; if(!hasIce)s->p=0; else if(s->p>maxIce)s->p=maxIce; }
// hash set with stamps
#define HB 21
static u64*HT; static u32*HS; static u32 stamp;
static void hclear(){ if(!HT){HT=malloc(8ull<<HB);HS=calloc(1u<<HB,4);} stamp++; }
static int hadd(u64 k){ u32 i=k>>(64-HB); while(HS[i]==stamp){ if(HT[i]==k) return 0; i=(i+1)&((1u<<HB)-1);} HS[i]=stamp;HT[i]=k; return 1; }
static int breaks(const S*s,const I*q){ int b=0; for(int i=0;i<nb;i++){ for(int k=1;k<s->l[i];k++) b+=((s->c[i]>>(4*k))&15)!=((s->c[i]>>(4*(k-1)))&15); if(s->l[i]&&!q->f[i]&&s->l[i]<cap) b++; if(q->sh[i])b++; } return b; }
static int budget; static int cmp(const void*a,const void*b){ double x=((M*)a)->w,y=((M*)b)->w; return x<y?1:x>y?-1:0; }
static int dfs(const S*s){ I q; info(s,&q); if(solved(s,&q)) return 1; if(--budget<0) return -1; if(!hadd(key(s,&q))) return 0; M m[160]; int n=moves(s,&q,m,1); qsort(m,n,sizeof(M),cmp);
  for(int k=0;k<n;k++){ S t=*s; app(&t,&m[k]); int r=dfs(&t); if(r) return r; } return 0; }
static int solve(const S*s,int bud){ hclear(); budget=bud; return dfs(s); }
// short solution by beam search; returns length or 0
typedef struct { S s; int h; } N; static N *Ba,*Bb; static int nc(const void*a,const void*b){ return ((N*)a)->h-((N*)b)->h; }
static int beam(const S*s,int W){ if(!Ba){Ba=malloc(sizeof(N)*400000);Bb=malloc(sizeof(N)*400000);} hclear(); int na=1; Ba[0].s=*s;Ba[0].h=0; int used=0;
  for(int d=1;d<160&&na;d++){ int n=0; for(int a=0;a<na;a++){ I q; info(&Ba[a].s,&q); M m[160]; int k=moves(&Ba[a].s,&q,m,0); for(int x=0;x<k&&n<399000;x++){ S t=Ba[a].s; app(&t,&m[x]); I r; info(&t,&r); if(solved(&t,&r)) return d; if(used>1500000) return -1; if(!hadd(key(&t,&r))) continue; used++;
        int emp=0; for(int i=0;i<nb;i++) if(!t.l[i]&&!r.sh[i]) emp++; Bb[n].s=t; Bb[n].h=breaks(&t,&r)*4-emp*2-r.fin; n++; } }
    if(n>W){ qsort(Bb,n,sizeof(N),nc); n=W; } N*z=Ba;Ba=Bb;Bb=z; na=n; } return 0; }
// play-throughs by somebody who picks tempting pours; share that ends stuck, and how full of choices the level is
static double br; static int cntDead,dead; static int solve(const S*s,int bud); static int plays(const S*s,int cnt){ int bad=0; double bs=0; int bn=0; for(int z=0;z<cnt;z++){ S c=*s; u64 seen[400]; int ns=0; int ok=0; 
    for(int d=0;d<300;d++){ I q; info(&c,&q); if(solved(&c,&q)){ok=1;break;} seen[ns++]=key(&c,&q); M m[160]; S t[160]; int n=moves(&c,&q,m,1),g=0; double sum=0; 
      for(int k=0;k<n;k++){ S u=c; app(&u,&m[k]); I r; info(&u,&r); u64 h=key(&u,&r); int v=0; for(int e=ns-1;e>=0;e--) if(seen[e]==h){v=1;break;} if(v) continue; m[g]=m[k]; t[g]=u; sum+=m[g].w; g++; }
      if(!g) break; bs+=g; bn++; double x=r2()*sum; int k=0; while(k<g-1&&(x-=m[k].w)>0)k++; c=t[k]; }
    if(!ok){ bad++; if(cntDead){ if(solve(&c,300000)==0) dead++; } } } br=bn?bs/bn:0; return bad; }
static int shuf(int*a,int n){ for(int i=n-1;i>0;i--){ int j=(int)(rnd()*(i+1)); int t=a[i];a[i]=a[j];a[j]=t; } return 0; }
static int gen(S*s,u32 seed,int n,int k,int e,int g,const char*mods){ A=seed; cap=strchr(mods,'d')?5:4; ncol=n; int tries=0;
  for(;tries<200;tries++){ int cols[12]; for(int i=0;i<12;i++)cols[i]=i; shuf(cols,12); int seg[80],ns=0; for(int u=0;u<k;u++)for(int q=0;q<cap;q++)seg[ns++]=cols[u%n]; shuf(seg,ns);
    memset(s,0,sizeof*s); nb=k+g; int base=ns/nb,rem=ns%nb,at=0; for(int i=0;i<nb;i++){ T[i]=PL;V[i]=0;CP[i]=cap; int z=base+(i<rem); for(int q=0;q<z;q++) s->c[i]|=(u32)(seg[at++]+1)<<(4*q); s->l[i]=z; }
    for(int c=0;c<=12;c++){ u32 r=0; for(int q=0;q<cap;q++) r|=(u32)c<<(4*q); REP[c]=r; }
    int bad=0; for(int i=0;i<nb;i++) if(full(s,i)) bad=1; if(bad) continue;
    int used=0,F=nb; hasIce=0; maxIce=0;
    for(const char*m=mods;*m&&!bad;m++){ if(*m!='l'&&*m!='c'&&*m!='i') continue; int x; do x=(int)(rnd()*F); while(T[x]);
      if(*m=='l'){ int o[12],no=0; for(int c=0;c<n;c++){ int v=cols[c],in=used>>v&1; for(int q=0;q<s->l[x];q++) if((int)((s->c[x]>>(4*q))&15)==v+1) in=1; if(!in)o[no++]=v; } if(!no){bad=1;break;} int v=o[(int)(rnd()*no)]; used|=1<<v; T[x]=LO;V[x]=v+1; }
      else if(*m=='c'){ int mx=(k+2)/3; if(mx>3)mx=3; T[x]=CL; V[x]=1+(int)(rnd()*mx); }
      else { T[x]=IC; V[x]=4+(int)(rnd()*7); hasIce=1; if(V[x]>maxIce)maxIce=V[x]; } }
    if(bad) continue;
    for(int i=0;i<e;i++){ T[nb]=PL;V[nb]=0;CP[nb++]=cap; }
    for(const char*m=mods;*m&&!bad;m++){ int t=*m=='s'?SM:*m=='f'?IN:*m=='o'?ON:*m=='L'?LO:0; if(!t) continue; T[nb]=t;V[nb]=0;CP[nb]=t==SM?2:cap;
      if(t==ON||t==LO){ int o[12],no=0; for(int c=0;c<n;c++) if(!(used>>cols[c]&1)) o[no++]=cols[c]; if(!no){bad=1;break;} int v=o[(int)(rnd()*no)]; used|=1<<v; V[nb]=v+1; }
      nb++; }
    if(bad) continue; return 1; } return 0; }
int main(int c,char**v){ setvbuf(stdout,0,_IOLBF,0);
  // stdin: id n k e g mods target maxfail seeds from     mods "-" for none
  int id,n,k,e,g,N0; u32 from; char mods[32]; double tgt; const char*mode=c>1?v[1]:"find";
  if(!strcmp(mode,"check")){ u32 seed; while(scanf("%d %d %d %d %d %31s %u",&id,&n,&k,&e,&g,mods,&seed)==7){ S s; if(!gen(&s,seed,n,k,e,g,mods)){printf("%d nogen\n",id);continue;} int r=solve(&s,1000000); int len=beam(&s,1500); cntDead=1; dead=0; int f=plays(&s,2000); printf("%d %d %d %.3f %.2f %.3f",id,r,len,f/2000.0,br,dead/2000.0);
      if(c>2){ printf(" |"); for(int i=0;i<nb;i++){ printf(" %d:%d:",T[i],V[i]?V[i]-(T[i]==ON||T[i]==LO):0); for(int q=0;q<s.l[i];q++)printf("%c",'a'+(int)((s.c[i]>>(4*q))&15)-1); } } printf("\n"); } return 0; }
  if(!strcmp(mode,"pos")){ int P; while(scanf("%d %d %d",&nb,&cap,&P)==3){ S s; memset(&s,0,sizeof s); hasIce=0;maxIce=0; for(int c=0;c<=12;c++){ u32 r=0; for(int q=0;q<cap;q++) r|=(u32)c<<(4*q); REP[c]=r; }
      for(int i=0;i<nb;i++){ int l; scanf("%d %d %d",&T[i],&V[i],&l); if(T[i]==ON||T[i]==LO)V[i]++; CP[i]=T[i]==SM?2:cap; if(T[i]==IC){hasIce=1;if(V[i]>maxIce)maxIce=V[i];} s.l[i]=l; for(int q=0;q<l;q++){int c;scanf("%d",&c); s.c[i]|=(u32)(c+1)<<(4*q);} }
      s.p=P>maxIce?maxIce:P; printf("%d\n",solve(&s,1400000)); } return 0; }
  while(scanf("%d %d %d %d %d %31s %lf %d %u",&id,&n,&k,&e,&g,mods,&tgt,&N0,&from)==9){
    // rough pass over many seeds, then a closer look at the nearest ones
    typedef struct{u32 s;double d,f;}C; C best[24]; int nbest=0; int ok=0,all=0; double sumf=0,mn=1,mx=0;
    for(int z=0;z<N0;z++){ u32 seed=from+z; S s; if(!gen(&s,seed,n,k,e,g,mods)) continue; if(id==71&&maxIce>5) continue; all++; int bad=0,cnt=40; int f=plays(&s,cnt); if(f==cnt){ int r=solve(&s,20000); if(r!=1) bad=1; } if(bad) continue; ok++; double F=(double)f/cnt; sumf+=F; if(F<mn)mn=F; if(F>mx)mx=F; double d=fabs(F-tgt);
      int p=nbest; if(nbest<24) nbest++; else if(d>=best[23].d) continue; else p=23; while(p>0&&best[p-1].d>d){best[p]=best[p-1];p--;} best[p].s=seed;best[p].d=d;best[p].f=F; }
    double bd=9; u32 bs=0; double bf=0,bb=0; int bl=0; for(int z=0;z<nbest;z++){ S s; gen(&s,best[z].s,n,k,e,g,mods); double f=plays(&s,600)/600.0,b0=br; if(fabs(f-tgt)>bd+.02) continue; int l=beam(&s,300); if(l<=0) continue; double d=fabs(f-tgt); if(d<bd){bd=d;bs=best[z].s;bf=f;bb=b0;bl=l;} }
    printf("%d %d %d %d %d %s seed %u fail %.3f tgt %.2f len %d br %.2f | pool %d/%d mean %.2f range %.2f-%.2f\n",id,n,k,e,g,mods,bs,bf,tgt,bl,bb,ok,all,all?sumf/(ok?ok:1):0,mn,mx); }
}
