#!/usr/bin/env python3
"""Builds the site. Usage: python3 build.py [out.html] [--single | --fragment]
Default: the page plus an assets/ folder beside it, so libraries and fonts load only when needed.
--single: everything inside one HTML file that needs no network."""
import base64,os,re,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read=lambda p:open(p,encoding='utf-8').read()
safe=lambda js:js.replace('</script','<\\/script')
SINGLE='--single' in sys.argv or '--fragment' in sys.argv
out=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('-') else '../index.html'
assets=os.path.join(os.path.dirname(os.path.abspath(out)),'assets')
def emit(name,data):
    path=os.path.join(assets,name)
    os.makedirs(os.path.dirname(path),exist_ok=True)
    open(path,'wb').write(data)
html=read('index.html')
FONTS=('hanken-grotesk','spectral','silkscreen','jetbrains-mono')
faces=''
for f in sorted(os.listdir('vendor/fonts')):
    if not f.endswith('.woff2') or not f.startswith(FONTS):continue
    m=re.match(r'(.+)-latin-(\d+)-(normal|italic)\.woff2',f)
    fam=' '.join(w.capitalize() for w in m[1].split('-'))
    rng='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    raw=open('vendor/fonts/'+f,'rb').read()
    if SINGLE:url='data:font/woff2;base64,'+base64.b64encode(raw).decode()
    else:
        emit('fonts/'+f,raw);url='assets/fonts/'+f
    faces+=f"@font-face{{font-family:'{fam}';font-style:{m[3]};font-weight:{m[2]};font-display:swap;src:url({url}) format('woff2');unicode-range:{rng}}}\n"
# three.js ships as a module: turn its export list into one global object so it can sit inside the page
three=read('vendor/three.module.min.js')
m=re.search(r'export\s*\{([^}]*)\};?\s*$',three)
names=[p.split(' as ') for p in m[1].split(',')]
three=three[:m.start()]+'window.THREE={'+','.join(f'{p[-1]}:{p[0]}' for p in names)+'};'
three='/*! three.js 0.160.0, MIT licence, Copyright 2010-2023 Three.js authors */\n(()=>{'+three+'})();'
katex='/*! KaTeX 0.16.11, MIT licence, Copyright 2013-2020 Khan Academy and contributors */\n'+read('vendor/katex.min.js')
if SINGLE:
    libs=f'<script type="text/plain" id="lib-three">{safe(three)}</script>\n<script type="text/plain" id="lib-katex">{safe(katex)}</script>\n'
else:
    emit('three.js',three.encode());emit('katex.js',katex.encode())
    for n in sorted(os.listdir('vendor')):
        if n.startswith('LICENSE'):emit('licences/'+n,open('vendor/'+n,'rb').read())
    for n in sorted(os.listdir('vendor/fonts')):
        if n.startswith('LICENSE'):emit('licences/fonts-'+n,open('vendor/fonts/'+n,'rb').read())
    libs="<script>window.QZ_LIBS='assets/'</script>\n"
body=html.split('<body>')[1].split('</body>')[0]
body=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+safe(read(m[1]))+'\n</script>',body)
head=html.split('<head>')[1].split('</head>')[0]
head=re.sub(r'<link rel="preconnect"[^>]*>\n|<link href="https://fonts[^>]*>\n|<link rel="stylesheet" href="css/[a-z]+.css">\n','',head)
style=f'<style>\n{faces}{read("css/base.css")}{read("css/gallery.css")}</style>\n'
if '--fragment' in sys.argv:
    page=f'<title>The Quantum Zoo</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<meta name="claude:search" content="The Quantum Zoo: an interactive quantum physics site with a particle atlas, experiments, quantum gates, Feynman diagrams, equations, 3D atoms, lessons and revision.">\n'+'<script>'+re.search(r'<script>(try\{var t=.*?)</script>',html)[1]+'</script>\n'+style+libs+body
else:
    page=f'<!doctype html>\n<html lang="en">\n<head>'+head+style+'</head>\n<body>\n'+libs+body.strip()+'\n</body>\n</html>\n'
open(out,'w',encoding='utf-8').write(page)
print(out,len(page.encode())//1024,'KB')
