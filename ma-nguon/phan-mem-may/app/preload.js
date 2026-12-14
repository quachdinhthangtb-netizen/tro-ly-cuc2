/* Cầu nối trong cửa sổ chính: thay cho cau.js của tiện ích Chrome. Trang gửi {c2b:{id,op,args}} lên window.top, trả {c2bRes}.
   C2APP: cho trang biết đang chạy trong phần mềm máy ngay từ đầu (không dùng dữ liệu mẫu) và mở cửa sổ đăng nhập QLVB/QLCV. */
const {ipcRenderer,contextBridge}=require("electron");
const PB=ipcRenderer.sendSync("c2pb");
contextBridge.exposeInMainWorld("C2APP",{phienBan:PB.phienBan,ungDung:PB.ungDung,moDangNhap:loai=>ipcRenderer.invoke("c2mo",loai),
  khiDaDangNhap:f=>{ipcRenderer.removeAllListeners("c2daDN");ipcRenderer.on("c2daDN",(e,loai,ten,daSan)=>{if(loai==="qlvb"||loai==="qlcv")f(loai,String(ten||"").slice(0,60),!!daSan);});},
  layTen:()=>ipcRenderer.invoke("c2ten"),doiTaiKhoan:loai=>ipcRenderer.invoke("c2doi",loai),
  khiDangXuat:f=>{ipcRenderer.removeAllListeners("c2daXuat");ipcRenderer.on("c2daXuat",()=>f());}});
window.addEventListener("message",e=>{const q=e.data&&e.data.c2b;if(!q||!q.id||!q.op)return;
  const tra=x=>{try{(e.source||window).postMessage({c2bRes:Object.assign({id:q.id},x)},"*");}catch(_){}};
  if(q.op==="ping"){tra({ok:true,data:{phienBan:PB.phienBan,ungDung:PB.ungDung}});return;}
  ipcRenderer.invoke("c2",{c2:q.op,args:q.args||{}}).then(tra,err=>tra({ok:false,loi:String(err&&err.message||err)}));});
