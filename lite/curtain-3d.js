(function(){
"use strict";
var fig=document.getElementById("stuFig");if(!fig)return;
var F3=document.getElementById("stuF3"),TT=document.getElementById("stuTT");
var worn={},tab="",cache={},vis=true,dragOff=0,drag=null,loaded=false;
var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
var LAB={coat:"معاطف",top:"توبات",dress:"فساتين",bottom:"بناطيل وجيبات",shoes:"شوزات",bag:"شنط"},ORD=["coat","dress","top","bottom","shoes","bag"];
var GEO={
 coat:{p:["M84 96Q120 84 156 96L166 130L170 250L182 414Q120 430 58 414L70 250L74 130Z","M84 96L66 108Q48 190 52 292L76 294Q78 200 98 132Z","M156 96L174 108Q192 190 188 292L164 294Q162 200 142 132Z"],bb:[52,84,136,346],reg:[.3,.26,.4,.38],l:["M120 96L120 414","M96 92L120 132L144 92","M64 200L176 200","M64 212L176 212"],dk:["M64 198L176 198L176 212L64 212Z"]},
 top:{p:["M82 98Q120 84 158 98L152 140L150 244L90 244L88 140Z","M82 98L62 112L58 162L82 164L90 132Z","M158 98L178 112L182 162L158 164L150 132Z"],bb:[58,84,124,160],reg:[.3,.26,.4,.38],l:["M104 98Q120 118 136 98"],dk:[]},
 dress:{p:["M82 98Q120 84 158 98L152 140L146 214L188 472Q120 488 52 472L94 214L88 140Z","M82 98L64 112L60 160L84 162L90 132Z","M158 98L176 112L180 160L156 162L150 132Z"],bb:[52,84,136,404],reg:[.3,.26,.4,.38],l:["M104 98Q120 118 136 98","M94 214L146 214"],dk:[]},
 bottom:{p:["M90 238L150 238L158 522L126 522L120 332L114 522L82 522Z"],bb:[82,238,76,284],reg:[.33,.5,.34,.3],l:["M120 238L120 332","M90 252L150 252"],dk:["M90 238L150 238L150 254L90 254Z"]},
 shoes:{p:["M90 424L116 424L115 520L122 536L122 550L82 550L84 536L91 520Z","M150 424L124 424L125 520L118 536L118 550L158 550L156 536L149 520Z"],bb:[82,424,76,126],reg:[.1,.3,.45,.6],l:[],dk:["M82 540L122 540L122 550L82 550Z","M118 540L158 540L158 550L118 550Z"]},
 bag:{p:["M30 262Q30 252 40 252L74 252Q84 252 84 262L84 300Q84 310 74 310L40 310Q30 310 30 300Z"],bb:[30,252,54,58],reg:[.3,.3,.4,.4],l:["M42 252Q57 222 72 252"],dk:[]}
};
function slotOf(p){var n=String(p.name||""),k;try{k=kindOf(p)}catch(e){k=""}
 if(k==="shoes"||/شوز|بوت|حذاء|ugs|half/i.test(n))return "shoes";
 if(k==="bag"||/شنط/.test(n))return "bag";
 if(/فستان|دريس|جامبسوت/.test(n))return "dress";
 if(/كوت|ترانش|جاكت|معطف|بالطو|بليزر|جيليه/.test(n)||k==="outer")return "coat";
 if(k==="bottom"||/بنطلون|بنطال|جينز|جيبة/.test(n))return "bottom";
 return "top"}
function list(){var o={};Object.keys(S.products).forEach(function(k){var p=S.products[k];if(!p||p.hidden||p.badge==="out"||money(p.price)==null)return;p.id=k;var s=slotOf(p);(o[s]=o[s]||[]).push(p)});return o}
function withImg(id,cb){if(IMG[id]!==undefined){cb(IMG[id]);return}if(!db){cb("");return}db.ref("yobe/img/"+id).once("value").then(function(sn){IMG[id]=sn.val()||"";cb(IMG[id])}).catch(function(){cb("")})}
function sample(src,slot,cb){
 var key=src.slice(-64)+slot;if(cache[key]){cb(cache[key]);return}
 if(!src){cb({src:"",rgb:[140,28,38],iw:1,ih:1});return}
 var im=new Image();im.onload=function(){var iw=im.naturalWidth||1,ih=im.naturalHeight||1,rgb=[140,28,38];
  try{var c=document.createElement("canvas");c.width=40;c.height=50;var x=c.getContext("2d");x.drawImage(im,0,0,40,50);
   var g=GEO[slot].reg,x0=Math.floor(g[0]*40),y0=Math.floor(g[1]*50),w=Math.max(2,Math.floor(g[2]*40)),h=Math.max(2,Math.floor(g[3]*50));
   if(slot==="shoes"){x0=4;y0=15;w=18;h=30}
   var d=x.getImageData(x0,y0,w,h).data,px=[];for(var i=0;i<d.length;i+=4)px.push([d[i],d[i+1],d[i+2]]);
   if(slot==="shoes"){px.sort(function(a,b){return (a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])});px=px.slice(0,Math.max(3,Math.floor(px.length*.35)));rgb=[0,1,2].map(function(k){return Math.round(px.reduce(function(a,p){return a+p[k]},0)/px.length)})}
   else{rgb=[0,1,2].map(function(k){var v=px.map(function(p){return p[k]}).sort(function(a,b){return a-b});return v[Math.floor(v.length/2)]})}
  }catch(e){}
  var t={src:src,rgb:rgb,iw:iw,ih:ih};cache[key]=t;cb(t)};
 im.onerror=function(){cb({src:"",rgb:[140,28,38],iw:1,ih:1})};im.src=src}
function garment(slot,t){var g=GEO[slot],c=t.rgb,base="rgb("+c.join(",")+")",dk="rgb("+c.map(function(v){return Math.round(v*.55)}).join(",")+")",id="cp_"+slot;
 var s="<defs><clipPath id='"+id+"'>"+g.p.map(function(d){return "<path d='"+d+"'/>"}).join("")+"</clipPath></defs><g clip-path='url(#"+id+")'><rect x='0' y='0' width='240' height='560' fill='"+base+"'/>";
 if(t.src){var bb=g.bb,rg=g.reg,w=Math.max(bb[2]/rg[2],bb[3]/(rg[3]*t.ih/t.iw)),h=w*t.ih/t.iw,x=bb[0]+bb[2]/2-(rg[0]+rg[2]/2)*w,y=bb[1]+bb[3]/2-(rg[1]+rg[3]/2)*h;
  s+="<image href='"+t.src+"' x='"+x.toFixed(1)+"' y='"+y.toFixed(1)+"' width='"+w.toFixed(1)+"' height='"+h.toFixed(1)+"' preserveAspectRatio='none' opacity='.30' filter='url(#blr)'/>"}
 s+="<rect x='0' y='0' width='240' height='560' fill='"+base+"' opacity='.42'/><rect x='0' y='0' width='240' height='560' fill='url(#shd)'/>"+g.dk.map(function(d){return "<path d='"+d+"' fill='rgba(0,0,0,.22)'/>"}).join("")+"</g>";
 s+=g.p.map(function(d){return "<path d='"+d+"' fill='none' stroke='"+dk+"' stroke-width='1.6' stroke-linejoin='round'/>"}).join("")+g.l.map(function(d){return "<path d='"+d+"' fill='none' stroke='"+dk+"' stroke-width='1.3' stroke-opacity='.75' stroke-linecap='round'/>"}).join("");
 return s}
function drawSlot(slot){var el=document.getElementById("g_"+slot);if(!el)return;var w=worn[slot];if(!w){el.innerHTML="";el.classList.remove("drop");return}
 var key=colorImg(w.id,w.ci);withImg(key,function(src0){if(!src0&&w.ci>0)return withImg(w.id,function(s2){fin(s2)});fin(src0)});
 function fin(src){sample(src,slot,function(t){if(worn[slot]!==w)return;el.innerHTML=garment(slot,t);el.classList.remove("drop");void el.getBoundingClientRect();el.classList.add("drop")})}}
function toggle(p){var s=slotOf(p),w=worn[s];
 if(w&&w.id===p.id){delete worn[s];drawSlot(s)}
 else{worn[s]={id:p.id,ci:0};if(s==="dress"){["top","bottom"].forEach(function(k){delete worn[k];drawSlot(k)})}if(s==="top"||s==="bottom"){if(worn.dress){delete worn.dress;drawSlot("dress")}}drawSlot(s)}
 ui()}
function ui(){var L=list(),slots=ORD.filter(function(k){return L[k]&&L[k].length});if(!slots.length)return;
 if(slots.indexOf(tab)<0)tab=slots[0];
 var T=document.getElementById("stuTabs");T.innerHTML=slots.map(function(k){return "<button type='button' data-t='"+k+"' class='"+(k===tab?"on":"")+"'>"+LAB[k]+" ("+L[k].length+")</button>"}).join("");
 $$("#stuTabs button").forEach(function(b){b.onclick=function(){tab=b.dataset.t;ui()}});
 var ls=document.getElementById("stuList");ls.innerHTML=L[tab].map(function(p){var on=worn[tab]&&worn[tab].id===p.id;return "<div class='sc"+(on?" on":"")+"' data-id='"+esc(p.id)+"' role='button'><div class='th' data-img='"+esc(p.id)+"'></div><span class='tk'>"+(on?"✓":"+")+"</span><div class='nm'>"+esc(p.name)+"</div><div class='pr'>"+money(p.price)+" جنيه</div></div>"}).join("");
 $$("#stuList .sc").forEach(function(c){c.onclick=function(){toggle(S.products[c.dataset.id])};loadImg(c.dataset.id,c.querySelector(".th"))});
 var ks=Object.keys(worn),W=document.getElementById("stuWorn"),tot=0;
 W.innerHTML=ks.length?ks.map(function(k){var w=worn[k],p=S.products[w.id],zs=colorSizes(p,w.ci),cs=p.colors||[];tot+=money(p.price);
  return "<div class='ci'><div class='t'><b>"+esc(p.name)+"</b><span>"+money(p.price)+" جنيه</span></div>"+(cs.length>1?"<select data-k='"+k+"' data-w='c'>"+cs.map(function(c,i){return "<option value='"+i+"'"+(i===w.ci?" selected":"")+">"+esc(c)+"</option>"}).join("")+"</select>":"")+(zs.length?"<select data-k='"+k+"' data-w='z'>"+zs.map(function(z){return "<option"+(w.z===z?" selected":"")+">"+esc(z)+"</option>"}).join("")+"</select>":"")+"<button type='button' class='x2' data-k='"+k+"' aria-label='شيلي'>×</button></div>"}).join(""):"<div class='stu-empty'>لسه العروسة من غير لبس. اختاري قطعة من فوق.</div>";
 $$("#stuWorn .x2").forEach(function(b){b.onclick=function(){delete worn[b.dataset.k];drawSlot(b.dataset.k);ui()}});
 $$("#stuWorn select").forEach(function(sl){sl.onchange=function(){var w=worn[sl.dataset.k];if(!w)return;if(sl.dataset.w==="c"){w.ci=+sl.value;w.z="";drawSlot(sl.dataset.k);ui()}else w.z=sl.value}});
 var T2=document.getElementById("stuTot"),dc=Math.round(tot*FT.outfit.disc/100);
 T2.innerHTML=ks.length?"<div class='tot' style='font-size:15px;gap:10px;flex-wrap:wrap'><span>الطقم كله ("+ks.length+" قطعة)</span><span style='display:flex;gap:10px;align-items:baseline'>"+(FT.outfit.disc&&ks.length>1?"<s style='color:var(--mut);font-size:13px'>"+tot+"</s>":"")+"<b>"+(ks.length>1?tot-dc:tot)+" جنيه</b></span></div>"+(FT.outfit.disc&&ks.length>1?"<div class='note'>خصم "+FT.outfit.disc+"% على الطقم لما تطلبي القطع مع بعض.</div>":""):"";
 document.getElementById("stuAdd").hidden=!ks.length;document.getElementById("stuClr").hidden=!ks.length}
document.getElementById("stuClr").onclick=function(){Object.keys(worn).forEach(function(k){delete worn[k];drawSlot(k)});ui()};
document.getElementById("stuAdd").onclick=function(){var ks=Object.keys(worn);if(!ks.length)return;var s0=sel;
 ks.forEach(function(k){var w=worn[k],p=S.products[w.id];p.id=w.id;var zs=colorSizes(p,w.ci),cs=p.colors||[];sel={id:w.id,size:w.z||zs[0]||"",color:cs[w.ci]||cs[0]||"",qty:1};addCart(p,true)});
 sel=s0;toast("اتضاف الطقم للسلة");openCart()};
/* motion: sway + turntable + drag */
fig.addEventListener("pointerdown",function(e){drag={x:e.clientX,o:dragOff}},{passive:true});
window.addEventListener("pointermove",function(e){if(drag)dragOff=Math.max(-70,Math.min(70,drag.o+(e.clientX-drag.x)*.5))},{passive:true});
window.addEventListener("pointerup",function(){drag=null},{passive:true});window.addEventListener("pointercancel",function(){drag=null},{passive:true});
if("IntersectionObserver" in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting},{threshold:0}).observe(fig);
var last=0;function loop(t){requestAnimationFrame(loop);if(document.hidden||!vis)return;if(t-last<30)return;last=t;
 if(!drag)dragOff*=.96;var sway=RM?0:Math.sin(t/1700)*13;
 F3.style.transform="scale(.8) rotateY("+(sway+dragOff).toFixed(1)+"deg)";
 TT.style.transform="rotateX(76deg) rotateZ("+(RM?0:(t*.025+dragOff*2)).toFixed(1)+"deg)"}
