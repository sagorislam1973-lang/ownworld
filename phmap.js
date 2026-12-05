/* ===== 🖼️ আমাদের ছবির ম্যাপ: উপজেলার আকারে নিজেদের ছবি বসিয়ে ম্যাপ; PNG ডাউনলোড =====
   • সীমানা: bdupz.js (geoBoundaries ADM3, CC BY 4.0), ছবির ম্যাপ খুললে তবেই লোড হয়।
   • জেলা বেছে বা ম্যাপে চেপে উপজেলা ধরা যায়; ছবি phmap/{উপজেলার id}-তে থাকে।
   • আগে জেলার নামে যে ছবি দেওয়া হয়েছিল (phmap/{জেলার key}), সেগুলো ওই জেলার সব উপজেলা জুড়ে বসে থাকে,
     উপজেলার নিজের ছবি দিলে সেটা ওপরে বসে। */
(function(){
 if(!window.LVdm||!window.BDMAP)return;
 var M=window.BDMAP,NS="http://www.w3.org/2000/svg",P={},map=null,sel=-1,seld="",listening=false,gph=null,gbd=null,ghl=null,defs=null,U=null,pth=[],bb=[],byD={},dB={},cps={},
  cx=document.createElement("canvas").getContext("2d"),visited={},busy=false,loading=false;
 var pn=LV.el("div","panel card");pn.id="phpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.1rem">🖼️ আমাদের ছবির ম্যাপ</div><p class="hint" style="text-align:center;margin:2px 0 8px">যে উপজেলায় ঘুরেছি, ম্যাপে চেপে বা নিচে জেলা বেছে উপজেলা ধরো আর ওখানকার ছবি দাও। উপজেলার আকারেই ছবি বসে যাবে।</p><div id="phm"></div><select id="phz" aria-label="জেলা বাছো" style="width:100%;margin-top:8px"></select><div id="phu" class="chips" style="margin-top:6px"></div><p class="btinfo" id="phc">ম্যাপ তৈরি হচ্ছে…</p><div id="phs" class="btsh" style="display:none"></div><div id="phv" class="chips"></div><button id="phd" style="margin-top:6px">⬇️ ছবির ম্যাপ ডাউনলোড</button>';
 LV.panelChip($("mm"),$("mem"),"🖼️ ছবির ম্যাপ",pn,function(){ensure(function(){init();listen()})});
 function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
 function nm(i){return U[i][2]||U[i][1]}
 function dbn(k){for(var i=0;i<M.d.length;i++)if(M.d[i][0]===k)return M.d[i][2];return k}
 /* উপজেলার সীমানা লোড (ভারী ফাইল, তাই দরকারে) */
 function ensure(cb){
  if(U){cb();return}
  function go(){setup();cb()}
  if(window.BDUPZ){go();return}
  if(loading)return;loading=true;var c=$("phc");if(c)c.textContent="উপজেলার ম্যাপ আনা হচ্ছে…";
  var s=document.createElement("script");s.src="bdupz.js?v=1";s.onload=function(){loading=false;go()};
  s.onerror=function(){loading=false;if(c)c.textContent="উপজেলার ম্যাপ আনা যায়নি, ইন্টারনেট দেখে আবার খোলো।"};document.head.appendChild(s)}
 function setup(){
  U=window.BDUPZ.u;
  U.forEach(function(r,i){pth[i]=new Path2D(r[4]);var nums=r[4].match(/-?\d+\.?\d*/g)||[],mn=[1e9,1e9],mx=[-1e9,-1e9];
   for(var j=0;j+1<nums.length;j+=2){var x=+nums[j],y=+nums[j+1];mn[0]=Math.min(mn[0],x);mn[1]=Math.min(mn[1],y);mx[0]=Math.max(mx[0],x);mx[1]=Math.max(mx[1],y)}
   bb[i]=[mn[0],mn[1],mx[0]-mn[0],mx[1]-mn[1]];(byD[r[3]]=byD[r[3]]||[]).push(i)});
  Object.keys(byD).forEach(function(k){var a=1e9,b=1e9,c=-1e9,d=-1e9;byD[k].forEach(function(i){var q=bb[i];a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]+q[2]);d=Math.max(d,q[1]+q[3])});dB[k]=[a,b,c-a,d-b]})}
 function init(){
  if(map)return;map=LVdm.create($("phm"),{plain:true});
  var og=map.og;defs=mk("defs",{});og.appendChild(defs);gph=mk("g",{});gbd=mk("g",{});ghl=mk("g",{});og.appendChild(gph);og.appendChild(gbd);og.appendChild(ghl);
  var all=U.map(function(r){return r[4]}).join(" ");
  gbd.appendChild(mk("path",{d:all,fill:"rgba(224,53,107,.08)",stroke:"#fff","stroke-width":".7","vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
  var z=$("phz");z.innerHTML='<option value="">— জেলা বাছো, উপজেলা দেখো —</option>';
  M.d.slice().sort(function(a,b){return a[2]<b[2]?-1:a[2]>b[2]?1:0}).forEach(function(r){if(!byD[r[0]])return;var o=document.createElement("option");o.value=r[0];o.textContent=r[2];z.appendChild(o)});
  z.onchange=function(){if(z.value)selectD(z.value);else{seld="";sel=-1;paint();chips();$("phs").style.display="none";map.reset()}};
  map.ontap(function(x,y){var m=map.unscr(x,y);for(var i=0;i<U.length;i++){if(cx.isPointInPath(pth[i],m[0],m[1])){selectU(i);return}}});
  $("phd").onclick=download;paint()}
 function clipFor(id,ids){
  if(!cps[id]){var cp=mk("clipPath",{id:"phq"+id});ids.forEach(function(i){cp.appendChild(mk("path",{d:U[i][4]}))});defs.appendChild(cp);cps[id]=1}
  return "url(#phq"+id+")"}
 function img(src,b,clip){
  var im=mk("image",{x:b[0],y:b[1],width:b[2],height:b[3],preserveAspectRatio:"xMidYMid slice","clip-path":clip});
  im.setAttributeNS("http://www.w3.org/1999/xlink","href",src);im.setAttribute("href",src);return im}
 function hasAny(k){if(P[k])return true;return (byD[k]||[]).some(function(i){return P[U[i][0]]})}
 function paint(){
  if(!U||!gph)return;gph.innerHTML="";var n=0,L=0;
  M.d.forEach(function(r,di){var o=P[r[0]];if(!o||!byD[r[0]])return;L++;gph.appendChild(img(o.img,dB[r[0]],clipFor("k"+di,byD[r[0]])))});
  U.forEach(function(r,i){var o=P[r[0]];if(!o)return;n++;gph.appendChild(img(o.img,bb[i],clipFor("u"+i,[i])))});
  ghl.innerHTML="";
  if(sel>=0)ghl.appendChild(mk("path",{d:U[sel][4],fill:"rgba(224,53,107,.12)",stroke:"#E0356B","stroke-width":"2.6","vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
  else if(seld)ghl.appendChild(mk("path",{d:byD[seld].map(function(i){return U[i][4]}).join(" "),fill:"rgba(224,53,107,.06)",stroke:"#E0356B","stroke-width":"1.6","vector-effect":"non-scaling-stroke","stroke-linejoin":"round","stroke-opacity":".7"}));
  $("phc").textContent=bn(n)+" / "+bn(U.length)+" উপজেলার ছবি আছে"+(L?" · "+bn(L)+"টা জেলার পুরোনো ছবি":"");
  var v=$("phv");v.innerHTML="";var miss=Object.keys(visited).filter(function(k){return !hasAny(k)&&byD[k]});
  if(miss.length){var h=document.createElement("p");h.className="hint";h.style.cssText="width:100%;text-align:center;margin:4px 0";h.textContent="ঘোরা জেলা, কিন্তু ছবি নেই:";v.appendChild(h);
   miss.slice(0,24).forEach(function(k){var b=document.createElement("button");b.className="chip";b.textContent=dbn(k);b.onclick=function(){selectD(k)};v.appendChild(b)})}
  chips()}
 function chips(){
  var c=$("phu");if(!c)return;c.innerHTML="";if(!seld)return;
  byD[seld].slice().sort(function(a,b){return nm(a)<nm(b)?-1:nm(a)>nm(b)?1:0}).forEach(function(i){
   var b=document.createElement("button");b.className="chip"+(i===sel?" on":"");b.textContent=(P[U[i][0]]?"✓ ":"")+nm(i);b.onclick=function(){selectU(i)};c.appendChild(b)})}
 function box(i){var b=bb[i];return [[b[0],b[1]],[b[0]+b[2],b[1]+b[3]]]}
 function selectD(k){
  seld=k;sel=-1;$("phz").value=k;var b=dB[k];map.fit([[b[0],b[1]],[b[0]+b[2],b[1]+b[3]]],1.35);paint();
  var s=$("phs"),o=P[k];if(!o){s.style.display="none";return}
  s.style.display="";s.innerHTML="";var t=document.createElement("div");t.className="serif";t.style.cssText="font-size:1.05rem;text-align:center";t.textContent=dbn(k)+" জেলা";s.appendChild(t);
  var p=document.createElement("p");p.className="hint";p.style.textAlign="center";p.textContent="আগে এই জেলার নামে একটা ছবি দেওয়া ছিল, সেটা পুরো জেলায় বসে আছে। উপজেলা বেছে আলাদা ছবি দিলে সেটা ওপরে বসবে।";s.appendChild(p);
  var d=document.createElement("button");d.className="ghost";d.textContent="🗑️ জেলার পুরোনো ছবি সরাও";d.onclick=function(){if(confirm(dbn(k)+"-র পুরোনো ছবি সরিয়ে ফেলবে?"))DB.doc("phmap/"+k).delete().then(function(){delete P[k];paint();selectD(k)})};s.appendChild(d)}
 function selectU(i){
  sel=i;seld=U[i][3];$("phz").value=seld;paint();map.fit(box(i),2.6);var key=U[i][0],o=P[key],s=$("phs");s.style.display="";s.innerHTML="";
  var t=document.createElement("div");t.className="serif";t.style.cssText="font-size:1.05rem;text-align:center";t.textContent=nm(i)+" · "+dbn(seld)+" জেলা";s.appendChild(t);
  if(o){var im=document.createElement("img");im.src=o.img;im.alt=nm(i);im.style.cssText="width:100%;max-height:220px;object-fit:cover;border-radius:14px;margin:8px 0";s.appendChild(im);
   var m=document.createElement("p");m.className="hint";m.style.textAlign="center";m.textContent=(o.by?LVdm.who(o.by)+" যোগ করেছে · ":"")+ft(o.t);s.appendChild(m)}
  var row=document.createElement("div");row.className="two";row.style.marginTop="8px";
  var lab=document.createElement("label");lab.className="pdb";lab.style.cssText="aspect-ratio:auto;padding:10px;border-radius:14px;border:1.5px solid rgba(224,53,107,.4);background:var(--c1);color:var(--rose);font-weight:600";lab.innerHTML="<span></span><input type=file accept=image/* hidden>";lab.firstChild.textContent=o?"📷 ছবি বদলাও":"📷 ছবি দাও";
  lab.lastChild.onchange=function(){var f=this.files[0];this.value="";if(f)upload(i,f)};row.appendChild(lab);
  if(o){var d=document.createElement("button");d.className="ghost";d.textContent="🗑️ সরাও";d.onclick=function(){if(confirm(nm(i)+"-র ছবি সরিয়ে ফেলবে?"))DB.doc("phmap/"+key).delete().then(function(){delete P[key];paint();selectU(i)})};row.appendChild(d)}
  s.appendChild(row);var st=document.createElement("p");st.className="hint";st.id="phst";st.style.textAlign="center";s.appendChild(st)}
 function upload(i,f){
  if(busy)return;busy=true;var st=$("phst");if(st)st.textContent="ছবি ছোট করা হচ্ছে…";var key=U[i][0];
  LV.compress(f,560,.72,48000).then(function(img){var o={key:key,nm:nm(i),dk:U[i][3],img:img,by:WHO,t:Date.now()};return DB.doc("phmap/"+key).set(o).then(function(){P[key]=o;busy=false;paint();selectU(i);var s2=$("phst");if(s2)s2.textContent="ছবি বসে গেছে ✓";if(window.burst)burst()})})
   .catch(function(e){busy=false;var s2=$("phst");if(s2)s2.textContent=(e&&e.message==="big")?"ছবিটা খুব বড়, অন্য ছবি দাও।":"সমস্যা: "+((e&&e.code)||(e&&e.message))})}
 function listen(){
  if(listening||!DB)return;listening=true;
  DB.collection("phmap").onSnapshot(function(qs){qs.docChanges().forEach(function(c){var o=c.doc.data();if(c.type==="removed")delete P[c.doc.id];else P[c.doc.id]=o});paint()},function(e){$("phc").textContent="সমস্যা: "+e.code});
  DB.doc("meta/trips").get().then(function(s){var d=s.exists&&s.data().d||{};visited=d;paint()}).catch(function(){})}
 /* PNG ডাউনলোড */
 function loadImg(src){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src})}
 function cover(x,pic,b){var k=Math.max(b[2]/pic.width,b[3]/pic.height),w=pic.width*k,h=pic.height*k;x.drawImage(pic,b[0]+(b[2]-w)/2,b[1]+(b[3]-h)/2,w,h)}
 function download(){
  if(!U)return;var keys=Object.keys(P);var vb=M.vb,W=1080,sc=W/vb[2],Hh=Math.round(vb[3]*sc),T=170,F=120,H=Hh+T+F;
  $("phd").disabled=true;
  Promise.all(keys.map(function(k){return loadImg(P[k].img)})).then(function(ims){
   var im={};keys.forEach(function(k,j){im[k]=ims[j]});
   var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
   var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#FFF6F9");g.addColorStop(1,"#FFE3EE");x.fillStyle=g;x.fillRect(0,0,W,H);
   x.save();x.translate(0,T);x.scale(sc,sc);x.translate(-vb[0],-vb[1]);x.lineJoin="round";
   x.fillStyle="rgba(224,53,107,.10)";pth.forEach(function(p){x.fill(p)});
   var n=0,L=0;
   M.d.forEach(function(r){var pic=im[r[0]],ids=byD[r[0]];if(!pic||!ids)return;L++;x.save();var cp=new Path2D();ids.forEach(function(i){cp.addPath(pth[i])});x.clip(cp);cover(x,pic,dB[r[0]]);x.restore()});
   U.forEach(function(r,i){var pic=im[r[0]];if(!pic)return;n++;x.save();x.clip(pth[i]);cover(x,pic,bb[i]);x.restore()});
   x.strokeStyle="#fff";x.lineWidth=0.6/sc*1.6;pth.forEach(function(p){x.stroke(p)});
   x.restore();x.textAlign="center";x.fillStyle="#4A1530";x.font='400 58px "Tiro Bangla",serif';x.fillText("আমাদের ছবির ম্যাপ",W/2,82);
   x.font='400 30px "Hind Siliguri",sans-serif';x.fillStyle="#8A4B66";
   x.fillText(n?bn(n)+"টা উপজেলার স্মৃতি, একসাথে":bn(L)+"টা জেলার স্মৃতি, একসাথে",W/2,132);
   x.font='400 30px "Tiro Bangla",serif';x.fillStyle="#E0356B";x.fillText("সাগর & শিমা",W/2,H-48);
   c.toBlob(function(b){$("phd").disabled=false;if(!b)return;var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="amader-chobir-map.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)},"image/png")})}
})();
