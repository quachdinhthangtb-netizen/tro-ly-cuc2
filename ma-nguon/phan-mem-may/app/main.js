/* Trợ lý Cục 2 - phần mềm cài máy (Quách Đình Thắng - P.CNTT)
   Cửa sổ chính chạy giao diện MỚI NHẤT trên web (GitHub Pages) mỗi lần mở / F5, để sửa giao diện không phải cài lại;
   mất mạng hoặc web lỗi thì chạy giao diện KÈM THEO phần mềm (app/offline/index.html). Cả hai phục vụ dưới đúng địa chỉ web
   nên giữ dữ liệu đã lưu. Sửa phần lõi (main.js, preload.js, bg.js) thì vẫn phải cài bản mới.
   Cầu nối QLVB/QLCV dùng lại đúng mã của tiện ích Chrome (bg.js) qua một lớp "chrome" giả lập:
   mỗi phần mềm một cửa sổ ẩn, đăng nhập bằng tài khoản của người dùng ngay trong phần mềm.
   Giữ nguyên quy tắc: bỏ qua văn bản mật; chỉ ghi lên QLCV khi người dùng bấm nút. */
const {app,BrowserWindow,ipcMain,shell,Menu,dialog,session,net,screen}=require("electron");
const path=require("path"),fs=require("fs"),vm=require("vm");

const WEB="https://quachdinhthangtb-netizen.github.io/tro-ly-cuc2/";
const HOST_DUOC=["qlvb.vksndtc.gov.vn","qlcv.vksndtc.gov.vn"];
const HOST_CONG="banlamviecso.vksndtc.gov.vn";/* 1.2.3: Bàn làm việc số, cổng đăng nhập chung vào QLVB, QLCV */
const PHAN_VUNG="persist:cuc2-qlvb-qlcv";
const BG=fs.readFileSync(path.join(__dirname,"bg.js"),"utf8");
const PB_CAU=JSON.parse(fs.readFileSync(path.join(__dirname,"manifest.json"),"utf8")).version;
const ICON=path.join(__dirname,"icon.png");
let chinh=null,dangThoat=false,NEN=0;/* NEN: số yêu cầu đồng bộ ở nền đang chạy */

if(!app.requestSingleInstanceLock()){app.quit();}
app.on("second-instance",()=>{if(chinh){if(chinh.isMinimized())chinh.restore();chinh.show();chinh.focus();}});

/* ---------- lớp chrome giả lập cho bg.js ---------- */
const TAB=new Map();let soTab=1;const NGHE_TAB=new Set();let ngheTin=null;
const hostCua=u=>{try{return new URL(u).hostname;}catch(e){return "";}};
function thongTin(id){const w=TAB.get(id);if(!w||w.isDestroyed())return null;const wc=w.webContents;
  return {id,windowId:id,url:wc.getURL(),pendingUrl:w.__cho||"",status:wc.isLoading()?"loading":"complete",discarded:false,active:w.isVisible(),lastAccessed:w.__dung||0};}
