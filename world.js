/* Pocket World: saved progress, loading keepsakes, and the island map */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
const RAR0=[['common','Common','#9A9A9A'],['uncommon','Uncommon','#4FA35B'],['rare','Rare','#8E5BC0'],['super','Super rare','#3E8FD0'],['hyper','Hyper rare','#EDB51C'],['legendary','Legendary','#E5772E'],['unique','One of a kind','#DB4A66']].map(a=>({id:a[0],n:a[1],c:a[2]}));
/* looks for the islands, used in turn */
const LOOKS=[
 {id:'cream',n:'Cream loft',grass:'#E9C98F',edge:'#C99B5E',rock:'#8A5E45',wall:'#FBE6C4',wall2:'#E8C896',roof:'#D9694F',tree:'#D98A4E',floor:['#C99A66','#BF8E5A'],rug:'#B5473F',trim:'#F3CF74'},
 {id:'sage',n:'Sage nook',grass:'#9CC184',edge:'#6E9A5C',rock:'#5E5547',wall:'#EEF2DA',wall2:'#CCD9B2',roof:'#3F7F74',tree:'#4F8F5B',floor:['#8FA27A','#849870'],rug:'#2F6F68',trim:'#E9E2B0'},
 {id:'clay',n:'Clay studio',grass:'#E0976F',edge:'#B5654A',rock:'#6E3F3A',wall:'#F9D9C2',wall2:'#E2A98A',roof:'#7A4B7F',tree:'#C2566A',floor:['#B47A62','#A96F58'],rug:'#6B3F70',trim:'#FFD59A'},
 {id:'frost',n:'Frost hall',grass:'#D6E9EF',edge:'#9DBFCD',rock:'#5B7385',wall:'#F6FBFC',wall2:'#C3D9E3',roof:'#4C79A8',tree:'#7FB0B8',floor:['#9DB4C0','#91A9B6'],rug:'#3E6592',trim:'#EAF6FA'},
 {id:'blossom',n:'Blossom court',grass:'#F0BFC6',edge:'#CC8797',rock:'#7A4F63',wall:'#FFF1EC',wall2:'#F0CDCB',roof:'#B8486A',tree:'#E88FAE',floor:['#C99A9C','#BE8D91'],rug:'#93385A',trim:'#FFE1D6'},
 {id:'honey',n:'Honey house',grass:'#F2CF63',edge:'#CF9F34',rock:'#7D5A2E',wall:'#FFF6D8',wall2:'#EDD592',roof:'#5E7F3C',tree:'#8DA64A',floor:['#BFA05A','#B39450'],rug:'#4F6E35',trim:'#FFE9A0'}];
const PERK=['extra moonlight each night','longer guard range','stronger guards'];
let WINGS=[];
const GROW=[40,80,130,200,300];
const ICON={ // role icons, 24x24
 card:'<path d="M3 13L20 4l-4 17-5-6z"/>',heavy:'<path d="M5 3h14v7H5zM10 10h4v11h-4z"/>',plush:'<path d="M12 21C5 16 2 12 2 8.500 2 5 4.500 3 7.300 3c2 0 3.700 1 4.700 2.800C13 4 14.700 3 16.700 3 19.500 3 22 5 22 8.500c0 3.500-3 7.500-10 12.500z"/>',
 book:'<path d="M2 5q6-2 9 1v14q-3-3-9-1zM22 5q-6-2-9 1v14q3-3 9-1z"/>',cloth:'<path d="M8 3L2 7l2 5 3-1v10h10V11l3 1 2-5-6-4q-4 4-8 0z"/>',shiny:'<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>',
 music:'<path d="M9 4l12-2v14a3.500 3 0 1 1-3-3V7L12 8v11a3.500 3 0 1 1-3-3z"/>',travel:'<path d="M12 11C6 11 5 4 9 3c2 0 3 2 3 4 0-2 1-4 3-4 4 1 3 8-3 8zM11 12c0 6-7 7-8 3 0-2 2-3 4-3zM13 12c0 6 7 7 8 3 0-2-2-3-4-3zM11 13h2l1 9h-3z"/>'};
