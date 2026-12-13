"""Digitar um nome sugere o visual certo; a busca filtra a lista de visuais."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
CASES=[("Violão","Música"),("Natação","Nadador"),("Estudar inglês","Caderno"),("Tomar café","Xícara"),("Passear com o cachorro","Patinha"),("Programar","Código"),("Pedalar","Bicicleta"),("Meditar","Zen"),("Comer frutas","Maçã"),("Desenhar","Pintura"),("Corrida","Corredor"),("Caminhar","Caminhante"),("Escovar os dentes","Dente"),("Arrumar a casa","Casa"),("Respirar fundo","Respiração"),("Menos celular","Celular"),("Andar de skate","Skate"),("Ter paciência","Árvore"),("Fazer flexões","Flexão"),("Cozinhar em casa","Panela"),("Ler 10 páginas","Livro")]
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
    pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(600)
    pg.get_by_text("Criar o meu").click(); pg.wait_for_timeout(600)
    dlg().get_by_text("Acumular").click(); pg.wait_for_timeout(400)
    name=dlg().get_by_placeholder("Ex.: Caminhar")
    for typed,expect in CASES:
        name.fill(typed); pg.wait_for_timeout(250)
        txt=dlg().inner_text()
        ok(f"{expect} · sugerido pelo nome" in txt,f"'{typed}' -> {expect}")
    # busca
    dlg().get_by_text("Como ele aparece").click(); pg.wait_for_timeout(500)
    q=dlg().get_by_placeholder("Buscar",exact=False)
    q.fill("violao"); pg.wait_for_timeout(300)
    ok(dlg().locator("button",has_text="Música").count()>=1,"busca 'violao' acha Música")
    ok(dlg().locator("button",has_text="Nadador").count()==0,"busca 'violao' esconde Nadador")
    q.fill("xyzabc"); pg.wait_for_timeout(300)
    ok("Nada específico" in dlg().inner_text(),"busca sem resultado avisa")
    q.fill("")
    dlg().locator("button",has_text="Pintura").first.click(); pg.wait_for_timeout(300)
    ok("Pintura" in dlg().inner_text(),"escolha manual vence a sugestão")
    ok(not errs,f"sem erros de JS {errs[:1]}")
    b.close()
print("FALHAS:",fails or "nenhuma")
raise SystemExit(1 if fails else 0)
