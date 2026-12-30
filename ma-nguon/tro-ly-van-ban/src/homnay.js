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
function hnMoCV(id){moTrang("ngoai");chonCV(id,"homnay");}
function hnMoViec(id){chay("Đang mở việc trên QLCV",()=>thaoTac("qlcv_mo",{taskId:id},60000));}
function hnMoPhieu(){if(window.parent!==window)parent.postMessage({mo:"phieu",trang:"phieu"},"*");else bao("Mở phần Phiếu trực tuyến trong Trợ lý Cục 2");}
const hnHan=h=>{if(!h)return "không ghi hạn";const hn=homNay();if(h<hn)return "quá hạn "+demLVcv(h,hn)+" ngày LV";if(h===hn)return "hạn hôm nay";const d=demLVcv(hn,h);return d<=1?"còn 1 ngày":"còn "+d+" ngày LV";};

/* ---------- hàng đợi theo vai trò ----------
   Cột theo vai trò của người dùng trên luồng QLVB: ANH XỬ LÝ CHÍNH (luồng giao thẳng), PHỐI HỢP (ghi rõ nơi xử lý chính),
   VIỆC QLCV, PHIẾU. Trong cột: hạn sớm trước (quá hạn lên đầu), chưa ghi hạn xuống cuối; nhãn màu cho mức gấp.
   Theo dõi, đôn đốc văn bản đến (NĐ 30/2020/NĐ-CP): quá hạn trên HN_TON ngày LV, hoặc đến đã hơn HN_TON ngày LV mà chưa ghi hạn,
   gom vào "Tồn cũ" để rà riêng, không lẫn với việc hiện tại. Văn bản để biết thu gọn một dòng.
   Thanh ngày bấm được: lọc các cột theo ngày hạn. */
const HN_TON=20;
const HN_COT=[["xlc","XỬ LÝ CHÍNH · GIAO CHO TÔI","#0B4FA0"],["ph","PHỐI HỢP","#0E7C86"],["qlcv","VIỆC QLCV, PHIẾU · LÊN LỊCH","#2E7D32"]];
const HN_MUC={qua:"#C62828",nay:"#E65100",gan:"#B7791F",xa:"#6B7A90",khong:"#94A3B8"};
function hnKhanMuc(s){s=String(s||"").toLowerCase();return /hỏa|hoả/.test(s)?3:/thượng/.test(s)?2:/khẩn/.test(s)?1:0;}
const hnMuc=(h,hn,moc)=>!h?"khong":h<hn?"qua":h===hn?"nay":h<=moc?"gan":"xa";
function hnUuTien(){const hn=homNay(),moc=hnCong(hn,2),xa=hnCong(hn,10),L=[];
  dsVB().filter(v=>chuaXL(v)&&!(v.doMat&&v.doMat!=="Thường")).forEach(v=>{
    const h=hanCua(v)||"",hs=NG().hs[v.id],km=Math.max(hnKhanMuc(v.doKhan),hnKhanMuc(hs&&hs.kq&&hs.kq.khan)),vai=v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB";
    const den=ngayISO(v.ngayDen),tuoi=den&&den<hn?demLVcv(den,hn):0,tre=h&&h<hn?demLVcv(h,hn):0;
    const cot=vai==="DB"?"biet":(tre>HN_TON||(!h&&!km&&tuoi>HN_TON))?"ton":vai==="XLC"?"xlc":"ph";
    L.push({id:v.id,cot,muc:hnMuc(h,hn,moc),ly:h?hnHan(h):"Chưa ghi hạn"+(tuoi?" · đến "+tuoi+" ngày LV":""),h,km,vai,tuoi,
      so:v.soKH||v.soDen||"",tieu:String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""),
      phu:(vai==="PH"&&v.xlc?"Xử lý chính: "+v.xlc+" · ":"")+(v.donVi?"Gửi từ: "+v.donVi:""),mo:"hnMoCV('"+v.id+"')"});});
  dsCV().filter(c=>!/Hoàn thành/.test(c.trangThai||"")).forEach(c=>{const h=ngayISO(c.han);if(!h||h>xa)return;
    L.push({cot:"qlcv",muc:hnMuc(h,hn,moc),ly:hnHan(h),h,km:0,vai:"XLC",tuoi:0,so:"QLCV",tieu:c.title||"",phu:"Việc QLCV"+(c.bang||c.khongGian?" · "+(c.bang||c.khongGian):""),mo:"hnMoViec('"+c.id+"')"});});
  (hnPhieu().can||[]).forEach(p=>{const h=String(p.due||"").slice(0,10);
    L.push({cot:"qlcv",muc:hnMuc(h,hn,moc),ly:h?hnHan(h):"Chờ bạn duyệt",h,km:0,vai:"XLC",tuoi:0,so:p.code||"Phiếu",tieu:p.ten||"",phu:"Phiếu "+(p.tt||"")+(p.nguoi?" · "+p.nguoi:""),mo:"hnMoPhieu()"});});
  return L.sort(hnXep);}
