/* ===== NỐI VỚI QLVB, QLCV QUA TIỆN ÍCH CHROME "Cục 2" =====
   Phần mềm gửi yêu cầu lên trang ngoài cùng; tiện ích (cau.js) nhận, chạy trên tab QLVB/QLCV đã đăng nhập của anh, trả kết quả.
   Không có tiện ích (ví dụ xem thử trên Xưởng) thì chạy bằng dữ liệu mẫu, ghi rõ "mô phỏng". */
const NOI={co:false,phienBan:"",seq:0,cho:{},tt:{}};
/* Phần mềm cài máy: biết ngay từ đầu (preload đặt window.top.C2APP), nên không bao giờ dùng dữ liệu mẫu. */
const C2APP=(()=>{try{return window.top.C2APP||null;}catch(e){return null;}})();
if(C2APP){NOI.co=true;NOI.ungDung=C2APP.ungDung||"";NOI.phienBan=C2APP.phienBan||"";}
/* trạng thái kết nối QLVB/QLCV theo lần gọi gần nhất: {ok, loi, at} */
function ghiTT(he,ok,loi){const cu=NOI.tt[he];/* lõi 1.2.3: QLVB/QLCV bị đẩy về trang đăng nhập SSO thì báo "không phải QLVB/QLCV": hiểu là hết phiên */if(!ok&&/không phải QLVB\/QLCV/i.test(loi||""))loi="Phiên đã hết: anh đăng nhập lại Bàn làm việc số";NOI.tt[he]={ok,canDN:!ok&&/đăng nhập/i.test(loi||""),loi:ok?"":String(loi||""),at:Date.now()};
  if((!cu||cu.ok!==ok)&&typeof TRANG!=="undefined"&&TRANG==="homnay"&&typeof veHomNay==="function")veHomNay();}
/* một nút đăng nhập: phần mềm máy 1.2.3 mở Bàn làm việc số (cổng chung vào QLVB, QLCV); bản cũ mở QLCV */
function dangNhapQL(loai){if(C2APP&&C2APP.moDangNhap)C2APP.moDangNhap("qlcv");}
/* phần mềm máy báo vừa đăng nhập xong QLVB/QLCV (cửa sổ đăng nhập đã tự ẩn): lấy dữ liệu về luôn */
/* Có thể vừa đổi sang tài khoản khác: lấy lại toàn bộ, thay danh sách cũ, và báo rõ kết quả */
/* tên người đang đăng nhập QLVB/QLCV (phần mềm máy đọc trên trang QLVB/QLCV), hiện ở lời chào Trang chủ */
function tenDN(){const t=NG().tenDN||{};return t.qlcv||t.qlvb||"";}/* tên Bàn làm việc số (báo về như QLCV) trước: QLVB có thể còn phiên cũ */
function ghiTen(loai,ten){if(!ten)return;const n=NG();n.tenDN=n.tenDN||{};if(n.tenDN[loai]!==ten){n.tenDN[loai]=ten;luu();}}
async function capNhatTen(){if(!(C2APP&&C2APP.layTen))return;try{const r=await C2APP.layTen()||{};ghiTen("qlvb",r.qlvb);ghiTen("qlcv",r.qlcv);const T=NG().tenDN||{};if(T.qlvb&&T.qlcv&&boDau(T.qlvb).trim()!==boDau(T.qlcv).trim())bao("⚠ QLVB đang giữ phiên của "+T.qlvb+", khác tài khoản Bàn làm việc số ("+T.qlcv+"). Văn bản vừa lấy là của "+T.qlvb+". Bấm nút đỏ góc phải để đăng nhập lại.",20000);if(typeof veChung==="function")try{veChung();}catch(e){}if(TRANG==="homnay")veHomNay();}catch(e){}}
/* Đổi tài khoản: phần mềm máy xóa phiên đăng nhập; trang xóa danh sách của tài khoản cũ để người sau không thấy */
function xoaDuLieuTK(){const n=NG();n.qlvb={at:0,rows:[]};n.qlcv={at:0,rows:[],bang:[]};n.tenDN={};NOI.tt={};luu();
  if(TRANG==="homnay")veHomNay();else if(TRANG==="ngoai")veNgoai();}
