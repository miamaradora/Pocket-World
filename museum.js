/* Night at the Museum: drawing, sound and touch. The rules are in sim.js. */
const TORCH='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="9.500" width="9" height="5" rx="1.500" fill="#17333A"/><path d="M10 9.500L14 7v10l-4-2.500z" fill="#F2705A"/><path d="M16.500 12H23M16.300 8.500L21.500 5M16.300 15.500L21.500 19" stroke="#17333A" stroke-width="2" stroke-linecap="round"/></svg>';
const MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z" fill="#FFE08A"/></svg>';
let AC=null,dg=null;
function snd(k){if(P.mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
 const now=AC.currentTime;if(snd[k]&&now-snd[k]<.06)return;snd[k]=now;
 const S={shot:[[520,760,.05,.02]],boom:[[140,60,.14,.07]],beam:[[900,1300,.1,.018]],caught:[[620,320,.12,.04]],place:[[330,440,.09,.05]],up:[[440,660,.09,.05],[660,880,.12,.05,.08]],grab:[[300,180,.25,.08]],lost:[[260,90,.5,.09]],saved:[[523,523,.1,.05],[784,784,.16,.05,.1]],wave:[[196,196,.3,.06],[233,233,.4,.06,.18]],torch:[[1000,1500,.12,.04]],won:[[523,523,.14,.06],[659,659,.14,.06,.13],[784,784,.3,.06,.26]]}[k];
 (S||[]).forEach(([a,b,d,v,w=0])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=k=='boom'||k=='lost'?'sine':'triangle';o.frequency.setValueAtTime(a,now+w);o.frequency.exponentialRampToValueAtTime(b,now+w+d);g.gain.setValueAtTime(v,now+w);g.gain.exponentialRampToValueAtTime(.0005,now+w+d);o.connect(g).connect(AC.destination);o.start(now+w);o.stop(now+w+d+.02)})}catch(e){}}
const imgs=new Map();
const pic=i=>{let m=imgs.get(i.id);if(!m||m.src0!=i.art){m=new Image();m.src0=i.art;m.src=i.art;imgs.set(i.id,m)}return m};
function drawPic(x,id,cx,by,s,flip){const i=byId(id),m=i&&pic(i);if(!m||!m.complete||!m.naturalWidth)return;const r=s/Math.max(m.naturalWidth,m.naturalHeight),w=m.naturalWidth*r,h=m.naturalHeight*r;x.save();x.translate(cx,by);if(flip)x.scale(-1,1);x.drawImage(m,-w/2,-h,w,h);x.restore()}

