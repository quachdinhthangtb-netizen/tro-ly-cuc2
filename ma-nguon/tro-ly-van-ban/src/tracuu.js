/* ===== TRA CỨU VĂN BẢN =====
   1) Tìm trên QLVB như trang "Tra cứu văn bản" của QLVB (trích yếu, số ký hiệu, số đến, ngày, cơ quan ban hành) — cần tiện ích 2.0 (lệnh đọc getDSVanBan).
   2) Gõ vài chữ: tìm cùng lúc trong trích yếu, số ký hiệu, cơ quan ban hành trên QLVB và trong NỘI DUNG các văn bản đã nạp vào máy anh.
   QLVB không có tìm toàn văn (đã thử 05/12: ô "toàn văn" luôn trả 0), nên nội dung được đọc một lần, lưu trong trình duyệt của anh (IndexedDB), không gửi đi đâu.
   Văn bản mật: tiện ích bỏ trước khi trả về; khi đọc nội dung thấy dấu mật cũng không lưu. */
const TC={q:{tk:"",ty:"",skh:"",sd:"",cq:"",tu:"",den:"",chinhXac:false},nangCao:false,dang:false,kq:null,loi:"",nap:null,xem:null};
const TC_MAU={"don_vi":"","trich_yeu":"","trich_yeu_org":"","ma_duthao":"","so_kyhieu":"","so_kyhieu_org":"","nguoixuly_id":"","avs_donvisoanthao":"","Kho_htvb":"","nguoisoan":"","nguoiky":"","donvixuly":"","dcm_type":"","dcm_linhvuc":"","dcm_priority":"","dcm_confidential":"","start_date_banhanh":"","end_date_banhanh":"","start_date_chuyenvanban":"","end_date_chuyenvanban":"","start_date_soanthao":"","end_date_soanthao":"","coquan_banhanh":"","nhom_dvbanhanh":"","start_date_han_xuly":"","end_date_han_xuly":"","txt_toanvan":"","dcm_sovanban_avs":"","dcm_sovb_avs":"","dcm_sovb_avs_range_dau":"","dcm_sovb_avs_range_cuoi":"","loai_vanban":"","loaitracuu":"","chk_search_toanvan":"0","chk_search_date_chuyenvanban":"0","condition":"","conditionType":"","qlvb_baocao_vbden_kynhan":"0","hinhthucvb":"","chk_search_chinhxac":"0","txt_start_date_ngayden":"","txt_end_date_ngayden":"","fieldSort":"","sort":"","search_khongdau":"1","doc_type":"","is_read":"","ioffice_number":"","vanban_dientu_giay":null,"noi_nhan":"","vb_toan_trinh":"0","txt_tukhoa_any":"","txt_nguoi_xlc":"","vb_kyso":"","doc_nam":"-1","config_tim_kiem_chinh_xac_skh":"1","TRACUU_VALIDATE_CONTROL":"0","hinhthuc_chuyen":"","xulychinh_cuoi":"","sel_year_search":"","is_current_year":"","thu_tuc_hanh_chinh":"","txt_ngay_hop":"","txt_start_date_theoky":"","txt_end_date_theoky":"","isVBDungChung":"","vt_tthc":"","thuctuc_hsmc_id":"1~3~21~2","CONFIG_VBDEN_HIENTHI_COT_TTVANBAN":"0","isConfigFuncHanchexem":"0","para_tooltip":"0","bstt_so_bi":"","from_ngay_cong_van":"","to_ngay_cong_van":"","user_has_role":"|"};
/* QLVB nhận chữ có dấu dạng &#mã; rồi mã hoá URL, dấu cách thành + (giống trang Tra cứu của QLVB) */
const tcMa=s=>encodeURIComponent(String(s||"").trim().replace(/[^\x00-\x7f]/g,c=>"&#"+c.charCodeAt(0)+";")).replace(/%20/g,"+").replace(/'/g,"%27");
const tcNgay=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+"/"+m[2]+"/"+m[1]:"";};
const tcCo2=()=>NOI.co&&typeof soPB==="function"&&soPB(NOI.phienBan)>=soPB("2.0.0");
/* chuẩn hoá để so khớp: bỏ dấu từng ký tự, giữ nguyên vị trí (để cắt đoạn trích đúng chỗ) */
const tcChuan=s=>Array.from(String(s||"")).map(c=>{const b=boDau(c);return b.length===1?b:(b||" ")[0];}).join("");

