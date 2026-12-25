# 時間割（Trello Power-Up）

Trello のリストに、時刻の区切りカードを並べる Power-Up。ビルド不要の HTML + JavaScript。

- **時間の区切り**: リスト右上の「…」→「時間の区切りを入れる…」で、開始・終了・間隔（分）を指定する。
  例: 09:00～11:00 を30分間隔 → `09:00` `09:30` `10:00` `10:30` `11:00` のカードができる。
  同じ時刻のカードが既にあれば作らず、足りない分だけ時刻順の位置に入れる。
- **一言メモ**: カードにメモを付け、バッジで表示する（最初に作った見本の機能）。

| ファイル | 役割 |
|---|---|
| `index.html` / `js/connector.js` | Trello が読み込む入口。メニュー、ボタン、バッジを定義 |
| `timeslots.html` / `js/timeslots.js` | 時間の区切りの設定画面と処理 |
| `js/config.js` | API キーの設定 |
| `popup.html` / `js/popup.js` | 一言メモの入力画面 |

## Trello への登録

公開先は `https://programer-d.github.io/trello-power-up/`。

1. https://trello.com/apps/admin を開き、右上の「New」を押す。初回は開発者向け契約への同意を求められる。
2. 「My app will use Power-up capabilities」を選び、名前（時間割）、ワークスペース、メールアドレスなどを入力する。
   **Iframe Connector URL** は `https://programer-d.github.io/trello-power-up/index.html`。
3. 「Capabilities」タブで次をオンにする。
   - `list-actions`（時間の区切り）
   - `card-buttons` / `card-badges` / `card-detail-badges`（一言メモ）
4. 「Trello Auth」タブで API キーを発行し、許可する接続元（Allowed origins）に
   `https://programer-d.github.io` を追加する。
5. API キーを `js/config.js` の `appKey` に入れて push する。
   API キーは公開されてもよい値。**Secret とトークンは絶対に入れない。**
6. ボードの Power-Up 一覧からこの Power-Up を追加する。
   初めて区切りを入れるときに、使う人ごとに Trello の許可画面が出る（有効期間30日）。

登録と管理ができるのは、既定ではワークスペースの管理者のみ。

## 制限

- 日をまたぐ範囲（22:00～02:00 など）は未対応。
- 一度に作れる区切りは100個まで。間隔は5分以上。
