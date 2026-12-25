"""The parts of the landing page around the 3D scenes: menus, findings belt, report panel, cards, tools, questions, footer.
Everything shown as output or as a finding is real; the report panel is `pontix plan` on OCA's base_location, shortened."""
import json,re,html as H
GH='https://github.com/pontixhq/pontix'
EX=json.load(open('docs/examples.json',encoding='utf-8'))

# ---------- menus ----------
PRODUCT=[('#findings','Findings','What one looks like, with its proof'),('#report','The report','Text, JSON and exit codes'),('#how','How it works','It reads, it never runs'),('#why','What it catches','Also what fails in silence'),
 ('#codes','PTX codes','One letter per part of your module'),('#work','When to use it','From the quote to the pipeline'),('#fit','Next to other tools','What it leaves to them'),('#trust','Validation','What it found, and what it missed')]
DOCS=[('docs/','Quick start','Install it and get a report'),('docs/report/','Read the report','Part by part'),('docs/workflow/','Fix what it found','In the right order'),('docs/codes/','PTX codes','Every code and its fix'),
 ('docs/integrate/','Dependencies, JSON and CI','OCA, Enterprise, pipelines'),('docs/compare/','Pontix and other tools','Who does what'),('docs/limits/','Limits and accuracy','What it cannot see')]
def drop(name,items): return f'<div class="drop hide"><button type="button" aria-expanded="false" aria-controls="m-{name}">{name}</button><div class="sheet" id="m-{name}">'+''.join(f'<a href="{u}"><b>{t}</b><span>{d}</span></a>' for u,t,d in items)+'</div></div>'
MENUS=drop('Product',PRODUCT)+drop('Docs',DOCS)
PHONE='<b>Product</b>'+''.join(f'<a href="{u}">{t}</a>' for u,t,_ in PRODUCT)+f'<b>Start</b><a href="#start">Install</a><a href="#ask">Questions</a><a href="{GH}">GitHub</a>'

# ---------- the belt of real findings ----------
BELT=[('F202','res.groups.users is now user_ids'),('A104',"config['demo'] raises KeyError"),('X301','XPath //form finds nothing'),('M104','_sql_constraints are no longer read'),('J102','the router no longer exports stateToUrl'),('M102','hr.contract is probably hr.version'),
 ('P401','mail.guest._to_store is gone, super() fails'),('D904',"'Product Unit of Measure' rounds with 2 digits"),('R601','uom.model_uom_category is gone'),('M001','web_editor cannot be installed'),('X305','&lt;group string&gt; is refused in a search view'),('A105',"config['db_name'] is a list now"),('M103','core has a project.role of its own now'),('J202','//SuggestedRecipientsList finds nothing')]
def chip(c,t,extra=''):
    e=EX['PTX-'+c];assert (e['from'],e['to'])==('18.0','19.0'),c
    return f'<li><a href="{e["url"]}" class="{e["sev"]}"{extra}><code>PTX-{c}</code><b>{t}</b><span>{e["path"].split("/")[0]}</span></a></li>'
half=len(BELT)//2
def row(items,cls): return f'<div class="belt {cls}"><ul>'+''.join(chip(*x) for x in items)+'</ul><ul aria-hidden="true">'+''.join(chip(*x,' tabindex="-1"') for x in items)+'</ul></div>'
BELTS='<section class="belts" aria-label="Real findings"><p class="wrap fine">Found by Pontix in public OCA modules, 18.0 to 19.0. Each one links to the line it is about.</p>'+row(BELT[:half],'')+row(BELT[half:],'back')+'</section>'

