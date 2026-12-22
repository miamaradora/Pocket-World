/* Night at the Museum: the rules, with no drawing in here.
   Change numbers in ROLES, THIEVES and nightWaves to rebalance the game. */
const T=40,W=360,H=480; // tile size and floor size
const ROLES={
 card:{n:'Thrower',d:'Quick shots at one thief',c:'#ef6f5b',range:98,cd:.55,dmg:9},
 heavy:{n:'Stomper',d:'Slow stomps that hit a whole group',c:'#c98a4b',range:78,cd:1.8,dmg:25,splash:46},
 plush:{n:'Hugger',d:'Hugs a thief so they can’t move',c:'#e88fae',range:68,cd:2.8,dmg:15,stun:1.4},
 book:{n:'Storyteller',d:'Slows every thief nearby',c:'#7fb069',range:84,cd:.5,dmg:3.4,slow:.55},
 cloth:{n:'Trickster',d:'Confuses a thief into walking back',c:'#5fa8d3',range:86,cd:3.4,dmg:11,confuse:1.5},
 shiny:{n:'Dazzler',d:'Long beam that hits everyone in line',c:'#ffd166',range:140,cd:2,dmg:22},
 music:{n:'Alarm',d:'Speeds up guards close by',c:'#f4a259',range:92,cd:1.5,dmg:7,boost:.35},
 travel:{n:'Lucky charm',d:'Earns moonlight, throws a little',c:'#6fd0c0',range:84,cd:1.1,dmg:5.5,earn:9}
};
const THIEVES={
 sneak:{n:'Sneak',hp:40,sp:33,r:8,sz:1},
 runner:{n:'Runner',hp:26,sp:60,r:7,sz:.85},
 bruiser:{n:'Bruiser',hp:135,sp:23,r:16,sz:1.3},
 shade:{n:'Shade',hp:62,sp:38,r:12,sz:1},   // can't be slowed
 boss:{n:'The Collector',hp:620,sp:20,r:60,sz:1.7}
};
const MAPS=[
 {path:[[1,-1],[1,2],[7,2],[7,5],[1,5],[1,8],[7,8],[7,10],[4,10]],slots:[[3,1],[6,1],[5,3],[2,4],[4,4],[4,6],[6,7],[2,7],[5,9],[2,9]]},
 {path:[[4,-1],[4,2],[1,2],[1,6],[4,6],[4,4],[7,4],[7,10],[2,10]],slots:[[2,1],[5,1],[2,4],[3,5],[6,3],[6,5],[3,7],[5,7],[5,9],[3,9]]},
 {path:[[7,-1],[7,3],[4,3],[4,1],[1,1],[1,5],[6,5],[6,8],[1,8],[1,10],[6,10]],slots:[[5,2],[2,2],[3,4],[5,4],[3,6],[5,6],[7,7],[2,7],[3,9],[5,9]]}
];
/* difficulty: starting toughness, extra per night, extra per wave */
let HP0=1.5,HPN=.22,HPW=.5;
const ctr=([x,y])=>[x*T+T/2,y*T+T/2];
function mkPath(m){const P=m.path.map(ctr),seg=[];let L=0;for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,l,s:L});L+=l}
 return{P,L,at(s){s=Math.max(0,Math.min(L,s));let k=seg[seg.length-1];for(const q of seg)if(s<=q.s+q.l){k=q;break}const f=(s-k.s)/k.l;return[k.a[0]+(k.b[0]-k.a[0])*f,k.a[1]+(k.b[1]-k.a[1])*f]}}}
function rnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* wave w (0-based) of a night; idx runs 0..14 across the three wings */
function nightWave(idx,w,boss){const R=rnd(idx*97+w*13+5),n=Math.round(5+w*2+idx*.55),out=[];let t=0;
 for(let i=0;i<n;i++){const r=R();let k='sneak';
  if(w>=1&&r<.26)k='runner';else if((idx>=1||w>=3)&&w>=1&&r<.42)k='bruiser';else if(idx>=3&&r<.62)k='shade';
  out.push({k,t});t+=(k=='runner'?.65:1.25)*(1-Math.min(.45,idx*.02+w*.025))}
 if(boss)out.push({k:'boss',t:t*.5});return out}
