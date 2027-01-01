/* ===== CÔNG VĂN ĐẾN: QLVB và QLCV trong một màn =====
   Trái: văn bản đến lấy từ QLVB. Phải: phiếu xử lý một công văn qua 4 bước:
   1 đọc (ai gửi, đầu mối, nội dung, hạn) · 2 ý chính và dự thảo phúc đáp · 3 kê khai việc trên QLCV có KPI · 4 nạp tài liệu chứng minh.
   Văn bản có độ mật không được lấy, không được đọc. */
const ngayISO=s=>{const m=String(s||"").match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?m[3]+"-"+m[2]+"-"+m[1]:"";};
let LOCNG="tong",CHICHUA=true,CHONCV=null,XEPVB="moi";
/* màn xử lý một công văn: bấm vào công văn thì chỉ hiện phiếu xử lý, có nút quay lại trang trước và chuyển công văn trước/sau */
let CV_TAP=false,CV_VE="ngoai";
const laXLC=v=>/^XLC$|xử lý chính/i.test(String(v.vai||"").trim());
const sapHan=v=>{const h=hanCua(v);return !!h&&chuaXL(v)&&(h<homNay()||demLVcv(homNay(),h)<=2);};
const NHOM_VB={tong:{ten:"Tổng văn bản đến",f:v=>true},xlc:{ten:"Giao trực tiếp cho tôi · XLC",f:laXLC},han:{ten:"Sắp đến hạn / quá hạn",f:sapHan}};const NAP={};
const NG=()=>{DB.ngoai=DB.ngoai||{};DB.ngoai.hs=DB.ngoai.hs||{};return DB.ngoai;};
const dsVB=()=>(NG().qlvb||{}).rows||[],dsCV=()=>(NG().qlcv||{}).rows||[];
const coViec=(v,cv)=>{if(!cv.length)return null;const so=boDau(v.soKH||"").replace(/\s/g,""),ty=boDau(v.trichYeu||"").replace(/^(cv gui cuc 2\s*)?(v\/v|ve viec)\s*/,"").slice(0,40);
  return cv.find(c=>{const t=boDau(c.title);return (so.length>3&&t.replace(/\s/g,"").includes(so))||(ty.length>15&&t.includes(ty.slice(0,28)));});};
const chuaXL=v=>!/^Đã/.test(v.trangThai||"");
const hanCua=v=>{const hs=NG().hs[v.id],k=hs&&hs.kq;return hanLuiNam((k&&k.han)||ngayISO(v.han),(k&&k.ngay)||ngayISO(v.ngayVB));};
const quaHan=v=>{const h=hanCua(v);return h&&h<homNay()&&chuaXL(v);};
function buocCV(v){const hs=NG().hs[v.id]||{};return [!!hs.kq,!!hs.duThaoSua||!!hs.daChep,!!hs.qlcvId||!!coViec(v,dsCV()),!!hs.nap];}
function nhanHan(h){if(!h)return '<span class="hanX">không ghi hạn</span>';const d=demLVcv(homNay(),h);
  return h<homNay()?'<span class="hanX qua">quá hạn '+(-d||"")+(d?" ngày LV":"")+' · '+ngayVN(h)+'</span>':d<=2?'<span class="hanX sat">còn '+d+' ngày LV · '+ngayVN(h)+'</span>':'<span class="hanX">hạn '+ngayVN(h)+'</span>';}

/* ---------- vẽ trang ---------- */
function veNgoai(){const n=NG(),vb=dsVB(),cv=dsCV();
  if(MAN_GX&&!CV_TAP){veChoGiao();return;}
  Object.entries(n.hs||{}).forEach(([id,hs])=>{if(hs.kq&&hs.viec&&!hs.viec.sua&&!hs.viec.moTa3){const v=vb.find(x=>x.id===id);if(v){hs.viec.description=moTaViec(v,hs.kq,hs);hs.viec.moTa3=1;}}});
  /* xếp: chưa xử lý có hạn gần nhất lên đầu (quá hạn trước), rồi văn bản mới đến */
  const denSo=v=>String(99999999-+(ngayISO(v.ngayDen)||"0").replace(/-/g,"")).padStart(8,"0")+"|"+String(999999-(+String(v.soDen||"").replace(/\D/g,"")||0)).padStart(6,"0");
  /* mặc định: văn bản đến mới nhất lên đầu; nhóm Sắp hạn/quá hạn hoặc khi chọn "Hạn gần nhất": theo hạn */
  const theoHan=LOCNG==="han"||XEPVB==="han";
  const thuTu=v=>theoHan?(chuaXL(v)?"0":"1")+(hanCua(v)||"9999")+"|"+denSo(v):denSo(v);
  const xep=vb.slice().sort((a,b)=>thuTu(a).localeCompare(thuTu(b)));
  if(!CHONCV&&xep.length)CHONCV=xep[0].id;
  const loc=xep.filter(NHOM_VB[LOCNG].f).filter(v=>!CHICHUA||LOCNG==="han"||chuaXL(v));
  const tg=x=>x?gio(x).slice(0,5)+(khoa(new Date(x))===homNay()?"":" "+ngayVN(khoa(new Date(x))).slice(0,5)):"chưa lấy";
  if(CV_TAP&&CHONCV){const i=loc.findIndex(v=>v.id===CHONCV),truoc=i>0?loc[i-1]:null,sau=i>=0&&i<loc.length-1?loc[i+1]:null,v=vb.find(x=>x.id===CHONCV)||{};
    $("tieuDe").textContent="Xử lý công văn";$("moTa").textContent=(v.soKH||"")+(i>=0?" · "+(i+1)+" / "+loc.length+" trong "+NHOM_VB[LOCNG].ten.toLowerCase():"");
    {const d=$("dauNut");if(d)d.classList.add("tap");if(d)d.innerHTML='<button class="btn sm" onclick="cvThoat()">← Quay lại '+({homnay:"Hôm nay",tracuu:"Tra cứu",gx:"Giao xử lý"}[CV_VE]||"danh sách")+'</button>'+
      '<button class="btn sm" '+(truoc?'onclick="chonCV(\''+truoc.id+'\',CV_VE)"':"disabled")+'>‹ Trước</button><button class="btn sm" '+(sau?'onclick="chonCV(\''+sau.id+'\',CV_VE)"':"disabled")+'>Sau ›</button>';}
    $("trang").innerHTML='<div class="cvTap"><div class="cvPhieu mo" id="cvPhieu">'+phieuCV(CHONCV)+'</div></div>';ganDT();return;}
  {const d=$("dauNut");if(d)d.classList.remove("tap");if(d)d.innerHTML='<span class="dauTim"><input class="inp" placeholder="🔎 Tra cứu: gõ vài chữ, Enter" onkeydown="if(event.key===\'Enter\'&&this.value.trim()){TC.q.tk=this.value.trim();moTrang(\'tracuu\');tcTim();}"><button class="btn sm" onclick="moTrang(\'tracuu\')">Tra cứu</button></span>'+
      '<button class="btn sm pri" onclick="MAN_GX=true;veNgoai()" title="Trưởng phòng, Phó Trưởng phòng giao văn bản đến cho cán bộ trên QLVB">👥 Giao xử lý</button>'+'<button class="btn sm" onclick="layVB()" title="'+'Lấy lúc '+tg((n.qlvb||{}).at)+'">↻ Văn bản đến <small>'+tg((n.qlvb||{}).at)+'</small></button><small id="ttDB" class="ttDB">'+(DANGLAY?"⟳ đang đồng bộ QLVB…":"")+'</small>'+
      '<button class="btn sm" onclick="layCV()" title="'+'Lấy lúc '+tg((n.qlcv||{}).at)+'">↻ Công việc QLCV <small>'+tg((n.qlcv||{}).at)+'</small></button>'+
      '<button class="btn sm" onclick="layKPI()">↻ Danh mục KPI <small>'+((DB.kpiQLCV&&DB.kpiQLCV.ds)?DB.kpiQLCV.ds.length+" mục":"có sẵn "+KPI_SAN.length+" mục")+'</small></button>'+
      (NOI.co?"":'<button class="btn sm" onclick="huongDanTienIch()">Cài tiện ích</button><button class="btn sm" onclick="danNgoai()" title="Dữ liệu chép bằng nút Cục 2 trên thanh dấu trang">Dán từ nút Cục 2</button>');}
  $("trang").innerHTML=
    '<div class="chiSo cvSo">'+Object.entries(NHOM_VB).map(([k,x])=>{const a=vb.filter(x.f),c=a.filter(chuaXL).length,q=a.filter(quaHan).length;return '<button class="the nhomVB '+(LOCNG===k?"on ":"")+(k==="han"&&q?"do":"")+'" onclick="LOCNG=\''+k+'\';veNgoai()"><small>'+x.ten+'</small><b>'+(k==="han"?a.length:c)+'</b><span>'+(k==="han"?q+" quá hạn · "+(a.length-q)+" sắp hạn (≤2 ngày LV)":"chưa xử lý · tổng "+a.length)+'</span></button>';}).join("")+'</div>'+
    '<div class="cvLuoi"><div class="cvDs"><div class="cvLoc2"><b>'+NHOM_VB[LOCNG].ten+'</b><small>'+loc.length+' văn bản · chưa có việc QLCV: '+loc.filter(v=>chuaXL(v)&&!coViec(v,cv)).length+'</small>'+(LOCNG==="han"?"":'<select class="inp nho" title="Sắp xếp" onchange="XEPVB=this.value;veNgoai()"><option value="moi"'+(XEPVB==="moi"?" selected":"")+'>Mới đến trước</option><option value="han"'+(XEPVB==="han"?" selected":"")+'>Hạn gần nhất trước</option></select><label><input type="checkbox" '+(CHICHUA?"checked":"")+' onchange="CHICHUA=this.checked;veNgoai()"> Chỉ chưa xử lý</label>')+'</div>'+
      (loc.length?loc.map(v=>{const b=buocCV(v);return '<button class="cvMuc '+(v.id===CHONCV?"on ":"")+(quaHan(v)?"m-qua":sapHan(v)?"m-sat":laXLC(v)?"m-xlc":"m-thuong")+(chuaXL(v)?"":" m-xong")+'" onclick="chonCV(\''+v.id+'\')"><div class="d1"><b>'+es(v.soKH)+'</b><span class="vai '+(v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB")+'">'+es(v.vai||"—")+'</span>'+nhanHan(hanCua(v))+'</div>'+
        '<div class="ty">'+es(String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""))+'</div><div class="d3"><span>'+es(v.donVi)+'</span><span class="cham">'+["Đọc","Phúc đáp","QLCV","Nạp"].map((t,i)=>'<i class="'+(b[i]?"x":"")+'" title="'+t+'"></i>').join("")+'</span></div></button>';}).join("")
        :'<div class="khong">'+(vb.length?"Không có văn bản nào ở mục này.":"Bấm “↻ Văn bản đến” để lấy danh sách từ QLVB.")+'</div>')+
    '</div><div class="cvPhieu'+(CHONCV?" mo":"")+'" id="cvPhieu"><button class="btn sm cvDong" onclick="CHONCV=null;veNgoai()">✕ Đóng</button>'+phieuCV(CHONCV)+'</div></div>';ganDT();}