function startMuseum(w,n){const endless=n=='e',L=pool(),mine=new Set(WINGS[w].items),rest=L.filter(i=>!P.team.includes(i.id)).map(i=>[i,Math.random()+(mine.has(i.id)?1:0)]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(a=>a[0]);
 const g=mkGame({wing:w,night:endless?2:n,idx:hardness(w,endless?2:n),endless,perk:perks(),vault:rest.map(i=>i.id),team:P.team.map(byId).map(i=>({id:i.id,role:roleOf(i),tier:tierOf(i),story:storyOf(i),tags:tagsOf(i)}))});
 G={g,w,n,endless,sel:null,pick:null,fx:[],paused:false,done:false,last:0,acc:0,hud:'',shake:0};
 document.body.style.overflow='hidden';
 $('#app').innerHTML=`<div class="game"><div class="hud"><button data-pause aria-label="Pause"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><span class="ml" id="ml" aria-label="Moonlight"></span><span class="wv" id="wv"></span><button data-fast id="fs" aria-label="Game speed"></button></div><div class="vault" id="vt"></div><div class="stage" id="stage"><canvas id="cv" aria-label="Museum floor"></canvas><button class="btn go" id="go" data-go></button></div><div class="dock" id="dock"></div></div>`;
 const cv=$('#cv');G.cv=cv;G.x=cv.getContext('2d');G.ro=new ResizeObserver(fit);G.ro.observe($('#stage'));fit();
 $('#stage').addEventListener('pointerdown',tapStage);G.team=P.team.map(byId);G.team.concat(rest).forEach(pic);
 drawDock();hud();const me=G;requestAnimationFrame(function f(t){if(G!==me){me.ro.disconnect();return}frame(t);requestAnimationFrame(f)})}
function fit(){if(!G)return;const r=$('#stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width||!r.height)return;G.cv.width=r.width*d;G.cv.height=r.height*d;const s=Math.min(r.width/W,r.height/(H+6));G.view={s,ox:(r.width-W*s)/2,oy:(r.height-H*s)/2,d};G.bg=mkBg()}

/* the empty museum floor, drawn once */
function mkBg(){const{g,view:v}=G,Z=WINGS[G.w],k=v.s*v.d,c=document.createElement('canvas');c.width=G.cv.width;c.height=G.cv.height;const x=c.getContext('2d');
 x.fillStyle='#0B2B30';x.fillRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,v.ox*v.d,v.oy*v.d);
 x.fillStyle=Z.floor[0];x.fillRect(0,0,W,H);x.fillStyle=Z.floor[1];for(let i=0;i<18;i++)for(let j=0;j<24;j++)if((i+j)%2)x.fillRect(i*20,j*20,20,20);
 x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1;for(let i=0;i<18;i++)for(let j=0;j<24;j++){x.beginPath();if((i+j)%2){x.moveTo(i*20+10,j*20);x.lineTo(i*20+10,j*20+20)}else{x.moveTo(i*20,j*20+10);x.lineTo(i*20+20,j*20+10)}x.stroke()}
 const Pt=g.path.P,line=(w2,c2,dy=0)=>{x.beginPath();Pt.forEach((p,i)=>i?x.lineTo(p[0],p[1]+dy):x.moveTo(p[0],p[1]+dy));x.lineWidth=w2;x.strokeStyle=c2;x.lineJoin='round';x.lineCap='butt';x.stroke()};
 line(35,'rgba(0,0,0,.25)',2);line(33,Z.trim);line(28,Z.rug);x.setLineDash([3,9]);line(1.500,'rgba(255,255,255,.22)');x.setLineDash([]);
 // top wall with frames and the way in
 x.fillStyle=Z.wall2;x.fillRect(0,0,W,20);x.fillStyle=Z.roof;x.fillRect(0,18,W,4);
 const door=Pt[0][0];for(let i=0;i<7;i++){const a=26+i*51;if(Math.abs(a-door)<34)continue;x.fillStyle=Z.trim;x.fillRect(a-12,2,24,14);x.fillStyle=['#7FB3C8','#D98A7A','#8FB07C','#C9A0C4'][i%4];x.fillRect(a-9.500,4.500,19,9);x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(a-3,8,2,0,7);x.fill()}
 x.fillStyle='#14262B';x.fillRect(door-17,0,34,22);x.fillStyle='#FFE08A';x.fillRect(door-19,0,3,22);x.fillRect(door+16,0,3,22);
 x.strokeStyle=Z.roof;x.lineWidth=4;x.strokeRect(2,2,W-4,H-4);
 // plinth stands
 g.slots.forEach(([a,b])=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(a,b+13,18,7,0,0,7);x.fill();x.fillStyle='#CDBB9C';x.beginPath();x.roundRect(a-15,b-3,30,17,4);x.fill();x.fillStyle='#F7EBD3';x.beginPath();x.roundRect(a-17,b-8,34,13,4);x.fill()});
 // the vault
 const e=Pt[Pt.length-1];x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(e[0],e[1]+13,33,12,0,0,7);x.fill();x.fillStyle='#C99433';x.beginPath();x.roundRect(e[0]-30,e[1]-4,60,20,6);x.fill();x.fillStyle='#F2C14E';x.beginPath();x.roundRect(e[0]-32,e[1]-10,64,13,6);x.fill();
 return c}
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.75)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return c})();
const dark=document.createElement('canvas');

