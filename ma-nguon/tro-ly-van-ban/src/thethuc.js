/* ===== THỂ THỨC NĐ 30: lấy nguyên bộ quy tắc, xem trước A4 và xuất .docx của phần mềm Soạn thảo, rà soát văn bản (đã kiểm theo NĐ 30/2020 và các mẫu VKSTC anh gửi) ===== */
/* =====================================================================
   MÔ HÌNH VĂN BẢN + QUY ƯỚC TRÌNH BÀY
   Mỗi loại văn bản là một mục riêng trong LOAI_VB. Thêm loại mới (kế hoạch,
   báo cáo…) = thêm một mục, không sửa phần vẽ chung.
   ===================================================================== */

/* ---- Quy ước: mặc định theo Nghị định 30/2020/NĐ-CP. Người dùng đổi ở thẻ "Quy ước". ---- */
const QU_MAC_DINH={
  tieuNguGach:"-",        /* NĐ 30: gạch nối "-". Các mẫu VKSTC đã ký dùng "–" */
  laMaInHoa:true,         /* NĐ 30: mục I, II in hoa, đậm. Mẫu công văn góp ý Khung 2.0 dùng in thường */
  cvCoChuCV:false,        /* NĐ 30: công văn không có chữ viết tắt tên loại. Mẫu Vụ 12 dùng "/CV-VKSTC-V12" */
  luuCoVT:true,           /* NĐ 30: "Lưu: VT, <đơn vị soạn thảo>." Mẫu Vụ 12: "Lưu: Vụ 12." */
  diemNghieng:false,      /* NĐ 30: điểm a), b) in thường, đứng. Mẫu công văn góp ý dùng nghiêng */
  ketThuc:true,           /* tự thêm "./." cuối nội dung (cách làm của các mẫu VKSTC) */
  coNoiDung:14,           /* 13–14 */
  coQuocHieu:12,          /* 12–13; 12 để phần đầu không tràn lề khi tên đơn vị dài */
  coTieuNgu:14,           /* 13–14 */
  coCoQuan:13,            /* 12–13 */
  coKy:14,                /* 13–14, chức vụ và họ tên cùng cỡ */
  lui:1.0,                /* cm, 1–1,27 */
  gianDong:1.0,           /* dòng đơn đến 1,5 */
  cachDoan:6              /* pt, tối thiểu 6 */
};
let QU=Object.assign({},QU_MAC_DINH);
try{const s=JSON.parse(localStorage.getItem("vks_qu")||"null");if(s)QU=Object.assign(QU,s);}catch(e){}
function luuQU(){try{localStorage.setItem("vks_qu",JSON.stringify(QU));}catch(e){}}

/* ---- Danh mục ---- */
const QUYEN_HAN=[["","Cấp trưởng ký (không ghi)"],["KT.","KT. – cấp phó ký thay"],["TL.","TL. – ký thừa lệnh"],["TUQ.","TUQ. – ký thừa ủy quyền"],["Q.","Q. – quyền cấp trưởng"],["TM.","TM. – thay mặt tập thể"]];
const MUC_KHAN=["","KHẨN","THƯỢNG KHẨN","HỎA TỐC"];
const TRUONG_CHUNG=[
  {id:"chuQuan",nhan:"Cơ quan chủ quản trực tiếp",goiY:"VIỆN KIỂM SÁT NHÂN DÂN TỐI CAO (bỏ trống nếu văn bản của chính VKSND tối cao)",dong:2,inHoa:1},
  {id:"coQuan",nhan:"Cơ quan, đơn vị ban hành",goiY:"CỤC THỐNG KÊ TỘI PHẠM VÀ CHUYỂN ĐỔI SỐ",dong:2,inHoa:1,bb:1},
  {id:"so",nhan:"Số",goiY:"Để trống khi là dự thảo",ngan:1},
  {id:"kyHieu",nhan:"Ký hiệu",goiY:"",ngan:1,inHoa:1,bb:1},
  {id:"diaDanh",nhan:"Địa danh",goiY:"Hà Nội",ngan:1,bb:1},
  {id:"ngay",nhan:"Ngày",goiY:"để trống",ngan:1},{id:"thang",nhan:"Tháng",goiY:"để trống",ngan:1},{id:"nam",nhan:"Năm",goiY:String(new Date().getFullYear()),ngan:1}
];
const LOAI_VB={
  congvan:{
    ten:"Dự thảo công văn",tenNgan:"Công văn",
    goiYKyHieu:"VKSTC-C2",
    truongTrichYeu:{nhan:"Trích yếu (sau chữ V/v)",goiY:"góp ý dự thảo Quyết định ban hành …"},
    coTaiLieu:false,
    mau:()=>({loai:"congvan",chuQuan:"",coQuan:"VIỆN KIỂM SÁT NHÂN DÂN\nTỐI CAO",so:"",kyHieu:"VKSTC-C2",diaDanh:"Hà Nội",ngay:"",thang:"",nam:"",
      trichYeu:"góp ý dự thảo Quyết định ban hành Khung kiến trúc dữ liệu quốc gia (Phiên bản 2.0)",
      kinhGui:"Bộ Công an",khan:"",
      noiDung:"Phúc đáp Công văn số 5820/BCA-C12 ngày 28/10/2026 của Bộ Công an về việc đề nghị góp ý dự thảo Quyết định ban hành Khung kiến trúc dữ liệu quốc gia (Phiên bản 2.0) (sau đây gọi là dự thảo Khung 2.0), Viện kiểm sát nhân dân (VKSND) tối cao có ý kiến như sau:\nI. Ý kiến chung\nVKSND tối cao nhất trí với sự cần thiết ban hành dự thảo Khung 2.0. [Nội dung minh họa – thay bằng nội dung thật]\nII. Một số nội dung đề nghị nghiên cứu, làm rõ\n1. Về dữ liệu có nội dung bí mật nhà nước\nĐề nghị cơ quan soạn thảo nghiên cứu, bổ sung nguyên tắc riêng đối với dữ liệu trong hoạt động tố tụng.\n2. Về kỹ thuật soạn thảo\n- Rà soát thống nhất cách viết ngày tháng.\nTrên đây là ý kiến của VKSND tối cao, trân trọng gửi Bộ Công an tổng hợp, hoàn thiện.",
      quyenHan:"KT.",chucVuTruong:"VIỆN TRƯỞNG",chucVu:"PHÓ VIỆN TRƯỞNG",hoTen:"Nguyễn Văn A",
      noiNhan:"Như trên;\nĐồng chí Viện trưởng VKSND tối cao (để b/c);",luu:"VT, C2",taiLieu:""})
  },
  totrinh:{
    ten:"Tờ trình",tenNgan:"Tờ trình",tenLoai:"TỜ TRÌNH",
    goiYKyHieu:"TTr-C2",
    truongTrichYeu:{nhan:"Trích yếu (sau chữ \"Về việc\")",goiY:"ký ban hành Công văn góp ý …"},
    coTaiLieu:true,
    mau:()=>({loai:"totrinh",chuQuan:"VIỆN KIỂM SÁT NHÂN DÂN\nTỐI CAO",coQuan:"CỤC THỐNG KÊ TỘI PHẠM VÀ\nCHUYỂN ĐỔI SỐ",so:"",kyHieu:"TTr-C2",diaDanh:"Hà Nội",ngay:"",thang:"11",nam:"2026",
      trichYeu:"ký ban hành Công văn góp ý dự thảo Khung kiến trúc dữ liệu quốc gia (Phiên bản 2.0)",
      kinhGui:"Đồng chí Nguyễn Văn A, Phó Viện trưởng VKSND tối cao",khan:"",
      noiDung:"Ngày 28/10/2026, Bộ Công an có Công văn số 5820/BCA-C12 đề nghị góp ý dự thảo Quyết định ban hành Khung kiến trúc dữ liệu quốc gia (Phiên bản 2.0) (sau đây gọi là dự thảo Khung 2.0), thời hạn gửi ý kiến trước ngày 09/11/2026.\nCục Thống kê tội phạm và chuyển đổi số (Cục 2) đã nghiên cứu toàn văn dự thảo, xây dựng dự thảo Công văn góp ý với các nội dung chính như sau:\n1. Ý kiến chung: Nhất trí với sự cần thiết ban hành. [Nội dung minh họa]\n2. Hai nhóm nội dung đề nghị nghiên cứu, làm rõ:\na) Về dữ liệu có nội dung bí mật nhà nước: Đề nghị bổ sung nguyên tắc riêng.\nb) Về kỹ thuật soạn thảo: Đề nghị rà soát thống nhất cách viết ngày tháng.\n3. Đề xuất, kiến nghị\nCục 2 kính trình đồng chí Phó Viện trưởng Viện kiểm sát nhân dân tối cao xem xét phê duyệt nội dung và ký ban hành Công văn (dự thảo Công văn kèm theo), bảo đảm thời hạn quy định.",
      quyenHan:"",chucVuTruong:"",chucVu:"CỤC TRƯỞNG",hoTen:"Trần Văn B",
      noiNhan:"Như trên;\nCác đ/c Phó Cục trưởng;",luu:"VT, CNTT",
      taiLieu:"Công văn số 5820/BCA-C12 ngày 28/10/2026 của Bộ Công an;\nDự thảo Công văn góp ý của VKSND tối cao."})
  }
};
const VB_TRONG=loai=>Object.assign(LOAI_VB[loai].mau(),{chuQuan:loai==="totrinh"?"VIỆN KIỂM SÁT NHÂN DÂN\nTỐI CAO":"",coQuan:"",so:"",kyHieu:LOAI_VB[loai].goiYKyHieu,ngay:"",thang:"",nam:"",trichYeu:"",kinhGui:"",noiDung:"",hoTen:"",noiNhan:"Như trên;",taiLieu:""});

