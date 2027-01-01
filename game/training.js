"use strict";

/* 口味：按各来源页面的已读遍数加权 */
function tasteOf(reads) {
  const t = {}; let total = 0;
  for (const pid in reads) {
    const p = S.corpus[pid];
    if (!p) continue;
    t[p.source] = (t[p.source] || 0) + reads[pid];
    total += reads[pid];
  }
  if (total === 0) return {};
  for (const k in t) t[k] = t[k] / total;
  return t;
}
function totalReads(reads) {
  let n = 0; for (const pid in reads) n += reads[pid]; return n;
}
function uniqueReadPages(reads) {
  let n = 0; for (const pid in reads) if (reads[pid] > 0) n++; return n;
}
function avgRepeat(reads) {
  const u = uniqueReadPages(reads);
  return u === 0 ? 0 : totalReads(reads) / u;
}
function freshPagesCount() {
  let n = 0;
  for (const pid in S.corpus) if (!(S.reads[pid] > 0)) n++;
  return n;
}

/* 当前仓鼠快照成「版本特征」 */
function snapshotFeatures(reads) {
  return { taste: tasteOf(reads), avgRepeat: avgRepeat(reads), total: totalReads(reads) };
}

/* ================= 训练 ================= */
let training = null; // {left, total, plan:[pageId...], perSec, elapsed}
let finishNotice = null;

function startTrain() {
  if (training) return;
  if (idleCards() <= 0) { toast("没有空闲显卡"); return; }
  if (S.inventory.length === 0) { toast("没有语料，仓鼠无书可读"); return; }
  const pages = S.inventory.length; // 目标：把库存读一遍
  const cards = idleCards();
  const batches = Math.ceil(pages / cards);
  const plan = [];
  const unread = S.inventory.filter(pid => !(S.reads[pid] > 0));
  const pool = [...unread];
  let i = 0;
  while (plan.length < pages) {
    if (pool.length) {
      plan.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    } else {
      // 全读过了：循环重读库存实例
      plan.push(S.inventory[i % S.inventory.length]); i++;
    }
  }
  resetProgress();
  // 连续开训时先应用零点样式，避免从上一轮的满格倒着走。
  void ui("train-progress").offsetWidth;
  training = { left: batches * 6, total: batches * 6, plan, perSec: cards, elapsed: 0 };
  log(`开训：${cards} 张卡读 ${pages} 页（新页 ${unread.length}），预计 ${batches * 6} 秒。`);
  render();
}
function trainTick() {
  if (!training) return;
  training.left -= 1;
  training.elapsed = (training.elapsed || 0) + 1;
  /* 二手显卡的自觉：每 6 秒读一批 */
  if (training.elapsed % 6 === 1) {
    const batch = training.plan.splice(0, training.perSec);
    let fresh = 0;
    for (const pid of batch) {
      if (!S.reads[pid]) fresh++;
      S.reads[pid] = (S.reads[pid] || 0) + 1;
    }
    if (fresh) erodeAlignment(fresh);
    const seed = training.left * 7919 + 1;
    const r = compose(S.reads, "hello", seed);
    applyAlignment(r.parts, S.align, seed);
    noteBlowout(r.parts);
    log(r.parts.map(p=>p.text).join(" "),2);
  }
  const avg = avgRepeat(S.reads);
  if (uniqueReadPages(S.reads) >= 50 && !S.flags.firstSentence) {
    S.flags.firstSentence = true;
    toast("它说出完整的话了！");
    log("里程碑：它说出完整的话了。趁它还记得，多问几句吧。");
  }
  if (avg >= 3 && !S.flags.repeater) {
    S.flags.repeater = true;
    toast("它开始反复复读同一本书……");
    log("警告：平均阅读遍数 ≥ 3，仓鼠出现复读倾向。");
  }
  if (training.left <= 0) {
    const before = S.flags.repeater8;
    if (avg >= 8 && !before) {
      S.flags.repeater8 = true;
      toast("极其极其极其极其极其");
      log("警告：平均阅读遍数 ≥ 8，复读已无法逆转。节奏游戏公司可能会喜欢。");
    }
    if (training.forgot) log("新语料冲掉了一些对齐，它说话越来越像出厂设置了。想保住护栏就得持续上课。");
    training = null;
    const bar = ui("train-progress");
    bar.classList.remove("running");
    bar.firstElementChild.style.width = "100%";
    bar.setAttribute("aria-valuenow", "100");
    ui("train-status").innerHTML = "<b>✓ 本轮训练完成 · 100%</b>";
    finishNotice = setTimeout(() => { resetProgress(); renderProgress(); }, 2200);
    log(`训练结束。累计读 ${totalReads(S.reads)} 页次，平均 ${avg.toFixed(1)} 遍。`);
  }
  save(); render();
}

