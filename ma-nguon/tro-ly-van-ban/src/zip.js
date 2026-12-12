/* ===== ZIP tối giản: ghi (không nén) và đọc (giải nén bằng DecompressionStream có sẵn trong trình duyệt) ===== */
const ZIP=(()=>{
  const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
  const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
  const enc=new TextEncoder();
  function ghi(tep){ /* tep: [{ten, du lieu: string|Uint8Array}] -> Blob */
    const phan=[],tt=[];let vt=0;
    const d=new Date(),gio=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),ngay=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
    for(const f of tep){
      const ten=enc.encode(f.ten),dl=typeof f.dl==="string"?enc.encode(f.dl):f.dl,crc=crc32(dl);
      const h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
      h.setUint16(10,gio,true);h.setUint16(12,ngay,true);h.setUint32(14,crc,true);h.setUint32(18,dl.length,true);h.setUint32(22,dl.length,true);
      h.setUint16(26,ten.length,true);h.setUint16(28,0,true);
      phan.push(new Uint8Array(h.buffer),ten,dl);
      const c=new DataView(new ArrayBuffer(46));
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
      c.setUint16(12,gio,true);c.setUint16(14,ngay,true);c.setUint32(16,crc,true);c.setUint32(20,dl.length,true);c.setUint32(24,dl.length,true);
      c.setUint16(28,ten.length,true);c.setUint32(42,vt,true);
      tt.push(new Uint8Array(c.buffer),ten);
      vt+=30+ten.length+dl.length;
    }
    const kt=tt.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));
    e.setUint32(0,0x06054b50,true);e.setUint16(8,tep.length,true);e.setUint16(10,tep.length,true);e.setUint32(12,kt,true);e.setUint32(16,vt,true);
    return new Blob([...phan,...tt,new Uint8Array(e.buffer)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  }
  async function doc(buf){ /* -> {ten: Uint8Array} */
    const u=new Uint8Array(buf),v=new DataView(buf);let e=-1;
    for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break;}
    if(e<0)throw new Error("Tệp không phải .docx (không đọc được cấu trúc zip)");
    const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const ra={};
    for(let k=0;k<n;k++){
      const pp=v.getUint16(p+10,true),kn=v.getUint32(p+20,true),ln=v.getUint16(p+28,true),lx=v.getUint16(p+30,true),lc=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
      const ten=new TextDecoder().decode(u.subarray(p+46,p+46+ln));
      const l1=v.getUint16(off+26,true),l2=v.getUint16(off+28,true),bd=off+30+l1+l2,du=u.subarray(bd,bd+kn);
      ra[ten]={pp,du};p+=46+ln+lx+lc;
    }
    const lay=async ten=>{const f=ra[ten];if(!f)return null;if(f.pp===0)return f.du;
      if(f.pp!==8)throw new Error("Kiểu nén không hỗ trợ");
      const s=new Blob([f.du]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return new Uint8Array(await new Response(s).arrayBuffer());};
    return {danhSach:Object.keys(ra),lay,layChu:async ten=>{const b=await lay(ten);return b?new TextDecoder().decode(b):null;}};
  }
  return {ghi,doc,crc32};
})();
