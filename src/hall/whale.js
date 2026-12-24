// ザトウクジラの体。体長=1、口の先 z=.5、尾びれの切れこみ z=-.5、上が +y、左が +x。
// 胴は輪郭の表から作り、口の線に網の線をそろえる。のどの溝・傷・フジツボの跡は絵に焼き付け、こぶとフジツボは小さな立体で足す
import * as THREE from 'three'; import {pchip,lerp,clamp,smooth} from '../snake/shape.js'; import {grid,ball,critter,NZ} from './critter.js'; import {LITE,uDark} from '../env/kit.js';
import {SK} from './skeleton.js';
const PI=Math.PI,TAU=PI*2,G=(x,w)=>Math.exp(-(x/w)*(x/w));
const top=pchip([[0,-.003],[.004,.004],[.015,.011],[.04,.019],[.08,.028],[.12,.037],[.16,.048],[.20,.060],[.28,.078],[.36,.089],[.45,.092],[.54,.087],[.62,.078],[.70,.062],[.78,.046],[.86,.033],[.92,.026],[.96,.021],[1,.013]]);
const bot=pchip([[0,-.012],[.004,-.022],[.015,-.036],[.04,-.054],[.08,-.072],[.13,-.088],[.20,-.103],[.28,-.113],[.36,-.115],[.45,-.106],[.54,-.088],[.63,-.066],[.72,-.047],[.80,-.034],[.88,-.026],[.94,-.019],[1,-.011]]);
const wid=pchip([[0,.0],[.003,.016],[.010,.028],[.025,.040],[.05,.050],[.09,.060],[.14,.068],[.20,.077],[.28,.094],[.36,.103],[.45,.100],[.54,.083],[.63,.060],[.72,.039],[.80,.025],[.87,.0165],[.93,.0135],[.97,.0125],[1,.010]]);
const lipT=pchip([[0,-.004],[.05,-.006],[.10,-.007],[.145,-.012],[.175,-.023],[.200,-.038],[.215,-.046]]),MC=.213; // 口の線（終わりが口角）
export const EYE={s:.204,y:-.020},HIP=[.058,-.054,.214]; // 胸びれの付け根
export class WhaleShape{
  constructor(o={}){ this.o={fat:1,head:1,...o}; }
  dim(s){ const f=this.o.fat,w=smooth(.18,.40,s)*(1-smooth(.7,.95,s)),k=lerp(1,f,w); return [top(s)*k+.0035*G(s-.150,.016)*0+.004*G(s-.655,.05),bot(s)*k,wid(s)*k,lerp(lerp(-.006,-.018,smooth(.1,.28,s)),.002,smooth(.5,.9,s))]; }
  raw(s,a){ const [T,B,w,M]=this.dim(s),c=Math.cos(a),q=Math.sin(a),h=1-smooth(.12,.30,s),e1=lerp(1,.62,h),e2=lerp(1,.86,h),ped=smooth(.70,.92,s); const x=w*Math.pow(q,lerp(1,.82,ped)),y=c>0?M+(T-M)*Math.pow(c,e1):M-(M-B)*Math.pow(-c,e2); return [x,y]; }
  // 口の線の角度
  lipA(s){ const S=Math.min(s,MC),y=lipT(S);let lo=.05,hi=PI-.05;for(let i=0;i<26;i++){const m=(lo+hi)/2;this.raw(S,m)[1]>y?lo=m:hi=m;}return lerp((lo+hi)/2,PI*.55,smooth(.17,.44,s)); }
  // t: 0背〜.5口の線〜1腹
  ang(s,t,A=this.lipA(s)){ const p=lerp(1.55,1,smooth(.20,.38,s));return t<.5?A*(1-Math.pow(1-2*t,p)):A+(PI-A)*Math.pow(2*t-1,p); }
  at(s,t,A){ const a=this.ang(s,t,A),[x,y]=this.raw(s,a); let z=.5-s,nx=Math.sin(a),ny=Math.cos(a),d=0; const m=1-smooth(MC-.012,MC+.004,s),e=y-lipT(Math.min(s,MC));
    if(s<.25){ const up=smooth(-.0008,.0008,e); z-=.0085*up*(1-smooth(0,.11,s)); d+=m*(-.0050*up*G(e,.012)-.0042*G(e,.0016)+.0036*G(e+.0075,.0065)*(1-up)); }
    // 鼻の穴の前の盛り上がり、背の中央の稜
    if(s<.30&&ny>.2){ d+=.0062*G(s-.150,.013)*G(x,.012)+.0040*G(s-.170,.016)*G(x,.013)+.0014*G(x,.0045)*smooth(.02,.05,s)*(1-smooth(.13,.15,s)); d-=.0018*G(s-.171,.007)*G(x,.0016); }
    // 目のまわりのふくらみと、胸びれの肩
    { const u=s-EYE.s,v=y-EYE.y;d+=.0050*Math.exp(-(u*u/.00030+v*v/.00013)); } { const u=s-.286,v=y-HIP[1];d+=.010*Math.exp(-(u*u/.0016+v*v/.0009)); }
    // 背びれの後ろの、こぶの列
    if(s>.68&&ny>.5)d+=.0020*Math.pow(Math.abs(Math.sin((s-.68)*PI/.036)),.8)*smooth(.68,.72,s)*(1-smooth(.92,.96,s))*G(x,.010);
    return [x+nx*d*(x<1e-5?0:1),y+ny*d,z]; }
  frame(s,t){ const h=.0025,p=this.at(s,t),a=this.at(s-h,t),b=this.at(s+h,t),c=this.at(s,t-h),e=this.at(s,t+h),P=q=>new THREE.Vector3(...q),u=P(a).sub(P(b)).normalize(),v=P(c).sub(P(e)).normalize(),n=new THREE.Vector3().crossVectors(v,u).normalize();if(n.x<0&&p[0]>.004||p[0]<=.004&&n.y*(t<.5?1:-1)<0)n.negate();v.crossVectors(n,u).normalize();return{p:P(p),u,v,n}; } }
