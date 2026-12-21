import json, shutil
P = 'build/v2/'
shutil.copy(P + 'boards.js', P + 'boards.before-new7.js')
s = open(P + 'boards.js', encoding='utf-8').read()
D = ["1900s", "1910s", "1920s", "1930s", "1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"]

# (place, [(year, title, alias, title_de)])
NEW = [
 ("Berlin", [("1800", "Enlightenment Berlin", None, "Berlin der Aufklärung")]),
 ("Prague", [("1600", "Rudolfine Prague", None, "Rudolfinisches Prag")]),
 ("Moscow", [("1800", "Before the Fire", None, "Vor dem Brand")]),
 ("Madrid", [("1650", "Velázquez's Madrid", None, "Madrid des Velázquez")]),
 ("New York", [("1850", "Gaslight New York", None, "New York im Gaslicht")]),
 ("Buenos Aires", [("1850", "Rosas's Buenos Aires", None, "Buenos Aires unter Rosas")]),
 ("Athens", [("400 BC", "Pericles' Athens", None, "Athen des Perikles"), ("1850", "Othonian Athens", None, "Athen unter König Otto")] + list(zip(D, [
   "Royal Athens", "Balkan Wars & Schism", "Refugees from Asia Minor", "The Metaxas Years", "Occupation & Famine", "Rebuilding Athens",
   "Polykatoikia Boom", "Junta & Metapolitefsi", "PASOK Athens", "Pre-Olympic Athens", "Olympic Athens", "Crisis Athens", "Athens Now"], [None] * 13, [
   "Königliches Athen", "Balkankriege & Spaltung", "Flüchtlinge aus Kleinasien", "Die Metaxas-Jahre", "Besatzung & Hunger", "Wiederaufbau Athens",
   "Polykatoikia-Boom", "Junta & Metapolitefsi", "PASOK-Athen", "Vor-olympisches Athen", "Olympisches Athen", "Athen in der Krise", "Athen heute"]))),
 ("St. Petersburg", [("1800", "Imperial Petersburg", None, "Kaiserliches Petersburg")] + list(zip(D, [
   "Silver Age Petersburg", "Petrograd in Revolution", "Leningrad Avant-Garde", "Kirov's Leningrad", "The Siege", "Postwar Leningrad",
   "Leningrad Thaw", "Underground Leningrad", "Leningrad Rock", "Bandit Petersburg", "Tercentenary Petersburg", "White Nights & Lakhta", "Petersburg Now"],
   [None, "Petrograd", "Leningrad", "Leningrad", "Leningrad", "Leningrad", "Leningrad", "Leningrad", "Leningrad", None, None, None, None], [
   "Petersburg im Silbernen Zeitalter", "Petrograd in der Revolution", "Leningrader Avantgarde", "Kirows Leningrad", "Die Blockade", "Leningrad nach dem Krieg",
   "Leningrader Tauwetter", "Leningrader Untergrund", "Leningrader Rock", "Banditen-Petersburg", "Petersburg zum 300.", "Weiße Nächte & Lachta", "Petersburg heute"]))),
 ("Shanghai", [("1850", "Treaty Port Shanghai", None, "Vertragshafen Shanghai")] + list(zip(D, [
   "The Bund Rises", "Republican Shanghai", "Paris of the East", "Art Deco Shanghai", "Occupied Shanghai", "People's Shanghai",
   "Cultural Revolution", "Mao Suits & Bicycles", "Opening Up", "Pudong Rising", "Expo Shanghai", "Megacity", "Shanghai Now"], [None] * 13, [
   "Der Bund entsteht", "Republikanisches Shanghai", "Paris des Ostens", "Art-déco-Shanghai", "Besetztes Shanghai", "Shanghai des Volkes",
   "Kulturrevolution", "Mao-Anzüge & Fahrräder", "Öffnung", "Pudong wächst", "Expo-Shanghai", "Megastadt", "Shanghai heute"]))),
 ("Mumbai", [("1850", "Company Bombay", "Bombay", "Bombay der Kompanie")] + list(zip(D, [
   "Gothic Bombay", "Gateway of India", "Swadeshi Bombay", "Art Deco Bombay", "Quit India", "Golden Age of Hindi Film",
   "Mill City", "Angry Young Man", "Mill Strikes", "Becoming Mumbai", "Maximum City", "Sea Link Mumbai", "Mumbai Now"],
   ["Bombay"] * 9 + [None] * 4, [
   "Gotisches Bombay", "Gateway of India", "Swadeshi-Bombay", "Art-déco-Bombay", "Quit India", "Goldenes Zeitalter des Hindi-Films",
   "Stadt der Spinnereien", "Angry Young Man", "Streik in den Spinnereien", "Aus Bombay wird Mumbai", "Maximum City", "Mumbai der Sea Link", "Mumbai heute"]))),
 ("Mexico City", [("1500", "Tenochtitlan", "Tenochtitlan", "Tenochtitlan")] + list(zip(D, [
   "Porfirian Mexico City", "Revolution", "The Muralists", "Cárdenas Years", "Golden Age of Cinema", "University City",
   "Olympic Mexico", "The Metro Era", "Earthquake", "NAFTA City", "Reforma Towers", "CDMX", "Mexico City Now"], [None] * 13, [
   "Mexiko-Stadt unter Porfirio Díaz", "Revolution", "Die Muralisten", "Die Cárdenas-Jahre", "Goldenes Zeitalter des Kinos", "Ciudad Universitaria",
   "Olympisches Mexiko", "Die Metro-Ära", "Das Erdbeben", "NAFTA-Stadt", "Türme an der Reforma", "CDMX", "Mexiko-Stadt heute"]))),
 ("Rio de Janeiro", [("1850", "Imperial Rio", None, "Kaiserliches Rio")] + list(zip(D, [
   "Pereira Passos", "Belle Époque Rio", "Copacabana Palace", "Samba Schools", "Carmen Miranda's Rio", "Bossa Nova",
   "The Capital Moves", "Disco & Dictatorship", "Rock in Rio", "Earth Summit Rio", "Favela Funk", "Olympic Rio", "Rio Now"], [None] * 13, [
   "Pereira Passos", "Rio der Belle Époque", "Copacabana Palace", "Sambaschulen", "Rio der Carmen Miranda", "Bossa Nova",
   "Die Hauptstadt zieht um", "Disco & Diktatur", "Rock in Rio", "Rio des Erdgipfels", "Favela-Funk", "Olympisches Rio", "Rio heute"]))),
 ("Baghdad", [("800", "Harun al-Rashid's Baghdad", None, "Bagdad des Harun ar-Raschid")]),
]

