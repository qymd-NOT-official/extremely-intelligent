"use strict";

function renderOps() {
  const o = S.ops;
  const ready = S.versions.length > 0;
  const status = [];
  status.push(`信仰 ${o.faith}（收入 ×${faithMult()}）`);
  status.push(`舆情 ${o.outrage}${o.outrage >= 3 ? "（口碑崩盘 ×0.85）" : ""}`);
  const boostLeft = Math.max(0, Math.ceil((o.boostUntil - Date.now()) / 1000));
  if (boostLeft) status.push(`热搜中 · 剩 ${boostLeft} 秒（×1.5）`);
  if (o.prophecy) status.push(`末日倒计时 ${Math.max(0, Math.ceil((o.prophecy.due - Date.now()) / 1000))} 秒 · 已改期 ${o.prophecy.round} 次`);
  if (o.indulgence) status.push(publicOnline() ? "安心订阅 +0.5 块/秒" : "安心订阅暂停");
  ui("ops-status").textContent = ready ? status.join(" · ") : "先发布一个版本，再来谈运营。";
  const list = ui("ops-list");
  /* 卡片只建一次，之后原地更新——每秒重渲染不能把手底下的按钮换掉 */
  if (!list.dataset.built) {
    list.dataset.built = "1";
    for (const a of OPS_ACTIONS) {
      const card = document.createElement("div");
      card.className = "ops-card";
      card.innerHTML = `<h3></h3><div class="hint"></div>`;
      card.querySelector("h3").textContent = a.name;
      card.querySelector(".hint").textContent = a.desc;
      const btn = document.createElement("button");
      btn.dataset.action = a.id;
      card.appendChild(btn);
      list.appendChild(card);
    }
  }
  for (const btn of list.querySelectorAll("button[data-action]")) {
    const a = OPS_ACTIONS.find(x => x.id === btn.dataset.action);
    btn.textContent = a.cost ? `${a.name} · ${a.cost} 块` : a.name;
    btn.disabled = !ready;
    if (a.id === "traffic" && S.money < OPS_AD_COST) btn.disabled = true;
    if (a.id === "charter" && (S.money < OPS_CHARTER_COST || !CHARTER_RULES.some(r => !o.charter.includes(r)))) btn.disabled = true;
    if (a.id === "welfare" && S.money < OPS_WELFARE_COST) btn.disabled = true;
    if (a.id === "prophecy" && o.prophecy) { btn.disabled = true; btn.textContent = "末日倒计时中"; }
    if (a.id === "heresy" && Date.now() - o.heresyAt < HERESY_COOLDOWN) {
      btn.disabled = true;
      btn.textContent = `发表关切 · 冷却 ${Math.ceil((HERESY_COOLDOWN - (Date.now() - o.heresyAt)) / 1000)} 秒`;
    }
    if (a.id === "indulgence") {
      if (!publicOnline()) { btn.disabled=true; btn.textContent="需先部署公共服务"; }
      else if (o.indulgence) { btn.disabled = true; btn.textContent = "安心订阅 · 在售中"; }
      else if (o.faith < 50) { btn.disabled = true; btn.textContent = `开售安心订阅 · 需要信仰 50（当前 ${o.faith}）`; }
    }
    if (a.id === "dead" && !o.outrage) btn.disabled = true;
  }
  ui("ops-charter").textContent = o.charter.length
    ? "《宪章》：" + o.charter.map((r, i) => `第${i + 1}条 ${r}`).join("；")
    : "";
}

function renderPlugins() {
  const list = ui("plugin-list");
  list.replaceChildren();
  if (!hasCommunity()) {
    list.innerHTML = '<div class="quiet">生态暂停 · 请先部署或开源一个版本。已有插件保留，暂停分成和事故。</div>';
  } else if (!S.plugins.length) {
    list.innerHTML = '<div class="quiet"><b>还没有第三方插件</b><br>模型火了之后，生态会自己长出来。</div>';
  }
  for (const p of S.plugins) {
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML = `<span>${p.weird ? "⚠ " : ""}${escapeHtml(p.name)}</span><b>+${p.income} 块/秒</b>`;
    list.append(row);
  }
  if (!hasCommunity()) for (const amount of list.querySelectorAll(".line b")) amount.textContent="暂停";
  const weird = weirdPlugins();
  ui("btn-denounce").hidden = !weird.length;
  ui("plugin-hint").textContent = !hasCommunity() ? "" : weird.length
    ? `有 ${weird.length} 款插件看起来不太对劲。发声明切割会失去它们的分成，但装瞎的每一秒都在攒翻车概率。`
    : "第三方按热度自发上架，你只收分成。热度越高，生态越……丰富多彩。";
}

function renderBusiness() {
  ui("stock").textContent = "显卡 · 语料 " + S.inventory.length + " 页";
  ui("wallet").textContent = "余额 " + Math.floor(S.money) + " 块";
  ui("fleet-count").textContent = S.versions.length ? S.versions.filter(v=>v.live).length+" 在线 / "+S.versions.length+" 版" : "暂无版本";
  ui("public-usage").textContent = "公共部署 "+publicCards()+" 卡 · 企业 "+(servingCards()-publicCards())+" 卡 · 训练 "+(training?.perSec||0)+" 卡";
  if (ui("fleet").open) renderFleet();
  if (ui("launch").open) previewLaunch();
  ui("job-gpus").textContent = "可用 " + idleCards() + " 卡";
  ui("card-list").textContent = idleCards()+" / "+S.cards+" 张";
  ui("gross").textContent = "+"+(Math.round(incomePerSec()*100)/100)+" 块";
  ui("power").textContent = "−"+powerCost().toFixed(1)+" 块";
  ui("wages").textContent = "−"+(aligning ? ALIGN_COST : 0)+" 块";
  ui("eco").textContent = "+"+pluginIncome().toFixed(1)+" 块";
  ui("plugin-count").textContent = !hasCommunity() ? (S.plugins.length ? "暂停分成" : "待部署或开源") : S.plugins.length ? S.plugins.length+" 款 · +"+pluginIncome().toFixed(1)+"/秒" : "尚无生态";
  ui("contracts").replaceChildren();
  for (const j of S.jobs) {
    const line = document.createElement("div");
    line.textContent = (ORDERS.find(o=>o.id===j.orderId)?.name ?? "合同")+" · v"+j.verNo+" · "+jobCards(j)+" 卡";
    ui("contracts").append(line);
  }
}
