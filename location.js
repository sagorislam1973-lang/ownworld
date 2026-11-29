/* ===== লোকেশন: বাংলাদেশের ডটেড মানচিত্রে দুজনের লাইভ জায়গা =====
   হোমে চিঠির নিচে একটা মানচিত্র-কার্ড। নিজেদের আঁকা বাংলাদেশ (bdmap.js), কোনো ইন্টারনেট ম্যাপ লাগে না।
   • দুজনের জায়গা, মাঝে বাঁকা দিক-রেখা (তীরসহ), মাঝখানে দূরত্ব।
   • প্রত্যেকের নাম, জায়গার নাম (জেলা নিজেই; শেয়ার চালু থাকলে এলাকা/রাস্তার নামও), হাঁটছে/দৌড়াচ্ছে/যানবাহনে (গতি থেকে আন্দাজ), নিজের লেখা ট্যাগ (✏️)।
   • সেভ করা জায়গা (🎓 ভার্সিটি, 🏠 বাসা…): রাস্তার ম্যাপে ম্যাপ ছুঁয়ে বসানো যায়; কেউ ১৫০ মিটারের মধ্যে থাকলে নামটা নিজে নিজে উঠে আসে।
   • 🗺️ চাপলে রাস্তার ম্যাপ (OpenStreetMap, শুধু তখনই লোড হয়)।
   • নিজের লোকেশন শেয়ার করতে নিজের 📡 চালু করতে হয়। বন্ধ করলে পুরোনো লোকেশন মুছে যায়। চালু থাকলে বাঁ কোণে লাল স্পন্দিত বিন্দু।
   • শেয়ার না করলেও হোম খোলা থাকা পর্যন্ত নিজের GPS শুধু নিজের স্ক্রিনে ব্যবহার হয়, কিছু পাঠানো হয় না।
   ডেটা: loc/sagor, loc/shima = { sharing, lat, lng, st, hb, t, pl, tg, mv }  (একটাই ডকুমেন্ট, overwrite, ইতিহাস নেই)
         meta/places = { p: { id: { n, e, lat, lng, by } } }  (সেভ করা জায়গা, সর্বোচ্চ ৩০টা)
   এলাকার নাম: Nominatim (OpenStreetMap-এর ফ্রি সার্ভিস), শুধু শেয়ার চালু থাকলে নিজের ফোন থেকে ১৫ সেকেন্ডে সর্বোচ্চ একবার।
   সীমা: শেয়ার করা ফোনের অ্যাপ খোলা ও স্ক্রিন চালু থাকলে লাইভ। ব্যাকগ্রাউন্ডে গেলে ব্রাউজার GPS থামায়, তখন অন্যজন Last Known দেখে।
   দিক = উত্তরের সাপেক্ষে। হাঁটা/দৌড় শুধু গতি দেখে আন্দাজ। */
