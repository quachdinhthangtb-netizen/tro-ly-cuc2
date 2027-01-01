/* ================= TIỆN ÍCH, NGÀY LÀM VIỆC ================= */
const $=id=>document.getElementById(id);
const es=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const khoa=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const ngayVN=s=>{if(!s)return"—";const [y,m,d]=s.slice(0,10).split("-");return d+"/"+m+"/"+y;};
const gio=t=>{const d=new Date(t);return pad(d.getHours())+":"+pad(d.getMinutes())+":"+pad(d.getSeconds());};
function bao(t,ms,kieu){document.querySelectorAll("body>.toast").forEach(x=>x.remove());const e=document.createElement("div");e.className="toast"+(kieu?" "+kieu:"");e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),ms||2800);}
const NGHI=new Set(["2026-01-01","2026-04-27","2026-04-30","2026-05-01","2026-09-02","2027-01-01","2027-02-04","2027-02-05","2027-02-08","2027-02-09","2027-02-10","2027-04-16","2027-04-30","2027-05-03","2027-09-02","2027-09-03"]);/* 2027: Tết, Quốc khánh theo Thông báo 11483/TB-BNV ngày 09/10/2026 */
for(let d=new Date(2026,1,14);d<=new Date(2026,1,22);d.setDate(d.getDate()+1))NGHI.add(khoa(d));
const laNgayLV=d=>d.getDay()%6!==0&&!NGHI.has(khoa(d));
/* cộng (trừ) n ngày làm việc kể từ ngày s (yyyy-mm-dd) */
function congLV(s,n){const d=new Date(s+"T00:00");const b=n<0?-1:1;let c=Math.abs(n);while(c>0){d.setDate(d.getDate()+b);if(laNgayLV(d))c--;}return khoa(d);}
const homNay=()=>khoa(new Date());
function vnNgay(s){const [y,m,d]=s.split("-");return "ngày "+d+" tháng "+m+" năm "+y;}
const boDau=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();

/* ================= CẤU HÌNH MẶC ĐỊNH =================
   Theo video: Phòng Cơ yếu, Cục 2. Tên người, mảng, điểm KPI là ví dụ, sửa ở trang Cấu hình. */
function CFG_GOC(){return {
  donVi:"Phòng Công nghệ thông tin",tenGoi:["phòng công nghệ thông tin","phòng cntt"],toi:{ten:"",donVi:"Phòng Công nghệ thông tin",kyHieu:"CNTT",sdt:""},tuBamTao:false,coQuan:"Cục Thống kê tội phạm và chuyển đổi số (Cục 2)",
  bangQLCV:"Công tác Phòng Cơ yếu tháng",hanMacDinh:5,hanTruocVB:2,hanKhan:2,
  truongPhong:{id:"tp",ten:"Trần Quốc Hưng",chucVu:"Trưởng phòng"},
  canBo:[
    {id:"ptp",ten:"Nguyễn Thị Mai",chucVu:"Phó Trưởng phòng",mang:["TNV","HC"]},
    {id:"cb1",ten:"Lê Văn Tùng",chucVu:"Kỹ sư",mang:["CKS","TBM"]},
    {id:"cb2",ten:"Phạm Thu Trang",chucVu:"Kỹ sư",mang:["CKS","PM"]},
    {id:"cb3",ten:"Đỗ Minh Quân",chucVu:"Kỹ sư",mang:["DT","ANM"]},
    {id:"cb4",ten:"Vũ Hoàng Nam",chucVu:"Kỹ sư",mang:["ANM","TBM"]},
    {id:"cb5",ten:"Bùi Thị Thảo",chucVu:"Chuyên viên",mang:["PM","HC"]}],
  mang:[
    {id:"CKS",ten:"Chữ ký số chuyên dùng",cot:"Chữ ký số công vụ",kpi:"Mục 1.1 · Cấp, quản lý chứng thư số",diem:40,tuKhoa:["chữ ký số","chứng thư số","chứng thư","ký số","usb token","token","thiết bị ký số","thu hồi chứng thư"]},
    {id:"TBM",ten:"Thiết bị, mật mã",cot:"Thiết bị mật mã",kpi:"Mục 1.2 · Quản lý thiết bị mật mã",diem:40,tuKhoa:["mật mã","dc-02","thiết bị bảo mật","khóa mã","mã hóa","thiết bị cơ yếu","khôi phục thiết bị"]},
    {id:"DT",ten:"Đường truyền chuyên dùng",cot:"Đường truyền",kpi:"Mục 2.1 · Bảo đảm đường truyền",diem:30,tuKhoa:["đường truyền","mạng dùng riêng","truyền số liệu","mất kết nối","kết nối mạng","cáp quang","vpn"]},
    {id:"ANM",ten:"An toàn, an ninh mạng",cot:"An ninh mạng",kpi:"Mục 2.2 · An toàn thông tin",diem:30,tuKhoa:["an ninh mạng","an toàn thông tin","mã độc","tấn công","lỗ hổng","sự cố an toàn","giám sát","lừa đảo","thư giả mạo"]},
    {id:"PM",ten:"Phần mềm QLVB, hệ thống",cot:"Phần mềm QLVB",kpi:"Mục 3.1 · Vận hành phần mềm",diem:20,tuKhoa:["phần mềm","quản lý văn bản","qlvb","tài khoản","nâng cấp","phiên bản","tích hợp"]},
    {id:"TNV",ten:"Trực nghiệp vụ",cot:"Trực nghiệp vụ",kpi:"Mục 4.1 · Trực nghiệp vụ",diem:10,tuKhoa:["lịch trực","ca trực","trực nghiệp vụ","trực tết","nghỉ lễ","tết nguyên đán"]},
    {id:"HC",ten:"Hành chính, tổng hợp",cot:"Công tác chung",kpi:"Mục 5.1 · Công tác chung",diem:10,tuKhoa:["báo cáo","thống kê","kế hoạch công tác","thi đua","tập huấn","đào tạo","giao ban","số liệu"]}],
  ketNoi:{qlvb:"",qlcv:"",ai:"",cheDo:"quytac"}
};}

