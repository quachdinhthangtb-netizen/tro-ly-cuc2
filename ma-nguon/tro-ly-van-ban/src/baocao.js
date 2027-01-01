/* ===== BÁO CÁO TỰ ĐỘNG TUẦN, THÁNG =====
   Số liệu công việc: trang Báo cáo thống kê của QLCV, theo từng đơn vị thuộc Cục 2, đúng kỳ báo cáo.
   Số liệu văn bản đến: danh sách QLVB đã lấy (phạm vi tài khoản đang dùng).
   Đến hạn (mặc định thứ Sáu 15:00 với báo cáo tuần, ngày 25 với báo cáo tháng) phần mềm tự tạo bản nháp;
   Văn phòng xem, thêm nhận xét, xuất Word rồi trình ký. */
const BC=()=>{DB.baoCao=DB.baoCao||{ds:[],lich:{tuanThu:5,tuanGio:15,thangNgay:25,bat:true}};return DB.baoCao;};
let CHONBC=null;
function tuanISO(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7);}
function kyBC(loai,ngay){const d=ngay?new Date(ngay+"T00:00"):new Date();
  if(loai==="tuan"){const t=new Date(d);t.setDate(d.getDate()-((d.getDay()+6)%7));const c=new Date(t);c.setDate(t.getDate()+6);return {loai,tu:khoa(t),den:khoa(c),ten:"Báo cáo tuần "+tuanISO(t)+"/"+t.getFullYear()};}
  const t=new Date(d.getFullYear(),d.getMonth(),1),c=new Date(d.getFullYear(),d.getMonth()+1,0);return {loai,tu:khoa(t),den:khoa(c),ten:(loai==="thangDV"?"Báo cáo tháng ":"Báo cáo tháng Cục ")+(d.getMonth()+1)+"/"+d.getFullYear()};}
const kyTruoc=k=>{const d=new Date(k.tu+"T00:00");d.setDate(d.getDate()-1);return kyBC(k.loai,khoa(d));};
const kySau=k=>{const d=new Date(k.den+"T00:00");d.setDate(d.getDate()+1);return kyBC(k.loai,khoa(d));};
/* số liệu mẫu khi chưa nối tiện ích: theo số QLCV tháng 11/2026 của các đơn vị Cục 2 (lấy thử ngày 25/11) */
const MAU_TK=[["Văn phòng - Cục 2",65,43,6,0],["Phòng Thống kê và Quản lý án",30,20,2,0],["Phòng Cơ yếu",75,60,9,0],["Phòng Công nghệ thông tin",62,47,6,0],["Trung tâm Công nghệ và Dữ liệu số",58,13,30,5],["Tổ quản lý án",9,1,6,1],["Cục Thống kê tội phạm và Chuyển đổi số (Cục 2)",1,1,0,0]];
/* mô phỏng tổng hợp chi tiết (khi chưa nối tiện ích): công việc mẫu, ghi rõ là mẫu */
MOPHONG.qlcv_tonghop=a=>({tu:a.tu,den:a.den,giaHan:[],dv:MAU_TK.filter(r=>!/\(Cục 2\)$/.test(r[0])&&(!a.mau||new RegExp(a.mau,"i").test(r[0]))).map((r,i)=>({donVi:r[0],kpi:[10550.5,5498,9410.3,6565,14810.5,7310][i]||0,
  ds:[{id:"m"+i+"a",title:"(mẫu) Nhiệm vụ trọng tâm A của "+r[0],nguoi:"(mẫu) Cán bộ 1",bang:"Kế hoạch trọng tâm (mẫu)",ma:"completed",tt:"Hoàn thành",td:100,tam:true,xong:true,han:"20/"+a.tu.slice(5,7)+"/"+a.tu.slice(0,4),kpi:200},
      {id:"m"+i+"b",title:"(mẫu) Nhiệm vụ trọng tâm B của "+r[0],nguoi:"(mẫu) Cán bộ 2",bang:"Kế hoạch trọng tâm (mẫu)",ma:"in_progress",tt:"Đang thực hiện",td:60,tam:true,han:"28/"+a.tu.slice(5,7)+"/"+a.tu.slice(0,4),kpi:0,giaHan:i===2},
      {id:"m"+i+"c",title:"(mẫu) Công việc thường xuyên của "+r[0],nguoi:"(mẫu) Cán bộ 1",ma:"overdue",tt:"Quá hạn",td:0,qua:true,han:"10/"+a.tu.slice(5,7)+"/"+a.tu.slice(0,4),kpi:0}]}))});
MOPHONG.qlcv_thongke=a=>{const k=a.tu.slice(0,7)===a.den.slice(0,7)&&a.den.slice(8)>="28"?1:.27;return {rows:MAU_TK.map(r=>({donVi:r[0],tong:Math.round(r[1]*k),xong:Math.round(r[2]*k),dang:Math.round(r[3]*k),qua:Math.round(r[4]*k)})),tu:a.tu,den:a.den};};

function soLieuVB(k){const vb=((DB.ngoai||{}).qlvb||{}).rows||[];const trong=vb.filter(v=>{const n=isoTuVN(v.ngayDen);return n>=k.tu&&n<=k.den;});
  return {tong:trong.length,xong:trong.filter(v=>/^Đã/.test(v.trangThai||"")).length,qua:trong.filter(v=>{const h=hanLuiNam(isoTuVN(v.han),isoTuVN(v.ngayVB));return h&&h<homNay()&&!/^Đã/.test(v.trangThai||"");}).length,
    theoDV:Object.entries(trong.reduce((a,v)=>{a[v.donVi]=(a[v.donVi]||0)+1;return a;},{})).sort((a,b)=>b[1]-a[1]).slice(0,5),phamVi:vb.length?"văn bản đến trong hộp QLVB của tài khoản đang dùng":"chưa lấy dữ liệu QLVB"};}
function viecTrongKy(k){const cv=((DB.ngoai||{}).qlcv||{}).rows||[];return cv.filter(c=>{const h=isoTuVN(c.han);return h>=k.tu&&h<=k.den;});}
/* việc kỳ tới: báo cáo một phòng lấy việc chưa xong của cả phòng; thiếu thì thêm việc của tài khoản đang dùng */
function kySauBC(bc,th){const s=kySau(bc),L=[],gap={};const them=(t,h,tam,cha)=>{const k=String(t||"").trim().toLowerCase();if(!k||gap[k])return;gap[k]=1;L.push({title:t,han:h,tam:!!tam,cha:cha||""});};
  if(th&&!canTH(bc))th.dv.forEach(x=>x.ds.forEach(c=>{const h=isoTuVN(c.han);if(!c.xong&&h>=s.tu&&h<=s.den)them(c.t,c.han,c.tam,c.cha);}));
  viecKySau(bc).forEach(c=>them(c.title,c.han,/kế hoạch trọng tâm/i.test(c.bang||"")));return L;}
function viecKySau(k){const s=kySau(k),cv=((DB.ngoai||{}).qlcv||{}).rows||[];return cv.filter(c=>{const h=isoTuVN(c.han);return h>=s.tu&&h<=s.den&&!/Hoàn thành/.test(c.trangThai||"");});}