/* hạn sớm trước; khẩn chưa ghi hạn coi như hạn hôm nay; cùng hạn thì khẩn trước, đến lâu trước */
function hnXep(a,b){const hn=homNay(),k=x=>x.h||(x.km?hn:"9999");return k(a)<k(b)?-1:k(a)>k(b)?1:b.km-a.km||b.tuoi-a.tuoi;}
const hnHoa=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* bản tin một đoạn: bao nhiêu việc theo vai trò, hạn ngày nào, nên làm gì trước */
function hnBanTin(ut,ten){const c=k=>ut.filter(x=>x.cot===k),xl=c("xlc"),ph=c("ph"),ql=c("qlcv");
  if(!xl.length&&!ph.length&&!ql.length&&!c("ton").length)return '<b>'+es(hnHoa(ten))+'</b> không có công văn, việc nào đang chờ. Bấm <a class="hnKhai" onclick="hnDongBo()">đồng bộ</a> để lấy mới từ QLVB, QLCV.';
  const ct=a=>{const q=a.filter(x=>x.muc==="qua").length,g=a.filter(x=>x.muc==="nay"||x.muc==="gan").length,p=[q&&'<span class="d">'+q+' quá hạn</span>',g&&'<span class="v">'+g+' đến hạn trong 2 ngày LV</span>'].filter(Boolean);return p.length?" ("+p.join(", ")+")":"";};
  let s='<b>'+es(hnHoa(ten))+'</b> có <b>'+xl.length+'</b> công văn <b>xử lý chính</b>'+ct(xl)+', <b>'+ph.length+'</b> công văn <b>phối hợp</b>'+ct(ph)+', <b>'+ql.length+'</b> việc QLCV, phiếu trong 10 ngày LV'+ct(ql)+'.';
  s+=' Tồn cũ: <b>'+c("ton").length+'</b> · Để biết: <b>'+c("biet").length+'</b>.';
  const dau=[...xl,...ql,...ph].filter(x=>x.h||x.km).sort(hnXep)[0];
  if(dau)s+='<br>Nên làm trước: <a class="hnKhai" onclick="'+dau.mo+'">'+es(dau.so)+' · '+es(String(dau.tieu).slice(0,90))+'</a> <em>('+es(hnHoa(dau.ly))+(dau.vai==="PH"?", phối hợp":dau.so==="QLCV"?"":", xử lý chính")+')</em>';
  return s;}
/* ---------- danh sách một cột: Hôm nay cần làm / Đang vướng / Sắp tới ----------
   Hôm nay cần làm: hạn hôm nay hoặc trong 2 ngày LV, khẩn chưa ghi hạn, phiếu chờ duyệt, văn bản chờ giao (Trưởng phòng), báo cáo đến kỳ.
   Đang vướng: quá hạn (trong HN_TON ngày LV), QLVB/QLCV cần đăng nhập lại; tồn cũ, để biết bấm để mở.
   Sắp tới: hạn trong 10 ngày LV tới và chưa ghi hạn, thu gọn. */
