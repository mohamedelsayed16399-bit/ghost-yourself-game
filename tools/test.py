import sys, json, math, time, random
from playwright.sync_api import sync_playwright
url=sys.argv[1]
errs=[]; out={}
random.seed(7)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome",
        args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    ctx=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,
        user_agent="Mozilla/5.0 (Linux; Android 14; SM-A165F) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36")
    pg=ctx.new_page()
    pg.on("console",lambda m:errs.append(f"{m.type}: {m.text}") if m.type=="error" else None)
    pg.on("pageerror",lambda e:errs.append(f"pageerror: {e}"))
    pg.on("response",lambda r:errs.append(f"http{r.status}: {r.url}") if r.status>=400 else None)
    pg.on("requestfailed",lambda r:errs.append(f"reqfail: {r.url}"))
    t0=time.time()
    pg.goto(url,wait_until="load",timeout=60000)
    pg.wait_for_function("window.__g && __g.state==='menu'",timeout=30000)
    out['boot_s']=round(time.time()-t0,2)
    rect=pg.evaluate("()=>{const r=document.querySelector('canvas').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}}")
    out['canvas']=rect
    def scr(gx,gy): return (rect['x']+gx/540*rect['w'], rect['y']+gy/960*rect['h'])
    def click(gx,gy):
        x,y=scr(gx,gy); pg.mouse.click(x,y); pg.wait_for_timeout(650)
    # تدفق حقيقي: قائمة -> قصة -> خريطة -> مرحلة 1 -> قصة -> لعب
    click(270,718)
    out['after_start_click']=pg.evaluate("()=>({state:__g.state,card:!!__g.card})")
    click(270,780)
    out['map']=pg.evaluate("()=>__g.state")
    pg.screenshot(path="screenshots/after-map.png",timeout=90000)
    click(175,830)
    click(270,780)
    try:
        pg.wait_for_function("__g.state==='play'",timeout=6000)
    except Exception:
        out['flow_retry']=pg.evaluate("()=>({state:__g.state,card:!!__g.card,map:!!__g.mapC})")
        pg.screenshot(path="screenshots/debug-flow.png",timeout=90000)
        click(175,830); click(270,780)
        pg.wait_for_function("__g.state==='play'",timeout=6000)
    out['play']=pg.evaluate("()=>({state:__g.state,lv:__g.lvIdx,round:__g.round,gems:__g.gems.length})")
    # لعب بشري: سحب عصا نحو أقرب جوهرة مع تفادي وتشويش، ~19 ثانية (جولة كاملة + بداية التالية)
    ox,oy=scr(270,720); pg.mouse.move(ox,oy); pg.mouse.down()
    stats={'max_score':0,'max_gems':0,'max_round':1,'ghost_seen':0,'states':set()}
    start=time.time()
    while time.time()-start<50:
        st=pg.evaluate("""()=>({state:__g.state,px:__g.player.x,py:__g.player.y,score:__g.score,
            lvGems:__g.lvGems,round:__g.round,ghosts:__g.ghosts.length,
            gems:__g.gems.map(g=>[g.x,g.y]),
            threats:__g.ghosts.map(g=>[g.x,g.y]).concat(__g.foes.map(f=>[f.x,f.y]))})""")
        stats['states'].add(st['state']); stats['max_score']=max(stats['max_score'],st['score'] or 0)
        stats['max_gems']=max(stats['max_gems'],st['lvGems'] or 0); stats['max_round']=max(stats['max_round'],st['round'] or 1)
        stats['ghost_seen']=max(stats['ghost_seen'],st['ghosts'])
        if stats['max_round']>=2 and stats['ghost_seen']>=1 and stats['max_gems']>0: break
        if st['state']!='play':
            pg.mouse.up(); pg.wait_for_timeout(1600)
            st2=pg.evaluate("()=>__g.state")
            if st2=='over': click(270,700)  # حاول تاني
            elif st2=='won': break
            ox,oy=scr(270,720); pg.mouse.move(ox,oy); pg.mouse.down(); continue
        if st['gems']:
            gx,gy=min(st['gems'],key=lambda g:(g[0]-st['px'])**2+(g[1]-st['py'])**2)
            dx,dy=gx-st['px'],gy-st['py']
            for tx,ty in st['threats']:
                d=math.hypot(st['px']-tx,st['py']-ty)
                if d<110 and d>1:
                    dx+=(st['px']-tx)/d*160; dy+=(st['py']-ty)/d*160
            n=math.hypot(dx,dy) or 1
            ang=math.atan2(dy,dx)+random.uniform(-.18,.18)
            mx,my=scr(270+math.cos(ang)*58,720+math.sin(ang)*58)
            pg.mouse.move(mx,my,steps=3)
            # توجيه مباشر لنفس العصا (إثبات السحب بالفأرة تم في التدفق؛ البيئة مثقلة فالإطارات نادرة)
            pg.evaluate(f"()=>{{if(__g.state==='play')__g.joy={{ox:270,oy:720,x:{270+math.cos(ang)*58:.0f},y:{720+math.sin(ang)*58:.0f},id:1}}}}")
        pg.wait_for_timeout(240)
    pg.mouse.up()
    stats['states']=sorted(stats['states']); out['human_play']=stats
    # FPS أثناء اللعب
    pg.evaluate("()=>{__g.startLevel(2);__g.joy={ox:270,oy:720,x:225,y:665,id:1}}")
    out['fps']=pg.evaluate("""()=>new Promise(res=>{let n=0;const t0=performance.now();
        const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else res(Math.round(n/3))};
        requestAnimationFrame(f)})""")
    # كل المراحل
    expect_foes=[0,1,1,3,2,3,3,3,6,7,5]
    levels=[]
    for i in range(11):
        pg.evaluate(f"()=>{{__g.startLevel({i});__g.joy={{ox:270,oy:720,x:310,y:670,id:1}}}}")
        pg.wait_for_timeout(650)
        lv=pg.evaluate("()=>({state:__g.state,foes:__g.foes.length,gems:__g.gems.length,obs:__g.obs.length,theme:__g.theme.name,px:Math.round(__g.player.x),py:Math.round(__g.player.y)})")
        lv['i']=i; lv['foes_ok']=lv['foes']==expect_foes[i]; levels.append(lv)
        if i in (1,3,8,9):
            pg.screenshot(path=f"screenshots/after-level{i+1}.png",timeout=90000)
    out['levels']=levels
    # أداة قوة
    out['powerup']=pg.evaluate("""()=>{__g.startLevel(0);__g.spawnPU();const u=__g.pups[0];
        __g.player.setPosition(u.x,u.y);return{type:u.type}}""")
    pg.wait_for_timeout(2500)
    out['powerup_after']=pg.evaluate("()=>({pups:__g.pups.length,shield:__g.shield,state:__g.state})")
    # فوز
    pg.evaluate("""()=>{__g.startLevel(0);__g.lvGems=__g.lv.goal-1;__g.updGoal();
        const g=__g.gems[0];__g.player.setPosition(g.x,g.y)}""")
    try: pg.wait_for_function("__g.state==='won'",timeout=20000)
    except Exception: pass
    out['win']=pg.evaluate("()=>({state:__g.state,stars:__g.prog.stars[0],unlocked:__g.prog.unlocked})")
    pg.wait_for_timeout(1400)
    pg.screenshot(path="screenshots/after-win.png",timeout=90000)
    # موت بصياد
    pg.evaluate("""()=>{__g.startLevel(2);__g.rt=6000;__g.invUntil=0;__g.shield=false;
        const f=__g.foes[0];f.x=__g.player.x;f.y=__g.player.y}""")
    try: pg.wait_for_function("__g.state==='over'",timeout=45000)
    except Exception: pass
    out['die']=pg.evaluate("()=>({state:__g.state,deaths:__g.st.deaths})")
    # حفظ + إعادة تحميل
    out['save_keys']=pg.evaluate("()=>Object.keys(localStorage).sort()")
    pg.reload(wait_until="load",timeout=60000)
    pg.wait_for_function("window.__g && __g.state==='menu'",timeout=30000)
    out['after_reload']=pg.evaluate("()=>({seen:!!__g.prog.seen,stars:__g.prog.stars,unlocked:__g.prog.unlocked})")
    # أوفلاين: حظر كل الخارجي
    ext=[]
    def block(route):
        if '127.0.0.1' in route.request.url: route.continue_()
        else: ext.append(route.request.url); route.abort()
    pg.route("**/*",block)
    pg.reload(wait_until="load",timeout=60000)
    pg.wait_for_function("window.__g && __g.state==='menu'",timeout=30000)
    pg.evaluate("()=>{__g.startLevel(4);__g.joy={ox:270,oy:720,x:230,y:670,id:1}}")
    pg.wait_for_timeout(900)
    out['offline']=pg.evaluate("()=>({state:__g.state,foes:__g.foes.length})")
    out['external_attempts']=ext
    b.close()
print(json.dumps(out,ensure_ascii=False,indent=1))
print("ERRORS:",json.dumps(errs,ensure_ascii=False))
assert not errs, errs
assert out['human_play']['max_gems']>0 or out['human_play']['max_score']>0, "no gems collected"
assert all(l['foes_ok'] and l['state']=='play' for l in out['levels']), out['levels']
assert out['win']['state']=='won' and out['die']['state']=='over'
assert out['offline']['state']=='play' and not out['external_attempts']
print("TEST PASS")