/* quay lại đúng màn vừa mở (danh sách / Giao xử lý / Hôm nay / Tra cứu), đúng chỗ đang cuộn */
let CV_CUON=0;
function cvThoat(){CV_TAP=false;if(CV_VE==="gx"){MAN_GX=true;veNgoai();return;}if(CV_VE&&CV_VE!=="ngoai")moTrang(CV_VE);else{veNgoai();const y=CV_CUON;requestAnimationFrame(()=>window.scrollTo(0,y));}}
function chonCV(id,ve){if(!CV_TAP)CV_CUON=window.scrollY;CHONCV=id;CV_TAP=true;CV_VE=ve||"ngoai";veNgoai();window.scrollTo(0,0);try{const p=document.getElementById("cvPhieu");if(p){p.scrollTop=0;const r=p.getBoundingClientRect();if(getComputedStyle(p).position!=="fixed"&&(r.top<0||r.top>140))window.scrollBy({top:r.top-110,behavior:"smooth"});}}catch(_){}const hs=NG().hs[id],v=dsVB().find(x=>x.id===id);if(!v||(v.doMat&&v.doMat!=="Thường"))return;
  layLuong(id);if(!(hs&&hs.kq))docVB(id,true);}
/* ----- Tóm lược khi bấm vào văn bản: ai gửi, luồng trên QLVB, tóm tắt, góp ý của trợ lý ----- */
async function layLuong(id,ep){const v=dsVB().find(x=>x.id===id);if(!v||(v.doMat&&v.doMat!=="Thường"))return;const hs=NG().hs[id]=NG().hs[id]||{};
  if(!ep&&hs.luong&&Date.now()-hs.luong.at<10*60000)return;hs.luong=Object.assign(hs.luong||{},{dang:1});veTL(id);
  const r=await thaoTac("qlvb_luong",{id,flyid:v.flyid||String(id).replace(/^vb_/,"")},30000).catch(e=>({loi:/không hỗ trợ|unknown|is not a function/i.test(e.message)?"Cần tiện ích 1.6.0 để xem luồng xử lý":e.message}));
  hs.luong=r&&r.luong?{at:Date.now(),ds:r.luong}:{at:Date.now(),ds:(hs.luong&&hs.luong.ds)||null,loi:(r&&r.loi)||"Không lấy được luồng"};luu();veTL(id);}
function veTL(id){if(CHONCV!==id)return;const e=document.getElementById("cvTL");if(!e)return;const v=dsVB().find(x=>x.id===id),hs=NG().hs[id]||{};e.outerHTML=theTomLuoc(v,hs,hs.kq,coViec(v,dsCV()));}
const gioNgan=s=>String(s||"").replace(/^(\d{2}\/\d{2})\/\d{4}/,"$1");
function tomTatCV(v,k){const ty=String((k&&k.trichYeu)||v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,"").replace(/^(V\/v|Về việc)\s*/i,"");
  if(!k)return (v.donVi||"Đơn vị gửi")+" gửi văn bản về việc "+ty.charAt(0).toLowerCase()+ty.slice(1)+(v.han?"; QLVB ghi hạn xử lý "+v.han:"")+". Đang đọc nội dung để tóm tắt chi tiết…";
  const yc=(k.yeuCau||[])[0]||"";const loai=(TEN_YC[k.loaiYC]||"").toLowerCase();
  return tenCQ(k.coQuan||v.donVi)+(k.nguoiKy?" ("+cvKyGon(k)+k.nguoiKy+" ký)":"")+" gửi văn bản "+(loai?"loại "+loai+" ":"")+"về việc "+ty.charAt(0).toLowerCase()+ty.slice(1)+"."+
    (yc?" Nội dung chính: "+(yc.length>260?yc.slice(0,257)+"…":yc):"")+(k.han?" Hạn: "+ngayVN(k.han)+(k.guiVe?", gửi về "+k.guiVe:"")+".":"");}
function gopYTroLy(v,k,hs,cv,luong){const G=[],han=hanCua(v),toi=((CFG.toi||{}).ten||"").toLowerCase();
  /* "Kết thúc" trên QLVB là người đó kết thúc PHẦN của mình, không phải cả văn bản: chỉ gợi ý bỏ qua khi chính anh kết thúc */
  const laToi=laToiLuong(v),ktToi=(luong||[]).find(x=>/kết thúc/i.test(x.thaoTac)&&laToi(x)),ktKhac=!ktToi&&(luong||[]).find(x=>/kết thúc/i.test(x.thaoTac));
  if(ktToi)G.push("Anh đã kết thúc văn bản này trên QLVB lúc "+ktToi.luc+". Nếu phòng không còn việc phải làm, có thể bỏ qua.");
  else if(ktKhac&&chuaXL(v))G.push(ktKhac.nguoi+" đã kết thúc phần xử lý của mình lúc "+ktKhac.luc+"; văn bản vẫn đang chờ anh xử lý"+(v.vai==="XLC"?" (anh là xử lý chính)":"")+".");
  if(k&&k.hanGhi&&k.han&&k.hanGhi!==k.han)G.push("Văn bản ghi hạn "+ngayVN(k.hanGhi)+", trước cả ngày văn bản: có thể bên gửi gõ nhầm năm, trợ lý hiểu là "+ngayVN(k.han)+". Nên kiểm tra lại với bên gửi.");
  if(v.vai==="XLC")G.push("Phòng là đơn vị xử lý chính: cần chủ trì dự thảo "+(k&&k.loaiYC==="y_kien"?"văn bản góp ý":"văn bản phúc đáp")+", trình lãnh đạo Cục ký"+(han?" trước hạn "+ngayVN(han):"")+". Theo Quy chế Cục 2, trình lãnh đạo Cục trong 05 ngày làm việc.");
  else if(v.vai==="PH")G.push("Phòng phối hợp"+(v.xlc?" (đơn vị chủ trì trên QLVB: "+v.xlc+")":"")+": gửi ý kiến cho đơn vị chủ trì sớm hơn hạn chung 1–2 ngày làm việc để kịp tổng hợp.");
  else if(v.vai==="DB")G.push("Văn bản để biết: đọc, lưu thông tin; không phải phúc đáp.");
  if(han){const d=demLVcv(homNay(),han);if(han<homNay())G.push("Đã quá hạn "+demLVcv(han,homNay())+" ngày làm việc: nên báo cáo lãnh đạo phòng và xử lý ngay, hoặc đề nghị gia hạn trên QLVB.");else if(d<=2)G.push("Chỉ còn "+d+" ngày làm việc: ưu tiên xử lý trong hôm nay, ngày mai.");}
  else G.push("Văn bản không ghi hạn: tự đặt hạn nội bộ (mặc định 05 ngày làm việc) để theo dõi.");
  if(k){if(k.vongTruoc)G.push("Đây là vòng góp ý tiếp theo: Cục 2 đã góp ý tại "+k.vongTruoc.so+". Nên đối chiếu dự thảo mới với ý kiến lần trước, chỉ nêu điểm chưa được tiếp thu.");
    if((k.canCu||[]).some(c=>c.cuaCuc2))G.push("Văn bản có dẫn chiếu văn bản của Cục 2: kiểm tra số liệu, nội dung đã gửi trước đó để thống nhất.");
    if(k.kemTheo)G.push("Có tài liệu kèm theo ("+k.kemTheo+"): mở tệp đính kèm trên QLVB để đọc đủ trước khi góp ý.");
    if(k.dauMoi&&k.dauMoi.sdt)G.push("Cần trao đổi nhanh: đầu mối bên gửi "+k.dauMoi.ten+" – "+k.dauMoi.sdt+".");
    if((k.baoCaoLD||[]).length)G.push("Văn bản yêu cầu báo cáo lãnh đạo: "+k.baoCaoLD.join("; ")+".");}
  if(!cv&&v.vai!=="DB"&&chuaXL(v))G.push("Chưa có việc tương ứng trên QLCV: kê khai việc"+(hs.goiY&&hs.goiY[0]?" (gợi ý KPI "+hs.goiY[0].ma+")":"")+" để tính kết quả.");
  return G;}
