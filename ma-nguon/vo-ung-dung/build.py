"""Ghép Ứng dụng Cục 2: một thanh menu chung (công văn, phiếu, báo cáo, trợ lý), chủ đề màu chọn được.
Hai ứng dụng con chạy trong khung srcdoc, ẩn thanh bên riêng; shell gửi {trang:…} để chuyển mục."""
import pathlib
import json
import base64
GOC = pathlib.Path(__file__).resolve().parent.parent
vb = (GOC/'tro-ly-van-ban'/'dist'/'Tro_ly_van_ban_den.html').read_text(encoding='utf-8')
ph = (GOC/'phieu-truc-tuyen'/'index.html').read_text(encoding='utf-8')
j = lambda s: json.dumps(s, ensure_ascii=False).replace('</', '<\\/')
# Phù hiệu Viện kiểm sát nhân dân (vi.wikipedia.org, Tập tin:Phù hiệu Viện kiểm sát nhân dân.svg), 128x128
LOGO = 'data:image/png;base64,' + base64.b64encode((GOC/'vo-ung-dung'/'logo.png').read_bytes()).decode()

NHUNG = '''<style id="c2chuDe"></style><style>
html.nhung .side,html.nhung .modun{display:none!important}html.nhung .chinh{margin-left:0!important}
html.nhung .dau{padding-top:18px}.toiNhung{display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:4px 8px}
.toiNhung label{font-size:10.5px;letter-spacing:.6px;color:var(--ink4);font-weight:700;margin:0}.toiNhung select{border:0;background:none;font:inherit;font-weight:600;color:var(--ink);padding:2px}.toiNhung .v{display:none}
</style><script>
if(window.parent!==window){document.documentElement.classList.add("nhung");
  addEventListener("DOMContentLoaded",()=>{const t=document.querySelector(".toi"),d=document.querySelector(".dau .r");if(t&&d){d.prepend(t);t.classList.add("toiNhung");}
    if(typeof moTrang==="function"){const goc=moTrang;moTrang=function(a,b){goc(a,b);try{parent.postMessage({dangO:a},"*");}catch(e){}};}
    parent.postMessage({sanSang:true},"*");});
  addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&(e.key==="Q"||e.key==="q")){e.preventDefault();parent.postMessage({doiQT:1},"*");}});
  addEventListener("message",e=>{const d=e.data||{};if(d.trang&&typeof moTrang==="function")moTrang(d.trang);if(d.baoNhac&&typeof bao==="function")bao(d.baoNhac.tieu+": "+d.baoNhac.than);if(d.chuDe!=null){document.getElementById("c2chuDe").textContent=d.chuDe;}});}
</script>'''
vb = vb.replace('</head>', NHUNG + '</head>', 1)
ph = ph.replace('</head>', NHUNG + '</head>', 1)

