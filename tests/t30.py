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
    CASES=[("Como melhorar a memória",2),("A neurociência do aprendizado",1),("O que são e onde ficam",1),("O cérebro tenta prever",1),("Do aprendiz ao fazedor",0),("Como o cérebro muda",0),("Como aprender a gostar",0)]
    for t,figs in CASES:
        pg.locator("input").first.fill(t); pg.wait_for_timeout(400)
        pg.get_by_text(t).first.click(); pg.wait_for_timeout(800)
        d=pg.locator("[role=dialog] section[aria-label='Aprofundar']")
        ok(f"{t}: tem Aprofundar", d.count()==1)
        ok(f"{t}: {figs} gravura(s)", d.locator("svg[role=img]").count()==figs)
        ok(f"{t}: exemplo prático", "na prática" in d.inner_text().lower())
        pg.locator("[role=dialog] button[aria-label*='echar']").first.click(); pg.wait_for_timeout(600)
        pg.locator("input").first.fill("")
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