const SKIN=['#F0C39A','#C98F62','#8D5B3E','#E3AE84'];
function drawThief(x,t,time){const D=THIEVES[t.k],s=D.sz,boss=t.k=='boss',run=t.k=='runner',sh=t.k=='shade',step=t.stun>0?0:Math.sin(time*(run?16:9)+t.u);
 x.save();x.translate(t.x,t.y+6);x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(0,0,10*s,4*s,0,0,7);x.fill();x.scale(s*(t.face||1),s);if(sh)x.globalAlpha=.82;x.rotate(step*.05);
 x.lineWidth=1.500;x.strokeStyle='#221A2B';
 if(!sh){x.fillStyle='#221A2B';x.beginPath();x.ellipse(-4,-1-Math.max(0,step)*3,4,2.600,0,0,7);x.ellipse(4,-1-Math.max(0,-step)*3,4,2.600,0,0,7);x.fill()}
 if(!t.loot&&!sh&&!run){x.fillStyle='#A8875A';x.beginPath();x.ellipse(-9,-11,6,7,.2,0,7);x.fill();x.stroke();x.fillStyle='#7A5C38';x.fillRect(-11,-19,4,3)}
 // body
 x.beginPath();if(sh){x.moveTo(-9,0);x.quadraticCurveTo(-11,-22,0,-24);x.quadraticCurveTo(11,-22,9,0);x.lineTo(5,-3);x.lineTo(1.500,0);x.lineTo(-2,-3);x.lineTo(-5.500,0);x.closePath();x.fillStyle='#6D5C9E'}else{x.roundRect(-8,-18,16,17,6);x.fillStyle=boss?'#4A2140':'#F4F0E6'}
 x.fill();if(!sh&&!boss){x.save();x.clip();x.fillStyle=t.k=='bruiser'?'#C4483A':run?'#2F8C7D':'#33304A';for(let i=0;i<4;i++)x.fillRect(-9,-17+i*5,18,2.600);x.restore()}x.stroke();
 if(boss){x.fillStyle='#F2C14E';x.beginPath();x.arc(0,-10,1.300,0,7);x.arc(0,-5.500,1.300,0,7);x.fill();x.fillStyle='#8E2F3E';x.beginPath();x.moveTo(-8,-17);x.lineTo(-14,-1);x.lineTo(-6,-3);x.fill();x.stroke()}
 // head and mask
 x.fillStyle=sh?'#D9D2EE':SKIN[t.u%4];x.beginPath();x.arc(0,-24,7.500,0,7);x.fill();x.stroke();
 if(t.k=='bruiser'){x.fillStyle='rgba(60,40,40,.35)';x.beginPath();x.arc(0,-22.500,6.500,.2,2.940);x.fill()}
 x.fillStyle='#221A2B';x.fillRect(-7,-27,14.200,4.800);x.fillStyle='#fff';const dz=t.stun>0||t.conf>0;x.beginPath();x.arc(1,-24.600,1.700,0,7);x.arc(5,-24.600,1.700,0,7);x.fill();x.fillStyle='#221A2B';x.beginPath();x.arc(dz?.5:1.600,-24.600,.8,0,7);x.arc(dz?5.500:5.600,-24.600,.8,0,7);x.fill();
 if(boss){x.fillStyle='#221A2B';x.fillRect(-10,-32,20,2.500);x.fillRect(-6.500,-43,13,12);x.fillStyle='#C4483A';x.fillRect(-6.500,-34.500,13,2.500);x.beginPath();x.strokeStyle='#5A3A2A';x.moveTo(2,-19.500);x.quadraticCurveTo(6,-22,9,-19);x.moveTo(2,-19.500);x.quadraticCurveTo(-2,-22,-5,-19);x.stroke()}
 else if(run){x.fillStyle='#F2705A';x.beginPath();x.arc(0,-28,7,3.140,0);x.fill();x.fillRect(0,-29,12,2.400)}
 else if(!sh){x.fillStyle='#33304A';x.beginPath();x.ellipse(-1,-30.500,8,3.200,-.15,0,7);x.fill();x.fillRect(-1.500,-35,2,3)}
 else{x.fillStyle='#6D5C9E';x.beginPath();x.arc(0,-25,9,3.300,6.100);x.lineTo(4,-29);x.fill()}
 x.restore();
 const top=t.y-(boss?46:32)*s;
 if(t.loot){x.save();x.fillStyle='rgba(255,224,138,.9)';x.beginPath();x.arc(t.x,top-9,14,0,7);x.fill();x.restore();drawPic(x,t.loot.id,t.x,top+2,22)}
 if(t.hp<t.max){const bw=20*s;x.fillStyle='rgba(20,20,30,.7)';x.fillRect(t.x-bw/2-1,top-(t.loot?30:4),bw+2,5);x.fillStyle=t.loot?'#F2705A':'#FFE08A';x.fillRect(t.x-bw/2,top-(t.loot?29:3),bw*Math.max(0,t.hp/t.max),3)}
 if(dz){x.fillStyle=t.stun>0?'#E88FAE':'#7CC4EA';x.font='800 12px Nunito,sans-serif';x.textAlign='center';for(let i=0;i<3;i++){const a=time*5+i*2.100;x.fillText(t.stun>0?'♥':'?',t.x+Math.cos(a)*10,t.y-28*s+Math.sin(a)*3)}}
 if(t.slow>0&&!sh){x.strokeStyle='#A5D48E';x.lineWidth=2;x.beginPath();x.ellipse(t.x,t.y+6,12*s,5*s,0,0,7);x.stroke()}}

