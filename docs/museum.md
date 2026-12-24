# コーナーの足し方

![水と光だけの水槽に、岩、サンゴ、生きものを順に足していく](img/hall-steps.jpg)

コードがこう分かれている理由は、[コードの設計](code.md)にあります。

コーナーは「水と光」「地面と岩」「植物やサンゴ」「生きもの」の順に組み立てます。川と蛇をのぞく十七のコーナーは、同じ部品で出来ています。

1. `src/hall/` に、コーナーのファイルを 1 つ作る（[reefhall.js](../src/hall/reefhall.js) が見本）
2. [src/hall/index.js](../src/hall/index.js) の一覧に足す
3. [src/museum.js](../src/museum.js) の `corners` に、名前と説明を足す
4. [src/plan.js](../src/plan.js) の `WINDOWS` に窓の場所を、`TOUR` に順路での番を足す
5. [src/sound.js](../src/sound.js) の `MIX` に、流す音を足す
6. `public/assets/m/` に、館内図で使う 960×400 の jpg を置く
7. `node tools/loop.mjs コーナー` で、館内の窓に映す昼の映像を録る。後ろに `1` を付けて、夜の映像も録る。続けて `node tools/loopz.mjs コーナー` を同じように使い、奥行き付きの映像も録る（海のトンネルは本物を描くので、どちらも要らない）

画面の下に並ぶ名前、解説、キー操作は、1 のファイルの内容から自動で出来ます。

## コーナーの部品

| 部品 | ファイル |
| --- | --- |
| 水の色と濁り、光、地面、窓のある壁、床の映り込み | [base.js](../src/hall/base.js) |
| 水面の上と下が見える水槽 | [surface.js](../src/hall/surface.js) |
| 岩 | [crag.js](../src/hall/crag.js) |
| 泡、しぶき | [spray.js](../src/hall/spray.js) |
| サンゴとイソギンチャク | [coral.js](../src/hall/coral.js) |
| 群れ、回遊、休む、歩くなどのふるまい | [swim.js](../src/hall/swim.js) |
| えさまき | [feed.js](../src/hall/feed.js) |

## 生きものの部品

| 生きもの | 体の作り方 | 数値と模様 |
| --- | --- | --- |
| 魚 | [body.js](../src/river/body.js) | コーナーごとの `…fish.js` と、外洋の [pelagic.js](../src/hall/pelagic.js)、川の [species.js](../src/river/species.js) |
| くらげ | [jelly.js](../src/hall/jelly.js) | 同じファイル |
| エイ | [ray.js](../src/hall/ray.js) | 同じファイル |
| ウミガメ、シャコガイ | [turtle.js](../src/hall/turtle.js) | 同じファイル |
| カニ | [crab.js](../src/hall/crab.js) | タカアシガニは同じファイル、イソガニは [shorelife.js](../src/hall/shorelife.js) |
| タコ、ウニ、ヒトデ | [shorelife.js](../src/hall/shorelife.js) | 同じファイル |
| オウムガイ、メンダコ、ダイオウグソクムシ | [critter.js](../src/hall/critter.js) | 同じファイル |
| カエル、サンショウウオ、イモリ | [amphib.js](../src/hall/amphib.js) | 同じファイル |
| カワウソ | [otter.js](../src/hall/otter.js) | 動きは [ottermove.js](../src/hall/ottermove.js) |
| ラッコ | カワウソと同じ体 | 動きは [rakkomove.js](../src/hall/rakkomove.js) |
| ペンギン | [penguin.js](../src/hall/penguin.js) | 動きは [polarmove.js](../src/hall/polarmove.js) |
| イルカ、アザラシ、海藻の森の生きもの | [kelplife.js](../src/hall/kelplife.js) | 同じファイル |
| トビハゼ、シオマネキなど、干潟の生きもの | [higatalife.js](../src/hall/higatalife.js) | 同じファイル |
| アノマロカリス、首長竜、アンモナイトなど | [kodailife.js](../src/hall/kodailife.js) | 同じファイル |
| キツネ | [kitsune/](../src/kitsune/) | 形・毛・動き・暮らしの四つに分けた |
| モモンガ、ヤマネ、アカネズミ | [komono.js](../src/hall/komono.js) | 動きは [yorumove.js](../src/hall/yorumove.js) |
| フクロウ、コウモリ、ガ | [yorulife.js](../src/hall/yorulife.js) | 動きは [yorumove.js](../src/hall/yorumove.js) |
| ロウニンアジ、タマカイ、シロワニ、ノコギリエイ、マダラエイ | [tunnelfish.js](../src/hall/tunnelfish.js) | 動きは [tunnelmove.js](../src/hall/tunnelmove.js) |
| ザトウクジラ | [whale.js](../src/hall/whale.js) | 動きは [whalemove.js](../src/hall/whalemove.js)、歌の並びは [song.js](../src/hall/song.js) |
| ハシナガイルカ | [spinner.js](../src/hall/spinner.js) | 動きは [whalemove.js](../src/hall/whalemove.js) |
| イセエビ、アカシマシラヒゲエビ | [src/ebi/](../src/ebi/) | 形・寸法と色・動き・暮らしを分けた。体ごと向きを変えるので、`critter` に `turns` を渡す |
| マダコ | [src/octopus/](../src/octopus/) | 形・皮膚・腕・暮らしを分けた。くわしくは[タコ](octopus.md) |
| カワセミ、カルガモ、カメ、トンボ、サワガニ | [kawabelife.js](../src/hall/kawabelife.js) | 同じファイル |
| クリオネなど、小さな海の八種 | [tiny.js](../src/hall/tiny.js) | 動きは [tinymove.js](../src/hall/tinymove.js) |

