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
    hhmm=pg.evaluate("(()=>{const d=new Date(Date.now()-60000);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')})()")
    pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(600)
    pg.get_by_text("Criar o meu").click(); pg.wait_for_timeout(600)
    dlg().get_by_placeholder("Ex.: Caminhar").fill("Alongar")
    dlg().get_by_text("Mais opções").click(); pg.wait_for_timeout(500)
    dlg().get_by_text("Lembrar de mim").click()
    dlg().get_by_label("Horário do lembrete").fill(hhmm)
    dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(1500)
    ok("Hora de: Alongar" in pg.inner_text("body"),"aviso no app aparece quando o horário passou")
    pg.screenshot(path=S+"l1.png")
    # não repete no mesmo dia
    pg.wait_for_timeout(4000); pg.reload(); pg.wait_for_timeout(2500)
    ok("Hora de: Alongar" not in pg.inner_text("body"),"não repete o aviso no mesmo dia")
    # ics nos ajustes
    pg.get_by_role("button",name="Ajustes").click(); pg.wait_for_timeout(700)
    txt=dlg().inner_text(); print(txt[-500:])
    with pg.expect_download() as d: dlg().get_by_text("calendário",exact=False).first.click()
    f=d.value.path(); ics=open(f).read(); print(ics[:400])
    ok("BEGIN:VEVENT" in ics and "RRULE:FREQ=DAILY" in ics and "BEGIN:VALARM" in ics,"arquivo .ics válido com alarme")
    b.close(); print(errs, fails)