function frame(now){const v=G.view,g=G.g;if(!v)return;let dt=Math.min(.05,(now-G.last)/1000||0);G.last=now;
 if(!G.paused&&!g.over){const sp=P.fast?2:1;G.acc+=dt*sp;while(G.acc>1/60){step(g,1/60);G.acc-=1/60}}
 if(!G.paused){for(const e of g.ev)addFx(e);g.ev.length=0;G.fx.forEach(f=>f.a+=dt);G.fx=G.fx.filter(f=>f.a<f.d);G.shake=Math.max(0,G.shake-dt)}
 const x=G.x,k=v.s*v.d,sk=G.shake>0?Math.sin(now/18)*3*G.shake:0,time=g.t;
 x.setTransform(1,0,0,1,0,0);x.drawImage(G.bg,0,0);x.setTransform(k,0,0,k,(v.ox+sk)*v.d,v.oy*v.d);
 const placing=G.sel&&G.sel!='torch',e=g.path.P[g.path.P.length-1];
 if(placing)g.slots.forEach(([a,b],i)=>{if(g.guards.some(q=>q.slot==i))return;const p=1+.08*Math.sin(now/180);x.strokeStyle='#FFE08A';x.lineWidth=3;x.beginPath();x.ellipse(a,b-2,20*p,12*p,0,0,7);x.stroke()});
 const pk=g.guards.find(q=>q.id==G.pick);if(pk){const S=stats(g,pk);x.fillStyle='rgba(255,239,200,.16)';x.strokeStyle='rgba(255,239,200,.8)';x.lineWidth=1.500;x.beginPath();x.arc(pk.x,pk.y,S.range,0,7);x.fill();x.stroke()}
 const ins=g.vault.filter(z=>z.st=='in');ins.forEach((z,i)=>drawPic(x,z.id,e[0]+(i-(ins.length-1)/2)*13,e[1]-3+(i%2)*3,25));
 // everything that stands on the floor, back to front
 const all=g.guards.map(q=>({y:q.y,q})).concat(g.thieves.filter(t=>t.s>0||t.y>-20).map(t=>({y:t.y,t}))).sort((a,b)=>a.y-b.y);
 for(const o of all){if(o.t){drawThief(x,o.t,time);continue}const q=o.q,hop=q.hit>0?-5:Math.sin(time*2.200+q.slot)*1.200;
  x.fillStyle=ROLES[q.role].c;x.beginPath();x.ellipse(q.x,q.y-2,13,5,0,0,7);x.fill();drawPic(x,q.id,q.x,q.y+1+hop,40+q.lv*3,q.face<0);
  for(let i=0;i<q.lv;i++){x.fillStyle='#F2705A';x.beginPath();x.arc(q.x+(i-(q.lv-1)/2)*8,q.y+9,2.800,0,7);x.fill()}}
 // night, with pools of light
 const dw=Math.ceil(W/2),dh=Math.ceil(H/2);if(dark.width!=dw){dark.width=dw;dark.height=dh}const y=dark.getContext('2d');y.globalCompositeOperation='source-over';y.clearRect(0,0,dw,dh);y.fillStyle='rgba(8,24,44,.56)';y.fillRect(0,0,dw,dh);y.globalCompositeOperation='destination-out';
 const L=(a,b,r,al=1)=>{y.globalAlpha=al;y.drawImage(glow,(a-r)/2,(b-r)/2,r,r)};g.guards.forEach(q=>L(q.x,q.y-10,74+q.lv*8));L(e[0],e[1],84);L(g.path.P[0][0],10,54,.7);g.thieves.forEach(t=>L(t.x,t.y-12,t.loot?60:36,t.loot?1:.7));if(placing)g.slots.forEach(s=>L(s[0],s[1],46,.8));
 G.fx.forEach(f=>{if(f.k=='torch')L(f.x,f.y,120,1-f.a/f.d)});y.globalAlpha=1;x.imageSmoothingEnabled=true;x.drawImage(dark,0,0,W,H);
 for(const f of G.fx){const p=f.a/f.d,q=1-p;x.globalAlpha=q;
  if(f.k=='shot'){x.globalAlpha=1;const a=f.x+(f.ex-f.x)*p,b=f.y+(f.ey-f.y)*p-Math.sin(p*3.140)*10;x.fillStyle=f.c;x.strokeStyle='#fff';x.lineWidth=1.500;x.beginPath();x.arc(a,b,f.role=='plush'?7:4.500,0,7);x.fill();x.stroke()}
  else if(f.k=='boom'||f.k=='aura'){x.strokeStyle=f.c;x.lineWidth=f.k=='boom'?6*q:2.500;x.globalAlpha=q*(f.k=='aura'?.55:1);x.beginPath();x.arc(f.x,f.y,f.r*(f.k=='boom'?.3+.7*p:p),0,7);x.stroke()}
  else if(f.k=='beam'){x.strokeStyle=f.c;x.lineCap='round';x.lineWidth=13*q;x.globalAlpha=.4*q;x.beginPath();x.moveTo(f.x,f.y-12);x.lineTo(f.ex,f.ey-8);x.stroke();x.globalAlpha=q;x.strokeStyle='#fff';x.lineWidth=4*q;x.stroke()}
  else if(f.k=='torch'){x.fillStyle='rgba(255,240,190,.5)';x.beginPath();x.arc(f.x,f.y,62,0,7);x.fill()}
  else if(f.k=='puff'){x.fillStyle='#FBEFD8';for(let i=0;i<7;i++){const a=i*.9,r=(6+20*p)*f.sz;x.beginPath();x.arc(f.x+Math.cos(a)*r,f.y-12+Math.sin(a)*r*.7,5*q*f.sz,0,7);x.fill()}}
  else if(f.k=='txt'){x.font='800 '+(f.big?17:13)+'px Nunito,sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(11,43,48,.85)';const a=Math.max(50,Math.min(W-50,f.x));x.strokeText(f.s,a,f.y-20*p);x.fillStyle=f.c;x.fillText(f.s,a,f.y-20*p)}
  x.globalAlpha=1}
 hud();if(g.over&&!G.done){G.done=true;setTimeout(()=>G&&G.g===g&&finish(),700)}}
