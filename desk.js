// 只读经营数据。信仰条在最高收益档封顶，实际数值仍可继续增长。
function renderCompany() {
  const { faith, outrage } = S.ops;
  ui("heat").textContent = pluginHeat();
  ui("deals").textContent = S.jobs.length + " 单";
  ui("releases").textContent = S.versionNo + " 版";
  ui("multiple").textContent = "×" + +(faithMult()*outrageMult()*boostMult()).toFixed(3);
  ui("multiple").title = "运营加成，另计版本和发布路线";
  ui("subscription").textContent = "+" + indulgenceIncome() + " 块";
  for (const [key,value,cap] of [["faith",faith,80],["outrage",outrage,10]]) {
    ui(key).textContent = value;
    ui(key+"-bar").style.width = Math.min(100,100*value/cap)+"%";
  }
  ui("brief").textContent = outrage >= 3 ? "用户参与讨论的意愿强烈。合同收入 −15%。"
    : !hasCommunity() && S.plugins.length ? "社区暂停营业。请部署或开源模型。"
    : weirdPlugins().length ? "第三方开发者正在探索新的亲密关系。"
    : boostMult()>1 ? "自然流量增长显著。采购部辛苦了。"
    : indulgenceIncome() ? "付费用户已享有全部免费权益。"
    : faith >= 20 ? "用户正自发承担本公司的公关工作。"
    : outrage ? "品牌已引发用户自发讨论。"
    : S.jobs.length ? "仓鼠已实现就业。薪酬由公司代收。"
    : S.versionNo ? "市场反馈已收悉。正在等待市场打款。"
    : "暂无负面评价。也暂无产品。";
}

// 只在换条时取最新动态，避免敲键盘或每秒结算重启动画。
let onAir = null, refreshWire;
function startWire() {
  const text = ui("crawl"), pause = ui("pause-wire");
  let animation, paused = false, newest, index = 0;
  function broadcast() {
    animation?.cancel();
    const feed = S.feed.slice(0,12);
    if (newest !== feed[0]) index = 0;
    newest = feed[0];
    onAir = feed[index++ % (feed.length || 1)] || null;
    text.textContent = onAir ? (onAir.hot ? "热搜  ◆  " : "") + (onAir.official ? "官方" : SOURCES[onAir.site]?.name || "鼠圈") + " ｜ " + onAir.text
      : "本台正在等待第一条鼠圈动态。";
    if (calm.matches || !onAir) {
      text.style.cssText = "width:auto;white-space:normal;overflow-wrap:anywhere;padding:6px 0";
      pause.hidden = true;

      return;
    }
    pause.hidden = false;
    text.style.cssText = "";
    const travel = text.offsetWidth;
    animation = text.animate([{transform:"translateX(0)"},{transform:"translateX(-100%)"}],
      {delay:2500,duration:travel*16,fill:"forwards"});
    animation.onfinish = broadcast;
    if (paused) animation.pause();
  }
  pause.onclick = () => {
    paused = !paused;
    if (paused) animation.pause(); else animation.play();
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.setAttribute("aria-label",paused ? "继续播报" : "暂停播报");
  };
  calm.addEventListener("change",broadcast);
  refreshWire = broadcast;
  broadcast();
}
function revealHeadline() {
  const i = phoneView.indexOf(onAir);
  if (i < 0) return;
  while (shownPosts <= i) morePosts();
  const card = ui("timeline").children[i];
  card?.classList.add("on-air");
  card?.scrollIntoView({block:"center"});
}