function baoTab(id,doi){const t=thongTin(id);if(!t)return;for(const f of [...NGHE_TAB]){try{f(id,doi,t);}catch(e){}}}
function moCuaQL(url,hien){const id=soTab++;
  const w=new BrowserWindow({show:!!hien,width:1300,height:860,icon:ICON,title:"Trợ lý Cục 2",autoHideMenuBar:true,
    webPreferences:{partition:PHAN_VUNG,backgroundThrottling:false,contextIsolation:true,sandbox:true,spellcheck:false}});
  w.__id=id;w.__xem=!!hien;TAB.set(id,w);const wc=w.webContents;
  wc.on("did-start-loading",()=>baoTab(id,{status:"loading"}));
  /* Vừa qua trang đăng nhập SSO rồi về Bàn làm việc số (đăng nhập mới, có thể là người khác): bỏ phiên QLVB, QLCV đã lưu
     để lần vào sau QLVB, QLCV xác thực lại theo tài khoản Bàn làm việc số. Tránh QLVB còn phiên của người trước. */
  wc.on("did-navigate",(e,u)=>{const h=hostCua(u);let duong="";try{duong=new URL(u).pathname;}catch(_){}
    if(/^sso\./.test(h)&&/\/authenticationendpoint\/login/i.test(duong))DN_SSO=Date.now();/* chỉ trang nhập tài khoản, không tính lượt chuyển qua SSO tự động */
    else if(DN_SSO&&h===HOST_CONG){DN_SSO=0;boPhienQL();}});
  wc.on("did-navigate",(e,u)=>console.log("[c2] cửa sổ "+id+(w.isVisible()?" (hiện)":" (ẩn)")+" -> "+String(u).split("?")[0]));/* nhật ký trên máy, bỏ phần ?... */
  wc.on("did-stop-loading",()=>{w.__cho="";baoTab(id,{status:"complete"});if(w.isVisible())theoDoiDN(w);});
  wc.on("dom-ready",()=>{if(w.isVisible())theoDoiDN(w);});
  /* trang QLVB nặng, nhiều khung: không chờ tải xong hết; khi cửa sổ đang hiện thì xem lại mỗi 0,7 giây (chỉ xem trong máy, không gọi lên máy chủ) */
  const nhip=setInterval(()=>{if(!w.isDestroyed()&&w.isVisible())theoDoiDN(w);},700);
  wc.setWindowOpenHandler(({url})=>{const h=hostCua(url);console.log("[c2] mở cửa sổ mới -> "+String(url).split("?")[0]);if(HOST_DUOC.includes(h)||/(^|\.)vksndtc\.gov\.vn$/.test(h)){moCuaQL(url,true);return {action:"deny"};}/* liên kết QLCV sang QLVB (có thể qua máy chủ đăng nhập chung của Ngành) mở trong phần mềm, cùng phiên */
    if(/^https?:/.test(url))shell.openExternal(url);return {action:"deny"};});
  w.on("focus",()=>{w.__dung=Date.now();});
  w.on("hide",()=>{w.__xem=false;w.__canDN=false;w.__khongMK=0;});
  w.on("close",e=>{if(!dangThoat&&w.__giu){e.preventDefault();w.hide();}});/* cửa sổ cầu nối: đóng thì ẩn, giữ phiên */
  w.on("closed",()=>{clearInterval(nhip);TAB.delete(id);});
  w.__cho=url;w.loadURL(url).catch(()=>{});return w;}
/* Cửa sổ QLVB/QLCV hiện lên để ĐĂNG NHẬP (nút Đăng nhập, hoặc cầu nối thấy cần đăng nhập) thì khi đã vào được QLVB/QLCV
   (kể cả đã đăng nhập sẵn từ trước) tự ẩn đi, đọc tên người đang đăng nhập và báo trang chính lấy dữ liệu về.
   Cửa sổ mở ra để XEM (w.__xem: menu Mở QLVB, Mở trên QLVB, liên kết) thì để nguyên.
   Điều kiện: không còn ô mật khẩu nào đang hiện, đúng trang QLVB/QLCV, 2 lần liền (cách 0,7 giây) hoặc đã thấy bảng dữ liệu.
   Xét mọi khung (frame). Chỉ hỏi có ô mật khẩu đang hiện hay không, không đọc nội dung ô nhập. */
const KIEM_DN="(()=>{const hien=e=>!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);"+
  "return {mk:[...document.querySelectorAll('input[type=password]')].some(hien),dl:!!document.querySelector('#dt_basic,tr.task-row,.kanban-column,#create-task-form'),"+
  "san:document.readyState!=='loading'&&!!document.body&&document.body.children.length>0};})()";
