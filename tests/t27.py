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
    pg.locator("section[aria-label='Sua trilha']").get_by_text("Sono: a base de tudo").click(); pg.wait_for_timeout(900)
    d=pg.locator("section[aria-label='Aprofundar']")
    ok("sono tem Aprofundar", d.count()==1)
    ok("2 gravuras no Sono", d.locator("svg[role=img]").count()==2)
    ok("4 seções", d.locator("h4").count()==4)
    pg.locator("[role=dialog] section[aria-label='Ouvir o guia']").get_by_role("button",name="Ouvir o guia").click(); pg.wait_for_timeout(300)
    ok("narração abre", pg.get_by_text("Trecho 1 de").count()>0)
    n=int(pg.get_by_text("Trecho 1 de").inner_text().split()[-1]); ok(f"narração cobre o aprofundar (trechos={n})", n>30)
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
