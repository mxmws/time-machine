import shutil
p = 'build/template.html'
shutil.copy(p, p.replace('.html', '.before-i18n.html'))
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert a in s, a[:100]
    s = s.replace(a, b, n)

# ---------- language detection + UI strings for 11 languages
rep('''let LNG = new URLSearchParams(location.search).get("lang") || store.get("lang") || (/^de/i.test(navigator.language) ? "de" : "en");
if (!["en", "de"].includes(LNG)) LNG = "en";''',
'''const LANGS = { en: "English", de: "Deutsch", zh: "中文", hi: "हिन्दी", es: "Español", fr: "Français", ar: "العربية", bn: "বাংলা", pt: "Português", ru: "Русский", ur: "اردو" };
let LNG = (() => { for (const l of [new URLSearchParams(location.search).get("lang"), store.get("lang"), ...(navigator.languages || [navigator.language])]) {
  const b = String(l || "").toLowerCase().split("-")[0]; if (LANGS[b]) return b; } return "en"; })();''')
rep('''  de: { earlier: "◂ früher", later: "später ▸", today: "heute", source: "Quelle", dial: "Scrollen, um durch die Zeit zu reisen", back: "Zurück in der Zeit (↓)", fwd: "Vorwärts in der Zeit (↑)" },
};''', '''  de: { earlier: "◂ früher", later: "später ▸", today: "heute", source: "Quelle", dial: "Scrollen, um durch die Zeit zu reisen", back: "Zurück in der Zeit (↓)", fwd: "Vorwärts in der Zeit (↑)" },
  zh: { earlier: "◂ 更早", later: "更晚 ▸", today: "今", dial: "滚动以穿越时间", back: "回到过去 (↓)", fwd: "前往未来 (↑)" },
  hi: { earlier: "◂ पहले", later: "बाद में ▸", today: "आज", dial: "समय में यात्रा के लिए स्क्रॉल करें", back: "समय में पीछे (↓)", fwd: "समय में आगे (↑)" },
  es: { earlier: "◂ antes", later: "después ▸", today: "hoy", dial: "Desplázate para viajar en el tiempo", back: "Atrás en el tiempo (↓)", fwd: "Adelante en el tiempo (↑)" },
  fr: { earlier: "◂ plus tôt", later: "plus tard ▸", today: "aujourd’hui", dial: "Faites défiler pour voyager dans le temps", back: "Remonter le temps (↓)", fwd: "Avancer dans le temps (↑)" },
  ar: { earlier: "◂ أقدم", later: "أحدث ▸", today: "اليوم", dial: "مرّر للسفر عبر الزمن", back: "إلى الماضي (↓)", fwd: "إلى المستقبل (↑)" },
  bn: { earlier: "◂ আগে", later: "পরে ▸", today: "আজ", dial: "সময়ে ভ্রমণ করতে স্ক্রল করুন", back: "সময়ে পিছনে (↓)", fwd: "সময়ে সামনে (↑)" },
  pt: { earlier: "◂ antes", later: "depois ▸", today: "hoje", dial: "Role para viajar no tempo", back: "Voltar no tempo (↓)", fwd: "Avançar no tempo (↑)" },
  ru: { earlier: "◂ раньше", later: "позже ▸", today: "сегодня", dial: "Прокрутите, чтобы путешествовать во времени", back: "Назад во времени (↓)", fwd: "Вперёд во времени (↑)" },
  ur: { earlier: "◂ پہلے", later: "بعد میں ▸", today: "آج", dial: "وقت میں سفر کے لیے اسکرول کریں", back: "وقت میں پیچھے (↓)", fwd: "وقت میں آگے (↑)" },
};
const UI2 = { // credits link, time-jump tag, site name
  en: ["Credits", "Time jump", "Elsewhere, Elsewhen"], de: ["Bildnachweise", "Zeitsprung", "Anderswo, Andermal"], zh: ["图片来源", "时间跳跃", "彼处，彼时"],
  hi: ["चित्र श्रेय", "समय की छलांग", "कहीं और, कभी और"], es: ["Créditos", "Salto temporal", "En otro lugar, en otro tiempo"], fr: ["Crédits", "Saut dans le temps", "Ailleurs, autrefois"],
  ar: ["حقوق الصور", "قفزة زمنية", "مكان آخر، زمن آخر"], bn: ["ছবির কৃতিত্ব", "সময়ের লাফ", "অন্য কোথাও, অন্য কখনো"], pt: ["Créditos", "Salto no tempo", "Noutro lugar, noutro tempo"],
  ru: ["Источники", "Скачок во времени", "Где-то, когда-то"], ur: ["تصاویر کا حوالہ", "وقت کی چھلانگ", "کہیں اور، کبھی اور"] };
// how years are written: BC, AD, decades, and the small suffix on the odometer [BC, decade, AD]
const ERA = {
  en: [y => `${y} BC`, y => `${y} AD`, y => `${y}s`, ["BC", "s", "AD"]], de: [y => `${y} v. Chr.`, y => `${y} n. Chr.`, y => `${y}er`, ["v. Chr.", "er", "n. Chr."]],
  fr: [y => `${y} av. J.-C.`, y => `${y} apr. J.-C.`, y => `années ${y}`, ["av. J.-C.", "", "apr. J.-C."]], es: [y => `${y} a. C.`, y => `${y} d. C.`, y => `años ${y}`, ["a. C.", "", "d. C."]],
  pt: [y => `${y} a.C.`, y => `${y} d.C.`, y => `anos ${y}`, ["a.C.", "", "d.C."]], ru: [y => `${y} до н. э.`, y => `${y} н. э.`, y => `${y}-е`, ["до н. э.", "-е", "н. э."]],
  zh: [y => `公元前${y}年`, y => `公元${y}年`, y => `${y}年代`, ["公元前", "年代", "公元"]], hi: [y => `${y} ई.पू.`, y => `${y} ई.`, y => `${y} का दशक`, ["ई.पू.", "", "ई."]],
  bn: [y => `খ্রিস্টপূর্ব ${y}`, y => `${y} খ্রিস্টাব্দ`, y => `${y}-এর দশক`, ["খ্রি.পূ.", "", "খ্রি."]], ar: [y => `${y} ق.م`, y => `${y} م`, y => `عقد ${y}`, ["ق.م", "", "م"]],
  ur: [y => `${y} ق م`, y => `${y} عیسوی`, y => `${y} کی دہائی`, ["ق م", "", "ء"]] };
const I18N = __I18N__;''')
rep('const cityName = c => LNG === "de" ? DE_NAMES[c] || c : c;',
    'const cityName = c => LNG === "en" ? c : LNG === "de" ? DE_NAMES[c] || c : (I18N.cities[c] || {})[LNG] || c;')

