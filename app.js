/* Orbit. Sections: nutrients, helpers, store (local copies + cloud), foods + search, totals, UI. */
{
'use strict';
// ---------- nutrients ----------
// Order of KEYS matches the value array in foods.json. Values are per 100 g.
const KEYS=['kcal','p','c','f','fib','sug','water','sat','mono','poly','trans','chol','ala','epa','dha','la','va','b1','b2','b3','b5','b6','fol','b12','vc','vd','ve','vk','cho','ca','cu','fe','mg','mn','ph','k','se','na','zn','leu','lys','met','caf','alc','lut','lyc'];
const IX=Object.fromEntries(KEYS.map((k,i)=>[k,i]));
// label, unit, target (adult man 19-30, US National Academies), upper limit from food where one is set
const NUT={kcal:['Calories','kcal'],p:['Protein','g'],c:['Carbs','g'],f:['Fat','g'],fib:['Fiber','g',38],sug:['Sugar, total','g'],water:['Water in food','g'],sat:['Saturated fat','g'],mono:['Monounsaturated fat','g'],poly:['Polyunsaturated fat','g'],trans:['Trans fat','g'],chol:['Cholesterol','mg'],
ala:['Omega-3 ALA','g',1.6],epa:['EPA','g'],dha:['DHA','g'],eda:['Omega-3 EPA + DHA','g',.25],la:['Omega-6 LA','g',17],
va:['Vitamin A','µg',900],b1:['B1 Thiamin','mg',1.2],b2:['B2 Riboflavin','mg',1.3],b3:['B3 Niacin','mg',16],b5:['B5 Pantothenic acid','mg',5],b6:['Vitamin B6','mg',1.3],fol:['Folate','µg',400],b12:['Vitamin B12','µg',2.4],vc:['Vitamin C','mg',90,2000],vd:['Vitamin D','µg',15,100],ve:['Vitamin E','mg',15],vk:['Vitamin K','µg',120],cho:['Choline','mg',550,3500],
ca:['Calcium','mg',1000,2500],cu:['Copper','mg',.9,10],fe:['Iron','mg',8,45],mg:['Magnesium','mg',400],mn:['Manganese','mg',2.3,11],ph:['Phosphorus','mg',700,4000],k:['Potassium','mg',3400],se:['Selenium','µg',55,400],na:['Sodium','mg',1500,2300],zn:['Zinc','mg',11,40],
leu:['Leucine','g'],lys:['Lysine','g'],met:['Methionine','g'],caf:['Caffeine','mg',null,400],alc:['Alcohol','g'],lut:['Lutein + zeaxanthin','µg'],lyc:['Lycopene','µg'],ox:['Oxalate (estimate)','mg',null,100]};
const GROUPS=[['Vitamins',['va','b1','b2','b3','b5','b6','fol','b12','vc','vd','ve','vk','cho']],['Minerals',['ca','cu','fe','mg','mn','ph','k','se','na','zn']],['Fiber and fats',['fib','eda','ala','la','sat','mono','poly','trans','chol']],['Keep an eye on',['ox','caf','sug','alc']],['Extras',['leu','lys','met','lut','lyc','water']]];
const SCORE=['va','b1','b2','b3','b5','b6','fol','b12','vc','vd','ve','vk','cho','ca','cu','fe','mg','mn','ph','k','se','na','zn','fib','eda','ala'];
const SYM={va:'A',b1:'B1',b2:'B2',b3:'B3',b5:'B5',b6:'B6',fol:'Fol',b12:'B12',vc:'C',vd:'D',ve:'E',vk:'K',cho:'Chol',ca:'Ca',cu:'Cu',fe:'Fe',mg:'Mg',mn:'Mn',ph:'P',k:'K+',se:'Se',na:'Na',zn:'Zn',fib:'Fib',eda:'EPA',ala:'ALA'};
const RICH=["09148","09520","09139","09200","09316","09050","09040","09037","09226","09181","09176","11821","11091","11136","11099","11109","11486","11125","11260","11238","11012","11313","11367","11529","01129","01256","01117","01289","01015","01040","01033","01085","15086","15237","15088","15047","15241","15184","15016","15040","15169","15165","15271","23476","13327","13322","17148","05064","05711","10061","12014","12036","12220","12012","12155","12078","16070","16057","20037","20006","20089","04053","16398","14090","09298","09266","09112"];
const DEF={kL:2300,kR:1800,pL:170,cL:250,fL:57,pR:170,cR:165,fR:50,slots:['Pre-workout','Breakfast','Lunch','Dinner','Dessert'],rest:[0,5],mute:['fe'],intro:true,weigh:false,goal:{},ht:0,age:0,lb:0};

// ---------- helpers ----------
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dt=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c,12)},today=()=>iso(new Date()),shift=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)&&x>=0?x:null};
const fmt=(v,u)=>{if(v==null)return '–';const a=Math.abs(v);if(u==='kcal')return Math.round(v).toLocaleString('en-US');return a>=100?Math.round(v).toLocaleString('en-US'):a>=10?(+v.toFixed(1)).toString():a>=1?(+v.toFixed(1)).toString():(+v.toFixed(2)).toString()};
const clone=o=>JSON.parse(JSON.stringify(o));
const I={sun:'<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10.5" ry="4.6" transform="rotate(-28 12 12)"/>',star:'<path d="M5 17 9 7l6 5 4-7"/><circle cx="5" cy="17" r="1.6"/><circle cx="9" cy="7" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="19" cy="5" r="1.6"/>',plus:'<path d="M12 5v14M5 12h14"/>',trend:'<path d="M4 19V11M10 19V5M16 19v-9M21 19H3"/>',food:'<path d="M4 11h16a8 8 0 0 1-16 0ZM8 21h8M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',back:'<path d="M15 5l-7 7 7 7"/>',fwd:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',dots:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',cloud:'<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 10a4 4 0 0 1 0 8H7Z"/>',bar:'<path d="M4 6v12M8 6v12M11 6v12M15 6v12M17.5 6v12M20.5 6v12"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const say=(m,act,fn)=>{const t=$('#toast');clearTimeout(say.t);t.innerHTML=`<span class="grow">${esc(m)}</span>${act?`<button>${esc(act)}</button>`:''}`;t.hidden=false;if(act)$('button',t).onclick=()=>{t.hidden=true;fn()};say.t=setTimeout(()=>t.hidden=true,act?7000:3200)};

// ---------- store ----------
// Every record is written to memory, localStorage and IndexedDB at once, then to the cloud.
// Records merge item by item (newest edit of each item wins) and deletes only mark an item, so no copy can wipe another.
const HOSTED=!window.claude,VER='1.4',PRE='orbit1:',S={day:{},food:{},meal:{},set:{m:{}}};
const newer=(a,b)=>!a?b:!b?a:(b.u||0)!==(a.u||0)?(b.u||0)>(a.u||0)?b:a:canon(b)>canon(a)?b:a;
const mergeMap=(a={},b={})=>{const o={...a};for(const k in b)o[k]=newer(o[k],b[k]);return o};
const merge=(t,a,b)=>!a?b:!b?a:t==='day'?{d:a.d||b.d,e:mergeMap(a.e,b.e),m:mergeMap(a.m,b.m)}:t==='set'?{m:mergeMap(a.m,b.m)}:newer(a,b);
const canon=o=>o&&typeof o==='object'?Array.isArray(o)?'['+o.map(canon)+']':'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>k+':'+canon(o[k]))+'}':JSON.stringify(o);
const same=(a,b)=>canon(a)===canon(b);
const split=k=>{const i=k.indexOf(':');return i<0?[k,'']:[k.slice(0,i),k.slice(i+1)]};
const mem=k=>{const[t,i]=split(k);return t==='set'?S.set:S[t][i]};
const setMem=(k,v)=>{const[t,i]=split(k);if(t==='set')S.set=v;else S[t][i]=v};
let idb=null,localOK=true;
const openIdb=()=>new Promise(r=>{try{const q=indexedDB.open('orbit1',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('snap')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);setTimeout(()=>r(null),2500)}catch{r(null)}});
const idbAll=st=>new Promise(r=>{if(!idb)return r({});try{const o={},c=idb.transaction(st).objectStore(st).openCursor();c.onsuccess=()=>{const x=c.result;if(x){o[x.key]=x.value;x.continue()}else r(o)};c.onerror=()=>r(o)}catch{r({})}});
const idbPut=(st,k,v)=>{try{idb?.transaction(st,'readwrite').objectStore(st).put(v,k)}catch{}};
const dirty=new Set();
const saveDirty=()=>{if(HOSTED)return;try{localStorage.setItem(PRE+'dirty',JSON.stringify([...dirty]))}catch{}};
const small=k=>!HOSTED||!idb||k==='set'||k.startsWith('day:')&&k.slice(4)>=shift(today(),-21);
const persist=k=>{const v=mem(k);let ok=false;try{if(small(k)){localStorage.setItem(PRE+k,JSON.stringify(v));ok=true}else localStorage.removeItem(PRE+k)}catch{}idbPut('kv',k,clone(v));localOK=ok||!!idb};
const put=(k,v)=>{setMem(k,v);persist(k);if(!HOSTED)dirty.add(k);else if(SY.code){sd.add(k);hq()}saveDirty();queue()};
async function loadLocal(){
  try{for(let i=0;i<localStorage.length;i++){const q=localStorage.key(i);if(!q?.startsWith(PRE))continue;const k=q.slice(PRE.length);let v;try{v=JSON.parse(localStorage.getItem(q))}catch{continue}if(k==='dirty'){v.forEach(x=>dirty.add(x));continue}setMem(k,merge(split(k)[0],mem(k),v))}}catch{}
  idb=await openIdb();const all=await idbAll('kv');for(const k in all)setMem(k,merge(split(k)[0],mem(k),all[k]));
  if(HOSTED&&idb)for(const t of['day','food','meal'])for(const i in S[t]){const k=t+':'+i;if(!same(all[k],mem(k)))idbPut('kv',k,clone(mem(k)));if(!small(k)&&all[k])try{localStorage.removeItem(PRE+k)}catch{}}
  try{navigator.storage?.persist?.().catch(()=>{})}catch{}
}
const dump=()=>{const{usdaKey,...m}=S.set.m;return{app:'orbit',v:1,at:new Date().toISOString(),day:S.day,food:S.food,meal:S.meal,set:{m}}};
const absorb=o=>{let n=0;for(const t of['day','food','meal'])for(const i in o[t]||{}){const k=t+':'+i,m=merge(t,mem(k),o[t][i]);if(!same(m,mem(k))){put(k,m);n++}}if(o.set)put('set',merge('set',S.set,o.set));return n};
const snapshot=()=>{if(Object.keys(S.day).length)idbPut('snap',today(),clone(dump()));idbAll('snap').then(a=>{const ks=Object.keys(a).sort();ks.slice(0,-30).forEach(k=>{try{idb.transaction('snap','readwrite').objectStore('snap').delete(k)}catch{}})})};
// cloud
let stack=[],db=null,base='',ready={},state='local',flushing=false,qt=0,back=1500;
const ref=k=>{const[t,i]=split(k);return t==='set'?db.doc(base+'/settings'):db.collection(base+'/lists/'+t).doc(i)};
const setState=s=>{const ch=s!==state;state=s;if(ch&&stack.at(-1)?.sync)stack.at(-1).draw();const b=$('#sync');if(b){b.className='ic '+({ok:'ok',saving:'wait',local:'ok',off:'off'}[s]);b.setAttribute('aria-label',{ok:'All saved',saving:'Saving',local:'Saved on this device',off:'Waiting to sync'}[s])}};
const queue=(ms=500)=>{if(!db)return;setState(dirty.size?'saving':'ok');clearTimeout(qt);qt=setTimeout(flush,ms)};
async function flush(){
  if(!db||flushing)return;flushing=true;let fail=false;
  for(const k of[...dirty]){
    const t=split(k)[0];if(!ready[t]||!mem(k))continue;
    const sent=canon(mem(k));
    try{await ref(k).set(clone(mem(k)));if(canon(mem(k))===sent)dirty.delete(k);back=1500}
    catch(e){fail=true;console.warn('save',k,e?.code);break}
  }
  saveDirty();flushing=false;
  if(fail){setState('off');back=Math.min(back*2,60000);qt=setTimeout(flush,back)}
  else if([...dirty].some(k=>ready[split(k)[0]]))queue(300);else setState(dirty.size?'saving':'ok');
}
function take(k,remote){const t=split(k)[0],cur=mem(k),m=merge(t,cur,clone(remote));let ch=false;if(!same(m,cur)){setMem(k,m);persist(k);ch=true}if(!same(m,remote)){dirty.add(k)}return ch}
async function connect(){
  if(!window.claude?.use)return;
  try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);const id=d&&u?await u.id():null;if(!id)return setState('local');db=d;base='data/users/'+id}catch{return}
  setState('saving');
  const lost=e=>{console.warn('cloud',e?.code);setState('off')};
  for(const t of['day','food','meal']){
    let q=db.collection(base+'/lists/'+t);if(t==='day')q=q.where('d','>=',shift(today(),-400)).limit(1000);else q=q.limit(1000);
    q.onSnapshot(s=>{let ch=false;const seen=new Set();for(const x of s.docs){seen.add(x.id);if(take(t+':'+x.id,x.data()))ch=true}
      if(!s.metadata.fromCache){if(!ready[t])for(const i in S[t])if(!seen.has(i)&&!(t==='day'&&i<shift(today(),-400)))dirty.add(t+':'+i);ready[t]=1;queue(50)}
      if(ch)refresh()},lost);
  }
  db.doc(base+'/settings').onSnapshot(s=>{let ch=false;if(s.exists)ch=take('set',s.data());if(!s.metadata.fromCache){if(!s.exists&&Object.keys(S.set.m).length)dirty.add('set');ready.set=1;queue(50)}if(ch)refresh()},lost);
}
addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(qt);flush()}else{if(view.date===lastToday&&today()!==lastToday)view.date=today();lastToday=today();refresh()}});
// ---------- online backup (hosted version only) ----------
// Everything is encrypted here with a key made from the recovery code. The server gets scrambled records under scrambled
// names and can read neither. Records are combined item by item, the same way local copies are, so no phone overwrites another.
const SRV=location.hostname==='localhost'&&(()=>{try{return localStorage.getItem('orbit1_srv')}catch{}})()||'https://orbit-save.jscarp961.workers.dev';
const SY={code:'',id:'',key:null,mac:null,since:0,rec:{},last:0,saved:false},sd=new Set(),ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
let sdb=null,sbusy=false,st=0,sback=4000,snames={};
const enc=s=>new TextEncoder().encode(s),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const chkCh=v=>ABC[v.reduce((a,x,i)=>a+x*(i*2+1),7)%32],newCode=()=>{const v=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x&31);return v.map(x=>ABC[x]).join('')+chkCh(v)};
const readCode=s=>{const c=String(s).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,''),v=[...c].map(x=>ABC.indexOf(x));return c.length===25&&!v.includes(-1)&&chkCh(v.slice(0,24))===c[24]?c:null};
const showCode=c=>c.match(/.{5}/g).join('-');
async function useCode(code){const base=await crypto.subtle.importKey('raw',enc(code),'HKDF',false,['deriveKey','deriveBits']),p=i=>({name:'HKDF',hash:'SHA-256',salt:enc('orbit-save-1'),info:enc(i)});
  const[id,key,mac]=await Promise.all([crypto.subtle.deriveBits(p('id'),base,256),crypto.subtle.deriveKey(p('data'),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),crypto.subtle.deriveKey(p('names'),base,{name:'HMAC',hash:'SHA-256',length:256},false,['sign'])]);snames={};return{code,id:hex(id),key,mac}}
