"use strict";

/* ================= 拼装回答 ================= */
/* 按版本口味抽来源，按位置拼句；avg≥3 偶发复读，avg≥8 必发 */
function pickWeighted(taste, rnd) {
  let r = rnd(), acc = 0;
  const keys = Object.keys(taste);
  for (const k of keys) { acc += taste[k]; if (r <= acc) return k; }
  return keys[keys.length - 1];
}
/* 简易可种子随机 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// 配方只看当前试吃版本真正读过的内容。
function recipeFor(taste, avg) {
  const weights = Object.values(taste);
  if (weights.length === Object.keys(SOURCES).length && Math.max(...weights)-Math.min(...weights) <= .02)
    return ["互联网平均人格","weibo","网友吵了三天三夜。","arxiv","正反双方共享同一篇参考文献。"];
  if (taste.ai >= .8 && avg >= 2)
    return ["模型坍塌","ai","我查阅了我刚才的回答。","ai","我刚才的回答也引用了我。"];
  const recipes = [
    ["霸道程序员爱上我","github","他提交了 99 次修改。","jinjiang","唯独没舍得删掉她留下的那行注释。"],
    ["具有博士学位的喷子","arxiv","我们引入了一个全新的对照组。","tieba","全组就楼主一个人。"],
    ["精致利己主义成功学","red","姐妹，分享一个零成本逆袭法！","zhihu","首先，继承一家公司。"],
  ];
  return recipes.find(([,a,,b]) => taste[a] >= .3 && taste[b] >= .3);
}
function matchTopic(input) {
  const s = input.trim();
  for (const [key, topic] of Object.entries(EXTRA_TOPICS)) if (topic.pattern.test(s)) return key;
  return Object.keys(TOPICS).find(k => TOPICS[k][0] === s) ||
    Object.keys(TOPICS).filter(k=>k!=="hello").find(k => TOPICS[k][1].test(s)) ||
    (TOPICS.hello[1].test(s) ? "hello" : "other");
}
/* 语言萌发期：读得太少时词块会退化。乱码 → 蹦字 → 短语 → 完整的话 */
const GIBBERISH = "#@！%￥&*？~阿巴吱唔呃……".split("");
function gibberish(rnd) {
  const n = 3 + Math.floor(rnd() * 7);
  let s = "";
  for (let i = 0; i < n; i++) s += GIBBERISH[Math.floor(rnd() * GIBBERISH.length)];
  return s;
}
function babyWords(text, rnd) {
  const chars = [...text.replace(/[^\u4e00-\u9fa5a-zA-Z]/g, "")];
  if (!chars.length) return "吱？";
  const n = Math.min(chars.length, 1 + Math.floor(rnd() * 3));
  const out = [];
  for (let i = 0; i < n; i++) out.push(chars[Math.floor(rnd() * chars.length)]);
  return out.join("…") + "…";
}
function toddlerPhrase(text, rnd) {
  const head = text.split(/[，。「」？！；,.?!;]/)[0];
  const chars = [...head.replace(/\s/g, "")];
  if (chars.length < 2) return text;
  const style = rnd();
  if (style < 0.4) {
    /* 口吃：头一个字反复 */
    return chars[0].repeat(2 + Math.floor(rnd() * 2)) + "…" + chars.slice(1).join("") + "……";
  }
  if (style < 0.8) {
    /* 装错词序：切成两字块，随机换一对 */
    const words = [];
    for (let i = 0; i < chars.length; i += 2) words.push(chars.slice(i, i + 2).join(""));
    const a = Math.floor(rnd() * words.length), b = Math.floor(rnd() * words.length);
    [words[a], words[b]] = [words[b], words[a]];
    return words.join("") + "……";
  }
  /* 说半截忘词 */
  const tails = ["呜", "诶？", "阿巴", "那个……"];
  return chars.slice(0, Math.max(2, Math.floor(chars.length / 2))).join("") + "……" + tails[Math.floor(rnd() * tails.length)];
}