function addFx(e){const F=(o)=>G.fx.push({a:0,...o}),name=e.id&&byId(e.id)?byId(e.id).name:'';snd(e.k);
 if(e.k=='shot')F({...e,d:.16});else if(e.k=='boom')F({...e,d:.35});else if(e.k=='aura')F({...e,d:.5});else if(e.k=='beam')F({...e,d:.28});else if(e.k=='torch')F({...e,d:.8});
 else if(e.k=='caught'){F({k:'puff',x:e.x,y:e.y,sz:e.sz,d:.45});F({k:'txt',s:'+'+e.r,c:'#FFE08A',x:e.x,y:e.y-18,d:.8})}
 else if(e.k=='earn')F({k:'txt',s:'+'+e.r,c:'#8FE6D8',x:e.x,y:e.y-34,d:1});
 else if(e.k=='up'||e.k=='place')F({k:'boom',x:e.x,y:e.y,r:34,c:'#FFE08A',d:.35});
 else if(e.k=='grab'){G.shake=.4;say(name+' was grabbed! Stop them before the door.')}
 else if(e.k=='saved'){F({k:'txt',big:1,s:'Saved!',c:'#fff',x:e.x,y:e.y-30,d:1.200});say(name+' is safe again.')}
 else if(e.k=='lost'){G.shake=.6;say(name+' got away tonight.')}
 else if(e.k=='wave')say(e.w==0?'Here they come.':'Wave '+(e.w+1)+'.')}
