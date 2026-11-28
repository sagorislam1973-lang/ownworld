/* ===== 🧭 আমাদের জার্নি: ভ্রমণের অ্যানিমেটেড মানচিত্র =====
   স্মৃতি ট্যাবের চিপ। শুরুতে পুরো বাংলাদেশ (ডট-ম্যাপ, ৬৪ জেলা, bdmap.js), জুম করলে আসল রাস্তার ম্যাপ (OpenStreetMap)।
   প্রতিটা যাত্রা = কয়েকটা অংশ। প্রতিটা অংশের যানবাহন: 🛺 রিক্সা, 🚌 বাস, 🚐 অটো, 🚶 হাঁটা, ⛵ নৌকা।
   ▶ চাপলে ক্যামেরা অংশে অংশে জুম করে, লাইন আঁকা হয়, আইকন রুট ধরে চলে। হাতে জুম/প্যান সবসময় করা যায়।
   যে জেলায় রুট পড়েছে সেটা আপনা-আপনি রঙিন গ্রেডিয়েন্টে ভরে যায়।
   নতুন যাত্রা: ম্যাপে ট্যাপ করে আঁকো। রিক্সা/বাস/অটো/হাঁটায় রাস্তা ধরে বসে যায় (OSM রাউটিং), নৌকায় যেভাবে ট্যাপ করবে সেভাবে।
   ডেটা: meta/journeys = { j: { id: { nm, dt, s:[{m,p}], l:[{n,a,o}], by, t } } }
     m = rk|bus|auto|walk|boat,  p = এনকোড করা রুট (polyline, ১ মিটার নির্ভুলতা),  l = জায়গার লেবেল
   (Firestore-এ নেস্টেড অ্যারে চলে না, তাই রুট টেক্সট হিসেবে রাখা। একটাই ডকুমেন্ট, সীমা ১ MB, সেভের সময় মাপা হয়।) */
