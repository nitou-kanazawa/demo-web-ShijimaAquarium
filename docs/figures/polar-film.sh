# 南極の海の動画と GIF を作る： bash docs/figures/polar-film.sh （npm run dev を動かしておく。ffmpeg が要る）
C='const cam=f=>{A.camera=function(){const c=this.cam,q=f(A.time);c.fov=q[6];c.near=.02;c.position.set(q[0],q[1],q[2]);c.lookAt(q[3],q[4],q[5]);c.updateProjectionMatrix();c.updateMatrixWorld();};};const sh=A.S.tank.shoal;'
f(){ node tools/film.mjs "p_$1" "?sp=polar&t=6&night=$2" 104 1280 720 "$C$3" "$4"; }
f rush 0 "A.view.mode='walk';A.view.wx=-2.4;A.cur.init=false;setTimeout(()=>0);A.S.tank.act();" 1 &
f dive 0 "let t0=A.time;A.S.tank.act();cam(t=>[-1.2-.05*(t-t0),2.28,3.5,-1.9,2.24,-.3,40]);" 1.6 &
f swim 0 "A.S.tank.act();let s=null,b=null;const w=sh.by.weddell[0];cam(t=>{if(s&&w.pos.distanceTo(s)<3.2)w.pos.set(s.x>0?-4.8:4.8,1.1,.2);b??=sh.by.gentoo.find(x=>x.m==='swim'&&x.pos.z>.4)||sh.by.gentoo[0];s??=b.pos.clone();s.lerp(b.pos,.16);return[s.x+.3,Math.min(s.y+.05,2.0),s.z+2.0,s.x,s.y,s.z,38];});" 7 &
wait
f leap 0 "const b=sh.by.adelie[1];b.m='swim';b.st=0;b.pos.set(-3.2,1.2,.9);b.pitch=0;b.yaw=1.2;b.wet=-1;b.up=0;b.tg.set(-2,1.2,1);let y=1.5,x=-2.6;cam(t=>{y+=(Math.max(1.55,b.pos.y+.05)-y)*.10;x+=(b.pos.x-x)*.08;return[x+.5,y+.25,3.4,x,y,b.pos.z*.3-.4,36];});" .2 &
f seal 0 "let t0=A.time;const b=sh.by.weddell[1];b.hq=-.42;b.hx=.9;b.tm=9;b.set=1;b.yaw=-1.38;cam(t=>[2.2+.07*(t-t0),2.62,1.1,3.55,2.52,-1.3,32]);" 1.5 &
f night 1 "let t0=A.time;cam(t=>[-3.3+.09*(t-t0),2.75,2.6,-2.6+.05*(t-t0),2.98,-1.2,40]);" 3 &
wait
O="rush dive swim leap seal night"; I=(); F=""; Z=""; n=0
for s in $O; do I+=(-framerate 20 -i tmp/film/p_$s/%04d.jpg); F="$F[$n:v]setpts=PTS-STARTPTS,fade=in:0:8,fade=out:96:8,format=yuv420p[v$n];"; Z="$Z[v$n]"; n=$((n+1)); done
ffmpeg -v error -y "${I[@]}" -filter_complex "$F${Z}concat=n=$n:v=1[o]" -map "[o]" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart docs/polar.mp4
G=""; Z=""; J=(); n=0; for s in dive swim leap night; do J+=(-framerate 20 -i tmp/film/p_$s/%04d.jpg); G="$G[$n:v]trim=start_frame=16:end_frame=66,setpts=PTS-STARTPTS,fps=10,scale=600:-1:flags=lanczos[g$n];"; Z="$Z[g$n]"; n=$((n+1)); done
ffmpeg -v error -y "${J[@]}" -filter_complex "$G${Z}concat=n=$n:v=1,split[p][q];[p]palettegen=128:stats_mode=diff[z];[q][z]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" docs/img/polar.gif
