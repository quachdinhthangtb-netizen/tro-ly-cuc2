/* ===== HÔM NAY: trang mở đầu =====
   Một màn nhìn là biết: công văn sắp hạn, quá hạn; việc QLCV sắp hạn; phiếu chờ mình; báo cáo kỳ này.
   Kèm nhắc hạn (thông báo Chrome khi còn 1 ngày) và hộp cài đặt lần đầu cho người mới. */
const hnNgay=n=>{const d=new Date();d.setDate(d.getDate()+n);return khoa(d);};
const hnCong=(iso,n)=>{const d=new Date(iso+"T00:00");let k=0;while(k<n){d.setDate(d.getDate()+1);if(d.getDay()%6)k++;}return khoa(d);};
function hnPhieu(){try{return JSON.parse(localStorage.getItem("c2-phieu-tomtat")||"null")||{soCan:0,soQua:0,can:[]};}catch(e){return {soCan:0,soQua:0,can:[]};}}
function hnViec(){const hn=homNay(),moc=hnCong(hn,3);
  return dsCV().filter(c=>!/Hoàn thành/.test(c.trangThai||"")).map(c=>({c,h:ngayISO(c.han)})).filter(x=>x.h&&x.h<=moc).sort((a,b)=>a.h<b.h?-1:1);}
function hnCanLam(){const hn=homNay(),moc=hnCong(hn,2),L=[];
  dsVB().filter(v=>chuaXL(v)&&!(v.doMat&&v.doMat!=="Thường")).forEach(v=>{const h=hanCua(v);if(h&&h<=moc)L.push({loai:"cv",h,tieu:v.soKH+" · "+String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""),phu:v.donVi,mo:"hnMoCV('"+v.id+"')"});});
  hnViec().forEach(({c,h})=>L.push({loai:"qlcv",h,tieu:c.title,phu:"QLCV · "+(c.bang||c.khongGian||""),mo:"hnMoViec('"+c.id+"')"}));
  (hnPhieu().can||[]).forEach(p=>L.push({loai:"phieu",h:String(p.due||"").slice(0,10),tieu:(p.icon||"")+" "+p.code+" · "+p.ten,phu:"Phiếu "+p.tt+(p.nguoi?" · "+p.nguoi:""),mo:"hnMoPhieu()"}));
  return L.sort((a,b)=>(a.h||"9")<(b.h||"9")?-1:1);}
function hnMoCV(id){moTrang("ngoai");chonCV(id);}
function hnMoViec(id){chay("Đang mở việc trên QLCV",()=>thaoTac("qlcv_mo",{taskId:id},60000));}
function hnMoPhieu(){if(window.parent!==window)parent.postMessage({mo:"phieu",trang:"phieu"},"*");else bao("Mở phần Phiếu trực tuyến trong Trợ lý Cục 2");}
const hnHan=h=>{if(!h)return "không ghi hạn";const hn=homNay();if(h<hn)return "quá hạn "+demLVcv(h,hn)+" ngày LV";if(h===hn)return "hạn hôm nay";const d=demLVcv(hn,h);return d<=1?"còn 1 ngày":"còn "+d+" ngày LV";};

/* ---------- hàng đợi ưu tiên ----------
   Theo trình tự giải quyết, theo dõi, đôn đốc văn bản đến (NĐ 30/2020/NĐ-CP) và ma trận khẩn cấp / quan trọng:
   LÀM NGAY: quá hạn, hạn hôm nay, hỏa tốc / thượng khẩn / khẩn, phiếu đến hạn.
   TRONG 2 NGÀY LV: sắp hạn; văn bản chủ trì, phối hợp đến đã 5 ngày LV mà chưa ghi hạn (cần đôn đốc).
   LÊN LỊCH: chủ trì, phối hợp còn hạn xa hoặc chưa ghi hạn; việc QLCV hạn trong 10 ngày LV.
   ĐỂ BIẾT: vai trò để biết, đọc rồi đánh dấu đã xử lý.
   Trong mỗi nhóm: độ khẩn cao trước, hạn sớm trước, xử lý chính trước phối hợp, đến lâu trước. */
