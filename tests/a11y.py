"""Auditoria de acessibilidade (axe-core) e alvos de toque nas telas principais, em claro e escuro."""
import os, json
from playwright.sync_api import sync_playwright
AXE=os.environ.get("AXE","/tmp/enso-shots/ax/node_modules/axe-core/axe.min.js")
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ("light","dark"):
        ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR",color_scheme=scheme)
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
        # monta uma semana para ter o cartão de hoje
        pg.get_by_role("button",name="Semana",exact=True).click(); pg.wait_for_timeout(800)
        pg.get_by_role("button",name="Montar a minha semana").click(); pg.wait_for_timeout(700)
        for d in ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"]:
            dlg().get_by_label(d).fill("JavaScript, Inglês, SQL")
        dlg().get_by_role("button",name="Salvar a semana").click(); pg.wait_for_timeout(900)
        def axe(label):
            pg.add_script_tag(path=AXE)
            r=pg.evaluate("async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' | '+(n.any[0]?.message||n.all[0]?.message||'').slice(0,90))}))}")
            bad=[v for v in r if v["impact"] in ("serious","critical")]
            ok(not bad,f"[{scheme}] {label}: sem violações graves ({len(r)} no total)")
            for v in r: print("   ",v["impact"],v["id"],v["n"],v["t"][:2])
        def small(label):
            s=pg.evaluate("""()=>[...document.querySelectorAll('button,a,[role=button],[role=tab],input,select,textarea')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&(r.width<40||r.height<40)&&r.bottom>0&&r.top<innerHeight}).map(e=>(e.getAttribute('aria-label')||e.innerText||e.tagName).trim().slice(0,24)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))""")
            ok(len(s)==0,f"[{scheme}] {label}: alvos de toque >= 40px {s}")
        axe("semana"); small("semana")
        pg.get_by_role("tab",name="Segunda").click(); pg.wait_for_timeout(400); axe("semana/dia")
        pg.get_by_role("button",name="Hoje",exact=True).click(); pg.wait_for_timeout(900)
        axe("hoje (com Organizador)"); small("hoje")
        pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(800)
        axe("novo hábito"); small("novo hábito")
        pg.get_by_role("button",name="Fechar").last.click(); pg.wait_for_timeout(600)
        pg.get_by_role("button",name="Aprender").click(); pg.wait_for_timeout(1000)
        axe("aprender"); small("aprender")
        ok(not errs,f"[{scheme}] sem erros de página {errs[:1]}")
        ctx.close()
    b.close()
print("FALHAS:",fails)
