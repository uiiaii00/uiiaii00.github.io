// ★ 改這裡：正確答案。可以放很多個，每個用引號包起來、用逗號隔開
const ANSWERS = ["prh", "PRH"];

// ★ 改這裡：答錯時輪流出現的話
const WRONG = [
  "不對喔，再想一下。",
  "你剛剛有認真看嗎？",
  "提示：主頁最大的那個字。"
];

// ---------- 以下不用改 ----------

// 記錄看過哪些頁（存在訪客自己的瀏覽器裡）
let memory = [];
try { memory = JSON.parse(localStorage.getItem("seen")) || []; } catch (e) {}

function save() {
  try { localStorage.setItem("seen", JSON.stringify(memory)); } catch (e) {}
}

// 在項目頁：記下「這頁看過了」
const page = document.body.dataset.page;
if (page && !memory.includes(page)) {
  memory.push(page);
  save();
}

// 在主頁：打勾、算進度、跳視窗
const gate = document.getElementById("gate");
if (gate) {
  const tiles = [...document.querySelectorAll(".tile")];
  const verify = document.getElementById("verify");
  const ask = document.getElementById("ask");
  const bye = document.getElementById("bye");
  const answer = document.getElementById("answer");
  const message = document.getElementById("message");
  let tries = 0;

  const clean = (text) => text.replace(/\s/g, "").toLowerCase();

  function update() {
    try { memory = JSON.parse(localStorage.getItem("seen")) || []; } catch (e) {}
    const seen = tiles.filter((t) => memory.includes(t.dataset.item));
    tiles.forEach((t) => t.classList.toggle("seen", seen.includes(t)));
    document.getElementById("progress").textContent = `已看 ${seen.length} / ${tiles.length}`;
    verify.disabled = seen.length < tiles.length;
    if (!verify.disabled && !gate.open) gate.showModal();
  }

  verify.addEventListener("click", () => gate.showModal());
  gate.addEventListener("cancel", (e) => e.preventDefault());  // 按 Esc 不能逃走
  gate.addEventListener("close", () => {                       // 連按 Esc 也不行
    if (!verify.disabled) gate.showModal();
  });

  ask.addEventListener("submit", (e) => {
    e.preventDefault();
    if (ANSWERS.map(clean).includes(clean(answer.value))) {
      ask.hidden = true;
      bye.hidden = false;
    } else {
      message.textContent = WRONG[tries % WRONG.length];
      tries++;
      answer.select();
    }
  });

  // 再看一次：清空紀錄重來
  document.getElementById("again").addEventListener("click", () => {
    memory = [];
    save();
    location.reload();
  });

  window.addEventListener("pageshow", update);  // 按瀏覽器「上一頁」回來也會更新
}