let HN_MO=null,HN_SAP=false;const HN_THEM={},HN_GIOI=6;
/* hiện HN_GIOI việc đầu, còn lại bấm “+ N việc nữa” */
function hnGioi(k,ds){const het=HN_THEM[k],con=ds.length-HN_GIOI;return (het?ds.slice(0,150):ds.slice(0,HN_GIOI)).map(hnDong).join("")+(con>0?'<a class="hnKhai hnThem" onclick="hnThem(\''+k+'\')">'+(het?"Thu gọn ▲":"+ "+con+" việc nữa ▼")+'</a>':"");}
function hnThem(k){HN_THEM[k]=!HN_THEM[k];hnVeUT();}
const HN_NHAN={XLC:["Chính","#0B4FA0"],PH:["Phối hợp","#0E7C86"],QLCV:["QLCV","#2E7D32"],PHIEU:["Phiếu","#E65100"],GIAO:["Giao việc","#6A3FB5"],BC:["Báo cáo","#5B6B82"],DN:["Đăng nhập","#C62828"]};
const hnTen=t=>String(t||"").toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase());
function hnLaTP(){return /trưởng|cục/i.test((CFG.toi&&CFG.toi.chucVu)||"")||!!NG().nguoiNhan;}
function hnChia(){const ut=hnUuTien().map(x=>Object.assign({},x,{nhan:x.mo==="hnMoPhieu()"?"PHIEU":x.cot==="qlcv"?"QLCV":x.vai==="PH"?"PH":"XLC"}));
  const viec=ut.filter(x=>x.cot==="xlc"||x.cot==="ph"||x.cot==="qlcv");
  const nay=viec.filter(x=>x.muc==="nay"||x.muc==="gan"||(!x.h&&(x.km||x.nhan==="PHIEU"))),vuong=viec.filter(x=>x.muc==="qua"),sap=viec.filter(x=>!nay.includes(x)&&!vuong.includes(x));
  if(typeof gxChoGiao==="function"&&hnLaTP()){const n=gxChoGiao().length;if(n)nay.unshift({nhan:"GIAO",so:n+" văn bản",tieu:"mới đến, chờ giao cho cán bộ trong phòng",ly:"Giao xử lý →",mo:"MAN_GX=true;moTrang('ngoai')"});}
  (typeof BC_CHO!=="undefined"?BC_CHO:[]).forEach(c=>nay.push({nhan:"BC",so:"",tieu:"Đến kỳ "+String(c.ten||"").toLowerCase(),ly:"Tạo báo cáo →",mo:"taoBCDenKy('"+c.loai+"')"}));
  /* một dòng duy nhất: QLVB, QLCV vào qua Bàn làm việc số nên chỉ có một nút đăng nhập */
  const dn=[];if(C2APP){const v=NOI.tt.qlvb,c2=NOI.tt.qlcv,hu=[v&&!v.ok&&"QLVB",c2&&!c2.ok&&"QLCV"].filter(Boolean);
    if(hu.length)dn.push({nhan:"DN",so:hu.join(", "),tieu:(c2&&!c2.ok&&c2.canDN)||(v&&!v.ok&&v.canDN)?"cần đăng nhập Bàn làm việc số (để vào QLVB, QLCV)":"chưa lấy được dữ liệu "+hu.join(", ")+": "+String(((c2&&!c2.ok?c2:v)||{}).loi||"").slice(0,90),ly:"Đăng nhập →",mo:"dangNhapQL('qlcv')"});}
  return {nay,vuong:dn.concat(vuong),soQua:vuong.length,sap,ton:ut.filter(x=>x.cot==="ton"),biet:ut.filter(x=>x.cot==="biet")};}
function hnDong(x){const [t,m]=HN_NHAN[x.nhan]||HN_NHAN.XLC,gap=x.muc==="qua"?"d":x.muc==="nay"?"v":"";
  return '<button class="hnDong" style="--m:'+m+'" onclick="'+x.mo+'" title="'+es(x.tieu||"")+'"><span class="nh">'+t+'</span>'+
    '<span class="nd"><span class="ty">'+(x.so&&x.so!=="QLCV"?'<b>'+es(x.so)+'</b> ':"")+es(String(x.tieu||"").slice(0,150))+'</span>'+(x.phu?'<small>'+es(x.phu)+'</small>':"")+'</span>'+
    '<span class="hn '+gap+'">'+es(hnHoa(x.ly||""))+(x.km?' <em class="khanP">'+["","KHẨN","THƯỢNG KHẨN","HỎA TỐC"][x.km]+'</em>':"")+'</span></button>';}
