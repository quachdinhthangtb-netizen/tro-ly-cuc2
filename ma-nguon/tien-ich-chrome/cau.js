/* Cầu nối: chạy trên trang Ứng dụng Cục 2 (mở từ tệp). Nhận yêu cầu từ phần mềm, chuyển cho tiện ích, trả kết quả. */
(()=>{const PB=chrome.runtime.getManifest().version;
window.addEventListener("message",e=>{const q=e.data&&e.data.c2b;if(!q||!q.id||!q.op)return;const tra=x=>{try{e.source.postMessage({c2bRes:Object.assign({id:q.id},x)},"*");}catch(_){}};
  if(q.op==="ping"){tra({ok:true,data:{phienBan:PB}});return;}
  chrome.runtime.sendMessage({c2:q.op,args:q.args||{}},r=>{if(chrome.runtime.lastError){tra({ok:false,loi:"Tiện ích Cục 2: "+chrome.runtime.lastError.message});return;}tra(r||{ok:false,loi:"không có phản hồi"});});});
})();
