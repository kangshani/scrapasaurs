"""The rough-handling tester. Plays the real page with messy fingers: several at once, sliding off buttons, system gestures
that steal a touch, turning the device, switching apps, reloading in the middle of a fight, double-tapping every menu.
After each mess it checks: no errors, the fight still runs, every button still works, nothing is stuck down, progress is kept.
  python3 versions/rough.py webkit|chrome [seconds per fight] [first fight] [last fight] [seed]
webkit is Safari's engine (Ubuntu: webkit2gtk-driver, xvfb, selenium)."""
import json, random, sys, time, os, threading, http.server, functools
ENGINE = sys.argv[1] if len(sys.argv) > 1 else 'webkit'; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 10; A = int(sys.argv[3]) if len(sys.argv) > 3 else 1; B = int(sys.argv[4]) if len(sys.argv) > 4 else 34; SEED = int(sys.argv[5]) if len(sys.argv) > 5 else 1
rnd = random.Random(SEED); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self): # a page that is closed while loading is not an error
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/index.html?touch'
SIZES = [(1080, 740), (810, 1010), (844, 340), (667, 331)]  # iPad both ways, two iPhones, with the bars that Safari keeps on the screen
WATCH = """if(!window.R){window.R={errs:[],n:0};addEventListener('error',e=>R.errs.push(String(e.message)+' '+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>R.errs.push('promise '+String(e.reason)));const ce=console.error;console.error=(...a)=>{R.errs.push(a.join(' '));ce.apply(console,a)};
R.ev=(t,x,y,id)=>{const el=document.elementFromPoint(x,y)||document.body;el.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y}));if(t==='pointerup'){const b=el.closest&&el.closest('button,a');if(b&&b.closest('#screen,#hud')&&!b.disabled&&b.tagName!=='A')b.click()}};
R.mid=k=>{const el=document.querySelector('#pad [data-k='+k+']');if(!el)return null;const r=el.getBoundingClientRect();return r.width?[r.x+r.width/2,r.y+r.height/2,r.width]:null};
R.down={};R.chaos=ms=>{const end=performance.now()+ms,ks=['light','heavy','block','dodge','ranged','heal','left','right'];const go=()=>{if(performance.now()>end){for(const id in R.down){const q=R.down[id];R.ev(Math.random()<.3?'pointercancel':'pointerup',q[0],q[1],+id)}R.down={};R.busy=false;return}
const ids=Object.keys(R.down),r=Math.random();if(ids.length<6&&r<.5){const q=R.mid(ks[Math.floor(Math.random()*8)]);if(q){let id=1;while(R.down[id])id++;const x=q[0]+(Math.random()-.5)*q[2]*1.25,y=q[1]+(Math.random()-.5)*q[2]*1.25;R.down[id]=[x,y];R.ev('pointerdown',x,y,id);R.n++}}
else if(ids.length&&r<.62){const id=ids[Math.floor(Math.random()*ids.length)],q=R.down[id];q[0]+=(Math.random()-.5)*160;q[1]+=(Math.random()-.5)*90;R.ev('pointermove',q[0],q[1],+id)}
else if(ids.length){const id=ids[Math.floor(Math.random()*ids.length)],q=R.down[id];delete R.down[id];R.ev(r>.97?'pointercancel':'pointerup',q[0],q[1],+id)}
setTimeout(go,8+Math.random()*50)};R.busy=true;go()};
R.state=()=>{const V=VGame,f=V.f,p=f&&f.p,sc=document.getElementById('screen'),bs=[...sc.querySelectorAll('button:not([disabled]),a')].filter(b=>{const r=b.getBoundingClientRect();return r.width>20&&r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0});return{mode:V.mode,t:f&&f.t,over:f&&f.over,hp:p&&p.hp,max:p&&p.max,x:p&&p.x,st:p&&p.state,cans:p&&p.cans,menu:sc.innerText.slice(0,40),ways:bs.length,go:bs.length?bs.map(b=>b.dataset.go||b.tagName).join(','):'',held:Object.keys(V.held).filter(k=>V.held[k]),lesson:!!V.lesson,save:JSON.parse(JSON.stringify(V.save)),errs:R.errs.splice(0),n:R.n}};}"""
SEEN = "window.S0=[];clearInterval(window.S1);{let l='',lt=0;window.S1=setInterval(()=>{const p=VGame.f&&VGame.f.p;if(!p)return;if(p.state!==l||p.t<lt)S0.push(p.state);l=p.state;lt=p.t},3)}"
IMMORTAL = "clearInterval(window.K1);window.K1=setInterval(()=>{const f=VGame.f;if(!f||f.over)return;const p=f.p;p.hp=Math.max(p.hp,p.max*.6);if('fire' in p)p.fire=5;else if(!(p.ramp>0))p.power=62;p.ramp=Math.min(p.ramp||0,.2);p.cans=2;if(f.r&&f.r.core)f.r.core=f.r.max;if(f.r&&f.r.parts)for(const k in f.r.parts)f.r.parts[k].hp=f.r.parts[k].max},25)"
FINE = {'light': ['light', 'dash', 'exec', 'throw', 'rip'], 'heavy': ['heavy', 'dash', 'exec', 'throw', 'rip'], 'block': ['block'], 'dodge': ['dodge'], 'ranged': ['ranged', 'roar', 'dash', 'exec', 'throw', 'rip'], 'heal': ['heal']}

