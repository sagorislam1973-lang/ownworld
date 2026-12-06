/* ===== 🧭 গুপ্তধন শিকার: চেনা এলাকার আসল ম্যাপে (OpenStreetMap, ফ্রি) দুজনের ধাঁধা-খেলা =====
   • আসল GPS লাগে না: দুজনের অবতার ম্যাপে হাঁটে (প্রতি পদক্ষেপে সর্বোচ্চ ৫০০ মি)। ওর জায়গা দেখা যায় না।
   • ক্লু ভাগ করা: একজনের কাছে অর্ধেক, আরেকজনের কাছে বাকিটা। কলে কথা বলে মেলাতে হয়।
   • “ওকে দেখো”: ১০ সেকেন্ড অতি-জুমে ওর আশেপাশের শুধু আসল লেবেল দেখায় (খেলায় ৩ বার)। তারপর জুম আউট করে খুঁজতে হয়।
   • “ঠান্ডা-গরম”: গুপ্তধন কত দূরে তার আন্দাজ (৫ বার)। দুজনেই গুপ্তধনের ৮০ মিটারের মধ্যে পৌঁছালে খেলা জেতা।
   • ডেটা: Overpass API (কোনো key লাগে না), প্রথমবার ইন্টারনেট থেকে এনে ফোনের IndexedDB-তে ৪৫ দিন রাখে।
   • Firestore: meta/hunt_game (খেলার সেটআপ) আর meta/hunt_{who} (প্রত্যেকের অবস্থান/পদক্ষেপ/চিঠি; প্রত্যেকে শুধু নিজেরটায় লেখে)।
   সীমাবদ্ধতা: গুপ্তধনের জায়গা প্রযুক্তিগতভাবে ডেভেলপার টুলে দেখা সম্ভব (UI দেখায় না), কুইজের মতোই। */