/* chức vụ người ký: bỏ khi phần đọc từ PDF lẫn quốc hiệu, tên cơ quan (bản quét, chữ ký số) */
function cvKyGon(k){const c=String(k&&k.chucVuKy||"").trim();if(!c||c.length>40||/cộng hòa|cộng hoà|chủ nghĩa|viện kiểm sát|độc lập/i.test(c))return "";return c.charAt(0)+c.slice(1).toLowerCase()+" ";}
function tenToiCV(v){return ((laXLC(v)&&v.xlc)||(typeof CFG!=="undefined"&&CFG.daCaiDat&&CFG.toi&&CFG.toi.ten)||"").trim();}
/* người trong một dòng luồng có phải anh (người đang đăng nhập / người cài đặt) không */
function laToiLuong(v){const T=[tenToiCV(v),typeof CFG!=="undefined"&&CFG.toi&&CFG.toi.ten,typeof tenDN==="function"&&tenDN()].filter(Boolean).map(t=>boDau(String(t)).trim()).filter(t=>t.length>3);
  return x=>{const n=boDau(x&&x.nguoi||"");return T.some(t=>n.includes(t));};}
/* Mỗi dòng luồng QLVB là NGƯỜI LÀM thao tác (người gửi), không phải người đang giữ văn bản.
   Văn bản còn trong hộp của anh, chưa xử lý thì thêm dòng cuối "đang ở anh"; anh đã chuyển đi thì không ghi "đang ở đây". */
function theTomLuoc(v,hs,k,cv){const L=hs.luong||{},ds=L.ds,laToi=laToiLuong(v);
  const iToi=ds?ds.map(laToi).lastIndexOf(true):-1;
  const nguoiChuyen=ds&&ds.slice(iToi+1).find(x=>/chuyển|trình|giao/i.test(x.thaoTac)&&!laToi(x));
  const dangToi=ds&&ds.length&&chuaXL(v)&&!laToi(ds[0]);
  const luongHTML=ds&&ds.length?'<ol class="tlLuong">'+ds.slice().reverse().map((x,i,a)=>{const cuoi=!dangToi&&i===a.length-1;const ng=laToi(x)?'<b class="tlToi">'+es(x.nguoi)+'</b>':'<b>'+es(x.nguoi)+'</b>';
      return '<li class="'+(/kết thúc/i.test(x.thaoTac)?"xong ":"")+(cuoi?"cuoi":"cu")+'"><span>'+es(gioNgan(x.luc))+'</span>'+ng+'<em>'+es(x.thaoTac)+(cuoi?' <i class="tlDay">mới nhất</i>':'')+'</em></li>';}).join("")+
      (dangToi?'<li class="cuoi"><span>bây giờ</span><b class="tlToi">Anh</b><em>văn bản đang chờ anh xử lý <i class="tlDay">đang ở đây</i></em></li>':'')+'</ol>':
    '<p class="phu">'+(L.dang?"Đang lấy luồng xử lý trên QLVB…":es(L.loi||"Chưa lấy luồng."))+' <button class="btn sm" onclick="layLuong(\''+v.id+'\',1)">Lấy lại</button></p>';
  const G=gopYTroLy(v,k,hs,cv,ds);
  const ty=String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,"").replace(/^V\/v\s*/i,"");
  const ba='<div class="tlBa"><div><small>Ai gửi</small><b>'+es(v.donVi||(k&&tenCQ(k.coQuan))||"—")+'</b>'+(k&&k.nguoiKy?'<span class="tlPhu">'+es(cvKyGon(k)+k.nguoiKy)+' ký</span>':"")+'</div>'+
    '<div><small>Về nội dung gì</small><b>'+es(ty||"—")+'</b>'+(v.loai?'<span class="tlPhu">'+es(v.loai)+(v.soKH?" số "+v.soKH:"")+(v.ngayVB?" ngày "+v.ngayVB:"")+'</span>':"")+'</div>'+
    '<div><small>Hạn là bao giờ</small><b>'+nhanHan(hanCua(v))+'</b>'+(k&&k.guiVe?'<span class="tlPhu">gửi về '+es(k.guiVe)+'</span>':"")+'</div></div>';
  return '<div class="the cvTL" id="cvTL">'+ba+'<div class="tlLuoi">'+
    '<div><div class="tt">Văn bản đến tay anh thế nào</div><div class="kv cvKV">'+
      '<div><small>Đơn vị ban hành</small>'+es(v.donVi||"—")+(k&&k.nguoiKy?'<span class="tlPhu">'+es(cvKyGon(k)+k.nguoiKy)+' ký</span>':"")+'</div>'+
      '<div><small>Chuyển đến anh</small>'+(nguoiChuyen?es(nguoiChuyen.nguoi)+'<span class="tlPhu">'+es(nguoiChuyen.thaoTac.toLowerCase())+' · '+es(nguoiChuyen.luc)+'</span>':"—")+'</div>'+
      '<div><small>Xử lý chính trên QLVB</small>'+(laXLC(v)?'<span class="tlAnhXLC">● Anh xử lý chính</span>'+(v.xlc?'<span class="tlPhu">'+es(v.xlc)+'</span>':''):es(v.xlc||"—"))+'<span class="tlPhu">Vai của anh: '+es(TEN_VAI[v.vai]||v.vai||"—")+'</span>'+'</div>'+
      (v.thamMuu?'<div class="rong"><small>Nội dung tham mưu</small>'+es(v.thamMuu)+'</div>':"")+'</div>'+
      '<div class="tt" style="margin-top:10px">Luồng xử lý trên QLVB <small>'+(ds?ds.length+" bước":"")+'</small></div>'+luongHTML+'</div>'+
    '<div><div class="tt">Tóm tắt</div><p class="tlTom">'+(hs.aiTom?'<span class="aiNhan">✦ AI</span> '+es(hs.aiTom)+'<br><small class="phu">Theo quy tắc: </small>':'')+es(tomTatCV(v,k)).replace(/(hạn[^0-9]{0,25})(\d{2}\/\d{2}\/\d{4})/i,(m,a,d)=>a+'<b class="tlHan '+(quaHan(v)?"qua":sapHan(v)?"sat":"")+'">'+d+'</b>')+'</p>'+
      '<div class="tt" style="margin-top:10px">Góp ý của trợ lý <small>theo quy tắc, không dùng AI bên ngoài</small></div><ul class="tlGY">'+G.map(x=>'<li>'+es(x)+'</li>').join("")+'</ul></div>'+
  '</div></div>';}