# era text
i = s.index('function eraText(p) {'); j = s.index('\n}', i) + 2
s = s[:i] + '''function eraText(p) {
  const y = p.y, E = ERA[LNG];
  if (y < 0) return E[0](-y);
  if (/s$/.test(p.year)) return E[2](p.year.slice(0, -1));
  if (y < 1000) return E[1](y);
  return String(y);
}''' + s[j:]
rep('const titleOf = p => LNG === "de" ? p.title_de || p.title : p.title;',
    'const titleOf = p => LNG === "en" ? p.title : LNG === "de" ? p.title_de || p.title : (p.tr || {})[LNG] || p.title;')
rep('return [LNG === "de" ? "die ’60er" : "the ’60s", ""];', 'return [LNG === "de" ? "die ’60er" : LNG === "en" ? "the ’60s" : e, ""];')
rep('toLocaleString(LNG === "de" ? "de" : "en")', 'toLocaleString(LNG)')

# pictures: Wikimedia thumbnails resolved at build time (no redirect); local files first
rep('''const imgUrl = (s, w) => LOCAL[fileOf(s)] ? `img/${LOCAL[fileOf(s)]}.webp` : `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(fileOf(s))}?width=${w}`;''',
'''const THUMB = __THUMBS__;   // file -> upload.wikimedia.org path of its 500 px thumbnail ("W" stands for the width)
const fpUrl = (s, w) => `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(fileOf(s))}?width=${w}`;
const imgUrl = (s, w) => LOCAL[fileOf(s)] ? `img/${LOCAL[fileOf(s)]}.webp` : THUMB[fileOf(s)] ? "https://upload.wikimedia.org/" + THUMB[fileOf(s)].replace("Wpx-", w + "px-") : fpUrl(s, w);
const imgSet = s => LOCAL[fileOf(s)] || !THUMB[fileOf(s)] || !THUMB[fileOf(s)].includes("Wpx-") ? "" : ` srcset="${imgUrl(s, 500)} 500w, ${imgUrl(s, 960)} 960w" sizes="(max-width: 700px) 45vw, 30vw"`;''')
rep('<div class="paper"><img src="${imgUrl(it, 900)}" alt="${esc(caption(it))}"></div></div>`;',
    '<div class="paper"><img src="${imgUrl(it, 960)}"${imgSet(it)} alt="${esc(caption(it))}" decoding="async"></div></div>`;')

