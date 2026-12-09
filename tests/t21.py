"""Calendário: lembretes de hábito e horários do Organizador saem no .ics."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR",accept_downloads=True)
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
    dlg=lambda: pg.locator("[role=dialog]")
    pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(700)
    pg.get_by_role("button",name="Montar a minha semana").click(); pg.wait_for_timeout(600)
    dlg().get_by_label("Segunda",exact=True).fill("Inglês, SQL"); dlg().get_by_label("Quarta",exact=True).fill("Inglês")
    dlg().get_by_role("button",name="Salvar a semana").click(); pg.wait_for_timeout(700)
    pg.get_by_role("tab",name="Segunda").click(); pg.wait_for_timeout(300)
    pg.get_by_role("button",name="Editar",exact=True).click(); pg.wait_for_timeout(300)
    pg.get_by_label("Horário de Inglês").fill("07:30"); pg.wait_for_timeout(400)
    pg.get_by_role("button",name="Pronto",exact=True).click()
    pg.get_by_role("button",name="Hoje").click(); pg.wait_for_timeout(600)
    pg.get_by_role("button",name="Ajustes").click(); pg.wait_for_timeout(800)
    btn=dlg().get_by_role("button",name="Levar lembretes e horários")
    ok(btn.is_enabled(),"botão do calendário habilita só com horário do organizador")
    with pg.expect_download() as d: btn.click()
    path=d.value.path(); txt=open(path).read()
    ok("SUMMARY:Inglês" in txt,"evento do Inglês no .ics")
    ok("BYDAY=MO,WE" in txt,"repete segunda e quarta")
    ok("SQL" not in txt,"afazer sem horário não entra")
    ok("DTSTART:" in txt and "T073000" in txt,"hora 07:30")
    ok(not errs,f"sem erros de JS {errs[:1]}")
    b.close()
print("FALHAS:",fails or "nenhuma")
raise SystemExit(1 if fails else 0)