function phieuCV(id){const v=dsVB().find(x=>x.id===id);if(!v)return '<div class="the"><div class="khong">Chọn một công văn ở bên trái.</div></div>';
  const hs=NG().hs[id]||{},k=hs.kq,b=buocCV(v),cv=coViec(v,dsCV());
  const dau='<div class="the cvDau"><div class="d1"><span class="phu">Số đến '+es(v.soDen)+'</span><b>'+es(v.soKH)+'</b><span class="vai '+(v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB")+'">'+es(TEN_VAI[v.vai]||v.vai)+'</span>'+(/khẩn|hỏa|hoả/i.test(v.doKhan||"")?'<span class="khan">'+es(v.doKhan.toUpperCase())+'</span>':"")+
    '<span class="r"><button class="btn sm" onclick="moQLVB(\''+id+'\')">Mở trên QLVB ↗</button></span></div><h2>'+es(String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""))+'</h2><div class="phu">'+es(v.donVi)+' · văn bản ngày '+es(v.ngayVB)+' · đến '+es(v.ngayDen)+' · '+es(v.trangThai)+'</div>'+
    '<ol class="cvBuoc">'+["Đọc công văn","Ý chính, dự thảo phúc đáp","Kê khai QLCV, chọn KPI","Nạp tài liệu chứng minh"].map((t,i)=>'<li class="'+(b[i]?"x":"")+'"><i>'+(b[i]?"✓":i+1)+'</i>'+t+'</li>').join("")+'</ol></div>';
  if(v.doMat&&v.doMat!=="Thường")return dau+'<div class="the"><div class="bao do">Văn bản có độ mật. Phần mềm không đọc, không xử lý; anh xử lý trực tiếp trên QLVB theo quy định bảo vệ bí mật nhà nước.</div></div>';
  const tl=theTomLuoc(v,hs,k,cv);
  if(!k)return dau+tl+'<div class="the"><div class="tt">1. Đọc công văn</div><p class="phu">'+(hs.dangDoc?"Đang đọc văn bản trên QLVB…":"Phần mềm chưa đọc nội dung văn bản này.")+'</p><div class="hang"><button class="btn pri" onclick="docVB(\''+id+'\')">Đọc văn bản trên QLVB</button><label class="btn">Hoặc chọn tệp PDF, Word<input type="file" accept=".pdf,.docx" hidden onchange="tepCV(\''+id+'\',this)"></label></div></div>';
  if(k.mat)return dau+'<div class="the"><div class="bao do">Văn bản có dấu độ mật trong nội dung. Phần mềm dừng, không xử lý.</div></div>';
  const o=(a,b,rong)=>'<div class="'+(rong?"rong":"")+'"><small>'+a+'</small>'+(b||"—")+'</div>';
  const s1='<div class="the"><div class="tt">1. Công văn nói gì <small>'+k.soTu+' chữ · '+es(TEN_YC[k.loaiYC])+'</small><span class="r"><button class="btn sm" onclick="docVB(\''+id+'\')">Đọc lại</button></span></div>'+
    (k.canhBao.length?'<div class="bao do">'+k.canhBao.map(es).join("<br>")+'</div>':"")+
    '<div class="kv cvKV">'+o("Đơn vị gửi",es(tenCQ(k.coQuan))+(k.coQuanDayDu?'<br><small class="phu">'+es(k.coQuanDayDu)+'</small>':""))+o("Người ký",es(cvKyGon(k)+k.nguoiKy))+
      o("Hạn phúc đáp",nhanHan(k.han)+(k.hanQLVB&&k.hanQLVB!==k.hanVB?'<br><small class="phu">QLVB ghi: '+ngayVN(k.hanQLVB)+'</small>':""))+o("Đầu mối bên gửi",k.dauMoi?es(k.dauMoi.ten)+'<br><b>'+es(k.dauMoi.sdt)+'</b>':"")+
      o("Gửi ý kiến về",es(k.guiVe))+o("Vai của phòng trên QLVB",es(TEN_VAI[v.vai]||v.vai))+o("Báo cáo lãnh đạo",es(k.baoCaoLD.join("; ")),1)+o("Tài liệu kèm theo",es(k.kemTheo)+(k.kemTheo?' <small class="phu">(xem ở mục tệp đính kèm trên QLVB)</small>':""),1)+'</div>'+
    '<div class="cvND"><small>Yêu cầu</small>'+(k.yeuCau.length?k.yeuCau.map(x=>'<p>'+es(x)+'</p>').join(""):'<p class="phu">Không thấy câu đề nghị, yêu cầu.</p>')+
    (k.canCu.length?'<small>Căn cứ, văn bản liên quan</small><ul>'+k.canCu.map(c=>'<li>'+(c.so?es(c.loai+" số "+c.so+(c.ngay?" ngày "+ngayVN(c.ngay):"")+(c.cua?" của "+c.cua:""))+(c.veViec?' về việc '+es(c.veViec):"")+(c.cuaCuc2?' <span class="nhanX t">văn bản của Cục 2</span>':""):es(c.cau))+'</li>').join("")+'</ul>':"")+
    '<details><summary>Toàn văn</summary><pre>'+es(hs.noiDung||"")+'</pre></details></div></div>';
  const y=hs.y||[],d=vbDT(id),oD=(f,nhan,dong,goi)=>'<label>'+nhan+'</label>'+(dong?'<textarea class="inp" data-dt="'+f+'" rows="'+dong+'" placeholder="'+(goi||"")+'">'+es(d[f]||"")+'</textarea>':'<input class="inp" data-dt="'+f+'" value="'+es(d[f]||"")+'" placeholder="'+(goi||"")+'">');
  const s2='<div class="the"><div class="tt">2. Ý chính phúc đáp <small>'+(k.vongTruoc?"vòng 2: Cục 2 đã góp ý tại "+es(k.vongTruoc.so):"")+(hs.yQuyTac?" · ✦ do AI viết":"")+'</small><span class="r">'+(hs.yQuyTac?'<button class="btn sm" onclick="aiBoYChinh(\''+id+'\')">Về bản theo quy tắc</button>':'')+'<button class="btn sm aiNutX" onclick="aiYChinh(\''+id+'\')" title="'+(AI_CO()?es(AI_TEN()):"Bật Trợ lý AI ở Cấu hình")+'">✦ AI tóm tắt, ý chính</button></span></div><ol class="cvY">'+y.map(x=>'<li'+(x.ai?' class="aiY"':'')+'>'+es(x.y)+'</li>').join("")+'</ol>'+
    '<div class="tt" style="margin-top:12px">Dự thảo phúc đáp <small>đúng thể thức NĐ 30/2020; sửa bên trái, bên phải là bản in; chỗ [...] là phần anh điền</small><span class="r">'+'<button class="btn sm aiNutX" onclick="aiDuThao(\''+id+'\')" title="'+(AI_CO()?es(AI_TEN()):"Bật Trợ lý AI ở Cấu hình")+'">✦ AI viết lại</button>'+'<button class="btn sm" onclick="taoLaiDT(\''+id+'\')">Tạo lại</button><button class="btn sm" onclick="chepDT(\''+id+'\')">Chép</button><button class="btn sm pri" onclick="taiDT(\''+id+'\')">Tải bản Word (.docx)</button></span></div>'+
    '<div class="dtLuoi" data-id="'+id+'"><div class="dtSua">'+oD("trichYeu","Trích yếu (sau chữ V/v)",2)+oD("kinhGui","Kính gửi (mỗi dòng một nơi)",2)+
      oD("noiDung","Nội dung (dòng bắt đầu “I.”, “1.”, “a)” tự thành đề mục)",18)+
      '<div class="dtO"><div><label>Ký hiệu</label><input class="inp" data-dt="kyHieu" value="'+es(d.kyHieu)+'"></div><div><label>Thẩm quyền ký</label><select class="inp" data-dt="quyenHan">'+QUYEN_HAN.map(q=>'<option value="'+q[0]+'"'+(q[0]===d.quyenHan?" selected":"")+'>'+es(q[1])+'</option>').join("")+'</select></div>'+
      '<div><label>Chức vụ cấp trưởng</label><input class="inp" data-dt="chucVuTruong" value="'+es(d.chucVuTruong)+'"></div><div><label>Chức vụ người ký</label><input class="inp" data-dt="chucVu" value="'+es(d.chucVu)+'"></div>'+
      '<div><label>Họ tên người ký</label><input class="inp" data-dt="hoTen" value="'+es(d.hoTen)+'" placeholder="[...]"></div><div><label>Lưu</label><input class="inp" data-dt="luu" value="'+es(d.luu)+'"></div></div>'+
      oD("noiNhan","Nơi nhận (mỗi dòng một nơi; máy tự thêm “Như trên” và dòng Lưu)",3)+'</div>'+
    '<div class="dtXem"><div class="khungA4" id="dtA4"><div class="dtTl" id="dtTrang">'+veTrang(d)+'</div></div></div></div></div>';
  const goiY=hs.goiY||[],kp=hs.kpi||{},vc=hs.viec||{},qk=DB.kpiQLCV||{},bangs=(NG().qlcv||{}).bang||[];
  const bangMD=(bangs.find(x=>new RegExp("Phòng CNTT tháng "+(new Date().getMonth()+1)+"/"+new Date().getFullYear()).test(x.ten))||bangs[0]||{});
  const tuyChon=(arr,chon)=>arr.map(x=>'<option'+(x===chon?" selected":"")+'>'+es(x)+'</option>').join("");
  const s3='<div class="the"><div class="tt">3. Kê khai trên QLCV <small>'+(hs.qlcvId?'đã tạo việc lúc '+gio(hs.taoLuc).slice(0,5)+" "+ngayVN(khoa(new Date(hs.taoLuc)))+(hs.giaoCho?", giao cho "+es(hs.giaoCho):""):cv?"QLCV đã có việc khớp":"chưa có việc")+'</small></div>'+
    (cv&&!hs.qlcvId?'<div class="bao lam">QLCV đã có việc: <b>'+es(cv.title)+'</b> · '+es(cv.trangThai)+' <button class="btn sm" onclick="ganViec(\''+id+'\',\''+cv.id+'\')">Dùng việc này</button></div>':"")+
    '<div class="cvKPI">'+goiY.map(g=>'<label class="'+(kp.ma===g.ma?"on":"")+'"><input type="radio" name="kpiCV" '+(kp.ma===g.ma?"checked":"")+' onchange="chonKPI(\''+id+'\',\''+g.ma+'\')"><div><b>'+es(g.ma+" "+g.ten)+'</b>'+(g.diem?' <small>'+es(g.diem)+' điểm</small>':"")+'<br><small>'+es(g.lyDo)+'</small></div></label>').join("")+
      '<div class="hang"><input class="inp" id="kpiTim" placeholder="Tìm KPI khác (mã hoặc tên)…" oninput="locKPI(\''+id+'\',this.value)"><select class="inp" id="kpiKhac" onchange="chonKPI(\''+id+'\',this.value)"><option value="">'+(goiY.some(g=>g.ma===kp.ma)||!kp.ma?"— KPI khác —":es(kp.ma+" "+kp.ten))+'</option></select></div></div>'+
    '<div class="form cvForm"><div class="rong"><label>Tên công việc</label><input class="inp" data-v="title" value="'+es(vc.title)+'"></div>'+
      '<div class="rong"><label>Mô tả</label><textarea class="inp" data-v="description" rows="3">'+es(vc.description)+'</textarea></div>'+
      '<div class="rong"><label>Kết quả đầu ra kỳ vọng</label><input class="inp" data-v="expected_output" value="'+es(vc.expected_output)+'"></div>'+
      '<div><label>Bắt đầu</label><input class="inp" type="date" data-v="start" value="'+es(vc.start)+'"></div><div><label>Kết thúc</label><input class="inp" type="date" data-v="end" value="'+es(vc.end)+'"></div>'+
      '<div><label>Ưu tiên</label><select class="inp" data-v="priority">'+[["low","Thấp"],["medium","Trung bình"],["high","Cao"],["urgent","Khẩn cấp"]].map(x=>'<option value="'+x[0]+'"'+(vc.priority===x[0]?" selected":"")+'>'+x[1]+'</option>').join("")+'</select></div>'+
      '<div><label>Phân loại</label><select class="inp" data-v="category">'+tuyChon(["Thường xuyên","Đột xuất","Trọng tâm","— Không phân loại —"],vc.category)+'</select></div>'+
      '<div><label>Mức độ KPI</label><select class="inp" data-v="kpi_level">'+tuyChon(["M1","M2","M3","M4","M5"],vc.kpi_level||"M3")+'</select></div><div><label>Số lượng</label><input class="inp" type="number" min="1" data-v="kpi_quantity" value="'+es(vc.kpi_quantity||1)+'"></div>'+
      '<div><label>Người giao</label>'+((qk.nguoiGiao||[]).length?'<select class="inp" data-v="nguoiGiao">'+tuyChon(qk.nguoiGiao,vc.nguoiGiao||NG().nguoiGiaoHay)+'</select>':'<input class="inp" data-v="nguoiGiao" value="'+es(vc.nguoiGiao||NG().nguoiGiaoHay||"")+'" placeholder="tên Trưởng phòng">')+'</div>'+
      '<div><label>Giao cho (người chủ trì)</label>'+((qk.chuTri||[]).length?'<select class="inp" data-v="chuTri">'+tuyChon(qk.chuTri,vc.chuTri||qk.chuTriChon)+'</select>':'<input class="inp" disabled value="bấm Lấy KPI để có danh sách người">')+'</div>'+
      '<div><label>Bảng trên QLCV</label>'+(bangs.length?'<select class="inp" data-v="bangId">'+bangs.map(x=>'<option value="'+es(x.id)+'"'+((vc.bangId||bangMD.id)===x.id?" selected":"")+'>'+es(x.ten)+'</option>').join("")+'</select>':'<input class="inp" disabled value="bấm ↻ Công việc QLCV để lấy">')+'</div></div>'+
    '<div class="hang" style="margin-top:12px"><label class="chon"><input type="checkbox" id="tuBam" '+(CFG.tuBamTao?"checked":"")+' onchange="CFG.tuBamTao=this.checked;luu()"> Tự bấm “Tạo” trên QLCV</label>'+
      '<button class="btn pri" onclick="taoViecQLCV(\''+id+'\')">'+(hs.qlcvId?"Tạo lại việc trên QLCV":"Tạo công việc trên QLCV")+'</button>'+(hs.choTim?'<button class="btn" onclick="timViec(\''+id+'\')">Tôi đã bấm Tạo: tìm việc vừa tạo</button>':"")+
      (hs.qlcvId?'<button class="btn" onclick="moQLCV(\''+id+'\')">Mở việc trên QLCV ↗</button>':"")+'<button class="btn sm" onclick="chepKK(\''+id+'\')" title="Dùng nút Cục 2 trên thanh dấu trang nếu chưa cài tiện ích">Chép cho nút Cục 2</button></div></div>';
  const ds=NAP[id]||[];
  const s4='<div class="the"><div class="tt">4. Hoàn thành: nạp tài liệu chứng minh KPI <small>'+(hs.nap?"đã nạp "+hs.nap.tep.length+" tệp lúc "+gio(hs.nap.luc).slice(0,5)+" "+ngayVN(khoa(new Date(hs.nap.luc))):"")+'</small></div>'+
    '<div class="cvKpiChot">KPI của việc: <b>'+es(kp.ma?kp.ma+" "+kp.ten:"chưa chọn")+'</b> · '+es((vc.kpi_level||"M3")+" · SL "+(vc.kpi_quantity||1))+'</div>'+
    '<div class="hang"><button class="btn" onclick="layDangMo(\''+id+'\')">Lấy văn bản phúc đáp đang mở trên QLVB</button><label class="btn">Chọn tệp từ máy<input type="file" multiple hidden onchange="themTep(\''+id+'\',this)"></label>'+
      '<label class="chon"><input type="checkbox" id="kemDen" '+(hs.kemDen!==false?"checked":"")+' onchange="NG().hs[\''+id+'\'].kemDen=this.checked;luu()"> Kèm công văn đến '+es(v.soKH)+'</label></div>'+
    (ds.length?'<ul class="cvTep">'+ds.map((t,i)=>'<li>📄 '+es(t.ten)+' <small>'+es(t.nguon)+' · '+Math.round(t.b64.length*.75/1024)+' KB</small><button class="btn sm" onclick="NAP[\''+id+'\'].splice('+i+',1);veNgoai()">Bỏ</button></li>').join("")+'</ul>':'<p class="phu">Chưa chọn tệp phúc đáp. Khi anh đã trình phúc đáp trên VBĐH, mở văn bản đó trên QLVB rồi bấm nút đầu tiên.</p>')+
    '<div class="hang" style="margin-top:10px"><button class="btn pri" '+(hs.qlcvId?"":"disabled title=\"Tạo hoặc gắn việc QLCV ở bước 3 trước\"")+' onclick="napTL(\''+id+'\')">Nạp lên việc QLCV</button>'+(hs.nap&&hs.qlcvId?'<button class="btn" onclick="moQLCV(\''+id+'\')">Mở việc để gửi duyệt hoàn thành ↗</button>':"")+'</div></div>';
  return dau+tl+theGiaoXL(id,v,hs)+s1+s2+s3+s4;}

