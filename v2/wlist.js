// Watchlist page: poster grid, checks for new episodes on load. Tap poster = open show, eye = mark seen, download = open with new episodes loaded.
try{$('tk').value=localStorage.tk||'';$('ok').value=localStorage.ok||''}catch(e){}
const svg=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`,
 IC={eye:svg('<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>'),dl:svg('<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>')};
function draw(){const v=WL().sort((a,b)=>isNew(b)-isNew(a));
 $('wg').innerHTML=v.length?v.map(x=>`<div class="wi"><button class="wp" data-a="open" data-id="${x.id}" aria-label="Open ${esc(x.name)}">${x.poster?`<img loading="lazy" src="https://image.tmdb.org/t/p/w342${x.poster}" alt="">`:`<span>${esc(x.name)}</span>`}${isNew(x)?`<b class="wb">${x.n>1?x.n+' new':'New'}</b>`:''}</button><button class="wo wx" data-a="del" data-id="${x.id}" aria-label="Remove ${esc(x.name)}">×</button><button class="wo" style="top:42px" data-a="seen" data-id="${x.id}" aria-label="Mark seen">${IC.eye}</button><button class="wo" style="top:82px" data-a="dl" data-id="${x.id}" aria-label="Open with new episodes">${IC.dl}</button><div class="wt">${esc(x.name)}</div>${x.rating?`<span class="chip"><b>★</b> ${esc(x.rating)}</span>`:''}${x.year?`<span class="chip">${esc(x.year)}</span>`:''}</div>`).join(''):'<p class="m" style="grid-column:1/-1">Nothing saved yet. Open a TV show on the home page and tap "Add to watchlist".</p>';
 $('wc').disabled=!v.length}
$('wg').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const l=WL(),x=l.find(y=>y.id==b.dataset.id);if(!x)return;const a=b.dataset.a;
 if(a=='open'){location.href='index.html?show='+x.id;return}
 if(a=='dl'){location.href='index.html?show='+x.id+(isNew(x)?'&from='+(x.seen||0):'&latest=1');return}
 if(a=='seen'){x.seen=Math.max(x.seen||0,x.top||0);x.n=0}
 if(a=='del'){if(!confirm('Remove '+x.name+' from the watchlist?'))return;l.splice(l.indexOf(x),1)}
 wlSave(l);draw()};
async function check(){const b=$('wc'),l=WL();if(!l.length)return;
 if(!K().t){$('wm').textContent='Save your TMDB key on the home page first.';return}
 b.disabled=true;let f=0;
 try{for(let i=0;i<l.length;i++){b.textContent=`Checking ${i+1}/${l.length}…`;const x=l[i];
   try{const d=await tm('/tv/'+x.id,'&append_to_response=external_ids'),t=d.last_episode_to_air;let top=t?t.season_number*1000+t.episode_number:0,a=null;
    x.name=d.name;x.poster=d.poster_path||x.poster;x.year=(d.first_air_date||'').slice(0,4);x.rating=d.vote_count>0?(+d.vote_average).toFixed(1):'';
    try{if(!x.vid){const ex=d.external_ids||{},q=ex.imdb_id?'imdb='+ex.imdb_id:ex.tvdb_id?'thetvdb='+ex.tvdb_id:'';
      if(q){const r=await fetch('https://api.tvmaze.com/lookup/shows?'+q);if(r.ok)x.vid=(await r.json()).id}}
     if(x.vid){a=await wlAired(x.vid);if(a.length)top=Math.max(top,epKey(a[a.length-1]))}}catch(e){}
    if(x.seen==null)x.seen=top;
    x.top=top;x.n=top>x.seen?Math.max(1,a?a.filter(e=>epKey(e)>x.seen).length:0):0
   }catch(e){f++}}
  const cur=WL();l.forEach(x=>{const c=cur.find(y=>y.id==x.id);if(c)Object.assign(c,{name:x.name,poster:x.poster,year:x.year,rating:x.rating,vid:x.vid,top:x.top,n:x.n,seen:c.seen??x.seen})});
  wlSave(cur);draw();const n=cur.filter(isNew).length;
  $('wm').textContent=[n?n+' with new episodes.':'No new episodes.',f?f+' could not be checked.':''].join(' ')
 }finally{b.disabled=!WL().length;b.textContent='Check now'}}
$('bk').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'nfo-maker',v:1,wl:WL(),dn:DN()},null,1)],{type:'application/json'}));a.download='nfo-maker-watchlist.json';a.click()};
$('rb').onclick=()=>$('rf').click();
$('rf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(!j||j.app!='nfo-maker'||!Array.isArray(j.wl))throw 0;
  const cur=WL(),ids=new Set(cur.map(x=>String(x.id)));let add=0;const num=v=>Number.isFinite(v)?v:null;
  j.wl.forEach(x=>{if(!x||!Number.isFinite(+x.id)||typeof x.name!='string'||ids.has(String(x.id)))return;
   cur.push({id:+x.id,name:x.name,poster:typeof x.poster=='string'&&/^\/[\w.-]+$/.test(x.poster)?x.poster:null,year:String(x.year||'').slice(0,4),rating:String(x.rating||'').slice(0,4),vid:+x.vid||null,seen:num(x.seen),top:num(x.top),n:+x.n||0});add++});
  wlSave(cur);(Array.isArray(j.dn)?j.dn:[]).filter(Number.isFinite).forEach(dnMark);
  draw();$('wm').textContent=`Restored ${add} show${add==1?'':'s'}.`;check()
 }catch(err){alert('That is not an NFO Maker watchlist backup.')}};
$('wc').onclick=check;draw();check();
