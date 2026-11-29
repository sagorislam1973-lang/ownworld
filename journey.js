/* ===== 🛤️ আমাদের যাত্রা =====
   দুটো আলাদা ম্যাপ, একই ভৌগোলিক স্থানাঙ্ক (longitude, latitude):
   ১) রুট আঁকার ম্যাপ = আসল OpenStreetMap (রাস্তা, নদী, গলি) বা স্যাটেলাইট। এখানে ছুঁয়ে রুট আঁকা, বিন্দু টেনে সরানো, স্টপ বসানো, যানবাহন বাছা।
   ২) দেখার/চালানোর ম্যাপ = নিজেদের আঁকা ডটেড বাংলাদেশ (bdmap.js), কোনো টাইল নয়। ক্যামেরা নিজে নিজে জুম করে রুট ধরে যায়।
   দুটোর যোগসূত্র: location.js-এর window.LVgeo.proj, একই প্রজেকশন, তাই রুট ঠিক জায়গায় পড়ে।
   ডেটা: journeys/{id} = { t(নাম), d(তারিখ), by, u, ds(শুরুর জেলা), km, ms(যানবাহনের তালিকা) }   (ছোট, তালিকার জন্য)
         jgeo/{id}     = { gj(GeoJSON লেখা), nm, from, t }                                         (রুটের জ্যামিতি, খুললে তবেই লোড)
   GeoJSON: প্রতি অংশ LineString { m:যানবাহন, a:বিন্দুগুলো, n:প্রতি জোড়ার পয়েন্ট সংখ্যা }, স্টপ Point { n:নাম }।
   (Firestore নেস্টেড অ্যারে নেয় না, তাই GeoJSON লেখা আকারে রাখা।) ⬇️ চাপলে .geojson ফাইল নামানো যায়।
   রাস্তা ধরে আঁকা (auto-snap): routing.openstreetmap.de-র ফ্রি সার্ভিস, না পেলে সোজা রেখা। নৌকা সবসময় নিজে আঁকা। */
