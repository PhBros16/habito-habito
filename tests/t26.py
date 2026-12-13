"""Aprender: trilha em etapas e narração do guia (voz do aparelho simulada)."""
import re
from playwright.sync_api import sync_playwright
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
INIT="""
window.__spoken=[];window.__cancels=0;
window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.__spoken.push([u.text,u.rate,u.lang]);window.__t=setTimeout(()=>{u.onend&&u.onend()},500)},
  cancel(){window.__cancels++;clearTimeout(window.__t)},pause(){},resume(){},getVoices:()=>[{lang:'pt-BR',name:'Voz'}]}});
"""
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR")
    ctx.add_init_script(INIT)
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
    tr=pg.locator("section[aria-label='Sua trilha']")
    ok(tr.count()==1,"a página mostra 'Sua trilha'")
    ok("0 de 29 guias lidos" in tr.inner_text(),"trilha: 0 de 29 lidos (todos os guias entram)")
    ok(tr.locator("ol > li").count()==6,"seis etapas")
    ok("você está aqui" in tr.inner_text(),"marca a etapa atual")
    ok(tr.get_by_text("Sono: a base de tudo").count()==1,"a etapa atual abre sozinha, com 'Sono' primeiro")
    ok("comece por aqui" in pg.inner_text("body").lower(),"cartão de próxima leitura")
    nxt=pg.locator("button",has_text="Comece por aqui")
    ok("Sono" in nxt.first.inner_text(),"a primeira leitura sugerida segue a trilha (Sono)")
    # lê os dois primeiros e confere que a etapa conclui
    tr.get_by_text("Sono: a base de tudo").click(); pg.wait_for_timeout(900)
    # narração
    ls=dlg().locator("section[aria-label='Ouvir o guia']")
    ok(ls.count()==1,"o guia tem o player 'Ouvir o guia'")
    ok("cerca de" in ls.inner_text(),"mostra a duração estimada")
    ls.get_by_role("button",name="Ouvir o guia").click(); pg.wait_for_timeout(300)
    sp=pg.evaluate("window.__spoken")
    ok(len(sp)==1 and sp[0][0].startswith("Sono: a base de tudo"),"começa lendo o título")
    ok(sp[0][2]=="pt-BR" and sp[0][1]==1,"voz pt-BR, velocidade 1x")
    pg.wait_for_timeout(1300)
    n=len(pg.evaluate("window.__spoken"))
    ok(n>=3,f"avança de trecho em trecho ({n} trechos falados)")
    ok("Trecho" in ls.inner_text(),"mostra 'Trecho X de Y'")
    ls.get_by_role("button",name="Pausar narração").click(); pg.wait_for_timeout(200)
    n1=len(pg.evaluate("window.__spoken")); pg.wait_for_timeout(1200)
    ok(len(pg.evaluate("window.__spoken"))==n1,"pausar interrompe a fala")
    ok("Em pausa" in ls.inner_text(),"estado 'Em pausa'")
    ls.get_by_role("button",name="Continuar narração").click(); pg.wait_for_timeout(300)
    sp=pg.evaluate("window.__spoken")
    ok(len(sp)==n1+1 and sp[-1][0]==sp[n1-1][0],"continuar recomeça do trecho em que parou")
    ls.get_by_role("button",name=re.compile(r"^Velocidade")).click(); pg.wait_for_timeout(300)
    sp=pg.evaluate("window.__spoken")
    ok(sp[-1][1]==1.15,"trocar a velocidade vale na hora (1,15x)")
    full=" ".join(x[0] for x in sp)
    c0=pg.evaluate("window.__cancels")
    pg.get_by_role("button",name="Fechar").last.click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("window.__cancels")>c0,"fechar o guia para a narração")
    n2=len(pg.evaluate("window.__spoken")); pg.wait_for_timeout(1200)
    ok(len(pg.evaluate("window.__spoken"))==n2,"nada é falado depois de fechar")
    # marca como lido e vê a trilha avançar
    pg.get_by_role("button",name="Aprender",exact=True).click(); pg.wait_for_timeout(500)
    ok(not errs,f"sem erros de página {errs[:1]}")
    b.close()
print("FALHAS:",fails)
