import re,os,json,html as H
from functools import partial
open=partial(open,encoding='utf-8',newline='\n')   # same output on Windows
OUT=os.environ.get('OUT','../index.html');ONE='cargo install --git https://github.com/pontixhq/pontix pontix-cli --locked'
B=json.load(open('base.json'));fonts,csp,GH=[B[k] for k in('fonts','csp','GH')]   # fonts and CSP, embedded
import sys;sys.path.insert(0,'.')
from data import F,FAM,LANE,CHIPS
rows=''.join(f'<li><button type="button" class="{f["sev"]}" aria-pressed="false"><code>PTX-{f["code"]}</code><b>{f["title"]}</b><span>{H.escape(f["at"])}</span></button></li>' for f in F)
fams=''.join(f'<li><button type="button" aria-pressed="false"><kbd>{c["key"]}</kbd><b>{c["title"]}</b></button></li>' for c in FAM)
def lane(n,t,p): return f'<div class="lane"><h3>{t}</h3><p>{p}</p><canvas id="lane{n}" aria-hidden="true"></canvas><div class="count"><span>Upgrade attempts</span><strong id="n{n}">0</strong><em id="now{n}"></em></div><ol class="log" id="log{n}"></ol></div>'
def cmd(i,t): return f'<div class="cmd"><pre id="{i}">{t}</pre><button class="key copy" data-for="{i}" type="button">Copy</button></div>'
import base64
mark=open('logo-nav.svg').read();TOY=mark.replace('class="logo" role="img" aria-label="Pontix"','id="toy" class="toy" role="button" tabindex="0" aria-label="Pontix logo. Press Enter to join its two dots."');assert TOY!=mark;SITE='https://pontixhq.github.io/';DESC='Pontix reads your custom Odoo modules and both Odoo sources, then reports what an upgrade breaks.'
from hover import hover;import more;css=hover(open('style.css').read()+open('more.css').read());js=open('b.js').read().replace('</script','<\\/script')
page=f'''<!doctype html>
<!-- Bundles three.js (MIT, three.js authors), cannon-es (MIT, Stefan Hedman and pmndrs), and the fonts Archivo, Inter and JetBrains Mono (SIL OFL 1.1); the logo lettering is based on Varela Round (SIL OFL 1.1). -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#10130f">
{csp}<title>Pontix, upgrade analyzer for Odoo</title><meta name="description" content="{DESC}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{base64.b64encode(open('icon.svg').read().encode()).decode()}"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="canonical" href="{SITE}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Pontix"><meta property="og:url" content="{SITE}"><meta property="og:title" content="Pontix: see what breaks before you upgrade"><meta property="og:description" content="{DESC}"><meta property="og:image" content="{SITE}og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Keys jumping out of a board marked 19.0"><meta name="twitter:card" content="summary_large_image">
<style>{fonts}{open('A.css').read()}{css}</style></head><body>
<a class="skip" href="#main">Skip to content</a>
<a class="news" href="docs/limits/"><b>Preview</b> Pontix also reads Odoo 20.0.</a>
<nav aria-label="Main"><div class="wrap"><a class="home" href="#main">{mark}</a>{more.MENUS}<a class="docs" href="docs/">Docs</a><span class="sp"></span><a class="hide" href="{GH}">GitHub</a><a class="key main small hide" href="#start">Install</a><details class="menu"><summary>Menu</summary><div>{more.PHONE}</div></details></div></nav>
<main id="main">
<div class="hero wrap"><div class="say">
<h1>see what breaks before you upgrade.</h1>
<p class="lead">Pontix reads your custom modules and the source of both Odoo versions, then tells you what will fail, where, and what in core changed.</p>
<div class="acts"><a class="key main" href="docs/">Get started</a><a class="key" href="#findings">See a finding</a></div>
<div class="once"><pre id="c0" tabindex="0">{ONE}</pre><button class="key small copy" data-for="c0" type="button">Copy</button></div>
<p class="fine">Early development. 18.0 to 19.0, with 19.0 to 20.0 as a preview.</p></div>
<div class="play"><canvas id="hero" role="img" aria-label="Keys stand for the references in your module, sockets for Odoo core. On 18.0 every key fits. On 19.0 ten keys lose their socket and jump out, and one only warns."></canvas>
<div class="panel"><div id="ver" role="group" aria-label="Odoo version"><button type="button" class="key" value="18" aria-pressed="true">18.0</button><button type="button" class="key" value="19" aria-pressed="false">19.0</button></div><p id="read" aria-live="polite">18.0: every key has a socket.</p></div></div></div>
<p class="wrap fine note">The coloured keys are real findings for the public OCA module <code>stock_picking_invoicing</code>, five of the 19 in its report (9 errors, 2 warnings, 8 info). The other keys are filler. You can pick up a loose key and throw it.</p>
{more.BELTS}

<section class="wrap" id="findings"><h2>find the break before the traceback does.</h2><p class="lead">Each finding names your file and line, and the place in Odoo's source that proves it. Tap one to see what happens to it on 19.0.</p>
<div class="report"><ol id="rows">{rows}</ol><div class="proof" id="proof"><canvas id="bench" aria-hidden="true"></canvas><ol class="steps3" id="p-steps"></ol><p class="tagline" id="p-code"></p><h3 id="p-title" tabindex="-1"></h3><div id="ev"></div><div class="acts"><button type="button" class="key small main" id="p-next">Next finding</button><button type="button" class="key small back" data-to="#rows">Go back</button></div></div></div></section>

{more.REPORT}

<section class="wrap split" id="how"><div><h2>it reads. it never runs.</h2><p class="lead">Pontix parses Python, XML views, CSV, JavaScript and OWL templates from three folders on your disk. It indexes both Odoo versions, compares them, and checks your modules against the difference.</p><p class="lead">Your code is not executed and nothing is downloaded or sent.</p></div>
<div><canvas id="pipe" role="img" aria-label="Pontix pipeline: both Odoo sources and your modules are parsed and indexed, the two versions are diffed, your modules are scanned and a report comes out."></canvas><p id="chip" aria-live="off"><b></b><span></span></p><p class="fine">Tap a part to read what it does. Drag the board to turn it.</p></div></section>

{more.WHY}

<section class="wrap" id="race-s"><h2>it doesn't have to be trial and error.</h2>
<p class="lead">The same module with the same four errors, moved to 19.0 in two ways.</p><div class="two lanes">{lane(1,'Upgrade first','The traps are hidden. Each one throws you back to 18.0, and you meet the next only after you fix it.')}{lane(2,'Scan first','Pontix shows every trap it can detect. You fix them together, then upgrade once.')}</div>
<button type="button" class="key small" id="replay">Play both again</button>
<p class="fine">An illustration. The four errors are real findings from <code>stock_picking_invoicing</code>, all of a kind Pontix can detect. It does not catch everything, so still test the upgrade on a copy.</p></section>

<section class="wrap split rev" id="codes"><canvas id="keys" aria-hidden="true"></canvas><div><h2>every finding has a code.</h2><p class="lead">The letter tells you which part of your module to open. Tap a key to see what that code watches for.</p><ul id="fam">{fams}</ul></div>
<div class="stage" id="stage"><div><canvas id="acts" aria-hidden="true"></canvas><ol class="steps3" id="c-steps"></ol></div><div><p class="tagline" id="c-code"></p><h3 id="c-title" tabindex="-1"></h3><p id="c-what"></p><p class="miss"><b>If you miss it</b><span id="c-miss"></span></p><ul id="c-list"></ul><p class="fine">A selection. See <a href="docs/codes/">every code and how to fix it</a>.</p><div class="acts"><button type="button" class="key small" id="c-prev">Previous</button><button type="button" class="key small main" id="c-next">Next code</button><button type="button" class="key small back" data-to="#keys">Go back</button></div></div></div></section>

{more.TRACK}

{more.FIT}

<section class="wrap" id="trust"><h2>how far to trust it.</h2><p class="lead">Four blind rounds on 25 randomly drawn modules, 15 from OCA and 10 from companies, 18.0 to 19.0.</p>
<div class="two"><div class="stat"><strong>73 of 95</strong><span>required changes reported (76.8% recall). Empty sockets are the ones it missed.</span><canvas class="tray" data-on="73" data-all="95" aria-hidden="true"></canvas></div>
<div class="stat"><strong>87 of 93</strong><span>errors and warnings correct in the same rounds.</span><canvas class="tray" data-on="87" data-all="93" aria-hidden="true"></canvas></div></div>
<p class="lead">Pontix found that a migration script in OCA's <code>product_set</code> was never run by Odoo, so packaging data would be dropped on upgrade. The fix was merged in <a href="https://github.com/OCA/product-attribute/pull/2574">OCA/product-attribute#2574</a>.</p>
<ul class="limits"><li>The blind rounds are an internal evaluation: Pontix Labs, the maker of Pontix, wrote the answer keys and judged the results. The sample is small, and no module in it was written for a single client.</li><li>Pontix reads source code. It does not run Odoo's upgrade scripts or prove how your data will migrate.</li><li>No finding does not mean the upgrade is safe. Test on a copy of your database.</li></ul>
<p class="fine">Method, misses and caveats are in the <a href="{GH}/blob/main/docs/validation.md">validation report</a>.</p></section>

{more.QUEST}

<section class="wrap" id="start"><h2>start on your own machine.</h2><p class="lead">You need <a href="https://rustup.rs">Rust</a> 1.98 or newer and the Odoo source for both versions. There are no prebuilt binaries yet, so Cargo builds it once for you.</p>
<div class="two steps"><div><h3>Install</h3>{cmd('c1',ONE.replace(' pontix-cli',' '+chr(92)+chr(10)+'  pontix-cli')+chr(10)+'pontix --version')}</div>
<div><h3>Check your modules</h3>{cmd('c2','pontix plan --from 18.0 --to 19.0 '+chr(92)+chr(10)+'  --core-from ~/odoo/18.0 '+chr(92)+chr(10)+'  --core-to ~/odoo/19.0 '+chr(92)+chr(10)+'  --addons ~/client/custom')}</div></div>
<p class="fine">Add <code>--format json</code> for tools, or <code>--fail-on error</code> to fail a CI job.</p>{more.NEXT}</section>
</main>
<div class="end wrap">{TOY}<p class="fine hint">Drag a letter into a dot and it melts in. Let go and it comes back. Tap a dot and the two become one.</p></div>
{more.FOOT}
<script type="application/json" id="data">{json.dumps(dict(F=F,FAM=FAM,LANE=LANE,CHIPS=CHIPS)).replace('</','<'+chr(92)+'/')}</script><script>{js}</script></body></html>'''
open(OUT,'w').write(page)
