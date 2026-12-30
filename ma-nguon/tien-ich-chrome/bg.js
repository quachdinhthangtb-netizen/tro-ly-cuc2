/* ===== Tiện ích Cục 2: làm việc trên QLVB, QLCV thay cho phần mềm =====
   Mỗi phần mềm dùng một tab ghim chạy nền, đăng nhập bằng phiên sẵn có của anh. Các hàm F_* chạy bên trong trang (world MAIN).
   Quy tắc: bỏ qua văn bản có độ mật; chỉ ghi lên QLCV (tạo việc, nạp tài liệu) khi phần mềm gửi yêu cầu do anh bấm nút. */
const QLVB="https://qlvb.vksndtc.gov.vn",QLCV="https://qlcv.vksndtc.gov.vn",CONG="https://banlamviecso.vksndtc.gov.vn";/* 2.3: Bàn làm việc số, cổng đăng nhập chung vào QLVB, QLCV */
const QLVB_DS_MD=QLVB+"/qlvbdh_vks/main?IzL1Dx9w5BxmCEtw5A9c6Bnb=CEt1CzAwJyHx4yjbTq9vCBtuTt9fCcPbUo..&IyLlCc5f5w5fCES.=DBny4Y9y4B1V4ctk3yPbCY9aDz5Y3yPbCY9fCcPbUo..&CBAkTA9f5o..=m2296&4c9lTFLwDctm=2&6yXl=VAN_BAN_DEN_CA_NHAN&Cc9m=20&TFbm5B5xCcLw6B9k=0";
const cho=ms=>new Promise(r=>setTimeout(r,ms));
async function cfg(){const c=await chrome.storage.local.get(["qlvbDs"]);return {qlvbDs:c.qlvbDs||QLVB_DS_MD};}

/* ---------- tab ---------- */
function choTai(tabId,ms=30000){return new Promise(ok=>{let xong=false;const het=setTimeout(()=>{if(!xong){xong=true;chrome.tabs.onUpdated.removeListener(f);ok();}},ms);
  const f=(id,i)=>{if(id===tabId&&i.status==="complete"&&!xong){xong=true;clearTimeout(het);chrome.tabs.onUpdated.removeListener(f);ok();}};chrome.tabs.onUpdated.addListener(f);
  chrome.tabs.get(tabId).then(t=>{if(t.status==="complete"&&!xong){xong=true;clearTimeout(het);chrome.tabs.onUpdated.removeListener(f);ok();}}).catch(()=>{});});}
async function layTab(loai,url){const host=loai==="qlvb"?"qlvb.vksndtc.gov.vn":loai==="cong"?"banlamviecso.vksndtc.gov.vn":"qlcv.vksndtc.gov.vn";
  const id=(await chrome.storage.session.get(loai))[loai];let t=null;if(id){try{t=await chrome.tabs.get(id);}catch(e){}}
  if(!t||!(t.url||t.pendingUrl||"").includes(host)){t=await chrome.tabs.create({url,active:false,pinned:true});await chrome.storage.session.set({[loai]:t.id});await choTai(t.id);await cho(800);SONG[loai]=Date.now();}
  else if(loai==="qlvb"&&Date.now()-(SONG.qlvb||0)>180000){/* 2.1: tab QLVB để lâu thì lệnh DWR của trang cũ không bao giờ trả lời (đo 05/12: chờ 120 giây rồi lỗi; tab mới chỉ 1,3 giây).
      Hỏi thử một lệnh đọc nhẹ trong 6 giây; không trả lời thì tải lại tab rồi mới làm. Không giữ phiên bằng cách gọi định kỳ. */
    let song=null;try{song=await chay(t.id,()=>new Promise(ok=>{const R=window.NEORemoting;if(!R||typeof R.getRSet!=="function")return ok(null);const tm=setTimeout(()=>ok(false),6000);try{R.getRSet('qlvb.van_ban_den.getListActLog("0")',()=>{clearTimeout(tm);ok(true);});}catch(e){clearTimeout(tm);ok(false);}}));}catch(e){song=false;}
    if(song===false||t.discarded){await chrome.tabs.reload(t.id);await choTai(t.id);await cho(800);}SONG.qlvb=Date.now();}
  try{await chrome.tabs.update(t.id,{autoDiscardable:false});}catch(e){}
  return t.id;}
const SONG={};
async function denTrang(tabId,url,dieuKien,thamSo){/* chỉ điều hướng khi trang hiện tại chưa đúng */
  const ok=dieuKien?await chay(tabId,dieuKien,thamSo):false;if(ok)return;await chrome.tabs.update(tabId,{url});await choTai(tabId);await cho(800);}
async function chay(tabId,func,args){const r=await chrome.scripting.executeScript({target:{tabId},world:"MAIN",func,args:args||[]});return r&&r[0]?r[0].result:undefined;}
async function hienTab(tabId){const t=await chrome.tabs.update(tabId,{active:true});try{await chrome.windows.update(t.windowId,{focused:true});}catch(e){}}
/* 2.3 (30/12/2026): QLVB không còn cho đăng nhập thẳng: mọi tài khoản vào QLVB, QLCV từ Bàn làm việc số (banlamviecso.vksndtc.gov.vn).
   Tab QLVB/QLCV chưa vào được (trang đăng nhập): 1) có cửa sổ QLVB/QLCV khác đã vào được (anh/chị tự bấm) thì dùng địa chỉ đó;
   2) mở Bàn làm việc số (chưa đăng nhập thì hiện để đăng nhập), tìm ô/liên kết sang QLVB/QLCV, mở trong tab đó (cùng phiên).
   Không đọc, không nhập mật khẩu. Nhật ký chỉ ghi phần đầu địa chỉ (bỏ phần ?...). */
async function canDN(tabId,ten){try{return await chay(tabId,qlvb=>{const hien=e=>!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);
    if(qlvb)return !document.querySelector('#dt_basic')&&!window.NEORemoting&&!window.DataRemoting;
    return [...document.querySelectorAll('input[type=password]')].some(hien)&&!document.querySelector('#dt_basic,tr.task-row,.kanban-column,#create-task-form');},[ten==="QLVB"]);}
  catch(e){return true;}/* đang ở trang khác (máy chủ đăng nhập chung...) thì coi như chưa vào được */}