const dvToi=()=>((CFG.toi||{}).donVi)||"Phòng Công nghệ thông tin";
/* kỳ báo cáo anh tự chọn (Từ ngày – Đến ngày); để trống thì theo tuần/tháng hiện tại */
let KYBC={tu:"",den:"",loai:"thangDV",dv:""};
/* gõ ngày bằng bàn phím: không vẽ lại trang khi đang gõ (vẽ lại làm mất ô đang gõ, năm bị kẹt ở 0026); chỉ nhận năm từ 2000 */
function datNgayBC(k,el){const v=el.value||"";KYBC[k]=/^(19|20)\d\d-/.test(v)?v:"";const g=document.getElementById("bcGoiY");if(g)g.textContent=goiYKyBC();}
function goiYKyBC(){const a=KYBC.tu,b=KYBC.den;return a&&b?"Lấy số liệu QLCV, QLVB từ "+ngayVN(a<=b?a:b)+" đến "+ngayVN(a<=b?b:a):"Chưa chọn đủ ngày: lấy "+(KYBC.loai==="tuan"?"tuần":"tháng")+" hiện tại";}
function taoBCForm(){taoBC(KYBC.loai||"thangDV",false,KYBC.loai==="thang"?"Cục 2":(KYBC.dv||BC().dvChon||dvToi()));}
function kyChon(loai){const k=kyBC(loai);if(!(KYBC.tu&&KYBC.den))return k;const tu=KYBC.tu<=KYBC.den?KYBC.tu:KYBC.den,den=KYBC.tu<=KYBC.den?KYBC.den:KYBC.tu;
  const g=kyBC(loai,tu);if(g.tu===tu&&g.den===den)return g;/* đúng một tuần/tháng: giữ tên chuẩn */
  return {loai,tu,den,ten:(loai==="tuan"?"Báo cáo tuần":loai==="thangDV"?"Báo cáo đơn vị":"Báo cáo Cục")+" "+ngayVN(tu).slice(0,5)+"–"+ngayVN(den)};}
function datKyNhanh(c){const h=new Date(),f=x=>khoa(x);let k;
  if(c==="tuanNay")k=kyBC("tuan");else if(c==="tuanTruoc")k=kyTruoc(kyBC("tuan"));else if(c==="thangNay")k=kyBC("thang");else if(c==="thangTruoc")k=kyTruoc(kyBC("thang"));
  else if(c==="quy"){const q=Math.floor(h.getMonth()/3);k={tu:f(new Date(h.getFullYear(),q*3,1)),den:f(new Date(h.getFullYear(),q*3+3,0))};}
  else if(c==="nam"){k={tu:h.getFullYear()+"-01-01",den:h.getFullYear()+"-12-31"};}else k={tu:"",den:""};
  KYBC.tu=k.tu;KYBC.den=k.den;veBaoCao();}
function doiKyBC(id,tu,den){const bc=BC().ds.find(x=>x.id===id);if(!bc||!tu||!den)return;if(tu>den){const t=tu;tu=den;den=t;}
  bc.tu=tu;bc.den=den;const g=kyBC(bc.loai,tu);bc.ten=(g.tu===tu&&g.den===den?g.ten:(bc.loai==="tuan"?"Báo cáo tuần":bc.loai==="thangDV"?"Báo cáo đơn vị":"Báo cáo Cục")+" "+ngayVN(tu).slice(0,5)+"–"+ngayVN(den))+(bc.loai!=="thang"?" · "+tenNganDV(bc.donVi):"");
  luu();layLaiBC(id);}
async function taoBC(loai,tuDong,dvChon){const k=tuDong?kyBC(loai):kyChon(loai);const dv=loai==="thang"?"Cục 2":(dvChon||dvToi());let bc=BC().ds.find(x=>x.loai===loai&&x.tu===k.tu&&x.den===k.den&&(x.donVi||"Cục 2")===dv);
  if(!bc){bc={id:"BC"+Date.now().toString(36),...k,donVi:dv,taoLuc:Date.now(),tuDong:!!tuDong,nhanXet:"",nd:{},trangThai:"nhap",duLieu:null};if(loai!=="thang")bc.ten=bc.ten+" · "+tenNganDV(dv);BC().ds.unshift(bc);}
  CHONBC=bc.id;await layLaiBC(bc.id,tuDong);return bc;}
async function layLaiBC(id,imLang){const bc=BC().ds.find(x=>x.id===id);
  const r=imLang?await thaoTac("qlcv_thongke",{tu:bc.tu,den:bc.den},90000).catch(()=>null):await chay("Đang lấy số liệu "+bc.ten.toLowerCase()+" từ QLCV",()=>thaoTac("qlcv_thongke",{tu:bc.tu,den:bc.den},90000));
  /* Văn phòng, báo cáo Cục: mọi phòng. Báo cáo riêng một phòng: chỉ phòng đó, đủ công việc của tất cả người trong phòng (không chỉ việc của tài khoản đang dùng) */
  let th=null;if(r&&r.rows){const tc=canTH(bc),a={tu:bc.tu,den:bc.den};if(!tc){a.mau=tenQLCV(bc.donVi).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"|\\(Cục 2\\)$";a.gopVao=[tenQLCV(bc.donVi),bc.donVi];}
    const t=imLang?await thaoTac("qlcv_tonghop",a,240000).catch(()=>null):await chay(tc?"Đang tổng hợp công việc, điểm KPI của các phòng":"Đang tổng hợp công việc của mọi người trong "+bc.donVi,()=>thaoTac("qlcv_tonghop",a,240000));
    if(t&&t.dv)th={luc:Date.now(),dv:t.dv.map(x=>({donVi:x.donVi,kpi:x.kpi||0,ds:(x.ds||[]).map(c=>({t:c.title,ma:c.ma,tt:c.tt,td:c.td,tam:!!c.tam,xong:!!c.xong,qua:!!c.qua,gh:!!c.giaHan,han:c.han,kpi:c.kpi||0,ng:c.nguoi||"",bang:c.bang||"",cha:c.cha||""}))}))};}
  if(r&&r.rows){bc.duLieu={th,dv:r.rows,vb:soLieuVB(bc),kySau:kySauBC(bc,th),viec:viecTrongKy(bc).map(c=>({title:c.title,han:c.han,trangThai:c.trangThai})),luc:Date.now(),that:NOI.co};bc.van="";}
  luu();if(TRANG==="baocao")veBaoCao();}
function kiemLichBC(){const l=BC().lich;if(!l.bat)return;const n=new Date();
  const tuan=kyBC("tuan"),thang=kyBC("thang");const daCo=k=>BC().ds.some(x=>x.loai===k.loai&&x.tu===k.tu);
  const denTuan=((n.getDay()+6)%7)+1>l.tuanThu||(((n.getDay()+6)%7)+1===l.tuanThu&&n.getHours()>=l.tuanGio);
  /* Không tự tạo khi vừa mở phần mềm: chỉ ghi "đến kỳ", trang Hôm nay hiện nút để người dùng bấm tạo. */
  const cho=[];if(denTuan&&!daCo(tuan))cho.push({loai:"tuan",ten:tuan.ten});if(n.getDate()>=l.thangNgay&&!daCo(thang))cho.push({loai:"thang",ten:thang.ten});
  const doi=JSON.stringify(cho)!==JSON.stringify(BC_CHO);BC_CHO=cho;if(doi&&TRANG==="homnay"&&typeof veHomNay==="function")veHomNay();}
let BC_CHO=[];
function taoBCDenKy(loai){const x=BC_CHO.find(c=>c.loai===loai);if(!x)return;
  taoBC(loai,true).then(()=>{bao("Đã tạo "+x.ten.toLowerCase()+": Văn phòng xem, thêm nhận xét rồi trình ký");kiemLichBC();});}

/* ----- nội dung báo cáo: theo đúng 3 mẫu của Cục 2 (anh gửi 04/12/2026) -----
   tuan   : Mẫu báo cáo tuần của đơn vị gửi Văn phòng Cục 2 (TRƯỞNG PHÒNG ký)
   thangDV: Mẫu báo cáo tháng, quý của đơn vị gửi Văn phòng Cục 2
   thang  : Báo cáo tháng của Cục 2 gửi Văn phòng VKSND tối cao (KT. CỤC TRƯỞNG ký)
   Mỗi mục: phần mềm điền sẵn từ số liệu QLCV, QLVB; người làm báo cáo sửa trực tiếp, xuất Word đúng mẫu. */
