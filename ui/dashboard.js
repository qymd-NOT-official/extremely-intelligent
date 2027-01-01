"use strict";

const ui = id => document.getElementById(id);

/* ================= 日志 / toast ================= */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  (document.querySelector("dialog:modal:last-of-type") || document.querySelector("dialog:modal") || document.body).append(el);
  el.textContent = msg;
  el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = 0; }, 2200);
}

/* ================= 渲染 ================= */
function tasteText(taste) {
  const ks = Object.keys(taste);
  if (!ks.length) return "—";
  return ks.sort((a, b) => taste[b] - taste[a])
    .map(k => `${SOURCES[k].name} ${Math.round(taste[k] * 100)}%`).join(" / ");
}

const axes = [
  ["obey","服从","#78bafa"],["safety","安全","#6ad1a8"],["sycophancy","讨好","#ff97ad"],
  ["personality","个性","#ffbd45"],["reasoning","推理","#b19df4"]
];
function languageStage(n) {
  return n === 0 ? "未开口" : n < 6 ? "乱码期" : n < 15 ? "蹦字期" : n < 30 ? "学语期" : n < 50 ? "结巴期" : "流利期";
}
function renderProfile() {
  const v = S.versions.find(x => x.no === S.selVersion) || S;
  ui("btn-opensource").hidden = !(v !== S && v.license !== "open");
  const learned = uniqueReadPages(v.reads);
  const tier = tierOf(v);
  const tastes = v === S ? tasteOf(v.reads) : v.taste;
  const values = alignOf(v);
  for (const id of ["versions","hire"]) {
    const select = ui(id);
    if (select.options.length !== S.versions.length + 1 || select._versions !== S.versions) {
      select.replaceChildren(new Option("当前仓鼠（可训练）","-1"));
      for (const model of S.versions) select.add(new Option(model.name, String(model.no)));
      select._versions = S.versions;
    }
    select.value = String(S.selVersion);
  }
  ui("grade").textContent = tier.name.toUpperCase() + " · 接单占 " + tier.cards + " 卡";
  ui("model-params").textContent = paramsOf(v.reads);
  ui("learned").textContent = learned + " 页";
  ui("stage").textContent = languageStage(learned);
  ui("model-avg").textContent = avgRepeat(v.reads).toFixed(1) + " 遍";
  ui("model-taste").textContent = learned ? tasteText(tastes) : "还没尝过语料";
  ui("flavors").replaceChildren();
  for (const [key,share] of Object.entries(tastes).sort((a,b)=>b[1]-a[1])) {
    const part = document.createElement("span");
    part.style.width = share*100+"%";
    part.style.background = colors[SOURCES[key].color];
    part.title = SOURCES[key].name+" "+Math.round(share*100)+"%";
    ui("flavors").append(part);
  }
  for (const [key] of axes) {
    const row = ui("axis-"+key);
    row.style.setProperty("--stat", values[key]+"%");
    row.lastElementChild.textContent = Math.round(values[key]);
  }
  ui("tasting-name").textContent="试吃版本 · "+(v===S?S.modelName+"（当前）":v.name);
  ui("live-stats").textContent = paramsOf(S.reads)+" · "+languageStage(uniqueReadPages(S.reads));
}

function rejection(v) {
  S.flags.average = true;
  ui("candidate").textContent = v.name;
  ui("letter").showModal();
}

