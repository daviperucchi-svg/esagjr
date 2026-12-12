import sys, re, urllib.request, urllib.parse, html
def search(q):
    url='https://www.myinstants.com/pt/search/?name='+urllib.parse.quote(q)
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
    t=urllib.request.urlopen(req,timeout=20).read().decode('utf8','ignore')
    out=[]
    for m in re.finditer(r"play\('(/media/sounds/[^']+)'.*?\).*?</button>\s*<a href=\"[^\"]*\" class=\"instant-link[^\"]*\"[^>]*>([^<]+)</a>", t, re.S):
        out.append((html.unescape(m.group(2)).strip(), m.group(1)))
    if not out:
        out=[('', m) for m in re.findall(r"play\('(/media/sounds/[^']+)'", t)]
    return out
for q in sys.argv[1:]:
    print('==',q)
    try:
        for n,u in search(q)[:12]: print('  ',n,'|',u)
    except Exception as e: print('ERR',e)
