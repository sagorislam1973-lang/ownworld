/* ===== লোকেশন: হোমে সবসময় দেখা যাওয়া দুজনের রিয়েলটাইম ম্যাপ =====
   হোমে চিঠির নিচেই একটা ম্যাপ-কার্ড। ঢুকলেই দেখা যায়। কার্ডের ⛶ চাপলে পুরো স্ক্রিন।
   • দুজনের মার্কার (আমি = নীল, অন্যজন = গোলাপি), মাঝে রেখা, ওপরে দূরত্ব ও দিক-তীর।
   • নিজের লোকেশন শেয়ার করতে নিজের 📡 সুইচ চালু করতে হয়। বন্ধ করলে পুরোনো লোকেশনও মুছে যায়।
   • শেয়ার না করলেও হোম খোলা থাকা পর্যন্ত নিজের ফোনের GPS শুধু নিজের স্ক্রিনে ব্যবহার হয় (কিছু পাঠানো হয় না)।
   • শেয়ার চালু থাকলে সব ট্যাবের ওপরে বাঁ কোণে ছোট লাল স্পন্দিত বিন্দু থাকে।
   • মার্কার: লাইভ = ভরাট; পুরোনো (Last Known) = ফাঁকা, সঙ্গে "কত আগে"।
   ডেটা: loc/sagor, loc/shima (প্রতিটা একটাই ডকুমেন্ট, প্রতিবার overwrite, কোনো ইতিহাস নেই)
   সীমা: শেয়ার করা ফোনের অ্যাপ খোলা ও স্ক্রিন চালু থাকলে লাইভ। ফোন লক বা ব্যাকগ্রাউন্ডে গেলে ব্রাউজার GPS থামায়, তখন অন্যজন Last Known দেখে।
   দিক = উত্তরের সাপেক্ষে (ফোনের কম্পাস নয়)। */
