/* ===== TRỢ LÝ AI THỐNG KÊ (sáng kiến: AI nội bộ hỗ trợ kiểm tra, phân tích số liệu thống kê tội phạm) =====
   Lớp 1: chương trình tính, kiểm tra số liệu (luôn chính xác).
   Lớp 2: mô hình AI chạy trên máy chủ nội bộ (địa chỉ ở Cấu hình) chỉ lo phần câu chữ; không có máy chủ thì dùng mẫu câu có sẵn.
   AI không được tạo hay sửa số liệu: mọi con số trong văn bản AI viết được đối chiếu lại với bảng tính. */

/* ---------- gọi máy chủ AI nội bộ (chuẩn OpenAI: Ollama, vLLM, LM Studio…) ---------- */
/* goiAI, AI_CO, thuAI: xem ai.js (Claude, GPT hoặc máy chủ nội bộ, người dùng tự chọn) */

/* ---------- dữ liệu ---------- */
const TK_NHOM=["Ma túy","Xâm phạm sở hữu","Xâm phạm tính mạng, sức khỏe","Trật tự quản lý kinh tế","Chức vụ, tham nhũng","Công nghệ cao","Môi trường"];
const TK_DV=["VKSND TP Hà Nội","VKSND TP Hồ Chí Minh","VKSND TP Hải Phòng","VKSND TP Đà Nẵng","VKSND TP Cần Thơ","VKSND tỉnh Nghệ An","VKSND tỉnh Thanh Hóa","VKSND tỉnh Đồng Nai","VKSND tỉnh Khánh Hòa","VKSND tỉnh Lâm Đồng","VKSND tỉnh Quảng Ninh","VKSND tỉnh An Giang"];
let TKTAB="kiem",TKHOI=[];
function tkKy(){const d=new Date(homNay()+"T00:00");const ky=(y,m)=>({ma:y+"-"+String(m).padStart(2,"0"),ten:"tháng "+m+"/"+y});
  const m=d.getMonth()+1,y=d.getFullYear();return {nay:ky(y,m),truoc:m>1?ky(y,m-1):ky(y-1,12),cungKy:ky(y-1,m)};}
/* số liệu giả (định dạng: đơn vị, nhóm tội, kỳ, cũ, mới, đã giải quyết); có cài sẵn vài lỗi để minh họa kiểm tra */
function tkMau(){const K=tkKy(),R=[];let s=17;const ng=()=>{s=(s*48271)%2147483647;return s/2147483647;};
  TK_DV.forEach((dv,i)=>{const quy=[5,4.6,2.2,1.6,1.3,1.5,1.4,1.7,1.1,1,1.2,1.1][i];
    TK_NHOM.forEach((nh,j)=>{const nen=[14,22,8,6,2,4,1.5][j]*quy;[K.cungKy,K.truoc,K.nay].forEach((ky,k)=>{
      let moi=Math.max(0,Math.round(nen*(.8+ng()*.4)*(k===2&&j===0?1.12:1)*(k===2&&j===5?1.35:1))),cu=Math.round(nen*(.3+ng()*.3)),gq=Math.round((cu+moi)*(.62+ng()*.25));
      R.push({dv,nhom:nh,ky:ky.ma,cu,moi,tl:cu+moi,gq});});});});
  const loi=(dv,nh,f)=>{const r=R.find(x=>x.dv===dv&&x.nhom===nh&&x.ky===K.nay.ma);if(r)f(r);};
  loi("VKSND tỉnh Khánh Hòa","Xâm phạm sở hữu",r=>r.gq=r.tl+6);          /* giải quyết > thụ lý */
  loi("VKSND TP Cần Thơ","Ma túy",r=>r.tl=r.cu+r.moi+9);                  /* thụ lý ≠ cũ + mới */
  loi("VKSND tỉnh Lâm Đồng","Ma túy",r=>{r.moi*=4;r.tl=r.cu+r.moi;r.gq=Math.round(r.tl*.7);}); /* tăng đột biến */
  loi("VKSND tỉnh Quảng Ninh","Chức vụ, tham nhũng",r=>{r.cu+=0;r.moi=0;r.tl=r.cu;r.gq=r.cu;});
  return {rows:R,nguon:"Số liệu giả để trình diễn",luc:Date.now()};}
