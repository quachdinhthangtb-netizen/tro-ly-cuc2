/* ===== NÚT "ĐIỀN QLCV" (bookmarklet) =====
   Chạy trên trang qlcv.vksndtc.gov.vn đã đăng nhập. Đọc dữ liệu app chép vào bộ nhớ tạm, điền form, KHÔNG bấm Lưu.
   Tên ô lấy từ trang QLCV anh gửi 25/11/2026: #create-task-form (task_title, task_description, task_expected_output,
   task_priority, task_start_date/task_end_date, task_tags, task_kpi, kpi_level_dropdown, kpi_quantity, task_assignee, task_assigner),
   chi tiết việc: #td-progress-textarea, #task-document-form. */
function NUT_QLCV(){
  const D=async function(){
    const bd=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g," ").trim();
    const bao=(t,ok)=>{let b=document.getElementById("c2kk-bao");if(!b){b=document.createElement("div");b.id="c2kk-bao";b.style.cssText="position:fixed;right:16px;bottom:16px;z-index:999999;max-width:380px;background:#0E2620;color:#fff;font:13px/1.5 system-ui;padding:12px 14px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3);white-space:pre-line";b.onclick=()=>b.remove();document.body.appendChild(b);}b.textContent=t+"\n(bấm vào khung này để tắt)";b.style.borderLeft="5px solid "+(ok?"#3EE09A":"#F2B84B");};
    /* --- Chế độ LẤY DỮ LIỆU: đứng ở danh sách văn bản đến (QLVB) hoặc Công việc của tôi (QLCV) --- */
    const hien=el=>el&&el.offsetParent;
    const chepRa=async(o,tb)=>{const s=JSON.stringify(o);try{await navigator.clipboard.writeText(s);bao(tb+"\nĐã chép. Sang app, bấm “Dán dữ liệu từ QLVB, QLCV”.",true);}
      catch(e){const t=document.createElement("textarea");t.value=s;t.style.cssText="position:fixed;left:16px;bottom:16px;width:360px;height:90px;z-index:999999";document.body.appendChild(t);t.select();
        try{document.execCommand("copy");bao(tb+"\nĐã chép. Sang app, bấm “Dán dữ liệu từ QLVB, QLCV”.",true);t.remove();}catch(_){bao(tb+"\nBấm Ctrl+C để chép đoạn đang bôi đen ở góc trái.");}}};
    if(!hien(document.getElementById("create-task-form"))&&!hien(document.getElementById("td-progress-textarea"))){
      const vb=[...document.querySelectorAll('#dt_basic tr[id^="vb_"]')];
      if(vb.length){const h=[...document.querySelectorAll('#dt_basic tr')].find(t=>/Trích yếu/.test(t.innerText)&&t.cells.length>20);const cot={};
        [...h.cells].forEach((c,i)=>{const k=c.innerText.trim();if(k&&!(k in cot))cot[k]=i;});
        const o=(r,k)=>{const c=r.cells[cot[k]];return c?c.innerText.trim().replace(/\s+/g," "):"";};let boMat=0;
        const rows=vb.filter(r=>{const m=(r.getAttribute("do_mat")||"Thường").trim();if(m&&m!=="Thường"){boMat++;return false;}return true;}).map(r=>({id:r.id,soDen:o(r,"Số đến"),soKH:r.getAttribute("so_ky_hieu")||o(r,"Số ký hiệu"),trichYeu:r.getAttribute("trich_yeu")||o(r,"Trích yếu"),
          loai:o(r,"Loại văn bản"),ngayVB:r.getAttribute("ngay_van_ban")||o(r,"Ngày văn bản"),ngayDen:r.getAttribute("ngay_den")||o(r,"Ngày đến"),han:o(r,"Hạn xử lý"),donVi:r.getAttribute("don_vi_ban_hanh")||o(r,"Đơn vị ban hành"),
          doKhan:r.getAttribute("do_khan")||o(r,"Độ khẩn"),vai:o(r,"Vai trò"),trangThai:o(r,"Trạng thái xử lý")}));
        await chepRa({c2:"C2DL",nguon:"qlvb",at:Date.now(),rows},"Lấy "+rows.length+" văn bản đến trên trang này"+(boMat?" (bỏ qua "+boMat+" văn bản mật)":"")+".");return;}
      let tr=document.querySelectorAll("tr.task-row[data-task-id]");
      if(tr.length){for(let i=0;i<15;i++){const b=[...document.querySelectorAll("button,a")].find(x=>/^Tải thêm/.test(x.innerText.trim())&&x.offsetParent);if(!b)break;b.click();await new Promise(r=>setTimeout(r,1200));}
        tr=[...document.querySelectorAll("tr.task-row[data-task-id]")];const t=(r,c)=>{const e=r.querySelector(c);return e?e.innerText.trim().replace(/\s+/g," "):"";};
        const rows=tr.map(r=>{const kg=r.querySelector(".myt-context-cell"),ln=kg?kg.innerText.split("\n").map(x=>x.trim()).filter(Boolean):[];const st=t(r,".myt-status-cell");const dl=t(r,".myt-deadline-cell");
          return {id:r.getAttribute("data-task-id"),title:t(r,".task-title-cell"),khongGian:ln[0]||"",bang:ln[1]||"",nguoiGiao:t(r,".myt-person-cell").replace(/^[A-ZĐ]{1,4}\s+/,""),trangThai:st.replace(/\s*\d+%$/,""),tienDo:(st.match(/(\d+)%/)||[])[1]||"",han:(dl.match(/\d{2}\/\d{2}\/\d{4}/)||[""])[0]};});
        await chepRa({c2:"C2DL",nguon:"qlcv",at:Date.now(),rows},"Lấy "+rows.length+" công việc của anh trên QLCV.");return;}
    }
    let s="";try{s=await navigator.clipboard.readText();}catch(e){}
    if(!/C2KK/.test(s))s=prompt("Dán dữ liệu kê khai đã chép từ app (Ctrl+V):")||"";
    let d;try{d=JSON.parse(s);}catch(e){}
    if(!d||d.c2!=="C2KK"){bao("Chưa có dữ liệu kê khai. Mở app, bấm “Chép để điền QLCV” rồi bấm lại nút này.");return;}
    const ev=e=>["input","change","blur"].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));
    const dat=(id,v)=>{const e=document.getElementById(id);if(!e||v==null)return false;e.value=v;ev(e);return true;};
    const cho=ms=>new Promise(r=>setTimeout(r,ms));
    async function tsChon(id,chu){const e=document.getElementById(id);if(!e||!chu)return false;const ts=e.tomselect;const k=bd(chu);
      const tim=()=>{const o=ts?Object.values(ts.options):[...e.options].map(x=>({value:x.value,text:x.textContent}));const txt=x=>bd(x.text||x.name||x.label||x.title||"");
        return o.find(x=>txt(x)===k)||o.find(x=>txt(x).includes(k))||o.find(x=>k.includes(txt(x))&&txt(x).length>8);};
      let x=tim();
      if(!x&&ts){ts.focus();ts.setTextboxValue(chu.slice(0,40));ts.refreshOptions(true);if(ts.load)try{ts.load(chu.slice(0,40));}catch(_){}
        for(let i=0;i<20&&!x;i++){await cho(250);x=tim();}}
      if(!x)return false;if(ts){ts.setValue(x.value);ts.blur();}else{e.value=x.value;ev(e);}return true;}
    const ok=[],thieu=[];const ghi=(c,ten)=>(c?ok:thieu).push(ten);
    if(d.loai==="tiendo"){
      const t=document.getElementById("td-progress-textarea");
      if(!t){bao("Mở chi tiết công việc cần báo cáo trên QLCV trước, rồi bấm lại nút này.");return;}
      t.value=d.noiDung;ev(t);t.scrollIntoView({block:"center"});
      const f=document.querySelector("#task-document-form input[type=file]");if(f){f.closest("form").style.outline="3px solid #F2B84B";}
      bao("Đã điền nội dung báo cáo hoàn thành.\nTài liệu chứng minh: anh chọn tệp ở khung tài liệu (viền vàng): "+(d.tep||[]).join(", ")+"\nKiểm tra lại rồi tự bấm Lưu/Gửi.",true);return;}
    const f=document.getElementById("create-task-form");
    if(!f||!f.offsetParent){bao("Mở hộp “Tạo công việc” trên đúng bảng của phòng trước, rồi bấm lại nút này.");return;}
    ghi(dat("task_title",d.title),"Tên công việc");
    ghi(dat("task_description",d.description),"Mô tả");
    ghi(dat("task_expected_output",d.expected_output),"Kết quả đầu ra kỳ vọng");
    const p=document.getElementById("task_priority");if(p){if(p.tomselect)p.tomselect.setValue(d.priority);else{p.value=d.priority;ev(p);}ghi(true,"Độ ưu tiên");}
    for(const [id,v] of [["task_start_date",d.start],["task_end_date",d.end]]){const h=document.getElementById(id);if(!h)continue;
      const [y,m,n]=v.split("-");const vis=h.parentElement.querySelector('input[placeholder="dd/mm/yyyy"]')||h.nextElementSibling;
      if(vis&&vis._flatpickr)vis._flatpickr.setDate(n+"/"+m+"/"+y,true,"d/m/Y");else{h.value=v;ev(h);if(vis){vis.value=n+"/"+m+"/"+y;ev(vis);}}ghi(true,id==="task_start_date"?"Ngày bắt đầu":"Ngày kết thúc");}
    if(d.tags){const t=document.getElementById("task_tags");if(t&&t.__tagify)t.__tagify.addTags(d.tags.split(/\s+/));else dat("task_tags",d.tags);}
    ghi(await tsChon("task_kpi",d.kpi),"KPI “"+d.kpi+"”");
    const lv=document.getElementById("kpi_level_dropdown");if(lv&&d.kpi_level){lv.value=d.kpi_level;ev(lv);dat("kpi_level_input",d.kpi_level);ghi(true,"Mức độ "+d.kpi_level);}
    if(d.kpi_quantity)ghi(dat("kpi_quantity",d.kpi_quantity),"Số lượng");
    if(d.chuTri)ghi(await tsChon("task_assignee",d.chuTri),"Người chủ trì "+d.chuTri);
    if(d.nguoiGiao)ghi(await tsChon("task_assigner",d.nguoiGiao),"Người giao "+d.nguoiGiao);
    bao("Đã điền: "+ok.join(", ")+(thieu.length?"\nCần anh chọn tay: "+thieu.join(", "):"")+"\nTệp đính kèm: "+(d.tep||[]).join(", ")+"\nKiểm tra lại rồi tự bấm “Tạo công việc”.",!thieu.length);
  };
  return "javascript:("+encodeURIComponent(D.toString())+")()";
}

