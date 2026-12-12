#include <cmath>
#include <vector>
#include <random>
#include <cstdio>
#include <algorithm>
using namespace std;
float N[128*128*128];
float mix(float a,float b,float x){return a+(b-a)*x;}
float sat(float x){return max(0.f,min(1.f,x));}
float s(float a){return a*a*(3-2*a);}
float n(float x,float y,float z){
 x+=16384;y+=16384;z+=16384;
 int a=int(x),b=int(y),c=int(z);x=s(x-a);y=s(y-b);z=s(z-c);
 auto r=[&](int a,int b,int c){return N[(a&127)+((b&127)<<7)+((c&127)<<14)];};
 auto p=[&](int c){return mix(mix(r(a,b,c),r(a+1,b,c),x),mix(r(a,b+1,c),r(a+1,b+1,c),x),y);};
 return mix(p(c),p(c+1),z);
}
struct ball {float x,y,z,w,k;};
vector<ball> cloud[720];
mt19937 rng(2356);
float rnd(){return rng()/4294967296.f;}
void bulb(float x,float y,float z,float size,float k){
 for(int i=0;i<720;i++){
 float an=(i+.5f)*6.2831853f/720;
 if(abs(x*sin(an)-z*cos(an))<size*1.67+.7&&x*cos(an)+z*sin(an)>0)cloud[i].push_back({x,y,z,size,k});
 }}
int main(int argc,char**argv){
 int W=atoi(argv[1]),H=W/5;
 for(auto&v:N)v=rnd()-.5f;
 for(int i=0;i<19;i++){
 float a=i*6.283185f/19-.48f,rad=85+rnd()*32;
 float range=14+rnd()*12,h=6+pow(rnd(),2)*29;
 if(i==0){h=32;rad=88;range=23;}
 if(i==18){h=3;range=8;}
 if(i==17){h=7;range=13;}
 if(i==16)h=19;
 for(int j=0;j<(i%3==1?8:20);j++){
 float l=(rnd()*2-1)*range,b=a+l/rad,r=rad+(rnd()-.5)*19;
 float u=(1-abs(l/range)*.86)*h*(.37+.63*rnd());
 float w=min(12.f,3+u*.36f+rnd()*2.2f);
 float x=cos(b)*r,z=sin(b)*r;
 bulb(x,5+w*.32,z,w,.81);
 for(float y=7;y<6+u;y+=w*.52f){
 float xx=x+(rnd()-.5)*w*.85f,zz=z+(rnd()-.5)*w*.85f;
 bulb(xx,y,zz,w*(.45+.43*rnd()),1);
 if(rnd()<.6)bulb(xx+w*.47,y+1,zz+w*.47,w*.44,1);}
 }}
 for(int i=0;i<237;i++){
 float a=rnd()*6.28318f,r=106+rnd()*55;
 bulb(cos(a)*r,3.8+rnd()*4,sin(a)*r,3+rnd()*9,.27+rnd()*.36);
 }
 vector<unsigned char> out(W*H*3);
 #pragma omp parallel for schedule(dynamic,4)
 for(int ix=0;ix<W;ix++){
 float a=ix*6.2831853f/W,X=cos(a),Z=sin(a);
 auto& B=cloud[int(ix*720/W)];
 auto density=[&](float x,float y,float z,int lod){
 if(y<1.4||y>60)return -5.f;
 float f=-50;
 for(auto b:B){
 float dx=x-b.x,dz=z-b.z,dy=(y-b.y)/b.k;
 float d=(b.w*b.w-dx*dx-dy*dy-dz*dz)*(.5f/b.w);
 if(d>f)f=d;
 }
 if(f<-4)return f*.22f;
 float e=n(x*.28,y*.28,z*.28)*3.2f+n(x*.65,y*.65,z*.65)*1.54f+n(x*1.49,y*1.49,z*1.49)*.78f;
 if(!lod)e+=n(x*3.2,y*3.2,z*3.2)*.39+n(x*6.4,y*6.4,z*6.4)*.19+n(x*13,y*13,z*13)*.095;
 return min(f+e,(y-2.3f)*1.8f+e*.73f);
 };
 for(int iy=0;iy<H;iy++){
 float alt=(H-iy)*1.25663706f/H,Y=tan(alt);
 float t=sat(1-exp(-alt*4.5f));
 float rr=mix(184,8,t),gg=mix(236,106,t),bb=mix(251,213,t);
 float h=n(X*7,Z*7,Y*30)+n(X*14,Z*14,Y*70)*.5+n(X*32,Z*32,Y*130)*.23+n(X*55,Z*55,Y*200)*.12;
 float cir=sat((h-.13f)*.53f)*s(sat(alt*3));
 rr+=cir*168;gg+=cir*117;bb+=cir*53;
 float T=1,R=0,G=0,A=0;
 float start=180,end=0;
 for(auto b:B){
 float r=b.x*X+b.z*Z;
 if(abs(b.y-r*Y)<(b.w+3.f)*(b.k+Y)){start=min(start,r-b.w-3);end=max(end,r+b.w+3);}
 }
 for(float r=start;r<end&&T>.008f;){
 float x=r*X,y=r*Y,z=r*Z;
 float d=density(x,y,z,0);
 if(d<-.08){r+=min(1.65f,.115f-d*.39f);continue;}
 float o=sat((d+.08f)*.78f);
 float sh=0;
 for(float j:{.42f,1.05f,2.1f,3.9f,6.7f,11.5f,18.f}){
 float sd=density(x-.55f*j,y+.86f*j,z-.34f*j,1);
 sh+=sat(sd*.54f+.34f)*.63f;
 }
 float light=exp(-sh*.69f);
 light=sat(.035f+.19f*sat((y-2)*.06f)+light*1.09f);
 light=mix(light,s(sat(light*1.38f-.15f)),.14f);
 float far=sat((r-65)*.009f);
 R+=T*o*mix(117+141*light,221,far*.44);
 G+=T*o*mix(169+88*light,244,far*.44);
 A+=T*o*mix(224+27*light,255,far*.44);
 T*=1-o;r+=.155;
 }
 float haze=1-s(sat(alt*24));
 int k=3*(iy*W+ix);
 out[k]=min(255.f,mix(rr*T+R,197,haze));out[k+1]=min(255.f,mix(gg*T+G,235,haze));out[k+2]=min(255.f,mix(bb*T+A,247,haze));
 }}
 FILE*fp=fopen("sky.raw","wb"); fwrite(out.data(),1,out.size(),fp);fclose(fp);
}