function hnDanhSach(c){c=c||hnChia();const mo=k=>HN_MO===k?"▲":"▼";
  const phu=[c.ton.length&&'<a class="hnKhai" onclick="hnMoNhom(\'ton\')">Tồn cũ: '+c.ton.length+' văn bản quá hạn trên '+HN_TON+' ngày LV hoặc chưa ghi hạn lâu '+mo("ton")+'</a>',
    c.biet.length&&'<a class="hnKhai" onclick="hnMoNhom(\'biet\')">Để biết: '+c.biet.length+' văn bản '+mo("biet")+'</a>'].filter(Boolean).join(" · ");
  const ds=HN_MO==="ton"?c.ton:HN_MO==="biet"?c.biet:[];
  return '<div class="hnDSG">'+
    '<section class="chO hnKhoi" id="hnNay" style="--m:#0B4FA0"><div class="hnKT"><b>HÔM NAY CẦN LÀM</b><em>'+c.nay.length+'</em></div>'+
      (hnGioi("nay",c.nay)||'<p class="hnTrong">Hôm nay không có việc đến hạn.</p>')+'</section>'+
    '<section class="chO hnKhoi" id="hnVuong" style="--m:#C62828"><div class="hnKT"><b>ĐANG VƯỚNG</b><em>'+c.vuong.length+'</em></div>'+
      (hnGioi("vuong",c.vuong)||'<p class="hnTrong">Không có việc quá hạn.</p>')+(phu?'<div class="hnPhu">'+phu+'</div>':"")+
      (ds.length?'<p class="hnGhi">'+(HN_MO==="ton"?"Có thể đã xử lý ngoài phần mềm mà QLVB chưa đánh dấu xong. Bấm từng văn bản để mở, xử lý hoặc đánh dấu xong trên QLVB.":"Văn bản gửi để biết: đọc rồi đánh dấu đã xử lý trên QLVB.")+'</p>'+hnGioi(HN_MO,ds):"")+'</section>'+
    '<section class="chO hnKhoi" id="hnSap" style="--m:#5B6B82"><button class="hnKT nut" onclick="hnSapMo()"><b>SẮP TỚI VÀ CHƯA GHI HẠN</b><em>'+c.sap.length+'</em><span>'+(HN_SAP?"thu gọn ▲":"xem ▼")+'</span></button>'+
      (HN_SAP?(hnGioi("sap",c.sap)||'<p class="hnTrong">Không có</p>'):"")+'</section></div>';}
function hnVeUT(){const el=document.querySelector(".hnDSG");if(el)el.outerHTML=hnDanhSach();}
function hnMoNhom(k){HN_MO=HN_MO===k?null:k;hnVeUT();}
function hnSapMo(){HN_SAP=!HN_SAP;hnVeUT();}
function hnDoiMau(){const k=Object.keys(CH_TONG),i=k.indexOf(CFG.mauVong);CFG.mauVong=k[((i<0?0:i)+1)%k.length];luu();veHomNay();bao("Màu vòng: "+CH_TONG[CFG.mauVong].ten);}
function hnToi(id){const e=$(id);if(!e)return;if(id==="hnSap"&&!HN_SAP){HN_SAP=true;hnVeUT();}$(id).scrollIntoView({behavior:"smooth",block:"start"});}

/* ---------- tìm nhanh trên trang Hôm nay ----------
   Dành cho lúc chỉ nhớ được vài chữ trong công văn: gõ một hoặc vài từ (có dấu hay không đều được).
   - Không cần đủ các từ: 1-2 từ thì phải có đủ, từ 3 từ trở lên chỉ cần khớp khoảng 60%; văn bản khớp nhiều từ hơn xếp trên.
     Không có văn bản nào khớp đủ thì hiện kết quả gần đúng (khớp ít nhất 1 từ) và ghi rõ.
   - Gõ sai một chữ vẫn tìm (từ 4 chữ cái trở lên; từ 7 chữ cái trở lên sai được 2 chữ): so với các từ có trong dữ liệu trên máy.
   - Hiểu chữ viết tắt thường gặp (vks, cv, bc, qd, kh, tb, cntt...).
   - Tìm trong số ký hiệu, số đến, trích yếu, nơi gửi, kết quả đọc, NỘI DUNG văn bản đã đọc (kho tra cứu) và việc QLCV.
   Không gửi gì ra ngoài. Enter / "Tìm cả trên QLVB": sang trang Tra cứu, tìm thêm trên QLVB. Văn bản mật không có trong dữ liệu nên không hiện. */
let HN_Q="",HN_TT=0,HN_TU=null;
const HN_TAT={vks:"vien kiem sat",vksnd:"vien kiem sat nhan dan",vkstc:"vien kiem sat toi cao",cv:"cong van",bc:"bao cao",qd:"quyet dinh",kh:"ke hoach",
  tb:"thong bao",tt:"thong tu",nd:"nghi dinh",ct:"chi thi",hd:"huong dan",gm:"giay moi",cntt:"cong nghe thong tin",ubnd:"uy ban nhan dan",
  tand:"toa an nhan dan",bca:"bo cong an",qlvb:"quan ly van ban",qlcv:"quan ly cong viec",ptp:"pho truong phong",tp:"truong phong",ksv:"kiem sat vien"};
