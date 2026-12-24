/* ==================== کمکی‌ها ==================== */
let numLatin=store.get('numLatin',false);
const faD=s=>numLatin?String(s):String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const enD=s=>String(s??'').replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x06F0).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x0660);
const pnum=s=>{if(s===null||s===undefined||s==='')return null;const v=parseFloat(enD(s).replace(/[٬,\s]/g,''));return isNaN(v)?null:v};
const fmt=(n,d=2)=>{
  if(n===null||isNaN(n)||!isFinite(n))return '—';
  const abs=Math.abs(n);let s;
  if(abs!==0&&(abs>=1e15||abs<1e-6))s=Number(n).toExponential(4);
  else s=String(Number(Number(n).toFixed(d)));
  const neg=s.startsWith('-');if(neg)s=s.slice(1);
  const parts=s.split('.');
  return faD((neg?'−':'')+parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,'٬')+(parts[1]?'٫'+parts[1]:''));
};
const norm=s=>String(s??'').toLowerCase()
  .replace(/[۰-۹]/g,d=>d.charCodeAt(0)-0x06F0).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x0660)
  .replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه')
  .replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/\u200c/g,' ').trim();
const pad2=n=>String(n).padStart(2,'0');
async function copyText(t,msg='در حافظه کپی شد'){
  try{await navigator.clipboard.writeText(t)}
  catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.append(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}
  toast(msg);
}
async function shareText(t){
  if(navigator.share){try{await navigator.share({title:'ابزاردان',text:t})}catch(e){}}
  else copyText(t,'متن برای همرسانی کپی شد');
}
const stripTags=h=>String(h).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
async function shareResultImage(toolTitle,mainHTML,subHTML){
  try{await Promise.all([document.fonts.load('800 64px Vazirmatn'),document.fonts.load('700 26px Vazirmatn'),document.fonts.load('500 24px Vazirmatn')])}catch(e){}
  const W=900,H=500;
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d');
  const g=ctx.createLinearGradient(0,0,W,H);
  g.addColorStop(0,'#12946f');g.addColorStop(1,'#0a5f47');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.08;ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(W-90,80,110,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(70,H-70,130,0,7);ctx.fill();
  ctx.restore();
  ctx.textAlign='center';ctx.fillStyle='#fff';
  ctx.font='700 26px Vazirmatn, sans-serif';
  ctx.fillText(toolTitle,W/2,74);
  ctx.font='800 64px Vazirmatn, sans-serif';
  let main=stripTags(mainHTML);
  if(main.length>36)ctx.font='800 44px Vazirmatn, sans-serif';
  ctx.fillText(main,W/2,H/2+10,W-80);
  if(subHTML){
    ctx.font='500 24px Vazirmatn, sans-serif';ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.fillText(stripTags(subHTML),W/2,H/2+64,W-100);
  }
  ctx.font='700 22px Vazirmatn, sans-serif';ctx.fillStyle='rgba(255,255,255,.9)';
  ctx.fillText('ابزاردان — ابزارهای آنلاین رایگان',W/2,H-36);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  if(!blob){toast('ساخت تصویر ناموفق بود.');return}
  const file=new File([blob],'azardan-result.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:'ابزاردان'});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='azardan-result.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast('تصویر نتیجه دانلود شد');
}
function toast(msg,type='ok'){
  const t=document.createElement('div');t.className='toast '+type;t.textContent=msg;
  $('#toasts').append(t);requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),300)},2600);
}
const refreshIcons=()=>{};

function printResult(title,node){
  const old=document.getElementById('printArea');if(old)old.remove();
  const pa=document.createElement('div');pa.id='printArea';
  const box=document.createElement('div');box.className='print-inner';
  if(node)box.appendChild(node.cloneNode(true));
  pa.appendChild(box);
  document.body.appendChild(pa);
  document.body.classList.add('printing-result');
  let done=false;
  const cleanup=()=>{if(done)return;done=true;document.body.classList.remove('printing-result');pa.remove();window.removeEventListener('afterprint',cleanup)};
  window.addEventListener('afterprint',cleanup);
  setTimeout(()=>{try{window.print()}catch(e){}setTimeout(cleanup,800)},30);
}
