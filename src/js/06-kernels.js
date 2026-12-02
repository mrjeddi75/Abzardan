/* ==================== هسته‌های مشترک ==================== */
function ipToInt(s){
  const p=enD(String(s)).trim().split('.');
  if(p.length!==4)return null;
  let v=0;
  for(const q of p){if(!/^\d{1,3}$/.test(q))return null;const n=+q;if(n>255)return null;v=v*256+n}
  return v>>>0;
}
const intToIp=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255].join('.');
const maskOf=p=>p===0?0:((0xFFFFFFFF<<(32-p))>>>0);
const ipClass=v=>{const o=v>>>24;if(o<128)return 'A';if(o<192)return 'B';if(o<224)return 'C';if(o<240)return 'D';return 'E'};
const isPrivate=v=>{const o=v>>>24,o2=(v>>>16)&255;return o===10||(o===172&&o2>=16&&o2<=31)||(o===192&&o2===168)||o===127};
const bin32=v=>{let s='';for(let i=31;i>=0;i--)s+=((v>>>i)&1);return s};
const secureInt=n=>{
  if(n<=1)return 0;
  const lim=Math.floor(4294967296/n)*n,buf=new Uint32Array(1);
  do{crypto.getRandomValues(buf)}while(buf[0]>=lim);
  return buf[0]%n;
};
const fmtP=(n,sig=7)=>{
  if(n===null||isNaN(n)||!isFinite(n))return '—';
  if(n===0)return '۰';
  const a=Math.abs(n);
  if(a>=1e15||a<1e-9)return faD(Number(n).toExponential(3));
  const dec=Math.max(0,Math.min(12,sig-1-Math.floor(Math.log10(a))));
  let str=Number(n).toFixed(dec);
  if(str.includes('.'))str=str.replace(/0+$/,'').replace(/\.$/,'');
  const neg=str.startsWith('-');if(neg)str=str.slice(1);
  const parts=str.split('.');
  return faD((neg?'−':'')+parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,'٬')+(parts[1]?'٫'+parts[1]:''));
};
function unitMount(units,toBase,fromBase){
  return formTool({
    live:true,history:true,
    fields:[
      {k:'v',label:'مقدار',v:'1',num:true,ph:'مثلاً ۲۵'},
      {k:'from',label:'از واحد',opts:units.map(u=>[u.k,u.n]),v:units[0].k},
      {k:'to',label:'به واحد',opts:units.map(u=>[u.k,u.n]),v:units[1]?units[1].k:units[0].k}
    ],
    compute(v){
      if(v.v===null)return null;
      if(!units.find(u=>u.k===v.from)||!units.find(u=>u.k===v.to))return null;
      const base=toBase(v.v,v.from),out=fromBase(base,v.to);
      const rows=units.map(u=>[u.n,fmtP(fromBase(base,u.k))]);
      return{
        html:`${fmtP(out)} <span style="font-size:13px;color:var(--muted);font-weight:500">${units.find(u=>u.k===v.to).n}</span>`,
        copy:String(+out.toPrecision(10)),
        sub:`${fmtP(v.v)} ${units.find(u=>u.k===v.from).n} =`,
        table:[['واحد','مقدار'],...rows],
        hist:`${v.v} ${v.from} → ${+out.toPrecision(10)} ${v.to}`
      };
    }
  });
}
const NW_Y=['','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'];
const NW_D=['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'];
const NW_H=['','صد','دویست','سیصد','چهارصد','پانصد','ششصد','هفتصد','هشتصد','نهصد'];
function numToWords(n){
  n=Math.floor(Math.abs(n));
  if(n===0)return 'صفر';
  const scales=['','هزار','میلیون','میلیارد','تریلیون','کوادریلیون'];
  const groups=[];let x=n;
  while(x>0){groups.push(x%1000);x=Math.floor(x/1000)}
  const parts=[];
  for(let i=groups.length-1;i>=0;i--){
    const g=groups[i];if(!g)continue;
    let s='';const h=Math.floor(g/100),r=g%100;
    if(h)s+=NW_H[h];
    if(r){
      if(s)s+=' و ';
      if(r<20)s+=NW_Y[r];
      else{const d=Math.floor(r/10),y=r%10;s+=NW_D[d];if(y)s+=' و '+NW_Y[y]}
    }
    if(i<7&&scales[i])s+=' '+scales[i];
    parts.push(s);
  }
  return parts.join(' و ');
}
const hexToRgb=h=>{
  h=h.replace('#','');
  if(h.length===3)h=[...h].map(c=>c+c).join('');
  if(!/^[0-9a-f]{6}$/i.test(h))return null;
  return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)};
};
const rgbToHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;
  if(mx!==mn){const d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):(mx===g?(b-r)/d+2:(r-g)/d+4);h*=60}
  return{h,s:s*100,l:l*100};
}
function hslToRgb(h,s,l){
  s/=100;l/=100;
  const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l);
  const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return{r:Math.round(f(0)*255),g:Math.round(f(8)*255),b:Math.round(f(4)*255)};
}
function parseColor(s){
  s=String(s).trim().toLowerCase();
  let m=s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if(m)return hexToRgb('#'+m[1]);
  m=s.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if(m)return{r:+m[1],g:+m[2],b:+m[3]};
  m=s.match(/^hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%?[,\s]+([\d.]+)%?/);
  if(m){const c=hslToRgb(+m[1],Math.min(100,+m[2]),Math.min(100,+m[3]));return c}
  return null;
}
const toolCard=t=>`<a class="tcard ${isFav(t.id)?'isfav':''}" href="#/t/${t.id}">
  <span class="ticon">${ic(t.icon)}</span>
  <span class="tname">${t.title}</span>
  <span class="tdesc">${t.desc}</span>
  <span class="tmeta"><span class="tag">${CAT(t.cat).name}</span><span class="use">استفاده ${ic('chevron-left')}</span></span>
  <button class="heart ${isFav(t.id)?'on':''}" data-heart="${t.id}" aria-label="افزودن «${esc(t.title)}» به علاقه‌مندی‌ها">${ic('heart')}</button></a>`;