const TK=()=>{DB.tk=DB.tk&&DB.tk.rows&&DB.tk.rows.length?DB.tk:tkMau();return DB.tk;};
function tkNap(tep){const r=new FileReader();r.onload=()=>{try{const L=String(r.result).replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());const tach=l=>l.split(/[;,\t]/).map(x=>x.trim().replace(/^"|"$/g,""));
    const dau=tach(L[0]).map(x=>boDau(x).replace(/\s+/g,"_"));const ix=k=>dau.findIndex(x=>x.includes(k));const c={dv:ix("don_vi"),nhom:ix("nhom"),ky:ix("ky"),cu:ix("cu"),moi:ix("moi"),tl:ix("thu_ly"),gq:ix("giai_quyet")};
    if([c.dv,c.nhom,c.ky,c.cu,c.moi,c.gq].some(x=>x<0))throw new Error("thiếu cột (cần: don_vi, nhom_toi, ky, cu, moi, giai_quyet)");
    const rows=L.slice(1).map(tach).map(a=>({dv:a[c.dv],nhom:a[c.nhom],ky:a[c.ky],cu:+a[c.cu]||0,moi:+a[c.moi]||0,tl:c.tl>=0?+a[c.tl]||0:(+a[c.cu]||0)+(+a[c.moi]||0),gq:+a[c.gq]||0})).filter(x=>x.dv);
    DB.tk={rows,nguon:"Tệp "+tep.name,luc:Date.now()};luu();veAITK();bao("Đã nạp "+rows.length+" dòng số liệu");}catch(e){bao("Không đọc được tệp: "+e.message);}};r.readAsText(tep,"utf-8");}
