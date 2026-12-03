/* ===== Mood Light: 🟢 Green / 🟡 Yellow / 🔴 Red =====
   ঐচ্ছিক। কাউকে বাধ্য করা হয় না, যেকোনো সময় বদলানো বা সরানো যায়।
   ডেটা: meta/light_{sagor|shima} → { c: "g"|"y"|"r", t }
   কেউ Red হলে দুজনের স্ক্রিনেই লাভ কুপন, সারপ্রাইজ টাস্ক ও সত্যি-সাহস লুকানো থাকে।
   (এটা UI-স্তরের লুকানো, ডেটা মোছা হয় না। Red সরালেই সব ফিরে আসে।) */
(function(){
 var L={
  g:["🟢","Green","স্বাভাবিক ও আনন্দময় কথোপকথনের মুড"],
  y:["🟡","Yellow","শান্ত ও সাধারণ কথোপকথন পছন্দ"],
  r:["🔴","Red","আপাতত ব্যক্তিগত সময় বা বিরতি দরকার"]};
 var mine=null,pt=null,ld={m:false,p:false},er={m:"",p:""},ran=false;

 var st=document.createElement("style");
 st.textContent=".mlg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 6px}"+
  ".mld{padding:6px 4px 4px;min-width:0;text-align:center;--oc:#9a8a92}"+
  ".mld.g{--oc:#2ecc71}.mld.y{--oc:#f5b800}.mld.r{--oc:#e0243f}"+
  ".mld b{display:block;font-weight:600;line-height:1.35;color:var(--oc)}"+
  ".mld .hint{display:block;line-height:1.35;word-break:break-word}.mld .nm{font-weight:600;color:var(--ink)}"+
  ".oa{position:relative;width:84px;height:84px;margin:12px auto 10px}"+
  ".og{position:absolute;inset:-20px;border-radius:50%;background:radial-gradient(circle,var(--oc) 0%,transparent 68%);opacity:.5;animation:orbp 3.2s ease-in-out infinite}"+
  ".mld.n .og{animation:none;opacity:.12}.mld.r .og{animation-duration:1.3s;opacity:.65}"+
  "@keyframes orbp{0%,100%{transform:scale(.86);opacity:.35}50%{transform:scale(1.08);opacity:.75}}"+
  ".oi{position:absolute;inset:0;border-radius:50%;border:3px solid var(--oc);box-shadow:0 0 18px var(--oc),inset 0 0 10px rgba(255,255,255,.4);overflow:hidden;background:var(--glass);display:flex;align-items:center;justify-content:center;font-size:2rem}"+
  ".oi img{width:100%;height:100%;object-fit:cover}"+
  ".tlb{display:flex;justify-content:center;gap:12px;width:fit-content;margin:10px auto 8px;padding:7px 12px;border-radius:999px;background:rgba(48,18,36,.82);box-shadow:inset 0 2px 6px rgba(0,0,0,.4)}"+
  ".tlb button.tl{width:30px;height:30px;padding:0;border-radius:50%;border:0;background:var(--c);opacity:.3;box-shadow:none;transition:opacity .25s,box-shadow .25s,transform .25s}"+
  ".tlb button.tl.g{--c:#2ecc71}.tlb button.tl.y{--c:#f5b800}.tlb button.tl.r{--c:#e0243f}"+
  ".tlb button.tl.on{opacity:1;transform:scale(1.12);box-shadow:0 0 14px var(--c),inset 0 0 0 2px rgba(255,255,255,.55)}";
 document.head.appendChild(st);

 var card=document.createElement("div");card.className="card";card.id="ml";
 card.innerHTML='<div class="serif" style="font-size:1.15rem">এখনকার আলো</div>'+
  '<div class="mlg"><div class="mld" id="mlp"></div><div class="mld" id="mlm"></div></div>'+
  '<div class="hint">আমার আলো বেছে নাও (বাধ্যতামূলক নয়, যেকোনো সময় বদলানো যাবে)</div>'+
  '<div class="tlb" id="mlc"></div>'+
  '<button class="ghost" id="mlx">আলো সরিয়ে ফেলো</button><p class="note" id="mln"></p>';
 var anchor=$("qs")||document.querySelector("#home .hero");
 anchor.insertAdjacentElement("afterend",card);

 var nt=document.createElement("p");nt.className="hint";nt.id="mlN";nt.style.cssText="display:none;text-align:center";
 nt.textContent="🔴 লাল আলো জ্বলছে, তাই কুপন ও সারপ্রাইজ টাস্ক আপাতত লুকানো। বিরতি শেষ হলে নিজেরাই ফিরে আসবে।";
 document.querySelector("#love .sub").insertAdjacentElement("afterend",nt);

 function ago(ms){var m=Math.floor(ms/60000);if(m<1)return "এইমাত্র";if(m<60)return bn(m)+" মিনিট আগে";var h=Math.floor(m/60);if(h<24)return bn(h)+" ঘণ্টা আগে";return bn(Math.floor(h/24))+" দিন আগে"}
 function say(t){$("mln").textContent=t}

 function syncOrbs(){[["mlm","avMe","🙂"],["mlp","avPt","💗"]].forEach(function(a){var b=$(a[0]);if(!b)return;var oi=b.querySelector(".oi");if(!oi)return;
   var im=document.querySelector("#"+a[1]+" img"),u=im?im.src:"";if(oi.getAttribute("data-u")===u&&oi.firstChild)return;oi.setAttribute("data-u",u);oi.innerHTML="";
   if(u){var i=document.createElement("img");i.src=u;i.alt="";oi.appendChild(i)}else oi.textContent=a[2]})}
 function fill(box,title,o,loaded,err){
  var l=loaded&&!err&&o&&L[o.c];
  box.className="mld "+(l?o.c:"n");box.innerHTML="";
  function add(tag,cls,t){var d=document.createElement(tag);if(cls)d.className=cls;d.textContent=t;box.appendChild(d)}
  var oa=document.createElement("div");oa.className="oa";oa.innerHTML='<i class="og"></i><div class="oi"></div>';box.appendChild(oa);
  add("div","hint nm",title);
  if(err)add("div","hint","সমস্যা: "+err);
  else if(!loaded)add("div","hint","লোড হচ্ছে…");
  else if(!l)add("b","","কিছু বেছে নেয়নি");
  else{add("b","",l[1]);add("span","hint",l[2]);add("span","hint","আপডেট: "+ago(Date.now()-o.t))}
  syncOrbs()}

 /* Red হলে রোম্যান্টিক/ইন্টারঅ্যাক্টিভ অংশ লুকানো */
 function apply(){
  var red=!!((mine&&mine.c==="r")||(pt&&pt.c==="r"));
  var cps=$("cps"),nav=document.querySelector('nav button[data-t="td"]');
  [cps,cps&&cps.previousElementSibling,$("ccp"),$("sur"),$("surn"),$("td"),nav].forEach(function(e){if(e)e.style.display=red?"none":""});
  nt.style.display=red?"block":"none";
  if(red&&$("td").classList.contains("on")){var h=document.querySelector('nav button[data-t="home"]');if(h)h.click()}}

 function chipsRender(){
  var box=$("mlc");box.innerHTML="";
  ["g","y","r"].forEach(function(k){
   var on=!!(mine&&mine.c===k),b=document.createElement("button");b.className="tl "+k+(on?" on":"");
   b.setAttribute("aria-label",L[k][1]+": "+L[k][2]);b.setAttribute("aria-pressed",on?"true":"false");
   b.onclick=function(){setMood(k)};box.appendChild(b)})}

 function render(){
  var pn=(typeof PW!=="undefined"&&PW&&PN[PW])?PN[PW]:"ওর";
  fill($("mlp"),pn+"র আলো",pt,ld.p,er.p);
  fill($("mlm"),"আমার আলো",mine,ld.m,er.m);
  chipsRender();apply()}
 render();
 setInterval(syncOrbs,2000);
 setInterval(function(){fill($("mlp"),(PW&&PN[PW]?PN[PW]:"ওর")+"র আলো",pt,ld.p,er.p);fill($("mlm"),"আমার আলো",mine,ld.m,er.m)},60000);

 function setMood(k){
  if(!DB||!WHO){say("আগে লগইন করো।");return}
  if(mine&&mine.c===k)return;
  DB.doc("meta/light_"+WHO).set({c:k,t:Date.now()}).then(function(){say("");logEv("মুড লাইট বদলেছে "+L[k][0],"home")}).catch(function(e){say("সমস্যা: "+e.code)})}
 $("mlx").onclick=function(){
  if(!DB||!WHO)return;
  DB.doc("meta/light_"+WHO).delete().then(function(){say("আলো সরানো হয়েছে ✓")}).catch(function(e){say("সমস্যা: "+e.code)})};

 var _s=start;
 start=function(){
  var was=ran;ran=true;_s();if(was)return;
  DB.doc("meta/light_"+WHO).onSnapshot(function(s){mine=s.exists?s.data():null;ld.m=true;er.m="";render()},function(e){er.m=e.code;render()});
  DB.doc("meta/light_"+PW).onSnapshot(function(s){pt=s.exists?s.data():null;ld.p=true;er.p="";render()},function(e){er.p=e.code;render()})};
})();
