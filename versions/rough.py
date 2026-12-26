"""The rough-handling tester. Plays the real page with messy fingers: several at once, sliding off buttons, system gestures
that steal a touch, turning the device, switching apps, reloading in the middle of a fight, double-tapping every menu.
After each mess it checks: no errors, the fight still runs, every button still works, nothing is stuck down, progress is kept.
  python3 versions/rough.py webkit|chrome [seconds per fight] [first fight] [last fight] [seed]
webkit is Safari's engine (Ubuntu: webkit2gtk-driver, xvfb, selenium)."""
import json, random, sys, time, os, threading, http.server, functools
ENGINE = sys.argv[1] if len(sys.argv) > 1 else 'webkit'; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 10; A = int(sys.argv[3]) if len(sys.argv) > 3 else 1; B = int(sys.argv[4]) if len(sys.argv) > 4 else 32; SEED = int(sys.argv[5]) if len(sys.argv) > 5 else 1
rnd = random.Random(SEED); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/index.html?touch'
SIZES = [(1080, 810), (810, 1080), (844, 390), (667, 375)]  # iPad both ways, two iPhones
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
import re; IDS = re.findall(r"\{ id: '([^']+)'", open(os.path.join(ROOT, 'versions/adventure/adventure.js')).read())
def save(g, **k): g.js("localStorage.setItem('scrapasaurs.adventure',arguments[0])", json.dumps(dict(dict(level='rookie', won={i: 'champion' for i in IDS}, ups={}, lessons={}, shown={'rampage': 1, 'showdown': 1, 'titan': 1}, beaten=[], owe=0), **k)))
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

def journey(g):
    """From a new save to the end, winning quickly, with double taps and reloads on every screen."""
    g.js('localStorage.clear()'); g.load(); g.size(*SIZES[2])
    for i in range(32):
        where = f'journey {i + 1}'; q = g.state(); won = len(q['save']['won'])
        if won != i: bug(where, f'the map shows {won} wins'); return
        shut = g.js("return [...document.querySelectorAll('.path [disabled]')].length"); cards = g.js("return document.querySelectorAll('.path canvas').length")
        if cards not in (8, 12): bug(where, f'{cards} cards on the map')
        if i == 0 and shut != 3: bug(where, f'{shut} locked cards at the start')
        if i == 0: g.js('VGame.start(3)'); time.sleep(.2); g.state()['mode'] == 'fight' and bug(where, 'a locked boss could be started')
        g.js("const b=document.querySelector('#screen .go');b.click();b.click()"); time.sleep(.3)
        for _ in range(4):
            q = g.state()
            if q['mode'] == 'fight': break
            g.js("const b=document.querySelector('#screen .go');if(b){b.click();b.click()}"); time.sleep(.3)
        if q['mode'] != 'fight': bug(where, 'could not start: ' + q['menu']); return
        if i % 3 == 1: # reload in the middle of a fight
            g.js('R.chaos(500)'); time.sleep(.7); g.load(); done['reloads'] += 1; q = g.state()
            if len(q['save']['won']) != i or sum(q['save']['ups'].values()) != min(30, i): bug(where, f'a reload lost progress {len(q["save"]["won"])} {q["save"]["ups"]}')
            g.js("document.querySelector('#screen .go').click()"); time.sleep(.3)
        if i % 5 == 0: # loses once first: it must show in his record
            g.js("VGame.f.over='lose'")
            for _ in range(80):
                if g.state()['mode'] == 'result': break
                time.sleep(.1)
            g.js("document.querySelector('#screen .go').click()"); time.sleep(.4)
        g.js("const f=VGame.f;f.over='win'")
        for _ in range(80):
            if g.state()['mode'] == 'result': break
            time.sleep(.1)
        q = check(g, where)
        if q['mode'] != 'result': bug(where, 'no result screen'); return
        if not q['ways']: bug(where, 'result screen with no button to press')
        if i % 2: # closes the game before choosing the upgrade
            g.load(); done['reloads'] += 1; q = g.state()
            if i < 30 and 'take' not in q['go']: bug(where, 'the upgrade was lost by a reload: ' + q['menu'])
        if i < 30:
            over = g.js("const s=document.querySelector('#screen'),b=[...s.querySelectorAll('[data-go=take]')],r=b.map(x=>x.getBoundingClientRect());const out=r.some(q=>q.bottom>innerHeight+2||q.top<-2);b[0].click();b[0].click();b[1]&&b[1].click();return out"); time.sleep(.3)
            if over: bug(where, 'an upgrade is outside the screen')
            q = check(g, where); n = sum(q['save']['ups'].values())
            if n != i + 1: bug(where, f'has {n} upgrades after {i + 1} wins')
        if 3 <= i % 4 or i == 31: # the parts he has won are in the Workshop, and stay on after a reload
            g.js("VGame.ACT.shop('weapon')"); time.sleep(.2); q = check(g, where); own = g.js("return [...document.querySelectorAll('.rack button:not(.lock)')].map(b=>b.dataset.v)")
            if not own or 'jaws' not in own: bug(where, 'the Workshop is empty')
            else:
                w = own[-1]; g.js("document.querySelector(`.rack [data-v=${arguments[0]}]`).click()", w); time.sleep(.2); g.js("document.querySelector('.stand .light').click();document.querySelector('.stand .heavy').click()"); time.sleep(.8); check(g, where); g.load(); done['reloads'] += 1
                if g.state()['save']['gear']['weapon'] != w: bug(where, 'the weapon was lost by a reload')
        g.js("VGame.ACT.shop('map')"); time.sleep(.2)
        if i % 4 == 2: g.load(); done['reloads'] += 1
    q = g.state(); rec = q['save']['rec'].get('rookie') or list(q['save']['rec'].values())[0]; print('  journey done, wins', len(q['save']['won']), 'champion', q['save'].get('done'), 'tries', sum(r['t'] for r in rec.values()), flush=True)
    if len(q['save']['won']) != 32 or sum(r['t'] for r in rec.values()) != 39 or sum(r['w'] for r in rec.values()) != 32: bug('journey', 'the record is wrong')