(function(){
 var M=window.BDMAP,G=window.LVgeo;if(!M||!G)return;
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 var MODES={walk:{e:"🚶",n:"হাঁটা",c:"#e0356b",da:"1 7",w:3.4,prof:"foot",sp:1.3},
  rick:{e:"🚲",n:"রিকশা",c:"#d9822b",da:"7 5",w:3,prof:"bike",sp:1},
  auto:{e:"🛺",n:"অটো",c:"#2a9d8f",da:"12 4",w:3,prof:"car",sp:.95},
  bus:{e:"🚌",n:"বাস",c:"#2563eb",da:"",w:3.6,prof:"car",sp:.8},
  boat:{e:"⛴️",n:"নৌকা/লঞ্চ",c:"#0e7490",da:"2 5 9 5",w:3,prof:null,sp:1.1}};
 var MORD=["walk","rick","auto","bus","boat"];
 var items=[],loaded=false,err="",fDist="",fDate="";
 function el(tag,cls,t){var x=document.createElement(tag);if(cls)x.className=cls;if(t!=null)x.textContent=t;return x}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function hv(a,b,c,e){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(e-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 function r5(x){return Math.round(x*1e5)/1e5}
 function kmTxt(k){return k<1?bn(Math.round(k*1000/10)*10)+" মি":bn(Math.round(k*10)/10)+" কিমি"}
 function today(){return LV.day()}

 var st=document.createElement("style");
 st.textContent=".jrow{border:1px solid var(--line);border-radius:14px;padding:9px 12px;margin:6px 0;background:var(--glass)}.jrow b{font-size:.98rem}.jrow small{color:var(--soft);display:block}"+
  ".jrb{display:flex;gap:6px;margin-top:6px}.jrb button{width:auto;flex:1;padding:6px 0;font-size:.95rem}.jdt{display:flex;justify-content:space-between;align-items:center;margin:12px 0 2px;color:var(--soft);font-size:.85rem}.jdt button{width:auto;padding:3px 12px;font-size:.8rem}"+
  "#jov{position:fixed;inset:0;z-index:30;display:none;background:linear-gradient(160deg,var(--bg),var(--bg2));touch-action:none;overflow:hidden}"+
  "#jbox{position:absolute;inset:0;background-image:radial-gradient(var(--line) 1.1px,transparent 1.2px);background-size:22px 22px}"+
  "#jsvg{position:absolute;inset:0;width:100%;height:100%}#jsvg .jc path{stroke:var(--bg);stroke-width:.5;vector-effect:non-scaling-stroke;fill:url(#jpat)}#jsvg .jb path{fill:var(--rose);fill-opacity:.06;stroke:none}"+
  "#jsvg .jt path{fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}"+
  "#jlay{position:absolute;inset:0;pointer-events:none;overflow:hidden}"+
  ".jv{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#fff;border:2px solid #b5174f;display:none;align-items:center;justify-content:center;font-size:15px;box-shadow:0 4px 12px rgba(0,0,0,.28);z-index:3}"+
  ".js{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#b5174f;border:2px solid #fff;box-sizing:content-box;z-index:2}"+
  ".jl{position:absolute;transform:translate(10px,-110%);white-space:nowrap;background:var(--glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid var(--line);border-radius:10px;padding:2px 9px;font-size:.74rem;box-shadow:0 6px 14px -8px rgba(0,0,0,.4);z-index:4;animation:jfi .5s ease}@keyframes jfi{from{opacity:0;transform:translate(10px,-90%)}to{opacity:1;transform:translate(10px,-110%)}}"+
  "#jov button.jbt{position:absolute;width:46px;height:46px;border-radius:50%;padding:0;font-size:1.2rem;background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:0 6px 16px -8px rgba(0,0,0,.45);z-index:6}"+
  "#jx{top:calc(env(safe-area-inset-top,0px) + 12px);left:12px}#jpl{bottom:calc(env(safe-area-inset-bottom,0px) + 22px);left:50%;transform:translateX(-50%);width:54px!important;height:54px!important}"+
  "#jed{position:fixed;inset:0;z-index:30;background:var(--bg);display:none;flex-direction:column}"+
  "#jed .jh{background:var(--glass);border-bottom:1px solid var(--line);padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;display:flex;flex-direction:column;gap:6px}.jh .r{display:flex;gap:6px;align-items:center}.jh input{margin:0;flex:1;min-width:0;padding:7px 10px}.jh button{width:42px;height:42px;border-radius:50%;padding:0;font-size:1.05rem;flex:none;background:var(--glass);color:var(--ink);border:2px solid var(--line);box-shadow:none}.jh button.on{border-color:var(--rose);background:rgba(224,53,107,.14)}"+
  "#jmap{flex:1;z-index:0}.jan{background:#fff;border:3px solid var(--c);border-radius:50%;box-sizing:border-box;box-shadow:0 1px 5px rgba(0,0,0,.4)}.jsm{background:none;border:0;font-size:1.3rem;line-height:1;white-space:nowrap}.jsm small{display:block;font-size:.68rem;background:rgba(255,255,255,.92);color:#333;border-radius:6px;padding:0 5px}"+
  "#jpk{position:fixed;inset:0;z-index:32;display:none;background:linear-gradient(160deg,var(--bg),var(--bg2));touch-action:none;overflow:hidden}#jpkb{position:absolute;inset:0;background-image:radial-gradient(var(--line) 1.1px,transparent 1.2px);background-size:22px 22px}"+
  "#jpks{position:absolute;inset:0;width:100%;height:100%}#jpks path{fill:url(#jppat);stroke:var(--bg);stroke-width:.6;vector-effect:non-scaling-stroke;cursor:pointer;transition:fill .2s}#jpks path.on{fill:var(--rose);fill-opacity:.9}"+
  "#jpkn{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 16px);transform:translateX(-50%);font-family:'Tiro Bangla',serif;font-size:1.5rem;color:var(--rose);pointer-events:none;text-shadow:0 1px 4px var(--bg)}"+
  "#jpkx{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;width:46px;height:46px;border-radius:50%;padding:0;font-size:1.2rem;background:var(--glass);color:var(--ink);border:2px solid var(--line)}"+
  "#jpkz{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;flex-direction:column;gap:8px}#jpkz button{width:42px;height:42px;border-radius:50%;padding:0;font-size:1.1rem;background:var(--glass);color:var(--ink);border:2px solid var(--line)}"+
  "#jov.jin{position:relative;inset:auto;z-index:0;height:min(72vh,560px);margin-top:10px;border:1px solid var(--line);border-radius:18px;touch-action:pan-y}#jov.jin #jx{display:none}#jov.jin.jcardX{position:absolute;inset:0;height:auto;margin:0;border:0;border-radius:inherit;z-index:30}#jcb{position:absolute;left:8px;right:8px;top:8px;z-index:41;display:none;gap:6px}#jcb select{margin:0;flex:1;min-width:0;padding:7px 8px;background:var(--glass)}#jcb select:first-child{flex:none;width:92px}#jcb button{width:40px;height:40px;padding:0;flex:none;border-radius:50%}#jzb{display:none;position:absolute;right:10px;bottom:22px;flex-direction:column;gap:8px;z-index:6}#jov.jin #jzb{display:flex}#jzb .jbt{position:static!important}"+
  "@media (prefers-reduced-motion:reduce){.jl{animation:none}}";
 document.head.appendChild(st);

 /* ======================= তালিকা (স্মৃতি ট্যাব) ======================= */
 var pn=el("div","panel card");pn.id="jrpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.2rem">🛤️ আমাদের যাত্রা</div>'+
  '<div style="display:flex;gap:6px;margin:10px 0 0"><select id="jrv_m" aria-label="বাছাই" style="flex:none;width:100px;margin:0"><option value="d">📅 দিন</option><option value="z">📍 জেলা</option></select><select id="jrv_s" aria-label="বাছাই" style="flex:1;min-width:0;margin:0"></select></div><div id="jrvb"></div><button class="ghost" id="jrv_dl" style="margin-top:8px">⬇️ যাত্রার ম্যাপ ছবি</button><p class="hint" id="jrv_i" style="margin:6px 0 0"></p>'+
  '<button id="jr_new" style="margin:10px 0 6px">➕ নতুন যাত্রা আঁকো</button>'+
  '<div style="display:flex;gap:6px"><select id="jr_fd" aria-label="জেলা"><option value="">সব জেলা</option></select><input type="date" id="jr_ft" aria-label="তারিখ" style="margin:0"></div>'+
  '<div id="jr_l"></div><p class="note" id="jr_n"></p>';
 LV.panelChip($("mm"),$("mem"),"🛤️ যাত্রা",pn,function(){loadList(function(){vFill()})});
 function say(t){$("jr_n").textContent=t}
 function loadList(cb){
  if(!DB)return;
  DB.collection("journeys").orderBy("d","desc").limit(80).get().then(function(qs){var a=[];qs.forEach(function(d){var x=d.data();x.id=d.id;a.push(x)});items=a;loaded=true;err="";renderList();if(cb)cb(items)}).catch(function(e){err=e.code||"error";renderList();if(cb)cb(null)})}
 function renderList(){
  var sel=$("jr_fd"),cur=sel.value;sel.innerHTML='<option value="">সব জেলা</option>';
  var ds=[];items.forEach(function(x){if(x.ds&&ds.indexOf(x.ds)<0)ds.push(x.ds)});ds.sort();
  ds.forEach(function(d){var o=document.createElement("option");o.value=d;o.textContent=d;sel.appendChild(o)});sel.value=ds.indexOf(cur)>=0?cur:"";fDist=sel.value;fDate=$("jr_ft").value;
  var l=$("jr_l");l.innerHTML="";
  if(err){l.appendChild(el("p","hint","সমস্যা: "+err));return}
  if(!loaded){l.appendChild(el("p","hint","লোড হচ্ছে…"));return}
  var list=items.filter(function(x){return (!fDist||x.ds===fDist)&&(!fDate||x.d===fDate)});
  if(!list.length){l.appendChild(el("p","hint",items.length?"এই বাছাইয়ে কিছু নেই":"এখনো কোনো যাত্রা নেই। ➕ চেপে প্রথমটা আঁকো।"));return}
  if(fDist&&list.length>1){var pd=el("button","ghost","▶ "+fDist+"-এর সব যাত্রা");pd.style.marginTop="8px";pd.onclick=function(){playMany(list.slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.u||0)-(b.u||0)}))};l.appendChild(pd)}
  var cd="";
  list.forEach(function(x){
   if(x.d!==cd){cd=x.d;var same=list.filter(function(y){return y.d===cd});var h=el("div","jdt");h.appendChild(el("span","",fd(cd)));
    if(same.length>1){var b=el("button","ghost","▶ পুরো দিন");b.onclick=function(){playMany(same.slice().sort(function(a,b){return (a.u||0)-(b.u||0)}))};h.appendChild(b)}l.appendChild(h)}
   var r=el("div","jrow");r.appendChild(el("b","",x.t||"যাত্রা"));
   r.appendChild(el("small","",(x.ds?x.ds+" · ":"")+kmTxt(x.km||0)+" · "+(x.ms||[]).map(function(m){return MODES[m]?MODES[m].e:""}).join(" ")));
   var bs=el("div","jrb");
   [["▶","চালাও",function(){playMany([x])}],["✏️","বদলাও",function(){editJ(x)}],["⬇️","GeoJSON নামাও",function(){dl(x)}],["🗑️","মুছো",function(){del(x)}]].forEach(function(a){var b=el("button","ghost",a[0]);b.setAttribute("aria-label",a[1]);b.onclick=a[2];bs.appendChild(b)});
   r.appendChild(bs);l.appendChild(r)})}
 $("jr_fd").onchange=renderList;$("jr_ft").onchange=renderList;
 function geo(id){return DB.doc("jgeo/"+id).get().then(function(s){if(!s.exists)throw new Error("রুট পাওয়া যায়নি");return s.data()})}
 function parse(gj){
  var fc=JSON.parse(gj),segs=[],stops=[];
  (fc.features||[]).forEach(function(f){var g=f.geometry,p=f.properties||{};
   if(g.type==="LineString")segs.push({m:MODES[p.m]?p.m:"walk",c:g.coordinates,a:p.a,n:p.n});
   else if(g.type==="Point")stops.push({n:p.n||"",lng:g.coordinates[0],lat:g.coordinates[1]})});
  return {segs:segs,stops:stops}}
 function playMany(list){
  say("লোড হচ্ছে…");
  Promise.all(list.map(function(x){return geo(x.id).then(function(g){var p=parse(g.gj);p.title=x.t;return p})})).then(function(a){say("");startPlay(a)}).catch(function(e){say("সমস্যা: "+(e.code||e.message))})}
 function dl(x){geo(x.id).then(function(g){LV.download((x.t||"journey").replace(/[^\wঀ-৿-]+/g,"_")+".geojson",g.gj,"application/geo+json")}).catch(function(e){say("সমস্যা: "+(e.code||e.message))})}
 function del(x){
  if(!confirm("“"+(x.t||"যাত্রা")+"” চিরতরে মুছবে?"))return;
  DB.doc("jgeo/"+x.id).delete().then(function(){return DB.doc("journeys/"+x.id).delete()}).then(function(){loadList()}).catch(function(e){say("সমস্যা: "+e.code)})}
 $("jr_new").onclick=function(){openEditor(null)};
 function editJ(x){
  say("লোড হচ্ছে…");
  geo(x.id).then(function(g){say("");var p=parse(g.gj);
   var segs=p.segs.map(function(s){var a=(s.a||[[s.c[0][0],s.c[0][1]],[s.c[s.c.length-1][0],s.c[s.c.length-1][1]]]).map(function(q){return [q[1],q[0]]});
    var gs=[];if(s.n&&s.n.length===a.length-1){var o=0;s.n.forEach(function(k,i){gs.push(i?s.c.slice(o-1,o+k-1):s.c.slice(o,o+k));o+=i?k-1:k})}else gs=[s.c];
    return {m:s.m,a:a,g:gs}});
   openEditor({id:x.id,title:x.t,date:x.d,segs:segs,stops:p.stops})}).catch(function(e){say("সমস্যা: "+(e.code||e.message))})}

 /* ======================= রুট আঁকার এডিটর (আসল ম্যাপ) ======================= */
 var ed=null,map=null,lay=[],busy=false,mode="walk",snap=true,stopMode=false,sat=false,tOsm,tSat,tLab;
 try{sat=localStorage.getItem("jrSat")!=="0"}catch(e){}
 var eo=el("div","");eo.id="jed";
 eo.innerHTML='<div class="jh"><div class="r"><button id="jed_x" aria-label="বন্ধ করো">←</button><input type="text" id="jed_t" maxlength="40" placeholder="যাত্রার নাম" aria-label="যাত্রার নাম"><input type="date" id="jed_d" aria-label="তারিখ" style="flex:none;width:140px"><button id="jed_s" aria-label="সেভ করো">💾</button></div>'+
  '<div class="r" id="jed_m"></div><div class="r"><input type="search" id="jed_q" placeholder="🔍 জায়গা খোঁজো" aria-label="জায়গা খোঁজো"><button id="jed_ft" aria-label="এক জায়গা থেকে আরেক জায়গা">➡️</button><button id="jed_pk" aria-label="ডটেড ম্যাপে জেলা বাছো">🗺️</button><button id="jed_st" aria-label="স্টপ বসাও">📍</button><button id="jed_u" aria-label="শেষ বিন্দু মোছো">↩️</button></div></div><div id="jmap"></div>';
 document.body.appendChild(eo);
 var mb=$("jed_m");
 MORD.forEach(function(k){var b=el("button","",MODES[k].e);b.dataset.m=k;b.setAttribute("aria-label",MODES[k].n);b.title=MODES[k].n;b.onclick=function(){mode=k;modeUI()};mb.appendChild(b)});
 var sb=el("button","","🛣️");sb.id="jed_sn";sb.setAttribute("aria-label","রাস্তা ধরে আঁকো");mb.appendChild(sb);
 var tb=el("button","","🛰️");tb.id="jed_sat";tb.setAttribute("aria-label","স্যাটেলাইট");mb.appendChild(tb);
 function modeUI(){
  [].forEach.call(mb.children,function(b){if(b.dataset.m)b.classList.toggle("on",b.dataset.m===mode)});
  $("jed_sn").classList.toggle("on",snap&&!!MODES[mode].prof);$("jed_sn").style.opacity=MODES[mode].prof?"1":".4";
  $("jed_st").classList.toggle("on",stopMode);$("jed_sat").classList.toggle("on",sat)}
 $("jed_sn").onclick=function(){snap=!snap;modeUI();toast(snap?"রাস্তা ধরে আঁকবে":"নিজে যেমন ছোঁবে তেমন")};
 $("jed_st").onclick=function(){stopMode=!stopMode;modeUI();if(stopMode)toast("ম্যাপে স্টপের জায়গা ছোঁও")};
 $("jed_sat").onclick=function(){sat=!sat;try{localStorage.setItem("jrSat",sat?"1":"0")}catch(e){}applyBase();modeUI()};
 function loadL(cb){
  if(window.L){cb(null);return}
  var c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(c);
  var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=function(){cb(null)};s.onerror=function(){cb(true)};document.head.appendChild(s)}
 function applyBase(){
  if(!map||!tOsm)return;[tOsm,tSat,tLab].forEach(function(t){try{map.removeLayer(t)}catch(e){}});
  if(sat){tSat.addTo(map);tLab.addTo(map)}else tOsm.addTo(map)}
 function openEditor(j){
  ed=j||{id:null,title:"",date:today(),segs:[],stops:[]};mode="walk";stopMode=false;busy=false;
  $("jed_t").value=ed.title||"";$("jed_d").value=ed.date||today();$("jed_d").max=today();eo.style.display="flex";modeUI();
  loadL(function(e){if(e){toast("ম্যাপ লোড হয়নি, ইন্টারনেট দেখো");return}build()})}
 function closeEditor(){
  if(ed&&(ed.segs.length||ed.stops.length)&&!confirm("সেভ না করে বের হবে?"))return;
  eo.style.display="none";if(map){map.remove();map=null;lay=[]}ed=null}
 $("jed_x").onclick=closeEditor;
 function build(){
  if(map||!window.L||!ed)return;
  map=L.map("jmap",{zoomControl:true,attributionControl:false}).setView([23.8,90.4],7);
  tOsm=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"});
  tSat=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles © Esri"});
  tLab=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",{maxZoom:19});
  if(L.control&&L.control.attribution)L.control.attribution({position:"bottomleft",prefix:false}).addTo(map);
  applyBase();map.on("click",onMap);setTimeout(function(){if(map)map.invalidateSize()},80);draw(true)}
 function allPts(){var a=[];ed.segs.forEach(function(s){s.a.forEach(function(p){a.push(p)})});ed.stops.forEach(function(s){a.push([s.lat,s.lng])});return a}
 function cat(s){return s.g.reduce(function(acc,g,i){return acc.concat(i?g.slice(1):g)},[])}
 function draw(fit){
  if(!map)return;lay.forEach(function(l){map.removeLayer(l)});lay=[];
  ed.segs.forEach(function(s,si){
   var c=cat(s).map(function(p){return [p[1],p[0]]});
   if(c.length>1)lay.push(L.polyline(c,{color:MODES[s.m].c,weight:5,opacity:.9,dashArray:MODES[s.m].prof?null:"2 9",lineCap:"round"}).addTo(map));
   s.a.forEach(function(p,ai){
    var big=ai===0||ai===s.a.length-1,sz=big?18:12;
    var m=L.marker(p,{draggable:true,icon:L.divIcon({className:"jan",html:"",iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]}),keyboard:false}).addTo(map);
    var n=m.getElement&&m.getElement();if(n)n.style.setProperty("--c",MODES[s.m].c);
    m.on("dragend",function(){var ll=m.getLatLng();moveAnchor(si,ai,ll)});lay.push(m)})});
  ed.stops.forEach(function(s,i){
   var m=L.marker([s.lat,s.lng],{icon:L.divIcon({className:"jsm",html:"📍<small>"+esc(s.n)+"</small>",iconSize:[0,0]}),keyboard:false}).addTo(map);
   m.on("click",function(){if(confirm("“"+s.n+"” স্টপ মুছবে?")){ed.stops.splice(i,1);draw()}});lay.push(m)});
  if(fit){var a=allPts();if(a.length===1)map.setView(a[0],16);else if(a.length>1)map.fitBounds(a,{padding:[50,50]})}}
 /* রাস্তা ধরে জ্যামিতি (না পেলে সোজা রেখা) */
 function route(prof,a,b){
  return new Promise(function(res,rej){
   var done=false,t=setTimeout(function(){if(!done){done=true;rej("t")}},7000);
   fetch("https://routing.openstreetmap.de/routed-"+prof+"/route/v1/driving/"+a[1]+","+a[0]+";"+b[1]+","+b[0]+"?overview=full&geometries=geojson").then(function(r){return r.json()}).then(function(j){
    if(done)return;done=true;clearTimeout(t);var c=j&&j.routes&&j.routes[0]&&j.routes[0].geometry&&j.routes[0].geometry.coordinates;
    if(c&&c.length>1)res(c);else rej("n")}).catch(function(e){if(!done){done=true;clearTimeout(t);rej(e)}})})}
 function geom(m,from,to){
  var f=[r5(from[1]),r5(from[0])],t=[r5(to[1]),r5(to[0])];
  if(!snap||!MODES[m].prof||!window.fetch)return Promise.resolve({g:[f,t],to:to});
  return route(MODES[m].prof,from,to).then(function(c){
   var last=c[c.length-1];return {g:[f].concat(c.map(function(q){return [r5(q[0]),r5(q[1])]})),to:[r5(last[1]),r5(last[0])]}
  }).catch(function(){toast("রাস্তা পাওয়া যায়নি, সোজা রেখা দিলাম");return {g:[f,t],to:to}})}
 function onMap(e){
  if(!ed)return;
  if(qPick){var w=qPick;qPick=null;qs[w]={ll:[r5(e.latlng.lat),r5(e.latlng.lng)]};$("jq_"+w).value="ম্যাপের বিন্দু ✓";qsh.classList.add("on");return}
  if(stopMode){var n=prompt("স্টপের নাম (যেমন: বাসস্ট্যান্ড, ঘাট)");stopMode=false;modeUI();if(n&&n.trim()){ed.stops.push({n:n.trim().slice(0,30),lat:r5(e.latlng.lat),lng:r5(e.latlng.lng)});draw()}return}
  addAnchor([e.latlng.lat,e.latlng.lng])}
 function addAnchor(ll){
  if(busy){toast("একটু অপেক্ষা…");return}
  var seg=ed.segs[ed.segs.length-1];
  if(!seg||seg.m!==mode){var prev=seg&&seg.a.length?seg.a[seg.a.length-1]:null;seg={m:mode,a:prev?[prev]:[],g:[]};ed.segs.push(seg)}
  if(!seg.a.length){seg.a.push([r5(ll[0]),r5(ll[1])]);draw();return}
  busy=true;if(snap&&MODES[mode].prof)toast("রাস্তা খুঁজছি…");
  geom(mode,seg.a[seg.a.length-1],ll).then(function(r){seg.a.push(r.to);seg.g.push(r.g);busy=false;draw()})}
 function moveAnchor(si,ai,ll){
  if(busy){draw();return}busy=true;
  var sg=ed.segs[si],tg=[[si,ai]],pos=[r5(ll.lat),r5(ll.lng)];
  if(ai===0&&si>0)tg.push([si-1,ed.segs[si-1].a.length-1]);
  if(ai===sg.a.length-1&&si<ed.segs.length-1)tg.push([si+1,0]);
  var p0=ai>0?geom(sg.m,sg.a[ai-1],pos):Promise.resolve(null);
  p0.then(function(r){
   if(r){pos=r.to;sg.g[ai-1]=r.g}
   tg.forEach(function(t){ed.segs[t[0]].a[t[1]]=pos});
   var jobs=[];
   tg.forEach(function(t){var s=ed.segs[t[0]],i=t[1];if(i>0&&!(t[0]===si&&i===ai))jobs.push([s,i-1]);if(i<s.a.length-1)jobs.push([s,i])});
   return jobs.reduce(function(pr,j){return pr.then(function(){var s=j[0],k=j[1];return geom(s.m,s.a[k],s.a[k+1]).then(function(r){s.g[k]=r.g})})},Promise.resolve())
  }).then(function(){busy=false;draw()})}
 $("jed_u").onclick=function(){
  if(!ed||busy)return;var seg=ed.segs[ed.segs.length-1];
  if(!seg){if(ed.stops.length){ed.stops.pop();draw()}return}
  seg.a.pop();seg.g.pop();
  if(seg.a.length===0||(seg.a.length===1&&ed.segs.length>1))ed.segs.pop();
  draw()};
 $("jed_q").onkeydown=function(e){
  if(e.key!=="Enter")return;var q=this.value.trim();if(!q||!map||!window.fetch)return;
  fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=bn&q="+encodeURIComponent(q+", Bangladesh")).then(function(r){return r.json()}).then(function(j){
   if(j&&j[0])map.setView([+j[0].lat,+j[0].lon],15);else toast("পাওয়া যায়নি")}).catch(function(){toast("খোঁজা যায়নি")})};
 $("jed_s").onclick=function(){
  if(!ed||busy)return;
  var segs=ed.segs.filter(function(s){return s.a.length>=2});
  if(!segs.length){toast("অন্তত দুটো বিন্দু দিয়ে একটা রুট আঁকো");return}
  var title=$("jed_t").value.trim()||"যাত্রা",date=$("jed_d").value||today(),km=0,ms=[],feats=[];
  segs.forEach(function(s){var c=cat(s);for(var i=1;i<c.length;i++)km+=hv(c[i-1][1],c[i-1][0],c[i][1],c[i][0]);if(ms.indexOf(s.m)<0)ms.push(s.m);
   feats.push({type:"Feature",properties:{m:s.m,a:s.a.map(function(p){return [p[1],p[0]]}),n:s.g.map(function(g){return g.length})},geometry:{type:"LineString",coordinates:c}})});
  ed.stops.forEach(function(p){feats.push({type:"Feature",properties:{n:p.n},geometry:{type:"Point",coordinates:[p.lng,p.lat]}})});
  var gj=JSON.stringify({type:"FeatureCollection",features:feats});
  if(gj.length>700000){toast("রুটটা খুব বড়, দুই ভাগে আঁকো");return}
  var f=segs[0].a[0],id=ed.id||Date.now().toString(36),ds=G.district(f[0],f[1])||"";
  $("jed_s").disabled=true;
  DB.doc("jgeo/"+id).set({gj:gj,nm:title,from:WHO,t:Date.now()}).then(function(){
   return DB.doc("journeys/"+id).set({t:title,d:date,by:WHO,u:Date.now(),ds:ds,km:Math.round(km*100)/100,ms:ms})}).then(function(){
   $("jed_s").disabled=false;ed.segs=[];ed.stops=[];closeEditor();say("সেভ হয়েছে ✓");logEv("একটা যাত্রা সেভ করেছে 🛤️","memories");loadList()}).catch(function(e){$("jed_s").disabled=false;toast("সমস্যা: "+(e.code||e.message))})};


 /* ======================= এক জায়গা থেকে আরেক জায়গা (নাম দিয়ে) ======================= */
 var qPick=null,qs={a:null,b:null};
 var qsh=el("div","lsh");qsh.style.zIndex=31;document.body.appendChild(qsh);
 function geocodeName(q){
  if(!window.fetch)return Promise.resolve(null);
  return fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=bn&q="+encodeURIComponent(q+", Bangladesh")).then(function(r){return r.json()}).then(function(j){return j&&j[0]?[r5(+j[0].lat),r5(+j[0].lon)]:null}).catch(function(){return null})}
 function resolveLoc(w){var st=qs[w],t=$("jq_"+w).value.trim();if(st&&st.ll)return Promise.resolve(st.ll);if(!t)return Promise.resolve(null);return geocodeName(t)}
 function openQuick(){
  qsh.innerHTML="";qs={a:null,b:null};var c=el("div","c");qsh.appendChild(c);
  c.appendChild(el("div","serif","➡️ এক জায়গা থেকে আরেক জায়গা")).style.cssText="font-size:1.15rem;margin-bottom:6px";
  var vr=el("div","chips");c.appendChild(vr);
  MORD.forEach(function(k){var b=el("button","chip"+(k===mode?" on":""),MODES[k].e+" "+MODES[k].n);b.onclick=function(){mode=k;modeUI();[].forEach.call(vr.children,function(x){x.classList.toggle("on",x===b)})};vr.appendChild(b)});
  [["a","কোথা থেকে (যেমন: রাজশাহী বিশ্ববিদ্যালয়)"],["b","কোথায় (যেমন: লক্ষ্মীপুর মোড়)"]].forEach(function(f){
   var row=el("div","");row.style.cssText="display:flex;gap:6px;align-items:center";
   var i=document.createElement("input");i.type="text";i.id="jq_"+f[0];i.placeholder=f[1];i.maxLength=60;i.style.margin="6px 0";i.setAttribute("aria-label",f[1]);i.oninput=function(){qs[f[0]]=null};
   var m=el("button","ghost","📍");m.style.cssText="width:44px;flex:none;padding:8px 0";m.setAttribute("aria-label","ম্যাপ থেকে বাছো");m.onclick=function(){qPick=f[0];qsh.classList.remove("on");toast("ম্যাপে জায়গাটা ছুঁয়ে দাও")};
   row.appendChild(i);row.appendChild(m);c.appendChild(row)});
  var go=el("button","","রুট বানাও");go.style.marginTop="6px";go.id="jq_go";go.onclick=runQuick;c.appendChild(go);
  var z=el("button","ghost","✕");z.style.marginTop="8px";z.onclick=function(){qsh.classList.remove("on")};c.appendChild(z);
  qsh.classList.add("on")}
 function runQuick(){
  if(!ed||busy)return;var go=$("jq_go");go.disabled=true;go.textContent="খুঁজছি…";
  resolveLoc("a").then(function(A){return resolveLoc("b").then(function(B){return [A,B]})}).then(function(x){
   go.disabled=false;go.textContent="রুট বানাও";
   if(!x[0]||!x[1]){toast(!x[0]?"শুরুর জায়গা পাওয়া যায়নি":"শেষের জায়গা পাওয়া যায়নি");return}
   qsh.classList.remove("on");quickRoute(x[0],x[1])})}
 function quickRoute(A,B){
  var last=ed.segs[ed.segs.length-1],la=last&&last.a.length?last.a[last.a.length-1]:null,cont=la&&hv(la[0],la[1],A[0],A[1])<.15,seg;
  if(last&&last.m===mode&&cont)seg=last;
  else{seg={m:mode,a:[cont?la:A],g:[]};ed.segs.push(seg)}
  busy=true;toast("রাস্তা খুঁজছি…");
  geom(mode,seg.a[seg.a.length-1],B).then(function(r){seg.a.push(r.to);seg.g.push(r.g);busy=false;draw();if(map)map.fitBounds([A,r.to],{padding:[60,60]})})}
 $("jed_ft").onclick=function(){if(!ed)return;openQuick()};

 /* ======================= ডটেড ম্যাপে জেলা বাছা → আসল ম্যাপ সেখানে যায় ======================= */
 var pkbb=null;
 function dbb(i){
  if(!pkbb)pkbb=M.d.map(function(r){var n=r[4].match(/-?\d+\.?\d*/g).map(Number),a=[1e9,1e9,-1e9,-1e9];for(var k=0;k+1<n.length;k+=2){a[0]=Math.min(a[0],n[k]);a[1]=Math.min(a[1],n[k+1]);a[2]=Math.max(a[2],n[k]);a[3]=Math.max(a[3],n[k+1])}return a});
  var a=pkbb[i],K=150,C=Math.cos(23.7*Math.PI/180);
  return [[26.7-a[3]/K,a[0]/(C*K)+88.0],[26.7-a[1]/K,a[2]/(C*K)+88.0]]}
 var pk=el("div","");pk.id="jpk";
 pk.innerHTML='<div id="jpkb"></div><svg id="jpks" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="jppat" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" style="fill:var(--rose)" fill-opacity=".55"/></pattern></defs><g id="jpkg"></g></svg><div id="jpkn"></div><button id="jpkx" aria-label="বন্ধ করো">✕</button><div id="jpkz"><button id="jpkp" aria-label="বড় করো">＋</button><button id="jpkm" aria-label="ছোট করো">－</button></div>';
 document.body.appendChild(pk);
 var pks=$("jpks"),pc=null;
 (function(){var h="",base="";M.d.forEach(function(r,i){base+='<path d="'+r[4]+'" style="fill:var(--rose);fill-opacity:.1;stroke:none;pointer-events:none"/>';h+='<path data-i="'+i+'" d="'+r[4]+'"><title>'+esc(r[2])+'</title></path>'});$("jpkg").innerHTML=base+h})();
 function pkFull(){var A=(pk.clientWidth||360)/(pk.clientHeight||640);return {cx:M.vb[0]+M.vb[2]/2,cy:M.vb[1]+M.vb[3]/2,w:Math.max(M.vb[2]*1.05,M.vb[3]*1.05*A)}}
 function pkApply(){var A=(pk.clientWidth||360)/(pk.clientHeight||640),h=pc.w/A;pks.setAttribute("viewBox",[pc.cx-pc.w/2,pc.cy-h/2,pc.w,h].map(function(x){return x.toFixed(3)}).join(" "));
  var sp=7*pc.w/(pk.clientWidth||360),pt=$("jppat");pt.setAttribute("width",sp);pt.setAttribute("height",sp);pt.firstChild.setAttribute("cx",sp/2);pt.firstChild.setAttribute("cy",sp/2);pt.firstChild.setAttribute("r",sp*.22)}
 function openPicker(){pk.style.display="block";pc=pkFull();pkApply();$("jpkn").textContent="";[].forEach.call(pks.querySelectorAll("path.on"),function(p){p.classList.remove("on")})}
 function pkZoom(f,fx,fy){var A=(pk.clientWidth||360)/(pk.clientHeight||640),nw=Math.max(M.vb[2]*.05,Math.min(M.vb[2]*1.6,pc.w/f)),oh=pc.w/A,nh=nw/A;pc={cx:pc.cx+(fx-.5)*(pc.w-nw),cy:pc.cy+(fy-.5)*(oh-nh),w:nw};pkApply()}
 $("jed_pk").onclick=function(){if(!ed)return;openPicker()};
 $("jpkx").onclick=function(){pk.style.display="none"};
 $("jpkp").onclick=function(){pkZoom(1.6,.5,.5)};$("jpkm").onclick=function(){pkZoom(1/1.6,.5,.5)};
 var pp={},pmoved=0;
 pk.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("button"))return;pp[e.pointerId]=[e.clientX,e.clientY];pmoved=0;try{pk.setPointerCapture(e.pointerId)}catch(x){}});
 pk.addEventListener("pointermove",function(e){var p=pp[e.pointerId];if(!p)return;var ks=Object.keys(pp);
  if(ks.length===1){var k=pc.w/(pk.clientWidth||360);pmoved+=Math.abs(e.clientX-p[0])+Math.abs(e.clientY-p[1]);pc={cx:pc.cx-(e.clientX-p[0])*k,cy:pc.cy-(e.clientY-p[1])*k,w:pc.w};pkApply()}
  else if(ks.length===2){var o=pp[ks[0]==e.pointerId?ks[1]:ks[0]],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);pmoved+=99;if(d0>0&&d1>0)pkZoom(d1/d0,.5,.5)}
  pp[e.pointerId]=[e.clientX,e.clientY]});
 function pkUp(e){var had=pp[e.pointerId];delete pp[e.pointerId];
  if(had&&pmoved<10&&!Object.keys(pp).length){var t=document.elementFromPoint(e.clientX,e.clientY),i=t&&t.getAttribute&&t.getAttribute("data-i");
   if(i!=null&&i!==""){i=+i;[].forEach.call(pks.querySelectorAll("path.on"),function(p){p.classList.remove("on")});t.classList.add("on");$("jpkn").textContent=M.d[i][2];
    setTimeout(function(){pk.style.display="none";if(map)map.fitBounds(dbb(i),{padding:[20,20]})},350)}}}
 pk.addEventListener("pointerup",pkUp);pk.addEventListener("pointercancel",function(e){delete pp[e.pointerId]});
 pk.addEventListener("wheel",function(e){e.preventDefault();var r=pk.getBoundingClientRect();pkZoom(e.deltaY<0?1.25:.8,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});
 window.addEventListener("resize",function(){if(pk.style.display==="block"){pc=pkFull();pkApply()}});
 window.__jrDbb=dbb;

 /* ======================= চালানোর ম্যাপ (ডটেড, নিজেদের আঁকা) ======================= */
 var ov=el("div","");ov.id="jov";
 ov.innerHTML='<div id="jbox"></div><svg id="jsvg" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="jpat" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" style="fill:var(--rose)" fill-opacity=".5"/></pattern></defs><g class="jb" id="jb"></g><g class="jc" id="jc"></g><g class="jt" id="jt"></g></svg><div id="jlay"><div class="jv" id="jv"></div></div><button class="jbt" id="jx" aria-label="বন্ধ করো">✕</button><button class="jbt" id="jpl" aria-label="চালাও">▶</button>';
 document.body.appendChild(ov);
 var vb0=M.vb.slice(),jsvg=$("jsvg");
 (function(){var a="",b="";M.d.forEach(function(r){a+='<path d="'+r[4]+'"/>';b+='<path d="'+r[4]+'"/>'});$("jb").innerHTML=a;$("jc").innerHTML=b})();
 var pv={on:false};
 function W(){return ov.clientWidth||360}function H(){return ov.clientHeight||640}
 function fullCam(){var A=W()/H(),w=Math.max(vb0[2]*1.05,vb0[3]*1.05*A);return {cx:vb0[0]+vb0[2]/2,cy:vb0[1]+vb0[3]/2,w:w}}
 function applyCam(c0){
  var c=c0;if(pv.zm&&pv.zm!==1){var fc=fullCam(),w=Math.min(fc.w,Math.max(minW(),c0.w*pv.zm)),t=w>c0.w?Math.log(w/c0.w)/Math.log(fc.w/c0.w):0;c={cx:c0.cx+(fc.cx-c0.cx)*t,cy:c0.cy+(fc.cy-c0.cy)*t,w:w}}
  var A=W()/H(),h=c.w/A;jsvg.setAttribute("viewBox",[c.cx-c.w/2,c.cy-h/2,c.w,h].map(function(x){return x.toFixed(3)}).join(" "));
  var sp=7*c.w/W(),pt=$("jpat");pt.setAttribute("width",sp);pt.setAttribute("height",sp);var ci=pt.firstChild;ci.setAttribute("cx",sp/2);ci.setAttribute("cy",sp/2);ci.setAttribute("r",sp*.16)}
 function scr(x,y){var m=jsvg.getScreenCTM(),r=ov.getBoundingClientRect();return m?{x:m.a*x+m.c*y+m.e-r.left,y:m.b*x+m.d*y+m.f-r.top}:null}
 function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
 function lerpCam(a,b,e){return {cx:a.cx+(b.cx-a.cx)*e,cy:a.cy+(b.cy-a.cy)*e,w:Math.exp(Math.log(a.w)+(Math.log(b.w)-Math.log(a.w))*e)}}
 function minW(){return vb0[2]*.08}
 function segCam(s){
  var A=W()/H(),bw=s.bb[2]-s.bb[0],bh=s.bb[3]-s.bb[1],w=Math.max(Math.max(bw,bh*A)*1.9,minW());w=Math.min(w,vb0[2]*1.05);
  return {w:w}}
 function prep(list){
  var segs=[],stops=[];
  list.forEach(function(j){
   j.segs.forEach(function(s){
    var pts=s.c.map(function(c){return G.proj(c[1],c[0])});if(pts.length<2)return;
    var cum=[0],km=0,bb=[1e9,1e9,-1e9,-1e9];
    for(var i=0;i<pts.length;i++){var p=pts[i];bb[0]=Math.min(bb[0],p[0]);bb[1]=Math.min(bb[1],p[1]);bb[2]=Math.max(bb[2],p[0]);bb[3]=Math.max(bb[3],p[1]);
     if(i){cum.push(cum[i-1]+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]));km+=hv(s.c[i-1][1],s.c[i-1][0],s.c[i][1],s.c[i][0])}}
    if(!(cum[cum.length-1]>0))return;
    var m=MODES[s.m]?s.m:"walk",dur=Math.max(3,Math.min(16,(2.2+1.7*Math.sqrt(km))/MODES[m].sp));
    segs.push({m:m,pts:pts,cum:cum,len:cum[cum.length-1],km:km,bb:bb,dur:dur})});
   (j.stops||[]).forEach(function(p){stops.push({n:p.n,p:G.proj(p.lat,p.lng)})})});
  stops.forEach(function(st){
   var best={d:1e18,si:0,vi:0};
   segs.forEach(function(s,si){s.pts.forEach(function(p,vi){var d=(p[0]-st.p[0])*(p[0]-st.p[0])+(p[1]-st.p[1])*(p[1]-st.p[1]);if(d<best.d){best={d:d,si:si,vi:vi}}})});
   st.si=best.si;st.at=segs.length?segs[best.si].cum[best.vi]:0});
  return {segs:segs,stops:stops}}
 function posAt(s,d){
  var c=s.cum,lo=0,hi=c.length-1;while(hi-lo>1){var mid=(lo+hi)>>1;if(c[mid]<=d)lo=mid;else hi=mid}
  var t=(d-c[lo])/((c[hi]-c[lo])||1);return [s.pts[lo][0]+(s.pts[hi][0]-s.pts[lo][0])*t,s.pts[lo][1]+(s.pts[hi][1]-s.pts[lo][1])*t,lo]}
 function pathD(s,upTo){
  var d="M"+s.pts[0][0].toFixed(3)+" "+s.pts[0][1].toFixed(3);
  if(upTo==null){for(var i=1;i<s.pts.length;i++)d+="L"+s.pts[i][0].toFixed(3)+" "+s.pts[i][1].toFixed(3);return d}
  var p=posAt(s,upTo);for(var k=1;k<=p[2];k++)d+="L"+s.pts[k][0].toFixed(3)+" "+s.pts[k][1].toFixed(3);return d+"L"+p[0].toFixed(3)+" "+p[1].toFixed(3)}
 function startPlay(list,idle){
  var pr=prep(list);if(!pr.segs.length){toast("এই যাত্রায় রুট নেই");return}
  pv={on:true,zm:1,segs:pr.segs,stops:pr.stops,si:0,dist:0,phase:"intro",t:0,playing:true,hold:0,last:0,raf:null,cam:fullCam(),c0:null,c1:null,paths:[],shown:[]};
  if(!idle)fs();ov.style.display="block";$("jt").innerHTML="";$("jlay").querySelectorAll(".js,.jl").forEach(function(e){e.remove()});
  pr.segs.forEach(function(s){var p=document.createElementNS("http://www.w3.org/2000/svg","path");var M_=MODES[s.m];
   p.setAttribute("stroke","#b5174f");p.setAttribute("stroke-width",M_.w);p.setAttribute("stroke-opacity",".85");if(M_.da)p.setAttribute("stroke-dasharray",M_.da);p.setAttribute("d","");$("jt").appendChild(p);pv.paths.push(p)});
  $("jpl").textContent="⏸";$("jv").style.display="none";
  applyCam(pv.cam);
  var s0=pr.segs[0],c=segCam(s0);pv.c0=pv.cam;pv.c1={cx:s0.pts[0][0],cy:s0.pts[0][1],w:c.w};
  if(idle){pv.phase="idle";pv.playing=false;pv.paths.forEach(function(p,i){p.setAttribute("d",pathD(pv.segs[i]));p.setAttribute("stroke-opacity",".45")});$("jpl").textContent="▶";frame();return}
  pv.t=reduce?1:0;pv.raf=requestAnimationFrame(tick)}
 function stopPlay(){if(ov.classList.contains("jin"))return;pv.on=false;if(pv.raf)cancelAnimationFrame(pv.raf);ov.style.display="none"}
 $("jx").onclick=function(){stopPlay();setTimeout(function(){if(window.__jrvRe)__jrvRe()},50)};
 $("jpl").onclick=function(){
  if(!pv.on)return;
  if(pv.phase==="idle"){pv.paths.forEach(function(p){p.setAttribute("d","");p.setAttribute("stroke-opacity",".85")});$("jlay").querySelectorAll(".js,.jl").forEach(function(e){e.remove()});pv.shown=[];
   var s0=pv.segs[0],c=segCam(s0);pv.c0=fullCam();pv.c1={cx:s0.pts[0][0],cy:s0.pts[0][1],w:c.w};pv.phase="intro";pv.t=0;pv.last=0;pv.playing=true;$("jpl").textContent="⏸";pv.raf=requestAnimationFrame(tick);return}
  if(pv.phase==="done"){var l=pv.segs.length;pv.si=0;pv.dist=0;pv.hold=0;pv.shown=[];pv.paths.forEach(function(p){p.setAttribute("d","")});$("jlay").querySelectorAll(".js,.jl").forEach(function(e){e.remove()});
   var s0=pv.segs[0],c=segCam(s0);pv.c0=fullCam();pv.c1={cx:s0.pts[0][0],cy:s0.pts[0][1],w:c.w};pv.phase="intro";pv.t=0;pv.playing=true;$("jpl").textContent="⏸";return}
  pv.playing=!pv.playing;$("jpl").textContent=pv.playing?"⏸":"▶"};
 function finishSeg(){
  pv.paths[pv.si].setAttribute("d",pathD(pv.segs[pv.si]));
  if(pv.si<pv.segs.length-1){pv.si++;pv.dist=0;pv.hold=reduce?0:.35}
  else{pv.phase="outro";pv.t=0;pv.c0={cx:pv.cam.cx,cy:pv.cam.cy,w:pv.cam.w};
   var bb=[1e9,1e9,-1e9,-1e9],A=W()/H();pv.segs.forEach(function(s){bb[0]=Math.min(bb[0],s.bb[0]);bb[1]=Math.min(bb[1],s.bb[1]);bb[2]=Math.max(bb[2],s.bb[2]);bb[3]=Math.max(bb[3],s.bb[3])});
   pv.c1={cx:(bb[0]+bb[2])/2,cy:(bb[1]+bb[3])/2,w:Math.max(Math.max(bb[2]-bb[0],(bb[3]-bb[1])*A)*1.4,minW())}}}
 function tick(ts){
  if(!pv.on)return;
  var dt=Math.min(.05,(ts-(pv.last||ts))/1000);pv.last=ts;
  if(pv.phase==="intro"){pv.t+=dt/1.9;var e=ease(Math.min(1,pv.t));pv.cam=lerpCam(pv.c0,pv.c1,e);if(pv.t>=1){pv.phase="run";pv.cam={cx:pv.c1.cx,cy:pv.c1.cy,w:pv.c1.w}}}
  else if(pv.phase==="run"&&pv.playing){
   if(pv.hold>0)pv.hold-=dt;
   else{var s=pv.segs[pv.si];pv.dist+=s.len/s.dur*dt;if(pv.dist>=s.len){pv.dist=s.len;finishSeg()}}
   if(pv.phase==="run"){var sc=pv.segs[pv.si],p=posAt(sc,pv.dist),tw=segCam(sc).w,f=1-Math.exp(-dt*2.6);
    pv.cam={cx:pv.cam.cx+(p[0]-pv.cam.cx)*f,cy:pv.cam.cy+(p[1]-pv.cam.cy)*f,w:Math.exp(Math.log(pv.cam.w)+(Math.log(tw)-Math.log(pv.cam.w))*f)}}}
  else if(pv.phase==="outro"){pv.t+=dt/2.2;pv.cam=lerpCam(pv.c0,pv.c1,ease(Math.min(1,pv.t)));if(pv.t>=1){pv.phase="done";pv.playing=false;$("jpl").textContent="↻"}}
  frame();pv.raf=requestAnimationFrame(tick)}
 function frame(){
  applyCam(pv.cam);
  var vh=$("jv"),sc=pv.segs[Math.min(pv.si,pv.segs.length-1)];
  if(pv.phase==="run"||pv.phase==="intro"||pv.phase==="outro"){
   var d=pv.phase==="intro"?0:pv.dist,p=posAt(sc,d);
   if(pv.phase==="run")pv.paths[pv.si].setAttribute("d",pathD(sc,pv.dist));
   var q=scr(p[0],p[1]);if(q){vh.style.display="flex";vh.style.left=q.x+"px";vh.style.top=q.y+"px";if(vh.dataset.m!==sc.m){vh.dataset.m=sc.m;vh.textContent=MODES[sc.m].e}}}
  if(pv.phase==="done"){var lp=pv.segs[pv.segs.length-1];var e=posAt(lp,lp.len),q2=scr(e[0],e[1]);if(q2){vh.style.left=q2.x+"px";vh.style.top=q2.y+"px"}}
  /* স্টপ: গাড়ি পৌঁছালে বিন্দু ও নাম */
  pv.stops.forEach(function(st,i){
   if(pv.shown[i]||pv.phase==="intro")return;if(pv.phase==="idle"&&!(st.si===0&&st.at<1e-9)&&false)return;
   if(st.si<pv.si||(st.si===pv.si&&pv.dist>=st.at-1e-9)||pv.phase==="outro"||pv.phase==="done"||pv.phase==="idle"){
    var dot=el("div","js"),lb=el("div","jl",st.n);$("jlay").appendChild(dot);if(st.n)$("jlay").appendChild(lb);pv.shown[i]={dot:dot,lb:lb,t:Date.now()}}});
  var order=[];pv.shown.forEach(function(s,i){if(s)order.push(i)});
  pv.shown.forEach(function(s,i){if(!s)return;var q=scr(pv.stops[i].p[0],pv.stops[i].p[1]);if(!q)return;
   s.dot.style.left=q.x+"px";s.dot.style.top=q.y+"px";s.lb.style.left=q.x+"px";s.lb.style.top=q.y+"px";
   var recent=order.indexOf(i)>=order.length-2||pv.phase==="outro"||pv.phase==="done"||pv.phase==="idle";s.lb.style.display=recent&&q.x>-60&&q.x<W()+60&&q.y>-30&&q.y<H()+30?"block":"none";s.q=q});place()}
 function place(){
  var rs=[],vh=$("jv"),vx=parseFloat(vh.style.left),vy=parseFloat(vh.style.top);if(vh.style.display!=="none"&&!isNaN(vx))rs.push([vx-20,vy-20,vx+20,vy+20]);
  pv.shown.forEach(function(s){if(s&&s.q)rs.push([s.q.x-7,s.q.y-7,s.q.x+7,s.q.y+7])});
  function hit(a,b){return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]}
  pv.shown.forEach(function(s){if(!s||!s.q||s.lb.style.display==="none")return;var w=s.lb.offsetWidth||60,h=s.lb.offsetHeight||20,x=s.q.x,y=s.q.y,c=[[10,-h-6],[10,8],[-w-10,-h-6],[-w-10,8],[-w/2,-h-26],[-w/2,26],[10,-h-34],[10,34]],pick=c[0];
   for(var i=0;i<c.length;i++){var r=[x+c[i][0],y+c[i][1],x+c[i][0]+w,y+c[i][1]+h],ok=true;for(var k=0;k<rs.length;k++){if(hit(r,rs[k])){ok=false;break}}if(ok){pick=c[i];break}}
   pick=[Math.max(4-x,Math.min(W()-w-4-x,pick[0])),pick[1]];s.lb.style.transform="translate("+pick[0]+"px,"+pick[1]+"px)";rs.push([x+pick[0],y+pick[1],x+pick[0]+w,y+pick[1]+h])})}

 /* ভেতরে বসানো (বাংলাদেশ প্যানেল): সবসময় দেখা যায়, ▶ চাপলে চলে; দুই আঙুল/হুইল/＋－ দিয়ে জুম (জেলা থেকে পুরো দেশ) */
 var inl=null;
 function fs(){if(ov.classList.contains("jin")){ov.classList.remove("jin");document.body.appendChild(ov)}}
 function zoomBy(f){if(!pv.on)return;pv.zm=Math.max(.02,Math.min(40,(pv.zm||1)*f));if(pv.phase==="idle"||!pv.raf||pv.phase==="done")frame()}
 var zp={},zd=0;
 ov.addEventListener("pointerdown",function(e){if(ov.classList.contains("jcard"))e.stopPropagation()},false);
 ov.addEventListener("pointerdown",function(e){if(!ov.classList.contains("jin")||(e.target.closest&&e.target.closest("button")))return;zp[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(zp);if(k.length===2)zd=Math.hypot(zp[k[0]][0]-zp[k[1]][0],zp[k[0]][1]-zp[k[1]][1]);try{ov.setPointerCapture(e.pointerId)}catch(x){}});
 ov.addEventListener("pointermove",function(e){if(ov.classList.contains("jcard"))e.stopPropagation()},false);
 ov.addEventListener("pointermove",function(e){if(!zp[e.pointerId])return;zp[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(zp);if(k.length===2){var d=Math.hypot(zp[k[0]][0]-zp[k[1]][0],zp[k[0]][1]-zp[k[1]][1]);if(zd&&d)zoomBy(zd/d);zd=d}});
 function zu(e){delete zp[e.pointerId];zd=0}ov.addEventListener("pointerup",zu);ov.addEventListener("pointercancel",zu);
 ov.addEventListener("wheel",function(e){if(!ov.classList.contains("jin"))return;e.preventDefault();zoomBy(e.deltaY<0?.8:1.25)},{passive:false});
 var zb=el("div","");zb.id="jzb";zb.innerHTML='<button class="jbt" id="jzi" aria-label="বড় করো">＋</button><button class="jbt" id="jzo" aria-label="ছোট করো">－</button>';ov.appendChild(zb);
 $("jzi").onclick=function(){zoomBy(.6)};$("jzo").onclick=function(){zoomBy(1/.6)};
 function show(list,box,cardMode){
  return Promise.all(list.map(function(x){return geo(x.id).then(function(g){var p=parse(g.gj);p.title=x.t;return p})})).then(function(a){
   box.appendChild(ov);ov.classList.add("jin");ov.classList.toggle("jcard",!!cardMode);ov.style.display="block";startPlay(a,true)})}
 function clearIn(){if(ov.classList.contains("jin")){pv.on=false;if(pv.raf)cancelAnimationFrame(pv.raf);ov.style.display="none";$("jt").innerHTML="";$("jlay").querySelectorAll(".js,.jl").forEach(function(e){e.remove()})}}


 /* স্মৃতি → যাত্রা: ওপরে ডটেড ম্যাপ সবসময় দেখা যায়; দিন/জেলা বেছে ▶ চাপলে চলে */
 var vm="d";
 function vFill(){var s=$("jrv_s"),o=[],keep=s.value;s.innerHTML="";
  if(vm==="d"){items.forEach(function(x){if(x.d&&!o.some(function(a){return a[0]===x.d}))o.push([x.d,fd(x.d)])});o.sort(function(a,b){return a[0]<b[0]?1:-1})}
  else{items.forEach(function(x){if(x.ds&&!o.some(function(a){return a[0]===x.ds}))o.push([x.ds,x.ds])});o.sort()}
  if(!o.length){$("jrv_i").textContent="এখনো যাত্রা নেই। নিচে ➕ চেপে আঁকো।";clearIn();return}
  $("jrv_i").textContent="";o.forEach(function(a){var e=document.createElement("option");e.value=a[0];e.textContent=a[1];s.appendChild(e)});
  if(keep&&o.some(function(a){return a[0]===keep}))s.value=keep;vGo()}
 function vGo(){
  var v=$("jrv_s").value,l=items.filter(function(x){return vm==="d"?x.d===v:x.ds===v}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.u||0)-(b.u||0)});
  if(!l.length)return;show(l,$("jrvb")).catch(function(e){$("jrv_i").textContent="সমস্যা: "+(e.code||e.message)})}
 $("jrv_dl").onclick=function(){if(!pv.on||!pv.segs)return;var o=$("jrv_s").options[$("jrv_s").selectedIndex];
  LVdl.png({title:"আমাদের যাত্রা",sub:o?o.textContent:"",routes:pv.segs.map(function(s){var m=MODES[s.m]||MODES.walk;return {pts:s.pts,c:m.c,w:m.w,da:m.da!=="0"}}),labels:pv.stops.map(function(t){return {x:t.p[0],y:t.p[1],t:t.n}}),name:"amader-jatra"})};
 $("jrv_m").onchange=function(){vm=this.value;vFill()};$("jrv_s").onchange=vGo;
 window.__jrvRe=function(){if(pn.classList.contains("on")&&loaded)vGo()};
 window.addEventListener("resize",function(){if(pv.on)frame()});
 window.__jrnPlayer=function(){return pv};
 window.LVjr={ensure:function(cb){loadList(cb)},geo:function(id){return geo(id).then(function(g){return parse(g.gj)})},play:function(list){playMany(list)},items:function(){return items},modes:MODES,show:show,clear:clearIn};
})();