/* tìm ô/liên kết sang QLVB (loai "qlvb") hoặc QLCV ("qlcv") trên Bàn làm việc số */
function F_TIM(loai){const L=[...document.querySelectorAll('a,[onclick],button,[data-href],[data-url],[role=link]')];const vb=loai==="qlvb";
  const lk=e=>e.getAttribute("href")||e.getAttribute("data-href")||e.getAttribute("data-url")||"";
  const chu=e=>String(e.innerText||e.getAttribute("title")||e.getAttribute("aria-label")||"").replace(/\s+/g," ").trim();
  const TEN=vb?/(qlvb|quản lý văn bản|văn bản điều hành|văn bản và điều hành)/i:/(qlcv|quản lý công việc|giao việc)/i,MA=vb?/qlvb/i:/qlcv/i;
  const diem=e=>{const h=lk(e),t=chu(e);let u=null;try{u=new URL(h,location.href);}catch(x){}
    if(u&&MA.test(u.hostname))return 5;if(u&&MA.test(u.pathname+u.search))return 4;if(TEN.test(t)&&t.length<80)return 3-(t.length>40?1:0);return 0;};
  const tot=L.map(e=>[e,diem(e)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])[0];if(!tot)return null;const e=tot[0],h=lk(e);let url="";
  try{if(h&&!/^(javascript:|#)/i.test(h))url=new URL(h,location.href).href;}catch(x){}
  if(url)return {url,chu:chu(e).slice(0,50)};e.click();return {bam:true,chu:chu(e).slice(0,50)};}
/* chẩn đoán (chỉ ghi ra nhật ký trên máy): các ô, liên kết trên trang (chữ + đường dẫn bỏ phần ?...) */
function F_MENU(){const kq=[];document.querySelectorAll('a,button,[onclick],[role=link]').forEach(e=>{
    const t=String(e.innerText||e.getAttribute("title")||e.getAttribute("aria-label")||"").replace(/\s+/g," ").trim().slice(0,40),h=String(e.getAttribute("href")||"").split("?")[0].slice(0,80);
    if((t||h)&&kq.length<80&&!kq.some(x=>x.t===t&&x.h===h))kq.push({t,h,o:e.getAttribute("onclick")?1:0,tg:e.getAttribute("target")||""});});
  return {url:location.pathname,tieuDe:document.title.slice(0,60),menu:kq};}
const duong=u=>{try{const x=new URL(u);return x.host+x.pathname;}catch(e){return String(u||"").split("?")[0];}};
async function quaCong(tab,loai){const c=await cfg(),dich=loai==="qlvb"?c.qlvbDs:QLCV+"/my-tasks/";const g=await layTab("cong",CONG+"/dashboard/");
  let r=await chay(g,F_TIM,[loai]).catch(()=>null);
  if(!r&&await canDN(g,"CONG")){await hienTab(g);console.log("[c2] Bàn làm việc số cần đăng nhập");throw new Error("Anh đăng nhập Bàn làm việc số ở cửa sổ vừa mở. Vào được rồi phần mềm tự sang QLVB, QLCV.");}
  if(!r){try{const m=await chay(g,F_MENU);console.log("[c2] Bàn làm việc số ("+m.url+", "+m.tieuDe+"):",JSON.stringify(m.menu));}catch(e){}}
  console.log("[c2] Bàn làm việc số -> "+loai+":",r?(r.url?"liên kết "+duong(r.url):"bấm"):"không thấy",r&&r.chu||"");
  if(r&&r.url){await chrome.tabs.update(tab,{url:r.url});await choTai(tab);await cho(1500);}else if(r&&r.bam)await cho(6000);
  if(loai!=="qlvb"&&r&&r.url&&!await canDN(tab,"QLCV"))return r;
  /* QLVB vào từ Bàn làm việc số chạy ở đường dẫn khác (30/12/2026: /qlvbdh_vks/ thay /qlvbdh/): đổi hộp văn bản đến theo đường dẫn vừa tới, vào được thì lưu lại */
  let toi=dich;if(loai==="qlvb"){let den="";try{den=(await chrome.tabs.get(tab)).url;}catch(e){}
    try{const d=new URL(den),u=new URL(dich),moi=d.hostname.includes("qlvb")?d.pathname.split("/")[1]:"",cu=u.pathname.split("/")[1];
      console.log("[c2] QLVB tới:",duong(den),"vào được:",!await canDN(tab,"QLVB"));
      if(moi&&cu&&moi!==cu){u.pathname=u.pathname.replace("/"+cu+"/","/"+moi+"/");toi=u.href;console.log("[c2] QLVB đổi đường dẫn /"+cu+"/ -> /"+moi+"/");}}catch(e){}}
  await chrome.tabs.update(tab,{url:toi});await choTai(tab);await cho(1000);
  if(loai==="qlvb"){SONG.qlvb=Date.now();const ok=!await canDN(tab,"QLVB");console.log("[c2] hộp văn bản đến "+duong(toi)+(ok?": vào được":": chưa vào được"));
    if(ok&&toi!==dich){await chrome.storage.local.set({qlvbDs:toi});console.log("[c2] đã lưu hộp văn bản đến mới");}
    if(!ok){try{const m=await chay(tab,F_MENU);console.log("[c2] trang QLVB ("+m.url+", "+m.tieuDe+"):",JSON.stringify(m.menu.filter(x=>/văn bản|van_ban|VAN_BAN|đến/i.test(x.t+x.h)).slice(0,30)));}catch(e){}}}
  return r;}
/* có cửa sổ cùng phần mềm (QLVB/QLCV) khác đã vào được thì đưa tab này tới địa chỉ đó (cùng phiên) */
async function dungCuaSo(tabId,ten){const goc=ten==="QLVB"?QLVB:QLCV;
  for(const o of (await chrome.tabs.query({url:goc+"/*"})).filter(x=>x.id!==tabId)){if(await canDN(o.id,ten))continue;
    console.log("[c2] thấy cửa sổ "+ten+" đã vào:",duong(o.url));await chrome.tabs.update(tabId,{url:o.url});await choTai(tabId);await cho(1200);
    if(!await canDN(tabId,ten))return true;}return false;}
async function kiemDangNhap(tabId,ten){if(!await canDN(tabId,ten))return;
  try{const tt=await chrome.tabs.get(tabId);console.log("[c2] "+ten+" chưa vào được:",duong(tt.url));}catch(e){}
  if(await dungCuaSo(tabId,ten)){console.log("[c2] đã vào "+ten+" nhờ cửa sổ đang mở");return;}
  const r=await quaCong(tabId,ten==="QLVB"?"qlvb":"qlcv");
  if(!await canDN(tabId,ten)){console.log("[c2] đã vào "+ten+" qua Bàn làm việc số");return;}
  if(await dungCuaSo(tabId,ten)){console.log("[c2] đã vào "+ten+" nhờ cửa sổ mở từ Bàn làm việc số");return;}
  const g=(await chrome.storage.session.get("cong")).cong;if(g)await hienTab(g);console.log("[c2] vẫn chưa vào được "+ten);
  throw new Error((r?"Chưa vào được ":"Không thấy ô sang ")+ten+" trên Bàn làm việc số. Anh bấm vào ô "+ten+" trong cửa sổ Bàn làm việc số vừa hiện, vào được "+ten+" rồi bấm lại.");}

/* ---------- các hàm chạy trong trang QLVB ---------- */
/* danh sách văn bản đến: mọi trang (50 dòng/trang), tatCa = lọc "Tất cả" thay vì "Chờ xử lý"; dừng ở toiDa dòng */
function F_QLVB_DS(tatCa,toiDa,biet,coTrang){return (async()=>{const T0=Date.now(),TG={};const BIET=new Set(biet||[]);const ngu=ms=>new Promise(r=>setTimeout(r,ms));const Q='#dt_basic tr[id^="vb_"]';const ids=()=>[...document.querySelectorAll(Q)].map(r=>r.id).join(",");
  const cho=async truoc=>{for(let i=0;i<150;i++){await ngu(100);const k=ids();if(k&&k!==truoc)return true;}return false;};
  for(let i=0;i<40&&!document.querySelector(Q);i++)await ngu(250);
  if(!document.querySelector(Q))return {rows:[],boMat:0,trang:document.title};
  const MAU=/getDSVanBanDen\("\d+","\d+"/;let mau=window.__c2mau||"";const DR=window.DataRemoting;let goc=window.__c2goc||null;
  if(DR&&typeof DR.getDoc==="function"&&!DR.getDoc.__c2){goc=window.__c2goc=DR.getDoc;const w=function(...a){try{if(typeof a[0]==="string"&&MAU.test(a[0]))window.__c2mau=a[0];}catch(e){}return goc.apply(this,a);};w.__c2=1;DR.getDoc=w;}/* để nguyên lớp bọc: chỉ ghi lại câu lệnh, không đổi gì của QLVB */
  const layMau=()=>mau||(mau=window.__c2mau||"");
  const sl=document.querySelector('select[onchange*="quickSearch_dsvb"]');let loc="";
  if(sl&&typeof quickSearch_dsvb==="function"){const want=tatCa?"Tất cả":"Chờ xử lý";const j=[...sl.options].findIndex(o=>o.text.trim()===want);loc=want;
    if(j>=0&&sl.selectedIndex!==j){const t=ids(),a=Date.now();sl.selectedIndex=j;quickSearch_dsvb();await cho(t);TG.locMs=Date.now()-a;}}
  const h=[...document.querySelectorAll('#dt_basic tr')].find(t=>/Trích yếu/.test(t.innerText)&&t.cells.length>10);const cot={};
  if(h)[...h.cells].forEach((c,i)=>{const k=c.innerText.trim();if(k&&!(k in cot))cot[k]=i;});
  const o=(r,k)=>{const c=r.cells[cot[k]];return c?c.innerText.trim().replace(/\s+/g," "):"";};let boMat=0;const gap={},rows=[];
  const doc=(goc2,vtF)=>{(goc2||document).querySelectorAll(goc2?'tr[id^="vb_"]':Q).forEach((r,i)=>{if(gap[r.id])return;gap[r.id]=1;const m=(r.getAttribute("do_mat")||"Thường").trim();if(m&&m!=="Thường"){boMat++;return;}
    const oc=[...r.cells].map(c=>c.getAttribute("onclick")||"").find(x=>/showDocDetail/.test(x))||"";rows.push({moLenh:oc,vt:vtF?vtF(i):{loc,trang:(window.page&&page.curr_page)||1,coTrang:(window.page&&page.page_rec)||0},id:r.id,soDen:o(r,"Số đến"),soKH:r.getAttribute("so_ky_hieu")||o(r,"Số ký hiệu"),trichYeu:r.getAttribute("trich_yeu")||o(r,"Trích yếu"),
    loai:o(r,"Loại văn bản"),ngayVB:r.getAttribute("ngay_van_ban")||o(r,"Ngày văn bản"),ngayDen:r.getAttribute("ngay_den")||o(r,"Ngày đến"),han:o(r,"Hạn xử lý"),donVi:r.getAttribute("don_vi_ban_hanh")||o(r,"Đơn vị ban hành"),
    doKhan:r.getAttribute("do_khan")||o(r,"Độ khẩn"),doMat:"Thường",vai:o(r,"Vai trò")||r.getAttribute("role_type_code")||"",trangThai:o(r,"Trạng thái xử lý"),xlc:o(r,"XLC"),thamMuu:o(r,"Nội dung tham mưu"),flyid:r.getAttribute("flyid")||String(r.id).replace(/^vb_/,"")});});};
  const P=window.page;let soTrang=1,conNua=false,daBiet=false;
  /* Cách nhanh (1.4.0): gọi thẳng lệnh DWR của QLVB, 500 dòng/lần, nhiều trang song song, không chờ bảng vẽ lại.
     Đo trên máy anh 02/12: 402 văn bản trong ~2 giây, so với ~2,5-4,5 giây cho MỖI trang 200 dòng khi lật trang. */
  try{if(!layMau()&&P&&typeof P.gotoPage==="function"){const t=ids();P.gotoPage(P.curr_page||1);for(let i=0;i<150&&!layMau();i++)await ngu(100);await cho(t);}
    if(mau&&goc){const a=Date.now(),N=100,VT=100;/* 1.7.0: đo 04/12: 6 trang x 100 dòng song song ~1 giây, 1 lần 500 dòng ~2,2-2,9 giây */const mk=p=>mau.replace(/^([^(]*\(")\d+(",")\d+/,"$1"+p+"$2"+N);
      const goi=p=>new Promise((ok,hong)=>{const tm=setTimeout(()=>hong(new Error("hết giờ")),60000);goc.call(DR,mk(p),x=>{clearTimeout(tm);ok(x);});});
      const tach=x=>{const tp=document.createElement("template");tp.innerHTML=String(x||"").replace(/<script[\s\S]*?<\/script>/gi,"");return tp.content;};
      let p=1,het=false,tong=0;TG.cach="goi-thang";TG.trangMs=[];
      while(!het&&p<=60){const lo=[p,p+1,p+2,p+3,p+4,p+5];const kq=await Promise.all(lo.map(goi));
        for(let k=0;k<kq.length;k++){const c=tach(kq[k]);const n=c.querySelectorAll('tr[id^="vb_"]').length;const g0=tong;doc(c,i=>({loc,trang:Math.floor((g0+i)/VT)+1,coTrang:VT}));tong+=n;if(n<N){het=true;break;}}
        TG.trangMs.push(Date.now()-a);p+=6;}
      if(rows.length+boMat>0){soTrang=Math.ceil(tong/N)||1;TG.tongMs=Date.now()-T0;TG.goiMs=Date.now()-a;let dwr=[];try{dwr=(window.__c2dwr||[]).slice(-5);}catch(e){}
        return {rows,boMat,soTrang,conNua:false,daBiet:false,loc,trang:document.title,tg:TG,dwr,cach:"goi-thang"};}}
  }catch(e){TG.loiNhanh=String(e&&e.message||e).slice(0,120);}
  const CO=coTrang||100;TG.trangMs=[];if(P&&typeof P.gotoPage==="function"){if(P.page_rec<CO){const t=ids(),a=Date.now();P.page_rec=CO;P.gotoPage(1);await cho(t);TG.trangMs.push(Date.now()-a);}else if(P.curr_page!==1){const t=ids();P.gotoPage(1);await cho(t);}
    doc();for(let p=2;p<=40;p++){if(document.querySelectorAll(Q).length<P.page_rec)break;/* trang cuối */if(rows.length+boMat>=toiDa){conNua=true;break;}const t=ids(),a=Date.now();P.gotoPage(p);if(!await cho(t))break;TG.trangMs.push(Date.now()-a);const truoc=Object.keys(gap).length;doc();soTrang=p;if(Object.keys(gap).length===truoc)break;if(BIET.size&&[...document.querySelectorAll(Q)].every(r=>BIET.has(r.id))){daBiet=true;break;}/* cả trang đã có: phần cũ hơn không cần lấy lại */}}
  else doc();
  TG.tongMs=Date.now()-T0;let dwr=[];try{dwr=(window.__c2dwr||[]).slice(-5);}catch(e){}return {rows,boMat,soTrang,conNua,daBiet,loc,trang:document.title,tg:TG,dwr};})();}
/* mở văn bản (bấm vào dòng), chờ trình xem PDF, đọc chữ; layTep: lấy cả tệp PDF (base64) */
/* Luồng xử lý trên QLVB (nhật ký: người, thao tác, thời gian) — cùng lệnh mà ô "Chi tiết" của QLVB dùng. Chỉ đọc. */
function F_QLVB_LUONG(flyid){return new Promise(ok=>{try{const R=window.NEORemoting;if(!R||typeof R.getRSet!=="function")return ok({loi:"Trang QLVB chưa sẵn sàng"});
  const id=String(flyid||"").replace(/\D/g,"");if(!id)return ok({loi:"Thiếu mã văn bản"});const tm=setTimeout(()=>ok({loi:"QLVB không trả lời"}),20000);
  R.getRSet('qlvb.van_ban_den.getListActLog("'+id+'")',x=>{clearTimeout(tm);let L=[];try{L=JSON.parse(x||"[]");}catch(e){return ok({loi:"Không đọc được luồng"});}
    ok({luong:L.map(r=>({luc:r.updated_date||"",nguoi:r.full_name||r.updated_by||"",thaoTac:r.action||""}))});});}catch(e){ok({loi:String(e&&e.message||e)});}});}
/* 2.2: Trưởng phòng giao xử lý văn bản đến cho cán bộ. Dùng đúng hộp "Chuyển xử lý" của QLVB (chuyenTiepVanBanV2(1)): tick chủ trì / phối hợp / xem để biết,
   điền ý kiến chỉ đạo, hạn. Chỉ bấm "Chuyển" khi người dùng chọn tự bấm; không thì để hộp mở cho người dùng xem lại và tự bấm. Văn bản mật: không làm. */
function F_QLVB_CHUYEN(id,chon,yKien,han,tuBam){/* cửa sổ QLVB chạy ẩn: hộp alert/confirm của QLVB sẽ làm treo trang, nên tạm thay bằng hàm ghi lại lời nhắn (confirm trả "không") */
  const goc={a:window.alert,c:window.confirm},nhan=[];window.alert=m=>{nhan.push(String(m));};window.confirm=m=>{nhan.push(String(m));return false;};
  const tra=r=>{window.alert=goc.a;window.confirm=goc.c;if(nhan.length){r.thongBao=nhan.slice(-3);if(r.ok&&!r.daBam)r.thieu=(r.thieu||[]).concat(["QLVB nhắn: "+nhan.slice(-1)[0]]);}return r;};
  return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));const fly=String(id).replace(/^vb_/,"");const hien=e=>!!e&&(window.$?$(e).is(":visible"):e.getClientRects().length>0);
  const row=document.getElementById(id);if(row&&(row.getAttribute("do_mat")||"Thường").trim()!=="Thường")return {ok:false,loi:"Văn bản có độ mật: phần mềm không chuyển. Anh xử lý trực tiếp trên QLVB."};
  if(typeof window.chuyenTiepVanBanV2!=="function")return {ok:false,loi:"Trang QLVB chưa sẵn sàng (không thấy chức năng Chuyển xử lý)."};
  for(let i=0;i<40&&String(window.current_id)!==fly;i++)await ngu(250);
  if(String(window.current_id)!==fly)return {ok:false,loi:"Chưa mở được đúng văn bản trên QLVB."};
  const hang=()=>[...document.querySelectorAll("#dt_ds_chuyentiep tbody tr[idd]")];
  window.chuyenTiepVanBanV2(1);for(let i=0;i<60&&!hang().length;i++)await ngu(250);
  if(!hang().length)return {ok:false,loi:"Không mở được hộp Chuyển xử lý trên QLVB (tài khoản có thể không có quyền chuyển văn bản này)."};
  await ngu(400);const dien=[],thieu=[];
  const tick=(x,o,nhan)=>{const tr=hang().find(r=>r.getAttribute("idd")===x.id);const inp=tr&&tr.querySelector("."+o+" input");const ten=nhan+" "+(x.ten||x.id);
    if(!inp||inp.disabled){thieu.push(ten);return;}if(!inp.checked)inp.click();(inp.checked?dien:thieu).push(ten);};
  (chon.chuTri||[]).forEach(x=>tick(x,"chutri","Chủ trì"));(chon.phoiHop||[]).forEach(x=>tick(x,"userxl","Phối hợp"));(chon.xem||[]).forEach(x=>tick(x,"userxem","Để biết"));
  const ev=e=>["input","change"].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));
  /* QLVB có thể xoá ô ý kiến khi hộp vừa dựng xong: điền, chờ, kiểm lại, điền lại */
  if(yKien){let ok=false;for(let i=0;i<6&&!ok;i++){const o=["txtCommentChuyenTiepDSNhan","txtCommentChuyenTiep"].map(k=>document.getElementById(k)).find(hien);
      if(o){if(window.$)$(o).val(yKien);o.value=yKien;ev(o);}await ngu(700);ok=!!o&&o.value===yKien;}(ok?dien:thieu).push("Ý kiến chỉ đạo");}
  const hO=document.getElementById("txtHanXuLyChuyenTiep");if(han){if(hien(hO)){hO.value=han;ev(hO);try{if(window.$&&$(hO).datepicker)$(hO).datepicker("setDate",han);}catch(_){}hO.value=han;dien.push("Hạn "+han);}else thieu.push("Hạn xử lý (QLVB không có ô hạn ở bước này)");}
  if(!tuBam||thieu.filter(t=>!/^Hạn/.test(t)).length)return {ok:true,daBam:false,dien,thieu};
  const nut=document.getElementById("btnActionChuyenXuLy");if(!hien(nut))return {ok:true,daBam:false,dien,thieu:thieu.concat(["không thấy nút Chuyển"])};
  const md=document.getElementById("dsChuyenTiepModal")||nut.closest(".modal")||nut;nut.click();
  for(let i=0;i<60;i++){await ngu(250);if(!hien(md))return {ok:true,daBam:true,dien,thieu};}
  const loi=[...document.querySelectorAll(".toast-message,.toast-error,.SmallBox .textoFull,.bootbox-body")].map(x=>x.innerText.trim()).filter(Boolean).slice(-2).join("; ");
  return {ok:false,loi:loi||"QLVB chưa nhận (hộp Chuyển xử lý vẫn mở). Anh xem lại trên QLVB.",dien,thieu};})().then(tra,e=>tra({ok:false,loi:String(e&&e.message||e)}));}
function F_QLVB_DOC(id,layTep,chiMo,vt,doMat){return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));
  /* 1.7.0 cách nhanh: lấy danh sách tệp bằng lệnh DWR của QLVB rồi tải thẳng tệp PDF, không mở chi tiết, không lật trang (~0,8 giây thay vì ~3 giây trở lên).
     Chỉ dùng khi phần mềm đã biết văn bản là "Thường"; vẫn kiểm dấu mật trong nội dung. */
  if(!chiMo&&doMat==="Thường"&&window.NEORemoting&&window.pdfjsLib&&window.Base64_Coder){try{const T0=Date.now();const fly=String(id).replace(/^vb_/,"");
    const r0=document.getElementById(id);if(r0&&(r0.getAttribute("do_mat")||"Thường").trim()!=="Thường")return {loi:"Văn bản có độ mật: không đọc."};
    const ds=await new Promise((ok,hong)=>{const tm=setTimeout(()=>hong(new Error("hết giờ")),20000);NEORemoting.getRSet('qlvb.van_ban_den.getFileAttachLst("'+fly+'","0")',x=>{clearTimeout(tm);ok(x);});});
    const tep=(typeof ds==="string"?JSON.parse(ds||"[]"):ds)||[];const f=tep.find(x=>/\.pdf$/i.test(x.name||"")&&String(x.is_phieu_trinh)!=="1")||tep.find(x=>/\.pdf$/i.test(x.name||""));
    if(f&&f.hdd_file){const res=await fetch("/"+(location.pathname.split("/")[1]||"qlvbdh")+"/viewfile?file="+encodeURIComponent(Base64_Coder.encode(f.hdd_file))+"&TFbm5O..="+encodeURIComponent(Base64_Coder.encode("vb"))+"&version="+Date.now(),{credentials:"include"});
      const u=new Uint8Array(await res.arrayBuffer());if(res.ok&&u.length>5&&String.fromCharCode(u[0],u[1],u[2],u[3])==="%PDF"){
        const d=await pdfjsLib.getDocument({data:u.slice()}).promise,t=[];for(let i=1;i<=d.numPages;i++){const c=await (await d.getPage(i)).getTextContent();let y=null,l="";
          c.items.forEach(it=>{const yy=Math.round(it.transform[5]);if(y!==null&&Math.abs(yy-y)>3){t.push(l);l="";}l+=it.str;y=yy;});t.push(l);}
        if(/^(TUYỆT MẬT|TỐI MẬT|MẬT)$/m.test(t.slice(0,10).join("\n")))return {loi:"Văn bản có dấu độ mật: không đọc."};
        let b64="";if(layTep){let s2="";for(let i=0;i<u.length;i+=32768)s2+=String.fromCharCode.apply(null,u.subarray(i,i+32768));b64=btoa(s2);}
        return {text:t.join("\n"),trang:d.numPages,ten:f.name||"van-ban.pdf",b64,cach:"goi-thang",ms:Date.now()-T0};}}
    if(tep.length&&!f)return {loi:"Văn bản này không có tệp PDF để đọc trên QLVB (có thể chỉ có tệp Word). Anh tải tệp về rồi bấm “Hoặc chọn tệp” trong phần mềm."};
  }catch(e){/* lỗi thì làm theo cách cũ bên dưới */}}
  for(let i=0;i<40&&!document.querySelector('#dt_basic tr[id^="vb_"]');i++)await ngu(250);
  let row=document.getElementById(id);
  if(!row&&vt&&window.page&&typeof page.gotoPage==="function"){/* đi thẳng tới đúng bộ lọc, đúng trang đã ghi khi lấy danh sách */
    const Q='#dt_basic tr[id^="vb_"]',ids=()=>[...document.querySelectorAll(Q)].map(r=>r.id).join(","),cho=async t=>{for(let i=0;i<150;i++){await ngu(100);const k=ids();if(k&&k!==t)return true;}return false;};
    const sl=document.querySelector('select[onchange*="quickSearch_dsvb"]');
    if(vt.loc&&sl&&typeof quickSearch_dsvb==="function"){const j=[...sl.options].findIndex(o=>o.text.trim()===vt.loc);if(j>=0&&sl.selectedIndex!==j){const t=ids();sl.selectedIndex=j;quickSearch_dsvb();await cho(t);}}
    if(vt.coTrang&&page.page_rec!==vt.coTrang)page.page_rec=vt.coTrang;
    for(const p of [vt.trang,vt.trang+1,vt.trang-1].filter(x=>x>=1)){if(page.curr_page!==p||!document.getElementById(id)){const t=ids();page.gotoPage(p);await cho(t);}row=document.getElementById(id);if(row)break;}}
  if(!row&&window.page&&typeof page.gotoPage==="function"){/* văn bản ở trang sau hoặc ở bộ lọc "Tất cả": lật trang tìm */
    const Q='#dt_basic tr[id^="vb_"]',ids=()=>[...document.querySelectorAll(Q)].map(r=>r.id).join(","),cho=async t=>{for(let i=0;i<60;i++){await ngu(250);const k=ids();if(k&&k!==t)return true;}return false;};
    const sl=document.querySelector('select[onchange*="quickSearch_dsvb"]');
    for(const loc of ["","Tất cả"]){if(loc&&sl&&typeof quickSearch_dsvb==="function"){const j=[...sl.options].findIndex(o=>o.text.trim()===loc);if(j<0||sl.selectedIndex===j)continue;const t=ids();sl.selectedIndex=j;quickSearch_dsvb();await cho(t);}
      if(page.page_rec<50)page.page_rec=50;for(let p=1;p<=20&&!row;p++){const t=ids();page.gotoPage(p);if(!await cho(t)&&p>1)break;row=document.getElementById(id);}if(row)break;}}
  if(!row)return {loi:"Không tìm thấy văn bản này trong danh sách QLVB. Anh mở văn bản đó trên QLVB rồi bấm lại."};
  const mat=(row.getAttribute("do_mat")||"Thường").trim();if(mat&&mat!=="Thường")return {loi:"Văn bản có độ mật: không đọc."};
  const xem=()=>{for(const f of document.querySelectorAll("iframe")){try{const A=f.contentWindow.PDFViewerApplication;if(A)return A;}catch(e){}}return null;};
  const cu=xem(),docCu=cu&&cu.pdfDocument;const dangChon=row.classList.contains("highlight");
  if(!dangChon||!docCu){const td=[...row.cells].find(c=>/showDocDetail/.test(c.getAttribute("onclick")||""))||row.cells[7];td.click();}
  if(chiMo)return {ok:true};
  let A=null;for(let i=0;i<60;i++){await ngu(250);A=xem();if(A&&A.pdfDocument&&(dangChon&&docCu?true:A.pdfDocument!==docCu))break;A=null;}
  if(!A)return {loi:"Văn bản này không có tệp PDF để đọc trên QLVB (có thể chỉ có tệp Word). Anh tải tệp về rồi bấm “Hoặc chọn tệp” trong phần mềm."};
  const d=A.pdfDocument,t=[];for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),c=await p.getTextContent();let y=null,l="";
    c.items.forEach(it=>{const yy=Math.round(it.transform[5]);if(y!==null&&Math.abs(yy-y)>3){t.push(l);l="";}l+=it.str;y=yy;});t.push(l);}
  const text=t.join("\n");if(/^(TUYỆT MẬT|TỐI MẬT|MẬT)$/m.test(t.slice(0,10).join("\n")))return {loi:"Văn bản có dấu độ mật: không đọc."};
  let b64="";if(layTep){const u=await d.getData();let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));b64=btoa(s);}
  const ten=(A._docFilename||A._contentDispositionFilename||(row.getAttribute("so_ky_hieu")||"van-ban").replace(/[\/\\]/g,"-")+".pdf");
  return {text,trang:d.numPages,ten,b64};})();}
