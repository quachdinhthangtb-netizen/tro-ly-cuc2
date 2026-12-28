/* ===== TRUNG TÂM CHỈ HUY: màn điều phối trợ lý kiểu bảng điều hành =====
   Khung dựng một lần (giữ canvas khối hạt chạy liên tục), các ô số liệu cập nhật theo nhịp. */
const CH_MAU={DB:"#F5B841",DH:"#4CC9F0",PL:"#A78BFA",DX:"#FF8A5B",GV:"#3DDC97",KH:"#9FB3C8",DP:"#5EEAD4",TP:"#FFD166",
  /* tác vụ trang Hôm nay */CV:"#4CC9F0",HN:"#FF5C7A",PD:"#A78BFA",PH:"#FF8A5B",BC:"#FFD166"};
function chSpark(a,mau,w,h){a=(a&&a.length>1)?a:[0,0];w=w||120;h=h||26;const mx=Math.max(...a,1),mn=Math.min(...a,0);
  const p=a.map((v,i)=>(i/(a.length-1)*w).toFixed(1)+","+(h-2-(v-mn)/(mx-mn||1)*(h-4)).toFixed(1)).join(" ");
  return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" class="chSp"><polyline points="'+p+'" fill="none" stroke="'+mau+'" stroke-width="1.4"/></svg>';}
const chGio=t=>{const d=new Date(t);return [d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,"0")).join(":");};

