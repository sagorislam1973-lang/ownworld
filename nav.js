/* ===== নোটিফিকেশনে চাপলে ঠিক জায়গায় যাওয়া + 🤝 হাত ধরো (সামনে চলে আসা পর্দা) =====
   • GO("tab/sub") বা GO({tab,sub,text}): ট্যাব খোলে, দরকারে ভেতরের চিপে যায়, কার্ডে স্ক্রল করে হালকা জ্বলে ওঠে।
   • একই GO ব্যবহার হয়: অ্যাপের ভেতরের টোস্ট, 🔔 তালিকা, ফোনের নোটিফিকেশন (sw.js → postMessage / #go=), ntfy পুশের লিংক।
   • logEv-এ sub না থাকলে লেখা দেখে নিজে ঠিক করে নেয়, তাই পুরোনো কলগুলো বদলাতে হয়নি।
   • হাত ধরো: ছেলের/মেয়ের হাত, আঙুল জড়ানো, ফিতা ও রক্তলাল হৃদয় ভরে ওঠা (নিচের দৃশ্য)।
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
  hot:"td",nw:"home",hold:"home",loc:"home",night:"home",note:"home",voice:"home",q:"home"};
 var INFER=[[/ভাবছে/,"nw"],[/তপ্ত/,"hot"],[/ছুঁয়ে আছে|আঙুলে/,"hold"],[/স্ট্যাটাস|মুড|প্রোফাইল ছবি/,"nw"],[/লোকেশন/,"loc"],[/শুভরাত্রি/,"night"],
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
   if(sub==="hot"){if(window.HOT)HOT.open();return}
   if(sub==="letters"){var l=$("ltb");if(l)l.click();return}
   if(CHIP[sub]){chip(CHIP[sub][0],CHIP[sub][1]);window.scrollTo(0,0);return}
   if(SPOT[sub])spot(SPOT[sub]);else window.scrollTo(0,0)},tab==="home"?180:240)};

 /* logEv-এ গন্তব্য নিজে নিজে ঠিক করা */
 var _le=window.logEv;
 if(typeof _le==="function")window.logEv=function(text,tab,sub){sub=sub||infer(text)||"";if(SUBTAB[sub])tab=SUBTAB[sub];else if(tab==="memories")tab="mem";return _le(text,tab,sub)};

 /* ফোনের নোটিফিকেশন (sw.js) ও লিংক (#go=) থেকে আসা */
 if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&e.data.go)setTimeout(function(){GO(e.data.go)},150)});
 try{var m=/[#&]go=([^&]+)/.exec(location.hash);if(m){var g=decodeURIComponent(m[1]);setTimeout(function(){GO(g)},1700);history.replaceState(null,"",location.pathname+location.search)}}catch(e){}

 /* ---------- হাত ধরোর দৃশ্য (SVG) ---------- */
 var HEART="M0,38 C-46,6 -62,-14 -62,-34 C-62,-52 -48,-64 -32,-64 C-18,-64 -6,-56 0,-44 C6,-56 18,-64 32,-64 C48,-64 62,-52 62,-34 C62,-14 46,6 0,38Z";

 var PAL={M:{a:"#e9b08a",b:"#cf8f68",ed:"#8f5a3c",s1:"#41539c",s2:"#27336a",cf:"#f1f4fb"},F:{a:"#fde3d2",b:"#f3c3a9",ed:"#cf9577",s1:"#ffa9c4",s2:"#f2759f",cf:"#fff4f8"}};
 function grads(id){
  function lg(n,c1,c2){return '<linearGradient id="'+n+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>'}
  return lg("kM",PAL.M.a,PAL.M.b)+lg("kF",PAL.F.a,PAL.F.b)+lg("sM",PAL.M.s1,PAL.M.s2)+lg("sF",PAL.F.s1,PAL.F.s2)}
 /* হাত বাড়ানো: কব্জি x=0, আঙুল ডানে */
 function arm(g,id){
  var M=g==="M",c=PAL[g],h=M?21:17,sh=M?33:28,o="";
  o+='<path d="M-62,'+(-h)+' L4,'+(-h+4)+' L4,'+(h-4)+' L-62,'+h+'Z" fill="url(#k'+g+id+')" stroke="'+c.ed+'" stroke-width="2" stroke-linejoin="round"/>';
  o+='<rect x="-260" y="'+(-sh)+'" width="188" height="'+(2*sh)+'" rx="14" fill="url(#s'+g+id+')"/><rect x="-74" y="'+(-sh-1)+'" width="16" height="'+(2*sh+2)+'" rx="6" fill="'+c.cf+'"/>';
  o+='<path d="M-240,'+(-sh+8)+' H-90" stroke="#fff" stroke-opacity=".18" stroke-width="5" stroke-linecap="round"/>';
  o+=M?'<rect x="-52" y="-25" width="24" height="50" rx="6" fill="#1b2133"/><rect x="-49" y="-14" width="18" height="28" rx="7" fill="#0e1424" stroke="#a9bcff" stroke-width="2"/><rect x="-45" y="-9" width="10" height="18" rx="4" fill="#a9bcff" opacity=".85"/>'
      :'<rect x="-52" y="-20" width="8" height="40" rx="4" fill="#ffc94d"/><rect x="-40" y="-20" width="8" height="40" rx="4" fill="#ffdc84"/><path d="M-30,18 q-4,8 0,12 q4,-4 0,-12z" fill="#ff5d8f"/>';
  return o}
 function reach(g,id){
  var M=g==="M",c=PAL[g],k='url(#k'+g+id+')',o='<g class="rh"><g class="bob">';
  o+='<path d="M-2,-19 C16,-24 40,-24 56,-22 L86,-21 C99,-20 104,-12 102,-3 C100,7 94,13 83,15 L52,19 C32,23 12,22 -2,19Z" fill="'+k+'" stroke="'+c.ed+'" stroke-width="2" stroke-linejoin="round"/>';
  o+='<path d="M60,-10 C72,-9 88,-10 98,-8 M58,0 C72,1 88,0 100,2 M58,9 C70,10 84,10 92,10" fill="none" stroke="'+c.ed+'" stroke-width="1.7" stroke-linecap="round" opacity=".75"/>';
  o+='<path d="M10,-21 C30,-22 44,-22 54,-20" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>';
  o+='<g class="th"><path d="M24,-21 C28,-42 44,-58 64,-60 C74,-61 76,-52 69,-48 C58,-44 52,-34 50,-22Z" fill="'+k+'" stroke="'+c.ed+'" stroke-width="2" stroke-linejoin="round"/>'+(M?'':'<ellipse cx="68" cy="-54" rx="3.4" ry="2.6" transform="rotate(-25 68 -54)" fill="#ff7aa5"/>')+'</g>';
  if(!M)o+='<ellipse cx="95" cy="-13" rx="3.6" ry="2.8" fill="#ff7aa5"/><ellipse cx="97" cy="-3" rx="3.6" ry="2.8" fill="#ff7aa5"/><ellipse cx="90" cy="9" rx="3.4" ry="2.6" fill="#ff7aa5"/>';
  return o+'</g></g>'}
 /* হ্যান্ডসেক: মাঝে জড়ানো হাত (কেন্দ্র 0,0) */
 function clasp(id){
  var M=PAL.M,F=PAL.F,o='<g class="cl">';
  /* মেয়ের হাত নিচে (ডান থেকে) */
  o+='<path d="M-34,-22 C-10,-32 44,-32 70,-24 C86,-18 88,2 80,14 C70,26 40,28 8,28 C-14,28 -30,22 -34,12Z" fill="url(#kF'+id+')" stroke="'+F.ed+'" stroke-width="2" stroke-linejoin="round"/>';
  /* মেয়ের আঙুল ছেলের হাতের নিচ দিয়ে ঘুরে */
  [[-6,20,-12,50],[-18,20,-25,48],[-30,18,-38,44],[-41,16,-50,38]].forEach(function(p){
   o+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'" stroke="'+F.ed+'" stroke-width="15" stroke-linecap="round"/><line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'" stroke="#f6cdb6" stroke-width="12" stroke-linecap="round"/>'});
  /* ছেলের হাত ওপরে (বাঁ থেকে) */
  o+='<path d="M-84,-28 C-54,-36 -8,-36 22,-30 C44,-26 52,-12 48,4 C44,22 24,30 -6,30 C-36,30 -66,30 -84,26Z" fill="url(#kM'+id+')" stroke="'+M.ed+'" stroke-width="2" stroke-linejoin="round"/>';
  o+='<path d="M-60,-27 C-36,-32 -6,-32 18,-27" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3.5" stroke-linecap="round"/>';
  /* ছেলের আঙুল মেয়ের হাত জড়িয়ে */
  [[14,14,26,46],[26,8,40,42],[37,1,52,34],[44,-6,60,24]].forEach(function(p){
   o+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'" stroke="'+M.ed+'" stroke-width="16" stroke-linecap="round"/><line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[2]+'" y2="'+p[3]+'" stroke="#dc9c76" stroke-width="13" stroke-linecap="round"/>'});
  /* ছেলের বুড়ো আঙুল ওপর দিয়ে */
  o+='<path d="M-8,-27 C10,-40 40,-44 62,-34 C70,-30 68,-20 60,-20 C42,-22 22,-18 6,-12Z" fill="url(#kM'+id+')" stroke="'+M.ed+'" stroke-width="2" stroke-linejoin="round"/>';
  return o+'</g>'}
 function hands(id){
  return '<g class="hsk"><g transform="translate(160 188)">'+
   '<g class="mv M"><g transform="scale(.84)">'+arm("M",id)+reach("M",id)+'</g></g>'+
   '<g class="mv F"><g transform="scale(-.78 .78)">'+arm("F",id)+reach("F",id)+'</g></g>'+
   clasp(id)+'</g></g>'}

 var UID=0,scenes=[];
 function scene(host){
  var id=++UID,w='<path d="M-200 0 Q-175 -9 -150 0 T-100 0 T-50 0 T0 0 T50 0 T100 0 T150 0 T200 0 V130 H-200Z"';
  host.innerHTML='<div class="hsc" aria-hidden="true"><svg viewBox="-24 0 368 270" preserveAspectRatio="xMidYMid meet">'+
   '<defs>'+grads(id)+'<clipPath id="hc'+id+'"><path d="'+HEART+'"/></clipPath>'+
   '<linearGradient id="hr'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5470"/><stop offset=".55" stop-color="#d1102f"/><stop offset="1" stop-color="#78091f"/></linearGradient>'+
   '<linearGradient id="hb'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8fb1"/><stop offset="1" stop-color="#e0243f"/></linearGradient>'+
   '<radialGradient id="hg'+id+'"><stop offset="0" stop-color="#ff5d8f" stop-opacity=".75"/><stop offset="1" stop-color="#ff5d8f" stop-opacity="0"/></radialGradient></defs>'+
   '<circle class="aura" cx="160" cy="188" r="96" fill="url(#hg'+id+')"/>'+
   '<g class="rib" fill="none" stroke-linecap="round"><path class="rb" pathLength="100" d="M160 172 C92 168 228 146 160 118" stroke="url(#hb'+id+')" stroke-width="5"/><path class="rb" pathLength="100" d="M160 172 C228 168 92 146 160 118" stroke="url(#hb'+id+')" stroke-width="5"/>'+
   '<path class="rf" d="M160 172 C92 168 228 146 160 118" stroke="#fff" stroke-width="2"/><path class="rf r2" d="M160 172 C228 168 92 146 160 118" stroke="#fff" stroke-width="2"/></g>'+
   '<g transform="translate(160 78)"><g class="hb"><path class="hgl" d="'+HEART+'" fill="none" stroke="#ff2f55" stroke-width="9"/><path class="hbg" d="'+HEART+'"/>'+
   '<g clip-path="url(#hc'+id+')"><g class="liq">'+w+' class="lw1" fill="#ff7a93" opacity=".55"/>'+w+' class="lw2" fill="url(#hr'+id+')"/>'+
   '<circle class="bub b1" cx="-20" cy="60" r="3"/><circle class="bub b2" cx="14" cy="70" r="2.4"/><circle class="bub b3" cx="30" cy="64" r="3.4"/></g></g>'+
   '<path class="hout" d="'+HEART+'" fill="none" stroke-width="3.5"/><path d="M-44,-46 C-52,-40 -54,-28 -50,-20" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/></g></g>'+
   hands(id)+
   '<g class="tw"><circle cx="96" cy="64" r="2.6"/><circle cx="226" cy="52" r="2"/><circle cx="256" cy="110" r="2.8"/><circle cx="70" cy="120" r="2.2"/><circle cx="160" cy="14" r="2.4"/></g>'+
   '</svg><div class="hsf"></div><div class="hsx"></div></div>';
  var root=host.firstChild,liq=root.querySelector(".liq"),cap=root.querySelector(".hsx"),fl=root.querySelector(".hsf"),k=0;
  function heart(sym,x0,y0,x1,y1,dur,sz){
   var e=document.createElement("span");e.textContent=sym;e.style.cssText="position:absolute;left:0;top:0;font-size:"+sz+"px;pointer-events:none;filter:drop-shadow(0 0 5px rgba(255,61,127,.7))";fl.appendChild(e);
   var W=fl.clientWidth||300,H=fl.clientHeight||250;
   var a=e.animate([{transform:"translate("+(x0*W)+"px,"+(y0*H)+"px) scale(.3)",opacity:0},{opacity:1,offset:.2},{transform:"translate("+(x1*W)+"px,"+(y1*H)+"px) scale(1.1)",opacity:0}],{duration:dur,easing:"ease-out"});
   a.onfinish=function(){e.remove()}}
  var S={host:host,
   set:function(s){
    var c="hsc"+(s.m?" m":"")+(s.f?" f":"")+(s.both?" both":"")+(s.done?" done":"");
    if(root.className!==c)root.className=c;
    liq.style.transform="translateY("+(48-124*s.prog)+"px)";
    var n=nm(),t;
    if(s.done)t="ভালোবাসায় পূর্ণ 💗 এবার হাত ছাড়তে পারো";
    else if(s.both)t="দুজনে হাত ধরে আছো · ভালোবাসা "+bnum(Math.round(s.prog*100))+"%";
    else if(s.m||s.f)t=(s.m&&WHO==="sagor"||s.f&&WHO==="shima")?n+"র হাতের অপেক্ষায়…":n+" হাত বাড়িয়ে আছে, তুমিও ছোঁও";
    else t="আঙুল রাখো, ও টের পাবে";
    if(cap.textContent!==t)cap.textContent=t},
   love:function(){if(RM)return;k++;heart(["💗","💖","❤️","🌸"][k%4],.5+(Math.random()-.5)*.2,.72,.5+(Math.random()-.5)*.5,.34,1900+Math.random()*900,12+Math.random()*8)},
   burst:function(n){if(RM)return;for(var i=0;i<n;i++)(function(i){setTimeout(function(){heart(["💗","💖","❤️","✨","🌸"][i%5],.5,.3,.5+(Math.random()-.5)*1.1,.05+Math.random()*.5,1300+Math.random()*1000,14+Math.random()*12)},i*35)})(i)}};
  scenes.push(S);return S}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent=
 ".gohl{animation:gohl 2.2s ease-out}@keyframes gohl{0%{box-shadow:0 0 0 0 rgba(224,53,107,.7)}35%{box-shadow:0 0 0 8px rgba(224,53,107,.22),0 0 30px rgba(224,53,107,.5)}100%{box-shadow:0 0 0 0 rgba(224,53,107,0)}}"+
 "#tbn{display:none!important}"+
 /* দৃশ্য */
 ".hsc{position:absolute;inset:0;user-select:none;-webkit-user-select:none}.hsc svg{width:100%;height:100%;display:block;overflow:hidden}.hsf{position:absolute;inset:0;pointer-events:none;overflow:hidden}"+
 ".hsx{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:.78rem;font-weight:600;color:var(--ink);pointer-events:none;padding:0 10px;text-shadow:0 1px 10px rgba(224,53,107,.35)}"+
 ".hsc .mv{transition:transform 1.2s cubic-bezier(.2,1.3,.4,1),opacity .6s;opacity:.4}.hsc .mv.M{transform:translateX(-205px)}.hsc .mv.F{transform:translateX(205px)}"+
 ".hsc.m .mv.M{transform:translateX(-118px);opacity:1}.hsc.f .mv.F{transform:translateX(118px);opacity:1}.hsc.both .mv.M{transform:translateX(-50px);opacity:1}.hsc.both .mv.F{transform:translateX(50px);opacity:1}"+
 ".hsc .bob{animation:hbob 2.4s ease-in-out infinite}@keyframes hbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}"+
 ".hsc .th{transform-box:fill-box;transform-origin:30% 100%}.hsc.m:not(.both) .mv.M .th,.hsc.f:not(.both) .mv.F .th{animation:hth .9s ease-in-out infinite alternate}@keyframes hth{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}"+
 ".hsc .rh{transition:opacity .25s}.hsc.both .rh{opacity:0;transition-delay:.8s}"+
 ".hsc .cl{opacity:0;transform:scale(.6);transform-box:fill-box;transform-origin:center;transition:opacity .2s,transform .2s}.hsc.both .cl{opacity:1;transform:scale(1);transition:opacity .25s .8s,transform .55s cubic-bezier(.2,1.7,.4,1) .8s}"+
 ".hsc .hsk{transform-box:view-box;transform-origin:160px 188px}.hsc.both .hsk{animation:hshk 1.5s ease-in-out .95s 1}@keyframes hshk{0%{transform:translateY(0) rotate(0)}18%{transform:translateY(-9px) rotate(-2.2deg)}36%{transform:translateY(6px) rotate(1.8deg)}54%{transform:translateY(-7px) rotate(-1.6deg)}72%{transform:translateY(4px) rotate(1deg)}100%{transform:translateY(0) rotate(0)}}"+
 ".hsc .aura{opacity:.15;transition:opacity .8s;transform-box:fill-box;transform-origin:center}.hsc.m .aura,.hsc.f .aura{opacity:.4}.hsc.both .aura{opacity:1;animation:hau 1.3s ease-in-out infinite}@keyframes hau{0%,100%{transform:scale(.9)}50%{transform:scale(1.12)}}"+
 ".hsc .hout{stroke:#ff8fb1;stroke-dasharray:5 7;opacity:.75;animation:hda 8s linear infinite}@keyframes hda{to{stroke-dashoffset:-96}}"+
 ".hsc .hbg{fill:rgba(255,143,177,.1)}.hsc .hgl{opacity:0;filter:blur(6px);transition:opacity .8s}.hsc.both .hgl{opacity:.55}"+
 ".hsc.both .hout,.hsc.done .hout{stroke:#ff4d6d;stroke-dasharray:none;opacity:1;animation:none}"+
 ".hsc .liq{transition:transform .3s linear}.hsc .lw1{animation:hlw 2.2s linear infinite}.hsc .lw2{animation:hlw 3.4s linear infinite reverse}@keyframes hlw{to{transform:translateX(-100px)}}"+
 ".hsc .bub{fill:rgba(255,255,255,.55);animation:hbu 3s ease-in infinite}.hsc .b2{animation-duration:3.8s;animation-delay:.8s}.hsc .b3{animation-duration:4.4s;animation-delay:1.6s}@keyframes hbu{0%{transform:translateY(0);opacity:0}20%{opacity:.8}100%{transform:translateY(-120px);opacity:0}}"+
 ".hsc .hb{transform-box:fill-box;transform-origin:center}.hsc.done .hb{animation:hbt .75s ease-in-out infinite}@keyframes hbt{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}"+
 ".hsc .rb{stroke-dasharray:100;stroke-dashoffset:100;opacity:.95}.hsc.both .rb{stroke-dashoffset:0;transition:stroke-dashoffset 1.5s cubic-bezier(.3,.7,.3,1)}"+
 ".hsc .rf{stroke-dasharray:2 9;opacity:0;animation:hrf 1.1s linear infinite}.hsc .r2{animation-direction:reverse}.hsc.both .rf{opacity:.9;transition:opacity 1s 1.2s}@keyframes hrf{to{stroke-dashoffset:-11}}"+
 ".hsc .tw circle{fill:#fff;opacity:0}.hsc.both .tw circle,.hsc.done .tw circle{animation:htw 1.6s ease-in-out infinite}.hsc .tw circle:nth-child(2){animation-delay:.3s}.hsc .tw circle:nth-child(3){animation-delay:.7s}.hsc .tw circle:nth-child(4){animation-delay:1s}.hsc .tw circle:nth-child(5){animation-delay:1.3s}@keyframes htw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.5)}}"+
 /* হোম কার্ড */
 "#hp{height:auto!important;aspect-ratio:368/270;max-height:280px;border-radius:26px!important;border:1.5px solid var(--line)!important;background:radial-gradient(120% 90% at 50% 100%,rgba(224,53,107,.22),transparent 65%),linear-gradient(160deg,var(--glass),rgba(255,143,177,.12))!important;overflow:hidden!important;position:relative}"+
 "#hp:before{display:none!important}#hp>*:not(.hsw){display:none!important}#hn{display:none!important}"+
 /* সামনে-চলে-আসা পর্দা */
 "#hhov{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 16px) 18px calc(env(safe-area-inset-bottom,0px) + 16px);box-sizing:border-box;background:radial-gradient(90% 70% at 50% 40%,rgba(224,53,107,.45),rgba(34,8,23,.96) 72%);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);color:#fff;opacity:0;transition:opacity .5s}"+
 "#hhov.on{display:flex}#hhov.in{opacity:1}"+
 ".hhw{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:420px;transform:translateY(38px) scale(.93);transition:transform .8s cubic-bezier(.2,1.25,.4,1)}#hhov.in .hhw{transform:none}"+
 ".hhav{width:60px;height:60px;border-radius:50%;border:2.5px solid #ff8fb1;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:1.7rem;background:rgba(255,255,255,.12);animation:hhpl 1.8s ease-out infinite}.hhav img{width:100%;height:100%;object-fit:cover;display:block}"+
 "@keyframes hhpl{0%{box-shadow:0 0 0 0 rgba(255,143,177,.65)}100%{box-shadow:0 0 0 22px rgba(255,143,177,0)}}"+
 ".hht{font-size:1.25rem;font-weight:600;text-align:center;line-height:1.3;text-shadow:0 2px 18px rgba(224,53,107,.8)}"+
 ".hhp{position:relative;width:min(94vw,420px);aspect-ratio:368/270;border-radius:34px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:inset 0 0 44px rgba(255,143,177,.15),0 24px 60px -22px rgba(224,53,107,.8)}"+
 ".hhp .hsx{color:#fff;font-size:.86rem}"+
 ".hhx{margin-top:2px;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:8px 22px;font:inherit;font-size:.85rem;width:auto;box-shadow:none}"+
 "@media (prefers-reduced-motion:reduce){.hhav,.hsc *{animation:none!important}.hhw,.hsc .mv{transition:none}}";
 document.head.appendChild(st);

 /* ---------- হোম কার্ডে দৃশ্য ---------- */
 var hp=$("hp"),homeS=null;
 if(hp){var hw=document.createElement("div");hw.className="hsw";hw.style.cssText="position:absolute;inset:0";hp.appendChild(hw);homeS=scene(hw)}

 /* ---------- সামনে-চলে-আসা পর্দা ---------- */
 var ov=document.createElement("div");ov.id="hhov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","হাত ধরো");
 ov.innerHTML='<div class="hhw"><div class="hhav" id="hhav">💗</div><div class="hht" id="hht"></div><div class="hhp" id="hhp"></div><button class="hhx" id="hhx">পরে</button></div>';
 document.body.appendChild(ov);
 var pad=$("hhp"),ovS=scene(pad),hhT=$("hht"),shown=false,dismissed=false,leaveT=0,lastMv=0;
 function nm(){return(typeof PN!=="undefined"&&typeof PW!=="undefined"&&PN[PW])?PN[PW]:"ও"}
 function bnum(n){return typeof bn==="function"?bn(n):String(n)}
 function pos(e){var r=pad.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]}
 function vib(p){try{if(navigator.vibrate&&!document.hidden)navigator.vibrate(p)}catch(e){}}
 function avatar(){var im=document.querySelector("#avPt img"),a=$("hhav");a.innerHTML="";if(im&&im.src){var i=document.createElement("img");i.src=im.src;i.alt="";a.appendChild(i)}else a.textContent="💗"}
 function show(){avatar();ov.classList.add("on");void ov.offsetWidth;ov.classList.add("in");shown=true;vib([60,50,60])}
 function hide(){ov.classList.remove("in");shown=false;setTimeout(function(){if(!shown)ov.classList.remove("on")},520)}

 pad.addEventListener("pointerdown",function(e){
  e.preventDefault();if(!window.DB||myH)return;
  var p=pos(e);myX=p[0];myY=p[1];myH=true;setHold(Date.now());
  hT=setInterval(function(){setHold(Date.now())},1000);
  try{pad.setPointerCapture(e.pointerId)}catch(x){}vib(20)});
 pad.addEventListener("pointermove",function(e){
  if(!myH)return;var p=pos(e);myX=p[0];myY=p[1];var n=Date.now();if(n-lastMv>300){lastMv=n;setHold(n)}});
 ["pointerup","pointercancel","lostpointercapture"].forEach(function(v){pad.addEventListener(v,function(){stopH()})});
 pad.addEventListener("contextmenu",function(e){e.preventDefault()});
 $("hhx").onclick=function(){dismissed=true;stopH();hide()};

 /* ---------- অবস্থা: ভরার হিসাব, দৃশ্য আপডেট, পর্দা আসা-যাওয়া ---------- */
 var HS={prog:0,done:false,resetT:0,was:false,n:0};
 function tick(){
  if(!window.DB||!window.WHO)return;
  var ph=pHold(),mh=!!myH,both=ph&&mh;
  if(both){
   clearTimeout(HS.resetT);HS.resetT=0;
   if(!HS.done){HS.prog=Math.min(1,HS.prog+.1/12);
    if(HS.prog>=1){HS.done=true;vib([90,60,90,60,260]);scenes.forEach(function(s){s.burst(26)})}}
  }else if(HS.done){
   if(!HS.resetT)HS.resetT=setTimeout(function(){HS.done=false;HS.prog=0;HS.resetT=0},2500)
  }else HS.prog=Math.max(0,HS.prog-.1/30);
  if(both&&!HS.was)scenes.forEach(function(s){s.burst(10)});
  HS.was=both;
  var sag=WHO==="sagor"?mh:ph,shi=WHO==="shima"?mh:ph;
  scenes.forEach(function(s){s.set({m:sag,f:shi,both:both,prog:HS.prog,done:HS.done})});
  if(both&&!document.hidden&&(++HS.n%5===0))scenes.forEach(function(s){if(s.host.offsetParent!==null)s.love()});
  if(shown)hhT.textContent=HS.done?"ভালোবাসায় পূর্ণ 💗":both?"দুজনে হাত ধরে আছো":ph?nm()+" তোমার হাত ধরেছে":mh?"হাত বাড়িয়ে আছো…":nm()+" হাত ছেড়ে দিয়েছে";
  /* ও ধরলে নিজে সামনে আসে; ও ছাড়লে একটু পরে মিলিয়ে যায় (আমি ধরে থাকলে থাকে) */
  if(!ph)dismissed=false;
  if(!shown){if(ph&&!myH&&!dismissed&&!document.hidden)show();return}
  if(!ph&&!mh){if(!leaveT)leaveT=setTimeout(function(){leaveT=0;if(!pHold()&&!myH)hide()},1700)}
  else if(leaveT){clearTimeout(leaveT);leaveT=0}}
 setInterval(tick,100);tick();
 document.addEventListener("visibilitychange",function(){if(document.hidden&&shown&&!myH)hide()});
})();