async function doiTK(loai){if(!(C2APP&&C2APP.doiTaiKhoan))return;if(await C2APP.doiTaiKhoan(loai)){xoaDuLieuTK();bao("Đã đăng xuất tài khoản cũ. Anh/chị đăng nhập tài khoản mới ở cửa sổ vừa mở.",8000,"xanh");}}
if(C2APP&&C2APP.khiDangXuat)C2APP.khiDangXuat(()=>{xoaDuLieuTK();bao("Đã đăng xuất QLVB, QLCV khỏi phần mềm.",6000,"xanh");});
/* Từ 30/12/2026 QLVB, QLCV chỉ vào được từ Bàn làm việc số: đăng nhập xong (báo về như QLCV) thì lấy QLCV rồi lấy luôn văn bản QLVB (cầu nối 2.3.0 trở lên tự đi qua Bàn làm việc số) */
/* Đăng nhập xong: làm TUẦN TỰ từng lượt (QLCV rồi QLVB), chờ đồng bộ ngầm đang chạy xong, không để hai việc cùng đi qua cửa sổ Bàn làm việc số.
   Báo trùng (cửa sổ báo đăng nhập 2 lần liền) trong 5 giây thì bỏ. */
let DN_CHUOI=Promise.resolve(),DN_DANG=0,DN_CUOI={};
function daDangNhap(loai,tenNguoi,daSan,quaCV){const k=loai+(quaCV?"q":"");if(!quaCV&&DN_CUOI[k]&&Date.now()-DN_CUOI[k]<5000)return DN_CHUOI;DN_CUOI[k]=Date.now();
  DN_DANG++;DN_CHUOI=DN_CHUOI.then(()=>daDangNhap1(loai,tenNguoi,daSan,quaCV)).catch(e=>console.log("[C2] đăng nhập lỗi: "+(e&&e.message||e))).finally(()=>{DN_DANG--;});return DN_CHUOI;}
async function daDangNhap1(loai,tenNguoi,daSan,quaCV){const ten=loai.toUpperCase();if(!quaCV)ghiTT(loai,true);ghiTen(loai,tenNguoi);
  const nho=bao;let kq=null,loi="";bao(quaCV?"Đang sang QLVB qua Bàn làm việc số, lấy văn bản đến…":"✓ "+(daSan?ten+" đang đăng nhập sẵn":"Đã đăng nhập "+ten)+(tenNguoi?": "+tenNguoi:"")+". Đang lấy dữ liệu về…",600000,"xanh");
  try{for(let i=0;i<240&&(DANGLAY||NOI.nen);i++)await new Promise(r=>setTimeout(r,500));/* chờ lượt đồng bộ ngầm đang chạy xong (cả QLVB và QLCV) */
    bao=(t)=>{if(/^(Bước|Đang|Có \d+ văn bản chờ)/.test(t))return;loi=t;};/* giữ thông báo đang lấy, ghi lại lỗi nếu có */
    kq=loai==="qlvb"?await layVB(false,true):await layCV(false);}catch(e){loi=e.message;}finally{bao=nho;}
  console.log("[C2] sau đăng nhập, "+ten+(kq!=null?": lấy được "+kq:": CHƯA lấy được – "+String(loi||"không rõ").slice(0,160)));/* nhật ký trên máy: chỉ số lượng, lỗi */
  if(typeof TRANG!=="undefined"&&TRANG==="homnay")veHomNay();if(typeof veChung==="function")try{veChung();}catch(e){}
  if(kq!=null){let them="";if(loai==="qlvb"&&typeof hnUuTien==="function"){try{const u=hnUuTien().filter(x=>x.cot==="xlc"||x.cot==="ph");const qua=u.filter(x=>x.muc==="qua").length;them=", "+u.length+" cần xử lý"+(qua?" ("+qua+" quá hạn)":"");}catch(e){}}
    capNhatTen();bao("✓ Đã lấy xong dữ liệu "+ten+(tenDN()?" ("+tenDN()+")":"")+": "+kq+(loai==="qlvb"?" văn bản đến":" công việc")+them+".",9000,"xanh");}
  else bao("✗ Chưa lấy được dữ liệu "+ten+(loi&&!/^Xong/.test(loi)?": "+loi:"")+".",12000,"do");
  /* sang QLVB kể cả khi QLCV chưa lấy được (QLCV lỗi không được chặn văn bản đến); chỉ thôi khi Bàn làm việc số còn đòi đăng nhập */
  if(loai==="qlcv"&&!quaCV&&!(kq==null&&/đăng nhập Bàn làm việc số/i.test(loi))&&typeof soPB==="function"&&soPB(NOI.phienBan||"0")>=soPB("2.3.0")){await new Promise(r=>setTimeout(r,1500));await daDangNhap1("qlvb","",true,true);}}