(function(){
 var gm=document.getElementById("gm"),gsec=document.getElementById("games");
 if(!gm||!gsec||!window.LV||!LV.panelChip||typeof document.createElement("canvas").getContext!=="function")return;
 function $(i){return document.getElementById(i)}
 function el(t,c,x){var d=document.createElement(t);if(c)d.className=c;if(x!=null)d.textContent=x;return d}
 function B(n){return String(n).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
 var AREAS={
  ru:{k:"ru",nm:"🎓 রাজশাহী বিশ্ববিদ্যালয়",lat:24.3661,lon:88.6275,R:1700,svc:1},
  city:{k:"city",nm:"🏙️ রাজশাহী শহর",lat:24.3745,lon:88.6042,R:2600,svc:0}};
 var TTL=45*864e5,STEP=500,NEAR=80,MAXPK=3,MAXPL=5,UNLOCK=15,PEEKS=10000;
 var A=null,M=null,G=null,me=null,pt=null,cv=null,cx=null,cam={x:0,y:0,s:.35},sel=-1,PK=0,raf=0,busy=false,lastG=null,srvG=null,ran=false,areaSel="ru",pulseTxt="",err="";
 var WIND=["উত্তর","উত্তর-পূর্ব","পূর্ব","দক্ষিণ-পূর্ব","দক্ষিণ","দক্ষিণ-পশ্চিম","পশ্চিম","উত্তর-পশ্চিম"];
 var CAT={"🎓":"শিক্ষা প্রতিষ্ঠান","🏥":"চিকিৎসা","🚉":"স্টেশন","🕌":"ধর্মীয় স্থান","🛐":"ধর্মীয় স্থান","🏫":"স্কুল/কলেজ","🛒":"বাজার","📚":"লাইব্রেরি","🏦":"ব্যাংক","☕":"খাবার/চায়ের জায়গা","💊":"ফার্মেসি","📍":"সাধারণ একটা জায়গা","🛏️":"থাকার জায়গা","🏞️":"দর্শনীয় জায়গা","🌳":"পার্ক/মাঠ","🛍️":"দোকান","🏘️":"পাড়া/এলাকা","🏛️":"বড় ভবন/হল"};
 function pname(){return(typeof PW!=="undefined"&&PW&&typeof PN!=="undefined"&&PN&&PN[PW])?PN[PW]:"ও"}

 var st=document.createElement("style");
 st.textContent="#hnt canvas{width:100%;height:56vh;max-height:520px;min-height:300px;border-radius:16px;touch-action:none;display:block;background:#1a1024}"+
  "#hnt .hcl{border-top:1px solid var(--line);padding:9px 2px;font-size:.97rem;cursor:pointer}#hnt .hcl.on{color:var(--rose);font-weight:600}"+
  "#hnt input{width:100%;margin:6px 0}";
 document.head.appendChild(st);

 var pn=el("div","panel card");pn.id="hnt";
 pn.innerHTML='<div class="serif" style="font-size:1.2rem;text-align:center">🧭 গুপ্তধন শিকার</div>'+
  '<p class="hint" style="text-align:center;margin:2px 0 8px">চেনা এলাকার আসল ম্যাপ। দুজন দুই মাথা থেকে শুরু, ক্লু মিলিয়ে গুপ্তধন বের করো, তারপর দুজনেই সেখানে পৌঁছাও।</p>'+
  '<div class="chips" id="hna"></div><button id="hnn" style="width:100%;margin:6px 0">নতুন খেলা শুরু 🧭</button><p class="note" id="hns"></p>'+
  '<div id="hng" style="display:none"><canvas id="hnv"></canvas><div class="chips" id="hnb" style="margin-top:8px"></div>'+
  '<p class="note" id="hnp"></p><div id="hnc"></div><div id="hnr"></div>'+
  '<input type="text" id="hni" maxlength="140" placeholder="গুপ্তধনের ভেতরে রাখার কথা (শেষে ও পড়বে 💌)"><button id="hnk" style="width:100%">রেখে দাও 💌</button></div>';
 var cb=LV.panelChip(gm,gsec,"🧭 গুপ্তধন শিকার",pn,function(){setup();refresh()});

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
  var P=m.poi.filter(function(p){return p[4]>=2});if(P.length<12)P=m.poi;if(P.length<10)return null;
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

 /* ---------- অবস্থা ---------- */
 function cur(d,w){return d&&d.g===G.id?d:{g:G.id,x:G.s[w][0],y:G.s[w][1],mv:0,pk:0,pl:0,note:(d&&d.note)||""}}
 function mine(){return cur(me,WHO)}function other(){return cur(pt,PW)}
 function myClues(){return(G&&G.c&&G.c[WHO])||[]}
 function save(p){if(!DB||!WHO||!G)return;var full=srvG!==G.id,d=full?Object.assign({},cur(me,WHO),p):p;
  DB.doc("meta/hunt_"+WHO).set(Object.assign({},d,{g:G.id}),{merge:!full}).catch(function(e){err=e.code||"error";updateUI()})}
 function reached(p){return dist([p.x,p.y],G.T)<=NEAR}
 function say(t){$("hns").textContent=t}

 function moveTo(wx,wy){if(!G||PK)return;var m=mine(),dx=wx-m.x,dy=wy-m.y,d=Math.hypot(dx,dy);if(d<8)return;
  if(d>STEP){dx*=STEP/d;dy*=STEP/d}
  var R=A.R,nx=Math.max(-R,Math.min(R,m.x+dx)),ny=Math.max(-R,Math.min(R,m.y+dy));
  me=Object.assign({},m,{x:+nx.toFixed(1),y:+ny.toFixed(1),mv:m.mv+1});pulseTxt="";
  save({x:me.x,y:me.y,mv:me.mv});refresh()}
 function peek(){if(!G||PK)return;var m=mine();if(m.pk>=MAXPK)return;me=Object.assign({},m,{pk:m.pk+1});save({pk:me.pk});
  PK=Date.now()+PEEKS;updateUI();draw()}
 function pulse(){if(!G||PK)return;var m=mine();if(m.pl>=MAXPL)return;me=Object.assign({},m,{pl:m.pl+1});save({pl:me.pl});
  var d=dist([m.x,m.y],G.T);pulseTxt=d<=NEAR?"🎯 একদম জায়গায়!":d<=250?"🔥 আগুন! খুব কাছে":d<=600?"♨️ গরম":d<=1200?"🌤️ উষ্ণ":d<=2000?"❄️ ঠান্ডা":"🧊 বরফ-ঠান্ডা";
  updateUI()}

 /* ---------- আঁকা ---------- */
 function render(c,left){
  var W=cv.clientWidth,H=cv.clientHeight,dp=window.devicePixelRatio||1,g=cx;
  if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp)}
  g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#1a1024";g.fillRect(0,0,W,H);
  var s=c.s,ox=W/2-c.x*s,oy=H/2-c.y*s;
  function sx(x){return x*s+ox}function sy(y){return y*s+oy}
  function path(a){g.moveTo(sx(a[0]),sy(a[1]));for(var i=2;i<a.length;i+=2)g.lineTo(sx(a[i]),sy(a[i+1]))}
  g.lineCap="round";g.lineJoin="round";
  g.strokeStyle="rgba(110,170,230,.55)";g.lineWidth=Math.max(1.5,3*s);g.beginPath();M.wt.forEach(path);g.stroke();
  function roads(big,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();M.rd.forEach(function(r){if(!!r.b===big)path(r.p)});g.stroke()}
  if(s>=.16||left)roads(false,"rgba(255,160,200,.30)",Math.max(1,1.6*s));
  roads(true,"rgba(255,140,185,.65)",Math.max(1.5,3*s));
  var cl=!left&&sel>=0&&myClues()[sel];
  if(cl&&cl.k==="ring"){g.strokeStyle="rgba(255,215,120,.28)";g.lineWidth=Math.max(3,100*s);g.beginPath();g.arc(sx(cl.x),sy(cl.y),cl.r*s,0,6.2832);g.stroke();
   g.strokeStyle="rgba(255,225,150,.9)";g.lineWidth=1.5;g.setLineDash([4,5]);g.beginPath();g.arc(sx(cl.x),sy(cl.y),cl.r*s,0,6.2832);g.stroke();g.setLineDash([])}
  if(cl&&cl.k==="dir"){var b=cl.b*Math.PI/180,a1=b-.3927,a2=b+.3927;g.fillStyle="rgba(255,215,120,.13)";g.strokeStyle="rgba(255,225,150,.8)";g.lineWidth=1.5;
   g.beginPath();g.moveTo(sx(cl.x),sy(cl.y));g.lineTo(sx(cl.x+Math.sin(a1)*4000),sy(cl.y-Math.cos(a1)*4000));g.lineTo(sx(cl.x+Math.sin(a2)*4000),sy(cl.y-Math.cos(a2)*4000));g.closePath();g.fill();g.stroke()}
  if(cl&&cl.x!=null){g.fillStyle="#ffd978";g.beginPath();g.arc(sx(cl.x),sy(cl.y),5,0,6.2832);g.fill()}
  var m=mine();
  if(!left){g.strokeStyle="rgba(255,255,255,.2)";g.lineWidth=1;g.setLineDash([3,6]);g.beginPath();g.arc(sx(m.x),sy(m.y),STEP*s,0,6.2832);g.stroke();g.setLineDash([])}
  /* লেবেল */
  var boxes=[],fs=Math.max(10,Math.min(14,9+s*3)),minR=left?1:(s<.15?4:s<.35?3:s<.8?2:1),n=0;
  g.font=fs+"px system-ui,sans-serif";g.textBaseline="middle";g.textAlign="left";g.lineWidth=3;g.lineJoin="round";
  function free(x,y,w,h){for(var i=0;i<boxes.length;i++){var q=boxes[i];if(x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1])return false}boxes.push([x,y,w,h]);return true}
  function lab(x,y,t,col,dot){if(x<-60||x>W+60||y<-20||y>H+20)return;var w=g.measureText(t).width+(dot?9:4);if(!free(x-2,y-fs/2,w,fs+2))return;n++;
   if(dot){g.fillStyle="#ff6fa1";g.beginPath();g.arc(x,y,2.4,0,6.2832);g.fill()}
   g.strokeStyle="rgba(20,10,30,.92)";g.strokeText(t,x+(dot?6:0),y);g.fillStyle=col;g.fillText(t,x+(dot?6:0),y)}
  for(var i=0;i<M.poi.length&&n<150;i++){var p=M.poi[i];if(p[4]<minR)continue;lab(sx(p[0]),sy(p[1]),p[2]+" "+p[3],"#ffe9f2",1)}
  if(s>=.35||left)for(var j=0;j<M.rn.length&&n<220;j++){var r=M.rn[j];lab(sx(r[0]),sy(r[1]),r[2],"#ffb3d0",0)}
  if(left){var o=other(),px=sx(o.x),py=sy(o.y),gr=g.createRadialGradient(px,py,0,px,py,16);gr.addColorStop(0,"rgba(255,120,170,.95)");gr.addColorStop(1,"rgba(255,120,170,0)");
   g.fillStyle=gr;g.beginPath();g.arc(px,py,16,0,6.2832);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(px,py,4,0,6.2832);g.fill();
   g.textAlign="center";g.font="600 13px system-ui,sans-serif";g.strokeText("💗 "+pname(),px,py-20);g.fillStyle="#ffd1e3";g.fillText("💗 "+pname(),px,py-20);
   var v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,"rgba(10,4,20,0)");v.addColorStop(1,"rgba(10,4,20,.85)");g.fillStyle=v;g.fillRect(0,0,W,H);
   g.fillStyle="rgba(255,255,255,.9)";g.font="600 13px system-ui,sans-serif";g.fillText("👀 "+B(Math.ceil(left/1000))+" সেকেন্ড",W/2,16);
   g.fillStyle="rgba(255,120,170,.9)";g.fillRect(0,H-4,W*left/PEEKS,4)}
  else{var mx=sx(m.x),my=sy(m.y),g2=g.createRadialGradient(mx,my,0,mx,my,14);g2.addColorStop(0,"rgba(255,217,120,.95)");g2.addColorStop(1,"rgba(255,217,120,0)");
   g.fillStyle=g2;g.beginPath();g.arc(mx,my,14,0,6.2832);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(mx,my,3.5,0,6.2832);g.fill();
   g.textAlign="center";g.font="600 12px system-ui,sans-serif";g.strokeStyle="rgba(20,10,30,.92)";g.strokeText("আমি",mx,my-17);g.fillStyle="#ffe7a8";g.fillText("আমি",mx,my-17)}}
 function frame(){if(!cv||!M||!G||!cv.clientWidth)return;
  if(PK){var left=PK-Date.now();if(left>0){var o=other();render({x:o.x,y:o.y,s:2.6},left);draw();return}PK=0;updateUI()}
  render(cam,0)}
 function draw(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;frame()})}

 /* ---------- UI ---------- */
 var wired=false;
 function setup(){if(wired)return;wired=true;cv=$("hnv");cx=cv.getContext("2d");
  var ab=$("hna");Object.keys(AREAS).forEach(function(k){var b=el("button","chip"+(k===areaSel?" on":""),AREAS[k].nm);b.onclick=function(){areaSel=k;Array.prototype.forEach.call(ab.children,function(c,i){c.className="chip"+(Object.keys(AREAS)[i]===areaSel?" on":"")})};ab.appendChild(b)});
  $("hnn").onclick=newGame;
  $("hnk").onclick=function(){if(!G)return;var v=$("hni").value.trim();me=Object.assign({},mine(),{note:v});save({note:v});say("চিঠিটা গুপ্তধনে রাখা হয়েছে 💌");updateUI()};
  var P={},tap=null,pd=0;
  function d2(){var k=Object.keys(P);return Math.hypot(P[k[0]].x-P[k[1]].x,P[k[0]].y-P[k[1]].y)||1}
  cv.addEventListener("pointerdown",function(e){if(PK)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}P[e.pointerId]={x:e.clientX,y:e.clientY};
   if(Object.keys(P).length===1)tap={t:Date.now(),mv:0};else{tap=null;pd=d2()}});
  cv.addEventListener("pointermove",function(e){var p=P[e.pointerId];if(!p||PK)return;var ids=Object.keys(P);
   if(ids.length===1){var dx=e.clientX-p.x,dy=e.clientY-p.y;cam.x-=dx/cam.s;cam.y-=dy/cam.s;if(tap)tap.mv+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY}
   else{p.x=e.clientX;p.y=e.clientY;var nd=d2();cam.s=Math.max(.08,Math.min(4,cam.s*nd/pd));pd=nd}draw()});
  function up(e){var p=P[e.pointerId];if(!p)return;
   if(tap&&tap.mv<8&&Date.now()-tap.t<400&&!PK){var r=cv.getBoundingClientRect();moveTo(cam.x+(e.clientX-r.left-r.width/2)/cam.s,cam.y+(e.clientY-r.top-r.height/2)/cam.s)}
   delete P[e.pointerId];tap=null}
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",function(e){e.preventDefault();cam.s=Math.max(.08,Math.min(4,cam.s*(e.deltaY<0?1.15:.87)));draw()},{passive:false});
  window.addEventListener("resize",draw)}

 function newGame(){if(busy||!DB||!WHO)return;var a=AREAS[areaSel];busy=true;$("hnn").disabled=true;say("ম্যাপ আনছি… (প্রথমবার কয়েক সেকেন্ড লাগতে পারে)");
  loadMap(a.k).then(function(m){var g=mk(m,a);if(!g)throw new Error("few");
   return DB.doc("meta/hunt_game").set(g).then(function(){
    return DB.doc("meta/hunt_"+WHO).set({g:g.id,x:g.s[WHO][0],y:g.s[WHO][1],mv:0,pk:0,pl:0,note:(me&&me.note)||""})}).then(function(){
    pulseTxt="";sel=-1;say("");if(typeof logEv==="function")logEv("নতুন গুপ্তধন শিকার শুরু করেছে 🧭","games")})
  }).catch(function(e){say(String(e&&e.message)==="few"?"এই এলাকায় যথেষ্ট নামওয়ালা জায়গা মেলেনি, অন্য এলাকা বেছে দেখো।":"ম্যাপ আনা যায়নি, ইন্টারনেট দেখে আবার চেষ্টা করো।")}).then(function(){busy=false;$("hnn").disabled=false})}

 function gameChanged(){
  if(!G){$("hng").style.display="none";return}
  A=AREAS[G.a]||AREAS.ru;say("ম্যাপ আনছি…");
  loadMap(A.k).then(function(m){M=m;say("");var first=lastG!==G.id;
   if(first){lastG=G.id;sel=-1;PK=0;pulseTxt="";var c=mine();cam={x:c.x,y:c.y,s:.4}}
   $("hng").style.display="block";setup();refresh()}).catch(function(){say("এই খেলার ম্যাপ আনা যায়নি, ইন্টারনেট দেখো।")})}

 function updateUI(){
  if(!G||!M||!wired)return;
  var m=mine(),o=other(),tot=m.mv+o.mv,ra=reached(m),rb=reached(o);
  var bx=$("hnb");bx.innerHTML="";
  var b1=el("button","chip","👀 "+pname()+"-কে দেখো ("+B(MAXPK-m.pk)+" বাকি)");b1.disabled=m.pk>=MAXPK||!!PK;b1.onclick=peek;bx.appendChild(b1);
  var b2=el("button","chip","🌡️ ঠান্ডা-গরম ("+B(MAXPL-m.pl)+" বাকি)");b2.disabled=m.pl>=MAXPL||!!PK;b2.onclick=pulse;bx.appendChild(b2);
  var cc=el("button","chip","📍 আমার দিকে");cc.onclick=function(){cam.x=m.x;cam.y=m.y;draw()};bx.appendChild(cc);
  $("hnp").textContent=err?"সমস্যা: "+err:(pulseTxt||("পদক্ষেপ: তুমি "+B(m.mv)+" · "+pname()+" "+B(o.mv)+" · ম্যাপে ছুঁয়ে হাঁটো (সর্বোচ্চ "+B(STEP)+" মি), টেনে সরাও, চিমটি কেটে জুম।"));
  var cl=$("hnc");cl.innerHTML="";var cs=myClues();
  cl.appendChild(el("div","serif","🔎 আমার ক্লু"));
  cs.forEach(function(c,i){var d=el("div","hcl"+(sel===i?" on":""),(i+1<=9?B(i+1):"")+". "+c.s+(c.k==="txt"?"":"  🗺️"));d.onclick=function(){sel=sel===i?-1:i;if(sel>=0&&cs[sel].x!=null){cam.x=cs[sel].x;cam.y=cs[sel].y;if(cs[sel].r)cam.s=Math.min(cam.s,Math.max(.1,Math.min(.5,300/cs[sel].r)))}updateUI();draw()};cl.appendChild(d)});
  var sh=el("div","hcl",tot>=UNLOCK?"✨ দুজনের ক্লু: "+G.h:"🔒 দুজনের ক্লু খুলবে দুজনের মোট "+B(UNLOCK)+" পদক্ষেপের পর (এখন "+B(tot)+")");cl.appendChild(sh);
  var r=$("hnr");r.innerHTML="";
  if(ra&&rb){var w=el("div","card");w.style.cssText="margin:10px 0;border:1.5px solid var(--rose)";
   w.appendChild(el("div","serif","🎉 গুপ্তধন মিলেছে! "+G.T[3]+" "+G.T[2]));
   w.appendChild(el("div","hint","মোট পদক্ষেপ "+B(tot)+" · দেখা "+B(m.pk+o.pk)+" বার · ঠান্ডা-গরম "+B(m.pl+o.pl)+" বার"));
   if(m.note)w.appendChild(el("div","hint","💌 তোমার চিঠি: "+m.note));if(o.note)w.appendChild(el("div","hint","💌 "+pname()+"র চিঠি: "+o.note));r.appendChild(w)}
  else if(ra){var w2=el("div","card");w2.style.cssText="margin:10px 0;border:1.5px solid var(--rose)";w2.appendChild(el("div","serif","📍 তুমি গুপ্তধনের জায়গায় পৌঁছে গেছো: "+G.T[3]+" "+G.T[2]));w2.appendChild(el("div","hint",pname()+"-কে ডেকে আনো, দুজনকে একসাথে পৌঁছাতে হবে!"));r.appendChild(w2)}
  var ni=$("hni");if(document.activeElement!==ni&&ni.value!==(m.note||""))ni.value=m.note||""}
 function refresh(){updateUI();draw()}
 function vis(){return pn.offsetParent!==null}

 var _s=start;
 start=function(){var was=ran;ran=true;_s();if(was)return;
  function fail(e){err=e.code||"error";if(vis())updateUI()}
  DB.doc("meta/hunt_game").onSnapshot(function(s){var d=s.data();
   var nw=d&&d.id&&(!G||G.id!==d.id);
   if(nw&&lastG&&d.by===PW&&typeof toast==="function")toast("🧭 "+pname()+" নতুন গুপ্তধন শিকার শুরু করেছে!",function(){var t=document.querySelector('nav button[data-t="games"]');if(t)t.click();cb.click()});
   G=d&&d.id?d:null;if(nw||!G)gameChanged();else if(vis())refresh()},fail);
  DB.doc("meta/hunt_"+WHO).onSnapshot(function(s){me=s.data()||null;srvG=me&&me.g||null;if(G&&vis())refresh()},fail);
  DB.doc("meta/hunt_"+PW).onSnapshot(function(s){pt=s.data()||null;if(G&&vis())refresh()},fail)};
})();
