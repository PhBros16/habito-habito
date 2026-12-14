from playwright.sync_api import sync_playwright
INIT="""Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.__t=setTimeout(()=>{u.onend&&u.onend()},9000)},cancel(){clearTimeout(window.__t)},getVoices:()=>[]}});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};"""

bad=[]
def ok(n,c):
    print("OK  " if c else "FALHA",n)
    if not c: bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},locale="pt-BR",is_mobile=True,has_touch=True)
    ctx.add_init_script(INIT); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1200)
    ov=pg.locator("div.fixed.z-50").first
    def main(): return ov.locator("button:visible").last
    main().click(); pg.wait_for_timeout(700); main().click(); pg.wait_for_timeout(1200)
    ov.get_by_role("button",name="Estudar e ter foco").click(); main().click(); pg.wait_for_timeout(700)
    ov.locator("button",has_text="termina o que começa").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_text("De manhã").click(); main().click(); pg.wait_for_timeout(700)
    ov.get_by_role("button",name="Ler uma página").click(); main().click(); pg.wait_for_timeout(1500)
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(1000)
    pg.locator("section[aria-label='Sua trilha']").get_by_text("Sono: a base de tudo").click(); pg.wait_for_timeout(900)
    f=pg.locator("[role=dialog] section[aria-label='Fixar']")
    f.scroll_into_view_if_needed()
    ok("tem Fixar", f.count()==1)
    ok("1ª pergunta é V/F do mito", "Verdadeiro ou falso" in f.inner_text())
    f.get_by_role("button",name="Verdadeiro",exact=True).click(); pg.wait_for_timeout(200)
    ok("errar mostra explicação", "Quase" in f.inner_text())
    f.get_by_role("button",name="Próxima").click(); pg.wait_for_timeout(200)
    ok("2ª pergunta com 3 passos", f.get_by_role("group").first.locator("button").count()==3)
    # acha a certa: a que tem sr-only
    for k in range(3):
        f.get_by_role("group").first.locator("button").nth(k).click(); pg.wait_for_timeout(150)
        if "Isso" in f.inner_text(): break
        f.get_by_role("button",name="Refazer").count()
        break
    ok("responde e mostra feedback", ("Isso" in f.inner_text()) or ("Quase" in f.inner_text()))
    f.get_by_role("button",name="Ver resultado").click(); pg.wait_for_timeout(200)
    ok("resultado final", "Você acertou" in f.inner_text())
    f.get_by_role("button",name="Refazer").click(); pg.wait_for_timeout(200)
    ok("refazer volta ao início", "Verdadeiro ou falso" in f.inner_text())
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
