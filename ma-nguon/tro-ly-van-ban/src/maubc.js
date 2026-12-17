/* ===== MẪU BÁO CÁO RIÊNG CỦA TỪNG ĐƠN VỊ =====
   Lấy bố cục từ báo cáo thật của các đơn vị Cục 2 (anh Thắng gửi 16/12/2026: báo cáo tuần tháng 11, báo cáo tháng 10/2026).
   Chỉ lấy tên mục, câu kết, nơi nhận, người ký; không lấy nội dung, số liệu.
   Mỗi mục: k (khóa, giữ ổn định để không mất phần đã sửa), t (tên mục), cap:1 (mục La Mã), trong:1 (chỉ là tiêu đề nhóm),
   lv:3 (mục con kiểu 2.1), sao:1 (dòng "* ..."), dv (báo cáo tổng hợp: lấy số liệu của đơn vị nào),
   tu: phần mềm điền sẵn từ QLCV — "tam" nhiệm vụ trọng tâm, "thuong" việc khác, "tatca" mọi việc, "kySau" việc kỳ tới. */
const bcThang=bc=>+bc.tu.slice(5,7),bcNam=bc=>bc.tu.slice(0,4);
const bcTuDen=bc=>"từ ngày "+ngayVN(bc.tu)+" đến ngày "+ngayVN(bc.den);
const bcPhu=bc=>"(Từ ngày "+ngayVN(bc.tu)+" đến ngày "+ngayVN(bc.den)+")";
/* 6 mục "Công tác khác" theo mẫu chung của Cục */
const khac6=(k,o)=>{o=o||{};return [
  {k:k+"1",t:"1. Công tác quản lý, chỉ đạo, điều hành"},
  {k:k+"2",t:"2. Công tác tham mưu, tổng hợp",tu:o.tm,dv:o.dv2},
  {k:k+"3",t:"3. Công tác kiểm tra, khảo sát, hướng dẫn "+(o.kyThuat?"kỹ thuật":"nghiệp vụ")+", thông báo rút kinh nghiệm"},
  {k:k+"4",t:"4. Công tác xây dựng pháp luật, nghiên cứu khoa học, sơ kết, tổng kết, tập huấn nghiệp vụ, Hội nghị, hội thảo"},
  {k:k+"5",t:o.ngan5?"5. Công tác bảo đảm hoạt động của đơn vị; những đề xuất, kiến nghị":"5. Công tác bảo đảm hoạt động của đơn vị (Công tác tổ chức cán bộ, công tác thi đua, khen thưởng, tài chính…); những đề xuất, kiến nghị"},
  {k:k+"6",t:"6. Công tác phối hợp",nghieng:o.khongNgoai?"":" (với các đơn vị ngoài Cục)"}];};