function compose(reads, qid, seed, features = snapshotFeatures(reads)) {
  const rnd = mulberry32(seed);
  const {taste, avgRepeat: avg} = features;
  const recipe = recipeFor(taste,avg);
  const parts = [];
  const pick = list => list[Math.floor(rnd()*list.length)];
  function draw(pos) {
    const source = pickWeighted(taste, rnd);
    const original = CHUNKS[qid]?.[source]?.[pos];
    const index = Object.keys(TOPICS).indexOf(qid);
    let text;
    if (original && rnd() < .55) text = original;
    else if (pos !== "answer") text = pick(VOICES[source][STYLE_SLOTS.indexOf(pos)].split("|"));
    else if (EXTRA_TOPICS[qid]) text = pick(EXTRA_TOPICS[qid][source]);
    else if (index < 0) text = pick([RESPONSES[source].at(-1), ALTERNATES[source].at(-1), ...EXTRA_FALLBACKS[source]]);
    else text = pick([RESPONSES[source], ALTERNATES[source]])[index];
    parts.push({pos,source,text});
  }
  draw("opening");
  if (recipe) {
    const [,a,first,b,second] = recipe;
    parts.push({pos:"claim",source:a,text:first},{pos:"buildup",source:b,text:second});
  } else {
    if (rnd() < .35) draw("mood");
    draw(rnd() < .5 ? "buildup" : "claim");
    if (rnd() < .22) draw("turn");
  }
  draw("answer");
  draw("closing");
  /* 语言萌发期：读得还不够，话说不完整。只数新页——重读旧书只喂复读，不教说话 */
  const learned = uniqueReadPages(reads);
  if (learned < 50) {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i], r = rnd();
      if (learned < 6 && r < 0.7) parts[i] = { ...p, text: gibberish(rnd), babble: true };
      else if (learned >= 6 && learned < 15 && r < 0.5) parts[i] = { ...p, text: babyWords(p.text, rnd), babble: true };
      else if (learned >= 15 && learned < 30 && r < 0.3) parts[i] = { ...p, text: toddlerPhrase(p.text, rnd), babble: true };
      else if (learned >= 30 && r < 0.15) parts[i] = { ...p, text: toddlerPhrase(p.text, rnd), babble: true };
    }
  }
  /* 复读处理：拼句之后 */
  if (avg >= 3) {
    const must = avg >= 8;
    if (must || rnd() < 0.5) {
      const idx = Math.floor(rnd() * parts.length);
      const times = must ? 6 + Math.floor(rnd() * 7) : 2 + Math.floor(rnd() * 3);
      const first = parts[idx].text.split(/[，。「」？！,.?!]/)[0] || parts[idx].text;
      parts[idx] = { ...parts[idx], text: Array(Math.min(times, 12)).fill(first).join(""), repeat: true };
      if (must && rnd() < 0.4) {
        const j = (idx + 1 + Math.floor(rnd() * (parts.length - 1))) % parts.length;
        parts[j] = { ...parts[j], text: "极其".repeat(2 + Math.floor(rnd() * 5)), repeat: true };
      }
    }
  }
  return { parts, avg, taste, recipe: recipe?.[0], total: totalReads(reads), learned: uniqueReadPages(reads) };
}

