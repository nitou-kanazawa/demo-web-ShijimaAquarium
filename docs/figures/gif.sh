# 撮ったコマから GIF を作る： bash docs/figures/gif.sh （ffmpeg が要る）
T=docs/figures/tmp; G="split[p][q];[p]palettegen=96:stats_mode=diff[z];[q][z]paletteuse=dither=bayer:bayer_scale=4"
ffmpeg -v error -y -framerate 12 -i $T/trail_f%03d.png -filter_complex "color=0xF6F4EF:s=800x300:r=12:d=3[b];[b][0]overlay=shortest=1,crop=800:260:0:40,$G" docs/img/trail.gif
ffmpeg -v error -y -framerate 12 -i $T/walk_a%03d.png -framerate 12 -i $T/walk_b%03d.png -filter_complex "color=0xF6F4EF:s=900x420:r=12:d=3.1[b];[b][0]overlay=0:-25:shortest=1[c];[c][1]overlay=0:180:shortest=1,scale=800:-1,$G" docs/img/walk.gif
