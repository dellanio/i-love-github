from pathlib import Path
import json, base64, html
base = Path(__file__).resolve().parent
root = base.parent
data = json.loads((base/"catalogo.json").read_text(encoding="utf-8"))
art = "data:image/png;base64," + base64.b64encode((root/"octocat-cartografo.png").read_bytes()).decode("ascii")
beasts = {f.stem: "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode("ascii") for f in sorted((base/"feras").glob("*.webp"))}
css = (base/"atlas.css").read_text(encoding="utf-8").replace("__ART__", art)
fallback = "".join("<details><summary>"+html.escape(g["name"])+"</summary><ul>"+"".join('<li><a href="https://github.com/'+html.escape(r["slug"],quote=True)+'">'+html.escape(r["name"])+'</a>. '+html.escape(r["desc"])+'</li>' for r in g["repos"])+"</ul></details>" for g in data)
p=(base/"base.html").read_text(encoding="utf-8").replace("__CSS__",css).replace("__ART__",art).replace("__COUNT__",str(sum(len(g["repos"]) for g in data))).replace("__ICONS__",(base/"icones.svg").read_text(encoding="utf-8")).replace("__DATA__",json.dumps(data,ensure_ascii=False).replace("<","\\u003c")).replace("__BEASTS__",json.dumps(beasts,ensure_ascii=False)).replace("__JS__",(base/"atlas.js").read_text(encoding="utf-8")).replace("__FALLBACK__",fallback)
(root/"i-love-github.html").write_text(p,encoding="utf-8")
print("HTML autônomo:",len(p.encode()),"bytes")

