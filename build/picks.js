// Picks per period. "pool:N" = Nth file of a reviewed pool, "call:key.N" = from the dated search, plain text = Wikipedia article, "File:…" = Commons file.
const P = {
  "paris-1900": {
    woman: ["f1900:10", "f1900:14", "f1900:41"],
    man: ["m1900:21", "m1900:9", "m1900:2"],
    street: ["s-paris-1900:27", "call:paris-1900.street.0", "call:paris-1900.street.2"],
    canvas: ["call:paris-1900.canvas.2", "At the Moulin Rouge", "s-paris-1900:7"],
    interior: ["i1900:17", "call:paris-1900.interior.2", "i1900:0"] },
  "paris-1925": {
    woman: ["f1925:5", "f1925:23", "f1925:52"],
    man: ["m1925:8", "m1925:57", "m1925:58"],
    interior: ["call:paris-1925.interior.0", "call:paris-1925.interior.2", "call:paris-1925.interior.1"] },
  "paris-1966": {
    woman: ["f1966:9", "f1966:32", "f1966:6"],
    man: ["m1966:57", "m1966:9", "m1966:53"],
    street: ["call:paris-1966.street.1", "call:paris-1966.street.2"],
    canvas: ["File:Supernovae (1959-61) by Victor Vasarely.jpg", "International Klein Blue"],
    interior: ["i1966b:59", "i1966b:39"] },
  "london-1900": {
    woman: ["f1900:17", "f1900:16", "f1900:54"],
    man: ["m1900:5", "m1900:10", "m1900:7"],
    street: ["sall:3", "sall:2", "call:london-1900.street.1"],
    canvas: ["call:london-1900.canvas.1", "call:london-1900.canvas.0"],
    interior: ["call:london-1900.interior.0", "i1900:11", "i1900:20"] },
  "london-1925": {
    woman: ["f1925:44", "f1925:6", "f1925:1"],
    man: ["m1925:3", "m1925:56", "m1925:29"],
    street: ["gap:0", "gap:1"],
    canvas: ["call:london-1925.canvas.0", "Studland Beach"],
    interior: ["i1925:3"] },
  "london-1966": {
    woman: ["f1966:25", "f1966:11", "f1966:4"],
    man: ["m1966:46", "m1966:51", "m1966:58"],
    street: ["sall:10", "sall:13", "call:london-1966.street.0"],
    canvas: ["File:London - Tate Britain - '1960-2010' Room - Late Morning 1967-8 by Bridget Riley.jpg", "File:Siren, Pauline Boty c.1958-62 - Stained Glass Museum.jpg"],
    interior: ["call:london-1966.interior.0", "call:london-1966.interior.2"] },
  "new-york-1900": {
    woman: ["f1900:43", "f1900:45", "f1900:47"],
    man: ["m1900:0", "m1900:51", "m1900:20"],
    street: ["s-new-york-1900:12", "s-new-york-1900:6", "s-new-york-1900:4"],
    canvas: ["Stag at Sharkey's", "Cliff Dwellers (painting)", "s-new-york-1900:1"],
    interior: ["i1900:9", "i1900:7", "i1900:10"] },
  "new-york-1925": {
    woman: ["f1925:13", "f1925:20", "f1925:46"],
    man: ["m1925:1", "m1925:40", "m1925:46"],
    street: ["sall:22", "sall:14"],
    canvas: ["call:new-york-1925.canvas.0", "call:new-york-1925.canvas.3", "Radiator Building – Night, New York"],
    interior: ["i1925:5"] },
  "new-york-1966": {
    woman: ["f1966:39", "f1966:3", "f1966:0"],
    man: ["m1966:23", "m1966:24", "m1966:41"],
    street: ["gap:6", "gap:4", "gap:7"],
    canvas: ["Campbell's Soup Cans"],
    interior: ["i1966b:25", "i1966b:26", "i1966b:54"] },
  "berlin-1900": {
    woman: ["f1900:18", "f1900:15", "f1900:30"],
    man: ["m1900:3", "m1900:11", "m1900:4"],
    street: ["sall:27", "sall:30", "sall:29"],
    canvas: ["call:berlin-1900.canvas.0", "call:berlin-1900.canvas.1", "call:berlin-1900.canvas.3"],
    interior: ["i1900:27", "i1900:18"] },
  "berlin-1925": {
    woman: ["f1925:34", "f1925:35", "f1925:29"],
    man: ["m1925:32", "m1925:33", "m1925:34"],
    street: ["gap:8", "gap:10"],
    canvas: ["call:berlin-1925.canvas.0", "Portrait of the Journalist Sylvia von Harden", "call:berlin-1925.canvas.2"],
    interior: ["i1925:6", "i1925:2"] },
  "berlin-1966": {
    woman: ["f1966:16", "f1966:18", "f1966:15"],
    man: ["m1966:0", "m1966:3", "m1966:8"],
    street: ["gap:14", "call:berlin-1966.street.0"],
    canvas: ["Zero (art)"],
    interior: ["i1966b:2", "i1966b:0", "i1966b:3"] },
  "vienna-1900": {
    woman: ["f1900:36", "f1900:19", "f1900:42"],
    man: ["m1900:8", "m1900:12", "m1900:16"],
    street: ["sall:40", "sall:38", "sall:43"],
    canvas: ["The Kiss (Klimt)", "call:vienna-1900.canvas.0", "call:vienna-1900.canvas.3"],
    interior: ["i1900:4", "i1900:21", "i1900:32"] },
  "vienna-1925": {
    woman: ["f1925:33", "f1925:55", "f1925:3"],
    man: ["m1925:35", "m1925:14", "m1925:28"],
    street: ["sall:44", "sall:46"],
    canvas: ["call:vienna-1925.canvas.3", "call:vienna-1925.canvas.0"],
    interior: ["i1925:9"] },
  "vienna-1966": {
    woman: ["f1966:36", "f1966:19"],
    man: ["m1966:14", "m1966:59", "m1966:7"],
    street: ["sall:52", "sall:56", "sall:50"],
    canvas: [],
    interior: ["i1966b:1", "i1966b:4"] },
};
Object.assign(P, {
  "tokyo-1900": { woman: ["rn:2", "rn:3", "rn:0"], man: ["rn:14", "c-tokyo-1900:3"], street: ["rn:6", "rn:7", "c-tokyo-1900:0"],
    interior: ["rn:12", "rn:13"], canvas: ["rn:16", "rn:17", "c-tokyo-1900:2"] },
  "tokyo-1925": { woman: ["rn:18", "rn:20", "rn:19"], man: ["c-tokyo-1925:13", "rn:23"], street: ["c-tokyo-1925:12", "rn:26", "c-tokyo-1925:0"],
    interior: ["rn:31", "rn:33"], canvas: ["rn:34", "rn:35", "c-tokyo-1925:14"] },
  "tokyo-1966": { man: ["rn:47", "c-tokyo-1966:2"], street: ["rn:46", "rn:48"], canvas: ["rn:55"] },
  "buenos-aires-1900": { woman: ["rn:58", "c-ba-1900:23"], man: ["c-ba-1900:16", "c-ba-1900:19"], street: ["c-ba-1900:18", "c-ba-1900:14", "c-ba-1900:22"],
    interior: ["c-ba-1900:24", "c-ba-1900:25", "rn:71"], canvas: ["rn:75", "rn:77"] },
  "buenos-aires-1925": { woman: ["c-ba-1925:9", "rn:81"], man: ["c-ba-1925:2", "c-ba-1925:4"], street: ["rn:87", "c-ba-1925:10", "c-ba-1925:0"],
    interior: ["c-ba-1925:11", "c-ba-1925:15"] },
  "buenos-aires-1966": { woman: ["rn:97", "rn:98"], man: ["rn:102"], street: ["c-ba-1966:2", "c-ba-1966:3", "rn:104"],
    interior: ["c-ba-1966:0", "rn:109"], canvas: ["rn:112", "rn:110"] },
  "cairo-1900": { woman: ["rn:116"], street: ["rn:124", "rn:115", "c-cairo-1900:20"], interior: ["rn:126", "rn:127", "c-cairo-1900:11"],
    canvas: ["rn:132", "rn:129", "rn:130"] },
  "cairo-1925": { woman: ["rn:135"], street: ["rn:144", "c-cairo-1925:0"], interior: ["rn:146", "rn:148"], canvas: ["rn:150", "rn:151"] },
  "cairo-1966": { street: ["rn:155", "rn:154"] },
});
module.exports = P;