/* ---------- thao tác ---------- */
async function chay(nhan,fn){bao(nhan+"…");try{return await fn();}catch(e){bao(e.message==="HET_GIO"?"Quá thời gian chờ QLVB/QLCV phản hồi. Anh kiểm tra tab QLVB/QLCV còn đăng nhập.":e.message);console.error(e);return null;}}
/* Lấy văn bản 2 bước cho nhanh:
   1) bộ lọc "Chờ xử lý" (ít, 1 trang) → hiện ngay; văn bản trước đây chờ mà nay không còn trong danh sách chờ → đánh dấu đã xử lý.
   2) "Tất cả" chạy nền, chỉ lật trang tới khi gặp một trang toàn văn bản đã có (lần đầu tối đa 300). */
let DANGLAY=false;
const giay=ms=>(ms/1000).toFixed(1).replace(".",",")+" giây";
function ghiCD(r,buoc){if(!r||!r.tg)return;const n=NG();n.chanDoan=n.chanDoan||{};const t=r.tg.trangMs||[];
  n.chanDoan[buoc]={luc:Date.now(),tong:r.tg.tongMs,loc:r.tg.locMs||0,soTrang:t.length,tbTrang:t.length?Math.round(t.reduce((a,b)=>a+b,0)/t.length):0,cach:r.cach||"lat-trang",soVB:(r.rows||[]).length,dwr:(r.dwr||[]).map(x=>x.s+"."+x.m+"("+x.n+")")};}
function gopVB(rows,thay){const n=NG(),cu=new Map(thay?[]:dsVB().map(x=>[x.id,x]));let moi=0;rows.forEach(x=>{if(!cu.has(x.id))moi++;cu.set(x.id,Object.assign(cu.get(x.id)||{},x));});n.qlvb={at:Date.now(),rows:[...cu.values()]};return moi;}
/* nen=true: tự đồng bộ ngầm (khi mở phần mềm và mỗi 15 phút), không hiện thông báo trừ khi có văn bản mới */
/* thay=true: vừa đăng nhập (có thể là tài khoản khác) nên thay hẳn danh sách cũ, không trộn. Trả về số văn bản lấy được, null nếu không lấy được */
async function layVB(nen,thay){if(DANGLAY){if(!nen)bao("Đang lấy văn bản ở nền, danh sách sẽ tự cập nhật");return;}DANGLAY=true;const t0=Date.now();veTTDB();
  try{const r=nen?await thaoTac("qlvb_ds",{tatCa:false,toiDa:500,coTrang:200},120000).catch(()=>null):await chay("Bước 1: lấy văn bản chờ xử lý",()=>thaoTac("qlvb_ds",{tatCa:false,toiDa:500,coTrang:200},120000));if(!r||!r.rows)return;
    ghiCD(r,"b1");const cho=new Set(r.rows.map(x=>x.id));
    if(NOI.co&&r.loc==="Chờ xử lý")dsVB().forEach(v=>{if(chuaXL(v)&&!cho.has(v.id))v.trangThai="Đã xử lý";});
    const moi1=gopVB(r.rows,thay);luu();veNgoaiNen(nen);
    if(r.cach==="goi-thang"){/* tiện ích 1.4.0 gọi thẳng QLVB: đã lấy đủ danh sách trong một lần, không cần bước 2 */
      if(!nen)bao("Xong: "+r.rows.length+" văn bản đến trong "+giay(Date.now()-t0)+(r.boMat?" (bỏ qua "+r.boMat+" văn bản mật)":""));else if(moi1>0){bao("Có "+moi1+" văn bản đến mới từ QLVB");if(TRANG==="homnay")veHomNay();}return dsVB().length;}
    if(!nen)bao("Có "+r.rows.length+" văn bản chờ xử lý ("+giay(Date.now()-t0)+"). Đang lấy thêm văn bản đã xử lý ở nền…");
    const biet=dsVB().map(x=>x.id);
    const r2=await thaoTac("qlvb_ds",{tatCa:true,toiDa:300,biet,coTrang:100},240000).catch(e=>({loi:e.message}));
    let moi2=0;if(r2&&r2.rows){ghiCD(r2,"b2");moi2=gopVB(r2.rows);luu();if(TRANG==="ngoai")veNgoai();}
    if(!nen)bao("Xong: "+dsVB().length+" văn bản đến, "+giay(Date.now()-t0)+(r2&&r2.conNua?". Còn văn bản cũ hơn chưa lấy (giới hạn 300)":"")+(NOI.co?"":" (mô phỏng)"));
    else if(moi1+moi2>0){bao("Có "+(moi1+moi2)+" văn bản đến mới từ QLVB");if(TRANG==="homnay")veHomNay();}
    return dsVB().length;
  }finally{DANGLAY=false;veTTDB();}}
function veTTDB(){const e=document.getElementById("ttDB");if(e)e.textContent=DANGLAY?"⟳ đang đồng bộ QLVB…":"";}
/* tự đồng bộ: sau khi nối được tiện ích, và mỗi 15 phút */
/* tự đồng bộ ở nền: không bật cửa sổ đăng nhập lên (NOI.nen), cần đăng nhập thì trang Hôm nay hiện nút */
/* vẽ lại trang Xử lý công văn sau khi lấy dữ liệu. Đồng bộ ngầm (nen): không vẽ lại khi đang ở trang chi tiết hoặc đang gõ/chọn
   (khỏi mất chữ đang gõ, khỏi nhảy trang); vẽ lại thì giữ nguyên chỗ đang cuộn */
function veNgoaiNen(nen){if(TRANG!=="ngoai")return;if(!nen){veNgoai();return;}
  const a=document.activeElement;if(CV_TAP||(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest("#trang")))return;
  const y=window.scrollY;veNgoai();window.scrollTo(0,y);}