const HN_NHOM=[["ngay","LÀM NGAY","#FF5C7A"],["sap","TRONG 2 NGÀY LV","#FFD166"],["lich","LÊN LỊCH","#4CC9F0"],["biet","ĐỂ BIẾT","#94A3B8"]];
function hnKhanMuc(s){s=String(s||"").toLowerCase();return /hỏa|hoả/.test(s)?3:/thượng/.test(s)?2:/khẩn/.test(s)?1:0;}
function hnUuTien(){const hn=homNay(),moc=hnCong(hn,2),xa=hnCong(hn,10),L=[];
  dsVB().filter(v=>chuaXL(v)&&!(v.doMat&&v.doMat!=="Thường")).forEach(v=>{
    const h=hanCua(v),hs=NG().hs[v.id],km=Math.max(hnKhanMuc(v.doKhan),hnKhanMuc(hs&&hs.kq&&hs.kq.khan)),vai=v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB";
    const den=ngayISO(v.ngayDen),tuoi=den&&den<hn?demLVcv(den,hn):0;let nhom,ly;
    if(h&&h<hn){nhom="ngay";ly="Quá hạn "+demLVcv(h,hn)+" ngày LV";}
    else if(km){nhom="ngay";ly=["","Khẩn","Thượng khẩn","Hỏa tốc"][km]+(h?" · "+hnHan(h):"");}
    else if(h===hn){nhom="ngay";ly="Hạn hôm nay";}
    else if(h&&h<=moc){nhom="sap";ly=hnHan(h);}
    else if(vai==="DB"){nhom="biet";ly="Để biết";}
    else if(!h&&tuoi>=5){nhom="sap";ly="Đến "+tuoi+" ngày LV, chưa có hạn";}
    else{nhom="lich";ly=h?hnHan(h):"Chưa ghi hạn";}
    L.push({nhom,ly,h,km,vai,tuoi,so:v.soKH||v.soDen||"",tieu:String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""),phu:TEN_VAI[vai]+(v.donVi?" · "+v.donVi:""),mo:"hnMoCV('"+v.id+"')"});});
  dsCV().filter(c=>!/Hoàn thành/.test(c.trangThai||"")).forEach(c=>{const h=ngayISO(c.han);if(!h||h>xa)return;
    L.push({nhom:h<=hn?"ngay":h<=moc?"sap":"lich",ly:hnHan(h),h,km:0,vai:"XLC",tuoi:0,so:"QLCV",tieu:c.title||"",phu:"Việc QLCV"+(c.bang||c.khongGian?" · "+(c.bang||c.khongGian):""),mo:"hnMoViec('"+c.id+"')"});});
  (hnPhieu().can||[]).forEach(p=>{const h=String(p.due||"").slice(0,10);
    L.push({nhom:h&&h<=hn?"ngay":"sap",ly:h?hnHan(h):"Chờ bạn duyệt",h,km:0,vai:"XLC",tuoi:0,so:p.code||"Phiếu",tieu:p.ten||"",phu:"Phiếu "+(p.tt||"")+(p.nguoi?" · "+p.nguoi:""),mo:"hnMoPhieu()"});});
  const gn={ngay:0,sap:1,lich:2,biet:3},vt={XLC:0,PH:1,DB:2},hk=x=>x.h||"9999";
  return L.sort((a,b)=>gn[a.nhom]-gn[b.nhom]||b.km-a.km||(hk(a)<hk(b)?-1:hk(a)>hk(b)?1:0)||vt[a.vai]-vt[b.vai]||b.tuoi-a.tuoi);}
/* bản tin một đoạn: bao nhiêu việc, hạn ngày nào, nên làm gì trước */
function hnBanTin(ut,ten){const dem=k=>ut.filter(x=>x.nhom===k).length,cv=ut.filter(x=>x.so!=="QLCV"&&x.mo.startsWith("hnMoCV")),hn=homNay();
  const qua=cv.filter(x=>x.h&&x.h<hn).length,homn=cv.filter(x=>x.h===hn).length,khan=cv.filter(x=>x.km).length,coHan=cv.filter(x=>x.h&&x.h>=hn).map(x=>x.h).sort();
  if(!ut.length)return '<b>'+es(ten.charAt(0).toUpperCase()+ten.slice(1))+'</b> không có công văn, việc nào đang chờ. Bấm <a class="hnKhai" onclick="hnDongBo()">đồng bộ</a> để lấy mới từ QLVB, QLCV.';
  const Ten=ten.charAt(0).toUpperCase()+ten.slice(1);let s='<b>'+es(Ten)+'</b> có <b>'+cv.length+'</b> công văn chưa xử lý';
  const ct=[qua&&'<span class="d">'+qua+' quá hạn</span>',homn&&'<span class="v">'+homn+' hạn hôm nay</span>',khan&&'<span class="d">'+khan+' khẩn</span>'].filter(Boolean);
  if(ct.length)s+=' ('+ct.join(", ")+')';
  if(coHan.length)s+='; hạn gần nhất <b>'+ngayVN(coHan[0])+'</b>';
  s+='. Hàng đợi: <b>'+dem("ngay")+'</b> làm ngay, <b>'+dem("sap")+'</b> trong 2 ngày LV, <b>'+dem("lich")+'</b> lên lịch, <b>'+dem("biet")+'</b> để biết.';
  const dau=ut[0];if(dau&&dau.nhom!=="biet")s+='<br>Nên làm trước: <a class="hnKhai" onclick="'+dau.mo+'">'+es(dau.so)+' · '+es(String(dau.tieu).slice(0,90))+'</a> <em>('+es(dau.ly)+')</em>';
  return s;}
/* lịch hạn 10 ngày làm việc tới, cột đầu là số đã quá hạn */
function hnLichHan(ut){const hn=homNay(),ngay=[hn];for(let i=1;i<10;i++)ngay.push(hnCong(hn,i));const coH=ut.filter(x=>x.h&&x.nhom!=="biet");
  const o=[["QUÁ","",coH.filter(x=>x.h<hn).length,"d"]].concat(ngay.map((k,i)=>{const d=new Date(k+"T00:00");return [i?["CN","T2","T3","T4","T5","T6","T7"][d.getDay()]:"HÔM NAY",ngayVN(k).slice(0,5),coH.filter(x=>x.h===k).length,i?"":"v"];}));
  const mx=Math.max(1,...o.map(x=>x[2]));
  return '<div class="hnLich">'+o.map(([t,n,v,c])=>'<div class="'+c+(v?"":" rong")+'" title="'+v+' việc'+(n?" hạn "+n:" đã quá hạn")+'"><em>'+(v||"")+'</em><i style="height:'+(v?Math.max(8,v/mx*100):3)+'%"></i><b>'+t+'</b><small>'+n+'</small></div>').join("")+'</div>';}
