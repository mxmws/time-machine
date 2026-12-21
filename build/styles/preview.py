"""Use real pictures and the local file entry points for the design review."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[2]
themes = ('sunroom','nocturne','pinewood')
with sync_playwright() as pw:
 br = pw.chromium.launch()
 for arg in sys.argv[1:] or themes:
  theme,slug,lang,size = (arg+'::::').split(':')[:4]
  lang=lang or 'en'
  w,h=map(int,(size or '1440x900').split('x'))
  page=br.new_page(viewport={'width':w,'height':h},timezone_id='Europe/Berlin',has_touch=w<900)
  page.on('pageerror',lambda e: print('ERROR',e))
  page.on('console',lambda msg: print(msg.text[:110]) if msg.type=='error' else None)
  page.goto((base/'styles'/(theme+'.html')).as_uri()+'?lang='+lang+'#'+slug,wait_until='domcontentloaded')
  page.wait_for_function('!!document.querySelector(".pile")',timeout=7000)
  page.evaluate('document.fonts.ready')
  page.wait_for_function("[...document.querySelectorAll('.piece img')].every(im => im.classList.contains('ok') && im.naturalWidth)",timeout=16000)
  page.wait_for_timeout(1250)
  print(theme,lang,page.evaluate('''() => [slug(current),document.querySelectorAll('.piece').length,document.querySelectorAll('img.ok').length, Object.keys(CAPS.en.w).length, Object.values(PERIODS).length]'''))
  dest=theme+('-'+slug if slug else '')+('-'+lang if lang!='en' else '')+('-'+size if size else '')+'.jpg'
  page.screenshot(path=str(base/'styles/previews'/dest),quality=94)
  page.close()
 br.close()
