/* ===== 🍾 বোতলে চিঠি: আমার জায়গা থেকে ওর জায়গার দিকে ডটেড ম্যাপে ভেসে যায়; দূরত্ব অনুযায়ী সময় লাগে ===== */
(function(){
 if(!window.LVdm)return;
 var MINPERKM=1.2,MINSEC=120,B={},map=null,pins={},sprites={},arcs={},sel="",seen={},notified={};
 var pn=LV.el("div","panel card");pn.id="btpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.1rem">🍾 বোতলে চিঠি</div><p class="hint" style="text-align:center;margin:2px 0 8px">চিঠি লিখে বোতলে ভরে ছেড়ে দাও। ওর জায়গার দিকে ভেসে যাবে, দূরত্ব যত বেশি সময় তত বেশি।</p><div id="btm"></div><div id="btinfo" class="btinfo"></div><button id="btnew" style="margin:10px 0 0">✍️ নতুন বোতল ভাসাও</button><div id="btsh" class="btsh" style="display:none"><textarea id="btt" maxlength="400" rows="4" placeholder="চিঠিটা লেখো…"></textarea><div id="btpk"></div><p class="hint" id="btd" style="text-align:center;margin:4px 0"></p><div class="two"><button id="btgo">🍾 ভাসিয়ে দাও</button><button class="ghost" id="btx">থাক</button></div></div><div id="btl"></div>';
 LV.panelChip($("mm"),$("mem"),"🍾 বোতলে চিঠি",pn,function(){init();ren();draw();fit()});
 function me(){return LVdm.resolve(WHO)}function pt(){return LVdm.resolve(PW)}
 function init(){
  if(map)return;map=LVdm.create($("btm"),{});
  var pm=LVdm.picker(WHO,"আমি এখন কোন জেলায়?",pre),pp=LVdm.picker(PW,LV.pn()+" এখন কোন জেলায়?",pre);$("btpk").appendChild(pm);$("btpk").appendChild(pp);pn._pk=[pm,pp];
  $("btnew").onclick=function(){$("btsh").style.display="";$("btnew").style.display="none";pre();$("btt").focus()};
  $("btx").onclick=function(){$("btsh").style.display="none";$("btnew").style.display=""};
  $("btt").oninput=pre;$("btgo").onclick=sendB;
  LVdm.sub(function(){if(pn.classList.contains("on")){pn._pk.forEach(function(p){p.refresh()});pins2();pre();draw()}})}
 function dur(k){return Math.max(MINSEC,Math.round(k*MINPERKM*60))*1000}
 function fmt(ms){var s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600),m=Math.floor((s%3600)/60);
  if(h)return bn(h)+" ঘণ্টা"+(m?" "+bn(m)+" মিনিট":"");if(m)return bn(m)+" মিনিট"+(s%60&&m<5?" "+bn(s%60)+" সেকেন্ড":"");return bn(s)+" সেকেন্ড"}
 function pre(){
  var a=me(),b=pt(),d=$("btd");if(!d)return;
  if(!a||!b){d.textContent="দুজনের জায়গা জানা দরকার, ওপরের জেলা বেছে নাও।";$("btgo").disabled=true;return}
  var k=LVdm.km(a.lat,a.lng,b.lat,b.lng);d.textContent="দূরত্ব ≈ "+(k<1?bn(Math.round(k*1000))+" মি":bn(Math.round(k*10)/10)+" কিমি")+" · পৌঁছাতে ≈ "+fmt(dur(k));
  $("btgo").disabled=!$("btt").value.trim()}
 function sendB(){
  var t=$("btt").value.trim(),a=me(),b=pt();if(!t||!a||!b||!DB)return;
  var k=LVdm.km(a.lat,a.lng,b.lat,b.lng);$("btgo").disabled=true;
  DB.collection("bottles").add({from:WHO,to:PW,text:t.slice(0,400),t0:Date.now(),t:Date.now(),dur:dur(k),km:Math.round(k*10)/10,alat:a.lat,alng:a.lng,blat:b.lat,blng:b.lng,opened:false})
   .then(function(){$("btt").value="";$("btsh").style.display="none";$("btnew").style.display="";if(window.burst)burst()})
   .catch(function(e){$("btd").textContent="সমস্যা: "+e.code;$("btgo").disabled=false})}
 /* বেজিয়ার বাঁকা পথ */
 function geom(o){var a=LVdm.proj(o.alat,o.alng),b=LVdm.proj(o.blat,o.blng),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,px=-dy/L,py=dx/L;if(py>0){px=-px;py=-py}
  var c=[(a[0]+b[0])/2+px*L*.22,(a[1]+b[1])/2+py*L*.22];return {a:a,b:b,c:c}}
 function at(g,p){var q=1-p;return [q*q*g.a[0]+2*q*p*g.c[0]+p*p*g.b[0],q*q*g.a[1]+2*q*p*g.c[1]+p*p*g.b[1]]}
 function prog(o){return Math.max(0,Math.min(1,(Date.now()-o.t0)/o.dur))}
 function mk(cls,html){var e=document.createElement("div");e.className=cls;e.innerHTML=html;return e}
 function pins2(){
  ["sagor","shima"].forEach(function(k){var p=LVdm.resolve(k);if(!p){if(pins[k]){pins[k].remove();delete pins[k]}return}
   if(!pins[k]){var e=mk("dmpin "+(k===WHO?"me":"pt"),"<i></i><span></span>");e.lastChild.textContent=LVdm.who(k);pins[k]=map.sprite(e,p.x,p.y)}else pins[k].move(p.x,p.y)})}
 function draw(){
  if(!map)return;pins2();var og=map.og,vis={};
  Object.keys(B).forEach(function(id){var o=B[id],age=Date.now()-(o.openedAt||0);if(o.opened&&age>864e5)return;vis[id]=1;
   var g=geom(o),p=prog(o);
   if(!arcs[id]){var e=document.createElementNS("http://www.w3.org/2000/svg","path");e.setAttribute("class","btarc");e.setAttribute("vector-effect","non-scaling-stroke");og.appendChild(e);arcs[id]=e}
   arcs[id].setAttribute("d","M"+g.a[0]+" "+g.a[1]+" Q"+g.c[0]+" "+g.c[1]+" "+g.b[0]+" "+g.b[1]);arcs[id].classList.toggle("done",!!o.opened);
   var q=at(g,p),arr=p>=1;
   if(!sprites[id]){var el=mk("btb","<span>🍾</span><b></b>");el.onclick=function(){pick(id)};sprites[id]=map.sprite(el,q[0],q[1])}else sprites[id].move(q[0],q[1]);
   var el2=sprites[id].o.el;el2.classList.toggle("arr",arr&&!o.opened);el2.classList.toggle("opn",!!o.opened);el2.lastChild.textContent=(arr&&!o.opened&&o.to===WHO)?"📜 খোলো":""});
  Object.keys(sprites).forEach(function(id){if(!vis[id]){sprites[id].remove();delete sprites[id];if(arcs[id]){arcs[id].remove();delete arcs[id]}}})}
 function fit(){if(!map)return;var pts=[],a=me(),b=pt();if(a)pts.push([a.x,a.y]);if(b)pts.push([b.x,b.y]);if(pts.length)map.fit(pts,2.2)}
 function pick(id){var o=B[id];if(!o)return;sel=id;if(o.to===WHO&&prog(o)>=1)openB(id);else{var g=geom(o),q=at(g,prog(o));map.focus(q[0],q[1],40)}}
 function openB(id){
  var o=B[id];if(!o)return;
  var ov=mk("btr",'<div class="btp"><div class="serif"></div><small></small><p></p><button>বন্ধ করো</button></div>');
  ov.querySelector(".serif").textContent="🍾 "+(o.from===WHO?"আমার":PN[o.from]+"র")+" বোতলের চিঠি";ov.querySelector("small").textContent=ft(o.t0)+" · "+bn(o.km)+" কিমি পাড়ি দিয়েছে";ov.querySelector("p").textContent=o.text;
  ov.querySelector("button").onclick=function(){ov.remove()};ov.onclick=function(e){if(e.target===ov)ov.remove()};document.body.appendChild(ov);
  if(o.to===WHO&&!o.opened&&prog(o)>=1)DB.collection("bottles").doc(id).update({opened:true,openedAt:Date.now()}).then(function(){if(window.logEv)logEv("বোতলের চিঠি খুলেছে 🍾","home")});
  if(window.burst&&o.to===WHO&&!o.opened)burst()}
 function ren(){
  var l=$("btl");if(!l)return;l.innerHTML="";var a=Object.keys(B).map(function(k){return B[k]}).sort(function(p,q){return q.t0-p.t0}).slice(0,30);
  if(!a.length){l.innerHTML='<p class="hint" style="text-align:center;margin:12px 0">এখনো কোনো বোতল ভাসেনি। প্রথমটা তুমি ছাড়ো 🍾</p>';return}
  a.forEach(function(o){var mine=o.from===WHO,d=mk("tdi btrow"+(o.opened?" dn":""),'<b>'+(mine?"📤":"📥")+'</b><div><p></p><div class="btbar"><i></i></div><small></small></div>');d.id="bt_"+o.id;
   d.querySelector("p").textContent=mine?"আমি → "+PN[PW]:PN[o.from]+" → আমি";
   var bs=document.createElement("div");bs.style.cssText="display:flex;gap:6px;width:100%";
   var b1=document.createElement("button");b1.className="ghost";b1.textContent="📍";b1.setAttribute("aria-label","ম্যাপে দেখো");b1.style.width="44px";b1.onclick=function(){sel=o.id;var g=geom(o);var q=at(g,prog(o));map.focus(q[0],q[1],45);window.scrollTo({top:pn.offsetTop,behavior:"smooth"})};bs.appendChild(b1);
   var b2=document.createElement("button");b2.textContent=mine?"📜 আমার লেখা":"📜 খোলো";b2.onclick=function(){if(!mine&&prog(o)<1)return;openB(o.id)};b2.className=(mine||prog(o)>=1)?"":"ghost";b2.dataset.act="1";bs.appendChild(b2);
   if(o.opened||mine){var b3=document.createElement("button");b3.className="ghost";b3.textContent="🗑️";b3.setAttribute("aria-label","মুছো");b3.style.width="44px";b3.onclick=function(){if(confirm("বোতলটা মুছে ফেলবে?"))DB.collection("bottles").doc(o.id).delete()};bs.appendChild(b3)}
   d.appendChild(bs);d._o=o;l.appendChild(d)});upd()}
 function upd(){
  var f=0,r=0;
  [].forEach.call($("btl").querySelectorAll(".btrow"),function(d){var o=d._o,p=prog(o),s=d.querySelector("small"),bar=d.querySelector(".btbar i"),b2=d.querySelector("button[data-act]"),mine=o.from===WHO;
   bar.style.width=(p*100)+"%";
   if(o.opened)s.textContent="✓ "+(mine?"ও খুলেছে":"তুমি খুলেছো")+" · "+ft(o.openedAt||o.t0);
   else if(p>=1){s.textContent=mine?"পৌঁছে গেছে, ও এখনো খোলেনি":"পৌঁছে গেছে — খুলে পড়ো!";r++}
   else{s.textContent="ভাসছে · "+Math.round(p*100)+"% · "+fmt(o.t0+o.dur-Date.now())+" বাকি";f++}
   if(b2&&!mine)b2.className=p>=1?"":"ghost";if(b2&&!mine)b2.disabled=p<1});
  var i=$("btinfo");if(i)i.textContent=(f?"🍾 "+bn(f)+"টা ভাসছে":"")+(f&&r?" · ":"")+(r?"📜 "+bn(r)+"টা পৌঁছে গেছে":"")}
 function snap(qs){qs.docChanges().forEach(function(c){var id=c.doc.id;if(c.type==="removed"){delete B[id];return}var o=c.doc.data();o.id=id;B[id]=o});
  if(pn.classList.contains("on")){ren();draw()}}
 LV.onStart(function(){
  DB.collection("bottles").where("to","==",WHO).onSnapshot(snap,function(){});
  DB.collection("bottles").where("from","==",WHO).onSnapshot(snap,function(){});
  setInterval(function(){
   var on=pn.classList.contains("on");if(on){upd();draw()}
   Object.keys(B).forEach(function(id){var o=B[id];if(o.to===WHO&&!o.opened&&prog(o)>=1&&!notified[id]){notified[id]=1;if(Date.now()-o.t0-o.dur<6*3600e3)toast("🍾 "+PN[o.from]+"র বোতল পৌঁছে গেছে! খুলে দেখবে?",function(){goTab("mem");[].forEach.call($("mm").children,function(c){if(/বোতলে চিঠি/.test(c.textContent))c.click()})})}})},1000)});
})();
