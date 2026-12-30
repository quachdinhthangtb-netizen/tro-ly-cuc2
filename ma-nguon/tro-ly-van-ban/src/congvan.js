/* ===== ĐỌC MỘT CÔNG VĂN ĐẾN: ai gửi, đầu mối, nội dung, hạn phúc đáp, ý chính phúc đáp, KPI gợi ý =====
   Đầu vào: chữ trong tệp văn bản (lấy từ QLVB) + thông tin dòng QLVB (số, đơn vị, ngày, hạn, vai).
   Chạy bằng bộ quy tắc trên máy, không gửi nội dung đi đâu. */
const HOA="A-ZĐÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ";
const laChuHoa=s=>s===s.toUpperCase()&&/[A-ZĐ]/.test(boDau(s).toUpperCase())&&s!==s.toLowerCase();
const ngayTuSo=(d,m,y)=>y+"-"+pad(m)+"-"+pad(d);
const isoTuVN=s=>{const m=String(s||"").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?ngayTuSo(m[1],m[2],m[3]):"";};
/* hạn ghi trước ngày văn bản (gõ nhầm năm dịp cuối năm: văn bản 29/12/2026 ghi "trước 08/01/2026") thì hiểu là năm sau, nếu năm sau rơi trong 120 ngày kể từ ngày văn bản */
const hanLuiNam=(h,ngay)=>{if(!h||!ngay||h>=ngay)return h;const n=(+h.slice(0,4)+1)+h.slice(4);return n>=ngay&&(new Date(n)-new Date(ngay))/864e5<=120?n:h;};

