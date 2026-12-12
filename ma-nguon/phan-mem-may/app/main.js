/* Trợ lý Cục 2 - phần mềm cài máy (Quách Đình Thắng - P.CNTT)
   Cửa sổ chính mở giao diện Trợ lý Cục 2 (bản trên web, tự cập nhật; mất mạng thì dùng bản kèm theo).
   Cầu nối QLVB/QLCV dùng lại đúng mã của tiện ích Chrome (bg.js) qua một lớp "chrome" giả lập:
   mỗi phần mềm một cửa sổ ẩn, đăng nhập bằng tài khoản của người dùng ngay trong phần mềm.
   Giữ nguyên quy tắc: bỏ qua văn bản mật; chỉ ghi lên QLCV khi người dùng bấm nút. */
const {app,BrowserWindow,ipcMain,shell,Menu,dialog,session}=require("electron");
const path=require("path"),fs=require("fs"),vm=require("vm");

const WEB="https://quachdinhthangtb-netizen.github.io/tro-ly-cuc2/";
const HOST_DUOC=["qlvb.vksndtc.gov.vn","qlcv.vksndtc.gov.vn"];
const PHAN_VUNG="persist:cuc2-qlvb-qlcv";
const BG=fs.readFileSync(path.join(__dirname,"bg.js"),"utf8");
const PB_CAU=JSON.parse(fs.readFileSync(path.join(__dirname,"manifest.json"),"utf8")).version;
const ICON=path.join(__dirname,"icon.png");
let chinh=null,dangThoat=false;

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
  w.__id=id;TAB.set(id,w);const wc=w.webContents;
  wc.on("did-start-loading",()=>baoTab(id,{status:"loading"}));
  wc.on("did-stop-loading",()=>{w.__cho="";baoTab(id,{status:"complete"});});
  wc.setWindowOpenHandler(({url})=>{const h=hostCua(url);if(HOST_DUOC.includes(h)){moCuaQL(url,true);return {action:"deny"};}
    if(/^https?:/.test(url))shell.openExternal(url);return {action:"deny"};});
  w.on("focus",()=>{w.__dung=Date.now();});
  w.on("close",e=>{if(!dangThoat&&w.__giu){e.preventDefault();w.hide();}});/* cửa sổ cầu nối: đóng thì ẩn, giữ phiên */
  w.on("closed",()=>TAB.delete(id));
  w.__cho=url;w.loadURL(url).catch(()=>{});return w;}
const chrome={
  runtime:{getManifest:()=>({version:PB_CAU}),onMessage:{addListener:f=>{ngheTin=f;}}},
  storage:{local:{async get(k){const d=docKho();const o={};[].concat(k||[]).forEach(x=>{if(x in d)o[x]=d[x];});return o;},
                  async set(o){const d=docKho();Object.assign(d,o);ghiKho(d);},async remove(k){const d=docKho();[].concat(k).forEach(x=>delete d[x]);ghiKho(d);}},
           session:(()=>{const S={};return {async get(k){const o={};[].concat(k||[]).forEach(x=>{if(x in S)o[x]=S[x];});return o;},async set(o){Object.assign(S,o);}};})()},
  tabs:{
    async create({url,active}){const w=moCuaQL(url,!!active);w.__giu=true;return thongTin(w.__id);},
    async get(id){const t=thongTin(id);if(!t)throw new Error("Không có cửa sổ "+id);return t;},
    async update(id,o){const w=TAB.get(id);if(!w||w.isDestroyed())throw new Error("Không có cửa sổ "+id);
      if(o&&o.url){w.__cho=o.url;w.loadURL(o.url).catch(()=>{});}
      if(o&&o.active){w.show();if(w.isMinimized())w.restore();w.focus();}return thongTin(id);},
    async reload(id){const w=TAB.get(id);if(w&&!w.isDestroyed())w.webContents.reload();},
    async query(q){const mau=(q&&q.url||"").replace(/\*$/,"");return [...TAB.keys()].map(thongTin).filter(t=>t&&(!mau||t.url.startsWith(mau)));},
    onUpdated:{addListener:f=>NGHE_TAB.add(f),removeListener:f=>NGHE_TAB.delete(f)}},
  windows:{async update(){}} ,
  scripting:{async executeScript({target,func,args}){const w=TAB.get(target.tabId);if(!w||w.isDestroyed())throw new Error("Cửa sổ đã đóng");
    const wc=w.webContents;if(!HOST_DUOC.includes(hostCua(wc.getURL())))throw new Error("Trang đang mở không phải QLVB/QLCV");/* như host_permissions của tiện ích */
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
  let xong=false;const tra=x=>{if(!xong){xong=true;ok(x);}};
  try{const r=ngheTin({c2:m.c2,args:m.args||{}},{},tra);if(r!==true&&!xong)tra({ok:false,loi:"không có phản hồi"});}catch(err){tra({ok:false,loi:String(err&&err.message||err)});}}));