(function(){
 var FRESH=90000,MOVE=8,BEAT=30000,MINGAP=3000,wl=null;
 var P=null,Mi=null,ld=false,ran=false,watchId=null,lw=null,lastW=0,lastLat=null,lastLng=null,pend=false,mst="",lastFix=null,warned=false,fix=null;
 var map=null,mk={},line=null,fitted=0,openM=false,userMoved=false;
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

 var st=document.createElement("style");
 st.textContent="#loccard{padding:0;overflow:hidden;position:relative;height:300px;margin-bottom:16px}"+
  "#locwrap{position:absolute;inset:0;background:var(--bg2)}#locmap{position:absolute;inset:0;z-index:0}"+
  "#locb{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;z-index:8;display:none;width:16px;height:16px;padding:0;border-radius:50%;background:#e0243f;box-shadow:0 0 0 3px rgba(224,36,63,.3);animation:fp 1.4s ease-in-out infinite}"+
  "#locov{position:fixed;inset:0;z-index:26;background:var(--bg);display:none}#locov #locwrap{position:absolute;inset:0}"+
  "#locwrap .lr{position:absolute;bottom:10px;right:10px;z-index:1000;display:flex;gap:8px}#locwrap .lr button,#locx{width:40px;height:40px;border-radius:50%;padding:0;font-size:1.1rem;flex:none}"+
  "#locsw,#locfit,#locex,#locx{background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:0 4px 12px -6px rgba(0,0,0,.4);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}"+
  "#locx{position:absolute;top:10px;left:10px;z-index:1000;display:none}#locov #locx{display:block;top:calc(env(safe-area-inset-top,0px) + 10px)}#locov .lr{bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}"+
  "#locov #locex{display:none}"+
  "#locsw.on{border-color:#1f9d55;box-shadow:0 0 0 3px rgba(31,157,85,.3)}#locsw.err{border-color:#e0243f}"+
  "#locinfo{display:none;position:absolute;left:50%;transform:translateX(-50%);top:10px;z-index:1000;align-items:center;gap:10px;padding:5px 16px 5px 12px;border-radius:999px;background:linear-gradient(135deg,var(--rose2),var(--rose));color:#fff;box-shadow:0 8px 18px -8px rgba(224,53,107,.7);max-width:calc(100% - 150px);white-space:nowrap}"+
  "#locov #locinfo{top:calc(env(safe-area-inset-top,0px) + 10px)}#locinfo.stale{background:#8a7580;box-shadow:none}"+
  "#locar{display:inline-block;font-size:1.4rem;line-height:1;font-weight:700;transition:transform .7s cubic-bezier(.2,.8,.2,1)}"+
  "#locinfo span+span{display:flex;flex-direction:column;line-height:1.15}#locdist{font-size:1.1rem}#locdir{font-size:.72rem;opacity:.9}"+
  "#locmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;font-size:2rem;pointer-events:none;opacity:.6}"+
  ".lkm{background:none;border:0}.lkp{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:var(--c);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);box-sizing:border-box}"+
  ".lkp.lv:after{content:'';position:absolute;inset:-9px;border-radius:50%;border:2px solid var(--c);opacity:0;animation:lkr 1.8s ease-out infinite}"+
  ".lkp.old{background:#fff;border:3px dashed var(--c);box-shadow:none}"+
  "@keyframes lkr{0%{transform:scale(.5);opacity:.8}100%{transform:scale(1.5);opacity:0}}"+
  ".lkl{position:absolute;left:0;top:15px;transform:translateX(-50%);white-space:nowrap;background:rgba(0,0,0,.68);color:#fff;border-radius:9px;padding:1px 8px;font-size:.78rem;line-height:1.5}"+
  "@media (prefers-reduced-motion:reduce){#locb,.lkp.lv:after{animation:none}#locar{transition:none}}";
 document.head.appendChild(st);

 /* হোমে ম্যাপ-কার্ড (চিঠির ঠিক নিচে) */
 var card=el("div","card");card.id="loccard";
 card.innerHTML='<div id="locwrap"><div id="locmap"></div><div id="locmsg">🗺️</div><div id="locinfo"><span id="locar">↑</span><span><b id="locdist"></b><small id="locdir"></small></span></div><button id="locx" aria-label="ফিরে যাও">←</button><div class="lr"><button id="locfit" aria-label="দুজনকে দেখাও">🎯</button><button id="locsw">📡</button><button id="locex" aria-label="বড় করো">⛶</button></div></div>';
 var anchor=document.querySelector("#home .letter");
 if(anchor)anchor.insertAdjacentElement("afterend",card);else $("home").appendChild(card);
 var bdg=el("button","");bdg.id="locb";bdg.setAttribute("aria-label","লোকেশন শেয়ার চালু আছে");document.body.appendChild(bdg);
 var ov=el("div","");ov.id="locov";document.body.appendChild(ov);
 var wrap=$("locwrap");
 function resize(){if(map)setTimeout(function(){if(map)map.invalidateSize()},60)}
 function expand(){openM=true;ov.style.display="block";ov.appendChild(wrap);resize();marks()}
 function collapse(){openM=false;card.insertBefore(wrap,card.firstChild);ov.style.display="none";resize()}
 $("locex").onclick=expand;$("locx").onclick=collapse;
 bdg.onclick=function(){try{goTab("home")}catch(e){}if(openM)collapse();card.scrollIntoView({behavior:"smooth",block:"center"})};
 function shown(){return openM||(card.offsetParent!==null&&!document.hidden)}
 /* হোম দেখা যাচ্ছে তখনই নিজের GPS (শুধু নিজের স্ক্রিনের জন্য) আর ম্যাপ চালু */
 function sync(){
  if(!WHO)return;
  if(shown()){loadL(function(e){if(!e)buildMap()});if(watchId==null)startLw();if(map)map.invalidateSize()}
  else if(watchId==null)stopLw()}
 [].forEach.call(document.querySelectorAll("nav button"),function(b){b.addEventListener("click",function(){setTimeout(sync,80)})});
 document.addEventListener("visibilitychange",function(){setTimeout(sync,80)});
 setInterval(sync,4000);
 if(window.ResizeObserver)new ResizeObserver(function(){if(map)map.invalidateSize()}).observe(wrap);

 /* ---------- ম্যাপ (Leaflet + OpenStreetMap, শুধু খুললে লোড) ---------- */
 function loadL(cb){
  if(window.L){cb(null);return}
  var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
  var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  s.onload=function(){cb(null)};s.onerror=function(){cb(true)};document.head.appendChild(s)}
 function buildMap(){
  if(map||!window.L)return;
  map=L.map("locmap",{zoomControl:false,attributionControl:false}).setView([23.8,90.4],6);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
  if(L.control&&L.control.attribution)L.control.attribution({position:"bottomleft",prefix:false}).addTo(map);map.on("dragstart",function(){userMoved=true});var mg=$("locmsg");if(mg)mg.style.display="none";
  mk={};line=null;fitted=0;resize();marks()}
 function icon(color,lv,old,label){
  var h='<div class="lkp'+(lv?" lv":"")+(old?" old":"")+'" style="--c:'+color+'"></div><div class="lkl"></div>';
  return L.divIcon({className:"lkm",html:h,iconSize:[0,0]})}
 function put(key,pos,color,lv,old,label){
  if(!pos){if(mk[key]){map.removeLayer(mk[key].m);delete mk[key]}return}
  var ll=[pos.lat,pos.lng],sk=color+lv+old+label;
  if(!mk[key]){mk[key]={m:L.marker(ll,{icon:icon(color,lv,old,label),keyboard:false,interactive:false}).addTo(map),s:""}}
  mk[key].m.setLatLng(ll);
  if(mk[key].s!==sk){mk[key].s=sk;mk[key].m.setIcon(icon(color,lv,old,label));var n=mk[key].m.getElement();if(n){var l=n.querySelector(".lkl");if(l)l.textContent=label}}
  else{var n2=mk[key].m.getElement();if(n2){var l2=n2.querySelector(".lkl");if(l2&&l2.textContent!==label)l2.textContent=label}}}
 function pts(){var a=[],m=me(),q=ptn();if(m)a.push([m.lat,m.lng]);if(q)a.push([q.lat,q.lng]);return a}
 function fit(){var a=pts();if(!a.length||!map)return;if(a.length===1)map.setView(a[0],16);else map.fitBounds(a,{padding:[80,80],maxZoom:16});fitted=a.length}
 function info(){
  var b=$("locinfo"),m=me(),q=ptn();
  if(!(m&&q)){b.style.display="none";return}
  var k=km(m.lat,m.lng,q.lat,q.lng),br=bearing(m.lat,m.lng,q.lat,q.lng),lv=live(P);
  $("locar").style.transform="rotate("+Math.round(br)+"deg)";$("locdist").textContent=fmtD(k);
  $("locdir").textContent=(typeof P.hb==="number"&&!lv?short(Date.now()-(P.t||P.hb))+" আগের · ":"")+dirName(br);
  b.classList.toggle("stale",!lv);b.style.display="flex"}
 function marks(){
  if(!map)return;
  var m=me(),q=ptn(),lv=live(P);
  put("me",m,"#2563eb",true,false,"আমি");
  put("pt",q,"#e0356b",lv,!lv,lv?LV.pn():LV.pn()+" · "+short(Date.now()-(P.t||P.hb||Date.now())));
  if(m&&q){
   var ll=[[m.lat,m.lng],[q.lat,q.lng]];
   if(!line)line=L.polyline(ll,{color:"#e0356b",weight:3,opacity:.8,dashArray:"6 9"}).addTo(map);else line.setLatLngs(ll)}
  else if(line){map.removeLayer(line);line=null}
  info();
  var a=pts();
  if(a.length&&(fitted===0||(a.length>fitted&&!userMoved)))fit();
  else if(a.length&&!userMoved){var bd=map.getBounds();if(a.some(function(x){return !bd.contains(x)}))fit()}}
 $("locfit").onclick=function(){userMoved=false;fit()};

 /* ---------- আইকনের বিন্দু ও সুইচ ---------- */
 function dots(){
  bdg.style.display=watchId!=null?"block":"none"}
 function swState(){
  var b=$("locsw");if(!b)return;
  var active=on(Mi)&&watchId!=null,bad=active&&(mst==="denied"||mst==="unavail");
  b.className=active?(bad?"err":"on"):"";b.textContent=bad?"⚠️":"📡";
  b.setAttribute("aria-pressed",active?"true":"false");
  b.setAttribute("aria-label",active?"আমার লোকেশন শেয়ার বন্ধ করো":"আমার লোকেশন শেয়ার চালু করো");b.title=b.getAttribute("aria-label")}
 function render(){dots();swState();if(map)marks()}

 /* ---------- নিজের ফোন: GPS ও শেয়ার ---------- */
 function startLw(){
  if(lw!=null||!navigator.geolocation)return;
  lw=navigator.geolocation.watchPosition(function(p){fix={lat:p.coords.latitude,lng:p.coords.longitude};if(map)marks()},function(){},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
 function stopLw(){if(lw!=null){navigator.geolocation.clearWatch(lw);lw=null}}
 function wr(o){
  if(pend||!DB)return;pend=true;lastW=Date.now();
  DB.doc("loc/"+WHO).update(o).then(function(){pend=false}).catch(function(e){pend=false;if(e&&e.code==="not-found"){stopSelf();render()}})}
 function awake(){try{if(navigator.wakeLock&&!wl)navigator.wakeLock.request("screen").then(function(x){wl=x;x.addEventListener("release",function(){wl=null})}).catch(function(){})}catch(e){}}
 function begin(){
  if(!navigator.geolocation)return;
  stopLw();
  if(watchId!=null)navigator.geolocation.clearWatch(watchId);
  mst="wait";lastW=0;lastLat=null;warned=false;
  watchId=navigator.geolocation.watchPosition(onPos,onErr,{enableHighAccuracy:true,maximumAge:2000,timeout:30000});awake();render()}
 function stopSelf(){
  if(watchId!=null){navigator.geolocation.clearWatch(watchId);watchId=null}
  mst="";lastFix=null;lastLat=null;try{if(wl)wl.release()}catch(e){}wl=null;try{localStorage.removeItem("locOn")}catch(e){}
  if(shown())startLw()}
 function onPos(p){
  var c=p.coords,now=Date.now(),was=mst;mst="ok";
  fix={lat:c.latitude,lng:c.longitude};
  lastFix={lat:c.latitude,lng:c.longitude,acc:c.accuracy||0,t:p.timestamp||now};
  if(map)marks();
  var moved=lastLat==null?1e9:km(lastLat,lastLng,c.latitude,c.longitude)*1000;
  if(was==="ok"&&((moved<MOVE&&now-lastW<BEAT)||now-lastW<MINGAP))return;
  lastLat=c.latitude;lastLng=c.longitude;
  wr({lat:c.latitude,lng:c.longitude,acc:Math.round(c.accuracy||0),t:lastFix.t,hb:now,st:"ok"});
  if(was!=="ok")render()}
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
  DB.doc("loc/"+WHO).set({sharing:true,started:n,until:null,st:"wait",hb:n}).then(function(){try{localStorage.setItem("locOn","1")}catch(e){}logEv("লোকেশন শেয়ার চালু করেছে","home");begin()}).catch(function(e){toast("সমস্যা: "+e.code)})}
 $("locsw").onclick=toggle;

 setInterval(function(){
  if(watchId!=null&&mst==="ok"&&lastFix&&navigator.onLine!==false&&Date.now()-lastW>=BEAT)wr({hb:Date.now(),st:"ok"});
  if(ld)render()},15000);
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&watchId!=null){awake();if(mst==="ok"&&lastFix)wr({hb:Date.now(),st:"ok"})}});

 LV.onStart(function(){
  if(ran)return;ran=true;
  DB.doc("loc/"+PW).onSnapshot(function(s){P=s.exists?s.data():null;ld=true;render()},function(){});
  DB.doc("loc/"+WHO).onSnapshot(function(s){
   Mi=s.exists?s.data():null;
   if(!on(Mi)&&watchId!=null)stopSelf();
   var f=false;try{f=localStorage.getItem("locOn")==="1"}catch(e){}
   if(on(Mi)&&f&&watchId==null)begin();
   render()},function(){})});
})();
