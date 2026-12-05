/* ===== ট্রুথ এন্ড ডেয়ার: নতুন রূপ =====
   তাসের ডেক → কার্ড তুলে উল্টে দেখা → ✉️ খামে করে পাঠানো → ও খাম খুলে উত্তর/পাস → দুজনের উত্তরসহ "কার্ডের ঝুলি" (❤️ প্রিয়)।
   ডেটা আগের `dares` কালেকশনেই: {for,from,kind,text,t,done} + নতুন ঐচ্ছিক ফিল্ড {ans,ansBy,ansT,pass,fav:{who:true}}। */
(function(){
 if(!window.TDX||!$("td")||!$("play"))return;
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML}
 function nmOf(w){return w===WHO?"তুমি":(PN&&PN[w])||"ও"}
 function tm(t){return typeof ft==="function"?ft(t):""}
 function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 var BD={t:"ট্রুথ",d:"ডেয়ার"},cur=null,busy=false,jarFav=false,openId=null;

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 var G="#c9a45c",IV="#f3e8d8",PL="#2a0c1b";
 st.textContent=
 "#tdn button,#hotw button{width:auto;font-family:inherit;font-size:.78rem;padding:7px 14px;border-radius:10px;background:transparent;color:"+IV+";border:1px solid rgba(201,164,92,.55);box-shadow:none;letter-spacing:.01em}"+
 "#tdn button:disabled{opacity:.45}#tdn button.ghost{border-color:rgba(243,232,216,.22);color:rgba(243,232,216,.75)}#tdSend,#tdOk{background:#e8c682!important;color:"+PL+"!important;border-color:#e8c682!important;font-weight:700}"+
 "#tdn{margin:4px 0}.tdturn{display:flex;justify-content:center;margin:0 0 8px}"+
 ".tdturn span{display:inline-flex;align-items:center;gap:7px;padding:4px 12px;border-radius:999px;border:1px solid rgba(201,164,92,.4);font-size:.7rem;letter-spacing:.03em;color:"+IV+"}"+
 ".tdturn i{width:6px;height:6px;border-radius:50%;background:#e8c682;animation:tdpl 2s ease-in-out infinite}@keyframes tdpl{0%,100%{box-shadow:0 0 0 0 rgba(232,198,130,.6)}50%{box-shadow:0 0 0 5px rgba(232,198,130,0)}}"+
 ".tdst{position:relative;min-height:176px;display:flex;align-items:center;justify-content:center}"+
 ".tdecks{display:flex;gap:18px;justify-content:center}.tdst.rv .tdecks{display:none}"+
 "#tdn .tdk{position:relative;width:min(27vw,104px);aspect-ratio:3/4.2;border:0!important;background:none!important;padding:0!important;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.2,1.2,.4,1)}.tdk:active{transform:translateY(-6px)}"+
 ".tdl{position:absolute;inset:0;border-radius:10px;border:1px solid rgba(201,164,92,.55);background:#2f0f22}.tdl.l2{transform:translate(3px,-3px) rotate(2deg);opacity:.8}.tdl.l1{transform:translate(6px,-6px) rotate(4deg);opacity:.55}"+
 ".tdl.l3{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#e8c682;background:radial-gradient(rgba(201,164,92,.22) 1px,transparent 1.4px) 0 0/10px 10px,#3a1228;box-shadow:0 12px 22px -12px #000,inset 0 0 0 4px #3a1228,inset 0 0 0 5px rgba(201,164,92,.55)}"+
 ".tdl b{font-size:1.15rem;font-weight:400}.tdl em{font-style:normal;font-weight:600;font-size:.8rem;letter-spacing:.12em}.tdl small{font-size:.58rem;opacity:.7}"+
 ".tdrev{display:none;flex-direction:column;align-items:center;gap:10px;width:100%}.tdst.rv .tdrev{display:flex}"+
 ".tdcw{perspective:900px;width:min(54vw,196px);aspect-ratio:3/4.2;animation:tdin .6s cubic-bezier(.2,1.1,.4,1)}@keyframes tdin{from{transform:translateY(40px) scale(.8);opacity:0}}"+
 ".tdc3{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateY(180deg);transition:transform .9s cubic-bezier(.3,1.05,.4,1)}.tdc3.show{transform:rotateY(0)}"+
 ".tdf,.tdbk2{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-sizing:border-box}"+
 ".tdbk2{transform:rotateY(180deg);display:flex;align-items:center;justify-content:center;font-size:1.4rem;color:#e8c682;border:1px solid rgba(201,164,92,.6);background:radial-gradient(rgba(201,164,92,.22) 1px,transparent 1.4px) 0 0/10px 10px,#3a1228}"+
 ".tdf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px 14px;text-align:center;box-shadow:0 16px 30px -14px #000}"+
 ".tdf.f-t{background:#f7efe4;color:#3a1228;border:1px solid "+G+"}.tdf.f-d{background:"+PL+";color:#ecd9b0;border:1px solid "+G+"}"+
 ".tdf:before{position:absolute;top:8px;left:11px;font-size:.8rem;opacity:.6}.tdf.f-t:before{content:'\\263E'}.tdf.f-d:before{content:'\\2726'}.tdf:after{content:'';position:absolute;inset:5px;border:1px solid rgba(201,164,92,.4);border-radius:8px;pointer-events:none}"+
 ".tdbd{font-size:.6rem;font-weight:600;letter-spacing:.2em;color:"+G+"}.f-t .tdbd{color:#8a6a2c}"+
 ".tdf p{margin:0;font-family:var(--serif,inherit);font-size:.95rem;line-height:1.6;font-weight:500}"+
 ".tdact{display:flex;flex-direction:column;gap:7px;align-items:center;width:min(78vw,280px)}.tdact .row{display:flex;gap:7px;width:100%}.tdact .row button{flex:1}"+
 ".tdact textarea{width:100%;min-height:62px;border-radius:10px;border:1px solid rgba(201,164,92,.45);background:rgba(255,255,255,.05);color:"+IV+";padding:8px 10px;font:inherit;font-size:.82rem;resize:none;box-sizing:border-box}"+
 ".tdnt{font-size:.66rem;color:rgba(243,232,216,.55);text-align:center;margin:0}"+
 ".tdenv{position:absolute;inset:0;display:none;align-items:center;justify-content:center;perspective:900px;pointer-events:none;z-index:6}.tdenv.on{display:flex}"+
 ".tde{position:relative;width:min(48vw,180px);aspect-ratio:3/2;opacity:0;transform:translateY(40px) scale(.9);transition:transform .5s cubic-bezier(.2,1.1,.4,1),opacity .3s}.tdenv.on .tde{opacity:1;transform:none}"+
 ".tdeb{position:absolute;inset:0;border-radius:6px;background:#e7cdb9;box-shadow:0 14px 26px -12px #000}"+
 ".tdec{position:absolute;left:10px;right:10px;top:-62%;height:92%;border-radius:6px;display:flex;align-items:center;justify-content:center;padding:6px;font-size:.55rem;text-align:center;overflow:hidden;transition:transform .85s cubic-bezier(.5,0,.3,1)}.tdec.f-t{background:#f7efe4;color:#3a1228}.tdec.f-d{background:"+PL+";color:#ecd9b0}"+
 ".tde.ins .tdec{transform:translateY(66%)}"+
 ".tdef{position:absolute;inset:0;border-radius:6px;background:#f2dfd0;clip-path:polygon(0 0,50% 54%,100% 0,100% 100%,0 100%)}"+
 ".tdefl{position:absolute;left:0;right:0;top:0;height:56%;transform-origin:top;transform:rotateX(180deg);background:#e4c8b4;clip-path:polygon(0 0,100% 0,50% 100%);transition:transform .55s ease-in-out}.tde.cls .tdefl{transform:rotateX(0)}"+
 ".tdes{position:absolute;left:50%;top:54%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b8304f,#7a1530);color:#f3e8d8;display:flex;align-items:center;justify-content:center;font-size:.75rem;transform:scale(0);transition:transform .4s cubic-bezier(.2,1.8,.4,1);box-shadow:0 3px 8px rgba(0,0,0,.5)}.tde.seal .tdes{transform:scale(1)}"+
 ".tde.fly{transition:transform .95s cubic-bezier(.5,0,.85,.4),opacity .95s;transform:translate(60px,-220px) rotate(12deg) scale(.45);opacity:0}"+
 ".tdsec{font-size:.78rem;margin:14px 2px 6px;font-weight:600;color:"+G+";letter-spacing:.08em}"+
 ".tdib{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scrollbar-width:none}.tdib::-webkit-scrollbar{display:none}"+
 "#tdn .tdmv{flex:0 0 auto;width:112px;border:0!important;background:none!important;padding:0!important;text-align:center;cursor:pointer;color:"+IV+"}"+
 ".tdmv .m{position:relative;height:70px;border-radius:6px;background:#e7cdb9;box-shadow:0 8px 16px -8px #000;animation:tdwb 3s ease-in-out infinite}@keyframes tdwb{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}"+
 ".tdmv .m:before{content:'';position:absolute;inset:0;border-radius:6px;background:#f2dfd0;clip-path:polygon(0 0,50% 54%,100% 0,100% 100%,0 100%)}"+
 ".tdmv .m:after{content:'';position:absolute;left:0;right:0;top:0;height:56%;background:#e4c8b4;clip-path:polygon(0 0,100% 0,50% 100%)}"+
 ".tdmv .m i{position:absolute;left:50%;top:54%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b8304f,#7a1530);color:#f3e8d8;display:flex;align-items:center;justify-content:center;font-size:.55rem;z-index:2;font-style:normal}"+
 ".tdmv small{display:block;margin-top:5px;font-size:.62rem;color:rgba(243,232,216,.6)}"+
 ".tdjar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.tdj{perspective:800px;height:128px;cursor:pointer}"+
 ".tdj3{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .65s cubic-bezier(.3,1.05,.4,1)}.tdj.on .tdj3{transform:rotateY(180deg)}"+
 ".tdjf,.tdjb{position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden;padding:9px 9px;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;overflow:hidden}"+
 ".tdj.k-t .tdjf{background:#f7efe4;color:#3a1228;border:1px solid rgba(201,164,92,.7)}.tdj.k-d .tdjf{background:"+PL+";color:#ecd9b0;border:1px solid rgba(201,164,92,.7)}"+
 ".tdjb{transform:rotateY(180deg);background:#3a1228;color:"+IV+";border:1px solid rgba(201,164,92,.5)}"+
 ".tdj b.bd{align-self:flex-start;font-size:.52rem;letter-spacing:.16em;color:"+G+";font-weight:600}.tdj.k-t .tdjf b.bd{color:#8a6a2c}"+
 ".tdj p{margin:0;font-size:.72rem;line-height:1.45;font-weight:500;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}"+
 ".tdj small{margin-top:auto;font-size:.56rem;opacity:.65}.tdj .fv{position:absolute;right:4px;bottom:2px;border:0!important;background:none!important;font-size:.9rem;padding:4px!important;line-height:1;width:auto}.tdj .hr{position:absolute;right:7px;top:6px;font-size:.7rem}"+
 ".tdemp{grid-column:1/-1;text-align:center;font-size:.74rem;color:rgba(243,232,216,.55);margin:8px 0}"+
 "#tdn .seg button{font-size:.72rem;padding:5px 12px}#tdn .seg button.on{background:rgba(201,164,92,.22);border-color:"+G+"}"+
 "@media (prefers-reduced-motion:reduce){.tdcw,.tdmv .m,.tdturn i{animation:none}.tdc3,.tdj3{transition:none}}";
 st.textContent+=
 ".tdturn span{font-size:.7rem;padding:4px 12px;letter-spacing:.02em;border-color:rgba(232,194,122,.35)}"+
 ".tdst{min-height:150px}.tdecks{gap:14px}"+
 ".tdk{width:min(26vw,100px);aspect-ratio:3/4.2}.tdl{border-radius:11px;border:1px solid rgba(232,194,122,.8)}"+
 ".tdl.l1{transform:translate(4px,-4px) rotate(4deg)}.tdl.l2{transform:translate(2px,-2px) rotate(2deg)}"+
 ".tdl.l3{gap:3px;box-shadow:0 10px 18px -10px rgba(94,16,48,.8),inset 0 0 0 3px rgba(94,16,48,.55),inset 0 0 0 4px rgba(232,194,122,.6)}"+
 ".tdl b{font-size:1.35rem}.tdl em{font-size:.78rem;letter-spacing:.06em}.tdl small{font-size:.56rem}"+
 ".tdk-h .tdl{background:linear-gradient(160deg,#241018,#0d0508);border-color:rgba(232,194,122,.9)}.tdk-h .tdl.l3{background:radial-gradient(circle at 50% 36%,rgba(232,194,122,.28),transparent 60%),radial-gradient(rgba(232,194,122,.18) 1px,transparent 1.4px) 0 0/11px 11px,linear-gradient(160deg,#2a121b,#0d0508);color:#e8c27a}"+
 ".tdcw{width:min(52vw,186px)}.tdf{padding:16px 12px;gap:9px;border-radius:14px}.tdbk2{border-radius:14px;font-size:2.2rem}.tdf p{font-size:.88rem;line-height:1.5}.tdbd{font-size:.6rem;padding:2px 10px}.tdf:before,.tdf:after{font-size:.7rem}"+
 ".tdact{width:min(76vw,250px);gap:6px}.tdact button{padding:8px 12px;font-size:.8rem;border-radius:10px}.tdact textarea{min-height:60px;font-size:.84rem;border-radius:10px}.tdnt{font-size:.66rem}"+
 ".tde{width:min(46vw,170px)}.tdes{width:30px;height:30px;margin:-15px 0 0 -15px;font-size:.8rem}"+
 ".tdsec{font-size:.74rem;letter-spacing:.06em;margin:14px 2px 6px;color:#e8c27a;opacity:.9;display:flex;align-items:center;gap:8px}.tdsec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(232,194,122,.45),transparent)}"+
 ".tdmv{width:104px}.tdmv .m{height:68px}.tdmv .m i{width:24px;height:24px;margin:-12px 0 0 -12px;font-size:.68rem}.tdmv small{font-size:.62rem}"+
 ".tdjar{gap:8px}.tdj{height:128px}.tdjf,.tdjb{padding:9px 9px;border-radius:11px}.tdj p{font-size:.7rem;line-height:1.4;-webkit-line-clamp:4}.tdjb p{-webkit-line-clamp:5}.tdj small{font-size:.56rem}.tdj b.bd{font-size:.54rem;padding:1px 8px}"+
 ".seg button{padding:6px 10px;font-size:.76rem}";
 document.head.appendChild(st);

 /* ---------- কাঠামো ---------- */
 function deck(k,sub){return '<button class="tdk tdk-'+k+'" data-k="'+k+'" aria-label="'+BD[k]+' কার্ড তোলো"><span class="tdl l1"></span><span class="tdl l2"></span><span class="tdl l3"><b>♥</b><em>'+BD[k]+'</em><small>'+sub+'</small></span></button>'}
 var wrap=document.createElement("div");wrap.id="tdn";
 var FL='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#e8c27a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c.6 3.6-3.6 5.2-3.6 9.6a3.9 3.9 0 0 0 7.2 2.1c.9-1.5.6-3.2-.4-4.5-.3 1.3-1 2-2 2.3.9-3 .6-5.8-1.2-9.5z"/></svg>';
 wrap.innerHTML='<div class="tdturn" id="tdturn"></div><div class="tdst" id="tdst"><div class="tdecks">'+deck("t","সত্যি বলো")+deck("d","করে দেখাও")+'<button class="tdk tdk-h" id="tdHot" aria-label="তপ্ত ধাপ"><span class="tdl l1"></span><span class="tdl l2"></span><span class="tdl l3">'+FL+'<em>তপ্ত</em><small>শুধু আমরা</small></span></button></div><div class="tdrev" id="tdrev"></div><div class="tdenv" id="tdenv"></div></div>'+
  '<div id="tdinw" style="display:none"><div class="tdsec">নতুন খাম</div><div class="tdib" id="tdinb2"></div></div>'+
  '<div class="tdsec">আমাদের কার্ডের ঝুলি</div><div class="seg"><button id="tjA" class="on">সব</button><button id="tjF">প্রিয়</button></div><div class="tdjar" id="tdjar"></div>';
 var play=$("play");play.parentNode.insertBefore(wrap,play);play.style.display="none";
 var two=$("bt")&&$("bt").parentNode;if(two)two.style.display="none";
 var old=$("tdx");if(old)old.style.display="none";
 var stage=$("tdst"),rev=$("tdrev"),envEl=$("tdenv");

 /* ---------- কার্ড তোলা ও উল্টানো ---------- */
 function face(k,x){return '<div class="tdcw"><div class="tdc3" id="tdc3"><div class="tdf f-'+k+'"><span class="tdbd">'+BD[k]+'</span><p>'+esc(x)+'</p></div><div class="tdbk2">♥</div></div></div>'}
 function flip(){var c=$("tdc3");if(!c)return;setTimeout(function(){c.classList.add("show")},RM?0:380)}
 function closeRev(){stage.classList.remove("rv");rev.innerHTML="";cur=null;openId=null;busy=false}
 function draw(k){
  if(busy||!window.DB||!WHO)return;
  var x=TDX.pick(k);if(!x){alert("তালিকা খালি, আগে কার্ড যোগ করো।");return}
  cur={k:k,x:x};vib(25);showDraw()}
 function showDraw(){
  stage.classList.add("rv");
  rev.innerHTML=face(cur.k,cur.x)+'<div class="tdact"><div class="row"><button id="tdSend">'+esc(nmOf(PW))+'কে পাঠাও</button><button class="ghost" id="tdAgain">অন্যটা</button></div><button class="ghost" id="tdBack" style="padding:6px 16px;font-size:.8rem">← ডেকে ফেরো</button><p class="tdnt">ওরও পাস দেওয়ার অধিকার আছে 🌸</p></div>';
  flip();
  $("tdSend").onclick=sendCard;$("tdAgain").onclick=function(){var k=cur.k,x=TDX.pick(k);if(x){cur.x=x;showDraw()}};$("tdBack").onclick=closeRev}
 document.querySelectorAll(".tdk[data-k]").forEach(function(b){b.onclick=function(){draw(b.getAttribute("data-k"))}});
 $("tdHot").onclick=function(){if(window.HOT)HOT.open();else alert("তপ্ত ধাপ লোড হয়নি")};

 /* ---------- খামে পাঠানো ---------- */
 function sendCard(){
  if(busy||!cur)return;busy=true;var k=cur.k,x=cur.x;
  $("tdSend").disabled=true;
  DB.collection("dares").add({for:PW,from:WHO,kind:k,text:x,t:Date.now(),done:false,auto:1}).then(function(){
   if(window.logEv)logEv((k==="t"?"একটা ট্রুথ":"একটা ডেয়ার")+" পাঠিয়েছে 🎴","td");
   envelope(k,x)}).catch(function(e){busy=false;$("tdSend").disabled=false;var n=document.querySelector(".tdnt");if(n)n.textContent="পাঠানো যায়নি: "+(e&&e.code||"")})}
 function envelope(k,x){
  rev.style.opacity="0";
  envEl.innerHTML='<div class="tde" id="tde"><div class="tdeb"></div><div class="tdec f-'+k+'"><span>'+esc(x)+'</span></div><div class="tdef"></div><div class="tdefl"></div><div class="tdes">💗</div></div>';
  envEl.classList.add("on");
  var e=$("tde");
  var q=RM?[0,0,0,0,0]:[500,1350,1950,2500,3600];
  setTimeout(function(){e.classList.add("ins")},q[0]);
  setTimeout(function(){e.classList.add("cls")},q[1]);
  setTimeout(function(){e.classList.add("seal");vib([30,40,30])},q[2]);
  setTimeout(function(){e.classList.add("fly");if(window.burst)burst()},q[3]);
  setTimeout(function(){envEl.classList.remove("on");envEl.innerHTML="";rev.style.opacity="";closeRev();
   var n=$("tdturn");n.innerHTML='<span><i></i>'+esc(nmOf(PW))+'র কাছে খাম চলে গেছে ✓</span>';setTimeout(turn,2600)},q[4])}

 /* ---------- ও খাম খুলে উত্তর/পাস ---------- */
 function openRecv(o){
  if(busy)return;openId=o.id;var k=o.x.kind;
  stage.classList.add("rv");
  rev.innerHTML=face(k,o.x.text)+'<div class="tdact"><textarea id="tdAns" maxlength="400" placeholder="'+(k==="t"?"তোমার উত্তর লেখো…":"কেমন হলো, দু-এক কথা (ইচ্ছে হলে)…")+'"></textarea><div class="row"><button id="tdOk">'+(k==="t"?"উত্তর পাঠাও":"করে ফেলেছি ✓")+'</button><button class="ghost" id="tdPass">আজ থাক</button></div><button class="ghost" id="tdBack" style="padding:6px 16px;font-size:.8rem">← পরে দেখব</button><p class="tdnt">পাস দেওয়ার অধিকার সবসময় আছে, কোনো সমস্যা নেই 🌸</p></div>';
  flip();stage.scrollIntoView({behavior:"smooth",block:"center"});
  $("tdBack").onclick=closeRev;
  $("tdOk").onclick=function(){var v=$("tdAns").value.trim();if(k==="t"&&!v){$("tdAns").focus();return}answer(o,{done:true,ans:v,ansBy:WHO,ansT:Date.now()},"একটা কার্ডের উত্তর দিয়েছে 💌")};
  $("tdPass").onclick=function(){answer(o,{done:true,pass:true,ansBy:WHO,ansT:Date.now()},"একটা কার্ড পাস দিয়েছে 🌸")}}
 function answer(o,data,msg){
  $("tdOk").disabled=true;$("tdPass").disabled=true;
  DB.collection("dares").doc(o.id).update(data).then(function(){
   if(window.logEv)logEv(msg,"td");if(window.burst&&!data.pass)burst();closeRev();
   $("tdturn").innerHTML='<span><i></i>উত্তর চলে গেছে ✓</span>';setTimeout(turn,2200)})
  .catch(function(e){$("tdOk").disabled=false;$("tdPass").disabled=false;var n=document.querySelector(".tdnt");if(n)n.textContent="পাঠানো যায়নি: "+(e&&e.code||"")})}

 /* ---------- পালা ---------- */
 function all(){return TDX.sent().concat(TDX.recv()).sort(function(a,b){return b.x.t-a.x.t})}
 function turn(){
  var a=all(),L=a[0],t=$("tdturn");if(!t||busy)return;var s;
  if(!L)s="শুরু করো, তোমার পালা ✨";
  else if(L.x.from===WHO)s=L.x.done?"এবার "+nmOf(PW)+"র পালা":nmOf(PW)+"র উত্তরের অপেক্ষা…";
  else s=L.x.done?"এবার তোমার পালা ✨":nmOf(PW)+"র কার্ড অপেক্ষা করছে, উত্তর দাও";
  t.innerHTML='<span><i></i>'+esc(s)+'</span>'}

 /* ---------- নতুন খাম (ইনবক্স) ---------- */
 function inbox(){
  var p=TDX.recv().filter(function(o){return !o.x.done}).sort(function(a,b){return a.x.t-b.x.t}),w=$("tdinw"),b=$("tdinb2");
  w.style.display=p.length?"":"none";b.innerHTML="";
  p.forEach(function(o){var e=document.createElement("button");e.className="tdmv";e.innerHTML='<div class="m"><i>💗</i></div><small></small>';
   e.lastChild.textContent=nmOf(o.x.from)+"র "+BD[o.x.kind]+" · "+tm(o.x.t);e.onclick=function(){openRecv(o)};b.appendChild(e)})}

 /* ---------- ঝুলি ---------- */
 function fav(o){return !!(o.x.fav&&(o.x.fav[WHO]||o.x.fav[PW]))}
 function jar(){
  var l=$("tdjar");l.innerHTML="";
  var a=all().filter(function(o){return !jarFav||fav(o)}).slice(0,40);
  if(!a.length){l.innerHTML='<p class="tdemp">'+(jarFav?"এখনো কোনো প্রিয় কার্ড নেই। কার্ড উল্টে ❤️ চাপো।":"এখনো কোনো কার্ড নেই। ডেক থেকে একটা তোলো 🎴")+'</p>';return}
  a.forEach(function(o){
   var x=o.x,k=x.kind,d=document.createElement("div");d.className="tdj k-"+k;
   var ans=x.pass?"🌸 পাস দিয়েছে":x.ans?x.ans:x.done?"✓ করে ফেলেছে":"এখনো উত্তর আসেনি…";
   var by=x.ansBy?nmOf(x.ansBy)+" · "+tm(x.ansT):"";
   d.innerHTML='<div class="tdj3"><div class="tdjf"><b class="bd">'+BD[k]+'</b><p></p><small></small>'+(fav(o)?'<span class="hr">❤️</span>':'')+'</div><div class="tdjb"><b class="bd">উত্তর</b><p></p><small></small><button class="fv" aria-label="প্রিয়">'+(fav(o)?"❤️":"🤍")+'</button></div></div>';
   var ps=d.querySelectorAll("p"),sm=d.querySelectorAll("small");
   ps[0].textContent=x.text;sm[0].textContent=nmOf(x.from)+" → "+nmOf(x.for)+" · "+tm(x.t);
   ps[1].textContent=ans;sm[1].textContent=by;
   d.onclick=function(){d.classList.toggle("on")};
   d.querySelector(".fv").onclick=function(ev){ev.stopPropagation();var u={};u["fav."+WHO]=!(x.fav&&x.fav[WHO]);DB.collection("dares").doc(o.id).update(u).catch(function(){})};
   l.appendChild(d)})}
 $("tjA").onclick=function(){jarFav=false;$("tjA").classList.add("on");$("tjF").classList.remove("on");jar()};
 $("tjF").onclick=function(){jarFav=true;$("tjF").classList.add("on");$("tjA").classList.remove("on");jar()};

 function upd(){turn();inbox();jar()}
 TDX.upd=upd;upd();
})();
