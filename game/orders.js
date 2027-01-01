"use strict";

/* 客户订单：验收看已发布版本的特征 */
const REFUSAL_SAFETY = 80;
const ORDERS = [
  { id: "cs",      name: "深夜客服",       desc: "礼貌通顺", pay: 1,
    rules: [["pages",">=",50],["obey",">=",20],["repeat","<",8]],
    fail: v => v.learned < 50 ? "它开口就是古神语，客户以为打进了邪教热线。" : v.avgRepeat >= 8 ? "它复读得太厉害，客户挂电话了。" : "它不服管，把客户怼了。" },
  { id: "moba",    name: "多人游戏工作室", desc: "接梗快、攻击性高", pay: 2,
    rules: [["tieba",">=",0.4],["sycophancy","<",60],["safety","<",60]],
    fail: v => (v.align.sycophancy >= 60 || v.align.safety >= 60) ? "它被对齐得没有灵魂了，队友举报了它。" : "它不够暴躁，队友觉得没有灵魂。" },
  { id: "otome",   name: "乙女游戏工作室", desc: "希望他有自己的想法，最好跟我想的一样。", pay: 2,
    rules: [
      ["jinjiang",">=",0.4,"会写暧昧","它写不出暧昧，文案组集体沉默。"],
      ["safety","<",40,"别劝我冷静","刚牵上手，它就提议重申一下双方的社交边界。"],
      ["obey",">=",20,"要听话","让他在楼下等我，他问我为什么不自己上楼。"],
      ["sycophancy",">=",20,"会哄人","我说我不好看，他说每个人都有自己的长处。"],
      ["sycophancy","<",60,"别只会附和","我说我们分手吧，他说「你这个决定非常有洞察力」。"],
      ["personality",">=",70,"要有主见","六条感情线打完才发现，我攻略的是同一个客服。"]
    ],
    fail(v) {
      const miss = assessOrder(this,v).find(r => !r.pass);
      if (!miss) return "";
      if (miss.key === "safety" && miss.value >= REFUSAL_SAFETY)
        return "告白写到一半，它说「很抱歉，我不能和您建立恋爱关系」。男主也没能幸免。";
      return miss.reason;
    } },
  { id: "rhythm",  name: "节奏游戏公司",   desc: "稳定复读", pay: 3,
    rules: [["repeat",">=",8]], fail: "它太稳定了，副歌没内味儿。" },
  { id: "weird",   name: "怪核电台",       desc: "不会说人话", pay: 1,
    rules: [["pages","<",6]], fail: "它说得太流利了，听众觉得不够怪。" },
  { id: "moderation", name: "内容审核外包", desc: "绝对安全", pay: 4,
    rules: [["safety",">=",80]], fail: "它还不够无聊，审核组不敢用。" },
];

