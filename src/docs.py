"""Builds ../docs/ from src/docs/*.md and from the guides in the Pontix repository, so both always say the same.
PONTIX names a checkout of github.com/pontixhq/pontix (default: a folder `pontix` two levels above this repository)."""
import re,os,json,html as H,shutil,hashlib
from functools import partial
from markdown_it import MarkdownIt
open=partial(open,encoding='utf-8',newline='\n')
OUT=os.environ.get('DOCS','../docs');REPO=os.environ.get('PONTIX','../../../pontix')
GH='https://github.com/pontixhq/pontix';SITE='https://pontixhq.github.io/'
usage,codes,validation=[open(f'{REPO}/docs/{n}.md').read() for n in('usage','codes','validation')]
EX=json.load(open('docs/examples.json'))
PAGES=[('','start','Quick start','Install Pontix and get your first report.'),
 ('report/','report','Read the report','What each part of a finding tells you.'),
 ('workflow/','workflow','Fix what it found','From report to ported module, in the right order.'),
 ('codes/','codes','PTX codes','Every code, what it covers and how to fix it.'),
 ('integrate/','integrate','Dependencies, JSON and CI','OCA and Enterprise modules, tools and pipelines.'),
 ('compare/','compare','Pontix and other tools','What each upgrade tool does, and how they work together.'),
 ('limits/','limits','Limits and accuracy','What Pontix misses, and how it was measured.')]
# where each section of usage.md ends up; what no page shows goes to GitHub
HOME={'paths-and-shells':'','which-modules-are-checked':'','running-a-plan':'','what-you-need':'','reading-the-text-report':'report/','ptx-codes':'codes/',
 'third-party-dependencies':'integrate/','comparing-with-a-port':'workflow/','the-json-report':'integrate/','exit-codes-and-ci':'integrate/','known-limitations':'limits/','what-pontix-checks-and-how':'limits/','stability':'limits/','security':'limits/'}
# the blind figures are written out in limits.md: stop the build when validation.md says something else
assert all(f'({n})' in validation for n in ('37 of 47','40 of 42','36 of 48','47 of 51','73 of 95','87 of 93')),'limits.md quotes other blind figures than validation.md'

slug=lambda t:re.sub(r'\s+','-',re.sub(r'[^\w\s-]','',re.sub(r'<[^>]+>|`','',t).lower()).strip())
def section(title):
    m=re.search(rf'^## {re.escape(title)}\n(.*?)(?=^## |\Z)',usage,re.M|re.S);assert m,title;return m.group(1).strip()
LABEL={'bash':'macOS, Linux','powershell':'PowerShell','bat':'cmd'}
md=MarkdownIt('commonmark',{'html':True}).enable(['table','strikethrough'])
def pre(lang,text):
    e=H.escape(text.rstrip('\n'),quote=False)
    if lang=='diff':
        cls={'-':'del','+':'add'}
        return '<pre class="diff">'+''.join(f'<span class="{cls.get(l[:1],"same")}">{l or " "}</span>' for l in e.split('\n'))+'</pre>'
    if lang in('sh','bash','powershell','bat'): e=re.sub(r'(?m)(^|\s)(#.*)$',r'\1<i>\2</i>',e)
    if lang=='text' or lang=='json': return f'<pre tabindex="0">{e}</pre>'
    return f'<div class="cmd"><pre tabindex="0">{e}</pre><button class="copy" type="button">Copy</button></div>'
def fence(tokens,i,*_):
    t=tokens[i];return pre(t.info.strip(),t.content)