if(C2APP&&C2APP.khiDaDangNhap)C2APP.khiDaDangNhap(daDangNhap);
window.addEventListener("message",e=>{const r=e.data&&e.data.c2bRes;if(!r||!NOI.cho[r.id])return;const c=NOI.cho[r.id];delete NOI.cho[r.id];clearTimeout(c.hen);r.ok?c.ok(r.data):c.loi(new Error(r.loi||"lỗi không rõ"));});
function goiNoi(op,args,thoiGian){if(NOI.nen)args=Object.assign({__nen:1},args||{});return new Promise((ok,loi)=>{const id="q"+(++NOI.seq)+Date.now();
  NOI.cho[id]={ok,loi,hen:setTimeout(()=>{delete NOI.cho[id];loi(new Error("HET_GIO"));},thoiGian||90000)};
  try{window.top.postMessage({c2b:{id,op,args:args||{}}},"*");}catch(e){loi(e);}});}
async function thuNoi(){try{const r=await goiNoi("ping",{},1500);NOI.co=true;NOI.phienBan=r.phienBan||"";NOI.ungDung=r.ungDung||"";if(!NOI.daDB){NOI.daDB=1;setTimeout(()=>{if(typeof tuDongBo==="function")tuDongBo();},1500);}}catch(e){NOI.co=!!C2APP;}if(TRANG==="ngoai")veNgoai();}

/* gọi một thao tác: có tiện ích thì chạy thật, không thì mô phỏng */
async function thaoTac0(op,args,thoiGian){if(NOI.co){const he=/^qlvb/.test(op)?"qlvb":/^qlcv/.test(op)?"qlcv":"";
    try{let r=await thaoTacCau(op,args,thoiGian);if(!r)r=await goiNoi(op,args,thoiGian);if(he)ghiTT(he,true);return r;}
    catch(e){if(he)ghiTT(he,false,e&&e.message);throw e;}}await new Promise(r=>setTimeout(r,450));return MOPHONG[op](args||{});}
/* Dòng trạng thái góc dưới màn hình: đếm thời gian khi đang lấy, xong thì thành nút "Đã lấy được" */
const TT_OP={qlvb_ds:["Đang lấy danh sách văn bản QLVB","Đã lấy danh sách văn bản"],qlvb_doc:["Đang lấy văn bản","Đã lấy văn bản"],qlvb_luong:["Đang lấy luồng xử lý","Đã lấy luồng xử lý"],
  qlvb_dangmo:["Đang lấy văn bản đang mở","Đã lấy văn bản đang mở"],qlcv_ds:["Đang lấy công việc QLCV","Đã lấy công việc QLCV"],qlcv_thongke:["Đang lấy số liệu QLCV","Đã lấy số liệu QLCV"],qlcv_tonghop:["Đang tổng hợp các phòng (KPI, trọng tâm)","Đã tổng hợp các phòng"],qlcv_kpi:["Đang lấy danh mục KPI","Đã lấy danh mục KPI"]};