カニは、足先を地面に固定したまま体を運び、離れすぎた足から一本ずつ踏みかえます。タカアシガニもイソガニも同じ仕組みで、数値だけが違います。

一つの部屋に小さな窓をいくつも並べる時は、`base.js` の `holes` に窓の位置と大きさを渡します（[tinyhall.js](../src/hall/tinyhall.js) が見本）。

## 館内図と、歩ける館内

![館内図と、十九のコーナー](img/lobby.jpg)

二つとも、[src/plan.js](../src/plan.js) の間取りから出来ます。仕組みは[館内を歩く](building.md)にあります。

| 変えたいこと | 直す場所 |
| --- | --- |
| 館の名前、入口のひとこと | `MUSEUM` の `name` と `sub` |
| コーナーの名前と説明 | `corners` の `ja`・`lead`・`text` |
| 館内図での短い名前と、灯りの色 | `corners` の `label`・`tanks` |
| 歩ける所 | 間取りの `RECTS`（四角の集まり） |
| 窓の場所と大きさ | 間取りの `WINDOWS` |
| 順路と、床の灯り | 間取りの `TOUR`・`ROUTE` |

## 日本の川の部品

| 部品 | ファイル |
| --- | --- |
| 区間の幅、水面の高さ、流れの速さ、濁り | [plan.js](../src/river/plan.js) |
| 魚の数とふるまい | [fish.js](../src/river/fish.js) の `LIFE` |
| 水面、滝、泡 | [water.js](../src/river/water.js) |
| 解説の文章 | [info.js](../src/river/info.js) |

魚は「行きたい速さから、水の流れを引いた向き」へ体を向けます。そのため、流れの中で同じ場所に留まろうとすると、自然に頭が上流を向きます。

## 縦向きの画面

縦長の画面では、水槽の全体を収めると帯のように細くなります。そこで「全景」では水槽を高さいっぱいに写し、横へなぞって見て回ります。触るまでは、ゆっくり左右へ流れます。端末で「動きを減らす」を選んでいる時は、流れません。

![左から、サンゴ礁の前と後、南極の海の前と後](img/phone-tall.jpg)

## 確かめる道具

`npm run dev` を動かしたまま使います。

| 命令 | 出来ること |
| --- | --- |
| `node tools/hall.mjs shore pool,tako 0` | コーナーの場所や生きものに寄って撮る（0 を 1 にすると夜） |
| `node tools/walk-hall.mjs shore tako` | 館内図からコーナーへ入り、実際に操作して撮る |
| `node tools/perf-hall.mjs shore tako` | コーナーの描画時間を測る |
| `node tools/boot.mjs shore ball` | 最初の表示までの時間を測る |
| `node tools/face.mjs ocean jinbei` | 一匹だけを取り出し、四方向から撮る |
| `node tools/seq.mjs polar swim "" 5 .4 6` | 動きをコマ送りで並べて撮る |
| `node tools/look.mjs yoru 出力.jpg "a.id==='momo'" 60` | 条件に合う場面まで進めて、寄って撮る |
| `node tools/stroll-flow.mjs` | 館内を歩き、全部の窓の前に立ち、水槽へ入って戻るまでを操作する |
| `node tools/loop.mjs shore` | 館内の窓に映す昼の映像を録る。`shore 1` なら夜。録る間は `src/` を書き替えない |
| `node tools/loopz.mjs shore` | 同じ窓の、奥行き付きの映像と絵を録る。`shore 1` なら夜 |
| `node tools/perf-walk.mjs` | 館内の描画時間を測る |
| `node tools/perf-all.mjs` | 全部の場面の描画時間と、起動の時間を測る |
| `node tools/phone.mjs` | スマホの条件で開き、読み込みの量と時間を測る |
| `node tools/vista.mjs` | 南極の遠景の絵を、計算で描いて書き出す |
| `node tools/where.mjs water` | 底や枝にいる生きものが、見える所にいるか数える |
| `node tools/walk.mjs` | 入口から館内図、川、蛇、スマホまでを実際に操作して撮る |
| `node tools/river.mjs 0 all` | 川の十二種に順に寄って撮る |
