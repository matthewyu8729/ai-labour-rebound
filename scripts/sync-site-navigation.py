"""Render the same complete, accessible navigation on every static page."""
from pathlib import Path
import re
from site_paths import relative_urls
root=Path(__file__).resolve().parents[1]/'dist'
occupations=[('lawyers','U.S. Lawyers'),('software-developers','Software developers'),('graphic-designers','Graphic designers'),('customer-service-representatives','Customer service representatives'),('written-translation','Written Translation')]
for p in root.rglob('*.html'):
 s=p.read_text();route='/'+str(p.relative_to(root).parent)+'/' if p.parent!=root else '/'
 def current(target):return ' aria-current="page"' if route==target else ''
 links='<a href="/#workspace"'+(' id="return-link"' if route=='/model-flow/' else '')+current('/')+'>Playground</a><a class="model-flow-nav" href="/model-flow/"'+current('/model-flow/')+'>Follow the model</a><a href="/comparison/"'+current('/comparison/')+'>Compare</a>'
 menu='<details class="occupation-menu"><summary'+(' class="active-section"' if route.startswith('/occupations/') else '')+'>Occupations</summary><div class="occupation-links">'+''.join('<a href="/occupations/'+slug+'/"'+current('/occupations/'+slug+'/')+'>'+label+'</a>' for slug,label in occupations)+'</div></details>'
 links=links.replace('</a><a class="model-flow-nav"', '</a><a class="lesson-nav" href="/learn/"'+current('/learn/')+'>Learn the Paradox</a><a class="model-flow-nav"',1)
 nav='<nav class="lab-site-nav" aria-label="Main navigation">'+links+menu+'<a class="tycoon-link" href="/game/"'+current('/game/')+'>AI Tycoon</a></nav>'
 header='<header class="lab-site-header"><a class="lab-home" href="/#workspace"><img class="lab-logo" src="/assets/lab-logo.png" width="44" height="44" alt=""><span class="lab-wordmark">Human Labour Rebound <span>Lab</span></span></a>'+nav+'</header>'
 if re.search(r'<header\b',s):s=re.sub(r'<header\b.*?</header>',lambda _:header,s,count=1,flags=re.S)
 else:s=re.sub(r'(<body\b[^>]*>)',lambda m:m[0]+header,s,count=1)
 if 'site-navigation.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="/site-navigation.css"></head>')
 p.write_text(relative_urls(p,s))
