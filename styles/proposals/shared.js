// Shared by the three design proposals: board lookup, navigation state in the URL, picture viewer.
const KIND = { people: "People", street: "Streets", building: "Buildings", canvas: "Art", interior: "Interiors", book: "Print", famous: "Famous faces" };
const KIND_NOTE = {
  people: "How ordinary people looked and dressed", street: "What the streets looked like", building: "A landmark of the time",
  canvas: "Art made here, then", interior: "Rooms people lived and worked in", book: "Books, papers and posters", famous: "Who was famous here, then"
};
const BOARD = Object.fromEntries(TM.boards.map(b => [b.id, b]));
const BY_PLACE = {};
for (const b of TM.boards) (BY_PLACE[b.place] = BY_PLACE[b.place] || []).push(b);
for (const l of Object.values(BY_PLACE)) l.sort((a, b) => a.y - b.y);
const PLACES = Object.keys(BY_PLACE).sort((a, b) => a.localeCompare(b));

// pictures live on the image site (a page may set window.IMG_AT to serve them from elsewhere, e.g. the art edition)
const img = h => (window.IMG_AT || "https://maximilianmews-img.pages.dev/") + h + ".webp";
const commons = f => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(f.replace(/ /g, "_"));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const timeLabel = b => /^\d+s$/.test(b.year) ? "the " + b.year : b.year.includes("BC") ? b.year : "the year " + b.year;
// captions that are file names: drop archive/catalogue numbers
const tidy = s => s.replace(/\s*[-–,]\s*(btv1b\w+|RP-[A-Z]-[\w-]+|[A-Z]{2,}[-_ ]?\d[\w.-]*|\d{6,})\s*$/g, "").replace(/\s{2,}/g, " ").trim();
const short = s => { s = tidy(s); return s.length > 90 ? s.slice(0, 88).replace(/\s+\S*$/, "") + "…" : s; };

// all pictures of a board as {kind, hash, caption, file}
// (a page with languages sets window.localCaption to give the caption in the reader's language)
const picturesOf = id => TM.pics[id].flatMap((l, i) => l.map(([hash, caption, file, article]) =>
  ({ kind: TM.kinds[i], hash, caption: tidy(window.localCaption ? localCaption(caption, file, article) : caption), file, article })));

// same place, nearest time (used when the reader picks another place)
function nearest(place, y) {
  return BY_PLACE[place].reduce((best, b) => Math.abs(b.y - y) < Math.abs(best.y - y) ? b : best);
}
function step(b, d) {   // previous / next time for the same place
  const l = BY_PLACE[b.place], i = l.indexOf(b);
  return l[i + d] || null;
}

// navigation: the board lives in the URL hash so proposals can be compared on the same board
// (a page may set window.boardFor to read older links and choose where it opens)
function current() { const h = location.hash.slice(1); return BOARD[h] || (window.boardFor && boardFor(h)) || BOARD["paris-1920s"]; }
function go(b) { if (b) location.hash = b.id; }
function onBoard(render) {
  addEventListener("hashchange", () => render(current()));
  render(current());
}

// picture viewer (large picture, caption, source)
function viewer() {
  const d = document.createElement("dialog");
  d.className = "viewer";
  d.innerHTML = `<button class="close" aria-label="Close">×</button><figure><img alt=""><figcaption></figcaption></figure>`;
  document.body.append(d);
  d.querySelector(".close").onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
  return p => {
    d.querySelector("img").src = img(p.hash);
    d.querySelector("img").alt = p.caption;
    d.querySelector("figcaption").innerHTML = `<span class="kind">${KIND[p.kind]}</span> ${esc(p.caption)}
      <a href="${commons(p.file)}" target="_blank" rel="noopener">Source and licence on Wikimedia Commons</a>`;
    d.showModal();
  };
}
