const MAX_SLOTS = 100;
const API = "https://api.trello.com/1";
const config = window.POWER_UP_CONFIG;
const t = window.TrelloPowerUp.iframe(
  config.appKey ? { appKey: config.appKey, appName: config.appName } : {}
);
const $ = (id) => document.getElementById(id);

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes) {
  const pad = (n) => String(n).padStart(2, "0");
  return pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
}

// 例: 09:00, 10:00, 30 → ["09:00", "09:30", "10:00"]（終了時刻ちょうどなら終了も含む）
function buildSlots(from, to, step) {
  if (!from || !to) throw new Error("開始と終了を入力してください。");
  if (!Number.isInteger(step) || step < 5) throw new Error("間隔は5分以上の整数にしてください。");
  const start = toMinutes(from);
  const end = toMinutes(to);
  if (end <= start) throw new Error("終了は開始より後の時刻にしてください。");
  const slots = [];
  for (let m = start; m <= end; m += step) slots.push(toTime(m));
  if (slots.length > MAX_SLOTS) {
    throw new Error(`区切りが${slots.length}個になります。${MAX_SLOTS}個以下になるよう間隔を広げてください。`);
  }
  return slots;
}

const isSlotCard = (card) => /^([01]\d|2[0-3]):[0-5]\d$/.test(card.name);

// 後の時刻の区切りが既にあればその直前、なければリストの一番下
function positionFor(slot, cards) {
  const next = cards.findIndex((card) => isSlotCard(card) && card.name > slot);
  if (next === -1) return "bottom";
  const before = next === 0 ? 0 : cards[next - 1].pos;
  return (before + cards[next].pos) / 2;
}

async function request(method, path, params, token) {
  const query = new URLSearchParams({ ...params, key: config.appKey, token });
  const response = await fetch(`${API}${path}?${query}`, { method });
  if (!response.ok) {
    const error = new Error(`Trello API: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// 同じ時刻の区切りは作らないので、途中で止まっても再実行すれば残りだけ追加される
async function addSlots(listId, slots, token, onProgress) {
  const cards = await request("GET", `/lists/${listId}/cards`, { fields: "name,pos" }, token);
  cards.sort((a, b) => a.pos - b.pos);
  const missing = slots.filter((slot) => !cards.some((card) => card.name === slot));
  for (const [index, slot] of missing.entries()) {
    onProgress(index + 1, missing.length);
    const card = await request(
      "POST", "/cards", { idList: listId, name: slot, pos: positionFor(slot, cards) }, token
    );
    cards.push({ name: slot, pos: card.pos });
    cards.sort((a, b) => a.pos - b.pos);
    // API の上限（10秒に100回）を超えないようにする
    await new Promise((resolve) => setTimeout(resolve, 110));
  }
  return missing.length;
}

function show(view, message = "") {
  $("auth").hidden = view !== "auth";
  $("slot-form").hidden = view !== "form";
  $("message").textContent = message;
  return t.sizeTo("#content");
}

function updatePreview() {
  try {
    const slots = buildSlots($("from").value, $("to").value, $("step").valueAsNumber);
    $("preview").textContent = `${slots[0]} ～ ${slots.at(-1)} の区切り ${slots.length}個`;
    $("create").disabled = false;
  } catch (error) {
    $("preview").textContent = error.message;
    $("create").disabled = true;
  }
  return t.sizeTo("#content");
}

// 許可画面はブラウザにブロックされないよう、クリックから直接開く
$("authorize").addEventListener("click", async function () {
  try {
    await t.getRestApi().authorize({ scope: "read,write", expiration: "30days" });
  } catch (error) {
    console.error(error);
    return show("auth", "許可されませんでした。もう一度試してください。");
  }
  await show("form");
  return updatePreview();
});

$("slot-form").addEventListener("input", updatePreview);

$("slot-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const slots = buildSlots($("from").value, $("to").value, $("step").valueAsNumber);
  $("create").disabled = true;
  try {
    const token = await t.getRestApi().getToken();
    if (!token) return await show("auth");
    const added = await addSlots(t.arg("listId"), slots, token, function (done, total) {
      show("form", `追加中… ${done} / ${total}（閉じないでください）`);
    });
    await show("form", added ? `${added}個の区切りを追加しました。` : "すべて追加済みです。");
  } catch (error) {
    console.error(error);
    if (error.status === 401) {
      await t.getRestApi().clearToken();
      return await show("auth", "許可の期限が切れました。もう一度許可してください。");
    }
    await show("form", "途中で失敗しました。もう一度押すと、残りだけ追加します。");
  } finally {
    $("create").disabled = false;
  }
});

(async function () {
  if (!config.appKey) {
    return show("none", "API キーが未設定です。js/config.js に設定してください。");
  }
  if (!(await t.getRestApi().isAuthorized())) return show("auth");
  await show("form");
  return updatePreview();
})();