requestAnimationFrame(loop);
var _ar2=applyRemote;applyRemote=function(){var r=_ar2.apply(this,arguments);loaded=true;try{ui()}catch(e){}return r};
})();

(function(){
"use strict";
var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
var LOW=((navigator.hardwareConcurrency||4)<=3||(navigator.deviceMemory||4)<=2)&&location.search.indexOf("gl=1")<0;
var st=document.getElementById("stage3d"),ring=document.getElementById("ring"),cv=document.getElementById("gl3d");
var ang=0,vel=0,drag=null,visible=true,items=[],N=0,R=140,ringKey="",loaded=false,last=0,tapId=null;
function $q(s,r){return (r||document).querySelector(s)}
/* ---- ring ---- */
function buildRing(){
 if(!ring||!loaded)return;
 var ps=Object.keys(S.products).map(function(k){var p=S.products[k];p.id=k;return p}).filter(function(p){return p&&!p.hidden&&p.badge!=="out"&&money(p.price)!=null}).slice(0,6);
 if(!ps.length)return;
 var key=ps.map(function(p){return p.id}).join(",");if(key===ringKey)return;ringKey=key;
 var list=ps.slice();while(list.length<5)list=list.concat(ps);N=list.length;
 R=Math.round(62/Math.tan(Math.PI/N))+18;
 ring.innerHTML=list.map(function(p,i){return "<div class='it' data-id='"+esc(p.id)+"' style='transform:rotateY("+(i*360/N)+"deg) translateZ("+R+"px)'><b>"+esc(p.name)+"</b></div>"}).join("");
 items=[].slice.call(ring.children);
 items.forEach(function(el){loadImg(el.dataset.id,el)});
 paint()}
function paint(){
 ring.style.transform="translateZ(-"+R+"px) rotateX(-9deg) rotateY("+ang+"deg)";
 for(var i=0;i<items.length;i++){var a=(i*360/N+ang)*Math.PI/180,f=(Math.cos(a)+1)/2;items[i].style.opacity=(.5+.5*f).toFixed(2);items[i].style.pointerEvents=f<.35?"none":"auto"}}
if(st){
 st.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY,lx:e.clientX,moved:false,t:e.target.closest(".it")};vel=0},{passive:true});
 window.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.lx;if(Math.abs(e.clientX-drag.x)>6)drag.moved=true;ang+=dx*.5;vel=dx*.5;drag.lx=e.clientX;paint()},{passive:true});
 var up=function(){if(!drag)return;var d=drag;drag=null;if(!d.moved&&d.t&&d.t.dataset.id){openProd(d.t.dataset.id)}};
 window.addEventListener("pointerup",up,{passive:true});window.addEventListener("pointercancel",function(){drag=null},{passive:true});
 if("IntersectionObserver" in window){new IntersectionObserver(function(en){visible=en[0].isIntersecting},{threshold:0}).observe(st)}
}
/* ---- WebGL torus (no libraries) ---- */
var gl=null,prog,uR,uS,nIdx=0,okGL=false;
function initGL(){
 if(!cv||LOW){fail();return}
 try{gl=cv.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power",premultipliedAlpha:true})}catch(e){gl=null}
 if(!gl){fail();return}
 function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw 1;return s}
 try{
  prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,"attribute vec3 aP;attribute vec3 aN;uniform mat3 uR;uniform vec2 uS;varying vec3 vN;void main(){vec3 p=uR*aP;vN=uR*aN;gl_Position=vec4(p.x*uS.x,p.y*uS.y,-p.z*.3,1.0+p.z*.25);}"));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 vN;void main(){vec3 n=normalize(vN);vec3 L=normalize(vec3(-.4,.6,.7));float d=max(dot(n,L),0.);float s=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),28.);float f=pow(1.-max(n.z,0.),2.);vec3 c=mix(vec3(.50,.03,.07),vec3(.93,.16,.19),d)+s*.55+f*.18;gl_FragColor=vec4(c,1.);}"));
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw 1;gl.useProgram(prog);
 }catch(e){fail();return}
 var SEG=40,TUB=18,Rr=.76,r=.15,pos=[],idx=[];
 for(var i=0;i<=SEG;i++){var u=i/SEG*Math.PI*2,cu=Math.cos(u),su=Math.sin(u);
  for(var j=0;j<=TUB;j++){var v=j/TUB*Math.PI*2,cv2=Math.cos(v),sv=Math.sin(v);
   pos.push((Rr+r*cv2)*cu,(Rr+r*cv2)*su,r*sv, cv2*cu,cv2*su,sv)}}
 for(i=0;i<SEG;i++)for(j=0;j<TUB;j++){var a=i*(TUB+1)+j,b=a+TUB+1;idx.push(a,b,a+1,b,b+1,a+1)}
 nIdx=idx.length;
 var vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pos),gl.STATIC_DRAW);
 var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 var aP=gl.getAttribLocation(prog,"aP"),aN=gl.getAttribLocation(prog,"aN");
 gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(aN);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,24,12);
 uR=gl.getUniformLocation(prog,"uR");uS=gl.getUniformLocation(prog,"uS");
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);okGL=true;
 cv.addEventListener("webglcontextlost",function(e){e.preventDefault();okGL=false;fail()});
}
function fail(){okGL=false;if(st)st.classList.add("nogl")}
function size(){if(!cv)return false;var d=Math.min(window.devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(!w||!h)return false;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return true}
function draw(t){
 if(!okGL||!size())return;
 gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 var yaw=t*.0006+ang*.012,pit=1.05+.18*Math.sin(t*.0005),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 /* R = Rx(pit) * Rz(yaw) (column-major) */
 var m=new Float32Array([cy,cp*sy,sp*sy, -sy,cp*cy,sp*cy, 0,-sp,cp]);
 gl.uniformMatrix3fv(uR,false,m);
 var asp=cv.width/cv.height,k=.52;gl.uniform2f(uS,asp>1?k/asp:k,asp>1?k:k*asp);
 gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0)}