/* văn bản đang mở trên một tab QLVB bất kỳ (dùng cho văn bản phúc đáp anh vừa trình) */
function F_QLVB_DANGMO(){return (async()=>{let A=null;for(const f of document.querySelectorAll("iframe")){try{if(f.contentWindow.PDFViewerApplication&&f.contentWindow.PDFViewerApplication.pdfDocument){A=f.contentWindow.PDFViewerApplication;break;}}catch(e){}}
  if(!A)return null;const r=document.querySelector("tr.highlight");if(r&&(r.getAttribute("do_mat")||"Thường").trim()!=="Thường")return {loi:"Văn bản đang mở có độ mật: không lấy."};
  const d=A.pdfDocument,t=[];for(let i=1;i<=Math.min(d.numPages,3);i++){const c=await (await d.getPage(i)).getTextContent();t.push(c.items.map(x=>x.str).join(" "));}
  const u=await d.getData();let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
  const so=r?r.getAttribute("so_ky_hieu"):"";return {text:t.join("\n"),b64:btoa(s),ten:(A._docFilename||(so||"phuc-dap").replace(/[\/\\]/g,"-")+".pdf"),dong:r?{soKH:so,trichYeu:r.getAttribute("trich_yeu")}:{}};})();}

/* ghi lại tên các lệnh DWR trang QLVB gọi khi lấy danh sách (chỉ tên lệnh và số tham số, không ghi nội dung), để bản sau gọi thẳng cho nhanh */
function F_DWR_GHI(){try{const e=window.dwr&&dwr.engine;if(!e||e.__c2)return;window.__c2dwr=window.__c2dwr||[];
  const goc=e._execute;if(typeof goc==="function"){e._execute=function(path,scriptName,methodName){try{__c2dwr.push({s:scriptName,m:methodName,n:arguments.length-3,luc:Date.now()});if(__c2dwr.length>30)__c2dwr.shift();}catch(_){}return goc.apply(this,arguments);};e.__c2=1;}}catch(_){}}

