/* ===== GIAO XỬ LÝ: màn của Trưởng phòng, Phó Trưởng phòng =====
   Danh sách văn bản đến chưa giao. Mỗi văn bản: Giao xử lý (chủ trì, hạn, phối hợp, xem để biết, ý kiến chỉ đạo) / Xem để biết cả phòng / Để tôi xử lý.
   Người nhận lấy từ QLVB (đúng người tài khoản này được chuyển). Chỉ ghi lên QLVB khi bấm "Duyệt & chuyển".
   Đề xuất người chủ trì học từ những lần giao trước (văn bản có trích yếu, đơn vị gửi giống nhau), lưu trên máy. Văn bản mật không hiện, không chuyển. */
var MAN_GX=false,GX_NGAY=30,GX_CHON=new Set(),GX_CHAY=false;
const GX=()=>{const n=NG();n.gx=n.gx||{};n.gxLS=n.gxLS||[];return n;};
/* người trong phòng: danh sách thành viên trên QLCV (đủ người), ghép tên với danh sách chuyển xử lý của QLVB để lấy mã tài khoản QLVB.
   Ai không có trong danh sách chuyển của QLVB thì vẫn hiện nhưng không chọn được; chính mình cũng không chọn. */
const gxHoa=t=>String(t||"").toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase());
const gxNguoi=()=>{const nn=NG().nguoiNhan,tv=NG().thanhVien,qv=nn?nn.ds:[],toiQ=bdGX((NG().tenDN||{}).qlvb||""),toiC=bdGX((tv||{}).toi||"");
  const laToi=t=>{const k=bdGX(t);return !!k&&(k===toiQ||k===toiC);};
  if(tv&&(tv.ds||[]).length){const ds=tv.ds.map(m=>{const q=qv.find(x=>bdGX(x.ten)===bdGX(m.ten));return {id:q?q.id:"qlcv:"+bdGX(m.ten),ten:q?q.ten:gxHoa(m.ten),toi:laToi(m.ten),khongQLVB:!q};});
    qv.filter(x=>!ds.some(y=>y.id===x.id)&&bdGX(x.donVi)===bdGX(tv.donVi)).forEach(x=>ds.push({id:x.id,ten:x.ten,toi:laToi(x.ten)}));return ds;}
  return qv.map(x=>({id:x.id,ten:x.ten,toi:laToi(x.ten)}));};
const gxDuoc=x=>!x.toi&&!x.khongQLVB;
const gxTen=id=>(gxNguoi().find(x=>x.id===id)||{}).ten||id;
const gxNgan=t=>String(t||"").trim();/* ghi đủ họ tên như trên QLCV */
const gxTu=v=>[...new Set(bdGX((v.trichYeu||"")+" "+(v.donVi||"")).replace(/[^a-z0-9 ]/g," ").split(" ").filter(w=>w.length>2&&!/^(cv|gui|cuc|ve|viec|cua|cho|cac|nam|thang|ngay|theo|tai|voi|trong|va)$/.test(w)))];
function gxChoGiao(){const h=new Date();h.setDate(h.getDate()-GX_NGAY);const tu=khoa(h);
  return dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")&&chuaXL(v)&&(ngayISO(v.ngayDen)||"9999")>=tu).filter(v=>{const hs=NG().hs[v.id]||{};return !hs.daGiao&&!hs.deToi;})
    .sort((a,b)=>String(ngayISO(b.ngayDen)).localeCompare(String(ngayISO(a.ngayDen)))||(+String(b.soDen).replace(/\D/g,"")||0)-(+String(a.soDen).replace(/\D/g,"")||0));}
/* đề xuất: văn bản đã giao giống nhất (trùng từ trích yếu, đơn vị gửi) */
function gxDeXuat(v){const t=gxTu(v),ds=gxNguoi();let tot=null,diem=0;
  GX().gxLS.forEach(l=>{const c=l.tu.filter(w=>t.includes(w)).length,s=c/Math.max(4,Math.min(t.length,l.tu.length));if(s>diem&&ds.some(x=>x.id===l.ct)){diem=s;tot=l;}});
  return diem>=0.3?tot:null;}
