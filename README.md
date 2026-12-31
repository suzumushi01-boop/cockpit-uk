# Cockpit UK

ロンドンとコッツウォルズを、クルマ・徒歩・電車で楽しむための地図です。日本から眺めることもできます。

- **クルマ**：速度（mph）、方位、近くの洪水情報
- **徒歩**：最寄り駅と見どころの方向・距離
- **電車**：地下鉄、エリザベス線、DLR、オーバーグラウンドの運行状況と発車案内
- **飛行機**：近くの便、ヒースローの着陸の列と滑走路の向き（推定）、離陸・着陸進入・旋回・待機などの飛び方（位置からの推定）と読み上げ
- **天気**：雨、風、気温・結露・凍結、湿度・視程、気圧、雲・日射、UVの推移と5日間の予報
- **場所**：コッツウォルズの村と町10か所、ロンドンの見どころ

## 使い方

iPhoneは Safari、Androidは Chrome で開きます。「現在地」を押さなければ、眺めるだけのモードです。

## プライバシー

- 現在地と履歴を保存しません。よく使う路線、最後に見た地図の場所、駅のデータだけを端末に残します。
- 飛行機、洪水警報、天気の問い合わせには、約10km単位に丸めた位置を使います。
- 飛行機の航路は、便名だけを adsbdb に送って調べます。
- 地図と浸水想定の画像は、見ている範囲が各提供元に伝わります。

## 注意

楽しむための表示です。遅れ、抜け、誤りがあります。運転中は操作しないでください。緊急時は999と公式の情報を優先してください。洪水情報はイングランドだけです。

## 公開のしかた

GitHubの Settings → Pages で、Branch を `main`、フォルダを `/ (root)` にします。組み立て作業はいりません。

## データ

Powered by TfL Open Data（Contains OS data © Crown copyright and database rights 2016、Geomni UK Map data © and database rights）／This uses Environment Agency flood and river level data from the real-time data API (Beta)／© Environment Agency／© OpenStreetMap contributors、OpenMapTiles、OpenFreeMap／Open-Meteo／航空機：adsb.lol、airplanes.live、adsb.fi ほか、航路は adsbdb

部品：MapLibre GL JS（BSD-3-Clause）、駅の一覧は tfl-ts（MIT）から作成。ライセンス文は `vendor/` にあります。
