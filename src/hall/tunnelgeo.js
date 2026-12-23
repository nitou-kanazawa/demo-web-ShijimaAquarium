// 海のトンネルの形。館内（1=1m）と、海の中（1=2.5m）の2つの座標で使う。
// 海の座標：x=南北、z=館の壁（z=3）から外へ向かって小さくなる。通路は壁の2つの口を結ぶ半円で、いちばん奥が丸い天井
export const M=2.5,R0=2.9,A=.6,B=1.1,P=2.6,DZ=.1,DR=1.28,DH=1.4,Z0=3,ZI=2.92,CX=46,CZ=14.5; export const SIZE=[12,3.3,6];
export const WIN={w:3.3,y0:.22,y1:1.32}; // 通路側の壁の窓（海の座標）
export const toSea=(x,y,z,o)=>{o.set((z-CZ)/M,y/M,Z0-(x-CX)/M);return o;}, toHall=(x,z)=>({x:CX+(Z0-z)*M,z:CZ+x*M});
export const arc=(f,u=0)=>[(R0+u)*Math.sin(f),Z0-(R0+u)*Math.cos(f)]; // 通路のまんなかの線。f=-90°〜90°、0=いちばん奥
export const side=(x,z)=>(z>Z0?Math.abs(x):Math.hypot(x,Z0-z))-R0;
const arch=u=>Math.abs(u)>=A?0:B*Math.pow(1-Math.pow(Math.abs(u)/A,P),1/P), dome=(x,z)=>{const q=(x*x+(z-DZ)**2)/DR/DR;return q>=1?0:DH*Math.sqrt(1-q);};
export const roof=(x,z)=>Math.max(arch(side(x,z)),dome(x,z)); // 透明な屋根の高さ（外なら0）
export const inAir=(x,y,z)=>y<roof(x,z);
// 館内の座標で、床を歩ける所か
export const walkable=(x,z)=>{if(x<CX-1e-6)return false;const X=(z-CZ)/M,Z=Z0-(x-CX)/M;const q=Math.hypot(X,Z-DZ),bench=q>.96&&Z<DZ&&Math.abs(X)<(DZ-Z)*.78;return !bench&&(Math.abs(side(X,Z))<=A||q<1.14);};
const f=v=>v.toFixed(4);
export const GLSL=/*glsl*/`float airT(vec3 p){float r=(p.z>${f(Z0)}?abs(p.x):length(vec2(p.x,${f(Z0)}-p.z)))-${f(R0)};float e=1.-pow(pow(abs(r)/${f(A)},${f(P)})+pow(max(p.y,0.)/${f(B)},${f(P)}),${f(1/P)});float q=1.-length(vec3(p.x/${f(DR)},p.y/${f(DH)},(p.z-${f(DZ)})/${f(DR)}));return max(e*.55,q*1.2);}
// 目から w までのうち、水の中を通る長さと、水に入る所
float wetT(vec3 ro,vec3 w,out float t){vec3 d=w-ro;float T=length(d);d/=max(T,1e-5);t=0.;if(ro.z>${f(ZI)})t=max(0.,(${f(ZI)}-ro.z)/min(d.z,-1e-4));for(int i=0;i<18&&t<T;i++){float a=airT(ro+d*t);if(a<.004)break;t+=max(a*.85,.012);}t=min(t,T);return T-t;}`;