class Page:
    def __init__(s):
        if ENGINE == 'webkit':
            from selenium import webdriver
            from selenium.webdriver.webkitgtk.options import Options
            from selenium.webdriver.webkitgtk.service import Service
            o = Options(); o.binary_location = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation'); s.d = webdriver.WebKitGTK(options=o, service=Service('/usr/bin/WebKitWebDriver')); s.js = lambda c, *a: s.d.execute_script(c, *a); s.open = s.d.get; s.size = lambda w, h: s.d.set_window_size(w, h + s.bar()); s.quit = s.d.quit
        else:
            from playwright.sync_api import sync_playwright
            s.p = sync_playwright().start(); s.b = s.p.chromium.launch(executable_path='/usr/bin/google-chrome'); s.g = s.b.new_context(has_touch=True).new_page(); s.js = lambda c, *a: s.g.evaluate('([c,a])=>new Function(c).apply(null,a)', [c, list(a)]); s.open = s.g.goto; s.size = lambda w, h: s.g.set_viewport_size({'width': w, 'height': h}); s.quit = lambda: (s.b.close(), s.p.stop())
    def bar(s): return s.js('return outerHeight-innerHeight') or 0
    def state(s): return s.js('return R.state()')
    def load(s): s.open(URL); s.ready()
    def ready(s):
        for _ in range(100):
            if s.js('return !!(window.VGame&&document.readyState==="complete")'): break
            time.sleep(.1)
        s.js(WATCH)

bugs = []; done = {'fights': 0, 'presses': 0, 'probes': 0, 'reloads': 0, 'turns': 0, 'switches': 0}
def bug(where, what): bugs.append((where, what)); print('  PROBLEM', where, what, flush=True)
def check(g, where):
    q = g.state(); [bug(where, 'error: ' + e) for e in q['errs']]
    if q['hp'] is not None and not (isinstance(q['hp'], (int, float)) and 0 <= q['hp'] <= q['max'] + .01 and isinstance(q['x'], (int, float))): bug(where, f'broken numbers {q["hp"]} {q["x"]}')
    return q
