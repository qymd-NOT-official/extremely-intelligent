"use strict";

// 普通窗口用 show，发布确认、读档等仍由原生模态框接管焦点。
const deskWindows = ["lab","phone","model","shop","board","finance","tasting","ops","plugins","fleet","awards"];
const singleWindow=matchMedia("(max-width: 900px)");
let frontWindow=null, layer=1;
function menuVisible(open) {
  ui("programs").hidden=!open;
  ui("menu").setAttribute("aria-expanded",String(open));
}
function focusWindow(dlg) {
  if (!dlg.open) return;
  if (singleWindow.matches) {
    for (const id of deskWindows) {
      const other=ui(id);
      if (other.open && other!==dlg) other.close();
    }
  }
  if (frontWindow!==dlg) {
    frontWindow=dlg;
    dlg.style.zIndex=String(++layer);
  }
  for (const btn of ui("tasks").children) {
    btn.setAttribute("aria-pressed",String(btn.dataset.task===dlg.id));
  }
}
function taskFor(dlg) {
  const key="task-"+dlg.id;
  if (ui(key)) return;
  const title=dlg.querySelector("h2"), btn=document.createElement("button");
  btn.id=key;
  btn.dataset.task=dlg.id;
  btn.title=Array.from(title.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim();
  btn.setAttribute("aria-label",btn.title);
  btn.append(title.querySelector("i").cloneNode(true),Object.assign(document.createElement("span"),{textContent:btn.title}));
  btn.onclick=()=>{
    if (dlg.open && frontWindow===dlg) minimize(dlg);
    else openWindow(dlg.id);
  };
  ui("tasks").append(btn);
}
function minimize(dlg) {
  dlg.dataset.minimized="1";
  dlg.close();
}
function openWindow(id,preview=false) {
  const dlg=ui(id);
  menuVisible(false);
  if (!deskWindows.includes(id)) {
    if (id==="saves") ui("save-summary").textContent=S.modelName+" · 已发布 "+S.versions.length+" 版 · 敲键盘 "+S.totalClicks+" 次";
    if (id==="bench") openBench(S.selVersion);
    dlg.showModal();dlg.scrollTop=0;
    return;
  }
  const resumed=dlg.dataset.minimized;
  delete dlg.dataset.minimized;
  if (id==="awards") ui("award-count").classList.remove("new");
  if (id==="phone" && !dlg.open && !resumed) openPhone(preview);
  if (id==="phone" && !preview) acknowledgePhone();
  if (id==="fleet") {delete ui("fleet-list").dataset.state;renderFleet()}
  if (id==="plugins") renderPlugins();
  if (id==="ops") renderOps();
  taskFor(dlg);
  if (!dlg.open) {
    dlg.show();
    if (!resumed) dlg.scrollTop=0;
  }
  focusWindow(dlg);
  if (id==="lab") {
    renderLog();
    if (document.activeElement===dlg.querySelector("h2 button")) document.activeElement.blur();
  }
}
function wireWindow(dlg) {
  dlg.classList.add("desk-window");
  const bar=dlg.querySelector("h2"),btn=document.createElement("button");
  btn.textContent="−";
  btn.setAttribute("aria-label","最小化");
  btn.onclick=()=>minimize(dlg);
  bar.querySelector("[data-close]").before(btn);
  dlg.addEventListener("pointerdown",()=>focusWindow(dlg));
  dlg.addEventListener("focusin",()=>focusWindow(dlg));
  dlg.addEventListener("close",()=>{
    if (dlg.open) return;
    if (!dlg.dataset.minimized && !["lab","phone"].includes(dlg.id)) ui("task-"+dlg.id)?.remove();
    if (frontWindow!==dlg) return;
    frontWindow=null;
    const next=deskWindows.map(ui).filter(el=>el.open).sort((a,b)=>+b.style.zIndex - +a.style.zIndex)[0];
    if (next) focusWindow(next);
    else if (singleWindow.matches && dlg.id!=="lab" && !dlg.dataset.minimized) openWindow("lab");
    else for (const b of ui("tasks").children) b.setAttribute("aria-pressed","false");
  });
  bar.onpointerdown=e=>{
    if (singleWindow.matches || e.button!==0 || e.target.closest("button")) return;
    const box=dlg.getBoundingClientRect(),dx=e.clientX-box.left,dy=e.clientY-box.top;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove=p=>{
      dlg.style.transform="none";
      dlg.style.left=Math.max(0,Math.min(innerWidth-dlg.offsetWidth,p.clientX-dx))+"px";
      dlg.style.top=Math.max(0,Math.min(ui("taskbar").offsetTop-dlg.offsetHeight,p.clientY-dy))+"px";
    };
    bar.onlostpointercapture=()=>bar.onpointermove=null;
  };
}
function initDesktop() {
  wallpaper();
  ui("phone").addEventListener("pointerdown",acknowledgePhone);
  const bounds=new ResizeObserver(entries=>{
    for(const {target:dlg} of entries) {
      if (!dlg.open || !dlg.style.top) continue;
      const limit=Math.max(0,ui("taskbar").offsetTop-dlg.offsetHeight);
      if(parseFloat(dlg.style.top)>limit) dlg.style.top=limit+"px";
    }
  });
  for(const dlg of deskWindows.map(ui)) {wireWindow(dlg);bounds.observe(dlg)}
  for(const b of document.querySelectorAll("[data-open]")) b.onclick=()=>{
    openWindow(b.dataset.open);
    if (b.id==="headline") {openPhone();revealHeadline()}
  };
  ui("menu").onclick=()=>menuVisible(ui("programs").hidden);
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#menu,#programs"))menuVisible(false)});
  document.addEventListener("keydown",e=>{
    if (e.key!=="Escape" || document.querySelector("dialog:modal") || e.isComposing) return;
    if (!ui("programs").hidden) menuVisible(false);
    else if (frontWindow?.open) frontWindow.close();
  });
  function clock() {ui("clock").textContent=new Date().toTimeString().slice(0,5)}
  clock();setInterval(clock,10000);
  window.addEventListener("resize",()=>{
    wallpaper();
    for(const dlg of deskWindows.map(ui)) {
      for(const prop of ["top","left","transform"])dlg.style.removeProperty(prop);
    }
    if(frontWindow?.open)focusWindow(frontWindow);
  });
  taskFor(ui("lab"));taskFor(ui("phone"));
  if(!singleWindow.matches)openWindow("phone",true);
  openWindow("lab");
  document.activeElement.blur();
}

function wallpaper(){
const W=ui('wall'), g=W.getContext('2d');
const w=W.width=Math.ceil(innerWidth/3),h=W.height=Math.ceil(innerHeight/3);
let seed=49;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))};
let grad=g.createLinearGradient(0,0,0,h);['#a8cff4','#bddffa','#d4ebfe','#e3e5ff','#ffedd2','#fff2d7'].forEach((c,k)=>grad.addColorStop(k/5,c));r(0,0,w,h,grad);
for(let j=0;j<w*.65;j++){let x=rand()*w,y=rand()*h*.63;r(x,y,1,1,j%3?'#e7faff':'#fffed9');if(j%19===0){r(x-1,y,3,1,'#fffceb');r(x,y-2,1,5,'#fffceb')}}
for(let j=0;j<8;j++){let x=rand()*w,y=rand()*h*.44;for(let i=0;i<20;i++)r(x+i,y-i*.42,2,1,'rgba(246,252,255,'+(1-i/20)+')');r(x-1,y,2,1,'#fff')}
let mx=w*.83,my=h*(innerWidth<851 ? .18 : .069);
const glow=g.createRadialGradient(mx,my,1,mx,my,38);glow.addColorStop(0,'#ffeda668');glow.addColorStop(1,'#f7831800');r(mx-39,my-39,78,78,glow);
for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++)if(x*x+y*y<144)r(mx+x,my+y,1,1,y>4?'#ffe7a3':'#fff5ca');
for(let i=0;i<20;i++){r(mx+i-28,my+10-i*.17,1,1,'#e6f3ff');r(mx+i+8,my+6-i*.17,1,1,'#e6f3ff')}
for(let j=0;j<54;j++){let x=rand()*w-32,y=rand()*h*.55+h*.18;for(let i=0;i<5;i++)r(x+rand()*24,y+rand()*5,6+rand()*29,1,'#ffffff62')}
for(let l=0;l<4;l++)for(let x=-3;x<w;){
 let a=10+Math.floor(rand()*18),b=Math.floor(h*(.27+rand()*.2-.075*l)),y=h-b,c=['#cfdbf9','#bfceef','#b0c5e8','#a3badf'][l];
 r(x,y,a,b,c);r(x+2,y-3,a*.52,3,c);r(x,y,a,1,'#e1ebff');r(x,y,2,b,'#e5faff55');
 if(rand()<.33){r(x+3,y-16,1,15,c);r(x+3,y-17,1,1,'#fff3c3')}
 for(let i=3;i<a-2;i+=4)for(let j=y+4;j<h;j+=4)if(rand()<.6)r(x+i,j,2,2,rand()<.26?'#fff0c6':['#e0eaff','#dbe4fd','#c8dff6','#c7dcf8'][l]);
 if(l===2&&rand()<.48){let neon=rand()<.5?'#d4f5fc':'#ffedc2';r(x+2,y+2,6,18,neon);r(x+3,y+3,4,16,c);for(let q=0;q<6;q++)r(x+4,y+5+q*2,1+rand(),1,neon)}
 x+=a+Math.floor(rand()*3)
}
for(let x=0;x<w;x++){let y=h*.86+10*Math.sin(x/42);r(x,y,1,1,'#93abd3');r(x,y+3,1,1,'#93abd3')}
for(let x of [w*.12,w*.96]){r(x,h*.71,2,h,'#8fa8d1');r(x-6,h*.74,15,2,'#8fa8d1');r(x-5,h*.77,13,1,'#8fa8d1');for(let j of [-5,6])r(x+j,h*.727,2,4,'#8fa8d1')}
}