/* Tên người đang đăng nhập: chữ "Xin chào ..." hoặc tên ở khu tài khoản trên đầu trang. Chỉ đọc chữ hiển thị trên trang, không gọi lên máy chủ. */
const DOC_TEN=String.raw`(()=>{const sach=s=>String(s||"").replace(/\s+/g," ").trim();
  const BO=/đăng xuất|đăng nhập|mật khẩu|thông tin|tài khoản|trang chủ|hệ thống|văn bản|công việc|thông báo|cài đặt|hồ sơ|quản lý|tìm kiếm|danh sách|viện kiểm sát|cục |phòng |vụ |logout|login|profile|admin|setting/i;
  const laTen=s=>{s=sach(s).replace(/^(đồng chí|đ\/c|anh|chị|ông|bà)\s+/i,"");const w=s.split(" ");
    return w.length>=2&&w.length<=6&&s.length<=40&&!BO.test(s)&&w.every(x=>/^[\p{Lu}][\p{Ll}\p{M}]*\.?$/u.test(x))?s:"";};
  const dong=(document.body&&document.body.innerText||"").split("\n").map(sach).filter(Boolean).slice(0,400);
  for(const d of dong){const m=/(?:xin chào|chào mừng|^chào)[,:!]?\s+([^|,!.(•·]+)/i.exec(d);if(m){const t=laTen(m[1]);if(t)return t;}}
  const Q='[class*=user i],[id*=user i],[class*=account i],[id*=account i],[class*=profile i],[class*=avatar i],[class*=login-name i],[class*=fullname i],[title*="tài khoản" i],.navbar .dropdown-toggle,header .dropdown-toggle';
  for(const e of document.querySelectorAll(Q)){if(!(e.offsetWidth||e.offsetHeight))continue;
    for(const s of [e.getAttribute("title"),e.getAttribute("alt"),...sach(e.innerText).split(/[|•·\n]/)]){const t=s&&laTen(s);if(t)return t;}}
  return "";})()`;
async function layTen(w){if(!w||w.isDestroyed())return "";const goc=w.webContents.mainFrame;if(!goc)return "";
  for(const f of goc.framesInSubtree){try{const t=await f.executeJavaScript(DOC_TEN);if(t)return t;}catch(e){}}return "";}
async function theoDoiDN(w){if(w.isDestroyed()||w.__dangXet)return;w.__dangXet=true;
  try{const wc=w.webContents;const goc=wc.mainFrame;if(!goc)return;
    const kq=await Promise.all(goc.framesInSubtree.map(f=>f.executeJavaScript(KIEM_DN).catch(()=>null)));
    if(w.isDestroyed()||!w.isVisible())return;const dau=kq[0];
    const mk=kq.some(x=>x&&x.mk),dl=kq.some(x=>x&&x.dl);
    if(mk&&!dl){w.__canDN=true;w.__khongMK=0;return;}
    const h=hostCua(wc.getURL());
    if(w.__xem||(!HOST_DUOC.includes(h)&&h!==HOST_CONG)||wc.isWaitingForResponse()||!dau||!dau.san){w.__khongMK=0;return;}
    if(!dl&&(w.__khongMK=(w.__khongMK||0)+1)<2)return;/* có bảng dữ liệu thì chắc chắn đã vào; không thì đợi thêm một nhịp cho khỏi nhầm lúc trang đang chuyển */
    const daSan=!w.__canDN;const loai=h===HOST_DUOC[0]?"qlvb":"qlcv";const ten=await layTen(w);if(w.isDestroyed())return;
    if(w.__giu)w.hide();else w.close();
    if(chinh&&!chinh.isDestroyed()){chinh.webContents.send("c2daDN",loai,ten,daSan);if(chinh.isMinimized())chinh.restore();chinh.show();chinh.focus();}}
  finally{if(!w.isDestroyed())w.__dangXet=false;}}