const icon=(r,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[r]}</svg>`;
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#F5B93A"/><circle cx="12" cy="12" r="7" fill="#FFE08A"/><path d="M12 7l1.600 3.300 3.600.5-2.600 2.500.6 3.600L12 15.200l-3.200 1.700.6-3.600-2.600-2.500 3.600-.5z" fill="#E09A1F"/></svg>';
const STAR=on=>`<svg viewBox="0 0 24 24" fill="${on?'#FFE08A':'#2C6A72'}" aria-hidden="true"><path d="M12 1.800l3.200 6.500 7.100 1-5.200 5 1.300 7.100L12 18l-6.400 3.400 1.300-7.100-5.200-5 7.100-1z"/></svg>`;

/* ---------- saved progress (this browser only) ---------- */
const KEY='pocketworld';
let P={coins:0,prog:{},slot:[],team:[],roles:{},mute:false,fast:false};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o=='object'){P={...P,...o};
 // the first version kept progress by island number
 if(Array.isArray(o.lv)){['cream','sage','clay'].forEach((id,w)=>{P.prog[id]={lv:o.lv[w]||0,best:(o.best||[])[w]||0,st:[0,1,2,3,4].map(n=>(o.stars||{})[w+'-'+n]||0)}});P.slot=['cream','sage','clay'];['lv','stars','best','seen'].forEach(k=>delete P[k])}}}catch(e){}
const saveP=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};

/* ---------- keepsakes ---------- */
let K={items:[],rar:RAR0,cols:[],from:'sample'};
const okId=x=>/^[\w-]+$/.test(String(x)),okImg=a=>typeof a=='string'&&/^data:image\/[\w.+-]+;base64,[A-Za-z0-9+\/=]+$/.test(a);
function clean(raw){ // raw: {items, rooms:{cols,by}, cfg} as Keepsakes saves them. Wishlist items aren't owned yet, so they stay out.
 const items=(Array.isArray(raw.items)?raw.items:[]).filter(i=>i&&!i.want&&okId(i.id)&&okImg(i.art)).map(i=>({id:String(i.id),name:String(i.name||'Untitled'),art:i.art,rar:String(i.rar||''),fields:(Array.isArray(i.fields)?i.fields:[]).filter(Boolean).map(c=>({k:String(c.k??''),v:String(c.v??'')})),tags:(Array.isArray(i.tags)?i.tags:[]).map(String)}));
 const L=raw.cfg&&Array.isArray(raw.cfg.rar)?raw.cfg.rar.filter(r=>r&&okId(r.id)).map(r=>({id:String(r.id),n:String(r.n||''),c:/^#[0-9a-f]{6}$/i.test(r.c)?r.c:'#9A9A9A'})):[];
 const R=raw.rooms||{},by=R.by||{},own=new Set(items.map(i=>i.id)),
  cols=(Array.isArray(R.cols)?R.cols:LOOKS.slice(0,3).filter(l=>Array.isArray(by[l.id])&&by[l.id].length).map(l=>({id:l.id,name:l.n}))).filter(c=>c&&okId(c.id)).map(c=>({id:String(c.id),name:String(c.name||'Collection').slice(0,40),items:[...new Set((Array.isArray(by[c.id])?by[c.id]:[]).filter(Boolean).map(p=>String(p.id)))].filter(id=>own.has(id))}));
 return{items,rar:L.length?L:RAR0,cols}}
/* every collection is an island; with fewer than three, plain islands fill in */
function setWings(){const L=K.cols.map(c=>({id:c.id,n:c.name,items:c.items})),spare=LOOKS.filter(l=>!L.some(x=>x.id==l.id));
 while(L.length<3){const l=spare.shift();L.push({id:l.id,n:l.n,items:[],plain:true})}
 WINGS=L.map((x,i)=>({...LOOKS[i%LOOKS.length],...x,perk:PERK[i%3]}));
 // when a collection replaces a plain island, it keeps what you built there
 WINGS.forEach((x,i)=>{const o=P.slot[i];if(!P.prog[x.id]&&o&&P.prog[o]&&LOOKS.some(l=>l.id==o)&&!WINGS.some(y=>y.id==o)){P.prog[x.id]=P.prog[o];delete P.prog[o]}});
 P.slot=WINGS.map(x=>x.id);saveP()}
const pg=w=>P.prog[WINGS[w].id]||(P.prog[WINGS[w].id]={lv:0,best:0,st:[0,0,0,0,0]});
const setK=c=>{K=c;guess.clear();P.team=P.team.filter(id=>byId(id));setWings()};
/* Opens a database only if it already exists, so Keepsakes' own data is never created or changed here */
const openIf=n=>new Promise(ok=>{let r;try{r=indexedDB.open(n)}catch(e){return ok(null)}r.onupgradeneeded=()=>{r.transaction.abort()};r.onsuccess=()=>ok(r.result);r.onerror=e=>{e.preventDefault();ok(null)};r.onblocked=()=>ok(null)});
async function readKeepsakes(){const d=await openIf('keepsakes');if(!d)return null;try{return await new Promise((ok,no)=>{const o={},t=d.transaction('kv','readonly'),s=t.objectStore('kv');
  ['items','rooms','cfg'].forEach(k=>{const q=s.get(k);q.onsuccess=()=>{o[k]=q.result;if(k=='items'&&Array.isArray(o.items))o.items.forEach(i=>{if(!i||i.art)return;const a=s.get('art:'+i.id);a.onsuccess=()=>{i.art=a.result||''}})}});
  t.oncomplete=()=>ok(o);t.onerror=t.onabort=()=>no(t.error)})}catch(e){return null}finally{d.close()}}
/* this game's own storage: loaded backup files, the last online copy and its pictures */
const own=()=>new Promise((ok,no)=>{const r=indexedDB.open('pocketworld',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function kv(fn,mode='readonly'){const d=await own();try{return await new Promise((ok,no)=>{const t=d.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
const kvGet=k=>kv(s=>s.get(k)).catch(()=>undefined),kvPut=(k,v)=>kv(s=>v==null?s.delete(k):s.put(v,k),'readwrite');
const SAMPLE=()=>({items:SAMPLES,rar:RAR0,cols:[],from:'sample'});
/* without the online copy: Keepsakes on this device, then a backup file, then samples */
async function loadLocal(){for(const [f,from] of [[readKeepsakes,'app'],[()=>kvGet('k'),'file']]){const r=await f(),c=r&&clean(r);if(c&&c.items.length)return{...c,from}}return SAMPLE()}
async function importFile(f){let j;try{j=JSON.parse(await f.text());if(j.app!='keepsakes'||!Array.isArray(j.items))throw 0}catch(e){return toast('That doesn’t look like a Keepsakes backup')}
 const c=clean(j);if(!c.items.length)return toast('No keepsakes with pictures in that file');
 setK({...c,from:'file'});let kept=true;try{await kvPut('k',{items:j.items,rooms:j.rooms,cfg:j.cfg})}catch(e){kept=false}
 closeSheet();vWorld();toast(kept?c.items.length+' keepsakes moved in':'Loaded for now, but this browser couldn’t save them')}
const pool=()=>K.items.length>=11||K.from=='sample'?K.items:K.items.concat(SAMPLES.slice(0,11-K.items.length)); // small collections borrow samples
const byId=id=>K.items.find(i=>i.id==id)||SAMPLES.find(i=>i.id==id);
/* which power a keepsake has: your choice, else guessed from its words */
const WORDS=[['book',/\b(books?|novel|comics?|manga|magazine|diary|journal|notebook|stor(y|ies)|letters?|poem|atlas|zine)\b/],['music',/\b(music|songs?|symphony|rhapsody|melody|tune|sonata|partita|vinyl|record|cassette|tape|cd|guitar|piano|drum|bell|radio|speaker|headphones?|phone|console|gameboy|game boy|camera|electronics?|clock|watch|alarm)\b/],['card',/\b(cards?|tcg|pok[eé]mon|trading|dice|games?|puzzle|ball|darts?|stickers?|pins?|badge|lego)\b/],['cloth',/\b(cloth(es|ing)?|shirt|t-?shirt|jacket|hoodie|sweater|dress|hat|cap|beanie|scarf|socks?|shoes?|sneakers?|boots?|bag|backpack|jeans|coat|gloves?)\b/],['travel',/\b(travel|ticket|souvenir|postcard|magnet|map|trip|stamp|passport|keychain|shell|photos?|coins?|charm)\b/],['shiny',/\b(jewel(le)?ry|ring|necklace|bracelet|earrings?|glass|crystal|gem|gold|silver|lamp|light|globe|perfume|mirror|candle|shiny)\b/],['plush',/\b(plush(ie)?|dolls?|teddy|bear|bunny|stuffed|fuzzy|labubu|monsters?|squishmallow|toys?|soft|blanket|pillow)\b/],['heavy',/\b(figures?|figurine|statue|model|robot|car|mug|cup|bowl|vase|tool|stone|rock|metal|sword|knife|trophy|helmet)\b/]];
const RK=Object.keys(ROLES);
/* a detail that lots of items share (like a brand) says little about one item, so it doesn't count */
const guess=new Map();
function roleOf(i){if(ROLES[P.roles[i.id]])return P.roles[i.id];if(i.role)return i.role;if(!guess.size){const n=new Map();K.items.forEach(x=>x.fields.forEach(c=>{const v=c.v.toLowerCase();n.set(v,(n.get(v)||0)+1)}));
  K.items.forEach(x=>{const t=[x.name,...x.fields.map(c=>c.v).filter(v=>n.get(v.toLowerCase())<5)].join(' ').toLowerCase(),m=WORDS.find(w=>w[1].test(t));let h=2166136261;for(const c of x.id+x.name)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>15;guess.set(x.id,m?m[0]:RK[(h>>>0)%RK.length])})}
 return guess.get(i.id)||RK[0]}
const rarOf=i=>(i.sample?RAR0:K.rar).find(r=>r.id==i.rar);
const tierOf=i=>{const L=i.sample?RAR0:K.rar,n=L.findIndex(r=>r.id==i.rar);return n<1?0:n/Math.max(1,L.length-1)};
const storyOf=i=>Math.min(1,i.fields.reduce((n,c)=>n+c.v.length,0)/160);
const tagsOf=i=>i.fields.filter(c=>c.v&&c.v.length<40&&!/^(value|price|notes?|date)$/i.test(c.k.trim())).map(c=>(c.k+'='+c.v).toLowerCase().trim()).concat((i.tags||[]).map(t=>'#'+t.toLowerCase()));
const kCard=(i,on,attr)=>{const r=rarOf(i),ro=roleOf(i);return `<button class="k ${on?'on':''}" aria-pressed="${!!on}" ${attr}>${r?`<i class="rar" style="background:${r.c}"></i>`:''}<img src="${esc(i.art)}" alt="" loading="lazy" decoding="async"><b>${esc(i.name)}</b><small>${icon(ro)}${ROLES[ro].n}</small></button>`};

/* ---------- progress rules ---------- */
const nStars=(w,n)=>pg(w).st[n]||0;
const wingOpen=w=>w==0||nStars(w-1,2)>0||nStars(w,0)>0;
const nightOpen=(w,n)=>wingOpen(w)&&(n==0||nStars(w,n-1)>0);
const nextNight=w=>{for(let n=0;n<5;n++)if(!nStars(w,n))return n;return 5};
const hardness=(w,n)=>(w<3?w*5:8+w)+n; // later islands get tougher more gently
const perks=()=>{const s=[0,0,0];WINGS.forEach((_,w)=>s[w%3]+=pg(w).lv);return{start:Math.min(150,15*s[0]),range:Math.min(.3,.03*s[1]),power:Math.min(.5,.04*s[2])}};

/* ---------- island pictures ---------- */
const iso=(x,y)=>[200+(x-y)*165,150+(x+y-1)*80]; // x,y 0..1 on the grass
function box(x,y,w,d,h,a,b,top){const p=(u,v,z)=>{const q=iso(u,v);return q[0].toFixed(1)+','+(q[1]-z).toFixed(1)};
 return `<polygon points="${p(x,y+d,0)} ${p(x+w,y+d,0)} ${p(x+w,y+d,h)} ${p(x,y+d,h)}" fill="${a}"/><polygon points="${p(x+w,y,0)} ${p(x+w,y+d,0)} ${p(x+w,y+d,h)} ${p(x+w,y,h)}" fill="${b}"/><polygon points="${p(x,y,h)} ${p(x+w,y,h)} ${p(x+w,y+d,h)} ${p(x,y+d,h)}" fill="${top}"/>`}
const tree=(x,y,c,s=1)=>{const[a,b]=iso(x,y);return `<g transform="translate(${a},${b}) scale(${s})"><ellipse rx="17" ry="7" fill="#000" opacity=".16"/><path d="M-3 0v-20h6V0z" fill="#6E4B38"/><circle cy="-34" r="18" fill="${c}"/><circle cx="-10" cy="-26" r="12" fill="${c}"/><circle cx="11" cy="-25" r="11" fill="${c}"/><circle cx="-6" cy="-41" r="7" fill="#fff" opacity=".2"/></g>`};
const lamp=(x,y)=>{const[a,b]=iso(x,y);return `<g transform="translate(${a},${b})"><circle cy="-34" r="20" fill="#FFE08A" opacity=".25"/><path d="M-1.500 0v-28h3V0z" fill="#3B3440"/><rect x="-5" y="-41" width="10" height="13" rx="3" fill="#FFE9A8" stroke="#3B3440" stroke-width="2"/></g>`};
const flowers=(x,y)=>{const[a,b]=iso(x,y);return `<g transform="translate(${a},${b})">${[[0,0,'#F2705A'],[9,3,'#FFE08A'],[-9,3,'#fff'],[2,8,'#E88FAE']].map(f=>`<path d="M${f[0]} ${f[1]}v-7" stroke="#3F7F4C" stroke-width="2"/><circle cx="${f[0]}" cy="${f[1]-9}" r="3.600" fill="${f[2]}"/>`).join('')}</g>`};
function land(w){const W=WINGS[w],lv=pg(w).lv,p=(x,y,z=0)=>{const q=iso(x,y);return q[0].toFixed(1)+','+(q[1]+z).toFixed(1)};
 const marks=(W.plain||!W.items.length?pool().filter((_,i)=>i%WINGS.length==w).map(i=>i.id):W.items).slice(0,2+lv).map(byId);
 const spots=[[.86,.62],[.52,.9],[.9,.9],[.14,.9],[.93,.26],[.7,.78],[.3,.76]];
 const m=.13,win=(u,z)=>{const a=iso(u,m+.4),b=iso(u+.065,m+.4);return `<polygon points="${a[0]},${a[1]-z} ${b[0]},${b[1]-z} ${b[0]},${b[1]-z-22} ${a[0]},${a[1]-z-22}" fill="#FFE08A"/>`};
 const col=u=>{const a=iso(u,m+.44);return `<rect x="${a[0]-4}" y="${a[1]-50}" width="8" height="50" fill="${W.wall}"/><rect x="${a[0]-6}" y="${a[1]-54}" width="12" height="6" fill="${W.wall2}"/>`};
 const door=(()=>{const a=iso(m+.18,m+.4),b=iso(m+.28,m+.4);return `<path d="M${a[0]} ${a[1]}v-26q9-12 ${b[0]-a[0]} 7v28z" fill="#4A2C3A"/>`})();
 const ap=iso(m+.23,m+.44),site=iso(.75,.2);
 let g=`<path d="M35 150L200 230V268L168 296L120 236L70 216Z" fill="${W.rock}"/><path d="M365 150L200 230V312L236 270L290 250L330 200Z" fill="${W.rock}"/><path d="M365 150L200 230V312L236 270L290 250L330 200Z" fill="#000" opacity=".18"/>