function hnHangDoi(ut,ten){const muc=x=>'<button onclick="'+x.mo+'" title="'+es(x.tieu)+'"><span class="ly">'+es(x.ly.charAt(0).toUpperCase()+x.ly.slice(1))+'</span><b>'+es(x.so)+'</b><span class="tt">'+es(String(x.tieu).slice(0,110))+'</span><small>'+es(x.phu)+'</small></button>';
  return '<section class="chO hnUT"><div class="chTD"><span>◆ HÀNG ĐỢI ƯU TIÊN · XẾP THEO HẠN, ĐỘ KHẨN, VAI TRÒ</span><span>'+ut.length+' VIỆC</span></div>'+
    '<div class="hnTin">'+hnBanTin(ut,ten)+'</div>'+hnLichHan(ut)+
    '<div class="hnCot4">'+HN_NHOM.map(([k,t,m])=>{const a=ut.filter(x=>x.nhom===k);
      return '<div class="hnNhom" style="--m:'+m+'"><div class="t"><b>'+t+'</b><em>'+a.length+'</em></div>'+(a.slice(0,6).map(muc).join("")||'<p class="hnTrong">Không có</p>')+
        (a.length>6?'<a class="hnKhai them" onclick="moTrang(\'ngoai\')">+ '+(a.length-6)+' việc nữa</a>':"")+'</div>';}).join("")+'</div></section>';}

/* ---------- biểu đồ SVG ---------- */
function hnVong(pt,nhan){const r=30,cv=2*Math.PI*r,p=Math.max(0,Math.min(100,pt||0));
  return '<svg viewBox="0 0 80 80" class="hnVong"><circle cx="40" cy="40" r="'+r+'" class="nen"/><circle cx="40" cy="40" r="'+r+'" class="giu" stroke-dasharray="'+(cv*p/100).toFixed(1)+' '+cv.toFixed(1)+'" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle">'+(nhan!=null?nhan:Math.round(p)+"%")+'</text></svg>';}
