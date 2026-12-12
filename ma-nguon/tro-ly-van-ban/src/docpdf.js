/* Đọc tệp PDF có lớp chữ (PDF xuất từ Word): dựng lại dòng, đoạn, cột phần đầu/chữ ký; ước lượng cỡ chữ, đậm/nghiêng, lề, canh lề, số trang.
   Dùng pdf.js (nhúng sẵn trong tệp, chạy offline). Trả về cùng dạng với docWord: {dong:[{chu,dd}], trang}. */
let _pdfjs=null;
async function napPdfjs(){
  if(_pdfjs)return _pdfjs;
  if(typeof PDFJS_LIB==="undefined")throw new Error("Bản này chưa kèm bộ đọc PDF");
  const u=URL.createObjectURL(new Blob([PDFJS_LIB],{type:"text/javascript"}));
  _pdfjs=await import(u);
  _pdfjs.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([PDFJS_WORKER],{type:"text/javascript"}));
  return _pdfjs;
}
async function docPdf(buf){
  const pdfjs=await napPdfjs();
  const pdf=await pdfjs.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise;
  const dongTho=[];let W=595,H=842,soTrangCo=[],tongChu=0;const phong=new Map();
  for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p);const vp=pg.getViewport({scale:1});W=vp.width;H=vp.height;
    await pg.getOperatorList();/* nạp phông để biết tên */
    const tc=await pg.getTextContent();
    const tenPhong=f=>{try{const o=pg.commonObjs.get(f);return (o&&o.name)||"";}catch(e){return "";}};
    tc.items.forEach(x=>{if(x.str)x.str=x.str.normalize("NFC");});
    const it=tc.items.filter(x=>x.str&&x.str.trim()).map(x=>{const t=x.transform,sz=Math.hypot(t[2],t[3]),fn=tenPhong(x.fontName);
      return {s:x.str,x0:t[4],x1:t[4]+x.width,y:t[5],sz,fn};});
    tongChu+=it.length;
    it.sort((a,b)=>b.y-a.y||a.x0-b.x0);
    const hang=[];
    for(const x of it){const h=hang.find(r=>Math.abs(r.y-x.y)<Math.max(2,x.sz*0.45));if(h)h.it.push(x);else hang.push({y:x.y,it:[x]});}
    hang.sort((a,b)=>b.y-a.y);
    for(const h of hang){
      h.it.sort((a,b)=>a.x0-b.x0);const doan=[];
      for(const x of h.it){const c=doan[doan.length-1];
        if(c&&x.x0-c.x1<Math.max(x.sz*1.6,12)){if(x.x0-c.x1>x.sz*0.12&&!/\s$/.test(c.s)&&!/^\s/.test(x.s))c.s+=" ";c.s+=x.s;c.x1=Math.max(c.x1,x.x1);c.it.push(x);}
        else doan.push({s:x.s,x0:x.x0,x1:x.x1,it:[x]});}
      const chu=doan.map(d=>d.s.trim()).join(" ");
      /* số trang: một số đứng riêng ở lề trên/dưới */
      if(/^\d{1,3}$/.test(chu)&&(h.y>H*0.86||h.y<H*0.1)){soTrangCo.push(p);continue;}
      h.doan=doan.map(d=>{const n={};let tong=0,dam=0,ng=0,szs=[];d.it.forEach(x=>{const l=x.s.length;tong+=l;if(/Bold|Black|Semibold|,B/i.test(x.fn))dam+=l;if(/Italic|Oblique|,I/i.test(x.fn))ng+=l;szs.push(x.sz);
          const ten=x.fn.replace(/^[A-Z]{6}\+/,"").replace(/[-,](Bold|Italic|BoldItalic|Regular|Roman)?(MT|PS)?$/i,"");if(ten&&!/Times|Symbol|Wingding/i.test(ten))phong.set(ten,(phong.get(ten)||0)+l);});
        szs.sort((a,b)=>a-b);return {chu:d.s.replace(/\s+/g," ").trim(),x0:d.x0,x1:d.x1,y:h.y,p,sz:Math.round(szs[szs.length>>1]*2)/2,b:dam>tong/2,i:ng>tong/2};});
      dongTho.push(h);
    }
  }
  if(!tongChu)throw new Error("PDF không có lớp chữ (bản scan, ảnh chụp). Cần nhận dạng chữ (OCR) – dùng nút Góp ý tự động để gửi thẳng PDF, hoặc mở bằng Word rồi lưu .docx");
  /* lề chữ: lấy giá trị hay gặp nhất ở các dòng dài */
  const mot=h=>h.doan.length===1?h.doan[0]:null;
  const dai=dongTho.map(mot).filter(d=>d&&d.chu.length>50);
  const yeuThich=(a)=>{const m=new Map();a.forEach(v=>{const k=Math.round(v);m.set(k,(m.get(k)||0)+1);});return [...m].sort((a,b)=>b[1]-a[1])[0]?.[0];};
  /* lề trái: vị trí nhỏ nhất gặp ít nhất 2 lần ở dòng dài (dòng đầu đoạn thường lùi vào) */
  const demX=new Map();dai.forEach(d=>{const k=Math.round(d.x0);demX.set(k,(demX.get(k)||0)+1);});
  const xLap=[...demX].filter(x=>x[1]>=2).map(x=>x[0]);
  const trai=xLap.length?Math.min(...xLap):dai.length?Math.min(...dai.map(d=>d.x0)):Math.min(...dongTho.flatMap(h=>h.doan.map(d=>d.x0)));
  const phai=dai.length?yeuThich(dai.map(d=>d.x1)):Math.max(...dongTho.flatMap(h=>h.doan.map(d=>d.x1)));
  const giua=(trai+phai)/2;
  /* vùng hai cột (phần đầu; nơi nhận và chữ ký): bắt đầu ở hàng có hai khối chữ tách xa nhau,
     nối thêm các hàng một khối nằm gọn một bên */
  const rongND=phai-trai;
  const ra=[];
  for(let k=0;k<dongTho.length;){
    const h=dongTho[k];
    let iKhe=-1,kheMax=0;for(let j=1;j<h.doan.length;j++){const g=h.doan[j].x0-h.doan[j-1].x1;if(g>kheMax){kheMax=g;iKhe=j;}}
    if(h.doan.length>=2){
      let ranh=h.doan[iKhe].x0-2,e=k;
      const motBen=d=>d.x1<ranh+2||d.x0>ranh-2;
      while(e+1<dongTho.length){const n=dongTho[e+1];if(n.doan[0].p!==h.doan[0].p)break;
        if(n.doan.length>=2&&n.doan.every(motBen)){e++;continue;}
        if(n.doan.length===1&&motBen(n.doan[0])&&n.doan[0].x1-n.doan[0].x0<rongND*0.62){e++;continue;}
        break;}
      const ghep=(ds,cot)=>ds.length?[Object.assign({},ds[0],{cot,chu:ds.map(d=>d.chu).join(" "),x1:ds[ds.length-1].x1})]:[];
      const hs=dongTho.slice(k,e+1);
      hs.flatMap(x=>ghep(x.doan.filter(d=>d.x1<ranh+2),1)).forEach(d=>ra.push(d));
      hs.flatMap(x=>ghep(x.doan.filter(d=>!(d.x1<ranh+2)),2)).forEach(d=>ra.push(d));
      k=e+1;continue;
    }
    h.doan.forEach(d=>ra.push(d));k++;
  }
  /* ghép dòng thành đoạn: dòng trước chạy tới lề phải, dòng sau bắt đầu ở lề trái, cùng cỡ chữ */
  const doanVan=[];
  for(const d of ra){const t=doanVan[doanVan.length-1],c=t&&t.ds[t.ds.length-1];
    const noi=t&&!d.cot&&!t.cot&&Math.abs(c.sz-d.sz)<0.6&&c.x1>=phai-d.sz*1.6&&d.x0<=trai+3&&
      (c.p!==d.p||(c.y-d.y)<=d.sz*1.9);
    if(noi)t.ds.push(d);else doanVan.push({cot:d.cot,ds:[d]});}
  const dong=doanVan.map((v,k)=>{const a=v.ds[0],z=v.ds[v.ds.length-1];
    const chu=v.ds.map(x=>x.chu).join(" ").replace(/(\S)- (\S)/g,"$1-$2").replace(/\s+/g," ");
    let jc="both";
    if(v.ds.length>1){if(!v.ds.slice(0,-1).every(x=>x.x1>=phai-3))jc="left";}
    else if(!v.cot&&Math.abs((a.x0-trai)-(phai-a.x1))<5&&a.x0>trai+12&&a.x1<phai-12&&!/^(\d+(\.\d+)*\.|[a-zđ]\)|[-–+]|[IVX]+\.)\s/.test(chu))jc="center";
    const khe=[];for(let i=1;i<v.ds.length;i++)if(v.ds[i].p===v.ds[i-1].p)khe.push(v.ds[i-1].y-v.ds[i].y);
    const kheDong=khe.length?khe.reduce((s,x)=>s+x,0)/khe.length:a.sz*1.15;
    const sau=doanVan[k+1]&&doanVan[k+1].ds[0].p===z.p&&!v.cot?Math.max(0,Math.round(z.y-doanVan[k+1].ds[0].y-kheDong)):null;
    return {chu,dd:{sz:a.sz,b:v.ds.every(x=>x.b),i:v.ds.every(x=>x.i),lui:v.cot?undefined:Math.max(0,Math.round((a.x0-trai)*20)),jc:v.cot?undefined:jc,
      dong:khe.length?Math.round(kheDong/(a.sz*1.15)*100)/100:undefined,sau,truoc:sau==null?null:0}};
  });
  const tw=v=>Math.round(v*20),twmm=v=>Math.round(Math.round(v/72*25.4)*56.7);
  const dauTrang=dongTho.find(h=>h.doan[0].p===1);
  const trang={w:tw(W),h:tw(H),left:twmm(trai),right:twmm(W-phai),top:dauTrang?twmm(H-dauTrang.y-dauTrang.doan[0].sz*0.9):undefined,tuPdf:true,
    font:[...phong].filter(x=>x[1]>20).map(x=>x[0])};
  if(pdf.numPages>1){trang.soTrang=soTrangCo.some(p=>p>1);trang.trangDauCoSo=soTrangCo.includes(1);}
  return {dong:dong.filter(d=>d.chu),trang};
}
