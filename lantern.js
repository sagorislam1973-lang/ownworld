/* ===== 🏮 ফানুসের আকাশ: ফানুস ওর জেলার ওপর উড়ে ফেটে লেখা ফুটে ওঠে; এক লেখা আরেকটার ওপর উঠে না ===== */
(function(){
 if(!window.LVdm)return;
 var map=null,L={},Q=[],busy=false,first=true,pend=0,labels=[],active=0,reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 var pn=LV.el("div","panel card");pn.id="lnpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.1rem">🏮 ফানুসের আকাশ</div><p class="hint" style="text-align:center;margin:2px 0 8px">ইচ্ছে বা ভালোবাসার কথা লিখে ফানুস ওড়াও। ওর জেলার আকাশে উঠে ফেটে লেখাটা ফুটে উঠবে।</p><div id="lnm"></div><div class="dkadd" style="margin-top:10px"><input type="text" id="lni" maxlength="120" placeholder="একটা ইচ্ছে বা কথা লেখো"><button id="lng">🏮 ওড়াও</button></div><div id="lnpk"></div><p class="hint" id="lnn" style="text-align:center;margin:6px 0 0"></p><div class="seg" style="margin-top:10px"><button id="lnall" class="on" style="flex:none;padding:7px 14px">🔁 সব আবার ওড়াও</button></div><div id="lnl"></div>';
 LV.panelChip($("mm"),$("mem"),"🏮 ফানুসের আকাশ",pn,function(){init();ren();seed()});
 function pt(){return LVdm.resolve(PW)}
 function init(){
  if(map)return;map=LVdm.create($("lnm"),{night:true});
  var pp=LVdm.picker(PW,LV.pn()+" এখন কোন জেলায়? (ফানুস ওখানে উড়বে)",function(){});$("lnpk").appendChild(pp);pn._pk=pp;
  $("lng").onclick=send;$("lni").onkeydown=function(e){if(e.key==="Enter")send()};
  $("lnall").onclick=function(){seed(true)};
  LVdm.sub(function(){if(pn.classList.contains("on"))pn._pk.refresh()});
  var a=LVdm.resolve(WHO),b=pt(),pts=[];if(a)pts.push([a.x,a.y]);if(b)pts.push([b.x,b.y]);if(pts.length)map.fit(pts,3)}
 function send(){
  var t=$("lni").value.trim(),b=pt();if(!t||!DB)return;if(!b){$("lnn").textContent="আগে ওপরে ওর জেলা বেছে নাও।";return}
  $("lng").disabled=true;
  DB.collection("lanterns").add({from:WHO,text:t.slice(0,120),t:Date.now(),lat:b.lat,lng:b.lng,dn:b.bn||""})
   .then(function(){$("lni").value="";$("lnn").textContent=LV.pn()+"র আকাশে ফানুস উড়ে গেল 🏮";$("lng").disabled=false})
   .catch(function(e){$("lnn").textContent="সমস্যা: "+e.code;$("lng").disabled=false})}
 function el(c,h){var e=document.createElement("div");e.className=c;e.innerHTML=h||"";return e}
 /* সারিতে সাজিয়ে একটা একটা করে ওড়ানো */
 function seed(all){
  var a=Object.keys(L).map(function(k){return L[k]}).sort(function(p,q){return p.t-q.t});if(!all)a=a.slice(-6);
  a.forEach(function(o){if(Q.indexOf(o.id)<0)Q.push(o.id)});pend=0;run()}
 function run(){
  if(busy||!Q.length||!map||!pn.classList.contains("on"))return;
  var id=Q.shift(),o=L[id];if(!o){run();return}busy=true;
  fly(o,function(){setTimeout(function(){busy=false;run()},reduce?500:3200)})}
 function rects(){var s=map.size();return {w:s[0],h:s[1]}}
 function fly(o,burstCb){
  var p=LVdm.proj(o.lat,o.lng),mine=o.from===WHO,e=el("lnt "+(mine?"":"pk"),'<div class="fl"></div>'),sp=map.sprite(e,p[0],p[1]),H=rects().h,rise=H*(.2+Math.random()*.14),D=reduce?600:6200,t0=performance.now(),ph=Math.random()*6;
  (function st(t){var k=Math.min(1,(t-t0)/D),ease=1-Math.pow(1-k,2);sp.off(Math.sin(k*5+ph)*9,-rise*ease);e.style.opacity=k>.92?String(1-(k-.92)/.08):"1";
   if(k<1){requestAnimationFrame(st);return}
   var B=map.scr(p[0],p[1]);B=[B[0]+Math.sin(5+ph)*9,B[1]-rise];sp.remove();burst(o,p,rise,B);burstCb()})(t0)}
 function burst(o,p,rise,B){
  /* কণা */
  if(!reduce){var pe=el("lnt","");pe.style.width="1px";var ps=map.sprite(pe,p[0],p[1]);ps.off(Math.sin(5)*0,-rise);
   for(var i=0;i<16;i++){var q=el("lnp","");var a=i/16*6.283,r=28+Math.random()*26;q.style.setProperty("--x",Math.cos(a)*r+"px");q.style.setProperty("--y",Math.sin(a)*r+"px");if(i%2)q.style.background="#ff9ec5";pe.appendChild(q)}
   setTimeout(function(){ps.remove()},1200)}
  /* লেবেল: আগের লেখার ওপর না বসে এমন জায়গা খোঁজা */
  var lb=el("lnl","");lb.textContent=o.text;var sm=document.createElement("small");sm.textContent="— "+LVdm.who(o.from);lb.appendChild(sm);lb.style.visibility="hidden";
  var s=map.sprite(lb,p[0],p[1]),W=lb.offsetWidth,Hh=lb.offsetHeight,sz=rects(),bx=B[0],by=B[1];
  var cand=[[0,-Hh/2-18],[0,Hh/2+18],[W/2+22,-4],[-W/2-22,-4],[W/2+14,-Hh-6],[-W/2-14,-Hh-6],[W/2+14,Hh+6],[-W/2-14,Hh+6],[0,-Hh*1.5-30],[0,Hh*1.5+30]];
  labels=labels.filter(function(r){return r.alive});
  function fit(c){var x=bx+c[0],y=by+c[1],dx=c[0],dy=c[1];if(x-W/2<4)dx+=4-(x-W/2);if(x+W/2>sz.w-4)dx-=(x+W/2)-(sz.w-4);if(y-Hh/2<4)dy+=4-(y-Hh/2);if(y+Hh/2>sz.h-4)dy-=(y+Hh/2)-(sz.h-4);return [dx,dy]}
  function hit(a,b){return a.x1<b.x2&&a.x2>b.x1&&a.y1<b.y2&&a.y2>b.y1}
  var pick=null,pr=null;
  for(var i=0;i<cand.length&&!pick;i++){var c=fit(cand[i]),r={x1:bx+c[0]-W/2-6,x2:bx+c[0]+W/2+6,y1:by+c[1]-Hh/2-6,y2:by+c[1]+Hh/2+6};
   if(!labels.some(function(l){return hit(l,r)})){pick=c;pr=r}}
  if(!pick){pick=fit(cand[0]);pr={x1:bx+pick[0]-W/2,x2:bx+pick[0]+W/2,y1:by+pick[1]-Hh/2,y2:by+pick[1]+Hh/2}}
  pr.alive=true;labels.push(pr);s.off(pick[0],pick[1]-rise);lb.style.visibility="";
  var hold=reduce?4000:Math.min(11000,5500+o.text.length*70);
  setTimeout(function(){lb.classList.add("out");setTimeout(function(){s.remove();pr.alive=false},1000)},hold)}
 function ren(){
  var l=$("lnl");if(!l)return;l.innerHTML="";var a=Object.keys(L).map(function(k){return L[k]}).sort(function(p,q){return q.t-p.t}).slice(0,20);
  if(!a.length){l.innerHTML='<p class="hint" style="text-align:center;margin:12px 0">এখনো কোনো ফানুস ওড়েনি 🏮</p>';return}
  a.forEach(function(o){var d=el("tdi "+(o.from===WHO?"":"d"),'<b>'+(o.from===WHO?"আমি":LVdm.who(o.from))+'</b><div><p></p><small></small></div>');d.querySelector("p").textContent=o.text;d.querySelector("small").textContent=ft(o.t)+(o.dn?" · "+o.dn+"র আকাশে":"");
   var b=document.createElement("button");b.className="ghost";b.textContent="▶ আবার ওড়াও";b.onclick=function(){Q.push(o.id);run()};d.appendChild(b);
   if(o.from===WHO){var x=document.createElement("button");x.className="ghost";x.textContent="🗑️ মুছো";x.onclick=function(){if(confirm("ফানুসটা মুছে ফেলবে?"))DB.collection("lanterns").doc(o.id).delete()};d.appendChild(x)}
   l.appendChild(d)})}
 LV.onStart(function(){
  DB.collection("lanterns").orderBy("t","desc").limit(40).onSnapshot(function(qs){
   qs.docChanges().forEach(function(c){var id=c.doc.id;if(c.type==="removed"){delete L[id];return}var o=c.doc.data();o.id=id;var isNew=!(id in L);L[id]=o;
    if(c.type==="added"&&isNew&&!first){if(pn.classList.contains("on")){Q.push(id);run()}else if(o.from!==WHO){pend++;toast("🏮 "+LVdm.who(o.from)+" একটা ফানুস উড়িয়েছে!",function(){goTab("mem");[].forEach.call($("mm").children,function(ch){if(/ফানুসের আকাশ/.test(ch.textContent))ch.click()})})}}});
   first=false;if(pn.classList.contains("on"))ren()},function(){})});
})();
