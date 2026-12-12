document.getElementById("pb").textContent="Phiên bản "+chrome.runtime.getManifest().version;
const ve=async()=>{const c=await chrome.storage.local.get("qlvbDs");document.getElementById("u").textContent=c.qlvbDs?"trang anh đã chọn":"Văn bản đến cá nhân (mặc định)";};
document.getElementById("dat").onclick=async()=>{const [t]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!t||!/^https:\/\/qlvb\.vksndtc\.gov\.vn\//.test(t.url||"")){alert("Tab đang mở không phải QLVB");return;}await chrome.storage.local.set({qlvbDs:t.url});ve();};
document.getElementById("md").onclick=async()=>{await chrome.storage.local.remove("qlvbDs");ve();};ve();
