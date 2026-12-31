/* ================= TRẠNG THÁI ================= */
const KHOA="c2-tro-ly-vb-v1";
let DB,CFG,TRANG="homnay",HEN=null,NHIP=0,CHON=null;
function moi(){
  const db={cfg:CFG_GOC(),qlvb:[],vbs:[],viec:[],nk:[],seq:5240,soCV:100,tl:{},ls:{den:[],chay:[],cho:[],viec:[],tg:[],khop:[]},dongBoLan:0};
  TRO_LY.forEach(t=>db.tl[t.ma]={chay:false,so:0,dang:"",ls:[]});
  db.qlvb=VB_MAU().map((v,i)=>Object.assign({idQ:"Q"+(i+1),nhanLuc:Date.now()},v));
  return db;}
function nap(){try{const s=JSON.parse(localStorage.getItem(KHOA)||"null");if(s&&s.vbs&&s.cfg)DB=s;}catch(e){}
  if(!DB){DB=moi();CFG=DB.cfg;khoiTaoLichSu();}CFG=DB.cfg;
  const g=CFG_GOC();if(!CFG.toi)CFG.toi=g.toi;if(CFG.daCaiDat===undefined)CFG.daCaiDat=!!(CFG.toi&&CFG.toi.ten);if(CFG.donVi==="Phòng Cơ yếu"){CFG.donVi=g.donVi;CFG.tenGoi=g.tenGoi;}}
function luu(){try{localStorage.setItem(KHOA,JSON.stringify(DB));}catch(e){}}
function khoiPhuc(){if(!confirm("Xóa dữ liệu đã thử, đưa về dữ liệu mẫu?"))return;DB=moi();CFG=DB.cfg;khoiTaoLichSu();luu();ve();bao("Đã khôi phục dữ liệu mẫu");}
/* Vài văn bản đã xử lý từ trước để bảng không trống */
function khoiTaoLichSu(){CFG=DB.cfg;
  for(let k=0;k<3;k++){const q=DB.qlvb.shift();const vb=nhanVB(q,Date.now()-3600e3*(5-k));
    vb.kq=docHieu(vb);vb.pl=phanLoai(vb,CFG);vb.dx=deXuat(vb,CFG,DB.viec.filter(v=>v.trangThai!=="Hoàn thành"));vb.t.choduyet=vb.t.den+38e3+k*7e3;
    vb.duyet={at:vb.t.den+600e3,ghiChu:""};if(["XLC","PH"].includes(vb.pl.vai))taoViec(vb,vb.t.den+620e3);vb.buoc="xong";vb.t.xong=vb.t.den+640e3;}
  DB.nk=[];}
function nhanVB(q,luc){DB.seq++;const vb={id:"#"+DB.seq,so:q.so,coQuan:q.coQuan,tep:q.tep||[],khan:q.khan||"",mat:!!q.mat,noiDung:q.noiDung,buoc:"den",t:{den:luc||Date.now()},log:[]};DB.vbs.push(vb);return vb;}
function ghiNK(ma,text,kq,cls){DB.nk.unshift({at:Date.now(),ma,text,kq:kq||"",cls:cls||""});DB.nk.length=Math.min(DB.nk.length,200);}
const ND=id=>id==="tp"?CFG.truongPhong:(CFG.canBo.find(c=>c.id===id)||{ten:""});
const viecMo=()=>DB.viec.filter(v=>v.trangThai!=="Hoàn thành");

/* ================= VÒNG ĐIỀU PHỐI ================= */
function taoViec(vb,luc){const d=vb.dx;DB.soCV++;const n=new Date(luc||Date.now());
  const ty=(vb.kq.trichYeu||"Xử lý văn bản "+vb.so);
  const cv={id:"CV-"+DB.soCV,bang:CFG.bangQLCV+" "+pad(n.getMonth()+1)+"/"+n.getFullYear(),cot:d.cot,ten:ty.charAt(0).toUpperCase()+ty.slice(1),loiGiao:d.loiGiao,chuTri:d.chuTri,phoiHop:d.phoiHop,
    nguoiGiao:CFG.truongPhong.ten,han:d.han,kpi:d.kpi,diem:d.diem,dinhKem:vb.tep.length,nguon:vb.id+" · "+vb.so,vb:vb.id,vai:vb.pl.vai,trangThai:"Đang làm",at:luc||Date.now()};
  DB.viec.unshift(cv);vb.cv=cv.id;return cv;}
