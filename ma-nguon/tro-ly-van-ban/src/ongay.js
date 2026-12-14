/* ===== Ô ngày kiểu Việt Nam (ngày/tháng/năm) =====
   Ô ngày có sẵn của trình duyệt đọc theo ngôn ngữ của máy: máy tiếng Anh là tháng/ngày/năm, gõ 01/10/2026 thành 10 tháng 1, năm hay bị kẹt.
   Tự thay mọi input[type=date|datetime-local] bằng ô gõ dd/mm/yyyy (hh:mm); ô gốc vẫn còn (ẩn) nên mã cũ vẫn đọc .value,
   vẫn nhận sự kiện input/change như trước. Nút 📅 mở lịch của ô gốc. Bản sao ở phieu-truc-tuyen/index.html: sửa ở đây thì sửa cả bên đó. */
(function(){
  const hai=n=>String(n).padStart(2,"0");
  const raVN=(v,gio)=>{const m=/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(v||"");return m?m[3]+"/"+m[2]+"/"+m[1]+(gio?" "+(m[4]||"00")+":"+(m[5]||"00"):""):"";};
  /* chuẩn hóa chữ đã gõ: 1/9/26 -> 01/09/2026; trả về null nếu không phải ngày có thật */
  const raISO=(s,gio)=>{const m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})(?:\s+(\d{1,2})[:h](\d{2}))?$/.exec(String(s).trim());if(!m)return null;
    const d=+m[1],t=+m[2],y=m[3].length===2?2000+(+m[3]):+m[3];const dt=new Date(y,t-1,d);
    if(y<1900||dt.getFullYear()!==y||dt.getMonth()!==t-1||dt.getDate()!==d)return null;let r=y+"-"+hai(t)+"-"+hai(d);
    if(gio){const h=m[4]==null?0:+m[4],p=m[5]==null?0:+m[5];if(h>23||p>59)return null;r+="T"+hai(h)+":"+hai(p);}return r;};
  const MO=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
  function boc(o){if(o.__vn||!o.parentNode)return;o.__vn=1;const gio=o.type==="datetime-local";
    const vo=document.createElement("span");vo.className="oNgayVN";
    const t=document.createElement("input");t.type="text";t.className=o.className;t.placeholder=gio?"dd/mm/yyyy hh:mm":"dd/mm/yyyy";
    t.inputMode="numeric";t.autocomplete="off";t.maxLength=gio?16:10;t.title=(o.title?o.title+": ":"")+"gõ ngày/tháng/năm, ví dụ 01/10/2026";
    t.readOnly=o.readOnly;t.disabled=o.disabled;t.value=raVN(MO.get.call(o),gio);
    const b=document.createElement("button");b.type="button";b.className="oNgayLich";b.textContent="📅";b.title="Chọn trên lịch";b.tabIndex=-1;b.disabled=o.disabled||o.readOnly;
    o.parentNode.insertBefore(vo,o);vo.append(t,b,o);o.classList.add("oNgayGoc");o.tabIndex=-1;
    /* mã khác gán .value cho ô gốc thì ô gõ hiện theo */
    Object.defineProperty(o,"value",{configurable:true,get(){return MO.get.call(o);},set(v){MO.set.call(o,v);if(document.activeElement!==t)t.value=raVN(MO.get.call(o),gio);}});
    const ban=()=>{o.dispatchEvent(new Event("input",{bubbles:true}));o.dispatchEvent(new Event("change",{bubbles:true}));};
    const dat=iso=>{if(MO.get.call(o)!==iso){MO.set.call(o,iso);ban();}};
    t.addEventListener("input",e=>{let s=t.value;
      if(e.inputType==="insertText"&&/\d$/.test(s)){/* tự thêm dấu / khi gõ đủ 2 số ngày, 2 số tháng */
        if(/^\d{2}$/.test(s)||/^\d{1,2}\/\d{2}$/.test(s))s+="/";else if(gio&&/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s))s+=" ";else if(gio&&/\s\d{2}$/.test(s))s+=":";
        if(s!==t.value)t.value=s;}
      t.classList.remove("sai");if(!s.trim()){dat("");return;}
      const iso=/\d{4}/.test(s)?raISO(s,gio):null;if(iso)dat(iso);});
    t.addEventListener("blur",()=>{const s=t.value.trim();if(!s){t.classList.remove("sai");return;}const iso=raISO(s,gio);
      if(iso){t.value=raVN(iso,gio);t.classList.remove("sai");dat(iso);}else t.classList.add("sai");});
    t.addEventListener("keydown",e=>{if(e.key==="Enter")t.blur();});
    o.addEventListener("change",()=>{if(document.activeElement!==t){t.value=raVN(MO.get.call(o),gio);t.classList.remove("sai");}});
    b.addEventListener("click",()=>{try{o.showPicker();}catch(e){t.focus();}});}
  const quet=g=>{(g||document).querySelectorAll('input[type=date]:not(.oNgayGoc),input[type=datetime-local]:not(.oNgayGoc)').forEach(boc);};
  const st=document.createElement("style");
  st.textContent=".oNgayVN{position:relative;display:inline-flex;align-items:center;gap:4px;width:100%;min-width:0;vertical-align:middle}"+
    ".oNgayVN>input[type=text]{flex:1;min-width:0;width:auto}.oNgayVN>input.sai{border-color:#C62828!important;background:#FFF5F5}"+
    ".oNgayLich{border:1px solid #CBD5E1;background:#fff;border-radius:8px;padding:0 8px;height:34px;cursor:pointer;font-size:15px;flex:none}.oNgayLich:hover{background:#EEF3FA}"+
    ".oNgayGoc{position:absolute!important;left:0;bottom:0;width:100%!important;height:1px!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;opacity:0;pointer-events:none}";
  const chay=()=>{document.head.appendChild(st);quet();new MutationObserver(ds=>{for(const d of ds)for(const n of d.addedNodes)if(n.nodeType===1){if(n.matches&&n.matches("input[type=date],input[type=datetime-local]"))boc(n);else if(n.querySelector)quet(n);}}).observe(document.body,{childList:true,subtree:true});};
  if(document.body)chay();else document.addEventListener("DOMContentLoaded",chay);
})();