const sname=async k=>snames[k]??=hex(await crypto.subtle.sign('HMAC',SY.mac,enc(k)));
const seal=async(n,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc(n)},SY.key,enc(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)};
const unseal=async(n,d)=>{const u=ub64(d);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc(n)},SY.key,u.subarray(12))))};
const outV=k=>{const v=mem(k);if(k!=='set')return v;const{usdaKey,...m}=v.m;return{m}}; // the USDA key stays on this phone
const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)};
const sig=k=>h53(canon(outV(k))),allKeys=()=>[...['day','food','meal'].flatMap(t=>Object.keys(S[t]).map(i=>t+':'+i)),...(Object.keys(outV('set').m).length?['set']:[])];
const sSave=()=>{const{code,since,rec,last,saved}=SY;try{if(code)localStorage.setItem('orbit1_sync',JSON.stringify({code,last,saved}));else localStorage.removeItem('orbit1_sync')}catch{}try{sdb?.transaction('s','readwrite').objectStore('s').put({code,since,rec:{...rec},last,saved},'state')}catch{}};
async function sLoad(){if(!HOSTED||!crypto?.subtle)return;
  sdb=await new Promise(r=>{try{const q=indexedDB.open('orbit1sync',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);setTimeout(()=>r(null),2500)}catch{r(null)}});
  const a=sdb&&await new Promise(r=>{try{const q=sdb.transaction('s').objectStore('s').get('state');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});let l=null;try{l=JSON.parse(localStorage.getItem('orbit1_sync'))}catch{}
  const code=a?.code||(a?'':l?.code);if(!code)return;Object.assign(SY,await useCode(code),{since:a?.since||0,rec:a?.rec||{},last:a?.last||l?.last||0,saved:!!(a?.saved||l?.saved)});
  for(const k of allKeys())if(SY.rec[k]?.h!==sig(k))sd.add(k);setState('saving');hsync()}
const hq=(ms=1500)=>{if(!SY.code)return;setState('saving');clearTimeout(st);st=setTimeout(hsync,ms)};
async function call(b){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(SRV+'/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),signal:c.signal});const j=await r.json();if(!r.ok)throw{code:j.error||'server'};return j}catch(e){throw typeof e?.code==='string'?e:{code:'net'}}finally{clearTimeout(t)}}
async function hsync(){
  if(!SY.code||sbusy)return;sbusy=true;clearTimeout(st);const me=SY.code;let ch=false,bad=null;
  try{for(let round=0;round<400;round++){
    const put=[],sent={};let size=0;
    for(const k of[...sd]){if(put.length>=80||size>1100000)break;if(!mem(k)){sd.delete(k);continue}const n=await sname(k),h=sig(k);if(SY.rec[k]?.h===h){sd.delete(k);continue}const d=await seal(n,{k,v:outV(k)});if(d.length>690000){console.warn('too big',k);sd.delete(k);continue}put.push({k:n,d,base:SY.rec[k]?.rev||0});sent[n]=[k,h];size+=d.length}
    const r=await call({id:SY.id,since:SY.since,put});if(SY.code!==me)return;
    if(!r.exists&&!put.length&&Object.keys(SY.rec).length){SY.rec={};SY.since=0;allKeys().forEach(k=>sd.add(k));continue} // server was emptied: send everything again
    for(const n in r.ok)if(sent[n]){const[k,h]=sent[n];SY.rec[k]={rev:r.ok[n],h};if(sig(k)===h)sd.delete(k)}
    const got=new Set();
    for(const x of r.recs){got.add(x.k);let o;try{o=await unseal(x.k,x.d)}catch{bad='read';continue}const{k,v}=o,t=split(k)[0];if(!['day','food','meal','set'].includes(t)||await sname(k)!==x.k)continue;
      const cur=mem(k),m=merge(t,cur,v);if(!same(m,cur)){setMem(k,m);persist(k);ch=true}SY.rec[k]={rev:Math.max(x.rev,SY.rec[k]?.rev||0),h:h53(canon(v))};if(sig(k)!==SY.rec[k].h)sd.add(k);else sd.delete(k)}
    for(const n of r.stale)if(!got.has(n)&&sent[n])SY.rec[sent[n][0]]={rev:0,h:''};
    SY.since=r.rev;if(ch){refresh();ch=false}
    if(!r.more&&!sd.size)break}
    SY.last=Date.now();sback=4000;sSave();setState(bad?'off':'ok')}
  catch(e){console.warn('backup',e?.code||e);SY.err=e?.code||'net';sSave();setState('off');sback=Math.min(sback*2,300000);st=setTimeout(hsync,sback)}
  finally{sbusy=false;if(SY.code===me&&sd.size&&state!=='off')hq(800)}}
addEventListener('online',()=>hq(300));addEventListener('visibilitychange',()=>{if(!SY.code)return;if(document.hidden){if(sd.size)hsync()}else hq(300)});
async function startSync(code,join){const u=await useCode(code);const r=await call({id:u.id,since:0,put:[]});if(join&&!r.exists)throw{code:'none'};
  Object.assign(SY,u,{since:0,rec:{},last:0,saved:!!join,err:null});sd.clear();allKeys().forEach(k=>sd.add(k));sSave();setState('saving');await hsync()}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return!t?'not yet':m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' hr ago':Math.round(m/1440)+' days ago'};
function codeSheet(first){sheet('Your recovery code',(M,F)=>{const c=showCode(SY.code);M.innerHTML=`<p style="margin-top:6px">This code is the only way to get your data back on another phone. Nobody can reset it, including me and Cloudflare.</p>
  <p class="n" style="font-size:27px;font-weight:600;line-height:1.5;text-align:center;letter-spacing:.04em;margin:22px 0;user-select:all;-webkit-user-select:all">${c.replace(/-/g,'<wbr>-')}</p>
  <button class="btn alt" id="cc">Copy it</button>${navigator.share?'<button class="btn alt" id="cs" style="margin-top:10px">Share it to Notes or Passwords</button>':''}<p class="dim sm" style="margin-top:14px">Keep it somewhere that is not only on this phone, like your password manager or an iCloud note. Anyone who has it can read your food log, so do not post it.</p>`;
  $('#cc',M).onclick=()=>navigator.clipboard.writeText(c).then(()=>say('Copied. Now paste it somewhere safe.'),()=>say('Press and hold the code to copy it'));const s=$('#cs',M);if(s)s.onclick=()=>navigator.share({title:'Orbit recovery code',text:'Orbit recovery code: '+c}).catch(()=>{});
  F.hidden=false;F.innerHTML=`<button class="btn">${SY.saved?'Done':'I saved it'}</button>`;$('button',F).onclick=()=>{SY.saved=true;sSave();pop();if(stack.at(-1)?.sync)stack.at(-1).draw()}})}
function joinSheet(){sheet('Use a recovery code',(M,F)=>{M.innerHTML=`<p style="margin-top:6px">Type the code from your other phone. What is on this phone stays, and the two are combined.</p><label class="fl" style="margin-top:14px">Recovery code<input id="rc" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"></label><p class="note bad" id="re" hidden></p>`;F.hidden=false;F.innerHTML='<button class="btn">Bring it back</button>';
  const b=$('button',F),er=t=>{const e=$('#re',M);e.textContent=t;e.hidden=false;b.disabled=false;b.textContent='Bring it back'};b.onclick=async()=>{const c=readCode($('#rc',M).value);if(!c)return er('That code does not look right. Check each group of five.');b.disabled=true;b.textContent='Bringing it back…';
    try{await startSync(c,true);if(!M.isConnected)return;popAll();say(state==='ok'?'Everything is back':'Still bringing it back. Keep Orbit open.')}catch(e){er(e.code==='none'?'No backup was found for that code.':'Could not reach the backup. Check your connection and try again.')}}})}
const syncBox=()=>!SY.code?`<h2 class="sec">Automatic backup</h2><p class="dim">Keeps a scrambled copy online that only your recovery code can open. After that it runs by itself.</p><button class="btn" id="aOn" style="margin-top:12px">Turn on automatic backup</button><button class="btn alt" id="aJ" style="margin-top:10px">I have a recovery code</button>`
  :`<h2 class="sec">Automatic backup</h2><div class="set"><span class="grow">Last backed up</span><b>${ago(SY.last)}</b></div><button class="set" id="aC"><span class="grow">Recovery code</span><b style="color:${SY.saved?'inherit':'var(--gold2)'}">${SY.saved?'Show':'Save it now'}</b></button><button class="set" id="aN"><span class="grow">Back up now</span></button><button class="set" id="aX"><span class="grow dim">Stop backing up this phone</span></button>`;
function wireSync(M,sh){const on=$('#aOn',M);if(on)on.onclick=async()=>{on.disabled=true;on.textContent='Turning it on…';try{await startSync(newCode());sh.draw();codeSheet(true)}catch(e){on.disabled=false;on.textContent='Turn on automatic backup';say(e.code==='full'?'The backup server is full':'Could not reach the backup server. Try again in a minute.')}};
  const j=$('#aJ',M),c=$('#aC',M),n=$('#aN',M),x=$('#aX',M);if(j)j.onclick=joinSheet;if(c)c.onclick=()=>codeSheet();if(n)n.onclick=async()=>{sback=4000;await hsync();sh.draw();say(state==='ok'?'Backed up':'Could not reach the backup right now')};
  if(x)x.onclick=()=>{if(!SY.saved)return codeSheet();if(x.dataset.sure){const old=SY.code;Object.assign(SY,{code:'',id:'',key:null,mac:null,since:0,rec:{},last:0,saved:false});sd.clear();sSave();setState('local');sh.draw();render();say('Automatic backup is off','Undo',()=>startSync(old,true).then(()=>render(),()=>say('Could not turn it back on')))}else{x.dataset.sure=1;$('span',x).textContent='Tap again to stop. The online copy stays where it is.'}}}
const pref=k=>S.set.m[k]?.v??DEF[k],setPref=(k,v)=>put('set',{m:{...S.set.m,[k]:{v,u:Date.now()}}});

// ---------- foods + search ----------
let BASE=[],BY={},idx=[];
const RAW=/\braw\b|\bfresh\b(?!-)|uncooked|unprepared|\bdry$/i,CK=/(?<!un)cooked|boiled|roasted|baked|braised|broiled|grilled|fried|simmered|steamed|toasted|stewed/i;
const srcName=f=>f.src||(f.id[0]==='F'?'USDA Foundation Foods 2025':'USDA Standard Reference 28');
const words=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d)\s*%/g,'$1% ').split(/[^a-z0-9%/.]+/).map(w=>w.replace(/^[./]+|[./]+$/g,'')).filter(Boolean);
const stem=w=>w.length>3?w.replace(/ies$/,'y').replace(/(oes)$/,'o').replace(/([^su])s$/,'$1'):w;
const mkIdx=f=>{const seg=words(f.name.split(',')[0]).map(stem),w=words(f.name+' '+(f.syn||'')+' '+(f.brand||'')).map(stem);return{f,w,seg,s:f.s||0,len:f.name.length}};
async function loadFoods(){
  const r=await fetch('foods.json');if(!r.ok)throw Error('foods '+r.status);
  BASE=(await r.json()).map(a=>({id:a[0],name:a[1],g:a[2],v:a[3],por:a[4],ox:a[5],syn:a[6],s:a[7]}));
  BASE.forEach(f=>BY[f.id]=f);idx=BASE.map(mkIdx);
}
const food=id=>S.food[id]||BY[id]||(HOSTED?TMP[id]:undefined);
const mine=()=>Object.values(S.food).filter(f=>!f.del);
const live=d=>Object.values(S.day[d]?.e||{}).filter(e=>!e.del);
const usage=()=>{const o={};for(const d in S.day)for(const e of live(d))if(e.f){const x=o[e.f]||(o[e.f]={n:0,u:0,g:0});x.n++;if(d+(e.u||0)>x.key||!x.key){x.key=d+(e.u||0);x.g=e.g;x.un=e.un;x.d=d}}return o};
const FIX={'0%':'nonfat','fat-free':'nonfat','fatfree':'nonfat',nofat:'nonfat',zero:'nonfat',grilled:'broiled',air:'',plain:'plain',hardboiled:'hard',chickpea:'chickpea',mince:'ground',chilli:'chili',porridge:'oat',oatmeal:'oat',prawn:'shrimp',courgette:'zucchini',aubergine:'eggplant'};
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1||a.length<4)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2}else if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
function search(q,lim=40){
  const use=usage(),qt=words(q.replace(/fat[ -]free/gi,'nonfat')).map(w=>FIX[w]??w).filter(Boolean).filter(w=>!/^(of|the|and|with|a|in)$/.test(w)).map(stem);if(!qt.length)return[];
  const pool=[...mine().map(mkIdx).map(x=>({...x,own:1})),...idx];
  const run=(fuzzy)=>{const out=[];for(const x of pool){let s=0,ok=true;for(let qi=0;qi<qt.length;qi++){const t=qt[qi];let b=0;for(let i=0;i<x.w.length;i++){const w=x.w[i];let m=w===t?10:w.startsWith(t)?(t.length>2?6:3):fuzzy&&near(t,w)?4:0;if(m){m-=Math.min(i,8)*.45;if(m>b)b=m}}if(!b){ok=false;break}s+=b;if(x.seg.includes(t))s+=5;}
      if(!ok)continue;if(qt.length&&x.seg.every(w=>qt.includes(w)))s+=5;s+=x.s*1.5-x.len*.045;if(x.own)s+=9;const u=use[x.f.id];if(u)s+=8+Math.min(u.n,20)*.6;if(/\braw\b/i.test(x.f.name)&&!qt.some(t=>/cook|boil|bak|roast|fri|broil/.test(t)))s+=1.2;if(x.f.id[0]==='F')s-=1.5;out.push([s,x.f])}
    return out.sort((a,b)=>b[0]-a[0]).slice(0,lim).map(x=>x[1])};
  const r=run(false);return r.length?r:run(true);
}
// "200g greek yogurt, 10g chia" -> [{g, q}]
const UN={g:1,gram:1,grams:1,gr:1,oz:28.35,ounce:28.35,ounces:28.35,lb:453.6,lbs:453.6,kg:1000,ml:1};
function parseList(t){return t.split(/[\n,;+]|\band\b/i).map(s=>s.trim()).filter(Boolean).map(s=>{let m=s.match(/^(\d*[.]?\d+)\s*(g|grams?|gr|oz|ounces?|lbs?|kg|ml)\b\.?\s*(?:of\s+)?(.+)$/i),q,g=null,c=null;
  if(m){g=+m[1]*UN[m[2].toLowerCase()];q=m[3]}else if(m=s.match(/^(.+?)\s+(\d*[.]?\d+)\s*(g|grams?|gr|oz|ounces?|lbs?|kg|ml)$/i)){g=+m[2]*UN[m[3].toLowerCase()];q=m[1]}
  else if(m=s.match(/^(\d*[.]?\d+)\s+(.+)$/)){c=+m[1];q=m[2]}else q=s;return{g,c,q}})}
const unitGuess=(f,q='')=>{const p=(f.por||[]);return p.find(x=>q.includes('slice')&&/slice/.test(x[0]))||p.find(x=>/^(medium|large|fruit|kernel|egg|1 )/i.test(x[0]))||p.find(x=>/fruit|medium|large|slice|piece|container|patty|serving|portion/i.test(x[0]))||p[0]||['100 g',100]};

// ---------- totals ----------
const at=(f,k)=>k==='ox'?f.ox:k==='eda'?(f.v[IX.epa]==null&&f.v[IX.dha]==null?null:(f.v[IX.epa]||0)+(f.v[IX.dha]||0)):f.v[IX[k]];
const ALLK=[...KEYS,'eda','ox'];
function total(es){const t={},miss={};for(const k of ALLK){t[k]=0;miss[k]=[]}
  for(const e of es){if(e.x){for(const k of['kcal','p','c','f'])t[k]+=e.x[k]||0;for(const k of ALLK)if(!(k in e.x))miss[k].push(e.n);continue}
    const f=food(e.f);if(!f){t.kcal+=e.k||0;continue}const r=e.g/100;for(const k of ALLK){const v=at(f,k);if(v==null){if(k!=='caf'&&k!=='alc')miss[k].push(f.name)}else t[k]+=v*r}}
  return{t,miss}}
const ek=e=>e.x?e.x.kcal||0:(()=>{const f=food(e.f);return f?(f.v[0]||0)*e.g/100:e.k||0})();
// whole-number calories per meal that always add up to the day's rounded total
const mealKcal=es=>{const v=slots().map((_,i)=>es.filter(e=>e.m===i).reduce((a,e)=>a+ek(e),0)),r=v.map(Math.floor);let left=Math.round(v.reduce((a,b)=>a+b,0))-r.reduce((a,b)=>a+b,0);v.map((x,i)=>[x-r[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left-->0)r[i]++});return r};
const dayType=d=>S.day[d]?.m?.type?.v||(pref('rest').includes(dt(d).getDay())?'rest':'lift');
const goals=d=>{const s=dayType(d)==='rest'?'R':'L';return{kcal:pref('k'+s),p:pref('p'+s),c:pref('c'+s),f:pref('f'+s)}};
const target=k=>pref('goal')[k]?.t??NUT[k][2]??null,limit=k=>pref('goal')[k]?.l??NUT[k][3]??null;
const muted=k=>pref('mute').includes(k);
const slots=()=>pref('slots');
const getDay=d=>S.day[d]?clone(S.day[d]):{d,e:{},m:{}};
const putE=(d,list)=>{const x=getDay(d),u=Date.now();list.forEach((e,i)=>x.e[e.id||(e.id=uid()+i)]={...e,u:u+i*.001});put('day:'+d,x)};
const setM=(d,k,v)=>{const x=getDay(d);x.m[k]={v,u:Date.now()};put('day:'+d,x)};
const delE=(d,es)=>{putE(d,es.map(e=>({...e,del:1})));refresh();say(es.length>1?es.length+' items removed':'Removed','Undo',()=>{putE(d,es.map(e=>({...e,del:undefined})));refresh()})};
const ent=(f,g,m,un)=>({id:uid(),f:f.id,g:+(+g).toFixed(2),m,n:f.name,k:Math.round((f.v[0]||0)*g/100),o:Date.now(),...(un?{un}:{})});
const burn=d=>{const lb=S.day[d]?.m?.wt?.v||pref('lb'),h=pref('ht'),a=pref('age');if(!lb||!h||!a)return null;const kg=lb*.4536,bmr=10*kg+6.25*h*2.54-5*a+5,st=S.day[d]?.m?.st?.v||0,w=S.day[d]?.m?.w?.v||0;return{base:Math.round(bmr*1.2),steps:Math.round(Math.max(0,st-3000)*kg*.00045),work:w,get all(){return this.base+this.steps+this.work}}};

