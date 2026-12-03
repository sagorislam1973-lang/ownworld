/* ===== 🖼️ আমাদের ছবির ম্যাপ: ঘোরা জেলার আকারে নিজেদের ছবি বসিয়ে ম্যাপ; PNG ডাউনলোড ===== */
(function(){
 if(!window.LVdm||!window.BDMAP)return;
 var M=window.BDMAP,NS="http://www.w3.org/2000/svg",P={},map=null,sel="",listening=false,gph=null,gbd=null,ghl=null,pth=[],bb=[],cx=document.createElement("canvas").getContext("2d"),visited={},busy=false;
 var pn=LV.el("div","panel card");pn.id="phpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.1rem">🖼️ আমাদের ছবির ম্যাপ</div><p class="hint" style="text-align:center;margin:2px 0 8px">যে জেলায় ঘুরেছি, ম্যাপে সেই জেলায় চাপো আর ওখানকার ছবি দাও। জেলার আকারেই ছবি বসে যাবে।</p><div id="phm"></div><p class="btinfo" id="phc"></p><div id="phs" class="btsh" style="display:none"></div><div id="phv" class="chips"></div><button id="phd" style="margin-top:6px">⬇️ ছবির ম্যাপ ডাউনলোড</button>';
 LV.panelChip($("mm"),$("mem"),"🖼️ ছবির ম্যাপ",pn,function(){init();listen()});
 function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
 function init(){
  if(map)return;map=LVdm.create($("phm"),{plain:true});
  var og=map.og,defs=mk("defs",{});og.appendChild(defs);gph=mk("g",{});gbd=mk("g",{});ghl=mk("g",{});og.appendChild(gph);og.appendChild(gbd);og.appendChild(ghl);
  M.d.forEach(function(r,i){pth[i]=new Path2D(r[4]);var nums=r[4].match(/-?\d+\.?\d*/g)||[],mn=[1e9,1e9],mx=[-1e9,-1e9];
   for(var j=0;j+1<nums.length;j+=2){var x=+nums[j],y=+nums[j+1];mn[0]=Math.min(mn[0],x);mn[1]=Math.min(mn[1],y);mx[0]=Math.max(mx[0],x);mx[1]=Math.max(mx[1],y)}bb[i]=[mn[0],mn[1],mx[0]-mn[0],mx[1]-mn[1]];
   var cp=mk("clipPath",{id:"phc"+i});cp.appendChild(mk("path",{d:r[4]}));defs.appendChild(cp);
   gbd.appendChild(mk("path",{d:r[4],fill:"none",stroke:"#fff","stroke-width":"1.1","vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}))});
  map.ontap(function(x,y){var m=map.unscr(x,y);for(var i=0;i<M.d.length;i++){if(cx.isPointInPath(pth[i],m[0],m[1])){select(i);return}}});
  $("phd").onclick=download;paint()}
 function idx(key){for(var i=0;i<M.d.length;i++)if(M.d[i][0]===key)return i;return -1}
 function paint(){
  if(!gph)return;gph.innerHTML="";var n=0;
  M.d.forEach(function(r,i){var o=P[r[0]];if(!o)return;n++;var b=bb[i],im=mk("image",{x:b[0],y:b[1],width:b[2],height:b[3],preserveAspectRatio:"xMidYMid slice","clip-path":"url(#phc"+i+")"});im.setAttributeNS("http://www.w3.org/1999/xlink","href",o.img);im.setAttribute("href",o.img);gph.appendChild(im)});
  ghl.innerHTML="";var si=idx(sel);if(si>=0)ghl.appendChild(mk("path",{d:M.d[si][4],fill:"rgba(224,53,107,.12)",stroke:"#E0356B","stroke-width":"2.6","vector-effect":"non-scaling-stroke","stroke-linejoin":"round"}));
  $("phc").textContent=bn(n)+" / "+bn(M.d.length)+" জেলার ছবি আছে";
  var v=$("phv");v.innerHTML="";var miss=Object.keys(visited).filter(function(k){return !P[k]&&idx(k)>=0});
  if(miss.length){var h=document.createElement("p");h.className="hint";h.style.cssText="width:100%;text-align:center;margin:4px 0";h.textContent="ঘোরা হয়েছে কিন্তু ছবি নেই:";v.appendChild(h);
   miss.slice(0,24).forEach(function(k){var i=idx(k),b=document.createElement("button");b.className="chip";b.textContent=M.d[i][2];b.onclick=function(){select(i)};v.appendChild(b)})}}
 function select(i){
  sel=M.d[i][0];paint();var b=bb[i];map.fit([[b[0],b[1]],[b[0]+b[2],b[1]+b[3]]],2.4);var o=P[sel],s=$("phs");s.style.display="";s.innerHTML="";
  var t=document.createElement("div");t.className="serif";t.style.cssText="font-size:1.05rem;text-align:center";t.textContent=M.d[i][2]+" · "+M.d[i][3]+" বিভাগ";s.appendChild(t);
  if(o){var im=document.createElement("img");im.src=o.img;im.alt=M.d[i][2];im.style.cssText="width:100%;max-height:220px;object-fit:cover;border-radius:14px;margin:8px 0";s.appendChild(im);
   var m=document.createElement("p");m.className="hint";m.style.textAlign="center";m.textContent=(o.by?LVdm.who(o.by)+" যোগ করেছে · ":"")+ft(o.t);s.appendChild(m)}
  var row=document.createElement("div");row.className="two";row.style.marginTop="8px";
  var lab=document.createElement("label");lab.className="pdb";lab.style.cssText="aspect-ratio:auto;padding:10px;border-radius:14px;border:1.5px solid rgba(224,53,107,.4);background:var(--c1);color:var(--rose);font-weight:600";lab.innerHTML="<span></span><input type=file accept=image/* hidden>";lab.firstChild.textContent=o?"📷 ছবি বদলাও":"📷 ছবি দাও";
  lab.lastChild.onchange=function(){var f=this.files[0];this.value="";if(f)upload(i,f)};row.appendChild(lab);
  if(o){var d=document.createElement("button");d.className="ghost";d.textContent="🗑️ সরাও";d.onclick=function(){if(confirm(M.d[i][2]+"-র ছবি সরিয়ে ফেলবে?"))DB.doc("phmap/"+sel).delete().then(function(){delete P[sel];paint();select(i)})};row.appendChild(d)}
  s.appendChild(row);var st=document.createElement("p");st.className="hint";st.id="phst";st.style.textAlign="center";s.appendChild(st)}
 function upload(i,f){
  if(busy)return;busy=true;var st=$("phst");if(st)st.textContent="ছবি ছোট করা হচ্ছে…";var key=M.d[i][0];
  LV.compress(f,560,.72,48000).then(function(img){var o={key:key,nm:M.d[i][2],img:img,by:WHO,t:Date.now()};return DB.doc("phmap/"+key).set(o).then(function(){P[key]=o;busy=false;paint();select(i);var s2=$("phst");if(s2)s2.textContent="ছবি বসে গেছে ✓";if(window.burst)burst()})})
   .catch(function(e){busy=false;var s2=$("phst");if(s2)s2.textContent=(e&&e.message==="big")?"ছবিটা খুব বড়, অন্য ছবি দাও।":"সমস্যা: "+((e&&e.code)||(e&&e.message))})}
 function listen(){
  if(listening||!DB)return;listening=true;
  DB.collection("phmap").onSnapshot(function(qs){qs.docChanges().forEach(function(c){var o=c.doc.data();if(c.type==="removed")delete P[c.doc.id];else P[c.doc.id]=o});paint()},function(e){$("phc").textContent="সমস্যা: "+e.code});
  DB.doc("meta/trips").get().then(function(s){var d=s.exists&&s.data().d||{};visited=d;paint()}).catch(function(){})}
 /* PNG ডাউনলোড */
 function loadImg(src){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src})}
 function download(){
  var keys=Object.keys(P);var vb=M.vb,W=1080,sc=W/vb[2],Hh=Math.round(vb[3]*sc),T=170,F=120,H=Hh+T+F;
  $("phd").disabled=true;
  Promise.all(keys.map(function(k){return loadImg(P[k].img)})).then(function(ims){
   var im={};keys.forEach(function(k,j){im[k]=ims[j]});
   var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
   var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#FFF6F9");g.addColorStop(1,"#FFE3EE");x.fillStyle=g;x.fillRect(0,0,W,H);
   x.save();x.translate(0,T);x.scale(sc,sc);x.translate(-vb[0],-vb[1]);x.lineJoin="round";
   M.d.forEach(function(r,i){var p=new Path2D(r[4]),pic=im[r[0]];x.fillStyle="rgba(224,53,107,.10)";x.fill(p);
    if(pic){x.save();x.clip(p);var b=bb[i]||[0,0,1,1],k=Math.max(b[2]/pic.width,b[3]/pic.height),w=pic.width*k,h=pic.height*k;x.drawImage(pic,b[0]+(b[2]-w)/2,b[1]+(b[3]-h)/2,w,h);x.restore()}
    x.strokeStyle="#fff";x.lineWidth=1.1/sc*1.6;x.stroke(p)});
   x.restore();x.textAlign="center";x.fillStyle="#4A1530";x.font='400 58px "Tiro Bangla",serif';x.fillText("আমাদের ছবির ম্যাপ",W/2,82);
   x.font='400 30px "Hind Siliguri",sans-serif';x.fillStyle="#8A4B66";x.fillText(bn(keys.length)+"টা জেলার স্মৃতি, একসাথে",W/2,132);
   x.font='400 30px "Tiro Bangla",serif';x.fillStyle="#E0356B";x.fillText("সাগর & শিমা",W/2,H-48);
   c.toBlob(function(b){$("phd").disabled=false;if(!b)return;var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="amader-chobir-map.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)},"image/png")})}
})();