const say=s=>{G.say=s;G.sayT=performance.now();const t=$('#tip');if(t)t.textContent=s};
const HINT=()=>{const g=G.g;if(G.sel=='torch')return 'Tap the floor to shine the flashlight.';if(G.sel)return 'Now tap a glowing plinth.';if(!g.guards.length)return 'Tap a guard, then a plinth beside the carpet.';if(g.wave<0)return 'Place more guards, or let the thieves in.';if(G.say&&performance.now()-G.sayT<4000)return G.say;return 'Tap a placed guard to make it stronger.'};
/* only touch the page when something shown there has changed */
function put(id,h){const e=$(id);if(e&&G['c'+id]!==h){G['c'+id]=h;e.innerHTML=h}}
function hud(){const g=G.g,m=Math.floor(g.ml);put('#ml',MOON+m);put('#wv',g.wave<0?(G.endless?'Endless':'Night '+(G.n+1)):'Wave '+(g.wave+1)+(G.endless?'':' of 5'));put('#fs',P.fast?'2×':'1×');
 put('#vt',g.vault.map(z=>`<i class="v-${z.st}"><img src="${esc(byId(z.id).art)}" alt="${esc(byId(z.id).name)}, ${{in:'safe',out:'being carried off',lost:'lost tonight'}[z.st]}"></i>`).join('')+`<span>${(n=>n?n+' being carried off':saved(g)+' of 5 safe')(g.vault.filter(z=>z.st=='out').length)}</span>`);
 const go=$('#go'),show=!g.over&&(g.wave<0||g.rest!==null);if(go){go.hidden=!show;go.style.display=show?'':'none';if(show)put('#go',g.wave<0?'Let them in':`Wave ${g.wave+2} in ${Math.ceil(g.rest)}s. Start now`)}
 const key=[G.sel,G.pick,g.guards.map(q=>q.id+q.lv).join(),g.team.map(t=>g.ml>=t.cost?1:0).join(''),Math.ceil(g.flash),G.pick&&g.guards.find(q=>q.id==G.pick)?m>=upCost(g.guards.find(q=>q.id==G.pick)):''].join('|');if(dg)document.querySelectorAll('.cards [data-card]').forEach(c=>c.classList.toggle('sel',c.dataset.card==G.sel)); // never rebuild the cards under a finger
 else if(key!=G.key){G.key=key;drawDock()}
 const t=$('#tip'),h=t&&HINT();if(t&&t.textContent!=h)t.textContent=h}
