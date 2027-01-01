"use strict";

/* ================= 派生数据 ================= */
function cardPrice() { return Math.floor(20 * Math.pow(1.6, S.cardBuys)); }

/* 模型档位：按学会说话用掉的新书页数分档。档越高，接单占卡越多、单价越高 */
const TIERS = [
  { id: "flash",    name: "flash", maxLearned: 15,  cards: 1, mult: 1 },
  { id: "standard", name: "标准",  maxLearned: 50,  cards: 1, mult: 1 },
  { id: "pro",      name: "pro",   maxLearned: 200, cards: 2, mult: 2 },
  { id: "ultra",    name: "ultra", maxLearned: Infinity, cards: 4, mult: 4 },
];
function tierOfLearned(learned) { return TIERS.find(t => learned < t.maxLearned); }
function tierOf(v) { return tierOfLearned(uniqueReadPages(v.reads)); }
function paramsOf(reads) { return (uniqueReadPages(reads) * 0.76).toFixed(2) + "M"; }

/* 电费：公共服务和订单中的显卡每秒烧钱，训练是主动干活不收 */
const POWER_PER_CARD = 0.1;
function powerCost() { return servingCards() * POWER_PER_CARD; }

function jobCards(j) {
  const v = S.versions.find(x => x.no === j.verNo);
  return v ? tierOf(v).cards : 1;
}
function servingCards() { return publicCards() + S.jobs.reduce((n, j) => n + jobCards(j), 0); }
function idleCards() { return S.cards - servingCards() - (training?.perSec || 0); }

const PACK_SIZE = 10;
const PACK_FRESH = { loose: 6, select: PACK_SIZE };
function corpusPrice(src, quality) {
  const n = S.buyCounts[src + ":" + quality] || 0;
  const base = quality === "loose" ? 5 : 20;
  return Math.floor(base * Math.pow(1.35, n));
}

/* ================= 商店 ================= */
function buyCard() {
  const p = cardPrice();
  if (S.money < p) return;
  S.money -= p; S.cards += 1; S.cardBuys += 1;
  log(`搬回一张二手显卡，现在共 ${S.cards} 张。`);
  save(); render();
}
function buyCorpus(src, quality) {
  const p = corpusPrice(src, quality);
  if (S.money < p) return;
  S.money -= p;
  S.buyCounts[src + ":" + quality] = (S.buyCounts[src + ":" + quality] || 0) + 1;
  let fresh = 0, dup = 0;
  for (let i = 0; i < PACK_SIZE; i++) {
    if (i >= PACK_FRESH[quality]) {
      // 重复页：复用该来源已有页（含本批新页），保证重复的一定是同来源
      const own = Object.keys(S.corpus).filter(id => S.corpus[id].source === src);
      if (own.length) {
        const ref = own[Math.floor(Math.random() * own.length)];
        S.inventory.push(Number(ref)); dup++;
        continue;
      }
    }
    const id = S.nextPageId++;
    S.corpus[id] = { source: src, quality };
    S.inventory.push(id);
    fresh++;
  }
  log(`买入${SOURCES[src].name}${quality === "loose" ? "散装" : "精选"}语料：${fresh} 页新内容${dup ? `，${dup} 页重复` : ""}。`);
  save(); render();
}