# ---------- the report, for each of its readers ----------
def paint(t):
    t=H.escape(t,quote=False)
    t=re.sub(r'\b(ERROR)\b',r'<i class="e">\1</i>',t);t=re.sub(r'\b(WARN)\b',r'<i class="w">\1</i>',t);t=re.sub(r'(PTX-[A-Z]\d{3})',r'<i class="c">\1</i>',t)
    t=re.sub(r'(?m)^(\$ .*)$',r'<i class="p">\1</i>',t);t=re.sub(r'(?m)^(\s*"\w+")(:)',r'<i class="k">\1</i>\2',t)
    return ''.join(f'<span>{l or " "}</span>' for l in t.split('\n'))
SCREENS=[('people','For you','Each finding says what breaks, where in your module, and which line of Odoo proves it.','''$ pontix plan ... --modules base_location

Custom modules: 1 error(s) · 3 warning(s) · 0 info

base_location
  ERROR  PTX-M002  Manifest version 18.0.1.1.1 is not a 19.0
         version: Odoo skips the module without an error.
         at: base_location/__manifest__.py:7

  WARN   PTX-F206  Field res.city.zip.city_id is declared with
         auto_join=, which Many2one fields no longer take in
         19.0: Odoo ignores it, with a warning.
         at: base_location/models/res_city_zip.py:21
         evidence: [18.0] odoo/fields.py:3233 · gone in 19.0
  ...'''),
 ('tools','For your tools','The same findings as JSON, with a versioned schema. Scripts and AI agents can read it.','''$ pontix plan ... --format json

{
  "code": "PTX-F206",
  "severity": "warning",
  "category": "behavior",
  "module": "base_location",
  "subject": "res.city.zip.city_id.auto_join",
  "locations": [
    { "path": "base_location/models/res_city_zip.py", "line": 21 }
  ],
  "basis": {
    "before": { "path": "odoo/fields.py", "line": 3233 },
    "after": null
  }
  ...
}'''),
 ('ci','For your pipeline','One option turns findings into an exit code, so a build can stop on them.','''$ pontix plan ... --fail-on error
  ERROR  PTX-M002  Manifest version 18.0.1.1.1 is not a 19.0
         version: Odoo skips the module without an error.
  ...
$ echo $?
1

0  nothing reached the level you set
1  something did
2  bad input, such as a folder that is not there'''),
 ('after','After the port','Run it on the ported module. This is the same module, as OCA moved it to 19.0.','''$ pontix plan ... --modules base_location --fail-on error

Custom modules: 0 error(s) · 0 warning(s) · 0 info
...
Not checked: what web client code does beyond its imports,
patches and ORM calls, qweb outside reports, untyped python.
No finding is not the same as safe: test the upgrade on a
copy of the database.
$ echo $?
0''')]
REPORT='<section class="wrap" id="report"><h2>one report for people and pipelines.</h2><p class="lead">Real output for the public OCA module <code>base_location</code>, shortened where you see three dots. The <a href="docs/">quick start</a> shows how to run it yourself.</p><div class="reader"><div class="tabs">'+''.join(f'<button type="button" id="t-{k}" aria-controls="s-{k}"><b>{t}</b><span>{d}</span></button>' for k,t,d,_ in SCREENS)+'</div><div class="screen">'+''.join(f'<pre id="s-{k}" tabindex="0" aria-labelledby="t-{k}">{paint(x)}</pre>' for k,_,_,x in SCREENS)+'</div></div></section>'

