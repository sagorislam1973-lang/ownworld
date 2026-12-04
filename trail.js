/* ===== 🛤️ যাত্রা: অ্যাপ খোলা থাকলে লোকেশন নিজে নিজে রেকর্ড, পরে রিপ্লে ও মোছা =====
   • রেকর্ড: অ্যাপ খোলা থাকলে (কোনো আলাদা অপশন ছাড়া) নতুন জায়গায় ২৫ মিটার সরলে বা ৬০ সেকেন্ড পরপর একটা পয়েন্ট। ফোনে জমে, ৪৫ সেকেন্ড পরপর/বন্ধ করার সময় Firestore-এ যায়।
   • ডেটা: meta/tr_{who}_{YYYYMMDD} = { p:["tসেক(base36),lat×1e5,lng×1e5", …] }   meta/trix = { who:{ YYYYMMDD:{ km, n, t0, t1 } } }
   • দুজনেই দুজনের যাত্রা দেখতে ও মুছতে পারে (দিন / সময়ের অংশ / সব)।
   • রিপ্লে: ১×–৬৪× গতি, স্লাইডার, ট্র্যাকিং বন্ধ থাকার ফাঁক দ্রুত পেরিয়ে যায়।
   • ৫ মিনিটের বেশি এক জায়গায় থাকলে "ছিল" ধরা হয়। সেভ করা জায়গার নাম (meta/places) থাকলে সেই নামেই, সাথে ছোট করে ম্যাপের এলাকার নাম (Nominatim)।
   সীমা: ব্রাউজার ব্যাকগ্রাউন্ডে GPS থামায়, তাই অ্যাপ বন্ধ/লক থাকলে ওই সময়টা ফাঁক হিসেবে দেখায়। */
