(function(){
"use strict";
var DB="https://majnoon-a3785-default-rtdb.europe-west1.firebasedatabase.app/yobe";
var PAY={voda:"01112558000",ipn:"https://ipn.eg/S/sayedawed1234/instapay/7ZLODd"};
var SHOP_WA="201112558000";
var DEP=100;
var S={products:{},sections:[]},IMG={},CART=[],sel=null,filter="all",LOOKS=[],openSheet=null;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function money(p){return p===""||p==null||isNaN(+p)?null:+p}
function kindOf(p){var n=String(p.name||"");if(p.sec==="shoes"||/شوز|بوت|حذاء|ugs|half/i.test(n))return "shoes";if(/كوت|ترانش|جاكت|معطف/.test(n))return "coat";return "other"}
function KIND(p){var k=kindOf(p);return k==="shoes"?"شوز":k==="coat"?"كوت":"قطعة"}
function colorSizes(p,i){var cs=p.csizes||[],v=cs[i];if(Array.isArray(v))v=v.filter(function(x){return String(x).trim()});else if(typeof v==="string"&&v.trim())v=v.split(/[,،]/).map(function(x){return x.trim()}).filter(Boolean);else v=null;return (v&&v.length)?v:(p.sizes||[])}
function colorImg(id,i){return i>0?id+"__c"+(i+1):id}
function toast(t){var el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove("on")},1900)}
function getJSON(u){return fetch(u,{cache:"force-cache"}).then(function(r){return r.json()})}
function loadImg(id,cb){
  if(IMG[id]!==undefined){cb(IMG[id]);return}
  getJSON(DB+"/img/"+encodeURIComponent(id)+".json").then(function(v){IMG[id]=v||"";cb(IMG[id])}).catch(function(){IMG[id]="";cb("")})
}
function paintImg(el,id){
  loadImg(id,function(src){if(!src)return;var im=document.createElement("img");im.alt="";im.loading="lazy";im.src=src;el.innerHTML="";el.appendChild(im);if(el.dataset.zoom==="1"){im.onclick=function(){el.classList.toggle("zoom")}}})
}