const TTB={viec:{},seq:0,hen:null};const TT_UU={qlvb_doc:3,qlvb_ds:2,qlvb_dangmo:2};const ttUu=x=>TT_UU[x.op]||1;
function ttbVe(){let e=document.getElementById("ttBar");if(!e){e=document.createElement("button");e.id="ttBar";e.type="button";e.onclick=ttbBam;document.body.appendChild(e);}
  const ds=Object.values(TTB.viec),dang=ds.filter(x=>!x.xong),moi=ds.sort((a,b)=>ttUu(b)-ttUu(a)||b.bd-a.bd)[0];if(!moi){e.className="";e.innerHTML="";return;}
  const g=ms=>(ms/1000).toFixed(1).replace(".",",")+" giây";
  if(dang.length){const x=dang.sort((a,b)=>ttUu(b)-ttUu(a)||a.bd-b.bd)[0];e.className="hien dang";e.innerHTML='<i class="ttQuay"></i>'+es(x.nhan[0]+(x.ten?" "+x.ten:""))+'… <b>'+g(Date.now()-x.bd)+'</b>'+(dang.length>1?' <small>+'+(dang.length-1)+' việc</small>':"");
    if(!TTB.hen)TTB.hen=setInterval(ttbVe,100);return;}
  clearInterval(TTB.hen);TTB.hen=null;e.className="hien "+(moi.loi?"loi":"xong");
  e.innerHTML=moi.loi?'⚠ '+es(moi.nhan[0].replace(/^Đang l/,"Chưa l")+(moi.ten?" "+moi.ten:""))+' · '+g(moi.ms)+' <small>bấm để ẩn</small>':'✓ '+es(moi.nhan[1]+(moi.ten?" "+moi.ten:""))+' · <b>'+g(moi.ms)+'</b>'+(moi.id&&moi.op==="qlvb_doc"?' <small>bấm để xem</small>':' <small>bấm để ẩn</small>');}
function ttbBam(){const ds=Object.values(TTB.viec);const moi=ds.sort((a,b)=>ttUu(b)-ttUu(a)||b.bd-a.bd)[0];if(!moi||ds.some(x=>!x.xong))return;
  TTB.viec={};ttbVe();if(moi.op==="qlvb_doc"&&moi.id&&!moi.loi&&typeof chonCV==="function"){if(typeof TRANG!=="undefined"&&TRANG!=="ngoai"&&typeof moTrang==="function")moTrang("ngoai");chonCV(moi.id);}}
async function thaoTac(op,args,thoiGian){const nhan=TT_OP[op];if(!nhan)return thaoTac0(op,args,thoiGian);
  const k=++TTB.seq,id=args&&args.id,v=id&&typeof dsVB==="function"?(dsVB().find(x=>x.id===id)||{}):{};
  Object.keys(TTB.viec).forEach(q=>{if(TTB.viec[q].xong)delete TTB.viec[q];});
  const x=TTB.viec[k]={op,id,nhan,ten:v.soKH||"",bd:Date.now()};ttbVe();
  try{const r=await thaoTac0(op,args,thoiGian);x.loi=!!(r&&r.loi);return r;}catch(e){x.loi=true;throw e;}
  finally{x.xong=true;x.ms=Date.now()-x.bd;ttbVe();}}

