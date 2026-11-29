/* ===== ট্রুথ এন্ড ডেয়ার: ২০টার সম্পাদনযোগ্য তালিকা থেকে একটা কার্ড ওর কাছে যায়; পাঠানো/আসা দুটোই দেখা যায় ===== */
(function(){
 var tab=$("td");if(!tab)return;
 var MAXN=20,deck=null,dk2="t",last="",view="s",sent=[],recv=[],started=false;
 var play=$("play"),btnT=$("bt"),btnD=$("bd");
 var lvEl=$("lv");if(lvEl)lvEl.style.display="none";
 var sub=tab.querySelector(".sub");if(sub)sub.textContent="একটা চাপো, কার্ডটা ওর কাছে চলে যাবে 🎴";
 [].forEach.call(tab.querySelectorAll(":scope > .hint"),function(h){h.style.marginTop="8px"});
 /* পুরোনো “আসা কার্ড” অংশ লুকানো (নিচের নতুন তালিকায় আছে) */
 var inb=$("dinb");if(inb){inb.style.display="none";var hh=inb.previousElementSibling;if(hh)hh.style.display="none"}
 /* নিজের কার্ড বানানো: গুটিয়ে রাখা */
 var dcCard=inb&&inb.closest(".card");
 if(dcCard){var dtl=document.createElement("details");dtl.className="tdd";var sm=document.createElement("summary");sm.textContent="✍️ নিজের মতো করে একটা কার্ড বানাও";
  dcCard.parentNode.insertBefore(dtl,dcCard);dtl.appendChild(sm);dtl.appendChild(dcCard);dcCard.style.cssText="margin:8px 0 0;box-shadow:none;border:0;padding:6px 0;background:none";
  var t0=dcCard.firstElementChild;if(t0)t0.style.display="none"}
 var XT=["আমাদের মধ্যে তোমার সবচেয়ে প্রিয় স্মৃতি কোনটা?","আমার কোন অভ্যাসটা তোমার সবচেয়ে ভালো লাগে?","আমাকে সবচেয়ে বেশি কখন মিস করো?","আমাদের ভবিষ্যৎ নিয়ে তোমার সবচেয়ে বড় স্বপ্ন কী?","আমাকে নিয়ে শেষ কবে হেসেছো, কেন?","এমন কোনো কথা আছে যা আমাকে বলতে চাও কিন্তু বলা হয়নি?","আমার কোন গুণটা তোমার সবচেয়ে প্রিয়?","দুজন একসাথে প্রথম কোথায় ঘুরতে যেতে চাও?","আমার কোন কথা তোমার মন ছুঁয়ে গেছে?","আমার ফোন কলের অপেক্ষায় থাকো কখন?","আজ সারাদিনে কখন আমার কথা মনে পড়েছে?"],XD=["এখনই একটা সেলফি তুলে পাঠাও।","আমার জন্য একটা লাইন কবিতা বানিয়ে লেখো।","১ মিনিট ভিডিও কলে শুধু হাসো।","আজ রাতে আমাকে একটা গান গেয়ে শোনাও।","তোমার আজকের আকাশের একটা ছবি তুলে পাঠাও।","আমাদের নামে একটা ছোট মিষ্টি ছড়া বলো।","আমার সবচেয়ে পছন্দের গুণ তিনটা লিখে পাঠাও।","চোখ বন্ধ করে আমার একটা মুখভঙ্গি নকল করে দেখাও।","এখনই একটা “ভালোবাসি” ভয়েস নোট পাঠাও।","পরের দেখায় কী কী করবে তার একটা তালিকা বানাও।","আমার জন্য একটা হার্ট আঁকো আর ছবি তুলে পাঠাও।"];
 function fallback(){var T=window.TD||{},o={t:[],d:[]};["t","d"].forEach(function(k){(T[k]||[]).forEach(function(a){a.forEach(function(x){if(o[k].length<MAXN)o[k].push(x)})});(k==="t"?XT:XD).forEach(function(x){if(o[k].length<MAXN&&o[k].indexOf(x)<0)o[k].push(x)})});return o}
 function cur(){return deck||fallback()}
 function pick(k){var a=cur()[k];if(!a||!a.length)return null;var x,n=0;do{x=a[Math.floor(Math.random()*a.length)]}while(x===last&&a.length>1&&++n<20);last=x;return x}
 function showCard(k,x,note){
  play.className="card play tdc "+k;
  play.innerHTML='<span class="tdb">'+(k==="t"?"ট্রুথ":"ডেয়ার")+'</span><p class="serif">'+esc2(x)+'</p><small>'+(note||"")+'</small>';
  void play.offsetWidth;play.classList.add("flip")}
 function esc2(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
 function send(k){
  var x=pick(k);if(!x){$("dnote")&&($("dnote").textContent="তালিকা খালি, আগে কার্ড যোগ করো।");return}
  showCard(k,x,"পাঠানো হচ্ছে…");
  if(!DB||!WHO){showCard(k,x,"");return}
  DB.collection("dares").add({for:PW,from:WHO,kind:k,text:x,t:Date.now(),done:false,auto:1})
   .then(function(){showCard(k,x,PN[PW]+"র কাছে চলে গেছে ✓");if(window.logEv)logEv((k==="t"?"একটা ট্রুথ":"একটা ডেয়ার")+" পাঠিয়েছে 🎴","td");if(window.burst)burst()})
   .catch(function(e){showCard(k,x,"পাঠানো যায়নি: "+e.code)})}
 btnT.onclick=function(){send("t")};btnD.onclick=function(){send("d")};
 /* পাঠানো / এসেছে */
 var box=document.createElement("div");box.id="tdx";box.innerHTML='<div class="seg"><button id="tds" class="on">📤 পাঠিয়েছি <i id="tdsn"></i></button><button id="tdr">📥 এসেছে <i id="tdrn"></i></button></div><div id="tdl"></div>';
 var two=btnT.parentNode;two.parentNode.insertBefore(box,two.nextSibling);
 $("tds").onclick=function(){view="s";ren()};$("tdr").onclick=function(){view="r";ren()};
 function ren(){
  $("tds").classList.toggle("on",view==="s");$("tdr").classList.toggle("on",view==="r");
  var a=(view==="s"?sent:recv).slice().sort(function(p,q){return q.x.t-p.x.t}).slice(0,30),l=$("tdl");l.innerHTML="";
  $("tdsn").textContent=sent.length?"· "+bn(sent.length):"";$("tdrn").textContent=recv.length?"· "+bn(recv.length):"";
  if(!a.length){l.innerHTML='<p class="hint" style="text-align:center;margin:10px 0">'+(view==="s"?"এখনো কিছু পাঠাওনি। ট্রুথ বা ডেয়ার চাপো।":"এখনো কিছু আসেনি।")+'</p>';return}
  a.forEach(function(o){
   var d=document.createElement("div");d.className="tdi "+o.x.kind+(o.x.done?" dn":"");
   d.innerHTML='<b>'+(o.x.kind==="t"?"ট্রুথ":"ডেয়ার")+'</b><div><p></p><small></small></div>';
   d.querySelector("p").textContent=o.x.text;
   d.querySelector("small").textContent=(typeof ft==="function"?ft(o.x.t):"")+" · "+(o.x.done?"✓ হয়ে গেছে":"অপেক্ষায়");
   if(view==="r"&&!o.x.done){var k=document.createElement("button");k.textContent="করে ফেলেছি ✓";k.onclick=function(){DB.collection("dares").doc(o.id).update({done:true});if(window.logEv)logEv("একটা কার্ডের কাজ করে ফেলেছে ✓","td");if(window.burst)burst()};d.appendChild(k)}
   l.appendChild(d)})}
 function lst(qs){var a=[];qs.forEach(function(d){a.push({id:d.id,x:d.data()})});return a}
 /* তালিকা সম্পাদনা */
 var ed=document.createElement("details");ed.className="tdd";
 ed.innerHTML='<summary>📝 কার্ডের তালিকা <i id="tdcn"></i></summary><div class="seg" style="margin-top:8px"><button id="dkt" class="on">ট্রুথ</button><button id="dkd">ডেয়ার</button></div><div id="dkl"></div><div class="dkadd"><input type="text" id="dki" maxlength="200" placeholder="নতুন কার্ড লেখো"><button id="dka">যোগ</button></div><p class="hint" id="dkn" style="text-align:center;margin:6px 0 0">এই তালিকা থেকেই একটা কার্ড লটারি করে ওর কাছে যায়। সর্বোচ্চ ২০টা।</p>';
 box.parentNode.insertBefore(ed,box.nextSibling);
 function saveDeck(){var c=cur();deck={t:c.t.slice(),d:c.d.slice()};return DB.doc("meta/tddeck").set({t:deck.t,d:deck.d,u:Date.now(),by:WHO}).catch(function(e){$("dkn").textContent="সমস্যা: "+e.code})}
 function rend(){
  var c=cur(),a=c[dk2],l=$("dkl");l.innerHTML="";$("tdcn").textContent="· ট্রুথ "+bn(c.t.length)+" · ডেয়ার "+bn(c.d.length);
  $("dkt").classList.toggle("on",dk2==="t");$("dkd").classList.toggle("on",dk2==="d");
  a.forEach(function(x,i){var r=document.createElement("div");r.className="dkr";r.innerHTML='<span></span><button class="ghost" aria-label="এডিট">✏️</button><button class="ghost" aria-label="মুছো">🗑️</button>';
   r.firstChild.textContent=bn(i+1)+". "+x;
   r.children[1].onclick=function(){var v=prompt("কার্ডটা বদলাও",x);if(v&&v.trim()&&v.trim()!==x){var cc=cur();cc[dk2][i]=v.trim().slice(0,200);deck=cc;saveDeck();rend()}};
   r.children[2].onclick=function(){if(confirm("কার্ডটা মুছে ফেলবে?")){var cc=cur();cc[dk2].splice(i,1);deck=cc;saveDeck();rend()}};l.appendChild(r)});
  $("dka").disabled=a.length>=MAXN;$("dki").disabled=a.length>=MAXN;$("dki").placeholder=a.length>=MAXN?"২০টা পূর্ণ, আগে একটা মুছো":"নতুন কার্ড লেখো"}
 $("dkt").onclick=function(){dk2="t";rend()};$("dkd").onclick=function(){dk2="d";rend()};
 $("dka").onclick=function(){var v=$("dki").value.trim();if(!v)return;var cc=cur();if(cc[dk2].length>=MAXN)return;cc[dk2].push(v.slice(0,200));deck=cc;$("dki").value="";saveDeck();rend()};
 rend();ren();
 LV.onStart(function(){
  DB.doc("meta/tddeck").onSnapshot(function(s){var d=s.exists?s.data():null;if(d&&d.t&&d.d){deck={t:d.t,d:d.d};rend()}},function(){});
  DB.collection("dares").where("for","==",PW).onSnapshot(function(qs){sent=lst(qs);ren()},function(){});
  DB.collection("dares").where("for","==",WHO).onSnapshot(function(qs){recv=lst(qs);ren()},function(){})});
})();
