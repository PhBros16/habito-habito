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



    pg.get_by_text("Toque no selo para concluir.").first.locator("xpath=preceding::button[1]").click(); pg.wait_for_timeout(900)
    ok(pg.get_by_role("button",name="Desfazer").count()==1,"pílula Desfazer aparece")
    ok("Mínimo feito" in pg.inner_text("body") or "Toque no selo" not in pg.inner_text("body"),"hábito marcado")
    pg.get_by_role("button",name="Desfazer").click(); pg.wait_for_timeout(900)
    ok("Toque no selo para concluir." in pg.inner_text("body"),"desfazer volta ao estado anterior")
    pg.get_by_text("Toque no selo para concluir.").first.locator("xpath=preceding::button[1]").click(); pg.wait_for_timeout(6500)
    ok(pg.get_by_role("button",name="Desfazer").count()==0,"pílula some sozinha")
    pg.screenshot(path=S+"u1.png")
    b.close(); print(errs, fails)
