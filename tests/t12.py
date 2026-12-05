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
    def add(name,slot,t):
        pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(600)
        pg.get_by_text("Criar o meu").click(); pg.wait_for_timeout(600)
        dlg().get_by_placeholder("Ex.: Caminhar").fill(name)
        dlg().get_by_text("Mais opções").click(); pg.wait_for_timeout(500)
        dlg().get_by_role("button",name=slot).click()
        dlg().get_by_text("Lembrar de mim").click(); dlg().get_by_label("Horário do lembrete").fill(t)
        dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(900)
    add("Tarde cedo","🌅 Manhã","09:00"); add("Cedinho","🌅 Manhã","06:30")
    add("Agora mesmo","🌙 Noite" if pg.evaluate("new Date().getHours()")>=18 else "☀️ Tarde" if pg.evaluate("new Date().getHours()")>=12 else "🌅 Manhã","10:00")
    body=pg.inner_text("main")
    ok(body.index("Cedinho")<body.index("Tarde cedo"),"ordem por horário dentro do momento")
    ok("⏰ 06:30" in body,"horário aparece no cartão")
    mom=pg.evaluate("(()=>{const h=new Date().getHours();return h<12?'Manhã':h<18?'Tarde':'Noite'})()")
    print("momento atual:",mom, "agora" in body)
    ok("agora" in body.lower(),"marca agora no momento atual")
    b.close(); print(errs, fails)