function veChiHuy(){const c=chiSo(),L=DB.ls,tl=DB.tl;
  if(!$("chKhung")){
    $("trang").innerHTML='<div class="ch" id="chKhung">'+
      '<div class="chBang" id="chTicker"></div>'+
      '<div class="chHang4"><section class="chO" id="chTong"></section><section class="chO" id="chGioDen"></section><section class="chO" id="chTre"></section><section class="chO" id="chKiem"></section></div>'+
      '<section class="chO chSan"><div class="chTD"><span>◆ LÕI ĐIỀU PHỐI · '+TRO_LY.length+' TRỢ LÝ · 1 NGƯỜI DUYỆT</span><span id="chLoiTT"></span></div>'+
        '<div class="chSanTrong" id="chSanTrong"><div class="chTrai" id="chTrai"></div><canvas id="chHat"></canvas><div class="chPhai" id="chPhai"></div></div></section>'+
      '<div class="chHang2"><section class="chO" id="chBang"></section><section class="chO" id="chPheu"></section></div>'+
      '<div class="chBang chDuoi" id="chDuoi"></div>'+
      '<section class="chO" id="chLuong"></section></div>';
    chBatDau();}
  const xong=DB.vbs.filter(v=>v.buoc==="xong"),coViec=DB.vbs.filter(v=>v.cv).length,mat=DB.vbs.filter(v=>v.pl&&v.pl.vai==="MAT").length;
  const trong=DB.vbs.filter(x=>!["xong","choduyet"].includes(x.buoc)).length;
  const chip=(k,v,cls)=>'<span class="'+(cls||"")+'"><i>'+k+'</i><b>'+v+'</b></span>';
  $("chTicker").innerHTML='<span class="ten">◢ TRỢ LÝ CỤC 2 <em>//</em> TRUNG TÂM ĐIỀU PHỐI</span>'+chip("VB HÔM NAY",c.den)+chip("ĐANG CHẠY",c.chay+"/"+TRO_LY.length,"x")+chip("CHỜ DUYỆT",c.cho,c.cho?"v":"")+chip("VIỆC QLCV",c.viec)+chip("TB XỬ LÝ",c.tg+"s")+chip("ĐỒNG BỘ",c.khop)+'<span class="gio">'+chGio(Date.now())+' <em>GMT+7</em></span>';
  /* ô 1: tổng */
  $("chTong").innerHTML='<div class="chTD"><span>◆ VĂN BẢN ĐÃ XỬ LÝ · PHIÊN NÀY</span><span class="x">● TRỰC TIẾP</span></div>'+
    '<div class="chLon">'+xong.length+'<small>/ '+DB.vbs.length+'</small></div>'+chSpark(L.viec,"#3DDC97",260,34)+
    '<div class="chLuoiSo"><div><i>ĐẾN HÔM NAY</i><b>'+c.den+'</b></div><div><i>TỈ LỆ GIAO VIỆC</i><b>'+(DB.vbs.length?Math.round(coViec/DB.vbs.length*100):0)+'%</b></div><div><i>MẬT BỎ QUA</i><b class="d">'+mat+'</b></div><div><i>TRONG LUỒNG</i><b class="c">'+trong+'</b></div></div>';
  /* ô 2: văn bản theo giờ */
  const gioD=[...Array(12)].map((_,i)=>DB.vbs.filter(v=>new Date(v.t.den).getHours()===7+i&&khoa(new Date(v.t.den))===homNay()).length),mxG=Math.max(1,...gioD);
  const vai={XLC:0,PH:0,DB:0,MAT:0};DB.vbs.forEach(v=>{const k=v.pl&&v.pl.vai;if(k in vai)vai[k]++;});const mxV=Math.max(1,...Object.values(vai));
  $("chGioDen").innerHTML='<div class="chTD"><span>◆ VĂN BẢN ĐẾN THEO GIỜ</span><span>'+ngayVN(homNay())+'</span></div><div class="chNen">'+
    gioD.map((n,i)=>'<div><i style="height:'+(n/mxG*100)+'%" class="'+(n?"":"k")+'"></i><span>'+(7+i)+'</span></div>').join("")+'</div>'+
    '<div class="chVai">'+[["XLC","Xử lý chính","#3DDC97"],["PH","Phối hợp","#4CC9F0"],["DB","Để biết","#9FB3C8"],["MAT","Mật · không đọc","#FF5C7A"]].map(([k,t,m])=>'<div><span>'+t+'</span><i><b style="width:'+(vai[k]/mxV*100)+'%;background:'+m+'"></b></i><em style="color:'+m+'">'+vai[k]+'</em></div>').join("")+'</div>';
  /* ô 3: độ trễ */
  $("chTre").innerHTML='<div class="chTD"><span>◆ THỜI GIAN XỬ LÝ · GIÂY</span><span class="x">TB '+c.tg+'s</span></div>'+chSpark(L.tg,"#4CC9F0",300,70)+
    '<div class="chTD nho"><span>HÀNG CHỜ DUYỆT</span><span class="v">'+c.cho+'</span></div>'+chSpark(L.cho,"#FFD166",300,34)+
    '<div class="chTD nho"><span>TRỢ LÝ HOẠT ĐỘNG</span><span>'+c.chay+'</span></div>'+chSpark(L.chay,"#3DDC97",300,24);
  /* ô 4: kiểm tra trợ lý */
  $("chKiem").innerHTML='<div class="chTD"><span>◆ KIỂM TRA TRỢ LÝ</span><span>'+c.chay+' CHẠY · '+(TRO_LY.length-c.chay)+' CHỜ</span></div><div class="chBangNho">'+
    TRO_LY.map(t=>{const x=tl[t.ma];return '<div class="'+(x.chay?"on":"")+'"><b style="color:'+CH_MAU[t.ma]+'">'+t.ma+'</b><span>'+t.ten+'</span><em>'+x.so+'</em><i>'+(x.chay?"● CHẠY":"○ CHỜ")+'</i></div>';}).join("")+'</div>';
  /* sân giữa */
  $("chLoiTT").innerHTML=c.chay?'<span class="x">● ĐANG VẬN HÀNH</span>':'<span>○ SẴN SÀNG</span>';
  $("chTrai").innerHTML=TRO_LY.filter(t=>t.ma!=="DP").map(t=>{const x=tl[t.ma];return '<div class="chThe '+(x.chay?"on":"")+'" data-ma="'+t.ma+'" style="--m:'+CH_MAU[t.ma]+'"><div class="d"><b>'+t.ma+'</b><span>'+t.ten.toUpperCase()+'</span><em>'+x.so+'</em></div>'+chSpark((x.ls&&x.ls.length>1)?x.ls:L.chay,CH_MAU[t.ma],150,20)+'<small>'+es(x.dang||t.viec)+'</small></div>';}).join("")+
    '<div class="chThe tp '+(c.cho?"on":"")+'" data-ma="TP" style="--m:'+CH_MAU.TP+'" onclick="moTrang(\'duyet\')"><div class="d"><b>TP</b><span>TRƯỞNG PHÒNG DUYỆT</span><em>'+c.cho+'</em></div><small>'+(c.cho?c.cho+" văn bản đang chờ duyệt, bấm để mở":"không có văn bản chờ")+'</small></div>';
  const gan=DB.vbs.slice().sort((a,b)=>b.t.den-a.t.den).slice(0,9);const TB={den:"ĐẾN",dochieu:"ĐỌC",phanloai:"PHÂN",dexuat:"ĐỀ XUẤT",choduyet:"CHỜ",giaoviec:"GIAO",luukho:"KHO",xong:"XONG"};
  $("chPhai").innerHTML='<div class="chTD"><span>VĂN BẢN GẦN ĐÂY</span><span>'+DB.vbs.length+'</span></div>'+gan.map(v=>{const m=v.buoc==="xong"?"#3DDC97":v.buoc==="choduyet"?"#FFD166":"#4CC9F0";
    return '<div class="chVB" data-vb="1" style="--m:'+m+'" onclick="xemVB(\''+v.id+'\')"><div><b>'+es(v.so)+'</b><small>'+es((v.kq&&v.kq.trichYeu)||v.coQuan||"").slice(0,40)+'</small></div><em>'+TB[v.buoc]+'</em></div>';}).join("");
  /* băng nhật ký */
  $("chBang").innerHTML='<div class="chTD"><span>◆ BĂNG NHẬT KÝ · THỜI GIAN THỰC</span><span>'+DB.nk.length+' THAO TÁC</span></div><div class="chTape"><div class="h"><span>GIỜ</span><span>MÃ</span><span>NỘI DUNG</span><span>KẾT QUẢ</span></div>'+
    (DB.nk.slice(0,11).map(n=>'<div><span>'+gio(n.at)+'</span><b style="color:'+(CH_MAU[n.ma]||"#9FB3C8")+'">'+(n.ma||"")+'</b><span>'+es(n.text)+'</span><em class="'+(n.cls||"")+'">'+es(n.kq||"")+'</em></div>').join("")||'<div><span></span><span></span><span>Chưa có thao tác. Bật “Trợ lý tự chạy”.</span><span></span></div>')+'</div>';
  /* phễu */
  const qua=i=>DB.vbs.filter(v=>{const j=v.buoc==="xong"?99:BUOC.findIndex(x=>x[0]===v.buoc);return j>=i;}).length;
  const ph=BUOC.map(([b,ten,ai],i)=>({ten,ai,n:qua(i),o:DB.vbs.filter(v=>v.buoc===b).length})),mx=Math.max(1,ph[0].n);
  $("chPheu").innerHTML='<div class="chTD"><span>◆ PHỄU XỬ LÝ · ĐẾN → LƯU KHO</span><span>'+(ph[0].n?Math.round(ph[ph.length-1].n/ph[0].n*100):0)+'% HOÀN TẤT</span></div><div class="chPheuT">'+
    ph.map(p=>'<div><span>'+p.ten.toUpperCase()+'</span><i><b style="width:'+(p.n/mx*100)+'%;background:'+(CH_MAU[p.ai]||"#4CC9F0")+'"></b></i><em>'+p.n+'</em><small>'+(p.o?p.o+" đang ở":"")+'</small></div>').join("")+'</div>';
  $("chDuoi").innerHTML=chip("ĐÃ LƯU KHO",xong.length,"x")+chip("ĐÃ GIAO QLCV",coViec)+chip("CHỜ DUYỆT",c.cho,c.cho?"v":"")+chip("TRONG LUỒNG",trong)+chip("TB XỬ LÝ",c.tg+"s")+chip("MẬT BỎ QUA",mat,mat?"d":"")+'<span class="gio">QLVB, QLCV: '+(NOI.co?"ĐÃ NỐI":"MÔ PHỎNG")+'</span>';
  $("chLuong").innerHTML='<div class="chTD"><span>◆ LUỒNG VĂN BẢN · TỪNG BƯỚC</span><span>VĂN BẢN ĐỂ BIẾT HOẶC MẬT KHÔNG TẠO CÔNG VIỆC</span></div><div class="luong">'+
    BUOC.map(([b,ten,ai])=>{let ds=DB.vbs.filter(x=>x.buoc===b);if(b==="luukho")ds=ds.concat(DB.vbs.filter(x=>x.buoc==="xong").slice(-3).reverse());
      return '<div class="cot '+(ai==="TP"?"nguoi":"")+'"><h4><div>'+ten+'<small>'+(ai==="TP"?"người duyệt":ai+" · trợ lý")+'</small></div><span>'+ds.filter(x=>x.buoc===b).length+'</span></h4>'+(ds.length?ds.map(theVB).join(""):'<div class="khong" style="padding:14px 4px">trống</div>')+'</div>';}).join("")+'</div>';}