/* ---- loop ---- */
function frame(t){
 requestAnimationFrame(frame);
 if(document.hidden||!visible)return;
 if(t-last<28)return;var dt=Math.min(t-last,60);last=t;
 if(!drag){if(Math.abs(vel)>.02){ang+=vel;vel*=.94}else if(!RM){ang+=dt*.012}}
 if(ring&&items.length)paint();
 draw(t)}
/* ---- scroll-driven 3D cards ---- */
var pend=false;
function tiltCards(){
 pend=false;if(RM)return;var vh=innerHeight,vw=innerWidth;
 var cs=document.querySelectorAll(".card");
 for(var i=0;i<cs.length;i++){var c=cs[i],r=c.getBoundingClientRect();if(r.bottom<-60||r.top>vh+60||r.right<-60||r.left>vw+60)continue;
  var cy=(r.top+r.height/2)/vh-.5,cx=(r.left+r.width/2)/vw-.5;
  c.style.setProperty("--rx",(cy*-13).toFixed(1)+"deg");c.style.setProperty("--ry",(cx*-26).toFixed(1)+"deg")}}
function req(){if(!pend){pend=true;requestAnimationFrame(tiltCards)}}
window.addEventListener("scroll",req,{passive:true});window.addEventListener("resize",req,{passive:true});
document.addEventListener("scroll",req,{passive:true,capture:true});
setInterval(function(){if(!document.hidden)req()},1200);
/* ---- product photo: drag to turn in 3D ---- */
var sh=document.getElementById("shP"),pd=null,moved=false;
if(sh){
 sh.addEventListener("pointerdown",function(e){var ph=e.target.closest&&e.target.closest(".ph.big");if(!ph||e.target.closest("button"))return;pd={ph:ph,x:e.clientX,y:e.clientY};moved=false;ph.style.transition="none"},{passive:true});
 window.addEventListener("pointermove",function(e){if(!pd)return;var dx=e.clientX-pd.x,dy=e.clientY-pd.y;if(Math.abs(dx)>6||Math.abs(dy)>6)moved=true;if(!moved)return;var ry=Math.max(-34,Math.min(34,dx*.4)),rx=Math.max(-14,Math.min(14,-dy*.2));pd.ph.style.transform="perspective(800px) rotateY("+ry+"deg) rotateX("+rx+"deg)"},{passive:true});
 var rel=function(){if(!pd)return;var p=pd.ph;pd=null;p.style.transition="transform .55s cubic-bezier(.2,.8,.2,1)";p.style.transform="";if(moved)setTimeout(function(){moved=false},60)};
 window.addEventListener("pointerup",rel,{passive:true});window.addEventListener("pointercancel",rel,{passive:true});
 sh.addEventListener("click",function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false}},true)}