async function tuDongBo(){if(!NOI.co||CFG.tuDongBo===false||(typeof DN_DANG!=="undefined"&&DN_DANG>0))return;/* đang lấy sau đăng nhập thì thôi lượt ngầm */NOI.nen=true;try{await layVB(true);await layCV(true);}finally{NOI.nen=false;}capNhatTen();if(TRANG==="homnay")veHomNay();}
setInterval(tuDongBo,15*60000);
async function layCV(nen){const r=nen?await thaoTac("qlcv_ds",{},90000).catch(()=>null):await chay("Đang lấy công việc từ QLCV",()=>thaoTac("qlcv_ds",{},90000));if(!r||!r.rows)return;
  const n=NG();n.qlcv={at:Date.now(),rows:r.rows,bang:r.bang||[]};const dem={};r.rows.forEach(c=>{if(c.nguoiGiao)dem[c.nguoiGiao]=(dem[c.nguoiGiao]||0)+1;});
  n.nguoiGiaoHay=(Object.entries(dem).sort((a,b)=>b[1]-a[1])[0]||[""])[0];luu();veNgoaiNen(nen);if(!nen)bao("Đã lấy "+r.rows.length+" công việc trên QLCV"+(NOI.co?"":" (mô phỏng)"));return r.rows.length;}
async function layKPI(){const bang=((NG().qlcv||{}).bang||[])[0];const r=await chay("Đang đọc danh mục KPI trên QLCV (khoảng nửa phút)",()=>thaoTac("qlcv_kpi",{bangId:bang&&bang.id},180000));if(!r)return;
  DB.kpiQLCV=Object.assign(r,{at:Date.now()});luu();Object.values(NG().hs).forEach(h=>{if(h.kq)h.goiY=goiYKPI(h.kq);});veNgoai();bao("Đã lấy "+r.ds.length+" mục KPI");}
function moiPhieu(id,text,ten){const v=dsVB().find(x=>x.id===id),hs=NG().hs[id]=NG().hs[id]||{};
  hs.noiDung=text;hs.tepDen=ten||"";hs.kq=phanTichCV(text,v);if(hs.kq.mat){hs.noiDung="";luu();veNgoai();return;}
  hs.y=yChinhPD(hs.kq);hs.goiY=goiYKPI(hs.kq);if(!hs.kpi)hs.kpi=hs.goiY[0]||null;
  const vc=viecTuPhieu(v,hs.kq,hs);if(!vc.nguoiGiao)vc.nguoiGiao=NG().nguoiGiaoHay||"";hs.viec=Object.assign(vc,hs.viec&&hs.viec.sua?hs.viec:{});
  if(!hs.duThaoSua)delete hs.dtVB;luu();}
async function docVB(id,tuDong){const v=dsVB().find(x=>x.id===id);if(v.doMat&&v.doMat!=="Thường"){bao("Văn bản mật: không đọc");return;}
  const hs=NG().hs[id]=NG().hs[id]||{};hs.dangDoc=true;if(tuDong&&CHONCV===id)$("cvPhieu").innerHTML='<button class="btn sm cvDong" onclick="CHONCV=null;veNgoai()">✕ Đóng</button>'+phieuCV(id);ganDT();
  const r=await chay("Đang đọc "+v.soKH+" trên QLVB",()=>thaoTac("qlvb_doc",{id,vt:v.vt,doMat:v.doMat||"Thường"},60000));hs.dangDoc=false;
  if(!r){veNgoai();return;}if(r.loi){bao(r.loi);veNgoai();return;}
  moiPhieu(id,r.text,r.ten);veNgoai();bao("Đã đọc "+v.soKH+(NOI.co?"":" (mô phỏng)"));}
async function tepCV(id,inp){const f=inp.files[0];if(!f)return;const buf=await f.arrayBuffer();let chu="";
  try{chu=(/\.pdf$/i.test(f.name)?await docPdf(buf):await docWord(buf)).dong.map(d=>d.chu).join("\n");}catch(e){bao("Không đọc được tệp: "+e.message);return;}
  if(!chu.trim()){bao("Tệp không có lớp chữ (bản quét)");return;}moiPhieu(id,chu,f.name);veNgoai();}
/* dự thảo dùng mô hình văn bản của phần mềm Soạn thảo (thethuc.js): xem trước A4, xuất .docx đúng NĐ 30 */
function dtSangVB(dt){const n=new Date(),kh=(CFG.toi||{}).kyHieu||"CNTT";
  return {loai:"congvan",chuQuan:"VIỆN KIỂM SÁT NHÂN DÂN\nTỐI CAO",coQuan:"CỤC THỐNG KÊ TỘI PHẠM VÀ\nCHUYỂN ĐỔI SỐ",so:"",kyHieu:"C2-"+kh,diaDanh:"Hà Nội",ngay:"",thang:String(n.getMonth()+1),nam:String(n.getFullYear()),
    trichYeu:dt.vv.replace(/^V\/v\s*/,""),kinhGui:dt.kinhGui.replace(/^Kính gửi:\s*/,""),khan:"",noiDung:dt.than.join("\n"),
    quyenHan:"KT.",chucVuTruong:"CỤC TRƯỞNG",chucVu:"PHÓ CỤC TRƯỞNG",hoTen:"",noiNhan:dt.noiNhan.filter(x=>!/^Lưu/.test(x)&&!/^Như trên/.test(x)).join("\n"),luu:"VT, "+kh,taiLieu:""};}
function vbDT(id){const hs=NG().hs[id];if(!hs.dtVB){const v=dsVB().find(x=>x.id===id);hs.dtVB=dtSangVB(duThaoPD(hs.kq,hs.y||[],v));}return hs.dtVB;}
function canDT(){const k=$("dtA4"),tl=$("dtTrang");if(!k||!tl||!tl.firstChild)return;const a=tl.firstChild;const s=Math.min(1,(k.clientWidth-24)/a.offsetWidth);tl.style.transform="scale("+s+")";tl.style.height=(a.offsetHeight*s)+"px";}
function ganDT(){const g=document.querySelector(".dtLuoi");if(!g)return;const id=g.dataset.id;canDT();
  const doi=e=>{const f=e.target.dataset.dt;if(!f)return;const hs=NG().hs[id];hs.dtVB[f]=e.target.value;hs.duThaoSua=true;
    clearTimeout(ganDT.h);ganDT.h=setTimeout(()=>{$("dtTrang").innerHTML=veTrang(hs.dtVB);canDT();luu();},250);};
  g.oninput=doi;g.onchange=doi;}
window.addEventListener("resize",()=>canDT());
function taoLaiDT(id){const hs=NG().hs[id];delete hs.dtVB;hs.duThaoSua=false;luu();veNgoai();}
function dtHienTai(id){const t=$("dtTrang");return t?t.innerText.replace(/\(chữ ký\)/,"").trim():"";}
function chepDT(id){const hs=NG().hs[id];navigator.clipboard.writeText(dtHienTai(id)).then(()=>{hs.daChep=true;luu();bao("Đã chép dự thảo");veNgoai();},()=>bao("Không chép được, anh tải bản Word"));}
function taiDT(id){const hs=NG().hs[id],v=dsVB().find(x=>x.id===id),d=vbDT(id);
  const a=document.createElement("a");a.href=URL.createObjectURL(WX.tao(d));a.download="Du_thao_phuc_dap_"+(v.soKH||"").replace(/[\/\\]/g,"-")+".docx";a.click();hs.daChep=true;luu();setTimeout(veNgoai,100);}
function locKPI(id,q){const s=boDau(q.trim());const sel=$("kpiKhac");const ds=dsKPI().filter(k=>!s||boDau(k.ma+" "+k.ten).includes(s)).slice(0,60);
  sel.innerHTML='<option value="">— '+ds.length+(ds.length===60?"+":"")+' KPI khớp —</option>'+ds.map(k=>'<option value="'+es(k.ma)+'">'+es(k.ma+" "+k.ten)+'</option>').join("");}
function chonKPI(id,ma){if(!ma)return;const hs=NG().hs[id];const k=dsKPI().find(x=>x.ma===ma)||(hs.goiY||[]).find(x=>x.ma===ma);if(!k)return;
  hs.kpi={ma:k.ma,ten:k.ten,id:k.id||""};hs.viec.kpiMa=k.ma;hs.viec.kpiTen=k.ten;luu();veNgoai();}
