/* ===== 🧭 গুপ্তধন শিকার v2: চেনা এলাকার আসল ম্যাপে (OpenStreetMap, ফ্রি) দুজনের ধাঁধা-খেলা =====
   • আগে ক্লু দেখা, তারপর “খেলা শুরু” চাপলে পুরো স্ক্রিন ম্যাপ। আসল GPS লাগে না।
   • চলা: ম্যাপের আসল রাস্তা ধরে। অ্যারো চেপে ধরলে সেদিকে এগোয় (যত বেশি ধরে রাখো তত দ্রুত, সর্বোচ্চ ২ গুণ), ছাড়লেই থামে।
     মোড়ে যে অ্যারো চাপা থাকে সেদিকের রাস্তা বাছে; উল্টো অ্যারো চাপলে ঘুরে যায়। গতি ১–৫ (+/−) বাছা যায়। কিবোর্ডের অ্যারো/WASD-ও চলে।
   • আমার অবতার = আমার প্রোফাইল ছবি। পাশে ওর ছবির বোতাম: চাপলে ১০ সেকেন্ড অতি-জুমে ওর আশেপাশের শুধু লেবেল দেখায় (খেলায় ৩ বার)।
   • “ঠান্ডা-গরম” (৫ বার), ক্লু ভাগ করা (একজনের অর্ধেক, আরেকজনের বাকিটা), দুজনেই গুপ্তধনের ১২০ মিটারের মধ্যে পৌঁছালে জেতা।
   • ডেটা: Overpass API (কোনো key লাগে না), প্রথমবার ইন্টারনেট থেকে এনে ফোনের IndexedDB-তে ৪৫ দিন রাখে।
   • Firestore: meta/hunt_game (খেলার সেটআপ) আর meta/hunt_{who} (অবস্থান x,y মিটার / হাঁটা mv (৫০ মি এককে) / pk / pl / note; প্রত্যেকে শুধু নিজেরটায় লেখে)।
   সীমাবদ্ধতা: গুপ্তধনের জায়গা প্রযুক্তিগতভাবে ডেভেলপার টুলে দেখা সম্ভব (UI দেখায় না), কুইজের মতোই। */