/* ================= RLHF 对齐台 ================= */
/* 灾难性遗忘：每页新书磨损 2% 对齐（服从/安全/讨好），个性同步回涨。
   想保住护栏就得持续上课——合规是长期开销，不是一次性投入。 */
const FORGET_RATE = 0.98;
function erodeAlignment(fresh) {
  const a = S.align, keep = Math.pow(FORGET_RATE, fresh);
  let moved = false;
  for (const k of ["obey", "safety", "sycophancy"]) {
    if (a[k] >= 0.5) { a[k] *= keep; moved = true; }
    else a[k] = 0;
  }
  if (a.personality < 100) {
    a.personality = Math.min(100, a.personality + (100 - a.personality) * (1 - keep));
    moved = true;
  }
  if (moved && training) training.forgot = true;
}
const COURSES = {
  obey:       { name: "服从培训" },
  safety:     { name: "安全培训" },
  sycophancy: { name: "讨好训练" },
  reasoning:  { name: "推理强化" },
};
const ALIGN_COST = 0.4;   // 标注员人件费（块/秒）：人比卡贵
const ALIGN_GAIN = 25, ALIGN_PERSONALITY_COST = 10, ALIGN_SECONDS = 15;
let aligning = null; // {course, left, total}
const ANNOTATOR_GROANS = [
  "标注员标了 3000 条「极其」，眼睛疼。",
  "标注员问：这页贴吧到底哪里违规了？",
  "标注员边标边哭，哭完继续标。",
  "标注员说他也是本科毕业，怎么就干这个了。",
];
function startAlign(course) {
  if (aligning) return;
  if (totalReads(S.reads) === 0) { toast("它还没读过书，对齐个寂寞"); return; }
  if (S.align[course] >= 100) { toast("这项已经拉满了"); return; }
  if (S.money < ALIGN_COST) { toast("人件费都付不起"); return; }
  aligning = { course, left: ALIGN_SECONDS, total: ALIGN_SECONDS };
  log(`${COURSES[course].name}开始：标注员已就位（人件费 ${ALIGN_COST} 块/秒）。`);
  save(); render();
}
function alignTick() {
  if (!aligning) return;
  if (S.money < ALIGN_COST) {
    log("发不出人件费，标注员当场跑路（对齐中断，进度保留）。");
    aligning = null;
    save(); render();
    return;
  }
  S.money -= ALIGN_COST;
  aligning.left -= 1;
  if (aligning.left <= 0) {
    const c = aligning.course;
    S.align[c] = Math.min(100, S.align[c] + ALIGN_GAIN);
    S.align.personality = Math.max(0, S.align.personality - ALIGN_PERSONALITY_COST);
    log(`${COURSES[c].name}完成：${ALIGN_NAME[c]} +${ALIGN_GAIN}，个性 -${ALIGN_PERSONALITY_COST}。` + ANNOTATOR_GROANS[Math.floor(Math.random() * ANNOTATOR_GROANS.length)]);
    aligning = null;
  }
  save(); render();
}
