import glob, pathlib, re, sys

line = '<p>Text of this post: Copyright (c) 2026 Connor True, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).</p>'
esc = '&lt;p&gt;Text of this post: Copyright (c) 2026 Connor True, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).&lt;/p&gt;'

posts = sorted(glob.glob('blog/2026-*/index.html'))
if len(posts) != 18:
    sys.exit('expected 18 posts, got %d' % len(posts))
changed = 0
for p in posts:
    f = pathlib.Path(p)
    s = f.read_text(encoding='utf-8')
    if line in s:
        continue
    if s.count('</article>') != 1:
        sys.exit('bad article count in ' + p)
    m = re.search(r'\n([ \t]*)</div>\n([ \t]*)</article>', s)
    if not m:
        sys.exit('no insert point in ' + p)
    indent = m.group(1)
    s2 = s[:m.start()] + '\n' + indent + '  ' + line + s[m.start():]
    f.write_text(s2, encoding='utf-8')
    changed += 1

fp = pathlib.Path('feed.xml')
f = fp.read_text(encoding='utf-8')
if esc not in f:
    pat = re.compile(r'</description>(\s*</item>)')
    if len(pat.findall(f)) != f.count('<item>') or f.count('<item>') != 18:
        sys.exit('bad feed item count')
    fp.write_text(pat.sub(esc + r'</description>\1', f), encoding='utf-8')

print('posts changed:', changed)
print('feed notices:', fp.read_text(encoding='utf-8').count('Text of this post'))