ipcMain.on("c2pb",e=>{e.returnValue={phienBan:PB_CAU,ungDung:app.getVersion()};});

/* ---------- cửa sổ chính ---------- */
async function hienQL(loai){const host=loai==="qlvb"?HOST_DUOC[0]:HOST_DUOC[1];
  const id=(await chrome.storage.session.get(loai))[loai];let w=id&&TAB.get(id);
  if(!w||w.isDestroyed())w=[...TAB.values()].find(x=>!x.isDestroyed()&&x.__giu&&hostCua(x.webContents.getURL())===host);
  if(w){w.show();if(w.isMinimized())w.restore();w.focus();return;}
  const url=loai==="qlvb"?(await vm.runInContext("cfg()",ngu)).qlvbDs:"https://"+host+"/my-tasks/";
  const t=await chrome.tabs.create({url,active:true});await chrome.storage.session.set({[loai]:t.id});}
async function luuHopDen(){const w=[...TAB.values()].filter(x=>!x.isDestroyed()&&hostCua(x.webContents.getURL())===HOST_DUOC[0]).sort((a,b)=>(b.__dung||0)-(a.__dung||0))[0];
  if(!w){dialog.showMessageBox(chinh,{type:"warning",message:"Chưa mở QLVB",detail:"Anh/chị vào Đăng nhập › Mở QLVB, mở trang văn bản đến cá nhân, rồi chọn lại mục này."});return;}
  await chrome.storage.local.set({qlvbDs:w.webContents.getURL()});
  dialog.showMessageBox(chinh,{type:"info",message:"Đã lưu trang văn bản đến",detail:"Từ nay phần mềm lấy văn bản từ trang QLVB này."});}
function taoMenu(){Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:"Trợ lý Cục 2",submenu:[{label:"Tải lại",accelerator:"F5",click:()=>moTrang()},
    {label:"Tải lại (xóa bộ nhớ đệm)",accelerator:"CmdOrCtrl+F5",click:async()=>{await chinh.webContents.session.clearCache();moTrang();}},
    {type:"separator"},{role:"zoomIn",label:"Phóng to"},{role:"zoomOut",label:"Thu nhỏ"},{role:"resetZoom",label:"Cỡ chuẩn"},
    {type:"separator"},{role:"quit",label:"Thoát"}]},
  {label:"Đăng nhập",submenu:[{label:"Mở QLVB",click:()=>hienQL("qlvb")},{label:"Mở QLCV",click:()=>hienQL("qlcv")},{type:"separator"},
    {label:"Lưu trang QLVB đang mở làm hộp văn bản đến",click:luuHopDen},
    {label:"Dùng hộp văn bản đến mặc định",click:async()=>{await chrome.storage.local.remove("qlvbDs");dialog.showMessageBox(chinh,{type:"info",message:"Đã chuyển về trang văn bản đến cá nhân mặc định."});}},
    {type:"separator"},{label:"Đăng xuất QLVB, QLCV khỏi phần mềm",click:async()=>{const r=await dialog.showMessageBox(chinh,{type:"question",buttons:["Đăng xuất","Thôi"],cancelId:1,message:"Xóa phiên đăng nhập QLVB, QLCV đã lưu trong phần mềm?"});
      if(r.response===0){await session.fromPartition(PHAN_VUNG).clearStorageData();for(const w of TAB.values()){w.__giu=false;if(!w.isDestroyed())w.destroy();}TAB.clear();}}}]},
  {label:"Giúp",submenu:[{label:"Thông tin",click:()=>dialog.showMessageBox(chinh,{type:"info",title:"Trợ lý Cục 2",
      message:"Trợ lý Cục 2",detail:"Quách Đình Thắng - P.CNTT\nPhần mềm "+app.getVersion()+" · cầu nối "+PB_CAU+"\nGiao diện tải từ: "+WEB+"\n\nKhông đọc văn bản mật. Chỉ ghi lên QLCV khi anh/chị bấm nút."})},
    {label:"Công cụ kiểm tra",accelerator:"Ctrl+Shift+I",click:()=>chinh.webContents.toggleDevTools()}]}]));}
function moTrang(){chinh.__offline=false;chinh.loadURL(WEB+"?app=1&t="+Date.now()).catch(()=>{});}
function taoChinh(){
  chinh=new BrowserWindow({width:1440,height:900,minWidth:1000,minHeight:640,icon:ICON,title:"Trợ lý Cục 2",show:false,backgroundColor:"#0f172a",
    webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,sandbox:true,spellcheck:false}});
  chinh.once("ready-to-show",()=>{chinh.maximize();chinh.show();});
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
app.whenReady().then(()=>{giuPhien();taoMenu();taoChinh();});
app.on("window-all-closed",()=>app.quit());
