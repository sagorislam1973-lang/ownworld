/* ===== আমাদের এখন: স্ট্যাটাস + আলো + ফিলিং + "ভাবছি" এক কার্ডে =====
   আগের কার্ডগুলোর ডেটা/লজিক একই থাকে (live/, meta/status_, meta/light_)।
   আগের এডিটর (#qsx, #mlc, #moods) শিটের ভেতরে সরিয়ে আনা হয়, তাই সেভ/মোছার কোড অপরিবর্তিত। */
(function(){
 var MO=typeof MOODS!=="undefined"?MOODS:[],LC={g:"#2ecc71",y:"#f5b800",r:"#e0243f"},LN={g:"Green",y:"Yellow",r:"Red"};
 var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 var S={m:{mood:null,st:null,li:null,av:""},p:{mood:null,st:null,li:null,av:"",on:false,seen:""}},ran=false,lastPing=0,firstSnap=true,cool=0,tt=0;
 var HINT="";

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

 st.textContent+=
 ".nw{padding:14px 14px 12px!important;border-radius:24px!important;background:linear-gradient(165deg,var(--glass),rgba(255,255,255,.03))!important;border:1px solid var(--line)!important;box-shadow:0 14px 34px -18px rgba(224,53,107,.45)!important}"+
 ".nwh{margin-bottom:6px!important}.nwh span{font-size:.66rem!important;letter-spacing:.16em!important;text-transform:uppercase;opacity:.9}"+
 ".nwg{grid-template-columns:112px 1fr 112px!important;padding-top:0;transition:padding-top .45s cubic-bezier(.2,.9,.3,1)}.nwg.tk{padding-top:34px}"+
 ".nwo{width:78px!important;height:78px!important;margin:6px auto 8px!important}"+
 ".nwo:before{content:'';position:absolute;inset:-6px;border-radius:50%;border:1px solid var(--oc);opacity:.35;pointer-events:none}"+
 "#nwM .nwo{cursor:default}"+
 ".nwn{font-size:.8rem!important;font-weight:600;color:var(--ink)!important;letter-spacing:.01em}"+
 ".nws{display:inline-block;max-width:100%;box-sizing:border-box;margin-top:5px!important;padding:3px 10px;border-radius:999px;background:var(--glass);border:1px solid var(--line);font-size:.68rem!important}"+
 ".nws.e{background:none;border-color:transparent;padding:3px 0}"+
 ".nwt{font-size:.62rem!important;margin-top:3px!important}"+
 ".nwtk{position:absolute;left:50%;top:-33px;z-index:8;display:flex;align-items:center;gap:5px;white-space:nowrap;padding:5px 11px 5px 8px;border-radius:999px;background:linear-gradient(135deg,#ff6f9c,#e0356b);color:#fff;font-size:.66rem;font-weight:600;letter-spacing:.01em;box-shadow:0 8px 20px -6px rgba(224,53,107,.7);opacity:0;pointer-events:none;transform:translateX(-50%) scale(.5);transform-origin:50% 120%}"+
 ".nwtk:after{content:'';position:absolute;left:50%;bottom:-3px;width:8px;height:8px;background:#e0356b;transform:translateX(-50%) rotate(45deg);border-radius:0 0 2px 0}"+
 ".nwtk.on{pointer-events:auto;cursor:pointer;animation:nwtkIn .7s cubic-bezier(.3,1.5,.5,1) forwards,nwtkF 3.2s ease-in-out .8s infinite}"+
 ".nwtk.out{animation:nwtkOut .35s ease-in forwards}"+
 ".nwtkh{font-weight:400;font-size:.8rem;display:inline-block;animation:nwbt 1.1s ease-in-out infinite}"+
 ".nwtkt{display:inline-block;clip-path:inset(0 100% 0 0);animation:nwrv .8s steps(14,end) .3s forwards}"+
 "@keyframes nwtkIn{0%{opacity:0;transform:translateX(-50%) translateY(14px) scale(.5)}100%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}"+
 "@keyframes nwtkF{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-3px)}}"+
 "@keyframes nwtkOut{to{opacity:0;transform:translateX(-50%) translateY(-8px) scale(.85)}}"+
 "@keyframes nwbt{0%,100%{transform:scale(1)}50%{transform:scale(1.28)}}"+
 "@keyframes nwrv{to{clip-path:inset(0 0 0 0)}}"+
 /* ভয়েস নোট ছোট */
 ".sl:has(#vrec){padding:7px 12px!important;margin-bottom:8px!important}.sl:has(#vrec) #vn:empty{display:none}.sl:has(#vrec) #vl audio{height:28px}"+
 "#vrec{font-size:.68rem!important;padding:4px 10px!important;border-radius:999px!important}"+
 "#vmic{font-size:1rem!important;padding:4px 9px!important}#vbar{padding:4px 8px!important;font-size:.72rem}"+
 "@media (prefers-reduced-motion:reduce){.nwtk.on,.nwtkh,.nwtkt{animation:none!important;clip-path:none;opacity:1;transform:translateX(-50%)}}";
 document.head.appendChild(st);

 /* ---------- কার্ড ---------- */
 function col(id,nm){return '<div class="nwc" id="'+id+'"><div class="nwo n" role="button" tabindex="0"><i class="nwgl"></i><div class="nwp"></div><b class="nwf" style="display:none"></b><i class="nwon"></i></div><div class="nwn">'+nm+'</div><div class="nws e"></div><div class="nwt"></div></div>'}
 var card=document.createElement("div");card.className="card nw";card.id="nw";
 card.innerHTML='<div class="nwh"><span>আমাদের এখন</span><button class="nwm" aria-label="স্ট্যাটাস, আলো ও ফিলিং বদলাও">⋯</button></div>'+
  '<div class="nwg" id="nwg">'+col("nwM","তুমি")+'<div class="nwth" id="nwth"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="nwl0" d="M0 20 C25 6,75 34,100 20"/><path class="nwl1" d="M0 20 C25 6,75 34,100 20"/></svg></div>'+col("nwP","—")+'</div>'+
  '<div class="nwtray" id="nwtr" style="display:none"></div><div class="nwhint" id="nwhint"></div>';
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
 function openSh(){bd.classList.add("on");sh.classList.add("on")}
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
  }

 /* অ্যাপের আগের ডম থেকে ছবি ও অনলাইন অবস্থা নেওয়া */
 function pres(){
  var a=document.querySelector("#avMe img"),b=document.querySelector("#avPt img");
  S.m.av=a?a.src:"";S.p.av=b?b.src:"";
  var d=$("dotPt");S.p.on=!!(d&&d.classList.contains("on"));
  var t=$("stPt")?$("stPt").textContent:"";S.p.seen=/শেষ দেখা/.test(t)?t.replace(/^.*শেষ দেখা:\s*/,""):"";
  render()}
 ["avMe","avPt","dotPt","stPt"].forEach(function(id){var e=$(id);if(e)new MutationObserver(pres).observe(e,{childList:true,subtree:true,attributes:true,characterData:true})});
 pres();setInterval(render,30000);

 function closeTray(){}
 /* আমার ছবি শুধু দেখানোর জন্য: বাছাই সব ⋯ শিটের ভেতরে */
 oM.removeAttribute("role");oM.removeAttribute("tabindex");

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

 /* ---------- "ভাবছে" লেবেল: একবার দেখলে আর আসে না, নতুন পাঠালে আবার ---------- */
 var tk=document.createElement("div");tk.className="nwtk";tk.setAttribute("role","status");$M.appendChild(tk);
 var tkT=0,tkH=0,pend=0;
 function sKey(){return "nw_ps_"+(typeof WHO!=="undefined"?WHO:"")}
 function sGet(){try{return +localStorage.getItem(sKey())||0}catch(e){return 0}}
 function sSet(v){try{localStorage.setItem(sKey(),String(v))}catch(e){}}
 function hideTk(){clearTimeout(tkT);if(!tk.classList.contains("on"))return;tk.classList.remove("on");tk.classList.add("out");$g.classList.remove("tk");clearTimeout(tkH);tkH=setTimeout(function(){tk.className="nwtk";tk.innerHTML=""},400)}
 function showTk(ts){
  var home=$("home");
  if(document.hidden||(home&&!home.classList.contains("on"))){pend=Math.max(pend,ts);return}
  if(ts<=sGet())return;
  sSet(ts);pend=0;
  var nm=(typeof PN!=="undefined"&&typeof PW!=="undefined"&&PN[PW])?PN[PW]:"ও";
  clearTimeout(tkH);tk.className="nwtk";tk.innerHTML='<b class="nwtkh">💗</b><span class="nwtkt"></span>';tk.lastChild.textContent=nm+" তোমাকে ভাবছে";
  $g.classList.add("tk");void tk.offsetWidth;tk.classList.add("on");
  clearTimeout(tkT);tkT=setTimeout(hideTk,12000)}
 tk.addEventListener("click",hideTk);
 document.addEventListener("visibilitychange",function(){if(document.hidden)hideTk();else if(pend){var v=pend;setTimeout(function(){showTk(v)},500)}});
 if($("home"))new MutationObserver(function(){if(pend&&$("home").classList.contains("on")){var v=pend;setTimeout(function(){showTk(v)},400)}}).observe($("home"),{attributes:true,attributeFilter:["class"]});

 /* ---------- ডেটা (আগের মতোই একই ডকুমেন্ট) ---------- */
 var _s=start;
 start=function(){var was=ran;ran=true;_s();if(was)return;
  function on(path,fn){DB.doc(path).onSnapshot(function(s){fn(s.exists?s.data():null);render()},function(){})}
  on("live/"+WHO,function(d){S.m.mood=d&&d.mood!=null?d.mood:null});
  on("live/"+PW,function(d){S.p.mood=d&&d.mood!=null?d.mood:null;
   if(d&&d.ping){
    if(!firstSnap&&d.ping>lastPing){fly("in");(function(t){setTimeout(function(){showTk(t)},RM?0:1050)})(d.ping)}
    else if(firstSnap&&d.ping>sGet()){fly("in");(function(t){setTimeout(function(){showTk(t)},RM?300:1250)})(d.ping)}
    lastPing=d.ping}firstSnap=false});
  on("meta/status_"+WHO,function(d){S.m.st=d});on("meta/status_"+PW,function(d){S.p.st=d});
  on("meta/light_"+WHO,function(d){S.m.li=d});on("meta/light_"+PW,function(d){S.p.li=d})};
 render();
 /* ম্যাপ কার্ড (location.js) পরে বসে, তাই সব স্ক্রিপ্ট লোড হলে "আমাদের এখন" হিরোর ঠিক নিচে (ম্যাপের উপরে) আনা */
 function top(){if(hero&&card.previousElementSibling!==hero)hero.insertAdjacentElement("afterend",card)}
 top();window.addEventListener("load",function(){top();setTimeout(top,600);setTimeout(top,2500)});
})();
