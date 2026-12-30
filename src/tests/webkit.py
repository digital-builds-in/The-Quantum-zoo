"""Smoke test in WebKitGTK (the engine family Safari uses; not Safari itself).
Needs webkit2gtk-driver, selenium and Xvfb:  xvfb-run -a python3 tests/webkit.py ../quantum-zoo-7.html"""
import json, pathlib, subprocess, sys, time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options

file = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parents[2] / 'quantum-zoo-7.html').resolve()
routes = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./t.js').R))"], cwd=pathlib.Path(__file__).parent))
o = Options(); o.add_argument('--automation')
o.binary_location = next(str(p) for p in pathlib.Path('/usr/lib').glob('*/webkit2gtk-4.*/MiniBrowser'))
d = webdriver.WebKitGTK(options=o)
bad = []
try:
    for width in (390, 1366):
        d.set_window_size(width, 800)
        d.get(file.as_uri()); time.sleep(2)
        d.execute_script("window.__errs=[];addEventListener('error',e=>__errs.push(e.message));addEventListener('unhandledrejection',e=>__errs.push(String(e.reason)));const c=console.error;console.error=(...a)=>{__errs.push(a.join(' '));c(...a)}")
        real = d.execute_script('return innerWidth')
        for r in routes:
            d.execute_script('location.hash=arguments[0]', r); time.sleep(.35)
            info = d.execute_script("return {n:document.querySelector('#main').innerText.length,over:document.documentElement.scrollWidth-innerWidth,e:__errs.splice(0),nan:/\\bNaN\\b|\\bundefined\\b/.test(document.querySelector('#main').innerText)}")
            if info['n'] < 40 or info['over'] > 0 or info['e'] or info['nan']: bad.append((width, r, info))
        # a few real clicks
        for r, js in [('lab-two', "document.querySelector('#main button').click()"), ('lab-teleport', "document.querySelector('#main button').click()"), ('home', "document.querySelector('#theme').click()")]:
            d.execute_script('location.hash=arguments[0]', r); time.sleep(.5); d.execute_script(js); time.sleep(.3)
            e = d.execute_script('return __errs.splice(0)')
            if e: bad.append((width, r, e))
        d.execute_script("location.hash='home';document.querySelector('#theme').click()"); time.sleep(1.2)
        pathlib.Path(f'/tmp/claude-0/webkit-{width}.png').write_bytes(d.get_screenshot_as_png())
        print('asked', width, 'got', real, ':', len(routes), 'routes')
    print(d.capabilities.get('browserName'), d.capabilities.get('browserVersion'), 'problems:', bad)
finally:
    d.quit()
