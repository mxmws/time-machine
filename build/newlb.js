// lightbox
function open(piece) {
  const key = piece.dataset.key, it = PERIODS[$era.value].slots[key][piece.dataset.i];
  if (SLOTS[key].style === "map") return;
  $lbImg.src = img(it.file, 1600);
  $lbCap.innerHTML = `<small>${SLOTS[key].label}</small>${esc(it.caption)}<a href="${page(it.file)}" target="_blank" rel="noopener">source ↗</a>`;
  $lb.classList.add("on");
}
// mouse: hovering fans a pile out, clicking a card opens it.
// touch: first tap fans the pile out, second tap on a card opens it.
const touch = matchMedia("(hover: none)");
$board.addEventListener("click", e => {
  const piece = e.target.closest(".piece"), pile = e.target.closest(".pile");
  if (touch.matches && pile && !pile.classList.contains("open") && innerWidth > 720) {
    $board.querySelectorAll(".pile.open").forEach(x => x.classList.remove("open"));
    return pile.classList.add("open");
  }
  if (piece) open(piece); else $board.querySelectorAll(".pile.open").forEach(x => x.classList.remove("open"));
});
$board.addEventListener("keydown", e => { const p = e.target.closest(".piece"); if (p && e.key === "Enter") open(p); });
$board.addEventListener("focusin", e => { const pile = e.target.closest(".pile"); $board.querySelectorAll(".pile.open").forEach(x => x !== pile && x.classList.remove("open")); if (pile) pile.classList.add("open"); });