html = r'''<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trợ lý Cục 2</title>
<link rel="icon" href="__LOGO__">
<meta name="author" content="Quách Đình Thắng - P.CNTT">
<style>
:root{--s-bg:#FFFFFF;--s-ink:#2A2F3A;--s-ink4:#8A91A3;--s-line:#E3E6EC;--s-on:#EBEFFC;--s-onInk:#2440A8;--s-hover:#F3F5F9;--paper:#F6F7F9;--dau:#B3261E}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:var(--paper);font-family:"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif}
.khung{display:grid;grid-template-columns:252px 1fr;height:100%}
nav{background:var(--s-bg);border-right:1px solid var(--s-line);display:flex;flex-direction:column;min-height:0;color:var(--s-ink)}
.hieu{display:flex;gap:11px;align-items:center;padding:16px 16px 14px;border-bottom:1px solid var(--s-line)}
.hieu .o{flex:none;width:40px;height:40px;object-fit:contain;display:block}
.hieu b{display:block;font-size:14.5px;line-height:1.25}.hieu small{display:block;font-size:11.5px;color:var(--s-ink4);margin-top:2px}
.tacGia{margin:10px 12px 2px;padding:8px 10px;border-radius:9px;background:var(--s-hover);font-size:12px;line-height:1.35}.tacGia span{display:block;font-size:10px;letter-spacing:.7px;color:var(--s-ink4);font-weight:700}.tacGia b{font-size:13px}
.menu{flex:1;overflow:auto;padding:6px 10px 10px}
.nhom{font-size:10.5px;letter-spacing:1px;color:var(--s-ink4);font-weight:700;margin:14px 8px 5px;text-transform:uppercase}
.menu button{display:flex;align-items:center;gap:9px;width:100%;text-align:left;border:0;background:none;color:var(--s-ink);font:500 13.5px/1.3 inherit;font-family:inherit;padding:7px 9px;border-radius:8px;cursor:pointer}
.menu button i{font-style:normal;width:18px;text-align:center;opacity:.8}.menu button:hover{background:var(--s-hover)}.menu button.on{background:var(--s-on);color:var(--s-onInk);font-weight:650}
.menu button small{margin-left:auto;font-size:10.5px;color:var(--s-ink4);border:1px solid var(--s-line);border-radius:6px;padding:0 5px}
.menu button:focus-visible{outline:2px solid var(--s-onInk);outline-offset:1px}
.chan{border-top:1px solid var(--s-line);padding:10px 14px 14px;font-size:11.5px;color:var(--s-ink4)}
.slDL{display:flex;gap:6px;margin-top:10px}.slDL button,.slDL label{flex:1;font:inherit;font-size:11px;font-weight:600;color:var(--s-ink);background:var(--s-hover);border:1px solid var(--s-line);border-radius:7px;padding:5px 4px;cursor:pointer;text-align:center}.slDL button:hover,.slDL label:hover{border-color:var(--s-onInk)}
.mau{display:flex;gap:6px;margin-top:6px}.mau button{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}.mau button.on{border-color:var(--s-ink)}
main{position:relative;min-width:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--paper)}.an{visibility:hidden}
@media(max-width:820px){.khung{grid-template-columns:1fr;grid-template-rows:auto 1fr}nav{max-height:46vh;overflow:auto}.menu{flex:none;overflow:visible}}
</style></head><body><div class="khung">
<nav><div class="hieu"><img class="o" src="__LOGO__" alt="Phù hiệu Viện kiểm sát nhân dân"><div><b>Trợ lý Cục 2</b><small>VKSND tối cao · bản chạy thử</small></div></div>
<div class="tacGia"><span>THIẾT KẾ, XÂY DỰNG</span><b>Quách Đình Thắng - P.CNTT</b></div>
<div class="menu" id="menu"></div>
<div class="chan">Màu giao diện<div class="mau" id="mau"></div><div class="slDL"><button onclick="saoLuuDL()" title="Tải toàn bộ dữ liệu trên máy này về một tệp .json">⤓ Sao lưu dữ liệu</button><label title="Nạp lại dữ liệu từ tệp sao lưu">⤒ Khôi phục<input type="file" accept=".json" hidden onchange="khoiPhucDL(this.files[0]);this.value=''"></label></div></div></nav>
<main><iframe id="vb" title="Công văn, trợ lý"></iframe><iframe id="phieu" class="an" title="Phiếu trực tuyến"></iframe></main></div>
<script>
const NGUON={vb:''' + j(vb) + ''',phieu:''' + j(ph) + '''};
const MENU=[["Làm việc",[["vb","homnay","◎","Hôm nay"],["vb","ngoai","📥","Công văn đến · QLVB, QLCV"],["vb","aitk","✦","Trợ lý AI Thống kê"],["vb","baocao","📊","Báo cáo tự động tuần, tháng"]]],
 ["Phiếu trực tuyến",[["phieu","tongquan","◧","Tổng quan phiếu"],["phieu","phieu","▤","Danh sách phiếu"],["phieu","tao","＋","Tạo phiếu: xe, nghỉ phép…"],["phieu","lich","▦","Lịch xe, phòng họp"],["phieu","phep","◔","Theo dõi nghỉ phép"]]],
 ["Quản trị",[["vb","caidat","⚙","Cấu hình, kết nối"],["phieu","mau","✎","Khai báo loại phiếu",1],["vb","dieukhien","▶","Bản trình diễn trợ lý phòng"]]]];
/* Chủ đề màu: tham khảo Linear (Coban), Notion (Than chì), Atlassian/Azure (Đêm xanh) */
const CHU_DE={
 coban:{ten:"Coban",mau:"#3355D1",s:{bg:"#FFFFFF",ink:"#2A2F3A",ink4:"#8A91A3",line:"#E3E6EC",on:"#EBEFFC",onInk:"#2440A8",hover:"#F3F5F9"},a:{paper:"#F6F7F9",card:"#FFFFFF",ink:"#161A23",ink6:"#4E5566",ink4:"#8A91A3",line:"#E3E6EC",brand:"#3355D1",brand50:"#EBEFFC"}},
 thanchi:{ten:"Than chì",mau:"#2F2F2C",s:{bg:"#F4F3F0",ink:"#2F2E2B",ink4:"#8E8C86",line:"#E6E4DF",on:"#E7E5E0",onInk:"#1C1C1A",hover:"#ECEAE6"},a:{paper:"#FBFBFA",card:"#FFFFFF",ink:"#1C1C1A",ink6:"#55534E",ink4:"#91908A",line:"#E9E8E4",brand:"#2F2F2C",brand50:"#F0EFEC"}},
 chanh:{ten:"Đêm",mau:"#4EA8F0",s:{bg:"#12171E",ink:"#D5DEEA",ink4:"#7B889B",line:"#222B38",on:"#1E2A3A",onInk:"#F59331",hover:"#19202B"},a:{paper:"#F4F6F9",card:"#FFFFFF",ink:"#141A23",ink6:"#4A5566",ink4:"#8590A2",line:"#E1E6ED",brand:"#2F6FB8",brand50:"#E8F1FB"}},
 demxanh:{ten:"Đêm xanh",mau:"#0E7C86",s:{bg:"#101828",ink:"#D6DCE8",ink4:"#7D879C",line:"#1F2A3D",on:"#1D3346",onInk:"#7FE0E6",hover:"#172236"},a:{paper:"#F4F6F9",card:"#FFFFFF",ink:"#111827",ink6:"#4B5565",ink4:"#8A93A5",line:"#E2E6ED",brand:"#0E7C86",brand50:"#E3F4F5"}}};
function saoLuuDL(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k);}}catch(e){}
 const b=new Blob([JSON.stringify({loai:"tro-ly-cuc2",luc:new Date().toISOString(),noi:location.href.split("#")[0],du_lieu:o})],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="sao-luu-tro-ly-cuc2-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);}
function khoiPhucDL(f){if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.loai!=="tro-ly-cuc2"||!d.du_lieu)throw new Error("Tệp này không phải bản sao lưu Trợ lý Cục 2.");
  const n=Object.keys(d.du_lieu).length;if(!confirm("Khôi phục "+n+" mục dữ liệu (sao lưu lúc "+new Date(d.luc).toLocaleString("vi-VN")+")? Dữ liệu trùng tên trên máy này sẽ được thay."))return;
  Object.entries(d.du_lieu).forEach(([k,v])=>localStorage.setItem(k,v));alert("Đã khôi phục "+n+" mục. Trang sẽ tải lại.");location.reload();}catch(e){alert(e.message);}};r.readAsText(f);}
let QT=false;try{QT=localStorage.getItem("c2-quantri")==="1";}catch(e){}
function doiQT(){QT=!QT;try{localStorage.setItem("c2-quantri",QT?"1":"0");}catch(e){}if(!QT&&CHON[1]==="mau")mo("vb","homnay");veMenu();}
addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&(e.key==="Q"||e.key==="q")){e.preventDefault();doiQT();}});
let CD="chanh",CHON=["vb","homnay"];try{CD=localStorage.getItem("c2-chude")||CD;CHON=JSON.parse(localStorage.getItem("c2-chon")||"null")||CHON;}catch(e){}
const cssApp=k=>{const a=CHU_DE[k].a;return ":root{"+Object.entries(a).map(([x,y])=>"--"+x+":"+y).join(";")+"}.btn.pri{background:var(--brand);border-color:var(--brand)}.dau{background:color-mix(in srgb,var(--paper) 92%,transparent)!important}";};
function apChuDe(k){CD=CHU_DE[k]?k:"coban";const c=CHU_DE[CD],r=document.documentElement.style;Object.entries(c.s).forEach(([x,y])=>r.setProperty("--s-"+x,y));r.setProperty("--paper",c.a.paper);
  ["vb","phieu"].forEach(x=>{const f=document.getElementById(x);try{f.contentWindow.postMessage({chuDe:cssApp(CD)},"*");}catch(e){}});
  document.getElementById("mau").innerHTML=Object.entries(CHU_DE).map(([x,y])=>'<button title="'+y.ten+'" aria-label="Màu '+y.ten+'" class="'+(x===CD?"on":"")+'" style="background:'+y.mau+'" data-cd="'+x+'"></button>').join("");
  try{localStorage.setItem("c2-chude",CD);}catch(e){}}
document.getElementById("mau").onclick=e=>{const b=e.target.closest("[data-cd]");if(b)apChuDe(b.dataset.cd);};
const veMenu=()=>{document.getElementById("menu").innerHTML=MENU.map(([n,ds])=>'<div class="nhom">'+n+'</div>'+ds.filter(x=>!x[4]||QT).map(([a,t,i,ten])=>'<button data-a="'+a+'" data-t="'+t+'" class="'+(CHON[0]===a&&CHON[1]===t?"on":"")+'"><i>'+i+'</i>'+ten+'</button>').join("")).join("");};
document.getElementById("menu").onclick=e=>{const b=e.target.closest("button[data-a]");if(b)mo(b.dataset.a,b.dataset.t);};
const SAN={};
function mo(a,t){CHON=[a,t];["vb","phieu"].forEach(x=>{const f=document.getElementById(x);if(x===a&&!f.srcdoc)f.srcdoc=NGUON[x];f.classList.toggle("an",x!==a);});
  if(SAN[a])document.getElementById(a).contentWindow.postMessage({trang:t},"*");veMenu();try{localStorage.setItem("c2-chon",JSON.stringify(CHON));}catch(e){}}
addEventListener("message",e=>{const d=e.data||{};const a=["vb","phieu"].find(x=>document.getElementById(x).contentWindow===e.source);if(!a)return;
  if(d.sanSang){SAN[a]=true;e.source.postMessage({chuDe:cssApp(CD)},"*");if(CHON[0]===a)e.source.postMessage({trang:CHON[1]},"*");}
  if(d.doiQT)doiQT();if(d.dangO&&a===CHON[0]&&d.dangO!==CHON[1]){CHON=[a,d.dangO];veMenu();}
  if(d.mo)mo(d.mo==="phieu"?"phieu":"vb",d.trang||(d.mo==="phieu"?"tongquan":"ngoai"));
  if(d.sanSang&&a==="vb")setTimeout(()=>{const f=document.getElementById("phieu");if(!f.srcdoc)f.srcdoc=NGUON.phieu;},2500);
  if(d.xinNhac){try{if("Notification" in window&&Notification.permission==="default")Notification.requestPermission();}catch(x){}}
  if(d.nhac){try{if("Notification" in window&&Notification.permission==="granted"){new Notification(d.nhac.tieu,{body:d.nhac.than});return;}}catch(x){}e.source.postMessage({baoNhac:d.nhac},"*");}});
apChuDe(CD);mo(CHON[0],CHON[1]);
</script></body></html>'''
html = html.replace('__LOGO__', LOGO)
(GOC/'vo-ung-dung'/'dist').mkdir(exist_ok=True)
(GOC/'vo-ung-dung'/'dist'/'Ung_dung_Cuc2.html').write_text(html, encoding='utf-8')
print(len(html))