const upCost=(g)=>Math.round(g.cost*(g.lv==1?.9:1.6)/5)*5;
/* team: [{id,role,tier 0..1,story 0..1,tags:[..]}], vault: [ids] */
function mkGame({wing=0,night=0,endless=false,team,vault,perk={start:0,range:0,power:0}}){
 const idx=wing*5+night;
 const g={wing,night,idx,endless,team:team.map(t=>({...t,cost:Math.round((45+t.tier*35+(t.role=='travel'?5:0))/5)*5})),path:mkPath(MAPS[wing]),slots:MAPS[wing].slots.map(ctr),
  vault:vault.map(id=>({id,st:'in'})),ml:160+perk.start,perk,wave:-1,waves:endless?Infinity:5,q:[],wt:0,rest:null,thieves:[],guards:[],ev:[],flash:0,t:0,over:null,caught:0,uid:1};
 return g}
const emit=(g,k,o)=>g.ev.push({k,...o});
const saved=g=>g.vault.filter(v=>v.st!='lost').length;
function startWave(g){if(g.over||g.q.length||(g.rest===null&&g.wave>=0))return false;if(g.rest>0)g.ml+=Math.round(g.rest*2);
 g.wave++;g.rest=null;g.wt=0;const w=g.wave;g.q=nightWave(g.idx,w,g.endless?w%6==5:(g.night==4&&w==4));emit(g,'wave',{w});return true}
function place(g,id,slot){const t=g.team.find(x=>x.id==id);if(!t||g.over||g.ml<t.cost||g.guards.some(q=>q.id==id||q.slot==slot))return false;
 g.ml-=t.cost;const[x,y]=g.slots[slot];g.guards.push({...t,slot,x,y,lv:1,spent:t.cost,cool:.3,earn:0,hit:0});emit(g,'place',{x,y});return true}
function upgrade(g,q){const c=upCost(q);if(q.lv>=3||g.ml<c)return false;g.ml-=c;q.spent+=c;q.lv++;emit(g,'up',{x:q.x,y:q.y});return true}
function takeBack(g,q){g.ml+=Math.round(q.spent*.75);g.guards=g.guards.filter(z=>z!==q)}
/* power, range and speed after rarity, level, story, sets and island perks */
function stats(g,q){const R=ROLES[q.role],mates=g.guards.filter(o=>o!==q&&o.tags.some(t=>q.tags.includes(t))).length;
 const boost=g.guards.filter(o=>o!==q&&o.role=='music'&&Math.hypot(o.x-q.x,o.y-q.y)<=ROLES.music.range*(1+.08*(o.lv-1))).reduce((m,o)=>Math.max(m,ROLES.music.boost+.1*(o.lv-1)),0);
 return{set:Math.min(3,mates),boost,dmg:R.dmg*Math.pow(1.7,q.lv-1)*(1+.5*q.tier)*(1+.08*Math.min(3,mates))*(1+g.perk.power),range:R.range*(1+.08*(q.lv-1)+.12*q.story+g.perk.range),cd:R.cd/(1+boost),long:1+.25*(q.lv-1)}}