import re; IDS = re.findall(r"\{ id: '([^']+)'", open(os.path.join(ROOT, 'versions/adventure/rules.js')).read())
W = ['jaws', 'claws', 'hammer', 'drill', 'anchor', 'tachi', 'great', 'twin']; LOOKS = {'helmet': ['horn', 'crest'], 'body': ['plate', 'spikes'], 'legs': ['treads', 'boots'], 'tail': ['mace', 'blade'], 'boiler': ['turbo', 'royal']}; STATS = {'weapon': ['attack', 'critical'], 'helmet': ['health', 'critical'], 'body': ['health', 'block'], 'legs': ['speed', 'dodge'], 'tail': ['block', 'dodge'], 'boiler': ['attack', 'speed']}
def item(n, slot, t, c, lv): return {'id': n, 'slot': slot, 't': t, 'c': c, 'lv': lv, 's': {k: 1 for k in STATS[slot][:2 if c > 1 else 1]}}
def save(g, i): # everything beaten, a full set of items, another mix for every fight
    worn = {k: item(n + 1, k, v[(i + n) % 2], (i + n) % 5, 8) for n, (k, v) in enumerate(LOOKS.items())}; worn['weapon'] = item(9, 'weapon', W[(i + SEED) % 8], (i + 2) % 5, 8)
    g.js("localStorage.setItem('scrapasaurs.loot',arguments[0])", json.dumps({'level': 'rookie', 'lessons': {}, 'shown': {'rampage': 1, 'showdown': 1, 'titan': 1}, 'L': {'rookie': {'won': {k: 1 for k in IDS}, 'rec': {}, 'worn': worn, 'bag': [], 'scrap': 40, 'dry': 0, 'dryer': 0, 'n': 20, 'done': 1, 'orbs': 10, 'cloud': 1}}}))
def lively(g, where):
    for _ in range(3):
        a = g.state(); time.sleep(1.2); b = g.state()
        if a['mode'] != 'fight' or b['mode'] != 'fight' or a['over'] or b['over']: return True
        if b['t'] > a['t']: return True
        if 'Paused' in b['menu']: g.js('VGame.ACT.resume()')
    bug(where, f'the fight is frozen {b["st"]} lesson {b["lesson"]}'); return False
def probe(g, where):
    g.js(SEEN)
    for k in ['light', 'dodge', 'block', 'heavy', 'heal', 'ranged']:
        ok = False
        for attempt in range(2):
            for _ in range(60):
                q = g.js('const f=VGame.f;return [f.p.state,f.p.ramp>0,!!f.over]')
                if q[2]: return
                if q[0] == 'idle' and not q[1]: break
                time.sleep(.05)
            at = g.js('return R.mid(arguments[0])', k)
            if not at: bug(where, f'button {k} is not on the screen'); break
            g.js("if(arguments[2]==='heal')VGame.f.p.hp=VGame.f.p.max*.6;S0.length=0;R.ev('pointerdown',arguments[0],arguments[1],50);setTimeout(()=>R.ev('pointerup',arguments[0],arguments[1],50),50)", at[0], at[1], k)
            for _ in range(40):
                s = g.js('return S0')
                if any(x in FINE[k] for x in s): ok = True; break
                time.sleep(.05)
            done['probes'] += 1
            if ok: break
        if not ok: bug(where, f'button {k} did nothing (saw {s[-6:]})')
    time.sleep(.25); q = g.state()
    if q['held']: bug(where, f'stuck down: {q["held"]}')

def rough_fight(g, i):
    where = f'fight {i + 1}'; g.size(*SIZES[0]); g.js('VGame.start(arguments[0])', i); g.js(IMMORTAL); time.sleep(.4); end = time.time() + SECS; k = 0
    while time.time() < end:
        g.js('R.chaos(1500)'); time.sleep(.5); k += 1; what = rnd.choice(['turn', 'switch', 'none', 'none', 'pause'])
        if what == 'turn': w = rnd.choice(SIZES); g.size(*w); done['turns'] += 1
        elif what == 'switch': g.js("dispatchEvent(new Event('blur'))"); done['switches'] += 1; time.sleep(.2)
        elif what == 'pause': g.js("const b=document.getElementById('pause');b&&b.click()"); time.sleep(.15)
        time.sleep(1.1); q = check(g, where)
        if 'Paused' in q['menu']:
            if not q['ways']: bug(where, 'paused with no button on the screen')
            if q['held']: bug(where, f'held while paused {q["held"]}')
            g.js("const b=[...document.querySelectorAll('#screen button')].find(b=>b.dataset.go==='resume');b&&b.click()")
        if q['mode'] != 'fight': break
    g.size(*SIZES[k % 3 if k % 3 != 1 else 0]); time.sleep(.5)
    if g.state()['mode'] == 'fight' and not g.state()['over'] and lively(g, where): probe(g, where)
    q = check(g, where); done['presses'] += q['n']; g.js('R.n=0'); done['fights'] += 1

