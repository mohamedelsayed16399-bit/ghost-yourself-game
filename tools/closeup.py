import sys, json
from playwright.sync_api import sync_playwright
url,prefix=sys.argv[1],sys.argv[2]
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome",
        args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"])
    pg=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg.on("console",lambda m:errs.append(m.text) if m.type=="error" else None)
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(url,wait_until="load",timeout=60000)
    pg.wait_for_function("window.__g && __g.state==='menu'",timeout=30000)
    pg.evaluate("""()=>{const g=window.__g;g.startLevel(0);g.state='pause';
      // إطارات مشي البطل
      for(let f=0;f<8;f++)g.add.sprite(70+f*58,190,'hero'+f).setScale(.62).setDepth(9000);
      // شخصيات كبيرة
      const chars=[['hero2',-0.5],['ghost0_2',0.4],['ghost1_5',2.6],['zombie2',1.2],['robot2',-1.2],['hitman2',0.2]];
      chars.forEach((c,i)=>g.add.sprite(95+(i%3)*175,360+Math.floor(i/3)*190,c[0]).setScale(1.25).setRotation(c[1]).setDepth(9000));
      g.add.sprite(140,760,'bossA2').setScale(1.05).setRotation(.5).setDepth(9000);
      g.add.sprite(400,760,'bossB2').setScale(1.05).setRotation(2.6).setDepth(9000);
      // تجارب نص البانر
      g.txt(270,90,'شبحك ظهر! ابعد عنه',40,'#ff9bd9').setDepth(9500);
      g.txt(270,140,'شبحك ظهر! ابعد عنه',40,'#7dffb0',{style:{rtl:false}}).setDepth(9500);
    }""")
    pg.wait_for_timeout(700)
    pg.screenshot(path=f"{prefix}-closeup.png",timeout=90000)
    b.close()
print("ERRORS:",json.dumps(errs,ensure_ascii=False))
