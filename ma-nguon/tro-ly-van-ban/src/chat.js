/* ===== HỎI ĐÁP (chatbot) =====
   Nút "Hỏi trợ lý" góc dưới bên phải. Trả lời NGAY TRÊN MÁY từ dữ liệu đã đồng bộ (không gửi đi đâu):
   việc hôm nay, quá hạn, sắp hạn, hạn theo ngày / tuần, tồn cũ, việc QLCV, phiếu, báo cáo, tìm công văn theo số hoặc từ khóa.
   Câu hỏi tự do: chỉ khi người dùng đã bật AI ở Cấu hình. Gửi câu hỏi kèm danh sách văn bản liên quan (số, trích yếu, nơi gửi, hạn,
   vai trò; không gửi nội dung văn bản). AI ngoài Ngành: hiện đúng đoạn chữ sẽ gửi, bấm "Gửi" mới đi (goiAI). Văn bản mật không có trong dữ liệu. */
const CHAT={mo:false,ds:[],dang:false};
const CHAT_GOI=["Hôm nay cần làm gì?","Công văn quá hạn","Hạn tuần này","Công văn xử lý chính","Việc QLCV sắp hạn","Tồn cũ"];
function chatNut(){if($("chatNut"))return;const b=document.createElement("button");b.id="chatNut";b.className="chatNut";b.title="Hỏi trợ lý";b.innerHTML="💬 <span>Hỏi trợ lý</span>";
  b.onclick=()=>{CHAT.mo=!CHAT.mo;chatVe();if(CHAT.mo)setTimeout(()=>{const o=$("chatO");if(o)o.focus();},50);};document.body.appendChild(b);
  const k=document.createElement("div");k.id="chatKhung";k.className="chatKhung";document.body.appendChild(k);
  if(!CHAT.ds.length)CHAT.ds.push({ai:1,h:'Chào '+es((CFG.toi&&CFG.toi.ten)||"bạn")+'. Tôi trả lời từ dữ liệu QLVB, QLCV đã đồng bộ trên máy: việc hôm nay, quá hạn, hạn theo ngày, tìm công văn theo số hoặc từ khóa. Bấm một câu gợi ý hoặc gõ câu hỏi.'});}
function chatVe(){const k=$("chatKhung");if(!k)return;k.classList.toggle("mo",CHAT.mo);$("chatNut").classList.toggle("on",CHAT.mo);if(!CHAT.mo)return;
  k.innerHTML='<div class="chatDau"><b>Hỏi trợ lý</b><small>'+(typeof AI_CO==="function"&&AI_CO()?"Trên máy · AI: "+es(AI_TEN()):"Trả lời trên máy · AI đang tắt")+'</small><button onclick="CHAT.mo=false;chatVe()" title="Đóng">✕</button></div>'+
    '<div class="chatDs" id="chatDs">'+CHAT.ds.map(m=>'<div class="chatM '+(m.ai?"ai":"toi")+'">'+m.h+'</div>').join("")+(CHAT.dang?'<div class="chatM ai dang">Đang hỏi AI…</div>':"")+'</div>'+
    '<div class="chatGoi">'+CHAT_GOI.map(c=>'<button onclick="chatHoi(\''+c+'\')">'+c+'</button>').join("")+'</div>'+
    '<div class="chatNhap"><input id="chatO" class="inp" placeholder="Gõ câu hỏi, ví dụ: công văn của Bộ Công an hạn tuần này" onkeydown="if(event.key===\'Enter\')chatHoi(this.value)"><button class="btn pri" onclick="chatHoi($(\'chatO\').value)">Hỏi</button></div>';
  const d=$("chatDs");d.scrollTop=d.scrollHeight;}