function phanTichCV(text,meta){meta=meta||{};const goc=String(text||"").replace(/\r/g,"");
  const dong=goc.split("\n").map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);const kq={canhBao:[]};
  const dau=dong.slice(0,10).join("\n");
  kq.mat=/^(TUYỆT MẬT|TỐI MẬT|MẬT)$/m.test(dau)||(meta.doMat&&meta.doMat!=="Thường");
  if(kq.mat)return kq;
  /* số, ngày: văn bản số hóa trước khi lấy số thường để trống, khi đó lấy theo QLVB */
  const ms=goc.match(/Số:\s*([0-9]+\/[^\s]+)/);kq.so=ms?ms[1]:(meta.soKH||"");
  const mn=goc.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/);kq.ngay=mn?ngayTuSo(mn[1],mn[2],mn[3]):isoTuVN(meta.ngayVB);
  /* cơ quan gửi: các dòng chữ hoa đầu văn bản bên trái */
  const iCH=dong.findIndex(x=>/CỘNG HO[AÀ]/.test(x));const dauTrai=dong.slice(0,iCH>0?iCH:3).filter(laChuHoa);
  kq.coQuan=meta.donVi||dauTrai.slice(-1)[0]||"";kq.coQuanDayDu=dauTrai.join(" ");
  /* trích yếu */
  const iVV=dong.findIndex(x=>/^V\/v\b/i.test(x));let ty="";
  if(iVV>=0){const ds=[dong[iVV].replace(/^V\/v\s*/i,"")];for(let i=iVV+1;i<dong.length&&i<iVV+6;i++){if(/^(Hà Nội|Kính gửi|Độc lập)|,\s*ngày|^Số:/.test(dong[i])||laChuHoa(dong[i]))break;ds.push(dong[i]);}ty=ds.join(" ");}
  else{const lo=goc.match(/^(THÔNG BÁO|KẾ HOẠCH|QUYẾT ĐỊNH|TỜ TRÌNH|BÁO CÁO|GIẤY MỜI|CHỈ THỊ|HƯỚNG DẪN)$/m);if(lo){const i=dong.indexOf(lo[1]);ty=(dong[i+1]||"");}}
  kq.trichYeu=(ty||String(meta.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,"").replace(/^(V\/v|về việc)\s*/i,"")).trim();
  kq.loai=(goc.match(/^(THÔNG BÁO|KẾ HOẠCH|QUYẾT ĐỊNH|TỜ TRÌNH|BÁO CÁO|GIẤY MỜI|CHỈ THỊ|HƯỚNG DẪN)$/m)||[])[1]||meta.loai||"Công văn";
  kq.khan=(goc.match(/^(HỎA TỐC|HOẢ TỐC|THƯỢNG KHẨN|KHẨN)$/m)||[])[1]||(/khẩn|hỏa|hoả/i.test(meta.doKhan||"")?meta.doKhan:"");
  /* kính gửi */
  const iKG=dong.findIndex(x=>/^Kính gửi/i.test(x));kq.kinhGui=iKG>=0?dong[iKG].replace(/^Kính gửi:?\s*/i,""):"";
  /* thân văn bản: từ sau Kính gửi đến Nơi nhận, nối các dòng bị ngắt */
  const iNN=dong.findIndex(x=>/^Nơi nhận/i.test(x));
  const than=dong.slice(iKG>=0?iKG+1:Math.min(8,dong.length),iNN>0?iNN:dong.length).join(" ").replace(/\s+/g," ").replace(/\.\/\.\s*$/,".");
  kq.than=than;kq.soTu=than.split(" ").filter(Boolean).length;
  const cau=than.split(new RegExp("(?<=[.;])\\s+(?=["+HOA+"])")).map(x=>x.trim()).filter(x=>x.length>15);
  /* căn cứ */
  kq.canCu=[];cau.filter(c=>/^Căn cứ|^Thực hiện|^Theo/i.test(c)).forEach(c=>{
    const m=c.match(/(Công văn|Quyết định|Kế hoạch|Thông báo|Tờ trình|Báo cáo|Chỉ thị|Hướng dẫn)\s+số\s+([0-9]+\/[^\s,]+)(?:\s+ngày\s+(\d{1,2}\/\d{1,2}\/\d{4}))?(?:\s+của\s+(.+?))?(?:\s+(?:về việc|v\/v)\s+(.+?))?[.;]?$/i);
    kq.canCu.push(m?{loai:m[1],so:m[2],ngay:isoTuVN(m[3]),cua:(m[4]||"").replace(/\s*\(.*?\)\s*/g," ").trim(),veViec:(m[5]||"").replace(/[.;]$/,""),cuaCuc2:/C2-|Cục Thống kê tội phạm/i.test(c),cau:c}:{cau:c});});
  /* yêu cầu chính */
  kq.yeuCau=cau.filter(c=>/đề nghị|yêu cầu|kính mời|trân trọng mời|đề xuất/i.test(c)&&!/^Căn cứ/i.test(c));
  /* đầu mối liên hệ */
  const md=than.match(/(?:đồng chí|đ\/c|bà|ông)\s+([A-ZĐÀ-Ỹ][^(),;:]{3,40}?)\s*(?:\(|,|-)\s*(?:số điện thoại|SĐT|điện thoại|ĐT|số ĐT|di động)\s*:?\s*([0-9][0-9.\sx]{7,14}[0-9x])/i);
  kq.dauMoi=md?{ten:md[1].trim(),sdt:md[2].replace(/\s/g,"")}:null;
  const mg=than.match(/gửi về\s+(.+?)(?=\s+qua\s|\s+trước\s|\s+chậm nhất|[.;,])/i);kq.guiVe=mg?mg[1].trim():"";
  /* hạn phúc đáp */
  const mh=than.match(/(?:trước|chậm nhất|không muộn hơn)\s+(?:ngày\s+)?(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
  kq.hanVB=mh?ngayTuSo(mh[1],mh[2],mh[3]):(/trong ngày/i.test(than)?(isoTuVN(meta.ngayDen)||homNay()):"");
  kq.hanQLVB=isoTuVN(meta.han);kq.hanGhi=kq.hanVB||kq.hanQLVB;kq.han=hanLuiNam(kq.hanGhi,kq.ngay||isoTuVN(meta.ngayVB));
  /* tài liệu kèm theo */
  const mk=than.match(/\(([^()]*kèm theo[^()]*)\)/i)||than.match(/(?:gửi )?kèm theo[^.]*?:\s*([^.]+)/i);kq.kemTheo=mk?mk[1].trim():"";
  /* người ký: sau Nơi nhận, dòng chữ hoa là chức vụ, dòng tên riêng cuối cùng là người ký */
  const sau=iNN>0?dong.slice(iNN+1).filter(x=>!/^[-–•]/.test(x)):[];
  kq.chucVuKy=sau.filter(x=>laChuHoa(x)&&!/:/.test(x)).join(" ").replace(/\s+/g," ");
  kq.nguoiKy=(sau.filter(x=>new RegExp("^["+HOA+"][a-zà-ỹđ]+(\\s+["+HOA+"][a-zà-ỹđ]+){1,4}$").test(x)).slice(-1)[0])||"";
  kq.noiNhan=iNN>0?dong.slice(iNN+1).filter(x=>/^[-–•]/.test(x)).map(x=>x.replace(/^[-–•]\s*/,"").replace(/[;.]$/,"")):[];
  kq.baoCaoLD=kq.noiNhan.filter(x=>/b\/c|báo cáo/i.test(x));
  /* loại yêu cầu */
  const t=than.toLowerCase(),yc=kq.yeuCau.join(" ").toLowerCase()||t;
  kq.loaiYC=/có ý kiến|góp ý|tham gia ý kiến|cho ý kiến|ý kiến bằng văn bản|ý kiến đối với/.test(yc)?"y_kien":
    /kính mời|trân trọng mời|mời đại diện|tham dự/.test(yc)||kq.loai==="Giấy mời"||kq.loai==="GIẤY MỜI"?"moi_hop":
    /cử (cán bộ|đại diện|đồng chí|người)|đăng ký (danh sách|tham)/.test(yc)?"cu_nguoi":
    /cung cấp (thông tin|số liệu|tài liệu|dữ liệu)/.test(yc)?"cung_cap":
    /báo cáo/.test(yc)?"bao_cao":/phối hợp/.test(yc)?"phoi_hop":/đề nghị|yêu cầu/.test(yc)?"thuc_hien":"de_biet";
  kq.vongTruoc=kq.canCu.find(c=>c.cuaCuc2)||null;
  kq.tuVan=(than.match(/(Công ty [^(,.;]+?)(?:\s*\((?:đơn vị tư vấn|sau đây)[^)]*\))/i)||[])[1]||"";
  kq.linhVuc=[["chuyển đổi số",/chuyển đổi số|cđs/],["dự án đầu tư CNTT",/dự án|báo cáo kinh tế kỹ thuật|nghiên cứu khả thi/],["khảo sát",/khảo sát/],["an toàn thông tin",/an toàn thông tin|an ninh mạng|attt/],
    ["dữ liệu",/cơ sở dữ liệu|dữ liệu/],["phần mềm, nền tảng",/phần mềm|nền tảng|hệ thống thông tin/],["thống kê",/thống kê/],["đào tạo, tập huấn",/đào tạo|tập huấn/],["hạ tầng",/hạ tầng|máy chủ|đường truyền/]].filter(x=>x[1].test(t)).map(x=>x[0]);
  /* hạn còn lại */
  if(kq.han){const d=demLVcv(homNay(),kq.han);kq.conLai=d;if(kq.han<homNay())kq.canhBao.push("Đã quá hạn phúc đáp từ "+ngayVN(kq.han)+(kq.dauMoi?": nên gọi đồng chí "+kq.dauMoi.ten+" ("+kq.dauMoi.sdt+") báo và gửi sớm":""));
    else if(d<=1)kq.canhBao.push("Hạn phúc đáp sát: "+ngayVN(kq.han));}
  if(kq.hanVB&&kq.hanQLVB&&kq.hanVB!==kq.hanQLVB)kq.canhBao.push("Hạn trong văn bản ("+ngayVN(kq.hanVB)+") khác hạn trên QLVB ("+ngayVN(kq.hanQLVB)+")");
  return kq;}
function demLVcv(a,b){if(b<=a)return -(function(){let n=0;const x=new Date(b+"T00:00"),y=new Date(a+"T00:00");for(let d=new Date(x);d<y;d.setDate(d.getDate()+1)){const e=new Date(d);e.setDate(e.getDate()+1);if(laNgayLV(e))n++;}return n;})();
  let n=0;const x=new Date(a+"T00:00"),y=new Date(b+"T00:00");for(let d=new Date(x);d<y;d.setDate(d.getDate()+1)){const e=new Date(d);e.setDate(e.getDate()+1);if(laNgayLV(e))n++;}return n;}
const TEN_YC={y_kien:"Xin ý kiến, góp ý",moi_hop:"Mời họp, dự hội nghị",cu_nguoi:"Cử người tham gia",cung_cap:"Cung cấp thông tin, tài liệu",bao_cao:"Báo cáo",phoi_hop:"Phối hợp thực hiện",thuc_hien:"Thực hiện nhiệm vụ",de_biet:"Để biết"};

/* ----- tên cơ quan viết thường đầy đủ để đưa vào câu ----- */
function tenCQ(s){s=String(s||"").trim();return s.replace(/VKSNDTC|VKSND tối cao|VKSTC/g,"VKSND tối cao").replace(/\bCục 2\b/,"Cục 2");}

/* ===== Ý CHÍNH PHÚC ĐÁP: mỗi ý gồm lời nhắc cho người soạn (y) và câu đưa vào dự thảo (dt) ===== */
function yChinhPD(kq){const y=[],lv=kq.linhVuc||[],dt=kq.trichYeu?kq.trichYeu.charAt(0).toLowerCase()+kq.trichYeu.slice(1):"nội dung văn bản";
  const them=(a,b)=>y.push({y:a,dt:b});const thuong=s=>s.charAt(0).toLowerCase()+s.slice(1),hoa=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const doiTuong=thuong((kq.kemTheo||"").replace(/\s*(và tài liệu liên quan)?\s*kèm theo.*$/i,"").trim()||dt);
  switch(kq.loaiYC){
  case "y_kien":
    them("Quan điểm chung: thống nhất / thống nhất có ý kiến bổ sung / chưa thống nhất (nêu lý do).","Về quan điểm chung: Cục 2 cơ bản thống nhất với nội dung "+doiTuong+(kq.tuVan?" do "+kq.tuVan+" tiếp thu, hoàn thiện":"")+".");
    if(kq.vongTruoc)them("Đối chiếu từng ý kiến Cục 2 đã nêu tại "+kq.vongTruoc.loai+" số "+kq.vongTruoc.so+(kq.vongTruoc.ngay?" ngày "+ngayVN(kq.vongTruoc.ngay):"")+": ý nào đã tiếp thu, ý nào chưa.",
      "Về việc tiếp thu ý kiến lần trước: qua đối chiếu với các ý kiến Cục 2 đã nêu tại "+kq.vongTruoc.loai+" số "+kq.vongTruoc.so+(kq.vongTruoc.ngay?" ngày "+ngayVN(kq.vongTruoc.ngay):"")+", đơn vị tư vấn đã tiếp thu các nội dung: [...]. Đề nghị tiếp tục hoàn thiện các nội dung: [...].");
    if(lv.includes("dự án đầu tư CNTT")||lv.includes("khảo sát")){
      them("Hiện trạng, nhu cầu: số liệu khảo sát có đủ đối tượng (VKSND tối cao, cấp tỉnh, khu vực) và đúng thực tế không.","Về hiện trạng và nhu cầu: đề nghị rà soát, bổ sung số liệu khảo sát bảo đảm đầy đủ các đối tượng (VKSND tối cao, VKSND cấp tỉnh, VKSND khu vực), phản ánh đúng thực tế sử dụng.");
      them("Phạm vi, giải pháp kỹ thuật: bám mục tiêu dự án"+(lv.includes("chuyển đổi số")?", bộ chỉ số chuyển đổi số của Ngành":"")+"; kết nối với hệ thống Cục 2 đang quản lý; không trùng lặp.",
        "Về phạm vi và giải pháp kỹ thuật: đề nghị bám sát mục tiêu của dự án"+(lv.includes("chuyển đổi số")?" và bộ chỉ số đánh giá chuyển đổi số của Ngành":"")+"; bảo đảm khả năng kết nối, chia sẻ dữ liệu với các hệ thống do Cục 2 quản lý, tránh trùng lặp đầu tư.");
      them("An toàn thông tin: đã xác định cấp độ an toàn hệ thống và phương án bảo đảm chưa.","Về an toàn thông tin: đề nghị xác định cấp độ an toàn hệ thống thông tin và phương án bảo đảm an toàn thông tin ngay từ giai đoạn lập báo cáo kinh tế - kỹ thuật.");}
    else if(lv.includes("an toàn thông tin"))them("An toàn thông tin: đối chiếu yêu cầu bảo đảm an toàn theo cấp độ, phân công trách nhiệm vận hành.","Về an toàn thông tin: đề nghị làm rõ cấp độ an toàn hệ thống thông tin và trách nhiệm bảo đảm an toàn trong vận hành.");
    else them("Ý kiến cụ thể theo từng phần, mục (vị trí, nội dung đề nghị sửa, lý do).","Ý kiến cụ thể: [...].");
    them("Kết luận: đề nghị "+tenCQ(kq.coQuan)+" tổng hợp"+(/nghiệm thu/.test(kq.than)?", làm cơ sở nghiệm thu":"")+".","Đề nghị "+tenCQ(kq.coQuan)+" tổng hợp, chỉ đạo "+(kq.tuVan?"đơn vị tư vấn ":"")+"hoàn thiện"+(/nghiệm thu/.test(kq.than)?", làm cơ sở nghiệm thu":"")+".");break;
  case "moi_hop":them("Xác nhận tham dự, cử người (họ tên, chức vụ, SĐT).","Cục 2 cử đồng chí [...], chức vụ [...], số điện thoại [...] tham dự.");them("Nội dung Cục 2 phát biểu, tham luận (nếu có).","Cục 2 chuẩn bị nội dung [...] theo đề nghị.");break;
  case "cu_nguoi":them("Người được cử: họ tên, chức vụ, đơn vị, SĐT, email công vụ.","Cục 2 cử đồng chí [...], chức vụ [...], số điện thoại [...], thư điện tử [...] tham gia.");them("Thời gian, nhiệm vụ của người được cử.","Thời gian tham gia: [...].");break;
  case "cung_cap":them("Thông tin, số liệu, tài liệu cung cấp; nguồn và thời điểm số liệu.","Cục 2 cung cấp [...] (gửi kèm theo Công văn này). Số liệu tính đến ngày [...].");them("Đầu mối trao đổi.","");break;
  case "bao_cao":them("Kết quả thực hiện (số liệu, so cùng kỳ).","Kết quả thực hiện: [...].");them("Tồn tại, khó khăn, nguyên nhân.","Tồn tại, khó khăn: [...].");them("Đề xuất, kiến nghị.","Đề xuất, kiến nghị: [...].");break;
  case "phoi_hop":them("Nội dung, phạm vi Cục 2 phối hợp.","Cục 2 thống nhất phối hợp thực hiện các nội dung: [...].");them("Đầu mối, thời gian phối hợp.","");break;
  case "thuc_hien":them("Kết quả triển khai nhiệm vụ được giao.","Kết quả triển khai: [...].");break;
  default:them("Văn bản để biết: không cần phúc đáp, lưu hồ sơ.","");}
  const toi=CFG.toi||{};
  if(kq.loaiYC!=="de_biet")them("Đầu mối của Cục 2: "+(toi.ten||"(họ tên)")+", "+(toi.donVi||"Phòng Công nghệ thông tin")+(toi.sdt?", SĐT "+toi.sdt:"")+".",
    "Đầu mối liên hệ của Cục 2: đồng chí "+(toi.ten||"[...]")+", "+(toi.donVi||"Phòng Công nghệ thông tin")+(toi.sdt?", số điện thoại "+toi.sdt:"")+".");
  return y;}

/* ===== DỰ THẢO PHÚC ĐÁP (thể thức Nghị định 30/2020/NĐ-CP) ===== */
function duThaoPD(kq,yChinh,meta){const cq=tenCQ(kq.coQuan),so=kq.so||meta.soKH||"",ng=kq.ngay?ngayVN(kq.ngay):(meta.ngayVB||"");
  const ty=kq.trichYeu?kq.trichYeu.charAt(0).toLowerCase()+kq.trichYeu.slice(1):"";
  const vv=kq.loaiYC==="y_kien"?"tham gia ý kiến đối với "+ty.replace(/^(tiếp thu và hoàn thiện|tiếp thu, hoàn thiện|xin ý kiến|góp ý|đề nghị góp ý)\s*/i,""):"phúc đáp Công văn số "+so+" của "+cq;
  const kg=(cq.replace(/VKSNDTC|VKSND tối cao/,"Viện kiểm sát nhân dân tối cao"))+(kq.guiVe&&/\(/.test(kq.guiVe)?" "+kq.guiVe.match(/\(.*\)/)[0]:"");
  const d=new Date();const than=[
    "Cục Thống kê tội phạm và Chuyển đổi số (Cục 2) nhận được Công văn số "+so+(ng?" ngày "+ng:"")+" của "+cq+" về việc "+ty+". Sau khi nghiên cứu, Cục 2 có ý kiến như sau:"];
  const ds=yChinh.filter(x=>x.dt),cuoi=ds.filter(x=>/^Đầu mối/.test(x.dt)),giua=ds.filter(x=>!/^Đầu mối/.test(x.dt));
  const kl=giua.length>1&&/^Đề nghị/.test(giua[giua.length-1].dt)?giua.pop():null;
  giua.forEach((x,i)=>than.push((giua.length>1?(i+1)+". ":"")+x.dt));if(kl)than.push(kl.dt);cuoi.forEach(x=>than.push(x.dt));
  than.push("Trên đây là ý kiến của Cục 2, gửi "+(kq.guiVe||cq)+" tổng hợp./.");
  return {so:"Số:      /C2-"+((CFG.toi||{}).kyHieu||"CNTT"),vv:"V/v "+vv,ngay:"Hà Nội, ngày      tháng "+pad(d.getMonth()+1)+" năm "+d.getFullYear(),kinhGui:"Kính gửi: "+kg,than,
    noiNhan:["Như trên;","Đ/c Cục trưởng (để b/c);","Lưu: VT, C2("+((CFG.toi||{}).kyHieu||"CNTT")+")."],ky:["KT. CỤC TRƯỞNG","PHÓ CỤC TRƯỞNG"]};}
function duThaoChu(dt){return ["VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO\tCỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM","CỤC THỐNG KÊ TỘI PHẠM\tĐộc lập - Tự do - Hạnh phúc","VÀ CHUYỂN ĐỔI SỐ",dt.so+"\t"+dt.ngay,dt.vv,"",dt.kinhGui,"",...dt.than,"","Nơi nhận:\t"+dt.ky.join(" / "),...dt.noiNhan.map(x=>"- "+x)].join("\n");}
function duThaoDoc(dt){/* tệp .doc (HTML Word) mở được bằng Word, khổ A4, Times New Roman 14 */
  const p=(t,st)=>'<p style="margin:0 0 6pt;'+(st||"")+'">'+es(t)+'</p>';
  return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page{size:21cm 29.7cm;margin:2cm 1.5cm 2cm 3cm}body{font-family:"Times New Roman";font-size:14pt}td{vertical-align:top;font-family:"Times New Roman"}</style></head><body>'+
  '<table style="width:100%;border-collapse:collapse"><tr><td style="width:42%;text-align:center;font-size:13pt">VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO<br><b>CỤC THỐNG KÊ TỘI PHẠM<br>VÀ CHUYỂN ĐỔI SỐ</b><br>'+es(dt.so)+'<br><span style="font-size:12pt">'+es(dt.vv)+'</span></td>'+
  '<td style="text-align:center;font-size:13pt"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b style="font-size:14pt">Độc lập - Tự do - Hạnh phúc</b><br><br><i style="font-size:14pt">'+es(dt.ngay)+'</i></td></tr></table><br>'+
  p(dt.kinhGui,"text-align:center")+dt.than.map(x=>p(x,"text-align:justify;text-indent:1cm;line-height:1.3")).join("")+
  '<table style="width:100%;margin-top:12pt"><tr><td style="width:50%;font-size:12pt"><b><i>Nơi nhận:</i></b><br>'+dt.noiNhan.map(x=>"- "+es(x)).join("<br>")+'</td><td style="text-align:center"><b>'+dt.ky.map(es).join("<br>")+'</b></td></tr></table></body></html>';}

/* ===== KPI GỢI Ý (đối chiếu danh mục KPI trên QLCV) ===== */
const KPI_SAN=[["VII.7.","Ban hành văn bản trao đổi nghiệp vụ trong và ngoài Ngành"],["VIII.1.12.","Xây dựng văn bản góp ý, trao đổi đối với các văn bản thông thường (Không thuộc lĩnh vực xây dựng thể chế)"],
  ["IX.2.1.b.","Góp ý thông thường / Thống nhất nội dung","20–50"],["XV.1.1.","Hỗ trợ kỹ thuật CNTT, tài khoản người dùng, sao lưu và xử lý yêu cầu/sự cố thường xuyên","30–50"],
  ["XV.1.2.","Chuẩn bị kỹ thuật, đường truyền và bảo đảm kết nối truyền hình trực tuyến phục vụ hội nghị, sự kiện","50–100"],["XV.1.3.","Vận hành, quản trị hạ tầng mạng LAN/WAN, hệ thống máy chủ, lưu trữ và môi trường ảo hóa","70–150"],
  ["XV.2.1.","Chuẩn bị hạ tầng, triển khai (deploy) phần mềm và kiểm tra vận hành ban đầu","70–160"],["XV.2.2.","Phân tích yêu cầu nghiệp vụ (BA), xây dựng đặc tả kỹ thuật và prototype phần mềm/nền tảng số","80–180"],
  ["XV.2.3.","Kiểm thử chức năng, tích hợp, hiệu năng và an toàn bảo mật phần mềm; theo dõi khắc phục lỗi","70–160"],["XV.2.4.","Phát triển, lập trình module/tính năng và tích hợp API phần mềm","80–180"],
  ["XV.2.5.","Thẩm định hồ sơ kỹ thuật, kiểm thử kỹ thuật và nghiệm thu bàn giao"],["XV.2.6.","Tham mưu, nghiên cứu thử nghiệm và triển khai ứng dụng Trí tuệ nhân tạo"],
  ["XV.3.5.","Lập, rà soát và hoàn thiện hồ sơ xác định cấp độ an toàn thông tin"],["XV.3.3.","Khắc phục sự cố, vá lỗ hổng/điểm yếu ATTT và điều phối ứng cứu"],
  ["XV.5.2.","Xây dựng, thiết kế lại cơ sở dữ liệu và chuẩn hóa dữ liệu"],["XV.5.6.","Tổng hợp, kiểm tra, đối chiếu và xây dựng báo cáo"],["XV.6.3.","Xây dựng Kế hoạch CĐS/ANM/Cơ yếu toàn Ngành"],
  ["XV.7.1.","Thu thập dữ liệu, hướng dẫn đơn vị tự đánh giá (chỉ số chuyển đổi số)"],["XV.7.2.","Chủ trì xây dựng, cập nhật, khảo sát và công bố Bộ chỉ số"],["XV.7.3.","Tổ chức tập huấn cho 01 đơn vị/địa phương"],
  ["XV.7.7.","Tham gia đoàn kiểm tra chuyên ngành về CNTT/CĐS/ANM"],["VIII.1.5.","Báo cáo công tác định kỳ hằng Tháng"],["VIII.1.6.","Báo cáo công tác định kỳ hằng Tuần"]].map(x=>({ma:x[0],ten:x[1],diem:x[2]||""}));
function dsKPI(){return (DB.kpiQLCV&&DB.kpiQLCV.ds&&DB.kpiQLCV.ds.length)?DB.kpiQLCV.ds:KPI_SAN;}
function goiYKPI(kq){const t=(kq.than+" "+kq.trichYeu).toLowerCase(),yk=kq.loaiYC,d={},ly={};
  const cong=(ma,s,l)=>{d[ma]=(d[ma]||0)+s;(ly[ma]=ly[ma]||[]).push(l);};
  if(yk==="y_kien"){cong("VII.7.",2,"việc góp ý bằng công văn trao đổi nghiệp vụ, anh đã dùng KPI này cho việc tương tự (góp ý Khung Kiến trúc số, 10/2026)");cong("VIII.1.12.",1.6,"xây dựng văn bản góp ý đối với văn bản thông thường");cong("IX.2.1.b.",1,"góp ý thông thường, thống nhất nội dung");}
  if(/dự án|báo cáo kinh tế kỹ thuật|hồ sơ kỹ thuật|nghiệm thu|thiết kế|khảo sát/.test(t))cong("XV.2.5.",yk==="y_kien"?2.4:2,"văn bản về hồ sơ dự án CNTT (khảo sát, báo cáo kinh tế kỹ thuật, nghiệm thu)");
  if(/chỉ số chuyển đổi số|đánh giá chỉ số|đánh giá chuyển đổi số/.test(t)){cong("XV.7.2.",1.2,"liên quan bộ chỉ số chuyển đổi số");cong("XV.7.1.",.8,"đánh giá chuyển đổi số của đơn vị");}
  if(/an toàn thông tin|an ninh mạng/.test(t))cong("XV.3.5.",1.5,"nội dung an toàn thông tin");
  if(/trí tuệ nhân tạo|\bai\b/.test(t))cong("XV.2.6.",1.5,"ứng dụng trí tuệ nhân tạo");
  if(/yêu cầu nghiệp vụ|đặc tả/.test(t))cong("XV.2.2.",1.5,"phân tích yêu cầu, đặc tả");
  if(/triển khai (phần mềm|hệ thống|nền tảng)/.test(t))cong("XV.2.1.",1.3,"triển khai phần mềm");
  if(/cơ sở dữ liệu|chuẩn hóa dữ liệu/.test(t))cong("XV.5.2.",1.2,"cơ sở dữ liệu");
  if(/truyền hình trực tuyến|hội nghị trực tuyến/.test(t))cong("XV.1.2.",2,"bảo đảm kỹ thuật hội nghị trực tuyến");
  if(/tập huấn|đào tạo/.test(t))cong("XV.7.3.",1.2,"tập huấn");
  if(/kiểm tra/.test(t)&&/công nghệ thông tin|chuyển đổi số|cntt/.test(t))cong("XV.7.7.",1,"kiểm tra chuyên ngành CNTT, CĐS");
  if(/kế hoạch/.test(t)&&/chuyển đổi số/.test(t))cong("XV.6.3.",1,"kế hoạch chuyển đổi số");
  if(yk==="bao_cao"){if(/hằng tháng|tháng \d+/.test(t))cong("VIII.1.5.",1.5,"báo cáo tháng");else if(/tuần/.test(t))cong("VIII.1.6.",1.5,"báo cáo tuần");else cong("XV.5.6.",1.2,"tổng hợp, xây dựng báo cáo");}
  if(!Object.keys(d).length)cong("VII.7.",1,"văn bản trao đổi nghiệp vụ (mặc định)");
  const ds=dsKPI();
  return Object.entries(d).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([ma,s])=>{const k=ds.find(x=>x.ma===ma)||KPI_SAN.find(x=>x.ma===ma)||{ma,ten:""};return {ma,ten:k.ten,diem:k.diem||"",lyDo:ly[ma].join("; "),id:k.id||""};});}

/* ===== KÊ KHAI CÔNG VIỆC QLCV TỪ PHIẾU XỬ LÝ ===== */
/* Mô tả việc trên QLCV: cụ thể phải làm những gì, góp ý những gì (theo yêu cầu của công văn và ý chính phúc đáp) */
/* Mô tả việc trên QLCV: ngắn gọn, những việc đã làm với công văn (anh dặn 05/12) */
function moTaViec(v,kq,hs){const so=kq.so||v.soKH,cq=tenCQ(kq.coQuan)||v.donVi||"",ty=kq.trichYeu||v.trichYeu||"";
  const gy=kq.loaiYC==="y_kien"||/góp ý|ý kiến/i.test(ty+" "+(kq.yeuCau||[]).join(" "));
  return "Đọc, nghiên cứu Công văn số "+so+(cq?" của "+cq:"")+"; thảo luận, xin ý kiến lãnh đạo và dự thảo công văn "+(gy?"góp ý":"phúc đáp")+" của Cục 2.";}
function viecTuPhieu(v,kq,hs){const ty=kq.trichYeu||v.trichYeu||"";const hanQua=kq.han&&kq.han<homNay();
  const ketThuc=!kq.han||hanQua?congLV(homNay(),1):kq.han;
  const yc=(kq.yeuCau[0]||"").replace(/\s+/g," ");
  return {title:"V/v "+ty.charAt(0).toLowerCase()+ty.slice(1)+" (CV "+(kq.so||v.soKH)+")",
    description:moTaViec(v,kq,hs),
    expected_output:"Công văn "+(kq.loaiYC==="y_kien"?"ý kiến":"phúc đáp")+" của Cục 2 trình lãnh đạo Cục ký, gửi "+(kq.guiVe||tenCQ(kq.coQuan))+".",
    priority:(kq.khan||hanQua)?"high":"medium",category:kq.khan?"Đột xuất":"Thường xuyên",
    start:isoTuVN(v.ngayDen)||homNay(),end:ketThuc,kpiMa:(hs.kpi||{}).ma||"",kpiTen:(hs.kpi||{}).ten||"",kpi_level:hs.muc||"M3",kpi_quantity:hs.sl||1,
    nguoiGiao:CFG.nguoiGiaoQLCV||(DB.ngoai&&DB.ngoai.nguoiGiaoHay)||"",tags:""};}