function nhip(dongBoNgay){NHIP++;const da=new Set(),tl=DB.tl;Object.values(tl).forEach(x=>{x.chay=false;});
  const lam=(ma,dang)=>{tl[ma].chay=true;tl[ma].so++;tl[ma].dang=dang;};
  const lay=b=>DB.vbs.find(v=>v.buoc===b&&!da.has(v.id));
  /* Kho: lưu hồ sơ */
  let v=lay("luukho");if(v){da.add(v.id);v.buoc="xong";v.t.xong=Date.now();lam("KH",v.id+" · lưu hồ sơ, cập nhật thống kê");ghiNK("KH","lưu hồ sơ "+v.id+" · "+v.so+(v.cv?" · gắn "+v.cv:" · không tạo việc"),"lưu ✓");}
  /* Giao việc trên QLCV */
  v=lay("giaoviec");if(v){da.add(v.id);const cv=taoViec(v);v.buoc="luukho";v.t.giaoviec=Date.now();lam("GV",v.id+" → "+cv.cot+", "+cv.diem+" điểm");ghiNK("GV","đăng lên QLCV: cột "+cv.cot+" · "+cv.kpi.split(" ·")[0]+" · "+cv.dinhKem+" tệp · "+v.id,cv.diem+" điểm ✓");}
  /* Điều phối: trình Trưởng phòng */
  v=lay("dexuat");if(v){da.add(v.id);v.buoc="choduyet";v.t.choduyet=Date.now();lam("DP","trình duyệt "+v.id);ghiNK("DP","trình Trưởng phòng "+v.id+" · "+TEN_VAI[v.pl.vai],"chờ duyệt","v");}
  /* Đề xuất */
  v=lay("phanloai");if(v){da.add(v.id);v.dx=deXuat(v,CFG,viecMo());v.buoc="dexuat";lam("DX",v.id+(v.dx.chuTri?" · "+ND(v.dx.chuTri).ten+", hạn "+ngayVN(v.dx.han):" · "+TEN_VAI[v.pl.vai]));
    ghiNK("DX","đề xuất "+(v.dx.chuTri?"cán bộ "+ND(v.dx.chuTri).ten+", hạn "+ngayVN(v.dx.han):"không tạo việc")+" · "+v.id,"xong ✓");}
  /* Phân loại */
  v=lay("dochieu");if(v){da.add(v.id);v.pl=phanLoai(v,CFG);v.buoc="phanloai";lam("PL",v.id+" → "+(v.pl.mang?tenMang(v.pl.mang)+" · ":"")+v.pl.vai);
    ghiNK("PL",(v.pl.mang?"mảng "+tenMang(v.pl.mang)+" · ":"")+"vai: "+TEN_VAI[v.pl.vai]+" · "+v.id,v.pl.vai,v.pl.vai==="MAT"?"v":"");}
  /* Đọc hiểu */
  v=lay("den");if(v){da.add(v.id);v.kq=docHieu(v);v.buoc="dochieu";lam("DH",v.id+(v.kq.mat?" · văn bản mật, không đọc":" · đọc "+v.tep.length+" tệp, "+v.kq.soTu+" từ"));
    ghiNK("DH",v.kq.mat?"văn bản có dấu MẬT, không đọc nội dung · "+v.id:"đọc "+v.tep.length+" tệp · "+v.kq.soTu+" từ · tóm tắt ý chính · "+v.id,v.kq.mat?"bỏ qua":"xong ✓",v.kq.mat?"v":"");}
  /* Đồng bộ QLVB */
  if(DB.qlvb.length&&(dongBoNgay||NHIP%3===1)){const q=DB.qlvb.shift();const nv=nhanVB(q);da.add(nv.id);DB.dongBoLan++;lam("DB","tải "+nv.so+" · "+nv.tep.length+" tệp");ghiNK("DB","văn bản mới "+nv.id+" · "+nv.so+" · "+nv.coQuan+" · "+nv.tep.length+" tệp","đã tải");}
  else if(!tl.DB.chay)tl.DB.dang=DB.qlvb.length?"chờ lượt đồng bộ":"theo dõi hộp văn bản đến QLVB";
  const cho=DB.vbs.filter(x=>x.buoc==="choduyet").length;
  if(!tl.DP.chay)tl.DP.dang=DB.vbs.filter(x=>!["xong","choduyet"].includes(x.buoc)).length+" văn bản trong luồng · "+cho+" chờ duyệt";
  tl.DP.chay=tl.DP.chay||DB.vbs.some(x=>!["xong","choduyet"].includes(x.buoc));
  TRO_LY.forEach(t=>{const x=tl[t.ma];x.ls.push(x.chay?1:0);if(x.ls.length>40)x.ls.shift();if(!x.chay&&t.ma!=="DB"&&t.ma!=="DP")x.dang=x.dang&&x.dang.startsWith("chờ")?x.dang:"rảnh";});
  /* lịch sử chỉ số */
  const c=chiSo(),L=DB.ls;[["den",c.den],["chay",c.chay],["cho",c.cho],["viec",c.viec],["tg",c.tg],["khop",c.khopTi]].forEach(([k,x])=>{L[k].push(x);if(L[k].length>30)L[k].shift();});
  luu();veChung();if(TRANG==="dieukhien")veDieuKhien();}
function chiSo(){const h=homNay(),vb=DB.vbs,tg=vb.filter(x=>x.t.choduyet).map(x=>(x.t.choduyet-x.t.den)/1000);
  const tong=vb.length+DB.qlvb.length;
  return {den:vb.filter(x=>khoa(new Date(x.t.den))===h).length,chay:TRO_LY.filter(t=>DB.tl[t.ma].chay).length,cho:vb.filter(x=>x.buoc==="choduyet").length,
    viec:DB.viec.length,tg:tg.length?Math.round(tg.reduce((a,b)=>a+b,0)/tg.length):0,khop:vb.length+"/"+tong,khopTi:tong?vb.length/tong:1};}
function batTat(){clearInterval(HEN);HEN=null;if($("tuChay").checked)HEN=setInterval(()=>nhip(),+$("tocDo").value);}

/* ================= KHUNG ================= */
const TIEU={aitk:["Trợ lý AI Thống kê","Kiểm tra số liệu thống kê tội phạm, phân tích, dự thảo nhận định và hỏi đáp số liệu; AI chạy trên máy chủ nội bộ"],homnay:["Trang chủ","Việc cần làm trước, hạn công văn, việc QLCV, phiếu chờ bạn và báo cáo kỳ này"],dieukhien:["Bảng điều khiển","Văn bản đến chạy qua các trợ lý: đồng bộ, đọc hiểu, phân loại, đề xuất, Trưởng phòng duyệt, giao việc, lưu kho"],
  duyet:["Trưởng phòng duyệt","Trợ lý chỉ làm đến bước đề xuất. Trưởng phòng duyệt thì mới chuyển trên QLVB và giao việc trên QLCV"],
  vanban:["Văn bản đến","Toàn bộ văn bản đã lấy từ QLVB và bước đang xử lý"],qlcv:["Công việc đã giao","Bảng công việc trên QLCV: cột, chủ trì, hạn, điểm KPI, tệp đính kèm"],
  ngoai:["Xử lý công văn","QLVB và QLCV trong một màn: đọc công văn, ý chính phúc đáp, kê khai việc có KPI, nạp tài liệu chứng minh"],
  tracuu:["Tra cứu văn bản","Gõ vài chữ: tìm trong trích yếu, số ký hiệu, cơ quan ban hành trên QLVB và trong nội dung văn bản đã nạp"],
  baocao:["Tổng hợp báo cáo","Theo mẫu báo cáo tuần, tháng của Cục 2: phần mềm lấy số liệu QLCV, QLVB điền sẵn từng mục; sửa trực tiếp, xuất Word đúng mẫu, trình ký"],
  kho:["Kho và thống kê","Hồ sơ đã lưu, thống kê theo mảng, vai trò, cán bộ"],caidat:["Cấu hình, kết nối","Đơn vị, cán bộ, mảng công tác, KPI; kết nối QLVB, QLCV, AI nội bộ"]};
document.querySelectorAll(".mn").forEach(b=>b.onclick=()=>moTrang(b.dataset.t));
function moTrang(t){TRANG=t;if(typeof CV_TAP!=="undefined")CV_TAP=false;document.querySelectorAll(".mn").forEach(b=>b.classList.toggle("on",b.dataset.t===t));ve();window.scrollTo(0,0);}
function ve(){{const d=$("dauNut");if(d){d.innerHTML="";d.classList.remove("tap");}}$("tieuDe").textContent=TIEU[TRANG][0];$("moTa").textContent=TIEU[TRANG][1];
  document.body.classList.toggle("nenToi",TRANG==="dieukhien"||TRANG==="aitk");({aitk:veAITK,homnay:veHomNay,dieukhien:veDieuKhien,duyet:veDuyet,vanban:veVanBan,ngoai:veNgoai,tracuu:veTraCuu,baocao:veBaoCao,qlcv:veQLCV,kho:veKho,caidat:veCaiDat})[TRANG]();veChung();}
