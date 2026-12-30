/* ===== Cầu nối chung (tiện ích 2.0 trở lên) =====
   Tiện ích chỉ chuyển lệnh ĐỌC tới QLVB/QLCV và luôn bỏ văn bản mật trước khi trả về.
   Cách lấy, cách phân tích dữ liệu nằm ở đây (trên web): sửa cách đọc thì chỉ cần cập nhật web, không phải cài lại tiện ích. */
const CAU2={
  /* 2.2: thành viên phòng trên QLCV: không gian làm việc của phòng (trong thanh bên), lọc người cùng đơn vị với tài khoản đang đăng nhập */
  qlcv_thanhvien:async()=>{const h=await goiNoi("qlcv_lay",{ds:["/my-tasks/"]},60000);const k0=(h.kq||[])[0]||{};if(k0.loi)throw new Error(k0.loi);
    const d=new DOMParser().parseFromString(String(k0.kq||""),"text/html");const kg=new Map();
    d.querySelectorAll('a[href*="/workspace/?id="]').forEach(a=>{const m=(a.getAttribute("href")||"").match(/id=([0-9a-f-]{36})/);if(m&&!kg.has(m[1]))kg.set(m[1],a.textContent.replace(/\s+/g," ").trim());});
    if(!kg.size)return {loi:"Không thấy không gian làm việc nào trên QLCV"};const ids=[...kg.keys()].slice(0,12);
    const r=await goiNoi("qlcv_lay",{ds:ids.map(x=>"/api/v1/workspaces/"+x+"/members/"),song:6},90000);let tot=null;
    (r.kq||[]).forEach((k,i)=>{if(k.loi||!k.json)return;const j=k.kq||{},L=j.members||[],toi=L.find(m=>m.user_id===j.current_user_id);if(!toi||!toi.organization_name)return;
      const cung=L.filter(m=>m.organization_name===toi.organization_name&&m.is_active!==false&&m.username!=="admin");const ten=kg.get(ids[i])||"";
      const diem=cung.length*10+(/^phòng|^tổ|^văn phòng|^trung tâm/i.test(ten)?5:0)-(L.length-cung.length)*0.1;if(cung.length>=2&&(!tot||diem>tot.diem))tot={diem,kg:ten,donVi:toi.organization_name,toi:toi.full_name,ds:cung};});
    if(!tot)return {loi:"Không tìm được không gian làm việc của phòng trên QLCV"};
    return {kg:tot.kg,donVi:tot.donVi,toi:tot.toi,ds:tot.ds.map(m=>({ten:m.full_name||m.username,user:m.username||"",vai:m.role_display||""}))};},
  /* danh sách đơn vị, cán bộ được chuyển xử lý (QLVB trả theo quyền tài khoản đang đăng nhập: Trưởng phòng thấy người trong phòng) */
  qlvb_nguoinhan:async()=>{const r=await goiNoi("qlvb_goi",{lenh:[{o:"NEORemoting",m:"getRSet",cmd:'qlvb.van_ban_den.sf_getListChuyenTiepV1("100","1","true")'}]},40000);
    const k=(r.kq||[])[0]||{};if(k.loi)throw new Error(k.loi);let L=[];try{L=typeof k.kq==="string"?JSON.parse(k.kq||"[]"):(k.kq||[]);}catch(e){return {loi:"Không đọc được danh sách người nhận trên QLVB"};}
    const dv={};L.forEach(x=>{if(/^U\d+$/.test(String(x.id)))dv[x.id]=x.name||"";});
    return {ds:L.filter(x=>x.id&&!/^U\d+$/.test(String(x.id))).map(x=>({id:String(x.id),ten:x.name||String(x.id),donVi:dv[x.parent_id]||"",vai:String(x.role_type||"")}))};},
  async qlvb_ds(a){const T0=Date.now();
    /* mẫu lệnh danh sách: nhớ trên web. Tab QLVB chạy nền bị Chrome hãm đồng hồ (chờ tới ~1 phút), nên chỉ hỏi lại tab khi chưa có mẫu hoặc mẫu cũ hỏng */
    let m=null;try{m=JSON.parse(localStorage.getItem("c2_mauQLVB")||"null");}catch(e){}
    if(!m||!m.mau||!m.cot||!m.cot.length||a._moiMau){m=await goiNoi("qlvb_mau",{},90000);if(!m||!m.mau)throw new Error("chưa có mẫu lệnh");try{localStorage.setItem("c2_mauQLVB",JSON.stringify(m));}catch(e){}}
    else if(!a._daThu){try{const r=await CAU2.qlvb_ds(Object.assign({},a,{_daThu:1,_nho:m}));if(r.rows.length+r.boMat>0)return r;}catch(e){if(e.message==="HET_GIO")throw e;}return CAU2.qlvb_ds(Object.assign({},a,{_moiMau:1}));}
    if(a._nho)m=a._nho;
    const N=100,cot={};(m.cot||[]).forEach((k,i)=>{if(k&&!(k in cot))cot[k]=i;});const loc=m.loc||"";
    const mk=p=>m.mau.replace(/^([^(]*\(")\d+(",")\d+/,"$1"+p+"$2"+N);
    const tach=x=>{const tp=document.createElement("template");tp.innerHTML=String(x||"").replace(/<script[\s\S]*?<\/script>/gi,"");return tp.content;};
    const txt=c=>c?(c.textContent||"").trim().replace(/\s+/g," "):"";
    const rows=[],gap={};let boMat=0,tong=0,het=false,p=1;
    while(!het&&p<=60){const lo=[p,p+1,p+2,p+3,p+4,p+5];const r=await goiNoi("qlvb_goi",{lenh:lo.map(x=>({o:"DataRemoting",m:"getDoc",cmd:mk(x)}))},40000);
      for(const k of (r.kq||[])){if(k.loi)throw new Error(k.loi);boMat+=k.boMat||0;const c=tach(k.kq);const ds=[...c.querySelectorAll('tr[id^="vb_"]')];const g0=tong;
        ds.forEach((tr,i)=>{if(gap[tr.id])return;gap[tr.id]=1;const md=(tr.getAttribute("do_mat")||"Thường").trim();if(md&&md!=="Thường"){boMat++;return;}
          const o=key=>txt(tr.cells[cot[key]]);const oc=[...tr.cells].map(c=>c.getAttribute("onclick")||"").find(x=>/showDocDetail/.test(x))||"";
          rows.push({moLenh:oc,vt:{loc,trang:Math.floor((g0+i)/N)+1,coTrang:N},id:tr.id,soDen:o("Số đến"),soKH:tr.getAttribute("so_ky_hieu")||o("Số ký hiệu"),trichYeu:tr.getAttribute("trich_yeu")||o("Trích yếu"),
            loai:o("Loại văn bản"),ngayVB:tr.getAttribute("ngay_van_ban")||o("Ngày văn bản"),ngayDen:tr.getAttribute("ngay_den")||o("Ngày đến"),han:o("Hạn xử lý"),donVi:tr.getAttribute("don_vi_ban_hanh")||o("Đơn vị ban hành"),
            doKhan:tr.getAttribute("do_khan")||o("Độ khẩn"),doMat:"Thường",vai:o("Vai trò")||tr.getAttribute("role_type_code")||"",trangThai:o("Trạng thái xử lý"),xlc:o("XLC"),thamMuu:o("Nội dung tham mưu"),flyid:tr.getAttribute("flyid")||String(tr.id).replace(/^vb_/,"")});});
        tong+=ds.length+(k.boMat||0);if(ds.length+(k.boMat||0)<N){het=true;break;}}
      p+=6;}
    return {rows,boMat,soTrang:Math.ceil(tong/N)||1,conNua:false,daBiet:false,loc,cach:"cau-noi-chung",tg:{tongMs:Date.now()-T0}};},
  async qlvb_luong(a){const id=String((a&&(a.flyid||a.id))||"").replace(/\D/g,"");if(!id)return {loi:"Thiếu mã văn bản"};
    const r=await goiNoi("qlvb_goi",{lenh:[{o:"NEORemoting",m:"getRSet",cmd:'qlvb.van_ban_den.getListActLog("'+id+'")'}]},30000);const k=(r.kq||[])[0]||{};if(k.loi)throw new Error(k.loi);
    let L=[];try{L=typeof k.kq==="string"?JSON.parse(k.kq||"[]"):(k.kq||[]);}catch(e){return {loi:"Không đọc được luồng"};}
    /* chẩn đoán: chỉ ghi TÊN các trường (không ghi giá trị) để biết QLVB có trường người nhận, ý kiến hay không */
    if(L[0]&&!window.__c2LuongKhoa){window.__c2LuongKhoa=1;console.log("[C2] luồng QLVB, các trường: "+Object.keys(L[0]).join(", "));}
    return {luong:L.map(x=>({luc:x.updated_date||"",nguoi:x.full_name||x.updated_by||"",thaoTac:x.action||""}))};},
  async _qlcv(ds,song){const r=await goiNoi("qlcv_lay",{ds,song},120000);return (r.kq||[]).map(k=>{if(k.loi)throw new Error(k.loi);return k;});},
  async _dsDV(mau,boCuc){const [k]=await CAU2._qlcv(["/reports/statistics/"]);const d=new DOMParser().parseFromString(String(k.kq||""),"text/html");
    const org=d.querySelector("#reportFilterForm [name=organization]");if(!org)return null;const re=new RegExp(mau,"i");
    return [...org.options].filter(o=>re.test(o.text)&&!(boCuc&&/\(Cục 2\)$/.test(o.text.trim()))).map(o=>({id:o.value,ten:o.text.trim()}));},
  async qlcv_thongke(a){const dv=await CAU2._dsDV(a.mau||"Cục 2\\)|Văn phòng - Cục 2|Phòng Thống kê và Quản lý án|Phòng Cơ yếu|Phòng Công nghệ thông tin|Trung tâm Công nghệ và Dữ liệu số|Tổ quản lý án");
    if(!dv)return {loi:"Không thấy trang Báo cáo thống kê trên QLCV."};const q=new URLSearchParams();dv.forEach(x=>q.append("organization",x.id));q.set("start_date",a.tu);q.set("end_date",a.den);
    const [k]=await CAU2._qlcv(["/reports/statistics/?"+q]);const d=new DOMParser().parseFromString(String(k.kq||""),"text/html");
    const t=[...d.querySelectorAll("table")].find(x=>/Tổng công việc/.test(x.textContent));const so=s=>+String(s||"0").replace(/\./g,"").replace(",",".")||0;
    const rows=t?[...t.querySelectorAll("tbody tr")].map(r=>[...r.cells].map(c=>c.textContent.trim())).filter(c=>c.length>=5).map(c=>({donVi:c[0],tong:so(c[1]),xong:so(c[2]),dang:so(c[3]),qua:so(c[4])})):[];
    return {rows,tu:a.tu,den:a.den};},
  async qlcv_tonghop(a){const T0=Date.now();const dsDV=await CAU2._dsDV(a.mau||"Văn phòng - Cục 2|Phòng Thống kê và Quản lý án|Phòng Cơ yếu|Phòng Công nghệ thông tin|Trung tâm Công nghệ và Dữ liệu số|Tổ quản lý án",!a.gopVao);
    if(!dsDV)return {loi:"Không thấy trang Báo cáo thống kê trên QLCV."};
    const url=dv=>{const q=new URLSearchParams({draw:"1",start:"0",length:"2000",task_level:"",period_mode:""});q.append("organization",dv.id);q.set("start_date",a.tu);q.set("end_date",a.den);return "/api/reports-tasks/?"+q;};
    const kq=await goiNoi("qlcv_lay",{ds:dsDV.map(url).concat(["/approvals/"]),song:8},120000);const L=kq.kq||[];
    const dv=dsDV.map((x,i)=>{const k=L[i]||{};if(k.loi||!k.json)return {donVi:x.ten,ds:[],loi:k.loi||"QLCV trả về không đúng dạng"};
      return {donVi:x.ten,ds:((k.kq||{}).data||[]).map(x=>({id:x.id,title:x.title,ma:(x.status||{}).code||"",tt:(x.status||{}).label||"",td:+((x.progress||{}).value||0),tam:!!(x.category&&x.category.is_focus),loai:(x.category||{}).name||"",nguoi:(x.person||{}).name||"",han:((x.end_date||{}).day)||"",qua:!!((x.status||{}).is_overdue||(x.progress||{}).is_overdue),xong:!!(x.status||{}).is_completed}))};});
    const giaHan=[];try{const k=L[dsDV.length]||{};const d=new DOMParser().parseFromString(String(k.kq||""),"text/html");
      [...d.querySelectorAll("[id]")].filter(e=>/gia[-_]?han|extension/i.test(e.id)).forEach(v=>v.querySelectorAll('a[href*="/tasks/"]').forEach(x=>{const m=x.getAttribute("href").match(/\/tasks\/([0-9a-f-]{36})/);if(m&&!giaHan.includes(m[1]))giaHan.push(m[1]);}));}catch(e){}
    const hang=dv.flatMap(x=>x.ds).slice(0,1500);
    for(let i=0;i<hang.length;i+=200){const lo=hang.slice(i,i+200);const r=await goiNoi("qlcv_lay",{ds:lo.map(c=>"/api/v1/tasks/"+c.id+"/"),song:10},180000);
      (r.kq||[]).forEach((k,j)=>{const j2=(k&&k.json&&k.kq)||{};lo[j].kpi=+j2.kpi_actual_points||0;lo[j].kpiMuc=j2.kpi_level||"";lo[j].kpiTen=(j2.task_kpi_detail||{}).name||"";
        const ch=chuaCV(j2);lo[j].bang=ch.bang;lo[j].cha=ch.cha;lo[j].kg=ch.kg;lo[j].cot=ch.cot;if(!lo[j].nguoi)lo[j].nguoi=ch.nguoi;if(/kế hoạch trọng tâm/i.test(ch.bang))lo[j].tam=true;});}
    /* báo cáo một phòng: việc ở không gian Cục 2 (bảng Kế hoạch trọng tâm, mỗi cột một phòng) được tính cho đơn vị Cục.
       Gộp vào phòng những việc nằm ở cột mang tên phòng, hoặc việc trong kế hoạch trọng tâm do người của phòng thực hiện. */
    if(a.gopVao){const ten=[].concat(a.gopVao).map(t=>String(t).toLowerCase().trim()),laPhong=t=>{t=String(t||"").toLowerCase().trim();return !!t&&ten.some(x=>x===t||x.includes(t)&&t.length>5||t.includes(x));};
      const dich=dv.find(x=>laPhong(x.donVi))||{donVi:[].concat(a.gopVao)[0],ds:[]};const ng=new Set(dich.ds.map(c=>c.nguoi).filter(Boolean)),co=new Set(dich.ds.map(c=>c.id));
      dv.filter(x=>x!==dich).forEach(x=>x.ds.forEach(c=>{if(co.has(c.id))return;const kh=/kế hoạch trọng tâm/i.test(c.bang||"");
        if(laPhong(c.cot)||(kh&&ng.has(c.nguoi))){if(kh)c.tam=true;dich.ds.push(c);co.add(c.id);}}));
      dv.splice(0,dv.length,dich);}
    dv.forEach(x=>{x.kpi=Math.round(x.ds.reduce((s,c)=>s+(c.kpi||0),0)*10)/10;x.ds.forEach(c=>{c.giaHan=giaHan.includes(c.id);});});
    return {dv,giaHan,tu:a.tu,den:a.den,ms:Date.now()-T0,cach:"cau-noi-chung"};}};
/* bảng, không gian, cột (thường là tên phòng) của một công việc: QLCV đặt tên trường khác nhau tùy bản, nên dò theo tên trường */
function chuaCV(j){const kq={bang:"",kg:"",cot:"",nguoi:"",cha:""};const ten=o=>o==null?"":typeof o==="string"?o:typeof o==="object"?String(o.name||o.title||o.full_name||o.label||""):"";
  const di=(o,sau)=>{if(!o||typeof o!=="object"||sau>3)return;for(const k in o){const v=o[k],n=ten(v).trim();
      if(n&&!kq.bang&&/^(board|board_name|bang)$/i.test(k))kq.bang=n;else if(n&&!kq.kg&&/^(workspace|workspace_name|space|project)$/i.test(k))kq.kg=n;
      else if(n&&!kq.cot&&/^(column|column_name|list|stage|group|section)$/i.test(k))kq.cot=n;else if(n&&!kq.nguoi&&/^(assignee|person|owner|executor)$/i.test(k))kq.nguoi=n;else if(n&&!kq.cha&&sau===0&&/^(parent|parent_task|parent_name|parent_title)$/i.test(k))kq.cha=n;
      if(v&&typeof v==="object")di(v,sau+1);}};di(j,0);return kq;}
function soPB(s){return String(s||"0").split(".").map(x=>+x||0).reduce((a,x,i)=>a+x*Math.pow(1000,2-i),0);}
/* tiện ích 2.0 trở lên: dùng cách đọc trên web; lỗi thì quay về cách cũ có sẵn trong tiện ích */
async function thaoTacCau(op,args,thoiGian){if(NOI.co&&soPB(NOI.phienBan)>=soPB("2.0.0")&&CAU2[op]&&op[0]!=="_"){try{return await CAU2[op](args||{});}catch(e){if(/đăng nhập/i.test(e.message||""))throw e;if(e.message==="HET_GIO"&&/^qlvb/.test(op)){throw new Error(NOI.ungDung?"QLVB không trả lời. Anh vào menu Đăng nhập › Mở QLVB, bấm F5 trong cửa sổ đó (hoặc đăng nhập lại) rồi lấy lại.":soPB(NOI.phienBan)<soPB("2.1.0")?"Tab QLVB chạy nền để quá lâu nên QLVB không trả lời. Anh cập nhật tiện ích Cục 2 bản 2.1 (tự tải lại tab), hoặc mở tab QLVB đang ghim, bấm F5 rồi lấy lại.":"QLVB không trả lời. Anh kiểm tra mạng nội bộ hoặc đăng nhập lại QLVB rồi lấy lại.");}
    console.warn("[C2] cầu nối chung lỗi, dùng cách cũ:",op,e);}}
  return null;}
