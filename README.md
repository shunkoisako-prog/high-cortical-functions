# 高次脳機能 病巣推定（high-cortical-functions）

高次脳機能の診察所見（チェック式）から、責任病巣の候補を推定し、脳の模式図に色で表示するスマートフォン向けWebアプリ（PWA）です。叩き台版。

## 構成
- 入力シート（7）：注意・覚醒／言語／記憶／視空間認知／失行／遂行機能／その他
  - 各シートは「① スクリーニング（簡易）→ ② ベッドサイド検査 → ③ 詳細検査（負荷の大きい神経心理検査）」の順に並ぶ
- 結果シート：
  - 症候群・失語型の判定（流暢性・聴理解・復唱による失語分類、Gerstmann、Bálint、右半球症候群、Korsakoff様、前頭葉症候群3型、脳梁離断など）
  - 脳の模式図（左右の外側面・内側面、水平断）で、責任病巣を関与の強さ4段階の色と候補順位の番号で表示
  - 候補領域の一覧（側・相対スコア・根拠所見）、結果コピー
  - 設定：利き手（言語優位半球の切替）

## 判定の仕組み
所見ごとに「領域・側（左／右／両側／優位半球／劣位半球）・重み（1〜3）」を割り当て（`engine.js` の `SHEETS`）、症候群ルール（`rules()`）で重みを加算し、最大値に対する比率で4段階に色分けします。経験的なモデルであり、重みは今後調整が必要です。

主な参考：Heilman & Valenstein『Clinical Neuropsychology』、Kertesz『Localization in Neuropsychology』、Benson & Ardila『Aphasia』、石合純夫『高次脳機能障害学』、Blumenfeld『Neuroanatomy through Clinical Cases』

## ファイル
- `index.html` / `style.css` / `app.js`：画面
- `engine.js`：所見データ・判定ロジック
- `brain.js`：脳の模式図（SVG）
- `manifest.json` / `sw.js` / `icon-*.png`：PWA

## 公開URL
https://shunkoisako-prog.github.io/high-cortical-functions/ （GitHub Pages 有効化後）

## 注意
臨床判断の補助であり、最終判断は医師が行ってください。患者個人情報は入力・保存しません。
