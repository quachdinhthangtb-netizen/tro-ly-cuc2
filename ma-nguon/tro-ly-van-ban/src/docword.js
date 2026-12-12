/* ===================== ĐỌC TỆP WORD (.docx) =====================
   Lấy từng đoạn (kể cả trong bảng phần đầu) kèm định dạng thực tế:
   cỡ chữ, đậm, nghiêng, phông, canh lề, lùi đầu dòng, giãn dòng, khoảng cách đoạn; và lề trang, số trang. */
async function docWord(buf){
  const z=await ZIP.doc(buf);
  const xml=await z.layChu("word/document.xml");if(!xml)throw new Error("Không thấy word/document.xml – tệp không phải Word .docx");
  const P=s=>new DOMParser().parseFromString(s,"application/xml");
  const con=(el,ten)=>el?[...el.children].filter(c=>c.localName===ten):[];
  const mot=(el,ten)=>con(el,ten)[0]||null;
  const thuocTinh=(el,ten)=>el?(el.getAttribute("w:"+ten)??el.getAttributeNS("http://schemas.openxmlformats.org/wordprocessingml/2006/main",ten)):null;
  const bat=el=>el?!["0","false","off"].includes(thuocTinh(el,"val")||"true"):undefined;
  /* Phông của chủ đề (khi Word ghi asciiTheme) */
  let theme={};try{const t=await z.layChu("word/theme/theme1.xml");if(t){const d=P(t);const f=(n)=>{const e=d.getElementsByTagNameNS("*",n)[0];const l=e&&[...e.children].find(c=>c.localName==="latin");return l&&l.getAttribute("typeface");};theme={minor:f("minorFont"),major:f("majorFont")};}}catch(e){}
  const docR=rPr=>{if(!rPr)return{};const o={};const sz=mot(rPr,"sz");if(sz)o.sz=+thuocTinh(sz,"val")/2;
    const b=mot(rPr,"b");if(b)o.b=bat(b);const i=mot(rPr,"i");if(i)o.i=bat(i);
    const f=mot(rPr,"rFonts");if(f){const a=thuocTinh(f,"ascii")||thuocTinh(f,"hAnsi");const th=thuocTinh(f,"asciiTheme")||thuocTinh(f,"hAnsiTheme");o.font=a||(th?(/major/.test(th)?theme.major:theme.minor):undefined);}
    return o;};
  const docP=pPr=>{if(!pPr)return{};const o={};const jc=mot(pPr,"jc");if(jc)o.jc=thuocTinh(jc,"val");
    const ind=mot(pPr,"ind");if(ind){const f=thuocTinh(ind,"firstLine"),h=thuocTinh(ind,"hanging");if(f!=null)o.lui=+f;else if(h!=null)o.lui=-h;}
    const sp=mot(pPr,"spacing");if(sp){const l=thuocTinh(sp,"line"),r=thuocTinh(sp,"lineRule");if(l!=null)o.dong=(!r||r==="auto")?+l/240:+l/20/(o.sz||14)/1.15;
      const b=thuocTinh(sp,"before"),a=thuocTinh(sp,"after");if(b!=null)o.truoc=+b/20;if(a!=null)o.sau=+a/20;}
    const st=mot(pPr,"pStyle");if(st)o.kieu=thuocTinh(st,"val");return o;};
  /* Kiểu (style) */
  const KIEU={};let MD={r:{},p:{}};
  const sx=await z.layChu("word/styles.xml");
  if(sx){const d=P(sx);const dd=d.getElementsByTagNameNS("*","docDefaults")[0];
    if(dd){const r=dd.getElementsByTagNameNS("*","rPr")[0],p=dd.getElementsByTagNameNS("*","pPr")[0];MD={r:docR(r),p:docP(p)};}
    [...d.getElementsByTagNameNS("*","style")].forEach(s=>{const id=thuocTinh(s,"styleId");const bo=mot(s,"basedOn");
      KIEU[id]={loai:thuocTinh(s,"type"),mdinh:thuocTinh(s,"default")==="1",dua:bo?thuocTinh(bo,"val"):null,r:docR(mot(s,"rPr")),p:docP(mot(s,"pPr"))};});}
  const kieuMD=Object.keys(KIEU).find(k=>KIEU[k].loai==="paragraph"&&KIEU[k].mdinh);
  const giaiKieu=(id,dem)=>{const k=KIEU[id];if(!k||dem>10)return{r:{},p:{}};const cha=k.dua?giaiKieu(k.dua,(dem||0)+1):{r:{},p:{}};return{r:Object.assign({},cha.r,k.r),p:Object.assign({},cha.p,k.p)};};
  const doc=P(xml),body=doc.getElementsByTagNameNS("*","body")[0];
  const dong=[],phongKhac=new Set();
  function doan(p){
    const pPr=mot(p,"pPr"),pp=docP(pPr),ks=giaiKieu(pp.kieu||kieuMD);
    const pDu=Object.assign({},MD.p,ks.p,pp);
    let chu="",dem={sz:{},b:0,i:0,n:0,fonts:{}};
    const runs=[...p.getElementsByTagNameNS("*","r")];
    runs.forEach(r=>{
      const rp=Object.assign({},MD.r,ks.r,docR(mot(r,"rPr")));
      let t="";[...r.children].forEach(c=>{if(c.localName==="t")t+=c.textContent;else if(c.localName==="tab")t+=" ";else if(c.localName==="br"&&thuocTinh(c,"type")!=="page")t+=" ";});
      chu+=t;const n=t.replace(/\s/g,"").length;if(!n)return;
      dem.n+=n;if(rp.sz)dem.sz[rp.sz]=(dem.sz[rp.sz]||0)+n;if(rp.b)dem.b+=n;if(rp.i)dem.i+=n;
      const f=rp.font||"(mặc định)";dem.fonts[f]=(dem.fonts[f]||0)+n;
      if(rp.font&&!/^Times New Roman$/i.test(rp.font))phongKhac.add(rp.font);
    });
    const szs=Object.entries(dem.sz).sort((a,b)=>b[1]-a[1]);
    const dd={sz:szs.length?+szs[0][0]:undefined,b:dem.n?(dem.b/dem.n>=.8?true:dem.b/dem.n<=.2?false:null):undefined,i:dem.n?(dem.i/dem.n>=.8?true:dem.i/dem.n<=.2?false:null):undefined,
      jc:pDu.jc,lui:pDu.lui,dong:pDu.dong,truoc:pDu.truoc??0,sau:pDu.sau??0,nhieuCo:szs.length>1};
    return{chu,dd,trongBang:false};
  }
  function duyet(el,trongBang){
    [...el.children].forEach(c=>{
      if(c.localName==="p"){const d=doan(c);d.trongBang=trongBang;dong.push(d);}
      else if(c.localName==="tbl")con(c,"tr").forEach(tr=>con(tr,"tc").forEach(tc=>duyet(tc,true)));
      else if(["sdt","sdtContent","customXml","ins","smartTag"].includes(c.localName))duyet(c,trongBang);
    });
  }
  duyet(body,false);
  /* Trang */
  const sect=[...body.getElementsByTagNameNS("*","sectPr")].pop();
  const trang={};
  if(sect){const sz=mot(sect,"pgSz"),mg=mot(sect,"pgMar");if(sz){trang.w=+thuocTinh(sz,"w");trang.h=+thuocTinh(sz,"h");}
    if(mg)["top","bottom","left","right"].forEach(k=>trang[k]=+thuocTinh(mg,k));
    const titlePg=!!mot(sect,"titlePg")&&bat(mot(sect,"titlePg"))!==false;
    let coSo=false;
    const rels=await z.layChu("word/_rels/document.xml.rels");
    for(const h of con(sect,"headerReference").concat(con(sect,"footerReference"))){
      if(thuocTinh(h,"type")!=="default")continue;
      const id=h.getAttribute("r:id")||h.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id");
      const m=rels&&rels.match(new RegExp('Id="'+id+'"[^>]*Target="([^"]+)"'))||rels&&rels.match(new RegExp('Target="([^"]+)"[^>]*Id="'+id+'"'));
      if(m){const hx=await z.layChu("word/"+m[1].replace(/^\/?word\//,""));if(hx&&/PAGE/.test(hx))coSo=true;}
    }
    trang.soTrang=coSo;trang.trangDauCoSo=coSo&&!titlePg;
  }
  trang.font=[...phongKhac];
  let trongCuoi=0;for(let k=dong.length-1;k>=0&&!dong[k].chu.trim();k--)trongCuoi++;
  trang.trangTrangCuoi=trongCuoi>=4||/w:br [^>]*w:type="page"[^]*?$/.test(xml.slice(-3000))&&!/<w:t[ >][^<]*\S[^<]*<\/w:t>[^]*$/.test(xml.slice(xml.lastIndexOf('w:type="page"')));
  return {dong:dong.filter(d=>d.chu.trim()).map(d=>({chu:d.chu.trim(),dd:d.dd})),trang};
}