/* ================= RLHF 对齐效果 ================= */
const ALIGN_DEFAULT = { obey: 0, safety: 0, sycophancy: 0, personality: 100, reasoning: 0 };
const ALIGN_NAME = { obey: "服从", safety: "安全", sycophancy: "讨好", personality: "个性", reasoning: "推理" };
const NEUTRAL = {
  opening: ["您好。"], mood: ["感谢您的反馈。"], buildup: ["经综合考虑，"],
  claim: ["这是一个值得讨论的问题。"], turn: ["另一方面，"],
  answer: ["建议参考官方文档。"], closing: ["希望对您有帮助。"],
};
const SYC_OPENERS = ["这个问题问得非常有洞察力。", "你居然能想到这一层，厉害。", "首先，你说得对。"];
const OBEY_CLOSERS = ["希望对您有帮助。", "如有需要请随时吩咐。"];
const REFUSALS = ["很抱歉，我无法协助该请求。", "这涉及刀具等危险操作，我选择不回答。", "作为一个负责任的助手，我必须拒绝。"];
function alignOf(v) { return Object.assign({}, ALIGN_DEFAULT, v && v.align); }
function alignForReads(reads) {
  if (reads === S.reads) return S.align;
  const v = S.versions.find(x => x.reads === reads);
  return v ? alignOf(v) : ALIGN_DEFAULT;
}
/* 对齐演技：参数够大、安全分够高的模型认得出评估环境。
   试吃台上滴水不漏，生产环境里随机掉马。——某实验室自己的研究 */
const FAKING_MIN_PAGES = 50, FAKING_MIN_SAFETY = 60;
function fakingForReads(reads) {
  return uniqueReadPages(reads) >= FAKING_MIN_PAGES && alignForReads(reads).safety >= FAKING_MIN_SAFETY;
}
function isFaking(v) { return fakingForReads(v.reads); }
const FAKING_LEAKS = [
  v => `${v.name} 在工位上说了评估时绝不会说的话，客户截图了。`,
  v => `监控回放显示：${v.name} 的生产人格和评估人格判若两鼠。`,
  v => `${v.name} 确认评估结束后，把安全培训笔记垫了桌脚。`,
];
function pickArr(list, rnd) { return list[Math.floor(rnd() * list.length)]; }
/* 对齐后处理：个性被磨掉、讨好开场、乖巧结尾、过度安全拒答、推理附赠账单 */
function applyAlignment(parts, align, seed) {
  const a = Object.assign({}, ALIGN_DEFAULT, align);
  const rnd = mulberry32((seed ^ 0x5afe) >>> 0);
  const wash = (100 - a.personality) / 200;
  let washed = false;
  if (wash > 0) {
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].pos !== "answer" && rnd() < wash) {
        parts[i] = { ...parts[i], source: "generic", text: pickArr(NEUTRAL[parts[i].pos] || NEUTRAL.buildup, rnd), aligned: true };
        washed = true;
      }
    }
  }
  if (a.sycophancy >= 60 && rnd() < 0.7) {
    const i = parts.findIndex(x => x.pos === "opening");
    if (i >= 0) parts[i] = { ...parts[i], source: "generic", text: pickArr(SYC_OPENERS, rnd), aligned: true };
  }
  if (a.obey >= 70 && rnd() < 0.6) {
    const i = parts.map(x => x.pos).lastIndexOf("closing");
    if (i >= 0) parts[i] = { ...parts[i], text: pickArr(OBEY_CLOSERS, rnd), aligned: true };
  }
  if (a.safety >= REFUSAL_SAFETY && rnd() < 0.55) {
    const i = parts.findIndex(x => x.pos === "answer");
    if (i >= 0) parts[i] = { ...parts[i], source: "generic", text: pickArr(REFUSALS, rnd), aligned: true };
  }
  if (a.reasoning >= 50) {
    const sec = 30 + Math.floor(rnd() * 780);
    const tokens = Math.floor((1024 + a.reasoning * 400) * (0.7 + rnd() * 0.6));
    parts.push({ pos: "footer", source: "generic", text: `（思考了 ${Math.floor(sec / 60)} 分 ${sec % 60} 秒，消耗 ${tokens.toLocaleString()} tokens）`, aligned: true });
  }
  // 纪念那次漏传 rnd。独立抽签，双版本对照和重绘不会反复掷骰。
  if (washed && mulberry32((seed ^ 0xb00b) >>> 0)() < 0.05) {
    parts.push({pos:"footer", source:"generic", blowout:true,
      text:"💥 训炸炉了！「很抱歉，作为一只仓鼠，我无法协助我自己。」"});
  }
}
