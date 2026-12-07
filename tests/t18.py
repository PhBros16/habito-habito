"""Sons ambiente: cada preset puro toca só o que o nome diz, com timbre próprio, sem clipar e sem mudar de caráter com o tempo."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(c,m):
    print(("OK  " if c else "FAIL"),m)
    if not c: fails.append(m)
HOOK="""
(()=>{const AC=window.AudioContext;window.__an=null;
window.AudioContext=function(...a){const c=new AC(...a);window.__ac=c;
 const an=c.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;window.__an=an;
 const orig=c.destination;const proto=AudioNode.prototype.connect;
 const wrap=function(dest,...r){ if(dest===orig){proto.call(this,an);} return proto.call(this,dest,...r)};
 AudioNode.prototype.connect=wrap;return c};
window.AudioContext.prototype=AC.prototype;
window.__measure=()=>{const an=window.__an;const n=an.frequencyBinCount;const f=new Float32Array(n);an.getFloatFrequencyData(f);
 const t=new Float32Array(an.fftSize);an.getFloatTimeDomainData(t);let pk=0,s=0;for(const v of t){pk=Math.max(pk,Math.abs(v));s+=v*v}
 let num=0,den=0;const hz=window.__ac.sampleRate/an.fftSize;for(let i=1;i<n;i++){const m=Math.pow(10,f[i]/10);num+=m*i*hz;den+=m}
 return {rms:Math.sqrt(s/t.length),peak:pk,centroid:den?num/den:0}};})();
"""
CASES=["Pássaros","Trovão","Chuva","Riacho","Ondas","Vento","Lareira","Grilos","Piano","Tigela","Ruído marrom"]
with sync_playwright() as p:
    b=p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,locale="pt-BR")
    ctx.add_init_script(HOOK)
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
    pg.get_by_role("button",name="Som ambiente").click(); pg.wait_for_timeout(700)
    dlg=pg.locator("[role=dialog]")
    dlg.get_by_role("button",name="Tocar som ambiente").click(); pg.wait_for_timeout(3000)
    res={}
    for name in CASES:
        dlg.get_by_role("button",name=name,exact=True).click(); pg.wait_for_timeout(2500)
        ms=[]
        for _ in range(4):
            pg.wait_for_timeout(1500); ms.append(pg.evaluate("window.__measure()"))
        res[name]=ms
        rms=sum(m["rms"] for m in ms)/len(ms); cen=sum(m["centroid"] for m in ms)/len(ms); pk=max(m["peak"] for m in ms)
        print(f"{name:14s} rms={rms:.4f} pico={pk:.3f} centroide={cen:6.0f}Hz")
        ok(rms>0.0015 or name in ("Tigela","Trovão"),f"{name}: audível")
        if name=="Tigela": ok(rms>0.0015,"Tigela: soa logo ao ser escolhida")
        ok(pk<0.95,f"{name}: sem clipar")
    cen=lambda n: sum(m["centroid"] for m in res[n])/4
    ok(abs(cen("Riacho")-cen("Vento"))>150,"Riacho e Vento têm timbres diferentes")
    ok(abs(cen("Riacho")-cen("Ondas"))>150,"Riacho e Ondas têm timbres diferentes")
    cs=[m["centroid"] for m in res["Riacho"]]
    ok(max(cs)-min(cs)<0.6*max(cs),f"Riacho mantém o caráter ao longo do tempo {[round(c) for c in cs]}")
    # misturas dizem o que têm
    dlg.get_by_role("button",name="Floresta ao amanhecer",exact=True).click(); pg.wait_for_timeout(500)
    ok("Pássaros cantando + riacho" in dlg.inner_text(),"paisagem mostra a composição")
    dlg.get_by_role("button",name="Misturas simples").click(); pg.wait_for_timeout(300)
    dlg.get_by_role("button",name="Riacho na mata",exact=True).click(); pg.wait_for_timeout(500)
    ok("Riacho + brisa leve + grilos" in dlg.inner_text(),"mistura mostra a composição")
    dlg.get_by_role("button",name="Riacho",exact=True).click(); pg.wait_for_timeout(500)
    ok("Só riacho" in dlg.inner_text(),"som puro diz que é só ele")
    ok(not errs,f"sem erros de JS {errs[:1]}")
    b.close()
print("FALHAS:",fails or "nenhuma")
raise SystemExit(1 if fails else 0)