lines, de = [], []
for place, items in NEW:
    rows = []
    for y, t, a, tde in items:
        rows.append([y, t, a] if a else [y, t])
        de.append('%s: %s' % (json.dumps(t, ensure_ascii=False), json.dumps(tde, ensure_ascii=False)))
    lines.append('  ...some(%s, %s),' % (json.dumps(place, ensure_ascii=False), json.dumps(rows, ensure_ascii=False)))

anchor = '\n];\n\n// German titles'
assert anchor in s
s = s.replace(anchor, '\n' + '\n'.join(lines) + anchor, 1)
end = '\n};\nmodule.exports.forEach'
assert end in s
s = s.replace(end, ',\n  ' + ',\n  '.join(de) + end, 1)
open(P + 'boards.js', 'w', encoding='utf-8').write(s)

# plan for the prefetch script
QID = {"Berlin": "Q64", "Prague": "Q1085", "Moscow": "Q649", "Madrid": "Q2807", "New York": "Q60", "Buenos Aires": "Q1486", "Athens": "Q1524",
       "St. Petersburg": "Q656", "Shanghai": "Q8686", "Mumbai": "Q1156", "Mexico City": "Q1489", "Rio de Janeiro": "Q8678", "Baghdad": "Q1530"}
CN = {"St. Petersburg": "Saint Petersburg"}   # Commons category name
import unicodedata, re
def slug(p, y): return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', p + '-' + y).encode('ascii', 'ignore').decode().lower())
plan = []
for place, items in NEW:
    for y, t, a, tde in items:
        e = {"slug": slug(place, y), "city": CN.get(place, place), "qid": QID[place], "title": t}
        if y.endswith('s'): e["decade"] = int(y[:-1])
        else:
            n = -int(y.split()[0]) if 'BC' in y else int(y)
            e["year"] = n
        if a: e["alias"] = a
        plan.append(e)
json.dump(plan, open(P + 'plan-new.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(plan), 'boards added')
