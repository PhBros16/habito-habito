"""Organizador: horário ordena o dia; cartão de hoje na tela principal marca e sincroniza com a aba Semana."""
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
    ok("No organizador hoje" not in pg.inner_text("body"),"sem planejamento, o cartão de hoje não aparece")
    dlg=lambda: pg.locator("[role=dialog]")
    pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(700)
    pg.get_by_role("button",name="Montar a minha semana").click(); pg.wait_for_timeout(600)
    for d in ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"]:
        dlg().get_by_label(d,exact=True).fill("Estudar SQL, Inglês, Faculdade")
    dlg().get_by_role("button",name="Salvar a semana").click(); pg.wait_for_timeout(800)
    pg.get_by_role("button",name="Editar",exact=True).click(); pg.wait_for_timeout(300)
    pg.get_by_label("Horário de Inglês").fill("07:30")
    pg.get_by_label("Horário de Faculdade").fill("19:00"); pg.wait_for_timeout(400)
    pg.get_by_role("button",name="Pronto",exact=True).click(); pg.wait_for_timeout(500)
    items=pg.locator("section[aria-label] ul li button[aria-pressed]").all_inner_texts()
    print(items)
    ok(items[0].strip().endswith("Inglês") and "07:30" in items[0],"com horário vem primeiro (Inglês 07:30)")
    ok("Faculdade" in items[1] and "19:00" in items[1],"depois Faculdade 19:00")
    ok("Estudar SQL" in items[2],"sem horário vai para o fim")
    # cartão na tela Hoje
    pg.get_by_role("button",name="Hoje").click(); pg.wait_for_timeout(900)
    card=pg.locator("section[aria-label='Organizador de hoje']")
    ok(card.count()==1,"cartão do organizador aparece em Hoje")
    ok("0 de 3 feitos" in card.inner_text(),"0 de 3")
    card.get_by_role("button",name="Inglês").click(); pg.wait_for_timeout(500)
    ok("1 de 3 feitos" in card.inner_text(),"marcar no cartão atualiza")
    pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(700)
    ok("1 de 3 feitos" in pg.inner_text("body"),"a aba Semana reflete o que foi marcado em Hoje")
    pg.screenshot(path="/tmp/enso-shots/p4.png")
    pg.get_by_role("button",name="Hoje").click(); pg.wait_for_timeout(700)
    pg.screenshot(path="/tmp/enso-shots/p5.png")
    ok(not errs,f"sem erros de JS {errs[:1]}")
    b.close()
print("FALHAS:",fails or "nenhuma")
raise SystemExit(1 if fails else 0)
