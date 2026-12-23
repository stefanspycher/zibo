"""Crawl the public pages of a site (read-only GETs, never submits forms).
Usage: python3 -I crawl.py OUT_DIR"""
import sys, re, json, hashlib, pathlib, subprocess, time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote, quote
BASE = "https://www.zingge-bott.ch"
SEEDS = ["/", "/startseite", "/publizieren", "/kontakt/formular", "/kontakt/über-uns"]
out = pathlib.Path(sys.argv[1]); (out/"html").mkdir(parents=True, exist_ok=True); (out/"files").mkdir(exist_ok=True)

def get(url, dest):
    r = subprocess.run(["curl","-sSL","-m","60","-o",str(dest),"-w","%{http_code}\t%{content_type}\t%{url_effective}",
        quote(url, safe=":/?&=%#+,;@~!$'()*")], capture_output=True, text=True)
    code, ctype, eff = (r.stdout.split("\t")+["","",""])[:3]
    return {"status": code, "type": ctype, "final": eff, "error": r.stderr.strip()}

class P(HTMLParser):
    def __init__(s): super().__init__(); s.links=[]; s.images=[]; s.embeds=[]; s.forms=[]; s.fields=[]
    def handle_starttag(s, t, a):
        a = dict(a)
        if t=="a" and a.get("href"): s.links.append(a["href"])
        if t=="img" and a.get("src"): s.images.append({"src":a["src"],"alt":a.get("alt","")})
        if t in("iframe","embed","object"): s.embeds.append(a)
        if a.get("data-embed-doc-id") or a.get("data-url") or a.get("data-embed-download-url"): s.embeds.append({k:v for k,v in a.items() if k.startswith("data-")})
        if t=="form": s.forms.append(a)
        if t in("input","textarea","select"): s.fields.append({"tag":t,**a})
        for u in re.findall(r"url\([\"']?(https?://[^\"')]+)", a.get("style") or ""): s.images.append({"src":u,"alt":"","background":True})

def norm(p): return unquote(p).rstrip("/") or "/"
queue=[norm(s) for s in SEEDS]; seen={}; assets={}
while queue and len(seen)<200:
    path=queue.pop(0)
    if path in seen: continue
    f=out/"html"/((path.strip("/").replace("/","__") or "index")+".html")
    info=get(BASE+path, f); seen[path]=info; time.sleep(.3)
    if info["status"]!="200" or "html" not in info["type"]: continue
    html=f.read_text("utf-8","replace")
    p=P(); p.feed(html); info.update(file=f.name,links=p.links,images=p.images,embeds=p.embeds,forms=p.forms,fields=p.fields)
    for l in p.links:
        u=urlsplit(urljoin(BASE+path,l))
        if u.netloc in("www.zingge-bott.ch","zingge-bott.ch") and norm(u.path) not in seen: queue.append(norm(u.path))
    for i in p.images:
        u=urljoin(BASE+path,i["src"])
        if u.startswith("http") and u not in assets:
            n=hashlib.sha256(u.encode()).hexdigest()[:12]; assets[u]={**get(u,out/"files"/n),"file":n}
(out/"manifest.json").write_text(json.dumps({"pages":seen,"assets":assets},ensure_ascii=False,indent=1))
for k,v in seen.items(): print(v["status"],k,len(v.get("images",[])),"images",len(v.get("embeds",[])),"embeds",v["error"])
print("assets failed:",[(u[:90],a["status"],a["error"]) for u,a in assets.items() if a["status"]!="200"])
