/* Reads keepsakes from the Supabase database that Keepsakes uses.
   Signed out: the shared copy that visitors see (ks_pub, ks_pub_img).
   Signed in: the full collection (ks_data, ks_img).
   Everything here is a GET, apart from signing in and out. Nothing in the database is ever written. */
const ON=(()=>{const c=window.KEEPSAKES_ONLINE||{},url=String(c.url||'').trim().replace(/\/+$/,''),key=String(c.key||'').trim();
 // pages inside Claude can't reach other sites, so don't try there
 return{ok:!window.claude&&/^(https:\/\/[\w.-]+|http:\/\/localhost:\d+)$/.test(url)&&/^sb_publishable_[\w-]+$/.test(key),url,key,sess:null,st:'',msg:'',next:null,busy:null}})();
async function net(path,o={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
 try{const r=await fetch(ON.url+path,{method:o.body?'POST':'GET',signal:c.signal,cache:'no-store',headers:{apikey:ON.key,...(o.body?{'Content-Type':'application/json'}:{}),...(o.token?{Authorization:'Bearer '+o.token}:{})},body:o.body?JSON.stringify(o.body):undefined});
  const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch(e){}
  if(!r.ok)throw Object.assign(new Error((j&&(j.message||j.msg||j.error_description))||'Error '+r.status),{http:r.status});return j}finally{clearTimeout(t)}}
/* sign-in: this game keeps its own session, so it never disturbs the one in Keepsakes */
const keepSess=j=>{ON.sess={a:j.access_token,r:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,email:j.user&&j.user.email||ON.sess&&ON.sess.email||''};return kvPut('sess',ON.sess).catch(()=>{})};
async function onInit(){if(ON.ok)ON.sess=await kvGet('sess')||null}
async function token(){if(!ON.sess)return'';if(ON.sess.exp<Date.now()+60000)try{await keepSess(await net('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:ON.sess.r}}))}catch(e){if(e.http>=400&&e.http<500&&e.http!=429){ON.sess=null;kvPut('sess',null).catch(()=>{});return''}throw e}return ON.sess.a}
const rows=async p=>net('/rest/v1/'+p,{token:await token()});
async function allRows(p){const L=[];for(;;){const r=await rows(p+'&limit=500&offset='+L.length);L.push(...r);if(r.length<500)return L}}
/* returns true when keepsakes were loaded and shown. quiet: a copy is already on screen */
function checkOnline(quiet,say=()=>{}){if(!ON.busy)ON.busy=check(quiet,say).finally(()=>ON.busy=null);return ON.busy}
async function check(quiet,say){
 try{say('Looking for your keepsakes…');await token();const full=!!ON.sess,L=await allRows(full?'ks_data?select=key,data&deleted=is.false&order=key':'ks_pub?select=key,data&order=key');
  const sig=(full?'full':'shared')+JSON.stringify(L),was=await kvGet('net');ON.st='ok';ON.msg='';if(was&&was.sig==sig&&K.from=='net')return true;
  const M=new Map(L.map(r=>[r.key,r.data])),of=t=>[...M].filter(([k,d])=>k.startsWith(t+':')&&d&&okId(k.slice(t.length+1))).map(([k,d])=>[k.slice(t.length+1),d]);
  const items=of('item').filter(([,d])=>!d.want&&d.ah).map(([id,d])=>({...d,id})),table=full?'ks_img':'ks_pub_img',cache=new Set(),q=[...items];let n=0,bad=0;
  if(!items.length)throw Object.assign(new Error(full?'There are no keepsakes in the database yet.':'Turn on “Share my keepsakes” in Keepsakes settings, or sign in here.'),{plain:true});
  // pictures: only ones that are new or changed get downloaded
  await Promise.all(Array.from({length:6},async()=>{while(q.length){const i=q.shift(),k='img:'+i.id+'|'+i.ah;cache.add(k);let a=await kvGet(k);
   if(!okImg(a)){try{const g=await rows(table+'?select=data&key=eq.'+encodeURIComponent('item:'+i.id));a=g[0]&&g[0].data}catch(e){a=null}if(okImg(a))kvPut(k,a).catch(()=>{});else bad++}
   i.art=a||'';say('Bringing in your keepsakes: '+(++n)+' of '+items.length)}}));
  if(bad==items.length)throw new Error('The pictures wouldn’t load.');
  const ord=(L,o)=>{const p=new Map((Array.isArray(o)?o:[]).map((x,n)=>[x,n]));return L.sort((a,b)=>(p.get(a.id)??1e6)-(p.get(b.id)??1e6))},o=M.get('order')||{},cols=ord(of('col').map(([id,d])=>({...d,id})),full?M.get('colorder'):o.c);
  const raw={sig:bad?'':sig,items:ord(items,o.i),rooms:{cols:cols.map(c=>({id:c.id,name:c.name})),by:Object.fromEntries(cols.map(c=>[c.id,c.places]))},cfg:{rar:(M.get('cfg')||{}).rar}};
  try{await kvPut('net',raw);await kv(s=>{const r=s.getAllKeys();r.onsuccess=()=>r.result.forEach(k=>{if(String(k).startsWith('img:')&&!cache.has(k))s.delete(k)})},'readwrite')}catch(e){}
  ON.next={...clean(raw),from:'net'};
  // never swap keepsakes in the middle of a night or an open sheet; the map picks them up next time it's drawn
  if(!G&&!SH){vWorld();if(quiet)toast('Your keepsakes were updated')}return true}
 catch(e){ON.st='err';ON.msg=e.plain?e.message:e.http?'The database said: '+e.message:'Check your connection.';if(quiet&&!G&&!SH&&K.from!='net')vWorld();return false}}
async function refresh(btn){if(btn){btn.disabled=true;btn.textContent='Checking…'}SH=null;const ok=await checkOnline(false,m=>{if(btn&&btn.isConnected)btn.textContent=m.replace('Bringing in your keepsakes: ','')});if(G)return;closeSheet();vWorld();toast(ok?'Your keepsakes are up to date':ON.msg)}
async function signIn(){const em=$('#sie').value.trim(),pw=$('#sip').value,b=$('#sif button');b.disabled=true;b.textContent='Signing in…';
 try{await keepSess(await net('/auth/v1/token?grant_type=password',{body:{email:em,password:pw}}))}catch(e){b.disabled=false;b.textContent='Sign in';return toast(e.http?e.message:'Check your connection and try again.')}
 if(ON.busy)await ON.busy;refresh(b)}
async function signOut(){const t=ON.sess&&ON.sess.a;ON.sess=null;await kvPut('sess',null).catch(()=>{});if(t)net('/auth/v1/logout?scope=local',{body:{},token:t}).catch(()=>{});
 if(ON.busy)await ON.busy;await kvPut('net',null).catch(()=>{});closeSheet();if(!await checkOnline(false)){setK(await loadLocal());vWorld()}toast('Signed out')}
document.addEventListener('submit',e=>{if(e.target.id=='sif'){e.preventDefault();signIn()}});