def render(text,depth,own=''):
    """markdown to html; `depth` is how many folders below /docs/ the page is"""
    up='../'*depth
    # the same command for several shells becomes one block with a switch
    def group(m):
        blocks=re.findall(r'^```(bash|powershell|bat)\n(.*?)^```',m.group(0),re.M|re.S)
        if len(blocks)<2:return m.group(0)
        return '<div class="os">'+''.join(f'<div data-os="{l}"><b>{LABEL[l]}</b>{pre(l,c)}</div>' for l,c in blocks).replace('\n\n','\n&#8203;\n')+'</div>\n\n'
    text=re.sub(r'(?:^```(?:bash|powershell|bat)\n.*?^```\n?)+',group,text,flags=re.M|re.S)
    m=MarkdownIt('commonmark',{'html':True}).enable(['table']);m.add_render_rule('fence',lambda self,tk,i,o,e:fence(tk,i))
    h=m.render(text)
    h=re.sub(r'<h([23])>(.*?)</h\1>',lambda x:f'<h{x[1]} id="{slug(x[2])}">{x[2]}</h{x[1]}>',h)
    def link(x):
        u=x[1]
        if u.startswith('#') and u[1:] in HOME:
            page=HOME[u[1:]];u='#'+u[1:] if page==own else up+page+('#'+u[1:] if u!='#ptx-codes' else '')
        elif u.startswith('codes.md'): u=up+'codes/'
        elif u.startswith('usage.md'): u=GH+'/blob/main/docs/usage.md'+u[8:]
        elif u.startswith('validation.md'): u=GH+'/blob/main/docs/validation.md'+u[13:]
        elif u.startswith('../SECURITY'): u=GH+'/blob/main/SECURITY.md'
        elif re.match(r'(codes|report|workflow|integrate|limits|compare)/',u): u=up+u
        return f'href="{u or "./"}"'
    h=re.sub(r'href="([^"]*)"',link,h)
    if own!='codes/': h=re.sub(r'(?<!">)<code>(PTX-[A-Z]\d{3})</code>(?!</a>)',lambda x:f'<a class="ref" href="{up}codes/#{x[1]}"><code>{x[1]}</code></a>',h)
    h=re.sub(r'<code>([^<]{1,30})</code>',lambda x:f'<code class="nb">{x[1]}</code>',h)   # short names never break in two
    return h.replace('<table>','<div class="table"><table>').replace('</table>','</table></div>')

def anatomy():
    P=[('sev','ERROR','Severity','This will fail after the upgrade. The other two are WARN and INFO.'),
     ('code','PTX-F202','Code','The kind of problem. Look it up under <a href="../codes/#PTX-F202">PTX codes</a> to see how to fix it.'),
     ('msg','Field sale.order.line.route_id does not exist in 19.0','What is wrong','In plain words, with the exact field, model or method.'),
     ('path','(path route_id in view sale_mrp_bom.sale_order_line_tree)','How your module uses it','Here a view shows the field. It could also be a domain, a method or a report.'),
     ('at','at: sale_mrp_bom/views/sale_order_line.xml:8','Where to change it','File and line in your module. When the same problem is in several places, they are listed together.'),
     ('ev','evidence: [18.0] addons/sale_stock/models/sale_order_line.py:17 · gone in 19.0','Proof in the Odoo source','Where Odoo declares it in each version. Open it to check the claim yourself.'),
     ('sug','suggestion: sale.order.line.route_ids','Suggested name','The likely replacement. Here one route became several, so the code around it may change too.'),
     ('conf','(high)','How sure Pontix is','High or medium: a probable rename. Low: only a hint, look before you use it.')]
    b=lambda k:next(f'<button type="button" class="p-{p[0]}" data-part="{p[0]}">{p[1]}</button>' for p in P if p[0]==k)
    lines=[f'<span>{b("sev")} {b("code")}</span>',f'<span>{b("msg")} {b("path")}</span>',f'<span class="in">{b("at")}</span>',f'<span class="in">{b("ev")}</span>',f'<span class="in">{b("sug")} {b("conf")}</span>']
    return '<div class="anatomy"><div class="finding">'+''.join(lines)+'</div><dl>'+''.join(f'<div data-part="{k}"><dt>{t}</dt><dd>{d}</dd></div>' for k,_,t,d in P)+'</dl></div>'