const hnKho=()=>(typeof KHO_ND!=="undefined"&&KHO_ND._ds)||[];
/* các từ (từ 3 chữ cái) có trong dữ liệu trên máy, để đoán từ gõ sai; tính lại khi số văn bản thay đổi */
function hnTu(){const k=dsVB().length+"/"+hnKho().length+"/"+dsCV().length;if(HN_TU&&HN_TU.k===k)return HN_TU.s;
  const s=new Set(),them=t=>String(t||"").split(/[^a-z0-9]+/).forEach(x=>{if(x.length>=3)s.add(x);});
  dsVB().forEach(v=>them(boDau([v.soKH,v.trichYeu,v.donVi,v.xlc].join(" "))));
  hnKho().forEach(x=>{them(x.n);them(boDau(x.trichYeu||""));});
  dsCV().forEach(c=>them(boDau([c.title,c.description].join(" "))));
  HN_TU={k,s};return s;}
function hnLev(a,b,mx){if(Math.abs(a.length-b.length)>mx)return mx+1;let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<lo)lo=c[j];}if(lo>mx)return mx+1;p=c;}
  return p[b.length];}
/* mỗi từ gõ vào thành một nhóm cách viết chấp nhận: [chữ, độ tin] (đúng 1, viết tắt 0.9, gõ sai 0.6) */
function hnTuKhoa(q){const goc=boDau(String(q||"")).replace(/[,;()"“”]+/g," ").split(/\s+/).filter(Boolean);if(!goc.length)return [];const tu=hnTu();
  return goc.map(k=>{const alts=[[k,1]];if(HN_TAT[k])alts.push([HN_TAT[k],.9]);
    if(k.length>=4&&/^[a-z]+$/.test(k)&&!tu.has(k)&&![...tu].some(t=>t.includes(k))){const mx=k.length>=7?2:1,g=[];
      for(const t of tu){if(mx<2&&t[0]!==k[0])continue;const d=hnLev(k,t,mx);if(d<=mx)g.push([t,d]);}
      g.sort((a,b)=>a[1]-b[1]).slice(0,4).forEach(([t])=>alts.push([t,.6]));}
    return {k,alts};});}
/* từ 1-2 chữ cái chỉ khớp ở đầu một từ (tránh "an" khớp trong "toan") */
const hnCo=(s,a)=>a.length<=2?(" "+s).includes(" "+a):s.includes(a);
function hnKhop(W,F){let m=0,diem=0;const trung=[];
  W.forEach(({alts})=>{let best=0,ta=null;F.forEach(([s,wt])=>{if(s)alts.forEach(([a,ql])=>{if(wt*ql>best&&hnCo(s,a)){best=wt*ql;ta=a;}});});if(best){m++;diem+=best;trung.push(ta);}});
  return {m,diem,trung};}
function hnDanh(t,w){const a=Array.from(String(t||"")),n=Array.from(tcChuan(t).toLowerCase()),on=new Array(a.length).fill(0),s=n.join("");
  w.forEach(k=>{let i=s.indexOf(k);while(i>=0&&k){const st=Array.from(s.slice(0,i)).length,dd=Array.from(k).length;for(let j=st;j<st+dd;j++)on[j]=1;i=s.indexOf(k,i+k.length);}});
  let o="",m=0;a.forEach((c,i)=>{if(on[i]&&!m){o+="<mark>";m=1;}if(!on[i]&&m){o+="</mark>";m=0;}o+=es(c);});return o+(m?"</mark>":"");}
function hnTrich(text,n,w){const i=w.map(k=>n.indexOf(k)).find(x=>x>=0);if(i===undefined)return "";const a=Math.max(0,i-60);return (a?"…":"")+String(text).slice(a,i+140)+"…";}
/* danh sách kết quả tìm trên máy (dùng cho ô tìm và hộp hỏi đáp): [{diem,ngay,so,ty,phu,trich,mo,khop,tong,trung}], .gan = kết quả gần đúng */
function hnTimDS(q){const W=hnTuKhoa(q),n=W.length;if(!n)return [];const can=n<=2?n:Math.ceil(n*.6),cum=n>1?W.map(x=>x.k).join(" "):"";
  const kho={};hnKho().forEach(x=>{kho[x.id]=x;});const L=[];
  const nhan=(F,x)=>{const r=hnKhop(W,F);if(!r.m)return null;let d=r.diem+(r.m===n?10:0);if(cum&&F.some(([s])=>s&&s.includes(cum)))d+=6;
    const o=Object.assign(x,{diem:d,khop:r.m,tong:n,du:r.m>=can,trung:r.trung.filter(t=>t.length>=2)});L.push(o);return o;};
  dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")).forEach(v=>{const hs=NG().hs[v.id]||{},kq2=hs.kq||{};
    const so=boDau([v.soKH,v.soDen].join(" ")),ty=boDau([v.trichYeu,v.donVi,v.xlc].join(" ")),them=boDau(Object.values(kq2).filter(x=>typeof x==="string").join(" ")),nd=kho[v.id]?kho[v.id].n||"":"";
    const o=nhan([[so,5],[ty,3],[them,2],[nd,1]],{ngay:ngayISO(v.ngayDen)||"",so:v.soKH||v.soDen||"",ty:String(v.trichYeu||"").replace(/^CV gửi Cục 2\s*/i,""),
      phu:(TEN_VAI[v.vai]||v.vai||"")+(v.donVi?" · "+v.donVi:"")+(v.ngayDen?" · đến "+v.ngayDen:"")+(chuaXL(v)?" · chưa xử lý":" · đã xử lý"),trich:"",mo:"hnMoCV('"+v.id+"')"});
    if(o){if(chuaXL(v))o.diem+=.5;const ngoai=o.trung.filter(t=>!hnCo(so+" "+ty,t));if(ngoai.length&&nd)o.trich=hnTrich(kho[v.id].text,nd,ngoai);}});
  const daCo=new Set(dsVB().map(v=>v.id));Object.values(kho).filter(x=>!daCo.has(x.id)).forEach(x=>{const dau=boDau([x.soKH,x.trichYeu,x.donVi].join(" "));
    const o=nhan([[dau,3],[x.n||"",1]],{ngay:ngayISO(x.ngayDen)||"",so:x.soKH||"",ty:x.trichYeu||"",phu:"Đã đọc, lưu trên máy"+(x.donVi?" · "+x.donVi:""),trich:"",mo:"TC.q.tk=HN_Q;moTrang('tracuu');tcXem('"+x.id+"')"});
    if(o){const ngoai=o.trung.filter(t=>!hnCo(dau,t));if(ngoai.length)o.trich=hnTrich(x.text,x.n||"",ngoai);}});
  dsCV().forEach(c=>nhan([[boDau(c.title||""),3],[boDau([c.bang,c.khongGian,c.description].join(" ")),1]],{ngay:ngayISO(c.han)||"",so:"QLCV",ty:c.title||"",phu:"Việc QLCV"+(c.bang?" · "+c.bang:"")+(c.han?" · hạn "+c.han:"")+" · "+(c.trangThai||""),trich:"",mo:"hnMoViec('"+c.id+"')"}));
  let kq=L.filter(x=>x.du);const gan=!kq.length&&L.length>0;if(gan)kq=L;
  kq.sort((a,b)=>b.khop-a.khop||b.diem-a.diem||b.ngay.localeCompare(a.ngay));kq.gan=gan;kq.doan=W.filter(x=>x.alts.some(a=>a[1]<1)).map(x=>x.k+" → "+x.alts.slice(1).map(a=>a[0]).join(", "));return kq;}
