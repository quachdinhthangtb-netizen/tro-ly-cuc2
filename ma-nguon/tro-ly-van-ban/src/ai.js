/* ===== TRỢ LÝ AI TÙY CHỌN (05/12/2026) =====
   Người dùng tự chọn: máy chủ AI nội bộ (chuẩn OpenAI), Claude (Anthropic) hoặc GPT (OpenAI). Mặc định TẮT.
   - Khóa API chỉ lưu trong trình duyệt của người dùng (localStorage "c2_aiKhoa"), không nằm trong mã, không vào tệp sao lưu.
   - Văn bản mật không bao giờ gửi: chặn theo độ mật QLVB và theo dấu MẬT/TỐI MẬT/TUYỆT MẬT trong nội dung.
   - Với Claude, GPT (máy chủ ngoài Ngành): mỗi lần gửi đều hiện đúng đoạn chữ sẽ gửi, người dùng bấm "Gửi" mới đi. */
const AI_NHA={noibo:{ten:"Máy chủ AI nội bộ",model:"qwen2.5:7b-instruct",ngoai:false},claude:{ten:"Claude (Anthropic)",model:"claude-sonnet-5-5",ngoai:true},gpt:{ten:"GPT (OpenAI)",model:"",ngoai:true}};
function AI_CFG(){CFG.ai=CFG.ai||{bat:!!(CFG.ketNoi&&CFG.ketNoi.ai),nha:"noibo",url:(CFG.ketNoi&&CFG.ketNoi.ai)||"",model:(CFG.ketNoi&&CFG.ketNoi.aiModel)||""};return CFG.ai;}
const aiKhoa=(v)=>{try{if(v!==undefined){v?localStorage.setItem("c2_aiKhoa",v):localStorage.removeItem("c2_aiKhoa");}return localStorage.getItem("c2_aiKhoa")||"";}catch(e){return "";}};
const AI_CO=()=>{const a=AI_CFG();if(!a.bat)return false;return a.nha==="noibo"?!!a.url:!!aiKhoa();};
const AI_TEN=()=>{const a=AI_CFG();return AI_NHA[a.nha].ten+" · "+(a.model||AI_NHA[a.nha].model||"");};
const AI_MAT=/(^|\n)\s*(TUYỆT MẬT|TỐI MẬT|MẬT)\s*(\n|$)/;
/* hộp xem trước: trả về true khi người dùng bấm Gửi */
function aiXemTruoc(he,hoi){return new Promise(ok=>{const n=document.createElement("div");n.className="aiHop";
  n.innerHTML='<div class="aiKhung"><div class="aiDau"><b>Gửi cho '+es(AI_TEN())+'?</b><small>Máy chủ ngoài mạng Ngành. Đây đúng là toàn bộ chữ sẽ gửi đi ('+(he.length+hoi.length).toLocaleString("vi-VN")+' ký tự):</small></div>'+
    '<pre>'+es(hoi)+'</pre><div class="aiNut"><button class="btn" data-k="0">Không gửi</button><button class="btn pri" data-k="1">Gửi</button></div></div>';
  n.onclick=e=>{const k=e.target.dataset&&e.target.dataset.k;if(k===undefined&&e.target!==n)return;n.remove();ok(k==="1");};document.body.appendChild(n);});}
