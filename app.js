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
const HOSTED=!window.claude,VER='1.1',PRE='orbit1:',S={day:{},food:{},meal:{},set:{m:{}}};
const mergeMap=(a={},b={})=>{const o={...a};for(const k in b)if(!o[k]||(b[k].u||0)>(o[k].u||0))o[k]=b[k];return o};
const merge=(t,a,b)=>!a?b:!b?a:t==='day'?{d:a.d||b.d,e:mergeMap(a.e,b.e),m:mergeMap(a.m,b.m)}:t==='set'?{m:mergeMap(a.m,b.m)}:(b.u||0)>(a.u||0)?b:a;
const canon=o=>o&&typeof o==='object'?Array.isArray(o)?'['+o.map(canon)+']':'{'+Object.keys(o).sort().map(k=>k+':'+canon(o[k]))+'}':JSON.stringify(o);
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
const put=(k,v)=>{setMem(k,v);persist(k);if(!HOSTED)dirty.add(k);saveDirty();queue()};
async function loadLocal(){
  try{for(let i=0;i<localStorage.length;i++){const q=localStorage.key(i);if(!q?.startsWith(PRE))continue;const k=q.slice(PRE.length);let v;try{v=JSON.parse(localStorage.getItem(q))}catch{continue}if(k==='dirty'){v.forEach(x=>dirty.add(x));continue}setMem(k,merge(split(k)[0],mem(k),v))}}catch{}
  idb=await openIdb();const all=await idbAll('kv');for(const k in all)setMem(k,merge(split(k)[0],mem(k),all[k]));
  if(HOSTED&&idb)for(const t of['day','food','meal'])for(const i in S[t]){const k=t+':'+i;if(!same(all[k],mem(k)))idbPut('kv',k,clone(mem(k)));if(!small(k)&&all[k])try{localStorage.removeItem(PRE+k)}catch{}}
  try{navigator.storage?.persist?.().catch(()=>{})}catch{}
}
const dump=()=>({app:'orbit',v:1,at:new Date().toISOString(),day:S.day,food:S.food,meal:S.meal,set:S.set});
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
const food=id=>S.food[id]||BY[id];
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
  const nd=HOSTED?Object.keys(S.day).filter(x=>live(x).length).sort():[],bk=pref('bk'),due=nd.length>=5&&(!bk||bk<shift(today(),-7)),inst=HOSTED&&matchMedia('(pointer:coarse)').matches&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches;
  if(inst)$('.week').insertAdjacentHTML('beforebegin',`<p class="note"><b>Put Orbit on your Home Screen before you start logging.</b> In Safari tap Share, then Add to Home Screen, and open it from the new icon. The icon keeps its own log, separate from this browser tab.</p>`);
  if(due){$('#burn').insertAdjacentHTML('afterend',`<button class="low" id="bkN" style="margin:0"><span class="grow">${bk?'Your last backup is over a week old':'You have not saved a backup yet'}</span><b style="color:var(--gold2)">Back up</b></button>`);$('#bkN').onclick=syncSheet}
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
const mealTot=x=>total(x.items.map(i=>({f:i.f,g:i.g}))).t;
const foodRow=(f,extra='')=>{const c=CK.test(f.name)?'<span class="tag ck">cooked</span> ':RAW.test(f.name)?'<span class="tag raw">raw</span> ':'';return`<button class="it" data-f="${esc(f.id)}"><div class="t"><span style="white-space:normal">${esc(f.name)}</span><span class="dim xs" style="margin-top:2px">${c}${esc(extra||(f.brand?f.brand+', ':'')+`P ${fmt(f.v[1])}, C ${fmt(f.v[2])}, F ${fmt(f.v[3])}`)}</span></div><div class="n" style="text-align:right">${fmt(f.v[0],'kcal')}<div class="dim xs" style="font-weight:400">${f.noG?'each':'per 100 g'}</div></div></button>`};
function vFoods(){
  const M=meals(),F=mine().sort((a,b)=>a.name.localeCompare(b.name));
  $('#app').innerHTML=head('Foods')+`<button class="btn" id="nM" style="margin-top:8px">${ic('plus').replace('<svg','<svg style="width:20px;fill:none;stroke:currentColor;stroke-width:2.4"')} New meal or recipe</button><div class="two" style="margin-top:10px"><button class="btn alt" id="nF">New food</button><button class="btn alt" id="nI">Import history</button></div>
  <h2 class="sec">My meals</h2>${M.length?M.map(x=>{const t=mealTot(x);return`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">${x.items.length} foods, ${Math.round(t.p)} g protein</span></div><div class="n">${fmt(t.kcal,'kcal')}</div></button>`}).join(''):'<p class="dim" style="padding:8px 0">Save anything you eat a lot, like your yogurt bowl, and log it in one tap. You can also save a meal straight from the Today page.</p>'}
  <h2 class="sec">My foods</h2>${F.length?F.map(f=>foodRow(f)).join(''):'<p class="dim" style="padding:8px 0">Foods you add from a label show up here.</p>'}
  <p class="dim xs" style="margin-top:22px">Library: ${BASE.length.toLocaleString('en-US')} foods from USDA Standard Reference and Foundation Foods (April 2025).</p>`;
  wireHead();$('#nM').onclick=()=>mealEdit();$('#nF').onclick=()=>foodEdit();$('#nI').onclick=importSheet;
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
  let tab='Recent',slot=m;
  sheet(pick?'Add an ingredient':'Add food',(M,F)=>{
    M.innerHTML=`${pick?'':slotChips(slot)}<div style="position:sticky;top:-4px;background:var(--bg);padding:8px 0;z-index:2"><input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Search, or type 200g greek yogurt, 10g chia" aria-label="Search foods">${CAN_SCAN?`<button class="link row" id="scan">${ic('bar').replace('<svg','<svg style="width:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"')} Scan a barcode</button>`:''}</div><div id="res"></div>`;
    wireSlots(M,i=>{slot=i;if(!$('#q',M).value)list('')});const res=$('#res',M),inp=$('#q',M);
    const open=(f,g,un)=>amountSheet(f,{m:slot,g,un,pick});const sb=$('#scan',M);if(sb)sb.onclick=()=>scanSheet(f=>open(f));
    const wire=()=>{$$('[data-f]',res).forEach(b=>b.onclick=()=>{const u=usage()[b.dataset.f];open(food(b.dataset.f),+b.dataset.g||u?.g,b.dataset.g?null:u?.un)});$$('[data-m]',res).forEach(b=>b.onclick=()=>mealLog(S.meal[b.dataset.m],slot));$$('[data-t]',res).forEach(b=>b.onclick=()=>{tab=b.dataset.t;list('')})};
    const list=q=>{
      if(!q.trim()){const u=usage(),R=Object.entries(u).filter(x=>food(x[0])&&!food(x[0]).del),here={};for(const d in S.day)for(const e of live(d))if(e.f&&e.m===slot)here[e.f]=1;
        const rec=[...R].sort((a,b)=>(here[b[0]]||0)-(here[a[0]]||0)||(b[1].key>a[1].key?1:-1)).slice(0,40),fr=[...R].sort((a,b)=>b[1].n-a[1].n).slice(0,40);
        const tabs=pick?['Recent','Frequent','My foods']:['Recent','Frequent','Meals','My foods'];
        const rows=tab==='Meals'?meals().map(x=>{const t=mealTot(x);return`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">${x.items.length} foods, ${Math.round(t.p)} g protein</span></div><div class="n">${fmt(t.kcal,'kcal')}</div></button>`}).join(''):tab==='My foods'?mine().map(f=>foodRow(f)).join(''):(tab==='Recent'?rec:fr).map(([id,x])=>{const f=food(id);return`<button class="it" data-f="${esc(id)}"><div class="t"><span>${esc(f.name)}</span><span class="dim xs">Last time ${amtText({f:id,g:x.g,un:x.un})}</span></div><div class="n">${fmt(f.v[0]*x.g/100,'kcal')}</div></button>`}).join('');
        res.innerHTML=`<div class="chips">${tabs.map(t=>`<button class="chip ${t===tab?'on':''}" data-t="${t}">${t}</button>`).join('')}</div>${rows||`<p class="empty">${tab==='Recent'||tab==='Frequent'?'Foods you log show up here. Search to add your first one.':'Nothing saved yet.'}</p>`}<div class="two" style="margin-top:14px">${pick?'':'<button class="btn alt" id="qk">Quick calories</button>'}<button class="btn alt" id="nf">New food</button></div>`;
        wire();const k=$('#qk',res);if(k)k.onclick=()=>quickSheet(slot);$('#nf',res).onclick=()=>foodEdit(null,f=>open(f));return}
      const P=parseList(q);
      if(P.length>1&&!pick){const L=P.map(p=>({...p,f:search(p.q,1)[0]}));L.forEach(x=>{if(x.f){const u=unitGuess(x.f,x.q);x.G=x.g??(x.c??1)*u[1];x.un=x.g==null?u[0]:null}});const ok=L.filter(x=>x.f);
        res.innerHTML=`<p class="dim sm">Check each match. Tap one to swap it.</p>${L.map((x,i)=>x.f?`<button class="it" data-i="${i}"><div class="t"><span style="white-space:normal">${esc(x.f.name)}</span><span class="dim xs">${x.un?`${fmt(x.G/unitGuess(x.f,x.q)[1])} × ${esc(x.un)}, `:''}${fmt(x.G)} g</span></div><div class="n">${fmt(x.f.v[0]*x.G/100,'kcal')}</div></button>`:`<div class="it"><div class="t" style="color:var(--bad)">No match for "${esc(x.q)}"</div></div>`).join('')}${ok.length?`<button class="btn" id="all" style="margin-top:12px">Add ${ok.length} foods, ${fmt(ok.reduce((a,x)=>a+x.f.v[0]*x.G/100,0),'kcal')} kcal</button>`:''}`;
        const a=$('#all',res);if(a)a.onclick=()=>{const es=ok.map(x=>ent(x.f,x.G,slot,x.un));putE(view.date,es);popAll();say(es.length+' foods added','Undo',()=>{putE(view.date,es.map(e=>({...e,del:1})));refresh()})};
        $$('[data-i]',res).forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];swap(x,()=>{inp.dispatchEvent(new Event('noop'));draw2(L)})});
        const draw2=()=>{$$('[data-i]',res).forEach(b=>{const x=L[+b.dataset.i];$('span',b).textContent=x.f.name;$('.n',b).textContent=fmt(x.f.v[0]*x.G/100,'kcal')});if(a)a.textContent=`Add ${ok.length} foods, ${fmt(ok.reduce((s,x)=>s+x.f.v[0]*x.G/100,0),'kcal')} kcal`};return}
      const p=P[0]||{q},R=search(p.q),ms=pick?[]:meals().filter(x=>words(p.q).every(w=>x.name.toLowerCase().includes(w)));
      res.innerHTML=ms.map(x=>`<button class="it" data-m="${esc(x.id)}"><div class="t"><span>${esc(x.name)}</span><span class="dim xs">My meal, ${x.items.length} foods</span></div><div class="n">${fmt(mealTot(x).kcal,'kcal')}</div></button>`).join('')+R.map(f=>{const g=p.g??(p.c?p.c*unitGuess(f,p.q)[1]:0);return foodRow(f,g?`${fmt(g)} g is ${fmt(f.v[0]*g/100,'kcal')} kcal`:'').replace('data-f=',`data-g="${g||''}" data-f=`)}).join('')+(R.length?'':`<p class="empty">No match for "${esc(p.q)}". Try a simpler word, or add it from its label.</p>`)+`<button class="btn alt" id="nf" style="margin-top:14px">Create a new food</button>`;
      wire();$('#nf',res).onclick=()=>foodEdit(null,f=>open(f),p.q)};
    let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>list(inp.value),90)};inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};list('');if(!matchMedia('(pointer:coarse)').matches)inp.focus();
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
    M.innerHTML=`<h3 style="font:600 22px/1.25 var(--num);margin-top:4px">${esc(f.name)}</h3><p class="dim sm" style="margin-top:4px">${CK.test(f.name)?'<span class="tag ck">cooked weight</span> ':RAW.test(f.name)?'<span class="tag raw">raw weight</span> ':''}${esc(f.brand?f.brand+', ':'')}${esc(srcName(f))}</p>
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
    $('.btn.main',F).onclick=()=>{const v=G();if(!(v>0))return;const u2=U[0]==='g'||U[0]==='oz'?undefined:U[0];if(o.pick){popTo(o.pick);return o.pick.cb(f,v,u2)}
      if(e){putE(view.date,[{...e,g:+v.toFixed(2),un:u2,m:slot,k:Math.round((f.v[0]||0)*v/100)}]);pop();return}
      const n=ent(f,v,slot,u2);putE(view.date,[n]);popAll();say(`Added to ${slots()[slot]}`,'Undo',()=>{putE(view.date,[{...n,del:1}]);refresh()})};
    const rm=$('#rm',F);if(rm)rm.onclick=()=>{popAll();delE(view.date,[e])};upd();if(f.src){const b=document.createElement('button');b.className='link';b.textContent='Edit this food';b.onclick=()=>foodEdit(S.food[f.id],nf=>{f=nf;stack.at(-1).draw()});M.append(b)}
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
  <label class="fl" style="margin-top:18px">Finished weight after cooking, in grams (optional)<input id="yl" inputmode="decimal" value="${w.y||''}" placeholder="${Math.round(wt)||'Weigh the cooked batch'}"></label><p class="dim sm" style="margin-top:6px">For batch cooking: weigh the whole finished batch once, then log your portion by its cooked weight.</p>${x?.id?'<button class="btn bad" id="dm" style="margin-top:20px">Delete meal</button>':''}`;
  const keep=()=>{w.name=$('#mn',M).value;w.y=num($('#yl',M).value)||undefined};$('#mn',M).oninput=$('#yl',M).oninput=keep;
  $$('[data-g]',M).forEach(b=>b.onchange=()=>{keep();w.items[+b.dataset.g].g=num(b.value)||0;host.draw()});$$('[data-x]',M).forEach(b=>b.onclick=()=>{keep();w.items.splice(+b.dataset.x,1);host.draw()});
  $('#ai',M).onclick=()=>{keep();addSheet(0,{host,cb:(f,g,un)=>{w.items.push({f:f.id,g:+g.toFixed(2),un});host.draw()}})};
  const dm=$('#dm',M);if(dm)dm.onclick=()=>{put('meal:'+x.id,{...x,del:1,u:Date.now()});popAll();say('Meal deleted','Undo',()=>{put('meal:'+x.id,{...x,del:undefined,u:Date.now()});refresh()})};
  F.hidden=false;F.innerHTML='<button class="btn">Save meal</button>';$('button',F).onclick=()=>{keep();if(!w.name.trim())return say('Give it a name');if(!w.items.length)return say('Add at least one food');const id=w.id||uid();put('meal:'+id,{...w,id,name:w.name.trim(),u:Date.now()});pop();say('Meal saved')}});}