function gxCua(v){const n=GX();let g=n.gx[v.id];if(!g){const d=gxDeXuat(v);g=n.gx[v.id]={che:"giao",ct:d?d.ct:"",ph:d?d.ph.filter(id=>gxNguoi().some(x=>x.id===id)):[],xem:[],han:hanCua(v)||"",yk:"",ykSua:false,dx:d?d.so:""};}return g;}
function gxYKien(g){if(g.che==="xem")return "Chuyển các đồng chí trong phòng xem để biết.";if(!g.ct)return "";
  return "Giao đồng chí "+gxNgan(gxTen(g.ct))+" chủ trì"+(g.ph.length?", đồng chí "+g.ph.map(x=>gxNgan(gxTen(x))).join(", ")+" phối hợp":"")+" thực hiện nhiệm vụ này, bảo đảm đúng thời hạn, chất lượng"+(g.han?", hoàn thành trước ngày "+ngayVN(g.han):"")+".";}
function gxXong(g){return g.che==="xem"?gxNguoi().some(gxDuoc):!!g.ct&&!/^qlcv:/.test(g.ct);}

function veChoGiao(){const ds=gxChoGiao(),ng=gxNguoi(),nn=NG().nguoiNhan;
  $("tieuDe").textContent="Giao xử lý văn bản đến";$("moTa").textContent=(NG().tenDN||{}).qlvb?"Đăng nhập QLVB: "+NG().tenDN.qlvb:"";
  {const d=$("dauNut");if(d){d.classList.remove("tap");d.innerHTML='<span></span><button class="btn sm gxNut" onclick="MAN_GX=false;veNgoai()">← Danh sách công văn</button>'+
    '<button class="btn sm gxNut" onclick="layVB()">↻ Văn bản đến</button><button class="btn sm gxNut" onclick="layNguoiNhan().then(veNgoai)">↻ Cán bộ trong phòng <small>'+(nn||NG().thanhVien?ng.length+" người":"chưa lấy")+'</small></button>';}}
  const xong=gxDaXL(),tatCa=ds.concat(xong).sort(gxXep);
  $("trang").innerHTML='<div class="gxDau the">'+gxDau(ds)+'</div>'+
    (ng.length&&!nn?'<div class="the"><div class="bao lam">Chưa lấy được danh sách chuyển xử lý của QLVB nên chưa chọn được người. <button class="btn sm" onclick="layNguoiNhan().then(veNgoai)">Lấy lại</button></div></div>':"")+(!ng.length?'<div class="the"><div class="bao lam">Chưa có danh sách cán bộ trong phòng. <button class="btn sm" onclick="layNguoiNhan().then(veNgoai)">Lấy danh sách cán bộ trong phòng từ QLVB</button></div></div>':"")+
    (tatCa.length?tatCa.map(v=>xong.includes(v)?theGXXong(v):theGX(v,ng)).join(""):'<div class="the"><div class="khong">Không có văn bản đến nào chờ giao trong '+GX_NGAY+' ngày.</div></div>');
  if(GX_CUON!=null){const y=GX_CUON;GX_CUON=null;requestAnimationFrame(()=>window.scrollTo(0,y));}}