async function goiAI(heThong,cauHoi,nhiet){const a=AI_CFG();if(!AI_CO())return null;
  if(AI_MAT.test(String(cauHoi).slice(0,3000)))throw new Error("Nội dung có dấu độ mật: không gửi cho AI");
  const nha=AI_NHA[a.nha],model=a.model||nha.model;if(!model)throw new Error("Chưa nhập tên mẫu AI ở Cấu hình");
  if(nha.ngoai&&!(await aiXemTruoc(heThong,cauHoi)))throw new Error("Đã không gửi");
  const T=nhiet==null?.2:nhiet;let r,j;
  if(a.nha==="claude"){r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":aiKhoa(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model,max_tokens:4000,temperature:T,system:heThong,messages:[{role:"user",content:cauHoi}]})});
    j=await r.json().catch(()=>({}));if(!r.ok)throw new Error("Claude trả lỗi "+r.status+((j.error&&j.error.message)?": "+j.error.message:""));return (j.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("");}
  const url=a.nha==="gpt"?"https://api.openai.com/v1/chat/completions":(()=>{const g=a.url.replace(/\/+$/,"");return /\/chat\/completions$/.test(g)?g:g+(/\/v1$/.test(g)?"":"/v1")+"/chat/completions";})();
  const h={"Content-Type":"application/json"};if(a.nha==="gpt")h.Authorization="Bearer "+aiKhoa();
  r=await fetch(url,{method:"POST",headers:h,body:JSON.stringify({model,temperature:T,messages:[{role:"system",content:heThong},{role:"user",content:cauHoi}]})});
  j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(nha.ten+" trả lỗi "+r.status+((j.error&&j.error.message)?": "+j.error.message:""));return ((j.choices||[])[0]||{}).message?.content||"";}
async function thuAI(){if(!AI_CO()){bao("Chưa bật AI hoặc chưa nhập khóa / địa chỉ");return;}
  try{const t=await goiAI("Bạn là trợ lý tiếng Việt.","Trả lời đúng một câu: Xin chào Cục 2.");bao("AI trả lời: "+String(t).slice(0,120));}catch(e){bao("Không gọi được AI: "+e.message);}}
/* chưa bật thì đưa người dùng sang Cấu hình */
function aiCanCai(){if(AI_CO())return false;bao("Anh bật Trợ lý AI ở Cấu hình, kết nối trước");moTrang("caidat");setTimeout(()=>{const e=$("aiCai");if(e)e.scrollIntoView({behavior:"smooth"});},200);return true;}

/* ---------- mục cài đặt (trang Cấu hình) ---------- */
function veCaiAI(){const a=AI_CFG(),k=aiKhoa();
  return '<div class="the" id="aiCai"><div class="tt">Trợ lý AI <small>tùy chọn, mặc định tắt · mỗi người tự chọn trên máy mình</small></div>'+
    '<label class="aiBat"><input type="checkbox" id="ai_bat" '+(a.bat?"checked":"")+'> Bật nút ✦ AI trong Công văn đến, Báo cáo</label>'+
    '<div class="aiChon">'+Object.entries(AI_NHA).map(([id,x])=>'<label class="aiNha '+(a.nha===id?"on":"")+'"><input type="radio" name="ai_nha" value="'+id+'" '+(a.nha===id?"checked":"")+' onchange="AI_CFG().nha=this.value;veCaiDat()"><b>'+x.ten+'</b><small>'+(x.ngoai?"máy chủ nước ngoài · hỏi trước mỗi lần gửi":"văn bản không ra khỏi mạng Ngành")+'</small></label>').join("")+'</div>'+
    (a.nha==="noibo"?'<div class="ketnoi"><b>Địa chỉ máy chủ</b><div><input class="inp" id="ai_url" placeholder="http://localhost:11434/v1" value="'+es(a.url||"")+'"><div class="goiy">Chuẩn OpenAI (Ollama, vLLM, LM Studio). Thử trên máy cá nhân: cài Ollama, chạy “ollama pull qwen2.5:7b-instruct”.</div></div><span></span></div>':
      '<div class="ketnoi"><b>Khóa API</b><div><input class="inp" id="ai_khoa" type="password" autocomplete="off" placeholder="'+(a.nha==="claude"?"sk-ant-…":"sk-…")+'" value="'+es(k)+'"><div class="goiy">Chỉ lưu trong trình duyệt này, không gửi lên GitHub, không vào tệp sao lưu. Lấy khóa ở '+(a.nha==="claude"?"console.anthropic.com":"platform.openai.com")+'.</div></div><span></span></div>')+
    '<div class="ketnoi"><b>Tên mẫu AI</b><div><input class="inp" id="ai_model" placeholder="'+es(AI_NHA[a.nha].model||"tên mẫu trong tài khoản của anh")+'" value="'+es(a.model||"")+'"><div class="goiy">Để trống thì dùng mẫu mặc định'+(AI_NHA[a.nha].model?" ("+AI_NHA[a.nha].model+")":"")+'.</div></div><span></span></div>'+
    '<p class="aiLuu">🔒 Văn bản mật không bao giờ được gửi. '+(AI_NHA[a.nha].ngoai?"Với "+AI_NHA[a.nha].ten+", trước mỗi lần gửi phần mềm hiện đúng đoạn chữ sẽ gửi; anh bấm Gửi mới đi.":"")+'</p>'+
    '<div style="display:flex;gap:8px"><button class="btn pri" onclick="luuAI()">Lưu</button><button class="btn" onclick="luuAI(1)">Lưu và thử kết nối</button>'+(k?'<button class="btn" onclick="aiKhoa(\'\');veCaiDat();bao(\'Đã xoá khóa khỏi trình duyệt\')">Xoá khóa</button>':'')+'</div></div>';}
function luuAI(thu){const a=AI_CFG();a.bat=$("ai_bat").checked;const m=$("ai_model");a.model=m?m.value.trim():"";const u=$("ai_url");if(u)a.url=u.value.trim();const k=$("ai_khoa");if(k)aiKhoa(k.value.trim());
  luu();veCaiDat();bao("Đã lưu Trợ lý AI"+(a.bat?" · đang bật":" · đang tắt"));if(thu)thuAI();}

/* ---------- dùng trong Công văn đến ---------- */
async function aiYChinh(id){if(aiCanCai())return;const hs=NG().hs[id],v=dsVB().find(x=>x.id===id);if(!hs||!hs.noiDung){bao("Phần mềm chưa đọc nội dung văn bản này");return;}
  if(v&&v.doMat&&v.doMat!=="Thường"){bao("Văn bản mật: không gửi cho AI");return;}
  let t;try{t=await chay("AI đang đọc công văn",()=>goiAI("Bạn là chuyên viên Cục Thống kê tội phạm và Chuyển đổi số, VKSND tối cao. Đọc công văn đến và trả lời bằng tiếng Việt, đúng định dạng:\nTÓM TẮT: <2 câu: ai gửi, đề nghị gì, hạn>\nÝ CHÍNH:\n- <3 đến 6 ý chính Cục 2 cần nêu khi phúc đáp>\nKhông bịa số liệu, tên người; thiếu thông tin thì ghi [...].",
    "Công văn đến số "+((v&&v.soKH)||"")+":\n"+String(hs.noiDung).slice(0,12000)));}catch(e){bao(e.message);return;}
  if(!t)return;const tom=(t.match(/TÓM TẮT:\s*([\s\S]*?)(\n\s*Ý CHÍNH|$)/i)||[])[1],y=(t.split(/Ý CHÍNH:?/i)[1]||"").split("\n").map(x=>x.replace(/^\s*[-•*\d.)]+\s*/,"").trim()).filter(Boolean);
  if(tom)hs.aiTom=tom.trim();if(y.length){hs.yQuyTac=hs.yQuyTac||hs.y;hs.y=y.map(x=>({y:x,ai:1}));}hs.aiLuc=Date.now();if(hs.kq&&hs.viec&&!hs.viec.sua&&typeof moTaViec==="function")hs.viec.description=moTaViec(v,hs.kq,hs);luu();veNgoai();bao("AI đã viết tóm tắt và ý chính; anh kiểm tra trước khi dùng");}
