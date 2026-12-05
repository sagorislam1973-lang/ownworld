/* ===== ট্রুথ এন্ড ডেয়ার: তাসের ডেক, খামে পাঠানো, খাম খুলে উত্তর, পালা, কার্ডের ঝুলি =====
   ডেটা আগের মতোই: dares/{id} = {for,from,kind:"t"|"d",text,t,done,auto}
   নতুন ঐচ্ছিক ক্ষেত্র (গ্রহণকারী লেখে): ans:{x:"উত্তর",t,by,img?:"data:image/jpeg…"}, pass:true
   প্রিয় কার্ড: meta/tdfav_{who} = {ids:[…]} (লেখা না গেলে শুধু এই ফোনে থাকে)
   td2.js-এর কার্ডের তালিকা সম্পাদনা (📝) আর নিজের কার্ড বানানো আগের মতোই থাকে; তাদের পুরোনো কার্ড-পর্দা লুকানো। */
(function(){
 var tab=document.getElementById("td");if(!tab||!window.LV)return;
 function $(i){return document.getElementById(i)}
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 var BI={
 t:["আমাকে প্রথম দেখে কী মনে হয়েছিল?","আমার কোন কথাটা তুমি বারবার মনে করো?","আমার সাথে কোথায় বসে শুধু চুপচাপ সময় কাটাতে চাও?","আমার কোন ছবিটা তোমার সবচেয়ে প্রিয়, কেন?","দূরে থাকার সময় সবচেয়ে কঠিন মুহূর্ত কোনটা?","আমি কী করলে তোমার দিনটা সবচেয়ে সুন্দর হয়?","আমাদের নিয়ে তোমার প্রিয় গান কোনটা?","ছোটবেলার এমন কোন স্মৃতি আছে যা আমাকে বলোনি?","আমাকে কোন নামে ডাকতে তোমার সবচেয়ে ভালো লাগে?","পাঁচ বছর পর আমাদের কেমন দেখতে চাও?","আমার কোন অভ্যাসে তুমি অবাক হয়েছো?","কখনো আমাকে নিয়ে স্বপ্ন দেখেছো? কী দেখেছিলে?","পরের দেখায় প্রথম কী বলবে ভেবে রেখেছো?","তোমার এমন কোন ভয় আছে যা আমাকে বলোনি?","আমার সাথে কাটানো সবচেয়ে হাসির ঘটনা কোনটা?","কখন নিজেকে আমার সবচেয়ে কাছের মনে করো?","আমাকে নিয়ে তোমার প্রিয় তিনটা শব্দ কী?","কোন দিনটা আবার ঠিক সেভাবেই বাঁচতে চাও?","আমাকে না বলা একটা ছোট্ট ইচ্ছে কী?","আমার গলা শুনলে মনে কেমন লাগে?","একটা ছোট ঝগড়া থেকে তুমি কী শিখেছো?","আমরা একসাথে যে ঘরে থাকবো সেটা কেমন হবে?","এই সপ্তাহে কখন আমাকে সবচেয়ে বেশি মিস করেছো?","আমার কোন গুণটা নিজের মধ্যে চাইতে?","আমাদের গল্পের একটা নাম দিলে কী দেবে?","আজ আমার জন্য তোমার মনের একটা কথা কী?","আমার কোন কথাটা শুনে তোমার মন ভালো হয়ে গিয়েছিল?","আমাদের কোন ছোট ঘটনা তুমি সারাজীবন মনে রাখবে?"],
 d:["এখন যেমন আছো, সেই অবস্থায় একটা সেলফি পাঠাও।","আমার নাম দিয়ে তিন লাইনের ছোট কবিতা লেখো।","এক মিনিটের ভয়েস নোটে তোমার দিনের গল্প শোনাও।","তোমার সামনের একটা জিনিসের ছবি তুলে বলো ওতে আমার কী মনে পড়ে।","দুই লাইন হলেও একটা হাতে লেখা চিঠির ছবি পাঠাও।","এক মিনিট ভিডিও কলে কিছু না বলে শুধু হাসো।","আজ যে গানটা শুনছো তার একটা লাইন গেয়ে শোনাও।","কাগজে হাতে একটা হার্ট এঁকে ছবি পাঠাও।","তিনটা কারণ লেখো কেন আমাকে ভালোবাসো।","আমাদের একটা প্রিয় স্মৃতির দৃশ্য হাতে এঁকে পাঠাও।","পরের দেখায় আমরা কী কী করবো তার তিনটা ইচ্ছে লেখো।","এখন জানালার বাইরের আকাশের একটা ছবি তোলো।","আমার জন্য একটা শুভরাত্রির বার্তা নিজের গলায় রেকর্ড করো।","আজ আমি তোমার পাশে থাকলে কী করতাম, লিখে ফেলো।","দুই মিনিট চোখ বন্ধ করে শুধু আমার কথা ভাবো, তারপর কী ভাবলে লেখো।","আমাকে একটা বিশেষ নাম দাও, আজ রাতে ওই নামেই ডাকবে।","আমাদের একসাথের সবচেয়ে পুরোনো ছবিটা খুঁজে পাঠাও।","এক মিনিটে আমাদের সবচেয়ে সুন্দর স্মৃতির গল্পটা বলো।","নিজের একটা হাসির ছবি তোলো আর পাঠাও।","আমাকে কীভাবে অবাক করবে তার একটা পরিকল্পনা লেখো।","আমাদের নিয়ে একটা ছোট স্লোগান বানাও।","আমার জন্য একটা কৌতুক বলো।","আজ আমাকে একটা ধন্যবাদ জানাও, কেন সেটাসহ।","আমাদের কথা ভেবে একটা গান বেছে তার নাম পাঠাও।","হাতের তালুতে আমার নামের প্রথম অক্ষর লিখে ছবি পাঠাও।","আমার ছবির দিকে তাকিয়ে এক লাইনে যা মনে আসে লেখো।","এই মুহূর্তে সবচেয়ে সুন্দর যা দেখছো, তার ছবি পাঠাও।","আমার একটা প্রিয় গুণ নিয়ে এক মিনিট বলো।"]};
 var deck=null,sent=[],recv=[],fav={},favPt={},cur=null,last="",filter="all",busy=false,tms=[],openId=null,pendImg=null;
 function nm(){return(typeof PN!=="undefined"&&typeof PW!=="undefined"&&PN[PW])?PN[PW]:"ও"}
 function bnum(n){return typeof bn==="function"?bn(n):String(n)}
 function tm(f,ms){var i=setTimeout(f,ms);tms.push(i);return i}
 function clr(){tms.forEach(clearTimeout);tms=[]}
 function note(t){var e=$("tnNote");if(e)e.textContent=t||""}
 function burst(){if(window.burst)try{window.burst()}catch(e){}}
 function vib(p){try{if(navigator.vibrate&&!document.hidden)navigator.vibrate(p)}catch(e){}}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent=
 "#td #play,#td>.two,#td>.hint,#tdx{display:none!important}"+
 "#tn{--tr1:#ff8fb1;--tr2:#e0356b;--td1:#8b5cf6;--td2:#c026d3}"+
 ".tn-turn{text-align:center;font-size:.86rem;font-weight:600;color:var(--ink);margin:4px 0 8px;min-height:1.3em}.tn-turn i{font-style:normal;display:inline-block;animation:tnb 1.4s ease-in-out infinite}"+
 "@keyframes tnb{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}"+
 ".tn-stage{position:relative;width:min(66vw,250px);aspect-ratio:5/7;margin:10px auto 18px;perspective:900px}"+
 ".tn-bk,.tn-fb{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.2) 0 2px,transparent 2.6px) 0 0/14px 14px,linear-gradient(155deg,#e0356b,#8e1a4d 70%,#5a0f33);border:3px solid #fff3f7;box-shadow:0 10px 24px -10px rgba(120,10,60,.7);border-radius:18px}"+
 ".tn-bk{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ffd9e6;font-size:1.3rem;font-weight:600;letter-spacing:.06em}"+
 ".tn-bk:nth-child(1){transform:translate(-5px,6px) rotate(-5deg)}.tn-bk:nth-child(2){transform:translate(4px,3px) rotate(3deg)}"+
 ".tn-bk:nth-child(3){}.tn-bk s{text-decoration:none;margin:0 .35em;color:#ff9fbd}"+
 ".tn-bk:after,.tn-fb:after{content:'';position:absolute;inset:7px;border:1px solid rgba(255,214,228,.55);border-radius:12px;pointer-events:none}"+
 ".tn-deck.ready .tn-bk:nth-child(3){animation:tnidle 3s ease-in-out infinite}@keyframes tnidle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}"+
 ".tn-card{position:absolute;inset:0;opacity:0;pointer-events:none;transform-style:preserve-3d}"+
 ".tn-flip{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(180deg)}"+
 ".tn-card.show{opacity:1;pointer-events:auto;animation:tnlift .9s cubic-bezier(.2,.9,.3,1) both}.tn-card.show .tn-flip{animation:tnfl .9s cubic-bezier(.3,.8,.3,1) forwards}"+
 "@keyframes tnlift{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-26px) scale(1.05)}100%{transform:translateY(0) scale(1)}}@keyframes tnfl{to{transform:rotateY(0)}}"+
 ".tn-ff,.tn-fb{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}.tn-fb{transform:rotateY(180deg)}"+
 ".tn-face{border-radius:18px;border:3px solid #fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:26px 18px;box-sizing:border-box;position:relative;color:#fff;overflow:hidden;box-shadow:0 14px 30px -12px rgba(120,10,60,.65)}"+
 ".tn-face.t{background:radial-gradient(120% 90% at 20% 0%,#ffb5cc,transparent 60%),linear-gradient(160deg,#ff7aa5,#e0356b 60%,#b31246)}.tn-face.d{background:radial-gradient(120% 90% at 20% 0%,#c7a8ff,transparent 60%),linear-gradient(160deg,#a78bfa,#8b5cf6 55%,#6d28d9)}"+
 ".tn-face:before{content:'';position:absolute;inset:7px;border:1px solid rgba(255,255,255,.55);border-radius:12px;pointer-events:none}"+
 ".tn-c{position:absolute;font-style:normal;font-weight:700;font-size:.8rem;line-height:1.1;text-align:center;letter-spacing:.02em}.tn-c s{display:block;text-decoration:none;font-size:.9rem}.tn-c.tl{left:14px;top:12px}.tn-c.br{right:14px;bottom:12px;transform:rotate(180deg)}"+
 ".tn-ic{width:34px;height:34px;margin-bottom:10px;opacity:.9;filter:drop-shadow(0 2px 6px rgba(0,0,0,.25))}.tn-ic svg{width:100%;height:100%;display:block}"+
 ".tn-tx{margin:0;font-size:1.02rem;line-height:1.65;font-weight:500;text-shadow:0 1px 8px rgba(80,0,40,.35)}.tn-kd{position:absolute;bottom:14px;left:0;right:0;font-size:.68rem;letter-spacing:.18em;text-transform:uppercase;opacity:.85}"+
 ".tn-pick{display:flex;gap:10px;justify-content:center;margin:2px 0 6px}.tn-pick button{flex:1;max-width:150px;padding:11px 8px;border-radius:999px;border:0;color:#fff;font:inherit;font-weight:600;font-size:.95rem;box-shadow:0 8px 18px -8px rgba(120,10,60,.7)}"+
 ".tn-pick .pt{background:linear-gradient(135deg,var(--tr1),var(--tr2))}.tn-pick .pd{background:linear-gradient(135deg,#a78bfa,#7c3aed)}"+
 ".tn-act{display:none;gap:10px;justify-content:center;margin:2px 0 6px}.tn-act.on{display:flex}.tn-act button{padding:11px 18px;border-radius:999px;font:inherit;font-weight:600;font-size:.92rem}.tn-act .go{flex:1.4;max-width:190px;border:0;color:#fff;background:linear-gradient(135deg,var(--tr1),var(--tr2));box-shadow:0 8px 18px -8px rgba(120,10,60,.7)}.tn-act .re{flex:1;max-width:120px;background:transparent;border:1.5px solid var(--line);color:var(--ink)}"+
 ".tn-note{text-align:center;font-size:.8rem;color:var(--soft);min-height:1.2em;margin:4px 0}.tn-safe{text-align:center;font-size:.72rem;color:var(--soft);margin:2px 12px 14px;line-height:1.5}"+
 /* খাম */
 ".tn-env{position:absolute;left:3%;right:3%;bottom:6%;aspect-ratio:3/2;opacity:0;transform:translateY(34px) scale(.7);transition:opacity .35s,transform .5s cubic-bezier(.2,1.3,.4,1);perspective:700px;pointer-events:none;z-index:4}"+
 ".tn-env.in{opacity:1;transform:none}.tn-env.fly{transition:transform 1s cubic-bezier(.5,0,.8,.4),opacity 1s;transform:translateY(-190%) rotate(8deg) scale(.5);opacity:0}"+
 ".tn-eb{position:absolute;inset:0;border-radius:10px;background:linear-gradient(160deg,#ffe6ee,#ffb8cf);box-shadow:0 14px 28px -12px rgba(120,10,60,.75),inset 0 0 0 1px rgba(224,53,107,.25)}"+
 ".tn-el,.tn-er,.tn-ebt{position:absolute;inset:0;border-radius:10px}.tn-el{background:linear-gradient(90deg,#ffc9da,#ffd7e4);clip-path:polygon(0 0,52% 56%,0 100%)}.tn-er{background:linear-gradient(270deg,#ffc3d6,#ffd7e4);clip-path:polygon(100% 0,48% 56%,100% 100%)}.tn-ebt{background:linear-gradient(0deg,#ffb2cb,#ffcfde);clip-path:polygon(0 100%,50% 40%,100% 100%)}"+
 ".tn-ef{position:absolute;left:0;right:0;top:0;height:64%;background:linear-gradient(#ff9fbd,#ffbdd2);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transform:rotateX(180deg);transition:transform .55s cubic-bezier(.4,.1,.3,1);filter:drop-shadow(0 4px 4px rgba(120,10,60,.25));z-index:2}"+
 ".tn-env.closed .tn-ef,.tn-in .tn-envi.closed .tn-ef{transform:rotateX(0)}"+
 ".tn-sl{position:absolute;left:50%;top:56%;width:17%;aspect-ratio:1;margin:-8.5% 0 0 -8.5%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff7aa5,#c01a54 70%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:.9rem;transform:scale(0);z-index:3;box-shadow:0 3px 8px rgba(120,10,60,.5)}.tn-env.sealed .tn-sl,.tn-envi.closed .tn-sl{animation:tnpop .5s cubic-bezier(.3,1.9,.5,1) forwards}@keyframes tnpop{to{transform:scale(1)}}"+
 ".tn-card.sending{opacity:1;animation:tnsend .85s cubic-bezier(.4,0,.3,1) forwards}.tn-card.sending .tn-flip{animation:none;transform:none}@keyframes tnsend{0%{opacity:1;transform:translateY(0) scale(1)}60%{opacity:1}100%{opacity:0;transform:translateY(46%) scale(.4)}}"+
 /* আসা খাম */
 ".tn-in{margin:4px 0 16px;text-align:center}.tn-in h4{margin:0 0 8px;font-size:.92rem;font-weight:600;color:var(--ink)}"+
 ".tn-envi{position:relative;width:min(74vw,290px);aspect-ratio:3/2;margin:14px auto 6px;perspective:700px;cursor:pointer;animation:tndrop .8s cubic-bezier(.2,1.3,.4,1) both}@keyframes tndrop{from{opacity:0;transform:translateY(-40px) rotate(-6deg)}}"+
 ".tn-envi .tn-ef{transform:rotateX(0)}.tn-envi.open .tn-ef{transform:rotateX(180deg)}.tn-envi .tn-sl{transform:scale(1);animation:tnbeat 1.6s ease-in-out infinite}.tn-envi.open .tn-sl{animation:none;opacity:0;transform:scale(0)}@keyframes tnbeat{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}"+
 ".tn-envi .tn-ef{z-index:2}.tn-ask{font-size:.76rem;color:var(--soft);margin:6px 0}"+
 ".tn-rc{display:none;margin:6px auto 0;width:min(78vw,300px)}.tn-rc.on{display:block;animation:tnrise .8s cubic-bezier(.2,.9,.3,1) both}@keyframes tnrise{from{opacity:0;transform:translateY(50px) scale(.8)}}"+
 ".tn-rc .tn-face{aspect-ratio:5/6;padding:30px 20px}"+
 ".tn-form{margin-top:10px;text-align:left}.tn-form textarea{width:100%;box-sizing:border-box;min-height:84px;border-radius:16px;padding:12px;font:inherit;font-size:.92rem;resize:none}.tn-form .row{display:flex;gap:8px;margin-top:8px;align-items:center}"+
 ".tn-form .row button,.tn-form .row label{padding:10px 14px;border-radius:999px;font:inherit;font-size:.86rem;font-weight:600;cursor:pointer;margin:0;width:auto}.tn-form .ok{flex:1;border:0;color:#fff;background:linear-gradient(135deg,var(--tr1),var(--tr2))}.tn-form .ps{background:transparent;border:1.5px solid var(--line);color:var(--ink)}.tn-form label.ph{border:1.5px solid var(--line);color:var(--ink);background:transparent}"+
 ".tn-form img{width:46px;height:46px;border-radius:10px;object-fit:cover}"+
 /* ঝুলি */
 ".tn-vh{display:flex;align-items:center;justify-content:space-between;margin:12px 2px 6px}.tn-vh b{font-size:1.02rem}.tn-vc{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.tn-vc button{padding:5px 12px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:.78rem;width:auto}.tn-vc button.on{background:var(--tr2);color:#fff;border-color:transparent}"+
 ".tn-gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tn-mini{position:relative;aspect-ratio:5/6.2;border-radius:16px;padding:12px 11px 26px;color:#fff;overflow:hidden;border:2px solid #fff;box-shadow:0 8px 18px -10px rgba(120,10,60,.7);text-align:left;font:inherit;width:auto;cursor:pointer}"+
 ".tn-mini.t{background:linear-gradient(160deg,#ff7aa5,#e0356b 65%,#b31246)}.tn-mini.d{background:linear-gradient(160deg,#a78bfa,#8b5cf6 55%,#6d28d9)}.tn-mini .k{font-size:.6rem;letter-spacing:.16em;opacity:.9}"+
 ".tn-mini p{margin:5px 0 0;font-size:.8rem;line-height:1.5;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.tn-mini .ft{position:absolute;left:11px;right:11px;bottom:7px;display:flex;justify-content:space-between;font-size:.66rem;opacity:.92}"+
 ".tn-mini.wait{opacity:.8}.tn-mini .hf{position:absolute;right:8px;top:6px;font-size:.9rem;filter:drop-shadow(0 1px 3px rgba(0,0,0,.4))}"+
 ".tn-none{grid-column:1/3;text-align:center;font-size:.84rem;color:var(--soft);padding:14px 6px}"+
 "#tnM{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:20px;background:rgba(34,8,23,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;transition:opacity .35s}#tnM.on{display:flex}#tnM.in{opacity:1}"+
 "#tnM .tn-face{width:min(76vw,290px);aspect-ratio:5/6;transform:rotateY(90deg);transition:transform .6s cubic-bezier(.2,1,.3,1)}#tnM.in .tn-face{transform:none}"+
 ".tn-ans{width:min(84vw,330px);max-height:34vh;overflow:auto;border-radius:16px;background:rgba(255,255,255,.12);color:#fff;padding:12px 14px;font-size:.9rem;line-height:1.6;text-align:left;box-sizing:border-box}.tn-ans small{display:block;opacity:.75;font-size:.72rem;margin-bottom:4px}.tn-ans img{max-width:100%;border-radius:12px;margin-top:8px;display:block}"+
 ".tn-mb{display:flex;gap:10px}.tn-mb button{padding:10px 18px;border-radius:999px;font:inherit;font-weight:600;font-size:.88rem;width:auto;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.3);box-shadow:none}.tn-mb button.on{background:#ff3d7f;border-color:transparent}"+
 ".tn-hr{position:absolute;pointer-events:none;font-size:16px;z-index:9}"+
 "@media (prefers-reduced-motion:reduce){.tn-card.show,.tn-card.show .tn-flip,.tn-envi,.tn-rc.on{animation:none!important}.tn-card.show .tn-flip{transform:none}.tn-card.show{transform:none}}";
 document.head.appendChild(st);

 /* ---------- কার্ডের চেহারা ---------- */
 var HEART='<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.7 4.5 6.3 4.5c2.1 0 3.6 1.1 4.5 2.6.3.5.9.5 1.2 0 .9-1.5 2.4-2.6 4.5-2.6 3.6 0 5.4 3.7 3.9 7.2C19.5 16.4 12 21 12 21z"/></svg>';
 var STAR='<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z"/></svg>';
 function face(k,text){
  var d=document.createElement("div");d.className="tn-face "+k;
  var idx=(k==="t"?"ট":"ডে")+'<s>'+(k==="t"?"♥":"✦")+'</s>';
  d.innerHTML='<i class="tn-c tl">'+idx+'</i><i class="tn-c br">'+idx+'</i><div class="tn-ic">'+(k==="t"?HEART:STAR)+'</div><p class="tn-tx"></p><span class="tn-kd">'+(k==="t"?"ট্রুথ":"ডেয়ার")+'</span>';
  d.querySelector(".tn-tx").textContent=text;return d}
 function backHTML(){return'<span>সা<s>♥</s>শি</span>'}

 /* ---------- কাঠামো ---------- */
 var root=document.createElement("div");root.id="tn";
 root.innerHTML=
  '<div class="tn-turn" id="tnTurn"></div>'+
  '<div class="tn-in" id="tnIn" style="display:none"></div>'+
  '<div class="tn-stage"><div class="tn-deck ready" id="tnDeck"><div class="tn-bk">'+backHTML()+'</div><div class="tn-bk">'+backHTML()+'</div><div class="tn-bk">'+backHTML()+'</div></div>'+
  '<div class="tn-card" id="tnCard"><div class="tn-flip" id="tnFlip"><div class="tn-ff" id="tnFF"></div><div class="tn-fb">'+backHTML()+'</div></div></div>'+
  '<div class="tn-env" id="tnEnv"><div class="tn-eb"></div><div class="tn-el"></div><div class="tn-er"></div><div class="tn-ebt"></div><div class="tn-ef"></div><div class="tn-sl">💗</div></div></div>'+
  '<div class="tn-pick" id="tnPick"><button class="pt" id="tnT">ট্রুথ</button><button class="pd" id="tnD">ডেয়ার</button></div>'+
  '<div class="tn-act" id="tnAct"><button class="re" id="tnRe">↻ অন্যটা</button><button class="go" id="tnGo">✉️ খামে পাঠাও</button></div>'+
  '<div class="tn-note" id="tnNote"></div>'+
  '<p class="tn-safe">যেটুকুতে দুজনেই স্বচ্ছন্দ, শুধু ততটুকুই। যেকোনো কার্ডে পাস দেওয়া যায়, কোনো প্রশ্ন ছাড়াই 🙅</p>'+
  '<div class="tn-vh"><b>🗂️ আমাদের কার্ডের ঝুলি</b></div><div class="tn-vc" id="tnVc"></div><div class="tn-gr" id="tnGr"></div>';
 var sub=tab.querySelector(".sub");
 if(sub){sub.textContent="কার্ড তোলো, খামে ভরে ওর কাছে পাঠাও 🎴";sub.insertAdjacentElement("afterend",root)}else tab.appendChild(root);
 $("tnT").textContent="💗 ট্রুথ";$("tnD").textContent="✨ ডেয়ার";
 var modal=document.createElement("div");modal.id="tnM";document.body.appendChild(modal);

 /* ---------- কার্ড তোলা ও পাঠানো ---------- */
 function pool(k){
  var base=deck&&deck[k]?deck[k].slice():[],old=window.TD&&window.TD[k];
  if(!base.length&&old)old.forEach(function(a){a.forEach(function(x){base.push(x)})});
  return{base:base,all:base.concat(BI[k].filter(function(x){return base.indexOf(x)<0}))}}
 function pickText(k){
  var p=pool(k),used={};sent.concat(recv).forEach(function(o){used[o.x.text]=1});
  var fresh=function(a){return a.filter(function(x){return !used[x]&&x!==last})};
  var f=fresh(p.base),g=fresh(p.all),a=(f.length&&Math.random()<.6)?f:g;
  if(!a.length)a=p.all.filter(function(x){return x!==last});
  if(!a.length)a=p.all;return a[Math.floor(Math.random()*a.length)]}
 function draw(k){
  if(busy)return;clr();note("");
  var x=pickText(k);if(!x){note("কার্ডের তালিকা খালি");return}
  last=x;cur={k:k,x:x};
  var ff=$("tnFF");ff.innerHTML="";var f=face(k,x);f.style.cssText="position:absolute;inset:0;width:auto;box-sizing:border-box";ff.appendChild(f);
  var c=$("tnCard");c.className="tn-card";$("tnFlip").style.animation="none";void c.offsetWidth;$("tnFlip").style.animation="";
  c.classList.add("show");$("tnPick").style.display="none";$("tnAct").classList.add("on");$("tnDeck").classList.remove("ready");vib(25)}
 $("tnT").onclick=function(){draw("t")};$("tnD").onclick=function(){draw("d")};
 $("tnRe").onclick=function(){if(cur)draw(cur.k)};
 function resetStage(){
  clr();busy=false;cur=null;var c=$("tnCard");c.className="tn-card";var e=$("tnEnv");e.className="tn-env";
  $("tnPick").style.display="";$("tnAct").classList.remove("on");$("tnDeck").classList.add("ready")}
 function hearts(host,n){
  if(RM)return;var r=host.getBoundingClientRect();
  for(var i=0;i<n;i++)(function(i){tm(function(){var s=document.createElement("span");s.className="tn-hr";s.textContent=["💗","💖","✨","🌸"][i%4];
   s.style.left=(r.width*(.2+Math.random()*.6))+"px";s.style.top=(r.height*.5)+"px";host.appendChild(s);
   var a=s.animate([{transform:"translateY(0) scale(.5)",opacity:0},{opacity:1,offset:.2},{transform:"translate("+((Math.random()-.5)*90)+"px,-"+(90+Math.random()*90)+"px) scale(1.1)",opacity:0}],{duration:1300+Math.random()*700,easing:"ease-out"});a.onfinish=function(){s.remove()}},i*60)})(i)}
 $("tnGo").onclick=function(){
  if(busy||!cur)return;
  if(!window.DB||!window.WHO){note("আগে লগইন করো");return}
  busy=true;var k=cur.k,x=cur.x,stage=$("tnCard").parentNode,failed=false;
  $("tnAct").classList.remove("on");note("");
  var p=DB.collection("dares").add({for:PW,from:WHO,kind:k,text:x,t:Date.now(),done:false,auto:1});
  p.catch(function(e){failed=true;clr();resetStage();note("পাঠানো যায়নি: "+(e&&e.code||"")+" — আবার চেষ্টা করো")});
  var env=$("tnEnv"),c=$("tnCard");
  if(RM){tm(function(){if(!failed)done()},200);return}
  tm(function(){env.classList.add("in")},80);
  tm(function(){c.classList.remove("show");c.classList.add("sending")},120);
  tm(function(){env.classList.add("closed")},900);
  tm(function(){env.classList.add("sealed");vib([30,40,30])},1400);
  tm(function(){env.classList.add("fly");hearts(stage,10);burst()},1900);
  tm(function(){if(!failed)done()},2900);
  function done(){
   var n=nm();resetStage();note(n+"র কাছে খামটা চলে গেছে ✓");
   if(window.logEv)logEv((k==="t"?"একটা ট্রুথ":"একটা ডেয়ার")+" পাঠিয়েছে 🎴","td")}};

 /* ---------- আসা খাম: খোলা, উত্তর, পাস ---------- */
 function all(){
  var m={};sent.forEach(function(o){m[o.id]={id:o.id,x:o.x,mine:true}});recv.forEach(function(o){m[o.id]={id:o.id,x:o.x,mine:false}});
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.x.t-a.x.t})}
 function pending(){return recv.filter(function(o){return !o.x.done}).sort(function(a,b){return a.x.t-b.x.t})}
 var openedIn=null;
 function renderIn(){
  var box=$("tnIn"),pd=pending();
  if(!pd.length){box.style.display="none";box.innerHTML="";openedIn=null;return}
  var o=pd[0];box.style.display="";
  if(openedIn===o.id&&box.getAttribute("data-id")===o.id){var h=box.querySelector("h4");if(h)h.textContent=hdr(o,pd.length);return}
  box.setAttribute("data-id",o.id);openedIn=null;
  box.innerHTML='<h4></h4><div class="tn-envi" id="tnEi" role="button" tabindex="0" aria-label="খামটা খোলো"><div class="tn-eb"></div><div class="tn-el"></div><div class="tn-er"></div><div class="tn-ebt"></div><div class="tn-ef"></div><div class="tn-sl">💗</div></div><div class="tn-ask" id="tnAsk">খুলতে খামটায় চাপো</div><div class="tn-rc" id="tnRc"></div>';
  box.querySelector("h4").textContent=hdr(o,pd.length);
  var ei=$("tnEi");
  function open(){
   if(openedIn===o.id)return;openedIn=o.id;ei.classList.add("open");vib([20,30,20]);$("tnAsk").style.display="none";
   tm(function(){ei.style.transition="opacity .5s,transform .5s";ei.style.opacity="0";ei.style.transform="scale(.6) translateY(30px)";ei.style.height="0";ei.style.margin="0"},350);
   tm(function(){showReply(o)},RM?0:450)}
  ei.onclick=open;ei.onkeydown=function(e){if(e.key==="Enter"||e.key===" ")open()}}
 function hdr(o,n){return nm()+"র একটা "+(o.x.kind==="t"?"ট্রুথ":"ডেয়ার")+" খাম এসেছে"+(n>1?" · আরও "+bnum(n-1)+"টা পরে":"")}
 function showReply(o){
  var rc=$("tnRc");rc.innerHTML="";rc.appendChild(face(o.x.kind,o.x.text));
  var f=document.createElement("div");f.className="tn-form";pendImg=null;
  f.innerHTML='<textarea id="tnTa" maxlength="500"></textarea><div class="row"><label class="ph" for="tnPh">📷 ছবি</label><input type="file" id="tnPh" accept="image/*" style="display:none"><img id="tnPv" alt="" style="display:none"><button class="ok" id="tnOk">উত্তর পাঠাও 💗</button><button class="ps" id="tnPs">🙅 পাস</button></div><div class="tn-note" id="tnRn"></div>';
  rc.appendChild(f);rc.classList.add("on");
  $("tnTa").placeholder=o.x.kind==="t"?"তোমার উত্তর লেখো…":"কী করলে লিখে দাও, চাইলে ছবিও দিতে পারো…";
  $("tnPh").onchange=function(){var fl=this.files&&this.files[0];if(!fl)return;shrink(fl,function(u){pendImg=u;var v=$("tnPv");v.src=u;v.style.display=""})};
  var rn=function(t){$("tnRn").textContent=t||""};
  $("tnOk").onclick=function(){
   var t=$("tnTa").value.trim();if(!t&&!pendImg){rn("কিছু লেখো বা ছবি দাও, অথবা পাস দাও");return}
   var ans={x:t.slice(0,500),t:Date.now(),by:WHO};if(pendImg)ans.img=pendImg;
   rn("পাঠানো হচ্ছে…");
   DB.collection("dares").doc(o.id).update({done:true,ans:ans}).then(function(){
    burst();hearts(rc,10);vib([30,40,30]);if(window.logEv)logEv("একটা কার্ডের উত্তর দিয়েছে 💗","td");finishIn(o,"উত্তর চলে গেছে ✓")
   }).catch(function(e){rn("পাঠানো যায়নি: "+(e&&e.code||"")+" — আবার চেষ্টা করো")})};
  $("tnPs").onclick=function(){
   DB.collection("dares").doc(o.id).update({done:true,pass:true}).then(function(){
    if(window.logEv)logEv("একটা কার্ড পাস দিয়েছে 🙅","td");finishIn(o,"ঠিক আছে, পাস দেওয়া হলো 🙅")
   }).catch(function(e){rn("হয়নি: "+(e&&e.code||"")+" — আবার চেষ্টা করো")})}}
 function finishIn(o,msg){note(msg);var box=$("tnIn");box.style.transition="opacity .4s";box.style.opacity="0";tm(function(){box.style.opacity="";box.style.transition="";renderIn()},500)}
 function shrink(file,cb){
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
   var s=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
   c.getContext("2d").drawImage(im,0,0,c.width,c.height);var q=.65,u=c.toDataURL("image/jpeg",q);
   while(u.length>180000&&q>.3){q-=.1;u=c.toDataURL("image/jpeg",q)}cb(u)};im.src=r.result};r.readAsDataURL(file)}

 /* ---------- পালা ---------- */
 function turn(){
  var a=all(),t=$("tnTurn"),n=nm(),l=a[0],txt;
  if(!l)txt="প্রথম কার্ডটা তুমিই তোলো 🎴";
  else if(!l.x.done)txt=l.mine?n+"র উত্তরের অপেক্ষা <i>…</i>":n+"র কার্ড এসেছে, আগে ওটা খোলো 💌";
  else if(l.mine)txt=l.x.pass?n+" পাস দিয়েছে। এবার তোমার পালা 🎴":n+" উত্তর দিয়েছে। এবার তোমার পালা 🎴";
  else txt="উত্তর দেওয়া হয়েছে। এবার "+n+"র পালা, তবু চাইলে তুমিও পাঠাতে পারো";
  t.innerHTML=txt}

 /* ---------- ঝুলি ---------- */
 function favAll(id){return !!(fav[id]||favPt[id])}
 var CH=[["all","সব"],["wait","⏳ অপেক্ষায়"],["fav","❤️ প্রিয়"],["year","⭐ এ বছরের প্রিয়"]];
 function status(o){var x=o.x;return x.pass?"🙅 পাস":x.ans?"💬 উত্তর এসেছে":x.done?"✓ হয়ে গেছে":"⏳ অপেক্ষায়"}
 function when(t){return typeof ft==="function"?ft(t):new Date(t).toLocaleDateString()}
 function renderVault(){
  var vc=$("tnVc");vc.innerHTML="";
  CH.forEach(function(c){var b=document.createElement("button");b.textContent=c[1];b.className=filter===c[0]?"on":"";b.onclick=function(){filter=c[0];renderVault()};vc.appendChild(b)});
  var yr=new Date().getFullYear(),a=all().filter(function(o){
   if(filter==="wait")return !o.x.done;if(filter==="fav")return favAll(o.id);
   if(filter==="year")return favAll(o.id)&&new Date(o.x.t).getFullYear()===yr;return true});
  if(filter==="year")a=a.slice(0,5);
  var g=$("tnGr");g.innerHTML="";
  if(!a.length){g.innerHTML='<div class="tn-none"></div>';g.firstChild.textContent=filter==="fav"||filter==="year"?"কার্ড খুলে ❤️ দিলে এখানে জমা হবে।":filter==="wait"?"কোনো কার্ড অপেক্ষায় নেই।":"এখনো কোনো কার্ড নেই। একটা তুলে পাঠাও!";return}
  a.forEach(function(o){
   var b=document.createElement("button");b.className="tn-mini "+o.x.kind+(o.x.done?"":" wait");
   b.innerHTML='<span class="k"></span><p></p><div class="ft"><span></span><span></span></div>'+(favAll(o.id)?'<span class="hf">❤️</span>':"");
   b.querySelector(".k").textContent=(o.x.kind==="t"?"ট্রুথ":"ডেয়ার")+(o.mine?" · তুমি পাঠিয়েছো":" · "+nm()+" পাঠিয়েছে");
   b.querySelector("p").textContent=o.x.text;
   var sp=b.querySelectorAll(".ft span");sp[0].textContent=when(o.x.t);sp[1].textContent=status(o);
   b.onclick=function(){openModal(o)};g.appendChild(b)})}
 function saveFav(){
  try{localStorage.setItem("tdfav_"+(window.WHO||""),JSON.stringify(Object.keys(fav).filter(function(k){return fav[k]})))}catch(e){}
  if(window.DB&&window.WHO)DB.doc("meta/tdfav_"+WHO).set({ids:Object.keys(fav).filter(function(k){return fav[k]})}).catch(function(){})}
 function openModal(o){
  openId=o.id;modal.innerHTML="";modal.appendChild(face(o.x.kind,o.x.text));
  var x=o.x,a=document.createElement("div");a.className="tn-ans";
  var who=o.mine?nm():"তুমি";
  if(x.pass)a.innerHTML="<small></small>পাস দেওয়া হয়েছে 🙅";
  else if(x.ans){a.innerHTML="<small></small><span></span>";a.querySelector("span").textContent=x.ans.x||"";if(x.ans.img){var im=document.createElement("img");im.src=x.ans.img;im.alt="";a.appendChild(im)}}
  else a.innerHTML="<small></small>"+(x.done?"করা হয়ে গেছে ✓":"এখনো উত্তরের অপেক্ষায় ⏳");
  a.querySelector("small").textContent=(x.pass||x.ans||x.done?who+"র উত্তর · ":"")+when(x.t);
  modal.appendChild(a);
  var mb=document.createElement("div");mb.className="tn-mb";
  var fb=document.createElement("button");fb.textContent=fav[o.id]?"❤️ প্রিয়":"🤍 প্রিয় করো";fb.className=fav[o.id]?"on":"";
  fb.onclick=function(){fav[o.id]=!fav[o.id];fb.textContent=fav[o.id]?"❤️ প্রিয়":"🤍 প্রিয় করো";fb.className=fav[o.id]?"on":"";saveFav();renderVault()};
  var cb=document.createElement("button");cb.textContent="বন্ধ করো";cb.onclick=closeModal;mb.appendChild(fb);mb.appendChild(cb);modal.appendChild(mb);
  modal.classList.add("on");void modal.offsetWidth;modal.classList.add("in");
  if(favPt[o.id]){var s=document.createElement("small");s.style.cssText="color:#ffd9e6;font-size:.74rem";s.textContent=nm()+"ও এটা ❤️ করেছে";modal.insertBefore(s,mb)}}
 function closeModal(){modal.classList.remove("in");setTimeout(function(){modal.classList.remove("on")},350)}
 modal.addEventListener("click",function(e){if(e.target===modal)closeModal()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&modal.classList.contains("on"))closeModal()});

 /* ---------- ডেটা ---------- */
 function lst(qs){var a=[];qs.forEach(function(d){a.push({id:d.id,x:d.data()})});return a}
 function refresh(){renderIn();turn();renderVault()}
 try{var lf=JSON.parse(localStorage.getItem("tdfav_"+(window.WHO||""))||"[]");lf.forEach(function(k){fav[k]=true})}catch(e){}
 LV.onStart(function(){
  try{JSON.parse(localStorage.getItem("tdfav_"+WHO)||"[]").forEach(function(k){fav[k]=true})}catch(e){}
  DB.doc("meta/tddeck").onSnapshot(function(s){var d=s.exists?s.data():null;if(d&&d.t&&d.d)deck={t:d.t,d:d.d}},function(){});
  DB.collection("dares").where("for","==",PW).onSnapshot(function(qs){sent=lst(qs);refresh()},function(){});
  DB.collection("dares").where("for","==",WHO).onSnapshot(function(qs){recv=lst(qs);refresh()},function(){});
  DB.doc("meta/tdfav_"+WHO).onSnapshot(function(s){var d=s.exists?s.data():null;if(d&&d.ids){fav={};d.ids.forEach(function(k){fav[k]=true});renderVault()}},function(){});
  DB.doc("meta/tdfav_"+PW).onSnapshot(function(s){var d=s.exists?s.data():null;favPt={};if(d&&d.ids)d.ids.forEach(function(k){favPt[k]=true});renderVault()},function(){})});
 refresh();
})();
