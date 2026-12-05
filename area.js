/* ===== 🏘️ এলাকার ম্যাপ: ওর/আমার বাসার চারপাশ ও ভার্সিটি, আমাদের গোলাপি ডটেড থিমে আঁকা =====
   ডেটা: OpenStreetMap (Overpass API, ফ্রি, কোনো key লাগে না)। গুগল ম্যাপের ডেটা এখানে ব্যবহার হয় না।
   • প্রথমবার ফোন ইন্টারনেট থেকে এলাকার রাস্তা/বাড়ি/ভার্সিটি আনে, তারপর ফোনের IndexedDB-তে রাখে (৪৫ দিন)।
   • ক্যানভাসে নিজেদের স্টাইলে আঁকা: রাস্তা = গোলাপি আলোর রেখা, বাড়ি = গোলাপি ব্লক, ভার্সিটি = সোনালি এলাকা।
   • খোলার সময় ক্যামেরা ধীরে নামে আর পিন থেকে এলাকা ছড়িয়ে আঁকা হয়। টানা/পিঞ্চ, ৪০০ মি/৮০০ মি/১.৪ কিমি, ঝাপসা মোড, PNG সেভ। */
(function(){
 var BT=document.getElementById("locex");if(!BT||typeof document.createElement("canvas").getContext!=="function")return;
 function $(i){return document.getElementById(i)}
 function b2(n){return String(n).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
 var HOME={sagor:{lat:24.376448,lon:88.639428,nm:"সাগর"},shima:{lat:24.176921,lon:89.591369,nm:"শিমা"}};
 var UNI={sagor:{rx:"Rajshahi University|University of Rajshahi|রাজশাহী বিশ্ববিদ্যালয়",nm:"রাজশাহী বিশ্ববিদ্যালয়"},shima:{rx:"Rabindra|রবীন্দ্র",nm:"রবীন্দ্র বিশ্ববিদ্যালয়, বাংলাদেশ",lat:24.1750918,lon:89.5933476,r:330}};
 var R=1500,RADS=[[400,"৪০০ মি"],[800,"৮০০ মি"],[1400,"১.৪ কিমি"]],TTL=45*864e5;
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

 //CORE-START
 function xyOf(M,lat,lon){return[(lon-M.lon)*111320*Math.cos(M.lat*Math.PI/180),(M.lat-lat)*110574]}
 function poiK(t){var a=t.amenity,s=t.shop,tr=t.tourism;
  if(a==="university"||a==="college")return["🎓",5];
  if(a==="hospital"||a==="clinic")return["🏥",4];
  if(t.railway==="station"||t.railway==="halt")return["🚉",4];
  if(a==="place_of_worship")return[(!t.religion||t.religion==="muslim")?"🕌":"🛐",3];
  if(a==="school")return["🏫",3];if(a==="marketplace")return["🛒",3];
  if(tr==="hotel"||tr==="hostel"||tr==="guest_house"||t.building==="dormitory")return["🛏️",3];
  if(a==="library")return["📚",2];if(a==="bus_station")return["🚌",2];
  if(a==="bank")return["🏦",1];if(a==="cafe"||a==="restaurant"||a==="fast_food")return["☕",1];if(a==="pharmacy")return["💊",1];if(s)return["🛍️",1];
  return null}
 function build(js,lat0,lon0){
  var kx=111320*Math.cos(lat0*Math.PI/180),ky=110574;
  var M={lat:lat0,lon:lon0,r:{M:[],m:[],s:[],p:[]},bld:[],wat:[],wl:[],grn:[],camp:[],poi:[],rail:[],uni:[]};
  function pts(g){var a=[];for(var i=0;i<g.length;i++)a.push(+((g[i].lon-lon0)*kx).toFixed(1),+((lat0-g[i].lat)*ky).toFixed(1));return a}
  function closed(g){return g.length>3&&g[0].lat===g[g.length-1].lat&&g[0].lon===g[g.length-1].lon}
  function cen(a){var x=0,y=0,n=a.length/2;for(var i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1]}return[+(x/n).toFixed(1),+(y/n).toFixed(1)]}
  function nm(t){return t["name:bn"]||t.name||""}
  function addPoi(x,y,t){var k=poiK(t),n=nm(t);if(k&&n&&M.poi.length<160)M.poi.push([x,y,k[0],n,k[1]])}
  function same(p,q){return p.lat===q.lat&&p.lon===q.lon}
  function stitch(ws){var rings=[],used=[],i,j;
   for(i=0;i<ws.length;i++){if(used[i])continue;used[i]=1;var cur=ws[i].slice(),grew=true;
    while(grew&&!same(cur[0],cur[cur.length-1])){grew=false;
     for(j=0;j<ws.length;j++){if(used[j])continue;var w=ws[j],e=cur[cur.length-1];
      if(same(w[0],e))cur=cur.concat(w.slice(1));else if(same(w[w.length-1],e))cur=cur.concat(w.slice().reverse().slice(1));else continue;
      used[j]=1;grew=true;break}}
    if(cur.length>3)rings.push(cur)}
   return rings}
  (js.elements||[]).forEach(function(e){
   var t=e.tags||{};
   if(e.type==="relation"){
    if(/^(university|college)$/.test(t.amenity||"")||t.landuse==="education"){
     stitch((e.members||[]).filter(function(m){return m.role!=="inner"&&m.geometry&&m.geometry.length>1}).map(function(m){return m.geometry})).forEach(function(g){var a=pts(g);M.camp.push({n:nm(t),c:cen(a),p:a})})}
    return}
   if(e.type==="node"){if(e.lat!=null)addPoi(+((e.lon-lon0)*kx).toFixed(1),+((lat0-e.lat)*ky).toFixed(1),t);return}
   if(!e.geometry){if(e.center&&/^(university|college)$/.test(t.amenity||""))M.uni.push([e.center.lat,e.center.lon,nm(t)||t.name||"",(t.name||"")+" "+(t["name:en"]||"")]);return}
   var g=e.geometry,a=pts(g),cl=closed(g);
   if(t.highway){var h=t.highway,c=/^(motorway|trunk|primary|secondary)/.test(h)?"M":/^(tertiary|residential|unclassified|living_street)/.test(h)?"m":/^(service|track)/.test(h)?"s":"p";M.r[c].push(a);return}
   if(t.building){if(cl)M.bld.push(a);if(poiK(t)){var c2=cen(a);addPoi(c2[0],c2[1],t)}return}
   if(t.waterway){M.wl.push(a);return}
   if(t.natural==="water"||t.water){(cl?M.wat:M.wl).push(a);return}
   if(/^(university|college)$/.test(t.amenity||"")&&cl){M.camp.push({n:nm(t),c:cen(a),p:a});return}
   if(cl&&t.landuse==="education"){M.camp.push({n:nm(t),c:cen(a),p:a});return}
   if(t.railway){M.rail.push(a);return}
   if(cl&&(t.landuse||t.leisure||t.natural)){M.grn.push(a);return}
   if(cl&&t.amenity&&poiK(t)){var c3=cen(a);addPoi(c3[0],c3[1],t)}
  });
  return M}
 function query(lat,lon){var dl=R/110574,dn=R/(111320*Math.cos(lat*Math.PI/180));
  var bb=[lat-dl,lon-dn,lat+dl,lon+dn].map(function(x){return x.toFixed(5)}).join(",");
  return '[out:json][timeout:40][bbox:'+bb+'];('+
   'way["highway"]["highway"!~"proposed|construction|raceway|bus_guideway"];way["building"];way["waterway"~"^(river|stream|canal|drain)$"];way["natural"="water"];way["water"];'+
   'way["landuse"~"^(grass|forest|farmland|meadow|recreation_ground|cemetery|village_green|orchard|allotments)$"];way["leisure"~"^(park|pitch|garden|playground|stadium|sports_centre)$"];way["natural"~"^(wood|scrub|grassland|wetland)$"];'+
   'way["amenity"~"^(university|college|school|hospital|marketplace|library)$"];relation["amenity"~"^(university|college)$"];way["landuse"="education"];relation["landuse"="education"];way["railway"~"^(rail|light_rail)$"];'+
   'node["name"]["amenity"];node["name"]["railway"~"station|halt"];node["name"]["tourism"];node["name"]["shop"];'+
   ');out geom qt;(nwr["amenity"~"^(university|college)$"]["name"];);out center tags;'}
 //CORE-END

 /* ---------- ক্যাশ (IndexedDB) ও নেটওয়ার্ক ---------- */
 function idb(){return new Promise(function(res,rej){var r=indexedDB.open("areaMap",1);r.onupgradeneeded=function(){r.result.createObjectStore("a")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
 function cget(k){return idb().then(function(d){return new Promise(function(res){var q=d.transaction("a").objectStore("a").get(k);q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
 function cput(k,v){return idb().then(function(d){d.transaction("a","readwrite").objectStore("a").put(v,k)}).catch(function(){})}
 var EP=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
 function post(q,i){i=i||0;return fetch(EP[i],{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"}}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.json()}).catch(function(e){if(i+1<EP.length)return post(q,i+1);throw e})}
 var MEM={};
 function load(lat,lon){var key="h3:"+lat.toFixed(4)+","+lon.toFixed(4);if(MEM[key])return Promise.resolve(MEM[key]);
  return cget(key).then(function(v){if(v&&v.m&&Date.now()-v.t<TTL){MEM[key]=v.m;return v.m}
   return post(query(lat,lon)).then(function(js){var m=build(js,lat,lon);MEM[key]=m;cput(key,{t:Date.now(),m:m});return m})})}
 var UC={};
 /* OSM-এ ক্যাম্পাসের আকার (way/relation) না মিললে ভার্সিটির পিনের চারপাশে সোনালি বৃত্তাকার এলাকা আঁকা হয়, যাতে ক্যাম্পাস সবসময় দেখা যায় */
 function ensureCamp(M,w){
  var u=UNI[w],re=new RegExp(u.rx,"i");
  M.camp=M.camp.filter(function(c){return !c.fake});
  if(M.camp.some(function(c){return re.test(c.n||"")}))return;
  var c=u.lat?{lat:u.lat,lon:u.lon}:UC[w];if(!c)return;
  var p=xyOf(M,c.lat,c.lon),r=u.r||300,a=[];
  for(var i=0;i<48;i++){var th=i/48*6.2832;a.push(+(p[0]+Math.cos(th)*r*1.15).toFixed(1),+(p[1]+Math.sin(th)*r*.85).toFixed(1))}
  M.camp.push({n:u.nm,c:[p[0],p[1]],p:a,fake:1})}
 function resolveUni(w){if(UC[w])return Promise.resolve(UC[w]);var re=new RegExp(UNI[w].rx,"i"),h=HOME[w];
  return cget("u2:"+w).then(function(v){if(v&&v.u&&Date.now()-v.t<TTL){UC[w]=v.u;return v.u}
   return load(h.lat,h.lon).then(function(M){var f=M.uni.filter(function(u){return re.test(u[3]||u[2])})[0];if(f)return {lat:f[0],lon:f[1]};
    var q='[out:json][timeout:50];area["ISO3166-1"="BD"][admin_level=2]->.b;nwr(area.b)["amenity"~"^(university|college)$"]["name"~"'+UNI[w].rx+'",i];out center tags 12;';
    return post(q).then(function(js){var best=null,bd=1e12;(js.elements||[]).forEach(function(e){var c=e.center||(e.lat!=null?{lat:e.lat,lon:e.lon}:null);if(!c)return;var d=Math.hypot(c.lat-h.lat,c.lon-h.lon);if(d<bd){bd=d;best={lat:c.lat,lon:c.lon}}});return best})})
   .then(function(u){if(u){UC[w]=u;cput("u2:"+w,{t:Date.now(),u:u})}return u})})}

 /* ---------- অবস্থা ---------- */
 var who="sagor",mode="home",rad=800,blur=false,isOpen=false,D=null,loadId=0,cam={cx:0,cy:0,s:1},rev=1,W=360,H=640,dpr=1,cv,cx2,tw=0,drawT=0,avImg={},lastTs=0;
 try{blur=localStorage.getItem("areaBlur")==="1"}catch(e){}
 function me(){return typeof WHO!=="undefined"&&WHO?WHO:"sagor"}
 function sMin(){return Math.min(W,H)/(2*1700)}function sMax(){return Math.min(W,H)/(2*120)}
 function sFor(r){return Math.min(W,H)/(2*r)}
 function fmtD(m){return m<950?b2(Math.round(m/10)*10)+" মি":b2((m/1000).toFixed(1))+" কিমি"}
 function avOf(w){var im=document.querySelector((w===me()?"#avMe":"#avPt")+" img"),u=im?im.src:"";if(!u)return null;if(!avImg[u]){var i=new Image();i.src=u;avImg[u]=i}var i2=avImg[u];return i2.complete&&i2.naturalWidth?i2:null}

 /* ---------- UI ---------- */
 var st=document.createElement("style");
 st.textContent="#areaov{position:fixed;inset:0;z-index:100;background:#FFE3EE;display:none;overflow:hidden}#areaov canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}"+
 ".arh{position:absolute;top:0;left:0;right:0;z-index:2;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 0;display:flex;flex-direction:column;gap:6px;pointer-events:none}.arh>*{pointer-events:auto}"+
 ".arbar{display:flex;align-items:center;gap:8px}.arbar b{flex:1;min-width:0;font-weight:600;font-size:.8rem;color:#4A1530;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
 "#areaov button{width:auto;padding:5px 11px;font-size:.72rem;line-height:1.2;border-radius:999px;border:1px solid rgba(224,53,107,.3);background:rgba(255,245,249,.82);color:#4A1530;box-shadow:0 3px 10px -5px rgba(224,53,107,.5);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}"+
 "#areaov button.arx{width:34px;height:34px;padding:0;font-size:.95rem;flex:none}#areaov button.on{background:#E0356B;color:#fff;border-color:#E0356B}"+
 ".arrow{display:flex;gap:6px;flex-wrap:wrap}.arseg{display:flex;gap:4px}"+
 ".arbt{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:2;display:flex;justify-content:space-between;align-items:center;gap:6px}"+
 ".arst{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:2;padding:6px 14px;border-radius:999px;font-size:.74rem;background:rgba(255,245,249,.9);color:#4A1530;box-shadow:0 6px 18px -8px rgba(224,53,107,.6);display:none;max-width:84%;text-align:center}"+
 ".arat{position:absolute;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 52px);z-index:2;font-size:.54rem;color:#8A4B66;opacity:.8;pointer-events:none}";
 document.head.appendChild(st);
 var ov=document.createElement("div");ov.id="areaov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","এলাকার ম্যাপ");
 ov.innerHTML='<canvas id="arcv"></canvas><div class="arh"><div class="arbar"><button class="arx" id="arback" aria-label="ফিরে যাও">←</button><b id="artt"></b><button class="arx" id="ardl" aria-label="ছবি হিসেবে সেভ করো">⬇️</button></div>'+
  '<div class="arrow"><div class="arseg" id="arwho"><button data-w="sagor">সাগর</button><button data-w="shima">শিমা</button></div><div class="arseg" id="armode"><button data-m="home">🏠 বাসা</button><button data-m="uni">🎓 ভার্সিটি</button></div></div></div>'+
  '<div class="arst" id="arst"></div><div class="arbt"><div class="arseg" id="arrad"></div><button id="arbl" aria-pressed="false">👁️ ঝাপসা</button></div><div class="arat">© OpenStreetMap</div>';
 document.body.appendChild(ov);
 cv=$("arcv");cx2=cv.getContext("2d");
 $("arrad").innerHTML=RADS.map(function(r){return '<button data-r="'+r[0]+'">'+r[1]+'</button>'}).join("");
 BT.insertAdjacentHTML("beforebegin",'<button id="locarea" aria-label="এলাকার ম্যাপ">🏘️</button>');
 $("locarea").onclick=function(){openFor(me()===who?who:me())};
 [["llme",function(){return me()}],["llpt",function(){return me()==="sagor"?"shima":"sagor"}]].forEach(function(a){var e=$(a[0]);if(e){e.style.cursor="pointer";e.style.pointerEvents="auto";e.addEventListener("click",function(){openFor(a[1]())})}});
 function setStatus(t){var e=$("arst");e.textContent=t||"";e.style.display=t?"block":"none"}
 function ui(){
  var h=HOME[who];$("artt").textContent=h.nm+"র এলাকা"+(mode==="uni"?" · "+UNI[who].nm:"");
  [].forEach.call($("arwho").children,function(b){b.classList.toggle("on",b.dataset.w===who)});
  [].forEach.call($("armode").children,function(b){b.classList.toggle("on",b.dataset.m===mode)});
  [].forEach.call($("arrad").children,function(b){b.classList.toggle("on",Math.abs(sFor(+b.dataset.r)-cam.s)/cam.s<.08)});
  $("arbl").classList.toggle("on",blur);$("arbl").setAttribute("aria-pressed",blur?"true":"false")}
 function size(){W=ov.clientWidth||window.innerWidth;H=ov.clientHeight||window.innerHeight;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 window.addEventListener("resize",function(){if(isOpen)size()});

 /* ---------- মডেল থেকে Path2D ---------- */
 function mkPaths(M){function pg(arr,cl){var p=new Path2D();arr.forEach(function(a){p.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);if(cl)p.closePath()});return p}
  return{M:pg(M.r.M),m:pg(M.r.m),s:pg(M.r.s),p:pg(M.r.p),bld:pg(M.bld,1),wat:pg(M.wat,1),wl:pg(M.wl),grn:pg(M.grn,1),camp:pg(M.camp.map(function(c){return c.p}),1),rail:pg(M.rail)}}

 /* ---------- আঁকা ---------- */
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 function heart(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.9,y-s*.2,x-s*1.3,y-s*1.9,x,y-s*.9);c.bezierCurveTo(x+s*1.3,y-s*1.9,x+s*1.9,y-s*.2,x,y+s*.9);c.closePath()}
 function draw(c,Wd,Ht,cm,o){
  var s=cm.s,k=o.k||1,t=o.t||0,i;
  var bg=c.createLinearGradient(0,0,Wd*.4,Ht);bg.addColorStop(0,"#FFEBF3");bg.addColorStop(1,"#FFC6DC");c.fillStyle=bg;c.fillRect(0,0,Wd,Ht);
  c.fillStyle="rgba(224,120,160,.3)";var sp=13*k;for(var y=sp/2;y<Ht;y+=sp)for(var x=sp/2;x<Wd;x+=sp)c.fillRect(x-k,y-k,2*k,2*k);
  if(!o.D){ /* লোড হচ্ছে: স্পন্দিত রিং */
   c.strokeStyle="rgba(224,53,107,.45)";c.lineWidth=1.5*k;for(i=0;i<3;i++){var ph=((t/1400)+i/3)%1;c.globalAlpha=1-ph;c.beginPath();c.arc(Wd/2,Ht/2,(24+ph*130)*k,0,6.283);c.stroke()}
   c.globalAlpha=1;c.fillStyle="#E0356B";heart(c,Wd/2,Ht/2,9*k);c.fill();return}
  var M=o.D.M,P=o.D.P,tx=Wd/2-cm.cx*s,ty=Ht/2-cm.cy*s;
  function sx(x){return(x-cm.cx)*s+Wd/2}function sy(y){return(y-cm.cy)*s+Ht/2}
  c.save();
  var rv=o.rev==null?1:o.rev;
  if(rv<1){var ox=sx(0),oy=sy(0),rmax=Math.hypot(Wd,Ht),rr0=Math.max(4,rv*rmax*.9);c.beginPath();c.arc(ox,oy,rr0,0,6.283);c.clip()}
  c.translate(tx,ty);c.scale(s,s);c.lineCap="round";c.lineJoin="round";
  c.fillStyle="rgba(120,200,150,.24)";c.fill(P.grn);
  c.fillStyle="rgba(120,180,235,.38)";c.fill(P.wat);c.strokeStyle="rgba(110,170,230,.55)";c.lineWidth=Math.max(1.2*k,5*s)/s;c.stroke(P.wl);c.lineWidth=1/s;c.stroke(P.wat);
  c.fillStyle="rgba(255,196,90,.2)";c.fill(P.camp);c.setLineDash([7*k/s,5*k/s]);c.strokeStyle="rgba(214,150,30,.85)";c.lineWidth=1.6*k/s;c.stroke(P.camp);c.setLineDash([]);
  c.strokeStyle="rgba(140,90,120,.5)";c.lineWidth=Math.max(1*k,2*s)/s;c.setLineDash([6*k/s,5*k/s]);c.stroke(P.rail);c.setLineDash([]);
  [["p",1.6,.9],["s",4,1.3],["m",7,2.2],["M",11,3.6]].forEach(function(r){var p=P[r[0]],wp=Math.max(r[2]*k,r[1]*s);
   if(r[0]==="p"){c.setLineDash([2*k/s,3*k/s]);c.strokeStyle="rgba(224,53,107,.75)";c.lineWidth=wp*1.2/s;c.stroke(p);c.setLineDash([]);return}
   c.strokeStyle="rgba(255,110,160,.26)";c.lineWidth=(wp+5*k)/s;c.stroke(p);
   c.strokeStyle="rgba(255,150,190,.7)";c.lineWidth=wp/s;c.stroke(p);
   c.strokeStyle="rgba(255,255,255,.96)";c.lineWidth=Math.max(.8*k,wp*.5)/s;c.stroke(p)});
  if(s>.28){c.save();c.translate(1.6*k/s,2.4*k/s);c.fillStyle="rgba(150,30,80,.22)";c.fill(P.bld);c.restore()}
  c.fillStyle="rgba(240,120,165,.42)";c.fill(P.bld);c.strokeStyle="rgba(214,40,100,.8)";c.lineWidth=.8*k/s;c.stroke(P.bld);
  c.restore();
  if(rv<1){c.strokeStyle="rgba(224,53,107,.55)";c.lineWidth=2*k;c.beginPath();c.arc(sx(0),sy(0),Math.max(4,rv*Math.hypot(Wd,Ht)*.9),0,6.283);c.stroke()}
  /* লেবেল */
  var boxes=[];
  function free(x,y,w,h){for(var j=0;j<boxes.length;j++){var b=boxes[j];if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false}boxes.push([x,y,w,h]);return true}
  function pill(txt,x,y,op){op=op||{};c.font=(op.b?"600 ":"400 ")+(11*k)+"px 'Hind Siliguri',sans-serif";var w=c.measureText(txt).width+12*k,h=18*k,px=x-w/2,py=y-h/2;
   if(!op.f&&!free(px,py,w,h))return false;
   c.save();c.shadowColor="rgba(224,53,107,.35)";c.shadowBlur=6*k;c.fillStyle=op.bg||"rgba(255,255,255,.9)";rr(c,px,py,w,h,h/2);c.fill();c.restore();
   if(op.bd){c.strokeStyle=op.bd;c.lineWidth=1.2*k;rr(c,px,py,w,h,h/2);c.stroke()}
   c.fillStyle=op.fg||"#4A1530";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,x,y+.5*k);return true}
  var tgt=new RegExp(UNI[o.who].rx,"i");
  /* ভার্সিটির নাম (এলাকার দৃশ্যমান অংশে) */
  M.camp.forEach(function(cp){if(!cp.n)return;var ax=0,ay=0,n=0;for(var j=0;j<cp.p.length;j+=2){var X=sx(cp.p[j]),Y=sy(cp.p[j+1]);if(X>0&&X<Wd&&Y>60*k&&Y<Ht-60*k){ax+=X;ay+=Y;n++}}if(!n)return;
   pill("🎓 "+cp.n,ax/n,ay/n,{b:1,bg:"rgba(255,244,214,.95)",bd:"rgba(214,150,30,.9)",f:tgt.test(cp.n)})});
  var minP=s<.3?3:s<.7?2:1;
  M.poi.slice().sort(function(a,b){return b[4]-a[4]}).filter(function(p){return p[4]>=minP}).slice(0,34).forEach(function(p){var X=sx(p[0]),Y=sy(p[1]);if(X<10||X>Wd-10||Y<70*k||Y>Ht-60*k)return;
   c.fillStyle="#E0356B";c.beginPath();c.arc(X,Y,2.4*k,0,6.283);c.fill();pill(p[2]+" "+p[3],X,Y-13*k,{})});
  /* পিন */
  o.D.pins.forEach(function(pn){var X=sx(pn.x),Y=sy(pn.y),inV=X>20&&X<Wd-20&&Y>60*k&&Y<Ht-60*k;
   if(!inV){ /* দূরের পিনের তীর */
    var a=Math.atan2(Y-Ht/2,X-Wd/2),ex=Math.max(40*k,Math.min(Wd-40*k,Wd/2+Math.cos(a)*Wd)),ey=Math.max(90*k,Math.min(Ht-80*k,Ht/2+Math.sin(a)*Ht));
    c.save();c.translate(ex,ey);c.rotate(a);c.fillStyle=pn.k==="uni"?"#D6961E":"#E0356B";c.beginPath();c.moveTo(12*k,0);c.lineTo(-7*k,-8*k);c.lineTo(-7*k,8*k);c.closePath();c.fill();c.restore();
    pill((pn.k==="uni"?"🎓 ":"🏠 ")+pn.n+" · "+fmtD(Math.hypot(pn.x-cm.cx,pn.y-cm.cy)),Math.max(70*k,Math.min(Wd-70*k,ex-Math.cos(a)*40*k)),Math.max(100*k,Math.min(Ht-100*k,ey-Math.sin(a)*30*k)),{f:1});return}
   if(pn.k==="uni"){c.fillStyle="#FFF4D6";c.strokeStyle="#D6961E";c.lineWidth=2.4*k;c.beginPath();c.arc(X,Y,13*k,0,6.283);c.fill();c.stroke();c.font=(15*k)+"px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#000";c.fillText("🎓",X,Y+1*k);return}
   if(o.blur){c.fillStyle="rgba(224,53,107,.14)";c.strokeStyle="rgba(224,53,107,.6)";c.setLineDash([6*k,5*k]);c.lineWidth=1.6*k;c.beginPath();c.arc(X,Y,Math.max(30*k,140*s),0,6.283);c.fill();c.stroke();c.setLineDash([]);pill("আনুমানিক এলাকা",X,Y,{f:1,b:1});return}
   var ph=(t/1600)%1;c.strokeStyle="rgba(224,53,107,"+(.6*(1-ph))+")";c.lineWidth=2*k;c.beginPath();c.arc(X,Y,(20+ph*26)*k,0,6.283);c.stroke();
   c.save();c.shadowColor="rgba(224,53,107,.7)";c.shadowBlur=14*k;c.fillStyle="#fff";c.beginPath();c.arc(X,Y,19*k,0,6.283);c.fill();c.restore();
   var im=pn.av;if(im){c.save();c.beginPath();c.arc(X,Y,16*k,0,6.283);c.clip();var q=Math.max(32*k/im.naturalWidth,32*k/im.naturalHeight);c.drawImage(im,X-im.naturalWidth*q/2,Y-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q);c.restore()}
   else{c.fillStyle="#E0356B";heart(c,X,Y,8*k);c.fill()}
   c.strokeStyle="#E0356B";c.lineWidth=2.4*k;c.beginPath();c.arc(X,Y,17.5*k,0,6.283);c.stroke();
   pill(pn.n,X,Y+30*k,{f:1,b:1,fg:"#E0356B"})});
  /* স্কেল বার */
  var cands=[50,100,200,500,1000,2000],len=50;for(i=0;i<cands.length;i++){if(cands[i]*s<=110*k)len=cands[i]}
  var bx=14*k,by=Ht-(o.sb||86)*k,bw=len*s;c.strokeStyle="#4A1530";c.lineWidth=2*k;c.lineCap="butt";c.beginPath();c.moveTo(bx,by-5*k);c.lineTo(bx,by);c.lineTo(bx+bw,by);c.lineTo(bx+bw,by-5*k);c.stroke();
  c.font="400 "+(10*k)+"px 'Hind Siliguri',sans-serif";c.fillStyle="#4A1530";c.textAlign="left";c.textBaseline="bottom";c.fillText(fmtD(len),bx,by-7*k);
  /* উত্তর */
  c.textAlign="center";c.textBaseline="middle";c.fillStyle="#E0356B";c.font="600 "+(11*k)+"px 'Hind Siliguri',sans-serif";c.fillText("↑ উ",Wd-26*k,Ht-(o.sb||86)*k)}

 /* ---------- লুপ ---------- */
 function frame(ts){
  if(!isOpen)return;requestAnimationFrame(frame);if(ts-lastTs<30)return;lastTs=ts;
  cx2.setTransform(dpr,0,0,dpr,0,0);
  draw(cx2,W,H,cam,{D:D,rev:rev,t:ts,blur:blur,who:who,sb:86})}
 function tween(to,dur,fn){cancelAnimationFrame(tw);var f={cx:cam.cx,cy:cam.cy,s:cam.s},t0=0,d=reduce?1:dur;
  (function st(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d),e=1-Math.pow(1-k,3);cam.cx=f.cx+(to.cx-f.cx)*e;cam.cy=f.cy+(to.cy-f.cy)*e;cam.s=f.s*Math.pow(to.s/f.s,e);if(fn)fn(e);ui();if(k<1)tw=requestAnimationFrame(st)})(performance.now())}

 /* ---------- ডেটা আনা ও ক্যামেরা নামানো ---------- */
 function go(){
  var id=++loadId,h=HOME[who];D=null;setStatus("এলাকা আঁকা হচ্ছে…");ui();size();
  var cen=mode==="home"?Promise.resolve({lat:h.lat,lon:h.lon}):resolveUni(who);
  cen.then(function(c){
   if(id!==loadId)return;if(!c){setStatus("ভার্সিটির জায়গা খুঁজে পাওয়া যায়নি");return}
   return load(c.lat,c.lon).then(function(M){if(id!==loadId)return;ensureCamp(M,who);
    var pins=[],hp=xyOf(M,h.lat,h.lon);pins.push({k:"home",x:hp[0],y:hp[1],n:h.nm,av:avOf(who)});
    var u=UC[who];if(u){var up=xyOf(M,u.lat,u.lon);pins.push({k:"uni",x:up[0],y:up[1],n:UNI[who].nm})}
    D={M:M,P:mkPaths(M),pins:pins};setStatus("");
    var tg={cx:0,cy:0,s:sFor(rad)};cam.cx=0;cam.cy=0;cam.s=tg.s*.3;rev=0;
    tween(tg,1700,function(e){rev=e})
   })}).catch(function(e){if(id===loadId)setStatus("লোড হয়নি, ইন্টারনেট দেখে আবার চেষ্টা করো")})}
 function show(){isOpen=true;ov.style.display="block";size();requestAnimationFrame(frame)}
 function hide(){isOpen=false;ov.style.display="none";loadId++;cancelAnimationFrame(tw)}
 function openFor(w){who=w;mode="home";if(!isOpen)show();go()}
 $("arback").onclick=hide;
 $("arwho").onclick=function(e){var b=e.target.closest("button");if(!b)return;who=b.dataset.w;mode="home";go()};
 $("armode").onclick=function(e){var b=e.target.closest("button");if(!b||b.dataset.m===mode)return;mode=b.dataset.m;go()};
 $("arrad").onclick=function(e){var b=e.target.closest("button");if(!b)return;rad=+b.dataset.r;tween({cx:cam.cx,cy:cam.cy,s:sFor(rad)},650)};
 $("arbl").onclick=function(){blur=!blur;try{localStorage.setItem("areaBlur",blur?"1":"0")}catch(e){}ui()};
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&isOpen)hide()});

 /* ---------- টানা / পিঞ্চ / হুইল ---------- */
 var ps={},d0=0;
 function clampCam(){cam.s=Math.max(sMin(),Math.min(sMax(),cam.s));cam.cx=Math.max(-1300,Math.min(1300,cam.cx));cam.cy=Math.max(-1300,Math.min(1300,cam.cy))}
 function zoomAt(f,px,py){var mx=cam.cx+(px-W/2)/cam.s,my=cam.cy+(py-H/2)/cam.s;cam.s*=f;clampCam();cam.cx=mx-(px-W/2)/cam.s;cam.cy=my-(py-H/2)/cam.s;clampCam();ui()}
 cv.addEventListener("pointerdown",function(e){cancelAnimationFrame(tw);rev=1;var r=cv.getBoundingClientRect();ps[e.pointerId]=[e.clientX-r.left,e.clientY-r.top];try{cv.setPointerCapture(e.pointerId)}catch(x){}d0=0});
 cv.addEventListener("pointermove",function(e){var p=ps[e.pointerId];if(!p)return;var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=Object.keys(ps);
  if(k.length===2){ps[e.pointerId]=[x,y];var a=ps[k[0]],b=ps[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0&&d)zoomAt(d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d}
  else{cam.cx-=(x-p[0])/cam.s;cam.cy-=(y-p[1])/cam.s;ps[e.pointerId]=[x,y];clampCam()}});
 ["pointerup","pointercancel"].forEach(function(v){cv.addEventListener(v,function(e){delete ps[e.pointerId];d0=0})});
 cv.addEventListener("wheel",function(e){e.preventDefault();var r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 cv.addEventListener("dblclick",function(e){var r=cv.getBoundingClientRect();zoomAt(1.8,e.clientX-r.left,e.clientY-r.top)});

 /* ---------- PNG সেভ ---------- */
 $("ardl").onclick=function(){
  if(!D){setStatus("আগে এলাকাটা লোড হোক");setTimeout(function(){setStatus("")},1800);return}
  var S=1080,k=S/Math.min(W,H),radius=Math.min(W,H)/(2*cam.s),m=document.createElement("canvas");m.width=m.height=S;
  var mc=m.getContext("2d");draw(mc,S,S,{cx:cam.cx,cy:cam.cy,s:S/(2*radius)},{D:D,rev:1,t:0,blur:blur,who:who,k:k*.9,sb:40});
  var c=document.createElement("canvas");c.width=1080;c.height=1380;var x=c.getContext("2d");
  var g=x.createLinearGradient(0,0,0,1380);g.addColorStop(0,"#FFF6F9");g.addColorStop(1,"#FFE3EE");x.fillStyle=g;x.fillRect(0,0,1080,1380);
  x.textAlign="center";x.fillStyle="#4A1530";x.font='400 62px "Tiro Bangla",serif';x.fillText(HOME[who].nm+"র এলাকা"+(mode==="uni"?"":""),540,100);
  x.font='400 30px "Hind Siliguri",sans-serif';x.fillStyle="#8A4B66";x.fillText(mode==="uni"?UNI[who].nm:"বাসার চারপাশ",540,150);
  x.save();rr(x,0,0,0,0,0);x.restore();x.save();x.beginPath();x.moveTo(60,190);x.arcTo(1020,190,1020,1150,36);x.arcTo(1020,1150,60,1150,36);x.arcTo(60,1150,60,190,36);x.arcTo(60,190,1020,190,36);x.closePath();x.clip();x.drawImage(m,60,190,960,960);x.restore();
  x.lineWidth=4;x.strokeStyle="rgba(224,53,107,.5)";x.beginPath();x.moveTo(96,190);x.arcTo(1020,190,1020,1150,36);x.arcTo(1020,1150,60,1150,36);x.arcTo(60,1150,60,190,36);x.arcTo(60,190,1020,190,36);x.closePath();x.stroke();
  x.fillStyle="#E0356B";x.font='400 52px "Tiro Bangla",serif';x.fillText("সাগর & শিমা",540,1260);
  x.fillStyle="#8A4B66";x.font='400 22px "Hind Siliguri",sans-serif';x.fillText("© OpenStreetMap contributors",540,1320);
  c.toBlob(function(b){if(!b){setStatus("সেভ করা যায়নি");return}var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="ekhane-"+who+".png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)},"image/png")}
})();