/* ---------- các hàm chạy trong trang QLCV ---------- */
function F_QLCV_DS(){return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!document.querySelector("tr.task-row[data-task-id]");i++)await ngu(250);
  for(let i=0;i<20;i++){const b=[...document.querySelectorAll("button,a")].find(x=>/^Tải thêm/.test(x.innerText.trim())&&x.offsetParent);if(!b)break;b.click();await ngu(1200);}
  const t=(r,c)=>{const e=r.querySelector(c);return e?e.innerText.trim().replace(/\s+/g," "):"";};
  const rows=[...document.querySelectorAll("tr.task-row[data-task-id]")].map(r=>{const kg=r.querySelector(".myt-context-cell"),ln=kg?kg.innerText.split("\n").map(x=>x.trim()).filter(Boolean):[];const st=t(r,".myt-status-cell"),dl=t(r,".myt-deadline-cell");
    return {id:r.getAttribute("data-task-id"),title:t(r,".task-title-cell"),khongGian:ln[0]||"",bang:ln[1]||"",nguoiGiao:t(r,".myt-person-cell").replace(/^[A-ZĐ]{1,4}\s+/,""),trangThai:st.replace(/\s*\d+%$/,""),tienDo:(st.match(/(\d+)%/)||[])[1]||"",han:(dl.match(/\d{2}\/\d{2}\/\d{4}/)||[""])[0]};});
  const bang=[];const da=new Set();document.querySelectorAll('a[href^="/boards/"]').forEach(a=>{const m=a.getAttribute("href").match(/^\/boards\/([0-9a-f-]{36})\/?$/);const ten=a.innerText.trim().replace(/\s+/g," ");if(m&&ten&&!da.has(m[1])){da.add(m[1]);bang.push({id:m[1],ten});}});
  return {rows,bang};})();}
