from playwright.sync_api import sync_playwright
INIT="""Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.__t=setTimeout(()=>{u.onend&&u.onend()},9000)},cancel(){clearTimeout(window.__t)},getVoices:()=>[]}});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};"""

bad=[]
def ok(n,c):
    print("OK  " if c else "FALHA",n)
    if not c: bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},locale="pt-BR",is_mobile=True,has_touch=True)
    ctx.add_init_script(INIT); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1200)
    ov=pg.locator("div.fixed.z-50").first
    def main(): return ov.locator("button:visible").last
    main().click(); pg.wait_for_timeout(700); main().click(); pg.wait_for_timeout(1200)
    ov.get_by_role("button",name="Estudar e ter foco").click(); main().click(); pg.wait_for_timeout(700)
    ov.locator("button",has_text="termina o que começa").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_text("De manhã").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_role("button",name="Ler uma página").click(); main().click(); pg.wait_for_timeout(1500)
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(1000)
    import json
    titles=json.load(open("/tmp/enso-shots/titles.json"))  # gerado por: npx tsx (GUIDES.map(g=>g.title))
    ok("29 guias", len(titles)==29)
    for t in titles:
        pg.locator("input").first.fill(t[:22]); pg.wait_for_timeout(300)
        pg.get_by_text(t).first.click(); pg.wait_for_timeout(600)
        d=pg.locator("[role=dialog] section[aria-label='Aprofundar']")
        txt=d.inner_text().lower() if d.count() else ""
        ok(f"{t}: Aprofundar com exemplo", d.count()==1 and "na prática" in txt)
        pg.locator("[role=dialog] button[aria-label*='echar']").first.click(); pg.wait_for_timeout(500)
        pg.locator("input").first.fill("")
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