function hurt(g,th,d){if(th.gone)return;th.hp-=d;th.flash=.12;if(th.hp<=0){th.gone=true;g.ml+=THIEVES[th.k].r;g.caught++;if(th.loot){th.loot.st='in';emit(g,'saved',{x:th.x,y:th.y,id:th.loot.id});th.loot=null}emit(g,'caught',{x:th.x,y:th.y,sz:THIEVES[th.k].sz,r:THIEVES[th.k].r})}}
function torch(g,x,y){if(g.flash>0||g.over)return false;g.flash=14;emit(g,'torch',{x,y});g.thieves.forEach(t=>{if(Math.hypot(t.x-x,t.y-y)<62){t.stun=Math.max(t.stun,1.8);hurt(g,t,16+g.idx*2)}});return true}
function step(g,dt){if(g.over)return;g.t+=dt;g.flash=Math.max(0,g.flash-dt);
 if(g.rest!==null){g.rest-=dt;if(g.rest<=0){g.rest=0;startWave(g)}}
 if(g.q.length){g.wt+=dt;while(g.q.length&&g.q[0].t<=g.wt){const k=g.q.shift().k,D=THIEVES[k],m=HP0*(1+g.idx*HPN)*(1+Math.max(0,g.wave)*HPW),[x,y]=g.path.at(0);g.thieves.push({u:g.uid++,k,hp:D.hp*m,max:D.hp*m,s:0,dir:1,x,y,slow:0,sf:1,stun:0,conf:0,loot:null,flash:0,face:1})}}
 for(const t of g.thieves){if(t.gone)continue;t.flash-=dt;t.slow-=dt;t.conf-=dt;if(t.stun>0){t.stun-=dt;continue}
  const v=THIEVES[t.k].sp*(t.slow>0&&t.k!='shade'?t.sf:1)*(t.loot?1.5:1.25)*dt,d=t.conf>0?-t.dir:t.dir,ox=t.x;t.s=Math.min(g.path.L,Math.max(t.dir>0?0:-1,t.s+v*d));[t.x,t.y]=g.path.at(t.s);if(Math.abs(t.x-ox)>.01)t.face=t.x>ox?1:-1;
  if(t.dir>0&&t.s>=g.path.L){t.dir=-1;const l=g.vault.find(z=>z.st=='in');if(l){l.st='out';t.loot=l;emit(g,'grab',{x:t.x,y:t.y,id:l.id})}}
  else if(t.dir<0&&t.s<=0){t.gone=true;if(t.loot){t.loot.st='lost';emit(g,'lost',{x:t.x,y:t.y,id:t.loot.id})}}}
 for(const q of g.guards){const S=stats(g,q),R=ROLES[q.role];q.hit-=dt;
  if(R.earn&&(g.q.length||g.thieves.length)){q.earn+=dt;if(q.earn>5){q.earn=0;const e=R.earn+q.lv*3-3+Math.round(q.tier*3);g.ml+=e;emit(g,'earn',{x:q.x,y:q.y,r:e})}}
  q.cool-=dt;if(q.cool>0)continue;
  const near=g.thieves.filter(t=>!t.gone&&t.y>-8&&Math.hypot(t.x-q.x,t.y-q.y)<=S.range);if(!near.length)continue;
  // carriers first, then whoever is closest to getting away with it
  const pr=t=>(t.loot?1e5-t.s:t.dir>0?t.s:-1e4);near.sort((a,b)=>pr(b)-pr(a));let o=near[0];q.cool=S.cd;q.hit=.18;q.face=o.x<q.x?-1:1;
  if(q.role=='book'){near.forEach(t=>{t.slow=.8;t.sf=Math.max(.3,R.slow-.08*(q.lv-1));hurt(g,t,S.dmg)});emit(g,'aura',{x:q.x,y:q.y,r:S.range,c:R.c})}
  else if(q.role=='music'){near.forEach(t=>hurt(g,t,S.dmg));emit(g,'aura',{x:q.x,y:q.y,r:S.range,c:R.c})}
  else if(q.role=='heavy'){emit(g,'boom',{x:o.x,y:o.y,r:R.splash,c:R.c});g.thieves.forEach(t=>{if(Math.hypot(t.x-o.x,t.y-o.y)<=R.splash)hurt(g,t,S.dmg)})}
  else if(q.role=='shiny'){const a=Math.atan2(o.y-q.y,o.x-q.x),ex=q.x+Math.cos(a)*S.range,ey=q.y+Math.sin(a)*S.range;emit(g,'beam',{x:q.x,y:q.y,ex,ey,c:R.c});near.forEach(t=>{const dx=t.x-q.x,dy=t.y-q.y;if(dx*Math.cos(a)+dy*Math.sin(a)>0&&Math.abs(-dx*Math.sin(a)+dy*Math.cos(a))<17)hurt(g,t,S.dmg)})}
  else{if(R.stun||R.confuse){o=near.find(t=>t.stun<=0&&t.conf<=0)||o;const big=o.k=='boss'?.35:1;if(R.stun)o.stun=Math.max(o.stun,R.stun*S.long*big);else o.conf=Math.max(o.conf,R.confuse*S.long*big)}
   emit(g,'shot',{x:q.x,y:q.y-10,ex:o.x,ey:o.y-8,c:R.c,role:q.role});hurt(g,o,S.dmg)}}
 g.thieves=g.thieves.filter(t=>!t.gone);
 if(!saved(g)){g.over='lost';return}
 if(g.wave>=0&&!g.q.length&&!g.thieves.length&&g.rest===null){if(g.wave+1>=g.waves)g.over='won';else{g.rest=9;g.ml+=14+g.wave*3;emit(g,'clear',{})}}}
const starsFor=n=>n>=5?3:n>=3?2:n>=1?1:0;
if(typeof module!='undefined')module.exports={tune(a,b,c){HP0=a;HPN=b;HPW=c},ROLES,MAPS,mkGame,startWave,place,upgrade,upCost,step,torch,saved,starsFor,nightWave,stats};