const pt=(a,b)=>b?(Math.round(a/b*1000)/10).toString().replace(".",","):"0";
/* tên đơn vị trong khai báo cá nhân → tên trên trang thống kê QLCV */
const DV_QLCV={"Văn phòng Cục 2":"Văn phòng - Cục 2"};
const tenQLCV=dv=>DV_QLCV[dv]||dv;
/* tên đơn vị in hoa ở góc trái, ngắt dòng cho cân */
const DV_HOA={"Văn phòng Cục 2":["VĂN PHÒNG"],"Phòng Thống kê và Quản lý án":["PHÒNG THỐNG KÊ","VÀ QUẢN LÝ ÁN"],"Phòng Cơ yếu":["PHÒNG CƠ YẾU"],"Phòng Công nghệ thông tin":["PHÒNG CÔNG NGHỆ","THÔNG TIN"],"Trung tâm Công nghệ và Dữ liệu số":["TRUNG TÂM CÔNG NGHỆ","VÀ DỮ LIỆU SỐ"],"Tổ quản lý án":["TỔ QUẢN LÝ ÁN"]};
const tenNganDV=dv=>({"Văn phòng Cục 2":"VP","Phòng Thống kê và Quản lý án":"P.TK&QLA","Phòng Cơ yếu":"P.Cơ yếu","Phòng Công nghệ thông tin":"P.CNTT","Trung tâm Công nghệ và Dữ liệu số":"TT CN&DLS","Tổ quản lý án":"Tổ QLA","Cục 2":"Cục 2"})[dv]||dv;
const kyDV=dv=>/^Văn phòng/.test(dv)?["CHÁNH VĂN PHÒNG"]:/^Trung tâm/.test(dv)?["GIÁM ĐỐC"]:/^Tổ/.test(dv)?["TỔ TRƯỞNG"]:["TRƯỞNG PHÒNG"];
const thangSau=bc=>{const d=new Date(bc.den+"T00:00");d.setDate(d.getDate()+1);return {t:d.getMonth()+1,n:d.getFullYear()};};
const MAU_BC={
 tuan:{ten:"Báo cáo tuần của đơn vị",dau:"donvi",
  tieu:bc=>["Công tác tuần của "+bc.donVi],phu:bc=>"(Từ ngày "+ngayVN(bc.tu)+" đến ngày "+ngayVN(bc.den)+")",
  muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC THỐNG KÊ, QUẢN LÝ ÁN, CÔNG NGHỆ THÔNG TIN VÀ CƠ YẾU",cap:1,trong:1},
   {k:"I1",t:"1. Công tác thống kê, quản lý án",dv:["Phòng Thống kê và Quản lý án"]},
   {k:"I2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",dv:["Phòng Công nghệ thông tin"]},
   {k:"I3",t:"3. Công tác Cơ yếu",dv:["Phòng Cơ yếu"]},
   {k:"I4",t:"4. Trung tâm CN và DLS",dv:["Trung tâm Công nghệ và Dữ liệu số"]},
   {k:"I5",t:"5. Tổ công tác",dv:["Tổ quản lý án"]},
   {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},
   {k:"II1",t:"1. Công tác quản lý, chỉ đạo, điều hành"},
   {k:"II2",t:"2. Công tác tham mưu, tổng hợp",dv:["Văn phòng Cục 2"]},
   {k:"II3",t:"3. Công tác kiểm tra, khảo sát, hướng dẫn nghiệp vụ, thông báo rút kinh nghiệm:"},
   {k:"II4",t:"4. Công tác xây dựng pháp luật, nghiên cứu khoa học, sơ kết, tổng kết, tập huấn nghiệp vụ, Hội nghị, hội thảo"},
   {k:"II5",t:"5. Công tác bảo đảm hoạt động của đơn vị (Công tác tổ chức cán bộ, công tác thi đua, khen thưởng, tài chính…); những đề xuất, kiến nghị"},
   {k:"II6",t:"6. Công tác phối hợp",nghieng:" (với các đơn vị ngoài Cục)"},
   {k:"III",t:"III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM KỲ BÁO CÁO TỚI",cap:1,tuDong:"kySau"}],
  ket:bc=>"Trên đây là kết quả công tác từ ngày "+ngayVN(bc.tu)+" đến ngày "+ngayVN(bc.den)+" và phương hướng công tác tuần tiếp theo của "+bc.donVi+" gửi Văn phòng Cục 2 để tổng hợp chung./.",
  ky:bc=>kyDV(bc.donVi)},
 thangDV:{ten:"Báo cáo tháng, quý của đơn vị",dau:"donvi",
  tieu:bc=>["Công tác tháng "+(+bc.tu.slice(5,7))+"/"+bc.tu.slice(0,4)+" của "+bc.donVi],
  muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC THỐNG KÊ, QUẢN LÝ ÁN, CÔNG NGHỆ THÔNG TIN VÀ CƠ YẾU",cap:1,trong:1},
   {k:"I1",t:"1. Công tác thống kê, quản lý án",dv:["Phòng Thống kê và Quản lý án","Tổ quản lý án"]},
   {k:"I2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",dv:["Phòng Công nghệ thông tin","Trung tâm Công nghệ và Dữ liệu số"]},
   {k:"I3",t:"3. Công tác Cơ yếu",dv:["Phòng Cơ yếu"]},
   {k:"II",t:"II. CÔNG TÁC THỰC NHIỆM VỤ ĐƯỢC GIAO",cap:1,trong:1},
   {k:"IIa",t:"1. Nội dung được giao thực hiện nhiệm vụ tại các Thông báo, Kết luận, Nghị quyết của Lãnh đạo VKSND tối cao"},
   {k:"IIb",t:"2. Tiến độ, kết quả thực hiện nhiệm vụ đến thời điểm báo cáo"},
   {k:"III",t:"III. CÔNG TÁC KHÁC",cap:1,trong:1},
   {k:"II1",t:"1. Công tác quản lý, chỉ đạo, điều hành"},
   {k:"II2",t:"2. Công tác tham mưu, tổng hợp",dv:["Văn phòng Cục 2"]},
   {k:"II3",t:"3. Công tác kiểm tra, khảo sát, hướng dẫn nghiệp vụ, thông báo rút kinh nghiệm:"},
   {k:"II4",t:"4. Công tác xây dựng pháp luật, nghiên cứu khoa học, sơ kết, tổng kết, tập huấn nghiệp vụ"},
   {k:"II5",t:"5. Công tác bảo đảm hoạt động của đơn vị (Công tác tổ chức cán bộ, công tác thi đua, khen thưởng,…); những đề xuất, kiến nghị"},
   {k:"II6",t:"6. Công tác phối hợp",nghieng:" (với các đơn vị ngoài Cục)"},
   {k:"IV",t:"IV. KHÓ KHĂN, VƯỚNG MẮC; ĐỀ XUẤT, KIẾN NGHỊ",cap:1},
   {k:"V",t:"V. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM THÁNG TỚI",cap:1,tuDong:"kySau"}],
  ket:bc=>{const s=thangSau(bc);return "Trên đây là kết quả công tác tháng "+(+bc.tu.slice(5,7))+"/"+bc.tu.slice(0,4)+" và phương hướng công tác tháng "+s.t+"/"+s.n+" của "+bc.donVi+" gửi Văn phòng Cục 2 để tổng hợp chung./.";},
  ky:bc=>kyDV(bc.donVi)},
 thang:{ten:"Báo cáo tháng của Cục 2",dau:"cuc",
  tieu:bc=>{const s=thangSau(bc);return ["Kết quả công tác tháng "+(+bc.tu.slice(5,7))+"/"+bc.tu.slice(0,4)+" và phương hướng tháng "+s.t+"/"+s.n];},
  muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC",cap:1,trong:1},
   {k:"I1",t:"1. Công tác thống kê và quản lý án",trong:1},
   {k:"I1a",t:"*. Công tác thống kê",sao:1,dv:["Phòng Thống kê và Quản lý án"]},
   {k:"I1b",t:"*. Công tác quản lý án hình sự",sao:1,dv:["Tổ quản lý án"]},
   {k:"I2",t:"2. Công tác công nghệ thông tin và chuyển đổi số",dv:["Phòng Công nghệ thông tin"]},
   {k:"I3",t:"3. Công tác cơ yếu",dv:["Phòng Cơ yếu"]},
   {k:"I4",t:"4. Hoạt động của Trung tâm Công nghệ và Dữ liệu số",dv:["Trung tâm Công nghệ và Dữ liệu số"]},
   {k:"II",t:"II. TIẾN ĐỘ THỰC HIỆN CÁC NHIỆM VỤ ĐƯỢC GIAO TRONG CÁC THÔNG BÁO KẾT LUẬN CỦA LÃNH ĐẠO VKSND TỐI CAO (có Phụ lục riêng)",cap:1},
   {k:"III",t:"III. CÔNG TÁC KHÁC",cap:1,trong:1},
   {k:"III1",t:"1. Công tác quản lý, chỉ đạo, điều hành"},
   {k:"III2",t:"2. Công tác tham mưu, tổng hợp",dv:["Văn phòng Cục 2"]},
   {k:"III3",t:"3. Công tác kiểm tra, khảo sát, hướng dẫn nghiệp vụ, tập huấn"},
   {k:"III4",t:"4. Công tác xây dựng pháp luật, nghiên cứu khoa học, sơ kết, tổng kết"},
   {k:"III5",t:"5. Công tác bảo đảm hoạt động của đơn vị",trong:1},
   {k:"III5a",t:"*. Công tác tổ chức cán bộ, công tác Đảng",sao:1},{k:"III5b",t:"*. Công tác thi đua, khen thưởng, tài chính và hậu cần",sao:1},
   {k:"III6",t:"6. Công tác phối hợp; khó khăn, kiến nghị"},
   {k:"IV",t:bc=>{const s=thangSau(bc);return "IV. PHƯƠNG HƯỚNG CÔNG TÁC TRỌNG TÂM THÁNG "+s.t+"/"+s.n;},cap:1,tuDong:"kySau"}],
  ket:bc=>{const s=thangSau(bc);return "Trên đây là Báo cáo kết quả công tác tháng "+(+bc.tu.slice(5,7))+"/"+bc.tu.slice(0,4)+" và phương hướng công tác trọng tâm tháng "+s.t+"/"+s.n+" của Cục 2, gửi Văn phòng VKSND tối cao để tổng hợp chung./.";},
  ky:bc=>["KT. CỤC TRƯỞNG","PHÓ CỤC TRƯỞNG"],nguoiKy:"Lưu Văn Hưng",
  noiNhan:["- Đồng chí Nguyễn Đức Thái,","  Phó Viện trưởng VKSND tối cao (để báo cáo);","- Văn phòng VKSND tối cao (Phòng TMTH, để t/h);","- Đ/c Cục trưởng (để b/c);","- Các đ/c Phó Cục trưởng;","- Các đơn vị thuộc Cục;","- Lưu: VT, VP."]}};