(function(){
 var M=window.BDMAP;
 var FRESH=90000,MOVE=8,BEAT=30000,MINGAP=3000,NEAR=0.15,wl=null;
 var K0=150,LON0=88.0,LAT1=26.7,CS=Math.cos(23.7*Math.PI/180);
 var P=null,Mi=null,Pl={},ld=false,ran=false,watchId=null,lw=null,lastW=0,lastLat=null,lastLng=null,pend=false,again=false,mst="",lastFix=null,warned=false,fix=null;
 var tag="",myPl="",gcPos=null,gcT=0,gcBusy=false,spd=0,lastSp={t:0,lat:null,lng:null},mvc="s";
 try{tag=localStorage.getItem("locTag")||""}catch(e){}
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function el(tag,cls,t){var x=document.createElement(tag);if(cls)x.className=cls;if(t!=null)x.textContent=t;return x}
 function km(a,b,c,e){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(e-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 function bearing(a,b,c,e){var r=Math.PI/180,y=Math.sin((e-b)*r)*Math.cos(c*r),x=Math.cos(a*r)*Math.sin(c*r)-Math.sin(a*r)*Math.cos(c*r)*Math.cos((e-b)*r);return (Math.atan2(y,x)/r+360)%360}
 function dirName(b){return ["উত্তর","উত্তর-পূর্ব","পূর্ব","দক্ষিণ-পূর্ব","দক্ষিণ","দক্ষিণ-পশ্চিম","পশ্চিম","উত্তর-পশ্চিম"][Math.round(b/45)%8]}
 function fmtD(k){if(k<1){var m=Math.round(k*1000);if(m>=100)m=Math.round(m/10)*10;return bn(m)+" মি"}return bn(k>=100?Math.round(k):Math.round(k*10)/10)+" কিমি"}
 function short(ms){var m=Math.floor(ms/60000);if(m<1)return "এইমাত্র";if(m<60)return bn(m)+" মি";var h=Math.floor(m/60);if(h<24)return bn(h)+" ঘ";return bn(Math.floor(h/24))+" দিন"}
 function on(o){return !!(o&&o.sharing&&(!o.until||o.until>Date.now()))}
 function live(o){return on(o)&&o.st==="ok"&&o.hb&&Date.now()-o.hb<FRESH&&typeof o.lat==="number"}
 function me(){return fix?{lat:fix.lat,lng:fix.lng}:(on(Mi)&&typeof Mi.lat==="number"?{lat:Mi.lat,lng:Mi.lng}:null)}
 function ptn(){return on(P)&&typeof P.lat==="number"?{lat:P.lat,lng:P.lng}:null}
 function proj(lat,lng){return [(lng-LON0)*CS*K0,(LAT1-lat)*K0]}
 var MV={s:"🧍 থেমে আছে",w:"🚶 হাঁটছে",r:"🏃 দৌড়াচ্ছে",v:"🚗 যানবাহনে"};
 var TAGS=["🎓 ভার্সিটিতে","🏠 বাসায়","🛣️ রাস্তায়","💼 অফিসে","📚 পড়ছি","🍽️ খাচ্ছি","🚌 যাচ্ছি","😴 ঘুমাচ্ছি"];
 var EMO=["🎓","🏠","💼","🕌","🍽️","🏥","🏫","❤️","📍"];

 /* ---------- জেলা চেনা (নিজের মানচিত্র থেকে, ইন্টারনেট ছাড়া) ---------- */
 var DR=null;
 function rings(){
  if(DR||!M)return DR;DR=[];
  M.d.forEach(function(r){var rs=[],bb=[1e9,1e9,-1e9,-1e9];
   r[4].split("M").forEach(function(sp){if(!sp)return;var pts=sp.replace("Z","").split("L").map(function(q){var a=q.trim().split(" ");return [+a[0],+a[1]]});
    pts.forEach(function(p){bb[0]=Math.min(bb[0],p[0]);bb[1]=Math.min(bb[1],p[1]);bb[2]=Math.max(bb[2],p[0]);bb[3]=Math.max(bb[3],p[1])});rs.push(pts)});
   DR.push({bn:r[2],rs:rs,bb:bb})});
  return DR}
 function inRing(x,y,r){var c=false;for(var i=0,j=r.length-1;i<r.length;j=i++){if(((r[i][1]>y)!==(r[j][1]>y))&&(x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]))c=!c}return c}
 var dcache={};
 function district(lat,lng){
  var key=lat.toFixed(2)+","+lng.toFixed(2);if(key in dcache)return dcache[key];
  var p=proj(lat,lng),res=null;
  rings().some(function(d){if(p[0]<d.bb[0]||p[0]>d.bb[2]||p[1]<d.bb[1]||p[1]>d.bb[3])return false;
   if(d.rs.some(function(r){return inRing(p[0],p[1],r)})){res=d.bn;return true}return false});
  dcache[key]=res;return res}
 window.LVgeo={proj:proj,district:district};
 function places(){return Object.keys(Pl).map(function(k){var o=Pl[k];o.id=k;return o})}
 function nearPlace(pos){
  var best=null,bd=1e9;places().forEach(function(o){var d=km(pos.lat,pos.lng,o.lat,o.lng);if(d<(o.r||150)/1000&&d<bd){bd=d;best=o}});return best}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent=".lstat{display:flex;align-items:center;gap:8px;margin:-6px 0 16px;padding:10px 12px;border-radius:18px;background:var(--glass);border:1px solid var(--line)}.lsc{flex:1;text-align:center;min-width:0}.lsc b{display:block;font-family:\"Tiro Bangla\",serif;font-weight:400;font-size:1.05rem;color:var(--rose);line-height:1.3}.lsc span{font-size:.74rem;color:var(--soft);letter-spacing:.02em}.lsc+.lsc{border-left:1px solid var(--line)}.lsg{display:flex;gap:6px}.lsg a{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:1rem;background:#fff;border:1px solid var(--line);text-decoration:none;box-shadow:0 4px 10px -6px rgba(224,53,107,.6)}.lsg a.off{opacity:.35;pointer-events:none}"+
  "#loccard{padding:0;overflow:hidden;position:relative;height:420px;margin-bottom:16px;touch-action:pan-y;background:radial-gradient(circle at 25% 80%,rgba(255,200,120,.22),transparent 45%),linear-gradient(160deg,var(--glass),var(--bg2))}"+
  "#lbox{position:absolute;inset:0;background-image:radial-gradient(var(--line) 1.1px,transparent 1.2px);background-size:20px 20px}"+
  "#lsvg{position:absolute;inset:0;width:100%;height:100%}#lsvg path{stroke:var(--bg);stroke-width:.6;vector-effect:non-scaling-stroke;fill:url(#lpat)}"+
  "#lsvg .lbase{fill:var(--rose);fill-opacity:.07;stroke:none}"+
  "#lov2{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}"+
  "#larc{fill:none;stroke:url(#lgr);stroke-width:3;stroke-linecap:round}#larc.flow{stroke-dasharray:2 11;animation:lflow 1s linear infinite}#larc.old{stroke:#8a7580;stroke-dasharray:5 9;animation:none}"+
  "@keyframes lflow{to{stroke-dashoffset:-13}}"+
  ".ld{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--c);border:3px solid #fff;box-sizing:border-box;box-shadow:0 2px 8px rgba(0,0,0,.35);z-index:3}"+
  ".ld.lv:after{content:'';position:absolute;inset:-10px;border-radius:50%;border:2px solid var(--c);opacity:0;animation:lkr 1.8s ease-out infinite}"+
  ".ld.old{background:#fff;border:3px dashed var(--c);box-shadow:none}"+
  "@keyframes lkr{0%{transform:scale(.5);opacity:.85}100%{transform:scale(1.6);opacity:0}}"+
  ".lpin{position:absolute;transform:translate(-50%,-100%);font-size:.95rem;z-index:2;white-space:nowrap;text-align:center;line-height:1.1;text-shadow:0 1px 2px var(--bg)}.lpin small{display:block;font-size:.62rem;color:var(--soft)}"+
  ".llab{position:absolute;z-index:4;max-width:132px;padding:4px 8px;border-radius:12px;background:var(--glass);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);box-shadow:0 6px 16px -10px rgba(0,0,0,.45);font-size:.68rem;line-height:1.25;pointer-events:none}"+
  ".llab b{font-size:.78rem;color:var(--c)}.llab .lb{display:inline-block;margin-left:5px;font-size:.58rem;padding:0 5px;border-radius:99px;background:#1f9d55;color:#fff}.llab .lb.o{background:#8a7580}"+
  ".llab .l2,.llab .l3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.llab .l2{font-weight:600;font-size:.7rem}.llab .l3{color:var(--soft);font-size:.62rem}"+
  "#lpill{position:absolute;z-index:5;transform:translate(-50%,-50%);display:none;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,var(--rose2),var(--rose));color:#fff;font-weight:600;font-size:.78rem;box-shadow:0 8px 18px -8px rgba(224,53,107,.8);white-space:nowrap;pointer-events:none}#lpill.o{background:#8a7580;box-shadow:none}"+
  "#lpill i{font-style:normal;display:inline-block;transition:transform .7s cubic-bezier(.2,.8,.2,1)}"+
  ".lr{position:absolute;bottom:10px;right:10px;z-index:6;display:flex;gap:8px}.lz{position:absolute;bottom:10px;left:10px;z-index:6;display:flex;flex-direction:column;gap:6px}.lz button{width:34px;height:34px;border-radius:50%;padding:0;font-size:1rem;background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:0 4px 12px -6px rgba(0,0,0,.4)}.lr button{width:42px;height:42px;border-radius:50%;padding:0;font-size:1.1rem;flex:none;background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:0 4px 12px -6px rgba(0,0,0,.4);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}"+
  ".lsw.on{border-color:#1f9d55!important;box-shadow:0 0 0 3px rgba(31,157,85,.3)!important}.lsw.err{border-color:#e0243f!important}"+
  "#locb{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;z-index:8;display:none;width:16px;height:16px;padding:0;border-radius:50%;background:#e0243f;box-shadow:0 0 0 3px rgba(224,36,63,.3);animation:fp 1.4s ease-in-out infinite}"+
  "#locov{position:fixed;inset:0;z-index:26;background:var(--bg);display:none;flex-direction:column}"+
  "#locov .lh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;background:var(--glass);border-bottom:1px solid var(--line)}"+
  "#locov .lh button{width:42px;height:42px;border-radius:50%;padding:0;font-size:1.15rem;flex:none;background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:none}#locov .lh .lr{position:static;display:flex;gap:8px}"+
  "#locinfo{display:none;align-items:center;gap:8px;padding:4px 14px;border-radius:999px;background:linear-gradient(135deg,var(--rose2),var(--rose));color:#fff;font-weight:600;white-space:nowrap;min-width:0}#locinfo.o{background:#8a7580}"+
  "#locmap{flex:1;z-index:0}"+
  ".lkm{background:none;border:0}.lkp{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--c);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);box-sizing:border-box}.lkp.old{background:#fff;border:3px dashed var(--c);box-shadow:none}"+
  ".lkl{position:absolute;left:0;top:15px;transform:translateX(-50%);white-space:nowrap;background:rgba(0,0,0,.68);color:#fff;border-radius:9px;padding:1px 8px;font-size:.78rem;line-height:1.5}"+
  ".lpm{background:none;border:0;font-size:1.3rem;line-height:1;text-align:center;white-space:nowrap}.lpm small{display:block;font-size:.65rem;background:rgba(255,255,255,.9);color:#333;border-radius:6px;padding:0 4px}"+
  ".lsh{position:fixed;left:0;right:0;bottom:0;z-index:29;display:none;max-height:80vh;overflow-y:auto;background:var(--bg);border-top:1px solid var(--line);border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(0,0,0,.25);padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px)}.lsh.on{display:block}.lsh .c{max-width:480px;margin:0 auto}"+
  ".lpr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;margin:5px 0;border:1px solid var(--line);border-radius:12px;font-size:.9rem}.lpr button{width:auto;padding:4px 10px;font-size:.8rem}"+
  "@media (prefers-reduced-motion:reduce){#locb,.ld.lv:after{animation:none}#larc.flow{animation:none}#lpill i{transition:none}}";
 document.head.appendChild(st);

 /* ---------- হোমের কার্ড ---------- */
 var card=el("div","card");card.id="loccard";
 card.innerHTML='<div id="lbox"></div><svg id="lsvg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="দুজনের লোকেশন"><defs><pattern id="lpat" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.15" style="fill:var(--rose)" fill-opacity=".5"/></pattern></defs><g id="lbase"></g><g id="lcty"></g></svg>'+
  '<svg id="lov2"><defs><linearGradient id="lgr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#e0356b"/></linearGradient></defs><path id="larc" d=""/><polygon id="larr" points="-7,-6 7,0 -7,6" fill="#e0356b" style="display:none"/><circle id="lrun" r="4.5" fill="#fff" stroke="#e0356b" stroke-width="2" style="display:none"><animateMotion id="lam" dur="2.6s" repeatCount="indefinite" path="M0,0"/></circle></svg>'+
  '<div id="lpins"></div><div id="lpill"><i>↑</i><span></span></div>'+
  '<div class="llab" id="llme" style="--c:#2563eb;display:none"></div><div class="llab" id="llpt" style="--c:#e0356b;display:none"></div>'+
  '<div class="ld" id="ldme" style="--c:#2563eb;display:none"></div><div class="ld" id="ldpt" style="--c:#e0356b;display:none"></div>'+
  '<div class="lr"><button id="lted" aria-label="আমার অবস্থার লেখা">✏️</button><button id="lpad" aria-label="এখানকার জায়গা সেভ করো">📌</button><button class="lsw" id="locsw" aria-label="আমার লোকেশন শেয়ার">📡</button><button id="locex" aria-label="রাস্তা ও স্যাটেলাইট ম্যাপ">🗺️</button></div><div class="lz"><button id="lzi" aria-label="বড় করো">＋</button><button id="lzo" aria-label="ছোট করো">－</button><button id="lza" aria-label="নিজে নিজে ঠিক করো">🎯</button></div>';
 var anchor=document.querySelector("#home .hero")||document.querySelector("#home .letter");
 if(anchor)anchor.insertAdjacentElement("afterend",card);else $("home").appendChild(card);
 var strip=el("div","lstat");strip.id="lstat";
 strip.innerHTML='<div class="lsc"><b id="lsd">—</b><span>দূরত্ব</span></div><div class="lsc"><b id="lsm">—</b><span>শেষ দেখা</span></div><div class="lsg"><a id="lsed" role="button" tabindex="0" aria-label="তারিখ বদলাও" title="দেখার তারিখ বদলাও">✏️</a><a id="lsg1" target="_blank" rel="noopener" aria-label="ওর অবস্থান গুগল ম্যাপে" title="ওর অবস্থান">📍</a><a id="lsg2" target="_blank" rel="noopener" aria-label="আমার অবস্থান গুগল ম্যাপে" title="আমার অবস্থান">🧭</a></div>';
 card.insertAdjacentElement("afterend",strip);
 $("lsed").onclick=function(){var d=$("dted");if(d){d.click();setTimeout(function(){var b=$("dtbox");if(b)b.scrollIntoView({block:"center"})},60)}};
 function gl(a,p){if(p){a.href="https://www.google.com/maps/search/?api=1&query="+p.lat+","+p.lng;a.classList.remove("off")}else{a.removeAttribute("href");a.classList.add("off")}}
 function stat(m,q){
  var d=$("lsd");if(!d)return;
  d.textContent=(m&&q)?fmtD(km(m.lat,m.lng,q.lat,q.lng)):"—";
  try{$("lsm").textContent=typeof LAST!=="undefined"?bn(Math.max(0,days(LAST)))+" দিন আগে":"—"}catch(e){}
  gl($("lsg1"),q);gl($("lsg2"),m)}
 setInterval(function(){try{stat(me(),ptn())}catch(e){}},30000);
 var bdg=el("button","");bdg.id="locb";bdg.setAttribute("aria-label","লোকেশন শেয়ার চালু আছে");document.body.appendChild(bdg);
 var svg=$("lsvg");
 if(M){
  var vb0=M.vb.slice(),vbc=vb0.slice(),vbt=null,tw=null;
  var h1="",h2="";M.d.forEach(function(r){h1+='<path class="lbase" d="'+r[4]+'"/>';h2+='<path d="'+r[4]+'"/>'});
  $("lbase").innerHTML=h1;$("lcty").innerHTML=h2}
 function cw(){return card.clientWidth||360}function ch(){return card.clientHeight||420}
 function setVB(v){vbc=v;svg.setAttribute("viewBox",v.map(function(x){return x.toFixed(3)}).join(" "));var sp=7*v[2]/cw(),pt=$("lpat");if(pt){pt.setAttribute("width",sp);pt.setAttribute("height",sp);var c=pt.firstChild;c.setAttribute("cx",sp/2);c.setAttribute("cy",sp/2);c.setAttribute("r",sp*.17)}}
 function scr(lat,lng){
  var p=proj(lat,lng),m=svg.getScreenCTM(),r=card.getBoundingClientRect();if(!m)return null;
  return {x:m.a*p[0]+m.c*p[1]+m.e-r.left,y:m.b*p[0]+m.d*p[1]+m.f-r.top}}
 function target(){
  var A=cw()/ch(),w,h,cx,cy,m=me(),q=ptn();
  function full(){var W=vb0[2]*1.05,H=vb0[3]*1.05;w=Math.max(W,H*A);h=w/A;cx=vb0[0]+vb0[2]/2;cy=vb0[1]+vb0[3]/2}
  if(m&&q){var a=proj(m.lat,m.lng),b=proj(q.lat,q.lng),bw=Math.abs(a[0]-b[0]),bh=Math.abs(a[1]-b[1]),span=Math.max(bw,bh*A);
   if(span<vb0[2]*.5){w=Math.max(span*2.6,vb0[2]*.012);h=w/A;if(bh*2.6>h){h=bh*2.6;w=h*A}cx=(a[0]+b[0])/2;cy=(a[1]+b[1])/2}else full()}
  else full();
  return [cx-w/2,cy-h/2,w,h]}
 function tweenTo(t){
  if(tw)cancelAnimationFrame(tw);var f=vbc.slice(),t0=null,D=reduce?1:800;
  function step(n){if(t0==null)t0=n;var k=Math.min(1,(n-t0)/D),e=1-Math.pow(1-k,3);setVB(f.map(function(x,i){return x+(t[i]-x)*e}));redraw();if(k<1)tw=requestAnimationFrame(step)}
  tw=requestAnimationFrame(step)}
 var userView=0,idleT=null;
 function manual(){userView=Date.now();clearTimeout(idleT);idleT=setTimeout(function(){userView=0;refit(true)},30000)}
 function clampV(v){var A=cw()/ch(),w=Math.max(vb0[2]*.004,Math.min(vb0[2]*1.5,v[2]));return [v[0],v[1],w,w/A]}
 function zoomAt(f,fx,fy){if(tw){cancelAnimationFrame(tw);tw=null}var v=vbc,A=cw()/ch(),nw=Math.max(vb0[2]*.004,Math.min(vb0[2]*1.5,v[2]/f)),nh=nw/A;setVB([v[0]+(v[2]-nw)*fx,v[1]+(v[3]-nh)*fy,nw,nh]);vbt=vbc.slice();manual();redraw()}
 function panBy(dx,dy){if(tw){cancelAnimationFrame(tw);tw=null}var v=vbc,k=v[2]/cw();setVB([v[0]-dx*k,v[1]-dy*k,v[2],v[3]]);vbt=vbc.slice();manual();redraw()}
 function refit(force){
  if(!M)return;if(userView&&!force)return;var t=target(),c=vbt;
  if(!force&&c){var rel=Math.max(Math.abs(t[0]-c[0])/c[2],Math.abs(t[1]-c[1])/c[3],Math.abs(t[2]-c[2])/c[2]);if(rel<.07)return}
  vbt=t;tweenTo(t)}

 /* ---------- আঁকা: বিন্দু, বাঁকা রেখা, লেবেল ---------- */
 var pinsH="";
 function lines(who,o,pos,isMe){
  var lv=isMe?true:live(o),pl="",l2="",l3="",np=pos?nearPlace(pos):null;
  var name=isMe?"আমি":LV.pn();
  var badge=isMe?(on(Mi)&&watchId!=null?'<span class="lb">লাইভ</span>':""):(lv?'<span class="lb">লাইভ</span>':'<span class="lb o">'+esc(short(Date.now()-(o.t||o.hb||Date.now())))+'</span>');
  var place=isMe?myPl:(o&&o.pl),dist=pos?district(pos.lat,pos.lng):null;
  if(np)l2=np.e+" "+np.n;else l2=place||dist||"";
  var sub=[],tg=isMe?(on(Mi)&&watchId!=null?tag:""):(o&&o.tg);
  if(tg)sub.push(tg);
  var mv=isMe?(watchId!=null||lw!=null?mvc:null):(lv&&o?o.mv:null);
  if(mv&&MV[mv])sub.push(MV[mv]);
  if(place&&dist&&!np&&place!==dist)sub.push(dist);
  return '<b>'+esc(name)+'</b>'+badge+(l2?'<div class="l2">'+esc(l2)+'</div>':'')+(sub.length?'<div class="l3">'+esc(sub.join(" · "))+'</div>':'')}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function hit(p,q){if(p.style.display==='none'||q.style.display==='none')return false;var A={l:p.offsetLeft,t:p.offsetTop,r:p.offsetLeft+p.offsetWidth,b:p.offsetTop+p.offsetHeight},B={l:q.offsetLeft,t:q.offsetTop,r:q.offsetLeft+q.offsetWidth,b:q.offsetTop+q.offsetHeight};return !(A.r<B.l-4||B.r<A.l-4||A.b<B.t-4||B.b<A.t-4)}
 function place(elm,x,y,above,W,H){
  elm.style.display="block";var w=elm.offsetWidth,h=elm.offsetHeight,l=Math.max(6,Math.min(W-w-6,x-w/2)),t=above?y-h-16:y+16;
  t=Math.max(6,Math.min(H-h-54,t));elm.style.left=l+"px";elm.style.top=t+"px"}
 var lastKey="";
 function redraw(){
  try{stat(me(),ptn())}catch(e){}
  if(!M||!card.offsetParent)return;
  var m=me(),q=ptn(),W=cw(),H=ch(),a=m&&scr(m.lat,m.lng),b=q&&scr(q.lat,q.lng),lvP=live(P);
  var dm=$("ldme"),dp=$("ldpt"),lm=$("llme"),lp=$("llpt");
  if(a){dm.style.display="block";dm.style.left=a.x+"px";dm.style.top=a.y+"px";dm.className="ld lv"}else{dm.style.display="none";lm.style.display="none"}
  if(b){dp.style.display="block";dp.style.left=b.x+"px";dp.style.top=b.y+"px";dp.className="ld"+(lvP?" lv":" old")}else{dp.style.display="none";lp.style.display="none"}
  var meUp=!(a&&b)||b.y<a.y; /* অন্যজন ওপরে হলে আমার লেবেল নিচে */
  if(a){var k1="m"+lines("m",Mi,m,true);if(lm.getAttribute("data-k")!==k1){lm.innerHTML=lines("m",Mi,m,true);lm.setAttribute("data-k",k1)}place(lm,a.x,a.y,!(b&&b.y<a.y),W,H)}
  if(b){var k2="p"+lines("p",P,q,false);if(lp.getAttribute("data-k")!==k2){lp.innerHTML=lines("p",P,q,false);lp.setAttribute("data-k",k2)}place(lp,b.x,b.y,!(a&&a.y<b.y)||(a&&Math.abs(a.y-b.y)<40),W,H)}
  /* একটার ওপর আরেকটা পড়লে সরানো */
  if(a&&b&&hit(lm,lp)){
   place(lp,b.x,b.y,!(parseFloat(lp.style.top)<b.y),W,H);
   if(hit(lm,lp))place(lm,a.x,a.y,!(parseFloat(lm.style.top)<a.y),W,H);
   if(hit(lm,lp)){lp.style.left=Math.max(6,Math.min(W-lp.offsetWidth-6,b.x+14))+"px";lm.style.left=Math.max(6,Math.min(W-lm.offsetWidth-6,a.x-lm.offsetWidth-14))+"px"}}
  /* বাঁকা রেখা */
  var arc=$("larc"),ar=$("larr"),run=$("lrun"),pill=$("lpill");
  if(a&&b){
   var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),nx=-dy/(L||1),ny=dx/(L||1),bend=Math.min(60,L*.28),cx=(a.x+b.x)/2+nx*bend,cy=(a.y+b.y)/2+ny*bend;
   var d="M"+a.x.toFixed(1)+" "+a.y.toFixed(1)+" Q"+cx.toFixed(1)+" "+cy.toFixed(1)+" "+b.x.toFixed(1)+" "+b.y.toFixed(1);
   arc.setAttribute("d",d);arc.setAttribute("class",lvP?(reduce?"":"flow"):"old");
   var g=$("lgr");g.setAttribute("x1",a.x);g.setAttribute("y1",a.y);g.setAttribute("x2",b.x);g.setAttribute("y2",b.y);
   var ex=b.x-cx,ey=b.y-cy,ang=Math.atan2(ey,ex)*180/Math.PI,back=Math.hypot(ex,ey)||1,px=b.x-ex/back*14,py=b.y-ey/back*14;
   ar.style.display=L>40?"":"none";ar.setAttribute("transform","translate("+px.toFixed(1)+" "+py.toFixed(1)+") rotate("+ang.toFixed(1)+")");ar.setAttribute("fill",lvP?"#e0356b":"#8a7580");
   if(lvP&&!reduce&&L>40){run.style.display="";$("lam").setAttribute("path",d)}else run.style.display="none";
   var k=km(m.lat,m.lng,q.lat,q.lng),br=bearing(m.lat,m.lng,q.lat,q.lng);
   pill.className=lvP?"":"o";pill.firstChild.style.transform="rotate("+Math.round(br)+"deg)";pill.lastChild.textContent=fmtD(k)+" · "+dirName(br);
   pill.style.display="flex";var shownP=false;
   if(L>70){[.5,.4,.6,.3,.7].some(function(t){var u=1-t,mx=u*u*a.x+2*u*t*cx+t*t*b.x,my=u*u*a.y+2*u*t*cy+t*t*b.y;pill.style.left=mx+"px";pill.style.top=my+"px";
     var w=pill.offsetWidth,h=pill.offsetHeight,R={l:mx-w/2,t:my-h/2,r:mx+w/2,b:my+h/2};
     var bad=[lm,lp].some(function(e){return e.style.display!=="none"&&!(R.r<e.offsetLeft||R.l>e.offsetLeft+e.offsetWidth||R.b<e.offsetTop||R.t>e.offsetTop+e.offsetHeight)});
     if(!bad&&R.l>4&&R.r<W-4){shownP=true;return true}return false})}
   if(!shownP)pill.style.display="none"}
  else{arc.setAttribute("d","");ar.style.display="none";run.style.display="none";pill.style.display="none"}
  /* সেভ করা জায়গার পিন */
  var ph="";places().forEach(function(o){var s=scr(o.lat,o.lng);if(s&&s.x>0&&s.x<W&&s.y>0&&s.y<H)ph+='<div class="lpin" style="left:'+s.x.toFixed(0)+'px;top:'+s.y.toFixed(0)+'px">'+esc(o.e)+'<small>'+esc(o.n)+'</small></div>'});
  if(ph!==pinsH){pinsH=ph;$("lpins").innerHTML=ph}}
 function paint(){redraw();refit(false)}
 if(window.ResizeObserver)new ResizeObserver(function(){refit(true);redraw()}).observe(card);
 if(M)setVB(vb0);
 $("lzi").onclick=function(){zoomAt(1.7,.5,.5)};$("lzo").onclick=function(){zoomAt(1/1.7,.5,.5)};
 $("lza").onclick=function(){userView=0;clearTimeout(idleT);refit(true)};
 var ptr={},pd0=0;
 card.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("button"))return;ptr[e.pointerId]=[e.clientX,e.clientY,e.pointerType];var k=Object.keys(ptr);if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]];pd0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 card.addEventListener("pointermove",function(e){
  var p=ptr[e.pointerId];if(!p)return;var k=Object.keys(ptr),r=card.getBoundingClientRect();
  if(k.length===1){if(p[2]==="mouse"&&e.buttons)panBy(e.clientX-p[0],e.clientY-p[1])}
  else if(k.length===2){
   var o=k[0]==e.pointerId?ptr[k[1]]:ptr[k[0]],ox=p[0],oy=p[1],nx=e.clientX,ny=e.clientY;
   var d0=Math.hypot(ox-o[0],oy-o[1]),d1=Math.hypot(nx-o[0],ny-o[1]);
   if(d0>0&&d1>0){zoomAt(d1/d0,((nx+o[0])/2-r.left)/r.width,((ny+o[1])/2-r.top)/r.height)}
   panBy((nx-ox)/2,(ny-oy)/2)}
  ptr[e.pointerId]=[e.clientX,e.clientY,p[2]]});
 function pend2(e){delete ptr[e.pointerId];pd0=0}
 card.addEventListener("pointerup",pend2);card.addEventListener("pointercancel",pend2);
 card.addEventListener("wheel",function(e){if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();var r=card.getBoundingClientRect();zoomAt(e.deltaY<0?1.25:.8,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});

 /* ---------- সুইচ, দাগ ---------- */
 function dots(){bdg.style.display=watchId!=null?"block":"none"}
 function swState(){
  [].forEach.call(document.querySelectorAll(".lsw"),function(b){
   var active=on(Mi)&&watchId!=null,bad=active&&(mst==="denied"||mst==="unavail");
   b.classList.toggle("on",active&&!bad);b.classList.toggle("err",bad);b.textContent=bad?"⚠️":"📡";
   b.setAttribute("aria-pressed",active?"true":"false");
   b.setAttribute("aria-label",active?"আমার লোকেশন শেয়ার বন্ধ করো":"আমার লোকেশন শেয়ার চালু করো");b.title=b.getAttribute("aria-label")})}
 function render(){dots();swState();paint();if(map)marks()}

 /* ---------- নিজের ফোন: GPS, গতি, শেয়ার ---------- */
 function shown(){return openM||(card.offsetParent!==null&&!document.hidden)}
 function sync(){
  if(!WHO)return;
  if(shown()){if(watchId==null)startLw()}
  else if(watchId==null)stopLw()}
 [].forEach.call(document.querySelectorAll("nav button"),function(b){b.addEventListener("click",function(){setTimeout(function(){sync();paint()},80)})});
 document.addEventListener("visibilitychange",function(){setTimeout(sync,80)});
 function startLw(){
  if(lw!=null||!navigator.geolocation)return;
  lw=navigator.geolocation.watchPosition(function(p){var c=p.coords;fix={lat:c.latitude,lng:c.longitude};mvc=mvOf(calcSpeed(c,Date.now()));render()},function(){},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
 function stopLw(){if(lw!=null){navigator.geolocation.clearWatch(lw);lw=null}}
 function calcSpeed(c,now){
  var v=c.speed;
  if(typeof v!=="number"||isNaN(v)||v<0){
   if(lastSp.lat!=null&&now-lastSp.t>=4000){var d=km(lastSp.lat,lastSp.lng,c.latitude,c.longitude)*1000,acc=Math.max(c.accuracy||0,8);v=d>acc*.8?d/((now-lastSp.t)/1000):0}
   else v=spd}
  if(lastSp.lat==null||now-lastSp.t>=4000)lastSp={t:now,lat:c.latitude,lng:c.longitude};
  spd=spd*.5+v*.5;return spd}
 function mvOf(v){return v<.7?"s":v<2?"w":v<4?"r":"v"}
 function extra(){var o={mv:mvc};if(tag)o.tg=tag;else o.tg="";if(myPl)o.pl=myPl;return o}
 function wr(o){
  if(!DB)return;if(pend){again=true;return}
  pend=true;lastW=Date.now();var b=extra();for(var k in o)b[k]=o[k];
  DB.doc("loc/"+WHO).update(b).then(function(){pend=false;if(again){again=false;wr({})}}).catch(function(e){pend=false;if(e&&e.code==="not-found"){stopSelf();render()}})}
 function awake(){try{if(navigator.wakeLock&&!wl)navigator.wakeLock.request("screen").then(function(x){wl=x;x.addEventListener("release",function(){wl=null})}).catch(function(){})}catch(e){}}
 function begin(){
  if(!navigator.geolocation)return;
  stopLw();
  if(watchId!=null)navigator.geolocation.clearWatch(watchId);
  mst="wait";lastW=0;lastLat=null;warned=false;
  watchId=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:2000,timeout:30000});awake();render()}
 function stopSelf(){
  if(watchId!=null){navigator.geolocation.clearWatch(watchId);watchId=null}
  mst="";lastFix=null;lastLat=null;myPl="";gcPos=null;try{if(wl)wl.release()}catch(e){}wl=null;try{localStorage.removeItem("locOn")}catch(e){}
  if(shown())startLw()}
 function shortPl(j){
  var a=(j&&j.address)||{};
  var poi=a.university||a.college||a.school||a.hospital||a.place_of_worship||a.amenity||a.tourism||a.shop||a.leisure||"";
  var road=a.road||"",area=a.neighbourhood||a.suburb||a.quarter||a.village||a.hamlet||a.city_district||"";
  var parts=[];[poi||road,area].forEach(function(x){if(x&&parts.indexOf(x)<0)parts.push(x)});
  var s=parts.join(", ");if(!s)s=a.town||a.city||a.county||"";return s.slice(0,48)}
 function geocode(lat,lng){
  if(!(on(Mi)&&watchId!=null)||gcBusy||!window.fetch)return;var now=Date.now();
  if(now-gcT<15000)return;if(gcPos&&km(gcPos[0],gcPos[1],lat,lng)<.2&&now-gcT<600000)return;
  gcBusy=true;gcT=now;gcPos=[lat,lng];
  fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=bn&lat="+lat+"&lon="+lng).then(function(r){return r.json()}).then(function(j){
   gcBusy=false;var s=shortPl(j);if(s&&s!==myPl){myPl=s;wr({});render()}}).catch(function(){gcBusy=false})}
 function onPos(p){
  var c=p.coords,now=Date.now(),was=mst;mst="ok";
  fix={lat:c.latitude,lng:c.longitude};mvc=mvOf(calcSpeed(c,now));
  lastFix={lat:c.latitude,lng:c.longitude,acc:c.accuracy||0,t:p.timestamp||now};
  render();geocode(c.latitude,c.longitude);
  var moved=lastLat==null?1e9:km(lastLat,lastLng,c.latitude,c.longitude)*1000;
  if(was==="ok"&&((moved<MOVE&&now-lastW<BEAT)||now-lastW<MINGAP))return;
  lastLat=c.latitude;lastLng=c.longitude;
  wr({lat:c.latitude,lng:c.longitude,acc:Math.round(c.accuracy||0),t:lastFix.t,hb:now,st:"ok"})}
 function onErr(e){
  var code=e&&e.code,was=mst;
  if(code===1){mst="denied";if(watchId!=null){navigator.geolocation.clearWatch(watchId);watchId=null}if(!warned){warned=true;toast("লোকেশন Permission বন্ধ")}}
  else mst="unavail";
  if(was!==mst)wr({st:mst,hb:Date.now()});render()}
 function toggle(){
  if(!DB||!WHO)return;
  if(on(Mi)&&watchId!=null){
   stopSelf();DB.doc("loc/"+WHO).set({sharing:false,stopped:Date.now()}).then(function(){logEv("লোকেশন শেয়ার বন্ধ করেছে","home")});render();return}
  if(!navigator.geolocation){toast("এই ব্রাউজারে GPS নেই");return}
  if(!confirm("লোকেশন শেয়ার চালু করবে?"))return;
  var n=Date.now();
  DB.doc("loc/"+WHO).set({sharing:true,started:n,until:null,st:"wait",hb:n,tg:tag,mv:mvc}).then(function(){try{localStorage.setItem("locOn","1")}catch(e){}logEv("লোকেশন শেয়ার চালু করেছে","home");begin()}).catch(function(e){toast("সমস্যা: "+e.code)})}
 $("locsw").onclick=toggle;
 setInterval(function(){
  if(watchId!=null&&mst==="ok"&&lastFix&&navigator.onLine!==false&&Date.now()-lastW>=BEAT)wr({hb:Date.now(),st:"ok"});
  sync();if(ld)render()},15000);
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&watchId!=null){awake();if(mst==="ok"&&lastFix)wr({hb:Date.now(),st:"ok"})}});

 /* ---------- নিজের লেখা (ট্যাগ) ---------- */
 var tsh=el("div","lsh");document.body.appendChild(tsh);
 function tagSave(v){
  tag=(v||"").trim().slice(0,28);try{localStorage.setItem("locTag",tag)}catch(e){}
  tsh.classList.remove("on");if(on(Mi)&&watchId!=null)wr({});render()}
 $("lted").onclick=function(){
  tsh.innerHTML="";var c=el("div","c");tsh.appendChild(c);
  c.appendChild(el("div","serif","✏️ এখন কী করছি")).style.cssText="font-size:1.2rem;margin-bottom:8px";
  var ch=el("div","chips");c.appendChild(ch);
  TAGS.forEach(function(t){var b=el("button","chip"+(t===tag?" on":""),t);b.onclick=function(){tagSave(t)};ch.appendChild(b)});
  var i=document.createElement("input");i.type="text";i.maxLength=28;i.placeholder="নিজের মতো লেখো";i.value=TAGS.indexOf(tag)<0?tag:"";i.setAttribute("aria-label","নিজের লেখা");c.appendChild(i);
  var r=el("div","two");var s=el("button","","সেভ");s.onclick=function(){tagSave(i.value)};var x=el("button","ghost","মুছে দাও");x.onclick=function(){tagSave("")};r.appendChild(s);r.appendChild(x);c.appendChild(r);
  var z=el("button","ghost","✕");z.style.marginTop="8px";z.onclick=function(){tsh.classList.remove("on")};c.appendChild(z);
  tsh.classList.add("on")};
 document.addEventListener("click",function(e){if(tsh.classList.contains("on")&&!tsh.contains(e.target)&&e.target.id!=="lted")tsh.classList.remove("on")});

 /* ---------- রাস্তার ম্যাপ (OpenStreetMap, শুধু 🗺️ চাপলে লোড) + জায়গা সেভ ---------- */
 var map=null,mk={},pm={},line=null,openM=false,fitted=0,userMoved=false,pick=false,sat=false,tOsm=null,tSat=null,tLab=null;
 try{sat=localStorage.getItem("locSat")==="1"}catch(e){}
 var ov=el("div","");ov.id="locov";
 ov.innerHTML='<div class="lh"><button id="locx" aria-label="ফিরে যাও">←</button><div id="locinfo"><span id="locar">↑</span><b id="locdist"></b></div><div class="lr"><button id="locsat" aria-label="স্যাটেলাইট ভিউ">🛰️</button><button id="locfit" aria-label="দুজনকে দেখাও">🎯</button><button id="locpin" aria-label="জায়গা সেভ করো">📌</button><button class="lsw" id="locsw2">📡</button></div></div><div id="locmap"></div>';
 document.body.appendChild(ov);
 $("locsw2").onclick=toggle;
 function openMap(){openM=true;pick=false;ov.style.display="flex";fitted=0;userMoved=false;swState();loadL(function(e){if(!e)buildMap();else toast("ম্যাপ লোড হয়নি, ইন্টারনেট দেখো")})}
 function closeMap(){openM=false;ov.style.display="none";psh.classList.remove("on");if(map){map.remove();map=null;mk={};pm={};line=null}paint()}
 $("locex").onclick=openMap;$("locx").onclick=closeMap;
 bdg.onclick=function(){try{goTab("home")}catch(e){}if(openM)closeMap();card.scrollIntoView({behavior:"smooth",block:"center"})};
 function loadL(cb){
  if(window.L){cb(null);return}
  var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
  var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  s.onload=function(){cb(null)};s.onerror=function(){cb(true)};document.head.appendChild(s)}
 function buildMap(){
  if(map||!window.L||!openM)return;
  map=L.map("locmap",{zoomControl:false,attributionControl:false}).setView([23.8,90.4],6);
  tOsm=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"});
  tSat=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles © Esri"});
  tLab=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",{maxZoom:19});
  applySat();
  if(L.control&&L.control.attribution)L.control.attribution({position:"bottomleft",prefix:false}).addTo(map);
  map.on("dragstart",function(){userMoved=true});
  map.on("click",function(e){if(pick&&e.latlng){pick=false;placeSheet({lat:e.latlng.lat,lng:e.latlng.lng})}});
  mk={};pm={};line=null;fitted=0;setTimeout(function(){if(map)map.invalidateSize()},60);marks()}
 function applySat(){
  if(!map||!tOsm)return;
  [tOsm,tSat,tLab].forEach(function(t){try{map.removeLayer(t)}catch(e){}});
  if(sat){tSat.addTo(map);tLab.addTo(map)}else tOsm.addTo(map);
  var b=$("locsat");if(b){b.style.borderColor=sat?"var(--rose)":"";b.setAttribute("aria-pressed",sat?"true":"false")}}
 $("locsat").onclick=function(){sat=!sat;try{localStorage.setItem("locSat",sat?"1":"0")}catch(e){}applySat()};
 function icon(color,lv,old,label){return L.divIcon({className:"lkm",html:'<div class="lkp'+(old?" old":"")+'" style="--c:'+color+'"></div><div class="lkl"></div>',iconSize:[0,0]})}
 function put(key,pos,color,lv,old,label){
  if(!pos){if(mk[key]){map.removeLayer(mk[key].m);delete mk[key]}return}
  var ll=[pos.lat,pos.lng],sk=color+old+label;
  if(!mk[key])mk[key]={m:L.marker(ll,{icon:icon(color,lv,old,label),keyboard:false,interactive:false}).addTo(map),s:""};
  mk[key].m.setLatLng(ll);
  if(mk[key].s!==sk){mk[key].s=sk;mk[key].m.setIcon(icon(color,lv,old,label))}
  var n=mk[key].m.getElement();if(n){var l=n.querySelector(".lkl");if(l&&l.textContent!==label)l.textContent=label}}
 function pts(){var a=[],m=me(),q=ptn();if(m)a.push([m.lat,m.lng]);if(q)a.push([q.lat,q.lng]);return a}
 function fit(){var a=pts();if(!a.length||!map)return;if(a.length===1)map.setView(a[0],16);else map.fitBounds(a,{padding:[80,80],maxZoom:16});fitted=a.length}
 function marks(){
  if(!map)return;
  var m=me(),q=ptn(),lv=live(P);
  put("me",m,"#2563eb",true,false,"আমি");
  put("pt",q,"#e0356b",lv,!lv,lv?LV.pn():LV.pn()+" · "+short(Date.now()-(P.t||P.hb||Date.now())));
  if(m&&q){var ll=[[m.lat,m.lng],[q.lat,q.lng]];if(!line)line=L.polyline(ll,{color:"#e0356b",weight:3,opacity:.8,dashArray:"6 9"}).addTo(map);else line.setLatLngs(ll)}
  else if(line){map.removeLayer(line);line=null}
  /* সেভ করা জায়গা */
  var ids={};places().forEach(function(o){ids[o.id]=1;var h='<div class="lpm">'+esc(o.e)+'<small>'+esc(o.n)+'</small></div>';
   if(!pm[o.id])pm[o.id]=L.marker([o.lat,o.lng],{icon:L.divIcon({className:"lpm",html:h,iconSize:[0,0]}),keyboard:false,interactive:false}).addTo(map)});
  Object.keys(pm).forEach(function(k){if(!ids[k]){map.removeLayer(pm[k]);delete pm[k]}});
  var b=$("locinfo");
  if(m&&q){var d=km(m.lat,m.lng,q.lat,q.lng),br=bearing(m.lat,m.lng,q.lat,q.lng);$("locar").style.cssText="display:inline-block;transform:rotate("+Math.round(br)+"deg)";$("locdist").textContent=fmtD(d)+" · "+dirName(br);b.className=lv?"":"o";b.style.display="flex"}
  else b.style.display="none";
  var a=pts();
  if(a.length&&(fitted===0||(a.length>fitted&&!userMoved)))fit();
  else if(a.length&&!userMoved){var bd=map.getBounds();if(a.some(function(x){return !bd.contains(x)}))fit()}}
 $("locfit").onclick=function(){userMoved=false;fit()};
 $("lpad").onclick=function(){var m=me();if(!m){toast("আগে লোকেশনের অনুমতি দাও, তারপর আবার চাপো");startLw();return}placeSheet(m)};
 $("locpin").onclick=function(){
  if(!map)return;
  if(Object.keys(Pl).length>=30){toast("সর্বোচ্চ ৩০টা জায়গা, আগে একটা মুছো");placeSheet(null);return}
  var m=me();pick=true;toast("ম্যাপে জায়গাটা ছুঁয়ে দাও"+(m?"":""));};

 /* জায়গা সেভ করার শিট */
 var psh=el("div","lsh");document.body.appendChild(psh);
 function placeSheet(pos){
  psh.innerHTML="";var c=el("div","c");psh.appendChild(c);
  c.appendChild(el("div","serif","📌 জায়গা সেভ করো")).style.cssText="font-size:1.2rem;margin-bottom:6px";
  var em=EMO[0],rad=150;var ch=el("div","chips");c.appendChild(ch);
  EMO.forEach(function(e,i){var b=el("button","chip"+(i===0?" on":""),e);b.onclick=function(){em=e;[].forEach.call(ch.children,function(x){x.classList.toggle("on",x===b)})};ch.appendChild(b)});
  var n=document.createElement("input");n.type="text";n.maxLength=20;n.placeholder="নাম (যেমন: শিমার ভার্সিটি)";n.setAttribute("aria-label","জায়গার নাম");c.appendChild(n);
  var rc=el("div","chips");rc.style.marginTop="6px";c.appendChild(rc);
  [[150,"ছোট জায়গা (১৫০ মি)"],[500,"বড় জায়গা (৫০০ মি)"]].forEach(function(x,i){var b=el("button","chip"+(i===0?" on":""),x[1]);b.onclick=function(){rad=x[0];[].forEach.call(rc.children,function(y){y.classList.toggle("on",y===b)})};rc.appendChild(b)});
  var s=el("button","","সেভ করো");s.style.marginTop="6px";if(!pos)s.style.display="none";
  s.onclick=function(){var nm=n.value.trim();if(!nm){n.focus();return}
   var id=Date.now().toString(36),o={};o[id]={n:nm.slice(0,20),e:em,lat:Math.round(pos.lat*1e5)/1e5,lng:Math.round(pos.lng*1e5)/1e5,by:WHO,r:rad};
   DB.doc("meta/places").set({p:o},{merge:true}).then(function(){psh.classList.remove("on")}).catch(function(e){toast("সমস্যা: "+e.code)})};
  c.appendChild(s);
  var ex=places();
  if(ex.length){c.appendChild(el("div","hint","সেভ করা জায়গা")).style.marginTop="12px";
   ex.forEach(function(o){var r=el("div","lpr");r.appendChild(el("span","",o.e+" "+o.n));var d=el("button","ghost","🗑️");d.setAttribute("aria-label","মুছো");
    d.onclick=function(){if(!confirm(o.n+" মুছবে?"))return;var u={};u["p."+o.id]=firebase.firestore.FieldValue.delete();DB.doc("meta/places").update(u).then(function(){psh.classList.remove("on")}).catch(function(e){toast("সমস্যা: "+e.code)})};r.appendChild(d);c.appendChild(r)})}
  var z=el("button","ghost","✕");z.style.marginTop="8px";z.onclick=function(){psh.classList.remove("on")};c.appendChild(z);
  psh.classList.add("on")}

 LV.onStart(function(){
  if(ran)return;ran=true;
  DB.doc("loc/"+PW).onSnapshot(function(s){P=s.exists?s.data():null;ld=true;render()},function(){});
  DB.doc("loc/"+WHO).onSnapshot(function(s){
   Mi=s.exists?s.data():null;
   if(!on(Mi)&&watchId!=null)stopSelf();
   var f=false;try{f=localStorage.getItem("locOn")==="1"}catch(e){}
   if(on(Mi)&&f&&watchId==null)begin();
   render()},function(){});
  DB.doc("meta/places").onSnapshot(function(s){Pl=(s.data()||{}).p||{};render()},function(){});
  setTimeout(function(){sync();paint()},300)});
})();
