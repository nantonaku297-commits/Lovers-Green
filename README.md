# LOVER'S GREEN Official Website

Reggae Sound System & DJ「LOVER'S GREEN」の公式サイト。GitHub Pagesで公開する静的サイトです。

## 更新方法

| やりたいこと | 編集するファイル |
|---|---|
| イベントを追加・変更 | `events.js` の `EVENTS` |
| 主催イベントの紹介 | `events.js` の `SERIES` |
| SNSリンク・メール・Mix | `config.js` |
| 文章（About など） | `index.html` |
| 色・デザイン | `style.css` |
| 機材レンタルの料金・機材 | `config.js` の `rental` |
| トップのトラック演出 | `drive.js`（フライヤーは `events.js` から自動） |
| Mix欄の揺れる波形 | `bass.js`（`config.js` の `features.bassFx` でON/OFF） |

日付が過ぎたイベントは自動で「Past」に移動します。

## 問い合わせフォーム

フォームは FormSubmit（無料・登録不要）で loversgreen0914@gmail.com に届きます。

1. 最初の1通を送ると、FormSubmitから「Activate Form」という確認メールが届く
2. メールのボタンを押すと有効になり、以後はそのまま届く

送れなかったときは、画面に「Gmailで送る」リンクが出ます。

## 当日の写真

`events.js` の各イベントに `photosUrl: "https://..."` を足すと、スケジュールに「当日の写真を見る」ボタンが出ます（Googleフォトの共有アルバムなど）。

## 将来の機能（前売券・予約）

- `config.js` の `features.tickets` を `true` にする
- 各イベントの `ticketUrl` に販売ページ（Peatix、ZAIKO、e+ など）のURLを入れる

これでスケジュールに「チケット」ボタンが出ます。

## 公開（GitHub Pages）

Settings → Pages → Branch を `main` / `/ (root)` にして Save。
