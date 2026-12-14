"""Keep occupation names and routes consistent across all static pages."""
from pathlib import Path
import re
from site_paths import relative_urls
root=Path(__file__).resolve().parents[1]/'dist'
links=[('lawyers','U.S. Lawyers'),('software-developers','Software developers'),('graphic-designers','Graphic designers'),('customer-service-representatives','Customer service representatives'),('written-translation','Written Translation')]
for p in root.rglob('*.html'):
 s=p.read_text()
 if 'occupation-links' not in s:continue
 menu='<div class="occupation-links">'+''.join('<a href="/occupations/'+slug+'/"'+(' aria-current="page"' if p==root/'occupations'/slug/'index.html' else '')+'>'+label+'</a>' for slug,label in links)+'</div>'
 t=re.sub(r'<div class="occupation-links">.*?</div>',menu,s,flags=re.S)
 if t!=s:p.write_text(relative_urls(p,t))