function hnTimCho(v){HN_Q=v;clearTimeout(HN_TT);HN_TT=setTimeout(()=>hnTim(v),160);}
function hnTim(q){HN_Q=q;const kq=$("hnTimKQ");if(!kq)return;if(!String(q||"").trim()){kq.innerHTML="";return;}
  if(typeof KHO_ND!=="undefined"&&!KHO_ND._ds)KHO_ND.tatCa().then(()=>{if(HN_Q===q)hnTim(q);});
  const L=hnTimDS(q);
  kq.innerHTML='<div class="hnTimDs"><div class="hnTDau"><b>'+L.length+'</b> kết quả trên máy'+(L.length>30?" · hiện 30 kết quả khớp nhất":"")+' · <a class="hnKhai" onclick="hnTimQLVB(HN_Q)">Tìm cả trên QLVB ↵</a> · <a class="hnKhai" onclick="hnTimXoa()">Xóa ✕</a>'+
    (L.gan?'<br><span class="gan">Không có văn bản chứa đủ các từ anh gõ, đang hiện văn bản gần đúng (khớp một phần).</span>':"")+
    (L.doan&&L.doan.length?'<br><span class="doan">Tìm cả cách viết: '+es(L.doan.join("; "))+'</span>':"")+'</div>'+
    (L.slice(0,30).map(x=>'<button onclick="'+x.mo+'"><b>'+hnDanh(x.so,x.trung)+'</b><span class="ty">'+hnDanh(x.ty,x.trung)+'</span><small>'+es(x.phu)+(x.khop<x.tong?' · khớp '+x.khop+'/'+x.tong+' từ':"")+'</small>'+(x.trich?'<i>'+hnDanh(x.trich,x.trung)+'</i>':"")+'</button>').join("")||'<p class="hnTrong">Không thấy trên máy. Bấm Enter để tìm trên QLVB.</p>')+'</div>';}