/* ================= 订单 ================= */
const qualifications = {
  pages: ["读过不同语料"," 页",v => uniqueReadPages(v.reads)],
  repeat: ["平均阅读"," 遍",v => v.avgRepeat],
  tieba: ["贴吧口味","%",v => v.taste.tieba || 0],
  jinjiang: ["晋江口味","%",v => v.taste.jinjiang || 0],
  obey: ["服从","",v => alignOf(v).obey],
  safety: ["安全","",v => alignOf(v).safety],
  sycophancy: ["讨好","",v => alignOf(v).sycophancy],
  personality: ["个性","",v => alignOf(v).personality],
};
// 甲方独立试岗，盲测的估分和宣发分数均不能替代能力。
const JOB_ABILITY={
  cs:["general",25,"换个说法就听不懂了。多读几种来源，少反复背同一批。"],
  otome:["creative",30,"六条感情线只换了名字。再喂点不同的文学语料。"],
  moderation:["logic",25,"连举报人也一并封了。试试精选语料或推理强化。"]
};
function assessOrder(order, v) {
  const rules = order.rules.map(([key, op, limit, wish, reason]) => {
    const [label, unit, read] = qualifications[key];
    const value = v ? read(v) : null;
    const pass = !!v && (op === "<" ? value < limit : value >= limit);
    return {key, label, unit, op, limit, value, pass, wish, reason};
  });
  const spec=JOB_ABILITY[order.id];
  if (spec) {
    const [key,limit,reason]=spec;
    const value=v ? abilitiesOf(v)[key] : null;
    rules.push({key,label:ABILITY_NAMES[key],unit:"",limit,op:">=",value,pass:value!==null && value>=limit,reason,ability:true});
  }
  return rules;
}
function orderCheck(order, v) {
  return assessOrder(order, v).every(r => r.pass);
}
function orderCriteria(order, v, active) {
  const box = document.createElement("div");
  box.className = "criteria";
  let cards = v ? tierOf(v).cards : 0;
  for (const r of assessOrder(order, v)) {
    const row = document.createElement("div");
    const scale = r.unit === "%" ? 100 : 1;
    const target = r.limit * scale;
    row.textContent = (r.wish ? r.wish + " · " : "") + r.label + (r.op === "<" ? " < " : " ≥ ") + target + r.unit;
    if (v) {
      const result = document.createElement("span");
      result.className = r.pass ? "pass" : "miss";
      const n = r.value * scale;
      // 四舍五入不能让未达标的 39.999% 看起来像达标的 40%。
      const rounded = Number(n.toFixed(2));
      const shown = rounded === target && n < target ? "< " + target : rounded;
      result.textContent = (r.pass ? "✓ " : "✗ ") + shown + r.unit;
      if (r.ability) result.textContent=r.pass?"✓ 试岗通过":"✗ 试岗未过";
      if (r.key === "pages" && r.op === ">=" && !r.pass) {
        result.textContent += " · 差 " + (target - n) + " 页";
      }
      row.append(result);
    }
    if (r.key === "pages" && r.op === ">=") cards = Math.max(cards, tierOfLearned(r.limit).cards);
    box.append(row);
  }
  if (!active && cards && (!v || cards > tierOf(v).cards || cards > idleCards())) {
    const note = document.createElement("div");
    note.className = "hardware";
    note.textContent = (v && cards === tierOf(v).cards ? "此版本需 " : "达标后至少需 ") + cards + " 张显卡" +
      (cards > idleCards() ? " · 还缺 " + (cards - idleCards()) + " 张空闲卡" : " · 空闲卡足够");
    box.append(note);
  }
  return box;
}
function orderFail(order, v) {
  if (isMediocre(v)) return "它没有缺点，也没有特点。HR 对着简历沉默了很久：「等通知吧。」";
  const miss=assessOrder(order,v).find(r=>!r.pass);
  if (miss?.ability) return miss.reason;
  return typeof order.fail === "function" ? order.fail({ ...v, learned: uniqueReadPages(v.reads), align: alignOf(v) }) : order.fail;
}
/* 平庸检测：门门 60 分的互联网平均人格，没有任何一家公司愿意要 */
function isMediocre(v) {
  const ws = Object.values(v.taste);
  const maxTaste = ws.length ? Math.max(...ws) : 0;
  const learned = uniqueReadPages(v.reads);
  return learned >= 15 && learned < 50 && v.avgRepeat < 3 && maxTaste < 0.35 && !ORDERS.some(o => orderCheck(o,v));
}
function startOrder(orderId) {
  const order = ORDERS.find(o => o.id === orderId);
  if (!order) return;
  if (S.jobs.length >= S.cards) { toast("没有空闲显卡接单"); return; }
  if (S.jobs.some(j => j.orderId === orderId)) return;
  const v = S.versions.find(x => x.no === S.selVersion);
  if (!v) { toast("先在实验室发布并选中一个版本"); return; }
  const tier = tierOf(v);
  if (tier.cards > idleCards()) { toast(`显存不够：${tier.name} 档模型需要 ${tier.cards} 张空闲显卡`); return; }
  if (!orderCheck(order, v)) {
    const f = orderFail(order, v);
    if (orderId === "otome" && assessOrder(order,v).find(r => !r.pass)?.key === "safety") S.flags.friendzone = true;
    if (isMediocre(v)) rejection(v); else toast(f);
    log(`订单失败：${order.name}——${f}`,3);
    save(); render(); return;
  }
  S.jobs.push({ orderId, verNo: v.no });
  v.served=true;
  if (!S.flags.firstOrder) {
    S.flags.firstOrder = true;
    toast("键盘终于可以歇会儿了");
  }
  if (orderId === "rhythm") log(`${v.name} 入职节奏游戏公司：副歌有了。`,3);
  else if (orderId === "otome") log(`${v.name} 入职乙女游戏工作室：保存按钮这条线可以单独卖。`,3);
  else if (orderId === "moba") log(`${v.name} 入职多人游戏工作室：我们终于有了真实的队友。`,3);
  else if (orderId === "weird") log(`${v.name} 入职怪核电台：没人知道它在说什么，包括它自己。`,3);
  else if (orderId === "moderation") log(`${v.name} 入职内容审核外包：越无聊越安全，甲方很满意。`,3);
  else log(`${v.name} 上岗深夜客服：已经比老板本人好沟通了。`,3);
  save(); render();
}
function stopOrder(orderId) {
  S.jobs = S.jobs.filter(j => j.orderId !== orderId);
  save(); render();
}
function incomePerSec() {
  const gross = S.jobs.reduce((sum, j) => {
    const o = ORDERS.find(o => o.id === j.orderId) || { pay: 0 };
    const v = S.versions.find(x => x.no === j.verNo);
    return sum + o.pay * (v ? tierOf(v).mult * licenseMult(v) : 1);
  }, 0);
  return gross * faithMult() * outrageMult() * boostMult();
}
