/* ================= CÁC TRỢ LÝ (chạy bằng bộ quy tắc trên máy) =================
   Khi có máy chủ AI nội bộ: thay docHieu/phanLoai bằng lời gọi tới máy chủ đó, giữ nguyên đầu vào và đầu ra. */
const TRO_LY=[
  {ma:"DP",ten:"Điều phối",viec:"phân việc, giám sát toàn luồng"},
  {ma:"DB",ten:"Đồng bộ QLVB",viec:"lấy văn bản đến, tệp đính kèm"},
  {ma:"DH",ten:"Đọc hiểu",viec:"trích nội dung PDF, Word, tóm tắt"},
  {ma:"PL",ten:"Phân loại",viec:"mảng công tác, vai trò của phòng"},
  {ma:"DX",ten:"Đề xuất",viec:"cán bộ xử lý, lời giao, hạn"},
  {ma:"GV",ten:"Giao việc QLCV",viec:"bảng, cột, KPI, đính kèm"},
  {ma:"KH",ten:"Kho và báo cáo",viec:"lưu hồ sơ, thống kê"}];
const BUOC=[["den","Đến","DB"],["dochieu","Đọc hiểu","DH"],["phanloai","Phân loại","PL"],["dexuat","Đề xuất","DX"],["choduyet","Chờ duyệt","TP"],["giaoviec","Giao QLCV","GV"],["luukho","Lưu kho","KH"]];
const TEN_VAI={XLC:"Xử lý chính",PH:"Phối hợp",DB:"Để biết",MAT:"Văn bản mật"};