/* ---------- khối hạt: hình xuyến quay, dây nối tới thẻ trợ lý và văn bản ---------- */
let CH_HAT=null;
/* tông màu vòng hạt trang chủ: bấm vòng để đổi (hnDoiMau, homnay.js) */
const CH_TONG={ngoc:{ten:"Xanh ngọc",dai:[[11,79,160],[30,162,201],[94,211,198]],nhan:"#D9A21B"},
  nganh:{ten:"Đỏ, vàng kim",dai:[[150,18,24],[200,38,38],[232,128,52]],nhan:"#E8B92E"},
  bac:{ten:"Tím than, bạc",dai:[[34,36,84],[86,78,150],[160,168,192]],nhan:"#7FA6D9"}};
function chBatDau(){const cv=$("chHat");if(!cv)return;const N=2800,P=[];
  for(let i=0;i<N;i++){const u=Math.random()*Math.PI*2,v=Math.random()*Math.PI*2;P.push([u,v,Math.random()]);}
  const st={cv,P,t:0};CH_HAT=st;
  /* data-trai/data-phai: chừa chỗ hai cột hai bên (mặc định 260px); data-nen="sang": hạt màu đậm cho nền sáng */
  const trai=cv.dataset.trai!=null?+cv.dataset.trai:260,phai=cv.dataset.phai!=null?+cv.dataset.phai:260,sang=cv.dataset.nen==="sang";
  /* nền sáng: mỗi hạt một sắc giữa xanh đậm và xanh ngọc theo vị trí quanh vòng */
  /* data-dai: kéo dài vòng theo chiều ngang (trang chủ); data-mau: tông màu trong CH_TONG (3 sắc chuyển dần quanh vòng + điểm nhấn) */
  const dai=+cv.dataset.dai||1,tong=CH_TONG[cv.dataset.mau],ngoc=!!tong;
  if(sang&&tong)P.forEach(p=>{const t=(Math.cos(p[0])+1)/2,[a,b,c]=tong.dai,m=t<.5?a.map((x,i)=>x+(b[i]-x)*t*2):b.map((x,i)=>x+(c[i]-x)*(t-.5)*2);p[3]="rgba("+m.map(Math.round).join(",")+",";});
  else if(sang)P.forEach(p=>{const t=(Math.cos(p[0]*2)+1)/2;p[3]="rgba("+Math.round(11+3*t)+","+Math.round(62+97*t)+","+Math.round(140+36*t)+",";});
  const mau=tong?Array(7).fill(tong.nhan):sang?["#B3261E","#C9971C","#0E9FB0","#B3261E","#C9971C","#0E9FB0","#B3261E"]:["#F5B841","#4CC9F0","#A78BFA","#FF8A5B","#FFD166","#3DDC97","#9FB3C8"];
  const hex=(h,a)=>{const n=parseInt(h.slice(1),16);return "rgba("+(n>>16)+","+(n>>8&255)+","+(n&255)+","+a.toFixed(3)+")";};
  function khung(){if(CH_HAT!==st||!cv.isConnected)return;const san=$("chSanTrong");const dpr=Math.min(2,window.devicePixelRatio||1);
    const sr=san.getBoundingClientRect(),r=cv.getBoundingClientRect();const W=r.width,H=r.height;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
    const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    st.t+=0.0045;const cx=trai+(W-trai-phai)/2,cy=H/2+4,S=Math.max(60,Math.min((W-trai-phai)/(2.9*dai),H/(dai>1?2.7:2.1))),R=1,rr=.3,tilt=1.0,ct=Math.cos(tilt),sn=Math.sin(tilt),cr=Math.cos(st.t),sr2=Math.sin(st.t);
    if(sang){const gr=g.createRadialGradient(cx,cy,S*.15,cx,cy,S*1.75*dai);gr.addColorStop(0,"rgba(11,79,160,.13)");gr.addColorStop(.6,"rgba(14,159,176,.06)");gr.addColorStop(1,"rgba(11,79,160,0)");g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.fillStyle="rgba(11,46,89,.07)";g.beginPath();g.ellipse(cx,cy+S*.95,S*1.05*dai,S*.13,0,0,7);g.fill();}
    const chieu=(u,v)=>{const x=(R+rr*Math.cos(v))*Math.cos(u),y=(R+rr*Math.cos(v))*Math.sin(u),z=rr*Math.sin(v);
      const x1=x*cr-y*sr2,y1=x*sr2+y*cr;const ys=y1*ct-z*sn,d=y1*sn+z*ct;const f=3.4/(3.4+d);return [cx+x1*S*f*dai,cy+ys*S*f,d,f];};
    /* hạt */
    for(const p of P){const u=p[0],v=p[1]+st.t*0.6*p[2];const [x,y,d,f]=chieu(u,v);const seg=Math.floor(((u/(Math.PI*2))*7))%7;
      if(sang){const a=Math.max(.16,Math.min(1,.8-d*.65));g.fillStyle=p[2]<(ngoc?.07:.16)?hex(mau[seg],a):p[3]+(a*.85).toFixed(3)+")";g.fillRect(x,y,2.2*f,2.2*f);continue;}
      const a=Math.max(.1,Math.min(1,.62-d*.5));g.fillStyle=p[2]<.12?hex(mau[seg],a):hex("#CFE3FF",a*.75);g.fillRect(x,y,1.9*f,1.9*f);}
    /* dây nối */
    const giua=Date.now()/1000;
    const day=(x0,y0,x1,y1,m,on,huong)=>{const mx=(x0+x1)/2;g.strokeStyle=hex(m,on?.75:.22);g.lineWidth=on?1.3:.8;g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(mx,y0,mx,y1,x1,y1);g.stroke();
      if(on){for(let k=0;k<3;k++){let t=((giua*0.6+k/3)%1);if(huong<0)t=1-t;const q=1-t,bx=q*q*q*x0+3*q*q*t*mx+3*q*t*t*mx+t*t*t*x1,by=q*q*q*y0+3*q*q*t*y0+3*q*t*t*y1+t*t*t*y1;
        g.fillStyle=hex(m,1);g.beginPath();g.arc(bx,by,2.1,0,7);g.fill();}}};
    document.querySelectorAll("#chTrai .chThe").forEach((e,i,all)=>{const b=e.getBoundingClientRect();const x0=b.right-r.left,y0=b.top+b.height/2-r.top;
      const u=Math.PI*(0.75+0.5*i/Math.max(1,all.length-1));const [x1,y1]=chieu(u+st.t*0,0);const m=CH_MAU[e.dataset.ma]||"#9FB3C8";day(x0,y0,x1,y1,m,e.classList.contains("on"),1);});
    document.querySelectorAll("#chPhai .chVB").forEach((e,i,all)=>{const b=e.getBoundingClientRect();const x1=b.left-r.left,y1=b.top+b.height/2-r.top;
      const u=Math.PI*(1.75+0.5*i/Math.max(1,all.length-1));const [x0,y0]=chieu(u,0);day(x0,y0,x1,y1,getComputedStyle(e).getPropertyValue("--m").trim()||"#4CC9F0",i<2,1);});
    /* lõi */
    g.textAlign="center";if(sang){g.fillStyle="#0B2E59";g.font="700 14px \"Segoe UI\",system-ui,sans-serif";g.fillText(cv.dataset.nhan||"ĐIỀU PHỐI",cx,cy-2);
      if(cv.dataset.phu){g.fillStyle="#B3261E";g.font="600 11.5px \"Segoe UI\",system-ui,sans-serif";g.fillText(cv.dataset.phu,cx,cy+16);}}
    else{g.fillStyle="rgba(94,234,212,.9)";g.font="600 11px Consolas,\"DejaVu Sans Mono\",monospace";g.fillText(cv.dataset.nhan||"ĐIỀU PHỐI",cx,cy+3);}
    requestAnimationFrame(khung);}
  requestAnimationFrame(khung);}
