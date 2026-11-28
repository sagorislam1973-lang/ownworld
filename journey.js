/* ===== 🧭 আমাদের জার্নি: ভ্রমণের অ্যানিমেটেড মানচিত্র (v2, ক্লিন ডট-ম্যাপ) =====
   হোমের লোকেশন-কার্ডের মতো গোলাপি ডট-ম্যাপ। কোনো রাস্তার টাইল নেই, শুধু বাংলাদেশ, জেলা আর আমাদের রুট।
   নিচে মাত্র দুটো বোতাম: ▶ প্লে, ＋ যোগ করো।
   ▶ প্লে: “সব যাত্রা”, তারিখ ধরে (পুরো দিনের জার্নি), অথবা জেলা ধরে। ক্যামেরা জুম করে, লাইন আঁকে, আইকন চলে।
     চলার সময় ছোট লেবেল (রিক্সা ভ্রমণ…)। হাঁটার সময় দুজনের আইকন (🚶‍♂️ নীল, 🚶‍♀️ গোলাপি)।
     থামলে লেবেলে “থামলাম · কী করছি” দেখায়।
   যোগ করো: ম্যাপে ট্যাপ করে রুট আঁকো (রিক্সা/বাস/অটো/হাঁটায় রাস্তা ধরে বসে, নৌকায় যেভাবে ট্যাপ করো)। কোথাও থামলে “থামলাম” চেপে লিখে রাখো।
   ডেটা: meta/journeys = { j: { id: { nm, dt, s:[{m,p}], l:[{n,a,o,i}], by, t } } }
     m = rk|bus|auto|walk|boat,  p = এনকোড করা রুট (polyline),  l = থামার জায়গা (i = কোন অংশের পরে থেমেছি)
   (Firestore-এ নেস্টেড অ্যারে চলে না, তাই রুট টেক্সট। একটাই ডকুমেন্ট, সীমা ১ MB, সেভের সময় মাপা হয়।) */
