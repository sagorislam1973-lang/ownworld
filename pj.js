/* ===== আমাদের পথচলা: ইন্টারেক্টিভ যাত্রাপথ (১:১ কার্ড) =====
   ব্যবহার: PJ.mount(container) একবার, তারপর PJ.set("YYYY-MM-DD") (শুরুর তারিখ) বা PJ.set(null) (লুকাও)।
   পথের শেষ = পরের বর্ষপূর্তি। পথ ধরে টেনে অতীত/ভবিষ্যতে ঘোরা যায়। */
(function(){
 var NS="http://www.w3.org/2000/svg",D0="M35 358 C120 372 330 372 345 318 C358 268 60 292 55 236 C50 186 330 210 340 160 C348 118 290 110 305 78",
  HEART="M0 5 C-9 -1 -7 -9 0 -4.5 C7 -9 9 -1 0 5Z";
 var st=document.createElement("style");
 st.textContent=".pj{position:relative;width:100%;aspect-ratio:1/1;border-radius:26px;overflow:hidden;user-select:none;-webkit-user-select:none;margin:6px 0 12px;border:1px solid var(--line);background:linear-gradient(160deg,var(--bg),var(--bg2));box-shadow:0 10px 26px -12px rgba(224,53,107,.4)}"+
 ".pj:before{content:'';position:absolute;inset:0;background:radial-gradient(var(--rose2) 1.2px,transparent 1.5px) 0 0/13px 13px;opacity:.28;pointer-events:none}"+
 ".pj svg{position:absolute;inset:0;width:100%;height:100%}"+
 ".pj .bd{fill:none;stroke:var(--rose2);stroke-linecap:round;stroke-linejoin:round}"+
 ".pj .rs{fill:none;stroke:var(--rose);stroke-opacity:.5;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:.1 9}"+
 ".pj .rb{fill:none;stroke:url(#pjg);stroke-linecap:round}"+
 ".pj .tw{animation:pjtw 3.4s ease-in-out infinite}@keyframes pjtw{0%,100%{opacity:.08}50%{opacity:.85}}"+
 ".pj .ring{animation:pjrg 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pjrg{50%{transform:scale(1.35);opacity:.4}}"+
 ".pj .ms{cursor:pointer}.pj .ms.r{filter:drop-shadow(0 0 5px var(--rose))}"+
 ".pjh{position:absolute;left:6%;top:5%;pointer-events:none}"+
 ".pjn{font-family:'Tiro Bangla',Georgia,serif;font-size:clamp(26px,8vw,34px);line-height:1.15;color:var(--rose);background:linear-gradient(180deg,var(--rose),var(--rose2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}"+
 ".pjy{font-size:clamp(9px,2.6vw,11px);color:var(--soft);line-height:1.3}"+
 ".pjt{position:absolute;pointer-events:none;z-index:3;padding:3px 9px;border-radius:11px;font-size:clamp(8.5px,2.4vw,10.5px);line-height:1.4;text-align:center;white-space:nowrap;color:var(--ink);background:var(--glass);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid var(--line);box-shadow:0 6px 18px -6px rgba(224,53,107,.4);transform:translate(-50%,calc(-100% - 24px))}"+
 ".pjt.below{transform:translate(-50%,28px)}.pjt b{color:var(--rose);font-weight:600}.pjt i{font-style:normal;color:var(--soft)}"+
 ".pj button.pjnow{position:absolute;right:5%;top:5%;z-index:4;width:auto;padding:5px 14px;font-size:.85rem;opacity:0;pointer-events:none;transition:opacity .3s}.pj button.pjnow.on{opacity:1;pointer-events:auto}"+
 ".pjhint{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);font-size:clamp(9px,2.6vw,11.5px);color:var(--soft);pointer-events:none;transition:opacity .6s;white-space:nowrap}";
 document.head.appendChild(st);

 var root,svg,G={},tip,hint,nowB,numE,ymdE,PR,L,N=300,P=[];
 var cfg=null,key="",cur=0,tar=0,F=0,TD=1,drag=false,prev=0,lastD=-1,MS=[],A=null,Y=1,MSD=[],TOT=0,started=false,sd=11;
 function rnd(){return(sd=sd*16807%2147483647)/2147483647}
 function d2b(n){return String(n).replace(/\d/g,function(d){return"০১২৩৪৫৬৭৮৯"[d]})}
 function pd(s){var a=s.split("-");return new Date(+a[0],+a[1]-1,+a[2])}
 function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
 function diff(a,b){return Math.round((a-b)/864e5)}
 function ymd(a,b){var y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return[y,m,d]}
 function at(n){return new Date(A.getFullYear(),A.getMonth(),A.getDate()+n)}
 function fmt(d){return d.toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"})}
 function mk(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
 function pt(f){return PR.getPointAtLength(L*Math.max(0,Math.min(1,f)))}
 function near(x,y){var b=1e9,k=0;for(var i=0;i<P.length;i++){var d=Math.hypot(P[i].x-x,P[i].y-y);if(d<b){b=d;k=i}}return{d:b,u:k/N}}
 function xy(e){var r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*400,y:(e.clientY-r.top)/r.height*400}}

 function burst(x,y,n){n=n||8;for(var i=0;i<n;i++){var h=i%3!==2,t=h?mk("path",{d:HEART,style:"fill:"+["var(--rose2)","var(--gold)","var(--rose)"][i%3]},G.fx):mk("circle",{r:1.6,style:"fill:var(--rose2)"},G.fx);
  var a=rnd()*6.28,r=22+rnd()*48,sc=.5+rnd()*.7;(function(t){var an=t.animate([{transform:"translate("+x+"px,"+y+"px) scale(.3)",opacity:1},{transform:"translate("+(x+Math.cos(a)*r)+"px,"+(y+Math.sin(a)*r-34)+"px) scale("+sc+")",opacity:0}],{duration:900+rnd()*800,easing:"cubic-bezier(.2,.7,.3,1)"});an.onfinish=function(){t.remove()}})(t)}}

 function mount(c){
  root=document.createElement("div");root.className="pj";root.style.display="none";
  root.innerHTML='<svg viewBox="0 0 400 400" role="img" aria-label="আমাদের পথচলার যাত্রাপথ"><defs>'+
   '<linearGradient id="pjg" gradientUnits="userSpaceOnUse" x1="30" y1="380" x2="330" y2="60"><stop offset="0" style="stop-color:var(--rose2)"/><stop offset=".55" style="stop-color:var(--rose)"/><stop offset="1" stop-color="#B5179E"/></linearGradient>'+
   '<filter id="pjb6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="pjb2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>'+
   '<g id="pj-st"></g><g id="pj-bd"></g><path class="rs" d="'+D0+'"/><path id="pj-gw" class="rb" d="'+D0+'" stroke-width="20" filter="url(#pjb6)" opacity=".7"/>'+
   '<path id="pj-dn" class="rb" d="'+D0+'" stroke-width="6.5"/><path id="pj-core" d="'+D0+'" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>'+
   '<g id="pj-mo"></g><g id="pj-ms"></g><g id="pj-td"></g><g id="pj-w"></g><g id="pj-fx"></g></svg>'+
   '<div class="pjh"><div class="pjn"></div><div class="pjy"></div></div><button class="pjnow">↺ আজ</button><div class="pjt"></div>'+
   '<div class="pjhint">ডট ধরে টানো · মাইলফলকে ট্যাপ করো</div>';
  c.appendChild(root);
  svg=root.querySelector("svg");["st","bd","gw","dn","core","mo","ms","td","w","fx"].forEach(function(k){G[k]=svg.querySelector("#pj-"+k)});G.fx=G.fx;
  tip=root.querySelector(".pjt");hint=root.querySelector(".pjhint");nowB=root.querySelector(".pjnow");numE=root.querySelector(".pjn");ymdE=root.querySelector(".pjy");
  PR=mk("path",{d:D0});L=PR.getTotalLength();for(var i=0;i<=N;i++)P.push(PR.getPointAtLength(L*i/N));
  [[170,.09],[132,.12],[98,.15],[68,.19],[42,.24]].forEach(function(b){mk("path",{d:D0,class:"bd","stroke-opacity":b[1],"stroke-width":b[0]},G.bd)});
  for(var i=0;i<34;i++){var x=rnd()*392+4,y=rnd()*392+4;if(near(x,y).d<18)continue;var s=mk("circle",{cx:x,cy:y,r:.5+rnd()*1.2,style:"fill:"+(i%5?"var(--rose2)":"var(--gold)"),class:"tw"},G.st);s.style.animationDelay=rnd()*3.4+"s"}
  for(var k=0;k<8;k++)mk("circle",{r:1.5+rnd(),fill:"#fff"},G.mo);
  G.mo=Array.prototype.slice.call(G.mo.childNodes);
  /* ডট দুটো */
  function wk(col,l,id){var g=mk("g",{},G.w);mk("circle",{r:22,style:"fill:"+col,opacity:.5,filter:"url(#pjb6)"},g);mk("circle",{r:14,"stroke-width":2.8,style:"fill:var(--bg);stroke:"+col},g);mk("circle",{r:10,style:"fill:"+col,opacity:.25},g);
   var cp=mk("clipPath",{id:"pjc"+id},g);mk("circle",{r:11.2},cp);
   g._im=mk("image",{x:-11.2,y:-11.2,width:22.4,height:22.4,preserveAspectRatio:"xMidYMid slice","clip-path":"url(#pjc"+id+")",visibility:"hidden"},g);
   var t=mk("text",{"text-anchor":"middle","dominant-baseline":"central","font-size":10.5,"font-weight":700,style:"fill:var(--ink)"},g);t.textContent=l;g._t=t;return g}
  var her=wk("#FF4D8D","শি",1),me=wk("#2563EB","সা",2),ht=mk("g",{},G.w);
  mk("path",{d:HEART,style:"fill:var(--rose2)",filter:"url(#pjb2)",transform:"scale(1.5)"},ht);mk("path",{d:HEART,style:"fill:var(--rose)",transform:"scale(1.1)"},ht);
  G.me=me;G.her=her;G.ht=ht;
  /* স্ক্রল বাঁচাতে: শুধু ডট ধরলেই টানা শুরু হয়, বাকি জায়গায় আঙুল রাখলে পেজ স্বাভাবিক স্ক্রল করে */
  var moved=false,sx=0;
  function onHead(x,y){var h=pt(cur);return Math.hypot(h.x-x,h.y-y)<34}
  svg.addEventListener("touchstart",function(e){var t=e.touches[0],r=svg.getBoundingClientRect();if(onHead((t.clientX-r.left)/r.width*400,(t.clientY-r.top)/r.height*400)&&e.cancelable)e.preventDefault()},{passive:false});
  svg.addEventListener("pointerdown",function(e){var q=xy(e);moved=false;sx=q.x;if(onHead(q.x,q.y)){drag=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}hint.style.opacity=0}});
  svg.addEventListener("pointermove",function(e){if(!drag)return;var q=xy(e);if(Math.abs(q.x-sx)>5)moved=true;tar=near(q.x,q.y).u});
  ["pointerup","pointercancel"].forEach(function(v){svg.addEventListener(v,function(){if(drag&&moved){moved=true;setTimeout(function(){moved=false},60)}else moved=false;drag=false})});
  /* ট্যাপ (click): পথে ট্যাপ = সেখানে যাও, ফাঁকা জায়গায় ট্যাপ = হার্ট */
  svg.addEventListener("click",function(e){if(moved)return;var q=xy(e),n=near(q.x,q.y);if(n.d<22){tar=n.u;hint.style.opacity=0}else burst(q.x,q.y,7)});
  nowB.onclick=function(){tar=F};
  [her,me].forEach(function(g){g.addEventListener("click",function(e){e.stopPropagation();if(moved)return;var q=pt(cur);burst(q.x,q.y,9)})});
  /* প্রোফাইল ছবি: অ্যাপের হোমের #avMe (আমি) ও #avPt (সঙ্গী) থেকে নেওয়া হয় */
  function ap(g,im){var u=im?im.src:"";if(g._u===u)return;g._u=u;
   if(u){g._im.setAttribute("href",u);g._im.setAttribute("visibility","visible");g._t.style.display="none"}
   else{g._im.setAttribute("visibility","hidden");g._t.style.display=""}}
  function sync(){var w=typeof WHO!=="undefined"?WHO:null;if(!w)return;
   var m=document.querySelector("#avMe img"),p=document.querySelector("#avPt img");
   if(w==="sagor"){ap(me,m);ap(her,p)}else{ap(me,p);ap(her,m)}}
  sync();setInterval(sync,1500);
  if(!started){started=true;requestAnimationFrame(render)}}

 function build(){
  G.ms.innerHTML="";G.td.innerHTML="";MS=[];
  for(var i=1;i<=Y;i++){
   var last=i===Y,f=last?1:Math.min(1,MSD[i]/TD),q=pt(f),g=mk("g",{class:"ms"},G.ms);
   var lb=mk("text",{x:q.x,y:q.y+(last?27:24),"text-anchor":"middle","font-size":8.5,opacity:.8,style:"fill:"+(last?"var(--gold)":"var(--ink)")},g);lb.textContent=last?d2b(Y)+" বছর":d2b(A.getFullYear()+i);
   if(!last){var c=mk("circle",{cx:q.x,cy:q.y,r:12.5,"stroke-width":1.6},g),t=mk("text",{x:q.x,y:q.y+.5,"text-anchor":"middle","dominant-baseline":"central","font-size":12,"font-weight":700},g);t.textContent=d2b(i);MS.push({g:g,c:c,t:t,f:f,i:i,q:q})}
   else{mk("circle",{cx:q.x,cy:q.y,r:17,fill:"none","stroke-width":1.2,class:"ring",style:"stroke:var(--rose)"},g);mk("circle",{cx:q.x,cy:q.y,r:12.5,"stroke-width":1.6,style:"fill:var(--bg);stroke:var(--rose)"},g);
    mk("path",{d:"M-3 6 V-6 M-3 -6 L5 -3 L-3 0",transform:"translate("+q.x+" "+q.y+")","stroke-width":1.6,"stroke-linecap":"round","stroke-linejoin":"round",style:"fill:var(--rose);stroke:var(--rose)"},g);MS.push({g:g,c:null,f:f,i:i,q:q})}
   (function(f,q){g.addEventListener("click",function(e){e.stopPropagation();tar=f;burst(q.x,q.y,7);hint.style.opacity=0})})(f,q)}
  var s0=pt(0);mk("circle",{cx:s0.x,cy:s0.y,r:4,style:"fill:var(--rose)"},G.ms);mk("circle",{cx:s0.x,cy:s0.y,r:9,opacity:.4,filter:"url(#pjb2)",style:"fill:var(--rose2)"},G.ms);
  var sl=mk("text",{x:s0.x,y:s0.y+20,"text-anchor":"middle","font-size":8.5,opacity:.8,style:"fill:var(--ink)"},G.ms);sl.textContent="শুরু · "+d2b(A.getFullYear());
  var tp=pt(F);mk("circle",{cx:tp.x,cy:tp.y,r:17,fill:"none","stroke-width":1.2,"stroke-dasharray":"2 4",class:"ring",opacity:.7,style:"stroke:var(--rose)"},G.td)}

 function set(ann){
  if(!root)return;
  if(!ann){root.style.display="none";return}
  var t=today(),a=pd(ann),total=diff(t,a);
  if(total<0){root.style.display="none";return}
  var nx=new Date(t.getFullYear(),a.getMonth(),a.getDate());if(nx<t)nx=new Date(t.getFullYear()+1,a.getMonth(),a.getDate());
  var k=ann+"|"+t.getTime();root.style.display="block";if(k===key)return;key=k;
  A=a;TOT=total;Y=Math.max(1,nx.getFullYear()-a.getFullYear());TD=Math.max(1,diff(nx,a));F=Math.min(1,total/TD);
  MSD=[0];for(var i=1;i<Y;i++)MSD.push(diff(new Date(a.getFullYear()+i,a.getMonth(),a.getDate()),a));
  cur=0;tar=F;prev=0;lastD=-1;build()}

 function render(ts){
  if(!root||!A||!root.offsetWidth){setTimeout(function(){requestAnimationFrame(render)},400);return}
  cur+=(tar-cur)*(drag?.4:.07);if(Math.abs(tar-cur)<2e-5)cur=tar;
  var u=cur,a=pt(u),b=pt(u-22/L),day=Math.round(u*TD),da=(u*L)+" 9999";
  G.gw.style.strokeDasharray=G.dn.style.strokeDasharray=G.core.style.strokeDasharray=da;
  G.me.setAttribute("transform","translate("+a.x+" "+a.y+")");G.her.setAttribute("transform","translate("+b.x+" "+b.y+")");
  G.ht.setAttribute("transform","translate("+((a.x+b.x)/2)+" "+((a.y+b.y)/2-19+Math.sin(ts/300)*1.5)+") scale("+(1+Math.sin(ts/240)*.1)+")");
  var fut=day>TOT;G.me.style.opacity=G.her.style.opacity=fut?.6:1;
  G.mo.forEach(function(m,i){var ph=(ts/5500+i/G.mo.length)%1,q=P[Math.floor(ph*u*N)]||P[0];m.setAttribute("cx",q.x);m.setAttribute("cy",q.y);m.setAttribute("opacity",Math.sin(Math.PI*ph)*.9)});
  MS.forEach(function(m){if((prev<m.f&&u>=m.f)||(prev>=m.f&&u<m.f)){burst(m.q.x,m.q.y,6);if(navigator.vibrate)navigator.vibrate(12)}
   if(m.c){var r=u>=m.f-1e-4;m.c.setAttribute("style",r?"fill:url(#pjg);stroke:#fff":"fill:var(--bg);stroke:var(--rose)");m.t.setAttribute("style","fill:"+(r?"#fff":"var(--rose)"));m.g.classList.toggle("r",r)}});
  prev=u;
  if(day!==lastD){lastD=day;
   numE.textContent=bn(day)+" দিন";
   var r=ymd(A,at(day));ymdE.textContent=(r[0]?d2b(r[0])+" বছর ":"")+(r[1]?d2b(r[1])+" মাস ":"")+d2b(r[2])+" দিন"+(fut?" · সামনের পথ":" একসাথে");
   var ms=null;for(var j=0;j<MS.length;j++){if(!MS[j].c)continue;if(Math.abs(day-MSD[MS[j].i])<=5)ms=MS[j]}
   tip.innerHTML="<b>"+fmt(at(day))+"</b><br><i>"+(ms?"✦ "+d2b(ms.i)+" বছর পূর্ণ":day===TOT?"আজ":day===TD?d2b(Y)+" বছরের বর্ষপূর্তি":fut?"আর "+bn(day-TOT)+" দিন পর":bn(TOT-day)+" দিন আগে")+"</i>";
   nowB.classList.toggle("on",Math.abs(day-TOT)>6)}
  tip.style.left=Math.max(24,Math.min(76,a.x/4))+"%";tip.style.top=a.y/4+"%";tip.classList.toggle("below",a.y<135);
  requestAnimationFrame(render)}

 window.PJ={mount:mount,set:set};
})();