/* mở hộp Tạo công việc trên bảng hiện tại */
async function F_MO_HOP(){const ngu=ms=>new Promise(r=>setTimeout(r,ms));const f=()=>document.getElementById("create-task-form");
  if(!(f()&&f().offsetParent)){for(let i=0;i<40;i++){const b=[...document.querySelectorAll("button")].find(x=>x.innerText.trim()==="Tạo công việc"&&x.offsetParent);if(b){b.click();break;}await ngu(250);}}
  for(let i=0;i<40&&!(f()&&f().offsetParent&&document.getElementById("task_kpi")&&document.getElementById("task_kpi").tomselect);i++)await ngu(250);
  return !!(f()&&f().offsetParent);}
function F_QLCV_KPI(tuKhoa){return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));const fm=document.getElementById("create-task-form");if(!(fm&&fm.offsetParent))return {loi:"Không mở được hộp Tạo công việc trên bảng QLCV."};
  const ts=document.getElementById("task_kpi").tomselect;const U=new Map();const gom=()=>Object.values(ts.options).forEach(o=>{if(o.value)U.set(o.value,(o.text||"").replace(/\s+/g," "));});
  gom();for(const q of tuKhoa){try{ts.load(q);}catch(e){}await ngu(1100);gom();}ts.blur();
  const ds=[...U].map(([id,t])=>{const m=t.match(/^([IVXL]+(?:\.\d+)*(?:\.[a-z])?\.)\s*(.*?)(?:\s+—\s+(.*?)\s*Điểm)?$/);return m?{id,ma:m[1],ten:m[2],diem:m[3]||""}:{id,ma:"",ten:t,diem:""};}).sort((a,b)=>a.ma.localeCompare(b.ma,undefined,{numeric:true}));
  const ops=id=>{const e=document.getElementById(id);if(!e)return [];return e.tomselect?Object.values(e.tomselect.options).map(o=>(o.text||"").trim()).filter(x=>x&&!/^—/.test(x)):[...e.options].map(o=>o.text.trim()).filter(x=>x&&!/^—/.test(x));};
  const asg=document.getElementById("task_assignee");const chon=asg&&asg.tomselect?(asg.tomselect.options[asg.tomselect.getValue()]||{}).text||"":"";
  try{bootstrap.Modal.getInstance(document.getElementById("createTaskModal")).hide();}catch(e){}
  return {ds,nguoiGiao:ops("task_assigner"),chuTri:ops("task_assignee"),chuTriChon:chon,bang:document.title.replace(/\s*-\s*Bảng công việc.*$/,"")};})();}
