/* ===== শেয়ার্ড ডটেড বাংলাদেশ ম্যাপ (বোতল ও ফানুসের জন্য) + দুজনের অবস্থান ===== */
(function(){
 var M=window.BDMAP;if(!M)return;
 var K0=150,CS=Math.cos(23.7*Math.PI/180),LON0=88.0,LAT1=26.7,NS="http://www.w3.org/2000/svg",n=0;
 function proj(lat,lng){return [(lng-LON0)*CS*K0,(LAT1-lat)*K0]}
 function unproj(x,y){return {lat:LAT1-y/K0,lng:LON0+x/(CS*K0)}}
 function km(a,b,c,d){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
 /* জেলার কেন্দ্র (অবস্থান না থাকলে বেছে নেওয়ার জন্য) */
 var cent=null;
 function centroids(){if(cent)return cent;cent=M.d.map(function(r){var nums=r[4].match(/-?\d+\.?\d*/g)||[],mn=[1e9,1e9],mx=[-1e9,-1e9];
  for(var i=0;i+1<nums.length;i+=2){var x=+nums[i],y=+nums[i+1];mn[0]=Math.min(mn[0],x);mn[1]=Math.min(mn[1],y);mx[0]=Math.max(mx[0],x);mx[1]=Math.max(mx[1],y)}
  var x=(mn[0]+mx[0])/2,y=(mn[1]+mx[1])/2,u=unproj(x,y);return {key:r[0],bn:r[2],x:x,y:y,lat:u.lat,lng:u.lng}});
  cent.sort(function(a,b){return a.bn<b.bn?-1:1});return cent}
 var POS={};
 function pos(who){var p=POS[who];if(!p||typeof p.lat!=="number"||typeof p.lng!=="number")return null;var q=proj(p.lat,p.lng);return {lat:p.lat,lng:p.lng,x:q[0],y:q[1],t:p.t||0,live:!!p.sharing}}
 var fb={};try{fb=JSON.parse(localStorage.getItem("dmFb")||"{}")}catch(e){}
 function saveFb(){try{localStorage.setItem("dmFb",JSON.stringify(fb))}catch(e){}}
 function fromKey(k){var c=centroids().filter(function(r){return r.key===k})[0];if(!c)return null;return {lat:c.lat,lng:c.lng,x:c.x,y:c.y,fb:true,bn:c.bn}}
 /* who-এর অবস্থান: লাইভ/শেষ অবস্থান, না থাকলে হাতে বাছা জেলা */
 function resolve(who){return pos(who)||(fb[who]?fromKey(fb[who]):null)}
 function setFb(who,key){fb[who]=key;saveFb()}
 /* অবস্থান না থাকলে জেলা বাছার ছোট select */
 function picker(who,label,onchg){
  var w=document.createElement("label");w.className="dmpk";w.innerHTML='<span></span><select></select>';w.firstChild.textContent=label;var s=w.lastChild;
  centroids().forEach(function(c){var o=document.createElement("option");o.value=c.key;o.textContent=c.bn;s.appendChild(o)});
  var o0=document.createElement("option");o0.value="";o0.textContent="— জেলা বাছো —";s.insertBefore(o0,s.firstChild);s.value=fb[who]||"";
  s.onchange=function(){setFb(who,s.value);if(onchg)onchg()};
  function refresh(){w.style.display=pos(who)?"none":""}refresh();w.refresh=refresh;return w}
 function create(box,opt){
  opt=opt||{};var id="dm"+(++n),vb0=M.vb,CX=vb0[0]+vb0[2]/2,CY=vb0[1]+vb0[3]/2;
  var all=M.d.map(function(r){return r[4]}).join(" ");
  var wrap=document.createElement("div");wrap.className="dm"+(opt.night?" night":"")+(opt.plain?" plain":"");
  wrap.innerHTML='<svg class="dms" preserveAspectRatio="xMidYMid meet"><defs><pattern id="'+id+'p" patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="3.5" cy="3.5" r="1.3"/></pattern><clipPath id="'+id+'c"><path d="'+all+'"/></clipPath></defs><path class="dmb" d="'+all+'"/><rect class="dmr" x="'+vb0[0]+'" y="'+vb0[1]+'" width="'+vb0[2]+'" height="'+vb0[3]+'" fill="url(#'+id+'p)" clip-path="url(#'+id+'c)"/><g class="dmd"></g><g class="dmo"></g></svg><div class="dml"></div><div class="dmz"><button class="dmzb" data-z="in" aria-label="বড় করো">＋</button><button class="dmzb" data-z="out" aria-label="ছোট করো">－</button><button class="dmzb" data-z="rs" aria-label="পুরো দেশ">⟲</button></div>';
  box.appendChild(wrap);
  var svg=wrap.firstChild,pat=svg.querySelector("pattern"),pc=pat.firstChild,lay=wrap.querySelector(".dml"),og=svg.querySelector(".dmo"),dg=svg.querySelector(".dmd");
  M.d.forEach(function(r){var p=document.createElementNS(NS,"path");p.setAttribute("d",r[4]);dg.appendChild(p)});
  var cx=CX,cy=CY,w=vb0[2],sprites=[],cbs=[],raf=0;
  function cw(){return wrap.clientWidth||320}function ch(){return wrap.clientHeight||400}
  function fullW(){var A=cw()/ch();return Math.max(vb0[2],vb0[3]*A)*1.04}
  function minW(){return vb0[2]*.08}
  function clamp(){w=Math.max(minW(),Math.min(fullW(),w));var A=cw()/ch(),h=w/A;
   var fw=fullW();var lx=CX-fw/2,hx=CX+fw/2,ly=CY-fw/A/2,hy=CY+fw/A/2;
   cx=Math.max(lx+w/2,Math.min(hx-w/2,cx));cy=Math.max(ly+h/2,Math.min(hy-h/2,cy));if(w>=fw*.999){cx=CX;cy=CY}}
  function render(){clamp();var A=cw()/ch(),h=w/A;svg.setAttribute("viewBox",[cx-w/2,cy-h/2,w,h].map(function(x){return x.toFixed(3)}).join(" "));
   var s=cw()/w,u=7/s;pat.setAttribute("width",u);pat.setAttribute("height",u);pc.setAttribute("cx",u/2);pc.setAttribute("cy",u/2);pc.setAttribute("r",1.35/s);
   place();cbs.forEach(function(f){f()})}
  function scr(x,y){var s=cw()/w,A=cw()/ch(),h=w/A;return [(x-(cx-w/2))*s,(y-(cy-h/2))*s]}
  function place(){sprites.forEach(function(o){if(!o.el.parentNode)return;var p=scr(o.x,o.y),X=p[0]+(o.dx||0),Y=p[1]+(o.dy||0),out=X<-60||Y<-60||X>cw()+60||Y>ch()+60;o.el.style.display=out?"none":"";o.el.style.transform="translate("+X.toFixed(1)+"px,"+Y.toFixed(1)+"px) translate(-50%,-50%)"})}
  function tween(tx,ty,tw){cancelAnimationFrame(raf);var a=[cx,cy,w],t0=performance.now(),D=reduce()?1:520;
   (function st(t){var k=Math.min(1,(t-t0)/D);k=1-Math.pow(1-k,3);cx=a[0]+(tx-a[0])*k;cy=a[1]+(ty-a[1])*k;w=a[2]*Math.pow(tw/a[2],k);render();if(k<1)raf=requestAnimationFrame(st)})(t0)}
  function reduce(){return window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches}
  function zoomAt(f,sx,sy){var s=cw()/w,A=cw()/ch(),h=w/A,mx=cx-w/2+sx/s,my=cy-h/2+sy/s,nw=Math.max(minW(),Math.min(fullW(),w*f));if(nw===w)return;var ns=cw()/nw,nh=nw/A;w=nw;cx=mx-sx/ns+nw/2;cy=my-sy/ns+nh/2;render()}
  wrap.querySelector(".dmz").addEventListener("click",function(e){var b=e.target.closest(".dmzb");if(!b)return;var z=b.dataset.z;if(z==="rs")tween(CX,CY,fullW());else zoomAt(z==="in"?.6:1/.6,cw()/2,ch()/2)});
  var ps={},d0=0,m0=null,tp=null,taps=[];
  wrap.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("button,.dmx"))return;var r=wrap.getBoundingClientRect();ps[e.pointerId]=[e.clientX-r.left,e.clientY-r.top,e.pointerType];var k=Object.keys(ps);tp=k.length===1?{x:e.clientX,y:e.clientY,t:Date.now(),id:e.pointerId}:null;if(k.length===2){var a=ps[k[0]],b=ps[k[1]];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);m0=[(a[0]+b[0])/2,(a[1]+b[1])/2]}try{wrap.setPointerCapture(e.pointerId)}catch(x){}});
  wrap.addEventListener("pointermove",function(e){var p=ps[e.pointerId];if(!p)return;var r=wrap.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=Object.keys(ps);
   if(k.length===2){ps[e.pointerId]=[x,y,p[2]];var a=ps[k[0]],b=ps[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(d0&&d)zoomAt(d0/d,m[0],m[1]);var s=cw()/w;cx-=(m[0]-m0[0])/s;cy-=(m[1]-m0[1])/s;d0=d;m0=m;render()}
   else if(p[2]==="mouse"){var s2=cw()/w;cx-=(x-p[0])/s2;cy-=(y-p[1])/s2;ps[e.pointerId]=[x,y,p[2]];render()}});
  function up(e){if(e.type==="pointerup"&&tp&&tp.id===e.pointerId&&Object.keys(ps).length===1&&Math.hypot(e.clientX-tp.x,e.clientY-tp.y)<8&&Date.now()-tp.t<600){var r=wrap.getBoundingClientRect();taps.forEach(function(f){f(e.clientX-r.left,e.clientY-r.top)})}tp=null;delete ps[e.pointerId];d0=0}wrap.addEventListener("pointerup",up);wrap.addEventListener("pointercancel",up);
  wrap.addEventListener("wheel",function(e){e.preventDefault();var r=wrap.getBoundingClientRect();zoomAt(e.deltaY<0?.8:1.25,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  if(window.ResizeObserver)new ResizeObserver(function(){render()}).observe(wrap);else window.addEventListener("resize",render);
  var api={el:wrap,svg:svg,og:og,lay:lay,proj:proj,unproj:unproj,scr:scr,size:function(){return [cw(),ch()]},
   sprite:function(el,x,y,cls){el.classList.add("dmx");if(cls)el.className+=" "+cls;lay.appendChild(el);var o={el:el,x:x,y:y,dx:0,dy:0};sprites.push(o);place();return {o:o,move:function(a,b){o.x=a;o.y=b;place()},off:function(a,b){o.dx=a;o.dy=b;place()},remove:function(){var i=sprites.indexOf(o);if(i>=0)sprites.splice(i,1);el.remove()}}},
   place:place,render:render,ontap:function(f){taps.push(f)},unscr:function(x,y){var s=cw()/w,A=cw()/ch(),h=w/A;return [cx-w/2+x/s,cy-h/2+y/s]},onview:function(f){cbs.push(f)},zoomAt:zoomAt,
   fit:function(pts,pad){if(!pts.length)return;var mn=[1e9,1e9],mx=[-1e9,-1e9];pts.forEach(function(p){mn[0]=Math.min(mn[0],p[0]);mn[1]=Math.min(mn[1],p[1]);mx[0]=Math.max(mx[0],p[0]);mx[1]=Math.max(mx[1],p[1])});
    var A=cw()/ch(),ww=Math.max(mx[0]-mn[0],4)*(pad||1.8),hh=Math.max(mx[1]-mn[1],4)*(pad||1.8),nw=Math.max(ww,hh*A);tween((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,nw)},
   focus:function(x,y,ww){tween(x,y,ww||vb0[2]*.2)},reset:function(){tween(CX,CY,fullW())}};
  setTimeout(function(){w=fullW();render()},0);render();return api}
 /* অবস্থান শোনা */
 LV.onStart(function(){["sagor","shima"].forEach(function(k){DB.doc("loc/"+k).onSnapshot(function(s){POS[k]=s.exists?s.data():null;if(window.LVdm)LVdm.subs.forEach(function(f){f()})},function(){})})});
 window.LVdm={create:create,proj:proj,unproj:unproj,km:km,pos:pos,resolve:resolve,picker:picker,centroids:centroids,subs:[],sub:function(f){LVdm.subs.push(f)},
  who:function(k){return k===WHO?"আমি":(PN&&PN[k])||"ও"}};
})();