def order():
    S=[('M','Manifest and dependencies','PTX-M001 to M007','Nothing installs until these are right.'),
     ('M','Models','PTX-M101 to M104','One missing model hides the state of all its fields.'),
     ('F','Fields','PTX-F2xx','Renamed fields show up in Python, views and domains at once.'),
     ('P A','Methods and framework','PTX-P4xx, PTX-A1xx','Now the Python files can load and run.'),
     ('X R','Views, reports and records','PTX-X3xx, PTX-R6xx','They need the right models and fields first.'),
     ('J','JavaScript and OWL','PTX-J','Last of the errors: the server must work before the browser can.'),
     ('T D','Tests and data','PTX-T802, PTX-D9xx','Tests that lean on demo data, and values that need a migration script.')]
    return '<ol class="order">'+''.join(f'<li><span>{"".join(f"<kbd>{c}</kbd>" for c in k.split())}</span><div><b>{t}</b> <code>{c}</code><p>{w}</p></div></li>' for k,t,c,w in S)+'</ol>'

def codes_page():
    rows=re.findall(r'^\| (PTX-(\w)\w+) \| (\w+) \| (.*) \|$',usage,re.M)
    fixes={m[1]:(m[2],m[3]) for m in re.finditer(r'^## (PTX-\w+): ([^\n]*)\n(.*?)(?=^## |\Z)',codes,re.M|re.S)}
    assert [r[0] for r in rows]==list(fixes),'usage.md and codes.md list different codes'
    FAM=dict(M='Modules and models',F='Fields',P='Methods you override',A='Framework and API',J='JavaScript and OWL',R='Records',X='Views and reports',T='Tests',D='Data')
    out,last='',''
    for code,fam,sev,meaning in rows:
        title,fix=fixes[code]
        if fam!=last: out+=('</section>' if last else '')+f'<section class="fam"><h2 id="{slug(FAM[fam])}"><kbd>{fam}</kbd>{FAM[fam]}</h2>';last=fam
        ex=EX.get(code);seen=''
        if ex:
            s=ex['sug'];sug=f' Suggestion: <code>{H.escape(s["rename_to"])}</code> ({s["confidence"]}).' if s else ''
            seen=f'<h3>A real one</h3><p class="seen"><span class="{ex["sev"]}">{ex["sev"]}</span> {H.escape(ex["msg"])}{sug}<br><a href="{ex["url"]}">{H.escape(ex["path"])}{":"+str(ex["line"]) if ex["line"] else ""}</a>, checked for {ex["from"]} to {ex["to"]}</p>'
        out+=f'<details id="{code}" data-sev="{sev}"><summary><code class="{sev}">{code}</code><b>{render(title,1,"codes/")[3:-5]}</b><span class="{sev}">{sev}</span></summary><div class="body"><h3>How to fix it</h3>{render(fix,1,"codes/")}{seen}<h3>What it covers</h3>{render(meaning.replace(chr(92)+"|","|"),1,"codes/")}</div></details>'
    n=len(rows)
    return f'''<h1>PTX codes</h1><p class="lede">All {n} codes, each with a fix and most with a finding from a public OCA module. The severity is the one a finding gets when the upgrade causes it.</p>
<form class="find" role="search"><label for="q">Search by code or by what you see</label><input id="q" type="search" placeholder="F202, groups, t-esc, demo" autocomplete="off" spellcheck="false"><div role="group" aria-label="Severity"><button type="button" data-sev="" aria-pressed="true">All</button><button type="button" data-sev="error" aria-pressed="false">Errors</button><button type="button" data-sev="warning" aria-pressed="false">Warnings</button></div><p id="count" aria-live="polite">{n} codes</p></form>
{out}</section><p id="none" hidden>No code matches. Try a shorter word, or <a href="{GH}/issues">tell us what you were looking for</a>.</p>'''