const NN_QUE_ANH=["- Văn phòng Cục 2 (để b/c);","- Đ/c Trần Thị Quế Anh, P.Cục trưởng (để b/c);"];
const MAU_DV={
 "Phòng Công nghệ thông tin":{
  tuan:{ten:"Báo cáo tuần của Phòng Công nghệ thông tin",dau:"donvi",so:"/BC",dem:false,/* theo báo cáo 02-16/12/2026: không câu đếm việc, chia nhóm, phần I chỉ việc đã hoàn thành */
   tieu:()=>["Kết quả công tác tuần và nhiệm vụ trọng tâm tuần tiếp theo"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC TUẦN",cap:1,trong:1},
    {k:"I1",t:"1. Thực hiện các nhiệm vụ trọng tâm",tu:"tam",chiXong:1,nhom:"cha"},
    {k:"I2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",tu:"thuong",chiXong:1,nhom:"chude"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,giu:1},
    {k:"III",t:"III. NHIỆM VỤ TRỌNG TÂM TUẦN TIẾP THEO",cap:1,trong:1},
    {k:"III1",t:"1. Thực hiện các nhiệm vụ trọng tâm",tu:"kySauTam",tiepCon:1},
    {k:"III2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",tu:"kySauThuong",tiepCon:1},
    {k:"III3",t:"3. Công tác khác",giu:1}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng công tác tuần tiếp theo của Phòng Công nghệ thông tin gửi Lãnh đạo Cục, Văn phòng Cục 2 để tổng hợp chung./.",
   ky:()=>["TRƯỞNG PHÒNG"],nguoiKy:"Nguyễn Thị Định",noiNhan:["- Lãnh đạo Cục (để b/c);","- Văn phòng Cục 2 (để t/h);","- Lưu: VT, CNTT."]},
  thangDV:{ten:"Báo cáo tháng của Phòng Công nghệ thông tin",dau:"donvi",so:"/BC",dem:false,
   tieu:bc=>{const s=thangSau(bc);return ["Kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc)+" và nhiệm vụ trọng tâm tháng "+s.t+"/"+s.n];},phu:bcPhu,
   muc:[{k:"I",t:bc=>"I. KẾT QUẢ CÔNG TÁC THÁNG "+bcThang(bc)+"/"+bcNam(bc),cap:1,trong:1},
    {k:"I1",t:"1. Thực hiện các nhiệm vụ trọng tâm",tu:"tam",chiXong:1,nhom:"cha"},
    {k:"I2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",tu:"thuong",chiXong:1,nhom:"chude"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},
    {k:"IIa",t:"Công tác Đảng"},{k:"IIb",t:"Công tác tổ chức, văn phòng"},
    {k:"III",t:bc=>{const s=thangSau(bc);return "III. NHIỆM VỤ TRỌNG TÂM THÁNG "+s.t+"/"+s.n;},cap:1,trong:1},
    {k:"III1",t:"1. Thực hiện các nhiệm vụ trọng tâm",tu:"kySauTam",tiepCon:1},
    {k:"III2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",tu:"kySauThuong",tiepCon:1},
    {k:"III3",t:"3. Công tác khác"}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng công tác tháng tiếp theo của Phòng Công nghệ thông tin gửi Lãnh đạo Cục, Văn phòng Cục 2 để tổng hợp chung./.",
   ky:()=>["TRƯỞNG PHÒNG"],nguoiKy:"Nguyễn Thị Định",noiNhan:["- Lãnh đạo Cục (để b/c);","- Văn phòng Cục 2 (để t/h);","- Lưu: VT, CNTT."]}},
 "Phòng Cơ yếu":{
  tuan:{ten:"Báo cáo tuần của Phòng Cơ yếu",dau:"donvi",so:"/BC-CY",
   tieu:bc=>["Kết quả công tác từ "+ngayVN(bc.tu).slice(0,5)+" đến "+ngayVN(bc.den)],
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC",cap:1,trong:1},
    {k:"I1",t:"1. Công tác tham mưu, tổng hợp",tu:"tatca"},
    {k:"I2",t:"2. Công tác chuyên môn cơ yếu",trong:1},
    {k:"I21",t:"2.1. Thực hiện công tác mã, dịch điện mật",lv:3},
    {k:"I22",t:"2.2. Công tác quản lý, vận hành trang thiết bị cơ yếu",lv:3},
    {k:"I23",t:"2.3. Thực hiện giải pháp bảo mật Nền tảng Quản lý án hình sự (QLAHS)",lv:3},
    {k:"I24",t:"2.4. Thực hiện các nhiệm vụ quản lý chữ ký số công vụ",lv:3},
    {k:"I25",t:"2.5. Thực hiện nhiệm vụ quản lý phần mềm Quản lý văn bản trong ngành KSND",lv:3},
    {k:"II",t:"II. NHIỆM VỤ CÔNG TÁC TUẦN TỚI",cap:1,tu:"kySau"}],
   ket:()=>"Trên đây là kết quả công tác tuần và nhiệm vụ công tác tuần tới, Phòng Cơ yếu kính gửi Văn phòng Cục để tổng hợp chung./.",
   ky:()=>["KT. TRƯỞNG PHÒNG","PHÓ TRƯỞNG PHÒNG"],nguoiKy:"Vũ Thị Bích Liên",noiNhan:[...NN_QUE_ANH,"- Lưu: CY."]},
  thangDV:{ten:"Báo cáo tháng của Phòng Cơ yếu",dau:"donvi",so:"/BC-CY",
   tieu:bc=>["Kết quả công tác tháng "+bcThang(bc)+" năm "+bcNam(bc)],
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC CƠ YẾU",cap:1,trong:1},
    {k:"I1",t:"1. Công tác mã dịch"},{k:"I2",t:"2. Công tác quản lý trang thiết bị cơ yếu"},
    {k:"I3",t:"3. Hoạt động hỗ trợ vận hành nền tảng Quản lý án hình sự"},{k:"I4",t:"4. Hoạt động quản lý chứng thư số, chữ ký số"},
    {k:"I5",t:"5. Công tác quản trị, vận hành Phần mềm Quản lý văn bản"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II",{tm:"tatca"}),
    {k:"III",t:"III. NHỮNG KẾT QUẢ NỔI BẬT",cap:1},
    {k:"IV",t:"IV. KHÓ KHĂN, TỒN TẠI VÀ NGUYÊN NHÂN",cap:1,trong:1},{k:"IV1",t:"1. Khó khăn, tồn tại"},{k:"IV2",t:"2. Nguyên nhân"},
    {k:"V",t:bc=>{const s=thangSau(bc);return "V. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM THÁNG "+s.t+"/"+s.n;},cap:1,tu:"kySau"}],
   ket:bc=>{const s=thangSau(bc);return "Trên đây là kết quả công tác tháng "+bcThang(bc)+" và nhiệm vụ công tác trọng tâm tháng "+s.t+" năm "+s.n+" của Phòng Cơ yếu. Phòng kính gửi Văn phòng Cục tổng hợp chung./.";},
   ky:()=>["KT. TRƯỞNG PHÒNG","PHÓ TRƯỞNG PHÒNG"],nguoiKy:"Vũ Thị Bích Liên",noiNhan:[...NN_QUE_ANH,"- Lưu: CY."]}},
 "Phòng Thống kê và Quản lý án":{
  tuan:{ten:"Báo cáo tuần của Phòng Thống kê và Quản lý án",dau:"donvi",so:"/BC",
   tieu:()=>["Công tác thống kê"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC THỐNG KÊ",cap:1,tu:"tatca"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II"),
    {k:"III",t:"III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM KỲ BÁO CÁO TỚI",cap:1,tu:"kySau"}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng công tác tuần tiếp theo của Phòng Thống kê và Quản lý án, gửi Văn phòng Cục 2 để tổng hợp chung./.",
   ky:()=>["TRƯỞNG PHÒNG"],nguoiKy:"Trần Văn Tuân",noiNhan:[...NN_QUE_ANH,"- Lưu: TKQLA."]},
  thangDV:{ten:"Báo cáo tháng của Phòng Thống kê và Quản lý án",dau:"donvi",so:"/BC",
   tieu:bc=>{const s=thangSau(bc);return ["Kết quả công tác thống kê tháng "+bcThang(bc)+"/"+bcNam(bc),"và phương hướng tháng "+s.t+"/"+s.n];},
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC THỐNG KÊ",cap:1,tu:"tatca"},
    {k:"II",t:"II. TIẾN ĐỘ THỰC HIỆN CÁC NHIỆM VỤ ĐƯỢC GIAO TRONG CÁC THÔNG BÁO KẾT LUẬN CỦA LÃNH ĐẠO VKSND TỐI CAO",cap:1},
    {k:"III",t:"III. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("III"),
    {k:"IV",t:bc=>{const s=thangSau(bc);return "IV. PHƯƠNG HƯỚNG CÔNG TÁC TRỌNG TÂM THÁNG "+s.t+"/"+s.n;},cap:1,tu:"kySau"}],
   ket:bc=>{const s=thangSau(bc);return "Trên đây là Báo cáo kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc)+" và phương hướng công tác trọng tâm tháng "+s.t+"/"+s.n+" của Phòng Thống kê và Quản lý án, gửi Văn phòng Cục 2 để tổng hợp chung./.";},
   ky:()=>["TRƯỞNG PHÒNG"],nguoiKy:"Trần Văn Tuân",noiNhan:[...NN_QUE_ANH,"- Lưu: TKQLA."]}},
 "Trung tâm Công nghệ và Dữ liệu số":{
  tuan:{ten:"Báo cáo tuần của Trung tâm Công nghệ và Dữ liệu số",dau:"donvi",so:"/BC-TTCNDLS",
   tieu:()=>["Công tác Trung tâm Công nghệ và Dữ liệu số"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC",cap:1,tu:"tatca"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II",{kyThuat:1,ngan5:1}),
    {k:"III",t:"III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM KỲ BÁO CÁO TỚI",cap:1,tu:"kySau"}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng công tác tuần tiếp theo của Trung tâm Công nghệ và Dữ liệu số, gửi Văn phòng Cục để tổng hợp chung./.",
   ky:()=>["GIÁM ĐỐC TRUNG TÂM"],nguoiKy:"Lê Đức Anh",noiNhan:["- Văn phòng Cục (để b/c);","- Đ/c Vũ Tuấn Anh, P.Cục trưởng (để b/c);","- Lưu: TTCNDLS."]},
  thangDV:{ten:"Báo cáo tháng của Trung tâm Công nghệ và Dữ liệu số",dau:"donvi",so:"/BC-TTCNDLS",
   tieu:()=>["Công tác Trung tâm Công nghệ và Dữ liệu số"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC",cap:1,tu:"tatca"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II",{kyThuat:1,ngan5:1}),
    {k:"III",t:"III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM KỲ BÁO CÁO TỚI",cap:1,tu:"kySau"}],
   ket:bc=>{const s=thangSau(bc);return "Trên đây là kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc)+" và phương hướng công tác tháng "+s.t+"/"+s.n+" của Trung tâm Công nghệ và Dữ liệu số, gửi Văn phòng Cục để tổng hợp chung./.";},
   ky:()=>["GIÁM ĐỐC TRUNG TÂM"],nguoiKy:"Lê Đức Anh",noiNhan:["- Văn phòng Cục (để b/c);","- Đ/c Vũ Tuấn Anh, P.Cục trưởng (để b/c);","- Lưu: TTCNDLS."]}},
 "Tổ quản lý án":{
  tuan:{ten:"Báo cáo tuần của Tổ Quản lý án",dau:"donvi",so:"/BC",
   tieu:()=>["Công tác tuần của Tổ Quản lý án"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ THỰC HIỆN NHIỆM VỤ CHUYÊN MÔN",cap:1,tu:"tatca"},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II",{khongNgoai:1}),
    {k:"III",t:bc=>{const s=kySau(bc);return "III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM TỪ NGÀY "+ngayVN(s.tu)+" ĐẾN NGÀY "+ngayVN(s.den);},cap:1,tu:"kySau"}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng, nhiệm vụ công tác tuần tiếp theo của Tổ Quản lý án, gửi Văn phòng Cục 2 để tổng hợp chung./.",
   ky:()=>["TM. TỔ QUẢN LÝ ÁN","TỔ TRƯỞNG"],nguoiKy:"Lê Thanh Nghị",noiNhan:["- Văn phòng Cục 2;","- Đ/c Lưu Văn Hưng, PCT Cục 2;","- Lưu: TQLA."]},
  /* báo cáo tháng về nền tảng QLAHS do Cục trưởng ký gửi Lãnh đạo VKSND tối cao */
  thangDV:{ten:"Báo cáo tháng về nền tảng Quản lý án hình sự",dau:"cuc",
   tieu:bc=>{const s=thangSau(bc);return ["Kết quả công tác tháng "+bcThang(bc)+" và kế hoạch tháng "+s.t+"/"+s.n+" của","nền tảng Quản lý án hình sự ngành Kiểm sát nhân dân"];},
   muc:[{k:"I1",t:bc=>"1. Kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc),tu:"tatca"},
    {k:"I2",t:bc=>{const s=thangSau(bc);return "2. Kế hoạch công tác tháng "+s.t+"/"+s.n;},tu:"kySau"},
    {k:"I3",t:"3. Kiến nghị, đề xuất"}],
   ket:bc=>{const s=thangSau(bc);return "Trên đây là Báo cáo kết quả xây dựng nền tảng QLAHS trong tháng "+bcThang(bc)+" và Kế hoạch triển khai thực hiện trong tháng "+s.t+"/"+s.n+", Cục 2 trân trọng kính báo cáo Viện trưởng VKSND tối cao./.";},
   ky:()=>["CỤC TRƯỞNG"],nguoiKy:"Hoàng Minh Tiến",
   noiNhan:["- Đ/c Viện trưởng VKSND tối cao (để b/c);","- Các đ/c Phó Viện trưởng VKSND tối cao (để b/c);","- Các đ/c BCĐ xây dựng nền tảng QLAHS (để b/c);","- VKSND tỉnh, thành phố;","- Cục 2: Cục trưởng, PCT Lưu Văn Hưng, Tổ QLA;","- Lưu: VT C2."]}},
 /* Văn phòng: báo cáo tuần là báo cáo tuần của Cục (tổng hợp các đơn vị) gửi Văn phòng VKSND tối cao */
 "Văn phòng Cục 2":{
  tuan:{ten:"Báo cáo tuần của Cục 2",dau:"cuc",
   tieu:()=>["Công tác tuần của Cục Thống kê tội phạm và chuyển đổi số"],phu:bcPhu,
   muc:[{k:"I",t:"I. KẾT QUẢ CÔNG TÁC THỐNG KÊ, QUẢN LÝ ÁN, CÔNG NGHỆ THÔNG TIN VÀ CƠ YẾU",cap:1,trong:1},
    {k:"I1",t:"1. Công tác thống kê, quản lý án",trong:1},
    {k:"I1a",t:"* Công tác thống kê",sao:1,dv:["Phòng Thống kê và Quản lý án"]},
    {k:"I1b",t:"* Công tác quản lý án hình sự",sao:1,dv:["Tổ quản lý án"]},
    {k:"I2",t:"2. Công tác công nghệ thông tin, chuyển đổi số",trong:1},
    {k:"I2a",t:"* Công tác công nghệ thông tin, chuyển đổi số",sao:1,dv:["Phòng Công nghệ thông tin"]},
    {k:"I2b",t:"* Hoạt động của Trung tâm Công nghệ và Dữ liệu số",sao:1,dv:["Trung tâm Công nghệ và Dữ liệu số"]},
    {k:"I3",t:"3. Công tác cơ yếu",dv:["Phòng Cơ yếu"]},
    {k:"II",t:"II. CÔNG TÁC KHÁC",cap:1,trong:1},...khac6("II",{dv2:["Văn phòng Cục 2"],ngan5:1,khongNgoai:1}),
    {k:"III",t:"III. NHIỆM VỤ CÔNG TÁC TRỌNG TÂM KỲ BÁO CÁO TỚI",cap:1,trong:1},
    {k:"III1",t:"1. Công tác thống kê và quản lý án"},{k:"III2",t:"2. Công tác công nghệ thông tin, chuyển đổi số"},
    {k:"III3",t:"3. Công tác cơ yếu"},{k:"III4",t:"4. Công tác khác",tu:"kySau"}],
   ket:bc=>"Trên đây là kết quả công tác "+bcTuDen(bc)+" và phương hướng công tác kỳ tiếp theo, Cục Thống kê tội phạm và chuyển đổi số gửi Văn phòng VKSND tối cao để tổng hợp chung./.",
   ky:()=>["KT. CỤC TRƯỞNG","PHÓ CỤC TRƯỞNG"],nguoiKy:"Lưu Văn Hưng",
   noiNhan:["- Văn phòng VKSND tối cao (P.TMTH);","- Đ/c Cục trưởng (để b/c);","- Các đ/c Phó Cục trưởng (để chỉ đạo);","- Các đơn vị trực thuộc (để t/h);","- Lưu: VT, VP."]},
  thangDV:{ten:"Báo cáo tháng của Văn phòng",dau:"donvi",so:"/BC",
   tieu:bc=>{const s=thangSau(bc);return ["Kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc)+" và phương hướng tháng "+s.t+"/"+s.n];},
   muc:[{k:"I",t:"I. TIẾN ĐỘ THỰC HIỆN CÁC NHIỆM VỤ ĐƯỢC GIAO TRONG CÁC THÔNG BÁO KẾT LUẬN CỦA LÃNH ĐẠO VKSND TỐI CAO",cap:1},
    {k:"II",t:"II. CÔNG TÁC VĂN PHÒNG",cap:1,trong:1},
    {k:"II1",t:"1. Công tác quản lý, chỉ đạo, điều hành"},
    {k:"II2",t:"2. Công tác tham mưu, tổng hợp",dv:["Văn phòng Cục 2"]},
    {k:"II3",t:"3. Công tác kiểm tra, khảo sát, hướng dẫn nghiệp vụ, thông báo rút kinh nghiệm"},
    {k:"II4",t:"4. Công tác xây dựng pháp luật, nghiên cứu khoa học, sơ kết, tổng kết, hội nghị, hội thảo"},
    {k:"II5",t:"5. Công tác bảo đảm hoạt động của đơn vị (Công tác tổ chức cán bộ, công tác thi đua, khen thưởng,…)",trong:1},
    {k:"II5a",t:"* Công tác tổ chức cán bộ",sao:1},{k:"II5b",t:"* Công tác thi đua khen thưởng",sao:1},{k:"II5c",t:"* Công tác tài chính",sao:1},
    {k:"II6",t:"6. Công tác phối hợp"},
    {k:"III",t:bc=>{const s=thangSau(bc);return "III. PHƯƠNG HƯỚNG CÔNG TÁC TRỌNG TÂM THÁNG "+s.t+"/"+s.n;},cap:1,tu:"kySau"}],
   ket:bc=>{const s=thangSau(bc);return "Trên đây là Báo cáo kết quả công tác tháng "+bcThang(bc)+"/"+bcNam(bc)+" và phương hướng công tác trọng tâm tháng "+s.t+"/"+s.n+" của Văn phòng Cục 2./.";},
   ky:()=>["CHÁNH VĂN PHÒNG"],nguoiKy:"",noiNhan:["- Đồng chí Lưu Văn Hưng, Phó Cục trưởng (để b/c);","- Lưu: VP."]}}};
const mauDV=bc=>(MAU_DV[bc.donVi]||{})[bc.loai]||null;
/* một việc QLCV thành một dòng báo cáo theo lối viết của các phòng: "- Hoàn thành …", "- Tiếp tục …" */
function dongViec(c){let t=String(c.t||c.title||"").trim().replace(/[.;]+$/,"");if(!t)return "";
  const thuong=/^\p{Lu}\p{Ll}/u.test(t)?t[0].toLocaleLowerCase("vi")+t.slice(1):t;
  if(/^(hoàn thành|tiếp tục|đã |đang )/i.test(t))return "- "+t+".";
  return "- "+(c.xong?"Hoàn thành "+thuong:"Tiếp tục "+thuong+(c.qua?" (quá hạn)":c.td?" (đạt "+c.td+"%)":""))+".";}
/* nội dung điền sẵn cho mục có "tu" của mẫu riêng (báo cáo một đơn vị) */
/* nhóm việc công tác CNTT, CĐS theo cách các phòng chia trong báo cáo (thứ tự ưu tiên khi một việc khớp nhiều nhóm) */
const NHOM_CD=[["An toàn thông tin, an ninh mạng",/an toàn thông tin|an ninh mạng|an ninh dữ liệu|bảo mật|cấp độ|tác chiến|mã độc|lỗ hổng|sự cố/i],
  ["Hội nghị, tọa đàm",/hội nghị|tọa đàm|toạ đàm|hội thảo|tham luận|tập huấn/i],
  ["Tham mưu, xây dựng và góp ý văn bản",/góp ý|ý kiến|dự thảo|tham mưu|đôn đốc|ban hành|tờ trình|kế hoạch|hướng dẫn|quy chế|quy định/i],
  ["Triển khai, vận hành hệ thống, phần mềm",/phần mềm|hệ thống|nền tảng|hạ tầng|triển khai|vận hành|cơ sở dữ liệu|thẩm định|dự án|thiết bị|kỹ thuật|dữ liệu/i]];
const NHOM_KHAC="Công tác chuyên môn khác";
const nhomCD=t=>(NHOM_CD.find(([,re])=>re.test(t||""))||[NHOM_KHAC])[0];
/* viết danh sách việc, có tiêu đề nhóm "# ..." (xuất Word: dòng in nghiêng) */
function keNhom(L,a,cachNhom,dong){if(!cachNhom){a.forEach(c=>{const z=dong(c);if(z)L.push(z);});return;}
  const g=new Map();a.forEach(c=>{const k=cachNhom==="cha"?(c.cha||""):nhomCD(c.t||c.title);if(!g.has(k))g.set(k,[]);g.get(k).push(c);});
  const thuTu=cachNhom==="chude"?[...NHOM_CD.map(x=>x[0]),NHOM_KHAC]:[...g.keys()].sort((x,y)=>(x?0:1)-(y?0:1));
  thuTu.filter(k=>g.has(k)).forEach(k=>{if(k&&(g.size>1||cachNhom==="cha"))L.push("# "+k);g.get(k).forEach(c=>{const z=dong(c);if(z)L.push(z);});});}
const dongTiep=c=>{let t=String(c.t||c.title||"").trim().replace(/[.;]+$/,"");if(!t)return "";if(/^(tiếp tục|hoàn thành)/i.test(t))return "- "+t+".";
  return "- Tiếp tục "+(/^\p{Lu}\p{Ll}/u.test(t)?t[0].toLocaleLowerCase("vi")+t.slice(1):t)+".";};
/* nội dung điền sẵn cho mục có "tu" của mẫu riêng (báo cáo một đơn vị) */
function ndMauDV(bc,m){const d=bc.duLieu||{},x=thCua(bc),ds=x?x.ds:[],M=mauDV(bc)||{};const ky=bc.loai==="tuan"?"tuần":"tháng";
  const dauTien=(mucCua(bc).find(z=>/^(tam|thuong|tatca)$/.test(z.tu||""))||{}).k===m.k;const L=[];
  if(dauTien&&M.dem!==false){const so=soTH(bc)||((d.dv||[]).find(r=>r.donVi===tenQLCV(bc.donVi)));
    if(so&&so.tong)L.push("Trong "+ky+", đơn vị thực hiện "+so.tong+" công việc trên phần mềm Quản lý công việc; đã hoàn thành "+so.xong+" công việc (đạt "+pt(so.xong,so.tong)+"%)"+(so.qua?", quá hạn "+so.qua+" công việc":"")+".");}
  const ke=(a,N)=>{if(m.chiXong)a=a.filter(c=>c.xong);const xong=a.filter(c=>c.xong),con=a.filter(c=>!c.xong),b=[...xong,...con].slice(0,N);
    keNhom(L,b,m.nhom,dongViec);if(a.length>N)L.push("- Và "+(a.length-N)+" công việc khác.");};
  const N=m.chiXong?40:15;
  if(m.tu==="tam")ke(ds.filter(c=>c.tam),N);
  else if(m.tu==="thuong")ke(ds.filter(c=>!c.tam),m.chiXong?40:12);
  else if(m.tu==="tatca")ke(ds,N);
  else if(/^kySau/.test(m.tu||"")){const loc=c=>m.tu==="kySauTam"?c.tam:m.tu==="kySauThuong"?!c.tam:true;
    let a=(d.kySau||[]).filter(loc);
    if(m.tiepCon){/* việc trong kỳ chưa hoàn thành: chuyển sang kỳ tới, viết "Tiếp tục …" */const co=new Set(a.map(c=>String(c.title).trim().toLowerCase()));
      ds.filter(c=>!c.xong&&loc(c)).forEach(c=>{const k=String(c.t).trim().toLowerCase();if(!co.has(k)){co.add(k);a.push({title:c.t,han:c.han,tam:c.tam,cha:c.cha});}});
      a.slice(0,20).forEach(c=>{const z=dongTiep(c);if(z)L.push(z);});}
    else a.slice(0,12).forEach(c=>L.push("- "+String(c.title).replace(/[.;]+$/,"")+(c.han?" (hạn "+c.han+")":"")+"."));}
  if(!x&&!L.length&&/^(tam|thuong|tatca)$/.test(m.tu||"")){(d.viec||[]).filter(c=>!m.chiXong||/Hoàn thành/.test(c.trangThai||"")).slice(0,12).forEach(c=>{const z=dongViec({t:c.title,xong:/Hoàn thành/.test(c.trangThai||"")});if(z)L.push(z);});}
  return L.join("\n");}
