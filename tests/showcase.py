"""Gera as imagens da vitrine (docs/screens) com dados de demonstração. Uso: next start -p 3111 e python3 -I tests/showcase.py"""
import os, json
from playwright.sync_api import sync_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","docs","screens")+"/"
H=lambda i,name,kind,accent,unit,mn,tg,order,**k: dict(id=i,name=name,kind=kind,accent=accent,unit=unit,minimum=mn,target=tg,essential=k.pop("essential",False),createdAt="2026-10-10T09:00:00.000Z",order=order,**k)
HABITS=[
 H("h1","Água","counter","water","copos",4,8,0,emoji="💧",visual="glass",identity="Sou alguém que cuida do próprio corpo.",essential=True,slot="morning"),
 H("h2","Leitura","progress","sand","páginas",1,20,1,emoji="📖",visual="book",identity="Sou alguém que lê todo dia.",anchor="depois do café",slot="evening"),
 H("h3","Treino","counter","clay","vezes",1,4,2,emoji="💪",visual="weights",period="week",periodGoal=4,days=[1,3,5],slot="afternoon"),
 H("h4","Respirar","check","lilac","",1,1,3,emoji="🫁",minLabel="1 minuto",idealLabel="5 minutos",essential=True,slot="morning",reminder={"time":"07:30"}),
 H("h5","Meditar","progress","sage","min",2,15,4,emoji="🧘",visual="lotus",slot="evening"),
]
def entries(today_ms):
    import random; random.seed(7); out=[]
    from datetime import datetime,timedelta
    base=datetime.utcfromtimestamp(today_ms/1000)
    for off in range(0,48):
        d=(base-timedelta(days=off)).strftime("%Y-%m-%d")
        for h in HABITS:
            if off==0 and h['id'] not in ('h4','h1'): continue
            r=random.random(); bias=0.85 if off<14 else 0.6
            if off==0: r=0.1
            if r>bias: continue
            if h["kind"]=="check": v=1 if r<bias*0.6 else 2
            else: v=h["minimum"] if r>bias*0.55 else h["target"]
            if off==0 and h['id']=='h1': v=5
            out.append(dict(id=f'{h["id"]}:{d}',habitId=h["id"],date=d,value=v))
    return out
def onboard(pg):
    pg.goto("http://localhost:3111"); pg.wait_for_timeout(1200)
    ov=pg.locator("div.fixed.z-50").first
    m=lambda: ov.locator("button:visible").last
    m().click(); pg.wait_for_timeout(700); m().click(); pg.wait_for_timeout(1200)
    ov.get_by_role("button",name="Estudar e ter foco").click(); m().click(); pg.wait_for_timeout(700)
    ov.locator("button",has_text="termina o que começa").click(); m().click(); pg.wait_for_timeout(700)
    ov.get_by_text("De manhã").click(); m().click(); pg.wait_for_timeout(700)
    ov.get_by_role("button",name="Ler uma página").click(); m().click(); pg.wait_for_timeout(1500)
def seed(pg):
    now=pg.evaluate("Date.now()")
    data=json.dumps(dict(habits=HABITS,entries=entries(now)))
    pg.evaluate("""async(raw)=>{const d=JSON.parse(raw);const r=indexedDB.open('enso');await new Promise(res=>r.onsuccess=res);const db=r.result;
      const tx=db.transaction(['habits','entries','checkins'],'readwrite');
      tx.objectStore('habits').clear();tx.objectStore('entries').clear();
      d.habits.forEach(h=>tx.objectStore('habits').put(h));d.entries.forEach(e=>tx.objectStore('entries').put(e));
      const moods=[3,4,4,5,3,4,5,4,2,4,5,4,3,5];
      moods.forEach((m,i)=>{const dt=new Date(Date.now()-i*864e5);const k=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');tx.objectStore('checkins').put({date:k,mood:m,energy:m>3?3:2})});
      await new Promise(res=>tx.oncomplete=res)}""",data)
def shots(scheme):
    with sync_playwright() as p:
        b=p.chromium.launch()
        ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True,locale="pt-BR",color_scheme=scheme)
        pg=ctx.new_page(); onboard(pg); seed(pg); pg.reload(); pg.wait_for_timeout(2500)
        s=lambda n: pg.screenshot(path=OUT+f"{n}-{scheme}.png")
        s("hoje")
        pg.get_by_role("button",name="Evolução",exact=True).click(); pg.wait_for_timeout(1500); s("evolucao")
        pg.get_by_role("button",name="Hoje").click(); pg.wait_for_timeout(800)
        pg.get_by_role("button",name="Em sequência").first.click(); pg.wait_for_timeout(1600); s("rotina")
        pg.get_by_role("button",name="Fechar").last.click(); pg.wait_for_timeout(700)
        pg.get_by_role("button",name="Novo",exact=False).first.click(); pg.wait_for_timeout(800); s("criar")
        b.close()
if __name__=="__main__":
    for sc in ("light","dark"): shots(sc)
    print(sorted(os.listdir(OUT)))
