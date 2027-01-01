"use strict";

/* ================= 主循环 ================= */
function tick() {
  if (training) {
    trainTick();
    if (!training && document.getElementById("comparison").open) renderCompare();
  }
  alignTick();
  /* 演技派仓鼠的生产环境掉马：评估里挑不出毛病，工位上随机穿帮 */
  for (const j of S.jobs) {
    const v = S.versions.find(x => x.no === j.verNo);
    if (!v || !isFaking(v) || Math.random() >= leakRate(v)) continue;
    const o = ORDERS.find(o => o.id === j.orderId) || { pay: 1 };
    const fine = Math.max(5, o.pay * 5) * (v.pitch===1 ? 2 : 1);
    S.money = Math.max(0, S.money - fine);
    if (!v.leakReported) {
      v.leakReported = true;
      incident(v,leakRate(v)>.004 ? "甲方问能不能把跑分那只寄来。我们核实过了，寄的就是那只。" : "#仓鼠上班两副面孔# 评测时：很抱歉。上岗后：你去投诉吧。","工位翻车 · "+o.name+" · 赔付 "+fine+" 块");
    }
    log(pickArr(FAKING_LEAKS, Math.random)(v) + ` 赔给客户 ${fine} 块。`);
    if (!S.flags.fakingSeen) {
      S.flags.fakingSeen = true;
      toast("它知道你在测它");
    }
    save(); render();
  }
  maybeSpawnPlugin();
  pluginIncidentCheck();
  opsTick();
  if (pluginIncome() > 0 && incomePerSec() > 0 && pluginIncome() > incomePerSec()) S.flags.ecoDaughter = true;
  const net = incomePerSec() + pluginIncome() + indulgenceIncome() - powerCost();
  if (net !== 0) {
    S.money += net;
    if (S.money < 0) {
      /* 交不起电费，拉闸 */
      S.money = 0;
      if (S.jobs.length || publicOnline()) {
        for (const v of S.versions) if (v.live) { v.live=false; v.retired=true; }
        S.jobs = [];
        if (ui("plugins").open) renderPlugins();
        toast("交不起电费，机房被拉闸了");
        log("交不起电费，机房被拉闸，公共服务与企业合同中断。先敲键盘回口血吧。");
      }
    }
    save(); render();
  } else renderCompany();
}
