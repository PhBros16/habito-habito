"""Mini metas: desafio de N dias (cria, conta dias com o mínimo, conclui, continua sem prazo)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
INJECT="""async ({name, back, withToday}) => {
  const key=(d)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const db=await new Promise((res,rej)=>{const r=indexedDB.open('enso');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const tx=(s,m)=>db.transaction(s,m).objectStore(s);
  const all=(s)=>new Promise(r=>{const q=tx(s,'readonly').getAll();q.onsuccess=()=>r(q.result)});
  const put=(s,v)=>new Promise(r=>{const q=tx(s,'readwrite').put(v);q.onsuccess=()=>r()});
  const h=(await all('habits')).find(x=>x.name===name);
  const now=new Date(); const start=new Date(now); start.setDate(now.getDate()-back);
  h.challenge={days:h.challenge.days,start:key(start)}; await put('habits',h);
  for(let i=back;i>=(withToday?0:1);i--){const d=new Date(now);d.setDate(now.getDate()-i);const date=key(d);
    await put('entries',{id:h.id+':'+date,habitId:h.id,date,value:Math.max(1,h.target)});}
  db.close();
}"""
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
    dlg().get_by_placeholder("Ex.: Caminhar").fill("Flexões")
    dlg().get_by_text("Acumular").click(); pg.wait_for_timeout(300)
    dlg().get_by_role("button",name="Mais opções").click(); pg.wait_for_timeout(500)
    ok(dlg().get_by_text("Mini meta (opcional)").count()==1,"seção Mini meta aparece em Mais opções")
    dlg().get_by_role("button",name="7 dias",exact=True).click(); pg.wait_for_timeout(300)
    ok(dlg().get_by_role("button",name="7 dias",exact=True).get_attribute("aria-pressed")=="true","7 dias selecionado")
    dlg().get_by_role("button",name="Criar hábito").click(); pg.wait_for_timeout(1000)
    card=pg.locator("article",has_text="Flexões")
    ok("Desafio · 0 de 7 dias" in card.inner_text(),"cartão mostra 'Desafio · 0 de 7 dias'")
    # 6 dias já cumpridos, hoje ainda não
    pg.evaluate(INJECT,{"name":"Flexões","back":6,"withToday":False}); pg.reload(); pg.wait_for_timeout(1500)
    card=pg.locator("article",has_text="Flexões")
    ok("Desafio · 6 de 7 dias" in card.inner_text(),"depois de 6 dias cumpridos: 6 de 7")
    ok(pg.get_by_label("Desafio concluído",exact=False).count()==0,"ainda sem cartão de conclusão")
    # sétimo dia
    pg.evaluate(INJECT,{"name":"Flexões","back":6,"withToday":True}); pg.reload(); pg.wait_for_timeout(1500)
    done=pg.locator("section[aria-label^='Desafio concluído']")
    ok(done.count()==1 and "7 dias cumpridos" in done.inner_text(),"7 de 7: cartão 'Desafio concluído'")
    ok("Novo desafio de 14 dias" in done.inner_text(),"oferece o próximo desafio (14 dias)")
    ok("Desafio ·" not in pg.locator("article",has_text="Flexões").inner_text(),"a barra do desafio some ao concluir")
    done.get_by_role("button",name="Continuar sem prazo").click(); pg.wait_for_timeout(900)
    ok(pg.locator("section[aria-label^='Desafio concluído']").count()==0,"'Continuar sem prazo' remove o cartão")
    pg.reload(); pg.wait_for_timeout(1500)
    ok(pg.locator("section[aria-label^='Desafio concluído']").count()==0 and "Desafio ·" not in pg.inner_text("body"),"continua sem desafio depois de reabrir")
    ok("Flexões" in pg.inner_text("body"),"o hábito segue na lista como meta diária")
    ok(not errs,f"sem erros de página {errs[:1]}")
    b.close()
print("FALHAS:",fails)
