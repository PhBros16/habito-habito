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


    def dlg(): return pg.locator("[role=dialog]")
    dow=pg.evaluate("new Date().getDay()")
    pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(600)
    pg.get_by_text("Criar o meu").click(); pg.wait_for_timeout(600)
    dlg().get_by_placeholder("Ex.: Caminhar").fill("Academia")
    dlg().get_by_role("button",name="Dias fixos").click(); pg.wait_for_timeout(400)
    dlg().get_by_role("button",name="Todos",exact=True).click()
    names=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"]
    dlg().get_by_role("button",name=names[dow],exact=False).click()
    dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(1000)
    body=pg.inner_text("main")
    ok("Academia" not in body.split("descansa")[0] if "descansa" in body else False,"hábito de folga não aparece hoje")
    ok("1 hábito descansa hoje" in body,"aviso de descanso")
    pg.get_by_text("1 hábito descansa hoje").click(); pg.wait_for_timeout(600)
    ok("Academia" in pg.inner_text("main"),"ver mostra o hábito de folga")
    pg.screenshot(path=S+"d1.png")
    b.close(); print(errs, fails)
