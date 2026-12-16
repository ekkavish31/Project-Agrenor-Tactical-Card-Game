#include <cmath>
#include <vector>
#include <algorithm>
using namespace std;
struct P{float x,y,z;};
extern "C" void bake(int n,int m,P*v,int*f,float*result){
 const int W=1024;vector<float>buf(W*W),wt(n);vector<P>p(n),norm(n);
 for(int j=0;j<m;j+=3){
 P a=v[f[j]],b=v[f[j+1]],c=v[f[j+2]];
 P u={b.x-a.x,b.y-a.y,b.z-a.z},w={c.x-a.x,c.y-a.y,c.z-a.z};
 P q={u.y*w.z-u.z*w.y,u.z*w.x-u.x*w.z,u.x*w.y-u.y*w.x};
 for(int i=0;i<3;i++)norm[f[j+i]]=q;}
 for(int k=0;k<64;k++){
 float z=(k+.5f)/32-1,r=sqrt(1-z*z),a=cos(k*2.399963),b=sin(k*2.399963);
 fill(buf.begin(),buf.end(),-100.f);
 for(int i=0;i<n;i++){P q=v[i];q.z-=5;float t=q.x*a+q.y*b;p[i]={512+30*(q.x*b-q.y*a),512+30*(t*z-r*q.z),r*t+z*q.z};}
 for(int j=0;j<m;j+=3){
 P A=p[f[j]],B=p[f[j+1]],C=p[f[j+2]];
 float d=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);if(abs(d)<.0001)continue;
 int y0=ceil(min({A.y,B.y,C.y})),y1=floor(max({A.y,B.y,C.y})),x0=ceil(min({A.x,B.x,C.x})),x1=floor(max({A.x,B.x,C.x}));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
 float l=((x-A.x)*(C.y-A.y)-(y-A.y)*(C.x-A.x))/d,h=((y-A.y)*(B.x-A.x)-(x-A.x)*(B.y-A.y))/d;
 if(l>=0&&h>=0&&l+h<=1){float &s=buf[y*W+x];s=max(s,A.z+l*(B.z-A.z)+h*(C.z-A.z));}}}
 for(int i=0;i<n;i++){P q=norm[i];float w=max(0.f,(q.x*a+q.y*b)*r+q.z*z);wt[i]+=w;if(buf[int(p[i].y+.5)*W+int(p[i].x+.5)]<p[i].z+.049)result[i]+=w;}
 }
 for(int i=0;i<n;i++)result[i]=wt[i]>0?result[i]/wt[i]:1;
}
