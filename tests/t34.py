from playwright.sync_api import sync_playwright
INIT="""Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.__voice=u.voice&&u.voice.voiceURI;window.__t=setTimeout(()=>{u.onend&&u.onend()},9000)},cancel(){clearTimeout(window.__t)},getVoices:()=>[{name:'Luciana',lang:'pt-BR',voiceURI:'com.apple.voice.compact.pt-BR.Luciana'},{name:'Luciana',lang:'pt-BR',voiceURI:'com.apple.voice.enhanced.pt-BR.Luciana'},{name:'Luciana',lang:'pt-BR',voiceURI:'com.apple.voice.premium.pt-BR.Luciana'},{name:'Luciana',lang:'pt_BR',voiceURI:'com.apple.voice.compact.pt_BR.Luciana2'},{name:'Joana',lang:'pt-PT',voiceURI:'com.apple.voice.compact.pt-PT.Joana'},{name:'Joana',lang:'pt-PT',voiceURI:'com.apple.voice.enhanced.pt-PT.Joana'},{name:'Felipe (Aprimorada)',lang:'pt-BR',voiceURI:'com.apple.voice.enhanced.pt-BR.Felipe'},{name:'Eddy',lang:'pt-BR',voiceURI:'com.apple.voice.compact.pt-BR.Eddy'},{name:'English',lang:'en-US',voiceURI:'e'}],addEventListener(){},removeEventListener(){}}});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};"""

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
    pg.locator("[role=dialog] section[aria-label='Ouvir o guia']").get_by_role("button",name="Ouvir o guia").click(); pg.wait_for_timeout(400)
    ls=pg.locator("[role=dialog] section[aria-label='Ouvir o guia']")
    opts=ls.locator("select option").all_inner_texts()
    ok(f"só pt-BR, sem repetidas: {opts}", sorted(opts)==["Eddy","Felipe","Luciana"])
    ok("nenhuma opção mostra idioma", not any("pt" in o.lower() for o in opts))
    ok("Joana (pt-PT) não aparece", "Joana" not in " ".join(opts))
    ok("melhor variante da Luciana (premium) é a padrão", pg.evaluate("window.__voice")=="com.apple.voice.premium.pt-BR.Luciana")
    ok("sem aviso quando a voz é premium", ls.get_by_text("soa robótica").count()==0)
    ls.locator("select").select_option(label="Eddy"); pg.wait_for_timeout(400)
    ok("voz básica (Eddy) mostra o aviso de como baixar uma melhor", ls.get_by_text("soa robótica").count()==1 and "Aprimorada ou Premium" in ls.inner_text())
    ok("Eddy usa a voz escolhida", pg.evaluate("window.__voice")=="com.apple.voice.compact.pt-BR.Eddy")
    ls.locator("select").select_option(label="Luciana"); pg.wait_for_timeout(400)
    ok("voltar à Luciana usa a premium", pg.evaluate("window.__voice")=="com.apple.voice.premium.pt-BR.Luciana")
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
