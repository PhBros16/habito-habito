from playwright.sync_api import sync_playwright
S="/tmp/enso-shots/"
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR",user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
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
    # remover com confirmação do app
    pg.get_by_role("button",name="Mais opções",exact=False).first.click(); pg.wait_for_timeout(400)
    pg.get_by_text("Remover hábito").click(); pg.wait_for_timeout(700)
    ok("serão apagados" in dlg().inner_text(),"confirmação do app aparece")
    dlg().get_by_role("button",name="Manter").click(); pg.wait_for_timeout(600)
    ok("Ler uma página" in pg.inner_text("body"),"manter preserva o hábito")
    # backup após 7 dias
    ok("Guarde uma cópia" not in pg.inner_text("body"),"sem cartão de backup no começo")
    pg.evaluate("""async()=>{const r=indexedDB.open('enso');await new Promise(res=>r.onsuccess=res);const db=r.result;
      const hs=await new Promise(res=>{const q=db.transaction('habits').objectStore('habits').getAll();q.onsuccess=()=>res(q.result)});
      const tx=db.transaction(['entries','habits'],'readwrite');const st=tx.objectStore('entries');hs[0].createdAt=new Date(Date.now()-12*864e5).toISOString();tx.objectStore('habits').put(hs[0]);
      for(let off=1;off<=9;off++){const d=new Date(Date.now()-off*864e5);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');st.put({id:hs[0].id+':'+k,habitId:hs[0].id,date:k,value:1})}
      await new Promise(res=>tx.oncomplete=res)}""")
    pg.reload(); pg.wait_for_timeout(2200)
    ok("Guarde uma cópia" in pg.inner_text("body"),"cartão de backup após 7 dias")
    pg.get_by_role("button",name="Fazer backup").click(); pg.wait_for_timeout(700)
    with pg.expect_download() as d: dlg().get_by_text("Exportar backup",exact=False).first.click()
    pg.keyboard.press("Escape"); pg.wait_for_timeout(700)
    ok("Guarde uma cópia" not in pg.inner_text("body"),"cartão some depois de baixar")
    pg.get_by_role("button",name="Mais opções",exact=False).first.click(); pg.wait_for_timeout(400)
    pg.get_by_text("Remover hábito").click(); pg.wait_for_timeout(700)
    dlg().get_by_role("button",name="Remover").click(); pg.wait_for_timeout(1200)
    ok("Ler uma página" not in pg.inner_text("main"),"remover confirmado apaga o hábito")
    b.close(); print(errs, fails)