/* ---------- kho nội dung trong trình duyệt ---------- */
const KHO_ND={db:null,bo:{},
  mo(){if(this.db)return Promise.resolve(this.db);return new Promise((ok,loi)=>{try{const r=indexedDB.open("c2_tracuu",1);r.onupgradeneeded=()=>r.result.createObjectStore("nd",{keyPath:"id"});r.onsuccess=()=>{this.db=r.result;ok(this.db);};r.onerror=()=>loi(r.error);}catch(e){loi(e);}});},
  async tatCa(){if(this._ds)return this._ds;try{const db=await this.mo();this._ds=await new Promise(ok=>{const r=db.transaction("nd").objectStore("nd").getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>ok([]);});}catch(e){this._ds=[];}return this._ds;},
  async ghi(x){x.n=tcChuan(x.text);try{const db=await this.mo();await new Promise(ok=>{const t=db.transaction("nd","readwrite");t.objectStore("nd").put(x);t.oncomplete=ok;t.onerror=ok;});}catch(e){}
    const ds=await this.tatCa();const i=ds.findIndex(o=>o.id===x.id);if(i>=0)ds[i]=x;else ds.push(x);},
  async xoaHet(){try{const db=await this.mo();await new Promise(ok=>{const t=db.transaction("nd","readwrite");t.objectStore("nd").clear();t.oncomplete=ok;t.onerror=ok;});}catch(e){}this._ds=[];}};

/* ---------- tìm trên QLVB ---------- */
function tcRow(tr,h){const o=k=>{const i=h.indexOf(k);const c=i>=0?tr.cells[i]:null;return c?c.textContent.trim().replace(/\s+/g," "):"";};const fly=tr.getAttribute("flyid")||"";
  return {id:"vb_"+fly,flyid:fly,soKH:tr.getAttribute("so_ky_hieu")||o("Số ký hiệu"),trichYeu:tr.getAttribute("trich_yeu")||o("Trích yếu"),donVi:tr.getAttribute("don_vi_ban_hanh")||o("Đơn vị ban hành"),
    ngayVB:tr.getAttribute("ngay_van_ban")||o("Ngày văn bản"),ngayDen:tr.getAttribute("ngay_den")||o("Ngày đến"),soDen:o("Số đến"),doKhan:tr.getAttribute("do_khan")||o("Độ khẩn"),xlc:o("XLC"),loai:tr.getAttribute("hinh_thuc")||"",den:tr.getAttribute("isdendi")!=="0"};}
async function tcGoiQLVB(ds){/* ds: [{nhan, o:{...}, trang}] — gửi một lượt, QLVB chạy song song */
  const cmd=x=>'qlvb.van_ban_den.getDSVanBan("'+(x.trang||1)+'","100",\''+JSON.stringify(Object.assign({},TC_MAU,x.o))+'\')';
  const r=await goiNoi("qlvb_goi",{lenh:ds.map(x=>({o:"DataRemoting",m:"getDoc",cmd:cmd(x)}))},120000);
  return (r.kq||[]).map((k,i)=>{if(k.loi)return {loi:k.loi,boMat:0,rows:[]};const tp=document.createElement("template");tp.innerHTML=String(k.kq||"").replace(/<script[\s\S]*?<\/script>/gi,"");
    const hd=[...tp.content.querySelectorAll("tr")].find(t=>/Trích yếu/.test(t.textContent));const h=hd?[...hd.cells].map(c=>c.textContent.trim()):[];
    const rows=[...tp.content.querySelectorAll("tr[flyid]")].filter(t=>{const m=(t.getAttribute("do_mat")||"Thường").trim();return !m||m==="Thường";}).map(t=>tcRow(t,h));
    return {rows,boMat:k.boMat||0,nhan:ds[i].nhan,day:rows.length>=100};});}
function tcCoSo(){const q=TC.q,o={};if(q.ty){o.trich_yeu=o.trich_yeu_org=tcMa(q.ty);}if(q.skh){o.so_kyhieu=o.so_kyhieu_org=tcMa(q.skh);}if(q.sd)o.dcm_sovb_avs=q.sd.replace(/\D/g,"");
  if(q.cq)o.coquan_banhanh=tcMa(q.cq);if(q.tu)o.start_date_banhanh=tcNgay(q.tu);if(q.den)o.end_date_banhanh=tcNgay(q.den);if(q.chinhXac)o.chk_search_chinhxac="1";return o;}