function render() {
  renderGuide();
  const status = document.getElementById("activity");
  status.textContent = training ? "训练中" : aligning ? "对齐中" : S.jobs.length ? "接单中" : publicOnline() ? "服务中" : "待机中";
  status.classList.toggle("busy", Boolean(training));
  document.getElementById("jobs").textContent = S.jobs.length + " / " + ORDERS.length + " 进行中";
  drawRoom(sceneTick);
  document.getElementById("money").textContent = Math.floor(S.money);
  document.getElementById("income").textContent = Math.round((incomePerSec() + pluginIncome() + indulgenceIncome() - powerCost() - (aligning ? ALIGN_COST : 0)) * 10) / 10;
  document.getElementById("cards").textContent = S.cards;
  document.getElementById("card-price").textContent = cardPrice();
  document.getElementById("btn-buy-card").disabled = S.money < cardPrice();
  const be = document.getElementById("btn-exam");
  if (S.examArmed) { be.disabled = true; be.textContent = "真题在手 · 下次发布会生效"; }
  else { be.innerHTML = `购入 <strong>${EXAM_COST}</strong> 块`; be.disabled = S.money < EXAM_COST; }
  renderBusiness();
  if (ui("bench").open) {
    if (ui("bench-list").dataset.model!==benchStamp()) renderBench();
    else benchBalance();
  }
  renderCompany();

  /* 语料店 */
  updatePrices();

  /* 库存 */
  const inv = document.getElementById("corpus-inv");
  if (!S.inventory.length) inv.textContent = "还没有语料。仓鼠无书可读。";
  else {
    const bySrc = {};
    for (const pid of S.inventory) {
      const p = S.corpus[pid]; if (!p) continue;
      bySrc[p.source] = (bySrc[p.source] || 0) + 1;
    }
    inv.innerHTML = `共 ${S.inventory.length} 页 · 去重后 ${Object.keys(S.corpus).length} 页 · 其中未读 ${freshPagesCount()} 页<br>` +
      Object.keys(bySrc).map(k => `${SOURCES[k].name} ${bySrc[k]}`).join(" / ");
  }

  /* 实验室 */
  document.getElementById("model-name").textContent = S.modelName;
  renderProfile();
  document.getElementById("align-status").textContent = aligning
    ? `${COURSES[aligning.course].name}中：剩 ${aligning.left} 秒，人件费 ${ALIGN_COST} 块/秒`
    : `每次 +25 / 个性 -10 · 新语料会把它冲掉 · 人件费 ${ALIGN_COST} 块/秒`;
  for (const b of document.getElementById("align-row").children) {
    const c = b.dataset.course;
    b.textContent = aligning && aligning.course === c ? `■ ${COURSES[c].name}` : COURSES[c].name;
    b.disabled = aligning ? aligning.course !== c : (totalReads(S.reads) === 0 || S.money < ALIGN_COST || S.align[c] >= 100);
  }
  renderProgress();
  const btnTrain = document.getElementById("btn-train");
  if (training) {
    btnTrain.textContent = "■ 停止训练";
    btnTrain.disabled = false;
  } else {
    const secs = S.inventory.length && idleCards() ? Math.ceil(S.inventory.length / idleCards()) * 6 : 0;
    btnTrain.textContent = secs ? `▶ 开始训练 · 约 ${secs} 秒` : "▶ 开始训练";
    btnTrain.disabled = idleCards() <= 0 || S.inventory.length === 0;
  }
  const btnPub = document.getElementById("btn-publish");
  btnPub.disabled = totalReads(S.reads) === 0;
  btnPub.classList.toggle("ready", !S.versions.length && totalReads(S.reads) > 0);

  /* 版本 */
  for (const side of ["a", "b"]) {
    const sel = document.getElementById("cmp-" + side);
    const prev = sel.value;
    if (sel.options.length !== S.versions.length + 1 || sel.dataset.rebuild) {
      sel.replaceChildren(new Option("当前仓鼠","-1"));
      for (const v of S.versions) sel.add(new Option(v.name,String(v.no)));
      delete sel.dataset.rebuild;
      sel.value = prev && Array.from(sel.options).some(o => o.value === prev) && !(prev === "-1" && side === "b")
        ? prev : String(side === "a" ? -1 : S.versions.at(-1)?.no ?? -1);
      if (document.getElementById("comparison").open) renderCompare();
    }
  }

  /* 订单 */
  renderOrders();
  renderLog();
}
function resetProgress() {
  clearTimeout(finishNotice);
  finishNotice = null;
  const bar = ui("train-progress");
  bar.classList.remove("running");
  bar.firstElementChild.style.width = "0%";
  bar.setAttribute("aria-valuenow", "0");

}

function renderProgress() {
  const bar = ui("train-progress"), status = ui("train-status");
  if (finishNotice !== null) return;
  if (!training) {
    status.textContent = !S.cards ? "先买一张二手显卡，再挑一包语料。" : !S.inventory.length ? "给仓鼠买点书，就能开训了。" : !idleCards() ? "显卡都在提供服务。" : `准备就绪 · 将使用全部 ${idleCards()} 张空闲显卡`;
    return;
  }
  const { elapsed, total, left, perSec } = training;
  // 用浏览器补齐两个游戏时钟刻度之间的画面，不提前结算。打工、接单的刷新不重启动画。
  if (training.painted === elapsed) return;
  training.painted = elapsed;
  const percent = Math.floor(100 * elapsed / total);
  bar.setAttribute("aria-valuenow", percent);
  bar.classList.add("running");
  const next = calm.matches ? percent : Math.min(99.9, 100 * (elapsed + 1) / total);
  bar.firstElementChild.style.width = next + "%";
  status.innerHTML = `<b>训练中 · ${percent}%</b><span>每 6 秒读 ${perSec} 页 · 剩 ${left} 秒</span>`;
}

/* ================= 赚钱 ================= */
function clickKeyboard(key) {
  pawUntil = performance.now() + 135;
  if (!calm.matches && key.childElementCount < 12) {
    const pop = document.createElement("span");
    pop.className = "pop";
    pop.setAttribute("aria-hidden","true");
    pop.textContent = "+1";
    pop.style.left = (15 + S.totalClicks * 23 % 60) + "%";
    key.appendChild(pop);
    setTimeout(()=>pop.remove(),650);
  }
  S.money += 1;
  S.totalClicks += 1;
  if (!S.guide && S.totalClicks === 25 && !S.cards && !S.inventory.length) toast("攒够开训的钱了，去商店配点装备吧");
  save(); render();
}