function docForm(id){const hs=NG().hs[id];document.querySelectorAll("#cvPhieu [data-v]").forEach(e=>{hs.viec[e.dataset.v]=e.value;});hs.viec.sua=true;hs.viec.kpiMa=(hs.kpi||{}).ma||"";hs.viec.kpiTen=(hs.kpi||{}).ten||"";hs.viec.kpiId=(hs.kpi||{}).id||"";luu();return hs.viec;}
async function taoViecQLCV(id){const hs=NG().hs[id],vc=docForm(id);
  if(!vc.title||!vc.expected_output){bao("Cần tên công việc và kết quả đầu ra");return;}if(!vc.kpiMa){bao("Chọn KPI trước");return;}
  if(!vc.bangId&&NOI.co){bao("Bấm “↻ Công việc QLCV” để lấy danh sách bảng trước");return;}
  /* lõi cũ (cầu nối < 2.2.0) chưa biết chọn người chủ trì: chỉ điền form, để anh chọn tay rồi bấm Tạo */
  const giaoKhac=vc.chuTri&&vc.chuTri!==(DB.kpiQLCV||{}).chuTriChon,loiCu=NOI.co&&soPB(NOI.phienBan)<soPB("2.2.0");
  const tayChon=giaoKhac&&loiCu,gui=Object.assign({},vc,tayChon?{chuTri:""}:{});const thieuThem=tayChon?["Người chủ trì "+vc.chuTri+" (bản phần mềm này chưa tự chọn được, cần cập nhật bản mới)"]:[];
  const tuBam=!!CFG.tuBamTao&&!tayChon;const r=await chay(tuBam?"Đang tạo việc"+(vc.chuTri?", giao cho "+vc.chuTri:"")+" trên QLCV":"Đang điền form tạo việc trên QLCV",()=>thaoTac("qlcv_tao",{bangId:vc.bangId,viec:gui,tuBam},120000));if(!r)return;
  const thieu=(r.thieu||[]).concat(thieuThem);
  if(!r.ok){bao("QLCV báo: "+(r.loi||"không tạo được")+(thieu.length?". Thiếu: "+thieu.join(", "):""));return;}
  hs.giaoCho=vc.chuTri||"";
  if(r.id||r.daBam){if(r.id){hs.qlcvId=r.id;hs.taoLuc=Date.now();hs.choTim=false;}else hs.choTim=true;
    bao("Đã tạo việc trên QLCV"+(vc.chuTri&&!tayChon?", giao cho "+vc.chuTri:"")+(NOI.co?"":" (mô phỏng)")+(r.id?"":". Bấm “Tôi đã bấm Tạo” để gắn việc")+(thieu.length?". Cần chọn tay: "+thieu.join(", "):""),8000);}
  else{hs.choTim=true;bao("Đã điền sẵn form trên QLCV (tab QLCV đang mở). Anh xem lại, bấm Tạo, rồi quay lại bấm “Tôi đã bấm Tạo”."+(thieu.length?" Cần chọn tay: "+thieu.join(", "):""),10000);}
  luu();veNgoai();}
async function timViec(id){const hs=NG().hs[id];const r=await chay("Đang tìm việc vừa tạo trên QLCV",()=>thaoTac("qlcv_tim",{title:hs.viec.title},60000));if(!r)return;
  if(r.id){hs.qlcvId=r.id;hs.taoLuc=Date.now();hs.choTim=false;luu();veNgoai();bao("Đã gắn việc QLCV");}else bao("Chưa thấy việc này trong Công việc của tôi. Anh đã bấm Tạo chưa?");}
function ganViec(id,cvId){const hs=NG().hs[id]||(NG().hs[id]={});hs.qlcvId=cvId;hs.taoLuc=Date.now();luu();veNgoai();bao("Đã gắn với việc có sẵn trên QLCV");}
async function moQLVB(id){await chay("Đang mở trên QLVB",()=>thaoTac("qlvb_hien",{id,vt:(dsVB().find(x=>x.id===id)||{}).vt},60000));}
async function moQLCV(id){const hs=NG().hs[id];await chay("Đang mở việc trên QLCV",()=>thaoTac("qlcv_mo",{taskId:hs.qlcvId},60000));}
async function layDangMo(id){const r=await chay("Đang lấy văn bản đang mở trên QLVB",()=>thaoTac("qlvb_dangmo",{},60000));if(!r)return;if(r.loi){bao(r.loi);return;}
  const v=dsVB().find(x=>x.id===id);if(r.text&&v&&v.soKH&&!r.text.includes(v.soKH.split("/")[0]+"/"))bao("Lưu ý: văn bản đang mở không nhắc tới số "+v.soKH+". Anh kiểm tra đúng văn bản phúc đáp chưa.");
  (NAP[id]=NAP[id]||[]).push({ten:r.ten||((r.dong&&r.dong.soKH)||"phuc-dap").replace(/[\/\\]/g,"-")+".pdf",b64:r.b64,loai:"application/pdf",nguon:"QLVB"+(r.dong&&r.dong.soKH?" · "+r.dong.soKH:"")});
  const hs=NG().hs[id];hs.phucDap=r.dong||{};luu();veNgoai();}
async function themTep(id,inp){for(const f of inp.files){const b=new Uint8Array(await f.arrayBuffer());let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  (NAP[id]=NAP[id]||[]).push({ten:f.name,b64:btoa(s),loai:f.type||"application/octet-stream",nguon:"máy anh"});}veNgoai();}
async function napTL(id){const hs=NG().hs[id],v=dsVB().find(x=>x.id===id);const tep=(NAP[id]||[]).slice();
  if(hs.kemDen!==false){const r=await chay("Đang lấy tệp công văn đến "+v.soKH,()=>thaoTac("qlvb_doc",{id,layTep:true,vt:v.vt,doMat:v.doMat||"Thường"},60000));if(r&&r.b64)tep.push({ten:r.ten||(v.soKH.replace(/[\/\\]/g,"-")+".pdf"),b64:r.b64,loai:"application/pdf",nguon:"QLVB"});}
  if(!tep.length){bao("Chưa có tệp nào để nạp");return;}
  const r=await chay("Đang nạp "+tep.length+" tệp lên QLCV",()=>thaoTac("qlcv_nap",{taskId:hs.qlcvId,tep:tep.map(t=>({ten:t.ten,b64:t.b64,loai:t.loai}))},180000));if(!r)return;
  const ok=(r.tep||[]).filter(x=>x.ok);if(!ok.length){bao("Chưa nạp được: "+((r.tep||[])[0]||{}).loi);return;}
  hs.nap={luc:Date.now(),tep:ok.map(x=>x.ten)};NAP[id]=[];luu();veNgoai();bao("Đã nạp "+ok.length+"/"+tep.length+" tệp lên việc QLCV"+(NOI.co?"":" (mô phỏng)"));}
function chepKK(id){const hs=NG().hs[id],vc=docForm(id);/* dự phòng khi chưa cài tiện ích: nút Cục 2 trên thanh dấu trang điền form */
  chep({c2:"C2KK",loai:"tao",title:vc.title,description:vc.description,expected_output:vc.expected_output,priority:vc.priority,start:vc.start,end:vc.end,tags:"",kpi:vc.kpiMa,kpi_level:vc.kpi_level,kpi_quantity:vc.kpi_quantity,nguoiGiao:vc.nguoiGiao,tep:[]});}

/* ---------- dự phòng: dữ liệu chép bằng nút Cục 2 trên thanh dấu trang ---------- */
async function danNgoai(){let s="";try{s=await navigator.clipboard.readText();}catch(e){}if(!/C2DL/.test(s)){veNhapTay();return;}nhanNgoai(s);}
function veNhapTay(){$("ngan").innerHTML='<div class="d"><h2>Dán dữ liệu</h2><div class="r"><button class="btn sm" onclick="dongNgan()">✕</button></div></div><div class="t"><div class="the"><p style="font-size:13px;color:var(--ink6)">Bấm vào ô dưới, nhấn Ctrl+V rồi bấm Nhận.</p><textarea class="inp" id="danTay" style="min-height:160px;margin-top:10px"></textarea><div style="margin-top:10px"><button class="btn pri" onclick="if(nhanNgoai($(\'danTay\').value))dongNgan()">Nhận</button></div></div></div>';
  $("nen").classList.remove("an");$("ngan").classList.remove("an");setTimeout(()=>$("danTay").focus(),50);}
function nhanNgoai(s){let d;try{d=JSON.parse(s);}catch(e){}
  if(!d||d.c2!=="C2DL"||!Array.isArray(d.rows)){bao("Không phải dữ liệu lấy từ QLVB, QLCV");return false;}
  const n=NG(),cu=(n[d.nguon]||{}).rows||[];const m=new Map(cu.map(r=>[r.id,r]));d.rows.forEach(r=>m.set(r.id,Object.assign(m.get(r.id)||{},r)));
  n[d.nguon]=Object.assign(n[d.nguon]||{},{at:d.at,rows:[...m.values()]});luu();bao("Đã nhận "+d.rows.length+(d.nguon==="qlvb"?" văn bản đến":" công việc"));moTrang("ngoai");return true;}
function huongDanTienIch(){$("ngan").innerHTML='<div class="d"><h2>Cài tiện ích Cục 2 (một lần)</h2><div class="r"><button class="btn sm" onclick="dongNgan()">✕</button></div></div><div class="t"><div class="the"><ol class="tomtat">'+
  '<li>Giải nén thư mục <b>tien-ich-cuc2</b> ra máy.</li><li>Mở Chrome, gõ <b>chrome://extensions</b>, bật <b>Chế độ dành cho nhà phát triển</b> (góc phải).</li><li>Bấm <b>Tải tiện ích đã giải nén</b>, chọn thư mục tien-ich-cuc2.</li>'+
  '<li>Bấm <b>Chi tiết</b> ở tiện ích Cục 2, bật <b>Cho phép truy cập vào URL của tệp</b> (để tiện ích nói chuyện được với phần mềm mở từ tệp).</li><li>Tải lại phần mềm này. Dòng trên cùng chuyển thành “● Đã nối QLVB, QLCV”.</li></ol>'+
  '<div class="bao lam">Tiện ích chỉ chạy trên qlvb.vksndtc.gov.vn và qlcv.vksndtc.gov.vn bằng phiên đăng nhập sẵn có của anh, không dùng mật khẩu, không gửi dữ liệu ra ngoài. Văn bản mật bị bỏ qua. Tạo việc và nạp tài liệu chỉ chạy khi anh bấm nút.</div></div></div>';
  $("nen").classList.remove("an");$("ngan").classList.remove("an");}

/* ---------- Giao xử lý: Trưởng phòng chuyển văn bản đến cho cán bộ trong phòng trên QLVB ----------
   Danh sách người lấy từ QLVB (đúng những người tài khoản này được chuyển). Chỉ chuyển khi bấm nút; mặc định chỉ điền hộp Chuyển xử lý để anh/chị xem lại và tự bấm. */
