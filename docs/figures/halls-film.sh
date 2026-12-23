# コーナーの動画と GIF を作る： bash docs/figures/halls-film.sh （先に tools/film.mjs で tmp/film/m_* を撮る。ffmpeg が要る）
O="jelly ocean jinbei deep reef kame amazon shore mino tako water akame"; I=(); F=""; n=0
for s in $O; do I+=(-framerate 20 -i tmp/film/m_$s/%04d.jpg); F="$F[$n:v]trim=end_frame=104,setpts=PTS-STARTPTS,fade=in:0:8,fade=out:96:8,format=yuv420p[v$n];"; n=$((n+1)); done
C=""; for((i=0;i<n;i++)); do C="$C[v$i]"; done
ffmpeg -v error -y "${I[@]}" -filter_complex "$F${C}concat=n=$n:v=1[o]" -map "[o]" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart docs/halls.mp4
G=""; J=(); n=0; for s in jelly jinbei kame shore mino akame; do J+=(-framerate 20 -i tmp/film/m_$s/%04d.jpg); G="$G[$n:v]trim=start_frame=20:end_frame=62,setpts=PTS-STARTPTS,fps=10,scale=640:-1:flags=lanczos[g$n];"; n=$((n+1)); done
ffmpeg -v error -y "${J[@]}" -filter_complex "$G[g0][g1][g2][g3][g4][g5]concat=n=6:v=1,split[p][q];[p]palettegen=128:stats_mode=diff[z];[q][z]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" docs/img/halls.gif
