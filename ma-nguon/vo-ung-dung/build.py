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
.khung{display:grid;grid-template-rows:auto 1fr;height:100%}
/* thanh menu trên đầu: 4 mục dùng hằng ngày, "Phiếu trực tuyến" thả xuống, ⚙ gom cấu hình, màu, sao lưu */
nav{display:flex;align-items:center;gap:8px;height:58px;padding:0 14px;background:var(--s-bg);border-top:3px solid #B3261E;border-bottom:1px solid var(--s-line);box-shadow:0 1px 3px rgba(16,24,40,.06);color:var(--s-ink);position:relative;z-index:10}
.hieu{display:flex;gap:10px;align-items:center;padding-right:14px;margin-right:4px;border-right:1px solid var(--s-line);flex:none}
.hieu .o{flex:none;width:36px;height:36px;object-fit:contain;display:block}
.hieu b{display:block;font-size:14.5px;line-height:1.2;white-space:nowrap}.hieu small{display:block;font-size:11px;color:var(--s-ink4);margin-top:1px;white-space:nowrap}
.menu{display:flex;align-items:center;gap:2px;flex:1;min-width:0}
.menu>button,.thaNut{display:flex;align-items:center;gap:7px;border:0;background:none;color:var(--s-ink);font:500 13.5px/1.3 inherit;font-family:inherit;padding:8px 11px;border-radius:8px;cursor:pointer;white-space:nowrap}
.menu>button i,.thaNut i,.thaDs button i{font-style:normal;width:18px;text-align:center;opacity:.85}
.menu>button:hover,.thaNut:hover{background:var(--s-hover)}
.menu>button.on,.thaNut.on{background:var(--s-on);color:var(--s-onInk);font-weight:650;box-shadow:inset 0 -2px 0 var(--s-onInk)}
.menu button:focus-visible,.thaNut:focus-visible{outline:2px solid var(--s-onInk);outline-offset:1px}
.tha{position:relative;flex:none}.thaNut .mui{font-size:10px;opacity:.7}
.thaDs{display:none;position:absolute;top:calc(100% + 8px);left:0;min-width:250px;background:var(--s-bg);border:1px solid var(--s-line);border-radius:10px;padding:6px;box-shadow:0 14px 30px rgba(0,0,0,.28);z-index:20}
.tha.mo .thaDs{display:block}#thaCD .thaDs{left:auto;right:0;min-width:270px}
.thaDs button[data-a]{display:flex;align-items:center;gap:9px;width:100%;text-align:left;border:0;background:none;color:var(--s-ink);font:500 13.5px/1.3 inherit;font-family:inherit;padding:8px 9px;border-radius:7px;cursor:pointer}
.thaDs button[data-a]:hover{background:var(--s-hover)}.thaDs button[data-a].on{background:var(--s-on);color:var(--s-onInk);font-weight:650}
.nhom{font-size:10.5px;letter-spacing:1px;color:var(--s-ink4);font-weight:700;margin:10px 8px 5px;text-transform:uppercase}
.chan{border-top:1px solid var(--s-line);margin-top:6px;padding:4px 8px 6px;font-size:11.5px;color:var(--s-ink4)}
.slDL{display:flex;gap:6px;margin-top:10px}.slDL button,.slDL label{flex:1;font:inherit;font-size:11.5px;font-weight:600;color:var(--s-ink);background:var(--s-hover);border:1px solid var(--s-line);border-radius:7px;padding:6px 4px;cursor:pointer;text-align:center}.slDL button:hover,.slDL label:hover{border-color:var(--s-onInk)}
.mau{display:flex;gap:6px;margin-top:6px}.mau button{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}.mau button.on{border-color:var(--s-ink)}
main{position:relative;min-width:0;min-height:0}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--paper)}.an{visibility:hidden}
@media(max-width:1180px){.hieu small{display:none}}
@media(max-width:980px){.menu>button .nhan,.thaNut .nhan{display:none}.hieu b{display:none}}
</style></head><body><div class="khung">
<nav><div class="hieu"><img class="o" src="__LOGO__" alt="Phù hiệu Viện kiểm sát nhân dân"><div><b>Trợ lý Cục 2</b><small>VKSND tối cao · bản chạy thử</small></div></div>
<div class="menu" id="menu"></div>
<div class="tha" id="thaCD"><button class="thaNut" id="nutCD" title="Cấu hình, màu giao diện, sao lưu dữ liệu"><i>⚙</i><span class="mui">▾</span></button><div class="thaDs"><div id="menuQT"></div>
<div class="chan">Màu giao diện<div class="mau" id="mau"></div><div class="slDL"><button onclick="saoLuuDL()" title="Tải toàn bộ dữ liệu trên máy này về một tệp .json">⤓ Sao lưu dữ liệu</button><label title="Nạp lại dữ liệu từ tệp sao lưu">⤒ Khôi phục<input type="file" accept=".json" hidden onchange="khoiPhucDL(this.files[0]);this.value=''"></label></div></div></div></div></nav>
<main><iframe id="vb" title="Công văn, trợ lý"></iframe><iframe id="phieu" class="an" title="Phiếu trực tuyến"></iframe></main></div>
<script>
/* chặn lồng trang: trang ngoài (menu chung) lỡ bị tải vào trong khung nội dung thì báo trang ngoài nạp lại đúng khung, dừng ở đây (tránh thanh menu hiện hai lần) */
if(window.parent!==window){document.documentElement.style.visibility="hidden";try{parent.postMessage({longNhau:1},"*");}catch(x){}throw new Error("lồng trang");}
const NGUON={vb:''' + j(vb) + ''',phieu:''' + j(ph) + '''};
const MENU=[["Làm việc",[["vb","homnay","◎","Trang chủ"],["vb","ngoai","📥","Xử lý công văn"],["vb","baocao","📊","Tổng hợp báo cáo"]]],
 ["Phiếu trực tuyến",[["phieu","tongquan","◧","Tổng quan phiếu"],["phieu","phieu","▤","Danh sách phiếu"],["phieu","tao","＋","Tạo phiếu: xe, nghỉ phép…"],["phieu","lich","▦","Lịch xe, phòng họp"],["phieu","phep","◔","Theo dõi nghỉ phép"]]],
 ["Quản trị",[["vb","caidat","⚙","Cấu hình, kết nối"],["phieu","mau","✎","Khai báo loại phiếu",1]]]];