/* ----- dữ liệu mô phỏng (giống cấu trúc QLVB, QLCV thật; nội dung 1032/VP đã che số điện thoại) ----- */
const MAU_1032=["VIỆN KIỂM SÁT NHÂN DÂN","TỐI CAO","VĂN PHÒNG","CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM","Độc lập - Tự do - Hạnh phúc","Số: /VP","V/v tiếp thu và hoàn thiện báo cáo kết","quả khảo sát phục vụ lập báo cáo kinh","tế kỹ thuật dự án Nâng cấp nền tảng","đánh giá chỉ số chuyển đổi số ngành","Kiểm sát nhân dân","Hà Nội, ngày tháng năm 2026","Kính gửi: Cục Thống kê tội phạm và Chuyển đổi số",
 "Căn cứ Công văn số 2133/C2-CNTT ngày 05/11/2026 của Cục Thống kê","tội phạm và Chuyển đổi số về việc góp ý đối với Báo cáo kết quả khảo sát dự án","Nâng cấp nền tảng đánh giá chỉ số chuyển đổi số ngành Kiểm sát nhân dân.","Căn cứ Công văn số 664/CV-MK ngày 13/11/2026 của Công ty TNHH","Thương mại dịch vụ và Tư vấn MK (đơn vị tư vấn) về việc tiếp thu và hoàn thiện","báo cáo kết quả khảo sát phục vụ lập báo cáo kinh tế kỹ thuật dự án Nâng cấp nền","tảng đánh giá chỉ số chuyển đổi số ngành Kiểm sát nhân dân.",
 "Trên cơ sở ý kiến của Cục Thống kê tội phạm và Chuyển đổi số tại Công","văn số 2133/C2-CNTT, đơn vị tư vấn đã tiếp thu và hoàn thiện báo cáo kết quả khảo sát dự án Nâng cấp nền tảng đánh giá chỉ số chuyển đổi số ngành Kiểm sát nhân dân. Để có cơ sở nghiệm thu báo","cáo kết quả khảo sát, Văn phòng đề nghị Cục 2 có ý kiến bằng văn bản đối với","nội dung do đơn vị tư vấn tiếp thu và hoàn thiện (Báo cáo kết quả khảo sát và tài","liệu liên quan kèm theo Công văn này).","Ý kiến của Quý Cục gửi về Văn phòng (Phòng Quản trị) qua đồng chí","Nguyễn Thị Minh Ngọc (số điện thoại: 0866.xxx.xxx) trước ngày 19/11/2026 để","tổng hợp và hoàn thiện./.",
 "Nơi nhận:","- Như trên;","- Đ/c Nguyễn Đức Thái, PVT VKSTC (để b/c);","- Lưu: VP.","CHÁNH VĂN PHÒNG","Bùi Việt Cường"].join("\n");
const MAU_DS=[
 {id:"vb_22955536",soDen:"12016",soKH:"1032/VP",trichYeu:"CV gửi Cục 2 V/v tiếp thu và hoàn thiện báo cáo kết quả khảo sát phục vụ lập báo cáo kinh tế kỹ thuật dự án Nâng cấp nền tảng đánh giá chỉ số chuyển đổi số ngành Kiểm sát nhân dân",loai:"Công văn",ngayVB:"17/11/2026",ngayDen:"17/11/2026",han:"19/11/2026",donVi:"Văn phòng VKSNDTC",doKhan:"Thường",doMat:"Thường",vai:"PH",trangThai:"Chưa xử lý"},
 {id:"vb_22961663",soDen:"12210",soKH:"26/HD-VKSTC",trichYeu:"Hướng dẫn tổng kết và bình xét thi đua, đề nghị khen thưởng năm 2026",loai:"Hướng dẫn",ngayVB:"19/11/2026",ngayDen:"20/11/2026",han:"",donVi:"Viện Kiểm sát Nhân dân Tối cao",doKhan:"Thường",doMat:"Thường",vai:"PH",trangThai:"Chưa xử lý"},
 {id:"vb_22960214",soDen:"12150",soKH:"745/V13",trichYeu:"CV gửi Cục 2 về việc làm việc với đoàn VKSND Trung Quốc sang thăm và làm việc tại Việt Nam",loai:"Công văn",ngayVB:"19/11/2026",ngayDen:"20/11/2026",han:"04/12/2026",donVi:"Vụ Hợp tác quốc tế và tương trợ tư pháp về hình sự (Vụ 13)",doKhan:"Thường",doMat:"Thường",vai:"PH",trangThai:"Đã xử lý"},
 {id:"vb_22958937",soDen:"12101",soKH:"179/BC-VKSTC",trichYeu:"Báo cáo kết quả triển khai thực hiện Nghị quyết số 57-NQ/TW tháng 11/2026",loai:"Báo cáo",ngayVB:"18/11/2026",ngayDen:"19/11/2026",han:"",donVi:"Viện Kiểm sát Nhân dân Tối cao",doKhan:"Thường",doMat:"Thường",vai:"PH",trangThai:"Đã xử lý"}];
