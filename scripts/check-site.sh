#!/usr/bin/env bash
# T-413 site scope checks. Runs without Pillow. Exit 0 only if every check passes.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 - "$ROOT" <<'PY'
import base64,json,os,re,struct,sys,urllib.request,zlib
os.chdir(sys.argv[1]);F=0
def C(n,ok,d=''):
 global F
 print(('PASS' if ok else 'FAIL')+': '+n+((' ['+d+']') if d else ''));F+=0 if ok else 1
h=open('index.html').read();p=open('projects/index.html').read();r=open('README.md').read();l=open('LICENSE').read();s=open('sitemap.xml').read();f=open('feed.xml').read();v=open('LIVE-STATUS.md').read();b=open('blog/2026-12-11-weekly/index.html').read()
C('home names Rust Rally','Rust Rally' in h);C('home marks Rust Rally review state','in review' in h)
C('home keeps Salvage Run and Run Santa Run','Salvage Run' in h and 'Run Santa Run' in h);C('home removed the unqualified Flip Tycoon claim','Flip Tycoon is next' not in h);C('home uses neutral engine wording','build games in Horizon Studio' not in h)
def png(fn):
 d=open(fn,'rb').read()
 if d[:8]!=b'\x89PNG\r\n\x1a\n':raise ValueError()
 q,I,P=8,b'',None;w=hh=bd=ct=None
 while q<len(d):
  n,t=struct.unpack('>I4s',d[q:q+8]);x=d[q+8:q+8+n];q+=12+n
  if t==b'IHDR':w,hh,bd,ct,_,_,_=struct.unpack('>IIBBBBB',x)
  elif t==b'PLTE':P=x
  elif t==b'IDAT':I+=x
  elif t==b'IEND':break
 if (bd,ct)!=(1,3) or P is None:raise ValueError()
 raw,st,pr,rs,q=zlib.decompress(I),(w+7)//8,bytes((w+7)//8),[],0
 def pa(a,b,c):
  z=a+b-c;x,y,t=abs(z-a),abs(z-b),abs(z-c);return a if x<=y and x<=t else (b if y<=t else c)
 for y in range(hh):
  ft,ln=raw[q],raw[q+1:q+1+st];q+=1+st;o=bytearray(st)
  for i in range(st):
   a=o[i-1] if i else 0;u=pr[i];c=pr[i-1] if i else 0
   v=ln[i] if ft==0 else (ln[i]+a)&255 if ft==1 else (ln[i]+u)&255 if ft==2 else (ln[i]+((a+u)//2))&255 if ft==3 else (ln[i]+pa(a,u,c))&255 if ft==4 else (_ for _ in ()).throw(ValueError())
   o[i]=v
  pr=bytes(o);rs.append([(o[x>>3]>>(7-(x&7)))&1 for x in range(w)])
 if sum(P[:3])>sum(P[3:6]):rs=[[1-v for v in z] for z in rs]
 return w,hh,rs
def gl(rs):
 w,hh=len(rs[0]),len(rs);ys=[y for y in range(hh) if any(rs[y])];gs=[]
 for y in ys:
  if gs and y==gs[-1][-1]+1:gs[-1].append(y)
  else:gs.append([y])
 bd=None
 for g in gs:
  if not 12<=g[-1]-g[0]+1<=32:continue
  xs=[x for x in range(w) if any(rs[y][x] for y in g)]
  if xs and xs[-1]-xs[0]+1>=200 and g[0]<250:bd=(g[0],g[-1],xs[0],xs[-1]);break
 if not bd:raise ValueError()
 y0,y1,x0,x1=bd;cs=[x for x in range(x0,x1+1) if any(rs[y][x] for y in range(y0,y1+1))];rn=[]
 for x in cs:
  if rn and x==rn[-1][-1]+1:rn[-1].append(x)
  else:rn.append([x])
 o=[]
 for a in rn:
  x,y=a[0],a[-1];yy=[j for j in range(y0,y1+1) if any(rs[j][i] for i in range(x,y+1))];o.append((y-x+1,max(yy)-min(yy)+1,tuple(''.join(str(rs[j][i]) for i in range(x,y+1)) for j in range(min(yy),max(yy)+1))))
 return o
T='eNqNkkFOxDAMRe/SdYXs8Sh2WYIQsAEJwQqxwfhfAnF37LZMIwY0E1lV4jovPz/+HK6Hy1fmcUfjwDBgCgVpkDqBqBE5sZF0U2OQBAXkAyD48DYOjz2FkuKqRYHnkoPESY36qcl8TIRMRbGiPGwU/Ox2gaUiKEcTd50MPIWIN7XIfCwlCw1FeSrKbqGUFg8Op4zWRWQyf2WBK7lYBXsFLcVaqOdCyYqqkQVlQ5mRlqQb5y+K97Jd8MiQ82266Wyah/16pyAG3oGj13OSeUNRLpKyH/fj0LKwErfndQIjBKu4Pzrhvii0iUsxUltPfOyg6+6UR/nM8/jXuaJc9R6VG6ZtvsmqWYNTs5RHqOyBUt0EaF3m6xtYhM6o'
tpl={}
for ch,(gw,gh,hx) in json.loads(zlib.decompress(base64.b64decode(T))).items():
 bits=bin(int(hx,16))[2:].zfill(gw*gh);tpl[(gw,gh,tuple(bits[i*gw:(i+1)*gw] for i in range(gh)))]=ch
ok=False;lab='?'
try:
 w,hh,rs=png('og.png');ok=(w==1200 and hh==630);lab=''.join(tpl.get(g,'?') for g in gl(rs))
except Exception:ok=False;lab='?'
C('og.png is a 1200x630 PNG (IHDR read without Pillow)',ok);C('og.png label reads connortrue.github.io',lab.lower()=='connortrue.github.io',lab)
C('projects qwen-tests facts are 1.6.3 / 15 suites / 184 cases','184 cases' in p and '15 suites' in p and '1.6.3' in p)
C('projects notes the public README count','The public README reports 124 cases for Bench 1.5.0.' in p);C('no stale nine-suite claim on home or projects',not re.search(r'9 suites|nine suites|run nightly',p+h))
C('home test-suite numbers match projects','184 cases' in h and '15 suites' in h);C('TorrentSync does not imply a GitHub link','Synced to GitHub' not in p)
rv=re.search(r'Revvl Local AI Mesh.*?</li>',p,re.S);C('Revvl Local AI Mesh has no wrong Results link',not (rv and 'local-ai-mesh-benchmarks' in rv.group(0)))
C('Dec 11 recap left alone','workroom camera' not in b.lower())
lm=dict(re.findall(r'<loc>(https://connortrue\.github\.io[^<]*)</loc>\s*<lastmod>([^<]+)</lastmod>',s))
C('sitemap home lastmod is 2026-12-29',lm.get('https://connortrue.github.io/')=='2026-12-29')
C('sitemap projects lastmod is 2026-12-20',lm.get('https://connortrue.github.io/projects/')=='2026-12-20')
C('sitemap blog index lastmod is 2026-12-29',lm.get('https://connortrue.github.io/blog/')=='2026-12-29')
C('sitemap 2026-12-11 post lastmod is 2026-12-11',lm.get('https://connortrue.github.io/blog/2026-12-11-weekly/')=='2026-12-11')
for path,d in [('/blog/2026-12-04-weekly/','2026-12-04'),('/blog/2026-11-27-weekly/','2026-11-27')]:C(f'sitemap {d} post keeps real lastmod {d}',lm.get('https://connortrue.github.io'+path)==d)
C('feed lastBuildDate is 29 Dec 2026','<lastBuildDate>Tue, 29 Dec 2026 00:00:00 GMT</lastBuildDate>' in f)
fi={re.search(r'<link>([^<]+)</link>',x).group(1):re.search(r'<pubDate>([^<]+)</pubDate>',x).group(1) for x in re.findall(r'<item>(.*?)</item>',f,re.S)}
C('feed Dec 11 item pubDate is 11 Dec 2026',fi.get('https://connortrue.github.io/blog/2026-12-11-weekly/')=='Fri, 11 Dec 2026 00:00:00 GMT')
C('feed Dec 04 and Nov 27 items keep real pubDates','https://connortrue.github.io/blog/2026-12-04-weekly/' in fi and fi.get('https://connortrue.github.io/blog/2026-12-04-weekly/')=='Fri, 04 Dec 2026 00:00:00 GMT' and fi.get('https://connortrue.github.io/blog/2026-11-27-weekly/')=='Fri, 27 Nov 2026 00:00:00 GMT')
AL='Connor True: Rebuilds, local AI, games.'
for fn in ['index.html','blog/index.html','blog/2026-12-11-weekly/index.html','blog/2026-12-04-weekly/index.html','blog/2026-11-27-weekly/index.html','projects/index.html','websites/index.html']:C(f'og:image:alt describes the card on {fn}',re.findall(r'<meta property="og:image:alt" content="([^"]*)"',open(fn).read())==[AL])
C('LIVE-STATUS no longer says og.png is not in the repo','The file is not in the repo' not in v)
C('LIVE-STATUS says og.png is on branch and on main after merge, 404 until deploy, keeps deployed check','og.png is on the branch' in v and 'on main after merge' in v and '404 until deploy' in v and 'curl -I' in v and 'https://connortrue.github.io/og.png' in v and 'confirm it returns 200' in v)
C('LICENSE keeps All Rights Reserved','all rights reserved' in l.lower());C('LICENSE scopes CC BY 4.0 to blog posts','CC BY 4.0' in l and 'blog posts' in l)
C('README states the licence rule','All Rights Reserved' in r and 'CC BY 4.0' in r);C('home states the licence rule','All Rights Reserved' in h and 'CC BY 4.0' in h)
C('blog post keeps CC BY 4.0 for the writing','Text of this post: Copyright (c) 2026 Connor True, licensed under' in b)
pages=[]
for dp,dn,fn in os.walk('.'):
 dn[:]=[d for d in dn if not d.startswith('.') and d!='node_modules']
 for n in fn:
  if n.endswith('.html'):pages.append(os.path.normpath(os.path.join(dp,n)))
bad=[]
for fn in sorted(pages):
 t=open(fn).read()
 if re.search(r'noarchive|nosnippet',t,re.I):bad.append(fn)
C('no HTML page has noarchive or nosnippet',not bad,', '.join(bad) if bad else f'{len(pages)} pages')
old=[fn for fn in sorted(pages) if 'ctrue.att' in open(fn).read().lower()]
C('no built page contains ctrue.att',not old,', '.join(old) if old else f'{len(pages)} pages')
C('home Links section uses only connor.true.94@gmail.com','mailto:connor.true.94@gmail.com' in h and '>connor.true.94@gmail.com</span>' in h)
rb=open('robots.txt').read()
C('robots.txt is plain allow-all with the sitemap and no blocks',rb.strip()=='User-agent: *\nAllow: /\n\nSitemap: https://connortrue.github.io/sitemap.xml' and 'Noarchive' not in rb and 'pal-creator' not in rb and rb.count('User-agent:')==1)
FOOT='feenz\u2122 and \u00a9 2026 Bingerforge Studios'
for path in ['/terms/','/privacy/']:
 ok=False;d=''
 try:
  req=urllib.request.Request('https://connortrue.github.io'+path,headers={'User-Agent':'connortrue-site-check'})
  with urllib.request.urlopen(req,timeout=20) as resp:
   body=resp.read().decode('utf-8','replace');ok=(resp.status==200 and FOOT in body);d=str(resp.status)
 except Exception as e:d=type(e).__name__
 C(f'{path} returns 200 and contains the footer',ok,d)
t=open('terms/index.html').read();pv=open('privacy/index.html').read()
for name,doc,heading in [('terms',t,'Terms of Service'),('privacy',pv,'Privacy Policy')]:
 C(f'{name} page has the heading and updated date',heading in doc and re.search(r'(Last|First) updated: \d{4}-\d{2}-\d{2}',doc) is not None and 'Effective date: December 26, 2026' not in doc)
 C(f'{name} page links back to the site header',doc.count('href="/projects/"')>=1 and 'href="/"' in doc)
 C(f'{name} page has the contact email','mailto:connor.true.94@gmail.com' in doc)
C('home footer links both policy pages','href="/terms/"' in h and 'href="/privacy/"' in h)
C('sitemap lists terms and privacy','https://connortrue.github.io/terms/' in s and 'https://connortrue.github.io/privacy/' in s)
C('policy pages keep the site origin and no church language',not re.search(r'church|faith|jesus|god\b|bible|pray',(t+pv).lower()))
flat=' '.join(t.split())
C('terms page has the Pals and pal art section','Pals and pal art' in t and 'Bingerforge Studios owns every pal made with a Bingerforge service' in flat and 'without written permission from Bingerforge Studios.' in flat and t.index('Pals and pal art')<t.index('Paid tools'))
for bad_word in ["Connor's games", 'I own every pal', 'my written permission']:
 C(f'pal clause does not use old wording: {bad_word}',bad_word not in t)
C('terms page does not block publishing outside the games','publish' not in t.lower())
pm=re.search(r'the exception to "([^"]+)" above',flat)
C('pal clause points to a heading that exists on the page',pm is not None and re.search(r'<h2[^>]*>'+re.escape(pm.group(1))+r'</h2>',t) is not None,pm.group(1) if pm else 'missing')
w=open('websites/index.html').read()
wt=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style)\b.*?</\1>',' ',w,flags=re.S)))
C('websites page title and heading are Small business websites in Tulsa',re.findall(r'<title>([^<]+)</title>',w)==['Small business websites in Tulsa'] and re.findall(r'<h1[^>]*>\s*([^<]+?)\s*</h1>',w,re.S)==['Small business websites in Tulsa'])
C('websites page has its own description and canonical',re.search(r'<meta\s+name="description"\s+content="[^"]{40,}"',w) is not None and '<link rel="canonical" href="https://connortrue.github.io/websites/" />' in w)
C('websites page has its own share card',re.search(r'<meta property="og:title" content="Small business websites in Tulsa" />',w) is not None and re.search(r'<meta\s+property="og:description"\s+content="[^"]{40,}"',w) is not None and '<meta property="og:url" content="https://connortrue.github.io/websites/" />' in w and '<meta property="og:image" content="https://connortrue.github.io/og.png" />' in w and '<meta name="twitter:card" content="summary_large_image" />' in w)
C('websites page lists the price and what is included',all(x in wt for x in ['The price: $400 to build the site','$30 a month for hosting, edits and photos','The first month is free so you can see it live before you pay','If you want your own domain name, you buy it in your name','Two small edits a month are included','I keep your hours, phone number and address correct']))
C('websites page keeps the demo businesses unnamed and says the demos have no sideways scroll','a truck and trailer repair shop, an auto repair shop and a mobile mechanic' in wt and 'The demos were checked on phone and desktop screen widths and have no sideways scroll.' in wt)
C('websites page has What you get and How it works lists','What you get' in wt and 'How it works' in wt and all(x in wt for x in ['You tell me about your shop.','I build one page.','You look at it on your phone.','It goes live.','Edits come after.']))
C('websites page says how the work is checked','I build with a team of AI agents. Every change gets tests, a written log and a blind audit by a separate reviewer before it merges.' in wt)
C('websites page uses only connor.true.94@gmail.com',set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',w))=={'connor.true.94@gmail.com'} and 'mailto:connor.true.94@gmail.com' in w)
C('websites page names no other project','freebuff' not in w.lower() and 'bowerbird' not in w.lower() and 'feenz' not in w.lower() and 'bingerportal' not in w.lower() and 'bingerforge' not in w.lower())
C('websites page makes no lead, ranking, traffic, chatbot or rating claims',re.search(r'\bleads?\b|\brankings?\b|\brank\b|\btraffic\b|\bchatbots?\b|\bratings?\b|\breviews?\b|\btestimonials?\b|\bstars?\b',wt,re.I) is None)
C('websites page has no exclamation marks','!' not in wt)
C('sitemap lists the websites page with lastmod 2026-12-29',lm.get('https://connortrue.github.io/websites/')=='2026-12-29')
C('home page links to the websites page from the jobs line',re.search(r'small local AI and\s*<a\s+href="/websites/"[^>]*>website jobs</a\s*>',h) is not None)
sys.exit(1 if F else 0)
PY