/* điền hộp Tạo công việc; tuBam: bấm nút Tạo sau khi điền */
function F_QLCV_TAO(v,tuBam){return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));const fm=document.getElementById("create-task-form");if(!(fm&&fm.offsetParent))return {ok:false,loi:"Không mở được hộp Tạo công việc trên bảng QLCV."};
  const bd=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g," ").trim();
  const ev=e=>["input","change","blur"].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));const dat=(id,val)=>{const e=document.getElementById(id);if(!e||val==null)return false;e.value=val;ev(e);return true;};
  const dien=[],thieu=[];const ghi=(c,t)=>(c?dien:thieu).push(t);
  async function tsChon(id,chu,theoMa){const e=document.getElementById(id);if(!e||!chu)return false;const ts=e.tomselect,k=bd(chu);
    const tim=()=>{const o=ts?Object.values(ts.options):[...e.options].map(x=>({value:x.value,text:x.textContent}));const tx=x=>bd(x.text||"");
      return theoMa?(o.find(x=>tx(x).startsWith(k+" "))||o.find(x=>tx(x).startsWith(k))):(o.find(x=>tx(x)===k)||o.find(x=>tx(x).includes(k))||o.find(x=>k.includes(tx(x))&&tx(x).length>5));};
    let x=tim();if(!x&&ts&&ts.load){try{ts.load(chu.slice(0,40));}catch(_){}for(let i=0;i<16&&!x;i++){await ngu(250);x=tim();}}
    if(!x||!x.value)return false;if(ts){ts.setValue(x.value);ts.blur();}else{e.value=x.value;ev(e);}return true;}
  const org=document.getElementById("task_organization");if(org&&!org.value){const o=[...org.options].find(x=>x.value);if(o){if(org.tomselect)org.tomselect.setValue(o.value);else{org.value=o.value;ev(org);}await ngu(600);}}
  ghi(dat("task_title",v.title),"Tên công việc");ghi(dat("task_description",v.description),"Mô tả");ghi(dat("task_expected_output",v.expected_output),"Kết quả đầu ra");
  const p=document.getElementById("task_priority");if(p){if(p.tomselect)p.tomselect.setValue(v.priority);else{p.value=v.priority;ev(p);}ghi(true,"Ưu tiên");}
  if(v.category&&!/^—/.test(v.category))ghi(await tsChon("task_category",v.category),"Phân loại");
  for(const [id,val] of [["task_start_date",v.start],["task_end_date",v.end]]){const h=document.getElementById(id);if(!h||!val)continue;const [y,m,n]=val.split("-");
    const vis=h.parentElement.querySelector('input[placeholder="dd/mm/yyyy"]')||h.nextElementSibling;
    if(vis&&vis._flatpickr)vis._flatpickr.setDate(n+"/"+m+"/"+y,true,"d/m/Y");else{h.value=val;ev(h);if(vis&&vis.tagName==="INPUT"){vis.value=n+"/"+m+"/"+y;ev(vis);}}ghi(true,id==="task_start_date"?"Ngày bắt đầu":"Ngày kết thúc");}
  const a=document.getElementById("task_assignee");if(v.chuTri)ghi(await tsChon("task_assignee",v.chuTri),"Người chủ trì "+v.chuTri);
  else if(a&&a.tomselect&&!a.tomselect.getValue())thieu.push("Người chủ trì");else dien.push("Người chủ trì");
  if(v.nguoiGiao)ghi(await tsChon("task_assigner",v.nguoiGiao),"Người giao");
  ghi(await tsChon("task_kpi",v.kpiMa,true),"KPI "+v.kpiMa);await ngu(500);
  const lv=document.getElementById("kpi_level_dropdown");if(lv&&v.kpi_level){lv.value=v.kpi_level;ev(lv);dat("kpi_level_input",v.kpi_level);ghi(true,"Mức "+v.kpi_level);}
  if(v.kpi_quantity)ghi(dat("kpi_quantity",v.kpi_quantity),"Số lượng");
  if(!tuBam||thieu.length)return {ok:true,id:"",dien,thieu,daBam:false};
  const f=document.getElementById("create-task-form"),m=f.closest(".modal");
  const nut=f.querySelector('button[type=submit]')||(m&&[...m.querySelectorAll("button")].find(b=>/^(Tạo|Tạo công việc|Lưu)$/.test(b.innerText.trim())&&b.offsetParent));
  if(!nut)return {ok:true,id:"",dien,thieu:["không thấy nút Tạo"],daBam:false};
  nut.click();for(let i=0;i<40;i++){await ngu(250);if(!f.offsetParent)return {ok:true,id:"",dien,thieu,daBam:true};}
  const loi=[...(m||f).querySelectorAll(".invalid-feedback,.alert-danger,.text-danger")].map(x=>x.innerText.trim()).filter(Boolean).join("; ");
  return {ok:false,loi:loi||"QLCV chưa nhận (hộp tạo việc vẫn mở)",dien,thieu};})();}
function F_QLCV_TIM(title){return (async()=>{const h=await (await fetch("/my-tasks/",{credentials:"same-origin"})).text();const d=new DOMParser().parseFromString(h,"text/html");
  const k=title.replace(/\s+/g," ").trim();const a=[...d.querySelectorAll("a[data-task-id]")].find(x=>x.textContent.replace(/\s+/g," ").trim()===k)||[...d.querySelectorAll("a[data-task-id]")].find(x=>x.textContent.replace(/\s+/g," ").trim().startsWith(k.slice(0,60)));
  return {id:a?a.getAttribute("data-task-id"):""};})();}
