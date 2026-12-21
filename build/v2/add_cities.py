import urllib.parse, json
p = 'build/template.html'
s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

rep('"Chișinău": [47.01, 28.86] };', '"Chișinău": [47.01, 28.86],\n  "Athens": [37.98, 23.73], "St. Petersburg": [59.94, 30.31], "Shanghai": [31.23, 121.47], "Mumbai": [19.08, 72.88], "Mexico City": [19.43, -99.13], "Rio de Janeiro": [-22.91, -43.17], "Baghdad": [33.31, 44.36] };')
rep('"Moscow": "ru", "Chișinău": "ro" };', '"Moscow": "ru", "Chișinău": "ro",\n  "Athens": "el", "St. Petersburg": "ru", "Shanghai": "zh", "Mumbai": "mr", "Mexico City": "es", "Rio de Janeiro": "pt", "Baghdad": "ar" };')
rep('"Constantinople": "Konstantinopel", "Roma": "Roma" };', '"Constantinople": "Konstantinopel", "Roma": "Roma",\n  "Athens": "Athen", "St. Petersburg": "Sankt Petersburg", "Mexico City": "Mexiko-Stadt", "Baghdad": "Bagdad" };')
rep('const SELF = { "Tokyo": "東京", "Cairo": "القاهرة", "Moscow": "Москва" };', 'const SELF = { "Tokyo": "東京", "Cairo": "القاهرة", "Moscow": "Москва", "Athens": "Αθήνα", "St. Petersburg": "Санкт-Петербург", "Shanghai": "上海", "Mumbai": "मुंबई", "Baghdad": "بغداد" };')

M = {
    'athens': "<path d='M4 60V4h56v48H20V20h24v16H32'/>",
    'st-petersburg': "<path d='M32 2v26M27 28h10v34H27zM0 54h64M6 54q26-34 52 0'/>",
    'shanghai': "<path d='M2 2h60v60H2zM18 2v60M46 2v60M2 32h60M18 18h28v28H18z'/>",
    'mumbai': "<path d='M8 64V32a24 24 0 0 1 48 0v32M20 64V36a12 12 0 0 1 24 0v28'/>",
    'mexico-city': "<path d='M0 48h16V32h16V16h16V0M16 64V48h16V32h16V16h16'/>",
    'rio-de-janeiro': "<path d='M0 20c16 0 16 24 32 24s16-24 32-24M0 -4c16 0 16 24 32 24s16-24 32-24M0 44c16 0 16 24 32 24s16-24 32-24'/>",
    'baghdad': "<circle cx='32' cy='32' r='16'/><path d='M32 10l6 16 16 6-16 6-6 16-6-16-16-6 16-6z'/>",
}
css = ''
for k, v in M.items():
    svg = "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' fill='none' stroke='white' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>" + v + "</svg>"
    css += '  .ct-%s { --motif: url("data:image/svg+xml,%s"); }\n' % (k, urllib.parse.quote(svg, safe="=:/,'-. "))
i = s.index('  .ct-chisinau {'); j = s.index('\n', i) + 1
s = s[:j] + css + s[j:]
open(p, 'w', encoding='utf-8').write(s)

h = 'build/v2/hand.json'
H = json.load(open(h, encoding='utf-8'))
H.setdefault('Athens|400 BC', {})['theme'] = 'classical'
json.dump(H, open(h, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok')
