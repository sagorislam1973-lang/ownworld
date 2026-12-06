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
 st.textContent=`
 #tdn{margin:2px 0 4px}
 .tdturn{display:flex;justify-content:center;margin:0 0 10px}
 .tdturn span{display:inline-flex;align-items:center;gap:7px;padding:4px 13px;border-radius:999px;background:var(--glass);border:1px solid var(--line);font-size:.76rem;font-weight:600;color:var(--ink)}
 .tdturn i{width:7px;height:7px;border-radius:50%;background:var(--rose);animation:tdpl 1.8s ease-in-out infinite}
 @keyframes tdpl{0%,100%{box-shadow:0 0 0 0 rgba(224,53,107,.5)}50%{box-shadow:0 0 0 6px rgba(224,53,107,0)}}
 .tdst{position:relative;min-height:158px;display:flex;align-items:center;justify-content:center}
 .tdecks{display:flex;gap:22px;justify-content:center}.tdst.rv .tdecks{display:none}
 /* ডেক: অ্যাপের নিজের গোলাপি ধাঁচে */
 .tdk{position:relative;width:min(30vw,116px);aspect-ratio:3/4.1;border:0;background:none;padding:0;box-shadow:none;border-radius:0;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.2,1.4,.4,1)}
 .tdk:active{transform:translateY(-6px) scale(1.03)}
 .tdl{position:absolute;inset:0;border-radius:16px;border:1.5px solid var(--rose2);background:linear-gradient(160deg,#fff,#ffe4ee)}
 .tdk-d .tdl{background:linear-gradient(160deg,var(--rose2),var(--rose));border-color:var(--rose)}
 .tdl.l1{transform:translate(5px,-5px) rotate(4deg);opacity:.55}.tdl.l2{transform:translate(2.5px,-2.5px) rotate(2deg);opacity:.8}
 .tdl.l3{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:var(--rose);box-shadow:0 12px 22px -10px rgba(224,53,107,.5);background:radial-gradient(var(--line) 1px,transparent 1.4px) 0 0/11px 11px,linear-gradient(160deg,#fff,#ffe4ee)}
 .tdk-d .tdl.l3{color:#fff;background:radial-gradient(rgba(255,255,255,.28) 1px,transparent 1.4px) 0 0/11px 11px,linear-gradient(160deg,var(--rose2),var(--rose))}
 .tdl svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;margin-bottom:2px}
 .tdl em{font-style:normal;font-weight:700;font-size:.92rem;font-family:"Tiro Bangla",serif;font-weight:400}.tdl small{font-size:.62rem;opacity:.85}
 /* তোলা কার্ড */
 .tdrev{display:none;flex-direction:column;align-items:center;gap:12px;width:100%}.tdst.rv .tdrev{display:flex}
 .tdcw{perspective:1000px;width:min(56vw,208px);aspect-ratio:3/4.1;animation:tdin .7s cubic-bezier(.2,1.2,.4,1)}@keyframes tdin{from{transform:translateY(60px) scale(.75) rotate(-6deg);opacity:0}}
 .tdc3{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateY(180deg);transition:transform .95s cubic-bezier(.3,1.1,.4,1)}.tdc3.show{transform:rotateY(0)}
 .tdf,.tdbk2{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-sizing:border-box}
 .tdbk2{transform:rotateY(180deg);display:flex;align-items:center;justify-content:center;font-size:2.4rem;color:#fff;background:radial-gradient(rgba(255,255,255,.28) 1px,transparent 1.4px) 0 0/11px 11px,linear-gradient(160deg,var(--rose2),var(--rose));box-shadow:0 18px 32px -14px rgba(224,53,107,.6)}
 .tdf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px 16px;text-align:center;box-shadow:0 18px 32px -14px rgba(224,53,107,.55)}
 .tdf.f-t{background:linear-gradient(160deg,#fff,#ffe6ef);color:#4A1530;border:1.5px solid var(--rose2)}
 .tdf.f-d{background:linear-gradient(160deg,var(--rose2),var(--rose));color:#fff;border:1.5px solid var(--rose)}
 .tdf:before,.tdf:after{content:'♥';position:absolute;font-size:.75rem;opacity:.5}.tdf:before{top:9px;left:13px}.tdf:after{bottom:9px;right:13px;transform:rotate(180deg)}
 .tdbd{font-size:.64rem;font-weight:700;letter-spacing:.06em;padding:2px 11px;border-radius:999px}.f-t .tdbd{background:var(--rose);color:#fff}.f-d .tdbd{background:#fff;color:var(--rose)}
 .tdf p{margin:0;font-family:"Tiro Bangla","Hind Siliguri",serif;font-size:.96rem;line-height:1.55}
 .tdact{display:flex;flex-direction:column;gap:7px;align-items:center;width:min(80vw,270px)}.tdact .row{display:flex;gap:8px;width:100%}
 .tdact button{width:auto;flex:1;padding:9px 12px;font-size:.84rem}
 .tdact textarea{width:100%;min-height:64px;border-radius:14px;border:1.5px solid var(--line);background:var(--glass);color:var(--ink);padding:9px 12px;font:inherit;font-size:.88rem;resize:none}
 .tdnt{font-size:.68rem;color:var(--soft);text-align:center;margin:0}
 /* খাম */
 .tdenv{position:absolute;inset:0;display:none;align-items:center;justify-content:center;perspective:900px;pointer-events:none;z-index:6}.tdenv.on{display:flex}
 .tde{position:relative;width:min(48vw,176px);aspect-ratio:3/2;opacity:0;transform:translateY(50px) scale(.85);transition:transform .55s cubic-bezier(.2,1.3,.4,1),opacity .3s}.tdenv.on .tde{opacity:1;transform:none}
 .tdeb{position:absolute;inset:0;border-radius:10px;background:linear-gradient(#ffb3cb,#ff8fb1);box-shadow:0 16px 28px -12px rgba(224,53,107,.65)}
 .tdec{position:absolute;left:12px;right:12px;top:-62%;height:92%;border-radius:9px;display:flex;align-items:center;justify-content:center;padding:8px;font-size:.6rem;text-align:center;overflow:hidden;transition:transform .85s cubic-bezier(.5,0,.3,1)}.tdec.f-t{background:#fff;color:#4A1530}.tdec.f-d{background:var(--rose);color:#fff}
 .tde.ins .tdec{transform:translateY(66%)}
 .tdef{position:absolute;inset:0;border-radius:10px;background:linear-gradient(#ffe1ec,#ffc4d8);clip-path:polygon(0 0,50% 54%,100% 0,100% 100%,0 100%)}
 .tdefl{position:absolute;left:0;right:0;top:0;height:56%;transform-origin:top;transform:rotateX(180deg);background:linear-gradient(#ff9fbd,#f2789f);clip-path:polygon(0 0,100% 0,50% 100%);transition:transform .55s ease-in-out}.tde.cls .tdefl{transform:rotateX(0)}
 .tdes{position:absolute;left:50%;top:54%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,var(--rose2),var(--rose));color:#fff;display:flex;align-items:center;justify-content:center;font-size:.8rem;transform:scale(0);transition:transform .4s cubic-bezier(.2,1.9,.4,1);box-shadow:0 4px 10px rgba(160,20,70,.4)}.tde.seal .tdes{transform:scale(1)}
 .tde.fly{transition:transform .95s cubic-bezier(.5,0,.85,.4),opacity .95s;transform:translate(70px,-280px) rotate(14deg) scale(.45);opacity:0}
 /* নতুন খাম */
 .tdsec{font-size:.8rem;font-weight:600;margin:14px 2px 7px;color:var(--soft);display:flex;align-items:center;gap:8px}.tdsec:after{content:'';flex:1;height:1px;background:var(--line)}
 .tdib{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:none}.tdib::-webkit-scrollbar{display:none}
 .tdmv{flex:0 0 auto;width:108px;border:0;background:none;padding:0;text-align:center;box-shadow:none;border-radius:0;color:var(--ink)}
 .tdmv .m{position:relative;height:70px;border-radius:10px;background:linear-gradient(#ffb3cb,#ff8fb1);box-shadow:0 10px 18px -10px rgba(224,53,107,.7);animation:tdwb 2.4s ease-in-out infinite}@keyframes tdwb{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
 .tdmv .m:before{content:'';position:absolute;inset:0;border-radius:10px;background:linear-gradient(#ffe1ec,#ffc4d8);clip-path:polygon(0 0,50% 54%,100% 0,100% 100%,0 100%)}
 .tdmv .m:after{content:'';position:absolute;left:0;right:0;top:0;height:56%;background:linear-gradient(#ff9fbd,#f2789f);clip-path:polygon(0 0,100% 0,50% 100%)}
 .tdmv .m i{position:absolute;left:50%;top:54%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,var(--rose2),var(--rose));color:#fff;display:flex;align-items:center;justify-content:center;font-size:.66rem;z-index:2;font-style:normal}
 .tdmv small{display:block;margin-top:6px;font-size:.66rem;color:var(--soft)}
 /* ঝুলি */
 .tdseg{display:flex;gap:6px;margin-bottom:2px}
 .tdseg button{flex:1;width:auto;padding:6px 10px;font-size:.78rem;background:var(--glass);color:var(--soft);border:1px solid var(--line);box-shadow:none}
 .tdseg button.on{background:linear-gradient(135deg,var(--rose2),var(--rose));color:#fff;border-color:transparent}
 .tdjar{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:9px}.tdj{perspective:800px;height:130px;cursor:pointer}
 .tdj3{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.1,.4,1)}.tdj.on .tdj3{transform:rotateY(180deg)}
 .tdjf,.tdjb{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;padding:10px;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;overflow:hidden;box-shadow:0 8px 18px -12px rgba(224,53,107,.6)}
 .tdj.k-t .tdjf{background:linear-gradient(160deg,#fff,#ffeaf1);color:#4A1530;border:1px solid var(--rose2)}
 .tdj.k-d .tdjf{background:linear-gradient(160deg,var(--rose2),var(--rose));color:#fff;border:1px solid var(--rose)}
 .tdjb{transform:rotateY(180deg);background:var(--bg);color:var(--ink);border:1px solid var(--line)}
 .tdj b.bd{align-self:flex-start;font-size:.56rem;letter-spacing:.05em;padding:1px 9px;border-radius:999px;background:var(--rose);color:#fff}.tdj.k-d .tdjf b.bd{background:#fff;color:var(--rose)}
 .tdj p{margin:0;font-size:.72rem;line-height:1.42;font-weight:500;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.tdjb p{-webkit-line-clamp:5}
 .tdj small{margin-top:auto;font-size:.58rem;opacity:.75}.tdj .fv{position:absolute;right:5px;bottom:3px;width:auto;border:0;background:none;font-size:1rem;padding:4px;box-shadow:none;line-height:1}.tdj .hr{position:absolute;right:8px;top:7px;font-size:.78rem}
 .tdemp{grid-column:1/-1;text-align:center;font-size:.8rem;color:var(--soft);margin:8px 0}
 @media (prefers-reduced-motion:reduce){.tdcw,.tdmv .m,.tdturn i{animation:none}.tdc3,.tdj3{transition:none}}
 `;
 document.head.appendChild(st);

 /* ---------- কাঠামো ---------- */
 function deck(k,sub){return '<button class="tdk tdk-'+k+'" data-k="'+k+'" aria-label="'+BD[k]+' কার্ড তোলো"><span class="tdl l1"></span><span class="tdl l2"></span><span class="tdl l3"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.6A5 5 0 0 1 12 7.6a5 5 0 0 1 9.3 3.3c-1.8 5-9.3 9.6-9.3 9.6z"/></svg><em>'+BD[k]+'</em><small>'+sub+'</small></span></button>'}
 var wrap=document.createElement("div");wrap.id="tdn";
 wrap.innerHTML='<div class="tdturn" id="tdturn"></div><div class="tdst" id="tdst"><div class="tdecks">'+deck("t","সত্যি বলো")+deck("d","করে দেখাও")+'</div><div class="tdrev" id="tdrev"></div><div class="tdenv" id="tdenv"></div></div>'+
  '<div id="tdinw" style="display:none"><div class="tdsec">নতুন খাম</div><div class="tdib" id="tdinb2"></div></div>'+
  '<div class="tdsec">আমাদের কার্ডের ঝুলি</div><div class="tdseg"><button id="tjA" class="on">সব</button><button id="tjF">প্রিয়</button></div><div class="tdjar" id="tdjar"></div>';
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
 document.querySelectorAll(".tdk").forEach(function(b){b.onclick=function(){draw(b.getAttribute("data-k"))}});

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
 function all(){return TDX.sent().concat(TDX.recv()).filter(function(o){return !(o.x.del&&o.x.del[WHO])}).sort(function(a,b){return b.x.t-a.x.t})}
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
 /* ---------- বাছাই ও ডিলিট (কার্ড চেপে ধরলে শুরু) ---------- */
 var selSet={},pressT=0,lpFired=false,confirmT=0,shownIds=[];
 var st2=document.createElement("style");
 st2.textContent="#tdselbar{display:none;position:sticky;top:6px;z-index:8;align-items:center;gap:8px;flex-wrap:wrap;background:var(--glass);border:1.5px solid var(--rose);border-radius:16px;padding:8px 10px;margin-top:9px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}"+
  "#tdselbar span{flex:1;font-weight:600;font-size:.9rem;min-width:90px}#tdselbar button{width:auto;padding:7px 12px;font-size:.84rem;margin:0}"+
  ".tdj{position:relative;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.tdj.sel{outline:3px solid var(--rose);outline-offset:-3px;border-radius:16px}"+
  ".tdselm .tdj:before{content:'';position:absolute;top:6px;left:8px;z-index:5;width:22px;height:22px;border-radius:50%;border:2px solid var(--rose);background:var(--glass);box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:.8rem;line-height:1;color:#fff}"+
  ".tdselm .tdj.sel:before{content:'✓';background:var(--rose)}";
 document.head.appendChild(st2);
 function ensureBar(){var l=$("tdjar"),b=$("tdselbar");if(b)return b;
  var h=document.createElement("p");h.className="hint";h.style.cssText="text-align:center;margin:8px 0 0;font-size:.76rem";h.textContent="💡 কার্ড চেপে ধরলে বাছাই শুরু হয়, তারপর যতগুলো ইচ্ছা বেছে একসাথে ডিলিট করা যায়।";
  l.parentNode.insertBefore(h,l);b=document.createElement("div");b.id="tdselbar";l.parentNode.insertBefore(b,l);return b}
 function syncSel(){var l=$("tdjar"),b=ensureBar(),ids=Object.keys(selSet),n=ids.length;
  l.classList.toggle("tdselm",n>0);
  [].forEach.call(l.children,function(c){var id=c.getAttribute&&c.getAttribute("data-id");if(id)c.classList.toggle("sel",!!selSet[id])});
  if(!n){b.style.display="none";return}
  b.style.display="flex";b.innerHTML="";
  var sp=document.createElement("span");sp.textContent="✓ "+bn(n)+" টা বাছা";b.appendChild(sp);
  var a1=document.createElement("button");a1.className="ghost";a1.textContent="সব বাছো";a1.onclick=function(){shownIds.forEach(function(id){selSet[id]=1});syncSel()};b.appendChild(a1);
  var dl=document.createElement("button");dl.textContent=confirmT?"নিশ্চিত? আবার চাপো":"🗑️ ডিলিট";
  dl.onclick=function(){if(!confirmT){confirmT=setTimeout(function(){confirmT=0;syncSel()},4000);syncSel();return}clearTimeout(confirmT);confirmT=0;doDelete()};b.appendChild(dl);
  var x=document.createElement("button");x.className="ghost";x.textContent="✕";x.setAttribute("aria-label","বাতিল");x.onclick=function(){selSet={};clearTimeout(confirmT);confirmT=0;syncSel()};b.appendChild(x)}
 function tellSel(t){if(typeof toast==="function")toast(t)}
 function doDelete(){var ids=Object.keys(selSet).slice(0,400);if(!ids.length)return;var col=DB.collection("dares"),b=DB.batch();
  ids.forEach(function(id){b.delete(col.doc(id))});
  b.commit().then(function(){selSet={};syncSel();tellSel("কার্ড ডিলিট হয়েছে 🗑️")}).catch(function(){
   /* ডিলিটের অনুমতি না থাকলে শুধু নিজের দিক থেকে লুকিয়ে ফেলা */
   var b2=DB.batch();ids.forEach(function(id){var u={};u["del."+WHO]=true;b2.update(col.doc(id),u)});
   b2.commit().then(function(){selSet={};syncSel();jar();tellSel("শুধু তোমার দিক থেকে সরানো হলো 🗑️")}).catch(function(e){tellSel("ডিলিট হয়নি: "+(e&&e.code||""))})})}
 function tog(id){if(selSet[id])delete selSet[id];else selSet[id]=1;syncSel()}
 function jar(){
  var l=$("tdjar");l.innerHTML="";
  var a=all().filter(function(o){return !jarFav||fav(o)}).slice(0,200);shownIds=a.map(function(o){return o.id});Object.keys(selSet).forEach(function(id){if(shownIds.indexOf(id)<0)delete selSet[id]});
  if(!a.length){l.innerHTML='<p class="tdemp">'+(jarFav?"এখনো কোনো প্রিয় কার্ড নেই। কার্ড উল্টে ❤️ চাপো।":"এখনো কোনো কার্ড নেই। ডেক থেকে একটা তোলো 🎴")+'</p>';syncSel();return}
  a.forEach(function(o){
   var x=o.x,k=x.kind,d=document.createElement("div");d.className="tdj k-"+k;
   var ans=x.pass?"🌸 পাস দিয়েছে":x.ans?x.ans:x.done?"✓ করে ফেলেছে":"এখনো উত্তর আসেনি…";
   var by=x.ansBy?nmOf(x.ansBy)+" · "+tm(x.ansT):"";
   d.innerHTML='<div class="tdj3"><div class="tdjf"><b class="bd">'+BD[k]+'</b><p></p><small></small>'+(fav(o)?'<span class="hr">❤️</span>':'')+'</div><div class="tdjb"><b class="bd">উত্তর</b><p></p><small></small><button class="fv" aria-label="প্রিয়">'+(fav(o)?"❤️":"🤍")+'</button></div></div>';
   var ps=d.querySelectorAll("p"),sm=d.querySelectorAll("small");
   ps[0].textContent=x.text;sm[0].textContent=nmOf(x.from)+" → "+nmOf(x.for)+" · "+tm(x.t);
   ps[1].textContent=ans;sm[1].textContent=by;
   d.setAttribute("data-id",o.id);
   d.addEventListener("pointerdown",function(e){lpFired=false;d._p=[e.clientX,e.clientY];clearTimeout(pressT);pressT=setTimeout(function(){lpFired=true;selSet[o.id]=1;try{if(navigator.vibrate)navigator.vibrate(30)}catch(x){}syncSel()},480)});
   d.addEventListener("pointermove",function(e){if(d._p&&Math.hypot(e.clientX-d._p[0],e.clientY-d._p[1])>10)clearTimeout(pressT)});
   ["pointerup","pointercancel","pointerleave"].forEach(function(ev){d.addEventListener(ev,function(){clearTimeout(pressT)})});
   d.addEventListener("contextmenu",function(e){e.preventDefault()});
   d.onclick=function(){if(lpFired){lpFired=false;return}if($("tdjar").classList.contains("tdselm")){tog(o.id);return}d.classList.toggle("on")};
   d.querySelector(".fv").onclick=function(ev){ev.stopPropagation();if($("tdjar").classList.contains("tdselm")){tog(o.id);return}var u={};u["fav."+WHO]=!(x.fav&&x.fav[WHO]);DB.collection("dares").doc(o.id).update(u).catch(function(){})};
   l.appendChild(d)});syncSel()}
 $("tjA").onclick=function(){jarFav=false;$("tjA").classList.add("on");$("tjF").classList.remove("on");jar()};
 $("tjF").onclick=function(){jarFav=true;$("tjF").classList.add("on");$("tjA").classList.remove("on");jar()};

 function upd(){turn();inbox();jar()}
 TDX.upd=upd;upd();
})();