/* nạp tệp vào mục tài liệu của công việc (form #task-document-form trên trang chi tiết) */
function F_QLCV_NAP(taskId,tep){return (async()=>{const url="/tasks/"+taskId+"/";const h=await (await fetch(url,{credentials:"same-origin"})).text();const d=new DOMParser().parseFromString(h,"text/html");
  const f=d.getElementById("task-document-form");if(!f)return {tep:tep.map(t=>({ten:t.ten,ok:false,loi:"Không thấy khung tài liệu của công việc (có thể anh không có quyền nạp)."}))};
  const act=f.getAttribute("action")||url+"document/",ma=(f.querySelector('[name=csrfmiddlewaretoken]')||{}).value||"",goc=(f.querySelector('[name=thu_muc_goc]')||{}).value||"";const kq=[];
  for(const t of tep){try{const s=atob(t.b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    const fd=new FormData();fd.append("csrfmiddlewaretoken",ma);fd.append("thu_muc_goc",goc);fd.append("file",new File([u],t.ten,{type:t.loai||"application/octet-stream"}));
    const r=await fetch(act,{method:"POST",body:fd,credentials:"same-origin",headers:{"X-CSRFToken":ma,"X-Requested-With":"XMLHttpRequest"}});kq.push({ten:t.ten,ok:r.ok,loi:r.ok?"":"QLCV trả mã "+r.status});}
    catch(e){kq.push({ten:t.ten,ok:false,loi:e.message});}}
  return {tep:kq};})();}

/* thống kê theo đơn vị từ trang Báo cáo thống kê của QLCV (form GET) */
function F_QLCV_THONGKE(tu,den,mau){return (async()=>{const h0=await (await fetch("/reports/statistics/",{credentials:"same-origin"})).text();const d0=new DOMParser().parseFromString(h0,"text/html");
  const org=d0.querySelector("#reportFilterForm [name=organization]");if(!org)return {loi:"Không thấy trang Báo cáo thống kê trên QLCV."};const re=new RegExp(mau,"i");
  const ids=[...org.options].filter(o=>re.test(o.text)).map(o=>o.value);const q=new URLSearchParams();ids.forEach(x=>q.append("organization",x));q.set("start_date",tu);q.set("end_date",den);
  const d=new DOMParser().parseFromString(await (await fetch("/reports/statistics/?"+q,{credentials:"same-origin"})).text(),"text/html");
  const t=[...d.querySelectorAll("table")].find(x=>/Tổng công việc/.test(x.innerText));const so=s=>+String(s||"0").replace(/\./g,"").replace(",",".")||0;
  const rows=t?[...t.querySelectorAll("tbody tr")].map(r=>[...r.cells].map(c=>c.innerText.trim())).filter(c=>c.length>=5).map(c=>({donVi:c[0],tong:so(c[1]),xong:so(c[2]),dang:so(c[3]),qua:so(c[4])})):[];
  return {rows,tu,den};})();}

/* tổng hợp chi tiết công việc từng phòng Cục 2 trong kỳ (cho báo cáo Văn phòng, Cục): trọng tâm, tiến độ, điểm KPI, xin gia hạn. Chỉ đọc. */
function F_QLCV_TONGHOP(tu,den,mau){return (async()=>{const T0=Date.now();const h0=await (await fetch("/reports/statistics/",{credentials:"same-origin"})).text();const d0=new DOMParser().parseFromString(h0,"text/html");
  const org=d0.querySelector("#reportFilterForm [name=organization]");if(!org)return {loi:"Không thấy trang Báo cáo thống kê trên QLCV."};const re=new RegExp(mau,"i");
  const dsDV=[...org.options].filter(o=>re.test(o.text)&&!/\(Cục 2\)$/.test(o.text.trim())).map(o=>({id:o.value,ten:o.text.trim()}));
  const layDV=async dv=>{const q=new URLSearchParams({draw:"1",start:"0",length:"2000",task_level:"",period_mode:""});q.append("organization",dv.id);q.set("start_date",tu);q.set("end_date",den);
    const r=await (await fetch("/api/reports-tasks/?"+q,{credentials:"same-origin"})).json();
    return (r.data||[]).map(x=>({id:x.id,title:x.title,ma:(x.status||{}).code||"",tt:(x.status||{}).label||"",td:+((x.progress||{}).value||0),tam:!!(x.category&&x.category.is_focus),loai:(x.category||{}).name||"",nguoi:(x.person||{}).name||"",han:((x.end_date||{}).day)||"",qua:!!((x.status||{}).is_overdue||(x.progress||{}).is_overdue),xong:!!(x.status||{}).is_completed}));};
  const dv=[];for(const x of dsDV){try{dv.push({donVi:x.ten,ds:await layDV(x)});}catch(e){dv.push({donVi:x.ten,ds:[],loi:String(e.message||e)});}}
  /* điểm KPI từng công việc: 8 lệnh song song */
  const hang=dv.flatMap(x=>x.ds).slice(0,1500);let i=0;const chay1=async()=>{while(i<hang.length){const c=hang[i++];try{const j=await (await fetch("/api/v1/tasks/"+c.id+"/",{credentials:"same-origin"})).json();c.kpi=+j.kpi_actual_points||0;c.kpiMuc=j.kpi_level||"";c.kpiTen=(j.task_kpi_detail||{}).name||"";}catch(e){c.kpi=0;}}};
  await Promise.all(Array.from({length:8},chay1));
  /* yêu cầu gia hạn đang chờ duyệt mà tài khoản này thấy được (trang Duyệt công việc) */
  const giaHan=[];try{const h=await (await fetch("/approvals/",{credentials:"same-origin"})).text();const d=new DOMParser().parseFromString(h,"text/html");
    const vung=[...d.querySelectorAll("[id]")].filter(e=>/gia[-_]?han|extension/i.test(e.id));vung.forEach(v=>v.querySelectorAll('a[href*="/tasks/"]').forEach(a=>{const m=a.getAttribute("href").match(/\/tasks\/([0-9a-f-]{36})/);if(m&&!giaHan.includes(m[1]))giaHan.push(m[1]);}));}catch(e){}
  dv.forEach(x=>{x.kpi=Math.round(x.ds.reduce((a,c)=>a+(c.kpi||0),0)*10)/10;x.ds.forEach(c=>{c.giaHan=giaHan.includes(c.id);});});
  return {dv,giaHan,tu,den,ms:Date.now()-T0};})();}

/* ===== 2.0: CẦU NỐI CHUNG (chỉ đọc). Cách đọc, phân tích dữ liệu nằm ở trang web; tiện ích chỉ chuyển lệnh đọc và luôn chặn văn bản mật. ===== */
/* lệnh DWR đọc của QLVB: chỉ cho tên hàm bắt đầu bằng get / sf_get; bỏ mọi dòng, mục có độ mật trước khi trả về */
function F_DWR_DOC(lenh){return (async()=>{const OK=/^qlvb\.[a-z_]+(\.[a-z_]+)*\.(get|sf_get)[A-Za-z0-9_]*\(/;
  const locMat=x=>{let bo=0;if(typeof x==="string"&&/<tr/i.test(x)){const tp=document.createElement("template");tp.innerHTML=x.replace(/<script[\s\S]*?<\/script>/gi,"");
      tp.content.querySelectorAll("tr[do_mat]").forEach(r=>{const m=(r.getAttribute("do_mat")||"Thường").trim();if(m&&m!=="Thường"){r.remove();bo++;}});return {kq:tp.innerHTML,bo};}
    if(typeof x==="string"&&/^\s*[\[{]/.test(x)){try{const j=JSON.parse(x);if(Array.isArray(j)){const k=j.filter(o=>{const m=o&&(o.do_mat||o.DO_MAT);const mat=m&&String(m).trim()!=="Thường";if(mat)bo++;return !mat;});return {kq:JSON.stringify(k),bo};}}catch(e){}}
    return {kq:x,bo};};
  const goc=window.__c2goc||null;
  const mot=l=>new Promise(ok=>{try{const cmd=String(l.cmd||"");if(!OK.test(cmd))return ok({loi:"Lệnh không được phép (chỉ lệnh đọc): "+cmd.slice(0,60)});
    const O=window[l.o==="NEORemoting"?"NEORemoting":"DataRemoting"];const m=["getDoc","getRSet","getValue"].includes(l.m)?l.m:"getDoc";if(!O||typeof O[m]!=="function")return ok({loi:"Trang QLVB chưa sẵn sàng"});
    const f=(m==="getDoc"&&l.o!=="NEORemoting"&&goc)?goc:O[m];const tm=setTimeout(()=>ok({loi:"QLVB không trả lời"}),60000);
    f.call(O,cmd,x=>{clearTimeout(tm);const r=locMat(x);ok({kq:r.kq,boMat:r.bo});});}catch(e){ok({loi:String(e&&e.message||e)});}});
  return {kq:await Promise.all((lenh||[]).slice(0,40).map(mot))};})();}
/* mẫu lệnh danh sách văn bản đến (ghi lại khi trang tự gọi) và tên các cột của bảng */
function F_QLVB_MAU(){return (async()=>{const ngu=ms=>new Promise(r=>setTimeout(r,ms));const Q='#dt_basic tr[id^="vb_"]';for(let i=0;i<40&&!document.querySelector(Q);i++)await ngu(250);
  const MAU=/getDSVanBanDen\("\d+","\d+"/,DR=window.DataRemoting;if(DR&&typeof DR.getDoc==="function"&&!DR.getDoc.__c2){const goc=window.__c2goc=DR.getDoc;const w=function(...a){try{if(typeof a[0]==="string"&&MAU.test(a[0]))window.__c2mau=a[0];}catch(e){}return goc.apply(this,a);};w.__c2=1;DR.getDoc=w;}
  if(!window.__c2mau&&window.page&&typeof page.gotoPage==="function"){page.gotoPage(page.curr_page||1);for(let i=0;i<150&&!window.__c2mau;i++)await ngu(100);}
  const h=[...document.querySelectorAll('#dt_basic tr')].find(t=>/Trích yếu/.test(t.innerText)&&t.cells.length>10);const cot=h?[...h.cells].map(c=>c.innerText.trim()):[];
  const sl=document.querySelector('select[onchange*="quickSearch_dsvb"]');return {mau:window.__c2mau||"",cot,loc:sl?sl.options[sl.selectedIndex].text.trim():""};})();}
/* đọc (GET) trang hoặc API của QLCV, cùng nguồn; chỉ các đường dẫn đọc */
function F_QLCV_LAY(ds,song){return (async()=>{const OK=/^\/(api\/(reports-tasks|v1\/tasks\/[0-9a-f-]{36}|tasks\/[0-9a-f-]{36}\/kpi-info|v1\/api\/navbar-kpi-stats|v1\/workspaces\/[0-9a-f-]{36}\/members)\/|reports\/statistics\/|tasks\/[0-9a-f-]{36}\/$|approvals\/|my-tasks\/|danh-gia\/)/;
  const kq=new Array(ds.length);let i=0;const chay1=async()=>{while(i<ds.length){const k=i++,u=String(ds[k]||"");if(!OK.test(u)){kq[k]={loi:"Đường dẫn không được phép: "+u.slice(0,60)};continue;}
    try{const r=await fetch(u,{credentials:"same-origin"});const ct=r.headers.get("content-type")||"";kq[k]={st:r.status,json:/json/.test(ct),kq:/json/.test(ct)?await r.json():await r.text()};}catch(e){kq[k]={loi:String(e&&e.message||e)};}}};
  await Promise.all(Array.from({length:Math.min(song||8,10)},chay1));return {kq};})();}

/* ---------- các thao tác ---------- */
const TU_KHOA_KPI=["I.","II.","III.","IV.","V.","VI.","VII.","VIII.","IX.","X.","XI.","XII.","XIII.","XIV.","XV.","XVI.","XVII.","XVIII.","XIX.","XX.","văn bản","báo cáo","góp ý","phần mềm","dữ liệu","hệ thống","kế hoạch","an toàn","đào tạo","kiểm tra","khác"];
const THAO_TAC={
  /* 2.0 cầu nối chung */
  async qlvb_mau(){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!document.querySelector("#dt_basic"));await kiemDangNhap(t,"QLVB");return await chay(t,F_QLVB_MAU);},
  async qlvb_goi(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!window.DataRemoting);await kiemDangNhap(t,"QLVB");return await chay(t,F_DWR_DOC,[(a&&a.lenh)||[]]);},
  async qlcv_lay(a){const t=await layTab("qlcv",QLCV+"/my-tasks/");await kiemDangNhap(t,"QLCV");return await chay(t,F_QLCV_LAY,[(a&&a.ds)||[],a&&a.song]);},
  async qlvb_ds(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!document.querySelector("#dt_basic"));await kiemDangNhap(t,"QLVB");await chay(t,F_DWR_GHI);return await chay(t,F_QLVB_DS,[a&&a.tatCa!==false,(a&&a.toiDa)||300,(a&&a.biet)||[],(a&&a.coTrang)||100]);},
  async qlvb_doc(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!document.querySelector("#dt_basic"));await kiemDangNhap(t,"QLVB");return await chay(t,F_QLVB_DOC,[a.id,!!a.layTep,false,a.vt||null,a.doMat||null]);},
  async qlvb_luong(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!window.NEORemoting);await kiemDangNhap(t,"QLVB");return await chay(t,F_QLVB_LUONG,[a.flyid||a.id]);},
  async qlvb_hien(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!document.querySelector("#dt_basic"));await chay(t,F_QLVB_DOC,[a.id,false,true,a.vt||null]);await hienTab(t);return {ok:true};},
  async qlvb_chuyen(a){const c=await cfg();const t=await layTab("qlvb",c.qlvbDs);await denTrang(t,c.qlvbDs,()=>!!document.querySelector("#dt_basic"));await kiemDangNhap(t,"QLVB");
    const m=await chay(t,F_QLVB_DOC,[a.id,false,true,a.vt||null]);if(m&&m.loi)return {ok:false,loi:m.loi};await cho(800);
    const r=await chay(t,F_QLVB_CHUYEN,[a.id,a.chon||{},a.yKien||"",a.han||"",!!a.tuBam]);if(r&&!r.daBam)await hienTab(t);return r;},
  async qlvb_dangmo(){const ds=(await chrome.tabs.query({url:QLVB+"/*"})).sort((a,b)=>(b.lastAccessed||0)-(a.lastAccessed||0));
    for(const t of ds){try{const r=await chay(t.id,F_QLVB_DANGMO);if(r)return r;}catch(e){}}
    return {loi:"Chưa thấy văn bản nào đang mở trên QLVB. Anh mở văn bản phúc đáp trên QLVB (để hiện tệp PDF) rồi bấm lại."};},
  async qlcv_ds(){const t=await layTab("qlcv",QLCV+"/my-tasks/");await denTrang(t,QLCV+"/my-tasks/",()=>location.pathname==="/my-tasks/");await kiemDangNhap(t,"QLCV");return await chay(t,F_QLCV_DS);},
  async qlcv_kpi(a){const t=await layTab("qlcv",QLCV+"/my-tasks/");let bang=a.bangId;
    if(!bang){const r=await THAO_TAC.qlcv_ds();bang=(r.bang[0]||{}).id;}if(!bang)return {loi:"Chưa có bảng công việc nào trên QLCV."};
    await denTrang(t,QLCV+"/boards/"+bang+"/",p=>location.pathname===p,["/boards/"+bang+"/"]);await kiemDangNhap(t,"QLCV");
    await chay(t,F_MO_HOP);return await chay(t,F_QLCV_KPI,[TU_KHOA_KPI]);},
  async qlcv_tao(a){if(!a.bangId)return {ok:false,loi:"Chưa chọn bảng QLCV"};const t=await layTab("qlcv",QLCV+"/boards/"+a.bangId+"/");
    await denTrang(t,QLCV+"/boards/"+a.bangId+"/",p=>location.pathname===p,["/boards/"+a.bangId+"/"]);await kiemDangNhap(t,"QLCV");
    await chay(t,F_MO_HOP);const r=await chay(t,F_QLCV_TAO,[a.viec,!!a.tuBam]);
    if(r&&r.ok&&r.daBam){await cho(1500);const f=await chay(t,F_QLCV_TIM,[a.viec.title]);r.id=f&&f.id;}
    if(r&&r.ok&&!r.daBam)await hienTab(t);return r;},
  async qlcv_tim(a){const t=await layTab("qlcv",QLCV+"/my-tasks/");return await chay(t,F_QLCV_TIM,[a.title]);},
  async qlcv_nap(a){if(!a.taskId)return {tep:[{ok:false,loi:"Chưa có việc QLCV"}]};const t=await layTab("qlcv",QLCV+"/my-tasks/");await kiemDangNhap(t,"QLCV");return await chay(t,F_QLCV_NAP,[a.taskId,a.tep||[]]);},
  async qlcv_tonghop(a){const t=await layTab("qlcv",QLCV+"/my-tasks/");await kiemDangNhap(t,"QLCV");return await chay(t,F_QLCV_TONGHOP,[a.tu,a.den,a.mau||"Văn phòng - Cục 2|Phòng Thống kê và Quản lý án|Phòng Cơ yếu|Phòng Công nghệ thông tin|Trung tâm Công nghệ và Dữ liệu số|Tổ quản lý án"]);},
  async qlcv_thongke(a){const t=await layTab("qlcv",QLCV+"/my-tasks/");await kiemDangNhap(t,"QLCV");return await chay(t,F_QLCV_THONGKE,[a.tu,a.den,a.mau||"Cục 2\\)|Văn phòng - Cục 2|Phòng Thống kê và Quản lý án|Phòng Cơ yếu|Phòng Công nghệ thông tin|Trung tâm Công nghệ và Dữ liệu số|Tổ quản lý án"]);},
  async qlcv_mo(a){const t=await layTab("qlcv",QLCV+"/tasks/"+a.taskId+"/");await chrome.tabs.update(t,{url:QLCV+"/tasks/"+a.taskId+"/"});await hienTab(t);return {ok:true};}};

chrome.runtime.onMessage.addListener((m,sender,tra)=>{if(!m||!m.c2)return;const f=THAO_TAC[m.c2];
  if(!f){tra({ok:false,loi:"Thao tác không có: "+m.c2});return;}
  /* nhật ký trên máy: tên lệnh, thời gian, kết quả (không ghi nội dung văn bản) */
  const T0=Date.now();console.log("[c2] lệnh "+m.c2+" bắt đầu");
  f(m.args||{}).then(d=>{console.log("[c2] lệnh "+m.c2+" xong "+(Date.now()-T0)+" ms"+(d&&d.loi?" · báo: "+String(d.loi).slice(0,150):d&&d.text!=null?" · "+String(d.text).length+" ký tự, "+(d.cach||""):""));tra({ok:true,data:d});},
    e=>{console.log("[c2] lệnh "+m.c2+" LỖI "+(Date.now()-T0)+" ms: "+String(e&&e.message||e).slice(0,200));tra({ok:false,loi:e.message||String(e)});});return true;});