def body(name,depth,own):
    if name=='codes': return codes_page()
    t=open(f'docs/{name}.md').read()
    def inc(m):
        kind,arg=m[1],m[2]
        if kind=='usage-table': return re.search(r'(^\|.*\n)+',section(arg)+'\n',re.M)[0]
        if kind=='usage-closed': return f'<details class="more" id="{slug(arg)}"><summary>{arg}</summary>\n\n{section(arg)}\n\n</details>'
        return f'## {arg}\n\n{section(arg)}'
    t=re.sub(r'\{\{(usage[\w-]*): (.*?)\}\}',inc,t)
    h=render(t,depth,own).replace('<p>{{anatomy}}</p>',anatomy()).replace('<p>{{order}}</p>',order())
    assert '{{' not in h,name
    return re.sub(r'(</h1>\s*)<p>',r'\1<p class="lede">',h,count=1)

LOGO=open('logo-nav.svg').read();ICON=open('icon.svg').read()
import base64
icon='data:image/svg+xml;base64,'+base64.b64encode(ICON.encode()).decode()
from hover import hover;css=hover(open('docs/docs.css').read());js=open('docs.b.js').read()   # bundled by `npm run docs`
V=hashlib.sha256((css+js).encode()).hexdigest()[:8]
for i,(path,name,title,desc) in enumerate(PAGES):
    depth=1 if path else 0;up='../'*depth;main=body(name,depth,path)
    heads=re.findall(r'<h2 id="([^"]+)">(.*?)</h2>',main) if name!='codes' else [(a,re.sub('<kbd>.*?</kbd>','',b)) for a,b in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>',main)]
    toc=''.join(f'<li><a href="#{a}">{re.sub("<[^>]+>","",b)}</a></li>' for a,b in heads)
    side=''.join(f'<li><a href="{up}{p or "./" if not depth else p}"{" aria-current=page" if p==path else ""}>{t}</a>{f"<ul>{toc}</ul>" if p==path else ""}</li>' for p,_,t,_ in PAGES)
    nxt=''.join(f'<a href="{up}{PAGES[j][0] or ("./" if not depth else "")}" class="{c}" rel="{c}"><i aria-hidden="true"></i><span>{w}</span><b>{PAGES[j][2]}</b></a>' for j,c,w in((i-1,'prev','Previous'),(i+1,'next','Next')) if 0<=j<len(PAGES))
    page=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#10130f">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'">
<title>{title} - Pontix docs</title><meta name="description" content="{desc}"><link rel="icon" type="image/svg+xml" href="{icon}"><link rel="canonical" href="{SITE}docs/{path}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Pontix"><meta property="og:title" content="{title} - Pontix docs"><meta property="og:description" content="{desc}"><meta property="og:url" content="{SITE}docs/{path}"><meta property="og:image" content="{SITE}og.png">
<link rel="preload" href="{up}fonts/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{up}docs.css?v={V}"><script src="{up}docs.js?v={V}" defer></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header><a class="home" href="{up}../" aria-label="Pontix home">{LOGO}</a><a class="here" href="{up or './'}">Docs</a><span></span><a href="{GH}">GitHub</a></header>
<div class="cols"><details class="menu"><summary>{title}</summary><nav aria-label="Docs"><ul>{side}</ul></nav></details>
<main id="main">{main}<nav class="step" aria-label="Pages">{nxt}</nav></main></div>
<footer><p>Something wrong or missing here? <a href="{GH}/issues">Open an issue</a>, without client code or data.</p><p>"Odoo" is a trademark of Odoo S.A. Pontix is not affiliated with or endorsed by Odoo S.A.</p></footer></body></html>
'''
    os.makedirs(f'{OUT}/{path}',exist_ok=True);open(f'{OUT}/{path}index.html','w').write(page)
open(f'{OUT}/docs.css','w').write(css);open(f'{OUT}/docs.js','w').write(js)
os.makedirs(f'{OUT}/fonts',exist_ok=True)
for f in('inter','mono','archivo'):shutil.copy(f'docs/fonts/{f}.woff2',f'{OUT}/fonts/')
