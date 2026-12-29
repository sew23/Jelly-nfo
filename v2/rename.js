// Rename videos: paste file names, preview, download rename.bat and undo.bat (zipped). Never touches files itself.
const VID=/\.(mkv|mp4|avi|m4v|mov|wmv|ts|m2ts|webm|srt|ass|ssa|sub|idx|vtt)$/i;
const SKIP=/\.(txt|nfo|jpe?g|png|gif|webp|xml|bat|zip|rar|7z|db|ini|url|exe|sfv|md5|log)$/i;
const parseEp=(n,noext)=>{const b=noext?n:n.replace(/\.[^.]+$/,'');
 if(/[Ee]\d{1,3}[\s._-]*[Ee]\d{1,3}/.test(b))return null;
 const m=b.match(/[Ss](\d{1,2})[\s._-]*[Ee](\d{1,3})/)||b.match(/(?<!\d)(\d{1,2})x(\d{2,3})(?!\d)/)||b.match(/season[\s._-]*(\d+)[\s._-]*episode[\s._-]*(\d+)/i);
 if(m)return[+m[1],+m[2]];
 const q=b.match(/(?<![A-Za-z])e(?:p(?:isode)?)?[\s._-]*(\d{1,4})(?![A-Za-z0-9])/i)||b.match(/[\s._]-[\s._]*(\d{1,4})(?=[\s._\[(-]|$)/)||b.match(/^(\d{1,3})(?=[\s._-]|$)/);
 return q&&!(+q[1]>=1900&&+q[1]<2100)?['',+q[1]]:null};
// Last resort: if names have no clear episode marker, use the one number that differs in every name.
const toks=b=>[...b.matchAll(/(?<![A-Za-z0-9])\d{1,4}(?![A-Za-z0-9])/g)].map(m=>+m[0]);
function guessEps(rows){const need=rows.filter(r=>r.e===''&&toks(r.b).length&&!/[Ee]\d{1,3}[\s._-]*[Ee]\d{1,3}/.test(r.b)),T=need.map(r=>toks(r.b));
 if(need.length<2)return 0;const len=Math.min(...T.map(t=>t.length)),ok=[];
 for(let k=0;k<len;k++){const v=T.map(t=>t[k]);if(new Set(v).size==v.length&&v.every(n=>n>0&&n<1900))ok.push(k)}
 if(ok.length!=1)return 0;need.forEach((r,i)=>{r.e=T[i][ok[0]]});return need.length}
const extOf=n=>(n.match(/((?:\.[A-Za-z]{2,3})?\.(?:srt|ass|ssa|sub|idx|vtt))$/i)||n.match(/(\.[^.]+)$/))[1];
let R=[];
$('rd').ontoggle=()=>{if($('rd').open&&!$('rs').value&&S.d&&S.d.name)$('rs').value=safe(S.d.name)};
$('rp').onclick=()=>{if(!$('rs').value.trim()){alert('Enter the show name first.');return}
 const sd=$('rsn').value.replace(/\D/g,''),rx=$('rx').value.trim().replace(/^\./,''),all=$('rl').value.split('\n').map(x=>x.trim().replace(/[,;]+$/,'').replace(/^["']+|["']+$/g,'').trim()).filter(Boolean),lines=all.filter(x=>!SKIP.test(x)),
  noExt=!rx&&lines.some(o=>!VID.test(o));
 R=lines.map(o=>{const v=VID.test(o),p=parseEp(o,!v)||['',''],x=v?extOf(o):(rx?'.'+rx:'');return{o:v?o:o+x,b:v?o.replace(/\.[^.]+$/,''):o,s:p[0]===''?sd:p[0],e:p[1],x}});
 const gs=guessEps(R);
 $('rr').innerHTML=R.length?`<p class="m" id="rc"></p><p class="m">${all.length-lines.length?(all.length-lines.length)+' other lines ignored. ':''}${noExt?'Some names have no extension. If they are videos, type the extension (like mkv) in the box and tap Preview again. ':''}${!sd&&R.some(r=>r.s===''&&r.e!=='')?'Some names only have an episode number. Type the season in the season box and tap Preview again. ':''}${gs?`For ${gs} files the episode number was taken from the one number that changes between names. Check them. `:''}Fix any row marked "Set season and episode". Nothing is renamed until you run the .bat on your PC.</p>`+
  R.map((r,i)=>`<div class="ep"><small class="m">${esc(r.o)}</small><div class="h" style="margin-top:4px"><input data-r="${i}" data-k="s" value="${r.s}" placeholder="S" inputmode="numeric" style="width:64px"><input data-r="${i}" data-k="e" value="${r.e}" placeholder="E" inputmode="numeric" style="width:64px"><span id="rn${i}" style="align-self:center"></span></div></div>`).join('')+
  '<button id="rb" style="margin-top:14px;width:100%;padding:12px">Download rename scripts (zip)</button>':'<p class="m">No video or subtitle file names found.</p>';
 if(R.length){rUpd();$('rb').onclick=rBat}};
$('rr').oninput=e=>{const t=e.target;if(t.dataset.r==null)return;t.value=t.value.replace(/\D/g,'');R[+t.dataset.r][t.dataset.k]=t.value;rUpd()};
$('rs').oninput=()=>{if(R.length)rUpd()};
function rUpd(){const show=safe($('rs').value),cnt={};
 R.forEach(r=>{r.n=r.s&&r.e&&show?`${show} S${pad(r.s)}E${pad(r.e)}${r.x}`:'';if(r.n){const k=r.n.toLowerCase();cnt[k]=(cnt[k]||0)+1}});
 R.forEach((r,i)=>{r.st=!r.n?'manual':r.n==r.o?'same':cnt[r.n.toLowerCase()]>1?'conflict':'ok';
  const el=$('rn'+i);el.textContent={manual:'Set season and episode',same:'Already correct',conflict:'Duplicate name, skipped',ok:'→ '+r.n}[r.st];el.style.color=r.st=='ok'?'var(--ok)':'var(--mu)'});
 $('rc').textContent=`${R.filter(r=>r.st=='ok').length} of ${R.length} files will be renamed`}
async function rBat(){const ok=R.filter(r=>r.st=='ok');if(!ok.length){alert('Nothing to rename.');return}
 const q=s=>s.replace(/%/g,'%%'),head=['@echo off','chcp 65001 >nul','cd /d "%~dp0"'],
 ren=[...head,...ok.map(r=>`if exist "${q(r.n)}" (echo Skipped, already exists: "${q(r.n)}") else (ren "${q(r.o)}" "${q(r.n)}")`),'echo Done.','pause'],
 und=[...head,...ok.map(r=>`if exist "${q(r.n)}" if not exist "${q(r.o)}" ren "${q(r.n)}" "${q(r.o)}"`),'echo Undone.','pause'],
 z=new JSZip();z.file('rename.bat',ren.join('\r\n')+'\r\n');z.file('undo.bat',und.join('\r\n')+'\r\n');
 save('Rename scripts.zip',await z.generateAsync({type:'blob'}))}