function hnDuong(ds){const W=520,H=150,max=Math.max(1,...ds.map(d=>Math.max(d.a,d.b)));const x=i=>30+i*(W-50)/(ds.length-1),y=v=>H-24-(v/max)*(H-44);
  const pa=ds.map((d,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(d.a).toFixed(1)).join(" "),pb=ds.map((d,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(d.b).toFixed(1)).join(" ");
  let s='<svg viewBox="0 0 '+W+' '+H+'" class="hnDuong">';[0,1].forEach(t=>{const yy=y(max*t);s+='<line x1="30" x2="'+(W-20)+'" y1="'+yy+'" y2="'+yy+'" class="luoi"/><text x="22" y="'+(yy+3)+'" text-anchor="end" class="tr">'+Math.round(max*t)+'</text>';});
  s+='<path d="'+pa+' L'+x(ds.length-1)+' '+(H-24)+' L'+x(0)+' '+(H-24)+' Z" class="vung"/><path d="'+pa+'" class="a"/><path d="'+pb+'" class="b"/>';
  ds.forEach((d,i)=>{s+='<circle cx="'+x(i)+'" cy="'+y(d.a)+'" r="3.5" class="diem"/><text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle" class="tr">'+d.n+'</text>';});return s+'</svg>';}
function hnCot(ds,cao){const max=Math.max(1,...ds.map(d=>d.v));return '<div class="hnCot" style="height:'+(cao||120)+'px">'+ds.map(d=>'<div><i style="height:'+Math.max(3,d.v/max*100)+'%" class="'+(d.on?"on":"")+'" title="'+d.v+'"></i><span>'+d.n+'</span></div>').join("")+'</div>';}
function hnNhiet(dem,tuan){const hn=new Date(homNay()+"T00:00"),dau=new Date(hn);dau.setDate(hn.getDate()-((hn.getDay()+6)%7)-7*(tuan-1));
  const max=Math.max(1,...Object.values(dem));let o='<div class="hnNhiet"><div class="thu">'+["T2","T3","T4","T5","T6","T7","CN"].map(t=>'<span>'+t+'</span>').join("")+'</div><div class="o" style="grid-template-columns:repeat('+tuan+',1fr)">';
  const thang=[];for(let w=0;w<tuan;w++){const d0=new Date(dau);d0.setDate(dau.getDate()+7*w);if(d0.getDate()<=7)thang.push([w,"Th"+(d0.getMonth()+1)]);
    for(let k=0;k<7;k++){const d=new Date(d0);d.setDate(d0.getDate()+k);const kk=khoa(d),v=dem[kk]||0,tl=d>hn?-1:v?Math.ceil(v/max*4):0;
      o+='<i style="grid-column:'+(w+1)+';grid-row:'+(k+1)+'" class="m'+tl+'" title="'+ngayVN(kk)+": "+v+' văn bản"></i>';}}
  return '<div><div class="hnThang" style="grid-template-columns:repeat('+tuan+',1fr)">'+thang.map(([w,t])=>'<span style="grid-column:'+(w+1)+'">'+t+'</span>').join("")+'</div>'+o+'</div></div></div>';}

/* ---------- trang ---------- */
/* Thẻ trạng thái đầu trang: đăng nhập QLVB/QLCV (phần mềm máy), báo cáo đến kỳ, dữ liệu mẫu. */
function hnTrangThai(){const the=[],gio=t=>new Date(t).toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"});
  if(C2APP)[["qlvb","QLVB"],["qlcv","QLCV"]].forEach(([k,ten])=>{const s=NOI.tt[k];
    if(!s)the.push('<div class="hnTT"><i style="--c:#94a3b8"></i><span><b>'+ten+'</b> chưa kiểm tra</span><button class="btn" onclick="hnKiemQL(\''+k+'\')">Kiểm tra '+ten+'</button></div>');
    else if(s.ok)the.push('<div class="hnTT"><i style="--c:#22c55e"></i><span><b>'+ten+'</b> đã kết nối · lấy lúc '+gio(s.at)+'</span></div>');
    else the.push('<div class="hnTT"><i style="--c:'+(s.canDN?"#f59e0b":"#ef4444")+'"></i><span><b>'+ten+'</b> '+(s.canDN?"cần đăng nhập":"chưa lấy được: "+es(s.loi.slice(0,90)))+'</span><button class="btn pri" onclick="dangNhapQL(\''+k+'\')">Đăng nhập '+ten+'</button></div>');});
  else if(NG().hnMau&&!NOI.co)the.push('<div class="hnTT"><i style="--c:#f59e0b"></i><span>Đang hiện <b>dữ liệu (mẫu)</b>, chưa kết nối QLVB/QLCV</span></div>');
  (typeof BC_CHO!=="undefined"?BC_CHO:[]).forEach(c=>the.push('<div class="hnTT"><i style="--c:#60a5fa"></i><span>Đến kỳ <b>'+es(c.ten.toLowerCase())+'</b></span><button class="btn pri" onclick="taoBCDenKy(\''+c.loai+'\')">Tạo báo cáo</button></div>'));
  return the.length?'<div class="hnTTs">'+the.join("")+'</div>':"";}
function veHomNay(){if(C2APP&&NG().hnMau){/* phần mềm máy: bỏ dữ liệu mẫu bản cũ đã lưu (chỉ khi danh sách đúng là toàn văn bản mẫu) */
    const n=NG(),mau=new Set(MAU_DS.map(x=>x.id)),r=(n.qlvb||{}).rows||[];
    if(r.length&&r.every(x=>mau.has(x.id))){if(n.qlcv&&n.qlvb&&Math.abs((n.qlcv.at||0)-(n.qlvb.at||0))<2000)delete n.qlcv;delete n.qlvb;}
    delete n.hnMau;luu();}
  const vb=dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")),cv=dsCV(),hn=homNay(),moc=hnCong(hn,2),ph=hnPhieu();
  if(!vb.length&&!cv.length&&!NOI.co&&!NG().hnMau){NG().hnMau=1;Promise.all([MOPHONG.qlvb_ds(),MOPHONG.qlcv_ds()]).then(([a,b])=>{NG().qlvb={at:Date.now(),rows:a.rows};NG().qlcv={at:Date.now(),rows:b.rows};luu();if(TRANG==="homnay")veHomNay();});}
  const chua=vb.filter(chuaXL),qua=vb.filter(quaHan),sap=chua.filter(v=>{const h=hanCua(v);return h&&h>=hn&&h<=moc;}),viec=hnViec(),canLam=hnCanLam(),ut=hnUuTien();
  const ten=(CFG.toi&&CFG.toi.ten)||"bạn",t=new Date(),thu=["Chủ nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"][t.getDay()];
  /* 7 ngày gần nhất: văn bản đến và đã xử lý */
  const d7=[...Array(7)].map((_,i)=>{const k=hnNgay(i-6),den=vb.filter(v=>ngayISO(v.ngayDen)===k);return {n:ngayVN(k).slice(0,5),a:den.length,b:den.filter(v=>!chuaXL(v)).length};});
  const tuan7=d7.reduce((s,d)=>s+d.a,0),tuanTruoc=vb.filter(v=>{const k=ngayISO(v.ngayDen);return k>=hnNgay(-13)&&k<=hnNgay(-7);}).length;
  const tang=tuanTruoc?Math.round((tuan7-tuanTruoc)/tuanTruoc*100):0;
  /* mô-đun */
  const thangNay=hn.slice(0,7),vbThang=vb.filter(v=>(ngayISO(v.ngayDen)||"").startsWith(thangNay));
  const xlc=vb.filter(v=>v.vai==="XLC"||v.vai==="PH"),coDT=xlc.filter(v=>{const h=NG().hs[v.id]||{};return h.duThaoSua||h.daChep||!chuaXL(v);});
  const cvThang=cv.filter(c=>(ngayISO(c.han)||"").startsWith(thangNay)),cvXong=cvThang.filter(c=>/Hoàn thành/.test(c.trangThai||""));
  const kT=kyBC("tuan"),kM=kyBC("thang"),coBC=k=>BC().ds.some(x=>x.loai===k.loai&&x.tu===k.tu);const soBC=(coBC(kT)?1:0)+(coBC(kM)?1:0);

  const bay=(f,tl)=>[...Array(7)].map((_,i)=>{const d=new Date(hn+"T00:00");d.setDate(d.getDate()-((d.getDay()+6)%7)+i);const k=khoa(d);return {n:["T2","T3","T4","T5","T6","T7","CN"][i],v:f(k),on:tl?k>=hn:k<=hn};});
  const modun=[
    ["✉","Công văn đến",vbThang.length?vbThang.filter(v=>!chuaXL(v)).length/vbThang.length*100:0,vbThang.filter(v=>!chuaXL(v)).length+" / "+vbThang.length+" đã xử lý tháng này",bay(k=>vb.filter(v=>ngayISO(v.ngayDen)===k).length),"moTrang('ngoai')"],
    ["✎","Phúc đáp, dự thảo",xlc.length?coDT.length/xlc.length*100:0,coDT.length+" / "+xlc.length+" văn bản cần ý kiến",bay(k=>xlc.filter(v=>hanCua(v)===k).length),"moTrang('ngoai')"],
    ["▦","Công việc QLCV",cvThang.length?cvXong.length/cvThang.length*100:0,cvXong.length+" / "+cvThang.length+" việc hạn tháng này",bay(k=>cv.filter(c=>ngayISO(c.han)===k).length),"layCV()"],
    ["📊","Báo cáo kỳ này",soBC*50,soBC+" / 2 báo cáo tuần, tháng",bay(k=>BC().ds.filter(x=>khoa(new Date(x.taoLuc))===k).length),"moTrang('baocao')"]];
  /* lịch nhiệt 20 tuần */
  const dem={};vb.forEach(v=>{const k=ngayISO(v.ngayDen);if(k)dem[k]=(dem[k]||0)+1;});
  const thangTruoc=(()=>{const d=new Date(hn+"T00:00");d.setDate(0);return khoa(d).slice(0,7);})(),vbTT=vb.filter(v=>(ngayISO(v.ngayDen)||"").startsWith(thangTruoc));
  const tlXL=a=>a.length?Math.round(a.filter(v=>!chuaXL(v)).length/a.length*100):0;
  /* hạn trong tuần */
  const hanTuan=bay(k=>vb.filter(v=>chuaXL(v)&&hanCua(v)===k).length+cv.filter(c=>!/Hoàn thành/.test(c.trangThai||"")&&ngayISO(c.han)===k).length,1);
  const nhacBat=!!(CFG.nhac&&CFG.nhac.bat);
  const ic={cv:"✉",qlcv:"▦",phieu:"▤"};
  /* ----- giao diện HUD neon ----- */
  const d30=[...Array(30)].map((_,i)=>{const k=hnNgay(i-29);return vb.filter(v=>ngayISO(v.ngayDen)===k).length;});
  const x30=[...Array(30)].map((_,i)=>{const k=hnNgay(i-29);return vb.filter(v=>ngayISO(v.ngayDen)===k&&!chuaXL(v)).length;});
  const c30=[...Array(30)].map((_,i)=>{const k=hnNgay(i-29);return cv.filter(c=>ngayISO(c.han)===k).length;});
  const d56=[...Array(56)].map((_,i)=>{const k=hnNgay(i-55);return vb.filter(v=>ngayISO(v.ngayDen)===k).length;});
  const homNayDen=vb.filter(v=>ngayISO(v.ngayDen)===hn).length,cvDang=cv.filter(c=>!/Hoàn thành/.test(c.trangThai||""));
  const vaiDem={XLC:0,PH:0,DB:0};vb.forEach(v=>{const k=v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB";vaiDem[k]++;});const tongVai=Math.max(1,vb.length);
  const dv=Object.entries(vb.reduce((a,v)=>{const k=v.donVi||"Khác";a[k]=(a[k]||0)+1;return a;},{})).sort((a,b)=>b[1]-a[1]).slice(0,6),mxDv=Math.max(1,...dv.map(x=>x[1]));
  const khung=(td,than,cls,phu)=>'<section class="hh '+(cls||"")+'"><div class="hhTD"><span>'+td+'</span>'+(phu||"")+'</div>'+than+'</section>';
  const icRail=[["◎","HÔM NAY","moTrang('homnay')"],["✉","CÔNG VĂN","moTrang('ngoai')"],["▤","PHIẾU","hnMoPhieu()"],["📊","BÁO CÁO","moTrang('baocao')"],["⚙","CẤU HÌNH","moTrang('caidat')"]];
  const vong=(pt,nhan)=>{const r=26,cv2=2*Math.PI*r;return '<svg viewBox="0 0 70 70" class="hhVong"><circle cx="35" cy="35" r="'+r+'" class="n"/><circle cx="35" cy="35" r="'+r+'" class="g" stroke-dasharray="'+(cv2*pt/100).toFixed(1)+' 999" transform="rotate(-90 35 35)"/><circle cx="35" cy="35" r="17" class="t"/><circle cx="35" cy="35" r="7" class="c"/></svg>';};
  const mang='<svg viewBox="0 0 70 70" class="hhMang">'+[[35,35],[14,18],[56,16],[60,46],[20,56],[38,10],[8,38],[48,60]].map((q,i,A)=>(i?'<line x1="35" y1="35" x2="'+q[0]+'" y2="'+q[1]+'"/>'+(i>1?'<line x1="'+A[i-1][0]+'" y1="'+A[i-1][1]+'" x2="'+q[0]+'" y2="'+q[1]+'"/>':""):"")+'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+(i?2.6:4.5)+'"/>').join("")+'</svg>';
  const pct=n=>Math.round(n/tongVai*100);
  const vongVai=(()=>{let g=0;const R=46,C=2*Math.PI*R;return '<svg viewBox="0 0 120 120" class="hhDonut">'+[["XLC","#4EA8F0"],["PH","#F59331"],["DB","#E8453C"]].map(([k,m])=>{const l=vaiDem[k]/tongVai*C;const s='<circle cx="60" cy="60" r="'+R+'" stroke="'+m+'" stroke-dasharray="'+Math.max(0,l-2).toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-g).toFixed(1)+'" transform="rotate(-90 60 60)"/>';g+=l;return s;}).join("")+'<circle cx="60" cy="60" r="30" class="tr"/></svg>';})();
  const bc=(ok,nhan)=>'<div class="hhTT"><span>'+nhan+'</span><i><b style="width:'+(ok?100:18)+'%"></b></i><em class="'+(ok?"":"x")+'">'+(ok?"SẴN SÀNG":"CHƯA")+'</em></div>';
  /* ----- bàn làm việc: lõi điều phối (khối hạt) nối tác vụ bên trái và văn bản gần đây bên phải ----- */
  const ttQ=NOI.tt.qlvb,dbOn=!!(C2APP&&(!ttQ||!ttQ.ok)),denKy=(typeof BC_CHO!=="undefined"?BC_CHO:[]);
  const canYK=xlc.length-coDT.length,quaSap=qua.length+sap.length;
  /* tác vụ theo thứ tự xử lý một công văn: lấy về → đọc → hạn → phúc đáp → giao việc; rồi phiếu, báo cáo */
  const TV=[
    ["DB","ĐỒNG BỘ QLVB, QLCV",vb.length,d30,(NG().qlvb||{}).at?"lấy lúc "+gio((NG().qlvb||{}).at).slice(0,5)+" · bấm để lấy lại":"chưa lấy · bấm để đồng bộ","hnDongBo()",dbOn],
    ["CV","CÔNG VĂN CHƯA XỬ LÝ",chua.length,x30,"+"+homNayDen+" đến hôm nay","moTrang('ngoai')",chua.length>0],
    ["HN","SẮP HẠN, QUÁ HẠN",quaSap,hanTuan.map(x=>x.v),qua.length+" quá hạn · "+sap.length+" sắp hạn (2 ngày LV)","hnMoGap()",quaSap>0],
    ["PD","PHÚC ĐÁP, DỰ THẢO",canYK,null,canYK?canYK+" văn bản cần ý kiến, dự thảo":"không có văn bản chờ ý kiến","moTrang('ngoai')",canYK>0],
    ["GV","VIỆC QLCV",cvDang.length,c30,viec.length+" việc hạn trong 3 ngày LV","moTrang('ngoai')",viec.length>0],
    ["PH","PHIẾU CHỜ BẠN",ph.soCan||0,null,(ph.soQua||0)+" phiếu quá hạn · bấm để mở","hnMoPhieu()",(ph.soCan||0)>0],
    ["BC","BÁO CÁO TUẦN, THÁNG",soBC+"/2",null,denKy.length?"đến kỳ "+denKy.map(c=>c.ten.toLowerCase()).join(", ")+" · bấm để tạo":"đã đủ báo cáo kỳ này","moTrang('baocao')",denKy.length>0]];
  const theTV=([ma,ten,so,ls,phu,mo,on])=>'<div class="chThe bam '+(on?"on":"")+'" data-ma="'+ma+'" style="--m:'+CH_MAU[ma]+'" onclick="'+mo+'" title="'+es(ten)+'"><div class="d"><b>'+ma+'</b><span>'+ten+'</span><em>'+so+'</em></div>'+
    chSpark(ls&&ls.some(x=>x)?ls:[0,0],CH_MAU[ma],150,20)+'<small>'+es(phu)+'</small></div>';
  /* văn bản gần đây: theo ngày đến, mới nhất trước */
  const gan=vb.slice().sort((a,b)=>(ngayISO(b.ngayDen)||"").localeCompare(ngayISO(a.ngayDen)||"")).slice(0,9);
  const nhanVB=v=>{const h=hanCua(v);if(!chuaXL(v))return ["XONG","#3DDC97"];if(h&&h<hn)return ["QUÁ HẠN","#FF5C7A"];if(h&&h<=moc)return ["SẮP HẠN","#FFD166"];return ["CHƯA XL","#4CC9F0"];};
  const chip=(k,v,cls)=>'<span class="'+(cls||"")+'"><i>'+k+'</i><b>'+v+'</b></span>';
  $("trang").innerHTML='<div class="ch hnBan">'+
   '<div class="chBang"><span class="ten">◢ TRỢ LÝ CỤC 2 <em>//</em> '+thu.toUpperCase()+' '+ngayVN(hn)+'</span>'+
     chip("CHÀO",es(ten).toUpperCase()+(CFG.daCaiDat?'':' · <a class="hnKhai" onclick="caiDatDau(1)">KHAI BÁO</a>'))+chip("ĐẾN HÔM NAY",homNayDen)+chip("CHƯA XỬ LÝ",chua.length,chua.length?"x":"")+
     chip("SẮP HẠN",sap.length,sap.length?"v":"")+chip("QUÁ HẠN",qua.length,qua.length?"d":"")+chip("VIỆC QLCV",cvDang.length)+chip("PHIẾU",ph.soCan||0)+
     '<span class="gio">'+(nhacBat?'<a class="hnKhai" onclick="hnNhacBat()">🔔 NHẮC HẠN BẬT</a>':'<a class="hnKhai" onclick="hnNhacBat()">🔕 BẬT NHẮC HẠN</a>')+'</span></div>'+
   hnTrangThai()+hnHangDoi(ut,ten)+
   '<section class="chO chSan"><div class="chTD"><span>◆ BÀN LÀM VIỆC · '+TV.length+' TÁC VỤ · BẤM ĐỂ MỞ</span><span>'+(canLam.length?'<span class="v">● '+canLam.length+' VIỆC CẦN LÀM TRƯỚC</span>':'<span>○ KHÔNG CÓ VIỆC GẤP</span>')+'</span></div>'+
     '<div class="chSanTrong" id="chSanTrong"><div class="chTrai" id="chTrai">'+TV.map(theTV).join("")+'</div><canvas id="chHat" data-nhan="TRỢ LÝ CỤC 2"></canvas>'+
     '<div class="chPhai" id="chPhai"><div class="chTD"><span>VĂN BẢN GẦN ĐÂY</span><span>'+vb.length+'</span></div>'+
       (gan.map(v=>{const [n,m]=nhanVB(v);return '<div class="chVB" style="--m:'+m+'" onclick="hnMoCV(\''+v.id+'\')" title="'+es(v.trichYeu||"")+'"><div><b>'+es(v.soKH||v.soDen||"")+'</b><small>'+es(String(v.trichYeu||v.donVi||"").replace(/^CV gửi Cục 2\s*/i,"")).slice(0,60)+'</small></div><em>'+n+'</em></div>';}).join("")||
        '<div class="hnTrong">Chưa có văn bản.<br><a class="hnKhai" onclick="hnDongBo()">Đồng bộ QLVB</a> để lấy văn bản đến.</div>')+'</div></div></section>'+
   '<div class="hnChan">VĂN BẢN MẬT KHÔNG ĐƯỢC ĐỌC, KHÔNG ĐƯỢC XỬ LÝ TRÊN PHẦN MỀM</div></div>';
  chBatDau();}
/* thẻ "Sắp hạn, quá hạn": mở việc gấp nhất, không có thì mở Công văn đến */
function hnMoGap(){const x=hnUuTien().find(y=>y.nhom==="ngay"||y.nhom==="sap")||hnCanLam()[0];if(x)new Function(x.mo)();else moTrang("ngoai");}
function hnVach(a){const mx=Math.max(1,...a),w=4,g=2;return '<svg viewBox="0 0 '+(a.length*(w+g))+' 30" preserveAspectRatio="none" class="hhVach">'+a.map((v,i)=>'<rect x="'+i*(w+g)+'" y="'+(30-Math.max(1.5,v/mx*28))+'" width="'+w+'" height="'+Math.max(1.5,v/mx*28)+'"/>').join("")+'</svg>';}
function hnSong(a){const mx=Math.max(1,...a),W=600,H=110;const p=a.map((v,i)=>(i/(a.length-1)*W).toFixed(1)+","+(H-6-v/mx*(H-16)).toFixed(1)).join(" ");
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" class="hhSong">'+[0,1,2,3].map(i=>'<line x1="0" x2="'+W+'" y1="'+(10+i*30)+'" y2="'+(10+i*30)+'"/>').join("")+'<polygon points="0,'+H+' '+p+' '+W+','+H+'" class="v"/><polyline points="'+p+'"/></svg>';}
/* não khung lưới: điểm trên hai bán cầu, nối điểm gần, quay chậm, chùm sáng và bệ đỡ */
let HN_NAO=null;
function hnNao(){const cv=$("hhNao");if(!cv)return;const P=[];let r=11;const ng=()=>{r=(r*16807)%2147483647;return r/2147483647;};
  for(let i=0;i<380;i++){const ben=i%2?1:-1,u=ng()*Math.PI*2,v=Math.acos(2*ng()-1);let x=Math.sin(v)*Math.cos(u),y=Math.cos(v),z=Math.sin(v)*Math.sin(u);
    const nh=1+.05*Math.sin(4*u+2*v)+.035*Math.sin(7*v);x=Math.abs(x)*.62*nh*ben+ben*.07;y=y*.72*nh;z=z*1.05*nh;if(y<-.45)y=-.45+(y+.45)*.3;P.push([x,y,z]);}
  const E=[];P.forEach((a,i)=>{const d=P.map((b,j)=>[j,(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2]).filter(x=>x[0]!==i).sort((x,y)=>x[1]-y[1]).slice(0,3);d.forEach(([j])=>{if(i<j)E.push([i,j]);});});
  const st={};HN_NAO=st;let t=0;
  function ve(){if(HN_NAO!==st||!cv.isConnected)return;const dpr=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect(),W=b.width,H=b.height;
    if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    t+=.006;const cx=W/2,cy=H*.4,S=Math.min(W*.4,H*.4),c=Math.cos(t),s=Math.sin(t);
    const Q=P.map(p=>{const x=p[0]*c-p[2]*s,z=p[0]*s+p[2]*c,f=3/(3+z);return [cx+x*S*f,cy-p[1]*S*f,z];});
    /* bệ và chùm sáng */
    const by=H*.86;const gr=g.createLinearGradient(0,cy+S*.5,0,by);gr.addColorStop(0,"rgba(78,168,240,0)");gr.addColorStop(1,"rgba(78,168,240,.28)");
    g.fillStyle=gr;g.beginPath();g.moveTo(cx-S*.35,cy+S*.45);g.lineTo(cx+S*.35,cy+S*.45);g.lineTo(cx+S*.75,by);g.lineTo(cx-S*.75,by);g.fill();
    for(let k=0;k<4;k++){g.strokeStyle="rgba(78,168,240,"+(.7-k*.15)+")";g.lineWidth=k?1:2;g.setLineDash(k%2?[6,8]:[]);g.lineDashOffset=-t*60*(k%2?1:-1);
      g.beginPath();g.ellipse(cx,by,S*(.55+k*.22),S*(.1+k*.045),0,0,7);g.stroke();}g.setLineDash([]);
    for(let k=0;k<26;k++){const xx=cx+(Math.sin(k*12.9+t*2)*.6)*S*.6,yy=by-((t*80+k*23)%(by-cy-S*.3));g.fillStyle="rgba(150,200,255,.55)";g.fillRect(xx,yy,1.4,1.4);}
    /* lưới não */
    g.shadowColor="#4EA8F0";g.shadowBlur=3;
    E.forEach(([i,j])=>{const a=Q[i],b2=Q[j],al=Math.max(.12,.75-(a[2]+b2[2])*.35);g.strokeStyle="rgba(78,168,240,"+al.toFixed(2)+")";g.lineWidth=.7;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b2[0],b2[1]);g.stroke();});
    Q.forEach((q,i)=>{const al=Math.max(.25,1-q[2]*.5);g.fillStyle="rgba(255,176,102,"+al.toFixed(2)+")";g.beginPath();g.arc(q[0],q[1],i%11?1.1:2.2,0,7);g.fill();});
    g.shadowBlur=0;requestAnimationFrame(ve);}
  requestAnimationFrame(ve);}
/* kiểm tra kết nối bằng một lần lấy dữ liệu: cần đăng nhập thì cửa sổ QLVB/QLCV tự hiện, đăng nhập xong tự ẩn và lấy về */
async function hnKiemQL(k){try{if(k==="qlvb")await layVB();else await layCV();}catch(e){}if(TRANG==="homnay")veHomNay();}
async function hnDongBo(){await layVB();await layCV();if(TRANG==="homnay")veHomNay();}

/* ---------- nhắc hạn ---------- */
function hnThongBao(tieu,than){if(window.parent!==window){parent.postMessage({nhac:{tieu,than}},"*");return;}
  try{if("Notification" in window&&Notification.permission==="granted"){new Notification(tieu,{body:than});return;}}catch(e){}bao(tieu+": "+than);}
async function hnNhacBat(){CFG.nhac=CFG.nhac||{};CFG.nhac.bat=!CFG.nhac.bat;luu();
  if(CFG.nhac.bat){if(window.parent!==window)parent.postMessage({xinNhac:1},"*");else try{if("Notification" in window&&Notification.permission==="default")await Notification.requestPermission();}catch(e){}
    bao("Đã bật nhắc hạn: báo khi công văn hoặc việc QLCV còn 1 ngày");DB.nhacDa={};kiemNhacHan();}else bao("Đã tắt nhắc hạn");
  if(TRANG==="homnay")veHomNay();}
function kiemNhacHan(){if(!CFG.nhac||!CFG.nhac.bat)return;const hn=homNay(),mai=hnCong(hn,1);DB.nhacDa=DB.nhacDa||{};const moi=[];
  dsVB().filter(v=>chuaXL(v)&&!(v.doMat&&v.doMat!=="Thường")).forEach(v=>{const h=hanCua(v);if(h&&h>=hn&&h<=mai)moi.push(["cv"+v.id+h,"Công văn "+v.soKH,(h===hn?"Hạn phúc đáp hôm nay":"Còn 1 ngày, hạn "+ngayVN(h))+" · "+String(v.trichYeu||"").slice(0,90)]);});
  dsCV().filter(c=>!/Hoàn thành/.test(c.trangThai||"")).forEach(c=>{const h=ngayISO(c.han);if(h&&h>=hn&&h<=mai)moi.push(["qc"+c.id+h,"Việc QLCV sắp hạn",(h===hn?"Hạn hôm nay":"Còn 1 ngày, hạn "+ngayVN(h))+" · "+String(c.title||"").slice(0,90)]);});
  const chua=moi.filter(x=>!DB.nhacDa[x[0]]);chua.slice(0,4).forEach(x=>{DB.nhacDa[x[0]]=Date.now();hnThongBao(x[1],x[2]);});
  if(chua.length>4)hnThongBao("Còn "+(chua.length-4)+" việc sắp hạn","Mở Trợ lý Cục 2, trang Hôm nay để xem");
  if(chua.length)luu();document.title=(moi.length?"("+moi.length+") ":"")+"Trợ lý văn bản đến";}

/* ---------- cài đặt lần đầu ---------- */
const PHONG_C2=[["Văn phòng Cục 2","VP"],["Phòng Thống kê và Quản lý án","TK"],["Phòng Cơ yếu","CY"],["Phòng Công nghệ thông tin","CNTT"],["Trung tâm Công nghệ và Dữ liệu số","TTDL"],["Tổ quản lý án","QLA"]];
/* Không tự hiện khi mở phần mềm: mở từ dòng chào trang Hôm nay hoặc Cấu hình (caiDatDau(1)). */
function caiDatDau(ep){if((CFG.daCaiDat&&!ep)||$("hnCai"))return;const d=document.createElement("div");d.id="hnCai";d.className="hnCaiNen";
  d.innerHTML='<div class="hnCai"><div class="caiDau"><b>Thông tin của bạn</b><small>Dùng để điền sẵn vào công văn, báo cáo. Thông tin chỉ lưu trên máy này.</small></div>'+
   '<label>Họ và tên<input class="inp" id="caiTen" placeholder="Nguyễn Văn A"></label>'+
   '<label>Đơn vị<select class="inp" id="caiDV" onchange="$(\'caiKH\').value=this.selectedOptions[0].dataset.kh">'+PHONG_C2.map(p=>'<option data-kh="'+p[1]+'">'+p[0]+'</option>').join("")+'</select></label>'+
   '<div class="hai"><label>Ký hiệu đơn vị<input class="inp" id="caiKH" value="VP"></label><label>Chức vụ<select class="inp" id="caiCV"><option>Chuyên viên</option><option>Kiểm sát viên</option><option>Phó Trưởng phòng</option><option>Trưởng phòng</option><option>Phó Cục trưởng</option><option>Cục trưởng</option></select></label></div>'+
   '<label>Số điện thoại (ghi ở cuối công văn, không bắt buộc)<input class="inp" id="caiSDT"></label>'+
   '<div class="meo">'+(typeof NOI!=="undefined"&&NOI.ungDung?'Sau đó: vào menu <b>Đăng nhập › Mở QLVB</b> và <b>Mở QLCV</b> để đăng nhập bằng tài khoản của bạn (chỉ cần một lần, phần mềm nhớ phiên).':'Sau đó: cài tiện ích Cục 2 trên Chrome, mở trang văn bản đến cá nhân trên QLVB rồi bấm biểu tượng tiện ích, chọn “Lưu trang này” để phần mềm biết địa chỉ hộp văn bản của bạn.')+'</div>'+
   '<div class="nut"><button class="btn" onclick="caiDatXong(true)">Đóng</button><button class="btn pri" onclick="caiDatXong()">Lưu</button></div></div>';
  document.body.appendChild(d);const t=CFG.toi||{};
  if(t.ten){$("caiTen").value=t.ten;if(t.donVi)$("caiDV").value=t.donVi;$("caiKH").value=t.kyHieu||$("caiKH").value;if(t.chucVu)$("caiCV").value=t.chucVu;$("caiSDT").value=t.sdt||"";}
  setTimeout(()=>$("caiTen").focus(),50);}
function caiDatXong(boQua){const ten=$("caiTen").value.trim();if(!boQua&&!ten){$("caiTen").focus();bao("Nhập họ và tên");return;}
  if(!boQua){const dv=$("caiDV").value,kh=$("caiKH").value.trim()||"VP";CFG.toi={ten,donVi:dv,kyHieu:kh,sdt:$("caiSDT").value.trim(),chucVu:$("caiCV").value};
    CFG.donVi=dv;CFG.tenGoi=[dv.toLowerCase(),("phòng "+kh).toLowerCase()];}
  CFG.daCaiDat=true;luu();$("hnCai").remove();ve();if(!boQua)bao("Đã lưu thông tin của "+ten);}
