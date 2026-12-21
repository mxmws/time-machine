// v2: people pile (woman+man), no music, nothing but "people" shows people, period photos for buildings
const fs = require('fs');
const DROP = /Toulouse-Lautrec, At the Moulin|Fernand léger, la lettura|Dame mit Sonnenschirm|Charlotte Cram|Stag at Sharkey|Badende Jungen|Sy von Harden|The Kiss - Gustav|Porträt Emilie|Rose Quartet|Der Zahnarzt|Reiko \(1922\)|Kawabata Masamitsu|Marta Minujin - 1965|Retrospectiva de Antonio Berni|The Scribe by Ludwig|La fumeuse de Haschisch|Mahmoud mokhtar|Studland, the post|Schütten-frankfurter|Carlos Pellegrini en estación|Alfonsina storni cocinando|Albert Einstein in Argentina|Dalila Puzzovio|Woolworth Building word logo|Cairo University new logo|Atget, Men's Fashions|File:Rabanne\.jpg|Go-go boots by Andre|Gracieuse\. Geïllustreerde Aglaja, 1926, aflevering 16, pagina 5|Carruaje de lujo|Gracieuse. Geïllustreerde Aglaja, 1923, aflevering 20, pagina 15-2/;
const ADD = {
  canvas: {
    "london-1900": ["File:Monet Houses of Parliament, Sunset.jpg", "File:Claude Monet - Charing Cross Bridge (Saint Louis).jpg", "File:Claude Monet - The Houses of Parliament, Sunset.jpg"],
    "vienna-1900": ["File:Klimt - The Tall Poplar Trees II, 1900.jpg", "File:Klimt - The Swamp 1900.jpg"],
    "vienna-1925": ["File:Wiener Werkstätte - New Year Greeting - Google Art Project (2744540).jpg", "File:Suppraportenrelief.jpg", "File:Wiener werkstätte, josef hoffman, recipienti in lamiera, 1904-07.JPG"],
    "tokyo-1925": ["File:Snow over Zojoji Temple (Shiba, Tokyo)-IMG 9360.JPG", "File:Kazuma oda, tsukiji (novembre), dalle nuove vedute di tokyo, 1925, litografia.jpg"],
    "tokyo-1966": ["File:Phase—Mother Earth, 1968.jpg"],
    "buenos-aires-1925": ["File:Regreso de la pesca.jpg"],
    "buenos-aires-1966": ["File:\"Sphere rouge\" by Julio Le Parc.jpg", "File:Hypno (45609977785).jpg", "File:Lumière et mouvement à Paris - Flickr - dalbera.jpg"],
    "cairo-1900": ["File:A Mosque in the Saida Zeineb Quarter, Cairo. (1907) - TIMEA.jpg", "File:Palace of Kait Bey (Kaietbai), Cairo. (1907) - TIMEA.jpg"],
    "cairo-1925": ["File:Ernst Koerner Kalifengräber zu Kairo 1923.jpg", "File:Georg Macco In der Moschee Ibrahim Agha - Kairo 1922.jpg"],
  },
};
module.exports = Object.assign(function (out) {
  const books = JSON.parse(fs.readFileSync(__dirname + '/books.json', 'utf8'));
  const bfile = __dirname + '/buildings.json', bld = fs.existsSync(bfile) ? JSON.parse(fs.readFileSync(bfile, 'utf8')) : {};
  for (const per in out) {
    const o = out[per], w = (o.woman || []).filter(f => !DROP.test(f)), m = (o.man || []).filter(f => !DROP.test(f)), people = [];
    for (let i = 0; i < 3; i++) { if (w[i]) people.push(w[i]); if (m[i]) people.push(m[i]); }
    const padd = JSON.parse(fs.readFileSync(__dirname + '/people-add.json', 'utf8'))[per] || [];
    o.people = (per === 'paris-1966' || per === 'berlin-1925') ? [...padd, ...people].slice(0, 3) : [...people, ...padd].slice(0, 3);
    delete o.woman; delete o.man; delete o.sound;
    for (const k in o) if (k !== 'famous') o[k] = o[k].filter(f => !DROP.test(f));
    if (books[per]) o.book = books[per];
    if (bld[per]) o.building = bld[per];
    for (const k in ADD) if (ADD[k][per]) o[k] = [...new Set([...(o[k] || []), ...ADD[k][per]])].slice(0, 3);
  }
  return out;
}, { DROP });