function mealLog(x,m){let slot=m,mode=x.y?'g':'x',v=x.y?Math.round(x.y/4):1;sheet(x.name,(M,F,el)=>{const t=mealTot(x);$('.hx',el).innerHTML='<button class="link" style="padding:0 12px">Edit</button>';$('.hx button',el).onclick=()=>{pop();mealEdit(S.meal[x.id])};
  M.innerHTML=`${slotChips(slot)}${x.y?`<div class="type" style="display:grid;margin-top:10px"><button data-md="g" class="${mode==='g'?'on':''}">By cooked weight</button><button data-md="x" class="${mode==='x'?'on':''}">By portion</button></div>`:''}<div class="amt"><input id="mv" inputmode="decimal" value="${v}" aria-label="Amount"><span>${mode==='g'?'g of '+x.y:'× the meal'}</span></div>${mode==='x'?`<div class="chips" style="justify-content:center">${[.25,.5,.75,1,1.5,2].map(k=>`<button class="chip" data-k="${k}">${k}</button>`).join('')}</div>`:''}<div class="big4" id="b4"></div>${x.items.map(i=>`<div class="it"><div class="t"><span>${esc(food(i.f)?.name||'Missing food')}</span></div><span class="n dim">${fmt(i.g)} g</span></div>`).join('')}`;
  F.hidden=false;F.innerHTML='<button class="btn"></button>';const R=()=>(num($('#mv',M).value)||0)/(mode==='g'?x.y:1),up=()=>{const r=R();$('#b4',M).innerHTML=['kcal','p','c','f'].map(k=>`<div><b>${fmt(t[k]*r,k==='kcal'?'kcal':'')}</b>${k==='kcal'?'kcal':NUT[k][0]+' g'}</div>`).join('');$('button',F).textContent=`Add ${fmt(t.kcal*r,'kcal')} kcal`;$('button',F).disabled=!r};
  $('#mv',M).oninput=up;$$('[data-k]',M).forEach(b=>b.onclick=()=>{$('#mv',M).value=b.dataset.k;up()});$$('[data-md]',M).forEach(b=>b.onclick=()=>{mode=b.dataset.md;v=mode==='g'?Math.round(x.y/4):1;stack.at(-1).draw()});wireSlots(M,i=>slot=i);up();
  $('button',F).onclick=()=>{const r=R();if(!r)return;const es=x.items.filter(i=>food(i.f)).map(i=>ent(food(i.f),i.g*r,slot,i.un));putE(view.date,es);popAll();say(x.name+' added','Undo',()=>{putE(view.date,es.map(e=>({...e,del:1})));refresh()})}})}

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
      const nf={id,name:w.name.trim(),brand:w.brand.trim(),v,por:[[w.sl,w.sg],...(f?.por||[]).slice(1)],ox:w.n.ox==null?null:+(w.n.ox*r).toFixed(2),src:f?.src||pre?.src||'Your label entry',...((f?.bc||pre?.bc)?{bc:f?.bc||pre.bc}:{}),u:Date.now(),...(f?.noG?{noG:1}:{})};put('food:'+id,nf);if(!pre)draft=null;stack.pop().el.remove();refresh();cb?cb(nf):0;say('Food saved')};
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
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,serving_size,serving_quantity,nutriments`,{signal:c.signal});clearTimeout(t);const j=r.ok||r.status===404?await r.json():null;
    if(!j)throw 0;if(!j.product||j.status===0)return blank('That barcode is not in the free database yet. Fill it in once from the label and the next scan will know it.');foodEdit(null,cb,'',fromOFF(j.product,code))}
  catch{blank('The barcode database could not be reached. You can fill this in from the label, and the next scan will know it.')}}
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
  <h2 class="sec">App</h2><button class="set" id="iw"><span class="grow">Weight tracking</span><b>${pref('weigh')?'On':'Off'}</b></button><button class="set" id="in"><span class="grow">Opening animation</span><b>${pref('intro')?'On':'Off'}</b></button><button class="set" id="sy"><span class="grow">Saving and backups</span>${ic('fwd').replace('<svg','<svg width="20" fill="none" stroke="currentColor" stroke-width="2"')}</button><p class="dim xs" style="margin-top:14px">Orbit ${VER}</p>`;
  $$('[data-p]',M).forEach(i=>i.onchange=()=>{const v=num(i.value);if(!v){i.value=pref(i.dataset.p);return}setPref(i.dataset.p,v);render();stack.at(-1).draw()});$$('[data-w]',M).forEach(b=>b.onclick=()=>{const w=+b.dataset.w,a=pref('rest');setPref('rest',a.includes(w)?a.filter(x=>x!==w):[...a,w]);render();b.classList.toggle('on')});
  $$('[data-sl]',M).forEach(i=>i.onchange=()=>{const a=[...slots()];a[+i.dataset.sl]=i.value.trim()||DEF.slots[+i.dataset.sl];setPref('slots',a);render()});$('#iw',M).onclick=()=>{setPref('weigh',!pref('weigh'));render();stack.at(-1).draw()};$('#in',M).onclick=()=>{setPref('intro',!pref('intro'));stack.at(-1).draw()};$('#sy',M).onclick=syncSheet})}