// ---------- UI ----------
const view={tab:'today',date:today(),avg:false,range:7};let lastToday=today(),booted=false;
const nice=d=>d===today()?'Today':d===shift(today(),-1)?'Yesterday':d===shift(today(),1)?'Tomorrow':dt(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const NAV=[['today','Today','sun'],['nut','Nutrients','star'],['add','Add food','plus'],['trend','Trends','trend'],['foods','Foods','food']];
function refresh(){if(!booted)return;render();const s=stack.at(-1);if(s?.live)s.draw()}
function render(){
  $('#nav').innerHTML=NAV.map(([k,l,i])=>k==='add'?`<button class="add" data-go="add" aria-label="Add food">${ic(i)}</button>`:`<button data-go="${k}" class="${view.tab===k?'on':''}" ${view.tab===k?'aria-current="page"':''}>${ic(i)}${l}</button>`).join('');
  $$('#nav button').forEach(b=>b.onclick=()=>{if(b.dataset.go==='add')return addSheet(guessSlot());view.tab=b.dataset.go;render();scrollTo(0,0)});
  ({today:vToday,nut:vNut,trend:vTrend,foods:vFoods})[view.tab]();
}
const head=(title,mid='')=>`<div class="top">${mid||`<h1>${title}</h1>`}<button class="ic" id="sync">${ic('cloud')}</button><button class="ic" id="gear" aria-label="Settings">${ic('gear')}</button></div>`;
const wireHead=()=>{setState(state);$('#sync').onclick=syncSheet;$('#gear').onclick=settingsSheet;$$('[data-mv]').forEach(b=>b.onclick=()=>{view.date=shift(view.date,+b.dataset.mv);render()});$$('[data-day]').forEach(b=>b.onclick=()=>{view.date=b.dataset.day;render()});const t=$('#dateT');if(t)t.onclick=()=>{view.date=today();render()}};
const dateHead=()=>head('',`<button class="ic" data-mv="-1" aria-label="Previous day" style="margin-left:-12px">${ic('back')}</button><h1><button id="dateT">${esc(nice(view.date))}</button></h1><button class="ic" data-mv="1" aria-label="Next day">${ic('fwd')}</button>`);
const inst0=()=>HOSTED&&matchMedia('(pointer:coarse)').matches&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches;
const guessSlot=()=>{const h=new Date().getHours()+new Date().getMinutes()/60,n=slots().length,es=live(view.date);if(view.date!==today()){for(let i=0;i<n;i++)if(!es.some(e=>e.m===i))return i;return n-1}return Math.min(n-1,h<5.2?0:h<11?1:h<15.5?2:h<18.7?3:4)};
function week(){const d=dt(view.date),mon=shift(view.date,-((d.getDay()+6)%7));return`<div class="week">${[0,1,2,3,4,5,6].map(i=>{const x=shift(mon,i),k=live(x).reduce((a,e)=>a+ek(e),0),v=Math.min(100,k/goals(x).kcal*100);return`<button data-day="${x}" class="${x===view.date?'on':''} ${x>today()?'fut':''}" aria-label="${esc(nice(x))}, ${Math.round(k)} calories">${'MTWTFSS'[i]}<i style="--v:${v}"><b>${dt(x).getDate()}</b></i></button>`}).join('')}</div>`}
const ringXY=(r,p)=>{const a=p*2*Math.PI-Math.PI/2;return[156+r*Math.cos(a),140+r*Math.sin(a)]};
function orbitSvg(t,g){
  const left=g.kcal-t.kcal,over=left<0,kp=Math.min(1,t.kcal/g.kcal);
  const pl=[['p',85,9,'P'],['c',105,11,'C'],['f',126,10,'F']].map(([k,r,s])=>{const v=g[k]?t[k]/g[k]:0,p=Math.min(1,v),[x,y]=ringXY(r,Math.min(v,1.999)%1||(v>=1?0:0));
    return`<circle cx="156" cy="140" r="${r}" fill="none" stroke="#ffffff1f" stroke-width="1.3"/><circle cx="156" cy="140" r="${r}" fill="none" stroke="var(--${k})" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(p*100,.01)} 200" transform="rotate(-90 156 140)" opacity=".9"/>${k==='f'?`<g transform="translate(${x} ${y}) rotate(-20)"><ellipse rx="18" ry="5" fill="none" stroke="#d2fff199" stroke-width="2"/><circle r="${s}" fill="url(#gF)"/><path d="M-18 0a18 5 0 0 0 36 0" fill="none" stroke="#e8fff8" stroke-width="2"/></g>`:`<circle cx="${x}" cy="${y}" r="${s}" fill="url(#g${k.toUpperCase()})"/>${k==='c'?`<path d="M${x-10} ${y+3}q10 4 20 -1" stroke="#ffffff55" stroke-width="1.6" fill="none"/>`:`<circle cx="${x+3}" cy="${y+2}" r="2" fill="#7c241366"/>`}`}`}).join('');
  return`<svg viewBox="0 0 312 280" role="img" aria-label="${Math.round(Math.abs(left))} calories ${over?'over':'left'} of ${g.kcal}. Protein ${Math.round(t.p)} of ${g.p} grams, carbs ${Math.round(t.c)} of ${g.c}, fat ${Math.round(t.f)} of ${g.f}."><defs><radialGradient id="gS"><stop offset=".2" stop-color="#f5c65940"/><stop offset=".62" stop-color="#f5a63a26"/><stop offset="1" stop-color="#f5a63a00"/></radialGradient><radialGradient id="gP" cx=".33" cy=".3"><stop offset="0" stop-color="#ffc3ae"/><stop offset=".5" stop-color="#ff7d5c"/><stop offset="1" stop-color="#7c2413"/></radialGradient><radialGradient id="gC" cx=".33" cy=".3"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".5" stop-color="#4c98f5"/><stop offset="1" stop-color="#12306e"/></radialGradient><radialGradient id="gF" cx=".33" cy=".3"><stop offset="0" stop-color="#d2fff1"/><stop offset=".5" stop-color="#46c9a6"/><stop offset="1" stop-color="#0c4f43"/></radialGradient></defs>
  <circle class="cor" cx="156" cy="140" r="112" fill="url(#gS)"/><circle cx="156" cy="140" r="63" fill="#0c0e1d" stroke="#ffffff1f" stroke-width="7"/><circle cx="156" cy="140" r="63" fill="none" stroke="${over?'var(--p)':'var(--gold)'}" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(kp*100,.01)} 200" transform="rotate(-90 156 140)" style="filter:drop-shadow(0 0 7px #f5c65999)"/>${pl}
  <text x="156" y="150" font-size="41" font-weight="600">${fmt(Math.abs(left),'kcal')}</text><text x="156" y="170" font-size="14" style="fill:var(--dim)">${over?'kcal over':'kcal left'}</text></svg>`}
function vToday(){
  const d=view.date,es=live(d),{t,miss}=total(es),g=goals(d),ty=dayType(d);
  const lows=SCORE.filter(k=>!muted(k)&&k!=='na'&&target(k)).map(k=>[k,(k in t?t[k]:0)/target(k)]).filter(x=>x[1]<.7).sort((a,b)=>a[1]-b[1]).slice(0,3);
  const b=burn(d),mk=mealKcal(es);
  $('#app').innerHTML=dateHead()+week()+`<div class="hero">${orbitSvg(t,g)}<div class="type" role="group" aria-label="Day type"><button data-ty="lift" class="${ty==='lift'?'on':''}" aria-pressed="${ty==='lift'}">Lifting ${fmt(pref('kL'),'kcal')}</button><button data-ty="rest" class="${ty==='rest'?'on':''}" aria-pressed="${ty==='rest'}">Off day ${fmt(pref('kR'),'kcal')}</button></div></div>
  <div class="mac">${['p','c','f'].map(k=>`<div>${NUT[k][0]}<b>${Math.round(t[k])}<small> / ${g[k]} g</small></b><div class="bar" style="--k:var(--${k})"><i style="width:${Math.min(100,t[k]/g[k]*100)}%"></i></div></div>`).join('')}</div>
  ${es.length?`<button class="low" id="low"><span class="grow">${lows.length?`<span class="dim">Lowest so far:</span> ${lows.map(x=>esc(NUT[x[0]][0])).join(', ')}`:'Every nutrient is above 70% today'}</span><span class="dim n">${Math.round(t.ox)} mg oxalate</span></button>`:''}
  <section class="bym"><header><h2>Calories by meal</h2><span class="n">${fmt(t.kcal,'kcal')} <span class="dim">kcal</span></span></header><div>${slots().map((s,i)=>{const k=mk[i];return`<button data-jump="${i}" aria-label="${esc(s)}, ${fmt(k,'kcal')} calories"><b class="n ${k?'':'dim'}">${fmt(k,'kcal')}</b><div class="bar"><i style="width:${t.kcal?k/t.kcal*100:0}%"></i></div><span>${esc(s)}</span></button>`}).join('')}</div></section>
  ${slots().map((s,i)=>{const l=es.filter(e=>e.m===i).sort((a,b)=>a.o-b.o),x=total(l).t,y=live(shift(d,-1)).filter(e=>e.m===i);return`<section class="slot" id="slot${i}"><header><div class="grow"><h2>${esc(s)}</h2>${l.length?`<div class="dim xs">P ${Math.round(x.p)}, C ${Math.round(x.c)}, F ${Math.round(x.f)} g</div>`:''}</div><div class="kc n ${l.length?'':'dim'}">${fmt(mk[i],'kcal')}<small> kcal</small></div>${l.length?`<button class="ic" data-menu="${i}" aria-label="${esc(s)} options">${ic('dots')}</button>`:''}<button class="ic" data-add="${i}" aria-label="Add to ${esc(s)}" style="color:var(--gold2)">${ic('plus')}</button></header>${!l.length&&y.length?`<button class="link" data-copy="${i}">Copy yesterday, ${fmt(total(y).t.kcal,'kcal')} kcal</button>`:''}${l.map(e=>`<button class="it" data-e="${esc(e.id)}"><div class="t"><span>${esc(food(e.f)?.name||e.n)}</span><span class="dim xs">${e.x?'Quick add':amtText(e)}</span></div><div class="n">${fmt(ek(e),'kcal')}</div></button>`).join('')}</section>`}).join('')}
  <button class="low" id="burn" style="margin:0"><span class="grow">Burn and deficit</span><span class="n dim">${b&&(b.work||S.day[d]?.m?.st)?`about ${fmt(b.all-t.kcal,'kcal')} kcal under burn`:'Add steps and workout'}</span></button>`;
  const nd=HOSTED?Object.keys(S.day).filter(x=>live(x).length).sort():[],bk=pref('bk'),due=!SY.code&&nd.length>=5&&(!bk||bk<shift(today(),-7)),cta=!HOSTED||inst0()?'':SY.code?SY.saved?'':'Save your recovery code':nd.length?'Turn on automatic backup':!mine().length&&!meals().length?'Moving from another phone?':'',inst=inst0();
  if(inst)$('.week').insertAdjacentHTML('beforebegin',`<p class="note"><b>Put Orbit on your Home Screen before you start logging.</b> In Safari tap Share, then Add to Home Screen, and open it from the new icon. The icon keeps its own log, separate from this browser tab.</p>`);
  if(cta){$('#burn').insertAdjacentHTML('afterend',`<button class="low" id="abN" style="margin:0"><span class="grow">${cta}</span><b style="color:var(--gold2)">${SY.code?'Show code':nd.length?'Set up':'Restore'}</b></button>`);$('#abN').onclick=()=>SY.code?codeSheet():nd.length?syncSheet():joinSheet()}
  if(due&&!cta){$('#burn').insertAdjacentHTML('afterend',`<button class="low" id="bkN" style="margin:0"><span class="grow">${bk?'Your last backup is over a week old':'You have not saved a backup yet'}</span><b style="color:var(--gold2)">Back up</b></button>`);$('#bkN').onclick=syncSheet}
  wireHead();$$('[data-ty]').forEach(x=>x.onclick=()=>{setM(d,'type',x.dataset.ty);render()});
  $$('[data-jump]').forEach(x=>x.onclick=()=>$('#slot'+x.dataset.jump).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'}));
  $$('[data-add]').forEach(x=>x.onclick=()=>addSheet(+x.dataset.add));
  $$('[data-copy]').forEach(x=>x.onclick=()=>copyFrom(shift(d,-1),+x.dataset.copy));
  $$('[data-menu]').forEach(x=>x.onclick=()=>slotMenu(+x.dataset.menu));
  $$('[data-e]').forEach(x=>x.onclick=()=>{const e=S.day[d].e[x.dataset.e];e.x?quickSheet(e.m,e):amountSheet(food(e.f),{e})});
  $('#burn').onclick=burnSheet;const lo=$('#low');if(lo)lo.onclick=()=>{view.tab='nut';view.avg=false;render();scrollTo(0,0)};
}
const amtText=e=>{const f=food(e.f);if(e.un){const p=f?.por?.find(x=>x[0]===e.un);if(p)return`${+(e.g/p[1]).toFixed(2)} × ${esc(e.un)}${f.noG?'':` (${fmt(e.g)} g)`}`}return fmt(e.g)+' g'};
const copyFrom=(from,i)=>{const l=live(from).filter(e=>e.m===i);if(!l.length)return say('Nothing logged there');const n=l.map(e=>({...e,id:uid()+Math.random().toString(36).slice(2,5),o:e.o+1}));putE(view.date,n);refresh();say(n.length+' items copied','Undo',()=>{putE(view.date,n.map(e=>({...e,del:1})));refresh()})};

// ----- nutrients tab -----
const STAR=[[26,46],[58,22],[92,52],[128,28],[162,58],[198,30],[232,54],[268,24],[304,50],[334,26],[322,88],[286,112],[250,88],[214,116],[178,92],[142,120],[106,94],[70,122],[34,98],[22,152],[62,172],[108,156],[154,176],[202,154],[250,174],[304,154]];
function nutData(){if(!view.avg)return{...total(live(view.date)),n:1};const ds=[];for(let i=1;i<=7;i++){const d=shift(today(),-i);if(live(d).length)ds.push(d)}const r=total(ds.flatMap(live));for(const k in r.t)r.t[k]/=ds.length||1;return{...r,n:ds.length}}
function vNut(){
  const{t,miss,n}=nutData(),pc=k=>target(k)?t[k]/target(k):null,lit=SCORE.filter(k=>pc(k)>=1).length;
  $('#app').innerHTML=(view.avg?head('Nutrients'):dateHead())+`<div class="type" style="margin:6px 0 2px;display:grid"><button data-av="" class="${view.avg?'':'on'}">This day</button><button data-av="1" class="${view.avg?'on':''}">Last 7 days average</button></div>
  <svg viewBox="0 0 356 200" style="width:100%;display:block;margin-top:6px" role="img" aria-label="${lit} of ${SCORE.length} nutrient targets reached"><path d="M${STAR.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#ffffff1f"/>${SCORE.map((k,i)=>{const[x,y]=STAR[i],v=Math.min(1,pc(k)||0),on=v>=1,o=limit(k)&&t[k]>limit(k);return`<g data-n="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="17" fill="transparent"/>${on?`<circle cx="${x}" cy="${y}" r="13" fill="${o?'#ff6f7d33':'#f5c65938'}"/>`:''}<path transform="translate(${x} ${y}) scale(${(.45+v*.75).toFixed(2)})" d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z" fill="${o?'var(--bad)':on?'var(--gold2)':'#9fb4e8'}" opacity="${(.3+v*.7).toFixed(2)}"/><text x="${x}" y="${y+22}" font-size="11" text-anchor="middle" fill="${on?'#ffe6a6':'#a5a8c0'}">${SYM[k]}</text></g>`}).join('')}</svg>
  <p style="text-align:center;margin-top:4px"><b class="n" style="font-size:21px">${lit} of ${SCORE.length}</b> <span class="dim">targets reached${view.avg?` (${n} day${n===1?'':'s'} logged)`:''}</span></p>
  ${GROUPS.map(([h,ks])=>`<h2 class="sec">${h}</h2>${ks.map(k=>nutRow(k,t,miss)).join('')}`).join('')}
  <p class="dim xs" style="margin-top:20px">Targets are the US daily recommendations for men 19 to 30. Tap any nutrient to change its target. A "+" means some foods you logged have no published value, so the real number is higher.</p>`;
  wireHead();$$('[data-av]').forEach(b=>b.onclick=()=>{view.avg=!!b.dataset.av;render()});$$('[data-n]').forEach(b=>b.onclick=()=>nutSheet(b.dataset.n));
}
const nutRow=(k,t,miss)=>{const[l,u]=NUT[k],T=target(k),L=limit(k),v=t[k],o=L&&v>L,ref=T||L,p=ref?v/ref*100:0;return`<button class="nr" data-n="${k}"><span>${esc(l)}${muted(k)?' <span class="dim xs">not flagged</span>':''}</span><span class="n">${fmt(v)}${miss?.[k]?.length?'+':''}<span class="dim"> ${T?'/ '+fmt(T)+' ':L?'/ '+fmt(L)+' max ':''}${u}</span></span>${ref?`<div class="bar" style="--k:${o?'var(--bad)':!T?'#8d92b5':p>=100?'var(--gold)':'#7f9ae0'}"><i style="width:${Math.min(100,p)}%"></i></div>`:''}</button>`};
function nutSheet(k){
  sheet(NUT[k][0],m=>{
    const{t,miss}=nutData(),u=NUT[k][1],T=target(k),L=limit(k),es=view.avg?[1,2,3,4,5,6,7].flatMap(i=>live(shift(today(),-i))):live(view.date),by={};
    for(const e of es){const f=food(e.f),v=e.x?e.x[k]:f?at(f,k)*e.g/100:0;if(v>0)by[f?.name||e.n]=(by[f?.name||e.n]||0)+v}
    const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,12),mx=top[0]?.[1]||1,sum=top.reduce((a,x)=>a+x[1],0)||1;
    const want=T&&!muted(k)&&k!=='na'&&t[k]<T;
    const rich=want?RICH.map(food).filter(f=>f&&at(f,k)>0&&f.v[0]).map(f=>[f,at(f,k)]).sort((a,b)=>b[1]/Math.max(b[0].v[0],25)-a[1]/Math.max(a[0].v[0],25)).slice(0,8):[];
    m.innerHTML=`<div class="amt" style="margin-top:4px"><b class="n" style="font-size:52px;font-weight:600">${fmt(t[k])}${miss[k].length?'+':''}</b><span>${u}</span></div><p class="dim" style="text-align:center">${T?`${Math.round(t[k]/T*100)}% of ${fmt(T)} ${u}`:''}${T&&L?', ':''}${L?`upper limit ${fmt(L)} ${u}`:''}</p>
    ${L&&t[k]>L?`<p class="note bad">Above the ${k==='ox'?'limit you set':'upper limit'}. One day is not a problem by itself, but look at the 7 day average.</p>`:''}
    ${k==='ox'?'<p class="note">Oxalate values come from two published clinic lists (Oxalosis and Hyperoxaluria Foundation 2024, Wake Forest). Labs disagree a lot on the same food, so treat this as a guide. Boiling and draining lowers it, and the peel holds a lot.</p>':''}
    ${top.length?`<h2 class="sec">Where it came from</h2>${top.map(([n,v])=>`<div class="nr"><span>${esc(n)}</span><span class="n">${fmt(v)} ${u} <span class="dim">${Math.round(v/sum*100)}%</span></span><div class="bar"><i style="width:${v/mx*100}%"></i></div></div>`).join('')}`:'<p class="empty">Nothing logged has this yet.</p>'}
    ${miss[k].length?`<p class="dim sm" style="margin-top:12px">No published value for: ${esc([...new Set(miss[k])].slice(0,8).join('; '))}</p>`:''}
    ${rich.length?`<h2 class="sec">Whole foods that would help</h2><p class="dim sm">Most per calorie first, amounts per 100 g. Tap to log one.</p>${rich.map(([f,v])=>`<button class="it" data-f="${f.id}"><div class="t"><span>${esc(f.name)}</span><span class="dim xs">${Math.round(f.v[0])} kcal${f.ox!=null?`, ${fmt(f.ox)} mg oxalate`:''}</span></div><div class="n">${fmt(v)} ${u}</div></button>`).join('')}`:''}
    <h2 class="sec">Your target</h2><div class="two"><label>Daily target (${u})<input id="gT" inputmode="decimal" value="${T??''}" placeholder="none"></label><label>Upper limit (${u})<input id="gL" inputmode="decimal" value="${L??''}" placeholder="none"></label></div>
    ${T?`<button class="set" id="mu" style="margin-top:10px"><span class="grow">Flag this when it is low</span><b>${muted(k)?'Off':'On'}</b></button>`:''}${k==='fe'?'<p class="dim sm" style="margin-top:8px">Iron starts with flags off, because eating extra iron on purpose is something to settle with a blood test and a doctor first.</p>':''}`;
    $$('[data-f]',m).forEach(b=>b.onclick=()=>amountSheet(food(b.dataset.f),{m:guessSlot()}));
    for(const[i,p]of[['gT','t'],['gL','l']])$('#'+i,m).onchange=e=>{const g=clone(pref('goal'));g[k]={...g[k],[p]:num(e.target.value)??undefined};setPref('goal',g);refresh();say('Target saved')};
    const mu=$('#mu',m);if(mu)mu.onclick=()=>{const a=pref('mute');setPref('mute',muted(k)?a.filter(x=>x!==k):[...a,k]);render();stack.at(-1).draw()};
  });
}

// ----- trends -----
function vTrend(){
  const N=view.range,ds=[];for(let i=N-1;i>=0;i--)ds.push(shift(today(),-i));
  const K=ds.map(d=>live(d).reduce((a,e)=>a+ek(e),0)),full=ds.filter((d,i)=>K[i]>0&&d!==today()),r=total(full.flatMap(live)).t,n=full.length||1;
  const mx=Math.max(...K,...ds.map(d=>goals(d).kcal))*1.08,avgG=full.length?full.reduce((a,d)=>a+goals(d).kcal,0)/n:goals(today()).kcal;
  const bs=full.map(d=>[burn(d),live(d).reduce((a,e)=>a+ek(e),0),S.day[d]?.m]).filter(x=>x[0]&&(x[2]?.st||x[2]?.w)),def=bs.length?bs.reduce((a,x)=>a+x[0].all-x[1],0)/bs.length:null;
  const g=SCORE.filter(k=>!muted(k)&&k!=='na'&&target(k)).map(k=>[k,r[k]/n/target(k)]).sort((a,b)=>a[1]-b[1]).slice(0,6);
  const W=ds.map(d=>[d,S.day[d]?.m?.wt?.v]).filter(x=>x[1]);
  $('#app').innerHTML=head('Trends')+`<div class="type" style="display:grid;margin:6px 0">${[7,30,90].map(x=>`<button data-r="${x}" class="${N===x?'on':''}">${x} days</button>`).join('')}</div>
  <div class="chart" style="${N>30?'gap:1px':''}">${ds.map((d,i)=>`<button data-go="${d}" aria-label="${esc(nice(d))}: ${Math.round(K[i])} calories, target ${goals(d).kcal}"><i class="${K[i]?K[i]>goals(d).kcal*1.05?'over':'':'none'} ${d===today()?'now':''}" style="height:${K[i]/mx*100}%"></i></button>`).join('')}<hr style="bottom:${avgG/mx*100}%"></div>
  <div class="row dim xs"><span class="grow">${esc(dt(ds[0]).toLocaleDateString('en-US',{month:'short',day:'numeric'}))}</span><span>Dashed line: average target ${fmt(avgG,'kcal')}</span><span class="grow" style="text-align:right">Today</span></div>
  ${full.length?`<div class="kp" style="margin-top:20px"><div><b>${fmt(r.kcal/n,'kcal')}</b>kcal a day</div><div><b>${Math.round(r.p/n)} g</b>protein a day</div><div><b>${full.length}</b>day${full.length>1?'s':''} logged</div><div><b>${Math.round(r.c/n)} g</b>carbs</div><div><b>${Math.round(r.f/n)} g</b>fat</div><div><b>${def==null?'–':fmt(def,'kcal')}</b>avg deficit</div></div>
  ${def==null?'<p class="dim sm">Add steps and workout calories on the Today page to see your average deficit.</p>':`<p class="dim sm">At this pace that is roughly ${Math.max(0,def*7/3500).toFixed(1)} lb of fat a week. Burn is an estimate.</p>`}
  <h2 class="sec">Lowest on average</h2>${g.map(([k,p])=>`<button class="nr" data-n="${k}"><span>${esc(NUT[k][0])}</span><span class="n">${Math.round(p*100)}%</span><div class="bar" style="--k:${p>=1?'var(--gold)':'#7f9ae0'}"><i style="width:${Math.min(100,p*100)}%"></i></div></button>`).join('')}`:'<p class="empty">Averages show up after your first full day. Today is left out until it is finished.</p>'}
  ${pref('weigh')?`<h2 class="sec">Weight</h2>${W.length>1?wChart(W):''}<div class="row" style="margin-top:8px"><input id="wt" inputmode="decimal" placeholder="Today's weight, lb" value="${S.day[today()]?.m?.wt?.v||''}" aria-label="Today's weight in pounds"><button class="btn" id="wtS" style="width:110px">Save</button></div>`:''}`;
  wireHead();$$('[data-r]').forEach(b=>b.onclick=()=>{view.range=+b.dataset.r;render()});$$('.chart [data-go]').forEach(b=>b.onclick=()=>{view.date=b.dataset.go;view.tab='today';render();scrollTo(0,0)});
  $$('[data-n]').forEach(b=>b.onclick=()=>{view.avg=true;nutSheet(b.dataset.n)});const w=$('#wtS');if(w)w.onclick=()=>{const v=num($('#wt').value);if(!v)return;setM(today(),'wt',v);setPref('lb',v);render();say('Weight saved')};
}
const wChart=W=>{const v=W.map(x=>x[1]),a=Math.min(...v)-1,b=Math.max(...v)+1,t0=+dt(W[0][0]),t1=+dt(W.at(-1)[0])||1,P=W.map(x=>[(+dt(x[0])-t0)/(t1-t0||1)*320+18,120-(x[1]-a)/(b-a)*100]);return`<svg viewBox="0 0 356 140" style="width:100%"><path d="M${P.map(p=>p.map(x=>x.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--c)" stroke-width="2.5"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--c)"/>`).join('')}<text x="18" y="${P[0][1]-10}" font-size="13" fill="#f3f1ea">${v[0]}</text><text x="338" y="${P.at(-1)[1]-10}" text-anchor="end" font-size="13" fill="#f3f1ea">${v.at(-1)} lb</text></svg>`};

// ----- foods tab -----
const meals=()=>Object.values(S.meal).filter(x=>!x.del).sort((a,b)=>a.name.localeCompare(b.name));
const mealKc=x=>mealTot(x).kcal/(x.sv||1),mealSub=x=>x.items.length+' foods, '+Math.round(mealTot(x).p/(x.sv||1))+' g protein'+(x.sv>1?', per serving':'');
const mealTot=x=>total(x.items.map(i=>({f:i.f,g:i.g}))).t;
const foodRow=(f,extra='')=>{const c=CK.test(f.name)?'<span class="tag ck">cooked</span> ':RAW.test(f.name)?'<span class="tag raw">raw</span> ':'';return`<button class="it" data-f="${esc(f.id)}"><div class="t"><span style="white-space:normal">${esc(f.name)}</span><span class="dim xs" style="margin-top:2px">${c}${esc(extra||(f.brand?f.brand+', ':'')+`P ${fmt(f.v[1])}, C ${fmt(f.v[2])}, F ${fmt(f.v[3])}`)}</span></div><div class="n" style="text-align:right">${fmt(f.v[0],'kcal')}<div class="dim xs" style="font-weight:400">${f.noG?'each':'per 100 g'}</div></div></button>`};
function vFoods(){
  const M=meals(),F=mine().sort((a,b)=>a.name.localeCompare(b.name));
  $('#app').innerHTML=head('Foods')+`<button class="btn" id="nM" style="margin-top:8px">${ic('plus').replace('<svg','<svg style="width:20px;fill:none;stroke:currentColor;stroke-width:2.4"')} New meal or recipe</button><button class="btn alt" id="nR" style="margin-top:10px">${ic('cam').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:1.8"')} ${CAN_OCR?'Recipe from a screenshot':'Recipe from text'}</button><div class="two" style="margin-top:10px"><button class="btn alt" id="nF">New food</button><button class="btn alt" id="nI">Import history</button></div>
  <h2 class="sec">My meals</h2>${M.length?M.map(x=>{const t=mealTot(x);return`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">${mealSub(x)}</span></div><div class="n">${fmt(mealKc(x),'kcal')}</div></button>`}).join(''):'<p class="dim" style="padding:8px 0">Save anything you eat a lot, like your yogurt bowl, and log it in one tap. You can also save a meal straight from the Today page.</p>'}
  <h2 class="sec">My foods</h2>${F.length?F.map(f=>foodRow(f)).join(''):'<p class="dim" style="padding:8px 0">Foods you add from a label show up here.</p>'}
  <p class="dim xs" style="margin-top:22px">Library: ${BASE.length.toLocaleString('en-US')} foods from USDA Standard Reference and Foundation Foods (April 2025).${HOSTED?' Name brands: USDA Global Branded Food Products Database and Open Food Facts (ODbL), searched online.':''}</p>`;
  wireHead();$('#nM').onclick=()=>mealEdit();$('#nR').onclick=()=>recipeSheet();$('#nF').onclick=()=>foodEdit();$('#nI').onclick=importSheet;
  $$('[data-m]').forEach(b=>b.onclick=()=>mealLog(S.meal[b.dataset.m],guessSlot()));$$('[data-f]').forEach(b=>b.onclick=()=>foodEdit(S.food[b.dataset.f]));
}

// ----- sheets -----
function sheet(title,draw,o={}){const el=document.createElement('section');el.className='sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',title);el.innerHTML=`<header><button class="ic" aria-label="Back">${ic('back')}</button><h2>${esc(title)}</h2><span class="hx"></span></header><main></main><footer hidden></footer>`;
  const s={el,live:o.live,draw:()=>draw($('main',el),$('footer',el),el)};$('header button',el).onclick=()=>pop();$('#sheets').append(el);$('#toast').hidden=true;stack.push(s);s.draw();return s}
const pop=(n=1)=>{while(n-->0&&stack.length)stack.pop().el.remove();refresh()};
const popAll=()=>pop(stack.length);
addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length)pop()});
const slotChips=(m)=>`<div class="chips" data-slots>${slots().map((s,i)=>`<button class="chip ${i===m?'on':''}" data-s="${i}">${esc(s)}</button>`).join('')}</div>`;
const wireSlots=(r,cb)=>{const o=$('[data-slots] .on',r);if(o)o.parentNode.scrollLeft=o.offsetLeft-60;$$('[data-s]',r).forEach(b=>b.onclick=()=>{$$('[data-s]',r).forEach(x=>x.classList.toggle('on',x===b));cb(+b.dataset.s)})};

function addSheet(m,pick){
  let tab='Recent',slot=m,br=false;
  sheet(pick?'Add an ingredient':'Add food',(M,F)=>{
    M.innerHTML=`${pick?'':slotChips(slot)}<div style="position:sticky;top:-4px;background:var(--bg);padding:8px 0;z-index:2"><input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Search, or type 200g greek yogurt, 10g chia" aria-label="Search foods"><div class="row" style="gap:22px;flex-wrap:wrap">${CAN_SCAN?`<button class="link row" id="scan">${ic('bar').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"')} Barcode</button>`:''}${CAN_OCR&&!pick?`<label class="link row" id="shot" style="cursor:pointer">${ic('cam').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:1.8"')} Recipe screenshot<input id="rfq" type="file" accept="image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label>`:''}</div></div><div id="res"></div>`;
    wireSlots(M,i=>{slot=i;if(!$('#q',M).value)list('')});const res=$('#res',M),inp=$('#q',M);
    const open=(f,g,un)=>amountSheet(f,{m:slot,g,un,pick});const rq=$('#rfq',M);if(rq)rq.onchange=()=>{const fs=[...rq.files];rq.value='';if(fs.length)recipeSheet(slot,fs)};const sb=$('#scan',M);if(sb)sb.onclick=()=>scanSheet(f=>open(f));
    const wire=()=>{$$('[data-f]',res).forEach(b=>b.onclick=()=>{const u=usage()[b.dataset.f];open(food(b.dataset.f),+b.dataset.g||u?.g,b.dataset.g?null:u?.un)});$$('[data-m]',res).forEach(b=>b.onclick=()=>mealLog(S.meal[b.dataset.m],slot));$$('[data-t]',res).forEach(b=>b.onclick=()=>{tab=b.dataset.t;list('')})};
    let bt;const list=(q,now)=>{clearTimeout(bt);
      if(!q.trim()){const u=usage(),R=Object.entries(u).filter(x=>food(x[0])&&!food(x[0]).del),here={};for(const d in S.day)for(const e of live(d))if(e.f&&e.m===slot)here[e.f]=1;
        const rec=[...R].sort((a,b)=>(here[b[0]]||0)-(here[a[0]]||0)||(b[1].key>a[1].key?1:-1)).slice(0,40),fr=[...R].sort((a,b)=>b[1].n-a[1].n).slice(0,40);
        const tabs=pick?['Recent','Frequent','My foods']:['Recent','Frequent','Meals','My foods'];
        const rows=tab==='Meals'?meals().map(x=>{const t=mealTot(x);return`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">${mealSub(x)}</span></div><div class="n">${fmt(mealKc(x),'kcal')}</div></button>`}).join(''):tab==='My foods'?mine().map(f=>foodRow(f)).join(''):(tab==='Recent'?rec:fr).map(([id,x])=>{const f=food(id);return`<button class="it" data-f="${esc(id)}"><div class="t"><span>${esc(f.name)}</span><span class="dim xs">Last time ${amtText({f:id,g:x.g,un:x.un})}</span></div><div class="n">${fmt(f.v[0]*x.g/100,'kcal')}</div></button>`}).join('');
        res.innerHTML=`<div class="chips">${tabs.map(t=>`<button class="chip ${t===tab?'on':''}" data-t="${t}">${t}</button>`).join('')}</div>${rows||`<p class="empty">${tab==='Recent'||tab==='Frequent'?'Foods you log show up here. Search to add your first one.':'Nothing saved yet.'}</p>`}<div class="two" style="margin-top:14px">${pick?'':'<button class="btn alt" id="qk">Quick calories</button>'}<button class="btn alt" id="nf">New food</button></div>`;
        wire();const k=$('#qk',res);if(k)k.onclick=()=>quickSheet(slot);$('#nf',res).onclick=()=>foodEdit(null,f=>open(f));return}
      const P=parseList(q);
      if(P.length>1&&!pick){const L=P.map(p=>({...p,f:search(p.q,1)[0]}));L.forEach(x=>{if(x.f){const u=unitGuess(x.f,x.q);x.G=x.g??(x.c??1)*u[1];x.un=x.g==null?u[0]:null}});const ok=L.filter(x=>x.f);
        res.innerHTML=`<p class="dim sm">Check each match. Tap one to swap it.</p>${L.map((x,i)=>x.f?`<button class="it" data-i="${i}"><div class="t"><span style="white-space:normal">${esc(x.f.name)}</span><span class="dim xs">${x.un?`${fmt(x.G/unitGuess(x.f,x.q)[1])} × ${esc(x.un)}, `:''}${fmt(x.G)} g</span></div><div class="n">${fmt(x.f.v[0]*x.G/100,'kcal')}</div></button>`:`<div class="it"><div class="t" style="color:var(--bad)">No match for "${esc(x.q)}"</div></div>`).join('')}${ok.length?`<button class="btn" id="all" style="margin-top:12px">Add ${ok.length} foods, ${fmt(ok.reduce((a,x)=>a+x.f.v[0]*x.G/100,0),'kcal')} kcal</button>`:''}`;
        const a=$('#all',res);if(a)a.onclick=()=>{const es=ok.map(x=>ent(x.f,x.G,slot,x.un));putE(view.date,es);popAll();say(es.length+' foods added','Undo',()=>{putE(view.date,es.map(e=>({...e,del:1})));refresh()})};
        $$('[data-i]',res).forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];swap(x,()=>{inp.dispatchEvent(new Event('noop'));draw2(L)})});
        const draw2=()=>{$$('[data-i]',res).forEach(b=>{const x=L[+b.dataset.i];$('span',b).textContent=x.f.name;$('.n',b).textContent=fmt(x.f.v[0]*x.G/100,'kcal')});if(a)a.textContent=`Add ${ok.length} foods, ${fmt(ok.reduce((s,x)=>s+x.f.v[0]*x.G/100,0),'kcal')} kcal`};return}
      const p=P[0]||{q},sw=HOSTED?`<div class="type" style="display:grid;margin:2px 0 6px"><button data-br="" class="${br?'':'on'}">Whole foods</button><button data-br="1" class="${br?'on':''}">Name brands</button></div>`:'',wsw=()=>$$('[data-br]',res).forEach(b=>b.onclick=()=>{br=!!b.dataset.br;list(inp.value,1)});
      if(br){res.innerHTML=sw+'<div id="bv"></div>';wsw();const bv=$('#bv',res),go=()=>brandView(bv,p.q,f=>open(f,p.g));if(now)go();else{bv.innerHTML=`<button class="btn" id="bg">Search brands for "${esc(p.q)}"</button>`;$('#bg',bv).onclick=go;if(pref('usdaKey')&&p.q.length>2){clearTimeout(bt);bt=setTimeout(()=>{if(bv.isConnected&&inp.value===q)go()},650)}}return}
      const R=search(p.q),ms=pick?[]:meals().filter(x=>words(p.q).every(w=>x.name.toLowerCase().includes(w)));
      res.innerHTML=sw+ms.map(x=>`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">My meal, ${mealSub(x)}</span></div><div class="n">${fmt(mealKc(x),'kcal')}</div></button>`).join('')+R.map(f=>{const g=p.g??(p.c?p.c*unitGuess(f,p.q)[1]:0);return foodRow(f,g?`${fmt(g)} g is ${fmt(f.v[0]*g/100,'kcal')} kcal`:'').replace('data-f=',`data-g="${g||''}" data-f=`)}).join('')+(R.length?'':`<p class="empty">No match for "${esc(p.q)}". Try a simpler word, or add it from its label.</p>`)+`<button class="btn alt" id="nf" style="margin-top:14px">Create a new food</button>`;
      wire();wsw();$('#nf',res).onclick=()=>foodEdit(null,f=>open(f),p.q)};
    let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>list(inp.value),90)};inp.onkeydown=e=>{if(e.key==='Enter'){inp.blur();if(br&&inp.value.trim()){clearTimeout(tm);list(inp.value,1)}}};list('');if(!matchMedia('(pointer:coarse)').matches)inp.focus();
  });
}
function swap(x,cb){sheet('Swap match',M=>{M.innerHTML=`<p class="dim sm" style="margin-bottom:6px">For "${esc(x.q)}"</p>`+search(x.q,25).map(f=>foodRow(f)).join('');$$('[data-f]',M).forEach(b=>b.onclick=()=>{x.f=food(b.dataset.f);if(x.un){const u=unitGuess(x.f,x.q);x.G=(x.c??1)*u[1];x.un=u[0]}stack.pop().el.remove();cb()})})}