function tkMauTep(){const t="don_vi;nhom_toi;ky;cu;moi;thu_ly;giai_quyet\nVKSND tỉnh A;Ma túy;"+tkKy().nay.ma+";12;30;42;28\n";const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\uFEFF"+t],{type:"text/csv"}));a.download="Mau_so_lieu_thong_ke.csv";a.click();}
function tkKhoiPhuc(){DB.tk=tkMau();luu();veAITK();bao("Đã dùng lại số liệu giả");}

/* ---------- lớp 1: tính và kiểm tra ---------- */
const tkTong=(rows,f)=>rows.filter(f).reduce((a,r)=>({cu:a.cu+r.cu,moi:a.moi+r.moi,tl:a.tl+r.tl,gq:a.gq+r.gq}),{cu:0,moi:0,tl:0,gq:0});
const tkPT=(a,b)=>b?Math.round((a-b)/b*1000)/10:null;
const tkSo=x=>x==null?"—":(x>0?"+":"")+String(x).replace(".",",")+"%";
function tkKiem(){const R=TK().rows,K=tkKy(),L=[];
  R.filter(r=>r.ky===K.nay.ma).forEach(r=>{
    if(r.tl!==r.cu+r.moi)L.push({muc:"loi",dv:r.dv,nhom:r.nhom,tieu:"Số thụ lý không bằng số cũ cộng số mới",chi:"Thụ lý "+r.tl+", trong khi cũ "+r.cu+" + mới "+r.moi+" = "+(r.cu+r.moi)+" (lệch "+(r.tl-r.cu-r.moi)+")."});
    if(r.gq>r.tl)L.push({muc:"loi",dv:r.dv,nhom:r.nhom,tieu:"Số đã giải quyết lớn hơn số thụ lý",chi:"Đã giải quyết "+r.gq+", thụ lý "+r.tl+" (vượt "+(r.gq-r.tl)+")."});
    const ck=R.find(x=>x.dv===r.dv&&x.nhom===r.nhom&&x.ky===K.cungKy.ma),tr=R.find(x=>x.dv===r.dv&&x.nhom===r.nhom&&x.ky===K.truoc.ma);
    if(ck&&ck.moi>=5){const p=tkPT(r.moi,ck.moi);if(Math.abs(p)>=60)L.push({muc:"bt",dv:r.dv,nhom:r.nhom,tieu:"Biến động lớn so với cùng kỳ ("+tkSo(p)+")",chi:"Án mới "+r.moi+" so với "+ck.moi+" cùng kỳ "+K.cungKy.ten+"; "+(tr?"tháng trước "+tr.moi+".":"")});}
    if(tr&&tr.moi>=8&&r.moi===0)L.push({muc:"bt",dv:r.dv,nhom:r.nhom,tieu:"Không có án mới trong khi tháng trước có "+tr.moi,chi:"Cần xác nhận đơn vị có nhập thiếu số liệu không."});});
  return L;}
function tkGiaiTrinh(x){return "Qua kiểm tra số liệu thống kê "+tkKy().nay.ten+", Cục Thống kê tội phạm và Chuyển đổi số nhận thấy số liệu của "+x.dv+" ở nhóm tội "+x.nhom.toLowerCase()+" có nội dung cần làm rõ: "+x.tieu.toLowerCase()+". "+x.chi+" Đề nghị đơn vị kiểm tra, điều chỉnh (nếu có sai sót) hoặc giải trình nguyên nhân, gửi về Cục 2 trước ngày [...].";}
function tkPhanTich(){const R=TK().rows,K=tkKy();
  const nhom=TK_NHOM.concat([...new Set(R.map(r=>r.nhom))].filter(x=>!TK_NHOM.includes(x))).map(n=>{const a=tkTong(R,r=>r.nhom===n&&r.ky===K.nay.ma),b=tkTong(R,r=>r.nhom===n&&r.ky===K.cungKy.ma);return {n,a,b,p:tkPT(a.moi,b.moi)};}).filter(x=>x.a.tl||x.b.tl);
  const T=tkTong(R,r=>r.ky===K.nay.ma),C=tkTong(R,r=>r.ky===K.cungKy.ma);
  const dv=[...new Set(R.map(r=>r.dv))].map(d=>{const a=tkTong(R,r=>r.dv===d&&r.ky===K.nay.ma),b=tkTong(R,r=>r.dv===d&&r.ky===K.cungKy.ma);return {d,a,b,p:tkPT(a.moi,b.moi)};});
  return {K,nhom,T,C,dv};}
function tkNhanDinhMau(P){const {K,nhom,T,C}=P,tang=nhom.filter(x=>x.p>0).sort((a,b)=>b.p-a.p),giam=nhom.filter(x=>x.p<0).sort((a,b)=>a.p-b.p);
  const top=P.dv.slice().sort((a,b)=>b.a.moi-a.a.moi).slice(0,3);
  return ["1. Tình hình chung","Trong "+K.nay.ten+", Viện kiểm sát nhân dân các cấp thụ lý kiểm sát "+T.tl+" vụ án hình sự (trong đó "+T.moi+" vụ mới), "+(tkPT(T.moi,C.moi)>=0?"tăng ":"giảm ")+String(Math.abs(tkPT(T.moi,C.moi))).replace(".",",")+"% số vụ mới so với cùng kỳ năm trước ("+C.moi+" vụ); đã giải quyết "+T.gq+" vụ, đạt tỷ lệ "+String(Math.round(T.gq/T.tl*1000)/10).replace(".",",")+"%.",
    "2. Theo nhóm tội",
    tang.length?"Các nhóm tội tăng so với cùng kỳ: "+tang.map(x=>x.n.toLowerCase()+" ("+x.a.moi+" vụ mới, "+tkSo(x.p)+")").join("; ")+".":"Không có nhóm tội tăng so với cùng kỳ.",
    giam.length?"Các nhóm tội giảm: "+giam.map(x=>x.n.toLowerCase()+" ("+x.a.moi+" vụ mới, "+tkSo(x.p)+")").join("; ")+".":"",
    "3. Theo địa bàn","Các địa bàn có nhiều vụ án mới nhất: "+top.map(x=>x.d+" ("+x.a.moi+" vụ)").join(", ")+".",
    "4. Nguyên nhân, dự báo","[Tổng hợp từ báo cáo của các đơn vị; phần này công chức bổ sung.]"].filter(Boolean);}
/* đối chiếu số trong văn bản AI viết với các số có trong bảng tính */
function tkDoiChieu(van,P){const co=new Set();const them=x=>{if(x!=null)co.add(String(x).replace(".",","));};
  [P.T,P.C].forEach(t=>Object.values(t).forEach(them));P.nhom.forEach(x=>{Object.values(x.a).forEach(them);Object.values(x.b).forEach(them);them(x.p);them(Math.abs(x.p||0));});
  P.dv.forEach(x=>{Object.values(x.a).forEach(them);them(x.p);});them(Math.round(P.T.gq/P.T.tl*1000)/10);them(Math.abs(tkPT(P.T.moi,P.C.moi)));
  const sai=[...new Set((van.match(/\d+(?:[.,]\d+)?/g)||[]).filter(s=>!co.has(s.replace(".",","))&&!/^(19|20)\d\d$/.test(s)&&+s>12))];return sai;}

/* ---------- lớp 2: câu chữ (AI nội bộ hoặc mẫu câu) ---------- */
let TK_ND=null;
async function tkVietNhanDinh(){const P=tkPhanTich();let L=tkNhanDinhMau(P),nguon="mẫu câu có sẵn";
  if(AI_CO()){try{const bang=JSON.stringify({ky:P.K.nay.ten,cungKy:P.K.cungKy.ten,tong:P.T,tongCungKy:P.C,theoNhom:P.nhom.map(x=>({nhom:x.n,kyNay:x.a,cungKy:x.b,tangGiamVuMoi:x.p})),theoDonVi:P.dv.map(x=>({donVi:x.d,vuMoi:x.a.moi,tangGiam:x.p}))});
      const t=await chay("AI đang viết nhận định",()=>goiAI("Bạn là chuyên viên thống kê của Viện kiểm sát nhân dân tối cao. Viết phần nhận định tình hình tội phạm bằng tiếng Việt, văn phong hành chính, 4 mục: 1. Tình hình chung; 2. Theo nhóm tội; 3. Theo địa bàn; 4. Nguyên nhân, dự báo (mục 4 để [...] cho công chức bổ sung). CHỈ dùng đúng các con số có trong dữ liệu, không tự tính thêm số mới, không bịa số.","Dữ liệu: "+bang));
      if(t){L=t.split(/\n+/).map(x=>x.trim()).filter(Boolean);nguon="AI nội bộ ("+(CFG.ketNoi.aiModel||"mặc định")+")";}}catch(e){bao("Máy chủ AI lỗi, dùng mẫu câu: "+e.message);}}
  TK_ND={L,nguon,sai:tkDoiChieu(L.join(" "),P)};veAITK();}
function tkTaiND(){if(!TK_ND)return;const P=tkPhanTich();const d=Object.assign(LOAI_VB.congvan?{}:{}, {});
  const doan=TK_ND.L.map(t=>/^\d\.\s/.test(t)?"<w:p><w:pPr><w:spacing w:before=\"120\" w:after=\"60\"/><w:ind w:firstLine=\"567\"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=\"28\"/></w:rPr><w:t xml:space=\"preserve\">"+xmlEs(t)+"</w:t></w:r></w:p>":"<w:p><w:pPr><w:spacing w:after=\"60\" w:line=\"312\" w:lineRule=\"auto\"/><w:ind w:firstLine=\"567\"/><w:jc w:val=\"both\"/></w:pPr><w:r><w:rPr><w:sz w:val=\"28\"/></w:rPr><w:t xml:space=\"preserve\">"+xmlEs(t)+"</w:t></w:r></w:p>").join("");
  const tieu="<w:p><w:pPr><w:jc w:val=\"center\"/><w:spacing w:after=\"200\"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val=\"28\"/></w:rPr><w:t>NHẬN ĐỊNH TÌNH HÌNH TỘI PHẠM "+xmlEs(P.K.nay.ten.toUpperCase())+"</w:t></w:r></w:p>";
  const blob=WX.goi('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+tieu+doan+WX.sect()+"</w:body></w:document>","Nhận định tình hình tội phạm");const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="Nhan_dinh_tinh_hinh_toi_pham_"+P.K.nay.ma+".docx";a.click();}
const xmlEs=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

/* ---------- hỏi đáp số liệu ---------- */
function tkHieu(q){const b=boDau(q),K=tkKy();const f={nhom:null,dv:null,ky:K.nay,so:null,chiSo:"moi",xep:false};
  const NH={"ma tuy":"Ma túy","so huu":"Xâm phạm sở hữu","trom":"Xâm phạm sở hữu","lua dao":"Xâm phạm sở hữu","tinh mang":"Xâm phạm tính mạng, sức khỏe","giet":"Xâm phạm tính mạng, sức khỏe","kinh te":"Trật tự quản lý kinh tế","tham nhung":"Chức vụ, tham nhũng","chuc vu":"Chức vụ, tham nhũng","cong nghe cao":"Công nghệ cao","mang":"Công nghệ cao","moi truong":"Môi trường"};
  for(const k in NH)if(b.includes(k)){f.nhom=NH[k];break;}
  const dvs=[...new Set(TK().rows.map(r=>r.dv))];f.dv=dvs.find(d=>{const x=boDau(d).replace(/^vksnd (tp|tinh) /,"");return b.includes(x);})||null;
  if(/thang truoc/.test(b))f.ky=K.truoc;if(/cung ky|nam truoc|nam ngoai/.test(b))f.so=K.cungKy;if(/tang|giam|so voi/.test(b)&&!f.so)f.so=/thang truoc/.test(b)?K.truoc:K.cungKy;
  if(/giai quyet/.test(b))f.chiSo="gq";else if(/thu ly/.test(b))f.chiSo="tl";else if(/ton|chua giai quyet/.test(b))f.chiSo="ton";
  if(/(dia ban|don vi|tinh|thanh pho) nao|nhieu nhat|cao nhat|tang manh|xep hang/.test(b))f.xep=true;return f;}
async function tkHoi(){const q=$("tkCau").value.trim();if(!q)return;let f=tkHieu(q),qua="quy tắc";
  if(AI_CO()){try{const t=await goiAI('Chuyển câu hỏi thống kê thành JSON {"nhom":tên nhóm tội hoặc null,"dv":tên đơn vị hoặc null,"chiSo":"moi"|"tl"|"gq"|"ton","soSanh":"cungKy"|"truoc"|null,"xepHang":true|false}. Nhóm tội hợp lệ: '+TK_NHOM.join(", ")+'. Chỉ trả JSON.',q,0);
      const j=JSON.parse(String(t).match(/\{[\s\S]*\}/)[0]);const K=tkKy();if(j.nhom&&TK_NHOM.includes(j.nhom))f.nhom=j.nhom;if(j.dv)f.dv=TK().rows.find(r=>boDau(r.dv).includes(boDau(j.dv)))?.dv||f.dv;
      if(["moi","tl","gq","ton"].includes(j.chiSo))f.chiSo=j.chiSo;if(j.soSanh)f.so=j.soSanh==="truoc"?K.truoc:K.cungKy;if(typeof j.xepHang==="boolean")f.xep=j.xepHang;qua="AI nội bộ";}catch(e){}}
  const R=TK().rows,ten={moi:"vụ án mới",tl:"vụ thụ lý",gq:"vụ đã giải quyết",ton:"vụ còn tồn"}[f.chiSo];
  const gt=(dv,ky)=>{const t=tkTong(R,r=>r.ky===ky.ma&&(!f.nhom||r.nhom===f.nhom)&&(!dv||r.dv===dv));return f.chiSo==="ton"?t.tl-t.gq:t[f.chiSo];};
  const pham=(f.nhom?"nhóm tội "+f.nhom.toLowerCase():"tất cả nhóm tội");let tl,bang;
  if(f.xep){const ds=[...new Set(R.map(r=>r.dv))].map(d=>({d,a:gt(d,f.ky),b:f.so?gt(d,f.so):null})).map(x=>Object.assign(x,{p:x.b!=null?tkPT(x.a,x.b):null}));
    const theo=f.so&&/tang|giam/.test(boDau(q))?"p":"a";ds.sort((x,y)=>(y[theo]??-1e9)-(x[theo]??-1e9));
    tl=(theo==="p"?"Địa bàn tăng mạnh nhất":"Địa bàn có nhiều "+ten+" nhất")+" ("+pham+", "+f.ky.ten+"): "+ds[0].d+" với "+ds[0].a+" "+ten+(ds[0].p!=null?" ("+tkSo(ds[0].p)+" so với "+f.so.ten+")":"")+".";
    bang={dau:["Đơn vị",f.ky.ten].concat(f.so?[f.so.ten,"Tăng, giảm"]:[]),hang:ds.slice(0,8).map(x=>[x.d,x.a].concat(f.so?[x.b,tkSo(x.p)]:[]))};}
  else{const a=gt(f.dv,f.ky),b=f.so?gt(f.dv,f.so):null;tl=(f.dv||"Toàn Ngành")+", "+pham+", "+f.ky.ten+": "+a+" "+ten+(b!=null?"; "+f.so.ten+": "+b+" ("+tkSo(tkPT(a,b))+")":"")+".";
    bang={dau:["Nhóm tội",f.ky.ten].concat(f.so?[f.so.ten,"Tăng, giảm"]:[]),hang:(f.nhom?[f.nhom]:TK_NHOM).map(n=>{const g=(ky)=>{const t=tkTong(R,r=>r.ky===ky.ma&&r.nhom===n&&(!f.dv||r.dv===f.dv));return f.chiSo==="ton"?t.tl-t.gq:t[f.chiSo];};const x=g(f.ky),y=f.so?g(f.so):null;return [n,x].concat(f.so?[y,tkSo(tkPT(x,y))]:[]);})};}
  TKHOI.unshift({q,tl,bang,loc:"Kỳ: "+f.ky.ten+(f.so?" · so với: "+f.so.ten:"")+" · nhóm: "+(f.nhom||"tất cả")+" · đơn vị: "+(f.dv||"tất cả")+" · chỉ số: "+ten+(f.xep?" · xếp hạng":"")+" · hiểu câu hỏi bằng: "+qua});
  $("tkCau").value="";veAITK();}

/* ---------- giao diện ---------- */
function veAITK(){const D=TK(),K=tkKy(),KQ=tkKiem(),P=tkPhanTich();const loi=KQ.filter(x=>x.muc==="loi"),bt=KQ.filter(x=>x.muc==="bt");
  const tab=(k,t,n)=>'<button class="'+(TKTAB===k?"on":"")+'" onclick="TKTAB=\''+k+'\';veAITK()">'+t+(n!=null?' <b>'+n+'</b>':'')+'</button>';
  const khung=(td,than,phu,cls)=>'<section class="hh '+(cls||"")+'"><div class="hhTD"><span>'+td+'</span>'+(phu||"")+'</div>'+than+'</section>';
  const bangH=(dau,hang)=>'<table class="tkBang"><tr>'+dau.map(x=>'<th>'+x+'</th>').join("")+'</tr>'+hang.map(h=>'<tr>'+h.map((x,i)=>'<td class="'+(typeof x==="string"&&/^[+-]\d/.test(x)?(x[0]==="+"?"tang":"giam"):"")+'">'+es(String(x))+'</td>').join("")+'</tr>').join("")+'</table>';
  let than="";
  if(TKTAB==="kiem")than=khung("KẾT QUẢ KIỂM TRA SỐ LIỆU · "+K.nay.ten.toUpperCase(),(KQ.length?KQ.map((x,i)=>'<div class="tkCB '+x.muc+'"><div class="d"><span class="nhan">'+(x.muc==="loi"?"SAI LỆCH":"BẤT THƯỜNG")+'</span><b>'+es(x.dv)+' · '+es(x.nhom)+'</b></div><div class="t">'+es(x.tieu)+'</div><div class="c">'+es(x.chi)+'</div>'+
      '<details><summary>Nội dung đề nghị đơn vị giải trình</summary><p>'+es(tkGiaiTrinh(x))+'</p><button class="tkNut nho" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent).then(()=>bao(\'Đã chép\'))">Chép</button></details></div>').join(""):'<p class="tkTrong">Không phát hiện sai lệch, bất thường.</p>'),'<span>'+loi.length+' sai lệch · '+bt.length+' bất thường</span>');
  if(TKTAB==="phan"){const mx=Math.max(1,...P.nhom.map(x=>Math.max(x.a.moi,x.b.moi)));
    than='<div class="tkHai">'+khung("ÁN MỚI THEO NHÓM TỘI · "+K.nay.ten.toUpperCase()+" SO VỚI CÙNG KỲ",'<div class="tkCot">'+P.nhom.map(x=>'<div><span>'+es(x.n)+'</span><i><b class="b" style="width:'+(x.b.moi/mx*100)+'%"></b><b style="width:'+(x.a.moi/mx*100)+'%"></b></i><em class="'+(x.p>0?"tang":"giam")+'">'+x.a.moi+' · '+tkSo(x.p)+'</em></div>').join("")+'</div><div class="tkCT"><span><i></i>'+K.nay.ten+'</span><span><i class="b"></i>'+K.cungKy.ten+'</span></div>')+
      khung("TOÀN NGÀNH (SỐ GIẢ)",'<div class="tkTong"><div><small>THỤ LÝ</small><b>'+P.T.tl+'</b></div><div><small>ÁN MỚI</small><b>'+P.T.moi+'</b><em>'+tkSo(tkPT(P.T.moi,P.C.moi))+'</em></div><div><small>ĐÃ GIẢI QUYẾT</small><b>'+P.T.gq+'</b></div><div><small>TỶ LỆ GIẢI QUYẾT</small><b>'+String(Math.round(P.T.gq/P.T.tl*1000)/10).replace(".",",")+'%</b></div></div>')+'</div>'+
      khung("DỰ THẢO NHẬN ĐỊNH TÌNH HÌNH TỘI PHẠM",(TK_ND?'<div class="tkND">'+TK_ND.L.map(t=>/^\d\.\s/.test(t)?'<h4>'+es(t)+'</h4>':'<p>'+es(t)+'</p>').join("")+'</div><div class="tkKiemSo '+(TK_ND.sai.length?"x":"")+'">'+(TK_ND.sai.length?"⚠ Có số không tìm thấy trong bảng tính, cần kiểm tra: "+TK_ND.sai.join(", "):"✓ Mọi con số trong dự thảo đều khớp với bảng tính")+' · Viết bằng: '+TK_ND.nguon+'</div>':'<p class="tkTrong">Bấm “Viết nhận định” để soạn dự thảo từ số liệu đã tính.</p>')+
        '<div class="tkHang"><button class="tkNut" onclick="tkVietNhanDinh()">✦ Viết nhận định</button>'+(TK_ND?'<button class="tkNut vien" onclick="tkTaiND()">Tải Word</button>':'')+'</div>','<span>'+(AI_CO()?"AI NỘI BỘ":"MẪU CÂU · CHƯA NỐI AI")+'</span>');}
  if(TKTAB==="hoi")than=khung("HỎI ĐÁP SỐ LIỆU",'<div class="tkHoi"><input id="tkCau" placeholder="Ví dụ: Án ma túy tháng này tăng bao nhiêu so với cùng kỳ?" onkeydown="if(event.key===\'Enter\')tkHoi()"><button class="tkNut" onclick="tkHoi()">Hỏi</button></div>'+
      '<div class="tkGoi">'+["Án ma túy tháng này tăng bao nhiêu so với cùng kỳ?","Địa bàn nào có nhiều án công nghệ cao nhất?","Tỉnh nào tăng mạnh nhất về ma túy so với cùng kỳ?","Hà Nội đã giải quyết bao nhiêu vụ tháng này?"].map(x=>'<button onclick="$(\'tkCau\').value=this.textContent;tkHoi()">'+x+'</button>').join("")+'</div>'+
      TKHOI.map(h=>'<div class="tkTL"><div class="q">› '+es(h.q)+'</div><div class="a">'+es(h.tl)+'</div>'+bangH(h.bang.dau,h.bang.hang)+'<div class="loc">Điều kiện lọc: '+es(h.loc)+'</div></div>').join(""),'<span>'+(AI_CO()?"AI NỘI BỘ HIỂU CÂU HỎI":"HIỂU CÂU HỎI BẰNG QUY TẮC")+'</span>');
  $("trang").innerHTML='<div class="hhNen tk">'+
    '<section class="hh tkDau"><div><h2>TRỢ LÝ AI THỐNG KÊ</h2><p>KIỂM TRA · PHÂN TÍCH · NHẬN ĐỊNH · HỎI ĐÁP SỐ LIỆU</p></div>'+
      '<div class="tkNguon"><span>'+es(D.nguon)+' · '+D.rows.length+' dòng · '+[...new Set(D.rows.map(r=>r.dv))].length+' đơn vị</span><span class="'+(AI_CO()?"on":"")+'">'+(AI_CO()?"● Đã nối máy chủ AI nội bộ":"○ Chưa nối máy chủ AI: phần câu chữ dùng mẫu câu")+'</span>'+
      '<div class="tkHang"><label class="tkNut vien">Nạp tệp số liệu (CSV)<input type="file" accept=".csv,.txt" hidden onchange="this.files[0]&&tkNap(this.files[0])"></label><button class="tkNut vien" onclick="tkMauTep()">Tệp mẫu</button><button class="tkNut vien" onclick="tkKhoiPhuc()">Số liệu giả</button></div></div></section>'+
    '<div class="tkTab">'+tab("kiem","Kiểm tra số liệu",KQ.length)+tab("phan","Phân tích, nhận định")+tab("hoi","Hỏi đáp số liệu")+'</div>'+than+
    '<div class="hnChan">SỐ LIỆU DO CHƯƠNG TRÌNH TÍNH · AI CHỈ VIẾT CÂU CHỮ, KHÔNG TẠO HAY SỬA SỐ · CÔNG CHỨC KIỂM TRA, PHÊ DUYỆT</div></div>';}

/* ---------- ý 1: AI viết lại dự thảo phúc đáp (khi có máy chủ AI nội bộ) ---------- */
async function aiDuThao(id){if(aiCanCai())return;const hs=NG().hs[id],v=dsVB().find(x=>x.id===id);if(!hs||!hs.noiDung){bao("Chưa đọc được nội dung văn bản");return;}
  if(v&&v.doMat&&v.doMat!=="Thường"){bao("Văn bản mật: không gửi cho AI");return;}
  const d=vbDT(id);const t=await chay("AI đang viết dự thảo",()=>goiAI("Bạn là chuyên viên Cục Thống kê tội phạm và Chuyển đổi số, VKSND tối cao. Viết phần nội dung công văn phúc đáp (chỉ phần thân, không có phần đầu, nơi nhận, chữ ký), văn phong hành chính, đúng Nghị định 30/2020/NĐ-CP. Chỗ chưa có thông tin để [...].",
    "Công văn đến:\n"+String(hs.noiDung).slice(0,9000)+"\n\nDự thảo hiện tại:\n"+d.noiDung));
  if(t){d.noiDung=t.trim();hs.duThaoSua=true;luu();veNgoai();bao("AI đã viết lại nội dung dự thảo; anh kiểm tra trước khi dùng");}}
