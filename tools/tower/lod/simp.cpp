// Упрощение сетки сворачиванием рёбер: вершины остаются прежними, меняется только список треугольников.
#include <bits/stdc++.h>
using namespace std; typedef double D; typedef unsigned U;
struct Q{D a[10]={0};void add(const Q&o,D k=1){for(int i=0;i<10;i++)a[i]+=o.a[i]*k;}
 void plane(D x,D y,D z,D d,D w){D v[10]={x*x,x*y,x*z,x*d,y*y,y*z,y*d,z*z,z*d,d*d};for(int i=0;i<10;i++)a[i]+=v[i]*w;}
 D at(const D*p)const{D x=p[0],y=p[1],z=p[2];return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
int V,F;vector<array<D,3>>P;vector<array<D,2>>T;vector<int>W;vector<array<int,3>>tr;vector<char>dead;vector<vector<int>>inc;vector<Q>qs;vector<int>ver;vector<int>bone;
static void sub(const D*a,const D*b,D*r){for(int i=0;i<3;i++)r[i]=a[i]-b[i];}static void cr(const D*a,const D*b,D*r){r[0]=a[1]*b[2]-a[2]*b[1];r[1]=a[2]*b[0]-a[0]*b[2];r[2]=a[0]*b[1]-a[1]*b[0];}
static D len(const D*a){return sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);}
int main(int c,char**v){ // in out target1 target2 ...
 FILE*f=fopen(v[1],"rb");fread(&V,4,1,f);fread(&F,4,1,f);vector<float>p(V*3),u(V*2);vector<int>b(V),ix(F*3);fread(p.data(),4,V*3,f);fread(u.data(),4,V*2,f);fread(b.data(),4,V,f);fread(ix.data(),4,F*3,f);fclose(f);
 map<array<float,3>,int>m;W.resize(V);for(int i=0;i<V;i++){array<float,3>k={p[i*3],p[i*3+1],p[i*3+2]};auto it=m.find(k);if(it==m.end()){m[k]=P.size();W[i]=P.size();P.push_back({k[0],k[1],k[2]});bone.push_back(b[i]);}else W[i]=it->second;T.push_back({u[i*2],u[i*2+1]});}
 int N=P.size();inc.resize(N);qs.resize(N);ver.assign(N,0);int alive=0;map<pair<int,int>,int>ec;
 for(int i=0;i<F;i++){array<int,3>t={ix[i*3],ix[i*3+1],ix[i*3+2]};int A=W[t[0]],B=W[t[1]],C=W[t[2]];tr.push_back(t);bool d=A==B||B==C||A==C;dead.push_back(d);if(d)continue;alive++;D e[3],g[3],n[3];sub(P[B].data(),P[A].data(),e);sub(P[C].data(),P[A].data(),g);cr(e,g,n);D l=len(n);if(l>1e-15){for(int k=0;k<3;k++)n[k]/=l;D d0=-(n[0]*P[A][0]+n[1]*P[A][1]+n[2]*P[A][2]);for(int k:{A,B,C})qs[k].plane(n[0],n[1],n[2],d0,l);}for(int k:{A,B,C})inc[k].push_back(i);for(int k=0;k<3;k++){int x=W[t[k]],y=W[t[(k+1)%3]];ec[{min(x,y),max(x,y)}]++;}}
 for(int i=0;i<F;i++)if(!dead[i])for(int k=0;k<3;k++){int x=W[tr[i][k]],y=W[tr[i][(k+1)%3]],z=W[tr[i][(k+2)%3]];if(ec[{min(x,y),max(x,y)}]==1){D e[3],g[3],n[3],q[3];sub(P[y].data(),P[x].data(),e);sub(P[z].data(),P[x].data(),g);cr(e,g,n);cr(e,n,q);D l=len(q),L=len(e);if(l<1e-15)continue;for(int j=0;j<3;j++)q[j]/=l;D d=-(q[0]*P[x][0]+q[1]*P[x][1]+q[2]*P[x][2]);qs[x].plane(q[0],q[1],q[2],d,L*L*4);qs[y].plane(q[0],q[1],q[2],d,L*L*4);}}
 ec.clear();struct E{D c;int a,b,va,vb;bool operator<(const E&o)const{return c>o.c;}};priority_queue<E>pq;
 auto cost=[&](int a,int b)->D{D s=max(0.,qs[a].at(P[b].data())+qs[b].at(P[b].data()));D e[3];sub(P[a].data(),P[b].data(),e);D L=len(e);return s+1e-7*L*L+(bone[a]!=bone[b]?2e-3*L*L*L*L+1e-6*L*L:0);};
 auto push=[&](int a){set<int>n;for(int t:inc[a])if(!dead[t])for(int x:tr[t])if(W[x]!=a)n.insert(W[x]);for(int b:n){pq.push({cost(a,b),a,b,ver[a],ver[b]});pq.push({cost(b,a),b,a,ver[b],ver[a]});}};
 for(int i=0;i<N;i++){set<int>n;for(int t:inc[i])if(!dead[t])for(int x:tr[t])if(W[x]!=i)n.insert(W[x]);for(int b:n)pq.push({cost(i,b),i,b,0,0});}
 FILE*o=fopen(v[2],"wb");int start=alive;
 for(int a=3;a<c;a++){int goal=atoi(v[a]);D uvlim=goal<6000?.2:.05;vector<E>later;
  while(alive>goal&&!pq.empty()){E e=pq.top();pq.pop();if(e.va!=ver[e.a]||e.vb!=ver[e.b])continue;int A=e.a,B=e.b;map<int,int>w;set<int>shared;bool ok=true;
   for(int t:inc[A])if(!dead[t]){int wa=-1,wb=-1;for(int x:tr[t]){if(W[x]==A)wa=x;if(W[x]==B)wb=x;}if(wb>=0){w[wa]=wb;shared.insert(t);}}
   if(shared.empty())continue;
   // общие соседи: не больше двух, иначе сетка порвётся
   {set<int>na,nb,op;for(int t:inc[A])if(!dead[t])for(int x:tr[t])na.insert(W[x]);for(int t:inc[B])if(!dead[t])for(int x:tr[t])nb.insert(W[x]);int cm=0;for(int x:na)if(x!=A&&x!=B&&nb.count(x))cm++;if(cm>(int)shared.size())ok=false;}
   vector<int>wb;for(int t:inc[B])if(!dead[t])for(int x:tr[t])if(W[x]==B)wb.push_back(x);
   for(int t:inc[A]){if(!ok)break;if(dead[t]||shared.count(t))continue;int k0=0;for(int k=0;k<3;k++)if(W[tr[t][k]]==A)k0=k;int wa=tr[t][k0];if(!w.count(wa)){D bd=1e9;int bw=-1;for(int x:wb){D d=hypot(T[x][0]-T[wa][0],T[x][1]-T[wa][1]);if(d<bd)bd=d,bw=x;}if(bd>uvlim){ok=false;break;}w[wa]=bw;}
    const D*q0=P[A].data(),*q1=P[W[tr[t][(k0+1)%3]]].data(),*q2=P[W[tr[t][(k0+2)%3]]].data(),*r=P[B].data();D e1[3],e2[3],n0[3],n1[3];sub(q1,q0,e1);sub(q2,q0,e2);cr(e1,e2,n0);sub(q1,r,e1);sub(q2,r,e2);cr(e1,e2,n1);D l0=len(n0),l1=len(n1);if(l1<1e-14||n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.25*l0*l1){ok=false;}}
   if(!ok){later.push_back(e);continue;}
   for(int t:inc[A])if(!dead[t]){if(shared.count(t)){dead[t]=1;alive--;continue;}for(int&x:tr[t])if(W[x]==A)x=w[x];inc[B].push_back(t);}
   inc[A].clear();qs[B].add(qs[A]);ver[A]++;ver[B]++;vector<int>k;for(int t:inc[B])if(!dead[t])k.push_back(t);inc[B]=k;push(B);}
  for(auto&e:later)pq.push(e);int n=alive;fwrite(&n,4,1,o);for(int i=0;i<F;i++)if(!dead[i])fwrite(tr[i].data(),4,3,o);fprintf(stderr," %d→%d",start,alive);}
 fclose(o);fprintf(stderr,"\n");}