function amountSheet(f,o={}){
  if(!f)return say('That food is missing');const e=o.e;let slot=e?e.m:o.m??0;
  const units=[...(f.noG?[]:[['g',1],['oz',28.35]]),...(f.por||[])];
  let g=e?e.g:o.g||(f.noG||f.por?.length&&!f.src?0:f.por?.[0]?.[1])||0,un=(e?e.un:o.un)||null;if(un&&!units.some(x=>x[0]===un))un=null;
  if(!g)g=f.noG?f.por[0][1]:100;if(f.noG&&!un)un=f.por[0][0];if(!e&&!o.g&&f.src&&f.por?.length)un=f.por[0][0];
  let U=units.find(x=>x[0]===(un||'g'))||units[0],q=+(g/U[1]).toFixed(2);
  sheet(e?'Edit amount':'How much?',(M,F,el)=>{
    M.innerHTML=`<h3 style="font:600 22px/1.25 var(--num);margin-top:4px">${esc(f.name)}</h3><p class="dim sm" style="margin-top:4px">${CK.test(f.name)?'<span class="tag ck">cooked weight</span> ':RAW.test(f.name)?'<span class="tag raw">raw weight</span> ':''}${esc(f.brand?f.brand+', ':'')}${esc(srcName(f))}</p>${f.chk?`<p class="note">${esc(f.chk)}</p>`:''}
    <div class="amt"><input id="am" inputmode="decimal" aria-label="Amount" value="${q}"><span id="ul"></span></div><div class="chips" id="us">${units.map((u,i)=>`<button class="chip" data-u="${i}">${esc(u[0])}${i>1||f.noG?f.noG?'':` (${fmt(u[1])} g)`:''}</button>`).join('')}</div>
    <div class="big4" id="b4"></div>${o.pick?'':slotChips(slot)}<h2 class="sec">Everything in it</h2><div id="full"></div>`;
    const inp=$('#am',M),G=()=>(num(inp.value)||0)*U[1];
    const upd=()=>{const r=G()/100;$('#ul',M).textContent=U[0].length>16?U[0].slice(0,15)+'…':U[0];$$('[data-u]',M).forEach(b=>b.classList.toggle('on',units[+b.dataset.u]===U));
      $('#b4',M).innerHTML=['kcal','p','c','f'].map(k=>`<div style="${k==='kcal'?'':`color:var(--${k})`}"><b>${fmt((f.v[IX[k]]||0)*r,k==='kcal'?'kcal':'')}</b>${k==='kcal'?'kcal':NUT[k][0]+' g'}</div>`).join('');
      const t=Object.fromEntries(ALLK.map(k=>[k,at(f,k)==null?null:at(f,k)*r]));$('#full',M).innerHTML=GROUPS.map(([h,ks])=>ks.map(k=>{const T=target(k)||(k==='ox'?limit(k):0),v=t[k];return`<div class="nr"><span>${esc(NUT[k][0])}</span><span class="n">${v==null?'<span class="dim">no data</span>':fmt(v)+' '+NUT[k][1]+(T?` <span class="dim">${Math.round(v/T*100)}%</span>`:'')}</span></div>`}).join('')).join('<div style="border-top:1px solid var(--line)"></div>');
      $('.btn.main',F).disabled=!(G()>0);$('.btn.main',F).textContent=e?'Save':`Add ${fmt((f.v[0]||0)*r,'kcal')} kcal`};
    F.hidden=false;F.innerHTML=`${e?'<button class="btn bad" id="rm" style="width:120px">Remove</button>':''}<button class="btn main"></button>`;
    $$('[data-u]',M).forEach(b=>b.onclick=()=>{const old=G();U=units[+b.dataset.u];inp.value=U[1]===1||U[0]==='oz'?+(old/U[1]).toFixed(U[1]===1?0:1):1;upd()});
    inp.oninput=upd;inp.onfocus=()=>setTimeout(()=>inp.select(),30);inp.onkeydown=k=>{if(k.key==='Enter')$('.btn.main',F).click()};wireSlots(M,i=>slot=i);
    $('.btn.main',F).onclick=()=>{const v=G();if(!(v>0))return;const u2=U[0]==='g'||U[0]==='oz'?undefined:U[0];if(HOSTED)keepFood(f);if(o.pick){popTo(o.pick);return o.pick.cb(f,v,u2)}
      if(e){putE(view.date,[{...e,g:+v.toFixed(2),un:u2,m:slot,k:Math.round((f.v[0]||0)*v/100)}]);pop();return}
      const n=ent(f,v,slot,u2);putE(view.date,[n]);popAll();say(`Added to ${slots()[slot]}`,'Undo',()=>{putE(view.date,[{...n,del:1}]);refresh()})};
    const rm=$('#rm',F);if(rm)rm.onclick=()=>{popAll();delE(view.date,[e])};upd();if(f.src){const b=document.createElement('button');b.className='link';b.textContent='Edit this food';b.onclick=()=>{if(HOSTED)keepFood(f);foodEdit(S.food[f.id],nf=>{f=nf;stack.at(-1).draw()})};M.append(b)}
  });
}
const popTo=p=>{while(stack.length&&stack.at(-1)!==p.host)stack.pop().el.remove()};
function quickSheet(m,e){let slot=m;sheet('Quick calories',(M,F)=>{const x=e?.x||{};M.innerHTML=`${slotChips(slot)}<label class="fl" style="margin-top:10px">Name<input id="qn" value="${esc(e?.n||'')}" placeholder="Restaurant dinner"></label><div class="two" style="margin-top:12px">${['kcal','p','c','f'].map(k=>`<label>${NUT[k][0]} (${NUT[k][1]})<input id="q_${k}" inputmode="decimal" value="${x[k]??''}"></label>`).join('')}</div><p class="dim sm" style="margin-top:12px">Quick entries count toward calories and macros only. Vitamins and minerals will show a "+" that day.</p>`;wireSlots(M,i=>slot=i);F.hidden=false;F.innerHTML=`${e?'<button class="btn bad" id="rm" style="width:120px">Remove</button>':''}<button class="btn main">Save</button>`;
  $('.main',F).onclick=()=>{const v=Object.fromEntries(['p','c','f'].map(k=>[k,num($('#q_'+k,M).value)||0]));const kc=num($('#q_kcal',M).value);v.kcal=kc??Math.round(v.p*4+v.c*4+v.f*9);if(!v.kcal)return say('Enter calories or macros');putE(view.date,[{...(e||{id:uid(),o:Date.now()}),x:v,n:$('#qn',M).value.trim()||'Quick add',m:slot,g:0}]);popAll()};const r=$('#rm',F);if(r)r.onclick=()=>{popAll();delE(view.date,[e])}})}
function slotMenu(i){const d=view.date,l=live(d).filter(e=>e.m===i);sheet(slots()[i],M=>{M.innerHTML=`<button class="set" id="a"><span class="grow">Save as a meal</span></button><button class="set" id="b"><span class="grow">Copy to today</span></button><button class="set" id="c"><span class="grow">Copy to tomorrow</span></button><button class="set" id="d" style="color:#ff9aa4"><span class="grow">Clear ${esc(slots()[i])}</span></button>`;
  const cp=to=>{const n=l.map(e=>({...e,id:uid()+Math.random().toString(36).slice(2,5)}));putE(to,n);popAll();say('Copied to '+nice(to).toLowerCase(),'Undo',()=>{putE(to,n.map(e=>({...e,del:1})));refresh()})};
  $('#a',M).onclick=()=>{pop();mealEdit({name:slots()[i],items:l.filter(e=>e.f).map(e=>({f:e.f,g:e.g,un:e.un}))})};$('#b',M).hidden=d===today();$('#b',M).onclick=()=>cp(today());$('#c',M).onclick=()=>cp(shift(d,1));$('#d',M).onclick=()=>{popAll();delE(d,l)}})}
function mealEdit(x){const w=x?clone(x):{name:'',items:[]};let host;host=sheet(x?.id?'Edit meal':'New meal',(M,F)=>{const t=mealTot(w),wt=w.items.reduce((a,i)=>a+i.g,0);
  M.innerHTML=`<label class="fl">Name<input id="mn" value="${esc(w.name)}" placeholder="Beef bowl"></label><div class="big4">${['kcal','p','c','f'].map(k=>`<div><b>${fmt(t[k],k==='kcal'?'kcal':'')}</b>${k==='kcal'?'kcal':NUT[k][0]+' g'}</div>`).join('')}</div>${w.items.map((i,n)=>`<div class="row"><div class="it" style="flex:1"><div class="t"><span>${esc(food(i.f)?.name||'Missing food')}</span><span class="dim xs">${fmt((food(i.f)?.v[0]||0)*i.g/100,'kcal')} kcal</span></div></div><input data-g="${n}" inputmode="decimal" value="${+(+i.g).toFixed(1)}" style="width:84px;text-align:right" aria-label="Grams"><span class="dim">g</span><button class="ic" data-x="${n}" aria-label="Remove">${ic('x')}</button></div>`).join('')}<button class="btn alt" id="ai" style="margin-top:12px">Add an ingredient</button>
  <label class="fl" style="margin-top:18px">Servings it makes (optional)<input id="sv" inputmode="decimal" value="${w.sv||''}" placeholder="1"></label><label class="fl" style="margin-top:12px">Finished weight after cooking, in grams (optional)<input id="yl" inputmode="decimal" value="${w.y||''}" placeholder="${Math.round(wt)||'Weigh the cooked batch'}"></label><p class="dim sm" style="margin-top:6px">For batch cooking: weigh the whole finished batch once, then log your portion by its cooked weight.</p>${x?.id?'<button class="btn bad" id="dm" style="margin-top:20px">Delete meal</button>':''}`;
  const keep=()=>{w.name=$('#mn',M).value;w.y=num($('#yl',M).value)||undefined;w.sv=num($('#sv',M).value)||undefined};$('#mn',M).oninput=$('#yl',M).oninput=$('#sv',M).oninput=keep;
  $$('[data-g]',M).forEach(b=>b.onchange=()=>{keep();w.items[+b.dataset.g].g=num(b.value)||0;host.draw()});$$('[data-x]',M).forEach(b=>b.onclick=()=>{keep();w.items.splice(+b.dataset.x,1);host.draw()});
  $('#ai',M).onclick=()=>{keep();addSheet(0,{host,cb:(f,g,un)=>{w.items.push({f:f.id,g:+g.toFixed(2),un});host.draw()}})};
  const dm=$('#dm',M);if(dm)dm.onclick=()=>{put('meal:'+x.id,{...x,del:1,u:Date.now()});popAll();say('Meal deleted','Undo',()=>{put('meal:'+x.id,{...x,del:undefined,u:Date.now()});refresh()})};
  F.hidden=false;F.innerHTML='<button class="btn">Save meal</button>';$('button',F).onclick=()=>{keep();if(!w.name.trim())return say('Give it a name');if(!w.items.length)return say('Add at least one food');const id=w.id||uid();put('meal:'+id,{...w,id,name:w.name.trim(),u:Date.now()});pop();say('Meal saved')}});}
function mealLog(x,m){const sv=x.sv>1?x.sv:0,st=k=>k==='g'?Math.round(x.y/(sv||4)):1,modes=[...(sv?[['s','By serving']]:[]),...(x.y?[['g','By cooked weight']]:[]),['x',sv?'Whole recipe':'By portion']];let slot=m,mode=modes[0][0],v=st(mode);sheet(x.name,(M,F,el)=>{const t=mealTot(x);$('.hx',el).innerHTML='<button class="link" style="padding:0 12px">Edit</button>';$('.hx button',el).onclick=()=>{pop();mealEdit(S.meal[x.id])};
  M.innerHTML=`${slotChips(slot)}${modes.length>1?`<div class="type" style="display:grid;margin-top:10px">${modes.map(([k,l])=>`<button data-md="${k}" class="${mode===k?'on':''}" style="padding:0 6px">${l}</button>`).join('')}</div>`:''}<div class="amt"><input id="mv" inputmode="decimal" value="${v}" aria-label="Amount"><span>${mode==='g'?'g of '+x.y:mode==='s'?`of ${sv} servings`:'× the meal'}</span></div>${mode!=='g'?`<div class="chips" style="justify-content:center">${[.25,.5,.75,1,1.5,2].map(k=>`<button class="chip" data-k="${k}">${k}</button>`).join('')}</div>`:''}<div class="big4" id="b4"></div>${x.items.map(i=>`<div class="it"><div class="t"><span>${esc(food(i.f)?.name||'Missing food')}</span></div><span class="n dim">${fmt(i.g)} g</span></div>`).join('')}`;
  F.hidden=false;F.innerHTML='<button class="btn"></button>';const R=()=>(num($('#mv',M).value)||0)/(mode==='g'?x.y:mode==='s'?sv:1),up=()=>{const r=R();$('#b4',M).innerHTML=['kcal','p','c','f'].map(k=>`<div><b>${fmt(t[k]*r,k==='kcal'?'kcal':'')}</b>${k==='kcal'?'kcal':NUT[k][0]+' g'}</div>`).join('');$('button',F).textContent=`Add ${fmt(t.kcal*r,'kcal')} kcal`;$('button',F).disabled=!r};
  $('#mv',M).oninput=up;$$('[data-k]',M).forEach(b=>b.onclick=()=>{$('#mv',M).value=b.dataset.k;up()});$$('[data-md]',M).forEach(b=>b.onclick=()=>{mode=b.dataset.md;v=st(mode);stack.at(-1).draw()});wireSlots(M,i=>slot=i);up();
  $('button',F).onclick=()=>{const r=R();if(!r)return;const es=x.items.filter(i=>food(i.f)).map(i=>ent(food(i.f),i.g*r,slot,i.un));putE(view.date,es);popAll();say(x.name+' added','Undo',()=>{putE(view.date,es.map(e=>({...e,del:1})));refresh()})}})}