/* ===== DỮ LIỆU KÊ KHAI TỪ MỘT VĂN BẢN ===== */
function keKhai(v){const k=v.kq||{},d=v.dx||{},m=CFG.mang.find(x=>x.id===(v.pl||{}).mang)||{};
  const ty=k.trichYeu||"xử lý văn bản",ph=(v.pl||{}).vai==="PH";
  const han=d.han||congLV(homNay(),CFG.hanMacDinh),ngGap=demLV(homNay(),han)<=2;
  return {c2:"C2KK",loai:"tao",
    title:(ph?"Phối hợp: ":"")+ty.charAt(0).toUpperCase()+ty.slice(1)+" ("+(k.so||v.so)+")",
    description:"Văn bản đến số "+(k.so||v.so)+(k.ngay?" ngày "+ngayVN(k.ngay):"")+" của "+v.coQuan+" về việc "+ty.charAt(0).toLowerCase()+ty.slice(1)+".\n"+(k.tomTat||[]).slice(1).map(x=>"- "+x).join("\n")+(d.loiGiao?"\nÝ kiến giao việc: "+d.loiGiao:""),
    expected_output:ph?"Văn bản ý kiến phối hợp gửi "+v.coQuan+" trước ngày "+ngayVN(han)+".":"Dự thảo công văn phúc đáp "+v.coQuan+" trình lãnh đạo Cục ký, phát hành trước ngày "+ngayVN(han)+".",
    priority:(v.khan||k.khan)?"urgent":ngGap?"high":"medium",start:homNay(),end:han,
    tags:"#"+bd2(m.ten||"cong_tac").replace(/[^a-z0-9]+/g,"_"),
    kpi:m.kpiQLCV||"",kpi_level:m.mucDo||"M2",kpi_quantity:1,
    chuTri:d.chuTri?ND(d.chuTri).ten:"",nguoiGiao:CFG.truongPhong.ten,tep:v.tep};}
