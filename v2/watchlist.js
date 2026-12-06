// Watchlist storage shared by the home page and watchlist.html. Stored in this browser only (localStorage "wl").
// Item: {id,name,poster,year,rating,vid (TVmaze id),seen,top,n}. seen/top = season*1000+episode.
const WL=()=>{try{return JSON.parse(localStorage.wl||'[]')}catch(e){return[]}};
const wlSave=l=>{try{localStorage.wl=JSON.stringify(l)}catch(e){}};
const DN=()=>{try{return JSON.parse(localStorage.dn||'[]')}catch(e){return[]}};
const dnMark=id=>{try{const l=DN();if(!l.includes(id)){l.push(id);localStorage.dn=JSON.stringify(l)}}catch(e){}};
const isNew=x=>(x.top||0)>(x.seen||0);
const epKey=e=>e.season*1000+e.number;
async function wlAired(vid){const r=await fetch(`https://api.tvmaze.com/shows/${vid}/episodes`);if(!r.ok)throw new Error('TVmaze '+r.status);
 const t=new Date().toISOString().slice(0,10);return(await r.json()).filter(e=>e.number!=null&&e.airdate&&e.airdate<=t).sort((a,b)=>epKey(a)-epKey(b))}
function wlSeen(id,key){const l=WL(),x=l.find(y=>y.id==id);if(!x)return;x.seen=Math.max(x.seen||0,key);if(!isNew(x))x.n=0;wlSave(l)}
function wlBadge(){const el=$('wn');if(!el)return;const n=WL().filter(isNew).length;el.textContent=n?` · ${n} new`:''}
function wlInit(){const d=S.d,h=$('cfg').querySelector('h3');if(!h||S.ty!='tv')return;
 h.insertAdjacentHTML('afterend','<button id="wa" style="margin-top:6px"></button>');
 const b=$('wa'),upd=()=>{b.textContent=WL().some(x=>x.id==d.id)?'Remove from watchlist':'Add to watchlist'};upd();
 b.onclick=()=>{const l=WL(),i=l.findIndex(x=>x.id==d.id);
  if(i>=0)l.splice(i,1);else l.push({id:d.id,name:d.name,poster:d.poster_path,year:(d.first_air_date||'').slice(0,4),rating:d.vote_count>0?(+d.vote_average).toFixed(1):'',seen:null,top:null,n:0});
  wlSave(l);upd();wlBadge()}}
wlBadge();