const mauCua=bc=>mauDV(bc)||MAU_BC[bc.loai]||MAU_BC.thang;
/* báo cáo riêng một phòng: phần I chỉ giữ mục của chính phòng đó (bỏ tên các phòng khác), đánh số lại; Văn phòng và báo cáo Cục giữ đủ */
function mucCua(bc){const M=mauCua(bc);if(bc.loai==="thang"||canTH(bc)||mauDV(bc))return M.muc;const L=[];let so=0;
  M.muc.forEach(m=>{if(m.k==="I")return L.push(Object.assign({},m,{t:"I. KẾT QUẢ CÔNG TÁC CHUYÊN MÔN"}));
    if(/^I\d/.test(m.k)&&m.dv){if(!m.dv.includes(bc.donVi))return;so++;return L.push(Object.assign({},m,{t:String(m.t).replace(/^\d+\./,so+".")}));}
    L.push(m);});
  if(!so){const i=L.findIndex(m=>m.k==="I");L.splice(i+1,0,{k:"I1",t:"1. Kết quả công tác của "+bc.donVi,dv:[bc.donVi]});}
  return L;}
const tieuMuc=(m,bc)=>typeof m.t==="function"?m.t(bc):m.t;
/* mục nào được điền sẵn số liệu: báo cáo của đơn vị chỉ điền mục của chính đơn vị; báo cáo Cục điền mọi mục */
/* Văn phòng tổng hợp mọi phòng; báo cáo Cục cũng vậy */
function bangTH(bc){const th=bc.duLieu&&bc.duLieu.th;if(!canTH(bc))return "";
  if(!th)return '<div class="the"><div class="tt">Tổng hợp các phòng</div><p class="phu">Chưa có số liệu chi tiết (điểm KPI, trọng tâm, gia hạn). Bấm “↻ Lấy lại số liệu”; cần tiện ích 1.8.0.</p></div>';
  const h=th.dv.map(x=>{const ds=x.ds,tam=ds.filter(c=>c.tam);return '<tr><td>'+es(x.donVi)+'</td><td>'+ds.length+'</td><td>'+ds.filter(c=>c.xong).length+'</td><td><b>'+soVN(x.kpi)+'</b></td><td>'+(tam.length?tam.filter(c=>c.xong).length+"/"+tam.length:"—")+'</td><td>'+ds.filter(c=>!c.xong&&c.td>=50&&c.td<100).length+'</td><td>'+ds.filter(c=>c.gh).length+'</td><td class="'+(ds.some(c=>c.qua&&!c.xong)?"do":"")+'">'+ds.filter(c=>c.qua&&!c.xong).length+'</td></tr>';}).join("");
  const S=th.dv.reduce((a,x)=>a+x.kpi,0);
  return '<div class="the"><div class="tt">Tổng hợp các phòng <small>từ QLCV lúc '+gio(th.luc).slice(0,5)+' · tổng điểm KPI '+soVN(S)+'</small></div><div class="bangCuon"><table class="bangTH"><thead><tr><th>Đơn vị</th><th>Công việc</th><th>Hoàn thành</th><th>Điểm KPI</th><th>Trọng tâm xong/tổng</th><th>Từ 50%, chưa xong</th><th>Xin gia hạn</th><th>Quá hạn</th></tr></thead><tbody>'+h+'</tbody></table></div><p class="phu" style="margin-top:6px">Chi tiết từng nhiệm vụ đã điền sẵn vào mục của mỗi phòng bên dưới. “Xin gia hạn”: yêu cầu gia hạn đang chờ duyệt mà tài khoản QLCV đang đăng nhập thấy được.</p></div>';}
const canTH=bc=>bc.loai==="thang"||/^Văn phòng/.test(bc.donVi||"");
const soVN=n=>String(Math.round(n*10)/10).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g,".");
/* báo cáo tổng hợp (Văn phòng, Cục): mỗi đơn vị vài dòng theo lối "Hoàn thành …", "Tiếp tục …"; số liệu chi tiết để ở Phụ lục */
function thGon(bc,t){const th=bc.duLieu&&bc.duLieu.th;if(!th)return [];const x=th.dv.find(r=>r.donVi===tenQLCV(t));if(!x)return [];const ds=x.ds,L=[];
  const tam=ds.filter(c=>c.tam);if(tam.length)L.push("Nhiệm vụ trọng tâm: đã hoàn thành "+tam.filter(c=>c.xong).length+"/"+tam.length+" nhiệm vụ.");
  [...tam.filter(c=>c.xong),...ds.filter(c=>!c.tam&&c.xong),...tam.filter(c=>!c.xong),...ds.filter(c=>!c.tam&&!c.xong)].slice(0,6).forEach(c=>{const z=dongViec(c);if(z)L.push(z);});
  return L;}
function thPhong(bc,t){const th=bc.duLieu&&bc.duLieu.th;if(!th)return [];const x=th.dv.find(r=>r.donVi===tenQLCV(t));if(!x)return [];const L=[],ds=x.ds,ds1=c=>"- "+c.t+" ("+(c.xong?"hoàn thành":c.td+"%")+(c.han?", hạn "+c.han:"")+")";
  L.push("Tổng điểm KPI của các công việc trong kỳ: "+soVN(x.kpi)+" điểm.");
  const tam=ds.filter(c=>c.tam),tx=tam.filter(c=>c.xong),tc=tam.filter(c=>!c.xong);
  if(tam.length){L.push("Nhiệm vụ trọng tâm: "+tam.length+" nhiệm vụ; đã hoàn thành "+tx.length+", chưa hoàn thành "+tc.length+(tc.length?":":"."));tc.forEach(c=>L.push(ds1(c)));}
  else L.push("Không có công việc được phân loại trọng tâm trên phần mềm Quản lý công việc.");
  const nua=ds.filter(c=>!c.xong&&c.td>=50&&c.td<100);if(nua.length){L.push("Nhiệm vụ đã thực hiện được từ 50% trở lên, chưa hoàn thành ("+nua.length+"):");nua.forEach(c=>L.push(ds1(c)));}
  const gh=ds.filter(c=>c.gh);if(gh.length){L.push("Nhiệm vụ đang xin gia hạn ("+gh.length+"):");gh.forEach(c=>L.push(ds1(c)));}
  const qua=ds.filter(c=>c.qua&&!c.xong);if(qua.length){L.push("Công việc quá hạn chưa hoàn thành ("+qua.length+"):");qua.slice(0,10).forEach(c=>L.push(ds1(c)));}
  return L;}