let XEM=0;/* số yêu cầu "mở để xem trên QLVB/QLCV", "tạo việc chờ bấm" đang chạy: cửa sổ bật lên lúc đó là để xem, không tự ẩn */
const chrome={
  runtime:{getManifest:()=>({version:PB_CAU}),onMessage:{addListener:f=>{ngheTin=f;}}},
  storage:{local:{async get(k){const d=docKho();const o={};[].concat(k||[]).forEach(x=>{if(x in d)o[x]=d[x];});return o;},
                  async set(o){const d=docKho();Object.assign(d,o);ghiKho(d);},async remove(k){const d=docKho();[].concat(k).forEach(x=>delete d[x]);ghiKho(d);}},
           session:(()=>{const S={};return {async get(k){const o={};[].concat(k||[]).forEach(x=>{if(x in S)o[x]=S[x];});return o;},async set(o){Object.assign(S,o);}};})()},
  tabs:{
    async create({url,active}){const w=moCuaQL(url,!!active);w.__giu=true;w.__xem=!!active&&XEM>0;return thongTin(w.__id);},
    async get(id){const t=thongTin(id);if(!t)throw new Error("Không có cửa sổ "+id);return t;},
    async update(id,o){const w=TAB.get(id);if(!w||w.isDestroyed())throw new Error("Không có cửa sổ "+id);
      if(o&&o.url){w.__cho=o.url;w.loadURL(o.url).catch(()=>{});}
      if(o&&o.active&&!NEN){if(!w.isVisible())w.__xem=XEM>0;w.show();if(w.isMinimized())w.restore();w.focus();}return thongTin(id);},/* đồng bộ ở nền: không bật cửa sổ lên */
    async reload(id){const w=TAB.get(id);if(w&&!w.isDestroyed())w.webContents.reload();},
    async query(q){const mau=(q&&q.url||"").replace(/\*$/,"");return [...TAB.keys()].map(thongTin).filter(t=>t&&(!mau||t.url.startsWith(mau)));},
    onUpdated:{addListener:f=>NGHE_TAB.add(f),removeListener:f=>NGHE_TAB.delete(f)}},
  windows:{async update(){}} ,
  scripting:{async executeScript({target,func,args}){const w=TAB.get(target.tabId);if(!w||w.isDestroyed())throw new Error("Cửa sổ đã đóng");
    const wc=w.webContents;{const h=hostCua(wc.getURL());if(!HOST_DUOC.includes(h)&&h!==HOST_CONG)throw new Error(/^sso\./.test(h)?"Phiên đã hết: anh đăng nhập lại Bàn làm việc số":"Trang đang mở không phải QLVB/QLCV/Bàn làm việc số");}/* như host_permissions của tiện ích */
    const ma="("+func.toString()+")(..."+JSON.stringify(args||[])+")";
    const result=await wc.executeJavaScript(ma,true);return [{result}];}}};
const KHO=()=>path.join(app.getPath("userData"),"cau-noi.json");
function docKho(){try{return JSON.parse(fs.readFileSync(KHO(),"utf8"));}catch(e){return {};}}
function ghiKho(d){try{fs.writeFileSync(KHO(),JSON.stringify(d));}catch(e){}}
const ngu=vm.createContext({chrome,setTimeout,clearTimeout,setInterval,clearInterval,console,Promise,URL,URLSearchParams,fetch});
vm.runInContext(BG,ngu,{filename:"bg.js"});

/* chỉ nhận yêu cầu từ cửa sổ chính, trang Trợ lý Cục 2 */
ipcMain.handle("c2",(e,m)=>new Promise(ok=>{
  if(!chinh||e.sender!==chinh.webContents)return ok({ok:false,loi:"Không được phép"});
  const u=e.senderFrame&&e.senderFrame.url||"";if(!(u.startsWith(WEB)||u.startsWith("file:")))return ok({ok:false,loi:"Không được phép"});
  if(!ngheTin||!m||!m.c2)return ok({ok:false,loi:"Cầu nối chưa sẵn sàng"});
  const nen=!!(m.args&&m.args.__nen);if(nen){NEN++;delete m.args.__nen;}
  const xem=["qlvb_hien","qlcv_mo","qlcv_tao","qlvb_chuyen"].includes(m.c2);if(xem)XEM++;
  let xong=false;const tra=x=>{if(!xong){xong=true;if(nen)NEN--;if(xem)XEM--;ok(x);}};
  try{const r=ngheTin({c2:m.c2,args:m.args||{}},{},tra);if(r!==true&&!xong)tra({ok:false,loi:"không có phản hồi"});}catch(err){tra({ok:false,loi:String(err&&err.message||err)});}}));