# ---------- cards: keycaps of different widths ----------
# `art` is what a visitor without WebGL or with reduced motion sees; the named scene in cards.js or drops.js replaces it
def tile(cls,href,title,text,scene,art,over=''): return f'<li class="tile {cls}"><div class="art" data-scene="{scene}" aria-hidden="true"><div class="flat">{art}</div>{over}</div><h3><a href="{href}">{title}</a></h3><p>{text}</p></li>'
swap=lambda a,b,c:f'<div><s>{a}</s><strong>{b}</strong><em>{c}</em></div>'
node=lambda x,y,w,t,c='':f'<g class="{c}"><rect x="{x}" y="{y+5}" width="{w}" height="40" rx="9" class="side"/><rect x="{x}" y="{y}" width="{w}" height="40" rx="9"/><text x="{x+w/2}" y="{y+25}">{t}</text></g>'
GRAPH='<svg viewBox="0 0 560 172"><path id="w1" d="M172 86H206"/><path d="M344 86H366Q376 86 376 76V46Q376 36 386 36H400"/><path d="M344 86H366Q376 86 376 96V126Q376 136 386 136H400"/><path class="hit" d="M400 136H386Q376 136 376 126V96Q376 86 366 86H172"/>'+node(12,64,160,'your module','you')+node(206,64,138,'OCA module')+node(400,14,148,'sale')+node(400,114,148,'sale_stock','gone')+'</svg>'
VER='<span class="ver">18.0</span>'
WHY='<section class="wrap" id="why"><h2>more than a list of errors.</h2><p class="lead">A traceback finds you by itself. Pontix also looks for what fails without one, and tells you where to begin.</p><ul class="tiles">'+''.join([
 tile('cream w4','docs/codes/#PTX-D904','Quantities that quietly lose digits','Odoo looks up a decimal precision by its name. When 19.0 renames it, your field falls back to 2 digits, without a warning.','digits','<div class="scale"><div><span>18.0, set to 4 digits</span><b>2.34<u>12</u></b></div><div><span>19.0</span><b>2.34</b></div></div>',VER),
 tile('moss w2','docs/limits/#security','Nothing leaves your machine','Pontix reads files, and that is all it does.','kept','<ul class="leds"><li>Runs your code<b>never</b></li><li>Opens your database<b>never</b></li><li>Uses the network<b>never</b></li></ul>'),
 tile('w2','docs/report/','The new name, when it is sure','A suggestion comes with how sure Pontix is. When it cannot tell, it says nothing.','renamed','<div class="swap">'+swap('res.groups.users','user_ids','high')+swap('hr.contract','hr.version','medium')+swap('web_editor','html_editor','high')+'</div>','<span class="was"></span><span class="sure"></span>'),
 tile('w4','docs/integrate/','A break two modules away','Give it your OCA and Enterprise folders. Each module is checked against what it would really install, in both versions.','chain',GRAPH,VER),
 tile('amber w3','docs/workflow/','Fix one thing, lose many findings','A missing model hides the state of all its fields. The guide gives the order to work in.','order','<div class="caps">'+''.join(f'<kbd>{k}</kbd>' for k in 'MFPXJD')+'</div>'),
 tile('w3','docs/codes/#PTX-D901','Columns that go away with their data','See which stored fields disappear while the old database is still there to copy from.','columns','<div class="grid3"><b>name</b><b>phone</b><b class="x">mobile</b>'+'<i></i><i></i><i class="x"></i>'*3+'</div>',VER)])+'</ul></section>'

# ---------- when to use it ----------
WORK=[('Before you quote','Run it on every custom module. Errors and warnings per module show where the work is, before you name a price.','--format json --output plan.json'),
 ('While you port','Take one module at a time, starting with the one the others build on, and run it again after each group of fixes.','--modules my_base_module'),
 ('When you think you are done','Point it at the ported code. OCA\'s <code>base_location</code> went from 1 error and 3 warnings to none.','--addons ~/client/ported'),
 ('From then on','Let the build fail when a commit brings an old name back.','--fail-on error')]
TRACK='<section class="wrap" id="work"><h2>useful before, during and after.</h2><p class="lead">It is one command. What you add to it depends on where you are.</p><ol class="track">'+''.join(f'<li><h3>{t}</h3><p>{d}</p><code>{c}</code></li>' for t,d,c in WORK)+'</ol></section>'

