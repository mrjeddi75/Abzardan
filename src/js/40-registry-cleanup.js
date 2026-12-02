/* ==================== پاک‌سازی رجیستری ==================== */
for(let i=REGISTRY.length-1;i>=0;i--){if(typeof REGISTRY[i].mount!=='function')REGISTRY.splice(i,1)}
const byId=id=>REGISTRY.find(t=>t.id===id);