function syncSheet(){const sh=sheet('Saving and backups',async M=>{const nd=Object.keys(S.day).filter(d=>live(d).length).length;
  const msg=db?state==='ok'?['Everything is saved','On this device and in your private cloud storage.']:state==='off'?['Waiting to sync','Your entries are safe on this device. They upload by themselves when the connection is back.']:['Saving…','This takes a second.']:localOK?['Saved on this device','Two copies are kept on this phone. Save a backup file now and then too.']:['This browser is blocking storage','Entries will be lost when you close the page. Save a backup file before you leave.'];
  const del=Object.keys(S.day).filter(d=>d>=shift(today(),-30)).flatMap(d=>Object.values(S.day[d].e).filter(e=>e.del).map(e=>[d,e])).sort((a,b)=>b[1].u-a[1].u).slice(0,15);
  M.innerHTML=`<p style="font:600 24px var(--num);margin-top:8px">${msg[0]}</p><p class="dim">${msg[1]}</p><p class="dim sm" style="margin-top:8px">${nd} day${nd===1?'':'s'} logged, ${mine().length} of your own foods, ${meals().length} meals.</p>
  <button class="btn" id="ex" style="margin-top:18px">Save a backup file</button><label class="btn alt" style="margin-top:10px">Restore from a file<input id="im" type="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label><p class="dim sm" style="margin-top:8px">Restoring only adds back what is missing. It never overwrites something newer.</p>
  <div id="sn"></div>${del.length?`<h2 class="sec">Recently removed</h2>${del.map(([d,e],i)=>`<div class="it"><div class="t"><span>${esc(e.n)}</span><span class="dim xs">${esc(nice(d))}, ${e.x?'quick add':amtText(e)}</span></div><button class="link" data-rs="${i}">Put back</button></div>`).join('')}`:''}`;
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
  booted=true;render();connect();updates();setTimeout(snapshot,4000);
}
window.claude?.hot?.snapshot?.(()=>({tab:view.tab,draft}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.orbit={S,search,parseList,readCrono,total,food,merge,absorb,dump,view,render};
}