function drawDock(){const g=G.g,q=g.guards.find(z=>z.id==G.pick);if(!$('#dock'))return;
 if(q){const S=stats(g,q),R=ROLES[q.role],i=byId(q.id),c=upCost(q);$('#dock').innerHTML=`<div class="gp"><img src="${esc(i.art)}" alt=""><div><b>${esc(i.name)}</b>${R.n}, level ${q.lv}. ${R.d}.${S.set?' Set bonus +'+S.set*8+'%.':''}${S.boost?' Sped up by an alarm.':''}</div><button class="x" data-unpick aria-label="Close" style="margin:0">×</button></div><div class="gb">${q.lv<3?`<button class="btn" data-up ${g.ml<c?'disabled':''}>Upgrade ${MOON.replace('<svg','<svg class="ic"')}${c}</button>`:'<button class="btn" disabled>Fully upgraded</button>'}<button class="btn quiet" data-back>Take back +${Math.round(q.spent*.75)}</button></div>`;return}
 $('#dock').innerHTML=`<div class="cards">${g.team.map(t=>{const i=byId(t.id),on=g.guards.some(z=>z.id==t.id);return `<button data-card="${t.id}" class="${on?'used':g.ml<t.cost?'poor':''} ${G.sel==t.id?'sel':''}" aria-label="${esc(i.name)}, ${ROLES[t.role].n}, costs ${t.cost}${on?', placed':''}"><span class="rl" style="background:${ROLES[t.role].c}">${icon(t.role)}</span><img src="${esc(i.art)}" alt="">${t.cost}</button>`}).join('')}<button class="torch ${G.sel=='torch'?'sel':''} ${g.flash>0?'poor':''}" data-torch aria-label="Flashlight">${TORCH}${g.flash>0?Math.ceil(g.flash)+'s':'Light'}</button></div><p class="tip" id="tip" role="status">${esc(HINT())}</p>`}
const toFloor=e=>{const r=$('#stage').getBoundingClientRect(),v=G.view;return[(e.clientX-r.left-v.ox)/v.s,(e.clientY-r.top-v.oy)/v.s]};
const slotAt=(x,y,m=27)=>{let b=-1,d=m;G.g.slots.forEach(([a,c],i)=>{const q=Math.hypot(a-x,c-6-y);if(q<d){d=q;b=i}});return b};
function tryPlace(id,s){const g=G.g,t=g.team.find(z=>z.id==id);if(g.guards.some(q=>q.slot==s))return say('That plinth is taken.');if(g.ml<t.cost)return say('You need '+(t.cost-Math.floor(g.ml))+' more moonlight.');if(place(g,id,s))G.sel=null}
function tapStage(e){if(e.target.closest('button')||G.paused||G.g.over)return;const[x,y]=toFloor(e),g=G.g;
 if(G.sel=='torch'){if(torch(g,x,y))G.sel=null;return}
 const s=slotAt(x,y);if(s<0){G.pick=null;if(G.sel)G.sel=null;return}
 const q=g.guards.find(z=>z.slot==s);if(q){G.sel=null;G.pick=G.pick==q.id?null:q.id;return}
 if(G.sel)tryPlace(G.sel,s);else{G.pick=null;say('Pick a guard below first.')}}
/* tap a card to choose it, or drag it straight onto a plinth */
document.addEventListener('pointerdown',e=>{const c=G&&!G.paused&&e.target.closest('[data-card]');if(!c)return;const id=c.dataset.card,g=G.g;if(g.guards.some(q=>q.id==id)){G.sel=null;G.pick=id;return}
 dg={id,x:e.clientX,y:e.clientY,was:G.sel==id};G.sel=id;G.pick=null;if(g.ml<g.team.find(t=>t.id==id).cost)say('Not enough moonlight for that guard yet.')});
