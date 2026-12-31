#include "meshoptimizer.h"
#include <cstdio>
#include <vector>
#include <cstdlib>
using namespace std;
template<class T> vector<T> rd(const char*f){FILE*p=fopen(f,"rb");fseek(p,0,2);long n=ftell(p);rewind(p);vector<T>v(n/sizeof(T));fread(v.data(),1,n,p);fclose(p);return v;}
int main(int c,char**a){auto P=rd<float>("wp.bin");auto I=rd<unsigned>("wi.bin");size_t vc=P.size()/3,t=atoi(a[1])*3;float e;vector<unsigned>O(I.size());size_t n=meshopt_simplify(O.data(),I.data(),I.size(),P.data(),vc,12,t,1.f,
#ifdef PR
 meshopt_SimplifyPrune
#else
 0
#endif
 ,&e);printf("%zu err %f\n",n/3,e);if(n>t*1.25){vector<unsigned>Q(n);size_t m=meshopt_simplifySloppy(Q.data(),O.data(),n,P.data(),vc,12,t,1.f,&e);printf("sloppy %zu err %f\n",m/3,e);O=Q;n=m;}
 FILE*o=fopen("wo.bin","wb");fwrite(O.data(),4,n,o);fclose(o);}
