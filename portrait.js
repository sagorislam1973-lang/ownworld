/* ===== 🖼️ ডটেড পোর্ট্রেট: ছবি → গোলাপি ডট-আর্ট; দুজনের কার্ড ডাউনলোড (সবই ফোনের ভেতরে, কিছু আপলোড হয় না) ===== */
(function(){
 var imgs=[null,null],cols=84;
 var pn=LV.el("div","panel card");pn.id="pdpn";
 pn.innerHTML='<div class="serif" style="text-align:center;font-size:1.1rem">🖼️ ডটেড পোর্ট্রেট</div><p class="hint" style="text-align:center;margin:2px 0 8px">ছবি বেছে নাও, ডটের শিল্পে বদলে যাবে। সবই ফোনের ভেতরে হয়, ছবি কোথাও যায় না।</p><div class="pdg"><label class="pdb" id="pdb0"><span>📷 আমার ছবি</span><input type="file" accept="image/*" id="pdf0" hidden></label><label class="pdb" id="pdb1"><span>📷 <i id="pdn1"></i> ছবি</span><input type="file" accept="image/*" id="pdf1" hidden></label></div><label class="dmpk" style="margin-top:10px"><span>ডটের ঘনত্ব</span><input type="range" id="pdr" min="48" max="130" value="84" style="margin:0"></label><div class="chips" id="pdth"></div><canvas id="pdc" width="1080" height="1350"></canvas><button id="pdd" style="margin-top:10px">⬇️ কার্ড ডাউনলোড করো</button>';
 LV.panelChip($("mm"),$("mem"),"🖼️ ডটেড পোর্ট্রেট",pn,function(){$("pdn1").textContent=LV.pn();render()});
 var theme=0,TH=[["গোলাপি",["#FFF1F6","#FFC9DC","#E0356B","#4A1530"]],["রাত",["#2a1442","#12081f","#FFC4DD","#ffffff"]],["সোনালি",["#FFF8EC","#FFE4BF","#B8741A","#4a2a08"]]];
 var pb=$("pdth");TH.forEach(function(t,i){var b=document.createElement("button");b.className="chip"+(i?"":" on");b.textContent=t[0];b.onclick=function(){theme=i;[].forEach.call(pb.children,function(x,j){x.classList.toggle("on",j===i)});render()};pb.appendChild(b)});
 [0,1].forEach(function(i){$("pdf"+i).onchange=function(){var f=this.files[0];this.value="";if(!f)return;var im=new Image();im.onload=function(){imgs[i]=im;var bx=$("pdb"+i);bx.firstChild.textContent="✓ ছবি নেওয়া হয়েছে";render()};im.src=URL.createObjectURL(f)}});
 $("pdr").oninput=function(){cols=+this.value;render()};
 /* এক ছবিকে বৃত্তে হাফটোন ডট বানানো */
 function dots(x,im,cx,cy,R,col){
  var n=cols,cell=2*R/n,t=document.createElement("canvas");t.width=n;t.height=n;var c=t.getContext("2d"),s=Math.min(im.width,im.height);
  c.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);var d=c.getImageData(0,0,n,n).data,L=new Float32Array(n*n),mn=1,mx=0;
  for(var i=0;i<n*n;i++){var v=(0.299*d[i*4]+0.587*d[i*4+1]+0.114*d[i*4+2])/255;L[i]=v;if(v<mn)mn=v;if(v>mx)mx=v}
  var dark=theme===1;x.fillStyle=col;
  for(var j=0;j<n;j++)for(var k=0;k<n;k++){var px=cx-R+(k+.5+(j%2?.5:0))*cell,py=cy-R+(j+.5)*cell;if(Math.hypot(px-cx,py-cy)>R-cell*.4)continue;
   var v=(L[j*n+k]-mn)/((mx-mn)||1);v=dark?v:1-v;v=Math.pow(Math.max(0,Math.min(1,v)),.85);var r=cell*.56*v;if(r<.4)continue;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()}
  x.strokeStyle=col;x.lineWidth=3;x.globalAlpha=.5;x.beginPath();x.arc(cx,cy,R+10,0,6.2832);x.stroke();x.globalAlpha=1}
 function render(){
  var c=$("pdc"),x=c.getContext("2d"),T=TH[theme][1],W=1080,H=1350;
  var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,T[0]);g.addColorStop(1,T[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign="center";x.fillStyle=T[3];x.font='400 64px "Tiro Bangla",serif';x.fillText((typeof PN!=="undefined"?PN.sagor+" ♥ "+PN.shima:"আমরা"),W/2,130);
  var have=imgs.filter(Boolean).length;
  if(!have){x.font='400 34px "Hind Siliguri",sans-serif';x.fillStyle=T[2];x.fillText("ওপরে ছবি বেছে নাও",W/2,H/2);return}
  var R=have===1?380:250;
  if(have===1){dots(x,imgs[0]||imgs[1],W/2,640,R,T[2])}
  else{dots(x,imgs[0],W/2-270,560,R,T[2]);dots(x,imgs[1],W/2+270,820,R,T[2])}
  x.fillStyle=T[2];x.font='400 70px "Tiro Bangla",serif';if(have===2)x.fillText("♥",W/2,700);
  x.fillStyle=T[3];x.font='400 34px "Hind Siliguri",sans-serif';x.globalAlpha=.8;x.fillText("আমরা · "+new Date().toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"}),W/2,H-70);x.globalAlpha=1}
 $("pdd").onclick=function(){if(!imgs[0]&&!imgs[1])return;$("pdc").toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="dotted-portrait.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)},"image/png")};
})();
