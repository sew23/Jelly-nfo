// Watchlist: save shows, see which have new aired episodes (TVmaze, no key). Data stays in this browser (localStorage "wl").
const WL=()=>{try{return JSON.parse(localStorage.wl||'[]')}catch(e){return[]}};
const wlSave=l=>{try{localStorage.wl=JSON.stringify(l)}catch(e){alert('Could not save the watchlist in this browser.')}};
const epKey=e=>e.season*1000+e.number,epLbl=e=>`S${pad(e.season)}E${pad(e.number)}`;
const wlToday=()=>new Date().toISOString().slice(0,10);
async function wlAired(vid){const r=await fetch(`https://api.tvmaze.com/shows/${vid}/episodes`);if(!r.ok)throw new Error('TVmaze '+r.status);
 const t=wlToday();return(await r.json()).filter(e=>e.number!=null&&e.airdate&&e.airdate<=t).sort((a,b)=>epKey(a)-epKey(b))}
const wlTop=a=>a.length?epKey(a[a.length-1]):0;
let wlDone=false;
function wlInit(){const b=$('wa');if(!b||!S.d)return;const on=WL().some(x=>x.id==S.d.id);
 b.textContent=on?'On watchlist':'Add to watchlist';b.disabled=on;b.onclick=wlAdd}
async function wlAdd(){const b=$('wa'),d=S.d,l=WL();if(!d||l.some(x=>x.id==d.id))return;
 b.disabled=true;b.textContent='Adding…';
 try{const ex=d.external_ids||{};let sh=null;
  for(const q of[ex.imdb_id&&'imdb='+ex.imdb_id,ex.tvdb_id&&'thetvdb='+ex.tvdb_id].filter(Boolean)){
   const r=await fetch('https://api.tvmaze.com/lookup/shows?'+q);if(r.ok){sh=await r.json();break}}
  if(!sh)throw new Error('Show not found on TVmaze.');
  const top=wlTop(await wlAired(sh.id));
  l.push({id:d.id,name:d.name,year:(d.first_air_date||'').slice(0,4),vid:sh.id,seen:top,top,n:0,nw:[]});
  wlSave(l);wlRender();wlInit()
 }catch(e){alert('Could not add: '+e.message);b.disabled=false;b.textContent='Add to watchlist'}}
function wlRender(){const l=WL(),tot=l.reduce((a,x)=>a+(x.n||0),0);
 $('wd').querySelector('summary').textContent='Watchlist (new episodes)'+(tot?` · ${tot} new`:'');
 $('wr').innerHTML=l.length?l.map((x,i)=>`<div class="ep"><b>${esc(x.name)}</b> <span class="m">${esc(x.year)}</span>`+
  (x.err?' <span class="m">(check failed)</span>':x.n?` <b style="color:var(--ac)">${x.n} new</b><div class="m">${esc((x.nw||[]).join(', '))}${x.n>(x.nw||[]).length?' …':''}</div>`:' <span class="m">up to date</span>')+
  `<div class="h" style="margin-top:6px"><button data-a="open" data-i="${i}">Open</button><button data-a="seen" data-i="${i}">Mark seen</button><button data-a="del" data-i="${i}">Remove</button></div></div>`).join(''):'<p class="m">No shows yet. Search a TV show and tap "Add to watchlist".</p>'}
async function wlCheck(){const l=WL(),b=$('wc');if(!l.length)return;b.disabled=true;
 try{for(let i=0;i<l.length;i++){b.textContent=`Checking ${i+1}/${l.length}…`;
   try{const a=await wlAired(l[i].vid),nw=a.filter(e=>epKey(e)>l[i].seen);
    l[i].top=wlTop(a);l[i].n=nw.length;l[i].nw=nw.slice(-3).map(epLbl);l[i].err=0}catch(e){l[i].err=1}}
  const cur=WL();l.forEach(x=>{const c=cur.find(y=>y.id==x.id);if(c)Object.assign(c,{top:x.top,n:x.n,nw:x.nw,err:x.err})});
  wlSave(cur);wlDone=true;wlRender()
 }finally{b.disabled=false;b.textContent='Check for new episodes'}}
$('wc').onclick=wlCheck;
$('wd').ontoggle=()=>{if($('wd').open&&!wlDone&&WL().length)wlCheck()};
$('wr').onclick=e=>{const t=e.target,a=t.dataset.a;if(!a)return;const l=WL(),x=l[+t.dataset.i];if(!x)return;
 if(a=='open'){$('wd').open=false;$('ty').value='tv';window.scrollTo(0,0);pick('tv',x.id);return}
 if(a=='seen'){x.seen=x.top||x.seen;x.n=0;x.nw=[]}
 if(a=='del')l.splice(+t.dataset.i,1);
 wlSave(l);wlRender();wlInit()};
wlRender();
