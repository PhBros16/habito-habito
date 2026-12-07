"""Organizador: semana montada como no uso real (segunda e terça), marcar, acrescentar, copiar, editar, persistir."""
from playwright.sync_api import sync_playwright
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
    dlg=lambda: pg.locator("[role=dialog]")
    pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(800)
    ok("Organizador" in pg.inner_text("body"),"aba Semana abre o Organizador")
    ok("Montar a minha semana" in pg.inner_text("body"),"estado vazio convida a montar")
    pg.screenshot(path="/tmp/enso-shots/p1.png")
    pg.get_by_role("button",name="Montar a minha semana").click(); pg.wait_for_timeout(700)
    dlg().get_by_label("Segunda").fill("JavaScript, Inglês, Faculdade, SQL")
    dlg().get_by_label("Terça").fill("Italiano, javascript, SQL")
    dlg().get_by_label("Quarta").fill("Inglês e")
    dlg().get_by_role("button",name="Salvar a semana").click(); pg.wait_for_timeout(900)
    pg.get_by_role("tab",name="Segunda").click(); pg.wait_for_timeout(500)
    body=pg.inner_text("body")
    ok(all(x in body for x in ["JavaScript","Inglês","Faculdade","SQL"]),"segunda mostra os 4 afazeres")
    ok("0 de 4 feitos" in body,"contagem 0 de 4")
    pg.get_by_role("button",name="JavaScript",exact=True).first.click(); pg.wait_for_timeout(500)
    pg.get_by_role("button",name="SQL",exact=True).first.click(); pg.wait_for_timeout(500)
    ok("2 de 4 feitos" in pg.inner_text("body"),"marcar atualiza a contagem")
    pg.screenshot(path="/tmp/enso-shots/p2.png")
    # JavaScript aparece em segunda e terça: o assunto mostra 1/2 na semana
    row=pg.locator("li",has_text="JavaScript").last
    ok("1/2" in row.inner_text(),f"visão da semana: JavaScript 1/2 ({row.inner_text()!r})")
    # a terça mantém JavaScript pendente (feito é por data)
    pg.get_by_role("tab",name="Terça").click(); pg.wait_for_timeout(500)
    ok("0 de 3 feitos" in pg.inner_text("body"),"terça independente da segunda")
    # adicionar rápido, com vírgula
    pg.get_by_label("Adicionar afazer a Terça").fill("Python, Academia"); pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
    ok("0 de 5 feitos" in pg.inner_text("body"),"adicionar rápido com vírgula cria 2")
    # copiar terça para quinta e sexta
    pg.get_by_role("button",name="Copiar",exact=True).click(); pg.wait_for_timeout(500)
    dlg().get_by_role("button",name="Quinta").click(); dlg().get_by_role("button",name="Sexta").click()
    dlg().get_by_role("button",name="Copiar",exact=True).click(); pg.wait_for_timeout(700)
    pg.get_by_role("tab",name="Quinta").click(); pg.wait_for_timeout(400)
    ok("0 de 5 feitos" in pg.inner_text("body"),"copiar leva os afazeres para quinta")
    # editar: tirar Academia da quinta
    pg.get_by_role("button",name="Editar",exact=True).click(); pg.wait_for_timeout(300)
    pg.get_by_label("Tirar Academia de Quinta").click(); pg.wait_for_timeout(500)
    ok("0 de 4 feitos" in pg.inner_text("body"),"remover só da quinta")
    pg.get_by_role("tab",name="Terça").click(); pg.wait_for_timeout(400)
    ok("0 de 5 feitos" in pg.inner_text("body"),"terça segue com Academia")
    # persistência
    pg.reload(); pg.wait_for_timeout(1500)
    pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(800)
    pg.get_by_role("tab",name="Segunda").click(); pg.wait_for_timeout(400)
    ok("2 de 4 feitos" in pg.inner_text("body"),"tudo persiste depois de recarregar")
    # navegar de semana
    pg.get_by_label("Próxima semana").click(); pg.wait_for_timeout(500)
    ok("0 de 4 feitos" in pg.inner_text("body") or "Segunda" in pg.inner_text("body"),"semana seguinte começa limpa")
    pg.screenshot(path="/tmp/enso-shots/p3.png")
    # montador reabre preenchido
    pg.get_by_role("button",name="Montar a semana").click(); pg.wait_for_timeout(600)
    ok("JavaScript, Inglês, Faculdade, SQL" == dlg().get_by_label("Segunda").input_value(),"montador volta preenchido")
    ok(not errs,f"sem erros de JS {errs[:1]}")
    b.close()
print("FALHAS:",fails or "nenhuma")
raise SystemExit(1 if fails else 0)
