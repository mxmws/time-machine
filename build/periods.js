  // ---- sketches: same template, waiting for their 3 images per slot ----
  { place: "Paris",    year: "1900", title: "La Belle Époque",      font: "Playfair Display", arrow: "enamel",   colors: c("#f4ead8", "#2b1d16", "#b5473a", "#4f6d4a", "#c9a24a") },
  { place: "Paris",    year: "1966", title: "Yé-yé & Barricades",   font: "Archivo Black",    arrow: "roundel",  colors: c("#f2efe9", "#151515", "#e63022", "#1d4ed8", "#ffd23f") },
  { place: "London",   year: "1900", title: "Edwardian London",     font: "Abril Fatface",    arrow: "manicule", colors: c("#e9e2d0", "#1e1a17", "#6b2737", "#2e4b5f", "#b9a37e") },
  { place: "London",   year: "1925", title: "Bright Young Things",  font: "Limelight",        arrow: "deco",     colors: c("#f1ece2", "#1a1a1a", "#b23a48", "#2d4a3e", "#c9a227") },
  { place: "London",   year: "1966", title: "Swinging London",      font: "Shrikhand",        arrow: "roundel",  colors: c("#fff0f4", "#1b1033", "#ff3d7f", "#00a6a6", "#ffd23f") },
  { place: "New York", year: "1900", title: "The Gilded Age",       font: "DM Serif Display", arrow: "enamel",   colors: c("#efe8da", "#1f1b16", "#8a2c2c", "#2f4f6f", "#c2a15a") },
  { place: "New York", year: "1925", title: "The Jazz Age",         font: "Limelight",        arrow: "deco",     colors: c("#1c2628", "#f1e9d6", "#3fa796", "#0e1516", "#e0b252") },
  { place: "New York", year: "1966", title: "Pop & Protest",        font: "Permanent Marker", arrow: "neon",     colors: c("#f5f1e8", "#111111", "#ff2e88", "#2b5d8a", "#ffe600") },
  { place: "Berlin",   year: "1900", title: "Imperial Berlin",      font: "Cinzel",           arrow: "manicule", colors: c("#ece6d6", "#1d1d1d", "#8b1e1e", "#2e3b4e", "#b89a4e") },
  { place: "Berlin",   year: "1925", title: "Weimar Berlin",        font: "Bebas Neue",       arrow: "roundel",  colors: c("#e9e4d8", "#111111", "#d62718", "#1b3d8f", "#f2c12e") },
  { place: "Berlin",   year: "1966", title: "The Divided City",     font: "Archivo Black",    arrow: "enamel",   colors: c("#e6e4df", "#1a1a1a", "#e2611f", "#3c5a6e", "#d8c04a") },
  { place: "Vienna",   year: "1900", title: "Fin-de-Siècle Vienna", font: "Italiana",         arrow: "deco",     colors: c("#f1ebdc", "#1d1a14", "#b8902e", "#3a3a3a", "#d9c27a") },
  { place: "Vienna",   year: "1925", title: "Red Vienna",           font: "Josefin Sans",     arrow: "roundel",  colors: c("#f0e9e0", "#1c1c1c", "#c0392b", "#2f4858", "#d4a72c") },
  { place: "Vienna",   year: "1966", title: "Waltz & Concrete",     font: "Marcellus",        arrow: "enamel",   colors: c("#f2eee6", "#1e1e1e", "#7d2e68", "#2d6a6a", "#c9a227") },
];
function c(paper, ink, accent, accent2, gold) { return { paper, ink, accent, accent2, gold }; }
PERIODS.forEach(p => p.y = parseInt(p.year.replace(/\D/g, ""), 10));

// where the cities are, for the corner arrows
const CITIES = { "Paris": [48.86, 2.35], "London": [51.51, -0.13], "New York": [40.71, -74.0], "Berlin": [52.52, 13.40], "Vienna": [48.21, 16.37] };
