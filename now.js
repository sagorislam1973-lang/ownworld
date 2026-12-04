/* ===== আমাদের এখন: স্ট্যাটাস + আলো + ফিলিং + "ভাবছি" এক কার্ডে =====
   আগের কার্ডগুলোর ডেটা/লজিক একই থাকে (live/, meta/status_, meta/light_)।
   আগের এডিটর (#qsx, #mlc, #moods) শিটের ভেতরে সরিয়ে আনা হয়, তাই সেভ/মোছার কোড অপরিবর্তিত। */
(function(){
 var MO=typeof MOODS!=="undefined"?MOODS:[],LC={g:"#2ecc71",y:"#f5b800",r:"#e0243f"},LN={g:"Green",y:"Yellow",r:"Red"};
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 var S={m:{mood:null,st:null,li:null,av:""},p:{mood:null,st:null,li:null,av:"",on:false,seen:""}},ran=false,lastPing=0,firstSnap=true,cool=0,tt=0;
 var HINT="তোমার ছবি: ট্যাপ = ফিলিং, চেপে ধরা = আরও · ওর ছবি: ট্যাপ = 💗";

 var st=document.createElement("style");
 st.textContent=
 "#home .hero .pres{display:none}"+
 ".nw{position:relative;padding:10px 12px 8px;margin-bottom:12px;overflow:visible}"+
 ".nwh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}"+
 ".nwh span{font-size:.7rem;letter-spacing:.08em;color:var(--soft);font-weight:600}"+
 ".nw button.nwm{width:26px;height:22px;padding:0;border-radius:11px;background:var(--glass);color:var(--rose);border:1px solid var(--line);box-shadow:none;font-size:.8rem;line-height:1}"+
 ".nwg{position:relative;display:grid;grid-template-columns:104px 1fr 104px;align-items:start}"+
 ".nwc{text-align:center;min-width:0;position:relative;z-index:1}"+
 ".nwo{position:relative;width:70px;height:70px;margin:8px auto 6px;border-radius:50%;cursor:pointer;--oc:#9a8a92;-webkit-tap-highlight-color:transparent;touch-action:manipulation}"+
 ".nwo.g{--oc:#2ecc71}.nwo.y{--oc:#f5b800}.nwo.r{--oc:#e0243f}"+
 ".nwgl{position:absolute;inset:-13px;border-radius:50%;background:radial-gradient(circle,var(--oc) 0%,transparent 68%);opacity:.45;animation:nwb 3.4s ease-in-out infinite;pointer-events:none}"+
 ".nwo.n .nwgl{animation:none;opacity:0}.nwo.r .nwgl{animation-duration:1.4s;opacity:.6}"+
 "@keyframes nwb{0%,100%{transform:scale(.88);opacity:.3}50%{transform:scale(1.08);opacity:.7}}"+
 ".nwp{position:absolute;inset:0;border-radius:50%;border:2.5px solid var(--oc);box-shadow:0 0 12px var(--oc);overflow:hidden;background:var(--glass);display:flex;align-items:center;justify-content:center;font-size:1.6rem}"+
 ".nwo.n .nwp{border-style:dashed;box-shadow:none}.nwp img{width:100%;height:100%;object-fit:cover;display:block}"+
 ".nwf{position:absolute;right:-5px;bottom:-3px;width:23px;height:23px;border-radius:50%;background:var(--bg);border:1px solid var(--line);box-shadow:0 2px 6px rgba(74,21,48,.25);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:400}"+
 ".nwf.pop{animation:nwpp .45s cubic-bezier(.3,1.7,.5,1)}@keyframes nwpp{from{transform:scale(.2)}to{transform:scale(1)}}"+
 ".nwon{position:absolute;right:2px;top:2px;width:11px;height:11px;border-radius:50%;background:#9a8a92;border:2px solid var(--bg)}.nwon.on{background:#2ecc71;box-shadow:0 0 0 2px rgba(46,204,113,.3)}"+
 ".nwo.pl:after{content:'';position:absolute;inset:-3px;border-radius:50%;border:2px solid var(--rose);animation:nwr .9s ease-out forwards;pointer-events:none}"+
 "@keyframes nwr{to{transform:scale(1.7);opacity:0}}"+
 ".nwn{font-size:.7rem;color:var(--soft);line-height:1.2}"+
 ".nws{font-size:.74rem;line-height:1.3;margin-top:2px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nws.e{color:var(--soft);opacity:.75}"+
 ".nwt{font-size:.6rem;color:var(--soft);line-height:1.3;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nwt.on{color:#1fa65a}"+
 ".nwth{margin:0 -36px;height:86px;position:relative;z-index:0}.nwth svg{width:100%;height:100%;display:block;overflow:visible}"+
 ".nwth path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round}"+
 ".nwl0{stroke:var(--rose2);stroke-opacity:.5;stroke-width:2;stroke-dasharray:1 7}"+
 ".nwl1{stroke:var(--rose);stroke-width:2.4;stroke-dasharray:4 9;opacity:0;transition:opacity .6s;animation:nwf 1.2s linear infinite}"+
 ".nwth.on .nwl1{opacity:.9;filter:drop-shadow(0 0 4px var(--rose2))}@keyframes nwf{to{stroke-dashoffset:-13}}"+
 ".nwh2{position:absolute;left:0;top:0;font-size:18px;line-height:1;pointer-events:none;z-index:4;will-change:transform;filter:drop-shadow(0 0 6px var(--rose2))}"+
 ".nwsp{position:absolute;left:0;top:0;width:5px;height:5px;border-radius:50%;background:var(--rose2);pointer-events:none;z-index:3}"+
 ".nwtray{position:absolute;left:10px;right:10px;z-index:6;display:none;justify-content:space-around;padding:5px 6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);box-shadow:0 10px 26px -8px rgba(224,53,107,.5)}.nwtray.on{display:flex}"+
 ".nwtray button{width:34px;height:34px;padding:0;border-radius:50%;background:none;box-shadow:none;font-size:20px;line-height:1;animation:nwt .38s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i)*45ms)}"+
 ".nwtray button.on{background:var(--glass);box-shadow:0 0 0 2px var(--rose)}"+
 "@keyframes nwt{from{transform:translate(-70px,-34px) scale(.2);opacity:0}to{transform:none;opacity:1}}"+
 ".nwhint{margin-top:2px;text-align:center;font-size:.58rem;color:var(--soft);opacity:.8;line-height:1.3;transition:color .3s}.nwhint.t{opacity:1;color:var(--rose);font-weight:600}"+
 /* শিট */
 ".nsb{position:fixed;inset:0;z-index:90;background:rgba(40,10,28,.45);display:none}.nsb.on{display:block}"+
 ".nsp{position:fixed;left:0;right:0;bottom:0;z-index:91;max-height:86vh;overflow:auto;background:var(--bg);border-radius:22px 22px 0 0;padding:8px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 36px rgba(224,53,107,.3);transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.3,1);max-width:520px;margin:0 auto}.nsp.on{transform:none}"+
 ".nsg{width:38px;height:4px;border-radius:2px;background:var(--line);margin:2px auto 8px}"+
 ".nsp h4{margin:12px 0 4px;font-size:.72rem;letter-spacing:.08em;color:var(--soft);font-weight:600}"+
 ".nsp #qsx{display:block!important;background:none;border:0;box-shadow:none;padding:0;margin:0;backdrop-filter:none;-webkit-backdrop-filter:none}"+
 ".nsp .chips{margin:6px 0}.nsp .chip{padding:5px 10px;font-size:.82rem}.nsp .hint{font-size:.72rem}"+
 ".nsp button.ghost{padding:9px 14px;font-size:.85rem}.nsf{display:flex;gap:8px;margin-top:12px}"+
 "@media (prefers-reduced-motion:reduce){.nwgl,.nwl1{animation:none}}";
 document.head.appendChild(st);

 /* ---------- কার্ড ---------- */
 function col(id,nm){return '<div class="nwc" id="'+id+'"><div class="nwo n" role="button" tabindex="0"><i class="nwgl"></i><div class="nwp"></div><b class="nwf" style="display:none"></b><i class="nwon"></i></div><div class="nwn">'+nm+'</div><div class="nws e"></div><div class="nwt"></div></div>'}
 var card=document.createElement("div");card.className="card nw";card.id="nw";
 card.innerHTML='<div class="nwh"><span>আমাদের এখন</span><button class="nwm" aria-label="স্ট্যাটাস, আলো ও ফিলিং বদলাও">⋯</button></div>'+
  '<div class="nwg" id="nwg">'+col("nwM","তুমি")+'<div class="nwth" id="nwth"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="nwl0" d="M0 20 C25 6,75 34,100 20"/><path class="nwl1" d="M0 20 C25 6,75 34,100 20"/></svg></div>'+col("nwP","—")+'</div>'+
  '<div class="nwtray" id="nwtr" role="group" aria-label="এখন কেমন লাগছে"></div><div class="nwhint" id="nwhint">'+HINT+'</div>';
 var hero=document.querySelector("#home .hero");hero.insertAdjacentElement("afterend",card);
 var $g=$("nwg"),$M=$("nwM"),$P=$("nwP"),oM=$M.querySelector(".nwo"),oP=$P.querySelector(".nwo"),tray=$("nwtr"),hint=$("nwhint");

 /* ---------- শিট (আগের এডিটর সরিয়ে আনা) ---------- */
 var bd=document.createElement("div");bd.className="nsb";
 var sh=document.createElement("div");sh.className="nsp";sh.setAttribute("role","dialog");sh.setAttribute("aria-label","স্ট্যাটাস, আলো ও ফিলিং");
 sh.innerHTML='<div class="nsg"></div><h4>স্ট্যাটাস</h4><div id="nsA"></div><h4>আলো (ঐচ্ছিক)</h4><div id="nsB"></div><h4>এখন কেমন লাগছে</h4><div id="nsC"></div>'+
  '<div class="nsf"><button class="ghost" id="nsPh">📷 ছবি বদলাও</button><button class="ghost" id="nsX">বন্ধ করো</button></div>';
 document.body.appendChild(bd);document.body.appendChild(sh);
 var fcard=$("moods")&&$("moods").closest(".card");
 if($("qsx"))$("nsA").appendChild($("qsx"));
 if($("mlc")){var mh=document.createElement("div");mh.className="hint";mh.textContent="বাধ্যতামূলক নয়, যেকোনো সময় বদলানো যাবে";$("nsB").appendChild(mh);$("nsB").appendChild($("mlc"));if($("mlx"))$("nsB").appendChild($("mlx"));if($("mln"))$("nsB").appendChild($("mln"))}
 if($("moods"))$("nsC").appendChild($("moods"));
 [$("qs"),$("ml"),fcard].forEach(function(e){if(e)e.style.display="none"});
 function openSh(){closeTray();bd.classList.add("on");sh.classList.add("on")}
 function closeSh(){bd.classList.remove("on");sh.classList.remove("on")}
 bd.onclick=closeSh;$("nsX").onclick=closeSh;card.querySelector(".nwm").onclick=openSh;
 $("nsPh").onclick=function(){var f=$("avFile");if(f)f.click()};
 document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeSh();closeTray()}});
 if($("qsmsg"))new MutationObserver(function(){if(/সেভ হয়েছে/.test($("qsmsg").textContent))setTimeout(closeSh,600)}).observe($("qsmsg"),{childList:true,characterData:true,subtree:true});

 /* ---------- হেল্পার ---------- */
 function ago(ms){var m=Math.floor(ms/60000);if(m<1)return "এইমাত্র";if(m<60)return bn(m)+" মিনিট আগে";var h=Math.floor(m/60);if(h<24)return bn(h)+" ঘণ্টা আগে";return bn(Math.floor(h/24))+" দিন আগে"}
 function live(o){return !!(o&&o.act&&(!o.exp||o.exp>Date.now()))}
 function say(t){hint.textContent=t;hint.classList.add("t");clearTimeout(tt);tt=setTimeout(function(){hint.textContent=HINT;hint.classList.remove("t")},2600)}
 function emo(i){return MO[i]?MO[i].split(" ")[0]:""}

 function fillCol(col,o,isMe){
  var orb=col.querySelector(".nwo"),has=o.li&&LC[o.li.c];
  orb.className="nwo "+(has?o.li.c:"n")+(orb.classList.contains("pl")?" pl":"");
  orb.setAttribute("aria-label",(isMe?"তোমার":PN[PW]+"র")+" ছবি"+(has?", আলো "+LN[o.li.c]:""));
  var p=col.querySelector(".nwp");
  if(p.getAttribute("data-u")!==o.av||!p.firstChild){p.setAttribute("data-u",o.av);p.innerHTML="";if(o.av){var im=document.createElement("img");im.src=o.av;im.alt="";p.appendChild(im)}else p.textContent=isMe?"🙂":"💗"}
  var f=col.querySelector(".nwf"),e=o.mood!=null?emo(o.mood):"";
  if(e){if(f.textContent!==e){f.textContent=e;f.style.display="flex";f.classList.remove("pop");void f.offsetWidth;f.classList.add("pop")}}else f.style.display="none";
  col.querySelector(".nwon").className="nwon"+((isMe||o.on)?" on":"");
  var s=col.querySelector(".nws"),t=col.querySelector(".nwt");
  if(live(o.st)){s.textContent=o.st.act;s.title=o.st.note?o.st.act+" · "+o.st.note:o.st.act;s.className="nws"}
  else if(o.st&&o.st.act&&o.st.exp){s.textContent="…";s.title="মেয়াদ শেষ";s.className="nws e"}
  else{s.textContent="কিছু জানায়নি";s.title="";s.className="nws e"}
  if(isMe){t.textContent=live(o.st)?"আপডেট "+ago(Date.now()-o.st.t):"";t.className="nwt"}
  else{t.textContent=o.on?"● অনলাইনে":(o.seen?"শেষ দেখা "+o.seen:"অফলাইন");t.className="nwt"+(o.on?" on":"")}}
 function render(){
  $P.querySelector(".nwn").textContent=(typeof PW!=="undefined"&&PW&&PN[PW])?PN[PW]:"—";
  fillCol($M,S.m,true);fillCol($P,S.p,false);
  $("nwth").classList.toggle("on",!!S.p.on);
  [].forEach.call(tray.children,function(b,i){b.classList.toggle("on",S.m.mood===i)})}

 /* অ্যাপের আগের ডম থেকে ছবি ও অনলাইন অবস্থা নেওয়া */
 function pres(){
  var a=document.querySelector("#avMe img"),b=document.querySelector("#avPt img");
  S.m.av=a?a.src:"";S.p.av=b?b.src:"";
  var d=$("dotPt");S.p.on=!!(d&&d.classList.contains("on"));
  var t=$("stPt")?$("stPt").textContent:"";S.p.seen=/শেষ দেখা/.test(t)?t.replace(/^.*শেষ দেখা:\s*/,""):"";
  render()}
 ["avMe","avPt","dotPt","stPt"].forEach(function(id){var e=$(id);if(e)new MutationObserver(pres).observe(e,{childList:true,subtree:true,attributes:true,characterData:true})});
 pres();setInterval(render,30000);

 /* ---------- ফিলিং ট্রে ---------- */
 tray.innerHTML=MO.map(function(m,i){return '<button style="--i:'+i+'" data-i="'+i+'" aria-label="'+m+'">'+emo(i)+'</button>'}).join("");
 function openTray(){var c=card.getBoundingClientRect(),a=oM.getBoundingClientRect();tray.style.top=(a.bottom-c.top+8)+"px";tray.classList.remove("on");void tray.offsetWidth;tray.classList.add("on");render()}
 function closeTray(){tray.classList.remove("on")}
 tray.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var i=+b.getAttribute("data-i"),chip=$("moods")&&$("moods").children[i];
  if(chip)chip.click();S.m.mood=i;render();closeTray();say(MO[i]);if(navigator.vibrate)navigator.vibrate(10)});
 document.addEventListener("click",function(e){if(!tray.contains(e.target)&&!oM.contains(e.target))closeTray()});

 /* আমার ছবি: ট্যাপ = ট্রে, চেপে ধরা = শিট */
 var lt=0,lp=false,px=0,py=0;
 oM.addEventListener("pointerdown",function(e){lp=false;px=e.clientX;py=e.clientY;lt=setTimeout(function(){lp=true;openSh();if(navigator.vibrate)navigator.vibrate(15)},480)});
 oM.addEventListener("pointermove",function(e){if(Math.abs(e.clientX-px)+Math.abs(e.clientY-py)>10)clearTimeout(lt)});
 ["pointerup","pointerleave","pointercancel"].forEach(function(v){oM.addEventListener(v,function(){clearTimeout(lt)})});
 oM.addEventListener("click",function(){if(lp){lp=false;return}tray.classList.contains("on")?closeTray():openTray()});
 oM.addEventListener("contextmenu",function(e){e.preventDefault()});
 oM.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();oM.click()}});

 /* ---------- হৃদয় ওড়া ---------- */
 function pulse(o){o.classList.remove("pl");void o.offsetWidth;o.classList.add("pl");setTimeout(function(){o.classList.remove("pl")},950);
  if(RM)return;var g=$g.getBoundingClientRect(),r=o.getBoundingClientRect(),cx=r.left+r.width/2-g.left,cy=r.top+r.height/2-g.top;
  for(var i=0;i<7;i++){var s=document.createElement("span");s.className="nwh2";s.style.fontSize="11px";s.textContent=["💗","💖","✨"][i%3];$g.appendChild(s);
   var a=Math.random()*6.28,d=26+Math.random()*26;(function(s){var an=s.animate([{transform:"translate("+cx+"px,"+cy+"px) scale(.4)",opacity:1},{transform:"translate("+(cx+Math.cos(a)*d)+"px,"+(cy+Math.sin(a)*d-18)+"px) scale(1)",opacity:0}],{duration:800+Math.random()*400,easing:"ease-out"});an.onfinish=function(){s.remove()}})(s)}}
 function fly(dir){
  var from=dir==="out"?oM:oP,to=dir==="out"?oP:oM;
  if(RM){pulse(to);return}
  var g=$g.getBoundingClientRect(),a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
  var x0=a.left+a.width/2-g.left,y0=a.top+a.height/2-g.top,x1=b.left+b.width/2-g.left,y1=b.top+b.height/2-g.top,dx=x1-x0;
  var c1={x:x0+dx*.25,y:y0-52},c2={x:x0+dx*.75,y:y1-52};
  var h=document.createElement("span");h.className="nwh2";h.textContent="💗";$g.appendChild(h);
  var t0=0,ls=0;
  function step(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1150),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,u=1-e,
    x=u*u*u*x0+3*u*u*e*c1.x+3*u*e*e*c2.x+e*e*e*x1,y=u*u*u*y0+3*u*u*e*c1.y+3*u*e*e*c2.y+e*e*e*y1;
   h.style.transform="translate("+(x-9)+"px,"+(y-9)+"px) scale("+(1+Math.sin(Math.PI*k)*.55)+")";
   if(ts-ls>45&&k<1){ls=ts;var s=document.createElement("span");s.className="nwsp";s.style.transform="translate("+(x-2+Math.random()*6-3)+"px,"+(y-2+Math.random()*6-3)+"px)";$g.appendChild(s);
    (function(s){var an=s.animate([{opacity:.9,transform:s.style.transform+" scale(1)"},{opacity:0,transform:s.style.transform+" scale(.2)"}],{duration:650});an.onfinish=function(){s.remove()}})(s)}
   if(k<1)requestAnimationFrame(step);else{h.remove();pulse(to);if(dir==="in"&&navigator.vibrate)navigator.vibrate([30,40,30])}}
  requestAnimationFrame(step)}
 oP.addEventListener("click",function(){
  var n=Date.now();if(n-cool<1300)return;cool=n;
  if(!DB||!WHO){say("আগে লগইন করো।");return}
  fly("out");
  DB.doc("live/"+WHO).set({ping:n},{merge:true}).then(function(){say("💗 "+PN[PW]+"কে জানানো হয়েছে");if(typeof logEv==="function")logEv("তোমাকে ভাবছে 💞","home")}).catch(function(e){say("সমস্যা: "+e.code)})});
 oP.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();oP.click()}});

 /* ---------- ডেটা (আগের মতোই একই ডকুমেন্ট) ---------- */
 var _s=start;
 start=function(){var was=ran;ran=true;_s();if(was)return;
  function on(path,fn){DB.doc(path).onSnapshot(function(s){fn(s.exists?s.data():null);render()},function(){})}
  on("live/"+WHO,function(d){S.m.mood=d&&d.mood!=null?d.mood:null});
  on("live/"+PW,function(d){S.p.mood=d&&d.mood!=null?d.mood:null;
   if(d&&d.ping){if(!firstSnap&&d.ping>lastPing)fly("in");lastPing=d.ping}firstSnap=false});
  on("meta/status_"+WHO,function(d){S.m.st=d});on("meta/status_"+PW,function(d){S.p.st=d});
  on("meta/light_"+WHO,function(d){S.m.li=d});on("meta/light_"+PW,function(d){S.p.li=d})};
 render();
})();
