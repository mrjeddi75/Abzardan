'use strict';
/* ==================== پایه ==================== */
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="icon"><use href="#i-${n}"></use></svg>`;
const APP_VER='8.4.10';
const store={
  get(k,d){try{const v=localStorage.getItem('abzarak:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('abzarak:'+k,JSON.stringify(v))}catch(e){}}
};
const getFavs=()=>store.get('favs',[]);
const isFav=id=>getFavs().includes(id);
function toggleFav(id){
  let f=getFavs();
  f=f.includes(id)?f.filter(x=>x!==id):[id,...f];
  store.set('favs',f);
  $$(`[data-heart="${id}"]`).forEach(b=>b.classList.toggle('on',isFav(id)));
  $$(`.tcard[href="#/t/${id}"]`).forEach(a=>a.classList.toggle('isfav',isFav(id)));
  if(location.hash==='#/f')render(false);
}
const getRecent=()=>store.get('recent',[]);
function pushRecent(id){let r=getRecent().filter(x=>x!==id);r.unshift(id);store.set('recent',r.slice(0,12))}
const getHist=id=>store.get('hist:'+id,[]);
function addHist(id,text){if(!text)return;let h=getHist(id);h=[text,...h.filter(x=>x!==text)].slice(0,8);store.set('hist:'+id,h)}
