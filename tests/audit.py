from playwright.sync_api import sync_playwright
S="/tmp/enso-shots/"
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":360,"height":740},has_touch=True,is_mobile=True,locale="pt-BR",user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")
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



    def audit(label):
        small=pg.evaluate("""()=>[...document.querySelectorAll('button,a,[role=button],input,select,textarea,[role=switch]')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&(r.width<40||r.height<40)&&r.bottom>0&&r.top<innerHeight}).map(e=>{const r=e.getBoundingClientRect();return (e.getAttribute('aria-label')||e.innerText||e.tagName).trim().slice(0,28)+' '+Math.round(r.width)+'x'+Math.round(r.height)})""")
        print(label,len(small),small)
    audit("hoje"); pg.screenshot(path="/tmp/enso-shots/w360.png")
    pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(700); audit("criar-lista")
    pg.get_by_role("button",name="Fechar").last.click(); pg.wait_for_timeout(600)
    for n in ["Ajustes","Som ambiente"]:
        pg.get_by_role("button",name=n).click(); pg.wait_for_timeout(700); audit(n); pg.get_by_role("button",name="Fechar").last.click(); pg.wait_for_timeout(600)
    pg.get_by_role("button",name="Evolução",exact=True).click(); pg.wait_for_timeout(900); audit("evolucao")
    pg.get_by_role("button",name="Aprender").click(); pg.wait_for_timeout(900); audit("aprender")
    b.close()