def until(g, js, secs=12):
    for _ in range(int(secs * 10)):
        if g.js('return !!(' + js + ')'): return True
        time.sleep(.1)
    return False
def have(q, lv='fighter'): return q['save']['L'].get(lv) or {'won': {}, 'rec': {}, 'bag': [], 'scrap': 0, 'worn': {}, 'n': 0}
OUT = """const o=[];for(const b of document.querySelectorAll('#screen button,#screen a')){const r=b.getBoundingClientRect(),n=b.textContent.slice(0,20);if(!r.width)continue;if(!b.closest('.rack')&&(r.bottom>innerHeight+2||r.top<-2||r.left<-2||r.right>innerWidth+2))o.push(n);
for(const c of b.querySelectorAll('b,small,canvas')){const q=c.getBoundingClientRect();if(q.width&&(q.bottom>r.bottom+2||q.top<r.top-2)){o.push('cut off: '+n);break}}}return o""" # nothing outside the screen, nothing cut off inside a card
def tap(g, sel): g.js("const b=document.querySelector(arguments[0]);if(b){b.click();b.click()}", sel) # every button gets a double tap
def journey(g):
    """From a new save to the end, winning quickly: opens every crate, wears, keeps and scraps, with double taps and reloads on every screen."""
    g.js('localStorage.clear()'); g.load(); g.size(*SIZES[2]); tries = 0
    for i in range(32):
        where = f'journey {i + 1}'; q = g.state(); L = have(q); won = len(L['won'])
        if won != i: bug(where, f'the map shows {won} wins'); return
        shut = g.js("return [...document.querySelectorAll('.path [disabled]')].length"); cards = g.js("return document.querySelectorAll('.path canvas').length")
        if cards not in (8, 12): bug(where, f'{cards} cards on the map')
        if i == 0 and shut != 3: bug(where, f'{shut} locked cards at the start')
        if i == 0: g.js('VGame.start(3)'); time.sleep(.2); g.state()['mode'] == 'fight' and bug(where, 'a locked boss could be started')
        for _ in range(5):
            if g.js("return !!document.querySelector('.path')"): g.js('VGame.start(SSAdventure.next(VGame.save))') # the big button may say Win items instead
            else: tap(g, '#screen .go')
            time.sleep(.3); q = g.state()
            if q['mode'] == 'fight': break
        if q['mode'] != 'fight': bug(where, 'could not start: ' + q['menu']); return
        if i % 3 == 1: # reload in the middle of a fight
            g.js('R.chaos(500)'); time.sleep(.7); g.load(); done['reloads'] += 1; q = g.state(); M = have(q)
            if len(M['won']) != i or M['worn'] != L['worn'] or M['bag'] != L['bag'] or M['scrap'] != L['scrap']: bug(where, 'a reload lost progress')
            g.js('VGame.start(SSAdventure.next(VGame.save))'); time.sleep(.3)
        if i % 5 == 0: # loses once first: it must show in his record, and nothing may drop
            g.js("VGame.f.over='lose'"); tries += 1
            if not until(g, "VGame.mode==='result'"): bug(where, 'no result after losing')
            q = check(g, where); have(q).get('box') and bug(where, 'an item dropped after a loss'); [bug(where, f'outside the screen: {x}') for x in g.js(OUT)]; g.js("[...document.querySelectorAll('#screen [data-go=fight]')].find(b=>!b.dataset.v).click()"); time.sleep(.4)
        g.js("const f=VGame.f;f.over='win'"); tries += 1
        if not until(g, "VGame.mode==='result'"): bug(where, 'no result screen'); return
        q = check(g, where); X = have(q).get('box')
        if not X: bug(where, 'no item after a win'); return
        if i % 2: # closes the game before opening the crate
            g.load(); done['reloads'] += 1; q = g.state()
            if have(q).get('box') != X: bug(where, 'the crate was lost by a reload'); return
        if not g.js("return !!document.querySelector('[data-go=crate]')"): bug(where, 'no crate to open: ' + q['menu']); return
        g.size(*SIZES[i % 4]); tap(g, '[data-go=crate]')
        if not until(g, "document.querySelector('.loot.open')"): bug(where, 'the crate did not open'); return
        time.sleep(.2); [bug(where, f'outside the screen: {x}') for x in g.js(OUT)]; full = g.js("return document.querySelector('[data-v=keep]').disabled"); do = ['wear', 'keep', 'scrap', 'wear'][i % 4]; do = 'wear' if full and do == 'keep' else do; q0 = have(g.state()); tap(g, f'[data-v={do}]'); time.sleep(.3); q = check(g, where); M = have(q)
        if M.get('box'): bug(where, f'{do} did nothing'); return
        on = M['worn'][X['slot']]['id'] == X['id']; kept = any(b['id'] == X['id'] for b in M['bag']); had = q0['worn'][X['slot']]
        if (do == 'wear') != on or (do == 'keep') != kept: bug(where, f'{do}: the item went to the wrong place')
        if do == 'scrap' and M['scrap'] - q0['scrap'] != [1, 2, 4, 8, 16][X['c']]: bug(where, 'wrong scrap')
        if do == 'wear' and had['id'] and not any(b['id'] == had['id'] for b in M['bag']) and M['scrap'] == q0['scrap']: bug(where, 'the old item disappeared')
        if any(sum(b['slot'] == k for b in M['bag']) > 4 for k in STATS): bug(where, 'the bag is too full')
        [bug(where, f'outside the screen: {x}') for x in g.js(OUT)]
        if i % 4 == 3: # the Workshop: looks at everything, wears a spare, powers up, scraps, and it is all still there after a reload
            for k in STATS:
                g.js("VGame.act('shop',arguments[0])", k); time.sleep(.12); [bug(where, f'Workshop {k}: outside the screen: {x}') for x in g.js(OUT)]; n = g.js("return document.querySelectorAll('.rack button').length"); a = have(g.state())
                if n != 1 + sum(b['slot'] == k for b in a['bag']): bug(where, f'the Workshop shows {n} of {k}')
                if n > 1: tap(g, '.rack button:last-of-type'); time.sleep(.1); w = have(g.state())['worn'][k]['id']; tap(g, '[data-go=puton]'); time.sleep(.1); have(g.state())['worn'][k]['id'] == w and bug(where, f'could not wear the spare {k}')
                b0 = have(g.state()); can = g.js("const b=document.querySelector('[data-go=raise]');return !!b&&!b.disabled")
                if can: g.js("document.querySelector('[data-go=raise]').click()"); time.sleep(.1); b1 = have(g.state()); b1['scrap'] < b0['scrap'] and b1['worn'][k]['lv'] == b0['worn'][k]['lv'] + 1 or bug(where, f'Power up {k} went wrong')
                if k == 'weapon': g.js("document.querySelector('.stand .light').click();document.querySelector('.stand .heavy').click()"); time.sleep(.8)
                check(g, where)
            a = have(g.state()); g.load(); done['reloads'] += 1; b = have(g.state()); (a['worn'], a['bag'], a['scrap']) != (b['worn'], b['bag'], b['scrap']) and bug(where, 'the Workshop was lost by a reload')
        g.js("VGame.act('shop','map')"); time.sleep(.2)
        if i % 4 == 2: g.load(); done['reloads'] += 1
        if i == 9: # another level is another game
            g.js("VGame.ACT.level('easy')"); time.sleep(.2); q = check(g, where); E = have(q, 'easy'); (E['won'] or E['bag'] or E['scrap'] or E['worn']['weapon']['id']) and bug(where, 'Easy is not empty'); g.js("VGame.ACT.level('fighter')"); time.sleep(.2); len(have(g.state())['won']) != 10 and bug(where, 'progress did not come back')
    L = have(g.state()); print('  journey done, wins', len(L['won']), 'champion', L.get('done'), 'tries', sum(r['t'] for r in L['rec'].values()), 'items', L['n'], flush=True)
    if len(L['won']) != 32 or sum(r['t'] for r in L['rec'].values()) != tries or sum(r['w'] for r in L['rec'].values()) != 32 or L['n'] != 32: bug('journey', 'the record is wrong')

