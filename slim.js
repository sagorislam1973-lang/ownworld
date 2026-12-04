/* ===== হোমের ছোট কার্ডগুলো কম জায়গায়, আরও সুন্দর করে =====
   শুধু চেহারা বদলায়। আগের সব ডেটা, বাটন ও লজিক হুবহু একই (একই id, একই হ্যান্ডলার)। */
(function(){
 function $(i){return document.getElementById(i)}
 var st=document.createElement("style");
 st.textContent=
 ".sl{padding:11px 14px!important;margin-bottom:10px!important;border-radius:18px!important}"+
 ".sl>.serif:first-child,.sl .slt{font-size:.88rem!important;margin:0 0 6px!important}"+
 ".sl .hint{font-size:.72rem}.sl p.note{font-size:.72rem;margin:4px 0 0}"+
 ".sl input[type=text],.sl input[type=date]{padding:8px 12px;border-radius:12px;font-size:.85rem;margin:0}"+
 ".sl button{padding:8px 14px;font-size:.82rem;width:auto}.sl button.sltg{padding:5px 10px;font-size:.72rem;margin-top:6px}"+
 ".slr{display:flex;gap:6px;align-items:center}.slr input{flex:1;min-width:0}"+
 ".slh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.slh .serif{margin:0!important}"+
 ".ngt{display:flex;align-items:center;gap:10px}.ngt>div{flex:1;min-width:0}.ngt .hint{margin:0!important;font-size:.64rem!important;line-height:1.35}.ngt button{flex:0 0 auto}"+
 /* চিঠি ও কাউন্টার */
 ".letter{padding:11px 16px!important;margin-bottom:10px!important}.letter .serif{font-size:.98rem!important;line-height:1.65!important}.letter small{font-size:.6rem!important}"+
 ".row{gap:8px}.row .count{padding:8px 6px!important;margin-bottom:8px!important;border-radius:16px!important}.count b{font-size:1.35rem!important}.count span{font-size:.64rem!important}"+
 "#dted{padding:6px!important;font-size:.76rem!important;margin:-2px 0 10px!important}"+
 /* পরের দেখা */
 ".cdx{display:none;gap:6px;margin-top:8px}.open>.cdx{display:flex}.cdx input{flex:1;min-width:0}"+
 "#cdv{font-size:1.35rem!important;margin:0!important}"+
 /* আজকের প্রশ্ন */
 "#dq{font-size:.92rem!important;margin:2px 0 8px!important;line-height:1.5}"+
 "#da{display:flex;gap:6px;flex-wrap:wrap;align-items:center;perspective:500px}#da input{flex:1 1 130px;min-width:0}#da button{flex:0 0 auto}"+
 "#da p{flex:1 1 100%;margin:0!important;padding:6px 10px;border-radius:12px;background:var(--glass);border:1px solid var(--line);font-size:.8rem;animation:slflip .6s both}#da p:nth-child(2){animation-delay:.14s}"+
 "@keyframes slflip{from{transform:rotateX(90deg);opacity:0}to{transform:none;opacity:1}}"+
 /* নোট */
 ".nt #nbl>div:nth-child(n+2){display:none}.nt.open #nbl>div:nth-child(n+2){display:block}.nt #nbl .hint{margin:0 0 6px}"+
 /* ভয়েস */
 "#vrec{font-size:.74rem!important;padding:6px 12px!important}#vl audio{height:34px}"+
 /* হাত ধরো */
 "#hp{height:84px!important;border-radius:22px!important;border:1.5px solid var(--line)!important;background:linear-gradient(120deg,var(--glass),rgba(255,143,177,.2))!important}"+
 "#hp.both{box-shadow:0 0 0 3px rgba(224,53,107,.25),0 0 26px rgba(224,53,107,.5)!important}#hp.me{box-shadow:0 0 0 4px rgba(255,143,177,.3)!important}#hp.pt{box-shadow:0 0 0 4px rgba(224,53,107,.22)!important}"+
 "#hpi{font-size:1.7rem!important;z-index:2}#hp.both #hpi{animation:slbeat .9s ease-in-out infinite}@keyframes slbeat{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}"+
 "#hp i{width:56px!important;height:56px!important;margin:-28px 0 0 -28px!important}"+
 "#hp .hpa{position:absolute;top:50%;width:40px;height:40px;margin-top:-20px;border-radius:50%;border:2px solid var(--rose2);background:var(--glass);overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:1.2rem;pointer-events:none;z-index:2}"+
 "#hp .hpa img{width:100%;height:100%;object-fit:cover}#hp .a1{left:10px}#hp .a2{right:10px}"+
 "#hp .hpt{position:absolute;left:56px;right:56px;top:50%;height:0;border-top:2px dotted var(--rose2);opacity:.6;pointer-events:none}"+
 "#hp .hpl,#hp .hpr{position:absolute;top:50%;height:3px;margin-top:-1.5px;width:0;border-radius:2px;background:linear-gradient(90deg,var(--rose2),var(--rose));box-shadow:0 0 8px var(--rose2);transition:width .6s cubic-bezier(.2,.8,.2,1);pointer-events:none}"+
 "#hp .hpl{left:56px}#hp .hpr{right:56px;background:linear-gradient(270deg,var(--rose2),var(--rose))}"+
 "#hp.me .hpl,#hp.both .hpl{width:calc(50% - 56px)}#hp.pt .hpr,#hp.both .hpr{width:calc(50% - 56px)}"+
 "#hp .hps{position:absolute;left:0;right:0;bottom:3px;text-align:center;font-size:.6rem;color:var(--soft);pointer-events:none;z-index:2}"+
 "#hn{text-align:center;font-size:.68rem!important;margin:6px 0 0!important}"+
 /* এই দিনে (খালি হলে এক লাইন) */
 "#otd.empty>.serif{display:none}#otd.empty p{margin:0;text-align:center;font-size:.7rem}"+
 "@media (prefers-reduced-motion:reduce){#hp.both #hpi,#da p{animation:none}}";
 document.head.appendChild(st);

 function card(id){var e=$(id);return e&&e.closest(".card")}
 function add(c,cls){if(c)c.classList.add.apply(c.classList,cls.split(" "))}

 /* পরের দেখা: ভাঁজ করা এডিটর */
 var cd=card("cdv");
 if(cd){add(cd,"sl");var x=document.createElement("div");x.className="cdx";x.appendChild($("cdi"));x.appendChild($("cdb"));cd.appendChild(x);
  var tg=document.createElement("button");tg.className="ghost";tg.textContent="✏️";tg.setAttribute("aria-label","পরের দেখার তারিখ বদলাও");tg.style.cssText="position:absolute;right:12px;top:10px;padding:4px 10px";
  cd.style.position="relative";cd.appendChild(tg);tg.onclick=function(){cd.classList.toggle("open")};
  $("cdb").addEventListener("click",function(){setTimeout(function(){cd.classList.remove("open")},500)})}

 /* হাত ধরো */
 var hc=card("hp");
 if(hc){add(hc,"sl");var hp=$("hp");
  hp.insertAdjacentHTML("beforeend",'<span class="hpt"></span><span class="hpl"></span><span class="hpr"></span><span class="hpa a1">🙂</span><span class="hpa a2">💗</span><span class="hps"></span>');
  hc.appendChild($("hn"));
  function sync(){[["a1","avMe","🙂"],["a2","avPt","💗"]].forEach(function(a){var o=hp.querySelector("."+a[0]),im=document.querySelector("#"+a[1]+" img"),u=im?im.src:"";
   if(o.getAttribute("data-u")===u&&o.firstChild)return;o.setAttribute("data-u",u);o.innerHTML="";if(u){var i=document.createElement("img");i.src=u;i.alt="";o.appendChild(i)}else o.textContent=a[2]})}
  sync();["avMe","avPt"].forEach(function(id){var e=$(id);if(e)new MutationObserver(sync).observe(e,{childList:true})});
  var t0=0,iv=0,hb=0,ps=hp.querySelector(".hps"),clr=0;
  function sec(){ps.textContent="একসাথে "+bn(Math.round((Date.now()-t0)/1000))+" সেকেন্ড 💗"}
  new MutationObserver(function(){
   var both=hp.classList.contains("both");
   if(both&&!t0){t0=Date.now();clearTimeout(clr);sec();iv=setInterval(sec,1000);hb=setInterval(function(){if(navigator.vibrate&&!document.hidden)try{navigator.vibrate([40,110,40])}catch(e){}},1300)}
   else if(!both&&t0){clearInterval(iv);clearInterval(hb);var s=Math.round((Date.now()-t0)/1000);t0=0;ps.textContent="শেষবার একসাথে "+bn(s)+" সেকেন্ড";clr=setTimeout(function(){ps.textContent=""},5000)}
  }).observe(hp,{attributes:true,attributeFilter:["class"]})}

 /* আজকের প্রশ্ন */
 add(card("dq"),"sl");

 /* নোট */
 var nc=card("nin");
 if(nc){add(nc,"sl nt");var r=document.createElement("div");r.className="slr";nc.insertBefore(r,$("nin"));r.appendChild($("nin"));r.appendChild($("nsend"));
  var tgl=document.createElement("button");tgl.className="ghost sltg";tgl.style.display="none";nc.insertBefore(tgl,r);
  function cnt(){var n=$("nbl").children.length;tgl.style.display=n>1?"":"none";tgl.textContent=nc.classList.contains("open")?"কম দেখাও ▴":"আরও "+bn(n-1)+" টা নোট ▾"}
  tgl.onclick=function(){nc.classList.toggle("open");cnt()};
  new MutationObserver(cnt).observe($("nbl"),{childList:true});cnt()}

 /* ভয়েস নোট */
 var vc=card("vrec");
 if(vc){add(vc,"sl");var h=document.createElement("div");h.className="slh";var ttl=vc.firstElementChild;vc.insertBefore(h,ttl);h.appendChild(ttl);h.appendChild($("vrec"))}

 /* শুভরাত্রি ও নোটিফিকেশন: এক সারিতে */
 function rowify(btnId,hintEl){var c=card(btnId);if(!c)return;add(c,"sl ngt");var left=document.createElement("div");
  [].slice.call(c.children).forEach(function(e){if(e.id!==btnId)left.appendChild(e)});c.insertBefore(left,c.firstChild)}
 rowify("nhb");rowify("nfb");

 /* এই দিনে: স্মৃতি না থাকলে এক লাইন */
 var ot=$("otd");
 if(ot){add(ot,"sl");var ob=$("otdb");function chk(){ot.classList.toggle("empty",/কোনো স্মৃতি নেই/.test(ob.textContent))}
  new MutationObserver(chk).observe(ob,{childList:true,subtree:true});chk()}
})();
