import pathlib,json
s=pathlib.Path("src");v=pathlib.Path("vendor")
html=(s/"index.html").read_text(encoding="utf-8")
css=(s/"c2hd.css").read_text(encoding="utf-8")+(s/"base.css").read_text(encoding="utf-8")+(s/"app.css").read_text(encoding="utf-8")
def nhung(ten,f):return "const "+ten+"="+json.dumps((v/f).read_text(encoding="utf-8")).replace("</","<\\/")+";\n"
js="/* pdf.js (Mozilla, Apache-2.0) */\n"+nhung("PDFJS_LIB","pdf.min.mjs")+nhung("PDFJS_WORKER","pdf.worker.min.mjs")
js+="\n".join((s/f).read_text(encoding="utf-8") for f in ["zip.js","docword.js","docpdf.js","mau.js","ongay.js","tacnhan.js","diendien.js","congvan.js","thethuc.js","noi.js","cau2.js","ngoai.js","giaoxl.js","tracuu.js","baocao.js","maubc.js","homnay.js","chihuy.js","aitk.js","ai.js","chat.js","app.js"])
html=html.replace("/*CSS*/",css).replace("/*JS*/",js)
pathlib.Path("dist").mkdir(exist_ok=True)
pathlib.Path("dist/Tro_ly_van_ban_den.html").write_text(html,encoding="utf-8")
print(len(html))