/* ---- hook into data loads ---- */
var _ar=applyRemote;
applyRemote=function(){var r=_ar.apply(this,arguments);loaded=true;try{buildRing()}catch(e){}req();return r};
initGL();requestAnimationFrame(frame);
setTimeout(req,600);
})();
/* ---- premium layer: cursor, magnetic buttons, parallax, reveal ---- */
(function(){
"use strict";
var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
var fine=false;try{fine=matchMedia("(hover:hover) and (pointer:fine)").matches}catch(e){}
if(fine&&!RM){
 var c=document.createElement("div");c.className="cursor";document.body.appendChild(c);
 var cx=0,cy=0,tx=0,ty=0;
 addEventListener("pointermove",function(e){tx=e.clientX;ty=e.clientY;c.classList.add("on")},{passive:true});
 (function loop(){requestAnimationFrame(loop);cx+=(tx-cx)*.25;cy+=(ty-cy)*.25;c.style.transform="translate3d("+(cx-13)+"px,"+(cy-13)+"px,0)"})();
 document.addEventListener("pointerover",function(e){var t=e.target.closest&&e.target.closest("a,button,.card,.sc,.opt");c.classList.toggle("big",!!t)},{passive:true});
 document.addEventListener("pointermove",function(e){
  var b=e.target.closest&&e.target.closest(".btn,.ib");if(!b)return;var r=b.getBoundingClientRect();
  b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.12).toFixed(1)+"px,"+((e.clientY-r.top-r.height/2)*.16).toFixed(1)+"px)";
 },{passive:true});
 document.addEventListener("pointerout",function(e){var b=e.target.closest&&e.target.closest(".btn,.ib");if(b)b.style.transform=""},{passive:true});
}
var stage=document.getElementById("stage3d");
var blobs=document.querySelectorAll(".hero .blob");
var mx=0,my=0,px=0,py=0;
if(stage&&!RM){
 if(fine)addEventListener("pointermove",function(e){mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2},{passive:true});
 (function pl(){requestAnimationFrame(pl);px+=(mx-px)*.06;py+=(my-py)*.06;
  var sy=Math.min(scrollY,900)*.1;
  stage.style.transform="translate3d("+(px*14).toFixed(1)+"px,"+(py*10-sy).toFixed(1)+"px,0)";
  for(var i=0;i<blobs.length;i++)blobs[i].style.transform="translate3d("+(px*(18+i*10)).toFixed(1)+"px,"+(py*(14+i*8)).toFixed(1)+"px,0)";
 })();
}
if("IntersectionObserver" in window&&!RM){
 var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.06});
 document.querySelectorAll(".blk,.trust,.studio,.mq").forEach(function(el){el.classList.add("rev");io.observe(el)});
}
})();