# ---------- next to other tools ----------
FIT='''<section class="wrap" id="fit"><h2>it answers one question. others do the rest.</h2><p class="lead">An upgrade needs more than one tool. This is where Pontix stops and the next one starts.</p>
<dl class="fit"><div class="us"><dt>What breaks, and where?</dt><dd><b>Pontix</b> compares the source of both versions with your modules. It changes nothing.</dd></div>
<div><dt>Who rewrites old syntax?</dt><dd><b>upgrade_code</b>, which ships with Odoo, and OCA's <b>odoo-module-migrator</b>. Run them first, then check what is left.</dd></div>
<div><dt>Who moves the data?</dt><dd><b>Odoo's upgrade service</b>, or OCA's <b>OpenUpgrade</b>. Pontix does not read their scripts.</dd></div>
<div><dt>Does it work?</dt><dd><b>Your tests</b>, on a copy of the real database. No tool on this list replaces them.</dd></div></dl>
<div class="acts"><a class="key" href="docs/compare/">Compare them in detail</a></div></section>'''

# ---------- questions ----------
ASK=[('Does it change my code?','No. It reads your modules and writes a report. The fixes are yours to make, and every code has a page that says how.'),
 ('Does it look at my database?','No, so it cannot see what lives only there: Studio customizations, server actions written in the interface, and records your users made. Check those on an upgraded copy.'),
 ('Which upgrades does it cover?','18.0 to 19.0. 19.0 to 20.0 works too, as a preview: the checks run on the real 20.0 source, but no blind round has measured them yet. It goes one version at a time, so 18.0 to 20.0 in one step is not possible.'),
 ('Does it work with Odoo Enterprise?','Yes, if you have the source. Give both versions of the folder with <code>--deps</code> and <code>--deps-to</code>, the same way as OCA modules.'),
 ('May I use it on client projects?',f'The scanner and the command line tool are under the Functional Source License, which allows use inside your company and professional services around it. What it does not allow is a competing product or service. The <a href="{GH}/blob/main/LICENSE-FSL.md">license text</a> decides, not this summary.'),
 ('The report is empty. Am I safe?','No. In the blind rounds it reported 37 of 47 required changes, so 10 were missed. An empty report means there is less to do, not that there is nothing to test.')]
QUEST='<section class="wrap ask" id="ask"><h2>before you try it.</h2><div>'+''.join(f'<details name="ask"><summary>{q}</summary><p>{a}</p></details>' for q,a in ASK)+'</div></section>'

# ---------- where to go from the install section, and the footer ----------
NEXT='<ul class="next"><li><a href="docs/"><b>New to the terminal</b><span>Every step for Windows, macOS and Linux.</span></a></li><li><a href="docs/integrate/"><b>You use OCA or Enterprise</b><span>Give Pontix those folders too.</span></a></li><li><a href="docs/integrate/#exit-codes-and-ci"><b>You want it in CI</b><span>Exit codes and the JSON report.</span></a></li></ul>'
col=lambda t,L:f'<div><h2>{t}</h2><ul>'+''.join(f'<li><a href="{u}">{n}</a></li>' for u,n in L)+'</ul></div>'
FOOT=f'''<footer><div class="wrap"><div class="cols4">{col('Product',[(u,t) for u,t,_ in PRODUCT])}{col('Docs',[(u,t) for u,t,_ in DOCS])}{col('Project',[(GH,'Source code'),(GH+'/issues','Report a problem'),(GH+'/blob/main/docs/validation.md','Validation report'),(GH+'/blob/main/SECURITY.md','Security')])}{col('Licenses',[(GH+'/blob/main/LICENSE-APACHE','Apache-2.0, for the engine'),(GH+'/blob/main/LICENSE-FSL.md','FSL-1.1, for scanner and CLI')])}</div>
<p>Built by Pontix Labs. When you report a problem, please leave out client code and data.</p><p>The scanner and CLI are source-available, and each version becomes Apache-2.0 after two years.</p><p>"Odoo" is a trademark of Odoo S.A. Pontix is not affiliated with or endorsed by Odoo S.A.</p></div></footer>'''
