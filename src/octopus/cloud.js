// 水の中を漂う、細かな粒の雲。墨と、舞い上がった砂に使う。
// 粒は自分では動かず、水の流れに運ばれる。流れ = 噴き出しでできる渦の輪（まん中を抜けて、外側へ巻き返す）＋ だんだん弱まる乱れ
import * as THREE from 'three'; import {lerp,clamp} from '../snake/shape.js'; import {rng} from '../snake/headScales.js';
const V=THREE.Vector3,_t=new V(),_u=new V();
export class Cloud{
  // life 消えるまでの秒 thin/thick 薄い所と濃い所の色 grow 広がり dense 濃さ fall 沈む速さ
  constructor(env,{n=1200,life=13,thin=[.030,.022,.019],thick=[.010,.007,.006],grow=.030,dense=.60,fall=0,stir=.10,seed=5}={}){ Object.assign(this,{env,n,life,grow,dense,fall,stir});this.R=rng(seed);this.k=0;this.t=0;this.rings=[];this.live=0; this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.age=new Float32Array(n).fill(life);this.s0=new Float32Array(n);this.w=new Float32Array(n);this.sd=new Float32Array(n);
    const g=this.geo=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n; const at=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*k),k);a.setUsage(THREE.DynamicDrawUsage);return a;};this.aP=at(4);this.aV=at(3);this.aL=at(3);g.setAttribute('aP',this.aP);g.setAttribute('aV',this.aV);g.setAttribute('aL',this.aL);
    // 粒は、流れの向きに少し引きのばして、すじを見せる
    this.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:new V(...thin)},uB:{value:new V(...thick)}},vertexShader:`attribute vec4 aP;attribute vec3 aV,aL;varying vec2 q;varying vec3 L;void main(){q=position.xy;L=aL;vec4 v=viewMatrix*vec4(aP.xyz,1.);vec2 w=(viewMatrix*vec4(aV,0.)).xy;float l=length(w);vec2 x=l>1e-4?w/l:vec2(cos(aL.y*6.28),sin(aL.y*6.28));float e=1.+aL.z;v.xy+=(x*position.x*e+vec2(-x.y,x.x)*position.y/sqrt(e))*aP.w;gl_Position=aL.x<=.002?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
      fragmentShader:`varying vec2 q;varying vec3 L;uniform vec3 uA,uB;float h(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float r=dot(q,q);if(r>1.)discard;vec2 c=q*vec2(1.3,2.6)+L.y*91.;float w=n(c)*.6+n(c*2.7+7.)*.4,d=(1.-r)*(1.-r)*smoothstep(.22,.72,w+.22*(1.-r))*1.5;gl_FragColor=vec4(mix(uA,uB,smoothstep(.05,.45,L.x)),min(.95,L.x*d));}`}); this.m=new THREE.Mesh(g,this.mat);this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=4; }
  // 渦の輪を1つ足す。c=まん中 d=進む向き U=進む速さ r=半径 G=巻く強さ
  ring(c,d,U,r,G){ this.rings.push({c:c.clone(),d:d.clone().normalize(),U,r,G,t:0});if(this.rings.length>6)this.rings.shift(); }
  add(x,y,z,vx,vy,vz,s,w=1){ const i=this.k++%this.n,j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.v[j]=vx;this.v[j+1]=vy;this.v[j+2]=vz;this.age[i]=0;this.s0[i]=s;this.w[i]=w;this.sd[i]=this.R();this.live=1;this.m.visible=true; }
  update(dt){ if(!this.live)return; dt=Math.min(dt,.05);this.t+=dt;const {p,v,age,s0,sd,env:E,life,rings,t}=this,P=this.aP.array,W=this.aV.array,A=this.aL.array; for(const r of rings){r.t+=dt;r.c.addScaledVector(r.d,r.U*Math.exp(-r.t*1.5)*dt);r.R=r.r*(1+1.6*(1-Math.exp(-r.t*.8)));r.g=r.G*Math.exp(-r.t*.75);} while(rings.length&&rings[0].t>6)rings.shift();
    let live=0;const kv=1-Math.exp(-7*dt); for(let i=0;i<this.n;i++){ if(age[i]>=life){A[i*3]=0;continue;} live=1;const a=age[i]+=dt,j=i*3,x=p[j],y=p[j+1],z=p[j+2]; let ux=0,uy=-this.fall,uz=0;
      for(const r of rings){const dx=x-r.c.x,dy=y-r.c.y,dz=z-r.c.z,h=dx*r.d.x+dy*r.d.y+dz*r.d.z,ex=dx-r.d.x*h,ey=dy-r.d.y*h,ez=dz-r.d.z*h,o=Math.sqrt(ex*ex+ey*ey+ez*ez)+1e-6,w=o-r.R,q=w*w+h*h,R2=r.R*r.R;if(q>R2*9)continue;const s=r.g/(q+R2*.16)*Math.exp(-q/(R2*3.2)),b=h*s/o;ux+=-w*s*r.d.x+ex*b;uy+=-w*s*r.d.y+ey*b;uz+=-w*s*r.d.z+ez*b;}
      const T=this.stir*Math.exp(-a*.42)+.009,f=T*.85; ux+=T*(Math.sin(y*15+t*.7)+Math.cos(z*13-t*.5))*.6+f*(Math.sin(y*37+z*9+t)+Math.cos(z*41+t*1.2));uy+=T*(Math.sin(z*14+t*.6)+Math.cos(x*16+t*.4))*.6+f*(Math.sin(z*39+x*8-t)+Math.cos(x*35-t*1.1));uz+=T*(Math.sin(x*13-t*.5)+Math.cos(y*17+t*.6))*.6+f*(Math.sin(x*43+y*7+t)+Math.cos(y*33+t));
      v[j]+=(ux-v[j])*kv;v[j+1]+=(uy-v[j+1])*kv;v[j+2]+=(uz-v[j+2])*kv; const S=s0[i]+this.grow*(.6+.8*sd[i])*(1-Math.exp(-a*.42)); p[j]=clamp(x+v[j]*dt,-E.W/2,E.W/2);p[j+2]=Math.min(z+v[j+2]*dt,E.glass-.008);p[j+1]=Math.max(y+v[j+1]*dt,E.h(p[j],p[j+2])+.35*S);
      const sp=Math.hypot(v[j],v[j+1],v[j+2]),u=a/life; P[i*4]=p[j];P[i*4+1]=p[j+1];P[i*4+2]=p[j+2];P[i*4+3]=S;W[j]=v[j];W[j+1]=v[j+1];W[j+2]=v[j+2];A[j]=this.dense*Math.pow(s0[i]/S,1.15)*Math.min(1,a*14)*Math.pow(1-u,1.3)*this.w[i];A[j+1]=sd[i];A[j+2]=Math.min(2.2,.5+sp*9); }
    this.aP.needsUpdate=this.aV.needsUpdate=this.aL.needsUpdate=true;this.live=live;if(!live)this.m.visible=false; }
  dispose(){this.geo.dispose();this.mat.dispose();}
}
// 墨：漏斗から、息をしぼる強さで吐き出す。先頭がきのこのように巻き、後ろに尾が残る
export class Ink extends Cloud{
  constructor(env,seed=5){ super(env,{n:3000,life:13,grow:.026,dense:.85,stir:.125,seed});this.left=0; }
  start(){ this.left=this.T=.55;this.nr=0; }
  get on(){return this.m.visible;}
  // at=漏斗の先、dir=出る向き、vel=体の速さ
  puff(dt,at,dir,vel){ if(this.left>0){ const R=this.R,u=1-this.left/this.T;this.left-=dt;const w=Math.sin(Math.PI*Math.min(1,Math.pow(u,.55))),sp=lerp(1.25,.45,u)*(.35+.65*w); if(u>=this.nr*.30&&this.nr<3){const k=[1,.62,.40][this.nr++];this.ring(_t.copy(at).addScaledVector(dir,.02),dir,.50*k,.030+.008*this.nr,.0155*k);}
      this.acc=(this.acc||0)+dt*this.n*.93/this.T*(.3+1.1*w);_u.set(R()-.5,R()-.5,R()-.5); while(this.acc>=1){this.acc--;this.e=(this.e||0)+1;const w0=.18+1.5*Math.pow(.5+.5*Math.sin(this.e*.013+2*Math.sin(this.e*.0047)),2),q=.30*sp,b=R()*dt,c=.011*Math.sqrt(R()),a=R()*6.283; this.add(at.x-vel.x*b+c*Math.cos(a),at.y-vel.y*b+c*Math.sin(a),at.z-vel.z*b+c*(R()-.5),dir.x*sp*(.6+.6*R())+(R()-.5+_u.x*.6)*q+vel.x*.2,dir.y*sp*(.6+.6*R())+(R()-.5+_u.y*.6)*q+vel.y*.2,dir.z*sp*(.6+.6*R())+(R()-.5+_u.z*.6)*q+vel.z*.2,lerp(.005,.013,R()*R()),w0*(.4+1.2*R()));} }
    this.update(dt); }
}
// 砂けむり：けった所・着いた所から、床に沿って輪に広がり、ゆっくり沈む
export class Silt extends Cloud{
  constructor(env,seed=9){ super(env,{n:620,life:5,thin:[.34,.26,.155],thick:[.30,.225,.13],grow:.060,dense:.55,fall:.014,stir:.09,seed}); }
  // x,z=場所 pw=強さ dx,dz=水が吹いた向き（0,0 なら、輪に広がる）
  kick(x,z,pw=1,dx=0,dz=0){ const R=this.R,n=Math.round(300*pw),y=this.env.h(x,z);_t.set(x,y+.012,z);this.ring(_t,_u.set(dx,.35,dz),.16*pw,.055,.0060*pw); for(let i=0;i<n;i++){const a=R()*6.283,r=.02+.075*Math.sqrt(R()),c=Math.cos(a),s=Math.sin(a),q=pw*lerp(.12,.55,R()),X=x+c*r,Z=z+s*r;this.add(X,this.env.h(X,Z)+.004+.012*R(),Z,(c+dx*1.6)*q,.10*pw*R(),(s+dz*1.6)*q,lerp(.008,.020,R()),.4+R());} }
}