const VAI_GX=[["","—"],["ct","Chủ trì"],["ph","Phối hợp"],["xem","Để biết"]];
function theGiaoXL(id,v,hs){const nn=NG().nguoiNhan,g=hs.giaoXL||{chon:{}},toi=bdGX((NG().tenDN||{}).qlvb||"");
  const ds=nn?nn.ds.filter(x=>!toi||bdGX(x.ten)!==toi):[];const nhom={};ds.forEach(x=>(nhom[x.donVi||"Khác"]=nhom[x.donVi||"Khác"]||[]).push(x));
  const xong=hs.daGiao?'đã chuyển lúc '+gio(hs.daGiao.luc).slice(0,5)+" "+ngayVN(khoa(new Date(hs.daGiao.luc)))+": chủ trì "+es(hs.daGiao.chuTri)+(hs.daGiao.phoiHop?", phối hợp "+es(hs.daGiao.phoiHop):""):"dành cho Trưởng phòng, Phó Trưởng phòng";
  return '<div class="the"><div class="tt">Giao xử lý trên QLVB <small>'+xong+'</small></div>'+
    (!nn?'<div class="hang"><button class="btn" onclick="layNguoiNhan()">Lấy danh sách cán bộ trong phòng (từ QLVB)</button></div>':
    Object.entries(nhom).map(([dv,L])=>'<div class="phu" style="margin:6px 0 4px"><b>'+es(dv)+'</b> · '+L.length+' người</div>'+
      '<table class="gxBang"><thead><tr><th>Cán bộ</th>'+VAI_GX.slice(1).map(o=>'<th>'+o[1]+'</th>').join("")+'</tr><tr class="gxCaH"><td><b>Cả phòng</b> <small>(một lần bấm)</small></td><td></td>'+VAI_GX.slice(2).map(o=>'<td><input type="checkbox" onchange="gxCaBang(this,\''+id+'\',\''+o[0]+'\')" title="Tất cả: '+o[1]+'"></td>').join("")+'</tr></thead><tbody>'+
      L.map(x=>'<tr><td>'+es(x.ten)+'</td>'+VAI_GX.slice(1).map(o=>'<td><input type="checkbox" data-gx="'+es(x.id)+'" value="'+o[0]+'"'+((g.chon||{})[x.id]===o[0]?" checked":"")+' onchange="gxTick(this,\''+id+'\')" title="'+es(x.ten)+': '+o[1]+'"></td>').join("")+'</tr>').join("")+'</tbody></table>').join("")+
    '<div class="form" style="margin-top:8px"><div class="rong"><label>Ý kiến chỉ đạo (để trống thì máy tự viết theo người đã chọn)</label><textarea class="inp" id="gxYK" rows="2" onchange="docGiaoXL(\''+id+'\')" placeholder="'+es(yKienGoiY(g)||"Giao đồng chí … chủ trì, đồng chí … phối hợp nghiên cứu, tham mưu xử lý.")+'">'+es(g.yKien||"")+'</textarea></div>'+
      '<div><label>Hạn xử lý</label><input class="inp" type="date" id="gxHan" value="'+es(g.han||"")+'" onchange="docGiaoXL(\''+id+'\')"></div></div>'+
    '<div class="hang" style="margin-top:10px"><label class="chon"><input type="checkbox" '+(CFG.tuBamChuyen?"checked":"")+' onchange="CFG.tuBamChuyen=this.checked;luu()"> Tự bấm “Chuyển” trên QLVB</label>'+
      '<button class="btn pri" onclick="giaoXL(\''+id+'\')">Chuyển xử lý trên QLVB</button>'+(hs.choChuyen&&!hs.daGiao?'<button class="btn" onclick="daChuyenXL(\''+id+'\')">Tôi đã bấm Chuyển</button>':"")+
      '<button class="btn sm" onclick="layNguoiNhan()" title="Lấy lại danh sách từ QLVB">↻</button></div>')+'</div>';}
const bdGX=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g," ").trim();
async function layNguoiNhan(){const r=await chay("Đang lấy danh sách cán bộ trên QLVB",()=>thaoTac("qlvb_nguoinhan",{},45000));
  if(r&&!r.loi&&(r.ds||[]).length)NG().nguoiNhan={at:Date.now(),ds:r.ds};else if(r)bao(r.loi||"QLVB không trả về người nhận nào cho tài khoản này");
  if(!NOI.co||soPB(NOI.phienBan)>=soPB("2.2.0")){const t=await chay("Đang lấy thành viên phòng trên QLCV",()=>thaoTac("qlcv_thanhvien",{},90000));
    if(t&&!t.loi&&(t.ds||[]).length)NG().thanhVien=Object.assign({at:Date.now()},t);else if(t&&t.loi)bao(t.loi);}
  luu();veNgoai();const n=typeof gxNguoi==="function"?gxNguoi().length:0;if(n)bao("Đã lấy "+n+" cán bộ"+(NG().thanhVien?" ("+NG().thanhVien.donVi+")":"")+(NOI.co?"":" (mô phỏng)"));}
/* mỗi người một vai: tick vai này thì bỏ tick vai khác cùng hàng */
/* dòng "Cả phòng": tick thì mọi người chưa chủ trì nhận vai trò đó; bỏ tick thì bỏ vai trò đó ở mọi người */
function gxCaBang(e,id,vai){const b=e.closest("table");b.querySelectorAll("tbody tr").forEach(tr=>{const o=[...tr.querySelectorAll("[data-gx]")],ct=o.find(x=>x.value==="ct");
    if(e.checked){if(ct&&ct.checked)return;o.forEach(x=>x.checked=x.value===vai);}else o.forEach(x=>{if(x.value===vai)x.checked=false;});});
  b.querySelectorAll(".gxCaH input").forEach(x=>{if(x!==e&&e.checked)x.checked=false;});docGiaoXL(id);}
function gxTick(e,id){if(e.checked)e.closest("tr").querySelectorAll("[data-gx]").forEach(o=>{if(o!==e)o.checked=false;});docGiaoXL(id);}
function docGiaoXL(id){const hs=NG().hs[id]=NG().hs[id]||{};const g={chon:{},yKien:"",han:""};
  document.querySelectorAll("#cvPhieu [data-gx]:checked").forEach(e=>{g.chon[e.dataset.gx]=e.value;});const yk=document.getElementById("gxYK"),hn=document.getElementById("gxHan");
  g.yKien=yk?yk.value:"";g.han=hn?hn.value:"";hs.giaoXL=g;luu();if(yk)yk.placeholder=yKienGoiY(g)||yk.placeholder;return g;}
function yKienGoiY(g){const ds=(NG().nguoiNhan||{}).ds||[];const ten=k=>"đồng chí "+((ds.find(x=>x.id===k)||{}).ten||k);const k=Object.entries((g&&g.chon)||{});
  const ct=k.filter(x=>x[1]==="ct").map(x=>ten(x[0])),ph=k.filter(x=>x[1]==="ph").map(x=>ten(x[0]));
  return ct.length?"Giao "+ct.join(", ")+" chủ trì"+(ph.length?", "+ph.join(", ")+" phối hợp":"")+" nghiên cứu, tham mưu xử lý"+(g.han?"; hoàn thành trước ngày "+ngayVN(g.han):"")+".":"";}
async function giaoXL(id){const v=dsVB().find(x=>x.id===id);if(!v)return;if(v.doMat&&v.doMat!=="Thường"){bao("Văn bản mật: phần mềm không chuyển");return;}
  const g=docGiaoXL(id),ds=NG().nguoiNhan.ds;const lay=k=>Object.entries(g.chon).filter(x=>x[1]===k).map(x=>({id:x[0],ten:(ds.find(y=>y.id===x[0])||{}).ten||x[0]}));
  const chon={chuTri:lay("ct"),phoiHop:lay("ph"),xem:lay("xem")};if(!chon.chuTri.length){bao("Chọn ít nhất một người chủ trì");return;}
  if(NOI.co&&soPB(NOI.phienBan)<soPB("2.2.0")){bao("Cần cập nhật phần mềm bản 1.2.2 (hoặc tiện ích Cục 2 bản 2.2.0) để chuyển xử lý trên QLVB.",9000);return;}
  const yKien=(g.yKien||"").trim()||yKienGoiY(g),han=g.han?ngayVN(g.han):"",tuBam=!!CFG.tuBamChuyen,hs=NG().hs[id];
  const r=await chay(tuBam?"Đang chuyển xử lý trên QLVB":"Đang điền hộp Chuyển xử lý trên QLVB",()=>thaoTac("qlvb_chuyen",{id,vt:v.vt,chon,yKien,han,tuBam},90000));if(!r)return;
  const thieu=r.thieu||[];if(!r.ok){bao("QLVB báo: "+(r.loi||"chưa chuyển được")+((r.thongBao||[]).length?" · QLVB nhắn: "+r.thongBao.join(" · "):"")+(thieu.length?". Thiếu: "+thieu.join(", "):""),12000);return;}
  hs.giaoTam={chuTri:chon.chuTri.map(x=>x.ten).join(", "),phoiHop:chon.phoiHop.map(x=>x.ten).join(", ")};
  if(r.daBam){hs.daGiao=Object.assign({luc:Date.now()},hs.giaoTam);hs.choChuyen=false;bao("Đã chuyển xử lý cho "+hs.daGiao.chuTri+(NOI.co?"":" (mô phỏng)"),8000);}
  else{hs.choChuyen=true;bao("Đã điền sẵn hộp Chuyển xử lý trên QLVB (cửa sổ QLVB đang mở). Anh/chị xem lại rồi bấm “Chuyển”, sau đó quay lại bấm “Tôi đã bấm Chuyển”."+(thieu.length?" Cần chọn tay: "+thieu.join(", "):""),12000);}
  luu();veNgoai();}
function daChuyenXL(id){const hs=NG().hs[id];hs.daGiao=Object.assign({luc:Date.now()},hs.giaoTam||{});hs.choChuyen=false;luu();veNgoai();}