/* văn bản cũ mô phỏng để trang Hôm nay có nhịp 20 tuần (chỉ dùng khi chưa nối tiện ích) */
(function(){const TY=["V/v góp ý dự thảo Thông tư quy định về thống kê hình sự","V/v cung cấp số liệu phục vụ báo cáo chuyên đề","V/v rà soát hạ tầng mạng nội bộ","V/v triển khai chữ ký số cho cán bộ","V/v cập nhật phần mềm quản lý án","V/v tham gia ý kiến kế hoạch chuyển đổi số","V/v đăng ký nhu cầu đào tạo CNTT","V/v báo cáo an toàn thông tin quý"],DV=["Văn phòng VKSNDTC","Vụ 14","Vụ 2","VKSND tỉnh Đồng Nai","Vụ Tổ chức cán bộ","VKSND TP Hà Nội"];
  let r=7;const ng=()=>{r=(r*9301+49297)%233280;return r/233280;};const f=d=>String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear();
  for(let i=1;i<=140;i++){const d=new Date();d.setDate(d.getDate()-i);if(!(d.getDay()%6))continue;const n=Math.floor(ng()*3.2);for(let k=0;k<n;k++){const h=new Date(d);h.setDate(d.getDate()+3+Math.floor(ng()*10));while(!(h.getDay()%6))h.setDate(h.getDate()+1);
    const xong=i>6||ng()<.5;MAU_DS.push({id:"vb_m"+i+"_"+k,soDen:String(11000+i*3+k),soKH:(100+Math.floor(ng()*900))+"/"+["VP","V14","V2","TCCB"][Math.floor(ng()*4)],trichYeu:TY[Math.floor(ng()*TY.length)],loai:"Công văn",ngayVB:f(d),ngayDen:f(d),han:ng()<.6?f(h):"",donVi:DV[Math.floor(ng()*DV.length)],doKhan:"Thường",doMat:"Thường",vai:["XLC","PH","DB"][Math.floor(ng()*3)],trangThai:xong?"Đã xử lý":"Chưa xử lý"});}}})();