function veChung(){const c=DB.vbs.filter(x=>x.buoc==="choduyet").length;$("soDuyet").textContent=c||"";
  $("tenDV").textContent=CFG.donVi.toUpperCase()+" · CỤC 2";
  /* nút Bàn làm việc số (thay nhãn "QLVB đã nối"): QLVB, QLCV vào qua Bàn làm việc số. Phần mềm máy: mở cửa sổ đăng nhập; trình duyệt: mở trang Bàn làm việc số */
  {const e=$("dongHo"),tt=(typeof NOI!=="undefined"&&NOI.tt)||{},hu=["qlvb","qlcv"].some(k=>tt[k]&&!tt[k].ok),T=(typeof NG==="function"&&NG().tenDN)||{},ten=typeof tenDN==="function"?tenDN():"",vao=!hu&&!!ten;
    /* QLVB và QLCV/Bàn làm việc số phải cùng một người: phiên QLVB cũ (người khác) còn lưu thì báo đỏ, bấm để đăng xuất và vào lại */
    const nt=x=>typeof hnTen==="function"?hnTen(x):x,khac=!!(T.qlvb&&T.qlcv&&boDau(T.qlvb).trim()!==boDau(T.qlcv).trim()),coDoi=typeof C2APP!=="undefined"&&C2APP&&C2APP.doiTaiKhoan;
    e.innerHTML=khac?'⚠ Tài khoản không khớp: QLVB '+es(nt(T.qlvb))+' · Bàn làm việc số '+es(nt(T.qlcv)):vao?'<b>●</b> Bàn làm việc số: '+es(nt(ten)):'🔐 Đăng nhập Bàn làm việc số';
    e.classList.toggle("blvs",true);e.classList.toggle("chua",!vao&&!khac);e.classList.toggle("lech",khac);
    e.title=khac?"QLVB đang giữ phiên của "+nt(T.qlvb)+", khác tài khoản Bàn làm việc số. Bấm để đăng xuất phiên cũ và đăng nhập lại.":vao?"Đang dùng tài khoản "+nt(ten)+". Bấm để đổi tài khoản.":"Bấm để đăng nhập Bàn làm việc số (cổng chung vào QLVB, QLCV)";
    e.onclick=()=>{if(coDoi&&(khac||vao)){if(confirm(khac?"QLVB đang là "+nt(T.qlvb)+", Bàn làm việc số là "+nt(T.qlcv)+".\nĐăng xuất cả hai rồi đăng nhập lại bằng tài khoản của anh/chị?":"Đang dùng tài khoản "+nt(ten)+".\nĐăng xuất để đăng nhập tài khoản khác?"))doiTK("qlvb");return;}
      if(typeof C2APP!=="undefined"&&C2APP&&C2APP.moDangNhap)dangNhapQL("qlcv");else window.open("https://banlamviecso.vksndtc.gov.vn/dashboard/","_blank");};}}
$("tuChay").onchange=()=>{batTat();veChung();};$("tocDo").onchange=batTat;
$("dongBo").onclick=()=>{if(!DB.qlvb.length){DB.qlvb=VB_MAU().map((v,i)=>Object.assign({idQ:"R"+Date.now()+i},v));bao("QLVB hết văn bản mới: đã nạp lại bộ văn bản mẫu để chạy thử tiếp");}nhip(true);bao("Đã lấy 1 văn bản mới từ QLVB");};
$("tepVao").onchange=async e=>{const fs=[...e.target.files];e.target.value="";for(const f of fs){try{await nhanTep(f);}catch(er){bao("Không đọc được "+f.name+": "+er.message);}}};
async function nhanTep(f){const buf=await f.arrayBuffer();let chu="";
  if(/\.pdf$/i.test(f.name))chu=(await docPdf(buf)).dong.map(d=>d.chu).join("\n");
  else if(/\.docx$/i.test(f.name))chu=(await docWord(buf)).dong.map(d=>d.chu).join("\n");
  else chu=new TextDecoder().decode(buf);
  if(!chu.trim())throw new Error("tệp không có lớp chữ (bản quét cần nhận dạng chữ)");
  const so=(chu.match(/Số:\s*([0-9]+\/[A-ZĐa-z0-9\-\/]+)/)||[])[1]||f.name.replace(/\.[^.]+$/,"");
  const dong=chu.split("\n").map(x=>x.trim()).filter(Boolean);const cq=(dong.slice(0,3).map(x=>x.replace(/^VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO\s*/,"")).filter(x=>x&&!/^Số:/i.test(x))[0]||"(tệp tải lên)").replace(/\s*Số:.*$/,"");
  DB.qlvb.unshift({idQ:"T"+Date.now(),so,coQuan:cq.charAt(0)+cq.slice(1).toLowerCase(),tep:[f.name],noiDung:chu,mat:/^(TUYỆT MẬT|TỐI MẬT|MẬT)$/m.test(dong.slice(0,8).join("\n"))});
  luu();bao("Đã đưa "+f.name+" vào hộp văn bản đến, trợ lý sẽ xử lý ở lượt sau");if(!$("tuChay").checked)nhip(true);}

/* ================= BẢNG ĐIỀU KHIỂN ================= */
function duong(a,mau){if(!a||a.length<2)a=[0,0];const mx=Math.max(...a,1),mn=Math.min(...a,0),w=160,h=26;
  const p=a.map((x,i)=>(i*w/(a.length-1)).toFixed(1)+","+(h-2-(x-mn)/(mx-mn||1)*(h-4)).toFixed(1)).join(" ");
  return '<svg viewBox="0 0 160 26" preserveAspectRatio="none"><polyline points="'+p+'" fill="none" stroke="'+mau+'" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>';}
