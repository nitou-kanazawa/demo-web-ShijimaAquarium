// 8種の形・鱗・模様・目・動きの設定。長さはメートル
// head の値は頭長=1。w:半幅 top/bot:上下の高さ lip:口の線の高さ
const EDGE=(r,g,b,k=.0)=>`vec3 edgeTint(vec3 c){return mix(c*.38,vec3(${r},${g},${b}),${k.toFixed(2)});}`;

export const SPECIES=[
/* ───────────── キングコブラ ───────────── */
{ id:'cobra', seed:11, length:3.4, headLen:.088, girth:.074, ventAt:.80,
  section:{w:.98,top:1.03,bot:.90,n:1.95,nb:2.5,ridge:.05},
  body:[[0,.62],[.05,.60],[.12,.72],[.3,.95],[.5,1],[.68,.9],[.8,.62],[.9,.38],[.97,.17],[1,.03]],
  scale:{rows:15,columns:345,ventral:.88,keel:0,tilt:.42,dome:.16,wide:.97,edge:.42,divided:true,skin:[.10,.09,.07],spatBlend:.12},
  head:{ w:[[0,.17],[.12,.185],[.3,.235],[.5,.275],[.72,.30],[.88,.285],[1.02,.262]], top:[[0,.105],[.12,.125],[.3,.175],[.42,.20],[.62,.205],[.85,.215],[1.02,.225]], bot:[[0,.075],[.15,.095],[.4,.125],[.7,.15],[.9,.17],[1.05,.20]],
    lip:[[0,-.005],[.15,-.02],[.35,-.035],[.55,-.03],[.75,-.055],[1.2,-.06]], lipEnd:.70, cap:.15,capPow:2.3,nT0:2.6,nT1:3.0,nT2:2.35,
    eye:{t:.36,ang:63,R:.063,up:.12,fwd:.16,sink:.42}, nostril:{t:.085,ang:70,r:.017},
    feats:[{line:[[.2,50],[.30,51],[.43,50]],amp:.014,r:.035},{t:.72,ang:95,amp:.02,r:.16},{line:[[.2,75],[.29,78]],amp:-.008,r:.04}],
    plates:'elapid',upLab:7,loLab:8,labH:.085,small:{front:.07,back:.085,under:1.0},groove:.9 },
  eye:{pupil:'round',iris:[.42,.30,.13],iris2:[.16,.11,.05],size:.62},tongue:{c:[.10,.07,.08],tip:[.06,.05,.06],len:.75},
  mouth:{c:[.76,.56,.53],teeth:9,max:.92,fang:{t:.095,len:.085,r:.0100,x:.60,bend:.22}},
  phys:{rough:0.0,irid:.18,spec:.62},
  glsl:EDGE(.05,.045,.03,.4)+`
  const float spatBlend=.12;
  vec3 cbBase(float sn){ return mix(vec3(.43,.38,.24),mix(vec3(.31,.27,.17),vec3(.12,.11,.085),ss(.45,.95,sn)),ss(.0,.35,sn)); }
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    vec3 col=cbBase(sn); col*=.86+.3*fb(vec2(s*60.,x*3.)); col=mix(col,col*vec3(1.18,1.12,.92),ss(.35,1.,abs(x))*.6);
    // 頭側へ尖る淡い帯。首では明るく、尾では白に近い
    float P=.072, z=(s+.030*(1.-abs(x))*1.0)/P+.12*(fb(vec2(s*7.,x*1.5))-.5); float k=abs(fract(z)-.5)*P;
    float w=mix(.0085,.0068,sn)*(1.+.25*abs(x)); float band=1.-ss(w*.75,w*1.1,k); float dk=(1.-ss(w*1.2,w*2.6,k))*(1.-band);
    float on=ss(.018,.05,sn);
    col=mix(col,col*.42,dk*.8*on); vec3 pale=mix(vec3(.80,.70,.42),vec3(.80,.77,.62),ss(.2,.8,sn)); col=mix(col,pale*(.88+.2*rnd),band*.82*on);
    return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){
    vec3 thr=vec3(.84,.66,.30), bel=mix(vec3(.62,.56,.40),vec3(.30,.28,.22),ss(.2,.9,sn)); vec3 col=mix(thr,bel,ss(.03,.14,sn));
    float bar=ss(.54,.62,fract(s/.072+.45))*ss(.95,.88,fract(s/.072+.45))*ss(.06,.09,sn)*(1.-ss(.2,.5,sn)); col=mix(col,vec3(.16,.13,.09),bar*.75);
    col*=.9+.2*fb(vec2(c*2.,q*4.)); return col; }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    vec3 col=mix(vec3(.45,.385,.235),vec3(.40,.34,.20),ss(-.2,-.9,p.z)); col*=.88+.24*fb3(p*9.);
    float side=ss(.12,.02,p.y); col=mix(col,vec3(.72,.60,.34),side*ss(-.02,.05,lip)*.55);
    if(lip<0.) col=mix(vec3(.80,.66,.36),vec3(.84,.64,.27),ss(-.3,-1.1,p.z));
    if(k>1.5&&k<3.5) col=mix(col,vec3(.80,.69,.43),.55);
    return col; }`,
},
/* ───────────── ボールパイソン ───────────── */
{ id:'ball', seed:23, length:1.25, headLen:.050, girth:.092, ventAt:.925,
  section:{w:1.0,top:1.0,bot:.86,n:2.0,nb:2.5,ridge:.03},
  body:[[0,.36],[.045,.31],[.09,.40],[.2,.74],[.38,.97],[.52,1],[.7,.90],[.84,.62],[.925,.36],[.97,.22],[1,.05]],
  scale:{rows:55,columns:240,ventral:.42,keel:0,tilt:.20,dome:.22,wide:.93,edge:.30,divided:true,skin:[.08,.06,.05]},
  head:{ w:[[0,.15],[.12,.18],[.3,.24],[.5,.315],[.75,.385],[.9,.37],[1.08,.30]], top:[[0,.10],[.12,.135],[.3,.185],[.5,.215],[.75,.245],[1.0,.245]], bot:[[0,.075],[.15,.10],[.4,.13],[.7,.16],[1.0,.20]],
    lip:[[0,.0],[.15,-.015],[.35,-.03],[.6,-.015],[.8,-.045],[1.2,-.05]], lipEnd:.80, cap:.14,capPow:2.2,nT0:2.4,nT1:2.7,nT2:2.4,
    eye:{t:.305,ang:60,R:.057,up:.22,fwd:.2,sink:.46}, nostril:{t:.07,ang:58,r:.016},
    feats:[{line:[[.12,48],[.24,50],[.36,48]],amp:.010,r:.035},{t:.74,ang:78,amp:.030,r:.17},{t:.62,ang:0,amp:-.012,r:.10}],
    pits:[{t:.03,ang:70,r:.0125},{t:.075,ang:84,r:.013},{t:.12,ang:88,r:.013},{t:.165,ang:90,r:.012},{t:.22,ang:92,r:.010}],
    plates:'python',upLab:10,loLab:13,labH:.075,ocular:13,small:{front:.045,back:.047,under:1.4},groove:.9 },
  eye:{pupil:'slit',iris:[.17,.11,.07],iris2:[.05,.035,.03],size:.55},tongue:{c:[.16,.10,.12],tip:[.12,.08,.10],len:.55},
  mouth:{c:[.88,.72,.70],teeth:15,tl:.034,max:1.12},
  phys:{irid:.35,spec:.55},
  glsl:EDGE(.03,.02,.02,.5)+`
  const float spatBlend=.45;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    vec3 dark=vec3(.115,.082,.062)*(.8+.5*fb(vec2(s*50.,x*4.))); vec3 tan_=mix(vec3(.60,.43,.245),vec3(.69,.56,.37),ss(.35,1.,abs(x)));
    float P=.054,sd=sign(x+1e-4),ax=abs(x); vec2 wp=vec2(fb(vec2(s*36.,x*4.+sd*5.))-.5,fb(vec2(s*36.+20.,x*4.+sd*9.))-.5);
    float best=-1.; float spot=0.;
    float z=s/P+(sd>0.?.37:0.)+wp.x*.5; float k0=floor(z);
    for(int i=-1;i<=1;i++){ float k=k0+float(i),r1=h21(vec2(k,sd*3.+4.)),r2=h21(vec2(k,sd*7.+11.)),r3=h21(vec2(k,sd*2.+31.));
      float cx=(k+.5+(r1-.5)*.24); float topx=mix(.30,.55,r2); float u=(z-cx), v=(ax+wp.y*.22-topx)/(1.-topx);
      float hw=mix(.25,.42,r3)*(.72+.42*ss(-.1,.35,v)-.34*ss(.55,1.1,v)); float d=1.-abs(u)/hw; float cap=ss(-.02,.10,v+.05-.35*pow(abs(u)/hw,2.)); d=min(d,cap*2.-1.+min(d,.6));
      if(d>best){best=d; vec2 e1=vec2((u-(.09+.03*r1))*1.0,(v-.30)*.42),e2=vec2((u+(.09+.02*r2))*1.0,(v-.33)*.42); float r=.040+.025*r1; spot=max(1.-ss(r*.7,r*1.25,length(e1)),(1.-ss(r*.6,r*1.2,length(e2)))*step(.35,r3)); }
    }
    float m=ss(-.02,.10,best); float rim=ss(-.05,.05,best)*(1.-ss(.08,.40,best));
    vec3 col=mix(dark,tan_*(.90+.18*fb(vec2(s*90.,x*9.))),m); col=mix(col,vec3(.80,.68,.46),rim*.65*m); col=mix(col,dark*1.25,spot*m*.92);
    // 背中の淡い楕円と途切れた線
    float ds=fb(vec2(s*30.+3.,1.7)); float dw=.10*ss(.42,.62,ds)+.03*ss(.3,.4,ds); float dl=1.-ss(dw*.7,dw*1.15,ax+wp.x*.03); col=mix(col,mix(tan_,vec3(.74,.58,.35),.5),dl*ss(.02,.05,dw));
    // 暗い地の中の淡いにじみ
    float gh=ss(.52,.70,fb(vec2(s*62.+9.,x*7.)))*(1.-m); col=mix(col,vec3(.33,.23,.15),gh*.45);
    return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 col=vec3(.86,.81,.70); col=mix(col,vec3(.55,.47,.38),ss(.62,.8,fb(vec2(c*.7,q*3.)))*.4*(1.-ss(.2,.7,abs(q)))); return col; }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z,ax=abs(p.x); vec3 dark=vec3(.125,.088,.066)*(.8+.4*fb3(p*14.)); vec3 tan_=vec3(.66,.50,.30);
    // 鼻から目の上を通り首へ抜ける淡い線
    float yl=.105+.055*ss(.05,.32,t)-.11*ss(.40,1.0,t); float w=.022+.028*ss(.35,.9,t); float ln=1.-ss(w*.7,w*1.2,abs(p.y-yl)); ln*=ss(.03,.1,t);
    vec3 col=dark; col=mix(col,tan_,ln*.92);
    float low=1.-ss(-.01,.03,p.y-(yl-.085-.05*ss(.4,.9,t))); col=mix(col,vec3(.82,.72,.54),low*.95);
    if(lip<.0) col=vec3(.87,.82,.70); col=mix(col,vec3(.16,.11,.08),ss(.60,.72,fb3(p*7.+4.))*.3*step(lip,.03)*step(-.06,lip));
    return col; }`,
},
/* ───────────── グリーンパイソン ───────────── */
{ id:'gtp', seed:31, length:1.45, headLen:.056, girth:.058, ventAt:.86,
  section:{w:.88,top:1.16,bot:.92,n:1.75,nb:2.4,ridge:.10},
  body:[[0,.5],[.045,.42],[.09,.50],[.2,.82],[.4,1],[.6,.98],[.75,.82],[.86,.50],[.93,.27],[.98,.13],[1,.05]],
  scale:{rows:59,columns:330,ventral:.50,keel:0,tilt:.16,dome:.24,wide:.92,edge:.22,divided:true,skin:[.10,.22,.16]},
  head:{ w:[[0,.17],[.12,.20],[.3,.245],[.5,.31],[.75,.40],[.9,.385],[1.08,.27]], top:[[0,.125],[.12,.175],[.3,.225],[.5,.245],[.75,.29],[1.0,.27]], bot:[[0,.09],[.15,.115],[.4,.145],[.7,.175],[1.0,.20]],
    lip:[[0,.0],[.15,-.02],[.35,-.035],[.6,-.02],[.8,-.055],[1.2,-.05]], lipEnd:.80, cap:.13,capPow:2.6,nT0:2.6,nT1:2.7,nT2:2.3,
    eye:{t:.31,ang:62,R:.055,up:.1,fwd:.2,sink:.46}, nostril:{t:.06,ang:62,r:.017},
    feats:[{t:.10,ang:28,amp:.030,r:.065},{line:[[.18,46],[.28,48],[.36,47]],amp:.012,r:.035},{t:.76,ang:50,amp:.050,r:.17},{t:.6,ang:0,amp:-.030,r:.13},{t:.8,ang:0,amp:-.020,r:.12}],
    pits:[{t:.03,ang:72,r:.014},{t:.075,ang:86,r:.014},{t:.30,ang:121,r:.013},{t:.36,ang:121,r:.014},{t:.42,ang:121,r:.014},{t:.48,ang:120,r:.013}],
    plates:'small',upLab:11,loLab:13,labH:.078,ocular:13,small:{front:.040,back:.040,under:1.4},plateR:.045,groove:.8 },
  eye:{pupil:'slit',iris:[.62,.60,.42],iris2:[.34,.35,.26],size:.40},tongue:{c:[.08,.09,.12],tip:[.10,.12,.18],len:.55},
  mouth:{c:[.82,.74,.73],teeth:15,tl:.046,max:1.15},
  phys:{irid:.22,spec:.5},
  glsl:EDGE(.05,.20,.13,.5)+`
  const float spatBlend=.15;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x); vec3 g=mix(vec3(.17,.385,.075),vec3(.345,.53,.10),ss(.10,.9,ax)); g*=.86+.26*fb(vec2(s*28.,x*3.));
    g=mix(g,vec3(.10,.44,.38),ss(.60,.78,fb(vec2(s*16.+3.,x*2.2+5.)))*.42);
    // 背の稜線の白い鱗
    float run=ss(.50,.60,vn(vec2(s*24.,2.))); float w=.012+.040*vn(vec2(s*60.,8.)); float dl=(1.-ss(w*.6,w*1.3,ax))*run; g=mix(g,vec3(.80,.83,.60),dl*(.35+.6*step(.45,rnd)));
    float sp=step(.991,rnd)*(1.-ss(.55,.8,ax)); g=mix(g,vec3(.76,.80,.52),sp*.8); g*=.93+.14*step(.5,fract(rnd*7.));
    g=mix(g,vec3(.70,.78,.26),ss(.84,1.02,ax)*.75); g=mix(g,vec3(.12,.36,.30),ss(.90,.99,sn)*.5);
    return g; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ return mix(vec3(.74,.79,.30),vec3(.87,.85,.48),ss(.0,.7,abs(q)))*(.93+.1*rnd); }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    vec3 g=mix(vec3(.20,.43,.085),vec3(.35,.54,.11),ss(.18,.0,p.y)); g*=.9+.2*fb3(p*10.); g=mix(g,vec3(.12,.46,.36),ss(.58,.75,fb3(p*6.+2.))*.35);
    g=mix(g,vec3(.70,.78,.28),ss(.07,.0,lip)*.75); if(lip<0.) g=mix(vec3(.76,.80,.34),vec3(.88,.86,.52),ss(-.02,-.12,p.y));
    return g; }`,
},
/* ───────────── ニシダイヤガラガラヘビ ───────────── */
{ id:'rattler', seed:41, length:1.35, headLen:.058, girth:.066, ventAt:.915,
  section:{w:1.08,top:.96,bot:.78,n:1.9,nb:2.7,ridge:.07},
  body:[[0,.42],[.045,.36],[.09,.46],[.2,.80],[.38,1],[.58,.98],[.75,.82],[.88,.52],[.93,.38],[.97,.31],[1,.26]],
  scale:{rows:25,columns:212,ventral:.62,keel:.30,tilt:.36,dome:.10,wide:.90,edge:.30,divided:false,skin:[.17,.14,.11]},
  head:{ w:[[0,.17],[.12,.21],[.3,.265],[.5,.34],[.72,.435],[.86,.42],[1.05,.25]], top:[[0,.12],[.12,.155],[.3,.19],[.5,.195],[.75,.215],[1.05,.21]], bot:[[0,.09],[.15,.115],[.4,.14],[.7,.165],[1.05,.17]],
    lip:[[0,.0],[.15,-.01],[.35,-.03],[.6,-.005],[.76,-.045],[1.2,-.05]], lipEnd:.74, cap:.11,capPow:2.8,nT0:3.2,nT1:3.4,nT2:2.6,
    eye:{t:.30,ang:62,R:.052,up:.05,fwd:.18,sink:.52,rim:.06}, nostril:{t:.05,ang:66,r:.017},
    feats:[{line:[[.08,48],[.2,50],[.30,49],[.40,48]],amp:.024,r:.034},{t:.70,ang:86,amp:.028,r:.17}],
    pits:[{t:.165,ang:76,r:.024}],
    plates:'viper',supraocular:true,upLab:14,loLab:15,labH:.062,ocular:11,small:{front:.040,back:.048,under:1.45},plateR:.045,keel:1,groove:1 },
  eye:{pupil:'slit',iris:[.60,.47,.28],iris2:[.33,.24,.15],size:.42},tongue:{c:[.10,.06,.07],tip:[.05,.04,.05],len:.6},rattle:{n:9},
  mouth:{c:[.90,.74,.70],teeth:0,max:1.30,fang:{t:.13,len:.19,r:.0150,x:.52,fold:1.45,bend:.32}},
  phys:{irid:.0,spec:.30},
  glsl:EDGE(.12,.09,.07,.4)+`
  const float spatBlend=.10;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x); vec3 base=mix(vec3(.55,.47,.37),vec3(.64,.57,.46),ss(.3,1.,ax)); base*=.84+.34*fb(vec2(s*70.,x*6.));
    float P=.0365,z=s/P,f=(fract(z)-.5)*2.; float w=mix(.60,.50,ss(.1,.8,sn)); float d=abs(f)*.92+ax/w; d+=(fb(vec2(s*80.,x*8.))-.5)*.10;
    vec3 br=vec3(.34,.25,.175); vec3 col=base; float on=ss(.035,.07,sn);
    float ring=1.-ss(.98,1.12,d); float dk=1.-ss(.76,.86,d); float inn=1.-ss(.40,.62,d);
    vec3 m=mix(base,vec3(.84,.78,.65),ring*.85); m=mix(m,vec3(.15,.11,.085),dk*.92); m=mix(m,br*(.9+.3*rnd),inn);
    // 側面の薄い斑
    float f2=(fract(z+.5)-.5)*2.; float d2=length(vec2(f2*1.6,(ax-.72)*4.2)); m=mix(m,vec3(.33,.26,.19),(1.-ss(.55,.95,d2))*.6);
    col=mix(base,m,on*(1.-ss(.86,.90,sn)));
    col=mix(col,vec3(.12,.09,.07),step(.93,rnd)*.45); col=mix(col,vec3(.86,.80,.70),step(rnd,.05)*.35); // 粉をふいたような点
    // 尾の白黒の輪
    float tr=ss(.905,.915,sn); float rg=step(.5,fract((sn-.912)*L_T)); col=mix(col,mix(vec3(.83,.80,.74),vec3(.07,.06,.06),rg)*(.9+.15*rnd),tr);
    return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 col=vec3(.83,.77,.64)*(.94+.1*fb(vec2(c,q*5.))); return col; }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z; vec3 col=mix(vec3(.52,.44,.34),vec3(.60,.52,.41),ss(.15,.0,p.y)); col*=.84+.32*fb3(p*16.); col=mix(col,vec3(.16,.12,.09),step(.92,rnd)*.4);
    // 目から口角へ抜ける暗い帯と、それをはさむ淡い線
    float u=(t-.30),yl=.09-.30*u; float bw=.030+.05*max(u,0.); float in_=ss(-.02,.05,u); float b=(1.-ss(bw*.8,bw*1.1,abs(p.y-yl)))*in_; float l1=(1.-ss(.010,.018,abs(p.y-yl-bw-.012)))*in_,l2=(1.-ss(.012,.020,abs(p.y-yl+bw+.012)))*ss(-.10,-.02,u);
    col=mix(col,vec3(.27,.20,.15),b*.85*step(.05,abs(p.x))); col=mix(col,vec3(.84,.77,.62),max(l1,l2)*.85*step(.05,abs(p.x)));
    if(lip<0.) col=mix(col,vec3(.82,.76,.63),.45+.5*ss(-.03,-.1,p.y));
    return col; }`.replace(/L_T/g,'62.'),
},
/* ───────────── オオアナコンダ ───────────── */
{ id:'anaconda', seed:53, length:4.6, headLen:.155, girth:.245, ventAt:.87,
  section:{w:1.03,top:.99,bot:.84,n:2.0,nb:2.6,ridge:.02},
  body:[[0,.36],[.04,.33],[.09,.46],[.2,.78],[.4,1],[.6,.98],[.75,.80],[.87,.48],[.94,.26],[.98,.13],[1,.04]],
  scale:{rows:61,columns:325,ventral:.42,keel:0,tilt:.17,dome:.24,wide:.92,edge:.30,divided:true,skin:[.05,.05,.03]},
  head:{ w:[[0,.125],[.12,.155],[.3,.21],[.5,.275],[.75,.335],[.9,.33],[1.08,.31]], top:[[0,.085],[.12,.125],[.3,.18],[.5,.19],[.75,.21],[1.05,.24]], bot:[[0,.07],[.15,.095],[.4,.125],[.7,.16],[1.05,.20]],
    lip:[[0,.0],[.15,-.015],[.35,-.03],[.6,-.015],[.80,-.05],[1.2,-.05]], lipEnd:.80, cap:.15,capPow:2.1,nT0:2.3,nT1:2.6,nT2:2.3,
    eye:{t:.275,ang:44,R:.042,up:.35,fwd:.22,sink:.36}, nostril:{t:.075,ang:28,r:.013},
    feats:[{line:[[.14,34],[.24,35],[.36,36]],amp:.012,r:.034},{t:.74,ang:80,amp:.026,r:.17}],
    plates:'boa',upLab:16,loLab:18,labH:.060,ocular:11,small:{front:.034,back:.034,under:1.5},plateR:.042,groove:.85 },
  eye:{pupil:'slit',iris:[.44,.33,.16],iris2:[.20,.15,.08],size:.46},tongue:{c:[.08,.06,.07],tip:[.05,.04,.05],len:.6},
  mouth:{c:[.86,.64,.62],teeth:15,tl:.034,max:1.10},
  phys:{irid:.25,spec:.7},
  glsl:EDGE(.03,.03,.02,.5)+`
  const float spatBlend=.3;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x),sd=sign(x+1e-4); vec3 base=mix(vec3(.30,.285,.115),vec3(.375,.345,.165),ss(.2,.8,ax)); base*=.82+.36*fb(vec2(s*14.,x*4.));
    float P=.150; float w1=(fb(vec2(s*16.,x*3.))-.5); vec3 blk=vec3(.055,.05,.04)*(.8+.5*rnd);
    // 背の対になった黒い楕円（ときどきずれて並ぶ）
    float z=s/P+sd*.25*ss(.30,.62,vn(vec2(s*1.6,3.))); float k=floor(z); float f=z-k-.5+(h11(k+sd*7.)-.5)*.12; float r=length(vec2(f/.40,(ax-.235)/.185))+w1*.30;
    vec3 col=mix(base,blk,1.-ss(.90,1.0,r));
    // 側面の黄色い目玉模様
    float z2=s/(P*.78)+.3+sd*.21; float k2=floor(z2); float f2=z2-k2-.5+(h11(k2+sd*3.+50.)-.5)*.2; float r2=length(vec2(f2/.30,(ax-.72)/.105))+w1*.25; float on=step(.12,h11(k2*1.7+sd*5.));
    col=mix(col,blk,(1.-ss(.95,1.05,r2))*on); col=mix(col,vec3(.66,.52,.17)*(.85+.3*rnd),(1.-ss(.46,.60,r2))*on);
    float sp=ss(.68,.74,vn(vec2(s*70.,x*9.+30.)))*ss(.78,.9,ax); col=mix(col,blk,sp*.8);
    col=mix(col,vec3(.62,.54,.27),ss(.86,1.02,ax)*.7*(1.-sp)); return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 col=vec3(.77,.67,.38); float b=step(.62,vn(vec2(c*.45,q*4.+3.))); return mix(col,vec3(.07,.06,.05),b*.85); }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z,ax=abs(p.x); vec3 col=vec3(.265,.25,.115)*(.84+.32*fb3(p*12.)); 
    float yl=.125-.20*(t-.28); float in_=ss(.27,.34,t); float bw=.045+.03*ss(.3,.9,t); float d=p.y-yl;
    // 目の後ろの橙の帯と、その下の黒い線
    float st=(1.-ss(bw*.8,bw*1.05,abs(d)))*in_*step(.06,ax); col=mix(col,vec3(.66,.44,.13)*(.85+.3*rnd),st*.9);
    float bl=(1.-ss(.016,.024,abs(d+bw+.022)))*in_*step(.06,ax); col=mix(col,vec3(.05,.045,.035),bl*.95);
    float bl2=(1.-ss(.012,.020,abs(d-bw-.014)))*in_*step(.05,ax); col=mix(col,vec3(.06,.05,.04),bl2*.8);
    float dm=(1.-ss(.05,.075,ax+(fb3(p*8.)-.5)*.05))*ss(.35,.6,t)*step(0.,p.y); col=mix(col,vec3(.13,.12,.065),dm*.7);
    if(lip<.0) col=mix(vec3(.42,.38,.20),vec3(.70,.62,.36),ss(-.04,-.13,p.y)); return col; }`,
},
/* ───────────── コーンスネーク ───────────── */
{ id:'corn', seed:61, length:1.25, headLen:.038, girth:.034, ventAt:.85,
  section:{w:.97,top:1.0,bot:.88,n:2.05,nb:3.2,ridge:.0},
  body:[[0,.62],[.04,.56],[.1,.66],[.25,.90],[.45,1],[.65,.95],[.78,.78],[.85,.60],[.93,.33],[.98,.15],[1,.03]],
  scale:{rows:27,columns:295,ventral:.72,keel:.07,tilt:.30,dome:.12,wide:.95,edge:.26,divided:true,skin:[.30,.18,.12]},
  head:{ w:[[0,.13],[.12,.165],[.3,.21],[.5,.255],[.74,.295],[.9,.28],[1.08,.245]], top:[[0,.095],[.12,.12],[.3,.17],[.42,.19],[.65,.195],[1.05,.215]], bot:[[0,.07],[.15,.09],[.4,.115],[.7,.14],[1.05,.19]],
    lip:[[0,.0],[.15,-.015],[.35,-.03],[.55,-.02],[.74,-.05],[1.2,-.05]], lipEnd:.72, cap:.14,capPow:2.1,nT0:2.4,nT1:2.8,nT2:2.4,
    eye:{t:.355,ang:63,R:.080,up:.08,fwd:.14,sink:.44,rim:.06}, nostril:{t:.085,ang:68,r:.017},
    feats:[{line:[[.26,48],[.36,49],[.44,48]],amp:.010,r:.035},{t:.72,ang:88,amp:.018,r:.15}],
    plates:'colubrid',upLab:8,loLab:10,labH:.082,small:{front:.075,back:.068,under:1.1},groove:.75 },
  eye:{pupil:'round',iris:[.66,.31,.10],iris2:[.40,.16,.06],size:.58},tongue:{c:[.55,.08,.07],tip:[.08,.05,.05],len:.7},
  mouth:{c:[.92,.76,.74],teeth:15,tl:.020,max:1.05},
  phys:{irid:.12,spec:.52},
  glsl:EDGE(.25,.10,.05,.5)+`
  const float spatBlend=.18;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x),sd=sign(x+1e-4); vec3 base=mix(vec3(.80,.44,.18),vec3(.78,.55,.33),ss(.35,1.,ax)); base*=.88+.24*fb(vec2(s*80.,x*5.));
    float w0=(fb(vec2(s*110.,x*5.))-.5)*.16; vec3 red=vec3(.60,.165,.07)*(.88+.22*rnd),blk=vec3(.10,.05,.035);
    float P=.0305,z=s/P,k=floor(z),f=z-k-.5+(h11(k)-.5)*.10; float hl=.335*(1.+.10*cos(ax*9.)); float r=max(abs(f)/hl,ax/.46); r=mix(r,length(vec2(f/hl,ax/.48)),.45)+w0;
    float out_=1.-ss(1.08,1.16,r),in_=1.-ss(.84,.92,r); vec3 col=mix(base,blk,out_*.93); col=mix(col,red,in_);
    float z2=z+.5,k2=floor(z2),f2=z2-k2-.5; float r2=length(vec2(f2/.26,(ax-.74)/.155))+w0; col=mix(col,blk,(1.-ss(1.0,1.15,r2))*.8); col=mix(col,red*1.08,1.-ss(.62,.78,r2));
    return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 w=vec3(.90,.84,.74); float ch=step(.5,vn(vec2(floor(c/1.6)*3.1,floor(q*2.6+1.3)*5.7))); return mix(w,vec3(.12,.11,.12),ch*.9*ss(.04,.09,sn)); }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z,ax=abs(p.x); vec3 base=vec3(.78,.43,.18)*(.88+.22*fb3(p*10.)),red=vec3(.58,.17,.075),blk=vec3(.12,.06,.04); vec3 col=base;
    // 頭頂の槍形
    float c0=.115-.14*pow(abs(t-.72),1.); float d1=abs(ax-mix(.0,.16,ss(.46,1.0,t)))-mix(.055,.05,t); float up=ss(.03,.08,p.y); float sp=(1.-ss(-.008,.006,d1))*ss(.40,.46,t); float so=(1.-ss(.012,.022,d1))*ss(.385,.42,t); col=mix(col,blk,so*up*.9); col=mix(col,red,sp*up);
    // 目を通る帯（前頭部を横切り、口角へ）
    float yl=.085-.36*(t-.36); float b=abs(p.y-yl)-.034; float a_=step(.10,ax)*ss(.30,.36,t); col=mix(col,blk,(1.-ss(.008,.016,b))*a_*.9); col=mix(col,red,(1.-ss(-.008,.0,b))*a_);
    float fr=abs(t-(.29-.10*ax))-.030; float f_=step(.05,p.y); col=mix(col,blk,(1.-ss(.008,.016,fr))*f_*.8); col=mix(col,red,(1.-ss(-.008,.0,fr))*f_);
    if(lip<.055&&t<.8&&p.y<yl-.045) col=mix(col,vec3(.90,.82,.70),.8); 
    if(lip<0.) col=mix(vec3(.90,.83,.72),vec3(.93,.88,.80),ss(-.05,-.12,p.y));
    if(k>1.5&&k<3.5) { float e=ss(.015,.0,abs(fract(t*9.)-.5)*.11); col=mix(col,blk,e*.55); }
    return col; }`,
},
/* ───────────── ガボンアダー ───────────── */
{ id:'gaboon', seed:71, length:1.35, headLen:.110, girth:.124, ventAt:.915,
  section:{w:1.20,top:.80,bot:.62,n:2.0,nb:2.9,ridge:.05},
  body:[[0,.5],[.07,.40],[.11,.46],[.2,.74],[.36,1],[.55,1],[.72,.84],[.85,.52],[.915,.30],[.96,.18],[1,.05]],
  scale:{rows:37,columns:158,ventral:.62,keel:.34,tilt:.32,dome:.08,wide:.90,edge:.26,divided:true,skin:[.14,.10,.09]},
  head:{ w:[[0,.13],[.12,.17],[.25,.225],[.45,.35],[.70,.50],[.84,.515],[.96,.42],[1.1,.27]], top:[[0,.105],[.12,.14],[.25,.165],[.45,.17],[.75,.185],[1.1,.175]], bot:[[0,.08],[.15,.10],[.4,.12],[.7,.14],[1.1,.15]],
    lip:[[0,.0],[.15,-.01],[.35,-.025],[.6,-.02],[.78,-.05],[1.2,-.05]], lipEnd:.76, cap:.10,capPow:2.4,nT0:2.6,nT1:2.7,nT2:2.7,
    eye:{t:.215,ang:54,R:.030,up:.18,fwd:.18,sink:.40}, nostril:{t:.055,ang:44,r:.015},
    feats:[{line:[[.10,40],[.2,41],[.28,43]],amp:.012,r:.028},{t:.74,ang:74,amp:.022,r:.20},{t:.03,ang:20,amp:.036,r:.022},{t:.5,ang:0,amp:-.012,r:.14}],
    plates:'viper',upLab:15,loLab:17,labH:.045,ocular:14,small:{front:.030,back:.034,under:1.5},plateR:.035,keel:1.2,groove:1 },
  eye:{pupil:'slit',iris:[.58,.52,.42],iris2:[.34,.29,.23],size:.40},tongue:{c:[.08,.06,.07],tip:[.55,.16,.12],len:.45},
  mouth:{c:[.92,.78,.74],teeth:0,max:1.18,fang:{t:.12,len:.27,r:.0145,x:.50,fold:1.48,bend:.34}},
  phys:{irid:.0,spec:.22},
  glsl:EDGE(.10,.06,.05,.4)+`
  const float spatBlend=.10;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x); float P=.079,z=s/P,f=abs(fract(z)-.5)*2.; // f:0=淡い四角の中心 1=砂時計の中心
    float n=(fb(vec2(s*60.,x*9.))-.5); vec3 buff=vec3(.74,.62,.46),brn=vec3(.265,.165,.115),pur=vec3(.44,.325,.30),tan_=vec3(.56,.42,.29);
    vec3 col=mix(pur,tan_,ss(.35,.6,ax+n*.2)); col*=.88+.3*fb(vec2(s*90.+4.,x*10.));
    // 側面：頂点を上に向けた暗い三角
    float g=abs(fract(z)-.5)*2.; float tri=(ax-.40)/.56; float tw=.86*clamp(tri,0.,1.); float T=1.-ss(-.03,.03,g-tw+n*.12); T*=ss(.38,.44,ax)*(1.-ss(.94,1.0,ax)); col=mix(col,vec3(.31,.20,.155),T*.88); float Tl=(1.-ss(.03,.09,abs(g-tw+.0)))*ss(.40,.46,ax)*(1.-ss(.92,1.,ax)); col=mix(col,vec3(.77,.65,.50),Tl*.7);
    float ti=1.-ss(-.05,.05,g-tw+.36); col=mix(col,vec3(.50,.35,.27),ti*T*.8);
    // 背：淡い長方形と、それをつなぐ濃い砂時計
    float hw=.115+.16*pow(f,1.6); float dk=1.-ss(hw+.10,hw+.125,ax+n*.04); col=mix(col,brn*(.85+.3*rnd),dk*.92);
    float rl=.50; float rw=.150; float rect=max((f-rl)/.10+0.,(ax-rw)/.03); float re=1.-ss(-.2,.5,rect+n*.8); col=mix(col,buff*(.90+.16*rnd),re);
    float inn=1.-ss(-.2,.5,max((f-.18)/.08,(ax-.055)/.02)); col=mix(col,vec3(.60,.46,.34),inn*.5);
    // 砂時計の脇の淡い縁
    float ed=(1.-ss(.012,.026,abs(ax+n*.04-hw-.125)))*ss(.3,.6,f); col=mix(col,vec3(.80,.68,.50),ed*.75);
    return col; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 col=vec3(.78,.67,.51); return mix(col,vec3(.36,.27,.21),ss(.60,.72,fb(vec2(c*.9,q*4.)))*.55); }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z,ax=abs(p.x),n=fb3(p*11.)-.5; vec3 col=vec3(.80,.685,.52)*(.86+.24*fb3(p*18.)); // 枯れ葉色の頭
    float ml=1.-ss(.008,.016,ax+n*.008); col=mix(col,vec3(.42,.28,.20),ml*ss(.08,.2,t)*step(0.,p.y)*.8);
    // 目の下から口角へ広がる暗い三角
    vec2 a=vec2(t-.215,.085-p.y); float w=a.x*.0; float tr=ss(.0,.02,a.y+.01)*(1.-ss(-.012,.012,abs(a.x-.18*a.y/.11*.9-.02)-(.012+.95*a.y*.85))); tr*=step(.08,ax)*ss(.95,.8,t); col=mix(col,vec3(.26,.155,.115)*(.9+.3*rnd),tr*.92);
    float sidet=ss(.62,.75,t)*(1.-ss(.0,.06,p.y-.06)); col=mix(col,vec3(.36,.24,.18),sidet*.6);
    float oc=1.-ss(.02,.05,length(vec2(ax-.17,(t-.90)*.7))-.02); col=mix(col,vec3(.40,.26,.18),oc*.7*step(0.,p.y));
    if(lip<0.) col=mix(col,vec3(.80,.70,.54),.35+.6*ss(-.03,-.09,p.y)); return col; }`,
},
/* ───────────── アオダイショウ ───────────── */
{ id:'aodaisho', seed:83, length:1.65, headLen:.046, girth:.044, ventAt:.80,
  section:{w:.98,top:1.0,bot:.86,n:2.1,nb:3.4,ridge:.0},
  body:[[0,.60],[.035,.55],[.09,.64],[.24,.88],[.45,1],[.62,.95],[.75,.76],[.80,.62],[.9,.36],[.97,.16],[1,.03]],
  scale:{rows:23,columns:335,ventral:.80,keel:.06,tilt:.30,dome:.12,wide:.94,edge:.34,divided:true,skin:[.22,.30,.30]},
  head:{ w:[[0,.16],[.12,.185],[.3,.22],[.5,.265],[.74,.30],[.9,.285],[1.08,.25]], top:[[0,.105],[.12,.13],[.3,.175],[.42,.19],[.65,.195],[1.05,.215]], bot:[[0,.075],[.15,.095],[.4,.12],[.7,.145],[1.05,.19]],
    lip:[[0,.0],[.15,-.015],[.35,-.03],[.55,-.02],[.74,-.05],[1.2,-.05]], lipEnd:.72, cap:.12,capPow:2.6,nT0:2.9,nT1:3.0,nT2:2.45,
    eye:{t:.365,ang:63,R:.070,up:.08,fwd:.14,sink:.44,rim:.06}, nostril:{t:.08,ang:68,r:.017},
    feats:[{line:[[.12,49],[.25,50],[.37,50],[.46,49]],amp:.013,r:.034},{t:.72,ang:88,amp:.018,r:.15}],
    plates:'colubrid',upLab:8,loLab:10,labH:.082,small:{front:.075,back:.070,under:1.1},groove:.85 },
  eye:{pupil:'round',iris:[.50,.42,.18],iris2:[.24,.20,.09],size:.52},tongue:{c:[.14,.08,.10],tip:[.08,.06,.08],len:.7},
  mouth:{c:[.90,.72,.70],teeth:15,tl:.020,max:1.05},
  phys:{irid:.15,spec:.5},
  glsl:EDGE(.10,.13,.11,.5)+`
  const float spatBlend=.15;
  vec3 bodyPat(float s,float sn,float x,float c,float rnd){
    float ax=abs(x); vec3 ol=mix(vec3(.365,.37,.215),vec3(.42,.435,.30),ss(.4,1.,ax)); ol=mix(ol,vec3(.31,.385,.33),ss(.45,.75,fb(vec2(s*9.,x*2.)))*.45); ol*=.86+.26*fb(vec2(s*70.,x*7.));
    // うっすら見える4本の縦じま
    float l1=1.-ss(.075,.125,abs(ax-.235)),l2=1.-ss(.06,.105,abs(ax-.63)); float on=ss(.04,.16,sn); ol=mix(ol,ol*vec3(.46,.45,.42),(l1*.62+l2*.6)*on);
    float mot=step(.90,rnd); ol*=1.-mot*.22; ol=mix(ol,vec3(.60,.62,.46),step(rnd,.07)*.35);
    ol=mix(ol,vec3(.58,.60,.45),ss(.90,1.02,ax)*.55); return ol; }
  vec3 ventPat(float s,float sn,float q,float c,float rnd,float kind){ vec3 col=mix(vec3(.74,.73,.55),vec3(.46,.52,.46),ss(.1,.7,sn)); col*=.92+.14*fb(vec2(c*.8,q*6.)); return mix(col,col*.6,ss(.62,.72,vn(vec2(c*.6,q*5.)))*.5); }
  vec3 headPat(vec3 p,vec3 q,float k,float rnd,float lip,float eye){
    float t=-p.z,ax=abs(p.x); vec3 col=mix(vec3(.41,.39,.215),vec3(.47,.455,.29),ss(.12,.02,p.y))*(.87+.24*fb3(p*10.));
    float yl=.075-.30*(t-.38); float b=abs(p.y-yl)-.016; col=mix(col,vec3(.13,.12,.08),(1.-ss(-.004,.010,b))*step(.1,ax)*ss(.40,.46,t)*.75);
    if(lip<.075&&lip>0.) col=mix(col,vec3(.66,.64,.45),.6); if(lip<0.) col=mix(vec3(.70,.69,.50),vec3(.80,.78,.62),ss(-.05,-.12,p.y));
    return col; }`,
}];
export const byId=id=>SPECIES.find(s=>s.id===id);
