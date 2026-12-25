const t = window.TrelloPowerUp.iframe();
const form = document.getElementById("memo-form");
const input = document.getElementById("memo");
const removeButton = document.getElementById("remove");
const error = document.getElementById("error");

async function save(memo) {
  error.hidden = true;
  try {
    if (memo) {
      await t.set("card", "shared", "memo", memo);
    } else {
      await t.remove("card", "shared", "memo");
    }
  } catch (e) {
    console.error(e);
    error.hidden = false;
    return t.sizeTo("#memo-form");
  }
  return t.closePopup();
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  save(input.value.trim());
});
removeButton.addEventListener("click", function () {
  save("");
});

t.get("card", "shared", "memo", "").then(function (memo) {
  input.value = memo;
  removeButton.hidden = !memo;
  input.focus();
  return t.sizeTo("#memo-form");
});