ipcMain.on("c2pb",e=>{e.returnValue={phienBan:PB_CAU,ungDung:app.getVersion()};});
/* nút "Đăng nhập QLVB/QLCV" trên trang Hôm nay */
/* 1.2.3: QLVB, QLCV không còn cho đăng nhập thẳng, vào từ Bàn làm việc số: nút Đăng nhập mở Bàn làm việc số; vào được thì cầu nối tự sang QLVB, QLCV */
ipcMain.handle("c2mo",(e,loai)=>{if(!chinh||e.sender!==chinh.webContents||!["qlvb","qlcv"].includes(loai))return false;hienQL("cong",false);return true;});
/* tên người đang đăng nhập QLVB, QLCV: đọc trên cửa sổ cầu nối đã vào được (ẩn cũng đọc được), không gọi lên máy chủ */
ipcMain.handle("c2ten",async e=>{if(!chinh||e.sender!==chinh.webContents)return {};const kq={};
  for(const [loai,host] of [["qlvb",HOST_DUOC[0]],["qlcv",HOST_DUOC[1]]]){
    const ds=[...TAB.values()].filter(x=>!x.isDestroyed()&&hostCua(x.webContents.getURL())===host);
    for(const w of ds){const t=await layTen(w);if(t){kq[loai]=t;break;}}}return kq;});
let DN_SSO=0;
/* chỉ xóa cookie của qlvb., qlcv. (không đụng phiên SSO, Bàn làm việc số); không đọc giá trị cookie */
async function boPhienQL(){const ck=session.fromPartition(PHAN_VUNG).cookies;let n=0;
  try{for(const h of HOST_DUOC){for(const c of await ck.get({domain:h})){await ck.remove("https://"+String(c.domain||h).replace(/^\./,"")+(c.path||"/"),c.name).then(()=>n++,()=>{});}}await ck.flushStore();}catch(e){}
  console.log("[c2] đăng nhập Bàn làm việc số mới: bỏ "+n+" cookie phiên QLVB, QLCV cũ");}
/* nút "Đổi tài khoản": xóa phiên đăng nhập đã lưu rồi mở trang đăng nhập */
async function dangXuatQL(){await session.fromPartition(PHAN_VUNG).clearStorageData();for(const w of TAB.values()){w.__giu=false;if(!w.isDestroyed())w.destroy();}TAB.clear();}
ipcMain.handle("c2doi",async(e,loai)=>{if(!chinh||e.sender!==chinh.webContents||!["qlvb","qlcv"].includes(loai))return false;
  const r=await dialog.showMessageBox(chinh,{type:"question",buttons:["Đổi tài khoản","Thôi"],cancelId:1,defaultId:0,message:"Đăng xuất tài khoản QLVB, QLCV đang dùng trong phần mềm?",
    detail:"Phần mềm xóa phiên đăng nhập đã lưu (cả QLVB và QLCV) rồi mở Bàn làm việc số để anh/chị đăng nhập bằng tài khoản khác."});
  if(r.response!==0)return false;await dangXuatQL();hienQL("cong",false);return true;});

/* ---------- cửa sổ chính ---------- */
/* xem=true: mở để xem (menu Mở QLVB); false: mở để đăng nhập, vào được rồi thì tự ẩn */
async function hienQL(loai,xem){const host=loai==="qlvb"?HOST_DUOC[0]:loai==="cong"?HOST_CONG:HOST_DUOC[1];
  const id=(await chrome.storage.session.get(loai))[loai];let w=id&&TAB.get(id);
  if(!w||w.isDestroyed())w=[...TAB.values()].find(x=>!x.isDestroyed()&&x.__giu&&hostCua(x.webContents.getURL())===host);
  if(w){w.__xem=!!xem;w.__khongMK=0;w.show();if(w.isMinimized())w.restore();w.focus();return;}
  const url=loai==="qlvb"?(await vm.runInContext("cfg()",ngu)).qlvbDs:loai==="cong"?"https://"+host+"/dashboard/":"https://"+host+"/my-tasks/";
  const t=await chrome.tabs.create({url,active:true});const m=TAB.get(t.id);if(m)m.__xem=!!xem;await chrome.storage.session.set({[loai]:t.id});}