(function(){
 function $(i){return document.getElementById(i)}
 function b2(n){return String(n).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
 function pad(n){return n<10?"0"+n:""+n}
 function FV(){return firebase.firestore.FieldValue}
 function ME(){return typeof WHO!=="undefined"&&WHO?WHO:""}
 function OT(w){return w==="sagor"?"shima":"sagor"}
 function nmOf(w){return w==="sagor"?"সাগর":"শিমা"}
 function hav(a,b,c,d){var R=6371000,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 function dkey(t){var d=new Date(t);return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())}
 function kDate(k){return new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6,8))}
 function tm(ms){return new Date(ms).toLocaleTimeString("bn-BD",{hour:"numeric",minute:"2-digit"})}
 function dur(ms){var m=Math.round(ms/60000),h=Math.floor(m/60);return h?b2(h)+" ঘ"+(m%60?" "+b2(m%60)+" মি":""):b2(m)+" মি"}
 function fkm(k){return k<1?b2(Math.round(k*100)*10)+" মি":b2(k.toFixed(1))+" কিমি"}
 function enc(p){return Math.round(p[0]/1000).toString(36)+","+Math.round(p[1]*1e5)+","+Math.round(p[2]*1e5)}
 function dec(s){var a=s.split(",");return{t:parseInt(a[0],36)*1000,lat:a[1]/1e5,lng:a[2]/1e5}}
 function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

 /* ---------- রেকর্ডার ---------- */
 var buf=ls("trBuf")||[],last=null,lastFl=ls("trLast"),T0=ls("trT0")||{},wid=null,rec=false,denied=false,flushing=null,ran=false;
 function updInd(){var e=$("trrec");if(e)e.textContent=denied?"লোকেশন বন্ধ, ব্রাউজারে অনুমতি দাও":rec?"● রেকর্ড হচ্ছে":"";var b=$("trbtn");if(b)b.classList.toggle("rec",rec)}
 function onPos(p){var c=p.coords,t=Date.now();rec=true;denied=false;updInd();if(c.accuracy>60)return;
  if(last){var d=hav(last[1],last[2],c.latitude,c.longitude);if(t-last[0]<3000)return;if(d<25&&t-last[0]<60000)return}
  last=[t,c.latitude,c.longitude];buf.push(last);ls("trBuf",buf)}
 function watch(){if(!navigator.geolocation)return;if(wid!=null)try{navigator.geolocation.clearWatch(wid)}catch(e){}
  wid=navigator.geolocation.watchPosition(onPos,function(e){if(e.code===1){denied=true;rec=false;updInd()}},{enableHighAccuracy:true,maximumAge:10000,timeout:25000})}
 function flush(){
  if(flushing)return flushing;if(!buf.length||!window.DB||!ME())return Promise.resolve();
  var take=buf.slice(),by={},w=ME(),prev=lastFl,jobs=[],ix={},t0n={};ix[w]={};
  take.forEach(function(p){var k=dkey(p[0]);(by[k]=by[k]||[]).push(p)});
  Object.keys(by).sort().forEach(function(k){var arr=by[k],km=0;
   arr.forEach(function(p){if(prev&&p[0]-prev[0]<=600000&&p[0]>prev[0]){var d=hav(prev[1],prev[2],p[1],p[2]);if(d/((p[0]-prev[0])/1000)<60)km+=d/1000}prev=p});
   var es=arr.map(enc);for(var i=0;i<es.length;i+=150){var ch=es.slice(i,i+150);jobs.push(DB.doc("meta/tr_"+w+"_"+k).set({p:FV().arrayUnion.apply(FV(),ch)},{merge:true}))}
   var o={km:FV().increment(+km.toFixed(3)),n:FV().increment(arr.length),t1:arr[arr.length-1][0]};if(!T0[k]){o.t0=arr[0][0];t0n[k]=1}ix[w][k]=o});
  jobs.push(DB.doc("meta/trix").set(ix,{merge:true}));
  flushing=Promise.all(jobs).then(function(){buf.splice(0,take.length);ls("trBuf",buf);lastFl=prev;ls("trLast",prev);for(var k in t0n)T0[k]=1;ls("trT0",T0)}).catch(function(){}).then(function(){flushing=null});
  return flushing}
 document.addEventListener("visibilitychange",function(){if(document.hidden)flush();else if(ran)watch()});
 window.addEventListener("pagehide",function(){flush()});
 var _s=start;
 start=function(){var was=ran;ran=true;_s();if(was)return;watch();flush();setInterval(flush,45000)};

 /* ---------- নাম: সেভ করা জায়গা ও ম্যাপের এলাকা ---------- */
 var PLC=[],GC=ls("trGc")||{},gq=[],gb=false;
 function loadPlaces(){return DB.doc("meta/places").get().then(function(s){var p=s.exists&&s.data().p||{};PLC=Object.keys(p).map(function(k){return p[k]}).filter(function(o){return o&&typeof o.lat==="number"})}).catch(function(){})}
 function saved(lat,lng){var b=null,bd=150;PLC.forEach(function(o){var d=hav(lat,lng,o.lat,o.lng);if(d<bd){bd=d;b=o}});return b}
 function area(lat,lng,cb){var k=lat.toFixed(3)+","+lng.toFixed(3);if(GC[k]){cb(GC[k]);return}gq.push([lat,lng,k,cb]);pump()}
 function pump(){if(gb||!gq.length)return;gb=true;var j=gq.shift();
  fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=bn&lat="+j[0]+"&lon="+j[1]).then(function(r){return r.json()}).then(function(d){
   var a=d.address||{},n=[a.road||a.neighbourhood||a.hamlet||a.village,a.suburb||a.city_district||a.town||a.city||a.county].filter(function(x,i,ar){return x&&ar.indexOf(x)===i}).join(", ")||(d.display_name||"").split(",").slice(0,2).join(",");
   if(n){GC[j[2]]=n;ls("trGc",GC);j[3](n)}}).catch(function(){}).then(function(){setTimeout(function(){gb=false;pump()},1150)})}

 /* ---------- বিশ্লেষণ ---------- */
 function analyse(P){
  var C=[],km=0,i,p;
  for(i=0;i<P.length;i++){p=P[i];var q=C[C.length-1];if(q){var dt=(p.t-q.t)/1000,d=hav(q.lat,q.lng,p.lat,p.lng);if(dt<=0)continue;if(d/dt>70)continue;if(dt<=600&&d/dt<60)km+=d/1000}C.push(p)}
  var S=[],a=null;
  function close(){if(a&&a.t1-a.t0>=300000)S.push({lat:a.sl/a.n,lng:a.sg/a.n,t0:a.t0,t1:a.t1})}
  C.forEach(function(p){if(a&&hav(a.lat,a.lng,p.lat,p.lng)<70){a.t1=p.t;a.n++;a.sl+=p.lat;a.sg+=p.lng;return}close();a={lat:p.lat,lng:p.lng,t0:p.t,t1:p.t,n:1,sl:p.lat,sg:p.lng}});close();
  var st=Math.ceil(C.length/700),R=C.filter(function(p,i){return i%st===0||i===C.length-1});
  return{C:C,R:R,S:S,km:km,t0:C.length?C[0].t:0,t1:C.length?C[C.length-1].t:0}}

 /* ---------- UI ---------- */
 var css=document.createElement("style");
 css.textContent="#trov{position:fixed;inset:0;z-index:100;background:#FFE9F2;display:none;flex-direction:column;color:#4A1530}"+
 ".trh{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 4px}.trh b{flex:1;min-width:0;font-size:.8rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#trrec{font-size:.62rem;color:#C2255C}"+
 "#trov button{width:auto;padding:5px 11px;font-size:.72rem;line-height:1.2;border-radius:999px;border:1px solid rgba(224,53,107,.3);background:rgba(255,245,249,.9);color:#4A1530;box-shadow:0 3px 10px -5px rgba(224,53,107,.5)}#trov button.trx{width:34px;height:34px;padding:0;font-size:.95rem;flex:none}#trov button.on{background:#E0356B;color:#fff;border-color:#E0356B}"+
 ".trseg{display:flex;gap:4px;padding:2px 10px}.trdays{display:flex;gap:5px;overflow-x:auto;padding:2px 10px 6px;scrollbar-width:none}.trdays button{flex:none;white-space:nowrap}"+
 "#trmap{flex:1;min-height:180px;position:relative;background:#FFD6E6}#trmap .leaflet-tile-pane{filter:sepia(.35) hue-rotate(-50deg) saturate(1.3) brightness(1.04)}"+
 ".trbt{flex:none;max-height:44vh;overflow-y:auto;background:rgba(255,245,249,.96);border-radius:20px 20px 0 0;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 24px -10px rgba(224,53,107,.5)}"+
 ".trctl{display:flex;align-items:center;gap:8px}.trctl input{flex:1;accent-color:#E0356B;min-width:0}#trtm{font-size:.68rem;min-width:62px;text-align:right}"+
 ".trsm{font-size:.68rem;margin:4px 0 2px;color:#8A4B66;line-height:1.4}.trsp{display:flex;gap:4px;margin-top:6px}"+
 ".trs{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid rgba(224,53,107,.15);cursor:pointer}.trs i{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #E0356B;color:#E0356B;font:600 .62rem sans-serif;display:grid;place-items:center;font-style:normal}"+
 ".trs div{flex:1;min-width:0}.trs b{font-size:.74rem;font-weight:600;display:block}.trs span{font-size:.64rem;color:#8A4B66;display:block;line-height:1.35}.trs em{font-size:.58rem;color:#A6738D;font-style:normal;display:block}"+
 ".trdot{width:16px;height:16px;border-radius:50%;background:#E0356B;border:3px solid #fff;animation:trp 1.6s infinite}@keyframes trp{0%{box-shadow:0 0 0 0 rgba(224,53,107,.6)}100%{box-shadow:0 0 0 16px rgba(224,53,107,0)}}"+
 ".trst{width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #E0356B;color:#E0356B;font:600 11px sans-serif;display:grid;place-items:center}"+
 ".trtip{font-size:10px;padding:1px 6px;border-radius:9px;background:rgba(255,255,255,.94);border:1px solid rgba(224,53,107,.4);color:#4A1530;box-shadow:none}.trtip:before{display:none}"+
 "#trdlg{position:absolute;inset:0;z-index:5;background:rgba(40,10,28,.45);display:none;align-items:flex-end}#trdlg.on{display:flex}#trdlg>div{width:100%;background:#FFF5F9;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px}"+
 "#trdlg p{margin:0;font-size:.72rem;color:#8A4B66}#trdlg input[type=time]{padding:6px 8px;border-radius:10px;border:1px solid rgba(224,53,107,.3);font-size:.8rem;width:auto}#trdlg button.dg{color:#C0143C;border-color:rgba(192,20,60,.4)}"+
 "#trbtn.rec:after{content:'';position:absolute;right:3px;top:3px;width:8px;height:8px;border-radius:50%;background:#e0243f;animation:trp 1.6s infinite}.lsg a{position:relative}";
 document.head.appendChild(css);
 var ov=document.createElement("div");ov.id="trov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","যাত্রার ইতিহাস");
 ov.innerHTML='<div class="trh"><button class="trx" id="trb" aria-label="ফিরে যাও">←</button><b id="trt">যাত্রা</b><span id="trrec"></span><button class="trx" id="trmenu" aria-label="মোছার অপশন">🗑️</button></div>'+
  '<div class="trseg" id="trwho"><button data-w="sagor">সাগর</button><button data-w="shima">শিমা</button></div><div class="trdays" id="trdays"></div><div id="trmap"></div>'+
  '<div class="trbt"><div class="trctl"><button id="trplay" aria-label="চালাও">▶</button><input type="range" id="trsl" min="0" max="1000" value="1000" aria-label="সময়"><span id="trtm">—</span></div><div class="trsp" id="trsp"></div><div class="trsm" id="trsum"></div><div id="trstops"></div></div>'+
  '<div id="trdlg"><div id="trdb"></div></div>';
 document.body.appendChild(ov);
 var SP=[[1,30],[4,120],[16,480],[64,1920]];
 $("trsp").innerHTML=SP.map(function(s){return '<button data-s="'+s[1]+'">'+b2(s[0])+'×</button>'}).join("");
 var lsg=document.querySelector(".lsg");
 if(lsg){var a=document.createElement("a");a.id="trbtn";a.setAttribute("role","button");a.tabIndex=0;a.setAttribute("aria-label","যাত্রার ইতিহাস");a.title="যাত্রা";a.textContent="🛤️";lsg.appendChild(a);
  a.onclick=function(){openTrail(ME()||"sagor")};a.onkeydown=function(e){if(e.key==="Enter")a.click()};updInd()}

 var who="sagor",day="",IX={},map=null,L_=null,lay=null,mk=null,A=null,Tc=0,playing=false,rate=480,rafT=0,lastTs=0,raw=[],loadId=0;
 function loadL(cb){if(window.L){cb(null);return}
  var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
  var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=function(){cb(null)};s.onerror=function(){cb(true)};document.head.appendChild(s)}
 function dayLabel(k){var t=dkey(Date.now()),y=dkey(Date.now()-864e5);if(k===t)return "আজ";if(k===y)return "গতকাল";return kDate(k).toLocaleDateString("bn-BD",{day:"numeric",month:"short"})}
 function daysOf(w){var o=IX[w]||{};return Object.keys(o).filter(function(k){return o[k]&&o[k].n>0}).sort().reverse()}

 function openTrail(w){who=w;ov.style.display="flex";updInd();
  Promise.resolve(w===ME()?flush():null).then(function(){return DB.doc("meta/trix").get()}).then(function(s){IX=s.exists?s.data():{};return loadPlaces()}).then(function(){
   var d=daysOf(who);day=d[0]||"";renderTop();loadDay()}).catch(function(e){$("trsum").textContent="লোড হয়নি: "+((e&&e.code)||"")})}
 function renderTop(){
  $("trt").textContent=nmOf(who)+"র যাত্রা";
  [].forEach.call($("trwho").children,function(b){b.classList.toggle("on",b.dataset.w===who)});
  var d=daysOf(who),h="";d.slice(0,31).forEach(function(k){var o=IX[who][k]||{};h+='<button data-d="'+k+'"'+(k===day?' class="on"':"")+'>'+dayLabel(k)+(o.km?" · "+fkm(o.km):"")+'</button>'});
  $("trdays").innerHTML=h||'<span class="trsm">এখনো কোনো যাত্রা রেকর্ড হয়নি। অ্যাপ খোলা থাকলে নিজে নিজে রেকর্ড হবে।</span>'}
 $("trb").onclick=function(){ov.style.display="none";pause();loadId++};
 $("trwho").onclick=function(e){var b=e.target.closest("button");if(!b||b.dataset.w===who)return;who=b.dataset.w;var d=daysOf(who);day=d[0]||"";renderTop();loadDay()};
 $("trdays").onclick=function(e){var b=e.target.closest("button");if(!b)return;day=b.dataset.d;renderTop();loadDay()};

 /* ---------- দিন লোড ও ম্যাপ ---------- */
 function clearMap(){pause();if(lay){lay.clearLayers()}A=null;$("trstops").innerHTML="";$("trsum").textContent="";$("trtm").textContent="—"}
 function loadDay(){
  var id=++loadId;clearMap();if(!day){return}
  $("trsum").textContent="লোড হচ্ছে…";
  DB.doc("meta/tr_"+who+"_"+day).get().then(function(s){if(id!==loadId)return;
   raw=s.exists?(s.data().p||[]):[];var P=raw.map(dec).sort(function(a,b){return a.t-b.t});
   if(!P.length){$("trsum").textContent="এই দিনে কোনো রেকর্ড নেই";return}
   A=analyse(P);loadL(function(err){if(id!==loadId)return;if(err){$("trsum").textContent="ম্যাপ লোড হয়নি, ইন্টারনেট দেখো";return}draw(id)})
  }).catch(function(e){$("trsum").textContent="লোড হয়নি: "+((e&&e.code)||"")})}
 function ll(p){return[p.lat,p.lng]}
 function draw(id){
  var L=window.L;if(!map){map=L.map("trmap",{zoomControl:false,attributionControl:false});L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19}).addTo(map);L.control.attribution({position:"bottomleft",prefix:false}).addTo(map).addAttribution("© OpenStreetMap");lay=L.layerGroup().addTo(map)}
  lay.clearLayers();setTimeout(function(){map.invalidateSize()},50);
  var R=A.R,pts=R.map(ll);
  L.polyline(pts,{color:"#E0356B",weight:4,opacity:.25,dashArray:"2 8"}).addTo(lay);
  for(var i=0;i<R.length-1;i++)if(R[i+1].t-R[i].t>240000)L.polyline([ll(R[i]),ll(R[i+1])],{color:"#8A7580",weight:2,dashArray:"2 7",opacity:.8}).addTo(lay);
  A.glow=L.polyline([],{color:"#FF6FA3",weight:13,opacity:.35,lineCap:"round"}).addTo(lay);
  A.done=L.polyline([],{color:"#E0356B",weight:4.5,opacity:.95,lineCap:"round"}).addTo(lay);
  L.marker(ll(R[0]),{icon:L.divIcon({className:"",html:'<div class="trst" style="background:#E0356B;color:#fff">▶</div>',iconSize:[20,20],iconAnchor:[10,10]})}).addTo(lay);
  A.mk=L.marker(ll(R[R.length-1]),{icon:L.divIcon({className:"",html:'<div class="trdot"></div>',iconSize:[16,16],iconAnchor:[8,8]}),zIndexOffset:500}).addTo(lay);
  A.S.forEach(function(s,i){var nm=saved(s.lat,s.lng);var m=L.marker([s.lat,s.lng],{icon:L.divIcon({className:"",html:'<div class="trst">'+b2(i+1)+'</div>',iconSize:[20,20],iconAnchor:[10,10]})}).addTo(lay);
   if(A.S.length<=14){m.bindTooltip(nm?(nm.e||"")+" "+nm.n:"…",{permanent:true,direction:"top",offset:[0,-10],className:"trtip"});s.m=m}
   s.nm=nm;m.on("click",function(){seek(s.t0)});
   area(s.lat,s.lng,function(n){s.ar=n;if(id!==loadId)return;if(s.m&&!s.nm)s.m.setTooltipContent(n);rows()})});
  map.fitBounds(L.latLngBounds(pts).pad(.18),{animate:false});
  A.T0=A.t0;A.T1=A.t1;setT(A.T1);rows();
  var mv=A.t1-A.t0,stay=A.S.reduce(function(a,s){return a+(s.t1-s.t0)},0);
  $("trsum").textContent=fkm(A.km)+" · "+tm(A.t0)+" – "+tm(A.t1)+(A.S.length?" · "+b2(A.S.length)+"টা জায়গায় থেমেছে ("+dur(stay)+")":"")}
 function rows(){
  if(!A)return;var h="";
  A.S.forEach(function(s,i){var pv=A.S[i-1],dist=pv?hav(pv.lat,pv.lng,s.lat,s.lng)/1000:0,n=s.nm,t=n?(n.e||"")+" "+n.n:(s.ar||"জায়গা খোঁজা হচ্ছে…");
   h+='<div class="trs" data-i="'+i+'"><i>'+b2(i+1)+'</i><div><b>'+t.replace(/</g,"&lt;")+'</b><span>'+tm(s.t0)+" – "+tm(s.t1)+" · "+dur(s.t1-s.t0)+(pv?" · আগের জায়গা থেকে "+fkm(dist):"")+'</span>'+(n&&s.ar?'<em>'+s.ar.replace(/</g,"&lt;")+'</em>':"")+'</div></div>'});
  $("trstops").innerHTML=h||'<div class="trsm">৫ মিনিটের বেশি কোথাও থামেনি।</div>'}
 $("trstops").onclick=function(e){var r=e.target.closest(".trs");if(!r||!A)return;var s=A.S[+r.dataset.i];seek(s.t0);map.flyTo([s.lat,s.lng],17,{duration:.8})};

 /* ---------- রিপ্লে ---------- */
 function posAt(T){var R=A.R,lo=0,hi=R.length-1;if(T<=R[0].t)return{i:0,p:R[0]};if(T>=R[hi].t)return{i:hi,p:R[hi]};
  while(hi-lo>1){var m=(lo+hi)>>1;if(R[m].t<=T)lo=m;else hi=m}var a=R[lo],b=R[hi],f=(T-a.t)/(b.t-a.t);return{i:lo,p:{lat:a.lat+(b.lat-a.lat)*f,lng:a.lng+(b.lng-a.lng)*f},gap:b.t-a.t>240000}}
 function setT(T){if(!A)return;Tc=Math.max(A.T0,Math.min(A.T1,T));var q=posAt(Tc),pts=A.R.slice(0,q.i+1).map(ll);pts.push(ll(q.p));
  A.done.setLatLngs(pts);A.glow.setLatLngs(pts);A.mk.setLatLng(ll(q.p));$("trsl").value=A.T1>A.T0?Math.round((Tc-A.T0)/(A.T1-A.T0)*1000):1000;$("trtm").textContent=tm(Tc);
  if(playing&&!map.getBounds().pad(-.15).contains(ll(q.p)))map.panTo(ll(q.p),{animate:true,duration:.5});return q}
 function seek(T){pause();setT(T)}
 function pause(){playing=false;cancelAnimationFrame(rafT);var b=$("trplay");if(b)b.textContent="▶"}
 function tick(ts){if(!playing)return;var dt=Math.min(.1,(ts-lastTs)/1000);lastTs=ts;var q=posAt(Tc);setT(Tc+dt*rate*(q.gap?30:1)*1000);if(Tc>=A.T1){pause();return}rafT=requestAnimationFrame(tick)}
 $("trplay").onclick=function(){if(!A)return;if(playing){pause();return}if(Tc>=A.T1-500)setT(A.T0);playing=true;$("trplay").textContent="⏸";lastTs=performance.now();rafT=requestAnimationFrame(tick)};
 $("trsl").oninput=function(){if(!A)return;pause();setT(A.T0+(A.T1-A.T0)*(+this.value)/1000)};
 $("trsp").onclick=function(e){var b=e.target.closest("button");if(!b)return;rate=+b.dataset.s;[].forEach.call($("trsp").children,function(x){x.classList.toggle("on",x===b)})};
 $("trsp").children[2].classList.add("on");

 /* ---------- মোছা (দুজনেই দুজনের যেকোনোটা মুছতে পারে) ---------- */
 function dlg(html){$("trdb").innerHTML=html;$("trdlg").classList.add("on")}
 function dclose(){$("trdlg").classList.remove("on")}
 $("trdlg").onclick=function(e){if(e.target===this)dclose()};
 function ixDel(w,k){var u={};u[w+"."+k]=FV().delete();return DB.doc("meta/trix").update(u).catch(function(){})}
 function delDay(w,k){return DB.doc("meta/tr_"+w+"_"+k).delete().then(function(){return ixDel(w,k)}).then(function(){if(w===ME()){buf=buf.filter(function(p){return dkey(p[0])!==k});ls("trBuf",buf)}delete (IX[w]||{})[k]})}
 $("trmenu").onclick=function(){
  var nm=nmOf(who);
  dlg('<p>'+nm+'র যাত্রা মুছবে? (দুজনেই মুছতে পারে, ফেরানো যাবে না)</p>'+
   '<button class="dg" id="dd1"'+(day?"":" disabled")+'>🗑️ এই দিনটা ('+(day?dayLabel(day):"—")+') মুছো</button>'+
   '<button class="dg" id="dd2"'+(day?"":" disabled")+'>✂️ এই দিনের একটা সময়ের অংশ মুছো</button>'+
   '<button class="dg" id="dd3">🗑️ '+nm+'র সব ইতিহাস মুছো</button><button id="dd0">থাক</button>');
  $("dd0").onclick=dclose;
  $("dd1").onclick=function(){if(!confirm(dayLabel(day)+"-র যাত্রা মুছে ফেলবে?"))return;delDay(who,day).then(function(){dclose();var d=daysOf(who);day=d[0]||"";renderTop();loadDay()})};
  $("dd3").onclick=function(){if(!confirm(nm+"র সব যাত্রা মুছে ফেলবে? ফেরানো যাবে না।"))return;var ks=Object.keys(IX[who]||{});
   Promise.all(ks.map(function(k){return DB.doc("meta/tr_"+who+"_"+k).delete()})).then(function(){var u={};u[who]=FV().delete();return DB.doc("meta/trix").update(u).catch(function(){})}).then(function(){if(who===ME()){buf=[];ls("trBuf",buf)}IX[who]={};dclose();day="";renderTop();loadDay()})};
  $("dd2").onclick=function(){if(!A)return;
   function hm(ms){var d=new Date(ms);return pad(d.getHours())+":"+pad(d.getMinutes())}
   dlg('<p>কোন সময় থেকে কোন সময় পর্যন্ত মুছবে? ('+dayLabel(day)+')</p><div style="display:flex;gap:8px;align-items:center"><input type="time" id="rf" value="'+hm(A.t0)+'"><span>থেকে</span><input type="time" id="rt" value="'+hm(A.t1)+'"><span>পর্যন্ত</span></div><button class="dg" id="rgo">🗑️ এই অংশ মুছো</button><button id="rno">থাক</button>');
   $("rno").onclick=dclose;
   $("rgo").onclick=function(){var b=kDate(day),f=$("rf").value.split(":"),t=$("rt").value.split(":"),
    from=new Date(b.getFullYear(),b.getMonth(),b.getDate(),+f[0],+f[1]).getTime(),to=new Date(b.getFullYear(),b.getMonth(),b.getDate(),+t[0],+t[1],59).getTime();
    if(!(to>from)){alert("শেষের সময় শুরুর পরে দাও।");return}
    var keep=raw.filter(function(s){var x=dec(s).t;return x<from||x>to});
    if(keep.length===raw.length){dclose();return}
    if(!confirm(tm(from)+" থেকে "+tm(to)+" পর্যন্ত অংশ মুছে ফেলবে?"))return;
    var job;
    if(!keep.length)job=delDay(who,day);
    else{var K=analyse(keep.map(dec).sort(function(a,b){return a.t-b.t})),o={};o[who]={};o[who][day]={km:+K.km.toFixed(3),n:keep.length,t0:K.t0,t1:K.t1};
     job=DB.doc("meta/tr_"+who+"_"+day).set({p:keep}).then(function(){return DB.doc("meta/trix").set(o,{merge:true})}).then(function(){IX[who]=IX[who]||{};IX[who][day]={km:K.km,n:keep.length,t0:K.t0,t1:K.t1}})}
    if(who===ME()){buf=buf.filter(function(p){return p[0]<from||p[0]>to});ls("trBuf",buf)}
    job.then(function(){dclose();var d=daysOf(who);if(d.indexOf(day)<0)day=d[0]||"";renderTop();loadDay()}).catch(function(e){alert("সমস্যা: "+((e&&e.code)||""))})}}};
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ov.style.display==="flex"){if($("trdlg").classList.contains("on"))dclose();else $("trb").click()}});
})();