/* ---------- tìm trong nội dung đã nạp + danh sách văn bản đến đã có ---------- */
function tcKhop(n,tk){const p=tcChuan(tk).toLowerCase().replace(/\s+/g," ").trim();if(!p)return null;const s=n.toLowerCase();let i=s.indexOf(p);if(i>=0)return {diem:2,vt:[[i,p.length]]};
  const w=p.split(" ").filter(x=>x.length>=2);if(w.length<2)return null;const vt=[];for(const x of w){const j=s.indexOf(x);if(j<0)return null;vt.push([j,x.length]);}return {diem:1,vt};}
function tcTrich(text,n,tk){const k=tcKhop(n,tk);if(!k)return "";const [a]=k.vt.slice().sort((x,y)=>x[0]-y[0]);const bd=Math.max(0,a[0]-90),kt=Math.min(text.length,a[0]+a[1]+140);
  return (bd>0?"…":"")+tcTo(text.slice(bd,kt).replace(/\s+/g," "),tk)+(kt<text.length?"…":"");}
/* tô vàng các chữ khớp (bỏ dấu khi so) */
function tcTo(s,tk){const p=tcChuan(tk).toLowerCase().replace(/\s+/g," ").trim();if(!p)return es(s);const n=tcChuan(s).toLowerCase();let w=[p];if(n.indexOf(p)<0){w=p.split(" ").filter(x=>x.length>=2);if(w.length<2||!w.every(x=>n.indexOf(x)>=0))return es(s);}
  const dau=new Array(s.length).fill(false);w.forEach(x=>{let i=0;while((i=n.indexOf(x,i))>=0){for(let k=i;k<i+x.length;k++)dau[k]=true;i+=x.length;}});
  let r="",mo=false;for(let i=0;i<s.length;i++){if(dau[i]&&!mo){r+="<mark>";mo=true;}if(!dau[i]&&mo){r+="</mark>";mo=false;}r+=es(s[i]);}return r+(mo?"</mark>":"");}