document.addEventListener('pointermove',e=>{if(!dg||!G)return;if(!dg.el&&Math.hypot(e.clientX-dg.x,e.clientY-dg.y)>10){dg.el=new Image();dg.el.src=byId(dg.id).art;dg.el.className='ghost';document.body.appendChild(dg.el)}if(dg.el){dg.el.style.left=e.clientX+'px';dg.el.style.top=e.clientY+'px'}});
const drop=e=>{if(!dg)return;const d=dg;dg=null;if(d.el){d.el.remove();if(G&&e.type=='pointerup'){const s=slotAt(...toFloor(e),36);if(s>-1)tryPlace(d.id,s)}}else if(d.was&&G)G.sel=null};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
function pause(){if(!G||G.done||G.paused)return;G.paused=true;sheet(`<div class="mid"><h2>Paused</h2><p class="mut" style="margin-top:6px">The thieves are waiting politely.</p></div><div class="row"><button class="btn" style="flex:1" data-resume>Keep playing</button><button class="btn quiet" data-mute>Sound ${P.mute?'off':'on'}</button><button class="btn quiet" data-leave>Leave the night</button></div>`,true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function finish(){const g=G.g,w=G.w,n=G.n,s=g.over=='won'?starsFor(saved(g)):0;let coins,h;
 if(G.endless){const waves=g.wave;coins=waves*6;const rec=waves>pg(w).best;if(rec)pg(w).best=waves;h=`<h2>${rec?'New record':'The night is over'}</h2><p>You held out for ${waves} wave${waves==1?'':'s'} and caught ${g.caught} thieves.</p>`}
 else if(s){const was=nStars(w,n);coins=15+n*3+Math.min(w,4)*5+(was?0:15)+Math.max(0,s-was)*10;pg(w).st[n]=Math.max(s,was);const lost=5-saved(g);
  h=`<div class="stars" role="img" aria-label="${s} of 3 stars">${[1,2,3].map(i=>STAR(i<=s)).join('')}</div><h2 style="margin-top:12px">${s==3?'Everything is safe':'The museum made it to morning'}</h2><p style="margin-top:6px">You caught ${g.caught} thieves${lost?' and lost '+lost+' treasure'+(lost==1?'':'s')+' for the night':''}.${s<3?' Save all five for 3 stars.':''}</p>`}
 else{coins=4+g.wave*2;h=`<h2>The vault is empty</h2><p style="margin-top:6px">Your real keepsakes are fine. Try upgrading early, and use the flashlight on thieves carrying something.</p>`}
 P.coins+=coins;saveP();snd(s||G.endless?'won':'lost');G.paused=true;const more=!G.endless&&s&&n<4,open3=!G.endless&&s&&n==2&&w<WINGS.length-1;
 sheet(`<div class="mid">${h}<p class="coin" style="margin-top:14px;font-size:20px">${COIN}+${coins} coins</p>${open3?`<p style="margin-top:8px"><b>${esc(WINGS[w+1].n)} is open.</b></p>`:''}</div><div class="row">${more?`<button class="btn" style="flex:1" data-again="${n+1}">Night ${n+2}</button>`:`<button class="btn" style="flex:1" data-again="${n}">Play again</button>`}<button class="btn alt" style="flex:1" data-home>Back to my world</button></div>`,true)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!G||t.disabled)return;const D=t.dataset,g=G.g;
 if('pause' in D)pause();
 else if('resume' in D){G.paused=false;G.last=performance.now();closeSheet()}
 else if('mute' in D){P.mute=!P.mute;saveP();t.textContent='Sound '+(P.mute?'off':'on')}
 else if('leave' in D||'home' in D){closeSheet();vWorld();scrollTo(0,0)}
 else if(D.again){const w=G.w,n=D.again=='e'?'e':+D.again;vWorld();openTeam(w,n)}
 else if('fast' in D){P.fast=!P.fast;saveP()}
 else if('go' in D)startWave(g);
 else if('torch' in D){if(g.flash>0)say('The flashlight is recharging.');else{G.pick=null;G.sel=G.sel=='torch'?null:'torch'}}
 else if('unpick' in D)G.pick=null;
 else if('up' in D){const q=g.guards.find(z=>z.id==G.pick);q&&upgrade(g,q)}
 else if('back' in D){const q=g.guards.find(z=>z.id==G.pick);if(q){takeBack(g,q);G.pick=null}}});
