import sys, json, os
from playwright.sync_api import sync_playwright
# usage: shoot.py <url> <prefix>
url, prefix = sys.argv[1], sys.argv[2]
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome",
        args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True,
        user_agent="Mozilla/5.0 (Linux; Android 14; SM-A165F) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36")
    pg.on("console",lambda m:errs.append(f"{m.type}: {m.text}") if m.type in ("error","warning") else None)
    pg.on("pageerror",lambda e:errs.append(f"pageerror: {e}"))
    pg.on("response",lambda r:errs.append(f"http{r.status}: {r.url}") if r.status>=400 else None)
    pg.on("requestfailed",lambda r:errs.append(f"reqfail: {r.url} {r.failure}"))
    if os.environ.get("ROUTE_PHASER"):
        body=open(os.environ["ROUTE_PHASER"],"rb").read()
        pg.route("**cdn.jsdelivr.net**",lambda r:r.fulfill(body=body,content_type="application/javascript"))
        pg.route("**fonts.googleapis.com**",lambda r:r.fulfill(body="",content_type="text/css"))
    pg.goto(url,wait_until="load",timeout=60000)
    try:
        pg.wait_for_function("window.__g && __g.state==='menu'",timeout=30000)
        boot="ok"
    except Exception as e:
        boot=f"FAIL {e}"
    pg.wait_for_timeout(1200)
    pg.screenshot(path=f"{prefix}-menu.png",timeout=90000)
    if boot=="ok":
        # deterministic-ish gameplay: level 3 (forest, hunter) + injected ghost recording + joystick move
        pg.evaluate("""()=>{const g=window.__g; g.startLevel(2);
          const rec=[]; for(let i=0;i<450;i++){const t=i/30; rec.push([270+Math.sin(t*1.4)*150, 700-t*28, -Math.PI/2+Math.cos(t*1.4)*.6]);}
          g.recs=[rec]; g.nextRound(); g.rt=4000; g.gt=2600;
          g.player.setPosition(300,640); g.joy={ox:270,oy:760,x:225,y:690,id:1};}""")
        pg.wait_for_timeout(900)
        pg.screenshot(path=f"{prefix}-game.png",timeout=90000)
        # boss level close view
        pg.evaluate("""()=>{const g=window.__g; g.startLevel(4); g.rt=4000;
          g.player.setPosition(270,560); g.joy={ox:270,oy:760,x:300,y:685,id:1};}""")
        pg.wait_for_timeout(900)
        pg.screenshot(path=f"{prefix}-boss.png",timeout=90000)
        state=pg.evaluate("()=>({state:__g.state,lv:__g.lvIdx,round:__g.round,ghosts:__g.ghosts.length,foes:__g.foes.length,gems:__g.gems.length,px:Math.round(__g.player.x),py:Math.round(__g.player.y)})")
        print("STATE",json.dumps(state,ensure_ascii=False))
    print("BOOT",boot)
    b.close()
print("ERRORS:",json.dumps(errs,ensure_ascii=False))
