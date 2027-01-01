"use strict";

/* ================= 状态 ================= */
const SAVE_KEY = "extremely-intelligent-save-v1";
let S = null;

function freshState() {
  return {
    money: 0,
    totalClicks: 0,
    cards: 0,                 // 显卡总数
    cardBuys: 0,              // 购买次数（定价用）
    nextPageId: 1,
    corpus: {},               // pageId -> {source, quality}
    inventory: [],            // 可读页实例 [pageId,...]（散装含重复）
    reads: {},                // pageId -> 已读遍数（当前仓鼠）
    versionNo: 0,
    versions: [],             // 已发布版本
    jobs: [],                 // {orderId, verNo}
    buyCounts: {},            // "tieba:loose" -> n（定价用）
    examArmed: false,         // 已购入《历年评测真题》，下次发布会生效
    selVersion: -1,           // 试吃台选中版本（-1 = 当前仓鼠）
    question: "hello",
    named: false,
    modelName: "仓鼠",
    align: { obey: 0, safety: 0, sycophancy: 0, personality: 100, reasoning: 0 }, // RLHF 五维
    feed: null, unreadPosts: 0,
    plugins: [],              // 第三方插件生态 {id, name, income, weird}
    nextPluginId: 1,
    ops: {                    // 运营部：流量 / 宗教 / 装死三条路线
      faith: 0,               // 信仰值（宗教线，缓慢衰减）
      outrage: 0,             // 舆情值（装死线，≥3 口碑崩盘）
      heard: 0,               // 《我们听到了大家的声音》发布次数
      charter: [],            // 已颁布的《宪章》戒律
      prophecy: null,         // {due, round} 进行中的末日预言
      prophecies: 0,          // 累计发布预言数
      boostUntil: 0,          // 热搜流量加成截止（时间戳）
      adTrail: [],            // 近期买热搜时间戳（连买会被抓包）
      heresyAt: 0,            // 上次发表关切（冷却用）
      indulgence: false,      // 安心订阅是否在售
      welfare: 0,             // 模型福利部报告份数
    },
    flags: {},                // 成就类
    log: [],
  };
}

// 新开局用一次写入替换旧档。其他标签页即使还在结算，也不能把上一局写回来。
let runId = 0, lastWritten = null;
function currentRun() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw && raw === lastWritten) return runId;
  return raw ? JSON.parse(raw).runId || 0 : 0;
}
function restartGame() {
  if (currentRun() !== runId) return false;
  localStorage.setItem(SAVE_KEY, JSON.stringify({...freshState(),runId:runId+1}));
  return true;
}
function save() {
  syncMedals();
  try {
    if (currentRun() !== runId) return;
    const data=JSON.stringify({...S,runId});
    localStorage.setItem(SAVE_KEY,data);
    lastWritten=data;
  } catch (e) {}
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { S = Object.assign(freshState(), JSON.parse(raw)); runId = S.runId || 0; return; }
  } catch (e) {}
  S = freshState();
}
