/* ==================== هش‌ها ==================== */
function md5hex(input){
  const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K=new Uint32Array(64);for(let i=0;i<64;i++)K[i]=(Math.abs(Math.sin(i+1))*4294967296)|0;
  const len=input.length,W=((len+8)>>6)+1,M=new Uint32Array(W*16);
  for(let i=0;i<len;i++)M[i>>2]|=input[i]<<((i%4)*8);
  M[len>>2]|=0x80<<((len%4)*8);M[W*16-2]=(len*8)>>>0;M[W*16-1]=(len>>>29)>>>0;
  let A0=0x67452301,B0=0xEFCDAB89,C0=0x98BADCFE,D0=0x10325476;
  for(let c=0;c<W*16;c+=16){
    let A=A0,B=B0,C=C0,D=D0;
    for(let i=0;i<64;i++){
      let F,g;
      if(i<16){F=(B&C)|(~B&D);g=i}
      else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}
      else if(i<48){F=B^C^D;g=(3*i+5)%16}
      else{F=C^(B|~D);g=(7*i)%16}
      F=(F+A+K[i]+M[c+g])>>>0;A=D;D=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0;
    }
    A0=(A0+A)>>>0;B0=(B0+B)>>>0;C0=(C0+C)>>>0;D0=(D0+D)>>>0;
  }
  const out=new Uint8Array(16);
  [A0,B0,C0,D0].forEach((v,i)=>{out[i*4]=v&255;out[i*4+1]=(v>>>8)&255;out[i*4+2]=(v>>>16)&255;out[i*4+3]=(v>>>24)&255});
  return[...out].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const crcTable=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcTable[(c^b[i])&255]^(c>>>8);return((c^0xFFFFFFFF)>>>0).toString(16).padStart(8,'0')};
async function subtleHash(algo,bytes){
  const h=await crypto.subtle.digest(algo,bytes);
  return[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const b64d=str=>{const bin=atob(str),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