/* chi tiết công việc của cả phòng (mọi người trong phòng), theo số liệu tổng hợp QLCV của đơn vị */
const thCua=bc=>{const th=bc.duLieu&&bc.duLieu.th;return th?th.dv.find(r=>r.donVi===tenQLCV(bc.donVi)):null;};
/* số công việc của cả phòng (đã gộp việc ở bảng kế hoạch trọng tâm của Cục) */
function soTH(bc){const x=thCua(bc);if(!x)return null;const ds=x.ds;return {tong:ds.length,xong:ds.filter(c=>c.xong).length,dang:ds.filter(c=>!c.xong&&!c.qua).length,qua:ds.filter(c=>c.qua&&!c.xong).length};}
function thChiTiet(bc){const x=thCua(bc);if(!x||!x.ds.length)return [];const ds=x.ds,L=[],N=8;
  /* viết gọn theo kiểu báo cáo tuần: một câu về trọng tâm, vài việc chính (trọng tâm trước, rồi việc đã xong, rồi việc đang làm) */
  const tam=ds.filter(c=>c.tam);if(tam.length)L.push("Nhiệm vụ trọng tâm theo kế hoạch: đã hoàn thành "+tam.filter(c=>c.xong).length+"/"+tam.length+" nhiệm vụ.");
  const chon=[...tam,...ds.filter(c=>!c.tam&&c.xong),...ds.filter(c=>!c.tam&&!c.xong)].slice(0,N);
  if(chon.length){L.push("Một số công việc chính:");chon.forEach(c=>L.push("- "+c.t+" ("+(c.xong?"hoàn thành":c.qua?"quá hạn":"đang thực hiện")+")."));}
  return L;}
/* Word, Chép của báo cáo một phòng: bỏ mục trống, đánh số lại (trên màn hình vẫn hiện đủ mục để điền) */
function mucXuat(bc){const ds=mucCua(bc);if(bc.loai==="thang"||canTH(bc))return ds;
  const cap=m=>m.lv||(m.cap?1:(m.nhan||m.sao)?3:2),co=ds.map(m=>!!m.giu||(!m.trong&&!!String(ndMuc(bc,m)||"").trim()));
  for(let i=ds.length-1;i>=0;i--)if(ds[i].trong){for(let k=i+1;k<ds.length&&cap(ds[k])>cap(ds[i]);k++)if(co[k]){co[i]=true;break;}}
  const giu=ds.filter((m,i)=>co[i]);if(!giu.length)return ds;
  const LA=["I","II","III","IV","V","VI","VII","VIII","IX","X"];let a=0,b=0;
  return giu.map(m=>{const t=tieuMuc(m,bc);if(cap(m)===1){b=0;return Object.assign({},m,{t:String(t).replace(/^[IVX]+\./,LA[a++]+".")});}
    if(cap(m)===2&&/^\d+\.\s/.test(t)){return Object.assign({},m,{t:String(t).replace(/^\d+\./,(++b)+".")});}return m;});}
/* bảng theo từng người của phòng (trên màn hình) */
function bangNguoi(bc){if(canTH(bc))return "";const x=thCua(bc);
  if(!x)return '<div class="the"><div class="tt">Công việc của từng người trong phòng</div><p class="phu">Chưa có số liệu chi tiết. Bấm “↻ Lấy lại số liệu”.</p></div>';
  const g={};x.ds.forEach(c=>{const k=c.ng||"(chưa rõ người thực hiện)";const o=g[k]=g[k]||{n:0,xong:0,tam:0,qua:0,kpi:0};o.n++;if(c.xong)o.xong++;if(c.tam)o.tam++;if(c.qua&&!c.xong)o.qua++;o.kpi+=c.kpi||0;});
  const h=Object.entries(g).sort((a,b)=>b[1].n-a[1].n).map(([k,o])=>'<tr><td>'+es(k)+'</td><td>'+o.n+'</td><td>'+o.xong+'</td><td>'+o.tam+'</td><td class="'+(o.qua?"do":"")+'">'+o.qua+'</td><td><b>'+soVN(o.kpi)+'</b></td></tr>').join("");
  return '<div class="the"><div class="tt">Công việc của từng người trong '+es(bc.donVi)+' <small>từ QLCV lúc '+gio(bc.duLieu.th.luc).slice(0,5)+' · '+x.ds.length+' công việc</small></div><div class="bangCuon"><table class="bangTH"><thead><tr><th>Người thực hiện</th><th>Công việc</th><th>Hoàn thành</th><th>Trọng tâm</th><th>Quá hạn</th><th>Điểm KPI</th></tr></thead><tbody>'+(h||'<tr><td colspan="6">Không có công việc trong kỳ.</td></tr>')+'</tbody></table></div></div>';}
function ndTuDong(bc,m){const d=bc.duLieu;if(!d)return "";const ky=bc.loai==="tuan"?"tuần":"tháng",L=[];
  if(m.tu&&m.tu!=="kySau"&&!canTH(bc))return ndMauDV(bc,m);if(m.tu==="kySau"&&!canTH(bc))return ndMauDV(bc,m);
  if(m.tuDong==="kySau"||m.tu==="kySau"){const ds=d.kySau||[];return ds.length?ds.slice(0,12).map(c=>"- "+c.title+" (hạn "+c.han+").").join("\n"):"";}
  if(!m.dv)return "";const tatCa=canTH(bc),cuaToi=tatCa||m.dv.includes(bc.donVi);if(!cuaToi)return "";
  const ten=tatCa?m.dv:[bc.donVi];
  ten.forEach(t=>{const x=(!tatCa&&soTH(bc))||(d.dv||[]).find(r=>r.donVi===tenQLCV(t));if(!x||!x.tong)return;
    L.push("Trong "+ky+", "+(tatCa?t:"đơn vị")+" thực hiện "+x.tong+" công việc trên phần mềm Quản lý công việc; đã hoàn thành "+x.xong+" công việc (đạt "+pt(x.xong,x.tong)+"%), đang thực hiện "+x.dang+" công việc"+(x.qua?", quá hạn "+x.qua+" công việc":"")+".");
    if(tatCa)thGon(bc,t).forEach(z=>L.push(z));});
  const ct=tatCa?[]:thChiTiet(bc);if(ct.length)ct.forEach(z=>L.push(z));
  else if(!tatCa){const cv=(d.viec||[]).slice(0,12);if(cv.length){L.push("Một số công việc chính:");cv.forEach(c=>L.push("- "+c.title+(c.trangThai?" ("+c.trangThai.replace(/\s*\d+%$/,"").toLowerCase()+")":"")+"."));}}
  const vb=d.vb;if(vb&&vb.tong&&(m.k==="II2"||m.k==="III2"||(bc.loai!=="thang"&&!/^Văn phòng/.test(bc.donVi)&&m.dv.includes(bc.donVi))))
    L.push("Tiếp nhận "+vb.tong+" văn bản đến; đã xử lý "+vb.xong+" văn bản, đang xử lý "+(vb.tong-vb.xong)+" văn bản"+(vb.qua?", quá hạn "+vb.qua+" văn bản":"")+".");
  return L.join("\n");}
