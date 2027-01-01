// 只保存指引开关。实际进度从存档推断，不替玩家购买、发布或签约。
function nextLesson() {
  if (S.flags.firstOrder || S.jobs.length)
    return [6,"第一份合同，签了！","恭喜成为老板。现在，去看看电表转得有多快。","看账本",".ledger"];
  const pages=uniqueReadPages(S.reads);
  const need=(S.cards?0:cardPrice())+(S.inventory.length?0:corpusPrice("tieba","loose"));
  const left=Math.ceil(need-S.money);
  if (need && left>0)
    return [1,S.totalClicks ? "启动资金还差 "+left+" 块" : "早上好，未来的科技企业家！",
      "点仓鼠或敲键盘赚 1 块。"+(!S.cards&&!S.inventory.length?"显卡 20 块，教材 5 块。":"再攒一点就能开训。"),"去打工","#keyboard"];
  if (need)
    return [2,"给仓鼠配台电脑",shoppingTip(),"逛商店",'nav [data-open="shop"]'];
  if (training)
    return [3,"仓鼠正在读书 · 已读 "+pages+" 页新内容",pages<6?"想去怪核电台，读过 1～5 页就停训。也可以等它读完。":"去试吃台问它一句。训练读完后，显卡就能腾出来接单了。",pages?"去试吃":"看进度",pages?"#prompt":"#btn-train"];
  if (!pages)
    return [3,"开机，开始训练","点「开始训练」。读过一页就能去试吃台，看看教材有没有毒。","去训练","#btn-train"];
  const eligible=v=>ORDERS.find(o=>orderCheck(o,v));
  const fits=S.versions.filter(eligible);
  const pick=fits.find(v=>v.no===S.selVersion && tierOf(v).cards<=idleCards()) || [...fits].reverse().find(v=>tierOf(v).cards<=idleCards()) || fits.at(-1);
  if (pick) {
    const missing=tierOf(pick).cards-idleCards();
    if (missing>0) return publicOnline()
      ? [5,"卡都去哪了？","公共服务正在占卡。去版本管理下架服务可释放显卡，也可以另买 "+missing+" 张。","版本管理",'[data-open="fleet"]']
      : [5,"合同还差 "+missing+" 张显卡","去商店补卡，或在订单大厅换个更小的版本。","逛商店",'nav [data-open="shop"]'];
    return [5,"签下第一份合同","在订单大厅选 v"+pick.no+"，试试「"+eligible(pick).name+"」。甲方已看过简历。","去接单",'nav [data-open="board"]'];
  }
  const match=eligible({reads:S.reads,align:S.align,...snapshotFeatures(S.reads)});
  if (S.versions.length && !match)
    return [3,"暂时没有合适的岗位","继续用现有教材训练到平均阅读 8 遍，再发布新版。节奏游戏公司就爱复读机。","去训练","#btn-train"];
  return [4,"给仓鼠开场发布会",(match?"「"+match.name+"」愿意收它。":"试吃台可以先问一句。")+"选闭源和「即将推出」，留卡接单。","去发布","#btn-publish"];
}
function shoppingTip() {
  if (!S.cards && !S.inventory.length) return "先买二手显卡，再到「常逛」买一包贴吧散装。教材直通多人游戏工作室。";
  if (!S.cards) return "教材有了，再买一张二手显卡。";
  if (!S.inventory.length) return "在「常逛」买一包贴吧散装。第一份工作需要一点攻击性。";
  return "设备和教材已齐。关掉商店，回终端点「开始训练」。";
}
function renderGuide() {
  const on=S.guide===true;
  ui("guide-toggle").textContent=on?"收起新手指引":"开启随行指引";
  ui("guide").hidden=!on;
  for (const id of ["shop","board","launch"]) ui(id+"-coach").hidden=!on;
  if (!on) return;
  const [step,title,tip,label,target]=nextLesson();
  const set=(id,text)=>{if(ui(id).textContent!==text)ui(id).textContent=text;};
  set("day",step===6?"毕业啦":"入职 "+step+"/5");
  if (ui("steps").dataset.step!==String(step)) {
    ui("steps").dataset.step=step;
    ui("steps").innerHTML=Array.from({length:5},(_,i)=>i<step?"<b></b>":"<i></i>").join("");
  }
  set("goal",title);set("tip",tip);set("next",label);
  ui("next").dataset.target=target;
  set("shop-coach",step<=2 || (step===3 && !totalReads(S.reads))?shoppingTip():step===5?tip:"散装便宜但有重复页。精选贵，十页都是新内容。");
  set("launch-coach","第一份合同可以不跑分。闭源选「即将推出」，把显卡留给甲方。");
  set("board-coach",step===5?tip:step===6?"签约成功！关掉大厅，在机房账本核对收入和电费。":"先在终端发布合适的版本。岗位要求全部打勾才算通过。");
}
function initGuide() {
  function toggle(on) {
    S.guide=on;
    ui("handbook").close();
    renderGuide(); save();
    if(on) openWindow("lab");
  }
  ui("skip").onclick=()=>toggle(false);
  ui("guide-toggle").onclick=()=>toggle(!S.guide);
  ui("next").onclick=()=>{
    const el=document.querySelector(ui("next").dataset.target);
    if (el.dataset.open) return el.click();
    if (el.matches(".ledger")) toggle(false);
    openWindow(el.closest("dialog").id);
    el.scrollIntoView({block:"center"});
    el.focus({preventScroll:true});
  };
}
