"""Local smoke check for switching, tuning, and exporting Atlas scenes."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parents[2]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":1440,"height":900}, timezone_id='Europe/Berlin')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: errors.append(r.url) if '/art/' in r.url and r.url.endswith('webp') else None)
    page.set_default_timeout(8000)
    page.goto((base/'styles/examples.html').as_uri()+'?lang=en')
    assert page.evaluate('document.images.length===9 && [...document.images].every(i=>i.naturalWidth)')
    page.screenshot(path=str(base/'styles/previews/scenes.jpg'),quality=92)
    page.locator('.grid a').first.click()
    def loaded(key):
        page.wait_for_function('key=>window.Atlas?.current?.id===key && !busy && document.querySelectorAll("canvas").length===1',arg=key)
        page.evaluate('document.fonts.ready')
    loaded('paris-1900s')
    page.locator('#tune').click()
    page.locator('input[name=night]').fill('90')
    page.wait_for_function('document.documentElement.dataset.light==="night"')
    page.locator('#studio select[name=design]').select_option('glass')
    page.wait_for_function('document.documentElement.dataset.design==="glass"')
    page.wait_for_timeout(500)
    page.screenshot(path=str(base/'build/styles/atlas-editor.jpg'),quality=91)
    with page.expect_download() as save:
        page.locator('#saveScenes').click()
    patch=json.loads(save.value.path().read_text(encoding="utf-8"))
    assert patch['paris-1900s']['night']==90 and patch['paris-1900s']['design']=='glass'
    page.locator('#dismiss').click()
    page.locator('#sampleNext').click()
    loaded('paris-1920s')
    page.locator('#sampleBack').click()
    loaded('paris-1900s')
    assert page.evaluate('Atlas.current.v.night')==90
    page.locator('#tune').click()
    page.locator('#restore').click()
    assert page.evaluate('Atlas.current.v.night')==5
    page.keyboard.press('Escape')
    page.locator('#later').click()
    loaded('paris-1910s')
    page.locator('.nav.nw').click()
    page.wait_for_function('!busy && current.place!=="Paris" && !$map.classList.contains("moving")')
    page.select_option('#langsel','de')
    page.wait_for_function('document.documentElement.lang==="de"')
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_function('document.querySelector(".board.tall") && document.querySelector("canvas").width < document.querySelector("canvas").height')
    assert not errors,errors
    print("Scene gallery, mood changes, export, reset, year, city, language, phone resize passed.")
    browser.close()
