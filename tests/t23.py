"""Organizador: aviso do sistema (app em segundo plano) e toast (outra aba), uma vez por item e dia."""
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
INIT="""
window.__n=[];
Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{ready:Promise.resolve({showNotification:(t,o)=>{window.__n.push([t,o&&o.body]);return Promise.resolve()}}),register:()=>Promise.resolve({}),addEventListener(){},getRegistrations:()=>Promise.resolve([])}});
window.__hidden=false;
Object.defineProperty(Notification,'permission',{configurable:true,get:()=>'granted'});
Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__hidden?'hidden':'visible'});
"""
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR",timezone_id="America/Sao_Paulo")
    ctx.add_init_script(CLOCK); ctx.add_init_script(INIT)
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
    # fica na aba Semana (visível, fora do cartão de hoje): vira toast
    pg.evaluate('window.__advance(15*60*1000)'); go(700)
    ok("Na hora: Inglês" in pg.inner_text("body"),"aba Semana visível: toast 'Na hora: Inglês'")
    ok(pg.evaluate("window.__n.length")==0,"visível: não manda aviso do sistema")
    pg.evaluate('window.__advance(5*60*1000)'); go(600)
    ok(pg.evaluate("window.__n.length")==0,"não repete o aviso do mesmo item no dia")
    # app em segundo plano: aviso do sistema às 19:00
    pg.evaluate("window.__hidden=true")
    pg.evaluate('window.__advance(11*3600*1000+20*60*1000)'); go(600)
    n=pg.evaluate("window.__n")
    print(n)
    ok(len(n)==1 and "19:00" in (n[0][1] or "") and "Faculdade" in (n[0][1] or ""),"em segundo plano: aviso do sistema '19:00 · Faculdade'")
    pg.evaluate('window.__advance(10*60*1000)'); go(600)
    ok(pg.evaluate("window.__n.length")==1,"não repete depois")
    ok(not errs,f"sem erros de página {errs[:1]}")
    b.close()
print("FALHAS:",fails)
