// 森の小さな獣：ネズミ・ヤマネ・モモンガを一つの形から作る。背骨の節と足先の位置は JS（yorumove.js）が決め、頂点はそれに沿って曲がる
// 頭と胴の長さ=1（鼻先 s=0、尾の付け根 s=1、尾の先 s=1+tl。形の上では z=-s）。毛は外へずらした層を重ねて表す
import * as THREE from 'three'; import {grid,tube,ball,critter} from './critter.js'; import {lerp,clamp,smooth} from '../snake/shape.js'; import {tab} from './penguin.js';
export const NB=10,NT=6,NS=NB+NT+1; // 胴 0..NB、尾 NB..NB+NT
export const sOf=(i,tl)=>i<=NB?i/NB:1+(i-NB)/NT*tl;
// [z, 背, 腹, 横]
const BASE=[[-1.0,.020,-.020,.020],[-.985,.052,-.052,.054],[-.95,.086,-.078,.088],[-.88,.122,-.104,.122],[-.78,.142,-.122,.142],[-.66,.138,-.122,.138],[-.54,.120,-.108,.120],[-.43,.102,-.092,.103],[-.35,.091,-.076,.091],[-.29,.091,-.068,.092],[-.23,.093,-.063,.092],[-.17,.083,-.057,.080],[-.115,.062,-.050,.060],[-.065,.043,-.039,.041],[-.03,.030,-.028,.028],[-.010,.018,-.018,.017],[-.001,.003,-.006,.004]];
const prof=(head,fat,snout)=>BASE.map(([z,a,b,c])=>{const h=smooth(-.36,-.26,z),m=smooth(-.13,-.05,z),k=lerp(fat,head,h)*lerp(1,snout,m);return[z,a*k,b*k,c*k];});
export const SMALL={
  aka:{id:'aka',len:.108,tl:1.02,belly:.1,T:prof(1.0,1.0,1.0),eye:[.057,.036,-.150,.0265],ear:[.064,.106,-.262,.112,.096],furL:.030,tail:{r:[.024,.007],fur:.004,flat:1},hind:.200,fore:.075,skin:0},
  yamane:{id:'yamane',len:.078,tl:.66,belly:.1,T:prof(1.12,1.10,.95),eye:[.066,.036,-.150,.0290],ear:[.078,.118,-.262,.070,.074],furL:.046,tail:{r:[.022,.008],fur:.060,flat:.62},hind:.125,fore:.080,skin:1},
  momo:{id:'momo',len:.170,tl:.76,belly:.1,T:prof(1.10,.94,.86),eye:[.066,.044,-.142,.0370],ear:[.078,.116,-.256,.082,.070],furL:.036,tail:{r:[.022,.008],fur:.072,flat:.42},hind:.130,fore:.090,skin:2,wing:1} };