async function tcTim(){const q=TC.q;q.tk=($("tcTK")||{}).value||q.tk;["ty","skh","sd","cq","tu","den"].forEach(k=>{const e=$("tc_"+k);if(e)q[k]=e.value.trim();});const e=$("tc_cx");if(e)q.chinhXac=e.checked;q.tk=q.tk.trim();
  if(!q.tk&&!q.ty&&!q.skh&&!q.sd&&!q.cq&&!q.tu&&!q.den){bao("Anh gõ từ khóa hoặc điền ít nhất một ô");return;}
  TC.dang=true;TC.loi="";veTraCuu();const T0=Date.now();const gop={},them=(r,cho)=>{const x=gop[r.id]=gop[r.id]||Object.assign({khop:[]},r);Object.keys(r).forEach(k=>{if(!x[k]&&r[k])x[k]=r[k];});if(!x.khop.includes(cho))x.khop.push(cho);return x;};
  let boMat=0,day=false;
  /* 1. QLVB */
  if(tcCo2()){try{const co=tcCoSo(),ds=[];const tk=q.tk;
      if(tk){ds.push({nhan:"trích yếu",o:Object.assign({},co,{trich_yeu:tcMa(tk),trich_yeu_org:tcMa(tk)})},{nhan:"trích yếu",o:Object.assign({},co,{trich_yeu:tcMa(tk),trich_yeu_org:tcMa(tk)}),trang:2},{nhan:"cơ quan ban hành",o:Object.assign({},co,{coquan_banhanh:tcMa(tk)})});
        if(/\d/.test(tk)&&tk.length<=40)ds.push({nhan:"số ký hiệu",o:Object.assign({},co,{so_kyhieu:tcMa(tk),so_kyhieu_org:tcMa(tk)})});if(/^\d{1,6}$/.test(tk))ds.push({nhan:"số đến",o:Object.assign({},co,{dcm_sovb_avs:tk})});}
      else ds.push({nhan:"QLVB",o:co},{nhan:"QLVB",o:co,trang:2});
      const kq=await tcGoiQLVB(ds);const loiQ=kq.find(k=>k.loi);if(loiQ&&kq.every(k=>k.loi))throw new Error(loiQ.loi);
      kq.forEach((k,i)=>{boMat+=k.boMat;k.rows.forEach(r=>them(r,k.nhan));if(k.day&&(ds[i].trang===2||ds[i].nhan!=="trích yếu"))day=true;});}
    catch(e){TC.loi="Chưa tìm được trên QLVB: "+e.message;}}
  else if(!q.tk)TC.loi="Tìm theo các ô của QLVB cần tiện ích Cục 2 bản 2.0 trở lên"+(NOI.co?" (máy anh đang chạy bản "+NOI.phienBan+")":"")+". Ô từ khóa vẫn tìm được trong văn bản đã có trên máy.";
  /* 2. văn bản đến đã có trong phần mềm (trích yếu, số, cơ quan) */
  if(q.tk){const n=s=>tcChuan(s).toLowerCase();dsVB().forEach(v=>{if(v.doMat&&v.doMat!=="Thường")return;
      const ch=[["trích yếu",v.trichYeu],["số ký hiệu",v.soKH],["cơ quan ban hành",v.donVi]].filter(([,s])=>tcKhop(n(s||""),q.tk));ch.forEach(([k])=>them(Object.assign({den:true},v),k));});
  /* 3. nội dung đã nạp (kho trong máy + văn bản đã đọc ở Công văn đến) */
    const kho=await KHO_ND.tatCa();const daCo=new Set(kho.map(x=>x.id));
    Object.entries(NG().hs||{}).forEach(([id,hs])=>{if(hs.noiDung&&!daCo.has(id)){const v=dsVB().find(x=>x.id===id)||{};kho.push({id,soKH:v.soKH,trichYeu:v.trichYeu,donVi:v.donVi,ngayVB:v.ngayVB,ngayDen:v.ngayDen,text:hs.noiDung,n:tcChuan(hs.noiDung),tam:1});}});
    kho.forEach(x=>{if(!x.n||!tcKhop(x.n,q.tk))return;const r=them({id:x.id,flyid:String(x.id).replace(/^vb_/,""),soKH:x.soKH,trichYeu:x.trichYeu,donVi:x.donVi,ngayVB:x.ngayVB,ngayDen:x.ngayDen,den:true},"nội dung");r.trich=tcTrich(x.text,x.n,q.tk);r.diemND=tcKhop(x.n,q.tk).diem;});}
  const thuTu=x=>(x.khop.includes("trích yếu")?0:x.khop.includes("số ký hiệu")||x.khop.includes("số đến")?1:x.khop.includes("nội dung")?2:3);
  const nam=x=>{const m=String(x.ngayVB||x.ngayDen||"").match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?m[3]+m[2]+m[1]:"0";};
  TC.kq={ds:Object.values(gop).sort((a,b)=>nam(b).localeCompare(nam(a))||thuTu(a)-thuTu(b)),boMat,day,ms:Date.now()-T0,tk:q.tk,soND:(await KHO_ND.tatCa()).length};
  TC.dang=false;veTraCuu();}

/* ---------- đọc nội dung, nạp kho ---------- */
async function tcDoc1(r){if(!r.flyid)return {loi:"Thiếu mã văn bản"};const x=await goiNoi("qlvb_doc",{id:"vb_"+r.flyid,layTep:false,vt:null,doMat:"Thường"},60000);
  if(x&&x.text&&!x.loi){await KHO_ND.ghi({id:"vb_"+r.flyid,soKH:r.soKH,trichYeu:r.trichYeu,donVi:r.donVi,ngayVB:r.ngayVB,ngayDen:r.ngayDen,text:x.text,ten:x.ten||"",luc:Date.now()});}return x||{loi:"Không đọc được"};}
async function tcXem(id){const r=(TC.kq&&TC.kq.ds.find(x=>x.id===id))||{};const kho=await KHO_ND.tatCa();let x=kho.find(o=>o.id===id);const hs=NG().hs[id];
  if(!x&&hs&&hs.noiDung)x={text:hs.noiDung};
  if(!x){if(!NOI.co){bao("Cần nối tiện ích Cục 2 để đọc văn bản trên QLVB");return;}TC.xem={id,dang:true};veTraCuu();const k=await tcDoc1(r);if(k.loi){TC.xem=null;veTraCuu();bao(k.loi);return;}x={text:k.text};}
  TC.xem={id,text:x.text};veTraCuu();const p=$("tcXem");if(p)p.scrollIntoView({behavior:"smooth",block:"start"});}
