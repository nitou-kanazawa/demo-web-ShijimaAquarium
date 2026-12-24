# 図の描き直し

`npm run dev` を動かしたまま、別の窓で上から順に使います。Chrome と ffmpeg が要ります。

館内の動画（`stroll-film`・`tunnel-film`・`whale-film`・`op`）と `more-shots.mjs hall` は、配布版で撮れます。`npm start` を動かし、`BASE=http://localhost:5180/` を付けます。

| 命令 | 出来るもの |
| --- | --- |
| `node docs/figures/shots.mjs` | 無地の台で撮った途中の姿と、動きの記録（`tmp/`） |
| `node docs/figures/tank.mjs` | 水槽の効果の途中の絵と、高さの地図（`tmp/`） |
| `node docs/figures/tech.mjs` | 作り方の図すべて（`docs/img/`） |
| `bash docs/figures/gif.sh` | 蛇の跡と、トカゲの走りの GIF |
| `node docs/figures/overview.mjs` | しくみの図 |
| `node docs/figures/code.mjs` | コードの設計の図 4 枚（開発サーバーは要らない） |
| `node docs/figures/grid.mjs 出力.jpg 画像8枚` | 八種を並べた絵 |
| `node docs/figures/life.mjs 出力.jpg 画像=名前 ...` | 生きものを並べた絵。画像は `node tools/life.mjs` で撮る |
| `node docs/figures/two.mjs 出力.jpg 画像=名前 ...` | 2 列に並べた絵（川の全景と区間） |
| `node docs/figures/fish.mjs` | 魚を無地の台で撮った姿（`shots/`） |
| `node docs/figures/halls.mjs reef` | コーナーの場所と生きものを並べた絵 |
| `node docs/figures/more-shots.mjs` | 群れ、水、ペンギン、カワウソ、翼、館内の途中の絵と記録（`tmp/`） |
| `node docs/figures/shakai-film.mjs` | サンゴ礁の関わりの動画・GIF・写真 |
| `node docs/figures/more.mjs` | 上の絵から、群れ・水・翼・館内などの図 |
| `bash docs/figures/new-film.sh` | 干潟から夜の森までの動画と GIF |
| `node docs/figures/stroll-film.mjs` | 館内を歩く動画と GIF |
| `node docs/figures/tunnel-film.mjs walk` | 海のトンネルの場面。`noko`・`manta`・`kame` も録ってから、`join` で動画と GIF にする |
| `node docs/figures/tunnel-shots.mjs` | 海のトンネルの途中の絵（`docs/figures/tmp/`）と、館内図の写真 |
| `node docs/figures/whale-film.mjs kesu` | 閉館後とクジラの場面。`mado`・`yoru`・`haha`・`ko`・`uta`・`tobu`・`ue` も録ってから、`join` で動画と GIF にする |
| `node docs/figures/whale-shots.mjs` | クジラの体が出来るまでの四枚 |
| `node docs/figures/tako-shots.mjs` | タコの皮膚ができるまでと、狩りの流れの絵。館内図の絵も |
| `node docs/figures/tako-film.mjs` | タコの動画と GIF |
| `node docs/figures/deep-film.mjs mae` | 窓の奥行きの前後。`ato` も録ってから、`join` で動画と GIF にする |
| `node docs/figures/deep-shots.mjs` | 窓を立体に組み立てる途中の四枚 |
| `node docs/figures/tiles.mjs` | 十九のコーナーを並べた絵 |
| `bash docs/figures/polar-film.sh` | 南極の海の動画と GIF |
| `bash docs/figures/two-film.sh` | 川辺と、小さな海の部屋の動画と GIF |
| `node docs/figures/steps.mjs` | コーナーを組み立てる四段階の絵 |
| `bash docs/figures/halls-film.sh` | コーナーの動画と GIF |
| `node docs/figures/observe-film.mjs cobra` | 観察モードの場面。`gaboon`・`ocean`・`reef` も録ってから、`join` で動画と GIF にする |
| `node docs/figures/kitsune-stage.mjs` | キツネの作りの図（骨から毛まで） |
| `node docs/figures/kitsune-film.mjs` | キツネの動画・GIF・写真 |
| `node docs/figures/op.mjs` | 操作の GIF |

`shots.mjs head,wing` や `tech.mjs head,wing` のように、名前を渡すとその図だけを作ります。

撮影台（`stage.js`）は、アプリの `src/` をそのまま呼びます。コードを直して撮り直せば、図も今の形になります。

| 色 | 意味 |
| --- | --- |
| 朱 | いちばん見せたい線。骨、断面、地面に着いた足 |
| 黄土 | 体、地面 |
| 濃い茶 | 輪郭、足の骨、障害物 |
| 青 | 動いている途中の足、膝、口の開き |