const MOPHONG={
  qlcv_thanhvien:()=>({kg:"Phòng CNTT (mẫu)",donVi:"Phòng Công nghệ thông tin",toi:"(mẫu) Trưởng phòng",ds:[{ten:"(mẫu) Trưởng phòng"},{ten:"(mẫu) Cán bộ 1"},{ten:"(mẫu) Cán bộ 2"},{ten:"(mẫu) Cán bộ 3"}]}),
  qlvb_nguoinhan:()=>({ds:[{id:"mau1",ten:"(mẫu) Trưởng phòng",donVi:"Phòng Công nghệ thông tin",vai:"1"},{id:"mau2",ten:"(mẫu) Cán bộ 1",donVi:"Phòng Công nghệ thông tin",vai:"4"},{id:"mau3",ten:"(mẫu) Cán bộ 2",donVi:"Phòng Công nghệ thông tin",vai:"4"}]}),
  qlvb_chuyen:a=>({ok:true,daBam:a.tuBam,dien:(a.chon.chuTri||[]).map(x=>"Chủ trì "+x.ten).concat((a.chon.phoiHop||[]).map(x=>"Phối hợp "+x.ten)),thieu:[]}),
  qlvb_ds:()=>({rows:MAU_DS.map(x=>Object.assign({},x)),boMat:0,trang:"Văn bản đến cá nhân (mô phỏng)"}),
  qlvb_doc:a=>a.id==="vb_22955536"?{text:MAU_1032,ten:"1032_VP.pdf",trang:1,b64:a.layTep?btoa("%PDF-1.4 mo phong"):""}:{loi:"Bản mô phỏng chỉ có nội dung công văn 1032/VP. Khi nối tiện ích, phần mềm đọc được mọi văn bản không mật trên QLVB."},
  qlvb_hien:()=>({ok:true}),
  qlvb_luong:a=>({luong:[{luc:"03/12/2026 14:17",nguoi:"Lê Đức Anh",thaoTac:"Chuyển tiếp văn bản"},{luc:"02/12/2026 14:09",nguoi:"Vũ Tuấn Anh",thaoTac:"Chuyển tiếp văn bản"},{luc:"02/12/2026 12:19",nguoi:"Hoàng Minh Tiến",thaoTac:"Chuyển xử lý"},{luc:"02/12/2026 09:20",nguoi:"Văn thư Cục 2",thaoTac:"Trình LĐ Đơn vị"}]}),
  qlvb_dangmo:()=>({text:"VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO\nCỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ\nSố: 2245/C2-CNTT\nV/v tham gia ý kiến đối với báo cáo kết quả khảo sát...\n...Công văn số 1032/VP ngày 17/11/2026 của Văn phòng VKSND tối cao...",ten:"2245_C2-CNTT.pdf",b64:btoa("%PDF-1.4 mo phong"),dong:{soKH:"2245/C2-CNTT",trichYeu:"V/v tham gia ý kiến đối với báo cáo kết quả khảo sát (mô phỏng)"}}),
  qlcv_ds:()=>({rows:[{id:"6cc2d2a8",title:"V/v tham gia ý kiến dự thảo Hướng dẫn triển khai Khung Kiến trúc số của các cơ quan đảng, phiên bản 1.0",khongGian:"Phòng CNTT",bang:"Phòng CNTT tháng 10/2026",nguoiGiao:"NGUYỄN THỊ ĐỊNH",trangThai:"Hoàn thành",tienDo:"100",han:"31/10/2026"},
    {id:"2654f340",title:"Xây dựng tài liệu + video cho phần mềm Cổng dữ liệu",khongGian:"Phòng CNTT",bang:"Phòng CNTT tháng 11/2026",nguoiGiao:"NGUYỄN THỊ ĐỊNH",trangThai:"Đang thực hiện",tienDo:"60",han:"30/11/2026"}],
    bang:[{id:"a60f5196",ten:"Phòng CNTT tháng 11/2026"},{id:"473fe04d",ten:"Kế hoạch trọng tâm tháng 11/2026"}]}),
  qlcv_kpi:()=>({ds:KPI_SAN.map(k=>Object.assign({id:"mp-"+k.ma},k)),nguoiGiao:["NGUYỄN THỊ ĐỊNH"],chuTri:["Quách Đình Thắng","(mẫu) Cán bộ 1","(mẫu) Cán bộ 2"],chuTriChon:"Quách Đình Thắng",bang:"Phòng CNTT tháng 11/2026"}),
  qlcv_tao:a=>({ok:true,id:"mp-"+Date.now().toString(36),daBam:a.tuBam,dien:["Tên công việc","Mô tả","Kết quả đầu ra","Ưu tiên","Phân loại","Ngày bắt đầu, kết thúc","KPI "+a.viec.kpiMa,"Mức "+a.viec.kpi_level,"Người giao"].concat(a.viec.chuTri?["Người chủ trì "+a.viec.chuTri]:[]),thieu:[]}),
  qlcv_tim:()=>({id:"mp-tim"}),
  qlcv_nap:a=>({ok:true,tep:a.tep.map(t=>({ten:t.ten,ok:true}))}),
  qlcv_mo:()=>({ok:true})};