function chatHoi(q){q=String(q||"").trim();if(!q)return;CHAT.ds.push({h:es(q)});CHAT.ds.push({ai:1,h:chatTraLoi(q)});chatVe();const o=$("chatO");if(o)o.focus();}
/* một dòng việc bấm được */
function chatDong(x){return '<button class="chatViec" style="--m:'+(HN_MUC[x.muc]||"#6B7A90")+'" onclick="'+x.mo+'"><b>'+es(x.so)+'</b> '+es(String(x.tieu||x.ty||"").slice(0,90))+'<small>'+es(x.ly?hnHoa(x.ly)+" · ":"")+es(x.phu||"")+'</small></button>';}
function chatDsViec(tieu,a,toi){toi=toi||8;return tieu+(a.length?'<div class="chatDsV">'+a.slice(0,toi).map(chatDong).join("")+'</div>'+(a.length>toi?'<small>… và '+(a.length-toi)+' việc nữa. Xem đủ ở Trang chủ.</small>':""):"");}
function chatNgay(n){const m=n.match(/(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?/);if(!m)return "";const y=m[3]?(m[3].length===2?"20"+m[3]:m[3]):homNay().slice(0,4);
  return y+"-"+String(m[2]).padStart(2,"0")+"-"+String(m[1]).padStart(2,"0");}
function chatTraLoi(q){const n=boDau(q),ut=hnUuTien(),hn=homNay(),act=ut.filter(x=>x.cot==="xlc"||x.cot==="ph"||x.cot==="qlcv"),co=(...a)=>a.some(k=>(" "+n.replace(/[?.,!:;]/g," ")+" ").includes(" "+k+" "));
  if(!dsVB().length&&!dsCV().length)return 'Chưa có dữ liệu trên máy. Bấm <a class="hnKhai" onclick="hnDongBo()">đồng bộ QLVB, QLCV</a> rồi hỏi lại.';
  /* số ký hiệu: có chữ số và dấu / */
  const so=q.match(/\d+\s*\/\s*[\wĐđ\-.\/]+/);
  if(so){const k=boDau(so[0].replace(/\s+/g,""));const a=dsVB().filter(v=>!(v.doMat&&v.doMat!=="Thường")&&boDau(String(v.soKH||"")).includes(k));
    if(a.length)return chatDsViec('Tìm thấy <b>'+a.length+'</b> công văn số "'+es(so[0])+'":',a.map(v=>({so:v.soKH,tieu:v.trichYeu,muc:hnMuc(hanCua(v)||"",hn,hnCong(hn,2)),ly:chuaXL(v)?(hanCua(v)?hnHan(hanCua(v)):"chưa ghi hạn"):"đã xử lý",phu:(TEN_VAI[v.vai]||"")+(v.donVi?" · "+v.donVi:""),mo:"hnMoCV('"+v.id+"')"})));}
  if(co("hom nay","can lam","lam gi","viec gi","tong quan","uu tien","lam truoc")){const tin=hnBanTin(ut,(CFG.toi&&CFG.toi.ten)||"bạn").replace(/<a [^>]*>|<\/a>/g,"");
    return tin+chatDsViec('<br>Việc cần làm trước:',act.filter(x=>x.h||x.km).sort(hnXep),6);}
  if(co("ton cu","ton dong","ton")){const a=ut.filter(x=>x.cot==="ton");return chatDsViec('Có <b>'+a.length+'</b> công văn tồn cũ (quá hạn trên '+HN_TON+' ngày LV hoặc đến lâu chưa ghi hạn). Nên rà và đánh dấu xong trên QLVB:',a);}
  if(co("qua han","tre han","cham")){const a=act.filter(x=>x.muc==="qua");return chatDsViec('Có <b>'+a.length+'</b> việc quá hạn (chưa tính '+ut.filter(x=>x.cot==="ton").length+' tồn cũ):',a);}
  const ngay=chatNgay(n);if(ngay){const a=act.filter(x=>x.h===ngay);return chatDsViec('Ngày <b>'+ngayVN(ngay)+'</b> có <b>'+a.length+'</b> việc đến hạn'+(a.length?":":"."),a);}
  if(co("tuan nay","trong tuan","tuan")){const d=new Date(hn+"T00:00");d.setDate(d.getDate()+(7-d.getDay())%7);const cn=khoa(d);const a=act.filter(x=>x.h&&x.h>=hn&&x.h<=cn);
    return chatDsViec('Từ hôm nay đến hết Chủ nhật '+ngayVN(cn)+' có <b>'+a.length+'</b> việc đến hạn'+(a.length?":":"."),a,10);}
  if(co("ngay mai","mai")){const m=hnCong(hn,1),a=act.filter(x=>x.h===m);return chatDsViec('Ngày làm việc tới ('+ngayVN(m)+') có <b>'+a.length+'</b> việc đến hạn'+(a.length?":":"."),a);}
  if(co("sap han","den han","sap het han","han")){const a=act.filter(x=>x.muc==="nay"||x.muc==="gan");return chatDsViec('Có <b>'+a.length+'</b> việc đến hạn trong 2 ngày làm việc'+(a.length?":":"."),a);}
  if(co("qlcv","cong viec","viec")&&!co("cong van")){const a=ut.filter(x=>x.cot==="qlcv"&&x.so==="QLCV");return chatDsViec('Có <b>'+dsCV().filter(c=>!/Hoàn thành/.test(c.trangThai||"")).length+'</b> việc QLCV chưa hoàn thành, <b>'+a.length+'</b> việc hạn trong 10 ngày LV:',a);}
  if(co("phieu")){const p=hnPhieu();return 'Có <b>'+(p.soCan||0)+'</b> phiếu chờ bạn, <b>'+(p.soQua||0)+'</b> phiếu quá hạn. <a class="hnKhai" onclick="hnMoPhieu()">Mở phiếu trực tuyến</a>';}
  if(co("bao cao")){const c=(typeof BC_CHO!=="undefined"?BC_CHO:[]);return c.length?'Đến kỳ: '+c.map(x=>'<b>'+es(x.ten)+'</b> <a class="hnKhai" onclick="taoBCDenKy(\''+x.loai+'\')">tạo</a>').join(", "):'Đã có đủ báo cáo tuần, tháng kỳ này. <a class="hnKhai" onclick="moTrang(\'baocao\')">Mở Tổng hợp báo cáo</a>';}
  if(co("xu ly chinh","chu tri","giao cho")){const a=ut.filter(x=>x.cot==="xlc");return chatDsViec('Có <b>'+a.length+'</b> công văn bạn xử lý chính, xếp theo hạn:',a,10);}
  if(co("phoi hop")){const a=ut.filter(x=>x.cot==="ph");return chatDsViec('Có <b>'+a.length+'</b> công văn phối hợp, xếp theo hạn:',a,10);}
  if(co("bao nhieu","tong so","thong ke","so luong")){const c=k=>ut.filter(x=>x.cot===k).length;return 'Trên máy có <b>'+dsVB().length+'</b> văn bản đến: <b>'+c("xlc")+'</b> xử lý chính, <b>'+c("ph")+'</b> phối hợp chưa xử lý, <b>'+c("ton")+'</b> tồn cũ, <b>'+c("biet")+'</b> để biết; <b>'+dsCV().length+'</b> việc QLCV.';}
  /* còn lại: tìm theo từ khóa (bỏ các chữ hỏi) */
  const tk=n.replace(/\b(tim|tra cuu|cho toi|cho minh|xem|danh sach|cac|nhung|cong van|van ban|ve viec|ve|co|nao|khong|gi|o dau|cua|giup)\b/g," ").replace(/[?.,!]/g," ").replace(/\s+/g," ").trim();
  const kq=tk?hnTimDS(tk):[];
  const aiNut=(typeof AI_CO==="function"&&AI_CO())?'<div class="chatAI"><button class="btn sm" onclick="chatHoiAI('+(CHAT.ds.length-1)+')">Hỏi AI câu này</button><small>Gửi câu hỏi kèm danh sách văn bản liên quan (số, trích yếu, hạn), không gửi nội dung văn bản.</small></div>':'<small class="chatGhi">Câu hỏi tự do cần bật AI ở ⚙ › Cấu hình, kết nối.</small>';
  if(kq.length)return chatDsViec('Tìm thấy <b>'+kq.length+'</b> kết quả với "'+es(tk)+'":',kq.map(x=>({so:x.so,tieu:x.ty,phu:x.phu,mo:x.mo})))+aiNut;
  return 'Tôi chưa hiểu câu này hoặc không thấy văn bản nào khớp "'+es(tk||q)+'". Thử hỏi: quá hạn, hạn tuần này, ngày 15/12, công văn số 12/VP, hoặc gõ từ khóa.'+aiNut;}
/* hỏi AI: câu hỏi + tối đa 25 văn bản liên quan (chỉ thông tin danh mục) */
async function chatHoiAI(i){const cau=CHAT.ds[i]&&CHAT.ds[i].h?CHAT.ds[i].h.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'"):"";if(!cau)return;
  const hn=homNay(),lq=hnTimDS(cau).slice(0,15).map(x=>x.mo.match(/hnMoCV\('([^']+)'\)/)).filter(Boolean).map(m=>m[1]);
  const uu=hnUuTien().filter(x=>x.id&&(x.cot==="xlc"||x.cot==="ph")).slice(0,25-Math.min(15,lq.length)).map(x=>x.id);
  const id=[...new Set([...lq,...uu])].slice(0,25),vb=dsVB().filter(v=>id.includes(v.id)&&!(v.doMat&&v.doMat!=="Thường"));
  const dl=vb.map(v=>"- "+(v.soKH||"")+" | "+String(v.trichYeu||"").slice(0,160)+" | gửi từ: "+(v.donVi||"")+" | vai trò: "+(TEN_VAI[v.vai]||v.vai||"")+" | hạn: "+(hanCua(v)?ngayVN(hanCua(v)):"không ghi")+" | "+(chuaXL(v)?"chưa xử lý":"đã xử lý")).join("\n");
  const he="Bạn là trợ lý văn phòng của Cục 2, VKSND tối cao. Trả lời ngắn gọn bằng tiếng Việt, chỉ dựa trên danh sách văn bản được cung cấp; không có thông tin thì nói không có, không bịa số liệu.";
  const hoi="Hôm nay: "+ngayVN(hn)+"\nCâu hỏi: "+cau+"\n\nDanh sách văn bản liên quan ("+vb.length+"):\n"+(dl||"(không có)");
  CHAT.dang=true;chatVe();
  try{const t=await goiAI(he,hoi,.2);CHAT.ds.push({ai:1,h:'<b>AI:</b> '+es(t||"(không có trả lời)").replace(/\n/g,"<br>")});}
  catch(e){CHAT.ds.push({ai:1,h:'Không hỏi được AI: '+es(e.message)});}
  CHAT.dang=false;chatVe();}
setTimeout(chatNut,300);