/* ---------- data ---------- */
function products(){var o=[];Object.keys(S.products).forEach(function(k){var p=S.products[k];if(!p||p.hidden)return;p.id=k;o.push(p)});o.sort(function(a,b){return (a.ord||0)-(b.ord||0)});return o}
function sellable(){return products().filter(function(p){return p.badge!=="out"&&money(p.price)!=null})}
function buildLooks(){
  var list=sellable(),coats=list.filter(function(p){return kindOf(p)==="coat"}),shoes=list.filter(function(p){return kindOf(p)==="shoes"});
  LOOKS=coats.slice(0,8).map(function(c,i){
    var pieces=[c];if(shoes.length)pieces.push(shoes[i%shoes.length]);
    return {n:i+1,hero:c,pieces:pieces,title:c.name,cap:pieces.length>1?"اللوك كامل: "+pieces.length+" قطع":"قطعة واحدة"};
  });
  if(!LOOKS.length&&list.length)LOOKS=[{n:1,hero:list[0],pieces:list.slice(0,2),title:list[0].name,cap:""}];
}
/* ---------- render ---------- */
function renderCover(){
  var strip=$("#coverStrip");if(!strip)return;
  strip.innerHTML=LOOKS.slice(0,3).map(function(l){return "<div class='ph' data-img='"+esc(l.hero.id)+"'></div>"}).join("");
  $$("#coverStrip .ph").forEach(function(el){paintImg(el,el.dataset.img)});
}
function renderLooks(){
  var box=$("#looks");
  box.innerHTML=LOOKS.map(function(l){
    return "<section class='pg look' id='look-"+l.n+"' data-n='"+l.n+"'>"+
      "<div class='look-in'>"+
        "<div class='look-ph'><div class='phimg' data-img='"+esc(l.hero.id)+"'></div><span class='look-no'>LOOK "+String(l.n).padStart(2,"0")+"</span></div>"+
        "<div class='look-bottom'><div class='look-t'><h2>"+esc(l.title)+"</h2><div class='cap'>"+esc(l.cap)+"</div></div>"+
        "<div class='pieces'>"+l.pieces.map(function(p){
          return "<button class='pc' data-id='"+esc(p.id)+"'><span class='th'><span class='phimg' data-img='"+esc(p.id)+"'></span><span class='kind'>"+KIND(p)+"</span></span><span class='nm'>"+esc(p.name)+"</span><span class='pr'>"+(money(p.price)==null?"السعر قريبًا":money(p.price)+" جنيه")+"</span></button>"}).join("")+"</div></div>"+
      "</div></section>"}).join("");
  $$("#looks .look-ph .phimg").forEach(function(el){paintImg(el,el.dataset.img)});
  $$("#looks .pc").forEach(function(b){b.onclick=function(){openProd(b.dataset.id)}});
  $$("#looks .pc .phimg").forEach(function(el){paintImg(el,el.dataset.img)});
}
function renderDots(){
  var d=$("#dots"),items=[{id:"cover",t:"الغلاف"}].concat(LOOKS.map(function(l){return {id:"look-"+l.n,t:"لوك "+l.n}})).concat([{id:"shop",t:"تسوّقي"}]);
  d.innerHTML=items.map(function(x,i){return "<a href='#"+x.id+"' data-t='"+esc(x.t)+"' aria-label='"+esc(x.t)+"'></a>"}).join("");
}
function renderShop(){
  var list=products().filter(function(p){return filter==="all"||(filter==="coat"?kindOf(p)==="coat":filter==="shoes"?kindOf(p)==="shoes":true)});
  $("#list").innerHTML=list.map(function(p){
    var pr=money(p.price);
    return "<button class='row' data-id='"+esc(p.id)+"'><span class='th' data-img='"+esc(p.id)+"'></span><span class='t'><b>"+esc(p.name)+"</b><span class='meta'>"+KIND(p)+(p.code?" · كود <bdi dir='ltr'>"+esc(p.code)+"</bdi>":"")+(p.colors&&p.colors.length?" · "+p.colors.length+" لون":"")+"</span></span><span class='p'>"+(pr==null?"قريبًا":pr+" جنيه")+"</span></button>"}).join("")||"<div class='empty'>مفيش قطع في القسم ده.</div>";
  $$("#list .row").forEach(function(r){r.onclick=function(){openProd(r.dataset.id)}});
  $$("#list .th").forEach(function(el){paintImg(el,el.dataset.img)});
}
function renderFilters(){
  var f=$("#filters"),counts={coat:0,shoes:0};
  products().forEach(function(p){var k=kindOf(p);if(counts[k]!=null)counts[k]++});
  f.innerHTML=[["all","كل القطع"],["coat","كوت ("+counts.coat+")"],["shoes","شوز ("+counts.shoes+")"]].map(function(x){
    return "<button data-f='"+x[0]+"' class='"+(filter===x[0]?"on":"")+"'>"+x[1]+"</button>"}).join("");
  $$("#filters button").forEach(function(b){b.onclick=function(){filter=b.dataset.f;renderFilters();renderShop()}});
}
/* ---------- cart ---------- */
function loadCart(){try{CART=JSON.parse(localStorage.getItem("yobe_issue_cart")||"[]")||[]}catch(e){CART=[]}}
function saveCart(){try{localStorage.setItem("yobe_issue_cart",JSON.stringify(CART))}catch(e){};badges()}
function badges(){var n=CART.reduce(function(a,c){return a+c.q},0);$("#cartN").textContent=n;$("#cartN2")&&($("#cartN2").textContent=n)}
function addToCart(p,size,color,q){CART.push({id:p.id,name:p.name,code:p.code||"",size:size||"",color:color||"",price:money(p.price),q:q||1});saveCart();toast("اتضافت للسلة")}
function total(){return CART.reduce(function(a,c){return a+(c.price==null?0:c.price*c.q)},0)}
/* ---------- product sheet ---------- */
function openProd(id){
  var p=S.products[id];if(!p)return;p.id=id;
  var cs=p.colors||[],out=p.badge==="out",pr=money(p.price),old=money(p.old),sale=old!=null&&pr!=null&&old>pr;
  sel={id:id,size:colorSizes(p,0)[0]||"",color:cs[0]||"",q:1};
  var h=[];
  h.push("<button class='xs' id='xp' aria-label='قفل'>×</button>");
  h.push("<div class='ph-big' data-img='"+esc(id)+"' data-zoom='1'></div>");
  h.push("<h3>"+esc(p.name)+"</h3>");
  if(p.code)h.push("<div class='cd'>كود القطعة: <bdi dir='ltr'>"+esc(p.code)+"</bdi></div>");
  if(pr==null)h.push("<div class='price'><span class='cd'>السعر يتأكد مع المحل</span></div>");
  else h.push("<div class='price'><b>"+pr+" جنيه</b>"+(sale?"<s>"+old+"</s>":"")+"</div>");
  if(out){
    h.push("<div class='note-box'>القطعة دي خلصت حاليًا.</div>");
  }else{
    if(cs.length>1){
      h.push("<div class='lbl'>اللون</div><div class='opts' id='oc'>");
      cs.forEach(function(c,i){h.push("<button class='opt"+(i?"":" on")+"' data-i='"+i+"'><span class='csw' data-img='"+esc(colorImg(id,i))+"'></span>"+esc(c)+"</button>")});
      h.push("</div>");
    }
    h.push("<div class='lbl'>المقاس</div><div class='opts' id='oz'>");
    colorSizes(p,0).forEach(function(z,i){h.push("<button class='opt"+(i?"":" on")+"' data-v='"+esc(z)+"'>"+esc(z)+"</button>")});
    h.push("</div>");
    h.push("<div class='qty'><button id='qm'>-</button><span id='qv'>1</span><button id='qp'>+</button></div>");
    h.push("<div class='row2'><button class='btn' id='add'>أضيفي للسلة</button><button class='btn ghost' id='res'>احجزي بعربون "+DEP+"</button></div>");
    h.push("<div class='note-box'>العربون "+DEP+" جنيه بيتخصم من سعر القطعة، والحجز بيتأكد لما المحل يستلم التحويل.</div>");
  }
  $("#shP").innerHTML=h.join("");
  paintImg($("#shP .ph-big"),id);
  $$("#shP .csw").forEach(function(el){paintImg(el,el.dataset.img)});
  $("#xp").onclick=function(){closeSheet()};
  var oc=$("#oc");
  if(oc)$$(".opt",oc).forEach(function(b){b.onclick=function(){
    $$(".opt",oc).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    sel.color=cs[+b.dataset.i];sel.size="";
    var zs=colorSizes(p,+b.dataset.i);
    $("#oz").innerHTML=zs.map(function(z,i){return "<button class='opt"+(i?"":" on")+"' data-v='"+esc(z)+"'>"+esc(z)+"</button>"}).join("");
    sel.size=zs[0]||"";bindZ()}});
  function bindZ(){$$("#oz .opt").forEach(function(b){b.onclick=function(){$$("#oz .opt").forEach(function(x){x.classList.remove("on")});b.classList.add("on");sel.size=b.dataset.v}})}
  bindZ();var onz=$("#oz .opt.on");if(onz)sel.size=onz.dataset.v;
  var qp=$("#qp"),qm=$("#qm");
  if(qp)qp.onclick=function(){sel.q++;$("#qv").textContent=sel.q};
  if(qm)qm.onclick=function(){sel.q=Math.max(1,sel.q-1);$("#qv").textContent=sel.q};
  if(!out){
    $("#add").onclick=function(){addToCart(p,sel.size,sel.color,sel.q);openCart()};
    $("#res").onclick=function(){openReserve([{id:id,name:p.name,code:p.code||"",size:sel.size,color:sel.color,price:pr,q:sel.q}],true)};
  }
  showSheet("#ovP");
}
/* ---------- sheets ---------- */
function showSheet(sel2){openSheet=sel2;$(sel2).classList.add("on");try{history.pushState({sheet:sel2},"")}catch(e){};document.body.style.overflow="hidden"}
function swapSheet(sel2){
  if(openSheet===sel2)return;
  if(openSheet){$(openSheet).classList.remove("on");openSheet=sel2;$(sel2).classList.add("on");document.body.style.overflow="hidden";return}
  showSheet(sel2)
}
function closeSheet(){
  if(!openSheet)return;
  var o=openSheet;openSheet=null;$(o).classList.remove("on");document.body.style.overflow="";
  if(history.state&&history.state.sheet){history.back()}
}
function openCart(){
  var h="<button class='xs' id='xc' aria-label='قفل'>×</button><h3>سلتك</h3>";
  if(!CART.length)h+="<div class='empty'>السلة فاضية. افتحي أي لوك واختاري قطعة.</div>";
  else{
    h+=CART.map(function(c,i){return "<div class='ci'><span class='th' data-img='"+esc(c.id)+"'></span><span class='t'><b>"+esc(c.name)+"</b><span>"+(c.code?esc(c.code)+" · ":"")+"مقاس "+esc(c.size||"-")+" · "+esc(c.color||"-")+" · "+(c.price==null?"سعر يتأكد":c.price+" جنيه")+"</span></span><span class='qbtn'><button data-d='-1' data-i='"+i+"'>−</button><span>"+c.q+"</span><button data-d='1' data-i='"+i+"'>+</button></span></div>"}).join("");
    h+="<div class='tot'><span>الإجمالي</span><b>"+total()+" جنيه</b></div>"+
       "<div class='row2'><button class='btn' id='wa'>اطلبي على واتساب</button></div>"+
       "<div class='row2'><button class='btn ghost' id='res2'>احجزي بعربون "+DEP+"</button></div>"+
       "<div class='note-box'>الطلب بيتفتح على واتساب المحل برسالة فيها كل القطع والمقاسات والإجمالي.</div>";
  }
  $("#shC").innerHTML=h;
  $$("#shC .th").forEach(function(el){paintImg(el,el.dataset.img)});
  $("#xc").onclick=function(){closeSheet()};
  $$("#shC [data-d]").forEach(function(b){b.onclick=function(){var i=+b.dataset.i,d=+b.dataset.d;CART[i].q+=d;if(CART[i].q<1)CART.splice(i,1);saveCart();openCart();if(openSheet!== "#ovC"){};}});
  var w=$("#wa");if(w)w.onclick=function(){orderWhatsApp()};
  var r=$("#res2");if(r)r.onclick=function(){openReserve(CART.slice(),false)};
  swapSheet("#ovC")
}
function orderWhatsApp(){
  var n=($("#nm")||{}).value||"";
  var m="طلب من YOBE — العدد الأول:\n"+CART.map(function(c){return "• "+(c.code?"["+c.code+"] ":"")+c.name+" — مقاس "+c.size+" · "+c.color+" × "+c.q+(c.price==null?"":" — "+(c.price*c.q)+" جنيه")}).join("\n")+"\n\nالإجمالي: "+total()+" جنيه";
  window.open("https://wa.me/"+SHOP_WA+"?text="+encodeURIComponent(m),"_blank");
}
/* ---------- deposit ---------- */
function openReserve(items,fromProd){
  var t=items.reduce(function(a,c){return a+(c.price==null?0:c.price*c.q)},0),mode="deposit";
  $("#shR").innerHTML="<button class='xs' id='xr' aria-label='قفل'>×</button><h3>حجز بعربون</h3>"+
   "<div class='note-box'>"+items.map(function(c){return esc(c.name)+" · مقاس "+esc(c.size||"-")+" · "+esc(c.color||"-")}).join("<br>")+"</div>"+
   "<div class='lbl'>طريقة الحجز</div><div class='opts' id='od'><button class='opt on' data-v='deposit'>عربون "+DEP+" جنيه</button>"+(t>0?"<button class='opt' data-v='full'>دفع كامل · "+t+" جنيه</button>":"")+"</div>"+
   "<div class='box'>حوّلي <b id='amt'>"+DEP+" جنيه</b> على أي طريقة:"+
     "<div class='payrow'><span>فودافون كاش: <b>"+esc(PAY.voda)+"</b></span><button class='lnk' id='cpv' type='button'>نسخ</button></div>"+
     "<div class='payrow'><span>انستا باي</span><a href='"+esc(PAY.ipn)+"' target='_blank' rel='noopener' style='color:var(--acc);font-weight:800'>افتحي رابط الدفع</a></div>"+
   "</div>"+
   "<div class='note-box' id='tm'>"+esc(S.terms||"العربون بيثبّت الحجز وبيتخصم من سعر القطعة. الحجز بيتأكد بعد ما المحل يتأكد إن التحويل وصل، وهيوصلك رد على واتساب.")+"</div>"+
   "<input id='rn' placeholder='الاسم'><input id='rp' placeholder='رقم الموبايل' inputmode='tel'>"+
   "<div class='lbl'>صورة التحويل (اختياري)</div><label class='fbtn' for='rf'>ارفعي صورة التحويل<span class='fn' id='rfn'></span><input id='rf' type='file' accept='image/*'></label>"+
   "<div class='note-box'>الحجز مش بيتأكد غير لما المحل يستلم التحويل. إحنا مش بنأكد دفع أونلاين.</div>"+
   "<button class='btn wide' style='margin-top:12px' id='rsend'>ابعتلي الحجز على واتساب</button>";
  var box=$("#od");
  $$(".opt",box).forEach(function(b){b.onclick=function(){$$(".opt",box).forEach(function(x){x.classList.remove("on")});b.classList.add("on");mode=b.dataset.v;$("#amt").textContent=(mode==="full"?t:DEP)+" جنيه"}});
  $("#cpv").onclick=function(){try{navigator.clipboard.writeText(PAY.voda);toast("اتنسخ رقم فودافون كاش")}catch(e){toast(PAY.voda)}};
  $("#rf").onchange=function(){var f=this.files[0];$("#rfn").textContent=f?"· "+f.name:""};
  $("#xr").onclick=function(){closeSheet()};
  $("#rsend").onclick=function(){
    var n=($("#rn").value||"").trim(),ph=($("#rp").value||"").trim(),file=$("#rf").files[0];
    if(!n||!ph){toast("اكتبي الاسم والموبايل");return}
    var amount=mode==="full"?t:DEP;
    var msg="حجز من YOBE — العدد الأول:\n"+items.map(function(c){return "• "+(c.code?"["+c.code+"] ":"")+c.name+" — مقاس "+c.size+" · "+c.color+" × "+c.q+(c.price==null?"":" — "+(c.price*c.q)+" جنيه")}).join("\n")+
      "\n\n"+(mode==="full"?"الدفع كامل: ":"العربون: ")+amount+" جنيه\nالإجمالي: "+t+" جنيه\n\nالاسم: "+n+"\nالموبايل: "+ph+"\n\nوسيلة التحويل: "+(mode==="full"?"الدفع كامل":"عربون")+" — فودافون كاش / انستا باي"+(file?"\n(هبعت صورة التحويل في نفس المحادثة)":"");
    window.__lastMsg=msg;
    window.open("https://wa.me/"+SHOP_WA+"?text="+encodeURIComponent(msg),"_blank");
  };
  swapSheet("#ovR")
}
/* ---------- nav ---------- */
var PAGES=[],lastIdx=0,syncing=false;
function scrollSpy(){
  var pages=$$(".pg"),dots=$$("#dots a");PAGES=pages;
  try{history.replaceState({pg:0},"")}catch(e){}
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(!e.isIntersecting)return;var i=pages.indexOf(e.target);dots.forEach(function(d,j){d.classList.toggle("on",j===i)});$$(".look").forEach(function(l){l.classList.toggle("on",l===e.target)});
    if(i<0)return;
    if(syncing){lastIdx=i;return}
    if(i!==lastIdx){lastIdx=i;if(i>0){var pid=PAGES[i].id;try{if(location.hash==="#"+pid){history.replaceState({pg:i},"")}else{history.pushState({pg:i},"")}}catch(e){}}}
  })},{threshold:.55});
  pages.forEach(function(p){io.observe(p)});
}
/* ---------- boot ---------- */
function boot(){
  loadCart();badges();
  getJSON(DB+"/state.json").then(function(st){
    S=st||{};S.products=S.products||{};
    if(S.site&&S.site.wa)SHOP_WA=String(S.site.wa).replace(/[^0-9]/g,"")||SHOP_WA;
    buildLooks();renderCover();renderLooks();renderDots();renderFilters();renderShop();scrollSpy();
    if(location.hash){var t=document.querySelector(location.hash);if(t)t.scrollIntoView()}
  }).catch(function(){
    $("#looks").innerHTML="<section class='pg'><div class='look-in'><div class='look-t'><h2>مش قادرين نحمّل العدد</h2><div class='cap'>جرّبي تحديث الصفحة.</div></div></div></section>";
  });
  $("#cartBtn").onclick=openCart;
  $("#openCart").onclick=openCart;
  $$(".ov").forEach(function(ov){ov.addEventListener("click",function(e){if(e.target===ov)closeSheet()})});
  window.addEventListener("popstate",function(){
    if(openSheet){var o=openSheet;openSheet=null;$(o).classList.remove("on");document.body.style.overflow="";return}
    var st=history.state,i=(st&&typeof st.pg==="number")?st.pg:0;
    if(i!==lastIdx&&PAGES[i]){syncing=true;lastIdx=i;PAGES[i].scrollIntoView();setTimeout(function(){syncing=false},800)}
  });
  /* copy protection */
  ["copy","cut","contextmenu","dragstart"].forEach(function(ev){document.addEventListener(ev,function(e){if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault()})});
  document.addEventListener("keydown",function(e){
    var k=(e.key||"").toLowerCase();
    if((e.ctrlKey||e.metaKey)&&(k==="c"||k==="x"||k==="u"||k==="s"||k==="p"||k==="a")){var t=e.target;if(t&&/INPUT|TEXTAREA/.test(t.tagName))return;e.preventDefault()}
    if(e.key==="PrintScreen")e.preventDefault();
  });
  $("#yr").textContent=new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded",boot);
})();
