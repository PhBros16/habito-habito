from playwright.sync_api import sync_playwright
S="/tmp/enso-shots/"
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR")
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1200)
    ov=pg.locator("div.fixed.z-50").first
    def main(): return ov.locator("button:visible").last
    main().click(); pg.wait_for_timeout(700); main().click(); pg.wait_for_timeout(1200)
    ov.get_by_role("button",name="Estudar e ter foco").click(); main().click(); pg.wait_for_timeout(700)
    ov.locator("button",has_text="termina o que começa").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_text("De manhã").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_role("button",name="Ler uma página").click(); main().click(); pg.wait_for_timeout(1500)
    ok("Ler uma página" in pg.inner_text("body"),"primeiro hábito criado pelo onboarding")



    cdp=ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate",{"rate":4})
    def dlg(): return pg.locator("[role=dialog]")
    pg.evaluate("""window.__d=[];(function f(t){if(window.__l)window.__d.push(t-window.__l);window.__l=t;requestAnimationFrame(f)})(performance.now())""")
    def measure(label,action):
        pg.evaluate("window.__d=[]"); action(); pg.wait_for_timeout(900)
        d=pg.evaluate("window.__d"); worst=max(d) if d else 0; slow=sum(1 for x in d if x>34)
        print(f"{label}: frames={len(d)} pior={worst:.0f}ms lentos(>34ms)={slow}")
        return slow
    measure("abrir Novo",lambda: pg.get_by_role("button",name="Novo",exact=False).first.click())
    measure("fechar",lambda: pg.get_by_role("button",name="Fechar").last.click())
    measure("abrir Som",lambda: pg.get_by_role("button",name="Som ambiente").click())
    measure("fechar",lambda: pg.get_by_role("button",name="Fechar").last.click())
    measure("aba Aprender",lambda: pg.get_by_role("button",name="Aprender").click())
    measure("aba Semana",lambda: pg.get_by_role("button",name="Semana",exact=True).click())
    measure("aba Hoje",lambda: pg.get_by_role("button",name="Hoje").click())
    b.close(); print(errs)