function hnTimQLVB(q){q=String(q||"").trim();if(!q){bao("Anh gõ từ khóa cần tìm");return;}TC.q.tk=q;moTrang("tracuu");tcTim();}
function hnTimXoa(){HN_Q="";const o=$("hnTimO");if(o){o.value="";o.focus();}hnTim("");}
function hnOTim(){return '<div class="hnTim"><input id="hnTimO" class="inp" autocomplete="off" placeholder="🔎 Nhớ vài chữ trong công văn là tìm được: gõ 1 hoặc vài từ, không cần dấu, sai một chữ vẫn ra (số ký hiệu, nơi gửi, nội dung…)" value="'+es(HN_Q)+'" oninput="hnTimCho(this.value)" onkeydown="if(event.key===\'Enter\')hnTimQLVB(this.value);if(event.key===\'Escape\')hnTimXoa()">'+
  '<button class="btn pri" onclick="hnTimQLVB($(\'hnTimO\').value)">Tìm cả trên QLVB</button></div><div id="hnTimKQ"></div>';}
/* ---------- khung phải: lịch hạn 7 ngày làm việc tới ----------
   Mỗi ngày: số việc (công văn chưa xử lý, việc QLCV, phiếu) có hạn ngày đó; bấm một ngày để xem các việc của ngày đó. */
let HN_NGAY=null;
function hnLich(){const hn=homNay(),ut=hnUuTien().filter(x=>x.h&&x.cot!=="biet"),ng=[hn];for(let i=1;i<7;i++)ng.push(hnCong(hn,i));
  const dem=d=>ut.filter(x=>x.h===d),ten=d=>["CN","T2","T3","T4","T5","T6","T7"][new Date(d+"T00:00").getDay()],dm=d=>d.slice(8,10)+"/"+d.slice(5,7);
  if(HN_NGAY&&ng.includes(HN_NGAY)){const ds=dem(HN_NGAY);
    return '<div class="hnLT"><a class="hnKhai" onclick="hnXemNgay(null)">‹ 7 ngày</a> · HẠN '+(HN_NGAY===hn?"HÔM NAY":ten(HN_NGAY)+" "+dm(HN_NGAY))+' ('+ds.length+')</div><div class="hnLDs">'+
      ds.map(x=>'<button class="hnLDong" onclick="'+x.mo+'" title="'+es(x.tieu||"")+'">'+(x.so&&x.so!=="QLCV"?'<b>'+es(x.so)+'</b> ':"")+es(String(x.tieu||"").slice(0,90))+'</button>').join("")+'</div>';}
  const mx=Math.max(1,...ng.map(d=>dem(d).length)),tong=ng.reduce((s,d)=>s+dem(d).length,0);
  return '<div class="hnLT">LỊCH HẠN 7 NGÀY LÀM VIỆC</div>'+ng.map((d,i)=>{const n=dem(d).length;
    return '<button class="hnLNg'+(i?"":" nay")+'"'+(n?' onclick="hnXemNgay(\''+d+'\')"':" disabled")+'><span class="t">'+(i?ten(d):"Hôm nay")+'</span><span class="d">'+dm(d)+'</span><span class="vach"><i style="width:'+(n/mx*100)+'%"></i></span><b>'+(n||"–")+'</b></button>';}).join("")+
    '<div class="hnLTong">'+(tong?'<b>'+tong+'</b> việc có hạn trong 7 ngày LV tới · bấm một ngày để xem':"7 ngày LV tới chưa có việc nào đến hạn")+'</div>';}
function hnXemNgay(d){HN_NGAY=d;const el=document.querySelector(".hnHan7");if(el)el.innerHTML=hnLich();}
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
/* Trang Hôm nay: chào, 3 số lớn, ô tìm, danh sách một cột. Không có nút đồng bộ: phần mềm tự lấy khi mở / F5;
   chỉ hiện dòng "Đăng nhập" trong khối Đang vướng khi QLVB/QLCV cần đăng nhập lại. */
