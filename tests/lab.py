"""Fotografa cada visual na galeria /lab. Uso: python3 -I tests/lab.py [chave ...] (com next start -p 3111)"""
import sys, os
from playwright.sync_api import sync_playwright
OUT="/tmp/enso-shots/lab/"; os.makedirs(OUT,exist_ok=True)
keys=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":700,"height":1400},device_scale_factor=2,color_scheme="light")
    pg=ctx.new_page(); pg.goto("http://localhost:3111/lab"); pg.wait_for_timeout(1500)
    for f in (0.0,0.5,1.0):
        pg.evaluate(f"(()=>{{const el=document.querySelector('input[type=range]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(el,'{f}');el.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
        pg.wait_for_timeout(1400)
        for k in keys:
            pg.locator(f'[data-visual="{k}"]').screenshot(path=f"{OUT}{k}-{int(f*100)}.png")
    b.close()
