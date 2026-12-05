/* ===== তপ্ত ধাপ: লাইভ লুডু-ধাঁচের খেলা (শুধু দুজনের) =====
   • ট্রুথ-ডেয়ারের তৃতীয় ডেক থেকে খোলে (tdx.js), নোটিফিকেশন থেকেও (GO "td/hot")।
   • ৪০ ঘরের গোল পথ। পালা এলে পাশা ঘোরে (১-৬), ঘুটি তত ঘর এগোয়, যে ঘরে থামে সেই নম্বরের কার্ড বড় করে ওঠে।
   • কার্ড পড়ে অপর জনের জন্য: সে "করে ফেলেছি" বা "আজ থাক" চাপে, তারপর তার পালা।
   • সব লাইভ: meta/hotgame (খেলার অবস্থা) + meta/hotdeck (দুজনের নিজেদের কার্ড, ইচ্ছেমতো বদলানো যায়)।
   • যেকোনো একজন শুরু করতে পারে। ছবি/ভিডিও অ্যাপে জমা হয় না, কার্ডে শুধু লেখা থাকে। */
(function(){
 function $(i){return document.getElementById(i)}
 var MAXC=60;
 var DEF=["তোমার সবচেয়ে হট ইনার পরা একটা ছবি পাঠাও।","শুধু ওড়না পরে, শৈল্পিকভাবে শরীর ঢেকে একটা ছবি দাও।","চুল সামনে রেখে বুকের অংশ আড়াল করে একটা ছবি দাও।","তোমার সবচেয়ে সেক্সি নাইটড্রেস পরা ছবি পাঠাও।","বিছানায় শুয়ে একটা হট মিরর সেলফি দাও।","তোমার ঠোঁটের একটা ক্লোজআপ ছবি পাঠাও।","এমন একটা ছবি দাও যেটা দেখে আমার তোমাকে কিস করতে ইচ্ছা করবে।","তোমার সবচেয়ে সেক্সি পোজে একটা ছবি পাঠাও।","শুধু বড় শার্ট পরে একটা ছবি দাও।","তোমার সবচেয়ে হট তিনটা সেলফি পাঠাও।","২০ সেকেন্ডের একটা সেক্সি ভিডিও পাঠাও।","ক্যামেরার সামনে আমার নাম নিয়ে একটা দুষ্টু কথা বলো।","তোমার সবচেয়ে হট লুক দেখিয়ে ভিডিও পাঠাও।","ক্যামেরার সামনে একটা কিস দাও।","একটা সেক্সি ডান্স ভিডিও পাঠাও।","আমাকে উদ্দেশ্য করে একটা Naughty Voice Video বানাও।","তোমার পছন্দের অন্তরঙ্গ মুহূর্ত অভিনয় করে দেখাও।","৩০ সেকেন্ড আমার দিকে তাকিয়ে Seductive Expression দাও।","আমার কোন বডি পার্ট তোমার সবচেয়ে বেশি হট লাগে?","আমাকে নিয়ে তোমার সবচেয়ে Dirty Fantasy কী?","আমার সঙ্গে অন্তরঙ্গ হওয়ার সবচেয়ে পছন্দের জায়গা কোনটা?","তোমার সবচেয়ে গোপন Sexual Desire বলো।","আমার কোন Touch তোমাকে সবচেয়ে বেশি Turn On করে?","কখনো আমাকে নিয়ে সেক্সুয়াল ড্রিম দেখেছ?","তোমার সবচেয়ে পছন্দের Kissing Style কোনটা?","আমার সঙ্গে কোন নতুন Sexual Experience করতে চাও?","তোমার সবচেয়ে Dirty Confession বলো।","আমাকে নিয়ে তোমার কল্পনার Perfect Night বর্ণনা করো।","তোমার একটা আকর্ষণীয় ছবি একজন বন্ধুকে পাঠিয়ে জিজ্ঞেস করো, \"আমাকে ১০-এর মধ্যে কত দিবে?\"","তোমার একটা সুন্দর ছবি একজন বন্ধুকে পাঠিয়ে বলো, \"আমার সবচেয়ে হট ফিচার কোনটা?\"","একজন বন্ধুকে জিজ্ঞেস করো, \"আমার মধ্যে সবচেয়ে Attractive ব্যাপার কী?\"","একজন বন্ধুকে একটা ছবি দেখিয়ে জিজ্ঞেস করো, \"আমাকে দেখে তোমার প্রথম Naughty Thought কী এসেছিল?\"","আমাকে একটা ৩০ সেকেন্ডের Dirty Voice Note পাঠাও।","ভিডিও কলে তোমার সবচেয়ে সেক্সি লুক দেখাও।","আমার সঙ্গে তোমার সবচেয়ে সাহসী Fantasy Roleplay করো।","তোমার তিনটা Sexual Fantasy Ranking করে বলো।","আমাকে এমন একটা প্রশ্ন করো যার উত্তর দিতে আমি লজ্জায় লাল হয়ে যাব।","তোমার পছন্দের Intimate Outfit পরে ভিডিও কলে আসো।","আমার জন্য একটা নতুন Naughty Mission তৈরি করো।","তোমার জীবনের সবচেয়ে Dirty Secret আমাকে Confess করো।"];
 var deck=DEF.slice(),G=null,unG=null,unD=null,unP=null,hbT=0,msgT=0,pOn=false,seenRoll=0,rolling=false,spin=0,tokPos=0,built=false,tokT=0;
 var ov,RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 function bnum(n){return typeof bn==="function"?bn(n):String(n)}
 function nm(w){return(typeof PN!=="undefined"&&PN[w])||"ও"}
 function vib(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 function ref(){return DB.doc("meta/hotgame")}

 /* ---------- স্টাইল ---------- */
 var st=document.createElement("style");
 st.textContent=
 "#hotov{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;align-items:center;background:radial-gradient(80% 42% at 50% 30%,rgba(190,48,78,.24),transparent 64%),#0d0508;color:#f3e6d3;font-family:'Noto Serif Bengali','Tiro Bangla',Georgia,serif;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box;opacity:0;transition:opacity .6s;overflow:hidden}"+
 "#hotov.on{display:flex}#hotov.in{opacity:1}"+
 "#hotov button{font-family:inherit;box-shadow:none}"+
 ".hhd{width:100%;max-width:480px;display:flex;align-items:center;justify-content:space-between;padding:4px 14px;box-sizing:border-box}"+
 ".hhd button{background:none;border:0;color:#e8c27a;font-size:1.6rem;width:46px;height:46px;padding:0;line-height:1}"+
 ".hhd h2{margin:0;font-size:1.05rem;font-weight:600;letter-spacing:.14em;color:#e8c27a}"+
 ".hpl{display:flex;gap:30px;justify-content:center;margin-top:2px}.hpl span{display:flex;align-items:center;gap:9px;font-size:1rem;opacity:.5;transition:opacity .5s}.hpl span.on{opacity:1}"+
 ".hpl i{width:9px;height:9px;border-radius:50%;background:#5a3a41}.hpl span.on i{background:#ff7a93;box-shadow:0 0 14px #ff3d63}.hpl span.here:after{content:'';width:5px;height:5px;border-radius:50%;background:#e8c27a;box-shadow:0 0 8px #e8c27a}"+
 ".hmsg{min-height:1.4em;margin:6px 0 0;font-size:.86rem;color:#e8c27a;opacity:0;transition:opacity .5s}.hmsg.on{opacity:1}"+
 ".hbd{position:relative;width:min(94vw,420px);aspect-ratio:1;flex:0 0 auto;margin-top:2px}.hbd svg{width:100%;height:100%;display:block;overflow:visible}"+
 ".hdc{position:absolute;left:50%;top:50%;width:96px;height:96px;margin:-48px 0 0 -48px;perspective:520px}"+
 ".hcube{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 1.4s cubic-bezier(.18,.9,.25,1)}"+
 ".hf{position:absolute;inset:0;border-radius:18px;background:linear-gradient(145deg,#2c1019,#12060b);border:1px solid rgba(232,194,122,.85);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:15px;box-sizing:border-box;box-shadow:inset 0 0 16px rgba(232,194,122,.14)}"+
 ".hf s{width:12px;height:12px;margin:auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9b0,#dcae58);text-decoration:none}"+
 ".hf1{transform:translateZ(48px)}.hf6{transform:rotateY(180deg) translateZ(48px)}.hf3{transform:rotateY(90deg) translateZ(48px)}.hf4{transform:rotateY(-90deg) translateZ(48px)}.hf2{transform:rotateX(90deg) translateZ(48px)}.hf5{transform:rotateX(-90deg) translateZ(48px)}"+
 ".hroll{width:min(86vw,360px);height:58px;margin-top:6px;border-radius:14px;border:1px solid #e8c27a;background:linear-gradient(180deg,rgba(232,194,122,.16),rgba(232,194,122,.04));color:#f6ead9;font-size:1.1rem;letter-spacing:.1em;cursor:pointer;transition:opacity .3s,transform .2s}.hroll:active{transform:scale(.98)}.hroll:disabled{opacity:.4}"+
 ".hlnk{margin-top:10px;background:none;border:0;color:#9d8470;font-size:.8rem;letter-spacing:.04em;text-decoration:underline;text-underline-offset:3px}"+
 ".hcs{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;transform:translateY(108%);transition:transform .9s cubic-bezier(.2,1,.3,1);pointer-events:none;z-index:5}.hcs.on{transform:none;pointer-events:auto}"+
 ".hcs .in{width:min(100vw,480px);box-sizing:border-box;background:linear-gradient(180deg,#1c0a11,#0d0508);border-top:1px solid #e8c27a;border-radius:28px 28px 0 0;padding:26px 30px calc(env(safe-area-inset-bottom,0px) + 26px);box-shadow:0 -34px 80px rgba(190,48,78,.28);text-align:center}"+
 ".hck{font-size:.8rem;letter-spacing:.12em;color:#b99a68}.hcn{font-size:4.4rem;line-height:1.05;color:#e8c27a;margin:2px 0}.hcf{font-size:.86rem;color:#ff9db0;margin-bottom:2px}"+
 ".hct{font-size:1.5rem;line-height:1.7;margin:12px 0 22px;color:#f8ecda}"+
 ".hcb{display:flex;flex-direction:column;gap:10px;align-items:center}.hcb button{width:100%;height:54px;border-radius:14px;font-size:1.05rem;cursor:pointer}"+
 ".hok{background:linear-gradient(180deg,#e8c27a,#c99b4d);color:#2a0d16;border:0;font-weight:700}.hno{background:none;border:1px solid rgba(232,194,122,.5);color:#d9c4a1}"+
 ".hwt{font-size:.95rem;color:#c9ad7c;padding:12px 0;animation:hwp 2s ease-in-out infinite}@keyframes hwp{0%,100%{opacity:.5}50%{opacity:1}}"+
 /* তালিকা সম্পাদনা */
 ".hed{position:absolute;inset:0;background:#0d0508;z-index:9;display:none;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 14px;box-sizing:border-box}.hed.on{display:flex}"+
 ".hel{flex:1;width:100%;max-width:480px;overflow-y:auto;padding:4px 16px 10px;box-sizing:border-box}"+
 ".her{display:flex;gap:10px;align-items:flex-start;padding:12px 0;border-bottom:1px solid rgba(232,194,122,.14)}.her b{color:#e8c27a;min-width:2em;font-weight:600}.her p{flex:1;margin:0;font-size:.95rem;line-height:1.55}.her button{background:none;border:0;color:#b99a68;font-size:1.1rem;padding:2px 6px}"+
 ".hea{display:flex;gap:8px;width:100%;max-width:480px;padding:10px 16px 0;box-sizing:border-box}.hea input{flex:1;background:#1b0b11;border:1px solid rgba(232,194,122,.35);color:#f3e6d3;border-radius:12px;padding:12px;font:inherit;font-size:.95rem}.hea button{background:linear-gradient(180deg,#e8c27a,#c99b4d);color:#2a0d16;border:0;border-radius:12px;padding:0 18px;font-weight:700}"+
 "@media (prefers-reduced-motion:reduce){.hcube,.hcs{transition:none}.hwt{animation:none}}";
 document.head.appendChild(st);

 /* ---------- কাঠামো ---------- */
 function pips(n){var P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n],o="";for(var i=0;i<9;i++)o+=P.indexOf(i)>=0?"<s></s>":"<span></span>";return o}
 function build(){
  if(built)return;built=true;
  ov=document.createElement("div");ov.id="hotov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","তপ্ত ধাপ");
  var cube="";for(var i=1;i<=6;i++)cube+='<div class="hf hf'+i+'">'+pips(i)+'</div>';
  ov.innerHTML='<div class="hhd"><button id="hxC" aria-label="বন্ধ">‹</button><h2>তপ্ত ধাপ</h2><button id="hxM" aria-label="কার্ডের তালিকা">⋯</button></div>'+
   '<div class="hpl" id="hpl"></div><p class="hmsg" id="hmsg"></p>'+
   '<div class="hbd" id="hbd"><svg id="hsvg" viewBox="0 0 400 400"></svg><div class="hdc"><div class="hcube" id="hcube">'+cube+'</div></div></div>'+
   '<button class="hroll" id="hroll"></button><button class="hlnk" id="hturn" style="display:none">পালা বদলাও</button>'+
   '<div class="hcs" id="hcs"><div class="in" id="hin"></div></div>'+
   '<div class="hed" id="hed"><div class="hhd"><button id="hxB" aria-label="ফিরে">‹</button><h2>কার্ডের তালিকা</h2><button id="hxR" aria-label="মূল তালিকা" style="font-size:.8rem;letter-spacing:.04em">মূল</button></div><div class="hel" id="hel"></div><div class="hea"><input id="hei" maxlength="220" placeholder="নতুন কার্ড লেখো"><button id="hea">যোগ</button></div></div>';
  document.body.appendChild(ov);
  $("hxC").onclick=close;$("hroll").onclick=roll;
  $("hturn").onclick=function(){if(!G)return;var g=G.turn||WHO;ref().update({turn:g===WHO?PW:WHO}).catch(function(){})};
  $("hxM").onclick=function(){$("hed").classList.add("on");edr()};$("hxB").onclick=function(){$("hed").classList.remove("on")};
  $("hxR").onclick=function(){if(confirm("মূল ৪০টা কার্ডের তালিকা ফিরিয়ে আনবে? এখনকার তালিকা বদলে যাবে।")){deck=DEF.slice();saveDeck();edr()}};
  $("hea").onclick=function(){var v=$("hei").value.trim();if(!v||deck.length>=MAXC)return;deck.push(v.slice(0,220));$("hei").value="";saveDeck();edr()};
  ring();players();state()}

 /* ---------- গোল পথ ---------- */
 var CX=200,CY=200,RR=158;
 function pt(i,N){var a=-Math.PI/2+i/N*2*Math.PI;return[CX+Math.cos(a)*RR,CY+Math.sin(a)*RR]}
 function ring(){
  var N=deck.length,s='<defs><radialGradient id="htg"><stop offset="0" stop-color="#ff5d7e" stop-opacity=".85"/><stop offset="1" stop-color="#ff5d7e" stop-opacity="0"/></radialGradient></defs>'+
   '<circle cx="200" cy="200" r="'+RR+'" fill="none" stroke="rgba(232,194,122,.14)" stroke-width="1"/>';
  var vis=(G&&G.vis)||[];
  for(var i=0;i<N;i++){var p=pt(i,N),v=vis.indexOf(i)>=0;s+='<circle id="hb'+i+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i%5===0?4.2:3)+'" fill="#e8c27a" opacity="'+(v?1:.32)+'"/>'}
  s+='<g id="htk"><circle r="24" fill="url(#htg)"/><circle r="9.5" fill="#ff7a93" stroke="#fff3d9" stroke-width="2"/></g>';
  $("hsvg").innerHTML=s;moveTok(G?(G.pos||0)%N:0)}
 function moveTok(i){var N=deck.length,p=pt(i%N,N);tokPos=i%N;var t=$("htk");if(t)t.setAttribute("transform","translate("+p[0].toFixed(1)+" "+p[1].toFixed(1)+")")}
 function lightBead(i){var b=$("hb"+i);if(b)b.setAttribute("opacity","1")}

 /* ---------- পাশা ও ঘুটি ---------- */
 var ROT={1:[0,0],6:[0,180],3:[0,-90],4:[0,90],2:[-90,0],5:[90,0]};
 function spinTo(d){spin++;var r=ROT[d],c=$("hcube");if(!c)return;c.style.transform="rotateX("+(r[0]+720*spin)+"deg) rotateY("+(r[1]+720*spin)+"deg)"}
 function walk(from,to,done){
  var N=deck.length,steps=(to-from+N)%N||N,i=0;clearInterval(tokT);
  if(RM){moveTok(to);lightBead(to);return done()}
  tokT=setInterval(function(){i++;var p=(from+i)%N;moveTok(p);lightBead(p);vib(8);if(i>=steps){clearInterval(tokT);done()}},170)}

 function roll(){
  if(rolling||!window.DB)return;var g=G||{};if(g.cur&&g.cur.state==="open")return;
  if((g.turn||WHO)!==WHO)return;
  var N=deck.length,d=1+Math.floor(Math.random()*6),pos=(g.pos||0)%N,np=(pos+d)%N,vis=(g.vis||[]).slice();if(vis.indexOf(np)<0)vis.push(np);
  $("hroll").disabled=true;vib([30,40,30]);
  ref().set({pos:np,prev:pos,roll:d,rollT:Date.now(),turn:WHO,vis:vis,cur:{n:np||N,text:deck[(np||N)-1],state:"open",by:WHO,for:PW,t:Date.now()}}).then(function(){
   if(window.logEv)logEv("তপ্ত ধাপে একটা কার্ড তোমার জন্য পড়েছে 🕯️","td","hot")}).catch(function(e){$("hroll").disabled=false;flash("চালানো যায়নি: "+(e&&e.code||""))})}
 function resolve(kind){
  var u={"cur.state":kind,"cur.t2":Date.now(),turn:WHO};
  ref().update(u).then(function(){if(window.logEv)logEv(kind==="done"?"তপ্ত ধাপের কার্ড করে ফেলেছে ✓":"তপ্ত ধাপের একটা কার্ড আজ থাক বলেছে 🌸","td","hot")}).catch(function(e){flash("সমস্যা: "+(e&&e.code||""))})}

 /* ---------- অবস্থা ---------- */
 function onGame(g){
  var first=(G===null);G=g||{pos:0,turn:WHO,vis:[]};
  if(first){ring();seenRoll=G.rollT||0;state();return}
  if(G.rollT&&G.rollT>seenRoll){seenRoll=G.rollT;play(G)}else state()}
 function play(g){
  rolling=true;$("hroll").disabled=true;hideCard();spinTo(g.roll||1);
  setTimeout(function(){walk(tokPos,(g.pos||0)%deck.length,function(){rolling=false;state()})},RM?0:1300)}
 function hideCard(){$("hcs").classList.remove("on")}
 function flash(t){var m=$("hmsg");if(!m)return;m.textContent=t;m.classList.add("on");clearTimeout(msgT);msgT=setTimeout(function(){m.classList.remove("on")},3200)}
 function players(){
  var w=$("hpl");if(!w)return;var turn=(G&&G.turn)||WHO;
  w.innerHTML='<span class="here'+(turn===WHO?" on":"")+'"><i></i>'+nm(WHO)+'</span><span class="'+(pOn?"here ":"")+(turn===PW?"on":"")+'"><i></i>'+nm(PW)+'</span>'}
 function state(){
  if(!built||rolling)return;players();
  var g=G||{},c=g.cur,open=c&&c.state==="open",mine=(g.turn||WHO)===WHO,b=$("hroll");
  b.disabled=!(mine&&!open);
  b.textContent=open?(c.for===WHO?"কার্ড তোমার জন্য":nm(c.for)+" করছে…"):mine?"পাশা ঘোরাও":nm(PW)+"র পালা";
  $("hturn").style.display=(!mine&&!open)?"":"none";
  var cs=$("hcs"),inn=$("hin");
  if(open){
   var forMe=c.for===WHO,t=document.createElement("div");
   inn.innerHTML='<div class="hck">কার্ড</div><div class="hcn">'+bnum(c.n)+'</div><div class="hcf">'+(forMe?nm(c.by)+" তোমার জন্য":nm(c.for)+"র জন্য")+'</div><div class="hct"></div><div class="hcb"></div>';
   inn.querySelector(".hct").textContent=c.text||deck[c.n-1]||"";
   var bx=inn.querySelector(".hcb");
   if(forMe){bx.innerHTML='<button class="hok" id="hOk">করে ফেলেছি</button><button class="hno" id="hNo">আজ থাক</button>';$("hOk").onclick=function(){resolve("done")};$("hNo").onclick=function(){resolve("pass")}}
   else bx.innerHTML='<div class="hwt">'+nm(c.for)+'র অপেক্ষায়…</div>';
   cs.classList.add("on")}
  else{cs.classList.remove("on");
   if(c&&(c.state==="done"||c.state==="pass")&&g.rollT===seenRoll&&Date.now()-(c.t2||0)<8000)flash(c.state==="done"?(c.for===WHO?"করে ফেলেছো ✓":nm(c.for)+" করে ফেলেছে ✓"):(c.for===WHO?"আজ থাক 🌸":nm(c.for)+" আজ থাক বলেছে 🌸"))}}

 /* ---------- কার্ডের তালিকা ---------- */
 function saveDeck(){ring();state();return DB.doc("meta/hotdeck").set({c:deck,u:Date.now(),by:WHO}).catch(function(e){flash("সমস্যা: "+(e&&e.code||""))})}
 function edr(){
  var l=$("hel");l.innerHTML="";
  deck.forEach(function(x,i){var r=document.createElement("div");r.className="her";r.innerHTML='<b></b><p></p><button aria-label="বদলাও">✎</button><button aria-label="মুছো">✕</button>';
   r.children[0].textContent=bnum(i+1);r.children[1].textContent=x;
   r.children[2].onclick=function(){var v=prompt("কার্ডটা বদলাও",x);if(v&&v.trim()&&v.trim()!==x){deck[i]=v.trim().slice(0,220);saveDeck();edr()}};
   r.children[3].onclick=function(){if(deck.length<=6){alert("কমপক্ষে ৬টা কার্ড থাকতে হবে।");return}if(confirm("কার্ডটা মুছে ফেলবে?")){deck.splice(i,1);saveDeck();edr()}};
   l.appendChild(r)});
  $("hei").disabled=$("hea").disabled=deck.length>=MAXC;$("hei").placeholder=deck.length>=MAXC?"৬০টা পূর্ণ, আগে একটা মুছো":"নতুন কার্ড লেখো ("+bnum(deck.length)+"/"+bnum(MAXC)+")"}

 /* ---------- খোলা ও বন্ধ ---------- */
 function open(){
  if(!window.DB||!window.WHO){alert("আগে লগইন করো।");return}
  build();ov.classList.add("on");void ov.offsetWidth;ov.classList.add("in");
  G=null;seenRoll=0;rolling=false;
  unD=DB.doc("meta/hotdeck").onSnapshot(function(s){var d=s.exists?s.data():null;deck=(d&&d.c&&d.c.length>=6)?d.c.slice(0,MAXC):DEF.slice();ring();state();if($("hed").classList.contains("on"))edr()},function(){});
  unG=ref().onSnapshot(function(s){onGame(s.exists?s.data():null)},function(){onGame(null)});
  unP=DB.doc("live/"+PW).onSnapshot(function(s){var d=s.exists?s.data():null;pOn=!!(d&&d.hot&&Date.now()-d.hot<25000);players()},function(){});
  function beat(){DB.doc("live/"+WHO).set({hot:Date.now()},{merge:true}).catch(function(){})}
  beat();clearInterval(hbT);hbT=setInterval(beat,8000)}
 function close(){
  if(unG)unG();if(unD)unD();if(unP)unP();unG=unD=unP=null;clearInterval(hbT);clearInterval(tokT);
  try{DB.doc("live/"+WHO).set({hot:0},{merge:true})}catch(e){}
  if(ov){ov.classList.remove("in");setTimeout(function(){if(!ov.classList.contains("in"))ov.classList.remove("on")},620)}}
 window.HOT={open:open,close:close};
})();