const uS=u=>u<.52?.27*Math.pow(u/.52,1.45):lerp(.27,1,Math.pow((u-.52)/.48,1.0)); // 頭ほど細かく
export function buildWhale(r,sp,n){ const o=sp.w||{},S=new WhaleShape(o),L=[],LO=sp.lod??(LITE?.5:1),R=(i=>()=>{i=(i*16807)%2147483647;return i/2147483647;})(o.seed??77);
  const NU=Math.round(300*LO),NV=Math.round(100*LO)*2,A=[];for(let i=0;i<=NU;i++)A.push(S.lipA(uS(i/NU)));
  const body=grid(NU,NV,(u,v)=>{const s=uS(u),sd=v<=.5?1:-1,t=v<=.5?v*2:2-v*2,p=S.at(s,t,A[Math.round(u*NU)]);return[p[0]*sd,p[1],p[2]];},{k:[0,0],wrap:true,uv:(u,v)=>[uS(u),v]}); L.push(body);
  // 皮の上の小さな山（こぶ・フジツボ）。uv は根もとの場所のままにして、胴と同じ皮の絵を使う
  const vof=(t,sd)=>sd>0?t/2:1-t/2, bump=(s,t,sd,rr,h,k,nn=12,m=5,pw=1.6)=>{ const f=S.frame(s,t),w=new THREE.Vector3(); L.push(grid(m,nn,(u,v)=>{const a=v*TAU,q=rr*u,y=k===5?h*(u<.42?.45+.55*smooth(.10,.40,u):1-Math.pow((u-.42)/.58,1.2)):h*Math.pow(.5+.5*Math.cos(Math.min(1,u)*PI),1/pw)-.0006*u; w.copy(f.p).addScaledVector(f.u,q*Math.cos(a)).addScaledVector(f.v,q*Math.sin(a)).addScaledVector(f.n,y-.0002);return[w.x*sd,w.y,w.z];},{k:[k,sd],wrap:true,uv:()=>[s,vof(t,sd)],j:u=>[u,R()]})); };
  const kb=o.calf?.75:1; // こぶ：上あごの中央と左右、下あごの先とふち
  for(let i=0;i<7;i++){const s=.020+i*.0175+.006*R();bump(s,.004+.012*R(),R()<.5?1:-1,.0056+.0016*R(),(.0030+.0010*R())*kb,6);}
  for(const sd of [1,-1]){ for(let i=0;i<9;i++)bump(.016+i*.0150+.009*R(),.29+.07*R()-.05*(i<2?1:0),sd,.0052+.0022*R(),(.0024+.0014*R())*kb,6); for(let i=0;i<5;i++)bump(.036+i*.023+.012*R(),.14+.08*R(),sd,.0050+.0014*R(),(.0020+.0012*R())*kb,6); for(let i=0;i<10;i++)bump(.008+i*.0165+.010*R(),.585+.07*R(),sd,.0050+.0024*R(),(.0024+.0014*R())*kb,6); for(let i=0;i<6;i++)bump(.006+i*.0085+.004*R(),.68+.10*R(),sd,.0048+.002*R(),(.0024+.001*R())*kb,6); }
  if(!o.calf){ for(let i=0;i<34;i++){const c=i<20;bump(c?.006+.024*Math.pow(R(),1.3):.03+.12*R(),c?.72+.27*R():.58+.12*R(),R()<.5?1:-1,.0020+.0014*R(),.0024+.0008*R(),5,8,5);} }
  // 目：黒い玉と、まわりのまぶた
  { let lo=.05,hi=.5;for(let i=0;i<24;i++){const m=(lo+hi)/2;S.at(EYE.s,m)[1]>EYE.y?lo=m:hi=m;} const t=(lo+hi)/2,f=S.frame(EYE.s,t),w=new THREE.Vector3(); for(const sd of [1,-1]){ const g=new THREE.SphereGeometry(.0054,26,18);const U=g.attributes.uv,q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i);w.copy(f.p).addScaledVector(f.n,-.0016+z).addScaledVector(f.u,x).addScaledVector(f.v,y);U.setXY(i,x/.0054*.5+.5,y/.0054*.5+.5);q.setXYZ(i,w.x*sd,w.y,w.z);} g.computeVertexNormals();const N=g.attributes.position.count,K=[],J=[];for(let i=0;i<N;i++){K.push(1,sd);J.push(0,0);}g.setAttribute('k',new THREE.Float32BufferAttribute(K,2));g.setAttribute('j',new THREE.Float32BufferAttribute(J,2));L.push(g);
      L.push(grid(10,40,(u,v)=>{const a=v*TAU,c=Math.cos(a),q=Math.sin(a),rr=lerp(1,3.1,Math.pow(u,1.3)),x=c*.0052*rr,y=q*(q>0?.0028:.0025)*lerp(1,1.35,u)*rr*(1-.25*Math.pow(Math.abs(c),4)*(1-u)),h=.0040*Math.sin(Math.min(1,u*2.2+.10)*PI*.62)*(1-smooth(.25,1,u))+.0004*Math.sin(u*15+q*1.5)*(1-u)-.0016*smooth(.7,1,u);w.copy(f.p).addScaledVector(f.u,x).addScaledVector(f.v,y).addScaledVector(f.n,h);return[w.x*sd,w.y,w.z];},{k:[6,sd],wrap:true,uv:(u,v)=>[EYE.s-Math.cos(v*TAU)*.012*u,vof(t,sd)-Math.sin(v*TAU)*.02*u*sd],j:u=>[u,1]})); } }
  // 胸びれ：付け根を原点、先へ +x、前が +z。前のふちにこぶが並ぶ
  const FL=.315*(o.pec??1),KN=[[.09,.0095],[.20,.0070],[.30,.0062],[.39,.0085],[.48,.0056],[.57,.0060],[.65,.0050],[.73,.0052],[.80,.0042],[.87,.0040],[.93,.0030]],cho=pchip([[-.05,.022],[0,.040],[.06,.062],[.13,.077],[.25,.080],[.45,.073],[.65,.060],[.82,.044],[.93,.028],[1,.004]]);
  for(const sd of [1,-1])L.push(grid(Math.round(130*LO),Math.round(30*LO),(u,v)=>{const f=lerp(-.05,1,1-Math.pow(1-u,1.15)),a=v*TAU,c=Math.cos(a),q=Math.sin(a),C=cho(f);let lead=0;for(const [x,h] of KN)lead+=h*G(f-x,.026); const zl=lerp(.008,.034,smooth(-.05,.17,f))-.030*f-.052*f*f+lead,x01=(1-c)/2,z=zl-(C+lead)*x01+.0022*Math.sin(f*44)*x01*x01*smooth(.1,.3,f),th=lerp(.0150,.0036,Math.pow(clamp(f),.8))*(C/.075)**.3*(f<0?Math.sqrt(1+f/.0501):1); return[f*FL*sd,q*th*Math.pow(1-x01,.32)*(1-.72*x01)*1.35*(q>0?1.1:.9),z];},{k:[2,sd],wrap:true,uv:(u,v)=>[lerp(-.05,1,1-Math.pow(1-u,1.15)),v],j:(u,v)=>[(1-Math.cos(v*TAU))/2,Math.sin(v*TAU)]}));
  // 尾びれ
  const le=pchip([[0,-.425],[.12,-.436],[.3,-.449],[.55,-.472],[.78,-.500],[.92,-.522],[1,-.541]]),te=pchip([[0,-.494],[.05,-.506],[.18,-.523],[.35,-.529],[.55,-.527],[.75,-.531],[.9,-.541],[1,-.547]]);
  for(const sd of [1,-1])L.push(grid(Math.round(72*LO),Math.round(26*LO),(u,v)=>{const f=1-Math.pow(1-u,1.25),a=v*TAU,x01=(1-Math.cos(a))/2,ser=(.0010*Math.sin(f*47)+.0007*Math.sin(f*83+1))*smooth(.04,.15,f)*(1-smooth(.9,1,f)),z=lerp(le(f),te(f)+ser*x01,x01),th=lerp(.0125,.0022,Math.pow(f,.62));return[sd*f*.168,Math.sin(a)*th*Math.pow(1-x01,.34)*(1-.6*x01)*1.3,z];},{k:[3,sd],wrap:true,uv:(u,v)=>[1-Math.pow(1-u,1.25),v],j:(u,v)=>[(1-Math.cos(v*TAU))/2,Math.sin(v*TAU)]}));
  // 背びれ：低い台の上の、小さな三角
  L.push(grid(22,24,(u,v)=>{const a=v*TAU,x01=(1-Math.cos(a))/2,b=o.calf?.75:1,C=lerp(.098,.012,Math.pow(u,.70)),zl=-.118-.052*Math.pow(u,.9)-.012*u*u;return[Math.sin(a)*lerp(.0125,.0022,Math.pow(u,.55))*Math.pow(1-x01,.3)*(1-.5*x01)*1.3+(o.calf?.010*u*u:0),.066+u*.029*b,zl-C*x01];},{k:[4,0],wrap:true,uv:(u,v)=>[u,v],j:(u,v)=>[(1-Math.cos(v*TAU))/2,u]}));
  // ひれのフジツボ：前のふちのこぶの先と、尾びれの先
  if(!o.calf)for(const sd of [1,-1])for(let i=0;i<26;i++){ const tail=i>19,kn=KN[i%KN.length],f=tail?.86+.12*R():kn[0]+(R()-.5)*.03; let lead=0;for(const [x,h] of KN)lead+=h*G(f-x,.026); const z=tail?le(f)-.001:.034-.030*f-.052*f*f+lead-.002-.004*R(),x=tail?f*.168:f*FL,y=(R()-.5)*.006*(tail?.4:1),rr=.0020+.0012*R(); L.push(grid(4,7,(u,v)=>{const a=v*TAU;return[sd*(x+Math.cos(a)*rr*u),y+Math.sin(a)*rr*u,z+.0026*(u<.42?.5+.5*smooth(.1,.4,u):1-(u-.42)/.58)];},{k:[tail?3.4:2.4,sd],wrap:true,uv:()=>[f,.5],j:u=>[u,R()]})); }
  const M=bakeWhale(r,body,o,o.tex??(LITE?1024:4096)),U={tC:{value:M[0].texture},tN:{value:M[1].texture},uCalf:{value:o.calf?1:0},uIdn:{value:o.seed??77},uGone:{value:0},uSea:{value:new THREE.Color(...(sp.sea||[.01,.07,.2]))}};
  const W=critter(L,n,{id:'whale',eps:.0012,uniforms:U,phys:{clearcoat:.10,clearcoatRoughness:.40,envMapIntensity:.95},
    extra:/*glsl*/`vec2 cl(float s){float a=max(0.,s-.30)/.70,q=s-.36;float A=iA.y*(.0045*(1.-s)+.080*a*a);return vec2(iA.z*.40*q*q,A*sin(iA.x-s*2.3)-iA.w*.46*q*q);}`,
    move:/*glsl*/`float s0=.5-p.z;
      if(k.x>1.9&&k.x<2.5){ float sd=k.y;vec3 d=vec3(p.x*sd,p.yz);float f=max(d.x/${FL.toFixed(4)},0.); d=rX(iB.z*(.35+.65*f))*d; float a=iB.y+sd*iC.z+iB.w*f*.55,b=iB.x+.10*f*f; d=vec3(d.x*cos(a)+d.y*sin(a),d.y*cos(a)-d.x*sin(a),d.z); d=vec3(d.x*cos(b)+d.z*sin(b),d.y,d.z*cos(b)-d.x*sin(b)); p=vec3(d.x*sd,d.yz)+vec3(sd*${HIP[0]},${HIP[1]},${HIP[2]}); s0=.5-${HIP[2]}; }
      else if(k.x>2.9&&k.x<3.5){ float an=iA.y*.46*cos(iA.x-2.75)+iA.w*.12,f=p.x/.168,z=p.z+.440,y=p.y; p.z=-.440+z*cos(an)+y*sin(an);p.y=y*cos(an)-z*sin(an)-iA.y*.030*f*f*cos(iA.x-3.1); s0=.945; }
      s0=clamp(s0,0.,1.05);vec3 q=vec3(p.xy,p.z-.5+s0);vec2 c=cl(s0),e=(cl(s0+.01)-c)*100.;vec3 T=normalize(vec3(e,-1.)),X=normalize(vec3(1.,0.,e.x)),Y=normalize(cross(X,T));if(Y.y<0.)Y=-Y; p=vec3(c,.5-s0)+X*q.x+Y*q.y-T*q.z;`,
    head:/*glsl*/`uniform sampler2D tC,tN;uniform float uCalf,uIdn,uGone;uniform vec3 uSea;vec3 gN;float fbq(vec3 p){return nq(p)*.5+nq(p*2.1+5.)*.28+nq(p*4.3+9.)*.22;}
      float scr(vec2 p,float w){vec2 b=floor(p);float r=0.;for(int i=0;i<2;i++){vec2 c=b+vec2(0.,float(i));float h=hq(vec3(c,3.+uIdn)),a=(h-.5)*1.1;vec2 q=p-c-vec2(.5,.5*h);float d=abs(q.y-q.x*a);r=max(r,ss(w,w*.3,d)*ss(.5,.2,abs(q.x))*step(.45,h));}return r;}`,
    skin:/*glsl*/`gN=vec3(0.,0.,1.);float n1=fbq(P*23.),n2=nq(P*210.),n3=nq(P*520.);vec3 dk=mix(vec3(.024,.028,.034),vec3(.068,.074,.082),uCalf),wh=mix(vec3(.60,.62,.61),vec3(.50,.52,.52),uCalf);
      if(kd<.5||kd>5.5){ vec4 q=texture2D(tC,uv_);c=q.rgb*q.rgb;ro=q.a;vec4 m=texture2D(tN,uv_);gN=kd<.5?vec3((m.xy*2.-1.),0.):vec3(0.,0.,1.);if(kd<.5)gN.z=sqrt(max(.05,1.-dot(gN.xy,gN.xy)));c*=(kd<.5?m.z:1.)*(.88+.24*n3); if(kd>5.5){c=mix(c,dk*1.5,.30);if(jj.y>.99)c=mix(c*.75,c,ss(.0,.35,jj.x));} }
      else if(kd<1.5){ float d=length((uv_-.5)*2.);c=mix(vec3(.105,.060,.030),vec3(.002),ss(.50,.40,length((uv_-.5)*vec2(1.5,2.2))));c=mix(c,vec3(.30,.27,.24),ss(.66,.86,d));ro=.04; }
      else if(kd<2.5&&vK.x>2.2||kd>2.5&&kd<3.5&&vK.x>3.2||kd>4.5&&kd<5.5){ c=mix(vec3(.10,.095,.08),vec3(.62,.60,.54),ss(.20,.46,jj.x))*(.75+.4*nq(P*900.));c*=.8+.3*ss(-.2,.5,sin(jj.y*40.));ro=.75; }
      else if(kd<2.5){ float f=uv_.x,un=ss(-.15,.15,jj.y*-1.),x=jj.x; float w=un*ss(.24,.40,.62-abs(x-.45)*.35+.55*(n1-.5)); float up=ss(.60,.72,n1+.25*ss(.4,1.,f)-.10*uCalf)*ss(.75,1.,f+.5*ss(.2,.0,x)); w=max(w,up*(1.-un)*.85); w*=ss(-.02,.10,f+.10*(n1-.5)); c=mix(dk*(.75+.6*n1),wh*(.80+.3*n1),w); float sc=max(scr(vec2(f*7.+x*2.,x*6.-f*5.+.8*nq(P*30.)),.035),scr(vec2(f*11.-x*3.+3.,x*9.+f*7.+.8*nq(P*37.)),.030))*ss(.45,.72,nq(P*26.+3.))*(1.-uCalf*.8); c=mix(c,mix(wh*.8,dk*3.,w),sc*.40); float bn=ss(.74,.80,nq(P*95.))*ss(.45,.1,x)*(1.-uCalf);c=mix(c,vec3(.52,.50,.45),bn*.6); c*=.86+.26*n2;ro=.46; }
      else if(kd<3.5){ float f=uv_.x,un=ss(-.15,.15,jj.y*-1.),x=jj.x; float nn=fbq(vec3(P.x*13.*(1.+.15*kn),P.z*17.,uIdn*.37)); float w=un*ss(.38,.50,nn+.26*ss(.10,.42,f)-.40*ss(.62,1.,x)-.32*ss(.88,1.,f)-.30*ss(.16,.0,x)-.30*ss(.14,.0,f)); c=mix(dk*(.75+.6*n1),wh*(.86+.2*n1),w); float sc=max(scr(vec2(P.x*31.+3.*nq(P*20.),P.z*70.+P.x*38.),.035),scr(vec2(P.x*24.+7.,P.z*90.-P.x*50.+2.*nq(P*30.)),.03))*ss(.45,.75,nq(P*19.+3.))*(1.-uCalf*.8);c=mix(c,mix(wh*.85,dk*2.,w),sc*.6); float rg=nq(vec3(P.xz*60.,2.));c=mix(c,mix(wh*.7,dk*3.,w),ss(.03,.0,abs(rg-.74))*.35*(1.-uCalf)); c*=.88+.24*n2;ro=.44; }
      else { c=dk*(.8+.7*n1);float sc=scr(vec2(P.z*70.,P.y*120.),.06);c=mix(c,wh*.7,max(sc*.4*(1.-uCalf),ss(.62,.76,n1+.35*ss(.7,1.,jj.y))*.45));c*=.88+.24*n2;ro=.45; }`,
    normal:/*glsl*/`{ vec3 e1=dFdx(-vViewPosition),e2=dFdy(-vViewPosition);vec2 d1=dFdx(vQ),d2=dFdy(vQ);if(gN.z<.9999&&abs(d1.y)+abs(d2.y)<.3){vec3 q1=cross(e2,normal),q0=cross(normal,e1);vec3 T=q1*d1.x+q0*d2.x,B=q1*d1.y+q0*d2.y;T/=max(length(T),1e-9);B/=max(length(B),1e-9);normal=normalize(T*gN.x+B*gN.y+normal*gN.z);} }`});
  W.sk=()=>SK.whale(sp,S,FL,HIP,lipT);
  if(sp.edge){const [glsl,X0,X1]=sp.edge,m=W.body.material,f0=m.onBeforeCompile;m.onBeforeCompile=q=>{f0(q);q.uniforms.uDark=uDark;q.fragmentShader=q.fragmentShader.replace('void main() {','uniform float uDark;'+glsl+'void main() {').replace('#include <opaque_fragment>',`#include <opaque_fragment>\n{vec3 e=(vec4(-vViewPosition,0.)*viewMatrix).xyz;float f=smoothstep(${X0.toFixed(2)},${X1.toFixed(2)},abs(cameraPosition.x+e.x));gl_FragColor=mix(gl_FragColor,vec4(sea(normalize(e).y)*mix(1.,.14,uDark),0.),f);}`);};m.customProgramCacheKey=()=>'crwhaleE';} const dd=W.dispose;W.dispose=()=>{M.forEach(x=>x.dispose());dd();}; W.shape=S;return W; }