/* đầu danh sách: chọn khoảng ngày, chọn tất cả, tự bấm Chuyển, nút chuyển nhiều */
function gxDau(ds){ds=ds||gxChoGiao();const daPC=ds.filter(v=>gxXong(gxCua(v))).length,tuBam=!!CFG.tuBamChuyen;
  return '<label>Hiện văn bản đến trong <select class="inp nho" onchange="GX_NGAY=+this.value;veNgoai()">'+[7,15,30,60,90].map(x=>'<option value="'+x+'"'+(GX_NGAY===x?" selected":"")+'>'+x+' ngày</option>').join("")+'</select></label>'+
    '<label class="chon"><input type="checkbox" '+(ds.length&&ds.every(v=>GX_CHON.has(v.id))?"checked":"")+' onchange="ds_gxChonHet(this.checked)"> Chọn tất cả</label>'+
    '<label class="chon" title="Không tick: phần mềm điền sẵn hộp Chuyển xử lý trên QLVB để anh/chị xem rồi tự bấm Chuyển"><input type="checkbox" '+(tuBam?"checked":"")+' onchange="CFG.tuBamChuyen=this.checked;luu();veNgoai()"> Tự bấm “Chuyển” trên QLVB</label>'+
    '<span class="r"><button class="btn" '+(GX_CHON.size&&tuBam?"":"disabled")+' onclick="gxChuyenNhieu([...GX_CHON])">Duyệt &amp; chuyển các văn bản đã chọn ('+GX_CHON.size+')</button>'+
    '<button class="btn pri" '+(daPC&&tuBam?"":"disabled")+' title="'+(tuBam?"":"Cần tick “Tự bấm Chuyển” để chuyển nhiều văn bản một lần")+'" onclick="gxChuyenNhieu(gxChoGiao().filter(v=>gxXong(gxCua(v))).map(v=>v.id))">Duyệt &amp; chuyển tất cả đã có phân công ('+daPC+')</button></span>';}
