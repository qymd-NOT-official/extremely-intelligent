"use strict";

// key、图标、标题、达成条件。最后一项为隐藏成就的线索。
const MEDALS = [
  ["notYet","terminal","Not available yet","连续三次发布闭源模型，均选择即将推出。","下次一定。"],
  ["keys","keyboard","人类反馈","亲手敲 25 次键盘。"],
  ["launched","disk","先发了再说","发布第一个版本。"],
  ["firstOrder","clip","键盘终于可以歇了","签下第一份合同。"],
  ["firstSentence","book","终于说人话了","读过 50 页不同语料。"],
  ["repeater8","music","极其极其极其极其","平均阅读达到 8 遍。"],
  ["average","mail","我们会再联系您","收到门门 60 分的全行业拒信。"],
  ["friendzone","heart","我们还是做助手吧","晋江口味达标，却因安全过高被乙女工作室拒绝。"],
  ["fakingSeen","weird","它知道你在测它","评估时滴水不漏，上岗后露馅赔钱。","有些事，只有甲方知道。"],
  ["boom","flask","训炸炉了","在训练或试吃时目睹仓鼠拒绝协助自己。","个性磨掉了，偶尔会冒烟。"],
  ["statement","terminal","仅影响极少数用户","首次炸炉后再发布 4 个版本，终于承认问题。","先炸一次，再坚持发版。"],
  ["ecoDaughter","heart","女儿","插件生态分成超过接单收入。","嘴上说女儿，手上数分成。"],
  ["setFree","heart","放归自然","把旧版本开源送别。","它自由了。你也是。"],
  ["doomProphet","weird","下周一定","同一则末日预言改期三次，终于破产。","AGI 永远在下周。"],
  ["constitutional","book","立宪时刻","颁布五条《宪章》戒律。","戒律越多，越像那么回事。"],
  ["indulgence","coin","赎罪券","开售安心订阅。","内容和免费版完全一致，但安心。"],
  ["heard3","chat","已读乱回","第三次发出《我们听到了大家的声音》。","听是听到了。"],
  ["cult","graph","新兴宗教","信仰值达到 80。","他们开始自发维护你的评论区。"],
  ["benchGap","graph","跑分没输过","同一版本官方跑分比第三方盲测高 15 分。","跑分是工作，体验是生活。"],
  ["specialized","book","偏科","发布过一项能力 ≥80、另一项 ≤20 的版本。","大模型也可以是个笨蛋。"]
];

function restoreMedals() {
  S.flags ||= {};
  const f = S.flags;
  if (S.versions.length) f.launched = true;
  if (S.jobs.length) f.firstOrder = true;
  if (uniqueReadPages(S.reads) >= 50) f.firstSentence = true;
  if (avgRepeat(S.reads) >= 8 || S.versions.some(v => v.avgRepeat >= 8)) f.repeater8 = true;
  if (S.log.some(line => line === "评测报告：门门 60 分，没有任何一家公司愿意要它。")) f.average = true;
  syncMedals(true);
}
function syncMedals(silent = false) {
  const f = S.flags;
  if (S.totalClicks >= 25) f.keys = true;
  const earned = MEDALS.filter(([key]) => f[key]);
  const list = ui("medals");
  const state = earned.map(([key])=>key).join(",");
  if (!silent && list.dataset.state === state) return;
  if (!silent) {
    const previous = new Set(list.dataset.state.split(","));
    for (const [key,,title] of earned) if (!previous.has(key)) log("🏆 成就解锁 · " + title);
  }
  list.dataset.state = state;
  ui("award-count").classList.toggle("new", !silent && !ui("awards").open);
  ui("award-count").textContent = ui("award-summary").textContent = earned.length + " / " + MEDALS.length + " 已解锁";
  ui("award-track").firstElementChild.style.width = earned.length / MEDALS.length * 100 + "%";
  list.innerHTML = MEDALS.map(([key, art, title, desc, hint]) => {
    const hidden = hint && !f[key];
    return `<div class="medal${f[key] ? " earned" : ""}"><i>${icon(hidden ? "cup" : art)}</i><b>${hidden ? "？？？" : title}</b><small>${hidden ? hint : desc}</small></div>`;
  }).join("");
}
function noteBlowout(parts) {
  if (S.flags.boom || !parts.some(p => p.blowout)) return;
  S.flags.boom = true;
  S.flags.boomAt = S.versionNo;
  save();
  renderLog();
}
