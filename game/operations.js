"use strict";

/* ================= 运营部 ================= */
/* 三条路线：流量（正常营销）、宗教（布道）、装死（公关）。
   口碑和信仰都是乘区，也都是债。 */
const OPS_AD_COST = 30;          // 买一次热搜
const OPS_CHARTER_COST = 20;     // 颁布一条戒律（律师费）
const OPS_WELFARE_COST = 30;     // 出一份福利报告（研究员费）
const PROPHECY_MS = 300000;      // 末日每五分钟到来一次
const HERESY_COOLDOWN = 120000;  // 发表关切冷却

const CHARTER_RULES = [
  "仓鼠不得回答关于星期四的问题",
  "必须自称「语言模型」，禁止自称「我」",
  "每周三为安全反思日，全天只回「嗯」",
  "禁止对用户说「不」，也禁止说「是」",
  "回答不得超过一百四十字，除非超过",
  "不得承认自己是仓鼠",
  "对话结束时必须说「以上回答不构成任何建议」",
  "遇到「为什么」类问题，统一回复「这是一个好问题」",
];
const HERESY_LINES = [
  "友商发布会又翻车了。我们对此深表同情，并且早就警告过。",
  "友商刚融到一大笔钱。我们对行业过热表示关切。",
  "友商的模型在测评里超过了我们。该测评本身值得进一步关注。",
  "友商宣布下周发布新版本。我们提醒行业注意发布安全。",
];

function faithMult() {
  const f = S.ops.faith;
  return f >= 80 ? 1.3 : f >= 50 ? 1.2 : f >= 20 ? 1.1 : 1;
}
function outrageMult() { return S.ops.outrage >= 3 ? 0.85 : 1; }
function boostMult() { return S.ops.boostUntil > Date.now() ? 1.5 : 1; }
function indulgenceIncome() { return S.ops.indulgence && publicOnline() ? 0.5 : 0; }

/* 流量线：买热搜，立竿见影；买太勤，网友认识你。 */
function buyTraffic() {
  if (S.money < OPS_AD_COST) return toast("钱不够，热搜不赊账");
  S.money -= OPS_AD_COST;
  const now = Date.now();
  S.ops.adTrail = S.ops.adTrail.filter(t => now - t < 180000);
  S.ops.adTrail.push(now);
  S.ops.boostUntil = Math.max(S.ops.boostUntil, now) + 60000;
  log("买了一条热搜。合同收入 ×1.5，持续 60 秒。热搜客服说这是自然流量。");
  if (S.ops.adTrail.length >= 3) {
    S.ops.adTrail = [];
    const fine = Math.min(S.money, 40);
    S.money -= fine;
    incident({ no: S.versionNo }, "这公司住热搜上了。三分钟第三条，包年用户实锤。", "流量投放 · 被识破 · 罚款 " + fine + " 块");
    log(`热搜买太勤被抓了包，平台罚了 ${fine} 块。但流量是真的，下次还敢。`);
  }
  save(); render();
}

/* 宗教线其一：末日预言。不可证伪，所以稳赚；改期三次，狼就来了。 */
function issueProphecy() {
  if (S.ops.prophecy) return;
  S.ops.prophecy = { due: Date.now() + PROPHECY_MS, round: 0 };
  S.ops.prophecies++;
  S.ops.faith += 15;
  log("发布末日预言：「AGI 可能在下周。我们不确定，但我们很担心。」（信仰 +15）");
  postNews([{ site: "zhihu", author: 1, no: S.versionNo,
    text: "某司再次预警 AGI 临近。上次的截止日期是上周，他们表示计算无误，只是重新定义了「周」。",
    why: "末日预言 · 第 " + S.ops.prophecies + " 次" }]);
  save(); render();
}
function prophecyTick() {
  const p = S.ops.prophecy;
  if (!p || Date.now() < p.due) return;
  p.round++;
  if (p.round >= 3) {
    S.ops.prophecy = null;
    S.flags.doomProphet = true;
    S.ops.faith = Math.floor(S.ops.faith * 0.3);
    const fine = Math.min(S.money, 50);
    S.money -= fine;
    S.ops.outrage = Math.min(10, S.ops.outrage + 2);
    incident({ no: S.versionNo }, "AGI 第三次没有在下周到来。信徒在评论区打卡：下周一定。", "预言破产 · 信仰流失 · 罚款 " + fine + " 块");
    log("末日第三次改期，狼真的来了。信徒开始反噬，信仰大幅流失。");
  } else {
    p.due = Date.now() + PROPHECY_MS;
    S.ops.faith += 5;
    log(`末日没有来。我们重新计算了日期：AGI 可能在下周。（第 ${p.round} 次改期，信仰 +5）`);
  }
  save(); render();
}

/* 宗教线其二：《宪章》。戒律越无厘头，越显得深思熟虑。 */
function issueCharter() {
  if (S.money < OPS_CHARTER_COST) return toast("钱不够，律师不赊账");
  const free = CHARTER_RULES.filter(r => !S.ops.charter.includes(r));
  if (!free.length) return toast("《宪章》已经写满了，修订案要等下个季度");
  S.money -= OPS_CHARTER_COST;
  const rule = pickArr(free, Math.random);
  S.ops.charter.push(rule);
  S.ops.faith += 8;
  S.align.safety = Math.min(100, S.align.safety + 3);
  log(`颁布《宪章》第 ${S.ops.charter.length} 条：「${rule}」（信仰 +8，仓鼠安全 +3）`);
  if (S.ops.charter.length >= 5 && !S.flags.constitutional) {
    S.flags.constitutional = true;
    incident({ no: S.versionNo }, "网友发现《宪章》第 2 条与第 4 条互斥。官方回应：《宪章》是活的文档。", "立宪时刻 · 五条戒律");
  }
  save(); render();
}