/* ---------- ĐỌC HIỂU ---------- */
function docHieu(vb){
  const goc=vb.noiDung||"",dong=goc.split(/\n/).map(x=>x.trim()).filter(Boolean),kq={};
  const dau=dong.slice(0,8).join("\n");
  kq.mat=!!vb.mat||/^(TUYỆT MẬT|TỐI MẬT|MẬT)$/m.test(dau);
  if(kq.mat){kq.tomTat=["Văn bản có dấu độ mật. Trợ lý không đọc nội dung, chuyển Trưởng phòng xử lý theo quy định bảo vệ bí mật nhà nước."];kq.soTu=0;return kq;}
  const m1=goc.match(/Số:\s*([0-9]+\/[A-ZĐa-z0-9\-\/]+)/);kq.so=m1?m1[1]:vb.so||"";
  const m2=goc.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/);kq.ngay=m2?m2[3]+"-"+pad(m2[2])+"-"+pad(m2[1]):"";
  const loai=(goc.match(/^(THÔNG BÁO|KẾ HOẠCH|QUYẾT ĐỊNH|TỜ TRÌNH|BÁO CÁO|GIẤY MỜI|CHỈ THỊ)$/m)||[])[1];
  kq.loai=loai?loai[0]+loai.slice(1).toLowerCase():"Công văn";
  let ty="";const vv=goc.match(/V\/v\s+([^\n]+)/);if(vv)ty=vv[1].trim();
  else if(loai){const i=dong.indexOf(loai);if(i>=0&&dong[i+1])ty=dong[i+1];}
  kq.trichYeu=ty?ty.charAt(0).toUpperCase()+ty.slice(1):"";
  kq.khan=(goc.match(/^(HỎA TỐC|THƯỢNG KHẨN|KHẨN)$/m)||[])[1]||vb.khan||"";
  /* hạn trong văn bản */
  const mh=goc.match(/(?:trước|chậm nhất|không muộn hơn)\s+(?:ngày\s+)?(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
  kq.hanVB=mh?mh[3]+"-"+pad(mh[2])+"-"+pad(mh[1]):(/trong ngày/i.test(goc)?homNay():"");
  /* thân văn bản: bỏ phần đầu */
  const iKG=dong.findIndex(x=>/^Kính gửi/i.test(x));const than=(iKG>=0?dong.slice(iKG+1):dong.slice(8)).filter(x=>!/^Trân trọng|^Nơi nhận/i.test(x)).join(" ");
  kq.noiNhan=iKG>=0?dong[iKG].replace(/^Kính gửi:?\s*/i,""):"";
  kq.soTu=than.split(/\s+/).filter(Boolean).length;
  const cau=than.split(/(?<=[.;])\s+/).map(x=>x.trim()).filter(x=>x.length>20);
  const chinh=cau.filter(x=>/đề nghị|yêu cầu|giao|chủ trì|phối hợp|báo cáo|gửi ý kiến|góp ý|thông báo|để biết|lưu ý/i.test(x));
  kq.tomTat=(chinh.length?chinh:cau).slice(0,3).map(x=>x.length>260?x.slice(0,257)+"…":x);
  if(ty)kq.tomTat.unshift("Về việc: "+ty+".");
  return kq;}

/* ---------- PHÂN LOẠI ---------- */
function phanLoai(vb,cfg){const d=vb.kq;
  if(d.mat)return {vai:"MAT",mang:null,diem:{},lyDo:["Có dấu độ mật: không phân loại tự động"],tin:1};
  const txt=(vb.noiDung||"").toLowerCase(),ty=(d.trichYeu||"").toLowerCase(),lyDo=[];const diem={};
  cfg.mang.forEach(m=>{let s=0;const thay=[];m.tuKhoa.forEach(k=>{const c=txt.split(k).length-1;if(c){s+=c+(ty.includes(k)?3:0);thay.push(k);}});if(s)diem[m.id]={s,thay};});
  const xep=Object.entries(diem).sort((a,b)=>b[1].s-a[1].s);
  const mang=xep.length?xep[0][0]:"HC";
  if(xep.length)lyDo.push("Mảng "+tenMang(mang)+": gặp “"+xep[0][1].thay.slice(0,3).join("”, “")+"”"+(xep[1]?"; mảng gần nhất: "+tenMang(xep[1][0]):""));
  else lyDo.push("Không gặp từ khóa mảng nào: xếp vào Công tác chung");
  /* vai của phòng */
  const ten=cfg.tenGoi.map(x=>x.toLowerCase());const nhacPhong=ten.some(t=>txt.includes(t));
  const cauPhong=(vb.noiDung||"").split(/(?<=[.;])\s+/).filter(c=>ten.some(t=>c.toLowerCase().includes(t)));
  const yeuCau=/đề nghị|yêu cầu|giao|chủ trì|gửi về|gửi ý kiến|báo cáo/i.test(txt.replace(/thông báo/g,""));
  let vai;
  if(/để biết|để các đơn vị biết|thông báo để/i.test(txt)&&!/đề nghị|yêu cầu/i.test(txt.replace(/thông báo để[^.]*/g,""))){vai="DB";lyDo.push("Văn bản ghi “để biết”, không có yêu cầu thực hiện");}
  else if(cauPhong.some(c=>/phối hợp/i.test(c)&&!/chủ trì/i.test(c))){vai="PH";lyDo.push("Văn bản đề nghị "+cfg.donVi+" phối hợp");}
  else if(nhacPhong||(/Cục 2|Cục Thống kê/i.test(d.noiNhan||"")&&yeuCau&&xep.length&&xep[0][1].s>=2)){vai="XLC";lyDo.push(nhacPhong?"Văn bản nêu đích danh "+cfg.donVi:"Gửi Cục 2, nội dung thuộc mảng "+tenMang(mang)+" của phòng");}
  else if(yeuCau&&(/các đơn vị|thủ trưởng các đơn vị/i.test(d.noiNhan||"")||/đề nghị các (phòng|đơn vị)/i.test(txt))){vai="XLC";lyDo.push("Yêu cầu chung các đơn vị; phòng tham mưu phần việc thuộc mảng "+tenMang(mang));}
  else if(yeuCau){vai="PH";lyDo.push("Có yêu cầu nhưng không nêu đích danh phòng: đề xuất phối hợp");}
  else {vai="DB";lyDo.push("Không có yêu cầu thực hiện");}
  if(d.khan)lyDo.push("Độ khẩn: "+d.khan);
  const tin=Math.min(1,.45+(xep.length?Math.min(xep[0][1].s,6)/12:0)+(nhacPhong?.15:0)-(xep[1]&&xep[1][1].s===xep[0][1].s?.2:0));
  return {vai,mang,diem,lyDo,tin:Math.round(Math.min(tin,.95)*100)/100};}
const tenMang=id=>((CFG.mang.find(m=>m.id===id))||{ten:"—"}).ten;

/* ---------- ĐỀ XUẤT ---------- */
function deXuat(vb,cfg,viecDangMo){const p=vb.pl,d=vb.kq;
  if(p.vai==="MAT")return {chuTri:"",phoiHop:"",han:"",loiGiao:"Trưởng phòng xử lý trực tiếp theo quy định về bảo vệ bí mật nhà nước.",kpi:"",diem:0,cot:""};
  if(p.vai==="DB")return {chuTri:"",phoiHop:"",han:"",loiGiao:"Để biết. Lưu hồ sơ, không tạo công việc.",kpi:"",diem:0,cot:""};
  const m=cfg.mang.find(x=>x.id===p.mang)||cfg.mang[cfg.mang.length-1];
  const tai=id=>viecDangMo.filter(v=>v.chuTri===id).length;
  const ung=cfg.canBo.filter(c=>c.mang.includes(m.id)).sort((a,b)=>tai(a.id)-tai(b.id));
  const chu=ung[0]||cfg.canBo[0],ph=ung[1];
  let han=congLV(homNay(),cfg.hanMacDinh);const ly=["Hạn mặc định "+cfg.hanMacDinh+" ngày làm việc (Điều 21 Quy chế Cục)"];
  if(d.khan){han=congLV(homNay(),Math.min(cfg.hanKhan,1));ly.length=0;ly.push("Văn bản khẩn: hạn 01 ngày làm việc");}
  if(d.hanVB){const h2=d.hanVB<=homNay()?homNay():congLV(d.hanVB,-cfg.hanTruocVB);if(h2<han){han=h2<homNay()?homNay():h2;ly.length=0;ly.push("Văn bản yêu cầu trước "+ngayVN(d.hanVB)+": phòng hoàn thành trước "+cfg.hanTruocVB+" ngày làm việc để kịp trình");}}
  const viec=p.vai==="PH"?"phối hợp":"chủ trì";
  const ty=d.trichYeu?d.trichYeu.charAt(0).toLowerCase()+d.trichYeu.slice(1):"nội dung văn bản";
  const loiGiao="Giao đồng chí "+chu.ten+" "+viec+" nghiên cứu, tham mưu xử lý văn bản số "+(d.so||vb.so)+" của "+vb.coQuan+" về việc "+ty+(ph?"; đồng chí "+ph.ten+" phối hợp":"")+". Báo cáo Trưởng phòng trước ngày "+ngayVN(han)+".";
  return {chuTri:chu.id,phoiHop:ph?ph.id:"",han,lyDoHan:ly.join("; "),loiGiao,kpi:m.kpi,diem:p.vai==="PH"?Math.round(m.diem/2):m.diem,cot:m.cot,tai:ung.map(c=>c.ten+": "+tai(c.id)+" việc đang mở").join("; ")};}
