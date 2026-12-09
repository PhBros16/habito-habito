"""Contact sheet de quadros ao longo do tempo para ver movimento quebrado. Uso: python3 -I tests/frames.py chave [ms_entre_quadros] [n]"""
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
key=sys.argv[1]; gap=int(sys.argv[2]) if len(sys.argv)>2 else 90; n=int(sys.argv[3]) if len(sys.argv)>3 else 10
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":700,"height":1400},device_scale_factor=3)
    pg=ctx.new_page(); pg.goto("http://localhost:3111/lab"); pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const el=document.querySelector('input[type=range]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(el,'0.5');el.dispatchEvent(new Event('input',{bubbles:true}))})()")
    pg.wait_for_timeout(1500)
    card=pg.locator(f'[data-visual="{key}"] svg').first
    shots=[]
    for i in range(n):
        path=f"/tmp/enso-shots/lab/f{i}.png"; card.screenshot(path=path); shots.append(Image.open(path)); pg.wait_for_timeout(gap)
    b.close()
w,h=shots[0].size; cols=5; rows=(n+cols-1)//cols
o=Image.new("RGB",(w*cols,h*rows),"white")
for i,s in enumerate(shots): o.paste(s,((i%cols)*w,(i//cols)*h))
o.save(f"/tmp/enso-shots/lab/frames-{key}.png"); print(o.size)