def strange_saves(g):
    for name, v in {'a weapon he never won': json.dumps({'level': 'rookie', 'won': {}, 'gear': {'weapon': 'hammer', 'legs': 'jaws', 'boiler': 7}, 'seen': 3}), 'empty text': '', 'not a save': '{oops', 'a number': '7', 'null': 'null', 'an old save': json.dumps({'level': 'gone', 'step': 3}), 'half a save': json.dumps({'step': 99}), 'broken record': json.dumps({'won': 5, 'rec': {'rookie': 3}, 'owe': 1}), 'the old map': json.dumps({'level': 'rookie', 'step': 7, 'ups': {'plates': 3, 'teeth': 3, 'roll': 1}, 'shown': {}, 'lessons': {}, 'owe': 0}), 'wrong upgrade': json.dumps({'step': 2, 'ups': {'laser': 2}})}.items():
        g.js("localStorage.setItem('scrapasaurs.adventure',arguments[0])", v); g.load(); q = check(g, 'save: ' + name)
        if name == 'the old map' and (len(q['save']['won']) != 7 or not q['save']['won'].get('rampage:forge') or q['save']['won'].get('showdown:boss')): bug('save: ' + name, 'old progress was not carried over')
        if not q['ways']: bug('save: ' + name, 'nothing to press'); continue
        g.js("const b=document.querySelector('#screen .go')||document.querySelector('#screen button');b.click()"); time.sleep(.3); g.js("const b=document.querySelector('#screen .go');b&&VGame.mode!=='fight'&&b.click()"); time.sleep(.5); check(g, 'save: ' + name)

if __name__ == '__main__':
    if ENGINE == 'webkit' and not os.environ.get('DISPLAY'): os.execvp('xvfb-run', ['xvfb-run', '-a', '-s', '-screen 0 1400x1300x24', sys.executable] + sys.argv)
    g = Page(); g.open(URL); g.ready(); print(g.js('return navigator.userAgent'), flush=True)
    if A == 0: strange_saves(g); journey(g)
    else:
        W = ['jaws', 'claws', 'hammer', 'drill', 'anchor']
        for i in range(A - 1, B): save(g, gear={'weapon': W[(i + SEED) % 5], 'legs': ['legs', 'treads', 'boots'][i % 3], 'boiler': ['royal', 'turbo'][i % 2]}, seen={}); g.load(); rough_fight(g, i); print(f'fight {i + 1} done', flush=True)
    g.quit(); print(json.dumps(done)); print('PROBLEMS:', len(bugs)); [print(' ', *b) for b in bugs]
