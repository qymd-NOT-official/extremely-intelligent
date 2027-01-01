"use strict";

/* ================= 评测体系 ================= */
/* 六项基础能力由训练自然产生，参数规模决定上限：
   小模型可以偏科，大模型也可以是个笨蛋。
   官方跑分适合宣发，第三方盲测更接近真相；真相要钱。 */
const ABILITY_NAMES = {
  compreh: "语言理解", know: "知识储备", logic: "逻辑推理",
  code: "编程能力", creative: "创意表达", general: "泛化能力",
};
const BENCH_OFFICIAL_COST = 40;
const BENCH_BLIND_COST = 120;
const EXAM_COST = 60;
const BENCH_SOURCES = 13;
function abilityCapOf(v) { return { flash: 45, standard: 60, pro: 80, ultra: 100 }[tierOf(v).id] || 60; }
function computeAbilities(v) {
  const cap = abilityCapOf(v);
  const u = uniqueReadPages(v.reads), total = totalReads(v.reads);
  const taste = v.taste || tasteOf(v.reads);
  const a = alignOf(v);
  /* 多样性：归一化赫芬达尔补数。吃百家饭的模型见识广 */
  const hhi = Object.values(taste).reduce((n, t) => n + t * t, 0);
  const div = total ? Math.max(0, (1 - hhi) / (1 - 1 / BENCH_SOURCES)) : 0;
  const coverage = Object.keys(taste).length / BENCH_SOURCES;
  let hq = 0;
  for (const pid in v.reads) if (S.corpus[pid] && S.corpus[pid].quality === "select") hq++;
  const avg = v.avgRepeat ?? avgRepeat(v.reads);
  const overfit = Math.min(1, Math.max(0, (avg - 1) / 9)); // 一页读十遍，泛化归零
  const size = Math.min(1, u / 30);
  const sh = s => taste[s] || 0;
  const tech = sh("github") + 0.8 * sh("stack") + 0.5 * sh("arxiv");
  const lit = sh("jinjiang") + 0.8 * sh("red") + 0.6 * sh("weibo") + 0.6 * sh("tieba") + 0.5 * sh("bili");
  const clamp = x => Math.max(0, Math.min(cap, Math.round(x)));
  return {
    compreh: clamp(18 * Math.sqrt(u) * (0.6 + 0.4 * div)),
    know: clamp(6 * Math.pow(u, 0.75) * (0.5 + 0.5 * coverage)),
    logic: clamp(0.55 * a.reasoning + 8 * Math.sqrt(hq)),
    code: clamp(130 * tech * size),
    creative: clamp(120 * lit * size),
    general: clamp(90 * div * (1 - 0.75 * overfit)),
  };
}
function abilitiesOf(v) { return v.abilities || computeAbilities(v); }
function avgAbility(v) {
  const ab = abilitiesOf(v);
  return Object.values(ab).reduce((n, x) => n + x, 0) / 6;
}
/* 用户满意度：真实能力 × 对齐 × 使用体验。
   盲测或接客之前，老板看不见——毕竟老板怎么会知道自己家的模型聪不聪明呢。 */
function satisfaction(v) {
  const a = alignOf(v);
  const sat = 0.6 * avgAbility(v) + 0.2 * a.sycophancy + 0.2 * a.obey - (a.safety >= REFUSAL_SAFETY ? 10 : 0);
  return Math.max(0, Math.min(100, Math.round(sat)));
}
function satisfactionKnown(v) {
  return !!(v.bench && v.bench.blind) || !!v.served || S.jobs.some(j => j.verNo === v.no);
}
function runBench(verNo, kind) {
  const v = verNo===-1 ? candidate() : S.versions.find(x => x.no === verNo);
  if (!v || !canTest(v) || !["official","blind"].includes(kind)) return;
  const cost = kind === "official" ? BENCH_OFFICIAL_COST : BENCH_BLIND_COST;
  if (S.money < cost) return toast("钱不够，评测机构不赊账");
  S.money -= cost;
  v.bench ||= {};
  const noise = () => Math.round(Math.random() * 6 - 3);
  if (kind === "official") {
    const boost = v.examBoost ? 1.25 : 1;
    const total = Math.max(0, Math.min(100, Math.round(avgAbility(v) * boost + noise())));
    v.bench.official = { total, at: Date.now() };
    log(`${v.name} 官方跑分 ${total} 分。${v.examBoost ? "真题没白背。" : "成绩单很漂亮，仅供宣发。"}`);
  } else {
    const ab = abilitiesOf(v);
    const detail = {};
    for (const k in ab) detail[k] = Math.max(0, Math.min(100, ab[k] + noise()));
    const total = Math.max(0, Math.min(100, Math.round(Object.values(detail).reduce((n, x) => n + x, 0) / 6)));
    v.bench.blind = { total, abilities: detail, at: Date.now() };
    log(`${v.name} 第三方盲测 ${total} 分。报告很长，坏消息更长。`,3);
  }
  if (verNo===-1) S.draftReport={key:draftKey(),exam:!!S.examArmed,bench:v.bench};
  checkScores(v);
  save(); render(); renderBench();
}
/* 走歪路的入口：《历年评测真题》，官方跑分 ×1.25，盲测不吃这套 */
function buyExam() {
  if (S.examArmed) return;
  if (S.money < EXAM_COST) return toast("钱不够，卖题的也不赊账");
  S.money -= EXAM_COST;
  S.examArmed = true;
  log("购入《历年评测真题》。仓鼠连夜开始背诵，下次发布会生效。");
  save(); render();
}
