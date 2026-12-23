"""Compare the text, links and pictures of each crawled page with its rebuilt page.
Usage: python3 -I tools/compare.py   (from any folder, after node build.mjs)"""
import re, html, difflib, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
def clean(h, start):
    h = h[h.index(start):]
    h = re.sub(r"<(script|style|svg)\b.*?</\1>", " ", h, flags=re.S)
    return h
def words(h):
    t = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return re.sub(r"\s+([.,:])", r"\1", " ".join(t.split())).split()
embed = (R/"crawl/html/embed-ausgaben.html").read_text(); embed = embed[embed.index("<table>"):embed.index("</table>")]
bad = 0
for old, new in [("index","index"),("startseite","startseite"),("publizieren","publizieren"),("kontakt__formular","kontakt/formular"),("kontakt__über-uns","kontakt/über-uns")]:
    o = clean((R/f"crawl/html/{old}.html").read_text(), 'role="main"'); o = o[o.index(">")+1:]
    o = re.split(r"Google Sites", o)[0]
    o = re.sub(r'(<div[^>]*data-code=")[^"]*("[^>]*>)', lambda m: m[0]+embed, o)
    o = re.sub(r"Copy heading link", " ", o)
    n = clean((R/f"dist/{new}.html").read_text(), "<main>")
    o = re.sub(r"<[^>]*$", "", o)
    # The footer is laid out in columns now, so its words are compared in any order.
    (o, of), (n, nf) = (re.split(r"(?=ZINGGE-BOTT\s*(?:\t|<))", x, maxsplit=1) for x in (o, n))
    a, b = words(o), words(n)
    footer_ok = sorted(words(of)) == sorted(words(nf))
    diff = [(t, " ".join(a[i:j]), " ".join(b[k:l])) for t,i,j,k,l in difflib.SequenceMatcher(None,a,b,False).get_opcodes() if t != "equal"]
    links = lambda h: {html.unescape(x).split("?embedded")[0] for x in re.findall(r'(?:href|src)="([^"]+)"', h) if re.match(r"/(?!assets)|mailto|https://d", html.unescape(x))}
    lo, ln = links(o + of), links(n + nf)
    io, im = len(re.findall(r"<img", o)), len(re.findall(r"<img", n))
    print(f"/{new}: {len(a)} vs {len(b)} words, {io} vs {im} pictures, footer {'same words' if footer_ok else 'DIFFERS'}, links missing {lo-ln or 'none'}, extra {ln-lo or 'none'}")
    for d in diff: print("   ", d)
    bad += bool(diff) or not footer_ok or lo != ln or io != im
sys.exit(1 if bad else 0)