const TAU=6.28319;
export function buildKomono(r,sp,n){ const L=[],SH=13,tl=sp.tl,FUR=sp.furL; const sec=(s,a,o)=>{ const c=Math.cos(a),q=Math.sin(a); if(s<=1){const [,t,b,w]=tab(sp.T,-s);return[Math.sign(c)*Math.pow(Math.abs(c),.94)*w+c*o,(q>0?Math.pow(q,.96)*t:-Math.pow(-q,.94)*-b)+q*o,-s-o*.55];} const u=(s-1)/tl,R=lerp(sp.tail.r[0],sp.tail.r[1],u)*(u>.985?.3:1); return[c*(R+o),q*(R+o*sp.tail.flat),-s-o*.6]; };
  const zz=u=>u<.36?lerp(.001,.34,Math.pow(u/.36,1.2)):u<.74?lerp(.34,1,(u-.36)/.38):lerp(1,1+tl,(u-.74)/.26);
  for(let q=0;q<=SH;q++){ const h=q/SH,hi=!q; L.push(grid(hi?150:96,hi?56:40,(u,v)=>{const s=zz(u),bt=smooth(.96,1.04,s),tu=clamp((s-1)/tl),f=h*(lerp(FUR*lerp(.12,1,smooth(.02,.20,s)),sp.tail.fur*Math.pow(Math.sin(Math.PI*clamp(.16+tu*.80)),.5),bt));return sec(s,v*TAU-1.5708,f);},{k:[hi?0:1,h],wrap:true,flip:true,uv:(u,v)=>[zz(u),v]})); }
  const [ex,ey,ez,er]=sp.eye,[ax,ay,az,ah,aw]=sp.ear;
  for(const e of [-1,1]){ L.push(ball(e*ex,ey,ez,er,[3,e],[.86,1,1],22));
    // 耳：うすい皿
    for(const sd of [1,-1])L.push(grid(14,22,(u,v)=>{const a=(v-.5)*Math.PI*1.12,rr=Math.pow(u,.8),x=Math.sin(a)*rr*aw*.5,y=(1-Math.cos(a)*.0)*0+ah*(.5-.5*Math.cos(Math.PI*clamp(u)))*Math.pow(Math.cos(a*.86),.55),cup=.020*(1-rr*rr)*Math.cos(a);return[e*(ax+x*.72+y*.42),ay-.014+y*.90,az+x*.72*-.55-cup*1.0+y*-.18+sd*.0016];},{k:[2,e*(sd>0?1:2)],flip:sd*e<0,j:(u,v)=>[u,v]}));
    for(let i=0;i<20;i++){const r0=i%4,c=Math.floor(i/4)/4,x=.022+.004*r0,y=-.004-.007*r0,z=-.030-.030*c,l=lerp(.11,.24,((i*37)%19)/18);L.push(tube([[e*x,y,z],[e*(x+l*.55),y+l*.10,z+l*(.14-.45*c)],[e*(x+l*.92),y+l*(.02-.16*r0/3),z+l*(.02-.85*c)]],t=>.0011*(1-t*.8),{seg:4,n:8,k:[7,e]}));} }
  L.push(ball(0,-.001,-.004,.0125,[6,0],[1.1,.8,.8],14));
  // 足：x,y=太さの円, z=付け根から足首まで。前(0,1) 後(2,3)
  for(let l=0;l<4;l++){ const F=l<2,rad=t=>F?lerp(.050,.0175,smooth(0,.8,t)):lerp(.082,.0215,smooth(0,.82,t)); for(let q=0;q<=6;q++){const h=q/6;L.push(grid(18,18,(t,v)=>{const a=v*TAU,c0=.30,cap=t<c0?Math.sqrt(Math.max(0,1-Math.pow((c0-t)/c0,2))):1,R=(rad(t)+.020*h*(1-.82*t))*cap;return[Math.cos(a)*R,Math.sin(a)*R,t*1.10-.10];},{k:[4,l],wrap:true,j:t=>[t,h]}));}
    const S=F?sp.fore:sp.hind,w=F?.020:.024; L.push(grid(14,18,(u,v)=>{const a=v*TAU,q=Math.pow(Math.sin(Math.PI*clamp(.14+u*.72)),.6);return[Math.cos(a)*w*lerp(.75,1.12,u)*q,Math.sin(a)*.012*q+.002,u*S*.62-.012];},{k:[5,l],wrap:true,j:(u,v)=>[u,0]}));
    const T=F?4:5;for(let i=0;i<T;i++){const p=(i-(T-1)/2)/(T-1)*2,x0=p*w*.85,z0=S*.54-.010*p*p,ln=S*(F?.44:.40)*(1-.20*p*p);L.push(tube([[x0,.003,z0-.006],[x0+p*.010,.0085,z0+ln*.45],[x0+p*.017,.001,z0+ln*.92]],t=>.0066*(1-.25*t),{seg:8,n:7,k:[5,l],num:1}));L.push(tube([[x0+p*.017,.002,z0+ln*.88],[x0+p*.019,.002,z0+ln*1.06],[x0+p*.020,-.007,z0+ln*1.20]],t=>.0036*(1-.85*t),{seg:6,n:4,k:[8,l]}));} }
  // 手に持つどんぐり（ヤマネとモモンガには木の芽）
  L.push(grid(22,20,(u,v)=>{const a=v*TAU,y=lerp(-.075,.062,u),R=.046*Math.pow(Math.sin(Math.PI*clamp(.03+u*.90)),.62);return[Math.cos(a)*R,y,Math.sin(a)*R];},{k:[10,0],wrap:true,j:(u,v)=>[u,v]}));
  // 飛膜：手首と足首のあいだに張る膜。uv=(前後,内外) j=(層,上下)
  if(sp.wing)for(const e of [-1,1])for(const sd of [1,-1])for(let q=0;q<=6;q++){const h=q/6;L.push(grid(26,18,(u,v)=>[e*(.1+v*.4),sd*(.002+.020*h),-lerp(.3,.9,u)],{k:[12,e],flip:sd*e<0,j:()=>[h,sd]}));}
  const N=n*NS,U={uS:{value:Array.from({length:N},()=>new THREE.Vector4())},uP:{value:Array.from({length:N},()=>new THREE.Vector4(0,1,0,0))},uF:{value:Array.from({length:n*16},()=>new THREE.Vector4())}};
  const G=v=>v.toFixed(4); const BACK=['mix(vec3(.17,.080,.030),vec3(.36,.185,.078),n1*.45+fine*.65)','mix(vec3(.135,.080,.038),vec3(.27,.175,.092),n1*.45+fine*.65)','mix(vec3(.095,.072,.050),vec3(.225,.178,.128),n1*.45+fine*.65)'][sp.skin],BEL=['vec3(.74,.71,.65)','vec3(.40,.30,.19)','vec3(.80,.77,.71)'][sp.skin],EDGE=['ss(-.16,.02,yy+.10*(n1-.5))','ss(-.62,.10,yy+.30*(n1-.5))','ss(-.22,.02,yy+.12*(n1-.5))'][sp.skin];
  const M=critter(L,n,{id:'ko'+sp.id,uniforms:U,eps:.004,phys:{clearcoat:0,sheen:.06,sheenRoughness:.6,sheenColor:new THREE.Color(.40,.34,.26)},
    // iA=(飛膜の張り,持ち物,まぶた,口) iB=(ひげ,_,_,_)
    extra:`uniform vec4 uS[${N}],uP[${N}],uF[${n*16}];
      void fr(float s,out vec3 o,out vec3 t,out vec3 u){float f=s<=1.?max(s,0.)*${NB}.:${NB}.+min((s-1.)/${G(tl)},1.)*${NT}.;int i=int(min(floor(f),${NS-2}.)),b=gl_InstanceID*${NS};f-=float(i);vec3 a1=uS[b+i].xyz,a2=uS[b+i+1].xyz,a0=i>0?uS[b+i-1].xyz:a1*2.-a2,a3=i<${NS-2}?uS[b+i+2].xyz:a2*2.-a1;vec3 m1=(a2-a0)*.5,m2=(a3-a1)*.5;if(i==${NB}){m1=(a2-a1);}if(i==${NB-1}){m2=(a2-a1);}float f2=f*f,f3=f2*f;o=a1*(2.*f3-3.*f2+1.)+m1*(f3-2.*f2+f)+a2*(3.*f2-2.*f3)+m2*(f3-f2);t=normalize(a1*(6.*f2-6.*f)+m1*(3.*f2-4.*f+1.)+a2*(6.*f-6.*f2)+m2*(3.*f2-2.*f));u=mix(uP[b+i].xyz,uP[b+i+1].xyz,f);u=normalize(u-t*dot(u,t));}`,
    move:`int B=gl_InstanceID*16;vec3 o,t,u;
      if(k.x>11.5){ float e=k.y,g=iA.x,a=uv.x,v=uv.y;fr(mix(.34,.90,a),o,t,u);vec3 x=cross(t,u);float w=mix(.080,.100,sin(a*3.1416));vec3 q=o+x*e*w-u*.030;int f=e<0.?0:4;vec3 W=uF[B+f+2].xyz,A=uF[B+f+10].xyz;vec3 q1=mix(W,A,a);q1+=(q-q1)*(.20*g+.42*(1.-g))*sin(a*3.1416);vec3 r=mix(q,mix(q-u*.055+x*e*.012,q1,smoothstep(.05,.55,g)),v);float bl=sin(a*3.1416)*sin(v*3.1416);r+=u*(.075*g+.0)*bl+u*.008*g*sin(uTime*31.+a*14.)*v*sin(a*3.1416);r-=x*e*(1.-g)*.05*bl;return r+u*j.y*(.003+.022*j.x)*(1.-.4*v); }
      if(k.x>9.5){ if(iA.y<.02)return vec3(0.,-90.,0.);fr(.02,o,t,u);vec3 q=(uF[B+2].xyz+uF[B+6].xyz)*.5;return q+(u*p.y+cross(t,u)*p.x+t*(p.z+.012))*iA.y; }
      if(k.x>3.5&&k.x<5.5||k.x>7.5&&k.x<8.5){ int b=B+int(k.y+.5)*4;vec3 H=uF[b].xyz,K=uF[b+1].xyz,F=uF[b+2].xyz,D=uF[b+3].xyz;
        if(k.x<4.5){ float q=p.z,w=smoothstep(.2,.8,q);vec3 c1=mix(H,K,min(q*2.,1.3)),c2=mix(K,F,max(q*2.-1.,-.3));o=mix(c1,c2,w);t=normalize(mix(K-H,F-K,w));vec3 X=normalize(cross(t,D)+vec3(1e-4,0.,0.)),Y=cross(t,X);return o+X*p.x+Y*p.y; }
        fr(k.y<1.5?.34:.84,o,t,u);vec3 up=normalize(vec3(uF[b].w,uF[b+1].w,uF[b+2].w)+1e-5),Z=normalize(D),X=normalize(cross(up,Z)+vec3(1e-5,0.,0.)),Y=cross(Z,X);return F+X*p.x+Y*p.y+Z*p.z; }
      if(k.x>2.5&&k.x<3.5)p.y=${G(ey)}+(p.y-${G(ey)})*(1.-.9*iA.z);
      if(k.x>6.5&&k.x<7.5){float q=abs(p.x);p.z+=.35*q*q*sin(iB.x+k.y)*2.;p.y+=.12*q*sin(iB.x*1.3);}
      float s=-p.z;if(k.x<1.5&&p.y<-.012&&s<.10)p.y-=iA.w*.02*smoothstep(.10,.02,s);fr(s,o,t,u);vec3 x=cross(t,u);p=o+x*p.x+u*p.y;if(s<0.)p+=t*s;`,
    skin:`float s=uv_.x;float n1=nq(P*vec3(9.,9.,5.)+iS*30.),fine=nq(vec3(P.xy*170.,P.z*26.)),mid=nq(vec3(P.xy*70.,P.z*14.)+9.);
      if(kd<1.5||kd>3.5&&kd<4.5||kd>11.5){ bool leg=kd>3.5&&kd<4.5,wing=kd>11.5;float h=leg?jj.y:wing?jj.x:kn; if(leg){fine=nq(vec3(P.xy*170.,P.z*20.+kn*7.));mid=nq(vec3(P.xy*70.,P.z*9.+kn*3.));} if(wing){vec2 w=uv_*vec2(.6,.42);fine=nq(vec3(w.x*150.,w.y*44.,jj.y*3.+kn));mid=nq(vec3(w.x*60.,w.y*20.,jj.y*5.+kn));n1=nq(vec3(w*9.,kn));}
        float hair=fine*.66+mid*.34;float th=h*(.60+(leg||wing?.02:.05*ss(1.,1.1,s))); if(h>.001&&hair<.17+th)discard;
        float yy=leg?.3-.9*P.z:wing?jj.y:P.y/.09; vec3 bk=${BACK},be=${BEL}*(.72+.40*fine);float up=${EDGE}; if(!leg&&!wing&&s>1.)up=${sp.skin===1?'1.':'ss(-.4,.3,P.y/.02)'}; c=mix(be,bk,up);
        ${sp.skin===1?`if(!leg&&!wing){float st=ss(.030,.016,abs(P.x)+.010*(n1-.5))*ss(.0,.03,P.y)*ss(.10,.17,s)*ss(1.3,1.0,s);c=mix(c,vec3(.030,.018,.012)*(.6+fine),st*.92);}`:''}
        ${sp.skin===2?`if(wing){c=mix(c,vec3(.115,.090,.068)*(.6+.8*fine),ss(.70,.95,uv_.y)*step(0.,jj.y)*.7);c=mix(c,vec3(.80,.77,.70),ss(.975,.99,uv_.y));}if(!leg&&!wing&&s>1.)c=mix(c,c*.62,ss(.4,1.,(s-1.)/${G(tl)}));`:''}
        c*=mix(.40,1.14,pow(h,.65)*.82+.18*mid);ro=.86;
        if(!leg&&!wing){ float eL=length(vec3(abs(P.x),P.y,P.z)-vec3(${G(ex)},${G(ey)},${G(ez)}))/${G(er)};if(eL<${sp.skin?'1.42':'1.12'}&&h>.001)discard;c=mix(c,vec3(.022,.015,.011),ss(${sp.skin?'1.9,1.25':'1.45,1.15'},eL)*${sp.skin?'.92':'.8'});c=mix(c,vec3(.34,.20,.16),ss(.050,.018,s)*${sp.skin===0?'.35':'.55'});if(${sp.tail.fur<.01?'true':'false'}&&s>1.03){if(h>.001)discard;float rg=.5+.5*sin(s*330.);c=mix(vec3(.36,.27,.23),vec3(.13,.085,.065),ss(-.004,.006,P.y))*(.72+.4*rg);ro=.6;} } }
      else if(kd<2.5){float q=jj.x;bool inn=abs(kn)<1.5;c=mix(vec3(.30,.175,.135),vec3(.20,.125,.090),q)*(.7+.6*nq(P*300.));if(!inn)c=mix(c,vec3(.16,.105,.07),.6);em=vec3(.020,.007,.004)*(1.-.5*q);ro=.7;}
      else if(kd<3.5){c=vec3(.006,.004,.003);ro=.03;}
      else if(kd<5.5){c=${sp.skin===0?'vec3(.52,.36,.30)':sp.skin===1?'vec3(.50,.33,.26)':'vec3(.42,.31,.26)'}*(.70+.5*nq(P*220.));ro=.62;}
      else if(kd<6.5){c=vec3(.38,.17,.14);ro=.35;} else if(kd<7.5){c=vec3(.10,.08,.07);ro=.5;} else if(kd<8.5){c=vec3(.42,.36,.30);ro=.4;}
      else {float q=jj.x;float cp=ss(.70,.73,q);c=mix(mix(vec3(.24,.105,.030),vec3(.40,.21,.075),.5+.5*sin(jj.y*75.+3.*nq(P*40.))),vec3(.27,.20,.125)*(.6+.8*nq(vec3(jj.y*60.,q*90.,1.))),cp);${sp.skin?'c=mix(vec3(.12,.20,.035),vec3(.26,.30,.07),q)*(.7+.5*nq(P*90.));':''}ro=mix(.28,.8,cp);}` });
  const mt=M.body.material,ob=mt.onBeforeCompile;mt.onBeforeCompile=q=>{ob(q);q.vertexShader=q.vertexShader.replace('if(dot(objectNormal,normal)<0.&&dot(objectNormal,normal)<-.2)objectNormal=-objectNormal;','');};
  const dp=M.body.customDepthMaterial,od=dp.onBeforeCompile;dp.onBeforeCompile=q=>{od(q);q.vertexShader=q.vertexShader.replace('vec3 transformed=mv(position);','vec3 transformed=(k.x>.5&&k.x<1.5||(k.x>3.5&&k.x<4.5||k.x>11.5)&&j.x*0.+(k.x>11.5?j.x:j.y)>.01)?vec3(0.,-90.,0.):mv(k.x<.5&&position.z>-1.?vec3(position.xy*.80,position.z):position);');};
  M.own=true;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(); M.put=(i,a)=>{ M.body.setMatrixAt(i,m.compose(a.pos,q,sc.setScalar(a.L)));if(!a.N)return;const l=1/a.L; for(let j=0;j<NS;j++){const p=a.N[j],u=a.Up[j];U.uS.value[i*NS+j].set((p.x-a.pos.x)*l,(p.y-a.pos.y)*l,(p.z-a.pos.z)*l,0);U.uP.value[i*NS+j].set(u.x,u.y,u.z,0);} for(let j=0;j<4;j++){const F=a.F[j],w=[F[4].x,F[4].y,F[4].z,0];for(let t=0;t<4;t++){const v=F[t],o=U.uF.value[i*16+j*4+t];if(t<3)o.set((v.x-a.pos.x)*l,(v.y-a.pos.y)*l,(v.z-a.pos.z)*l,w[t]);else o.set(v.x,v.y,v.z,0);}} M.iA.setXYZW(i,a.wing||0,a.nut||0,a.blink||0,a.jw||0);M.iB.setXYZW(i,a.wk||0,0,0,0);M.iC.setXYZW(i,a.seed,a.tone,0,0); };M.flush=()=>{}; return M; }
