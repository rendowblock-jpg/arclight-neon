"""Optional reader rebuild using Python and markdown-it-py 4.0.0. Runtime needs no Python."""
from pathlib import Path
from markdown_it import MarkdownIt
import html, json, base64, re
root=Path(__file__).resolve().parent.parent
def read(p):return (root/p).read_text(encoding='utf-8-sig')
def content(p):return json.loads(read(p))
def uri(p):return 'data:image/png;base64,'+base64.b64encode((root/p).read_bytes()).decode()
md=MarkdownIt('commonmark',{'html':False}).enable('table')
names=['Creative direction','Technical audit','Flight & navigation','Rendering & art','Progress & saves','Quality & release','Production model','First change']
docs=sorted((root/'docs').glob('[0-9]*.md'))
assert len(docs)==len(names)
panels=[]; links=[]
for i,(name,path) in enumerate(zip(names,docs),1):
    ident=f'd{i}'
    links.append(f'<a href="#{ident}"><small>0{i}</small>{html.escape(name)}</a>')
    body=md.render(read(path))
    body=re.sub(r'href="0([1-8])-[A-Za-z0-9_-]+\.md"',r'href="#d\1"',body)
    body=body.replace('<table>','<div class="scroll"><table>').replace('</table>','</table></div>')
    panels.append(f'<section id="{ident}" class="page doc"><div class="eyebrow">FIELD NOTES &nbsp; / &nbsp; 0{i}</div>{body}</section>')
book=content('handoff/backlog.json')
evidence=[content('evidence/circuit-'+s+'.json') for s in ['1366','1080']]
cards=''.join(f'<div><b>{d["fps"]:.2f} <em>FPS</em></b><span>{d["viewport"][0]} × {d["viewport"][1]} &nbsp; · &nbsp; p95 {d["intervalsMs"]["p95"]:g} ms</span></div>' for d in evidence)
photos=[('flyby','Arclight 07 · Kepler flyby'),('kepler','Kepler Reach · Chase'),('cockpit','Arclight 07 · Cockpit'),('vesper','Vesper Drift · Rings'),('umbra','Umbra Expanse · Transit')]
gallery=''.join(f'<figure><img src="{uri("guide/"+p+".png")}" alt="{n}"><figcaption>{n}</figcaption></figure>' for p,n in photos)
s=read('handoff/reader-template.html')
for token,value in {'NAV':''.join(links),'DOCS':''.join(panels),'METRICS':cards,'PROMPT':html.escape(read('NEON.md')),'BOOK':json.dumps(book,ensure_ascii=False).replace('</','<\\/'),'GALLERY':gallery}.items():
    s=s.replace('%%'+token+'%%',value)
(root/'PLAN.html').write_text(s,encoding='utf8')
print('Built PLAN.html',len(s), 'characters')
