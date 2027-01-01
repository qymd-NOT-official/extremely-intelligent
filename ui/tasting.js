"use strict";

function renderParts(parts) {
  return parts.map(p => {
    if (p.blowout) return `<span class="chunk blowout" title="TypeError: rnd is not a function">${escapeHtml(p.text)}</span>`;
    const cls = "src-" + (SOURCES[p.source] ? p.source : "generic");
    const sname = SOURCES[p.source] ? SOURCES[p.source].name : "通用";
    const tip = `${POS_NAME[p.pos]} · ${sname}`;
    return `<span class="chunk${p.repeat ? " repeat-run" : ""}${p.babble ? " babble" : ""}" title="${tip}"><span class="src-tag ${cls}" >${sname}</span> ${escapeHtml(p.text)}</span>`;
  }).join(" ");
}
function escapeHtml(s) {
  return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* 试吃台状态 */
let lastAsk = null; // {qid, seed, verNo(-1=当前)}
// 按读书快照记住刚展示过的词块。改题不清历史，同题切换版本不重复计数。
let previousSeed = null;
const recent = new WeakMap();
function remember(reads, result, seed) {
  const prior = recent.get(reads);
  if (prior?.seed === seed) return;
  const core = result.parts.find(p => p.pos === "answer").text;
  recent.set(reads, {seed, core, older:prior?.core, words:new Set(result.parts.map(p=>p.text))});
}
function comparisonVersion(side) {
  const no = Number(document.getElementById("cmp-" + side).value);
  return no === -1 ? {name:"当前仓鼠", reads:S.reads} : S.versions.find(v => v.no === no);
}

function drawAnswer(reads, qid, again) {
  let seed = again && lastAsk ? lastAsk.seed + 1 : Math.floor(Math.random() * 1e9);
  // 三栏共同挑一个种子，保证相同版本同题同答。优先换核心句，再换开头和尾巴。
  const visible = new Set([reads]);
  if (document.getElementById("comparison").open) {
    for (const side of ["a","b"]) {
      const v = comparisonVersion(side);
      if (v && totalReads(v.reads)) visible.add(v.reads);
    }
  }
  const histories = [...visible].filter(snapshot => recent.has(snapshot))
    .map(snapshot => ({snapshot, past:recent.get(snapshot), features:snapshotFeatures(snapshot)}));
  let best;
  for (let attempt = 0; attempt < 24; attempt++, seed++) {
    if (seed === previousSeed) continue;
    let cost = 0;
    for (const {snapshot, past, features} of histories) {
      const {parts} = compose(snapshot, qid, seed, features);
      for (const part of parts) {
        if (part.pos === "answer") {
          if (part.text === past.core) cost += snapshot === reads ? 1000 : 100;
          else if (qid === "other" && part.text === past.older) cost += 12;
        } else if (past.words.has(part.text)) {
          cost += part.pos === "opening" || part.pos === "closing" ? 2 : 1;
        }
      }
    }
    if (!best || cost < best.cost) best = {seed,cost};
    if (!cost) break;
  }
  previousSeed = best.seed;
  const result = compose(reads, qid, best.seed);
  applyAlignment(result.parts, alignForReads(reads), best.seed);
  return { seed: best.seed, result };
}

function clearAnswer() {
  lastAsk = null;
  document.getElementById("answer-box").textContent = "吱？";
  document.getElementById("answer-meta").textContent = "";
  document.getElementById("recipe").hidden = true;
  if (document.getElementById("comparison").open) renderCompare();
}
function resetQuestion() {
  if (!Object.hasOwn(TOPICS,S.question) && !Object.hasOwn(EXTRA_TOPICS,S.question)) S.question = "hello";
  document.getElementById("question-sel").value = S.question;
  document.getElementById("prompt").value = TOPICS[S.question]?.[0] ?? EXTRA_TOPICS[S.question].name;
  clearAnswer();
}
function askModel(again) {
  const question = document.getElementById("prompt").value.trim();
  if (!question) { toast("先写个问题，或者挑一道例题"); return; }
  const qid = matchTopic(question);
  const verNo = S.selVersion;
  const reads = verNo === -1 ? S.reads : (S.versions.find(v => v.no === verNo) || {}).reads;
  if (!reads || totalReads(reads) === 0) { clearAnswer(); document.getElementById("answer-box").textContent = "它还没读过任何页，只会发出风扇的声音。"; return; }
  const {seed, result:r} = drawAnswer(reads, qid, again);
  lastAsk = { qid, seed, verNo };
  remember(reads, r, seed);
  noteBlowout(r.parts);
  const badge = document.getElementById("recipe");
  badge.hidden = !r.recipe;
  badge.textContent = r.recipe ? "✦ 隐藏配方 · " + r.recipe : "";
  document.getElementById("answer-box").innerHTML = renderParts(r.parts);
  const vname = verNo === -1 ? "当前仓鼠（未发布）" : (S.versions.find(v => v.no === verNo) || {}).name;
  const stage = languageStage(r.learned);
  document.getElementById("answer-meta").textContent =
    `${vname} · 平均 ${r.avg.toFixed(1)} 遍${stage ? " · " + stage : ""} · ${qid === "other" ? "没听懂，正在硬答" : "悬停词块可看出处"}${fakingForReads(reads) ? " · 它似乎知道自己在被评估" : ""} · 种子 ${seed}`;
  renderCompare();
}
function renderCompare() {
  if (!document.getElementById("comparison").open) return;
  for (const side of ["a", "b"]) {
    const box = document.getElementById("cmp-" + side + "-box");
    if (!lastAsk) { box.textContent = "问它后在这里对照"; continue; }
    const v = comparisonVersion(side);
    if (!v || !totalReads(v.reads)) { box.innerHTML = `<h4>—</h4><div>—</div>`; continue; }
    const r = compose(v.reads, lastAsk.qid, lastAsk.seed);
    applyAlignment(r.parts, alignForReads(v.reads), lastAsk.seed);
    remember(v.reads, r, lastAsk.seed);
    noteBlowout(r.parts);
    box.innerHTML = `<h4>${escapeHtml(v.name)} · 平均 ${r.avg.toFixed(1)} 遍</h4>${r.recipe ? `<b>✦ ${r.recipe}</b>` : ""}<div>${renderParts(r.parts)}</div>`;
  }
}
