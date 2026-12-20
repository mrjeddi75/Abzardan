/* ==================== شروع ==================== */
buildMenus();
initChrome();
render(false);
refreshIcons();

if('serviceWorker' in navigator){
  let updating=false,swRegistration=null;
  const banner=document.createElement('div');
  banner.setAttribute('role','status');
  banner.style.cssText='position:fixed;inset-inline:12px;bottom:12px;z-index:9999;display:none;align-items:center;gap:10px;justify-content:space-between;padding:10px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:0 10px 24px rgba(0,0,0,.18);font-size:13px;font-weight:600;color:var(--text)';
  banner.innerHTML='<span>نسخه جدید آذردان آماده است.</span><button type="button" style="border:0;border-radius:10px;padding:8px 16px;min-height:40px;background:var(--acc);color:#fff;font-family:inherit;font-weight:700;cursor:pointer">به‌روزرسانی</button>';
  banner.querySelector('button').addEventListener('click',()=>{updating=true;banner.style.display='none';if(swRegistration&&swRegistration.waiting)swRegistration.waiting.postMessage({type:'SKIP_WAITING'});});
  window.addEventListener('load',async()=>{
    if(!document.body)return;
    try{
      swRegistration=await navigator.serviceWorker.register('service-worker.js');
      const offer=()=>{if(swRegistration.waiting&&navigator.serviceWorker.controller){document.body.appendChild(banner);banner.style.display='flex';}};
      offer();
      swRegistration.addEventListener('updatefound',()=>{
        const worker=swRegistration.installing;
        if(!worker)return;
        worker.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller)offer();
        });
      });
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating)location.reload();});
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&swRegistration)swRegistration.update().catch(()=>{});});
    }catch(e){/* صرف‌نظر: سایت بدون سرویس‌ورکر هم کار می‌کند */}
  });
}