function demLV(a,b){let n=0;const x=new Date(a+"T00:00"),y=new Date(b+"T00:00");for(let d=new Date(x);d<y;d.setDate(d.getDate()+1)){const e=new Date(d);e.setDate(e.getDate()+1);if(laNgayLV(e))n++;}return n;}
const bd2=s=>boDau(s).replace(/\s+/g,"_");
function chep(obj,thongBao){const s=JSON.stringify(obj);
  const xong=()=>bao(thongBao||"Đã chép. Mở QLCV và bấm nút “Cục 2” trên thanh dấu trang.");
  if(navigator.clipboard&&window.isSecureContext!==false)navigator.clipboard.writeText(s).then(xong,()=>chepCu(s,xong));else chepCu(s,xong);}
function chepCu(s,xong){const a=document.createElement("textarea");a.value=s;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");xong();}catch(e){prompt("Chép đoạn này (Ctrl+C):",s);}a.remove();}

/* Ngăn kê khai trong chi tiết văn bản */
function veKeKhai(id){const v=DB.vbs.find(x=>x.id===id),o=keKhai(v);
  const r=(a,b)=>'<div class="'+(String(b).length>60?"rong":"")+'"><small>'+a+'</small>'+es(b||"—")+'</div>';
  $("ngan").innerHTML='<div class="d"><div><span class="ma">'+v.id+'</span><h2 style="margin-top:6px">Kê khai công việc trên QLCV</h2></div><div class="r"><button class="btn sm" onclick="xemVB(\''+id+'\')">← Văn bản</button><button class="btn sm" onclick="dongNgan()">✕</button></div></div><div class="t">'+
    '<div class="the kv">'+r("Tên công việc",o.title)+r("Độ ưu tiên",{urgent:"Khẩn cấp",high:"Cao",medium:"Trung bình"}[o.priority])+r("Bắt đầu",ngayVN(o.start))+r("Kết thúc",ngayVN(o.end))+r("Người chủ trì",o.chuTri)+r("Người giao việc",o.nguoiGiao)+
      r("Nhiệm vụ KPI",o.kpi||"(chưa khớp tên KPI trên QLCV: anh nhập ở trang Cấu hình)")+r("Mức độ · Số lượng",o.kpi_level+" · "+o.kpi_quantity)+r("Hashtag",o.tags)+'<div class="rong"><small>Mô tả</small>'+es(o.description)+'</div><div class="rong"><small>Kết quả đầu ra kỳ vọng</small>'+es(o.expected_output)+'</div>'+r("Tệp đính kèm (anh tự chọn tệp)",o.tep.join(", "))+'</div>'+
    '<div class="the"><div class="tt">Cách điền</div><ol class="tomtat"><li>Bấm “Chép để điền QLCV” bên dưới.</li><li>Trên QLCV, mở bảng của phòng, bấm tạo công việc mới.</li><li>Bấm nút <b>Cục 2</b> trên thanh dấu trang Chrome (cài một lần ở trang Cấu hình).</li><li>Xem lại, chọn tệp đính kèm, rồi anh tự bấm “Tạo công việc”.</li></ol>'+
    '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn pri" onclick="chep(keKhai(DB.vbs.find(x=>x.id===\''+id+'\')))">📋 Chép để điền QLCV</button></div></div>'+
    '<div class="the"><div class="tt">Khi đã trình phúc đáp trên VBĐH</div><div class="form"><div><label>Số văn bản phúc đáp</label><input class="inp" id="pd_so" placeholder="VD: 215/C2-VP"></div><div><label>Ngày</label><input class="inp" type="date" id="pd_ngay" value="'+homNay()+'"></div><div class="rong"><label>Tệp chứng minh (tên tệp để nhắc)</label><input class="inp" id="pd_tep" value="'+es(v.tep.concat(["Cong-van-phuc-dap.pdf"]).join(", "))+'"></div></div>'+
    '<div style="margin-top:10px"><button class="btn" onclick="chepTienDo(\''+id+'\')">📋 Chép báo cáo hoàn thành</button></div><div class="goiy">Mở chi tiết công việc trên QLCV rồi bấm nút Cục 2: máy điền nội dung báo cáo, tô viền vàng khung tải tài liệu để anh chọn tệp.</div></div></div>';
  $("nen").classList.remove("an");$("ngan").classList.remove("an");}
function chepTienDo(id){const v=DB.vbs.find(x=>x.id===id),k=v.kq||{},so=$("pd_so").value.trim();
  if(!so){bao("Nhập số văn bản phúc đáp");return;}
  chep({c2:"C2KK",loai:"tiendo",tep:$("pd_tep").value.split(/,\s*/),noiDung:"Đã hoàn thành. Đã trình, phát hành Công văn số "+so+" ngày "+ngayVN($("pd_ngay").value)+" phúc đáp Văn bản số "+(k.so||v.so)+" của "+v.coQuan+" về việc "+(k.trichYeu||"")+". Tài liệu kèm theo: văn bản đến và công văn phúc đáp."},"Đã chép báo cáo hoàn thành. Mở chi tiết công việc trên QLCV rồi bấm nút Cục 2.");
  v.phucDap={so,ngay:$("pd_ngay").value};luu();}
