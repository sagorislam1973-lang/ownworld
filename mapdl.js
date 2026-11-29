/* ===== ম্যাপ ছবি ডাউনলোড (PNG): নিজের ফোনেই আঁকা, কোনো সার্ভার/খরচ নেই ===== */
(function(){
 var M=window.BDMAP;if(!M)return;
 window.LVdl={png:function(o){
  var vb=M.vb,W=1080,sc=W/vb[2],Hh=Math.round(vb[3]*sc),T=150,F=110,H=Hh+T+F,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
  var css=getComputedStyle(document.documentElement),rose=css.getPropertyValue("--rose").trim()||"#E0356B";
  var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#FFF1F6");g.addColorStop(1,"#FFC9DC");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.translate(0,T);x.scale(sc,sc);x.translate(-vb[0],-vb[1]);
  var vis=o.visited||{},paths=M.d.map(function(r){return {k:r[0],p:new Path2D(r[4])}});
  x.lineJoin="round";
  paths.forEach(function(r){x.fillStyle=vis[r.k]?"rgba(224,53,107,.38)":"rgba(224,53,107,.10)";x.fill(r.p)});
  /* ডট */
  x.save();var cl=new Path2D();paths.forEach(function(r){cl.addPath(r.p)});x.clip(cl);
  x.fillStyle="rgba(224,53,107,.55)";var sp=3.6;for(var yy=vb[1];yy<vb[1]+vb[3];yy+=sp)for(var xx=vb[0];xx<vb[0]+vb[2];xx+=sp){x.beginPath();x.arc(xx,yy,.8,0,6.3);x.fill()}x.restore();
  x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=.5;paths.forEach(function(r){x.stroke(r.p)});
  (o.routes||[]).forEach(function(r){var p=new Path2D();r.pts.forEach(function(q,i){i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});
   x.lineCap="round";x.lineJoin="round";x.strokeStyle="#fff";x.lineWidth=(r.w||3.4)*1.9/sc*2.2;x.setLineDash([]);x.stroke(p);
   x.strokeStyle=r.c||"#7a1038";x.lineWidth=(r.w||3.4)*1.1/sc*2.2;x.setLineDash(r.da?[0.01,(r.w||3.4)*2.6/sc*2.2]:[]);x.stroke(p);x.setLineDash([])});
  x.restore();
  /* লেবেল */
  x.font='600 26px "Hind Siliguri",sans-serif';x.textBaseline="middle";
  (o.labels||[]).forEach(function(l){var X=(l.x-vb[0])*sc,Y=(l.y-vb[1])*sc+T,w=x.measureText(l.t).width+22;
   x.fillStyle="#fff";x.strokeStyle="rgba(224,53,107,.5)";x.lineWidth=2;var bx=Math.min(W-w-8,X+12),by=Y-40;
   x.beginPath();x.roundRect?x.roundRect(bx,by,w,34,12):x.rect(bx,by,w,34);x.fill();x.stroke();x.fillStyle="#4A1530";x.fillText(l.t,bx+11,by+18);
   x.fillStyle=rose;x.beginPath();x.arc(X,Y,7,0,6.3);x.fill();x.strokeStyle="#fff";x.lineWidth=3;x.stroke()});
  x.textAlign="center";x.fillStyle="#4A1530";x.font='400 54px "Tiro Bangla",serif';x.fillText(o.title||"আমাদের বাংলাদেশ",W/2,66);
  x.font='400 28px "Hind Siliguri",sans-serif';x.fillStyle="#8A4B66";x.fillText(o.sub||"",W/2,114);
  x.font='400 28px "Tiro Bangla",serif';x.fillStyle=rose;x.fillText("সাগর & শিমা",W/2,H-44);
  c.toBlob(function(b){if(!b)return;var l=document.createElement("a");l.href=URL.createObjectURL(b);l.download=(o.name||"map")+".png";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(l.href)},4000)},"image/png")}};
})();