async function tcNap(){if(!NOI.co){bao("Cần nối tiện ích Cục 2 để đọc văn bản trên QLVB");return;}if(TC.nap&&TC.nap.dang)return;
  const kho=await KHO_ND.tatCa(),co=new Set(kho.map(x=>x.id));let ds=[];
  if((TC.q.tu||TC.q.den)&&tcCo2()){try{const k=await tcGoiQLVB([1,2,3].map(t=>({nhan:"ngày",o:tcCoSo(),trang:t})));k.forEach(z=>z.rows.forEach(r=>{if(r.den&&!ds.some(y=>y.id===r.id))ds.push(r);}));}catch(e){bao("Chưa lấy được danh sách: "+e.message);return;}}
  else ds=dsVB().filter(v=>!v.doMat||v.doMat==="Thường").map(v=>({id:v.id,flyid:v.flyid||String(v.id).replace(/^vb_/,""),soKH:v.soKH,trichYeu:v.trichYeu,donVi:v.donVi,ngayVB:v.ngayVB,ngayDen:v.ngayDen}));
  ds=ds.filter(r=>!co.has(r.id));if(!ds.length){bao("Các văn bản này đã nạp nội dung rồi");return;}
  TC.nap={dang:true,xong:0,loi:0,tong:ds.length,bd:Date.now()};veTraCuu();let i=0;
  const chay1=async()=>{while(i<ds.length&&TC.nap.dang){const r=ds[i++];try{const k=await tcDoc1(r);if(k.loi)TC.nap.loi++;}catch(e){TC.nap.loi++;}TC.nap.xong++;const e=$("tcNapTT");if(e)e.innerHTML=tcNapTT();}};
  await Promise.all([1,2,3,4].map(chay1));TC.nap.dang=false;TC.nap.ms=Date.now()-TC.nap.bd;veTraCuu();bao("Đã nạp nội dung "+(TC.nap.xong-TC.nap.loi)+" văn bản");}
function tcNapTT(){const n=TC.nap;if(!n)return "";const g=((n.ms||Date.now()-n.bd)/1000).toFixed(0);
  return n.dang?'<i class="ttQuay"></i> Đang nạp nội dung '+n.xong+'/'+n.tong+' · '+g+' giây <button class="btn sm" onclick="TC.nap.dang=false">Dừng</button>':'✓ Đã nạp '+(n.xong-n.loi)+'/'+n.tong+' văn bản · '+g+' giây'+(n.loi?' · '+n.loi+' văn bản không có PDF chữ (bản Word hoặc bản quét)':'');}