/* ================= VĂN BẢN MẪU (giả) ================= */
function VB_MAU(){const h=homNay(),n=k=>congLV(h,k),dd=s=>{const [y,m,d]=s.split("-");return d+"/"+m+"/"+y;};
  const dau=(cq,cqCon,so,noi,ngay,loai,ty)=>cq+"\n"+cqCon+"\nSố: "+so+"\n"+(ty?"V/v "+ty+"\n":"")+"CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc\n"+noi+", "+vnNgay(ngay)+(loai?"\n"+loai:"");
  return [
  {so:"1294/VKS-VP",coQuan:"VKSND thành phố Hải Phòng",tep:["1294-VKS-VP.pdf"],
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","VIỆN KIỂM SÁT NHÂN DÂN THÀNH PHỐ HẢI PHÒNG","1294/VKS-VP","Hải Phòng",n(-1),"","đề nghị cấp chữ ký số cho cán bộ mới")+
   "\nKính gửi: Cục Thống kê tội phạm và chuyển đổi số (Cục 2)\nThực hiện kế hoạch kiện toàn tổ chức bộ máy, Viện kiểm sát nhân dân thành phố Hải Phòng đã tiếp nhận 03 công chức mới. Để bảo đảm việc ký số văn bản trên phần mềm quản lý văn bản, Viện kiểm sát nhân dân thành phố Hải Phòng đề nghị Cục 2 cấp mới 03 chứng thư số và thiết bị USB token cho các đồng chí có tên trong danh sách kèm theo; đồng thời thu hồi chứng thư số của 01 đồng chí đã nghỉ hưu.\nĐề nghị Cục 2 xem xét, giải quyết trước ngày "+dd(n(8))+".\nTrân trọng./."},
  {so:"2258/VP-TH",coQuan:"Văn phòng VKSND tối cao",tep:["2258-VP-TH.pdf","Mau-lich-truc.docx"],
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","VĂN PHÒNG","2258/VP-TH","Hà Nội",n(-1),"","xây dựng lịch trực nghiệp vụ dịp Tết Nguyên đán Đinh Mùi 2027")+
   "\nKính gửi: Thủ trưởng các đơn vị thuộc VKSND tối cao\nĐể bảo đảm công tác thường trực, xử lý kịp thời các tình huống phát sinh trong dịp nghỉ Tết Nguyên đán Đinh Mùi 2027, Văn phòng đề nghị các đơn vị xây dựng lịch trực nghiệp vụ, trực bảo đảm thông tin liên lạc, ca trực bảo đảm hệ thống mạng dùng riêng và gửi về Văn phòng trước ngày "+dd(n(12))+" để tổng hợp, báo cáo lãnh đạo Viện.\nTrân trọng./."},
  {so:"115/VKS-V14",coQuan:"VKSND tỉnh Nghệ An",tep:["115-VKS.pdf"],khan:"Khẩn",
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","VIỆN KIỂM SÁT NHÂN DÂN TỈNH NGHỆ AN","115/VKS-V14","Nghệ An",h,"","sự cố đường truyền số liệu chuyên dùng")+"\nKHẨN"+
   "\nKính gửi: Cục Thống kê tội phạm và chuyển đổi số (Cục 2)\nTừ 08 giờ 30 ngày "+dd(h)+", đường truyền số liệu chuyên dùng kết nối từ Viện kiểm sát nhân dân tỉnh Nghệ An với VKSND tối cao bị mất kết nối, không gửi nhận được văn bản trên phần mềm quản lý văn bản. Đề nghị Cục 2 (Phòng Cơ yếu) chủ trì phối hợp đơn vị cung cấp dịch vụ kiểm tra, khắc phục sự cố trong ngày.\nTrân trọng./."},
  {so:"283/TB-TT",coQuan:"Trung tâm Công nghệ và Dữ liệu số",tep:["283-TB-TT.pdf"],
   noiDung:dau("CỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ","TRUNG TÂM CÔNG NGHỆ VÀ DỮ LIỆU SỐ","283/TB-TT","Hà Nội",n(-1),"THÔNG BÁO","")+
   "\nKế hoạch nâng cấp phần mềm quản lý văn bản phiên bản 4.2\nTrung tâm Công nghệ và Dữ liệu số thông báo kế hoạch nâng cấp phần mềm quản lý văn bản lên phiên bản 4.2 vào ngày "+dd(n(6))+". Phiên bản mới thay đổi cách tích hợp ký số. Đề nghị Phòng Cơ yếu phối hợp kiểm tra tích hợp chữ ký số chuyên dùng trên môi trường thử nghiệm, có ý kiến trước ngày "+dd(n(4))+".\nTrân trọng./."},
  {so:"74/TB-C2",coQuan:"Cục 2",tep:["74-TB-C2.pdf"],
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","CỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ","74/TB-C2","Hà Nội",n(-1),"THÔNG BÁO","")+
   "\nKết luận của Cục trưởng tại cuộc họp giao ban tháng 11\nNgày "+dd(n(-2))+", Cục trưởng chủ trì họp giao ban đánh giá kết quả công tác tháng 11. Cục trưởng ghi nhận các đơn vị đã hoàn thành chỉ tiêu thống kê, bảo đảm vận hành ổn định hệ thống. Thông báo này gửi các đơn vị thuộc Cục để biết.\nTrân trọng./."},
  {so:"1529/VKS-VP",coQuan:"VKSND tỉnh Đồng Nai",tep:["1529-VKS-VP.pdf"],
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","VIỆN KIỂM SÁT NHÂN DÂN TỈNH ĐỒNG NAI","1529/VKS-VP","Đồng Nai",h,"","khôi phục thiết bị DC-02")+
   "\nKính gửi: Cục Thống kê tội phạm và chuyển đổi số (Cục 2)\nThiết bị bảo mật DC-02 tại Văn phòng Viện kiểm sát nhân dân tỉnh Đồng Nai bị lỗi khóa mã sau khi mất điện, không thể đăng nhập. Đề nghị Cục 2 hướng dẫn khôi phục thiết bị hoặc cấp lại khóa mã để đơn vị sớm sử dụng.\nTrân trọng./."},
  {so:"312/CNTT",coQuan:"Phòng Công nghệ thông tin",tep:["312-CNTT.docx","Du-thao-quy-che-ATTT.docx"],
   noiDung:dau("CỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ","PHÒNG CÔNG NGHỆ THÔNG TIN","312/CNTT","Hà Nội",h,"","góp ý dự thảo Quy chế bảo đảm an toàn thông tin mạng")+
   "\nKính gửi: Phòng Cơ yếu\nPhòng Công nghệ thông tin đang xây dựng dự thảo Quy chế bảo đảm an toàn thông tin mạng trong Ngành. Đề nghị Phòng Cơ yếu nghiên cứu, góp ý các nội dung về mã hóa, chữ ký số, giám sát an toàn thông tin; gửi ý kiến bằng văn bản trước ngày "+dd(n(3))+".\nTrân trọng./."},
  {so:"09/VKS-ATTT",coQuan:"VKSND cấp cao tại Hà Nội",tep:["09-VKS.pdf"],
   noiDung:dau("VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO","VIỆN KIỂM SÁT NHÂN DÂN CẤP CAO TẠI HÀ NỘI","09/VKS-ATTT","Hà Nội",h,"","cảnh báo thư giả mạo phát tán mã độc")+
   "\nKính gửi: Các đơn vị thuộc VKSND tối cao\nThời gian gần đây xuất hiện thư điện tử giả mạo cơ quan cấp trên, đính kèm tệp chứa mã độc. Viện kiểm sát nhân dân cấp cao tại Hà Nội thông báo để các đơn vị biết, lưu ý cán bộ không mở tệp lạ.\nTrân trọng./."},
  {so:"21/C2-M",coQuan:"Cục 2",tep:["21-C2-M.pdf"],mat:true,
   noiDung:"VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO\nCỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ\nSố: 21/C2-M\nMẬT\n(Nội dung văn bản mật không đưa vào trợ lý)"},
  {so:"55/KH-VP",coQuan:"Văn phòng Cục 2",tep:["55-KH-VP.pdf"],
   noiDung:dau("CỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ","VĂN PHÒNG","55/KH-VP","Hà Nội",h,"KẾ HOẠCH","")+
   "\nTổng hợp báo cáo thống kê công tác năm 2026\nĐể phục vụ tổng kết công tác năm 2026, Văn phòng đề nghị các phòng báo cáo số liệu, kết quả thực hiện nhiệm vụ năm 2026 và phương hướng năm 2027; gửi về Văn phòng chậm nhất ngày "+dd(n(10))+".\nTrân trọng./."}
 ];}