function aiBoYChinh(id){const hs=NG().hs[id];if(hs&&hs.yQuyTac){hs.y=hs.yQuyTac;delete hs.yQuyTac;}if(hs)delete hs.aiTom;luu();veNgoai();}

/* ---------- dùng trong Báo cáo: viết lại một mục, giữ nguyên mọi con số ---------- */
async function aiMucBC(id,k){if(aiCanCai())return;const bc=BC().ds.find(x=>x.id===id);const M=mauCua(bc),m=M.muc.find(x=>x.k===k);const goc=ndMuc(bc,m)||"";
  let t;try{t=await chay("AI đang viết mục báo cáo",()=>goiAI("Bạn là chuyên viên Văn phòng Cục Thống kê tội phạm và Chuyển đổi số, VKSND tối cao. Viết lại đoạn sau thành văn phong báo cáo hành chính, mạch lạc, có nhận xét ngắn. GIỮ NGUYÊN mọi con số, tên đơn vị, tên việc; không thêm số liệu mới. Chỉ trả về đoạn văn.",
    "Báo cáo: "+bc.ten+"\nMục: "+tieuMuc(m,bc)+"\nNội dung hiện tại:\n"+goc));}catch(e){bao(e.message);return;}
  if(!t)return;const so=s=>(String(s).match(/\d+(?:[.,]\d+)*/g)||[]).map(x=>x.replace(/[.,]/g,""));const thieu=so(goc).filter(x=>x.length>0&&!so(t).includes(x));
  bc.nd=bc.nd||{};bc.ndTruocAI=bc.ndTruocAI||{};bc.ndTruocAI[k]=goc;bc.nd[k]=t.trim();luu();veBaoCao();
  bao(thieu.length?"⚠ AI làm mất số: "+thieu.slice(0,5).join(", ")+". Anh kiểm tra lại mục này":"AI đã viết lại mục; mọi con số vẫn giữ nguyên");}
function aiHoanMucBC(id,k){const bc=BC().ds.find(x=>x.id===id);if(bc&&bc.ndTruocAI&&bc.ndTruocAI[k]!=null){bc.nd[k]=bc.ndTruocAI[k];delete bc.ndTruocAI[k];luu();veBaoCao();}}
