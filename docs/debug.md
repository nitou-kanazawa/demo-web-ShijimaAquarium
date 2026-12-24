# 調べ方

```powershell
npm run dev
```

`http://localhost:5199/?sp=cobra&mode=display&cam=head` のように、見たい場面から始められます。

| 指定 | 値 |
| --- | --- |
| `sp` | cobra, ball, gtp, rattler, anaconda, corn, gaboon, aodaisho |
| `mode` | rest, roam, peek, display |
| `cam` | wide, body, head |
| `night` | 1 で夜 |
| `fx` | 0 で光と空気の効果なし |
| `fauna` | 0 で生きものなし |

## 点検の道具

どれも `npm run dev` を動かしたまま使います。

| したい事 | 命令 |
| --- | --- |
| 音と操作を通しで確かめる | `node tools/ui.mjs` |
| 速さを測る | `node tools/perf.mjs` |
| 開くたびに配置が変わらないかを確かめる | `node tools/same.mjs corn yoru` |
| 魚どうしの関わりを数える | `node tools/society.mjs 20` |
| 体の浮きを調べる | `node tools/float.mjs corn` |
| 急な動きを調べる | `node tools/jump.mjs corn` |
| 生きものの動きを調べる | `node tools/fauna.mjs 180 cobra,ball` |
| タコの動きを調べる（急な動き・壊れた数） | `node tools/tako.mjs 180` |
| 生きものを1匹ずつ撮る | `node tools/life.mjs 1280 720 cobra` |
| 名前から寄った時、隠れずに見えているかを測る | `node tools/sight.mjs reef` |
||||||| 9faad1b
| 生きものどうしが重なっていないかを数える | `node tools/overlap.mjs water shore` |
| 観察モードを、展示の全種で撮る | `node tools/observe.mjs reef 0 bone` |
| あくびと突く音の大きさを測る | `node tools/sfx.mjs` |

解説文は `src/info.js` にあります。

[← 入口](README.md)
