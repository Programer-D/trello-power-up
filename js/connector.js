// アイコンは絶対 URL で渡す（置き場所が変わっても動くよう、このページの場所から作る）
const ICON = new URL("./icon.svg", window.location.href).href;

function openMemoPopup(t) {
  return t.popup({ title: "一言メモ", url: "./popup.html", height: 180 });
}

// キー名は管理画面の Capabilities でオンにする項目と一致させる
window.TrelloPowerUp.initialize({
  // リスト右上の「…」メニュー
  "list-actions": function () {
    return [
      {
        text: "時間の区切りを入れる…",
        callback: function (t) {
          return t.popup({
            title: "時間の区切り",
            url: "./timeslots.html",
            args: { listId: t.getContext().list },
            height: 300,
          });
        },
      },
    ];
  },

  // カードを開いたときのボタン
  "card-buttons": function () {
    return [{ icon: ICON, text: "一言メモ", condition: "edit", callback: openMemoPopup }];
  },

  // ボード上のカード表面のバッジ
  "card-badges": async function (t) {
    const memo = await t.get("card", "shared", "memo");
    return memo ? [{ icon: ICON, text: memo, color: "yellow" }] : [];
  },

  // カードを開いたときのバッジ（クリックで編集）
  "card-detail-badges": async function (t) {
    const memo = await t.get("card", "shared", "memo");
    return memo
      ? [{ title: "一言メモ", text: memo, color: "yellow", callback: openMemoPopup }]
      : [];
  },
});
