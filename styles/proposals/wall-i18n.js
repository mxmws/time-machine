// Languages for the Wall layouts: the live page's eleven languages, its city names, board titles, ways of writing a year,
// picture captions (captions/<lang>.json) and script fonts (from i18n.js), plus the few words these layouts add.
// A page calls I.init() to follow ?lang= / the stored choice / the browser; without it everything stays English.
(function () {
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const n = (s, x) => s.replace("X", x);
// the words these layouts use: [Earlier, Later, West, East, Map, search, no hit, close map, back to X, show X, source, i of n, Language], picture kinds
const WORDS = {
  en: ["Earlier", "Later", "West", "East", "Map", "Search a place", "No place called “X”", "Close the map", "Back to X", "Show X on the map", "source", (i, m) => `${i} of ${m}`, "Language",
    ["People", "Streets", "Buildings", "Art", "Interiors", "Print", "Famous faces"]],
  de: ["Früher", "Später", "Westen", "Osten", "Karte", "Ort suchen", "Kein Ort namens „X“", "Karte schließen", "Zurück nach X", "X auf der Karte zeigen", "Quelle", (i, m) => `${i} von ${m}`, "Sprache",
    ["Menschen", "Straßen", "Gebäude", "Kunst", "Innenräume", "Gedrucktes", "Berühmtheiten"]],
  zh: ["更早", "更晚", "向西", "向东", "地图", "搜索地点", "没有名为“X”的地方", "关闭地图", "回到X", "在地图上显示X", "来源", (i, m) => `第${i}张，共${m}张`, "语言",
    ["人物", "街道", "建筑", "艺术", "室内", "印刷品", "名人"]],
  hi: ["पहले", "बाद में", "पश्चिम", "पूर्व", "नक्शा", "जगह खोजें", "“X” नाम की कोई जगह नहीं", "नक्शा बंद करें", "X पर वापस", "नक्शे पर X दिखाएँ", "स्रोत", (i, m) => `${m} में से ${i}`, "भाषा",
    ["लोग", "सड़कें", "इमारतें", "कला", "भीतरी दृश्य", "छपाई", "प्रसिद्ध लोग"]],
  es: ["Antes", "Después", "Oeste", "Este", "Mapa", "Buscar un lugar", "Ningún lugar llamado «X»", "Cerrar el mapa", "Volver a X", "Mostrar X en el mapa", "fuente", (i, m) => `${i} de ${m}`, "Idioma",
    ["Gente", "Calles", "Edificios", "Arte", "Interiores", "Impresos", "Personajes célebres"]],
  fr: ["Avant", "Après", "Ouest", "Est", "Carte", "Chercher un lieu", "Aucun lieu nommé « X »", "Fermer la carte", "Retour à X", "Montrer X sur la carte", "source", (i, m) => `${i} sur ${m}`, "Langue",
    ["Gens", "Rues", "Bâtiments", "Art", "Intérieurs", "Imprimés", "Célébrités"]],
  ar: ["أقدم", "أحدث", "غربًا", "شرقًا", "الخريطة", "ابحث عن مكان", "لا يوجد مكان باسم «X»", "أغلق الخريطة", "العودة إلى X", "أظهر X على الخريطة", "المصدر", (i, m) => `${i} من ${m}`, "اللغة",
    ["الناس", "الشوارع", "المباني", "الفن", "الدواخل", "المطبوعات", "المشاهير"]],
  bn: ["আগে", "পরে", "পশ্চিমে", "পূর্বে", "মানচিত্র", "জায়গা খুঁজুন", "“X” নামে কোনো জায়গা নেই", "মানচিত্র বন্ধ করুন", "X-এ ফিরে যান", "মানচিত্রে X দেখান", "উৎস", (i, m) => `${m}টির মধ্যে ${i}`, "ভাষা",
    ["মানুষ", "রাস্তা", "ভবন", "শিল্প", "অন্দরমহল", "ছাপা", "বিখ্যাত মানুষ"]],
  pt: ["Antes", "Depois", "Oeste", "Este", "Mapa", "Procurar um lugar", "Nenhum lugar chamado «X»", "Fechar o mapa", "Voltar a X", "Mostrar X no mapa", "fonte", (i, m) => `${i} de ${m}`, "Idioma",
    ["Pessoas", "Ruas", "Edifícios", "Arte", "Interiores", "Impressos", "Figuras célebres"]],
  ru: ["Раньше", "Позже", "Запад", "Восток", "Карта", "Найти место", "Нет места «X»", "Закрыть карту", "Вернуться: X", "Показать на карте: X", "источник", (i, m) => `${i} из ${m}`, "Язык",
    ["Люди", "Улицы", "Здания", "Искусство", "Интерьеры", "Печать", "Знаменитости"]],
  ur: ["پہلے", "بعد میں", "مغرب", "مشرق", "نقشہ", "جگہ تلاش کریں", "“X” نام کی کوئی جگہ نہیں", "نقشہ بند کریں", "X پر واپس", "نقشے پر X دکھائیں", "ماخذ", (i, m) => `${m} میں سے ${i}`, "زبان",
    ["لوگ", "گلیاں", "عمارتیں", "فن", "اندرونی مناظر", "مطبوعات", "مشہور شخصیات"]],
};
// the first-visit line: [touch screens, mouse and keyboard]
const INTRO = {
  en: ["Swipe to travel through time and place", "Scroll or use the arrow keys to travel through time and place"],
  de: ["Wischen, um durch Zeit und Raum zu reisen", "Scrollen oder Pfeiltasten nutzen, um durch Zeit und Raum zu reisen"],
  zh: ["滑动，穿越时间与地点", "滚动或使用方向键，穿越时间与地点"],
  hi: ["समय और स्थान में यात्रा के लिए स्वाइप करें", "समय और स्थान में यात्रा के लिए स्क्रॉल करें या तीर कुंजियाँ दबाएँ"],
  es: ["Desliza para viajar en el tiempo y el espacio", "Desplázate o usa las flechas para viajar en el tiempo y el espacio"],
  fr: ["Balayez pour voyager dans le temps et l’espace", "Faites défiler ou utilisez les flèches pour voyager dans le temps et l’espace"],
  ar: ["اسحب للسفر عبر الزمان والمكان", "مرّر أو استخدم مفاتيح الأسهم للسفر عبر الزمان والمكان"],
  bn: ["সময় ও স্থানে ভ্রমণ করতে সোয়াইপ করুন", "সময় ও স্থানে ভ্রমণ করতে স্ক্রল করুন বা তীর কী ব্যবহার করুন"],
  pt: ["Deslize para viajar no tempo e no espaço", "Role ou use as setas para viajar no tempo e no espaço"],
  ru: ["Проведите пальцем, чтобы путешествовать во времени и пространстве", "Прокручивайте или нажимайте стрелки, чтобы путешествовать во времени и пространстве"],
  ur: ["وقت اور مقام میں سفر کے لیے سوائپ کریں", "وقت اور مقام میں سفر کے لیے اسکرول کریں یا تیر کی کلیدیں استعمال کریں"],
};
// a century, as each language names it (the art edition's boards)
const CENTURY = {
  en: (c, y) => y, de: c => `${c}. Jahrhundert`, fr: c => `${roman(c)}ᵉ siècle`, es: c => `siglo ${roman(c)}`, pt: c => `século ${roman(c)}`,
  ru: c => `${roman(c)} век`, zh: c => `${c}世纪`, hi: c => `${c}वीं सदी`, bn: c => `${c}শ শতক`, ar: c => `القرن ${c}`, ur: c => `${c}ویں صدی`,
};
const roman = n => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"][n] || String(n);
const KEYS = ["earlier", "later", "west", "east", "map", "search", "none", "close", "back", "show", "source", "of", "language"];
const KINDS = ["people", "street", "building", "canvas", "interior", "book", "famous"];
let LNG = "en";
const CAPS = {}, listeners = [], loading = {};
// a language's captions and picture links (captions/<lang>.json), fetched once
const loadCaps = l => loading[l] = loading[l] || fetch(`../../captions/${l}.json`).then(r => r.json()).catch(() => ({})).then(o => { CAPS[l] = Object.assign({ a: {}, c: {}, w: {} }, o); });
const WIKI = { en: "Wikipedia", de: "Wikipedia", zh: "维基百科", hi: "विकिपीडिया", es: "Wikipedia", fr: "Wikipédia", ar: "ويكيبيديا", bn: "উইকিপিডিয়া", pt: "Wikipédia", ru: "Википедия", ur: "ویکیپیڈیا" };
const wiki = (l, t) => `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
const at = () => TL.langs.indexOf(LNG);
const I = window.I = {
  langs: LANGS,
  get lang() { return LNG; },
  rtl: () => LNG === "ar" || LNG === "ur",
  dir: () => LNG === "ar" || LNG === "ur" ? "rtl" : "ltr",
  t(key, x) { const w = WORDS[LNG] || WORDS.en, v = w[KEYS.indexOf(key)]; return typeof v === "function" ? v : x !== undefined ? n(v, x) : v; },
  kind: k => window.KIND_WORDS ? (KIND_WORDS[LNG] || KIND_WORDS.en)[TM.kinds.indexOf(k)] : (WORDS[LNG] || WORDS.en)[13][KINDS.indexOf(k)],
  credits: () => UI2[LNG][0],
  intro: touch => (INTRO[LNG] || INTRO.en)[touch ? 0 : 1],
  seen: (k, set) => { if (set) store.set(k, "1"); return store.get(k) === "1"; },
  // a language's name in the reader's language ("Englisch" on a German page); its own name where the browser has none
  langName(code) {
    let n = ""; try { n = new Intl.DisplayNames([LNG], { type: "language" }).of(code) || ""; } catch {}
    if (!n || n === code) return LANGS[code];
    return n.charAt(0).toLocaleUpperCase(LNG) + n.slice(1);
  },
  today: () => UI[LNG].today,
  // a city (or a board's historic name) as the reader's language writes it
  name: c => LNG === "en" ? c : (TL.names[c] || [])[at()] || c,
  place: b => I.name(b.alias || b.place),
  title: b => b.era ? `${b.from}–${b.to || UI[LNG].today}` + (b.who && b.who.length ? " · " + b.who.join(", ") : "")   // an epoch: its years and artists
    : LNG === "en" ? b.title : (TL.titles[b.id] || [])[at()] || b.title,
  // "1920s" / "1920er" / "années 1920", "2500 BC" / "公元前2500年"
  year(b) { const E = ERA[LNG], y = b.y;
    if (b.era && window.ERA_NAMES) { const e = ERA_NAMES[b.era]; return e[TL.langs.indexOf(LNG) + 1] || e[0]; }   // an epoch ("Renaissance")
    if (b.c) return (CENTURY[LNG] || CENTURY.en)(y / 100 + 1, b.year);   // a whole century ("1400s", "15. Jahrhundert")
    if (y < 0) return E[0](-y);
    if (/s$/.test(b.year)) return E[2](b.year.slice(0, -1));
    if (y < 1000) return E[1](y);
    return String(y); },
  num: x => x.toLocaleString(LNG + "-u-nu-latn"),
  // a picture caption: its article's title in this language, else a Commons caption in this language, else the English one
  caption(en, file, article) {
    const L = LNG !== "en" && CAPS[LNG];
    if (!L) return en;
    if (article) { const a = L.a && L.a[article]; return a ? a.replace(/\s*[(（].*?[)）]\s*$/, "") : en; }
    return (L.c && L.c[file]) || en;
  },
  // where a picture leads (DESIGN-RULES "Picture links"): its own article, in the reader's language where Wikipedia has it;
  // else an article that uses the picture and fits it (scored by build/v2/links-score.js) in the reader's language, English
  // or the best other language; null → its Commons page. The English file (links in other languages) comes with I.links().
  link(p) {
    const L = CAPS[LNG] || {}, E = CAPS.en || {};
    if (p.article) { const la = LNG !== "en" && L.a && L.a[p.article]; return la ? wiki(LNG, la) : wiki("en", p.article); }
    const k = p.hash ? p.hash.slice(0, 10) : p.file;
    if (L.w && L.w[k]) return wiki(LNG, L.w[k]);
    if (E.w && E.w[k]) return wiki("en", E.w[k]);
    const x = E.x && E.x[k], i = x ? x.indexOf(":") : -1;
    return i > 0 ? wiki(x.slice(0, i), x.slice(i + 1)) : null;
  },
  links: () => CAPS.en ? null : loadCaps("en"),
  wiki: () => WIKI[LNG] || WIKI.en,
  // search: a name in the reader's language or in English, accents and case ignored
  fold: s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
  onChange: fn => listeners.push(fn),
  async set(l, save = true) {
    if (!LANGS[l]) l = "en";
    LNG = l; if (save) store.set("lang", l);
    if (l !== "en") await loadCaps(l);
    if (LNG !== l) return;   // another choice came meanwhile
    document.documentElement.lang = l; document.documentElement.classList.toggle("rtl-script", I.rtl());
    document.documentElement.dataset.script = { zh: "cjk", hi: "indic", bn: "indic", ar: "arabic", ur: "arabic" }[l] || "latin";
    scriptFonts();
    listeners.forEach(fn => fn(l));
  },
  init() {
    for (const l of [new URLSearchParams(location.search).get("lang"), store.get("lang"), ...(navigator.languages || [navigator.language])]) {
      const b = String(l || "").toLowerCase().split("-")[0]; if (LANGS[b]) return I.set(b, false); }
    return I.set("en", false);
  },
};
window.localCaption = I.caption;

// scripts the page's fonts lack (Chinese, Devanagari, Bengali, Arabic, Urdu): every font family of the page gets a twin
// limited to that script, drawing on the system font or Amiri (as on the live page)
let faces = [];
function scriptFonts() {
  if (!document.fonts || typeof FontFace === "undefined") return;
  faces.forEach(f => document.fonts.delete(f)); faces = [];
  const sf = SCRIPT_FONTS[LNG]; if (!sf) return;
  const src = [...sf[1].map(x => `local("${x}")`), ...(sf[2] ? [sf[2]] : [])].join(", "), seen = new Set();
  for (const ff of [...document.fonts]) {
    const fam = ff.family.replace(/^["']|["']$/g, ""), key = [fam, ff.weight, ff.style, ff.stretch].join("|");
    if (seen.has(key) || faces.includes(ff)) continue; seen.add(key);
    try { const f = new FontFace(fam, src, { unicodeRange: sf[0], weight: ff.weight, style: ff.style, stretch: ff.stretch, display: "swap" }); document.fonts.add(f); faces.push(f); } catch {}
  }
}
})();
