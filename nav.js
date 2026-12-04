/* ===== নোটিফিকেশনে চাপলে ঠিক জায়গায় যাওয়া + 🤝 হাত ধরো (সামনে চলে আসা পর্দা) =====
   • GO("tab/sub") বা GO({tab,sub,text}): ট্যাব খোলে, দরকারে ভেতরের চিপে যায়, কার্ডে স্ক্রল করে হালকা জ্বলে ওঠে।
   • একই GO ব্যবহার হয়: অ্যাপের ভেতরের টোস্ট, 🔔 তালিকা, ফোনের নোটিফিকেশন (sw.js → postMessage / #go=), ntfy পুশের লিংক।
   • logEv-এ sub না থাকলে লেখা দেখে নিজে ঠিক করে নেয়, তাই পুরোনো কলগুলো বদলাতে হয়নি।
   • হাত ধরো: ও আঙুল রাখলে যেকোনো ট্যাবে পুরো পর্দার সুন্দর ওভারলে আসে, সেখানেই ছোঁয়া যায়।
     ডেটা আগের মতোই meta/touch_{who}, আলাদা কিছু লাগে না। */
(function(){
 function $(i){return document.getElementById(i)}
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

 /* ---------- গন্তব্য ---------- */
 var CHIP={puzzle:["gm",/পাজল/],story:["gm",/গল্প/],xo:["gm",/X-O/],music:["gm",/গান/],match:["gm",/মিল/],memg:["gm",/অনুমান/],quiz:["gm",/কুইজ/],
  bottle:["mm",/বোতলে/],lantern:["mm",/ফানুস/],diary:["mm",/ডায়েরি/],album:["mm",/অ্যালবাম/],journey:["mm",/যাত্রা/],bd:["mm",/বাংলাদেশ/]};
 var SPOT={nw:"#nw",hold:"#hp",loc:"#loccard",night:"#nhb",note:"#nbl",voice:"#vrec",q:"#dq"};
 var SUBTAB={puzzle:"games",story:"games",xo:"games",music:"games",match:"games",memg:"games",quiz:"games",
  bottle:"mem",lantern:"mem",diary:"mem",album:"mem",journey:"mem",bd:"mem",letters:"mem",
  nw:"home",hold:"home",loc:"home",night:"home",note:"home",voice:"home",q:"home"};
 var INFER=[[/ভাবছে/,"nw"],[/ছুঁয়ে আছে|আঙুলে/,"hold"],[/স্ট্যাটাস|মুড|প্রোফাইল ছবি/,"nw"],[/লোকেশন/,"loc"],[/শুভরাত্রি/,"night"],
  [/বোতলের চিঠি/,"bottle"],[/ফানুস/,"lantern"],[/ডায়েরি/,"diary"],[/অ্যালবাম/,"album"],[/যাত্রা/,"journey"],[/ঘোরা জেলা/,"bd"],
  [/পাজল/,"puzzle"],[/গল্প/,"story"],[/X-O/,"xo"],[/গান/,"music"],[/মিল খোঁজা/,"match"],[/অনুমান/,"memg"],[/কুইজ/,"quiz"],
  [/চিঠি/,"letters"],[/নোট/,"note"],[/ভয়েস/,"voice"],[/প্রশ্নের উত্তর/,"q"]];
 function infer(t){t=t||"";for(var i=0;i<INFER.length;i++)if(INFER[i][0].test(t))return INFER[i][1];return ""}

 function chip(box,re){var b=$(box);if(!b)return false;var ok=false;[].forEach.call(b.children,function(c){if(!ok&&re.test(c.textContent)){c.click();ok=true}});return ok}
 function spot(sel){
  var e=document.querySelector(sel);if(!e)return;
  if(sel==="#nhb"||sel==="#vrec"||sel==="#nbl"||sel==="#hp"||sel==="#dq"){var c=e.closest(".card");if(c)e=c}
  try{e.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"})}catch(x){e.scrollIntoView()}
  e.classList.remove("gohl");void e.offsetWidth;e.classList.add("gohl");setTimeout(function(){e.classList.remove("gohl")},2300)}

 window.GO=function(x){
  var tab,sub;
  if(typeof x==="string"){var a=x.split("/");tab=a[0];sub=a[1]||""}
  else{x=x||{};tab=x.tab||"home";sub=x.sub||"";if(!sub&&x.text)sub=infer(x.text)}
  if(tab==="memories")tab="mem";
  if(SUBTAB[sub])tab=SUBTAB[sub];
  var ev=$("evx");if($("act")&&$("act").style.display==="flex"&&ev)ev.click();
  if(tab==="chat"){var cb=$("chatb");if(cb)cb.click();return}
  var cx=$("chx");if($("chatov")&&$("chatov").style.display==="flex"&&cx)cx.click();
  var nb=document.querySelector('nav button[data-t="'+tab+'"]');if(nb)nb.click();
  setTimeout(function(){
   if(sub==="letters"){var l=$("ltb");if(l)l.click();return}
   if(CHIP[sub]){chip(CHIP[sub][0],CHIP[sub][1]);window.scrollTo(0,0);return}
   if(SPOT[sub])spot(SPOT[sub]);else window.scrollTo(0,0)},tab==="home"?180:240)};

 /* logEv-এ গন্তব্য নিজে নিজে ঠিক করা */
 var _le=window.logEv;
 if(typeof _le==="function")window.logEv=function(text,tab,sub){sub=sub||infer(text)||"";if(SUBTAB[sub])tab=SUBTAB[sub];else if(tab==="memories")tab="mem";return _le(text,tab,sub)};

 /* ফোনের নোটিফিকেশন (sw.js) ও লিংক (#go=) থেকে আসা */
 if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&e.data.go)setTimeout(function(){GO(e.data.go)},150)});
 try{var m=/[#&]go=([^&]+)/.exec(location.hash);if(m){var g=decodeURIComponent(m[1]);setTimeout(function(){GO(g)},1700);history.replaceState(null,"",location.pathname+location.search)}}catch(e){}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent=
 ".gohl{animation:gohl 2.2s ease-out}@keyframes gohl{0%{box-shadow:0 0 0 0 rgba(224,53,107,.7)}35%{box-shadow:0 0 0 8px rgba(224,53,107,.22),0 0 30px rgba(224,53,107,.5)}100%{box-shadow:0 0 0 0 rgba(224,53,107,0)}}"+
 "#tbn{display:none!important}"+
 /* হোমের কার্ড */
 "#hp{height:132px!important;border-radius:26px!important;border:1.5px solid var(--line)!important;background:radial-gradient(120% 150% at 50% 130%,rgba(224,53,107,.30),transparent 62%),linear-gradient(120deg,var(--glass),rgba(255,143,177,.16))!important;overflow:hidden!important}"+
 "#hp:before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,143,177,.38) 1px,transparent 1.4px);background-size:14px 14px;opacity:.5;pointer-events:none}"+
 "#hp .hpa{width:54px!important;height:54px!important;margin-top:-27px!important;border-width:2.5px!important;transition:box-shadow .4s}#hp .a1{left:16px!important}#hp .a2{right:16px!important}"+
 "#hp.me .a1{box-shadow:0 0 0 5px rgba(255,143,177,.3),0 0 22px var(--rose2)}#hp.pt .a2,#hp.both .a2{box-shadow:0 0 0 5px rgba(224,53,107,.28),0 0 22px var(--rose)}#hp.both .a1{box-shadow:0 0 0 5px rgba(255,143,177,.3),0 0 22px var(--rose2)}"+
 "#hp .hpt{left:82px!important;right:82px!important}#hp .hpl{left:82px!important}#hp .hpr{right:82px!important}#hp.me .hpl,#hp.both .hpl{width:calc(50% - 82px)!important}#hp.pt .hpr,#hp.both .hpr{width:calc(50% - 82px)!important}"+
 "#hpi{font-size:2rem!important;z-index:2;filter:drop-shadow(0 0 8px rgba(224,53,107,.5))}#hp .hps{bottom:8px!important;font-size:.66rem!important}"+
 "#hp .hrg{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}#hp .hrg b{position:absolute;left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;border:2px solid var(--rose2);opacity:0}"+
 "#hp.me .hrg b,#hp.pt .hrg b,#hp.both .hrg b{animation:hrg 2.4s ease-out infinite}#hp .hrg b:nth-child(2){animation-delay:.8s!important}#hp .hrg b:nth-child(3){animation-delay:1.6s!important}"+
 "@keyframes hrg{0%{transform:scale(.4);opacity:.7}100%{transform:scale(3.4);opacity:0}}"+
 "#hn{font-size:.78rem!important;font-weight:600;color:var(--ink);transition:color .3s}"+
 /* সামনে-চলে-আসা পর্দা */
 "#hhov{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 16px) 20px calc(env(safe-area-inset-bottom,0px) + 16px);box-sizing:border-box;background:radial-gradient(90% 70% at 50% 38%,rgba(224,53,107,.45),rgba(34,8,23,.95) 72%);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);color:#fff;opacity:0;transition:opacity .5s}"+
 "#hhov.on{display:flex}#hhov.in{opacity:1}"+
 ".hhw{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;max-width:340px;transform:translateY(38px) scale(.93);transition:transform .8s cubic-bezier(.2,1.25,.4,1)}#hhov.in .hhw{transform:none}"+
 ".hhav{position:relative;width:66px;height:66px;border-radius:50%;border:2.5px solid #ff8fb1;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:1.9rem;background:rgba(255,255,255,.12);animation:hhpl 1.8s ease-out infinite}.hhav img{width:100%;height:100%;object-fit:cover;display:block}"+
 "@keyframes hhpl{0%{box-shadow:0 0 0 0 rgba(255,143,177,.65)}100%{box-shadow:0 0 0 24px rgba(255,143,177,0)}}"+
 ".hht{font-size:1.3rem;font-weight:600;text-align:center;line-height:1.3;text-shadow:0 2px 18px rgba(224,53,107,.8)}.hhs{font-size:.82rem;opacity:.82;text-align:center;min-height:1.3em}"+
 ".hhp{position:relative;width:min(78vw,300px);aspect-ratio:1;border-radius:46px;border:1.5px solid rgba(255,255,255,.24);background:rgba(255,255,255,.07);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:inset 0 0 44px rgba(255,143,177,.18),0 24px 60px -22px rgba(224,53,107,.8);transition:box-shadow .6s,background .6s}"+
 ".hhp:before{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,200,220,.4) 1px,transparent 1.4px);background-size:16px 16px;opacity:.5}"+
 ".hhp.both{background:radial-gradient(circle at 50% 50%,rgba(255,111,156,.55),rgba(224,53,107,.12) 70%);box-shadow:inset 0 0 60px rgba(255,143,177,.4),0 0 70px rgba(224,53,107,.75)}"+
 ".hhr{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}.hhr i{position:absolute;left:-44px;top:-44px;width:88px;height:88px;border-radius:50%;border:2px solid rgba(255,176,201,.9);opacity:0}"+
 ".hhp.me .hhr i,.hhp.pt .hhr i,.hhp.both .hhr i{animation:hhrg 2.6s ease-out infinite}.hhr i:nth-child(2){animation-delay:.85s!important}.hhr i:nth-child(3){animation-delay:1.7s!important}"+
 ".hhp.both .hhr i{animation-duration:1.5s}@keyframes hhrg{0%{transform:scale(.4);opacity:.8}100%{transform:scale(3.6);opacity:0}}"+
 ".hhc{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.6rem;pointer-events:none;z-index:2;opacity:.85;animation:hhcue 2s ease-in-out infinite}"+
 ".hhp.both .hhc{font-size:4.6rem;opacity:1;animation:hhbeat .9s ease-in-out infinite;filter:drop-shadow(0 0 22px rgba(255,61,127,.9))}"+
 "@keyframes hhcue{0%,100%{transform:scale(.92)}50%{transform:scale(1.1)}}@keyframes hhbeat{0%,100%{transform:scale(1)}50%{transform:scale(1.22)}}"+
 ".hho{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;pointer-events:none;opacity:0;transition:left .18s linear,top .18s linear,opacity .35s;z-index:1}"+
 ".hhp.both .hho{transition:left .9s cubic-bezier(.3,1.2,.4,1),top .9s cubic-bezier(.3,1.2,.4,1),opacity .35s}"+
 ".hho.pt{background:radial-gradient(circle,#fff 0,rgba(255,111,156,.95) 26%,rgba(224,53,107,0) 70%);animation:hhb 1.6s ease-in-out infinite}.hho.me{background:radial-gradient(circle,#fff 0,rgba(255,190,210,.95) 26%,rgba(255,143,177,0) 70%)}.hho.on{opacity:1}"+
 "@keyframes hhb{0%,100%{transform:scale(.88)}50%{transform:scale(1.14)}}"+
 ".hhx{margin-top:4px;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 22px;font:inherit;font-size:.85rem;width:auto;box-shadow:none}"+
 "@media (prefers-reduced-motion:reduce){.hhav,.hhc,.hho.pt,#hp .hrg b,.hhr i{animation:none!important}.hhw{transition:none}}";
 document.head.appendChild(st);

 /* ---------- হোম কার্ড: ঢেউ ও হৃদয় ওড়া ---------- */
 var hp=$("hp");
 if(hp){
  hp.insertAdjacentHTML("beforeend",'<span class="hrg"><b></b><b></b><b></b></span>');
  var wasBoth=false;
  new MutationObserver(function(){
   var both=hp.classList.contains("both");
   if(both&&!wasBoth&&!RM)for(var i=0;i<10;i++){(function(){
    var s=document.createElement("span");s.textContent=["💗","💖","✨"][i%3];s.style.cssText="position:absolute;left:50%;bottom:20px;font-size:14px;pointer-events:none;z-index:5";hp.appendChild(s);
    var dx=(Math.random()-.5)*150,dy=60+Math.random()*60;
    var an=s.animate([{transform:"translate(-50%,0) scale(.4)",opacity:1},{transform:"translate(calc(-50% + "+dx+"px),-"+dy+"px) scale(1.1)",opacity:0}],{duration:1100+Math.random()*700,easing:"ease-out"});an.onfinish=function(){s.remove()}})()}
   wasBoth=both}).observe(hp,{attributes:true,attributeFilter:["class"]});
 }

 /* ---------- সামনে-চলে-আসা হাত ধরার পর্দা ---------- */
 var ov=document.createElement("div");ov.id="hhov";ov.setAttribute("role","dialog");ov.setAttribute("aria-live","polite");ov.setAttribute("aria-label","হাত ধরো");
 ov.innerHTML='<div class="hhw"><div class="hhav" id="hhav">💗</div><div class="hht" id="hht"></div><div class="hhs" id="hhs"></div>'+
  '<div class="hhp" id="hhp"><span class="hhr"><i></i><i></i><i></i></span><b class="hhc" id="hhc">🤍</b><i class="hho pt" id="hhpt"></i><i class="hho me" id="hhme"></i></div>'+
  '<button class="hhx" id="hhx">পরে</button></div>';
 document.body.appendChild(ov);
 var pad=$("hhp"),oPt=$("hhpt"),oMe=$("hhme"),hhT=$("hht"),hhS=$("hhs"),hhC=$("hhc"),loop=0,shown=false,dismissed=false,leaveT=0,t0=0,lastMv=0,hb=0;
 function nm(){return(typeof PN!=="undefined"&&typeof PW!=="undefined"&&PN[PW])?PN[PW]:"ও"}
 function bnum(n){return typeof bn==="function"?bn(n):String(n)}
 function pos(e){var r=pad.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]}
 function vib(p){try{if(navigator.vibrate&&!document.hidden)navigator.vibrate(p)}catch(e){}}
 function avatar(){var im=document.querySelector("#avPt img"),a=$("hhav");a.innerHTML="";if(im&&im.src){var i=document.createElement("img");i.src=im.src;i.alt="";a.appendChild(i)}else a.textContent="💗"}

 function draw(){
  var ph=pHold(),mh=!!myH,both=ph&&mh;
  pad.className="hhp"+(both?" both":mh?" me":ph?" pt":"");
  oPt.classList.toggle("on",ph);oMe.classList.toggle("on",mh);
  if(both){oPt.style.left="40%";oPt.style.top="50%";oMe.style.left="60%";oMe.style.top="50%"}
  else{oPt.style.left=(px*100)+"%";oPt.style.top=(py*100)+"%";oMe.style.left=(myX*100)+"%";oMe.style.top=(myY*100)+"%"}
  hhC.textContent=both?"💗":"🤍";
  if(both&&!t0){t0=Date.now();clearInterval(hb);hb=setInterval(function(){vib([40,110,40])},1300)}
  if(!both&&t0){t0=0;clearInterval(hb)}
  hhT.textContent=both?"দুজনে হাত ধরে আছো":ph?nm()+" তোমার হাত ধরেছে":mh?"ও ছেড়ে দিয়েছে, তবু তুমি আছো":nm()+" হাত ছেড়ে দিয়েছে";
  hhS.textContent=both?"একসাথে "+bnum(Math.round((Date.now()-t0)/1000))+" সেকেন্ড 💗":ph?"আঙুল রাখো, ওকে ছুঁয়ে দাও":mh?"আবার এলে এখানেই পাবে":"আবার এলে জানাব"}
 function show(){
  avatar();ov.classList.add("on");void ov.offsetWidth;ov.classList.add("in");shown=true;vib([60,50,60]);
  clearInterval(loop);loop=setInterval(draw,120);draw()}
 function hide(){
  ov.classList.remove("in");shown=false;clearInterval(loop);clearInterval(hb);t0=0;
  setTimeout(function(){if(!shown)ov.classList.remove("on")},520)}

 pad.addEventListener("pointerdown",function(e){
  e.preventDefault();if(!window.DB||myH)return;
  var p=pos(e);myX=p[0];myY=p[1];myH=true;setHold(Date.now());
  hT=setInterval(function(){setHold(Date.now())},1000);
  try{pad.setPointerCapture(e.pointerId)}catch(x){}
  vib(20);draw()});
 pad.addEventListener("pointermove",function(e){
  if(!myH)return;var p=pos(e);myX=p[0];myY=p[1];
  var n=Date.now();if(n-lastMv>300){lastMv=n;setHold(n)}draw()});
 ["pointerup","pointercancel","lostpointercapture"].forEach(function(v){pad.addEventListener(v,function(){stopH();draw()})});
 pad.addEventListener("contextmenu",function(e){e.preventDefault()});
 $("hhx").onclick=function(){dismissed=true;stopH();hide()};

 /* ও ধরলে নিজে নিজে সামনে আসে; ও ছাড়লে একটু পরে মিলিয়ে যায় (আমি ধরে থাকলে থাকে) */
 setInterval(function(){
  if(!window.DB||!window.WHO)return;
  var ph=pHold();if(!ph)dismissed=false;
  if(!shown){if(ph&&!myH&&!dismissed&&!document.hidden)show();return}
  if(!ph&&!myH){if(!leaveT)leaveT=setTimeout(function(){leaveT=0;if(!pHold()&&!myH)hide()},1700)}
  else if(leaveT){clearTimeout(leaveT);leaveT=0}
 },300);
 document.addEventListener("visibilitychange",function(){if(document.hidden&&shown&&!myH)hide()});
})();