<polygon points="${p(0,1)} ${p(1,1)} ${p(1,1,14)} ${p(0,1,14)}" fill="${W.edge}"/><polygon points="${p(1,0)} ${p(1,1)} ${p(1,1,14)} ${p(1,0,14)}" fill="${W.edge}"/><polygon points="${p(1,0)} ${p(1,1)} ${p(1,1,14)} ${p(1,0,14)}" fill="#000" opacity=".12"/><polygon points="${p(0,0)} ${p(1,0)} ${p(1,1)} ${p(0,1)}" fill="${W.grass}"/>
<polygon points="${p(m+.17,m+.4)} ${p(m+.29,m+.4)} ${p(m+.29,1)} ${p(m+.17,1)}" fill="${W.wall}" opacity=".65"/>`;
 if(lv>=3){const a=iso(.66,.55);g+=`<ellipse cx="${a[0]}" cy="${a[1]}" rx="34" ry="16" fill="#5FB7C4"/><ellipse cx="${a[0]-6}" cy="${a[1]-3}" rx="16" ry="5" fill="#fff" opacity=".35"/>`}
 // building plot for a later game
 g+=`<g transform="translate(${site[0]},${site[1]})"><polygon points="0,-20 40,0 0,20 -40,0" fill="${W.edge}"/><path d="M-22 -4v-26M22 -4v-26M0 8v-26M-22 -22L0 -10L22 -22" stroke="#7A5636" stroke-width="3" fill="none"/><rect x="-15" y="-12" width="30" height="15" rx="2" fill="#FBEFD8"/><path d="M-10 -7h20M-10 -2h13" stroke="#7A5636" stroke-width="2"/></g>`;
 g+=tree(.1,.72,W.tree)+(lv>=1?tree(.05,.55,W.tree,.8)+tree(.95,.45,W.tree,.9):'');
 g+=box(m,m,.46,.4,52,W.wall2,W.edge,W.wall)+win(m+.05,18)+win(m+.36,18)+door+box(m-.02,m-.02,.5,.44,0,'none','none','none');
 g+=[m+.03,m+.15,m+.31,m+.43].map(col).join('');
 {const a=iso(m-.03,m+.44),b=iso(m+.49,m+.44),c=iso(m+.23,m+.44),d=iso(m+.49,m-.02),e=iso(m+.23,m-.02);g+=`<polygon points="${a[0]},${a[1]-54} ${b[0]},${b[1]-54} ${c[0]},${c[1]-92}" fill="${W.wall}"/><polygon points="${b[0]},${b[1]-54} ${c[0]},${c[1]-92} ${e[0]},${e[1]-92} ${d[0]},${d[1]-54}" fill="${W.roof}"/><circle cx="${c[0]}" cy="${c[1]-66}" r="7" fill="${W.roof}"/>`}
 if(lv>=2)g+=lamp(.27,.68)+lamp(.5,.68)+flowers(.28,.93)+flowers(.5,.66);
 g+=marks.map((i,n)=>[i,spots[n]]).sort((a,b)=>a[1][0]+a[1][1]-b[1][0]-b[1][1]).map(([i,s])=>{const a=iso(...s);return `<ellipse cx="${a[0]}" cy="${a[1]}" rx="23" ry="9" fill="#000" opacity=".18"/><image href="${esc(i.art)}" x="${a[0]-28}" y="${a[1]-54}" width="56" height="56" preserveAspectRatio="xMidYMax meet"/>`}).join('');
 if(lv>=4){const a=iso(.03,.3);g+=`<g transform="translate(${a[0]},${a[1]})"><path d="M-10 0L-6 -52H6L10 0z" fill="${W.wall}"/><path d="M-9 -50L0 -64 9 -50z" fill="${W.roof}"/><g transform="translate(0,-50) rotate(20)" fill="#fff" stroke="#7A5636" stroke-width="1.500">${[0,90,180,270].map(r=>`<path transform="rotate(${r})" d="M-2 0L-5 -30H5L2 0z"/>`).join('')}</g></g>`}
 if(lv>=5)g+=`<g transform="translate(330,34)"><path d="M-9 34L-5 46H5L9 34" stroke="#7A5636" fill="none" stroke-width="1.500"/><rect x="-7" y="45" width="14" height="10" rx="2" fill="#A8703F"/><path d="M0 -24a27 27 0 0 1 27 27q0 16-18 32H-9Q-27 19-27 3A27 27 0 0 1 0-24z" fill="${W.roof}"/><path d="M0-24q12 10 12 27 0 16-6 32H-6q-6-16-6-32 0-17 12-27z" fill="#FBEFD8"/></g>`;
 return `<svg class="land" viewBox="0 0 400 330" role="img" aria-label="${esc(W.n)} island, level ${lv}" ${wingOpen(w)?'':'style="filter:grayscale(.75) brightness(.6)"'}>${g}</svg>`}
function vWorld(){G=null;if(ON.next){setK(ON.next);ON.next=null}document.body.style.overflow='';
 $('#app').innerHTML=`<div class="sky"><header class="top"><h1>Pocket World</h1><div class="row" style="flex-wrap:nowrap;gap:8px"><span class="coin" aria-label="${P.coins} coins">${COIN}${P.coins}</span></div></header>
 ${K.from=='sample'?`<div class="note"><p><b>You’re playing with sample items.</b> Bring in your own from a Keepsakes backup file.</p><label class="btn" style="cursor:pointer">Load my keepsakes<input type="file" id="imp" accept="application/json,.json" hidden></label></div>`:''}${ON.st=='err'&&ON.ok?`<div class="note"><p><b>Your online keepsakes didn’t load.</b> ${esc(ON.msg)}</p><button class="btn" data-ref>Try again</button></div>`:''}
 <div class="isles">${WINGS.map((W,w)=>{const nn=nextNight(w),lv=pg(w).lv,op=wingOpen(w);return `<section class="isle">${land(w)}<h2>${esc(W.n)}</h2>${op?`<p class="mut">${nn<5?'Thieves are due on night '+(nn+1):pg(w).best?'Endless record: wave '+pg(w).best:'All five nights guarded'}</p><div class="nights">${[0,1,2,3,4].map(n=>`<button data-night="${w}-${n}" class="${n==nn?'next':''}" aria-label="Night ${n+1}, ${nStars(w,n)} stars" ${nightOpen(w,n)?'':'disabled'}>${n+1}<small>${'★'.repeat(nStars(w,n))}</small></button>`).join('')}</div><div class="row">${nn==5?`<button class="btn" data-night="${w}-e">Endless night</button>`:`<button class="btn" data-night="${w}-${nn}">Guard night ${nn+1}</button>`}${lv<5?`<button class="btn alt" data-grow="${w}">Grow ${COIN.replace('<svg','<svg class="ic"')}${GROW[lv]}</button>`:''}</div><p class="mut" style="margin-top:12px">${lv<5?`Level ${lv} of 5. Growing gives ${W.perk}.`:`Fully grown, with ${W.perk}.`}</p>`:`<p class="mut">Guard night 3 at ${esc(WINGS[w-1].n)} to open this island.</p>`}</section>`}).join('')}</div>
 <div class="soon"><button class="btn quiet" data-keeps>My keepsakes and powers</button><p class="mut" style="margin-top:14px">The empty plots are saved for the next games: Lost & Found, The Curator, Keepsake Battler and Memory Dungeon.</p></div></div>`}
const closeSheet=()=>{$('#sheet').innerHTML='';SH=null};
let SH=null,G=null;
const sheet=(h,lock)=>{$('#sheet').innerHTML=`<div class="scrim" ${lock?'':'data-close'}></div><div class="panel" role="dialog" aria-modal="true">${h}</div>`};
const hd=t=>`<div class="hd"><h2>${t}</h2><button class="x" data-close aria-label="Close">×</button></div>`;

/* ---------- team picker ---------- */
function autoTeam(){const L=[...pool()].sort((a,b)=>tierOf(b)-tierOf(a)),out=[],used=new Set();for(const i of L)if(out.length<6&&!used.has(roleOf(i))){used.add(roleOf(i));out.push(i.id)}for(const i of L)if(out.length<6&&!out.includes(i.id))out.push(i.id);return out}
function openTeam(w,n){if(P.team.length!=6||P.team.some(id=>!pool().some(i=>i.id==id)))P.team=autoTeam();SH={k:'team',w,n,q:''};
 sheet(`${hd(n=='e'?'Endless night at '+esc(WINGS[w].n):'Night '+(n+1)+' at '+esc(WINGS[w].n))}<p class="mut">Choose 6 guards. Five of your other keepsakes go in the vault for them to protect.</p><div class="team" id="tm"></div><input class="in" id="tq" type="search" placeholder="Search your keepsakes" aria-label="Search your keepsakes"><div class="pick" id="pk"></div><div class="row foot"><button class="btn alt" data-auto>Pick for me</button><button class="btn" data-start>Start the night</button></div>`);drawTeam()}
function drawTeam(){const t=P.team.map(byId);$('#tm').innerHTML=[0,1,2,3,4,5].map(n=>t[n]?`<button class="k" data-tg="${t[n].id}" aria-label="Remove ${esc(t[n].name)}"><img src="${esc(t[n].art)}" alt=""></button>`:'<div class="k none"></div>').join('');$('[data-start]').disabled=t.length!=6;drawPick()}
function drawPick(){const q=SH.q.toLowerCase(),L=pool().filter(i=>(i.name+' '+i.fields.map(c=>c.v).join(' ')+' '+ROLES[roleOf(i)].n).toLowerCase().includes(q));$('#pk').innerHTML=L.length?L.map(i=>kCard(i,P.team.includes(i.id),`data-tg="${i.id}"`)).join(''):'<p class="mut" style="grid-column:1/-1">Nothing matches that search.</p>'}

/* ---------- keepsakes and powers ---------- */
function openKeeps(tab='items'){SH={k:'keeps',tab};const n=K.items.length+' keepsakes';
 const src={net:ON.sess?n+' from your full online collection.':n+' from the shared online copy. Anything hidden from visitors stays out.',app:n+' from the Keepsakes app on this device.',file:n+' from your backup file.',sample:'These are samples.'}[K.from];
 const fileBtn=`<label class="btn quiet" style="cursor:pointer">Load a backup file<input type="file" id="imp" accept="application/json,.json" hidden></label>`;
 const acct=!ON.ok?'':ON.sess?`<div class="row" style="align-items:center"><p style="flex:1">Signed in as ${esc(ON.sess.email)}</p><button class="btn quiet" data-so>Sign out</button></div>`:`<details><summary>Sign in to include hidden keepsakes</summary><p class="mut">Use your Keepsakes email and password. The game still only reads.</p><form id="sif"><input class="in" id="sie" type="email" autocomplete="username" autocapitalize="none" placeholder="Email" aria-label="Email" required><input class="in" id="sip" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required><button class="btn">Sign in</button></form></details>`;
 sheet(`${hd('My keepsakes')}<p class="mut">${src} Nothing here can change your real collection.</p><div class="row">${ON.ok?'<button class="btn" data-ref>Refresh from online</button>':''}${K.from=='net'?'':fileBtn}${K.from=='file'?'<button class="btn quiet" data-drop>Remove file</button>':''}</div>${acct}<div class="seg"><button data-kt="items" class="${tab=='items'?'on':''}">Items</button><button data-kt="powers" class="${tab=='powers'?'on':''}">What powers do</button></div>${tab=='items'?`<p class="mut">Each item gets a power from its name and details. Change any you like. Rarer items hit harder, longer details reach further, and guards that share a detail make each other stronger.</p><div class="list">${pool().map(i=>`<div class="li"><img src="${esc(i.art)}" alt="" loading="lazy"><div><b>${esc(i.name)}</b><select data-role="${i.id}" aria-label="Power for ${esc(i.name)}">${RK.map(r=>`<option value="${r}" ${roleOf(i)==r?'selected':''}>${ROLES[r].n}</option>`).join('')}</select></div></div>`).join('')}</div>`:`<div class="list">${RK.map(r=>`<div class="li" style="padding:12px"><span style="color:${ROLES[r].c};display:flex">${icon(r)}</span><div><b>${ROLES[r].n}</b>${ROLES[r].d}</div></div>`).join('')}</div>`}`)}

document.addEventListener('click',e=>{const t=e.target.closest('button,.scrim');if(!t||t.disabled)return;const D=t.dataset;
 if('close' in D)return closeSheet();
 if(D.night){const[w,n]=D.night.split('-');return openTeam(+w,n=='e'?'e':+n)}
 if(D.grow){const w=+D.grow,c=GROW[pg(w).lv];if(P.coins<c)return toast('You need '+(c-P.coins)+' more coins. Guard a night to earn some.');P.coins-=c;pg(w).lv++;saveP();vWorld();return toast(WINGS[w].n+' grew to level '+pg(w).lv)}
 if(D.tg){const n=P.team.indexOf(D.tg);if(n>-1)P.team.splice(n,1);else if(P.team.length>=6)return toast('Your team is full. Tap a guard to swap it out.');else P.team.push(D.tg);saveP();return drawTeam()}
 if('auto' in D){P.team=autoTeam();saveP();return drawTeam()}
 if('start' in D){const{w,n}=SH;saveP();closeSheet();return startMuseum(w,n)}
 if('keeps' in D)return openKeeps();
 if(D.kt)return openKeeps(D.kt);
 if('drop' in D){kvPut('k',null).catch(()=>{});setK(SAMPLE());vWorld();return openKeeps()}
 if('ref' in D)return refresh(t);
 if('so' in D)return signOut()});
document.addEventListener('input',e=>{if(e.target.id=='tq'){SH.q=e.target.value;drawPick()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id=='imp'&&t.files[0])importFile(t.files[0]);if(t.dataset.role){P.roles[t.dataset.role]=t.value;saveP();toast(byId(t.dataset.role).name+' is now a '+ROLES[t.value].n)}});
document.addEventListener('gesturestart',e=>e.preventDefault());
(function(){const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');x.fillStyle='#14505A';x.fillRect(0,0,180,180);x.fillStyle='#FFE08A';x.beginPath();x.arc(128,50,20,0,7);x.fill();x.fillStyle='#8A5E45';x.beginPath();x.moveTo(24,106);x.lineTo(156,106);x.lineTo(92,164);x.fill();x.fillStyle='#9CC184';x.beginPath();x.ellipse(90,106,66,20,0,0,7);x.fill();x.fillStyle='#FBEFD8';x.fillRect(62,66,54,38);x.fillStyle='#F2705A';x.beginPath();x.moveTo(54,68);x.lineTo(89,40);x.lineTo(124,68);x.fill();x.fillStyle='#4A2C3A';x.fillRect(82,82,14,22);const l=document.createElement('link');l.rel='apple-touch-icon';l.href=c.toDataURL('image/png');document.head.appendChild(l)})();
/* start: show the last online copy at once, then check for anything new */
async function start(){await onInit();let c=ON.ok?await kvGet('net'):null;c=c&&clean(c);
 if(c&&c.items.length){setK({...c,from:'net'});vWorld();checkOnline(true);return}
 if(ON.ok&&await checkOnline(false,m=>{$('#app').innerHTML=`<p class="boot">${m}</p>`}))return;
 setK(await loadLocal());vWorld()}
addEventListener('DOMContentLoaded',()=>start().catch(e=>{setK(SAMPLE());vWorld()}));