function ds_gxChonHet(on){gxChoGiao().forEach(v=>on?GX_CHON.add(v.id):GX_CHON.delete(v.id));veNgoai();}
/* văn bản đã xử lý trong khoảng ngày đang xem (đã chuyển trên QLVB / để tôi xử lý): vẫn hiện, thu gọn, ghi "Đã xử lý" */
var GX_CUON=null;
function gxDaXL(){const h=new Date();h.setDate(h.getDate()-GX_NGAY);const tu=khoa(h);
  return dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")&&(ngayISO(v.ngayDen)||"9999")>=tu).filter(v=>{const hs=NG().hs[v.id]||{};return hs.daGiao||hs.deToi;});}
function gxXep(a,b){return String(ngayISO(b.ngayDen)).localeCompare(String(ngayISO(a.ngayDen)))||(+String(b.soDen).replace(/\D/g,"")||0)-(+String(a.soDen).replace(/\D/g,"")||0);}
function theGXXong(v){const hs=NG().hs[v.id]||{},g=hs.daGiao,id=v.id,luc=x=>gio(x).slice(0,5)+" "+ngayVN(khoa(new Date(x))).slice(0,5);
  const ghi=g?"Đã chuyển xử lý lúc "+luc(g.luc)+(g.chuTri?" · chủ trì: "+g.chuTri:"")+(g.phoiHop?" · phối hợp: "+g.phoiHop:""):"Để tôi xử lý (không chuyển) lúc "+luc(hs.deToi);
  return '<div class="the gxThe gxXongThe" data-gx="'+es(id)+'"><div class="gxD1"><span class="gxDaXL">✓ Đã xử lý</span><span class="phu">Số đến <b>'+es(v.soDen)+'</b> &nbsp;<b>'+es(v.soKH)+'</b> &nbsp;Đến '+es(v.ngayDen)+' &nbsp;'+es(v.donVi)+'</span></div>'+
    '<h3 class="gxTy nut" onclick="gxMo(\''+id+'\')">'+es(v.trichYeu)+'</h3><div class="hang"><span class="phu">'+es(ghi)+'</span><a href="#" onclick="gxMo(\''+id+'\');return false">Xem chi tiết</a><a href="#" onclick="moQLVB(\''+id+'\');return false">Mở trên QLVB ↗</a>'+
    (hs.deToi&&!g?'<a href="#" onclick="gxBoDeToi(\''+id+'\');return false">Giao lại</a>':"")+'</div></div>';}
function gxBoDeToi(id){const hs=NG().hs[id];if(hs){delete hs.deToi;luu();}veNgoai();}
/* mở trang chi tiết từ màn Giao xử lý; nhớ chỗ đang cuộn để quay lại đúng chỗ */
function gxMo(id){GX_CUON=window.scrollY;chonCV(id,"gx");}
/* vẽ lại một thẻ (khi tick chọn người, đổi hạn...) thay vì cả trang: nhanh, không nhảy trang */
function gxVe1(id){const el=document.querySelector('.gxThe[data-gx="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]'),v=dsVB().find(x=>x.id===id);
  if(!el||!v||!MAN_GX||CV_TAP){veNgoai();return;}const t=document.createElement("div");t.innerHTML=theGX(v,gxNguoi());el.replaceWith(t.firstElementChild);
  const d=document.querySelector(".gxDau");if(d)d.innerHTML=gxDau();}
function theGX(v,ng){const g=gxCua(v),hs=NG().hs[v.id]||{},id=v.id,f=k=>'gxSua(\''+id+'\',\''+k+'\',this)';
  const chip=(k,x)=>{const tat=g.ct===x.id||!gxDuoc(x),on=g[k].includes(x.id);return '<label class="gxChip'+(on?" on":"")+(tat?" tat":"")+'" title="'+(x.toi?"Chính anh/chị":x.khongQLVB?"Không có trong danh sách chuyển xử lý của QLVB":"")+'"><input type="checkbox" '+(on?"checked ":"")+(tat?"disabled ":"")+'onchange="gxBat(\''+id+'\',\''+k+'\',\''+es(x.id)+'\',this.checked)">'+es(gxNgan(x.ten))+'</label>';};
  /* ô "Cả phòng": một lần bấm chọn / bỏ tất cả cán bộ được chọn (trừ người xử lý chính, người không có trong danh sách chuyển) */
  const du=ng.filter(x=>gxDuoc(x)&&x.id!==g.ct),ca=k=>{const on=du.length&&du.every(x=>g[k].includes(x.id));return '<label class="gxChip gxCa'+(on?" on":"")+'" title="Chọn tất cả cán bộ trong phòng ('+du.length+' người)"><input type="checkbox" '+(on?"checked ":"")+(du.length?"":"disabled ")+'onchange="gxCaPhong(\''+id+'\',\''+k+'\',this.checked)"><b>Cả phòng</b></label>';};
  const dx=g.dx?'Đề xuất theo văn bản đã giao tương tự: '+es(g.dx):"Chưa có đề xuất (phần mềm học dần từ những lần anh/chị giao)";
  return '<div class="the gxThe'+(GX_CHON.has(id)?" chon":"")+'" data-gx="'+es(id)+'"><div class="gxD1"><input type="checkbox" '+(GX_CHON.has(id)?"checked":"")+' onchange="this.checked?GX_CHON.add(\''+id+'\'):GX_CHON.delete(\''+id+'\');gxVe1(\''+id+'\')">'+
      '<span class="phu">Số đến <b>'+es(v.soDen)+'</b> &nbsp;<b>'+es(v.soKH)+'</b> &nbsp;Ngày VB '+es(v.ngayVB)+' &nbsp;Đến '+es(v.ngayDen)+' &nbsp;'+es(v.donVi)+'</span></div>'+
    '<h3 class="gxTy nut" onclick="gxMo(\''+id+'\')" title="Mở trang chi tiết">'+es(v.trichYeu)+'</h3>'+
    '<div class="hang"><span>Vai trò <span class="vai '+(v.vai==="XLC"?"XLC":v.vai==="PH"?"PH":"DB")+'">'+es(v.vai||"")+'</span></span>'+nhanHan(hanCua(v))+
      '<a href="#" onclick="gxMo(\''+id+'\');return false">Xem chi tiết</a><a href="#" onclick="moQLVB(\''+id+'\');return false">Mở trên QLVB ↗</a></div>'+
    '<div class="gxPC"><div class="phu">'+dx+'</div>'+
      '<div class="hang">'+[["giao","Giao xử lý"],["xem","Xem để biết – cả phòng"],["toi","Để tôi xử lý"]].map(o=>'<label class="chon"><input type="radio" name="gxc_'+id+'" '+(g.che===o[0]?"checked":"")+' onchange="gxSua(\''+id+'\',\'che\',{value:\''+o[0]+'\'})"> '+o[1]+'</label>').join("")+'</div>'+
      (g.che==="giao"?'<div class="gxLuoi"><span>Xử lý chính</span><div class="hang"><select class="inp" onchange="'+f("ct")+'"><option value="">— chọn —</option>'+ng.map(x=>'<option value="'+es(x.id)+'"'+(g.ct===x.id?" selected":"")+(gxDuoc(x)?"":" disabled")+'>'+es(x.ten)+(x.toi?" (tôi)":x.khongQLVB?" (chưa có trong danh sách chuyển của QLVB)":"")+'</option>').join("")+'</select>'+
          '<label class="chon">Hạn <input class="inp" type="date" value="'+es(g.han)+'" onchange="'+f("han")+'"></label></div>'+
        '<span>Phối hợp</span><div class="hang">'+ca("ph")+ng.map(x=>chip("ph",x)).join("")+'</div>'+
        '<span>Xem để biết</span><div class="hang">'+ca("xem")+ng.map(x=>chip("xem",x)).join("")+'</div></div>':"")+
      (g.che!=="toi"?'<div class="gxLuoi"><span>Ý kiến chỉ đạo</span><textarea class="inp" rows="2" onchange="'+f("yk")+'">'+es(g.ykSua?g.yk:gxYKien(g))+'</textarea></div>':"")+
      '<div class="hang" style="margin-top:8px">'+(g.che==="toi"?'<button class="btn pri" onclick="gxDeToi(\''+id+'\')">Để tôi xử lý</button>':
        '<button class="btn pri" '+(gxXong(g)?"":"disabled title=\"Chọn người xử lý chính\"")+' onclick="gxChuyen(\''+id+'\')">Duyệt &amp; chuyển</button><button class="btn" onclick="gxDeToi(\''+id+'\')">Để tôi xử lý</button>')+
      (hs.choChuyen?'<button class="btn" onclick="daChuyenXL(\''+id+'\');veNgoai()">Tôi đã bấm Chuyển trên QLVB</button>':"")+'</div></div></div>';}
function gxSua(id,k,e){const v=dsVB().find(x=>x.id===id),g=gxCua(v);
  if(k==="yk"){g.yk=e.value;g.ykSua=e.value.trim()!==""&&e.value!==gxYKien(g);}
  else{g[k]=e.value;if(k==="ct"){g.ph=g.ph.filter(x=>x!==g.ct);g.xem=g.xem.filter(x=>x!==g.ct);}}
  luu();if(k!=="yk")(k==="che"?veNgoai():gxVe1(id));}
function gxBat(id,k,ng,on){const g=gxCua(dsVB().find(x=>x.id===id));g[k]=g[k].filter(x=>x!==ng);if(on){g[k].push(ng);const kh=k==="ph"?"xem":"ph";g[kh]=g[kh].filter(x=>x!==ng);}luu();gxVe1(id);}
function gxCaPhong(id,k,on){const g=gxCua(dsVB().find(x=>x.id===id)),kh=k==="ph"?"xem":"ph";
  if(on){const du=gxNguoi().filter(x=>gxDuoc(x)&&x.id!==g.ct).map(x=>x.id);g[k]=du;g[kh]=g[kh].filter(x=>!du.includes(x));}else g[k]=[];luu();gxVe1(id);}
function gxDeToi(id){const hs=NG().hs[id]=NG().hs[id]||{};hs.deToi=Date.now();GX_CHON.delete(id);luu();veNgoai();bao("Đã để lại văn bản này cho anh/chị tự xử lý (không chuyển trên QLVB)");}
/* chuyển một văn bản; nen: gọi từ chuyển nhiều (không vẽ lại giữa chừng) */
async function gxChuyen(id,nen){const v=dsVB().find(x=>x.id===id);if(!v)return false;if(v.doMat&&v.doMat!=="Thường"){bao("Văn bản mật: phần mềm không chuyển");return false;}
  const g=gxCua(v),ng=gxNguoi(),o=x=>({id:x,ten:gxTen(x)});if(!gxXong(g)){bao("Chọn người xử lý chính cho "+v.soKH);return false;}
  if(NOI.co&&soPB(NOI.phienBan)<soPB("2.2.0")){bao("Cần cập nhật phần mềm bản 1.2.2 (hoặc tiện ích Cục 2 bản 2.2.0) để chuyển xử lý trên QLVB.",9000);return false;}
  const chon=g.che==="xem"?{chuTri:[],phoiHop:[],xem:ng.filter(gxDuoc).map(x=>o(x.id))}:{chuTri:[o(g.ct)],phoiHop:g.ph.map(o),xem:g.xem.map(o)};
  const yKien=(g.ykSua?g.yk:gxYKien(g)).trim(),tuBam=!!CFG.tuBamChuyen,hs=NG().hs[id]=NG().hs[id]||{};
  const r=await chay((tuBam?"Đang chuyển ":"Đang điền hộp chuyển ")+v.soKH+" trên QLVB",()=>thaoTac("qlvb_chuyen",{id,vt:v.vt,chon,yKien,han:g.han?ngayVN(g.han):"",tuBam},90000));if(!r)return false;
  const thieu=(r.thieu||[]).filter(t=>!/^Hạn/.test(t));
  if(!r.ok){bao(v.soKH+": QLVB báo "+(r.loi||"chưa chuyển được")+((r.thongBao||[]).length?" · QLVB nhắn: "+r.thongBao.join(" · "):"")+(thieu.length?". Thiếu: "+thieu.join(", "):""),12000);return false;}
  hs.giaoTam={chuTri:g.che==="xem"?"(xem để biết cả phòng)":gxTen(g.ct),phoiHop:g.ph.map(gxTen).join(", ")};
  if(r.daBam){hs.daGiao=Object.assign({luc:Date.now()},hs.giaoTam);hs.choChuyen=false;GX_CHON.delete(id);
    if(g.che==="giao")GX().gxLS.unshift({tu:gxTu(v),ct:g.ct,ph:g.ph.slice(),so:v.soKH});GX().gxLS.splice(300);
    luu();if(!nen){veNgoai();bao("Đã chuyển "+v.soKH+" cho "+hs.giaoTam.chuTri+(NOI.co?"":" (mô phỏng)"),8000);}return true;}
  hs.choChuyen=true;if(g.che==="giao"){GX().gxLS.unshift({tu:gxTu(v),ct:g.ct,ph:g.ph.slice(),so:v.soKH});GX().gxLS.splice(300);}luu();veNgoai();
  bao("Đã điền sẵn hộp Chuyển xử lý trên QLVB (cửa sổ QLVB đang mở). Anh/chị xem lại rồi bấm “Chuyển”, sau đó bấm “Tôi đã bấm Chuyển trên QLVB”."+(thieu.length?" Cần chọn tay: "+thieu.join(", "):""),12000);return false;}
async function gxChuyenNhieu(ids){if(GX_CHAY)return;if(!CFG.tuBamChuyen){bao("Tick “Tự bấm Chuyển trên QLVB” để chuyển nhiều văn bản một lần");return;}
  ids=ids.filter(id=>{const v=dsVB().find(x=>x.id===id);return v&&gxXong(gxCua(v));});if(!ids.length){bao("Chưa có văn bản nào đã phân công");return;}
  GX_CHAY=true;let ok=0;try{for(const id of ids){if(await gxChuyen(id,true))ok++;else break;}}finally{GX_CHAY=false;}
  veNgoai();bao("Đã chuyển "+ok+"/"+ids.length+" văn bản"+(NOI.co?"":" (mô phỏng)")+(ok<ids.length?". Dừng ở văn bản lỗi, anh/chị xem thông báo trước đó.":""),10000);}