async function luuHopDen(){const w=[...TAB.values()].filter(x=>!x.isDestroyed()&&hostCua(x.webContents.getURL())===HOST_DUOC[0]).sort((a,b)=>(b.__dung||0)-(a.__dung||0))[0];
  if(!w){dialog.showMessageBox(chinh,{type:"warning",message:"Chưa mở QLVB",detail:"Anh/chị vào Đăng nhập › Mở QLVB, mở trang văn bản đến cá nhân, rồi chọn lại mục này."});return;}
  await chrome.storage.local.set({qlvbDs:w.webContents.getURL()});
  dialog.showMessageBox(chinh,{type:"info",message:"Đã lưu trang văn bản đến",detail:"Từ nay phần mềm lấy văn bản từ trang QLVB này."});}
function taoMenu(){Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:"Trợ lý Cục 2",submenu:[{label:"Tải lại",accelerator:"F5",click:()=>moTrang()},
    {label:"Tải lại (xóa bộ nhớ đệm)",accelerator:"CmdOrCtrl+F5",click:async()=>{await chinh.webContents.session.clearCache();moTrang();}},
    {type:"separator"},{role:"zoomIn",label:"Phóng to"},{role:"zoomOut",label:"Thu nhỏ"},{role:"resetZoom",label:"Cỡ chuẩn"},
    {type:"separator"},{role:"quit",label:"Thoát"}]},
  {label:"Đăng nhập",submenu:[{label:"Mở Bàn làm việc số",click:()=>hienQL("cong",true)},{label:"Mở QLVB",click:()=>hienQL("qlvb",true)},{label:"Mở QLCV",click:()=>hienQL("qlcv",true)},{type:"separator"},
    {label:"Lưu trang QLVB đang mở làm hộp văn bản đến",click:luuHopDen},
    {label:"Dùng hộp văn bản đến mặc định",click:async()=>{await chrome.storage.local.remove("qlvbDs");dialog.showMessageBox(chinh,{type:"info",message:"Đã chuyển về trang văn bản đến cá nhân mặc định."});}},
    {type:"separator"},{label:"Đăng xuất QLVB, QLCV khỏi phần mềm",click:async()=>{const r=await dialog.showMessageBox(chinh,{type:"question",buttons:["Đăng xuất","Thôi"],cancelId:1,message:"Xóa phiên đăng nhập QLVB, QLCV đã lưu trong phần mềm?"});
      if(r.response===0){await dangXuatQL();if(chinh)chinh.webContents.send("c2daXuat");}}}]},
  {label:"Giúp",submenu:[{label:"Thông tin",click:()=>dialog.showMessageBox(chinh,{type:"info",title:"Trợ lý Cục 2",
      message:"Trợ lý Cục 2",detail:"Quách Đình Thắng - P.CNTT\nPhần mềm "+app.getVersion()+" · cầu nối "+PB_CAU+"\nGiao diện "+NGUON_GD+"\n\nKhông đọc văn bản mật. Chỉ ghi lên QLCV khi anh/chị bấm nút."})},
    {label:"Kiểm tra bản mới",click:()=>kiemBanMoi(true)},
    {label:"Công cụ kiểm tra",accelerator:"Ctrl+Shift+I",click:()=>chinh.webContents.toggleDevTools()}]}]));}
function moTrang(){chinh.__offline=false;chinh.loadURL(WEB+"?app=1").catch(()=>{});}