# captions + links per language (loaded from captions/<lang>.json)
i = s.index('const sourceUrl = s => {'); j = s.index('const rawCaption')
s = s[:i] + '''const CAPS = {};      // per language: { a: { English article: local article }, c: { file: Commons caption } }
async function loadCaps(l) { if (CAPS[l]) return; try { CAPS[l] = await (await fetch(`captions/${l}.json`)).json(); } catch { CAPS[l] = { a: {}, c: {} }; } }
const localArt = a => a && LNG !== "en" && CAPS[LNG] && CAPS[LNG].a[a];
const wiki = (l, t) => `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;
const sourceUrl = s => { const a = articleOf(s), la = localArt(a);
  if (la) return wiki(LNG, la);
  return a ? wiki("en", a) : `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileOf(s).replace(/ /g, "_"))}${LNG === "en" ? "" : "?uselang=" + LNG}`; };
// a readable caption: the article title (in the reader's language where Wikipedia has it), a Commons caption, or a tidied file name
const caption = s => { const a = articleOf(s), la = localArt(a);
  if (la) return la.replace(/\\s*[(（].*?[)）]\\s*$/, "");
  if (!a) { const c = (CAPS[LNG] && CAPS[LNG].c[fileOf(s)]) || (CAPS.en && CAPS.en.c[fileOf(s)]); if (c) return c; }
  return rawCaption(s); };
''' + s[j:]

# ruler + odometer suffix + time-jump tag + page title
rep('${t.split("|")[LNG === "de" ? 1 : 0] || t}', '${y < 0 ? ERA[LNG][0](-y) : t.split("|")[0]}')
rep('''$odo.querySelector(".sfx").textContent = LNG === "de" ? (p.y < 0 ? "v. Chr." : /s$/.test(p.year) ? "er" : p.y < 1000 ? "n. Chr." : "") : (p.y < 0 ? "BC" : /s$/.test(p.year) ? "s" : p.y < 1000 ? "AD" : "");''',
    '''$odo.querySelector(".sfx").textContent = p.y < 0 ? ERA[LNG][3][0] : /s$/.test(p.year) ? ERA[LNG][3][1] : p.y < 1000 ? ERA[LNG][3][2] : "";''')
rep('${LNG === "de" ? "Zeitsprung" : "Time jump"}', '${UI2[LNG][1]}')
rep('${LNG === "de" ? "Anderswo, Andermal" : "Elsewhere, Elsewhen"}', '${UI2[LNG][2]}')

# language picker: a tiny select instead of the EN/DE switch; no privacy link for now
rep('<button class="lang" id="lang" title="English / Deutsch" aria-label="English / Deutsch"><span data-l="en">EN</span><span class="sw"><i></i></span><span data-l="de">DE</span></button>',
    '<label class="lang" id="lang"><span aria-hidden="true">◐</span><select id="langsel" aria-label="Language"></select></label>')