/* ---- Chia nội dung thành các khối: mục (I.), khoản (1.), điểm (a)), gạch đầu dòng, đoạn ---- */
const RE_LAMA=/^(X{0,3}(?:IX|IV|V?I{0,3}))\.\s+(.*)$/;
function chiaKhoi(nd){
  return String(nd||"").split(/\n/).map(x=>x.replace(/\s+$/,"")).filter(x=>x.trim()).map(t=>{
    t=t.trim();let m;
    if((m=t.match(RE_LAMA))&&m[1])return{kieu:"muc",so:m[1],chu:m[2]};
    if((m=t.match(/^(\d{1,2}\.)\s+(.*)$/))){
      const n=m[2].match(/^([^:]{1,140}:)\s*(.*)$/);
      if(n&&n[2])return{kieu:"khoan",so:m[1],dam:n[1],chu:n[2]};       /* "1. Ý kiến chung: lời văn…" */
      const tieuDe=m[2].length<=160&&!/[.;]$/.test(m[2]);
      return{kieu:"khoan",so:m[1],dam:tieuDe?m[2]:"",chu:tieuDe?"":m[2]};
    }
    if((m=t.match(/^([a-zđ]\))\s+(.*)$/))){
      const n=m[2].match(/^(Về [^:]{1,120}:)\s*(.*)$/);
      return{kieu:"diem",so:m[1],tieu:n?n[1]:"",chu:n?n[2]:m[2]};
    }
    if(/^[-–+•]\s+/.test(t))return{kieu:"gach",chu:"- "+t.replace(/^[-–+•]\s+/,"")};
    return{kieu:"doan",chu:t};
  });
}
/* Đặt "./." vào cuối khối nội dung cuối cùng nếu quy ước bật */
function khoiCoKetThuc(d){
  const ks=chiaKhoi(d.noiDung);
  if(QU.ketThuc&&ks.length){const k=ks[ks.length-1];const c=k.chu||k.dam||"";
    if(!/\.\/\.$/.test(c)){if(k.chu)k.chu=k.chu.replace(/[.;:,]?$/,"./.");else k.dam=k.dam.replace(/[.;:,]?$/,"./.");}}
  return ks;
}
const dsDong=s=>String(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
const coSo=(s,n)=>{s=String(s||"").trim();return /^\d$/.test(s)&&n?"0"+s:s;};
function dongNgay(d){
  const ng=coSo(d.ngay,true),th=["1","2"].includes(String(d.thang).trim())?coSo(d.thang,true):String(d.thang||"").trim();
  return (d.diaDanh||"…")+", ngày "+(ng||"    ")+" tháng "+(th||"    ")+" năm "+(String(d.nam||"").trim()||"      ");
}
function dongSo(d){
  let kh=String(d.kyHieu||"").toUpperCase().replace(/\s+/g,"").replace(/^TTR(?=-|$)/,"TTr");
  const so=String(d.so||"").trim();
  return "Số: "+(so?coSo(so,true):"      ")+"/"+kh;
}
function tieuNgu(){const g=QU.tieuNguGach;return "Độc lập "+g+" Tự do "+g+" Hạnh phúc";}
function dongKy(d){
  const ra=[];
  if(["KT.","TL.","TUQ.","TM."].includes(d.quyenHan)){ra.push(d.quyenHan+" "+String(d.chucVuTruong||"").toUpperCase());if(d.chucVu)ra.push(String(d.chucVu).toUpperCase());}
  else if(d.quyenHan==="Q.")ra.push("Q. "+String(d.chucVu||"").toUpperCase());
  else if(d.chucVu)ra.push(String(d.chucVu).toUpperCase());
  return ra;
}
function dongNoiNhan(d,coKinhGui){
  const ds=dsDong(d.noiNhan).map(x=>x.replace(/^[-–]\s*/,""));
  if(coKinhGui&&!ds.some(x=>/^Như trên/i.test(x)))ds.unshift("Như trên;");
  const ra=ds.map(x=>"- "+x.replace(/[.;,]?$/,";"));
  const luu=String(d.luu||"").trim().replace(/\.$/,"");
  ra.push("- Lưu: "+(luu||"VT")+".");
  return ra;
}
/* ---- Bố cục phần đầu: tính bề rộng hai cột theo độ dài chữ (twip) ----
   Cột trái vừa dòng tên cơ quan dài nhất, cột phải vừa Quốc hiệu. Tổng vượt vùng chữ (165 mm) thì
   lấn sang lề trái tối đa 5 mm như các văn bản mẫu; vẫn vượt thì báo nên dùng cỡ 12 hoặc xuống dòng. */
const rongChu=(t,sz,dam)=>Math.round([...String(t)].reduce((a,c)=>a+(c===" "?0.25:/[A-ZĐÀ-Ỹ]/.test(c)?(dam?0.70:0.66):/[-–]/.test(c)?0.4:/[.,:\/]/.test(c)?0.28:0.5),0)*sz*20);
function boCucDau(d){
  const RONG=Math.round(165*56.7),DEM=280;
  const trai=Math.max(...dsDong(String(d.chuQuan||"").toUpperCase()).map(t=>rongChu(t,QU.coCoQuan,0)),...dsDong(String(d.coQuan||"").toUpperCase()).map(t=>rongChu(t,QU.coCoQuan,1)),rongChu(dongSo(d),13,0),2800)+DEM;
  const phai=Math.max(rongChu("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",QU.coQuocHieu,1),rongChu(dongNgay(d),QU.coNoiDung,0))+DEM;
  let t=Math.max(trai,RONG-phai-1200),p=RONG-t,lech=0;           /* dư chỗ thì chia cho cột trái, giữ cột phải vừa đủ */
  if(trai+phai>RONG){t=trai;p=phai;lech=Math.min(284,trai+phai-RONG);}
  return {trai:t,phai:p,lech,tran:trai+phai-RONG>284};
}
/* ===================== XEM TRƯỚC TRANG A4 ===================== */
const nl=s=>dsDong(s).map(es).join("<br>");
function veTrang(d){
  const L=LOAI_VB[d.loai],kg=dsDong(d.kinhGui).map(x=>x.replace(/^[-–]\s*/,"").replace(/[.;]$/,""));
  const p=(t,st)=>'<p style="'+(st||"")+'">'+t+'</p>';
  const pt=n=>"font-size:"+n+"pt;";
  let h='<div class="a4" style="'+pt(QU.coNoiDung)+'">';
  /* Phần đầu: bảng 2 cột không viền */
  const trai=(d.chuQuan?p(nl(String(d.chuQuan).toUpperCase()),pt(QU.coCoQuan)+"white-space:nowrap"):"")+
    p(nl(String(d.coQuan||"…").toUpperCase()),pt(QU.coCoQuan)+"font-weight:700;white-space:nowrap")+'<div class="ke" style="width:34%"></div>';
  const phai=p("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",pt(QU.coQuocHieu)+"font-weight:700;white-space:nowrap")+
    p('<span class="gach">'+es(tieuNgu())+'</span>',pt(QU.coTieuNgu)+"font-weight:700");
  const bc=boCucDau(d),mm=v=>(v/56.7).toFixed(1)+"mm";
  h+='<table class="dau" style="width:'+mm(bc.trai+bc.phai)+';margin-left:-'+mm(bc.lech)+'"><col style="width:'+mm(bc.trai)+'"><col style="width:'+mm(bc.phai)+'"><tr><td class="t">'+trai+'</td><td class="p">'+phai+'</td></tr>'+
    '<tr><td class="t">'+p(es(dongSo(d)),pt(13))+(d.loai==="congvan"?p("V/v "+es(d.trichYeu||"…"),pt(12)+"margin-top:6pt;white-space:normal"):"")+
      (d.khan?'<div class="khan">'+es(d.khan)+'</div>':"")+'</td>'+
    '<td class="p">'+p(es(dongNgay(d)),pt(QU.coNoiDung)+"font-style:italic")+'</td></tr></table>';
  /* Tên loại, trích yếu (văn bản có tên loại) */
  if(L.tenLoai)h+='<div class="tenloai">'+p(L.tenLoai,pt(QU.coNoiDung)+"font-weight:700")+p("Về việc "+es(d.trichYeu||"…"),pt(QU.coNoiDung)+"font-weight:700")+'<div class="ke" style="width:30%"></div></div>';
  /* Kính gửi */
  if(kg.length===1)h+='<div class="kg">Kính gửi: '+es(kg[0])+'</div>';
  else if(kg.length>1)h+='<div class="kg nhieu"><span>Kính gửi:</span><div>'+kg.map((x,i)=>"<div>- "+es(x)+(i<kg.length-1?";":".")+"</div>").join("")+'</div></div>';
  /* Nội dung */
  const lui="text-indent:"+QU.lui+"cm;",dong="line-height:"+(QU.gianDong*1.15)+";margin-bottom:"+QU.cachDoan+"pt;";
  h+='<div class="nd">'+khoiCoKetThuc(d).map(k=>{
    if(k.kieu==="muc"){const t=QU.laMaInHoa?k.chu.toUpperCase():k.chu;return p("<b>"+es(k.so)+". "+es(t)+"</b>",lui+dong);}
    if(k.kieu==="khoan")return p((k.dam?"<b>"+es(k.so)+" "+es(k.dam)+"</b>"+(k.chu?" "+es(k.chu):""):es(k.so)+" "+es(k.chu)),lui+dong);
    if(k.kieu==="diem")return p(es(k.so)+" "+(k.tieu?(QU.diemNghieng?"<i>"+es(k.tieu)+"</i>":es(k.tieu))+" ":"")+es(k.chu),lui+dong);
    return p(es(k.chu),lui+dong);
  }).join("")+'</div>';
  if(L.coTaiLieu&&dsDong(d.taiLieu).length)h+=p("<i>Tài liệu kèm theo: "+dsDong(d.taiLieu).map((x,i)=>"("+(i+1)+") "+es(x.replace(/[.;]$/,""))).join("; ")+".</i>",lui+dong);
  /* Nơi nhận + chữ ký */
  const nn=dongNoiNhan(d,kg.length>0);
  h+='<table class="ky"><tr><td class="nn"><p style="font-size:12pt;font-weight:700;font-style:italic">Nơi nhận:</p>'+nn.map(x=>'<p style="font-size:11pt">'+es(x)+'</p>').join("")+'</td>'+
    '<td class="cv">'+dongKy(d).map(x=>p(es(x),pt(QU.coKy)+"font-weight:700")).join("")+'<div class="chuky">(chữ ký)</div>'+p(es(d.hoTen||"…"),pt(QU.coKy)+"font-weight:700")+'</td></tr></table>';
  return h+'</div>';
}
/* ===================== XUẤT WORD (.docx) ĐÚNG THỂ THỨC =====================
   Khổ A4 đứng; lề trên 20 mm, dưới 20 mm, trái 30 mm, phải 15 mm; Times New Roman;
   số trang ở giữa lề trên, không hiện ở trang đầu (Phụ lục I NĐ 30, Mục I). */
const WX=(()=>{
  const x=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const MM=56.7,RONG=Math.round((210-30-15)*MM);
  function r(t,o){o=o||{};
    return '<w:r><w:rPr>'+(o.b?'<w:b/><w:bCs/>':'')+(o.i?'<w:i/><w:iCs/>':'')+(o.sz?'<w:sz w:val="'+o.sz*2+'"/><w:szCs w:val="'+o.sz*2+'"/>':'')+'</w:rPr><w:t xml:space="preserve">'+x(t)+'</w:t></w:r>';}
  /* chú thích cuối trang (footnote): trong chữ gõ ^[nội dung] ngay sau chữ cần chú thích; rc() đổi thành số chú thích của Word.
     Các chú thích gom vào CC, goi() ghi ra word/footnotes.xml (cỡ chữ 12, số tự đánh). ccMoi() trước mỗi văn bản. */
  let CC=null;
  function rc(t,o){o=o||{};const s=String(t==null?"":t);if(!s.includes("^["))return r(s,o);let out="",i=0,m;const re=/\^\[([^\]]*)\]/g;
    while((m=re.exec(s))){if(m.index>i)out+=r(s.slice(i,m.index),o);const nd=m[1].replace(/\s+/g," ").trim();
      if(nd){CC=CC||[];CC.push(nd);out+='<w:r><w:rPr><w:vertAlign w:val="superscript"/>'+(o.sz?'<w:sz w:val="'+o.sz*2+'"/><w:szCs w:val="'+o.sz*2+'"/>':'')+'</w:rPr><w:footnoteReference w:id="'+CC.length+'"/></w:r>';}
      i=re.lastIndex;}
    if(i<s.length)out+=r(s.slice(i),o);return out;}
  const ccMoi=()=>{CC=null;};
  function p(runs,o){o=o||{};
    const ppr='<w:pPr>'+(o.keep?'<w:keepNext/>':'')+(o.bdr?'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr>':'')+
      (o.tabs?'<w:tabs>'+o.tabs.map(t=>'<w:tab w:val="left" w:pos="'+t+'"/>').join("")+'</w:tabs>':'')+
      '<w:spacing w:before="'+(o.truoc||0)+'" w:after="'+(o.sau||0)+'" w:line="'+(o.dong||240)+'" w:lineRule="'+(o.dongKieu||"auto")+'"/>'+
      ((o.lui||o.trai||o.phai||o.treo)?'<w:ind'+(o.trai?' w:left="'+o.trai+'"':'')+(o.phai?' w:right="'+o.phai+'"':'')+(o.lui?' w:firstLine="'+o.lui+'"':'')+(o.treo?' w:hanging="'+o.treo+'"':'')+'/>':'')+
      '<w:jc w:val="'+(o.jc||"left")+'"/>'+(o.sz?'<w:rPr><w:sz w:val="'+o.sz*2+'"/></w:rPr>':'')+'</w:pPr>';
    return '<w:p>'+ppr+(Array.isArray(runs)?runs.join(""):runs||"")+'</w:p>';}
  /* đường kẻ ngang ngắn: đoạn rỗng có viền dưới, thu hẹp bằng thụt lề hai bên */
  const ke=(rongCot,rongKe)=>{const l=Math.max(0,Math.round((rongCot-rongKe)/2));return p("",{bdr:1,trai:l,phai:l,dong:60,dongKieu:"exact",sz:2,jc:"center"});};
  const nhieuDong=(s,o,po)=>dsDong(s).map(t=>p(r(t,o),po)).join("");
  const o=(w,inner)=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/></w:tcPr>'+(inner||'<w:p/>')+'</w:tc>';
  const bang=(cot,hang,lech)=>'<w:tbl><w:tblPr><w:tblW w:w="'+cot.reduce((a,b)=>a+b,0)+'" w:type="dxa"/>'+(lech?'<w:tblInd w:w="'+(-lech)+'" w:type="dxa"/>':'')+'<w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cot.map(c=>'<w:gridCol w:w="'+c+'"/>').join("")+'</w:tblGrid>'+hang.map(h=>'<w:tr>'+h.map((c,i)=>o(cot[i],c)).join("")+'</w:tr>').join("")+'</w:tbl>';
  /* bề rộng ước lượng của dòng chữ Times New Roman đậm (twip) để kẻ đường dưới Tiêu ngữ bằng dòng chữ */

  function document(d){
    const L=LOAI_VB[d.loai],sz=QU.coNoiDung,kg=dsDong(d.kinhGui).map(t=>t.replace(/^[-–]\s*/,"").replace(/[.;]$/,""));
    const giua={jc:"center"};
    let b=phanDau(d);
    /* --- Tên loại, trích yếu --- */
    b+=phanSau(d,L,kg,sz);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+b+sect()+'</w:body></w:document>';
  }
  /* Phần đầu chung: tên cơ quan | Quốc hiệu, Tiêu ngữ; Số | địa danh, ngày */
  function phanDau(d){
    const giua={jc:"center"};let b="";const bc=boCucDau(d),TRAI=bc.trai,PHAI=bc.phai,sz=QU.coNoiDung;
    const trai1=(d.chuQuan?nhieuDong(String(d.chuQuan).toUpperCase(),{sz:QU.coCoQuan},giua):"")+nhieuDong(String(d.coQuan||"").toUpperCase(),{sz:QU.coCoQuan,b:1},giua)+ke(TRAI,Math.round(TRAI/3));
    const tn=tieuNgu();
    const phai1=p(r("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",{sz:QU.coQuocHieu,b:1}),giua)+p(r(tn,{sz:QU.coTieuNgu,b:1}),giua)+ke(PHAI,Math.min(PHAI,rongChu(tn,QU.coTieuNgu,1)));
    const trai2=p(r(dongSo(d),{sz:13}),Object.assign({truoc:60},giua))+(d.loai==="congvan"?p(r("V/v "+(d.trichYeu||""),{sz:12}),Object.assign({truoc:120},giua)):"")+
      (d.khan?p(r(d.khan,{sz:13,b:1}),Object.assign({truoc:120},giua)):"");
    const phai2=p(r(dongNgay(d).replace(/ /g," "),{sz:sz,i:1}),Object.assign({truoc:60},giua));
    b+=bang([TRAI,PHAI],[[trai1,phai1],[trai2,phai2]],bc.lech);
    return b;
  }
  function phanSau(d,L,kg,sz){const giua={jc:"center"};let b="";
    if(L.tenLoai){b+=p(r(L.tenLoai,{sz:sz,b:1}),{jc:"center",truoc:360,keep:1})+p(r("Về việc "+(d.trichYeu||""),{sz:sz,b:1}),{jc:"center",keep:1,trai:900,phai:900})+ke(RONG,Math.round(RONG/3));}
    /* --- Kính gửi --- */
    if(kg.length===1)b+=p(r("Kính gửi: "+kg[0],{sz:sz}),{jc:"center",truoc:L.tenLoai?240:360,sau:240});
    else if(kg.length>1){const tr=2400,treo=1250;
      kg.forEach((t,i)=>{b+=p(i===0?[r("Kính gửi:",{sz:sz}),'<w:r><w:tab/></w:r>',r("- "+t+";",{sz:sz})]:r("- "+t+(i<kg.length-1?";":"."),{sz:sz}),{trai:tr+treo,treo:i===0?treo:0,truoc:i===0?360:0,sau:i===kg.length-1?240:0,tabs:[tr+treo]});});}
    /* --- Nội dung --- */
    const po={jc:"both",lui:Math.round(QU.lui*567),sau:QU.cachDoan*20,dong:Math.round(240*QU.gianDong)};
    khoiCoKetThuc(d).forEach(k=>{
      if(k.kieu==="muc")b+=p(r(k.so+". "+(QU.laMaInHoa?k.chu.toUpperCase():k.chu),{sz,b:1}),Object.assign({keep:1},po));
      else if(k.kieu==="khoan")b+=p(k.dam?[r(k.so+" "+k.dam,{sz,b:1}),k.chu?r(" "+k.chu,{sz}):""]:r(k.so+" "+k.chu,{sz}),Object.assign({keep:!k.chu},po));
      else if(k.kieu==="diem")b+=p([r(k.so+" ",{sz}),k.tieu?r(k.tieu+" ",{sz,i:QU.diemNghieng}):"",r(k.chu,{sz})],po);
      else b+=p(r(k.chu,{sz}),po);
    });
    if(L.coTaiLieu&&dsDong(d.taiLieu).length)b+=p(r("Tài liệu kèm theo: "+dsDong(d.taiLieu).map((t,i)=>"("+(i+1)+") "+t.replace(/[.;]$/,"")).join("; ")+".",{sz,i:1}),po);
    /* --- Nơi nhận, chữ ký --- */
    const nn=p(r("Nơi nhận:",{sz:12,b:1,i:1}),{})+dongNoiNhan(d,kg.length>0).map(t=>p(r(t,{sz:11}),{trai:0})).join("");
    const ky=dongKy(d).map(t=>p(r(t,{sz:QU.coKy,b:1}),giua)).join("")+[1,2,3,4].map(()=>p("",giua)).join("")+p(r(d.hoTen||"",{sz:QU.coKy,b:1}),giua);
    b+=p("",{sau:0})+bang([Math.round(RONG*0.48),RONG-Math.round(RONG*0.48)],[[nn,ky]]);
    return b;
  }
  /* Nơi nhận + chữ ký dùng chung cho các văn bản khác (báo cáo…) */
  function phanKy(d){const giua={jc:"center"};
    const nn=p(r("Nơi nhận:",{sz:12,b:1,i:1}),{})+dongNoiNhan(d,false).map(t=>p(r(t,{sz:11}),{trai:0})).join("");
    const ky=dongKy(d).map(t=>p(r(t,{sz:QU.coKy,b:1}),giua)).join("")+[1,2,3,4].map(()=>p("",giua)).join("")+p(r(d.hoTen||"",{sz:QU.coKy,b:1}),giua);
    return p("",{sau:0})+bang([Math.round(RONG*0.48),RONG-Math.round(RONG*0.48)],[[nn,ky]]);}
  function sect(ngang){
    return '<w:sectPr><w:headerReference w:type="default" r:id="rIdH2"/><w:headerReference w:type="first" r:id="rIdH1"/>'+(ngang?'<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>':'<w:pgSz w:w="11906" w:h="16838"/>')+''+
      '<w:pgMar w:top="'+Math.round(20*MM)+'" w:right="'+Math.round(15*MM)+'" w:bottom="'+Math.round(20*MM)+'" w:left="'+Math.round(30*MM)+'" w:header="'+Math.round(10*MM)+'" w:footer="'+Math.round(10*MM)+'" w:gutter="0"/><w:titlePg/></w:sectPr>';
  }
  const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const styles=()=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles '+NS+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:color w:val="000000"/><w:sz w:val="'+QU.coNoiDung*2+'"/><w:szCs w:val="'+QU.coNoiDung*2+'"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';
  const header=(soTrang)=>'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr '+NS+'><w:p><w:pPr><w:jc w:val="center"/></w:pPr>'+(soTrang?'<w:r><w:rPr><w:sz w:val="'+QU.coNoiDung*2+'"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="'+QU.coNoiDung*2+'"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="'+QU.coNoiDung*2+'"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="'+QU.coNoiDung*2+'"/></w:rPr><w:t>2</w:t></w:r><w:r><w:rPr><w:sz w:val="'+QU.coNoiDung*2+'"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>':'')+'</w:p></w:hdr>';
  function tao(d){return goi(document(d),LOAI_VB[d.loai].tenNgan+" – "+(d.trichYeu||""));}
  /* đóng gói nội dung document.xml thành tệp .docx */
  function goi(docXml,tieuDe){const cc=CC&&CC.length?CC:null;CC=null;
    const ccTep=cc?[{ten:"word/footnotes.xml",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes '+NS+'>'+
        '<w:footnote w:type="separator" w:id="-1"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:separator/></w:r></w:p></w:footnote>'+
        '<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'+
        cc.map((t,i)=>'<w:footnote w:id="'+(i+1)+'"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr><w:r><w:rPr><w:vertAlign w:val="superscript"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:footnoteRef/></w:r><w:r><w:rPr><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve"> '+x(t)+'</w:t></w:r></w:p></w:footnote>').join("")+'</w:footnotes>'},
      {ten:"word/settings.xml",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings '+NS+'><w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr></w:settings>'}]:[];
    return ZIP.ghi(ccTep.concat([
      {ten:"[Content_Types].xml",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'+(cc?'<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>':'')+'</Types>'},
      {ten:"_rels/.rels",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'},
      {ten:"docProps/core.xml",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>'+x(tieuDe)+'</dc:title><dc:creator>Soạn thảo văn bản VKS</dc:creator></cp:coreProperties>'},
      {ten:"word/_rels/document.xml.rels",dl:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdH2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>'+(cc?'<Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/><Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>':'')+'</Relationships>'},
      {ten:"word/document.xml",dl:docXml},
      {ten:"word/styles.xml",dl:styles()},
      {ten:"word/header1.xml",dl:header(false)},
      {ten:"word/header2.xml",dl:header(true)}
    ]));
  }
  return {tao,document,goi,phanDau,phanKy,sect,p,r,rc,ccMoi,x,ke,RONG,MM};
})();

/* ===== RÀ SOÁT THỂ THỨC (bộ quy tắc của phần mềm Soạn thảo, rà soát) ===== */
/* =====================================================================
   RÀ SOÁT VĂN BẢN THEO NĐ 30/2020/NĐ-CP VÀ CÁC LỖI THƯỜNG GẶP
   Đầu vào: danh sách dòng {chu, dd?} (dd = định dạng đọc từ .docx, có thể không có)
   Mỗi phát hiện: {muc, nhom, tieuDe, chiTiet, canCu, dong, sua?}
     muc: "loi" sai NĐ 30 · "nen" nên sửa · "doichieu" mẫu của Ngành làm khác NĐ 30, cần đối chiếu · "goiy" văn phong
   ===================================================================== */
const MUC={loi:{ten:"Lỗi",mau:"#B42318"},nen:{ten:"Nên sửa",mau:"#B54708"},doichieu:{ten:"Cần đối chiếu",mau:"#1F6FB2"},goiy:{ten:"Gợi ý",mau:"#475467"}};
const CC={ /* căn cứ, viết gọn */
  qh:"PL I, Phần I, Mục II, khoản 1 NĐ 30",cq:"PL I, Phần I, Mục II, khoản 2 NĐ 30",so:"PL I, Phần I, Mục II, khoản 3 NĐ 30",
  ngay:"PL I, Phần I, Mục II, khoản 4 NĐ 30",ty:"PL I, Phần I, Mục II, khoản 5 NĐ 30",nd:"PL I, Phần I, Mục II, khoản 6 NĐ 30",
  ky:"PL I, Phần I, Mục II, khoản 7 NĐ 30; Điều 13 NĐ 30",nn:"PL I, Phần I, Mục II, khoản 9 NĐ 30",chung:"PL I, Phần I, Mục I NĐ 30",
  mauVB:"Cách làm của các văn bản mẫu VKSND tối cao",mucV:"PL I, Phần I, Mục V NĐ 30 (bảng mẫu chữ)"
};
const CHU_SO={"hai":2,"ba":3,"bốn":4,"năm":5,"sáu":6,"bảy":7,"tám":8,"chín":9,"mười":10};
const HOC_HAM=/^(GS|PGS|TS|ThS|TSKH|CN|KS|BS|Th\.S)\.?\s/;
const CHUC_VU=/^((KT|TL|TUQ|Q|TM)\.\s)?[A-ZĐÀ-Ỹ ]*(TRƯỞNG|GIÁM ĐỐC|CHỦ NHIỆM|CHÁNH VĂN PHÒNG|THỦ TRƯỞNG)$/;

function ruaSoat(dongVao,tuyChon){
  tuyChon=tuyChon||{};
  /* Tách ô bảng (dán từ Word ra chữ có dấu tab) thành dòng riêng */
  const D=[];dongVao.forEach((d,i)=>String(d.chu).split("\t").forEach(c=>{const t=c.replace(/\u00a0/g," ").replace(/\s+$/,"");if(t.trim())D.push({chu:t,goc:t.trim(),dd:d.dd,i:D.length});}));
  const kq=[];const them=(muc,nhom,tieuDe,chiTiet,canCu,dong,sua)=>kq.push({muc,nhom,tieuDe,chiTiet,canCu,dong:dong==null?null:dong,trich:dong!=null&&D[dong]?D[dong].goc.slice(0,160):"",sua});
  const tim=re=>D.findIndex(d=>re.test(d.goc));
  const timTu=(re,tu)=>{for(let i=tu||0;i<D.length;i++)if(re.test(D[i].goc))return i;return -1;};

  /* ---- Nhận diện loại văn bản ---- */
  const iTenLoai=tim(/^TỜ TRÌNH$/);
  const loai=tuyChon.loai||(iTenLoai>=0?"totrinh":"congvan");

  /* ---- 1. Quốc hiệu, Tiêu ngữ ---- */
  const iQH=tim(/^C[ỘO]NG\s+H(?:ÒA|OÀ|OA)\s+X[ÃA]\s+H[ỘO]I\s+CH[ỦU]\s+NGH[ĨI]A\s+VI[ỆE]T\s+NAM$/i);
  if(iQH<0)them("loi","Phần đầu","Thiếu Quốc hiệu","Phải có dòng \"CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\" ở trên cùng, bên phải trang đầu.",CC.qh);
  else{
    if(D[iQH].goc!=="CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM")them("loi","Phần đầu","Quốc hiệu viết chưa đúng","Viết đúng: \"CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\" (in hoa, dấu đặt ở chữ \"Ò\" trong \"HÒA\").",CC.qh,iQH,{tim:D[iQH].goc,thay:"CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"});
    const dd=D[iQH].dd;if(dd){if(dd.sz&&(dd.sz<12||dd.sz>13))them("loi","Phần đầu","Cỡ chữ Quốc hiệu "+dd.sz,"Quốc hiệu cỡ 12 đến 13, in hoa, đứng, đậm.",CC.qh,iQH);
      if(dd.b===false)them("loi","Phần đầu","Quốc hiệu chưa in đậm","Quốc hiệu in hoa, đứng, đậm.",CC.qh,iQH);}
  }
  const iTN=tim(/^Độc lập\s*[-–—]?\s*Tự do\s*[-–—]?\s*Hạnh phúc$/i);
  if(iTN<0)them("loi","Phần đầu","Thiếu Tiêu ngữ","Dưới Quốc hiệu phải có \"Độc lập - Tự do - Hạnh phúc\".",CC.qh);
  else{
    const t=D[iTN].goc,dung=tieuNgu();
    const gach=(t.match(/[-–—]/g)||[]);
    if(gach.length<2)them("loi","Phần đầu","Tiêu ngữ thiếu dấu gạch","Giữa các cụm từ có gạch nối, có cách chữ: \""+dung+"\".",CC.qh,iTN,{tim:t,thay:dung});
    else if(t!==dung){
      const chiKhacGach=t.replace(/[-–—]/g,"-").replace(/\s+/g," ")===dung.replace(/[-–—]/g,"-");
      if(chiKhacGach&&QU.tieuNguGach==="-")them("doichieu","Phần đầu","Tiêu ngữ dùng dấu \""+gach[0]+"\"","NĐ 30 ghi gạch nối \"(-)\". Một số văn bản mẫu của VKSND tối cao dùng \"–\". Nên thống nhất một cách.",CC.qh,iTN,{tim:t,thay:dung});
      else if(chiKhacGach)them("nen","Phần đầu","Tiêu ngữ chưa theo quy ước đơn vị","Quy ước đang chọn: \""+dung+"\".",CC.mauVB,iTN,{tim:t,thay:dung});
      else them("loi","Phần đầu","Tiêu ngữ viết chưa đúng","Viết hoa chữ cái đầu mỗi cụm từ, cách chữ hai bên gạch nối: \""+dung+"\".",CC.qh,iTN,{tim:t,thay:dung});
    }
    const dd=D[iTN].dd;if(dd&&dd.sz&&(dd.sz<13||dd.sz>14))them("loi","Phần đầu","Cỡ chữ Tiêu ngữ "+dd.sz,"Tiêu ngữ cỡ 13 đến 14, in thường, đứng, đậm.",CC.qh,iTN);
  }

  /* ---- 2. Số, ký hiệu ---- */
  const iSo=tim(/^Số\s*:/);
  if(iSo<0)them("loi","Phần đầu","Thiếu dòng \"Số:\"","Dưới tên cơ quan ban hành phải có \"Số: …/…\".",CC.so);
  else{
    const t=D[iSo].goc,m=t.match(/^Số\s*:\s*([0-9]*)\s*([.…\s]*)\/\s*([A-Za-zĐđ0-9\-\s.]*)$/);
    if(!/^Số:(\s|$)/.test(t))them("nen","Phần đầu","Viết \"Số:\" chưa đúng","Từ \"Số\" in thường, sau có dấu hai chấm và một dấu cách.",CC.so,iSo);
    if(m){
      const so=m[1],kh=m[3].trim();
      if(so&&so.length===1)them("loi","Phần đầu","Số văn bản nhỏ hơn 10 thiếu số 0","Ghi \"0"+so+"\".",CC.so,iSo,{tim:"Số: "+so+"/",thay:"Số: 0"+so+"/"});
      if(/\s/.test(kh)||/\s-|-\s/.test(t.split("/")[1]||""))them("loi","Phần đầu","Ký hiệu có khoảng trắng","Giữa các nhóm chữ viết tắt có gạch nối, không cách chữ.",CC.so,iSo,{tim:m[3],thay:kh.replace(/\s+/g,"")});
      if(kh&&kh!==kh.toUpperCase()&&!/TTr/.test(kh))them("loi","Phần đầu","Ký hiệu chưa in hoa","Ký hiệu bằng chữ in hoa (riêng tên loại tờ trình viết \"TTr\").",CC.so,iSo);
      const nhom=kh.split("-");
      if(loai==="totrinh"&&nhom[0]!=="TTr")them("loi","Phần đầu","Ký hiệu tờ trình phải bắt đầu bằng \"TTr\"","Văn bản có tên loại: chữ viết tắt tên loại + chữ viết tắt tên cơ quan ban hành, ví dụ \"Số: …/TTr-C2\".",CC.so,iSo);
      if(loai==="congvan"&&nhom[0]==="CV"&&!QU.cvCoChuCV)them("doichieu","Phần đầu","Ký hiệu công văn có chữ \"CV\"","NĐ 30: công văn không có chữ viết tắt tên loại (ví dụ \"Số: 05/BNV-VP\"). Một số công văn của đơn vị thuộc VKSND tối cao dùng \"/CV-VKSTC-…\"; cần đối chiếu quy chế văn thư của Ngành.",CC.so,iSo);
      if(loai==="congvan"&&["TTr","QĐ","KH","BC","TB","HD"].includes(nhom[0]))them("loi","Phần đầu","Ký hiệu là của văn bản có tên loại","Công văn không có chữ viết tắt tên loại; ký hiệu gồm chữ viết tắt tên cơ quan và đơn vị soạn thảo.",CC.so,iSo);
      if(!kh)them("loi","Phần đầu","Thiếu ký hiệu văn bản","Sau dấu \"/\" phải có ký hiệu.",CC.so,iSo);
    }
  }

  /* ---- 3. Địa danh, ngày tháng ---- */
  const iNgay=tim(/,\s*ngày\s.*tháng\s.*năm/);
  if(iNgay<0)them("loi","Phần đầu","Thiếu địa danh và thời gian ban hành","Dạng: \"Hà Nội, ngày … tháng … năm …\", cùng dòng với số, ký hiệu.",CC.ngay);
  else{
    const t=D[iNgay].goc,m=t.match(/^(.*?),\s*ngày\s+(\S*)\s*tháng\s+(\S*)\s*năm\s*(\S*)/);
    if(m){
      if(/^\d$/.test(m[2]))them("loi","Phần đầu","Ngày nhỏ hơn 10 thiếu số 0","Ghi \"ngày 0"+m[2]+"\".",CC.ngay,iNgay,{tim:"ngày "+m[2]+" ",thay:"ngày 0"+m[2]+" "});
      if(/^[12]$/.test(m[3]))them("loi","Phần đầu","Tháng 1, 2 thiếu số 0","Ghi \"tháng 0"+m[3]+"\".",CC.ngay,iNgay,{tim:"tháng "+m[3]+" ",thay:"tháng 0"+m[3]+" "});
      if(/^0[3-9]$/.test(m[3]))them("nen","Phần đầu","Tháng "+m[3]+" không cần số 0","NĐ 30 chỉ thêm số 0 trước tháng 1 và 2.",CC.ngay,iNgay,{tim:"tháng "+m[3],thay:"tháng "+m[3].slice(1)});
      if(m[1]&&m[1][0]!==m[1][0].toUpperCase())them("loi","Phần đầu","Địa danh chưa viết hoa chữ đầu","Chữ cái đầu của địa danh viết hoa.",CC.ngay,iNgay);
      if(/\d{1,2}\/\d{1,2}\/\d{4}/.test(t))them("loi","Phần đầu","Ngày ban hành viết dạng số","Ghi đầy đủ \"ngày … tháng … năm …\".",CC.ngay,iNgay);
    }
    const dd=D[iNgay].dd;if(dd&&dd.i===false)them("loi","Phần đầu","Địa danh, ngày tháng chưa in nghiêng","In thường, cỡ 13 đến 14, kiểu chữ nghiêng.",CC.ngay,iNgay);
  }

  /* ---- 4. Trích yếu ---- */
  if(loai==="congvan"){
    const iVv=tim(/^V\/v\s/i);
    if(iVv<0){const sai=tim(/^(V\/V|v\/v|Về việc)\b/);them("loi","Phần đầu","Thiếu trích yếu \"V/v …\"","Công văn không có tên loại; trích yếu đặt sau chữ \"V/v\" dưới số, ký hiệu.",CC.ty,sai>=0?sai:null);}
    else{const dd=D[iVv].dd;if(!/^V\/v /.test(D[iVv].goc))them("nen","Phần đầu","Viết \"V/v\" chưa đúng","Viết \"V/v\" (V hoa, v thường), sau có một dấu cách.",CC.ty,iVv);
      if(dd&&dd.b)them("loi","Phần đầu","Trích yếu công văn in đậm","Trích yếu công văn in thường, đứng, không đậm, cỡ 12 đến 13.",CC.ty,iVv);
      if(dd&&dd.sz&&(dd.sz<12||dd.sz>13))them("loi","Phần đầu","Cỡ chữ trích yếu "+dd.sz,"Trích yếu công văn cỡ 12 đến 13.",CC.ty,iVv);
      if(/[.;]$/.test(D[iVv].goc))them("nen","Phần đầu","Trích yếu có dấu chấm cuối","Trích yếu là một cụm từ, không đặt dấu chấm cuối.",CC.ty,iVv,{tim:D[iVv].goc,thay:D[iVv].goc.replace(/[.;]+$/,"")});}
  }else{
    const iVe=timTu(/^Về\s/,iTenLoai+1);
    if(iVe<0||iVe>iTenLoai+3)them("loi","Phần đầu","Thiếu trích yếu dưới \"TỜ TRÌNH\"","Ngay dưới tên loại là trích yếu in thường, đứng, đậm, ví dụ \"Về việc …\".",CC.ty,iTenLoai);
    const dd=D[iTenLoai].dd;if(dd&&dd.b===false)them("loi","Phần đầu","Tên loại chưa in đậm","\"TỜ TRÌNH\" in hoa, cỡ 13 đến 14, đứng, đậm, canh giữa.",CC.ty,iTenLoai);
  }

  /* ---- 5. Kính gửi ---- */
  const iKG=tim(/^Kính gửi\s*:?/);
  if(iKG<0)them("loi","Kính gửi","Thiếu \"Kính gửi\"","Công văn, tờ trình có \"Kính gửi:\" và tên nơi nhận trực tiếp giải quyết.",CC.nn);
  else{
    const t=D[iKG].goc;
    if(!/^Kính gửi:/.test(t))them("loi","Kính gửi","Thiếu dấu hai chấm sau \"Kính gửi\"","Viết \"Kính gửi:\".",CC.nn,iKG,{tim:t.match(/^Kính gửi\s*:?/)[0],thay:"Kính gửi:"});
    const sau=t.replace(/^Kính gửi\s*:?\s*/,"");
    /* các dòng gạch đầu dòng ngay sau */
    const ds=[];if(/^[-–]/.test(sau))ds.push({chu:sau,i:iKG});
    for(let k=iKG+1;k<D.length&&/^[-–]\s/.test(D[k].goc);k++)ds.push({chu:D[k].goc,i:k});
    if(ds.length>1){ds.forEach((x,k)=>{const cuoi=k===ds.length-1;
      if(!cuoi&&!/;$/.test(x.chu))them("loi","Kính gửi","Nơi nhận ở \"Kính gửi\" thiếu dấu chấm phẩy","Mỗi nơi nhận một dòng, cuối dòng có dấu chấm phẩy; dòng cuối có dấu chấm.",CC.nn,x.i);
      if(cuoi&&!/\.$/.test(x.chu))them("loi","Kính gửi","Dòng cuối \"Kính gửi\" thiếu dấu chấm","Dòng cuối cùng kết thúc bằng dấu chấm.",CC.nn,x.i);});}
    else if(ds.length===1)them("nen","Kính gửi","Một nơi nhận không cần gạch đầu dòng","Một nơi nhận thì viết cùng dòng: \"Kính gửi: Bộ Công an\".",CC.nn,iKG);
    else if(/[.;]$/.test(sau))them("nen","Kính gửi","Có dấu câu cuối dòng \"Kính gửi\"","Một nơi nhận viết cùng dòng, không cần dấu chấm cuối.",CC.nn,iKG);
  }

  /* ---- Xác định thân văn bản ---- */
  const iNN=tim(/^Nơi nhận\s*:?/);
  let batDau=Math.max(iKG,iTenLoai,tim(/^V\/v\s/i),iNgay,iSo)+1;
  if(iKG>=0)for(let k=iKG+1;k<D.length&&/^[-–]\s/.test(D[k].goc);k++)batDau=k+1;
  let ketThuc=D.length;
  for(let k=batDau;k<D.length;k++){if(/^Nơi nhận\s*:?/.test(D[k].goc)||CHUC_VU.test(D[k].goc)){ketThuc=k;break;}}
  const than=D.slice(batDau,ketThuc);
  const thanND=than.filter(d=>!/^Tài liệu kèm theo/i.test(d.goc));

  /* ---- 6. Kết thúc nội dung ---- */
  if(thanND.length){
    const cuoi=thanND[thanND.length-1];
    if(!/\.\/\.$/.test(cuoi.goc))them(QU.ketThuc?"nen":"goiy","Nội dung","Cuối nội dung chưa có \"./.\"","Các văn bản mẫu của VKSND tối cao kết thúc nội dung bằng \"./.\".",CC.mauVB,cuoi.i,QU.ketThuc?{tim:cuoi.goc,thay:cuoi.goc.replace(/[.;:,]?$/,"./.")}:null);
  }else them("loi","Nội dung","Không nhận ra phần nội dung","Không tìm thấy đoạn văn giữa \"Kính gửi\" và phần chữ ký.",CC.nd);

  /* ---- 7. Đề mục ---- */
  than.forEach(d=>{const m=d.goc.match(RE_LAMA);
    if(m&&m[1]){const ten=m[2];
      if(QU.laMaInHoa&&ten!==ten.toUpperCase())them("doichieu","Nội dung","Đề mục \""+m[1]+".\" chưa in hoa","Bảng mẫu chữ NĐ 30: số thứ tự (La Mã) và tiêu đề mục in hoa, đứng, đậm. Công văn mẫu góp ý Khung 2.0 dùng in thường; cần thống nhất theo quy chế của Ngành.",CC.mucV,d.i,{tim:d.goc,thay:m[1]+". "+ten.toUpperCase()});
      if(!QU.laMaInHoa&&ten===ten.toUpperCase()&&/[A-ZĐ]/.test(ten))them("goiy","Nội dung","Đề mục \""+m[1]+".\" in hoa","Quy ước đang chọn: đề mục La Mã in thường.",CC.mauVB,d.i);
      if(d.dd&&d.dd.b===false)them("loi","Nội dung","Đề mục \""+m[1]+".\" chưa in đậm","Mục: chữ in hoa, đứng, đậm.",CC.nd,d.i);}
  });

  /* ---- 8. Chữ ký ---- */
  const iCV=timTu(CHUC_VU,batDau);
  if(iCV<0)them("loi","Chữ ký","Không thấy quyền hạn, chức vụ người ký","Ô 7a: quyền hạn, chức vụ người ký in hoa, đứng, đậm.",CC.ky);
  else{
    const t=D[iCV].goc,sau=D[iCV+1]?D[iCV+1].goc:"";
    if(/^PHÓ /.test(t))them("loi","Chữ ký","Cấp phó ký nhưng thiếu \"KT.\"","Cấp phó ký thay người đứng đầu ghi \"KT.\" trước chức vụ của người đứng đầu, dòng dưới là chức vụ người ký. Ví dụ: \"KT. VIỆN TRƯỞNG\" / \"PHÓ VIỆN TRƯỞNG\".",CC.ky,iCV);
    if(/^KT\. /.test(t)&&!/^(PHÓ |THỨ TRƯỞNG$)/.test(sau))them("nen","Chữ ký","Dưới dòng \"KT.\" chưa thấy chức vụ cấp phó","Dòng dưới \"KT. …\" ghi chức vụ người ký, ví dụ \"PHÓ VIỆN TRƯỞNG\".",CC.ky,iCV);
    if(/^KT\. PHÓ/.test(t))them("loi","Chữ ký","\"KT.\" đặt trước chức vụ cấp phó","\"KT.\" đặt trước chức vụ của người đứng đầu (\"KT. VIỆN TRƯỞNG\").",CC.ky,iCV);
    /* họ tên: dòng chữ thường đầu tiên sau khối chức vụ, bỏ dòng trống/chú thích */
    let iTen=-1;for(let k=iCV+1;k<Math.min(D.length,iCV+8);k++){const g=D[k].goc;if(CHUC_VU.test(g)||/^PHÓ /.test(g)||/^Nơi nhận|^[-–]\s|^\(.*\)$/.test(g))continue;if(/^[A-ZĐÀ-Ỹ][a-zà-ỹ]/.test(g)||HOC_HAM.test(g)){iTen=k;break;}}
    if(iTen>=0){if(HOC_HAM.test(D[iTen].goc))them("loi","Chữ ký","Ghi học hàm, học vị trước họ tên","Không ghi học hàm, học vị và các danh hiệu danh dự trước họ tên người ký.",CC.ky,iTen);
      const a=D[iCV].dd,b=D[iTen].dd;if(a&&b&&a.sz&&b.sz&&a.sz!==b.sz)them("goiy","Chữ ký","Cỡ chữ chức vụ ("+a.sz+") và họ tên ("+b.sz+") khác nhau","Cùng loại thành phần nên cùng cỡ chữ trong một văn bản.",CC.mucV,iTen);
      if(b&&b.b===false)them("loi","Chữ ký","Họ tên người ký chưa in đậm","Họ tên in thường, đứng, đậm.",CC.ky,iTen);}
  }

  /* ---- 9. Nơi nhận ---- */
  if(iNN<0)them("loi","Nơi nhận","Thiếu \"Nơi nhận:\"","Cuối văn bản, bên trái có \"Nơi nhận:\" và danh sách.",CC.nn);
  else{
    if(!/^Nơi nhận:$/.test(D[iNN].goc.split(/\s{2,}/)[0]))them("nen","Nơi nhận","Viết \"Nơi nhận:\" chưa đúng","Một dòng riêng \"Nơi nhận:\" (có dấu hai chấm), in thường, nghiêng, đậm, cỡ 12.",CC.nn,iNN);
    const dd=D[iNN].dd;if(dd){if(dd.sz&&dd.sz!==12)them("loi","Nơi nhận","\"Nơi nhận:\" cỡ "+dd.sz,"Cỡ 12, nghiêng, đậm.",CC.nn,iNN);if(dd.i===false||dd.b===false)them("loi","Nơi nhận","\"Nơi nhận:\" chưa nghiêng đậm","In thường, nghiêng, đậm.",CC.nn,iNN);}
    const ds=[];for(let k=iNN+1;k<D.length;k++){const g=D[k].goc;if(/^[-–]\s*/.test(g))ds.push({chu:g,i:k});else if(ds.length&&/^[a-zà-ỹ(]/.test(g)){/* dòng nối của nơi nhận dài */}else if(CHUC_VU.test(g)||/^PHÓ /.test(g))continue;else if(ds.length)break;}
    if(!ds.length)them("loi","Nơi nhận","Chưa liệt kê nơi nhận","Mỗi nơi nhận một dòng, đầu dòng có gạch đầu dòng.",CC.nn,iNN);
    else{
      if(iKG>=0&&!/^[-–]\s*Như trên;?$/.test(ds[0].chu))them("loi","Nơi nhận","Dòng đầu chưa là \"- Như trên;\"","Văn bản có \"Kính gửi\" thì Nơi nhận ghi \"- Như trên;\" thay cho các nơi đã ở Kính gửi.",CC.nn,ds[0].i);
      const luu=ds[ds.length-1];
      if(!/^[-–]\s*Lưu\s*:/.test(luu.chu))them("loi","Nơi nhận","Dòng cuối chưa phải dòng \"Lưu\"","Dòng cuối: \"- Lưu: VT, <đơn vị soạn thảo>.\"",CC.nn,luu.i);
      else{
        if(!/\.$/.test(luu.chu))them("loi","Nơi nhận","Dòng \"Lưu\" thiếu dấu chấm cuối","Dòng cuối kết thúc bằng dấu chấm.",CC.nn,luu.i,{tim:luu.chu,thay:luu.chu.replace(/[;,]?$/,".")});
        if(!/Lưu\s*:\s*VT\b/.test(luu.chu))them(QU.luuCoVT?"doichieu":"goiy","Nơi nhận","Dòng \"Lưu\" không có \"VT\"","NĐ 30: \"Lưu\" + dấu hai chấm + \"VT\" (Văn thư), dấu phẩy, chữ viết tắt đơn vị soạn thảo. Mẫu của Vụ 12 ghi \"Lưu: Vụ 12.\"; cần đối chiếu quy chế Ngành.",CC.nn,luu.i);
        else if(/Lưu\s*:\s*VT\s*\.?$/.test(luu.chu))them("nen","Nơi nhận","Dòng \"Lưu\" thiếu đơn vị soạn thảo","Sau \"VT,\" ghi chữ viết tắt đơn vị (bộ phận) soạn thảo, ví dụ \"- Lưu: VT, C2.\"",CC.nn,luu.i);
      }
      ds.slice(0,-1).forEach(x=>{if(!/;$/.test(x.chu))them("loi","Nơi nhận","Nơi nhận thiếu dấu chấm phẩy cuối dòng","Mỗi dòng nơi nhận kết thúc bằng dấu chấm phẩy.",CC.nn,x.i,{tim:x.chu,thay:x.chu.replace(/[.,]?$/,";")});
        if(!/^- /.test(x.chu))them("nen","Nơi nhận","Gạch đầu dòng chưa thống nhất","Dùng \"- \" (gạch nối và một dấu cách).",CC.nn,x.i);
        if(/^-\s*(Đ\/c|đ\/c)\s+[A-ZĐ]/.test(x.chu))them("goiy","Nơi nhận","Viết tắt \"đ/c\" trước họ tên","Các văn bản mẫu ghi đầy đủ \"Đồng chí\" trước họ tên; \"Các đ/c Phó …\" dùng khi không nêu tên.",CC.mauVB,x.i);});
    }
  }

  /* ---- 10. Lỗi trong lời văn ---- */
  const toanThan=than.map(d=>d.goc).join("\n");
  than.forEach(d=>{
    const g=d.chu;
    if(/\S {2,}\S/.test(g))them("nen","Lời văn","Có khoảng trắng kép","Xóa bớt dấu cách thừa.",null,d.i,{tim:g,thay:g.replace(/(\S) {2,}(?=\S)/g,"$1 ")});
    if(/\s+[,.;:]/.test(g)&&!/\.\/\./.test(g.match(/\s+[,.;:].{0,2}/)[0]))them("nen","Lời văn","Có dấu cách trước dấu câu","Dấu phẩy, chấm, chấm phẩy, hai chấm viết liền chữ trước.",null,d.i,{tim:g,thay:g.replace(/\s+([,;:])/g,"$1").replace(/(\S)\s+\.(?!\/)/g,"$1.")});
    if(/[,;:](?=[A-Za-zÀ-ỹĐđ])/.test(g))them("nen","Lời văn","Thiếu dấu cách sau dấu câu","Sau dấu phẩy, chấm phẩy, hai chấm có một dấu cách.",null,d.i);
    if(/\bMặc dù,/.test(g))them("goiy","Lời văn","Thừa dấu phẩy sau \"Mặc dù\"","Bỏ dấu phẩy ngay sau \"Mặc dù\"; xem lại cặp \"Mặc dù … nhưng\".",null,d.i,{tim:"Mặc dù,",thay:"Mặc dù"});
    let m;const re=/;\s+([A-ZĐ][a-zà-ỹ]+)/g;
    while((m=re.exec(g))){if(!/^(Bộ|Viện|Cục|Vụ|Tòa|Quyết|Nghị|Công|Kế|Luật|Thông|Chính|Quốc|Ủy|Đề|Ban|Hội|Văn|Thủ|Trung|Sở|Phòng|Tổng|Đảng|Nhà|Ngân|Kho|Học|Trường|Viện|Bản|Hiến|Pháp|Điều|Chỉ|Tờ|Báo|Dự)$/.test(m[1])){
      them("goiy","Lời văn","Viết hoa \""+m[1]+"\" sau dấu chấm phẩy","Sau dấu chấm phẩy giữa câu không viết hoa, trừ tên riêng.",null,d.i,{tim:"; "+m[1],thay:"; "+m[1][0].toLowerCase()+m[1].slice(1)});break;}}
  });
  /* Viện dẫn: cùng số văn bản mà ngày ghi khác nhau; lần đầu thiếu ngày */
  const VB=/(Nghị định|Quyết định|Công văn|Kế hoạch|Thông tư|Thông tư liên tịch|Chỉ thị|Thông báo|Báo cáo|Tờ trình|Nghị quyết|Hướng dẫn|Quy chế)\s+số\s+([0-9]+\/[0-9A-Za-zĐđ\/\-.]+?)(?=[\s,;.)]|$)(\s+ngày\s+(\d{1,2})\/(\d{1,2})\/(\d{4}))?/g;
  const vienDan={};
  than.forEach(d=>{let m;VB.lastIndex=0;while((m=VB.exec(d.goc))){const so=m[2].replace(/[.,]$/,"");let ng=m[3]?[m[4],m[5],m[6]]:null;if(!ng){const tr=d.goc.slice(Math.max(0,m.index-45),m.index).match(/ngày\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);if(tr)ng=[tr[1],tr[2],tr[3]];}
    (vienDan[so]=vienDan[so]||[]).push({loai:m[1],ngay:ng?ng.join("/"):"",chuan:ng?(+ng[0])+"/"+(+ng[1])+"/"+ng[2]:"",i:d.i});}});
  Object.entries(vienDan).forEach(([so,ds])=>{
    if(!ds[0].ngay&&ds.some(x=>x.ngay))them("nen","Viện dẫn",ds[0].loai+" số "+so+": lần đầu viện dẫn thiếu ngày","Lần viện dẫn đầu tiên ghi đủ tên loại, số, ký hiệu, ngày tháng năm, cơ quan ban hành, trích yếu (trừ luật, pháp lệnh); các lần sau chỉ ghi tên loại và số, ký hiệu.",CC.nd,ds[0].i);
    const coNgay=ds.filter(x=>x.ngay);
    if(new Set(coNgay.map(x=>x.chuan)).size>1)them("loi","Viện dẫn",ds[0].loai+" số "+so+" ghi ngày khác nhau",coNgay.map(x=>x.ngay).join(" và ")+": kiểm tra lại ngày ban hành.",null,coNgay[1].i);
    else if(new Set(coNgay.map(x=>x.ngay)).size>1)them("nen","Viện dẫn",ds[0].loai+" số "+so+" viết ngày không thống nhất",coNgay.map(x=>"\""+x.ngay+"\"").join(" và ")+": thống nhất một cách viết (các mẫu dùng hai chữ số: 04/11/2025).",null,coNgay[1].i);
  });
  /* Chữ viết tắt: lần đầu phải viết đầy đủ, chữ viết tắt trong ngoặc */
  const daDN=new Set(["VT","V/v","TTr","STT","CNTT"]);(toanThan.match(/\(([A-ZĐ][A-ZĐ0-9]{1,9})\)/g)||[]).forEach(x=>daDN.add(x.slice(1,-1)));
  const daBao=new Set();
  than.forEach(d=>{const re=/(^|[^\w(À-ỹ\/\-])([A-ZĐ]{2,}[A-ZĐ0-9]*)(?![\w)À-ỹ\/\-])/g;let m;
    while((m=re.exec(d.goc))){const t=m[2];if(daBao.has(t)||/^(X{0,3}(IX|IV|V?I{0,3}))$/.test(t)||t.length>10||d.goc===d.goc.toUpperCase())continue;
      const truoc=toanThan.indexOf("("+t+")"),dau=toanThan.indexOf(t);
      if(truoc<0){if(!daDN.has(t)){daBao.add(t);them("goiy","Viết tắt","\""+t+"\" chưa được giải thích","Lần đầu viết đầy đủ, chữ viết tắt đặt trong ngoặc ngay sau, ví dụ \"Viện kiểm sát nhân dân (VKSND) tối cao\".",CC.mauVB,d.i);}}
      else if(dau<truoc-1){daBao.add(t);them("nen","Viết tắt","\""+t+"\" dùng trước khi giải thích","Chữ viết tắt xuất hiện trước chỗ định nghĩa \"("+t+")\".",CC.mauVB,d.i);}}
  });
  /* Số lượng bằng chữ phải khớp số mục liệt kê */
  than.forEach((d,k)=>{const m=d.goc.match(/\b(Hai|Ba|Bốn|Năm|Sáu|Bảy|Tám|Chín|Mười|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s+(nhóm|nội dung|vấn đề|điểm|việc|nhiệm vụ|giải pháp|kiến nghị)\b[^:]*:\s*$/);
    if(!m)return;const n=CHU_SO[m[1].toLowerCase()];let dem=0,kieu=null;
    for(let j=k+1;j<than.length;j++){const g=than[j].goc;const kk=/^[a-zđ]\)\s/.test(g)?"diem":/^[-–]\s/.test(g)?"gach":/^\d+\.\s/.test(g)?"khoan":null;
      if(!kieu&&kk&&kk!=="khoan")kieu=kk;if(kk===kieu)dem++;else if(kk==="khoan"||RE_LAMA.test(g))break;}
    if(dem&&dem!==n)them("loi","Lời văn","Nêu \""+m[1]+" "+m[2]+"\" nhưng liệt kê "+dem+" mục","Số lượng nêu bằng chữ phải khớp số mục liệt kê ngay sau.",null,d.i);
  });

  /* ---- 11. Trình bày đọc từ tệp Word ---- */
  const tg=tuyChon.trang;
  if(tg){
    if(tg.w&&(Math.abs(tg.w-11906)>60||Math.abs(tg.h-16838)>60))them("loi","Trang","Khổ giấy không phải A4 đứng","Khổ A4 (210 x 297 mm), trình bày theo chiều dài.",CC.chung);
    const mm=v=>Math.round(v/56.7*10)/10;
    if(tg.top!=null){
      if(mm(tg.top)<20||mm(tg.top)>25)them("loi","Trang","Lề trên "+mm(tg.top)+" mm","Cách mép trên 20 – 25 mm.",CC.chung);
      if(mm(tg.bottom)<20||mm(tg.bottom)>25)them("loi","Trang","Lề dưới "+mm(tg.bottom)+" mm","Cách mép dưới 20 – 25 mm.",CC.chung);
      if(mm(tg.left)<30||mm(tg.left)>35)them("loi","Trang","Lề trái "+mm(tg.left)+" mm","Cách mép trái 30 – 35 mm.",CC.chung);
      if(mm(tg.right)<15||mm(tg.right)>20)them("loi","Trang","Lề phải "+mm(tg.right)+" mm","Cách mép phải 15 – 20 mm.",CC.chung);
    }
    if(tg.font&&tg.font.length)them("loi","Trang","Có chữ không dùng Times New Roman","Phông khác: "+tg.font.slice(0,5).join(", ")+". Toàn văn bản dùng Times New Roman.",CC.chung);
    if(tg.soTrang===false)them("nen","Trang","Chưa đánh số trang","Số trang bằng chữ số Ả Rập, cỡ 13 – 14, canh giữa lề trên, không hiện ở trang đầu.",CC.chung);
    if(tg.soTrang&&tg.trangDauCoSo)them("loi","Trang","Trang đầu có hiện số trang","Không hiển thị số trang thứ nhất.",CC.chung);
    if(tg.trangTrangCuoi)them("nen","Trang","Có trang trắng thừa ở cuối","Xóa các đoạn trống, ngắt trang thừa cuối văn bản.",null);
    /* đoạn nội dung */
    const doan=thanND.filter(d=>d.dd&&d.goc.length>60);
    const coSai=doan.filter(d=>d.dd.sz&&(d.dd.sz<13||d.dd.sz>14));
    if(coSai.length)them("loi","Nội dung","Cỡ chữ nội dung "+[...new Set(coSai.map(d=>d.dd.sz))].join(", "),"Nội dung cỡ 13 đến 14 ("+coSai.length+" đoạn).",CC.nd,coSai[0].i);
    const luiSai=doan.filter(d=>(d.dd.lui||0)<540||(d.dd.lui||0)>740);
    if(luiSai.length)them("nen","Nội dung","Lùi đầu dòng "+(Math.round((luiSai[0].dd.lui||0)/567*100)/100)+" cm","Lùi đầu dòng 1 cm đến 1,27 cm ("+luiSai.length+" đoạn).",CC.nd,luiSai[0].i);
    const canSai=doan.filter(d=>!["both","distribute"].includes(d.dd.jc));
    if(canSai.length)them("nen","Nội dung","Đoạn văn chưa canh đều hai lề",canSai.length+" đoạn chưa canh đều.",CC.nd,canSai[0].i);
    const dongSai=doan.filter(d=>d.dd.dong&&d.dd.dong>1.55);
    if(dongSai.length)them("nen","Nội dung","Giãn dòng lớn hơn 1,5 lines","Khoảng cách dòng tối thiểu dòng đơn, tối đa 1,5 lines.",CC.nd,dongSai[0].i);
    const doanSai=doan.filter(d=>d.dd.sau!=null&&d.dd.truoc!=null&&d.dd.sau+d.dd.truoc<6);
    if(doanSai.length>doan.length/2)them("nen","Nội dung","Khoảng cách giữa các đoạn dưới 6 pt","Khoảng cách giữa các đoạn văn tối thiểu 6 pt.",CC.nd,doanSai[0].i);
  }

  const thuTu={loi:0,nen:1,doichieu:2,goiy:3};
  kq.sort((a,b)=>thuTu[a.muc]-thuTu[b.muc]||(a.dong??-1)-(b.dong??-1));
  return {loai,dong:D,kq};
}

function vanBanThanhDong(d){
  const L=LOAI_VB[d.loai],ra=[];const t=x=>ra.push({chu:x});
  if(d.chuQuan)dsDong(d.chuQuan.toUpperCase()).forEach(t);dsDong(String(d.coQuan||"").toUpperCase()).forEach(t);
  t("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM");t(tieuNgu());t(dongSo(d).replace(/\u00a0/g,""));t(dongNgay(d).replace(/\u00a0/g," "));
  if(d.loai==="congvan")t("V/v "+(d.trichYeu||""));else{t(L.tenLoai);t("Về việc "+(d.trichYeu||""));}
  const kg=dsDong(d.kinhGui).map(x=>x.replace(/^[-–]\s*/,"").replace(/[.;]$/,""));
  if(kg.length===1)t("Kính gửi: "+kg[0]);else if(kg.length){t("Kính gửi: - "+kg[0]+";");kg.slice(1).forEach((x,i)=>t("- "+x+(i<kg.length-2?";":".")));}
  khoiCoKetThuc(d).forEach(k=>t(k.kieu==="muc"?k.so+". "+(QU.laMaInHoa?k.chu.toUpperCase():k.chu):k.kieu==="khoan"?k.so+" "+[k.dam,k.chu].filter(Boolean).join(" "):k.kieu==="diem"?k.so+" "+[k.tieu,k.chu].filter(Boolean).join(" "):k.chu));
  if(L.coTaiLieu&&dsDong(d.taiLieu).length)t("Tài liệu kèm theo: …");
  t("Nơi nhận:");dongNoiNhan(d,kg.length>0).forEach(t);dongKy(d).forEach(t);if(d.hoTen)t(d.hoTen);
  return ra;
}