(function(){
 var M=window.BDMAP;if(!M||!window.LV)return;
 var K0=150,LON0=88.0,LAT1=26.7,CS=Math.cos(23.7*Math.PI/180);
 var BDB=[[20.55,87.95],[26.7,92.75]];
 /* যানবাহন: আইকন/রং/রাউটিং প্রোফাইল/গড় গতি (মিটার/সেকেন্ড, শুধু অ্যানিমেশনের সময় ঠিক করতে) — এখানেই বদলানো যায় */
 var MODES={
  rk:{n:"রিক্সা ভ্রমণ",e:"🛺",c:"#F5A524",prof:"bike",v:350},
  bus:{n:"বাস ভ্রমণ",e:"🚌",c:"#E0356B",prof:"car",v:2200},
  auto:{n:"অটো ভ্রমণ",e:"🚐",c:"#16A37F",prof:"car",v:1200},
  walk:{n:"হাঁটা",e:"🚶",c:"#7C5CFF",prof:"foot",v:70,dash:"1 9"},
  boat:{n:"নৌকা ভ্রমণ",e:"⛵",c:"#1E88E5",prof:null,v:600,dash:"10 9"}
 };
 var MORD=["rk","bus","auto","walk","boat"];
 var RT={car:"https://routing.openstreetmap.de/routed-car/route/v1/driving/",bike:"https://routing.openstreetmap.de/routed-bike/route/v1/driving/",foot:"https://routing.openstreetmap.de/routed-foot/route/v1/driving/"};
 var EMOJI=/^[\u2600-\u27BF\u{1F300}-\u{1FAFF}]/u;

 function g(i){return document.getElementById(i)}
 function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function nb(n){return typeof bn==="function"?bn(n):String(n)}
 function fdt(s){try{return typeof fd==="function"?fd(s):s}catch(e){return s}}
 function hv(a,b){var R=6371000,r=Math.PI/180,x=(b[0]-a[0])*r,y=(b[1]-a[1])*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 function lab(p){var n=p.n||"";return EMOJI.test(n)?n:"📍 "+n}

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

 /* ---------- জেলা (bdmap.js-এর আকার থেকে, কোন রুট কোন জেলায় পড়ল চেনার জন্য) ---------- */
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
 var J={},PJ={},cur=null,demoOn=false,err="",ld=false,map=null;
 var show={};MORD.forEach(function(m){show[m]=true});
 function demoJ(){
  function S(m,a){return{m:m,p:enc(a)}}
  return{id:"demo",demo:1,nm:"নমুনা যাত্রা (আসল রুট না)",dt:LV.day(),
   s:[S("rk",[[24.3636,88.6241],[24.3668,88.6180],[24.3690,88.6150],[24.3722,88.6090],[24.3745,88.6042]]),
      S("bus",[[24.3745,88.6042],[24.3850,88.7200],[24.4040,88.9000],[24.4100,88.9800],[24.4250,89.2500],[24.4500,89.4500],[24.4534,89.7006]]),
      S("boat",[[24.4534,89.7006],[24.4480,89.7400],[24.4360,89.7750],[24.4150,89.8050]]),
      S("walk",[[24.4150,89.8050],[24.4120,89.8100],[24.4090,89.8120],[24.4060,89.8180]])],
   l:[{n:"রাজশাহী",a:24.3745,o:88.6042},{n:"সিরাজগঞ্জ",a:24.4534,o:89.7006}]}}
 function parseJ(id,j){var segs=[],bb=null,tot=0,ds={};
  (j.s||[]).forEach(function(s){var pts=dec(s.p||"");if(pts.length<2)return;var cum=[0],l=0,m=MODES[s.m]?s.m:"bus";
   for(var i=1;i<pts.length;i++){l+=hv(pts[i-1],pts[i]);cum.push(l)}
   var b=bbox(pts);bb=mrg(bb,b);tot+=l;
   var step=Math.max(1,Math.floor(pts.length/80));for(var q=0;q<pts.length;q+=step){var k=distOf(pts[q][0],pts[q][1]);if(k)ds[k]=1}
   var e=pts[pts.length-1],k2=distOf(e[0],e[1]);if(k2)ds[k2]=1;
   segs.push({m:m,pts:pts,cum:cum,len:l,bb:b,dur:Math.max(3,Math.min(10,l/MODES[m].v))})});
  return{id:id,nm:j.nm||"যাত্রা",dt:j.dt||"",segs:segs,len:tot,bb:bb,ds:Object.keys(ds),pl:j.l||[],by:j.by,demo:j.demo,raw:j}}
 function reparse(){PJ={};Object.keys(J).forEach(function(id){PJ[id]=parseJ(id,J[id])});
  if(demoOn)PJ.demo=parseJ("demo",demoJ());
  if(cur&&!PJ[cur])cur=null;if(!cur){var l=ids()[0];cur=l||null}}
 function ids(){return Object.keys(PJ).filter(function(i){return !PJ[i].demo}).sort(function(a,b){return (PJ[b].dt||"").localeCompare(PJ[a].dt||"")||(J[b].t||0)-(J[a].t||0)})}
 function visited(){var v={};Object.keys(PJ).forEach(function(i){if(!PJ[i].demo)PJ[i].ds.forEach(function(k){v[k]=1})});return v}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent="#gjn .jh{text-align:center}#gjn .jn{font-family:'Tiro Bangla',serif;font-size:2.5rem;line-height:1.15;background:linear-gradient(90deg,var(--rose),var(--gold),#7C5CFF);-webkit-background-clip:text;background-clip:text;color:transparent}"+
  "#jmw{position:relative;border-radius:22px;overflow:hidden;border:1px solid var(--line);box-shadow:0 12px 34px rgba(224,53,107,.16)}"+
  "#jmap{height:min(70vh,580px);z-index:0;isolation:isolate;background:radial-gradient(120% 90% at 15% 8%,rgba(255,123,166,.42),transparent 60%),radial-gradient(100% 80% at 92% 92%,rgba(124,92,255,.32),transparent 60%),radial-gradient(70% 50% at 70% 35%,rgba(245,165,36,.20),transparent 70%),linear-gradient(160deg,var(--bg),var(--bg2))}"+
  "#jmap .leaflet-tile-pane{filter:saturate(.6) sepia(.14) hue-rotate(-16deg) brightness(1.03)}"+
  ":root[data-theme=dark] #jmap .leaflet-tile-pane{filter:invert(.92) hue-rotate(180deg) saturate(.5) brightness(.82)}"+
  "@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #jmap .leaflet-tile-pane{filter:invert(.92) hue-rotate(180deg) saturate(.5) brightness(.82)}}"+
  "#jmap .jd{fill:url(#jdt);fill-opacity:1;stroke:rgba(138,75,102,.38);stroke-width:.7px;opacity:var(--pf,1);transition:opacity .4s}"+
  "#jmap .jd.v{fill:url(#jgv);fill-opacity:.9;stroke:#fff;stroke-width:1.2px}"+
  "#jmap .jdl{background:transparent;border:0;box-shadow:none;color:#4A1530;font-weight:700;font-size:.8rem;text-shadow:0 0 5px #fff,0 0 5px #fff;opacity:1;transition:opacity .3s}#jmap .jdl:before{display:none}"+
  "#jmap.znear .jdl{opacity:0}#jmap.zfar .jlb{opacity:0}"+
  "#jmap .jtp{border-radius:999px;font-weight:600;padding:3px 10px}"+
  ".jlbw{width:0!important;height:0!important}.jlb{position:absolute;transform:translate(-50%,-135%);white-space:nowrap;background:rgba(255,255,255,.94);color:#4A1530;border-radius:999px;padding:3px 10px;font-size:.78rem;font-weight:600;box-shadow:0 3px 10px rgba(0,0,0,.22);transition:opacity .3s}"+
  ".jlb:after{content:'';position:absolute;left:50%;bottom:-4px;width:8px;height:8px;background:inherit;transform:translateX(-50%) rotate(45deg)}"+
  ".jmk{width:0!important;height:0!important}.jmk span{position:absolute;left:-19px;top:-19px;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fff;font-size:21px;box-shadow:0 5px 16px rgba(0,0,0,.35),0 0 0 3px var(--jc,#E0356B)}"+
  "@media (prefers-reduced-motion:no-preference){.jmk span{animation:jbob .7s ease-in-out infinite alternate}}@keyframes jbob{from{transform:translateY(0)}to{transform:translateY(-4px)}}"+
  "#jbn{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:5;max-width:92%;text-align:center;pointer-events:none;opacity:0;transition:opacity .35s}#jbn.on{opacity:1}"+
  "#jbn b{display:inline-block;color:#fff;font-size:1rem;padding:7px 16px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.25)}#jbn small{display:block;margin-top:5px;font-size:.78rem;color:#4A1530;text-shadow:0 0 5px #fff,0 0 5px #fff}"+
  "#jctl{position:absolute;right:10px;bottom:10px;z-index:5;display:flex;flex-direction:column;gap:7px}#jctl button{width:40px;height:40px;padding:0;border-radius:50%;font-size:1.05rem;line-height:1;background:var(--glass);border:1px solid var(--line);color:var(--ink);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}#jctl button.on{background:var(--rose);color:#fff;border-color:var(--rose)}"+
  "#jplay{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:5;width:auto!important;padding:11px 26px!important;border-radius:999px!important;font-size:1.02rem!important;color:#fff!important;border:0!important;background:linear-gradient(90deg,var(--rose),#F5A524,#7C5CFF)!important;box-shadow:0 8px 22px rgba(224,53,107,.4)}"+
  ".jlg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0}.jlc{width:auto;padding:6px 12px;border-radius:999px;border:1.5px solid var(--c);background:transparent;color:var(--ink);font-size:.86rem;font-weight:400}.jlc.on{background:var(--c);color:#fff}.jlc:not(.on){opacity:.5}"+
  ".jc{border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:8px 0;background:var(--glass)}.jc.sel{border-color:var(--rose);box-shadow:0 0 0 2px rgba(224,53,107,.18)}.jc .jr1{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;cursor:pointer}.jc small{color:var(--soft)}.jc .jbs{display:flex;gap:6px;margin-top:9px}"+
  ".jbt{width:auto;padding:6px 13px;border-radius:12px}"+
  "#jed{border:1px solid var(--line);border-radius:16px;padding:12px;margin:12px 0;background:var(--glass);display:none}#jed.on{display:block}"+
  ".jf{width:100%;border:1.5px solid var(--line);background:var(--glass);color:var(--ink);border-radius:12px;padding:9px 12px;font:inherit;margin:4px 0}"+
  ".jrow{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.jrow button{width:auto;padding:6px 12px;border-radius:12px}";
 document.head.appendChild(st);
 var defs=document.createElementNS("http://www.w3.org/2000/svg","svg");defs.setAttribute("width","0");defs.setAttribute("height","0");defs.setAttribute("style","position:absolute");defs.setAttribute("aria-hidden","true");
 defs.innerHTML='<defs><linearGradient id="jgv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7BA6"/><stop offset=".55" stop-color="#F5A524"/><stop offset="1" stop-color="#7C5CFF"/></linearGradient><pattern id="jdt" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="rgba(138,75,102,.45)"/></pattern></defs>';
 document.body.appendChild(defs);

 /* ---------- প্যানেল ---------- */
 var pn=LV.el("div","panel card");pn.id="gjn";
 pn.innerHTML='<div class="jh"><div class="jn" id="jnn">০/৬৪ জেলা</div><div class="hint" id="jns">আমাদের জার্নি</div></div>'+
  '<div id="jmw" style="margin-top:12px"><div id="jmap"></div><div id="jbn"></div>'+
  '<div id="jctl"><button id="jzi" aria-label="বড় করো">＋</button><button id="jzo" aria-label="ছোট করো">－</button><button id="jrs" aria-label="পুরো বাংলাদেশ">🇧🇩</button><button id="jsp" aria-label="গতি">×১</button><button id="jcm" class="on" aria-label="অটো ক্যামেরা">🎥</button></div>'+
  '<button id="jplay" class="">▶ চালাও</button></div>'+
  '<div class="jlg" id="jlg"></div>'+
  '<div id="jed"></div><div id="jls"></div>'+
  '<button id="jnew" style="margin-top:10px">＋ নতুন যাত্রা আঁকো</button><p class="note" id="jnt"></p>';
 LV.panelChip(g("mm"),g("mem"),"🧭 আমাদের জার্নি",pn,function(){open()});
 function say(t){g("jnt").textContent=t||""}

 /* ---------- Leaflet লোড (location.js এর মতোই cdnjs; একবারই) ---------- */
 function loadL(cb){
  if(window.L){cb(null);return}
  if(!document.querySelector('script[src*="leaflet"]')){
   var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
   var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";document.head.appendChild(s)}
  var n=0,t=setInterval(function(){if(window.L){clearInterval(t);cb(null)}else if(++n>80){clearInterval(t);cb(true)}},150)}

 var tile=null,rg=null,pg=null,eg=null,DL={},mk=null,loading=false;
 function open(){
  if(map){setTimeout(function(){map.invalidateSize();zfx()},60);refresh();return}
  if(loading)return;loading=true;say("ম্যাপ আসছে…");
  loadL(function(e){loading=false;if(e||!window.L){say("ম্যাপ লোড হয়নি। ইন্টারনেট দেখে আবার চাপো।");return}say("");build();refresh()})}

 function build(){
  map=L.map("jmap",{zoomControl:false,attributionControl:false,minZoom:6,maxZoom:18,zoomSnap:.25,zoomDelta:.5,maxBounds:[[19.5,86.8],[27.6,93.9]],maxBoundsViscosity:.7,worldCopyJump:false});
  map.createPane("jd").style.zIndex=350;map.createPane("jg").style.zIndex=440;map.createPane("jr").style.zIndex=450;
  tile=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,opacity:0,attribution:"© OpenStreetMap"}).addTo(map);
  L.control.attribution({position:"bottomleft",prefix:false}).addTo(map);
  DK.forEach(function(k){var d=D[k];
   var ll=d.rings.map(function(r){return[r.map(function(p){return[LAT1-p[1]/K0,p[0]/(CS*K0)+LON0]})]});
   DL[k]=L.polygon(ll,{pane:"jd",className:"jd",smoothFactor:1.3,interactive:false}).addTo(map)});
  rg=L.layerGroup().addTo(map);pg=L.layerGroup().addTo(map);eg=L.layerGroup().addTo(map);
  map.fitBounds(BDB,{animate:false});
  map.on("zoom zoomend",zfx);map.on("click",onClick);zfx();
  g("jmap").addEventListener("pointerdown",function(){if(P.on&&!P.free){P.free=true;camBtn()}});
  setTimeout(function(){map.invalidateSize();map.fitBounds(BDB,{animate:false});zfx()},80)}
 function zfx(){if(!map)return;var z=map.getZoom(),t=Math.max(0,Math.min(1,(z-7.5)/2.5)),e=g("jmap");
  tile.setOpacity(t);e.style.setProperty("--pf",(1-t*.72).toFixed(2));e.classList.toggle("zfar",z<8.5);e.classList.toggle("znear",z>9.5)}
 function fitB(bb,o){o=o||{};if(!map||!bb)return;map.flyToBounds(bb,{padding:o.padding||[50,50],maxZoom:o.maxZoom||15,duration:o.duration||1.3})}

 /* ---------- আঁকা ---------- */
 function mkLines(s,k,grp){
  var md=MODES[s.m],gl=L.polyline(s.pts,{pane:"jg",color:md.c,weight:11,opacity:.14+.04*k,lineCap:"round",lineJoin:"round",smoothFactor:1.5,interactive:false}),
      ln=L.polyline(s.pts,{pane:"jr",color:md.c,weight:4.5,opacity:.55+.4*k,dashArray:md.dash||null,lineCap:"round",lineJoin:"round",smoothFactor:1.5});
  ln.bindTooltip(md.e+" "+md.n,{sticky:true,className:"jtp"});grp.addLayer(gl);grp.addLayer(ln);return{g:gl,l:ln}}
 function labelMk(p,onclick){
  var m=L.marker([p.a,p.o],{icon:L.divIcon({className:"jlbw",html:'<div class="jlb">'+esc(lab(p))+"</div>",iconSize:[0,0]}),keyboard:false});
  if(onclick)m.on("click",function(ev){L.DomEvent.stopPropagation(ev);onclick()});return m}
 function paintDist(){
  var v=visited();DK.forEach(function(k){var l=DL[k],el=l&&l.getElement&&l.getElement();if(el)el.classList.toggle("v",!!v[k]);
   if(l){l.unbindTooltip();if(v[k])l.bindTooltip(D[k].bn,{permanent:true,direction:"center",className:"jdl",interactive:false})}})}
 function draw(){
  if(!map)return;rg.clearLayers();pg.clearLayers();
  Object.keys(PJ).forEach(function(id){var j=PJ[id];if(E&&E.id===id)return;if(P.act&&P.id===id)return;var sel=id===cur||j.demo;
   j.segs.forEach(function(s){if(show[s.m])mkLines(s,sel?1:.3,rg)});
   j.pl.forEach(function(p){pg.addLayer(labelMk(p))})});
  paintDist()}

 /* ---------- তালিকা, পরিসংখ্যান ---------- */
 function refresh(){
  var v=visited(),vn=Object.keys(v).length,all=ids(),tot=0;all.forEach(function(i){tot+=PJ[i].len});
  g("jnn").textContent=nb(vn)+"/"+nb(DK.length)+" জেলা";
  g("jns").textContent=all.length?nb(all.length)+"টি যাত্রা · "+nb(Math.round(tot/100)/10)+" কিমি":"এখনো কোনো যাত্রা নেই";
  var lg=g("jlg");lg.innerHTML="";MORD.forEach(function(m){var md=MODES[m],b=LV.el("button","jlc"+(show[m]?" on":""),md.e+" "+md.n);b.style.setProperty("--c",md.c);
   b.onclick=function(){show[m]=!show[m];b.classList.toggle("on",show[m]);draw()};lg.appendChild(b)});
  list();if(map)draw()}
 function list(){
  var L0=g("jls");L0.innerHTML="";var all=ids();
  if(err){L0.appendChild(LV.el("p","hint","ডেটা আনা যায়নি ("+err+")। Firestore rules-এ meta/journeys চালু আছে কি না দেখো।"));return}
  if(!all.length&&ld){var e=LV.el("div","jc");e.appendChild(LV.el("div","","এখনো কোনো যাত্রা যোগ হয়নি।"));e.appendChild(LV.el("small","","নিচের বোতামে চেপে ম্যাপে এঁকে প্রথম যাত্রা যোগ করো। আগে অ্যানিমেশনটা দেখতে চাইলে নমুনা চালাও।"));
   var b=LV.el("button","ghost jbt","✨ নমুনা দেখো");b.style.marginTop="10px";b.onclick=function(){demoOn=true;reparse();open();setTimeout(function(){play("demo")},350)};e.appendChild(b);L0.appendChild(e)}
  if(demoOn&&PJ.demo){var d=LV.el("div","jc sel");d.appendChild(LV.el("div","","✨ নমুনা: এটা শুধু অ্যানিমেশন দেখার জন্য, আসল রুট না।"));var x=LV.el("button","ghost jbt","নমুনা সরাও");x.style.marginTop="8px";
   x.onclick=function(){demoOn=false;stopPlay();reparse();refresh()};d.appendChild(x);L0.appendChild(d)}
  all.forEach(function(id){var j=PJ[id],c=LV.el("div","jc"+(id===cur?" sel":"")),r=LV.el("div","jr1"),l=LV.el("div","");
   l.appendChild(LV.el("div","",j.nm));var cn={};j.segs.forEach(function(s){cn[s.m]=(cn[s.m]||0)+1});
   var sm=MORD.filter(function(m){return cn[m]}).map(function(m){return MODES[m].e+" "+nb(cn[m])}).join("  ");
   l.appendChild(LV.el("small","",(j.dt?fdt(j.dt)+" · ":"")+nb(Math.round(j.len/100)/10)+" কিমি"+(j.ds.length?" · "+j.ds.map(function(k){return D[k].bn}).join(", "):"")));
   l.appendChild(document.createElement("br"));l.appendChild(LV.el("small","",sm));r.appendChild(l);
   r.onclick=function(){cur=id;list();if(map){draw();fitB(j.bb)}};c.appendChild(r);
   var bs=LV.el("div","jbs"),p=LV.el("button","ghost jbt","▶ চালাও"),ed=LV.el("button","ghost jbt","✏️"),dl=LV.el("button","ghost jbt","🗑️");
   p.onclick=function(){play(id)};ed.onclick=function(){editJ(id)};
   dl.onclick=function(){if(!confirm("“"+j.nm+"” যাত্রাটা চিরতরে মুছবে?"))return;DB.doc("meta/journeys").update("j."+id,firebase.firestore.FieldValue.delete()).catch(function(e){say("মুছতে পারিনি: "+(e.code||""))})};
   bs.appendChild(p);bs.appendChild(ed);bs.appendChild(dl);c.appendChild(bs);L0.appendChild(c)});
  g("jnew").style.display=E?"none":""}

 /* ---------- প্লেব্যাক ---------- */
 var P={on:false,act:false,id:null,i:0,ph:0,t:0,speed:1,free:false,last:0,raf:0,lines:null,cam:1.5,segs:[],mk:null,grp:null};
 var SP=[1,2,4];
 function camBtn(){g("jcm").classList.toggle("on",!P.free)}
 function playBtn(){g("jplay").textContent=P.on?"⏸ থামাও":(P.act?"▶ চালিয়ে যাও":"▶ চালাও")}
 function banner(h){var b=g("jbn");if(!h){b.classList.remove("on");return}b.innerHTML=h;b.classList.add("on")}
 function stopPlay(){P.on=false;P.act=false;cancelAnimationFrame(P.raf);if(P.mk&&map){map.removeLayer(P.mk);P.mk=null}if(P.grp&&map){map.removeLayer(P.grp);P.grp=null}banner(null);playBtn();if(map)draw()}
 function play(id){
  if(E)return;
  if(!map){open();setTimeout(function(){play(id)},600);return}
  var j=PJ[id];if(!j||!j.segs.length){say("এই যাত্রায় রুট নেই।");return}
  stopPlay();cur=id;
  P.act=true;P.id=id;P.segs=j.segs;P.i=0;P.free=false;camBtn();P.grp=L.layerGroup().addTo(map);P.on=true;P.last=performance.now();
  draw();list();playBtn();
  try{g("jmw").scrollIntoView({behavior:"smooth",block:"center"})}catch(e){}
  startSeg();P.raf=requestAnimationFrame(tick)}
 function startSeg(){
  var s=P.segs[P.i],md=MODES[s.m],j=PJ[P.id];
  P.lines=mkLines(s,1,P.grp);P.lines.l.setLatLngs([s.pts[0],s.pts[0]]);P.lines.g.setLatLngs([s.pts[0],s.pts[0]]);
  if(!P.mk){P.mk=L.marker(s.pts[0],{icon:L.divIcon({className:"jmk",html:"",iconSize:[0,0]}),interactive:false,keyboard:false,zIndexOffset:1000}).addTo(map)}
  P.mk.setIcon(L.divIcon({className:"jmk",html:'<span style="--jc:'+md.c+'">'+md.e+"</span>",iconSize:[0,0]}));P.mk.setLatLng(s.pts[0]);
  banner('<b style="background:linear-gradient(90deg,'+md.c+',#7C5CFF)">'+md.e+" "+esc(md.n)+"</b><small>"+esc(j.nm)+" · "+nb(P.i+1)+"/"+nb(P.segs.length)+"</small>");
  if(!P.free){fitB(s.bb,{padding:[60,60],maxZoom:16,duration:1.2});P.cam=1.5}else P.cam=.25;
  P.ph=0;P.t=0}
 function at(s,d){var c=s.cum,lo=0,hi=c.length-1;while(hi-lo>1){var m=(lo+hi)>>1;if(c[m]<=d)lo=m;else hi=m}
  var a=s.pts[lo],b=s.pts[hi],seg=c[hi]-c[lo],f=seg>0?(d-c[lo])/seg:0;return{i:lo,p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}}
 function tick(ts){
  if(!P.on)return;
  var dt=Math.min(.06,(ts-P.last)/1000);P.last=ts;var s=P.segs[P.i];
  if(P.ph===0){P.t+=dt;if(P.t>=P.cam){P.ph=1;P.t=0}}
  else if(P.ph===1){P.t+=dt*P.speed;var pr=Math.min(1,P.t/s.dur),e=at(s,pr*s.len),ls=s.pts.slice(0,e.i+1);ls.push(e.p);
   P.lines.l.setLatLngs(ls);P.lines.g.setLatLngs(ls);P.mk.setLatLng(e.p);
   if(pr>=1){P.i++;if(P.i>=P.segs.length){P.ph=2;P.t=0;finishBanner()}else startSeg()}}
  else{P.t+=dt;if(P.t>=1.3){finish();return}}
  P.raf=requestAnimationFrame(tick)}
 function finishBanner(){var j=PJ[P.id];banner('<b style="background:linear-gradient(90deg,#E0356B,#F5A524,#7C5CFF)">🎉 যাত্রা শেষ</b><small>'+esc(j.nm)+" · "+nb(Math.round(j.len/100)/10)+" কিমি</small>");if(P.mk)P.mk.setIcon(L.divIcon({className:"jmk",html:'<span style="--jc:#E0356B">💗</span>',iconSize:[0,0]}));if(!P.free)fitB(j.bb,{padding:[50,50],maxZoom:13,duration:1.6})}
 function finish(){P.on=false;P.act=false;if(P.mk){map.removeLayer(P.mk);P.mk=null}if(P.grp){map.removeLayer(P.grp);P.grp=null}draw();playBtn();setTimeout(function(){if(!P.on)banner(null)},2200)}
 g("jplay").onclick=function(){
  if(E)return;
  if(P.act){if(P.on){P.on=false;cancelAnimationFrame(P.raf)}else{P.on=true;P.last=performance.now();P.raf=requestAnimationFrame(tick)}playBtn();return}
  var id=cur||ids()[0]||(demoOn?"demo":null);
  if(!id){demoOn=true;reparse();refresh();id="demo"}
  play(id)};
 g("jzi").onclick=function(){if(map)map.zoomIn(1)};g("jzo").onclick=function(){if(map)map.zoomOut(1)};
 g("jrs").onclick=function(){if(!map)return;if(P.act)stopPlay();map.flyToBounds(BDB,{duration:1.2})};
 g("jsp").onclick=function(){P.speed=SP[(SP.indexOf(P.speed)+1)%SP.length];g("jsp").textContent="×"+nb(P.speed)};
 g("jcm").onclick=function(){P.free=!P.free;camBtn();if(!P.free&&P.act&&P.on){var s=P.segs[P.i];if(s)fitB(s.bb,{padding:[60,60],maxZoom:16,duration:1})}};

 /* ---------- এডিটর ---------- */
 var E=null;
 function flat(sg){var o=[];sg.legs.forEach(function(l){l.forEach(function(p){var q=o[o.length-1];if(!q||q[0]!==p[0]||q[1]!==p[1])o.push(p)})});return o}
 function route(prof,a,b){
  var u=RT[prof]+a[1].toFixed(6)+","+a[0].toFixed(6)+";"+b[1].toFixed(6)+","+b[0].toFixed(6)+"?overview=full&geometries=geojson";
  var f=fetch(u).then(function(r){return r.json()}).then(function(j){if(!j.routes||!j.routes[0])throw new Error("no");return j.routes[0].geometry.coordinates.map(function(c){return[c[1],c[0]]})});
  var t=new Promise(function(_,rej){setTimeout(function(){rej(new Error("time"))},9000)});return Promise.race([f,t])}
 function newJ(){if(!map){open();setTimeout(newJ,600);return}stopPlay();E={id:"j"+Date.now().toString(36),nm:"",dt:LV.day(),segs:[],places:[],mode:"rk",snap:true,lab:false,busy:false,start:null,last:null,isNew:true};eUI();ePrev();draw();
  map.fitBounds(BDB,{animate:true})}
 function editJ(id){var j=PJ[id];if(!j||!map){open();return}stopPlay();
  E={id:id,nm:j.nm,dt:j.dt,segs:j.segs.map(function(s){return{m:s.m,legs:[s.pts.slice()]}}),places:(j.pl||[]).map(function(p){return{n:p.n,a:p.a,o:p.o}}),mode:"rk",snap:true,lab:false,busy:false,start:null,last:null};
  var lg=E.segs.length&&E.segs[E.segs.length-1].legs[0];E.last=lg?lg[lg.length-1]:null;eUI();ePrev();draw();if(j.bb)fitB(j.bb)}
 function eUI(){
  var el=g("jed");el.classList.add("on");el.innerHTML="";g("jnew").style.display="none";g("jls").style.display="none";g("jplay").style.display="none";
  var n=document.createElement("input");n.className="jf";n.placeholder="যাত্রার নাম (যেমন: রাজশাহী ভ্রমণ)";n.maxLength=60;n.value=E.nm;n.oninput=function(){E.nm=n.value};
  var d=document.createElement("input");d.type="date";d.className="jf";d.value=E.dt||LV.day();d.onchange=function(){E.dt=d.value};
  el.appendChild(n);el.appendChild(d);
  var r=LV.el("div","jrow");MORD.forEach(function(m){var b=LV.el("button","chip"+(E.mode===m&&!E.lab?" on":""),MODES[m].e+" "+MODES[m].n);b.onclick=function(){E.mode=m;E.lab=false;hint();eUI()};r.appendChild(b)});el.appendChild(r);
  var r2=LV.el("div","jrow");
  function btn(t,cls,f){var b=LV.el("button",cls||"ghost",t);b.onclick=f;r2.appendChild(b);return b}
  btn("↩ আনডু","ghost",eUndo);
  btn("📍 লেবেল"+(E.lab?" ✓":""),E.lab?"chip on":"ghost",function(){E.lab=!E.lab;hint();eUI()});
  btn(E.snap?"🛣️ রাস্তা ধরা: চালু":"🛣️ রাস্তা ধরা: বন্ধ","ghost",function(){E.snap=!E.snap;eUI()});
  btn("✓ সেভ","",eSave);btn("✕ বাতিল","ghost",eCancel);
  el.appendChild(r2);var h=LV.el("p","hint","");h.id="jhn";el.appendChild(h);hint()}
 function hint(t){var h=g("jhn");if(!h)return;
  h.textContent=t||(E.lab?"ম্যাপে যেখানে লেবেল চাও সেখানে ট্যাপ করো, তারপর নাম লেখো। লেবেলে ট্যাপ করলে মুছে যাবে।":
   !E.last?"আগে যানবাহন বাছো, তারপর ম্যাপে যাত্রার শুরুর জায়গায় ট্যাপ করো। জুম করে সঠিক জায়গা ধরতে পারো।":
   MODES[E.mode].prof&&E.snap?"পরের জায়গায় ট্যাপ করো, রাস্তা ধরে রুট বসবে। যানবাহন বদলালে নতুন অংশ শুরু হবে।":"পরের জায়গায় ট্যাপ করো, যেভাবে ট্যাপ করবে সেভাবেই লাইন হবে।")}
 function ePrev(){
  if(!map||!eg)return;eg.clearLayers();if(!E)return;
  E.segs.forEach(function(sg){var md=MODES[sg.m],pts=flat(sg);if(pts.length<2)return;
   eg.addLayer(L.polyline(pts,{pane:"jg",color:md.c,weight:11,opacity:.18,lineCap:"round",interactive:false}));
   eg.addLayer(L.polyline(pts,{pane:"jr",color:md.c,weight:4.5,opacity:.95,dashArray:md.dash||null,lineCap:"round",lineJoin:"round",interactive:false}))});
  if(E.start)eg.addLayer(L.circleMarker(E.start,{radius:7,color:"#fff",weight:3,fillColor:"#16A37F",fillOpacity:1,interactive:false}));
  if(E.last&&E.segs.length)eg.addLayer(L.circleMarker(E.last,{radius:6,color:"#fff",weight:3,fillColor:MODES[E.mode].c,fillOpacity:1,interactive:false}));
  E.places.forEach(function(p,i){eg.addLayer(labelMk(p,function(){if(E&&confirm("“"+p.n+"” লেবেল মুছবে?")){E.places.splice(i,1);ePrev()}}))})}
 function onClick(ev){
  if(!E||E.busy||!ev.latlng)return;var ll=[ev.latlng.lat,ev.latlng.lng];
  if(E.lab){var n=prompt("জায়গার নাম লেখো (শুরুতে ইমোজি দিতে পারো, যেমন 🏨 হোটেল)");if(n&&n.trim()){E.places.push({n:n.trim().slice(0,40),a:+ll[0].toFixed(5),o:+ll[1].toFixed(5)});E.lab=false;eUI();ePrev()}return}
  if(!E.last){E.start=ll;E.last=ll;ePrev();hint();return}
  var a=E.last,md=MODES[E.mode];
  function done(leg){E.busy=false;var sg=E.segs[E.segs.length-1];if(!sg||sg.m!==E.mode){sg={m:E.mode,legs:[]};E.segs.push(sg)}sg.legs.push(leg);E.last=leg[leg.length-1];ePrev();hint()}
  if(!md.prof||!E.snap){done([a,ll]);return}
  E.busy=true;hint("⏳ রাস্তা খোঁজা হচ্ছে…");
  route(md.prof,a,ll).then(done).catch(function(){hint("রাস্তা পাওয়া যায়নি, সোজা লাইন বসানো হলো। দরকার হলে আনডু করে “রাস্তা ধরা” বন্ধ করো।");done([a,ll])})}
 function eUndo(){
  if(!E||E.busy)return;var sg=E.segs[E.segs.length-1];
  if(sg){sg.legs.pop();if(!sg.legs.length)E.segs.pop();var s2=E.segs[E.segs.length-1];
   if(s2){var l=s2.legs[s2.legs.length-1];E.last=l[l.length-1]}else E.last=E.start}
  else if(E.start){E.start=null;E.last=null}
  else if(E.places.length)E.places.pop();
  ePrev();hint()}
 function eClose(){E=null;if(eg)eg.clearLayers();var el=g("jed");el.classList.remove("on");el.innerHTML="";g("jls").style.display="";g("jplay").style.display="";g("jnew").style.display="";draw();list()}
 function eCancel(){if(E&&(E.segs.length||E.places.length)&&!confirm("এঁকে রাখা সব মুছে যাবে। বাতিল করবে?"))return;eClose()}
 function eSave(){
  if(!E||E.busy)return;var s=[];
  E.segs.forEach(function(sg){var pts=dp(flat(sg),3e-5);if(pts.length>=2)s.push({m:sg.m,p:enc(pts)})});
  if(!s.length){say("অন্তত একটা অংশ আঁকো (শুরু আর কমপক্ষে আরেকটা জায়গায় ট্যাপ)।");hint("অন্তত একটা অংশ আঁকো।");return}
  var nm=(E.nm||"").trim()||"নামহীন যাত্রা";
  var v={nm:nm,dt:E.dt||LV.day(),s:s,l:E.places.map(function(p){return{n:p.n,a:p.a,o:p.o}}),by:(typeof WHO!=="undefined"?WHO:""),t:Date.now()};
  var all={};Object.keys(J).forEach(function(k){all[k]=J[k]});all[E.id]=v;
  if(JSON.stringify(all).length>900000){say("জায়গা শেষের কাছে (১ MB সীমা)। পুরোনো কোনো যাত্রা মুছে তারপর সেভ করো।");return}
  E.busy=true;hint("সেভ হচ্ছে…");var id=E.id,o={};o[id]=v;
  DB.doc("meta/journeys").set({j:o},{merge:true}).then(function(){E.busy=false;cur=id;eClose();say("সেভ হয়েছে ✓");setTimeout(function(){play(id)},500)})
   .catch(function(e){if(E)E.busy=false;hint("সেভ হয়নি: "+(e.code||"সমস্যা"))})}
 g("jnew").onclick=newJ;

 setInterval(function(){if(P.act&&pn.offsetParent===null)stopPlay()},500);
 LV.onStart(function(){
  DB.doc("meta/journeys").onSnapshot(function(s){J=(s.data()||{}).j||{};ld=true;err="";reparse();refresh()},function(e){err=e.code||"error";ld=true;list()})});
})();
