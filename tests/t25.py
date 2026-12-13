"""Aprender -> app: 'Pôr em prática' (Organizador e hábito com desafio de 7 dias)."""
import re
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
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(1000)
    pg.get_by_text("Sono: a base de tudo",exact=False).first.click() if pg.get_by_text("Sono: a base de tudo",exact=False).count() else pg.locator("button",has_text="sono").first.click()
    pg.wait_for_timeout(900)
    pr=dlg().locator("section[aria-label='Pôr em prática']")
    ok(pr.count()==1,"o guia termina com 'Pôr em prática'")
    head=pr.locator("h3").inner_text(); print("  ->",head)
    name=re.search(r"“(.+)”",head).group(1)
    ok(head.startswith("Comece com"),"hábito ainda não existe: 'Comece com …'")
    pr.get_by_role("button",name="Pôr na minha semana").click(); pg.wait_for_timeout(400)
    ok(pr.get_by_role("button",name="Seg").get_attribute("aria-pressed")=="true" and pr.get_by_role("button",name="Sáb").get_attribute("aria-pressed")=="false","dias úteis marcados por padrão")
    pr.get_by_role("button",name="Sáb").click(); pg.wait_for_timeout(200)
    pr.get_by_role("button",name="Adicionar ao Organizador").click(); pg.wait_for_timeout(1200)
    body=pg.inner_text("body")
    ok("entrou na sua semana" in body,"toast confirma que entrou na semana")
    ok(pg.get_by_role("button",name="Semana",exact=True).get_attribute("aria-current")=="page","leva para a aba Semana")
    ok(name.lower() in body.lower(),f"'{name}' aparece no Organizador")
    # volta ao guia e cria com desafio
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(1000)
    pg.get_by_text("Sono: a base de tudo",exact=False).first.click() if pg.get_by_text("Sono: a base de tudo",exact=False).count() else pg.locator("button",has_text="sono").first.click()
    pg.wait_for_timeout(900)
    dlg().locator("section[aria-label='Pôr em prática']").get_by_role("button",name="Com desafio de 7 dias").click(); pg.wait_for_timeout(900)
    dlg().get_by_role("button",name="Mais opções").click(); pg.wait_for_timeout(500)
    ok(dlg().get_by_role("button",name="7 dias",exact=True).get_attribute("aria-pressed")=="true","formulário abre com '7 dias' já marcado")
    dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(1200)
    card=pg.locator("article",has_text=name)
    ok("Desafio · 0 de 7 dias" in card.inner_text(),"o hábito nasce com 'Desafio · 0 de 7 dias'")
    # agora o guia avisa que já tem o hábito
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(1000)
    pg.get_by_text("Sono: a base de tudo",exact=False).first.click() if pg.get_by_text("Sono: a base de tudo",exact=False).count() else pg.locator("button",has_text="sono").first.click()
    pg.wait_for_timeout(900)
    pr=dlg().locator("section[aria-label='Pôr em prática']")
    ok(pr.locator("h3").inner_text().startswith("Você já tem"),"com o hábito criado: 'Você já tem …'")
    ok(pr.get_by_role("button",name="Criar o hábito").count()==0,"não oferece duplicar o hábito")
    ok(not errs,f"sem erros de página {errs[:1]}")
    b.close()
print("FALHAS:",fails)
