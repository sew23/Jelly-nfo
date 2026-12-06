// Image downloads, zip creation and file saving.
const DN=()=>{try{return JSON.parse(localStorage.dn||'[]')}catch(e){return[]}};
const dnMark=id=>{try{const l=DN();if(!l.includes(id)){l.push(id);localStorage.dn=JSON.stringify(l)}}catch(e){}};
function save(n,c){const a=document.createElement('a');a.href=URL.createObjectURL(c instanceof Blob?c:new Blob([c],{type:'text/xml'}));a.download=n;a.click()}
async function pool(t,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<t.length)await fn(t[i++])}))}
async function download(){const f={},bin={},btn=$('dl');
 const io=$('io')&&$('io').checked;
 if(io){}else if(S.ty=='movie')f['movie.nfo']=movieNfo();
 else{const inc=$('ish')&&$('ish').checked;if(inc)f['tvshow.nfo']=tvNfo();const sh=safe(S.d.name);S.sets.forEach(st=>{if(inc)f[`season${pad(st.n)}.nfo`]=seasonNfo(st);st.eps.forEach((e,i)=>f[`${sh} S${pad(st.n)}E${pad(e.episode_number)}.nfo`]=epNfo(e,i,st.n))})}
 const bad=Object.keys(f).filter(k=>new DOMParser().parseFromString(f[k],'text/xml').querySelector('parsererror'));
 if(bad.length){alert('Invalid XML in: '+bad.join(', '));return}
 btn.disabled=true;
 try{const sz=$('isz').value,W={poster:'w780',backdrop:'w1280',logo:'w500'},N={poster:'poster',backdrop:'fanart',logo:'logo'},ex=p=>p.slice(p.lastIndexOf('.')),
   U=(p,w)=>`https://image.tmdb.org/t/p/${sz=='o'?'original':w}${p}`,tasks=[],fail=[];
  for(const k of['poster','backdrop','logo']){const c=$('i_'+k);if(c&&c.checked){const p=S.img[k];tasks.push({n:N[k]+ex(p),u:U(p,W[k]),l:k})}}
  if(S.ty=='tv'){
   if($('i_season')&&$('i_season').checked)S.sets.forEach(st=>{const p=st.season.poster_path;if(p)tasks.push({n:`season${pad(st.n)}-poster${ex(p)}`,u:U(p,'w780'),l:'season '+st.n+' poster'})});
   if($('i_thumbs')&&$('i_thumbs').checked){const sh=safe(S.d.name);S.sets.forEach(st=>st.eps.forEach(e=>{if(e.still_path)tasks.push({n:`${sh} S${pad(st.n)}E${pad(e.episode_number)}-thumb${ex(e.still_path)}`,u:U(e.still_path,'w780'),l:'thumbnail S'+pad(st.n)+'E'+pad(e.episode_number)})}))}}
  if(io&&!tasks.length){alert('Tick at least one image.');return}
  let done=0;const tick=()=>{btn.textContent=tasks.length?`Downloading images ${done}/${tasks.length}…`:'Working…'};tick();
  await pool(tasks,3,async t=>{try{bin[t.n]=await getBlob(t.u)}catch(e){fail.push(t.l)}done++;tick()});
  if(fail.length)alert('Could not download: '+fail.join(', ')+'. Your browser may block image downloads. The rest is included.');
  const names=[...Object.keys(f),...Object.keys(bin)];if(!names.length){alert('Nothing to download.');return}
  if(f['tvshow.nfo'])dnMark(S.d.id);
  if(S.ty=='tv'&&!io)wlSeen(S.d.id,Math.max(0,...S.sets.flatMap(st=>st.eps.map(e=>st.n*1000+e.episode_number))));
  if(names.length==1){const n=names[0];return save(n,n in f?f[n]:bin[n])}
  const z=new JSZip();for(const k in f)z.file(k,f[k]);for(const k in bin)z.file(k,bin[k]);
  const b=await z.generateAsync({type:'blob'},m=>{btn.textContent='Zipping '+Math.round(m.percent)+'%'});
  save((S.ty=='movie'?`${safe(S.d.title)} NFO.zip`:S.batch?`${safe(S.d.name)} NFO.zip`:`${safe(S.d.name)} S${pad(S.sn)} NFO.zip`).replace(' NFO',io?' images':' NFO'),b)
 }finally{btn.disabled=false;btn.textContent='Download files'}}
