/* Cầu nối trong cửa sổ chính: thay cho cau.js của tiện ích Chrome. Trang gửi {c2b:{id,op,args}} lên window.top, trả {c2bRes}. */
const {ipcRenderer}=require("electron");
const PB=ipcRenderer.sendSync("c2pb");
window.addEventListener("message",e=>{const q=e.data&&e.data.c2b;if(!q||!q.id||!q.op)return;
  const tra=x=>{try{(e.source||window).postMessage({c2bRes:Object.assign({id:q.id},x)},"*");}catch(_){}};
  if(q.op==="ping"){tra({ok:true,data:{phienBan:PB.phienBan,ungDung:PB.ungDung}});return;}
  ipcRenderer.invoke("c2",{c2:q.op,args:q.args||{}}).then(tra,err=>tra({ok:false,loi:String(err&&err.message||err)}));});
