"""Organizador: aviso "Na hora" dentro do app (relógio simulado)."""
from playwright.sync_api import sync_playwright

CLOCK="""(()=>{const R=Date;let off=0;
const save=()=>{try{sessionStorage.setItem('__sim',String(R.now()+off))}catch(e){}};
window.__advance=(ms)=>{off+=ms;save();document.dispatchEvent(new Event('visibilitychange'))};
class D extends R{constructor(...a){if(a.length){super(...a)}else{super(R.now()+off)}} static now(){return R.now()+off}}
window.Date=D;
let sim=null;try{sim=sessionStorage.getItem('__sim')}catch(e){}
off=sim?Number(sim)-R.now():new R('2026-12-14T07:20:00-03:00').getTime()-R.now();save();})();"""
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR",timezone_id="America/Sao_Paulo")
    ctx.add_init_script(CLOCK)
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1500)
    ov=pg.locator("div.fixed.z-50").first
    def main(): return ov.locator("button:visible").last
    def go(ms=700): pg.wait_for_timeout(ms)
    main().click(); go(); main().click(); go(1500)
    ov.get_by_role("button",name="Estudar e ter foco").click(); main().click(); go()
    ov.locator("button",has_text="termina o que começa").click(); main().click(); go()
    ov.get_by_text("De manhã").click(); main().click(); go()
    ov.get_by_role("button",name="Ler uma página").click(); main().click(); go(1800)
    dlg=lambda: pg.locator("[role=dialog]")
    pg.get_by_role("button",name="Semana",exact=True).click(); go()
    pg.get_by_role("button",name="Montar a minha semana").click(); go()
    for d in ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"]:
        dlg().get_by_label(d,exact=True).fill("Inglês, Faculdade")
    dlg().get_by_role("button",name="Salvar a semana").click(); go(900)
    pg.get_by_role("button",name="Editar",exact=True).click(); go(300)
    pg.get_by_label("Horário de Inglês").fill("07:30")
    pg.get_by_label("Horário de Faculdade").fill("19:00"); go(400)
    pg.get_by_role("button",name="Pronto",exact=True).click(); go(500)
    pg.get_by_role("button",name="Hoje").click(); go(900)
    # o relógio falso não termina a animação de opacidade; o que importa é o aviso ocupar espaço
    def shown(): return pg.evaluate("[...document.querySelectorAll('[role=status]')].filter(e=>e.getBoundingClientRect().height>1&&/na hora/i.test(e.innerText)).map(e=>e.innerText.replace(/\\s+/g,' '))")
    ok(len(shown())==0,"07:20: ainda não é a hora")
    pg.evaluate('window.__advance(15*60*1000)'); go(600)
    t=pg.inner_text("body")
    ok(any("07:30" in x for x in shown()),"07:35: aparece 'Na hora · 07:30'")
    ok(any("Inglês" in x for x in shown()),"o aviso é do Inglês")
    pg.get_by_role("button",name="Depois",exact=True).click(); go(600)
    ok(len(shown())==0,"'Depois' dispensa o aviso")
    pg.evaluate('window.__advance(5*60*1000)'); go(600)
    ok(len(shown())==0,"continua dispensado depois de alguns minutos")
    pg.reload(); pg.wait_for_timeout(1500)
    ok(any("07:30" in x for x in shown()),"ao reabrir o app, o aviso volta (ainda dentro da janela)")
    pg.get_by_role("button",name="Feito",exact=True).click(); go(600)
    ok(len(shown())==0,"'Feito' conclui e some")
    ok("1 de 2 feitos" in pg.inner_text("body"),"cartão marca 1 de 2")
    pg.evaluate('window.__advance(60*60*1000)'); go(600)
    ok(len(shown())==0,"08:40: janela fechou, nada pendente")
    pg.evaluate('window.__advance(11*3600*1000)'); go(600)
    ok(any("19:00" in x for x in shown()),"19:40: aparece a Faculdade das 19:00")
    ok(not errs,f"sem erros de página {errs[:1]}")
    b.close()
print("FALHAS:",fails)
