# Primeiro acesso: som do nome (voz, gravação, iPhone, falha) e fluxo completo da introdução
from playwright.sync_api import sync_playwright
bad=[]
def ok(n,c):
    print("OK  " if c else "FALHA",n)
    if not c: bad.append(n)

SPY="""window.__plays=[];window.__spoke=[];
HTMLMediaElement.prototype.play=function(){window.__plays.push(this.src.slice(0,22));return window.__rej?Promise.reject(new Error('x')):Promise.resolve()};"""
def synth(voices,starts):
    v="[{name:'V',lang:'pt-BR',voiceURI:'v'}]" if voices else "[]"
    on="setTimeout(()=>u.onstart&&u.onstart(),20);" if starts else ""
    return f"""Object.defineProperty(window,'speechSynthesis',{{configurable:true,value:{{speaking:false,pending:false,speak(u){{window.__spoke.push(u.text);{on}}},cancel(){{}},getVoices:()=>{v},addEventListener(){{}},removeEventListener(){{}}}}}});window.SpeechSynthesisUtterance=class{{constructor(t){{this.text=t}}}};"""

def run(b,init,ua=None):
    ctx=b.new_context(viewport={"width":390,"height":844},locale="pt-BR",is_mobile=True,has_touch=True,**({"user_agent":ua} if ua else {}))
    ctx.add_init_script(SPY+init); pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1200)
    return ctx,pg,errs

with sync_playwright() as p:
    b=p.chromium.launch()
    # a) sem vozes → gravação
    ctx,pg,errs=run(b,synth(False,False))
    pg.get_by_role("button",name="Ên-sô (ouvir)").click(); pg.wait_for_timeout(600)
    ok("sem voz: toca a gravação", pg.evaluate("window.__plays.length")==1 and pg.evaluate("window.__plays[0]").startswith("data:audio/mpeg"))
    ok("sem voz: não fala", pg.evaluate("window.__spoke.length")==0)
    ctx.close()
    # b) voz que começa → voz, sem gravação
    ctx,pg,errs=run(b,synth(True,True))
    pg.get_by_role("button",name="Ên-sô (ouvir)").click(); pg.wait_for_timeout(600)
    ok("com voz: fala Ên-sô", pg.evaluate("window.__spoke")==["Ên-sô"])
    ok("com voz: não toca gravação", pg.evaluate("window.__plays.length")==0)
    ctx.close()
    # c) voz que nunca começa → cai para a gravação
    ctx,pg,errs=run(b,synth(True,False))
    pg.get_by_role("button",name="Ên-sô (ouvir)").click(); pg.wait_for_timeout(1900)
    ok("voz muda: cai para a gravação", pg.evaluate("window.__plays.length")==1)
    ctx.close()
    # d) iPhone → gravação direto
    ctx,pg,errs=run(b,synth(True,True),ua="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
    pg.get_by_role("button",name="Ên-sô (ouvir)").click(); pg.wait_for_timeout(600)
    ok("iPhone: usa a voz do aparelho (não a gravação)", pg.evaluate("window.__spoke")==["Ên-sô"] and pg.evaluate("window.__plays.length")==0)
    ctx.close()
    # e) tudo falha → aviso visível
    ctx,pg,errs=run(b,"window.__rej=true;"+synth(False,False))
    pg.get_by_role("button",name="Ên-sô (ouvir)").click(); pg.wait_for_timeout(600)
    ok("falha total: mostra aviso", pg.get_by_text("não conseguiu tocar o som").count()==1)
    ctx.close()
    # f) fluxo completo: Enter avança, Voltar, criar hábito, persiste
    ctx,pg,errs=run(b,synth(True,True))
    nxt=lambda n: pg.get_by_role("button",name=n,exact=True)
    nxt("Prazer").click(); pg.wait_for_timeout(500)
    ok("passo 2 (verdades)", pg.get_by_text("Três verdades").count()==1)
    nxt("Faz sentido").click(); pg.wait_for_timeout(500)
    pg.get_by_placeholder("Ou conte com as suas palavras").fill("Aprender a tocar violão"); pg.keyboard.press("Enter"); pg.wait_for_timeout(600)
    ok("Enter avança da pergunta 1", pg.get_by_text("Quem você quer ser").count()==1)
    pg.get_by_role("button",name="Voltar").click(); pg.wait_for_timeout(500)
    ok("Voltar mantém o texto digitado", pg.get_by_placeholder("Ou conte com as suas palavras").input_value()=="Aprender a tocar violão")
    nxt("Próxima").click(); pg.wait_for_timeout(500)
    pg.get_by_placeholder("Alguém que…").fill("Alguém que toca todo dia"); pg.keyboard.press("Enter"); pg.wait_for_timeout(600)
    ok("Enter avança da pergunta 2", pg.get_by_text("Quando o seu dia respira").count()==1)
    pg.get_by_role("button",name="De manhã").click(); nxt("Próxima").click(); pg.wait_for_timeout(500)
    ok("sem nome, não deixa criar", nxt("Criar e começar").is_disabled())
    pg.keyboard.press("Enter")
    pg.get_by_placeholder("Ou escreva o seu").fill("Tocar 1 minuto"); pg.keyboard.press("Enter"); pg.wait_for_timeout(1800)
    ok("Enter no último passo cria e entra", pg.get_by_text("Tocar 1 minuto").count()>=1 and pg.get_by_text("Oi. Eu sou o Enso").count()==0)
    pg.reload(); pg.wait_for_timeout(1500)
    ok("não repete a introdução ao recarregar", pg.get_by_text("Oi. Eu sou o Enso").count()==0 and pg.get_by_text("Tocar 1 minuto").count()>=1)
    ok("sem erros", errs==[]); ctx.close()
    # g) Pular
    ctx,pg,errs=run(b,synth(True,True))
    pg.get_by_role("button",name="Pular").click(); pg.wait_for_timeout(1500)
    ok("Pular leva ao app vazio", pg.get_by_text("Oi. Eu sou o Enso").count()==0 and pg.get_by_role("button",name="Hoje").count()>=1)
    ok("Pular sem erros", errs==[]); ctx.close()
    b.close()
print("FALHAS:",bad)