/* ---------- vẽ ---------- */
function veTraCuu(){const q=TC.q,k=TC.kq;
  const o=(id,nhan,v,ph,kieu)=>'<label class="tcO"><span>'+nhan+'</span><input class="inp" id="tc_'+id+'" '+(kieu?'type="'+kieu+'" min="1990-01-01" max="2099-12-31"':'')+' value="'+es(v)+'" placeholder="'+(ph||"")+'" onkeydown="if(event.key===\'Enter\')tcTim()"></label>';
  const ds=k?k.ds:[];
  $("trang").innerHTML='<div class="tcTim"><div class="tcO1"><input class="inp" id="tcTK" value="'+es(q.tk)+'" placeholder="Gõ vài chữ, ví dụ: chuyển đổi số, chữ ký số, 1032/VP, Bộ Công an…" onkeydown="if(event.key===\'Enter\')tcTim()" autofocus>'+
      '<button class="btn pri" onclick="tcTim()">'+(TC.dang?'<i class="ttQuay"></i> Đang tìm…':'🔎 Tìm')+'</button></div>'+
      '<small class="tcGhi">Tìm cùng lúc trong <b>trích yếu, số ký hiệu, số đến, cơ quan ban hành</b> trên QLVB (văn bản đến và đi) và trong <b>nội dung</b> các văn bản đã nạp vào máy anh. Không phân biệt có dấu hay không dấu.</small>'+
      '<button class="tcNC" onclick="TC.nangCao=!TC.nangCao;veTraCuu()">'+(TC.nangCao?"▾":"▸")+' Tìm như trang Tra cứu văn bản của QLVB</button>'+
      (TC.nangCao?'<div class="tcLuoi">'+o("ty","Trích yếu",q.ty)+'<label class="tcO tcCX"><input type="checkbox" id="tc_cx" '+(q.chinhXac?"checked":"")+'> Tìm chính xác</label>'+o("skh","Số ký hiệu",q.skh)+o("sd","Số đến",q.sd)+o("cq","Cơ quan ban hành",q.cq)+o("tu","Ngày văn bản từ",q.tu,"","date")+o("den","đến",q.den,"","date")+
        '<div class="tcNut"><button class="btn sm" onclick="TC.q={tk:\'\',ty:\'\',skh:\'\',sd:\'\',cq:\'\',tu:\'\',den:\'\',chinhXac:false};TC.kq=null;veTraCuu()">Làm mới</button></div></div>':'')+
    '</div>'+
    '<div class="tcKho"><span>📚 Nội dung đã nạp để tìm trong toàn văn: <b id="tcSoND">…</b> văn bản</span><span id="tcNapTT">'+tcNapTT()+'</span>'+
      '<span style="margin-left:auto;display:flex;gap:6px"><button class="btn sm" onclick="tcNap()" title="Đọc nội dung các văn bản đến của anh (hoặc theo khoảng ngày ở phần tìm như QLVB) và lưu trong trình duyệt này">⤓ Nạp nội dung '+((q.tu||q.den)?"theo khoảng ngày":"văn bản đến của anh")+'</button>'+
      '<button class="btn sm" onclick="if(confirm(\'Xoá toàn bộ nội dung đã nạp trong trình duyệt này?\')){KHO_ND.xoaHet().then(veTraCuu)}">Xoá</button></span></div>'+
    (TC.loi?'<div class="tcLoi">⚠ '+es(TC.loi)+'</div>':'')+
    (k?'<div class="tcDem"><b>'+ds.length+'</b> văn bản'+(k.tk?' có “'+es(k.tk)+'”':'')+' · '+(k.ms/1000).toFixed(1).replace(".",",")+' giây'+(k.boMat?' · đã bỏ '+k.boMat+' văn bản mật':'')+(k.day?' · <span class="hanX sat">còn nhiều kết quả nữa, anh gõ cụ thể hơn hoặc chọn khoảng ngày</span>':'')+
      (k.tk&&!k.soND?' · <span class="hanX">chưa nạp nội dung nên chưa tìm trong toàn văn</span>':'')+'</div>':'')+
    (TC.xem?'<div class="tcXem" id="tcXem"><div class="tcXemD"><b>'+es((ds.find(x=>x.id===TC.xem.id)||{}).soKH||"")+'</b><button class="btn sm" onclick="TC.xem=null;veTraCuu()">✕ Đóng</button></div>'+(TC.xem.dang?'<p><i class="ttQuay"></i> Đang đọc trên QLVB…</p>':'<div class="goc">'+tcTo(TC.xem.text,(k&&k.tk)||"")+'</div>')+'</div>':'')+
    '<div class="tcDs">'+ds.slice(0,300).map(x=>{const trongDS=dsVB().some(v=>v.id===x.id);
      return '<div class="tcMuc"><div class="d1"><b>'+tcTo(x.soKH||"(không số)",k.tk)+'</b>'+(x.soDen?'<small>Số đến '+tcTo(x.soDen,k.tk)+'</small>':'')+'<small>'+es(x.ngayVB||"")+(x.ngayDen&&x.ngayDen!==x.ngayVB?' · đến '+es(x.ngayDen):'')+'</small>'+
        '<span class="tcKhop">'+x.khop.map(c=>'<i>'+es(c)+'</i>').join("")+'</span></div>'+
        '<div class="ty">'+tcTo(x.trichYeu||"",k.tk)+'</div><div class="cq">'+tcTo(x.donVi||"",k.tk)+(x.xlc?' · XLC: '+es(x.xlc):'')+'</div>'+
        (x.trich?'<div class="tr">'+x.trich+'</div>':'')+
        '<div class="nut"><button class="btn sm" onclick="tcXem(\''+x.id+'\')">📄 Xem nội dung</button>'+(trongDS?'<button class="btn sm" onclick="moTrang(\'ngoai\');chonCV(\''+x.id+'\',\'tracuu\')">Xử lý ở Công văn đến →</button>':'')+'</div></div>';}).join("")+
      (k&&!ds.length?'<p class="tcRong">Không thấy văn bản nào. Anh thử bỏ bớt chữ, hoặc nạp nội dung để tìm cả trong toàn văn.</p>':'')+'</div>';
  KHO_ND.tatCa().then(a=>{const e=$("tcSoND");if(e)e.textContent=a.length;});
  if(!k&&!TC.dang){const e=$("tcTK");if(e)e.focus();}}