function veDieuKhien(){veChiHuy();}
const MAU_MA={DB:"#F2B84B",DH:"#5AC8FA",PL:"#C3A6FF",DX:"#FF9F7A",DP:"#3EE09A",GV:"#7CE0B5",KH:"#9FC2B4",TP:"#F2B84B"};
const mauMa=m=>MAU_MA[m]||"#CFE3DA";const tenMa=m=>m==="TP"?"trưởng phòng":(TRO_LY.find(t=>t.ma===m)||{ten:m}).ten.toLowerCase();
function theVB(v){const vai=v.pl?v.pl.vai:(v.kq&&v.kq.mat?"MAT":"");
  return '<div class="vbThe '+(vai==="MAT"?"mat":"")+'" onclick="xemVB(\''+v.id+'\')"><div class="m"><code>'+v.id+'</code>'+(vai?'<span class="vai '+vai+'">'+({XLC:"XLC",PH:"PH",DB:"ĐB",MAT:"MẬT"})[vai]+'</span>':"")+'</div>'+
    '<div>'+es(v.so)+(v.khan?' <span class="khan">'+es(v.khan.toUpperCase())+'</span>':"")+'</div><div class="t">'+es(v.kq&&v.kq.trichYeu?v.kq.trichYeu:v.coQuan)+'</div>'+(v.buoc==="xong"?'<div class="t" style="color:#1F8A4C">✓ '+(v.cv||"đã lưu")+'</div>':"")+'</div>';}
function theViec(cv){return '<div class="viec"><div class="bang">Bảng: '+es(cv.bang)+'</div><h3>'+es(cv.ten)+'</h3><dl><dt>Cột</dt><dd>'+es(cv.cot)+'</dd><dt>Chủ trì</dt><dd>'+es(ND(cv.chuTri).ten)+(cv.phoiHop?' · phối hợp: '+es(ND(cv.phoiHop).ten):"")+'</dd><dt>Người giao</dt><dd>'+es(cv.nguoiGiao)+'</dd><dt>Hạn</dt><dd>'+ngayVN(cv.han)+'</dd>'+
  '<dt>KPI</dt><dd>'+es(cv.kpi)+' · <b>'+cv.diem+' điểm</b></dd><dt>Đính kèm</dt><dd>'+cv.dinhKem+' tệp từ văn bản đến</dd><dt>Nguồn</dt><dd><a href="#" onclick="xemVB(\''+cv.vb+'\');return false">'+es(cv.nguon)+'</a></dd></dl>'+
  '<div class="dau2"><span class="nhanX t">✓ Trưởng phòng đã duyệt</span><span class="nhanX">✓ Đã đăng lên QLCV</span>'+(cv.trangThai==="Hoàn thành"?'<span class="nhanX">✓ Hoàn thành</span>':"")+'</div></div>';}

/* ================= CHI TIẾT VĂN BẢN ================= */
function xemVB(id){const v=DB.vbs.find(x=>x.id===id);if(!v)return;const k=v.kq||{},p=v.pl,d=v.dx;
  const buocI=v.buoc==="xong"?7:BUOC.findIndex(b=>b[0]===v.buoc);
  $("ngan").innerHTML='<div class="d"><div><span class="ma">'+v.id+'</span> '+(p?'<span class="vai '+p.vai+'">'+TEN_VAI[p.vai]+'</span>':"")+'<h2 style="margin-top:6px">'+es(v.so)+' · '+es(v.coQuan)+'</h2></div><div class="r">'+(v.buoc==="choduyet"?'<button class="btn sm pri" onclick="dongNgan();CHON=\''+v.id+'\';moTrang(\'duyet\')">Duyệt</button>':"")+(p&&["XLC","PH"].includes(p.vai)&&v.dx?'<button class="btn sm" onclick="veKeKhai(\''+v.id+'\')">📋 Kê khai QLCV</button>':"")+'<button class="btn sm" onclick="dongNgan()">✕</button></div></div>'+
    '<div class="t"><div class="the"><div class="buoc">'+BUOC.map((b,i)=>'<div data-n="'+(i+1)+'" class="'+(i<buocI?"x":i===buocI?"d":"")+'"><b>'+b[1]+'</b></div>').join("")+'</div></div>'+
    '<div class="the kv"><div><small>Trích yếu</small>'+es(k.trichYeu||"—")+'</div><div><small>Loại, độ khẩn</small>'+es((k.loai||"—")+(v.khan||k.khan?" · "+(v.khan||k.khan):""))+'</div><div><small>Ngày văn bản</small>'+ngayVN(k.ngay)+'</div><div><small>Hạn trong văn bản</small>'+ngayVN(k.hanVB)+'</div><div class="rong"><small>Tệp</small>'+es(v.tep.join(", "))+'</div></div>'+
    (k.tomTat?'<div class="the"><div class="tt">Tóm tắt (trợ lý Đọc hiểu)</div><ul class="tomtat">'+k.tomTat.map(x=>'<li>'+es(x)+'</li>').join("")+'</ul></div>':"")+
    (p?'<div class="the"><div class="tt">Phân loại <small>độ tin cậy '+Math.round(p.tin*100)+'%</small></div><div class="kv"><div><small>Mảng</small>'+es(p.mang?tenMang(p.mang):"—")+'</div><div><small>Vai của phòng</small>'+TEN_VAI[p.vai]+'</div></div><ul class="lydo">'+p.lyDo.map(x=>'<li>'+es(x)+'</li>').join("")+'</ul></div>':"")+
    (d?'<div class="the"><div class="tt">Đề xuất'+(v.duyet?' <small>đã được Trưởng phòng duyệt</small>':"")+'</div><div class="kv">'+(d.chuTri?'<div><small>Chủ trì</small>'+es(ND(d.chuTri).ten)+'</div><div><small>Phối hợp</small>'+es(d.phoiHop?ND(d.phoiHop).ten:"—")+'</div><div><small>Hạn</small>'+ngayVN(d.han)+'</div><div><small>KPI</small>'+es(d.kpi)+' · '+d.diem+' điểm</div>':"")+'<div class="rong"><small>Lời giao</small>'+es(d.loiGiao)+'</div></div></div>':"")+
    (v.cv?'<div class="the"><div class="tt">Công việc trên QLCV</div>'+theViec(DB.viec.find(x=>x.id===v.cv))+'</div>':"")+
    '<div class="the"><div class="tt">Nội dung văn bản</div><div class="goc">'+(v.mat?"(Văn bản mật: không hiển thị, không đưa vào trợ lý)":es(v.noiDung))+'</div></div></div>';
  $("nen").classList.remove("an");$("ngan").classList.remove("an");}
function dongNgan(){$("nen").classList.add("an");$("ngan").classList.add("an");}

