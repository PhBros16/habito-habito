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
    pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(600)
    pg.get_by_text("Criar o meu").click(); pg.wait_for_timeout(600)
    dlg().get_by_placeholder("Ex.: Caminhar").fill("Alongar")
    dlg().get_by_text("Mais opções").click(); pg.wait_for_timeout(500)
    dlg().get_by_label("Empilhar depois de").select_option(index=1)
    dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(1200)
    ok("Alongar" in pg.inner_text("body"),"hábito empilhado criado")
    card=pg.locator("article, section").filter(has_text="Ler uma página").last
    pg.get_by_text("Toque no selo para concluir.").first.locator("xpath=preceding::button[1]").click(); pg.wait_for_timeout(1800)
    pg.screenshot(path=S+"s1.png")
    ok("Agora emenda com: Alongar" in pg.inner_text("body"),"aviso do próximo da pilha")
    b.close(); print(errs, fails)
