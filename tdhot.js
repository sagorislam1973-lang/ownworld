/* ===== ট্রুথ এন্ড ডেয়ারের ভেতরে তৃতীয় অপশন: "তপ্ত লুডু" (লাইভ, দুজনের) =====
   • পাশা ফেলে যত ঘর এগোনো যায়, সেই নম্বরের কার্ড ওঠে। লেখা ঝাপসা থাকে, আঙুল ধরে রাখলে দেখা যায়।
   • কার্ডের তালিকা দুজনেই বদলাতে পারে (meta/tdhot)। খেলার অবস্থা meta/tdludo-তে, দুজনের ফোনে একসাথে চলে।
   • "আজ থাক" সবসময় এক চাপে। নোটিফিকেশনে কার্ডের লেখা যায় না। কার্ড কোথাও জমা হয় না। */
(function(){
 var tab=$("td"),tdn=$("tdn");if(!tab||!tdn)return;
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 var MAXH=60;
 var HOT=["তোমার সবচেয়ে হট ইনার পরা একটা ছবি পাঠাও।","শুধু ওড়না পরে, শৈল্পিকভাবে শরীর ঢেকে একটা ছবি দাও।","চুল সামনে রেখে বুকের অংশ আড়াল করে একটা ছবি দাও।","তোমার সবচেয়ে সেক্সি নাইটড্রেস পরা ছবি পাঠাও।","বিছানায় শুয়ে একটা হট মিরর সেলফি দাও।","তোমার ঠোঁটের একটা ক্লোজআপ ছবি পাঠাও।","এমন একটা ছবি দাও যেটা দেখে আমার তোমাকে কিস করতে ইচ্ছা করবে।","তোমার সবচেয়ে সেক্সি পোজে একটা ছবি পাঠাও।","শুধু বড় শার্ট পরে একটা ছবি দাও।","তোমার সবচেয়ে হট তিনটা সেলফি পাঠাও।","২০ সেকেন্ডের একটা সেক্সি ভিডিও পাঠাও।","ক্যামেরার সামনে আমার নাম নিয়ে একটা দুষ্টু কথা বলো।","তোমার সবচেয়ে হট লুক দেখিয়ে ভিডিও পাঠাও।","ক্যামেরার সামনে একটা কিস দাও।","একটা সেক্সি ডান্স ভিডিও পাঠাও।","আমাকে উদ্দেশ্য করে একটা Naughty Voice Video বানাও।","তোমার পছন্দের অন্তরঙ্গ মুহূর্ত অভিনয় করে দেখাও।","৩০ সেকেন্ড আমার দিকে তাকিয়ে Seductive Expression দাও।","আমার কোন বডি পার্ট তোমার সবচেয়ে বেশি হট লাগে?","আমাকে নিয়ে তোমার সবচেয়ে Dirty Fantasy কী?","আমার সঙ্গে অন্তরঙ্গ হওয়ার সবচেয়ে পছন্দের জায়গা কোনটা?","তোমার সবচেয়ে গোপন Sexual Desire বলো।","আমার কোন Touch তোমাকে সবচেয়ে বেশি Turn On করে?","কখনো আমাকে নিয়ে সেক্সুয়াল ড্রিম দেখেছ?","তোমার সবচেয়ে পছন্দের Kissing Style কোনটা?","আমার সঙ্গে কোন নতুন Sexual Experience করতে চাও?","তোমার সবচেয়ে Dirty Confession বলো।","আমাকে নিয়ে তোমার কল্পনার Perfect Night বর্ণনা করো।","আমাকে একটা ৩০ সেকেন্ডের Dirty Voice Note পাঠাও।","ভিডিও কলে তোমার সবচেয়ে সেক্সি লুক দেখাও।","আমার সঙ্গে তোমার সবচেয়ে সাহসী Fantasy Roleplay করো।","তোমার তিনটা Sexual Fantasy Ranking করে বলো।","আমাকে এমন একটা প্রশ্ন করো যার উত্তর দিতে আমি লজ্জায় লাল হয়ে যাব।","তোমার পছন্দের Intimate Outfit পরে ভিডিও কলে আসো।","আমার জন্য একটা নতুন Naughty Mission তৈরি করো।","তোমার জীবনের সবচেয়ে Dirty Secret আমাকে Confess করো।"];
 var custom=null,S={pos:{},turn:"sagor",st:"idle",vis:[]},shown={sagor:0,shima:0},lastRid=null,first=true,animating=false,hideRid=null,diceT=0;
 function cards(){return custom&&custom.length?custom:HOT}
 function N(){return cards().length}
 function nm(w){return(typeof PN!=="undefined"&&PN[w])||"ও"}
 function other(w){return w==="sagor"?"shima":"sagor"}
 function bnum(n){return typeof bn==="function"?bn(n):String(n)}
 function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML}
 function vib(p){try{if(navigator.vibrate&&!document.hidden)navigator.vibrate(p)}catch(e){}}
 function cp(o){return JSON.parse(JSON.stringify(o))}

 /* ---------- স্টাইল ---------- */
 var G="#c9a45c",IV="#f3e8d8",PL="#2a0c1b";
 var st=document.createElement("style");
 st.textContent=
 ".tdmode{display:flex;gap:0;margin:2px auto 12px;width:max-content;border:1px solid rgba(201,164,92,.5);border-radius:999px;padding:3px}"+
 ".tdmode button{width:auto;background:transparent;border:0;color:rgba(243,232,216,.7);font:inherit;font-size:.76rem;padding:6px 18px;border-radius:999px;box-shadow:none;letter-spacing:.03em}.tdmode button.on{background:"+G+";color:"+PL+";font-weight:700}"+
 "#hotw{display:none;position:relative}#td.hot #hotw{display:block}#td.hot > *:not(h2):not(.sub):not(.tdmode):not(#hotw){display:none!important}"+
 ".hglow{position:absolute;left:50%;top:-30px;width:340px;height:220px;margin-left:-170px;background:radial-gradient(closest-side,rgba(232,150,80,.2),transparent);pointer-events:none;animation:hfl 3.6s ease-in-out infinite}@keyframes hfl{0%,100%{opacity:.75;transform:scale(1)}40%{opacity:1;transform:scale(1.06)}70%{opacity:.85}}"+
 ".hhd{text-align:center;position:relative;margin-bottom:8px}.hhd small{display:block;font-size:.62rem;letter-spacing:.32em;color:"+G+";margin-bottom:2px}.hhd b{font-family:var(--serif,inherit);font-size:1.5rem;font-weight:500;color:"+IV+"}"+
 ".hturn{display:flex;justify-content:center;margin:2px 0 10px;position:relative}.hturn span{display:inline-flex;align-items:center;gap:8px;font-size:.8rem;color:"+IV+";padding:5px 14px;border:1px solid rgba(201,164,92,.4);border-radius:999px}.hturn i{width:9px;height:9px;border-radius:50%;animation:tdpl 2s ease-in-out infinite}"+
 ".hboard{position:relative;padding:12px 10px 40px;border:1px solid rgba(201,164,92,.45);border-radius:22px;background:radial-gradient(120% 80% at 50% 0%,rgba(232,150,80,.09),transparent 60%),rgba(20,6,14,.55);box-shadow:inset 0 0 40px rgba(0,0,0,.5)}"+
 ".hgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}"+
 ".ht{aspect-ratio:1;border-radius:50%;border:1px solid rgba(201,164,92,.32);display:flex;align-items:center;justify-content:center;font-family:var(--serif,inherit);font-size:.95rem;color:rgba(243,232,216,.62);background:rgba(255,255,255,.025);position:relative;transition:background .5s,border-color .5s,color .5s}"+
 ".ht.v{background:rgba(201,164,92,.16);border-color:"+G+";color:"+IV+"}.ht.e{visibility:hidden}.ht.cur{box-shadow:0 0 0 2px rgba(232,198,130,.5),0 0 18px rgba(232,150,80,.45)}"+
 ".hstart{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font-size:.66rem;letter-spacing:.3em;color:rgba(201,164,92,.8);padding:3px 18px;border-top:1px solid rgba(201,164,92,.35)}"+
 ".htok{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:700;color:"+PL+";transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1);z-index:3}"+
 ".htok.s{background:radial-gradient(circle at 35% 30%,#fff1c4,#d9a032);box-shadow:0 0 14px rgba(232,198,130,.8)}.htok.h{background:radial-gradient(circle at 35% 30%,#ffd0dc,#d9587f);box-shadow:0 0 14px rgba(232,122,154,.8)}.htok.on{animation:htp 1.6s ease-in-out infinite}@keyframes htp{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}"+
 ".hdice{display:flex;flex-direction:column;align-items:center;gap:12px;margin:18px 0 6px;position:relative}"+
 ".die{width:96px;height:96px;border-radius:20px;background:linear-gradient(145deg,#fbf3e6,#e7d5bd);box-shadow:0 18px 30px -12px #000,inset 0 -4px 8px rgba(120,80,40,.25);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:14px;gap:4px;transition:transform .2s}.die.r{animation:hdr .35s linear infinite}@keyframes hdr{0%{transform:rotate(0) scale(1)}50%{transform:rotate(14deg) scale(1.08)}100%{transform:rotate(0) scale(1)}}"+
 ".die span{border-radius:50%;margin:auto;width:70%;height:70%}.die span.p{background:radial-gradient(circle at 35% 30%,#7a1530,#3a0a1a)}"+
 "#hotw .hbtn{width:auto;min-width:190px;padding:11px 26px;font-size:.92rem;background:#e8c682;color:"+PL+";border:0;font-weight:700;letter-spacing:.04em;border-radius:12px}#hotw .hbtn:disabled{background:transparent;color:rgba(243,232,216,.6);border:1px solid rgba(201,164,92,.4);font-weight:500}"+
 ".hsm{margin:8px auto 0;display:block;font-size:.7rem!important;padding:5px 14px!important;border-color:rgba(243,232,216,.2)!important;color:rgba(243,232,216,.6)!important}"+
 ".hed{margin-top:14px;border:1px solid rgba(201,164,92,.3);border-radius:12px;padding:8px 12px}.hed summary{font-size:.76rem;color:"+G+";letter-spacing:.06em;cursor:pointer}"+
 ".hrow{display:flex;gap:6px;align-items:flex-start;padding:5px 0;border-bottom:1px solid rgba(201,164,92,.12);font-size:.74rem;color:"+IV+"}.hrow span{flex:1;line-height:1.5}.hrow button{width:auto;padding:2px 7px!important;font-size:.8rem!important;border:0!important;background:none!important}"+
 ".hadd{display:flex;gap:6px;margin-top:8px}.hadd input{flex:1;border-radius:10px;border:1px solid rgba(201,164,92,.4);background:rgba(255,255,255,.05);color:"+IV+";padding:7px 10px;font:inherit;font-size:.8rem}"+
 /* স্বাগত পর্দা */
 ".hgate{position:absolute;inset:-6px;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;border-radius:22px;background:rgba(18,5,12,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.hgate.on{display:flex}"+
 ".hgate b{font-family:var(--serif,inherit);font-size:1.3rem;font-weight:500;color:"+IV+"}.hgate p{margin:0;font-size:.84rem;line-height:1.7;color:rgba(243,232,216,.75);max-width:280px}"+
 /* কার্ড পর্দা */
 "#hcard{position:fixed;inset:0;z-index:68;display:none;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 18px) 18px calc(env(safe-area-inset-bottom,0px) + 18px);box-sizing:border-box;background:radial-gradient(80% 60% at 50% 30%,rgba(232,150,80,.2),rgba(14,4,10,.97) 70%);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;transition:opacity .5s}#hcard.on{display:flex}#hcard.in{opacity:1}"+
 ".hcb{width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;transform:translateY(30px);transition:transform .8s cubic-bezier(.2,1.1,.4,1)}#hcard.in .hcb{transform:none}"+
 ".hcn{font-family:var(--serif,inherit);font-size:4.4rem;line-height:1;color:"+G+";opacity:.9}.hcw{font-size:.72rem;letter-spacing:.3em;color:rgba(243,232,216,.7)}"+
 ".hct{width:100%;min-height:190px;display:flex;align-items:center;justify-content:center;padding:26px 22px;box-sizing:border-box;border:1px solid rgba(201,164,92,.55);border-radius:18px;background:rgba(255,255,255,.04);user-select:none;-webkit-user-select:none;touch-action:none;cursor:pointer;position:relative}"+
 ".hct:before{content:'';position:absolute;inset:5px;border:1px solid rgba(201,164,92,.25);border-radius:13px;pointer-events:none}"+
 ".hct p{margin:0;font-family:var(--serif,inherit);font-size:1.4rem;line-height:1.7;color:"+IV+";filter:blur(11px);transition:filter .3s}.hct.rv p{filter:none}"+
 ".hch{font-size:.7rem;color:rgba(243,232,216,.55);margin-top:-6px}.hca{display:flex;gap:10px;width:100%}.hca button{flex:1;width:auto;padding:12px 10px;font-size:.88rem;border-radius:12px}"+
 ".hca .pri{background:#e8c682;color:"+PL+";border:0;font-weight:700}.hca .gh{background:transparent;color:rgba(243,232,216,.8);border:1px solid rgba(243,232,216,.25)}.hcm{font-size:.82rem;color:rgba(243,232,216,.7)}"+
 "@media (prefers-reduced-motion:reduce){.hglow,.htok.on,.die.r,.hturn i{animation:none}.hcb{transition:none}}";
 document.head.appendChild(st);

 /* ---------- কাঠামো ---------- */
 var bar=document.createElement("div");bar.className="tdmode";bar.innerHTML='<button id="tmC" class="on">তাস</button><button id="tmH">তপ্ত লুডু</button>';
 tdn.parentNode.insertBefore(bar,tdn);
 var hw=document.createElement("div");hw.id="hotw";
 hw.innerHTML='<div class="hglow"></div><div class="hhd"><small>মধ্যরাত</small><b>তপ্ত লুডু</b></div><div class="hturn" id="hturn"></div>'+
  '<div class="hboard" id="hboard"><div class="hgrid" id="hgrid"></div><div class="hstart" id="hstart">শুরু</div><i class="htok s" id="tkS">স</i><i class="htok h" id="tkH">শি</i></div>'+
  '<div class="hdice"><div class="die" id="hdie"></div><button class="hbtn" id="hroll">পাশা ফেলো</button></div>'+
  '<details class="hed"><summary id="hsum">কার্ডের তালিকা</summary><div id="hlist"></div><div class="hadd"><input type="text" id="hin" maxlength="220" placeholder="নতুন কার্ড লেখো"><button id="hadd">যোগ</button></div><button class="hsm" id="hdef">ডিফল্ট তালিকা ফিরিয়ে আনো</button></details>'+
  '<button class="hsm" id="hreset">নতুন করে খেলা শুরু</button>'+
  '<div class="hgate" id="hgate"><b>শুধু আমাদের দুজনের</b><p>যেকোনো কার্ডে এক চাপে "আজ থাক" বললেই হবে, কোনো প্রশ্ন নেই। কোনো কার্ড কোথাও জমা থাকে না।</p><button class="hbtn" id="hok">ঢুকছি</button></div>';
 bar.parentNode.insertBefore(hw,bar.nextSibling);
 var ov=document.createElement("div");ov.id="hcard";
 ov.innerHTML='<div class="hcb"><div class="hcn" id="hcn"></div><div class="hcw" id="hcw"></div><div class="hct" id="hct"><p id="hctx"></p></div><div class="hch" id="hch">আঙুল চেপে ধরে রাখলে লেখা দেখা যাবে</div><div class="hca" id="hca"></div><div class="hcm" id="hcm"></div></div>';
 document.body.appendChild(ov);

 /* মোড বদল */
 function mode(m){tab.classList.toggle("hot",m==="h");$("tmC").classList.toggle("on",m!=="h");$("tmH").classList.toggle("on",m==="h");
  if(m==="h"){var g=$("hgate"),ok=false;try{ok=sessionStorage.getItem("hot_ok")==="1"}catch(e){}if(!ok)g.classList.add("on");layout()}}
 $("tmC").onclick=function(){mode("c")};$("tmH").onclick=function(){mode("h")};
 $("hok").onclick=function(){try{sessionStorage.setItem("hot_ok","1")}catch(e){}$("hgate").classList.remove("on");layout()};

 /* ---------- বোর্ড ---------- */
 var grid=$("hgrid");
 function tiles(){
  var n=N(),rows=Math.ceil(n/6);grid.innerHTML="";
  for(var r=rows-1;r>=0;r--)for(var c=0;c<6;c++){
   var k=r%2===0?r*6+c+1:r*6+(6-c),t=document.createElement("div");
   t.className="ht"+(k>n?" e":"");t.setAttribute("data-n",k);if(k<=n)t.textContent=bnum(k);grid.appendChild(t)}}
 function spotXY(n){
  var el=n>0?grid.querySelector('[data-n="'+n+'"]'):$("hstart");if(!el)return null;
  var b=$("hboard"),g=grid,x,y;
  if(n>0){x=g.offsetLeft+el.offsetLeft+el.offsetWidth/2;y=g.offsetTop+el.offsetTop+el.offsetHeight/2}
  else{x=el.offsetLeft+el.offsetWidth/2;y=el.offsetTop-6}
  return[x,y]}
 function layout(){
  var a=shown.sagor||0,b=shown.shima||0,sa=spotXY(a),sb=spotXY(b);if(!sa||!sb)return;
  var same=a===b;
  $("tkS").style.left=(sa[0]-(same?9:0))+"px";$("tkS").style.top=sa[1]+"px";
  $("tkH").style.left=(sb[0]+(same?9:0))+"px";$("tkH").style.top=sb[1]+"px"}
 function paintTiles(){
  var vis=S.vis||[],cur=(S.st==="card")?S.card:0;
  [].forEach.call(grid.children,function(t){var k=+t.getAttribute("data-n");t.classList.toggle("v",vis.indexOf(k)>-1);t.classList.toggle("cur",k===cur&&!animating)})}

 /* ---------- পাশা ---------- */
 var PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 function setDie(n){var d=$("hdie");d.innerHTML="";for(var i=0;i<9;i++){var s=document.createElement("span");if(PIPS[n]&&PIPS[n].indexOf(i)>-1)s.className="p";d.appendChild(s)}}
 setDie(6);

 /* ---------- অবস্থা ও রেন্ডার ---------- */
 function render(){
  var tn=S.turn||"sagor",t=$("hturn"),cardOn=S.st==="card"&&!animating;
  t.innerHTML='<span><i style="background:'+(tn==="sagor"?"#e8c682":"#e87a9a")+'"></i>'+esc(tn===WHO?"এখন তোমার পালা":"এখন "+nm(tn)+"র পালা")+'</span>';
  $("tkS").classList.toggle("on",tn==="sagor");$("tkH").classList.toggle("on",tn==="shima");
  var rb=$("hroll"),can=tn===WHO&&S.st!=="card"&&!animating;
  rb.disabled=!can;rb.textContent=can?"পাশা ফেলো":(animating?"…":(S.st==="card"&&tn===WHO?"কার্ড শেষ করো":nm(tn)+"র পালা"));
  paintTiles();layout();card(cardOn)}
 function onState(d){
  S=d||{pos:{sagor:0,shima:0},turn:"sagor",st:"idle",vis:[]};S.pos=S.pos||{};S.vis=S.vis||[];
  if(first||!S.rid||S.rid===lastRid){
   if(!animating){shown={sagor:S.pos.sagor||0,shima:S.pos.shima||0}}
   first=false;if(S.rid)lastRid=S.rid;render();return}
  lastRid=S.rid;roll(S.roll||1)}
 function roll(r){
  animating=true;render();var d=$("hdie");d.classList.add("r");clearInterval(diceT);
  var t0=Date.now();diceT=setInterval(function(){setDie(1+Math.floor(Math.random()*6))},RM?1000:75);
  setTimeout(function(){
   clearInterval(diceT);d.classList.remove("r");setDie(r);vib(30);
   setTimeout(function(){shown={sagor:S.pos.sagor||0,shima:S.pos.shima||0};layout();
    setTimeout(function(){animating=false;render()},RM?0:800)},350)},RM?100:1000)}
 function save(o){return DB.doc("meta/tdludo").set(o).catch(function(e){$("hcm").textContent="সমস্যা: "+(e&&e.code||"")})}
 $("hroll").onclick=function(){
  if(!window.DB||!WHO||S.turn!==WHO||S.st==="card"||animating)return;
  var r=1+Math.floor(Math.random()*6),n=N(),old=S.pos[WHO]||0,np=((old+r-1)%n)+1,pos={sagor:S.pos.sagor||0,shima:S.pos.shima||0};pos[WHO]=np;
  var vis=(S.vis||[]).slice();if(vis.indexOf(np)<0)vis.push(np);
  save({pos:pos,turn:WHO,st:"card",roll:r,rid:Date.now(),by:WHO,card:np,vis:vis,t:Date.now()});
  if(window.logEv)logEv("তপ্ত লুডুতে চাল দিয়েছে 🔥","td")};
 $("hreset").onclick=function(){if(confirm("নতুন করে শুরু করবে? সবার জায়গা শুরুতে ফিরবে।"))save({pos:{sagor:0,shima:0},turn:S.turn||"sagor",st:"idle",vis:[],t:Date.now()})};

 /* ---------- কার্ড পর্দা ---------- */
 var ct=$("hct");
 function card(on){
  var vis=on&&hideRid!==S.rid;
  if(!vis){if(ov.classList.contains("on")){ov.classList.remove("in");setTimeout(function(){if(!ov.classList.contains("in"))ov.classList.remove("on")},520)}return}
  var c=S.card,txt=cards()[c-1]||"";$("hcn").textContent=bnum(c);$("hctx").textContent=txt;
  $("hcw").textContent=(S.turn===WHO?"তোমার":nm(S.turn)+"র")+" চাল";
  var me=S.turn===WHO,a=$("hca");a.innerHTML="";$("hcm").textContent="";
  if(me){a.innerHTML='<button class="pri" id="hdone">করেছি</button><button class="gh" id="hpass">আজ থাক</button>';$("hdone").onclick=function(){finish("done")};$("hpass").onclick=function(){finish("pass")}}
  else{$("hcm").textContent=nm(S.turn)+" এখন করছে…";a.innerHTML='<button class="gh" id="hhide">সরাও</button>';$("hhide").onclick=function(){hideRid=S.rid;card(false)}}
  if(!ov.classList.contains("on")){ov.classList.add("on");void ov.offsetWidth}ov.classList.add("in")}
 function finish(how){var o=cp(S);o.st="idle";o.turn=other(S.turn);o.last=how;o.t=Date.now();save(o)}
 function rv(v){return function(){ct.classList[v?"add":"remove"]("rv")}}
 ct.addEventListener("pointerdown",function(e){e.preventDefault();ct.classList.add("rv")});
 ["pointerup","pointercancel","pointerleave"].forEach(function(v){ct.addEventListener(v,rv(false))});
 ct.addEventListener("contextmenu",function(e){e.preventDefault()});

 /* ---------- কার্ডের তালিকা (দুজনেই বদলাতে পারে) ---------- */
 function rlist(){
  var a=cards(),l=$("hlist");l.innerHTML="";$("hsum").textContent="কার্ডের তালিকা · "+bnum(a.length)+"টা";
  a.forEach(function(x,i){var r=document.createElement("div");r.className="hrow";r.innerHTML='<span></span><button aria-label="এডিট">✏️</button><button aria-label="মুছো">🗑️</button>';
   r.firstChild.textContent=bnum(i+1)+". "+x;
   r.children[1].onclick=function(){var v=prompt("কার্ডটা বদলাও",x);if(v&&v.trim()&&v.trim()!==x){var c=a.slice();c[i]=v.trim().slice(0,220);sdeck(c)}};
   r.children[2].onclick=function(){if(a.length<=6){alert("অন্তত ৬টা কার্ড রাখতে হবে।");return}if(confirm("কার্ডটা মুছে ফেলবে?")){var c=a.slice();c.splice(i,1);sdeck(c)}};
   l.appendChild(r)});
  $("hadd").disabled=a.length>=MAXH;$("hin").disabled=a.length>=MAXH;$("hin").placeholder=a.length>=MAXH?"সর্বোচ্চ "+bnum(MAXH)+"টা":"নতুন কার্ড লেখো"}
 function sdeck(c){custom=c;DB.doc("meta/tdhot").set({c:c,u:Date.now(),by:WHO}).catch(function(e){$("hcm").textContent="সমস্যা: "+(e&&e.code||"")});tiles();rlist();render()}
 $("hadd").onclick=function(){var v=$("hin").value.trim();if(!v)return;var c=cards().slice();if(c.length>=MAXH)return;c.push(v.slice(0,220));$("hin").value="";sdeck(c)};
 $("hdef").onclick=function(){if(confirm("ডিফল্ট তালিকা ফিরিয়ে আনবে? এখনকার তালিকা চলে যাবে।"))sdeck(HOT.slice())};

 tiles();rlist();render();
 window.addEventListener("resize",layout);
 LV.onStart(function(){
  DB.doc("meta/tdhot").onSnapshot(function(s){var d=s.exists?s.data():null;if(d&&d.c&&d.c.length){custom=d.c;tiles();rlist();render()}},function(){});
  DB.doc("meta/tdludo").onSnapshot(function(s){onState(s.exists?s.data():null)},function(){})});
})();