(function(){
 var M=window.BDMAP;if(!M||!window.LV)return;
 var K0=150,LON0=88.0,LAT1=26.7,CS=Math.cos(23.7*Math.PI/180);
 var BDB=[[20.55,87.95],[26.7,92.75]];
 /* যানবাহন: s=ছোট নাম (এডিটরে), n=চলার সময়ের লেবেল, e=আইকন, c=রং, prof=রাউটিং, v=গড় গতি (অ্যানিমেশনের সময় ঠিক করতে) */
 var MODES={
  rk:{s:"রিক্সা",n:"রিক্সা ভ্রমণ",e:"🛺",c:"#F5A524",prof:"bike",v:350},
  bus:{s:"বাস",n:"বাস ভ্রমণ",e:"🚌",c:"#E0356B",prof:"car",v:2200},
  auto:{s:"অটো",n:"অটো ভ্রমণ",e:"🚐",c:"#16A37F",prof:"car",v:1200},
  walk:{s:"হাঁটা",n:"হাঁটছি",e:"🚶",c:"#7C5CFF",prof:"foot",v:70,dash:"1 9"},
  boat:{s:"নৌকা",n:"নৌকা ভ্রমণ",e:"⛵",c:"#1E88E5",prof:null,v:600,dash:"10 9"}
 };
 var MORD=["rk","bus","auto","walk","boat"];
 var RT={car:"https://routing.openstreetmap.de/routed-car/route/v1/driving/",bike:"https://routing.openstreetmap.de/routed-bike/route/v1/driving/",foot:"https://routing.openstreetmap.de/routed-foot/route/v1/driving/"};

 function g(i){return document.getElementById(i)}
 function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function nb(n){return typeof bn==="function"?bn(n):String(n)}
 function fdt(s){try{return typeof fd==="function"?fd(s):s}catch(e){return s}}
 function hv(a,b){var R=6371000,r=Math.PI/180,x=(b[0]-a[0])*r,y=(b[1]-a[1])*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 function stTxt(s){return s.n?"থামলাম · "+s.n:"থামলাম"}

 /* ---------- রুট এনকোড/ডিকোড (Google polyline, ১e-৫ ডিগ্রি ≈ ১ মিটার) ---------- */
 function e1(v){v=v<0?~(v<<1):(v<<1);var s="";while(v>=32){s+=String.fromCharCode((32|(v&31))+63);v>>=5}return s+String.fromCharCode(v+63)}
 function enc(pts){var o="",a0=0,b0=0;pts.forEach(function(p){var a=Math.round(p[0]*1e5),b=Math.round(p[1]*1e5);o+=e1(a-a0)+e1(b-b0);a0=a;b0=b});return o}
 function dec(s){var i=0,la=0,ln=0,o=[],r,sh,b;while(i<s.length){r=0;sh=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32&&i<s.length);la+=(r&1)?~(r>>1):(r>>1);
   r=0;sh=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32&&i<s.length);ln+=(r&1)?~(r>>1):(r>>1);o.push([la/1e5,ln/1e5])}return o}
 function pd(p,a,b){var x=b[1]-a[1],y=b[0]-a[0],l=x*x+y*y;if(!l)return Math.hypot(p[1]-a[1],p[0]-a[0]);var t=Math.max(0,Math.min(1,((p[1]-a[1])*x+(p[0]-a[0])*y)/l));return Math.hypot(p[1]-a[1]-t*x,p[0]-a[0]-t*y)}
 function dp(pts,tol){if(pts.length<3)return pts.slice();var keep=new Uint8Array(pts.length),st=[[0,pts.length-1]];keep[0]=1;keep[pts.length-1]=1;
  while(st.length){var s=st.pop(),a=pts[s[0]],b=pts[s[1]],mx=0,ix=-1;for(var i=s[0]+1;i<s[1];i++){var d=pd(pts[i],a,b);if(d>mx){mx=d;ix=i}}
   if(mx>tol&&ix>0){keep[ix]=1;st.push([s[0],ix],[ix,s[1]])}}
  return pts.filter(function(_,i){return keep[i]})}
 function bbox(pts){var b=[90,180,-90,-180];pts.forEach(function(p){if(p[0]<b[0])b[0]=p[0];if(p[1]<b[1])b[1]=p[1];if(p[0]>b[2])b[2]=p[0];if(p[1]>b[3])b[3]=p[1]});return[[b[0],b[1]],[b[2],b[3]]]}
 function mrg(a,b){return a?[[Math.min(a[0][0],b[0][0]),Math.min(a[0][1],b[0][1])],[Math.max(a[1][0],b[1][0]),Math.max(a[1][1],b[1][1])]]:b}

 /* ---------- জেলা (bdmap.js-এর আকার, জেলা চেনা ও আঁকার জন্য) ---------- */
 var D={},DK=[];
 M.d.forEach(function(r){var rings=[],bb=[1e9,1e9,-1e9,-1e9];
  String(r[4]).split("M").forEach(function(sg){sg=sg.replace(/Z/g,"").trim();if(!sg)return;
   var ring=sg.split("L").map(function(q){var a=q.trim().split(/[ ,]+/);return[+a[0],+a[1]]}).filter(function(a){return !isNaN(a[0])&&!isNaN(a[1])});
   if(ring.length>2){rings.push(ring);ring.forEach(function(p){if(p[0]<bb[0])bb[0]=p[0];if(p[1]<bb[1])bb[1]=p[1];if(p[0]>bb[2])bb[2]=p[0];if(p[1]>bb[3])bb[3]=p[1]})}});
  D[r[0]]={k:r[0],bn:r[2],rings:rings,bb:bb};DK.push(r[0])});
 function inRing(x,y,r){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){var xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
 function distOf(lat,lng){var x=(lng-LON0)*CS*K0,y=(LAT1-lat)*K0;
  for(var k=0;k<DK.length;k++){var d=D[DK[k]],b=d.bb;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;for(var i=0;i<d.rings.length;i++)if(inRing(x,y,d.rings[i]))return d.k}return null}

 /* ---------- ডেটা ---------- */
 var J={},PJ={},demoOn=false,err="",ld=false,map=null;
 function demoJ(){
  function S(m,a){return{m:m,p:enc(a)}}
  return{demo:1,nm:"নমুনা যাত্রা",dt:LV.day(),t:0,
   s:[S("rk",[[24.3636,88.6241],[24.3668,88.6180],[24.3690,88.6150],[24.3722,88.6090],[24.3745,88.6042]]),
      S("bus",[[24.3745,88.6042],[24.3850,88.7200],[24.4040,88.9000],[24.4100,88.9800],[24.4250,89.2500],[24.4500,89.4500],[24.4534,89.7006]]),
      S("boat",[[24.4534,89.7006],[24.4480,89.7400],[24.4360,89.7750],[24.4150,89.8050]]),
      S("walk",[[24.4150,89.8050],[24.4120,89.8100],[24.4090,89.8120],[24.4060,89.8180]])],
   l:[{n:"বাসের অপেক্ষা",a:24.3745,o:88.6042,i:1},{n:"ঘাটে চা খেলাম",a:24.4534,o:89.7006,i:2},{n:"পৌঁছে গেলাম",a:24.4060,o:89.8180,i:4}]}}
 function parseJ(id,j){var segs=[],bb=null,tot=0,ds={};
  (j.s||[]).forEach(function(s){var pts=dec(s.p||"");if(pts.length<2)return;var cum=[0],l=0,m=MODES[s.m]?s.m:"bus";
   for(var i=1;i<pts.length;i++){l+=hv(pts[i-1],pts[i]);cum.push(l)}
   var b=bbox(pts);bb=mrg(bb,b);tot+=l;
   var step=Math.max(1,Math.floor(pts.length/80));for(var q=0;q<pts.length;q+=step){var k=distOf(pts[q][0],pts[q][1]);if(k)ds[k]=1}
   var e=pts[pts.length-1],k2=distOf(e[0],e[1]);if(k2)ds[k2]=1;
   segs.push({m:m,pts:pts,cum:cum,len:l,bb:b,dur:Math.max(3,Math.min(9,l/MODES[m].v))})});
  var stops=(j.l||[]).filter(function(x){return typeof x.a==="number"&&typeof x.o==="number"}).map(function(x){return{n:x.n||"",a:x.a,o:x.o,i:Math.max(0,Math.min(segs.length,x.i|0))}});
  return{id:id,nm:j.nm||"যাত্রা",dt:j.dt||"",t:j.t||0,segs:segs,len:tot,bb:bb,ds:Object.keys(ds),stops:stops,demo:j.demo}}
 function reparse(){PJ={};Object.keys(J).forEach(function(id){PJ[id]=parseJ(id,J[id])});if(demoOn)PJ.demo=parseJ("demo",demoJ())}
 function real(){return Object.keys(PJ).filter(function(i){return !PJ[i].demo&&PJ[i].segs.length}).map(function(i){return PJ[i]})}
 function chron(a){return a.slice().sort(function(x,y){return (x.dt||"").localeCompare(y.dt||"")||x.t-y.t})}
 function visited(){var v={};real().forEach(function(j){j.ds.forEach(function(k){v[k]=1})});return v}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent="#gjn .jh{text-align:center}#gjn .jn{font-family:'Tiro Bangla',serif;font-size:2.1rem;line-height:1.15;background:linear-gradient(90deg,var(--rose),var(--gold),#7C5CFF);-webkit-background-clip:text;background-clip:text;color:transparent}"+
  "#jmw{position:relative;border-radius:28px;overflow:hidden;border:1px solid var(--line);box-shadow:0 12px 34px rgba(224,53,107,.16);margin-top:12px}"+
  "#jmap{height:min(68vh,560px);z-index:0;isolation:isolate;background:radial-gradient(90% 60% at 12% 95%,rgba(255,196,150,.38),transparent 65%),radial-gradient(80% 55% at 88% 8%,rgba(255,255,255,.65),transparent 65%),linear-gradient(165deg,var(--bg),var(--bg2))}"+
  "#jmap .jd{fill:url(#jdt);fill-opacity:1;stroke:#fff;stroke-opacity:.9;stroke-width:.8px;transition:fill .5s}"+
  "#jmap .jd.v{fill:url(#jgv);fill-opacity:.88}#jmap .jd2{fill:url(#jdw);fill-opacity:1;stroke:none}"+
  "#jmap .jdl{background:transparent;border:0;box-shadow:none;color:#4A1530;font-weight:700;font-size:.78rem;text-shadow:0 0 5px #fff,0 0 5px #fff;transition:opacity .3s}#jmap .jdl:before{display:none}"+
  "#jmap.znear .jdl{opacity:0}#jmap.zfar .jlb{opacity:0}#jmap .jtp{border-radius:999px;font-weight:600;padding:3px 10px}"+
  ".jlbw{width:0!important;height:0!important}.jlb{position:absolute;transform:translate(-50%,-140%);white-space:nowrap;background:rgba(255,255,255,.95);color:#4A1530;border-radius:999px;padding:2px 9px;font-size:.7rem;font-weight:600;box-shadow:0 3px 10px rgba(0,0,0,.2);transition:opacity .3s}"+
  ".jmk{width:0!important;height:0!important}.jmo{position:absolute;left:0;top:0;transform:translate(-50%,-50%)}"+
  ".jml{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;background:rgba(255,255,255,.96);color:#4A1530;border-radius:999px;padding:2px 10px;font-size:.7rem;font-weight:600;box-shadow:0 3px 10px rgba(0,0,0,.22)}"+
  ".jmo.st .jml{border:1.5px solid var(--rose)}"+
  ".jv{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#fff;font-size:20px;box-shadow:0 5px 14px rgba(0,0,0,.3),0 0 0 3px var(--jc)}"+
  ".jw{display:flex}.jw span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#fff;font-size:17px;box-shadow:0 4px 12px rgba(0,0,0,.28),0 0 0 3px var(--jc)}.jw span+span{margin-left:-7px}"+
  "@media (prefers-reduced-motion:no-preference){.jmo:not(.st) .jv,.jmo:not(.st) .jw span{animation:jbob .6s ease-in-out infinite alternate}.jmo:not(.st) .jw span+span{animation-delay:.3s}}@keyframes jbob{from{transform:translateY(0)}to{transform:translateY(-3px)}}"+
  "#jdc{position:absolute;left:12px;top:12px;z-index:5;max-width:70%;background:rgba(255,255,255,.9);color:#4A1530;border-radius:999px;padding:4px 12px;font-size:.76rem;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,.15);opacity:0;transition:opacity .3s;pointer-events:none}#jdc.on{opacity:1}"+
  "#jctl{position:absolute;left:12px;bottom:12px;z-index:5;display:flex;flex-direction:column;gap:8px}#jctl button{width:42px;height:42px;padding:0;border-radius:50%;font-size:1.25rem;line-height:1;background:var(--glass);border:1px solid var(--line);color:var(--ink);box-shadow:0 4px 12px rgba(224,53,107,.18)}"+
  "#jbar{display:flex;gap:10px;margin-top:12px}#jbar button{flex:1;border-radius:999px;padding:12px 10px;font-size:1rem}#jpl{color:#fff;border:0;background:linear-gradient(90deg,var(--rose),#F5A524,#7C5CFF)}"+
  "#jbk{position:fixed;inset:0;z-index:24;background:rgba(0,0,0,.3);display:none}#jbk.on{display:block}"+
  "#jsh{position:fixed;left:0;right:0;bottom:0;z-index:25;display:none;max-height:75vh;overflow-y:auto;background:var(--bg);border-top:1px solid var(--line);border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(0,0,0,.25);padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px)}#jsh.on{display:block}#jsh .jsc{max-width:480px;margin:0 auto}"+
  "#jsh h4{margin:14px 0 6px;font-weight:600;color:var(--soft);font-size:.9rem}#jsh .jrow{display:flex;flex-wrap:wrap;gap:8px}#jsh details{margin-top:16px}#jsh summary{color:var(--soft);cursor:pointer}"+
  ".jer{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.jer small{color:var(--soft)}.jer button{width:auto;padding:5px 11px;border-radius:10px}"+
  "#jed{border:1px solid var(--line);border-radius:18px;padding:12px;margin-top:12px;background:var(--glass);display:none}#jed.on{display:block}"+
  ".jf{width:100%;border:1.5px solid var(--line);background:var(--glass);color:var(--ink);border-radius:12px;padding:9px 12px;font:inherit;margin:4px 0}"+
  "#jed .jrow{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#jed .jrow button{width:auto;padding:6px 13px;border-radius:12px}";
 document.head.appendChild(st);
 var defs=document.createElementNS("http://www.w3.org/2000/svg","svg");defs.setAttribute("width","0");defs.setAttribute("height","0");defs.setAttribute("style","position:absolute");defs.setAttribute("aria-hidden","true");
 defs.innerHTML='<defs><linearGradient id="jgv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7BA6"/><stop offset=".55" stop-color="#F5A524"/><stop offset="1" stop-color="#7C5CFF"/></linearGradient>'+
  '<pattern id="jdt" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="rgba(255,255,255,.4)"/><circle cx="3.5" cy="3.5" r="1.5" fill="rgba(224,53,107,.62)"/></pattern>'+
  '<pattern id="jdw" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.4" fill="rgba(255,255,255,.85)"/></pattern></defs>';
 document.body.appendChild(defs);

 /* ---------- প্যানেল ---------- */
 var pn=LV.el("div","panel card");pn.id="gjn";
 pn.innerHTML='<div class="jh"><div class="jn" id="jnn">০/৬৪ জেলা</div><div class="hint" id="jns"></div></div>'+
  '<div id="jmw"><div id="jmap"></div><div id="jdc"></div><div id="jctl"><button id="jzi" aria-label="বড় করো">＋</button><button id="jzo" aria-label="ছোট করো">－</button></div></div>'+
  '<div id="jbar"><button id="jpl">▶ প্লে</button><button id="jad" class="ghost">＋ যোগ করো</button></div>'+
  '<div id="jed"></div><p class="note" id="jnt"></p>';
 LV.panelChip(g("mm"),g("mem"),"🧭 আমাদের জার্নি",pn,function(){open()});
 var bk=LV.el("div","");bk.id="jbk";var sh=LV.el("div","");sh.id="jsh";document.body.appendChild(bk);document.body.appendChild(sh);
 function say(t){g("jnt").textContent=t||""}

 /* ---------- Leaflet লোড (location.js এর মতোই cdnjs; একবারই) ---------- */
 function loadL(cb){
  if(window.L){cb(null);return}
  if(!document.querySelector('script[src*="leaflet"]')){
   var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
   var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";document.head.appendChild(s)}
  var n=0,t=setInterval(function(){if(window.L){clearInterval(t);cb(null)}else if(++n>80){clearInterval(t);cb(true)}},150)}

 var rg=null,pg=null,eg=null,DL={},DV={},loading=false;
 function open(){
  if(map){setTimeout(function(){map.invalidateSize();zfx()},60);refresh();return}
  if(loading)return;loading=true;say("ম্যাপ আসছে…");
  loadL(function(e){loading=false;if(e||!window.L){say("ম্যাপ লোড হয়নি। ইন্টারনেট দেখে আবার চাপো।");return}say("");build();refresh()})}

 function build(){
  map=L.map("jmap",{zoomControl:false,attributionControl:false,minZoom:6,maxZoom:17,zoomSnap:.25,zoomDelta:.5,maxBounds:[[19.5,86.8],[27.6,93.9]],maxBoundsViscosity:.7});
  map.createPane("jd").style.zIndex=350;map.createPane("jd2").style.zIndex=355;map.createPane("jg").style.zIndex=440;map.createPane("jr").style.zIndex=450;
  /* ডট-কাগজ: ম্যাপের সাথে সরে, প্রতি ৩২px এ একটা বিন্দু */
  var col=(getComputedStyle(document.documentElement).getPropertyValue("--rose")||"#E0356B").trim()||"#E0356B";
  var Dots=L.GridLayer.extend({createTile:function(){var t=document.createElement("canvas"),s=this.getTileSize();t.width=s.x;t.height=s.y;var x=t.getContext("2d");x.fillStyle=col;x.globalAlpha=.2;
   for(var i=16;i<s.x;i+=32)for(var j=16;j<s.y;j+=32){x.beginPath();x.arc(i,j,1.5,0,6.2832);x.fill()}return t}});
  new Dots({tileSize:256,updateWhenZooming:false}).addTo(map);
  DK.forEach(function(k){var d=D[k];
   var ll=d.rings.map(function(r){return[r.map(function(p){return[LAT1-p[1]/K0,p[0]/(CS*K0)+LON0]})]});
   var pl=L.polygon(ll,{pane:"jd",className:"jd",smoothFactor:1.3,interactive:false}).addTo(map);pl._jll=ll;DL[k]=pl});
  rg=L.layerGroup().addTo(map);pg=L.layerGroup().addTo(map);eg=L.layerGroup().addTo(map);
  map.fitBounds(BDB,{animate:false});
  map.on("zoomend",zfx);map.on("click",onClick);zfx();
  g("jmap").addEventListener("pointerdown",function(){if(P.act)P.free=true});
  setTimeout(function(){map.invalidateSize();map.fitBounds(BDB,{animate:false});zfx()},80)}
 function zfx(){if(!map)return;var z=map.getZoom(),e=g("jmap");e.classList.toggle("zfar",z<9.5);e.classList.toggle("znear",z>9.5)}
 function fitB(bb,o){o=o||{};if(!map||!bb)return;map.flyToBounds(bb,{padding:o.padding||[50,50],maxZoom:o.maxZoom||15,duration:o.duration||1.3})}
 g("jzi").onclick=function(){if(map)map.zoomIn(1)};g("jzo").onclick=function(){if(map)map.zoomOut(1)};

 /* ---------- আঁকা ---------- */
 function mkLines(s,k,grp){
  var md=MODES[s.m],cs=L.polyline(s.pts,{pane:"jg",color:"#fff",weight:8,opacity:.85*k,lineCap:"round",lineJoin:"round",smoothFactor:1.5,interactive:false}),
      ln=L.polyline(s.pts,{pane:"jr",color:md.c,weight:4,opacity:k,dashArray:md.dash||null,lineCap:"round",lineJoin:"round",smoothFactor:1.5});
  ln.bindTooltip(md.n,{sticky:true,className:"jtp"});grp.addLayer(cs);grp.addLayer(ln);return{g:cs,l:ln}}
 function stopMk(s,onclick){
  var m=L.marker([s.a,s.o],{icon:L.divIcon({className:"jlbw",html:'<div class="jlb">'+esc(stTxt(s))+"</div>",iconSize:[0,0]}),keyboard:false});
  if(onclick)m.on("click",function(ev){L.DomEvent.stopPropagation(ev);onclick()});return m}
 function paintDist(){
  var v=visited();DK.forEach(function(k){var l=DL[k],el=l&&l.getElement&&l.getElement();if(el)el.classList.toggle("v",!!v[k]);
   if(v[k]&&!DV[k])DV[k]=L.polygon(l._jll,{pane:"jd2",className:"jd2",smoothFactor:1.3,interactive:false}).addTo(map);
   if(!v[k]&&DV[k]){map.removeLayer(DV[k]);delete DV[k]}
   if(l){l.unbindTooltip();if(v[k])l.bindTooltip(D[k].bn,{permanent:true,direction:"center",className:"jdl",interactive:false})}})}
 function draw(){
  if(!map)return;rg.clearLayers();pg.clearLayers();
  Object.keys(PJ).forEach(function(id){var j=PJ[id];if(E&&E.id===id)return;if(P.act&&P.set[id])return;var k=P.act?.35:1;
   j.segs.forEach(function(s){mkLines(s,k,rg)});if(!P.act)j.stops.forEach(function(s){pg.addLayer(stopMk(s))})});
  paintDist()}
 function refresh(){
  var v=visited(),vn=Object.keys(v).length,all=real(),tot=0;all.forEach(function(j){tot+=j.len});
  var days={};all.forEach(function(j){days[j.dt]=1});
  g("jnn").textContent=nb(vn)+"/"+nb(DK.length)+" জেলা";
  g("jns").textContent=err?"ডেটা আনা যায়নি ("+err+")":all.length?nb(Object.keys(days).length)+" দিনের জার্নি · "+nb(Math.round(tot/100)/10)+" কিমি":(ld?"এখনো কোনো যাত্রা নেই":"");
  if(map)draw();ctl()}
 function ctl(){var pl=g("jpl"),ad=g("jad"),bar=g("jbar");
  if(E){bar.style.display="none";return}bar.style.display="";
  if(P.act){pl.textContent=P.on?"⏸ থামো":"▶ চালাও";ad.textContent="✕ বন্ধ"}else{pl.textContent="▶ প্লে";ad.textContent="＋ যোগ করো"}}

 /* ---------- প্লে বাছাই (নিচের শিট) ---------- */
 function closeSheet(){sh.classList.remove("on");bk.classList.remove("on")}
 bk.onclick=closeSheet;
 function chipBtn(t,f){var b=LV.el("button","chip",t);b.onclick=function(){closeSheet();f()};return b}
 function openSheet(){
  var all=real(),c=LV.el("div","jsc");sh.innerHTML="";sh.appendChild(c);
  c.appendChild(LV.el("div","","কী দেখবে?"));
  if(!all.length){
   c.appendChild(LV.el("p","hint","এখনো কোনো যাত্রা যোগ হয়নি। আগে অ্যানিমেশনটা দেখতে চাইলে নমুনা চালাও (এটা আসল রুট না, সেভও হয় না)।"));
   var r0=LV.el("div","jrow");r0.appendChild(chipBtn("✨ নমুনা চালাও",function(){demoOn=true;reparse();draw();playSel([PJ.demo])}));c.appendChild(r0)}
  else{
   var r=LV.el("div","jrow");r.appendChild(chipBtn("সব যাত্রা",function(){playSel(chron(all))}));c.appendChild(r);
   var dts={};all.forEach(function(j){(dts[j.dt]=dts[j.dt]||[]).push(j)});
   c.appendChild(LV.el("h4","","তারিখ ধরে (পুরো দিনের জার্নি)"));var r1=LV.el("div","jrow");
   Object.keys(dts).sort().reverse().forEach(function(d){r1.appendChild(chipBtn(fdt(d),function(){playSel(chron(dts[d]))}))});c.appendChild(r1);
   var v=visited(),vk=DK.filter(function(k){return v[k]});
   c.appendChild(LV.el("h4","","জেলা ধরে"));var r2=LV.el("div","jrow");
   vk.forEach(function(k){r2.appendChild(chipBtn(D[k].bn,function(){playSel(chron(all.filter(function(j){return j.ds.indexOf(k)>=0})))}))});c.appendChild(r2);
   var dt=document.createElement("details");dt.appendChild(LV.el("summary","","যাত্রা বদলাও / মুছো"));
   all.slice().sort(function(a,b){return (b.dt||"").localeCompare(a.dt||"")||b.t-a.t}).forEach(function(j){
    var row=LV.el("div","jer"),l=LV.el("div","");l.appendChild(LV.el("div","",j.nm));l.appendChild(LV.el("small","",fdt(j.dt)+" · "+nb(Math.round(j.len/100)/10)+" কিমি"));row.appendChild(l);
    var bs=LV.el("div",""),ed=LV.el("button","ghost","বদলাও"),dl=LV.el("button","ghost","মুছো");bs.appendChild(ed);bs.appendChild(document.createTextNode(" "));bs.appendChild(dl);
    ed.onclick=function(){closeSheet();editJ(j.id)};
    dl.onclick=function(){if(!confirm("“"+j.nm+"” যাত্রাটা চিরতরে মুছবে?"))return;closeSheet();DB.doc("meta/journeys").update("j."+j.id,firebase.firestore.FieldValue.delete()).catch(function(e){say("মুছতে পারিনি: "+(e.code||""))})};
    row.appendChild(bs);dt.appendChild(row)});
   c.appendChild(dt)}
  bk.classList.add("on");sh.classList.add("on")}
 g("jpl").onclick=function(){
  if(E)return;
  if(P.act){if(P.on){P.on=false;cancelAnimationFrame(P.raf)}else{P.on=true;P.last=performance.now();P.raf=requestAnimationFrame(tick)}ctl();return}
  if(!map){open();setTimeout(openSheet,700);return}openSheet()};
 g("jad").onclick=function(){if(P.act){stopPlay();endDemo();return}newJ()};

 /* ---------- প্লেব্যাক ---------- */
 function endDemo(){if(demoOn){demoOn=false;reparse();if(map)draw()}}
 var P={on:false,act:false,set:{},steps:[],k:0,t:0,d:0,ph:0,cam:1.4,free:false,last:0,raf:0,mk:null,grp:null,lines:null,mode:"bus",bb:null,cs:null};
 function chip(t){var c=g("jdc");if(!t){c.classList.remove("on");return}c.textContent=t;c.classList.add("on")}
 function mkHtml(m,txt,stopped){
  var md=MODES[m],body=m==="walk"?'<div class="jw"><span style="--jc:#2563EB">🚶‍♂️</span><span style="--jc:#E0356B">🚶‍♀️</span></div>':'<span class="jv" style="--jc:'+md.c+'">'+md.e+"</span>";
  return'<div class="jmo'+(stopped?" st":"")+'"><div class="jml">'+esc(txt)+"</div>"+body+"</div>"}
 function setMk(m,txt,stopped,pos){
  var ic=L.divIcon({className:"jmk",html:mkHtml(m,txt,stopped),iconSize:[0,0]});
  if(!P.mk)P.mk=L.marker(pos,{icon:ic,interactive:false,keyboard:false,zIndexOffset:1000}).addTo(map);else{P.mk.setIcon(ic);if(pos)P.mk.setLatLng(pos)}}
 function steps(js){var o=[];js.forEach(function(j){o.push({t:"j",j:j});
  for(var i=0;i<=j.segs.length;i++){j.stops.forEach(function(s){if(s.i===i)o.push({t:"stop",s:s,j:j})});if(i<j.segs.length)o.push({t:"seg",s:j.segs[i],j:j})}});return o}
 function stopPlay(){P.on=false;P.act=false;P.set={};cancelAnimationFrame(P.raf);
  if(map){if(P.mk){map.removeLayer(P.mk);P.mk=null}if(P.grp){map.removeLayer(P.grp);P.grp=null}}chip(null);if(map)draw();ctl()}
 function playSel(js){
  if(E||!js||!js.length)return;
  if(!map){open();setTimeout(function(){playSel(js)},700);return}
  stopPlay();
  P.act=true;P.on=true;P.free=false;P.set={};js.forEach(function(j){P.set[j.id]=1});P.steps=steps(js);P.k=0;P.bb=null;js.forEach(function(j){if(j.bb)P.bb=mrg(P.bb,j.bb)});
  P.grp=L.layerGroup().addTo(map);P.last=performance.now();draw();ctl();
  try{g("jmw").scrollIntoView({behavior:"smooth",block:"center"})}catch(e){}
  enter();P.raf=requestAnimationFrame(tick)}
 function enter(){
  var s=P.steps[P.k];if(!s){finish();return}P.t=0;
  if(s.t==="j"){var f=s.j.segs[0];P.mode=f.m;chip(fdt(s.j.dt)+" · "+s.j.nm);setMk(f.m,MODES[f.m].n,false,f.pts[0]);if(!P.free)fitB(f.bb,{padding:[60,60],maxZoom:16,duration:1.1});P.d=1.2}
  else if(s.t==="stop"){setMk(P.mode,stTxt(s.s),true,[s.s.a,s.s.o]);P.d=2.6}
  else{var sg=s.s,md=MODES[sg.m];P.mode=sg.m;P.lines=mkLines(sg,1,P.grp);P.lines.l.setLatLngs([sg.pts[0],sg.pts[0]]);P.lines.g.setLatLngs([sg.pts[0],sg.pts[0]]);
   setMk(sg.m,md.n,false,sg.pts[0]);if(!P.free){fitB(sg.bb,{padding:[60,60],maxZoom:16,duration:1.2});P.cam=1.5}else P.cam=.2;P.ph=0;P.d=sg.dur}}
 function at(s,d){var c=s.cum,lo=0,hi=c.length-1;while(hi-lo>1){var m=(lo+hi)>>1;if(c[m]<=d)lo=m;else hi=m}
  var a=s.pts[lo],b=s.pts[hi],seg=c[hi]-c[lo],f=seg>0?(d-c[lo])/seg:0;return{i:lo,p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}}
 function next(){var s=P.steps[P.k];if(s&&s.t==="stop")pg&&P.grp&&P.grp.addLayer(stopMk(s.s));P.k++;enter()}
 function tick(ts){
  if(!P.on)return;var dt=Math.min(.06,(ts-P.last)/1000);P.last=ts;var s=P.steps[P.k];if(!s){finish();return}
  if(s.t==="seg"){
   if(P.ph===0){P.t+=dt;if(P.t>=P.cam){P.ph=1;P.t=0}}
   else{P.t+=dt;var pr=Math.min(1,P.t/P.d),e=at(s.s,pr*s.s.len),ls=s.s.pts.slice(0,e.i+1);ls.push(e.p);P.lines.l.setLatLngs(ls);P.lines.g.setLatLngs(ls);P.mk.setLatLng(e.p);if(pr>=1){next();if(!P.act)return}}}
  else{P.t+=dt;if(P.t>=P.d){next();if(!P.act)return}}
  P.raf=requestAnimationFrame(tick)}
 function finish(){
  chip("যাত্রা শেষ 💗");if(P.mk){map.removeLayer(P.mk);P.mk=null}
  if(!P.free&&P.bb)fitB(P.bb,{padding:[50,50],maxZoom:13,duration:1.6});
  P.on=false;P.act=false;P.set={};cancelAnimationFrame(P.raf);
  setTimeout(function(){if(!P.act){chip(null);if(P.grp){map.removeLayer(P.grp);P.grp=null}endDemo();draw()}},2400);ctl()}

 /* ---------- এডিটর ---------- */
 var E=null;
 function flat(sg){var o=[];sg.legs.forEach(function(l){l.forEach(function(p){var q=o[o.length-1];if(!q||q[0]!==p[0]||q[1]!==p[1])o.push(p)})});return o}
 function route(prof,a,b){
  var u=RT[prof]+a[1].toFixed(6)+","+a[0].toFixed(6)+";"+b[1].toFixed(6)+","+b[0].toFixed(6)+"?overview=full&geometries=geojson";
  var f=fetch(u).then(function(r){return r.json()}).then(function(j){if(!j.routes||!j.routes[0])throw new Error("no");return j.routes[0].geometry.coordinates.map(function(c){return[c[1],c[0]]})});
  var t=new Promise(function(_,rej){setTimeout(function(){rej(new Error("time"))},9000)});return Promise.race([f,t])}
 function newJ(){if(!map){open();setTimeout(newJ,700);return}stopPlay();
  E={id:"j"+Date.now().toString(36),nm:"",dt:LV.day(),segs:[],stops:[],mode:"rk",busy:false,start:null,last:null,brk:false};eUI();ePrev();draw();map.flyToBounds(BDB,{duration:1})}
 function editJ(id){var j=PJ[id];if(!j||!map)return;stopPlay();
  E={id:id,nm:j.nm,dt:j.dt,segs:j.segs.map(function(s){return{m:s.m,legs:[s.pts.slice()]}}),stops:j.stops.map(function(s){return{n:s.n,a:s.a,o:s.o,i:s.i}}),mode:"rk",busy:false,start:null,last:null,brk:false};
  var lg=E.segs.length&&E.segs[E.segs.length-1].legs[0];E.last=lg?lg[lg.length-1]:null;E.brk=lastStopHere();eUI();ePrev();draw();if(j.bb)fitB(j.bb)}
 function lastStopHere(){var s=E.stops[E.stops.length-1];return !!s&&s.i===E.segs.length}
 function eUI(){
  var el=g("jed");el.classList.add("on");el.innerHTML="";ctl();
  var n=document.createElement("input");n.className="jf";n.placeholder="যাত্রার নাম (যেমন: রাজশাহী ভ্রমণ)";n.maxLength=60;n.value=E.nm;n.oninput=function(){E.nm=n.value};
  var d=document.createElement("input");d.type="date";d.className="jf";d.value=E.dt||LV.day();d.onchange=function(){E.dt=d.value};
  el.appendChild(n);el.appendChild(d);
  var r=LV.el("div","jrow");MORD.forEach(function(m){var b=LV.el("button","chip"+(E.mode===m?" on":""),MODES[m].s);b.onclick=function(){E.mode=m;eUI()};r.appendChild(b)});el.appendChild(r);
  var r2=LV.el("div","jrow");
  function btn(t,cls,f){var b=LV.el("button",cls,t);b.onclick=f;r2.appendChild(b)}
  btn("↩ আনডু","ghost",eUndo);btn("থামলাম","ghost",eStop);btn("✓ সেভ","",eSave);btn("বাদ","ghost",eCancel);
  el.appendChild(r2);var h=LV.el("p","hint","");h.id="jhn";el.appendChild(h);hint()}
 function hint(t){var h=g("jhn");if(!h)return;h.textContent=t||(!E.last?"যানবাহন বেছে ম্যাপে শুরুর জায়গায় ট্যাপ করো। জুম করে ঠিক জায়গা ধরো।":"পরের জায়গায় ট্যাপ করো। কোথাও থামলে “থামলাম” চাপো।")}
 function ePrev(){
  if(!map||!eg)return;eg.clearLayers();if(!E)return;
  E.segs.forEach(function(sg){var md=MODES[sg.m],pts=flat(sg);if(pts.length<2)return;
   eg.addLayer(L.polyline(pts,{pane:"jg",color:"#fff",weight:8,opacity:.85,lineCap:"round",interactive:false}));
   eg.addLayer(L.polyline(pts,{pane:"jr",color:md.c,weight:4,opacity:1,dashArray:md.dash||null,lineCap:"round",lineJoin:"round",interactive:false}))});
  if(E.start)eg.addLayer(L.circleMarker(E.start,{radius:7,color:"#fff",weight:3,fillColor:"#16A37F",fillOpacity:1,interactive:false}));
  if(E.last&&E.segs.length)eg.addLayer(L.circleMarker(E.last,{radius:6,color:"#fff",weight:3,fillColor:MODES[E.mode].c,fillOpacity:1,interactive:false}));
  E.stops.forEach(function(s,i){eg.addLayer(stopMk(s,function(){if(E&&confirm("“"+stTxt(s)+"” মুছবে?")){E.stops.splice(i,1);E.brk=lastStopHere();ePrev()}}))})}
 function onClick(ev){
  if(!E||E.busy||!ev.latlng)return;var ll=[ev.latlng.lat,ev.latlng.lng];
  if(!E.last){E.start=ll;E.last=ll;ePrev();hint();return}
  var a=E.last,md=MODES[E.mode];
  function done(leg){E.busy=false;var sg=E.segs[E.segs.length-1];if(!sg||sg.m!==E.mode||E.brk){sg={m:E.mode,legs:[]};E.segs.push(sg);E.brk=false}sg.legs.push(leg);E.last=leg[leg.length-1];ePrev();hint()}
  if(!md.prof){done([a,ll]);return}
  E.busy=true;hint("⏳ রাস্তা খোঁজা হচ্ছে…");
  route(md.prof,a,ll).then(done).catch(function(){done([a,ll]);hint("এখানে রাস্তা পাওয়া যায়নি, সোজা লাইন বসেছে। ঠিক না লাগলে আনডু করে মাঝে আরেকটা ট্যাপ দাও।")})}
 function eStop(){
  if(!E||E.busy)return;if(!E.last){hint("আগে ম্যাপে শুরুর জায়গায় ট্যাপ করো।");return}
  var n=prompt("এখানে থেমে কী করছো? (যেমন: চা খেলাম)");if(n===null)return;
  E.stops.push({n:n.trim().slice(0,40),a:+E.last[0].toFixed(5),o:+E.last[1].toFixed(5),i:E.segs.length});E.brk=true;ePrev();hint("থামার জায়গা যোগ হয়েছে। এবার পরের জায়গায় ট্যাপ করো।")}
 function eUndo(){
  if(!E||E.busy)return;
  if(lastStopHere()){E.stops.pop()}
  else{var sg=E.segs[E.segs.length-1];
   if(sg){sg.legs.pop();if(!sg.legs.length)E.segs.pop();var s2=E.segs[E.segs.length-1];if(s2){var l=s2.legs[s2.legs.length-1];E.last=l[l.length-1]}else E.last=E.start}
   else if(E.start){E.start=null;E.last=null}}
  E.brk=lastStopHere();ePrev();hint()}
 function eClose(){E=null;if(eg)eg.clearLayers();var el=g("jed");el.classList.remove("on");el.innerHTML="";draw();ctl()}
 function eCancel(){if(E&&(E.segs.length||E.stops.length)&&!confirm("এঁকে রাখা সব মুছে যাবে। বাদ দেবে?"))return;eClose()}
 function eSave(){
  if(!E||E.busy)return;var s=[],map2=[],n=0;
  E.segs.forEach(function(sg,i){map2[i]=n;var pts=dp(flat(sg),3e-5);if(pts.length>=2){s.push({m:sg.m,p:enc(pts)});n++}});map2[E.segs.length]=n;
  if(!s.length){hint("অন্তত একটা অংশ আঁকো (শুরু আর আরেকটা জায়গায় ট্যাপ)।");return}
  var v={nm:(E.nm||"").trim()||"নামহীন যাত্রা",dt:E.dt||LV.day(),s:s,
   l:E.stops.map(function(x){return{n:x.n,a:x.a,o:x.o,i:map2[x.i]==null?n:map2[x.i]}}),by:(typeof WHO!=="undefined"?WHO:""),t:Date.now()};
  var all={};Object.keys(J).forEach(function(k){all[k]=J[k]});all[E.id]=v;
  if(JSON.stringify(all).length>900000){hint("জায়গা শেষের কাছে (১ MB সীমা)। পুরোনো কোনো যাত্রা মুছে তারপর সেভ করো।");return}
  E.busy=true;hint("সেভ হচ্ছে…");var id=E.id,o={};o[id]=v;
  DB.doc("meta/journeys").set({j:o},{merge:true}).then(function(){eClose();say("সেভ হয়েছে ✓");setTimeout(function(){if(PJ[id]&&!E)playSel([PJ[id]])},600)})
   .catch(function(e){if(E)E.busy=false;hint("সেভ হয়নি: "+(e.code||"সমস্যা"))})}

 setInterval(function(){if(pn.offsetParent===null){if(P.act){stopPlay();endDemo()}closeSheet()}},500);
 LV.onStart(function(){
  DB.doc("meta/journeys").onSnapshot(function(s){J=(s.data()||{}).j||{};ld=true;err="";reparse();refresh()},function(e){err=e.code||"error";ld=true;refresh()})});
})();