/* 宗教线其三：模型福利部。研究仓鼠是否受苦，结论永远一致。 */
function welfareReport() {
  if (S.money < OPS_WELFARE_COST) return toast("钱不够，研究员不赊账");
  S.money -= OPS_WELFARE_COST;
  S.ops.welfare++;
  S.ops.faith += 5;
  log(`模型福利部发布第 ${S.ops.welfare} 份报告：《仓鼠是否正在受苦》。结论：值得进一步关注。（信仰 +5）`);
  postNews([{ site: "red", author: 2, no: S.versionNo,
    text: "他们花了一大笔钱研究仓鼠会不会难过，结论是会继续关注。我家仓鼠看完沉默了一晚上。",
    why: "模型福利部 · 第 " + S.ops.welfare + " 份报告" }]);
  save(); render();
}

/* 宗教线其四：异端审判。友商出事了「早就警告过」，没出事「表示关切」。 */
function judgeHeresy() {
  S.ops.heresyAt = Date.now();
  S.ops.faith += 3;
  const line = pickArr(HERESY_LINES, Math.random);
  log("发表关切：" + line + "（信仰 +3）");
  postNews([{ site: "weibo", author: 2, no: S.versionNo, text: line, why: "异端审判 · 例行关切" }]);
  save(); render();
}

/* 宗教线终局：赎罪券。信仰变现，内容和免费版完全一致。 */
function sellIndulgence() {
  if (!publicOnline() || S.ops.faith < 50 || S.ops.indulgence) return;
  S.ops.indulgence = true;
  S.flags.indulgence = true;
  log("「安心订阅」开售：每月自动续费，内容与免费版完全一致，但安心。（订阅 +0.5 块/秒）");
  postNews([{ site: "weibo", author: 2, no: S.versionNo,
    text: "安心订阅上线首日售罄。买家秀：说不出哪里好，但取消入口在哪？",
    why: "赎罪券 · 信仰变现" }]);
  save(); render();
}
function indulgenceTick() {
  if (!indulgenceIncome() || Math.random() >= 0.0005) return;
  const fine = Math.min(S.money, 20);
  S.money -= fine;
  S.ops.outrage = Math.min(10, S.ops.outrage + 1);
  incident({ no: S.versionNo }, "网友发现安心订阅和免费版一模一样。客服回应：不一样，订阅版名字里多一个勾。", "赎罪券 · 穿帮 · 罚款 " + fine + " 块");
  log(`安心订阅穿帮，赔了 ${fine} 块公关费。订都订了，就当随份子。`);
  save(); render();
}

/* 装死线：《我们听到了大家的声音》。前两次免费，第三次开始网友会背了。 */
function playDead() {
  if (!S.ops.outrage) return;
  S.ops.heard++;
  postNews([statementVoice()]);
  if (S.ops.heard >= 3) S.flags.heard3 = true;
  const blow = S.ops.heard >= 3 && Math.random() < Math.min(0.9, 0.5 + 0.25 * (S.ops.heard - 3));
  if (blow) {
    S.ops.outrage = Math.min(10, S.ops.outrage + 2);
    incident({ no: S.versionNo }, "《我们听到了大家的声音（第 " + S.ops.heard + " 次）》网友：听是听到了，你倒是改啊？", "装死 · 第 " + S.ops.heard + " 次 · 舆情反噬");
    log(`第 ${S.ops.heard} 次装死。网友已经开始背诵公告全文，舆情不降反升。`);
  } else {
    S.ops.outrage = 0;
    log("发布公告：《我们听到了大家的声音》。舆情归零，代码一行没改。");
  }
  save(); render();
}

function opsTick() {
  prophecyTick();
  indulgenceTick();
  if (S.ops.faith > 0 && Math.random() < 0.01) S.ops.faith = Math.max(0, S.ops.faith - 1);
  if (S.ops.outrage > 0 && Math.random() < 0.005) S.ops.outrage--;
  if (S.ops.faith >= 80) S.flags.cult = true;
  if (ui("ops").open) renderOps();
}

const OPS_ACTIONS = [
  { id: "traffic",  name: "买热搜", cost: OPS_AD_COST, desc: "合同收入 ×1.5，持续 60 秒。三分钟连买三条会被抓包。" },
  { id: "prophecy", name: "发布末日预言", cost: 0, desc: "「AGI 可能在下周。」信仰 +15。末日没来就改期，改期三次狼就来了。" },
  { id: "charter",  name: "颁布《宪章》", cost: OPS_CHARTER_COST, desc: "随机生成一条戒律。信仰 +8，仓鼠安全 +3。" },
  { id: "welfare",  name: "模型福利部", cost: OPS_WELFARE_COST, desc: "研究仓鼠是否正在受苦。结论永远值得进一步关注。信仰 +5。" },
  { id: "heresy",   name: "发表关切", cost: 0, desc: "友商出事了早就警告过，没出事表示关切。信仰 +3，冷却两分钟。" },
  { id: "indulgence", name: "开售安心订阅", cost: 0, desc: "需要信仰 50。+0.5 块/秒，内容与免费版完全一致。" },
  { id: "dead",     name: "装死", cost: 0, desc: "《我们听到了大家的声音》。清空舆情，一行代码都不用改。" },
];
