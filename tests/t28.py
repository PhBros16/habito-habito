from playwright.sync_api import sync_playwright
INIT="""Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.__voice=u.voice&&u.voice.voiceURI;window.__t=setTimeout(()=>{u.onend&&u.onend()},9000)},cancel(){clearTimeout(window.__t)},getVoices:()=>[{name:'Voz A',lang:'pt-BR',voiceURI:'a'},{name:'Voz B Premium',lang:'pt-BR',voiceURI:'b'},{name:'English',lang:'en-US',voiceURI:'e'}],addEventListener(){},removeEventListener(){}}});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};"""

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
    sel=ls.locator("select")
    ok("seletor de voz só com vozes pt", sel.locator("option").count()==2)
    ok("voz premium vem primeiro", "Premium" in sel.locator("option").first.inner_text())
    ok("usa a primeira voz por padrão", pg.evaluate("window.__voice")=="b")
    ok("legenda mostra o trecho lido", ls.locator("p.font-display").count()==1 and len(ls.locator("p.font-display").inner_text())>5)
    sel.select_option("a"); pg.wait_for_timeout(400)
    ok("trocar voz vale na hora", pg.evaluate("window.__voice")=="a")
    ok("voz escolhida fica salva", pg.evaluate("localStorage.getItem('enso.voice')")=="a")
    ok("media session com título", pg.evaluate("navigator.mediaSession.metadata && navigator.mediaSession.metadata.title")=="Sono: a base de tudo")
    ls.get_by_role("button",name="Parar narração").click(); pg.wait_for_timeout(300)
    ok("parar limpa a media session", pg.evaluate("navigator.mediaSession.metadata")is None)
    ok("sem erros",errs==[]); b.close()
print("FALHAS:",bad)
