/* ===== হোম গোছানো: বাড়তি সেকশন লুকিয়ে ছোট আইকন-সারি; ফিচার সবই থাকে ===== */
(function(){
 var home=document.getElementById("home");if(!home)return;
 var MAP=[["🔔 নোটিফিকেশন","nfb","🔔","অ্যাপ নোটিফিকেশন"],["📲 ফোনে নোটিফিকেশন","pnb","📲","ফোনে নোটিফিকেশন (অ্যাপ বন্ধ থাকলেও)"],["⚙️ সেটিংস","setb","⚙️","সেটিংস ও নিরাপত্তা"],["🗄️ স্টোরেজ","stb","🗄️","স্টোরেজ ম্যানেজার"]];
 var row=document.createElement("div");row.id="hq";var made={};
 function scan(){
  [].forEach.call(home.children,function(c){
   if(!c.classList||!c.classList.contains("card")||c.getAttribute("data-hq"))return;
   var t=(c.textContent||"").trim();
   MAP.forEach(function(m){if(t.indexOf(m[0])===0&&!made[m[1]]){
    c.setAttribute("data-hq","1");c.style.display="none";made[m[1]]=1;
    var b=document.createElement("button");b.className="ghost";b.textContent=m[2];b.title=m[3];b.setAttribute("aria-label",m[3]);
    b.onclick=function(){var r=document.getElementById(m[1]);if(!r)return;if(m[1]==="setb"||m[1]==="stb"){r.click();return}c.style.display="";c.scrollIntoView({block:"center"});{c.style.outline="2px solid var(--rose)";setTimeout(function(){c.style.outline="";c.style.display="none"},9000)}};
    row.appendChild(b)}})});
  var lgo=document.getElementById("lgo");if(row.children.length&&lgo&&row.nextSibling!==lgo)home.insertBefore(row,lgo)}
 var cr=home.querySelector(".row");if(cr)cr.style.display="none";var de=document.getElementById("dted");if(de)de.style.display="none";
 scan();new MutationObserver(scan).observe(home,{childList:true});setTimeout(scan,1500);setTimeout(scan,4000)})();
