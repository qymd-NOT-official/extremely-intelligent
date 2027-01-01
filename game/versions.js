"use strict";

/* 发布：快照当前仓鼠为不可变版本 */
function publish(c) {
  if (totalReads(S.reads) === 0) { toast("还没读过任何页，发布不了"); return; }
  S.versionNo += 1;
  S.flags.launched = true;
  const hadStatement = S.flags.statement;
  if (S.flags.boom && !S.flags.statement && S.versionNo >= S.flags.boomAt + 4) {
    S.flags.statement = true;
    log("更新公告：我们注意到，部分仓鼠此前存在轻微冒烟现象。仅影响极少数用户。");
  }
  const feat = snapshotFeatures(S.reads);
  const v = {
    no: S.versionNo,
    name: S.modelName + " v" + S.versionNo,
    reads: JSON.parse(JSON.stringify(S.reads)),
    taste: feat.taste, avgRepeat: feat.avgRepeat, total: feat.total,
  };
  S.versions.push(v);
  v.align = { ...S.align };
  v.abilities = computeAbilities(v);
  const _vals = Object.values(v.abilities);
  if (Math.max(..._vals) >= 80 && Math.min(..._vals) <= 20) S.flags.specialized = true;
  v.bench = candidate().bench;
  delete S.draftReport;
  v.examBoost = S.examArmed;
  if (S.examArmed) {
    S.examArmed = false;
    log("仓鼠连夜背完了《历年评测真题》，看评测的眼神都不太对了。");
  }
  announceVersion(v,c);
  checkScores(v);
  if (!hadStatement && S.flags.statement) incident(v,"#官方回应仓鼠冒烟# 等了四个版本，终于知道我属于极少数用户了。","更新公告 · 轻微冒烟",0);
  if (S.selVersion === -1) S.selVersion = v.no;
  log(`发布了 ${v.name}（读 ${v.total} 页次，平均 ${v.avgRepeat.toFixed(1)} 遍）。`);
  if (isMediocre(v)) {
    log("评测报告：门门 60 分，没有任何一家公司愿意要它。");
    rejection(v);
  }
  if (isFaking(v)) log(`评测员觉得 ${v.name} 看评估的眼神不太对，但报告上挑不出毛病。`);
  save(); render();
}

/* 发布路线定价：闭源独家 ×1.2，开源被白嫖 ×0.7，老存档无牌照 ×1.0 */
function licenseMult(v) {
  return v.license === "open" ? 0.7 : v.license === "closed" ? 1.2 : 1.0;
}
/* 开源送别：把闭源旧版本的权重交还给社区。它自由了，你也是。 */
function opensourceVersion() {
  const v = S.versions.find(x => x.no === S.selVersion);
  if (!v || v.license === "open") return;
  if (!confirm("开源后不能撤回。公共部署会释放显卡，企业订单按开源倍率结算。继续吗？")) return;
  v.live = false;
  v.license = "open";
  welcomeUsers(v);
  for (const id of ["versions","hire"]) ui(id)._versions = null;
  for (const sel of document.querySelectorAll(".cmp select")) sel.dataset.rebuild = "1";
  if (!v.name.endsWith("开源")) v.name += " · 开源";
  log(`${v.name} 已开源送别。权重交给了社区，从今往后它属于所有人。`);
  incident(v, "#"+v.name+"开源# 它永远活在我的硬盘里。谢谢老板，后会有期。", "开源送别 · 好结局", 0);
  if (v.no < S.versionNo) S.flags.setFree = true;
  save(); render();
}