(function(){
 var gm=document.getElementById("gm"),gsec=document.getElementById("games");
 if(!gm||!gsec||!window.LV||!LV.panelChip||typeof document.createElement("canvas").getContext!=="function")return;
 function $(i){return document.getElementById(i)}
 function el(t,c,x){var d=document.createElement(t);if(c)d.className=c;if(x!=null)d.textContent=x;return d}
 function B(n){return String(n).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
 var AREAS={
  ru:{k:"ru",nm:"🎓 রাজশাহী বিশ্ববিদ্যালয়",lat:24.3661,lon:88.6275,R:1700,svc:1},
  city:{k:"city",nm:"🏙️ রাজশাহী শহর",lat:24.3745,lon:88.6042,R:2600,svc:0},
  sz:{k:"sz",nm:"🏡 শাহজাদপুর (শিমার এলাকা)",lat:24.1790,lon:89.5900,R:2000,svc:1}};
 var TTL=45*864e5,DU=50,NEAR=120,GLOW=150,SEE=350,MAXPK=3,MAXPL=5,UNLOCK=60,PEEKS=10000,SPD=[6,12,22,40,70];
 var A=null,M=null,G=null,me=null,pt=null,cv=null,cx=null,ov=null,cam={x:0,y:0,s:.8},sel=-1,PK=0,raf=0,busy=false,lastG=null,srvG=null,ran=false,areaSel="ru",pulseTxt="",pulseT=0,err="";
 var P=null,playing=false,shOpen=false,free=false,keys={u:0,d:0,l:0,r:0},hold=0,lvl=1,trav=0,mv0=0,lastSave=0,lastT=0,wasReach=false,glowOn=false,moving=false,opening=false,wired=false,hdir=[1,0],pv=null,seeOn=false;
 var WIND=["উত্তর","উত্তর-পূর্ব","পূর্ব","দক্ষিণ-পূর্ব","দক্ষিণ","দক্ষিণ-পশ্চিম","পশ্চিম","উত্তর-পশ্চিম"];
 var CAT={"🎓":"শিক্ষা প্রতিষ্ঠান","🏥":"চিকিৎসা","🚉":"স্টেশন","🕌":"ধর্মীয় স্থান","🛐":"ধর্মীয় স্থান","🏫":"স্কুল/কলেজ","🛒":"বাজার","📚":"লাইব্রেরি","🏦":"ব্যাংক","☕":"খাবার/চায়ের জায়গা","💊":"ফার্মেসি","📍":"সাধারণ একটা জায়গা","🛏️":"থাকার জায়গা","🏞️":"দর্শনীয় জায়গা","🌳":"পার্ক/মাঠ","🛍️":"দোকান","🏘️":"পাড়া/এলাকা","🏛️":"বড় ভবন/হল"};
 function pname(){return(typeof PW!=="undefined"&&PW&&typeof PN!=="undefined"&&PN&&PN[PW])?PN[PW]:"ও"}

 var st=document.createElement("style");
 st.textContent="#hnt .hnb{width:100%;margin:6px 0}"+
  "#hnov{position:fixed;inset:0;z-index:70;background:#1a1024;display:none;touch-action:none;user-select:none;-webkit-user-select:none;color:#ffe9f2;overflow:hidden}"+
  "#hnov canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"+
  "#hnov .hb{background:rgba(38,16,52,.82);color:#fff;border:1.5px solid rgba(255,150,190,.55);border-radius:16px;font-size:1.25rem;display:flex;align-items:center;justify-content:center;padding:0;margin:0;line-height:1;min-width:0;box-shadow:none;touch-action:none;-webkit-tap-highlight-color:transparent;position:relative}"+
  "#hnov .hb.on{background:rgba(224,53,107,.9)}#hnov .hb:disabled{opacity:.4}"+
  "#hnov .hb small{position:absolute;right:-4px;top:-6px;background:#E0356B;color:#fff;border-radius:10px;padding:1px 5px;font-size:.68rem;font-weight:700}"+
  "#hnov .hb img{width:100%;height:100%;border-radius:50%;object-fit:cover}"+
  "#hnx{position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top));width:44px;height:44px}"+
  "#hnst{position:absolute;left:66px;right:66px;top:calc(14px + env(safe-area-inset-top));text-align:center;font-size:.92rem;background:rgba(38,16,52,.78);border:1px solid rgba(255,150,190,.4);border-radius:20px;padding:8px 10px}"+
  "#hncol{position:absolute;right:12px;top:calc(68px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:12px;align-items:center}"+
  "#hncol .hb{width:52px;height:52px}#hncol #hnpk{width:62px;height:62px;border-radius:50%;border-width:2.5px}"+
  "#hnpad{position:absolute;left:14px;bottom:calc(20px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,60px);grid-template-rows:repeat(3,60px);gap:4px}"+
  "#hnpad .hb{width:60px;height:60px;border-radius:18px;font-size:1.4rem}"+
  "#hnspd{position:absolute;right:14px;bottom:calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;align-items:center}"+
  "#hnspd .hb{width:52px;height:52px}#hnsv{font-size:.9rem;background:rgba(38,16,52,.78);border-radius:12px;padding:4px 8px}"+
  "#hnmsg{position:absolute;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));max-width:80%;text-align:center;background:rgba(224,53,107,.92);color:#fff;border-radius:16px;padding:8px 14px;font-weight:600;display:none}"+
  "#hnsh{position:absolute;left:0;right:0;bottom:0;max-height:80%;overflow:auto;background:rgba(26,16,36,.97);border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));display:none;z-index:5;border-top:1.5px solid rgba(255,150,190,.5)}"+
  "#hnsh .hcl{border-top:1px solid rgba(255,150,190,.25);padding:10px 2px;font-size:.98rem}#hnsh .hcl.on{color:#ff8fb8;font-weight:600}"+
  "#hnsh button{width:100%;margin:8px 0 0}#hnsh input{width:100%;margin:8px 0 0;box-sizing:border-box}";
 document.head.appendChild(st);

 var pn=el("div","panel card");pn.id="hnt";
 pn.innerHTML='<div class="serif" style="font-size:1.2rem;text-align:center">🧭 গুপ্তধন শিকার</div>'+
  '<p class="hint" style="text-align:center;margin:2px 0 8px">চেনা এলাকার আসল ম্যাপ। আগে ক্লু দেখো, তারপর পুরো স্ক্রিন ম্যাপে রাস্তা ধরে খুঁজে বের করো, আর দুজনেই সেখানে পৌঁছাও।</p>'+
  '<div class="chips" id="hna"></div><button class="hnb" id="hnn">নতুন খেলা শুরু 🧭</button><button class="hnb" id="hno" style="display:none">🔎 ক্লু দেখে খেলায় ঢোকো</button><p class="note" id="hns"></p>';
 var cb=LV.panelChip(gm,gsec,"🧭 গুপ্তধন শিকার",pn,function(){setupPanel();panelInfo()});
 /* ---------- ডেটা ---------- */
 function idb(){return new Promise(function(res,rej){var r=indexedDB.open("huntMap",1);r.onupgradeneeded=function(){r.result.createObjectStore("a")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
 function cget(k){return idb().then(function(d){return new Promise(function(res){var q=d.transaction("a").objectStore("a").get(k);q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
 function cput(k,v){return idb().then(function(d){d.transaction("a","readwrite").objectStore("a").put(v,k)}).catch(function(){})}
 var EP=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
 function post(q,i){i=i||0;return fetch(EP[i],{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"}}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json()}).catch(function(e){if(i+1<EP.length)return post(q,i+1);throw e})}
 function query(a){var dl=a.R/110574,dn=a.R/(111320*Math.cos(a.lat*Math.PI/180));
  var bb=[a.lat-dl,a.lon-dn,a.lat+dl,a.lon+dn].map(function(x){return x.toFixed(5)}).join(",");
  var hw="motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street"+(a.svc?"|service":"");
  return '[out:json][timeout:60][bbox:'+bb+'];('+
   'node["name"]["amenity"];node["name"]["shop"];node["name"]["tourism"];node["name"]["leisure"];node["name"]["railway"~"station|halt"];node["name"]["place"~"neighbourhood|suburb|quarter|village|locality"];'+
   'way["name"]["amenity"];way["name"]["building"];way["name"]["leisure"];way["name"]["shop"];way["name"]["tourism"];'+
   ');out center tags 800;('+
   'way["highway"~"^('+hw+')$"];way["natural"="water"];way["waterway"~"^(river|canal|stream)$"];);out geom qt;'}
 function kind(t){var a=t.amenity,tr=t.tourism;
  if(a==="university"||a==="college")return["🎓",5];if(a==="hospital"||a==="clinic")return["🏥",4];
  if(t.railway)return["🚉",4];if(t.place)return["🏘️",4];
  if(a==="place_of_worship")return[(!t.religion||t.religion==="muslim")?"🕌":"🛐",3];
  if(a==="school")return["🏫",3];if(a==="marketplace")return["🛒",3];if(a==="library")return["📚",3];
  if(a==="bank")return["🏦",2];if(a==="cafe"||a==="restaurant"||a==="fast_food")return["☕",2];if(a==="pharmacy")return["💊",1];
  if(tr==="hotel"||tr==="hostel"||tr==="guest_house")return["🛏️",2];if(tr)return["🏞️",2];
  if(t.leisure)return["🌳",2];if(t.shop)return["🛍️",1];
  if(t.building&&t.building!=="yes"||t.building==="yes"){var n=(t["name:en"]||"")+" "+(t.name||"")+" "+(t["name:bn"]||"");return["🏛️",/hall|department|institute|faculty|হল|বিভাগ|ইনস্টিটিউট|ভবন|অনুষদ/i.test(n)?3:2]}
  if(a)return["📍",1];return null}
 function build(js,a){var kx=111320*Math.cos(a.lat*Math.PI/180),ky=110574,m={k:a.k,poi:[],rd:[],rn:[],wt:[]},seen={};
  function X(lon){return+((lon-a.lon)*kx).toFixed(1)}function Y(lat){return+((a.lat-lat)*ky).toFixed(1)}
  (js.elements||[]).forEach(function(e){var t=e.tags||{};
   if(e.type==="way"&&e.geometry){var p=[];e.geometry.forEach(function(q){p.push(X(q.lon),Y(q.lat))});if(p.length<4)return;
    if(t.highway){m.rd.push({p:p,b:/^(motorway|trunk|primary|secondary)/.test(t.highway)?1:0});var rn=t["name:bn"]||t.name;
     if(rn&&!seen["r"+rn]){seen["r"+rn]=1;var i=Math.floor(p.length/4)*2;m.rn.push([p[i],p[i+1],rn])}return}
    if(t.natural==="water"||t.waterway)m.wt.push(p);return}
   var nm=t["name:bn"]||t.name;if(!nm)return;
   var lat=e.lat!=null?e.lat:(e.center&&e.center.lat),lon=e.lon!=null?e.lon:(e.center&&e.center.lon);if(lat==null||lon==null)return;
   var k=kind(t);if(!k)return;var x=X(lon),y=Y(lat),key=nm+"|"+Math.round(x/40)+"|"+Math.round(y/40);if(seen[key])return;seen[key]=1;
   m.poi.push([x,y,k[0],nm,k[1]])});
  m.poi.sort(function(p,q){return q[4]-p[4]});return m}
 var MEM={};
 function loadMap(k){var a=AREAS[k];if(MEM[k])return Promise.resolve(MEM[k]);
  return cget("m1:"+k).then(function(v){if(v&&v.m&&Date.now()-v.t<TTL){MEM[k]=v.m;return v.m}
   return post(query(a)).then(function(js){var m=build(js,a);if(m.poi.length>5){MEM[k]=m;cput("m1:"+k,{t:Date.now(),m:m})}return m})})}

 /* ---------- খেলা বানানো (ক্লু) ---------- */
 function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
 function shuf(a){return a.slice().sort(function(){return Math.random()-.5})}
 function wind(l,t){var b=Math.atan2(t[0]-l[0],-(t[1]-l[1]))*180/Math.PI;if(b<0)b+=360;var i=Math.round(b/45)%8;return{i:i,b:i*45}}
 function mk(m,a){
  var P=m.poi.filter(function(p){return p[4]>=2});if(P.length<12)P=m.poi;if(P.length<6)return null;
  var T=P[Math.random()*P.length|0],all=m.poi;
  var L=shuf(all.filter(function(p){return p!==T&&p[4]>=3&&dist(p,T)>=300&&dist(p,T)<=1200}));
  if(L.length<3)L=shuf(all.filter(function(p){return p!==T&&dist(p,T)>=150&&dist(p,T)<=1500}));
  if(L.length<3)return null;
  var nb=all.filter(function(p){return p!==T&&p[3]!==T[3]}).sort(function(p,q){return dist(p,T)-dist(q,T)}).slice(0,2);
  var nr=m.rn.slice().sort(function(p,q){return dist(p,T)-dist(q,T)})[0];
  function start(ex,far,sep){var c=shuf(all);for(var i=0;i<c.length;i++){var p=c[i];if(dist(p,T)>=far&&(!ex||dist(p,ex)>=sep))return p}return null}
  var s1=null,s2=null,f=[.4,.25,.1,0];
  for(var j=0;j<f.length&&!(s1&&s2);j++){s1=start(null,a.R*f[j],0);s2=s1&&start(s1,a.R*f[j],a.R*Math.max(f[j]*1.2,.05))}
  if(!s1||!s2)return null;
  var l1=L[0],l2=L[1],l3=L[2],w=wind(l2,T),ca=[],cbb=[];
  ca.push({k:"ring",x:l1[0],y:l1[1],r:Math.round(dist(l1,T)/50)*50,s:"গুপ্তধন «"+l1[3]+"» থেকে প্রায় "+B(Math.round(dist(l1,T)/50)*50)+" মিটার দূরে (±৫০ মি)।"});
  ca.push({k:"dir",x:l2[0],y:l2[1],b:w.b,s:"গুপ্তধন «"+l2[3]+"»-এর "+WIND[w.i]+" দিকে।"});
  if(nr)ca.push({k:"txt",s:"গুপ্তধনের সবচেয়ে কাছের নামওয়ালা রাস্তা: «"+nr[2]+"»।"});
  cbb.push({k:"ring",x:l3[0],y:l3[1],r:Math.round(dist(l3,T)/50)*50,s:"গুপ্তধন «"+l3[3]+"» থেকে প্রায় "+B(Math.round(dist(l3,T)/50)*50)+" মিটার দূরে (±৫০ মি)।"});
  if(nb.length>1)cbb.push({k:"txt",s:"গুপ্তধনের সবচেয়ে কাছের দুটো জায়গা: «"+nb[0][3]+"» আর «"+nb[1][3]+"»।"});
  cbb.push({k:"txt",s:"গুপ্তধনের ধরন: "+(CAT[T[2]]||"একটা জায়গা")+" "+T[2]});
  var ch=Array.from(T[3].replace(/\s+/g,"")),flip=Math.random()<.5,c={};c.sagor=flip?ca:cbb;c.shima=flip?cbb:ca;
  var hint="নামে "+B(ch.length)+"টা অক্ষর, শুরু «"+ch[0]+"» দিয়ে, শেষ «"+ch[ch.length-1]+"» দিয়ে।";
  var g={id:Date.now().toString(36),a:a.k,t:Date.now(),by:WHO,T:[T[0],T[1],T[3],T[2]],s:{sagor:[s1[0],s1[1]],shima:[s2[0],s2[1]]},c:c,h:hint};
  if(Math.random()<.5)g.s={sagor:[s2[0],s2[1]],shima:[s1[0],s1[1]]};
  return g}


 /* ---------- রাস্তার গ্রাফ ও চলা ---------- */
 var GR=null,GRm=null,hv=[1,0];
 function graph(m){if(GR&&GRm===m)return GR;var N={},S=[];
  function nd(x,y){var k=x+","+y,n=N[k];if(!n)n=N[k]={x:x,y:y,e:[],c:0};return n}
  m.rd.forEach(function(r){var p=r.p;for(var i=2;i<p.length;i+=2){var a=nd(p[i-2],p[i-1]),b=nd(p[i],p[i+1]);if(a===b)continue;a.e.push(b);b.e.push(a);S.push([a,b,Math.hypot(b.x-a.x,b.y-a.y)])}});
  var cid=0,sz={};
  Object.keys(N).forEach(function(k){var n=N[k];if(n.c)return;cid++;var s=[n],c=0;n.c=cid;while(s.length){var q=s.pop();c++;q.e.forEach(function(w){if(!w.c){w.c=cid;s.push(w)}})}sz[cid]=c});
  var best=0,bc=0;for(var id in sz)if(sz[id]>bc){bc=sz[id];best=+id}
  GR={S:S.filter(function(s){return s[0].c===best})};GRm=m;return GR}
 function snap(x,y){var best=null,bd=1e18,S=GR.S;
  for(var i=0;i<S.length;i++){var s=S[i],a=s[0],b=s[1],ex=b.x-a.x,ey=b.y-a.y,L2=ex*ex+ey*ey,t=L2?((x-a.x)*ex+(y-a.y)*ey)/L2:0;t=t<0?0:t>1?1:t;
   var qx=a.x+ex*t-x,qy=a.y+ey*t-y,d=qx*qx+qy*qy;if(d<bd){bd=d;best=[a,b,t*s[2]]}}
  return best}
 function plen(){return Math.hypot(P.b.x-P.a.x,P.b.y-P.a.y)||.001}
 function ppos(){var t=P.d/plen();return[P.a.x+(P.b.x-P.a.x)*t,P.a.y+(P.b.y-P.a.y)*t]}
 function swapP(){var L=plen(),a=P.a;P.a=P.b;P.b=a;P.d=Math.max(0,L-P.d)}
 function hvec(){var x=keys.r-keys.l,y=keys.d-keys.u,L=Math.hypot(x,y);return L?[x/L,y/L]:null}
 function pick(n,from){var best=null,bd=-9;
  for(var i=0;i<n.e.length;i++){var w=n.e[i];if(w===from){if(n.e.length===1)return null;continue}
   var dx=w.x-n.x,dy=w.y-n.y,L=Math.hypot(dx,dy)||1,d=(dx*hv[0]+dy*hv[1])/L;if(d>bd){bd=d;best=w}}
  return best}
 function myPos(){if(P&&ov&&ov.style.display==="block")return ppos();var m=mine();return[m.x,m.y]}
 function reached(p){return dist(p,G.T)<=NEAR}
 function step(dt){var h=hvec();
  if(!playing||PK||!h){if(moving){moving=false;hold=0;flush(true)}return}
  free=false;moving=true;hold+=dt;hv=h;
  var rem=SPD[lvl]*(1+Math.min(hold/1.2,1))*dt,g=0,ex=P.b.x-P.a.x,ey=P.b.y-P.a.y,L0=Math.hypot(ex,ey)||1;
  if((ex*h[0]+ey*h[1])/L0<-.5)swapP();
  while(rem>1e-6&&g++<60){var L=plen(),left=L-P.d;
   if(rem<left){P.d+=rem;trav+=rem;rem=0}
   else{rem-=left;trav+=left;P.d=L;var nx=pick(P.b,P.a);if(!nx){rem=0;break}P.a=P.b;P.b=nx;P.d=0}}
  flush(false);
  var pp=ppos(),dd=dist(pp,G.T);
  if(dd<=GLOW&&!glowOn){glowOn=true;try{if(navigator.vibrate)navigator.vibrate(40)}catch(e){}msg("✨ কাছেই কিছু একটা জ্বলজ্বল করছে!",4000)}else if(dd>GLOW+30)glowOn=false;
  if(dd<=NEAR&&!wasReach){wasReach=true;try{if(navigator.vibrate)navigator.vibrate([80,60,80])}catch(e){}flush(true);updateUI()}
  else if(dd>NEAR+30)wasReach=false}
 function flush(force){if(!G||!P)return;var n=Date.now();if(!force&&n-lastSave<1200)return;lastSave=n;
  var p=ppos(),v=mv0+Math.floor(trav/DU);me=Object.assign({},mine(),{x:+p[0].toFixed(1),y:+p[1].toFixed(1),mv:v});save({x:me.x,y:me.y,mv:v,ts:n})}

 /* ---------- অবস্থা ---------- */
 function cur(d,w){return d&&d.g===G.id?d:{g:G.id,x:G.s[w][0],y:G.s[w][1],mv:0,pk:0,pl:0,note:(d&&d.note)||""}}
 function mine(){return cur(me,WHO)}function other(){return cur(pt,PW)}
 function myClues(){return(G&&G.c&&G.c[WHO])||[]}
 function save(p){if(!DB||!WHO||!G)return;var full=srvG!==G.id,d=full?Object.assign({},cur(me,WHO),p):p;
  DB.doc("meta/hunt_"+WHO).set(Object.assign({},d,{g:G.id}),{merge:!full}).catch(function(e){err=e.code||"error"})}
 function say(t){$("hns").textContent=t}
 var msgT=0;
 function msg(t,ms){var m=$("hnmsg");if(!m)return;clearTimeout(msgT);if(!t){m.style.display="none";return}m.textContent=t;m.style.display="block";if(ms)msgT=setTimeout(function(){m.style.display="none"},ms)}
 function peek(){if(!playing||PK||!G)return;var m=mine();if(m.pk>=MAXPK)return;me=Object.assign({},m,{pk:m.pk+1});save({pk:me.pk});PK=Date.now()+PEEKS;msg("");updateHud()}
 function pulse(){if(!playing||PK||!G)return;var m=mine();if(m.pl>=MAXPL)return;me=Object.assign({},m,{pl:m.pl+1});save({pl:me.pl});
  var d=dist(myPos(),G.T);msg(d<=NEAR?"🎯 একদম জায়গায়!":d<=250?"🔥 আগুন! খুব কাছে":d<=600?"♨️ গরম":d<=1200?"🌤️ উষ্ণ":d<=2000?"❄️ ঠান্ডা":"🧊 বরফ-ঠান্ডা",5000);updateHud()}

 /* ---------- আঁকা ---------- */
 var AV={};
 function avOf(mineAv){var im=document.querySelector(mineAv?"#avMe img":"#avPt img"),src=im&&im.src;if(!src)return null;var c=AV[src];if(!c){c=new Image();c.src=src;AV[src]=c}return c.complete&&c.naturalWidth?c:null}
 function drawAv(g,x,y,r,mineAv){var col=mineAv?"#ffd978":"#ff7fae",gr=g.createRadialGradient(x,y,r*.6,x,y,r*2.2);gr.addColorStop(0,mineAv?"rgba(255,217,120,.55)":"rgba(255,127,174,.6)");gr.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r*2.2,0,6.2832);g.fill();
  var im=avOf(mineAv);g.save();g.beginPath();g.arc(x,y,r,0,6.2832);g.clip();
  if(im){var z=Math.min(im.naturalWidth,im.naturalHeight);g.drawImage(im,(im.naturalWidth-z)/2,(im.naturalHeight-z)/2,z,z,x-r,y-r,2*r,2*r)}
  else{g.fillStyle=col;g.fillRect(x-r,y-r,2*r,2*r);g.fillStyle="#2a1030";g.font=Math.round(r*1.1)+"px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(mineAv?"🙂":"💗",x,y+1)}
  g.restore();g.lineWidth=3;g.strokeStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.stroke()}
 function render(c,left,pp){
  var W=cv.clientWidth,H=cv.clientHeight,dp=window.devicePixelRatio||1,g=cx;
  if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp)}
  g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#1a1024";g.fillRect(0,0,W,H);
  var s=c.s,ox=W/2-c.x*s,oy=H/2-c.y*s;
  function sx(x){return x*s+ox}function sy(y){return y*s+oy}
  function path(a){g.moveTo(sx(a[0]),sy(a[1]));for(var i=2;i<a.length;i+=2)g.lineTo(sx(a[i]),sy(a[i+1]))}
  g.lineCap="round";g.lineJoin="round";
  g.strokeStyle="rgba(110,170,230,.55)";g.lineWidth=Math.max(1.5,3*s);g.beginPath();M.wt.forEach(path);g.stroke();
  function roads(big,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();M.rd.forEach(function(r){if(!!r.b===big)path(r.p)});g.stroke()}
  if(s>=.16||left)roads(false,"rgba(255,160,200,.34)",Math.max(1.2,2.4*s));
  roads(true,"rgba(255,140,185,.7)",Math.max(1.8,3.6*s));
  var cl=!left&&sel>=0&&myClues()[sel];
  if(cl&&cl.k==="ring"){g.strokeStyle="rgba(255,215,120,.28)";g.lineWidth=Math.max(3,100*s);g.beginPath();g.arc(sx(cl.x),sy(cl.y),cl.r*s,0,6.2832);g.stroke();
   g.strokeStyle="rgba(255,225,150,.9)";g.lineWidth=1.5;g.setLineDash([4,5]);g.beginPath();g.arc(sx(cl.x),sy(cl.y),cl.r*s,0,6.2832);g.stroke();g.setLineDash([])}
  if(cl&&cl.k==="dir"){var b=cl.b*Math.PI/180,a1=b-.3927,a2=b+.3927;g.fillStyle="rgba(255,215,120,.13)";g.strokeStyle="rgba(255,225,150,.8)";g.lineWidth=1.5;
   g.beginPath();g.moveTo(sx(cl.x),sy(cl.y));g.lineTo(sx(cl.x+Math.sin(a1)*4000),sy(cl.y-Math.cos(a1)*4000));g.lineTo(sx(cl.x+Math.sin(a2)*4000),sy(cl.y-Math.cos(a2)*4000));g.closePath();g.fill();g.stroke()}
  if(cl&&cl.x!=null){g.fillStyle="#ffd978";g.beginPath();g.arc(sx(cl.x),sy(cl.y),5,0,6.2832);g.fill()}
  /* লেবেল */
  var boxes=[],fs=Math.max(10,Math.min(14,9+s*3)),minR=left?1:(s<.15?4:s<.35?3:s<.8?2:1),n=0;
  g.font=fs+"px system-ui,sans-serif";g.textBaseline="middle";g.textAlign="left";g.lineWidth=3;g.lineJoin="round";
  function free2(x,y,w,h){for(var i=0;i<boxes.length;i++){var q=boxes[i];if(x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1])return false}boxes.push([x,y,w,h]);return true}
  function lab(x,y,t,col,dot){if(x<-60||x>W+60||y<-20||y>H+20)return;var w=g.measureText(t).width+(dot?9:4);if(!free2(x-2,y-fs/2,w,fs+2))return;n++;
   if(dot){g.fillStyle="#ff6fa1";g.beginPath();g.arc(x,y,2.4,0,6.2832);g.fill()}
   g.strokeStyle="rgba(20,10,30,.92)";g.strokeText(t,x+(dot?6:0),y);g.fillStyle=col;g.fillText(t,x+(dot?6:0),y)}
  for(var i=0;i<M.poi.length&&n<150;i++){var p=M.poi[i];if(p[4]<minR)continue;lab(sx(p[0]),sy(p[1]),p[2]+" "+p[3],"#ffe9f2",1)}
  if(s>=.35||left)for(var j=0;j<M.rn.length&&n<220;j++){var r=M.rn[j];lab(sx(r[0]),sy(r[1]),r[2],"#ffb3d0",0)}
  if(left){var o=other(),px=sx(o.x),py=sy(o.y);drawAv(g,px,py,18,false);
   g.textAlign="center";g.font="600 13px system-ui,sans-serif";g.strokeStyle="rgba(20,10,30,.92)";g.strokeText("💗 "+pname(),px,py-34);g.fillStyle="#ffd1e3";g.fillText("💗 "+pname(),px,py-34);
   var v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,"rgba(10,4,20,0)");v.addColorStop(1,"rgba(10,4,20,.85)");g.fillStyle=v;g.fillRect(0,0,W,H);
   g.fillStyle="rgba(255,255,255,.92)";g.font="600 13px system-ui,sans-serif";g.fillText("👀 "+B(Math.ceil(left/1000))+" সেকেন্ড",W/2,Math.max(90,H*.12));
   g.fillStyle="rgba(255,120,170,.9)";g.fillRect(0,H-4,W*left/PEEKS,4)}
  else{if(dist(pp,G.T)<=GLOW){var tt=Date.now()/1000,pu=.5+.5*Math.sin(tt*4),gx=sx(G.T[0]),gy=sy(G.T[1]),gr2=Math.max(34,70*s)*(1+.25*pu),gg=g.createRadialGradient(gx,gy,0,gx,gy,gr2);
    gg.addColorStop(0,"rgba(255,236,170,"+(.75+.25*pu)+")");gg.addColorStop(.45,"rgba(255,150,200,"+(.35+.25*pu)+")");gg.addColorStop(1,"rgba(255,120,180,0)");
    g.fillStyle=gg;g.beginPath();g.arc(gx,gy,gr2,0,6.2832);g.fill();
    for(var q=0;q<6;q++){var an=tt*1.2+q*1.0472,rr=gr2*(.55+.25*Math.sin(tt*3+q)),sxx=gx+Math.cos(an)*rr,syy=gy+Math.sin(an)*rr;g.fillStyle="rgba(255,245,200,"+(.5+.5*Math.sin(tt*5+q*2))+")";g.beginPath();g.arc(sxx,syy,2.2,0,6.2832);g.fill()}
    g.font="26px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText("🎁",gx,gy)}
   if(pv&&Math.hypot(pv.x-pp[0],pv.y-pp[1])<=SEE){var o2=other(),fresh=Date.now()-(o2.ts||0)<20000,qx=sx(pv.x),qy=sy(pv.y),off=qx<30||qx>W-30||qy<80||qy>H-130;
    if(off){qx=Math.max(34,Math.min(W-34,qx));qy=Math.max(80,Math.min(H-130,qy))}
    g.save();g.globalAlpha=fresh?1:.45;drawAv(g,qx,qy,off?12:15,false);g.restore();
    g.textAlign="center";g.font="600 12px system-ui,sans-serif";g.strokeStyle="rgba(20,10,30,.92)";var pnm="💗 "+pname()+(fresh?"":" 💤");g.strokeText(pnm,qx,qy-(off?26:30));g.fillStyle="#ffd1e3";g.fillText(pnm,qx,qy-(off?26:30))}
   var mx=sx(pp[0]),my=sy(pp[1]);drawAv(g,mx,my,16,true);
   if(moving&&P){var dx=P.b.x-P.a.x,dy=P.b.y-P.a.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,tx=mx+ux*28,ty=my+uy*28;
    g.fillStyle="#ffd978";g.beginPath();g.moveTo(tx+ux*9,ty+uy*9);g.lineTo(tx-ux*3-uy*7,ty-uy*3+ux*7);g.lineTo(tx-ux*3+uy*7,ty-uy*3-ux*7);g.closePath();g.fill()}
   g.textAlign="center";g.font="600 12px system-ui,sans-serif";g.strokeStyle="rgba(20,10,30,.92)";g.strokeText("আমি",mx,my-32);g.fillStyle="#ffe7a8";g.fillText("আমি",mx,my-32)}}
 function frame(pp){
  if(PK){var left=PK-Date.now();if(left>0){var o=other();render({x:o.x,y:o.y,s:2.6},left,pp);return}PK=0;updateHud()}
  render(cam,0,pp)}
 var hudT=0;
 function loop(ts){raf=0;if(!ov||ov.style.display!=="block")return;ts=ts||performance.now();
  var dt=lastT?Math.min(.05,(ts-lastT)/1000):.016;lastT=ts;
  step(dt);var pp=ppos();
  var po=other();if(!pv)pv={x:po.x,y:po.y};else{var kk=Math.min(1,dt*3);pv.x+=(po.x-pv.x)*kk;pv.y+=(po.y-pv.y)*kk}
  var dpp=Math.hypot(pv.x-pp[0],pv.y-pp[1]);
  if(playing){if(dpp<=SEE&&!seeOn){seeOn=true;msg("💗 "+pname()+" কাছেই আছে! ম্যাপে দেখো",4000);try{if(navigator.vibrate)navigator.vibrate(60)}catch(e){}}else if(dpp>SEE+50)seeOn=false}
  if(!free){var k=Math.min(1,dt*7);cam.x+=(pp[0]-cam.x)*k;cam.y+=(pp[1]-cam.y)*k}
  if(ts-hudT>300){hudT=ts;status()}
  frame(pp);raf=requestAnimationFrame(loop)}

 /* ---------- পুরো স্ক্রিনের ইন্টারফেস ---------- */
 function status(){var km=(mv0*DU+trav)/1000;$("hnst").textContent="🚶 "+B(km.toFixed(1))+" কিমি · 🚀 গতি "+B(lvl+1)+"/৫";$("hnsv").textContent="গতি "+B(lvl+1)}
 function updateHud(){if(!ov||!G)return;status();var m=mine(),pk=$("hnpk");pk.innerHTML="";
  var im=document.querySelector("#avPt img");if(im&&im.src){var i=document.createElement("img");i.src=im.src;i.alt="";pk.appendChild(i)}else pk.textContent="💗";
  pk.appendChild(el("small",null,B(MAXPK-m.pk)));pk.disabled=m.pk>=MAXPK||!!PK;
  var pl=$("hnpl");pl.innerHTML="🌡️<small>"+B(MAXPL-m.pl)+"</small>";pl.disabled=m.pl>=MAXPL||!!PK}
 function renderSheet(){var sh=$("hnsh");if(!shOpen||!G){sh.style.display="none";return}
  var m=mine(),o=other(),tot=m.mv+o.mv,cs=myClues(),ra=reached(myPos()),rb=reached([o.x,o.y]);
  sh.style.display="block";sh.innerHTML="";
  var t=el("div","serif",playing?"🔎 আমার ক্লু":"🔎 আগে ক্লু পড়ে নাও");t.style.cssText="font-size:1.2rem;text-align:center;margin-bottom:6px";sh.appendChild(t);
  if(ra&&rb){var w=el("div",null);w.style.cssText="border:1.5px solid #E0356B;border-radius:16px;padding:12px;margin:8px 0";
   w.appendChild(el("div","serif","🎉 গুপ্তধন মিলেছে! "+G.T[3]+" "+G.T[2]));
   w.appendChild(el("div","hint","মোট হাঁটা "+B(((m.mv+o.mv)*DU/1000).toFixed(1))+" কিমি · দেখা "+B(m.pk+o.pk)+" বার · ঠান্ডা-গরম "+B(m.pl+o.pl)+" বার"));
   if(m.note)w.appendChild(el("div","hint","💌 তোমার চিঠি: "+m.note));if(o.note)w.appendChild(el("div","hint","💌 "+pname()+"র চিঠি: "+o.note));sh.appendChild(w)}
  if(!playing)sh.appendChild(el("p","hint","দুজনের ক্লু আলাদা। কলে কথা বলে মেলাও। ক্লুতে চাপলে ম্যাপে বৃত্ত/দিক দেখাবে (🗺️)।"));
  cs.forEach(function(c,i){var d=el("div","hcl"+(sel===i?" on":""),B(i+1)+". "+c.s+(c.k==="txt"?"":"  🗺️"));
   d.onclick=function(){sel=sel===i?-1:i;if(sel>=0&&cs[sel].x!=null){free=true;cam.x=cs[sel].x;cam.y=cs[sel].y;if(cs[sel].r)cam.s=Math.max(.1,Math.min(.5,300/cs[sel].r))}if(playing||sel>=0){shOpen=false}renderSheet()};sh.appendChild(d)});
  sh.appendChild(el("div","hcl",tot>=UNLOCK?"✨ দুজনের ক্লু: "+G.h:"🔒 দুজনের ক্লু খুলবে দুজনের মোট "+B(UNLOCK*DU/1000)+" কিমি হাঁটার পর (এখন "+B((tot*DU/1000).toFixed(1))+" কিমি)"));
  var ni=document.createElement("input");ni.type="text";ni.maxLength=140;ni.placeholder="গুপ্তধনের ভেতরে রাখার কথা (শেষে ও পড়বে 💌)";ni.value=m.note||"";sh.appendChild(ni);
  var nb=el("button",null,"চিঠিটা রেখে দাও 💌");nb.onclick=function(){var v=ni.value.trim();me=Object.assign({},mine(),{note:v});save({note:v});msg("চিঠিটা গুপ্তধনে রাখা হলো 💌",2500)};sh.appendChild(nb);
  var go=el("button",null,playing?"ম্যাপে ফিরে যাও":"🚀 খেলা শুরু");go.onclick=function(){if(playing){shOpen=false;renderSheet()}else startPlay()};sh.appendChild(go);
  if(!playing){var bk=el("button",null,"← পরে খেলব");bk.onclick=closeOv;sh.appendChild(bk)}}
 function startPlay(){playing=true;shOpen=false;free=false;wasReach=reached(myPos());ov.classList.remove("brief");renderSheet();updateHud();lastKey="";msg("তীর চেপে ধরে এগোও। যত বেশি ধরবে তত দ্রুত। ছাড়লেই থামবে 🧭",4000)}
 var lastKey="";
 function setupOv(){if(ov)return;ov=document.createElement("div");ov.id="hnov";ov.className="brief";
  ov.innerHTML='<canvas id="hnv"></canvas><button class="hb" id="hnx" aria-label="বন্ধ">✕</button><div id="hnst"></div>'+
   '<div id="hncol"><button class="hb" id="hnpk" aria-label="ওকে দেখো"></button><button class="hb" id="hnpl" aria-label="ঠান্ডা-গরম"></button><button class="hb" id="hncl" aria-label="ক্লু">🔎</button><button class="hb" id="hnct" aria-label="আমার দিকে">📍</button></div>'+
   '<div id="hnmsg"></div><div id="hnpad"><span></span><button class="hb pd" data-d="u" aria-label="উপরে">▲</button><span></span><button class="hb pd" data-d="l" aria-label="বামে">◀</button><span></span><button class="hb pd" data-d="r" aria-label="ডানে">▶</button><span></span><button class="hb pd" data-d="d" aria-label="নিচে">▼</button><span></span></div>'+
   '<div id="hnspd"><button class="hb" id="hnsp" aria-label="গতি বাড়াও">＋</button><div id="hnsv"></div><button class="hb" id="hnsm" aria-label="গতি কমাও">－</button></div><div id="hnsh"></div>';
  var s2=document.createElement("style");s2.textContent="#hnov.brief #hnpad,#hnov.brief #hnspd,#hnov.brief #hnpk,#hnov.brief #hnpl{display:none}";document.head.appendChild(s2);
  document.body.appendChild(ov);cv=$("hnv");cx=cv.getContext("2d");
  [].forEach.call(ov.querySelectorAll(".pd"),function(b){var k=b.getAttribute("data-d");
   function dn(e){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}keys[k]=1;free=false;b.classList.add("on")}
   function up(){keys[k]=0;b.classList.remove("on")}
   b.addEventListener("pointerdown",dn);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("contextmenu",function(e){e.preventDefault()})});
  var KM={ArrowUp:"u",w:"u",W:"u",ArrowDown:"d",s:"d",S:"d",ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r"};
  document.addEventListener("keydown",function(e){if(ov.style.display!=="block"||e.target&&e.target.tagName==="INPUT")return;var k=KM[e.key];if(k){keys[k]=1;free=false;e.preventDefault()}});
  document.addEventListener("keyup",function(e){var k=KM[e.key];if(k)keys[k]=0});
  document.addEventListener("visibilitychange",function(){if(document.hidden){keys.u=keys.d=keys.l=keys.r=0;if(playing)flush(true)}});
  $("hnx").onclick=closeOv;$("hnpk").onclick=peek;$("hnpl").onclick=pulse;
  $("hncl").onclick=function(){shOpen=!shOpen;renderSheet()};
  $("hnct").onclick=function(){free=false};
  $("hnsp").onclick=function(){lvl=Math.min(4,lvl+1);status()};$("hnsm").onclick=function(){lvl=Math.max(0,lvl-1);status()};
  var Q={},pd=0,vd=null;
  function d2(){var k=Object.keys(Q);return Math.hypot(Q[k[0]].x-Q[k[1]].x,Q[k[0]].y-Q[k[1]].y)||1}
  cv.addEventListener("pointerdown",function(e){if(PK)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}Q[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(Q).length===2)pd=d2()});
  cv.addEventListener("pointermove",function(e){var p=Q[e.pointerId];if(!p||PK)return;var ids=Object.keys(Q);
   if(ids.length===1){var dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.abs(dx)+Math.abs(dy)>1){free=true;cam.x-=dx/cam.s;cam.y-=dy/cam.s}p.x=e.clientX;p.y=e.clientY}
   else{p.x=e.clientX;p.y=e.clientY;var nd=d2();cam.s=Math.max(.08,Math.min(4,cam.s*nd/pd));pd=nd}});
  function up2(e){delete Q[e.pointerId]}
  cv.addEventListener("pointerup",up2);cv.addEventListener("pointercancel",up2);
  cv.addEventListener("wheel",function(e){e.preventDefault();cam.s=Math.max(.08,Math.min(4,cam.s*(e.deltaY<0?1.15:.87)))},{passive:false})}
 function openOv(){if(!G||!M)return;setupOv();var gr=graph(M);if(!gr.S.length){say("এই এলাকার রাস্তার ডেটা মেলেনি।");return}
  var m=mine(),sp=snap(m.x,m.y);P={a:sp[0],b:sp[1],d:sp[2]};mv0=m.mv;trav=0;hold=0;moving=false;playing=false;PK=0;free=false;shOpen=true;sel=-1;lastKey="";
  keys.u=keys.d=keys.l=keys.r=0;wasReach=false;glowOn=false;var pp=ppos();cam={x:pp[0],y:pp[1],s:.8};
  pv=null;seeOn=false;ov.className="brief";ov.style.display="block";lastT=0;updateHud();renderSheet();if(!raf)raf=requestAnimationFrame(loop)}
 function closeOv(){if(!ov||ov.style.display!=="block")return;if(playing||trav>0)flush(true);playing=false;moving=false;keys.u=keys.d=keys.l=keys.r=0;ov.style.display="none";if(raf){cancelAnimationFrame(raf);raf=0}msg("");panelInfo()}

 /* ---------- প্যানেল ---------- */
 function setupPanel(){if(wired)return;wired=true;
  var ab=$("hna"),ks=Object.keys(AREAS);ks.forEach(function(k){var b=el("button","chip"+(k===areaSel?" on":""),AREAS[k].nm);b.onclick=function(){areaSel=k;[].forEach.call(ab.children,function(c,i){c.className="chip"+(ks[i]===areaSel?" on":"")})};ab.appendChild(b)});
  $("hnn").onclick=newGame;$("hno").onclick=function(){openOv()}}
 function panelInfo(){if(!wired)return;var b=$("hno");b.style.display=G&&M?"block":"none";
  if(G&&M&&!busy){var m=mine(),o=other();say((err?"সমস্যা: "+err+" · ":"")+"চলছে: "+(AREAS[G.a]||AREAS.ru).nm+" · তোমার হাঁটা "+B((m.mv*DU/1000).toFixed(1))+" কিমি, "+pname()+" "+B((o.mv*DU/1000).toFixed(1))+" কিমি")}}
 function newGame(){if(busy||!DB||!WHO)return;var a=AREAS[areaSel];busy=true;$("hnn").disabled=true;say("ম্যাপ আনছি… (প্রথমবার কয়েক সেকেন্ড লাগতে পারে)");
  loadMap(a.k).then(function(m){var g=mk(m,a);if(!g)throw new Error("few");
   return DB.doc("meta/hunt_game").set(g).then(function(){
    return DB.doc("meta/hunt_"+WHO).set({g:g.id,x:g.s[WHO][0],y:g.s[WHO][1],mv:0,pk:0,pl:0,note:(me&&me.note)||""})}).then(function(){
    opening=true;if(typeof logEv==="function")logEv("নতুন গুপ্তধন শিকার শুরু করেছে 🧭","games")})
  }).catch(function(e){say(String(e&&e.message)==="few"?"এই এলাকায় যথেষ্ট নামওয়ালা জায়গা মেলেনি, অন্য এলাকা বেছে দেখো।":"ম্যাপ আনা যায়নি, ইন্টারনেট দেখে আবার চেষ্টা করো।")}).then(function(){busy=false;$("hnn").disabled=false})}
 function gameChanged(){
  if(!G){M=null;if(wired)panelInfo();return}
  A=AREAS[G.a]||AREAS.ru;if(wired)say("ম্যাপ আনছি…");
  loadMap(A.k).then(function(m){M=m;if(wired)say("");lastG=G.id;pulseTxt="";sel=-1;PK=0;panelInfo();if(opening){opening=false;setupPanel();openOv()}}).catch(function(){if(wired)say("এই খেলার ম্যাপ আনা যায়নি, ইন্টারনেট দেখো।")})}
 function updateUI(){panelInfo();if(!ov||ov.style.display!=="block"||!G)return;updateHud();
  var m=mine(),o=other(),ra=reached(myPos()),rb=reached([o.x,o.y]),k=(ra&&rb?1:0)+"|"+(m.mv+o.mv>=UNLOCK?1:0);
  if(k!==lastKey){lastKey=k;if(ra&&rb)shOpen=true;if(shOpen)renderSheet()}
  if(ra&&!rb)msg("📍 তুমি গুপ্তধনের জায়গায়! "+pname()+"-কে ডাকো",6000)}

 var _s=start;
 start=function(){var was=ran;ran=true;_s();if(was)return;
  function fail(e){err=e.code||"error";panelInfo()}
  DB.doc("meta/hunt_game").onSnapshot(function(s){var d=s.data();
   var nw=d&&d.id&&(!G||G.id!==d.id);
   if(nw&&lastG&&d.by===PW&&typeof toast==="function")toast("🧭 "+pname()+" নতুন গুপ্তধন শিকার শুরু করেছে!",function(){var t=document.querySelector('nav button[data-t="games"]');if(t)t.click();cb.click()});
   if(nw&&ov&&ov.style.display==="block")closeOv();
   G=d&&d.id?d:null;if(nw||!G)gameChanged();else updateUI()},fail);
  DB.doc("meta/hunt_"+WHO).onSnapshot(function(s){me=s.data()||null;srvG=me&&me.g||null;if(G)updateUI()},fail);
  DB.doc("meta/hunt_"+PW).onSnapshot(function(s){pt=s.data()||null;if(G)updateUI()},fail)};
})();