// ----- recipe from a screenshot -----
// The picture is read on the device (lib/ocr), then each line is matched to a food and turned into grams.
// Every line carries how its weight was found, so anything that is not exact can be checked.
const REC=[[/\b(?:super |extra )?(?:lean )?ground beef|beef mince|hamburger/,'23572',1],[/ground (?:turkey)/,'F2514747',1],[/ground pork/,'10219'],[/chicken breast/,'05062'],[/chicken thigh/,'05096'],
[/almond (?:flour|meal)/,'F2261420',1],[/bread flour/,'20083'],[/whole[- ]?wheat flour/,'20080'],[/coconut flour/,null],[/(?:all[- ]purpose |plain |ap |white )?flour\b(?! tortilla)/,'20081'],[/brown sugar/,'19334'],[/(?:powdered|confectioners'?|icing) sugar/,'19336'],[/coconut sugar/,null],[/\bsugar\b(?! snap)/,'19335'],
[/baking powder/,'18370'],[/baking soda|bicarb/,'18372'],[/yeast/,'18375'],[/vanilla/,'02050'],[/chicken (?:broth|stock|bone broth)/,'06194'],[/beef (?:broth|stock|bone broth)/,'06008'],[/vegetable (?:broth|stock)/,'06700'],
[/(?:heavy|whipping|double) (?:whipping )?cream/,'01053'],[/half[- ]and[- ]half/,'01049'],[/sour cream/,'01056'],[/cream cheese/,'01017'],[/cottage cheese/,'01015',1],[/parmesan|parmigiano/,'01032'],[/mozzarella/,'01028'],[/cheddar/,'01009'],[/feta/,'01019'],[/ricotta/,'01036'],
[/greek yogurt/,'01256',1],[/almond milk/,'14091'],[/coconut milk/,'12118'],[/buttermilk/,'01088'],[/(?:skim|fat[- ]free|nonfat) milk/,'01085'],[/2% milk/,'01079'],[/\bmilk\b/,'01077',1],
[/cilantro/,'11165'],[/parsley/,'11297'],[/dried basil/,'02003'],[/basil/,'02044'],[/scallion|green onion|spring onion/,'11291'],[/cumin/,'02014'],[/chil[il]i? powder/,'02009'],[/onion powder/,'02026'],[/garlic (?:powder|granules)/,'02020'],[/oregano/,'02027'],[/fresh thyme/,'02049'],[/thyme/,'02042'],[/paprika/,'02028'],[/cinnamon/,'02010'],[/turmeric/,'02043'],[/(?:red pepper|chil[il]i?) flakes|cayenne/,'02031'],[/ground ginger|ginger powder/,'02021'],[/ginger/,'11216'],[/curry powder/,'02015'],[/bay lea/,'02004'],[/italian seasoning/,'02027',1],[/nutmeg/,'02025'],
[/sweet potato/,'11507'],[/bell pepper|red pepper\b|capsicum/,'11821'],[/jalape/,'11979'],[/(?:black |ground |white |cracked )+pepper|^pepper$/,'02030'],[/garlic salt/,null],[/\bsalt\b/,'02047'],
[/tomato paste/,'11546'],[/tomato sauce|passata/,'11549'],[/crushed tomato/,'11693'],[/(?:diced|canned|chopped) tomatoes.*can|can.*(?:diced|chopped) tomatoes|canned tomatoes/,'11531'],[/(?:cherry|grape) tomato/,'F321360'],[/tomato/,'11529'],
[/sesame oil/,'04058'],[/canola oil/,'04582'],[/avocado oil/,'04581'],[/coconut oil/,'04047'],[/olive oil|\bevoo\b/,'04053'],[/(?:vegetable|neutral|cooking) oil|\boil\b/,'04044'],[/ghee/,'01003'],[/peanut butter/,'16098'],[/almond butter/,'12195'],[/salted butter(?<!unsalted butter)/,'01001'],[/\bbutter\b/,'01145'],
[/cocoa/,'19165'],[/chocolate chip/,'19080'],[/corn ?starch|corn ?flour/,'20027'],[/mayo/,'04025'],[/worcestershire/,'06971'],[/hoisin/,'06175'],[/fish sauce/,'06179'],[/oyster sauce/,'06176'],[/sriracha|hot sauce/,'06168'],[/soy sauce|tamari/,'16123'],[/mustard/,'02046'],[/ketchup/,'11935'],[/balsamic/,'02069'],[/vinegar/,'02048'],
[/lemon juice|juice of.*lemon/,'09152'],[/lime juice|juice of.*lime/,'09160'],[/tahini/,'12166'],[/maple syrup/,'19353'],[/honey/,'19296'],[/bread ?crumb|panko/,'18079'],[/egg white/,'01124'],[/egg yolk/,'01125'],[/\beggs?\b(?! noodle)/,'01123'],
[/(?<!un)cooked.*rice|rice, cooked/,'20045'],[/brown rice/,'20036'],[/cream of rice/,'08100'],[/rice vinegar/,'02048'],[/(?:white |jasmine |basmati |long[- ]grain )?rice\b(?! cake| noodle| flour| paper)/,'20044'],[/(?<!un)cooked quinoa/,'20137'],[/quinoa/,'20035'],[/\boats?\b(?! milk| flour)|oatmeal/,'08120'],[/pasta|spaghetti|penne|macaroni|rigatoni|linguine|fettuccine/,'20120'],
[/black beans/,'16018'],[/chickpea|garbanzo/,'16359'],[/red onion|yellow onion|white onion|\bonions?\b/,'11282'],[/garlic/,'11215'],[/zucchini|courgette/,'11477'],[/celery/,'11143'],[/baby carrot|carrot/,'11124'],[/spinach/,'11457'],[/\bkale\b/,'11233'],[/broccoli/,'11090'],[/mushroom/,'11260'],[/cucumber/,'11205'],[/butternut/,'11485'],[/red potato/,'11355'],[/potato(?! starch| chip)/,'11354'],[/avocado/,'09037'],[/shrimp|prawn/,'15149'],[/salmon/,'15236',1],[/bacon/,'10123'],[/(?:whey|protein) powder/,'14066',1],[/chia/,'12006'],[/\bwater\b(?! ?melon| chestnut)/,'14411']];
const CUPS={'01256':245,'01287':245,'01293':245,'14411':237,'04581':218,'14091':240,'14066':80,'01015':226,'01012':225,'F2261420':96,'11549':245,'12006':170,'02069':255,'02048':239,'04044':218,'01032':100,'11693':242,'11531':240,'20120':100,'06194':240};
const EACH={'05062':[174,'breast'],'05096':[115,'thigh'],'11282':[110,'medium'],'11215':[3,'clove'],'01123':[50,'large'],'01124':[33,'large'],'01125':[17,'large'],'11529':[123,'medium'],'F321360':[12,''],'11821':[119,'medium'],'11979':[14,''],'11291':[15,''],'11124':[61,'medium'],'11477':[196,'medium'],'11143':[40,'stalk'],'09037':[150,'medium'],'11354':[213,'medium'],'11355':[213,'medium'],'11507':[130,'medium'],'11205':[301,''],'11260':[18,'medium'],'09040':[118,'medium'],'09152':[48,'lemon'],'09160':[30,'lime'],'10123':[28,'slice'],'02004':[.2,'leaf'],'15236':[170,'fillet'],'15149':[12,'']};
const FR={'½':.5,'⅓':1/3,'⅔':2/3,'¼':.25,'¾':.75,'⅛':.125,'⅜':.375,'⅝':.625,'⅞':.875,'⅕':.2,'⅙':1/6};
const VOL={cup:1,tbsp:1/16,tsp:1/48,floz:1/8,ml:1/236.6,l:1000/236.6,pint:2,quart:4};
const UW=[[/^(?:cups?|c)\b\.?/i,'cup'],[/^(?:tablespoons?|tbsps?|tbs|tbl|T)\b\.?/,'tbsp'],[/^(?:tablespoons?|tbsps?|tbs)\b\.?/i,'tbsp'],[/^(?:teaspoons?|tsps?|t)\b\.?/i,'tsp'],[/^(?:fluid ounces?|fl\.? ?oz)\b\.?/i,'floz'],[/^(?:millilit(?:er|re)s?|mls?)\b\.?/i,'ml'],[/^(?:lit(?:er|re)s?|l)\b\.?/i,'l'],[/^pints?\b/i,'pint'],[/^quarts?\b/i,'quart'],[/^(?:kilograms?|kgs?)\b\.?/i,'kg'],[/^(?:grams?|gr|g)\b\.?/i,'g'],[/^(?:ounces?|oz)\b\.?/i,'oz'],[/^(?:pounds?|lbs?)\b\.?/i,'lb'],[/^(?:cans?|tins?|jars?)\b/i,'can'],[/^(?:cloves?|slices?|stalks?|ribs?|sprigs?|fillets?|pieces?|heads?|bunch(?:es)?|handfuls?|sticks?|scoops?|packets?|packages?|pkg|leaves|leaf)\b/i,'each'],[/^(?:pinch(?:es)?|dash(?:es)?)\b/i,'pinch']];
const WT={g:1,kg:1000,oz:28.35,lb:453.6};
const UNITRE='(?:cups?|c\\b|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|oz|ounces?|lbs?|pounds?|kg|g\\b|grams?|ml|cloves?|cans?|slices?|sticks?|pinch)';
// one number: 1, 1.5, 1/2, 1 1/2, 1½, ½
const qty=s=>{let m=s.match(/^(\d+)\s*[- ]\s*(\d+)\s*[\/⁄]\s*(\d+)/)||null;if(m&&+m[3])return[+m[1]+m[2]/m[3],m[0].length];m=s.match(/^(\d+)\s*[\/⁄]\s*(\d+)/);if(m&&+m[2])return[m[1]/m[2],m[0].length];m=s.match(/^(\d+)?\s*([½⅓⅔¼¾⅛⅜⅝⅞⅕⅙])/);if(m)return[(+m[1]||0)+FR[m[2]],m[0].length];m=s.match(/^\d*[.]?\d+/);if(m)return[+m[0],m[0].length];m=s.match(/^(an?|one|two|three|four|five|six|half)\b(?=\s)/i);if(m)return[{a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,half:.5}[m[1].toLowerCase()],m[0].length];return null};
// undo the usual misreads of fractions and bullets; tells us when it had to guess
function tidy(l){let s=l.replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim(),fix=false;
  s=s.replace(/^(?:[^\w½⅓⅔¼¾⅛⅜⅝⅞(]+)/,'').replace(/^(?:[a-zA-Z0©®¢]|[A-Z]{2}|\[\s?\]|\(\s?\))\s+(?=[\d½⅓⅔¼¾⅛])/,'').replace(new RegExp('^[lI|]\\s+(?='+UNITRE+')','i'),'1 ');
  s=s.replace(/^[eoac¢©®]\s+(?=[A-Z][a-z]{2})/,'').replace(/^\[?[A-Za-z]?\]\s*(?=[\d½⅓⅔¼¾⅛])/,'').replace(/(\d)¢/g,'$1g').replace(/^[0oOQ](?=\d|\s*[½⅓⅔¼¾⅛⅜⅝⅞])/,'').replace(/^(\d)(\d)\/(\d)(?!\d)/,(m,x,y,z)=>+y<+z?`${x} ${y}/${z}`:m).replace(/(\d|[½⅓⅔¼¾⅛])\s*[I1l|](b|bs)\b/,'$1 l$2').replace(/(\d\s*)[0O]z\b/g,'$1oz');
  const u='(?=\\s*'+UNITRE+')',r=(a,b)=>{const n=s.replace(new RegExp(a+u,'i'),b);if(n!==s){fix=true;s=n}};
  r('^(\\d*)\\s?(?:[YV¥]2|%2|1\\/2\\/2)','$1½');r('^(\\d*)\\s?(?:[YV¥%][a4])','$1¼');r('^(\\d*)\\s?(?:[YV¥%][s3])','$1⅓');r('^(\\d*)\\s?%','$1½');s=s.replace(/^[0oO](?=\s*[½⅓⅔¼¾⅛⅜⅝⅞])/,'').replace(/^[0oOQ](\d)(\d)\/(\d)(?!\d)/,'$1 $2/$3');
  return[s,fix]}
const cutName=s=>s.toLowerCase().replace(/\([^)]*\)?/g,' ').replace(/\s+or\s+.*$/,'').replace(/,.*$/,'').replace(/\b(?:to taste|for (?:garnish|serving|topping|the|frying|greasing).*|plus more.*|divided|optional|as needed|at room temp.*)\b.*/,'').replace(/^\s*(?:of|fresh|freshly|large|medium|small|extra|big|heaping|scant|level|about|approx\.?|x)\s+/g,'').replace(/\b(?:finely|roughly|coarsely|thinly|freshly|chopped|diced|minced|sliced|grated|shredded|crushed|peeled|softened|melted|cubed|boneless|skinless|organic|raw|ripe|large|medium|small|kosher|sea|fine|virgin|unsalted(?! butter)|low[- ]sodium|packed|rinsed|drained|cooked(?= (?:chicken|bacon|shrimp)))\b/g,' ').replace(/[^a-z0-9%/' -]/g,' ').replace(/\s+/g,' ').trim();
function matchFood(line){
  const low=line.toLowerCase(),q=cutName(line),ws=words(q).map(stem);if(!q)return{f:null,sure:0,q};
  const own=mine().map(mkIdx).filter(x=>ws.length&&ws.every(w=>x.w.includes(w))).sort((a,b)=>a.len-b.len)[0];if(own)return{f:own.f,sure:2,q};
  const full=low.replace(/\([^)]*\)?/g,' ').replace(/\s+or\s+.*$/,'').replace(/,(?!.*\bcooked\b).*$/,'');
  const pc=low.match(/(\d\d)\s*(?:%|\/)\s*(?:lean|\d+)/);if(/ground (?:beef|chuck)/.test(full)&&(pc||/lean/.test(full))){const id={93:'23472',96:'23557',95:'23557',90:'23562',85:'23567',80:'23572'}[pc?pc[1]:90];if(id&&BY[id])return{f:BY[id],sure:pc?2:1,q}}
  for(const[re,id,vague]of REC)if(re.test(full)||re.test(q)){if(id&&BY[id])return{f:BY[id],sure:vague?1:2,q};break}
  let r=search(q,1)[0];if(r&&ws.length&&ws.every(w=>mkIdx(r).w.some(x=>x===w)))return{f:r,sure:/\braw\b/.test(r.name)||r.s>=6?2:1,q};
  const parts=q.split(' ');for(let i=1;!r&&i<parts.length;i++)r=search(parts.slice(i).join(' '),1)[0]||search(parts.slice(0,-i).join(' '),1)[0];
  return{f:r||null,sure:0,q}}
const porOf=(f,unit,line)=>{const L=line.toLowerCase(),c=(f.por||[]).filter(p=>new RegExp('^'+unit+'\\b').test(p[0])).map(p=>{const ex=words(p[0].slice(unit.length)).filter(w=>!/^\d/.test(w)&&w.length>3);let s=ex.length?0:1;for(const w of ex)if(L.includes(w.replace(/(ed|s)$/,'')))s+=3;else if(/whip|melt|unpack|dry|mini|snow/.test(w))s-=2;return[s,p[1]]}).sort((a,b)=>b[0]-a[0]);return c[0]?c[0][1]:null};
function volume(f,n,u,line){const cups=n*VOL[u];
  if(u in{cup:1,tbsp:1,tsp:1}){const d=porOf(f,u,line);if(d)return[n*d,1]}
  if(CUPS[f.id])return[cups*CUPS[f.id],1];
  const c=porOf(f,'cup',line);if(c)return[cups*c,1];const t=porOf(f,'tbsp',line);if(t)return[cups*16*t,1];const s=porOf(f,'tsp',line);if(s)return[cups*48*s,1];
  return[cups*237,0]}
function ingredient(raw){
  let[s,fixed]=tidy(raw),line=s,n=null,u=null,g=null,how='none',q=qty(s);
  if(q){n=q[0];s=s.slice(q[1]).trim();const rg=s.match(/^(?:-|to)\s*/i),q2=rg&&qty(s.slice(rg[0].length));if(q2&&q2[0]>n){n=(n+q2[0])/2;s=s.slice(rg[0].length+q2[1]).trim();fixed=true}
    s=s.replace(/^(?:x|heaping|scant|level|large|medium|small)\s+(?=\S)/i,m=>UW.some(([r])=>r.test(s.slice(m.length)))?'':m)}
  let size=null;const sz=s.match(/^\(?\s*(\d*[.]?\d+)[- ]?\s*(oz|ounces?|g|grams?|lbs?|ml)\.?\s*\)?[- ]*\s*(?=(?:cans?|tins?|jars?|packages?|pkg|packets?|bags?|blocks?|containers?)\b)/i);
  if(sz&&n!=null){size=+sz[1]*(WT[UW.find(([r])=>r.test(sz[2]))?.[1]]||1);s=s.slice(sz[0].length)}
  if(n!=null)for(const[r,k]of UW){const m=s.match(r);if(m){u=k;s=s.slice(m[0].length).trim();break}}
  const plus=u&&s.match(/^(?:\+|plus)\s+/i);let extra=0;if(plus){const t=s.slice(plus[0].length),b=qty(t);if(b){const v=t.slice(b[1]).trim(),k=UW.find(([r])=>r.test(v));if(k&&VOL[k[1]]&&VOL[u]){extra=b[0]*VOL[k[1]]/VOL[u];s=v.replace(k[0],'').trim()}}}
  if(!size){const m=s.match(/^\(\s*(\d*[.]?\d+)\s*-?\s*(oz|ounces?|g|grams?)\b[^)]*\)\s*(cans?|tins?|jars?)?/i);if(m&&(u==='can'||m[3])){size=+m[1]*(/^o/i.test(m[2])?28.35:1);u='can';s=s.slice(m[0].length).trim()}}
  s=s.replace(/^of\s+/i,'');const M=matchFood(s||line),f=M.f;if(!f)return{raw:line,q:M.q,f:null,g:0,how:'none'};
  const pg=line.match(/[(\/,]\s*(?:about |approx\.? |~)?(\d+(?:[.]\d+)?)\s*(g|grams?|kg)\b/i);
  if(pg&&u!=='can'&&!(u in WT&&u==='g')){g=+pg[1]*(/^k/i.test(pg[2])?1000:1);how='exact'}
  else if(n==null){g=0;how='none'}
  else if(WT[u]){g=n*WT[u];how='exact'}
  else if(VOL[u]){const[a,ok]=volume(f,n+extra,u,line);g=a;how=ok?'cups':'guess'}
  else if(u==='pinch'){g=n*.35;how='guess'}
  else if(u==='can'&&size&&!/drain/i.test(line)){g=n*size;how='exact'}
  else if(u==='can'){const d=(f.por||[]).find(p=>/^can/.test(p[0])&&/drain/.test(p[0]));g=n*(d?d[1]:size?size*.6:((f.por||[]).find(p=>/^can/.test(p[0]))?.[1]||400));how='guess'}
  else if(size){g=n*size;how='exact'}
  else{const st=/\bsticks?\b/i.test(line)&&/butter/i.test(line)?113:/\bscoops?\b/i.test(line)?30:null,sm=/\bsmall\b/i.test(line)?/^small/:/\blarge\b/i.test(line)||f.id==='01123'&&!/\bmedium\b/i.test(line)?/^large/:/\bslices?\b/i.test(line)?/^slice/:/^medium/,p=(f.por||[]).find(x=>sm.test(x[0]))||(EACH[f.id]?null:(f.por||[]).find(x=>/^(medium|large|fruit|clove|slice|kernel|stalk|whole)/.test(x[0])));
    if(st)g=n*st;else if(p)g=n*p[1];else if(EACH[f.id])g=n*EACH[f.id][0];else g=n*unitGuess(f,s)[1];how=(p||EACH[f.id]||st===113)&&!/^(05062|05096|15236)$/.test(f.id)&&!(st&&st!==113)?'count':'guess'}
  if(q&&n>=2&&Number.isInteger(n)&&/^\d+\s*(?:cup|tablespoon|teaspoon)\b/i.test(line))fixed=true; // '2 cup' is usually a misread fraction
  return{raw:line,q:M.q,f,g:+(+g).toFixed(1),how,sure:M.sure,fixed}}
const HEAD=/^\W*ingredients?\b/i,STOP=/^\W*(?:instructions?|directions?|method|preparation|steps?|how to make|nutrition(?:al)?(?: facts| info.*)?|notes?|equipment|let'?s make)\b\W*(?:\d+\W*)?$/i;
const NOT=new RegExp(String.raw`^\d+\s*(?:min|mins|minutes?|hrs?|hours?|servings?|cal(?:ories)?|kcal|reviews?|ratings?|comments?|likes?|k\b|m\b|%(?!\d?\s*`+UNITRE+String.raw`)|[°º])|^\d{1,2}:\d\d|^\d+[.)]\s|^(?:step|prep|cook|total|yield|serves|servings|calories|protein|carbs?|carbohydrates?|fat|fiber|sodium)\b(?!\s*(?:of|powder))|^\d+\s*g?\s*(?:protein|carbs?|fat|fiber)\s*$`,'i');
const VERB=/^(?:\d+\s+)?(?:preheat|mix|stir|bake|add|combine|whisk|place|heat|pour|serve|season|remove|let|bring|cook|drain|spread|fold|sprinkle|transfer|cover|slice|chop|in a|using|once|then|when)\b/i;
const QS='(?:an? )?(?:pinch|dash)|\\d|[½⅓⅔¼¾⅛⅜⅝⅞]';
function splitLine(s){const m=s.match(new RegExp('^(.*?\\S)\\s+(?:and|&|\\+|plus)\\s+((?:'+QS+').*)$','i'));if(!m)return[s];let l=tidy(m[1])[0];const q=qty(l);if(q){l=l.slice(q[1]).trim();const u=UW.find(([r])=>r.test(l));if(u)l=l.replace(u[0],'').trim()}
  return/[a-z]{3}/i.test(l)&&/[a-z]{3}/i.test(m[2].replace(/pinch|dash/i,''))&&!/\($/.test(m[1])?[m[1],...splitLine(m[2])]:[s]}
function readRecipe(text,title){
  const src=(Array.isArray(text)?text:text.split(/\n/).map(s=>({s}))).map(x=>({...x,s:x.s.trim()})).filter(x=>x.s),L=src.map(x=>x.s),hi=L.findIndex(x=>HEAD.test(x)&&x.length<40),all=L.join('\n');
  const sv=all.match(/(?:serves|servings?|yields?|makes|portions?)\s*[:\-]?\s*(?:about\s*)?(\d{1,2})\b(?!\s*(?:g|oz|ml|cup|min))/i)||all.match(/\b(\d{1,2})\s+(?:servings|portions|people)\b/i),kc=all.match(/(\d{2,4})\s*(?:k?cal(?:ories)?)\b/i)||all.match(/(?:k?cal(?:ories)?)\s*[:\-]?\s*(\d{2,4})\b/i);
  let pool=hi>=0?src.slice(hi+1):src,listy=hi>=0;
  if(hi<0){const isQ=s=>{const[t]=tidy(s),q=qty(t);return q&&/[a-z]{3}/i.test(t.slice(q[1]))&&!NOT.test(s)&&!NOT.test(t)&&!VERB.test(t.slice(q[1]).trim())},at=src.map((x,i)=>isQ(x.s)?i:-1).filter(i=>i>=0);
    if(at.length>=3&&at.at(-1)-at[0]<at.length*1.7){const g=at.slice(1).map((i,j)=>src[i].y!=null?(src[i].y-src[at[j]].y)/(i-at[j]):0).sort((p,q)=>p-q),pit=g[g.length>>1];let e=at.at(-1),st=at[0];
      const near1=(i,j)=>!pit||src[i].pg!==src[j].pg||Math.abs(src[i].y-src[j].y)<pit*1.35,loose=s=>{const t=tidy(s)[0];return t.split(' ').length<=8&&!STOP.test(s)&&!VERB.test(t)&&!NOT.test(t)&&!/[.:]$/.test(t)&&splitLine(t).some(z=>matchFood(z.replace(/^(?:an? )?(?:pinch|dash) of /i,'')).sure>=1)};
      while(e+1<src.length&&near1(e+1,e)&&loose(src[e+1].s))e++;while(st>0&&near1(st,st-1)&&loose(src[st-1].s))st--;pool=src.slice(st,e+1);listy=true}}
  const seg=[];for(const x of pool){if(STOP.test(x.s)&&x.s.length<45){if(seg.length||hi>=0)break;continue}seg.push(x)}
  const out=[],skip=[],gaps=[];let last=null;
  const dy=seg.slice(1).map((x,i)=>x.y!=null&&x.pg===seg[i].pg?x.y-seg[i].y:null),so=dy.filter(v=>v>0).sort((p,q)=>p-q),pit=so[so.length>>1];if(so.length>2)dy.forEach((v,i)=>{if(v>pit*1.7&&!/:$/.test(seg[i+1].s)&&!/:$/.test(seg[i].s))gaps.push(seg[i].s)});if(hi>=0&&so.length>2&&src[hi].y!=null&&seg[0].pg===src[hi].pg&&seg[0].y-src[hi].y>pit*2.2)gaps.unshift('the heading');
  for(const{s:l,im,odd}of seg){const ing=s=>{const i=ingredient(s);if(im)i.im=[im];if(odd)i.fixed=true;return i};const[t]=tidy(l),q=qty(t),rest=q?t.slice(q[1]).trim():t;
    if(!t||t.length<3||/:$/.test(t)&&!q||NOT.test(l)||NOT.test(t)||VERB.test(t)&&!q||q&&VERB.test(rest)){if(t&&t.length>3&&listy&&!NOT.test(t))skip.push(l);last=null;continue}
    const pq=/\b(?:salt (?:and|&) (?:black )?pepper)\b/i.test(t);
    if(pq&&!q){out.push(ing('Salt, to taste'),ing('Black pepper, to taste'));last=null;continue}
    const each=q&&t.match(/^(.*?)\beach\b[,:]?\s+(?:of\s+)?(.+)$/i);if(each&&/,| and | & /.test(each[2])){each[2].split(/,| and | & /i).map(x=>x.trim()).filter(Boolean).forEach(x=>out.push(ing(each[1]+x)));last=null;continue}
    const parts=splitLine(t);if(parts.length>1){parts.forEach(x=>{last=ing(x);out.push(last)});continue}
    if(q&&/[a-z]{3}/i.test(rest)){last=ing(l);out.push(last);continue}
    if(listy&&last&&!/^(?:juice|zest|pinch|salt|dash|handful|cooking|fresh|olive|optional)/i.test(t)&&(/^[a-z(]/.test(l)||/[,(]$/.test(last.raw))&&t.split(' ').length<=8){const n=ingredient(last.raw+' '+t);n.fixed=n.fixed||last.fixed;if(im||last.im)n.im=[...(last.im||[]),...(im?[im]:[])];out[out.length-1]=last=n;continue}
    if(listy&&t.split(' ').length<=6&&/[a-z]{3}/i.test(t)){const n=ing(l);if(n.f&&n.sure){out.push(n);last=n;continue}}
    if(listy)skip.push(l);last=null}
  return{name:title||'',sv:sv?Math.max(1,+sv[1]):null,kcal:kc?+kc[1]:null,items:out,skip,gaps}}

const CAN_OCR=HOSTED&&typeof Worker==='function'&&typeof WebAssembly==='object';
let amtNet=null;
async function loadNet(){if(amtNet)return amtNet;const j=await(await fetch('lib/amounts.json')).json(),b=s=>new Int8Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);return amtNet={c:[...j.c],n:j.n,s:j.s,w:j.w.map(b)}}
function net1(N,v){const[a,h,o]=N.n,H=new Float32Array(h),O=new Float32Array(o);for(let j=0;j<h;j++){let t=N.w[0][a*h+j];for(let i=0;i<a;i++)if(v[i])t+=v[i]*N.w[0][i*h+j];H[j]=Math.max(0,t*N.s[0][j])}
  let m=-1e9;for(let k=0;k<o;k++){let t=N.w[1][h*o+k];for(let j=0;j<h;j++)t+=H[j]*N.w[1][j*o+k];O[k]=t*N.s[1][k];m=Math.max(m,O[k])}let z=0,b=0;for(let k=0;k<o;k++){z+=Math.exp(O[k]-m);if(O[k]>O[b])b=k}return[N.c[b],1/z]}
// read the number at the start of a printed line, symbol by symbol
function readAmount(N,x,bb,W,HH){const h=bb.y1-bb.y0,X0=Math.max(0,Math.round(bb.x0-3.2*h)),Y0=Math.max(0,Math.round(bb.y0-h*.1)),w=Math.min(W-X0,Math.round(bb.x0-X0+Math.min(bb.x1-bb.x0,7*h))),H=Math.min(HH-Y0,Math.round(h*1.2));if(w<8||H<8)return null;
  const p=x.getImageData(X0,Y0,w,H).data,g=new Float32Array(w*H);let mx=0,mn=255;const hist=new Uint32Array(256);for(let i=0;i<g.length;i++){g[i]=p[i*4];hist[p[i*4]]++;if(g[i]<mn)mn=g[i]}let c=0;for(mx=255;mx>0&&(c+=hist[mx])<g.length*.35;mx--);if(mx-mn<50)return null;
  for(let i=0;i<g.length;i++){const v=Math.max(0,Math.min(1,(mx-g[i])/(mx-mn)));g[i]=v<.12?0:v}
  const cl=[];let s=-1;for(let i=0;i<=w;i++){let on=false;if(i<w)for(let y=0;y<H;y++)if(g[y*w+i]>.35){on=true;break}if(on&&s<0)s=i;else if(!on&&s>=0){cl.push([s,i]);s=-1}}
  const S=24,cls=cl.slice(0,16).map(([a,b])=>{let t=H,u=0;for(let y=0;y<H;y++)for(let i=a;i<b;i++)if(g[y*w+i]>.35){t=Math.min(t,y);u=Math.max(u,y+1)}const cw=b-a,ch=u-t,k=20/Math.max(cw,ch),nw=Math.max(1,Math.round(cw*k)),nh=Math.max(1,Math.round(ch*k)),v=new Float32Array(S*S+1),oy=(S-nh)>>1,ox=(S-nw)>>1;
    for(let y=0;y<nh;y++)for(let i=0;i<nw;i++){let q;if(k<1){const y0=y/nh*ch,y1=(y+1)/nh*ch,i0=i/nw*cw,i1=(i+1)/nw*cw;let A=0,B=0;for(let yy=Math.floor(y0);yy<Math.min(ch,Math.ceil(y1));yy++)for(let ii=Math.floor(i0);ii<Math.min(cw,Math.ceil(i1));ii++){const f=(Math.min(y1,yy+1)-Math.max(y0,yy))*(Math.min(i1,ii+1)-Math.max(i0,ii));A+=f*g[(t+yy)*w+a+ii];B+=f}q=A/B}else q=g[(t+Math.min(ch-1,Math.floor((y+.5)/k)))*w+a+Math.min(cw-1,Math.floor((i+.5)/k))];v[(y+oy)*S+i+ox]=q}
    v[S*S]=Math.min(2,cw/ch);const[c,pr]=net1(N,v);return{a,b,c:ch<h*.3&&c!=='?'?'?':c,p:pr}});
  for(let i=0;i<cls.length;i++){const z=cls[i],nx=cls[i+1];if(z.c==='?'||z.c==='/'||z.c==='0'&&nx&&nx.a-z.b>h*.12)continue;if(z.a+X0<bb.x0-2.8*h&&nx&&nx.a-z.b>h*1.2)continue;
    const run=[z];while(cls[i+run.length]&&cls[i+run.length].c!=='?'&&cls[i+run.length].a-run.at(-1).b<h*.75)run.push(cls[i+run.length]);
    let str='';run.forEach((q,j)=>{str+=(j&&q.a-run[j-1].b>h*.2&&!'/'.includes(q.c)&&run[j-1].c!=='/'?' ':'')+q.c});const v=qty(str);if(!v||v[1]!==str.length)return null;
    return{str,val:v[0],p:Math.min(...run.map(q=>q.p)),x1:X0+run.at(-1).b,frac:run.some(q=>q.c in FR)}}
  return null}
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error(src))};document.head.append(s)});
async function prepImage(file){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();let k=im.width<1500?Math.min(2,1700/im.width):Math.min(1,2200/im.width);k=Math.min(k,Math.sqrt(14e6/(im.width*im.height)));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data,h=new Uint32Array(256);for(let i=0;i<p.length;i+=4){const v=(p[i]*77+p[i+1]*150+p[i+2]*29)>>8;p[i]=v;h[v]++}
  const N=p.length/4;let a=0,med=0;for(;med<256&&a<N/2;med++)a+=h[med];const inv=med<115;for(let i=0;i<p.length;i+=4){let v=p[i];if(inv)v=255-v;v=Math.max(0,Math.min(255,(v-128)*1.25+128));p[i]=p[i+1]=p[i+2]=v}x.putImageData(d,0,0);return c}finally{URL.revokeObjectURL(u)}}
let ocrW=null,ocrCb=()=>{};
async function ocr(files,cb){ocrCb=cb;if(!self.Tesseract)await loadScript('lib/ocr/tesseract.js');
  const at=p=>new URL('lib/ocr/'+p,document.baseURI).href;
  ocrW??=Tesseract.createWorker('eng',1,{workerPath:at('worker.js'),corePath:at('core'),langPath:at('lang'),workerBlobURL:false,cacheMethod:'none',logger:m=>ocrCb(m)}).catch(e=>{ocrW=null;throw e});
  const[w,N]=await Promise.all([ocrW,loadNet()]);const lines=[];let title='',best=0,n=0;
  for(const f of files){const c=await prepImage(f),r=await w.recognize(c,{},{text:true,blocks:true}),ls=(r.data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
    const x=c.getContext('2d',{willReadFrequently:true});if(!lines.length){const hd=ls.findIndex(l=>HEAD.test(l.text)),q1=ls.findIndex(l=>{const t=tidy(l.text)[0],q=qty(t);return q&&/[a-z]{3}/i.test(t.slice(q[1]))&&!NOT.test(l.text.trim())&&!NOT.test(t)&&!/recipe|serv|min\b/i.test(t)}),stop=hd>=0?hd:q1,top=ls.slice(0,stop<0?8:stop).filter(l=>/[a-z]{3}/i.test(l.text)&&l.confidence>55&&(hd>=0||!/^\W*\w?\s*[\d½¼¾⅓⅔]/.test(l.text))&&!NOT.test(l.text.trim())&&!/\d{1,2}:\d\d|https?:|\.com|save|share|jump to|print/i.test(l.text)),H=l=>l.bbox.y1-l.bbox.y0;
      best=Math.max(0,...top.map(H));const big=top.filter(l=>H(l)>best*.78).slice(0,3);title=big.map(l=>l.text.trim()).join(' ').replace(/\s+/g,' ').replace(/^[^\w]+|[^\w)!]+$/g,'').slice(0,80)}
    for(const l of ls){let s=l.text.trim(),odd=false;const bb=l.bbox,h=bb.y1-bb.y0;if(!s||h<8)continue;
      const A=readAmount(N,x,bb,c.width,c.height),[t]=tidy(s),oq=qty(t);
      const part=A&&!A.frac&&!A.str.includes('/')&&oq&&/[\/½⅓⅔¼¾⅛⅜⅝⅞.]/.test(t.slice(0,oq[1])); // saw only the first digit of a fraction the text reader got
      if(A&&!part&&A.p>.6&&(A.frac||oq)&&(!oq||Math.abs(oq[0]-A.val)>.01)){const rest=l.words.filter(q=>(q.bbox.x0+q.bbox.x1)/2>A.x1).map(q=>q.text).join(' '),glued=!A.frac&&oq&&l.words.find(q=>q.bbox.x0<A.x1&&q.bbox.x1>A.x1+h*.3);
        if(A.p>=.9&&/[a-z]{2}/i.test(rest)&&!/^\s*[-–\/.]/.test(rest)){const tail=glued?(glued.text.match(/[a-z(]+.*$/i)?.[0]||''):'';s=`${A.str} ${tail&&!rest.startsWith(tail)?tail+' ':''}${rest}`;odd=A.p<.96}else if(oq)odd=true}
      const m=h*.25,sx=Math.max(0,bb.x0-h*1.6),sw=Math.min(c.width-sx,bb.x1-sx+m),sy=Math.max(0,bb.y0-m),sh=Math.min(c.height-sy,h+2*m),k=Math.min(1,760/sw),o=document.createElement('canvas');o.width=Math.round(sw*k);o.height=Math.round(sh*k);o.getContext('2d').drawImage(c,sx,sy,sw,sh,0,0,o.width,o.height);
      lines.push({s,odd,cv:o,y:bb.y0,h,pg:n})}n++;
    c.width=c.height=0}
  return{lines,title}}
const vague=i=>i.f&&i.sure===1;
const HOW={exact:['exact weight','raw'],cups:['converted',''],count:['by size',''],guess:['check amount','ck'],none:['no amount given','ck']};
const defName=()=>'Recipe, '+new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'});
function recipeSheet(slot,files){sheet('Add a recipe',(M,F)=>{M.innerHTML=`${CAN_OCR?`<label class="btn" style="margin-top:6px" id="rb">${ic('cam').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:2"')}<span id="rs">Choose screenshots</span><input id="rf" type="file" accept="image/*" multiple style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><div class="bar" id="rp" hidden style="margin-top:12px"><i></i></div><p class="dim sm" style="margin-top:10px">Pick more than one if the recipe is long. They are read on this phone and never uploaded. The first time downloads the text reader, about 7 MB.</p><h2 class="sec">Or paste the text</h2>`:'<p class="dim">Copy the ingredient list and paste it here.</p>'}<textarea id="rt" placeholder="1 1/2 cups oats&#10;2 large eggs&#10;250 g Greek yogurt" aria-label="Recipe text" style="margin-top:6px"></textarea><button class="btn alt" id="rg" style="margin-top:10px">Read the text</button>`;
  const show=r=>{if(!r.items.length)return say('I could not find any ingredients. Try a closer crop of the list.');stack.pop().el.remove();recipeReview(r,slot)};
  $('#rg',M).onclick=()=>{const t=$('#rt',M).value;if(!t.trim())return say('Paste the recipe first');show(readRecipe(HEAD.test(t)||/\n.*\bingredients\b/i.test(t)?t:'Ingredients\n'+t,''))};
  const rf=$('#rf',M);if(rf)rf.onchange=async(ev,pre)=>{const fs=pre||[...rf.files];if(!fs.length)return;const st=$('#rs',M),pb=$('#rp',M);rf.disabled=true;pb.hidden=false;st.textContent='Getting ready…';let n=0,lp=0;
    try{const o=await ocr(fs,m=>{if(m.status==='recognizing text'){if(m.progress<lp-.5)n++;lp=m.progress;st.textContent=fs.length>1?`Reading ${Math.min(n+1,fs.length)} of ${fs.length}…`:'Reading…';$('i',pb).style.width=Math.round((n+m.progress)/fs.length*100)+'%'}});if(!M.isConnected)return;o.lines.forEach(l=>l.im=l.cv);const r=readRecipe(o.lines,o.title);r.items.forEach(i=>{if(i.im)i.im=i.im.map(c=>typeof c==='string'?c:c.toDataURL('image/jpeg',.75))});if(r.items.length)return show(r);$('#rt',M).value=o.lines.map(l=>l.s).join('\n');say('No ingredient list found. Here is the text it read.')}
    catch(e){console.warn('ocr',e);say(navigator.onLine===false?'The text reader needs a connection the first time.':'That picture could not be read. Try another, or paste the text.')}
    if(M.isConnected){rf.disabled=false;rf.value='';pb.hidden=true;st.textContent='Choose screenshots'}};if(rf&&files?.length)rf.onchange(null,files)})}
function recipeReview(r,slot){const w={name:r.name,sv:r.sv||1,items:r.items};let host;host=sheet('Check the recipe',(M,F)=>{const ok=w.items.filter(i=>f1(i)),t=total(ok.map(i=>({f:i.f.id,g:i.g}))).t,ck=w.items.filter(i=>!f1(i)||i.how==='guess'||i.sure<1||i.fixed).length,per=t.kcal/w.sv;
  M.innerHTML=`<label class="fl">Name<input id="rn" value="${esc(w.name)}" placeholder="${esc(defName())}"></label><label class="fl" style="margin-top:12px">How many servings it makes<input id="rv" inputmode="decimal" value="${w.sv}"></label>${r.sv?'':'<p class="dim sm" style="margin-top:6px">The recipe did not say, so this is set to 1. Change it if it makes more.</p>'}
  <div class="big4">${['kcal','p','c','f'].map(k=>`<div><b>${fmt(t[k]/w.sv,k==='kcal'?'kcal':'')}</b>${k==='kcal'?'kcal':NUT[k][0]+' g'}</div>`).join('')}</div><p class="dim sm">Per serving. The whole recipe is ${fmt(t.kcal,'kcal')} kcal.</p>
  ${r.kcal?`<p class="note ${Math.abs(per-r.kcal)>r.kcal*.2?'bad':''}">The recipe says ${r.kcal} kcal${Math.abs(per-r.kcal)>r.kcal*.2?`, and this comes to ${fmt(per,'kcal')} per serving. Look at the servings and the flagged amounts first.`:`, and this comes to ${fmt(per,'kcal')}. ${Math.abs(per-r.kcal)>r.kcal*.1?'Close, but worth a look at the amounts.':'They agree.'}`}</p>`:''}
  ${ck?`<p class="note">${ck} ingredient${ck>1?'s':''} to check, marked in orange. Tap a food to swap it, or type the grams.</p>`:'<p class="note">Every ingredient matched. Give it a quick look before you save.</p>'}
  ${r.gaps?.length?`<p class="note bad">There may be a line it missed, right after ${r.gaps.slice(0,3).map(g=>g==='the heading'?g:'"'+esc(g)+'"').join(' and ')}. Compare it with your screenshot.</p>`:''}
  ${w.items.map((i,n)=>{const[h,c]=HOW[i.f?i.how:'none'],warn=!f1(i)||i.how==='guess'||i.sure<1||i.fixed;return`<div style="border-top:1px solid var(--line);padding:8px 0">${i.im?i.im.map(s=>`<img src="${esc(s)}" alt="${esc(i.raw)}" style="display:block;max-width:100%;max-height:34px;border-radius:7px;margin-bottom:3px">`).join('')+`<div class="dim xs">Read as: ${esc(i.raw)}</div>`:`<div class="dim xs">${esc(i.raw)}</div>`}<div class="row"><button class="it" data-w="${n}" style="flex:1;padding:4px 0"><div class="t"><span style="white-space:normal">${i.f?esc(i.f.name):'No match, tap to search'}</span><span class="xs" style="margin-top:3px"><span class="tag ${warn?'ck':c}" style="display:inline-block">${!i.f?'pick a food':i.sure<1?'check food':i.fixed&&i.how!=='none'?'check amount':h}</span> <span class="dim" style="display:inline">${i.f?fmt(i.f.v[0]*i.g/100,'kcal')+' kcal':''}${vague(i)?', closest match':''}</span></span></div></button><input data-g="${n}" inputmode="decimal" value="${i.g||''}" placeholder="0" style="width:78px;text-align:right" aria-label="Grams"><span class="dim">g</span><button class="ic" data-x="${n}" aria-label="Remove" style="width:36px">${ic('x')}</button></div></div>`}).join('')}
  <button class="btn alt" id="ra" style="margin-top:12px">Add an ingredient</button>${r.skip.length?`<p class="dim sm" style="margin-top:16px">Lines it left out: ${esc(r.skip.slice(0,8).join(' / '))}</p>`:''}`;
  const keep=()=>{w.name=$('#rn',M).value;w.sv=num($('#rv',M).value)||1};$('#rn',M).oninput=keep;$('#rv',M).onchange=()=>{keep();host.draw()};
  $$('[data-g]',M).forEach(b=>b.onchange=()=>{keep();const i=w.items[+b.dataset.g];i.g=num(b.value)||0;i.how=i.g?'exact':'none';i.fixed=false;host.draw()});
  $$('[data-x]',M).forEach(b=>b.onclick=()=>{keep();w.items.splice(+b.dataset.x,1);host.draw()});
  $$('[data-w]',M).forEach(b=>b.onclick=()=>{keep();pickFood(w.items[+b.dataset.w],host)});
  $('#ra',M).onclick=()=>{keep();addSheet(0,{host,cb:(f,g)=>{w.items.push({raw:'Added by you',q:f.name,f,g:+g.toFixed(1),how:'exact',sure:2});host.draw()}})};
  F.hidden=false;const pk=slot!=null,save=log=>{keep();const it=w.items.filter(f1);if(!it.length)return say('Add at least one ingredient');const id=uid(),m={id,name:w.name.trim()||defName(),items:it.map(i=>({f:i.f.id,g:i.g})),sv:w.sv,u:Date.now()};put('meal:'+id,m);popAll();if(!pk){mealLog(m,guessSlot());return say('Recipe saved')}if(!log)return say('Recipe saved');const es=it.map(i=>ent(i.f,i.g/w.sv,slot));putE(view.date,es);refresh();say(`Added to ${slots()[slot]}`,'Undo',()=>{putE(view.date,es.map(e=>({...e,del:1})));refresh()})};
  F.innerHTML=pk?`<button class="btn alt" id="rso" style="width:120px">Save only</button><button class="btn main">Add ${fmt(per,'kcal')} kcal to ${esc(slots()[slot])}</button>`:'<button class="btn main">Save recipe</button>';$('.main',F).onclick=()=>save(1);const so=$('#rso',F);if(so)so.onclick=()=>save(0)})}
const f1=i=>i.f&&i.g>0;
function pickFood(i,host){sheet('Pick the food',M=>{M.innerHTML=`<p class="dim sm" style="margin-bottom:8px">${esc(i.raw)}</p><input id="pq" type="search" value="${esc(i.q||'')}" autocomplete="off" autocapitalize="off" aria-label="Search foods"><div id="pr"></div>`;let br=false;
  const use=f=>{const old=i.g,t=ingredientWith(i.raw,f);if(HOSTED)keepFood(f);i.f=f;i.sure=2;if(i.how!=='exact'&&t){i.g=t.g||old;i.how=t.how}popTo({host});host.draw()};
  const list=()=>{const q=$('#pq',M).value,bx=$('#pr',M);if(br){bx.innerHTML='<div id="bv"></div>';return brandView($('#bv',bx),q,use)}bx.innerHTML=(HOSTED&&q.trim()?'<button class="btn alt" id="tb" style="margin:8px 0">Search name brands</button>':'')+(search(q,30).map(f=>foodRow(f)).join('')||'<p class="empty">No match. Try a simpler word.</p>');const tb=$('#tb',bx);if(tb)tb.onclick=()=>{br=true;list()};$$('[data-f]',M).forEach(b=>b.onclick=()=>use(food(b.dataset.f)))};$('#pq',M).oninput=()=>{br=false;list()};list()})}
function ingredientWith(raw,f){const[s]=tidy(raw),q=qty(s);if(!q)return null;const r=s.slice(q[1]).trim(),k=UW.find(([x])=>x.test(r));if(k&&VOL[k[1]]){const[g,ok]=volume(f,q[0],k[1],s);return{g:+g.toFixed(1),how:ok?'cups':'guess'}}if(k&&WT[k[1]])return{g:+(q[0]*WT[k[1]]).toFixed(1),how:'exact'};return{g:+(q[0]*(EACH[f.id]?.[0]||unitGuess(f,s)[1])).toFixed(1),how:'guess'}}

// ----- custom foods -----
const FMAIN=['kcal','p','c','f','fib','sug','sat','na','k','ca','fe','vd'],FMORE=['trans','chol','mono','poly','ala','epa','dha','la','va','b1','b2','b3','b5','b6','fol','b12','vc','ve','vk','cho','cu','mg','mn','ph','se','zn','caf','alc','ox'];
let draft=null;
function foodEdit(f,cb,name,pre){
  const sv=f?.por?.[0]||['serving',f?100:null];let w=pre?{name:'',brand:'',sl:'serving',sg:'',n:{},...pre}:!f&&draft?draft:{name:f?.name||name||'',brand:f?.brand||'',sl:f?sv[0]:'serving',sg:f?sv[1]:'',n:{}};
  if(f)for(const k of[...FMAIN,...FMORE]){const v=at(f,k);if(v!=null)w.n[k]=+(v*sv[1]/100).toPrecision(4)}
  let more=false;
  sheet(f?'Edit food':'New food',(M,F)=>{
    const fld=k=>`<label>${NUT[k][0].replace(' (estimate)','')} (${NUT[k][1]})<input data-k="${k}" inputmode="decimal" value="${w.n[k]??''}"></label>`;
    M.innerHTML=`<div id="scanBox" hidden><label class="btn" style="margin-bottom:6px">${ic('cam').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:2"')}<span id="scT">Read it from a label photo</span><input id="ph" type="file" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><p class="dim sm" style="margin-bottom:14px">Claude fills in the form. Check the numbers against the label before you save.</p></div>
    ${pre?`<p class="note">${esc(pre.note)}</p>`:''}<label class="fl">Name<input id="fn" value="${esc(w.name)}" placeholder="Plain skyr"></label><label class="fl" style="margin-top:12px">Brand (optional)<input id="fb" value="${esc(w.brand)}"></label><div class="two" style="margin-top:12px"><label>Serving name<input id="fl" value="${esc(w.sl)}"></label><label>Serving weight (g)<input id="fg" inputmode="decimal" value="${w.sg??''}"></label></div>
    <h2 class="sec">Per serving, as on the label</h2><div class="two">${FMAIN.map(fld).join('')}</div><div id="chk"></div><button class="link" id="mo">${more?'Fewer nutrients':'More nutrients'}</button><div class="two" ${more?'':'hidden'}>${FMORE.map(fld).join('')}</div><p class="dim sm" style="margin-top:10px">Leave a box empty if the label does not list it. Empty means unknown, not zero.</p>${f?'<button class="btn bad" id="df" style="margin-top:20px">Delete food</button>':''}`;
    const read=()=>{w.name=$('#fn',M).value;w.brand=$('#fb',M).value;w.sl=$('#fl',M).value.trim()||'serving';w.sg=num($('#fg',M).value);$$('[data-k]',M).forEach(i=>{const v=num(i.value);if(v==null)delete w.n[i.dataset.k];else w.n[i.dataset.k]=v});if(!f&&!pre)draft=w};
    const chk=()=>{const n=w.n,a=(n.p||0)*4+(n.c||0)*4+(n.f||0)*9+(n.alc||0)*7,fb=(n.fib||0)*4,bad=n.kcal!=null&&a>0&&(n.kcal>a*1.15+12||n.kcal<(a-fb)*.85-12),hv=w.sg&&(n.p||0)+(n.c||0)+(n.f||0)>w.sg*1.03;$('#chk',M).innerHTML=(bad?`<p class="note">The macros add up to about ${Math.round(a)} kcal, but calories says ${n.kcal}. Worth a second look at the label.</p>`:'')+(hv?'<p class="note bad">Protein, carbs and fat weigh more than the serving. One of these numbers is off.</p>':'')};
    M.oninput=()=>{read();chk()};chk();$('#mo',M).onclick=()=>{read();more=!more;stack.at(-1).draw()};
    const df=$('#df',M);if(df)df.onclick=()=>{put('food:'+f.id,{...f,del:1,u:Date.now()});popAll();say('Food deleted. Days you logged it stay the same.','Undo',()=>{put('food:'+f.id,{...f,del:undefined,u:Date.now()});refresh()})};
    F.hidden=false;F.innerHTML='<button class="btn">Save food</button>';$('button',F).onclick=()=>{read();if(!w.name.trim())return say('Give it a name');if(!w.sg)return say('Enter the serving weight in grams');if(w.n.kcal==null)return say('Enter the calories');const id=f?.id||'U'+uid(),r=100/w.sg,v=f?[...f.v]:KEYS.map(()=>null);for(const k of[...FMAIN,...FMORE])if(k!=='ox')v[IX[k]]=w.n[k]==null?null:+(w.n[k]*r).toPrecision(6);
      const nf={id,name:w.name.trim(),brand:w.brand.trim(),v,por:[[w.sl,w.sg],...(f?.por||[]).slice(1)],ox:w.n.ox==null?null:+(w.n.ox*r).toFixed(2),src:f?.src?(f.chk||/^Maker/.test(f.src)?f.src.replace(/,?\s*checked by you$/,'')+', checked by you':f.src):pre?.src||'Your label entry',...((f?.bc||pre?.bc)?{bc:f?.bc||pre.bc}:{}),u:Date.now(),...(f?.noG?{noG:1}:{})};put('food:'+id,nf);if(!pre)draft=null;stack.pop().el.remove();refresh();cb?cb(nf):0;say('Food saved')};
    AI.then(s=>{if(!s||f||!M.isConnected)return;$('#scanBox',M).hidden=false;$('#ph',M).onchange=async e=>{const file=e.target.files[0];if(!file)return;read();$('#scT',M).textContent='Reading the label…';
      try{const r=await s.json(`The image is a photo of a food package's nutrition label. Read it exactly. Reply with only one JSON object: {"name":string,"brand":string,"serving_name":string,"serving_g":number|null,"n":{...}}. Use the values for ONE serving. "n" may hold these keys, each a number in the given unit, and only when the label prints it: ${[...FMAIN,...FMORE].filter(k=>k!=='ox').map(k=>k+' = '+NUT[k][0]+' in '+NUT[k][1]).join('; ')}. If the label prints only a % Daily Value for a nutrient, convert it with the current US FDA Daily Values. Never guess a value that is not printed: leave the key out. For liquids sold by mL use mL as grams. If it is not a nutrition label reply {"error":"not a label"}.`,{images:file,cache:false});
        if(r.error||!r.n)throw{code:'nolabel'};w.name=String(r.name||w.name);w.brand=String(r.brand||'');w.sl=String(r.serving_name||'serving').slice(0,40);w.sg=num(r.serving_g)||w.sg;w.n={};for(const k of[...FMAIN,...FMORE])if(typeof r.n[k]==='number'&&r.n[k]>=0)w.n[k]=r.n[k];draft=w;stack.at(-1).draw();say('Filled in. Check it against the label.')}
      catch(x){$('#scT',M).textContent='Read it from a label photo';e.target.value='';say(x.code==='nolabel'?'I could not find a nutrition label in that photo':x.code==='rate_limited'?'Too many requests right now. Try again later.':x.code==='not_granted'?'Allow Claude to use this':'Could not read that photo. Try a closer, flatter shot.')}}});
  });
}
const AI=(async()=>{try{const s=await window.claude?.use('sample');if(!s)return null;const l=await s.limits();return l?.images?s:null}catch{return null}})();


// ----- barcode scan (hosted version only) -----
const CAN_SCAN=HOSTED&&!!navigator.mediaDevices?.getUserMedia;
const lib=(()=>{let p;return()=>p??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/zxing.js';s.onload=()=>{try{ZXingWASM.prepareZXingModule({overrides:{locateFile:(f,b)=>f.endsWith('.wasm')?new URL('lib/zxing_reader.wasm',document.baseURI).href:b+f}});ok(ZXingWASM)}catch(e){no(e)}};s.onerror=()=>{p=null;no(Error('lib'))};document.head.append(s)})})();
const OFFM={kcal:['energy-kcal',1],p:['proteins',1],c:['carbohydrates',1],f:['fat',1],fib:['fiber',1],sug:['sugars',1],sat:['saturated-fat',1],mono:['monounsaturated-fat',1],poly:['polyunsaturated-fat',1],trans:['trans-fat',1],chol:['cholesterol',1e3],na:['sodium',1e3],k:['potassium',1e3],ca:['calcium',1e3],fe:['iron',1e3],mg:['magnesium',1e3],ph:['phosphorus',1e3],zn:['zinc',1e3],cu:['copper',1e3],mn:['manganese',1e3],se:['selenium',1e6],va:['vitamin-a',1e6],vc:['vitamin-c',1e3],vd:['vitamin-d',1e6],ve:['vitamin-e',1e3],vk:['vitamin-k',1e6],b1:['vitamin-b1',1e3],b2:['vitamin-b2',1e3],b3:['vitamin-pp',1e3],b6:['vitamin-b6',1e3],b12:['vitamin-b12',1e6],fol:['vitamin-b9',1e6],b5:['pantothenic-acid',1e3],cho:['choline',1e3],caf:['caffeine',1e3]};
const upcE=t=>{t=t.replace(/\D/g,'');if(t.length!==8)return t;const[n,a,b,c,d,e,x,k]=t;return x<'3'?n+a+b+x+'0000'+c+d+e+k:x==='3'?n+a+b+c+'00000'+d+e+k:x==='4'?n+a+b+c+d+'00000'+e+k:n+a+b+c+d+e+'0000'+x+k};
const normCode=c=>{c=String(c).replace(/\D/g,'');return c.length===12?'0'+c:c};
function fromOFF(p,code){const nt=p.nutriments||{},sq=num(p.serving_quantity),sg=sq&&sq>0&&sq<2000?sq:100,n={};for(const k in OFFM){const v=Number(nt[OFFM[k][0]+'_100g']);if(isFinite(v)&&nt[OFFM[k][0]+'_100g']!==''&&nt[OFFM[k][0]+'_100g']!=null&&v>=0)n[k]=+(v*OFFM[k][1]*sg/100).toPrecision(4)}
  return{name:String(p.product_name||'').slice(0,90),brand:String(p.brands||'').split(',')[0].slice(0,50),sl:sg===100&&!sq?'100 g':(String(p.serving_size||'').replace(/\s*\([\d.,]+\s*(g|ml)\)\s*$/i,'').replace(/^1\s+(?=[a-z])/i,'').trim()||'serving').slice(0,40),sg,n,bc:code,src:'Open Food Facts, checked by you',note:'Found in Open Food Facts, which is filled in by volunteers. Check these numbers against the label before you save.'}}
async function lookup(raw,cb){const code=normCode(raw),have=mine().find(f=>f.bc===code);if(have)return cb(have);
  const blank=note=>foodEdit(null,cb,'',{bc:code,src:'Your label entry',note});
  try{const f=await byBarcode(code);if(f){TMP[f.id]=f;return cb(f)}}catch(e){console.warn('usda',e?.code)}
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,serving_size,serving_quantity,nutriments`,{signal:c.signal});clearTimeout(t);const j=r.ok||r.status===404?await r.json():null;
    if(!j)throw 0;if(!j.product||j.status===0)return blank('That barcode is not in either brand database yet. Fill it in once from the label and the next scan will know it.');foodEdit(null,cb,'',fromOFF(j.product,code))}
  catch{blank('The barcode database could not be reached. You can fill this in from the label, and the next scan will know it.')}}
// ----- name brands (hosted version only) -----
// USDA FoodData Central branded foods: label data sent in by the makers, public domain, about half a million products.
// Works with the shared demo key at a low limit. A personal key is typed in Settings and never kept in this code.
const FDC='https://api.nal.usda.gov/fdc/v1/foods/search',TMP={},BCACHE=new Map();
const FNUM={203:'p',204:'f',205:'c',291:'fib',269:'sug',255:'water',606:'sat',645:'mono',646:'poly',605:'trans',601:'chol',404:'b1',405:'b2',406:'b3',410:'b5',415:'b6',435:'fol',418:'b12',401:'vc',328:'vd',323:'ve',430:'vk',421:'cho',301:'ca',312:'cu',303:'fe',304:'mg',315:'mn',305:'ph',306:'k',317:'se',307:'na',309:'zn',262:'caf',221:'alc',851:'ala',629:'epa',621:'dha'};
const plain=s=>words(String(s||'').replace(/['’`]/g,'')).map(stem);
const nozero=s=>String(s||'').replace(/\D/g,'').replace(/^0+/,'');
const nameCase=s=>{s=String(s||'').replace(/\s+/g,' ').trim();return s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s(\-\/&])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Bbq|Usda|Gmo)\b/g,m=>m.toUpperCase()).replace(/\b(And|Of|With|In|The|For|A)\b(?!^)/g,(m,a,i)=>i?m.toLowerCase():m):s};
function cleanName(desc,brand){let d=String(desc||'').replace(/\s+/g,' ').trim(),b=String(brand||'').trim();if(b&&d.toLowerCase().startsWith(b.toLowerCase()))d=d.slice(b.length).replace(/^[\s,.:'’s-]*(?=[A-Za-z0-9])/,m=>/[,:-]/.test(m)||/\s/.test(m)?'':m)||d;
  const parts=d.split(/,\s*/),last=parts.at(-1);if(parts.length>1&&last.length>2&&parts.slice(0,-1).join(', ').toLowerCase().includes(last.toLowerCase()))parts.pop();return nameCase(parts.join(', ')).slice(0,110)||nameCase(desc)}
function fromFDC(x){const v=KEYS.map(()=>null),br=x.brandName||x.brandOwner||'';let en=null,ea=null;
  for(const n of x.foodNutrients||[]){const c=String(n.nutrientNumber),u=String(n.unitName||'').toUpperCase(),q=Number(n.value);if(!isFinite(q)||q<0)continue;
    if(c==='208'&&u==='KCAL')en=q;else if((c==='957'||c==='958')&&u==='KCAL')ea=q;
    else if(c==='324'&&u==='IU'){if(v[IX.vd]==null)v[IX.vd]=q/40}
    else if(c==='318'&&u==='IU'){if(v[IX.va]==null&&(q===0||/liver|beef|bison|meat|egg|fish|salmon|milk|cheese|yogurt|butter/i.test(x.description+' '+(x.foodCategory||''))))v[IX.va]=+(q*.3).toFixed(1)}
    else if(c==='320')v[IX.va]=q;
    else if(FNUM[c]){if(c==='404'&&Number.isInteger(q))continue; // the source rounds B1 to whole mg, so a 0 or 1 here is not a real reading
      v[IX[FNUM[c]]]=q}}
  v[0]=en??ea;if(v[0]==null||v[1]==null||v[2]==null||v[3]==null)return null;
  const u=String(x.servingSizeUnit||'').toLowerCase(),sz=Number(x.servingSize),ok=sz>0&&sz<3000&&/^(g|grm|gram|grams|ml|mlt)$/.test(u);
  let hh=String(x.householdServingFullText||'').toLowerCase().replace(/\bonz\b/g,'oz').replace(/\boza\b/g,'fl oz').replace(/\bgrm\b/g,'g').replace(/\bmlt\b/g,'ml').replace(/\s*\([\d.,]+\s*(?:g|ml)\)$/,'').replace(/^1\s+(?=[a-z])/,'').trim().slice(0,40);
  if(!hh||/^[\d.]+\s*(g|ml)$/.test(hh))hh='serving';const por=ok?[[hh,+sz.toFixed(1)]]:[];
  const when=x.modifiedDate||x.publishedDate||'',a=v[1]*4+v[2]*4+v[3]*9+(v[IX.alc]||0)*7,low=v[1]*4+Math.max(0,v[2]-(v[IX.fib]||0))*4+v[3]*9,mis=v[0]>a*1.2+25||v[0]<low*.8-25,heavy=v[1]+v[2]+v[3]>104,old=when&&when<shift(today(),-1096);
  return{id:'B'+nozero(x.gtinUpc||x.fdcId),name:cleanName(x.description,br),brand:nameCase(br).slice(0,50),v,por,ox:null,bc:x.gtinUpc?normCode(nozero(x.gtinUpc).padStart(12,'0')):undefined,src:'Maker label data, USDA'+(when?', '+dt(when.slice(0,10)).toLocaleDateString('en-US',{month:'short',year:'numeric'}):''),
    chk:mis||heavy?'The calories and macros in this listing do not add up. Check them against the package.':old?'This label is from '+when.slice(0,4)+'. Recipes change, so compare it with your package once.':undefined,n:v.filter(q=>q!=null).length,when}}
const usdaKey=()=>pref('usdaKey')||'DEMO_KEY';
async function fdc(q,size){const k=q+'|'+size;if(BCACHE.has(k))return BCACHE.get(k);const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(`${FDC}?api_key=${encodeURIComponent(usdaKey())}&dataType=Branded&pageSize=${size}&query=${encodeURIComponent(q)}`,{signal:c.signal});if(r.status===429)throw{code:'limit'};if(r.status===403||r.status===401)throw{code:'key'};if(!r.ok)throw{code:'down'};const j=await r.json();BCACHE.set(k,j.foods||[]);if(BCACHE.size>60)BCACHE.delete(BCACHE.keys().next().value);return j.foods||[]}
  catch(e){throw e?.code&&typeof e.code==='string'?e:{code:'down'}}finally{clearTimeout(t)}}
function rankBrands(list,q){const T=plain(q).filter(w=>!/^(of|the|and|with|a|in)$/.test(w)),seen=new Map();
  list.forEach((f,i)=>{if(!f)return;const W=plain(f.brand+' '+f.name),B=plain(f.brand),hit=T.filter(t=>W.some(w=>w===t||t.length>2&&w.startsWith(t)||near(t,w))).length;if(hit<Math.ceil(T.length*.6))return;
    const s=hit/T.length*20-i*.18+Math.min(f.n,20)*.15+(T.some(t=>B.includes(t))?6:0)-(f.chk?/add up/.test(f.chk)?6:2:0),k=f.id,o=seen.get(k);if(!o||s>o[0])seen.set(k,[s,f])});
  return[...seen.values()].sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
async function searchOFF(q,again){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&json=1&page_size=30&tagtype_0=countries&tag_contains_0=contains&tag_0=united-states&fields=code,product_name,brands,serving_size,serving_quantity,nutriments`,{signal:c.signal});if(!r.ok){if(r.status===503&&!again){await new Promise(z=>setTimeout(z,1500));return searchOFF(q,1)}throw 0}const j=await r.json();
  return(j.products||[]).map(p=>{const m=fromOFF(p,normCode(p.code));if(m.n.kcal==null||m.n.p==null||!m.name)return null;return{id:'O'+nozero(p.code),name:m.name,brand:m.brand,pre:m,v:KEYS.map(k=>m.n[k]==null?null:m.n[k]*100/m.sg),por:[[m.sl,m.sg]],n:Object.keys(m.n).length}})}finally{clearTimeout(t)}}
const brandRow=(f,i)=>{const s=f.por[0],k=s?s[1]/100:1;return`<button class="it" data-b="${i}"><div class="t"><span class="dim xs">${esc(f.brand||'Store brand')}</span><span style="white-space:normal">${esc(f.name)}</span><span class="dim xs" style="margin-top:2px">P ${fmt((f.v[1]||0)*k)}, C ${fmt((f.v[2]||0)*k)}, F ${fmt((f.v[3]||0)*k)}${f.chk?` <span class="tag ck" style="display:inline-block">${/add up/.test(f.chk)?'check label':esc((f.when||'').slice(0,4))+' label'}</span>`:''}</span></div><div class="n" style="text-align:right">${fmt((f.v[0]||0)*k,'kcal')}<div class="dim xs" style="font-weight:400">${s?esc(s[0].length>14?s[0].slice(0,13)+'…':s[0]):'per 100 g'}</div></div></button>`};
// draws into box; onPick gets a food that is ready to log
function brandView(box,q,onPick){let run=0;const mineHit=mine().filter(f=>f.brand&&plain(q).every(w=>plain(f.brand+' '+f.name).includes(w)));
  const show=(L,{off,msg}={})=>{const all=[...mineHit.map(f=>({...f,own:1,por:f.por||[]})),...L.filter(f=>!mineHit.some(m=>m.id===f.id))];
    box.innerHTML=(msg?`<p class="note">${msg}</p>`:'')+all.map(brandRow).join('')+(all.length||msg?'':`<p class="empty">No brand match for "${esc(q)}". Try the brand plus one word, like "fage 0%".</p>`)+(off?'<p class="dim xs" style="margin-top:10px">From Open Food Facts, filled in by volunteers.</p>':`<button class="btn alt" id="bo" style="margin-top:14px">Look in Open Food Facts too</button>`)+`<div class="two" style="margin-top:10px">${CAN_SCAN?'<button class="btn alt" id="bs">Scan it</button>':''}<button class="btn alt" id="bn">Enter the label</button></div>`;
    $$('[data-b]',box).forEach(b=>b.onclick=()=>{const f=all[+b.dataset.b];if(f.own)return onPick(food(f.id));if(f.pre)return foodEdit(null,onPick,'',f.pre);TMP[f.id]=f;onPick(f)});
    const o=$('#bo',box);if(o)o.onclick=async()=>{o.disabled=true;o.textContent='Looking…';const me=++run;try{const R=rankBrands(await searchOFF(q),q);if(me===run&&box.isConnected)show([...L,...R.filter(f=>!L.some(x=>nozero(x.id)===nozero(f.id)))],{off:1,msg:R.length?'':'Open Food Facts had nothing for that either. Scan it or enter the label once, and Orbit will remember it.'})}catch{if(me===run&&box.isConnected){o.disabled=false;o.textContent='Could not reach it. Try again'}}};
    const s=$('#bs',box);if(s)s.onclick=()=>scanSheet(onPick);$('#bn',box).onclick=()=>foodEdit(null,onPick,q)};
  box.innerHTML='<p class="empty">Searching name brands…</p>';const me=++run;
  fdc(q,50).then(async r=>{const L=rankBrands(r.map(fromFDC),q);if(!L.length&&!mineHit.length){const R=await searchOFF(q).then(x=>rankBrands(x,q),()=>[]);if(me===run&&box.isConnected)show(R,{off:1});return}if(me===run&&box.isConnected)show(L)}).catch(e=>{if(me!==run||!box.isConnected)return;
    if(e.code!=='key'&&navigator.onLine!==false){box.innerHTML='<p class="empty">Checking Open Food Facts…</p>';const note=e.code==='limit'?'USDA brand search is at its limit for now, so these are from Open Food Facts. Your own free USDA key fixes this. Add it in Settings, under Name brand search.':'USDA did not answer, so these are from Open Food Facts.';
      return searchOFF(q).then(R=>{if(me===run&&box.isConnected)show(rankBrands(R,q),{off:1,msg:note})}).catch(()=>{if(me===run&&box.isConnected)show([],{off:1,msg:e.code==='limit'?'Both brand databases are busy. Wait a minute and try again, or add your own free USDA key in Settings.':'The brand databases did not answer. Try again in a minute.'})})}
    show([],{msg:e.code==='key'?'Your USDA key was not accepted. Check it in Settings, under Name brand search.':'Name brand search needs a connection. Brands you already logged still work offline.'})})}
const keepFood=f=>{if(TMP[f.id]&&!(S.food[f.id]&&!S.food[f.id].del)){const{n,when,...x}=f;put('food:'+f.id,{...x,u:Date.now()});delete TMP[f.id]}};
async function byBarcode(code){const n=nozero(code),set=[...new Set([n.padStart(14,'0'),n.padStart(13,'0'),n.padStart(12,'0'),n])];const r=await fdc(set.join(' '),10);return r.filter(x=>nozero(x.gtinUpc)===n).sort((a,b)=>String(b.modifiedDate||b.publishedDate||'').localeCompare(a.modifiedDate||a.publishedDate||'')).map(fromFDC).find(Boolean)||null}

function scanSheet(cb){sheet('Scan a barcode',async M=>{M.innerHTML=`<div style="position:relative;border-radius:20px;overflow:hidden;background:#000;aspect-ratio:4/3"><video id="vd" playsinline muted style="width:100%;height:100%;object-fit:cover;display:block"></video><div style="position:absolute;inset:26% 9%;border:2.5px solid var(--gold);border-radius:14px"></div></div><p class="dim" id="vs" style="text-align:center;margin:12px 0">Starting the camera…</p><label class="fl">Or type the number under the bars<input id="bn" inputmode="numeric" autocomplete="off"></label><button class="btn alt" id="bg" style="margin-top:12px">Look it up</button>`;
  const v=$('#vd',M),st=$('#vs',M);let done=false,ms=null;const stop=()=>{ms?.getTracks().forEach(t=>t.stop());ms=null};
  const hit=c=>{if(done)return;done=true;stop();st.textContent='Looking it up…';lookup(c,f=>{while(stack.length&&stack.at(-1).el!==M.parentNode)stack.pop().el.remove();if(stack.at(-1)?.el===M.parentNode)stack.pop().el.remove();cb(f)})};
  $('#bg',M).onclick=()=>{const c=$('#bn',M).value.replace(/\D/g,'');if(c.length<8||c.length>14)return say('A barcode has 8 to 14 digits');done=false;hit(c)};
  let Z;try{[Z,ms]=await Promise.all([lib(),navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:960}}})])}catch(e){st.textContent=e?.name==='NotAllowedError'?'Camera access is off. Allow it in Settings, or type the number.':'The camera could not start. Type the number instead.';return}
  if(!v.isConnected)return stop();v.srcObject=ms;try{await v.play()}catch{}st.textContent='Hold the barcode inside the frame';
  const cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});let last='',seen=0;
  const tick=async()=>{if(done)return;if(!v.isConnected)return stop();if(v.videoWidth){cv.width=v.videoWidth;cv.height=v.videoHeight;x.drawImage(v,0,0);try{const r=await Z.readBarcodes(x.getImageData(0,0,cv.width,cv.height),{formats:['EAN13','EAN8','UPCA','UPCE'],tryHarder:true,maxNumberOfSymbols:1}),b=r.find(q=>q.isValid),c=b&&/UPC-?E/i.test(b.format)?upcE(b.text):b?.text;if(c){seen=c===last?seen+1:1;last=c;if(seen>=2)return hit(c)}}catch(e){console.warn(e)}}setTimeout(tick,120)};tick()})}

// ----- burn -----
function burnSheet(){const d=view.date;sheet('Burn and deficit',M=>{const mm=S.day[d]?.m||{},t=total(live(d)).t,b=burn(d),g=goals(d);
  M.innerHTML=`<div class="two"><label>Workout calories<input id="bw" inputmode="numeric" value="${mm.w?.v||''}" placeholder="480"></label><label>Steps<input id="bs" inputmode="numeric" value="${mm.st?.v||''}" placeholder="15000"></label></div><p class="dim sm" style="margin-top:8px">If your incline walk is already in the workout calories, take those steps out so they are not counted twice.</p>
  <h2 class="sec">About you</h2><div class="kp"><label class="fl">Weight (lb)<input id="lb" inputmode="decimal" value="${pref('lb')||''}"></label><label class="fl">Height (in)<input id="ht" inputmode="decimal" value="${pref('ht')||''}"></label><label class="fl">Age<input id="ag" inputmode="numeric" value="${pref('age')||''}"></label></div>
  ${b?`<div class="kp" style="margin-top:22px"><div><b>${fmt(b.all,'kcal')}</b>estimated burn</div><div><b>${fmt(t.kcal,'kcal')}</b>eaten</div><div><b>${fmt(b.all-t.kcal,'kcal')}</b>${b.all>=t.kcal?'deficit so far':'surplus'}</div></div><p class="sm">If you eat your full ${fmt(g.kcal,'kcal')} target today, the deficit lands near <b>${fmt(b.all-g.kcal,'kcal')} kcal</b>.</p><p class="dim sm" style="margin-top:8px">Resting and daily living ${fmt(b.base,'kcal')}, steps ${fmt(b.steps,'kcal')}, workout ${fmt(b.work,'kcal')}. This is a formula (Mifflin-St Jeor), so it can be off by a few hundred.</p>`:'<p class="note">Fill in weight, height and age once to see your estimate.</p>'}`;
  const on=(i,fn)=>$('#'+i,M).onchange=e=>{fn(num(e.target.value)||0);stack.at(-1).draw();render()};on('bw',v=>setM(d,'w',v));on('bs',v=>setM(d,'st',v));on('lb',v=>setPref('lb',v));on('ht',v=>setPref('ht',v));on('ag',v=>setPref('age',v))})}

// ----- settings, sync, backup -----
function settingsSheet(){sheet('Settings',M=>{const inp=(k,u)=>`<input data-p="${k}" inputmode="decimal" value="${pref(k)}" aria-label="${u}">`,mac=s=>{const a=pref('p'+s)*4+pref('c'+s)*4+pref('f'+s)*9;return`Macros add up to ${fmt(a,'kcal')} kcal`};
  M.innerHTML=[['Lifting day','L'],['Off day','R']].map(([h,s])=>`<h2 class="sec">${h}</h2><div class="set"><span class="grow">Calories</span>${inp('k'+s,h+' calories')}</div><div class="set"><span class="grow">Protein (g)</span>${inp('p'+s,h+' protein')}</div><div class="set"><span class="grow">Carbs (g)</span>${inp('c'+s,h+' carbs')}</div><div class="set"><span class="grow">Fat (g)</span>${inp('f'+s,h+' fat')}</div><p class="dim sm" style="margin-top:6px">${mac(s)}</p>`).join('')+
  `<h2 class="sec">Usual off days</h2><div class="chips">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((n,i)=>`<button class="chip ${pref('rest').includes(i)?'on':''}" data-w="${i}">${n}</button>`).join('')}</div><p class="dim sm">You can still flip any single day on the Today page.</p>
  <h2 class="sec">Meal names</h2>${slots().map((s,i)=>`<input data-sl="${i}" value="${esc(s)}" style="margin-bottom:8px" aria-label="Meal ${i+1}">`).join('')}
  ${HOSTED?`<h2 class="sec">Name brand search</h2><p class="dim sm">Works right away with a shared USDA key, but that one runs out after only a few searches an hour. Your own free key allows 1,000 an hour. Get one at <a href="https://fdc.nal.usda.gov/api-key-signup" target="_blank" rel="noopener" style="color:var(--gold2)">fdc.nal.usda.gov/api-key-signup</a>, then paste it here. It stays on this phone.</p><input id="uk" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(pref('usdaKey')||'')}" placeholder="USDA key (optional)" aria-label="USDA key" style="margin-top:8px">`:''}
  <h2 class="sec">App</h2><button class="set" id="iw"><span class="grow">Weight tracking</span><b>${pref('weigh')?'On':'Off'}</b></button><button class="set" id="in"><span class="grow">Opening animation</span><b>${pref('intro')?'On':'Off'}</b></button><button class="set" id="sy"><span class="grow">Saving and backups</span>${ic('fwd').replace('<svg','<svg width="20" fill="none" stroke="currentColor" stroke-width="2"')}</button><p class="dim xs" style="margin-top:14px">Orbit ${VER}</p>`;
  $$('[data-p]',M).forEach(i=>i.onchange=()=>{const v=num(i.value);if(!v){i.value=pref(i.dataset.p);return}setPref(i.dataset.p,v);render();stack.at(-1).draw()});$$('[data-w]',M).forEach(b=>b.onclick=()=>{const w=+b.dataset.w,a=pref('rest');setPref('rest',a.includes(w)?a.filter(x=>x!==w):[...a,w]);render();b.classList.toggle('on')});
  $$('[data-sl]',M).forEach(i=>i.onchange=()=>{const a=[...slots()];a[+i.dataset.sl]=i.value.trim()||DEF.slots[+i.dataset.sl];setPref('slots',a);render()});const uk=$('#uk',M);if(uk)uk.onchange=async()=>{const v=uk.value.trim();setPref('usdaKey',v);if(!v)return say('Using the shared key');try{await fdc('fage '+Date.now()%97,1);say('Your key works')}catch(e){say(e.code==='key'?'USDA did not accept that key':'Saved. Could not test it right now')}};$('#iw',M).onclick=()=>{setPref('weigh',!pref('weigh'));render();stack.at(-1).draw()};$('#in',M).onclick=()=>{setPref('intro',!pref('intro'));stack.at(-1).draw()};$('#sy',M).onclick=syncSheet})}
function syncSheet(){const sh=sheet('Saving and backups',async M=>{const nd=Object.keys(S.day).filter(d=>live(d).length).length;
  const msg=db||SY.code?state==='ok'?['Everything is saved',db?'On this device and in your private cloud storage.':'On this phone and in your online backup.']:state==='off'?['Waiting to sync','Your entries are safe on this device. They upload by themselves when the connection is back.']:['Saving…','This takes a second.']:localOK?['Saved on this device','Two copies are kept on this phone. Save a backup file now and then too.']:['This browser is blocking storage','Entries will be lost when you close the page. Save a backup file before you leave.'];
  const del=Object.keys(S.day).filter(d=>d>=shift(today(),-30)).flatMap(d=>Object.values(S.day[d].e).filter(e=>e.del).map(e=>[d,e])).sort((a,b)=>b[1].u-a[1].u).slice(0,15);
  M.innerHTML=`<p style="font:600 24px var(--num);margin-top:8px">${msg[0]}</p><p class="dim">${msg[1]}</p><p class="dim sm" style="margin-top:8px">${nd} day${nd===1?'':'s'} logged, ${mine().length} of your own foods, ${meals().length} meals.</p>
  ${HOSTED&&crypto?.subtle?syncBox()+'<h2 class="sec">Backup files</h2>':''}<button class="btn ${HOSTED?'alt':''}" id="ex" style="margin-top:${HOSTED?6:18}px">Save a backup file</button><label class="btn alt" style="margin-top:10px">Restore from a file<input id="im" type="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><p class="dim sm" style="margin-top:8px">Restoring only adds back what is missing. It never overwrites something newer.</p>
  <div id="sn"></div>${del.length?`<h2 class="sec">Recently removed</h2>${del.map(([d,e],i)=>`<div class="it"><div class="t"><span>${esc(e.n)}</span><span class="dim xs">${esc(nice(d))}, ${e.x?'quick add':amtText(e)}</span></div><button class="link" data-rs="${i}">Put back</button></div>`).join('')}`:''}`;
  if(HOSTED)wireSync(M,{draw:()=>sh.draw()});
  $$('[data-rs]',M).forEach(b=>b.onclick=()=>{const[d,e]=del[+b.dataset.rs];putE(d,[{...e,del:undefined}]);b.textContent='Back';b.disabled=true;render()});
  $('#ex',M).onclick=async()=>{if(await saveFile(`orbit-backup-${today()}.json`,JSON.stringify(dump()))){setPref('bk',today());render()}};
  $('#im',M).onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());if(o.app!=='orbit')throw 0;const n=absorb(o);refresh();say(n?`Restored ${n} records`:'Nothing was missing')}catch{say('That is not an Orbit backup file')}};
  const sn=await idbAll('snap'),ks=Object.keys(sn).sort().reverse().slice(0,30);if(ks.length&&M.isConnected){$('#sn',M).innerHTML=`<h2 class="sec">Automatic daily copies</h2><div class="row"><select id="ss" aria-label="Daily copy">${ks.map(k=>`<option value="${esc(k)}">${esc(nice(k))}</option>`).join('')}</select><button class="btn alt" id="sr" style="width:120px">Restore</button></div>`;$('#sr',M).onclick=()=>{const n=absorb(sn[$('#ss',M).value]);refresh();say(n?`Restored ${n} records`:'Nothing was missing')}}});sh.sync=true}
async function saveFile(name,data){
  try{const d=await window.claude?.use('downloads');if(d){await d.save({filename:name,data});say('Backup saved');return true}}catch(e){if(e?.code)return say('Backup was not saved')}
  if(window.claude)return navigator.clipboard.writeText(data).then(()=>{say('Backup copied. Paste it into Notes.');return true},()=>say('Backup could not be saved here'));
  const file=new File([data],name,{type:'application/json'});try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});say('Backup saved');return true}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);say('Backup saved');return true}

// ----- Cronometer import -----
const csv=t=>{const R=[];let r=[],c='',q=false;t=t.replace(/^\ufeff/,'');for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===','){r.push(c);c=''}else if(x==='\n'||x==='\r'){if(x==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.length>1||r[0])R.push(r);r=[]}else c+=x}if(c||r.length){r.push(c);R.push(r)}return R};
const CM=[[/^energy \(kcal\)/,'kcal'],[/^protein \(g\)/,'p'],[/^(carbs|carbohydrates?) \(g\)/,'c'],[/^fat \(g\)/,'f'],[/^fiber/,'fib'],[/^sugars? \(g\)/,'sug'],[/^water/,'water'],[/^saturated/,'sat'],[/^monounsaturated/,'mono'],[/^polyunsaturated/,'poly'],[/^trans/,'trans'],[/^cholesterol/,'chol'],[/^ala \(|^alpha-lin/,'ala'],[/^epa \(/,'epa'],[/^dha \(/,'dha'],[/^la \(|^linoleic/,'la'],[/^vitamin a \((µg|mcg|ug|rae)/,'va'],[/^b1 /,'b1'],[/^b2 /,'b2'],[/^b3 /,'b3'],[/^b5 /,'b5'],[/^b6 /,'b6'],[/^folate/,'fol'],[/^b12 /,'b12'],[/^vitamin c/,'vc'],[/^vitamin d/,'vd'],[/^vitamin e/,'ve'],[/^vitamin k/,'vk'],[/^choline/,'cho'],[/^calcium/,'ca'],[/^copper/,'cu'],[/^iron/,'fe'],[/^magnesium/,'mg'],[/^manganese/,'mn'],[/^phosphorus/,'ph'],[/^potassium/,'k'],[/^selenium/,'se'],[/^sodium/,'na'],[/^zinc/,'zn'],[/^leucine/,'leu'],[/^lysine/,'lys'],[/^methionine/,'met'],[/^caffeine/,'caf'],[/^alcohol/,'alc'],[/^oxalate/,'ox']];
const hash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){a=a*33^s.charCodeAt(i);b=b*31^s.charCodeAt(i)}return(a>>>0).toString(36)+(b>>>0).toString(36)};
function readCrono(text){const R=csv(text),H=R[0].map(h=>h.trim().toLowerCase().replace(/μ/g,'µ')),col=n=>H.findIndex(h=>h===n),cD=Math.max(col('day'),col('date')),cN=col('food name'),cA=col('amount'),cG=col('group');if(cD<0||cN<0||cA<0)throw Error('cols');
  const map=H.map(h=>CM.find(([r])=>r.test(h))?.[1]),foods={},days={},cnt={},sl=slots().map(s=>s.toLowerCase());let n=0;
  for(const r of R.slice(1)){let d=r[cD]?.trim();const nm=r[cN]?.trim(),am=(r[cA]||'').trim();if(!nm||!d)continue;const us=d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(us)d=`${us[3]}-${pad(us[1])}-${pad(us[2])}`;if(!/^\d{4}-\d\d-\d\d$/.test(d))continue;
    const a=am.match(/^([\d.,]+)\s*(.*)$/),q=a?parseFloat(a[1].replace(/,/g,'')):1;if(!(q>0))continue;const u=(a?a[2]:'serving').trim()||'serving',w=UN[u.toLowerCase()],inG=(u.match(/\(?([\d.]+)\s*g\)?$/)||[])[1],per=w||+inG||0,g=per?q*per:q*100;
    const id='C'+hash(nm+(per?'':'|'+u));
    if(!foods[id]){const v=KEYS.map(()=>null);let ox=null;map.forEach((k,i)=>{if(!k)return;let x=parseFloat(r[i]);if(!isFinite(x))return;if(k==='vd'&&/iu/.test(H[i]))x/=40;x=+(x/g*100).toPrecision(6);if(k==='ox')ox=x;else v[IX[k]]=x});if(v[0]==null)continue;foods[id]={id,name:nm,brand:'',v,por:per&&!w?[[u,per]]:per?[]:[[u,100]],ox,src:'Imported from Cronometer',u:Date.now(),...(per?{}:{noG:1})}}
    const gr=(r[cG]||'').trim().toLowerCase();let m=sl.findIndex(s=>s===gr||gr&&(s.includes(gr)||gr.includes(s)));if(m<0)m=/snack|dessert/.test(gr)?sl.length-1:/pre/.test(gr)?0:1;
    const base=d+gr+nm+am;cnt[base]=(cnt[base]||0)+1;const eid='i'+hash(base+cnt[base]);(days[d]??={d,e:{},m:{}}).e[eid]={id:eid,f:id,g:+g.toFixed(2),m,n:nm,k:Math.round(foods[id].v[0]*g/100),o:n++,u:1,...(w?{}:{un:u})}}
  return{app:'orbit',day:days,food:foods,n}}
function importSheet(){sheet('Import history',M=>{M.innerHTML=`<p>Bring over your Cronometer diary with every food and its exact nutrients, so nothing starts from zero.</p><ol class="dim" style="padding-left:20px;line-height:1.7"><li>On Cronometer's website, open your account settings and find Export Data.</li><li>Export <b style="color:var(--ink)">Food and Recipe Entries</b> (a file called servings.csv).</li><li>Pick that file here.</li></ol><label class="btn">Choose the file<input id="cf" type="file" accept=".csv,text/csv,text/plain" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><div id="cr"></div>`;
  $('#cf',M).onchange=async e=>{try{const o=readCrono(await e.target.files[0].text()),nd=Object.keys(o.day).sort();if(!o.n)throw 0;$('#cr',M).innerHTML=`<p class="note" style="margin-top:16px">Found ${o.n} entries over ${nd.length} days (${esc(nd[0])} to ${esc(nd.at(-1))}) and ${Object.keys(o.food).length} foods.</p><button class="btn" id="go">Import all of it</button><p class="dim sm" style="margin-top:8px">Importing the same file twice will not double anything.</p>`;$('#go',M).onclick=()=>{absorb(o);popAll();say(`${o.n} entries imported`)}}catch{say('That file does not look like a Cronometer food export')}}})}

// ---------- start ----------
function sky(){const c=$('#sky'),x=c.getContext('2d'),D=Math.min(devicePixelRatio||1,2),W=c.width=innerWidth*D,H=c.height=innerHeight*D;let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;const g=x.createRadialGradient(W*.8,H*.12,0,W*.8,H*.12,W*.9);g.addColorStop(0,'#2a2358aa');g.addColorStop(1,'#080a1600');x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<150;i++){x.globalAlpha=.12+r()*.55;x.fillStyle=r()>.85?'#ffe2a0':'#dfe6ff';x.beginPath();x.arc(r()*W,r()*H,(r()*r()*1.3+.3)*D,0,7);x.fill()}}
let sw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==sw){sw=innerWidth;sky()}});
function updates(){if(!HOSTED||!('serviceWorker'in navigator)||location.protocol!=='https:'&&location.hostname!=='localhost')return;
  let asked=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
  navigator.serviceWorker.register('sw.js',{scope:'./'}).then(r=>{const ask=()=>{if(r.waiting&&navigator.serviceWorker.controller)say('A new version is ready','Refresh',()=>{asked=true;r.waiting?.postMessage('go')})};ask();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')ask()})});document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(e=>console.warn('sw',e))}
function steady(){if(!HOSTED||!(navigator.standalone||matchMedia('(display-mode:standalone)').matches))return;
  const set=()=>{$('#app').style.minHeight=(innerWidth>innerHeight?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height))+1+'px'};set();addEventListener('resize',set)}
async function start(h){
  steady();sky();if(h?.tab)view.tab=h.tab;if(h?.draft)draft=h.draft;
  const intro=$('#intro'),t0=Date.now();const out=()=>{intro.classList.add('out');setTimeout(()=>intro.remove(),500)};intro.onclick=out;
  await loadLocal();
  if(h?.tab||!pref('intro')||matchMedia('(prefers-reduced-motion:reduce)').matches)intro.remove();else setTimeout(out,Math.max(0,2300-(Date.now()-t0)));
  for(let i=0;;i++){try{await loadFoods();break}catch(e){console.warn(e);if(i>2){$('#boot').textContent='The food library did not load. Check your connection and reopen the app.';return}await new Promise(r=>setTimeout(r,800*(i+1)))}}
  booted=true;render();connect();updates();sLoad().then(()=>{if(SY.code)render()}).catch(e=>console.warn('backup',e));setTimeout(snapshot,4000);
}
window.claude?.hot?.snapshot?.(()=>({tab:view.tab,draft}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.orbit={...(HOSTED?{fromFDC,rankBrands,byBarcode,SY,sd,hsync,readCode,newCode}:{}),readRecipe,ingredient,REC,BY,S,search,parseList,readCrono,total,food,merge,absorb,dump,view,render};
}
