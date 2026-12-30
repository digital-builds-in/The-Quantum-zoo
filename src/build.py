#!/usr/bin/env python3
"""Packs the source and vendor files into one HTML file that needs no network. Usage: python3 build.py [out.html] [--fragment]"""
import base64,os,re,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read=lambda p:open(p,encoding='utf-8').read()
safe=lambda js:js.replace('</script','<\\/script')
html=read('index.html')
FONTS=('hanken-grotesk','spectral','silkscreen','jetbrains-mono')
faces=''
for f in sorted(os.listdir('vendor/fonts')):
    if not f.endswith('.woff2') or not f.startswith(FONTS):continue
    m=re.match(r'(.+)-latin-(\d+)-(normal|italic)\.woff2',f)
    fam=' '.join(w.capitalize() for w in m[1].split('-'))
    rng='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
    data=base64.b64encode(open('vendor/fonts/'+f,'rb').read()).decode()
    faces+=f"@font-face{{font-family:'{fam}';font-style:{m[3]};font-weight:{m[2]};font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{rng}}}\n"
# three.js ships as a module: turn its export list into one global object so it can sit inside the page
three=read('vendor/three.module.min.js')
m=re.search(r'export\s*\{([^}]*)\};?\s*$',three)
names=[p.split(' as ') for p in m[1].split(',')]
three=three[:m.start()]+'window.THREE={'+','.join(f'{p[-1]}:{p[0]}' for p in names)+'};'
three='/*! three.js 0.160.0, MIT licence, Copyright 2010-2023 Three.js authors */\n(()=>{'+three+'})();'
katex='/*! KaTeX 0.16.11, MIT licence, Copyright 2013-2020 Khan Academy and contributors */\n'+read('vendor/katex.min.js')
libs=f'<script type="text/plain" id="lib-three">{safe(three)}</script>\n<script type="text/plain" id="lib-katex">{safe(katex)}</script>\n'
body=html.split('<body>')[1].split('</body>')[0]
body=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+safe(read(m[1]))+'\n</script>',body)
head=html.split('<head>')[1].split('</head>')[0]
head=re.sub(r'<link rel="preconnect"[^>]*>\n|<link href="https://fonts[^>]*>\n|<link rel="stylesheet" href="css/[a-z]+.css">\n','',head)
style=f'<style>\n{faces}{read("css/base.css")}{read("css/gallery.css")}</style>\n'
out=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('-') else '../index.html'
if '--fragment' in sys.argv:
    page=f'<title>The Quantum Zoo</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<meta name="claude:search" content="The Quantum Zoo: an interactive quantum physics site with a particle atlas, experiments, quantum gates, Feynman diagrams, equations, 3D atoms, lessons and revision.">\n'+'<script>'+re.search(r'<script>(try\{var t=.*?)</script>',html)[1]+'</script>\n'+style+libs+body
else:
    page=f'<!doctype html>\n<html lang="en">\n<head>'+head+style+'</head>\n<body>\n'+libs+body.strip()+'\n</body>\n</html>\n'
open(out,'w',encoding='utf-8').write(page)
print(out,len(page.encode())//1024,'KB')