/* ---------- giao diện kèm theo: trả app/offline/index.html cho địa chỉ WEB (cùng nguồn gốc nên giữ dữ liệu cũ) ---------- */
let NGUON_GD="kèm theo phần mềm";
async function layGDWeb(){/* chỉ tải trang giao diện công khai, không gửi dữ liệu gì của người dùng */
  try{const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),7000);
    const r=await net.fetch(WEB+"index.html?v="+Date.now(),{signal:ac.signal,bypassCustomProtocolHandlers:true,cache:"no-store"});clearTimeout(tm);
    if(!r.ok)return null;const t=await r.text();
    return t.length>100000&&t.includes("Trợ lý Cục 2")&&/<\/html>\s*$/i.test(t)?t:null;}catch(e){return null;}}/* kiểm tra đúng trang, đủ, không phải trang lỗi mạng */
function phucVuKemTheo(){session.defaultSession.protocol.handle("https",async req=>{const u=new URL(req.url);
  if(req.url.startsWith(WEB)&&(u.pathname===new URL(WEB).pathname||u.pathname.endsWith("/index.html"))){
    const web=await layGDWeb();NGUON_GD=web?"mới nhất trên web":"kèm theo phần mềm (không tải được bản web)";
    return new Response(web||fs.readFileSync(path.join(__dirname,"offline","index.html")),{headers:{"content-type":"text/html; charset=utf-8"}});}
  return net.fetch(req,{bypassCustomProtocolHandlers:true});});}