def strange_saves(g):
    ok = {'won': {}, 'rec': {}, 'bag': [], 'scrap': 0, 'dry': 0, 'dryer': 0, 'n': 0, 'done': 0}
    for name, v in {'empty text': '', 'not a save': '{oops', 'a number': '7', 'null': 'null', 'unknown level': json.dumps({'level': 'gone'}), 'levels are a list': json.dumps({'L': []}), 'level is a word': json.dumps({'level': 'rookie', 'L': {'rookie': 'x', 'moon': {}}}), 'no items': json.dumps({'level': 'rookie', 'L': {'rookie': dict(ok, worn={})}}), 'broken items': json.dumps({'level': 'rookie', 'L': {'rookie': dict(ok, worn={'weapon': {'slot': 'legs'}, 'hat': 3}, bag=[None, 7, {'slot': 'tail'}, item(3, 'legs', 'wings', 2, 1)], scrap='many', box={'slot': 'x'})}}), 'an unknown weapon': json.dumps({'level': 'rookie', 'L': {'rookie': dict(ok, worn={'weapon': item(2, 'weapon', 'laser', 4, 9)})}})}.items():
        g.js("localStorage.clear();localStorage.setItem('scrapasaurs.loot',arguments[0])", v); g.load(); q = check(g, 'save: ' + name)
        if not q['ways']: bug('save: ' + name, 'nothing to press'); continue
        for _ in range(3): g.js("const b=document.querySelector('#screen .go');b&&VGame.mode!=='fight'&&b.click()"); time.sleep(.3)
        g.state()['mode'] != 'fight' and bug('save: ' + name, 'could not start a fight'); check(g, 'save: ' + name)
    old = {'level': 'easy', 'sound': False, 'won': {'rampage:yard': 'easy'}, 'ups': {'plates': 2}, 'gear': {'weapon': 'hammer'}, 'shown': {'rampage': 1}, 'lessons': {}}
    g.js("localStorage.clear();localStorage.setItem('scrapasaurs.adventure',arguments[0])", json.dumps(old)); g.load(); q = check(g, 'save: before items'); s = q['save']; (s['level'] != 'easy' or s['sound'] or have(q, 'easy')['won']) and bug('save: before items', 'settings should stay and progress start again'); json.loads(g.js("return localStorage.getItem('scrapasaurs.adventure')")) != old and bug('save: before items', 'the old save was changed')

if __name__ == '__main__':
    if ENGINE == 'webkit' and not os.environ.get('DISPLAY'): os.execvp('xvfb-run', ['xvfb-run', '-a', '-s', '-screen 0 1400x1300x24', sys.executable] + sys.argv)
    g = Page(); g.open(URL); g.ready(); print(g.js('return navigator.userAgent'), flush=True)
    if A == 0: strange_saves(g); journey(g)
    else:
        for i in range(A - 1, B): save(g, i); g.load(); rough_fight(g, i); print(f'fight {i + 1} done', flush=True)
    g.quit(); print(json.dumps(done)); print('PROBLEMS:', len(bugs)); [print(' ', *b) for b in bugs]