/* Chủ đề màu: Công vụ (mặc định: trắng, xanh đậm, viền đỏ), Coban, Than chì, Đêm, Đêm xanh */
const CHU_DE={
 congvu:{ten:"Công vụ",mau:"#0B4FA0",s:{bg:"#FFFFFF",ink:"#0B2E59",ink4:"#6B7A90",line:"#DCE3EC",on:"#E8F0FA",onInk:"#0B4FA0",hover:"#F2F6FB"},a:{paper:"#F3F5F8",card:"#FFFFFF",ink:"#13233A",ink6:"#44546B",ink4:"#7A889C",line:"#DCE3EC",brand:"#0B4FA0",brand50:"#E8F0FA"}},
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
let CD="congvu",CHON=["vb","homnay"];try{CD=localStorage.getItem("c2-chude2")||CD;CHON=JSON.parse(localStorage.getItem("c2-chon")||"null")||CHON;}catch(e){}
if(CHON[1]==="dieukhien"||CHON[1]==="aitk")CHON=["vb","homnay"];/* trang AI thống kê tạm ẩn, thay bằng hộp hỏi đáp *//* trang trình diễn đã bỏ khỏi menu */
const cssApp=k=>{const a=CHU_DE[k].a;return ":root{"+Object.entries(a).map(([x,y])=>"--"+x+":"+y).join(";")+"}.btn.pri{background:var(--brand);border-color:var(--brand)}.dau{background:color-mix(in srgb,var(--paper) 92%,transparent)!important}";};
function apChuDe(k){CD=CHU_DE[k]?k:"coban";const c=CHU_DE[CD],r=document.documentElement.style;Object.entries(c.s).forEach(([x,y])=>r.setProperty("--s-"+x,y));r.setProperty("--paper",c.a.paper);
  ["vb","phieu"].forEach(x=>{const f=document.getElementById(x);try{f.contentWindow.postMessage({chuDe:cssApp(CD)},"*");}catch(e){}});
  document.getElementById("mau").innerHTML=Object.entries(CHU_DE).map(([x,y])=>'<button title="'+y.ten+'" aria-label="Màu '+y.ten+'" class="'+(x===CD?"on":"")+'" style="background:'+y.mau+'" data-cd="'+x+'"></button>').join("");
  try{localStorage.setItem("c2-chude2",CD);}catch(e){}}
document.getElementById("mau").onclick=e=>{const b=e.target.closest("[data-cd]");if(b)apChuDe(b.dataset.cd);};
const nutMN=([a,t,i,ten])=>'<button data-a="'+a+'" data-t="'+t+'" title="'+ten+'" class="'+(CHON[0]===a&&CHON[1]===t?"on":"")+'"><i>'+i+'</i><span class="nhan">'+ten+'</span></button>';
const veMenu=()=>{const [lam,phieu,qt]=MENU.map(x=>x[1].filter(y=>!y[4]||QT)),coP=phieu.some(x=>CHON[0]===x[0]&&CHON[1]===x[1]);
  document.getElementById("menu").innerHTML=lam.map(nutMN).join("")+
    '<div class="tha" id="thaP"><button class="thaNut'+(coP?" on":"")+'" title="Phiếu trực tuyến"><i>▤</i><span class="nhan">Phiếu trực tuyến</span><span class="mui">▾</span></button><div class="thaDs">'+phieu.map(nutMN).join("")+'</div></div>';
  document.getElementById("menuQT").innerHTML='<div class="nhom">Quản trị</div>'+qt.map(nutMN).join("");
  document.getElementById("nutCD").classList.toggle("on",qt.some(x=>CHON[0]===x[0]&&CHON[1]===x[1]));};
const dongTha=()=>document.querySelectorAll(".tha.mo").forEach(x=>x.classList.remove("mo"));
document.querySelector("nav").addEventListener("click",e=>{const b=e.target.closest("button[data-a]");if(b){dongTha();mo(b.dataset.a,b.dataset.t);return;}
  const n=e.target.closest(".thaNut");if(n){const t=n.parentElement,dang=t.classList.contains("mo");dongTha();if(!dang)t.classList.add("mo");}});
document.addEventListener("click",e=>{if(!e.target.closest(".tha"))dongTha();});
addEventListener("blur",dongTha);/* bấm vào nội dung (iframe) thì đóng menu thả xuống */
addEventListener("keydown",e=>{if(e.key==="Escape")dongTha();});
const SAN={};
function mo(a,t){CHON=[a,t];["vb","phieu"].forEach(x=>{const f=document.getElementById(x);if(x===a&&!f.srcdoc)f.srcdoc=NGUON[x];f.classList.toggle("an",x!==a);});
  if(SAN[a])document.getElementById(a).contentWindow.postMessage({trang:t},"*");veMenu();try{localStorage.setItem("c2-chon",JSON.stringify(CHON));}catch(e){}}
addEventListener("message",e=>{const d=e.data||{};const a=["vb","phieu"].find(x=>document.getElementById(x).contentWindow===e.source);if(!a)return;
  if(d.longNhau){const f=document.getElementById(a);SAN[a]=false;f.removeAttribute("srcdoc");setTimeout(()=>{f.srcdoc=NGUON[a];},30);return;}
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