/* ---------- báo bản mới: đọc phien-ban.json trên web (không gửi dữ liệu gì của người dùng) ---------- */
const soSanh=(a,b)=>{const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0);}return 0;};
async function kiemBanMoi(hoi){let pb=null;
  try{const ac=new AbortController();setTimeout(()=>ac.abort(),6000);
    const r=await net.fetch(WEB+"phien-ban.json?t="+Date.now(),{signal:ac.signal,bypassCustomProtocolHandlers:true});if(r.ok)pb=await r.json();}catch(e){}
  if(!chinh)return;
  if(!pb||!pb.phienBan){if(hoi)dialog.showMessageBox(chinh,{type:"warning",message:"Chưa kiểm tra được bản mới",detail:"Không đọc được thông tin phiên bản (mạng hoặc máy chủ). Anh/chị thử lại sau."});return;}
  if(soSanh(pb.phienBan,app.getVersion())<=0){if(hoi)dialog.showMessageBox(chinh,{type:"info",message:"Đang dùng bản mới nhất",detail:"Phiên bản "+app.getVersion()});return;}
  const r=await dialog.showMessageBox(chinh,{type:"info",buttons:["Tải bản mới","Để sau"],cancelId:1,message:"Có bản mới "+pb.phienBan,
    detail:"Đang dùng "+app.getVersion()+"."+(pb.ghiChu?"\n\n"+pb.ghiChu:"")+"\n\nTải bản cài, tắt phần mềm rồi chạy bản cài để cập nhật. Dữ liệu vẫn giữ nguyên."});
  if(r.response===0&&/^https:\/\//.test(pb.tai||""))shell.openExternal(pb.tai);}

/* ---------- màn khởi động ---------- */
let manKD=null;
function taoManKD(){manKD=new BrowserWindow({width:440,height:300,frame:false,resizable:false,movable:true,show:false,center:true,skipTaskbar:false,
    icon:ICON,title:"Trợ lý Cục 2",backgroundColor:"#0f172a",webPreferences:{contextIsolation:true,sandbox:true,javascript:false}});
  manKD.once("ready-to-show",()=>manKD&&manKD.show());
  manKD.loadFile(path.join(__dirname,"khoi-dong.html")).catch(()=>{});
  manKD.on("closed",()=>{manKD=null;});}
function dongManKD(){if(manKD&&!manKD.isDestroyed())manKD.close();}

/* ---------- nhớ kích thước, vị trí cửa sổ ---------- */
const TEP_CS=()=>path.join(app.getPath("userData"),"cua-so.json");
function docCuaSo(){try{const c=JSON.parse(fs.readFileSync(TEP_CS(),"utf8"));
  const tren=screen.getAllDisplays().some(d=>{const a=d.workArea;return c.x<a.x+a.width-80&&c.x+c.width>a.x+80&&c.y>=a.y-10&&c.y<a.y+a.height-80;});
  return tren?c:null;}catch(e){return null;}}
function ghiCuaSo(){try{if(!chinh||chinh.isDestroyed())return;const b=chinh.getNormalBounds();
  fs.writeFileSync(TEP_CS(),JSON.stringify({x:b.x,y:b.y,width:b.width,height:b.height,phongTo:chinh.isMaximized()}));}catch(e){}}

function taoChinh(){const cs=docCuaSo();
  chinh=new BrowserWindow({width:cs?cs.width:1440,height:cs?cs.height:900,x:cs?cs.x:undefined,y:cs?cs.y:undefined,minWidth:1000,minHeight:640,icon:ICON,title:"Trợ lý Cục 2",show:false,backgroundColor:"#0f172a",
    webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,sandbox:true,spellcheck:false}});
  chinh.webContents.on("console-message",(e,...a)=>{const m=String((e&&e.message)||a[1]||"");if(/\[C2\]|lỗi|Error/.test(m))console.log("[web] "+m.slice(0,300)+" @"+String((e&&e.sourceId)||a[3]||"").slice(-40)+":"+((e&&e.lineNumber)||a[2]||""));});/* nhật ký trên máy */
  chinh.once("ready-to-show",()=>{if(!cs||cs.phongTo)chinh.maximize();chinh.show();dongManKD();setTimeout(()=>kiemBanMoi(false),8000);});
  chinh.on("close",ghiCuaSo);
  const wc=chinh.webContents;
  wc.on("did-fail-load",(e,ma,mo,url,chinhKhung)=>{if(!chinhKhung||ma===-3||chinh.__offline)return;chinh.__offline=true;
    chinh.loadFile(path.join(__dirname,"offline","index.html")).catch(()=>{});});
  wc.on("will-navigate",(e,url)=>{if(!(url.startsWith(WEB)||url.startsWith("file:"))){e.preventDefault();if(HOST_DUOC.includes(hostCua(url)))moCuaQL(url,true);else if(/^https?:/.test(url))shell.openExternal(url);}});
  wc.setWindowOpenHandler(({url})=>{if(HOST_DUOC.includes(hostCua(url))){moCuaQL(url,true);return {action:"deny"};}
    if(/^(blob:|data:|about:blank)/.test(url))return {action:"allow"};if(/^https?:/.test(url))shell.openExternal(url);return {action:"deny"};});
  chinh.on("closed",()=>{chinh=null;dangThoat=true;app.quit();});
  moTrang();}
/* Giữ phiên QLVB/QLCV khi tắt, mở lại phần mềm: cookie "phiên trình duyệt" (mất khi thoát) của QLVB/QLCV
   được ghi lại kèm hạn 30 ngày. Không lưu mật khẩu, không gọi QLVB định kỳ: máy chủ hủy phiên thì vẫn phải đăng nhập lại.
   Menu Đăng nhập › Đăng xuất QLVB, QLCV khỏi phần mềm vẫn xóa hết. */
function giuPhien(){const ck=session.fromPartition(PHAN_VUNG).cookies;
  const cuaQL=d=>{d=String(d||"").replace(/^\./,"");return HOST_DUOC.some(h=>h===d||h.endsWith("."+d)||d.endsWith("."+h));};
  ck.on("changed",(e,c,cause,xoa)=>{if(xoa||!c.session||!cuaQL(c.domain))return;
    const d=c.domain.replace(/^\./,"");
    ck.set({url:(c.secure?"https://":"http://")+d+(c.path||"/"),name:c.name,value:c.value,domain:c.hostOnly?undefined:c.domain,path:c.path,
      secure:c.secure,httpOnly:c.httpOnly,sameSite:c.sameSite,expirationDate:Math.floor(Date.now()/1000)+30*86400}).then(()=>ck.flushStore()).catch(()=>{});});
  app.on("before-quit",()=>{ck.flushStore().catch(()=>{});});}
app.on("before-quit",()=>{dangThoat=true;});
app.whenReady().then(()=>{taoManKD();phucVuKemTheo();giuPhien();taoMenu();taoChinh();});
app.on("window-all-closed",()=>app.quit());
