// Watchlist: saved TV shows as a poster grid. Tap a poster to open the show. Stored in this browser only (localStorage "wl").
let W=[];try{W=JSON.parse(localStorage.wl||'[]')}catch(e){}
const wSave=()=>{try{localStorage.wl=JSON.stringify(W)}catch(e){}};
const lastAir=d=>d.last_episode_to_air?.air_date||'';
function wlInit(){const d=S.d,h=$('cfg').querySelector('h3');if(!h||S.ty!='tv')return;
 h.insertAdjacentHTML('afterend','<button id="wa" style="margin-top:6px"></button>');
 const b=$('wa'),upd=()=>{b.textContent=W.some(x=>x.id==d.id)?'Remove from watchlist':'Add to watchlist'};upd();
 b.onclick=()=>{const i=W.findIndex(x=>x.id==d.id);
  if(i>=0)W.splice(i,1);else W.push({id:d.id,name:d.name,poster:d.poster_path,last:lastAir(d),latest:lastAir(d),nw:false});
  wSave();upd();wlRender()}}
function wlRender(){
 $('wg').innerHTML=W.length?W.map((x,i)=>`<div class="wi"><button class="wp" data-w="${i}" aria-label="Open ${esc(x.name)}">${x.poster?`<img loading="lazy" src="https://image.tmdb.org/t/p/w185${x.poster}" alt="">`:`<span>${esc(x.name)}</span>`}${x.nw?'<b class="wb">New</b>':''}</button><button class="wx" data-x="${i}" aria-label="Remove ${esc(x.name)}">×</button><small>${esc(x.name)}</small></div>`).join(''):'<p class="m">Nothing saved yet. Open a TV show and tap "Add to watchlist".</p>';
 $('wc').disabled=!W.length}
$('wg').onclick=async e=>{const x=e.target.closest('[data-x]'),o=e.target.closest('[data-w]');
 if(x){W.splice(+x.dataset.x,1);wSave();wlRender();return}
 if(o){const s=W[+o.dataset.w];s.last=s.latest;s.nw=false;wSave();wlRender();$('wd').open=false;scrollTo({top:0,behavior:'smooth'});await pick('tv',s.id)}};
$('wc').onclick=async()=>{const b=$('wc');b.disabled=true;let n=0,f=0;
 try{for(let i=0;i<W.length;i++){b.textContent=`Checking ${i+1}/${W.length}…`;
   try{const d=await tm('/tv/'+W[i].id),l=lastAir(d);W[i].latest=l;W[i].poster=d.poster_path||W[i].poster;if(l>W[i].last){W[i].nw=true;n++}}catch(e){f++}}
  wSave();wlRender();
  $('wm').textContent=[n?n+' with new episodes.':'No new episodes.',f?f+' could not be checked (is the TMDB key saved?).':''].join(' ')
 }finally{b.disabled=!W.length;b.textContent='Check for new episodes'}};
wlRender();