rep('<a id="privacy" href="datenschutz.html">Datenschutz</a>', '')
rep('  .lang span[data-l] { opacity: .45; } .lang span[data-l].on { opacity: 1; color: var(--gold); }',
    '  .lang select { appearance: none; -webkit-appearance: none; background: transparent; border: 0; color: inherit; font: inherit; padding: 0 2px; cursor: pointer; }\n  .lang select option { color: #111; background: #f4efe6; }')
rep('''  document.getElementById("credits").textContent = LNG === "de" ? "Bildnachweise" : "Credits"; document.getElementById("privacy").textContent = LNG === "de" ? "Datenschutz" : "Privacy";
  document.querySelectorAll("#lang span[data-l]").forEach(x => x.classList.toggle("on", x.dataset.l === LNG)); document.getElementById("lang").classList.toggle("de", LNG === "de");''',
'''  document.getElementById("credits").textContent = UI2[LNG][0]; document.getElementById("langsel").value = LNG;''')
rep('''document.getElementById("lang").onclick = () => {
  LNG = LNG === "en" ? "de" : "en"; store.set("lang", LNG);
  applyLang(); buildChrome(true); render(current);
};''', '''document.getElementById("langsel").innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
document.getElementById("langsel").onchange = async e => {
  LNG = e.target.value; store.set("lang", LNG); await Promise.all([loadCaps(LNG), loadCaps("en")]);
  applyLang(); buildChrome(true); render(current);
};''')

# start: a link (#city-era) wins; otherwise the city nearest to the visitor, preferring their own country
rep('''render(PERIODS.find(p => slug(p) === wanted) || PERIODS.find(p => slug(p) === "paris-1920s") || PERIODS[0]);''',
'''const COUNTRY = { "Paris": "FR", "London": "GB", "New York": "US", "Berlin": "DE", "Vienna": "AT", "Tokyo": "JP", "Buenos Aires": "AR", "Cairo": "EG", "Rome": "IT",
  "Luxor": "EG", "Alexandria": "EG", "Amsterdam": "NL", "Madrid": "ES", "Istanbul": "TR", "Prague": "CZ", "Moscow": "RU", "Chișinău": "MD", "Athens": "GR",
  "St. Petersburg": "RU", "Shanghai": "CN", "Mumbai": "IN", "Mexico City": "MX", "Rio de Janeiro": "BR", "Baghdad": "IQ" };
function startBoard(where) {
  const cities = [...new Set(PERIODS.filter(p => /s$/.test(p.year)).map(p => p.place))];   // cities with modern decades
  let pick = null;
  if (where && isFinite(where.lat)) {
    const d = c => { const [la, lo] = CITIES[c], r = Math.PI / 180, x = (lo - where.lon) * r * Math.cos((la + where.lat) / 2 * r), y = (la - where.lat) * r; return Math.hypot(x, y); };
    const own = cities.filter(c => COUNTRY[c] === where.c);
    pick = (own.length ? own : cities).sort((a, b) => d(a) - d(b))[0];
  } else if (where && where.c) pick = cities.find(c => COUNTRY[c] === where.c);
  const of = (pick && PERIODS.filter(p => p.place === pick)) || [];
  return of.find(p => p.year === "1920s") || of.find(p => /s$/.test(p.year)) || of[0];
}
(async () => {
  let first = PERIODS.find(p => slug(p) === wanted);
  const caps = Promise.all([loadCaps(LNG), loadCaps("en")]);
  if (!first) {
    let where = null;
    try { const c = new AbortController(); setTimeout(() => c.abort(), 900); where = await (await fetch("where", { signal: c.signal })).json(); } catch {}
    first = startBoard(where);
  }
  await caps; applyLang();
  render(first || PERIODS.find(p => slug(p) === "paris-1920s") || PERIODS[0]);
})();''')
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(s))