/* ================= TRƯỞNG PHÒNG DUYỆT ================= */
function veDuyet(){const ds=DB.vbs.filter(x=>x.buoc==="choduyet");
  if(!ds.length){$("trang").innerHTML='<div class="the"><div class="khong">Không có văn bản nào chờ duyệt. Trợ lý đang đọc '+DB.vbs.filter(x=>!["xong","choduyet","giaoviec","luukho"].includes(x.buoc)).length+' văn bản, trên QLVB còn '+DB.qlvb.length+' văn bản chưa lấy.</div></div>';return;}
  if(!ds.find(x=>x.id===CHON))CHON=ds[0].id;const v=ds.find(x=>x.id===CHON),k=v.kq,p=v.pl,d=v.dx;
  const chon=(id,ds2,val,rong)=>'<select class="inp" id="'+id+'">'+(rong?'<option value="">— Không —</option>':"")+ds2.map(x=>'<option value="'+x[0]+'"'+(x[0]===val?" selected":"")+'>'+es(x[1])+'</option>').join("")+'</select>';
  const nguoi=CFG.canBo.map(c=>[c.id,c.ten+" – "+c.mang.map(tenMang).join(", ")]);
  const danh=s=>{let h=es(s);(p.mang?(CFG.mang.find(m=>m.id===p.mang).tuKhoa):[]).concat(CFG.tenGoi).forEach(t=>{h=h.replace(new RegExp("("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"<mark>$1</mark>");});return h;};
  $("trang").innerHTML='<div class="loc">'+ds.map(x=>'<button class="btn sm '+(x.id===CHON?"pri":"")+'" onclick="CHON=\''+x.id+'\';veDuyet()">'+x.id+' · '+es(x.so)+(x.pl?' <span class="vai '+x.pl.vai+'">'+({XLC:"XLC",PH:"PH",DB:"ĐB",MAT:"MẬT"})[x.pl.vai]+'</span>':"")+'</button>').join("")+'</div>'+
    '<div class="phieuDuyet"><div style="display:grid;gap:14px;align-content:start"><div class="the"><div class="tt">'+es(v.so)+' · '+es(v.coQuan)+'</div><div class="kv"><div class="rong"><small>Trích yếu</small>'+es(k.trichYeu||"—")+'</div><div><small>Loại</small>'+es(k.loai||"—")+(v.khan?' · <span class="khan">'+es(v.khan)+'</span>':"")+'</div><div><small>Hạn trong văn bản</small>'+ngayVN(k.hanVB)+'</div><div class="rong"><small>Tệp đính kèm</small>'+es(v.tep.join(", "))+'</div></div>'+
      '<div class="tt" style="margin-top:14px">Tóm tắt</div><ul class="tomtat">'+k.tomTat.map(x=>'<li>'+es(x)+'</li>').join("")+'</ul>'+
      '<div class="tt" style="margin-top:14px">Vì sao trợ lý phân loại như vậy <small>độ tin cậy '+Math.round(p.tin*100)+'%<span class="tin"><i style="width:'+Math.round(p.tin*100)+'%"></i></span></small></div><ul class="lydo">'+p.lyDo.map(x=>'<li>'+es(x)+'</li>').join("")+(d.lyDoHan?'<li>'+es(d.lyDoHan)+'</li>':"")+(d.tai?'<li>Khối lượng: '+es(d.tai)+'</li>':"")+'</ul></div>'+
      '<details class="the"><summary style="cursor:pointer;font-weight:700">Xem nội dung văn bản (từ khóa được tô vàng)</summary><div class="goc" style="margin-top:10px">'+(v.mat?"(Văn bản mật: không hiển thị)":danh(v.noiDung))+'</div></details></div>'+
    '<div class="the" style="align-self:start"><div class="tt">Ý kiến Trưởng phòng <small>sửa nếu cần rồi duyệt</small></div>'+
      (p.vai==="MAT"?'<div class="bao do">Văn bản có dấu độ mật. Trợ lý không đọc, không tạo việc trên QLCV. Trưởng phòng xử lý theo quy trình văn bản mật, sau đó bấm “Đã xử lý ngoài hệ thống” để đóng.</div><div style="margin-top:14px"><button class="btn pri" onclick="duyetVB(\'mat\')">Đã xử lý ngoài hệ thống</button></div>':
      '<div class="form"><div><label>Vai của phòng</label>'+chon("d_vai",[["XLC","Xử lý chính"],["PH","Phối hợp"],["DB","Để biết (không tạo việc)"]],p.vai)+'</div><div><label>Mảng công tác</label>'+chon("d_mang",CFG.mang.map(m=>[m.id,m.ten]),p.mang)+'</div>'+
      '<div><label>Cán bộ chủ trì</label>'+chon("d_chu",nguoi,d.chuTri||CFG.canBo[0].id)+'</div><div><label>Phối hợp</label>'+chon("d_ph",nguoi,d.phoiHop,true)+'</div>'+
      '<div><label>Hạn</label><input class="inp" type="date" id="d_han" value="'+(d.han||congLV(homNay(),CFG.hanMacDinh))+'"></div><div><label>Điểm KPI</label><input class="inp" type="number" id="d_diem" value="'+(d.diem||"")+'"></div>'+
      '<div class="rong"><label>Lời giao (đăng lên QLCV và bút phê trên QLVB)</label><textarea class="inp" id="d_loi" style="min-height:120px">'+es(d.loiGiao)+'</textarea></div></div>'+
      '<div class="tom" style="margin-top:10px" id="d_tom"></div>'+
      '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn pri" onclick="duyetVB(\'duyet\')">Duyệt</button><button class="btn" onclick="duyetVB(\'debiet\')">Chỉ để biết, lưu kho</button><button class="btn tim" onclick="duyetVB(\'lai\')">Đề xuất lại theo ý kiến đã sửa</button></div>')+
    '</div></div>';
  const tom=()=>{if(!$("d_vai"))return;const vai=$("d_vai").value;$("d_tom").textContent=vai==="DB"?"Khi duyệt: văn bản được chuyển “để biết” trên QLVB và lưu kho, không tạo công việc.":
    "Khi duyệt: chuyển văn bản trên QLVB cho "+ND($("d_chu").value).ten+", tạo công việc ở cột “"+(CFG.mang.find(m=>m.id===$("d_mang").value)||{}).cot+"” trên QLCV, hạn "+ngayVN($("d_han").value)+", "+($("d_diem").value||0)+" điểm, đính kèm "+v.tep.length+" tệp.";};
  document.querySelectorAll("#trang select,#trang input").forEach(e=>e.addEventListener("change",tom));tom();}
function duyetVB(hd){const v=DB.vbs.find(x=>x.id===CHON);if(!v)return;const tp=CFG.truongPhong.ten;
  if(hd==="mat"){v.duyet={at:Date.now(),ghiChu:"Xử lý ngoài hệ thống"};v.buoc="luukho";ghiNK("TP","đã xử lý văn bản mật ngoài hệ thống · "+v.id,"đóng ✓");}
  else if(hd==="lai"){const vai=$("d_vai").value,mang=$("d_mang").value;v.pl=Object.assign({},v.pl,{vai,mang,lyDo:v.pl.lyDo.concat(["Trưởng phòng sửa: "+TEN_VAI[vai]+", "+tenMang(mang)])});
    v.dx=deXuat(v,CFG,viecMo());ghiNK("TP","yêu cầu đề xuất lại · "+v.id,"đề xuất lại","v");luu();veDuyet();bao("Trợ lý đã đề xuất lại theo vai, mảng anh chọn");return;}
  else if(hd==="debiet"||$("d_vai").value==="DB"){v.pl.vai="DB";v.dx=Object.assign(v.dx,{chuTri:"",loiGiao:"Để biết. Lưu hồ sơ, không tạo công việc."});v.duyet={at:Date.now(),ghiChu:"Để biết"};v.buoc="luukho";ghiNK("TP","đã xem, văn bản để biết, không tạo công việc · "+v.id,"đã duyệt ✓");}
  else{const m=CFG.mang.find(x=>x.id===$("d_mang").value);if(!$("d_loi").value.trim()){bao("Ghi lời giao");return;}
    v.pl.vai=$("d_vai").value;v.pl.mang=m.id;
    v.dx=Object.assign(v.dx,{chuTri:$("d_chu").value,phoiHop:$("d_ph").value,han:$("d_han").value,diem:+$("d_diem").value||0,loiGiao:$("d_loi").value.trim(),kpi:m.kpi,cot:m.cot});
    v.duyet={at:Date.now(),ghiChu:""};v.buoc="giaoviec";ghiNK("TP","duyệt đề xuất, chuyển trên QLVB, cho phép giao việc · "+v.id,"đã duyệt ✓");}
  luu();bao("Đã ghi ý kiến Trưởng phòng cho "+v.id);CHON=null;veDuyet();veChung();}

/* ================= VĂN BẢN ĐẾN ================= */
let LOCVB="";
function veVanBan(){const ten=b=>b==="xong"?"Đã lưu kho":(BUOC.find(x=>x[0]===b)||[0,b])[1];
  const ds=DB.vbs.slice().reverse().filter(v=>!LOCVB||boDau([v.id,v.so,v.coQuan,v.kq&&v.kq.trichYeu].join(" ")).includes(boDau(LOCVB)));
  $("trang").innerHTML='<div class="the"><div class="loc"><input class="inp nho" id="lv" placeholder="🔎 Tìm số, cơ quan, trích yếu…" style="min-width:280px" value="'+es(LOCVB)+'"><span style="margin-left:auto;color:var(--ink6);font-size:13px;align-self:center">Trên QLVB còn '+DB.qlvb.length+' văn bản chưa lấy</span></div>'+
    '<table class="b"><thead><tr><th>Mã</th><th>Số, cơ quan gửi</th><th>Trích yếu</th><th>Mảng</th><th>Vai</th><th>Bước</th><th>Công việc</th></tr></thead><tbody>'+
    ds.map(v=>'<tr style="cursor:pointer" onclick="xemVB(\''+v.id+'\')"><td><b>'+v.id+'</b></td><td>'+es(v.so)+'<br><small>'+es(v.coQuan)+'</small></td><td>'+es(v.kq&&v.kq.trichYeu||"—")+'</td><td>'+es(v.pl&&v.pl.mang?tenMang(v.pl.mang):"—")+'</td><td>'+(v.pl?'<span class="vai '+v.pl.vai+'">'+TEN_VAI[v.pl.vai]+'</span>':"—")+'</td><td>'+ten(v.buoc)+'</td><td>'+(v.cv||"—")+'</td></tr>').join("")+'</tbody></table></div>';
  $("lv").oninput=e=>{LOCVB=e.target.value;const p=e.target.selectionStart;veVanBan();$("lv").focus();$("lv").setSelectionRange(p,p);};}

/* ================= QLCV ================= */
function veQLCV(){const cots=[...new Set(CFG.mang.map(m=>m.cot))];
  $("trang").innerHTML='<div class="loc"><button class="btn" onclick="xuatCSV()">⬇ Xuất Excel (CSV)</button><span style="color:var(--ink6);font-size:13px;align-self:center">Bản thật: trợ lý Giao việc gọi API của phần mềm Quản lý công việc để tạo việc trên đúng bảng, cột.</span></div>'+
    '<div class="the"><table class="b"><thead><tr><th>Mã</th><th>Cột</th><th>Công việc</th><th>Chủ trì · phối hợp</th><th>Hạn</th><th>KPI</th><th>Nguồn</th><th>Trạng thái</th></tr></thead><tbody>'+
    (DB.viec.map(c=>{const qua=c.trangThai!=="Hoàn thành"&&c.han<homNay();return '<tr><td><b>'+c.id+'</b></td><td>'+es(c.cot)+'</td><td><b>'+es(c.ten)+'</b><br><small>'+es(c.loiGiao)+'</small></td><td>'+es(ND(c.chuTri).ten)+(c.phoiHop?'<br><small>'+es(ND(c.phoiHop).ten)+'</small>':"")+'</td><td class="'+(qua?"qua":"")+'">'+ngayVN(c.han)+'</td><td>'+c.diem+' điểm<br><small>'+es(c.kpi.split(" ·")[0])+'</small></td><td><a href="#" onclick="xemVB(\''+c.vb+'\');return false">'+es(c.nguon)+'</a><br><button class="btn sm" style="margin-top:4px" onclick="veKeKhai(\''+c.vb+'\')">📋 Kê khai QLCV</button></td>'+
      '<td>'+(c.trangThai==="Hoàn thành"?'<span class="nhanX">Hoàn thành</span>':'<button class="btn sm" onclick="xongViec(\''+c.id+'\')">Đánh dấu xong</button>')+'</td></tr>';}).join("")||'<tr><td colspan="8" class="khong">Chưa có công việc</td></tr>')+'</tbody></table></div>';}
function xongViec(id){const c=DB.viec.find(x=>x.id===id);c.trangThai="Hoàn thành";c.xong=Date.now();luu();veQLCV();}
function xuatCSV(){const h=["Mã","Bảng","Cột","Công việc","Lời giao","Chủ trì","Phối hợp","Người giao","Hạn","KPI","Điểm","Đính kèm","Nguồn","Trạng thái"];
  const r=DB.viec.map(c=>[c.id,c.bang,c.cot,c.ten,c.loiGiao,ND(c.chuTri).ten,c.phoiHop?ND(c.phoiHop).ten:"",c.nguoiGiao,ngayVN(c.han),c.kpi,c.diem,c.dinhKem,c.nguon,c.trangThai]);
  const s="\ufeff"+[h].concat(r).map(x=>x.map(y=>'"'+String(y).replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/csv"}));a.download="cong-viec-QLCV.csv";a.click();}

/* ================= KHO, THỐNG KÊ ================= */
function veKho(){const xong=DB.vbs.filter(v=>v.buoc==="xong").reverse();
  const dem=(ds,f)=>{const m={};ds.forEach(x=>{const k=f(x);m[k]=(m[k]||0)+1;});return m;};
  const bar=(m,ten)=>{const mx=Math.max(1,...Object.values(m));return Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,n])=>'<tr><td>'+es(ten?ten(k):k)+'</td><td style="width:55%"><div class="thanh"><i style="width:'+n/mx*100+'%"></i></div></td><td><b>'+n+'</b></td></tr>').join("")||'<tr><td class="khong">Chưa có</td></tr>';};
  const daXL=DB.vbs.filter(v=>v.pl);
  $("trang").innerHTML='<div class="luoi2b" style="margin-top:0"><div class="the"><div class="tt">Văn bản theo mảng công tác</div><table class="b">'+bar(dem(daXL.filter(v=>v.pl.mang),v=>v.pl.mang),tenMang)+'</table>'+
    '<div class="tt" style="margin-top:16px">Theo vai của phòng</div><table class="b">'+bar(dem(daXL,v=>v.pl.vai),k=>TEN_VAI[k])+'</table></div>'+
    '<div class="the"><div class="tt">Công việc theo cán bộ</div><table class="b"><thead><tr><th>Cán bộ</th><th>Đang làm</th><th>Xong</th><th>Quá hạn</th><th>Điểm KPI</th></tr></thead><tbody>'+
    CFG.canBo.map(c=>{const v=DB.viec.filter(x=>x.chuTri===c.id);return '<tr><td><b>'+es(c.ten)+'</b><br><small>'+es(c.chucVu)+'</small></td><td>'+v.filter(x=>x.trangThai!=="Hoàn thành").length+'</td><td>'+v.filter(x=>x.trangThai==="Hoàn thành").length+'</td><td>'+v.filter(x=>x.trangThai!=="Hoàn thành"&&x.han<homNay()).length+'</td><td>'+v.reduce((s,x)=>s+x.diem,0)+'</td></tr>';}).join("")+'</tbody></table>'+
    '<div class="bao lam">Bản thật: trợ lý Kho lấy số liệu này để điền sẵn báo cáo tuần, tháng của phòng.</div></div></div>'+
    '<div class="the" style="margin-top:14px"><div class="tt">Hồ sơ đã lưu <small>'+xong.length+' văn bản</small></div><table class="b"><thead><tr><th>Mã</th><th>Số, cơ quan</th><th>Trích yếu</th><th>Vai</th><th>Xử lý</th><th>Lưu lúc</th></tr></thead><tbody>'+
    xong.map(v=>'<tr style="cursor:pointer" onclick="xemVB(\''+v.id+'\')"><td><b>'+v.id+'</b></td><td>'+es(v.so)+'<br><small>'+es(v.coQuan)+'</small></td><td>'+es(v.kq.trichYeu||"—")+'</td><td><span class="vai '+v.pl.vai+'">'+TEN_VAI[v.pl.vai]+'</span></td><td>'+(v.cv?es(v.cv)+" · "+es(ND(v.dx.chuTri).ten):es(v.duyet&&v.duyet.ghiChu||"Lưu"))+'</td><td>'+gio(v.t.xong).slice(0,5)+' · '+ngayVN(khoa(new Date(v.t.xong)))+'</td></tr>').join("")+'</tbody></table></div>';}

/* ================= CẤU HÌNH ================= */
function veCaiDat(){const k=CFG.ketNoi;
  const kn=(ten,id,mo,goi)=>'<div class="ketnoi"><b>'+ten+'</b><div><input class="inp" id="kn_'+id+'" placeholder="'+goi+'" value="'+es(k[id]||"")+'"><div class="goiy">'+mo+'</div></div><span class="den" style="--c:'+(k[id]?"#C98A0F":"#86938D")+'">'+(k[id]?"Đã nhập, chưa thử kết nối":"Chưa kết nối · đang mô phỏng")+'</span></div>';
  const toi=CFG.toi||{};
  $("trang").innerHTML='<div class="the"><div class="tt">Thông tin của bạn <small>điền sẵn vào công văn, báo cáo; chỉ lưu trên máy này</small></div>'+
    '<div class="goiy">'+(toi.ten?es(toi.ten)+(toi.chucVu?" · "+es(toi.chucVu):"")+(toi.donVi?" · "+es(toi.donVi):""):"Chưa khai báo")+'</div>'+
    '<button class="btn" onclick="caiDatDau(1)">'+(toi.ten?"Sửa thông tin":"Khai báo thông tin")+'</button></div>'+
    '<div class="the"><div class="tt">Kết nối <small>chỉ trong mạng nội bộ của Ngành</small></div>'+
    kn("Phần mềm Quản lý văn bản","qlvb","Lấy văn bản đến, tệp đính kèm; chuyển văn bản sau khi Trưởng phòng duyệt. Cần API và tài khoản dịch vụ do đơn vị phát triển QLVB cấp.","https://qlvb.noibo/api")+
    kn("Phần mềm Quản lý công việc","qlcv","Tạo công việc trên bảng, cột, gắn KPI và tệp. Cần API của phần mềm QLCV/KPI.","https://qlcv.noibo/api")+
'<div style="margin-top:12px;display:flex;gap:8px"><button class="btn pri" onclick="luuKN()">Lưu kết nối</button></div>'+
    (function(){const c=(DB.ngoai||{}).chanDoan||{},d=x=>x&&x.cach==="goi-thang"?(x.tong/1000).toFixed(1).replace(".",",")+" giây · "+(x.soVB||0)+" văn bản · gọi thẳng QLVB":x?(x.tong/1000).toFixed(1).replace(".",",")+" giây · "+x.soTrang+" trang × "+(x.tbTrang/1000).toFixed(1).replace(".",",")+" giây"+(x.loc?" · đổi bộ lọc "+(x.loc/1000).toFixed(1).replace(".",",")+" giây":""):"chưa có";
      return '<div class="ketnoi" style="margin-top:14px"><b>Lấy văn bản QLVB</b><div><label class="chon"><input type="checkbox" '+(CFG.tuDongBo===false?"":"checked")+' onchange="CFG.tuDongBo=this.checked;luu()"> Tự đồng bộ ngầm khi mở phần mềm và mỗi 15 phút</label>'+
      '<div class="goiy">Lần gần nhất: bước 1 (chờ xử lý) '+d(c.b1)+'; bước 2 (đã xử lý, chạy nền) '+d(c.b2)+'.'+((c.b1&&c.b1.dwr&&c.b1.dwr.length)?'<br>Lệnh QLVB ghi nhận: <code>'+es(c.b1.dwr.join(", "))+'</code>':'')+'</div></div></div>';})()+
    '<div class="bao vang">Nguyên tắc: không lưu mật khẩu trong phần mềm, người dùng tự đăng nhập; văn bản có dấu độ mật không đưa qua trợ lý; luôn có Trưởng phòng duyệt trước khi chuyển văn bản hay giao việc.</div></div>'+
    '<div class="the" style="margin-top:14px"><div class="tt">Nút “Cục 2” <small>cài một lần trên Chrome: lấy dữ liệu QLVB, QLCV và điền kê khai</small></div><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><a class="btn pri" id="nutQLCV" href="#" onclick="bao(\'Đừng bấm ở đây: kéo nút này lên thanh dấu trang của Chrome\');return false">⤓ Cục 2</a>'+
      '<ol class="tomtat" style="flex:1;min-width:300px"><li>Bật thanh dấu trang: Ctrl+Shift+B.</li><li>Dùng chuột kéo nút xanh bên trái thả lên thanh dấu trang.</li><li>Ở danh sách Văn bản đến (QLVB) hoặc Công việc của tôi (QLCV): bấm nút để lấy dữ liệu về app. Ở hộp Tạo công việc hoặc chi tiết công việc: bấm nút để điền kê khai. Nút không tự bấm Lưu, không dùng mật khẩu.</li></ol></div></div>'+
    '<div class="the" style="margin-top:14px"><div class="tt">Khớp KPI trên QLCV <small>gõ đúng tên nhiệm vụ KPI như trong ô “Chọn nhiệm vụ KPI” của QLCV</small><span class="r"><button class="btn sm pri" onclick="luuKPI()">Lưu</button></span></div><table class="b"><thead><tr><th>Mảng</th><th>Tên nhiệm vụ KPI trên QLCV</th><th>Mức độ</th></tr></thead><tbody>'+
      CFG.mang.map(m=>'<tr><td><b>'+es(m.ten)+'</b></td><td><input class="inp" data-kpi="'+m.id+'" value="'+es(m.kpiQLCV||"")+'" placeholder="VD: Tham mưu, soạn thảo văn bản"></td><td><select class="inp nho" data-mucdo="'+m.id+'">'+["M1","M2","M3","M4","M5"].map(x=>'<option'+((m.mucDo||"M2")===x?" selected":"")+'>'+x+'</option>').join("")+'</select></td></tr>').join("")+'</tbody></table></div>'+
    '<div class="luoi2b"><div class="the"><div class="tt">Mảng công tác, từ khóa, KPI</div><table class="b"><thead><tr><th>Mảng</th><th>Cột QLCV · KPI</th><th>Từ khóa nhận diện</th></tr></thead><tbody>'+
    CFG.mang.map(m=>'<tr><td><b>'+es(m.ten)+'</b><br><small>'+m.id+'</small></td><td>'+es(m.cot)+'<br><small>'+es(m.kpi)+' · '+m.diem+' điểm</small></td><td><small>'+es(m.tuKhoa.join(", "))+'</small></td></tr>').join("")+'</tbody></table></div>'+
    '<div class="the"><div class="tt">Cán bộ trong phòng</div><table class="b"><tbody><tr><td><b>'+es(CFG.truongPhong.ten)+'</b><br><small>'+es(CFG.truongPhong.chucVu)+' · người duyệt</small></td><td></td></tr>'+
    CFG.canBo.map(c=>'<tr><td><b>'+es(c.ten)+'</b><br><small>'+es(c.chucVu)+'</small></td><td><small>'+c.mang.map(tenMang).join(", ")+'</small></td></tr>').join("")+'</tbody></table>'+
    '<div class="bao lam">Tên người, mảng, điểm KPI đang là ví dụ. Anh sửa ở ô cấu hình bên dưới cho đúng phòng mình.</div></div></div>'+
    '<div class="the" style="margin-top:14px"><div class="tt">Sửa cấu hình (JSON)<span class="r"><button class="btn sm pri" onclick="luuCFG()">Lưu cấu hình</button></span></div><textarea class="inp" id="cfgJ" style="min-height:340px;font-family:Consolas,monospace;font-size:12px">'+es(JSON.stringify(Object.assign({},CFG,{ketNoi:undefined}),null,2))+'</textarea></div>';ganNut();;{const t=document.querySelector("#trang>.the");if(t)t.insertAdjacentHTML("afterend",veCaiAI());}}
function ganNut(){const a=$("nutQLCV");if(a){a.setAttribute("href",NUT_QLCV());a.onclick=e=>{e.preventDefault();bao("Đừng bấm ở đây: kéo nút này lên thanh dấu trang của Chrome");};}}
function luuKPI(){document.querySelectorAll("[data-kpi]").forEach(e=>{const m=CFG.mang.find(x=>x.id===e.dataset.kpi);m.kpiQLCV=e.value.trim();});document.querySelectorAll("[data-mucdo]").forEach(e=>{CFG.mang.find(x=>x.id===e.dataset.mucdo).mucDo=e.value;});luu();bao("Đã lưu tên KPI trên QLCV");}
function luuKN(){["qlvb","qlcv"].forEach(k=>{const e=$("kn_"+k);if(e)CFG.ketNoi[k]=e.value.trim();});luu();veCaiDat();veChung();bao("Đã lưu. Bản chạy thử vẫn dùng dữ liệu mô phỏng.");}
function luuCFG(){try{const c=JSON.parse($("cfgJ").value);if(!c.canBo||!c.mang||!c.truongPhong)throw new Error("thiếu canBo, mang hoặc truongPhong");c.ketNoi=CFG.ketNoi;DB.cfg=c;CFG=c;luu();veCaiDat();veChung();bao("Đã lưu cấu hình");}catch(e){bao("Cấu hình không hợp lệ: "+e.message);}}

nap();ve();batTat();thuNoi().finally(kiemLichBC);setInterval(kiemLichBC,600000);setTimeout(kiemNhacHan,4000);setInterval(kiemNhacHan,600000);setInterval(veChung,1000);