function veHomNay(){const dangGo=document.activeElement&&document.activeElement.id==="hnTimO";if(C2APP&&NG().hnMau){/* phần mềm máy: bỏ dữ liệu mẫu bản cũ đã lưu (chỉ khi danh sách đúng là toàn văn bản mẫu) */
    const n=NG(),mau=new Set(MAU_DS.map(x=>x.id)),r=(n.qlvb||{}).rows||[];
    if(r.length&&r.every(x=>mau.has(x.id))){if(n.qlcv&&n.qlvb&&Math.abs((n.qlcv.at||0)-(n.qlvb.at||0))<2000)delete n.qlcv;delete n.qlvb;}
    delete n.hnMau;luu();}
  const vb=dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")),cv=dsCV();
  if(!vb.length&&!cv.length&&!NOI.co&&!NG().hnMau){NG().hnMau=1;Promise.all([MOPHONG.qlvb_ds(),MOPHONG.qlcv_ds()]).then(([a,b])=>{NG().qlvb={at:Date.now(),rows:a.rows};NG().qlcv={at:Date.now(),rows:b.rows};luu();if(TRANG==="homnay")veHomNay();});}
  const ten=tenDN()||(CFG.toi&&CFG.toi.ten)||"bạn",hn=homNay(),thu=["Chủ nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"][new Date().getDay()];
  const c=hnChia(),nhacBat=!!(CFG.nhac&&CFG.nhac.bat);
  const so=(id,nhan,n,cls)=>'<button class="hnSo'+(n&&cls?" "+cls:"")+'" onclick="hnToi(\''+id+'\')"><b>'+n+'</b><span>'+nhan+'</span></button>';
  $("trang").innerHTML='<div class="ch hnBan hnGon">'+
   /* đầu trang 3 cột: trái chào + 3 số, giữa vòng hạt, phải lối tắt; màn hẹp thì xếp dọc */
   '<div class="hnDau3"><div class="hnTrai">'+
     '<div class="hnChao"><b>Chào '+es(hnTen(ten))+'</b><span>'+thu+', '+ngayVN(hn)+'</span></div>'+
     '<div class="hnSos">'+so("hnNay","Hôm nay cần làm",c.nay.length,"v")+so("hnVuong","Quá hạn",c.soQua,"d")+so("hnSap","Sắp tới",c.sap.length,"")+'</div></div>'+
   /* vòng hạt trang trí giữa màn (chBatDau, chihuy.js) */
   '<div class="hnVong2" id="chSanTrong" onclick="hnDoiMau()" title="Bấm để đổi màu ('+((CH_TONG[CFG.mauVong]||CH_TONG.ngoc).ten)+')"><canvas id="chHat" data-nhan="TRỢ LÝ CỤC 2" data-phu="'+(c.nay.length?c.nay.length+" VIỆC HÔM NAY":"HÔM NAY ĐÃ GỌN")+'" data-trai="0" data-phai="0" data-nen="sang" data-dai="1.9" data-mau="'+(CH_TONG[CFG.mauVong]?CFG.mauVong:"ngoc")+'"></canvas></div>'+
     '<div class="hnPhai"><div class="hnHan7">'+hnLich()+'</div>'+
     '<div class="hnLTPhu">'+(CFG.daCaiDat||tenDN()?"":'<a class="hnKhai" onclick="caiDatDau(1)">Khai báo thông tin</a>')+
     '<a class="hnKhai" onclick="hnNhacBat()">'+(nhacBat?"🔔 Nhắc hạn: đang bật":"🔕 Bật nhắc hạn")+'</a></div></div></div>'+
   hnOTim()+(NG().hnMau&&!NOI.co?'<p class="hnGhi mau">Đang hiện <b>dữ liệu (mẫu)</b>, chưa kết nối QLVB/QLCV.</p>':"")+hnDanhSach(c)+
   '<div class="hnChan">VĂN BẢN MẬT KHÔNG ĐƯỢC ĐỌC, KHÔNG ĐƯỢC XỬ LÝ TRÊN PHẦN MỀM</div></div>';
  if(HN_Q)hnTim(HN_Q);if(dangGo){const o=$("hnTimO");if(o){o.focus();o.setSelectionRange(o.value.length,o.value.length);}}if(typeof chBatDau==="function")chBatDau();}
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