// ── 皮の焼き付け ── x=頭から尾、y=背から左まわりに一周。[色,粗さ] と [法線の傾き2つ,陰,-]
const whaleMat=(U={})=>{ const ly=[0,.05,.10,.145,.175,.200,.215].map(s=>lipT(s).toFixed(4)); return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,depthTest:false,uniforms:U,vertexShader:'out vec3 P;out vec2 st;void main(){P=position;st=uv;gl_Position=vec4(uv*2.-1.,0.,1.);}',fragmentShader:/*glsl*/`precision highp float;in vec3 P;in vec2 st;out vec4 oC;uniform int uOut;uniform float uCalf,uI,uW;${NZ}
    float fb(vec3 p){return nq(p)*.48+nq(p*2.03+7.)*.27+nq(p*4.1+3.)*.16+nq(p*8.3)*.09;}
    float lip(float s){float a[7]=float[7](${ly.join(',')});float b[7]=float[7](0.,.05,.10,.145,.175,.200,.215);for(int i=0;i<6;i++)if(s<b[i+1])return mix(a[i],a[i+1],(s-b[i])/(b[i+1]-b[i]));return a[6];}
    float H;
    // 傷の線：向きのそろった束と、ばらばらの1本
    vec2 rake(vec2 q){float a=0.,h=0.;for(int i=0;i<90;i++){float f=float(i)+uI*1.7;vec2 o=vec2(hq(vec3(f,1.,2.)),hq(vec3(f,3.,4.)));float an=(hq(vec3(f,5.,6.))-.5)*2.4,l=mix(.010,.060,pow(hq(vec3(f,7.,8.)),2.)),w=mix(.0005,.0013,hq(vec3(f,9.,1.)));vec2 d=q-vec2(o.x,(o.y-.5)*.62);vec2 e=vec2(d.x*cos(an)+d.y*sin(an),d.y*cos(an)-d.x*sin(an));e.y+=e.x*e.x*3.*(o.x-.5);bool m=hq(vec3(f,2.,9.))>.76;if(m){float sp=mix(.0024,.0042,hq(vec3(f,8.,2.))),n=floor(e.y/sp),out_=step(2.5,abs(n+.5));e.y=e.y-(n+.5)*sp+out_*.01+.0003*sin(n*9.+f);l*=mix(.45,1.,hq(vec3(f,n,3.)));e.x+=(hq(vec3(n,f,6.))-.5)*l*.7;w*=.7;}float k=ss(w,w*.35,abs(e.y))*ss(l,l*.6,abs(e.x))*mix(.14,.62,pow(hq(vec3(f,4.,4.)),1.6))*ss(.22,.60,nq(vec3(q*130.,f)));a=max(a,k);}return vec2(a,a);}
    // 丸い跡：フジツボの落ちた輪
    vec2 ring(vec3 p,float sc,float th){vec3 b=floor(p*sc);float a=0.,h=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 c=b+vec3(i,j,k);float e=hq(c+uI);if(e<th)continue;vec3 o=c+.5+.7*(vec3(hq(c+1.),hq(c+2.),hq(c+3.))-.5);float R=mix(.10,.40,pow(hq(c+4.),1.6)),d=length(p*sc-o)*(1.+.30*(nq(p*sc*3.+c)-.5)),op=mix(.18,1.,pow(hq(c+8.),1.5));float g=ss(.12,.02,abs(d-R))*ss(.22,.50,nq(p*sc*2.3+7.));a=max(a,(g+.45*ss(R,R*.7,d)*step(.45,hq(c+6.)))*op);h=max(h,ss(R+.05,R-.05,d));}return vec2(a,h);}
    void main(){ float s=st.x,v=st.y,sd=v<.5?1.:-1.,t=v<.5?v*2.:2.-v*2.; float n1=fb(P*11.+uI),n2=fb(P*37.+4.),n3=nq(P*150.),n4=nq(P*420.),l=lip(s),e=P.y-l; H=0.;
      vec3 dk=mix(vec3(.022,.026,.032),vec3(.064,.071,.080),uCalf),gy=mix(vec3(.058,.066,.074),vec3(.120,.130,.138),uCalf),wh=mix(vec3(.60,.62,.60),vec3(.46,.48,.48),uCalf);
      vec3 c=mix(dk,gy,ss(.40,.72,n1)*.75+.18*ss(.3,.0,t));c*=.80+.40*n2; float ro=.56+.16*n2;
      // 腹の白：のどから腹の中央。ふちは、まだら
      float w=ss(.0,.10,(t-.80+(uW-.5)*.4)+.42*(n1-.5)+.12*(n2-.5))*ss(.035,.10,s+.05*(n2-.5))*ss(.70,.52,s+.10*(n1-.5)); w*=ss(.36,.46,nq(P*vec3(17.,17.,10.)+uI)+.34*uW+.10); c=mix(c,wh*(.80+.30*n2),w);
      // のどの溝：あごの先から、へそまで
      float tl=s<.22?mix(.555,.60,s/.22):mix(.60,.80,ss(.22,.58,s)); float q=(t-tl)/(1.-tl)*13.+.16*sin(s*31.+t*9.)+.25*(nq(vec3(s*9.,t*5.,2.))-.5); float id=floor(q),fr=fract(q),en=.47+.12*hq(vec3(id,3.,uI)),be=.012+.030*hq(vec3(id,7.,uI)); float gz=ss(-.02,.10,q)*ss(en,en-.035,s)*ss(be,be+.02,s)*step(0.,q+.1); float d0=min(fr,1.-fr),gr=ss(.13,.02,d0)*gz; H+=gz*.0021*(sqrt(clamp(1.-pow(abs(fr-.5)*2.,2.6),0.,1.))-1.); c=mix(c,c*vec3(.34,.30,.30),gr*.85); float gl=ss(.30,.5,abs(fr-.5))*gz; c*=1.-.18*gl;
      // 皮のはげた所、細かな粒
      float pt=ss(.60,.70,fb(P*vec3(30.,30.,18.)+9.+uI)); c=mix(c,c*1.5+.012,pt*.45*(1.-w)); ro+=.10*pt; H+=.00010*pt; c*=.90+.20*n4;
      // 傷
      vec2 k=rake(vec2(s,(v-.5)*.62)); k*=mix(1.,.12,uCalf)*ss(.0,.03,s); c=mix(c,mix(vec3(.40,.42,.42),vec3(.20,.20,.20),w),k.x*.62);H-=.00012*k.y;
      float den=mix(.965,.84,max(ss(.24,.05,s)*ss(.35,.8,t),max(ss(.70,.95,s),.6*ss(.12,.05,abs(s-.60))*ss(.5,.8,t))));den=mix(den,1.1,uCalf); vec2 g=ring(P,95.,den);vec2 g2=ring(P+3.,46.,mix(den+.045,1.2,uCalf)); g=max(g,g2*.8); c=mix(c,mix(vec3(.46,.47,.45),vec3(.16,.16,.15),w),g.x*.62);H+=.00030*g.y; ro+=.2*g.x;
      // 口の線、目のまわりのしわ、鼻の穴
      float mz=ss(.216,.205,s); float ml=mz*exp(-pow(e/.0016,2.));c*=1.-.82*ml; float er=length(vec2(s-${EYE.s},(P.y-(${EYE.y}))*1.25)); H+=.00024*sin(er*1500.+5.*n2+3.*n1)*ss(.026,.010,er)*ss(.003,.006,er)*ss(.25,.6,nq(P*70.)); c*=1.-.30*ss(.022,.006,er);
      float bx=abs(P.x)-.0058-(s-.160)*.18,bh=ss(.0017,.0006,abs(bx))*ss(.157,.160,s)*ss(.180,.174,s)*step(t,.3); c*=1.-.94*bh;H-=.0024*bh; H+=.0014*exp(-pow((abs(bx)-.0030)/.0016,2.))*ss(.153,.160,s)*ss(.186,.176,s)*step(t,.3);
      float mn=max(step(t,.45)*ss(.02,.05,s)*ss(.86,.60,s),0.); H+=.00022*(n3-.5)+.00035*(n2-.5);
      // 生まれて間もない子に残る、胴の縦の折り目
      if(uCalf>.5){float f=sin(s*150.+2.*n1+t*3.);float a=ss(.86,1.,f)*ss(.33,.40,s)*ss(.70,.62,s)*ss(.12,.3,t);c=mix(c,c*1.45,a*.5);H-=.00025*a;}
      if(uOut==0)oC=vec4(sqrt(clamp(c,0.,1.)),clamp(ro,.1,1.)); else { float hx=dFdx(H)/max(length(dFdx(P)),1e-7),hy=dFdy(H)/max(length(dFdy(P)),1e-7);vec3 n=normalize(vec3(-hx,-hy,1.));oC=vec4(n.xy*.5+.5,1.-.42*gl-.35*bh-.3*ml,1.); } }`}); };
buildWhale.mats=()=>[whaleMat()];
function bakeWhale(r,geo,o,size){ const U={uOut:{value:0},uCalf:{value:o.calf?1:0},uI:{value:o.seed??77},uW:{value:o.white??.5}};
  const mat=whaleMat(U);
  const sc=new THREE.Scene(),ms=new THREE.Mesh(geo,mat);ms.frustumCulled=false;sc.add(ms);const cam=new THREE.Camera(),old=r.getRenderTarget(),au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;const out=[]; for(let i=0;i<2;i++){const rt=new THREE.WebGLRenderTarget(size,size/2,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,anisotropy:8,wrapT:THREE.RepeatWrapping});U.uOut.value=i;r.setRenderTarget(rt);r.clear();r.render(sc,cam);out.push(rt);} r.setRenderTarget(old);r.shadowMap.autoUpdate=au;mat.dispose();return out; }