const ndMuc=(bc,m)=>{bc.nd=bc.nd||{};return bc.nd[m.k]!=null?bc.nd[m.k]:ndTuDong(bc,m);};
/* chuẩn một dòng nội dung trước khi xuất: bỏ khoảng trắng thừa, sửa vài chữ viết tắt kiểu nhắn tin, viết hoa chữ đầu dòng (cả sau dấu "- ", "+ "), dòng kết thúc bằng dấu câu */
const VIET_TAT=[[/(^|[\s(])(ko|k|kh)(?=[\s,.;:)]|$)/g,"$1không"],[/(^|[\s(])đc(?=[\s,.;:)]|$)/gi,"$1được"],[/(^|[\s(])vs(?=[\s,.;:)]|$)/g,"$1với"],[/(^|[\s(])LĐ(?=\s)/g,"$1Lãnh đạo"],[/(^|[\s(])tg(?=[\s,.;:)]|$)/g,"$1thời gian"]];
function chuanDong(x){let t=String(x||"").replace(/\s+/g," ").trim();if(!t)return "";
  VIET_TAT.forEach(([re,v])=>{t=t.replace(re,v);});
  t=t.replace(/\s+([,.;:!?)])/g,"$1").replace(/\(\s+/g,"(").replace(/([,;:])(?=[^\s\d/])/g,"$1 ").replace(/\.{2,}(?!\.)/g,".").replace(/\s+/g," ");
  t=t.replace(/^([-+*•]\s*)?(\(?)(\p{Ll})/u,(m,a,b,c)=>(a?a.trim()+" ":"")+b+c.toLocaleUpperCase("vi"));
  if(!/[.:;!?…]$|\/\.$/.test(t))t+=".";return t;}
const chuanND=n=>String(n||"").split("\n").map(x=>/^#\s/.test(x)?"# "+chuanDong(x.slice(2)).replace(/[.;:,]+$/,""):chuanDong(x)).filter(x=>x&&x!=="# ").join("\n");
const boNhom=x=>String(x).replace(/^# /gm,"");
function vanBC(bc){const M=mauCua(bc),L=["BÁO CÁO",...M.tieu(bc)];if(M.phu)L.push(M.phu(bc));L.push("");
  mucXuat(bc).forEach(m=>{L.push(tieuMuc(m,bc)+(m.nghieng||""));if(!m.trong){const n=chuanND(ndMuc(bc,m));if(n)L.push(boNhom(n));}});L.push(M.ket(bc));const cc=[];const v=L.join("\n").replace(/\^\[([^\]]*)\]/g,(m,t)=>{t=t.trim();if(!t)return "";cc.push(t);return "("+cc.length+")";});
  return v+(cc.length?"\n\nChú thích:\n"+cc.map((t,i)=>"("+(i+1)+") "+t).join("\n"):"");}

/* ----- xuất Word (.docx) đúng mẫu: Times New Roman 14, lề 20-20-30-15 mm ----- */
function bcDocx(bc){const M=mauCua(bc),{p,r,ke,RONG}=WX,rc=WX.rc,c={jc:"center"},sz=14;WX.ccMoi();/* rc: chữ có chú thích ^[...] thành footnote */
  const bang=(cot,hang)=>'<w:tbl><w:tblPr><w:tblW w:w="'+cot.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cot.map(x=>'<w:gridCol w:w="'+x+'"/>').join("")+'</w:tblGrid>'+hang.map(h=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+h.map((x,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+cot[i]+'" w:type="dxa"/></w:tcPr>'+(x||'<w:p/>')+'</w:tc>').join("")+'</w:tr>').join("")+'</w:tbl>';
  const TRAI=Math.round(RONG*0.40),PHAI=RONG-TRAI,d=new Date();
  let trai;
  if(M.dau==="donvi")trai=p(r("CỤC THỐNG KÊ TỘI PHẠM",{sz:13}),c)+p(r("VÀ CHUYỂN ĐỔI SỐ",{sz:13}),c)+(DV_HOA[bc.donVi]||[bc.donVi.toUpperCase()]).map(t=>p(r(t,{sz:13,b:1}),c)).join("")+ke(TRAI,Math.round(TRAI/3))+p(r("Số:          "+(M.so||"/BC"),{sz:13}),Object.assign({truoc:80},c));
  else trai=p(r("VIỆN KIỂM SÁT NHÂN DÂN",{sz:13}),c)+p(r("TỐI CAO",{sz:13}),c)+p(r("CỤC THỐNG KÊ TỘI PHẠM",{sz:13,b:1}),c)+p(r("VÀ CHUYỂN ĐỔI SỐ",{sz:13,b:1}),c);
  if(M.dau!=="donvi")trai+=ke(TRAI,Math.round(TRAI/3))+p(r("Số:          /BC-C2",{sz:13}),Object.assign({truoc:80},c));
  const phai=p(r("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",{sz:13,b:1}),c)+p(r("Độc lập - Tự do - Hạnh phúc",{sz:14,b:1}),c)+ke(PHAI,3350)+p(r("Hà Nội, ngày      tháng "+pad(d.getMonth()+1)+" năm "+d.getFullYear(),{sz,i:1}),Object.assign({truoc:120},c));
  let b=bang([TRAI,PHAI],[[trai,phai]]);
  b+=p(r("BÁO CÁO",{sz,b:1}),Object.assign({truoc:360,keep:1},c));M.tieu(bc).forEach(t=>b+=p(r(t,{sz,b:1}),Object.assign({keep:1,trai:600,phai:600},c)));
  if(M.phu)b+=p(r(M.phu(bc),{sz,i:1}),Object.assign({keep:1},c));
  b+=ke(RONG,1500)+p("",{sau:120});
  const po={jc:"both",lui:567,truoc:0,sau:120,dong:276};/* NĐ 30: thụt đầu dòng 1 cm, cách đoạn tối thiểu 6pt, giãn dòng từ 1 dòng */
  mucXuat(bc).forEach(m=>{const t=tieuMuc(m,bc);
    if(m.nhan){const n=boNhom(chuanND(ndMuc(bc,m)));const ds=n?n.split("\n"):[""];b+=p([r(t+" ",{sz}),rc(ds[0],{sz})],po);ds.slice(1).forEach(x=>b+=p(rc(x,{sz}),po));return;}
    b+=p([r(t,{sz,b:1}),m.nghieng?r(m.nghieng,{sz,i:1}):""],Object.assign({keep:1},po));
    if(!m.trong){const n=chuanND(ndMuc(bc,m));if(n)n.split("\n").forEach(x=>b+=/^# /.test(x)?p(rc(x.slice(2),{sz,i:1}),Object.assign({keep:1},po)):p(rc(x,{sz}),po));}});
  b+=p(r(M.ket(bc),{sz}),Object.assign({},po,{truoc:120}));
  const ky=M.ky(bc).map(t=>p(r(t,{sz,b:1}),c)).join("")+[1,2,3,4].map(()=>p("",c)).join("")+p(r(bc.nguoiKy!=null?bc.nguoiKy:(M.nguoiKy||""),{sz,b:1}),c);
  const nn=M.noiNhan?p(r("Nơi nhận:",{sz:12,b:1,i:1}),{})+M.noiNhan.map(t=>p(r(t,{sz:11}),{})).join(""):"";
  b+=p("",{sau:0})+bang([Math.round(RONG*0.5),RONG-Math.round(RONG*0.5)],[[nn,ky]]);
  /* Phụ lục: bảng tổng hợp các phòng (báo cáo Văn phòng, báo cáo Cục) */
  const th=bc.duLieu&&bc.duLieu.th;if(canTH(bc)&&th){const cot=[2400,900,950,1150,1150,1000,900,900],vien='<w:tblBorders>'+["top","left","bottom","right","insideH","insideV"].map(k=>'<w:'+k+' w:val="single" w:sz="4" w:color="000000"/>').join("")+'</w:tblBorders>';
    const o2=(w,t,dam,giua)=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+p(r(t,{sz:12,b:dam}),{jc:giua?"center":"left",truoc:40,sau:40})+'</w:tc>';
    const dongTH=x=>{const ds=x.ds,tam=ds.filter(c=>c.tam);return [x.donVi,ds.length,ds.filter(c=>c.xong).length,soVN(x.kpi),tam.length?tam.filter(c=>c.xong).length+"/"+tam.length:"—",ds.filter(c=>!c.xong&&c.td>=50&&c.td<100).length,ds.filter(c=>c.gh).length,ds.filter(c=>c.qua&&!c.xong).length];};
    const tr=(ds,dam)=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+ds.map((t,i)=>o2(cot[i],String(t),dam,i>0)).join("")+'</w:tr>';
    const S=th.dv.reduce((a,x)=>{const d=dongTH(x);return a.map((v,i)=>i===0||i===3||i===4?v:v+(+d[i]||0));},["Tổng cộng",0,0,"",""," ",0,0]);S[3]=soVN(th.dv.reduce((a,x)=>a+x.kpi,0));const tt=th.dv.flatMap(x=>x.ds.filter(c=>c.tam));S[4]=tt.length?tt.filter(c=>c.xong).length+"/"+tt.length:"—";S[5]=th.dv.reduce((a,x)=>a+x.ds.filter(c=>!c.xong&&c.td>=50&&c.td<100).length,0);
    b+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>'+p(r("PHỤ LỤC",{sz,b:1}),c)+p(r("Tổng hợp kết quả thực hiện công việc của các đơn vị trên phần mềm Quản lý công việc",{sz,b:1}),c)+p(r("(Từ ngày "+ngayVN(bc.tu)+" đến ngày "+ngayVN(bc.den)+")",{sz,i:1}),Object.assign({sau:200},c))+
      '<w:tbl><w:tblPr><w:tblW w:w="'+cot.reduce((a,x)=>a+x,0)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/>'+vien+'<w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cot.map(w=>'<w:gridCol w:w="'+w+'"/>').join("")+'</w:tblGrid>'+
      tr(["Đơn vị","Tổng số công việc","Hoàn thành","Điểm KPI","Trọng tâm (xong/tổng)","Từ 50%, chưa xong","Đang xin gia hạn","Quá hạn"],1)+th.dv.map(x=>tr(dongTH(x))).join("")+tr(S,1)+'</w:tbl>'+
      p(r("Nguồn: phần mềm Quản lý công việc, lấy lúc "+gio(th.luc).slice(0,5)+" ngày "+ngayVN(khoa(new Date(th.luc)))+".",{sz:12,i:1}),{truoc:120});}
  return WX.goi('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+b+WX.sect()+'</w:body></w:document>',bc.ten);}

/* ----- vẽ trang ----- */
function veBaoCao(){const B=BC(),ds=B.ds;if(!CHONBC&&ds.length)CHONBC=ds[0].id;const bc=ds.find(x=>x.id===CHONBC),l=B.lich;
  const THU=["","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"];
  $("trang").innerHTML='<div class="noiThanh"><span class="noiTT '+(NOI.co?"co":"")+'">'+(NOI.co?"● Số liệu thật từ QLCV, QLVB":"○ Chưa nối tiện ích: số liệu mẫu")+'</span>'+
      '</div><div class="bcForm">'+
      '<label>Loại báo cáo</label><select class="inp" onchange="KYBC.loai=this.value;veBaoCao()">'+[["tuan","Báo cáo tuần của đơn vị"],["thangDV","Báo cáo tháng, quý của đơn vị"],["thang","Báo cáo tháng của Cục 2"]].map(x=>'<option value="'+x[0]+'"'+(KYBC.loai===x[0]?" selected":"")+'>'+x[1]+'</option>').join("")+'</select><span></span>'+
      '<label>Đơn vị</label><div class="bcPhong">'+(KYBC.loai==="thang"?'<button class="btn sm on" disabled>Toàn Cục 2</button>':PHONG_C2.map(x=>'<button class="btn sm '+(x[0]===(KYBC.dv||BC().dvChon||dvToi())?"on":"")+'" onclick="KYBC.dv=BC().dvChon=\''+x[0]+'\';luu();veBaoCao()">'+x[0]+'</button>').join(""))+'</div>'+
      '<label>Thời gian</label><div class="bcNgay"><input type="date" class="inp" min="2000-01-01" max="2099-12-31" title="Từ ngày" value="'+KYBC.tu+'" oninput="datNgayBC(\'tu\',this)" onchange="datNgayBC(\'tu\',this)"><span>đến</span><input type="date" class="inp" min="2000-01-01" max="2099-12-31" title="Đến ngày" value="'+KYBC.den+'" oninput="datNgayBC(\'den\',this)" onchange="datNgayBC(\'den\',this)"></div>'+
      '<span></span>'+
      '<div class="bcNut"><button class="btn pri" onclick="taoBCForm()">＋ Tạo báo cáo</button><small id="bcGoiY">'+goiYKyBC()+'</small></div></div>'+
      '<div class="noiThanh" style="margin-top:8px">'+
      '<span class="hang" style="margin-left:auto;font-size:12.5px;color:var(--ink6)"><label class="chon"><input type="checkbox" '+(l.bat?"checked":"")+' onchange="BC().lich.bat=this.checked;luu()"> Tự tạo khi đến hạn:</label> tuần vào <select class="inp nho" onchange="BC().lich.tuanThu=+this.value;luu()">'+[1,2,3,4,5,6].map(i=>'<option value="'+i+'"'+(l.tuanThu===i?" selected":"")+'>'+THU[i]+'</option>').join("")+'</select>'+
      '<select class="inp nho" onchange="BC().lich.tuanGio=+this.value;luu()">'+[8,9,10,11,14,15,16,17].map(i=>'<option value="'+i+'"'+(l.tuanGio===i?" selected":"")+'>'+i+':00</option>').join("")+'</select> · tháng vào ngày <select class="inp nho" onchange="BC().lich.thangNgay=+this.value;luu()">'+[15,18,20,22,25,28].map(i=>'<option'+(l.thangNgay===i?" selected":"")+'>'+i+'</option>').join("")+'</select></span></div>'+
    '<div class="cvLuoi" style="grid-template-columns:minmax(220px,280px) minmax(0,1fr)"><div class="cvDs">'+(ds.length?ds.map(x=>'<button class="cvMuc '+(x.id===CHONBC?"on":"")+'" onclick="CHONBC=\''+x.id+'\';veBaoCao()"><div class="d1"><b>'+es(x.ten)+'</b>'+(x.tuDong?'<span class="hanX">tự tạo</span>':"")+'</div><div class="d3"><span>'+ngayVN(x.tu)+' – '+ngayVN(x.den)+'</span><span class="nhanX '+(x.trangThai==="da_trinh"?"":"t")+'">'+(x.trangThai==="da_trinh"?"Đã trình":"Nháp")+'</span></div></button>').join(""):'<div class="khong">Chưa có báo cáo. Bấm “＋ Báo cáo tuần”.</div>')+'</div>'+
    '<div class="cvPhieu">'+(bc?veMotBC(bc):'<div class="the"><div class="khong">Chọn hoặc tạo một báo cáo.</div></div>')+'</div></div>';
  document.querySelectorAll(".bcNd").forEach(t=>{t.style.height="auto";t.style.height=(t.scrollHeight+4)+"px";});}
function veMotBC(bc){const d=bc.duLieu;if(!d)return '<div class="the"><div class="khong">Đang lấy số liệu…</div></div>';
  if(!bc.loai||!MAU_BC[bc.loai])bc.loai="thang";if(!bc.donVi)bc.donVi="Cục 2";const M=mauCua(bc);
  const rows=(d.dv||[]).filter(x=>x.tong>0&&!/\(Cục 2\)$/.test(x.donVi)&&(canTH(bc)||x.donVi===tenQLCV(bc.donVi)));
  const T=(!canTH(bc)&&soTH(bc))||rows.reduce((a,x)=>({tong:a.tong+x.tong,xong:a.xong+x.xong,dang:a.dang+x.dang,qua:a.qua+x.qua}),{tong:0,xong:0,dang:0,qua:0});
  const tl=(a,b)=>b?a/b:0,mau=r=>r>=.75?"var(--s-hoanthanh)":r>=.5?"var(--brand)":r>=.3?"var(--s-thuchien)":"var(--s-tuchoi)";
  const dvSel=bc.loai==="thang"?"":'<label class="phu" style="display:flex;gap:6px;align-items:center">Đơn vị <select class="inp nho" onchange="doiDVBC(\''+bc.id+'\',this.value)">'+PHONG_C2.map(x=>'<option'+(x[0]===bc.donVi?" selected":"")+'>'+x[0]+'</option>').join("")+'</select></label>';
  return '<div class="the cvDau"><div class="d1"><b style="font-size:17px">'+es(bc.ten)+'</b><span class="phu">'+es(M.ten)+' · '+ngayVN(bc.tu)+' – '+ngayVN(bc.den)+'</span><span class="r"><button class="btn sm" onclick="layLaiBC(\''+bc.id+'\')">↻ Lấy lại số liệu</button><button class="btn sm" onclick="dienLaiBC(\''+bc.id+'\')">Điền lại từ số liệu</button><button class="btn sm" onclick="chepBC(\''+bc.id+'\')">Chép</button><button class="btn sm pri" onclick="taiBC(\''+bc.id+'\')">Xuất Word</button></span></div>'+
    '<div class="hang" style="margin-top:6px;gap:14px;flex-wrap:wrap">'+'<span class="phu">Số liệu '+(d.that?"lấy từ QLCV, QLVB":"mẫu")+' lúc '+gio(d.luc).slice(0,5)+' '+ngayVN(khoa(new Date(d.luc)))+'. Phần mềm điền sẵn các mục có số liệu; anh/chị sửa trực tiếp từng mục, xuất Word đúng mẫu rồi trình ký.</span></div></div>'+
    '<div class="chiSo cvSo" style="margin-top:0">'+[["Tổng công việc",T.tong,""],["Hoàn thành",T.xong+" · "+pt(T.xong,T.tong)+"%",""],["Đang thực hiện",T.dang,""],["Quá hạn",T.qua,T.qua?"do":""]].map(x=>'<div class="the '+x[2]+'"><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join("")+'</div>'+
    bangTH(bc)+bangNguoi(bc)+
    (canTH(bc)?'<div class="the"><div class="tt">Tỷ lệ hoàn thành theo đơn vị</div><div class="bcCot">'+rows.sort((a,b)=>b.xong/b.tong-a.xong/a.tong).map(x=>{const r=tl(x.xong,x.tong);return '<div class="bcDong"><span>'+es(x.donVi)+'</span><div class="bcThanh"><i style="width:'+(r*100).toFixed(1)+'%;background:'+mau(r)+'"></i></div><b>'+pt(x.xong,x.tong)+'%</b><small>'+x.xong+'/'+x.tong+(x.qua?' · <em>'+x.qua+' quá hạn</em>':"")+'</small></div>';}).join("")+'</div></div>':"")+
    '<div class="the"><div class="tt">Nội dung theo mẫu <small>'+es(M.ten)+'</small></div><p class="phu" style="margin:-4px 0 8px">Chú thích cuối trang: gõ <b>^[nội dung chú thích]</b> ngay sau chữ cần chú thích (hoặc bấm <b>¹ Chú thích</b>); xuất Word thành footnote, số tự đánh.</p><div class="bcMau">'+
      '<div class="bcTieu"><b>BÁO CÁO</b>'+M.tieu(bc).map(t=>'<b>'+es(t)+'</b>').join("")+(M.phu?'<i>'+es(M.phu(bc))+'</i>':"")+'</div>'+
      mucCua(bc).map(m=>{const t=tieuMuc(m,bc),n=m.trong?null:ndMuc(bc,m),tu=bc.nd&&bc.nd[m.k]!=null;
        return '<div class="bcMuc '+(m.cap?"c1":m.sao?"sao":m.nhan?"nhan":"c2")+'"><div class="bcTMuc">'+es(t)+(m.nghieng?'<i>'+es(m.nghieng)+'</i>':"")+(tu?'<span class="bcNguon">đã sửa</span>':n?'<span class="bcNguon">điền sẵn</span>':"")+(m.trong?"":'<span class="bcAI"><button class="btn sm" onclick="chenCC(this)" title="Chèn chú thích cuối trang (footnote) tại chỗ con trỏ: gõ nội dung vào giữa ^[ ]">¹ Chú thích</button>'+(bc.ndTruocAI&&bc.ndTruocAI[m.k]!=null?'<button class="btn sm" onclick="aiHoanMucBC(\''+bc.id+'\',\''+m.k+'\')">Hoàn tác</button>':'')+'<button class="btn sm aiNutX" onclick="aiMucBC(\''+bc.id+'\',\''+m.k+'\')" title="AI viết lại thành văn báo cáo, giữ nguyên số liệu">✦ AI</button></span>')+'</div>'+
          (m.trong?"":'<textarea class="inp bcNd" rows="2" placeholder="Nội dung…" oninput="suaMucBC(\''+bc.id+'\',\''+m.k+'\',this)">'+es(n)+'</textarea>')+'</div>';}).join("")+
      '<p class="bcKet">'+es(M.ket(bc))+'</p>'+
      '<div class="bcKy">'+(M.noiNhan?'<div class="nn"><b><i>Nơi nhận:</i></b>'+M.noiNhan.map(x=>'<div>'+es(x)+'</div>').join("")+'</div>':'<div></div>')+'<div class="ky">'+M.ky(bc).map(x=>'<b>'+es(x)+'</b>').join("")+'<input class="inp nho" style="margin-top:28px;text-align:center" placeholder="Họ tên người ký" value="'+es(bc.nguoiKy!=null?bc.nguoiKy:(M.nguoiKy||""))+'" oninput="suaKyBC(\''+bc.id+'\',this.value)"></div></div>'+
    '</div><div class="hang" style="margin-top:12px"><button class="btn '+(bc.trangThai==="da_trinh"?"":"pri")+'" onclick="trinhBC(\''+bc.id+'\')">'+(bc.trangThai==="da_trinh"?"✓ Đã trình ký · bỏ đánh dấu":"Đánh dấu đã trình ký")+'</button></div></div>';}
function suaMucBC(id,k,el){const bc=BC().ds.find(x=>x.id===id);bc.nd=bc.nd||{};bc.nd[k]=el.value;el.style.height="auto";el.style.height=(el.scrollHeight+4)+"px";const s=el.parentNode.querySelector(".bcNguon");if(s)s.textContent="đã sửa";clearTimeout(suaMucBC.h);suaMucBC.h=setTimeout(luu,400);}
/* chèn ^[ ] tại con trỏ của ô nội dung cùng mục, đặt con trỏ vào giữa để gõ chú thích */
function chenCC(nut){const ta=nut.closest(".bcMuc").querySelector("textarea");if(!ta)return;const a=ta.selectionStart??ta.value.length,b=ta.selectionEnd??a;
  ta.value=ta.value.slice(0,a)+"^[]"+ta.value.slice(b);ta.focus();ta.setSelectionRange(a+2,a+2);ta.dispatchEvent(new Event("input"));}
function suaKyBC(id,v){const bc=BC().ds.find(x=>x.id===id);bc.nguoiKy=v;clearTimeout(suaKyBC.h);suaKyBC.h=setTimeout(luu,400);}
function dienLaiBC(id){const bc=BC().ds.find(x=>x.id===id);if(bc.nd&&Object.keys(bc.nd).length&&!confirm("Điền lại toàn bộ từ số liệu? Các mục anh/chị đã sửa sẽ bị thay."))return;bc.nd={};luu();veBaoCao();}
function doiDVBC(id,dv){const bc=BC().ds.find(x=>x.id===id);bc.donVi=dv;bc.ten=kyBC(bc.loai,bc.tu).ten+" · "+tenNganDV(dv);luu();layLaiBC(id);}
function trinhBC(id){const bc=BC().ds.find(x=>x.id===id);bc.trangThai=bc.trangThai==="da_trinh"?"nhap":"da_trinh";luu();veBaoCao();}
function chepBC(id){const bc=BC().ds.find(x=>x.id===id);navigator.clipboard.writeText(vanBC(bc)).then(()=>bao("Đã chép nội dung báo cáo"),()=>bao("Không chép được"));}
function taiBC(id){const bc=BC().ds.find(x=>x.id===id);const a=document.createElement("a");a.href=URL.createObjectURL(bcDocx(bc));a.download=bc.ten.replace(/[\/ ·&]+/g,"_")+".docx";a.click();}
